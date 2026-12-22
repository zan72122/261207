//! 乱数列。前半の次元は Owen スクランブル付き Sobol (0,2) 列、後半は PCG。
use crate::math::*;

#[inline(always)]
pub fn hash32(mut x: u32) -> u32 {
    x ^= x >> 16;
    x = x.wrapping_mul(0x7feb_352d);
    x ^= x >> 15;
    x = x.wrapping_mul(0x846c_a68b);
    x ^ (x >> 16)
}
#[inline(always)]
pub fn hash2(a: u32, b: u32) -> u32 {
    hash32(a ^ hash32(b).wrapping_add(0x9e37_79b9))
}
#[inline(always)]
pub fn u2f(x: u32) -> f32 {
    ((x >> 8) as f32) * (1.0 / 16_777_216.0)
}
/// 整数の組から [0,1)
#[inline(always)]
pub fn rand01(a: u32, b: u32) -> f32 {
    u2f(hash2(a, b))
}

/// 形状生成用の素直な乱数
#[derive(Clone)]
pub struct Rng(u64);
impl Rng {
    pub fn new(seed: u64) -> Rng {
        let mut r = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) ^ 0x853c_49e6_748f_ea9b);
        r.u();
        r.u();
        r
    }
    #[inline]
    pub fn u(&mut self) -> u32 {
        let old = self.0;
        self.0 = old.wrapping_mul(6364136223846793005).wrapping_add(0xda3e_39cb_94b9_5bdb);
        let xs = (((old >> 18) ^ old) >> 27) as u32;
        xs.rotate_right((old >> 59) as u32)
    }
    #[inline]
    pub fn f(&mut self) -> f32 {
        u2f(self.u())
    }
    /// 範囲 [a,b)
    #[inline]
    pub fn r(&mut self, a: f32, b: f32) -> f32 {
        a + (b - a) * self.f()
    }
    /// 標準正規
    pub fn n(&mut self) -> f32 {
        let a = self.f().max(1e-7);
        (-2.0 * a.ln()).sqrt() * (TAU * self.f()).cos()
    }
    pub fn dir(&mut self) -> V3 {
        let z = self.r(-1.0, 1.0);
        let r = (1.0 - z * z).max(0.0).sqrt();
        let (s, c) = (TAU * self.f()).sin_cos();
        v3(r * c, r * s, z)
    }
}

const DIM_SOBOL: u32 = 64;

/// 画素×サンプル番号ごとの標本器
#[derive(Clone)]
pub struct Sampler {
    idx: u32,
    seed: u32,
    dim: u32,
    pcg: Rng,
}
#[inline(always)]
fn lk(mut x: u32, seed: u32) -> u32 {
    x = x.wrapping_add(seed);
    x ^= x.wrapping_mul(0x6c50_b47c);
    x ^= x.wrapping_mul(0xb82f_1e52);
    x ^= x.wrapping_mul(0xc7af_e638);
    x ^= x.wrapping_mul(0x8d22_f6e6);
    x
}
#[inline(always)]
fn owen(x: u32, seed: u32) -> u32 {
    lk(x.reverse_bits(), seed).reverse_bits()
}
#[inline(always)]
fn sobol1(mut i: u32) -> u32 {
    // 第2次元（(0,2)列）
    let mut v = 1u32 << 31;
    let mut r = 0;
    while i != 0 {
        if i & 1 != 0 {
            r ^= v;
        }
        i >>= 1;
        v ^= v >> 1;
    }
    r
}
impl Sampler {
    pub fn new(px: u32, py: u32, idx: u32, salt: u32) -> Sampler {
        let seed = hash2(hash2(px, py), salt);
        Sampler { idx, seed, dim: 0, pcg: Rng::new(((seed as u64) << 32) | idx as u64) }
    }
    #[inline]
    pub fn d1(&mut self) -> f32 {
        if self.dim >= DIM_SOBOL {
            return self.pcg.f();
        }
        let s = hash2(self.seed, self.dim);
        self.dim += 1;
        let i = owen(self.idx, s);
        // van der Corput
        u2f(owen(i.reverse_bits(), hash32(s ^ 0x51ab)))
    }
    #[inline]
    pub fn d2(&mut self) -> V2 {
        if self.dim >= DIM_SOBOL {
            return v2(self.pcg.f(), self.pcg.f());
        }
        let s = hash2(self.seed, self.dim);
        self.dim += 1;
        let i = owen(self.idx, s);
        v2(u2f(owen(i.reverse_bits(), hash32(s ^ 0x51ab))), u2f(owen(sobol1(i), hash32(s ^ 0xa3c7))))
    }
    /// 層化が要らない用途
    #[inline]
    pub fn raw(&mut self) -> f32 {
        self.pcg.f()
    }
}
#[inline]
pub fn cos_hemi(u: V2) -> V3 {
    let r = u.x.sqrt();
    let (s, c) = (TAU * u.y).sin_cos();
    v3(r * c, r * s, (1.0 - u.x).max(0.0).sqrt())
}
#[inline]
pub fn uniform_sphere(u: V2) -> V3 {
    let z = 1.0 - 2.0 * u.x;
    let r = (1.0 - z * z).max(0.0).sqrt();
    let (s, c) = (TAU * u.y).sin_cos();
    v3(r * c, r * s, z)
}
#[inline]
pub fn disk(u: V2) -> V2 {
    let r = u.x.sqrt();
    let (s, c) = (TAU * u.y).sin_cos();
    v2(r * c, r * s)
}

#[cfg(test)]
mod tests {
    use super::*;
    /// 16標本が 4x4 の升目に一つずつ入る（層化の確認）
    #[test]
    fn sobol_is_02_net() {
        for dimskip in 0..5 {
            let mut cells = [0; 16];
            let mut one = [0; 16];
            for i in 0..16 {
                let mut s = Sampler::new(3, 7, i, 1);
                for _ in 0..dimskip {
                    s.d2();
                }
                let p = s.d2();
                cells[(p.x * 4.0) as usize + 4 * (p.y * 4.0) as usize] += 1;
                one[(s.d1() * 16.0) as usize] += 1;
            }
            assert!(cells.iter().all(|&c| c == 1), "{cells:?}");
            assert!(one.iter().all(|&c| c == 1), "{one:?}");
        }
    }
}
