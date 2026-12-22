//! プリンセス全体の組み立て。
use super::base::*;
use super::face::*;
use crate::bvh_ray::Caster;
use crate::math::*;
use crate::mesh::*;
use rayon::prelude::*;

pub struct Body {
    pub mesh: TriMesh,
    pub marks: Marks,
    pub pose: Pose,
    pub lash: Curves,
    /// 頭の骨の世界変換
    pub head: Xf,
}
pub fn build(level: usize, set_pose: impl Fn(&mut Pose)) -> Body {
    let h = load_human();
    let mut pose = h.rest_pose();
    set_pose(&mut pose);
    let mut q = h.body().subdivide();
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
    Body { mesh, marks, pose, lash, head }
}
