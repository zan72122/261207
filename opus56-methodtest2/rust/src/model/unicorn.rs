//! 伏せた氷のユニコーン（参照写真の姿勢）。頭は左(−X)、台座の上面が y=0。
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;
use crate::sdf::*;

/// 頭部の局所座標（原点=うなじ、x=鼻先方向、y=額側）→ 彫刻座標
pub fn head_xf() -> Xf {
    // 鼻先を左下へ。わずかに手前（+Z）へ首を回す
    let dir = v3(-0.86, -0.50, 0.10).norm();
    let up = v3(-0.50, 0.86, 0.05);
    let z = dir.cross(up).norm();
    let up = z.cross(dir);
    Xf::new(M3 { c: [dir, up, z] }, v3(-0.735, 1.215, 0.03))
}
/// プリンセスの指が触れる点（鼻づら）と外向き
pub fn touch() -> (V3, V3) {
    let x = head_xf();
    (x.p(v3(0.405, 0.012, -0.018)), x.v(v3(0.55, 0.80, 0.0)).norm())
}
/// 溶け水の伝う道筋（彫刻座標）
pub fn melt_path() -> Vec<V3> {
    let x = head_xf();
    vec![
        x.p(v3(0.45, 0.0, 0.0)),
        x.p(v3(0.34, -0.02, 0.05)),
        x.p(v3(0.18, -0.10, 0.06)),
        v3(-0.70, 0.98, 0.08),
        v3(-0.62, 0.78, 0.12),
        v3(-0.60, 0.58, 0.14),
        v3(-0.60, 0.40, 0.16),
        v3(-0.66, 0.22, 0.20),
        v3(-0.72, 0.05, 0.26),
    ]
}
/// 溶け具合 0..1（彫刻座標）。形・霜・濡れの全部がこれを使う
pub fn melt(p: V3) -> f32 {
    let path = melt_path();
    let mut m = 0.0f32;
    for i in 0..path.len() - 1 {
        let (t, d) = seg_closest(p, path[i], path[i + 1]);
        let s = (i as f32 + t) / (path.len() - 1) as f32;
        let w = lerp(0.20, 0.115, s);
        m = m.max(1.0 - sstep(w * 0.45, w * 1.25, d + 0.05 * fbm(p * 9.0, 3)));
    }
    // 下へ行くほど筋状
    m
}
fn squash(p: V3, a: V3, b: V3, ra: f32, rb: f32, kz: f32) -> f32 {
    // z 方向に薄い楕円断面の円錐
    let k = v3(1.0, 1.0, kz);
    cone(p * k, a * k, b * k, ra, rb) / kz.max(1.0).sqrt()
}
fn head_sd(q: V3) -> f32 {
    let z = q.z.abs();
    let s = v3(q.x, q.y, z);
    // 頭蓋〜鼻梁
    let mut d = squash(q, v3(0.03, -0.015, 0.), v3(0.39, -0.040, 0.), 0.092, 0.050, 1.22);
    d = smin(d, capsule(q * v3(1., 1., 1.05), v3(0.05, 0.028, 0.), v3(0.40, 0.000, 0.), 0.040), 0.035);
    // 額と眼窩の張り
    d = smin(d, ellipsoid(s - v3(0.10, 0.018, 0.030), v3(0.075, 0.050, 0.048)), 0.03);
    // えら（丸い頬）
    d = smin(d, ellipsoid(s - v3(0.105, -0.082, 0.026), v3(0.098, 0.088, 0.036)), 0.035);
    // 頬骨の稜
    d = smin(d, cone(s, v3(0.165, -0.022, 0.066), v3(0.300, -0.032, 0.046), 0.013, 0.007), 0.022);
    // 鼻づら・上唇・下あご
    d = smin(d, ellipsoid(q - v3(0.425, -0.034, 0.), v3(0.060, 0.050, 0.050)), 0.03);
    d = smin(d, ellipsoid(q - v3(0.468, -0.050, 0.), v3(0.028, 0.030, 0.036)), 0.018);
    d = smin(d, cone(q, v3(0.25, -0.098, 0.), v3(0.425, -0.092, 0.), 0.026, 0.024), 0.030);
    // 鼻孔: 縁を盛って中を彫る
    let n = s - v3(0.455, -0.018, 0.036);
    d = smin(d, ellipsoid(n, v3(0.022, 0.024, 0.016)), 0.012);
    let nn = M3::rot(V3::Z, 0.5).tmulv(n - v3(0.006, 0.0, 0.010));
    d = smax(d, -ellipsoid(nn, v3(0.009, 0.017, 0.012)), 0.007);
    // 口の線
    let m = capsule(s, v3(0.485, -0.073, 0.0), v3(0.385, -0.076, 0.050), 0.0045).min(capsule(s, v3(0.385, -0.076, 0.050), v3(0.355, -0.070, 0.056), 0.0035));
    d = smax(d, -m, 0.006);
    // 目: 窪み→上まぶた→眼球
    let e = v3(0.128, 0.006, 0.071);
    d = smax(d, -ellipsoid(s - e - v3(0.0, 0.0, 0.020), v3(0.028, 0.020, 0.017)), 0.012);
    d = smin(d, sphere(s, e - v3(0., 0., 0.004), 0.0205), 0.0035);
    let brow = capsule(s, e + v3(-0.030, 0.006, 0.006), e + v3(0.0, 0.021, 0.012), 0.0065).min(capsule(s, e + v3(0.0, 0.021, 0.012), e + v3(0.032, 0.008, 0.004), 0.006));
    d = smin(d, brow, 0.010);
    d = smin(d, capsule(s, e + v3(-0.022, -0.012, 0.008), e + v3(0.026, -0.010, 0.005), 0.0045), 0.008);
    // 耳
    let er = M3 { c: [v3(0.95, 0.05, 0.30).norm(), v3(-0.02, 0.97, 0.24).norm(), v3(-0.30, -0.24, 0.92).norm()] }.tmulv(s - v3(-0.005, 0.062, 0.046));
    if er.y > -0.05 {
        let t = sat(er.y / 0.135);
        let w = 0.030 * (t * PI * 0.80 + 0.45).sin().max(0.0) * (1.0 - t * t * 0.35) + 0.002;
        let ear = v2((er.x / w.max(1e-3)).abs(), er.z / 0.020).len();
        let ear = ((ear - 1.0) * w * 0.7).max(er.y - 0.137).max(-er.y - 0.03);
        let hollow = v2(er.x / (w * 0.62).max(1e-3), (er.z - 0.016) / 0.017).len();
        let ear = smax(ear, -((hollow - 1.0) * w * 0.5).max(0.012 - er.y).max(er.y - 0.118), 0.004);
        d = smin(d, ear, 0.012);
    }
    d
}
/// 角（頭部座標の根元と先）
const HORN_A: V3 = v3(0.075, 0.052, 0.0);
const HORN_B: V3 = v3(0.250, 0.435, 0.0);
fn horn_sd(q: V3) -> f32 {
    let ax = (HORN_B - HORN_A).norm();
    let l = (HORN_B - HORN_A).len();
    let p = q - HORN_A;
    let h = p.dot(ax);
    let r = p - ax * h;
    let f = Frame::from_n(ax);
    let a = r.dot(f.v).atan2(r.dot(f.u));
    let t = sat(h / l);
    // 螺旋の溝
    let w = ((a / TAU * 2.0 - h * 17.0).rem_euclid(1.0) - 0.5).abs() * 2.0;
    let rad = lerp(0.0245, 0.0022, t) * (0.86 + 0.20 * (1.0 - w * w));
    ((r.len() - rad) * 0.8).max(-h - 0.03).max(h - l)
}
struct Strand {
    pts: Vec<V3>,
    r: Vec<f32>,
    bb: Aabb,
}
fn strand(pts: Vec<V3>, r0: f32, r1: f32) -> Strand {
    let n = pts.len();
    let r: Vec<f32> = (0..n)
        .map(|i| {
            let t = i as f32 / (n - 1) as f32;
            lerp(r0, r1, t * t) * (0.55 + 0.45 * (t * 3.0).min(1.0))
        })
        .collect();
    let bb = Aabb::of(&pts).pad(0.06);
    Strand { pts, r, bb }
}
/// たてがみ・前髪・尾の房（彫刻座標）
fn mane() -> Vec<Strand> {
    let mut o = vec![];
    let mut g = Rng::new(31);
    let hx = head_xf();
    // うなじ〜き甲の稜線
    let crest = [hx.p(v3(-0.02, 0.055, 0.0)), v3(-0.655, 1.17, 0.015), v3(-0.545, 1.04, 0.01), v3(-0.44, 0.88, 0.0), v3(-0.34, 0.74, 0.0), v3(-0.22, 0.655, 0.0)];
    for layer in 0..3 {
        let n = 17;
        for i in 0..n {
            let s = (i as f32 + 0.5 + g.r(-0.3, 0.3)) / n as f32;
            for side in [1.0f32, -1.0] {
                if side < 0.0 && g.f() < 0.35 {
                    continue;
                }
                let r = catmull(&crest, s);
                let len = lerp(0.27, 0.40, (s * PI).sin()) * g.r(0.75, 1.15) * (1.0 - layer as f32 * 0.12);
                // 首に沿って後ろ下へ流れ、毛先で跳ねる
                let back = lerp(0.55, 0.85, s);
                let ph = g.r(0.0, TAU);
                let wav = g.r(0.014, 0.030);
                let out = 0.075 + 0.020 * layer as f32;
                let k = 14;
                let pts = (0..=k)
                    .map(|j| {
                        let t = j as f32 / k as f32;
                        let w = (t * 5.2 + ph).sin() * wav * t;
                        let up = 0.030 * (t * PI).sin() * (1.0 + 0.5 * layer as f32);
                        r + v3(back * len * t + w, up - len * (0.62 * t + 0.35 * t * t), side * (out * (t * 2.2).min(1.0).powf(0.7) + 0.030 * t * t + 0.4 * w))
                    })
                    .collect();
                o.push(strand(pts, g.r(0.022, 0.030), 0.004));
            }
        }
    }
    // 前髪
    for i in 0..7 {
        let z = (i as f32 - 3.0) / 3.0;
        let ph = g.r(0., TAU);
        let l = g.r(0.12, 0.18);
        let pts = (0..=10)
            .map(|j| {
                let t = j as f32 / 10.0;
                hx.p(v3(0.0 + l * t, 0.075 + 0.022 * (t * PI).sin() - 0.050 * t * t, z * (0.022 + 0.055 * t) + 0.010 * (t * 5.0 + ph).sin() * t))
            })
            .collect();
        o.push(strand(pts, 0.017, 0.003));
    }
    // 尾: 台座に沿って流れ落ちる
    for i in 0..26 {
        let a = i as f32 / 26.0 * TAU;
        let rr = g.r(0.3, 1.0);
        let (ca, sa) = (a.cos() * rr, a.sin() * rr);
        let ph = g.r(0., TAU);
        let l = g.r(0.85, 1.05);
        let pts = (0..=22)
            .map(|j| {
                let t = j as f32 / 22.0;
                let c = catmull(&[v3(0.72, 0.50, 0.0), v3(0.90, 0.50, 0.04), v3(1.00, 0.33, 0.12), v3(1.00, 0.14, 0.24), v3(0.86, 0.065, 0.42), v3(0.58, 0.055, 0.52), v3(0.32, 0.05, 0.50)], t * l);
                let sp = 0.028 + 0.075 * (t * PI).sin();
                c + v3(ca * sp * 0.8, sa * sp * 0.55 + 0.012 * (t * 8.0 + ph).sin(), ca * sp * 0.6 + 0.018 * (t * 7.0 + ph).cos() * t)
            })
            .collect();
        o.push(strand(pts, 0.030, 0.005));
    }
    o
}
fn body_sd(p: V3) -> f32 {
    // 胴
    let mut d = ellipsoid(p - v3(-0.05, 0.350, 0.), v3(0.50, 0.275, 0.235));
    d = smin(d, ellipsoid(p - v3(-0.385, 0.400, 0.), v3(0.235, 0.260, 0.195)), 0.10);
    d = smin(d, ellipsoid(p - v3(0.17, 0.290, 0.01), v3(0.42, 0.245, 0.250)), 0.10);
    d = smin(d, ellipsoid(p - v3(0.50, 0.375, 0.), v3(0.315, 0.285, 0.245)), 0.12);
    // き甲と背
    d = smin(d, capsule(p, v3(-0.26, 0.555, 0.), v3(0.02, 0.570, 0.), 0.055), 0.12);
    // 首: 弓なり、上へ細く薄い
    let nk = [v3(-0.345, 0.500, 0.), v3(-0.475, 0.740, 0.005), v3(-0.595, 0.960, 0.012), v3(-0.690, 1.140, 0.022)];
    let nr = [0.205, 0.158, 0.120, 0.093];
    let mut n = f32::INFINITY;
    for i in 0..3 {
        n = smin(n, squash(p, nk[i], nk[i + 1], nr[i], nr[i + 1], 1.42), 0.03);
    }
    d = smin(d, n, 0.11);
    // のどの筋と頸溝
    let zz = v3(p.x, p.y, p.z.abs());
    d = smin(d, cone(zz, v3(-0.775, 1.05, 0.045), v3(-0.555, 0.60, 0.085), 0.020, 0.036), 0.045);
    // 肩甲と胸筋
    d = smin(d, ellipsoid(M3::rot(V3::Z, -0.45).tmulv(zz - v3(-0.330, 0.420, 0.150)), v3(0.105, 0.215, 0.070)), 0.055);
    d = smin(d, ellipsoid(zz - v3(-0.555, 0.375, 0.070), v3(0.075, 0.110, 0.070)), 0.045);
    // 腿（手前と奥）
    d = smin(d, ellipsoid(M3::rot(V3::Z, 0.35).tmulv(zz - v3(0.455, 0.255, 0.190)), v3(0.270, 0.195, 0.105)), 0.050);
    // 肋のかすかな影
    let rib = ((p.x * 1.0 + p.y * 0.25) * 34.0).sin() * 0.0022 * bump(p.x - 0.06, 0.17) * bump(p.y - 0.40, 0.13);
    d += rib;
    // 後肢: 膝→飛節→球節→蹄
    let leg = |p: V3, a: &[V3], r: &[f32], k: f32| {
        let mut d = f32::INFINITY;
        for i in 0..a.len() - 1 {
            d = smin(d, cone(p, a[i], a[i + 1], r[i], r[i + 1]), k);
        }
        d
    };
    let hoof = |p: V3, c: V3, dir: V3, r: f32| {
        let f = Frame::from_nt(dir.norm(), V3::Y);
        let q = f.to_local(p - c);
        // 先へ広がる円錐台
        let rr = r * lerp(0.80, 1.12, sat(q.z / (r * 1.9)));
        smax((v2(q.x, q.y).len() - rr) * 0.93, (q.z - r * 0.95).abs() - r * 0.95, 0.008)
    };
    d = smin(d, leg(zz, &[v3(0.36, 0.20, 0.235), v3(0.205, 0.120, 0.285)], &[0.115, 0.066], 0.04), 0.05);
    d = smin(d, leg(zz, &[v3(0.215, 0.105, 0.290), v3(0.640, 0.090, 0.330)], &[0.056, 0.036], 0.03), 0.03);
    d = smin(d, sphere(zz, v3(0.655, 0.088, 0.330), 0.040), 0.025);
    let hl = leg(zz, &[v3(0.640, 0.055, 0.345), v3(0.370, 0.040, 0.372), v3(0.285, 0.040, 0.372)], &[0.030, 0.025, 0.030], 0.015);
    d = smin(d, hl.min(1.0), 0.016);
    d = smin(d, sphere(zz, v3(0.350, 0.041, 0.372), 0.034), 0.015);
    d = smin(d, hoof(zz, v3(0.285, 0.042, 0.372), v3(-1.0, -0.05, 0.02), 0.036), 0.006);
    // 奥の前肢: 前へ伸ばして蹄を台の縁へ
    let far = [v3(-0.40, 0.235, -0.135), v3(-0.780, 0.300, -0.150), v3(-0.945, 0.092, -0.155), v3(-0.990, 0.055, -0.155)];
    d = smin(d, leg(p, &far[..2], &[0.082, 0.047], 0.03), 0.055);
    d = smin(d, sphere(p, far[1] + v3(-0.004, 0.004, 0.), 0.050), 0.025);
    d = smin(d, leg(p, &far[1..], &[0.038, 0.027, 0.028], 0.015), 0.020);
    d = smin(d, sphere(p, far[2], 0.036), 0.015);
    d = smin(d, hoof(p, far[3] + v3(-0.005, -0.004, 0.), v3(-0.85, -0.42, 0.0), 0.038), 0.006);
    // 手前の前肢: 折りたたむ
    let nr = [v3(-0.36, 0.225, 0.165), v3(-0.725, 0.120, 0.215), v3(-0.440, 0.048, 0.262), v3(-0.365, 0.046, 0.262)];
    d = smin(d, leg(p, &nr[..2], &[0.090, 0.050], 0.03), 0.055);
    d = smin(d, sphere(p, nr[1] + v3(-0.006, 0., 0.), 0.054), 0.025);
    d = smin(d, leg(p, &nr[1..], &[0.040, 0.026, 0.029], 0.015), 0.018);
    d = smin(d, sphere(p, nr[2], 0.036), 0.015);
    d = smin(d, hoof(p, nr[3], v3(1.0, -0.02, 0.0), 0.037), 0.006);
    d
}
/// 彫刻全体の距離場
pub fn sd(p: V3, strands: &[StrandSet]) -> f32 {
    let hx = head_xf();
    let q = {
        let r = p - hx.t;
        hx.m.tmulv(r)
    };
    let mut d = body_sd(p);
    let hd = head_sd(q);
    d = smin(d, hd, 0.055);
    // 房
    let mut m = f32::INFINITY;
    for s in &strands[0].0 {
        if p.x < s.bb.lo.x || p.y < s.bb.lo.y || p.z < s.bb.lo.z || p.x > s.bb.hi.x || p.y > s.bb.hi.y || p.z > s.bb.hi.z {
            continue;
        }
        m = smin(m, polytube(p, &s.pts, &s.r), 0.007);
    }
    if m < 0.2 {
        // 房の表面に細い鑿筋
        d = smin(d, m, 0.012);
    }
    d = smin(d, horn_sd(q), 0.007);
    // 溶け: 表面が痩せて滑らかになり、流れ筋がつく
    let ml = melt(p);
    let rough = 0.0022 * fbm(p * 26.0, 2) + 0.0035 * fbm(p * 7.0, 2);
    // 鑿の面取り
    let (c1, _, _) = worley(p * 21.0);
    let chisel = (c1 * c1 - 0.2).min(0.3) * 0.0042;
    d += (rough + chisel) * (1.0 - ml);
    if ml > 0.0 {
        let run = perlin(v3(p.x * 34.0, p.y * 3.4, p.z * 34.0)).max(-0.3);
        d += ml * (0.0035 - 0.0060 * run.max(0.0));
    }
    // 垂れる滴: 顎と胸の下
    d
}
pub struct StrandSet(Vec<Strand>);
pub fn build(cell: f32) -> TriMesh {
    let set = [StrandSet(mane())];
    let f = |p: V3| {
        let d = sd(p, &set);
        // 垂れかけの滴
        let mut e = d;
        for (a, l, r) in drips() {
            if (p - a).len() < 0.25 {
                let b = a - V3::Y * l;
                e = smin(e, cone(p, a + V3::Y * 0.02, b, r * 1.3, r * 0.45), 0.010);
                e = smin(e, sphere(p, b, r * 0.95), 0.006);
            }
        }
        e.max(-0.012 - p.y)
    };
    mesh(&f, Aabb { lo: v3(-1.30, -0.03, -0.62), hi: v3(1.22, 1.78, 0.74) }, cell, 1.5)
}
/// 垂れかけの滴の根元と長さ・太さ（彫刻座標）
pub fn drips() -> Vec<(V3, f32, f32)> {
    let x = head_xf();
    vec![
        (x.p(v3(0.445, -0.108, 0.010)), 0.040, 0.0075),
        (x.p(v3(0.405, -0.112, -0.014)), 0.062, 0.0065),
        (x.p(v3(0.330, -0.118, 0.012)), 0.030, 0.0060),
        (x.p(v3(0.250, -0.128, 0.006)), 0.048, 0.0065),
        (x.p(v3(0.130, -0.165, 0.030)), 0.050, 0.0070),
        (x.p(v3(0.080, -0.160, -0.020)), 0.028, 0.0060),
    ]
}
