//! プリンセスの頭部。単位 cm、原点＝両目の中点の高さで頭の中心、+z=顔の前、+x=本人の左
use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc;
pub const EYE: V3 = v3(3.30, 0.0, 5.50); pub const ER: f32 = 2.04; pub const EYAW: f32 = 7.0;
/// 目の開き：眼球の正面座標 (u,v) での上まぶた・下まぶたの縁の高さ。u は鼻側が −
pub const U0: f32 = -1.86; pub const U1: f32 = 1.94;
pub fn lid_line(u: f32) -> (f32, f32) { let s = clamp((u - U0) / (U1 - U0) * 2. - 1., -1., 1.); let c = mix(-0.36, 0.38, (s + 1.) * 0.5);
    let su = s + 0.10 * (1. - s * s); let up = c + 0.84 * (1. - su.abs().powf(2.3)).max(0.).powf(0.78); let sl = s - 0.14 * (1. - s * s); let lo = c - 0.80 * (1. - sl.abs().powf(2.3)).max(0.).powf(0.86); (up, lo) }
#[inline] pub fn eye_local(p: V3) -> V3 { let m = M3::ry(EYAW.to_radians()); m.tmul(p - EYE) }
fn stroke(p: V3, c: V3, r: V3, a: f32) -> f32 { let q = (p - c) / r; let e = q.len2(); if e > 9. { 0. } else { a * (-e).exp() } }
/// 口の合わせ目の線（x→ y,z）
pub fn mouth(x: f32) -> (f32, f32) { let t = x / 2.10; let t2 = t * t; (-5.52 + 0.05 * (-t2 * 14.).exp() * -1.0 + 0.52 * t2 * t2.sqrt().max(0.0) , 8.47 - 0.165 * x * x - 0.04 * t2 * t2) }
pub struct Lips { pub up: Curve, pub lo: Curve, pub seam: Curve }
pub fn lips() -> Lips {
    let m = |x: f32, dy: f32, dz: f32| { let (y, z) = mouth(x); v3(x, y + dy, z + dz) };
    // 左右対称なので片側だけ持ち、|x| で評価する
    let up = catmull(&[m(-0.45, 0.25, 0.03), m(0.0, 0.20, 0.08), m(0.42, 0.29, 0.03), m(0.95, 0.22, -0.01), m(1.5, 0.11, -0.05), m(1.98, 0.02, -0.12)], &[0.25, 0.26, 0.27, 0.23, 0.16, 0.05], 6);
    let lo = catmull(&[m(-0.6, -0.41, 0.0), m(0.0, -0.43, -0.01), m(0.6, -0.41, 0.0), m(1.15, -0.29, -0.05), m(1.6, -0.15, -0.10), m(1.98, -0.03, -0.14)], &[0.37, 0.36, 0.37, 0.30, 0.19, 0.06], 6);
    let seam = catmull(&[m(-0.5, 0., 0.30), m(0.0, 0., 0.32), m(0.5, 0., 0.30), m(1.15, 0., 0.17), m(1.7, 0., 0.07), m(2.15, 0.02, -0.05)], &[0.05, 0.05, 0.05, 0.045, 0.04, 0.02], 6);
    Lips { up, lo, seam }
}
pub struct Head { l: Lips, ear_m: M3 }
impl Head {
    pub fn new() -> Head { Head { l: lips(), ear_m: M3::euler(62., 0., -8.) } }
    /// 骨格：頭蓋・頬・顎・口もとの楕円体を溶かし合わせる
    pub fn base(&self, p: V3) -> f32 {
        let q = v3(sabs(p.x, 0.25), p.y, p.z); let mut d = ell(p, v3(0., 2.7, -1.3), v3(7.15, 8.7, 9.2));
        d = smin(d, ell(p, v3(0., -2.0, 1.5), v3(6.0, 6.8, 6.6)), 4.0);
        d = smin(d, cone(q, v3(3.80, -4.5, 0.8), v3(0.75, -7.80, 6.3), 1.40, 1.05), 3.6); // 下顎の線
        d = smin(d, ell(q, v3(3.30, -2.5, 4.9), v3(2.25, 2.5, 2.45)), 3.2); // 頬
        d = smin(d, ell(p, v3(0., -7.90, 7.20), v3(1.22, 1.02, 1.25)), 2.5); // あご先
        d = smin(d, ell(p, v3(0., -5.35, 6.15), v3(2.50, 2.3, 2.20)), 1.9); // 口もとの丘
        d
    }
    pub fn skin(&self, p: V3) -> f32 {
        let ax = sabs(p.x, 0.04); let q = v3(ax, p.y, p.z); let mut d = self.base(p); if d > 5. { return d }
        // 眉の下の丘と眼窩
        d -= stroke(q, v3(2.6, 2.35, 7.9), v3(2.2, 0.7, 1.6), 0.22);
        d = ssub(d, ell(q, v3(3.05, 0.15, 9.3), v3(2.35, 1.5, 2.0)), 2.2);
        // 鼻：鼻筋・鼻先・小鼻を溶かす
        let mut n = cone(p, v3(0., 1.5, 6.98), v3(0., -1.8, 8.52), 0.52, 0.52);
        n = smin(n, sphere(p, v3(0., -2.36, 8.98), 0.70), 1.10);
        n = smin(n, ell(q, v3(0.80, -2.72, 8.34), v3(0.48, 0.46, 0.66)), 0.66);
        n = smin(n, cone(p, v3(0., -2.86, 8.95), v3(0., -3.36, 8.1), 0.27, 0.32), 0.45);
        d = smin(d, n, 1.15);
        d = ssub(d, cone(q, v3(0.42, -3.36, 8.68), v3(0.50, -3.16, 8.32), 0.075, 0.09), 0.20); // 鼻の穴
        // 人中
        d += stroke(p, v3(0., -4.42, 8.55), v3(0.28, 0.52, 0.9), 0.055); d -= stroke(q, v3(0.42, -4.45, 8.5), v3(0.22, 0.5, 0.9), 0.018);
        // 唇
        let lx = v3(ax, p.y, p.z); let lu = self.l.up.d(lx); let ll = self.l.lo.d(lx); let lp = smin(lu, ll, 0.10);
        d += stroke(p, v3(0., -6.66, 8.15), v3(1.3, 0.35, 0.9), 0.13); // 下唇の下のくぼみ
        d = smin(d, lp, 0.42); d = ssub(d, self.l.seam.d(lx), 0.16);
        d += stroke(q, v3(2.24, -5.14, 7.15), v3(0.36, 0.38, 0.8), 0.07); // 口角
        d -= stroke(q, v3(3.2, -4.0, 6.9), v3(1.1, 1.3, 1.6), 0.10); // ほほえみの頬
        // まぶた：眼球の外側の殻を顔に溶かし、アーモンド形に彫り抜く
        let e = eye_local(q); if e.len() < 4.5 {
            let er = e.len(); let (up, lo) = lid_line(e.x);
            let shell = ell(e, v3(0., 0.08, 0.), v3(ER + 0.24, ER + 0.20, ER + 0.24)); d = smin(d, shell, 0.55);
            // 二重の線
            if e.z > 0. { let sx = sat(1. - (e.x / 2.0).powi(2)); d += 0.10 * (-((e.y - up - 0.36 * sx - 0.05) / 0.10).powi(2)).exp() * smooth(0.0, 0.5, sx) - 0.05 * (-((e.y - up - 0.62 * sx) / 0.22).powi(2)).exp() * smooth(0., 0.6, sx);
                d += 0.035 * (-((e.y - lo + 0.34 * sx) / 0.12).powi(2)).exp() * smooth(0., 0.6, sx); }
            let side = (e.x - U1).max(U0 - e.x); let ap = smax(smax(e.y - up, lo - e.y, 0.10), side, 0.10); let ap = if e.z > 0.2 { ap } else { ap.max(0.2 - e.z) };
            d = ssub(d, ap, 0.09); d = d.max(-(er - ER - 0.004));
        }
        // 耳
        let ec = v3(6.95, -0.9, -0.9); let o = self.ear_m.tmul(q - ec); if o.len() < 6. {
            let mut a = ell(o, v3(0., 0., 0.), v3(1.75, 2.9, 0.42)); let r = ((o.x / 1.65).powi(2) + ((o.y - 0.1) / 2.75).powi(2)).sqrt();
            a -= 0.20 * (-((r - 0.92) / 0.13).powi(2)).exp() * smooth(-2.6, -1.4, o.y); a += 0.24 * (-((r - 0.70) / 0.13).powi(2)).exp() * smooth(-2.2, -0.8, o.y); a = ssub(a, ell(o, v3(0.55, -0.45, 0.55), v3(0.62, 0.85, 0.55)), 0.3);
            a = smin(a, ell(o, v3(0.35, -2.45, 0.05), v3(0.75, 0.72, 0.36)), 0.5); d = smin(d, a, 0.7);
        }
        d
    }
    /// 唇の重み 0..1
    pub fn lip_w(&self, p: V3) -> f32 { let q = v3(sabs(p.x, 0.04), p.y, p.z); let lp = self.l.up.d(q).min(self.l.lo.d(q)); 1. - smooth(-0.02, 0.10, lp) }
}
pub struct SkinPal { pub base: V3, pub warm: V3, pub blush: V3, pub lip: V3, pub lid: V3 }
pub fn pal() -> SkinPal { SkinPal { base: oklch(0.725, 0.066, 54.), warm: oklch(0.695, 0.082, 44.), blush: oklch(0.68, 0.118, 26.), lip: oklch(0.575, 0.155, 16.), lid: oklch(0.67, 0.066, 46.) } }
pub fn skin_attr(h: &Head, p: V3) -> Attr {
    let c = pal(); let q = v3(p.x.abs(), p.y, p.z); let mut col = c.base; let g = |c0: V3, r: V3| (-((q - c0) / r).len2()).exp();
    col = cmix(col, c.blush, 0.50 * g(v3(4.1, -2.9, 6.6), v3(2.1, 1.6, 2.6))); col = cmix(col, c.warm, 0.55 * g(v3(0., -2.7, 9.8), v3(1.3, 1.2, 1.2))); col = cmix(col, c.warm, 0.45 * g(v3(7.4, -1., -1.), v3(1.6, 3.4, 2.4))); col = cmix(col, c.warm, 0.25 * g(v3(0., -8.8, 8.), v3(2., 1.3, 2.)));
    let e = eye_local(q); let mut rough = 0.46; if e.z > 0.2 && e.len() < 3.2 { let (up, lo) = lid_line(e.x); let sx = sat(1.05 - (e.x / 1.9).powi(2)); col = cmix(col, c.lid, 0.75 * (-((e.y - up - 0.2) / 0.38).powi(2)).exp() * sx); col = cmix(col, c.lid, 0.35 * (-((e.y - lo + 0.12) / 0.22).powi(2)).exp() * sx);
        let rim = (e.y - up).min(lo - e.y); let rr = e.len() - ER; if rr < 0.17 && rim < 0.12 { let t = 1. - smooth(0.10, 0.17, rr); col = cmix(col, if e.y > 0.5 * (up + lo) { oklch(0.42, 0.06, 35.) } else { oklch(0.72, 0.09, 25.) }, 0.8 * t); rough = 0.3 } }
    if p.z > 4. && p.y > 1.2 && p.y < 4.4 { col = cmix(col, oklch(0.52, 0.072, 54.), 0.80 * brow_ink(p.x.abs(), p.y)) } // 眉の下地：毛のすき間から肌色が切れ目のように見えるのを防ぐ
    let l = h.lip_w(p); col = cmix(col, c.lip, l * 0.92); rough = mix(rough, 0.27, l);
    if (q - v3(0.45, -3.28, 8.6)).len() < 0.5 { let t = smooth(0.38, 0.18, (q - v3(0.45, -3.17, 8.6)).len()); col = cmix(col, oklch(0.50, 0.105, 30.), 0.62 * t) }
    at(col, rough).sss(1.).det(1)
}
/// 眼球（白目＋くぼんだ虹彩＋瞳孔の穴）。眼球ローカル座標 +z=視線
pub const IR: f32 = 1.20; pub const PR: f32 = 0.55;
pub fn eyeball(p: V3) -> f32 {
    let r = (p.x * p.x + p.y * p.y).sqrt(); let mut d = p.len() - ER; let zl = (ER * ER - IR * IR).sqrt(); if p.z > 0. {
        let an = p.y.atan2(p.x); let t = sat((r - PR) / (IR - PR)); let fib = 0.012 * (an * 46. + (an * 7.).sin() * 2.).sin() * (1. - t) * t * 4. + 0.010 * (an * 29. + 1.7).sin() * t * (1. - t) * 4.;
        let dish = zl - 0.20 + 0.14 * t + fib - 0.05 * (-((t - 0.32) / 0.10).powi(2)).exp(); let cut = smax(r - IR, dish - p.z, 0.05); d = smax(d, -cut, 0.05); let pup = (r - PR).max(zl - 0.85 - p.z); d = smax(d, -pup, 0.04);
    } d
}
pub fn eye_attr(p: V3, _n: V3) -> Attr {
    let r = (p.x * p.x + p.y * p.y).sqrt(); if p.z < 0. { return at(oklch(0.90, 0.02, 60.), 0.35).sss(0.5) }
    let wh = cmix(oklch(0.86, 0.010, 250.), oklch(0.76, 0.045, 20.), smooth(0.9, 1.8, p.x.abs()) * 0.55 + 0.25 * smooth(0.8, 1.5, p.y.abs())); let an = p.y.atan2(p.x); let t = sat((r - PR) / (IR - PR));
    let f = 0.5 + 0.5 * (an * 46. + (an * 7.).sin() * 2.).sin(); let g = noise(v3(an.cos() * 5., an.sin() * 5., r * 2.)) * 0.5 + 0.5;
    let mut c = cmix(oklch(0.60, 0.105, 135.), oklch(0.50, 0.095, 172.), smooth(0.05, 0.55, t + 0.2 * (g - 0.5))); c = cmix(c, oklch(0.70, 0.10, 155.), 0.45 * f * smooth(0.1, 0.5, t) * (1. - smooth(0.6, 0.95, t))); c = cmix(c, oklch(0.24, 0.050, 210.), smooth(0.66, 0.96, t)); c = cmix(c, oklch(0.52, 0.10, 75.), 0.5 * (1. - smooth(0.0, 0.25, t)));
    c = cmix(oklch(0.13, 0.03, 290.), c, smooth(PR - 0.03, PR + 0.03, r)); c = cmix(c, wh, smooth(IR - 0.05, IR + 0.05, r)); at(c, if r < IR { 0.45 } else { 0.28 }).det(2)
}
/// 毛（まつ毛・眉）の束：先細りの曲線の和。根元だけ溶かす
pub struct Hairs { pub c: Vec<Arc<Curve>>, pub k: f32 }
impl Field for Hairs { fn d(&self, p: V3) -> f32 { let mut d = 50.; for c in &self.c { if c.boxd(p) < d + self.k { d = smin(d, c.d(p), self.k) } } d }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let u = self.c.iter().map(|q| q.d(c)).fold(f32::MAX, f32::min); let l = u + 2. * r + 2. * self.k; Some(Box::new(Hairs { c: self.c.iter().filter(|q| q.boxd(c) <= l && q.d(c) <= l).cloned().collect(), k: self.k })) } }
/// 片目（右向き +x 側）のまつ毛。眼球ローカル座標
pub fn lashes() -> Vec<Curve> {
    let mut r = Rng::new(7); let mut v = vec![]; let sph = |u: f32, y: f32, rr: f32| { let z = (rr * rr - u * u - y * y).max(0.01).sqrt(); v3(u, y, z) };
    let n = 19; for i in 0..n { let t0 = (i as f32 + 0.5) / n as f32; let tl = (0.50 + 0.72 * smooth(0.0, 0.9, t0)) * r.r(0.80, 1.08); let tipu = r.r(-0.08, 0.08); for k in 0..3 { let t = t0 + (k as f32 - 1.) * 0.013 + r.r(-0.006, 0.006); let u = mix(U0 + 0.35, U1 - 0.02, sat(t)); let (up, _) = lid_line(u); let b = sph(u, up - 0.02, ER + 0.13);
        let l = tl * [0.80, 1.0, 0.86][k]; let o = v3(-0.40 + 1.30 * t0 + tipu - (k as f32 - 1.) * 0.06, 0.05, 1.0).norm(); let e1 = b + o * (l * 0.45) + v3(0., -0.03, 0.); let e2 = b + o * (l * 0.80) + v3(0.10 * t, l * 0.34, 0.); let e3 = b + o * (l * 0.90) + v3(0.22 * t, l * 0.78, 0.);
        v.push(catmull(&[b - o * 0.06, e1, e2, e3], &[0.036, 0.031, 0.019, 0.005], 4)); } }
    let n = 16; for i in 0..n { let t = (i as f32 + 0.5 + r.r(-0.3, 0.3)) / n as f32; let u = mix(U0 + 0.75, U1 - 0.50, t); let (_, lo) = lid_line(u); let b = sph(u, lo + 0.01, ER + 0.13); let l = r.r(0.20, 0.30) * (0.7 + 0.5 * t); let o = v3(-0.25 + 0.9 * t + r.r(-0.12, 0.12), -0.45, 1.0).norm(); v.push(catmull(&[b - o * 0.04, b + o * (l * 0.6) + v3(0., -0.03, 0.), b + o * l + v3(0., -0.06 - l * 0.2, 0.)], &[0.020, 0.016, 0.005], 3)); }
    v
}
/// 上まぶたの縁の濃い線（まつ毛の生え際）
pub fn liner() -> Curve { let mut p = vec![]; let mut r = vec![]; for i in 0..=14 { let t = i as f32 / 14.; let u = mix(U0 + 0.12, U1 + 0.10, t); let (up, _) = lid_line(u); let rr = ER + 0.15; let y = up + if t > 0.93 { 0.05 } else { 0.0 }; p.push(v3(u, y, (rr * rr - u * u - y * y).sqrt())); r.push(0.020 + 0.055 * smooth(0.05, 0.75, t) * (1. - 0.75 * smooth(0.92, 1.0, t))) } catmull(&p, &r, 2) }
/// 眉の中心線（x, y）と半幅
pub fn brow_path(t: f32) -> (f32, f32, f32) { let x = mix(1.55, 5.6, t); let y = 2.74 + 0.44 * (t * 1.35).min(1.0).powf(0.9) - 1.35 * smooth(0.55, 1.15, t) * (t - 0.5).max(0.) * 1.6; let w = 0.27 * (1. - smooth(0.30, 1.02, t) * 0.85) * smooth(-0.06, 0.20, t); (x, y, w) }
/// 眉の濃さ：中心で1、縁と両端で薄い（肌の色へ溶かす）
pub fn brow_ink(x: f32, y: f32) -> f32 { let t = clamp((x - 1.55) / 4.05, 0., 1.05); let (_, yc, w) = brow_path(t); let o = (y - yc).abs() / (w + 0.05); (1. - smooth(0.45, 1.15, o)) * smooth(-0.02, 0.16, t) }
/// 眉（+x 側、頭の座標）。顔の面 f の上に沿わせて生やす
pub fn brows(f: &dyn Fn(V3) -> f32) -> Vec<Curve> {
    let mut r = Rng::new(21); let mut v = vec![]; let on = |x: f32, y: f32| { let mut z = 11.0; for _ in 0..60 { let d = f(v3(x, y, z)); z -= d.max(0.003) * 0.8; if d < 0.004 { break } } v3(x, y, z) };
    let path = brow_path;
    for i in 0..250 { let t = (i as f32 + r.f()) / 250.; let (x, y, w) = path(t); let o = r.r(-1., 1.); let y0 = y + o * w; let l = 0.55 * r.r(0.8, 1.15) * (1. - 0.25 * t) * mix(0.55, 1., smooth(0., 0.15, t)); let (x2, y2, _) = path((t + 0.10).min(1.05)); let up = mix(0.30, 0.04, smooth(0.0, 0.30, t)) - 0.25 * o.max(0.); let dir = v3(x2 - x, y2 - y + up * 0.35, 0.).norm(); let a = on(x, y0); let b = on(x + dir.x * l * 0.5, y0 + dir.y * l * 0.5); let c = on(x + dir.x * l, y0 + dir.y * l - 0.02 * o);
        v.push(catmull(&[a - v3(0., 0., 0.02), b + v3(0., 0., 0.016), c + v3(0., 0., 0.012)], &[0.016, 0.021, 0.006], 3)); }
    // 毛の下の芯：眉の形を面としてつなぐ
    for o in [-0.70f32, -0.35, 0., 0.35, 0.70] { let mut p = vec![]; let mut rr = vec![]; for k in 0..=14 { let t = 0.05 + 0.93 * k as f32 / 14.; let (x, y, w) = path(t); p.push(on(x, y + o * w) - v3(0., 0., 0.022 + 0.04 * w)); rr.push(0.020 + 0.13 * w) } v.push(catmull(&p, &rr, 2)); }
    v
}
pub fn parts() -> Vec<Part> {
    let h = Arc::new(Head::new()); let mut v = vec![]; let h2 = h.clone(); let h3 = h.clone();
    v.push(Part::new("head", "head_test", Arc::new(Fun(move |p: V3| h2.skin(p))), v3(-9., -11.5, -12.), v3(9., 12.5, 11.5), 0.09, Box::new(move |p, _| skin_attr(&h3, p))).lip(1.6).ne(0.03));
    for s in [-1f32, 1.] { let r = M3::ry((s * 1.5).to_radians()); let xf = Xf { r, s: 1., t: v3(EYE.x * s, EYE.y, EYE.z) };
        v.push(Part::new("eye", if s < 0. { "eye_r" } else { "eye_l" }, Arc::new(Fun(eyeball)), sp(-2.1), sp(2.1), 0.05, Box::new(eye_attr)).xf(xf)); 
        let e = EYAW * s; let ex = Xf { r: M3::ry(e.to_radians()), s: 1., t: v3(EYE.x * s, EYE.y, EYE.z) }; let mut cs: Vec<Arc<Curve>> = lashes().into_iter().map(Arc::new).collect(); cs.push(Arc::new(liner())); let hf = Hairs { c: cs, k: 0.03 };
        v.push(Part::new("lash", if s < 0. { "lash_r" } else { "lash_l" }, Arc::new(Fun(move |p: V3| hf.d(v3(p.x * s, p.y, p.z)))), v3(-2.8, -2., -0.2), v3(2.8, 2.6, 3.4), 0.0185, Box::new(|_, _| at(oklch(0.22, 0.040, 40.), 0.45))).xf(ex).err(0.004).smooth(1).isle(0.16));
        let h4 = h.clone(); let bs: Vec<Arc<Curve>> = brows(&|p| h4.skin(p)).into_iter().map(Arc::new).collect(); let bf = Arc::new(Hairs { c: bs, k: 0.05 }); let g = Fun(move |p: V3| bf.d(v3(p.x * s, p.y, p.z)));
        v.push(Part::new("lash", if s < 0. { "brow_r" } else { "brow_l" }, Arc::new(g), if s > 0. { v3(0.8, 1.2, 4.) } else { v3(-6.2, 1.2, 4.) }, if s > 0. { v3(6.2, 4.2, 9.5) } else { v3(-0.8, 4.2, 9.5) }, 0.022, Box::new(|p, _| at(cmix(oklch(0.64, 0.074, 56.), oklch(0.47, 0.070, 56.), brow_ink(p.x.abs(), p.y)), 0.7))).err(0.004).smooth(1)); }
    v
}
