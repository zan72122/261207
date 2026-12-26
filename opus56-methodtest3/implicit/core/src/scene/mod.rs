use crate::{part::Part, vec::*}; use std::sync::Arc;
pub mod head; pub mod figure; pub mod fountain; pub mod plaza; pub mod kit; pub mod cafe; pub mod town; pub mod melt; pub mod jewel;
/// 姫の立ち位置（cm の体 → m の世界）
pub fn fig_xf() -> Xf { Xf { r: M3::ry((-33.5f32).to_radians()), s: 0.01, t: v3(1.80, 0., 0.55) } }
pub fn all() -> Vec<Part> { let mut v = vec![]; let b = Arc::new(figure::Body::new()); for mut p in figure::parts(&b).into_iter().chain(jewel::parts(&b)) { p.xf = fig_xf().mm(&p.xf); v.push(p) } v.extend(melt::parts(&b, fig_xf())); v.extend(fountain::parts()); v.extend(plaza::parts()); v.extend(cafe::parts()); v.extend(town::parts()); v }
/// 動かすための骨組み情報（世界座標）
pub fn rig_json() -> String { let f = fig_xf(); let hx = f.mm(&figure::head_xf()); let c = |v: V3| format!("[{:.5},{:.5},{:.5}]", v.x, v.y, v.z); let e = head::EYE; let ax = melt::berry_axis(f);
    let ea = (head::EYAW).to_radians(); let gl = M3::ry(ea); let gr = M3::ry(-ea);
    format!(",\"rig\":{{\"fig\":{},\"figz\":{},\"figx\":{},\"neck\":{},\"hx\":{},\"hy\":{},\"hz\":{},\"head\":{},\"eyeL\":{},\"eyeR\":{},\"lidLx\":{},\"lidRx\":{},\"er\":{},\"ir\":{},\"berry\":{},\"axis\":{},\"chest\":{}}}", c(f.t), c(f.r.z), c(f.r.x), c(hx.p(v3(0., -7.0, -2.8))), c(hx.r.x), c(hx.r.y), c(hx.r.z), c(hx.t), c(hx.p(e)), c(hx.p(v3(-e.x, e.y, e.z))), c(hx.dir(gl.x)), c(hx.dir(gr.x)), head::ER * hx.s, head::IR * hx.s, c(crate::live::BERRY), c(ax), c(f.p(v3(0., 117., 4.)))) }
