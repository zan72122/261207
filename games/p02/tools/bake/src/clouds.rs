//! `clouds OUT W H`: paints the sea of clouds round the library, ready to be lit again at any hour.
//!
//! sky0.png  R low sun light, G light of the sky, B cover   (panorama, longitude x latitude -45..+60)
//! sky1.png  R high sun light, G light from below, B high thin cloud
//! puff.png  four single clouds, R lit from the left, G sky light, B lit from the right, A cover
mod bvh;
use bvh::*;
use std::f32::consts::{PI, TAU};

fn hash(x: i32, y: i32, z: i32, s: u32) -> u32 {
    let mut h = (x as u32).wrapping_mul(0x8DA6_B343) ^ (y as u32).wrapping_mul(0xD816_3841) ^ (z as u32).wrapping_mul(0xCB1A_B31F) ^ s.wrapping_mul(0x9E37_79B9);
    h ^= h >> 15; h = h.wrapping_mul(0x2C1B_3C6D); h ^= h >> 12; h = h.wrapping_mul(0x297A_2D39); h ^ (h >> 15)
}
fn hf(h: u32) -> f32 { (h & 0xff_ffff) as f32 / 16_777_216.0 }
fn grad(h: u32, d: V) -> f32 { let a = hf(h) * TAU; let z = hf(h.wrapping_mul(0x1234_5671)) * 2.0 - 1.0; let r = (1.0 - z * z).sqrt(); d[0] * a.cos() * r + d[1] * z + d[2] * a.sin() * r }
fn perlin(p: V, per: i32, s: u32) -> f32 {
    let i = p.map(|v| v.floor() as i32); let f = [p[0] - i[0] as f32, p[1] - i[1] as f32, p[2] - i[2] as f32]; let w = f.map(|t| t * t * t * (t * (t * 6.0 - 15.0) + 10.0)); let mut r = 0.0;
    for k in 0..8 { let o = [k & 1, k >> 1 & 1, k >> 2 & 1]; let h = hash((i[0] + o[0]).rem_euclid(per), (i[1] + o[1]).rem_euclid(per), (i[2] + o[2]).rem_euclid(per), s); let mut q = 1.0; for j in 0..3 { q *= if o[j] == 1 { w[j] } else { 1.0 - w[j] }; } r += q * grad(h, [f[0] - o[0] as f32, f[1] - o[1] as f32, f[2] - o[2] as f32]); } r * 1.3
}
fn worley(p: V, per: i32, s: u32) -> f32 {
    let i = p.map(|v| v.floor() as i32); let mut b = 9.0f32;
    for x in -1..=1 { for y in -1..=1 { for z in -1..=1 { let c = [i[0] + x, i[1] + y, i[2] + z]; let h = hash(c[0].rem_euclid(per), c[1].rem_euclid(per), c[2].rem_euclid(per), s); let q = [c[0] as f32 + hf(h), c[1] as f32 + hf(h.wrapping_mul(0x51ED_270B)), c[2] as f32 + hf(h.wrapping_mul(0xB529_7A4D))]; let d = sub(q, p); b = b.min(dot(d, d)); } } } b.sqrt().min(1.0)
}
struct Vol { n: usize, d: Vec<f32> }
impl Vol {
    fn new(n: usize, f: impl Fn(V) -> f32 + Sync) -> Self { let mut d = vec![0.0; n * n * n]; let t = std::thread::available_parallelism().map_or(4, |x| x.get()); let c = n.div_ceil(t); std::thread::scope(|s| { for (k, part) in d.chunks_mut(c * n * n).enumerate() { let f = &f; s.spawn(move || { for (i, o) in part.iter_mut().enumerate() { let j = i + k * c * n * n; *o = f([(j % n) as f32 / n as f32, (j / n % n) as f32 / n as f32, (j / n / n) as f32 / n as f32]); } }); } }); Vol { n, d } }
    #[inline] fn at(&self, p: V) -> f32 { let n = self.n as f32; let q = p.map(|v| (v - v.floor()) * n); let i = q.map(|v| v as usize % self.n); let f = [q[0].fract(), q[1].fract(), q[2].fract()]; let j = i.map(|v| (v + 1) % self.n); let g = |a: usize, b: usize, c: usize| self.d[(c * self.n + b) * self.n + a]; let l = |a: f32, b: f32, t: f32| a + (b - a) * t;
        l(l(l(g(i[0], i[1], i[2]), g(j[0], i[1], i[2]), f[0]), l(g(i[0], j[1], i[2]), g(j[0], j[1], i[2]), f[0]), f[1]), l(l(g(i[0], i[1], j[2]), g(j[0], i[1], j[2]), f[0]), l(g(i[0], j[1], j[2]), g(j[0], j[1], j[2]), f[0]), f[1]), f[2]) }
}
fn ss(a: f32, b: f32, x: f32) -> f32 { let t = ((x - a) / (b - a)).clamp(0.0, 1.0); t * t * (3.0 - 2.0 * t) }
fn hg(c: f32, g: f32) -> f32 { (1.0 - g * g) / (4.0 * PI * (1.0 + g * g - 2.0 * g * c).powf(1.5)) }

fn main() {
    let a: Vec<String> = std::env::args().collect(); let out = &a[1]; let (w, h): (usize, usize) = (a.get(2).map_or(2048, |s| s.parse().unwrap()), a.get(3).map_or(768, |s| s.parse().unwrap())); let t0 = std::time::Instant::now();
    let base = Vol::new(128, |p| { let q = |s: f32| mul(p, s); let pf = perlin(q(4.0), 4, 1) * 0.6 + perlin(q(8.0), 8, 2) * 0.3 + perlin(q(16.0), 16, 3) * 0.15; let wf = 0.625 * (1.0 - worley(q(4.0), 4, 4)) + 0.25 * (1.0 - worley(q(8.0), 8, 5)) + 0.125 * (1.0 - worley(q(16.0), 16, 6)); let pn = pf * 0.5 + 0.5; (pn - (1.0 - wf) * 0.55).clamp(0.0, 1.0) * 0.55 + wf * 0.62 });
    let fine = Vol::new(64, |p| { let q = |s: f32| mul(p, s); 0.55 * (1.0 - worley(q(4.0), 4, 11)) + 0.3 * (1.0 - worley(q(8.0), 8, 12)) + 0.15 * (1.0 - worley(q(16.0), 16, 13)) });
    eprintln!("noise {:.1?}", t0.elapsed());
    let field = |x: f32, z: f32, s: u32| -> f32 { let mut r = 0.0; let mut am = 0.5; let mut f = 1.0; for o in 0..5 { r += am * perlin([x * f + 3.1, o as f32 * 7.7 + s as f32, z * f + 1.7], 4096, s + o); am *= 0.5; f *= 2.03; } r };
    // tops of the clouds over a plan of the country, metres; the library floats at 0
    let top = |x: f32, z: f32| -> f32 { let d = x.hypot(z); let lump = field(x / 900.0, z / 900.0, 40); let mid = field(x / 330.0 + 9.0, z / 330.0, 47); let tower = ss(0.02, 0.50, field(x / 1700.0, z / 1700.0, 61) + 0.24 * lump + 0.03); let far = ss(380.0, 1500.0, d) * (1.0 - 0.50 * ss(4500.0, 9000.0, d)); -118.0 + 175.0 * lump + 46.0 * mid * (1.0 - 0.6 * ss(1500.0, 4000.0, d)) + 700.0 * tower.powf(1.7) * far };
    let density = |p: V, tp: f32, cheap: bool| -> f32 { let low = -330.0; if p[1] > tp || p[1] < low { return 0.0; } let hh = ((p[1] - low) / (tp - low)).clamp(0.0, 1.0); let shape = ss(0.0, 0.10, hh) * (1.0 - hh.powf(3.6)); let b = base.at([p[0] / 690.0, p[1] / 540.0, p[2] / 690.0]); let c = 1.0 - 0.80 * shape; let mut d = ((b - c * 0.72) / (1.0 - c * 0.72)).clamp(0.0, 1.0) * shape.sqrt(); if !cheap && d > 0.0 { let e = fine.at([p[0] / 118.0, p[1] / 118.0, p[2] / 118.0]) * 0.62 + fine.at([p[0] / 37.0, p[1] / 37.0 + 0.3, p[2] / 37.0]) * 0.38; d = ((d - (1.0 - e) * 0.34) / 0.66).max(0.0); } d };
    let sa = norm([60f32.to_radians().sin() * 0.968, 0.25, 60f32.to_radians().cos() * 0.968]); let sb = norm([-(50f32.to_radians().sin()) * 0.67, 0.743, 50f32.to_radians().cos() * 0.67]);
    let sigma = 0.052f32;
    let lit = |p: V, l: V| -> f32 { let mut od = 0.0; let mut s = 9.0; let mut q = p; for _ in 0..6 { q = add(q, mul(l, s)); od += density(q, top(q[0], q[2]), true) * s; s *= 1.75; } od * sigma };
    let phase = |c: f32, od: f32| -> f32 { let mut r = 0.0; let (mut e, mut am, mut g) = (1.0f32, 1.0f32, 1.0f32); for _ in 0..4 { r += am * (-od * e).exp() * (0.72 * hg(c, 0.72 * g) + 0.28 * hg(c, -0.22 * g)); e *= 0.36; am *= 0.60; g *= 0.55; } r * 4.0 * PI * 0.42 };
    let h = if std::env::var("PUFF").is_ok() { 0 } else { h }; let mut sky = vec![[0.0f32; 6]; w * h]; let nt = std::thread::available_parallelism().map_or(4, |x| x.get()); let rows = std::sync::atomic::AtomicUsize::new(0); let ptr = sky.as_mut_ptr() as usize;
    std::thread::scope(|s| { for _ in 0..nt { s.spawn(|| loop { let y = rows.fetch_add(1, std::sync::atomic::Ordering::Relaxed); if y >= h { break; }
        // SAFETY: each row index is handed to one thread only.
        let row = unsafe { std::slice::from_raw_parts_mut((ptr as *mut [f32; 6]).add(y * w), w) };
        let lat = (60.0 - 105.0 * (y as f32 + 0.5) / h as f32).to_radians();
        for (x, o) in row.iter_mut().enumerate() {
            let lon = (x as f32 + 0.5) / w as f32 * TAU; let d = [lon.sin() * lat.cos(), lat.sin(), lon.cos() * lat.cos()]; let (ca, cb) = (dot(d, sa), dot(d, sb)); let jit = hf(hash(x as i32, y as i32, 0, 5));
            let (mut tr, mut r, mut g, mut b, mut under) = (1.0f32, 0.0f32, 0.0f32, 0.0f32, 0.0f32); let mut t = 90.0 + 30.0 * jit; let mut quiet = 0;
            while t < 11000.0 && tr > 0.01 {
                let p = mul(d, t); if p[1] > 640.0 || p[1] < -335.0 { if (d[1] >= 0.0 && p[1] > 640.0) || (d[1] < 0.0 && p[1] < -335.0) { break; } }
                let tp = top(p[0], p[2]); let st = (3.5 + t * 0.0115).min(95.0); let dn = density(p, tp, false);
                if dn <= 0.0 { quiet += 1; t += st * if quiet > 4 { 2.1 } else { 1.0 }; continue; } quiet = 0;
                let ext = dn * sigma * 1.15; let a = 1.0 - (-ext * st).exp(); let (oa, ob) = (lit(p, sa), lit(p, sb)); let powder = 1.0 - 0.55 * (-dn * 7.0).exp();
                let hh = ((p[1] + 330.0) / (tp + 330.0)).clamp(0.0, 1.0); let haze = (-(t / 7000.0).powi(2)).exp();
                let up = 0.30 + 0.70 * hh * hh; let k = tr * a;
                r += k * phase(ca, oa) * powder * haze; b += k * phase(cb, ob) * powder * haze; g += k * (up * haze + (1.0 - haze) * 1.02); under += k * (1.0 - hh); tr *= 1.0 - a; t += st;
            }
            // high thin cloud, drawn out by the wind
            let thin = if d[1] > 0.03 { let q = [d[0] / (d[1] + 0.10), d[2] / (d[1] + 0.10)]; let c = field(q[0] * 0.55 + 0.35 * q[1], q[1] * 1.7, 90) + 0.35 * field(q[0] * 2.4, q[1] * 6.0, 95); ss(0.02, 0.62, c) * ss(0.03, 0.22, d[1]) * 0.75 } else { 0.0 };
            *o = [r, g, 1.0 - tr, b, under, thin];
        } }); } });
    eprintln!("panorama {:.1?}", t0.elapsed());
    let q = |v: f32| (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8; let e = |v: f32| q((v / 2.6).max(0.0).sqrt());
    let mut f0 = Vec::with_capacity(w * h * 3); let mut f1 = Vec::with_capacity(w * h * 3); for c in &sky { f0.extend([e(c[0]), e(c[1]), q(c[2])]); f1.extend([e(c[3]), e(c[4]), q(c[5])]); }
    let raw = |name: &str, d: &[u8]| std::fs::write(format!("{out}/{name}.raw"), d).expect("write"); raw("sky0", &f0); raw("sky1", &f1);
    // --- single clouds
    let n = a.get(4).map_or(512usize, |s| s.parse().unwrap()); let mut puff = vec![[0.0f32; 4]; n * n * 4]; let rows = std::sync::atomic::AtomicUsize::new(0); let ptr = puff.as_mut_ptr() as usize;
    std::thread::scope(|s| { for _ in 0..nt { s.spawn(|| loop { let y = rows.fetch_add(1, std::sync::atomic::Ordering::Relaxed); if y >= n { break; }
        for c in 0..4usize { let mut balls: Vec<(V, f32)> = Vec::new(); for i in 0..26 { let r = |k: u32| hf(hash(i, c as i32, 0, 100 + k)); let u = r(1) * 2.0 - 1.0; let up = r(2); balls.push(([u * 0.66, -0.27 + (1.0 - u * u).powf(1.3) * (0.30 + 0.22 * ((c * 7 + 3) as f32).sin()) * up, (r(3) - 0.5) * 0.46 * (1.0 - 0.5 * up)], (0.19 - 0.09 * up) * (0.7 + 0.6 * r(4)) * (1.0 - 0.45 * u.abs()))); }
            let dens = |p: V, cheap: bool| -> f32 {
                let mut m = 0.0f32; for (q, r) in &balls { let d = sub(p, *q); let r = r * 2.0; m = m.max(1.0 - dot(d, d) / (r * r)); } if m <= 0.0 { return 0.0; }
                let env = m.sqrt() * ss(-0.42, -0.27, p[1] + 0.025 * (p[0] * 11.0 + c as f32).sin()); let o = c as f32 * 0.31;
                let b = base.at([p[0] * 0.80 + o, p[1] * 0.80 + 0.2, p[2] * 0.80 + o]) * 0.62 + fine.at([p[0] * 0.95 + o, p[1] * 0.95, p[2] * 0.95]) * 0.38;
                let c0 = 1.0 - env * 0.86; let mut d = ((b - c0 * 0.86) / (1.0 - c0 * 0.86)).max(0.0) * 1.8;
                if !cheap && d > 0.0 { let e = fine.at([p[0] * 2.6 + o, p[1] * 2.6, p[2] * 2.6]) * 0.6 + fine.at([p[0] * 6.1, p[1] * 6.1 + o, p[2] * 6.1]) * 0.4; d = (d - (1.0 - e) * 0.40).max(0.0) * 1.7; } d.min(1.0) };
            let (ll, lr) = (norm([-0.75, 0.55, 0.30]), norm([0.75, 0.55, 0.30])); let sg = 17.0f32; let shade = |p: V, l: V| -> f32 { let mut od = 0.0; let mut s = 0.022; let mut q = p; for _ in 0..6 { q = add(q, mul(l, s)); od += dens(q, true) * s; s *= 1.6; } od * sg };
            for x in 0..n { let px = (x as f32 + 0.5) / n as f32 * 2.0 - 1.0; let py = 1.0 - (y as f32 + 0.5) / n as f32 * 2.0; let (mut tr, mut r, mut g, mut b) = (1.0f32, 0.0f32, 0.0f32, 0.0f32); let st = 0.016; let mut z = 0.62 - st * hf(hash(x as i32, y as i32, c as i32, 9)); let edge = ss(1.0, 0.86, px.abs()) * ss(1.0, 0.86, py.abs());
                while z > -0.62 && tr > 0.01 { let p = [px, py * 0.9, z]; let d = dens(p, false) * edge; if d > 0.0 { let a = 1.0 - (-d * sg * st).exp(); let w = |od: f32| (-od).exp() * 0.9 + 0.42 * (-od * 0.32).exp() + 0.18 * (-od * 0.1).exp(); let k = tr * a; r += k * w(shade(p, ll)); b += k * w(shade(p, lr)); g += k * (0.42 + 0.58 * ss(-0.45, 0.42, p[1])); tr *= 1.0 - a; } z -= st; }
                // SAFETY: one thread per row, cells do not overlap.
                unsafe { *(ptr as *mut [f32; 4]).add((c / 2 * n + y) * n * 2 + c % 2 * n + x) = [r, g, b, 1.0 - tr]; } } } }); } });
    let mut f = Vec::new(); for c in &puff { let a = c[3].max(1e-3); f.extend([e(c[0] / a), e(c[1] / a), e(c[2] / a), q(c[3])]); } raw("puff", &f);
    eprintln!("done {:.1?}", t0.elapsed());
}
