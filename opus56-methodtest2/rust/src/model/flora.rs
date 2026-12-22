//! 溶け水の岸に咲く春: スノードロップ、クロッカス、アネモネ、プリムラ、草、苔。
//! 花は「咲き具合 o（0=蕾 〜 1=満開）」で形が連続に変わる。水辺ほど開く。
use super::layout::*;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::rng::*;

/// 部位の材質番号
pub const PETAL: u8 = 0;
pub const GREEN: u8 = 1;
pub const HEART: u8 = 2;

/// 花弁1枚。根元が原点、+Y へ伸び、+Z が内側（花の中心側）。
/// `cup`=器のような丸み、`curl`=先の反り、attr=(縦0..1, 横-1..1, 個体乱数, 種)
fn petal(len: f32, wid: f32, cup: f32, curl: f32, tip: f32, nu: usize, seed: f32) -> TriMesh {
    let nv = 10;
    let mut m = TriMesh::new();
    let f = |t: f32, s: f32| -> V3 {
        // 輪郭: 根元細く、肩で最大、先は tip で尖る/丸い
        let w = wid * (t.powf(0.55) * (1.0 - t.powf(lerp(5.0, 1.8, tip))).max(0.0).powf(0.5)).max(0.0) + 0.02 * wid;
        let x = s * w;
        let bend = curl * t * t;
        let y = len * (t - 0.18 * bend.abs() * t);
        let ruffle = 0.05 * wid * (s * 5.0 + seed * 9.0 + t * 4.0).sin() * t * s.abs();
        let z = cup * wid * s * s * (1.0 - 0.4 * t) - len * 0.42 * bend + ruffle - 0.03 * wid * bump(s, 0.18) * (1.0 - t);
        v3(x, y, z)
    };
    for i in 0..=nu {
        for j in 0..=nv {
            let (t, s) = (i as f32 / nu as f32, j as f32 / nv as f32 * 2.0 - 1.0);
            m.v.push(f(t, s));
            m.attr.push([t, s, seed, 0.0]);
        }
    }
    let w = nv as u32 + 1;
    for i in 0..nu as u32 {
        for j in 0..nv as u32 {
            let a = i * w + j;
            m.tri.push([a, a + 1, a + w]);
            m.tri.push([a + 1, a + w + 1, a + w]);
        }
    }
    m.compute_normals();
    m.with_mat(PETAL)
}
/// 花弁を軸 +Y のまわりに輪で並べる。`open` は軸からの開き角
fn whorl(o: &mut TriMesh, n: usize, open: f32, phase: f32, r0: f32, y0: f32, mk: impl Fn(usize) -> TriMesh) {
    for i in 0..n {
        let a = (i as f32 + phase) / n as f32 * TAU;
        // 花弁の +Z（内側）が軸を向く
        let m = M3::rot(V3::Y, a).mul(&M3::rot(V3::X, open));
        let out = M3::rot(V3::Y, a).mulv(V3::Z);
        // 回転後、外へ倒れるように: X 軸回り正で +Y が +Z へ倒れる → 内側は −Z
        let p = mk(i).transformed(&Xf::new(M3::rot(V3::Y, PI), V3::ZERO));
        o.append(&p.transformed(&Xf::new(m, out * r0 + V3::Y * y0)));
    }
}
fn stem(path: &[V3], r0: f32, r1: f32) -> TriMesh {
    let n = 20;
    let p: Vec<V3> = (0..=n).map(|i| catmull(path, i as f32 / n as f32)).collect();
    let r: Vec<f32> = (0..=n).map(|i| lerp(r0, r1, i as f32 / n as f32)).collect();
    let mut m = TriMesh::tube(&p, &r, 9).with_mat(GREEN);
    m.attr.iter_mut().for_each(|a| *a = [0.4, 0.0, 0.5, 1.0]);
    m
}
/// 細長い葉（中肋で折れ、先が垂れる）
fn blade(len: f32, wid: f32, lean: f32, droop: f32, fold: f32, seed: f32) -> TriMesh {
    let (nu, nv) = (18usize, 4usize);
    let mut m = TriMesh::new();
    let (mut p, mut ang) = (V3::ZERO, lean);
    let mut rows = vec![];
    for i in 0..=nu {
        let t = i as f32 / nu as f32;
        rows.push((p, ang, t));
        ang += droop * (0.4 + 1.6 * t) / nu as f32;
        p += v3(0.0, ang.cos(), ang.sin()) * (len / nu as f32);
    }
    for (p, ang, t) in rows {
        let w = wid * ((1.0 - t).powf(0.55) * (0.55 + 0.45 * (t * 5.0).min(1.0)));
        let nrm = v3(0.0, -ang.sin(), ang.cos());
        for j in 0..=nv {
            let s = j as f32 / nv as f32 * 2.0 - 1.0;
            m.v.push(p + V3::X * (s * w) - nrm * (s.abs() * w * fold));
            m.attr.push([t, s, seed, 1.0]);
        }
    }
    let w = nv as u32 + 1;
    for i in 0..nu as u32 {
        for j in 0..nv as u32 {
            let a = i * w + j;
            m.tri.push([a, a + 1, a + w]);
            m.tri.push([a + 1, a + w + 1, a + w]);
        }
    }
    m.compute_normals();
    m.with_mat(GREEN)
}
fn stamens(o: &mut TriMesh, n: usize, h: f32, r: f32, spread: f32, y0: f32, g: &mut Rng) {
    for i in 0..n {
        let a = i as f32 * 2.399_963 + g.r(-0.2, 0.2);
        let k = (i as f32 + 0.5) / n as f32;
        let d = v3(a.cos() * spread * k.sqrt(), 1.0, a.sin() * spread * k.sqrt()).norm();
        let p = V3::Y * y0;
        let q = p + d * h * g.r(0.8, 1.1);
        let mut s = TriMesh::tube(&[p, p.lerp(q, 0.5), q], &[r * 0.35; 3], 5);
        s.append(&TriMesh::sphere(q, r, 8));
        s.attr = s.v.iter().map(|v| [(v.y - y0) / h, 0.0, k, 2.0]).collect();
        o.append(&s.with_mat(HEART));
    }
}
/// スノードロップ: うつむく3枚の外花被と短い内花被
pub fn snowdrop(o: f32, seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let h = g.r(0.085, 0.13);
    let mut m = stem(&[V3::ZERO, v3(0.0, h * 0.5, 0.004), v3(0.0, h * 0.95, 0.010), v3(0.0, h * 1.03, 0.022), v3(0.0, h * 0.97, 0.033)], 0.0013, 0.0007);
    let mut f = TriMesh::new();
    f.append(&TriMesh::sphere(V3::ZERO, 0.0027, 12).with_mat(GREEN));
    let l = lerp(0.012, 0.0195, o);
    whorl(&mut f, 3, lerp(0.05, 0.62, o), 0.0, 0.0012, 0.0015, |i| petal(l, l * 0.36, 0.9, -0.22, 0.75, 14, 0.1 + i as f32 * 0.3));
    let mut inner = TriMesh::new();
    whorl(&mut inner, 3, 0.10, 0.5, 0.0012, 0.0015, |i| petal(l * 0.55, l * 0.27, 0.7, 0.0, 0.1, 10, 0.2 + i as f32 * 0.3));
    inner.attr.iter_mut().for_each(|a| a[3] = 0.5); // 緑の斑
    f.append(&inner);
    if f.attr.len() < f.v.len() {
        f.attr.resize(f.v.len(), [0.0; 4]);
    }
    // 花は下向き
    m.append(&f.transformed(&Xf::new(M3::rot(V3::X, PI - 0.25), v3(0.0, h * 0.97, 0.034))));
    for k in 0..3 {
        let b = blade(g.r(0.08, 0.115), 0.0030, g.r(0.08, 0.30), g.r(0.2, 0.7), 0.35, g.f());
        m.append(&b.transformed(&Xf::new(M3::rot(V3::Y, k as f32 * 2.1 + g.r(-0.4, 0.4)), V3::ZERO)));
    }
    m
}
/// クロッカス: 6枚の花被が杯のように開く
pub fn crocus(o: f32, seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let h = g.r(0.035, 0.055);
    let tilt = g.r(-0.12, 0.12);
    let top = v3(tilt * h, h, 0.0);
    let mut m = stem(&[V3::ZERO, top * 0.5, top], 0.0016, 0.0024);
    m.attr.iter_mut().for_each(|a| a[3] = 1.5); // 白っぽい筒
    let mut f = TriMesh::new();
    let l = lerp(0.030, 0.042, g.f());
    whorl(&mut f, 3, lerp(0.06, 0.62, o), 0.0, 0.0022, 0.0, |i| petal(l, l * 0.34, 0.75, lerp(0.05, -0.25, o), 0.55, 18, i as f32 * 0.31));
    whorl(&mut f, 3, lerp(0.02, 0.48, o), 0.5, 0.0016, 0.001, |i| petal(l * 0.94, l * 0.32, 0.8, lerp(0.05, -0.2, o), 0.55, 18, 0.5 + i as f32 * 0.15));
    if o > 0.25 {
        stamens(&mut f, 5, l * 0.45, 0.0012, 0.35, 0.002, &mut g);
    }
    m.append(&f.transformed(&Xf::new(M3::rot(V3::Z, -tilt * 1.5), top)));
    for k in 0..6 {
        let b = blade(g.r(0.06, 0.10), 0.0016, g.r(0.15, 0.5), g.r(0.5, 1.2), 0.2, g.f());
        m.append(&b.transformed(&Xf::new(M3::rot(V3::Y, k as f32 * 1.05 + g.r(-0.3, 0.3)), V3::ZERO)));
    }
    m
}
/// アネモネ: 丸い花弁が二重に重なり、濃い芯
pub fn anemone(o: f32, seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let h = g.r(0.07, 0.115);
    let lean = v3(g.r(-0.02, 0.02), 0.0, g.r(0.005, 0.03));
    let top = V3::Y * h + lean;
    let mut m = stem(&[V3::ZERO, v3(0.0, h * 0.5, 0.0) + lean * 0.3, top], 0.0016, 0.0012);
    let mut f = TriMesh::new();
    let l = g.r(0.019, 0.025);
    whorl(&mut f, 6, lerp(0.12, 1.22, o), 0.0, 0.002, 0.0, |i| petal(l, l * 0.52, 0.35, lerp(0.3, -0.10, o), 0.05, 14, i as f32 * 0.17));
    whorl(&mut f, 5, lerp(0.06, 1.00, o), 0.4, 0.0016, 0.0008, |i| petal(l * 0.86, l * 0.46, 0.4, lerp(0.35, 0.0, o), 0.05, 14, 0.4 + i as f32 * 0.13));
    if o > 0.3 {
        let mut c = TriMesh::sphere(V3::Y * 0.0022, 0.0031, 16);
        c.attr = vec![[0.0, 0.0, 0.1, 3.0]; c.v.len()];
        f.append(&c.with_mat(HEART));
        stamens(&mut f, 30, 0.0070, 0.00065, 1.5, 0.0010, &mut g);
    }
    let d = (V3::Y + lean * 14.0).norm();
    m.append(&f.transformed(&Xf::new(M3::rot_between(V3::Y, d), top)));
    // 茎葉の襟: 切れ込みのある葉を輪に
    for k in 0..7 {
        let b = blade(g.r(0.018, 0.028), 0.0034, g.r(0.7, 1.1), g.r(0.3, 0.8), 0.25, g.f());
        m.append(&b.transformed(&Xf::new(M3::rot(V3::Y, k as f32 * 0.9 + g.r(-0.2, 0.2)), v3(0.0, h * 0.62, 0.0) + lean * 0.4)));
    }
    m
}
/// プリムラ: ロゼット葉の中に小花が束で咲く
pub fn primula(o: f32, seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let mut m = TriMesh::new();
    // 葉: 幅広でちりめん状
    for k in 0..9 {
        let l = g.r(0.035, 0.058);
        let mut b = petal(l, l * 0.30, -0.35, -0.45, 0.15, 20, g.f());
        for v in &mut b.v {
            v.z += 0.0011 * (v.y * 900.0).sin() * (v.x * 700.0).cos();
        }
        b.compute_normals();
        b.attr.iter_mut().for_each(|a| a[3] = 1.0);
        let b = b.with_mat(GREEN);
        let a = k as f32 * 2.399 + g.r(-0.2, 0.2);
        b_place(&mut m, &b, a, g.r(0.95, 1.30), v3(0.0, 0.001, 0.0));
    }
    for k in 0..7 {
        let a = k as f32 * 2.399;
        let r = 0.016 * (k as f32 / 7.0).sqrt();
        let base = v3(a.cos() * r * 0.4, 0.0, a.sin() * r * 0.4);
        let top = v3(a.cos() * r, g.r(0.026, 0.038), a.sin() * r);
        m.append(&stem(&[base, base.lerp(top, 0.5) + V3::Y * 0.004, top], 0.0009, 0.0008));
        let oo = sat(o * g.r(0.7, 1.2));
        let mut f = TriMesh::new();
        whorl(&mut f, 5, lerp(0.1, 1.38, oo), 0.0, 0.0009, 0.0, |i| {
            let mut p = petal(0.0095, 0.0050, 0.15, -0.05, 0.0, 10, i as f32 * 0.2);
            // ハート形の切れ込み
            for (v, a) in p.v.iter_mut().zip(&p.attr) {
                v.y -= 0.0020 * bump(a[1], 0.28) * sstep(0.6, 1.0, a[0]);
            }
            p.compute_normals();
            p
        });
        let d = v3(a.cos() * 0.5, 1.0, a.sin() * 0.5).norm();
        m.append(&f.transformed(&Xf::new(M3::rot_between(V3::Y, d).mul(&M3::rot(V3::Y, a)), top)));
    }
    m
}
/// 髪に挿す小花（花の中心が原点、+Y へ開く）。葉を2枚添える
pub fn blossom(seed: u64) -> TriMesh {
    let mut g = Rng::new(seed + 70);
    let mut m = TriMesh::new();
    let o = g.r(0.75, 1.0);
    whorl(&mut m, 5, lerp(0.5, 1.32, o), g.f(), 0.0010, 0.0, |i| {
        let mut p = petal(0.0100, 0.0054, 0.22, -0.10, 0.0, 14, i as f32 * 0.2 + g_frac(seed));
        for (v, a) in p.v.iter_mut().zip(&p.attr) {
            v.y -= 0.0021 * bump(a[1], 0.28) * sstep(0.6, 1.0, a[0]);
        }
        p.compute_normals();
        p
    });
    stamens(&mut m, 7, 0.0022, 0.00042, 0.5, 0.0, &mut g);
    for k in 0..2 {
        let l = g.r(0.011, 0.016);
        let mut b = petal(l, l * 0.26, 0.5, -0.3, 0.8, 14, g.f());
        b.attr.iter_mut().for_each(|a| a[3] = 1.0);
        let b = b.with_mat(GREEN);
        b_place(&mut m, &b, g.r(0.0, 3.0) + k as f32 * PI, 1.45, v3(0.0, -0.0022, 0.0));
    }
    m
}
fn g_frac(s: u64) -> f32 {
    (s as f32 * 0.618).fract()
}
fn b_place(m: &mut TriMesh, b: &TriMesh, a: f32, open: f32, p: V3) {
    let r = M3::rot(V3::Y, a).mul(&M3::rot(V3::X, open)).mul(&M3::rot(V3::Y, PI));
    m.append(&b.clone().transformed(&Xf::new(r, p)));
}
/// 草の一株
pub fn tuft(seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let mut m = TriMesh::new();
    for _ in 0..34 {
        let b = blade(g.r(0.022, 0.075), g.r(0.0007, 0.0014), g.r(0.0, 0.45), g.r(0.2, 1.4), 0.3, g.f());
        let (a, r) = (g.r(0.0, TAU), 0.016 * g.f().sqrt());
        m.append(&b.transformed(&Xf::new(M3::rot(V3::Y, a), v3(a.sin() * r, -0.002, a.cos() * r))));
    }
    m
}
/// 苔のひとかけら: 短い毛のような葉がびっしり
pub fn moss(seed: u64) -> TriMesh {
    let mut g = Rng::new(seed);
    let mut m = TriMesh::new();
    for _ in 0..150 {
        let (a, r) = (g.r(0.0, TAU), 0.024 * g.f().sqrt());
        let dome = 0.008 * (1.0 - sq(r / 0.026)).max(0.0);
        let p = v3(a.sin() * r, dome - 0.002, a.cos() * r);
        let h = g.r(0.003, 0.0065);
        let d = (V3::Y + v3(g.n(), 0.0, g.n()) * 0.38).norm();
        let t = d.cross(v3(g.n(), 0.2, g.n())).norm() * h * 0.17;
        let b = m.v.len() as u32;
        let k = g.f();
        m.v.extend([p - t, p + t, p + d * h]);
        m.attr.extend([[0.0, -1.0, k, 1.0], [0.0, 1.0, k, 1.0], [1.0, 0.0, k, 1.0]]);
        m.tri.push([b, b + 1, b + 2]);
    }
    m.compute_normals();
    m.with_mat(GREEN)
}
#[derive(Copy, Clone, Debug, PartialEq, Eq, Hash)]
pub enum Kind {
    Snowdrop,
    Crocus,
    Anemone,
    Primula,
    Tuft,
    Moss,
}
pub struct Plant {
    pub kind: Kind,
    /// 咲き具合 0..1
    pub open: f32,
    pub seed: u64,
    pub x: Xf,
}
/// 水辺に植える。岸から離れるほど蕾、さらに外は雪だけ
pub fn plant() -> Vec<Plant> {
    let mut g = Rng::new(404);
    let mut o = vec![];
    let mut taken: Vec<(V2, f32)> = vec![];
    let foot = v2(PRINCESS.x, PRINCESS.z);
    let put = |g: &mut Rng, kind: Kind, x: f32, z: f32, open: f32, r: f32, sc: f32, o: &mut Vec<Plant>, taken: &mut Vec<(V2, f32)>| {
        let p = v2(x, z);
        // 台座と裾の下には生やさない
        if (x - PED.x).abs() < 1.27 && (z - PED.z).abs() < 0.75 || (p - foot).len() < 0.66 {
            return;
        }
        if r > 0.0 && taken.iter().any(|(q, s)| (p - *q).len() < r + s) {
            return;
        }
        if r > 0.0 {
            taken.push((p, r));
        }
        let y = floor_h(x, z);
        let e = 0.02;
        let n = v3(floor_h(x - e, z) - floor_h(x + e, z), 2.0 * e, floor_h(x, z - e) - floor_h(x, z + e)).norm();
        let up = V3::Y.lerp(n, 0.45).norm();
        let m = M3::rot_between(V3::Y, up).mul(&M3::rot(V3::Y, g.r(0.0, TAU))).mul(&M3::scale(V3::splat(sc)));
        o.push(Plant { kind, open: open.clamp(0.0, 1.0), seed: g.u() as u64 % 6, x: Xf::new(m, v3(x, y - 0.002, z)) });
    };
    let bed = |x: f32, z: f32| -> f32 { stream_sd(x, z).0 };
    // 花
    for _ in 0..13000 {
        let (x, z) = (g.r(-2.3, 2.4), g.r(0.15, 5.6));
        let d = bed(x, z);
        if !(0.03..0.78).contains(&d) {
            continue;
        }
        // 群れて咲く
        let cl = fbm(v3(x * 1.9, 5.0, z * 1.9), 3) + 0.22;
        if g.f() > sat(cl * 2.4 + 0.12) * sstep(0.80, 0.16, d) {
            continue;
        }
        let open = 1.16 - d * 1.45 + g.r(-0.25, 0.15);
        let sel = fbm(v3(x * 1.2 + 9.0, 1.0, z * 1.2), 2) + g.r(-0.25, 0.25);
        let (k, r, s) = if sel < -0.13 {
            (Kind::Snowdrop, 0.015, g.r(1.15, 1.6))
        } else if sel < 0.06 {
            (Kind::Crocus, 0.022, g.r(1.2, 1.65))
        } else if sel < 0.22 {
            (Kind::Anemone, 0.028, g.r(1.15, 1.65))
        } else {
            (Kind::Primula, 0.044, g.r(1.15, 1.55))
        };
        // 外側ほど芽吹いたばかりで背が低い。根元には必ず緑を添える（茎だけが雪から突き出ると棒に見える）
        let s = s * lerp(1.0, 0.50, sstep(0.22, 0.72, d));
        put(&mut g, k, x, z, open, r, s, &mut o, &mut taken);
        if d > 0.26 {
            let (t, a, b) = (g.r(0.55, 0.85), g.r(-0.012, 0.012), g.r(-0.012, 0.012));
            put(&mut g, Kind::Moss, x + a, z + b, 1.0, 0.0, t, &mut o, &mut taken);
            for _ in 0..2 {
                let (t, a, b) = (g.r(0.40, 0.62), g.r(-0.02, 0.02), g.r(-0.02, 0.02));
                put(&mut g, Kind::Tuft, x + a, z + b, 1.0, 0.0, t, &mut o, &mut taken);
            }
        }
    }
    // 草と苔（花の足元を埋める）
    for _ in 0..24000 {
        let (x, z) = (g.r(-2.2, 2.3), g.r(0.12, 5.6));
        let d = bed(x, z);
        if !(-0.015..0.55).contains(&d) {
            continue;
        }
        let cover = sstep(0.55, 0.06, d + 0.16 * fbm(v3(x * 3.0, 2.0, z * 3.0), 3));
        if g.f() > cover {
            continue;
        }
        if g.f() < 0.72 {
            let s = g.r(0.8, 1.5) * (0.5 + 0.5 * cover);
            put(&mut g, Kind::Moss, x, z, 1.0, 0.0, s, &mut o, &mut taken);
        } else if d > 0.0 {
            let s = g.r(0.55, 1.15) * (0.45 + 0.55 * cover);
            put(&mut g, Kind::Tuft, x, z, 1.0, 0.0, s, &mut o, &mut taken);
        }
    }
    // 台座の縁に積もった雪の割れ目からも少し
    o
}
pub fn make(k: Kind, open: f32, seed: u64) -> TriMesh {
    let mut m = match k {
        Kind::Snowdrop => snowdrop(open, seed),
        Kind::Crocus => crocus(open, seed),
        Kind::Anemone => anemone(open, seed),
        Kind::Primula => primula(open, seed),
        Kind::Tuft => tuft(seed),
        Kind::Moss => moss(seed),
    };
    m.attr.resize(m.v.len(), [0.0; 4]);
    m
}
