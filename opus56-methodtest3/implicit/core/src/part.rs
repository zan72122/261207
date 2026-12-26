//! 部品＝「場」＋「属性（色・質感・動きの重み）を返す関数」＋「抽出の細かさ」
use crate::{mt::*, sdf::*, vec::*}; use std::sync::Arc;
/// 頂点の属性。色は線形 RGB（定義は必ず OKLCH から）
#[derive(Clone, Copy, Debug)]
pub struct Attr { pub col: V3, pub rough: f32, pub metal: f32, pub sss: f32, pub sheen: f32, pub tan: V3, pub det: u8, pub w0: f32, pub w1: f32 }
impl Default for Attr { fn default() -> Self { Attr { col: sp(0.5), rough: 0.6, metal: 0., sss: 0., sheen: 0., tan: sp(0.), det: 0, w0: 0., w1: 0. } } }
pub fn at(col: V3, rough: f32) -> Attr { Attr { col, rough, ..Default::default() } }
impl Attr {
    pub fn metal(mut self, m: f32) -> Self { self.metal = m; self } pub fn sss(mut self, m: f32) -> Self { self.sss = m; self } pub fn sheen(mut self, m: f32) -> Self { self.sheen = m; self }
    pub fn det(mut self, m: u8) -> Self { self.det = m; self } pub fn tan(mut self, m: V3) -> Self { self.tan = m; self } pub fn w(mut self, a: f32, b: f32) -> Self { self.w0 = a; self.w1 = b; self }
    /// 2つの材質を smooth-min の重みで溶かす
    pub fn mix(&self, b: &Attr, t: f32) -> Attr { let t = sat(t); let m = |x, y| mix(x, y, t); Attr { col: cmix(self.col, b.col, t), rough: m(self.rough, b.rough), metal: m(self.metal, b.metal), sss: m(self.sss, b.sss), sheen: m(self.sheen, b.sheen), tan: self.tan.mix(b.tan, t), det: if t < 0.5 { self.det } else { b.det }, w0: m(self.w0, b.w0), w1: m(self.w1, b.w1) } }
}
pub type AttrFn = Box<dyn Fn(V3, V3) -> Attr + Send + Sync>;
/// 継ぎ目：三角形の重心がどの塊（髪なら房）に属すか／その塊の座標で測った属性。境の頂点は塊ごとに複製する
pub struct Seam { pub id: Box<dyn Fn(V3) -> u32 + Send + Sync>, pub at: Box<dyn Fn(V3, V3, u32) -> Attr + Send + Sync> }
pub struct Part { pub name: String, pub group: &'static str, pub f: Arc<dyn Field>, pub attr: AttrFn, pub lo: V3, pub hi: V3, pub h: f32, pub lip: f32, pub ne: f32, pub smooth: usize, pub err: f32, pub nw: f32, pub cw: f32, pub xf: Xf, pub rig: u8, pub inst: Vec<Xf>, pub sharp: bool, pub one: bool, pub seam: Option<Seam> }
impl Part {
    pub fn new(group: &'static str, name: &str, f: Arc<dyn Field>, lo: V3, hi: V3, h: f32, attr: AttrFn) -> Part { Part { name: name.into(), group, f, attr, lo, hi, h, lip: 1.3, ne: h * 0.5, smooth: 2, err: h * 0.12, nw: 0.25, cw: 0.5, xf: Xf::I, rig: 0, inst: vec![], sharp: false, one: false, seam: None } }
    /// いちばん大きなつながりだけを残す（離れ小島の破片を捨てる）
    pub fn one(mut self) -> Self { self.one = true; self }
    pub fn seam(mut self, s: Seam) -> Self { self.seam = Some(s); self } pub fn sharp(mut self) -> Self { self.sharp = true; self } pub fn lip(mut self, l: f32) -> Self { self.lip = l; self } pub fn ne(mut self, l: f32) -> Self { self.ne = l; self } pub fn err(mut self, l: f32) -> Self { self.err = l; self } pub fn xf(mut self, x: Xf) -> Self { self.xf = x; self } pub fn rig(mut self, r: u8) -> Self { self.rig = r; self } pub fn weights(mut self, n: f32, c: f32) -> Self { self.nw = n; self.cw = c; self } pub fn smooth(mut self, n: usize) -> Self { self.smooth = n; self } pub fn inst(mut self, v: Vec<Xf>) -> Self { self.inst = v; self }
}
/// 抽出し終えた部品（ワールド座標）
pub struct Baked { pub name: String, pub group: &'static str, pub rig: u8, pub m: Mesh, pub at: Vec<Attr>, pub st: Stats, pub h_world: f32, pub inst: Vec<Xf> }
pub fn bake_part(p: &Part, q: f32, eq: f32) -> Baked {
    let h = p.h / q; let mut st = Stats::default(); let mut m = extract(&*p.f, p.lo, p.hi, h, p.lip, &mut st);
    refine(&mut m, &*p.f, h, p.smooth, p.ne, &mut st); if p.sharp { sharpen(&mut m, &*p.f, h, p.ne, &mut st) }
    if p.one { biggest(&mut m) }
    use rayon::prelude::*;
    let at0: Vec<Attr> = (0..m.pos.len()).into_par_iter().map(|i| (p.attr)(m.pos[i], m.nrm[i])).collect();
    if std::env::var("CHK").is_ok() { check(&p.name, "raw", &m.pos, &m.nrm, &m.idx) }
    // 法線と色のずれも誤差に数えて間引く
    let t0 = now();
    let idx = if p.err > 0. { let bytes = unsafe { std::slice::from_raw_parts(m.pos.as_ptr() as *const u8, m.pos.len() * 12) }; let vd = meshopt::VertexDataAdapter::new(bytes, 12, 0).unwrap();
        let av: Vec<f32> = m.nrm.iter().zip(&at0).flat_map(|(n, a)| { let c = to_oklab(a.col); [n.x, n.y, n.z, c.x, c.y, c.z, a.w0, match a.det { 9 => 0.45, 11 => 0.3, 2 => 0.2, 3 => 0.6 * a.sss, _ => 0. } + 0.2 * a.metal] }).collect(); let (nw, cw) = (p.nw, p.cw); // 無次元：重み 1 なら「属性の差 1 が距離 d に広がる」ことを d の位置ずれと同じに数える
        // 間引きで裏返る三角形がまれに出る。見つけたら、その周りの頂点を固定してやり直す
        let mut lock = vec![false; m.pos.len()]; let mut best = vec![]; let near = !["town", "land", "floor", "green", "cafe", "lamp", "cloud"].contains(&p.group); for k in 0..3 { best = meshopt::simplify_with_attributes_and_locks(&m.idx, &vd, &av, &[nw, nw, nw, cw, cw, cw, cw, cw], 32, &lock, 0, p.err * eq, meshopt::SimplifyOptions::ErrorAbsolute, None);
            let bad: Vec<(V3, f32)> = best.par_chunks(3).filter_map(|t| { let (a, b, c) = (t[0] as usize, t[1] as usize, t[2] as usize); let g = (m.pos[b] - m.pos[a]).cross(m.pos[c] - m.pos[a]); let l = (m.pos[b] - m.pos[a]).len().max((m.pos[c] - m.pos[a]).len()).max((m.pos[b] - m.pos[c]).len()); if g.dot(m.nrm[a] + m.nrm[b] + m.nrm[c]) < 0. && l > 1.5 * h { Some(((m.pos[a] + m.pos[b] + m.pos[c]) * (1. / 3.), l * 0.62 + h)) } else { None } }).collect();
            if std::env::var("CHK").is_ok() { eprintln!("CHK {} try {k}: flipped {}", p.name, bad.len()) } if bad.is_empty() || k == 2 || !near { break } let mut g: std::collections::HashMap<[i32; 3], Vec<(V3, f32)>> = Default::default(); let cs = bad.iter().fold(0f32, |x, b| x.max(b.1)); let ky = |p: V3| [(p.x / cs).floor() as i32, (p.y / cs).floor() as i32, (p.z / cs).floor() as i32]; for b in &bad { g.entry(ky(b.0)).or_default().push(*b) }
            lock.par_iter_mut().zip(&m.pos).for_each(|(l, q)| { let k = ky(*q); for i in 0..27 { if let Some(v) = g.get(&[k[0] + i % 3 - 1, k[1] + i / 3 % 3 - 1, k[2] + i / 9 - 1]) { if v.iter().any(|b| (b.0 - *q).len2() < b.1 * b.1) { *l = true; return } } } }) } unflip(&m, &mut best); best } else { m.idx.clone() };
    if std::env::var("CHK").is_ok() { check(&p.name, "simplified", &m.pos, &m.nrm, &idx) }
    let idx = if idx.is_empty() { idx } else { meshopt::optimize_vertex_cache(&idx, m.pos.len()) };
    if let Some(s) = &p.seam { let ids: Vec<u32> = idx.par_chunks(3).map(|t| (s.id)((m.pos[t[0] as usize] + m.pos[t[1] as usize] + m.pos[t[2] as usize]) * (1. / 3.))).collect(); let mut re: std::collections::HashMap<(u32, u32), u32> = Default::default(); let mut src = vec![]; let mut o = Mesh::default(); for (t, k) in idx.chunks(3).zip(&ids) { for &i in t { let n = src.len() as u32; let e = *re.entry((i, *k)).or_insert(n); if e == n { src.push((i as usize, *k)) } o.idx.push(e) } }
        let at: Vec<Attr> = src.par_iter().map(|&(i, k)| { let mut a = (s.at)(m.pos[i], m.nrm[i], k); a.tan = p.xf.dir(a.tan); a }).collect(); for (i, _) in &src { o.pos.push(p.xf.p(m.pos[*i])); o.nrm.push(p.xf.dir(m.nrm[*i])) } st.t_simpl = now() - t0; st.tris_final = o.idx.len() / 3; st.verts_final = o.pos.len();
        return Baked { name: p.name.clone(), group: p.group, rig: p.rig, m: o, at, st, h_world: h * p.xf.s, inst: p.inst.clone() } }
    let mut re = vec![u32::MAX; m.pos.len()]; let mut o = Mesh::default(); let mut at = vec![]; for i in idx { let i = i as usize; if re[i] == u32::MAX { re[i] = o.pos.len() as u32; o.pos.push(p.xf.p(m.pos[i])); o.nrm.push(p.xf.dir(m.nrm[i])); let mut a = at0[i]; a.tan = p.xf.dir(a.tan); at.push(a) } o.idx.push(re[i]) }
    st.t_simpl = now() - t0; st.tris_final = o.idx.len() / 3; st.verts_final = o.pos.len();
    Baked { name: p.name.clone(), group: p.group, rig: p.rig, m: o, at, st, h_world: h * p.xf.s, inst: p.inst.clone() }
}

/// 裏返りが残った三角形を、隣の三角形との対角線の入れ替えで直す
fn unflip(m: &Mesh, idx: &mut [u32]) { let good = |t: [u32; 3]| -> f32 { let (a, b, c) = (t[0] as usize, t[1] as usize, t[2] as usize); let g = (m.pos[b] - m.pos[a]).cross(m.pos[c] - m.pos[a]); let n = (m.nrm[a] + m.nrm[b] + m.nrm[c]).norm(); g.dot(n) / g.len().max(1e-20) };
    for _ in 0..6 { let nt = idx.len() / 3; let bad: Vec<usize> = (0..nt).filter(|&t| good([idx[3 * t], idx[3 * t + 1], idx[3 * t + 2]]) < 0.).collect(); if bad.is_empty() { return } let bs: std::collections::HashSet<u32> = bad.iter().flat_map(|t| [idx[3 * t], idx[3 * t + 1], idx[3 * t + 2]]).collect(); let mut e: std::collections::HashMap<(u32, u32), usize> = Default::default(); for t in 0..nt { for k in 0..3 { let (a, b) = (idx[3 * t + k], idx[3 * t + (k + 1) % 3]); if bs.contains(&a) && bs.contains(&b) { e.insert((a, b), t); } } } let mut done = std::collections::HashSet::new(); let mut n = 0;
        for t in bad { let tv = [idx[3 * t], idx[3 * t + 1], idx[3 * t + 2]]; let mut best = (0f32.min(good(tv)), None); for k in 0..3 { let (a, b, c) = (tv[k], tv[(k + 1) % 3], tv[(k + 2) % 3]); if let Some(&u) = e.get(&(b, a)) { if u == t || done.contains(&u) || done.contains(&t) { continue } let uv = [idx[3 * u], idx[3 * u + 1], idx[3 * u + 2]]; let Some(&d) = uv.iter().find(|x| **x != a && **x != b) else { continue }; if d == c || e.contains_key(&(c, d)) || e.contains_key(&(d, c)) { continue } let q = good([c, a, d]).min(good([c, d, b])); if q > best.0 { best = (q, Some((u, [c, a, d], [c, d, b]))) } } }
            if let Some((u, x, y)) = best.1 { idx[3 * t..3 * t + 3].copy_from_slice(&x); idx[3 * u..3 * u + 3].copy_from_slice(&y); done.insert(t); done.insert(u); n += 1 } } if n == 0 { return } } }
/// いちばん大きな連結成分だけを残す
fn biggest(m: &mut Mesh) { let n = m.pos.len(); let mut u: Vec<u32> = (0..n as u32).collect(); fn root(u: &mut Vec<u32>, mut i: u32) -> u32 { while u[i as usize] != i { u[i as usize] = u[u[i as usize] as usize]; i = u[i as usize] } i } for t in m.idx.chunks(3) { for k in 0..2 { let (x, y) = (root(&mut u, t[k]), root(&mut u, t[k + 1])); if x != y { u[x as usize] = y } } } let mut c = vec![0u32; n]; for i in 0..n as u32 { c[root(&mut u, i) as usize] += 1 } let b = (0..n).max_by_key(|i| c[*i]).unwrap_or(0) as u32; let old = std::mem::take(&mut m.idx); for t in old.chunks(3) { if root(&mut u, t[0]) == b { m.idx.extend_from_slice(t) } } }
/// 面の健全さ：開いた辺・3枚以上で共有する辺・つながった塊の数・頂点法線と裏返しの三角形
pub fn check(name: &str, tag: &str, pos: &[V3], nrm: &[V3], idx: &[u32]) {
    let mut e: std::collections::HashMap<(u32, u32), i32> = Default::default(); let mut uf: Vec<u32> = (0..pos.len() as u32).collect(); fn root(u: &mut Vec<u32>, mut i: u32) -> u32 { while u[i as usize] != i { u[i as usize] = u[u[i as usize] as usize]; i = u[i as usize] } i }
    let mut flip = vec![]; for t in idx.chunks(3) { for k in 0..3 { let (a, b) = (t[k], t[(k + 1) % 3]); *e.entry((a.min(b), a.max(b))).or_insert(0) += 1; let (x, y) = (root(&mut uf, a), root(&mut uf, b)); if x != y { uf[x as usize] = y } } let (a, b, c) = (t[0] as usize, t[1] as usize, t[2] as usize); let g = (pos[b] - pos[a]).cross(pos[c] - pos[a]); let n = nrm[a] + nrm[b] + nrm[c]; if g.dot(n) < 0. { flip.push((g.len() * 0.5, (pos[a] + pos[b] + pos[c]) * (1. / 3.))) } }
    let op: Vec<_> = e.iter().filter(|x| *x.1 == 1).map(|x| (pos[x.0 .0 as usize] + pos[x.0 .1 as usize]) * 0.5).collect(); let nm = e.values().filter(|x| **x > 2).count(); let mut used = vec![false; pos.len()]; for i in idx { used[*i as usize] = true } let mut comp: std::collections::HashMap<u32, usize> = Default::default(); for i in 0..pos.len() as u32 { if used[i as usize] { *comp.entry(root(&mut uf, i)).or_insert(0) += 1 } } let mut cs: Vec<usize> = comp.values().cloned().collect(); cs.sort_by(|a, b| b.cmp(a)); cs.truncate(6);
    flip.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap()); eprintln!("CHK {name} {tag}: tris {} open {} nonmanifold {nm} comps {} {:?} flipped {} {}", idx.len() / 3, op.len(), comp.len(), cs, flip.len(), flip.iter().take(4).map(|f| format!("[{:.4} @ {:.2} {:.2} {:.2}]", f.0, f.1.x, f.1.y, f.1.z)).collect::<Vec<_>>().join(" ")); for o in op.iter().take(3) { eprintln!("   open @ {:.3} {:.3} {:.3}", o.x, o.y, o.z) }
}
