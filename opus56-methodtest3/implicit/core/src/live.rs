//! ブラウザの中で毎フレーム抽出する「生きている」チョコレート。単位 m
use crate::{sdf::*, vec::*};
pub const A0: f32 = 0.303; pub const Y1: f32 = 0.455; pub const Y2: f32 = 1.435;
/// 苺の中心（フォークの先）
pub const BERRY: V3 = v3(0.9594, 1.140, 0.2997);
/// 毎フレーム用の速い近似
trait Fast { fn fsin(self) -> f32; fn fexp(self) -> f32; }
impl Fast for f32 {
    #[inline(always)] fn fsin(self) -> f32 { let x = self * 0.15915494; let x = x - (x + 0.5).floor(); let y = 8. * x - 16. * x * x.abs(); y * (0.775 + 0.225 * y.abs()) }
    #[inline(always)] fn fexp(self) -> f32 { let x = (1. + self * 0.0625).max(0.); let x = x * x; let x = x * x; let x = x * x; x * x }
}
#[derive(Clone)] pub struct Live { pub t: f32, pub flow: f32, pub k: f32, pub ax: V3, near: [bool; 5], dir: V3, side: V3, sf: f32, drops: Vec<(V3, V3, f32, f32)> }
impl Live {
    pub fn new(t: f32, flow: f32, k: f32, ax: V3) -> Live { let ax = ax.norm(); let dir = v3(0.954443, 0., 0.298388); let b = BERRY; let mut drops = vec![];
        for i in 0..3 { let fi = i as f32; let u = t * 0.55 + fi * 0.37; let ph = u - u.floor(); let a = fi * 2.4 + 0.6 + u.floor() * 1.3; let off = v3(a.cos() * 0.019, 0., a.sin() * 0.014) + ax * -0.012; let hang = smooth(0.0, 0.42, ph); let dy = if ph < 0.42 { 0.014 * hang } else { 0.014 + 2.28 * (ph - 0.42) * (ph - 0.42) }; let cc = b + off + v3(0., -0.024 - dy, 0.); if cc.y > Y1 - 0.02 { drops.push((cc, b + off + v3(0., -0.018, 0.), 0.0042 + 0.0028 * hang, 0.0032 * (1. - smooth(0.36, 0.44, ph)))) } }
        Live { t, flow, k, ax, near: [true; 5], dir, side: v3(-dir.z, 0., dir.x), sf: flow.sqrt(), drops } }
    fn bits(&self, p: V3) -> [f32; 5] {
        let t = self.t; let (dir, side, sf) = (self.dir, self.side, self.sf); let b = BERRY; let f = self.flow; let q = p - b; let mut o = [9f32; 5];
        // 0: 縁から苺へ：広い帯が細い紐へ
        if self.near[0] { let y0 = Y2 + 0.012; let y1 = b.y + 0.030; let u = sat((y0 - p.y) / (y0 - y1)); let rad = 0.925 + 0.0794 * (1. - (1. - (u * 2.6).min(1.)).powi(2)).sqrt() - 0.13 * smooth(0.02, 0., u) * 0.; let c = dir * rad; let x = (p - c).dot(side); let z = (p - c).dot(dir); let sway = 0.0022 * (t * 1.7 + p.y * 7.).fsin() * u; let hw = mix(0.062, 0.0125, smooth(0.0, 0.42, u).powf(0.7)) * sf * (1. + 0.10 * (p.y * 46. + t * 9.5).fsin() * smooth(0.3, 0.7, u)); let ht = mix(0.015, 0.0112, u) * sf * (1. + 0.13 * ((x / 0.017) + 1.0).fsin() * (1. - u) + 0.10 * (p.y * 46. + t * 9.5).fsin() * u);
            let (x, z) = (x - sway, z); let k0 = ((x / hw).powi(2) + (z / ht).powi(2)).sqrt(); let k1 = ((x / (hw * hw)).powi(2) + (z / (ht * ht)).powi(2)).sqrt(); let e = if k1 < 1e-6 { -ht } else { k0 * (k0 - 1.) / k1 }; let col = e.max(p.y - y0 + 0.012).max(y1 - 0.012 - p.y);
            let li = capsule_flat(p, dir * 0.80 + v3(0., Y2 + 0.002, 0.), dir * 0.928 + v3(0., Y2 + 0.004, 0.), side, 0.066 * sf, 0.013); o[0] = smin(col, li, 0.022) }
        // 1: 苺を包む膜。流れの波が下へ走る
        if self.near[1] { let l = q.dot(self.ax); let r = (q - self.ax * l).len(); let wave = 0.0011 * (q.y * 330. + t * 8. + (q.x * 160.).fsin()).fsin(); let e = ((l + 0.004) / 0.040).powi(2) + (r / 0.0325).powi(2); let body = (e.sqrt() - 1.) * 0.031 - wave; let cap = l - 0.012 - 0.006 * ((q.x * 210. + 1.).fsin() + (q.z * 260.).fsin()); // 先側だけ包む（根もとは赤いまま）
            let mut c = smax(body, cap, 0.007); c = smax(c, -(e.sqrt() - 0.90) * 0.031, 0.002); o[1] = c }
        // 2: 苺の下から液面へ：くびれが育って粒になり、また溶ける
        if self.near[2] { let y0 = b.y - 0.020; let u = sat((y0 - p.y) / (y0 - Y1)); let xo = 0.0030 * (t * 1.3 + p.y * 5.).fsin() * u; let c = b + self.ax * -0.004; let x = p.x - c.x - xo; let z = p.z - c.z; let r = (x * x + z * z).sqrt(); let fall = u.powf(0.62); let am = 0.0008 + 0.0072 * smooth(0.18, 0.80, u); let w = (fall * 26. - t * 6.4).fsin() + 0.35 * (fall * 41. - t * 10.1 + 1.).fsin(); let ra = (mix(0.0135, 0.0088, smooth(0., 0.25, u)) * sf + am * w).max(-0.004); o[2] = ((r - ra) * 0.72).max(p.y - y0 - 0.01);
            // 脇のしずく
            for (cc, top, rr, nk) in &self.drops { let mut e = sphere(p, *cc, *rr); if *nk > 0.0002 { e = smin(e, cone(p, *top, *cc, nk * 1.2, nk * 0.8), 0.005) } o[2] = smin(o[2], e, 0.007) } }
        // 3: 液面の盛り上がりと波紋
        if self.near[3] { let c = b + self.ax * -0.004; let r = ((p.x - c.x).powi(2) + (p.z - c.z).powi(2)).sqrt(); let y = Y1 + 0.017 * f * (-(r / 0.030).powi(2)).fexp() + 0.0048 * (r * 88. - t * 6.4).fsin() * (-r * 11.).fexp() * smooth(0.0, 0.035, r) + 0.0040 * (1. - (r / 0.100).powi(2)); o[3] = smax((p.y - y) * 0.85, (r - 0.135) * 0.8, 0.004) }
        // 4: 紐が積もる巻き
        if self.near[4] { let c = b + self.ax * -0.004; let mut e = 9f32; for i in 0..3 { let fi = i as f32; let a0 = t * 5.2 + fi; let rr = 0.021 * (1.0 - 0.27 * fi); let q = v3(p.x - c.x, p.y - Y1 - 0.016 - 0.0082 * fi, p.z - c.z); let a = q.z.atan2(q.x); let th = 0.0062 * (0.82 + 0.18 * (a + a0).fsin()); e = smin(e, ((q.x.hypot(q.z) - rr).powi(2) + (q.y - 0.0022 * (a - a0).fsin()).powi(2)).sqrt() - th, 0.006) } o[4] = e }
        o }
}
fn capsule_flat(p: V3, a: V3, b: V3, side: V3, w: f32, t: f32) -> f32 { let q = p - a; let ba = b - a; let x = q.dot(side); let q2 = q - side * x; let h = sat(q2.dot(ba) / ba.len2()); let y = (q2 - ba * h).len(); let k0 = ((x / w).powi(2) + (y / t).powi(2)).sqrt(); let k1 = ((x / (w * w)).powi(2) + (y / (t * t)).powi(2)).sqrt(); if k1 < 1e-6 { -t } else { k0 * (k0 - 1.) / k1 } }
impl Field for Live {
    fn d(&self, p: V3) -> f32 { let o = self.bits(p); let k = self.k; let mut d = smin(o[0], o[1], 0.013 * k); d = smin(d, o[2], 0.014 * k); smin(d, smin(o[3], o[4], 0.012 * k), 0.026 * k) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let mut l = self.clone(); let m = r + 0.03; l.drops.retain(|d| (d.0 - c).len().min((d.1 - c).len()) < r + 0.05); let y = |a: f32, b: f32| c.y > a - m && c.y < b + m; l.near = [y(1.15, 1.47), y(1.08, 1.19), y(0.42, 1.13), y(0.42, 0.48), y(0.46, 0.50)]; Some(Box::new(l)) }
}
pub fn bounds() -> (V3, V3) { (v3(0.735, Y1 - 0.0045, 0.155), v3(1.105, 1.465, 0.445)) }
