// tsumugi — 実体だけを描く光輸送器。scene.json を読み、生の線形値(f32)を書き出す。
mod bvh; mod geom; mod mat; mod noise; mod rng; mod vec;
use geom::*; use mat::*; use rayon::prelude::*; use rng::*; use serde::Deserialize; use std::f32::consts::PI; use std::sync::atomic::{AtomicUsize, Ordering}; use vec::*;

#[derive(Deserialize)] struct Obj { file: String, mat: String, #[serde(default)] insts: Option<String>, #[serde(default = "one3")] tint: [f32; 3] }
fn one3() -> [f32; 3] { [1.0; 3] }
#[derive(Deserialize, Clone)] #[serde(default)] struct Light { p: [f32; 3], u: [f32; 3], v: [f32; 3], r: f32, le: [f32; 3], focus: f32, nee: bool, cam: bool, two: bool, edge: f32, wide: f32 }
impl Default for Light { fn default() -> Light { Light { p: [0.0; 3], u: [1.0, 0.0, 0.0], v: [0.0, 0.0, 1.0], r: 0.0, le: [1.0; 3], focus: 0.0, nee: true, cam: true, two: false, edge: 0.0, wide: 1.0 } } }
#[derive(Deserialize, Clone)] #[serde(default)] struct Env { up: [f32; 3], mid: [f32; 3], down: [f32; 3], fog: f32, fog_g: f32, fog_top: f32 }
impl Default for Env { fn default() -> Env { Env { up: [0.5; 3], mid: [0.4; 3], down: [0.2; 3], fog: 0.0, fog_g: 0.5, fog_top: 1e9 } } }
#[derive(Deserialize, Clone)] struct Cam { pos: [f32; 3], look: [f32; 3], #[serde(default = "upv")] up: [f32; 3], fov: f32, #[serde(default)] aperture: f32, #[serde(default)] focus: f32, #[serde(default)] shift: [f32; 2] }
fn upv() -> [f32; 3] { [0.0, 1.0, 0.0] }
#[derive(Deserialize)] struct Job { objects: Vec<Obj>, materials: std::collections::HashMap<String, Mat>, lights: Vec<Light>, #[serde(default)] env: Env, cam: Cam, w: usize, h: usize, #[serde(default = "crop0")] crop: [f32; 4], spp: u32, #[serde(default)] sample0: u32, out: String, #[serde(default)] mode: String, #[serde(default = "clamp0")] clamp: f32, #[serde(default = "depth0")] depth: u32, #[serde(default)] bake: Option<String> }
fn crop0() -> [f32; 4] { [0.0, 0.0, 1.0, 1.0] } fn clamp0() -> f32 { 12.0 } fn depth0() -> u32 { 48 }

struct Lt { p: V3, u: V3, v: V3, n: V3, area: f32, r: f32, le: V3, focus: f32, nee: bool, cam: bool, two: bool, uu: f32, vv: f32, edge: f32 }
impl Lt {
    /// 氷を抜けた光（集光模様）用：光源を k 倍に広げ放射を 1/k² に薄めた代役。総量を保ったまま輝点のノイズを減らす
    fn widened(l: &Light) -> Lt { let k = l.wide.max(1.0); let mut m = l.clone(); if l.r > 0.0 { m.r = l.r * k; } else { for q in 0..3 { m.p[q] = l.p[q] - (l.u[q] + l.v[q]) * 0.5 * (k - 1.0); m.u[q] = l.u[q] * k; m.v[q] = l.v[q] * k; } } for q in 0..3 { m.le[q] = l.le[q] / (k * k); } Lt::new(&m) }
    fn new(l: &Light) -> Lt { let (u, v) = (V3::from(l.u), V3::from(l.v)); let c = u.cross(v); let a = if l.r > 0.0 { 4.0 * PI * l.r * l.r } else { c.len() }; Lt { p: V3::from(l.p), u, v, n: c.norm(), area: a, r: l.r, le: V3::from(l.le), focus: l.focus, nee: l.nee, cam: l.cam, two: l.two, uu: u.len2(), vv: v.len2(), edge: l.edge } }
    #[inline(always)] fn rad(&self, c: f32, a: f32, b: f32) -> V3 { // c: 面の法線と射出方向の余弦
        let c = if self.two { c.abs() } else { c }; if c <= 0.0 { return ZERO; }
        let mut l = self.le; if self.focus > 0.0 { l = l * c.powf(self.focus); }
        if self.edge > 0.0 { let e = |x: f32| smooth(0.0, self.edge, x) * smooth(0.0, self.edge, 1.0 - x); l = l * (e(a) * e(b)); } l }
    /// 光線との交差： (t, 放射輝度, 面積pdf→立体角pdf)
    fn hit(&self, o: V3, d: V3, tmax: f32) -> Option<(f32, V3, f32)> {
        if self.r > 0.0 { let w = self.p - o; let b = w.dot(d); let q = (w - d * b).len2(); let k = self.r * self.r - q; if k <= 0.0 { return None; } let t = b - k.sqrt(); if t <= 1e-4 || t >= tmax { return None; }
            let d2 = w.len2(); let cm = (1.0 - self.r * self.r / d2).max(0.0).sqrt(); return Some((t, self.le, 1.0 / (2.0 * PI * (1.0 - cm).max(1e-9)))); }
        let c = d.dot(self.n); if c.abs() < 1e-7 { return None; } let t = (self.p - o).dot(self.n) / c; if t <= 1e-4 || t >= tmax { return None; }
        let q = o + d * t - self.p; let a = q.dot(self.u) / self.uu; let b = q.dot(self.v) / self.vv; if a < 0.0 || b < 0.0 || a > 1.0 || b > 1.0 { return None; }
        let l = self.rad(-c, a, b); if l.maxc() <= 0.0 { return if self.two { None } else { None }; } Some((t, l, t * t / (self.area * c.abs())))
    }
    fn sample(&self, o: V3, u: (f32, f32)) -> Option<(V3, f32, V3, f32)> { // dir, dist, Le, pdf
        if self.r > 0.0 { let w = self.p - o; let d2 = w.len2(); if d2 <= self.r * self.r { return None; } let cm = (1.0 - self.r * self.r / d2).max(0.0).sqrt(); let c = 1.0 - u.0 * (1.0 - cm); let s = (1.0 - c * c).max(0.0).sqrt(); let z = w.norm(); let (x, y) = onb(z); let (sp, cp) = (2.0 * PI * u.1).sin_cos(); let d = (x * (s * cp) + y * (s * sp) + z * c).norm(); let b = w.dot(d); let k = (self.r * self.r - (w - d * b).len2()).max(0.0).sqrt(); return Some((d, b - k, self.le, 1.0 / (2.0 * PI * (1.0 - cm).max(1e-9)))); }
        let q = self.p + self.u * u.0 + self.v * u.1 - o; let d2 = q.len2(); let t = d2.sqrt(); let d = q * (1.0 / t); let c = -d.dot(self.n); let l = self.rad(c, u.0, u.1); if l.maxc() <= 0.0 { return None; } Some((d, t, l, d2 / (self.area * c.abs())))
    }
    #[inline(always)] fn guess(&self, o: V3) -> f32 { if !self.nee { return 0.0; } let c = if self.r > 0.0 { self.p } else { self.p + (self.u + self.v) * 0.5 }; let w = o - c; let d2 = w.len2(); let k = if self.r > 0.0 { 0.25 } else { let c = w.dot(self.n) / d2.sqrt(); let c = if self.two { c.abs() } else { c }; (c + 0.3).max(0.02) }; self.le.lum() * self.area * k / (d2 + 0.25 * self.area) }
}
struct World { sc: Scene, mats: Vec<Mat>, lts: Vec<Lt>, lts2: Vec<Lt>, env: Env, clamp: f32, depth: u32, mode: u8 }
struct Out { c: V3, alb: V3, n: V3, z: f32, m: f32, }

fn cloud(m: &Mat, p: V3, seed: f32) -> f32 { // 氷の内部の白濁（微小気泡の濃度）。芯ほど濃い筋状
    if m.cloud <= 0.0 { return 1.0; } let q = v3(p.x, p.y * m.cloud_y, p.z) * m.cloud_f + v3(seed * 37.1, seed * 11.3, seed * 5.9);
    let w = noise::fbm(q * 0.6, 2); let n = noise::fbm(q + v3(w, w, w) * 1.6, 4); let k = smooth(-0.08, 0.38, n); let c = if m.clear[3] > 0.0 { smooth(m.clear[3] * 0.35, m.clear[3], (p - v3(m.clear[0], m.clear[1], m.clear[2])).len()) } else { 1.0 }; ((1.0 - m.cloud) + m.cloud * k * k * 3.2) * (0.04 + 0.96 * c)
}
fn hg(c: f32, g: f32) -> f32 { (1.0 - g * g) / (4.0 * PI * (1.0 + g * g - 2.0 * g * c).max(1e-6).powf(1.5)) }
fn hg_s(d: V3, g: f32, u: (f32, f32)) -> V3 { let c = if g.abs() < 1e-3 { 1.0 - 2.0 * u.0 } else { let s = (1.0 - g * g) / (1.0 - g + 2.0 * g * u.0); (1.0 + g * g - s * s) / (2.0 * g) }; let s = (1.0 - c * c).max(0.0).sqrt(); let (x, y) = onb(d); let (a, b) = (2.0 * PI * u.1).sin_cos(); (x * (s * b) + y * (s * a) + d * c).norm() }
/// 波長(0..1)→RGB重み。平均が1になる滑らかな帯
fn lam_rgb(l: f32) -> V3 { let g = |c: f32| { let mut s = 0.0; for k in -1..2 { let x = (l - c + k as f32) / 0.17; s += (-x * x).exp(); } s / 0.30132 }; v3(g(0.8333), g(0.5), g(0.1667)) }

impl World {
    fn env(&self, d: V3) -> V3 { let e = &self.env; let (u, m, w) = (V3::from(e.up), V3::from(e.mid), V3::from(e.down)); if d.y > 0.0 { m.lerp(u, d.y.powf(0.6)) } else { m.lerp(w, (-d.y).powf(0.5)) } }
    fn vis(&self, o: V3, d: V3, t: f32) -> bool { !self.sc.occluded(o, d, 1e-5, t, |m| self.mats[m as usize].shadow_skip) }
    /// 光源を一つ選び、方向と見込みを返す
    fn pick(&self, o: V3, r: &mut Rng) -> Option<(V3, f32, V3, f32)> {
        let mut w = [0.0f32; 96]; let n = self.lts.len().min(96); let mut s = 0.0; for i in 0..n { w[i] = self.lts[i].guess(o); s += w[i]; } if s <= 0.0 { return None; }
        let mut u = r.f() * s; let mut k = n - 1; for i in 0..n { if u < w[i] { k = i; break; } u -= w[i]; } if w[k] <= 0.0 { return None; }
        let q = self.lts[k].sample(o, r.f2())?; Some((q.0, q.1, q.2, q.3 * w[k] / s))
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

    fn trace(&self, o: V3, d: V3, r: &mut Rng) -> Out { self.trace_from(o, d, r, 0.0, true) }

    fn trace_from(&self, mut o: V3, mut d: V3, r: &mut Rng, pdf0: f32, cam0: bool) -> Out {
        let mut out = Out { c: ZERO, alb: ZERO, n: ZERO, z: 0.0, m: -1.0 };
        let mut beta = ONE; let mut inside: Option<(u32, u32)> = None; let mut pdf = pdf0; let mut no = o; // pdf=0 は鏡面経路（MISなし）
        let mut first = true; let mut lam: Option<f32> = None; let mut diff = 0; let mut cam_ray = cam0;
        let mut bounce = if cam0 { 0u32 } else { 1u32 }; let add = |out: &mut Out, c: V3, b: u32| { if c.finite() { let c = if b > 0 { let l = c.maxc(); if l > self.clamp { c * (self.clamp / l) } else { c } } else { c }; out.c += c; } };
        while bounce < self.depth {
            let h = self.sc.hit(o, d, 1e-6, 1e9); let mut tm = h.map_or(1e9, |x| x.t);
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
            if let Some((k, le, p)) = lh { let w = if pdf <= 0.0 || !self.lts[k].nee { 1.0 } else { let dt = (o + d * tm - no).len(); let c = p * (dt * dt) / (tm * tm).max(1e-12); let q = self.lpdf(no, k, if self.lts[k].r > 0.0 { p } else { c }); pdf * pdf / (pdf * pdf + q * q) };
                if first { out.alb = ONE; out.n = -d; out.z = tm; } add(&mut out, beta * le * w, bounce); break; }
            let h = match h { Some(h) => h, None => { if first { out.alb = v3(0.7, 0.7, 0.7); out.n = -d; out.z = 100.0; } add(&mut out, beta * self.env(d), bounce); break; } };
            let mut s = self.sc.surf(o, d, &h); let mut m = &self.mats[s.m as usize]; let mut rime = false; let fm;
            // 霜：氷の肌の一部は白い霜の薄層。覆い率の確率で霜か素肌かを選ぶ
            if m.kind == MK::Glass && s.front != m.cavity && (m.frost > 0.0 || s.aux[1] > 0.0) && inside.is_none() { if r.f() < (m.frost + s.aux[1]).clamp(0.0, 1.0) { rime = true; fm = Mat { kind: MK::Solid, col: m.frost_col, rough: 0.55, f0: 0.03, trans: 0.42, trans_col: m.frost_col, bump: m.bump, bump_f: m.bump_f, ..Mat::default() }; m = &fm; s.aux = [0.0; 4]; } }
            if cam_ray && m.cam_hide { o = s.p + d * 2e-5; continue; }
            self.bump(m, &mut s);
            let wo = -d;
            if m.emit[0] + m.emit[1] + m.emit[2] > 0.0 { add(&mut out, beta * V3::from(m.emit) * s.col, bounce); }
            if self.mode == 1 { // 粘土表示：形だけを見る
                let mut n = s.ns; if n.dot(wo) < 0.0 { n = -n; } let mut c = 0.0; for _ in 0..1 { let (t, b) = onb(n); let l = cos_hemi(r.f2()); let w = t * l.x + b * l.y + n * l.z; if self.vis(s.p + n * 2e-5, w, 0.6) { c = 0.4 + 0.25 * w.y; } } let k = n.dot(v3(-0.5, 0.65, 0.57)).max(0.0); let sh = if k > 0.0 && self.vis(s.p + n * 2e-5, v3(-0.5, 0.65, 0.57).norm(), 9.0) { k } else { 0.0 }; out.c = v3(0.9, 0.84, 0.78) * (sh * 0.75) + v3(0.42, 0.5, 0.62) * c; out.alb = ONE; out.n = n; out.z = h.t; out.m = s.m as f32; return out; }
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
                    let b = Bsdf::new(m, &s, wo); let n = b.n; let off = |w: V3| self.off(&s, w);
                    if let Some((w, t, le, pl)) = self.pick(s.p, r) { let (f, pb) = b.eval(w); if f.maxc() > 0.0 && self.vis(off(w), w, t - 1e-4) { let pb = if m.kind == MK::Skin { pb * 0.5 } else { pb }; add(&mut out, beta * f * le * (pl / (pl * pl + pb * pb)), bounce + 1); } }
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
    let mut files: Vec<String> = Vec::new(); let mut insts = Vec::new();
    for ob in &j.objects { let g = match files.iter().position(|f| *f == ob.file) { Some(k) => k, None => { files.push(ob.file.clone()); files.len() - 1 } }; let m = names.iter().position(|n| *n == ob.mat).unwrap_or_else(|| panic!("no material {}", ob.mat)) as u32; let tint = V3::from(ob.tint);
        match &ob.insts { None => insts.push(Inst { g: g as u32, m, fwd: M34([1.,0.,0.,0.,0.,1.,0.,0.,0.,0.,1.,0.]), inv: M34([1.,0.,0.,0.,0.,1.,0.,0.,0.,0.,1.,0.]), ident: true, tint, scale: 1.0, seed: 0.0 }),
            Some(f) => { let b = std::fs::read(f).unwrap(); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect(); // 12変換+3色
                for q in v.chunks_exact(15) { let mut m12 = [0.0; 12]; m12.copy_from_slice(&q[..12]); let f = M34(m12); let sc = f.dir(v3(1.0, 0.0, 0.0)).len(); insts.push(Inst { g: g as u32, m, fwd: f, inv: f.inv(), ident: false, tint: tint * v3(q[12], q[13], q[14]), scale: sc, seed: 0.0 }); } } } }
    let geoms: Vec<Geom> = files.iter().map(|f| Geom::load(f)).collect();
    let np: usize = geoms.iter().map(|g| g.idx.len() + g.seg.len() + if g.seg.is_empty() { g.cp.len() } else { 0 }).sum();
    eprintln!("[tsumugi] {} objects, {} instances, {:.2}M primitives, load+bvh {:.1}s", files.len(), insts.len(), np as f64 / 1e6, t0.elapsed().as_secs_f32());
    let sc = Scene::new(geoms, insts); let w = World { sc, mats, lts: j.lights.iter().map(Lt::new).collect(), lts2: j.lights.iter().map(Lt::widened).collect(), env: j.env.clone(), clamp: j.clamp, depth: j.depth, mode: match j.mode.as_str() { "clay" => 1, "normal" => 2, _ => 0 } };
    if let Some(f) = &j.bake { bake(&w, f, &j.out, j.spp); return; }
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

/// 焼き込み：入力は点ごとに f32×8（位置・法線・探り幅・種類）。出力は f32×4（放射照度/π の RGB と厚み）。
/// 種類 0=面（法線側の半球）, 1=両面の平均（薄布）, 2=全方向（糸・粒。探り幅=自分の半径）, 3=両面の明るい方（葉）
fn bake(w: &World, file: &str, out: &str, spp: u32) {
    let b = std::fs::read(file).unwrap(); let v: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect();
    let n = v.len() / 8; let t0 = std::time::Instant::now(); let done = AtomicUsize::new(0);
    let res: Vec<[f32; 4]> = (0..n).into_par_iter().with_min_len(64).map(|i| {
        let q = &v[i * 8..i * 8 + 8]; let p0 = v3(q[0], q[1], q[2]); let nn = v3(q[3], q[4], q[5]).norm(); let m = q[6]; let kind = q[7] as u32;
        // 簡略化で面が元の面より内側に入った点は、外から探り直して元の面の上へ戻す
        let mut p = p0; if kind == 0 && m > 0.0 { if let Some(h) = w.sc.hit(p0 + nn * m, -nn, 1e-6, m * 2.0) { let s = w.sc.surf(p0 + nn * m, -nn, &h); if !s.curve { p = s.p; } } }
        let p = p + nn * (if kind == 2 { 0.0 } else { 3e-5 });
        let mut thick = 0.0f32; if kind == 0 { let o = p - nn * 2e-4; thick = w.sc.hit(o, -nn, 1e-4, 1.0).map_or(0.6, |h| h.t + 2e-4); }
        let mut sum = ZERO; let mut sum2 = ZERO;
        for sm in 0..spp {
            let mut r = Rng::new(i as u32, sm);
            let side = match kind { 0 => nn, 1 | 3 => if sm % 2 == 0 { nn } else { -nn }, _ => { let z = 1.0 - 2.0 * r.f(); let ph = 2.0 * PI * r.f(); let s = (1.0 - z * z).max(0.0).sqrt(); v3(s * ph.cos(), s * ph.sin(), z) } };
            let o = p + side * (if kind == 2 { m * 1.08 + 2e-5 } else { 0.0 });
            let mut c = ZERO;
            // 直接光
            if let Some((dir, t, le, pl)) = w.pick(o, &mut r) { let cs = dir.dot(side); if cs > 0.0 && w.vis(o, dir, t - 1e-4) { let pb = cs / PI; c += le * (pb * pl / (pl * pl + pb * pb)); } }
            // 間接光
            let l = cos_hemi(r.f2()); let (t, bb) = onb(side); let dir = (t * l.x + bb * l.y + side * l.z).norm();
            c += w.trace_from(o, dir, &mut r, (l.z / PI).max(1e-4), false).c;
            if c.finite() { let lm = c.maxc(); if lm > 14.0 { c = c * (14.0 / lm); } if kind == 3 && sm % 2 == 1 { sum2 += c; } else { sum += c; } }
        }
        let mut k = 1.0 / spp as f32; if kind == 3 { if sum2.lum() > sum.lum() { sum = sum2; } k *= 2.0; } let k2 = done.fetch_add(1, Ordering::Relaxed) + 1; if k2 % (n / 10).max(1) == 0 { eprintln!("[bake] {}/{} {:.0}s", k2, n, t0.elapsed().as_secs_f32()); }
        [sum.x * k, sum.y * k, sum.z * k, thick]
    }).collect();
    let mut o: Vec<u8> = Vec::with_capacity(n * 16); for q in &res { for x in q { o.extend_from_slice(&x.to_le_bytes()); } } std::fs::write(out, o).unwrap();
    eprintln!("[bake] done {} points {}spp {:.1}s", n, spp, t0.elapsed().as_secs_f32());
}
