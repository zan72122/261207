//! 最小限のベクトル計算
use std::ops::*;
#[derive(Clone, Copy, Debug, Default, PartialEq)]
#[repr(C)]
pub struct V3 { pub x: f32, pub y: f32, pub z: f32 }
#[inline(always)] pub const fn v3(x: f32, y: f32, z: f32) -> V3 { V3 { x, y, z } }
#[inline(always)] pub const fn sp(s: f32) -> V3 { V3 { x: s, y: s, z: s } }
macro_rules! bin { ($t:ident,$f:ident,$o:tt) => {
    impl $t for V3 { type Output = V3; #[inline(always)] fn $f(self, b: V3) -> V3 { v3(self.x $o b.x, self.y $o b.y, self.z $o b.z) } }
    impl $t<f32> for V3 { type Output = V3; #[inline(always)] fn $f(self, b: f32) -> V3 { v3(self.x $o b, self.y $o b, self.z $o b) } }
} }
bin!(Add, add, +); bin!(Sub, sub, -); bin!(Mul, mul, *); bin!(Div, div, /);
impl Neg for V3 { type Output = V3; #[inline(always)] fn neg(self) -> V3 { v3(-self.x, -self.y, -self.z) } }
impl AddAssign for V3 { #[inline(always)] fn add_assign(&mut self, b: V3) { *self = *self + b } }
impl SubAssign for V3 { #[inline(always)] fn sub_assign(&mut self, b: V3) { *self = *self - b } }
impl MulAssign<f32> for V3 { #[inline(always)] fn mul_assign(&mut self, b: f32) { *self = *self * b } }
impl V3 {
    #[inline(always)] pub fn dot(self, b: V3) -> f32 { self.x * b.x + self.y * b.y + self.z * b.z }
    #[inline(always)] pub fn cross(self, b: V3) -> V3 { v3(self.y * b.z - self.z * b.y, self.z * b.x - self.x * b.z, self.x * b.y - self.y * b.x) }
    #[inline(always)] pub fn len2(self) -> f32 { self.dot(self) }
    #[inline(always)] pub fn len(self) -> f32 { self.len2().sqrt() }
    #[inline(always)] pub fn norm(self) -> V3 { let l = self.len(); if l > 1e-20 { self / l } else { v3(0., 1., 0.) } }
    #[inline(always)] pub fn min(self, b: V3) -> V3 { v3(self.x.min(b.x), self.y.min(b.y), self.z.min(b.z)) }
    #[inline(always)] pub fn max(self, b: V3) -> V3 { v3(self.x.max(b.x), self.y.max(b.y), self.z.max(b.z)) }
    #[inline(always)] pub fn abs(self) -> V3 { v3(self.x.abs(), self.y.abs(), self.z.abs()) }
    #[inline(always)] pub fn maxc(self) -> f32 { self.x.max(self.y).max(self.z) }
    #[inline(always)] pub fn get(self, i: usize) -> f32 { match i { 0 => self.x, 1 => self.y, _ => self.z } }
    #[inline(always)] pub fn mix(self, b: V3, t: f32) -> V3 { self + (b - self) * t }
    pub fn any_perp(self) -> V3 { if self.x.abs() < 0.6 { self.cross(v3(1., 0., 0.)).norm() } else { self.cross(v3(0., 1., 0.)).norm() } }
}
/// 3x3 回転（列ベクトル x,y,z ＝ ローカル軸のワールド表現）
#[derive(Clone, Copy, Debug)]
pub struct M3 { pub x: V3, pub y: V3, pub z: V3 }
impl M3 {
    pub const I: M3 = M3 { x: v3(1., 0., 0.), y: v3(0., 1., 0.), z: v3(0., 0., 1.) };
    #[inline(always)] pub fn mul(&self, v: V3) -> V3 { self.x * v.x + self.y * v.y + self.z * v.z }
    #[inline(always)] pub fn tmul(&self, v: V3) -> V3 { v3(self.x.dot(v), self.y.dot(v), self.z.dot(v)) }
    pub fn mm(&self, b: &M3) -> M3 { M3 { x: self.mul(b.x), y: self.mul(b.y), z: self.mul(b.z) } }
    pub fn rx(a: f32) -> M3 { let (s, c) = a.sin_cos(); M3 { x: v3(1., 0., 0.), y: v3(0., c, s), z: v3(0., -s, c) } }
    pub fn ry(a: f32) -> M3 { let (s, c) = a.sin_cos(); M3 { x: v3(c, 0., -s), y: v3(0., 1., 0.), z: v3(s, 0., c) } }
    pub fn rz(a: f32) -> M3 { let (s, c) = a.sin_cos(); M3 { x: v3(c, s, 0.), y: v3(-s, c, 0.), z: v3(0., 0., 1.) } }
    /// yaw→pitch→roll（度）
    pub fn euler(yaw: f32, pitch: f32, roll: f32) -> M3 { let d = std::f32::consts::PI / 180.; M3::ry(yaw * d).mm(&M3::rx(pitch * d)).mm(&M3::rz(roll * d)) }
    /// z軸を dir に、y をなるべく up に
    pub fn look(dir: V3, up: V3) -> M3 { let z = dir.norm(); let x = up.cross(z).norm(); M3 { x, y: z.cross(x), z } }
}
/// 回転＋一様拡大＋平行移動
#[derive(Clone, Copy, Debug)]
pub struct Xf { pub r: M3, pub s: f32, pub t: V3 }
impl Xf {
    pub const I: Xf = Xf { r: M3::I, s: 1., t: v3(0., 0., 0.) };
    #[inline(always)] pub fn p(&self, v: V3) -> V3 { self.r.mul(v) * self.s + self.t }
    #[inline(always)] pub fn inv(&self, v: V3) -> V3 { self.r.tmul(v - self.t) / self.s }
    #[inline(always)] pub fn dir(&self, v: V3) -> V3 { self.r.mul(v) }
    pub fn mm(&self, b: &Xf) -> Xf { Xf { r: self.r.mm(&b.r), s: self.s * b.s, t: self.p(b.t) } }
}
#[inline(always)] pub fn clamp(x: f32, a: f32, b: f32) -> f32 { x.max(a).min(b) }
#[inline(always)] pub fn sat(x: f32) -> f32 { clamp(x, 0., 1.) }
#[inline(always)] pub fn mix(a: f32, b: f32, t: f32) -> f32 { a + (b - a) * t }
#[inline(always)] pub fn smooth(a: f32, b: f32, x: f32) -> f32 { let t = sat((x - a) / (b - a)); t * t * (3. - 2. * t) }
/// OKLCH → 線形 sRGB
pub fn oklch(l: f32, c: f32, hdeg: f32) -> V3 {
    let h = hdeg.to_radians(); oklab(l, c * h.cos(), c * h.sin())
}
pub fn oklab(l: f32, a: f32, b: f32) -> V3 {
    let l_ = l + 0.3963377774 * a + 0.2158037573 * b; let m_ = l - 0.1055613458 * a - 0.0638541728 * b; let s_ = l - 0.0894841775 * a - 1.2914855480 * b;
    let (l3, m3, s3) = (l_ * l_ * l_, m_ * m_ * m_, s_ * s_ * s_);
    v3(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3, -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3, -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3).max(sp(0.0004))
}
pub fn to_oklab(c: V3) -> V3 {
    let l = (0.4122214708 * c.x + 0.5363325363 * c.y + 0.0514459929 * c.z).max(0.).cbrt();
    let m = (0.2119034982 * c.x + 0.6806995451 * c.y + 0.1073969566 * c.z).max(0.).cbrt();
    let s = (0.0883024619 * c.x + 0.2817188376 * c.y + 0.6299787005 * c.z).max(0.).cbrt();
    v3(0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)
}
/// OKLab 上で混色（色の溶け合わせは必ずここを通す）
pub fn cmix(a: V3, b: V3, t: f32) -> V3 { let q = to_oklab(a).mix(to_oklab(b), sat(t)); oklab(q.x, q.y, q.z) }
pub fn srgb(x: f32) -> f32 { let x = sat(x); if x < 0.0031308 { 12.92 * x } else { 1.055 * x.powf(1. / 2.4) - 0.055 } }
/// 決定的な乱数
#[derive(Clone)]
pub struct Rng(pub u64);
impl Rng {
    pub fn new(s: u64) -> Rng { let mut r = Rng(s.wrapping_mul(0x9E3779B97F4A7C15) ^ 0xD1B54A32D192ED03); r.next(); r.next(); r }
    #[inline] pub fn next(&mut self) -> u64 { self.0 = self.0.wrapping_add(0x9E3779B97F4A7C15); let mut z = self.0; z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9); z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB); z ^ (z >> 31) }
    #[inline] pub fn f(&mut self) -> f32 { (self.next() >> 40) as f32 / 16777216.0 }
    #[inline] pub fn r(&mut self, a: f32, b: f32) -> f32 { a + (b - a) * self.f() }
}
pub fn hash3(i: i32, j: i32, k: i32) -> f32 {
    let mut h = (i as u32).wrapping_mul(0x8da6b343) ^ (j as u32).wrapping_mul(0xd8163841) ^ (k as u32).wrapping_mul(0xcb1ab31f);
    h = (h ^ (h >> 15)).wrapping_mul(0x2c1b3c6d); h = (h ^ (h >> 12)).wrapping_mul(0x297a2d39); h ^= h >> 15; (h & 0xffffff) as f32 / 16777216.0
}
/// 値ノイズ（C2, -1..1）
pub fn noise(p: V3) -> f32 {
    let (ix, iy, iz) = (p.x.floor(), p.y.floor(), p.z.floor()); let (fx, fy, fz) = (p.x - ix, p.y - iy, p.z - iz);
    let q = |t: f32| t * t * t * (t * (t * 6. - 15.) + 10.); let (u, v, w) = (q(fx), q(fy), q(fz)); let (i, j, k) = (ix as i32, iy as i32, iz as i32);
    let c = |a, b, c| hash3(i + a, j + b, k + c);
    let x00 = mix(c(0, 0, 0), c(1, 0, 0), u); let x10 = mix(c(0, 1, 0), c(1, 1, 0), u); let x01 = mix(c(0, 0, 1), c(1, 0, 1), u); let x11 = mix(c(0, 1, 1), c(1, 1, 1), u);
    mix(mix(x00, x10, v), mix(x01, x11, v), w) * 2. - 1.
}
pub fn fbm(p: V3, o: u32) -> f32 { let mut a = 0.5; let mut s = 0.; let mut q = p; for _ in 0..o { s += a * noise(q); q = v3(q.y * 2.03 + 11.3, q.z * 2.03 - 7.1, q.x * 2.03 + 3.7); a *= 0.5 } s }
