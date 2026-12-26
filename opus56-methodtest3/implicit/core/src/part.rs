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
/// own があれば「固い継ぎ目」：間引く前に頂点を境へ滑らせ、境で複製し、法線も塊ごとの場の勾配から取る（番号の下 4 bit は同じ物の中の塗り分け）
pub struct Seam { pub id: Box<dyn Fn(V3) -> u32 + Send + Sync>, pub at: Box<dyn Fn(V3, V3, u32) -> Attr + Send + Sync>, pub own: Option<Box<dyn Fn(V3, u32) -> f32 + Send + Sync>> }
/// 固い継ぎ目を作る。三角形の辺が境をまたぐ所を二分法で探し、近い方の頂点を境へ動かす。
/// 物どうしの合わせ目では、2つの場が同時に 0 になる点（稜線・谷線）を解いてそこへ置く
fn hard_seams(m: Mesh, s: &Seam, h: f32, ne: f32) -> (Mesh, Vec<u32>) {
    use rayon::prelude::*; let own = s.own.as_ref().unwrap(); let id: Vec<u32> = m.pos.par_iter().map(|p| (s.id)(*p)).collect(); let e = ne.min(h * 0.4);
    let g = |p: V3, k: u32| v3(own(p + v3(e, 0., 0.), k) - own(p - v3(e, 0., 0.), k), own(p + v3(0., e, 0.), k) - own(p - v3(0., e, 0.), k), own(p + v3(0., 0., e), k) - own(p - v3(0., 0., e), k)) / (2. * e);
    let mv: Vec<(u32, f32, V3)> = m.idx.par_chunks(3).flat_map_iter(|t| { let mut o = vec![]; for k in 0..3 { let (a, b) = (t[k], t[(k + 1) % 3]); if a > b || id[a as usize] == id[b as usize] { continue } let (pa, pb) = (m.pos[a as usize], m.pos[b as usize]); let (ia, ib) = (id[a as usize], id[b as usize]); let (mut lo, mut hi) = (0f32, 1f32); for _ in 0..9 { let c = (lo + hi) * 0.5; if (s.id)(pa.mix(pb, c)) == ia { lo = c } else { hi = c } }
        let c0 = pa.mix(pb, (lo + hi) * 0.5); let mut c = c0; if ia >> 4 != ib >> 4 { for _ in 0..4 { let (fa, fb) = (own(c, ia), own(c, ib)); let (ga, gb) = (g(c, ia), g(c, ib)); let (aa, ab, bb) = (ga.len2(), ga.dot(gb), gb.len2()); let det = aa * bb - ab * ab; if det < 0.04 * aa * bb { let k = (fa.min(fb)) / aa.max(0.2); c -= ga * k } else { let x = (fa * bb - fb * ab) / det; let y = (fb * aa - fa * ab) / det; c -= ga * x + gb * y } } } else { for _ in 0..2 { let q = g(c, ia); c -= q * (own(c, ia) / q.len2().max(0.2)) } }
        if (c - c0).len() > 0.8 * h { c = c0 } let (da, db) = ((c - pa).len(), (c - pb).len()); if da.min(db) > 1.3 * h { continue } o.push(if da < db { (a, da, c) } else { (b, db, c) }) } o }).collect();
    let mut best: Vec<(f32, V3)> = vec![(f32::MAX, sp(0.)); m.pos.len()]; for (i, d, c) in mv { let b = &mut best[i as usize]; if d < b.0 { *b = (d, c) } }
    let mut pos = m.pos.clone(); for (p, b) in pos.iter_mut().zip(&best) { if b.0 < f32::MAX { *p = b.1 } }
    let tid: Vec<u32> = m.idx.par_chunks(3).map(|t| { for &i in t { if best[i as usize].0 == f32::MAX { return id[i as usize] } } (s.id)((pos[t[0] as usize] + pos[t[1] as usize] + pos[t[2] as usize]) * (1. / 3.)) }).collect();
    let mut re: std::collections::HashMap<(u32, u32), u32> = Default::default(); let mut src: Vec<(u32, u32)> = vec![]; let mut idx = Vec::with_capacity(m.idx.len()); for (t, k) in m.idx.chunks(3).zip(&tid) { for &i in t { let n = src.len() as u32; let e = *re.entry((i, *k)).or_insert(n); if e == n { src.push((i, *k)) } idx.push(e) } }
    let nrm: Vec<V3> = src.par_iter().map(|&(i, k)| { let q = g(pos[i as usize], k); if q.len() > 0.2 { q.norm() } else { m.nrm[i as usize] } }).collect(); let p2 = src.iter().map(|x| pos[x.0 as usize]).collect(); (Mesh { pos: p2, nrm, idx }, src.iter().map(|x| x.1).collect()) }
pub struct Part { pub name: String, pub group: &'static str, pub f: Arc<dyn Field>, pub attr: AttrFn, pub lo: V3, pub hi: V3, pub h: f32, pub lip: f32, pub ne: f32, pub smooth: usize, pub err: f32, pub nw: f32, pub cw: f32, pub xf: Xf, pub rig: u8, pub inst: Vec<Xf>, pub sharp: bool, pub one: bool, pub isle: f32, pub seam: Option<Seam> }
impl Part {
    pub fn new(group: &'static str, name: &str, f: Arc<dyn Field>, lo: V3, hi: V3, h: f32, attr: AttrFn) -> Part { Part { name: name.into(), group, f, attr, lo, hi, h, lip: 1.3, ne: h * 0.5, smooth: 2, err: h * 0.12, nw: 0.25, cw: 0.5, xf: Xf::I, rig: 0, inst: vec![], sharp: false, one: false, isle: 0., seam: None } }
    /// いちばん大きなつながりだけを残す（離れ小島の破片を捨てる）
    pub fn one(mut self) -> Self { self.one = true; self }
    /// 差し渡しが l 未満の離れ小島を捨てる（格子より細くなった毛先が点々と残るのを防ぐ）
    pub fn isle(mut self, l: f32) -> Self { self.isle = l; self }
    pub fn seam(mut self, s: Seam) -> Self { self.seam = Some(s); self } pub fn sharp(mut self) -> Self { self.sharp = true; self } pub fn lip(mut self, l: f32) -> Self { self.lip = l; self } pub fn ne(mut self, l: f32) -> Self { self.ne = l; self } pub fn err(mut self, l: f32) -> Self { self.err = l; self } pub fn xf(mut self, x: Xf) -> Self { self.xf = x; self } pub fn rig(mut self, r: u8) -> Self { self.rig = r; self } pub fn weights(mut self, n: f32, c: f32) -> Self { self.nw = n; self.cw = c; self } pub fn smooth(mut self, n: usize) -> Self { self.smooth = n; self } pub fn inst(mut self, v: Vec<Xf>) -> Self { self.inst = v; self }
}
/// 抽出し終えた部品（ワールド座標）
pub struct Baked { pub name: String, pub group: &'static str, pub rig: u8, pub m: Mesh, pub at: Vec<Attr>, pub st: Stats, pub h_world: f32, pub inst: Vec<Xf> }
pub fn bake_part(p: &Part, q: f32, eq: f32) -> Baked {
    let h = p.h / q; let mut st = Stats::default(); let mut m = extract(&*p.f, p.lo, p.hi, h, p.lip, &mut st);
    refine(&mut m, &*p.f, h, p.smooth, p.ne, &mut st); if p.sharp { sharpen(&mut m, &*p.f, h, p.ne, &mut st) }
    if p.one { biggest(&mut m) } if p.isle > 0. { drop_isles(&mut m, p.isle) }
    use rayon::prelude::*; let hard = p.seam.as_ref().is_some_and(|s| s.own.is_some());
    let at0: Vec<Attr> = if hard { let t1 = now(); let s = p.seam.as_ref().unwrap(); let (a, k) = hard_seams(m, s, h, p.ne); m = a; st.t_refine += now() - t1; (0..m.pos.len()).into_par_iter().map(|i| (s.at)(m.pos[i], m.nrm[i], k[i])).collect() } else { (0..m.pos.len()).into_par_iter().map(|i| (p.attr)(m.pos[i], m.nrm[i])).collect() };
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
    if let Some(s) = p.seam.as_ref().filter(|s| s.own.is_none()) { let ids: Vec<u32> = idx.par_chunks(3).map(|t| (s.id)((m.pos[t[0] as usize] + m.pos[t[1] as usize] + m.pos[t[2] as usize]) * (1. / 3.))).collect(); let mut re: std::collections::HashMap<(u32, u32), u32> = Default::default(); let mut src = vec![]; let mut o = Mesh::default(); for (t, k) in idx.chunks(3).zip(&ids) { for &i in t { let n = src.len() as u32; let e = *re.entry((i, *k)).or_insert(n); if e == n { src.push((i as usize, *k)) } o.idx.push(e) } }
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
/// 差し渡しが l 未満のつながりを捨てる
fn drop_isles(m: &mut Mesh, l: f32) { let n = m.pos.len(); let mut u: Vec<u32> = (0..n as u32).collect(); fn root(u: &mut [u32], mut i: u32) -> u32 { while u[i as usize] != i { u[i as usize] = u[u[i as usize] as usize]; i = u[i as usize] } i } for t in m.idx.chunks(3) { for k in 0..2 { let (x, y) = (root(&mut u, t[k]), root(&mut u, t[k + 1])); if x != y { u[x as usize] = y } } }
    let mut b = vec![(sp(f32::MAX), sp(f32::MIN)); n]; for i in 0..n { let k = root(&mut u, i as u32) as usize; let q = m.pos[i]; let e = &mut b[k]; e.0 = v3(e.0.x.min(q.x), e.0.y.min(q.y), e.0.z.min(q.z)); e.1 = v3(e.1.x.max(q.x), e.1.y.max(q.y), e.1.z.max(q.z)) }
    let old = std::mem::take(&mut m.idx); for t in old.chunks(3) { let e = b[root(&mut u, t[0]) as usize]; if (e.1 - e.0).len() >= l { m.idx.extend_from_slice(t) } } }
/// いちばん大きな連結成分だけを残す
fn biggest(m: &mut Mesh) { let n = m.pos.len(); let mut u: Vec<u32> = (0..n as u32).collect(); fn root(u: &mut Vec<u32>, mut i: u32) -> u32 { while u[i as usize] != i { u[i as usize] = u[u[i as usize] as usize]; i = u[i as usize] } i } for t in m.idx.chunks(3) { for k in 0..2 { let (x, y) = (root(&mut u, t[k]), root(&mut u, t[k + 1])); if x != y { u[x as usize] = y } } } let mut c = vec![0u32; n]; for i in 0..n as u32 { c[root(&mut u, i) as usize] += 1 } let b = (0..n).max_by_key(|i| c[*i]).unwrap_or(0) as u32; let old = std::mem::take(&mut m.idx); let all = old.len() / 3; for t in old.chunks(3) { if root(&mut u, t[0]) == b { m.idx.extend_from_slice(t) } } if std::env::var("CHK").is_ok() { eprintln!("CHK biggest: {all} -> {} triangles", m.idx.len() / 3) } }
/// 面の健全さ：開いた辺・3枚以上で共有する辺・つながった塊の数・頂点法線と裏返しの三角形
pub fn check(name: &str, tag: &str, pos: &[V3], nrm: &[V3], idx: &[u32]) {
    // 継ぎ目で複製した頂点は同じ点として数える
    let mut wh: std::collections::HashMap<[u32; 3], u32> = Default::default(); let w: Vec<u32> = pos.iter().enumerate().map(|(i, p)| *wh.entry([p.x.to_bits(), p.y.to_bits(), p.z.to_bits()]).or_insert(i as u32)).collect();
    let mut e: std::collections::HashMap<(u32, u32), i32> = Default::default(); let mut uf: Vec<u32> = (0..pos.len() as u32).collect(); fn root(u: &mut Vec<u32>, mut i: u32) -> u32 { while u[i as usize] != i { u[i as usize] = u[u[i as usize] as usize]; i = u[i as usize] } i }
    let mut flip = vec![]; for t in idx.chunks(3) { for k in 0..3 { let (a, b) = (w[t[k] as usize], w[t[(k + 1) % 3] as usize]); if a == b { continue } *e.entry((a.min(b), a.max(b))).or_insert(0) += 1; let (x, y) = (root(&mut uf, a), root(&mut uf, b)); if x != y { uf[x as usize] = y } } let (a, b, c) = (t[0] as usize, t[1] as usize, t[2] as usize); let g = (pos[b] - pos[a]).cross(pos[c] - pos[a]); let n = nrm[a] + nrm[b] + nrm[c]; if g.dot(n) < 0. { flip.push((g.len() * 0.5, (pos[a] + pos[b] + pos[c]) * (1. / 3.))) } }
    let op: Vec<_> = e.iter().filter(|x| *x.1 == 1).map(|x| (pos[x.0 .0 as usize] + pos[x.0 .1 as usize]) * 0.5).collect(); let nm = e.values().filter(|x| **x > 2).count(); let mut used = vec![false; pos.len()]; for i in idx { used[*i as usize] = true } let mut comp: std::collections::HashMap<u32, usize> = Default::default(); for i in 0..pos.len() as u32 { if used[i as usize] { *comp.entry(root(&mut uf, i)).or_insert(0) += 1 } } let mut cs: Vec<usize> = comp.values().cloned().collect(); cs.sort_by(|a, b| b.cmp(a)); cs.truncate(6);
    flip.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap()); eprintln!("CHK {name} {tag}: tris {} open {} nonmanifold {nm} comps {} {:?} flipped {} {}", idx.len() / 3, op.len(), comp.len(), cs, flip.len(), flip.iter().take(4).map(|f| format!("[{:.4} @ {:.2} {:.2} {:.2}]", f.0, f.1.x, f.1.y, f.1.z)).collect::<Vec<_>>().join(" ")); let mut cl: std::collections::HashMap<[i32; 3], (usize, V3)> = Default::default(); for o in &op { let e = cl.entry([(o.x / 0.25).floor() as i32, (o.y / 0.25).floor() as i32, (o.z / 0.25).floor() as i32]).or_insert((0, sp(0.))); e.0 += 1; e.1 += *o } let mut cl: Vec<_> = cl.values().map(|c| (c.0, c.1 / c.0 as f32)).collect(); cl.sort_by(|a, b| b.0.cmp(&a.0)); for (n, o) in cl.iter().take(14) { eprintln!("   open {n} @ {:.3} {:.3} {:.3}", o.x, o.y, o.z) }
}
