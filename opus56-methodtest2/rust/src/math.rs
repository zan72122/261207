//! ベクトル・行列・座標系。描画は f32、大きさはメートル。
use std::ops::*;

#[derive(Copy, Clone, PartialEq, Debug, Default)]
#[repr(C)]
pub struct V3 {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}
#[inline(always)]
pub const fn v3(x: f32, y: f32, z: f32) -> V3 {
    V3 { x, y, z }
}
#[derive(Copy, Clone, PartialEq, Debug, Default)]
pub struct V2 {
    pub x: f32,
    pub y: f32,
}
#[inline(always)]
pub const fn v2(x: f32, y: f32) -> V2 {
    V2 { x, y }
}
macro_rules! bin {
    ($t:ident, $tr:ident, $f:ident, $op:tt, $($c:ident),*) => {
        impl $tr for $t { type Output=$t; #[inline(always)] fn $f(self,o:$t)->$t { $t{$($c:self.$c $op o.$c),*} } }
        impl $tr<f32> for $t { type Output=$t; #[inline(always)] fn $f(self,o:f32)->$t { $t{$($c:self.$c $op o),*} } }
    };
}
bin!(V3, Add, add, +, x, y, z);
bin!(V3, Sub, sub, -, x, y, z);
bin!(V3, Mul, mul, *, x, y, z);
bin!(V3, Div, div, /, x, y, z);
bin!(V2, Add, add, +, x, y);
bin!(V2, Sub, sub, -, x, y);
bin!(V2, Mul, mul, *, x, y);
bin!(V2, Div, div, /, x, y);
impl Mul<V3> for f32 {
    type Output = V3;
    #[inline(always)]
    fn mul(self, v: V3) -> V3 {
        v * self
    }
}
impl Neg for V3 {
    type Output = V3;
    #[inline(always)]
    fn neg(self) -> V3 {
        v3(-self.x, -self.y, -self.z)
    }
}
impl AddAssign for V3 {
    #[inline(always)]
    fn add_assign(&mut self, o: V3) {
        *self = *self + o
    }
}
impl SubAssign for V3 {
    #[inline(always)]
    fn sub_assign(&mut self, o: V3) {
        *self = *self - o
    }
}
impl MulAssign<f32> for V3 {
    #[inline(always)]
    fn mul_assign(&mut self, o: f32) {
        *self = *self * o
    }
}
impl std::iter::Sum for V3 {
    fn sum<I: Iterator<Item = V3>>(it: I) -> V3 {
        it.fold(V3::ZERO, |a, b| a + b)
    }
}
impl Index<usize> for V3 {
    type Output = f32;
    #[inline(always)]
    fn index(&self, i: usize) -> &f32 {
        match i {
            0 => &self.x,
            1 => &self.y,
            _ => &self.z,
        }
    }
}
impl V3 {
    pub const ZERO: V3 = v3(0., 0., 0.);
    pub const ONE: V3 = v3(1., 1., 1.);
    pub const X: V3 = v3(1., 0., 0.);
    pub const Y: V3 = v3(0., 1., 0.);
    pub const Z: V3 = v3(0., 0., 1.);
    #[inline(always)]
    pub const fn splat(a: f32) -> V3 {
        v3(a, a, a)
    }
    #[inline(always)]
    pub fn dot(self, o: V3) -> f32 {
        self.x * o.x + self.y * o.y + self.z * o.z
    }
    #[inline(always)]
    pub fn cross(self, o: V3) -> V3 {
        v3(self.y * o.z - self.z * o.y, self.z * o.x - self.x * o.z, self.x * o.y - self.y * o.x)
    }
    #[inline(always)]
    pub fn len2(self) -> f32 {
        self.dot(self)
    }
    #[inline(always)]
    pub fn len(self) -> f32 {
        self.len2().sqrt()
    }
    #[inline(always)]
    pub fn norm(self) -> V3 {
        let l = self.len2();
        if l > 1e-30 { self * (1.0 / l.sqrt()) } else { V3::Y }
    }
    #[inline(always)]
    pub fn min(self, o: V3) -> V3 {
        v3(self.x.min(o.x), self.y.min(o.y), self.z.min(o.z))
    }
    #[inline(always)]
    pub fn max(self, o: V3) -> V3 {
        v3(self.x.max(o.x), self.y.max(o.y), self.z.max(o.z))
    }
    #[inline(always)]
    pub fn abs(self) -> V3 {
        v3(self.x.abs(), self.y.abs(), self.z.abs())
    }
    #[inline(always)]
    pub fn floor(self) -> V3 {
        v3(self.x.floor(), self.y.floor(), self.z.floor())
    }
    #[inline(always)]
    pub fn max_e(self) -> f32 {
        self.x.max(self.y).max(self.z)
    }
    #[inline(always)]
    pub fn min_e(self) -> f32 {
        self.x.min(self.y).min(self.z)
    }
    #[inline(always)]
    pub fn lerp(self, o: V3, t: f32) -> V3 {
        self + (o - self) * t
    }
    #[inline(always)]
    pub fn is_finite(self) -> bool {
        self.x.is_finite() && self.y.is_finite() && self.z.is_finite()
    }
    /// 法線 n 回りに反射（self は面から離れる向き）
    #[inline(always)]
    pub fn reflect(self, n: V3) -> V3 {
        n * (2.0 * self.dot(n)) - self
    }
    #[inline(always)]
    pub fn mirror_x(self) -> V3 {
        v3(-self.x, self.y, self.z)
    }
    #[inline(always)]
    pub fn arr(self) -> [f32; 3] {
        [self.x, self.y, self.z]
    }
    #[inline(always)]
    pub fn from_arr(a: [f32; 3]) -> V3 {
        v3(a[0], a[1], a[2])
    }
}
impl V2 {
    #[inline(always)]
    pub fn dot(self, o: V2) -> f32 {
        self.x * o.x + self.y * o.y
    }
    #[inline(always)]
    pub fn len(self) -> f32 {
        self.dot(self).sqrt()
    }
    #[inline(always)]
    pub fn norm(self) -> V2 {
        self * (1.0 / self.len().max(1e-20))
    }
    #[inline(always)]
    pub fn lerp(self, o: V2, t: f32) -> V2 {
        self + (o - self) * t
    }
    #[inline(always)]
    pub fn perp(self) -> V2 {
        v2(-self.y, self.x)
    }
}

#[inline(always)]
pub fn lerp(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}
#[inline(always)]
pub fn sat(x: f32) -> f32 {
    x.clamp(0.0, 1.0)
}
/// e0→e1 の滑らかな段差。e0>e1 なら下り坂。
#[inline(always)]
pub fn sstep(e0: f32, e1: f32, x: f32) -> f32 {
    let t = sat((x - e0) / (e1 - e0));
    t * t * (3.0 - 2.0 * t)
}
#[inline(always)]
pub fn sq(x: f32) -> f32 {
    x * x
}
/// ガウスの山 (幅 w で 1/e)
#[inline(always)]
pub fn bump(x: f32, w: f32) -> f32 {
    (-(x / w) * (x / w)).exp()
}
pub const PI: f32 = std::f32::consts::PI;
pub const TAU: f32 = std::f32::consts::TAU;

/// 正規直交基底。w が法線。
#[derive(Copy, Clone, Debug)]
pub struct Frame {
    pub u: V3,
    pub v: V3,
    pub w: V3,
}
impl Frame {
    #[inline]
    pub fn from_n(n: V3) -> Frame {
        let s = 1f32.copysign(n.z);
        let a = -1.0 / (s + n.z);
        let b = n.x * n.y * a;
        Frame { u: v3(1.0 + s * n.x * n.x * a, s * b, -s * n.x), v: v3(b, s + n.y * n.y * a, -n.y), w: n }
    }
    /// 法線 n と、できるだけ t に沿う接線 u
    #[inline]
    pub fn from_nt(n: V3, t: V3) -> Frame {
        let u = t - n * n.dot(t);
        if u.len2() < 1e-12 {
            return Frame::from_n(n);
        }
        let u = u.norm();
        Frame { u, v: n.cross(u), w: n }
    }
    #[inline(always)]
    pub fn to_local(&self, a: V3) -> V3 {
        v3(a.dot(self.u), a.dot(self.v), a.dot(self.w))
    }
    #[inline(always)]
    pub fn to_world(&self, a: V3) -> V3 {
        self.u * a.x + self.v * a.y + self.w * a.z
    }
}

/// 列ベクトル表現の 3x3
#[derive(Copy, Clone, Debug, PartialEq)]
pub struct M3 {
    pub c: [V3; 3],
}
impl M3 {
    pub const ID: M3 = M3 { c: [V3::X, V3::Y, V3::Z] };
    #[inline(always)]
    pub fn mulv(&self, v: V3) -> V3 {
        self.c[0] * v.x + self.c[1] * v.y + self.c[2] * v.z
    }
    #[inline(always)]
    pub fn tmulv(&self, v: V3) -> V3 {
        v3(self.c[0].dot(v), self.c[1].dot(v), self.c[2].dot(v))
    }
    pub fn mul(&self, o: &M3) -> M3 {
        M3 { c: [self.mulv(o.c[0]), self.mulv(o.c[1]), self.mulv(o.c[2])] }
    }
    pub fn transpose(&self) -> M3 {
        let c = self.c;
        M3 { c: [v3(c[0].x, c[1].x, c[2].x), v3(c[0].y, c[1].y, c[2].y), v3(c[0].z, c[1].z, c[2].z)] }
    }
    pub fn det(&self) -> f32 {
        self.c[0].dot(self.c[1].cross(self.c[2]))
    }
    pub fn inverse(&self) -> M3 {
        let d = 1.0 / self.det();
        let r0 = self.c[1].cross(self.c[2]) * d;
        let r1 = self.c[2].cross(self.c[0]) * d;
        let r2 = self.c[0].cross(self.c[1]) * d;
        M3 { c: [r0, r1, r2] }.transpose()
    }
    pub fn rot(axis: V3, ang: f32) -> M3 {
        let a = axis.norm();
        let (s, c) = ang.sin_cos();
        let f = |v: V3| v * c + a.cross(v) * s + a * (a.dot(v) * (1.0 - c));
        M3 { c: [f(V3::X), f(V3::Y), f(V3::Z)] }
    }
    /// a を b に重ねる最短回転
    pub fn rot_between(a: V3, b: V3) -> M3 {
        let (a, b) = (a.norm(), b.norm());
        let ax = a.cross(b);
        let s = ax.len();
        let c = a.dot(b);
        if s < 1e-6 {
            return if c > 0.0 { M3::ID } else { M3::rot(Frame::from_n(a).u, PI) };
        }
        M3::rot(ax, s.atan2(c))
    }
    pub fn scale(s: V3) -> M3 {
        M3 { c: [V3::X * s.x, V3::Y * s.y, V3::Z * s.z] }
    }
}
/// アフィン変換
#[derive(Copy, Clone, Debug, PartialEq)]
pub struct Xf {
    pub m: M3,
    pub t: V3,
}
impl Xf {
    pub const ID: Xf = Xf { m: M3::ID, t: V3::ZERO };
    pub fn translate(t: V3) -> Xf {
        Xf { m: M3::ID, t }
    }
    pub fn rot_about(p: V3, axis: V3, ang: f32) -> Xf {
        let m = M3::rot(axis, ang);
        Xf { m, t: p - m.mulv(p) }
    }
    pub fn new(m: M3, t: V3) -> Xf {
        Xf { m, t }
    }
    #[inline(always)]
    pub fn p(&self, p: V3) -> V3 {
        self.m.mulv(p) + self.t
    }
    #[inline(always)]
    pub fn v(&self, v: V3) -> V3 {
        self.m.mulv(v)
    }
    pub fn mul(&self, o: &Xf) -> Xf {
        Xf { m: self.m.mul(&o.m), t: self.p(o.t) }
    }
    pub fn inverse(&self) -> Xf {
        let m = self.m.inverse();
        Xf { m, t: -m.mulv(self.t) }
    }
}

#[derive(Copy, Clone, Debug)]
pub struct Aabb {
    pub lo: V3,
    pub hi: V3,
}
impl Aabb {
    pub const EMPTY: Aabb = Aabb { lo: V3::splat(f32::INFINITY), hi: V3::splat(f32::NEG_INFINITY) };
    #[inline(always)]
    pub fn add(&mut self, p: V3) {
        self.lo = self.lo.min(p);
        self.hi = self.hi.max(p);
    }
    #[inline(always)]
    pub fn join(&self, o: &Aabb) -> Aabb {
        Aabb { lo: self.lo.min(o.lo), hi: self.hi.max(o.hi) }
    }
    #[inline(always)]
    pub fn area(&self) -> f32 {
        let d = (self.hi - self.lo).max(V3::ZERO);
        2.0 * (d.x * d.y + d.y * d.z + d.z * d.x)
    }
    #[inline(always)]
    pub fn center(&self) -> V3 {
        (self.lo + self.hi) * 0.5
    }
    pub fn pad(&self, e: f32) -> Aabb {
        Aabb { lo: self.lo - V3::splat(e), hi: self.hi + V3::splat(e) }
    }
    pub fn of(ps: &[V3]) -> Aabb {
        let mut b = Aabb::EMPTY;
        for &p in ps {
            b.add(p)
        }
        b
    }
}

#[derive(Copy, Clone, Debug)]
pub struct Ray {
    pub o: V3,
    pub d: V3,
    pub tmin: f32,
    pub tmax: f32,
}
impl Ray {
    #[inline(always)]
    pub fn new(o: V3, d: V3) -> Ray {
        Ray { o, d, tmin: 0.0, tmax: f32::INFINITY }
    }
    #[inline(always)]
    pub fn at(&self, t: f32) -> V3 {
        self.o + self.d * t
    }
}
/// 自己交差を避けて面から浮かせる（大きさに比例した微小量）
#[inline(always)]
pub fn offset(p: V3, ng: V3, d: V3) -> V3 {
    let e = 1e-6 * (1.0 + p.abs().max_e()) * 4.0;
    if ng.dot(d) > 0.0 { p + ng * e } else { p - ng * e }
}

/// Catmull-Rom 補間（中心化）: 点列を滑らかに通る
pub fn catmull(p: &[V3], t: f32) -> V3 {
    let n = p.len();
    if n == 1 {
        return p[0];
    }
    let t = t.clamp(0.0, 1.0) * (n - 1) as f32;
    let i = (t.floor() as usize).min(n - 2);
    let f = t - i as f32;
    let p1 = p[i];
    let p2 = p[i + 1];
    let p0 = if i > 0 { p[i - 1] } else { p1 * 2.0 - p2 };
    let p3 = if i + 2 < n { p[i + 2] } else { p2 * 2.0 - p1 };
    let f2 = f * f;
    let f3 = f2 * f;
    (p1 * 2.0 + (p2 - p0) * f + (p0 * 2.0 - p1 * 5.0 + p2 * 4.0 - p3) * f2 + (p1 * 3.0 - p0 - p2 * 3.0 + p3) * f3) * 0.5
}
/// 折れ線関数の滑らか補間（単調3次エルミート）
pub fn curve1(k: &[(f32, f32)], x: f32) -> f32 {
    let n = k.len();
    if x <= k[0].0 {
        return k[0].1;
    }
    if x >= k[n - 1].0 {
        return k[n - 1].1;
    }
    let i = k.iter().rposition(|a| a.0 <= x).unwrap().min(n - 2);
    let slope = |j: usize| (k[j + 1].1 - k[j].1) / (k[j + 1].0 - k[j].0);
    let tan = |j: usize| -> f32 {
        if j == 0 {
            slope(0)
        } else if j == n - 1 {
            slope(n - 2)
        } else {
            let (a, b) = (slope(j - 1), slope(j));
            if a * b <= 0.0 { 0.0 } else { 2.0 * a * b / (a + b) }
        }
    };
    let h = k[i + 1].0 - k[i].0;
    let t = (x - k[i].0) / h;
    let (t2, t3) = (t * t, t * t * t);
    (2. * t3 - 3. * t2 + 1.) * k[i].1 + (t3 - 2. * t2 + t) * h * tan(i) + (-2. * t3 + 3. * t2) * k[i + 1].1 + (t3 - t2) * h * tan(i + 1)
}

/// 線分 ab への最近点の係数と距離
#[inline(always)]
pub fn seg_closest(p: V3, a: V3, b: V3) -> (f32, f32) {
    let ab = b - a;
    let t = sat((p - a).dot(ab) / ab.len2().max(1e-20));
    (t, (p - a - ab * t).len())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn frame_orthonormal() {
        for n in [v3(0.3, -0.5, 0.8).norm(), v3(0., 0., -1.), V3::Y] {
            let f = Frame::from_n(n);
            assert!(f.u.dot(f.v).abs() < 1e-5 && (f.u.cross(f.v) - n).len() < 1e-5);
        }
    }
    #[test]
    fn inverse_roundtrip() {
        let x = Xf::new(M3::rot(v3(1., 2., 3.), 0.7).mul(&M3::scale(v3(1., 2., 0.5))), v3(4., 5., 6.));
        let p = v3(0.1, 0.2, 0.3);
        assert!((x.inverse().p(x.p(p)) - p).len() < 1e-5);
    }
}
