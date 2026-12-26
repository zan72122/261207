//! 石畳。単位 m。高さ関数を「y - h(x,z)」の陰関数として扱う
use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc; use super::figure::PI;
/// (石の縁までの内側距離, 石の番号ハッシュ, 石の中心からのずれ)
pub fn sett(x: f32, z: f32) -> (f32, f32, f32, f32) {
    let r = (x * x + z * z).sqrt(); let a = z.atan2(x);
    if r < 3.92 { let w = 0.132; let k = ((r - 1.42) / w).floor(); let rc = 1.42 + (k + 0.5) * w; let n = (2. * PI * rc / 0.150).round().max(6.); let ph = hash3(k as i32, 7, 3); let t = (a / (2. * PI) + 0.5) * n + ph; let j = t.floor(); let jw = 0.12 * (hash3(k as i32, j as i32, 1) - 0.5); let u = (t - j - 0.5 + 0.0 * jw) * 2. * PI * rc / n; let v = r - rc; let (hw, hh) = (PI * rc / n, w * 0.5); (box2(u, v, hw - 0.007, hh - 0.007, 0.026), hash3(k as i32, (j as i32).rem_euclid(n as i32), 5), u, v) }
    else if r < 4.34 { let n = 40.; let t = (a / (2. * PI) + 0.5) * n; let j = t.floor(); let u = (t - j - 0.5) * 2. * PI * 4.13 / n; let v = r - 4.13; (box2(u, v, PI * 4.13 / n - 0.008, 0.21 - 0.012, 0.03), hash3(j as i32, 99, 5), u, v) }
    else { let lane = 1.5; let sx = x / lane; let i = sx.floor(); let fx = sx - i - 0.5; let zz = z + 0.42 * (PI * fx).cos() + if (i as i32) & 1 == 0 { 0. } else { 0.083 }; let w = 0.166; let k = (zz / w).floor(); let v = zz - (k + 0.5) * w; let n = 9.; let t = (fx + 0.5) * n; let j = t.floor(); let u = (t - j - 0.5) * lane / n; (box2(u, v, lane / n * 0.5 - 0.008, w * 0.5 - 0.008, 0.028), hash3(i as i32 * 31 + j as i32, k as i32, 9), u, v) }
}
pub fn height(x: f32, z: f32, detail: bool) -> f32 { let (d, id, u, v) = sett(x, z); let id2 = (id * 137.).fract(); let id3 = (id * 971.).fract(); let mut h = -0.021 * smooth(-0.018, 0.006, d) + 0.0052 * (id - 0.5) + (u * (id2 - 0.5) + v * (id3 - 0.5)) * if x * x + z * z > 15.3 && x * x + z * z < 18.9 { 0.012 } else { 0.035 } - 0.0042 * (u * u + v * v).min(0.0085) / 0.0085 * (0.6 + 0.8 * id2); if detail { h += 0.0016 * fbm(v3(x * 26., id * 20., z * 26.), 2) } h }
pub fn sett_attr(p: V3, _n: V3) -> Attr { let (d, id, _, _) = sett(p.x, p.z); let id2 = (id * 57.).fract(); let r = (p.x * p.x + p.z * p.z).sqrt(); let base = if (3.92..4.34).contains(&r) { oklch(0.70, 0.032, 65.) } else { cmix(cmix(oklch(0.52, 0.034, 300.), oklch(0.62, 0.030, 50.), id), oklch(0.47, 0.04, 25.), 0.5 * smooth(0.75, 1.0, id2)) };
    let c = cmix(base, oklch(0.60, 0.035, 60.), 0.35 * (0.5 + 0.5 * fbm(p * 3., 2))); let g = smooth(-0.012, 0.004, d); at(cmix(c, oklch(0.36, 0.035, 330.), g * 0.85), mix(mix(0.42, 0.60, id2), 0.85, g)).det(7) }
pub fn parts() -> Vec<Part> {
    let mut v = vec![]; let f = |p: V3| { let r = (p.x * p.x + p.z * p.z).sqrt(); ((p.y - height(p.x, p.z, true)) * 0.62).max((1.40 - r) * 0.7).max(-0.10 - p.y) }; let near = move |p: V3| f(p).max((p.x * p.x + p.z * p.z).sqrt() - 4.343); let mid = move |p: V3| f(p).max(4.337 - p.x.hypot(p.z)).max(p.x.hypot(p.z) - 6.903); let far = move |p: V3| f(p).max(6.897 - p.x.hypot(p.z)).max(p.x.hypot(p.z) - 10.6);
    v.push(Part::new("floor", "setts_near", Arc::new(Fun(near)), v3(-4.5, -0.06, -4.5), v3(4.5, 0.05, 4.5), 0.0135, Box::new(sett_attr)).ne(0.004).err(0.0015).weights(0.12, 0.25).smooth(1));
    v.push(Part::new("floor", "setts_mid", Arc::new(Fun(mid)), v3(-7., -0.06, -7.), v3(7., 0.05, 7.), 0.0165, Box::new(sett_attr)).ne(0.0045).err(0.0026).weights(0.08, 0.16).smooth(1));
    v.push(Part::new("floor", "setts_far", Arc::new(Fun(far)), v3(-10.7, -0.06, -10.7), v3(10.7, 0.05, 10.7), 0.026, Box::new(sett_attr)).ne(0.007).err(0.0050).weights(0.035, 0.08).smooth(1)); v
}
