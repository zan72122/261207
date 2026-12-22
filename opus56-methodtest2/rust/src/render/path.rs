//! 経路追跡。次イベント推定 + MIS、媒質内散乱、肌の内部ランダムウォーク。
use super::bsdf::*;
use super::scene::*;
use crate::color::*;
use crate::math::*;
use crate::rng::*;

#[derive(Copy, Clone, Debug)]
pub struct Opts {
    pub max_depth: u32,
    pub clamp: f32,
    pub sss: bool,
    pub haze: bool,
}
#[derive(Copy, Clone, Debug, Default)]
pub struct PathOut {
    pub c: Rgb,
    pub haze: Rgb,
    pub albedo: Rgb,
    pub normal: V3,
    pub depth: f32,
}

#[derive(Copy, Clone)]
struct Stack {
    m: [MedId; 6],
    n: usize,
}
impl Stack {
    fn new() -> Stack {
        Stack { m: [MedId(0); 6], n: 0 }
    }
    fn top(&self) -> Option<MedId> {
        (self.n > 0).then(|| self.m[self.n - 1])
    }
    fn holds(&self, m: MedId) -> bool {
        self.m[..self.n].contains(&m)
    }
    fn push(&mut self, m: MedId) {
        if self.n < 6 {
            self.m[self.n] = m;
            self.n += 1;
        }
    }
    fn remove(&mut self, m: MedId) {
        if let Some(i) = self.m[..self.n].iter().rposition(|x| *x == m) {
            self.m.copy_within(i + 1..self.n, i);
            self.n -= 1;
        }
    }
}
/// 直前に NEE をした頂点
#[derive(Copy, Clone)]
struct Last {
    p: V3,
    pdf: f32,
}
/// 光の当たり方の状態。型で場合分けし、二重計上を防ぐ。
#[derive(Copy, Clone)]
enum Owner {
    /// カメラから鏡面だけを通ってきた。灯りに当たれば全部数える
    Free,
    /// 直前の頂点で NEE をした。灯りに当たれば MIS で分け合う
    Mis(Last),
    /// NEE 済み頂点のあと屈折面を越えた。直進近似の NEE が計上済みなので数えない
    Counted,
}

pub struct Tracer<'a> {
    pub s: &'a Scene,
    pub o: Opts,
}
impl<'a> Tracer<'a> {
    /// 灯りを重みで選ぶ
    fn pick(&self, p: V3, u: f32) -> Option<(LightId, f32)> {
        let vis = self.s.grid.as_ref().map(|g| g.vis(p));
        let mut w = [0.0f32; 64];
        let n = self.s.lights.len();
        assert!(n <= 64, "灯りは64個まで");
        let mut sum = 0.0;
        for i in 0..n {
            w[i] = self.s.lights[i].estimate(p) * vis.map_or(1.0, |v| v[i]);
            sum += w[i];
        }
        if sum <= 0.0 {
            return None;
        }
        let mut x = u * sum;
        for (i, &wi) in w[..n].iter().enumerate() {
            if x < wi {
                return Some((LightId(i as u32), wi / sum));
            }
            x -= wi;
        }
        let i = w[..n].iter().rposition(|&a| a > 0.0)?;
        Some((LightId(i as u32), w[i] / sum))
    }
    fn pick_pdf(&self, p: V3, l: LightId) -> f32 {
        let vis = self.s.grid.as_ref().map(|g| g.vis(p));
        let mut sum = 0.0;
        let mut me = 0.0;
        for (i, li) in self.s.lights.iter().enumerate() {
            let w = li.estimate(p) * vis.map_or(1.0, |v| v[i]);
            sum += w;
            if i == l.0 as usize {
                me = w
            }
        }
        if sum > 0.0 { me / sum } else { 0.0 }
    }
    /// 直接光。`f(wi)` は f*|cos| と pdf、`off(wi)` は出発点。
    /// `through`: 太陽光が氷を直進で抜けるとみなすか（媒質内の頂点だけ true）
    fn nee(&self, p: V3, s: &mut Sampler, through: bool, off: impl Fn(V3) -> V3, f: impl Fn(V3) -> (Rgb, f32)) -> Rgb {
        let Some((id, pp)) = self.pick(p, s.d1()) else { return Rgb::ZERO };
        let l = &self.s.lights[id.0 as usize];
        let Some(ls) = l.sample(p, s.d2()) else { return Rgb::ZERO };
        let (v, bp) = f(ls.wi);
        if v.is_zero() {
            return Rgb::ZERO;
        }
        let ray = Ray { o: off(ls.wi), d: ls.wi, tmin: 0.0, tmax: ls.dist * 0.9999 };
        let sun = matches!(l.shape, LightShape::Sun { .. });
        let tr = if sun && !through && self.s.photons.is_some() { self.s.transmit_solid(&ray) } else { self.s.transmit(&ray) };
        if tr.is_zero() {
            return Rgb::ZERO;
        }
        let lp = ls.pdf * pp;
        // 太陽は BSDF 側では拾わない
        let w = if sun { 1.0 } else { lp * lp / (lp * lp + bp * bp) };
        v * ls.le * tr * (w / lp)
    }
    /// 光線と可視の灯りの交差
    fn hit_light(&self, r: &Ray, tmax: f32, cam: bool) -> Option<(LightId, f32, f32, Rgb)> {
        let mut best = None;
        let mut tm = tmax;
        for (i, l) in self.s.lights.iter().enumerate() {
            if cam && !l.visible {
                continue;
            }
            match &l.shape {
                LightShape::Quad { p, eu, ev, n, area } => {
                    let c = -r.d.dot(*n);
                    if c <= 1e-4 {
                        continue;
                    }
                    let t = (*p - r.o).dot(*n) / -c;
                    if t <= 1e-4 || t >= tm {
                        continue;
                    }
                    let q = r.at(t) - *p;
                    let (u, v) = (q.dot(*eu) / eu.len2(), q.dot(*ev) / ev.len2());
                    if !(0.0..=1.0).contains(&u) || !(0.0..=1.0).contains(&v) {
                        continue;
                    }
                    tm = t;
                    let k = l.tex.as_ref().map_or(1.0, |f| f(u, v));
                    best = Some((LightId(i as u32), t, t * t / (c * area), l.emit.get() * k * if cam { l.seen } else { l.glossy }));
                }
                LightShape::Sphere { c, r: rad } => {
                    let oc = r.o - *c;
                    let b = oc.dot(r.d);
                    let q = oc.len2() - rad * rad;
                    let disc = b * b - q;
                    if disc <= 0.0 || q <= 0.0 {
                        continue;
                    }
                    let t = -b - disc.sqrt();
                    if t <= 1e-4 || t >= tm {
                        continue;
                    }
                    tm = t;
                    let cm = (1.0 - (rad * rad / oc.len2()).min(0.999)).sqrt();
                    best = Some((LightId(i as u32), t, 1.0 / (TAU * (1.0 - cm)).max(1e-9), l.emit.get()));
                }
                LightShape::Sun { .. } => {}
            }
        }
        best
    }

    pub fn li(&self, ray: Ray, spread: f32, s: &mut Sampler) -> PathOut {
        let mut out = PathOut { depth: 1e4, ..Default::default() };
        let mut ray = ray;
        let mut beta = Rgb::ONE;
        let mut own = Owner::Free;
        let mut st = Stack::new();
        let mut depth = 0u32;
        let mut first = true; // AOV 未記録
        let mut cam = true; // まだ一度も曲がっていない
        let mut dist = 0.0;
        let mut min_rough = 0.0f32;
        let mut lam: Option<f32> = None;
        let mut bounced = false; // 拡散頂点を通ったか（明るさの上限をかける）
        let mut guard = 0;
        macro_rules! add {
            ($e:expr) => {{
                let e: Rgb = beta * $e;
                if e.is_finite() {
                    let m = e.max_e();
                    let lim = if bounced { self.o.clamp } else { self.o.clamp * 8.0 };
                    out.c += if m > lim { e * (lim / m) } else { e };
                }
            }};
        }
        loop {
            guard += 1;
            if guard > 400 {
                break;
            }
            let h = self.s.trace(&ray, cam);
            let mut t_end = h.t;
            let lh = self.hit_light(&ray, h.t, cam);
            if let Some(l) = &lh {
                t_end = l.1;
            }
            // もや（カメラから最初の面まで、1回散乱）
            if cam && self.o.haze && st.n == 0 && dist == 0.0 {
                if let Some((sig, tint)) = &self.s.haze {
                    let tm = t_end.min(60.0);
                    let t = tm * s.d1();
                    let p = ray.at(t);
                    let d = ray.d;
                    let phase = |wi: V3| 0.65 * hg(d.dot(wi), 0.55) + 0.35 * hg(d.dot(wi), -0.1);
                    // 全体の霞は控えめに、太陽の光条だけをはっきり見せる
                    let mut e = self.nee(p, s, true, |_| p, |wi| (Rgb::splat(phase(wi)), phase(wi))) * 0.45;
                    let u = s.d2();
                    if let Some(ls) = self.s.lights.iter().find(|l| matches!(l.shape, LightShape::Sun { .. })).and_then(|l| l.sample(p, u)) {
                        let r = Ray { o: p, d: ls.wi, tmin: 0.0, tmax: ls.dist * 0.9999 };
                        e += ls.le * self.s.transmit(&r) * (phase(ls.wi) * 3.0 / ls.pdf);
                    }
                    let e = e * tint.get() * (*sig * tm);
                    if e.is_finite() {
                        let m = e.max_e();
                        out.haze += if m > 3.0 { e * (3.0 / m) } else { e };
                    }
                }
            }
            // 媒質の中
            if let Some(mid) = st.top() {
                let m = &self.s.meds[mid.0 as usize];
                let sm = m.scatter.max_e();
                let mut scattered = None;
                if sm > 0.0 && t_end.is_finite() {
                    // デルタ追跡（吸収は重みで扱う）
                    let mut t = 0.0;
                    loop {
                        t -= (1.0 - s.raw()).ln() / sm;
                        if t >= t_end {
                            break;
                        }
                        let k = m.density.as_ref().map_or(1.0, |f| f(ray.at(t)));
                        if s.raw() < k {
                            scattered = Some(t);
                            break;
                        }
                    }
                }
                let tl = scattered.unwrap_or(t_end.min(100.0));
                beta *= (m.absorb * -tl).exp();
                if let Some(t) = scattered {
                    beta *= m.scatter / sm;
                    let p = ray.at(t);
                    let d = ray.d;
                    depth += 1;
                    if depth > self.o.max_depth {
                        break;
                    }
                    bounced = true;
                    add!(self.nee(p, s, true, |_| p, |wi| {
                        let ph = hg(d.dot(wi), m.g);
                        (Rgb::splat(ph), ph)
                    }));
                    let u = s.d2();
                    let wi = hg_sample(d, m.g, u);
                    own = Owner::Mis(Last { p, pdf: hg(d.dot(wi), m.g) });
                    ray = Ray::new(p, wi);
                    cam = false;
                    dist += t;
                    if first {
                        // 氷の中の濁りは氷そのものの色として記録
                        out.albedo = Rgb::splat(0.8);
                        out.normal = -d;
                        out.depth = dist;
                        first = false;
                    }
                    if !self.roulette(&mut beta, depth, s) {
                        break;
                    }
                    continue;
                }
            }
            if let Some((id, _, lp, le)) = lh {
                if first {
                    out.albedo = Rgb::ONE;
                    out.normal = -ray.d;
                    out.depth = dist + t_end;
                }
                match own {
                    Owner::Free => add!(le),
                    Owner::Mis(l) => {
                        let lp = lp * self.pick_pdf(l.p, id);
                        add!(le * (l.pdf * l.pdf / (l.pdf * l.pdf + lp * lp)))
                    }
                    Owner::Counted => {}
                }
                break;
            }
            if !h.ok() {
                if let Some(b) = &self.s.back {
                    add!(b(ray.d).get());
                }
                break;
            }
            let foot = spread * (dist + h.t);
            let hit = self.s.resolve(&ray, &h, foot);
            let mut mat = hit.mat;
            while let Material::Blend(f, a, b) = &self.s.mats[mat.0 as usize] {
                mat = if s.raw() < f(&hit) { *a } else { *b };
            }
            let ff = |n: V3| if hit.front { n } else { -n };
            match &self.s.mats[mat.0 as usize] {
                Material::Light(_) => {
                    // 灯体の装飾メッシュ。素通し
                    ray = Ray::new(offset(hit.p, hit.ng, ray.d), ray.d);
                    continue;
                }
                Material::Opaque(f) => {
                    let mut m = f(&hit);
                    if m.opacity < 1.0 && s.raw() >= m.opacity {
                        ray = Ray::new(offset(hit.p, hit.ng, ray.d), ray.d);
                        dist += h.t;
                        continue;
                    }
                    m.rough = m.rough.max(min_rough);
                    let ng = ff(hit.ng);
                    let ns = bend(ff(m.ns), ng, hit.wo);
                    let fr = Frame::from_nt(ns, m.tan);
                    let wo = fr.to_local(hit.wo);
                    dist += h.t;
                    if first {
                        out.albedo = m.base.get().lerp(Rgb::ONE, 0.25 * m.metal);
                        out.normal = ns;
                        out.depth = dist;
                        first = false;
                    }
                    add!(m.emit.get());
                    depth += 1;
                    if depth > self.o.max_depth {
                        break;
                    }
                    let direct = self.nee(
                        hit.p,
                        s,
                        false,
                        |wi| offset(hit.p, ng, wi),
                        |wi| {
                            let l = fr.to_local(wi);
                            // 陰影法線と幾何法線の食い違いによる光漏れを防ぐ
                            if l.z * wi.dot(ng) <= 0.0 { (Rgb::ZERO, 0.0) } else { m.eval(wo, l) }
                        },
                    );
                    let was = bounced;
                    add!(direct);
                    if let Some(pm) = &self.s.photons {
                        if !was || depth <= 3 {
                            add!(m.base.get() * (1.0 - m.metal) * pm.irradiance(hit.p, ng) * (1.0 / PI));
                        }
                    }
                    let (uc, u) = (s.d1(), s.d2());
                    let Some(sm) = m.sample(wo, uc, u) else { break };
                    let wi = fr.to_world(sm.wi);
                    if wi.dot(ng) * sm.wi.z <= 0.0 {
                        break;
                    }
                    beta *= sm.w;
                    own = Owner::Mis(Last { p: hit.p, pdf: sm.pdf });
                    ray = Ray::new(offset(hit.p, ng, wi), wi);
                    cam = false;
                    bounced = true;
                    min_rough = min_rough.max((m.rough * 0.6).min(0.35));
                }
                Material::Hair(f) => {
                    let m = f(&hit);
                    dist += h.t;
                    // x=毛の向き, z=見ている側
                    let x = hit.tan;
                    let z = (hit.wo - x * hit.wo.dot(x)).norm();
                    let fr = Frame { u: x, v: z.cross(x), w: z };
                    let hb = Hair { h: hit.h, sigma_a: Hair::sigma_from(m.color, m.beta_n), beta_m: m.beta_m, beta_n: m.beta_n, alpha: m.alpha };
                    let ev = hb.prepare(fr.to_local(hit.wo));
                    if first {
                        out.albedo = m.color.get();
                        out.normal = z;
                        out.depth = dist;
                        first = false;
                    }
                    depth += 1;
                    if depth > self.o.max_depth + 12 {
                        break;
                    }
                    let axis = hit.p - hit.ng * hit.rad;
                    let r = hit.rad * 1.05 + 1e-6;
                    add!(self.nee(hit.p, s, false, |wi| axis + perp(wi, x) * r, |wi| ev.eval(fr.to_local(wi))));
                    let (uc, u, un) = (s.d1(), s.d2(), s.d1());
                    let Some(sm) = ev.sample(uc, u, un) else { break };
                    let wi = fr.to_world(sm.wi);
                    beta *= sm.w;
                    own = Owner::Mis(Last { p: hit.p, pdf: sm.pdf });
                    ray = Ray::new(axis + perp(wi, x) * r, wi);
                    cam = false;
                    bounced = true;
                    min_rough = min_rough.max(0.2);
                }
                Material::Skin(f) => {
                    let m = f(&hit);
                    dist += h.t;
                    let ng = ff(hit.ng);
                    let ns = bend(ff(m.ns), ng, hit.wo);
                    let fr = Frame::from_n(ns);
                    let wo = fr.to_local(hit.wo);
                    if first {
                        out.albedo = m.albedo.get();
                        out.normal = ns;
                        out.depth = dist;
                        first = false;
                    }
                    depth += 1;
                    if depth > self.o.max_depth || wo.z <= 1e-4 {
                        break;
                    }
                    let sk = SkinSpec::new(&m, min_rough);
                    add!(self.nee(hit.p, s, false, |wi| offset(hit.p, ng, wi), |wi| {
                        if wi.dot(ng) <= 0.0 { (Rgb::ZERO, 0.0) } else { sk.eval(wo, fr.to_local(wi)) }
                    }));
                    let fre = sk.fresnel(wo.z);
                    let ps = (fre * 1.5 + 0.08).min(0.6);
                    if s.d1() < ps {
                        let (uc, u) = (s.d1(), s.d2());
                        let Some(sm) = sk.sample(wo, uc, u) else { break };
                        let wi = fr.to_world(sm.wi);
                        if wi.dot(ng) <= 0.0 {
                            break;
                        }
                        beta *= sm.w / ps;
                        own = Owner::Mis(Last { p: hit.p, pdf: sm.pdf });
                        ray = Ray::new(offset(hit.p, ng, wi), wi);
                        cam = false;
                        bounced = true;
                    } else {
                        beta *= (1.0 - fre) / (1.0 - ps);
                        let (xp, xn) = if self.o.sss && depth <= 3 && hit.front {
                            match self.walk_skin(&hit, ns, &m, &mut beta, s) {
                                Some(x) => x,
                                None => break,
                            }
                        } else {
                            beta *= m.albedo.get();
                            (hit.p, ns)
                        };
                        bounced = true;
                        // 出口はランバート面
                        add!(self.nee(xp, s, false, |wi| offset(xp, xn, wi), |wi| {
                            let c = wi.dot(xn);
                            if c <= 0.0 { (Rgb::ZERO, 0.0) } else { (Rgb::splat(c / PI), c / PI) }
                        }));
                        if let Some(pm) = &self.s.photons {
                            // 光子の粗さが肌では色斑に見えるので控えめに
                            add!(pm.irradiance(xp, xn) * (0.25 / PI));
                        }
                        let l = cos_hemi(s.d2());
                        let wi = Frame::from_n(xn).to_world(l);
                        own = Owner::Mis(Last { p: xp, pdf: l.z / PI });
                        ray = Ray::new(offset(xp, xn, wi), wi);
                        cam = false;
                        min_rough = min_rough.max(0.3);
                    }
                }
                Material::Glass { surf, med } => {
                    // 同じ氷どうしが重なった内側の面は存在しないものとして素通しする
                    let mut inner = st;
                    if hit.front { inner.push(*med) } else { inner.remove(*med) }
                    if st.holds(*med) && inner.holds(*med) {
                        st = inner;
                        ray = Ray::new(offset(hit.p, hit.ng, ray.d), ray.d);
                        dist += h.t;
                        continue;
                    }
                    let mut g = surf(&hit);
                    dist += h.t;
                    g.rough = if g.rough < 0.035 && min_rough < 0.1 { g.rough } else { g.rough.max(min_rough) };
                    let ng = ff(hit.ng);
                    let ns = bend(ff(g.ns), ng, hit.wo);
                    let fr = Frame::from_n(ns);
                    let wo = fr.to_local(hit.wo);
                    if first && (g.frost > 0.35 || g.rough > 0.3 || guard > 2) {
                        out.albedo = g.frost_col.get().lerp(Rgb::splat(0.9), 1.0 - g.frost);
                        out.normal = ns;
                        out.depth = dist;
                        first = false;
                    }
                    if first && guard == 1 {
                        out.albedo = Rgb::splat(0.9);
                        out.normal = ns;
                        out.depth = dist;
                    }
                    if wo.z <= 1e-4 {
                        break;
                    }
                    // 霜の層
                    if g.frost > 0.0 && s.raw() < g.frost {
                        depth += 1;
                        if depth > self.o.max_depth {
                            break;
                        }
                        let col = g.frost_col.get();
                        let back = g.frost_back;
                        let thru = true;
                        add!(self.nee(hit.p, s, thru, |wi| offset(hit.p, ng, wi), |wi| {
                            let c = wi.dot(ns);
                            if c * wi.dot(ng) <= 0.0 {
                                (Rgb::ZERO, 0.0)
                            } else {
                                let k = if c > 0.0 { 1.0 - back } else { back } * c.abs() / PI;
                                (col * k, k)
                            }
                        }));
                        let l = cos_hemi(s.d2());
                        let down = s.raw() < back;
                        let l = if down { -l } else { l };
                        let wi = fr.to_world(l);
                        if wi.dot(ng) * l.z <= 0.0 {
                            break;
                        }
                        beta *= col;
                        let pdf = l.z.abs() / PI * if down { back } else { 1.0 - back };
                        own = Owner::Mis(Last { p: hit.p, pdf });
                        if down {
                            if hit.front { st.push(*med) } else { st.remove(*med) }
                        }
                        ray = Ray::new(offset(hit.p, ng, wi), wi);
                        cam = false;
                        bounced = true;
                        if first {
                            out.albedo = col;
                            out.normal = ns;
                            out.depth = dist;
                            first = false;
                        }
                        min_rough = min_rough.max(0.25);
                        if !self.roulette(&mut beta, depth, s) {
                            break;
                        }
                        continue;
                    }
                    // 出入りする媒質の屈折率
                    let ior_of = |m: Option<MedId>| m.map_or(1.0, |m| self.s.meds[m.0 as usize].ior);
                    let n1 = ior_of(st.top());
                    let mut st2 = st;
                    if hit.front {
                        st2.push(*med)
                    } else {
                        st2.remove(*med)
                    }
                    let mut n2 = ior_of(st2.top());
                    let mut n1 = n1;
                    // 宝石などの分散：波長を1つに決める
                    let disp = g.ior - self.s.meds[med.0 as usize].ior;
                    if disp > 0.0 && !bounced {
                        let l = *lam.get_or_insert_with(|| {
                            let l = s.raw();
                            beta *= super::photon::spectrum(l);
                            l
                        });
                        let d = disp * (l - 0.45);
                        if hit.front { n2 += d } else { n1 += d }
                    }
                    let eta = n2 / n1;
                    // 反射側だけ NEE（透過側は面光源が大きいので BSDF 標本化に任せる）
                    if matches!(own, Owner::Free) && hit.front {
                        let gg = Dielectric { rough: g.rough.max(0.09), ..g };
                        let smooth = g.smooth();
                        if let Some((id, pp)) = self.pick(hit.p, s.d1()) {
                            let l = &self.s.lights[id.0 as usize];
                            let sun = matches!(l.shape, LightShape::Sun { .. });
                            // 鏡面なら太陽の煌めきだけを擬似的な粗さで拾う
                            if sun || !smooth {
                                if let Some(ls) = l.sample(hit.p, s.d2()) {
                                    let w = fr.to_local(ls.wi);
                                    if w.z > 0.0 && ls.wi.dot(ng) > 0.0 {
                                        let (v, bp) = gg.eval(wo, w, eta);
                                        if !v.is_zero() {
                                            let r = Ray { o: offset(hit.p, ng, ls.wi), d: ls.wi, tmin: 0.0, tmax: ls.dist * 0.9999 };
                                            let tr = self.s.transmit(&r);
                                            let lp = ls.pdf * pp;
                                            let mw = if sun { 1.0 } else { lp * lp / (lp * lp + bp * bp) };
                                            add!(v * ls.le * tr * (mw / lp));
                                        }
                                    }
                                }
                            }
                        }
                    }
                    let (uc, u) = (s.d1(), s.d2());
                    let Some(sm) = g.sample(wo, uc, u, eta) else { break };
                    let mut wi = fr.to_world(sm.wi);
                    if wi.dot(ng) * sm.wi.z <= 0.0 {
                        if sm.transmit {
                            break;
                        }
                        // さざ波の法線では反射が面の下へ向く浅い角度: 打ち切ると黒い点になるので、面そのもので反射させる
                        wi = (ng * (2.0 * hit.wo.dot(ng)) - hit.wo).norm();
                        if wi.dot(ng) <= 0.0 {
                            break;
                        }
                    }
                    beta *= sm.w;
                    own = match own {
                        Owner::Free if !sm.transmit && !sm.delta && hit.front => Owner::Mis(Last { p: hit.p, pdf: sm.pdf }),
                        Owner::Free => Owner::Free,
                        _ => Owner::Counted,
                    };
                    if sm.transmit {
                        st = st2;
                    }
                    ray = Ray::new(offset(hit.p, ng, wi), wi);
                    cam = false;
                    depth += (guard % 2) as u32; // 屈折は深さの消費を半分に
                    if depth > self.o.max_depth + 6 {
                        break;
                    }
                }
                Material::Blend(..) => unreachable!("混合は上で解決済み"),
            }
            if !self.roulette(&mut beta, depth, s) {
                break;
            }
        }
        out
    }
    #[inline]
    fn roulette(&self, beta: &mut Rgb, depth: u32, s: &mut Sampler) -> bool {
        let m = beta.max_e();
        if !(m > 1e-4) {
            return false;
        }
        if depth > 3 {
            let q = m.min(0.96);
            if s.raw() >= q {
                return false;
            }
            *beta = *beta / q;
        }
        true
    }
    /// 肌の中のランダムウォーク。出口の位置と法線を返す
    fn walk_skin(&self, hit: &Hit, ns: V3, m: &Skin, beta: &mut Rgb, s: &mut Sampler) -> Option<(V3, V3)> {
        // Chiang 2016: 見た目の色 → 単一散乱アルベド
        let a = m.albedo.get();
        let alpha = a.map(|a| 1.0 - (-5.09406 * a + 2.61188 * a * a - 4.31805 * a * a * a).exp());
        let sc = a.map(|a| 1.9 - a + 3.5 * sq(a - 0.8));
        let st = rgb(1.0 / (m.mfp.r * sc.r), 1.0 / (m.mfp.g * sc.g), 1.0 / (m.mfp.b * sc.b));
        let l = cos_hemi(s.d2());
        let mut d = -Frame::from_n(ns).to_world(l);
        if d.dot(hit.ng) >= 0.0 {
            return None;
        }
        let mut p = offset(hit.p, hit.ng, d);
        // 色チャネルの選択は寄与で重み付け。確率は一様混合の MIS
        let mut b = *beta;
        for i in 0..256 {
            let sum = b.r + b.g + b.b;
            if !(sum > 0.0) {
                return None;
            }
            let pc = b / sum;
            let x = s.raw();
            let ch = if x < pc.r { 0 } else if x < pc.r + pc.g { 1 } else { 2 };
            let t = -(1.0 - s.raw()).ln() / st.get(ch);
            let r = Ray { o: p, d, tmin: 0.0, tmax: t };
            let h = self.s.trace_inst(&r, hit.inst);
            if h.ok() && h.t < t {
                let e = (st * -h.t).exp();
                let pdf = pc.r * e.r + pc.g * e.g + pc.b * e.b;
                b = b * e / pdf;
                let x = self.s.resolve(&r, &h, hit.foot);
                *beta = b;
                if x.front {
                    // 薄い所などで外側から当たった（内側面の逆転）。そのまま抜ける
                    return Some((x.p, x.ng));
                }
                return Some((x.p, x.ns));
            }
            let e = st * (st * -t).exp();
            let pdf = pc.r * e.r + pc.g * e.g + pc.b * e.b;
            b = b * alpha * e / pdf;
            p = r.at(t);
            d = uniform_sphere(v2(s.raw(), s.raw()));
            if i > 24 {
                let q = (b.max_e() / beta.max_e().max(1e-9)).min(0.95);
                if s.raw() >= q {
                    return None;
                }
                b = b / q;
            }
        }
        None
    }
}
/// 毛の軸に垂直な成分の向き
#[inline]
fn perp(w: V3, x: V3) -> V3 {
    (w - x * w.dot(x)).norm()
}
/// 陰影法線が視線の裏を向かないよう起こす
#[inline]
fn bend(ns: V3, ng: V3, wo: V3) -> V3 {
    let c = ns.dot(wo);
    if c > 0.02 && ns.dot(ng) > 0.05 {
        return ns;
    }
    let n = ns.lerp(ng, 0.5).norm();
    let c = n.dot(wo);
    if c > 0.02 { n } else { (n + wo * (0.03 - c)).norm() }
}
/// 肌の鏡面（二重ローブ＋濡れ）
struct SkinSpec {
    a: Ggx,
    b: Ggx,
    mix: f32,
    f0: f32,
    coat: f32,
    c: Ggx,
}
impl SkinSpec {
    fn new(m: &Skin, mr: f32) -> SkinSpec {
        SkinSpec {
            a: Ggx::iso(m.rough.max(mr)),
            b: Ggx::iso(m.rough2.max(mr)),
            mix: m.mix2,
            f0: 0.028 * m.spec,
            coat: m.coat,
            c: Ggx::iso(m.coat_rough.max(mr)),
        }
    }
    fn fresnel(&self, c: f32) -> f32 {
        let k = (1.0 - c).powi(5);
        (self.f0 + (1.0 - self.f0) * k * 0.6 + self.coat * (0.04 + 0.5 * k)).min(1.0)
    }
    fn w(&self) -> [f32; 3] {
        let c = 0.5 * self.coat;
        [(1.0 - c) * (1.0 - self.mix), (1.0 - c) * self.mix, c]
    }
    fn eval(&self, wo: V3, wi: V3) -> (Rgb, f32) {
        if wi.z <= 1e-5 || wo.z <= 1e-5 {
            return (Rgb::ZERO, 0.0);
        }
        let h = (wo + wi).norm();
        let k = (1.0 - wi.dot(h).clamp(0.0, 1.0)).powi(5);
        let f = self.f0 + (1.0 - self.f0) * k;
        let one = |g: &Ggx| (g.d(h) * g.g2(wo, wi) / (4.0 * wo.z), g.pdf_h(wo, h) / (4.0 * wo.dot(h)).max(1e-6));
        let (a, b, c) = (one(&self.a), one(&self.b), one(&self.c));
        let w = self.w();
        let v = f * (a.0 * (1.0 - self.mix) + b.0 * self.mix) + self.coat * (0.04 + 0.96 * k) * c.0;
        (Rgb::splat(v), a.1 * w[0] + b.1 * w[1] + c.1 * w[2])
    }
    fn sample(&self, wo: V3, uc: f32, u: V2) -> Option<Sample> {
        let w = self.w();
        let g = if uc < w[0] {
            &self.a
        } else if uc < w[0] + w[1] {
            &self.b
        } else {
            &self.c
        };
        let wi = wo.reflect(g.sample(wo, u));
        let (f, pdf) = self.eval(wo, wi);
        (pdf > 1e-9).then(|| Sample { wi, w: f / pdf, pdf, delta: false, transmit: false })
    }
}
