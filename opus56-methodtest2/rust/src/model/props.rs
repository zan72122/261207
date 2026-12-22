//! 台座・白鳥・シャンデリア・滴。
use super::layout::*;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;
use crate::sdf::*;

/// ユニコーンの台座。参照写真の「荒く割った氷塊＋下の透明な板」。原点=床の中心
pub fn pedestal(cell: f32) -> TriMesh {
    let rests = super::unicorn::rests();
    let f = |p: V3| {
        let h = PED_H;
        // 上段: 岩肌のような垂直の割れ
        let a = p.z.atan2(p.x);
        let col = {
            let (c1, c2, _) = worley(v3(p.x * 4.2, p.y * 0.55, p.z * 4.2));
            (c2 - c1).min(0.45)
        };
        let _ = a;
        let q = v3(p.x, p.y - h * 0.62, p.z);
        let mut d = boxr(q, v3(1.13, h * 0.38, 0.62), 0.10);
        d += 0.030 * (0.45 - col) * sstep(0.0, 0.1, h - p.y) + 0.016 * fbm(p * 3.2, 3) - 0.012;
        // 横たわる脚のまわりに雪が盛り上がり、少し埋もれて重さが出る
        let foot = v3(p.x, 0.0, p.z);
        let near = rests.iter().map(|(a, b)| seg_closest(foot, *a, *b).1).fold(f32::INFINITY, f32::min);
        d -= 0.019 * bump(near, 0.060) * (1.0 + 0.35 * perlin(p * 23.0)) * sstep(h - 0.08, h - 0.01, p.y);
        // 溶けて流れ落ちる左前の縁
        let m = bump(v2(p.x + 0.82, p.z - 0.55).len(), 0.34);
        d += 0.045 * m + 0.012 * m * perlin(v3(p.x * 26.0, p.y * 2.0, p.z * 26.0));
        // 下段の板
        let s = boxr(p - v3(0., 0.085, 0.), v3(1.24, 0.095, 0.72), 0.02) + 0.003 * fbm(p * 5.0, 2);
        smin(d, s, 0.02).max(-0.03 - p.y)
    };
    mesh(&f, Aabb { lo: v3(-1.35, -0.05, -0.85), hi: v3(1.35, 0.66, 0.85) }, cell, 1.5)
}
/// 羽根1枚（閉じた薄い殻）。根元が原点、+X へ伸び、厚みは Z
fn feather(len: f32, wid: f32, curve: f32, th: f32) -> TriMesh {
    let (nu, nv) = (22, 8);
    let mut m = TriMesh::new();
    let pt = |t: f32, s: f32, side: f32| {
        // 先の丸い輪郭
        let w = wid * (t * 4.0).min(1.0).powf(0.6) * (1.0 - (sat((t - 0.72) / 0.28)).powf(2.4)).max(0.0).sqrt();
        let y = s * w;
        let e = (1.0 - s * s).max(0.0).sqrt();
        let rib = 0.0035 * bump(s, 0.12) * (1.0 - t);
        // 根元と先で表裏を合わせて閉じる（屈折体なので穴は許されない）
        let cap = (t * 12.0).min((1.0 - t) * 16.0).clamp(0.0, 1.0).sqrt();
        let barb = 0.0007 * ((t * 60.0 + s.abs() * 9.0) * 1.0).sin() * e;
        v3(len * t, y - 0.10 * wid * t, curve * len * t * t + side * cap * (th * e * (1.0 - 0.6 * t) + rib + barb) - 0.25 * wid * s * s)
    };
    for side in [1.0, -1.0] {
        let b = m.v.len() as u32;
        for i in 0..=nu {
            for j in 0..=nv {
                m.v.push(pt(i as f32 / nu as f32, j as f32 / nv as f32 * 2.0 - 1.0, side));
            }
        }
        let w = nv as u32 + 1;
        for i in 0..nu as u32 {
            for j in 0..nv as u32 {
                let a = b + i * w + j;
                let q = [a, a + w, a + w + 1, a + 1];
                if side > 0.0 {
                    m.tri.push([q[0], q[1], q[2]]);
                    m.tri.push([q[0], q[2], q[3]]);
                } else {
                    m.tri.push([q[0], q[2], q[1]]);
                    m.tri.push([q[0], q[3], q[2]]);
                }
            }
        }
    }
    m.compute_normals();
    m
}
/// 白鳥。頭は −X 側。原点=水鳥の胸の下（台座の上面）
pub fn swan(cell: f32) -> TriMesh {
    let neck = [
        v3(-0.235, 0.205, 0.),
        v3(-0.330, 0.300, 0.),
        v3(-0.345, 0.420, 0.),
        v3(-0.275, 0.540, 0.),
        v3(-0.235, 0.665, 0.),
        v3(-0.285, 0.775, 0.),
        v3(-0.375, 0.800, 0.),
        v3(-0.445, 0.755, 0.),
    ];
    let np: Vec<V3> = (0..=40).map(|i| catmull(&neck, i as f32 / 40.0)).collect();
    let nr: Vec<f32> = (0..=40).map(|i| curve1(&[(0.0, 0.092), (0.18, 0.066), (0.45, 0.044), (0.75, 0.034), (1.0, 0.033)], i as f32 / 40.0)).collect();
    let f = |p: V3| {
        let s = v3(p.x, p.y, p.z.abs());
        let mut d = ellipsoid(p - v3(0.03, 0.150, 0.), v3(0.345, 0.150, 0.190));
        d = smin(d, ellipsoid(p - v3(-0.185, 0.175, 0.), v3(0.155, 0.140, 0.140)), 0.07);
        // 尾
        let t = p - v3(0.36, 0.205, 0.);
        d = smin(d, ellipsoid(M3::rot(V3::Z, 0.42).tmulv(t), v3(0.140, 0.030, 0.085)), 0.05);
        d = smin(d, polytube(p, &np, &nr), 0.055);
        // 頭とくちばし
        let h = v3(-0.462, 0.738, 0.);
        d = smin(d, ellipsoid(M3::rot(V3::Z, 0.55).tmulv(p - h), v3(0.060, 0.038, 0.034)), 0.022);
        d = smin(d, cone(p * v3(1., 1., 0.85), h + v3(-0.035, -0.022, 0.), h + v3(-0.125, -0.085, 0.), 0.021, 0.0095) , 0.012);
        d = smin(d, sphere(s, h + v3(-0.028, 0.010, 0.028), 0.0065), 0.004);
        d = smin(d, sphere(p, h + v3(-0.045, 0.004, 0.), 0.014), 0.010);
        (d + 0.0018 * fbm(p * 18.0, 2)).max(-p.y)
    };
    let mut m = mesh(&f, Aabb { lo: v3(-0.70, -0.02, -0.30), hi: v3(0.60, 0.90, 0.30) }, cell, 1.3);
    m.rest.clear();
    m.attr = vec![[0.0; 4]; m.v.len()];
    let own = m.v.len();
    // 翼: 肩から背へ掲げ、羽根は後ろへ流れて重なる（前縁の骨に沿って3列）
    let mut r = Rng::new(3);
    for side in [1.0f32, -1.0] {
        // 前縁: 肩 → 持ち上がった手首 → 後ろへ折れる翼先
        let lead = [v3(-0.215, 0.205, 0.130), v3(-0.205, 0.330, 0.172), v3(-0.120, 0.435, 0.190), v3(0.000, 0.470, 0.180), v3(0.110, 0.455, 0.160)];
        let lead: Vec<V3> = lead.iter().map(|p| v3(p.x, p.y, p.z * side)).collect();
        // (枚数, 長さ前, 長さ後, 幅, 外への浮き, 沈み込み)
        for (row, n, l0, l1, w, lift) in [(0, 15, 0.30, 0.50, 0.047, 0.0), (1, 14, 0.20, 0.33, 0.043, 0.011), (2, 13, 0.12, 0.19, 0.037, 0.021)] {
            for i in 0..n {
                let t = i as f32 / (n - 1) as f32;
                let base = catmull(&lead, lerp(0.02, 0.98, t)) + v3(0.0, 0.0, side * lift);
                // 根元の羽根は体に沿って低く、翼先ほど上へ反る
                let el = lerp(-0.42, 0.36, t.powf(0.8)) + r.n() * 0.012;
                let len = lerp(l0, l1, t.powf(0.7)) * r.r(0.97, 1.03);
                let dir = v3(el.cos(), el.sin(), side * lerp(-0.02, -0.16, t)).norm();
                let nrm = v3(0.02, 0.16, side).norm();
                let fr = Frame::from_nt(nrm, dir);
                let x = Xf::new(M3 { c: [fr.u, fr.v, fr.w] }, base);
                m.append(&feather(len, w, -0.06, 0.0046).transformed(&x));
            }
            let _ = row;
        }
        // 前縁の丸い肩羽
        let pts: Vec<V3> = (0..=30).map(|k| catmull(&lead, k as f32 / 30.0)).collect();
        let rad: Vec<f32> = (0..=30).map(|k| { let t = k as f32 / 30.0; 0.030 * (1.0 - 0.72 * t) + 0.004 }).collect();
        let mut arm = TriMesh::tube(&pts, &rad, 20);
        arm.attr = vec![[0.0; 4]; arm.v.len()];
        m.append(&arm);
    }
    // 尾羽
    for i in 0..9 {
        let a = (i as f32 - 4.0) * 0.13;
        let dir = v3(a.cos() * 0.9, 0.42 - a.abs() * 0.12, a.sin()).norm();
        let fr = Frame::from_nt(v3(-0.42, 0.9, 0.), dir);
        m.append(&feather(0.20, 0.034, 0.10, 0.0045).transformed(&Xf::new(M3 { c: [fr.u, fr.v, fr.w] }, v3(0.33, 0.205 - 0.003 * i as f32, a * 0.10))));
    }
    // 羽根の印（材質が霜を厚くする）
    m.attr[own..].iter_mut().for_each(|a| a[0] = 1.0);
    m
}
/// 小ぶりの氷の台（白鳥・飾り用）
pub fn plinth(cell: f32) -> TriMesh {
    let f = |p: V3| {
        let a = p.z.atan2(p.x);
        let r = v2(p.x, p.z).len() + 0.008 * (a * 12.0).cos();
        let pr = curve1(
            &[(0.0, 0.40), (0.06, 0.40), (0.10, 0.34), (0.16, 0.30), (0.30, 0.215), (0.50, 0.185), (0.66, 0.215), (0.76, 0.32), (0.82, 0.40), (0.88, 0.42), (0.95, 0.42)],
            p.y,
        );
        smax((r - pr) * 0.75, (p.y - 0.46).abs() - 0.47, 0.018) + 0.003 * fbm(p * 7.0, 2)
    };
    mesh(&f, Aabb { lo: v3(-0.5, -0.03, -0.5), hi: v3(0.5, 0.97, 0.5) }, cell, 1.5)
}
/// 滴（しずく）
pub fn drop(r: f32, stretch: f32) -> TriMesh {
    let n = 24;
    let prof: Vec<(f32, f32)> = (0..=n)
        .map(|i| {
            let a = -PI / 2.0 + PI * i as f32 / n as f32;
            let y = a.sin();
            let k = if y > 0.0 { 1.0 - 0.55 * y.powf(1.3) * stretch } else { 1.0 };
            (r * (a.cos() * k).max(1e-3), r * y * (1.0 + if y > 0.0 { stretch } else { 0.0 }))
        })
        .collect();
    TriMesh::lathe(&prof, 28, |_, _, r| r)
}
/// カットした宝石の雫（平らな面）
pub fn prism(r: f32, l: f32, seg: usize) -> TriMesh {
    let ring = |rr: f32, y: f32, tw: f32| -> Vec<V3> { (0..seg).map(|i| { let a = (i as f32 + tw) / seg as f32 * TAU; v3(rr * a.cos(), y, rr * a.sin()) }).collect() };
    let rows = [ring(r * 0.35, 0.0, 0.0), ring(r * 0.95, -l * 0.20, 0.5), ring(r, -l * 0.34, 0.0), ring(r * 0.55, -l * 0.72, 0.5), ring(r * 0.04, -l, 0.0)];
    let mut m = TriMesh::new();
    let mut face = |p: &[V3]| {
        let c = p.iter().copied().sum::<V3>() / p.len() as f32;
        let mut n = (p[1] - p[0]).cross(p[2] - p[0]).norm();
        let flip = n.dot(c - v3(0., -l * 0.4, 0.)) < 0.0;
        if flip {
            n = -n
        }
        let b = m.v.len() as u32;
        for q in p {
            m.v.push(*q);
            m.n.push(n);
        }
        for k in 1..p.len() as u32 - 1 {
            m.tri.push(if flip { [b, b + k + 1, b + k] } else { [b, b + k, b + k + 1] });
        }
    };
    face(&rows[0]);
    for k in 0..4 {
        for i in 0..seg {
            let j = (i + 1) % seg;
            let (a, b) = (&rows[k], &rows[k + 1]);
            if k % 2 == 0 {
                face(&[a[i], b[i], a[j]]);
                face(&[a[j], b[i], b[j]]);
            } else {
                face(&[a[i], b[i], b[j]]);
                face(&[a[i], b[j], a[j]]);
            }
        }
    }
    face(&rows[4]);
    m
}
pub struct Chandelier {
    /// 氷の骨組み
    pub ice: TriMesh,
    pub candle: TriMesh,
    /// 炎の位置
    pub flames: Vec<V3>,
    /// 雫の形と配置
    pub gems: [TriMesh; 3],
    pub gem_x: Vec<(usize, Xf)>,
}
/// 原点=吊り元。下へ約1.5m
pub fn chandelier() -> Chandelier {
    let mut ice = TriMesh::new();
    let mut candle = TriMesh::new();
    let mut flames = vec![];
    let mut gx = vec![];
    let mut r = Rng::new(8);
    let prof = [
        (0.008, 0.0), (0.012, -0.25), (0.05, -0.27), (0.07, -0.31), (0.03, -0.35), (0.028, -0.42), (0.085, -0.47), (0.115, -0.54), (0.09, -0.61), (0.035, -0.65), (0.030, -0.76), (0.075, -0.80),
        (0.135, -0.87), (0.150, -0.93), (0.10, -1.00), (0.045, -1.04), (0.040, -1.10), (0.075, -1.14), (0.085, -1.19), (0.05, -1.25), (0.012, -1.30),
    ];
    let mut pf: Vec<(f32, f32)> = vec![];
    let kx: Vec<(f32, f32)> = prof.iter().rev().map(|p| (p.1, p.0)).collect();
    for i in 0..=130 {
        let y = -1.30 + 1.30 * i as f32 / 130.0;
        pf.push((curve1(&kx, y), y));
    }
    ice.append(&TriMesh::lathe(&pf, 96, |a, y, r| r * (1.0 + 0.045 * (a * 12.0 + y * 6.0).cos())));
    for (tier, n, y0, reach, rise) in [(0, 8, -0.93, 0.72, 0.17), (1, 6, -0.54, 0.44, 0.15)] {
        let mut tips = vec![];
        for i in 0..n {
            let a = (i as f32 + 0.5 * tier as f32) / n as f32 * TAU;
            let d = v3(a.cos(), 0., a.sin());
            let ctl = [
                v3(0., y0, 0.) + d * 0.08,
                v3(0., y0 - 0.12, 0.) + d * (reach * 0.35),
                v3(0., y0 - 0.13, 0.) + d * (reach * 0.72),
                v3(0., y0 + rise * 0.25, 0.) + d * (reach * 1.0),
                v3(0., y0 + rise, 0.) + d * reach,
            ];
            let pts: Vec<V3> = (0..=36).map(|k| catmull(&ctl, k as f32 / 36.0)).collect();
            let rad: Vec<f32> = (0..=36).map(|k| 0.0165 * (1.0 + 0.30 * (k as f32 * 1.4).cos().max(0.0)) * lerp(1.15, 0.75, k as f32 / 36.0)).collect();
            ice.append(&TriMesh::tube(&pts, &rad, 14));
            // 渦巻きの飾り
            let sc: Vec<V3> = (0..=30)
                .map(|k| {
                    let t = k as f32 / 30.0;
                    let an = t * TAU * 1.25;
                    let rr = 0.075 * (1.0 - t * 0.75);
                    v3(0., y0 - 0.05 + rr * an.sin(), 0.) + d * (reach * 0.52 + rr * an.cos())
                })
                .collect();
            let sr: Vec<f32> = (0..=30).map(|k| lerp(0.0095, 0.0045, k as f32 / 30.0)).collect();
            ice.append(&TriMesh::tube(&sc, &sr, 10));
            let top = ctl[4];
            // 受け皿とろうそく
            let cup = TriMesh::lathe(&[(0.012, -0.015), (0.035, 0.0), (0.056, 0.014), (0.060, 0.020), (0.030, 0.019), (0.022, 0.024), (0.022, 0.040)], 40, |a, y, r| {
                if y > 0.0 && y < 0.021 { r * (1.0 + 0.05 * (a * 10.0).cos()) } else { r }
            });
            ice.append(&cup.transformed(&Xf::translate(top)));
            let hc = 0.115 * r.r(0.85, 1.1);
            let cd = TriMesh::lathe(&[(0.0145, 0.0), (0.0145, hc * 0.8), (0.0140, hc - 0.004), (0.010, hc), (0.002, hc - 0.002)], 28, |a, y, r| r * (1.0 + 0.02 * (a * 3.0 + y * 40.0).sin()));
            candle.append(&cd.transformed(&Xf::translate(top + v3(0., 0.030, 0.))));
            flames.push(top + v3(0., 0.030 + hc + 0.016, 0.));
            // 皿の縁の雫
            for k in 0..6 {
                let b = k as f32 / 6.0 * TAU;
                gx.push((0, Xf::new(M3::rot(V3::Y, r.r(0., 6.)), top + v3(0.056 * b.cos(), 0.012, 0.056 * b.sin()))));
            }
            gx.push((1, Xf::new(M3::rot(V3::Y, r.r(0., 6.)), pts[18] - v3(0., 0.016, 0.))));
            tips.push(top);
        }
        // 垂れ飾り: 腕から腕へ、珠を連ねる
        for i in 0..n {
            let (a, b) = (tips[i], tips[(i + 1) % n]);
            let m = 15;
            for k in 1..m {
                let t = k as f32 / m as f32;
                let p = a.lerp(b, t) - v3(0., 0.13 * 4.0 * t * (1.0 - t), 0.);
                gx.push((if k == m / 2 { 1 } else { 0 }, Xf::new(M3::rot(V3::Y, r.r(0., 6.)), p)));
            }
        }
        for i in 0..n {
            let (a, b) = (tips[i], v3(0., y0 + 0.36, 0.));
            for k in 1..14 {
                let t = k as f32 / 14.0;
                let p = a.lerp(b, t) - v3(0., 0.10 * 4.0 * t * (1.0 - t), 0.);
                gx.push((0, Xf::new(M3::rot(V3::Y, r.r(0., 6.)), p)));
            }
        }
    }
    // 中央の大きな雫と、下の輪の氷柱
    gx.push((2, Xf::translate(v3(0., -1.29, 0.))));
    for i in 0..12 {
        let a = i as f32 / 12.0 * TAU;
        gx.push((1, Xf::translate(v3(0.14 * a.cos(), -0.95, 0.14 * a.sin()))));
    }
    Chandelier { ice, candle, flames, gems: [prism(0.0085, 0.030, 6), prism(0.017, 0.078, 8), prism(0.045, 0.17, 8)], gem_x: gx }
}
/// 柱に付ける氷の燭台。原点=柱の表面、+X へ張り出す。返り値 (氷, ろう, 炎の位置)
pub fn sconce() -> (TriMesh, TriMesh, [V3; 2]) {
    let (mut ice, mut wax) = (TriMesh::new(), TriMesh::new());
    // 壁板
    let mut plate = TriMesh::lathe(&[(0.050, -0.016), (0.060, -0.008), (0.060, 0.006), (0.048, 0.014), (0.012, 0.022)], 40, |a, _, r| r * (1.0 + 0.10 * (a * 6.0).cos()));
    plate.transform(&Xf::new(M3::rot(V3::Z, -PI / 2.0), V3::ZERO));
    ice.append(&plate);
    let mut fl = [V3::ZERO; 2];
    for (k, s) in [1.0f32, -1.0].into_iter().enumerate() {
        let ctl = [v3(0.0, 0.0, 0.0), v3(0.07, -0.060, s * 0.035), v3(0.150, -0.050, s * 0.085), v3(0.175, 0.030, s * 0.105), v3(0.175, 0.075, s * 0.105)];
        let pts: Vec<V3> = (0..=28).map(|i| catmull(&ctl, i as f32 / 28.0)).collect();
        let rad: Vec<f32> = (0..=28).map(|i| lerp(0.0135, 0.0090, i as f32 / 28.0)).collect();
        ice.append(&TriMesh::tube(&pts, &rad, 14));
        let top = ctl[4];
        ice.append(&TriMesh::lathe(&[(0.012, -0.012), (0.034, 0.0), (0.050, 0.013), (0.053, 0.018), (0.028, 0.017), (0.020, 0.022), (0.020, 0.036)], 36, |a, y, r| if y > 0.0 && y < 0.02 { r * (1.0 + 0.06 * (a * 8.0).cos()) } else { r }).transformed(&Xf::translate(top)));
        let h = 0.125 - 0.022 * k as f32;
        wax.append(&TriMesh::lathe(&[(0.0135, 0.0), (0.0135, h * 0.8), (0.0130, h - 0.004), (0.009, h), (0.002, h - 0.002)], 24, |a, y, r| r * (1.0 + 0.02 * (a * 3.0 + y * 40.0).sin())).transformed(&Xf::translate(top + v3(0., 0.028, 0.))));
        fl[k] = top + v3(0., 0.028 + h + 0.016, 0.);
    }
    (ice, wax, fl)
}
/// 炎（上へ尖る雫形）
pub fn flame() -> TriMesh {
    let n = 20;
    let prof: Vec<(f32, f32)> = (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32;
            (0.0075 * (t * PI).sin().max(0.02).powf(0.8) * (1.0 - 0.55 * t), 0.042 * t - 0.012)
        })
        .collect();
    TriMesh::lathe(&prof, 20, |_, _, r| r)
}
#[cfg(test)]
mod tests {
    use super::*;
    fn vol(m: &TriMesh) -> f32 {
        m.tri.iter().map(|t| m.v[t[0] as usize].dot(m.v[t[1] as usize].cross(m.v[t[2] as usize])) / 6.0).sum()
    }
    /// 屈折体は「法線が外」でないと内外が逆転し、外側が氷で満たされてしまう
    #[test]
    fn glass_parts_face_outward() {
        let c = chandelier();
        for (n, m) in [("羽根", feather(0.4, 0.05, -0.1, 0.005)), ("雫", prism(0.01, 0.04, 6)), ("滴", drop(0.01, 0.8)), ("灯架", c.ice), ("燭台", sconce().0), ("つらら", super::super::hall::icicle(1, 0.3, 0.02))] {
            assert!(vol(&m) > 0.0, "{n} が裏返し: {}", vol(&m));
            // 閉じているか（位置で縫い合わせて稜を数える）
            let mut id = std::collections::HashMap::new();
            let k: Vec<u32> = m.v.iter().map(|p| { let l = id.len() as u32; *id.entry([(p.x * 1e5).round() as i32, (p.y * 1e5).round() as i32, (p.z * 1e5).round() as i32]).or_insert(l) }).collect();
            let mut e = std::collections::HashMap::new();
            for t in &m.tri {
                let t = t.map(|i| k[i as usize]);
                if t[0] == t[1] || t[1] == t[2] || t[0] == t[2] { continue; }
                for j in 0..3 {
                    let (a, b) = (t[j], t[(j + 1) % 3]);
                    *e.entry((a.min(b), a.max(b))).or_insert(0) += if a < b { 1 } else { -1 };
                }
            }
            let open = e.values().filter(|c| **c != 0).count();
            assert!(open * 200 <= e.len(), "{n} に穴: {open}/{}", e.len());
        }
    }
}
