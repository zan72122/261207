// tsumugi — 実体だけを描く光輸送器。scene.json を読み、生の線形値(f32)を書き出す。
mod bvh; mod geom; mod mat; mod noise; mod rng; mod vec;
use geom::*; use mat::*; use rayon::prelude::*; use rng::*; use serde::Deserialize; use std::f32::consts::PI; use std::sync::atomic::{AtomicUsize, Ordering}; use vec::*;

#[derive(Deserialize)] struct Obj { file: String, #[serde(default)] mat: String, #[serde(default)] mats: Vec<String>, #[serde(default)] insts: Option<String>, #[serde(default = "one3")] tint: [f32; 3] }
fn one3() -> [f32; 3] { [1.0; 3] }
#[derive(Deserialize, Clone)] #[serde(default)] struct Light { p: [f32; 3], u: [f32; 3], v: [f32; 3], r: f32, le: [f32; 3], focus: f32, nee: bool, cam: bool, two: bool, edge: f32, wide: f32, sun: f32 /* 角半径(度)。>0 なら p は光の来る向き */ }
impl Default for Light { fn default() -> Light { Light { p: [0.0; 3], u: [1.0, 0.0, 0.0], v: [0.0, 0.0, 1.0], r: 0.0, le: [1.0; 3], focus: 0.0, nee: true, cam: true, two: false, edge: 0.0, wide: 1.0, sun: 0.0 } } }
#[derive(Deserialize, Clone)] #[serde(default)] struct Env { up: [f32; 3], mid: [f32; 3], down: [f32; 3], pu: f32, pd: f32, glow: [f32; 3], glow_dir: [f32; 3], glow_pow: f32, fog: f32, fog_g: f32, fog_top: f32, water: Option<Water>, caustic: Option<Caus>, swell: Option<Swell> }
/// 水：監査を通過するまで使わない。目から最初の面までの減衰・水の色・光の柱
#[derive(Deserialize, Clone)] struct Water { sig_a: [f32; 3], sig_s: [f32; 3], #[serde(default = "g6")] g: f32, #[serde(default = "one")] beam: f32, #[serde(default = "far")] top: f32, #[serde(default)] start: f32 }
fn g6() -> f32 { 0.6 } fn one() -> f32 { 1.0 } fn far() -> f32 { 1e9 }
/// 集光模様：波を抜けた光の粒の着地密度（自作の光子計算の結果）を、太陽の向きに沿って場へ投影する
/// うねりの影：海面の大きな起伏が陽を集め・散らす、数十〜数百mの明暗。x0..x1, z0..z1 の n×n 表（太陽の向きに沿って y=0 へ投影した座標）
#[derive(Deserialize, Clone)] struct Swell { file: String, x0: f32, z0: f32, x1: f32, z1: f32 }
#[derive(Deserialize, Clone)] struct Caus { file: String, size: f32, amt: f32, #[serde(default = "one")] mix2: f32 }
impl Default for Env { fn default() -> Env { Env { up: [0.5; 3], mid: [0.4; 3], down: [0.2; 3], pu: 0.6, pd: 0.5, glow: [0.0; 3], glow_dir: [0.0, 1.0, 0.0], glow_pow: 8.0, fog: 0.0, fog_g: 0.5, fog_top: 1e9, water: None, caustic: None, swell: None } } }
#[derive(Deserialize, Clone)] struct Cam { pos: [f32; 3], look: [f32; 3], #[serde(default = "upv")] up: [f32; 3], fov: f32, #[serde(default)] aperture: f32, #[serde(default)] focus: f32, #[serde(default)] shift: [f32; 2] }
fn upv() -> [f32; 3] { [0.0, 1.0, 0.0] }
#[derive(Deserialize)] struct Job { objects: Vec<Obj>, materials: std::collections::HashMap<String, Mat>, lights: Vec<Light>, #[serde(default)] env: Env, cam: Cam, w: usize, h: usize, #[serde(default = "crop0")] crop: [f32; 4], spp: u32, #[serde(default)] sample0: u32, out: String, #[serde(default)] mode: String, #[serde(default = "clamp0")] clamp: f32, #[serde(default = "depth0")] depth: u32, #[serde(default = "ao0")] ao: f32, #[serde(default)] rays: String, #[serde(default)] bake: String, #[serde(default)] vis: String, #[serde(default)] visn: usize, #[serde(default)] prim: bool }
fn ao0() -> f32 { 0.6 }
fn crop0() -> [f32; 4] { [0.0, 0.0, 1.0, 1.0] } fn clamp0() -> f32 { 12.0 } fn depth0() -> u32 { 48 }

struct Lt { p: V3, u: V3, v: V3, n: V3, area: f32, r: f32, le: V3, focus: f32, nee: bool, cam: bool, two: bool, uu: f32, vv: f32, edge: f32, cs: f32, om: f32 }
impl Lt {
    /// 氷を抜けた光（集光模様）用：光源を k 倍に広げ放射を 1/k² に薄めた代役。総量を保ったまま輝点のノイズを減らす
    fn widened(l: &Light) -> Lt { if l.sun > 0.0 { let k = l.wide.max(1.0); let mut m = l.clone(); m.sun = l.sun * k; let a = Lt::new(l); let mut b = Lt::new(&m); b.le = b.le * (a.om / b.om); return b; } let k = l.wide.max(1.0); let mut m = l.clone(); if l.r > 0.0 { m.r = l.r * k; } else { for q in 0..3 { m.p[q] = l.p[q] - (l.u[q] + l.v[q]) * 0.5 * (k - 1.0); m.u[q] = l.u[q] * k; m.v[q] = l.v[q] * k; } } for q in 0..3 { m.le[q] = l.le[q] / (k * k); } Lt::new(&m) }
    fn new(l: &Light) -> Lt { if l.sun > 0.0 { let cs = (l.sun * PI / 180.0).cos(); let om = 2.0 * PI * (1.0 - cs as f64) as f32; let n = V3::from(l.p).norm(); let (u, v) = onb(n); return Lt { p: n, u, v, n, area: 1.0, r: 0.0, le: V3::from(l.le), focus: 0.0, nee: l.nee, cam: l.cam, two: false, uu: 1.0, vv: 1.0, edge: 0.0, cs, om }; } let (u, v) = (V3::from(l.u), V3::from(l.v)); let c = u.cross(v); let a = if l.r > 0.0 { 4.0 * PI * l.r * l.r } else { c.len() }; Lt { p: V3::from(l.p), u, v, n: c.norm(), area: a, r: l.r, le: V3::from(l.le), focus: l.focus, nee: l.nee, cam: l.cam, two: l.two, uu: u.len2(), vv: v.len2(), edge: l.edge, cs: 0.0, om: 0.0 } }
    #[inline(always)] fn rad(&self, c: f32, a: f32, b: f32) -> V3 { // c: 面の法線と射出方向の余弦
        let c = if self.two { c.abs() } else { c }; if c <= 0.0 { return ZERO; }
        let mut l = self.le; if self.focus > 0.0 { l = l * c.powf(self.focus); }
        if self.edge > 0.0 { let e = |x: f32| smooth(0.0, self.edge, x) * smooth(0.0, self.edge, 1.0 - x); l = l * (e(a) * e(b)); } l }
    /// 光線との交差： (t, 放射輝度, 面積pdf→立体角pdf)
    fn hit(&self, o: V3, d: V3, tmax: f32) -> Option<(f32, V3, f32)> {
        if self.om > 0.0 { return if tmax >= 1e8 && d.dot(self.p) > self.cs { Some((9e7, self.le, 1.0 / self.om)) } else { None }; }
        if self.r > 0.0 { let w = self.p - o; let b = w.dot(d); let q = (w - d * b).len2(); let k = self.r * self.r - q; if k <= 0.0 { return None; } let t = b - k.sqrt(); if t <= 1e-4 || t >= tmax { return None; }
            let d2 = w.len2(); let cm = (1.0 - self.r * self.r / d2).max(0.0).sqrt(); return Some((t, self.le, 1.0 / (2.0 * PI * (1.0 - cm).max(1e-9)))); }
        let c = d.dot(self.n); if c.abs() < 1e-7 { return None; } let t = (self.p - o).dot(self.n) / c; if t <= 1e-4 || t >= tmax { return None; }
        let q = o + d * t - self.p; let a = q.dot(self.u) / self.uu; let b = q.dot(self.v) / self.vv; if a < 0.0 || b < 0.0 || a > 1.0 || b > 1.0 { return None; }
        let l = self.rad(-c, a, b); if l.maxc() <= 0.0 { return if self.two { None } else { None }; } Some((t, l, t * t / (self.area * c.abs())))
    }
    fn sample(&self, o: V3, u: (f32, f32)) -> Option<(V3, f32, V3, f32)> { // dir, dist, Le, pdf
        if self.om > 0.0 { let c = 1.0 - u.0 * (1.0 - self.cs); let s = (1.0 - c * c).max(0.0).sqrt(); let (sp, cp) = (2.0 * PI * u.1).sin_cos(); return Some(((self.u * (s * cp) + self.v * (s * sp) + self.p * c).norm(), 9e7, self.le, 1.0 / self.om)); }
        if self.r > 0.0 { let w = self.p - o; let d2 = w.len2(); if d2 <= self.r * self.r { return None; } let cm = (1.0 - self.r * self.r / d2).max(0.0).sqrt(); let c = 1.0 - u.0 * (1.0 - cm); let s = (1.0 - c * c).max(0.0).sqrt(); let z = w.norm(); let (x, y) = onb(z); let (sp, cp) = (2.0 * PI * u.1).sin_cos(); let d = (x * (s * cp) + y * (s * sp) + z * c).norm(); let b = w.dot(d); let k = (self.r * self.r - (w - d * b).len2()).max(0.0).sqrt(); return Some((d, b - k, self.le, 1.0 / (2.0 * PI * (1.0 - cm).max(1e-9)))); }
        let q = self.p + self.u * u.0 + self.v * u.1 - o; let d2 = q.len2(); let t = d2.sqrt(); let d = q * (1.0 / t); let c = -d.dot(self.n); let l = self.rad(c, u.0, u.1); if l.maxc() <= 0.0 { return None; } Some((d, t, l, d2 / (self.area * c.abs())))
    }
    #[inline(always)] fn guess(&self, o: V3) -> f32 { if !self.nee { return 0.0; } if self.om > 0.0 { return self.le.lum() * self.om; } let c = if self.r > 0.0 { self.p } else { self.p + (self.u + self.v) * 0.5 }; let w = o - c; let d2 = w.len2(); let k = if self.r > 0.0 { 0.25 } else { let c = w.dot(self.n) / d2.sqrt(); let c = if self.two { c.abs() } else { c }; (c + 0.3).max(0.02) }; self.le.lum() * self.area * k / (d2 + 0.25 * self.area) }
}
struct World { ao: f32, cau: Vec<f32>, cn: usize, swl: Vec<f32>, sn: usize, cd: V3, sc: Scene, mats: Vec<Mat>, lts: Vec<Lt>, lts2: Vec<Lt>, env: Env, clamp: f32, depth: u32, mode: u8 }
struct Out { c: V3, alb: V3, n: V3, z: f32, m: f32, s: V3 /* 目から最初の面に直接届いた陽の分 */ }

fn cloud(m: &Mat, p: V3, seed: f32) -> f32 { // 氷の内部の白濁（微小気泡の濃度）。芯ほど濃い筋状
    if m.cloud <= 0.0 { return 1.0; } let q = v3(p.x, p.y * m.cloud_y, p.z) * m.cloud_f + v3(seed * 37.1, seed * 11.3, seed * 5.9);
    let w = noise::fbm(q * 0.6, 2); let n = noise::fbm(q + v3(w, w, w) * 1.6, 4); let k = smooth(-0.08, 0.38, n); let c = if m.clear[3] > 0.0 { smooth(m.clear[3] * 0.35, m.clear[3], (p - v3(m.clear[0], m.clear[1], m.clear[2])).len()) } else { 1.0 }; ((1.0 - m.cloud) + m.cloud * k * k * 3.2) * (0.04 + 0.96 * c)
}
fn hg(c: f32, g: f32) -> f32 { (1.0 - g * g) / (4.0 * PI * (1.0 + g * g - 2.0 * g * c).max(1e-6).powf(1.5)) }
fn hg_s(d: V3, g: f32, u: (f32, f32)) -> V3 { let c = if g.abs() < 1e-3 { 1.0 - 2.0 * u.0 } else { let s = (1.0 - g * g) / (1.0 - g + 2.0 * g * u.0); (1.0 + g * g - s * s) / (2.0 * g) }; let s = (1.0 - c * c).max(0.0).sqrt(); let (x, y) = onb(d); let (a, b) = (2.0 * PI * u.1).sin_cos(); (x * (s * b) + y * (s * a) + d * c).norm() }
/// 波長(0..1)→RGB重み。平均が1になる滑らかな帯
fn lam_rgb(l: f32) -> V3 { let g = |c: f32| { let mut s = 0.0; for k in -1..2 { let x = (l - c + k as f32) / 0.17; s += (-x * x).exp(); } s / 0.30132 }; v3(g(0.8333), g(0.5), g(0.1667)) }

impl World {
    fn env(&self, d: V3) -> V3 { let e = &self.env; let (u, m, w) = (V3::from(e.up), V3::from(e.mid), V3::from(e.down)); let c = if d.y > 0.0 { m.lerp(u, d.y.powf(e.pu)) } else { m.lerp(w, (-d.y).powf(e.pd)) };
        if e.glow[0] > 0.0 { c + V3::from(e.glow) * (0.5 + 0.5 * d.dot(V3::from(e.glow_dir).norm())).max(0.0).powf(e.glow_pow) } else { c } }
    /// 集光模様の倍率（平均1）。大小二枚を掛けて繰り返しを隠す
    fn swell(&self, p: V3) -> f32 { let k = match &self.env.swell { Some(k) => k, None => return 1.0 }; let q = p - self.cd * (p.y / self.cd.y); let n = self.sn;
        let u = ((q.x - k.x0) / (k.x1 - k.x0)).clamp(0.0, 1.0) * (n - 1) as f32; let v = ((q.z - k.z0) / (k.z1 - k.z0)).clamp(0.0, 1.0) * (n - 1) as f32; let (i, j) = ((u as usize).min(n - 2), (v as usize).min(n - 2)); let (a, b) = (u - i as f32, v - j as f32); let g = |i: usize, j: usize| self.swl[i * n + j];
        (g(i, j) * (1.0 - a) + g(i + 1, j) * a) * (1.0 - b) + (g(i, j + 1) * (1.0 - a) + g(i + 1, j + 1) * a) * b }
    fn caus(&self, p: V3) -> f32 { self.swell(p) * self.caus0(p) }
    fn caus0(&self, p: V3) -> f32 { let k = match &self.env.caustic { Some(k) => k, None => return 1.0 }; let q = p - self.cd * (p.y / self.cd.y); let n = self.cn;
        let s = |u: f32, v: f32| { let (u, v) = ((u - u.floor()) * n as f32, (v - v.floor()) * n as f32); let (i, j) = (u as usize % n, v as usize % n); let (a, b) = (u.fract(), v.fract()); let (i2, j2) = ((i + 1) % n, (j + 1) % n); let g = |i: usize, j: usize| self.cau[i * n + j]; (g(i, j) * (1.0 - a) + g(i2, j) * a) * (1.0 - b) + (g(i, j2) * (1.0 - a) + g(i2, j2) * a) * b };
        let c = s(q.x / k.size, q.z / k.size); let r = k.size * 4.37; let c2 = s((q.x * 0.819 - q.z * 0.574) / r, (q.x * 0.574 + q.z * 0.819) / r); // 目の近くでは細かい網目、遠くでは大きくゆるい斑へ移る（遠景で網目が紙の模様に見えるのを防ぐ）
        let d = ((p.x * p.x + p.z * p.z) as f32).sqrt(); let t = ((d - 26.0) / 150.0).clamp(0.0, 1.0); let t = t * t * (3.0 - 2.0 * t);
        (1.0 + k.amt * (1.0 - 0.86 * t) * (c - 1.0)) * (1.0 + (0.45 * k.mix2 * (1.0 - t) + 0.34 * t) * k.amt * (c2 - 1.0)) }
    /// 影の始点の持ち上げ。途中に別の面（接している地面など）があれば、その手前の中ほどで止める（面の内側へ入ると接地の線が真っ黒になる）
    fn lift(&self, p: V3, t: V3) -> V3 { let l = t.len(); if l < 2e-5 { return p + t; } match self.sc.hit(p, t * (1.0 / l), 0.0, l * 1.05) { Some(h) => p + t * (0.5 * h.t.min(l) / l), None => p + t } }
    fn vis(&self, o: V3, d: V3, t: f32) -> bool { !self.sc.occluded(o, d, 1e-5, t, |m| self.mats[m as usize].shadow_skip) }
    /// 光源を一つ選び、方向と見込みを返す
    fn pick(&self, o: V3, r: &mut Rng) -> Option<(V3, f32, V3, f32)> {
        let mut w = [0.0f32; 96]; let n = self.lts.len().min(96); let mut s = 0.0; for i in 0..n { w[i] = self.lts[i].guess(o); s += w[i]; } if s <= 0.0 { return None; }
        let mut u = r.f() * s; let mut k = n - 1; for i in 0..n { if u < w[i] { k = i; break; } u -= w[i]; } if w[k] <= 0.0 { return None; }
        let q = self.lts[k].sample(o, r.f2())?; let c = if self.lts[k].om > 0.0 { self.caus(o) } else { 1.0 }; Some((q.0, q.1, q.2 * c, q.3 * w[k] / s))
    }
    fn lpdf(&self, o: V3, k: usize, p: f32) -> f32 { let mut s = 0.0; for l in &self.lts { s += l.guess(o); } if s <= 0.0 { 0.0 } else { p * self.lts[k].guess(o) / s } }
    fn off(&self, s: &Surf, d: V3) -> V3 { let e = 1.2e-5 + 1e-6 * (s.p.x.abs() + s.p.y.abs() + s.p.z.abs()); if s.curve { s.p + s.ng * e + d * (s.eps * 0.05) } else { s.p + s.ng * if s.ng.dot(d) > 0.0 { e } else { -e } } }

    fn bump(&self, m: &Mat, s: &mut Surf) { if m.bump <= 0.0 { return; } let f = m.bump_f; let q = s.lp * f; let e = 0.05; let h = |p: V3| noise::fbm(p, 3); let a = h(q); let g = v3(h(q + v3(e, 0.0, 0.0)) - a, h(q + v3(0.0, e, 0.0)) - a, h(q + v3(0.0, 0.0, e)) - a) * (1.0 / e); let g = g - s.ns * g.dot(s.ns); s.ns = (s.ns - g * (m.bump * f)).norm(); }

    /// 肌の中を実際に歩いて出口を探す（ランダムウォーク表面下散乱）
    fn sss(&self, m: &Mat, s: &Surf, n: V3, r: &mut Rng) -> Option<(Surf, V3)> {
        let a = (V3::from(m.col) * s.col).max(v3(0.003, 0.003, 0.003)).min(v3(0.97, 0.97, 0.97)); let mfp = V3::from(m.mfp) * (1.0 + s.aux[3]);
        let al = |a: f32| 1.0 - (-5.09406 * a + 2.61188 * a * a - 4.31805 * a * a * a).exp(); let sl = |a: f32| 1.9 - a + 3.5 * (a - 0.8) * (a - 0.8);
        let alb = v3(al(a.x), al(a.y), al(a.z)); let st = v3(1.0 / (mfp.x * sl(a.x)), 1.0 / (mfp.y * sl(a.y)), 1.0 / (mfp.z * sl(a.z)));
        let (t, b) = onb(-n); let l = cos_hemi(r.f2()); let mut d = (t * l.x + b * l.y - n * l.z).norm(); let mut o = s.p - s.ng * (if s.ng.dot(n) > 0.0 { 1.5e-5 } else { -1.5e-5 });
        let mut w = ONE; 
        for k in 0..200 {
            let q = w * alb; let qs = q.x + q.y + q.z; if qs <= 1e-6 { return None; } let pc = q * (1.0 / qs); let u = r.f(); let c = if u < pc.x { 0 } else if u < pc.x + pc.y { 1 } else { 2 };
            let dist = -(1.0 - r.f()).max(1e-12).ln() / st.get(c);
            let h = self.sc.hit_inst(s.inst, o, d, 1e-7, dist);
            match h {
                Some(h) => { let tr = (st * -h.t).exp(); let p = pc.dot(tr); w *= tr * (1.0 / p.max(1e-20)); let mut e = self.sc.surf(o, d, &h); if e.ng.dot(d) < 0.0 { e.ng = -e.ng; e.ns = -e.ns; } return Some((e, w)); }
                None => { let tr = (st * -dist).exp(); let p = (pc * st).dot(tr); w *= st * alb * tr * (1.0 / p.max(1e-20)); o = o + d * dist; d = hg_s(d, 0.0, (r.f(), r.f())); }
            }
            if k > 12 { let q = w.maxc().min(0.98); if r.f() > q { return None; } w *= 1.0 / q; }
        }
        None
    }

    fn trace(&self, mut o: V3, mut d: V3, r: &mut Rng) -> Out {
        let mut out = Out { c: ZERO, alb: ZERO, n: ZERO, z: 0.0, m: -1.0, s: ZERO };
        let mut beta = ONE; let mut inside: Option<(u32, u32)> = None; let mut pdf = 0.0f32; let mut no = o; // pdf=0 は鏡面経路（MISなし）
        let mut first = true; let mut lam: Option<f32> = None; let mut diff = 0; let mut cam_ray = true;
        let mut bounce = 0u32; let add = |out: &mut Out, c: V3, b: u32| { if c.finite() { let c = if b > 0 { let l = c.maxc(); if l > self.clamp { c * (self.clamp / l) } else { c } } else { c }; out.c += c; } };
        while bounce < self.depth {
            let h = self.sc.hit(o, d, 1e-6, 1e9); let mut tm = h.map_or(1e9, |x| x.t);
            // 水：目から最初の面まで。減衰と水の色は解析的に、太陽の筋は一点だけ標本を取り影を確かめる
            if bounce == 0 && cam_ray { if let (Some(wt), None) = (&self.env.water, inside) {
                let (a, sg) = (V3::from(wt.sig_a), V3::from(wt.sig_s)); let st = a + sg; let l = (tm.min(4e3) - wt.start).max(0.0); let tr = (st * -l).exp(); let amb = self.env(d); let mut c = amb * (ONE - tr);
                if let Some(k) = self.lts.iter().position(|x| x.om > 0.0) { let sun = &self.lts[k]; let s0 = st.y; let q = 1.0 - (-s0 * l).exp(); if q > 1e-5 { let t = -(1.0 - r.f() * q).max(1e-12).ln() / s0; let p = o + d * (t + wt.start); let pd = s0 * (-s0 * t).exp() / q;
                    if p.y < wt.top && self.vis(p, sun.p, 1e8) { let cc = self.caus(p); let f = wt.beam * hg(sun.p.dot(d), wt.g) * sun.om / pd * cc; c += sun.le * sg * (st * -t).exp() * f; } } }
                if c.finite() { let l = c.maxc(); out.c += if l > self.clamp { c * (self.clamp / l) } else { c }; } beta *= tr; } }
            // 光源
            let mut lh: Option<(usize, V3, f32)> = None; let ls = if pdf == 0.0 && bounce > 0 { &self.lts2 } else { &self.lts }; for (k, l) in ls.iter().enumerate() { if cam_ray && !l.cam { continue; } if let Some((t, le, p)) = l.hit(o, d, tm) { tm = t; lh = Some((k, le, p)); } }
            // 媒質
            if let Some((mi, _)) = inside { let m = &self.mats[mi as usize]; let sa = V3::from(m.sig_a);
                if m.sig_s > 0.0 { let mj = m.sig_s * (1.0 + 2.2 * m.cloud); let mut t = 0.0; let mut sc = false; let mut it = 0;
                    loop { t += -(1.0 - r.f()).max(1e-12).ln() / mj; if t >= tm { break; } it += 1; if it > 400 { break; } if r.f() * mj < m.sig_s * cloud(m, o + d * t, 0.0) { sc = true; break; } }
                    if sc { beta *= (sa * -t).exp(); o = o + d * t; d = hg_s(d, m.g, (r.f(), r.f())); bounce += 1; pdf = 0.0; cam_ray = false;
                        if bounce > 6 { let q = beta.maxc().min(0.97); if r.f() > q { break; } beta *= 1.0 / q; } continue; } }
                beta *= (sa * -tm.min(50.0)).exp();
            } else if self.env.fog > 0.0 { let t = -(1.0 - r.f()).max(1e-12).ln() / self.env.fog; if t < tm.min(40.0) { // 広間の淡い霧
                    let p = o + d * t; if p.y < self.env.fog_top { let g = self.env.fog_g;
                        if first { first = false; out.alb = v3(0.9, 0.9, 0.9); out.n = -d; out.z = t; }
                        beta = beta * 0.98; if let Some((w, t, le, pl)) = self.pick(p, r) { let ph = hg(w.dot(d), g); if self.vis(p, w, t - 1e-4) { let c = beta * le * (ph / pl * pl * pl / (pl * pl + ph * ph)); add(&mut out, c, bounce + 1); } }
                        let nd = hg_s(d, g, r.f2()); pdf = hg(nd.dot(d), g); d = nd; o = p; no = p; bounce += 1; cam_ray = false; diff += 1; if diff > 4 { break; } continue; } } }
            if let Some((k, le, p)) = lh { let w = if pdf <= 0.0 || !self.lts[k].nee { 1.0 } else { let dt = (o + d * tm - no).len(); let c = p * (dt * dt) / (tm * tm).max(1e-12); let q = self.lpdf(no, k, if self.lts[k].r > 0.0 || self.lts[k].om > 0.0 { p } else { c }); pdf * pdf / (pdf * pdf + q * q) };
                let le = if self.lts[k].om > 0.0 { le * self.caus(no) } else { le }; if first { out.alb = ONE; out.n = -d; out.z = tm; } if bounce == 1 && self.lts[k].om > 0.0 && pdf > 0.0 && (beta * le * w).finite() { out.s += beta * le * w; } add(&mut out, beta * le * w, bounce); break; }
            let h = match h { Some(h) => h, None => { if first { out.alb = v3(0.7, 0.7, 0.7); out.n = -d; out.z = 100.0; } add(&mut out, beta * self.env(d), bounce); break; } };
            let mut s = self.sc.surf(o, d, &h); let mut m = &self.mats[s.m as usize]; let mut rime = false; let fm;
            // 霜：氷の肌の一部は白い霜の薄層。覆い率の確率で霜か素肌かを選ぶ
            if m.kind == MK::Glass && s.front != m.cavity && (m.frost > 0.0 || s.aux[1] > 0.0) && inside.is_none() { if r.f() < (m.frost + s.aux[1]).clamp(0.0, 1.0) { rime = true; fm = Mat { kind: MK::Solid, col: m.frost_col, rough: 0.55, f0: 0.03, trans: 0.42, trans_col: m.frost_col, bump: m.bump, bump_f: m.bump_f, ..Mat::default() }; m = &fm; s.aux = [0.0; 4]; } }
            if cam_ray && m.cam_hide { o = s.p + d * 2e-5; continue; }
            self.bump(m, &mut s);
            let wo = -d;
            if m.emit[0] + m.emit[1] + m.emit[2] > 0.0 && (!m.emit_cam || bounce == 0 || pdf == 0.0) { add(&mut out, beta * V3::from(m.emit) * s.col, bounce); }
            if self.mode == 1 { // 粘土表示：形だけを見る
                let mut n = s.ns; if n.dot(wo) < 0.0 { n = -n; } let mut c = 0.0; for _ in 0..1 { let (t, b) = onb(n); let l = cos_hemi(r.f2()); let w = t * l.x + b * l.y + n * l.z; let e = 2e-5 + 1e-6 * (s.p.x.abs() + s.p.y.abs() + s.p.z.abs()); if self.vis(s.p + n * e, w, self.ao) { c = 0.4 + 0.25 * w.y; } } let ld = self.cd; let k = n.dot(ld).max(0.0); let sh = if k > 0.0 && self.vis(s.p + n * (2e-5 + 1e-6 * (s.p.x.abs() + s.p.y.abs() + s.p.z.abs())), ld, 1e4) { k } else { 0.0 }; out.c = (v3(0.9, 0.84, 0.78) * (sh * 0.75) + v3(0.42, 0.5, 0.62) * c) * (s.col.min(ONE) * 0.6 + v3(0.4, 0.4, 0.4)); out.alb = ONE; out.n = n; out.z = h.t; out.m = s.m as f32; return out; }
            if self.mode == 2 { let n = s.ns; out.c = n * 0.5 + v3(0.5, 0.5, 0.5); out.n = n; out.z = h.t; out.m = s.m as f32; return out; }
            if first { out.z = h.t; out.m = s.m as f32; out.n = if s.ns.dot(wo) < 0.0 { -s.ns } else { s.ns }; out.alb = match m.kind { MK::Glass => v3(0.9, 0.95, 1.0), MK::Metal => V3::from(m.col) * s.col, _ => (V3::from(m.col) * s.col).min(ONE) }; }
            match m.kind {
                MK::Glass => {
                    let mut ior = m.ior; if m.disp > 0.0 { let l = *lam.get_or_insert_with(|| { let l = r.f(); beta *= lam_rgb(l); l }); ior += m.disp * (0.5 - l); }
                    let going_in = s.front != m.cavity; // true: 外(空気)→媒質
                    let eta = if going_in { ior } else { 1.0 / ior };
                    let n = if s.ns.dot(wo) < 0.0 { -s.ns } else { s.ns }; let ng = if s.ng.dot(wo) < 0.0 { -s.ng } else { s.ng };
                    let ro = (m.rough + s.aux[0]).clamp(0.0, 1.0); let a = ro * ro; let (t, b) = onb(n); let l = v3(wo.dot(t), wo.dot(b), wo.dot(n).max(1e-4));
                    let hh = if a > 2e-3 { let q = vndf(l, a, a, r.f2()); (t * q.x + b * q.y + n * q.z).norm() } else { n };
                    let c = wo.dot(hh).max(1e-4); let f = fres(c, eta);
                    let pf = if bounce == 0 && f < 0.25 { 0.25 } else { f }; // 目から最初の鏡面：反射を選ぶ確率に下限を置き重みで戻す（瞳の光・水鏡が輝点抑えに削られない）
                    let mut wt = 1.0; let (w, refr) = if r.f() < pf { wt = f / pf; (hh * (2.0 * c) - wo, false) } else { let e = 1.0 / eta; let k = 1.0 - e * e * (1.0 - c * c); if k < 0.0 { (hh * (2.0 * c) - wo, false) } else { if pf < 1.0 { wt = (1.0 - f) / (1.0 - pf); } (hh * (e * c - k.sqrt()) - wo * e, true) } };
                    let w = w.norm(); let gc = w.dot(ng);
                    if (gc > 0.0) == refr { // 微小面の向きが幾何と矛盾 → 幾何法線でやり直す
                        let c = wo.dot(ng).max(1e-4); let f = fres(c, eta); let e = 1.0 / eta; let k = 1.0 - e * e * (1.0 - c * c); let refr = r.f() >= f && k >= 0.0; d = if refr { (ng * (e * c - k.sqrt()) - wo * e).norm() } else { (ng * (2.0 * c) - wo).norm() };
                        o = self.off(&s, d); if refr { inside = if going_in { Some((s.m, s.inst)) } else { None }; }
                    } else {
                        beta *= wt; if a > 2e-3 { let z = w.dot(n).abs().max(1e-3); let t2 = (1.0 - z * z) / (z * z); beta *= 2.0 / (1.0 + (1.0 + a * a * t2).sqrt()); }
                        d = w; o = self.off(&s, d); if refr { inside = if going_in { Some((s.m, s.inst)) } else { None }; }
                    }
                    if !m.shadow_skip { pdf = 0.0; } bounce += 1; if !(m.shadow_skip && cam_ray && d.dot(wo) < 0.0 && d.dot(ng) < 0.0) { cam_ray = false; } first = false;
                    if bounce > 8 { let q = beta.maxc().min(0.97); if r.f() > q { break; } beta *= 1.0 / q; }
                    continue;
                }
                MK::Hair => {
                    let b = Hair::new(m, &s, wo); let e = s.p + s.ns * (s.eps * 0.02 + 2e-6);
                    if let Some((w, t, le, pl)) = self.pick(e, r) { let (f, pb) = b.eval(w); if f.maxc() > 0.0 { let oo = if s.ns.dot(w) > 0.0 { e } else { s.p + w * (2.2 * s.eps) }; if self.vis(oo, w, t - 1e-4) { add(&mut out, beta * f * le * (pl / (pl * pl + pb * pb)), bounce + 1); } } }
                    match b.sample(r) { Some((w, f, p)) => { beta *= f; pdf = p; d = w; o = if s.ns.dot(w) > 0.0 { e } else { s.p + w * (2.2 * s.eps) }; no = o; } None => break }
                }
                _ => {
                    let b = Bsdf::new(m, &s, wo); let n = b.n; let off = |w: V3| if s.curve { self.off(&s, w) } else { let e = 1.2e-5 + 1e-6 * (s.p.x.abs() + s.p.y.abs() + s.p.z.abs()); if (n.dot(w) > 0.0) == (s.ng.dot(wo) > 0.0) { self.lift(s.p + s.ng * e, s.tp) } else { self.lift(s.p - s.ng * e, s.tm) } };
                    if let Some((w, t, le, pl)) = self.pick(s.p, r) { let (f, pb) = b.eval(w); if f.maxc() > 0.0 && self.vis(off(w), w, t - 1e-4) { let pb = if m.kind == MK::Skin { pb * 0.5 } else { pb }; let q = beta * f * le * (pl / (pl * pl + pb * pb)); if bounce == 0 && t > 8e7 && q.finite() { out.s += q; } add(&mut out, q, bounce + 1); } }
                    if m.kind == MK::Skin {
                        let ps = 0.5; if r.f() < ps { match b.sample(r) { Some((w, f, p)) => { beta *= f * (1.0 / ps); pdf = p * ps; d = w; o = off(d); no = s.p; } None => break } }
                        else { let k = (1.0 - b.fo()) / (1.0 - ps); let (e, w) = match self.sss(m, &s, n, r) { Some(x) => x, None => break }; beta *= w * k; let en = if e.ng.dot(e.ns) > 0.0 { e.ns } else { e.ng };
                            let eo = e.p + e.ng * 1.5e-5; if let Some((w, t, le, pl)) = self.pick(eo, r) { let c = en.dot(w); if c > 0.0 && e.ng.dot(w) > 0.0 && self.vis(eo, w, t - 1e-4) { let pb = c / PI; add(&mut out, beta * le * (pb * pl / (pl * pl + pb * pb)), bounce + 1); } }
                            let l = cos_hemi(r.f2()); let (t, bb) = onb(en); let w = (t * l.x + bb * l.y + en * l.z).norm(); if w.dot(e.ng) <= 0.0 { break; } d = w; o = eo; no = eo; pdf = l.z / PI; }
                    } else { match b.sample(r) { Some((w, f, p)) => { beta *= f; pdf = p; d = w; o = off(d); no = s.p; if rime && w.dot(s.ng) * (if s.ng.dot(wo) < 0.0 { -1.0 } else { 1.0 }) < 0.0 { inside = Some((s.m, s.inst)); pdf = 0.0; } } None => break } }
                    diff += 1;
                }
            }
            first = false; cam_ray = false; bounce += 1; if diff > 9 { break; }
            if bounce > 3 { let q = beta.maxc().min(0.96); if r.f() > q { break; } beta *= 1.0 / q; }
        }
        out
    }
}
fn main() {
    let a: Vec<String> = std::env::args().collect(); let t0 = std::time::Instant::now();
    let j: Job = serde_json::from_str(&std::fs::read_to_string(&a[1]).expect("scene.json")).expect("scene parse");
    let mut names: Vec<String> = j.materials.keys().cloned().collect(); names.sort(); let mats: Vec<Mat> = names.iter().map(|n| j.materials[n].clone()).collect();
    let mut files: Vec<String> = Vec::new(); let mut insts: Vec<Inst> = Vec::new(); let mut slots: Vec<u32> = Vec::new(); let mut fidx: std::collections::HashMap<String, usize> = std::collections::HashMap::new();
    for ob in &j.objects { let g = match fidx.get(&ob.file) { Some(&k) => k, None => { files.push(ob.file.clone()); fidx.insert(ob.file.clone(), files.len() - 1); files.len() - 1 } }; let mi = |q: &String| names.iter().position(|n| n == q).unwrap_or_else(|| panic!("no material {} for {}", q, ob.file)) as u32; let mt = if ob.mats.is_empty() { u32::MAX } else { slots.len() as u32 }; for q in &ob.mats { let k = mi(q); assert!(!(mats[k as usize].kind == MK::Glass), "glass in multi-material mesh {}", ob.file); slots.push(k); } let m = if ob.mats.is_empty() { mi(&ob.mat) } else { slots[mt as usize] }; let tint = V3::from(ob.tint);
        match &ob.insts { None => insts.push(Inst { g: g as u32, m, mt, fwd: M34([1.,0.,0.,0.,0.,1.,0.,0.,0.,0.,1.,0.]), inv: M34([1.,0.,0.,0.,0.,1.,0.,0.,0.,0.,1.,0.]), ident: true, tint, scale: 1.0, seed: 0.0 }),
            Some(f) => { let b = std::fs::read(f).unwrap(); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); // 12変換+3色
                for q in v.chunks_exact(15) { let mut m12 = [0.0; 12]; m12.copy_from_slice(&q[..12]); let f = M34(m12); let sc = f.dir(v3(1.0, 0.0, 0.0)).len(); insts.push(Inst { g: g as u32, m, mt, fwd: f, inv: f.inv(), ident: false, tint: tint * v3(q[12], q[13], q[14]), scale: sc, seed: ((q[3] * 12.9898 + q[7] * 4.1414 + q[11] * 78.233).sin() * 43758.547).fract() }); } } } }
    let geoms: Vec<Geom> = if files.len() > 64 { files.par_iter().map(|f| Geom::load(f)).collect() } else { files.iter().map(|f| Geom::load(f)).collect() };
    let np: usize = geoms.iter().map(|g| g.idx.len() + g.seg.len() + if g.seg.is_empty() { g.cp.len() } else { 0 }).sum();
    eprintln!("[tsumugi] {} objects, {} instances, {:.2}M primitives, load+bvh {:.1}s", files.len(), insts.len(), np as f64 / 1e6, t0.elapsed().as_secs_f32());
    let sc = Scene::new(geoms, insts, slots); let (cau, cn) = match &j.env.caustic { Some(k) => { let b = std::fs::read(&k.file).expect("caustic"); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); let n = (v.len() as f64).sqrt() as usize; (v, n) } None => (vec![], 0) }; let cd = j.lights.iter().find(|l| l.sun > 0.0).map_or(v3(-0.5, 0.65, 0.57).norm(), |l| V3::from(l.p).norm()); let (swl, sn) = match &j.env.swell { Some(k) => { let b = std::fs::read(&k.file).expect("swell"); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); let n = (v.len() as f64).sqrt() as usize; (v, n) } None => (vec![], 0) }; let w = World { ao: j.ao, cau, cn, swl, sn, cd, sc, mats, lts: j.lights.iter().map(Lt::new).collect(), lts2: j.lights.iter().map(Lt::widened).collect(), env: j.env.clone(), clamp: j.clamp, depth: j.depth, mode: match j.mode.as_str() { "clay" => 1, "normal" => 2, _ => 0 } };
    let mem = std::fs::read_to_string("/proc/self/status").unwrap_or_default().lines().find(|l| l.starts_with("VmRSS")).map(|l| l.split_whitespace().nth(1).unwrap_or("0").parse::<f64>().unwrap_or(0.0) / 1048576.0).unwrap_or(0.0); eprintln!("[tsumugi] scene ready {:.1}s, resident {:.2} GB", t0.elapsed().as_secs_f32(), mem);
    if !j.rays.is_empty() { // 物差し：任意の光線の束を撃ち、当たった所（距離・位置・法線・物質・色）を返す
        let b = std::fs::read(&j.rays).expect("rays"); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect();
        let o: Vec<f32> = v.par_chunks_exact(6).flat_map_iter(|q| { let (o, d) = (v3(q[0], q[1], q[2]), v3(q[3], q[4], q[5]).norm()); let r = match w.sc.hit(o, d, 1e-6, 1e9) { None => [-1.0f32; 12], Some(h) => { let s = w.sc.surf(o, d, &h); let n = if s.ns.dot(d) > 0.0 { -s.ns } else { s.ns }; [h.t, s.p.x, s.p.y, s.p.z, n.x, n.y, n.z, s.m as f32, h.inst as f32, s.col.x, s.col.y, s.col.z] } }; r.into_iter() }).collect();
        let mut f = Vec::with_capacity(o.len() * 4); for q in &o { f.extend_from_slice(&q.to_le_bytes()); } std::fs::write(&j.out, f).unwrap(); eprintln!("[tsumugi] rays {} {:.1}s", o.len() / 12, t0.elapsed().as_secs_f32()); return; }
    if !j.bake.is_empty() { // 焼き込み：点ごとの [位置3, 法線3, 広がり, 持ち上げ, 届く距離] から面を見下ろし、面の出す光・陽の分・地の色を返す
        let b = std::fs::read(&j.bake).expect("bake"); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); let n = v.len() / 9; let mut out = vec![0.0f32; n * 12]; let t1 = std::time::Instant::now(); let done = AtomicUsize::new(0); let ch = 4096usize;
        out.par_chunks_mut(12 * ch).enumerate().for_each(|(ci, o)| {
            for (k, o) in o.chunks_exact_mut(12).enumerate() { let i = ci * ch + k; let q = &v[i * 9..i * 9 + 9]; let p = v3(q[0], q[1], q[2]); let nn = v3(q[3], q[4], q[5]).norm(); let (tu, tv) = onb(nn); let mut a = [0.0f64; 11]; let mut hit = 0u32; let mut bad = 0u32;
                for sm in 0..j.spp * 2 { if hit >= j.spp || (sm >= j.spp && hit * 4 < sm) { break; } let mut r = Rng::new(i as u32, sm + j.sample0); let (u1, u2) = r.f2(); let (s1, c1) = (2.0 * PI * u2).sin_cos(); let rr = u1.sqrt() * q[6]; let oo = p + tu * (rr * c1) + tv * (rr * s1) + nn * q[7];
                    // 見下ろす向きを少しだけ散らす（鏡のような面で一点だけを写さないため）
                    let (a1, a2) = r.f2(); let (s2, c2) = (2.0 * PI * a2).sin_cos(); let k = 0.35 * a1.sqrt(); let d = (-nn + tu * (k * c2) + tv * (k * s2)).norm(); let oo = oo - (d + nn) * (q[7]);
                    // 広がりが負＝見わたしの絵：点 p から -n の向きへ、画素の角度のぶんだけ散らして撃つ
                    let (oo, d) = if q[6] < 0.0 { let (b1, b2) = r.f2(); (p, (-nn + tu * ((b1 - 0.5) * -2.0 * q[6]) + tv * ((b2 - 0.5) * -2.0 * q[6])).norm()) } else { (oo, d) };
                    let e = w.trace(oo, d, &mut r); if !e.c.finite() || !e.s.finite() { continue; } if e.z <= 0.0 || e.z > q[8] { bad += 1; continue; } hit += 1;
                    for (k, x) in [e.c.x, e.c.y, e.c.z, e.s.x, e.s.y, e.s.z, e.alb.x, e.alb.y, e.alb.z, e.z, 0.0].iter().enumerate() { a[k] += *x as f64; } if hit == 1 { a[10] = e.m as f64; } }
                let _ = bad; if hit > 0 { let k = 1.0 / hit as f64; for x in 0..10 { o[x] = (a[x] * k) as f32; } o[10] = a[10] as f32; } else { o[10] = -1.0; } o[11] = hit as f32; }
            let n2 = done.fetch_add(1, Ordering::Relaxed) + 1; let tot = n.div_ceil(ch); if n2 % (tot / 10).max(1) == 0 { eprintln!("[bake] {}/{} {:.0}s", n2, tot, t1.elapsed().as_secs_f32()); } });
        let mut f = Vec::with_capacity(out.len() * 4); for q in &out { f.extend_from_slice(&q.to_le_bytes()); } std::fs::write(&j.out, f).unwrap(); eprintln!("[tsumugi] bake {} pts x {}spp {:.1}s", n, j.spp, t1.elapsed().as_secs_f32()); return; }
    if !j.vis.is_empty() { // 見える物しらべ：目の位置の列から全方位へ撃ち、個体ごとの 当たり数・最短距離・最大の見込み を返す。prim=true なら面ごとの当たり数も
        let b = std::fs::read(&j.vis).expect("vis"); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); let nc = v.len() / 3; let ni = w.sc.insts.len(); let t1 = std::time::Instant::now(); use std::sync::atomic::AtomicU32;
        let cnt: Vec<AtomicU32> = (0..ni).map(|_| AtomicU32::new(0)).collect(); let mint: Vec<AtomicU32> = (0..ni).map(|_| AtomicU32::new(f32::MAX.to_bits())).collect(); let mut off = vec![0usize; ni + 1]; for i in 0..ni { let g = &w.sc.geoms[w.sc.insts[i].g as usize]; off[i + 1] = off[i] + if j.prim { g.idx.len() } else { 0 }; }
        let pc: Vec<AtomicU32> = (0..off[ni]).map(|_| AtomicU32::new(0)).collect(); let pb: Vec<AtomicU32> = (0..off[ni]).map(|_| AtomicU32::new(0)).collect(); /* 裏から見えた数 */ let g1 = 0.7548776662466927f64; let g2 = 0.5698402909980532f64;
        (0..nc).into_par_iter().with_max_len(1).for_each(|c| { let o = v3(v[c * 3], v[c * 3 + 1], v[c * 3 + 2]); let mut r = Rng::new(c as u32, 77); let (r1, r2) = r.f2();
            for k in 0..j.visn { let z = 1.0 - 2.0 * ((k as f64 * g1 + r1 as f64).fract() as f32); let (s, cc) = (2.0 * PI * (k as f64 * g2 + r2 as f64).fract() as f32).sin_cos(); let q = (1.0 - z * z).max(0.0).sqrt(); let d = v3(q * cc, z, q * s);
                let mut o2 = o; for _ in 0..4 { match w.sc.hit(o2, d, 1e-5, 1e9) { None => break, Some(h) => { let i = h.inst as usize; let t = (o2 + d * h.t - o).len(); cnt[i].fetch_add(1, Ordering::Relaxed); mint[i].fetch_min(t.to_bits(), Ordering::Relaxed); if j.prim && off[i] + (h.id as usize) < off[i + 1] { pc[off[i] + h.id as usize].fetch_add(1, Ordering::Relaxed); let g = &w.sc.geoms[w.sc.insts[i].g as usize]; let t3 = g.idx[h.id as usize]; let (a, b, c) = (g.p[t3[0] as usize], g.p[t3[1] as usize], g.p[t3[2] as usize]); if w.sc.insts[i].ident && (b - a).cross(c - a).dot(d) > 0.0 { pb[off[i] + h.id as usize].fetch_add(1, Ordering::Relaxed); } }
                    let mm = &w.mats[w.sc.insts[i].m as usize]; if mm.kind == MK::Glass { o2 = o2 + d * (h.t + 1e-4); } else { break; } } } } } });
        let mut f: Vec<u8> = Vec::new(); for i in 0..ni { f.extend_from_slice(&(cnt[i].load(Ordering::Relaxed)).to_le_bytes()); f.extend_from_slice(&(mint[i].load(Ordering::Relaxed)).to_le_bytes()); } if j.prim { for q in pc.iter().chain(pb.iter()) { f.extend_from_slice(&q.load(Ordering::Relaxed).to_le_bytes()); } } std::fs::write(&j.out, f).unwrap(); eprintln!("[tsumugi] vis {} cams x {} {:.1}s", nc, j.visn, t1.elapsed().as_secs_f32()); return; }
    let c = &j.cam; let pos = V3::from(c.pos); let f = (V3::from(c.look) - pos).norm(); let rt = f.cross(V3::from(c.up)).norm(); let up = rt.cross(f); let th = (c.fov * PI / 360.0).tan(); let asp = j.w as f32 / j.h as f32;
    let (x0, y0) = ((j.crop[0] * j.w as f32) as usize, (j.crop[1] * j.h as f32) as usize); let (x1, y1) = (((j.crop[2] * j.w as f32).ceil() as usize).min(j.w), ((j.crop[3] * j.h as f32).ceil() as usize).min(j.h)); let (cw, ch) = (x1 - x0, y1 - y0);
    let mut img = vec![0.0f32; cw * ch * 12]; let ts = 16usize; let (tx, ty) = (cw.div_ceil(ts), ch.div_ceil(ts)); let done = AtomicUsize::new(0); let ptr = img.as_mut_ptr() as usize; let t1 = std::time::Instant::now();
    let pr = AtomicUsize::new(0);
    (0..tx * ty).into_par_iter().with_max_len(1).for_each(|ti| {
        let (bx, by) = ((ti % tx) * ts, (ti / tx) * ts);
        for y in by..(by + ts).min(ch) { for x in bx..(bx + ts).min(cw) {
            let (px, py) = (x + x0, y + y0); let mut a = [0.0f64; 12];
            for sm in 0..j.spp { let mut r = Rng::new((py * j.w + px) as u32, sm + j.sample0); let (u, v) = r.f2();
                // Blackman-Harris 風のフィルタ（半径1.3px）を三角分布で
                let tr = |u: f32| if u < 0.5 { (2.0 * u).sqrt() - 1.0 } else { 1.0 - (2.0 - 2.0 * u).sqrt() };
                let (u, v) = if w.mode == 2 { (0.5, 0.5) } else { (u, v) }; let sx = ((px as f32 + 0.5 + tr(u) * 0.85) / j.w as f32 * 2.0 - 1.0 + c.shift[0]) * asp * th; let sy = (1.0 - (py as f32 + 0.5 + tr(v) * 0.85) / j.h as f32 * 2.0 + c.shift[1]) * th;
                let mut d = f + rt * sx + up * sy; let mut o = pos;
                if c.aperture > 0.0 { let (a, b) = r.f2(); let rr = a.sqrt() * c.aperture; let (s, cc) = (2.0 * PI * b).sin_cos(); let q = pos + d * c.focus; o = pos + rt * (rr * cc) + up * (rr * s); d = q - o; }
                let e = w.trace(o, d.norm(), &mut r); if !e.c.finite() { continue; }
                for (k, q) in [e.c.x, e.c.y, e.c.z, e.alb.x, e.alb.y, e.alb.z, e.n.x, e.n.y, e.n.z, e.z].iter().enumerate() { a[k] += *q as f64; } a[10] += if sm == 0 { e.m as f64 } else { 0.0 }; a[11] += (e.c.lum() as f64).powi(2); }
            let k = 1.0 / j.spp as f64; for q in 0..12 { unsafe { *(ptr as *mut f32).add((y * cw + x) * 12 + q) = if q == 10 { a[q] as f32 } else { (a[q] * k) as f32 }; } }
        } }
        let n = done.fetch_add(1, Ordering::Relaxed) + 1; let pc = n * 10 / (tx * ty); if pc > pr.swap(pc.max(pr.load(Ordering::Relaxed)), Ordering::Relaxed) { eprintln!("[tsumugi] {}0% {:.0}s", pc, t1.elapsed().as_secs_f32()); }
    });
    let mut b: Vec<u8> = Vec::with_capacity(img.len() * 4 + 16); for q in [0x4d494d54u32, cw as u32, ch as u32, 12] { b.extend_from_slice(&q.to_le_bytes()); } for q in &img { b.extend_from_slice(&q.to_le_bytes()); } std::fs::write(&j.out, b).unwrap();
    eprintln!("[tsumugi] done {}x{} {}spp {:.1}s", cw, ch, j.spp, t1.elapsed().as_secs_f32());
}
