//! ビューワー用の書き出し。元の場面をそのまま組み立て、形を吐き出し(export-dump)、
//! 指定の点の見え方を元の経路追跡で焼く(export-bake)。
use crate::Args;
use crate::math::*;
use crate::render::path::*;
use crate::rng::*;
use rayon::prelude::*;
use crate::render::scene::*;
use crate::stage;
use std::io::Write;

fn w32(o: &mut impl Write, v: u32) {
    o.write_all(&v.to_le_bytes()).unwrap();
}
fn wf(o: &mut impl Write, v: &[f32]) {
    for x in v {
        o.write_all(&x.to_le_bytes()).unwrap();
    }
}

pub fn dump(a: &Args) {
    let b = stage::build(stage::Detail(a.num("detail", 1.0)), a);
    let s = &b.s;
    let mut o = std::io::BufWriter::new(std::fs::File::create(a.get("out").expect("--out")).unwrap());
    w32(&mut o, s.geoms.len() as u32);
    for g in &s.geoms {
        match g {
            Geom::Tri { m, .. } => {
                w32(&mut o, 0);
                w32(&mut o, m.v.len() as u32);
                w32(&mut o, m.tri.len() as u32);
                for i in 0..m.v.len() {
                    wf(&mut o, &m.v[i].arr());
                    wf(&mut o, &m.n[i].arr());
                }
                for t in &m.tri {
                    for i in t {
                        w32(&mut o, *i);
                    }
                }
            }
            Geom::Hair { c, .. } => {
                w32(&mut o, 1);
                w32(&mut o, c.cp.len() as u32);
                w32(&mut o, c.strands() as u32);
                for p in &c.cp {
                    wf(&mut o, p);
                }
                for i in &c.start {
                    w32(&mut o, *i);
                }
            }
        }
    }
    w32(&mut o, s.insts.len() as u32);
    for (k, i) in s.insts.iter().enumerate() {
        let name = s.names[k].as_bytes();
        w32(&mut o, name.len() as u32);
        o.write_all(name).unwrap();
        w32(&mut o, i.geom.0);
        let x = &i.to_world;
        for c in x.m.c {
            wf(&mut o, &c.arr());
        }
        wf(&mut o, &x.t.arr());
    }
    eprintln!("{} 形状, {} 配置", s.geoms.len(), s.insts.len());
}

/// --in: u32 個数、各点 f32×8 (位置3, 視る向き3[面→目], 面から離す距離, 標本数)
/// --out: 各点 f32×6 (放射輝度3, 反射率3)
pub fn bake(a: &Args) {
    let mut b = stage::build(stage::Detail(a.num("detail", 1.0)), a);
    stage::prepare(&mut b, a);
    let raw = std::fs::read(a.get("in").expect("--in")).unwrap();
    let f: Vec<f32> = raw[4..].chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect();
    let tr = Tracer { s: &b.s, o: Opts { max_depth: 12, clamp: 12.0, sss: true, haze: false } };
    let done = std::sync::atomic::AtomicUsize::new(0);
    let n = f.len() / 8;
    let t0 = std::time::Instant::now();
    let out: Vec<[f32; 6]> = f
        .par_chunks(8)
        .enumerate()
        .with_max_len(64)
        .map(|(i, q)| {
            let p = v3(q[0], q[1], q[2]);
            let v = v3(q[3], q[4], q[5]);
            // 頂点をぴったり狙うと面の継ぎ目をすり抜けて裏側を拾う(顔の黒い点になる)。標本ごとに狙いを少しずらす
            let fr = Frame::from_n(v);
            let spp = q[7] as u32;
            let mut c = [0.0f32; 6];
            for k in 0..spp {
                let mut s = Sampler::new((i % 4096) as u32, (i / 4096) as u32, k, 7);
                let a = k as f32 * 2.399963 + i as f32;
                let r = q[6] * 0.35 * ((k as f32 + 0.5) / spp as f32).sqrt();
                let ray = Ray::new(p + fr.u * (r * a.cos()) + fr.v * (r * a.sin()) + v * q[6], -v);
                let o = tr.li(ray, 0.0004, &mut s);
                for (j, x) in [o.c.r, o.c.g, o.c.b, o.albedo.r, o.albedo.g, o.albedo.b].into_iter().enumerate() {
                    c[j] += x / spp as f32;
                }
            }
            let d = done.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
            if d % 100_000 == 0 {
                eprintln!("焼き込み {d}/{n}  {:.0}s", t0.elapsed().as_secs_f32());
            }
            c
        })
        .collect();
    let mut o = std::io::BufWriter::new(std::fs::File::create(a.get("out").expect("--out")).unwrap());
    for c in out {
        wf(&mut o, &c);
    }
}
