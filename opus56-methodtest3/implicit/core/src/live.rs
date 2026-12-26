//! ブラウザの中で毎フレーム抽出する「生きている」チョコレート。単位 m
use crate::{sdf::*, vec::*};
pub const A0: f32 = 0.303; pub const Y1: f32 = 0.455; pub const Y2: f32 = 1.435;
/// 苺の中心（フォークの先）
pub const BERRY: V3 = v3(0.9594, 1.140, 0.2997);
/// 苺を軸に沿ってずらす量。流れは苺の先側に当たり、へた側は赤いまま残る
pub const SLIDE: f32 = 0.014;
/// 毎フレーム用の速い近似
trait Fast { fn fsin(self) -> f32; fn fexp(self) -> f32; }
impl Fast for f32 {
    #[inline(always)] fn fsin(self) -> f32 { let x = self * 0.15915494; let x = x - (x + 0.5).floor(); let y = 8. * x - 16. * x * x.abs(); y * (0.775 + 0.225 * y.abs()) }
    #[inline(always)] fn fexp(self) -> f32 { let x = (1. + self * 0.0625).max(0.); let x = x * x; let x = x * x; let x = x * x; x * x }
}
#[derive(Clone)] pub struct Live { pub t: f32, pub flow: f32, pub k: f32, /// 溶け合う幅（k=1 で 1、2.4 で約 4）
    kb: f32, /// 流れのつながり具合（0＝粒に分かれる、1＝1本の流れ）
    cs: f32, pub ax: V3, near: [bool; 5], dir: V3, side: V3, sf: f32, drops: Vec<(V3, V3, f32, f32)> }
impl Live {
    pub fn new(t: f32, flow: f32, k: f32, ax: V3) -> Live { let ax = ax.norm(); let dir = v3(0.954443, 0., 0.298388); let b = BERRY + ax * SLIDE; let mut drops = vec![];
        for i in 0..3 { let fi = i as f32; let u = t * 0.55 + fi * 0.37; let ph = u - u.floor(); let a = fi * 2.4 + 0.6 + u.floor() * 1.3; let off = v3(a.cos() * 0.019, 0., a.sin() * 0.014) + ax * -0.020; let hang = smooth(0.0, 0.42, ph); let dy = if ph < 0.42 { 0.014 * hang } else { 0.014 + 2.28 * (ph - 0.42) * (ph - 0.42) }; let cc = b + off + v3(0., -0.024 - dy, 0.); if cc.y > Y1 - 0.02 { drops.push((cc, b + off + v3(0., -0.018, 0.), 0.0042 + 0.0028 * hang, 0.0032 * (1. - smooth(0.36, 0.44, ph)))) } }
        let kb = if k < 1. { k } else { 1. + (k - 1.) * 2.1 }; let cs = smooth(0.15, 0.95, k); Live { t, flow, k, kb, cs, ax, near: [true; 5], dir, side: v3(-dir.z, 0., dir.x), sf: flow.sqrt(), drops } }
    fn bits(&self, p: V3) -> [f32; 5] {
        let t = self.t; let (dir, side, sf) = (self.dir, self.side, self.sf); let b = BERRY + self.ax * SLIDE; let f = self.flow; let q = p - b; let mut o = [9f32; 5];
        // 0: 縁から苺へ：広い帯が細い紐へ
        if self.near[0] { let y0 = Y2 + 0.012; let y1 = b.y + 0.030 + 0.062 * (1. - self.cs); let u = sat((y0 - p.y) / (y0 - y1)); let rad = 0.925 + 0.0794 * (1. - (1. - (u * 2.6).min(1.)).powi(2)).sqrt() - 0.13 * smooth(0.02, 0., u) * 0.; let c = dir * rad; let x = (p - c).dot(side); let z = (p - c).dot(dir); let sway = 0.0022 * (t * 1.7 + p.y * 7.).fsin() * u; let hw = mix(0.062, 0.0125, smooth(0.0, 0.42, u).powf(0.7)) * sf * (1. + 0.10 * (p.y * 46. + t * 9.5).fsin() * smooth(0.3, 0.7, u)); let ht = mix(0.0115, 0.0112, u) * sf * (1. + 0.13 * ((x / 0.017) + 1.0).fsin() * (1. - u) + 0.10 * (p.y * 46. + t * 9.5).fsin() * u);
            let (x, z) = (x - sway, z); let k0 = ((x / hw).powi(2) + (z / ht).powi(2)).sqrt(); let k1 = ((x / (hw * hw)).powi(2) + (z / (ht * ht)).powi(2)).sqrt(); let e = if k1 < 1e-6 { -ht } else { k0 * (k0 - 1.) / k1 }; let col = smax(e.max(p.y - 1.388), y1 - 0.012 - p.y, 0.022);
            // 分かれているときは、帯の先から粒になって苺へ落ちる
            let col = if self.cs < 0.98 { let g = (t * 1.35).fract(); let yy = mix(y1 - 0.004, b.y + 0.020, g * g); smin(col, sphere(p, v3(c.x, yy, c.z), 0.0125 * (1. - self.cs) - 0.003 * self.cs), 0.014 * self.kb.min(1.)) } else { col };
            o[0] = col }
        // 1: 苺を包む膜。流れの波が下へ走る
        if self.near[1] { let l = q.dot(self.ax); let r = (q - self.ax * l).len(); let wave = 0.0011 * (q.y * 330. + t * 8. + (q.x * 160.).fsin()).fsin(); let e = ((l + 0.004) / 0.040).powi(2) + (r / 0.0325).powi(2); let body = (e.sqrt() - 1.) * 0.031 - wave - 0.0042 * (self.kb - 1.).max(-0.5); let cap = l + 0.003 - 0.006 * ((q.x * 210. + 1.).fsin() + (q.z * 260.).fsin()); // 先側だけ包む（根もとは赤いまま）
            o[1] = smax(body, cap, 0.007) }
        // 2: 苺の下から液面へ：くびれが育って粒になり、また溶ける
        if self.near[2] { let y0 = b.y - 0.020; let u = sat((y0 - p.y) / (y0 - Y1)); let xo = 0.0030 * (t * 1.3 + p.y * 5.).fsin() * u; let c = b + self.ax * (-0.004 - SLIDE); let x = p.x - c.x - xo; let z = p.z - c.z; let r = (x * x + z * z).sqrt(); let fall = u.powf(0.62); let am = 0.0008 + 0.0072 * smooth(0.18, 0.80, u); let w = (fall * 26. - t * 6.4).fsin() + 0.35 * (fall * 41. - t * 10.1 + 1.).fsin(); let ra = (mix(0.0135, 0.0088, smooth(0., 0.25, u)) * sf * (0.8 + 0.2 * self.kb.min(3.)) + am * w); let ra = smax(ra, 0.0042 + 0.0022 * (self.kb - 1.).max(0.), 0.004); let ra = mix(-0.006, ra, smooth(0.05, 0.75, self.cs)); o[2] = ((r - ra) * 0.72).max(p.y - y0 - 0.01);
            // 溶け具合が小さいとき：流れは離れた粒の列。大きくすると粒どうしが首でつながり、1本の流れになる
            if self.cs < 0.98 { let per = 0.082; let ph = (t * 6.2).fract(); let top = b.y - 0.030; let j0 = ((top - p.y) / per - ph).round(); for dj in -1..=1 { let j = j0 + dj as f32; if j < 0. { continue } let yy = top - (j + ph) * per; let g = smooth(0., 0.05, top - yy); let rb = (0.0175 + 0.003 * (j * 2.4 + (t * 6.2).floor() * 0.).fsin()) * g * (1. - smooth(0.5, 1.0, self.cs)) - 0.004 * smooth(0.5, 1.0, self.cs); let q = p - v3(c.x, yy, c.z); let e = (q.x * q.x + q.z * q.z + (q.y * 0.86).powi(2)).sqrt() - rb; o[2] = smin(o[2], e, 0.004 + 0.030 * self.kb.min(1.)) } }
            // 脇のしずく
            for (cc, top, rr, nk) in &self.drops { let mut e = sphere(p, *cc, *rr); if *nk > 0.0002 { e = smin(e, cone(p, *top, *cc, nk * 1.2, nk * 0.8), 0.005) } o[2] = smin(o[2], e, 0.007) } }
        // 3: 液面の盛り上がりと波紋
        if self.near[3] { let c = b + self.ax * (-0.004 - SLIDE); let r = ((p.x - c.x).powi(2) + (p.z - c.z).powi(2)).sqrt(); let mk = (0.35 + 0.65 * self.k).min(1.9); let mw = 0.030 * (0.75 + 0.25 * self.kb.min(3.)); let y = Y1 + 0.017 * mk * f * (-(r / mw).powi(2)).fexp() + 0.0048 * (r * 88. - t * 6.4).fsin() * (-r * 11.).fexp() * smooth(0.0, 0.035, r) + 0.0040 * (1. - (r / 0.100).powi(2)); o[3] = smax((p.y - y) * 0.85, (r - 0.135) * 0.8, 0.004) }
        // 4: 紐が積もる巻き
        if self.near[4] { let c = b + self.ax * (-0.004 - SLIDE); let mut e = 9f32; for i in 0..3 { let fi = i as f32; let a0 = t * 5.2 + fi; let rr = 0.021 * (1.0 - 0.27 * fi); let q = v3(p.x - c.x, p.y - Y1 - 0.016 - 0.0082 * fi, p.z - c.z); let a = q.z.atan2(q.x); let th = 0.0062 * (0.82 + 0.18 * (a + a0).fsin()); e = smin(e, ((q.x.hypot(q.z) - rr).powi(2) + (q.y - 0.0022 * (a - a0).fsin()).powi(2)).sqrt() - th, 0.006) } o[4] = e }
        o }
}
impl Field for Live {
    fn d(&self, p: V3) -> f32 { let o = self.bits(p); let k = self.kb; let mut d = smin(o[0], o[1], 0.013 * k); d = smin(d, o[2], 0.014 * k); smin(d, smin(o[3], o[4], 0.012 * k.min(2.)), 0.026 * k.min(2.6)) }
    fn cull(&self, c: V3, r: f32) -> Option<Box<dyn Field>> { let mut l = self.clone(); let m = r + 0.022 + 0.020 * self.kb.max(0.4); l.drops.retain(|d| (d.0 - c).len().min((d.1 - c).len()) < r + 0.04 + 0.014 * self.kb); let y = |a: f32, b: f32| c.y > a - m && c.y < b + m; l.near = [y(1.14, 1.40), y(1.07, 1.20), y(0.42, 1.13), y(0.42, 0.50), y(0.46, 0.50)]; Some(Box::new(l)) }
}
pub fn bounds() -> (V3, V3) { (v3(0.815, Y1 - 0.0045, 0.155), v3(1.105, 1.400, 0.445)) }
