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
    pub fn hit(&self, o: V3, d: V3) -> Option<Hit> {
        let r = Ray::new(o, d);
        let h = self.0.trace(&r, false);
        h.ok().then(|| self.0.resolve(&r, &h, 1.0))
    }
}
