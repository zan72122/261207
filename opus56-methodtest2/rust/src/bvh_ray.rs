//! 造形用の光線投射（毛を肌に植える、縁を探すなど）。
use crate::math::*;
use crate::mesh::*;
use crate::render::scene::*;
pub struct Caster(Scene);
impl Caster {
    pub fn new(m: &TriMesh) -> Caster {
        let mut s = Scene::default();
        let k = s.opaque(|h| crate::render::bsdf::Principled::matte(crate::color::oklch(0.5, 0.02, 200.0).albedo(), h.ns));
        // tmat は材質表を引くので外す
        let mut m = m.clone();
        m.tmat.clear();
        s.add_mesh("cast", m, &[k]);
        s.commit();
        Caster(s)
    }
    /// 最初の交点と法線
    pub fn cast(&self, o: V3, d: V3) -> Option<(V3, V3)> {
        self.hit(o, d).map(|h| (h.p, h.ns))
    }
    /// 光線が稜や頂点にちょうど乗ると、丸めで両隣の三角形をすり抜けることがある
    /// （左右対称の顔の正中線で実際に起き、頭の中心を後頭部と誤認した）。
    /// ごくわずかにずらした3本の最も手前を採る。
    pub fn hit(&self, o: V3, d: V3) -> Option<Hit> {
        let f = Frame::from_n(d.norm());
        let best = [(0.0, 0.0), (7.3e-5, 4.1e-5), (-5.9e-5, 8.7e-5)]
            .into_iter()
            .map(|(a, b)| {
                let r = Ray::new(o + f.u * a + f.v * b, d);
                (self.0.trace(&r, false), r)
            })
            .filter(|(h, _)| h.ok())
            .min_by(|a, b| a.0.t.total_cmp(&b.0.t));
        best.map(|(h, r)| self.0.resolve(&r, &h, 1.0))
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    /// 頂点と稜を狙い撃ちしても抜けない
    #[test]
    fn no_leak_on_edges() {
        let mut m = TriMesh::grid(120, 120, |u, v| v3((u - 0.5) * 0.24, (v - 0.5) * 0.24, 0.02 * (u * 9.0).sin()));
        let x = Xf::new(M3::rot(v3(0.3, 1.0, 0.2).norm(), 0.41), v3(0.013, 1.61, 0.07));
        m.transform(&x);
        let c = Caster::new(&m);
        let d = x.v(-V3::Z);
        let mut miss = 0;
        for t in &m.tri {
            let [a, b, _] = t.map(|i| m.v[i as usize]);
            for p in [a, a.lerp(b, 0.37)] {
                // 外周は除く
                let q = x.inverse().p(p);
                if q.x.abs() < 0.117 && q.y.abs() < 0.117 && c.cast(p - d * 0.3, d).is_none() {
                    miss += 1;
                }
            }
        }
        assert_eq!(miss, 0);
    }
}
