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

/// 焼いておく周期ノイズ。氷の濁りは追跡中に何億回も引くので、三線形補間の表にする。
/// (x: fbm 3段 / y: ridge 3段)
pub struct Tile(Vec<[f32; 2]>);
const TN: usize = 96;
/// 1周期に入る格子の数
const TP: f32 = 12.0;
pub fn tile() -> &'static Tile {
    static T: std::sync::OnceLock<Tile> = std::sync::OnceLock::new();
    T.get_or_init(|| {
        use rayon::prelude::*;
        let at = |p: V3| [fbm(p, 3), ridge(p, 3)];
        Tile(
            (0..TN * TN * TN)
                .into_par_iter()
                .map(|i| {
                    let q = v3((i % TN) as f32, (i / TN % TN) as f32, (i / (TN * TN)) as f32) / TN as f32;
                    // 端を混ぜて周期化
                    let mut o = [0.0f32; 2];
                    let e = 0.18;
                    let w = |x: f32| [(1.0 - sstep(1.0 - e, 1.0, x)), sstep(1.0 - e, 1.0, x)];
                    let (wx, wy, wz) = (w(q.x), w(q.y), w(q.z));
                    for k in 0..8 {
                        let (a, b, c) = (k & 1, k >> 1 & 1, k >> 2);
                        let g = wx[a] * wy[b] * wz[c];
                        if g > 0.0 {
                            let v = at((q - v3(a as f32, b as f32, c as f32)) * TP);
                            o[0] += g * v[0];
                            o[1] += g * v[1];
                        }
                    }
                    o
                })
                .collect(),
        )
    })
}
impl Tile {
    #[inline]
    pub fn get(&self, p: V3) -> [f32; 2] {
        let q = p * (TN as f32 / TP);
        let f = q.floor();
        let d = q - f;
        let n = TN as i32;
        let w = |x: f32| (x as i32).rem_euclid(n) as usize;
        let (i, j, k) = (w(f.x), w(f.y), w(f.z));
        let (i1, j1, k1) = ((i + 1) % TN, (j + 1) % TN, (k + 1) % TN);
        let at = |i: usize, j: usize, k: usize| self.0[i + TN * (j + TN * k)];
        let l = |a: [f32; 2], b: [f32; 2], t: f32| [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
        l(
            l(l(at(i, j, k), at(i1, j, k), d.x), l(at(i, j1, k), at(i1, j1, k), d.x), d.y),
            l(l(at(i, j, k1), at(i1, j, k1), d.x), l(at(i, j1, k1), at(i1, j1, k1), d.x), d.y),
            d.z,
        )
    }
}
