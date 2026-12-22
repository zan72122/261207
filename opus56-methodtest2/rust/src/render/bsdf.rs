//! 反射・透過の式。局所座標では z が法線。
use crate::color::*;
use crate::math::*;
use crate::rng::*;

#[derive(Copy, Clone, Debug)]
pub struct Sample {
    /// 局所座標の出射方向
    pub wi: V3,
    /// f*|cos|/pdf
    pub w: Rgb,
    pub pdf: f32,
    /// 鏡面（NEE では拾えない）
    pub delta: bool,
    pub transmit: bool,
}

/// 誘電体のフレネル反射率。cos_i>0 が外側、eta = ior_t/ior_i
#[inline]
pub fn fresnel(cos_i: f32, eta: f32) -> f32 {
    let c = cos_i.abs().min(1.0);
    let s2t = (1.0 - c * c) / (eta * eta);
    if s2t >= 1.0 {
        return 1.0;
    }
    let ct = (1.0 - s2t).sqrt();
    let rs = (c - eta * ct) / (c + eta * ct);
    let rp = (eta * c - ct) / (eta * c + ct);
    0.5 * (rs * rs + rp * rp)
}
#[inline]
pub fn schlick(f0: Rgb, c: f32) -> Rgb {
    let k = (1.0 - c.clamp(0.0, 1.0)).powi(5);
    f0 + (Rgb::ONE - f0) * k
}

/// 異方性 GGX
#[derive(Copy, Clone, Debug)]
pub struct Ggx {
    pub ax: f32,
    pub ay: f32,
}
impl Ggx {
    pub fn iso(rough: f32) -> Ggx {
        let a = (rough * rough).max(2e-4);
        Ggx { ax: a, ay: a }
    }
    pub fn aniso(rough: f32, an: f32) -> Ggx {
        let k = (1.0 - 0.9 * an.abs()).sqrt();
        let a = rough * rough;
        let (x, y) = if an >= 0.0 { (a / k, a * k) } else { (a * k, a / k) };
        Ggx { ax: x.clamp(2e-4, 1.0), ay: y.clamp(2e-4, 1.0) }
    }
    #[inline]
    pub fn d(&self, h: V3) -> f32 {
        let e = sq(h.x / self.ax) + sq(h.y / self.ay) + h.z * h.z;
        1.0 / (PI * self.ax * self.ay * e * e)
    }
    #[inline]
    fn lambda(&self, w: V3) -> f32 {
        let c2 = (w.z * w.z).max(1e-12);
        let t2 = (sq(w.x * self.ax) + sq(w.y * self.ay)) / c2;
        0.5 * ((1.0 + t2).sqrt() - 1.0)
    }
    #[inline]
    pub fn g1(&self, w: V3) -> f32 {
        1.0 / (1.0 + self.lambda(w))
    }
    #[inline]
    pub fn g2(&self, a: V3, b: V3) -> f32 {
        1.0 / (1.0 + self.lambda(a) + self.lambda(b))
    }
    /// 見える法線の標本化 (Dupuy & Benyoub 2023 の球冠法)
    pub fn sample(&self, wo: V3, u: V2) -> V3 {
        let w = v3(wo.x * self.ax, wo.y * self.ay, wo.z).norm();
        let phi = TAU * u.x;
        let z = (1.0 - u.y) * (1.0 + w.z) - w.z;
        let s = (1.0 - z * z).max(0.0).sqrt();
        let c = v3(s * phi.cos(), s * phi.sin(), z);
        let h = c + w;
        v3(h.x * self.ax, h.y * self.ay, h.z.max(1e-7)).norm()
    }
    #[inline]
    pub fn pdf_h(&self, wo: V3, h: V3) -> f32 {
        self.g1(wo) * wo.dot(h).max(0.0) * self.d(h) / wo.z.abs().max(1e-6)
    }
}

/// 不透明（＋拡散透過）の万能材質
#[derive(Copy, Clone, Debug)]
pub struct Principled {
    pub base: Albedo,
    pub rough: f32,
    pub metal: f32,
    pub ior: f32,
    /// 鏡面の強さ（1=物理）
    pub spec: f32,
    pub aniso: f32,
    pub coat: f32,
    pub coat_rough: f32,
    pub sheen: f32,
    pub sheen_col: Albedo,
    /// 裏へ抜ける拡散光の色と割合（花弁・葉・布）
    pub back: Albedo,
    pub back_w: f32,
    /// 1未満なら確率的に素通し（チュール・レース）
    pub opacity: f32,
    pub emit: Radiance,
    /// 補正済みの陰影法線（世界座標）
    pub ns: V3,
    /// 異方性の向き（世界座標）
    pub tan: V3,
}
impl Principled {
    pub fn matte(base: Albedo, ns: V3) -> Principled {
        Principled {
            base,
            rough: 0.7,
            metal: 0.0,
            ior: 1.45,
            spec: 1.0,
            aniso: 0.0,
            coat: 0.0,
            coat_rough: 0.1,
            sheen: 0.0,
            sheen_col: base,
            back: base,
            back_w: 0.0,
            opacity: 1.0,
            emit: Radiance::NONE,
            ns,
            tan: V3::X,
        }
    }
    fn f0(&self) -> Rgb {
        let d = sq((self.ior - 1.0) / (self.ior + 1.0)) * self.spec;
        Rgb::splat(d).lerp(self.base.get(), self.metal)
    }
    fn probs(&self, wo: V3) -> [f32; 5] {
        let f = schlick(self.f0(), wo.z.abs()).avg();
        let d = (1.0 - self.metal) * self.base.get().max_e();
        let mut p = [
            d * (1.0 - self.back_w),
            d.max(self.back.get().max_e()) * self.back_w * (1.0 - self.metal),
            (f * 1.2).max(if self.metal > 0.5 { 0.5 } else { 0.08 * self.spec.min(1.0) }),
            self.coat * (0.04 + 0.5 * (1.0 - wo.z.abs()).powi(5)).max(0.08),
            self.sheen * 0.35,
        ];
        let s: f32 = p.iter().sum();
        p.iter_mut().for_each(|x| *x /= s.max(1e-6));
        p
    }
    /// f*|cos| と pdf
    pub fn eval(&self, wo: V3, wi: V3) -> (Rgb, f32) {
        if wo.z <= 1e-5 {
            return (Rgb::ZERO, 0.0);
        }
        let pr = self.probs(wo);
        let mut f = Rgb::ZERO;
        let mut pdf = 0.0;
        let spec_e = schlick(self.f0(), wo.z).max_e().min(1.0);
        let under = (1.0 - self.metal) * (1.0 - self.coat * 0.06) * (1.0 - self.sheen * 0.2);
        if wi.z < 0.0 {
            if self.back_w > 0.0 {
                f += self.back.get() * (self.back_w * under * -wi.z / PI);
                pdf += pr[1] * -wi.z / PI;
            }
            return (f, pdf);
        }
        if wi.z < 1e-5 {
            return (Rgb::ZERO, 0.0);
        }
        // 拡散（粗さによる縁の持ち上がりを含む）
        let h = (wo + wi).norm();
        let ch = wi.dot(h);
        let fd90 = 0.5 + 2.0 * ch * ch * self.rough;
        let fl = (1.0 - wi.z).powi(5);
        let fv = (1.0 - wo.z).powi(5);
        let dis = lerp(1.0, fd90, fl) * lerp(1.0, fd90, fv);
        f += self.base.get() * ((1.0 - self.back_w) * under * (1.0 - spec_e * 0.9) * dis * wi.z / PI);
        pdf += pr[0] * wi.z / PI;
        // 鏡面
        let g = Ggx::aniso(self.rough, self.aniso);
        let d = g.d(h);
        let fr = schlick(self.f0(), ch);
        f += fr * (d * g.g2(wo, wi) / (4.0 * wo.z));
        pdf += pr[2] * g.pdf_h(wo, h) / (4.0 * wo.dot(h)).max(1e-6);
        if self.coat > 0.0 {
            let g = Ggx::iso(self.coat_rough);
            let fc = 0.04 + 0.96 * (1.0 - ch).powi(5);
            f += Rgb::splat(self.coat * fc * g.d(h) * g.g2(wo, wi) / (4.0 * wo.z));
            pdf += pr[3] * g.pdf_h(wo, h) / (4.0 * wo.dot(h)).max(1e-6);
        }
        if self.sheen > 0.0 {
            // Charlie
            let a: f32 = 0.35;
            let s = (1.0 - h.z * h.z).max(0.0).sqrt();
            let dc = (2.0 + 1.0 / a) * s.powf(1.0 / a) / TAU;
            let v = 1.0 / (4.0 * (wi.z + wo.z - wi.z * wo.z)).max(1e-3);
            f += self.sheen_col.get() * (self.sheen * dc * v * wi.z);
            pdf += pr[4] * wi.z / PI;
        }
        (f, pdf)
    }
    pub fn sample(&self, wo: V3, uc: f32, u: V2) -> Option<Sample> {
        if wo.z <= 1e-5 {
            return None;
        }
        let pr = self.probs(wo);
        let mut c = uc;
        let mut lobe = 4;
        for (i, p) in pr.iter().enumerate() {
            if c < *p {
                lobe = i;
                break;
            }
            c -= p;
        }
        let wi = match lobe {
            0 | 4 => cos_hemi(u),
            1 => -cos_hemi(u),
            2 => {
                let h = Ggx::aniso(self.rough, self.aniso).sample(wo, u);
                wo.reflect(h)
            }
            _ => wo.reflect(Ggx::iso(self.coat_rough).sample(wo, u)),
        };
        if lobe != 1 && wi.z <= 1e-5 {
            return None;
        }
        let (f, pdf) = self.eval(wo, wi);
        if pdf <= 1e-9 {
            return None;
        }
        Some(Sample { wi, w: f / pdf, pdf, delta: false, transmit: wi.z < 0.0 })
    }
}

/// 粗さのある屈折体（氷・水・角膜・宝石）
#[derive(Copy, Clone, Debug)]
pub struct Dielectric {
    pub rough: f32,
    pub ior: f32,
    pub ns: V3,
    /// 表面の霜。拡散反射/透過の薄層の割合と色
    pub frost: f32,
    pub frost_col: Albedo,
    /// 霜の層を抜けて裏へ回る割合
    pub frost_back: f32,
    /// 反射光の色（通常 1）
    pub tint: Rgb,
}
impl Dielectric {
    pub fn smooth(&self) -> bool {
        self.rough < 0.035
    }
    /// eta = 透過側ior / 入射側ior
    pub fn eval(&self, wo: V3, wi: V3, eta: f32) -> (Rgb, f32) {
        if self.smooth() || wo.z <= 1e-5 || wi.z.abs() < 1e-5 {
            return (Rgb::ZERO, 0.0);
        }
        let g = Ggx::iso(self.rough);
        if wi.z > 0.0 {
            let h = (wo + wi).norm();
            let fr = fresnel(wo.dot(h), eta);
            let v = fr * g.d(h) * g.g2(wo, wi) / (4.0 * wo.z);
            (self.tint * v, fr * g.pdf_h(wo, h) / (4.0 * wo.dot(h)).max(1e-6))
        } else {
            let mut h = (wo + wi * eta).norm();
            if h.z < 0.0 {
                h = -h
            }
            let (oh, ih) = (wo.dot(h), wi.dot(h));
            if oh <= 0.0 || ih >= 0.0 {
                return (Rgb::ZERO, 0.0);
            }
            let fr = fresnel(oh, eta);
            let den = sq(oh + eta * ih).max(1e-9);
            let jac = eta * eta * ih.abs() / den;
            // 放射輝度の圧縮 1/eta^2 は、出入りで打ち消すので省く
            let v = (1.0 - fr) * g.d(h) * g.g2(wo, wi) * oh * jac / wo.z;
            (Rgb::splat(v), (1.0 - fr) * g.pdf_h(wo, h) * jac)
        }
    }
    pub fn sample(&self, wo: V3, uc: f32, u: V2, eta: f32) -> Option<Sample> {
        if wo.z <= 1e-5 {
            return None;
        }
        let h = if self.smooth() { V3::Z } else { Ggx::iso(self.rough).sample(wo, u) };
        let c = wo.dot(h);
        let fr = fresnel(c, eta);
        if uc < fr {
            let wi = wo.reflect(h);
            if wi.z <= 1e-5 {
                return None;
            }
            if self.smooth() {
                return Some(Sample { wi, w: self.tint, pdf: fr, delta: true, transmit: false });
            }
            let (f, pdf) = self.eval(wo, wi, eta);
            (pdf > 1e-9).then(|| Sample { wi, w: f / pdf, pdf, delta: false, transmit: false })
        } else {
            let s2 = (1.0 - c * c) / (eta * eta);
            if s2 >= 1.0 {
                return None;
            }
            let ct = (1.0 - s2).sqrt();
            let wi = (h * (c / eta - ct) - wo * (1.0 / eta)).norm();
            if wi.z >= -1e-5 {
                return None;
            }
            if self.smooth() {
                return Some(Sample { wi, w: Rgb::ONE, pdf: 1.0 - fr, delta: true, transmit: true });
            }
            let (f, pdf) = self.eval(wo, wi, eta);
            (pdf > 1e-9).then(|| Sample { wi, w: f / pdf, pdf, delta: false, transmit: true })
        }
    }
}

/// 毛髪 (Chiang et al. 2016)。x が毛の向き。
#[derive(Copy, Clone, Debug)]
pub struct Hair {
    /// 断面内の位置 -1..1
    pub h: f32,
    pub sigma_a: Rgb,
    pub beta_m: f32,
    pub beta_n: f32,
    /// うろこの傾き(rad)
    pub alpha: f32,
}
#[inline]
fn i0(x: f32) -> f32 {
    // 修正ベッセル（級数と漸近）
    let ax = x.abs();
    if ax < 3.75 {
        let t = sq(x / 3.75);
        1.0 + t * (3.515_622_9 + t * (3.089_942_4 + t * (1.206_749_2 + t * (0.265_973_2 + t * (0.036_076_8 + t * 0.004_581_3)))))
    } else {
        log_i0(ax).exp()
    }
}
#[inline]
fn log_i0(x: f32) -> f32 {
    if x > 12.0 { x + 0.5 * (-(TAU).ln() + (1.0 / x).ln() + 1.0 / (8.0 * x)) } else { i0_small(x).ln() }
}
#[inline]
fn i0_small(x: f32) -> f32 {
    let mut v = 0.0;
    let mut x2i = 1.0f32;
    let mut ifact = 1.0f32;
    let mut i4 = 1.0f32;
    for i in 0..16 {
        if i > 1 {
            ifact *= i as f32;
        }
        v += x2i / (i4 * ifact * ifact);
        x2i *= x * x;
        i4 *= 4.0;
    }
    v
}
#[inline]
fn mp(cti: f32, cto: f32, sti: f32, sto: f32, v: f32) -> f32 {
    let a = cti * cto / v;
    let b = sti * sto / v;
    if v <= 0.1 {
        (log_i0(a) - b - 1.0 / v + 0.6931 + (1.0 / (2.0 * v)).ln()).exp()
    } else {
        (-b).exp() * i0(a) / ((1.0 / v).sinh() * 2.0 * v)
    }
}
#[inline]
fn logistic(x: f32, s: f32) -> f32 {
    let e = (-x.abs() / s).exp();
    e / (s * sq(1.0 + e))
}
#[inline]
fn logistic_cdf(x: f32, s: f32) -> f32 {
    1.0 / (1.0 + (-x / s).exp())
}
#[inline]
fn trim_logistic(x: f32, s: f32) -> f32 {
    logistic(x, s) / (logistic_cdf(PI, s) - logistic_cdf(-PI, s))
}
#[inline]
fn wrap(mut x: f32) -> f32 {
    while x > PI {
        x -= TAU
    }
    while x < -PI {
        x += TAU
    }
    x
}
const ETA: f32 = 1.55;
pub struct HairEval {
    v: [f32; 4],
    s: f32,
    sin2k: [f32; 3],
    cos2k: [f32; 3],
    ap: [Rgb; 4],
    ap_pdf: [f32; 4],
    sto: f32,
    cto: f32,
    phi_o: f32,
    gamma_o: f32,
    gamma_t: f32,
}
#[inline]
fn asin(x: f32) -> f32 {
    x.clamp(-1.0, 1.0).asin()
}
#[inline]
fn ssqrt(x: f32) -> f32 {
    x.max(0.0).sqrt()
}
impl Hair {
    /// 目標色から吸収を逆算 (Chiang の近似式)
    pub fn sigma_from(c: Albedo, beta_n: f32) -> Rgb {
        let d = 5.969 - 0.215 * beta_n + 2.532 * beta_n.powi(2) - 10.73 * beta_n.powi(3) + 5.574 * beta_n.powi(4) + 0.245 * beta_n.powi(5);
        c.get().map(|x| sq(x.ln() / d))
    }
    pub fn prepare(&self, wo: V3) -> HairEval {
        let sto = wo.x.clamp(-1.0, 1.0);
        let cto = ssqrt(1.0 - sto * sto);
        let phi_o = wo.z.atan2(wo.y);
        let bm = self.beta_m;
        let v0 = sq(0.726 * bm + 0.812 * bm * bm + 3.7 * bm.powi(20));
        let v = [v0, 0.25 * v0, 4.0 * v0, 4.0 * v0];
        let bn = self.beta_n;
        let s = 0.626_657_1 * (0.265 * bn + 1.194 * bn * bn + 5.372 * bn.powi(22));
        let mut sin2k = [self.alpha.sin(), 0., 0.];
        let mut cos2k = [self.alpha.cos(), 0., 0.];
        for i in 1..3 {
            sin2k[i] = 2.0 * cos2k[i - 1] * sin2k[i - 1];
            cos2k[i] = sq(cos2k[i - 1]) - sq(sin2k[i - 1]);
        }
        let stt = sto / ETA;
        let ctt = ssqrt(1.0 - stt * stt);
        let etap = (ETA * ETA - sto * sto).max(0.0).sqrt() / cto.max(1e-4);
        let sgt = (self.h / etap).clamp(-1.0, 1.0);
        let cgt = ssqrt(1.0 - sgt * sgt);
        let t = (self.sigma_a * (-2.0 * cgt / ctt.max(1e-3))).exp();
        let cgo = ssqrt(1.0 - self.h * self.h);
        let f = fresnel(cto * cgo, ETA);
        let a0 = Rgb::splat(f);
        let a1 = t * sq(1.0 - f);
        let a2 = a1 * t * f;
        let a3 = a2 * t * f / rgb((1.0 - t.r * f).max(1e-3), (1.0 - t.g * f).max(1e-3), (1.0 - t.b * f).max(1e-3));
        let ap = [a0, a1, a2, a3];
        let sum: f32 = ap.iter().map(|a| a.lum()).sum();
        let ap_pdf = ap.map(|a| a.lum() / sum.max(1e-9));
        HairEval { v, s, sin2k, cos2k, ap, ap_pdf, sto, cto, phi_o, gamma_o: asin(self.h), gamma_t: asin(sgt) }
    }
}
impl HairEval {
    #[inline]
    fn tilt(&self, p: usize) -> (f32, f32) {
        let (s, c) = match p {
            0 => (self.sto * self.cos2k[1] - self.cto * self.sin2k[1], self.cto * self.cos2k[1] + self.sto * self.sin2k[1]),
            1 => (self.sto * self.cos2k[0] + self.cto * self.sin2k[0], self.cto * self.cos2k[0] - self.sto * self.sin2k[0]),
            2 => (self.sto * self.cos2k[2] + self.cto * self.sin2k[2], self.cto * self.cos2k[2] - self.sto * self.sin2k[2]),
            _ => (self.sto, self.cto),
        };
        (s, c.abs())
    }
    #[inline]
    fn dphi(&self, p: usize) -> f32 {
        2.0 * p as f32 * self.gamma_t - 2.0 * self.gamma_o + p as f32 * PI
    }
    /// f*|cos| と pdf
    pub fn eval(&self, wi: V3) -> (Rgb, f32) {
        let sti = wi.x.clamp(-1.0, 1.0);
        let cti = ssqrt(1.0 - sti * sti);
        let phi = wi.z.atan2(wi.y) - self.phi_o;
        let mut f = Rgb::ZERO;
        let mut pdf = 0.0;
        for p in 0..4 {
            let (s, c) = self.tilt(p);
            let m = mp(cti, c, sti, s, self.v[p]);
            let n = if p < 3 { trim_logistic(wrap(phi - self.dphi(p)), self.s) } else { 1.0 / TAU };
            f += self.ap[p] * (m * n);
            pdf += self.ap_pdf[p] * m * n;
        }
        if !f.is_finite() || !pdf.is_finite() {
            return (Rgb::ZERO, 0.0);
        }
        (f, pdf)
    }
    pub fn sample(&self, uc: f32, u: V2, un: f32) -> Option<Sample> {
        let mut c = uc;
        let mut p = 3;
        for i in 0..4 {
            if c < self.ap_pdf[i] {
                p = i;
                break;
            }
            c -= self.ap_pdf[i];
        }
        let (s, co) = self.tilt(p);
        let u0 = u.x.max(1e-5);
        let ct = 1.0 + self.v[p] * (u0 + (1.0 - u0) * (-2.0 / self.v[p]).exp()).ln();
        let st = ssqrt(1.0 - ct * ct);
        let sti = -ct * s + st * (TAU * u.y).cos() * co;
        let cti = ssqrt(1.0 - sti * sti);
        let dphi = if p < 3 {
            let k = logistic_cdf(PI, self.s) - logistic_cdf(-PI, self.s);
            let x = -self.s * (1.0 / (un * k + logistic_cdf(-PI, self.s)).max(1e-7) - 1.0).max(1e-9).ln();
            self.dphi(p) + x.clamp(-PI, PI)
        } else {
            TAU * un
        };
        let phi = self.phi_o + dphi;
        let wi = v3(sti, cti * phi.cos(), cti * phi.sin());
        let (f, pdf) = self.eval(wi);
        (pdf > 1e-9).then(|| Sample { wi, w: f / pdf, pdf, delta: false, transmit: false })
    }
}

/// Henyey-Greenstein
pub fn hg(c: f32, g: f32) -> f32 {
    let d = 1.0 + g * g - 2.0 * g * c;
    (1.0 - g * g) / (4.0 * PI * d * d.sqrt())
}
/// wdir=進行方向 に対して散乱方向を引く
pub fn hg_sample(wdir: V3, g: f32, u: V2) -> V3 {
    let c = if g.abs() < 1e-3 {
        1.0 - 2.0 * u.x
    } else {
        let s = (1.0 - g * g) / (1.0 - g + 2.0 * g * u.x);
        (1.0 + g * g - s * s) / (2.0 * g)
    };
    let s = ssqrt(1.0 - c * c);
    let (sp, cp) = (TAU * u.y).sin_cos();
    Frame::from_n(wdir).to_world(v3(s * cp, s * sp, c))
}

#[cfg(test)]
mod tests {
    use super::*;
    fn check(eval: impl Fn(V3) -> (Rgb, f32), sample: impl Fn(&mut Rng) -> Option<Sample>, name: &str) -> f32 {
        let mut r = Rng::new(5);
        // pdf の積分 ≈ 標本化の成功率
        let n = 400_000;
        let mut pi = 0.0f64;
        let mut fi = 0.0f64;
        for _ in 0..n {
            let w = r.dir();
            let (f, p) = eval(w);
            pi += p as f64 * 4.0 * PI as f64 / n as f64;
            fi += f.lum() as f64 * 4.0 * PI as f64 / n as f64;
        }
        let mut ok = 0;
        let mut fs = 0.0f64;
        for _ in 0..n {
            if let Some(s) = sample(&mut r) {
                ok += 1;
                fs += s.w.lum() as f64 / n as f64;
            }
        }
        let acc = ok as f64 / n as f64;
        eprintln!("{name}: pdf積分={pi:.3} 採択={acc:.3} f積分={fi:.3} 標本平均={fs:.3}");
        assert!((pi - acc).abs() < 0.06, "{name} pdf");
        assert!((fi - fs).abs() < 0.03 * fi.max(0.2) + 0.01, "{name} f");
        fs as f32
    }
    #[test]
    fn bsdf_consistency() {
        let wo = v3(0.5, 0.2, 0.75).norm();
        let a = oklch(0.8, 0.05, 60.).albedo();
        let mut p = Principled::matte(a, V3::Z);
        p.rough = 0.4;
        p.coat = 0.5;
        p.coat_rough = 0.3;
        p.sheen = 0.3;
        p.back_w = 0.3;
        p.aniso = 0.5;
        let e = check(|w| p.eval(wo, w), |r| p.sample(wo, r.f(), v2(r.f(), r.f())), "principled");
        assert!(e < 1.0);
        for eta in [1.31, 1.0 / 1.31] {
            let d = Dielectric { rough: 0.45, ior: 1.31, ns: V3::Z, frost: 0.0, frost_col: a, frost_back: 0.5, tint: Rgb::ONE };
            let e = check(|w| d.eval(wo, w, eta), |r| d.sample(wo, r.f(), v2(r.f(), r.f()), eta), "dielectric");
            assert!(e <= 1.01);
        }
        let h = Hair { h: 0.3, sigma_a: Hair::sigma_from(a, 0.3), beta_m: 0.3, beta_n: 0.3, alpha: 0.035 };
        let he = h.prepare(wo);
        let e = check(|w| he.eval(w), |r| he.sample(r.f(), v2(r.f(), r.f()), r.f()), "hair");
        assert!(e > 0.5 && e <= 1.02);
    }
}
