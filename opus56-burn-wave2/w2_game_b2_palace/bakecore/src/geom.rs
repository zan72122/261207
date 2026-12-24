// 形の実体：網（三角形）・糸（丸断面の線）・粒（球）。画像テクスチャの概念は存在しない。
use crate::bvh::*;
use crate::vec::*;
use rayon::prelude::*;
use std::io::Read;

pub enum Kind { Mesh, Curve, Sphere }
pub struct Geom {
    pub kind: Kind,
    pub p: Vec<V3>, pub n: Vec<V3>, pub c: Vec<V3>, pub a: Vec<[f32; 4]>, pub t: Vec<V3>, pub idx: Vec<[u32; 3]>, // 網
    pub cp: Vec<[f32; 4]>, pub seg: Vec<(u32, u32)>, pub sa: Vec<[f32; 4]>, pub cc: Vec<V3>, // 糸：点列、節(点番号, 糸番号)、糸ごとの属性、点ごとの色
    pub ms: Vec<u8>, // 三角形ごとの物質の番号（空なら一種類）
    pub tree: Tree, pub tri: Vec<TriB>, pub cur: Vec<CurB>, pub sph: Vec<SphB>,
}
fn rd<T: Copy>(b: &[u8], o: &mut usize, n: usize) -> Vec<T> {
    let s = std::mem::size_of::<T>(); let mut v: Vec<T> = Vec::with_capacity(n);
    assert!(*o + n * s <= b.len(), "file too short");
    unsafe { std::ptr::copy_nonoverlapping(b.as_ptr().add(*o), v.as_mut_ptr() as *mut u8, n * s); v.set_len(n); }
    *o += n * s; v
}
impl Geom {
    /// ヘッダ: "TSMG", kind, n1, n2, n3, flags （全てu32）
    pub fn load(path: &str) -> Geom {
        let mut f = std::fs::File::open(path).unwrap_or_else(|e| panic!("{path}: {e}")); let mut b = Vec::new(); f.read_to_end(&mut b).unwrap();
        let mut o = 0; let h: Vec<u32> = rd(&b, &mut o, 6); assert_eq!(h[0], 0x474d5354, "{path}: magic");
        let (n1, n2, n3, fl) = (h[2] as usize, h[3] as usize, h[4] as usize, h[5]);
        let mut g = Geom { kind: Kind::Mesh, p: vec![], n: vec![], c: vec![], a: vec![], t: vec![], idx: vec![], cp: vec![], seg: vec![], sa: vec![], cc: vec![], ms: vec![], tree: Tree { nodes: vec![], leaves: vec![], lo: ZERO, hi: ZERO }, tri: vec![], cur: vec![], sph: vec![] };
        match h[1] {
            0 => { g.p = rd(&b, &mut o, n1); g.n = rd(&b, &mut o, n1); if fl & 1 != 0 { g.c = rd(&b, &mut o, n1); } if fl & 2 != 0 { g.a = rd(&b, &mut o, n1); } if fl & 4 != 0 { g.t = rd(&b, &mut o, n1); } g.idx = rd(&b, &mut o, n2); if fl & 8 != 0 { g.ms = rd(&b, &mut o, n2); } }
            1 => { g.kind = Kind::Curve; g.cp = rd(&b, &mut o, n1); let off: Vec<u32> = rd(&b, &mut o, n2 + 1); g.sa = rd(&b, &mut o, n2); if fl & 1 != 0 { g.cc = rd(&b, &mut o, n1); }
                for s in 0..n2 { for i in off[s]..off[s+1].saturating_sub(1).max(off[s]) { g.seg.push((i, s as u32)); } } }
            2 => { g.kind = Kind::Sphere; g.cp = rd(&b, &mut o, n1); g.sa = rd(&b, &mut o, n1); if fl & 1 != 0 { g.cc = rd(&b, &mut o, n1); } }
            _ => panic!("kind"),
        }
        let _ = n3; drop(b); g.build(); g
    }
    fn build(&mut self) {
        match self.kind {
            Kind::Mesh => {
                let p = &self.p;
                let refs: Vec<Ref> = self.idx.par_iter().enumerate().map(|(i, t)| { let (a, b, c) = (p[t[0] as usize], p[t[1] as usize], p[t[2] as usize]); let l = a.min(b).min(c); let h = a.max(b).max(c); Ref { lo: [l.x, l.y, l.z], hi: [h.x, h.y, h.z], id: i as u32, _p: 0 } }).collect();
                self.tree = build(refs); let idx = &self.idx;
                self.tri = self.tree.leaves.par_iter().map(|l| { let mut b = TriB { d: [[f32::NAN; 8]; 9], id: *l };
                    for (j, &i) in l.iter().enumerate() { if i == EMPTY { continue; } let t = idx[i as usize]; let a = p[t[0] as usize]; let e1 = p[t[1] as usize] - a; let e2 = p[t[2] as usize] - a;
                        for k in 0..3 { b.d[k][j] = a.get(k); b.d[k+3][j] = e1.get(k); b.d[k+6][j] = e2.get(k); } } b }).collect();
            }
            Kind::Curve => {
                let cp = &self.cp;
                let refs: Vec<Ref> = self.seg.par_iter().enumerate().map(|(i, s)| { let a = cp[s.0 as usize]; let b = cp[s.0 as usize + 1]; let mut lo = [0.0; 3]; let mut hi = [0.0; 3]; for k in 0..3 { lo[k] = (a[k]-a[3]).min(b[k]-b[3]); hi[k] = (a[k]+a[3]).max(b[k]+b[3]); } Ref { lo, hi, id: i as u32, _p: 0 } }).collect();
                self.tree = build(refs); let seg = &self.seg;
                self.cur = self.tree.leaves.par_iter().map(|l| { let mut b = CurB { d: [[f32::NAN; 8]; 8], id: *l };
                    for (j, &i) in l.iter().enumerate() { if i == EMPTY { continue; } let s = seg[i as usize].0 as usize; let (a, c) = (cp[s], cp[s+1]); for k in 0..3 { b.d[k][j] = a[k]; b.d[k+4][j] = c[k]-a[k]; } b.d[3][j] = a[3]; b.d[7][j] = c[3]; } b }).collect();
            }
            Kind::Sphere => {
                let cp = &self.cp;
                let refs: Vec<Ref> = cp.par_iter().enumerate().map(|(i, a)| Ref { lo: [a[0]-a[3], a[1]-a[3], a[2]-a[3]], hi: [a[0]+a[3], a[1]+a[3], a[2]+a[3]], id: i as u32, _p: 0 }).collect();
                self.tree = build(refs);
                self.sph = self.tree.leaves.par_iter().map(|l| { let mut b = SphB { d: [[f32::NAN; 8]; 4], id: *l }; for (j, &i) in l.iter().enumerate() { if i == EMPTY { continue; } for k in 0..4 { b.d[k][j] = cp[i as usize][k]; } } b }).collect();
            }
        }
        self.tree.leaves = vec![];
    }
    #[inline(always)]
    pub fn isect<const ANY: bool>(&self, r: &RayP, tmin: f32, h: &mut Loc) -> bool {
        match self.kind {
            Kind::Mesh => walk::<ANY, _>(&self.tree.nodes, r, tmin, h, |l, h| unsafe { self.tri.get_unchecked(l as usize) }.hit(r, tmin, h)),
            Kind::Curve => walk::<ANY, _>(&self.tree.nodes, r, tmin, h, |l, h| unsafe { self.cur.get_unchecked(l as usize) }.hit(r, tmin, h)),
            Kind::Sphere => walk::<ANY, _>(&self.tree.nodes, r, tmin, h, |l, h| unsafe { self.sph.get_unchecked(l as usize) }.hit(r, tmin, h)),
        }
    }
}

pub struct Inst { pub g: u32, pub m: u32, pub mt: u32, pub fwd: M34, pub inv: M34, pub ident: bool, pub tint: V3, pub scale: f32, pub seed: f32 }
#[derive(Clone, Copy)]
pub struct Hit { pub t: f32, pub inst: u32, pub id: u32, pub u: f32, pub v: f32 }

/// 陰影計算に渡す面の情報
#[derive(Clone, Copy)]
pub struct Surf { pub p: V3, pub ng: V3, pub ns: V3, pub tg: V3, pub col: V3, pub aux: [f32; 4], pub m: u32, pub inst: u32, pub front: bool, pub h: f32, pub curve: bool, pub lp: V3, pub eps: f32, pub seed: f32, pub tp: V3, pub tm: V3 }

pub struct Scene { pub geoms: Vec<Geom>, pub insts: Vec<Inst>, pub tlas: Tree, pub slots: Vec<u32> }
impl Scene {
    pub fn new(geoms: Vec<Geom>, insts: Vec<Inst>, slots: Vec<u32>) -> Scene {
        let refs: Vec<Ref> = insts.par_iter().enumerate().map(|(i, x)| { let g = &geoms[x.g as usize]; let (a, b) = (g.tree.lo, g.tree.hi); let mut lo = v3(1e30, 1e30, 1e30); let mut hi = -lo;
            for k in 0..8 { let q = x.fwd.pt(v3(if k & 1 == 0 { a.x } else { b.x }, if k & 2 == 0 { a.y } else { b.y }, if k & 4 == 0 { a.z } else { b.z })); lo = lo.min(q); hi = hi.max(q); }
            Ref { lo: [lo.x, lo.y, lo.z], hi: [hi.x, hi.y, hi.z], id: i as u32, _p: 0 } }).collect();
        let tlas = build(refs); Scene { geoms, insts, tlas, slots }
    }
    #[inline(always)]
    fn one<const ANY: bool>(&self, i: u32, r: &RayP, tmin: f32, best: &mut Hit) -> bool {
        let x = unsafe { self.insts.get_unchecked(i as usize) }; let g = &self.geoms[x.g as usize];
        let mut l = Loc { t: best.t, id: EMPTY, u: 0.0, v: 0.0 };
        if x.ident { if !g.isect::<ANY>(r, tmin, &mut l) { return false; } }
        else { let d = x.inv.dir(r.d); let k = d.len(); let rr = RayP::new(x.inv.pt(r.o), d * (1.0 / k)); l.t = best.t * k; if !g.isect::<ANY>(&rr, tmin * k, &mut l) { return false; } l.t /= k; }
        *best = Hit { t: l.t, inst: i, id: l.id, u: l.u, v: l.v }; true
    }
    pub fn hit(&self, o: V3, d: V3, tmin: f32, tmax: f32) -> Option<Hit> {
        let r = RayP::new(o, d); let mut b = Hit { t: tmax, inst: EMPTY, id: 0, u: 0.0, v: 0.0 };
        let mut l = Loc { t: tmax, id: 0, u: 0.0, v: 0.0 };
        walk::<false, _>(&self.tlas.nodes, &r, tmin, &mut l, |lf, h| { let mut any = false; for &i in &self.tlas.leaves[lf as usize] { if i == EMPTY { break; } if self.one::<false>(i, &r, tmin, &mut b) { h.t = b.t; any = true; } } any });
        if b.inst == EMPTY { None } else { Some(b) }
    }
    /// 影：最初に当たった不透明物で打ち切る。skip(m) が真の材質は素通りする（角膜・涙）。
    pub fn occluded<F: Fn(u32) -> bool>(&self, o: V3, d: V3, tmin: f32, tmax: f32, skip: F) -> bool {
        let r = RayP::new(o, d); let mut l = Loc { t: tmax, id: 0, u: 0.0, v: 0.0 };
        walk::<true, _>(&self.tlas.nodes, &r, tmin, &mut l, |lf, h| { for &i in &self.tlas.leaves[lf as usize] { if i == EMPTY { break; } if skip(self.insts[i as usize].m) { continue; } let mut b = Hit { t: h.t, inst: EMPTY, id: 0, u: 0.0, v: 0.0 }; if self.one::<true>(i, &r, tmin, &mut b) { return true; } } false })
    }
    pub fn hit_inst(&self, i: u32, o: V3, d: V3, tmin: f32, tmax: f32) -> Option<Hit> {
        let r = RayP::new(o, d); let mut b = Hit { t: tmax, inst: EMPTY, id: 0, u: 0.0, v: 0.0 };
        if self.one::<false>(i, &r, tmin, &mut b) { Some(b) } else { None }
    }
    pub fn surf(&self, o: V3, d: V3, h: &Hit) -> Surf {
        let x = &self.insts[h.inst as usize]; let g = &self.geoms[x.g as usize]; let id = h.id as usize;
        let mut s = Surf { p: ZERO, ng: ZERO, ns: ZERO, tg: ZERO, col: ONE, aux: [0.0; 4], m: x.m, inst: h.inst, front: true, h: 0.0, curve: false, lp: ZERO, eps: 0.0, seed: 0.0, tp: ZERO, tm: ZERO };
        match g.kind {
            Kind::Mesh => {
                if !g.ms.is_empty() && x.mt != u32::MAX { s.m = self.slots[x.mt as usize + g.ms[id] as usize]; }
                let t = g.idx[id]; let [i, j, k] = t.map(|a| a as usize); let w = 1.0 - h.u - h.v; let mix = |a: V3, b: V3, c: V3| a * w + b * h.u + c * h.v;
                s.lp = mix(g.p[i], g.p[j], g.p[k]);
                let ng = (g.p[j] - g.p[i]).cross(g.p[k] - g.p[i]); let mut ns = mix(g.n[i], g.n[j], g.n[k]); if ns.len2() < 1e-12 { ns = ng; }
                if !g.c.is_empty() { s.col = mix(g.c[i], g.c[j], g.c[k]); }
                if !g.a.is_empty() { for q in 0..4 { s.aux[q] = g.a[i][q] * w + g.a[j][q] * h.u + g.a[k][q] * h.v; } }
                if !g.t.is_empty() { s.tg = mix(g.t[i], g.t[j], g.t[k]); }
                if x.ident { s.p = s.lp; s.ng = ng.norm(); s.ns = ns.norm(); } else { s.p = x.fwd.pt(s.lp); s.ng = x.inv.tdir(ng).norm(); s.ns = x.inv.tdir(ns).norm(); s.tg = x.fwd.dir(s.tg); }
                if s.ng.dot(s.ns) < 0.0 { s.ns = -s.ns; }
                // 影の始点を、頂点の法線が作るなめらかな面の上へ移す量（粗い網の隣の面が落とす、のこぎり状の影を防ぐ）。tp=ng の側、tm=裏の側
                let (mut a, mut b) = (ZERO, ZERO); for (q, bw) in [(i, w), (j, h.u), (k, h.v)] { let l = g.n[q].len(); if l < 1e-9 { continue; } let n = g.n[q] * (if g.n[q].dot(ng) < 0.0 { -1.0 } else { 1.0 } / l); let c = (s.lp - g.p[q]).dot(n); if c < 0.0 { a = a - n * (c * bw); } else { b = b - n * (c * bw); } }
                let cap = 0.2 * ng.len().sqrt(); let lim = |v: V3| { let l = v.len(); if l > cap { v * (cap / l) } else { v } }; let (a, b) = (lim(a), lim(b)); if x.ident { s.tp = a; s.tm = b; } else { s.tp = x.fwd.dir(a); s.tm = x.fwd.dir(b); }
            }
            Kind::Curve => {
                let (q, st) = g.seg[id]; let (a, b) = (g.cp[q as usize], g.cp[q as usize + 1]);
                let pa = v3(a[0], a[1], a[2]); let pb = v3(b[0], b[1], b[2]); let r = a[3] + (b[3] - a[3]) * h.u;
                let mut ax = (pb - pa).norm();
                // 節の間で接線を滑らかに
                if h.u < 0.5 { if q > 0 && id > 0 && g.seg[id - 1].1 == st { let c = g.cp[q as usize - 1]; let e = (pa - v3(c[0], c[1], c[2])).norm(); ax = (e.lerp(ax, h.u + 0.5)).norm(); } }
                else if id + 1 < g.seg.len() && g.seg[id + 1].1 == st { let c = g.cp[q as usize + 2]; let e = (v3(c[0], c[1], c[2]) - pb).norm(); ax = (ax.lerp(e, h.u - 0.5)).norm(); }
                s.lp = pa.lerp(pb, h.u); s.aux = g.sa[st as usize];
                if !g.cc.is_empty() { s.col = g.cc[q as usize].lerp(g.cc[q as usize + 1], h.u); }
                s.p = o + d * h.t; s.tg = if x.ident { ax } else { x.fwd.dir(ax).norm() };
                let side = d.cross(s.tg).norm(); let back = s.tg.cross(side).norm(); let back = if back.dot(d) > 0.0 { -back } else { back };
                let hh = h.v.clamp(-0.9999, 0.9999); s.ns = (side * hh + back * (1.0 - hh * hh).sqrt()).norm(); s.ng = s.ns; s.h = hh; s.curve = true; s.eps = r * x.scale;
            }
            Kind::Sphere => {
                let c = g.cp[id]; s.p = o + d * h.t; let ct = v3(c[0], c[1], c[2]); let cw = if x.ident { ct } else { x.fwd.pt(ct) };
                s.ng = (s.p - cw).norm(); s.ns = s.ng; s.p = cw + s.ng * (c[3] * x.scale); s.lp = ct; s.aux = g.sa[id]; if !g.cc.is_empty() { s.col = g.cc[id]; }
            }
        }
        s.col = s.col * x.tint; s.seed = x.seed;
        s.front = s.ng.dot(d) < 0.0;
        s
    }
}
