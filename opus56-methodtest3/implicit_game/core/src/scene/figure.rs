//! プリンセス。単位 cm、足もと y=0、+z=体の前、+x=本人の左。基準姿勢＝器を両手で抱えて立つ
use super::head::*; use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc;
pub const PI: f32 = std::f32::consts::PI;
/// 頭の置き方。遠くからでも顔が読めるように、頭は少し大きめ
pub fn head_xf() -> Xf { Xf { r: M3::I, s: 1.24, t: v3(0., 150.5, 1.4) } }
/// 器の中心（口の面の中心）・半径・深さ
pub const BOWL: V3 = v3(0., 105.0, 31.0); pub const BR: f32 = 14.5; pub const BD: f32 = 10.5;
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
fn elbow(s: V3, w: V3, l1: f32, l2: f32, hint: V3) -> V3 { let d = w - s; let l = d.len().min(l1 + l2 - 0.2); let n = d.norm(); let x = (l1 * l1 - l2 * l2 + l * l) / (2. * l); let h = (l1 * l1 - x * x).max(0.).sqrt(); s + n * x + (hint - n * hint.dot(n)).norm() * h }

// ---- 骨 ----
pub struct Bone { pub name: &'static str, pub parent: i32, pub p: V3 }
pub const SH: V3 = v3(13.4, 128.4, -1.2); pub const HIP: V3 = v3(7.6, 88., -0.5); pub const KNEE: V3 = v3(7.4, 47.5, 0.8); pub const ANK: V3 = v3(7.0, 8.2, -1.6); pub const BALL: V3 = v3(7.6, 2.6, 9.0);
pub const NR: usize = 12; pub const RIBY: [f32; 4] = [94., 75., 52., 27.];
/// 骨の番号：0 骨盤 1 腰 2 胸 3 首 4 頭 5-10 左腕（鎖骨 上腕 前腕 手 指 親指） 11-16 右腕 17-20 左脚（腿 すね 足 つま先） 21-24 右脚 25.. スカート 12本×3 61.. 後ろ髪 3本×3 70.. 横髪 2本×2 74,75 目
pub const B_SK: usize = 25; pub const B_HB: usize = 61; pub const B_HF: usize = 70; pub const B_EYE: usize = 74; pub const NB: usize = 76;
pub fn rib(j: usize, y: f32) -> V3 { let a = j as f32 / NR as f32 * 2. * PI; let (r, c) = skirt_r(y); let r = r * 0.97; c + v3(a.sin() * r * 1.02, 0., a.cos() * r) }
pub const HBX: [f32; 3] = [6.2, 0., -6.2]; pub const HBY: [f32; 4] = [141., 127., 113., 99.]; pub const HFY: [f32; 3] = [142., 131., 121.];
pub fn hb(c: usize, y: f32) -> V3 { v3(HBX[c] * (0.8 + 0.3 * smooth(140., 110., y)), y, if y > 135. { -8.5 } else { -11.0 }) }
pub fn hf(s: usize, y: f32) -> V3 { v3(if s == 0 { 9.2 } else { -9.2 }, y, 4.4) }
pub fn bones(b: &Body) -> Vec<Bone> { let mut v = vec![]; let mut add = |name, parent, p| v.push(Bone { name, parent, p }); let m = |p: V3, s: f32| v3(p.x * s, p.y, p.z);
    add("pelvis", -1, v3(0., 92., -1.)); add("spine", 0, v3(0., 103., -1.2)); add("chest", 1, v3(0., 114., -1.6)); add("neck", 2, v3(0., 135.5, -2.6)); add("head", 3, v3(0., 143.5, -1.6));
    for (s, n) in [(1f32, ["clavL", "uarmL", "farmL", "handL", "fingL", "thumbL"]), (-1., ["clavR", "uarmR", "farmR", "handR", "fingR", "thumbR"])] { let o = if s > 0. { 5 } else { 11 }; let hd = if s > 0. { &b.hl } else { &b.hr }; let w = |q: V3| hd.xf.p(v3(q.x * hd.side, q.y, q.z)); add(n[0], 2, v3(2.5 * s, 131., -1.)); add(n[1], o, m(SH, s)); add(n[2], o + 1, m(b.el, s)); add(n[3], o + 2, m(b.wr, s)); add(n[4], o + 3, w(v3(0., 8.0, 0.1))); add(n[5], o + 3, w(v3(1.7, 1.9, -0.55))) }
    for (s, n) in [(1f32, ["thighL", "shinL", "footL", "toeL"]), (-1., ["thighR", "shinR", "footR", "toeR"])] { let o = if s > 0. { 17 } else { 21 }; add(n[0], 0, m(HIP, s)); add(n[1], o, m(KNEE, s)); add(n[2], o + 1, m(ANK, s)); add(n[3], o + 2, m(BALL, s)) }
    for j in 0..NR { for k in 0..3 { let id = B_SK + j * 3 + k; add("skirt", if k == 0 { 0 } else { id as i32 - 1 }, rib(j, RIBY[k])) } }
    for c in 0..3 { for k in 0..3 { let id = B_HB + c * 3 + k; add("hairB", if k == 0 { 4 } else { id as i32 - 1 }, hb(c, HBY[k])) } } for c in 0..2 { for k in 0..2 { let id = B_HF + c * 2 + k; add("hairF", if k == 0 { 4 } else { id as i32 - 1 }, hf(c, HFY[k])) } }
    let hx = head_xf(); add("eyeL", 4, hx.p(EYE)); add("eyeR", 4, hx.p(v3(-EYE.x, EYE.y, EYE.z))); assert!(v.len() == NB); v }
// ---- 体 ----
pub struct Body { pub head: Head, pub hx: Xf, pub hr: Hand, pub hl: Hand, pub el: V3, pub wr: V3 }
impl Body {
    pub fn new() -> Body {
        // 器の横腹を下から包む左手。右手は鏡像
        let y = v3(-0.10, 0.02, 1.).norm(); let up = v3(0.86, -0.50, 0.); let z = (up - y * up.dot(y)).norm(); let x = y.cross(z); let palm = BOWL + v3(BR * 0.93 + 0.4, -5.6, -0.5); let wr = palm - y * 5.2 + z * 0.9; let el = elbow(SH, wr, 25.5, 22.8, v3(0.42, -0.75, -0.5));
        let curl = [[14., 18., 10.], [15., 19., 11.], [17., 21., 13.], [19., 24., 15.]]; let splay = [5., 1., -4., -9.]; let th = [v3(4.4, 4.0, -0.7), v3(6.2, 5.8, -1.7), v3(7.0, 7.4, -3.2)];
        let hl = Hand::new(Xf { r: M3 { x, y, z }, s: 0.94, t: wr }, 1., curl, splay, th); let f = |v: V3| v3(-v.x, v.y, v.z); let (y2, z2) = (f(y), f(z)); let hr = Hand::new(Xf { r: M3 { x: y2.cross(z2), y: y2, z: z2 }, s: 0.94, t: f(wr) }, -1., curl, splay, th);
        Body { head: Head::new(), hx: head_xf(), hr, hl, el, wr } }
    /// 胴（ドレスの下地にも使う）
    pub fn torso(&self, p: V3) -> f32 {
        let q = v3(sabs(p.x, 0.5), p.y, p.z); let mut d = ell(p, v3(0., 119.5, -1.0), v3(11.8, 13., 7.9)); d = smin(d, ell(p, v3(0., 105., -0.6), v3(9.0, 11., 6.8)), 5.); d = smin(d, ell(p, v3(0., 91., -1.2), v3(13.4, 11., 9.8)), 7.);
        d = smin(d, ell(q, v3(4.9, 118.4, 3.3), v3(5.6, 6.2, 4.7)), 5.0); d = smin(d, cone(q, v3(3.5, 131., -2.2), v3(12.8, 128.6, -1.3), 3.8, 4.0), 4.5); d }
    pub fn upper(&self, p: V3) -> f32 {
        let q = v3(sabs(p.x, 0.3), p.y, p.z); let mut d = self.torso(p); let nb = self.hx.p(v3(0., -5.0, -2.8));
        d = smin(d, cone(p, nb, v3(0., 130.5, -2.6), 4.5, 4.8), 3.2); d = smin(d, cone(q, v3(2.6, 137., -3.6), v3(10.0, 131.0, -2.6), 2.4, 2.5), 4.0);
        d = smin(d, cone(q, v3(1.5, 130.7, 3.2), v3(11.8, 131.5, -0.1), 0.60, 0.55), 2.2); d += 0.16 * (-((p - v3(0., 131.6, 4.2)) / v3(1.1, 1.0, 1.6)).len2()).exp();
        let a = self.hx.p(v3(3.6, -6.4, -2.2)); d = smin(d, cone(q, a, v3(1.4, 131.4, 2.4), 0.70, 0.50), 3.0); d }
    pub fn arm(&self, q: V3) -> f32 { let (sh, el, wr) = (SH, self.el, self.wr); let mut d = cone(q, sh, el, 3.45, 2.35); let m = el.mix(wr, 0.28); d = smin(d, cone(q, el, m, 2.30, 2.50), 1.6); d = smin(d, cone(q, m, wr, 2.50, 1.65), 1.6); d }
    pub fn skin(&self, p: V3) -> f32 {
        let q = v3(p.x.abs(), p.y, p.z); let mut d = self.upper(p); d = smin(d, self.arm(q), 2.4); d = smin(d, self.hr.d(p), 1.3); d = smin(d, self.hl.d(p), 1.3);
        let h = self.hx.inv(p); if (h - v3(0., 0., 0.)).len() < 19. { d = smin(d, self.head.skin(h) * self.hx.s, 1.6) } else { d = d.min(((h - v3(0., 1., 0.)).len() - 13.) * self.hx.s) } d }
    pub fn attr(&self, p: V3) -> Attr { let h = self.hx.inv(p); let mut a = skin_attr(&self.head, h); let g = |c: V3, r: f32| (-((p - c).len2()) / (r * r)).exp(); let pl = pal(); a.col = cmix(a.col, pl.warm, 0.35 * (g(self.el, 4.5) + g(v3(-self.el.x, self.el.y, self.el.z), 4.5)));
        for hd in [&self.hr, &self.hl] { let q = hd.loc(p); if q.y > 0. && q.len() < 22. { a.col = cmix(a.col, pl.warm, 0.45 * smooth(5., 14., q.y)); let n = hd.nail_w(p); a.col = cmix(a.col, oklch(0.76, 0.10, 15.), n * 0.9); a.rough = mix(a.rough, 0.18, n) } }
        let e = eye_local(v3(h.x.abs(), h.y, h.z)); let mut lid = 0.; if e.z > 0. && e.len() < 3.2 { let (up, lo) = lid_line(e.x); let sx = sat(1.15 - (e.x / 1.85).powi(2)); if e.y > 0.5 * (up + lo) { lid = (1. - smooth(0.0, 0.55, e.y - up)) * smooth(0., 0.35, sx) } }
        a.w(smooth(133., 143., p.y), lid) }
    /// 肌の骨の重み
    pub fn weights(&self, p: V3) -> W4 { let s = if p.x > 0. { 5 } else { 11 }; let q = v3(p.x.abs(), p.y, p.z); let hd = if p.x > 0. { &self.hl } else { &self.hr }; let da = self.arm(q).min(hd.d(p)); let dt = self.upper(p);
        let (_, t) = seg(q, SH, self.el); let along = t * (self.el - SH).len(); let arm = sat(sw(dt, da, 5.0)) * smooth(-1.0, 6.5, along + 2.5 * smooth(0., 4., dt)); let arm = (if dt > 4.5 { 1. } else { arm }) * smooth(137., 133., p.y);
        let mut v: Vec<(u8, f32)> = vec![]; { let el = self.el; let n1 = (el - SH).norm(); let n2 = (self.wr - el).norm(); let bis = (n1 + n2).norm(); let we = smooth(-3.6, 3.6, (q - el).dot(bis)); let ww = smooth(-2.6, 2.2, (q - self.wr).dot(n2)); let l = hd.loc(p); let th = { let r = v3(1.7, 1.9, -0.55); let (d, h) = seg(l, r, v3(4.4, 4.0, -0.7)); let far = (l - v3(6.2, 5.8, -1.7)).len().min((l - v3(7.0, 7.4, -3.2)).len()); let _ = d; smooth(0.15, 0.9, h).max(smooth(2.4, 1.4, far)) * smooth(2.2, 3.4, l.x) * { /* 人差し指の側に近い所は親指に付けない */ let ds = |i: usize| hd.seg[i].iter().map(|s| cone(l, s.0, s.1, s.2, s.3)).fold(9f32, f32::min); smooth(0.5, -0.5, ds(4) - ds(0)) } }; let fg = smooth(6.6, 9.2, l.y) * (1. - th) * ww; let th = th * ww; v.push((s + 1, arm * (1. - we))); v.push((s + 2, arm * we * (1. - ww))); v.push((s + 3, arm * ww * (1. - fg - th).max(0.))); v.push((s + 4, arm * fg)); v.push((s + 5, arm * th)); }
        let b = 1. - arm; let cl = smooth(4., 11., q.x) * smooth(119., 128., p.y) * smooth(136., 131., p.y); let nk = smooth(131.0, 137.5, p.y); let hw = smooth(138.5, 146.5, p.y + 0.35 * (p.z - 1.)); let sp_ = smooth(112., 105., p.y);
        v.push((s, b * cl * (1. - nk))); v.push((2, b * (1. - cl) * (1. - nk) * (1. - sp_))); v.push((1, b * (1. - cl) * sp_)); v.push((3, b * nk * (1. - hw))); v.push((4, b * nk * hw)); w4(&v) }
}
// ---- ドレス ----
/// スカートの基準の半径（高さごと）と中心
pub fn skirt_r(y: f32) -> (f32, V3) { let t = sat((102. - y) / 76.); (8.8 + 15.0 * t.powf(0.60) + 9.0 * t.powf(1.5), v3(0., y, -0.8 - 1.6 * t * t)) }
pub const HEM: f32 = 27.0;
pub struct Skirt { pub fold: Vec<(Arc<Curve>, u16, u16)> }
impl Skirt {
    pub fn new() -> Skirt { let mut r = Rng::new(5); let n = 18; let mut fold = vec![];
        for i in 0..n { let a0 = (i as f32 + r.r(-0.16, 0.16)) / n as f32 * 2. * PI; let aw = ((i / 2 * 2) as f32 + 0.5) / n as f32 * 2. * PI; let dr = r.r(-0.05, 0.05); let ph = r.r(0., 6.28); let big = r.r(0.72, 1.24);
            let mut p = vec![]; let mut rr = vec![]; for k in 0..=8 { let t = k as f32 / 8.; let y = mix(100., HEM - 8., t); let (rad, c) = skirt_r(y); let a = mix(aw, a0 + dr * t, smooth(0.0, 0.7, t)) + 0.03 * (t * 5. + ph).sin() * t; let w = mix(1.6, 5.4 * big, t.powf(0.9)); let rd = rad - w * 0.42; p.push(c + v3(a.sin() * rd * 1.02, 0., a.cos() * rd)); rr.push(w) }
            let c = catmull(&p, &rr, 3); let n = c.p.len() as u16 - 1; fold.push((Arc::new(c), 0, n)); } Skirt { fold } }
    #[inline] pub fn core(p: V3) -> f32 { let (r, c) = skirt_r(p.y); let q = p - c; ((q.x * q.x / 1.04 + q.z * q.z).sqrt() - r * 0.90) * 0.90 }
    pub fn d(&self, p: V3) -> f32 { let mut d = Self::core(p); let k = 2.3 + 1.5 * smooth(60., 100., p.y); for (c, a, b) in &self.fold { if c.boxd(p) < d + k { d = smin(d, c.d_in(p, *a as usize, *b as usize), k) } } d.max(p.y - 103.5) }
    pub fn cull(&self, c: V3, r: f32) -> Skirt { let u = self.fold.iter().map(|q| q.0.d(c)).fold(Self::core(c), f32::min); let l = u + 2.4 * r + 8.; Skirt { fold: self.fold.iter().filter(|q| q.0.boxd(c) <= l && q.0.d(c) <= l).map(|q| { let (a, b) = q.0.span(c, r); (q.0.clone(), a, b) }).collect() } }
}
/// 裾の高さ：溶けかけの波と、ところどころの垂れ
fn hem(a: f32) -> f32 { let mut h = HEM + 1.2 * (a * 5.).sin() + 0.8 * (a * 9. + 1.).sin(); for k in 0..11 { let da0 = k as f32 / 11. * 2. * PI + 0.35 * (hash3(k, 7, 7) - 0.5); let mut da = a - da0; da -= (da / (2. * PI)).round() * 2. * PI; let l = 1.5 + 4.2 * hash3(k, 3, 9); h -= l * (-(da / 0.062).powi(2)).exp() } h }
pub struct Dress { pub sk: Skirt, pub b: Arc<Body>, pub drips: Arc<Vec<(f32, f32, f32)>> }
impl Dress {
    pub fn new(b: Arc<Body>) -> Dress { let mut r = Rng::new(77); let n = 20; let drips = (0..n).map(|i| { let a = (i as f32 + r.r(-0.22, 0.22)) / n as f32 * 2. * PI - PI; let l = r.f(); (a, mix(72., 43., l * l * 0.6 + 0.4 * r.f()), r.r(1.25, 2.0)) }).collect(); Dress { sk: Skirt::new(), b, drips: Arc::new(drips) } }
    fn cull(&self, c: V3, r: f32) -> Dress { Dress { sk: self.sk.cull(c, r), b: self.b.clone(), drips: self.drips.clone() } }
    /// 下のスカート（ミルクチョコのサテン）。内側は裾の奥で閉じる
    pub fn under(&self, p: V3) -> f32 { let (_, c) = skirt_r(p.y); let a = (p.x - c.x).atan2(p.z - c.z); let s = self.sk.d(p); let cap = HEM + 6.0 + 0.10 * p.x.hypot(p.z) + 0.35 * (a * 22.).cos(); let cav = smax(s + 1.05, p.y - cap, 1.2); smax(smax(s, hem(a) - p.y, 0.9), -cav, 0.7).max(p.y - 84.) }
    pub fn drip2(&self, p: V3) -> (f32, f32) { let (r, c) = skirt_r(p.y); let a = (p.x - c.x).atan2(p.z - c.z); let base = 79. + 2.0 * (a * 3.).sin() + 1.2 * (a * 7. + 1.).sin(); let mut d = base - p.y; let mut tip = 0f32;
        for &(da, y, w) in self.drips.iter() { let mut u = a - da; if u > PI { u -= 2. * PI } if u < -PI { u += 2. * PI } let u = u * r; if u.abs() < 12. { let yy = p.y.max(y); let e = ((u * u + (p.y - yy) * (p.y - yy)).sqrt()) - w * mix(0.82, 1.22, smooth(y + 9., y, p.y)); d = smin(d, e, 4.5); tip = tip.max((-(u * u + (p.y - y - 1.).powi(2)) / (w * w * 2.5)).exp()) } } (d, tip) }
    /// 上がけのガナッシュ（濃いチョコ）
    pub fn glaze(&self, p: V3) -> f32 { let s = self.sk.d(p); let t = self.b.torso(p); let base = smin(s, t, 4.5); if base > 6. { return base - 3. }
        let (d2, tip) = self.drip2(p); let d2 = mix(d2, 76. - p.y, smooth(-2.5, -7., base)); let th = 0.70 + 0.95 * tip + 0.32 * smooth(-5., 0., d2); let mut d = smax(base - th, d2, 1.4); d = smax(d, p.y - neckline(p.x, p.z), 0.6); d }
}
pub fn neckline(x: f32, z: f32) -> f32 { let ax = sabs(x, 0.3); 123.2 + 2.0 * (-((ax - 6.0) / 4.0).powi(2)).exp() - 0.02 * (ax - 9.).max(0.).powi(2) + smooth(0.5, -0.5, z) }
pub struct DUnder(pub Dress); impl Field for DUnder { fn d(&self, p: V3) -> f32 { self.0.under(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { Some(Box::new(DUnder(self.0.cull(c, r)))) } }
pub struct DGlaze(pub Dress); impl Field for DGlaze { fn d(&self, p: V3) -> f32 { self.0.glaze(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { Some(Box::new(DGlaze(self.0.cull(c, r)))) } }
/// 服の重み：胴は背骨、スカートは12本の骨×3段へ
pub fn dress_w(p: V3) -> W4 { let mut v: Vec<(u8, f32)> = vec![]; let sk = smooth(96., 84., p.y); if sk < 1. { let b = 1. - sk; let c = smooth(108., 116., p.y); let s = smooth(95., 103., p.y) * (1. - c); v.push((2, b * c)); v.push((1, b * s)); v.push((0, b * (1. - c - s).max(0.))) }
    if sk > 0. { let (_, c) = skirt_r(p.y); let a = (p.x - c.x).atan2(p.z - c.z).rem_euclid(2. * PI) / (2. * PI) * NR as f32; let j = a.floor(); let f = a - j; let f = f * f * (3. - 2. * f); let (k, g) = if p.y > RIBY[1] { let t = smooth(RIBY[1] - 7., RIBY[1] + 7., p.y); (0, 1. - t) } else if p.y > (RIBY[1] + RIBY[2]) * 0.5 { (0, 1. - smooth(RIBY[1] - 7., RIBY[1] + 7., p.y)) } else { (1, 1. - smooth(RIBY[2] - 7., RIBY[2] + 7., p.y)) }; let id = |j: f32, k: usize| (B_SK + (j as usize % NR) * 3 + k) as u8; for (jj, wj) in [(j, 1. - f), (j + 1., f)] { v.push((id(jj, k), sk * wj * (1. - g))); v.push((id(jj, k + 1), sk * wj * g)) } } w4(&v) }
/// ふくらんだ短い袖（肩の関節を隠す）
pub fn sleeve(b: &Body, p: V3) -> f32 { let q = v3(p.x.abs(), p.y, p.z); let ax = (b.el - SH).norm(); let c = SH + ax * 3.6 + v3(0.6, 0.4, 0.); let l = q - c; let t = l.dot(ax); let rv = l - ax * t; let r = rv.len(); let u = ax.cross(v3(0., 0., 1.)).norm(); let w = ax.cross(u); let a = rv.dot(u).atan2(rv.dot(w)); let pl = 0.24 * (a * 14.).cos() * smooth(1.5, 4.5, t.abs()); let rr = 6.3 * (1. - (t / 6.6).powi(2)).max(0.).powf(0.42) + pl; let d = smax((r - rr) * 0.72, t.abs() - 5.3, 1.4); let cuff = { let k = t - 5.0; ((r - 4.15 - 0.10 * (a * 14.).cos()).powi(2) + k * k).sqrt() - 0.62 }; smin(d, cuff, 0.5) }
pub fn sleeve_w(b: &Body, p: V3) -> W4 { let s = if p.x > 0. { 5 } else { 11 }; let q = v3(p.x.abs(), p.y, p.z); let ax = (b.el - SH).norm(); let t = (q - SH).dot(ax); let k = smooth(-3., 5., t); w4(&[(s, 0.5 * (1. - k)), (2, 0.5 * (1. - k)), (s + 1, k)]) }
/// 絞り出しクリーム：中心線の周りをねじれた星形断面でふくらませる
pub fn piping(path: &Curve, bumps: f32, r: f32, p: V3) -> f32 { let (d, _, s, i, _) = path.near(p); if d > r * 3. { return d - r * 1.5 } let t = (path.p[i + 1] - path.p[i]).norm(); let c = path.at(s / path.len).0; let q = p - c; let u = v3(0., 1., 0.); let n = (u - t * u.dot(t)).norm(); let b = t.cross(n); let a = q.dot(n).atan2(q.dot(b)); let ph = s / path.len * bumps; let f = ph - ph.floor(); let rr = r * (0.62 + 0.45 * (PI * f).sin().powf(0.6)); (d - rr - 0.10 * r * (a * 7. + f * 5.).cos() * smooth(0., 0.4, d / r)) * 0.8 }

pub fn neck_path(d: &Dress) -> Curve { let mut p = vec![]; for i in 0..=40 { let a = i as f32 / 40. * 2. * PI; let (x, z) = (a.sin(), a.cos()); let mut t = 30.; for _ in 0..80 { let (px, pz) = (x * t, z * t - 0.5); let e = d.b.torso(v3(px, neckline(px, pz), pz)); t -= e * 0.7; if e.abs() < 0.01 { break } } t += 0.65; p.push(v3(x * t, neckline(x * t, z * t - 0.5) - 0.2, z * t - 0.5)) } let r = vec![1.; p.len()]; catmull(&p, &r, 2) }
// ---- 脚と靴 ----
fn foot(q: V3) -> f32 { let mut d = ell(q, v3(ANK.x, 3.4, -2.6), v3(2.7, 3.2, 3.2)); d = smin(d, ell(q, v3(7.5, 2.9, 5.0), v3(3.1, 2.5, 6.6)), 2.6); d = smin(d, ell(q, v3(7.7, 2.2, 10.0), v3(3.15, 1.75, 3.9)), 2.2); d = smin(d, cone(q, v3(ANK.x, 9., -1.7), v3(ANK.x, 4.0, -1.5), 2.35, 2.9), 2.0); d.max(0.35 - q.y) }
pub fn legs(p: V3) -> f32 { let q = v3(p.x.abs(), p.y, p.z); let m = v3(7.3, 34., -0.9); let mut d = cone(q, HIP, KNEE, 7.0, 4.6); d = smin(d, cone(q, KNEE, m, 4.4, 4.75), 2.5); d = smin(d, cone(q, m, v3(ANK.x, 12., -1.5), 4.75, 2.35), 3.0); d = smin(d, foot(q), 2.0); d.max(p.y - 58.) }
/// バレエ靴：足をひと回りふくらませ、甲を開ける。足首にリボン
pub fn shoes(p: V3) -> f32 { let q = v3(p.x.abs(), p.y, p.z); let f = foot(q); let top = { let z = q.z; 4.6 + 1.5 * smooth(-1.5, -5., z) - 0.35 * smooth(4., 7.5, z) + 1.6 * smooth(6.6, 9.0, z) - ((q.x - 7.4).abs() - 2.4).max(0.) * 0.2 }; let mut d = smax(f - 0.42, q.y - top, 0.35); d = smin(d, rbox(q - v3(7.0, 0.75, -3.4), v3(2.1, 0.75, 1.9), 0.5), 0.6); d = d.max(-q.y + 0.02);
    let rim = 0.; let _ = rim; let k = v3(ANK.x, 11.5, -1.55); let l = q - k; let r = l.x.hypot(l.z); let rb = ((r - 2.62).abs() - 0.10).max((l.y + 0.16 * l.z).abs() - 0.55); d = d.min(rb); let bw = |s: f32| ell(M3::rz(s * 0.45).tmul(q - v3(ANK.x + s * 1.15, 11.6, 1.35)), sp(0.), v3(1.25, 0.72, 0.42)); d = d.min(smin(bw(1.), bw(-1.), 0.25)); d }
pub fn leg_w(p: V3) -> W4 { let o = if p.x > 0. { 17 } else { 21 }; let kn = smooth(KNEE.y + 5., KNEE.y - 5., p.y); let an = smooth(ANK.y + 3.2, ANK.y - 1.2, p.y - 0.25 * (p.z + 1.6).max(0.)) ; let to = smooth(BALL.z - 2.4, BALL.z + 2.0, p.z) * an; w4(&[(o, 1. - kn), (o + 1, kn * (1. - an)), (o + 2, an - to), (o + 3, to)]) }
// ---- 器 ----
/// 銅の丸底の器。中心＝口の面。注ぎ口は前（+z）
pub fn bowl_shape(q: V3, off: f32) -> f32 { let a = q.x.atan2(q.z); let sp_ = (-(a / 0.30).powi(2)).exp(); let k = 1. - 0.085 * sp_ * smooth(-7., 0., q.y); let l = v3(q.x * k, q.y + 0.9 * sp_ * smooth(8., 15., q.z), q.z * k); let r = l.x.hypot(l.z); let t = sat(-l.y / BD); let pr = BR * (1. - t.powf(2.4)).max(0.).powf(0.52); let e = ((r - pr) * 0.62).max(-l.y - BD); let el = ell(l, v3(0., 0., 0.), v3(BR, BD, BR)); let _ = e; el - off }
pub fn bowl(p: V3) -> f32 { let q = p - BOWL; let out = bowl_shape(q, 0.); let inn = bowl_shape(q, -0.42); let a = q.x.atan2(q.z); let sp_ = (-(a / 0.30).powi(2)).exp(); let top = q.y + 0.9 * sp_ * smooth(8., 15., q.z); let mut d = smax(smax(out, -inn, 0.12), top, 0.15); let r = q.x.hypot(q.z); let rr = BR * (1. + 0.093 * sp_); d = smin(d, (r - rr).hypot(top) - 0.46, 0.25); d = smin(d, smax(r - 4.6, (q.y + BD + 0.15).abs() - 0.45, 0.3), 0.6); for s in [-1f32, 1.] { let c = v3(0., -2.6, -s * (BR + 0.7)); if s > 0. { let l = q - c; let t = ((l.x * l.x + (l.z * 1.0).powi(2)).sqrt() - 2.3).hypot(l.y + 0.25 * l.z) - 0.48; d = smin(d, t, 0.6) } } smax(d, -bowl_shape(q, -0.50), 0.10) }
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
    let x = h.x.abs(); let front = h.y - (7.0 - 0.050 * x * x - 0.0016 * x.powi(4) + 0.3 * (-((x - 0.) / 1.2).powi(2)).exp() * -1.0); let side = -(h.z - (3.6 + 0.35 * (h.y - 2.))); // 下の縁：もみあげは耳の前で短く、耳の後ろからうなじへゆるく下がる
    let lo = h.y - mix(-6.2, -1.4, smooth(-6.5, -0.5, h.z)); smin(smax(front, side, 0.8), lo, 0.9) }
impl Hair {
    fn capd(&self, p: V3) -> f32 { match &self.cap { None => 1e3, Some(b) => { let h = b.hx.inv(p); let mut c = b.head.base(h) - 0.30 - 0.85 * smooth(5.0, 9.5, h.y) * smooth(9.0, 6.0, h.z); c = smax(c, -hairline(h), 0.5); c * b.hx.s } } }
    pub fn dist(&self, p: V3) -> f32 { let mut d = self.capd(p); for l in &self.l { if l.c.boxd(p) * 1.0 < d + self.k + 3. { d = smin(d, l.ev(p).0, self.k) } }
        // 分け目：浅い溝を1本通し、左右の房の端をそろえる
        if d < 1.5 && p.y > 151. { let h = self.hx.inv(p); if h.y > 6.5 { let x = h.x - (1.3 - 0.9 * clamp((7.4 - h.z) / 10.9, 0., 1.)); d += 0.17 * (-(x / 0.26).powi(2)).exp() * smooth(-4.6, -3.0, h.z) * smooth(6.5, 7.5, h.y) } } d }
    pub fn pick(&self, p: V3) -> Option<(usize, f32, f32, usize, f32, f32)> { let mut b = f32::MAX; let mut r = None; for (i, l) in self.l.iter().enumerate() { if l.c.boxd(p) < b + 1. { let e = l.ev(p); if e.0 < b { b = e.0; r = Some((i, e.1, e.2, e.3, e.4, e.5)) } } } if self.hx.inv(p).y < 4.2 && self.capd(p) < b - 0.05 { r = Some((self.l.len(), 0., 0., 0, 0., 0.)) } r }
}
impl Field for Hair { fn d(&self, p: V3) -> f32 { self.dist(p) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let u = self.l.iter().map(|q| q.ev(c).0).fold(self.capd(c), f32::min); let l = u + 2.4 * r + 2. * self.k + 0.5; Some(Box::new(Hair { l: self.l.iter().filter(|q| q.c.boxd(c) <= l + 1. && q.ev(c).0 <= l).map(|q| { let mut q = q.clone(); q.sp = q.c.span(c, r); q }).collect(), cap: if self.capd(c) <= l + 1. { self.cap.clone() } else { None }, hx: self.hx, k: self.k })) } }

pub fn hair(b: &Arc<Body>) -> Hair {
    let hx = b.hx; let mut rng = Rng::new(3); let mut l: Vec<Lock> = vec![];
    let on = |h: V3, off: f32| -> V3 { let mut q = h; for _ in 0..12 { let d = b.head.base(q) - off; let e = 0.05; let g = v3(b.head.base(q + v3(e, 0., 0.)) - b.head.base(q - v3(e, 0., 0.)), b.head.base(q + v3(0., e, 0.)) - b.head.base(q - v3(0., e, 0.)), b.head.base(q + v3(0., 0., e)) - b.head.base(q - v3(0., 0., e))).norm(); q -= g * d } hx.p(q) };
    let hc = hx.p(v3(0., 1., -1.5));
    let add = |pts: Vec<V3>, rad: Vec<f32>, w: f32, tk: f32, gr: f32, tw: f32, wave: (f32, f32, f32, f32), rng: &mut Rng, l: &mut Vec<Lock>| { let mut c = catmull(&pts, &rad, 9); let (amp, fr, ph, st) = wave; if amp > 0. { let n = c.p.len(); let base = c.clone(); for i in 0..n { let t = (base.p[(i + 1).min(n - 1)] - base.p[i.max(1) - 1]).norm(); let o = (base.p[i] - v3(hc.x, base.p[i].y.min(hc.y), hc.z - 1.)).norm(); let sd = t.cross(o).norm(); let s = base.s[i] - st; let a = amp * smooth(0., 14., s); c.p[i] += sd * (a * (s * fr + ph).sin()) + o * (a * 0.75 * (s * fr + ph).cos()) } c = Curve::new(c.p, c.r) }
        let nn: Vec<V3> = c.p.iter().map(|q| { let ax = if q.y > hc.y { hc } else { v3(mix(hc.x, 0., smooth(hc.y, 135., q.y)), q.y, mix(hc.z, -2., smooth(hc.y, 135., q.y))) }; (*q - ax).norm() }).collect(); let m = c.p.len() - 1; l.push(Lock { c: Arc::new(c), n: Arc::new(nn), w, tk, gr, id: rng.f(), tw, sp: (0, m as u16) }) };
    let part = |t: f32| v3(1.1 - 0.9 * t, mix(7.7, 11.6, smooth(0., 0.6, t)), mix(7.4, -3.5, t));
    // (1) 分け目から左右へ流れ、耳の後ろを通って背中へ
    for sd in [1f32, -1.] { let n = 8; for i in 0..n { let t = (i as f32 + 0.15) / n as f32; let a = part(t); let a = v3(a.x + sd * 0.12, a.y, a.z); let q1 = v3(sd * mix(4.6, 4.9, t), mix(6.9, 9.8, t), mix(5.2, -6.0, t)); let q2 = v3(sd * mix(7.0, 7.4, t), mix(3.6, 5.6, t), mix(2.2, -5.2, t)); let q3 = v3(sd * mix(7.0, 6.2, t), mix(0.4, 1.6, t), mix(-3.0, -7.2, t)); let q4 = v3(sd * mix(5.6, 3.2, t), mix(-3.0, -2.4, t), mix(-7.4, -8.8, t));
        let o = 0.62 + 0.25 * (i % 2) as f32; let mut p = vec![on(a, 0.25 + 0.55 * smooth(0.0, 0.25, t)), on(q1, o + 0.35), on(q2, o + 0.40), on(q3, o + 0.45), on(q4, o + 0.7)];
        let e = p[4]; let xx = sd * mix(10.5, 2.4, t) + rng.r(-0.8, 0.8); let bk = -10.8 - rng.r(0., 2.4); p.push(v3(mix(e.x, xx, 0.5), 137., bk + 0.6)); p.push(v3(xx, 126.5, bk)); p.push(v3(xx * 1.08, 114., bk - 0.4)); p.push(v3(xx * 0.98 + rng.r(-1., 1.), 100. + rng.r(-4., 7.), bk + 1.));
        let r = vec![0.55 + 0.45 * smooth(0.0, 0.25, t), 1.5, 1.8, 1.8, 1.9, 2.05, 2.1, 1.7, 0.30]; add(p, r, 1.15, 0.62, 0.085, 0.02, (1.7, 0.27, rng.r(-0.6, 0.6) + if sd > 0. { 0. } else { 1.5 }, 26.), &mut rng, &mut l); } }
    // (2) 後頭部から背中
    for i in 0..9 { let u = i as f32 / 8. * 2. - 1.; let a = v3(u * 1.3 + 0.4, 11.4, -3.2 - 0.8 * (1. - u * u)); let q1 = v3(u * 5.6, 7.6, -8.6 + 2.4 * u * u); let q2 = v3(u * 6.2, 1.5, -10.0 + 3. * u * u); let q3 = v3(u * 5.6, -4.0, -9.0 + 2.5 * u * u);
        let qh = v3(u * 3.7 + 0.1, 10.4, -6.4 + 1.2 * u * u); let mut p = vec![on(a, 0.55), on(qh, 0.95), on(q1, 1.05), on(q2, 1.1), on(q3, 1.4)]; let xx = u * 9.8; let bk = -12.6 + 1.5 * u * u; p.push(v3(xx * 0.85, 135., bk)); p.push(v3(xx, 123., bk - 1.0)); p.push(v3(xx * 1.02, 110., bk - 0.8)); p.push(v3(xx * 0.88 + rng.r(-1.2, 1.2), 95. + rng.r(-4., 6.), bk + 1.)); add(p, vec![0.6, 1.35, 1.95, 2.1, 2.2, 2.4, 2.5, 2.1, 0.30], 1.2, 0.66, 0.095, 0.02, (1.9, 0.26, rng.r(-0.5, 0.5), 24.), &mut rng, &mut l); }
    // (3) 前髪：分け目から額の横を通り、頬の横でゆるく波打って鎖骨の前へ
    for sd in [1f32, -1.] { for i in 0..4 { let t = i as f32 / 3.; let a = v3(1.05 + sd * 0.35, 7.9 + 0.5 * t, 7.6 - 1.0 * t); let p = vec![on(a, 0.35), on(v3(sd * (3.3 + 0.2 * t) + 0.25, 6.9 + 0.7 * t, 7.0 - 0.9 * t), 0.80 + 0.15 * t), on(v3(sd * 6.2, 3.6 + 0.8 * t, 4.9 - 0.9 * t), 1.05 + 0.15 * t), hx.p(v3(sd * (7.55 + 0.25 * t), -0.8, 3.7 - 1.0 * t)), hx.p(v3(sd * (7.55 + 0.3 * t), -5.0, 3.3 - 1.0 * t)), hx.p(v3(sd * (7.2 + 0.5 * t), -9.4 - 0.5 * t, 3.3 - 0.8 * t)), v3(sd * (9.3 + 0.42 * t), 132.5, 5.2 - 0.62 * t), v3(sd * (8.9 + 0.22 * t), 125.5 - 0.3 * t, 7.7 - 0.36 * t), v3(sd * (7.9 + 0.03 * t), 120.6 + 0.5 * t, 8.9 - 0.06 * t)]; add(p, vec![0.35, 0.80, 0.95, 0.92, 0.90, 0.90, 0.88, 0.62, 0.12], 1.15, 0.72, 0.07, 0.06, (0.85, 0.36, 0.2 + 0.14 * t, 11.), &mut rng, &mut l); } }
    // 分け目をまたいで本人の右へ流れる前髪
    for i in 0..3 { let t = i as f32 / 2.; let p = vec![on(v3(2.1 - 0.5 * t, 9.0 + 0.9 * t, 6.6 - 0.9 * t), 0.45), on(v3(-0.4 - 0.2 * t, 7.6 + 0.9 * t, 7.8 - 0.8 * t), 0.82 + 0.1 * t), on(v3(-3.8, 6.1 + 0.8 * t, 6.4 - 0.8 * t), 1.05 + 0.1 * t), on(v3(-6.4, 2.9 + 0.7 * t, 4.6 - 0.7 * t), 1.30 + 0.1 * t), hx.p(v3(-7.9 - 0.15 * t, -1.2, 3.5 - 0.8 * t)), hx.p(v3(-7.8 - 0.2 * t, -5.6 - 0.5 * t, 3.2 - 0.8 * t)), hx.p(v3(-7.9 - 0.1 * t, -9.2 - 0.6 * t, 3.3 - 0.4 * t))]; add(p, vec![0.25, 0.66, 0.80, 0.80, 0.70, 0.55, 0.12], 1.25, 0.62, 0.06, 0.05, (0.6, 0.38, 0.3 + 0.2 * t, 12.), &mut rng, &mut l); }
    Hair { l, cap: Some(b.clone()), hx, k: 0.60 }
}
pub fn hair_w(p: V3) -> W4 { let front = smooth(-3.0, 0.5, p.z) * smooth(152., 147., p.y); let b = 1. - front; let mut v: Vec<(u8, f32)> = vec![]; let hd = smooth(136., 147., p.y); if hd > 0. { v.push((4, hd)) } let r = 1. - hd;
    if b * r > 0. { let u = clamp(1. - p.x / 6.4, 0., 2.); let c0 = u.floor().min(1.); let f = u - c0; let f = f * f * (3. - 2. * f); let (k, g) = if p.y > 120. { (0, smooth(133., 121., p.y)) } else { (1, smooth(119., 107., p.y)) }; for (c, w) in [(c0, 1. - f), (c0 + 1., f)] { let o = (B_HB + c as usize * 3 + k) as u8; v.push((o, b * r * w * (1. - g))); v.push((o + 1, b * r * w * g)) } }
    if front * r > 0. { let o = (B_HF + if p.x > 0. { 0 } else { 2 }) as u8; let g = smooth(136., 126., p.y); v.push((o, front * r * (1. - g))); v.push((o + 1, front * r * g)) } w4(&v) }
/// 髪の属性。metal/sheen には房の断面の座標（毛筋を画素で描くための目印）、sss には房の番号を入れる
pub fn hair_attr(h: &Hair, p: V3) -> Attr { let i = h.pick(p).map_or(0, |x| x.0); hair_attr_of(h, p, i) }
/// 決めた房 i の座標で測った属性。毛筋の座標（u,v）だけが房ごとに切り替わり、色と毛の向きは近い房どうしで溶け合う
pub fn hair_attr_of(h: &Hair, p: V3, i: usize) -> Attr {
    let (root, mid, tip) = (oklch(0.56, 0.078, 66.), oklch(0.65, 0.088, 73.), oklch(0.76, 0.088, 82.));
    // 下地（耳のまわり）：耳の前から後ろ上へとかした毛流れ。毛筋は画素側で位置から描く（番号 1 が目印）
    if i >= h.l.len() { let g = h.hx.inv(p); let c = cmix(root, mid, 0.30 + 0.25 * smooth(-4., 3., g.y)); return at(c, 0.46).tan(v3(0., 0.36, -1.).norm()).metal(0.5).sheen(0.5).sss(1.).det(3).w(1., 0.) }
    let l = &h.l[i]; let (d0, _, _, _, u, vv) = l.ev(p); let (mut col, mut tan, mut ws) = (sp(0.), sp(0.), 0f32);
    for (k, q) in h.l.iter().enumerate() {
        if k != i && q.c.boxd(p) > d0 + 1.2 { continue }
        let (d, s, _, sg, _, _) = q.ev(p); let w = if k == i { 1. } else { (-(d - d0).max(-0.3) / 0.22).exp() }; if w < 0.01 { continue }
        let m = q.c.p.len() - 1; let tn = |k: usize| (q.c.p[(k + 1).min(m)] - q.c.p[k.max(1) - 1]).norm(); let t = (tn(sg) + tn(sg + 1)).norm();
        let c = cmix(cmix(root, mid, smooth(0.0, 0.25, s)), tip, smooth(0.40, 1.0, s)); let c = cmix(c, if q.id > 0.5 { oklch(0.76, 0.100, 80.) } else { oklch(0.47, 0.085, 54.) }, 0.22 * (q.id - 0.5).abs() * 2.);
        col += c * w; tan += t * w; ws += w }
    at(col / ws, 0.42).tan(tan.norm()).metal(0.5 + 0.38 * clamp(u, -1.3, 1.3)).sheen(0.5 + 0.38 * clamp(vv, -1.3, 1.3)).sss(l.id * 0.96).det(3).w(1., 0.) }
pub struct ArcF<T: Field>(pub Arc<T>); impl<T: Field> Field for ArcF<T> { fn d(&self, p: V3) -> f32 { self.0.d(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { self.0.cull(c, r) } }

pub fn parts(b: &Arc<Body>) -> Vec<Part> {
    use super::{cafe::*, kit::*}; let mut v = vec![]; let (b1, b2, b3) = (b.clone(), b.clone(), b.clone()); let hx = b.hx; let h = &b.head; let g = at(gold(), 0.20).metal(1.); let ruby = |r: f32| at(oklch(0.60, 0.17, 14.), r).sss(0.6).det(13); let pearl = at(oklch(0.90, 0.030, 60.), 0.16).sss(0.5).det(13);
    v.push(Part::new("princess", "skin", Arc::new(Fun(move |p| b1.skin(p))), v3(-28., 96., -14.), v3(28., 167., 48.), 0.150, Box::new(move |p, _| b2.attr(p))).lip(3.0).ne(0.035).err(0.010).weights(0.22, 0.45).skin(move |p| b3.weights(p)));
    for s in [-1f32, 1.] { let r = M3::ry((s * 1.5).to_radians()); let xf = hx.mm(&Xf { r, s: ES, t: v3(EYE.x * s, EYE.y, EYE.z) }); let bn = if s > 0. { B_EYE } else { B_EYE + 1 } as u8; v.push(Part::new("princess", if s < 0. { "eye_r" } else { "eye_l" }, Arc::new(Fun(eyeball)), v3(-2.1, -2.1, 0.0), sp(2.1), 0.075, Box::new(eye_attr)).err(0.006).xf(xf).skin(move |_| w4(&[(bn, 1.)])));
        let ex = hx.mm(&Xf { r: M3::ry((EYAW * s).to_radians()), s: ES, t: v3(EYE.x * s, EYE.y, EYE.z) }); let mut cs: Vec<Arc<Curve>> = lashes().into_iter().map(Arc::new).collect(); cs.push(Arc::new(liner())); let hf = Hairs { c: cs, k: 0.03 }; v.push(Part::new("princess", if s < 0. { "lash_r" } else { "lash_l" }, Arc::new(Fun(move |p: V3| hf.d(v3(p.x * s, p.y, p.z)))), v3(-2.8, -2., -0.2), v3(2.8, 2.6, 3.4), 0.024, Box::new(|p, _| at(oklch(0.24, 0.045, 42.), 0.5).w(1., if p.y > 0.1 { 1. } else { 0. }))).err(0.006).smooth(1).isle(0.16).xf(ex).skin(|_| w4(&[(4, 1.)])));
        let b4 = b.clone(); let bs: Vec<Arc<Curve>> = brows(&|p| b4.head.skin(p)).into_iter().map(Arc::new).collect(); let bf = Arc::new(Hairs { c: bs, k: 0.05 }); v.push(Part::new("princess", if s < 0. { "brow_r" } else { "brow_l" }, Arc::new(Fun(move |p: V3| bf.d(v3(p.x * s, p.y, p.z)))), if s > 0. { v3(0.8, 1.2, 4.) } else { v3(-6.4, 1.2, 4.) }, if s > 0. { v3(6.4, 5.0, 9.5) } else { v3(-0.8, 5.0, 9.5) }, 0.034, Box::new(|p, _| at(cmix(oklch(0.62, 0.074, 58.), oklch(0.46, 0.072, 58.), brow_ink(p.x.abs(), p.y)), 0.7))).err(0.007).smooth(1).xf(hx).skin(|_| w4(&[(4, 1.)]))); }
    let cr = oklch(0.925, 0.032, 82.); let satin = oklch(0.500, 0.082, 50.); let dk = oklch(0.305, 0.055, 42.);
    v.push(Part::new("princess", "legs", Arc::new(Fun(legs)), v3(-13., 0., -7.), v3(13., 58., 15.), 0.32, Box::new(|_, _| at(oklch(0.915, 0.022, 62.), 0.55).sheen(0.5).det(4))).err(0.03).skin(leg_w));
    v.push(Part::new("princess", "shoes", Arc::new(Fun(shoes)), v3(-13., 0., -7.5), v3(13., 13.5, 15.), 0.15, Box::new(|p, _| if p.y < 1.55 && p.z < -1.2 { at(oklch(0.42, 0.07, 45.), 0.4) } else { at(oklch(0.56, 0.155, 14.), 0.30).sheen(0.5).det(4) })).err(0.014).skin(leg_w));
    let d1 = Dress::new(b.clone()); let d2 = Arc::new(Dress::new(b.clone())); v.push(Part::new("princess", "skirt", Arc::new(DUnder(d1)), v3(-40., 18., -40.), v3(40., 85., 40.), 0.52, Box::new(move |p, _| { let s = d2.sk.d(p); let w = smooth(-0.55, -1.0, s); let (_, c) = skirt_r(p.y); let a = (p.x - c.x).atan2(p.z - c.z); let e = smooth(5.5, 1.0, p.y - hem(a)); at(cmix(cmix(cmix(satin, oklch(0.56, 0.086, 53.), smooth(40., 75., p.y)), oklch(0.36, 0.064, 44.), e), cr, w), mix(mix(0.40, 0.17, e), 0.7, w)).sheen(1. - e).det(if e > 0.6 && w < 0.5 { 5 } else { 4 }).tan(v3(0., -1., 0.)) })).lip(3.0).err(0.055).weights(0.2, 0.4).one().skin(dress_w));
    v.push(Part::new("princess", "glaze", Arc::new(DGlaze(Dress::new(b.clone()))), v3(-36., 38., -36.), v3(36., 129., 32.), 0.42, Box::new(move |_, _| at(dk, 0.17).det(5))).lip(9.0).err(0.040).one().skin(dress_w));
    { let (b5, b6) = (b.clone(), b.clone()); let ax = (b.el - SH).norm(); v.push(Part::new("princess", "sleeves", Arc::new(Fun(move |p| sleeve(&b5, p))), v3(-26., 112., -13.), v3(26., 138., 14.), 0.36, Box::new(move |p, _| { let q = v3(p.x.abs(), p.y, p.z); let t = (q - SH).dot(ax) - 3.6; if t > 4.25 { at(cr, 0.45).sss(0.6) } else { at(oklch(0.50, 0.082, 50.), 0.40).sheen(1.).det(4).tan(ax) } })).err(0.035).skin(move |p| sleeve_w(&b6, p))); }
    let d0 = Dress::new(b.clone()); let np = Arc::new(neck_path(&d0)); let n2 = np.clone(); v.push(Part::new("princess", "cream", Arc::new(Fun(move |p| piping(&n2, 32., 1.35, p))), v3(-20., 114., -14.), v3(20., 131., 16.), 0.16, Box::new(move |_, _| at(cr, 0.42).sss(0.7))).lip(1.8).err(0.018).skin(|_| w4(&[(2, 1.)])));
    let hh = Arc::new(hair(b)); let h2 = hh.clone(); v.push(Part::new("princess", "hair", Arc::new(ArcF(hh.clone())), v3(-24., 84., -26.), v3(26., 169., 20.), 0.190, Box::new(move |p, _| hair_attr(&h2, p))).seam({ let (a, b) = (hh.clone(), hh.clone()); Seam { id: Box::new(move |p| a.pick(p).map_or(0, |x| x.0 as u32)), at: Box::new(move |p, _, k| hair_attr_of(&b, p, k as usize)), own: None } }).lip(1.7).ne(0.05).err(0.022).one().weights(0.16, 0.3).skin(hair_w));
    // ティアラ（頭の座標）
    let on = |a: f32, y: f32, off: f32| -> V3 { let d = v3(a.sin(), 0., a.cos()); let mut t = 12.; for _ in 0..60 { let e = h.base(v3(d.x * t, y, d.z * t - 0.5)) - off; t -= e * 0.8; if e.abs() < 0.003 { break } } v3(d.x * t, y, d.z * t - 0.5) };
    let lean = v3(0., 1.0, 0.10).norm(); let mut i = Items::default(); let bandy = |a: f32| 8.35 + 0.9 * a.abs().powf(1.5); let amax = 1.22; let band: Vec<V3> = (0..=30).map(|k| { let a = (k as f32 / 30. * 2. - 1.) * amax; on(a, bandy(a), 1.42) }).collect(); i.curve(Curve::new(band.clone(), vec![0.15; 31]), g); let band2: Vec<V3> = band.iter().map(|p| *p + lean * 0.62).collect(); i.curve(Curve::new(band2, vec![0.085; 31]), g);
    for k in 0..23 { let a = (k as f32 / 22. * 2. - 1.) * amax * 0.97; let p = on(a, bandy(a), 1.52) + lean * 0.31; i.add(p - sp(0.22), p + sp(0.22), move |q| sphere(q, p, 0.185), move |_| pearl); }
    let motif = |i: &mut Items, a: f32, s: f32| { let c = on(a, bandy(a), 1.42) + lean * 0.7; let out = v3(a.sin(), 0., a.cos()); let sd = lean.cross(out).norm(); let mut pts = vec![]; for k in 0..=52 { let t = k as f32 / 52. * 2. * PI + PI; let x = 16. * t.sin().powi(3) / 17.; let y = (13. * t.cos() - 5. * (2. * t).cos() - 2. * (3. * t).cos() - (4. * t).cos()) / 17.; pts.push(c + sd * (x * s * 0.82) + lean * ((y + 1.0) * s * 0.92)) } i.curve(Curve::new(pts, vec![0.075 + 0.02 * s; 53]), g); let hc = c + lean * (s * 1.02); let m = M3 { x: sd, y: lean, z: out }; i.add(hc - sp(s), hc + sp(s), move |q| { let l = m.tmul(q - hc) / (s * 0.50); let x = sabs(l.x, 0.03); let y = l.y + 0.15; let e = smin(((x - 0.42).powi(2) + (y - 0.42).powi(2)).sqrt() - 0.50, { let u = (x + y * 0.62 + 0.42) / 1.177; let _ = u; ((x * 0.85 + (-y) * 0.55 - 0.42).max(-y - 1.05)).max(y - 0.45) }, 0.12); (smax(e, l.z.abs() - 0.42, 0.45)) * s * 0.42 }, move |_| ruby(0.10)); let tp = c + lean * (s * 1.72); i.add(tp - sp(0.3), tp + sp(0.3), move |q| sphere(q, tp, 0.13 + 0.06 * s), move |_| pearl); };
    motif(&mut i, 0., 1.55); for s in [-1f32, 1.] { motif(&mut i, s * 0.42, 1.12); motif(&mut i, s * 0.78, 0.80); let c = |a: f32, u: f32| on(a, bandy(a), 1.42) + lean * u; i.curve(catmull(&[c(s * 0.13, 0.62), c(s * 0.20, 1.6), c(s * 0.27, 1.75), c(s * 0.30, 0.7)], &[0.07; 4], 6), g); i.curve(catmull(&[c(s * 0.55, 0.6), c(s * 0.60, 1.15), c(s * 0.64, 1.15), c(s * 0.67, 0.6)], &[0.06; 4], 6), g); i.curve(catmull(&[c(s * 0.90, 0.6), c(s * 0.98, 0.95), c(s * 1.10, 0.70), c(s * 1.20, 0.2)], &[0.06; 4], 6), g); }
    // 耳飾り
    for s in [-1f32, 1.] { let lobe = v3(6.95, -0.9, -0.9) + M3::euler(62., 0., -8.).mul(v3(0.35, -2.75, 0.34)); let e = v3(s * lobe.x, lobe.y, lobe.z); /* 耳たぶの表から吊る */ i.add(e - sp(0.3), e + sp(0.3), move |p| sphere(p, e, 0.20), move |_| g); let c = e + v3(0., -0.95, 0.05); i.curve(Curve::new(vec![e, c + v3(0., 0.4, 0.)], vec![0.045; 2]), g); i.add(c - sp(0.7), c + sp(0.7), move |p| { let q = p - c; let t = sat((0.55 - q.y) / 1.05); ((q.x * q.x + q.z * q.z).sqrt() - 0.36 * (t * PI * 0.80).sin().max(0.) * 1.0) .max(q.y - 0.55).max(-0.55 - q.y) * 0.8 }, move |_| ruby(0.08)); }
    v.push(i.part("princess", "tiara", 0.058).err(0.009).xf(hx).skin(|_| w4(&[(4, 1.)])));
    // 首飾りと胸元の飾り（体の座標）
    let mut i = Items::default(); let bb = b.clone(); let np: Vec<V3> = (0..=56).map(|k| { let a = k as f32 / 56. * 2. * PI; let mut p = v3(7.4 * a.sin(), 134.4 - 6.4 * a.cos() + 1.2 * (1. - a.cos()) * a.sin().abs(), -2.2 + 9.2 * a.cos()); for _ in 0..40 { let f = |q: V3| bb.upper(q) - 0.12; let e = f(p); if e.abs() < 0.003 { break } let h = 0.05; let g = v3(f(p + v3(h, 0., 0.)) - f(p - v3(h, 0., 0.)), f(p + v3(0., h, 0.)) - f(p - v3(0., h, 0.)), f(p + v3(0., 0., h)) - f(p - v3(0., 0., h))) / (2. * h); let l = g.len2().max(0.05); p = p - g * (e * 0.8 / l); } p }).collect(); let nc = Curve::new(np, vec![0.09; 57]); let c0 = nc.at(0.).0; let nn = nc.clone(); i.add(nc.lo, nc.hi, move |p| { let (d, _, s, _, _) = nn.near(p); d - 0.075 - 0.045 * (s * 9.).sin().abs() }, move |_| g);
    let c = c0 + v3(0., -0.86, 0.34); i.add(c - sp(1.4), c + sp(1.4), move |p| { let l = (p - c) / 1.0; let x = sabs(l.x, 0.05); let e = ((x - 0.40).powi(2) + (l.y - 0.30).powi(2)).sqrt() - 0.47; let w = (x * 0.80 - l.y * 0.60 - 0.50).max(l.y - 0.35); smax(smin(e, w.max(-l.y - 1.0), 0.15), l.z.abs() - 0.34, 0.42) * 0.70 }, move |_| ruby(0.08)); let bw = b.clone(); v.push(i.part("princess", "necklace", 0.050).err(0.008).skin(move |p| bw.weights(p)));
    // 胸元のクリームと苺
    let mut i = Items::default(); let d0 = Dress::new(b.clone()); let np = neck_path(&d0); let c = np.at(0.985).0 + v3(0., -0.6, 0.6); let f = M3::look(v3(0., 0.28, 1.), v3(0., 1., 0.)); let fz = M3 { x: f.x, y: f.z, z: -f.y }; for (dx, dy, s) in [(-2.3f32, 0.3f32, 1.0f32), (2.3, 0.3, 1.0), (0., -1.9, 0.85)] { let q = c + v3(dx, dy, -0.35 * dx.abs() * 0.3); i.add(q - sp(3.), q + sp(3.), move |p| swirl(fz.tmul(p - q), 1.55 * s, 1.9 * s, 2.4), |_| at(cream(), 0.42).sss(0.7)); } i.put(&berry(1.0), Xf { r: M3::euler(12., 62., 8.), s: 86., t: c + v3(0., 0.5, 1.5) }); v.push(i.part("princess", "brooch", 0.080).err(0.010).skin(|_| w4(&[(2, 1.)]))); 
    v.push(Part::new("bowl", "bowl", Arc::new(Fun(bowl)), BOWL - v3(17., 12., 19.), BOWL + v3(17., 1.2, 18.), 0.24, Box::new(|p, _| { let q = p - BOWL; let inn = bowl_shape(q, -0.2) < 0. && q.y < -0.35; if inn { at(oklch(0.87, 0.042, 178.), 0.22).det(18) } else { at(oklch(0.76, 0.105, 68.), 0.27).metal(0.9) } })).err(0.020).xf(Xf { r: M3::I, s: 1., t: -BOWL })); v }
/// 骨の JSON（m）
pub fn rig_json(b: &Body) -> String { let bs = bones(b); let c = |v: V3| format!("[{:.5},{:.5},{:.5}]", v.x * 0.01, v.y * 0.01, v.z * 0.01); let hx = b.hx; let gl = M3::ry(EYAW.to_radians()); let gr = M3::ry(-EYAW.to_radians()); let d = |v: V3| format!("[{:.5},{:.5},{:.5}]", v.x, v.y, v.z);
    let ribs: Vec<String> = (0..NR).map(|j| format!("[{}]", RIBY.iter().map(|y| c(rib(j, *y))).collect::<Vec<_>>().join(","))).collect(); let hbs: Vec<String> = (0..3).map(|k| format!("[{}]", HBY.iter().map(|y| c(hb(k, *y))).collect::<Vec<_>>().join(","))).collect(); let hfs: Vec<String> = (0..2).map(|k| format!("[{}]", HFY.iter().map(|y| c(hf(k, *y))).collect::<Vec<_>>().join(","))).collect();
    format!("{{\"bones\":[{}],\"ribs\":[{}],\"hairB\":[{}],\"hairF\":[{}],\"bowl\":{},\"bowlR\":{},\"bowlD\":{},\"elbow\":{},\"wrist\":{},\"hy\":{},\"hz\":{},\"head\":{},\"eyeL\":{},\"eyeR\":{},\"lidL\":{},\"lidR\":{},\"er\":{},\"ir\":{}}}", bs.iter().map(|b| format!("{{\"n\":\"{}\",\"p\":{},\"o\":{}}}", b.name, b.parent, c(b.p))).collect::<Vec<_>>().join(","), ribs.join(","), hbs.join(","), hfs.join(","), c(BOWL), BR * 0.01, BD * 0.01, c(b.el), c(b.wr), d(b.hl.xf.r.y), d(b.hl.xf.r.z), c(hx.t), c(hx.p(EYE)), c(hx.p(v3(-EYE.x, EYE.y, EYE.z))), d(gl.x), d(gr.x), ER * ES * hx.s * 0.01, IR * ES * hx.s * 0.01) }
