//! 三角形の BVH（下見の描画と、間接光の焼き込みに使う）
use crate::vec::*; use rayon::prelude::*;
#[derive(Clone, Copy)] #[repr(C)] struct Node { lo: V3, a: u32, hi: V3, n: u32 }
pub struct Bvh { nodes: Vec<Node>, tri: Vec<[V3; 3]>, pub id: Vec<u32> }
#[derive(Clone, Copy)] pub struct Hit { pub t: f32, pub tri: u32, pub u: f32, pub v: f32, pub back: bool }
impl Bvh {
    pub fn new(pos: &[V3], idx: &[u32]) -> Bvh {
        let nt = idx.len() / 3; let bb: Vec<(V3, V3, V3)> = (0..nt).into_par_iter().map(|t| { let (a, b, c) = (pos[idx[3 * t] as usize], pos[idx[3 * t + 1] as usize], pos[idx[3 * t + 2] as usize]); let lo = a.min(b).min(c); let hi = a.max(b).max(c); (lo, hi, (lo + hi) * 0.5) }).collect();
        let mut id: Vec<u32> = (0..nt as u32).collect();
        fn build(bb: &[(V3, V3, V3)], id: &mut [u32], off: u32, dep: u32) -> Vec<Node> {
            let (mut lo, mut hi, mut cl, mut ch) = (sp(f32::MAX), sp(f32::MIN), sp(f32::MAX), sp(f32::MIN)); for &i in id.iter() { let b = &bb[i as usize]; lo = lo.min(b.0); hi = hi.max(b.1); cl = cl.min(b.2); ch = ch.max(b.2) }
            let n = id.len(); let leaf = |lo, hi| vec![Node { lo, a: off, hi, n: n as u32 }]; if n <= 3 { return leaf(lo, hi) }
            let ext = ch - cl; let ax = if ext.x > ext.y && ext.x > ext.z { 0 } else if ext.y > ext.z { 1 } else { 2 }; if ext.get(ax) < 1e-9 { if n < 16 { return leaf(lo, hi) } }
            const NB: usize = 16; let mut bl = [(sp(f32::MAX), sp(f32::MIN), 0usize); NB]; let sc = NB as f32 * 0.9999 / ext.get(ax).max(1e-12); let bi = |i: u32| (((bb[i as usize].2.get(ax) - cl.get(ax)) * sc) as usize).min(NB - 1);
            for &i in id.iter() { let b = &mut bl[bi(i)]; b.0 = b.0.min(bb[i as usize].0); b.1 = b.1.max(bb[i as usize].1); b.2 += 1 }
            let area = |lo: V3, hi: V3| { let e = (hi - lo).max(sp(0.)); e.x * e.y + e.y * e.z + e.z * e.x }; let mut rc = [0f32; NB]; { let (mut l, mut h, mut c) = (sp(f32::MAX), sp(f32::MIN), 0); for k in (1..NB).rev() { l = l.min(bl[k].0); h = h.max(bl[k].1); c += bl[k].2; rc[k] = if c > 0 { area(l, h) * c as f32 } else { f32::MAX } } }
            let (mut l, mut h, mut c, mut best, mut bk) = (sp(f32::MAX), sp(f32::MIN), 0, f32::MAX, 0); for k in 0..NB - 1 { l = l.min(bl[k].0); h = h.max(bl[k].1); c += bl[k].2; if c > 0 && rc[k + 1] < f32::MAX { let s = area(l, h) * c as f32 + rc[k + 1]; if s < best { best = s; bk = k + 1 } } }
            let mid = if best < f32::MAX { let mut i = 0; for j in 0..n { if bi(id[j]) < bk { id.swap(i, j); i += 1 } } i } else { n / 2 }; let mid = if mid == 0 || mid == n { n / 2 } else { mid };
            let (a, b) = id.split_at_mut(mid); let (ln, rn) = if dep < 6 { rayon::join(|| build(bb, a, off, dep + 1), || build(bb, b, off + mid as u32, dep + 1)) } else { (build(bb, a, off, dep + 1), build(bb, b, off + mid as u32, dep + 1)) };
            let mut o = Vec::with_capacity(ln.len() + rn.len() + 1); o.push(Node { lo, a: 1 + ln.len() as u32, hi, n: 0 }); for mut q in ln { if q.n == 0 { } q.a = q.a; o.push(q) } o.extend(rn); o
        }
        let nodes = if nt > 0 { build(&bb, &mut id, 0, 0) } else { vec![] };
        let tri = id.par_iter().map(|&t| { let t = t as usize; [pos[idx[3 * t] as usize], pos[idx[3 * t + 1] as usize], pos[idx[3 * t + 2] as usize]] }).collect(); Bvh { nodes, tri, id }
    }
    #[inline] pub fn trace(&self, o: V3, d: V3, tmax: f32, any: bool) -> Option<Hit> {
        if self.nodes.is_empty() { return None } let inv = v3(1. / d.x, 1. / d.y, 1. / d.z); let mut st = [0u32; 64]; let mut sp_ = 1; let mut best = Hit { t: tmax, tri: u32::MAX, u: 0., v: 0., back: false };
        let bx = |n: &Node, t: f32| -> f32 { let a = (n.lo - o) * inv; let b = (n.hi - o) * inv; let lo = a.min(b).maxc().max(0.); let hb = a.max(b); let hi = hb.x.min(hb.y).min(hb.z).min(t); if lo <= hi { lo } else { f32::MAX } };
        if bx(&self.nodes[0], tmax) == f32::MAX { return None }
        while sp_ > 0 { sp_ -= 1; let mut i = st[sp_]; loop { let n = &self.nodes[i as usize];
            if n.n > 0 { for t in n.a..n.a + n.n { let q = &self.tri[t as usize]; let e1 = q[1] - q[0]; let e2 = q[2] - q[0]; let p = d.cross(e2); let det = e1.dot(p); if det.abs() < 1e-16 { continue } let iv = 1. / det; let s = o - q[0]; let u = s.dot(p) * iv; if u < 0. || u > 1. { continue } let r = s.cross(e1); let v = d.dot(r) * iv; if v < 0. || u + v > 1. { continue } let tt = e2.dot(r) * iv; if tt > 1e-6 && tt < best.t { best = Hit { t: tt, tri: self.id[t as usize], u, v, back: det < 0. }; if any { return Some(best) } } } break }
            let (l, r) = (i + 1, i + n.a); let (dl, dr) = (bx(&self.nodes[l as usize], best.t), bx(&self.nodes[r as usize], best.t));
            if dl == f32::MAX && dr == f32::MAX { break } if dl <= dr { if dr < f32::MAX { st[sp_] = r; sp_ += 1 } i = l } else { if dl < f32::MAX { st[sp_] = l; sp_ += 1 } i = r }
        } } if best.tri == u32::MAX { None } else { Some(best) }
    }
}
