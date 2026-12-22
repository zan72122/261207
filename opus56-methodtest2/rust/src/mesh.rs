//! 三角形メッシュと曲線（毛・草）。キャッシュ用の直列化も持つ。
use crate::math::*;
use std::io::{Read, Write};

/// 頂点に付ける材質用の値（用途は材質側で決める）
pub type Attr = [f32; 4];

#[derive(Clone, Default)]
pub struct TriMesh {
    pub v: Vec<V3>,
    pub n: Vec<V3>,
    pub tri: Vec<[u32; 3]>,
    /// 変形前の座標や UV など。空なら無し
    pub rest: Vec<V3>,
    pub attr: Vec<Attr>,
    /// 三角形ごとの材質番号（インスタンスの材質表への添字）。空なら全部0
    pub tmat: Vec<u8>,
}

#[derive(Clone, Default)]
pub struct Curves {
    /// xyz + 半径
    pub cp: Vec<[f32; 4]>,
    /// 毛ごとの開始位置（末尾に番兵）
    pub start: Vec<u32>,
    /// 毛ごとの値（色むら等）
    pub attr: Vec<Attr>,
}

impl TriMesh {
    pub fn new() -> TriMesh {
        TriMesh::default()
    }
    pub fn bounds(&self) -> Aabb {
        Aabb::of(&self.v)
    }
    /// 角度重みつき頂点法線
    pub fn compute_normals(&mut self) {
        self.n = vec![V3::ZERO; self.v.len()];
        for t in &self.tri {
            let [a, b, c] = t.map(|i| self.v[i as usize]);
            let fn_ = (b - a).cross(c - a);
            if fn_.len2() < 1e-30 {
                continue;
            }
            let fnn = fn_.norm();
            for k in 0..3 {
                let p = self.v[t[k] as usize];
                let e1 = (self.v[t[(k + 1) % 3] as usize] - p).norm();
                let e2 = (self.v[t[(k + 2) % 3] as usize] - p).norm();
                self.n[t[k] as usize] += fnn * e1.dot(e2).clamp(-1.0, 1.0).acos();
            }
        }
        for n in &mut self.n {
            *n = n.norm();
        }
    }
    /// 閉じていない稜（2枚の三角形で共有されていない稜）の中点。空なら穴が無い
    pub fn open_edges(&self) -> Vec<V3> {
        let mut c: std::collections::HashMap<(u32, u32), i32> = std::collections::HashMap::with_capacity(self.tri.len() * 3 / 2);
        for t in &self.tri {
            for j in 0..3 {
                let (a, b) = (t[j], t[(j + 1) % 3]);
                *c.entry((a.min(b), a.max(b))).or_default() += if a < b { 1 } else { -1 };
            }
        }
        c.into_iter().filter(|(_, n)| *n != 0).map(|((a, b), _)| (self.v[a as usize] + self.v[b as usize]) * 0.5).collect()
    }
    /// 稜の鋭さ（凸で正、凹で負。単位 1/m）を頂点の attr[slot] に焼く。
    /// 彫刻の霜は出っぱりに付き、溝は澄む。その手がかりにする。`reach`=ならす幅[m]
    pub fn bake_edges(&mut self, slot: usize, reach: f32) {
        let n = self.v.len();
        self.attr.resize(n, [0.0; 4]);
        let (mut k, mut w, mut l) = (vec![0.0f32; n], vec![0.0f32; n], 0.0f64);
        let ring = |f: &mut dyn FnMut(usize, usize)| {
            for t in &self.tri {
                for j in 0..3 {
                    f(t[j] as usize, t[(j + 1) % 3] as usize);
                    f(t[(j + 1) % 3] as usize, t[j] as usize);
                }
            }
        };
        ring(&mut |a, b| {
            let d = self.v[b] - self.v[a];
            let d2 = d.len2().max(1e-12);
            k[a] += -2.0 * self.n[a].dot(d) / d2;
            w[a] += 1.0;
            l += d2.sqrt() as f64;
        });
        let mean = (l / (self.tri.len().max(1) * 6) as f64) as f32;
        for (k, w) in k.iter_mut().zip(&w) {
            *k /= w.max(1.0);
        }
        let it = ((reach / mean).powi(2) as usize).clamp(1, 24);
        for _ in 0..it {
            let s = k.clone();
            k.fill(0.0);
            ring(&mut |a, b| k[a] += s[b]);
            for i in 0..n {
                k[i] = 0.35 * s[i] + 0.65 * k[i] / w[i].max(1.0);
            }
        }
        for (a, k) in self.attr.iter_mut().zip(&k) {
            a[slot] = *k;
        }
    }
    pub fn transform(&mut self, x: &Xf) {
        for v in &mut self.v {
            *v = x.p(*v);
        }
        let it = x.m.inverse().transpose();
        for n in &mut self.n {
            *n = it.mulv(*n).norm();
        }
        if x.m.det() < 0.0 {
            for t in &mut self.tri {
                t.swap(1, 2);
            }
        }
    }
    pub fn transformed(mut self, x: &Xf) -> TriMesh {
        self.transform(x);
        self
    }
    pub fn with_mat(mut self, m: u8) -> TriMesh {
        self.tmat = vec![m; self.tri.len()];
        self
    }
    /// 併合。片方だけが持つ属性は既定値で埋める
    pub fn append(&mut self, o: &TriMesh) {
        let (nv, nt) = (self.v.len(), self.tri.len());
        fn join<T: Clone>(a: &mut Vec<T>, b: &[T], na: usize, nb: usize, d: T) {
            if a.is_empty() && b.is_empty() {
                return;
            }
            if a.is_empty() {
                a.resize(na, d.clone());
            }
            if b.is_empty() {
                a.resize(na + nb, d);
            } else {
                a.extend_from_slice(b);
            }
        }
        join(&mut self.rest, &o.rest, nv, o.v.len(), V3::ZERO);
        join(&mut self.attr, &o.attr, nv, o.v.len(), [0.0; 4]);
        join(&mut self.n, &o.n, nv, o.v.len(), V3::Y);
        join(&mut self.tmat, &o.tmat, nt, o.tri.len(), 0);
        self.v.extend_from_slice(&o.v);
        self.tri.extend(o.tri.iter().map(|t| t.map(|i| i + nv as u32)));
    }
    /// 格子状の面 (nu+1)*(nv+1)。f(u,v)
    pub fn grid(nu: usize, nv: usize, f: impl Fn(f32, f32) -> V3) -> TriMesh {
        let mut m = TriMesh::new();
        for j in 0..=nv {
            for i in 0..=nu {
                m.v.push(f(i as f32 / nu as f32, j as f32 / nv as f32));
            }
        }
        let w = nu as u32 + 1;
        for j in 0..nv as u32 {
            for i in 0..nu as u32 {
                let a = j * w + i;
                m.tri.push([a, a + 1, a + w + 1]);
                m.tri.push([a, a + w + 1, a + w]);
            }
        }
        m.compute_normals();
        m
    }
    /// 回転体。輪郭は (半径, 高さ)。seg 分割、溝などは rad(角度, v番号, r) で変調
    pub fn lathe(prof: &[(f32, f32)], seg: usize, rad: impl Fn(f32, f32, f32) -> f32) -> TriMesh {
        let mut m = TriMesh::new();
        let np = prof.len();
        for &(r, y) in prof {
            for i in 0..seg {
                let a = i as f32 / seg as f32 * TAU;
                let rr = rad(a, y, r);
                m.v.push(v3(rr * a.cos(), y, rr * a.sin()));
            }
        }
        let s = seg as u32;
        for j in 0..np as u32 - 1 {
            for i in 0..s {
                let (a, b) = (j * s + i, j * s + (i + 1) % s);
                m.tri.push([a, a + s, b]);
                m.tri.push([b, a + s, b + s]);
            }
        }
        // 蓋
        for (row, up) in [(0u32, false), (np as u32 - 1, true)] {
            let c = m.v.len() as u32;
            m.v.push(v3(0.0, prof[row as usize].1, 0.0));
            for i in 0..s {
                let (a, b) = (row * s + i, row * s + (i + 1) % s);
                m.tri.push(if up { [c, b, a] } else { [c, a, b] });
            }
        }
        m.compute_normals();
        m
    }
    /// 中心線に沿う管。閉じた端を持つ。断面は (幅, 厚み) と縦方向 up
    pub fn tube(path: &[V3], rad: &[f32], seg: usize) -> TriMesh {
        let mut m = TriMesh::new();
        let n = path.len();
        let tang = |i: usize| (path[(i + 1).min(n - 1)] - path[i.saturating_sub(1)]).norm();
        let mut f = Frame::from_n(tang(0));
        for i in 0..n {
            let t = tang(i);
            f = Frame::from_nt(t, f.u);
            for k in 0..seg {
                let (s, c) = (k as f32 / seg as f32 * TAU).sin_cos();
                m.v.push(path[i] + (f.u * c + f.v * s) * rad[i]);
            }
        }
        let s = seg as u32;
        for j in 0..n as u32 - 1 {
            for i in 0..s {
                let (a, b) = (j * s + i, j * s + (i + 1) % s);
                m.tri.push([a, b, a + s]);
                m.tri.push([b, b + s, a + s]);
            }
        }
        for (row, up) in [(0u32, false), (n as u32 - 1, true)] {
            let c = m.v.len() as u32;
            let i = row as usize;
            let t = tang(i);
            m.v.push(path[i] + t * if up { rad[i] * 0.5 } else { -rad[i] * 0.5 });
            for i in 0..s {
                let (a, b) = (row * s + i, row * s + (i + 1) % s);
                m.tri.push(if up { [c, a, b] } else { [c, b, a] });
            }
        }
        m.compute_normals();
        m
    }
    pub fn sphere(c: V3, r: f32, nu: usize) -> TriMesh {
        let nv = nu / 2;
        let prof: Vec<(f32, f32)> = (0..=nv)
            .map(|j| {
                let a = -PI / 2.0 + PI * j as f32 / nv as f32;
                (r * a.cos().max(1e-3), r * a.sin())
            })
            .collect();
        let mut m = TriMesh::lathe(&prof, nu, |_, _, r| r);
        m.transform(&Xf::translate(c));
        m
    }
    /// 角を面取りした直方体（半辺 h、面取り b）
    pub fn bevel_box(h: V3, b: f32) -> TriMesh {
        let mut m = TriMesh::new();
        // 26面体: 6面 + 12稜 + 8角
        let mut id = std::collections::HashMap::new();
        let mut vert = |sx: i32, sy: i32, sz: i32, ax: usize| -> u32 {
            *id.entry((sx, sy, sz, ax)).or_insert_with(|| {
                let s = v3(sx as f32, sy as f32, sz as f32);
                let mut p = v3(s.x * (h.x - b), s.y * (h.y - b), s.z * (h.z - b));
                match ax {
                    0 => p.x = s.x * h.x,
                    1 => p.y = s.y * h.y,
                    _ => p.z = s.z * h.z,
                }
                m.v.push(p);
                m.v.len() as u32 - 1
            })
        };
        let mut faces: Vec<Vec<u32>> = vec![];
        for ax in 0..3 {
            for s in [-1, 1] {
                let mut q = vec![];
                for (a, b) in [(-1, -1), (1, -1), (1, 1), (-1, 1)] {
                    let mut c = [0; 3];
                    c[ax] = s;
                    c[(ax + 1) % 3] = a;
                    c[(ax + 2) % 3] = b;
                    q.push(vert(c[0], c[1], c[2], ax));
                }
                faces.push(q);
            }
            // ax 軸方向の稜
            let (u, w) = ((ax + 1) % 3, (ax + 2) % 3);
            for su in [-1, 1] {
                for sw in [-1, 1] {
                    let mut q = vec![];
                    for (e, face) in [(-1, u), (1, u), (1, w), (-1, w)] {
                        let mut c = [0; 3];
                        c[ax] = e;
                        c[u] = su;
                        c[w] = sw;
                        q.push(vert(c[0], c[1], c[2], face));
                    }
                    faces.push(q);
                }
            }
        }
        for sx in [-1, 1] {
            for sy in [-1, 1] {
                for sz in [-1, 1] {
                    faces.push((0..3).map(|a| vert(sx, sy, sz, a)).collect());
                }
            }
        }
        // 面ごとに頂点を複製し、平らな法線にする
        let mut o = TriMesh::new();
        for f in faces {
            let p: Vec<V3> = f.iter().map(|&i| m.v[i as usize]).collect();
            let c = p.iter().copied().sum::<V3>() / p.len() as f32;
            let mut n = (p[1] - p[0]).cross(p[2] - p[0]).norm();
            let flip = n.dot(c) < 0.0;
            if flip {
                n = -n
            }
            let base = o.v.len() as u32;
            for q in &p {
                o.v.push(*q);
                o.n.push(n);
            }
            for k in 1..p.len() as u32 - 1 {
                o.tri.push(if flip { [base, base + k + 1, base + k] } else { [base, base + k, base + k + 1] });
            }
        }
        o
    }

    pub fn save(&self, w: &mut impl Write) -> std::io::Result<()> {
        wv(w, &self.v, |p| p.arr().to_vec())?;
        wv(w, &self.n, |p| p.arr().to_vec())?;
        wv(w, &self.rest, |p| p.arr().to_vec())?;
        wv(w, &self.attr, |p| p.to_vec())?;
        w.write_all(&(self.tri.len() as u64).to_le_bytes())?;
        for t in &self.tri {
            for i in t {
                w.write_all(&i.to_le_bytes())?;
            }
        }
        w.write_all(&(self.tmat.len() as u64).to_le_bytes())?;
        w.write_all(&self.tmat)
    }
    pub fn load(r: &mut impl Read) -> std::io::Result<TriMesh> {
        let v = rv(r, 3, |a| v3(a[0], a[1], a[2]))?;
        let n = rv(r, 3, |a| v3(a[0], a[1], a[2]))?;
        let rest = rv(r, 3, |a| v3(a[0], a[1], a[2]))?;
        let attr = rv(r, 4, |a| [a[0], a[1], a[2], a[3]])?;
        let nt = ru64(r)? as usize;
        let mut b = vec![0u8; nt * 12];
        r.read_exact(&mut b)?;
        let tri = b
            .chunks_exact(12)
            .map(|c| std::array::from_fn(|k| u32::from_le_bytes(c[k * 4..k * 4 + 4].try_into().unwrap())))
            .collect();
        let nm = ru64(r)? as usize;
        let mut tmat = vec![0u8; nm];
        r.read_exact(&mut tmat)?;
        Ok(TriMesh { v, n, tri, rest, attr, tmat })
    }
}

fn ru64(r: &mut impl Read) -> std::io::Result<u64> {
    let mut b = [0u8; 8];
    r.read_exact(&mut b)?;
    Ok(u64::from_le_bytes(b))
}
fn wv<T>(w: &mut impl Write, a: &[T], f: impl Fn(&T) -> Vec<f32>) -> std::io::Result<()> {
    w.write_all(&(a.len() as u64).to_le_bytes())?;
    let mut buf = Vec::with_capacity(a.len() * 16);
    for x in a {
        for y in f(x) {
            buf.extend_from_slice(&y.to_le_bytes());
        }
    }
    w.write_all(&buf)
}
fn rv<T>(r: &mut impl Read, k: usize, f: impl Fn(&[f32]) -> T) -> std::io::Result<Vec<T>> {
    let n = ru64(r)? as usize;
    let mut b = vec![0u8; n * k * 4];
    r.read_exact(&mut b)?;
    let fl: Vec<f32> = b.chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect();
    Ok(fl.chunks_exact(k).map(f).collect())
}

impl Curves {
    pub fn push(&mut self, pts: &[[f32; 4]], attr: Attr) {
        if self.start.is_empty() {
            self.start.push(0);
        }
        assert!(pts.len() >= 2);
        self.cp.extend_from_slice(pts);
        self.start.push(self.cp.len() as u32);
        self.attr.push(attr);
    }
    pub fn strands(&self) -> usize {
        self.attr.len()
    }
    pub fn strand(&self, i: usize) -> &[[f32; 4]] {
        &self.cp[self.start[i] as usize..self.start[i + 1] as usize]
    }
    pub fn append(&mut self, o: &Curves) {
        for i in 0..o.strands() {
            self.push(o.strand(i), o.attr[i]);
        }
    }
    pub fn transform(&mut self, x: &Xf) {
        let s = x.m.det().abs().cbrt();
        for c in &mut self.cp {
            let p = x.p(v3(c[0], c[1], c[2]));
            *c = [p.x, p.y, p.z, c[3] * s];
        }
    }
    pub fn save(&self, w: &mut impl Write) -> std::io::Result<()> {
        wv(w, &self.cp, |p| p.to_vec())?;
        wv(w, &self.attr, |p| p.to_vec())?;
        w.write_all(&(self.start.len() as u64).to_le_bytes())?;
        for i in &self.start {
            w.write_all(&i.to_le_bytes())?;
        }
        Ok(())
    }
    pub fn load(r: &mut impl Read) -> std::io::Result<Curves> {
        let cp = rv(r, 4, |a| [a[0], a[1], a[2], a[3]])?;
        let attr = rv(r, 4, |a| [a[0], a[1], a[2], a[3]])?;
        let n = ru64(r)? as usize;
        let mut b = vec![0u8; n * 4];
        r.read_exact(&mut b)?;
        let start = b.chunks_exact(4).map(|c| u32::from_le_bytes(c.try_into().unwrap())).collect();
        Ok(Curves { cp, start, attr })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn signed_volume(m: &TriMesh) -> f32 {
        m.tri.iter().map(|t| m.v[t[0] as usize].dot(m.v[t[1] as usize].cross(m.v[t[2] as usize])) / 6.0).sum()
    }
    /// 半径 r の球なら稜の鋭さは 1/r
    #[test]
    fn edges_measure_curvature() {
        let mut s = TriMesh::sphere(V3::ZERO, 0.05, 64);
        s.bake_edges(3, 0.002);
        // 両極は三角形が細くつぶれて値が暴れるので、中央値で見る
        let mut k: Vec<f32> = s.attr.iter().map(|a| a[3]).collect();
        k.sort_by(f32::total_cmp);
        let m = k[k.len() / 2];
        assert!((m - 20.0).abs() < 1.0, "{m}");
    }
    /// 外向き法線（正の体積）を保証。氷の内外判定が法線の向きに依存するため重要
    #[test]
    fn primitives_face_outward() {
        let b = TriMesh::bevel_box(v3(1., 2., 3.), 0.1);
        assert!((signed_volume(&b) - 48.0).abs() < 1.5, "{}", signed_volume(&b));
        let s = TriMesh::sphere(V3::ZERO, 1.0, 64);
        assert!((signed_volume(&s) - 4.18).abs() < 0.05, "{}", signed_volume(&s));
        let t = TriMesh::tube(&[V3::ZERO, v3(0., 1., 0.), v3(0.2, 2., 0.)], &[0.3, 0.3, 0.3], 32);
        assert!(signed_volume(&t) > 0.5, "{}", signed_volume(&t));
        for m in [&b, &s, &t] {
            for t in &m.tri {
                let [a, b, c] = t.map(|i| m.v[i as usize]);
                let g = (b - a).cross(c - a);
                assert!(g.len2() < 1e-12 || g.dot(m.n[t[0] as usize]) > -1e-6);
            }
        }
    }
}
