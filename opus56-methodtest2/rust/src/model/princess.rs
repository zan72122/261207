//! プリンセス全体の組み立て。人体座標: 足元が y=0、正面が +Z、左手が +X。
use super::base::*;
use super::face::*;
use super::{layout, unicorn};
use crate::bvh_ray::Caster;
use crate::math::*;
use crate::mesh::*;
use rayon::prelude::*;

pub struct Body {
    pub mesh: TriMesh,
    pub marks: Marks,
    pub pose: Pose,
    pub lash: Curves,
    /// 頭の骨の変換（変形前 → 人体座標）
    pub head: Xf,
    /// 変形前座標の y に足すと人体座標の高さになる量
    pub lift: f32,
}
/// 腕を手先の目標へ伸ばす。`fd`=指の向き、`palm`=手のひらの向き、`pole`=肘を張る向き
struct Reach {
    wrist: V3,
    fd: V3,
    palm: V3,
    pole: V3,
}
fn reach(p: &mut Pose, side: &str, r: &Reach) {
    let n = |b: &str| format!("{b}.{side}");
    let (s, e, w) = (p.head(&n("upperarm01")), p.head(&n("lowerarm01")), p.head(&n("wrist")));
    let (l1, l2) = ((e - s).len(), (w - e).len());
    let d = r.wrist - s;
    let dist = d.len().min((l1 + l2) * 0.998);
    if d.len() > dist {
        eprintln!("腕が {:.3}m 届かない ({side})", d.len() - dist);
    }
    let u = d.norm();
    let a = (l1 * l1 - l2 * l2 + dist * dist) / (2.0 * dist);
    let h = (l1 * l1 - a * a).max(0.0).sqrt();
    let pv = (r.pole - u * r.pole.dot(u)).norm();
    let e2 = s + u * a + pv * h;
    p.aim(&n("upperarm01"), e, e2 - s);
    let (e, w) = (p.head(&n("lowerarm01")), p.head(&n("wrist")));
    p.aim(&n("lowerarm01"), w, s + u * dist - e);
    // 手の向き。ひねりの半分は前腕に逃がす
    let hand = |p: &Pose| -> M3 {
        let w = p.head(&n("wrist"));
        let fd = (p.head(&n("finger3-1")) - w).norm();
        let ac = p.head(&n("finger2-1")) - p.head(&n("finger5-1"));
        let mut pl = fd.cross(ac).norm();
        if side == "R" {
            pl = -pl
        }
        // 左手: 指先×(小指→人差し指) の向きが手の甲/ひらのどちらかは後で合わせる
        M3 { c: [fd, pl, fd.cross(pl)] }
    };
    let fd = r.fd.norm();
    let pl = (r.palm - fd * r.palm.dot(fd)).norm();
    let want = M3 { c: [fd, pl, fd.cross(pl)] };
    let rot = |p: &Pose| want.mul(&hand(p).transpose());
    let ax = (p.head(&n("wrist")) - p.head(&n("lowerarm01"))).norm();
    // 回転から軸 ax 回りのひねり成分を取り出す
    let m = rot(p);
    let t = Frame::from_n(ax);
    let q = m.mulv(t.u);
    let q = (q - ax * q.dot(ax)).norm();
    let tw = q.dot(t.v).atan2(q.dot(t.u));
    p.rot(&n("lowerarm01"), ax, tw.to_degrees() * 0.30);
    p.rot(&n("lowerarm02"), ax, tw.to_degrees() * 0.35);
    let m = rot(p);
    let w = p.head(&n("wrist"));
    p.apply(&n("wrist"), &Xf { m, t: w - m.mulv(w) });
}
/// 指を曲げる。`c[k]` は人差し指〜小指の (付け根, 中, 先) の角度、`th` は親指
fn curl(p: &mut Pose, side: &str, c: [[f32; 3]; 4], th: [f32; 3], spread: f32) {
    let n = |b: String| format!("{b}.{side}");
    let w = p.head(&n("wrist".into()));
    let fd = (p.head(&n("finger3-1".into())) - w).norm();
    let ac = (p.head(&n("finger2-1".into())) - p.head(&n("finger5-1".into()))).norm();
    let palm = if side == "R" { ac.cross(fd) } else { fd.cross(ac) }.norm();
    for (k, a) in c.iter().enumerate() {
        let f = k + 2;
        for (j, deg) in a.iter().enumerate() {
            let b = n(format!("finger{f}-{}", j + 1));
            let d = (p.tail(&b) - p.head(&b)).norm();
            // 手のひら側へ
            p.rot(&b, d.cross(palm).norm(), *deg);
        }
        let b = n(format!("finger{f}-1"));
        p.rot(&b, palm, spread * (k as f32 - 1.3) * if side == "R" { 1.0 } else { -1.0 });
    }
    for (j, deg) in th.iter().enumerate() {
        let b = n(format!("finger1-{}", j + 1));
        let d = (p.tail(&b) - p.head(&b)).norm();
        // 親指は手のひらと人差し指の間へ
        let to = (palm * 0.6 + fd * 0.2 - ac * 0.5).norm();
        p.rot(&b, d.cross(to).norm(), *deg);
    }
}
/// 指の節を根元から順に、腹が面にちょうど乗る角度へ直す。`gap`=面までの距離
fn settle(p: &mut Pose, side: &str, gap: &dyn Fn(V3) -> f32) {
    let w = p.head(&format!("wrist.{side}"));
    let fd = (p.head(&format!("finger3-1.{side}")) - w).norm();
    let ac = (p.head(&format!("finger2-1.{side}")) - p.head(&format!("finger5-1.{side}"))).norm();
    let palm = if side == "R" { ac.cross(fd) } else { fd.cross(ac) }.norm();
    for f in 1..=5 {
        for (j, r) in [0.0088f32, 0.0078, 0.0068].into_iter().enumerate() {
            let b = format!("finger{f}-{}.{side}", j + 1);
            let near = |p: &Pose| {
                let (a, e) = (p.head(&b), p.tail(&b));
                [0.35, 0.7, 1.0].iter().map(|t| gap(a.lerp(e, *t))).fold(f32::INFINITY, f32::min) - r
            };
            let d = (p.tail(&b) - p.head(&b)).norm();
            let ax = d.cross(palm).norm();
            let mut turned = 0.0f32;
            while near(p) < 0.0 && turned > -38.0 {
                p.rot(&b, ax, -1.0);
                turned -= 1.0;
            }
            // 薬指と小指は鼻梁の向こうへ垂らさない（澄んだ氷越しに、指先だけが浮いて見える）
            while f <= 3 && near(p) > 0.0012 && turned < 6.0 && turned >= 0.0 {
                p.rot(&b, ax, 1.0);
                turned += 1.0;
            }
            if near(p) < -0.002 {
                eprintln!("指 {b} が面に {:.1}mm 食い込む", -near(p) * 1000.0);
            }
        }
    }
}
/// ヒールの高さ（足元は裾に隠れる）
const HEEL: f32 = 0.055;
/// 彫刻に触れる姿勢。`lift`: 足裏を y=0 にする平行移動
fn stance(p: &mut Pose, lift: f32) {
    p.apply("root", &Xf::translate(v3(0.0, lift, 0.0)));
    // 上体をわずかに乗り出し、胸を開く
    p.rot("spine05", V3::X, 1.5);
    p.rot("spine03", V3::Z, -2.0);
    p.rot("spine02", V3::X, -1.5);
    p.rot("spine01", V3::Y, 5.0);
    // 首と頭: 相手の目を見上げ、少しかしげる
    p.rot("neck01", V3::X, 3.0);
    p.rot("neck02", V3::Y, 11.0);
    p.rot("head", V3::Y, 16.0);
    p.rot("head", V3::Z, 5.0);
    p.rot("head", V3::X, -5.0);
    let inv = layout::princess_xf().inverse().mul(&layout::unicorn_xf());
    let hx = layout::head_xf();
    let v = |a: V3| inv.v(hx.v(a)).norm();
    let q = |a: V3| inv.p(hx.p(a));
    // 左腕: 鼻梁に手のひらを添える
    p.rot("clavicle.L", V3::Z, 7.0);
    p.rot("clavicle.L", V3::Y, -8.0);
    let fd = v(v3(-0.97, 0.10, 0.16));
    let up = v(v3(0.12, 0.97, 0.22));
    // 彫刻の表面までの距離（人体座標）
    let inv_h = inv.mul(&hx).inverse();
    let gap = |a: V3| unicorn::head_sd(inv_h.p(a));
    let c = q(v3(0.355, 0.028, 0.004));
    // 手のひらが面に食い込まない高さまで手首を持ち上げる
    let palm = ["finger2-1.L", "finger3-1.L", "finger4-1.L", "finger5-1.L", "wrist.L"];
    let free = p.clone();
    for k in 0..16 {
        *p = free.clone();
        reach(p, "L", &Reach { wrist: c - fd * 0.088 + up * (0.020 + 0.003 * k as f32), fd, palm: -up, pole: v3(0.35, -1.0, -0.25) });
        if palm.iter().all(|b| gap(p.head(b)) > 0.0125) {
            break;
        }
    }
    curl(p, "L", [[4., 9., 7.], [5., 9., 7.], [3., 7., 6.], [0., 6., 6.]], [10., 6., 8.], 4.5);
    settle(p, "L", &gap);
    // 右腕: スカートの上にそっと添える
    p.rot("clavicle.R", V3::Z, 2.0);
    let s = p.head("upperarm01.R");
    reach(p, "R", &Reach { wrist: s + v3(-0.200, -0.384, 0.073), fd: v3(-0.18, -0.90, 0.38), palm: v3(0.86, -0.10, 0.20), pole: v3(-0.45, 0.1, -1.0) });
    curl(p, "R", [[14., 18., 12.], [20., 24., 14.], [26., 28., 16.], [30., 30., 18.]], [16., 14., 14.], 4.0);
}
pub fn build(level: usize, posed: bool) -> Body {
    let h = load_human();
    let mut pose = h.rest_pose();
    let mut q0 = h.body();
    let lift = HEEL - q0.v.iter().fold(f32::INFINITY, |a, p| a.min(p.y));
    if posed {
        stance(&mut pose, lift);
    }
    q0.rest = q0.v.clone();
    let mut q = q0.subdivide();
    // 1段目で姿勢を付け、以後はなめらかに細分割
    q.v = q.rest.iter().zip(&q.w).map(|(p, w)| pose.skin(*p, w)).collect();
    q.w.clear();
    for _ in 1..level {
        q = q.subdivide();
    }
    let head = pose.xf("head");
    // 目印は変形前の形で探す
    let mut rq = q.clone();
    rq.v = rq.rest.clone();
    let rest = rq.tris();
    let lips = Mask::load("lips");
    let marks = Marks::find(&h, &rest, &lips);
    // 顔の彫り足し（頭は剛体で動くので回転だけ合わせる）
    let rn = rq.normals();
    let ey = marks.eyes[0].c.y;
    let d: Vec<V3> = q.rest.par_iter().zip(&rn).map(|(p, n)| if p.y > ey - 0.1 { marks.sculpt(*p, *n) } else { V3::ZERO }).collect();
    for i in 0..q.v.len() {
        q.v[i] += head.v(d[i]);
        rq.v[i] += d[i];
    }
    let mesh = q.tris();
    let cast = Caster::new(&rq.tris());
    let mut lash = lashes(&marks, &cast);
    lash.transform(&head);
    Body { mesh, marks, pose, lash, head, lift }
}
