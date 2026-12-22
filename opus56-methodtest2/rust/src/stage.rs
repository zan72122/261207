//! 場面の組み立てと本番描画。
use crate::Args;
use crate::cache::*;
use crate::color::*;
use crate::math::*;
use crate::model::{layout::*, *};
use crate::noise::*;
use crate::render::{bsdf::*, camera::*, film::*, lightgrid::*, path::*, photon::*, scene::*};
use crate::rng::*;
use std::time::Instant;

pub struct Shot {
    pub name: &'static str,
    pub cam: Camera,
    pub w: usize,
    pub h: usize,
    pub grade: Grade,
}
/// 焦点を合わせる点を指定してカメラを作る
fn cam(pos: V3, look: V3, fov: f32, focus: V3, lens: f32) -> Camera {
    let d = (look - pos).norm();
    Camera { pos, look, fov, focus: (focus - pos).dot(d), lens, roll: 0.0 }
}
pub fn shots() -> Vec<Shot> {
    let face = PRINCESS + v3(0.08, 1.52, 0.05);
    let g = Grade::default();
    vec![
        Shot { name: "hall", cam: cam(v3(-0.55, 1.66, 6.5), v3(0.16, 1.52, 0.0), 42.0, v3(0.0, 1.4, 0.0), 0.010), w: 2560, h: 1440, grade: Grade { ev: -0.10, contrast: 1.7, ..g } },
        Shot { name: "portrait", cam: cam(v3(1.15, 1.62, 2.1), face + v3(0.135, -0.105, 0.0), 20.0, face, 0.014), w: 1440, h: 1800, grade: Grade { ev: -0.55, ..g } },
        Shot { name: "touch", cam: cam(v3(0.12, 1.66, 2.25), v3(0.02, 1.585, -0.25), 28.0, v3(-0.05, 1.6, -0.22), 0.010), w: 2160, h: 1440, grade: Grade { ev: -0.08, contrast: 1.6, ..g } },
        // 小川を手前に、花越しに二人を見上げる縦の一枚
        Shot { name: "story", cam: cam(v3(0.62, 0.62, 5.2), v3(0.06, 1.02, 0.0), 32.0, v3(-0.2, 0.9, 0.2), 0.010), w: 1440, h: 1800, grade: g },
        Shot { name: "bloom", cam: cam(v3(-0.98, 0.40, 3.55), v3(0.02, 0.21, 1.2), 34.0, v3(-0.45, 0.1, 2.35), 0.009), w: 2160, h: 1440, grade: g },
    ]
}
/// 造形の細かさ。1.0 が仕上げ
#[derive(Copy, Clone)]
pub struct Detail(pub f32);
impl Detail {
    fn cell(&self, c: f32) -> f32 {
        c * self.0
    }
}
const HALL: &str = include_str!("model/hall.rs");
const LAYOUT: &str = include_str!("model/layout.rs");
const UNI: &str = include_str!("model/unicorn.rs");
const PROPS: &str = include_str!("model/props.rs");

/// 稜の鋭さを焼いて返す
fn edged(mut m: crate::mesh::TriMesh, reach: f32) -> crate::mesh::TriMesh {
    m.bake_edges(3, reach);
    m
}
pub struct Built {
    pub s: Scene,
    pub sun: LightId,
    /// 集光を打つ箱と、分散の誇張率
    pub caustic: Vec<(Aabb, f32)>,
}
pub fn build(d: Detail, a: &Args) -> Built {
    let mut s = Scene::default();
    let t = Instant::now();
    let mut r = Rng::new(5);
    // ---- 広間 ----
    let snow = ice::snow_wall(&mut s);
    let c = d.cell(0.030);
    s.add_mesh("雪の躯体", cached("shell", &[HALL, LAYOUT], c, || hall::shell(c)), &[snow]);
    let fl = ice::snow_floor(&mut s);
    let c = d.cell(0.0065);
    s.add_mesh("雪床", cached("floor", &[HALL, LAYOUT], c, || hall::floor(c)), &[fl]);
    // 氷柱: 芯が白く濁り、外が澄む
    let deep = ice::ice_medium(&mut s, oklch(0.84, 0.066, 230.0), 0.42, 16.0, |p| {
        let q = v3((p.x.abs() - COL_X) * 1.0, p.y, (p.z + 1.5).rem_euclid(3.0) - 1.5);
        let core = sstep(0.25, 0.05, v2(q.x, q.z).len());
        // 芯の白い濁りと、割れ目の面（薄い白い膜のように光る）
        let crack = sstep(0.735, 0.80, tile().get(v3(p.x * 2.1 + p.y * 0.8, p.y * 1.0, p.z * 2.1 - p.y * 0.5))[1]);
        sat(0.045 + 0.24 * core * (0.6 + 1.2 * tile().get(p * 5.0)[0]) + 0.95 * crack)
    });
    let col = ice::carved(&mut s, deep, 0.26, 0.0);
    let c = d.cell(0.0075);
    let g = s.geom(Geom::mesh(cached("column", &[HALL], c, || edged(hall::column(c), 0.006))));
    for z in COL_Z {
        for sx in [-1.0, 1.0] {
            let k = M3::rot(V3::Y, (r.u() % 4) as f32 * PI / 2.0);
            s.add("氷柱", g, Xf::new(k, v3(sx * COL_X, floor_h(sx * COL_X, z).min(0.05) - 0.03, z)), &[col]);
        }
    }
    let cloudy = ice::ice_medium(&mut s, oklch(0.87, 0.050, 220.0), 0.28, 4.0, |p| sat(0.35 + 0.9 * tile().get(p * 7.0)[0]));
    let rib = ice::carved(&mut s, cloudy, 0.80, 0.74);
    let c = d.cell(0.0085);
    let g = s.geom(Geom::mesh(cached("rib", &[HALL], c, || edged(hall::rib(c), 0.006))));
    for z in hall::bays() {
        for sx in [-1.0, 1.0] {
            s.add("アーチの縁", g, Xf::translate(v3(sx * (COL_X - 0.24), 0.0, z)), &[rib]);
        }
    }
    let c = d.cell(0.0065);
    let g = s.geom(Geom::mesh(cached("tracery", &[HALL], c, || edged(hall::tracery(c), 0.005))));
    for z in hall::bays() {
        s.add("組紐", g, Xf::translate(v3(-WALL_X - 0.12, 2.05, z)), &[rib]);
        // 右の高窓の桟。王女に日差しを落とす手前の窓だけは空けておく
        if z < 1.0 {
            let k = M3::scale(V3::splat(1.30));
            s.add("窓の組紐", g, Xf::new(k, v3(WALL_X + 0.35, 3.55, z)), &[rib]);
            s.add("窓の組紐", g, Xf::new(M3::scale(v3(1.1, 0.82, 1.12)), v3(WALL_X + 0.35, 5.45, z)), &[rib]);
        }
    }
    // 奥の氷レンガ窓
    let bmed = ice::ice_medium(&mut s, oklch(0.90, 0.045, 218.0), 0.34, 2.6, |p| sat(0.25 + 1.1 * tile().get(p * 4.0)[0] + 0.6 * (tile().get(p * 5.0)[1] - 0.6).max(0.0)));
    let bk = ice::brick(&mut s, bmed);
    let (kinds, place) = hall::bricks();
    let gs: Vec<GeomId> = kinds.into_iter().map(|m| s.geom(Geom::mesh(m))).collect();
    for (k, x) in place {
        s.add("氷レンガ", gs[k], x, &[bk]);
    }
    // つらら
    let clear = ice::ice_medium(&mut s, oklch(0.92, 0.035, 215.0), 0.30, 1.0, |p| sat(0.2 + tile().get(p * 9.0)[0]));
    let icm = ice::carved(&mut s, clear, 0.06, 0.0);
    let ics: Vec<GeomId> = (0..7).map(|k| s.geom(Geom::mesh(hall::icicle(k, 0.16 + 0.07 * k as f32, 0.013 + 0.003 * k as f32)))).collect();
    for z in hall::bays() {
        for sx in [-1.0f32, 1.0] {
            for _ in 0..26 {
                let u = r.r(-0.96, 0.96);
                let (z0, y0) = hall::arch_pt(0.5 + 0.5 * u, 1.03, 4.05, 2.42);
                let k = r.u() as usize % 7;
                s.add("つらら", ics[k], Xf::new(M3::rot(V3::Y, r.r(0., 6.)), v3(sx * (COL_X - 0.24 + r.r(-0.06, 0.06)), y0 + 0.02, z + z0)), &[icm]);
            }
        }
    }
    // ---- 台座とユニコーン ----
    let pmed = ice::ice_medium(&mut s, oklch(0.80, 0.085, 226.0), 0.55, 2.2, |p| sat(0.12 + 0.9 * tile().get(p * 3.2)[0] + 0.9 * (tile().get(p * 2.2)[1] - 0.58).max(0.0)));
    let ped = ice::pedestal(&mut s, pmed);
    let stand = ice::carved(&mut s, pmed, 0.20, 0.0);
    let c = d.cell(0.009);
    let g = s.geom(Geom::mesh(cached("pedestal", &[PROPS, LAYOUT, UNI], c, || edged(props::pedestal(c), 0.007))));
    s.add("台座", g, Xf::translate(PED), &[ped]);
    let umed = ice::ice_medium(&mut s, oklch(0.84, 0.068, 228.0), 0.30, 7.0, |p| sat(0.35 + 0.8 * tile().get(p * 6.0)[0]));
    let um = ice::unicorn_mat(&mut s, umed);
    let c = d.cell(0.0042);
    let g = s.geom(Geom::mesh(cached("unicorn", &[UNI, LAYOUT], c, || edged(unicorn::build(c), 0.004))));
    s.add("ユニコーン", g, unicorn_xf(), &[um]);
    let emed = ice::ice_medium(&mut s, oklch(0.42, 0.120, 255.0), 0.030, 0.0, |_| 0.0);
    let em = ice::crystal(&mut s, emed, 0.0, 0.02);
    for (c, r) in unicorn::eyes() {
        s.add_mesh("彫刻の目", crate::mesh::TriMesh::sphere(unicorn_xf().p(c), r, 48), &[em]);
    }
    s.add_mesh("角", unicorn::horn().transformed(&unicorn_xf()), &[um]);
    // ---- 白鳥 ----
    let smed = ice::ice_medium(&mut s, oklch(0.93, 0.036, 222.0), 0.22, 5.0, |p| sat(0.35 + 0.8 * tile().get(p * 8.0)[0]));
    let sm = ice::swan(&mut s, smed);
    let c = d.cell(0.0042);
    let g = s.geom(Geom::mesh(cached("swan", &[PROPS], c, || edged(props::swan(c), 0.003))));
    let pc = d.cell(0.008);
    let pg = s.geom(Geom::mesh(cached("plinth", &[PROPS], pc, || edged(props::plinth(pc), 0.005))));
    // 向かい合って首でハートを作る
    let sc = v3(-2.05, 0.0, -2.35);
    for (sx, rot) in [(1.0f32, 0.0f32), (-1.0, PI)] {
        let x = Xf::new(M3::rot(V3::Y, rot + 0.10), sc + v3(sx * 0.60, 0.93, 0.0));
        s.add("白鳥", g, x, &[sm]);
        s.add("白鳥の台", pg, Xf::translate(sc + v3(sx * 0.60, 0.0, 0.0)), &[stand]);
    }
    // ---- シャンデリア ----
    let ch = props::chandelier();
    let hang = v3(0.35, 4.75, -1.9);
    let hx = Xf::new(M3::scale(V3::splat(1.25)), hang);
    let cm = ice::carved(&mut s, clear, 0.05, 0.0);
    s.add_mesh("灯架の氷", ch.ice.transformed(&hx), &[cm]);
    let wax = s.opaque(|h| {
        let mut m = Principled::matte(oklch(0.93, 0.035, 85.0).albedo(), h.ns);
        m.rough = 0.35;
        m.back = oklch(0.86, 0.09, 65.0).albedo();
        m.back_w = 0.45;
        m
    });
    s.add_mesh("ろうそく", ch.candle.transformed(&hx), &[wax]);
    let gmed = ice::ice_medium(&mut s, oklch(0.95, 0.02, 210.0), 0.2, 0.0, |_| 0.0);
    let gm = ice::crystal(&mut s, gmed, 0.05, 0.0);
    let gg: Vec<GeomId> = ch.gems.into_iter().map(|m| s.geom(Geom::mesh(m))).collect();
    for (k, x) in &ch.gem_x {
        s.add("雫飾り", gg[*k], hx.mul(x), &[gm]);
    }
    let mut candles: Vec<V3> = ch.flames.iter().map(|p| hx.p(*p)).collect();
    // 柱の燭台（広間側の面）
    let (si, sw, sf) = props::sconce();
    let (si, sw) = (s.geom(Geom::mesh(si)), s.geom(Geom::mesh(sw)));
    for z in [0.0, -3.0, -6.0] {
        for sx in [-1.0f32, 1.0] {
            let m = if sx < 0.0 { M3::ID } else { M3::rot(V3::Y, PI) };
            let x = Xf::new(m, v3(sx * (COL_X - 0.285), 2.02, z));
            s.add("燭台", si, x, &[cm]);
            s.add("燭台のろう", sw, x, &[wax]);
            candles.extend(sf.iter().map(|p| x.p(*p)));
        }
    }
    // ---- 水 ----
    let rings = [(v3(0.03, 0.10, 0.70), 0.0016), (v3(0.20, 0.16, 1.28), 0.0012), (v3(0.42, 0.09, 1.55), 0.0010)];
    let wm = ice::water(&mut s);
    let c = d.cell(0.0045);
    s.add_mesh("水", cached("water", &[HALL, LAYOUT], c, || hall::water(c, &rings)), &[wm]);

    flowers(&mut s);
    if !a.has("noprincess") {
        princess(&mut s, d, clear);
    }

    // ---- 灯り ----
    // 直射日光
    let sun = s.light(Light {
        shape: LightShape::Sun { dir: sun_dir(), cos_max: 0.45f32.to_radians().cos() },
        emit: oklch(0.90, 0.062, 66.0).light(a.num("sun", 4.9) / (TAU * (1.0 - 0.45f32.to_radians().cos()))),
        tex: None,
        visible: false,
        glossy: 1.0,
        seen: 1.0,
    });
    // 奥の大窓の外の空（下ほど暖かい）
    let sky = a.num("sky", 3.4f32);
    let mut q = Light::quad(v3(0.0, 3.6, END_Z - 1.7), v3(6.4, 0.0, 0.0), v3(0.0, 7.6, 0.0), oklch(0.92, 0.055, 222.0).light(sky * 0.58));
    q.tex = Some(Box::new(|u, v| 0.55 + 0.75 * bump(v - 0.40, 0.33) * bump(u - 0.56, 0.5)));
    s.light(q);
    // 右の高窓の外の空
    for z in [1.5, -1.5, -4.5, -7.5] {
        let mut q = Light::quad(v3(WALL_X + 1.35, 4.3, z), v3(0.0, 0.0, 2.2), v3(0.0, 4.6, 0.0), oklch(0.93, 0.035, 230.0).light(sky * 1.15));
        q.seen = 0.30;
        s.light(q);
    }
    // 左の壁龕の奥に仕込んだ淡い灯り（組紐を透かす）
    for z in [1.5, -1.5, -4.5] {
        s.light(Light::quad(v3(-WALL_X - 0.33, 2.1, z), v3(0.0, 0.0, -1.3), v3(0.0, 2.0, 0.0), if z == -1.5 { oklch(0.80, 0.105, 300.0) } else { oklch(0.84, 0.095, 190.0) }.light(sky * 0.42)));
    }
    // 灯籠: 柱の根元の氷塊の中の火
    let lan = s.geom(Geom::mesh(TriMeshLantern::get()));
    for (x, z) in [(-2.45, 1.35), (2.60, 0.95), (-2.55, -1.10), (2.72, -2.6), (-2.70, -4.6), (2.70, -5.6)] {
        let y = floor_h(x, z);
        s.add("灯籠", lan, Xf::new(M3::rot(V3::Y, r.r(0., 1.5)), v3(x, y - 0.01, z)), &[icm]);
        candles.push(v3(x, y + 0.115, z));
    }
    let fg = s.geom(Geom::mesh(props::flame()));
    let mut fm = None;
    for p in &candles {
        let l = s.light(Light {
            shape: LightShape::Sphere { c: *p + v3(0., 0.006, 0.), r: 0.011 },
            emit: oklch(0.86, 0.13, 68.0).light(a.num("candle", 420.0)),
            tex: None,
            visible: false,
            glossy: 0.4,
            seen: 1.0,
        });
        let _ = l;
        let m = *fm.get_or_insert_with(|| {
            s.opaque(|h| {
                let t = sat((h.obj.y + 0.012) / 0.042);
                let mut m = Principled::matte(oklch(0.9, 0.08, 75.0).albedo(), h.ns);
                m.spec = 0.0;
                m.emit = oklch(0.92, 0.10, 82.0).mix(oklch(0.80, 0.16, 58.0), t).light(lerp(26.0, 9.0, t));
                m
            })
        });
        let i = s.add("炎", fg, Xf::translate(*p), &[m]);
        s.insts[i].shadow = false;
    }
    // 広間の手前（開口側）から入る空の回り込み
    s.back = Some(Box::new(|d| oklch(0.86, 0.045, 235.0).mix(oklch(0.90, 0.03, 60.0), sat(0.3 - d.y)).light(0.20 + 0.14 * d.y.max(0.0))));
    s.haze = Some((a.num("haze", 0.016), oklch(0.97, 0.012, 80.0).light(1.0)));
    eprintln!("造形 {:.1}s", t.elapsed().as_secs_f32());
    let caustic = vec![
        (Aabb { lo: PED + v3(-1.3, 0.0, -0.8), hi: PED + v3(1.3, 0.62, 0.8) }, 0.35),
        (Aabb { lo: PED + v3(-1.25, 0.5, -0.45), hi: PED + v3(1.15, 2.05, 0.60) }, 0.35),
        (Aabb { lo: v3(-1.0, -0.05, 0.1), hi: v3(1.1, 0.0, 5.4) }, 0.0),
    ];
    Built { s, sun, caustic }
}
/// 花と草。咲き具合を6段に丸めて形を共有する
fn flowers(s: &mut Scene) {
    use std::collections::HashMap;
    let mut mats: HashMap<flora::Kind, [MatId; 3]> = HashMap::new();
    let mut geo: HashMap<(flora::Kind, u8, u64), GeomId> = HashMap::new();
    for p in flora::plant() {
        let m = *mats.entry(p.kind).or_insert_with(|| looks::flower(s, p.kind));
        let q = (p.open * 5.0).round() as u8;
        let g = *geo.entry((p.kind, q, p.seed)).or_insert_with(|| s.geom(Geom::mesh(flora::make(p.kind, q as f32 / 5.0, p.seed + 1))));
        s.add("花", g, p.x, &m);
    }
}
/// プリンセスを世界座標へ焼き込んで置く
fn princess(s: &mut Scene, d: Detail, ice: MedId) {
    let w = princess_xf();
    let b = princess::build(3, true);
    let draft = d.0 > 1.4;
    let dr = dress::cached(&b, if draft { 2.0 } else { 1.0 });
    let hair = hair::cached(&b, if draft { 0.35 } else { 1.0 });
    let skin = face::skin_mat(s, b.marks.clone());
    s.add_mesh("肌", dr.skin.transformed(&w), &[skin]);
    let m = looks::bodice(s);
    s.add_mesh("身頃", dr.bodice.transformed(&w), &[m]);
    let m = looks::skirt(s);
    s.add_mesh("スカート", dr.skirt.transformed(&w), &[m]);
    let m = looks::tulle(s);
    s.add_mesh("チュール", dr.tulle.transformed(&w), &[m]);
    let m = looks::organza(s);
    for sl in dr.sleeves {
        s.add_mesh("袖", sl.transformed(&w), &[m]);
    }
    let gold = looks::gold(s);
    s.add_mesh("金の縁", dr.trim.transformed(&w), &[gold]);
    let m = looks::sash(s);
    s.add_mesh("帯", dr.sash.transformed(&w), &[m]);
    // 眼: ユニコーンの目を見る
    let r = b.marks.eyes[0].r;
    let em = face::eye_mats(s, r);
    let g = s.geom(Geom::mesh(face::eyeball(r)));
    let hx = w.mul(&b.head);
    let gaze = hx.inverse().p(unicorn_xf().mul(&head_xf()).p(v3(0.16, 0.0, 0.05)));
    let cm = face::caruncle_mat(s);
    for e in &b.marks.eyes {
        s.add_mesh("涙丘", face::caruncle(e).transformed(&hx), &[cm]);
        // 目だけで横を見る角度は15°ほどに留める（残りは頭が向く）。振りすぎると角膜が目頭に食い込む
        let dir = V3::Z.lerp((gaze - e.c).norm(), 0.86).norm();
        eprintln!("    視線 左右 {:.0}° 上下 {:.0}°", dir.x.atan2(dir.z).to_degrees(), dir.y.asin().to_degrees());
        let m = M3::rot_between(V3::Z, dir);
        s.add("眼", g, hx.mul(&Xf::new(m, e.c)), &em);
    }
    let m = face::lash_mat(s);
    let mut lash = b.lash.clone();
    lash.transform(&w);
    let g = s.geom(Geom::curves(lash));
    s.add("まつ毛", g, Xf::ID, &[m]);
    let mut hair = hair;
    hair.transform(&w);
    let m = looks::hair_mat(s);
    let g = s.geom(Geom::curves(hair));
    s.add("髪", g, Xf::ID, &[m]);
    let pm = looks::flower(s, flora::Kind::Primula);
    let gs: Vec<GeomId> = (0..5).map(|k| s.geom(Geom::mesh(flora::blossom(k)))).collect();
    for (k, x) in jewels::posies(&b) {
        s.add("髪の花", gs[k as usize], w.mul(&x), &pm);
    }
    let j = jewels::build(&b);
    s.add_mesh("飾りの金", j.metal.transformed(&w), &[gold]);
    let m = looks::pearl(s);
    s.add_mesh("真珠", j.pearl.transformed(&w), &[m]);
    let m = ice::crystal(s, ice, 0.05, 0.0);
    s.add_mesh("ティアラの氷", j.crystal.transformed(&w), &[m]);
}
/// 氷塊の灯籠（内側がくり抜かれた殻）
struct TriMeshLantern;
impl TriMeshLantern {
    fn get() -> crate::mesh::TriMesh {
        cached("lantern", &[include_str!("stage.rs")], 0.0, || {
            let f = |p: V3| {
                let a = crate::sdf::boxr(p - v3(0., 0.15, 0.), v3(0.115, 0.15, 0.115), 0.02) + 0.006 * fbm(p * 11.0, 3);
                let r = v2(p.x, p.z).len();
                let b = (r - 0.072 - 0.02 * p.y).max(0.05 - p.y);
                crate::sdf::smax(a, -b, 0.008)
            };
            crate::sdf::mesh(&f, Aabb { lo: v3(-0.15, -0.02, -0.15), hi: v3(0.15, 0.33, 0.15) }, 0.006, 1.3)
        })
    }
}
pub fn prepare(b: &mut Built, a: &Args) {
    let t = Instant::now();
    b.s.commit();
    eprintln!("{}  灯り {}", b.s.stats(), b.s.lights.len());
    let bb = Aabb { lo: v3(-WALL_X - 0.4, -0.1, END_Z - 0.4), hi: v3(WALL_X + 0.4, 9.0, 7.6) };
    b.s.grid = Some(LightGrid::build(&b.s, bb, a.num("gridcell", 0.55), 10));
    eprintln!("灯りの格子 {:.1}s", t.elapsed().as_secs_f32());
    if !a.has("nophoton") {
        let t = Instant::now();
        let n = (a.num("photons", 1.5f32) * 1e6) as usize;
        let pm = PhotonMap::shoot(&b.s, b.sun, &b.caustic, n, a.num("pradius", 0.012));
        eprintln!("光子 {:.2}M  {:.1}s", pm.len() as f32 / 1e6, t.elapsed().as_secs_f32());
        b.s.photons = Some(pm);
    }
}
/// 蓄積ファイルから現像だけやり直す（色の追い込み用）
pub fn redevelop(a: &Args) {
    let name = a.get("shot").unwrap_or("hall");
    let sh = shots().into_iter().find(|s| s.name == name).expect("--shot");
    let f = Film::load(a.get("raw").expect("--raw")).expect("蓄積が読めない");
    finish(&f, &sh, a);
}
/// 雑音除去→現像→書き出し
fn finish(f: &Film, sh: &Shot, a: &Args) {
    let t = Instant::now();
    let img = if a.has("raw-look") { f.mean() } else { f.denoise(a.num("dn", 1.0), a.has("fast")) };
    let d = &sh.grade;
    let g = Grade { ev: d.ev + a.num("ev", 0.0), contrast: a.num("contrast", d.contrast), sat: a.num("sat", d.sat), tint: a.num("tint", d.tint), bloom: a.num("bloom", d.bloom), ..*d };
    let px = develop(&img, &f.haze(), f.w, f.h, &g);
    let out = a.get("out").map_or(format!("out/{}.png", sh.name), |s| s.to_string());
    write_png(&out, f.w, f.h, &px).unwrap();
    eprintln!("{out} 現像 {:.1}s", t.elapsed().as_secs_f32());
}
pub fn run(a: &Args) {
    let name = a.get("shot").unwrap_or("hall");
    let all = shots();
    let sh = all.iter().find(|s| s.name == name).unwrap_or_else(|| panic!("--shot は {:?}", all.iter().map(|s| s.name).collect::<Vec<_>>()));
    let scale: f32 = a.num("scale", 1.0);
    let (w, h) = ((sh.w as f32 * scale) as usize, (sh.h as f32 * scale) as usize);
    let mut b = build(Detail(a.num("detail", 1.0)), a);
    prepare(&mut b, a);
    let mut c = sh.cam;
    if let Some(v) = a.get("fov") {
        c.fov = v.parse().unwrap();
    }
    // 一時的な拡大確認: --zoom x,y,倍率（画面比 0..1）
    // --crop x0,y0,x1,y1（画面比）: 本番と同じ画素の一部だけを描く
    let mut rig = c.rig(w, h);
    let (mut w, mut h) = (w, h);
    if let Some(v) = a.get("crop") {
        let q: Vec<f32> = v.split(',').map(|x| x.parse().expect("--crop")).collect();
        let (x0, y0) = ((q[0] * w as f32) as usize, (q[1] * h as f32) as usize);
        rig.origin = v2(x0 as f32, y0 as f32);
        (w, h) = ((q[2] * w as f32) as usize - x0, (q[3] * h as f32) as usize - y0);
    }
    // --pick x,y（画面比）: その画素の先にある面を手前から順に書き出す（屈折は無視してまっすぐ）
    if let Some(v) = a.get("pick") {
        for v in v.split(';') {
            let q: Vec<f32> = v.split(',').map(|x| x.parse().expect("--pick")).collect();
            assert!(q.len() == 2 && q.iter().all(|x| (0.0..=1.0).contains(x)), "--pick は画面比（0〜1）で x,y: {v}");
            println!("== {v}");
            let mut r = rig.ray(q[0] * w as f32, q[1] * h as f32, v2(0.5, 0.5));
            for _ in 0..8 {
                let k = b.s.trace(&r, true);
                if !k.ok() {
                    break;
                }
                let hit = b.s.resolve(&r, &k, 1.0);
                println!("{:>9.2}mm {} prim {} {} 局所 {:?}", k.t * 1000.0, b.s.names[k.inst as usize], k.prim, if hit.ng.dot(r.d) < 0.0 { "表" } else { "裏" }, hit.rest);
                r = Ray::new(r.at(k.t + 2e-5), r.d);
            }
        }
        return;
    }
    let raw = a.get("raw").map(|s| s.to_string());
    // 蓄積の再開は「同じ実行ファイル・同じ条件」のときだけ。違う絵どうしが混ざらない
    let key = {
        let exe = std::fs::read(std::env::current_exe().unwrap()).unwrap();
        let mut k = 0xcbf2_9ce4_8422_2325u64;
        for c in exe.chunks(8) {
            let mut b = [0u8; 8];
            b[..c.len()].copy_from_slice(c);
            k = (k ^ u64::from_le_bytes(b)).wrapping_mul(0x0000_0100_0000_01b3).rotate_left(23);
        }
        fnv(&[name], &format!("{k:x} {w} {h} {} {:?}", a.num("detail", 1.0f32), a.get("crop")))
    };
    let mut f = match raw.as_ref().filter(|p| std::path::Path::new(p).exists()).map(|p| Film::load(p)) {
        Some(Ok(f)) if f.key == key => f,
        Some(_) => {
            eprintln!("蓄積は別の条件で描かれたもの。最初から描く");
            Film::new(w, h, key)
        }
        None => Film::new(w, h, key),
    };
    let tr = Tracer { s: &b.s, o: Opts { max_depth: a.num("depth", 12), clamp: a.num("clamp", 12.0), sss: !a.has("nosss"), haze: !a.has("nohaze") } };
    let t = Instant::now();
    render(&mut f, &tr, &rig, a.num("spp", 16), a.num("limit", 1e9), raw.as_deref());
    eprintln!("描画 {:.1}s", t.elapsed().as_secs_f32());
    finish(&f, sh, a);
}
