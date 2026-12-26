use crate::{part::Part, vec::*};
pub mod head; pub mod figure; pub mod fountain; pub mod plaza; pub mod kit; pub mod cafe; pub mod town;
/// 姫の立ち位置（cm の体 → m の世界）
pub fn fig_xf() -> Xf { Xf { r: M3::ry((-33.5f32).to_radians()), s: 0.01, t: v3(1.80, 0., 0.55) } }
pub fn all() -> Vec<Part> { let mut v = vec![]; for mut p in figure::parts() { p.xf = fig_xf().mm(&p.xf); v.push(p) } v.extend(fountain::parts()); v.extend(plaza::parts()); v.extend(cafe::parts()); v.extend(town::parts()); v }
