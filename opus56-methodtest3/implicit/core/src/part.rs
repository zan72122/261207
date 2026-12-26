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
pub struct Part { pub name: String, pub group: &'static str, pub f: Arc<dyn Field>, pub attr: AttrFn, pub lo: V3, pub hi: V3, pub h: f32, pub lip: f32, pub ne: f32, pub smooth: usize, pub err: f32, pub nw: f32, pub cw: f32, pub xf: Xf, pub rig: u8, pub inst: Vec<Xf>, pub sharp: bool }
impl Part {
    pub fn new(group: &'static str, name: &str, f: Arc<dyn Field>, lo: V3, hi: V3, h: f32, attr: AttrFn) -> Part { Part { name: name.into(), group, f, attr, lo, hi, h, lip: 1.3, ne: h * 0.5, smooth: 2, err: h * 0.12, nw: 0.25, cw: 0.5, xf: Xf::I, rig: 0, inst: vec![], sharp: false } }
    pub fn sharp(mut self) -> Self { self.sharp = true; self } pub fn lip(mut self, l: f32) -> Self { self.lip = l; self } pub fn ne(mut self, l: f32) -> Self { self.ne = l; self } pub fn err(mut self, l: f32) -> Self { self.err = l; self } pub fn xf(mut self, x: Xf) -> Self { self.xf = x; self } pub fn rig(mut self, r: u8) -> Self { self.rig = r; self } pub fn weights(mut self, n: f32, c: f32) -> Self { self.nw = n; self.cw = c; self } pub fn smooth(mut self, n: usize) -> Self { self.smooth = n; self } pub fn inst(mut self, v: Vec<Xf>) -> Self { self.inst = v; self }
}
/// 抽出し終えた部品（ワールド座標）
pub struct Baked { pub name: String, pub group: &'static str, pub rig: u8, pub m: Mesh, pub at: Vec<Attr>, pub st: Stats, pub h_world: f32, pub inst: Vec<Xf> }
pub fn bake_part(p: &Part, q: f32, eq: f32) -> Baked {
    let h = p.h / q; let mut st = Stats::default(); let mut m = extract(&*p.f, p.lo, p.hi, h, p.lip, &mut st);
    refine(&mut m, &*p.f, h, p.smooth, p.ne, &mut st); if p.sharp { sharpen(&mut m, &*p.f, h, p.ne, &mut st) }
    use rayon::prelude::*;
    let at0: Vec<Attr> = (0..m.pos.len()).into_par_iter().map(|i| (p.attr)(m.pos[i], m.nrm[i])).collect();
    // 法線と色のずれも誤差に数えて間引く
    let t0 = now();
    let idx = if p.err > 0. { let bytes = unsafe { std::slice::from_raw_parts(m.pos.as_ptr() as *const u8, m.pos.len() * 12) }; let vd = meshopt::VertexDataAdapter::new(bytes, 12, 0).unwrap();
        let av: Vec<f32> = m.nrm.iter().zip(&at0).flat_map(|(n, a)| { let c = to_oklab(a.col); [n.x, n.y, n.z, c.x, c.y, c.z, a.w0, match a.det { 9 => 0.45, 11 => 0.3, 2 => 0.2, _ => 0. } + 0.2 * a.metal] }).collect(); let (nw, cw) = (p.nw, p.cw); // 無次元：重み 1 なら「属性の差 1 が距離 d に広がる」ことを d の位置ずれと同じに数える
        meshopt::simplify_with_attributes_and_locks(&m.idx, &vd, &av, &[nw, nw, nw, cw, cw, cw, cw, cw], 32, &vec![false; m.pos.len()], 0, p.err * eq, meshopt::SimplifyOptions::ErrorAbsolute, None) } else { m.idx.clone() };
    let idx = if idx.is_empty() { idx } else { meshopt::optimize_vertex_cache(&idx, m.pos.len()) };
    let mut re = vec![u32::MAX; m.pos.len()]; let mut o = Mesh::default(); let mut at = vec![]; for i in idx { let i = i as usize; if re[i] == u32::MAX { re[i] = o.pos.len() as u32; o.pos.push(p.xf.p(m.pos[i])); o.nrm.push(p.xf.dir(m.nrm[i])); let mut a = at0[i]; a.tan = p.xf.dir(a.tan); at.push(a) } o.idx.push(re[i]) }
    st.t_simpl = now() - t0; st.tris_final = o.idx.len() / 3; st.verts_final = o.pos.len();
    Baked { name: p.name.clone(), group: p.group, rig: p.rig, m: o, at, st, h_world: h * p.xf.s, inst: p.inst.clone() }
}
