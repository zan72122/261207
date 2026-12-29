//! 実行中の抽出：注ぎの流れ・しずく・空へ昇る粒を1つの陰関数の場にまとめ、毎フレーム三角形にする。
//! 1本の筋＝折れ線（点ごとの半径）。筋の中は最小値、筋どうしは滑らかな最小値で溶け合わせ、色も同じ重みで混ぜる
use crate::vec::*; use std::collections::HashMap;
pub struct Strand { pub col: V3, pub k: f32, pub pts: Vec<(V3, f32)> }
#[derive(Default)] pub struct Out { pub v: Vec<u8>, pub idx: Vec<u32>, pub blocks: usize }
#[inline] fn cap(p: V3, a: V3, b: V3, ra: f32, rb: f32) -> f32 { let ba = b - a; let l2 = ba.len2(); let pa = p - a; if l2 < 1e-12 { return pa.len() - ra.max(rb) } let t = clamp(pa.dot(ba) / l2, 0., 1.); (pa - ba * t).len() - mix(ra, rb, t) }
/// 場の値と色の重み。ids は区画に触れる (筋, 区間) の並び（筋ごとにまとまっている）
#[inline] fn eval(s: &[Strand], ids: &[(u32, u32)], p: V3, col: Option<&mut V3>) -> f32 {
    let mut d = 1e3f32; let mut c = sp(0.); let mut i = 0; while i < ids.len() { let a = ids[i].0; let st = &s[a as usize]; let mut e = 1e3f32; while i < ids.len() && ids[i].0 == a { let j = ids[i].1 as usize; let (p0, r0) = st.pts[j]; let (p1, r1) = st.pts[(j + 1).min(st.pts.len() - 1)]; e = e.min(cap(p, p0, p1, r0, r1)); i += 1 }
        let h = (st.k - (d - e).abs()).max(0.) / st.k; let m = h * h * h * st.k / 6.; let w = if e < d { 1. - 0.5 * h * h } else { 0.5 * h * h }; if col.is_some() { c = c * (1. - w) + st.col * w } d = d.min(e) - m }
    if let Some(o) = col { *o = c } d }
fn oct(n: V3) -> (i16, i16) { let s = n.x.abs() + n.y.abs() + n.z.abs(); let (mut x, mut y) = (n.x / s, n.y / s); if n.z < 0. { let (a, b) = ((1. - y.abs()) * if x >= 0. { 1. } else { -1. }, (1. - x.abs()) * if y >= 0. { 1. } else { -1. }); x = a; y = b } ((x * 32767.) as i16, (y * 32767.) as i16) }
const TET: [[usize; 4]; 6] = [[0, 1, 3, 7], [0, 3, 2, 7], [0, 2, 6, 7], [0, 6, 4, 7], [0, 4, 5, 7], [0, 5, 1, 7]]; // 角の番号＝x+2y+4z。立方体を対角線まわりの6つの四面体に割る
pub fn run(s: &[Strand], h: f32, out: &mut Out) {
    const N: usize = 8; const M: usize = N + 1; out.v.clear(); out.idx.clear(); let bs = h * N as f32; let mut map: HashMap<(i32, i32, i32), Vec<(u32, u32)>> = HashMap::new();
    for (i, st) in s.iter().enumerate() { let n = st.pts.len(); if n == 0 { continue } for j in 0..(n - 1).max(1) { let (a, ra) = st.pts[j]; let (b, rb) = st.pts[(j + 1).min(n - 1)]; let r = ra.max(rb) + st.k * 0.6 + h * 1.5; let lo = a.min(b) - sp(r); let hi = a.max(b) + sp(r); let f = |x: f32| (x / bs).floor() as i32;
            for z in f(lo.z)..=f(hi.z) { for y in f(lo.y)..=f(hi.y) { for x in f(lo.x)..=f(hi.x) { let c = v3(x as f32 + 0.5, y as f32 + 0.5, z as f32 + 0.5) * bs; if cap(c, a, b, ra, rb) > bs * 0.867 + st.k * 0.6 + h { continue } map.entry((x, y, z)).or_default().push((i as u32, j as u32)) } } } } }
    let mut keys: Vec<_> = map.keys().cloned().collect(); keys.sort_unstable(); out.blocks = 0; let mut g = [0f32; M * M * M]; let mut eid = vec![u32::MAX; M * M * M * 8];
    for key in keys { let ids = &map[&key]; let o = v3(key.0 as f32, key.1 as f32, key.2 as f32) * bs; let ce = eval(s, ids, o + sp(bs * 0.5), None); if ce.abs() > bs * 0.90 { continue } out.blocks += 1;
        for z in 0..M { for y in 0..M { for x in 0..M { g[x + M * (y + M * z)] = eval(s, ids, o + v3(x as f32, y as f32, z as f32) * h, None) } } } let mut touched: Vec<usize> = vec![];
        for z in 0..N { for y in 0..N { for x in 0..N { let c0 = x + M * (y + M * z); let ci = |k: usize| c0 + (k & 1) + M * ((k >> 1 & 1) + M * (k >> 2 & 1)); let mut mask = 0u32; for k in 0..8 { if g[ci(k)] < 0. { mask |= 1 << k } } if mask == 0 || mask == 255 { continue }
            for t in &TET { let mut ins = [0usize; 4]; let mut ots = [0usize; 4]; let (mut ni, mut no) = (0, 0); for &k in t { if mask >> k & 1 == 1 { ins[ni] = k; ni += 1 } else { ots[no] = k; no += 1 } } if ni == 0 || no == 0 { continue }
                let mut ev = |a: usize, b: usize| -> u32 { let (a, b) = if a < b { (a, b) } else { (b, a) }; let id = ci(a) * 8 + (b - a); if eid[id] != u32::MAX { return eid[id] } touched.push(id); let q = |k: usize| o + v3((x + (k & 1)) as f32, (y + (k >> 1 & 1)) as f32, (z + (k >> 2 & 1)) as f32) * h; let (da, db) = (g[ci(a)], g[ci(b)]); let mut p = q(a).mix(q(b), da / (da - db));
                    let e = h * 0.25; let mut col = sp(0.); let d = eval(s, ids, p, Some(&mut col)); let gr = v3(eval(s, ids, p + v3(e, 0., 0.), None) - d, eval(s, ids, p + v3(0., e, 0.), None) - d, eval(s, ids, p + v3(0., 0., e), None) - d) * (1. / e); let l = gr.len().max(1e-4); let n = gr / l; p = p - n * clamp(d / l, -h * 0.3, h * 0.3); let (nx, ny) = oct(n); let i = (out.v.len() / 20) as u32; for f in [p.x, p.y, p.z] { out.v.extend_from_slice(&f.to_le_bytes()) } out.v.extend_from_slice(&nx.to_le_bytes()); out.v.extend_from_slice(&ny.to_le_bytes()); for c in [col.x, col.y, col.z] { out.v.push((srgb(c.clamp(0., 1.)) * 255. + 0.5) as u8) } out.v.push(255); eid[id] = i; i };
                let mut tri = |a: u32, b: u32, c: u32, pin: usize| { let _ = pin; out.idx.extend([a, b, c]) }; match ni { 1 => { let (a, b, c) = (ev(ins[0], ots[0]), ev(ins[0], ots[1]), ev(ins[0], ots[2])); tri(a, b, c, 0) } 3 => { let (a, b, c) = (ev(ots[0], ins[0]), ev(ots[0], ins[1]), ev(ots[0], ins[2])); tri(a, b, c, 0) } _ => { let (a, b, c, d) = (ev(ins[0], ots[0]), ev(ins[0], ots[1]), ev(ins[1], ots[1]), ev(ins[1], ots[0])); tri(a, b, c, 0); tri(a, c, d, 0) } } } } } }
        for i in touched { eid[i] = u32::MAX } }
}
/// JS から渡される並び：筋ごとに [点の数, r, g, b, k, (x,y,z,半径)×点の数]
pub fn parse(f: &[f32]) -> Vec<Strand> { let mut v = vec![]; let mut i = 0; while i + 5 <= f.len() { let n = f[i] as usize; if n == 0 || i + 5 + n * 4 > f.len() { break } let col = v3(f[i + 1], f[i + 2], f[i + 3]); let k = f[i + 4].max(1e-4); i += 5; let pts = (0..n).map(|j| (v3(f[i + j * 4], f[i + j * 4 + 1], f[i + j * 4 + 2]), f[i + j * 4 + 3])).collect(); i += n * 4; v.push(Strand { col, k, pts }) } v }
#[cfg(test)] mod tests { use super::*;
    #[test] fn drop_and_stream() { let s = vec![Strand { col: v3(0.2, 0.1, 0.05), k: 0.02, pts: vec![(v3(0.01, 0.5, 0.02), 0.03)] }, Strand { col: v3(0.8, 0.7, 0.6), k: 0.02, pts: (0..8).map(|i| (v3(i as f32 * 0.02, 0.5 - 0.06 * i as f32, 0.02), 0.014)).collect() }]; let mut o = Out::default(); run(&s, 0.008, &mut o); let n = o.v.len() / 20; assert!(n > 200 && o.idx.len() > 900, "{n} {}", o.idx.len()); assert!(o.idx.iter().all(|&i| (i as usize) < n));
        for i in 0..n { let f = |k: usize| f32::from_le_bytes(o.v[i * 20 + k * 4..i * 20 + k * 4 + 4].try_into().unwrap()); let p = v3(f(0), f(1), f(2)); let ids: Vec<(u32, u32)> = std::iter::once((0, 0)).chain((0..7).map(|j| (1, j))).collect(); assert!(eval(&s, &ids, p, None).abs() < 0.0015) } }
}
