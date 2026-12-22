//! 氷の広間: 雪の躯体、氷の柱、組紐飾りのアーチ、氷レンガの大窓。
use super::layout::*;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;
use crate::sdf::*;
use rayon::prelude::*;

/// 尖頭アーチの空洞（2次元）。a=半幅, h0=起拱点, r=円弧半径
pub fn arch(u: f32, y: f32, a: f32, h0: f32, r: f32) -> f32 {
    let u = u.abs();
    if y < h0 {
        return u - a;
    }
    // 反対側に中心を持つ円弧
    v2(u + (r - a), y - h0).len() - r
}
const NAVE: (f32, f32, f32) = (3.05, 4.5, 6.1);
const BAY: (f32, f32, f32) = (1.16, 4.05, 2.55);
/// 奥の大窓
pub const WIN: (f32, f32, f32) = (2.55, 2.15, 4.7);
/// 右の高窓（日差しの入口）
pub const SIDE: (f32, f32, f32) = (0.92, 4.5, 2.3);
pub const SIDE_SILL: f32 = 2.3;
pub fn bays() -> impl Iterator<Item = f32> {
    // 最後の柱間は奥壁の手前
    [4.5, 1.5, -1.5, -4.5, -7.5].into_iter()
}
fn shell_sd(p: V3) -> f32 {
    let nave = smax(arch(p.x, p.y, NAVE.0, NAVE.1, NAVE.2), END_Z - p.z, 0.05);
    let mut void = nave;
    // 柱間を横切る尖頭ヴォールト（側廊）
    let mut bz = f32::INFINITY;
    for z in bays() {
        if (p.z - z).abs() < (p.z - bz).abs() {
            bz = z
        }
    }
    let side = smax(arch(p.z - bz, p.y, BAY.0, BAY.1, BAY.2), p.x.abs() - WALL_X, 0.10);
    void = smin(void, side, 0.10);
    // 柱のまわりは雪を抜いて、氷の柱だけで支える
    let open = boxr(v3(p.x.abs() - 4.2, p.y - 1.5, p.z + 1.2), v3(2.0, 2.62, 8.7), 0.12);
    void = smin(void, open, 0.10);
    // 側廊の奥行き方向の通路
    let aisle = smax(arch(p.x.abs() - 4.75, p.y, 1.1, 2.6, 2.2), END_Z + 0.2 - p.z, 0.1);
    void = smin(void, aisle, 0.10);
    // 奥の窓の抜け
    let w = arch(p.x, p.y, WIN.0, WIN.1, WIN.2).max(p.z - END_Z - 0.5);
    void = smin(void, w, 0.06);
    // 右の高窓
    let s = arch(p.z - bz, p.y, SIDE.0, SIDE.1, SIDE.2).max(SIDE_SILL - p.y).max(WALL_X - 0.6 - p.x);
    void = smin(void, s, 0.08);
    // 左の壁龕（組紐の入る浅いアーチ）
    let n = arch(p.z - bz, p.y - 0.75, 0.72, 1.7, 1.55).max(0.75 - p.y).max(-p.x - WALL_X - 0.35).max(WALL_X - 0.3 + p.x);
    void = smin(void, n, 0.05);
    -void
}
/// 雪の壁と天井
pub fn shell(cell: f32) -> TriMesh {
    let f = |p: V3| {
        let d = shell_sd(p);
        if d.abs() > 0.4 {
            return d;
        }
        // 手で削った鑿跡: 胞体ノイズの浅い匙目
        let q = v3(p.x * 1.0, p.y * 1.25, p.z);
        let (d1, d2, _) = worley(q * 7.5);
        let scoop = (d1 * d1 - 0.18).min(0.35) * 0.018;
        let _ = d2;
        d + 0.035 * fbm(p * 0.9, 3) + scoop + 0.006 * perlin(p * 14.0)
    };
    let bb = Aabb { lo: v3(-7.4, -0.3, END_Z - 1.9), hi: v3(7.3, 11.2, 7.6) };
    mesh(&f, bb, cell, 1.25)
}
/// 雪床。舞台のまわりほど細かい格子
pub fn floor(fine: f32) -> TriMesh {
    let axis = |lo: f32, hi: f32, a: f32, b: f32| {
        let mut v = vec![lo];
        let mut x = lo;
        while x < hi {
            let d = (a - x).max(x - b).max(0.0);
            x += fine * (1.0 + d * 3.2).min(9.0);
            v.push(x.min(hi));
        }
        v
    };
    let xs = axis(-7.0, 7.0, -2.2, 2.2);
    let zs = axis(-11.0, 7.4, -0.6, 4.6);
    let mut m = TriMesh::new();
    let w = xs.len();
    m.v = zs.par_iter().flat_map_iter(|&z| xs.iter().map(move |&x| v3(x, floor_h(x, z), z))).collect();
    for j in 0..zs.len() as u32 - 1 {
        for i in 0..w as u32 - 1 {
            let a = j * w as u32 + i;
            let b = a + w as u32;
            m.tri.push([a, b, a + 1]);
            m.tri.push([a + 1, b, b + 1]);
        }
    }
    // 水際からの距離は材質が何度も使うので頂点に焼いておく
    m.attr = m.v.par_iter().map(|p| { let (d, s) = stream_sd(p.x, p.z); [d, s, 0.0, 0.0] }).collect();
    m.compute_normals();
    m
}
/// 水面（さざ波つきの高さ場）。岸の少し外まで張り、床に食い込ませて終える
pub fn water(cell: f32, rings: &[(V3, f32)]) -> TriMesh {
    let (x0, x1, z0, z1) = (-1.2f32, 1.3f32, 0.10f32, 5.6f32);
    let (nx, nz) = (((x1 - x0) / cell) as usize, ((z1 - z0) / cell) as usize);
    let mut m = TriMesh::new();
    let mut id = vec![u32::MAX; (nx + 1) * (nz + 1)];
    let row: Vec<Vec<Option<V3>>> = (0..=nz)
        .into_par_iter()
        .map(|j| {
            (0..=nx)
                .map(|i| {
                    let (x, z) = (x0 + i as f32 * cell, z0 + j as f32 * cell);
                    let (sd, s) = stream_sd(x, z);
                    if sd > 0.10 {
                        return None;
                    }
                    // 流れに引かれた細波
                    let p = v3(x, 0.0, z);
                    let flow = sstep(0.32, 0.75, s);
                    let mut h = 0.0011 * perlin(v3(x * 13.0, 3.0, z * 7.0)) * (0.4 + flow) + 0.0006 * perlin(v3(x * 34.0, 9.0, z * 21.0)) * (0.3 + flow);
                    // 滴の波紋
                    for (c, amp) in rings {
                        let d = v2(x - c.x, z - c.z).len();
                        let env = bump(d - c.y * 0.5, c.y * 0.42) * sstep(0.0, 0.03, d + 0.012);
                        h += amp * (d * TAU / 0.030).cos() * env;
                    }
                    // 岸で少し持ち上がる（表面張力）
                    h += 0.004 * bump(sd - 0.015, 0.022);
                    let _ = p;
                    Some(v3(x, WATER_Y + h, z))
                })
                .collect()
        })
        .collect();
    for (j, r) in row.iter().enumerate() {
        for (i, v) in r.iter().enumerate() {
            if let Some(v) = v {
                id[j * (nx + 1) + i] = m.v.len() as u32;
                m.v.push(*v);
            }
        }
    }
    for j in 0..nz {
        for i in 0..nx {
            let q = [j * (nx + 1) + i, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1, j * (nx + 1) + i + 1].map(|k| id[k]);
            if q.contains(&u32::MAX) {
                continue;
            }
            m.tri.push([q[0], q[1], q[2]]);
            m.tri.push([q[0], q[2], q[3]]);
        }
    }
    m.compute_normals();
    m
}
/// 氷の柱（原点に立つ）。束ね柱＋台座＋柱頭
pub const COL_H: f32 = 4.15;
pub fn column(cell: f32) -> TriMesh {
    let f = |p: V3| {
        let a = p.z.atan2(p.x);
        let r = v2(p.x, p.z).len();
        // 8本の細柱を束ねた軸
        let k = (a / TAU * 8.0).round() / 8.0 * TAU;
        let c = v3(k.cos() * 0.215, 0.0, k.sin() * 0.215);
        let sh = v2(p.x - c.x, p.z - c.z).len() - 0.078;
        let core = r - 0.225;
        let mut d = smax(smin(sh, core, 0.02), (p.y - 2.0).abs() - 2.05, 0.02);
        // 蔓のように巻く細い帯
        let tw = {
            let ph = a - p.y * 2.1;
            let w = (ph / TAU * 2.0).rem_euclid(1.0) - 0.5;
            let arc = w * TAU / 2.0 * 0.29 * 0.55;
            v2(arc, r - 0.292).len() - 0.022
        };
        d = smin(d, tw.max((p.y - 2.0).abs() - 1.42), 0.015);
        // 台座
        let sqd = |h: f32, y: f32, hh: f32, b: f32| boxr(p - v3(0., y, 0.), v3(h, hh, h), b);
        d = smin(d, sqd(0.40, 0.10, 0.10, 0.015), 0.01);
        d = smin(d, sqd(0.355, 0.245, 0.05, 0.02), 0.012);
        d = smin(d, torus(p - v3(0., 0.335, 0.), 0.285, 0.050), 0.012);
        d = smin(d, torus(p - v3(0., 0.425, 0.), 0.270, 0.026), 0.012);
        // 柱頭: 葉のように開く
        let y = (p.y - 3.55) / 0.42;
        if y > -0.3 {
            let t = sat(y);
            let lobes = 0.030 * (a * 8.0).cos() * sstep(0.0, 0.6, t);
            let rr = 0.29 + 0.175 * t * t + lobes;
            let bell = smax((r - rr) * 0.8, (p.y - 3.77).abs() - 0.22, 0.02);
            d = smin(d, bell, 0.02);
            d = smin(d, torus(p - v3(0., 3.55, 0.), 0.288, 0.034), 0.01);
            d = smin(d, sqd(0.455, 4.03, 0.045, 0.012), 0.015);
            d = smin(d, sqd(0.495, 4.11, 0.036, 0.010), 0.01);
        }
        // 積み上げの目地と、ゆるい融け肌
        for y in [1.28, 2.12, 2.96] {
            d += 0.007 * bump(p.y - y, 0.006);
        }
        d + 0.004 * fbm(p * 5.0, 3) + 0.0015 * perlin(p * 23.0)
    };
    mesh(&f, Aabb { lo: v3(-0.55, -0.02, -0.55), hi: v3(0.55, 4.18, 0.55) }, cell, 1.4)
}
/// 尖頭アーチに沿う点（t=0..1 で左の起拱点→頂点→右）
pub fn arch_pt(t: f32, a: f32, h0: f32, r: f32) -> (f32, f32) {
    let top = ((r - a) / r).acos();
    let (s, side) = if t < 0.5 { (t * 2.0, -1.0) } else { ((1.0 - t) * 2.0, 1.0) };
    let ang = s * top;
    (side * (r * ang.cos() - (r - a)), h0 + r * ang.sin())
}
/// 柱間アーチの氷の縁取り（x 厚み方向、z 幅方向）。原点=柱間中心の床
pub fn rib(cell: f32) -> TriMesh {
    let (a, h0, r) = (BAY.0 - 0.02, BAY.1, BAY.2);
    let f = |p: V3| {
        let d = arch(p.z, p.y, a, h0, r); // 縁からの距離（空洞が負）
        let q = v2(d + 0.085, p.x);
        // 段のある断面
        let b1 = {
            let e = v2(q.x.abs() - 0.085, q.y.abs() - 0.10);
            v2(e.x.max(0.), e.y.max(0.)).len() + e.x.max(e.y).min(0.) - 0.015
        };
        let roll = v2(q.x + 0.10, q.y).len() - 0.055;
        let r2 = v2(q.x + 0.045, q.y.abs() - 0.105).len() - 0.032;
        let g = smin(smin(b1, roll, 0.015), r2, 0.012);
        // 珠飾り
        let s = if p.y > h0 { v2(p.z.abs() + (r - a), p.y - h0) } else { v2(1., 0.) };
        let ang = s.y.atan2(s.x) * r;
        let bead = {
            let m = (ang / 0.085).round() * 0.085;
            v3(ang - m, q.x + 0.155, q.y).len() - 0.028
        };
        let g = if p.y > h0 { smin(g, bead, 0.01) } else { g };
        g.max(h0 - 0.02 - p.y) + 0.003 * fbm(p * 6.0, 3)
    };
    mesh(&f, Aabb { lo: v3(-0.2, h0 - 0.1, -1.35), hi: v3(0.2, 6.6, 1.35) }, cell, 1.3)
}
/// 組紐（ケルト風）の透かし飾り。参照写真の椅子とアーチの模様から
pub fn tracery(cell: f32) -> TriMesh {
    // 2本の帯が8の字に絡む閉曲線 + 上の輪
    let n = 220;
    let c1: Vec<V3> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32 * TAU;
            let z = 0.62 * (2.0 * t).sin() * (0.80 - 0.18 * t.cos());
            let y = 0.86 * t.cos();
            v3(0.040 * (3.0 * t).sin(), y, z * 0.92)
        })
        .collect();
    let c2: Vec<V3> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32 * TAU;
            let r = 0.36;
            v3(0.045 * (3.0 * t + 1.4).cos(), 0.46 + r * t.sin() * 1.15, r * t.cos())
        })
        .collect();
    let c3: Vec<V3> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32 * TAU;
            let k = 0.34 + 0.055 * (3.0 * t + 0.5).cos();
            v3(0.045 * (3.0 * t).cos(), -0.45 + k * t.sin(), k * t.cos() * 1.1)
        })
        .collect();
    let prep = |c: &Vec<V3>| -> Vec<(Aabb, usize, usize)> {
        (0..c.len() - 1).step_by(10).map(|i| (Aabb::of(&c[i..=(i + 10).min(c.len() - 1)]).pad(0.09), i, (i + 10).min(c.len() - 1))).collect()
    };
    let cs = [c1, c2, c3];
    let bx: Vec<_> = cs.iter().map(prep).collect();
    let f = move |p: V3| {
        let mut d = 0.12f32;
        for (c, b) in cs.iter().zip(&bx) {
            for (bb, i, j) in b {
                if p.x < bb.lo.x || p.y < bb.lo.y || p.z < bb.lo.z || p.x > bb.hi.x || p.y > bb.hi.y || p.z > bb.hi.z {
                    continue;
                }
                for k in *i..*j {
                    let (a, e) = (c[k], c[k + 1]);
                    let (t, _) = seg_closest(p, a, e);
                    let q = p - a.lerp(e, t);
                    let tn = (e - a).norm();
                    // 角の丸い帯断面: 奥行き x と、帯の幅方向
                    let w = tn.cross(V3::X).norm();
                    let u = v2(q.x.abs() - 0.020, q.dot(w).abs() - 0.024);
                    let l = v2(u.x.max(0.), u.y.max(0.)).len() + u.x.max(u.y).min(0.) - 0.020;
                    // 帯の中央の溝
                    let l = l + 0.007 * bump(q.dot(w), 0.010);
                    d = d.min(l);
                }
            }
        }
        d + 0.002 * perlin(p * 14.0)
    };
    mesh(&f, Aabb { lo: v3(-0.14, -1.0, -0.72), hi: v3(0.14, 1.0, 0.72) }, cell, 1.2)
}
/// 奥の窓の氷レンガ。(配置, 半寸法の番号)
pub fn bricks() -> (Vec<TriMesh>, Vec<(usize, Xf)>) {
    let mut kinds = vec![];
    for k in 0..6 {
        let mut b = TriMesh::bevel_box(v3(0.443, 0.1605, 0.17), 0.007);
        let _ = k;
        b.rest = b.v.clone();
        kinds.push(b);
    }
    let mut out = vec![];
    let mut r = Rng::new(77);
    let (w, h) = (0.89, 0.325);
    for j in 0..22 {
        let y = 0.16 + j as f32 * h;
        for i in -5..=5 {
            let x = (i as f32 + if j % 2 == 0 { 0.0 } else { 0.5 }) * w + r.r(-0.001, 0.001);
            if arch(x, y, WIN.0 + 0.75, WIN.1, WIN.2 + 0.75) > 0.0 {
                continue;
            }
            let m = M3::rot(V3::Y, r.r(-0.003, 0.003)).mul(&M3::rot(V3::X, r.r(-0.004, 0.004)));
            out.push((r.u() as usize % kinds.len(), Xf::new(m, v3(x, y, END_Z - 0.75 + r.r(-0.02, 0.02)))));
        }
    }
    (kinds, out)
}
/// 先細りのつらら
pub fn icicle(seed: u64, len: f32, r0: f32) -> TriMesh {
    let mut rg = Rng::new(seed);
    let n = 40;
    let (a, b) = (rg.r(0., 9.), rg.r(0., 9.));
    let path: Vec<V3> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32;
            v3(0.012 * perlin(v3(a, t * 3.0, 0.)), -len * t, 0.012 * perlin(v3(b, t * 3.0, 5.)))
        })
        .collect();
    let rad: Vec<f32> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32;
            r0 * ((1.0 - t).powf(0.75) * (1.0 + 0.10 * (t * len * 95.0 + a).sin()) + 0.04)
        })
        .collect();
    TriMesh::tube(&path, &rad, 24)
}
