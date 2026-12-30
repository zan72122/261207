//! A small binned-SAH BVH over triangles.
pub type V = [f32; 3];
#[inline(always)] pub fn sub(a: V, b: V) -> V { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
#[inline(always)] pub fn add(a: V, b: V) -> V { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
#[inline(always)] pub fn mul(a: V, s: f32) -> V { [a[0] * s, a[1] * s, a[2] * s] }
#[inline(always)] pub fn dot(a: V, b: V) -> f32 { a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
#[inline(always)] pub fn cross(a: V, b: V) -> V { [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
#[inline(always)] pub fn norm(a: V) -> V { let l = dot(a, a).sqrt().max(1e-12); mul(a, 1.0 / l) }

#[derive(Clone, Copy)]
struct Node { lo: V, hi: V, first: u32, count: u32 } // count = 0: children at first, first + 1
#[derive(Clone, Copy)]
struct Tri { a: V, e1: V, e2: V, id: u32 }
pub struct Bvh { nodes: Vec<Node>, tris: Vec<Tri> }
#[derive(Clone, Copy)]
pub struct Hit { pub t: f32, pub u: f32, pub v: f32, pub id: u32 }

fn grow(lo: &mut V, hi: &mut V, p: V) { for k in 0..3 { lo[k] = lo[k].min(p[k]); hi[k] = hi[k].max(p[k]); } }
fn area(lo: V, hi: V) -> f32 { let d = sub(hi, lo); if d[0] < 0.0 { 0.0 } else { d[0] * d[1] + d[1] * d[2] + d[2] * d[0] } }

impl Bvh {
    pub fn new(p: &[f32], ids: &[u32]) -> Self {
        let mut tris: Vec<Tri> = ids.iter().map(|&i| { let q = &p[i as usize * 9..i as usize * 9 + 9]; let a = [q[0], q[1], q[2]]; Tri { a, e1: sub([q[3], q[4], q[5]], a), e2: sub([q[6], q[7], q[8]], a), id: i } }).collect();
        let mut nodes = vec![Node { lo: [0.0; 3], hi: [0.0; 3], first: 0, count: tris.len() as u32 }];
        let mut stack = vec![0usize];
        while let Some(n) = stack.pop() {
            let (first, count) = (nodes[n].first as usize, nodes[n].count as usize);
            let (mut lo, mut hi, mut cl, mut ch) = ([f32::MAX; 3], [f32::MIN; 3], [f32::MAX; 3], [f32::MIN; 3]);
            let cen = |t: &Tri| add(t.a, mul(add(t.e1, t.e2), 1.0 / 3.0));
            for t in &tris[first..first + count] { grow(&mut lo, &mut hi, t.a); grow(&mut lo, &mut hi, add(t.a, t.e1)); grow(&mut lo, &mut hi, add(t.a, t.e2)); let c = cen(t); grow(&mut cl, &mut ch, c); }
            nodes[n].lo = lo; nodes[n].hi = hi;
            if count <= 4 { continue; }
            const B: usize = 16;
            let (mut best, mut ax, mut at) = (f32::MAX, 0, 0);
            for k in 0..3 {
                let w = ch[k] - cl[k]; if w < 1e-6 { continue; }
                let mut bl = [[f32::MAX; 3]; B]; let mut bh = [[f32::MIN; 3]; B]; let mut bc = [0usize; B];
                for t in &tris[first..first + count] { let b = (((cen(t)[k] - cl[k]) / w * B as f32) as usize).min(B - 1); bc[b] += 1; grow(&mut bl[b], &mut bh[b], t.a); grow(&mut bl[b], &mut bh[b], add(t.a, t.e1)); grow(&mut bl[b], &mut bh[b], add(t.a, t.e2)); }
                let mut right = [0.0f32; B]; let (mut l, mut h, mut c) = ([f32::MAX; 3], [f32::MIN; 3], 0usize);
                for b in (1..B).rev() { if bc[b] > 0 { grow(&mut l, &mut h, bl[b]); grow(&mut l, &mut h, bh[b]); } c += bc[b]; right[b] = area(l, h) * c as f32; }
                let (mut l, mut h, mut c) = ([f32::MAX; 3], [f32::MIN; 3], 0usize);
                for b in 0..B - 1 { if bc[b] > 0 { grow(&mut l, &mut h, bl[b]); grow(&mut l, &mut h, bh[b]); } c += bc[b]; if c == 0 || c == count { continue; } let s = area(l, h) * c as f32 + right[b + 1]; if s < best { best = s; ax = k; at = b; } }
            }
            if best == f32::MAX || (count <= 8 && best >= area(lo, hi) * count as f32) { continue; }
            let w = ch[ax] - cl[ax]; let (mut i, mut j) = (first, first + count);
            while i < j { let b = (((cen(&tris[i])[ax] - cl[ax]) / w * B as f32) as usize).min(B - 1); if b <= at { i += 1 } else { j -= 1; tris.swap(i, j); } }
            if i == first || i == first + count { continue; }
            let k = nodes.len(); nodes.push(Node { lo, hi, first: first as u32, count: (i - first) as u32 }); nodes.push(Node { lo, hi, first: i as u32, count: (first + count - i) as u32 });
            nodes[n].first = k as u32; nodes[n].count = 0; stack.push(k); stack.push(k + 1);
        }
        Bvh { nodes, tris }
    }
    #[inline(always)]
    fn slab(n: &Node, o: V, inv: V, tmax: f32) -> f32 {
        let (mut a, mut b) = (0.0f32, tmax);
        for k in 0..3 { let t0 = (n.lo[k] - o[k]) * inv[k]; let t1 = (n.hi[k] - o[k]) * inv[k]; a = a.max(t0.min(t1)); b = b.min(t0.max(t1)); }
        if a <= b { a } else { f32::MAX }
    }
    /// Nearest hit, or any hit when `any`.
    pub fn trace(&self, o: V, d: V, tmax: f32, any: bool) -> Option<Hit> {
        let inv = [1.0 / d[0], 1.0 / d[1], 1.0 / d[2]].map(|x: f32| if x.is_finite() { x } else { 1e30 });
        let mut best: Option<Hit> = None; let mut tm = tmax; let mut st = [0u32; 64]; let mut sp = 1usize;
        while sp > 0 {
            sp -= 1; let n = &self.nodes[st[sp] as usize];
            if n.count == 0 {
                let (l, r) = (n.first, n.first + 1); let (a, b) = (Self::slab(&self.nodes[l as usize], o, inv, tm), Self::slab(&self.nodes[r as usize], o, inv, tm));
                let (near, far, ta, tb) = if a < b { (l, r, a, b) } else { (r, l, b, a) };
                if tb < f32::MAX { st[sp] = far; sp += 1; } if ta < f32::MAX { st[sp] = near; sp += 1; }
            } else {
                for t in &self.tris[n.first as usize..(n.first + n.count) as usize] {
                    let p = cross(d, t.e2); let det = dot(t.e1, p); if det.abs() < 1e-12 { continue; }
                    let i = 1.0 / det; let s = sub(o, t.a); let u = dot(s, p) * i; if !(0.0..=1.0).contains(&u) { continue; }
                    let q = cross(s, t.e1); let v = dot(d, q) * i; if v < 0.0 || u + v > 1.0 { continue; }
                    let tt = dot(t.e2, q) * i; if tt > 1e-5 && tt < tm { tm = tt; best = Some(Hit { t: tt, u, v, id: t.id }); if any { return best; } }
                }
            }
        }
        best
    }
}
