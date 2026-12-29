//! 体心立方格子（BCC）の Marching Tetrahedra。
//!  1. 粗い箱から「面の近く」だけを再帰的に選ぶ（疎ブロック 8^3）。その過程で場も近くの部品だけに刈り込む
//!  2. 各ブロックの角点・中心点で場を評価（どの点もちょうど1回）
//!  3. 面に近すぎる格子点を面の上へ吸着（isosurface stuffing の考え方）→ 細長い三角形と三角形数を減らす
//!  4. 四面体ごとに 81 通り（−/0/＋の 3^4）の表を引いて三角形を出す
use crate::sdf::Field; use crate::vec::*; use std::collections::HashMap;
#[cfg(feature = "native")] use rayon::prelude::*;
pub const B: i32 = if cfg!(feature = "native") { 8 } else { 4 }; const N3: usize = (B * B * B) as usize; const M3: usize = ((B + 1) * (B + 1) * (B + 1)) as usize; const NONE: u32 = u32::MAX;
#[derive(Default, Clone)] pub struct Mesh { pub pos: Vec<V3>, pub nrm: Vec<V3>, pub idx: Vec<u32> }
#[derive(Default, Clone, Copy, Debug)] pub struct Stats { pub blocks: usize, pub evals: usize, pub tris: usize, pub verts: usize, pub t_find: f64, pub t_eval: f64, pub t_tet: f64, pub t_refine: f64, pub t_simpl: f64, pub tris_final: usize, pub verts_final: usize }
#[inline(always)] fn li(i: i32, j: i32, k: i32) -> usize { (i + B * (j + B * k)) as usize }

struct Tables { tri: Vec<Vec<[u8; 3]>>, quad: Vec<Option<[u8; 4]>> }
/// 頂点番号 0..3=格子点, 4..9=辺 (01,02,03,12,13,23)
const EDG: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
fn tables() -> Tables {
    let c = [v3(0., 0., 0.), v3(1., 0., 0.), v3(0.5, -0.5, -0.5), v3(0.5, 0.5, -0.5)];
    let pos = |id: u8| -> V3 { if id < 4 { c[id as usize] } else { let e = EDG[id as usize - 4]; (c[e.0] + c[e.1]) * 0.5 } };
    let mut t = Tables { tri: vec![vec![]; 81], quad: vec![None; 81] };
    for code in 0..81usize {
        let s: Vec<i32> = (0..4).map(|i| ((code / 3usize.pow(i)) % 3) as i32 - 1).collect();
        let neg: Vec<usize> = (0..4).filter(|&i| s[i] < 0).collect(); let posi: Vec<usize> = (0..4).filter(|&i| s[i] > 0).collect(); let zer: Vec<usize> = (0..4).filter(|&i| s[i] == 0).collect();
        let e = |a: usize, b: usize| -> u8 { 4 + EDG.iter().position(|&q| q == (a.min(b), a.max(b))).unwrap() as u8 };
        let cen = |v: &Vec<usize>| v.iter().fold(sp(0.), |q, &i| q + c[i]) / v.len().max(1) as f32;
        let mut poly: Vec<u8> = vec![]; 
        if neg.len() == 1 && zer.len() == 3 { poly = zer.iter().map(|&z| z as u8).collect() }
        else if !neg.is_empty() && !posi.is_empty() {
            if neg.len() == 2 && posi.len() == 2 { poly = vec![e(neg[0], posi[0]), e(neg[0], posi[1]), e(neg[1], posi[1]), e(neg[1], posi[0])] }
            else { for &a in &neg { for &b in &posi { poly.push(e(a, b)) } } for &z in &zer { poly.push(z as u8) } }
        }
        if poly.len() < 3 { continue }
        // 向き：内側(−)から外側(＋)へ
        let n = (pos(poly[1]) - pos(poly[0])).cross(pos(poly[2]) - pos(poly[0])); let ctr = poly.iter().fold(sp(0.), |q, &i| q + pos(i)) / poly.len() as f32;
        if n.dot(ctr - cen(&neg)) < 0. { poly.reverse() }
        if poly.len() == 4 { t.quad[code] = Some([poly[0], poly[1], poly[2], poly[3]]) } else { t.tri[code].push([poly[0], poly[1], poly[2]]) }
    } t
}
/// 角点から見た 11 方向（辺の持ち主側）: 0..2 軸, 3..10 斜め（中心点へ）。中心点からは 0..2 軸のみ
struct Blk { c: [i32; 3], nb: [u32; 27] }
#[inline(always)] fn split(i: i32) -> (i32, i32) { if i < 0 { (0, i + B) } else if i >= B { (2, i - B) } else { (1, i) } }
#[inline(always)] fn at(nb: &[u32; 27], i: i32, j: i32, k: i32) -> (u32, usize) { let (a, i) = split(i); let (b, j) = split(j); let (c, k) = split(k); (nb[(a + 3 * b + 9 * c) as usize], li(i, j, k)) }

#[cfg(feature = "native")] macro_rules! pmap { ($n:expr, $f:expr) => { (0..$n).into_par_iter().map($f).collect::<Vec<_>>() } }
#[cfg(not(feature = "native"))] macro_rules! pmap { ($n:expr, $f:expr) => { (0..$n).map($f).collect::<Vec<_>>() } }
#[cfg(feature = "native")] pub fn now() -> f64 { use std::time::*; SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs_f64() }
#[cfg(not(feature = "native"))] pub fn now() -> f64 { 0. }

fn find(f: &dyn Field, h: f32, org: V3, c: [i32; 3], lv: u32, lip: f32, out: &mut Vec<[i32; 3]>) {
    let n = B << lv; let s = n as f32 * h; let ctr = org + v3((c[0] * B) as f32 * h + s * 0.5, (c[1] * B) as f32 * h + s * 0.5, (c[2] * B) as f32 * h + s * 0.5);
    let r = s * 0.8661 + 1.6 * h; let d = f.d(ctr); if !(d.abs() <= r * lip) { return }
    if lv == 0 { out.push(c); return }
    let g = f.cull(ctr, r); let q: &dyn Field = match &g { Some(b) => &**b, None => f };
    let m = 1i32 << (lv - 1); for i in 0..8 { find(q, h, org, [c[0] + (i & 1) * m, c[1] + ((i >> 1) & 1) * m, c[2] + ((i >> 2) & 1) * m], lv - 1, lip, out) }
}
/// f の零面を格子間隔 h で取り出す。lip=場の勾配の上限（1を超える変位があるときに大きくする）
pub fn extract(f: &dyn Field, lo: V3, hi: V3, h: f32, lip: f32, st: &mut Stats) -> Mesh {
    let t0 = now();
    let ext = hi - lo; let top: u32 = 3; let bs = (B << top) as f32 * h; let nn = [(ext.x / bs).ceil() as i32, (ext.y / bs).ceil() as i32, (ext.z / bs).ceil() as i32];
    let nt = (nn[0] * nn[1] * nn[2]).max(0) as usize; let m = 1 << top;
    let lists = pmap!(nt, |t: usize| { let t = t as i32; let c = [t % nn[0] * m, t / nn[0] % nn[1] * m, t / nn[0] / nn[1] * m]; let mut o = vec![]; find(f, h, lo, c, top, lip, &mut o); o });
    let cs: Vec<[i32; 3]> = lists.into_iter().flatten().collect();
    let map: HashMap<[i32; 3], u32> = cs.iter().enumerate().map(|(i, c)| (*c, i as u32)).collect();
    let blk: Vec<Blk> = pmap!(cs.len(), |b: usize| { let c = cs[b]; let mut nb = [NONE; 27]; for k in 0..3 { for j in 0..3 { for i in 0..3 { if let Some(&q) = map.get(&[c[0] + i - 1, c[1] + j - 1, c[2] + k - 1]) { nb[(i + 3 * j + 9 * k) as usize] = q } } } } Blk { c, nb } });
    let nb = blk.len(); st.blocks = nb; st.evals = nb * 2 * N3; let t1 = now(); st.t_find = t1 - t0;
    // --- 評価 ---
    let bp = |b: usize| lo + v3((blk[b].c[0] * B) as f32, (blk[b].c[1] * B) as f32, (blk[b].c[2] * B) as f32) * h;
    let val: Vec<Vec<f32>> = pmap!(nb, |b: usize| { let o = bp(b); let g = f.cull(o + sp(B as f32 * 0.5 * h), B as f32 * 0.5 * h * 1.7321 + 0.6 * h); let q: &dyn Field = match &g { Some(x) => &**x, None => f };
        let mut v = vec![0f32; 2 * N3]; for ty in 0..2 { let s = if ty == 1 { 0.5 * h } else { 0. }; for k in 0..B { for j in 0..B { for i in 0..B { let mut d = q.d(o + v3(i as f32 * h + s, j as f32 * h + s, k as f32 * h + s)); if d == 0. { d = 1e-9 } v[ty * N3 + li(i, j, k)] = d } } } } v });
    let t2 = now(); st.t_eval = t2 - t1;
    let get = |b: usize, ty: usize, i: i32, j: i32, k: i32| -> f32 { let (q, l) = at(&blk[b].nb, i, j, k); if q == NONE { f32::NAN } else { val[q as usize][ty * N3 + l] } };
    let far: Vec<bool> = pmap!(nb, |b: usize| val[b].iter().fold(f32::MAX, |m, x| m.min(x.abs())) > 1.7 * h * lip); let cutoff = 3.0 * h * lip;
    // --- 吸着 ---
    const AX: [[i32; 3]; 3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    let snap: Vec<Vec<(u16, V3)>> = pmap!(nb, |b: usize| { let mut out = vec![]; if far[b] { return out } let v = &val[b]; let o = bp(b);
        for ty in 0..2usize { let s = ty as f32 * 0.5; for k in 0..B { for j in 0..B { for i in 0..B { let l = ty * N3 + li(i, j, k); let a = v[l]; if a.abs() > 1.6 * h * lip { continue }
            let mut best = f32::MAX; let mut dir = sp(0.);
            let mut tryit = |u: f32, al: f32, dv: V3, len: f32| { if u.is_nan() || (u < 0.) == (a < 0.) { return } let t = a / (a - u); if t < al && t * len < best { best = t * len; dir = dv * t } };
            for ax in 0..3 { for sg in [-1, 1] { let d = AX[ax]; tryit(get(b, ty, i + d[0] * sg, j + d[1] * sg, k + d[2] * sg), 0.249, v3(d[0] as f32, d[1] as f32, d[2] as f32) * sg as f32, 1.) } }
            for q in 0..8 { let (x, y, z) = (q & 1, (q >> 1) & 1, (q >> 2) & 1); let (oi, oj, ok) = if ty == 0 { (x - 1, y - 1, z - 1) } else { (x, y, z) }; tryit(get(b, 1 - ty, i + oi, j + oj, k + ok), 0.413, v3(x as f32 - 0.5, y as f32 - 0.5, z as f32 - 0.5), 0.866) }
            if best < f32::MAX { out.push((l as u16, o + (v3(i as f32 + s, j as f32 + s, k as f32 + s) + dir) * h)) }
        } } } } out });
    // 吸着後の値：0 を入れる
    let mut val = val; { let vs: Vec<&mut Vec<f32>> = val.iter_mut().collect(); for (v, s) in vs.into_iter().zip(&snap) { for (l, _) in s { v[*l as usize] = 0. } } }
    let get = |b: usize, ty: usize, i: i32, j: i32, k: i32| -> f32 { let (q, l) = at(&blk[b].nb, i, j, k); if q == NONE { f32::NAN } else { val[q as usize][ty * N3 + l] } };
    // --- 辺の交点 ---  key = node(10bit)<<4 | dir
    let cut = |a: f32, b: f32| a != 0. && b != 0. && !b.is_nan() && (a < 0.) != (b < 0.);
    let edges: Vec<Vec<(u16, V3)>> = pmap!(nb, |b: usize| { let mut out = vec![]; if far[b] { return out } let v = &val[b]; let o = bp(b);
        for ty in 0..2usize { let s = ty as f32 * 0.5; for k in 0..B { for j in 0..B { for i in 0..B { let l = ty * N3 + li(i, j, k); let a = v[l]; if a == 0. || a.abs() > cutoff { continue } let p = v3(i as f32 + s, j as f32 + s, k as f32 + s);
            for ax in 0..3 { let d = AX[ax]; let u = get(b, ty, i + d[0], j + d[1], k + d[2]); if cut(a, u) { out.push(((l << 4 | ax) as u16, o + (p + v3(d[0] as f32, d[1] as f32, d[2] as f32) * (a / (a - u))) * h)) } }
            if ty == 0 { for q in 0..8 { let (x, y, z) = (q & 1, (q >> 1) & 1, (q >> 2) & 1); let u = get(b, 1, i + x - 1, j + y - 1, k + z - 1); if cut(a, u) { out.push(((l << 4 | (3 + q as usize)) as u16, o + (p + v3(x as f32 - 0.5, y as f32 - 0.5, z as f32 - 0.5) * (a / (a - u))) * h)) } } }
        } } } } out });
    let mut nbase = vec![0u32; nb]; let mut ebase = vec![0u32; nb]; let mut n = 0u32; for b in 0..nb { nbase[b] = n; n += snap[b].len() as u32; } let nnode = n; for b in 0..nb { ebase[b] = n; n += edges[b].len() as u32; }
    let mut pos = Vec::with_capacity(n as usize); for s in &snap { pos.extend(s.iter().map(|q| q.1)) } for e in &edges { pos.extend(e.iter().map(|q| q.1)) }
    let node_id = |b: usize, ty: usize, i, j, k| -> u32 { let (q, l) = at(&blk[b].nb, i, j, k); let q = q as usize; let key = (ty * N3 + l) as u16; snap[q].binary_search_by_key(&key, |x| x.0).map_or(NONE, |i| nbase[q] + i as u32) };
    let edge_id = |b: usize, mut a: (usize, i32, i32, i32), mut c: (usize, i32, i32, i32)| -> u32 {
        let dir; if a.0 == c.0 { if (c.1 - a.1) + (c.2 - a.2) + (c.3 - a.3) < 0 { std::mem::swap(&mut a, &mut c) } dir = if c.1 != a.1 { 0 } else if c.2 != a.2 { 1 } else { 2 } }
        else { if a.0 == 1 { std::mem::swap(&mut a, &mut c) } dir = 3 + ((c.1 - a.1 + 1) + 2 * (c.2 - a.2 + 1) + 4 * (c.3 - a.3 + 1)) as usize }
        let (q, l) = at(&blk[b].nb, a.1, a.2, a.3); let q = q as usize; let key = ((a.0 * N3 + l) << 4 | dir) as u16; edges[q].binary_search_by_key(&key, |x| x.0).map_or(NONE, |i| ebase[q] + i as u32) };
    let tb = tables(); let pr = &pos;
    let tris: Vec<Vec<[u32; 3]>> = pmap!(nb, |b: usize| { let mut out = vec![]; if far[b] { return out }
        let mut cv = [0f32; M3]; let mut ce = [0f32; M3]; let ix = |i: i32, j: i32, k: i32| (i + (B + 1) * (j + (B + 1) * k)) as usize;
        let (mut mn, mut mx) = (f32::MAX, f32::MIN); for k in 0..=B { for j in 0..=B { for i in 0..=B { let a = get(b, 0, i, j, k); let c = get(b, 1, i, j, k); cv[ix(i, j, k)] = a; ce[ix(i, j, k)] = c; mn = mn.min(a).min(c); mx = mx.max(a).max(c) } } } if mn > 0. || mx < 0. { return out }
        for k in 0..B { for j in 0..B { for i in 0..B { let a0 = ce[ix(i, j, k)]; if a0.is_nan() || a0.abs() > cutoff { continue }
            for ax in 0..3usize { let u = (ax + 1) % 3; let v = (ax + 2) % 3; let c1 = [i + AX[ax][0], j + AX[ax][1], k + AX[ax][2]]; let a1 = ce[ix(c1[0], c1[1], c1[2])]; if a1.is_nan() { continue }
                let qd = |m: usize| -> [i32; 3] { let (du, dv) = [(0, 0), (1, 0), (1, 1), (0, 1)][m & 3]; [c1[0] + AX[u][0] * du + AX[v][0] * dv, c1[1] + AX[u][1] * du + AX[v][1] * dv, c1[2] + AX[u][2] * du + AX[v][2] * dv] };
                let qs = [qd(0), qd(1), qd(2), qd(3)]; let qv = [cv[ix(qs[0][0], qs[0][1], qs[0][2])], cv[ix(qs[1][0], qs[1][1], qs[1][2])], cv[ix(qs[2][0], qs[2][1], qs[2][2])], cv[ix(qs[3][0], qs[3][1], qs[3][2])]];
                for m in 0..4 { let m2 = (m + 1) & 3; let vs = [a0, a1, qv[m], qv[m2]]; if vs[2].is_nan() || vs[3].is_nan() { continue }
                    let sg = |x: f32| -> usize { if x < 0. { 0 } else if x > 0. { 2 } else { 1 } }; let code = sg(vs[0]) + 3 * sg(vs[1]) + 9 * sg(vs[2]) + 27 * sg(vs[3]); if tb.tri[code].is_empty() && tb.quad[code].is_none() { continue }
                    let nd = [(1usize, i, j, k), (1, c1[0], c1[1], c1[2]), (0, qs[m][0], qs[m][1], qs[m][2]), (0, qs[m2][0], qs[m2][1], qs[m2][2])];
                    let id = |q: u8| -> u32 { if q < 4 { let n = nd[q as usize]; node_id(b, n.0, n.1, n.2, n.3) } else { let e = EDG[q as usize - 4]; edge_id(b, nd[e.0], nd[e.1]) } };
                    for t in &tb.tri[code] { out.push([id(t[0]), id(t[1]), id(t[2])]) }
                    if let Some(q) = tb.quad[code] { let w = [id(q[0]), id(q[1]), id(q[2]), id(q[3])]; if w.contains(&NONE) { continue } let p = |i: usize| pr[w[i] as usize]; if (p(0) - p(2)).len2() < (p(1) - p(3)).len2() { out.push([w[0], w[1], w[2]]); out.push([w[0], w[2], w[3]]) } else { out.push([w[0], w[1], w[3]]); out.push([w[1], w[2], w[3]]) } }
                } } } } } out });
    let mut tris: Vec<[u32; 3]> = tris.into_iter().flatten().filter(|t| !t.contains(&NONE)).collect();
    // 両側から出た「厚み0の面」を打ち消す
    let mut cnt: HashMap<[u32; 3], i32> = HashMap::new(); let key = |t: &[u32; 3]| { let mut q = *t; q.sort(); q };
    for t in &tris { if t[0] < nnode && t[1] < nnode && t[2] < nnode { *cnt.entry(key(t)).or_insert(0) += 1 } }
    tris.retain(|t| !(t[0] < nnode && t[1] < nnode && t[2] < nnode) || cnt[&key(t)] == 1);
    // 未使用点を詰める
    let mut remap = vec![NONE; pos.len()]; let mut np = vec![]; let mut idx = Vec::with_capacity(tris.len() * 3);
    for t in &tris { for &v in t { if remap[v as usize] == NONE { remap[v as usize] = np.len() as u32; np.push(pos[v as usize]) } idx.push(remap[v as usize]) } }
    st.t_tet = now() - t2; st.tris = tris.len(); st.verts = np.len();
    Mesh { nrm: vec![sp(0.); np.len()], pos: np, idx }
}
/// 点の並びを小部屋ごとにまとめ、刈り込んだ軽い場で処理する
pub fn par_local<T: Send + Clone + Default, F: Fn(&dyn Field, usize) -> T + Sync>(pts: &[V3], cell: f32, f: &dyn Field, pad: f32, g: F) -> Vec<T> {
    let key = |p: V3| [(p.x / cell).floor() as i32, (p.y / cell).floor() as i32, (p.z / cell).floor() as i32]; let mut m: HashMap<[i32; 3], Vec<u32>> = HashMap::new(); for (i, p) in pts.iter().enumerate() { m.entry(key(*p)).or_default().push(i as u32) }
    let cells: Vec<([i32; 3], Vec<u32>)> = m.into_iter().collect();
    let r: Vec<Vec<T>> = pmap!(cells.len(), |c: usize| { let (k, v) = &cells[c]; let ctr = v3(k[0] as f32 + 0.5, k[1] as f32 + 0.5, k[2] as f32 + 0.5) * cell; let lf = f.cull(ctr, cell * 0.8661 + pad); let q: &dyn Field = match &lf { Some(x) => &**x, None => f }; v.iter().map(|&i| g(q, i as usize)).collect() });
    let mut out = vec![T::default(); pts.len()]; for ((_, v), r) in cells.iter().zip(r) { for (i, x) in v.iter().zip(r) { out[*i as usize] = x } } out
}
#[inline] pub fn grad(f: &dyn Field, p: V3, e: f32) -> V3 { let a = f.d(p + v3(e, -e, -e)); let b = f.d(p + v3(-e, -e, e)); let c = f.d(p + v3(-e, e, -e)); let d = f.d(p + v3(e, e, e)); v3(a - b - c + d, -a - b + c + d, -a + b - c + d) / (4. * e) }
/// 頂点を本当の零面へ押し当て、面に沿ってならす
pub fn refine(m: &mut Mesh, f: &dyn Field, h: f32, smooth: usize, ne: f32, st: &mut Stats) {
    let t0 = now(); let cell = 10. * h;
    let proj = |m: &mut Mesh, it: usize| { let p = &m.pos; let r = par_local(p, cell, f, h, |q, i| { let mut x = p[i]; let e = 0.12 * h; let mut n = sp(0.); for _ in 0..it { let d = q.d(x); let g = grad(q, x, e); let l = g.len2().max(0.05); let s = g * (d / l); let sl = s.len(); x -= if sl > 0.35 * h { s * (0.35 * h / sl) } else { s }; n = g } (x, n) }); for (i, (x, n)) in r.into_iter().enumerate() { m.pos[i] = x; m.nrm[i] = n.norm() } };
    proj(m, 2);
    for _ in 0..smooth {
        let mut s = vec![sp(0.); m.pos.len()]; let mut c = vec![0f32; m.pos.len()];
        for t in m.idx.chunks(3) { for k in 0..3 { let (a, b) = (t[k] as usize, t[(k + 1) % 3] as usize); s[a] += m.pos[b]; c[a] += 1.; } }
        for i in 0..m.pos.len() { if c[i] > 2. { let q = s[i] / c[i] - m.pos[i]; let n = m.nrm[i]; m.pos[i] += (q - n * q.dot(n)) * 0.6 } }
        proj(m, 1);
    }
    let p = &m.pos; m.nrm = par_local(p, cell, f, ne, |q, i| grad(q, p[i], ne).norm());
    st.t_refine = now() - t0;
}
/// 3×3 対称行列の固有分解（ヤコビ法）
fn eig3(mut a: [[f32; 3]; 3]) -> ([f32; 3], [[f32; 3]; 3]) { let mut v = [[1., 0., 0.], [0., 1., 0.], [0., 0., 1.]]; for _ in 0..8 { for (p, q) in [(0, 1), (0, 2), (1, 2)] { if a[p][q].abs() < 1e-9 { continue } let th = (a[q][q] - a[p][p]) / (2. * a[p][q]); let t = th.signum() / (th.abs() + (th * th + 1.).sqrt()); let t = if th == 0. { 1. } else { t }; let c = 1. / (t * t + 1.).sqrt(); let s = t * c; for k in 0..3 { let (x, y) = (a[k][p], a[k][q]); a[k][p] = c * x - s * y; a[k][q] = s * x + c * y } for k in 0..3 { let (x, y) = (a[p][k], a[q][k]); a[p][k] = c * x - s * y; a[q][k] = s * x + c * y } for r in v.iter_mut() { let (x, y) = (r[p], r[q]); r[p] = c * x - s * y; r[q] = s * x + c * y } } } ([a[0][0], a[1][1], a[2][2]], v) }
/// 硬い稜線の復元：隣の頂点と法線が大きく違う頂点を、まわりの接平面の交わる所（2次誤差の最小点）へ寄せる。
/// 格子に斜めの角がギザギザになる、Marching 系の弱点への手当て
pub fn sharpen(m: &mut Mesh, f: &dyn Field, h: f32, ne: f32, st: &mut Stats) {
    let t0 = now(); let n = m.pos.len();
    for pass in 0..2 {
        let mut lo = vec![1f32; n]; for t in m.idx.chunks(3) { for k in 0..3 { let (a, b) = (t[k] as usize, t[(k + 1) % 3] as usize); let d = m.nrm[a].dot(m.nrm[b]); lo[a] = lo[a].min(d); lo[b] = lo[b].min(d) } }
        let fl: Vec<u32> = (0..n as u32).filter(|&i| lo[i as usize] < 0.86).collect(); let mut slot = vec![u32::MAX; n]; for (k, &i) in fl.iter().enumerate() { slot[i as usize] = k as u32 }
        let mut nb: Vec<Vec<u32>> = vec![vec![]; fl.len()]; for t in m.idx.chunks(3) { for k in 0..3 { let s = slot[t[k] as usize]; if s != u32::MAX { let l = &mut nb[s as usize]; for j in [t[(k + 1) % 3], t[(k + 2) % 3]] { if !l.contains(&j) { l.push(j) } } } } }
        let tgt: Vec<(V3, V3)> = fl.iter().zip(&nb).map(|(&i, l)| { let i = i as usize; let mut c = m.pos[i]; let mut nn = m.nrm[i] * 0.4; for &j in l { c += m.pos[j as usize]; nn += m.nrm[j as usize] } c = c / (l.len() + 1) as f32; let mut a = [[0f32; 3]; 3]; let mut b = [0f32; 3]; let mut add = |p: V3, q: V3, w: f32| { let v = [q.x, q.y, q.z]; let d = q.dot(p - c); for r in 0..3 { for s in 0..3 { a[r][s] += w * v[r] * v[s] } b[r] += w * v[r] * d } }; add(m.pos[i], m.nrm[i], 0.4); for &j in l { add(m.pos[j as usize], m.nrm[j as usize], 1.) }
            let (e, v) = eig3(a); let mx = e[0].max(e[1]).max(e[2]); let mut x = c; for k in 0..3 { if e[k] > 0.07 * mx { let q = v3(v[0][k], v[1][k], v[2][k]); x += q * (q.dot(v3(b[0], b[1], b[2])) / e[k]) } }
            // 稜線に沿う向きには動かさない
            let mut g = x - m.pos[i]; for k in 0..3 { if e[k] <= 0.07 * mx { let q = v3(v[0][k], v[1][k], v[2][k]); g -= q * g.dot(q) } } (if g.len() < 1.35 * h { m.pos[i] + g } else { m.pos[i] }, nn.norm()) }).collect();
        let p: Vec<V3> = tgt.iter().map(|t| t.0).collect(); let r = par_local(&p, 10. * h, f, h, |q, i| { let x = p[i]; let d = q.d(x); if d.abs() > 0.45 * h { return (x, false) } let g = grad(q, x, 0.12 * h); (x - g * (d / g.len2().max(0.3)), true) });
        for (k, (x, ok)) in r.into_iter().enumerate() { if ok { let i = fl[k] as usize; m.pos[i] = x; if pass == 1 { m.nrm[i] = tgt[k].1 } } }
        if pass == 0 { let p = &m.pos; let r = par_local(p, 10. * h, f, ne, |q, i| if slot[i] != u32::MAX { grad(q, p[i], ne).norm() } else { m.nrm[i] }); m.nrm = r }
    } st.t_refine += now() - t0;
}
#[cfg(feature = "native")]
/// 誤差 err（長さの単位）以内で三角形を減らす。残る頂点は元の頂点の部分集合なので、必ず零面の上にある
pub fn simplify(m: &mut Mesh, err: f32, nw: f32, target: usize, st: &mut Stats) {
    let t0 = now(); let bytes = unsafe { std::slice::from_raw_parts(m.pos.as_ptr() as *const u8, m.pos.len() * 12) }; let vd = meshopt::VertexDataAdapter::new(bytes, 12, 0).unwrap();
    let at: Vec<f32> = m.nrm.iter().flat_map(|n| [n.x, n.y, n.z]).collect(); let lock = vec![false; m.pos.len()];
    let idx = if err > 0. { meshopt::simplify_with_attributes_and_locks(&m.idx, &vd, &at, &[nw, nw, nw], 12, &lock, target * 3, err, meshopt::SimplifyOptions::ErrorAbsolute, None) } else { m.idx.clone() };
    let idx = meshopt::optimize_vertex_cache(&idx, m.pos.len());
    let mut re = vec![NONE; m.pos.len()]; let mut o = Mesh::default(); for i in idx { let i = i as usize; if re[i] == NONE { re[i] = o.pos.len() as u32; o.pos.push(m.pos[i]); o.nrm.push(m.nrm[i]) } o.idx.push(re[i]) }
    *m = o; st.t_simpl = now() - t0; st.tris_final = m.idx.len() / 3; st.verts_final = m.pos.len();
}
/// 面のつながりの検査：（端の辺, 3枚以上で共有する辺）
pub fn topo(m: &Mesh) -> (usize, usize) { let mut c: HashMap<(u32, u32), i32> = HashMap::new(); for t in m.idx.chunks(3) { for k in 0..3 { let (a, b) = (t[k], t[(k + 1) % 3]); *c.entry((a.min(b), a.max(b))).or_insert(0) += 1 } } (c.values().filter(|&&x| x == 1).count(), c.values().filter(|&&x| x > 2).count()) }
/// 硬い角の両側で法線を分ける。面どうしが折れている頂点だけを調べ、それぞれの面の側へ少し寄った所の「場の傾き」が大きく違えば本物の角とみなして頂点を複製する。
/// 細い管のように丸い所は、少し寄っても傾きがゆっくりしか変わらないので分かれない。戻り値＝足した頂点の写し元
#[cfg(feature = "native")] pub fn crease(m: &mut Mesh, idx: &mut [u32], f: &dyn Field, h: f32) -> Vec<u32> { let n = m.pos.len(); let nt = idx.len() / 3; let fnm: Vec<V3> = (0..nt).map(|t| { let (a, b, c) = (m.pos[idx[3 * t] as usize], m.pos[idx[3 * t + 1] as usize], m.pos[idx[3 * t + 2] as usize]); let g = (b - a).cross(c - a); let l = g.len(); if l > 1e-14 { g / l } else { sp(0.) } }).collect();
    let mut st = vec![0u32; n + 1]; for &i in idx.iter() { st[i as usize + 1] += 1 } for i in 0..n { st[i + 1] += st[i] } let mut at = st.clone(); let mut inc = vec![0u32; idx.len()]; for (c, &i) in idx.iter().enumerate() { inc[at[i as usize] as usize] = c as u32; at[i as usize] += 1 }
    let ix = &*idx; let (pos, nrm) = (&m.pos, &m.nrm); let r: Vec<(usize, Vec<(V3, Vec<u32>)>)> = (0..n).into_par_iter().filter_map(|i| { let cs = &inc[st[i] as usize..st[i + 1] as usize]; if cs.len() < 2 { return None } let sp_ = cs.iter().any(|&a| { let x = fnm[a as usize / 3]; x.len2() > 0.5 && x.dot(nrm[i]) < 0.90 }); if !sp_ { return None }
        let g: Vec<V3> = cs.iter().map(|&c| { let t = c as usize / 3 * 3; let q = (pos[ix[t] as usize] + pos[ix[t + 1] as usize] + pos[ix[t + 2] as usize]) * (1. / 3.) - pos[i]; let l = q.len(); if l < 1e-9 { return nrm[i] } let v = grad(f, pos[i] + q * ((0.35 * h).min(0.6 * l) / l), 0.10 * h); if v.len2() > 1e-6 { v.norm() } else { nrm[i] } }).collect();
        let k = cs.len(); let mut u: Vec<usize> = (0..k).collect(); fn root(u: &mut [usize], mut i: usize) -> usize { while u[i] != i { u[i] = u[u[i]]; i = u[i] } i } for a in 0..k { for b in a + 1..k { if g[a].dot(g[b]) < 0.76 { continue } let (ta, tb) = (cs[a] as usize / 3 * 3, cs[b] as usize / 3 * 3); let adj = (0..3).any(|x| ix[ta + x] != i as u32 && (0..3).any(|y| ix[tb + y] == ix[ta + x])); if adj { let (x, y) = (root(&mut u, a), root(&mut u, b)); u[x] = y } } }
        let mut o: Vec<(usize, V3, Vec<u32>)> = vec![]; for a in 0..k { let q = root(&mut u, a); let t = cs[a] as usize / 3; let w = g[a] * if fnm[t].len2() > 0.5 { 1. } else { 0.05 }; if let Some(e) = o.iter_mut().find(|e| e.0 == q) { e.1 += w; e.2.push(cs[a]) } else { o.push((q, w, vec![cs[a]])) } } if o.len() < 2 { return None } Some((i, o.into_iter().map(|(_, v, c)| (if v.len2() > 1e-6 { v.norm() } else { nrm[i] }, c)).collect())) }).collect();
    let mut src = vec![]; for (i, cl) in r { for (k, (v, cs)) in cl.into_iter().enumerate() { if k == 0 { m.nrm[i] = v } else { let j = m.pos.len() as u32; m.pos.push(m.pos[i]); m.nrm.push(v); src.push(i as u32); for c in cs { idx[c as usize] = j } } } } src }
