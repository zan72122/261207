use implicit::{bake, mt, pack, part::*, preview, scene, vec::*};
fn main() {
    let a: Vec<String> = std::env::args().collect(); let get = |k: &str| a.iter().position(|x| x == k).map(|i| a[i + 1].clone()); let v = |s: String| { let q: Vec<f32> = s.split(',').map(|x| x.parse().unwrap()).collect(); v3(q[0], q[1], q[2]) };
    let q: f32 = get("--q").map_or(1., |x| x.parse().unwrap()); let eq: f32 = get("--e").map_or(1.4, |x| x.parse().unwrap()); let sel = get("--only"); let t0 = mt::now();
    let parts: Vec<Part> = scene::all().into_iter().filter(|p| sel.as_ref().map_or(true, |s| s.split(',').any(|g| g == p.group || p.name.starts_with(g)))).collect();
    let re = get("--re"); let bld = a[1] == "build"; std::fs::create_dir_all("../out/cache").ok();
    let seq = a.iter().any(|x| x == "--seq"); let one = |p: &Part| -> Baked { let cp = format!("../out/cache/{}.bin", p.name); if let Some(r) = &re { if !r.split(',').any(|g| g == p.group || p.name.starts_with(g)) { if let Some(b) = pack::load(p, &cp) { return b } } } let b = bake_part(p, q, eq); if bld { pack::store(&b, &cp) } let (e, nm) = if a.iter().any(|x| x == "--topo") { mt::topo(&b.m) } else { (0, 0) }; let s = b.st; eprintln!("{:18} h={:.3} blk {:6} ev {:5.2}M raw {:7} fin {:6} v {:6} | find {:.2} eval {:.2} tet {:.2} ref {:.2} sim {:.2} {}", b.name, p.h / q, s.blocks, s.evals as f64 / 1e6, s.tris, s.tris_final, s.verts_final, s.t_find, s.t_eval, s.t_tet, s.t_refine, s.t_simpl, if e + nm > 0 { format!("open {e} nm {nm}") } else { String::new() }); b };
    // 部品ごとに並列で抽出する（時間を測るときは --seq で1つずつ）
    use rayon::prelude::*; let baked: Vec<Baked> = if seq { parts.iter().map(one).collect() } else { parts.par_iter().with_max_len(1).map(one).collect() };
    match a[1].as_str() {
        "preview" => { let w: usize = get("--w").map_or(700, |x| x.parse().unwrap()); let hh: usize = get("--hgt").map_or(w, |x| x.parse().unwrap()); let spp = get("--spp").map_or(12, |x| x.parse().unwrap()); let fov = get("--fov").map_or(20., |x| x.parse().unwrap()); let sun = get("--sun").map_or(v3(-0.72, 0.5, 0.75), v);
            let at = get("--at").map_or(v3(0., 0., 0.), v); let eyes: Vec<V3> = get("--eye").unwrap_or("0,0,80".into()).split('/').map(|s| v(s.to_string())).collect(); let n = eyes.len(); let mut img = vec![sp(0.); w * n * hh];
            for (k, e) in eyes.iter().enumerate() { let im = preview::render(&baked, &preview::Cam { eye: *e, at, fov, w, h: hh }, spp, sun, oklch(0.93, 0.07, 68.) * 2.1); for y in 0..hh { for x in 0..w { img[y * w * n + k * w + x] = im[y * w + x] } } }
            preview::save(&a[2], &img, w * n, hh, 0.62) }
        "build" => { let rays = get("--rays").map_or(96, |x| x.parse().unwrap()); let t = mt::now(); let l = bake::light(&baked, rays); eprintln!("light {:.1}s", mt::now() - t); pack::pack(&baked, &l, &get("--out").unwrap_or("../out".into())); }
        _ => {}
    }
    eprintln!("total {:.1}s", mt::now() - t0);
}
