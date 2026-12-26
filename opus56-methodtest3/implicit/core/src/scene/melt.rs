//! この作品の核：噴水の頂き → 注ぎ → 液面 → あふれ → 水たまり → ドレスの裾 → 腰 までを1つの場にまとめ、1枚の面として抽出する
use super::{figure::*, fountain::*}; use crate::{part::*, sdf::*, vec::*}; use std::sync::Arc;
pub const AS: f32 = 0.96; // あふれ口の角度
#[inline] fn spill_path() -> Pour { let dir = v3(AS.cos(), 0., AS.sin()); let side = v3(-AS.sin(), 0., AS.cos()); let rv = [1.16, 1.28, 1.40, 1.475, 1.492, 1.487, 1.500, 1.545, 1.66, 1.80]; let yv = [0.446, 0.452, 0.448, 0.418, 0.33, 0.20, 0.095, 0.035, 0.010, 0.004]; let w = [0.13, 0.118, 0.098, 0.088, 0.072, 0.066, 0.085, 0.13, 0.16, 0.12]; let t = [0.016, 0.018, 0.021, 0.022, 0.021, 0.021, 0.022, 0.020, 0.015, 0.008]; let pts: Vec<V3> = rv.iter().zip(&yv).map(|(r, y)| dir * *r + v3(0., *y, 0.)).collect(); let c = catmull(&pts, &w, 5); let hw = c.r.clone(); let ht = catmull(&pts, &t, 5).r; Pour { c, hw, ht, side, kind: 1, seed: 4.4, land: v3(0., -9., 0.) } }
const BLOB: [(f32, f32, f32); 22] = [(0.95, 1.40, 0.17), (1.08, 1.46, 0.15), (1.22, 1.44, 0.15), (1.36, 1.33, 0.16), (1.50, 1.18, 0.20), (1.62, 1.02, 0.26), (1.80, 0.60, 0.60), (2.05, 0.35, 0.52), (2.30, 0.72, 0.30), (2.46, 0.40, 0.20), (2.10, -0.18, 0.22), (1.62, 0.05, 0.22), (1.93, 1.24, 0.13), (2.02, 1.40, 0.065), (1.33, 1.60, 0.085), (1.28, 1.76, 0.050), (0.86, 1.58, 0.075), (0.80, 1.71, 0.045), (1.62, 1.42, 0.065), (2.62, 0.62, 0.075), (2.52, 0.92, 0.055), (1.10, 1.66, 0.045)];
pub fn puddle(p: V3) -> f32 { let mut d = 9f32; for (x, z, r) in BLOB { d = smin(d, (p.x - x).hypot(p.z - z) - r, 0.16) } d + 0.018 * noise(v3(p.x * 6., 0., p.z * 6.)) + 0.006 * noise(v3(p.x * 17., 3., p.z * 17.)) }
pub struct Melt { pub c: Box<dyn Field>, pub choco: Arc<Choco>, pub dr: Box<dyn Field>, pub spill: Arc<Pour>, pub fig: Xf, on: [bool; 3] }
impl Melt {
    pub fn new(b: Arc<Body>, fig: Xf) -> Melt { let c = Arc::new(Choco::new()); Melt { c: Box::new(ArcF(c.clone())), choco: c, dr: Box::new(DUnder(Dress::new(b))), spill: Arc::new(spill_path()), fig, on: [true; 3] } }
    fn flowd(&self, p: V3) -> f32 { let mut d = 9f32; if p.y < 0.6 { let b = self.spill.c.boxd(p); d = if b < 0.15 { self.spill.ev(p).0 } else { b }; let d2 = puddle(p); let top = 0.0105 + 0.0016 * noise(v3(p.x * 9., 1., p.z * 9.)) + 0.010 * smooth(-0.02, -0.20, d2); let pd = if d2 > 0.3 { d2 * 0.8 } else { smax(p.y - top, d2 * 0.8, 0.022).max(-0.022 - p.y) }; d = smin(d, pd, 0.05) } else { d = d.min(p.y - 0.5) } d }
    fn parts3(&self, p: V3) -> [f32; 3] { let a = if self.on[0] { self.c.d(p) } else { ((p.x * p.x + p.z * p.z).sqrt() - 1.30).max(0.05) }; let b = if self.on[1] { self.flowd(p) } else { p.y.max(0.05) }; let c = if self.on[2] { let q = self.fig.inv(p); let bb = ((p.x - self.fig.t.x).hypot(p.z - self.fig.t.z) - 0.95).max(p.y - 1.06); if bb > 0.1 { bb } else { self.dr.d(q) * 0.01 } } else { 9. }; [a, b, c] }
    fn kk(p: V3) -> f32 { 0.085 * smooth(0.45, 0.02, p.y) + 0.004 }
}
impl Field for Melt {
    fn d(&self, p: V3) -> f32 { let o = self.parts3(p); smin(smin(o[0], o[1], 0.045), o[2], Self::kk(p)) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let q = self.fig.inv(c); let rc = c.x.hypot(c.z); let m = r + 0.10; let on = [self.on[0] && rc < 1.35 + m, self.on[1] && c.y < 0.55 + m, self.on[2] && (c.x - self.fig.t.x).hypot(c.z - self.fig.t.z) < 0.95 + m && c.y < 1.06 + m]; let f = |b: &Box<dyn Field>, c, r| -> Box<dyn Field> { b.cull(c, r).unwrap() }; Some(Box::new(Melt { c: if on[0] { f(&self.c, c, r + 0.06) } else { Box::new(Fun(|_| 9.)) }, choco: self.choco.clone(), dr: if on[2] { f(&self.dr, q, (r + 0.09) * 100.) } else { Box::new(Fun(|_| 9.)) }, spill: self.spill.clone(), fig: self.fig, on })) }
}
pub fn satin() -> V3 { oklch(0.505, 0.090, 50.) }
pub fn attr(m: &Melt, p: V3, n: V3) -> Attr {
    let o = m.parts3(p); let wet = { let w = noise(p * 5.) * 0.6 + 0.4 * noise(p * 12.); let s = (p.x * 9. + p.z * 5. + 4. * w).sin(); let c = cmix(Choco::color(1), Choco::color(0), smooth(0.2, 0.95, s) * 0.75); at(cmix(c, Choco::color(3), smooth(0.80, 1.0, (p.x * 5. - p.z * 8. + 5. * w + 1.).sin()) * 0.55), 0.12).det(5).sss(0.2) };
    let q = m.fig.inv(p); let y = q.y; let me = smooth(26., 3., y + 5. * noise(p * 7.)); let sk = at(cmix(cmix(satin(), oklch(0.56, 0.095, 52.), smooth(40., 75., y)), oklch(0.43, 0.080, 46.), me * 0.7), mix(0.40, 0.12, me)).sheen(1. - me).det(if me > 0.5 { 5 } else { 4 }).tan(v3(0., -1., 0.));
    let mut f = wet; if o[1] < o[0] + 0.05 && p.y < 0.5 { let (e, s) = m.spill.ev(p); if e < 0.02 && s < 0.8 { f.col = cmix(f.col, Choco::color(1), smooth(0.8, 0.5, s) * 0.7); f.w0 = s; f.w1 = smooth(0.12, 0.3, s) * smooth(0.75, 0.55, s); f.tan = v3(0., -1., 0.) } }
    let mut a = if o[0] < o[1] + 0.05 { m.choco.attr(p, n) } else { f }; if o[0] < o[1] + 0.05 && o[1] < o[0] + 0.05 { a = m.choco.attr(p, n).mix(&f, sw(o[0], o[1], 0.045)) } let w = sw(o[0].min(o[1]), o[2], Melt::kk(p) * 0.8); if w > 0. { a = a.mix(&sk, w) } a
}
pub fn parts(b: &Arc<Body>, fig: Xf) -> Vec<Part> { let m = Arc::new(Melt::new(b.clone(), fig)); let m2 = m.clone(); let mut v = vec![Part::new("melt", "melt_fountain_to_dress", Arc::new(ArcF(m)), v3(-1.36, -0.03, -1.36), v3(2.85, 2.56, 2.0), 0.0056, Box::new(move |p, n| attr(&m2, p, n))).lip(1.6).ne(0.0022).err(0.00030).rig(5).weights(0.32, 0.6)];
    let (lo, hi) = crate::live::bounds(); let ax = berry_axis(fig); v.push(Part::new("pour0", "pour_static", Arc::new(crate::live::Live::new(0.6, 1., 1., ax)), lo, hi, 0.0042, Box::new(|_, _| at(Choco::color(1), 0.12).det(5).sss(0.2))).lip(1.8).ne(0.0016).err(0.0003).rig(6)); v }
/// 苺の軸（へた側＝フォークの柄の側が +）
pub fn berry_axis(fig: Xf) -> V3 { fig.dir((PINCH - FORK_TIP).norm()) }
