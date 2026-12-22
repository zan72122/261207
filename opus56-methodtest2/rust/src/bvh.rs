//! 8分岐 BVH。二分木を SAH で作り、面積の大きい子から開いて8分岐に畳む。
use crate::math::*;
use crate::simd::*;
use rayon::prelude::*;

#[repr(C, align(64))]
pub struct Node8 {
    lo: [A8; 3],
    hi: [A8; 3],
    /// 上位ビット1=葉（下位31ビットが葉ブロック番号）、0=内部節。u32::MAX=空
    child: [u32; 8],
}
const LEAF: u32 = 1 << 31;
const NONE: u32 = u32::MAX;

pub struct Bvh8 {
    nodes: Vec<Node8>,
    pub bounds: Aabb,
}

enum N2 {
    Leaf(Aabb, u32, u32),
    In(Aabb, Box<N2>, Box<N2>),
}
impl N2 {
    fn bb(&self) -> &Aabb {
        match self {
            N2::Leaf(b, ..) | N2::In(b, ..) => b,
        }
    }
}
const NB: usize = 16;

#[derive(Copy, Clone)]
struct Prim {
    b: Aabb,
    c: V3,
    id: u32,
}

fn build2(ps: &mut [Prim], base: u32, max_leaf: usize) -> N2 {
    let par = ps.len() > 50_000;
    let (mut bb, mut cb) = (Aabb::EMPTY, Aabb::EMPTY);
    if par {
        let r = ps
            .par_chunks(8192)
            .map(|c| {
                let (mut b, mut k) = (Aabb::EMPTY, Aabb::EMPTY);
                for p in c {
                    b = b.join(&p.b);
                    k.add(p.c)
                }
                (b, k)
            })
            .reduce(|| (Aabb::EMPTY, Aabb::EMPTY), |a, b| (a.0.join(&b.0), a.1.join(&b.1)));
        bb = r.0;
        cb = r.1;
    } else {
        for p in ps.iter() {
            bb = bb.join(&p.b);
            cb.add(p.c)
        }
    }
    let n = ps.len();
    if n <= max_leaf.min(2) {
        return N2::Leaf(bb, base, n as u32);
    }
    let ext = cb.hi - cb.lo;
    // 3軸まとめてビン分け
    type Bins = [[(Aabb, u32); NB]; 3];
    let empty: Bins = [[(Aabb::EMPTY, 0); NB]; 3];
    let k = v3(
        if ext.x > 0.0 { NB as f32 * 0.9999 / ext.x } else { 0.0 },
        if ext.y > 0.0 { NB as f32 * 0.9999 / ext.y } else { 0.0 },
        if ext.z > 0.0 { NB as f32 * 0.9999 / ext.z } else { 0.0 },
    );
    let lo = cb.lo;
    let bin_of = |c: V3, a: usize| (((c[a] - lo[a]) * k[a]) as usize).min(NB - 1);
    let fill = |c: &[Prim]| {
        let mut b = empty;
        for p in c {
            for a in 0..3 {
                let s = &mut b[a][bin_of(p.c, a)];
                s.0 = s.0.join(&p.b);
                s.1 += 1;
            }
        }
        b
    };
    let bins = if par {
        ps.par_chunks(8192).map(fill).reduce(
            || empty,
            |mut x, y| {
                for a in 0..3 {
                    for i in 0..NB {
                        x[a][i].0 = x[a][i].0.join(&y[a][i].0);
                        x[a][i].1 += y[a][i].1;
                    }
                }
                x
            },
        )
    } else {
        fill(ps)
    };
    let (mut best, mut ba, mut bi) = (f32::INFINITY, 3, 0);
    let blocks = |c: u32| c.div_ceil(max_leaf as u32) as f32;
    for a in 0..3 {
        if ext[a] <= 0.0 {
            continue;
        }
        let mut ra = [(0.0f32, 0u32); NB];
        let (mut b, mut c) = (Aabb::EMPTY, 0);
        for i in (1..NB).rev() {
            b = b.join(&bins[a][i].0);
            c += bins[a][i].1;
            ra[i] = (if c > 0 { b.area() } else { 0.0 }, c);
        }
        let (mut b, mut c) = (Aabb::EMPTY, 0);
        for i in 0..NB - 1 {
            b = b.join(&bins[a][i].0);
            c += bins[a][i].1;
            if c == 0 || ra[i + 1].1 == 0 {
                continue;
            }
            // 少数なら塊数、多数なら個数で費用を見積もる
            let cost = b.area() * (blocks(c) + c as f32 * 0.12) + ra[i + 1].0 * (blocks(ra[i + 1].1) + ra[i + 1].1 as f32 * 0.12);
            if cost < best {
                best = cost;
                ba = a;
                bi = i;
            }
        }
    }
    let leaf_cost = bb.area() * (blocks(n as u32) + n as f32 * 0.12);
    if n <= max_leaf && (ba == 3 || leaf_cost <= best + 0.35 * bb.area()) {
        return N2::Leaf(bb, base, n as u32);
    }
    let mid = if ba == 3 {
        n / 2
    } else {
        let (mut i, mut j) = (0, n);
        while i < j {
            if bin_of(ps[i].c, ba) <= bi {
                i += 1
            } else {
                j -= 1;
                ps.swap(i, j)
            }
        }
        i
    };
    let mid = if mid == 0 || mid == n { n / 2 } else { mid };
    let (l, r) = ps.split_at_mut(mid);
    let (a, b) = if n > 4096 {
        rayon::join(|| build2(l, base, max_leaf), || build2(r, base + mid as u32, max_leaf))
    } else {
        (build2(l, base, max_leaf), build2(r, base + mid as u32, max_leaf))
    };
    N2::In(bb, Box::new(a), Box::new(b))
}

/// 葉ブロックの組み立て役。並べ替え後の原始図形番号を受け取り、ブロック番号を返す。
pub trait LeafSink {
    fn push(&mut self, prims: &[u32]) -> u32;
}

impl Bvh8 {
    pub fn build(boxes: &[Aabb], max_leaf: usize, sink: &mut impl LeafSink) -> Bvh8 {
        assert!(!boxes.is_empty(), "空の図形で BVH は作れない");
        let mut ps: Vec<Prim> = boxes.iter().enumerate().map(|(i, b)| Prim { b: *b, c: b.center(), id: i as u32 }).collect();
        let root = build2(&mut ps, 0, max_leaf);
        let order: Vec<u32> = ps.iter().map(|p| p.id).collect();
        let bounds = *root.bb();
        let mut nodes = Vec::new();
        // 根が葉でも 1 節を作る
        let root = match root {
            N2::Leaf(b, s, c) => {
                nodes.push(Self::blank());
                let l = sink.push(&order[s as usize..(s + c) as usize]);
                Self::set(&mut nodes[0], 0, &b, LEAF | l);
                return Bvh8 { nodes, bounds };
            }
            r => r,
        };
        Self::flatten(root, &order, sink, &mut nodes);
        Bvh8 { nodes, bounds }
    }
    fn blank() -> Node8 {
        Node8 { lo: [A8([f32::INFINITY; 8]); 3], hi: [A8([f32::NEG_INFINITY; 8]); 3], child: [NONE; 8] }
    }
    fn set(n: &mut Node8, i: usize, b: &Aabb, c: u32) {
        for a in 0..3 {
            n.lo[a].0[i] = b.lo[a];
            n.hi[a].0[i] = b.hi[a];
        }
        n.child[i] = c;
    }
    fn flatten(n: N2, order: &[u32], sink: &mut impl LeafSink, out: &mut Vec<Node8>) -> u32 {
        let me = out.len();
        out.push(Self::blank());
        let mut kids: Vec<N2> = Vec::with_capacity(8);
        if let N2::In(_, a, b) = n {
            kids.push(*a);
            kids.push(*b);
        }
        while kids.len() < 8 {
            let mut pick = None;
            let mut ar = -1.0;
            for (i, k) in kids.iter().enumerate() {
                if let N2::In(b, ..) = k {
                    if b.area() > ar {
                        ar = b.area();
                        pick = Some(i)
                    }
                }
            }
            let Some(i) = pick else { break };
            if let N2::In(_, a, b) = kids.swap_remove(i) {
                kids.push(*a);
                kids.push(*b);
            }
        }
        for (i, k) in kids.into_iter().enumerate() {
            let bb = *k.bb();
            let c = match k {
                N2::Leaf(_, s, c) => LEAF | sink.push(&order[s as usize..(s + c) as usize]),
                k => Self::flatten(k, order, sink, out),
            };
            Self::set(&mut out[me], i, &bb, c);
        }
        me as u32
    }

    /// 光線を通す。葉ごとに `leaf(ブロック番号, tmax)` を呼び、返り値を新しい tmax とする。
    /// 負の値を返すと打ち切り。
    #[inline(always)]
    pub fn walk(&self, ray: &Ray, mut leaf: impl FnMut(u32, f32) -> f32) {
        let inv = |d: f32| 1.0 / if d.abs() < 1e-20 { 1e-20f32.copysign(d) } else { d };
        let (ix, iy, iz) = (inv(ray.d.x), inv(ray.d.y), inv(ray.d.z));
        let id = V8 { x: F8::splat(ix), y: F8::splat(iy), z: F8::splat(iz) };
        let od = V8 { x: F8::splat(ray.o.x * ix), y: F8::splat(ray.o.y * iy), z: F8::splat(ray.o.z * iz) };
        let (nx, ny, nz) = (ix < 0.0, iy < 0.0, iz < 0.0);
        let t0 = F8::splat(ray.tmin);
        let mut tmax = ray.tmax;
        let mut stack = [(0u32, 0f32); 128];
        let mut sp = 1;
        stack[0] = (0, ray.tmin);
        while sp > 0 {
            sp -= 1;
            let (c, tn) = stack[sp];
            if tn > tmax {
                continue;
            }
            if c & LEAF != 0 {
                tmax = leaf(c & !LEAF, tmax);
                if tmax < 0.0 {
                    return;
                }
                continue;
            }
            let n = &self.nodes[c as usize];
            let sel = |neg: bool, a: usize| if neg { (n.hi[a].load(), n.lo[a].load()) } else { (n.lo[a].load(), n.hi[a].load()) };
            let (ax, bx) = sel(nx, 0);
            let (ay, by) = sel(ny, 1);
            let (az, bz) = sel(nz, 2);
            let tn = ax.fms(id.x, od.x).max(ay.fms(id.y, od.y)).max(az.fms(id.z, od.z)).max(t0);
            let tf = bx.fms(id.x, od.x).min(by.fms(id.y, od.y)).min(bz.fms(id.z, od.z)).min(F8::splat(tmax));
            // 丸め誤差で箱を取りこぼさないよう僅かに広げる
            let mut m = tn.le(tf * F8::splat(1.000_000_5)).mask();
            if m == 0 {
                continue;
            }
            let ta = tn.arr();
            let base = sp;
            while m != 0 {
                let i = m.trailing_zeros() as usize;
                m &= m - 1;
                let ch = n.child[i];
                if ch == NONE {
                    continue;
                }
                // 近い子が最後（=先に取り出される）になるよう挿入
                let mut j = sp;
                while j > base && stack[j - 1].1 < ta[i] {
                    stack[j] = stack[j - 1];
                    j -= 1;
                }
                stack[j] = (ch, ta[i]);
                sp += 1;
            }
            if sp > base {
                let c = stack[sp - 1].0;
                if c & LEAF == 0 {
                    prefetch(&self.nodes, c as usize);
                }
            }
        }
    }
    pub fn node_count(&self) -> usize {
        self.nodes.len()
    }
}
