//! 手続きノイズ。すべて格子ハッシュ + 5次補間。
use crate::math::*;
use crate::rng::*;

#[inline(always)]
fn h3(x: i32, y: i32, z: i32) -> u32 {
    let h = (x as u32).wrapping_mul(0x8da6_b343) ^ (y as u32).wrapping_mul(0xd816_3841) ^ (z as u32).wrapping_mul(0xcb1a_b31f);
    let h = (h ^ (h >> 13)).wrapping_mul(0x5bd1_e995);
    h ^ (h >> 15)
}
#[inline(always)]
fn grad(h: u32, x: f32, y: f32, z: f32) -> f32 {
    // 12 方向
    let h = h & 15;
    let u = if h < 8 { x } else { y };
    let v = if h < 4 { y } else if h == 12 || h == 14 { x } else { z };
    (if h & 1 == 0 { u } else { -u }) + (if h & 2 == 0 { v } else { -v })
}
#[inline(always)]
fn fade(t: f32) -> f32 {
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}
/// 勾配ノイズ -1..1 程度
pub fn perlin(p: V3) -> f32 {
    let f = p.floor();
    let (xi, yi, zi) = (f.x as i32, f.y as i32, f.z as i32);
    let d = p - f;
    let (u, v, w) = (fade(d.x), fade(d.y), fade(d.z));
    let g = |i: i32, j: i32, k: i32| grad(h3(xi + i, yi + j, zi + k), d.x - i as f32, d.y - j as f32, d.z - k as f32);
    let x00 = lerp(g(0, 0, 0), g(1, 0, 0), u);
    let x10 = lerp(g(0, 1, 0), g(1, 1, 0), u);
    let x01 = lerp(g(0, 0, 1), g(1, 0, 1), u);
    let x11 = lerp(g(0, 1, 1), g(1, 1, 1), u);
    lerp(lerp(x00, x10, v), lerp(x01, x11, v), w)
}
pub fn fbm(p: V3, oct: u32) -> f32 {
    let (mut a, mut s, mut q) = (0.5, 0.0, p);
    for _ in 0..oct {
        s += a * perlin(q);
        q = v3(q.y * 2.03 + 1.7, q.z * 2.03 - 3.1, q.x * 2.03 + 5.3);
        a *= 0.5;
    }
    s
}
/// 稜線ノイズ 0..1（ひび・流れ筋）
pub fn ridge(p: V3, oct: u32) -> f32 {
    let (mut a, mut s, mut q, mut t) = (0.5, 0.0, p, 0.0);
    for _ in 0..oct {
        s += a * (1.0 - perlin(q).abs() * 1.6).max(0.0);
        t += a;
        q = v3(q.y * 2.03 + 1.7, q.z * 2.03 - 3.1, q.x * 2.03 + 5.3);
        a *= 0.5;
    }
    s / t
}
pub fn vnoise(p: V3) -> V3 {
    v3(perlin(p), perlin(v3(p.y + 31.4, p.z - 17.3, p.x + 47.8)), perlin(v3(p.z - 91.2, p.x + 11.1, p.y - 63.9)))
}
/// 胞体ノイズ: (最近距離, 2番目, 胞の番号)
pub fn worley(p: V3) -> (f32, f32, u32) {
    let f = p.floor();
    let (xi, yi, zi) = (f.x as i32, f.y as i32, f.z as i32);
    let d = p - f;
    let (mut d1, mut d2, mut id) = (9.0f32, 9.0f32, 0);
    for k in -1..=1 {
        for j in -1..=1 {
            for i in -1..=1 {
                let h = h3(xi + i, yi + j, zi + k);
                let q = v3(i as f32 + u2f(hash32(h)), j as f32 + u2f(hash32(h ^ 0x1234)), k as f32 + u2f(hash32(h ^ 0x9876)));
                let l = (q - d).len2();
                if l < d1 {
                    d2 = d1;
                    d1 = l;
                    id = h;
                } else if l < d2 {
                    d2 = l
                }
            }
        }
    }
    (d1.sqrt(), d2.sqrt(), id)
}
