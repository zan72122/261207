// 乱数：先頭の次元は Owen スクランブル Sobol、以降は PCG。
pub struct Rng { s: u64, idx: u32, seed: u32, dim: u32 }
#[inline(always)] pub fn hash32(mut x: u32) -> u32 { x ^= x >> 16; x = x.wrapping_mul(0x7feb352d); x ^= x >> 15; x = x.wrapping_mul(0x846ca68b); x ^ (x >> 16) }
#[inline(always)] pub fn hash2(a: u32, b: u32) -> u32 { hash32(a.wrapping_mul(0x9e3779b9) ^ hash32(b.wrapping_add(0x85ebca6b))) }
#[inline(always)] fn lk(mut x: u32, seed: u32) -> u32 {
    x = x.wrapping_add(seed); x ^= x.wrapping_mul(0x6c50b47c); x ^= x.wrapping_mul(0xb82f1e52); x ^= x.wrapping_mul(0xc7afe638); x ^= x.wrapping_mul(0x8d22f6e6); x
}
#[inline(always)] fn owen(x: u32, seed: u32) -> u32 { lk(x.reverse_bits(), seed).reverse_bits() }
#[inline(always)] fn sobol2(mut i: u32) -> u32 { let mut v = 1u32 << 31; let mut r = 0; while i != 0 { if i & 1 != 0 { r ^= v; } i >>= 1; v ^= v >> 1; } r }
#[inline(always)] fn tof(x: u32) -> f32 { ((x >> 8) as f32) * (1.0 / 16777216.0) }
impl Rng {
    pub fn new(px: u32, sample: u32) -> Rng {
        let seed = hash2(px, 0x51ed270b);
        let mut r = Rng { s: ((hash2(px, sample) as u64) << 32) | hash2(sample, px ^ 0xabcdef) as u64, idx: sample, seed, dim: 0 };
        r.u32(); r
    }
    #[inline(always)] pub fn u32(&mut self) -> u32 {
        let o = self.s; self.s = o.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        let x = (((o >> 18) ^ o) >> 27) as u32; x.rotate_right((o >> 59) as u32)
    }
    #[inline(always)] pub fn f(&mut self) -> f32 { tof(self.u32()) }
    #[inline(always)] pub fn f2(&mut self) -> (f32, f32) {
        if self.dim < 14 {
            let sd = hash2(self.seed, self.dim); self.dim += 1;
            let i = owen(self.idx, sd);
            (tof(owen(i.reverse_bits(), hash32(sd ^ 0x1234567))), tof(owen(sobol2(i), hash32(sd ^ 0x89abcde))))
        } else { (self.f(), self.f()) }
    }
}
