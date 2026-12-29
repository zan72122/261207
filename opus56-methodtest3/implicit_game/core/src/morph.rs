//! 場のモーフを、頂点の対応が付いたキーフレームに焼く。
//! 仕上がりの網（t=1）から出発し、場を少しずつ t=0 へ戻しながら、頂点を毎回その時刻の零面へ押し当てる
use crate::{mt::*, sdf::*, vec::*}; use rayon::prelude::*;
pub struct Frames { pub t: Vec<f32>, pub pos: Vec<Vec<V3>>, pub nrm: Vec<Vec<V3>> }
pub fn bake<F: Field>(m: &Mesh, field: impl Fn(f32) -> F + Sync, advect: impl Fn(V3, f32, f32) -> V3 + Sync, times: &[f32], sub: usize, h: f32, ne: f32) -> Frames {
    let n = m.pos.len(); let mut key = std::collections::HashMap::new(); let rep: Vec<usize> = m.pos.iter().enumerate().map(|(i, p)| *key.entry([p.x.to_bits(), p.y.to_bits(), p.z.to_bits()]).or_insert(i)).collect(); // 複製された頂点は一緒に動かす
    let mut nb: Vec<Vec<u32>> = vec![vec![]; n]; for t in m.idx.chunks(3) { for k in 0..3 { let (a, b) = (rep[t[k] as usize], rep[t[(k + 1) % 3] as usize]); if !nb[a].contains(&(b as u32)) { nb[a].push(b as u32) } if !nb[b].contains(&(a as u32)) { nb[b].push(a as u32) } } }
    let mut pos = m.pos.clone(); let mut out = Frames { t: times.to_vec(), pos: vec![], nrm: vec![] }; let mut ts = times.to_vec(); ts.sort_by(|a, b| b.total_cmp(a)); let mut cur = 1f32;
    for &tt in &ts { let st = (((cur - tt) * sub as f32).ceil() as usize).max(if tt < 1. { 1 } else { 0 }); for s in 0..st { let t0 = cur + (tt - cur) * s as f32 / st as f32; let t1 = cur + (tt - cur) * (s + 1) as f32 / st as f32; let f = field(t1);
            pos.par_iter_mut().for_each(|p| *p = advect(*p, t0, t1));
            for pass in 0..2 { let q: Vec<V3> = (0..n).into_par_iter().map(|i| { if rep[i] != i { return pos[i] } let mut p = pos[i]; let mut g = grad(&f, p, ne); if pass == 1 && !nb[i].is_empty() { let c = nb[i].iter().fold(sp(0.), |a, &j| a + pos[j as usize]) / nb[i].len() as f32; let d = c - p; let u = g.norm(); p += (d - u * u.dot(d)) * 0.35 } for _ in 0..3 { let d = f.d(p); g = grad(&f, p, ne); let l = g.len2().max(0.09); let mv = g * (d / l); let ml = mv.len(); p -= if ml > 2. * h { mv * (2. * h / ml) } else { mv } } p }).collect(); pos = q; for i in 0..n { pos[i] = pos[rep[i]] } } }
        cur = tt; let f = field(tt); let nr: Vec<V3> = if tt >= 1. { m.nrm.clone() } else { pos.par_iter().map(|p| grad(&f, *p, ne * 1.5).norm()).collect() }; out.pos.push(pos.clone()); out.nrm.push(nr) }
    out.t = ts; out.t.reverse(); out.pos.reverse(); out.nrm.reverse(); out }
