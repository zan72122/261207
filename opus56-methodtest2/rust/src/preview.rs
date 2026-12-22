//! 部品ごとの確認用。中立な三点照明で回転台のように見る。
use crate::Args;
use crate::color::*;
use crate::math::*;
use crate::mesh::*;
use crate::model;
use crate::render::{bsdf::*, camera::*, film::*, path::*, scene::*};
use std::time::Instant;

pub fn studio(s: &mut Scene, c: V3, r: f32) {
    let q = |p: V3, w: f32, e: Radiance| {
        let n = (c - p).norm();
        let f = Frame::from_nt(n, V3::X);
        // 法線 = eu×ev が n になる向き
        Light::quad(p, f.u * w, f.v * w, e)
    };
    s.light(q(c + v3(-1.6, 1.5, 2.2) * r, 1.8 * r, oklch(0.95, 0.03, 75.0).light(5.0)));
    s.light(q(c + v3(2.6, 0.5, 1.6) * r, 2.2 * r, oklch(0.9, 0.03, 260.0).light(0.9)));
    s.light(q(c + v3(1.4, 1.8, -2.4) * r, 1.4 * r, oklch(0.95, 0.03, 240.0).light(6.0)));
    s.back = Some(Box::new(|d| oklch(0.62, 0.02, 265.0).light(0.16 + 0.08 * d.y)));
}
pub fn clay(s: &mut Scene) -> MatId {
    s.opaque(|h| {
        let mut m = Principled::matte(oklch(0.78, 0.025, 50.0).albedo(), h.ns);
        m.rough = 0.45;
        m
    })
}
pub fn shoot(s: &mut Scene, a: &Args, c: V3, r: f32, out: &str) {
    s.commit();
    eprintln!("{}", s.stats());
    let (w, h) = (a.num("w", 700usize), a.num("h", 875usize));
    let (yaw, pitch) = (a.num("yaw", 0.0f32).to_radians(), a.num("pitch", 0.0f32).to_radians());
    let d = v3(yaw.sin() * pitch.cos(), pitch.sin(), yaw.cos() * pitch.cos());
    let fov: f32 = a.num("fov", 14.0);
    let dist = r / (fov.to_radians() * 0.5).tan();
    let cam = Camera { pos: c + d * dist, look: c, fov, focus: dist, lens: 0.0, roll: 0.0 };
    let rig = cam.rig(w, h);
    let mut f = Film::new(w, h, 0);
    let tr = Tracer { s, o: Opts { max_depth: a.num("depth", 10), clamp: 10.0, sss: !a.has("nosss"), haze: false } };
    let t = Instant::now();
    render(&mut f, &tr, &rig, a.num("spp", 16), 1e9, None);
    let img = if a.has("raw") { f.mean() } else { f.denoise(1.0, true) };
    let g = Grade { ev: a.num("ev", 0.0), vignette: 0.0, tint: 0.1, bloom: 0.02, ..Default::default() };
    let px = develop(&img, &f.haze(), w, h, &g);
    write_png(out, w, h, &px).unwrap();
    eprintln!("{out}  {:.1}s", t.elapsed().as_secs_f32());
}
pub fn run(a: &Args) {
    let part = a.get("part").unwrap_or("head").to_string();
    let out = a.get("out").map_or(format!("out/{part}.png"), |s| s.to_string());
    let mut s = Scene::default();
    match part.as_str() {
        "base" => {
            let mut hm = model::base::Human::load();
            hm.morph("macrodetails/caucasian-female-young", 1.0);
            hm.morph("macrodetails/universal-female-young-averagemuscle-averageweight", 1.0);
            let q = hm.body().subdivide().subdivide();
            let m: TriMesh = q.tris();
            let e = hm.center_of("joint-l-eye");
            eprintln!("眼中心 {e:?}  体 {:?}", m.bounds());
            let k = clay(&mut s);
            s.add_mesh("body", m, &[k]);
            let c = v3(0.0, e.y - 0.02, e.z - 0.05);
            studio(&mut s, c, 0.5);
            shoot(&mut s, a, c, a.num("r", 0.15), &out);
        }
        "eye" => {
            let m = model::face::eyeball(0.0129);
            for k in 0..5u8 {
                let mut b = Aabb::EMPTY;
                let mut nz = 0.0;
                for (t, mt) in m.tri.iter().zip(&m.tmat) {
                    if *mt == k {
                        t.iter().for_each(|i| b.add(m.v[*i as usize]));
                        nz += m.n[t[0] as usize].z;
                    }
                }
                eprintln!("{k} {:?} {:?} nz={nz}", b.lo * 1000.0, b.hi * 1000.0);
            }
            let em = model::face::eye_mats(&mut s, 0.0129);
            s.add_mesh("eye", m, &em);
            studio(&mut s, V3::ZERO, 0.3);
            shoot(&mut s, a, V3::ZERO, a.num("r", 0.014), &out);
        }
        "head" => {
            let b = model::princess::build(3, |_| {});
            let e = b.marks.eyes[0].c;
            let skin = model::face::skin_mat(&mut s, b.marks.clone());
            s.add_mesh("body", b.mesh, &[skin]);
            let em = model::face::eye_mats(&mut s, b.marks.eyes[0].r);
            let g = s.geom(Geom::mesh(model::face::eyeball(b.marks.eyes[0].r)));
            let look = v3(a.num("gx", 0.0f32), a.num("gy", 0.0f32), 1.0);
            for e in &b.marks.eyes {
                let x = Xf::new(M3::rot_between(V3::Z, look), e.c);
                s.add("eye", g, b.head.mul(&x), &em);
            }
            let lm = model::face::lash_mat(&mut s);
            let g = s.geom(Geom::curves(b.lash));
            s.add("lash", g, Xf::ID, &[lm]);
            let zoom = a.get("at").unwrap_or("face");
            let (c, r) = match zoom {
                "eye" => (e + v3(0.002, 0.004, 0.0), 0.024),
                "mouth" => (b.marks.mouth, 0.035),
                _ => (v3(0.0, e.y - 0.022, e.z - 0.04), 0.135),
            };
            studio(&mut s, v3(0.0, e.y - 0.02, e.z - 0.04), 0.5);
            shoot(&mut s, a, c, a.num("r", r), &out);
        }
        // 造形だけを見る粘土表示
        "unicorn" | "swan" | "pedestal" | "column" | "rib" | "tracery" | "plinth" | "chandelier" => {
            let cell: f32 = a.num("cell", 0.008);
            let t = Instant::now();
            let m = match part.as_str() {
                "unicorn" => model::unicorn::build(cell),
                "swan" => model::props::swan(cell),
                "pedestal" => model::props::pedestal(cell),
                "column" => model::hall::column(cell),
                "rib" => model::hall::rib(cell),
                "tracery" => model::hall::tracery(cell),
                "plinth" => model::props::plinth(cell),
                _ => {
                    let c = model::props::chandelier();
                    let mut m = c.ice;
                    m.append(&c.candle);
                    for (k, x) in &c.gem_x {
                        m.append(&c.gems[*k].clone().transformed(x));
                    }
                    m
                }
            };
            let b = m.bounds();
            eprintln!("{part}: {:.1}s 三角形 {} {:?}", t.elapsed().as_secs_f32(), m.tri.len(), b);
            let k = clay(&mut s);
            s.add_mesh("part", m, &[k]);
            let mid = (b.lo + b.hi) * 0.5;
            let c = v3(a.num("cx", mid.x), a.num("cy", mid.y), a.num("cz", mid.z));
            let r = a.num("r", (b.hi - b.lo).len() * 0.45);
            studio(&mut s, c, r);
            shoot(&mut s, a, c, r, &out);
        }
        p => panic!("部品 {p} は未定義"),
    }
}
