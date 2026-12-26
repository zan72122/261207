//! 符号付き距離関数と、滑らかな合成（ブレンド）演算
use crate::vec::*;
use std::sync::Arc;
/// 陰関数の「場」。cull は、球(c,r)の中だけで正しい軽い場を返す（近くの部品だけ残す）
pub trait Field: Send + Sync {
    fn d(&self, p: V3) -> f32;
    fn cull(&self, _c: V3, _r: f32) -> Option<Box<dyn Field>> { None }
}
pub struct Fun<F: Fn(V3) -> f32 + Send + Sync>(pub F);
impl<F: Fn(V3) -> f32 + Send + Sync> Field for Fun<F> { #[inline] fn d(&self, p: V3) -> f32 { (self.0)(p) } }
impl Field for Arc<dyn Field> { fn d(&self, p: V3) -> f32 { (**self).d(p) } fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { (**self).cull(c, r) } }

// ---- 合成 ----
/// C2連続の smooth-min。|a-b|>=k で厳密に min に一致（＝遠い部品を安全に捨てられる）
#[inline(always)] pub fn smin(a: f32, b: f32, k: f32) -> f32 { if k <= 0. || cfg!(feature = "hardmin") { return a.min(b) } let h = (k - (a - b).abs()).max(0.) / k; a.min(b) - h * h * h * k * (1. / 6.) }
#[inline(always)] pub fn smax(a: f32, b: f32, k: f32) -> f32 { -smin(-a, -b, k) }
/// a から b を滑らかに彫る
#[inline(always)] pub fn ssub(a: f32, b: f32, k: f32) -> f32 { smax(a, -b, k) }
/// smooth-min の混合重み（b側 0..1）。色・材質・関節の重みを同じ式で溶かす
#[inline(always)] pub fn sw(a: f32, b: f32, k: f32) -> f32 { let t = sat(0.5 + 0.5 * (a - b) / k.max(1e-9)); t * t * (3. - 2. * t) }
/// |x| を中央で丸めた左右対称
#[inline(always)] pub fn sabs(x: f32, e: f32) -> f32 { (x * x + e * e).sqrt() }

// ---- 基本形 ----
#[inline(always)] pub fn sphere(p: V3, c: V3, r: f32) -> f32 { (p - c).len() - r }
#[inline(always)] pub fn ell(p: V3, c: V3, r: V3) -> f32 { let q = p - c; let k0 = (q / r).len(); let k1 = (q / (r * r)).len(); if k1 < 1e-9 { return -r.x.min(r.y).min(r.z) } k0 * (k0 - 1.) / k1 }
#[inline(always)] pub fn ellr(p: V3, c: V3, r: V3, m: &M3) -> f32 { ell(m.tmul(p - c), v3(0., 0., 0.), r) }
#[inline(always)] pub fn seg(p: V3, a: V3, b: V3) -> (f32, f32) { let pa = p - a; let ba = b - a; let h = sat(pa.dot(ba) / ba.len2().max(1e-12)); ((pa - ba * h).len(), h) }
#[inline(always)] pub fn capsule(p: V3, a: V3, b: V3, r: f32) -> f32 { seg(p, a, b).0 - r }
/// 太さが変わる棒（円錐台＋半球の近似。勾配は 1 をわずかに超えるだけ）
#[inline(always)] pub fn cone(p: V3, a: V3, b: V3, ra: f32, rb: f32) -> f32 { let (d, h) = seg(p, a, b); d - mix(ra, rb, h) }
#[inline(always)] pub fn rbox(p: V3, b: V3, r: f32) -> f32 { let q = p.abs() - b + sp(r); q.max(sp(0.)).len() + q.maxc().min(0.) - r }
#[inline(always)] pub fn torus(p: V3, r: f32, t: f32) -> f32 { let q = ((p.x * p.x + p.z * p.z).sqrt() - r, p.y); (q.0 * q.0 + q.1 * q.1).sqrt() - t }
/// 縦の円柱（y中心0、半高hh、半径r、角の丸みrd）
#[inline(always)] pub fn cyl(p: V3, r: f32, hh: f32, rd: f32) -> f32 { let d = ((p.x * p.x + p.z * p.z).sqrt() - r + rd, p.y.abs() - hh + rd); let o = (d.0.max(0.) * d.0.max(0.) + d.1.max(0.) * d.1.max(0.)).sqrt(); o + d.0.max(d.1).min(0.) - rd }
/// 2D 丸箱
#[inline(always)] pub fn box2(x: f32, y: f32, bx: f32, by: f32, r: f32) -> f32 { let q = (x.abs() - bx + r, y.abs() - by + r); (q.0.max(0.).powi(2) + q.1.max(0.).powi(2)).sqrt() + q.0.max(q.1).min(0.) - r }
/// 2D 断面 d2 を厚み方向 w に押し出す
#[inline(always)] pub fn extrude(d2: f32, w: f32, h: f32, r: f32) -> f32 { let q = (d2 + r, w.abs() - h + r); (q.0.max(0.).powi(2) + q.1.max(0.).powi(2)).sqrt() + q.0.max(q.1).min(0.) - r }

/// 折れ線の外形（回転体用）。pts=(半径,高さ) の閉多角形の 2D 符号付き距離
pub fn poly2(p: (f32, f32), v: &[(f32, f32)]) -> f32 {
    let n = v.len(); let mut d = f32::MAX; let mut s = 1.0; let mut j = n - 1;
    for i in 0..n {
        let e = (v[j].0 - v[i].0, v[j].1 - v[i].1); let w = (p.0 - v[i].0, p.1 - v[i].1);
        let t = sat((w.0 * e.0 + w.1 * e.1) / (e.0 * e.0 + e.1 * e.1).max(1e-12)); let b = (w.0 - e.0 * t, w.1 - e.1 * t);
        d = d.min(b.0 * b.0 + b.1 * b.1);
        let c = [p.1 >= v[i].1, p.1 < v[j].1, e.0 * w.1 > e.1 * w.0];
        if (c[0] && c[1] && c[2]) || (!c[0] && !c[1] && !c[2]) { s = -s } j = i;
    } s * d.sqrt()
}

/// なめらかな曲線（Catmull-Rom を細分した折れ線）に太さ・横幅・ねじれを持たせた管
#[derive(Clone, Debug)]
pub struct Curve { pub p: Vec<V3>, pub r: Vec<f32>, pub s: Vec<f32>, pub len: f32, pub lo: V3, pub hi: V3, pub rmax: f32 }
pub fn catmull(p: &[V3], r: &[f32], sub: usize) -> Curve {
    let n = p.len(); let mut q = vec![]; let mut rr = vec![];
    for i in 0..n - 1 {
        let g = |k: isize| -> V3 { if k < 0 { p[0] * 2. - p[1] } else if k as usize >= n { p[n - 1] * 2. - p[n - 2] } else { p[k as usize] } };
        let gr = |k: isize| r[(k.max(0) as usize).min(n - 1)];
        let i_ = i as isize; let (a, b, c, d) = (g(i_ - 1), g(i_), g(i_ + 1), g(i_ + 2)); let (ra, rb, rc, rd) = (gr(i_ - 1), gr(i_), gr(i_ + 1), gr(i_ + 2));
        for s in 0..sub { let t = s as f32 / sub as f32; let (t2, t3) = (t * t, t * t * t);
            q.push((b * 2. + (c - a) * t + (a * 2. - b * 5. + c * 4. - d) * t2 + (b * 3. - a - c * 3. + d) * t3) * 0.5);
            rr.push((0.5 * (2. * rb + (rc - ra) * t + (2. * ra - 5. * rb + 4. * rc - rd) * t2 + (3. * rb - ra - 3. * rc + rd) * t3)).max(0.0)); }
    }
    q.push(p[n - 1]); rr.push(r[n - 1]); Curve::new(q, rr)
}
impl Curve {
    pub fn new(p: Vec<V3>, r: Vec<f32>) -> Curve {
        let mut s = vec![0.]; for i in 1..p.len() { let l = s[i - 1] + (p[i] - p[i - 1]).len(); s.push(l) }
        let rmax = r.iter().cloned().fold(0., f32::max); let (mut lo, mut hi) = (sp(f32::MAX), sp(f32::MIN)); for (q, rr) in p.iter().zip(&r) { lo = lo.min(*q - *rr); hi = hi.max(*q + *rr) }
        let len = *s.last().unwrap(); Curve { p, r, s, len, lo, hi, rmax }
    }
    /// 一番近い点：(中心線までの距離, 太さ, 弧長, 区間番号, 区間内 t)
    /// 球(c,r)の中から見て一番近くなりうる区間の範囲
    pub fn span(&self, c: V3, r: f32) -> (u16, u16) { let v: Vec<f32> = (0..self.p.len() - 1).map(|i| cone(c, self.p[i], self.p[i + 1], self.r[i], self.r[i + 1])).collect(); let m = v.iter().cloned().fold(f32::MAX, f32::min); let l = m + 2.3 * r + 0.25 * self.rmax; let a = v.iter().position(|x| *x <= l).unwrap(); let b = v.iter().rposition(|x| *x <= l).unwrap(); (a as u16, b as u16 + 1) }
    #[inline] pub fn near(&self, p: V3) -> (f32, f32, f32, usize, f32) { self.near_in(p, 0, self.p.len() - 1) }
    #[inline] pub fn d_in(&self, p: V3, a: usize, z: usize) -> f32 { let mut b = f32::MAX; for i in a..z { b = b.min(cone(p, self.p[i], self.p[i + 1], self.r[i], self.r[i + 1])) } b }
    #[inline] pub fn near_in(&self, p: V3, a: usize, z: usize) -> (f32, f32, f32, usize, f32) {
        let mut best = (f32::MAX, 0., 0., 0, 0.); let mut bv = f32::MAX;
        for i in a..z { let (d, h) = seg(p, self.p[i], self.p[i + 1]); let r = mix(self.r[i], self.r[i + 1], h); if d - r < bv { bv = d - r; best = (d, r, mix(self.s[i], self.s[i + 1], h), i, h) } } best
    }
    #[inline] pub fn d(&self, p: V3) -> f32 { let mut b = f32::MAX; for i in 0..self.p.len() - 1 { b = b.min(cone(p, self.p[i], self.p[i + 1], self.r[i], self.r[i + 1])) } b }
    pub fn at(&self, t: f32) -> (V3, V3, f32) { let l = sat(t) * self.len; let mut i = 0; while i + 2 < self.p.len() && self.s[i + 1] < l { i += 1 } let h = sat((l - self.s[i]) / (self.s[i + 1] - self.s[i]).max(1e-9)); (self.p[i].mix(self.p[i + 1], h), (self.p[i + 1] - self.p[i]).norm(), mix(self.r[i], self.r[i + 1], h)) }
    pub fn boxd(&self, p: V3) -> f32 { (self.lo - p).max(p - self.hi).max(sp(0.)).len() }
}
