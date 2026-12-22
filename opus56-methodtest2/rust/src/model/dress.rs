//! ドレス: 身頃（体から型を起こす）、袖・スカート・チュール（布の物理）、縁飾り。
use super::layout;
use super::princess::*;
use crate::bvh_ray::Caster;
use crate::cloth::*;
use crate::math::*;
use crate::mesh::*;
use crate::noise::*;
use crate::sdf::*;
use rayon::prelude::*;
use std::collections::HashMap;

/// 腰の高さ（人体座標）
pub const WAIST: f32 = 1.045;

pub struct Dress {
    /// 肌（服に隠れる所を除いたもの）
    pub skin: TriMesh,
    pub bodice: TriMesh,
    pub skirt: TriMesh,
    pub tulle: TriMesh,
    pub sleeves: [TriMesh; 2],
    /// 金の縁飾り・帯・袖口
    pub trim: TriMesh,
    pub sash: TriMesh,
}
/// 身頃の型紙。正なら布がある。座標は変形前（高さは人体座標）
fn pattern(p: V3, arm: (V3, V3, V3)) -> f32 {
    let ax = p.x.abs();
    let front = sstep(-0.03, 0.03, p.z);
    // 襟ぐり: 前は鎖骨の下でゆるいハート形、後ろは浅い船底形
    let f = 1.272 + 0.008 * bump(ax - 0.042, 0.030) + 0.17 * sstep(0.045, 0.150, ax).powf(1.25);
    let b = 1.285 + 0.17 * sstep(0.040, 0.150, ax).powf(1.2);
    let neck = lerp(b, f, front) - p.y;
    // 腰: 前中心が下がるバスク
    let waist = p.y - (WAIST - 0.075 * bump(p.x, 0.050) * front);
    // 袖ぐり
    let q = v3(ax, p.y, p.z);
    // 腕の筒の中だけを面で切る（胴の脇は残す）
    let r = q - arm.0;
    let along = r.dot(arm.2).max(0.0);
    let hole = (0.014 - r.dot(arm.1)).max((r - arm.2 * along).len() - 0.080);
    neck.min(waist).min(hole).min(0.205 - ax)
}
/// 布と肌の境を等値線で切る。残す側は g>0
fn clip(m: &TriMesh, g: &[f32]) -> TriMesh {
    let mut o = TriMesh { rest: vec![], ..Default::default() };
    let mut map: HashMap<(u32, u32), u32> = HashMap::new();
    let mut vert = |o: &mut TriMesh, a: u32, b: u32| -> u32 {
        let k = (a.min(b), a.max(b));
        *map.entry(k).or_insert_with(|| {
            let (a, b) = (k.0 as usize, k.1 as usize);
            let t = if a == b { 0.0 } else { (g[a] / (g[a] - g[b])).clamp(0.0, 1.0) };
            o.v.push(m.v[a].lerp(m.v[b], t));
            if !m.rest.is_empty() {
                o.rest.push(m.rest[a].lerp(m.rest[b], t));
            }
            if !m.attr.is_empty() {
                o.attr.push(std::array::from_fn(|i| lerp(m.attr[a][i], m.attr[b][i], t)));
            }
            o.v.len() as u32 - 1
        })
    };
    for t in &m.tri {
        let mut poly = vec![];
        for k in 0..3 {
            let (a, b) = (t[k], t[(k + 1) % 3]);
            let (ga, gb) = (g[a as usize], g[b as usize]);
            if ga > 0.0 {
                poly.push(vert(&mut o, a, a));
            }
            if (ga > 0.0) != (gb > 0.0) {
                poly.push(vert(&mut o, a, b));
            }
        }
        for k in 1..poly.len().max(1) - 1 {
            let q = [poly[0], poly[k], poly[k + 1]];
            if q[0] != q[1] && q[1] != q[2] && q[0] != q[2] {
                o.tri.push(q);
            }
        }
    }
    o.compute_normals();
    o
}
/// UV の継ぎ目で割れた頂点を位置で縫い合わせる（縁の検出に必要）
fn weld(m: &TriMesh) -> TriMesh {
    let mut map: HashMap<[u32; 3], u32> = HashMap::new();
    let mut o = TriMesh::default();
    let id: Vec<u32> = (0..m.v.len())
        .map(|i| {
            *map.entry(m.rest[i].arr().map(f32::to_bits)).or_insert_with(|| {
                o.v.push(m.v[i]);
                o.rest.push(m.rest[i]);
                o.v.len() as u32 - 1
            })
        })
        .collect();
    o.tri = m.tri.iter().map(|t| t.map(|i| id[i as usize])).collect();
    o.compute_normals();
    o
}
/// 開いた縁をたどって輪にする
fn loops(m: &TriMesh) -> Vec<Vec<u32>> {
    let mut e: HashMap<(u32, u32), i32> = HashMap::new();
    for t in &m.tri {
        for k in 0..3 {
            let (a, b) = (t[k], t[(k + 1) % 3]);
            *e.entry((a.min(b), a.max(b))).or_insert(0) += if a < b { 1 } else { -1 };
        }
    }
    let mut next: HashMap<u32, u32> = HashMap::new();
    for ((a, b), c) in e {
        match c {
            1 => {
                next.insert(a, b);
            }
            -1 => {
                next.insert(b, a);
            }
            _ => {}
        }
    }
    let mut out = vec![];
    while let Some(&s) = next.keys().min() {
        let mut l = vec![s];
        let mut c = s;
        while let Some(n) = next.remove(&c) {
            if n == s {
                break;
            }
            l.push(n);
            c = n;
        }
        if l.len() > 40 {
            out.push(l);
        }
    }
    out
}
/// 閉じた輪を等間隔に n 点へ（少し均す）
fn resample(l: &[V3], n: usize, smooth: usize) -> Vec<V3> {
    let mut acc = vec![0.0];
    for i in 0..l.len() {
        acc.push(acc[i] + (l[(i + 1) % l.len()] - l[i]).len());
    }
    let tot = *acc.last().unwrap();
    let mut o: Vec<V3> = (0..n)
        .map(|k| {
            let s = k as f32 / n as f32 * tot;
            let i = acc.partition_point(|a| *a <= s).clamp(1, l.len()) - 1;
            let t = (s - acc[i]) / (acc[i + 1] - acc[i]).max(1e-9);
            l[i].lerp(l[(i + 1) % l.len()], t)
        })
        .collect();
    for _ in 0..smooth {
        o = (0..n).map(|i| o[(i + n - 1) % n] * 0.25 + o[i] * 0.5 + o[(i + 1) % n] * 0.25).collect();
    }
    o
}
/// 輪に沿って断面 (外向き, 上向き) を掃く。`up` は各点の上方向
fn sweep(l: &[V3], prof: &[(f32, f32)], up: impl Fn(usize) -> V3) -> TriMesh {
    let n = l.len();
    let c = l.iter().copied().sum::<V3>() / n as f32;
    let k = prof.len();
    let mut m = TriMesh::new();
    let mut s = 0.0;
    for i in 0..=n {
        let p = l[i % n];
        let u = up(i % n).norm();
        let t = (l[(i + 1) % n] - l[(i + n - 1) % n]).norm();
        let mut o = t.cross(u).norm();
        if o.dot(p - c) < 0.0 {
            o = -o
        }
        for (j, (a, b)) in prof.iter().enumerate() {
            m.v.push(p + o * *a + u * *b);
            m.attr.push([s, j as f32 / (k - 1) as f32, 0.0, 0.0]);
        }
        s += (l[(i + 1) % n] - p).len();
    }
    for i in 0..n as u32 {
        for j in 0..k as u32 - 1 {
            let a = i * k as u32 + j;
            let b = a + k as u32;
            m.tri.push([a, b, a + 1]);
            m.tri.push([a + 1, b, b + 1]);
        }
    }
    m.compute_normals();
    // 外を向いているか確かめ、逆なら裏返す
    let j = k / 2;
    let flip = m.n[j].dot(m.v[j] - c) < 0.0;
    if flip {
        m.tri.iter_mut().for_each(|t| t.swap(1, 2));
        m.compute_normals();
    }
    m
}
/// 撚り紐の縁飾り
fn piping(l: &[V3], r: f32) -> TriMesh {
    let n = l.len();
    let mut p = l.to_vec();
    p.push(l[0]);
    let mut m = TriMesh::tube(&p, &vec![r; n + 1], 12);
    for a in &mut m.attr {
        a[2] = 1.0;
    }
    m
}
/// 裾広がりの張り骨（パニエ）の半径
fn bell(h: f32) -> f32 {
    curve1(&[(-0.05, 0.10), (0.0, 0.118), (0.05, 0.152), (0.12, 0.196), (0.25, 0.262), (0.45, 0.348), (0.70, 0.432), (1.1, 0.525)], h)
}
/// 角度と高さで引く、外へ張り出した半径の表（上に重ねる布の土台）
struct Envelope {
    r: Vec<f32>,
}
const EA: usize = 540;
const EH: usize = 220;
impl Envelope {
    fn key(p: V3) -> (f32, f32) {
        ((p.z - axis_z(p.y)).atan2(p.x) / TAU + 0.5, (WAIST + 0.06 - p.y) / (WAIST + 0.08))
    }
    fn new(m: &TriMesh, gap: f32) -> Envelope {
        let mut r = vec![0.0f32; EA * EH];
        for t in &m.tri {
            let c = (m.v[t[0] as usize] + m.v[t[1] as usize] + m.v[t[2] as usize]) / 3.0;
            for q in t.iter().map(|i| m.v[*i as usize]).chain([c]) {
                let (a, h) = Self::key(q);
                let (i, j) = ((a * EA as f32) as usize % EA, (sat(h) * (EH - 1) as f32) as usize);
                let l = v2(q.x, q.z - axis_z(q.y)).len();
                r[j * EA + i] = r[j * EA + i].max(l + gap);
            }
        }
        // ひだの谷をある程度埋める（上の布は谷底まで落ちない）
        for _ in 0..3 {
            let s = r.clone();
            r.par_chunks_mut(EA).enumerate().for_each(|(j, row)| {
                for (i, v) in row.iter_mut().enumerate() {
                    let n = |di: i32| s[j * EA + (i as i32 + di).rem_euclid(EA as i32) as usize];
                    *v = v.max(0.5 * (n(-2) + n(2))).max(0.5 * (n(-1) + n(1)));
                }
            });
        }
        Envelope { r }
    }
    fn at(&self, p: V3) -> f32 {
        let (a, h) = Self::key(p);
        let (x, y) = (a * EA as f32 - 0.5, sat(h) * (EH - 1) as f32);
        let (i, j) = (x.floor(), (y as usize).min(EH - 2));
        let g = |di: i32, dj: usize| self.r[(j + dj) * EA + (i as i32 + di).rem_euclid(EA as i32) as usize];
        lerp(lerp(g(0, 0), g(1, 0), x - i), lerp(g(0, 1), g(1, 1), x - i), y - j as f32)
    }
}
/// 裾が後ろへ流れる分だけ軸をずらす
fn axis_z(y: f32) -> f32 {
    let h = (WAIST - y).max(0.0);
    0.004 - 0.085 * h
}
struct Ground {
    h: Vec<f32>,
    w: Xf,
}
const GN: usize = 260;
impl Ground {
    fn new() -> Ground {
        let w = layout::princess_xf();
        let h = (0..GN * GN)
            .into_par_iter()
            .map(|k| {
                let p = w.p(v3((k % GN) as f32 * 0.01 - 1.3, 0.0, (k / GN) as f32 * 0.01 - 1.3));
                layout::floor_h(p.x, p.z) + 0.004
            })
            .collect();
        Ground { h, w }
    }
    fn at(&self, p: V3) -> f32 {
        let i = ((p.x + 1.3) * 100.0).clamp(0.0, GN as f32 - 1.0) as usize;
        let j = ((p.z + 1.3) * 100.0).clamp(0.0, GN as f32 - 1.0) as usize;
        self.h[j * GN + i]
    }
    /// 床と台座
    fn push(&self, mut p: V3, hit: &mut Option<V3>) -> V3 {
        let g = self.at(p);
        if p.y < g {
            p.y = g;
            *hit = Some(V3::Y);
        }
        let q = self.w.p(p);
        // 台座（下段の板と本体）。世界の −X 側の面へ押し戻す
        let e = q - layout::PED;
        let edge = if p.y < 0.19 { 1.255 } else { 1.165 };
        if p.y < layout::PED_H + 0.02 && e.x > -edge && e.x < 0.0 && e.z.abs() < 0.76 {
            p = self.w.inverse().p(v3(layout::PED.x - edge, q.y, q.z));
            *hit = Some(self.w.m.tmulv(-V3::X));
        }
        p
    }
}
/// 6元連立一次方程式（部分枢軸つき消去）
fn solve6(mut a: [[f64; 7]; 6]) -> [f64; 6] {
    for c in 0..6 {
        let p = (c..6).max_by(|x, y| a[*x][c].abs().total_cmp(&a[*y][c].abs())).unwrap();
        a.swap(c, p);
        for r in 0..6 {
            if r != c {
                let k = a[r][c] / a[c][c];
                for j in c..7 {
                    a[r][j] -= k * a[c][j];
                }
            }
        }
    }
    std::array::from_fn(|i| a[i][6] / a[i][i])
}
pub fn build(b: &Body, q: f32) -> Dress {
    let lift = v3(0.0, b.lift, 0.0);
    let m = &weld(&b.mesh);
    // 袖ぐりの面: 変形前の上腕の付け根と向き
    let h = super::face::load_human().rest_pose();
    let s0 = h.head("upperarm01.L") + lift;
    let dir = (h.head("lowerarm01.L") - h.head("upperarm01.L")).norm();
    let arm = (s0, (dir + v3(0.35, 0.30, 0.0)).norm(), dir);
    let body_sdf = Grid::from_mesh(m, 0.007, 0.05);
    // ---- 身頃 ----
    let g: Vec<f32> = m.rest.par_iter().map(|p| pattern(*p + lift, arm)).collect();
    // 近傍の表
    let mut nb: Vec<Vec<u32>> = vec![vec![]; m.v.len()];
    for t in &m.tri {
        for k in 0..3 {
            nb[t[k] as usize].push(t[(k + 1) % 3]);
        }
    }
    let act: Vec<usize> = (0..m.v.len()).filter(|&i| g[i] > -0.03).collect();
    // 下着で整えた形にする: 縮まない平滑化 (Taubin) で細かな起伏だけを消し、布の厚みぶん膨らませる
    let mut pos: Vec<V3> = m.v.clone();
    for it in 0..420 {
        let k0 = if it % 2 == 0 { 0.62 } else { -0.635 };
        let np: Vec<V3> = act
            .par_iter()
            .map(|&i| {
                let l = &nb[i];
                let a = l.iter().map(|&k| pos[k as usize]).sum::<V3>() / l.len().max(1) as f32;
                pos[i] + (a - pos[i]) * (k0 * sstep(-0.03, -0.01, g[i]))
            })
            .collect();
        for (i, p) in act.iter().zip(np) {
            pos[*i] = p;
        }
    }
    // 胸の頂は小さな突起が残るので、そこだけ調和的に埋めて丸い覆いにする
    for sx in [1.0f32, -1.0] {
        let tip = act
            .iter()
            .copied()
            .filter(|&i| { let r = m.rest[i] + lift; (0.04..0.13).contains(&(r.x * sx)) && (1.08..1.24).contains(&r.y) })
            .max_by(|a, b| m.rest[*a].z.total_cmp(&m.rest[*b].z))
            .unwrap();
        let c = m.rest[tip];
        // 周りの輪に二次曲面を当てはめ、中を置き換える（面の丸みが続く）
        let near: Vec<usize> = act.iter().copied().filter(|&i| (m.rest[i] - c).len() < 0.058).collect();
        let o = pos[tip];
        let n = near.iter().map(|&i| m.n[i]).sum::<V3>().norm();
        let f = Frame::from_n(n);
        let basis = |q: V3| -> [f64; 6] {
            let (u, v) = (q.x as f64 * 20.0, q.y as f64 * 20.0);
            [1.0, u, v, u * u, u * v, v * v]
        };
        let mut a = [[0.0f64; 7]; 6];
        for &i in &near {
            if (m.rest[i] - c).len() < 0.030 {
                continue;
            }
            let q = f.to_local(pos[i] - o);
            let e = basis(q);
            for r in 0..6 {
                for k in 0..6 {
                    a[r][k] += e[r] * e[k];
                }
                a[r][6] += e[r] * q.z as f64;
            }
        }
        let k = solve6(a);
        for &i in &near {
            let w = sstep(0.040, 0.022, (m.rest[i] - c).len());
            let q = f.to_local(pos[i] - o);
            let z: f64 = basis(q).iter().zip(&k).map(|(a, b)| a * b).sum();
            pos[i] = pos[i].lerp(o + f.to_world(v3(q.x, q.y, z as f32)), w);
        }
    }
    {
        let mut t = m.clone();
        t.v = pos;
        t.compute_normals();
        pos = t.v.par_iter().zip(&t.n).map(|(p, n)| *p + *n * 0.0050).collect();
        // 胸の谷を布が渡る: 前へ張り出す向きにだけ大きく均す
        for _ in 0..520 {
            let np: Vec<V3> = act
                .par_iter()
                .map(|&i| {
                    let l = &nb[i];
                    let a = l.iter().map(|&k| pos[k as usize]).sum::<V3>() / l.len().max(1) as f32;
                    let d = a - pos[i];
                    let n = t.n[i];
                    pos[i] + n * (d.dot(n).max(0.0) * 0.9 * sstep(-0.02, 0.01, g[i]))
                })
                .collect();
            for (i, p) in act.iter().zip(np) {
                pos[*i] = p;
            }
        }
    }
    // 芯地の入った身頃: 体の軸まわりの半径の表を大きくならし、凹凸を布が渡る形にする
    {
        const NA: usize = 144;
        const NH: usize = 72;
        let (y0, y1) = (WAIST - 0.09, 1.40);
        let key = |p: V3| (((p.x.atan2(p.z + 0.004)) / TAU + 0.5) * NA as f32, sat((p.y - y0) / (y1 - y0)) * (NH - 1) as f32);
        let torso: Vec<usize> = act.iter().copied().filter(|&i| m.rest[i].x.abs() < 0.19 && m.v[i].y < 1.42).collect();
        let rad = |p: V3| v2(p.x, p.z + 0.004).len();
        let (mut r, mut w) = (vec![0.0f32; NA * NH], vec![0.0f32; NA * NH]);
        for &i in &torso {
            let (a, h) = key(pos[i]);
            let k = h as usize * NA + a as usize % NA;
            r[k] += rad(pos[i]);
            w[k] += 1.0;
        }
        for k in 0..NA * NH {
            if w[k] > 0.0 { r[k] /= w[k] }
        }
        let relax = |r: &mut Vec<f32>, n: usize, fix: &dyn Fn(usize, f32, f32) -> f32| {
            for _ in 0..n {
                let s = r.clone();
                for j in 0..NH {
                    for i in 0..NA {
                        let q = [s[j * NA + (i + 1) % NA], s[j * NA + (i + NA - 1) % NA], s[(j + 1).min(NH - 1) * NA + i], s[j.saturating_sub(1) * NA + i]];
                        let (c, t) = q.iter().filter(|x| **x > 0.0).fold((0.0, 0.0), |(c, t), x| (c + 1.0, t + x));
                        if c > 0.0 { r[j * NA + i] = fix(j * NA + i, s[j * NA + i], t / c) }
                    }
                }
            }
        };
        // 空きを埋める
        let have = w.clone();
        relax(&mut r, 160, &|k, o, a| if have[k] > 0.0 { o } else { a });
        let r0 = r.clone();
        // 谷は渡し、山は少しだけ抑える
        relax(&mut r, 46, &|k, o, a| if a > o { a } else { lerp(o, a, 0.30).max(r0[k] - 0.013) });
        relax(&mut r, 5, &|_, o, a| 0.4 * o + 0.6 * a);
        for &i in &torso {
            let (a, h) = key(pos[i]);
            let (a0, h0) = (a.floor(), (h as usize).min(NH - 2));
            let g = |t: &[f32], di: usize, dj: usize| t[(h0 + dj) * NA + (a0 as usize + di) % NA];
            let at = |t: &[f32]| lerp(lerp(g(t, 0, 0), g(t, 1, 0), a - a0), lerp(g(t, 0, 1), g(t, 1, 1), a - a0), h - h0 as f32);
            let front = sstep(-0.03, 0.03, pos[i].z);
            // 肩・襟ぐりの縁・背中は元の形に戻していく
            let k = sstep(1.34, 1.28, pos[i].y) * front * sstep(0.002, 0.035, pattern(m.rest[i] + lift, arm));
            let d = (at(&r) - at(&r0)) * k;
            let u = v3(pos[i].x, 0.0, pos[i].z + 0.004).norm();
            pos[i] += u * d;
        }
    }
    let mut bm = m.clone();
    bm.v = pos;
    bm.attr = m.rest.iter().zip(&g).map(|(r, g)| [r.x, r.y + b.lift - WAIST, *g, r.z]).collect();
    let bodice = clip(&bm, &g);
    let ls = loops(&bodice);
    let mean = |l: &Vec<u32>| l.iter().map(|&i| bodice.rest[i as usize] + lift).sum::<V3>() / l.len() as f32;
    for l in &ls {
        eprintln!("    縁の輪 {} 点 中心 {:?}", l.len(), mean(l));
    }
    let find = |f: &dyn Fn(V3) -> bool| -> Vec<V3> {
        let l = ls.iter().filter(|l| f(mean(l))).max_by_key(|l| l.len()).expect("縁の輪が見つからない");
        l.iter().map(|&i| bodice.v[i as usize]).collect()
    };
    let waist = find(&|c| c.y < 1.12 && c.x.abs() < 0.05);
    let neck = find(&|c| c.y > 1.2 && c.x.abs() < 0.05);
    let holes = [find(&|c| c.x > 0.1), find(&|c| c.x < -0.1)];
    // ---- 肌: 服の下は捨てる ----
    let m = &b.mesh;
    let g: Vec<f32> = m.rest.par_iter().map(|p| pattern(*p + lift, arm)).collect();
    let sg: Vec<f32> = m.rest.iter().zip(&g).map(|(r, g)| (0.014 - g).min(r.y + b.lift - (WAIST - 0.10)).max(if r.x.abs() > 0.22 { 1.0 } else { -1.0 })).collect();
    let skin = clip(m, &sg);

    // ---- 縁飾り ----
    let mut trim = piping(&resample(&neck, 420, 6), 0.0021);
    let nl = resample(&neck, 420, 6);
    trim.append(&piping(&nl.iter().map(|p| *p - v3(0., 0.0075, 0.) + v3(p.x, 0., p.z).norm() * 0.0012).collect::<Vec<_>>(), 0.0011));
    for l in &holes {
        trim.append(&piping(&resample(l, 260, 6), 0.0019));
    }
    // ---- スカート ----
    let ground = Ground::new();
    let (nu, nv) = ((760.0 / q) as usize, (230.0 / q) as usize);
    let wl = resample(&waist, nu, 10);
    // 輪の向きと始点を角度にそろえる: u=0 が +X、u 増加で +Z 側へ
    let ang = |p: &V3| p.z.atan2(p.x);
    let ccw = {
        let mut a = 0.0;
        for i in 0..nu {
            let (p, q) = (wl[i], wl[(i + 1) % nu]);
            a += p.x * q.z - p.z * q.x;
        }
        a > 0.0
    };
    let mut wl = wl;
    if !ccw {
        wl.reverse();
    }
    let st = (0..nu).min_by(|a, b| ang(&wl[*a]).abs().total_cmp(&ang(&wl[*b]).abs())).unwrap();
    wl.rotate_left(st);
    let per: f32 = (0..nu).map(|i| (wl[(i + 1) % nu] - wl[i]).len()).sum();
    eprintln!("    胴回り {:.3}m  縁の輪 {}", per, ls.len());
    let drape = |seed: f32, npl: f32, gath: f32, hem: f32, off: f32, len: f32, train: f32, hit: &(dyn Fn(V3) -> Option<(V3, V3)> + Sync), grav: f32, bend: f32, frames: usize| -> Cloth {
        let wl = &wl;
        // 角度 0:+X  90°:+Z(前)
        let lv = move |u: f32| len + train * sq(0.5 - 0.5 * (u * TAU).sin()) * 1.0;
        let f = move |u: f32, v: f32| -> V3 {
            let i = (u * nu as f32) as usize % nu;
            let p0 = wl[i];
            let a = ang(&p0);
            let s = v * lv(u);
            // 張り骨に沿って降り、床に着いたら外へ這う
            let ph = u * npl + 0.35 * perlin(v3(u * 11.0, seed, 0.0)) + 0.15 * perlin(v3(u * 31.0, seed, 4.0));
            let pl = (ph * TAU).sin();
            let y = (p0.y - s * 0.90).max(0.012 + 0.01 * (1.0 + pl));
            let past = (s - (p0.y - 0.02) / 0.90).max(0.0);
            let r = bell(p0.y - y) + off + past * 0.9 + 0.024 * pl * (0.15 + v).min(1.0);
            let t = sstep(0.0, 0.06, v);
            let c = v3(r * a.cos(), y, axis_z(y) + r * a.sin());
            v3(p0.x, p0.y - s * 0.90, p0.z).lerp(c, t)
        };
        let mut c = Cloth::new(nu, nv, true, f, |v| per * gath + (hem - per * gath) * v.powf(0.92), lv);
        c.pin_row(0);
        let pr = Params { frames, sub: 8, gravity: grav, shear: 2.0e-7, bend, damp: 1.2, friction: 0.35 };
        c.run(&pr, hit, |_, _| V3::ZERO);
        c
    };
    let under = |p: V3, r: f32, hit: &mut Option<V3>| -> V3 {
        let z = axis_z(p.y);
        let q = v2(p.x, p.z - z);
        let l = q.len();
        if l < r && l > 1e-5 && p.y < WAIST - 0.01 {
            let n = v3(q.x / l, 0.25, q.y / l).norm();
            *hit = Some(n);
            return v3(q.x / l * r, p.y, z + q.y / l * r);
        }
        p
    };
    let hit1 = |p: V3| -> Option<(V3, V3)> {
        let mut h = None;
        let mut x = p;
        // 骨組みは腰では楕円、下で円
        let hh = WAIST - p.y;
        let a = (p.z - axis_z(p.y)).atan2(p.x);
        let el = lerp(0.76, 1.0, sstep(0.0, 0.30, hh));
        x = under(x, bell(hh) * (a.cos().powi(2) + (a.sin() * el).powi(2)).sqrt(), &mut h);
        let d = if x.x.abs() < 0.19 { body_sdf.get(x) } else { 1.0 }; // 脇に下ろした手には触れさせない
        if d < 0.006 {
            let n = body_sdf.grad(x);
            x += n * (0.006 - d);
            h = Some(n);
        }
        x = ground.push(x, &mut h);
        h.map(|n| (x, n))
    };
    let sk = drape(3.0, 34.0, 2.0, 4.9, 0.030, 1.155, 0.34, &hit1, 9.8, 2.5e-6, 85);
    let skirt = sk.mesh(if q > 1.5 { 1 } else { 2 });
    let env = Envelope::new(&skirt, 0.006);
    let hit2 = |p: V3| -> Option<(V3, V3)> {
        let mut h = None;
        let mut x = under(p, env.at(p), &mut h);
        x = ground.push(x, &mut h);
        h.map(|n| (x + n * 0.0, n))
    };
    let tl = drape(8.0, 42.0, 2.5, 5.6, 0.075, 1.135, 0.40, &hit2, 6.0, 1.2e-6, 60);
    let tulle = tl.mesh(if q > 1.5 { 1 } else { 2 });

    // 腰の帯（上に細い金の縁。下は襞に埋もれて途切れ途切れに見えるので付けない）
    let sash = {
        let l: Vec<V3> = resample(&waist, 420, 14);
        let mut prof = vec![];
        for i in 0..=16 {
            let t = i as f32 / 16.0;
            prof.push((0.0045 + 0.0030 * (t * PI).sin() + 0.0012 * (t * 5.0 * PI).sin().abs(), lerp(-0.016, 0.022, t)));
        }
        sweep(&l, &prof, |_| V3::Y)
    };
    for y in [0.0225] {
        let l = resample(&waist, 420, 14);
        let c = l.iter().copied().sum::<V3>() / 420.0;
        trim.append(&piping(&l.iter().map(|p| *p + v3(p.x - c.x, 0., p.z - c.z).norm() * 0.0052 + v3(0., y, 0.)).collect::<Vec<_>>(), 0.0018));
    }
    // ---- 袖 ----
    let cast = Caster::new(m);
    let mut mk = |k: usize| -> TriMesh {
        let side = ["L", "R"][k];
        let n = |b: &str| format!("{b}.{side}");
        let p = &b.pose;
        let hole = &holes[k];
        let c0 = hole.iter().copied().sum::<V3>() / hole.len() as f32;
        let (el, wr) = (p.head(&n("lowerarm01")), p.head(&n("wrist")));
        let fore = (wr - el).norm();
        let cuff = wr - fore * 0.012;
        let path = [c0, c0.lerp(el, 0.5) + (el - c0).norm().cross(V3::X).norm() * 0.0, el, el.lerp(cuff, 0.5), cuff];
        let len = (el - c0).len() + (cuff - el).len();
        let (mu, mv) = ((200.0 / q) as usize, (190.0 / q) as usize);
        // 平行移動枠
        let mut fr = vec![];
        let t0 = (path[1] - path[0]).norm();
        let mut f = Frame::from_nt(t0, V3::Y);
        for j in 0..mv {
            let v = j as f32 / (mv - 1) as f32;
            let c = catmull(&path, v);
            let t = (catmull(&path, (v + 0.01).min(1.0)) - catmull(&path, (v - 0.01).max(0.0))).norm();
            let r = M3::rot_between(f.w, t);
            f = Frame { u: r.mulv(f.u), v: r.mulv(f.v), w: t };
            fr.push((c, f));
        }
        // 袖ぐりの輪を角度順に
        let f0 = fr[0].1;
        let mut hl: Vec<(f32, V3)> = resample(hole, 400, 6).into_iter().map(|p| { let q = f0.to_local(p - c0); (q.y.atan2(q.x), p) }).collect();
        hl.sort_by(|a, b| a.0.total_cmp(&b.0));
        let ring_at = |a: f32| -> V3 {
            let i = hl.partition_point(|x| x.0 < a);
            let (x, y) = (hl[(i + 399) % 400], hl[i % 400]);
            let d = (y.0 - x.0).rem_euclid(TAU).max(1e-5);
            x.1.lerp(y.1, sat((a - x.0).rem_euclid(TAU) / d))
        };
        let fe = fr[mv - 1];
        let wr_at = |a: f32, gap: f32| -> V3 {
            let d = fe.1.u * a.cos() + fe.1.v * a.sin();
            cast.cast(fe.0 + d * 0.12, -d).map_or(fe.0 + d * 0.03, |h| h.0) + d * gap
        };
        let top: Vec<V3> = (0..mu).map(|i| ring_at(i as f32 / mu as f32 * TAU - PI)).collect();
        let bot: Vec<V3> = (0..mu).map(|i| wr_at(i as f32 / mu as f32 * TAU - PI, 0.0035)).collect();
        let fr = &fr;
        let init = |u: f32, v: f32| -> V3 {
            let i = (u * mu as f32) as usize % mu;
            let a = i as f32 / mu as f32 * TAU - PI;
            let (c, f) = fr[(v * (mv - 1) as f32).round() as usize];
            let ph = (a * 11.0 + 2.0 * perlin(v3(u * 7.0, k as f32 * 5.0, 1.0))).sin();
            let r = curve1(&[(0.0, 0.060), (0.15, 0.078), (0.5, 0.075), (0.85, 0.070), (1.0, 0.035)], v) + 0.008 * ph;
            let p = c + (f.u * a.cos() + f.v * a.sin()) * r;
            let p = top[i].lerp(p, sstep(0.0, 0.12, v));
            p.lerp(bot[i], sstep(0.90, 1.0, v))
        };
        let mut c = Cloth::new(mu, mv, true, init, |v| curve1(&[(0.0, 0.50), (0.25, 0.60), (0.7, 0.62), (0.93, 0.52), (1.0, 0.34)], v), |_| len * 1.10);
        c.pin_row(0);
        c.pin_row(mv - 1);
        let hit = |p: V3| -> Option<(V3, V3)> {
            let d = body_sdf.get(p);
            (d < 0.0045).then(|| {
                let n = body_sdf.grad(p);
                (p + n * (0.0045 - d), n)
            })
        };
        c.run(&Params { frames: 90, sub: 8, gravity: 7.0, shear: 2e-7, bend: 6e-7, damp: 1.2, friction: 0.3 }, hit, |_, _| V3::ZERO);
        // 袖口の帯と金の縁
        let l = resample(&bot, 180, 4);
        let ax = -fe.1.w;
        let mut prof = vec![];
        for i in 0..=10 {
            let t = i as f32 / 10.0;
            prof.push((0.0012 + 0.0018 * (t * PI).sin(), lerp(-0.013, 0.013, t)));
        }
        let mut s = sweep(&l, &prof, |_| ax);
        s.attr.iter_mut().for_each(|a| a[2] = 2.0);
        trim.append(&{
            let mut t = piping(&l.iter().map(|p| *p + ax * 0.0135).collect::<Vec<_>>(), 0.0014);
            t.append(&piping(&l.iter().map(|p| *p - ax * 0.0135).collect::<Vec<_>>(), 0.0014));
            t
        });
        trim.append(&s);
        c.mesh(if q > 1.5 { 1 } else { 2 })
    };
    let sleeves = [mk(0), mk(1)];
    Dress { skin, bodice, skirt, tulle, sleeves, trim, sash }
}
/// 置き場つき。体の姿勢・顔・衣装・地面のどのソースが変わっても作り直す
pub fn cached(b: &Body, q: f32) -> Dress {
    let cfg = std::fs::read_to_string("src/model/face.cfg").unwrap();
    let body = crate::cache::digest(&b.mesh.v);
    let src = [
        &cfg,
        &body,
        include_str!("face.rs"),
        include_str!("dress.rs"),
        include_str!("princess.rs"),
        include_str!("base.rs"),
        include_str!("layout.rs"),
       
        include_str!("../cloth.rs"),
    ];
    let v = crate::cache::cached("dress", &src, q + b.mesh.v.len() as f32, || {
        let d = build(b, q);
        let [l, r] = d.sleeves;
        vec![d.skin, d.bodice, d.skirt, d.tulle, l, r, d.trim, d.sash]
    });
    let [skin, bodice, skirt, tulle, l, r, trim, sash]: [TriMesh; 8] = v.try_into().unwrap_or_else(|v: Vec<TriMesh>| panic!("衣装の部品数が {}", v.len()));
    Dress { skin, bodice, skirt, tulle, sleeves: [l, r], trim, sash }
}
