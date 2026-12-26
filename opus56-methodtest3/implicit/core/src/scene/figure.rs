//! プリンセスの全身。単位 cm、足もと y=0、+z=体の前、-x=本人の右手（噴水側）
use super::head::{self, *}; use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc;
/// 頭の置き方（首をかしげ、少し左＝カメラ側へ向く）
pub fn head_xf() -> Xf { Xf { r: M3::euler(13., 5., -5.), s: 1.15, t: v3(0.5, 150.0, 1.2) } }
pub const FORK_TIP: V3 = v3(-84., 114.0, 25.5); pub const PINCH: V3 = v3(-49.5, 119.2, 17.2);
// ---- 手 ----
pub struct Hand { pub xf: Xf, pub side: f32, seg: Vec<[(V3, V3, f32, f32); 3]>, nails: Vec<(V3, M3, f32)> }
impl Hand {
    /// curl: 親指以外 [人,中,薬,小] の 3 関節の曲げ（度）
    pub fn new(xf: Xf, side: f32, curl: [[f32; 3]; 4], splay: [f32; 4], th: [V3; 3]) -> Hand {
        let base = [v3(2.35, 8.0, 0.05), v3(0.75, 8.45, 0.15), v3(-0.85, 8.15, 0.08), v3(-2.3, 7.35, -0.08)]; let len = [[3.7, 2.35, 1.85], [4.1, 2.6, 1.9], [3.8, 2.45, 1.85], [3.0, 1.8, 1.6]]; let r0 = [0.70, 0.71, 0.67, 0.59];
        let mut seg = vec![]; let mut nails = vec![];
        for i in 0..4 { let sp_ = M3::rz((-splay[i]).to_radians()); let mut a = 0f32; let mut q = base[i]; let mut s = [(q, q, 0., 0.); 3]; for j in 0..3 { a += curl[i][j].to_radians(); let d = sp_.mul(v3(0., a.cos(), -a.sin())); let e = q + d * len[i][j]; let rr = r0[i] * [1.0, 0.89, 0.80, 0.66][j]; let rn = r0[i] * [1.0, 0.89, 0.80, 0.66][j + 1]; s[j] = (q, e, rr, rn); q = e; if j == 2 { let up = sp_.mul(v3(0., a.sin(), a.cos())); nails.push((e - d * 0.25 + up * (rn * 0.86), M3 { x: d.cross(up).norm(), y: d, z: up }, r0[i])) } } seg.push(s) }
        let (a, b, c) = (v3(1.7, 1.9, -0.55), th[0], th[1]); let e = th[2]; seg.push([(a, b, 1.15, 0.86), (b, c, 0.84, 0.76), (c, e, 0.77, 0.58)]); let d = (e - c).norm(); let up = (v3(0.55, 0.1, 0.8) - d * d.dot(v3(0.55, 0.1, 0.8))).norm(); nails.push((e - d * 0.25 + up * 0.52, M3 { x: d.cross(up).norm(), y: d, z: up }, 0.82));
        Hand { xf, side, seg, nails }
    }
    #[inline] pub fn loc(&self, p: V3) -> V3 { let q = self.xf.inv(p); v3(q.x * self.side, q.y, q.z) }
    pub fn d(&self, p: V3) -> f32 {
        let q = self.loc(p); let bb = (q - v3(0.3, 7., -1.5)).len(); if bb > 16. { return bb - 13. }
        let mut d = ell(q, v3(0.15, 4.6, 0.0), v3(3.25, 4.6, 1.25)); d = smin(d, cone(q, v3(0., -0.8, 0.), v3(0.2, 2.6, 0.05), 1.95, 1.9).max(q.y - 5.), 1.2); d = smin(d, ell(q, v3(1.9, 3.0, -0.75), v3(1.25, 2.5, 1.0)), 0.8); d = smin(d, ell(q, v3(-2.1, 3.6, -0.55), v3(1.0, 2.8, 0.95)), 0.8);
        for (i, s) in self.seg.iter().enumerate() { let mut f = cone(q, s[0].0, s[0].1, s[0].2, s[0].3); f = smin(f, cone(q, s[1].0, s[1].1, s[1].2, s[1].3), 0.16); f = smin(f, cone(q, s[2].0, s[2].1, s[2].2, s[2].3), 0.14);
            for j in 1..3 { f = smin(f, sphere(q, s[j].0 + v3(0., 0., 0.07), s[j].2 * 1.02), 0.25) } // 関節
            d = smin(d, f, if i == 4 { 0.9 } else { 0.62 }); if i < 4 { d = smin(d, sphere(q, s[0].0 + v3(0., -0.25, 0.32), 0.50), 0.7) } } // こぶし
        for (c, m, r) in &self.nails { let l = m.tmul(q - *c); if l.len2() < 2. { d = smin(d, ell(l, v3(0., 0.10, 0.0), v3(0.50 * r / 0.7, 0.66 * r / 0.7, 0.16)), 0.03) } }
        d
    }
    pub fn nail_w(&self, p: V3) -> f32 { let q = self.loc(p); let mut w = 0f32; for (c, m, r) in &self.nails { let l = m.tmul(q - *c); let e = ((l.x / (0.50 * r / 0.7)).powi(2) + ((l.y - 0.10) / (0.66 * r / 0.7)).powi(2)).sqrt(); if l.z > -0.08 { w = w.max(1. - smooth(0.88, 1.0, e)) } } w }
}
// ---- 体 ----
pub struct Body { pub head: Head, pub hx: Xf, pub hr: Hand, pub hl: Hand, pub el_r: V3, pub wr_r: V3, pub el_l: V3, pub wr_l: V3 }
pub const SH_R: V3 = v3(-14.2, 128.6, -1.0); pub const SH_L: V3 = v3(14.2, 128.2, -1.2);
impl Body {
    pub fn new() -> Body {
        // 右手：フォークをつまむ。手首から指先へ y、手の甲 +z
        let wr_r = v3(-40.5, 117.4, 12.6); let el_r = v3(-27.0, 110.2, 0.5);
        let dir = (PINCH - wr_r).norm(); let fork = (FORK_TIP - PINCH).norm(); let y = (dir * 0.75 + fork * 0.25).norm(); let up = v3(0.15, 0.92, -0.35); let z = (up - y * up.dot(y)).norm(); let x = y.cross(z);
        let hr = Hand::new(Xf { r: M3 { x, y, z }, s: 0.98, t: wr_r }, -1., [[42., 52., 22.], [50., 58., 28.], [58., 64., 34.], [60., 62., 36.]], [3., 0., -3., -8.], [v3(3.3, 4.1, -2.0), v3(3.0, 6.6, -3.9), v3(2.3, 8.4, -5.4)]);
        let wr_l = v3(25.6, 91.0, 11.5); let el_l = v3(24.5, 109.0, -3.5); let y = (v3(0.18, -0.92, 0.30)).norm(); let up = v3(0.93, 0.18, 0.22); let z = (up - y * up.dot(y)).norm(); let x = y.cross(z);
        let hl = Hand::new(Xf { r: M3 { x, y, z }, s: 0.98, t: wr_l }, 1., [[14., 20., 10.], [22., 26., 14.], [28., 30., 16.], [26., 26., 14.]], [6., 1., -4., -10.], [v3(3.7, 4.4, -1.4), v3(4.0, 7.2, -2.3), v3(3.8, 9.3, -3.3)]);
        Body { head: Head::new(), hx: head_xf(), hr, hl, el_r, wr_r, el_l, wr_l }
    }
    /// 胴（ドレスの下地にも使う）
    pub fn torso(&self, p: V3) -> f32 {
        let q = v3(sabs(p.x, 0.5), p.y, p.z); let mut d = ell(p, v3(0., 119.5, -1.0), v3(12.3, 13., 8.3)); d = smin(d, ell(p, v3(0., 105., -0.6), v3(9.6, 11., 7.2)), 5.); d = smin(d, ell(p, v3(0., 91., -1.4), v3(15.0, 11., 10.5)), 7.);
        d = smin(d, ell(q, v3(5.9, 118.2, 4.6), v3(5.7, 5.9, 5.4)), 2.6); d = smin(d, cone(q, v3(3.5, 131., -2.2), v3(13.6, 128.6, -1.3), 4.0, 4.3), 4.5); d
    }
    pub fn upper(&self, p: V3) -> f32 {
        let q = v3(sabs(p.x, 0.3), p.y, p.z); let mut d = self.torso(p); let nb = self.hx.p(v3(0., -5.5, -2.6));
        d = smin(d, cone(p, nb, v3(0., 130.5, -2.6), 4.75, 5.0), 3.2); d = smin(d, cone(q, v3(2.6, 137., -3.6), v3(10.5, 131.0, -2.6), 2.6, 2.6), 4.0);
        d = smin(d, cone(q, v3(1.5, 130.9, 3.9), v3(12.6, 132.0, 0.1), 0.62, 0.55), 1.5); // 鎖骨
        let s = self.hx.inv(v3(0., 0., 0.)); let _ = s; d += 0.30 * (-((p - v3(0., 131.6, 4.4)) / v3(1.1, 1.0, 1.6)).len2()).exp();
        // 胸鎖乳突筋
        let a = self.hx.p(v3(5.6, -4.6, -2.4)); let b = self.hx.p(v3(-5.6, -4.6, -2.4)); d = smin(d, cone(p, a, v3(1.4, 131.4, 3.0), 0.9, 0.62), 1.9); d = smin(d, cone(p, b, v3(-1.4, 131.4, 3.0), 0.9, 0.62), 1.9);
        d
    }
    pub fn arm(&self, p: V3, sh: V3, el: V3, wr: V3) -> f32 { let mut d = cone(p, sh, el, 3.75, 2.75); let m = el.mix(wr, 0.28); d = smin(d, cone(p, el, m, 2.72, 2.85), 1.2); d = smin(d, cone(p, m, wr, 2.85, 1.82), 1.6); d }
    pub fn skin(&self, p: V3) -> f32 {
        let mut d = self.upper(p); d = smin(d, self.arm(p, SH_R, self.el_r, self.wr_r), 2.2); d = smin(d, self.arm(p, SH_L, self.el_l, self.wr_l), 2.2);
        d = smin(d, self.hr.d(p), 1.3); d = smin(d, self.hl.d(p), 1.3);
        let h = self.hx.inv(p); if (h - v3(0., 0., 0.)).len() < 19. { d = smin(d, self.head.skin(h) * self.hx.s, 1.6) } else { d = smin(d, ((h - v3(0., 1., 0.)).len() - 13.) * self.hx.s, 0.0) }
        d
    }
    pub fn attr(&self, p: V3) -> Attr { let h = self.hx.inv(p); let mut a = skin_attr(&self.head, h); let w = smooth(133., 143., p.y);
        let g = |c: V3, r: f32| (-((p - c).len2()) / (r * r)).exp(); let pl = head::pal(); a.col = cmix(a.col, pl.warm, 0.35 * (g(self.el_r, 4.5) + g(self.el_l, 4.5)));
        for hd in [&self.hr, &self.hl] { let q = hd.loc(p); if q.y > 0. && q.len() < 22. { a.col = cmix(a.col, pl.warm, 0.45 * smooth(5., 14., q.y)); let n = hd.nail_w(p); a.col = cmix(a.col, oklch(0.76, 0.10, 15.), n * 0.9); a.rough = mix(a.rough, 0.18, n) } }
        // w0=頭の回転の重み、w1=まぶた
        let e = eye_local(v3(h.x.abs(), h.y, h.z)); let mut lid = 0.; if e.z > 0. && e.len() < 3.2 { let (up, lo) = lid_line(e.x); let sx = sat(1.15 - (e.x / 1.85).powi(2)); if e.y > 0.5 * (up + lo) { lid = (1. - smooth(0.0, 0.55, e.y - up)) * smooth(0., 0.35, sx) } }
        a.w(w, lid) }
}
// ---- ドレス ----
pub const PI: f32 = std::f32::consts::PI;
/// スカートの基準の半径（高さごと）と中心の後ろへのずれ
pub fn skirt_r(y: f32) -> (f32, V3) { let t = sat((102. - y) / 102.); let r = 9.5 + 25.0 * t.powf(0.55) + 16.5 * t.powf(1.6); (r, v3(0., y, -1.0 - 9.0 * t * t)) }
pub struct Skirt { pub fold: Vec<Arc<Curve>> }
impl Skirt {
    pub fn new() -> Skirt {
        let mut r = Rng::new(5); let n = 23; let mut fold = vec![];
        for i in 0..n { let a0 = (i as f32 + r.r(-0.18, 0.18)) / n as f32 * 2. * PI; let aw = ((i / 2 * 2) as f32 + 0.5) / n as f32 * 2. * PI; let dr = r.r(-0.06, 0.06); let ph = r.r(0., 6.28); let big = r.r(0.8, 1.2);
            let mut p = vec![]; let mut rr = vec![]; for k in 0..=9 { let t = k as f32 / 9.; let y = mix(101., -1.5, t.powf(1.05)); let (rad, c) = skirt_r(y); let a = mix(aw, a0 + dr * t, smooth(0.0, 0.75, t)) + 0.030 * (t * 5. + ph).sin() * t; let w = mix(1.7, 6.6 * big, t.powf(0.9)); let back = smooth(0.2, 1.0, -a.cos()) * 14. * t * t; let rd = rad - w * 0.35 + back; p.push(c + v3(a.sin() * rd * 1.02, 0., a.cos() * rd)); rr.push(w) }
            fold.push(Arc::new(catmull(&p, &rr, 3))); }
        Skirt { fold }
    }
    #[inline] fn core(p: V3) -> f32 { let (r, c) = skirt_r(p.y); let q = p - c; let a = q.z.atan2(q.x); let back = smooth(0.2, 1.0, -a.sin()) * 14. * sat((102. - p.y) / 102.).powi(2); ((q.x * q.x / 1.04 + q.z * q.z).sqrt() - (r + back) * 0.90) * 0.86 }
    pub fn d(&self, p: V3) -> f32 { let mut d = Self::core(p); let k = 1.4 + 2.2 * smooth(20., 0., p.y) + 1.5 * smooth(60., 100., p.y); for c in &self.fold { if c.boxd(p) < d + k { d = smin(d, c.d(p), k) } } d.max(p.y - 103.5) }
    pub fn cull(&self, c: V3, r: f32) -> Skirt { let u = self.fold.iter().map(|q| q.d(c)).fold(Self::core(c), f32::min); let l = u + 2.4 * r + 8.; Skirt { fold: self.fold.iter().filter(|q| q.boxd(c) <= l && q.d(c) <= l).cloned().collect() } }
}
pub struct Dress { pub sk: Skirt, pub b: Arc<Body>, pub drips: Arc<Vec<(f32, f32, f32)>> }
impl Dress {
    pub fn new(b: Arc<Body>) -> Dress { let mut r = Rng::new(77); let n = 26; let drips = (0..n).map(|i| { let a = (i as f32 + r.r(-0.22, 0.22)) / n as f32 * 2. * PI - PI; let l = r.f(); (a, mix(66., 30., l * l * 0.6 + 0.4 * r.f()), r.r(1.35, 2.3)) }).collect(); Dress { sk: Skirt::new(), b, drips: Arc::new(drips) } }
    fn cull(&self, c: V3, r: f32) -> Dress { Dress { sk: self.sk.cull(c, r), b: self.b.clone(), drips: self.drips.clone() } }
    /// 下のスカート（ミルクチョコのサテン）
    pub fn under(&self, p: V3) -> f32 { self.sk.d(p) }
    /// 垂れの縁：(角度,高さ) の平面での距離。上側が負
    pub fn drip2(&self, p: V3) -> (f32, f32) { let (r, c) = skirt_r(p.y); let a = (p.x - c.x).atan2(p.z - c.z); let base = 74. + 2.5 * (a * 3.).sin() + 1.5 * (a * 7. + 1.).sin(); let mut d = base - p.y; let mut tip = 0f32;
        for &(da, y, w) in self.drips.iter() { let mut u = a - da; if u > PI { u -= 2. * PI } if u < -PI { u += 2. * PI } let u = u * r; if u.abs() < 14. { let yy = p.y.max(y); let e = ((u * u + (p.y - yy) * (p.y - yy)).sqrt()) - w * mix(0.82, 1.22, smooth(y + 9., y, p.y)); d = smin(d, e, 5.0); tip = tip.max((-(u * u + (p.y - y - 1.).powi(2)) / (w * w * 2.5)).exp()) } } (d, tip) }
    /// 上がけのガナッシュ（濃いチョコ）：体と下スカートをまとめて厚み分ふくらませ、縁を垂らす
    pub fn glaze(&self, p: V3) -> f32 {
        let s = self.sk.d(p); let t = self.b.torso(p); let base = smin(s, t, 4.5); if base > 6. { return base - 3. }
        let (d2, tip) = self.drip2(p); let th = 0.75 + 1.05 * tip + 0.35 * smooth(-5., 0., d2); let mut d = smax(base - th, d2, 1.5);
        // 胸元：ハート形の襟ぐり
        let ax = sabs(p.x, 0.3); let neck = 121.6 + 2.4 * (-((ax - 6.2) / 4.0).powi(2)).exp() - 0.03 * (ax - 9.).max(0.).powi(2) + if p.z < 0. { 1.0 } else { 0. }; d = smax(d, p.y - neck, 0.6); d
    }
}
pub struct DUnder(pub Dress); impl Field for DUnder { fn d(&self, p: V3) -> f32 { self.0.under(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { Some(Box::new(DUnder(self.0.cull(c, r)))) } }
pub struct DGlaze(pub Dress); impl Field for DGlaze { fn d(&self, p: V3) -> f32 { self.0.glaze(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { Some(Box::new(DGlaze(self.0.cull(c, r)))) } }
/// 絞り出しクリーム：中心線の周りをねじれた星形断面でふくらませる
pub fn piping(path: &Curve, bumps: f32, r: f32, p: V3) -> f32 { let (d, _, s, i, _) = path.near(p); if d > r * 3. { return d - r * 1.5 } let t = (path.p[i + 1] - path.p[i]).norm(); let c = path.at(s / path.len).0; let q = p - c; let u = v3(0., 1., 0.); let n = (u - t * u.dot(t)).norm(); let b = t.cross(n); let a = q.dot(n).atan2(q.dot(b)); let ph = s / path.len * bumps; let f = ph - ph.floor(); let rr = r * (0.62 + 0.45 * (PI * f).sin().powf(0.6)); (d - rr - 0.10 * r * (a * 7. + f * 5.).cos() * smooth(0., 0.4, d / r)) * 0.8 }
pub fn neck_path(d: &Dress) -> Curve { let mut p = vec![]; for i in 0..=40 { let a = i as f32 / 40. * 2. * PI; let (x, z) = (a.sin(), a.cos()); let mut t = 30.; let ax = |t: f32| (x * t).abs(); let y = |t: f32| 121.4 + 2.4 * (-((ax(t) - 6.2) / 4.0).powi(2)).exp() - 0.03 * (ax(t) - 9.).max(0.).powi(2) + if z < 0. { 1.0 * smooth(0., -0.3, z) } else { 0. }; for _ in 0..80 { let e = d.b.torso(v3(x * t, y(t), z * t - 0.5)); t -= e * 0.7; if e.abs() < 0.01 { break } } t += 0.75; p.push(v3(x * t, y(t), z * t - 0.5)) } let r = vec![1.; p.len()]; catmull(&p, &r, 2) }
// ---- 髪 ----
#[derive(Clone)] pub struct Lock { pub c: Arc<Curve>, pub n: Arc<Vec<V3>>, pub w: f32, pub tk: f32, pub gr: f32, pub id: f32, pub tw: f32 }
impl Lock {
    /// (距離, 弧長比, 断面角, 区間)
    #[inline] pub fn ev(&self, p: V3) -> (f32, f32, f32, usize) { let (_, r, s, i, h) = self.c.near(p); let c = self.c.p[i].mix(self.c.p[i + 1], h); let t = (self.c.p[i + 1] - self.c.p[i]).norm(); let mut n = self.n[i].mix(self.n[i + 1], h); n = (n - t * n.dot(t)).norm(); let b = t.cross(n); let q = p - c; let (x, y, z) = (q.dot(b), q.dot(n), q.dot(t)); let (a, bb) = (r * self.w, r * self.tk);
        let k0 = ((x / a).powi(2) + (y / bb).powi(2)).sqrt(); let k1 = ((x / (a * a)).powi(2) + (y / (bb * bb)).powi(2)).sqrt(); let mut d = if k1 < 1e-6 { -bb } else { k0 * (k0 - 1.) / k1 }; if z.abs() > 0.01 { d = (d.max(0.).powi(2) + z * z).sqrt() + d.min(0.) }
        let ph = (y / bb).atan2(x / a) + self.tw * s; let near = smooth(1.4, 0.2, d) * smooth(0.0, 0.35, r); if near > 0. { let m = self.id * 17.; let g = 0.46 * (ph * 9. + m).cos() + 0.32 * (ph * 17. + m * 2.3 + (s * 0.35).sin()).cos() + 0.22 * (ph * 31. + m * 1.7).cos(); d -= self.gr * g * near * r.min(1.) } (d, s / self.c.len, ph, i) }
}
pub struct Hair { pub l: Vec<Lock>, pub cap: Option<Arc<Body>>, pub k: f32 }
pub fn hairline(h: V3) -> f32 { // >0 が生え際より上（髪の側）。頭の座標
    let x = h.x.abs(); let front = h.y - (7.6 - 0.055 * x * x - 0.0016 * x.powi(4) + 0.3 * (-((x - 0.) / 1.2).powi(2)).exp() * -1.0); let side = -(h.z - (3.6 + 0.35 * (h.y - 2.))); if h.z > 0. { smax(front, side, 0.8) } else { smax(front, side, 0.8).max(h.y + 6.5) } }
impl Hair {
    fn capd(&self, p: V3) -> f32 { match &self.cap { None => 1e3, Some(b) => { let h = b.hx.inv(p); let mut c = b.head.base(h) - 0.30; c = smax(c, -hairline(h), 0.5); c * b.hx.s } } }
    pub fn dist(&self, p: V3) -> f32 { let mut d = self.capd(p); for l in &self.l { if l.c.boxd(p) * 1.0 < d + self.k + 3. { d = smin(d, l.ev(p).0, self.k) } } d }
    pub fn pick(&self, p: V3) -> Option<(usize, f32, f32, usize)> { let mut b = f32::MAX; let mut r = None; for (i, l) in self.l.iter().enumerate() { if l.c.boxd(p) < b + 1. { let e = l.ev(p); if e.0 < b { b = e.0; r = Some((i, e.1, e.2, e.3)) } } } r }
}
impl Field for Hair { fn d(&self, p: V3) -> f32 { self.dist(p) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let u = self.l.iter().map(|q| q.ev(c).0).fold(self.capd(c), f32::min); let l = u + 2.4 * r + 2. * self.k + 0.5; Some(Box::new(Hair { l: self.l.iter().filter(|q| q.c.boxd(c) <= l + 1. && q.ev(c).0 <= l).cloned().collect(), cap: if self.capd(c) <= l + 1. { self.cap.clone() } else { None }, k: self.k })) } }
pub fn hair(b: &Arc<Body>) -> Hair {
    let hx = b.hx; let mut rng = Rng::new(3); let mut l: Vec<Lock> = vec![];
    // 頭皮の上へ寄せる
    let on = |h: V3, off: f32| -> V3 { let mut q = h; for _ in 0..12 { let d = b.head.base(q) - off; let e = 0.05; let g = v3(b.head.base(q + v3(e, 0., 0.)) - b.head.base(q - v3(e, 0., 0.)), b.head.base(q + v3(0., e, 0.)) - b.head.base(q - v3(0., e, 0.)), b.head.base(q + v3(0., 0., e)) - b.head.base(q - v3(0., 0., e))).norm(); q -= g * d } hx.p(q) };
    let hc = hx.p(v3(0., 1., -1.5));
    let mut add = |pts: Vec<V3>, rad: Vec<f32>, w: f32, tk: f32, gr: f32, tw: f32, wave: (f32, f32, f32, f32), rng: &mut Rng, l: &mut Vec<Lock>| { let mut c = catmull(&pts, &rad, 5); let (amp, fr, ph, st) = wave; if amp > 0. { let n = c.p.len(); let base = c.clone(); for i in 0..n { let t = (base.p[(i + 1).min(n - 1)] - base.p[i.max(1) - 1]).norm(); let o = (base.p[i] - v3(hc.x, base.p[i].y.min(hc.y), hc.z - 1.)).norm(); let sd = t.cross(o).norm(); let s = base.s[i] - st; let a = amp * smooth(0., 14., s); c.p[i] += sd * (a * (s * fr + ph).sin()) + o * (a * 0.75 * (s * fr + ph).cos()) } c = Curve::new(c.p, c.r) }
        let nn: Vec<V3> = c.p.iter().map(|q| { let ax = if q.y > hc.y { hc } else { v3(mix(hc.x, 0., smooth(hc.y, 135., q.y)), q.y, mix(hc.z, -2., smooth(hc.y, 135., q.y))) }; (*q - ax).norm() }).collect(); l.push(Lock { c: Arc::new(c), n: Arc::new(nn), w, tk, gr, id: rng.f(), tw }) };
    // (1) 分け目から左右へ流れて後ろで集まる前髪〜横の髪
    let part = |t: f32| v3(1.1 - 0.7 * t, mix(8.0, 11.6, smooth(0., 0.6, t)), mix(7.2, -3.5, t));
    for sd in [1f32, -1.] { let n = 9; for i in 0..n { let t = (i as f32 + 0.15) / n as f32; let a = part(t); let a = v3(a.x + sd * 0.45, a.y, a.z); let q1 = v3(sd * mix(4.6, 5.2, t), mix(7.6, 9.8, t), mix(5.2, -4.2, t)); let q2 = v3(sd * mix(7.0, 7.4, t), mix(3.6, 5.6, t), mix(2.2, -5.2, t)); let q3 = v3(sd * mix(7.0, 6.2, t), mix(0.4, 1.6, t), mix(-3.0, -7.2, t)); let q4 = v3(sd * mix(5.0, 3.0, t), mix(-2.6, -2.0, t), mix(-7.2, -8.8, t));
        let o = 0.55 + 0.25 * (i % 2) as f32; let mut p = vec![on(a, 0.25), on(q1, o + 0.35), on(q2, o + 0.35), on(q3, o + 0.3), on(q4, o + 0.6)];
        // 首の後ろから背中・肩へ
        let e = p[4]; let xx = sd * mix(8.5, 2.0, t) + rng.r(-1., 1.); let bk = -11.0 - rng.r(0., 3.); p.push(v3(mix(e.x, xx, 0.5), 138., bk + 1.)); p.push(v3(xx, 128., bk)); p.push(v3(xx * 1.15, 116., bk - 0.5)); p.push(v3(xx * 1.2 + rng.r(-1., 1.), 102. + rng.r(-5., 7.), bk + 1.));
        let r = vec![0.55, 1.35, 1.6, 1.6, 1.7, 1.9, 2.0, 1.6, 0.12]; add(p, r, 1.15, 0.62, 0.085, 0.02, (1.7, 0.30, rng.r(-0.6, 0.6) + if sd > 0. { 0. } else { 1.5 }, 24.), &mut rng, &mut l); } }
    // (2) 後頭部
    for i in 0..11 { let u = i as f32 / 10. * 2. - 1.; let a = v3(u * 3.4 + 0.5, 11.2 - u * u * 1.2, -3.2 - 1.5 * (1. - u.abs())); let q1 = v3(u * 5.6, 7.6, -8.6 + 2.4 * u * u); let q2 = v3(u * 6.2, 1.5, -10.0 + 3. * u * u); let q3 = v3(u * 5.4, -4.0, -9.0 + 2.5 * u * u);
        let mut p = vec![on(a, 0.2), on(q1, 0.7), on(q2, 0.9), on(q3, 1.3)]; let xx = u * 10.5; let bk = -12.8 + 1.5 * u * u; p.push(v3(xx * 0.8, 136., bk)); p.push(v3(xx, 124., bk - 1.2)); p.push(v3(xx * 1.05, 111., bk - 1.)); p.push(v3(xx * 0.9 + rng.r(-1.5, 1.5), 96. + rng.r(-5., 6.), bk + 1.)); add(p, vec![0.6, 1.7, 1.9, 2.0, 2.2, 2.3, 1.9, 0.12], 1.2, 0.66, 0.095, 0.02, (1.9, 0.29, rng.r(-0.5, 0.5), 22.), &mut rng, &mut l); }
    // (3) 本人の左肩の前へ流す太い房
    for i in 0..7 { let t = i as f32 / 6.; let a = on(v3(6.6 - 0.6 * t, 2.6 - 1.6 * t, -2.0 - 3.2 * t), 0.9); let p = vec![a, on(v3(6.6, -2.2 - t, -3.2 - 1.6 * t), 1.5), v3(9.6 + 0.6 * t, 137.5, 0.2 - 2.2 * t), v3(10.6 + 2.0 * t, 130.5, 4.4 - 1.6 * t), v3(9.0 + 3.6 * t, 122.0, 9.2 - 2.4 * t), v3(8.4 + 3.2 * t, 112., 11.6 - 3.0 * t), v3(8.8 + 2.4 * t + rng.r(-0.8, 0.8), 99. + rng.r(-3., 5.), 12.6 - 2.5 * t)]; add(p, vec![0.6, 1.25, 1.45, 1.6, 1.65, 1.3, 0.10], 1.1, 0.72, 0.085, 0.03, (1.35, 0.33, 0.4 + 0.35 * t, 12.), &mut rng, &mut l); }
    // (4) こめかみの後れ毛
    for (sd, n) in [(1f32, 2), (-1., 3)] { for i in 0..n { let t = i as f32; let a = on(v3(sd * (6.0 + 0.2 * t), 5.2 - 0.9 * t, 4.2 - 0.6 * t), 0.35); let p = vec![a, on(v3(sd * 7.1, 1.6, 3.4 - 0.7 * t), 0.7), on(v3(sd * 6.9, -2.6, 3.2 - 0.8 * t), 1.0), hx.p(v3(sd * (6.6 - 0.2 * t), -7.4, 3.2 - 0.6 * t)), hx.p(v3(sd * (7.4 + 0.4 * t), -12.4 - 1.6 * t, 3.4 - 0.5 * t))]; add(p, vec![0.30, 0.52, 0.46, 0.36, 0.04], 1.0, 0.75, 0.035, 0.05, (0.85, 0.42, 1.0 + 0.8 * t, 3.), &mut rng, &mut l); } }
    Hair { l, cap: Some(b.clone()), k: 0.55 }
}
pub fn hair_attr(h: &Hair, p: V3) -> Attr { let (i, s, ph, sg) = match h.pick(p) { Some(x) => x, None => return at(oklch(0.6, 0.09, 65.), 0.5) }; let l = &h.l[i]; let t = (l.c.p[sg + 1] - l.c.p[sg]).norm(); let root = oklch(0.50, 0.080, 58.); let mid = oklch(0.655, 0.105, 68.); let tip = oklch(0.76, 0.105, 78.);
    let mut c = cmix(cmix(root, mid, smooth(0.0, 0.25, s)), tip, smooth(0.45, 1.0, s)); let v = l.id; c = cmix(c, if v > 0.5 { oklch(0.80, 0.095, 80.) } else { oklch(0.46, 0.085, 52.) }, 0.35 * (v - 0.5).abs() * 2. + 0.18 * (0.5 + 0.5 * (ph * 17. + v * 39.).cos())); at(c, 0.42).tan(t).sheen(0.).det(3).w(smooth(131., 141., p.y), 0.) }
pub fn parts() -> Vec<Part> {
    let b = Arc::new(Body::new()); let mut v = vec![]; let (b1, b2) = (b.clone(), b.clone());
    v.push(Part::new("skin", "skin", Arc::new(Fun(move |p| b1.skin(p))), v3(-64., 80., -14.), v3(34., 166., 34.), 0.11, Box::new(move |p, _| b2.attr(p))).lip(1.6).ne(0.03).rig(1));
    let hx = b.hx; for mut q in head::parts() { if q.group == "head" { continue } q.xf = hx.mm(&q.xf); q.rig = if q.group == "eye" { 2 } else { 1 }; let f = q.attr; let l = if q.name == "lash" { 1. } else { 0. }; q.attr = Box::new(move |p, n| { let mut a = f(p, n); a.w0 = 1.; a.w1 = if l > 0. && p.y > 0.1 { 1. } else { 0. }; a }); v.push(q) }
    let d0 = Arc::new(Dress::new(b.clone())); let milk = oklch(0.50, 0.085, 50.); let dark = oklch(0.305, 0.055, 42.); let cream = oklch(0.925, 0.032, 82.);
    v.push(Part::new("dress", "underskirt", Arc::new(DUnder(Dress::new(b.clone()))), v3(-75., 0., -85.), v3(75., 104., 62.), 0.42, Box::new(move |p, _| { let m = smooth(16., 0., p.y); at(cmix(milk, oklch(0.44, 0.08, 47.), m * 0.8), mix(0.42, 0.16, m)).sheen(1. - m).det(4) })).lip(1.5).rig(3));
    v.push(Part::new("dress", "glaze", Arc::new(DGlaze(Dress::new(b.clone()))), v3(-46., 24., -50.), v3(46., 127., 46.), 0.30, Box::new(move |_, _| at(dark, 0.17).det(5))).lip(1.6).rig(3));
    let np = Arc::new(neck_path(&d0)); let n2 = np.clone(); v.push(Part::new("dress", "cream", Arc::new(Fun(move |p| piping(&n2, 34., 1.45, p))), v3(-20., 114., -14.), v3(20., 130., 16.), 0.10, Box::new(move |_, _| at(cream, 0.42).sss(0.7))).lip(1.8).rig(3));
    let h = Arc::new(hair(&b)); let h2 = h.clone(); v.push(Part::new("hair", "hair", Arc::new(ArcF(h.clone())), v3(-24., 86., -26.), v3(26., 168., 20.), 0.13, Box::new(move |p, _| hair_attr(&h2, p))).lip(1.7).ne(0.05).rig(1).weights(0.5, 1.));
    v
}
pub struct ArcF<T: Field>(pub Arc<T>); impl<T: Field> Field for ArcF<T> { fn d(&self, p: V3) -> f32 { self.0.d(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { self.0.cull(c, r) } }
