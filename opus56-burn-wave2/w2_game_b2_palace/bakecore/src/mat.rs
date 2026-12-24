// 物質：肌・髪・布・雪・金属・花弁（反射/透過ローブの和）と、氷・水（誘電体＋媒質）。
use crate::geom::Surf;
use crate::noise;
use crate::rng::Rng;
use crate::vec::*;
use serde::Deserialize;
use std::f32::consts::PI;

#[derive(Deserialize, Clone, Copy, PartialEq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum MK { Solid, Skin, Hair, Glass, Metal }
#[derive(Deserialize, Clone, Debug)]
#[serde(default, deny_unknown_fields)]
pub struct Mat {
    pub kind: MK, pub col: [f32; 3], pub rough: f32, pub rough2: f32, pub mix2: f32, pub f0: f32, pub aniso: f32, pub spec: [f32; 3],
    pub sheen: [f32; 3], pub sheen_rough: f32, pub trans: f32, pub trans_col: [f32; 3],
    pub mfp: [f32; 3], // 肌の平均自由行程(m)
    pub ior: f32, pub disp: f32, pub sig_a: [f32; 3], pub sig_s: f32, pub g: f32, pub cloud: f32, pub cloud_f: f32, pub cloud_y: f32, pub cavity: bool, pub clear: [f32; 4], pub frost: f32, pub frost_col: [f32; 3], pub shadow_skip: bool, pub bump: f32, pub bump_f: f32,
    pub beta_m: f32, pub beta_n: f32, pub tilt: f32,
    pub glint: f32, pub glint_size: f32, pub emit: [f32; 3], pub emit_cam: bool, pub cam_hide: bool,
    pub nacre: f32, pub film: f32, pub film_f: f32, pub film_v: f32, // 真珠層：干渉の強さ、膜厚(μm)、むらの細かさ(1/m)、むらの幅
}
impl Default for Mat { fn default() -> Mat { Mat { kind: MK::Solid, col: [0.8; 3], rough: 0.5, rough2: 0.3, mix2: 0.0, f0: 0.04, aniso: 0.0, spec: [1.0; 3], sheen: [0.0; 3], sheen_rough: 0.4, trans: 0.0, trans_col: [1.0; 3], mfp: [0.0015, 0.0007, 0.0004], ior: 1.31, disp: 0.0, sig_a: [0.0; 3], sig_s: 0.0, g: 0.7, cloud: 0.0, cloud_f: 6.0, cloud_y: 1.0, cavity: false, clear: [0.0; 4], frost: 0.0, frost_col: [0.90, 0.93, 0.97], shadow_skip: false, bump: 0.0, bump_f: 40.0, beta_m: 0.25, beta_n: 0.3, tilt: 2.0, glint: 0.0, glint_size: 0.0008, emit: [0.0; 3], emit_cam: false, cam_hide: false, nacre: 0.0, film: 0.42, film_f: 14.0, film_v: 0.10 } } }

#[inline(always)] pub fn cos_hemi(u: (f32, f32)) -> V3 { let r = u.0.sqrt(); let (s, c) = (2.0 * PI * u.1).sin_cos(); v3(r * c, r * s, (1.0 - u.0).max(0.0).sqrt()) }
#[inline(always)] pub fn fres(cosi: f32, eta: f32) -> f32 { // eta = n_t / n_i
    let c = cosi.abs().min(1.0); let g2 = eta * eta - 1.0 + c * c; if g2 <= 0.0 { return 1.0; } let g = g2.sqrt();
    let a = (g - c) / (g + c); let b = (c * (g + c) - 1.0) / (c * (g - c) + 1.0); 0.5 * a * a * (1.0 + b * b)
}
#[inline(always)] fn schlick(f0: V3, c: f32) -> V3 { let k = (1.0 - c).clamp(0.0, 1.0); let k5 = k * k * k * k * k; f0 + (v3(1.0, 1.0, 1.0) - f0) * k5 }
#[inline(always)] fn lam(w: V3, ax: f32, ay: f32) -> f32 { let z2 = w.z * w.z; if z2 < 1e-9 { return 1e4; } 0.5 * ((1.0 + (w.x * w.x * ax * ax + w.y * w.y * ay * ay) / z2).sqrt() - 1.0) }
#[inline(always)] fn dggx(h: V3, ax: f32, ay: f32) -> f32 { let k = h.x * h.x / (ax * ax) + h.y * h.y / (ay * ay) + h.z * h.z; 1.0 / (PI * ax * ay * k * k).max(1e-12) }
pub fn vndf(wo: V3, ax: f32, ay: f32, u: (f32, f32)) -> V3 {
    let v = v3(ax * wo.x, ay * wo.y, wo.z).norm(); let phi = 2.0 * PI * u.0; let z = (1.0 - u.1) * (1.0 + v.z) - v.z; let s = (1.0 - z * z).max(0.0).sqrt();
    let c = v3(s * phi.cos(), s * phi.sin(), z); let h = c + v; v3(ax * h.x, ay * h.y, h.z.max(1e-6)).norm()
}

pub struct Bsdf { t: V3, b: V3, pub n: V3, ng: V3, wo: V3, pub kd: V3, pub kt: V3, f0: V3, ax: f32, ay: f32, a2: f32, mix2: f32, sheen: V3, sa: f32, pd: f32, pt: f32, ps: f32, gl: Option<(V3, f32)> }
impl Bsdf {
    pub fn new(m: &Mat, s: &Surf, wo: V3) -> Bsdf {
        let mut n = s.ns; let mut ng = s.ng; if ng.dot(wo) < 0.0 { n = -n; ng = -ng; }
        let d = n.dot(wo); let q = (0.5 * ng.dot(wo)).max(0.02); if d < q { n = (n + wo * (q - d)).norm(); } // なめらかな法線だけが真横を向いて輪郭が黒く縁取られるのを防ぐ
        let (mut t, mut b) = onb(n);
        if m.aniso != 0.0 && s.tg.len2() > 1e-12 { t = (s.tg - n * n.dot(s.tg)).norm(); b = n.cross(t); }
        let l = v3(wo.dot(t), wo.dot(b), wo.dot(n));
        let col = V3::from(m.col) * s.col;
        let r = (m.rough + s.aux[0]).clamp(0.03, 1.0); let a = r * r; let asp = (1.0 - 0.9 * m.aniso.abs()).sqrt();
        let (ax, ay) = if m.aniso >= 0.0 { (a / asp, a * asp) } else { (a * asp, a / asp) };
        let f0 = if m.kind == MK::Metal { col } else { V3::from(m.spec) * (m.f0 * (1.0 + s.aux[1])) };
        let sh = V3::from(m.sheen); let fo = schlick(f0, l.z).maxc();
        let ko = (1.0 - fo) * (1.0 - 0.4 * sh.maxc());
        let tr = (m.trans * (1.0 - s.aux[2])).clamp(0.0, 1.0);
        let (kd, kt) = if m.kind == MK::Metal || m.kind == MK::Skin { (ZERO, ZERO) } else { (col * ((1.0 - tr) * ko), col * V3::from(m.trans_col) * (tr * ko)) };
        let gl = if m.glint > 0.0 { let c = noise::cell(s.lp * (1.0 / m.glint_size)); if c.2 < m.glint { let th = c.0.sqrt() * 0.9; let (sp, cp) = (c.1 * 2.0 * PI).sin_cos(); Some((v3(th.sin() * cp, th.sin() * sp, th.cos()), 0.012)) } else { None } } else { None };
        let (wd, wt, ws) = (kd.lum() + 0.3 * sh.lum(), kt.lum(), fo.max(0.02) * if m.kind == MK::Metal || m.kind == MK::Skin { 1.0 } else { 1.0 }); let k = 1.0 / (wd + wt + ws);
        let mut q = Bsdf { t, b, n, ng, wo: l, kd, kt, f0, ax, ay, a2: m.rough2 * m.rough2, mix2: m.mix2, sheen: sh, sa: m.sheen_rough, pd: wd * k, pt: wt * k, ps: ws * k, gl }; q.nacre(m, s); q
    }
    #[inline(always)] fn loc(&self, w: V3) -> V3 { v3(w.dot(self.t), w.dot(self.b), w.dot(self.n)) }
    #[inline(always)] fn spec1(&self, wi: V3, h: V3, ax: f32, ay: f32) -> (f32, f32) {
        let lo = lam(self.wo, ax, ay); let li = lam(wi, ax, ay); let d = dggx(h, ax, ay);
        (d / ((1.0 + lo + li) * 4.0 * self.wo.z), d / ((1.0 + lo) * 4.0 * self.wo.z))
    }
    /// 真珠層：霰石の薄膜の重なりで、見る角度と厚みにより色が巡る。艶の色に干渉色を、地の色にその補色を淡く乗せる
    pub fn nacre(&mut self, m: &Mat, s: &Surf) {
        if m.nacre <= 0.0 { return; } let k = m.nacre * (1.0 - s.aux[2]).clamp(0.0, 1.0);
        let q = s.lp * m.film_f + v3(s.seed * 17.3, s.seed * 5.1, s.seed * 29.7); let d = (m.film * (1.0 + s.aux[3])) * (1.0 + m.film_v * (noise::noise(q) * 1.6 + 0.6 * noise::noise(q * 2.7)));
        let si = 1.0 - self.wo.z * self.wo.z; let ct = (1.0 - si / (1.56 * 1.56)).max(0.0).sqrt(); let ph = 2.0 * PI * 2.0 * 1.56 * d * ct; let f = |l: f32| 0.5 + 0.5 * (ph / l).cos();
        let c = v3(f(0.612), f(0.549), f(0.464)); let g = (c.x + c.y + c.z) / 3.0; let c = c * (1.0 / g.max(0.18)); let c = c.min(v3(1.9, 1.9, 1.9)); let w = ONE.lerp(c, k);
        self.f0 = (self.f0 * w).min(v3(0.9, 0.9, 0.9)); let comp = (v3(2.0, 2.0, 2.0) - c).max(v3(0.25, 0.25, 0.25)); self.kd = (self.kd * ONE.lerp(comp, k * 0.22)).min(v3(0.95, 0.95, 0.95));
    }
    /// (f*cos, pdf)
    pub fn eval(&self, wi_w: V3) -> (V3, f32) {
        let wi = self.loc(wi_w); let gs = self.ng.dot(wi_w);
        if wi.z > 0.0 {
            if gs <= -0.4 { return (ZERO, 0.0); } // 粗い網の隣どうしの傾きの差までは許す（影の始点はなめらかな面の上）
            let mut f = self.kd * (wi.z / PI); let mut p = self.pd * wi.z / PI;
            let h = (wi + self.wo).norm(); let hv = h.dot(wi).max(0.0);
            let (mut s, mut q) = self.spec1(wi, h, self.ax, self.ay);
            if self.mix2 > 0.0 { let (s2, q2) = self.spec1(wi, h, self.a2, self.a2); s += (s2 - s) * self.mix2; q += (q2 - q) * self.mix2; }
            if let Some((gn, ga)) = self.gl { // 雪粒の鏡面
                let k = h.dot(gn).max(0.0); let a2: f32 = ga * ga; let c = k * k * (a2 - 1.0) + 1.0; f += v3(1.0, 1.0, 1.0) * (0.06 * a2 / (PI * c * c) / (4.0 * self.wo.z.max(0.1)));
            }
            f += schlick(self.f0, hv) * s; p += self.ps * q;
            if self.sheen.maxc() > 0.0 { let sn = (1.0 - h.z * h.z).max(0.0); let ia = 1.0 / self.sa; let d = (2.0 + ia) * sn.powf(0.5 * ia) / (2.0 * PI); f += self.sheen * (d * wi.z / (4.0 * (wi.z + self.wo.z - wi.z * self.wo.z)).max(1e-3)); }
            (f, p)
        } else { if gs >= 0.0 { return (ZERO, 0.0); } (self.kt * (-wi.z / PI), self.pt * -wi.z / PI) }
    }
    pub fn sample(&self, r: &mut Rng) -> Option<(V3, V3, f32)> {
        let u = r.f(); let uv = r.f2();
        let wi = if u < self.pd { cos_hemi(uv) } else if u < self.pd + self.pt { let w = cos_hemi(uv); v3(w.x, w.y, -w.z) }
            else { let (ax, ay) = if self.mix2 > 0.0 && r.f() < self.mix2 { (self.a2, self.a2) } else { (self.ax, self.ay) }; let h = vndf(self.wo, ax, ay, uv); let w = h * (2.0 * h.dot(self.wo)) - self.wo; if w.z <= 0.0 { return None; } w };
        let w = (self.t * wi.x + self.b * wi.y + self.n * wi.z).norm(); let (f, p) = self.eval(w); if p <= 1e-9 { return None; } Some((w, f * (1.0 / p), p))
    }
    pub fn fo(&self) -> f32 { schlick(self.f0, self.wo.z).maxc() }
}

// ---- 髪：Chiang 2016 の繊維散乱（R, TT, TRT, 残り） ----
pub struct Hair { tg: V3, y: V3, z: V3, wo: V3, v: [f32; 4], s: f32, h: f32, ap: [V3; 4], sin2k: [f32; 3], cos2k: [f32; 3], gam_o: f32, gam_t: f32, q: [f32; 4] }
fn i0(x: f32) -> f32 { let mut v = 0.0f32; let mut x2 = 1.0f32; let mut f = 1.0f32; let mut i4 = 1.0f32; for i in 0..10 { if i > 1 { f *= i as f32; } v += x2 / (i4 * f * f); x2 *= x * x; i4 *= 4.0; } v }
fn li0(x: f32) -> f32 { if x > 12.0 { x + 0.5 * (-(2.0 * PI).ln() + (1.0 / x).ln() + 1.0 / (8.0 * x)) } else { i0(x).ln() } }
fn mp(ci: f32, co: f32, si: f32, so: f32, v: f32) -> f32 { let a = ci * co / v; let b = si * so / v; if v <= 0.1 { (li0(a) - b - 1.0 / v + 0.6931 + (1.0 / (2.0 * v)).ln()).exp() } else { (-b).exp() * i0(a) / ((1.0 / v).sinh() * 2.0 * v) } }
fn lcdf(x: f32, s: f32) -> f32 { 1.0 / (1.0 + (-x / s).exp()) }
fn tlog(x: f32, s: f32) -> f32 { let y = (-x.abs() / s).exp(); y / (s * (1.0 + y) * (1.0 + y)) / (lcdf(PI, s) - lcdf(-PI, s)) }
fn stl(u: f32, s: f32) -> f32 { let k = lcdf(PI, s) - lcdf(-PI, s); let x = -s * (1.0 / (u * k + lcdf(-PI, s)).max(1e-9) - 1.0).max(1e-9).ln(); x.clamp(-PI, PI) }
impl Hair {
    pub fn new(m: &Mat, s: &Surf, wo: V3) -> Hair {
        let tg = s.tg; let z = { let q = wo - tg * wo.dot(tg); if q.len2() < 1e-9 { onb(tg).0 } else { q.norm() } }; let y = z.cross(tg);
        // 円筒座標：x=軸、y-z=断面。h は断面内の位置
        let wl = v3(wo.dot(tg), wo.dot(y), wo.dot(z)); let h = s.h;
        let bm = m.beta_m; let bn = m.beta_n; let q = 0.726 * bm + 0.812 * bm * bm + 3.7 * bm.powi(20); let v0 = q * q; let v = [v0, 0.25 * v0, 4.0 * v0, 4.0 * v0];
        let ls = 0.626657069 * (0.265 * bn + 1.194 * bn * bn + 5.372 * bn.powi(22));
        let c = V3::from(m.col) * s.col; let den = 5.969 - 0.215 * bn + 2.532 * bn * bn - 10.73 * bn.powi(3) + 5.574 * bn.powi(4) + 0.245 * bn.powi(5);
        let f = |x: f32| { let l = x.clamp(0.002, 0.995).ln() / den; l * l }; let sa = v3(f(c.x), f(c.y), f(c.z));
        let so = wl.x.clamp(-1.0, 1.0); let co = (1.0 - so * so).max(0.0).sqrt(); let eta = 1.55f32;
        let st = so / eta; let ct = (1.0 - st * st).max(0.0).sqrt(); let etap = (eta * eta - so * so).max(0.0).sqrt() / co.max(1e-4); let sg = (h / etap).clamp(-1.0, 1.0); let cg = (1.0 - sg * sg).max(0.0).sqrt();
        let tr = (sa * (-2.0 * cg / ct.max(1e-3))).exp();
        let cgo = (1.0 - h * h).max(0.0).sqrt(); let fr = fres(co * cgo, eta);
        let a0 = v3(fr, fr, fr); let a1 = tr * ((1.0 - fr) * (1.0 - fr)); let a2 = a1 * tr * fr; let k = v3(1.0, 1.0, 1.0) - tr * fr; let a3 = a2 * tr * fr / k.max(v3(1e-3, 1e-3, 1e-3));
        let ap = [a0, a1, a2, a3]; let t = ap.iter().map(|a| a.lum()).sum::<f32>().max(1e-6); let q = [a0.lum() / t, a1.lum() / t, a2.lum() / t, a3.lum() / t];
        let mut s2 = [0.0; 3]; let mut c2 = [0.0; 3]; s2[0] = (m.tilt * PI / 180.0).sin(); c2[0] = (1.0 - s2[0] * s2[0] as f32).sqrt(); for i in 1..3 { s2[i] = 2.0 * c2[i-1] * s2[i-1]; c2[i] = c2[i-1] * c2[i-1] - s2[i-1] * s2[i-1]; }
        Hair { tg, y, z, wo: wl, v, s: ls, h, ap, sin2k: s2, cos2k: c2, gam_o: h.clamp(-1.0, 1.0).asin(), gam_t: sg.asin(), q }
    }
    fn til(&self, p: usize, so: f32, co: f32) -> (f32, f32) { let (s, c) = match p { 0 => (so * self.cos2k[1] - co * self.sin2k[1], co * self.cos2k[1] + so * self.sin2k[1]), 1 => (so * self.cos2k[0] + co * self.sin2k[0], co * self.cos2k[0] - so * self.sin2k[0]), 2 => (so * self.cos2k[2] + co * self.sin2k[2], co * self.cos2k[2] - so * self.sin2k[2]), _ => (so, co) }; (s, c.abs()) }
    fn dphi(&self, p: usize) -> f32 { 2.0 * p as f32 * self.gam_t - 2.0 * self.gam_o + p as f32 * PI }
    pub fn eval(&self, w: V3) -> (V3, f32) {
        let wi = v3(w.dot(self.tg), w.dot(self.y), w.dot(self.z)); let so = self.wo.x.clamp(-1.0, 1.0); let co = (1.0 - so * so).max(0.0).sqrt(); let si = wi.x.clamp(-1.0, 1.0); let ci = (1.0 - si * si).max(0.0).sqrt();
        let phi = wi.y.atan2(wi.z) - self.wo.y.atan2(self.wo.z); let mut f = ZERO; let mut p = 0.0;
        for k in 0..3 { let (s, c) = self.til(k, so, co); let m = mp(ci, c, si, s, self.v[k]); let mut d = phi - self.dphi(k); while d > PI { d -= 2.0 * PI; } while d < -PI { d += 2.0 * PI; } let n = tlog(d, self.s); f += self.ap[k] * (m * n); p += self.q[k] * m * n; }
        let m = mp(ci, co, si, so, self.v[3]) / (2.0 * PI); f += self.ap[3] * m; p += self.q[3] * m; let _ = self.h;
        (f, p)
    }
    pub fn sample(&self, r: &mut Rng) -> Option<(V3, V3, f32)> {
        let mut u = r.f(); let mut k = 0; while k < 3 && u >= self.q[k] { u -= self.q[k]; k += 1; }
        let so = self.wo.x.clamp(-1.0, 1.0); let co = (1.0 - so * so).max(0.0).sqrt(); let (s, c) = self.til(k, so, co); let (u0, u1) = r.f2(); let v = self.v[k];
        let ct = 1.0 + v * (u0.max(1e-5) + (1.0 - u0) * (-2.0 / v).exp()).ln(); let st = (1.0 - ct * ct).max(0.0).sqrt(); let si = -ct * s + st * (2.0 * PI * u1).cos() * c; let ci = (1.0 - si * si).max(0.0).sqrt();
        let u2 = r.f(); let dp = if k < 3 { self.dphi(k) + stl(u2, self.s) } else { 2.0 * PI * u2 }; let phi = self.wo.y.atan2(self.wo.z) + dp;
        let w = (self.tg * si + self.y * (ci * phi.sin()) + self.z * (ci * phi.cos())).norm(); let (f, p) = self.eval(w); if p <= 1e-8 { return None; } Some((w, f * (1.0 / p), p))
    }
}
