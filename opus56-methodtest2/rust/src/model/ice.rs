//! 雪と氷と水の材質。
use super::layout::*;
use crate::color::*;
use crate::math::*;
use crate::noise::*;
use crate::render::{bsdf::*, scene::*};
use crate::rng::*;

/// 高さ関数の勾配で法線を起こす。`eps` は差分幅。画素が粗いところでは効きを落とす
pub fn relief(h: &Hit, scale: f32, eps: f32, f: impl Fn(V3) -> f32) -> V3 {
    let fade = sstep(eps * 6.0, eps * 1.2, h.foot);
    if fade <= 0.0 {
        return h.ns;
    }
    let p = h.obj;
    let c = f(p);
    let g = v3(f(p + V3::X * eps) - c, f(p + V3::Y * eps) - c, f(p + V3::Z * eps) - c) / eps;
    let g = g - h.ns * g.dot(h.ns);
    (h.ns - g * (scale * fade)).norm()
}
fn hash3(p: V3) -> [f32; 4] {
    let q = [p.x.floor() as i32 as u32, p.y.floor() as i32 as u32, p.z.floor() as i32 as u32];
    let mut s = q[0].wrapping_mul(0x9E37_79B1) ^ q[1].wrapping_mul(0x85EB_CA77) ^ q[2].wrapping_mul(0xC2B2_AE3D);
    std::array::from_fn(|_| {
        s = (s ^ (s >> 15)).wrapping_mul(0x2C1B_3C6D);
        s = (s ^ (s >> 12)).wrapping_mul(0x297A_2D39);
        s ^= s >> 15;
        (s >> 8) as f32 / 16_777_216.0
    })
}
/// 雪粒のきらめき: 升ごとに、たまたま鏡のように向いた結晶面。`dry` が偽の所（濡れた岸や水の底）には無い
fn with_glint(s: &mut Scene, base: MatId, cell: f32, rate: f32, dry: fn(&Hit) -> bool) -> MatId {
    let g = s.opaque(move |h| {
        let r = hash3(h.p / cell);
        let f = Frame::from_n(h.ns);
        let (a, t) = (r[1] * TAU, r[2] * 0.95);
        let mut m = Principled::matte(oklch(0.93, 0.02, 230.0).albedo(), f.to_world(v3(a.cos() * t, a.sin() * t, 1.0).norm()));
        m.rough = 0.16;
        m.metal = 0.9;
        m
    });
    s.mat(Material::Blend(Box::new(move |h| if h.foot < cell * 1.6 && dry(h) && hash3(h.p / cell)[0] < rate { 1.0 } else { 0.0 }), g, base))
}
/// 雪の壁
pub fn snow_wall(s: &mut Scene) -> MatId {
    let b = s.opaque(|h| {
        let n = relief(h, 1.0, 0.0022, |p| 0.0011 * perlin(p * 160.0) + 0.0016 * perlin(p * 62.0));
        let t = 0.5 + 0.5 * fbm(h.p * 0.6, 3);
        // 奥まった匙目ほど青い（雪の内部を長く通った光）
        let c = oklch(0.945, 0.020, 215.0).mix(oklch(0.900, 0.035, 225.0), t);
        let mut m = Principled::matte(c.albedo(), n);
        m.rough = 0.75;
        m.spec = 0.5;
        m.sheen = 0.10;
        m.sheen_col = oklch(0.95, 0.02, 220.0).albedo();
        m
    });
    with_glint(s, b, 0.0024, 0.006, |_| true)
}
/// 雪床。水際は濡れて灰青の氷に、流れの底は小石混じり
pub fn snow_floor(s: &mut Scene) -> MatId {
    let b = s.opaque(|h| {
        let sd = h.attr[0];
        let wet = sstep(0.17, 0.02, sd + 0.05 * perlin(h.p * 7.0));
        let bed = sstep(0.0, -0.07, sd);
        let n = relief(h, 1.0 - 0.75 * wet, 0.0018, |p| 0.0010 * perlin(p * 210.0) + 0.0022 * perlin(p * 74.0) + 0.0022 * perlin(p * 28.0));
        let snow = oklch(0.955, 0.012, 230.0).mix(oklch(0.915, 0.026, 222.0), 0.5 + 0.5 * fbm(h.p * 1.7, 2));
        let slush = oklch(0.80, 0.030, 205.0);
        // 底: 融けて磨かれた青い氷。岸寄りにだけ明るい小石が散る
        let (d1, d2, id) = worley(h.p * 17.0);
        let r = (id as f32 * 0.618).fract();
        let ice = oklch(0.86, 0.050, 200.0).mix(oklch(0.70, 0.090, 212.0), sstep(-0.05, -0.26, sd) + 0.35 * fbm(h.p * 4.0, 3));
        let peb = oklch(0.80, 0.030, 85.0).mix(oklch(0.66, 0.040, 190.0), r).mix(oklch(0.48, 0.04, 200.0), sstep(0.10, 0.0, d2 - d1));
        let few = if r < 0.22 + 0.5 * sstep(-0.16, -0.03, sd) { sstep(0.42, 0.34, d1) } else { 0.0 };
        let c = snow.mix(slush, wet).mix(ice.mix(peb, 0.8 * few), bed * 0.92);
        let mut m = Principled::matte(c.albedo(), n);
        m.rough = lerp(0.72, 0.13, wet);
        m.spec = lerp(0.5, 1.0, wet);
        m
    });
    with_glint(s, b, 0.0022, 0.010, |h| h.attr[0] > 0.17)
}
/// 氷塊の内部。`cloud`=濁りの強さ
pub fn ice_medium(s: &mut Scene, tint: Oklch, depth: f32, scatter: f32, dens: impl Fn(V3) -> f32 + Send + Sync + 'static) -> MedId {
    let a = absorb(tint, depth);
    let sc = oklch(0.95, 0.02, 215.0).albedo().get() * scatter;
    s.medium(Medium { ior: 1.31, absorb: a, scatter: sc, g: 0.55, density: Some(Box::new(dens)), shadow: a * 1.2 + sc * 0.16 })
}
/// 彫った氷の霜: 稜と棚の上は白く、溝と流れ筋は澄む。返り値 (霜 0..1, 濡れて磨かれた度合い)
/// attr[3]=稜の鋭さ[1/m]
fn chiselled(h: &Hit, base: f32) -> (f32, f32) {
    let e = h.attr[3];
    let nz = perlin(h.p * 31.0);
    let edge = sstep(14.0, 95.0, e + 16.0 * nz);
    let groove = sstep(-6.0, -60.0, e);
    // 棚に積もった雪
    let cap = sstep(0.72, 0.93, h.ns.y + 0.10 * perlin(h.p * 19.0));
    // 縦の流れ筋: 融けて磨かれた帯と、霜の残る帯の境は案外くっきりしている
    let run = fbm(v3(h.p.x * 7.0, h.p.y * 0.55, h.p.z * 7.0), 3);
    let patch = sstep(-0.02, 0.10, fbm(h.p * v3(2.6, 1.3, 2.6) + v3(3.0, 8.0, 1.0), 4) + 0.35 * run);
    let wall = 1.0 - h.ns.y.abs();
    let f = base * lerp(0.35, 1.75, patch) * lerp(1.0, 0.55 + 0.9 * sstep(-0.15, 0.15, run), wall);
    let f = sat(f * (1.0 - 0.7 * groove) + 0.72 * edge);
    (f.max(cap * 0.93), (1.0 - patch) * (1.0 - edge))
}
/// 柱や飾りの彫った氷。`least`=霜の下限（雪に近い白い氷にしたいとき）
pub fn carved(s: &mut Scene, med: MedId, frost: f32, least: f32) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(move |h| {
            // ゆるい波打ちと、縦に流れて再び凍った筋、細かな鑿跡
            let n = relief(h, 1.0, 0.003, |p| 0.0013 * fbm(p * 24.0, 2) + 0.0016 * perlin(v3(p.x * 34.0, p.y * 2.6, p.z * 34.0)) + 0.0004 * perlin(p * 95.0));
            let (fr, wet) = chiselled(h, frost);
            let fr = fr.max(least);
            Dielectric {
                rough: lerp(lerp(0.13, 0.05, wet), 0.34, sat(fr * 1.4)),
                ior: 1.31,
                ns: n,
                frost: fr,
                frost_col: oklch(0.965, 0.012, 220.0).albedo(),
                frost_back: 0.42,
                tint: Rgb::ONE,
            }
        }),
        med,
    })
}
/// 白鳥: 体は澄んで厚みの青が見え、羽根は細工で白く霜がかる
pub fn swan(s: &mut Scene, med: MedId) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(move |h| {
            let w = h.attr[0];
            let n = relief(h, 1.0, 0.003, |p| 0.0009 * fbm(p * 24.0, 2) * (1.0 - w));
            let k = fbm(h.obj * 5.1, 3);
            let fr = lerp(sat(chiselled(h, 0.24).0 + 0.25 * k), sat(0.66 + 0.4 * sstep(0.0, 200.0, h.attr[3])), w);
            Dielectric { rough: lerp(0.06, 0.28, fr), ior: 1.31, ns: n, frost: fr, frost_col: oklch(0.968, 0.010, 215.0).albedo(), frost_back: lerp(0.40, 0.48, w), tint: Rgb::ONE }
        }),
        med,
    })
}
/// 台座: 上は彫刻と同じ白い雪氷が垂れかかり、下は澄んだ青い氷塊（参照写真）
pub fn pedestal(s: &mut Scene, med: MedId) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(move |h| {
            let n = relief(h, 1.0, 0.003, |p| 0.0014 * fbm(p * 19.0, 2) + 0.0004 * perlin(p * 95.0));
            let y = h.obj.y / PED_H;
            let line = 0.60 + 0.16 * fbm(v3(h.obj.x * 3.1, 0.0, h.obj.z * 3.1), 3) + 0.05 * perlin(h.obj * 17.0);
            let snow = sstep(line - 0.05, line + 0.07, y) * 0.92;
            let fr = sat(snow.max(chiselled(h, 0.20).0));
            Dielectric { rough: lerp(0.07, 0.32, fr), ior: 1.31, ns: n, frost: fr, frost_col: oklch(0.96, 0.012, 215.0).albedo(), frost_back: 0.35, tint: Rgb::ONE }
        }),
        med,
    })
}
/// 奥の窓の氷レンガ
pub fn brick(s: &mut Scene, med: MedId) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(|h| {
            let n = relief(h, 1.0, 0.004, |p| 0.0032 * fbm(p * 9.0 + h.p * 0.31, 3));
            // 角と縁は白く霜がつく
            let e = [0.4465 - h.rest.x.abs(), 0.1640 - h.rest.y.abs()];
            let edge = sstep(0.030, 0.002, e[0].min(e[1]) + 0.014 * perlin(h.p * 23.0));
            let fr = sat(0.42 + 0.40 * edge + 0.35 * fbm(h.p * 2.3, 3) + 0.25 * (u2f(hash32(h.inst)) - 0.5));
            Dielectric { rough: 0.14 + 0.22 * edge, ior: 1.31, ns: n, frost: fr, frost_col: oklch(0.96, 0.014, 210.0).albedo(), frost_back: 0.55, tint: Rgb::ONE }
        }),
        med,
    })
}
/// ユニコーン: 霜で白く、触れられて溶けた所だけ濡れて澄む。`inv` は世界→彫刻座標
pub fn unicorn_mat(s: &mut Scene, med: MedId) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(|h| {
            let ml = h.attr[0];
            let dry = 1.0 - ml;
            let n = relief(h, 0.25 + 0.75 * dry, 0.0022, |p| (0.0007 * fbm(p * 60.0, 2) + 0.0009 * perlin(p * 21.0)) * (0.2 + dry));
            let k = 0.55 + 0.45 * sat(0.5 + 0.9 * fbm(h.obj * 4.6, 3) + 0.25 * h.ns.y);
            Dielectric {
                rough: lerp(0.015, 0.34, dry),
                ior: 1.31,
                ns: n,
                // 稜は白く、筋の谷は青く沈む
                frost: (sat(0.52 * k + 0.55 * sstep(8.0, 75.0, h.attr[3]) - 0.30 * sstep(-5.0, -60.0, h.attr[3])) * sstep(0.02, 0.9, dry)).max(0.86 * h.attr[1]), // attr[1]=目のまわり: 彫りを白く読ませる
                frost_col: oklch(0.965, 0.012, 215.0).albedo(),
                frost_back: 0.5,
                tint: Rgb::ONE,
            }
        }),
        med,
    })
}
/// 磨いた氷・水晶（分散つき）
pub fn crystal(s: &mut Scene, med: MedId, disp: f32, rough: f32) -> MatId {
    s.mat(Material::Glass {
        surf: Box::new(move |h| Dielectric { rough, ior: 1.31 + disp, ns: h.ns, frost: 0.0, frost_col: oklch(0.95, 0.02, 215.0).albedo(), frost_back: 0.5, tint: Rgb::ONE }),
        med,
    })
}
pub fn water(s: &mut Scene) -> MatId {
    let a = absorb(oklch(0.86, 0.055, 195.0), 0.35);
    let med = s.medium(Medium { ior: 1.333, absorb: a, scatter: Rgb::splat(0.0), g: 0.0, density: None, shadow: a });
    s.mat(Material::Glass {
        surf: Box::new(|h| Dielectric { rough: 0.0, ior: 1.333, ns: h.ns, frost: 0.0, frost_col: oklch(0.9, 0.02, 200.0).albedo(), frost_back: 0.0, tint: Rgb::ONE }),
        med,
    })
}
/// 床の水際からの距離（花や草の配置用）
pub fn bank(x: f32, z: f32) -> f32 {
    stream_sd(x, z).0
}
