//! 蓄積・ノイズ除去・現像・PNG。
use super::camera::*;
use super::path::*;
use crate::color::*;
use crate::math::*;
use crate::rng::*;
use rayon::prelude::*;
use std::io::{Read, Write};
use std::time::Instant;

/// 1画素に溜める値の数: 色A3 色B3 色²3 もや3 特徴7 特徴²7
const K: usize = 26;
#[derive(Clone)]
pub struct Film {
    pub w: usize,
    pub h: usize,
    /// 完了した標本数（半分ずつ A/B に入る）
    pub spp: u32,
    pub key: u64,
    d: Vec<f32>,
}
impl Film {
    pub fn new(w: usize, h: usize, key: u64) -> Film {
        Film { w, h, spp: 0, key, d: vec![0.0; w * h * K] }
    }
    pub fn save(&self, path: &str) -> std::io::Result<()> {
        let tmp = format!("{path}.tmp");
        let mut f = std::io::BufWriter::new(std::fs::File::create(&tmp)?);
        for v in [self.w as u64, self.h as u64, self.spp as u64, self.key] {
            f.write_all(&v.to_le_bytes())?;
        }
        for row in self.d.chunks(1 << 16) {
            let b: Vec<u8> = row.iter().flat_map(|x| x.to_le_bytes()).collect();
            f.write_all(&b)?;
        }
        f.flush()?;
        drop(f);
        std::fs::rename(tmp, path)
    }
    pub fn load(path: &str) -> std::io::Result<Film> {
        let mut f = std::io::BufReader::new(std::fs::File::open(path)?);
        let mut hd = [0u64; 4];
        for h in &mut hd {
            let mut b = [0u8; 8];
            f.read_exact(&mut b)?;
            *h = u64::from_le_bytes(b);
        }
        let n = (hd[0] * hd[1]) as usize * K;
        let mut b = vec![0u8; n * 4];
        f.read_exact(&mut b)?;
        let d = b.par_chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect();
        Ok(Film { w: hd[0] as usize, h: hd[1] as usize, spp: hd[2] as u32, key: hd[3], d })
    }
    /// 標本を spp 個足す。偶数番は A、奇数番は B
    pub fn accumulate(&mut self, tr: &Tracer, rig: &Rig, spp: u32) {
        let base = self.spp;
        let w = self.w;
        let mut rows: Vec<(usize, &mut [f32])> = self.d.chunks_mut(w * K).enumerate().collect();
        // 行を細かく混ぜて負荷をならす
        rows.par_iter_mut().with_max_len(1).for_each(|(y, row)| {
            for x in 0..w {
                let px = &mut row[x * K..(x + 1) * K];
                for i in 0..spp {
                    let idx = base + i;
                    let mut s = Sampler::new(x as u32, *y as u32, idx, 7);
                    let j = s.d2();
                    // 2画素幅の三角フィルタを重点標本化
                    let tent = |u: f32| if u < 0.5 { (2.0 * u).sqrt() - 1.0 } else { 1.0 - (2.0 - 2.0 * u).sqrt() };
                    let l = s.d2();
                    let ray = rig.ray(x as f32 + 0.5 + tent(j.x) * 0.85, *y as f32 + 0.5 + tent(j.y) * 0.85, l);
                    let o = tr.li(ray, rig.spread, &mut s);
                    let c = o.c;
                    let h = if idx & 1 == 0 { 0 } else { 3 };
                    for (k, v) in [c.r, c.g, c.b].into_iter().enumerate() {
                        px[h + k] += v;
                        px[6 + k] += v * v;
                    }
                    for (k, v) in [o.haze.r, o.haze.g, o.haze.b].into_iter().enumerate() {
                        px[9 + k] += v;
                    }
                    let f = [o.albedo.r, o.albedo.g, o.albedo.b, o.normal.x, o.normal.y, o.normal.z, 1.0 / (0.3 + o.depth)];
                    for (k, v) in f.into_iter().enumerate() {
                        px[12 + k] += v;
                        px[19 + k] += v * v;
                    }
                }
            }
        });
        self.spp += spp;
    }
    fn chan(&self, k: usize, n: f32) -> Vec<f32> {
        self.d.par_chunks_exact(K).map(|p| p[k] / n).collect()
    }
    /// 平均色（ノイズ除去なし）
    pub fn mean(&self) -> Vec<Rgb> {
        let n = self.spp.max(1) as f32;
        self.d.par_chunks_exact(K).map(|p| rgb(p[0] + p[3], p[1] + p[4], p[2] + p[5]) / n).collect()
    }
    pub fn haze(&self) -> Vec<Rgb> {
        let n = self.spp.max(1) as f32;
        let m: Vec<Rgb> = self.d.par_chunks_exact(K).map(|p| rgb(p[9], p[10], p[11]) / n).collect();
        m
    }
    pub fn aov(&self, which: &str) -> Vec<Rgb> {
        let n = self.spp.max(1) as f32;
        self.d
            .par_chunks_exact(K)
            .map(|p| match which {
                "albedo" => rgb(p[12], p[13], p[14]) / n,
                "normal" => rgb(p[15], p[16], p[17]) / n * 0.5 + Rgb::splat(0.5),
                _ => Rgb::splat(p[18] / n),
            })
            .collect()
    }

    /// 特徴量で導かれた局所線形回帰によるノイズ除去（NFOR: Bitterli et al. 2016 の考え方を自作）。
    /// 重みは反対側の半分から取り、ノイズと絵の相関を断つ。
    pub fn denoise(&self, strength: f32, fast: bool) -> Vec<Rgb> {
        let (w, h) = (self.w, self.h);
        let n = self.spp.max(2) as f32;
        let np = w * h;
        if self.spp < 2 {
            return self.mean();
        }
        // 特徴量の下処理
        let mut feats: Vec<Vec<f32>> = Vec::with_capacity(7);
        for k in 0..7 {
            let m = self.chan(12 + k, n);
            let v: Vec<f32> = self
                .d
                .par_chunks_exact(K)
                .map(|p| {
                    let a = p[12 + k] / n;
                    ((p[19 + k] / n - a * a).max(0.0) / n).min(1.0)
                })
                .collect();
            feats.push(nlm_scalar(&m, &v, w, h, 4, 1));
        }
        // 特徴の尺度: 色 1、法線 1、奥行きは相対
        let half = [n * 0.5; 2].map(|x| x.max(1.0));
        let split = |o: usize| -> Vec<Rgb> { self.d.par_chunks_exact(K).map(|p| rgb(p[o], p[o + 1], p[o + 2]) / half[o / 3]).collect() };
        let (mut a, mut b) = (split(0), split(3));
        // 半分の平均の分散（標本分散を平滑化したもの）
        let mut var: Vec<Rgb> = self
            .d
            .par_chunks_exact(K)
            .map(|p| {
                let m = rgb(p[0] + p[3], p[1] + p[4], p[2] + p[5]) / n;
                let s = rgb(p[6], p[7], p[8]) / n;
                (s - m * m).map(|x| x.max(0.0)) / (n * 0.5)
            })
            .collect();
        despike(&mut a, &mut var, w, h);
        despike(&mut b, &mut var, w, h);
        let var = box3(&var, w, h);
        let fa = regress(&a, &b, &var, &feats, w, h, strength);
        let fb = regress(&b, &a, &var, &feats, w, h, strength);
        if fast {
            return (0..np).into_par_iter().map(|i| ((fa[i] + fb[i]) * 0.5).map(|x| x.max(0.0))).collect();
        }
        // 2回目: 一度均した絵を案内役にして残りを取る
        let v2: Vec<Rgb> = (0..np).into_par_iter().map(|i| var[i] * 0.12).collect();
        let v2 = box3(&v2, w, h);
        let ga = regress(&fa, &fb, &v2, &feats, w, h, strength * 0.7);
        let gb = regress(&fb, &fa, &v2, &feats, w, h, strength * 0.7);
        (0..np).into_par_iter().map(|i| ((ga[i] + gb[i]) * 0.5).map(|x| x.max(0.0))).collect()
    }
}
/// 周囲より飛び抜けて明るい点を抑える
fn despike(c: &mut [Rgb], var: &mut [Rgb], w: usize, h: usize) {
    let src = c.to_vec();
    let vs = var.to_vec();
    c.par_chunks_mut(w).zip(var.par_chunks_mut(w)).enumerate().for_each(|(y, (row, vr))| {
        for x in 0..w {
            let me = src[y * w + x].lum();
            let mut ls = [0.0f32; 24];
            let mut n = 0;
            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let (i, j) = (x as i32 + dx, y as i32 + dy);
                    if (dx, dy) != (0, 0) && i >= 0 && j >= 0 && (i as usize) < w && (j as usize) < h {
                        ls[n] = src[j as usize * w + i as usize].lum();
                        n += 1;
                    }
                }
            }
            let l = &mut ls[..n];
            l.sort_by(f32::total_cmp);
            let hi = l[n - 3];
            let med = l[n / 2];
            let lim = hi * 1.6 + med * 0.4 + 0.01;
            if me > lim {
                let k = lim / me;
                row[x] = row[x] * k;
                vr[x] = vs[y * w + x] * (k * k);
            }
        }
    });
}
fn box3(v: &[Rgb], w: usize, h: usize) -> Vec<Rgb> {
    let mut o = vec![Rgb::ZERO; v.len()];
    o.par_chunks_mut(w).enumerate().for_each(|(y, row)| {
        for x in 0..w {
            let (mut s, mut n) = (Rgb::ZERO, 0.0);
            for j in y.saturating_sub(1)..(y + 2).min(h) {
                for i in x.saturating_sub(1)..(x + 2).min(w) {
                    s += v[j * w + i];
                    n += 1.0;
                }
            }
            row[x] = s / n;
        }
    });
    o
}
/// 単一チャンネルの NLM（特徴量用）
fn nlm_scalar(m: &[f32], var: &[f32], w: usize, h: usize, r: i32, f: i32) -> Vec<f32> {
    let mut o = vec![0.0; m.len()];
    o.par_chunks_mut(w).enumerate().for_each(|(y, row)| {
        for x in 0..w {
            let vp = var[y * w + x];
            if vp < 1e-8 {
                row[x] = m[y * w + x];
                continue;
            }
            let (mut s, mut sw) = (0.0, 0.0);
            for dy in -r..=r {
                for dx in -r..=r {
                    let (qx, qy) = (x as i32 + dx, y as i32 + dy);
                    if qx < 0 || qy < 0 || qx >= w as i32 || qy >= h as i32 {
                        continue;
                    }
                    let mut d = 0.0;
                    let mut c = 0.0;
                    for j in -f..=f {
                        for i in -f..=f {
                            let (ax, ay, bx, by) = (x as i32 + i, y as i32 + j, qx + i, qy + j);
                            if ax.min(ay).min(bx).min(by) < 0 || ax.max(bx) >= w as i32 || ay.max(by) >= h as i32 {
                                continue;
                            }
                            let (a, b) = ((ay * w as i32 + ax) as usize, (by * w as i32 + bx) as usize);
                            let (va, vb) = (var[a], var[b]);
                            d += (sq(m[a] - m[b]) - (va + va.min(vb))) / (1e-7 + 0.5 * (va + vb));
                            c += 1.0;
                        }
                    }
                    let k = (-(d / c).max(0.0)).exp();
                    s += m[(qy * w as i32 + qx) as usize] * k;
                    sw += k;
                }
            }
            row[x] = s / sw.max(1e-9);
        }
    });
    o
}
const NF: usize = 8;
/// 色 c を、案内 g から作った NLM 重みと特徴量で局所線形回帰する。
/// 重みは「ずらし量ごとに差分画像を作って箱平均」する方式で、画素あたりの費用をパッチの大きさに依存させない。
fn regress(c: &[Rgb], g: &[Rgb], var: &[Rgb], feats: &[Vec<f32>], w: usize, h: usize, k2: f32) -> Vec<Rgb> {
    const R: usize = 8;
    const PF: usize = 2;
    let side = 2 * R + 1;
    let kk = 1.0 / (k2 * k2).max(1e-3);
    // 特徴量を画素ごとにまとめておく（尺度込み）
    let fs: Vec<[f32; 8]> = (0..w * h)
        .into_par_iter()
        .map(|i| std::array::from_fn(|k| if k < 3 { feats[k][i] * 7.75 } else if k < 6 { feats[k][i] * 3.46 } else if k < 7 { feats[k][i] * 5.5 } else { 0.0 }))
        .collect();
    let band = 24usize;
    let bands: Vec<(usize, Vec<[f32; 4]>)> = (0..h.div_ceil(band))
        .into_par_iter()
        .map(|bi| {
            let y0 = bi * band;
            let y1 = (y0 + band).min(h);
            let oy = y0.saturating_sub(R);
            let oh = (y1 + R).min(h) - oy;
            // 重み表: 行×列×ずらし
            let mut wt = vec![0.0f32; (y1 - y0) * w * side * side];
            let (py0, py1) = (y0.saturating_sub(PF), (y1 + PF).min(h));
            let ph = py1 - py0;
            let mut df = vec![0.0f32; ph * w];
            let mut hs = vec![0.0f32; ph * w];
            for dy in 0..side {
                for dx in 0..side {
                    let (ox, oyy) = (dx as i32 - R as i32, dy as i32 - R as i32);
                    df.fill(0.0);
                    for y in py0..py1 {
                        let qy = y as i32 + oyy;
                        if qy < 0 || qy >= h as i32 {
                            continue;
                        }
                        let x0 = (-ox).max(0) as usize;
                        let x1 = (w as i32 - ox.max(0)) as usize;
                        let row = &mut df[(y - py0) * w..(y - py0 + 1) * w];
                        let a = y * w;
                        let b = (qy as usize * w) as i32 + ox;
                        for x in x0..x1 {
                            let (i, j) = (a + x, (b + x as i32) as usize);
                            let (ca, cb, va, vb) = (g[i], g[j], var[i], var[j]);
                            let t = |ca: f32, cb: f32, va: f32, vb: f32| (sq(ca - cb) - (va + va.min(vb))) / (1e-6 + 0.6 * (va + vb));
                            row[x] = (t(ca.r, cb.r, va.r, vb.r) + t(ca.g, cb.g, va.g, vb.g) + t(ca.b, cb.b, va.b, vb.b)) / 3.0;
                        }
                    }
                    // 横方向の箱平均
                    for (o, r) in hs.chunks_mut(w).zip(df.chunks(w)) {
                        let mut acc: f32 = r[..PF].iter().sum();
                        for x in 0..w {
                            if x + PF < w {
                                acc += r[x + PF];
                            }
                            if x > PF {
                                acc -= r[x - PF - 1];
                            }
                            o[x] = acc / (2 * PF + 1) as f32;
                        }
                    }
                    let k = dy * side + dx;
                    for y in y0..y1 {
                        let (a, b) = (y.saturating_sub(PF).max(py0), (y + PF + 1).min(py1));
                        let n = 1.0 / (b - a) as f32;
                        for x in (y & 1..w).step_by(2) {
                            let mut d = 0.0;
                            for yy in a..b {
                                d += hs[(yy - py0) * w + x];
                            }
                            wt[((y - y0) * w + x) * side * side + k] = (d * n).max(0.0) * kk;
                        }
                    }
                }
            }
            let mut acc = vec![[0.0f32; 4]; w * oh];
            let mut qs: Vec<(u32, f32, [f32; NF])> = Vec::with_capacity(side * side);
            for y in y0..y1 {
                // 市松に回帰し、窓へ配る（隙間は重なりで埋まる）
                for x in (y & 1..w).step_by(2) {
                    let p = y * w + x;
                    let wr = &wt[((y - y0) * w + x) * side * side..][..side * side];
                    let fp = fs[p];
                    qs.clear();
                    for dy in 0..side {
                        let qy = y as i32 + dy as i32 - R as i32;
                        if qy < 0 || qy >= h as i32 {
                            continue;
                        }
                        for dx in 0..side {
                            let qx = x as i32 + dx as i32 - R as i32;
                            let e = wr[dy * side + dx];
                            if qx < 0 || qx >= w as i32 || e > 7.0 {
                                continue;
                            }
                            let q = qy as usize * w + qx as usize;
                            let fq = &fs[q];
                            let mut f = [1.0f32; NF];
                            let mut fd = 0.0;
                            for i in 0..NF - 1 {
                                let d = fq[i] - fp[i];
                                f[i + 1] = d;
                                fd += d * d;
                            }
                            let e = e + fd * 0.25;
                            if e < 7.0 && fd < 9.0 {
                                qs.push((q as u32, (-e).exp(), f));
                            }
                        }
                    }
                    let mut m = [[0.0f32; NF]; NF];
                    let mut bb = [[0.0f32; 4]; NF];
                    for (q, wq, f) in &qs {
                        let cq = c[*q as usize];
                        for i in 0..NF {
                            let wi = *wq * f[i];
                            for j in 0..NF {
                                m[i][j] += wi * f[j];
                            }
                            bb[i][0] += wi * cq.r;
                            bb[i][1] += wi * cq.g;
                            bb[i][2] += wi * cq.b;
                        }
                    }
                    let mut md = m.map(|r| r.map(|x| x as f64));
                    let sw = md[0][0];
                    for i in 1..NF {
                        md[i][i] += 2e-3 * sw + 1e-6;
                    }
                    md[0][0] += 1e-9;
                    let bd = bb.map(|r| [r[0] as f64, r[1] as f64, r[2] as f64]);
                    let Some(be) = chol(&mut md, bd) else { continue };
                    let be = be.map(|r| [r[0] as f32, r[1] as f32, r[2] as f32]);
                    for (q, wq, f) in &qs {
                        let mut v = [0.0f32; 3];
                        for i in 0..NF {
                            for k in 0..3 {
                                v[k] += f[i] * be[i][k];
                            }
                        }
                        let a = &mut acc[*q as usize - oy * w];
                        for k in 0..3 {
                            a[k] += v[k] * wq;
                        }
                        a[3] += wq;
                    }
                }
            }
            (oy, acc)
        })
        .collect();
    let mut sum = vec![[0.0f32; 4]; w * h];
    for (oy, a) in bands {
        for (i, v) in a.iter().enumerate() {
            let s = &mut sum[oy * w + i];
            for k in 0..4 {
                s[k] += v[k];
            }
        }
    }
    sum.par_iter().zip(c).map(|(s, c)| if s[3] > 1e-6 { rgb(s[0] / s[3], s[1] / s[3], s[2] / s[3]) } else { *c }).collect()
}
fn chol(m: &mut [[f64; NF]; NF], mut b: [[f64; 3]; NF]) -> Option<[[f64; 3]; NF]> {
    // 上三角入力 → LDL 風コレスキー
    let mut l = [[0.0f64; NF]; NF];
    for i in 0..NF {
        for j in 0..=i {
            let mut s = m[j][i];
            for k in 0..j {
                s -= l[i][k] * l[j][k];
            }
            if i == j {
                if s <= 1e-12 {
                    return None;
                }
                l[i][i] = s.sqrt();
            } else {
                l[i][j] = s / l[j][j];
            }
        }
    }
    for c in 0..3 {
        for i in 0..NF {
            let mut s = b[i][c];
            for k in 0..i {
                s -= l[i][k] * b[k][c];
            }
            b[i][c] = s / l[i][i];
        }
        for i in (0..NF).rev() {
            let mut s = b[i][c];
            for k in i + 1..NF {
                s -= l[k][i] * b[k][c];
            }
            b[i][c] = s / l[i][i];
        }
    }
    Some(b)
}

/// 分離型ガウスぼかし
pub fn blur(v: &[Rgb], w: usize, h: usize, s: f32) -> Vec<Rgb> {
    let r = (s * 3.0).ceil() as i32;
    let ker: Vec<f32> = (-r..=r).map(|i| (-0.5 * sq(i as f32 / s)).exp()).collect();
    let k: f32 = ker.iter().sum();
    let mut t = vec![Rgb::ZERO; v.len()];
    t.par_chunks_mut(w).enumerate().for_each(|(y, row)| {
        for x in 0..w {
            let mut a = Rgb::ZERO;
            for (i, kv) in ker.iter().enumerate() {
                let q = (x as i32 + i as i32 - r).clamp(0, w as i32 - 1) as usize;
                a += v[y * w + q] * *kv;
            }
            row[x] = a / k;
        }
    });
    let mut o = vec![Rgb::ZERO; v.len()];
    o.par_chunks_mut(w).enumerate().for_each(|(y, row)| {
        for (i, kv) in ker.iter().enumerate() {
            let q = (y as i32 + i as i32 - r).clamp(0, h as i32 - 1) as usize;
            for x in 0..w {
                row[x] += t[q * w + x] * (*kv / k);
            }
        }
    });
    o
}

/// 現像の設定。色の指定はすべて OKLCH。
#[derive(Copy, Clone, Debug)]
pub struct Grade {
    /// 露出 [段]
    pub ev: f32,
    pub bloom: f32,
    pub contrast: f32,
    pub sat: f32,
    /// 影と光の色づけ
    pub shadow: Oklch,
    pub light: Oklch,
    pub tint: f32,
    /// 周辺減光
    pub vignette: f32,
}
impl Default for Grade {
    fn default() -> Grade {
        Grade {
            ev: 0.0,
            bloom: 0.06,
            contrast: 1.0,
            sat: 1.0,
            shadow: oklch(0.3, 0.06, 285.0),
            light: oklch(0.95, 0.03, 80.0),
            tint: 0.35,
            vignette: 0.12,
        }
    }
}
/// 明部を滑らかに寝かせる曲線（0.18→約0.18 を保ち、肩で 1 に漸近）
fn film_curve(x: f32) -> f32 {
    let x = x.max(0.0);
    // Uchimura 風: つま先＋直線＋肩
    let (p, a, m, l0, c, b) = (1.0f32, 1.0f32, 0.20f32, 0.32f32, 1.18f32, 0.0f32);
    let ll = (p - m) * l0 / a;
    let s0 = m + ll;
    let s1 = m + a * ll;
    let c2 = a * p / (p - s1);
    let cp = -c2 / p;
    let w0 = 1.0 - sstep(0.0, m, x);
    let w2 = if x < s0 { 0.0 } else { 1.0 };
    let w1 = 1.0 - w0 - w2;
    let t = m * (x / m).powf(c) + b;
    let ln = m + a * (x - m);
    let s = p - (p - s1) * (cp * (x - s0)).exp();
    t * w0 + ln * w1 + s * w2
}
pub fn develop(img: &[Rgb], haze: &[Rgb], w: usize, h: usize, g: &Grade) -> Vec<[u8; 3]> {
    let e = 2f32.powf(g.ev);
    // もやは低周波なので強めに均す
    let s = h as f32 / 1440.0;
    let hz = blur(haze, w, h, (7.0 * s).max(1.5));
    let lin: Vec<Rgb> = img.par_iter().zip(&hz).map(|(a, b)| (*a + *b) * e).collect();
    // ブルーム: 明るい所の多重ぼかし
    let br: Vec<Rgb> = lin.par_iter().map(|c| c.map(|x| x.min(24.0))).collect();
    let b1 = blur(&br, w, h, 3.0 * s.max(0.4));
    let b2 = blur(&b1, w, h, 12.0 * s.max(0.4));
    let b3 = blur(&b2, w, h, 40.0 * s.max(0.4));
    let sh = g.shadow.h.to_radians();
    let lh = g.light.h.to_radians();
    (0..w * h)
        .into_par_iter()
        .map(|i| {
            let (x, y) = (i % w, i / w);
            let bl = b1[i] * 0.45 + b2[i] * 0.33 + b3[i] * 0.22;
            let mut c = lin[i].lerp(bl, g.bloom);
            let r2 = sq((x as f32 / w as f32 - 0.5) * 1.6) + sq((y as f32 / h as f32 - 0.5) * 1.3);
            c = c * (1.0 - g.vignette * sstep(0.1, 1.1, r2));
            // 強い光は隣の色へにじませてから曲線を通す（色相のねじれ防止）
            let m = |a: f32, b: f32, d: f32| a * 0.86 + b * 0.08 + d * 0.06;
            let q = rgb(m(c.r, c.g, c.b), m(c.g, c.r, c.b), m(c.b, c.g, c.r));
            let q = q.map(film_curve);
            // 混ぜた分をほぼ戻す
            let a = q.avg();
            let q = (Rgb::splat(a) + (q - Rgb::splat(a)) * 1.16).map(|x| x.max(0.0));
            let (mut l, mut aa, mut bb) = rgb_to_oklab(q);
            // 明度の対比
            let k = g.contrast;
            if k != 1.0 {
                let p = 0.62f32;
                l = if l < p { p * (l / p).max(0.0).powf(k) } else { 1.0 - (1.0 - p) * ((1.0 - l).max(0.0) / (1.0 - p)).powf(k) };
            }
            aa *= g.sat;
            bb *= g.sat;
            // 影は青紫、光は暖色へ寄せる
            let ws = (1.0 - sstep(0.08, 0.5, l)) * g.tint;
            let wl = sstep(0.72, 0.98, l) * g.tint;
            aa += ws * g.shadow.c * 0.5 * sh.cos() + wl * g.light.c * 0.5 * lh.cos();
            bb += ws * g.shadow.c * 0.5 * sh.sin() + wl * g.light.c * 0.5 * lh.sin();
            // 純黒・純白・無彩灰を避ける
            l = 0.13 + (l - 0.02).max(0.0) * (0.985 - 0.13) / 0.98;
            let mut ch = aa.hypot(bb);
            let mut hh = bb.atan2(aa);
            let cmin = 0.0065 + 0.012 * (1.0 - l);
            if ch < cmin {
                let (ta, tb) = if ch > 1e-5 { (aa / ch, bb / ch) } else { (0.0, 0.0) };
                let cool = (265f32).to_radians();
                let (na, nb) = (ta * ch + cool.cos() * (cmin - ch) * 1.6, tb * ch + cool.sin() * (cmin - ch) * 1.6);
                ch = na.hypot(nb).max(cmin);
                hh = nb.atan2(na);
            }
            let o = Oklch { l: l.min(0.985), c: ch, h: hh.to_degrees() }.to_rgb();
            // 三角ディザ
            let n1 = rand01(i as u32, 11);
            let n2 = rand01(i as u32, 23);
            let dz = (n1 - n2) * 0.5;
            let q8 = |x: f32| (srgb_encode(x) * 255.0 + 0.5 + dz).clamp(1.0, 254.0) as u8;
            let mut p = [q8(o.r), q8(o.g), q8(o.b)];
            // 量子化で偶然 r=g=b になった画素を 1 段だけ寒色へ
            if p[0] == p[1] && p[1] == p[2] {
                p[2] = (p[2] + 2).min(254);
                p[0] -= 1;
            }
            p
        })
        .collect()
}
pub fn write_png(path: &str, w: usize, h: usize, px: &[[u8; 3]]) -> std::io::Result<()> {
    if let Some(d) = std::path::Path::new(path).parent() {
        std::fs::create_dir_all(d)?;
    }
    let f = std::io::BufWriter::new(std::fs::File::create(path)?);
    let mut e = png::Encoder::new(f, w as u32, h as u32);
    e.set_color(png::ColorType::Rgb);
    e.set_depth(png::BitDepth::Eight);
    e.set_source_srgb(png::SrgbRenderingIntent::Perceptual);
    e.set_compression(png::Compression::Best);
    let mut wr = e.write_header().map_err(std::io::Error::other)?;
    let flat: Vec<u8> = px.iter().flatten().copied().collect();
    wr.write_image_data(&flat).map_err(std::io::Error::other)
}
/// 進み具合の表示つき蓄積。time 秒を超えたら途中で保存して止まる
pub fn render(film: &mut Film, tr: &Tracer, rig: &Rig, target: u32, limit: f32, raw: Option<&str>) {
    let t0 = Instant::now();
    let mut last = Instant::now();
    let first = film.spp;
    while film.spp < target {
        let step = (target - film.spp).min(if film.spp < 16 { 2 } else { 8 });
        film.accumulate(tr, rig, step.max(2));
        let el = t0.elapsed().as_secs_f32();
        let rate = el / (film.spp - first) as f32;
        if last.elapsed().as_secs_f32() > 60.0 || film.spp >= target {
            eprintln!("  {}/{} spp  {:.0}s  ({:.2} s/spp)", film.spp, target, el, rate);
            last = Instant::now();
            if let Some(p) = raw {
                film.save(p).expect("途中保存に失敗");
            }
        }
        if el > limit {
            eprintln!("  時間切れ: {} spp で中断", film.spp);
            break;
        }
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn curve_is_monotone_and_bounded() {
        let mut p = -1.0;
        for i in 0..2000 {
            let y = film_curve(i as f32 * 0.01);
            assert!(y >= p && y <= 1.0, "{i} {y} {p}");
            p = y;
        }
    }
    /// 現像は真っ黒・真っ白・灰色の入力からでも禁色を出さない
    #[test]
    fn develop_never_emits_forbidden_colors() {
        let mut v = vec![];
        for i in 0..64 * 64 {
            v.push(Rgb::splat(if i % 3 == 0 { 0.0 } else { (i as f32 / 200.0).powi(3) }));
        }
        let px = develop(&v, &vec![Rgb::ZERO; v.len()], 64, 64, &Grade::default());
        assert!(px.iter().all(|p| !(p[0] == p[1] && p[1] == p[2])));
        assert!(px.iter().all(|p| *p != [0, 0, 0] && *p != [255, 255, 255]));
    }
}
