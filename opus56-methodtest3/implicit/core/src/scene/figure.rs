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
/// 2本の骨の逆運動学：肘の位置
fn elbow(s: V3, w: V3, l1: f32, l2: f32, hint: V3) -> V3 { let d = w - s; let l = d.len().min(l1 + l2 - 0.2); let n = d.norm(); let x = (l1 * l1 - l2 * l2 + l * l) / (2. * l); let h = (l1 * l1 - x * x).max(0.).sqrt(); s + n * x + (hint - n * hint.dot(n)).norm() * h }
pub struct Body { pub head: Head, pub hx: Xf, pub hr: Hand, pub hl: Hand, pub el_r: V3, pub wr_r: V3, pub el_l: V3, pub wr_l: V3 }
pub const SH_R: V3 = v3(-14.2, 128.6, -1.0); pub const SH_L: V3 = v3(14.2, 128.2, -1.2);
impl Body {
    pub fn new() -> Body {
        // 右手：親指・人さし指・中指の3本でフォークを軽くつまむ（筆を持つ形）。つまむ点が PINCH に来るように手首と肘を逆算する
        let k = (FORK_TIP - PINCH).norm(); let kl = v3(-0.12, 0.69, -0.72).norm(); let pl = v3(2.50, 11.60, -5.05); let f = v3(-0.42, 0.62, 0.60).norm();
        let y = k * kl.y + (f - k * f.dot(k)).norm() * (1. - kl.y * kl.y).sqrt(); let y = y.norm(); let a = (k - y * kl.y).norm(); let cl = kl.x.hypot(kl.z); let (cx, cz) = (kl.x / cl, kl.z / cl); let b = a.cross(y); let z = a * cz - b * cx; let m = M3 { x: y.cross(z), y, z }; let wr_r = PINCH - m.mul(v3(-pl.x, pl.y, pl.z)) * 0.98; let el_r = elbow(SH_R, wr_r, 26.5, 23.5, v3(0.10, -1., -0.45));
        let hr = Hand::new(Xf { r: m, s: 0.98, t: wr_r }, -1., [[30., 44., 14.], [40., 52., 18.], [44., 54., 24.], [36., 50., 24.]], [2., 8., 2., -6.], [v3(3.9, 4.6, -2.1), v3(4.25, 8.2, -3.8), v3(3.25, 11.10, -4.75)]);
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
    pub fn arm(&self, p: V3, sh: V3, el: V3, wr: V3) -> f32 { let mut d = cone(p, sh, el, 3.75, 2.55); let m = el.mix(wr, 0.28); d = smin(d, cone(p, el, m, 2.45, 2.75), 1.6); d = smin(d, cone(p, m, wr, 2.75, 1.80), 1.6); d }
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
pub struct Skirt { pub fold: Vec<(Arc<Curve>, u16, u16)> }
impl Skirt {
    pub fn new() -> Skirt {
        let mut r = Rng::new(5); let n = 23; let mut fold = vec![];
        for i in 0..n { let a0 = (i as f32 + r.r(-0.18, 0.18)) / n as f32 * 2. * PI; let aw = ((i / 2 * 2) as f32 + 0.5) / n as f32 * 2. * PI; let dr = r.r(-0.06, 0.06); let ph = r.r(0., 6.28); let big = r.r(0.60, 1.36);
            let mut p = vec![]; let mut rr = vec![]; for k in 0..=9 { let t = k as f32 / 9.; let y = mix(101., -1.5, t.powf(1.05)); let (rad, c) = skirt_r(y); let a = mix(aw, a0 + dr * t, smooth(0.0, 0.75, t)) + 0.030 * (t * 5. + ph).sin() * t; let w = mix(1.7, 6.6 * big, t.powf(0.9)); let back = smooth(0.2, 1.0, -a.cos()) * 14. * t * t; let rd = rad - w * 0.35 + back; p.push(c + v3(a.sin() * rd * 1.02, 0., a.cos() * rd)); rr.push(w) }
            let c = catmull(&p, &rr, 3); let n = c.p.len() as u16 - 1; fold.push((Arc::new(c), 0, n)); }
        Skirt { fold }
    }
    #[inline] fn core(p: V3) -> f32 { let (r, c) = skirt_r(p.y); let q = p - c; let a = q.z.atan2(q.x); let back = smooth(0.2, 1.0, -a.sin()) * 14. * sat((102. - p.y) / 102.).powi(2); ((q.x * q.x / 1.04 + q.z * q.z).sqrt() - (r + back) * 0.90) * 0.86 }
    pub fn d(&self, p: V3) -> f32 { let mut d = Self::core(p); let k = 2.3 + 1.6 * smooth(20., 0., p.y) + 1.5 * smooth(60., 100., p.y); for (c, a, b) in &self.fold { if c.boxd(p) < d + k { d = smin(d, c.d_in(p, *a as usize, *b as usize), k) } } d.max(p.y - 103.5) }
    pub fn cull(&self, c: V3, r: f32) -> Skirt { let u = self.fold.iter().map(|q| q.0.d(c)).fold(Self::core(c), f32::min); let l = u + 2.4 * r + 8.; Skirt { fold: self.fold.iter().filter(|q| q.0.boxd(c) <= l && q.0.d(c) <= l).map(|q| { let (a, b) = q.0.span(c, r); (q.0.clone(), a, b) }).collect() } }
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
        let (d2, tip) = self.drip2(p); let d2 = mix(d2, 72. - p.y, smooth(-2.5, -7., base)); /* 奥（見えない所）は平らに閉じる。角度で決まる垂れの縁が軸に集まって壊れるのを防ぐ */ let th = 0.75 + 1.05 * tip + 0.35 * smooth(-5., 0., d2); let mut d = smax(base - th, d2, 1.5);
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
#[derive(Clone)] pub struct Lock { pub c: Arc<Curve>, pub n: Arc<Vec<V3>>, pub w: f32, pub tk: f32, pub gr: f32, pub id: f32, pub tw: f32, pub sp: (u16, u16) }
impl Lock {
    /// (距離, 弧長比, 断面角, 区間)
    #[inline] pub fn ev(&self, p: V3) -> (f32, f32, f32, usize, f32, f32) { let (_, r, s, i, h) = self.c.near_in(p, self.sp.0 as usize, self.sp.1 as usize); let m = self.c.p.len() - 1; let tn = |k: usize| self.c.p[(k + 1).min(m)] - self.c.p[k.max(1) - 1]; let (h2, h3) = (h * h, h * h * h); /* 中心は折れ線でなく曲線（エルミート補間）の上に取る。折れ線のままだと表面に横の段が出る */ let c = self.c.p[i] * (2. * h3 - 3. * h2 + 1.) + tn(i) * (0.5 * (h3 - 2. * h2 + h)) + self.c.p[i + 1] * (3. * h2 - 2. * h3) + tn(i + 1) * (0.5 * (h3 - h2)); let t = tn(i).norm().mix(tn(i + 1).norm(), h).norm(); let mut n = self.n[i].mix(self.n[i + 1], h); n = (n - t * n.dot(t)).norm(); let b = t.cross(n); let q = p - c; let (x, mut y, z) = (q.dot(b), q.dot(n), q.dot(t)); if !((i == 0 && h <= 0.) || (i + 1 == m && h >= 1.)) { y = (y * y + z * z * smooth(0., 0.3, y.abs())).sqrt() * y.signum() } let (a, bb) = (r * self.w, r * self.tk);
        let k0 = ((x / a).powi(2) + (y / bb).powi(2)).sqrt(); let k1 = ((x / (a * a)).powi(2) + (y / (bb * bb)).powi(2)).sqrt(); let mut d = if k1 < 1e-6 { -bb } else { k0 * (k0 - 1.) / k1 }; if (i == 0 && h <= 0.) || (i + 1 == m && h >= 1.) { d = (d.max(0.).powi(2) + z * z).sqrt() + d.min(0.) }
        let ph = (y / bb).atan2(x / a) + self.tw * s; let near = smooth(1.4, 0.2, d) * smooth(0.0, 0.35, r); if near > 0. { let m = self.id * 17.; let g = 0.50 * (ph * 5. + m + 0.5 * (s * 0.23).sin()).cos() + 0.32 * (ph * 11. + m * 2.3 + (s * 0.31).sin()).cos() + 0.18 * (ph * 19. + m * 1.7).cos(); d -= self.gr * g * near * r.min(1.) } { let (sa, ca) = (self.tw * s).sin_cos(); let (u, v) = (x / a, y / bb); (d, s / self.c.len, ph, i, u * ca - v * sa, u * sa + v * ca) } }
}
pub struct Hair { pub l: Vec<Lock>, pub cap: Option<Arc<Body>>, pub hx: Xf, pub k: f32 }
pub fn hairline(h: V3) -> f32 { // >0 が生え際より上（髪の側）。頭の座標
    let x = h.x.abs(); let front = h.y - (7.0 - 0.050 * x * x - 0.0016 * x.powi(4) + 0.3 * (-((x - 0.) / 1.2).powi(2)).exp() * -1.0); let side = -(h.z - (3.6 + 0.35 * (h.y - 2.))); if h.z > 0. { smax(front, side, 0.8) } else { smax(front, side, 0.8).max(h.y + 6.5) } }
impl Hair {
    fn capd(&self, p: V3) -> f32 { match &self.cap { None => 1e3, Some(b) => { let h = b.hx.inv(p); let mut c = b.head.base(h) - 0.30 - 0.85 * smooth(5.0, 9.5, h.y) * smooth(9.0, 6.0, h.z); c = smax(c, -hairline(h), 0.5); c * b.hx.s } } }
    pub fn dist(&self, p: V3) -> f32 { let mut d = self.capd(p); for l in &self.l { if l.c.boxd(p) * 1.0 < d + self.k + 3. { d = smin(d, l.ev(p).0, self.k) } }
        // 分け目：浅い溝を1本通し、左右の房の端をそろえる
        if d < 1.5 && p.y > 150. { let h = self.hx.inv(p); if h.y > 6.5 { let x = h.x - (1.3 - 0.9 * clamp((7.4 - h.z) / 10.9, 0., 1.)); d += 0.17 * (-(x / 0.26).powi(2)).exp() * smooth(-4.6, -3.0, h.z) * smooth(6.5, 7.5, h.y) } } d }
    pub fn pick(&self, p: V3) -> Option<(usize, f32, f32, usize, f32, f32)> { let mut b = f32::MAX; let mut r = None; for (i, l) in self.l.iter().enumerate() { if l.c.boxd(p) < b + 1. { let e = l.ev(p); if e.0 < b { b = e.0; r = Some((i, e.1, e.2, e.3, e.4, e.5)) } } } r }
}
impl Field for Hair { fn d(&self, p: V3) -> f32 { self.dist(p) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let u = self.l.iter().map(|q| q.ev(c).0).fold(self.capd(c), f32::min); let l = u + 2.4 * r + 2. * self.k + 0.5; Some(Box::new(Hair { l: self.l.iter().filter(|q| q.c.boxd(c) <= l + 1. && q.ev(c).0 <= l).map(|q| { let mut q = q.clone(); q.sp = q.c.span(c, r); q }).collect(), cap: if self.capd(c) <= l + 1. { self.cap.clone() } else { None }, hx: self.hx, k: self.k })) } }
pub fn hair(b: &Arc<Body>) -> Hair {
    let hx = b.hx; let mut rng = Rng::new(3); let mut l: Vec<Lock> = vec![];
    // 頭皮の上へ寄せる
    let on = |h: V3, off: f32| -> V3 { let mut q = h; for _ in 0..12 { let d = b.head.base(q) - off; let e = 0.05; let g = v3(b.head.base(q + v3(e, 0., 0.)) - b.head.base(q - v3(e, 0., 0.)), b.head.base(q + v3(0., e, 0.)) - b.head.base(q - v3(0., e, 0.)), b.head.base(q + v3(0., 0., e)) - b.head.base(q - v3(0., 0., e))).norm(); q -= g * d } hx.p(q) };
    let hc = hx.p(v3(0., 1., -1.5));
    let mut add = |pts: Vec<V3>, rad: Vec<f32>, w: f32, tk: f32, gr: f32, tw: f32, wave: (f32, f32, f32, f32), rng: &mut Rng, l: &mut Vec<Lock>| { let mut c = catmull(&pts, &rad, 13); let (amp, fr, ph, st) = wave; if amp > 0. { let n = c.p.len(); let base = c.clone(); for i in 0..n { let t = (base.p[(i + 1).min(n - 1)] - base.p[i.max(1) - 1]).norm(); let o = (base.p[i] - v3(hc.x, base.p[i].y.min(hc.y), hc.z - 1.)).norm(); let sd = t.cross(o).norm(); let s = base.s[i] - st; let a = amp * smooth(0., 14., s); c.p[i] += sd * (a * (s * fr + ph).sin()) + o * (a * 0.75 * (s * fr + ph).cos()) } c = Curve::new(c.p, c.r) }
        let nn: Vec<V3> = c.p.iter().map(|q| { let ax = if q.y > hc.y { hc } else { v3(mix(hc.x, 0., smooth(hc.y, 135., q.y)), q.y, mix(hc.z, -2., smooth(hc.y, 135., q.y))) }; (*q - ax).norm() }).collect(); let m = c.p.len() - 1; l.push(Lock { c: Arc::new(c), n: Arc::new(nn), w, tk, gr, id: rng.f(), tw, sp: (0, m as u16) }) };
    // (1) 分け目から左右へ流れて後ろで集まる前髪〜横の髪
    let part = |t: f32| v3(1.3 - 0.9 * t, mix(7.7, 11.6, smooth(0., 0.6, t)), mix(7.4, -3.5, t));
    for sd in [1f32, -1.] { let n = 9; for i in 0..n { let t = (i as f32 + 0.15) / n as f32; let a = part(t); let a = v3(a.x + sd * 0.12, a.y, a.z); let q1 = v3(sd * mix(4.6, 4.9, t), mix(6.9, 9.8, t), mix(5.2, -6.0, t)); let q2 = v3(sd * mix(7.0, 7.4, t), mix(3.6, 5.6, t), mix(2.2, -5.2, t)); let q3 = v3(sd * mix(7.0, 6.2, t), mix(0.4, 1.6, t), mix(-3.0, -7.2, t)); let q4 = v3(sd * mix(5.0, 3.0, t), mix(-2.6, -2.0, t), mix(-7.2, -8.8, t));
        let o = 0.55 + 0.25 * (i % 2) as f32; let mut p = vec![on(a, 0.25 + 0.55 * smooth(0.0, 0.25, t)), on(q1, o + 0.35), on(q2, o + 0.35), on(q3, o + 0.3), on(q4, o + 0.6)];
        // 首の後ろから背中・肩へ
        let e = p[4]; let xx = sd * mix(8.5, 2.0, t) + rng.r(-1., 1.); let bk = -11.0 - rng.r(0., 3.); p.push(v3(mix(e.x, xx, 0.5), 138., bk + 1.)); p.push(v3(xx, 128., bk)); p.push(v3(xx * 1.15, 116., bk - 0.5)); p.push(v3(xx * 1.2 + rng.r(-1., 1.), 102. + rng.r(-5., 7.), bk + 1.));
        let r = vec![0.55 + 0.45 * smooth(0.0, 0.25, t), 1.35, 1.6, 1.6, 1.7, 1.9, 2.0, 1.6, 0.24]; add(p, r, 1.15, 0.62, 0.085, 0.02, (1.7, 0.30, rng.r(-0.6, 0.6) + if sd > 0. { 0. } else { 1.5 }, 24.), &mut rng, &mut l); } }
    // (2) 後頭部
    for i in 0..11 { let u = i as f32 / 10. * 2. - 1.; let a = v3(u * 1.3 + 0.4, 11.4, -3.2 - 0.8 * (1. - u * u)); let q1 = v3(u * 5.6, 7.6, -8.6 + 2.4 * u * u); let q2 = v3(u * 6.2, 1.5, -10.0 + 3. * u * u); let q3 = v3(u * 5.4, -4.0, -9.0 + 2.5 * u * u);
        let qh = v3(u * 3.7 + 0.1, 10.4, -6.4 + 1.2 * u * u); let mut p = vec![on(a, 0.55), on(qh, 0.95), on(q1, 1.05), on(q2, 1.0), on(q3, 1.3)]; let xx = u * 10.5; let bk = -12.8 + 1.5 * u * u; p.push(v3(xx * 0.8, 136., bk)); p.push(v3(xx, 124., bk - 1.2)); p.push(v3(xx * 1.05, 111., bk - 1.)); p.push(v3(xx * 0.9 + rng.r(-1.5, 1.5), 96. + rng.r(-5., 6.), bk + 1.)); add(p, vec![0.6, 1.25, 1.75, 1.9, 2.0, 2.2, 2.3, 1.9, 0.24], 1.2, 0.66, 0.095, 0.02, (1.9, 0.29, rng.r(-0.5, 0.5), 22.), &mut rng, &mut l); }
    // (3) 本人の左肩の前へ流す太い房（大きな波）
    for i in 0..13 { let t = i as f32 / 12.; let a = on(v3(6.6 - 0.6 * t, 2.6 - 1.6 * t, -2.0 - 3.2 * t), 0.9); let p = vec![a, on(v3(6.6, -2.2 - t, -3.2 - 1.6 * t), 1.5), v3(9.4 + 0.8 * t, 137.5, 0.4 - 2.6 * t), v3(10.2 + 3.0 * t, 130.5, 4.8 - 2.6 * t), v3(8.6 + 4.8 * t, 122.0, 9.6 - 3.0 * t), v3(7.6 + 5.0 * t, 112., 12.0 - 3.6 * t), v3(8.2 + 3.4 * t + rng.r(-1.2, 1.2), 97. + rng.r(-4., 6.), 13.0 - 3.0 * t)]; add(p, { let k = rng.r(0.62, 1.0); vec![0.6, 1.15 * k, 1.35 * k, 1.5 * k, 1.45 * k, 1.05 * k, 0.22] }, 1.15, 0.70, 0.10, 0.05, (rng.r(0.9, 1.6), rng.r(0.28, 0.36), rng.r(-0.4, 1.6), 12.), &mut rng, &mut l); }
    // 分け目をまたいで本人の右へ流れる前髪
    for i in 0..3 { let t = i as f32 / 2.; let p = vec![on(v3(2.3 - 0.5 * t, 9.0 + 0.9 * t, 6.6 - 0.9 * t), 0.45), on(v3(-0.4 - 0.2 * t, 7.5 + 0.9 * t, 7.8 - 0.8 * t), 0.78 + 0.1 * t), on(v3(-3.8, 6.0 + 0.8 * t, 6.4 - 0.8 * t), 1.0 + 0.1 * t), on(v3(-6.3, 2.9 + 0.7 * t, 4.6 - 0.7 * t), 1.22 + 0.1 * t), hx.p(v3(-7.75 - 0.15 * t, -1.2, 3.5 - 0.8 * t)), hx.p(v3(-7.6 - 0.2 * t, -5.6 - 0.5 * t, 3.6 - 0.8 * t)), hx.p(v3(-8.2 - 0.4 * t, -9.4 - 1.6 * t, 4.2 - 0.6 * t))]; add(p, vec![0.25, 0.62, 0.74, 0.70, 0.56, 0.38, 0.22], 1.25, 0.62, 0.06, 0.05, (0.7, 0.42, 0.3 + 0.6 * t, 12.), &mut rng, &mut l); }
    // (3b) 右肩の前へ少しだけ流す房
    for i in 0..4 { let t = i as f32 / 3.; let a = on(v3(-6.6 + 0.6 * t, 1.6 - 1.6 * t, -3.0 - 2.4 * t), 0.9); let p = vec![a, on(v3(-6.4, -3.0 - t, -3.8 - 1.2 * t), 1.4), v3(-9.0 - 0.8 * t, 137.0, -0.6 - 2.0 * t), v3(-10.6 - 1.4 * t, 130.5, 3.6 - 2.0 * t), v3(-10.0 - 1.8 * t, 123., 7.6 - 2.2 * t), v3(-9.0 - 1.6 * t + rng.r(-0.8, 0.8), 113.5 + rng.r(-2., 3.), 9.6 - 2.2 * t)]; add(p, vec![0.5, 1.1, 1.25, 1.35, 1.05, 0.22], 1.1, 0.72, 0.09, 0.05, (1.4, 0.40, 1.2 + 0.4 * t, 10.), &mut rng, &mut l); }
    // (4) 分け目から額の横を通って頬へ流れる前髪。毛先は外へはねる
    for sd in [1f32, -1.] { for i in 0..4 { let t = i as f32 / 3.; let a = v3(1.25 + sd * 0.35, 7.9 + 0.5 * t, 7.6 - 1.0 * t); let p = vec![on(a, 0.35), on(v3(sd * (3.3 + 0.2 * t) + 0.3, 6.7 + 0.7 * t, 7.0 - 0.9 * t), 0.75 + 0.15 * t), on(v3(sd * 6.1, 3.4 + 0.8 * t, 4.9 - 0.9 * t), 0.95 + 0.15 * t), hx.p(v3(sd * (7.45 + 0.25 * t), -0.8, 3.7 - 1.0 * t)), hx.p(v3(sd * (7.35 + 0.3 * t), -5.0, 3.6 - 1.0 * t)), hx.p(v3(sd * (7.0 + 0.5 * t), -9.0 - 0.8 * t, 4.0 - 0.8 * t)), hx.p(v3(sd * (8.3 + 0.5 * t), -12.2 - 1.8 * t, 4.4 - 0.6 * t))]; add(p, vec![0.35, 0.75, 0.80, 0.70, 0.62, 0.46, 0.22], 1.15, 0.70, 0.07, 0.06, (0.9, 0.44, 0.2 + 0.5 * t, 11.), &mut rng, &mut l); }
        for i in 0..2 { let t = i as f32; let a = on(v3(sd * (6.2 + 0.2 * t), 3.6 - 1.2 * t, 4.4 - 0.7 * t), 0.3); let p = vec![a, on(v3(sd * 6.9, 0.2, 4.0 - 0.8 * t), 0.5), hx.p(v3(sd * (6.9 - 0.3 * t), -4.6, 4.6 - 0.6 * t)), hx.p(v3(sd * (6.6 + 0.8 * t), -8.8 - 1.2 * t, 5.0 - 0.8 * t))]; add(p, vec![0.18, 0.30, 0.27, 0.16], 1.0, 0.85, 0.0, 0.05, (0.8, 0.55, 1.0 + 1.4 * t, 2.), &mut rng, &mut l); } }
    Hair { l, cap: Some(b.clone()), hx, k: 0.55 }
}
/// 髪の属性。metal/sheen には房の断面の座標（毛筋を画素で描くための目印）、sss には房の番号を入れる
pub fn hair_attr(h: &Hair, p: V3) -> Attr { let i = h.pick(p).map_or(0, |x| x.0); hair_attr_of(h, p, i) }
/// 決めた房 i の座標で測った属性。毛筋の座標（u,v）だけが房ごとに切り替わり、色と毛の向きは近い房どうしで溶け合う
pub fn hair_attr_of(h: &Hair, p: V3, i: usize) -> Attr {
    let (root, mid, tip) = (oklch(0.56, 0.078, 66.), oklch(0.65, 0.088, 73.), oklch(0.76, 0.088, 82.));
    let l = &h.l[i]; let (d0, _, _, _, u, vv) = l.ev(p); let (mut col, mut tan, mut ws) = (sp(0.), sp(0.), 0f32);
    for (k, q) in h.l.iter().enumerate() {
        if k != i && q.c.boxd(p) > d0 + 1.2 { continue }
        let (d, s, _, sg, _, _) = q.ev(p); let w = if k == i { 1. } else { (-(d - d0).max(-0.3) / 0.22).exp() }; if w < 0.01 { continue }
        let m = q.c.p.len() - 1; let tn = |k: usize| (q.c.p[(k + 1).min(m)] - q.c.p[k.max(1) - 1]).norm(); let t = (tn(sg) + tn(sg + 1)).norm();
        let c = cmix(cmix(root, mid, smooth(0.0, 0.25, s)), tip, smooth(0.40, 1.0, s)); let c = cmix(c, if q.id > 0.5 { oklch(0.76, 0.100, 80.) } else { oklch(0.47, 0.085, 54.) }, 0.22 * (q.id - 0.5).abs() * 2.);
        col += c * w; tan += t * w; ws += w }
    at(col / ws, 0.42).tan(tan.norm()).metal(0.5 + 0.38 * clamp(u, -1.3, 1.3)).sheen(0.5 + 0.38 * clamp(vv, -1.3, 1.3)).sss(l.id).det(3).w(smooth(131., 141., p.y), 0.) }
pub fn parts(b: &Arc<Body>) -> Vec<Part> {
    let mut v = vec![]; let (b1, b2) = (b.clone(), b.clone());
    v.push(Part::new("skin", "skin", Arc::new(Fun(move |p| b1.skin(p))), v3(-64., 67., -14.), v3(34., 166., 34.), 0.11, Box::new(move |p, _| b2.attr(p))).lip(3.0).ne(0.03).rig(1));
    let hx = b.hx; for mut q in head::parts() { if q.group == "head" { continue } q.xf = hx.mm(&q.xf); q.rig = if q.group == "eye" { 2 } else { 1 }; let f = q.attr; let l = if q.name.starts_with("lash") { 1. } else { 0. }; q.attr = Box::new(move |p, n| { let mut a = f(p, n); a.w0 = 1.; a.w1 = if l > 0. && p.y > 0.1 { 1. } else { 0. }; a }); v.push(q) }
    let d0 = Arc::new(Dress::new(b.clone())); let dark = oklch(0.305, 0.055, 42.); let cream = oklch(0.925, 0.032, 82.);
    v.push(Part::new("dress", "glaze", Arc::new(DGlaze(Dress::new(b.clone()))), v3(-56., 22., -64.), v3(56., 127., 54.), 0.30, Box::new(move |_, _| at(dark, 0.17).det(5))).lip(9.0).one().rig(3));
    let np = Arc::new(neck_path(&d0)); let n2 = np.clone(); v.push(Part::new("dress", "cream", Arc::new(Fun(move |p| piping(&n2, 34., 1.45, p))), v3(-20., 114., -14.), v3(20., 130., 16.), 0.10, Box::new(move |_, _| at(cream, 0.42).sss(0.7))).lip(1.8).rig(3));
    let h = Arc::new(hair(b)); let h2 = h.clone(); v.push(Part::new("hair", "hair", Arc::new(ArcF(h.clone())), v3(-24., 86., -26.), v3(26., 168., 20.), 0.115, Box::new(move |p, _| hair_attr(&h2, p))).seam({ let (a, b) = (h.clone(), h.clone()); Seam { id: Box::new(move |p| a.pick(p).map_or(0, |x| x.0 as u32)), at: Box::new(move |p, _, k| hair_attr_of(&b, p, k as usize)), own: None } }).lip(1.7).ne(0.04).one().rig(1).weights(0.20, 0.4));
    v
}
pub struct ArcF<T: Field>(pub Arc<T>); impl<T: Field> Field for ArcF<T> { fn d(&self, p: V3) -> f32 { self.0.d(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { self.0.cull(c, r) } }
