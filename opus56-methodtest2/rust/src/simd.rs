//! 8並列 f32。このプロジェクトの `unsafe` はすべてこのファイルに閉じ込める。
//! `.cargo/config.toml` が x86-64-v3 を指定するので AVX2/FMA は常に有効（下の compile_error で保証）。
#[cfg(not(all(target_feature = "avx2", target_feature = "fma")))]
compile_error!("AVX2+FMA が必要です: .cargo/config.toml の target-cpu=x86-64-v3 を有効にしてください");

use std::arch::x86_64::*;
use std::ops::*;

#[derive(Copy, Clone)]
#[repr(transparent)]
pub struct F8(__m256);

/// 32バイト境界の [f32;8]
#[derive(Copy, Clone, Debug)]
#[repr(C, align(32))]
pub struct A8(pub [f32; 8]);
impl A8 {
    pub const ZERO: A8 = A8([0.0; 8]);
    #[inline(always)]
    pub fn load(&self) -> F8 {
        // 安全性: A8 は align(32) なので整列ロードできる
        F8(unsafe { _mm256_load_ps(self.0.as_ptr()) })
    }
}
macro_rules! op {
    ($tr:ident,$f:ident,$i:ident) => {
        impl $tr for F8 { type Output=F8; #[inline(always)] fn $f(self,o:F8)->F8{ F8(unsafe{$i(self.0,o.0)}) } }
    };
}
op!(Add, add, _mm256_add_ps);
op!(Sub, sub, _mm256_sub_ps);
op!(Mul, mul, _mm256_mul_ps);
op!(Div, div, _mm256_div_ps);
op!(BitAnd, bitand, _mm256_and_ps);
impl F8 {
    #[inline(always)]
    pub fn splat(a: f32) -> F8 {
        F8(unsafe { _mm256_set1_ps(a) })
    }
    #[inline(always)]
    pub fn zero() -> F8 {
        F8(unsafe { _mm256_setzero_ps() })
    }
    #[inline(always)]
    pub fn min(self, o: F8) -> F8 {
        F8(unsafe { _mm256_min_ps(self.0, o.0) })
    }
    #[inline(always)]
    pub fn max(self, o: F8) -> F8 {
        F8(unsafe { _mm256_max_ps(self.0, o.0) })
    }
    /// self*b + c
    #[inline(always)]
    pub fn fma(self, b: F8, c: F8) -> F8 {
        F8(unsafe { _mm256_fmadd_ps(self.0, b.0, c.0) })
    }
    /// self*b - c
    #[inline(always)]
    pub fn fms(self, b: F8, c: F8) -> F8 {
        F8(unsafe { _mm256_fmsub_ps(self.0, b.0, c.0) })
    }
    #[inline(always)]
    pub fn sqrt(self) -> F8 {
        F8(unsafe { _mm256_sqrt_ps(self.0) })
    }
    #[inline(always)]
    pub fn lt(self, o: F8) -> F8 {
        F8(unsafe { _mm256_cmp_ps::<_CMP_LT_OQ>(self.0, o.0) })
    }
    #[inline(always)]
    pub fn le(self, o: F8) -> F8 {
        F8(unsafe { _mm256_cmp_ps::<_CMP_LE_OQ>(self.0, o.0) })
    }
    #[inline(always)]
    pub fn mask(self) -> u32 {
        (unsafe { _mm256_movemask_ps(self.0) }) as u32
    }
    #[inline(always)]
    pub fn arr(self) -> [f32; 8] {
        let mut a = A8::ZERO;
        unsafe { _mm256_store_ps(a.0.as_mut_ptr(), self.0) };
        a.0
    }
}
#[derive(Copy, Clone)]
pub struct V8 {
    pub x: F8,
    pub y: F8,
    pub z: F8,
}
impl V8 {
    #[inline(always)]
    pub fn splat(v: crate::math::V3) -> V8 {
        V8 { x: F8::splat(v.x), y: F8::splat(v.y), z: F8::splat(v.z) }
    }
    #[inline(always)]
    pub fn load(a: &[A8; 3]) -> V8 {
        V8 { x: a[0].load(), y: a[1].load(), z: a[2].load() }
    }
    #[inline(always)]
    pub fn dot(self, o: V8) -> F8 {
        self.x.fma(o.x, self.y.fma(o.y, self.z * o.z))
    }
    #[inline(always)]
    pub fn cross(self, o: V8) -> V8 {
        V8 {
            x: self.y.fms(o.z, self.z * o.y),
            y: self.z.fms(o.x, self.x * o.z),
            z: self.x.fms(o.y, self.y * o.x),
        }
    }
    #[inline(always)]
    pub fn sub(self, o: V8) -> V8 {
        V8 { x: self.x - o.x, y: self.y - o.y, z: self.z - o.z }
    }
    /// self + d*t
    #[inline(always)]
    pub fn madd(self, d: V8, t: F8) -> V8 {
        V8 { x: d.x.fma(t, self.x), y: d.y.fma(t, self.y), z: d.z.fma(t, self.z) }
    }
}
/// 先読み
#[inline(always)]
pub fn prefetch<T>(s: &[T], i: usize) {
    if i < s.len() {
        // 安全性: 範囲内の要素の番地
        unsafe { _mm_prefetch::<_MM_HINT_T0>(s.as_ptr().add(i) as *const i8) }
    }
}
