//! 太陽の集光模様。氷と水で曲がった日光を、着地点の光子として蓄える。
use super::scene::*;
use crate::color::*;
use crate::math::*;
use crate::rng::*;
use rayon::prelude::*;

#[derive(Copy, Clone)]
struct Photon {
    p: V3,
    d: V3,
    w: Rgb,
}
pub struct PhotonMap {
    cell: f32,
    /// ハッシュ表の開始位置
    start: Vec<u32>,
    ph: Vec<Photon>,
    r: f32,
}
#[inline]
fn key(c: V3, mask: u32) -> u32 {
    (hash32((c.x as i32 as u32).wrapping_mul(73_856_093) ^ (c.y as i32 as u32).wrapping_mul(19_349_663) ^ (c.z as i32 as u32).wrapping_mul(83_492_791)))
        & mask
}
/// 波長 t∈[0,1]（赤→紫）の RGB 重み。平均すると 1 になる。
pub fn spectrum(t: f32) -> Rgb {
    let g = |c: f32, w: f32| (-sq((t - c) / w)).exp();
    let r = 2.55 * g(0.12, 0.2) + 0.55 * g(0.98, 0.09);
    let gr = 2.6 * g(0.45, 0.17) + 0.15 * g(0.2, 0.1);
    let b = 2.45 * g(0.78, 0.2);
    // 数値積分で求めた正規化
    rgb(r / 0.7796, gr / 0.8099, b / 0.8165)
}
impl PhotonMap {
    /// 太陽から `targets` の箱へ向けて n 個ずつ打つ。箱ごとの数は分散の誇張率（0 なら色に分けない）
    pub fn shoot(s: &Scene, sun: LightId, targets: &[(Aabb, f32)], n: usize, radius: f32) -> PhotonMap {
        let l = &s.lights[sun.0 as usize];
        let LightShape::Sun { dir, cos_max } = l.shape else { panic!("太陽ではない") };
        let irr = l.emit.get() * (TAU * (1.0 - cos_max));
        let f = Frame::from_n(dir);
        let mut ph: Vec<Photon> = vec![];
        for (ti, (bb, spread)) in targets.iter().enumerate() {
            let spread = *spread;
            // 箱を太陽方向へ投影した長方形
            let (mut lo, mut hi) = (v2(1e9, 1e9), v2(-1e9, -1e9));
            for k in 0..8 {
                let c = v3(
                    if k & 1 == 0 { bb.lo.x } else { bb.hi.x },
                    if k & 2 == 0 { bb.lo.y } else { bb.hi.y },
                    if k & 4 == 0 { bb.lo.z } else { bb.hi.z },
                );
                let q = f.to_local(c);
                lo = v2(lo.x.min(q.x), lo.y.min(q.y));
                hi = v2(hi.x.max(q.x), hi.y.max(q.y));
            }
            let c = bb.center();
            let zc = f.to_local(c).z;
            let area = (hi.x - lo.x) * (hi.y - lo.y);
            let per = irr * (area / n as f32);
            let chunk = 4096;
            let part: Vec<Photon> = (0..n / chunk)
                .into_par_iter()
                .flat_map_iter(|ci| {
                    let mut r = Rng::new((ti * 1_000_003 + ci) as u64);
                    let mut out = vec![];
                    for _ in 0..chunk {
                        let q = v2(lerp(lo.x, hi.x, r.f()), lerp(lo.y, hi.y, r.f()));
                        let far = f.to_world(v3(q.x, q.y, zc + 60.0));
                        // 太陽の角直径
                        let ct = 1.0 - r.f() * (1.0 - cos_max);
                        let st = (1.0 - ct * ct).max(0.0).sqrt();
                        let (sp, cp) = (TAU * r.f()).sin_cos();
                        let d = -f.to_world(v3(st * cp, st * sp, ct));
                        if let Some(p) = trace_one(s, far, d, per, spread, &mut r) {
                            out.push(p)
                        }
                    }
                    out
                })
                .collect();
            ph.extend(part);
        }
        // ハッシュ格子に並べる
        let cell = radius * 2.0;
        let bits = (ph.len().max(16) as u32).next_power_of_two();
        let mask = bits - 1;
        let k = |p: &Photon| key((p.p / cell).floor(), mask);
        ph.par_sort_unstable_by_key(k);
        let mut start = vec![0u32; bits as usize + 1];
        for p in &ph {
            start[k(p) as usize + 1] += 1;
        }
        for i in 0..bits as usize {
            start[i + 1] += start[i];
        }
        PhotonMap { cell, start, ph, r: radius }
    }
    pub fn len(&self) -> usize {
        self.ph.len()
    }
    /// 面 (p,n) に届く集光の放射照度
    pub fn irradiance(&self, p: V3, n: V3) -> Rgb {
        let q = p / self.cell;
        let mask = self.start.len() as u32 - 2;
        let base = (q - V3::splat(0.5)).floor();
        let mut e = Rgb::ZERO;
        let r2 = self.r * self.r;
        let mut seen = [u32::MAX; 8];
        for i in 0..8 {
            let c = base + v3((i & 1) as f32, (i >> 1 & 1) as f32, (i >> 2) as f32);
            let k = key(c, mask);
            if seen[..i].contains(&k) {
                continue;
            }
            seen[i] = k;
            for ph in &self.ph[self.start[k as usize] as usize..self.start[k as usize + 1] as usize] {
                let d = ph.p - p;
                let d2 = d.len2();
                if d2 < r2 && ph.d.dot(n) < 0.0 && d.dot(n).abs() < self.r * 0.6 {
                    let w = 1.0 - d2 / r2;
                    e += ph.w * w;
                }
            }
        }
        // 核 (1-r²/R²) の面積分は πR²/2
        e * (2.0 / (PI * r2))
    }
}
fn trace_one(s: &Scene, o: V3, d: V3, mut w: Rgb, spread: f32, r: &mut Rng) -> Option<Photon> {
    let mut ray = Ray::new(o, d);
    let mut lam: Option<f32> = None;
    let mut inside: Vec<MedId> = Vec::new();
    let mut bent = false;
    for _ in 0..14 {
        let h = s.trace(&ray, false);
        if !h.ok() {
            return None;
        }
        let mut hit = s.resolve(&ray, &h, 1.0);
        let mut mat = hit.mat;
        while let Material::Blend(f, a, b) = &s.mats[mat.0 as usize] {
            mat = if r.f() < f(&hit) { *a } else { *b };
        }
        hit.mat = mat;
        match &s.mats[mat.0 as usize] {
            Material::Glass { surf, med } => {
                let g = surf(&hit);
                if r.f() < g.frost * 0.75 {
                    return None; // 霜に当たった分は拡散光として通常経路が受け持つ
                }
                let m = &s.meds[med.0 as usize];
                if inside.last() == Some(med) || !hit.front {
                    w = w * ((m.absorb + m.scatter) * -h.t).exp();
                    if w.max_e() < 1e-9 {
                        return None;
                    }
                }
                let l = *lam.get_or_insert_with(|| {
                    if spread == 0.0 {
                        return 0.45;
                    }
                    let l = r.f();
                    w = w * spectrum(l);
                    l
                });
                // 分散: 紫ほど大きく曲がる
                let ior = g.ior + spread * (l - 0.45);
                let eta = if hit.front { ior } else { 1.0 / ior };
                let ns = if hit.front { g.ns } else { -g.ns };
                let fr = Frame::from_n(ns);
                let wo = fr.to_local(-ray.d);
                let sm = g.sample(wo, r.f(), v2(r.f(), r.f()), eta)?;
                let wi = fr.to_world(sm.wi);
                if sm.transmit {
                    if hit.front {
                        inside.push(*med)
                    } else {
                        inside.pop();
                    }
                }
                bent = true;
                ray = Ray::new(offset(hit.p, hit.ng, wi), wi);
            }
            Material::Opaque(f) => {
                let m = f(&hit);
                if r.f() > m.opacity {
                    ray = Ray::new(offset(hit.p, hit.ng, ray.d), ray.d);
                    continue;
                }
                return bent.then_some(Photon { p: hit.p, d: ray.d, w });
            }
            Material::Skin(_) => return bent.then_some(Photon { p: hit.p, d: ray.d, w }),
            _ => return None,
        }
    }
    None
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn spectrum_is_white_on_average() {
        let mut s = Rgb::ZERO;
        for i in 0..1000 {
            s += spectrum((i as f32 + 0.5) / 1000.0) / 1000.0;
        }
        eprintln!("{s:?}");
        assert!((s.r - 1.0).abs() < 0.02 && (s.g - 1.0).abs() < 0.02 && (s.b - 1.0).abs() < 0.02, "{s:?}");
    }
}
