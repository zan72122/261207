//! 広場の床・型の台・型どうしをつなぐ溝。単位 m、噴水の中心が原点
use super::{cafe::gold, figure::PI, forms, kit::*}; use crate::{mt::Mesh, part::*, sdf::*, vec::*};
/// 型の輪：半径・個数・台の半径・台の上面の高さ・くぼみの深さ
pub const RM: f32 = 3.50; pub const NM: usize = 9; pub const RT: f32 = 0.43; pub const TOP: f32 = 0.052; pub const DEEP: f32 = 0.046;
/// 溝の半幅と底の高さ
pub const GW: f32 = 0.040; pub const GY: f32 = 0.022; pub const CTOP: f32 = 0.040;
/// k 番の型の角度（x→z）。0 番が手前（+z）の少し右
pub fn ang(k: usize) -> f32 { (72.0 - 40.0 * k as f32).to_radians() }
/// 型の座標系：x＝外から見て右、z＝外向き（像の正面）、y＝上
pub fn mold_xf(k: usize) -> Xf { let a = ang(k); let n = v3(a.cos(), 0., a.sin()); Xf { r: M3 { x: v3(n.z, 0., -n.x), y: v3(0., 1., 0.), z: n }, s: 1., t: n * RM } }
/// くぼみの底の高さ（台の座標の輪郭距離 d から）。縁で浅く、中ほどで深い皿の形
pub fn bed(d: f32) -> f32 { TOP - 0.012 - (DEEP - 0.012) * smooth(0.0, -0.085, d) }
fn groove(p: V3) -> f32 { let r = p.x.hypot(p.z); let u = (r - RM).abs(); let v = p.y - GY; if v < 0. { u.hypot(v) - GW * 0.0 - 0.0001 } else { u } }
/// 溝の断面（丸底の樋）。負が溝の中
fn trough(p: V3) -> f32 { let u = p.x.hypot(p.z) - RM; let v = (p.y - (GY + GW * 0.62)).min(0.); u.hypot(v / 0.62) - GW }
fn stone(p: V3) -> Attr { let t = 0.5 + 0.5 * fbm(p * 5., 3); let c = cmix(oklch(0.87, 0.026, 76.), oklch(0.79, 0.034, 58.), t); at(cmix(c, oklch(0.66, 0.040, 42.), 0.35 * smooth(0.018, 0.0, p.y)), 0.50).det(6) }
/// 型・溝・器の内張り：薄荷色のほうろう。空のときに4つの味のどれとも見分けがつく
pub fn enamel() -> Attr { at(oklch(0.865, 0.045, 178.), 0.24) }
pub fn trays() -> Part {
    let mut it = Items::default();
    for k in 0..NM { let x = mold_xf(k); let lo = x.t - v3(0.5, 0.03, 0.5); let hi = x.t + v3(0.5, 0.075, 0.5);
        it.paint(lo, hi, move |p| { let q = x.inv(p); let r = q.x.hypot(q.z); let a = q.z.atan2(q.x);
                // 台：低い円盤。外周に小さなひだ
                let ro = RT + 0.006 * (a * 24.).cos() * smooth(0.040, 0.02, q.y); let mut d = smax(r - ro, q.y - TOP, 0.030); d = smin(d, smax(r - RT - 0.035, q.y - 0.016, 0.012), 0.012);
                let s = forms::sil(k, q.x, q.z); let bowl = smax(s, bed(s) - q.y, 0.010); d = ssub(d, bowl, 0.010);
                let g = smax(trough(p), 0.16 - r, 0.03); d = ssub(d, g, 0.010); // 溝が台の縁を切って、くぼみへつながる
                d.max(-0.02 - q.y) * 0.8 },
            move |p| { let q = x.inv(p); let s = forms::sil(k, q.x, q.z); let r = q.x.hypot(q.z); if s < 0.003 && q.y < TOP - 0.002 { 1 } else if trough(p) < 0.002 && r > 0.16 && q.y < TOP - 0.004 { 1 } else if (s - 0.020).abs() < 0.0055 && q.y > TOP - 0.012 { 2 } else { 0 } },
            move |p, j| match j { 1 => enamel(), 2 => at(gold(), 0.25).metal(1.), _ => stone(p) }); }
    for k in 0..NM { let (a0, a1) = (ang((k + 1) % NM), ang(k)); let mut am = (a0 + a1) * 0.5; if (a0 - a1).abs() > PI { am += PI } let c = v3(am.cos(), 0., am.sin()) * RM; let half = 20f32.to_radians(); let cut = 0.415 / RM;
        it.paint(c - v3(1.15, 0.03, 1.15), c + v3(1.15, 0.06, 1.15), move |p| { let r = p.x.hypot(p.z); let mut da = p.z.atan2(p.x) - am; da -= (da / (2. * PI)).round() * 2. * PI; let side = (da.abs() - (half - cut)) * RM; let mut d = smax((r - RM).abs() - 0.098, p.y - CTOP, 0.018); d = ssub(d, trough(p), 0.008); d.max(side).max(-0.02 - p.y) * 0.85 },
            move |p| if trough(p) < 0.002 && p.y < CTOP - 0.003 { 1 } else { 0 }, move |p, j| if j == 1 { enamel() } else { stone(p) }); }
    it.part("mold", "trays", 0.0078).ne(0.0022).err(0.0009).smooth(1).weights(0.25, 0.3)
}
/// 石畳の色（描画では石の並びを画素側で作る。ここは光の照り返しの計算用の平均色）
pub fn floor_mesh() -> (Mesh, Vec<Attr>) {
    let mut m = Mesh::default(); let mut at_ = vec![]; let mut ring = |r: f32, n: usize, m: &mut Mesh| -> Vec<u32> { (0..n).map(|j| { let a = j as f32 / n as f32 * 2. * PI; m.pos.push(v3(a.cos() * r, 0., a.sin() * r)); m.nrm.push(v3(0., 1., 0.)); at_.push(at(oklch(0.56, 0.035, 45.), 0.6).det(7)); m.pos.len() as u32 - 1 }).collect() };
    let mut rs: Vec<(f32, usize)> = vec![(1.38, 96), (1.46, 132), (1.52, 132), (1.60, 132)]; let mut r = 1.70; while r < 2.95 { rs.push((r, 130)); r += 0.15 } while r < 4.12 { rs.push((r, 240)); r += 0.085 } while r < 6.9 { rs.push((r, 230)); r += 0.17 } while r < 10.9 { rs.push((r, 160)); r += 0.36 }
    let mut prev = ring(rs[0].0, rs[0].1, &mut m);
    for q in &rs[1..] { let cur = ring(q.0, q.1, &mut m); let (na, nb) = (prev.len(), cur.len()); let (mut i, mut j) = (0, 0); while i < na || j < nb { let ta = (i + 1) as f32 / na as f32; let tb = (j + 1) as f32 / nb as f32; if j >= nb || (i < na && ta <= tb) { m.idx.extend([prev[i % na], prev[(i + 1) % na], cur[j % nb]]); i += 1 } else { m.idx.extend([prev[i % na], cur[(j + 1) % nb], cur[j % nb]]); j += 1 } } prev = cur }
    (m, at_)
}
#[allow(dead_code)] fn _g(p: V3) -> f32 { groove(p) }
