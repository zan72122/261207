pub mod head; pub mod figure; pub mod fountain; pub mod ground; pub mod kit; pub mod cafe; pub mod town; pub mod forms; pub mod daily;
use crate::part::*; use std::sync::Arc;
/// 動かない物（世界座標）
pub fn fixed() -> Vec<Part> { let mut v = vec![]; v.extend(fountain::parts()); v.push(ground::trays()); v.extend(cafe::parts()); v.extend(town::parts()); v.extend(daily::fixed()); v }
/// 姫と器（足もと中心・+z 向き。器は口の面の中心が原点）
pub fn princess() -> (Arc<figure::Body>, Vec<Part>) { let b = Arc::new(figure::Body::new()); let mut p = figure::parts(&b); for q in p.iter_mut() { q.xf = crate::vec::Xf { r: crate::vec::M3::I, s: 0.01, t: crate::vec::v3(0., 0., 0.) }.mm(&q.xf); if let Some(f) = q.skin.take() { let hx = b.hx; let jew = ["tiara"].contains(&q.name.as_str()); let _ = (hx, jew); q.skin = Some(f) } } (b, p) }
