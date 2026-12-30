//! bake IN OUT RAYS
//!
//! IN  : u32 triangles, u32 points, u32 lamps, u32 _ | tri 9 f32 | tri albedo f32 | points 6 f32 (p, n) | lamps 4 f32 (p, power)
//! OUT : per point 3 f32 = sky visibility 0..1, sun+sky light bounced off the surroundings, lantern light
use std::io::{Read, Write};
type V = [f32; 3];
fn sub(a: V, b: V) -> V { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
fn add(a: V, b: V) -> V { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
fn mul(a: V, s: f32) -> V { [a[0] * s, a[1] * s, a[2] * s] }
fn dot(a: V, b: V) -> f32 { a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
fn cross(a: V, b: V) -> V { [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
fn norm(a: V) -> V { mul(a, 1.0 / dot(a, a).sqrt().max(1e-20)) }

#[derive(Clone, Copy)]
struct Node { lo: V, hi: V, a: u32, n: u32 } // n > 0: leaf a..a+n, else children a, a+1
struct Bvh { nodes: Vec<Node>, tri: Vec<[V; 3]>, id: Vec<u32> }

impl Bvh {
    fn new(t: &[[V; 3]]) -> Self {
        let bx: Vec<(V, V)> = t.iter().map(|q| { let mut lo = q[0]; let mut hi = q[0]; for p in q { for k in 0..3 { lo[k] = lo[k].min(p[k]); hi[k] = hi[k].max(p[k]); } } (lo, hi) }).collect();
        let mut id: Vec<u32> = (0..t.len() as u32).collect();
        let mut nodes = vec![Node { lo: [0.0; 3], hi: [0.0; 3], a: 0, n: t.len() as u32 }];
        let mut todo = vec![0usize];
        while let Some(k) = todo.pop() {
            let (a, n) = (nodes[k].a as usize, nodes[k].n as usize);
            let (mut lo, mut hi, mut cl, mut ch) = ([1e30f32; 3], [-1e30f32; 3], [1e30f32; 3], [-1e30f32; 3]);
            for &i in &id[a..a + n] { let b = &bx[i as usize]; for q in 0..3 { lo[q] = lo[q].min(b.0[q]); hi[q] = hi[q].max(b.1[q]); let c = 0.5 * (b.0[q] + b.1[q]); cl[q] = cl[q].min(c); ch[q] = ch[q].max(c); } }
            nodes[k].lo = lo; nodes[k].hi = hi;
            if n <= 4 { continue; }
            // binned SAH, 16 bins per axis
            let area = |l: &V, h: &V| { let d = sub(*h, *l); if d[0] < 0.0 { 0.0 } else { d[0] * d[1] + d[1] * d[2] + d[2] * d[0] } };
            let mut best = (f32::MAX, 0usize, 0usize);
            for q in 0..3 {
                let w = ch[q] - cl[q]; if w < 1e-7 { continue; }
                let mut c = [0usize; 16]; let mut bl = [[1e30f32; 3]; 16]; let mut bh = [[-1e30f32; 3]; 16];
                for &i in &id[a..a + n] { let b = &bx[i as usize]; let j = (((0.5 * (b.0[q] + b.1[q]) - cl[q]) / w * 16.0) as usize).min(15); c[j] += 1; for z in 0..3 { bl[j][z] = bl[j][z].min(b.0[z]); bh[j][z] = bh[j][z].max(b.1[z]); } }
                let mut right = [0.0f32; 16]; let (mut l, mut h, mut m) = ([1e30f32; 3], [-1e30f32; 3], 0usize);
                for j in (1..16).rev() { m += c[j]; for z in 0..3 { l[z] = l[z].min(bl[j][z]); h[z] = h[z].max(bh[j][z]); } right[j] = m as f32 * area(&l, &h); }
                let (mut l, mut h, mut m) = ([1e30f32; 3], [-1e30f32; 3], 0usize);
                for j in 0..15 { m += c[j]; for z in 0..3 { l[z] = l[z].min(bl[j][z]); h[z] = h[z].max(bh[j][z]); } let s = m as f32 * area(&l, &h) + right[j + 1]; if m > 0 && m < n && s < best.0 { best = (s, q, j); } }
            }
            if best.0 == f32::MAX { continue; }
            let (q, j) = (best.1, best.2); let w = ch[q] - cl[q]; let mut m = a;
            for i in a..a + n { let b = &bx[id[i] as usize]; if (((0.5 * (b.0[q] + b.1[q]) - cl[q]) / w * 16.0) as usize).min(15) <= j { id.swap(i, m); m += 1; } }
            let c = nodes.len() as u32; nodes.push(Node { lo, hi, a: a as u32, n: (m - a) as u32 }); nodes.push(Node { lo, hi, a: m as u32, n: (a + n - m) as u32 });
            nodes[k].a = c; nodes[k].n = 0; todo.push(c as usize); todo.push(c as usize + 1);
        }
        let tri = id.iter().map(|&i| { let q = t[i as usize]; [q[0], sub(q[1], q[0]), sub(q[2], q[0])] }).collect();
        Bvh { nodes, tri, id }
    }
    fn hit(&self, o: V, d: V, mut tmax: f32, any: bool) -> Option<(f32, u32)> {
        let inv = [1.0 / d[0], 1.0 / d[1], 1.0 / d[2]]; let mut st = [0u32; 64]; let mut sp = 1; let mut best = None;
        let slab = |n: &Node, tm: f32| { let (mut a, mut b) = (0.0f32, tm); for k in 0..3 { let (t0, t1) = ((n.lo[k] - o[k]) * inv[k], (n.hi[k] - o[k]) * inv[k]); a = a.max(t0.min(t1)); b = b.min(t0.max(t1)); } if a <= b { a } else { f32::MAX } };
        while sp > 0 {
            sp -= 1; let n = &self.nodes[st[sp] as usize];
            if n.n > 0 {
                for i in n.a..n.a + n.n { let q = &self.tri[i as usize]; let p = cross(d, q[2]); let det = dot(q[1], p); if det.abs() < 1e-12 { continue; } let f = 1.0 / det; let s = sub(o, q[0]); let u = f * dot(s, p); if !(0.0..=1.0).contains(&u) { continue; } let r = cross(s, q[1]); let v = f * dot(d, r); if v < 0.0 || u + v > 1.0 { continue; } let t = f * dot(q[2], r); if t > 1e-4 && t < tmax { if any { return Some((t, i)); } tmax = t; best = Some((t, i)); } }
            } else {
                let (l, r) = (&self.nodes[n.a as usize], &self.nodes[n.a as usize + 1]); let (a, b) = (slab(l, tmax), slab(r, tmax)); let (near, far, x, y) = if a < b { (n.a, n.a + 1, a, b) } else { (n.a + 1, n.a, b, a) };
                if y < f32::MAX { st[sp] = far; sp += 1; } if x < f32::MAX { st[sp] = near; sp += 1; }
            }
        }
        best
    }
}

fn main() {
    let a: Vec<String> = std::env::args().collect(); let mut raw = Vec::new(); std::fs::File::open(&a[1]).unwrap().read_to_end(&mut raw).unwrap(); let rays: u32 = a[3].parse().unwrap();
    let u = |i: usize| u32::from_le_bytes(raw[i * 4..i * 4 + 4].try_into().unwrap()) as usize; let (nt, np, nl) = (u(0), u(1), u(2));
    let f: Vec<f32> = raw[16..].chunks_exact(4).map(|b| f32::from_le_bytes(b.try_into().unwrap())).collect();
    let v = |i: usize| [f[i], f[i + 1], f[i + 2]]; let tris: Vec<[V; 3]> = (0..nt).map(|i| [v(i * 9), v(i * 9 + 3), v(i * 9 + 6)]).collect();
    let alb = &f[nt * 9..nt * 10]; let pt = &f[nt * 10..nt * 10 + np * 6]; let lamps: Vec<[f32; 4]> = (0..nl).map(|i| { let k = nt * 10 + np * 6 + i * 4; [f[k], f[k + 1], f[k + 2], f[k + 3]] }).collect();
    let bvh = Bvh::new(&tris); let nrm: Vec<V> = bvh.tri.iter().map(|q| norm(cross(q[1], q[2]))).collect();
    let suns = [norm([0.75, 0.62, 0.35]), norm([-0.70, 0.55, 0.45]), norm([0.05, 0.85, 0.5])]; // morning, evening, noon: the bounce is their mean
    let lamp_at = |p: V, n: V, wrap: f32, shadow: bool| { let mut s = 0.0; for l in &lamps { let d = sub([l[0], l[1], l[2]], p); let r2 = dot(d, d); if r2 > 130.0 { continue; } let r = r2.sqrt(); let w = mul(d, 1.0 / r); let c = (dot(w, n) + wrap) / (1.0 + wrap); if c <= 0.0 { continue; } let fall = (1.0 - r2 / 130.0).powi(2); if shadow && r > 0.3 && bvh.hit(p, w, r - 0.28, true).is_some() { continue; } s += l[3] * c * fall / (r2 + 0.12); } s };
    let mut out = vec![[0.0f32; 3]; np]; let nth = std::thread::available_parallelism().map(|x| x.get()).unwrap_or(4); let chunk = 2048; let jobs = std::sync::Mutex::new(out.chunks_mut(chunk).enumerate());
    std::thread::scope(|s| for _ in 0..nth { s.spawn(|| loop {
        let Some((ci, o)) = jobs.lock().unwrap().next() else { break };
        for (k, o) in o.iter_mut().enumerate() {
            let i = ci * chunk + k; let n = norm([pt[i * 6 + 3], pt[i * 6 + 4], pt[i * 6 + 5]]); let p = add([pt[i * 6], pt[i * 6 + 1], pt[i * 6 + 2]], mul(n, 0.012));
            let t = norm(if n[1].abs() < 0.9 { cross(n, [0.0, 1.0, 0.0]) } else { cross(n, [1.0, 0.0, 0.0]) }); let b = cross(n, t);
            let mut h = (i as u32).wrapping_mul(0x9E37_79B9); h ^= h >> 16; h = h.wrapping_mul(0x85eb_ca6b); h ^= h >> 13; let (r0, r1) = ((h & 0xffff) as f32 / 65536.0, (h >> 16) as f32 / 65536.0);
            let (mut sky, mut bounce, mut lamp, mut wsum, mut back) = (0.0f32, 0.0f32, 0.0f32, 0.0f32, 0u32);
            for j in 0..rays {
                let x = ((j as f32 + 0.5) / rays as f32 + r0).fract(); let y = (j as f32 * 0.618_034 + r1).fract(); let r = x.sqrt(); let ph = y * std::f32::consts::TAU;
                let d = add(add(mul(t, r * ph.cos()), mul(b, r * ph.sin())), mul(n, (1.0 - x).max(0.0).sqrt())); let up = 0.35 + 0.65 * d[1].max(0.0); // the sky is brighter overhead than the ground is below
                if d[1] > 0.0 { wsum += up; }
                match bvh.hit(p, d, 60.0, false) {
                    None => if d[1] > 0.0 { sky += up },
                    Some((tt, id)) => {
                        let mut m = nrm[id as usize]; let bk = dot(m, d) > 0.0; if bk { m = mul(m, -1.0); if tt < 0.4 { back += 1; } } let q = add(add(p, mul(d, tt)), mul(m, 0.01)); let al = alb[bvh.id[id as usize] as usize];
                        let mut e = 0.22; let s = suns[((j + h) % 3) as usize]; let c = dot(m, s); if c > 0.0 && bvh.hit(q, s, 60.0, true).is_none() { e += c; }
                        bounce += al * e; if nl > 0 { lamp += al * lamp_at(q, m, 0.0, false) * 0.5; }
                    }
                }
            }
            let _ = back; let rr = rays as f32; o[0] = if wsum > 0.0 { sky / wsum } else { 1.0 }; o[1] = bounce / rr; o[2] = lamp / rr + if nl > 0 { lamp_at(p, n, 0.15, true) } else { 0.0 };
        }
    }); });
    let mut w = std::io::BufWriter::new(std::fs::File::create(&a[2]).unwrap()); for o in &out { for x in o { w.write_all(&x.to_le_bytes()).unwrap(); } }
    println!("baked {np} points against {nt} triangles");
}
