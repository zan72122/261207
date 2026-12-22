//! 顔。目の開口の検出、眼球、二重の折り目、まつ毛、眉、肌の色分布。
use super::base::*;
use crate::bvh_ray::Caster;
use crate::color::*;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::render::bsdf::*;
use crate::render::scene::*;
use crate::rng::*;

const MM: f32 = 0.001;

pub fn load_human() -> Human {
    let mut h = Human::load();
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/src/model/face.cfg");
    let cfg = std::fs::read_to_string(path).unwrap_or_else(|_| include_str!("face.cfg").to_string());
    for l in cfg.lines() {
        let l = l.split('#').next().unwrap().trim();
        if l.is_empty() {
            continue;
        }
        let (n, w) = l.rsplit_once(' ').expect("face.cfg の書式");
        let w: f32 = w.parse().expect("face.cfg の数値");
        if n.contains('@') {
            for s in ["l", "r"] {
                h.morph(&n.trim().replace('@', s), w);
            }
        } else {
            h.morph(n.trim(), w);
        }
    }
    h
}

/// 片目の幾何（変形前座標）
#[derive(Clone)]
pub struct Eye {
    /// 本人の左なら +1
    pub side: f32,
    pub c: V3,
    pub r: f32,
    /// まぶたの縁（目頭→目尻）
    pub upper: Vec<V3>,
    pub lower: Vec<V3>,
    /// 二重の折り目の線
    pub crease: Vec<V3>,
}
/// 顔の目印（変形前座標）
#[derive(Clone)]
pub struct Marks {
    pub eyes: [Eye; 2],
    pub nose: V3,
    pub mouth: V3,
    pub chin: V3,
    /// 眉間
    pub brow: V3,
}
fn resample(p: &[V3], n: usize) -> Vec<V3> {
    let mut l = vec![0.0];
    for i in 1..p.len() {
        l.push(l[i - 1] + (p[i] - p[i - 1]).len());
    }
    let tot = *l.last().unwrap();
    (0..n)
        .map(|k| {
            let s = tot * k as f32 / (n - 1) as f32;
            let i = l.partition_point(|&x| x <= s).clamp(1, p.len() - 1);
            p[i - 1].lerp(p[i], sat((s - l[i - 1]) / (l[i] - l[i - 1]).max(1e-9)))
        })
        .collect()
}
fn smooth_line(p: &mut [V3], it: usize) {
    for _ in 0..it {
        let q = p.to_vec();
        for i in 1..p.len() - 1 {
            p[i] = q[i] * 0.5 + (q[i - 1] + q[i + 1]) * 0.25;
        }
    }
}
fn find_eye(cast: &Caster, c0: V3, side: f32) -> Eye {
    // 正面から見た開口の縁を、中心から放射状に探す
    let c = c0;
    let r0 = 15.0 * MM;
    let mut ring = vec![];
    let n = 240;
    for i in 0..n {
        let a = i as f32 / n as f32 * TAU;
        let (s, co) = a.sin_cos();
        let mut hit = None;
        for k in 4..260 {
            let rr = k as f32 * 0.1 * MM;
            let (x, y) = (c.x + co * rr, c.y + s * rr);
            let h = cast.cast(v3(x, y, c.z + 0.08), -V3::Z);
            let zs = c.z + (r0 * r0 - rr * rr).max(0.0).sqrt() - 3.2 * MM;
            if let Some(h) = h {
                if h.0.z > zs {
                    hit = Some(h.0);
                    break;
                }
            }
        }
        ring.push(hit.expect("まぶたの縁が見つからない"));
    }
    let med = |f: &dyn Fn(&V3) -> f32| (0..n).max_by(|&a, &b| f(&ring[a]).total_cmp(&f(&ring[b]))).unwrap();
    // 目頭 = 鼻側の端、目尻 = 外側の端
    let inner = med(&|p| -p.x * side);
    let outer = med(&|p| p.x * side);
    let walk = |from: usize, to: usize, up: bool| {
        let step = if (side > 0.0) == up { n - 1 } else { 1 };
        let mut o = vec![ring[from]];
        let mut i = from;
        while i != to {
            i = (i + step) % n;
            o.push(ring[i]);
        }
        o
    };
    let mut upper = resample(&walk(inner, outer, true), 65);
    let mut lower = resample(&walk(inner, outer, false), 65);
    smooth_line(&mut upper, 4);
    smooth_line(&mut lower, 4);
    // 縁に沿う球を当てる（眼球は縁の少し内側）
    let r = 12.9 * MM;
    let mut cc = v3(c.x, c.y, c.z);
    let pts: Vec<V3> = upper[6..60].iter().chain(&lower[6..60]).copied().collect();
    for _ in 0..200 {
        let mut g = V3::ZERO;
        for p in &pts {
            let d = *p - cc;
            let l = d.len();
            g += d / l * (l - (r + 0.45 * MM));
        }
        cc += g / pts.len() as f32;
    }
    Eye { side, c: cc, r, upper, lower, crease: vec![] }
}
impl Marks {
    pub fn find(h: &Human, m: &TriMesh, lips: &Mask) -> Marks {
        let cast = Caster::new(m);
        let l = h.center_of("joint-l-eye");
        let r = h.center_of("joint-r-eye");
        let mut eyes = [find_eye(&cast, l, 1.0), find_eye(&cast, r, -1.0)];
        let ey = l.y;
        let mut nose = v3(0., 0., -9.);
        let mut chin = v3(0., 0., -9.);
        let (mut mouth, mut mn) = (V3::ZERO, 0.0);
        for (i, p) in m.v.iter().enumerate() {
            if p.y < ey - 0.02 && p.y > ey - 0.055 && p.x.abs() < 0.01 && p.z > nose.z {
                nose = *p;
            }
            let a = m.attr[i];
            if p.y > ey - 0.12 && p.y < ey && p.z > l.z - 0.02 && lips.at(a[0], a[1]) > 0.6 {
                mouth += *p;
                mn += 1.0;
            }
            if p.x.abs() < 0.004 && p.y < ey - 0.085 && p.y > ey - 0.13 && p.z > chin.z {
                chin = *p;
            }
        }
        for e in &mut eyes {
            // 折り目: 上まぶたの縁から上へ。目頭で狭く、中央〜目尻側で広い
            let hgt = [(0.0, 0.9), (0.12, 2.0), (0.35, 3.5), (0.6, 4.0), (0.85, 3.6), (1.0, 2.6)];
            e.crease = e
                .upper
                .iter()
                .enumerate()
                .map(|(i, p)| {
                    let s = i as f32 / 64.0;
                    let q = *p + v3(0.0, curve1(&hgt, s) * MM, 0.0);
                    cast.cast(v3(q.x, q.y, q.z + 0.03), -V3::Z).map_or(q, |h| h.0)
                })
                .collect();
            smooth_line(&mut e.crease, 6);
        }
        let brow = cast.cast(v3(0.0, ey + 0.012, 0.3), -V3::Z).unwrap().0;
        Marks { eyes, nose, mouth: mouth / mn, chin, brow }
    }
    /// 変形前座標での彫り足し（変位）
    pub fn sculpt(&self, p: V3, n: V3) -> V3 {
        let mut d = V3::ZERO;
        for e in &self.eyes {
            if (p - e.c).len() > 0.045 {
                continue;
            }
            // 二重: 折り目を彫り、その上をかぶせる
            let (s, dist, above) = line_uv(&e.crease, p);
            let k = sstep(0.0, 0.10, s) * (1.0 - sstep(0.93, 1.0, s) * 0.7);
            let dm = dist / MM;
            let fwd = (p - e.c).norm();
            if p.z > e.c.z {
                d -= fwd * (0.75 * MM * k * bump(dm, 0.55));
                if above {
                    d += (fwd * 0.55 + v3(0., -0.45, 0.)) * (MM * k * bump(dm - 1.1, 1.0));
                } else {
                    d += fwd * (0.18 * MM * k * bump(dm - 1.4, 1.0));
                }
                // 涙袋をごく弱く
                let (s2, d2, ab2) = line_uv(&e.lower, p);
                if !ab2 {
                    d += fwd * (0.35 * MM * sstep(0.1, 0.4, s2) * (1.0 - sstep(0.75, 1.0, s2)) * bump(d2 / MM - 3.2, 1.8));
                }
            }
        }
        let _ = n;
        d
    }
}
/// 折れ線への最近点: (0..1の位置, 距離, 上側か)
pub fn line_uv(l: &[V3], p: V3) -> (f32, f32, bool) {
    let (mut best, mut bs, mut up) = (f32::INFINITY, 0.0, false);
    for i in 0..l.len() - 1 {
        let (t, d) = seg_closest(p, l[i], l[i + 1]);
        if d < best {
            best = d;
            bs = (i as f32 + t) / (l.len() - 1) as f32;
            up = p.y > lerp(l[i].y, l[i + 1].y, t);
        }
    }
    (bs, best, up)
}

/// 眼球の材質番号
pub const EYE_SCLERA: u8 = 0;
pub const EYE_CORNEA: u8 = 1;
pub const EYE_IRIS: u8 = 2;
pub const EYE_PUPIL: u8 = 3;
pub const EYE_LIMBUS: u8 = 4;
/// 眼球（+Z が視線、原点中心）。角膜は透明な本物のドーム、奥に虹彩の円盤と瞳孔の穴。
pub fn eyeball(r: f32) -> TriMesh {
    let k = r / MM / 12.0;
    let limb = 6.05 * k; // 虹彩の半径 [mm]
    let rm = r / MM;
    let rc = 8.1 * k;
    let zl = (rm * rm - limb * limb).sqrt();
    let zc = zl - (rc * rc - limb * limb).sqrt();
    // 半径 ρ での外形（強膜と角膜をなだらかにつなぐ）
    let prof = |rho: f32| {
        let s = (rm * rm - rho * rho).max(0.0).sqrt();
        let c = zc + (rc * rc - rho * rho).max(0.0).sqrt();
        let t = sstep(limb + 0.5 * k, limb - 0.9 * k, rho);
        lerp(s, c.max(s), t)
    };
    let seg = 192usize;
    let mut m = TriMesh::new();
    // 前面: 角度で刻む
    let mut rings: Vec<(f32, f32)> = vec![];
    for i in 0..=96 {
        let rho = limb * 1.12 * i as f32 / 96.0;
        rings.push((rho, prof(rho)));
    }
    let a0 = (limb * 1.12 / rm).asin();
    for i in 1..=64 {
        let a = lerp(a0, PI - 0.002, i as f32 / 64.0);
        rings.push((rm * a.sin(), rm * a.cos()));
    }
    let ring_mesh = |rings: &[(f32, f32)], mat: &dyn Fn(f32, usize) -> u8| {
        let mut m = TriMesh::new();
        for (rho, z) in rings {
            for i in 0..seg {
                let (s, c) = (i as f32 / seg as f32 * TAU).sin_cos();
                m.v.push(v3(rho * c, rho * s, *z) * MM);
            }
        }
        let s = seg as u32;
        for j in 0..rings.len() as u32 - 1 {
            let mt = mat((rings[j as usize].0 + rings[j as usize + 1].0) * 0.5, j as usize);
            for i in 0..s {
                let (a, b) = (j * s + i, j * s + (i + 1) % s);
                m.tri.push([a, a + s, b]);
                m.tri.push([b, a + s, b + s]);
                m.tmat.push(mt);
                m.tmat.push(mt);
            }
        }
        m.compute_normals();
        m
    };
    m.append(&ring_mesh(&rings, &|rho, j| {
        if j >= 96 || rho > limb + 0.35 * k {
            EYE_SCLERA
        } else if rho > limb - 0.75 * k {
            EYE_LIMBUS
        } else {
            EYE_CORNEA
        }
    }));
    // 虹彩: 縁は奥、瞳孔に向かってわずかに盛り上がり、縁取りで落ちる
    let zi = zl - 0.55 * k;
    let pr = 1.95 * k; // 瞳孔
    let mut ir: Vec<(f32, f32)> = vec![];
    for i in 0..=80 {
        let t = i as f32 / 80.0;
        let rho = lerp(pr, limb + 0.25 * k, t);
        let z = zi + 0.42 * k * (1.0 - t) - 0.25 * k * bump(t, 0.06) - 0.10 * k * bump(t - 0.32, 0.05);
        ir.push((rho, z));
    }
    m.append(&ring_mesh(&ir, &|_, _| EYE_IRIS));
    // 瞳孔の奥（暗い椀）
    let pu: Vec<(f32, f32)> = (0..=12).map(|i| (pr * 1.05 * i as f32 / 12.0, zi - 0.4 * k)).collect();
    m.append(&ring_mesh(&pu, &|_, _| EYE_PUPIL));
    m.rest = m.v.clone();
    m
}
/// 眼の材質一式。順番は EYE_* に対応
pub fn eye_mats(s: &mut Scene, scale: f32) -> Vec<MatId> {
    let k = scale / MM / 12.0;
    let limb = 6.05 * MM * k;
    let aq = s.medium(Medium { ior: 1.336, absorb: Rgb::ZERO, scatter: Rgb::ZERO, g: 0.0, density: None, shadow: Rgb::ZERO });
    let sclera_f = move |h: &Hit| {
        let p = h.rest;
        let rho = (p.x * p.x + p.y * p.y).sqrt();
        let a = p.y.atan2(p.x);
        let q = p * (1.0 / MM);
        // 白目: わずかに暖色、縁へ向けて桃色と細い血管
        let edge = sstep(limb * 1.1, 11.5 * MM * k, rho);
        let vein = ridge(v3(q.x * 0.9 + perlin(q * 0.6) * 1.5, q.y * 1.6, q.z * 0.9), 3);
        let v = sstep(0.90, 0.985, vein) * edge;
        let mut c = oklch(0.885, 0.012, 75.0).albedo();
        c = c.mix(oklch(0.80, 0.045, 28.0).albedo(), edge * 0.45);
        c = c.mix(oklch(0.64, 0.12, 25.0).albedo(), v * 0.35);
        // 角膜との境は青灰にぼける
        let lb = 1.0 - sstep(limb * 0.98, limb * 1.13, rho);
        c = c.mix(oklch(0.52, 0.03, 220.0).albedo(), lb * 0.85);
        let mut m = Principled::matte(c, h.ns);
        let b = vnoise(v3(a.cos() * 9.0, a.sin() * 9.0, rho / MM * 1.2)) * 0.012;
        m.ns = (h.ns + b).norm();
        m.rough = 0.35;
        m.coat = 1.0;
        m.coat_rough = 0.07;
        m
    };
    let sclera = s.opaque(sclera_f);
    let cornea = s.mat(Material::Glass {
        surf: Box::new(|h| Dielectric { rough: 0.0, ior: 1.336, ns: h.ns, frost: 0.0, frost_col: oklch(0.9, 0.01, 200.).albedo(), frost_back: 0.0, tint: Rgb::ONE }),
        med: aq,
    });
    let iris = s.opaque(move |h| {
        let p = h.rest / MM / k;
        let rho = (p.x * p.x + p.y * p.y).sqrt();
        let a = p.y.atan2(p.x);
        let t = sat((rho - 1.95) / (6.05 - 1.95));
        let (ca, sa) = (a.cos(), a.sin());
        // 放射状の線維。角度方向に細かく、半径方向に長い
        let f1 = fbm(v3(ca * 14.0, sa * 14.0, t * 1.6), 4);
        let f2 = perlin(v3(ca * 34.0, sa * 34.0, t * 3.0 + 7.0));
        let f3 = ridge(v3(ca * 9.0, sa * 9.0, t * 2.2 + 3.0), 3);
        let ring = 0.32 + 0.05 * perlin(v3(ca * 3.0, sa * 3.0, 1.0));
        let inner = 1.0 - sstep(ring - 0.10, ring + 0.16, t + 0.16 * f1);
        // 春の若葉色。瞳のまわりは琥珀
        let green = oklch(0.66, 0.085, 168.0).albedo();
        let deep = oklch(0.42, 0.075, 200.0).albedo();
        let amber = oklch(0.66, 0.105, 82.0).albedo();
        let mut c = green.mix(deep, sat(0.35 + 1.1 * f1 + 0.35 * f2));
        c = c.mix(amber, inner * 0.75);
        c = c.mix(oklch(0.86, 0.05, 150.0).albedo(), sstep(0.62, 0.95, f3) * 0.55 * (1.0 - inner * 0.5));
        c = c.shade(1.0 - 0.45 * sstep(0.3, -0.4, f1 + 0.5 * f2));
        // 外周の濃い輪と瞳孔の縁
        c = c.mix(oklch(0.24, 0.045, 225.0).albedo(), sstep(0.76, 0.99, t) * 0.92);
        c = c.mix(oklch(0.22, 0.03, 50.0).albedo(), (1.0 - sstep(0.0, 0.07, t)) * 0.9);
        let mut m = Principled::matte(c, h.ns);
        let e = 0.55 * (f1 + 0.6 * f2);
        m.ns = (h.ns + v3(-sa, ca, 0.0) * e).norm();
        m.rough = 0.55;
        m
    });
    let pupil = s.opaque(|h| {
        let mut m = Principled::matte(oklch(0.09, 0.012, 285.0).albedo(), h.ns);
        m.spec = 0.0;
        m
    });
    let limbus = s.mat(Material::Blend(
        Box::new(move |h| {
            let rho = (h.rest.x * h.rest.x + h.rest.y * h.rest.y).sqrt();
            sstep(limb - 0.95 * MM * k, limb - 0.08 * MM * k, rho)
        }),
        sclera,
        cornea,
    ));
    vec![sclera, cornea, iris, pupil, limbus]
}

/// 涙丘と半月ひだ（目頭の桃色のふくらみ）。上下のまぶたの縁のあいだに張り、
/// 目尻側へ行くほど眼球の下へ潜る。これが無いと目頭の奥に眼窩の中が見える
pub fn caruncle(e: &Eye) -> TriMesh {
    let (ns, nt) = (36usize, 20usize);
    let mut m = TriMesh::new();
    for i in 0..=ns {
        let s = i as f32 / ns as f32 * 0.17;
        let (a, b) = (catmull(&e.upper, s), catmull(&e.lower, s));
        for j in 0..=nt {
            // 縁より少し先まで伸ばして、まぶたの裏へ差し込む
            let t = lerp(-0.16, 1.16, j as f32 / nt as f32);
            let p = a.lerp(b, t) + (b - a).norm() * ((t - 0.5) * 0.9 * MM * (1.0 - s * 2.0));
            let d = p - e.c;
            let k = sat(t * (1.0 - t) * 4.0);
            let edge = d.len() - 0.9 * MM;
            // 目頭だけわずかにふくらみ、すぐ眼球の面の下へ沈む（隙間からだけ見える）
            let puff = 0.45 * bump(s - 0.015, 0.035) * MM * k.sqrt();
            let r = lerp(edge.min(e.r + 0.25 * MM), edge.min(e.r - 0.6 * MM), sstep(0.015, 0.075, s)) + puff;
            m.v.push(e.c + d.norm() * r);
        }
    }
    let w = nt as u32 + 1;
    for i in 0..ns as u32 {
        for j in 0..nt as u32 {
            let q = [i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1];
            // 表が顔の外を向く巻き
            let o = if e.side > 0.0 { [[q[0], q[2], q[1]], [q[0], q[3], q[2]]] } else { [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] };
            m.tri.extend(o);
        }
    }
    // まぶたの縁の厚み: 縁から眼球に触れるまでの粘膜の壁を一周張る
    let (nl, nr) = (72u32, 6u32);
    let o = m.v.len() as u32;
    for i in 0..=nl * 2 {
        let p = if i <= nl { catmull(&e.upper, i as f32 / nl as f32) } else { catmull(&e.lower, (2 * nl - i) as f32 / nl as f32) };
        let q = p - e.c;
        // 縁の線よりわずかに外（まぶたの肉の側）を通す
        let q = q + v3(q.x, q.y, 0.0).norm() * (0.30 * MM);
        for j in 0..=nr {
            m.v.push(e.c + q.norm() * lerp(q.len() - 0.35 * MM, (e.r - 0.6 * MM).min(q.len() - 0.35 * MM), j as f32 / nr as f32));
        }
    }
    for i in 0..nl * 2 {
        for j in 0..nr {
            let (a, b) = (o + i * (nr + 1) + j, o + (i + 1) * (nr + 1) + j);
            m.tri.extend([[a, b, a + 1], [a + 1, b, b + 1]]);
        }
    }
    m.compute_normals();
    m
}
pub fn caruncle_mat(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let mut m = Principled::matte(oklch(0.885, 0.034, 32.0).mix(oklch(0.845, 0.046, 28.0), sat(0.5 + perlin(h.obj * 1500.0))).albedo(), h.ns);
        m.rough = 0.35;
        m.coat = 1.0;
        m.coat_rough = 0.10;
        m
    })
}
/// まつ毛と眉（変形前座標）
pub fn lashes(mk: &Marks, cast: &Caster) -> Curves {
    let mut cv = Curves::default();
    for e in &mk.eyes {
        let mut r = Rng::new(if e.side > 0.0 { 11 } else { 12 });
        // 上まつ毛: 3列、束ごとに毛先が寄る
        let n = 150;
        let bundles = 34;
        for i in 0..n {
            let s = 0.05 + 0.945 * ((i as f32 + r.f()) / n as f32);
            let b = ((s * bundles as f32).floor() + 0.5) / bundles as f32;
            let row = r.f();
            let root = catmull(&e.upper, s);
            let out = (root - e.c).norm();
            let along = (catmull(&e.upper, (s + 0.02).min(1.0)) - catmull(&e.upper, (s - 0.02).max(0.0))).norm();
            let upv = v3(0.0, 1.0, 0.0);
            let len = curve1(&[(0.0, 4.2), (0.15, 6.2), (0.45, 8.6), (0.75, 9.8), (0.92, 9.4), (1.0, 7.6)], s) * r.r(0.80, 1.06) * MM;
            // 扇状の開き: 目頭は内へ、目尻は外へ
            let fan = curve1(&[(0.0, -0.40), (0.3, -0.10), (0.6, 0.22), (0.85, 0.62), (1.0, 0.95)], s);
            let clump = (b - s) * (e.upper[64] - e.upper[0]).len() * 0.75;
            let base = root + upv * (row * 0.75 * MM) + out * (0.05 * MM - row * 0.10 * MM);
            let f = (out * 1.0 + along * fan * 0.8 + upv * r.r(-0.10, 0.02)).norm();
            let curl = r.r(0.78, 1.0) * curve1(&[(0.0, 0.7), (0.4, 1.0), (1.0, 0.85)], s);
            let mut pts = vec![];
            let k = 12;
            for j in 0..=k {
                let t = j as f32 / k as f32;
                // 前へ出てから上へ反る
                let ang = -0.18 + curl * 1.45 * t;
                let _ = ang;
                let fx = t - 0.30 * curl * t * t;
                let uy = -0.10 * t + 0.80 * curl * t * t;
                let p = base + f * (len * fx) + upv * (len * uy) + along * (clump * t * t + len * fan * 0.18 * t * t);
                let rad = lerp(0.080, 0.014, t.powf(1.4)) * MM * r.r(0.97, 1.03);
                pts.push([p.x, p.y, p.z, rad]);
            }
            cv.push(&pts, [r.f(), 0.0, 0.0, 0.0]);
        }
        // 下まつ毛
        let n = 74;
        for i in 0..n {
            let s = 0.12 + 0.86 * ((i as f32 + r.f()) / n as f32);
            let root = catmull(&e.lower, s);
            let out = (root - e.c).norm();
            let along = (catmull(&e.lower, (s + 0.02).min(1.0)) - catmull(&e.lower, (s - 0.02).max(0.0))).norm();
            let len = curve1(&[(0.0, 2.2), (0.4, 3.8), (0.75, 5.0), (1.0, 4.4)], s) * r.r(0.7, 1.05) * MM;
            let fan = curve1(&[(0.0, -0.35), (0.5, 0.15), (1.0, 0.8)], s) + r.n() * 0.08;
            let base = root - v3(0., 1., 0.) * (r.f() * 0.7 * MM);
            let mut pts = vec![];
            for j in 0..=8 {
                let t = j as f32 / 8.0;
                let p = base + (out * 0.75 + along * fan * 0.7) * (len * (t - 0.25 * t * t)) - v3(0., 1., 0.) * (len * (0.55 * t - 0.12 * t * t));
                pts.push([p.x, p.y, p.z, lerp(0.036, 0.009, t) * MM]);
            }
            cv.push(&pts, [r.f(), 0.3, 0.0, 0.0]);
        }
        // 眉: 目頭側は立ち、山から先は寝る
        let ec = v3((e.upper[0].x + e.upper[64].x) * 0.5, (e.upper[0].y + e.lower[32].y) * 0.5, e.c.z);
        let sx = e.side;
        // 目中心からの (外向き x, 上 y) [mm]
        let mid = [v3(-15.5, 17.6, 0.), v3(-9.0, 19.8, 0.), v3(-1.0, 21.8, 0.), v3(7.5, 22.8, 0.), v3(14.5, 21.0, 0.), v3(21.5, 16.8, 0.)];
        let wid = [(0.0, 2.4), (0.12, 3.3), (0.4, 3.4), (0.62, 2.7), (0.82, 1.6), (1.0, 0.45)];
        for _ in 0..780 {
            let s = r.f().powf(0.92);
            let w = r.r(-1.0, 1.0);
            // 縁ほどまばらに
            if r.f() < w.abs().powi(3) * 0.7 || (s < 0.10 && r.f() > 0.35 + s * 6.0) {
                continue;
            }
            let c = catmull(&mid, s);
            let t = (catmull(&mid, (s + 0.02).min(1.0)) - catmull(&mid, (s - 0.02).max(0.0))).norm();
            let nn = v3(-t.y, t.x, 0.0);
            let q = c + nn * (w * curve1(&wid, s));
            // 毛流れ: 下側の毛は上へ、上側の毛は下へ寄って尾根を作る
            let rise = curve1(&[(0.0, 1.25), (0.12, 0.85), (0.35, 0.38), (0.6, 0.12), (0.8, -0.02), (1.0, 0.0)], s) - w * curve1(&[(0.0, 0.10), (0.4, 0.45), (1.0, 0.35)], s) + r.n() * 0.09;
            let dir = t * rise.cos() + nn * rise.sin();
            let len = curve1(&[(0.0, 5.5), (0.3, 7.5), (0.7, 7.0), (1.0, 4.6)], s) * r.r(0.7, 1.1);
            let mut pts = vec![];
            let k = 7;
            let mut ok = true;
            for j in 0..=k {
                let u = j as f32 / k as f32;
                let d = q + dir * (len * u) - nn * (len * 0.10 * u * u * rise.signum() * 0.5);
                let o = v3(ec.x + sx * d.x * MM, ec.y + d.y * MM, e.c.z + 0.05);
                let Some((p, n)) = cast.cast(o, -V3::Z) else {
                    ok = false;
                    break;
                };
                let lift = (-0.12 + 0.75 * (u * PI * 0.62).sin()) * MM;
                let p = p + n * lift;
                pts.push([p.x, p.y, p.z, lerp(0.040, 0.012, u) * MM]);
            }
            if ok {
                cv.push(&pts, [r.f(), 1.0, s, 0.0]);
            }
        }
    }
    cv
}

/// 肌の材質。色はすべて顔の目印からの距離で塗り分ける。
pub fn skin_mat(s: &mut Scene, mk: Marks) -> MatId {
    let lips = Mask::load("lips");
    let nails = Mask::load("fingernails");
    let ears = Mask::load("ears");
    let ey = mk.eyes[0].c.y;
    let f = move |h: &Hit| -> Skin {
        let p = h.rest;
        let (u, v) = (h.attr[0], h.attr[1]);
        let q = p * 100.0; // cm
        let face = sstep(ey - 0.20, ey - 0.13, p.y) * sstep(-0.02, 0.03, p.z);
        let g = |c: V3, r: f32| -> f32 {
            let d = v3(p.x.abs() - c.x.abs(), p.y - c.y, (p.z - c.z) * 0.7);
            bump(d.len(), r)
        };
        // 地の色とゆるいむら
        let n1 = fbm(q * 0.9, 3);
        let n2 = fbm(q * 5.0 + v3(3., 9., 1.), 3);
        let base = oklch(0.815, 0.050, 49.0).albedo();
        let rosy = oklch(0.770, 0.074, 32.0).albedo();
        let mut c = base.mix(rosy, sat(0.28 + 0.30 * n1 + 0.14 * n2));
        // 額とあごは黄みを足す
        c = c.mix(oklch(0.825, 0.050, 70.0).albedo(), face * 0.35 * (g(mk.brow + v3(0., 0.035, 0.), 0.035) + 0.5 * g(mk.chin, 0.018)));
        // 頬の血色
        let e = &mk.eyes[0];
        let cheek = v3(e.c.x + 0.012, lerp(mk.nose.y, ey, 0.22), e.c.z + 0.002);
        let bl = g(cheek, 0.019) + 0.4 * g(cheek + v3(0.011, 0.007, -0.01), 0.015);
        c = c.mix(oklch(0.695, 0.118, 23.0).albedo(), face * 0.44 * sat(bl) * (0.92 + 0.2 * n2));
        // 鼻先・小鼻・あご先・まぶた・耳の赤み
        let red = oklch(0.70, 0.100, 28.0).albedo();
        c = c.mix(red, face * 0.40 * g(mk.nose - v3(0., 0.001, 0.), 0.0085));
        c = c.mix(red, face * 0.30 * g(mk.nose + v3(0.014, -0.004, -0.013), 0.007));
        c = c.mix(red, face * 0.18 * g(mk.chin, 0.010));
        c = c.mix(red, ears.at(u, v) * 0.45);
        let mut lid = 0.0f32;
        for e in &mk.eyes {
            let d = (p - e.c).len();
            if d < 0.03 && p.z > e.c.z {
                let (s, du, up) = line_uv(&e.upper, p);
                let (_, dl, upl) = line_uv(&e.lower, p);
                if up {
                    // ごく薄いアイシャドウ（桃〜薔薇）。折り目までが濃い
                    let t = bump(du / MM, 5.0) * sstep(0.0, 0.25, s);
                    c = c.mix(oklch(0.655, 0.082, 18.0).albedo(), 0.50 * t);
                    c = c.mix(oklch(0.40, 0.055, 35.0).albedo(), 0.62 * bump(du / MM, 0.8) * sstep(0.03, 0.3, s));
                }
                if !upl {
                    c = c.mix(oklch(0.70, 0.075, 15.0).albedo(), 0.38 * bump(dl / MM, 3.0));
                }
                // まぶたの縁の粘膜
                let w = bump(du.min(dl) / MM, 0.55);
                c = c.mix(oklch(0.68, 0.105, 18.0).albedo(), 0.55 * w * if up { 0.0 } else { 1.0 });
                lid = lid.max(w);
            }
        }
        // 唇
        let l = sstep(0.32, 0.62, lips.at(u, v)) * face;
        let mq = (p - mk.mouth) * 1000.0;
        let lipn = perlin(v3(q.x * 9.0, q.y * 2.0, 4.0));
        let lipc = oklch(0.605, 0.132, 17.0).mix(oklch(0.52, 0.125, 12.0), sat(0.5 - mq.y * 0.05 + 0.25 * lipn)).albedo();
        // 中央を明るく、口の奥を深く
        let lipc = lipc.mix(oklch(0.70, 0.105, 20.0).albedo(), 0.35 * bump(mq.x, 9.0) * sstep(1.0, -5.0, mq.y));
        c = c.mix(lipc, l * 0.92);
        // 爪
        let nl = sstep(0.4, 0.7, nails.at(u, v));
        c = c.mix(oklch(0.80, 0.070, 22.0).albedo(), nl * 0.8);
        // 産毛と毛穴ほどの細かい色むら
        let fine = perlin(q * 38.0);
        c = c.shade(1.0 + 0.030 * fine + 0.03 * n2);

        // 細かい凹凸（遠いときは消す）
        let near = 1.0 - sstep(0.00025, 0.0011, h.foot);
        let mut ns = h.ns;
        if near > 0.0 {
            let pore = |s: f32, k: f32| -> V3 {
                let (d1, _, id) = worley(q * s);
                let rr = 0.55 + 0.45 * u2f(id);
                // 毛穴: 点の近くだけ窪む
                let w = bump(d1, 0.30 * rr);
                vnoise(q * s * 1.3) * (0.35 * k) + vnoise(q * s * 2.7 + v3(5., 1., 8.)) * (w * k)
            };
            let zone = 0.45 + 0.55 * sat(g(mk.nose, 0.02) + 0.7 * bl + 0.6 * g(mk.brow + v3(0., 0.02, 0.), 0.03));
            let b = pore(17.0, 0.085 * zone) + vnoise(q * 9.0) * 0.022;
            let lipb = v3(perlin(v3(q.x * 26.0, q.y * 5.0, q.z * 5.0)), 0.35 * perlin(q * 14.0), 0.0) * 0.20;
            let b = b * (1.0 - l) + lipb * l;
            ns = (h.ns + b * (near * (1.0 - nl))).norm();
        }
        // 顔の中心は少し艶、頬は柔らかく
        let oil = face * (0.6 * g(mk.nose, 0.014) + 0.5 * g(mk.brow + v3(0., 0.02, 0.), 0.022) + 0.25 * g(cheek + v3(0.002, 0.012, 0.), 0.012));
        Skin {
            albedo: c,
            mfp: rgb(1.55, 0.62, 0.34) * (MM * if nl > 0.5 { 0.5 } else { lerp(1.0, 0.75, l) }),
            rough: lerp(lerp(0.50, 0.40, sat(oil)), 0.34, l) - 0.12 * nl,
            rough2: lerp(0.30, 0.24, l),
            mix2: 0.28 + 0.2 * sat(oil),
            spec: 1.0,
            coat: sat(l * 0.35 + lid * 0.8 + nl * 0.7),
            coat_rough: lerp(0.24, 0.12, lid.max(nl)),
            ns,
        }
    };
    s.mat(Material::Skin(Box::new(f)))
}
/// まつ毛・眉の材質
pub fn lash_mat(s: &mut Scene) -> MatId {
    s.mat(Material::Hair(Box::new(|h| {
        let brow = h.attr[1] > 0.6;
        let c = if brow {
            oklch(0.23, 0.036, 50.0).mix(oklch(0.33, 0.050, 57.0), h.attr[0])
        } else {
            oklch(0.13, 0.012, 40.0).mix(oklch(0.17, 0.018, 45.0), h.attr[0])
        };
        HairMat { color: c.albedo(), beta_m: 0.35, beta_n: 0.35, alpha: 0.03 }
    })))
}
