//! 距離場による造形と、疎格子サーフェスネットでのメッシュ化。
use crate::math::*;
use crate::mesh::*;
use rayon::prelude::*;

#[inline(always)]
pub fn sphere(p: V3, c: V3, r: f32) -> f32 {
    (p - c).len() - r
}
/// 楕円体（近似距離）
#[inline(always)]
pub fn ellipsoid(p: V3, r: V3) -> f32 {
    let k0 = (p / r).len();
    let k1 = (p / (r * r)).len();
    if k1 < 1e-12 { -r.min_e() } else { k0 * (k0 - 1.0) / k1 }
}
#[inline(always)]
pub fn capsule(p: V3, a: V3, b: V3, r: f32) -> f32 {
    seg_closest(p, a, b).1 - r
}
/// 両端の半径が違うカプセル（線形補間）
#[inline(always)]
pub fn cone(p: V3, a: V3, b: V3, ra: f32, rb: f32) -> f32 {
    let (t, d) = seg_closest(p, a, b);
    let l = (b - a).len().max(1e-6);
    // 傾いた側面の距離補正
    let s = (ra - rb) / l;
    (d - lerp(ra, rb, t)) * (1.0 - s * s).max(0.2).sqrt()
}
#[inline(always)]
pub fn boxr(p: V3, h: V3, r: f32) -> f32 {
    let q = p.abs() - h + V3::splat(r);
    q.max(V3::ZERO).len() + q.max_e().min(0.0) - r
}
/// 滑らかな和
#[inline(always)]
pub fn smin(a: f32, b: f32, k: f32) -> f32 {
    let h = (k - (a - b).abs()).max(0.0) / k;
    a.min(b) - h * h * k * 0.25
}
#[inline(always)]
pub fn smax(a: f32, b: f32, k: f32) -> f32 {
    -smin(-a, -b, k)
}
#[inline(always)]
pub fn torus(p: V3, big: f32, small: f32) -> f32 {
    let q = v2((p.x * p.x + p.z * p.z).sqrt() - big, p.y);
    q.len() - small
}
/// 折れ線の管。半径は点ごと
pub fn polytube(p: V3, pts: &[V3], r: &[f32]) -> f32 {
    let mut d = f32::INFINITY;
    for i in 0..pts.len() - 1 {
        let (t, l) = seg_closest(p, pts[i], pts[i + 1]);
        d = d.min(l - lerp(r[i], r[i + 1], t));
    }
    d
}

const B: i32 = 16;
/// 距離場 f の零等値面を格子幅 cell で取り出す。`lip` は f の傾きの上限の目安。
pub fn mesh(f: &(impl Fn(V3) -> f32 + Sync), bb: Aabb, cell: f32, lip: f32) -> TriMesh {
    let ext = bb.hi - bb.lo;
    let nb = [0, 1, 2].map(|a| (ext[a] / (cell * B as f32)).ceil().max(1.0) as i32);
    let at = |i: i32, j: i32, k: i32| bb.lo + v3(i as f32, j as f32, k as f32) * cell;
    let half = cell * (B as f32 * 0.5 + 1.5) * 1.7321;
    let total = nb[0] as i64 * nb[1] as i64 * nb[2] as i64;
    type Out = (Vec<(u64, V3)>, Vec<[u64; 4]>);
    let key = |i: i32, j: i32, k: i32| ((i + 8) as u64) | ((j + 8) as u64) << 21 | ((k + 8) as u64) << 42;
    let parts: Vec<Out> = (0..total)
        .into_par_iter()
        .filter_map(|b| {
            let bi = (b % nb[0] as i64) as i32 * B;
            let bj = (b / nb[0] as i64 % nb[1] as i64) as i32 * B;
            let bk = (b / (nb[0] as i64 * nb[1] as i64)) as i32 * B;
            let c = at(bi, bj, bk) + V3::splat(cell * B as f32 * 0.5);
            if f(c).abs() > half * lip {
                return None;
            }
            const S: usize = B as usize + 2; // 標本 -1..=16
            let mut v = vec![0.0f32; S * S * S];
            let (mut neg, mut pos) = (false, false);
            for k in 0..S {
                for j in 0..S {
                    for i in 0..S {
                        let x = f(at(bi + i as i32 - 1, bj + j as i32 - 1, bk + k as i32 - 1));
                        let x = if x == 0.0 { 1e-9 } else { x };
                        v[i + S * (j + S * k)] = x;
                        neg |= x < 0.0;
                        pos |= x > 0.0;
                    }
                }
            }
            if !(neg && pos) {
                return None;
            }
            let s = |i: usize, j: usize, k: usize| v[i + S * (j + S * k)];
            let mut verts = vec![];
            let mut quads = vec![];
            // セル -1..15
            for k in 0..S - 1 {
                for j in 0..S - 1 {
                    for i in 0..S - 1 {
                        let mut sum = V3::ZERO;
                        let mut n = 0.0;
                        for (a, b) in EDGES {
                            let (x, y) = (s(i + a.0, j + a.1, k + a.2), s(i + b.0, j + b.1, k + b.2));
                            if (x < 0.0) != (y < 0.0) {
                                let t = x / (x - y);
                                let pa = v3(a.0 as f32, a.1 as f32, a.2 as f32);
                                let pb = v3(b.0 as f32, b.1 as f32, b.2 as f32);
                                sum += pa.lerp(pb, t);
                                n += 1.0;
                            }
                        }
                        if n > 0.0 {
                            let (gi, gj, gk) = (bi + i as i32 - 1, bj + j as i32 - 1, bk + k as i32 - 1);
                            verts.push((key(gi, gj, gk), at(gi, gj, gk) + sum / n * cell));
                        }
                    }
                }
            }
            // 稜の最小端が自分のブロック（標本 0..16）にあるものだけ面を張る
            for k in 1..S - 1 {
                for j in 1..S - 1 {
                    for i in 1..S - 1 {
                        let a = s(i, j, k);
                        let g = |di: i32, dj: i32, dk: i32| key(bi + i as i32 - 1 + di, bj + j as i32 - 1 + dj, bk + k as i32 - 1 + dk);
                        let mut quad = |b: f32, q: [u64; 4]| {
                            if (a < 0.0) != (b < 0.0) {
                                quads.push(if a < 0.0 { q } else { [q[0], q[3], q[2], q[1]] });
                            }
                        };
                        quad(s(i + 1, j, k), [g(0, 0, 0), g(0, -1, 0), g(0, -1, -1), g(0, 0, -1)]);
                        quad(s(i, j + 1, k), [g(0, 0, 0), g(0, 0, -1), g(-1, 0, -1), g(-1, 0, 0)]);
                        quad(s(i, j, k + 1), [g(0, 0, 0), g(-1, 0, 0), g(-1, -1, 0), g(0, -1, 0)]);
                    }
                }
            }
            Some((verts, quads))
        })
        .collect();
    let mut vs: Vec<(u64, V3)> = parts.iter().flat_map(|p| p.0.iter().copied()).collect();
    vs.par_sort_unstable_by_key(|v| v.0);
    vs.dedup_by_key(|v| v.0);
    let keys: Vec<u64> = vs.iter().map(|v| v.0).collect();
    let e = cell * 0.35;
    let grad = |p: V3| {
        // 四面体差分
        let (a, b, c, d) = (v3(1., -1., -1.), v3(-1., -1., 1.), v3(-1., 1., -1.), v3(1., 1., 1.));
        (a * f(p + a * e) + b * f(p + b * e) + c * f(p + c * e) + d * f(p + d * e)) / (4.0 * e)
    };
    let pn: Vec<(V3, V3)> = vs
        .par_iter()
        .map(|&(_, p0)| {
            let mut p = p0;
            for _ in 0..3 {
                let g = grad(p);
                let d = f(p);
                let mut s = g * (d / g.len2().max(0.05));
                let l = s.len();
                if l > cell * 0.5 {
                    s = s * (cell * 0.5 / l);
                }
                p = p - s;
                if (p - p0).len() > cell * 0.9 {
                    p = p0;
                    break;
                }
            }
            (p, grad(p).norm())
        })
        .collect();
    let mut m = TriMesh::new();
    m.v = pn.iter().map(|x| x.0).collect();
    m.n = pn.iter().map(|x| x.1).collect();
    let ix = |k: u64| keys.binary_search(&k).ok().map(|i| i as u32);
    m.tri = parts
        .par_iter()
        .flat_map_iter(|p| {
            p.1.iter().flat_map(|q| {
                let Some([a, b, c, d]) = (|| Some([ix(q[0])?, ix(q[1])?, ix(q[2])?, ix(q[3])?]))() else { return vec![] };
                // 短い対角線で割る
                let v = |i: u32| m.v[i as usize];
                if (v(a) - v(c)).len2() < (v(b) - v(d)).len2() { vec![[a, b, c], [a, c, d]] } else { vec![[a, b, d], [b, c, d]] }
            })
        })
        .collect();
    m
}
type C = (usize, usize, usize);
const EDGES: [(C, C); 12] = [
    ((0, 0, 0), (1, 0, 0)),
    ((0, 1, 0), (1, 1, 0)),
    ((0, 0, 1), (1, 0, 1)),
    ((0, 1, 1), (1, 1, 1)),
    ((0, 0, 0), (0, 1, 0)),
    ((1, 0, 0), (1, 1, 0)),
    ((0, 0, 1), (0, 1, 1)),
    ((1, 0, 1), (1, 1, 1)),
    ((0, 0, 0), (0, 0, 1)),
    ((1, 0, 0), (1, 0, 1)),
    ((0, 1, 0), (0, 1, 1)),
    ((1, 1, 0), (1, 1, 1)),
];

/// メッシュから作る疎でない距離格子（布・髪の衝突用）。符号つき。
pub struct Grid {
    lo: V3,
    cell: f32,
    n: [usize; 3],
    d: Vec<f32>,
}
impl Grid {
    pub fn from_fn(bb: Aabb, cell: f32, f: impl Fn(V3) -> f32 + Sync) -> Grid {
        let e = bb.hi - bb.lo;
        let n = [0, 1, 2].map(|a| (e[a] / cell).ceil() as usize + 2);
        let mut d = vec![0.0; n[0] * n[1] * n[2]];
        d.par_chunks_mut(n[0]).enumerate().for_each(|(r, row)| {
            let (j, k) = (r % n[1], r / n[1]);
            for (i, v) in row.iter_mut().enumerate() {
                *v = f(bb.lo + v3(i as f32, j as f32, k as f32) * cell);
            }
        });
        Grid { lo: bb.lo, cell, n, d }
    }
    /// 閉じた三角形メッシュの符号つき距離（band の外は ±band）
    pub fn from_mesh(m: &TriMesh, cell: f32, band: f32) -> Grid {
        let bb = m.bounds().pad(band + cell * 2.0);
        let e = bb.hi - bb.lo;
        let n = [0, 1, 2].map(|a| (e[a] / cell).ceil() as usize + 2);
        let mut d = vec![band; n[0] * n[1] * n[2]];
        // 面ごとに近傍へ書き込む（z層ごとに並列）
        let nxy = n[0] * n[1];
        d.par_chunks_mut(nxy).enumerate().for_each(|(k, lay)| {
            let z = bb.lo.z + k as f32 * cell;
            // 角度重み法線での符号: 最近点の補間法線を使う
            let mut sgn = vec![1.0f32; nxy];
            for t in &m.tri {
                let v = t.map(|i| m.v[i as usize]);
                let (lo, hi) = (v[0].min(v[1]).min(v[2]), v[0].max(v[1]).max(v[2]));
                if z < lo.z - band || z > hi.z + band {
                    continue;
                }
                let r = |x: f32, a: usize| (x - bb.lo[a]) / cell;
                let i0 = r(lo.x - band, 0).ceil().max(0.0) as usize;
                let i1 = (r(hi.x + band, 0).floor() as usize).min(n[0] - 1);
                let j0 = r(lo.y - band, 1).ceil().max(0.0) as usize;
                let j1 = (r(hi.y + band, 1).floor() as usize).min(n[1] - 1);
                for j in j0..=j1 {
                    for i in i0..=i1 {
                        let p = bb.lo + v3(i as f32 * cell, j as f32 * cell, k as f32 * cell);
                        let (q, w) = tri_closest(p, v[0], v[1], v[2]);
                        let l = (p - q).len();
                        let c = i + n[0] * j;
                        if l < lay[c] {
                            lay[c] = l;
                            let nn = m.n[t[0] as usize] * w[0] + m.n[t[1] as usize] * w[1] + m.n[t[2] as usize] * w[2];
                            sgn[c] = if (p - q).dot(nn) < 0.0 { -1.0 } else { 1.0 };
                        }
                    }
                }
            }
            for (a, s) in lay.iter_mut().zip(&sgn) {
                *a *= s;
            }
        });
        // 帯の外の内部を負にする: x 方向に符号を伝播
        d.par_chunks_mut(n[0]).for_each(|row| {
            let mut inside = false;
            for v in row.iter_mut() {
                if v.abs() < band {
                    inside = *v < 0.0;
                } else if inside {
                    *v = -band
                }
            }
        });
        Grid { lo: bb.lo, cell, n, d }
    }
    #[inline]
    pub fn get(&self, p: V3) -> f32 {
        let q = (p - self.lo) / self.cell;
        let c = |x: f32, n: usize| x.clamp(0.0, n as f32 - 1.001);
        let (x, y, z) = (c(q.x, self.n[0]), c(q.y, self.n[1]), c(q.z, self.n[2]));
        let (i, j, k) = (x as usize, y as usize, z as usize);
        let (u, v, w) = (x - i as f32, y - j as f32, z - k as f32);
        let g = |a: usize, b: usize, c: usize| self.d[i + a + self.n[0] * (j + b + self.n[1] * (k + c))];
        lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w)
    }
    pub fn grad(&self, p: V3) -> V3 {
        let e = self.cell * 0.7;
        v3(
            self.get(p + V3::X * e) - self.get(p - V3::X * e),
            self.get(p + V3::Y * e) - self.get(p - V3::Y * e),
            self.get(p + V3::Z * e) - self.get(p - V3::Z * e),
        )
        .norm()
    }
}
/// 三角形上の最近点と重心座標 (Ericson)
pub fn tri_closest(p: V3, a: V3, b: V3, c: V3) -> (V3, [f32; 3]) {
    let (ab, ac, ap) = (b - a, c - a, p - a);
    let (d1, d2) = (ab.dot(ap), ac.dot(ap));
    if d1 <= 0.0 && d2 <= 0.0 {
        return (a, [1., 0., 0.]);
    }
    let bp = p - b;
    let (d3, d4) = (ab.dot(bp), ac.dot(bp));
    if d3 >= 0.0 && d4 <= d3 {
        return (b, [0., 1., 0.]);
    }
    let vc = d1 * d4 - d3 * d2;
    if vc <= 0.0 && d1 >= 0.0 && d3 <= 0.0 {
        let v = d1 / (d1 - d3);
        return (a + ab * v, [1. - v, v, 0.]);
    }
    let cp = p - c;
    let (d5, d6) = (ab.dot(cp), ac.dot(cp));
    if d6 >= 0.0 && d5 <= d6 {
        return (c, [0., 0., 1.]);
    }
    let vb = d5 * d2 - d1 * d6;
    if vb <= 0.0 && d2 >= 0.0 && d6 <= 0.0 {
        let w = d2 / (d2 - d6);
        return (a + ac * w, [1. - w, 0., w]);
    }
    let va = d3 * d6 - d5 * d4;
    if va <= 0.0 && (d4 - d3) >= 0.0 && (d5 - d6) >= 0.0 {
        let w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
        return (b + (c - b) * w, [0., 1. - w, w]);
    }
    let den = 1.0 / (va + vb + vc);
    let (v, w) = (vb * den, vc * den);
    (a + ab * v + ac * w, [1. - v - w, v, w])
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn mesh_is_closed_and_outward() {
        let f = |p: V3| smin(sphere(p, V3::ZERO, 0.5), sphere(p, v3(0.5, 0.1, 0.0), 0.3), 0.1);
        let m = mesh(&f, Aabb { lo: V3::splat(-1.0), hi: V3::splat(1.0) }, 0.021, 1.0);
        let vol: f32 = m.tri.iter().map(|t| m.v[t[0] as usize].dot(m.v[t[1] as usize].cross(m.v[t[2] as usize])) / 6.0).sum();
        assert!(vol > 0.55 && vol < 0.75, "{vol}");
        // 全ての稜がちょうど2枚に共有される
        let mut e = std::collections::HashMap::new();
        for t in &m.tri {
            for k in 0..3 {
                let (a, b) = (t[k], t[(k + 1) % 3]);
                *e.entry((a.min(b), a.max(b))).or_insert(0) += if a < b { 1 } else { -1 };
            }
        }
        assert!(e.values().all(|&c| c == 0), "開いた稜がある");
    }
    #[test]
    fn grid_sign() {
        let m = TriMesh::sphere(V3::ZERO, 0.5, 48);
        let g = Grid::from_mesh(&m, 0.03, 0.15);
        assert!(g.get(V3::ZERO) < -0.1 && g.get(v3(0.55, 0., 0.)) > 0.03 && g.get(v3(0., 0.45, 0.)) < -0.03);
    }
}
