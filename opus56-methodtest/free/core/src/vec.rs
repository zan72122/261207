// 三次元ベクトルと基底。単位は全てメートル。
use std::ops::*;
#[derive(Clone, Copy, Default, Debug, PartialEq)]
#[repr(C)]
pub struct V3 { pub x: f32, pub y: f32, pub z: f32 }
#[inline(always)]
pub const fn v3(x: f32, y: f32, z: f32) -> V3 { V3 { x, y, z } }
pub const ZERO: V3 = v3(0.0, 0.0, 0.0);
pub const ONE: V3 = v3(1.0, 1.0, 1.0);
impl Add for V3 { type Output = V3; #[inline(always)] fn add(self, b: V3) -> V3 { v3(self.x + b.x, self.y + b.y, self.z + b.z) } }
impl Sub for V3 { type Output = V3; #[inline(always)] fn sub(self, b: V3) -> V3 { v3(self.x - b.x, self.y - b.y, self.z - b.z) } }
impl Mul for V3 { type Output = V3; #[inline(always)] fn mul(self, b: V3) -> V3 { v3(self.x * b.x, self.y * b.y, self.z * b.z) } }
impl Div for V3 { type Output = V3; #[inline(always)] fn div(self, b: V3) -> V3 { v3(self.x / b.x, self.y / b.y, self.z / b.z) } }
impl Mul<f32> for V3 { type Output = V3; #[inline(always)] fn mul(self, b: f32) -> V3 { v3(self.x * b, self.y * b, self.z * b) } }
impl Div<f32> for V3 { type Output = V3; #[inline(always)] fn div(self, b: f32) -> V3 { self * (1.0 / b) } }
impl Neg for V3 { type Output = V3; #[inline(always)] fn neg(self) -> V3 { v3(-self.x, -self.y, -self.z) } }
impl AddAssign for V3 { #[inline(always)] fn add_assign(&mut self, b: V3) { *self = *self + b } }
impl MulAssign for V3 { #[inline(always)] fn mul_assign(&mut self, b: V3) { *self = *self * b } }
impl MulAssign<f32> for V3 { #[inline(always)] fn mul_assign(&mut self, b: f32) { *self = *self * b } }
impl V3 {
    #[inline(always)] pub fn dot(self, b: V3) -> f32 { self.x * b.x + self.y * b.y + self.z * b.z }
    #[inline(always)] pub fn cross(self, b: V3) -> V3 { v3(self.y * b.z - self.z * b.y, self.z * b.x - self.x * b.z, self.x * b.y - self.y * b.x) }
    #[inline(always)] pub fn len2(self) -> f32 { self.dot(self) }
    #[inline(always)] pub fn len(self) -> f32 { self.len2().sqrt() }
    #[inline(always)] pub fn norm(self) -> V3 { let l = self.len2(); if l > 1e-30 { self * (1.0 / l.sqrt()) } else { v3(0.0, 0.0, 1.0) } }
    #[inline(always)] pub fn lum(self) -> f32 { 0.2126 * self.x + 0.7152 * self.y + 0.0722 * self.z }
    #[inline(always)] pub fn maxc(self) -> f32 { self.x.max(self.y).max(self.z) }
    #[inline(always)] pub fn min(self, b: V3) -> V3 { v3(self.x.min(b.x), self.y.min(b.y), self.z.min(b.z)) }
    #[inline(always)] pub fn max(self, b: V3) -> V3 { v3(self.x.max(b.x), self.y.max(b.y), self.z.max(b.z)) }
    #[inline(always)] pub fn exp(self) -> V3 { v3(self.x.exp(), self.y.exp(), self.z.exp()) }
    #[inline(always)] pub fn get(self, i: usize) -> f32 { match i { 0 => self.x, 1 => self.y, _ => self.z } }
    #[inline(always)] pub fn finite(self) -> bool { self.x.is_finite() && self.y.is_finite() && self.z.is_finite() }
    #[inline(always)] pub fn lerp(self, b: V3, t: f32) -> V3 { self + (b - self) * t }
    pub fn from(a: [f32; 3]) -> V3 { v3(a[0], a[1], a[2]) }
}
#[inline(always)]
pub fn onb(n: V3) -> (V3, V3) {
    let s = if n.z >= 0.0 { 1.0f32 } else { -1.0 };
    let a = -1.0 / (s + n.z);
    let b = n.x * n.y * a;
    (v3(1.0 + s * n.x * n.x * a, s * b, -s * n.x), v3(b, s + n.y * n.y * a, -n.y))
}
#[inline(always)] pub fn reflect(d: V3, n: V3) -> V3 { d - n * (2.0 * d.dot(n)) }
#[inline(always)] pub fn smooth(a: f32, b: f32, x: f32) -> f32 { let t = ((x - a) / (b - a)).clamp(0.0, 1.0); t * t * (3.0 - 2.0 * t) }
/// 3x4 アフィン（行優先）
#[derive(Clone, Copy, Debug)]
pub struct M34(pub [f32; 12]);
impl M34 {
    #[inline(always)] pub fn pt(&self, p: V3) -> V3 { let m = &self.0; v3(m[0]*p.x+m[1]*p.y+m[2]*p.z+m[3], m[4]*p.x+m[5]*p.y+m[6]*p.z+m[7], m[8]*p.x+m[9]*p.y+m[10]*p.z+m[11]) }
    #[inline(always)] pub fn dir(&self, p: V3) -> V3 { let m = &self.0; v3(m[0]*p.x+m[1]*p.y+m[2]*p.z, m[4]*p.x+m[5]*p.y+m[6]*p.z, m[8]*p.x+m[9]*p.y+m[10]*p.z) }
    /// 自分が逆行列のとき、法線を順方向へ運ぶ（逆転置）
    #[inline(always)] pub fn tdir(&self, p: V3) -> V3 { let m = &self.0; v3(m[0]*p.x+m[4]*p.y+m[8]*p.z, m[1]*p.x+m[5]*p.y+m[9]*p.z, m[2]*p.x+m[6]*p.y+m[10]*p.z) }
    pub fn inv(&self) -> M34 {
        let m: Vec<f64> = self.0.iter().map(|&x| x as f64).collect();
        let (a,b,c,d,e,f,g,h,i) = (m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]);
        let det = a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
        let k = 1.0/det;
        let r = [(e*i-f*h)*k,(c*h-b*i)*k,(b*f-c*e)*k,(f*g-d*i)*k,(a*i-c*g)*k,(c*d-a*f)*k,(d*h-e*g)*k,(b*g-a*h)*k,(a*e-b*d)*k];
        let t = [m[3],m[7],m[11]];
        let q = |j: usize| -(r[j*3]*t[0]+r[j*3+1]*t[1]+r[j*3+2]*t[2]);
        M34([r[0] as f32,r[1] as f32,r[2] as f32,q(0) as f32,r[3] as f32,r[4] as f32,r[5] as f32,q(1) as f32,r[6] as f32,r[7] as f32,r[8] as f32,q(2) as f32])
    }
}
