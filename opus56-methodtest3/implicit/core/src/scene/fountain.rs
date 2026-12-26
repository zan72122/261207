//! チョコレートの噴水。単位 m、中心が原点
use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc; use super::figure::PI;
pub const Y1: f32 = 0.455; pub const Y2: f32 = 1.435; pub const Y3: f32 = 2.075; pub const R1: f32 = 1.27;
pub const A0: f32 = 0.303; // 姫のフォークの真上に来る注ぎ口の角度（x→z）
#[inline] fn rev(p: V3) -> (f32, f32) { ((p.x * p.x + p.z * p.z).sqrt(), p.z.atan2(p.x)) }
fn lobes(a: f32, n: f32) -> f32 { ((a - A0) * n).cos() }
/// 石の器：回転体の断面（折れ線）を丸め、溝と花びら縁を変位で足す
pub fn stone(p: V3) -> f32 {
    let (r, a) = rev(p); let y = p.y;
    // 下の水盤
    let fl = 1. - (a * 20.).sin().abs().powf(1.5) * 2.0; let wall = smooth(0.145, 0.19, y) * smooth(0.385, 0.34, y); let rr = r + 0.024 * fl * wall;
    let mut d = poly2((rr, y), &[(0., -0.05), (1.50, -0.05), (1.50, 0.055), (1.43, 0.075), (1.40, 0.11), (1.32, 0.14), (1.31, 0.35), (1.35, 0.40), (1.42, 0.43), (1.44, 0.46), (1.44, 0.505), (1.40, 0.525), (1.30, 0.525), (1.27, 0.50), (1.25, 0.30), (0., 0.26)]) - 0.012;
    // 柱と中の器
    let l8 = lobes(a, 8.); let g2 = (1. - 2. * (a * 16.).sin().abs().powf(1.4)) * -0.017 * smooth(1.05, 1.15, y) * smooth(1.44, 1.32, y) * smooth(0.12, 0.3, r);
    let lip = smooth(0.70, 0.93, r); let y2 = y + 0.020 * l8 * lip; let r2 = r - 0.030 * l8 * lip - g2;
    let col = poly2((r - 0.006 * (a * 12.).cos() * smooth(0.55, 0.6, y) * smooth(1.0, 0.9, y), y), &[(0., 0.1), (0.40, 0.1), (0.40, 0.42), (0.36, 0.47), (0.30, 0.50), (0.24, 0.53), (0.205, 0.60), (0.225, 0.74), (0.20, 0.86), (0.145, 0.95), (0.15, 1.00), (0.20, 1.03), (0.19, 1.07), (0.13, 1.10), (0.13, 1.18), (0., 1.18)]) - 0.012;
    let b2 = poly2((r2, y2), &[(0., 1.10), (0.16, 1.10), (0.34, 1.135), (0.58, 1.21), (0.78, 1.31), (0.89, 1.41), (0.925, 1.455), (0.90, 1.47), (0.86, 1.455), (0.76, 1.37), (0.55, 1.30), (0., 1.28)]) - 0.009;
    let l6 = lobes(a, 6.); let lp3 = smooth(0.36, 0.52, r); let y3 = y + 0.014 * l6 * lp3; let g3 = (1. - 2. * (a * 12.).sin().abs().powf(1.4)) * -0.012 * smooth(1.78, 1.86, y) * smooth(2.08, 2.0, y) * smooth(0.08, 0.2, r); let r3 = r - 0.02 * l6 * lp3 - g3;
    let c2 = poly2((r, y), &[(0., 1.25), (0.20, 1.25), (0.19, 1.46), (0.15, 1.49), (0.105, 1.53), (0.095, 1.60), (0.11, 1.68), (0.085, 1.74), (0.09, 1.79), (0.0, 1.82)]) - 0.009;
    let b3 = poly2((r3, y3), &[(0., 1.77), (0.10, 1.775), (0.26, 1.83), (0.40, 1.92), (0.49, 2.04), (0.51, 2.085), (0.49, 2.10), (0.46, 2.085), (0.38, 1.99), (0.2, 1.93), (0., 1.92)]) - 0.007;
    let c3 = poly2((r, y), &[(0., 1.9), (0.10, 1.9), (0.085, 2.12), (0.05, 2.16), (0.042, 2.24), (0.055, 2.28), (0.13, 2.33), (0.155, 2.375), (0.14, 2.385), (0.10, 2.36), (0., 2.34)]) - 0.006;
    d = smin(d, col, 0.05); d = smin(d, b2, 0.035); d = smin(d, c2, 0.04); d = smin(d, b3, 0.03); d = smin(d, c3, 0.03); let dir = v3(super::melt::AS.cos(), 0., super::melt::AS.sin()); let q = v3(p.x * dir.x + p.z * dir.z - 1.36, p.y - 0.565, -p.x * dir.z + p.z * dir.x); d = ssub(d, ell(q, sp(0.), v3(0.22, 0.128, 0.135)), 0.03); d + 0.0014 * fbm(p * 14., 2)
}
/// 注ぎ：幅と厚みが別々に変わる帯。縁で広く、落ちるほど細い紐になる
#[derive(Clone)] pub struct Pour { pub c: Curve, pub hw: Vec<f32>, pub ht: Vec<f32>, pub side: V3, pub kind: u8, pub seed: f32, pub land: V3 }
impl Pour {
    pub fn new(a: f32, lip_r: f32, y0: f32, y1: f32, out: f32, w: f32, t: f32, kind: u8, seed: f32, rope: f32) -> Pour {
        let dir = v3(a.cos(), 0., a.sin()); let side = v3(-a.sin(), 0., a.cos()); let rv = [lip_r - 0.13, lip_r - 0.05, lip_r + 0.012, lip_r + out * 0.62, lip_r + out * 0.92, lip_r + out, lip_r + out * 1.03]; let h = y0 - y1; let yv = [y0 - 0.012, y0 - 0.002, y0 - 0.010, y0 - 0.075, y0 - h * 0.38, y0 - h * 0.72, y1 - 0.02];
        let wv = [w * 1.15, w * 1.05, w * 0.92, w * 0.62, w * 0.24, rope * 1.1, rope * 1.25]; let tv = [t * 0.8, t * 0.9, t, t * 0.95, t * 0.85, rope * 0.85, rope * 1.1];
        let pts: Vec<V3> = rv.iter().zip(&yv).map(|(r, y)| dir * *r + v3(0., *y, 0.)).collect(); let c = catmull(&pts, &wv, 6); let hw = c.r.clone(); let ht = catmull(&pts, &tv, 6).r; let land = *pts.last().unwrap(); Pour { c, hw, ht, side, kind, seed, land } }
    pub fn ev(&self, p: V3) -> (f32, f32) { let mut bd = f32::MAX; let mut bi = (0, 0.); for i in 0..self.c.p.len() - 1 { let (a, b) = (self.c.p[i], self.c.p[i + 1]); let ba = b - a; let q = p - a; let q2 = q - self.side * q.dot(self.side); let h = sat(q2.dot(ba) / ba.len2()); let d = (q2 - ba * h).len2(); if d < bd { bd = d; bi = (i, h) } }
        let (i, h) = bi; let s = mix(self.c.s[i], self.c.s[i + 1], h) / self.c.len; let x = (p - self.c.p[i]).dot(self.side); let y = bd.sqrt(); let (w, t) = (mix(self.hw[i], self.hw[i + 1], h), mix(self.ht[i], self.ht[i + 1], h)); let t = t * (1. + 0.16 * (x / 0.021 + self.seed * 3. + s * 2.).sin() * smooth(0.1, 0.3, s) * smooth(0.02, 0.06, w));
        let k0 = ((x / w).powi(2) + (y / t).powi(2)).sqrt(); let k1 = ((x / (w * w)).powi(2) + (y / (t * t)).powi(2)).sqrt(); (if k1 < 1e-6 { -t } else { k0 * (k0 - 1.) / k1 }, s) }
}
/// 紐が液面に積もる巻き（液体の紐の巻き取り）
fn coil(p: V3, c: V3, r: f32, t: f32, turns: f32, seed: f32) -> f32 { let q = p - c; let rr = (q.x * q.x + q.z * q.z).sqrt(); let a = q.z.atan2(q.x) + seed; let mut d = ell(q, v3(0., -0.004, 0.), v3(r * 2.1, t * 1.7, r * 2.1)); let n = turns.ceil() as i32; for i in 0..n { let u = i as f32 + a / (2. * PI) + 0.5; if u < 0. || u > turns { continue } let f = u / turns; let y = f * t * turns * 0.95; let rad = r * (1.25 - 0.75 * f); d = smin(d, ((rr - rad).powi(2) + (q.y - y - t * 0.3).powi(2)).sqrt() - t * (1. - 0.25 * f), t * 0.75) } d }
pub struct Choco { pub pours: Vec<Pour>, sel: Vec<u16>, pool: u8 }
pub fn ripple(p: V3, l: V3) -> f32 { let r = ((p.x - l.x).powi(2) + (p.z - l.z).powi(2)).sqrt(); 0.0042 * (r * 95. - 1.0).cos() * (-r * 9.5).exp() * smooth(0.02, 0.06, r) }
impl Choco {
    pub fn new() -> Choco { let mut v = vec![]; let kinds = [1u8, 0, 2, 0, 1, 3, 0, 1]; for i in 0..8 { let a = A0 + i as f32 / 8. * 2. * PI; let wide = [0.115, 0.17, 0.13, 0.185, 0.14, 0.13, 0.17, 0.12][i]; if i == 0 { continue } v.push(Pour::new(a, 0.93, Y2 + 0.010, Y1, 0.075, wide, 0.022, kinds[i], i as f32 * 1.7, 0.021 + 0.005 * (i % 3) as f32)) }
        let k3 = [0u8, 2, 1, 0, 3, 1]; for i in 0..6 { let a = A0 + i as f32 / 6. * 2. * PI; v.push(Pour::new(a, 0.51, Y3 + 0.008, Y2, 0.055, [0.12, 0.095, 0.13, 0.12, 0.09, 0.125][i], 0.017, k3[i], 20. + i as f32, 0.016 + 0.003 * (i % 2) as f32)) }
        let n = v.len(); Choco { pours: v, sel: (0..n as u16).collect(), pool: 7 } }
    fn pools(&self, p: V3) -> f32 {
        let (r, a) = rev(p); let mut d = (r - 1.28).max(0.).hypot((p.y - 2.48).max(0.)).max((p.y - 0.53).min(((p.y - 1.55).abs() - 0.22).max(r - 1.1)).min(((p.y - 2.16).abs() - 0.33).max(r - 0.62)).max(0.05)); if self.pool & 1 != 0 && p.y < 0.75 { let mut rp = 0.; for q in &self.pours { if q.land.y < 1. { rp += ripple(p, q.land) } } let y = p.y - Y1 - rp - 0.0025 * (noise(p * 5.) + noise(p * 2.3)); d = d.min(smax(y, r - 1.268, 0.012).max(0.425 - p.y)); d = smin(d, (y.powi(2) + (r - 1.262).powi(2)).sqrt() - 0.010, 0.03) }
        if self.pool & 2 != 0 && p.y > 1. && p.y < 1.75 { let l8 = lobes(a, 8.); let rl = 0.885 + 0.030 * l8; let mut rp = 0.; for q in &self.pours { if q.land.y > 1. { rp += ripple(p, q.land) } } let y = p.y - (Y2 + 0.005) - rp + 0.018 * (l8 * 0.5 + 0.5).powi(2) * smooth(0.72, 0.9, r); d = d.min(smax(y, r - rl, 0.02).max(1.400 - p.y)) }
        if self.pool & 4 != 0 && p.y > 1.75 { let l6 = lobes(a, 6.); let rl = 0.475 + 0.020 * l6; let y = p.y - (Y3 + 0.004) + 0.012 * (l6 * 0.5 + 0.5).powi(2) * smooth(0.36, 0.48, r); let mut e = smax(y, r - rl, 0.018).max(2.045 - p.y);
            // 頂きのわき出し：丸い盛り上がり→薄い幕→下の液面へ
            let dome = ell(p, v3(0., 2.385, 0.), v3(0.165, 0.075, 0.165)); let rf = r + 0.006 * (a * 9. + 1.).sin() * smooth(2.36, 2.2, p.y) + 0.004 * (a * 23.).sin() * smooth(2.36, 2.2, p.y); let prof = |y: f32| { let t = sat((2.37 - y) / 0.29); 0.158 + 0.012 * (t * 9.).min(1.) - 0.055 * t.powf(1.4) }; let cur = ((rf - prof(p.y)).abs() * 0.95 - 0.0085).max(p.y - 2.375).max(2.03 - p.y); e = smin(e, smin(dome, cur, 0.030), 0.055); d = d.min(e) }
        d }
    /// 0..=3 の種類（濃い・ミルク・ルビー・白）の色
    pub fn color(k: u8) -> V3 { match k { 0 => oklch(0.315, 0.060, 42.), 1 => oklch(0.500, 0.088, 52.), 2 => oklch(0.66, 0.115, 12.), _ => oklch(0.895, 0.045, 85.) } }
    pub fn attr(&self, p: V3, n: V3) -> Attr {
        // 注ぎの色と、液面のマーブル（着地点から渦を巻いて広がる）を距離の重みで溶かす
        let (r, a) = rev(p); let mut wsum = 1e-5; let mut c = v3(0., 0., 0.); let mut best = (f32::MAX, 0f32, V3::default()); for q in &self.pours { let (d, s) = q.ev(p); if d < best.0 { best = (d, s, v3(0., -1., 0.)) } let w = (-(d.max(0.) / 0.022)).exp(); let k = to_oklab(Self::color(q.kind)); c += k * w; wsum += w }
        let (lvl, rm) = if p.y < 0.9 { (0, 1.05) } else if p.y < 1.75 { (1, 0.6) } else { (2, 0.3) }; let base = if lvl == 2 { Self::color(0) } else {
            let mut m = Self::color(if lvl == 0 { 1 } else { 0 }); let warp = 0.55 * noise(p * 4.5) + 0.28 * noise(p * 11.); for q in &self.pours { if (q.land.y < 1.) != (lvl == 0) { continue } let la = q.land.z.atan2(q.land.x); let lr = (q.land.x.powi(2) + q.land.z.powi(2)).sqrt(); let mut da = a - la; if da < 0. { da += 2. * PI } // 流れは一方向に回る
                let trail = da; let rc = lr - 0.085 * trail - 0.03 * (trail * 4.).sin() + 0.09 * warp; let w = 0.030 + 0.016 * trail; let e = (r - rc).abs() / w; let s = smooth(1.0, 0.35, e) * (-(trail * 0.55)).exp(); m = cmix(m, Self::color(q.kind), s); let e2 = (r - rc + 0.075 + 0.02 * trail).abs() / (w * 0.35); m = cmix(m, Self::color(q.kind), smooth(1., 0.3, e2) * (-(trail * 0.8)).exp() * 0.8) } let _ = rm; m };
        let wb = 0.45; let bl = to_oklab(base); let q = (c + bl * wb * (1. - smooth(0.05, 0.6, wsum)).max(0.02)) / (wsum + wb * (1. - smooth(0.05, 0.6, wsum)).max(0.02)); let flow = smooth(0.6, 0.2, n.y.abs()); at(oklab(q.x, q.y, q.z), 0.13).tan(v3(0., -1., 0.)).det(5).w(sat(best.1), flow * smooth(0.03, 0.0, best.0) * smooth(1.0, 0.85, best.1)).sss(0.25)
    }
}
impl Field for Choco {
    fn d(&self, p: V3) -> f32 { let mut d = self.pools(p); for &i in &self.sel { let q = &self.pours[i as usize]; let b = q.c.boxd(p); if b < d + 0.1 { let (e, _) = q.ev(p); d = smin(d, e, 0.045); let l = q.land; if (p - l).len2() < 0.03 { d = smin(d, coil(p, l + v3(0., 0.018, 0.), 0.026, 0.0115, 2.6, q.seed), 0.022) } } } d }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let l = r + 0.12; let sel: Vec<u16> = self.sel.iter().cloned().filter(|&i| self.pours[i as usize].c.boxd(c) <= l + 0.06).collect(); Some(Box::new(Choco { pours: self.pours.clone(), sel, pool: self.pool })) }
}
pub fn parts() -> Vec<Part> {
    let mut v = vec![]; let st = |p: V3| { let t = 0.5 + 0.5 * fbm(p * 6., 3); let c = cmix(oklch(0.80, 0.040, 75.), oklch(0.70, 0.045, 60.), t); cmix(c, oklch(0.55, 0.05, 50.), 0.5 * smooth(0.18, 0.0, p.y)) };
    v.push(Part::new("fountain", "fountain_stone", Arc::new(Fun(stone)), v3(-1.6, -0.02, -1.6), v3(1.6, 2.5, 1.6), 0.0115, Box::new(move |p, _| at(st(p), 0.62).det(6))).ne(0.004).err(0.0012));
    v
}
