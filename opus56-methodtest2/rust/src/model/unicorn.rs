//! 伏せた氷のユニコーン（参照写真の姿勢）。頭は左(−X)、台座の上面が y=0。
use super::layout::head_xf;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;
use crate::sdf::*;
use rayon::prelude::*;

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
    let n = 0.055 * fbm(p * 11.0, 3);
    let mut m = 0.0f32;
    for i in 0..path.len() - 1 {
        let (t, d) = seg_closest(p, path[i], path[i + 1]);
        let s = (i as f32 + t) / (path.len() - 1) as f32;
        let w = lerp(0.105, 0.055, s);
        m = m.max(1.0 - sstep(w * 0.45, w * 1.25, d + n));
    }
    // 目のまわりは彫りを残す（澄ませると奥の影が透けて染みに見える）
    let e = eyes().iter().map(|e| (p - e.0).len()).fold(f32::INFINITY, f32::min);
    m * sstep(0.050, 0.105, e)
}
fn squash(p: V3, a: V3, b: V3, ra: f32, rb: f32, kz: f32) -> f32 {
    // z 方向に薄い楕円断面の円錐
    let k = v3(1.0, 1.0, kz);
    cone(p * k, a * k, b * k, ra, rb) / kz.max(1.0).sqrt()
}
/// 距離の下界つき部品。範囲外では「少なくともこれだけ離れている」値を返す。
/// （範囲外を黙って飛ばすと距離を過大に申告し、造形器が面のある升を読み飛ばして穴が開く）
fn guarded(p: V3, bb: &Aabb, margin: f32, f: impl FnOnce() -> f32) -> f32 {
    let q = (bb.lo - p).max(p - bb.hi).max(V3::ZERO);
    let o = q.len();
    if o > 0.0 { o + margin } else { f() }
}
/// 頭部の距離場（頭部座標）。手を添える計算にも使う
pub fn head_sd(q0: V3) -> f32 {
    // 参照写真に合わせて、鼻先をわずかに短く詰める
    let q = v3(if q0.x > 0.15 { 0.15 + (q0.x - 0.15) * 1.06 } else { q0.x }, q0.y, q0.z);
    let z = q.z.abs();
    let s = v3(q.x, q.y, z);
    // 頭蓋〜鼻梁
    let mut d = squash(q, v3(0.03, -0.022, 0.), v3(0.39, -0.045, 0.), 0.100, 0.052, 1.18);
    d = smin(d, capsule(q * v3(1., 1., 1.05), v3(0.05, 0.030, 0.), v3(0.40, -0.004, 0.), 0.041), 0.035);
    // 額と眼窩の張り
    d = smin(d, ellipsoid(s - v3(0.100, 0.020, 0.034), v3(0.080, 0.054, 0.050)), 0.03);
    // えら（丸い頬）
    d = smin(d, ellipsoid(s - v3(0.100, -0.094, 0.028), v3(0.112, 0.102, 0.040)), 0.032);
    // えらの縁の稜: 後ろ下を回る
    d = smin(d, polytube(s, &[v3(0.005, -0.075, 0.058), v3(0.030, -0.150, 0.056), v3(0.095, -0.185, 0.050), v3(0.175, -0.150, 0.040)], &[0.010, 0.013, 0.012, 0.006]), 0.026);
    // 左右の稜のあいだを肉で埋める（薄い縁が垂れると、隙間に光が入り込んで黒く欠ける）
    d = smin(d, cone(q, v3(0.040, -0.128, 0.), v3(0.270, -0.108, 0.), 0.046, 0.030), 0.034);
    // 頬骨の稜
    d = smin(d, cone(s, v3(0.150, -0.020, 0.074), v3(0.300, -0.034, 0.048), 0.013, 0.007), 0.020);
    // 鼻づら・上唇・下あご
    d = smin(d, ellipsoid(q - v3(0.425, -0.038, 0.), v3(0.062, 0.054, 0.053)), 0.03);
    d = smin(d, ellipsoid(q - v3(0.470, -0.054, 0.), v3(0.029, 0.033, 0.038)), 0.018);
    d = smin(d, cone(q, v3(0.25, -0.106, 0.), v3(0.425, -0.100, 0.), 0.028, 0.027), 0.030);
    // 鼻孔: 縁を盛って中を彫る
    let n = s - v3(0.455, -0.018, 0.038);
    d = smin(d, ellipsoid(n, v3(0.024, 0.026, 0.017)), 0.012);
    let nn = M3::rot(V3::Z, 0.5).tmulv(n - v3(0.006, 0.0, 0.011));
    d = smax(d, -ellipsoid(nn, v3(0.010, 0.019, 0.013)), 0.007);
    // 口の線と口角のふくらみ
    let m = capsule(s, v3(0.485, -0.077, 0.0), v3(0.385, -0.082, 0.052), 0.0030).min(capsule(s, v3(0.385, -0.082, 0.052), v3(0.352, -0.077, 0.060), 0.0016));
    d = smax(d, -m, 0.007);
    // 目: 窪み→眼球→上まぶた・下まぶた
    let e = v3(0.128, 0.002, 0.078);
    d = smax(d, -ellipsoid(s - e - v3(0.004, 0.0, 0.020), v3(0.034, 0.024, 0.019)), 0.012);
    d = smin(d, sphere(s, e - v3(0., 0.001, 0.005), 0.0235), 0.0030);
    let lid = polytube(
        s,
        &[e + v3(-0.034, -0.001, 0.004), e + v3(-0.018, 0.014, 0.010), e + v3(0.002, 0.019, 0.013), e + v3(0.021, 0.013, 0.009), e + v3(0.037, -0.004, 0.003)],
        &[0.0040, 0.0062, 0.0070, 0.0060, 0.0040],
    );
    d = smin(d, lid, 0.014);
    let low = polytube(s, &[e + v3(-0.032, -0.004, 0.005), e + v3(-0.010, -0.017, 0.009), e + v3(0.014, -0.017, 0.008), e + v3(0.036, -0.007, 0.002)], &[0.0030, 0.0040, 0.0040, 0.0030]);
    d = smin(d, low, 0.012);
    // 眉の稜
    d = smin(d, capsule(s, e + v3(-0.030, 0.026, -0.004), e + v3(0.030, 0.030, -0.010), 0.010), 0.018);
    // 耳
    let er = M3 { c: [v3(0.95, 0.05, 0.30).norm(), v3(-0.02, 0.97, 0.24).norm(), v3(-0.30, -0.24, 0.92).norm()] }.tmulv(s - v3(-0.005, 0.066, 0.050));
    let ebb = Aabb { lo: v3(-0.050, -0.05, -0.04), hi: v3(0.050, 0.165, 0.04) };
    let ear = guarded(er, &ebb, 0.012, || {
        let t = sat(er.y / 0.142);
        let w = 0.036 * (t * PI * 0.72 + 0.50).sin().max(0.0) * (1.0 - t.powi(3)).max(0.0).sqrt() + 0.0012;
        let ear = v2((er.x / w.max(1e-3)).abs(), er.z / 0.021).len();
        let ear = ((ear - 1.0) * w * 0.7).max(er.y - 0.145).max(-er.y - 0.03);
        let hollow = v2(er.x / (w * 0.62).max(1e-3), (er.z - 0.017) / 0.018).len();
        smax(ear, -((hollow - 1.0) * w * 0.5).max(0.012 - er.y).max(er.y - 0.126), 0.004)
    });
    smin(d, ear, 0.012)
}
/// 角（頭部座標の根元と先）
const HORN_A: V3 = v3(0.075, 0.052, 0.0);
const HORN_B: V3 = v3(0.255, 0.470, 0.0);
/// 角は細い先端まで正確に出したいので、格子を通さず直接メッシュにする。
/// 2条の螺旋の彫り。根元は頭に埋まり、同じ氷どうしなので継ぎ目は見えない
pub fn horn() -> TriMesh {
    let ax = (HORN_B - HORN_A).norm();
    let l = (HORN_B - HORN_A).len();
    let (nu, nv) = (64u32, 420u32);
    let prof: Vec<(f32, f32)> = (0..=nv).map(|j| { let t = j as f32 / nv as f32; (t, -0.02 + (l + 0.02) * t) }).collect();
    let mut m = TriMesh::lathe(&prof, nu as usize, |a, y, t| {
        let w = ((a / TAU * 2.0 - y * 15.0).rem_euclid(1.0) - 0.5).abs() * 2.0;
        // 先へ行くほど細く、最先端は丸める
        let r = lerp(0.0285, 0.0030, t.powf(0.93)) * (1.0 - sstep(0.985, 1.0, t)).max(0.02).sqrt();
        r * (0.84 + 0.22 * (1.0 - w * w * w))
    });
    let f = Frame::from_n(ax);
    let x = head_xf().mul(&Xf::new(M3 { c: [f.u, ax, f.u.cross(ax)] }, HORN_A));
    m.transform(&x);
    m.attr = vec![[0.0; 4]; m.v.len()];
    m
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
            lerp(r0, r1, t.powf(1.6)) * (0.50 + 0.50 * (t * 3.5).min(1.0))
        })
        .collect();
    let bb = Aabb::of(&pts).pad(0.05);
    Strand { pts, r, bb }
}
/// 巻き毛の房: 流れの曲線に、先へ行くほど大きくなる螺旋を足し、先端を巻き込む
fn curl(base: &[V3], n: usize, turns: f32, amp: f32, ph: f32, hand: f32) -> Vec<V3> {
    (0..=n)
        .map(|i| {
            let t = i as f32 / n as f32;
            let c = catmull(base, t);
            let d = (catmull(base, (t + 0.02).min(1.0)) - catmull(base, (t - 0.02).max(0.0))).norm();
            let f = Frame::from_nt(d, V3::Z);
            let a = hand * (t * turns * TAU + ph);
            let w = amp * sstep(0.05, 0.6, t);
            c + f.u * (w * a.cos()) + f.v * (0.55 * w * a.sin())
        })
        .collect()
}
/// たてがみ・前髪・尾の房（彫刻座標）
fn mane() -> Vec<Strand> {
    let mut o = vec![];
    let mut g = Rng::new(31);
    let hx = head_xf();
    // うなじ〜き甲の稜線
    let crest = [hx.p(v3(-0.03, 0.062, 0.0)), v3(-0.650, 1.200, 0.012), v3(-0.530, 1.070, 0.006), v3(-0.420, 0.905, 0.0), v3(-0.315, 0.765, 0.0), v3(-0.205, 0.672, 0.0)];
    // 手前(+Z)に厚く、奥にも
    for (side, rows) in [(1.0f32, 3), (-1.0, 2)] {
        for layer in 0..rows {
            let n = if side > 0.0 { 15 } else { 12 };
            for i in 0..n {
                let s = (i as f32 + 0.5 + g.r(-0.25, 0.25)) / n as f32;
                let r = catmull(&crest, s) + v3(0.0, 0.010 * layer as f32, 0.0);
                let len = lerp(0.30, 0.46, (s * PI).sin().powf(0.7)) * g.r(0.82, 1.14) * (1.0 - layer as f32 * 0.16);
                // 首に沿って後ろ下へ。上の層ほど外へ膨らむ
                let out = 0.095 + 0.024 * layer as f32 + 0.012 * g.f();
                let bk = lerp(0.42, 0.70, s) * g.r(0.8, 1.2);
                let base = [
                    r + v3(-0.010, -0.012, 0.0),
                    r + v3(bk * len * 0.16, 0.030 + 0.010 * layer as f32, side * out * 0.55),
                    r + v3(bk * len * 0.42, -len * 0.20, side * out),
                    r + v3(bk * len * 0.72, -len * 0.56, side * (out * 1.12)),
                    r + v3(bk * len * 1.05, -len * 0.92, side * (out * 1.18 + 0.012)),
                ];
                let hand = if g.f() < 0.8 { side } else { -side };
                let (tn, am, ph, rr) = (g.r(0.85, 1.35), g.r(0.020, 0.036), g.r(-0.6, 0.9), g.r(0.026, 0.036));
                // 1房を2〜3本の細い束に割って彫り筋にする
                for k in 0..3 {
                    let dp = (k as f32 - 1.0) * 0.32;
                    let kk = 1.0 - 0.18 * (k as f32 - 1.0).abs();
                    let c = curl(&base, 18, tn, am * (1.0 + 0.25 * (k as f32 - 1.0)), ph + dp, hand);
                    o.push(strand(c, rr * 0.72 * kk, 0.0045));
                }
            }
        }
    }
    // 前髪: 角の根元を分けて額へ
    for i in 0..9 {
        let z = (i as f32 - 4.0) / 4.0;
        let l = g.r(0.13, 0.20);
        let base = [
            hx.p(v3(-0.035, 0.070, z * 0.012)),
            hx.p(v3(0.005, 0.098, z * 0.030)),
            hx.p(v3(l * 0.45, 0.072, z * 0.052 + 0.012 * z.signum())),
            hx.p(v3(l, 0.030, z * 0.078 + 0.014 * z.signum())),
        ];
        o.push(strand(curl(&base, 14, 0.9, 0.012, g.r(0., TAU), if z > 0.0 { 1.0 } else { -1.0 }), 0.019, 0.0035));
    }
    // 尾: 台座に沿って流れ落ちる
    for i in 0..30 {
        let a = i as f32 / 30.0 * TAU;
        let rr = g.r(0.3, 1.0);
        let (ca, sa) = (a.cos() * rr, a.sin() * rr);
        let ph = g.r(0., TAU);
        let l = g.r(0.85, 1.05);
        let pts: Vec<V3> = (0..=24)
            .map(|j| {
                let t = j as f32 / 24.0;
                let c = catmull(&[v3(0.72, 0.50, 0.0), v3(0.90, 0.51, 0.04), v3(1.01, 0.34, 0.12), v3(1.01, 0.14, 0.24), v3(0.87, 0.070, 0.42), v3(0.58, 0.060, 0.52), v3(0.32, 0.05, 0.50)], t * l);
                let sp = 0.028 + 0.088 * (t * PI).sin();
                c + v3(ca * sp * 0.8, sa * sp * 0.58 + 0.016 * (t * 8.0 + ph).sin(), ca * sp * 0.6 + 0.022 * (t * 7.0 + ph).cos() * t)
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
    let nr = [0.222, 0.178, 0.137, 0.104];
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
    // 蹄: `c`=蹄冠（毛際）の中心、`dir`=底へ向かう軸、`front`=つま先側。
    // 下へ広がり、つま先が長く、底は斜めに切れる（円筒を切っただけだと筒に見える）
    let hoof = |p: V3, c: V3, dir: V3, front: V3, r: f32| {
        let q = Frame::from_nt(dir.norm(), front).to_local(p - c);
        let l = r * 2.0;
        let t = sat(q.z / l);
        let side = (v2((q.x - 0.16 * r * t) * 0.94, q.y * 1.04).len() - r * lerp(0.86, 1.18, t)) * 0.92;
        let sole = q.z * 0.90 - q.x * 0.436 - l * 0.74 + 0.006 * bump(v2(q.x, q.y).len(), 0.6 * r);
        let d = smax(smax(side, sole, 0.013), -q.z - 0.2 * r, 0.008);
        d - 0.0042 * bump(q.z / r - 0.05, 0.22)
    };
    // 管骨の裏の腱: 筒に見えないよう、裏側に細い稜を沿わせる
    let tendon = |p: V3, a: V3, b: V3, back: V3, r: f32| cone(p, a + back * (r * 0.75), b + back * (r * 0.70), r * 0.62, r * 0.60);
    d = smin(d, leg(zz, &[v3(0.36, 0.20, 0.235), v3(0.205, 0.120, 0.285)], &[0.115, 0.066], 0.04), 0.05);
    d = smin(d, leg(zz, &[v3(0.215, 0.105, 0.290), v3(0.640, 0.090, 0.330)], &[0.056, 0.036], 0.03), 0.03);
    d = smin(d, sphere(zz, v3(0.655, 0.088, 0.330), 0.040), 0.025);
    let hl = leg(zz, &[v3(0.640, 0.055, 0.345), v3(0.370, 0.040, 0.372), v3(0.285, 0.040, 0.372)], &[0.030, 0.025, 0.030], 0.015);
    d = smin(d, hl.min(1.0), 0.016);
    d = smin(d, sphere(zz, v3(0.350, 0.041, 0.372), 0.034), 0.015);
    d = smin(d, tendon(zz, v3(0.600, 0.052, 0.347), v3(0.380, 0.040, 0.372), v3(0.0, -0.25, 1.0).norm(), 0.030), 0.008);
    d = smin(d, hoof(zz, v3(0.300, 0.043, 0.372), v3(-0.98, -0.10, 0.02), V3::Y, 0.035), 0.007);
    // 奥の前肢: 前へ伸ばして蹄を台の縁へ
    let far = [v3(-0.40, 0.235, -0.135), v3(-0.780, 0.300, -0.150), v3(-0.945, 0.092, -0.155), v3(-0.990, 0.055, -0.155)];
    d = smin(d, leg(p, &far[..2], &[0.082, 0.047], 0.03), 0.055);
    d = smin(d, sphere(p, far[1] + v3(-0.004, 0.004, 0.), 0.050), 0.025);
    d = smin(d, leg(p, &far[1..], &[0.038, 0.027, 0.028], 0.015), 0.020);
    d = smin(d, sphere(p, far[2], 0.036), 0.015);
    d = smin(d, tendon(p, far[1], far[2], v3(0.80, -0.55, 0.0).norm(), 0.032), 0.008);
    d = smin(d, hoof(p, far[3] + v3(0.012, 0.004, 0.), v3(-0.85, -0.42, 0.0), V3::Y, 0.036), 0.007);
    // 手前の前肢: 折りたたむ
    let nr = [v3(-0.36, 0.225, 0.165), v3(-0.725, 0.120, 0.215), v3(-0.440, 0.048, 0.262), v3(-0.365, 0.046, 0.262)];
    d = smin(d, leg(p, &nr[..2], &[0.090, 0.050], 0.03), 0.055);
    d = smin(d, sphere(p, nr[1] + v3(-0.006, 0., 0.), 0.054), 0.025);
    d = smin(d, leg(p, &nr[1..], &[0.040, 0.026, 0.029], 0.015), 0.018);
    d = smin(d, sphere(p, nr[2], 0.036), 0.015);
    d = smin(d, tendon(p, nr[1].lerp(nr[2], 0.15), nr[2], v3(0.15, 0.9, 0.4).norm(), 0.031), 0.008);
    d = smin(d, hoof(p, nr[3] + v3(-0.014, 0.002, 0.0), v3(0.97, 0.16, 0.03), -V3::Y, 0.036), 0.007);
    d
}
/// 台座に触れている脚（管骨〜蹄の線分、彫刻座標）。台座側はここに雪を盛り上げる
pub fn rests() -> [(V3, V3); 4] {
    [
        (v3(-0.660, 0.0, 0.232), v3(-0.345, 0.0, 0.264)),
        (v3(0.640, 0.0, 0.345), v3(0.255, 0.0, 0.374)),
        (v3(0.640, 0.0, -0.345), v3(0.255, 0.0, -0.374)),
        (v3(-0.960, 0.0, -0.155), v3(-1.030, 0.0, -0.155)),
    ]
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
        m = smin(m, guarded(p, &s.bb, 0.012, || polytube(p, &s.pts, &s.r)), 0.0045);
    }
    d = smin(d, m, 0.010);
    // 角の根元の肉
    d = smin(d, sphere(q, HORN_A + (HORN_B - HORN_A).norm() * 0.004, 0.030), 0.014);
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
    build_in(cell, Aabb { lo: v3(-1.30, -0.03, -0.62), hi: v3(1.22, 1.78, 0.74) })
}
/// 一部だけ（確認用）
pub fn build_in(cell: f32, bb: Aabb) -> TriMesh {
    let set = [StrandSet(mane())];
    let f = |p: V3| {
        let d = sd(p, &set);
        // 垂れかけの滴
        let mut e = d;
        for (a, l, r) in drips() {
            let b = a - V3::Y * l;
            let far = seg_closest(p, a, b).1 - 0.02;
            if far > 0.06 {
                e = e.min(far);
            } else {
                e = smin(e, cone(p, a + V3::Y * 0.02, b, r * 1.3, r * 0.45), 0.010);
                e = smin(e, sphere(p, b, r * 0.95), 0.006);
            }
        }
        e.max(-0.012 - p.y)
    };
    let mut m = mesh(&f, bb, cell, 1.5);
    let ey = eyes();
    m.attr = m
        .v
        .par_iter()
        .map(|p| {
            let e = ey.iter().map(|e| (*p - e.0).len()).fold(f32::INFINITY, f32::min);
            [melt(*p), sstep(0.085, 0.040, e), 0.0, 0.0]
        })
        .collect();
    m
}
/// 目の位置（彫刻座標）と半径。濃い青の氷の珠をはめる
pub fn eyes() -> [(V3, f32); 2] {
    let x = head_xf();
    [1.0f32, -1.0].map(|s| (x.p(v3(0.129, 0.001, s * 0.0768)), 0.0232))
}
/// 垂れかけの滴の根元と長さ・太さ（彫刻座標）
pub fn drips() -> Vec<(V3, f32, f32)> {
    let x = head_xf();
    vec![
        (x.p(v3(0.445, -0.108, 0.010)), 0.040, 0.0075),
        (x.p(v3(0.405, -0.112, -0.014)), 0.062, 0.0065),
        (x.p(v3(0.330, -0.118, 0.012)), 0.030, 0.0060),
        (x.p(v3(0.250, -0.128, 0.006)), 0.048, 0.0065),
        (x.p(v3(0.130, -0.172, 0.016)), 0.050, 0.0070),
            ]
}

#[cfg(test)]
mod tests {
    use super::*;
    /// 頭と首のまわりに穴が無い（氷の外側が「氷の中」になると黒く欠けて見える）
    #[test]
    fn head_is_watertight() {
        let bb = Aabb { lo: v3(-1.30, 0.55, -0.40), hi: v3(-0.20, 1.78, 0.40) };
        for cell in [0.0070] {
            let m = build_in(cell, bb);
            let open: Vec<V3> = m.open_edges().into_iter().filter(|p| p.y > 0.60 && p.x < -0.25).collect();
            let mut b = Aabb::EMPTY;
            open.iter().for_each(|p| b.add(*p));
            assert!(open.is_empty(), "格子 {cell}: 開いた稜 {} 本 {:?}..{:?}", open.len(), b.lo, b.hi);
        }
    }
}
