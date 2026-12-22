//! 場面の寸法と配置。全部品がここを参照する（位置を変えれば水も花も付いてくる）。
use crate::math::*;
use crate::noise::*;

/// 柱の列（x=±COL_X）と柱の z
pub const COL_X: f32 = 3.35;
pub const COL_Z: [f32; 5] = [3.0, 0.0, -3.0, -6.0, -9.0];
/// 側廊の壁
pub const WALL_X: f32 = 6.2;
pub const END_Z: f32 = -9.6;
/// 太陽の方向（光源へ向かう向き）
pub fn sun_dir() -> V3 {
    v3(0.82, 0.42, 0.17).norm()
}
/// 台座（ユニコーン）の中心と半径（x,z）
pub const PED: V3 = v3(0.98, 0.0, -0.30);
pub const PED_H: f32 = 0.42;
/// プリンセスの立ち位置
pub const PRINCESS: V3 = v3(-0.63, 0.0, -0.20);
/// 体の向き（+Z から +X へ回した角）
pub const PRINCESS_YAW: f32 = 52.0;
/// 人体座標（足元が y=0、正面が +Z）→ 世界
pub fn princess_xf() -> Xf {
    Xf::new(M3::rot(V3::Y, PRINCESS_YAW.to_radians()), PRINCESS)
}
/// 彫刻座標 → 世界
pub fn unicorn_xf() -> Xf {
    Xf::translate(PED + v3(0.0, PED_H - 0.006, 0.0))
}

/// 頭部の局所座標（原点=うなじ、x=鼻先方向、y=額側）→ 彫刻座標
pub fn head_xf() -> Xf {
    // 鼻先を左下へ。わずかに手前（+Z）へ首を回す
    let dir = v3(-0.86, -0.50, 0.10).norm();
    let up = v3(-0.50, 0.86, 0.05);
    let z = dir.cross(up).norm();
    let up = z.cross(dir);
    Xf::new(M3 { c: [dir, up, z] }, v3(-0.735, 1.215, 0.03))
}
/// 溶け水の流れ: 台座の左前 → 池 → 手前へ蛇行
pub const STREAM: [(f32, f32, f32); 9] = [
    // x, z, 半幅
    (0.10, 0.30, 0.10),
    (0.02, 0.62, 0.20),
    (0.12, 1.00, 0.42),
    (0.30, 1.42, 0.50),
    (0.18, 1.92, 0.36),
    (-0.22, 2.42, 0.27),
    (-0.40, 3.00, 0.30),
    (-0.10, 3.70, 0.34),
    (0.35, 4.90, 0.40),
];
/// 水際までの符号つき距離（水の中が負）と、流れに沿った位置
pub fn stream_sd(x: f32, z: f32) -> (f32, f32) {
    let p = v3(x, 0.0, z);
    let w = 0.055 * perlin(v3(x * 2.3, 1.5, z * 2.3)) + 0.03 * perlin(v3(x * 6.1, 7.5, z * 6.1));
    let (mut d, mut s) = (f32::INFINITY, 0.0);
    // 粗い折れ線を滑らかに刻んで距離を取る
    const N: usize = 40;
    let c = |i: usize| -> (V3, f32) {
        let t = i as f32 / N as f32 * (STREAM.len() - 1) as f32;
        let k = (t as usize).min(STREAM.len() - 2);
        let f = t - k as f32;
        let g = |j: i32| {
            let q = STREAM[(k as i32 + j).clamp(0, STREAM.len() as i32 - 1) as usize];
            v3(q.0, q.2, q.1)
        };
        let (p0, p1, p2, p3) = (g(-1), g(0), g(1), g(2));
        let q = (p1 * 2.0 + (p2 - p0) * f + (p0 * 2.0 - p1 * 5.0 + p2 * 4.0 - p3) * (f * f) + (p1 * 3.0 - p0 - p2 * 3.0 + p3) * (f * f * f)) * 0.5;
        (v3(q.x, 0.0, q.z), q.y)
    };
    let mut a = c(0);
    for i in 1..=N {
        let b = c(i);
        let (t, l) = seg_closest(p, a.0, b.0);
        let e = l - lerp(a.1, b.1, t);
        // なめらかな和で膨らみをつなぐ
        if e < d {
            s = (i as f32 - 1.0 + t) / N as f32;
        }
        d = crate::sdf::smin(d, e, 0.05);
        a = b;
    }
    (d + w, s)
}
pub const WATER_Y: f32 = -0.018;
/// 雪床の高さ
pub fn floor_h(x: f32, z: f32) -> f32 {
    let p = v3(x, 0.0, z);
    let (sd, _) = stream_sd(x, z);
    // ゆるいうねり＋熊手目（杉綾）
    let soft = 0.022 * fbm(p * 0.7, 3) + 0.008 * fbm(p * 3.0 + v3(4., 0., 2.), 3);
    let k = (x * 0.9 + 0.35 * perlin(p * 0.35)).rem_euclid(1.3) / 1.3;
    let tri = (k * 2.0 - 1.0).abs();
    let ph = z * 30.0 + tri * 13.0 + 1.6 * perlin(p * 1.1);
    let wear = sstep(-0.15, 0.35, fbm(p * 1.1 + v3(9., 3., 1.), 3) + 0.12);
    let rake = 0.0042 * (ph.sin() * 0.5 + 0.5).powf(1.4) * wear;
    let grain = 0.0022 * perlin(p * 38.0) + 0.0014 * perlin(p * 95.0);
    // 水際: 解けてなだらかに落ちる岸
    let bank = sstep(0.42, 0.02, sd);
    let near = sstep(0.55, 0.12, sd);
    let bed = lerp(0.0, -0.075, sstep(0.10, -0.16, sd));
    let mut h = (soft + rake * (1.0 - near) + grain) * (1.0 - 0.6 * bank) - 0.016 * bank + bed + 0.012 * near * fbm(p * 9.0, 3);
    // 柱や壁の根元の吹きだまり
    for cz in COL_Z {
        for sx in [-1.0, 1.0] {
            let d = v2(x - sx * COL_X, z - cz).len();
            h += 0.09 * sstep(0.95, 0.42, d) * (0.75 + 0.5 * perlin(p * 2.1));
        }
    }
    h += 0.28 * sstep(WALL_X - 1.0, WALL_X + 0.1, x.abs()) * (0.8 + 0.6 * perlin(p * 0.9));
    h += 0.30 * sstep(END_Z + 1.1, END_Z - 0.1, z) * (0.8 + 0.6 * perlin(p * 0.9));
    h
}
