//! 灯りの選び方。部屋を格子に切り、各升から各灯りがどれだけ見えるかを事前に測る。
use super::scene::*;
use crate::math::*;
use crate::rng::*;
use rayon::prelude::*;

pub struct LightGrid {
    lo: V3,
    inv: V3,
    n: [usize; 3],
    nl: usize,
    /// 升×灯り の見え率
    vis: Vec<f32>,
}
impl LightGrid {
    pub fn build(s: &Scene, bb: Aabb, cell: f32, rays: u32) -> LightGrid {
        let ext = bb.hi - bb.lo;
        let n = [0, 1, 2].map(|a| ((ext[a] / cell).ceil() as usize).max(1));
        let nl = s.lights.len();
        let size = v3(ext.x / n[0] as f32, ext.y / n[1] as f32, ext.z / n[2] as f32);
        let mut vis = vec![0.0f32; n[0] * n[1] * n[2] * nl];
        vis.par_chunks_mut(nl).enumerate().for_each(|(c, out)| {
            let (i, j, k) = (c % n[0], (c / n[0]) % n[1], c / (n[0] * n[1]));
            let mut r = Rng::new(c as u64 + 99);
            for (l, o) in out.iter_mut().enumerate() {
                let mut sum = 0.0;
                for _ in 0..rays {
                    let p = bb.lo + v3((i as f32 + r.f()) * size.x, (j as f32 + r.f()) * size.y, (k as f32 + r.f()) * size.z);
                    if let Some(ls) = s.lights[l].sample(p, v2(r.f(), r.f())) {
                        let ray = Ray { o: p, d: ls.wi, tmin: 1e-4, tmax: ls.dist * 0.9999 };
                        sum += s.transmit(&ray).avg().sqrt();
                    }
                }
                *o = sum / rays as f32;
            }
        });
        // 隣接升へ少しにじませ、見落としを防ぐ
        let src = vis.clone();
        vis.par_chunks_mut(nl).enumerate().for_each(|(c, out)| {
            let (i, j, k) = ((c % n[0]) as i32, ((c / n[0]) % n[1]) as i32, (c / (n[0] * n[1])) as i32);
            for (l, o) in out.iter_mut().enumerate() {
                let mut m = 0.0f32;
                for (a, b, d) in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
                    let (x, y, z) = (i + a, j + b, k + d);
                    if x >= 0 && y >= 0 && z >= 0 && (x as usize) < n[0] && (y as usize) < n[1] && (z as usize) < n[2] {
                        m = m.max(src[(x as usize + n[0] * (y as usize + n[1] * z as usize)) * nl + l]);
                    }
                }
                *o = (*o).max(0.4 * m).max(0.02);
            }
        });
        LightGrid { lo: bb.lo, inv: v3(1.0 / size.x, 1.0 / size.y, 1.0 / size.z), n, nl, vis }
    }
    #[inline]
    pub fn vis(&self, p: V3) -> &[f32] {
        let q = (p - self.lo) * self.inv;
        let c = |x: f32, n: usize| (x.max(0.0) as usize).min(n - 1);
        let i = c(q.x, self.n[0]) + self.n[0] * (c(q.y, self.n[1]) + self.n[1] * c(q.z, self.n[2]));
        &self.vis[i * self.nl..(i + 1) * self.nl]
    }
}
