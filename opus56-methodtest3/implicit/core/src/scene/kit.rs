//! 小物用の道具：部品ごとの場と質感を「一番近いもの勝ち」で1つのメッシュにまとめる
use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc;
pub type F = Arc<dyn Fn(V3) -> f32 + Send + Sync>; pub type A = Arc<dyn Fn(V3) -> Attr + Send + Sync>;
#[derive(Clone)] pub struct Item { pub lo: V3, pub hi: V3, pub f: F, pub a: A, pub sub: Option<Arc<dyn Fn(V3) -> u32 + Send + Sync>>, pub at: Option<Arc<dyn Fn(V3, u32) -> Attr + Send + Sync>> }
#[derive(Clone, Default)] pub struct Items(pub Vec<Item>);
impl Items {
    pub fn add(&mut self, lo: V3, hi: V3, f: impl Fn(V3) -> f32 + Send + Sync + 'static, a: impl Fn(V3) -> Attr + Send + Sync + 'static) -> &mut Self { self.0.push(Item { lo, hi, f: Arc::new(f), a: Arc::new(a), sub: None, at: None }); self }
    /// 1つの物の中の塗り分け（日傘の布の継ぎ目など）。sub は 0..15 の番号
    pub fn paint(&mut self, lo: V3, hi: V3, f: impl Fn(V3) -> f32 + Send + Sync + 'static, sub: impl Fn(V3) -> u32 + Send + Sync + 'static, at: impl Fn(V3, u32) -> Attr + Send + Sync + 'static) -> &mut Self { let (s, a) = (Arc::new(sub), Arc::new(at)); let (s2, a2) = (s.clone(), a.clone()); self.0.push(Item { lo, hi, f: Arc::new(f), a: Arc::new(move |p| a2(p, s2(p))), sub: Some(s), at: Some(a) }); self }
    /// 番号 k（品<<4|塗り分け）の側で測った質感
    pub fn attr_of(&self, p: V3, k: u32) -> Attr { let i = &self.0[(k >> 4) as usize]; match &i.at { Some(a) => a(p, k & 15), None => (i.a)(p) } }
    pub fn curve(&mut self, c: Curve, a: Attr) -> &mut Self { let (lo, hi) = (c.lo, c.hi); self.add(lo, hi, move |p| c.d(p), move |_| a) }
    pub fn put(&mut self, o: &Items, x: Xf) -> &mut Self { for it in &o.0 { let (mut lo, mut hi) = (sp(f32::MAX), sp(f32::MIN)); for k in 0..8 { let q = x.p(v3(if k & 1 == 0 { it.lo.x } else { it.hi.x }, if k & 2 == 0 { it.lo.y } else { it.hi.y }, if k & 4 == 0 { it.lo.z } else { it.hi.z })); lo = lo.min(q); hi = hi.max(q) } let (f, a) = (it.f.clone(), it.a.clone()); let sub = it.sub.clone().map(|s| -> Arc<dyn Fn(V3) -> u32 + Send + Sync> { Arc::new(move |p| s(x.inv(p))) }); let at = it.at.clone().map(|a| -> Arc<dyn Fn(V3, u32) -> Attr + Send + Sync> { Arc::new(move |p, k| { let mut t = a(x.inv(p), k); t.tan = x.dir(t.tan); t }) }); self.0.push(Item { lo, hi, f: Arc::new(move |p| f(x.inv(p)) * x.s), a: Arc::new(move |p| { let mut t = a(x.inv(p)); t.tan = x.dir(t.tan); t }), sub, at }) } self }
    pub fn attr(&self, p: V3) -> Attr { let mut b = f32::MAX; let mut r = Attr::default(); for i in &self.0 { let bd = (i.lo - p).max(p - i.hi).max(sp(0.)).len(); if bd < b { let d = (i.f)(p); if d < b { b = d; r = (i.a)(p) } } } r }
    /// p に最も近い品の番号（材質の継ぎ目を三角形の辺に合わせるために使う）
    pub fn near(&self, p: V3) -> u32 { let mut b = f32::MAX; let mut r = 0; for (k, i) in self.0.iter().enumerate() { let bd = (i.lo - p).max(p - i.hi).max(sp(0.)).len(); if bd < b { let d = (i.f)(p); if d < b { b = d; r = k as u32 } } } (r << 4) | self.0.get(r as usize).and_then(|i| i.sub.as_ref()).map_or(0, |s| s(p) & 15) }
    pub fn bounds(&self) -> (V3, V3) { let (mut lo, mut hi) = (sp(f32::MAX), sp(f32::MIN)); for i in &self.0 { lo = lo.min(i.lo); hi = hi.max(i.hi) } (lo, hi) }
    pub fn part(self, group: &'static str, name: &str, h: f32) -> Part { let (lo, hi) = self.bounds(); let a = Arc::new(self); let (b, c, d, e) = (a.clone(), a.clone(), a.clone(), a.clone()); Part::new(group, name, Arc::new(super::figure::ArcF(a)), lo - sp(2. * h), hi + sp(2. * h), h, Box::new(move |p, _| b.attr(p))).seam(Seam { id: Box::new(move |p| c.near(p)), at: Box::new(move |p, _, k| d.attr_of(p, k)), own: Some(Box::new(move |p, k| (e.0[(k >> 4) as usize].f)(p))) }) }
}
impl Field for Items {
    fn d(&self, p: V3) -> f32 { let mut d = f32::MAX; for i in &self.0 { let b = (i.lo - p).max(p - i.hi).max(sp(0.)).len(); if b < d { let e = if b > 0.05 * (i.hi - i.lo).maxc() + 0.01 { b + 0.004 } else { (i.f)(p) }; d = d.min(e) } } d }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { Some(Box::new(Items(self.0.iter().filter(|i| (i.lo - c).max(c - i.hi).max(sp(0.)).len() <= r * 2.2 + 0.02).cloned().collect()))) }
}
/// 縁から垂れるチョコ：円周に沿った上がけ（半径 r0・上面 y1、縁の高さ y、垂れの本数 n）
pub fn glaze_ring(p: V3, r0: f32, y1: f32, th: f32, base: f32, amp: f32, n: f32, seed: f32) -> f32 { let r = (p.x * p.x + p.z * p.z).sqrt(); let a = p.z.atan2(p.x); let body = smax(r - r0 - th, p.y - y1 - th, th * 1.6); let u = (a / (2. * super::figure::PI) + 0.5) * n; let mut e = y1 - base - p.y; for k in -1..=1 { let j = u.floor() + k as f32; let jj = j.rem_euclid(n); let h1 = hash3(jj as i32, seed as i32, 1); let h2 = hash3(jj as i32, seed as i32, 2); let len = base + amp * h1; let w = r0 * (1.4 + 0.9 * h2) / n; let x = (u - j - 0.5 + 0.3 * (h2 - 0.5)) * 2. * super::figure::PI * r0 / n; let yy = p.y.max(y1 - len); e = smin(e, (x * x + (p.y - yy).powi(2)).sqrt() - w, r0 * 1.5 / n) } smax(body, e, th * 1.4) }
/// ソフトクリームの渦（先細りの星形ねじり）
pub fn swirl(p: V3, r0: f32, h: f32, turns: f32) -> f32 { let r = (p.x * p.x + p.z * p.z).sqrt(); let a = p.z.atan2(p.x); let t = sat(p.y / h); let ph = t * turns - a / (2. * super::figure::PI); let f = ph - ph.floor(); let env = r0 * (1. - t).powf(0.72); let b = env * (0.80 + 0.26 * (super::figure::PI * f).sin().powf(0.7)); smax((r - b) * 0.62, (p.y - h).max(-p.y), r0 * 0.12) }
