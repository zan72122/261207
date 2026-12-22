//! 髪: 分け目から後ろへ梳き上げた上の髪、こめかみから回る編み込み、腰まで落ちる緩い波。
//! 房ごとの芯を物理で垂らし（頭・首・肩・身頃に衝突）、その周りに1本ずつ植える。
use super::princess::*;
use crate::bvh_ray::Caster;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;
use crate::sdf::*;
use rayon::prelude::*;

/// 方位（0=正面, 正=左手側, 180=後ろ）と仰角（度）→ 変形前の頭での向き
pub fn dir(a: f32, el: f32) -> V3 {
    let (a, e) = (a.to_radians(), el.to_radians());
    v3(a.sin() * e.cos(), e.sin(), a.cos() * e.cos())
}
/// 生え際の仰角
fn hairline(a: f32) -> f32 {
    curve1(&[(0.0, 28.0), (16.0, 28.6), (32.0, 27.6), (44.0, 24.0), (54.0, 17.5), (64.0, 9.0), (74.0, 0.0), (84.0, 1.0), (97.0, 9.0), (110.0, 2.0), (122.0, -16.0), (145.0, -30.0), (180.0, -34.0)], a.abs())
}
/// 編み込みの通る仰角
fn braid_el(a: f32) -> f32 {
    curve1(&[(0.0, 38.0), (40.0, 33.0), (55.0, 28.0), (75.0, 23.0), (100.0, 17.5), (130.0, 11.0), (180.0, 5.0)], a.abs())
}
const PART: f32 = 9.0; // 分け目の寄り（度）
/// 頭の座標系。すべて人体座標へ変換して返す
pub struct Scalp {
    pub x: Xf,
    pub c: V3,
    /// 耳を無視した頭の半径 [方位 5° × 仰角 5°]
    r: Vec<f32>,
}
const SA: usize = 72;
const SE: usize = 34; // −80..85
impl Scalp {
    pub fn new(b: &Body, cast: &Caster) -> Scalp {
        let e = b.marks.eyes[0].c;
        // 頭蓋の中心: 目の少し上、前後の真ん中
        let f = cast.cast(b.head.p(v3(0.0, e.y + 0.045, e.z + 0.3)), b.head.v(-V3::Z)).unwrap().0;
        let k = cast.cast(b.head.p(v3(0.0, e.y + 0.045, e.z - 0.5)), b.head.v(V3::Z)).unwrap().0;
        let inv = b.head.inverse();
        let c = v3(0.0, e.y + 0.028, 0.5 * (inv.p(f).z + inv.p(k).z));
        let mut s = Scalp { x: b.head, c, r: vec![0.09; SA * SE] };
        for j in 0..SE {
            for i in 0..SA {
                let (a, el) = (i as f32 * 5.0 - 180.0, j as f32 * 5.0 - 80.0);
                let d = dir(a, el);
                if let Some(h) = cast.cast(s.x.p(c + d * 0.4), s.x.v(-d)) {
                    s.r[j * SA + i] = (inv.p(h.0) - c).len();
                }
            }
        }
        // 耳の出っぱりを周囲の小さい方で置き換え、均す
        let ear = |i: usize, j: usize| {
            let (a, el) = ((i as f32 * 5.0 - 180.0).abs(), j as f32 * 5.0 - 80.0);
            (72.0..125.0).contains(&a) && (-50.0..16.0).contains(&el)
        };
        for _ in 0..12 {
            let o = s.r.clone();
            for j in 1..SE - 1 {
                for i in 0..SA {
                    let n = [o[j * SA + (i + 1) % SA], o[j * SA + (i + SA - 1) % SA], o[(j + 1) * SA + i], o[(j - 1) * SA + i]];
                    let m = n.iter().sum::<f32>() / 4.0;
                    if ear(i, j) {
                        s.r[j * SA + i] = o[j * SA + i].min(m + 0.0002).min(0.088);
                    }
                }
            }
        }
        let o = s.r.clone();
        for j in 1..SE - 1 {
            for i in 0..SA {
                s.r[j * SA + i] = 0.4 * o[j * SA + i] + 0.15 * (o[j * SA + (i + 1) % SA] + o[j * SA + (i + SA - 1) % SA] + o[(j + 1) * SA + i] + o[(j - 1) * SA + i]);
            }
        }
        s
    }
    fn rad(&self, a: f32, el: f32) -> f32 {
        let (x, y) = ((a + 180.0).rem_euclid(360.0) / 5.0, ((el + 80.0) / 5.0).clamp(0.0, SE as f32 - 1.001));
        let (i, j) = (x as usize, y as usize);
        let g = |i: usize, j: usize| self.r[j * SA + i % SA];
        lerp(lerp(g(i, j), g(i + 1, j), x.fract()), lerp(g(i, j + 1), g(i + 1, j + 1), x.fract()), y.fract())
    }
    /// 頭皮から h 浮かせた点
    pub fn at(&self, a: f32, el: f32, h: f32) -> V3 {
        self.x.p(self.c + dir(a, el) * (self.rad(a, el) + h))
    }
    fn ang(d: V3) -> (f32, f32) {
        (d.x.atan2(d.z).to_degrees(), d.y.clamp(-1.0, 1.0).asin().to_degrees())
    }
}
/// 頭と体の「外」までの距離
struct Hull<'a> {
    body: Grid,
    sc: &'a Scalp,
}
impl Hull<'_> {
    /// 頭皮から少なくとも gap だけ浮かせる
    fn lift(&self, p: V3, gap: f32) -> V3 {
        let d = self.body.get(p);
        if d < gap { p + self.body.grad(p) * (gap - d) } else { p }
    }
    fn push(&self, p: V3, gap: f32) -> V3 {
        let mut p = p;
        for _ in 0..2 {
            let g = gap + 0.006 * sstep(1.36, 1.30, p.y); // 身頃の厚み
            let d = self.body.get(p);
            if d < g {
                p += self.body.grad(p) * (g - d);
            }
        }
        let _ = self.sc;
        p
    }
}
struct Lock {
    /// 芯の曲線（根元→毛先）
    c: Vec<V3>,
    r0: f32,
    r1: f32,
    wave: f32,
    wl: f32,
    ph: f32,
    /// 毛の本数
    n: usize,
    /// 根元の散らばり（度）
    a: f32,
    el: f32,
    sa: f32,
    se: f32,
    kind: f32,
}
/// 1本の芯を重力で垂らす
fn hang(root: V3, d0: V3, len: f32, n: usize, gap: f32, bias: V3, hull: &Hull) -> Vec<V3> {
    let l = len / (n - 1) as f32;
    let mut x = vec![root];
    let mut d = d0.norm();
    for i in 1..n {
        d = (d + v3(0.0, -0.16, 0.0) + bias * (0.10 * (1.0 - i as f32 / n as f32))).norm();
        let p = x[i - 1] + d * l;
        x.push(hull.push(p, gap));
    }
    let mut v = vec![V3::ZERO; n];
    let dt = 1.0 / 240.0;
    for step in 0..700 {
        let k = if step > 450 { 0.94 } else { 0.985 };
        let old = x.clone();
        for i in 1..n {
            v[i] = (v[i] + (v3(0.0, -9.0, 0.0) + bias * 5.0 * (1.0 - i as f32 / n as f32)) * dt) * k;
            x[i] += v[i] * dt;
        }
        // 根元は向きも保つ
        x[1] = root + d0.norm() * l;
        for _ in 0..6 {
            for i in 0..n - 1 {
                let d = x[i + 1] - x[i];
                let e = d.len();
                let c = d * ((e - l) / e.max(1e-9));
                if i <= 1 { x[i + 1] -= c } else {
                    x[i] += c * 0.5;
                    x[i + 1] -= c * 0.5;
                }
            }
            for i in 0..n - 2 {
                // 曲げにくさ: 1つ飛ばしを伸ばそうとする
                let d = x[i + 2] - x[i];
                let e = d.len();
                let w = 1.93 * l;
                if e < w {
                    let c = d * ((e - w) / e.max(1e-9) * 0.35);
                    if i > 1 {
                        x[i] += c
                    }
                    x[i + 2] -= c;
                }
            }
        }
        for i in 2..n {
            let q = hull.push(x[i], gap);
            if (q - x[i]).len2() > 0.0 {
                let mv = q - old[i];
                x[i] = q - mv * 0.12;
            }
            v[i] = (x[i] - old[i]) / dt;
            let s = v[i].len();
            if s > 3.0 {
                v[i] = v[i] * (3.0 / s);
            }
        }
    }
    x
}
fn frames(c: &[V3]) -> Vec<Frame> {
    let n = c.len();
    let mut f = Frame::from_n((c[1] - c[0]).norm());
    (0..n)
        .map(|i| {
            let t = (c[(i + 1).min(n - 1)] - c[i.saturating_sub(1)]).norm();
            let r = M3::rot_between(f.w, t);
            f = Frame { u: r.mulv(f.u), v: r.mulv(f.v), w: t };
            f
        })
        .collect()
}
/// 編み込みの中心線: 位置と外向き
pub fn braid_line(sc: &Scalp, side: f32, m: usize) -> Vec<(V3, V3)> {
    (0..=m)
        .map(|i| {
            let a = side * lerp(44.0, 182.0, i as f32 / m as f32);
            (sc.at(a, braid_el(a), 0.0125), sc.x.v(dir(a, braid_el(a))))
        })
        .collect()
}
/// 置き場つき
pub fn cached(b: &Body, q: f32) -> Curves {
    let cfg = std::fs::read_to_string("src/model/face.cfg").unwrap();
    let body = crate::cache::digest(&b.mesh.v);
    let src = [&body, include_str!("hair.rs"), include_str!("princess.rs"), include_str!("base.rs"), include_str!("face.rs"), include_str!("layout.rs"), &cfg];
    crate::cache::cached("hair", &src, q + b.mesh.v.len() as f32, || build(b, q))
}
/// `q`: 本数の倍率（1=仕上げ）
pub fn build(b: &Body, q: f32) -> Curves {
    let cast = Caster::new(&b.mesh);
    let sc = Scalp::new(b, &cast);
    let hull = Hull { body: Grid::from_mesh(&b.mesh, 0.006, 0.05), sc: &sc };
    let mut rg = Rng::new(2024);
    // ---- 垂れる房 ----
    struct Plan {
        a: f32,
        el: f32,
        len: f32,
        gap: f32,
        bias: V3,
        kind: f32,
    }
    let mut plan = vec![];
    let nl = 250;
    for i in 0..nl {
        let t = (i as f32 + rg.f()) / nl as f32;
        let a = lerp(-180.0, 180.0, t);
        if a.abs() < 68.0 {
            continue;
        }
        let (hi, lo) = (braid_el(a) - 1.0, hairline(a).max(-26.0) + if a.abs() < 84.0 { 6.0 } else { 1.5 });
        for k in 0..2 {
            let u = (k as f32 + rg.f()) / 2.0;
            let el = lerp(hi, lo, u);
            // 上の層ほど外側を通る
            let gap = lerp(0.034, 0.007, u) * rg.r(0.75, 1.25);
            // 右（カメラ側）の耳の後ろの髪は肩の前へ流す
            let front = a < -80.0 && a > -122.0;
            let bias = if front { v3(-0.02, 0.0, 0.62) } else { v3(-0.10 * a.signum(), 0.0, -0.30) };
            plan.push(Plan { a: a + rg.r(-1.0, 1.0), el, len: rg.r(0.47, 0.60) * if front { 0.92 } else { 1.0 }, gap, bias, kind: 0.0 });
        }
    }
    // 顔まわりの後れ毛
    for (a, el, len) in [(-58.0, 18.0, 0.30), (-63.0, 12.0, 0.24), (-68.0, 6.0, 0.33), (57.0, 19.0, 0.27), (63.0, 12.0, 0.32), (-52.0, 23.5, 0.16), (51.0, 24.0, 0.17)] {
        plan.push(Plan { a, el, len, gap: 0.007, bias: v3(0.25 * f32::signum(a), 0.0, 0.42), kind: 1.0 });
    }
    let locks: Vec<Lock> = plan
        .par_iter()
        .enumerate()
        .map(|(i, p)| {
            let mut r = Rng::new(900 + i as u64);
            let root = sc.at(p.a, p.el, 0.001);
            let up = sc.x.v(dir(p.a, p.el));
            let out = if p.kind > 0.5 { up * 0.9 + v3(0.0, -0.4, 0.25) } else { up * 0.8 + v3(0.0, -0.75, 0.0) + p.bias * 0.3 };
            let c = hang(root, out, p.len, 44, p.gap, p.bias, &hull);
            let tend = p.kind > 0.5;
            Lock {
                c,
                r0: if tend { 0.0035 } else { r.r(0.011, 0.016) },
                r1: if tend { 0.0012 } else { r.r(0.003, 0.006) },
                wave: if tend { r.r(0.006, 0.009) } else { r.r(0.009, 0.014) },
                wl: if tend { r.r(0.060, 0.080) } else { r.r(0.150, 0.172) },
                // 隣り合う房の波をほぼ揃える（大きなうねりになる）
                ph: if tend { r.r(0.0, TAU) } else { p.a.to_radians() * 1.6 + r.r(-0.55, 0.55) },
                n: if tend { 70 } else { 330 },
                a: p.a,
                el: p.el,
                sa: if tend { 1.6 } else { 4.2 },
                se: if tend { 1.6 } else { 5.0 },
                kind: p.kind,
            }
        })
        .collect();
    let mut out: Vec<Curves> = locks
        .par_iter()
        .enumerate()
        .map(|(i, l)| {
            let mut r = Rng::new(7000 + i as u64);
            let mut cv = Curves::default();
            let fr = frames(&l.c);
            let len: f32 = l.c.windows(2).map(|w| (w[1] - w[0]).len()).sum();
            let subs: Vec<(V2, f32, f32)> = (0..6).map(|_| { let d = disk(v2(r.f(), r.f())); (d, r.r(-0.28, 0.28), r.r(0.97, 1.03)) }).collect();
            let hand = if l.kind > 0.5 && r.f() < 0.5 { -1.0 } else { 1.0 };
            let lr = r.f();
            for _ in 0..(l.n as f32 * q) as usize {
                let sb = subs[r.u() as usize % 6];
                let o = disk(v2(r.f(), r.f()));
                let stray = if r.f() < 0.035 { r.r(1.4, 2.6) } else { 1.0 };
                let (ra, re) = (l.a + r.n() * l.sa, (l.el + r.n() * l.se).max(hairline(l.a) + 0.5));
                let root = sc.at(ra, re, 0.0004);
                let cut = r.r(0.80, 1.0);
                let nd = r.r(0.0, 99.0);
                let np = 46;
                let rr = r.r(0.000040, 0.000058);
                let mut pts = Vec::with_capacity(np);
                for k in 0..np {
                    let t = k as f32 / (np - 1) as f32 * cut;
                    let x = t * (l.c.len() - 1) as f32;
                    let j = (x as usize).min(l.c.len() - 2);
                    let c = catmull(&l.c, t);
                    let f = &fr[j];
                    // 束の太さ: 中ほどで膨らみ毛先で締まる
                    let rad = lerp(l.r0, l.r1, sstep(0.25, 1.0, t)) * (0.75 + 0.45 * (t * PI).sin());
                    let g = sb.0 * 0.62 + o * 0.42 * stray;
                    // 波は房全体で揃え、小房ごとに少しずれる
                    let w = l.wave * sstep(0.10, 0.42, t) * lerp(1.0, 1.25, t);
                    let th = hand * (t * len / (l.wl * sb.2) * TAU + l.ph + sb.1);
                    let fz = 0.0008 * stray * sstep(0.1, 0.8, t);
                    let nz = v2(perlin(v3(t * 4.0, nd, 0.3)), perlin(v3(t * 4.0, nd, 5.7))) * fz * 2.0;
                    let off = f.u * (g.x * rad + w * th.cos() + nz.x) + f.v * (g.y * rad + 0.55 * w * th.sin() + nz.y);
                    let p = hull.push(c + off, 0.0025);
                    let p = root.lerp(p, sstep(0.0, 0.11, t));
                    let tp = 1.0 - 0.75 * sstep(0.75, 1.0, t / cut);
                    pts.push([p.x, p.y, p.z, rr * tp]);
                }
                cv.push(&pts, [r.f(), 0.0, lr, l.kind]);
            }
            cv
        })
        .collect();
    // ---- 上の髪: 分け目から編み込みへ梳く ----
    let nt = (62_000.0 * q) as usize;
    let top: Vec<Curves> = (0..64u64)
        .into_par_iter()
        .map(|w| {
            let mut r = Rng::new(31 + w * 977);
            let mut cv = Curves::default();
            while cv.strands() < nt / 64 {
                let d = r.dir();
                if d.y < 0.1 {
                    continue;
                }
                let (a, el) = Scalp::ang(d);
                let hl = hairline(a);
                // 生え際は揺らぎつきで薄くなる
                let edge = el - hl - 1.9 * perlin(v3(a * 0.21, 3.0, 0.0)) - 1.1 * perlin(v3(a * 0.83, 7.0, 0.0));
                // 分け目のきわは密に植える（地肌が帯状に見えないように）
                let near = bump(d.x - PART.to_radians().sin() * (1.0 - 0.3 * (el / 90.0)), 0.16);
                if r.f() > 0.42 + 0.58 * near {
                    continue;
                }
                if edge < 0.0 || r.f() > sat(0.10 + edge / 4.0) || el < lerp(hl - 9.0, braid_el(a) - 1.0, sstep(34.0, 47.0, a.abs())) {
                    continue;
                }
                // 分け目の左右（編み込みは方位44°から。それより前は生え際からじかに梳き上げる）
                let side = if d.x > (PART.to_radians()).sin() * (1.0 - 0.3 * (el / 90.0)) + 0.012 * perlin(v3(el * 0.2, 1.0, 1.0)) { 1.0 } else { -1.0 };
                // 近い毛どうしで同じ房に入る
                let clump = worley(v3(a.to_radians().sin() * (90.0 - el) * 0.12, a.to_radians().cos() * (90.0 - el) * 0.12, side)).2;
                let cr = u2f(clump);
                let cr2 = u2f(clump.wrapping_mul(0x9E37_79B1));
                // 着地点: 前の毛ほど編み込みの前寄りに入る
                let aa = if side * a < 0.0 { 0.0 } else { a.abs() };
                let front = sat((el - 30.0) / 60.0);
                let behind = sstep(60.0, 105.0, a.abs()) * sstep(88.0, 70.0, el);
                let side = if behind > 0.5 { a.signum() } else { side };
                let ta = side * (lerp(58.0, 178.0, sat((aa / 180.0) * (0.72 + 0.24 * behind) + 0.20 * front * (1.0 - behind) + 0.12 * sat((el - 60.0) / 30.0) * (1.0 - behind))) + 5.0 * (cr - 0.5) + r.n() * 1.4);
                let te = braid_el(ta) + r.r(-1.5, 2.5);
                let (d0, d1) = (dir(a, el), dir(ta, te));
                let om = d0.dot(d1).clamp(-1.0, 1.0).acos().max(1e-3);
                let n = 20;
                // 分け目の両脇が角のように盛り上がらないよう、分け目の近くは低く
                let low = lerp(sstep(0.0, 0.34, (d.x - PART.to_radians().sin()).abs()), 1.0, behind.max(0.34));
                let vol = (0.0055 + 0.0055 * cr + 0.0045 * r.f() * r.f()) * low + 0.0012;
                let nd = r.r(0.0, 99.0);
                let fly = if r.f() < 0.015 { r.r(0.002, 0.006) } else { 0.0 };
                let rr = r.r(0.000040, 0.000056);
                // 大円より少し持ち上がった弧（後ろへ流れる）
                let bow = v3(0.0, 0.16 + 0.10 * (cr2 - 0.5), -0.02);
                let pts: Vec<[f32; 4]> = (0..n)
                    .map(|k| {
                        let t = k as f32 / (n - 1) as f32;
                        let s = (d0 * ((1.0 - t) * om).sin() + d1 * (t * om).sin()) / om.sin().max(1e-3);
                        let s = (s + bow * (t * PI).sin() * om * 0.6).norm();
                        let (sa, se) = Scalp::ang(s);
                        // 根元で立ち上がり、編み込みへ滑り込む
                        let h = 0.0010 + vol * sstep(0.0, 0.13, t) * (1.0 + 0.45 * (t * PI).sin()) * (1.0 - 0.55 * sstep(0.75, 1.0, t)) + fly * (t * PI).sin();
                        let h = h + 0.0011 * perlin(v3(t * 5.0, nd, 0.0)) + 0.0018 * perlin(v3(t * 3.0, cr * 50.0, 2.0));
                        let p = sc.at(sa + 0.9 * perlin(v3(t * 4.0, nd, 3.0)), se, h);
                        // 頭の近似半径は1mmほどずれるので、実際の頭皮の外へ必ず出す（生え際が帯状に消えていた）
                        let p = hull.lift(p, 0.0004 + 0.55 * h);
                        [p.x, p.y, p.z, rr]
                    })
                    .collect();
                cv.push(&pts, [r.f(), 0.0, cr, 2.0]);
            }
            // 生え際の産毛
            for _ in 0..(14.0 * q) as usize + 4 {
                let a = r.r(-66.0, 66.0);
                let el = hairline(a) + r.r(-1.8, 3.0);
                let l = r.r(0.008, 0.024);
                let sw = r.r(-0.5, 0.5) + 0.8 * a.signum();
                let nd = r.r(0.0, 99.0);
                let pts: Vec<[f32; 4]> = (0..8)
                    .map(|k| {
                        let t = k as f32 / 7.0;
                        let s = t * l / 0.095 * 57.3;
                        let g = 0.0003 + 0.0035 * t * (1.0 - 0.4 * t);
                        let p = hull.lift(sc.at(a + sw * s * (0.4 + t), el + s * (0.9 - 1.1 * t), g + 0.001 * perlin(v3(t * 3.0, nd, 0.))), g);
                        [p.x, p.y, p.z, 0.000026 * (1.0 - 0.7 * t)]
                    })
                    .collect();
                cv.push(&pts, [r.f(), 0.0, 0.5, 3.0]);
            }
            cv
        })
        .collect();
    out.extend(top);
    // ---- 編み込み ----
    for side in [-1.0f32, 1.0] {
        let m = 200;
        let cl = braid_line(&sc, side, m);
        let cs: Vec<Curves> = (0..3usize)
            .into_par_iter()
            .map(|k| {
                let mut r = Rng::new(500 + k as u64 + if side > 0.0 { 10 } else { 0 });
                let mut cv = Curves::default();
                let subs: Vec<V2> = (0..5).map(|_| disk(v2(r.f(), r.f()))).collect();
                for _ in 0..(1500.0 * q.max(0.4)) as usize {
                    let sb = subs[r.u() as usize % 5];
                    let o = disk(v2(r.f(), r.f())) * 0.72 + sb * 0.32;
                    let loose = if r.f() < 0.05 { 1.35 } else { 1.0 };
                    let nd = r.r(0.0, 99.0);
                    let rr = r.r(0.000042, 0.000058);
                    let (t0, t1) = (r.r(0.0, 0.05), r.r(0.96, 1.0));
                    let np = 190;
                    let pts: Vec<[f32; 4]> = (0..np)
                        .map(|i| {
                            let t = lerp(t0, t1, i as f32 / (np - 1) as f32);
                            let x = t * m as f32;
                            let j = (x as usize).min(m - 1);
                            let f = x - j as f32;
                            let (p, n) = (cl[j].0.lerp(cl[j + 1].0, f), cl[j].1.lerp(cl[j + 1].1, f).norm());
                            let tn = (cl[(j + 1).min(m)].0 - cl[j.max(1) - 1].0).norm();
                            let u = n.cross(tn).norm();
                            let rad = 0.0150 * sstep(-0.05, 0.12, t) * (1.0 + 0.10 * (1.0 - t));
                            let w = t * TAU * 3.7 + k as f32 * TAU / 3.0;
                            let (cx, cy) = (0.92 * w.sin(), 0.42 * (2.0 * w).sin());
                            // 束の断面は進む向きにつぶれる
                            let tw = t * 9.0;
                            let q = v2(o.x * tw.cos() - o.y * tw.sin(), o.x * tw.sin() + o.y * tw.cos()) * loose;
                            let nz = 0.0009 * perlin(v3(t * 40.0, nd, 0.0));
                            let p = p + u * (rad * (cx + 0.60 * q.x) + nz) + n * (rad * (cy + 0.50 * q.y + 0.10) + nz);
                            [p.x, p.y, p.z, rr]
                        })
                        .collect();
                    cv.push(&pts, [r.f(), 0.0, k as f32 / 3.0, 4.0]);
                }
                cv
            })
            .collect();
        out.extend(cs);
    }
    let mut cv = Curves::default();
    for c in &out {
        cv.append(c);
    }
    cv
}
