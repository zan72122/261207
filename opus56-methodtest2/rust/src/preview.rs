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
/// `--yaws 0,45,120` で何方向かを横に並べて1枚にする
pub fn shoot(s: &mut Scene, a: &Args, c: V3, r: f32, out: &str) {
    s.commit();
    eprintln!("{}", s.stats());
    let (w, h) = (a.num("w", 700usize), a.num("h", 875usize));
    let yaws: Vec<f32> = match a.get("yaws") {
        Some(l) => l.split(',').map(|x| x.parse().expect("--yaws")).collect(),
        None => vec![a.num("yaw", 0.0f32)],
    };
    let pitch = a.num("pitch", 0.0f32).to_radians();
    let fov: f32 = a.num("fov", 14.0);
    let dist = r / (fov.to_radians() * 0.5).tan();
    let tr = Tracer { s, o: Opts { max_depth: a.num("depth", 10), clamp: 10.0, sss: !a.has("nosss"), haze: false } };
    let t = Instant::now();
    let n = yaws.len();
    let mut sheet = vec![[0u8; 3]; w * n * h];
    for (k, yaw) in yaws.iter().enumerate() {
        let yaw = yaw.to_radians();
        let d = v3(yaw.sin() * pitch.cos(), pitch.sin(), yaw.cos() * pitch.cos());
        let cam = Camera { pos: c + d * dist, look: c, fov, focus: dist, lens: 0.0, roll: 0.0 };
        let rig = cam.rig(w, h);
        let mut f = Film::new(w, h, 0);
        render(&mut f, &tr, &rig, a.num("spp", 16), 1e9, None);
        let img = if a.has("raw") { f.mean() } else { f.denoise(1.0, true) };
        let g = Grade { ev: a.num("ev", 0.0), vignette: 0.0, tint: 0.1, bloom: 0.02, ..Default::default() };
        let px = develop(&img, &f.haze(), w, h, &g);
        for (row, src) in px.chunks_exact(w).enumerate() {
            let o = row * w * n + k * w;
            sheet[o..o + w].copy_from_slice(src);
        }
    }
    write_png(out, w * n, h, &sheet).unwrap();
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
            let b = model::princess::build(3, false);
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
        // 姿勢の確認（彫刻の頭つき）
        "body" => {
            let b = model::princess::build(a.num("level", 2), true);
            eprintln!("体 {:?}", b.mesh.bounds());
            for n in ["upperarm01.L", "lowerarm01.L", "wrist.L", "head", "upperarm01.R", "wrist.R", "neck01", "spine03", "upperleg01.L"] {
                eprintln!("  {n} {:?}", b.pose.head(n));
            }
            let k = clay(&mut s);
            let sk = if a.has("skin") { model::face::skin_mat(&mut s, b.marks.clone()) } else { k };
            let t = Instant::now();
            let d = model::dress::cached(&b, a.num("dq", 2.0));
            eprintln!("衣装 {:.1}s", t.elapsed().as_secs_f32());
            let dye = |s: &mut Scene, c: Oklch| s.opaque(move |h| { let mut m = Principled::matte(c.albedo(), h.ns); m.rough = 0.5; m });
            let (c1, c2, c3) = (dye(&mut s, oklch(0.62, 0.13, 5.0)), dye(&mut s, oklch(0.80, 0.07, 10.0)), dye(&mut s, oklch(0.80, 0.09, 85.0)));
            s.add_mesh("skin", d.skin, &[sk]);
            s.add_mesh("bodice", d.bodice, &[c1]);
            if !a.has("tulle") { s.add_mesh("skirt", d.skirt, &[c2]); } else { s.add_mesh("tulle", d.tulle, &[c2]); }
            for m in d.sleeves { s.add_mesh("sleeve", m, &[c2]); }
            s.add_mesh("trim", d.trim, &[c3]);
            s.add_mesh("sash", d.sash, &[c1]);
            if !a.has("nohair") {
                let t = Instant::now();
                let hd = model::hair::cached(&b, a.num("hq", 0.3));
                eprintln!("髪 {:.1}s {} 本 {:.1}M 点", t.elapsed().as_secs_f32(), hd.strands(), hd.cp.len() as f32 / 1e6);
                let hm = model::looks::hair_mat(&mut s);
                let g = s.geom(Geom::curves(hd));
                s.add("hair", g, Xf::ID, &[hm]);
            }
            let em = model::face::eye_mats(&mut s, b.marks.eyes[0].r);
            let g = s.geom(Geom::mesh(model::face::eyeball(b.marks.eyes[0].r)));
            for e in &b.marks.eyes {
                s.add("eye", g, b.head.mul(&Xf::translate(e.c)), &em);
            }
            let lm = model::face::lash_mat(&mut s);
            let g = s.geom(Geom::curves(b.lash));
            s.add("lash", g, Xf::ID, &[lm]);
            let u = crate::cache::cached("unicorn", &[include_str!("model/unicorn.rs")], 0.0105, || model::unicorn::build(0.0105));
            let ux = model::layout::princess_xf().inverse().mul(&model::layout::unicorn_xf());
            let g = s.geom(Geom::mesh(u));
            if !a.has("nouni") { s.add("unicorn", g, ux, &[k]); }
            let c = v3(a.num("cx", 0.1), a.num("cy", 1.1), a.num("cz", 0.1));
            studio(&mut s, c, 0.9);
            shoot(&mut s, a, c, a.num("r", 0.75), &out);
        }
        // 花の見本帳: 段は種類、列は咲き具合
        "flora" => {
            use model::flora::Kind::*;
            for (j, k) in [Snowdrop, Crocus, Anemone, Primula, Tuft, Moss].into_iter().enumerate() {
                let m = model::looks::flower(&mut s, k);
                for i in 0..5 {
                    let g = s.geom(Geom::mesh(model::flora::make(k, i as f32 / 4.0, i + 1)));
                    s.add("f", g, Xf::translate(v3(i as f32 * 0.09 - 0.18, 0.0, 0.25 - j as f32 * 0.10)), &m);
                }
            }
            let k = clay(&mut s);
            s.add_mesh("g", TriMesh::grid(2, 2, |u, v| v3((u - 0.5) * 2.0, 0.0, (v - 0.5) * 2.0)), &[k]);
            let c = v3(0.0, 0.04, 0.0);
            studio(&mut s, c, 0.4);
            shoot(&mut s, a, c, a.num("r", 0.24), &out);
        }
        // 造形だけを見る粘土表示
        "unicorn" | "unihead" | "swan" | "pedestal" | "column" | "rib" | "tracery" | "plinth" | "chandelier" => {
            let cell: f32 = a.num("cell", 0.008);
            let t = Instant::now();
            let m = match part.as_str() {
                "unicorn" => model::unicorn::build(cell),
                "unihead" => model::unicorn::build_in(cell, Aabb { lo: v3(-1.30, 0.62, -0.32), hi: v3(-0.05, 1.78, 0.42) }),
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
