//! チョコレートの噴水。単位 m、中心が原点
use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc; use super::figure::PI;
pub const Y1: f32 = 0.455; pub const Y2: f32 = 1.435; pub const Y3: f32 = 2.075; pub const R1: f32 = 1.27;
pub const A0: f32 = 0.303; // 0番の注ぎ口の角度（x→z）
/// 中段の器を外へ広げる倍率（姫の器が流れに届くように）
pub const KT: f32 = 1.10; pub const RS: f32 = 0.93 * KT + 0.075;
#[inline] fn rev(p: V3) -> (f32, f32) { ((p.x * p.x + p.z * p.z).sqrt(), p.z.atan2(p.x)) }
/// 注ぎ口だけ低い花びら縁（-1..1、+1 が注ぎ口）。山を細くして、液面と縁がほぼ平行に触れ合う範囲を減らす
fn lobes(a: f32, n: f32) -> f32 { 2. * (0.5 + 0.5 * ((a - A0) * n).cos()).powi(3) - 1. }
/// 円筒面に彫る縦長の窪み（上下が半円）の2次元距離
fn niche(r: f32, a: f32, y: f32, n: f32, y0: f32, y1: f32, hw: f32) -> (f32, f32) { let c = (a / (2. * PI) * n).rem_euclid(1.) - 0.5; let u = c * 2. * PI * r / n; let hy = (y1 - y0) * 0.5 - hw; let v = y - (y0 + y1) * 0.5; let e = v.abs() - hy; (if e < 0. { u.abs() - hw } else { u.hypot(e) - hw }, u) }
/// 器の内側の高さ（液面の底が石を突き抜けないように、少しだけ石に沈める）
fn inner2(r: f32) -> f32 { 1.262 + 0.02 * sat(r / 0.55) + 0.07 * sat((r - 0.55) / 0.21) + 0.075 * sat((r - 0.76) / 0.10) }
fn inner3(r: f32) -> f32 { 1.910 + 0.01 * sat(r / 0.2) + 0.06 * sat((r - 0.2) / 0.18) + 0.085 * sat((r - 0.38) / 0.08) }
/// 花びら縁：注ぎ口では縁が下がって外へ張り出す（器の形も液の底も、同じ変形を通した座標で測る）
fn lip2(r: f32, a: f32, y: f32) -> (f32, f32) { let l = (lobes(a, 8.) * 0.5 + 0.5) * smooth(0.66, 0.88, r); (r - 0.028 * l, y + 0.056 * l) }
fn lip3(r: f32, a: f32, y: f32) -> (f32, f32) { let l = (lobes(a, 6.) * 0.5 + 0.5) * smooth(0.34, 0.47, r); (r - 0.020 * l, y + 0.034 * l) }
/// 肉厚の中央の高さ。襞（ガドルーン）を外側だけに付けるために使う
fn mid2(r: f32) -> f32 { 1.19 + 0.02 * sat((r - 0.16) / 0.18) + 0.05 * sat((r - 0.34) / 0.24) + 0.087 * sat((r - 0.58) / 0.20) + 0.083 * sat((r - 0.78) / 0.105) }
fn mid3(r: f32) -> f32 { 1.845 + 0.03 * sat((r - 0.1) / 0.16) + 0.08 * sat((r - 0.26) / 0.14) + 0.09 * sat((r - 0.40) / 0.085) }
fn beads(r: f32, a: f32, y: f32, n: f32, rc: f32, yc: f32, rb: f32) -> f32 { let c = (a / (2. * PI) * n).rem_euclid(1.) - 0.5; let u = c * 2. * PI * rc / n; (u * u + (r - rc).powi(2) + (y - yc).powi(2)).sqrt() - rb }
/// 先のとがった葉を輪に並べた浮き彫り（盛り上がり量）
fn leaves(r: f32, a: f32, y: f32, n: f32, y0: f32, y1: f32, h: f32) -> f32 { let mut m = 0f32; for k in 0..2 { let c = (a / (2. * PI) * n + 0.5 * k as f32).rem_euclid(1.) - 0.5; let u = (c * 2. * PI * r / n).abs(); let t = (y - y0) / ((y1 - y0) * if k == 0 { 1. } else { 0.70 }); if !(-0.2..1.1).contains(&t) { continue } let w = PI * r / n * 0.90 * (1. - t.max(0.).powf(2.4)).max(0.).powf(0.55); let e = smooth(-0.003, 0.016, w - u); let vein = 0.45 * (-(u / 0.008).powi(2)).exp(); m = m.max(e * (1. - vein) * if k == 0 { 0.8 } else { 1.0 } * (0.70 + 0.6 * t * t)) } m * h * smooth(y0 - 0.02, y0 + 0.01, y) }
/// 縦溝の強さ。|cos|^.55 は溝の底で傾きが無限大になり、面のある箱を「無い」と誤判定させるので、底を丸める
fn flute(x: f32) -> f32 { (x.cos().powi(2) + 0.03).powf(0.28) }
/// 石の水盤：回転体の断面（折れ線）を丸め、彫り・玉飾りを足す
pub fn basin(p: V3) -> f32 {
    let (r, a) = rev(p); let y = p.y; if r > 1.62 { return r - 1.56 }
    let mut d = poly2((r, y), &[(0., -0.05), (1.50, -0.05), (1.50, 0.045), (1.465, 0.058), (1.465, 0.082), (1.41, 0.100), (1.375, 0.130), (1.330, 0.150), (1.325, 0.375), (1.345, 0.385), (1.355, 0.41), (1.38, 0.44), (1.35, 0.48), (1.29, 0.47), (1.25, 0.30), (0., 0.26)]) - 0.014;
    { let q = v3((r - 1.352).abs() - 0.042, (y - 0.482).abs() - 0.004, 0.); d = smin(d, (q.x.max(0.).hypot(q.y.max(0.)) + q.x.max(q.y).min(0.)) - 0.050, 0.014) }
    // 壁のくぼみと、その中のしずくの浮き彫り
    let (n, u) = niche(1.33, a, y, 22., 0.172, 0.352, 0.070); let dr = { let v = y - 0.228; let w = 0.036 * (1. - ((v / 0.105).max(0.)).powf(1.2)).max(0.); if v < 0. { (u * u + v * v).sqrt() - 0.036 } else { (u.abs() - w) * 0.9 } };
    if y > 0.13 && y < 0.40 && r > 1.24 { let carve = 0.030 * smooth(0.010, -0.014, n) - 0.030 * smooth(0.008, -0.026, dr) * smooth(0.125, 0.09, y - 0.225); let rim = 0.009 * (-(n - 0.016).powi(2) / 0.00012).exp(); d = (d + carve - rim) * 0.8 }
    d = smin(d, beads(r, a, y, 110., 1.352, 0.404, 0.0235), 0.006);
    d }
/// 上の2つの器：外側の襞と、丸い花びら縁
pub fn bowls(p: V3) -> f32 {
    let (r, a) = rev(p); let y = p.y; let r0 = r; let r = r / KT; let (r2, y2) = lip2(r, a, y); let g2 = 0.022 * (flute(a * 12.) - 0.70) * smooth(1.125, 1.17, y2) * smooth(1.42, 1.36, y2) * smooth(0.16, 0.34, r) * smooth(0.012, -0.012, y2 - mid2(r2));
    let b2 = poly2((r2, y2), &[(0., 1.10), (0.16, 1.10), (0.34, 1.135), (0.58, 1.21), (0.78, 1.31), (0.88, 1.395), (0.905, 1.435), (0.87, 1.44), (0.76, 1.36), (0.55, 1.30), (0., 1.28)]) - 0.007 - g2; let b2 = smin(b2, (r2 - 0.898).hypot(y2 - 1.440) - 0.037, 0.016);
    let r = r0; let (r3, y3) = lip3(r, a, y); let g3 = 0.015 * (flute(a * 9.) - 0.70) * smooth(1.79, 1.82, y3) * smooth(2.045, 1.99, y3) * smooth(0.09, 0.2, r) * smooth(0.010, -0.010, y3 - mid3(r3));
    let b3 = poly2((r3, y3), &[(0., 1.77), (0.10, 1.775), (0.26, 1.83), (0.40, 1.92), (0.480, 2.03), (0.490, 2.065), (0.47, 2.07), (0.38, 1.98), (0.2, 1.93), (0., 1.92)]) - 0.006 - g3; let b3 = smin(b3, (r3 - 0.488).hypot(y3 - 2.068) - 0.026, 0.012); b2.min(b3) * 0.85 }
/// 柱：節・葉の浮き彫り・ねじり溝。細かいので格子を別にする
pub fn columns(p: V3) -> f32 {
    let (r, a) = rev(p); let y = p.y; let fl = 0.012 * (flute(a * 5. + (y - 0.6) * 9.) - 0.70) * smooth(0.80, 0.84, y) * smooth(0.965, 0.93, y);
    let lf = if y < 0.9 { leaves(r, a, y, 8., 0.560, 0.81, 0.021) } else if y > 1.4 && y < 1.75 { leaves(r, a, y, 6., 1.522, 1.69, 0.013) } else { 0. };
    let col = poly2((r - fl, y), &[(0., 0.36), (0.42, 0.36), (0.42, 0.425), (0.40, 0.45), (0.35, 0.47), (0.345, 0.50), (0.29, 0.515), (0.25, 0.545), (0.205, 0.60), (0.215, 0.66), (0.232, 0.74), (0.21, 0.83), (0.150, 0.955), (0.145, 0.975), (0.185, 0.99), (0.20, 1.015), (0.185, 1.04), (0.145, 1.055), (0.17, 1.10), (0.24, 1.135), (0., 1.18)]) - 0.008 - lf;
    let mut d = smin(col, beads(r, a, y, 26., 0.352, 0.487, 0.021), 0.005);
    let c2 = poly2((r, y), &[(0., 1.30), (0.215, 1.30), (0.21, 1.445), (0.19, 1.47), (0.155, 1.485), (0.125, 1.51), (0.098, 1.56), (0.105, 1.62), (0.112, 1.66), (0.080, 1.735), (0.105, 1.75), (0.105, 1.77), (0.085, 1.785), (0.12, 1.80), (0.0, 1.84)]) - 0.006 - lf;
    let c3 = poly2((r, y), &[(0., 1.95), (0.115, 1.95), (0.105, 2.10), (0.085, 2.125), (0.075, 2.15), (0.095, 2.175), (0.10, 2.195), (0., 2.20)]) - 0.006; d = d.min(c2).min(c3); d * 0.85 }
/// 頂きの大きな苺（とがった先が上）。半径約 0.115
pub const TOP: V3 = v3(0., 2.345, 0.);
pub fn top_berry(p: V3) -> f32 { let q = p - TOP; let r = q.x.hypot(q.z); let t = sat((0.165 - q.y) / 0.31); let prof = 0.122 * (t * 1.55).min(1.).powf(0.62) * (1. - 0.42 * smooth(0.62, 1.05, t)); let a = q.z.atan2(q.x); let mut d = smax((r - prof) * 0.72, q.y - 0.160, 0.02).max(-q.y - 0.150); let row = (0.16 - q.y) / 0.036; let k = row.floor(); let n = 13.; let fa = a / (2. * PI) * n + 0.5 * (k as i32 & 1) as f32; let da = (fa - fa.floor() - 0.5) * 2. * PI / n * r; let dy = (row - k - 0.5) * 0.036; let pit = (da * da + dy * dy * 0.6).sqrt(); if r > 0.04 { d += 0.0065 * (-(pit / 0.0085).powi(2)).exp() - 0.0040 * (-(pit / 0.0042).powi(2)).exp() } d }
/// 注ぎ：幅と厚みが別々に変わる帯。縁で広く、落ちるほど細い紐になる
#[derive(Clone)] pub struct Pour { pub c: Curve, pub hw: Vec<f32>, pub ht: Vec<f32>, pub side: V3, pub kind: u8, pub seed: f32, pub land: V3 }
impl Pour {
    pub fn new(a: f32, lip_r: f32, y0: f32, y1: f32, out: f32, w: f32, t: f32, kind: u8, seed: f32, rope: f32) -> Pour {
        let dir = v3(a.cos(), 0., a.sin()); let side = v3(-a.sin(), 0., a.cos()); let rv = [lip_r - 0.13, lip_r - 0.05, lip_r + 0.012, lip_r + out * 0.62, lip_r + out * 0.92, lip_r + out, lip_r + out * 1.03]; let h = y0 - y1; let yv = [y0 - 0.030, y0 - 0.004, y0 - 0.010, y0 - 0.075, y0 - h * 0.38, y0 - h * 0.72, y1 - 0.02];
        let wv = [w * 1.15, w * 1.05, w * 0.92, w * 0.62, w * 0.24, rope * 1.1, rope * 1.25]; let tv = [t * 0.8, t * 0.9, t, t * 0.95, t * 0.85, rope * 0.85, rope * 1.1];
        let pts: Vec<V3> = rv.iter().zip(&yv).map(|(r, y)| dir * *r + v3(0., *y, 0.)).collect(); let c = catmull(&pts, &wv, 6); let hw = c.r.clone(); let ht = catmull(&pts, &tv, 6).r; let land = *pts.last().unwrap(); Pour { c, hw, ht, side, kind, seed, land } }
    /// フォークへ落ちる流れの出だし。液面・縁と一体に溶け、先は毎フレーム抽出する流れの中に隠れる
    pub fn lip(a: f32) -> Pour { let dir = v3(a.cos(), 0., a.sin()); let side = v3(-a.sin(), 0., a.cos()); let pts: Vec<V3> = [(0.77, 1.412), (0.88, 1.440), (0.945, 1.436), (0.985, 1.396), (1.002, 1.342), (1.0044, 1.285)].iter().map(|&(r, y)| dir * r + v3(0., y, 0.)).collect(); let c = catmull(&pts, &[0.115, 0.105, 0.085, 0.050, 0.026, 0.0105], 6); let hw = c.r.clone(); let ht = catmull(&pts, &[0.016, 0.019, 0.021, 0.019, 0.015, 0.0095], 6).r; Pour { c, hw, ht, side, kind: 1, seed: 0., land: v3(0., -9., 0.) } }
    pub fn ev(&self, p: V3) -> (f32, f32) { let mut bd = f32::MAX; let mut bi = (0, 0.); for i in 0..self.c.p.len() - 1 { let (a, b) = (self.c.p[i], self.c.p[i + 1]); let ba = b - a; let q = p - a; let q2 = q - self.side * q.dot(self.side); let h = sat(q2.dot(ba) / ba.len2()); let d = (q2 - ba * h).len2(); if d < bd { bd = d; bi = (i, h) } }
        let (i, h) = bi; let s = mix(self.c.s[i], self.c.s[i + 1], h) / self.c.len; let x = (p - self.c.p[i]).dot(self.side); let y = bd.sqrt(); let (w, t) = (mix(self.hw[i], self.hw[i + 1], h), mix(self.ht[i], self.ht[i + 1], h)); let t = t * (1. + 0.07 * (x / 0.024 + self.seed * 3. + s * 2.).sin() * smooth(0.1, 0.3, s) * smooth(0.02, 0.06, w));
        let k0 = ((x / w).powi(2) + (y / t).powi(2)).sqrt(); let k1 = ((x / (w * w)).powi(2) + (y / (t * t)).powi(2)).sqrt(); (if k1 < 1e-6 { -t } else { k0 * (k0 - 1.) / k1 }, s) }
}
/// 紐が液面に積もる巻き（液体の紐の巻き取り）
fn coil(p: V3, c: V3, r: f32, t: f32, turns: f32, seed: f32) -> f32 { let q = p - c; let rr = (q.x * q.x + q.z * q.z).sqrt(); let a = q.z.atan2(q.x) + seed; let mut d = ell(q, v3(0., -0.004, 0.), v3(r * 2.1, t * 1.7, r * 2.1)); let n = turns.ceil() as i32; for i in 0..n { let u = i as f32 + a / (2. * PI) + 0.5; if u < 0. || u > turns { continue } let f = u / turns; let y = f * t * turns * 0.95; let rad = r * (1.25 - 0.75 * f); d = smin(d, ((rr - rad).powi(2) + (q.y - y - t * 0.3).powi(2)).sqrt() - t * (1. - 0.25 * f), t * 0.75) } d }
/// 8本の流れの味：0 濃い 1 ミルク 2 ルビー 3 白
pub const KINDS: [u8; 8] = [1, 0, 2, 3, 1, 0, 2, 3];
pub struct Choco { pub pours: Vec<Pour>, sel: Vec<u16>, pool: u8 }
pub fn ripple(p: V3, l: V3) -> f32 { let r = ((p.x - l.x).powi(2) + (p.z - l.z).powi(2)).sqrt(); 0.0042 * (r * 95. - 1.0).cos() * (-r * 9.5).exp() * smooth(0.02, 0.06, r) }
impl Choco {
    pub fn new() -> Choco { let mut v = vec![]; let kinds = KINDS; for i in 0..8 { let a = A0 + i as f32 / 8. * 2. * PI; let wide = [0.150, 0.17, 0.13, 0.185, 0.14, 0.13, 0.17, 0.12][i]; v.push(Pour::new(a, 0.93 * KT, Y2 + 0.010, Y1, 0.075, wide, 0.022, kinds[i], i as f32 * 1.7, 0.021 + 0.005 * (i % 3) as f32)) }
        let k3 = [0u8, 2, 1, 0, 3, 1]; for i in 0..6 { let a = A0 + i as f32 / 6. * 2. * PI; v.push(Pour::new(a, 0.51, Y3 + 0.008, Y2, 0.055, [0.12, 0.095, 0.13, 0.12, 0.09, 0.125][i], 0.017, k3[i], 20. + i as f32, 0.016 + 0.003 * (i % 2) as f32)) }
        let n = v.len(); Choco { pours: v, sel: (0..n as u16).collect(), pool: 7 } }
    fn pools(&self, p: V3) -> f32 {
        let (r, a) = rev(p); let mut d = (r - 1.28).max(0.).hypot((p.y - 2.56).max(0.)).max((p.y - 0.53).min(((p.y - 1.55).abs() - 0.22).max(r - 1.2)).min(((p.y - 2.20).abs() - 0.38).max(r - 0.62)).max(0.05)); if self.pool & 1 != 0 && p.y < 0.75 { let mut rp = 0.; for q in &self.pours { if q.land.y < 1. && q.land.y > 0. { rp += ripple(p, q.land) } } let y = p.y - Y1 - rp - 0.0025 * (noise(p * 5.) + noise(p * 2.3)); let y = y - 0.007 * smooth(1.225, 1.262, r); d = d.min(smax(y, r - 1.285, 0.004).max(0.425 - p.y)) }
        if self.pool & 2 != 0 && p.y > 1. && p.y < 1.75 { let r = r / KT; let (r2, y2) = lip2(r, a, p.y); let rl = 0.898 + 0.030 * (lobes(a, 8.) * 0.5 + 0.5); let mut rp = 0.; for q in &self.pours { if q.land.y > 1. { rp += ripple(p, q.land) } } let y = p.y - (Y2 + 0.005) - rp; d = d.min(smax(y, r - rl, 0.02).max((inner2(r2) - y2) * 0.7)) }
        if self.pool & 4 != 0 && p.y > 1.75 { let (r3, y3) = lip3(r, a, p.y); let rl = 0.488 + 0.022 * (lobes(a, 6.) * 0.5 + 0.5); let y = p.y - (Y3 + 0.004); let mut e = smax(y, r - rl, 0.016).max((inner3(r3) - y3) * 0.7);
            // 頂き：大きな苺を包む膜の下端が指のように伸び、細い流れになって器へ落ちる
            let q = p - TOP; if r < 0.36 { let be = { let t = sat((0.165 - q.y) / 0.31); let prof = 0.122 * (t * 1.55).min(1.).powf(0.62) * (1. - 0.42 * smooth(0.62, 1.05, t)); smax((r - prof) * 0.72, q.y - 0.160, 0.02) }; let th = 0.0105 + 0.004 * smooth(0.10, 0.17, q.y); let mut cut = -9f32; let mut ee = 0.030 - q.y; for k in 0..9 { let ak = k as f32 / 9. * 2. * PI + 0.3 * (hash3(k, 3, 8) - 0.5); let mut da = a - ak; da -= (da / (2. * PI)).round() * 2. * PI; let x = da * r.max(0.05); let run = k % 3 == 0; let len = if run { 0.5 } else { 0.05 + 0.10 * hash3(k, 5, 1) }; let y = q.y.max(0.030 - len); ee = smin(ee, (x * x + (q.y - y).powi(2)).sqrt() - 0.021 - if run { 0.004 } else { 0.004 * hash3(k, 2, 2) }, 0.030) } cut = cut.max(ee); let shell = smax(smax(be - th, -(be + 0.012), 0.004), cut, 0.013).max(-0.122 - q.y);
                let mut ru = 9f32; for k in 0..3 { let ak = (k * 3) as f32 / 9. * 2. * PI + 0.3 * (hash3(k * 3, 3, 8) - 0.5); let (c, s) = (ak.cos(), ak.sin()); let pt = |r: f32, y: f32| v3(c * r, y, s * r); ru = smin(ru, cone(p, pt(0.092, TOP.y - 0.10), pt(0.118, 2.17), 0.0145, 0.0115).min(cone(p, pt(0.118, 2.17), pt(0.128, 2.06), 0.0115, 0.014)), 0.012) } e = smin(e, smin(shell, ru, 0.022), 0.040) } d = d.min(e) }
        d }
    /// 0..=3 の種類（濃い・ミルク・ルビー・白）の色
    pub fn color(k: u8) -> V3 { match k { 0 => oklch(0.315, 0.060, 42.), 1 => oklch(0.500, 0.088, 52.), 2 => oklch(0.66, 0.115, 12.), _ => oklch(0.895, 0.045, 85.) } }
    pub fn attr(&self, p: V3, n: V3) -> Attr {
        // 注ぎの色と、液面のマーブル（着地点から渦を巻いて広がる）を距離の重みで溶かす
        let (r, a) = rev(p); let mut wsum = 1e-5; let mut c = v3(0., 0., 0.); let mut best = (f32::MAX, 0f32, V3::default()); let mut bi = 0; for (qi, q) in self.pours.iter().enumerate() { let (d, s) = q.ev(p); if d < best.0 { best = (d, s, v3(0., -1., 0.)); bi = qi } let w = (-(d.max(0.) / 0.022)).exp(); let k = to_oklab(Self::color(q.kind)); c += k * w; wsum += w }
        let (lvl, rm) = if p.y < 0.9 { (0, 1.05) } else if p.y < 1.75 { (1, 0.6) } else { (2, 0.3) }; let base = if lvl == 2 { Self::color(0) } else {
            let mut m = Self::color(if lvl == 0 { 1 } else { 0 }); let warp = 0.55 * noise(p * 4.5) + 0.28 * noise(p * 11.); for q in &self.pours { if (q.land.y < 1.) != (lvl == 0) || q.land.y < 0. { continue } let la = q.land.z.atan2(q.land.x); let lr = (q.land.x.powi(2) + q.land.z.powi(2)).sqrt(); let mut da = a - la; if da < 0. { da += 2. * PI } // 流れは一方向に回る
                let trail = da; let rc = lr - 0.085 * trail - 0.03 * (trail * 4.).sin() + 0.09 * warp; let w = 0.030 + 0.016 * trail; let e = (r - rc).abs() / w; let s = smooth(1.0, 0.35, e) * (-(trail * 0.55)).exp(); m = cmix(m, Self::color(q.kind), s); let e2 = (r - rc + 0.075 + 0.02 * trail).abs() / (w * 0.35); m = cmix(m, Self::color(q.kind), smooth(1., 0.3, e2) * (-(trail * 0.8)).exp() * 0.8) } let _ = rm; m };
        let wb = 0.45; let bl = to_oklab(base); let q = (c + bl * wb * (1. - smooth(0.05, 0.6, wsum)).max(0.02)) / (wsum + wb * (1. - smooth(0.05, 0.6, wsum)).max(0.02)); let flow = smooth(0.6, 0.2, n.y.abs()); at(oklab(q.x, q.y, q.z), 0.13).tan(v3(0., -1., 0.)).det(5).w(sat(best.1), flow * smooth(0.03, 0.0, best.0) * smooth(1.0, 0.85, best.1)).sss(0.25).metal(if bi < 8 && best.0 < 0.03 { (bi + 1) as f32 / 16. } else { 0. })
    }
}
impl Field for Choco {
    fn d(&self, p: V3) -> f32 { let mut d = self.pools(p); for &i in &self.sel { let q = &self.pours[i as usize]; let b = q.c.boxd(p); if b < d + 0.1 { let (e, _) = q.ev(p); d = smin(d, e, 0.045); let l = q.land; if (p - l).len2() < 0.03 { d = smin(d, coil(p, l + v3(0., 0.018, 0.), 0.026, 0.0115, 2.6, q.seed), 0.022) } } } d }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let l = r + 0.12; let sel: Vec<u16> = self.sel.iter().cloned().filter(|&i| self.pours[i as usize].c.boxd(c) <= l + 0.06).collect(); Some(Box::new(Choco { pours: self.pours.clone(), sel, pool: self.pool })) }
}
pub fn parts() -> Vec<Part> {
    let mut v = vec![]; let ch = Arc::new(Choco::new()); let c2 = ch.clone(); v.push(Part::new("choco", "chocolate", Arc::new(super::figure::ArcF(ch)), v3(-1.36, 0.36, -1.36), v3(1.36, 2.56, 1.36), 0.0105, Box::new(move |p, n| c2.attr(p, n))).lip(3.6).ne(0.0030).err(0.00075).weights(0.20, 0.7)); let st = |p: V3| { let t = 0.5 + 0.5 * fbm(p * 5., 3); let c = cmix(oklch(0.83, 0.034, 72.), oklch(0.75, 0.042, 55.), t); let c = cmix(c, oklch(0.60, 0.048, 40.), 0.35 * smooth(0.10, 0.0, p.y)); cmix(c, oklch(0.62, 0.05, 48.), 0.30 * smooth(0.35, 0.75, fbm(p * v3(9., 2.2, 9.), 2))) };
    let st = Arc::new(st); for (name, f, lo, hi, h, err) in [("fountain_basin", basin as fn(V3) -> f32, v3(-1.56, -0.02, -1.56), v3(1.56, 0.56, 1.56), 0.0125, 0.0022), ("fountain_bowls", bowls, v3(-1.1, 1.05, -1.1), v3(1.1, 2.14, 1.1), 0.0105, 0.0016), ("fountain_columns", columns, v3(-0.46, 0.38, -0.46), v3(0.46, 2.24, 0.46), 0.0080, 0.0014)] { let st = st.clone(); v.push(Part::new("fountain", name, Arc::new(Fun(f)), lo, hi, h, Box::new(move |p, _| at(st(p), 0.56).det(6))).ne(0.0022).err(err).smooth(1).weights(0.14, 0.10)) }
    let mut i = super::kit::Items::default(); i.add(TOP - v3(0.15, 0.16, 0.15), TOP + v3(0.15, 0.18, 0.15), top_berry, |p| { let q = p - TOP; let r = q.x.hypot(q.z); let c = cmix(oklch(0.52, 0.205, 26.), oklch(0.66, 0.16, 38.), smooth(-0.06, -0.15, q.y)); let sd = if r > 0.04 { super::cafe::seed_w(v3(q.x, -q.y, q.z), 0.16, 0.036, 13., 0.0072) } else { 0. }; at(cmix(c, oklch(0.80, 0.115, 82.), 0.85 * sd), 0.2).sss(0.4).det(10) });
    i.add(v3(-0.23, 2.09, -0.23), v3(0.23, 2.27, 0.23), |p| { let (r, a) = rev(p); let mut d = 9f32; for k in 0..2 { let n = 8.; let c = (a / (2. * PI) * n + 0.5 * k as f32).rem_euclid(1.) - 0.5; let u = c * 2. * PI / n * r; let t = r / if k == 0 { 0.205 } else { 0.165 }; let w = 0.036 * (t * PI * 0.93).sin().max(0.).powf(0.7); let y = 2.186 + 0.012 * k as f32 + 0.030 * (t * 2.6).sin() - 0.075 * t * t * t + 0.35 * u.abs() * t; let e = smax((p.y - y).abs() * 0.8 - 0.0062, (u.abs() - w) * 0.8, 0.005).max(r - if k == 0 { 0.205 } else { 0.165 }); d = smin(d, e, 0.006) } d }, |p| { let (r, _) = rev(p); at(cmix(oklch(0.50, 0.12, 138.), oklch(0.66, 0.14, 125.), smooth(0.05, 0.2, r)), 0.42).sss(0.35) });
    v.push(i.part("fountain", "top_berry", 0.0056).ne(0.0016).err(0.0011).weights(0.25, 0.5)); v
}
