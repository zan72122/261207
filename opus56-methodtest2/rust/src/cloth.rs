//! 布の物理 (XPBD)。格子状の布を、行単位の貸し出しだけで並列に解く。
//!
//! 稜の拘束は 2 頂点を同時に書き換える。別々の行に属する頂点を並列に触るため、
//! 「連続する 2 行（または 4 行）を 1 単位として `par_chunks_mut` で貸し出す」形に分解した。
//! 単位をずらして 2 回回せば全拘束を 1 度ずつ解ける。unsafe もロックも要らない。
use crate::math::*;
use crate::mesh::*;
use rayon::prelude::*;

pub struct Cloth {
    pub nu: usize,
    pub nv: usize,
    /// u 方向が輪になっているか
    pub ring: bool,
    pub x: Vec<V3>,
    v: Vec<V3>,
    /// 固定された頂点は 0
    pub w: Vec<f32>,
    /// 行ごとの u 方向の自然長、列ごとの v 方向の自然長
    pub lu: Vec<f32>,
    pub lv: Vec<f32>,
}
pub struct Params {
    pub frames: usize,
    pub sub: usize,
    pub gravity: f32,
    /// 伸び・斜め・曲げの柔らかさ（compliance）
    pub shear: f32,
    pub bend: f32,
    pub damp: f32,
    pub friction: f32,
}
#[inline(always)]
fn solve(a: &mut V3, b: &mut V3, wa: f32, wb: f32, l: f32, al: f32) {
    let d = *a - *b;
    let n = d.len();
    let s = wa + wb;
    if s <= 0.0 || n < 1e-9 {
        return;
    }
    let k = d * ((n - l) / (n * (s + al)));
    *a -= k * wa;
    *b += k * wb;
}
impl Cloth {
    /// `f(u,v)` 初期形状、`lu(v)` 周長、`lv(u)` 丈
    pub fn new(nu: usize, nv: usize, ring: bool, f: impl Fn(f32, f32) -> V3, lu: impl Fn(f32) -> f32, lv: impl Fn(f32) -> f32) -> Cloth {
        let du = if ring { nu as f32 } else { (nu - 1) as f32 };
        let x: Vec<V3> = (0..nv).flat_map(|j| (0..nu).map(move |i| (i, j))).map(|(i, j)| f(i as f32 / du, j as f32 / (nv - 1) as f32)).collect();
        Cloth {
            nu,
            nv,
            ring,
            v: vec![V3::ZERO; x.len()],
            w: vec![1.0; x.len()],
            x,
            lu: (0..nv).map(|j| lu(j as f32 / (nv - 1) as f32) / du).collect(),
            lv: (0..nu).map(|i| lv(i as f32 / du) / (nv - 1) as f32).collect(),
        }
    }
    pub fn pin_row(&mut self, j: usize) {
        self.w[j * self.nu..(j + 1) * self.nu].fill(0.0);
    }
    /// 行内の拘束（u 方向の隣と、1つ飛ばしの曲げ）
    fn along_u(&mut self, al_bend: f32) {
        let (nu, ring) = (self.nu, self.ring);
        let lu = &self.lu;
        self.x.par_chunks_mut(nu).zip(self.w.par_chunks(nu)).enumerate().for_each(|(j, (x, w))| {
            let l = lu[j];
            for (step, len, al) in [(1usize, l, 0.0), (2, l * 2.0, al_bend)] {
                for par in 0..step * 2 {
                    let mut i = par;
                    while i < nu {
                        let k = i + step;
                        if k < nu {
                            let (a, b) = x.split_at_mut(k);
                            solve(&mut a[i], &mut b[0], w[i], w[k], len, al);
                        } else if ring {
                            let k = k - nu;
                            if k < i {
                                let (a, b) = x.split_at_mut(i);
                                solve(&mut b[0], &mut a[k], w[i], w[k], len, al);
                            }
                        }
                        i += step * 2;
                    }
                }
            }
        });
    }
    /// 行 j と j+gap の拘束。2*gap 行を1単位として貸し出す
    fn across(&mut self, gap: usize, al_shear: f32, al_bend: f32) {
        let (nu, ring) = (self.nu, self.ring);
        let (lu, lv) = (&self.lu, &self.lv);
        let unit = 2 * gap * nu;
        for off in [0, gap] {
            let base = off * nu;
            if base >= self.x.len() {
                continue;
            }
            self.x[base..].par_chunks_mut(unit).zip(self.w[base..].par_chunks(unit)).enumerate().for_each(|(c, (x, w))| {
                if x.len() <= gap * nu {
                    return;
                }
                let (top, bot) = x.split_at_mut(gap * nu);
                let (wt, wb) = w.split_at(gap * nu);
                for r in 0..bot.len() / nu {
                    let j = off + c * 2 * gap + r;
                    let (a, b) = (&mut top[r * nu..(r + 1) * nu], &mut bot[r * nu..(r + 1) * nu]);
                    let (wa, wb) = (&wt[r * nu..(r + 1) * nu], &wb[r * nu..(r + 1) * nu]);
                    if gap == 2 {
                        for i in 0..nu {
                            solve(&mut a[i], &mut b[i], wa[i], wb[i], lv[i] * 2.0, al_bend);
                        }
                        continue;
                    }
                    for i in 0..nu {
                        solve(&mut a[i], &mut b[i], wa[i], wb[i], lv[i], 0.0);
                    }
                    let l = 0.5 * (lu[j] + lu[j + 1]);
                    let end = if ring { nu } else { nu - 1 };
                    for i in 0..end {
                        let k = (i + 1) % nu;
                        let d = l.hypot(lv[i]);
                        solve(&mut a[i], &mut b[k], wa[i], wb[k], d, al_shear);
                        solve(&mut a[k], &mut b[i], wa[k], wb[i], d, al_shear);
                    }
                }
            });
        }
    }
    /// `hit(p)` は (めり込みを直した位置, 法線) を返す
    pub fn run(&mut self, p: &Params, hit: impl Fn(V3) -> Option<(V3, V3)> + Sync, wind: impl Fn(V3, f32) -> V3 + Sync) {
        let dt = 1.0 / 60.0 / p.sub as f32;
        let al = 1.0 / (dt * dt);
        for fr in 0..p.frames {
            // 最後は強く減衰させて静止に近づける
            let t = fr as f32 / p.frames as f32;
            let dk = (1.0 - (p.damp + 10.0 * sstep(0.75, 1.0, t)) * dt).max(0.0);
            for _ in 0..p.sub {
                let prev = self.x.clone();
                self.x.par_iter_mut().zip(self.v.par_iter_mut()).zip(&self.w).for_each(|((x, v), w)| {
                    if *w > 0.0 {
                        *v = (*v + (v3(0.0, -p.gravity, 0.0) + wind(*x, t)) * dt) * dk;
                        *x += *v * dt;
                    }
                });
                self.along_u(p.bend * al);
                self.across(1, p.shear * al, 0.0);
                self.across(2, 0.0, p.bend * al);
                self.x.par_iter_mut().zip(self.v.par_iter_mut()).zip(&self.w).zip(&prev).for_each(|(((x, v), w), q)| {
                    if *w <= 0.0 {
                        return;
                    }
                    if let Some((y, n)) = hit(*x) {
                        // 摩擦: 接線方向の移動を削る
                        let mv = y - *q;
                        let tg = mv - n * mv.dot(n);
                        *x = y - tg * p.friction;
                    }
                    let nv = (*x - *q) / dt;
                    let l = nv.len();
                    *v = if l > 6.0 { nv * (6.0 / l) } else { nv };
                });
            }
        }
    }
    /// なめらかな補間で細かくした三角形メッシュ。attr=(u, v, 裾からの距離[m], 0)
    pub fn mesh(&self, k: usize) -> TriMesh {
        let (nu, nv) = (self.nu, self.nv);
        let at = |i: i64, j: i64| -> V3 {
            let i = if self.ring { i.rem_euclid(nu as i64) } else { i.clamp(0, nu as i64 - 1) } as usize;
            self.x[j.clamp(0, nv as i64 - 1) as usize * nu + i]
        };
        // 三次Bスプラインに近い重みで微細な折れを均す
        let bs = |t: f32| {
            let a = 0.45; // 0:Catmull-Rom 1:Bスプライン
            let (t2, t3) = (t * t, t * t * t);
            let c = [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1.0, -1.5 * t3 + 2.0 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2];
            let b = [(1.0 - t).powi(3) / 6.0, (3.0 * t3 - 6.0 * t2 + 4.0) / 6.0, (-3.0 * t3 + 3.0 * t2 + 3.0 * t + 1.0) / 6.0, t3 / 6.0];
            [0, 1, 2, 3].map(|i| lerp(c[i], b[i], a))
        };
        let cu = if self.ring { nu * k } else { (nu - 1) * k + 1 };
        let cv = (nv - 1) * k + 1;
        let mut m = TriMesh::new();
        let cols = if self.ring { cu + 1 } else { cu };
        m.v = (0..cv)
            .into_par_iter()
            .flat_map_iter(|b| {
                let at = &at;
                (0..cols).map(move |a| {
                    let (i, j) = ((a / k) as i64, (b / k) as i64);
                    let (wu, wv) = (bs((a % k) as f32 / k as f32), bs((b % k) as f32 / k as f32));
                    let mut o = V3::ZERO;
                    for (dj, wj) in wv.iter().enumerate() {
                        for (di, wi) in wu.iter().enumerate() {
                            o += at(i + di as i64 - 1, j + dj as i64 - 1) * (wi * wj);
                        }
                    }
                    o
                })
            })
            .collect();
        m.attr = (0..cv)
            .flat_map(|b| (0..cols).map(move |a| (a, b)))
            .map(|(a, b)| {
                let u = a as f32 / if self.ring { cu as f32 } else { (cu - 1) as f32 };
                let v = b as f32 / (cv - 1) as f32;
                let i = ((a / k) % nu).min(nu - 1);
                [u, v, (1.0 - v) * self.lv[i] * (nv - 1) as f32, 0.0]
            })
            .collect();
        for b in 0..cv as u32 - 1 {
            for a in 0..cols as u32 - 1 {
                let p = b * cols as u32 + a;
                let q = p + cols as u32;
                m.tri.push([p, q, p + 1]);
                m.tri.push([p + 1, q, q + 1]);
            }
        }
        m.compute_normals();
        if self.ring {
            // 継ぎ目の法線を合わせる
            for b in 0..cv {
                let (i, j) = (b * cols, b * cols + cols - 1);
                let n = (m.n[i] + m.n[j]).norm();
                (m.n[i], m.n[j]) = (n, n);
            }
        }
        m
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    /// 上端を留めた布は伸びずに垂れる
    #[test]
    fn hangs_without_stretch() {
        let mut c = Cloth::new(21, 31, false, |u, v| v3(u * 0.4, 1.0, v * 0.6), |_| 0.4, |_| 0.6);
        c.pin_row(0);
        c.run(&Params { frames: 160, sub: 10, gravity: 9.8, shear: 1e-7, bend: 1e-5, damp: 0.6, friction: 0.0 }, |_| None, |_, _| V3::ZERO);
        let low = c.x.iter().map(|p| p.y).fold(9.0, f32::min);
        assert!((1.0 - low - 0.6).abs() < 0.03, "垂れ {}", 1.0 - low);
        assert!(c.x.iter().all(|p| p.is_finite()));
    }
}
