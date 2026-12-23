// 立体ノイズ（体積の濁り・雪の粒の向きに使う）
use crate::rng::hash32;
use crate::vec::*;
#[inline(always)] fn h3(x: i32, y: i32, z: i32) -> u32 { hash32((x as u32).wrapping_mul(0x8da6b343) ^ (y as u32).wrapping_mul(0xd8163841) ^ (z as u32).wrapping_mul(0xcb1ab31f)) }
#[inline(always)] fn g(h: u32, x: f32, y: f32, z: f32) -> f32 {
    let h = h & 15; let u = if h < 8 { x } else { y }; let v = if h < 4 { y } else if h == 12 || h == 14 { x } else { z };
    (if h & 1 == 0 { u } else { -u }) + (if h & 2 == 0 { v } else { -v })
}
pub fn noise(p: V3) -> f32 {
    let (xf, yf, zf) = (p.x.floor(), p.y.floor(), p.z.floor());
    let (xi, yi, zi) = (xf as i32, yf as i32, zf as i32);
    let (x, y, z) = (p.x - xf, p.y - yf, p.z - zf);
    let f = |t: f32| t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    let (u, v, w) = (f(x), f(y), f(z));
    let l = |a: f32, b: f32, t: f32| a + (b - a) * t;
    let c = |dx: i32, dy: i32, dz: i32| g(h3(xi + dx, yi + dy, zi + dz), x - dx as f32, y - dy as f32, z - dz as f32);
    l(l(l(c(0,0,0), c(1,0,0), u), l(c(0,1,0), c(1,1,0), u), v), l(l(c(0,0,1), c(1,0,1), u), l(c(0,1,1), c(1,1,1), u), v), w)
}
pub fn fbm(mut p: V3, oct: u32) -> f32 { let mut a = 0.5; let mut s = 0.0; for _ in 0..oct { s += a * noise(p); p = p * 2.03 + v3(17.1, 3.7, 9.2); a *= 0.5; } s }
/// セルごとの一定乱数（グリントの向き）
pub fn cell(p: V3) -> (f32, f32, f32) {
    let h = h3(p.x.floor() as i32, p.y.floor() as i32, p.z.floor() as i32);
    let k = hash32(h ^ 0x5bd1e995); let m = hash32(k ^ 0x1b873593);
    ((h >> 8) as f32 / 16777216.0, (k >> 8) as f32 / 16777216.0, (m >> 8) as f32 / 16777216.0)
}
