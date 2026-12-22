//! 衣装と髪の材質。
use crate::color::*;
use crate::math::*;
use crate::noise::*;
use crate::render::{bsdf::*, scene::*};

/// 蜂蜜色の髪。根元は深く、毛先は陽に焼けて明るい
pub fn hair_mat(s: &mut Scene) -> MatId {
    s.mat(Material::Hair(Box::new(|h| {
        let (rnd, lock, kind) = (h.attr[0], h.attr[2], h.attr[3]);
        let root = oklch(0.37, 0.062, 56.0);
        let mid = oklch(0.50, 0.082, 62.0);
        let tip = oklch(0.64, 0.088, 72.0);
        let along = if kind < 1.5 { h.along } else { 0.12 + 0.3 * h.along };
        let c = root.mix(mid, sstep(0.0, 0.30, along)).mix(tip, 0.75 * sstep(0.35, 1.0, along));
        // 房ごと・1本ごとの明暗（筋状のハイライト）
        let k = 0.55 * (lock - 0.5) + 0.7 * (rnd - 0.5);
        let c = Oklch { l: c.l + 0.085 * k + if rnd > 0.93 { 0.07 } else { 0.0 }, ..c };
        HairMat { color: c.albedo(), beta_m: 0.24, beta_n: 0.28, alpha: 0.045 }
    })))
}
pub fn gold(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let n = super::ice::relief(h, 1.0, 0.0004, |p| 0.00006 * perlin(p * 2600.0));
        let mut m = Principled::matte(oklch(0.82, 0.095, 68.0).albedo(), n);
        m.metal = 1.0;
        m.rough = 0.26;
        // 撚りの筋
        if h.attr[2] > 0.5 && h.attr[2] < 1.5 {
            m.rough = 0.22;
        }
        m
    })
}
/// 繊維の走る向き（布の面に沿った下向き）
fn grain(h: &Hit) -> V3 {
    let t = V3::Y - h.ns * h.ns.y;
    if t.len2() > 1e-4 { t.norm() } else { V3::X }
}
fn satin(h: &Hit, c: Oklch, rough: f32) -> Principled {
    // 朱子織: 縦糸に沿って伸びる艶と、ごく細かい織りの揺らぎ
    let near = sstep(0.0011, 0.0003, h.foot);
    let t = grain(h);
    let b = t.cross(h.ns);
    let slub = perlin(v3(h.p.dot(b) * 1400.0, h.p.dot(t) * 90.0, 1.0)) * 0.05 * near + perlin(v3(h.p.dot(b) * 210.0, h.p.dot(t) * 14.0, 2.0)) * 0.02;
    let mut m = Principled::matte(c.albedo(), (h.ns + b * slub).norm());
    m.rough = rough;
    m.spec = 1.15;
    m.aniso = 0.55;
    m.tan = t;
    m.sheen = 0.22;
    m.sheen_col = Oklch { l: (c.l + 0.16).min(0.95), c: c.c * 0.7, h: c.h }.albedo();
    m
}
/// 刺繍の柄 1つ分の評価。返り値 (種類 0なし/1花弁/2花芯/3葉/4茎, 中心からの向き, 縁までの深さ)
fn motif(x: f32, y: f32, dens: impl Fn(f32, f32) -> f32, tile: f32) -> (u8, V2, f32, f32) {
    let (i0, j0) = ((x / tile).floor(), (y / tile).floor());
    let mut best = (0u8, v2(0., 0.), 0.0f32, 0.0f32);
    for dj in -1..=1 {
        for di in -1..=1 {
            let (i, j) = (i0 + di as f32, j0 + dj as f32);
            let r = |k: f32| (perlin(v3(i * 7.13 + 0.37, j * 5.71 + 0.61, k * 3.3 + 0.5)) * 1.9 + 0.5).rem_euclid(1.0);
            let c = v2((i + 0.5 + 0.34 * (r(1.0) - 0.5) * 2.0) * tile, (j + 0.5 + 0.34 * (r(2.0) - 0.5) * 2.0) * tile);
            if r(3.0) > dens(c.x, c.y) {
                continue;
            }
            let sc = tile * lerp(0.24, 0.46, r(4.0));
            let q = v2((x - c.x) / sc, (y - c.y) / sc);
            let a = q.y.atan2(q.x) + r(5.0) * TAU;
            let l = q.len();
            // 花: 5弁
            let pr = 0.62 + 0.30 * (a * 2.5).cos().abs().powf(0.6);
            if l < 0.17 {
                return (2, q, 0.17 - l, r(6.0));
            }
            if l < pr {
                best = (1, q, pr - l, r(6.0));
                continue;
            }
            if best.0 == 1 {
                continue;
            }
            // 葉: 花の外に2枚
            for k in 0..2 {
                let b = r(7.0 + k as f32) * TAU + k as f32 * 2.4;
                let o = v2(b.cos() * 1.12, b.sin() * 1.12);
                let (u, v) = ((q.x - o.x) * b.cos() + (q.y - o.y) * b.sin(), -(q.x - o.x) * b.sin() + (q.y - o.y) * b.cos());
                let w = 0.21 * (1.0 - (u / 0.46).powi(2));
                if v.abs() < w {
                    best = (3, v2(u, v), w - v.abs(), r(9.0));
                }
            }
        }
    }
    best
}
const ROSE: Oklch = oklch(0.52, 0.150, 8.0);
/// 身頃: 薔薇色のサテンに金糸の花模様
pub fn bodice(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let (x, y) = (h.attr[0], h.attr[1]);
        let front = sstep(-0.02, 0.05, h.attr[3]);
        let c = ROSE.mix(oklch(0.60, 0.140, 10.0), sat(y * 3.5));
        let mut m = satin(h, c, 0.46);
        m.spec = 0.8;
        let xx = if h.attr[3] > 0.0 { x.abs() } else { -x.abs() };
        let (k, q, dep, _) = motif(xx, y, |cx, cy| front * sstep(0.075, 0.018, cx.abs()) * 1.05 + 0.75 * sstep(0.045, 0.0, cy) + 0.05, 0.0125);
        // 前中心を這う蔓
        let vine = |k: f32, a: f32, ph: f32| (xx - k - a * (y * 62.0 + ph).sin()).abs();
        let vd = vine(0.013, 0.0085, 0.0).min(vine(0.030, 0.0065, 1.9)) ;
        let (k, q, dep) = if k == 0 && front > 0.5 && vd < 0.00075 && y < 0.24 { (3, v2(y * 90.0, 0.0), 0.2) } else { (k, q, dep) };
        let near = sstep(0.0012, 0.0004, h.foot);
        if k > 0 {
            let th = match k {
                1 => q.y.atan2(q.x) * 14.0 + q.len() * 3.0,
                2 => q.len() * 40.0,
                _ => (q.x + q.y.abs()) * 40.0,
            };
            let col = if k == 2 { oklch(0.92, 0.045, 60.0) } else { oklch(0.83, 0.080, 55.0) };
            let fr = Frame::from_n(h.ns);
            let ed = sstep(0.0, 0.12, dep);
            let n = (h.ns + fr.u * (th.sin() * 0.22 * near) + fr.v * ((1.0 - ed) * 0.25 * near)).norm();
            m = Principled::matte(col.albedo(), n);
            m.metal = 0.75;
            m.rough = 0.40;
        }
        // 縫い目: 前中心と切り替え線
        let seam = bump(x.abs() - (0.052 + 0.10 * (y - 0.05) * 0.4), 0.0007);
        if seam > 0.2 && k == 0 {
            m.base = m.base.shade(1.0 - 0.45 * seam);
        }
        m
    })
}
/// 帯
pub fn sash(s: &mut Scene) -> MatId {
    s.opaque(|h| satin(h, oklch(0.47, 0.150, 8.0), 0.30))
}
/// 裾ほど淡くなる色（裾からの距離 d）
fn ombre(d: f32) -> Oklch {
    let t = sstep(1.05, 0.05, d);
    oklch(0.58, 0.142, 8.0).mix(oklch(0.735, 0.105, 12.0), sstep(0.0, 0.45, t)).mix(oklch(0.885, 0.045, 35.0), sstep(0.40, 1.0, t))
}
pub fn skirt(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let mut m = satin(h, ombre(h.attr[2]), 0.33);
        // 裾の折り返し
        if h.attr[2] < 0.012 {
            m.base = oklch(0.80, 0.095, 82.0).albedo();
            m.metal = 0.8;
        }
        m
    })
}
/// 斜めから見るほど詰まって見える薄布の不透明度
fn veil(h: &Hit, o: f32) -> f32 {
    1.0 - (1.0 - o).powf(1.0 / h.ns.dot(h.wo).abs().max(0.16))
}
/// 重ねのチュール: 裾から這い上がる春の花の刺繍
pub fn tulle(s: &mut Scene) -> MatId {
    s.sheer(|h| {
        let (x, y) = (h.attr[0] * 5.2, h.attr[2]);
        let c = ombre(y * 0.9).mix(oklch(0.95, 0.020, 20.0), 0.55);
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.45;
        m.back = c.albedo();
        m.back_w = 0.5;
        m.opacity = veil(h, 0.13);
        // 花の密度は裾で高く、上へ行くほど疎らに舞い上がる
        let (k, q, dep, r) = motif(x, y, |cx, cy| 1.05 * sstep(0.62, 0.02, cy + 0.10 * perlin(v3(cx * 1.7, 3.0, 0.0))), 0.043);
        let near = sstep(0.0016, 0.0005, h.foot);
        if k > 0 {
            let pet = [oklch(0.93, 0.030, 25.0), oklch(0.80, 0.105, 8.0), oklch(0.70, 0.140, 5.0), oklch(0.91, 0.060, 92.0), oklch(0.80, 0.075, 320.0)];
            let c = match k {
                1 => pet[(r * 4.99) as usize].mix(oklch(0.62, 0.14, 5.0), 0.40 * sstep(0.55, 0.15, q.len())),
                2 => oklch(0.86, 0.120, 88.0),
                _ => oklch(0.66, 0.085, 145.0).mix(oklch(0.74, 0.09, 125.0), r),
            };
            let th = match k {
                1 => q.y.atan2(q.x) * 16.0,
                2 => q.len() * 50.0,
                _ => (q.x - q.y.abs()) * 34.0,
            };
            let fr = Frame::from_n(h.ns);
            m.ns = (h.ns + fr.u * (th.sin() * 0.25 * near) + fr.v * ((1.0 - sstep(0.0, 0.1, dep)) * 0.2)).norm();
            m.base = c.albedo();
            m.back = c.albedo();
            m.back_w = 0.18;
            m.rough = 0.38;
            m.spec = 1.2;
            m.opacity = 0.97;
        } else {
            // 小さな氷の粒の煌めき
            let (d1, _, id) = worley(v3(x * 62.0, y * 62.0, 0.5));
            if d1 < 0.13 && id % 5 < 2 {
                m = Principled::matte(oklch(0.95, 0.02, 220.0).albedo(), (h.ns + (vnoise(v3(x * 300.0, y * 300.0, 1.0))) * 0.8).norm());
                m.metal = 0.9;
                m.rough = 0.12;
            }
        }
        m
    })
}
/// 袖: 透ける絹のオーガンザ
pub fn organza(s: &mut Scene) -> MatId {
    s.sheer(|h| {
        let c = oklch(0.885, 0.048, 15.0);
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.30;
        m.spec = 1.3;
        m.aniso = 0.4;
        m.back = oklch(0.90, 0.055, 18.0).albedo();
        m.back_w = 0.48;
        m.sheen = 0.2;
        m.sheen_col = oklch(0.95, 0.02, 20.0).albedo();
        m.opacity = veil(h, 0.40);
        let (d1, _, id) = worley(v3(h.attr[0] * 24.0, h.attr[1] * 22.0, 0.5));
        // 露のような小さな真珠（金だと影で暗く沈み、肌の染みに見えた）
        if d1 < 0.062 && id % 3 == 0 {
            m = Principled::matte(oklch(0.955, 0.020, 50.0).albedo(), h.ns);
            m.rough = 0.25;
            m.coat = 0.8;
            m.back = oklch(0.95, 0.03, 30.0).albedo();
            m.back_w = 0.4;
        }
        m
    })
}
/// 真珠
pub fn pearl(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let f = 1.0 - h.ns.dot(h.wo).abs();
        let c = oklch(0.93, 0.018, 60.0).mix(oklch(0.88, 0.045, 340.0), f).mix(oklch(0.90, 0.035, 200.0), sat(f * f * 1.2) * 0.6);
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.32;
        m.coat = 0.8;
        m.coat_rough = 0.08;
        m.spec = 1.4;
        m
    })
}
fn hash_u(i: u32) -> f32 {
    let mut s = i.wrapping_mul(0x9E37_79B1) ^ 0x5bd1_e995;
    s = (s ^ (s >> 15)).wrapping_mul(0x2C1B_3C6D);
    s ^= s >> 13;
    (s >> 8) as f32 / 16_777_216.0
}
/// 花の材質 [花弁, 緑, 花芯]
pub fn flower(s: &mut Scene, k: super::flora::Kind) -> [MatId; 3] {
    use super::flora::Kind::*;
    let petal = s.opaque(move |h| {
        let (t, sd) = (h.attr[0], h.attr[1]);
        let r = hash_u(h.inst);
        let vein = (0.5 + 0.5 * (sd * 26.0 + (t * 5.0).sin()).sin()).powf(3.0) * sstep(1.0, 0.3, t);
        let (c, deep) = match k {
            Snowdrop => {
                let g = if h.attr[3] > 0.25 { bump(t - 0.80, 0.13) * bump(sd, 0.6) } else { 0.0 };
                (oklch(0.955, 0.014, 115.0).mix(oklch(0.62, 0.13, 135.0), 0.9 * g), oklch(0.90, 0.03, 125.0))
            }
            Crocus => match (r * 10.0) as u32 {
                0..=4 => (oklch(0.60, 0.150, 303.0).mix(oklch(0.80, 0.085, 308.0), sstep(0.2, 0.95, t)), oklch(0.44, 0.155, 300.0)),
                5..=7 => (oklch(0.86, 0.145, 86.0), oklch(0.72, 0.140, 68.0)),
                _ => (oklch(0.93, 0.028, 310.0), oklch(0.60, 0.120, 303.0)),
            },
            Anemone => match (r * 10.0) as u32 {
                0..=3 => (oklch(0.93, 0.022, 350.0), oklch(0.80, 0.085, 355.0)),
                4..=6 => (oklch(0.72, 0.150, 2.0), oklch(0.58, 0.180, 5.0)),
                7..=8 => (oklch(0.66, 0.130, 285.0), oklch(0.50, 0.150, 285.0)),
                _ => (oklch(0.75, 0.135, 25.0), oklch(0.62, 0.170, 22.0)),
            },
            _ => {
                let eye = sstep(0.42, 0.22, t);
                let c = match (r * 10.0) as u32 {
                    0..=5 => oklch(0.935, 0.085, 102.0),
                    6..=7 => oklch(0.80, 0.110, 355.0),
                    _ => oklch(0.93, 0.025, 60.0),
                };
                (c.mix(oklch(0.84, 0.150, 82.0), eye), oklch(0.84, 0.13, 85.0))
            }
        };
        let base = if matches!(k, Anemone) { sstep(0.42, 0.10, t) * 0.8 } else { sstep(0.35, 0.0, t) * 0.55 };
        let c = c.mix(deep, sat(base + 0.42 * vein));
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.42;
        m.spec = 0.8;
        m.back = Oklch { l: (c.l + 0.02).min(0.96), c: c.c * 1.15, h: c.h }.albedo();
        m.back_w = 0.46;
        m.sheen = 0.25;
        m.sheen_col = c.mix(oklch(0.97, 0.01, 90.0), 0.5).albedo();
        m
    });
    let green = s.opaque(move |h| {
        let (t, sd, r) = (h.attr[0], h.attr[1], h.attr[2]);
        let r = sat(0.6 * r + 0.4 * hash_u(h.inst));
        let c = match k {
            Moss => oklch(0.42, 0.090, 128.0).mix(oklch(0.70, 0.135, 122.0), t * (0.35 + 0.65 * r)),
            Tuft => oklch(0.46, 0.095, 138.0).mix(oklch(0.72, 0.135, 126.0), sat(t * 0.8 + 0.35 * (r - 0.5))),
            Snowdrop => oklch(0.55, 0.065, 158.0).mix(oklch(0.66, 0.075, 150.0), r),
            Primula => oklch(0.52, 0.105, 132.0).mix(oklch(0.70, 0.115, 124.0), sat(0.4 * r + bump(sd, 0.12) + 0.3 * t)),
            _ => oklch(0.48, 0.095, 142.0).mix(oklch(0.62, 0.105, 134.0), r),
        };
        let c = if h.attr[3] > 1.2 { oklch(0.90, 0.03, 120.0) } else { c };
        // 葉脈
        let c = c.mix(Oklch { l: c.l + 0.12, c: c.c * 0.8, h: c.h }, 0.5 * bump(sd, 0.10));
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.38;
        m.spec = 0.9;
        m.back = Oklch { l: (c.l + 0.10).min(0.9), c: c.c * 1.25, h: c.h - 8.0 }.albedo();
        m.back_w = 0.38;
        m
    });
    let heart = s.opaque(move |h| {
        let c = match k {
            Anemone => oklch(0.27, 0.060, 290.0).mix(oklch(0.38, 0.09, 300.0), h.attr[0]),
            _ => oklch(0.80, 0.155, 72.0),
        };
        let mut m = Principled::matte(c.albedo(), h.ns);
        m.rough = 0.5;
        m
    });
    [petal, green, heart]
}
