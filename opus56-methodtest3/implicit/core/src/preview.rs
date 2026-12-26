//! 造形中の速い下見（CPU の経路追跡・1回反射）。最終の描画はブラウザのラスタライズ
use crate::{bvh::*, part::*, vec::*}; use rayon::prelude::*;
pub struct Cam { pub eye: V3, pub at: V3, pub fov: f32, pub w: usize, pub h: usize }
pub fn sky(d: V3) -> V3 { let t = d.y; let hor = oklch(0.86, 0.07, 45.); let zen = oklch(0.62, 0.10, 275.); let gr = oklch(0.42, 0.05, 40.); let c = if t > 0. { hor.mix(zen, smooth(0., 0.7, t)) } else { hor.mix(gr, smooth(0., 0.25, -t)) }; let s = d.dot(v3(-0.72, 0.36, 0.6).norm()).max(0.); c * 0.75 + oklch(0.9, 0.1, 65.) * (s.powi(6) * 1.2) }
pub fn render(parts: &[Baked], cam: &Cam, spp: usize, sun: V3, sunc: V3) -> Vec<V3> {
    let mut pos = vec![]; let mut nrm = vec![]; let mut at = vec![]; let mut idx = vec![];
    for b in parts { for x in if b.inst.is_empty() { vec![Xf::I] } else { b.inst.clone() } { let o = pos.len() as u32; pos.extend(b.m.pos.iter().map(|p| x.p(*p))); nrm.extend(b.m.nrm.iter().map(|p| x.dir(*p))); at.extend_from_slice(&b.at); idx.extend(b.m.idx.iter().map(|i| i + o)) } }
    let bvh = Bvh::new(&pos, &idx); let sun = sun.norm(); let (w, h) = (cam.w, cam.h);
    let f = (cam.at - cam.eye).norm(); let r = f.cross(v3(0., 1., 0.)).norm(); let u = r.cross(f); let k = (cam.fov.to_radians() * 0.5).tan();
    let surf = |ht: &Hit| -> (V3, V3, Attr) { let t = ht.tri as usize * 3; let (a, b, c) = (idx[t] as usize, idx[t + 1] as usize, idx[t + 2] as usize); let w = 1. - ht.u - ht.v; let n = (nrm[a] * w + nrm[b] * ht.u + nrm[c] * ht.v).norm(); let g = (pos[b] - pos[a]).cross(pos[c] - pos[a]).norm(); let mut m = at[a]; m.col = at[a].col * w + at[b].col * ht.u + at[c].col * ht.v; m.rough = at[a].rough * w + at[b].rough * ht.u + at[c].rough * ht.v; m.metal = at[a].metal * w + at[b].metal * ht.u + at[c].metal * ht.v; m.sss = at[a].sss * w + at[b].sss * ht.u + at[c].sss * ht.v; (n, g, m) };
    let cosd = |n: V3, r: &mut Rng| { let (a, b) = (r.f() * std::f32::consts::TAU, r.f()); let t = n.any_perp(); let q = n.cross(t); let s = b.sqrt(); (t * (s * a.cos()) + q * (s * a.sin()) + n * (1. - b).sqrt()).norm() };
    let scale = (cam.at - cam.eye).len() * 1e-4;
    (0..w * h).into_par_iter().map(|i| { let (x, y) = (i % w, i / w); let mut rng = Rng::new(i as u64 * 7919 + 13); let mut acc = sp(0.);
        for _ in 0..spp { let px = ((x as f32 + rng.f()) / w as f32 * 2. - 1.) * k * w as f32 / h as f32; let py = (1. - (y as f32 + rng.f()) / h as f32 * 2.) * k; let d = (f + r * px + u * py).norm();
            let mut c = sp(0.); match bvh.trace(cam.eye, d, 1e9, false) { None => c = sky(d), Some(ht) => {
                let p = cam.eye + d * ht.t; let (mut n, mut g, m) = surf(&ht); if g.dot(d) > 0. { g = -g; n = -n; if ht.back { c += oklch(0.6, 0.25, 330.) * 0.3 } } if n.dot(d) > 0. { n = (n - d * (n.dot(d) * 1.02)).norm() }
                let o = p + g * scale; let vis = |o: V3, d: V3| bvh.trace(o, d, 1e9, true).is_none(); let jit = (sun + v3(rng.r(-1., 1.), rng.r(-1., 1.), rng.r(-1., 1.)) * 0.03).norm();
                let ndl = n.dot(jit); let wr = m.sss * 0.16; let dl = v3(sat((ndl + wr) / (1. + wr)), sat((ndl + wr * 0.4) / (1. + wr * 0.4)), sat((ndl + wr * 0.25) / (1. + wr * 0.25)));
                let sh = if g.dot(jit) > -0.2 && (g.dot(jit) <= 0. || vis(o, jit)) { 1. } else { 0. };
                let dif = m.col * (1. - m.metal); c += dif * dl * sunc * sh;
                let b = cosd(n, &mut rng); c += dif * match bvh.trace(o, b, 1e9, false) { None => sky(b), Some(h2) => { let p2 = o + b * h2.t; let (mut n2, _, m2) = surf(&h2); if n2.dot(b) > 0. { n2 = -n2 } let s2 = if n2.dot(sun) > 0. && vis(p2 + n2 * scale, sun) { n2.dot(sun) } else { 0. }; m2.col * (sunc * s2 + sky(n2) * 0.45) } };
                let f0 = sp(0.04).mix(m.col, m.metal); let hv = (jit - d).norm(); let a = (m.rough * m.rough).max(0.003); let nh = sat(n.dot(hv)); let dd = a * a / (std::f32::consts::PI * (nh * nh * (a * a - 1.) + 1.).powi(2)); let fr = f0 + (sp(1.) - f0) * (1. - sat(-d.dot(hv))).powi(5); c += fr * sunc * (sat(ndl) * sh * (dd * 0.25 / (0.1 + sat(-n.dot(d)))).min(12.));
                let rf = (d - n * (2. * n.dot(d)) + cosd(n, &mut rng) * (a * 0.7)).norm(); let fv = f0 + (sp(1.) - f0) * ((1. - sat(-n.dot(d))).powi(5) * (1. - m.rough)); if rf.dot(g) > 0. { c += fv * match bvh.trace(o, rf, 1e9, false) { None => sky(rf), Some(h2) => { let (n2, _, m2) = surf(&h2); m2.col * (sky(n2) * 0.4 + sunc * sat(n2.dot(sun)) * 0.4) } } }
            } } acc += c.min(sp(20.)) } acc / spp as f32 }).collect()
}
pub fn save(path: &str, img: &[V3], w: usize, h: usize, exp: f32) {
    let aces = |x: f32| sat((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); let mut o = Vec::with_capacity(w * h * 3); for c in img { let c = *c * exp; for x in [c.x, c.y, c.z] { o.push((srgb(aces(x)) * 255. + 0.5) as u8) } }
    let f = std::io::BufWriter::new(std::fs::File::create(path).unwrap()); let mut e = png::Encoder::new(f, w as u32, h as u32); e.set_color(png::ColorType::Rgb); e.set_depth(png::BitDepth::Eight); e.write_header().unwrap().write_image_data(&o).unwrap();
}
