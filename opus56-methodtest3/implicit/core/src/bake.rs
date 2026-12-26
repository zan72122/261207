//! 光の焼き込み：抽出したメッシュの頂点ごとに、空・建物・石畳からのやわらかい光を集める（ラジオシティ風の2回反射）
use crate::{bvh::*, part::*, vec::*}; use rayon::prelude::*;
#[derive(Clone, Copy, Default)] pub struct Lit { pub e: V3, pub ao: f32, pub th: f32 }
pub const SUN: V3 = v3(-0.86, 0.41, 0.31);
pub struct Look { pub sun: V3, pub zen: V3, pub mid: V3, pub hor_s: V3, pub hor_a: V3, pub belt: V3, pub gnd: V3, pub glow: V3 }
pub fn look() -> Look { Look { sun: oklch(0.92, 0.078, 72.) * 3.5, zen: oklch(0.56, 0.105, 276.) * 0.80, mid: oklch(0.72, 0.085, 300.) * 0.82, hor_s: oklch(0.89, 0.105, 68.) * 1.35, hor_a: oklch(0.70, 0.075, 285.) * 0.82, belt: oklch(0.81, 0.090, 12.) * 0.95, gnd: oklch(0.45, 0.04, 40.) * 0.5, glow: oklch(0.92, 0.10, 72.) * 2.2 } }
/// 夕方の空（GLSL 側と同じ式）
pub fn sky(l: &Look, d: V3) -> V3 {
    let s = SUN.norm(); let az = (d.x * s.x + d.z * s.z) / (d.x.hypot(d.z) * s.x.hypot(s.z)).max(1e-4); let a = (0.5 + 0.5 * az).clamp(0., 1.); let e = d.y.max(0.);
    let hor = l.hor_a.mix(l.hor_s, a.powf(2.2)); let belt = l.belt.mix(l.hor_s, a.powf(2.5)); let mut c = hor.mix(belt, smooth(0.0, 0.13, e)); c = c.mix(l.mid, smooth(0.10, 0.42, e)); c = c.mix(l.zen, smooth(0.30, 0.95, e));
    let g = d.dot(s).max(0.); c += l.glow * (0.55 * g.powi(40) + 0.22 * g.powi(6)); if d.y < 0. { c = c.mix(l.gnd, smooth(0., 0.10, -d.y)) } c }
pub fn light(parts: &[Baked], rays: usize) -> Vec<Vec<Lit>> {
    let look = look(); let sun = SUN.norm(); let mut pos: Vec<V3> = vec![]; let mut nrm = vec![]; let mut at: Vec<Attr> = vec![]; let mut idx: Vec<u32> = vec![]; let mut off = vec![]; let mut lamps: Vec<V3> = vec![];
    for b in parts { let o = pos.len() as u32; off.push(o as usize); pos.extend_from_slice(&b.m.pos); nrm.extend_from_slice(&b.m.nrm); at.extend_from_slice(&b.at); if b.group == "pour0" { continue } idx.extend(b.m.idx.iter().map(|i| i + o)); }
    for (x, z, a) in [(-4.6f32, -0.6f32, 0.5f32), (3.9, -3.1, -0.6), (-1.2, -5.2, 0.1), (3.6, 3.4, 0.8), (-3.9, 4.0, -0.7)] { for (lx, ly) in [(0.38f32, 2.97f32), (-0.38, 2.97), (0., 3.14)] { lamps.push(M3::ry(a).mul(v3(lx, ly, 0.)) + v3(x, 0., z)) } }
    // 数値でない値が混じると反射で広がるので、先に部品ごとに数えて知らせる
    for (b, o) in parts.iter().zip(&off) { let f = |v: V3| v.x.is_finite() && v.y.is_finite() && v.z.is_finite(); let n = b.m.pos.len(); let c = (0..n).filter(|i| !f(pos[o + i])).count(); let d = (0..n).filter(|i| !f(nrm[o + i]) || nrm[o + i].len2() < 0.5).count(); let e = (0..n).filter(|i| !f(at[o + i].col)).count(); if c + d + e > 0 { eprintln!("BAD {} pos {c} nrm {d} col {e}", b.name) } }
    // 継ぎ目で複製した頂点は同じ点として扱う（光の粒が継ぎ目に出ないように）
    let rep: Vec<u32> = { let mut h: std::collections::HashMap<[u32; 4], u32> = Default::default(); let mut r = vec![0u32; pos.len()]; for (b, o) in parts.iter().zip(&off) { h.clear(); for i in *o..*o + b.m.pos.len() { let p = pos[i]; r[i] = *h.entry([p.x.to_bits(), p.y.to_bits(), p.z.to_bits(), nrm[i].x.to_bits()]).or_insert(i as u32) } } r };
    let bvh = Bvh::new(&pos, &idx); let n = pos.len(); let lampc = oklch(0.88, 0.11, 70.) * 0.10; let inlamp = |p: V3| lamps.iter().any(|l| (*l - p).len2() < 0.03);
    // 直接光（太陽と街灯）
    let cosd = |n: V3, a: f32, b: f32| { let t = n.any_perp(); let q = n.cross(t); let s = b.sqrt(); let ph = a * std::f32::consts::TAU; (t * (s * ph.cos()) + q * (s * ph.sin()) + n * (1. - b).max(0.).sqrt()).norm() };
    let direct: Vec<V3> = (0..n).into_par_iter().map(|i| { let nn = nrm[i]; let o = pos[i] + nn * 0.002; let mut rng = Rng::new(rep[i] as u64 + 77); let nd = nn.dot(sun); let mut s = 0.; if nd > 0. { for _ in 0..4 { let d = (sun + v3(rng.r(-1., 1.), rng.r(-1., 1.), rng.r(-1., 1.)) * 0.02).norm(); if bvh.trace(o, d, 1e9, true).is_none() { s += 0.25 } } } look.sun * (nd.max(0.) * s) }).collect();
    let lampe: Vec<V3> = (0..n).into_par_iter().map(|i| { let nn = nrm[i]; let o = pos[i] + nn * 0.002; let mut e = sp(0.); if at[i].det == 9 { return e } for l in &lamps { let d = *l - pos[i]; let r2 = d.len2(); if r2 > 36. { continue } let r = r2.sqrt(); let c = nn.dot(d) / r; if c <= 0. { continue } if bvh.trace(o, d / r, (r - 0.17).max(0.01), true).is_none() { e += lampc * (c * 6.0 / (r2 + 0.03)) } } e }).collect();
    let hitw = |h: &Hit| { let t = h.tri as usize * 3; (idx[t] as usize, idx[t + 1] as usize, idx[t + 2] as usize, 1. - h.u - h.v, h.u, h.v) };
    let mut e = vec![sp(0.); n]; let mut ao = vec![1f32; n]; let mut ok = vec![1f32; n]; let passes = 2;
    for ps in 0..passes { let prev = e.clone(); let nr = if ps == 0 { rays / 2 } else { rays }; let r: Vec<(V3, f32, f32)> = (0..n).into_par_iter().map(|i| { let nn = nrm[i]; let o = pos[i] + nn * 0.0015; let mut rng = Rng::new((rep[i] as u64) * 31 + ps as u64); let (sa, sb) = (rng.f(), rng.f()); let mut s = sp(0.); let mut occ = 0f32; let mut inside = 0usize;
            for k in 0..nr { let a = (sa + k as f32 * 0.754877666).fract(); let b = (sb + k as f32 * 0.569840296).fract(); let d = cosd(nn, a, b); match bvh.trace(o, d, 1e9, false) { None => s += sky(&look, d), Some(h) => { if h.back { inside += 1; continue } occ += (-h.t / 0.45).exp(); let (a, b, c, wa, wb, wc) = hitw(&h); if at[a].det == 9 { let p = o + d * h.t; if !inlamp(p) { s += at[a].col * 1.5 } continue } let alb = at[a].col * wa + at[b].col * wb + at[c].col * wc; let el = (direct[a] + prev[a] + lampe[a]) * wa + (direct[b] + prev[b] + lampe[b]) * wb + (direct[c] + prev[c] + lampe[c]) * wc; s += alb * el * if at[a].det == 3 { 1. } else { 1. - 0.6 * at[a].metal } } } }
            // 裏面に当たった光線＝他の立体に埋まっている。その分は数えず、ほとんど埋まった頂点は隣から埋め直す
            let m = (nr - inside).max(1) as f32; (s / m, 1. - occ / m, if inside * 5 > nr * 3 { 0.002 } else { 1. }) }).collect(); for (i, (a, b, c)) in r.into_iter().enumerate() { e[i] = a; ao[i] = b; ok[i] = c } }
    for i in 0..n { e[i] += lampe[i] }
    // 粒を面に沿ってならす
    for _ in 0..4 { let mut s: Vec<(V3, f32, f32, f32)> = (0..n).map(|i| { let w = 2. * ok[i]; (e[i] * w, ao[i] * w, w, 0.) }).collect(); for t in idx.chunks(3) { for k in 0..3 { let (a, b) = (rep[t[k] as usize] as usize, rep[t[(k + 1) % 3] as usize] as usize); let w = nrm[a].dot(nrm[b]).max(0.).powi(4) / (1. + (pos[a] - pos[b]).len() * 12.); let (wa, wb) = (w * ok[a], w * ok[b]); s[a].0 += e[b] * wb; s[a].1 += ao[b] * wb; s[a].2 += wb; s[a].3 = s[a].3.max(ok[b] * w); s[b].0 += e[a] * wa; s[b].1 += ao[a] * wa; s[b].2 += wa; s[b].3 = s[b].3.max(ok[a] * w) } } for i in 0..n { e[i] = s[i].0 / s[i].2; ao[i] = s[i].1 / s[i].2; if s[i].3 > 0.2 { ok[i] = 1. } } for i in 0..n { let j = rep[i] as usize; e[i] = e[j]; ao[i] = ao[j]; ok[i] = ok[j] } }
    // まばたきで引き伸ばされるまぶたの縁は、まつ毛の影の粒をさらにならす（閉じたときの縦すじを防ぐ）
    let lid = |i: usize| at[i].det == 1 && at[i].w1 > 0.02 && at[i].w0 > 0.9; let lt: Vec<[usize; 3]> = idx.chunks(3).map(|t| [rep[t[0] as usize] as usize, rep[t[1] as usize] as usize, rep[t[2] as usize] as usize]).filter(|t| t.iter().all(|&i| lid(i))).collect();
    let mut lv: Vec<usize> = lt.iter().flatten().copied().collect(); lv.sort_unstable(); lv.dedup(); let mut acc = vec![(sp(0.), 0f32, 0f32); n];
    for _ in 0..24 { for &i in &lv { acc[i] = (e[i] * 2., ao[i] * 2., 2.) } for t in &lt { for k in 0..3 { let (a, b) = (t[k], t[(k + 1) % 3]); acc[a].0 += e[b]; acc[a].1 += ao[b]; acc[a].2 += 1.; acc[b].0 += e[a]; acc[b].1 += ao[a]; acc[b].2 += 1. } } for &i in &lv { e[i] = acc[i].0 / acc[i].2; ao[i] = acc[i].1 / acc[i].2 } }
    for i in 0..n { let j = rep[i] as usize; if lid(j) { e[i] = e[j]; ao[i] = ao[j] } }
    // 厚み（光が透ける所）
    let th: Vec<f32> = (0..n).into_par_iter().map(|i| { if at[i].sss < 0.05 || at[i].det == 3 { return 0. } let o = pos[i] - nrm[i] * 0.0008; let mut rng = Rng::new(rep[i] as u64 + 5); let mut s = 0.; for _ in 0..8 { let d = cosd(-nrm[i], rng.f(), rng.f() * 0.5); let t = bvh.trace(o, d, 0.3, false).map_or(0.3, |h| h.t); s += (-t / 0.012).exp() } s / 8. }).collect();
    parts.iter().zip(&off).map(|(b, &o)| (0..b.m.pos.len()).map(|i| Lit { e: e[o + i], ao: ao[o + i], th: th[o + i] }).collect()).collect()
}
