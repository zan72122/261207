//! 色。**表面色と光の色は OKLCH からしか作れない**ように型で縛る。
//! `Albedo` と `Radiance` の中身は非公開で、このファイルの外から生の RGB を入れる道はない。
use crate::math::{lerp, sat};
use std::ops::*;

/// OKLCH（L:0..1, C, H:度）
#[derive(Copy, Clone, Debug, PartialEq)]
pub struct Oklch {
    pub l: f32,
    pub c: f32,
    pub h: f32,
}
pub const fn oklch(l: f32, c: f32, h: f32) -> Oklch {
    Oklch { l, c, h }
}

/// 計算用の線形 sRGB。輸送計算（重み・透過率）に使う。
#[derive(Copy, Clone, Debug, PartialEq, Default)]
#[repr(C)]
pub struct Rgb {
    pub r: f32,
    pub g: f32,
    pub b: f32,
}
#[inline(always)]
pub const fn rgb(r: f32, g: f32, b: f32) -> Rgb {
    Rgb { r, g, b }
}
macro_rules! rop {
    ($tr:ident,$f:ident,$op:tt) => {
        impl $tr for Rgb { type Output=Rgb; #[inline(always)] fn $f(self,o:Rgb)->Rgb{ rgb(self.r $op o.r,self.g $op o.g,self.b $op o.b)} }
        impl $tr<f32> for Rgb { type Output=Rgb; #[inline(always)] fn $f(self,o:f32)->Rgb{ rgb(self.r $op o,self.g $op o,self.b $op o)} }
    };
}
rop!(Add, add, +);
rop!(Sub, sub, -);
rop!(Mul, mul, *);
rop!(Div, div, /);
impl AddAssign for Rgb {
    #[inline(always)]
    fn add_assign(&mut self, o: Rgb) {
        *self = *self + o
    }
}
impl MulAssign for Rgb {
    #[inline(always)]
    fn mul_assign(&mut self, o: Rgb) {
        *self = *self * o
    }
}
impl MulAssign<f32> for Rgb {
    #[inline(always)]
    fn mul_assign(&mut self, o: f32) {
        *self = *self * o
    }
}
impl Rgb {
    pub const ZERO: Rgb = rgb(0., 0., 0.);
    pub const ONE: Rgb = rgb(1., 1., 1.);
    #[inline(always)]
    pub const fn splat(a: f32) -> Rgb {
        rgb(a, a, a)
    }
    #[inline(always)]
    pub fn max_e(self) -> f32 {
        self.r.max(self.g).max(self.b)
    }
    #[inline(always)]
    pub fn min_e(self) -> f32 {
        self.r.min(self.g).min(self.b)
    }
    #[inline(always)]
    pub fn avg(self) -> f32 {
        (self.r + self.g + self.b) * (1.0 / 3.0)
    }
    #[inline(always)]
    pub fn lum(self) -> f32 {
        0.2126 * self.r + 0.7152 * self.g + 0.0722 * self.b
    }
    #[inline(always)]
    pub fn exp(self) -> Rgb {
        rgb(self.r.exp(), self.g.exp(), self.b.exp())
    }
    #[inline(always)]
    pub fn map(self, f: impl Fn(f32) -> f32) -> Rgb {
        rgb(f(self.r), f(self.g), f(self.b))
    }
    #[inline(always)]
    pub fn lerp(self, o: Rgb, t: f32) -> Rgb {
        self + (o - self) * t
    }
    #[inline(always)]
    pub fn get(self, i: usize) -> f32 {
        match i {
            0 => self.r,
            1 => self.g,
            _ => self.b,
        }
    }
    #[inline(always)]
    pub fn is_finite(self) -> bool {
        (self.r + self.g + self.b).is_finite()
    }
    #[inline(always)]
    pub fn is_zero(self) -> bool {
        self.r <= 0.0 && self.g <= 0.0 && self.b <= 0.0
    }
}

pub fn oklab_to_rgb(l: f32, a: f32, b: f32) -> Rgb {
    let l_ = l + 0.396_337_78 * a + 0.215_803_76 * b;
    let m_ = l - 0.105_561_346 * a - 0.063_854_17 * b;
    let s_ = l - 0.089_484_18 * a - 1.291_485_5 * b;
    let (l, m, s) = (l_ * l_ * l_, m_ * m_ * m_, s_ * s_ * s_);
    rgb(
        4.076_741_7 * l - 3.307_711_6 * m + 0.230_969_94 * s,
        -1.268_438 * l + 2.609_757_4 * m - 0.341_319_38 * s,
        -0.004_196_086_3 * l - 0.703_418_6 * m + 1.707_614_7 * s,
    )
}
pub fn rgb_to_oklab(c: Rgb) -> (f32, f32, f32) {
    let l = 0.412_221_46 * c.r + 0.536_332_55 * c.g + 0.051_445_995 * c.b;
    let m = 0.211_903_5 * c.r + 0.680_699_5 * c.g + 0.107_396_96 * c.b;
    let s = 0.088_302_46 * c.r + 0.281_718_85 * c.g + 0.629_978_7 * c.b;
    let (l, m, s) = (l.max(0.).cbrt(), m.max(0.).cbrt(), s.max(0.).cbrt());
    (
        0.210_454_26 * l + 0.793_617_8 * m - 0.004_072_047 * s,
        1.977_998_5 * l - 2.428_592_2 * m + 0.450_593_7 * s,
        0.025_904_037 * l + 0.782_771_77 * m - 0.808_675_77 * s,
    )
}
impl Oklch {
    fn raw(self) -> Rgb {
        let h = self.h.to_radians();
        oklab_to_rgb(self.l, self.c * h.cos(), self.c * h.sin())
    }
    /// sRGB に収まるまで彩度だけを下げる
    pub fn to_rgb(self) -> Rgb {
        let inside = |c: Rgb| c.min_e() >= -1e-4 && c.max_e() <= 1.0001;
        let c0 = self.raw();
        if inside(c0) {
            return c0.map(|x| x.clamp(0.0, 1.0));
        }
        let (mut lo, mut hi) = (0.0, self.c);
        for _ in 0..18 {
            let m = 0.5 * (lo + hi);
            if inside(Oklch { c: m, ..self }.raw()) { lo = m } else { hi = m }
        }
        Oklch { c: lo, ..self }.raw().map(|x| x.clamp(0.0, 1.0))
    }
    /// 表面色にする
    pub fn albedo(self) -> Albedo {
        Albedo(self.to_rgb().map(|x| x.clamp(0.002, 0.985)))
    }
    /// 光にする。輝度が `power` になるよう正規化した色×強さ
    pub fn light(self, power: f32) -> Radiance {
        let c = self.to_rgb();
        Radiance(c * (power / c.lum().max(1e-4)))
    }
    pub fn mix(self, o: Oklch, t: f32) -> Oklch {
        let (h0, h1) = (self.h.to_radians(), o.h.to_radians());
        let a = lerp(self.c * h0.cos(), o.c * h1.cos(), t);
        let b = lerp(self.c * h0.sin(), o.c * h1.sin(), t);
        Oklch { l: lerp(self.l, o.l, t), c: a.hypot(b), h: b.atan2(a).to_degrees() }
    }
    pub fn from_rgb(c: Rgb) -> Oklch {
        let (l, a, b) = rgb_to_oklab(c);
        Oklch { l, c: a.hypot(b), h: b.atan2(a).to_degrees().rem_euclid(360.0) }
    }
}
/// 反射率。OKLCH 由来であることが型で保証される。
#[derive(Copy, Clone, Debug, PartialEq)]
pub struct Albedo(Rgb);
impl Albedo {
    #[inline(always)]
    pub fn get(self) -> Rgb {
        self.0
    }
    #[inline(always)]
    pub fn mix(self, o: Albedo, t: f32) -> Albedo {
        Albedo(self.0.lerp(o.0, sat(t)))
    }
    /// 明るさだけを変える（色相は保つ）
    #[inline(always)]
    pub fn shade(self, k: f32) -> Albedo {
        Albedo((self.0 * k).map(|x| x.clamp(0.0015, 0.985)))
    }
    #[inline(always)]
    pub fn tint(self, o: Albedo) -> Albedo {
        Albedo(self.0 * o.0)
    }
}
/// 放射輝度。OKLCH 由来。
#[derive(Copy, Clone, Debug, PartialEq)]
pub struct Radiance(Rgb);
impl Radiance {
    pub const NONE: Radiance = Radiance(Rgb::ZERO);
    #[inline(always)]
    pub fn get(self) -> Rgb {
        self.0
    }
    #[inline(always)]
    pub fn scale(self, k: f32) -> Radiance {
        Radiance(self.0 * k)
    }
    pub fn mix(self, o: Radiance, t: f32) -> Radiance {
        Radiance(self.0.lerp(o.0, sat(t)))
    }
}
/// 透過色から吸収係数 [1/m] を作る。「厚さ d メートルでこの色になる」
pub fn absorb(c: Oklch, d: f32) -> Rgb {
    c.to_rgb().map(|x| -(x.clamp(0.002, 0.9995)).ln() / d)
}
pub fn srgb_encode(x: f32) -> f32 {
    if x <= 0.003_130_8 { 12.92 * x } else { 1.055 * x.powf(1.0 / 2.4) - 0.055 }
}
pub fn srgb_decode(x: f32) -> f32 {
    if x <= 0.040_45 { x / 12.92 } else { ((x + 0.055) / 1.055).powf(2.4) }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn oklch_roundtrip() {
        for c in [oklch(0.7, 0.1, 30.), oklch(0.5, 0.05, 250.), oklch(0.9, 0.03, 100.)] {
            let d = Oklch::from_rgb(c.to_rgb());
            assert!((c.l - d.l).abs() < 2e-3 && (c.c - d.c).abs() < 2e-3 && (c.h - d.h).abs() < 1.0, "{c:?} {d:?}");
        }
    }
    #[test]
    fn gamut_mapping_keeps_range() {
        let c = oklch(0.6, 0.4, 140.).to_rgb();
        assert!(c.min_e() >= 0.0 && c.max_e() <= 1.0);
    }
}
