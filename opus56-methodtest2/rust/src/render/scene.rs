//! 場面：形状(BLAS) → 配置(TLAS) → 材質・灯り。
use super::bsdf::*;
use crate::bvh::*;
use crate::color::*;
use crate::math::*;
use crate::mesh::*;
use crate::simd::*;

// 添字の取り違えを型で防ぐ
#[derive(Copy, Clone, Debug, PartialEq, Eq, Hash)]
pub struct GeomId(pub u32);
#[derive(Copy, Clone, Debug, PartialEq, Eq, Hash)]
pub struct MatId(pub u32);
#[derive(Copy, Clone, Debug, PartialEq, Eq, Hash)]
pub struct MedId(pub u32);
#[derive(Copy, Clone, Debug, PartialEq, Eq, Hash)]
pub struct LightId(pub u32);

#[repr(C, align(32))]
struct Tri8 {
    p0: [A8; 3],
    e1: [A8; 3],
    e2: [A8; 3],
    id: [u32; 8],
}
#[repr(C, align(32))]
struct Seg8 {
    p0: [A8; 3],
    d: [A8; 3],
    r0: A8,
    dr: A8,
    id: [u32; 8],
}
struct TriSink<'a>(&'a TriMesh, Vec<Tri8>);
impl LeafSink for TriSink<'_> {
    fn push(&mut self, ps: &[u32]) -> u32 {
        let z = A8::ZERO;
        let mut b = Tri8 { p0: [z; 3], e1: [z; 3], e2: [z; 3], id: [u32::MAX; 8] };
        for (i, &p) in ps.iter().enumerate() {
            let t = self.0.tri[p as usize].map(|k| self.0.v[k as usize]);
            let (e1, e2) = (t[1] - t[0], t[2] - t[0]);
            for a in 0..3 {
                b.p0[a].0[i] = t[0][a];
                b.e1[a].0[i] = e1[a];
                b.e2[a].0[i] = e2[a];
            }
            b.id[i] = p;
        }
        self.1.push(b);
        self.1.len() as u32 - 1
    }
}
struct SegSink<'a>(&'a Curves, Vec<Seg8>);
impl LeafSink for SegSink<'_> {
    fn push(&mut self, ps: &[u32]) -> u32 {
        let z = A8::ZERO;
        let mut b = Seg8 { p0: [z; 3], d: [z; 3], r0: A8([-1.0; 8]), dr: z, id: [u32::MAX; 8] };
        for (i, &p) in ps.iter().enumerate() {
            let (c0, c1) = (self.0.cp[p as usize], self.0.cp[p as usize + 1]);
            for a in 0..3 {
                b.p0[a].0[i] = c0[a];
                b.d[a].0[i] = c1[a] - c0[a];
            }
            b.r0.0[i] = c0[3];
            b.dr.0[i] = c1[3] - c0[3];
            b.id[i] = p;
        }
        self.1.push(b);
        self.1.len() as u32 - 1
    }
}
struct IdSink(Vec<u32>);
impl LeafSink for IdSink {
    fn push(&mut self, ps: &[u32]) -> u32 {
        assert_eq!(ps.len(), 1);
        self.0.push(ps[0]);
        self.0.len() as u32 - 1
    }
}

pub enum Geom {
    Tri { m: TriMesh, bvh: Bvh8, leaf: Leaves<Tri8Pub> },
    Hair { c: Curves, bvh: Bvh8, leaf: Leaves<Seg8Pub> },
}
/// 葉ブロック列（中身は非公開）
pub struct Leaves<T>(T);
pub struct Tri8Pub(Vec<Tri8>);
pub struct Seg8Pub(Vec<Seg8>);

#[derive(Copy, Clone, Debug)]
pub struct RawHit {
    pub t: f32,
    pub inst: u32,
    pub prim: u32,
    pub u: f32,
    pub v: f32,
}
impl RawHit {
    const MISS: RawHit = RawHit { t: f32::INFINITY, inst: u32::MAX, prim: u32::MAX, u: 0.0, v: 0.0 };
    pub fn ok(&self) -> bool {
        self.inst != u32::MAX
    }
}

impl Geom {
    pub fn mesh(m: TriMesh) -> Geom {
        assert!(!m.tri.is_empty(), "空メッシュ");
        assert_eq!(m.n.len(), m.v.len(), "法線が未計算");
        let boxes: Vec<Aabb> = m
            .tri
            .iter()
            .map(|t| {
                let mut b = Aabb::EMPTY;
                t.iter().for_each(|&i| b.add(m.v[i as usize]));
                b
            })
            .collect();
        let mut s = TriSink(&m, vec![]);
        let bvh = Bvh8::build(&boxes, 8, &mut s);
        let leaf = Leaves(Tri8Pub(s.1));
        Geom::Tri { m, bvh, leaf }
    }
    pub fn curves(c: Curves) -> Geom {
        let mut segs = vec![];
        for i in 0..c.strands() {
            for k in c.start[i]..c.start[i + 1] - 1 {
                segs.push(k);
            }
        }
        // 制御点番号をそのまま原始図形番号にするため、間引かれた末尾は空箱にしない工夫：番号表を介す
        struct Map<'a>(SegSink<'a>, Vec<u32>);
        impl LeafSink for Map<'_> {
            fn push(&mut self, ps: &[u32]) -> u32 {
                let q: Vec<u32> = ps.iter().map(|&i| self.1[i as usize]).collect();
                self.0.push(&q)
            }
        }
        let boxes: Vec<Aabb> = segs
            .iter()
            .map(|&k| {
                let (a, b) = (c.cp[k as usize], c.cp[k as usize + 1]);
                let (pa, pb) = (v3(a[0], a[1], a[2]), v3(b[0], b[1], b[2]));
                let (ra, rb) = (V3::splat(a[3]), V3::splat(b[3]));
                Aabb { lo: (pa - ra).min(pb - rb), hi: (pa + ra).max(pb + rb) }
            })
            .collect();
        let mut s = Map(SegSink(&c, vec![]), segs);
        let bvh = Bvh8::build(&boxes, 8, &mut s);
        let leaf = Leaves(Seg8Pub(s.0.1));
        Geom::Hair { c, bvh, leaf }
    }
    pub fn bounds(&self) -> Aabb {
        match self {
            Geom::Tri { bvh, .. } | Geom::Hair { bvh, .. } => bvh.bounds,
        }
    }
    pub fn prims(&self) -> usize {
        match self {
            Geom::Tri { m, .. } => m.tri.len(),
            Geom::Hair { c, .. } => c.cp.len() - c.strands(),
        }
    }
    #[inline(always)]
    fn isect(&self, r: &Ray, inst: u32, best: &mut RawHit) {
        let mut ray = *r;
        ray.tmax = best.t.min(r.tmax);
        match self {
            Geom::Tri { bvh, leaf, .. } => {
                let (o, d) = (V8::splat(ray.o), V8::splat(ray.d));
                bvh.walk(&ray, |b, tm| {
                    let b = &leaf.0.0[b as usize];
                    let (m, t, u, v, _) = tri8(b, o, d, ray.tmin, tm);
                    let mut m = m;
                    if m == 0 {
                        return tm;
                    }
                    let (t, u, v) = (t.arr(), u.arr(), v.arr());
                    let mut tm = tm;
                    while m != 0 {
                        let i = m.trailing_zeros() as usize;
                        m &= m - 1;
                        if t[i] < tm {
                            tm = t[i];
                            *best = RawHit { t: tm, inst, prim: b.id[i], u: u[i], v: v[i] };
                        }
                    }
                    tm
                })
            }
            Geom::Hair { bvh, leaf, .. } => {
                let (o, d) = (V8::splat(ray.o), V8::splat(ray.d));
                bvh.walk(&ray, |b, tm| {
                    let b = &leaf.0.0[b as usize];
                    let (m, t, s, h) = seg8(b, o, d, ray.tmin, tm);
                    let mut m = m;
                    if m == 0 {
                        return tm;
                    }
                    let (t, s, h) = (t.arr(), s.arr(), h.arr());
                    let mut tm = tm;
                    while m != 0 {
                        let i = m.trailing_zeros() as usize;
                        m &= m - 1;
                        if t[i] < tm {
                            tm = t[i];
                            *best = RawHit { t: tm, inst, prim: b.id[i], u: s[i], v: h[i] };
                        }
                    }
                    tm
                })
            }
        }
    }
    /// 交差をすべて列挙する（順不同）。`f` が false で打ち切り。
    #[inline(always)]
    fn each(&self, ray: &Ray, inst: u32, f: &mut impl FnMut(RawHit, bool) -> bool) -> bool {
        let mut go = true;
        let (o, d) = (V8::splat(ray.o), V8::splat(ray.d));
        match self {
            Geom::Tri { bvh, leaf, .. } => bvh.walk(ray, |b, tm| {
                let b = &leaf.0.0[b as usize];
                let (mut m, t, u, v, det) = tri8(b, o, d, ray.tmin, tm);
                if m == 0 {
                    return tm;
                }
                let (t, u, v, det) = (t.arr(), u.arr(), v.arr(), det.arr());
                while m != 0 {
                    let i = m.trailing_zeros() as usize;
                    m &= m - 1;
                    if !f(RawHit { t: t[i], inst, prim: b.id[i], u: u[i], v: v[i] }, det[i] > 0.0) {
                        go = false;
                        return -1.0;
                    }
                }
                tm
            }),
            Geom::Hair { bvh, leaf, .. } => bvh.walk(ray, |b, tm| {
                let b = &leaf.0.0[b as usize];
                let (mut m, t, u, v) = seg8(b, o, d, ray.tmin, tm);
                if m == 0 {
                    return tm;
                }
                let (t, u, v) = (t.arr(), u.arr(), v.arr());
                while m != 0 {
                    let i = m.trailing_zeros() as usize;
                    m &= m - 1;
                    if !f(RawHit { t: t[i], inst, prim: b.id[i], u: u[i], v: v[i] }, true) {
                        go = false;
                        return -1.0;
                    }
                }
                tm
            }),
        }
        go
    }
}
/// Möller–Trumbore 8並列。det>0 が表
#[inline(always)]
fn tri8(b: &Tri8, o: V8, d: V8, tmin: f32, tmax: f32) -> (u32, F8, F8, F8, F8) {
    let (p0, e1, e2) = (V8::load(&b.p0), V8::load(&b.e1), V8::load(&b.e2));
    let pv = d.cross(e2);
    let det = e1.dot(pv);
    let inv = F8::splat(1.0) / det;
    let tv = o.sub(p0);
    let u = tv.dot(pv) * inv;
    let qv = tv.cross(e1);
    let v = d.dot(qv) * inv;
    let t = e2.dot(qv) * inv;
    let e = F8::splat(-1e-5);
    let m = e.le(u) & e.le(v) & (u + v).le(F8::splat(1.000_01)) & F8::splat(tmin).lt(t) & t.lt(F8::splat(tmax));
    (m.mask(), t, u, v, det)
}
/// 光線と先細り線分の最接近。返り値 (命中, t, 線分上の係数, 断面オフセット h)
#[inline(always)]
fn seg8(b: &Seg8, o: V8, u: V8, tmin: f32, tmax: f32) -> (u32, F8, F8, F8) {
    let (p0, v) = (V8::load(&b.p0), V8::load(&b.d));
    let w = o.sub(p0);
    let (a, bb, c) = (u.dot(u), u.dot(v), v.dot(v));
    let (dd, e) = (u.dot(w), v.dot(w));
    let den = (a * c - bb * bb).max(F8::splat(1e-24));
    let s = ((a * e - bb * dd) / den).max(F8::zero()).min(F8::splat(1.0));
    let t = (s * bb - dd) / a;
    let diff = w.madd(u, t).sub(V8 { x: v.x * s, y: v.y * s, z: v.z * s });
    let r = s.fma(b.dr.load(), b.r0.load());
    let d2 = diff.dot(diff);
    let r2 = r * r;
    let hit = d2.lt(r2) & F8::zero().lt(r);
    if hit.mask() == 0 {
        return (0, t, s, s);
    }
    let sin = (den / (a * c).max(F8::splat(1e-24))).sqrt().max(F8::splat(0.25));
    let th = t - (r2 - d2).max(F8::zero()).sqrt() / (a.sqrt() * sin);
    let sg = diff.dot(v.cross(u));
    let h = d2.sqrt() / r;
    // 符号
    let neg = sg.lt(F8::zero()).mask();
    let mut ha = h.arr();
    for (i, x) in ha.iter_mut().enumerate() {
        if neg >> i & 1 == 1 {
            *x = -*x
        }
    }
    let m = hit & F8::splat(tmin).lt(th) & th.lt(F8::splat(tmax));
    (m.mask(), th, s, A8(ha).load())
}

/// 材質関数に渡る交点情報
#[derive(Copy, Clone, Debug)]
pub struct Hit {
    pub t: f32,
    pub p: V3,
    /// 幾何法線（常に面の外向き。光線側へは反転しない）
    pub ng: V3,
    /// 補間法線（外向き）
    pub ns: V3,
    /// 光線が表から当たったか
    pub front: bool,
    /// 変形前座標（無ければ物体座標）
    pub rest: V3,
    /// 物体座標
    pub obj: V3,
    pub attr: Attr,
    /// 毛の向き／面の接線
    pub tan: V3,
    /// 毛: 断面オフセット、毛に沿った位置0..1、半径
    pub h: f32,
    pub along: f32,
    pub rad: f32,
    pub inst: u32,
    pub prim: u32,
    pub mat: MatId,
    /// 画素の広がり[m]（細かい凹凸を遠景で消すため）
    pub foot: f32,
    pub wo: V3,
}

pub type F<T> = Box<dyn Fn(&Hit) -> T + Send + Sync>;

/// 肌
#[derive(Copy, Clone, Debug)]
pub struct Skin {
    pub albedo: Albedo,
    /// 平均自由行程 [m]（赤, 緑, 青）
    pub mfp: Rgb,
    pub rough: f32,
    pub rough2: f32,
    pub mix2: f32,
    pub spec: f32,
    pub coat: f32,
    pub coat_rough: f32,
    pub ns: V3,
}
#[derive(Copy, Clone, Debug)]
pub struct HairMat {
    pub color: Albedo,
    pub beta_m: f32,
    pub beta_n: f32,
    pub alpha: f32,
}

pub enum Material {
    Opaque(F<Principled>),
    Glass { surf: F<Dielectric>, med: MedId },
    Skin(F<Skin>),
    Hair(F<HairMat>),
    /// 割合 f で 1つ目、残りで 2つ目を確率的に選ぶ
    Blend(F<f32>, MatId, MatId),
    Light(LightId),
}

pub struct Medium {
    pub ior: f32,
    pub absorb: Rgb,
    /// 散乱係数 [1/m]
    pub scatter: Rgb,
    pub g: f32,
    /// 濃さのむら 0..1（世界座標）。None なら一様
    pub density: Option<Box<dyn Fn(V3) -> f32 + Send + Sync>>,
    /// 影の光線にかける実効消散
    pub shadow: Rgb,
}

pub struct Instance {
    pub geom: GeomId,
    pub to_world: Xf,
    pub to_local: Xf,
    ident: bool,
    pub mats: Vec<MatId>,
    /// 影を落とすか
    pub shadow: bool,
    /// カメラ光線に写るか
    pub camera: bool,
}

pub enum LightShape {
    /// 角 p と辺 eu, ev。n = eu×ev 方向へ片面発光
    Quad { p: V3, eu: V3, ev: V3, n: V3, area: f32 },
    Sphere { c: V3, r: f32 },
    Sun { dir: V3, cos_max: f32 },
}
pub struct Light {
    pub shape: LightShape,
    pub emit: Radiance,
    /// 位置による強さの倍率（四角灯の (s,t)∈[0,1]²）
    pub tex: Option<Box<dyn Fn(f32, f32) -> f32 + Send + Sync>>,
    /// カメラに直接写るか
    pub visible: bool,
    /// 灯体の反射・屈折での見え方だけ変える倍率（アイライト用）
    pub glossy: f32,
    /// カメラから直に見えるときの明るさの倍率（窓の白飛びを抑える）
    pub seen: f32,
}
pub struct LightSample {
    pub wi: V3,
    pub dist: f32,
    pub le: Rgb,
    /// 立体角 pdf
    pub pdf: f32,
}
impl Light {
    pub fn quad(c: V3, eu: V3, ev: V3, emit: Radiance) -> Light {
        let n = eu.cross(ev);
        Light {
            shape: LightShape::Quad { p: c - eu * 0.5 - ev * 0.5, eu, ev, n: n.norm(), area: n.len() },
            emit,
            tex: None,
            visible: true,
            glossy: 1.0, seen: 1.0,
        }
    }
    pub fn sample(&self, p: V3, u: V2) -> Option<LightSample> {
        match &self.shape {
            LightShape::Quad { p: q, eu, ev, n, area } => {
                let x = *q + *eu * u.x + *ev * u.y;
                let d = x - p;
                let d2 = d.len2();
                let dist = d2.sqrt();
                let wi = d / dist;
                let c = -wi.dot(*n);
                if c <= 1e-4 {
                    return None;
                }
                let k = self.tex.as_ref().map_or(1.0, |t| t(u.x, u.y));
                Some(LightSample { wi, dist, le: self.emit.get() * k, pdf: d2 / (c * area) })
            }
            LightShape::Sphere { c, r } => {
                let d = *c - p;
                let d2 = d.len2();
                let s2 = (r * r / d2).min(0.999);
                let cm = (1.0 - s2).sqrt();
                let ct = 1.0 - u.x * (1.0 - cm);
                let st = (1.0 - ct * ct).max(0.0).sqrt();
                let (s, cp) = (TAU * u.y).sin_cos();
                let wi = Frame::from_n(d.norm()).to_world(v3(st * cp, st * s, ct));
                Some(LightSample { wi, dist: d2.sqrt() - r, le: self.emit.get(), pdf: 1.0 / (TAU * (1.0 - cm)).max(1e-9) })
            }
            LightShape::Sun { dir, cos_max } => {
                let ct = 1.0 - u.x * (1.0 - cos_max);
                let st = (1.0 - ct * ct).max(0.0).sqrt();
                let (s, cp) = (TAU * u.y).sin_cos();
                let wi = Frame::from_n(*dir).to_world(v3(st * cp, st * s, ct));
                Some(LightSample { wi, dist: 1e6, le: self.emit.get(), pdf: 1.0 / (TAU * (1.0 - cos_max)) })
            }
        }
    }
    /// 点 p から見て、遮蔽がないときのおおよその寄与
    pub fn estimate(&self, p: V3) -> f32 {
        let l = self.emit.get().lum();
        match &self.shape {
            LightShape::Quad { p: q, eu, ev, n, area } => {
                let c = *q + (*eu + *ev) * 0.5;
                let d = c - p;
                let d2 = d.len2();
                let cs = (-d.dot(*n) / d2.sqrt()).max(0.0);
                if (*q - p).dot(*n) >= 0.0 {
                    return 0.0;
                }
                l * area * (cs + 0.1) / (d2 + area * 0.3)
            }
            LightShape::Sphere { c, r } => l * PI * r * r / (*c - p).len2(),
            LightShape::Sun { cos_max, .. } => l * TAU * (1.0 - cos_max),
        }
    }
}

#[derive(Default)]
pub struct Scene {
    pub geoms: Vec<Geom>,
    pub insts: Vec<Instance>,
    pub mats: Vec<Material>,
    pub meds: Vec<Medium>,
    pub lights: Vec<Light>,
    pub names: Vec<String>,
    tlas: Option<(Bvh8, Vec<u32>)>,
    /// 何にも当たらない光線の明るさ
    pub back: Option<Box<dyn Fn(V3) -> Radiance + Send + Sync>>,
    /// 薄いもや: 散乱係数[1/m]、範囲
    pub haze: Option<(f32, Radiance)>,
    pub grid: Option<super::lightgrid::LightGrid>,
    pub photons: Option<super::photon::PhotonMap>,
    /// 材質ごと: 影の光線が通り抜ける可能性があるか
    pub clear_flags: Vec<bool>,
}

impl Scene {
    pub fn geom(&mut self, g: Geom) -> GeomId {
        self.geoms.push(g);
        GeomId(self.geoms.len() as u32 - 1)
    }
    pub fn mat(&mut self, m: Material) -> MatId {
        self.mats.push(m);
        MatId(self.mats.len() as u32 - 1)
    }
    pub fn opaque(&mut self, f: impl Fn(&Hit) -> Principled + Send + Sync + 'static) -> MatId {
        self.mat(Material::Opaque(Box::new(f)))
    }
    /// 透け得る（opacity<1 になり得る）不透明材質。影の光線でも材質関数を評価する
    pub fn sheer(&mut self, f: impl Fn(&Hit) -> Principled + Send + Sync + 'static) -> MatId {
        let id = self.opaque(f);
        self.clear_flags.resize(id.0 as usize + 1, false);
        self.clear_flags[id.0 as usize] = true;
        id
    }
    pub fn medium(&mut self, m: Medium) -> MedId {
        self.meds.push(m);
        MedId(self.meds.len() as u32 - 1)
    }
    pub fn light(&mut self, l: Light) -> LightId {
        self.lights.push(l);
        LightId(self.lights.len() as u32 - 1)
    }
    pub fn add(&mut self, name: &str, g: GeomId, x: Xf, mats: &[MatId]) -> usize {
        self.insts.push(Instance {
            geom: g,
            to_world: x,
            to_local: x.inverse(),
            ident: x == Xf::ID,
            mats: mats.to_vec(),
            shadow: true,
            camera: true,
        });
        self.names.push(name.to_string());
        self.insts.len() - 1
    }
    pub fn add_mesh(&mut self, name: &str, m: TriMesh, mats: &[MatId]) -> usize {
        let g = self.geom(Geom::mesh(m));
        self.add(name, g, Xf::ID, mats)
    }
    pub fn commit(&mut self) {
        let boxes: Vec<Aabb> = self
            .insts
            .iter()
            .map(|i| {
                let b = self.geoms[i.geom.0 as usize].bounds();
                if i.ident {
                    return b;
                }
                let mut o = Aabb::EMPTY;
                for k in 0..8 {
                    o.add(i.to_world.p(v3(
                        if k & 1 == 0 { b.lo.x } else { b.hi.x },
                        if k & 2 == 0 { b.lo.y } else { b.hi.y },
                        if k & 4 == 0 { b.lo.z } else { b.hi.z },
                    )));
                }
                o
            })
            .collect();
        let mut s = IdSink(vec![]);
        let b = Bvh8::build(&boxes, 1, &mut s);
        self.tlas = Some((b, s.0));
    }
    pub fn stats(&self) -> String {
        let uniq: usize = self.geoms.iter().map(|g| g.prims()).sum();
        let tot: usize = self.insts.iter().map(|i| self.geoms[i.geom.0 as usize].prims()).sum();
        format!("形状 {} / 配置 {} / 実図形 {:.2}M / 展開後 {:.2}M", self.geoms.len(), self.insts.len(), uniq as f32 / 1e6, tot as f32 / 1e6)
    }
    pub fn bounds(&self) -> Aabb {
        self.tlas.as_ref().expect("commit 前").0.bounds
    }
    #[inline(always)]
    fn local(i: &Instance, r: &Ray) -> Ray {
        if i.ident { *r } else { Ray { o: i.to_local.p(r.o), d: i.to_local.v(r.d), tmin: r.tmin, tmax: r.tmax } }
    }
    /// 最も近い交点
    pub fn trace(&self, r: &Ray, camera: bool) -> RawHit {
        let (b, ids) = self.tlas.as_ref().expect("commit 前");
        let mut best = RawHit::MISS;
        b.walk(r, |l, tm| {
            let k = ids[l as usize];
            let i = &self.insts[k as usize];
            if camera && !i.camera {
                return tm;
            }
            self.geoms[i.geom.0 as usize].isect(&Self::local(i, r), k, &mut best);
            best.t.min(tm)
        });
        best
    }
    /// 特定の物体だけと交差（肌の内部散乱用）
    pub fn trace_inst(&self, r: &Ray, inst: u32) -> RawHit {
        let mut best = RawHit::MISS;
        let i = &self.insts[inst as usize];
        self.geoms[i.geom.0 as usize].isect(&Self::local(i, r), inst, &mut best);
        best
    }
    /// 影の光線の透過率。氷や薄布は素通しで減衰、不透明なら 0。
    pub fn transmit(&self, r: &Ray) -> Rgb {
        self.transmit_(r, false)
    }
    /// 氷も遮るとみなす版（集光は光子が受け持つので二重計上しない）
    pub fn transmit_solid(&self, r: &Ray) -> Rgb {
        self.transmit_(r, true)
    }
    fn transmit_(&self, r: &Ray, solid: bool) -> Rgb {
        let (b, ids) = self.tlas.as_ref().expect("commit 前");
        let mut tr = Rgb::ONE;
        // 媒質ごとの通過距離（入る−t、出る+t）
        let mut med: [(u32, f32); 6] = [(u32::MAX, 0.0); 6];
        b.walk(r, |l, tm| {
            let k = ids[l as usize];
            let i = &self.insts[k as usize];
            if !i.shadow {
                return tm;
            }
            let g = &self.geoms[i.geom.0 as usize];
            let go = g.each(&Self::local(i, r), k, &mut |h, front| {
                let tm = match g {
                    Geom::Tri { m, .. } if !m.tmat.is_empty() => m.tmat[h.prim as usize] as usize,
                    _ => 0,
                };
                let t = self.shadow_mat(i.mats[tm], r, &h, front, &mut med, solid);
                tr = tr * t;
                !(tr.max_e() < 1e-3)
            });
            if go { tm } else { -1.0 }
        });
        if tr.max_e() < 1e-3 {
            return Rgb::ZERO;
        }
        for (m, d) in med {
            if m != u32::MAX && d > 0.0 {
                tr *= (self.meds[m as usize].shadow * -d).exp();
            }
        }
        tr
    }
    fn shadow_mat(&self, mat: MatId, r: &Ray, h: &RawHit, front: bool, med: &mut [(u32, f32); 6], solid: bool) -> Rgb {
        match &self.mats[mat.0 as usize] {
            Material::Skin(_) | Material::Hair(_) => Rgb::ZERO,
            Material::Light(_) => Rgb::ONE,
            Material::Opaque(f) => {
                if !self.maybe_clear(mat) {
                    return Rgb::ZERO;
                }
                let hit = self.resolve(r, h, 1.0);
                Rgb::splat(1.0 - f(&hit).opacity)
            }
            // 光子が受け持つのは色の付いた氷と水だけ。無色の角膜は素通しで直に照らす
            Material::Glass { med: m, .. } if solid && !(self.meds[m.0 as usize].absorb.is_zero() && self.meds[m.0 as usize].scatter.is_zero()) => Rgb::ZERO,
            Material::Glass { surf, med: m } => {
                let hit = self.resolve(r, h, 1.0);
                let s = surf(&hit);
                let c = r.d.dot(hit.ns).abs();
                if let Some(e) = med.iter_mut().find(|e| e.0 == m.0 || e.0 == u32::MAX) {
                    e.0 = m.0;
                    e.1 += if front { -h.t } else { h.t };
                }
                let f = fresnel(c.max(0.15), s.ior);
                Rgb::splat((1.0 - f) * (1.0 - s.frost * 0.75))
            }
            Material::Blend(f, a, b) => {
                let hit = self.resolve(r, h, 1.0);
                let k = f(&hit);
                let mut o = Rgb::ZERO;
                if k > 0.0 {
                    o += self.shadow_mat(*a, r, h, front, med, solid) * k
                }
                if k < 1.0 {
                    o += self.shadow_mat(*b, r, h, front, med, solid) * (1.0 - k)
                }
                o
            }
        }
    }
    /// 影で材質関数を呼ぶ必要があるか（完全不透明の近道）
    fn maybe_clear(&self, m: MatId) -> bool {
        self.clear_flags.get(m.0 as usize).copied().unwrap_or(false)
    }
    /// 交点の詳細を復元
    pub fn resolve(&self, r: &Ray, h: &RawHit, foot: f32) -> Hit {
        let i = &self.insts[h.inst as usize];
        let p = r.at(h.t);
        let obj = if i.ident { p } else { i.to_local.p(p) };
        let nrm = |n: V3| if i.ident { n } else { i.to_local.m.tmulv(n).norm() };
        match &self.geoms[i.geom.0 as usize] {
            Geom::Tri { m, .. } => {
                let t = m.tri[h.prim as usize].map(|k| k as usize);
                let w = [1.0 - h.u - h.v, h.u, h.v];
                let e1 = m.v[t[1]] - m.v[t[0]];
                let ng = nrm(e1.cross(m.v[t[2]] - m.v[t[0]]).norm());
                let ns = nrm((m.n[t[0]] * w[0] + m.n[t[1]] * w[1] + m.n[t[2]] * w[2]).norm());
                let ns = if ns.dot(ng) < 0.0 { -ns } else { ns };
                let rest = if m.rest.is_empty() { obj } else { m.rest[t[0]] * w[0] + m.rest[t[1]] * w[1] + m.rest[t[2]] * w[2] };
                let attr = if m.attr.is_empty() {
                    [0.0; 4]
                } else {
                    std::array::from_fn(|k| m.attr[t[0]][k] * w[0] + m.attr[t[1]][k] * w[1] + m.attr[t[2]][k] * w[2])
                };
                let mt = if m.tmat.is_empty() { 0 } else { m.tmat[h.prim as usize] as usize };
                let tan = if i.ident { e1.norm() } else { i.to_world.v(e1).norm() };
                Hit {
                    t: h.t,
                    p,
                    ng,
                    ns,
                    front: ng.dot(r.d) < 0.0,
                    rest,
                    obj,
                    attr,
                    tan,
                    h: 0.0,
                    along: 0.0,
                    rad: 0.0,
                    inst: h.inst,
                    prim: h.prim,
                    mat: i.mats[mt],
                    foot,
                    wo: -r.d,
                }
            }
            Geom::Hair { c, .. } => {
                let k = h.prim as usize;
                let s = c.start.partition_point(|&x| x <= h.prim) - 1;
                let (st, en) = (c.start[s] as usize, c.start[s + 1] as usize);
                let cp = |j: usize| v3(c.cp[j][0], c.cp[j][1], c.cp[j][2]);
                let (a, b) = (cp(k), cp(k + 1));
                let d0 = if k > st { (b - cp(k - 1)).norm() } else { (b - a).norm() };
                let d1 = if k + 2 < en { (cp(k + 2) - a).norm() } else { (b - a).norm() };
                let tl = d0.lerp(d1, h.u).norm();
                let tan = if i.ident { tl } else { i.to_world.v(tl).norm() };
                let ax = a.lerp(b, h.u);
                let axw = if i.ident { ax } else { i.to_world.p(ax) };
                let mut n = p - axw;
                n = n - tan * n.dot(tan);
                let ng = if n.len2() > 1e-20 { n.norm() } else { -r.d };
                let rad = lerp(c.cp[k][3], c.cp[k + 1][3], h.u);
                Hit {
                    t: h.t,
                    p,
                    ng,
                    ns: ng,
                    front: true,
                    rest: ax,
                    obj,
                    attr: c.attr[s],
                    tan,
                    h: h.v.clamp(-0.999, 0.999),
                    along: ((k - st) as f32 + h.u) / (en - 1 - st) as f32,
                    rad,
                    inst: h.inst,
                    prim: s as u32,
                    mat: i.mats[0],
                    foot,
                    wo: -r.d,
                }
            }
        }
    }
}
