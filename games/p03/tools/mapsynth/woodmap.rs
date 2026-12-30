// MapSynth の solid（材の中身まで続く木）を、部材用の平らなタイルに焼く。
// 使い方: cargo run --release --example woodmap -- OUT NAME MATTER SIZE ROWS LEN_M WEAR SEED r g b
use mapsynth::solid::{At, Face, Matter, look};
fn enc(c: f32) -> u8 { let c = c.clamp(0.0, 1.0); ((if c <= 0.0031308 { 12.92 * c } else { 1.055 * c.powf(1.0 / 2.4) - 0.055 }) * 255.0 + 0.5) as u8 }
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let f = |i: usize| a[i].parse::<f32>().unwrap();
    let m = *Matter::ALL.iter().find(|m| m.name() == a[3]).expect("matter");
    let n: usize = a[4].parse().unwrap();
    let rows: usize = a[5].parse().unwrap();
    let (len, wear, seed) = (f(6), f(7), f(8) as u32);
    let tint = [f(9), f(10), f(11)];
    let rh = len * 0.5 / rows as f32;
    let (mut d, mut nr, mut ro, mut hi) = (vec![0u8; n * n * 3], vec![0u8; n * n * 3], vec![0u8; n * n], vec![0u8; n * n]);
    for y in 0..n {
        let v = y as f32 / n as f32 * rows as f32;
        let r = v as usize;
        let fy = v.fract() - 0.5;
        for x in 0..n {
            // 端が合うよう、長さ方向は折り返す
            let u = x as f32 / n as f32;
            let t = (u * 2.0 - 1.0).abs() - 0.5;
            let p = [t * len, fy * rh, 0.02 + 0.004 * r as f32];
            let l = look(m, &At { p, n: [0.0, 0.0, 1.0], half: [len * 0.6, rh * 0.5, 0.05], seed: seed + r as u32 * 77, px: len / n as f32, face: Face::Finished, wear, ..At::default() });
            let e = ((0.5 - fy.abs()) * rh / 0.004).min(1.0);
            let k = 0.45 + 0.55 * e;
            let i = y * n + x;
            for c in 0..3 { d[i * 3 + c] = enc(l.albedo[c] * tint[c] * k); }
            let mut nn = l.normal; if u < 0.5 { nn[0] = -nn[0]; }
            nn[1] += (1.0 - e) * fy.signum() * 0.7;
            let q = (nn[0] * nn[0] + nn[1] * nn[1] + nn[2] * nn[2]).sqrt();
            nr[i * 3] = ((nn[0] / q * 0.5 + 0.5) * 255.0) as u8;
            nr[i * 3 + 1] = ((-nn[1] / q * 0.5 + 0.5) * 255.0) as u8;
            nr[i * 3 + 2] = ((nn[2] / q * 0.5 + 0.5) * 255.0) as u8;
            ro[i] = (l.rough.clamp(0.0, 1.0) * 255.0) as u8;
            hi[i] = ((0.5 + l.height * 200.0).clamp(0.0, 1.0) * 200.0 * e + 20.0) as u8;
        }
    }
    let s = n as u32; let nm = |k: &str| format!("{}/{}_{k}_1k.png", a[1], a[2]);
    image::RgbImage::from_raw(s, s, d).unwrap().save(nm("diff")).unwrap();
    image::RgbImage::from_raw(s, s, nr).unwrap().save(nm("nor_gl")).unwrap();
    image::GrayImage::from_raw(s, s, ro).unwrap().save(nm("rough")).unwrap();
    image::GrayImage::from_raw(s, s, hi).unwrap().save(nm("disp")).unwrap();
}
