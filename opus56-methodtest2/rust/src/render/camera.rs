use crate::math::*;
use crate::rng::*;

/// 薄レンズカメラ。
#[derive(Copy, Clone, Debug)]
pub struct Camera {
    pub pos: V3,
    pub look: V3,
    /// 垂直画角（度）
    pub fov: f32,
    /// 合焦距離 [m]
    pub focus: f32,
    /// レンズ半径 [m]
    pub lens: f32,
    /// 画面の傾き（度）
    pub roll: f32,
}
pub struct Rig {
    c: Camera,
    f: Frame,
    hx: f32,
    hy: f32,
    w: f32,
    h: f32,
    /// 1画素の広がり[rad]
    pub spread: f32,
    /// 切り出しの左上
    pub origin: V2,
}
impl Camera {
    pub fn rig(&self, w: usize, h: usize) -> Rig {
        let d = (self.look - self.pos).norm();
        let up = M3::rot(d, self.roll.to_radians()).mulv(V3::Y);
        let r = d.cross(up).norm();
        let u = r.cross(d);
        let hy = (self.fov.to_radians() * 0.5).tan();
        let hx = hy * w as f32 / h as f32;
        Rig { c: *self, f: Frame { u: r, v: u, w: d }, hx, hy, w: w as f32, h: h as f32, spread: 2.0 * hy / h as f32, origin: v2(0.0, 0.0) }
    }
}
impl Rig {
    pub fn ray(&self, x: f32, y: f32, u: V2) -> Ray {
        let (x, y) = (x + self.origin.x, y + self.origin.y);
        let sx = (2.0 * x / self.w - 1.0) * self.hx;
        let sy = (1.0 - 2.0 * y / self.h) * self.hy;
        let dir = self.f.u * sx + self.f.v * sy + self.f.w;
        if self.c.lens <= 0.0 {
            return Ray::new(self.c.pos, dir.norm());
        }
        let l = disk(u) * self.c.lens;
        let o = self.f.u * l.x + self.f.v * l.y;
        Ray::new(self.c.pos + o, (dir * self.c.focus - o).norm())
    }
    /// 世界座標 → 画素
    pub fn project(&self, p: V3) -> Option<V2> {
        let l = self.f.to_local(p - self.c.pos);
        (l.z > 0.0).then(|| v2((l.x / l.z / self.hx + 1.0) * 0.5 * self.w, (1.0 - l.y / l.z / self.hy) * 0.5 * self.h))
    }
}
