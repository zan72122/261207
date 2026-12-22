//! 氷のティアラ、首飾り、襟の真珠。人体座標。
use super::hair::*;
use super::princess::*;
use super::props::prism;
use crate::bvh_ray::Caster;
use crate::math::*;
use crate::mesh::*;
use crate::rng::*;

#[derive(Default)]
pub struct Jewels {
    pub metal: TriMesh,
    pub crystal: TriMesh,
    pub pearl: TriMesh,
}
fn stand(p: V3, up: V3, out: V3) -> Xf {
    let y = up.norm();
    let z = (out - y * out.dot(y)).norm();
    Xf::new(M3 { c: [y.cross(z), y, z] }, p)
}
pub fn build(b: &Body) -> Jewels {
    let cast = Caster::new(&b.mesh);
    let sc = Scalp::new(b, &cast);
    let mut j = Jewels::default();
    let mut r = Rng::new(12);
    // ---- ティアラ: 前髪の上に載る細い輪と、霜の結晶のように立つ氷柱 ----
    let el = |a: f32| lerp(41.0, 27.0, (a.abs() / 78.0).powf(1.7));
    let line = |a: f32, h: f32, up: f32| -> V3 {
        // 髪の厚みの外を滑らかな輪で通す
        let p = sc.at(a, el(a), 0.0150 + h);
        p + sc.x.v(V3::Y) * up
    };
    for (h, up, rad) in [(0.0, 0.0, 0.0013), (0.0004, 0.0062, 0.0009)] {
        let pts: Vec<V3> = (0..=140).map(|i| line(-78.0 + 156.0 * i as f32 / 140.0, h, up)).collect();
        j.metal.append(&TriMesh::tube(&pts, &[rad; 141], 12));
    }
    let n = 25;
    for i in 0..n {
        let t = i as f32 / (n - 1) as f32 * 2.0 - 1.0;
        let a = t * 70.0;
        let p = line(a, 0.0008, 0.0030);
        let out = sc.x.v(dir(a, 0.0));
        let up = (sc.x.v(V3::Y) + out * 0.16).norm();
        // 帯の間の小粒
        j.pearl.append(&TriMesh::sphere(p + out * 0.0008, 0.0017, 20));
        // 中央が高く、大小交互
        let big = i % 2 == 0;
        let h = 0.040 * (1.0 - t.abs().powf(1.3) * 0.72) * if big { 1.0 } else { 0.56 } * r.r(0.94, 1.06);
        let q = line(a, 0.0006, 0.0062);
        let w = 0.0031 * (0.65 + 0.5 * (1.0 - t.abs())) * if big { 1.0 } else { 0.8 };
        // 台座の爪と軸
        j.metal.append(&TriMesh::tube(&[q, q + up * (h * 0.36)], &[0.0010, 0.0005], 10));
        // prism は上端が原点で下へ伸びる → 上下を返して立てる
        let x = stand(q + up * (h * 0.22), -up, out);
        j.crystal.append(&prism(w, h * 0.80, 6).transformed(&x));
        if big {
            for s in [-1.0f32, 1.0] {
                // 枝氷
                let side = up.cross(out).norm() * s;
                let d = (up * 0.8 + side * 0.75).norm();
                let k = q + up * (h * 0.20);
                j.crystal.append(&prism(w * 0.52, h * 0.40, 6).transformed(&stand(k, -d, out)));
            }
        }
    }
    // ---- 首飾り ----
    let neck_c = |y: f32| v3(0.012, y, 0.018);
    let chain: Vec<V3> = (0..160)
        .filter_map(|i| {
            let a = i as f32 / 160.0 * TAU;
            let d = v3(a.sin(), 0.0, a.cos());
            // 前は鎖骨のくぼみへ、後ろはうなじへ
            let y = lerp(1.398, 1.318, (0.5 + 0.5 * a.cos()).powf(1.5));
            cast.cast(neck_c(y) + d * 0.25, -d).map(|h| h.0 + h.1 * 0.0012)
        })
        .collect();
    let mut c = chain.clone();
    for _ in 0..5 {
        let n = c.len();
        c = (0..n).map(|i| c[(i + n - 1) % n] * 0.25 + c[i] * 0.5 + c[(i + 1) % n] * 0.25).collect();
    }
    let len = c.len();
    for i in 0..len {
        // 小さな粒を連ねた鎖
        let (a, b) = (c[i], c[(i + 1) % len]);
        for k in 0..2 {
            j.metal.append(&TriMesh::sphere(a.lerp(b, k as f32 / 2.0), 0.00085, 10));
        }
    }
    let front = c[0];
    for k in 1..=7i32 {
        for s in [-1i32, 1] {
            if k % 2 == 0 {
                let i = (s * k * 2).rem_euclid(len as i32) as usize;
                j.pearl.append(&TriMesh::sphere(c[i] + v3(0., -0.0022, 0.0008), 0.0018, 20));
            }
        }
    }
    let (sk, sn) = cast.cast(front + v3(0.0, -0.012, 0.1), -V3::Z).unwrap_or((front, V3::Z));
    let hang = v3(front.x, front.y - 0.003, sk.z.max(front.z) + 0.0015);
    j.metal.append(&TriMesh::sphere(hang, 0.0016, 16));
    j.crystal.append(&prism(0.0052, 0.0185, 8).transformed(&Xf::translate(hang + sn * 0.0035)));
    j
}
/// 編み込みに挿す小花の置き場（人体座標）と、花の番号
pub fn posies(b: &Body) -> Vec<(u64, Xf)> {
    let sc = Scalp::new(b, &Caster::new(&b.mesh));
    let mut r = Rng::new(61);
    let mut o = vec![];
    for side in [-1.0f32, 1.0] {
        let m = 200;
        let l = braid_line(&sc, side, m);
        let mut i = 18.0;
        while i < 190.0 {
            // 2〜3輪ずつ寄せて、間を空ける
            for k in 0..(2 + r.u() % 2) {
                let j = ((i + k as f32 * 5.5) as usize).min(m - 1);
                let (p, n) = l[j];
                let t = (l[j + 1].0 - l[j - 1].0).norm();
                let across = n.cross(t).norm();
                let w = r.r(-0.007, 0.007);
                let up = (n + across * (w * 45.0) + t * r.r(-0.25, 0.25)).norm();
                let x = M3::rot_between(V3::Y, up).mul(&M3::rot(V3::Y, r.r(0.0, TAU))).mul(&M3::scale(V3::splat(r.r(0.78, 1.18))));
                o.push((r.u() as u64 % 5, Xf::new(x, p + n * 0.0135 + across * w)));
            }
            i += r.r(20.0, 32.0);
        }
    }
    o
}
