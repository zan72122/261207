//! MapSynth の「塊の素材」「絨毯」「天井画」から、このゲームで使うタイルを書き出す。
use image::{Rgb, RgbImage};
use mapsynth::carpet::{Design, weave};
use mapsynth::material::to_srgb;
use mapsynth::mural::{Style, Web, grow};
use mapsynth::solid::{At, Face, Matter, look};

const N: usize = 1024;
fn b(v: f32) -> u8 { (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8 }
fn hash(k: u32) -> f32 { let mut h = k.wrapping_mul(0x9E3779B1); h ^= h >> 15; h = h.wrapping_mul(0x85EBCA77); h ^= h >> 13; (h & 0xffffff) as f32 / 16777215.0 }

/// 板を並べたタイル。wide=タイル一辺(m)、rows=板の枚数、len=板の長さ(タイル一辺を割り切る)
fn planks(out: &str, m: Matter, wide: f32, rows: usize, per: usize, gap: f32, wear: f32, half_t: f32) {
    let px = wide / N as f32;
    let (mut c, mut n, mut r) = (RgbImage::new(N as u32, N as u32), RgbImage::new(N as u32, N as u32), RgbImage::new(N as u32, N as u32));
    let bw = wide / rows as f32;
    let bl = wide / per as f32;
    for y in 0..N { for x in 0..N {
        let (u, v) = ((x as f32 + 0.5) * px, (y as f32 + 0.5) * px);
        let row = (v / bw) as usize;
        let off = hash(row as u32 * 7 + 3) * bl;
        let k = ((u + off) / bl).floor();
        let id = (row * 31 + (k as usize % per)) as u32;
        let lx = (u + off) - (k + 0.5) * bl;
        let ly = v - (row as f32 + 0.5) * bw;
        let half = [bl * 0.5, bw * 0.5, half_t];
        let a = At { p: [lx, ly, half_t], n: [0.0, 0.0, 1.0], half, seed: 11 + id * 17, px, face: Face::Finished, wear, ..At::default() };
        let l = look(m, &a);
        // 板のすき間：縁を丸く落とす
        let dx = half[0] - lx.abs(); let dy = half[1] - ly.abs();
        let d = dx.min(dy);
        let e = ((gap - d) / gap).clamp(0.0, 1.0);
        let mut nn = l.normal;
        if e > 0.0 { let k = 0.9 * e; if dx < dy { nn[0] += k * lx.signum() } else { nn[1] += k * ly.signum() } }
        let q = (nn[0]*nn[0]+nn[1]*nn[1]+nn[2]*nn[2]).sqrt();
        let dark = 1.0 - 0.75 * e * e;
        let tone = 0.88 + 0.24 * hash(id + 99);
        c.put_pixel(x as u32, y as u32, Rgb(l.albedo.map(|v| b(to_srgb(v * dark * tone)))));
        n.put_pixel(x as u32, y as u32, Rgb([b(nn[0] / q * 0.5 + 0.5), b(-nn[1] / q * 0.5 + 0.5), b(nn[2] / q * 0.5 + 0.5)]));
        r.put_pixel(x as u32, y as u32, Rgb([b(l.rough); 3]));
    }}
    c.save(format!("{out}_diff.png")).unwrap(); n.save(format!("{out}_nor.png")).unwrap(); r.save(format!("{out}_rough.png")).unwrap();
}

fn relief(h: &[f32], w: usize, hgt: usize, x: usize, y: usize, step: f32, k: f32) -> [f32; 3] {
    let g = |x: usize, y: usize| h[y.min(hgt - 1) * w + x.min(w - 1)];
    let dx = (g(x + 1, y) - g(x.saturating_sub(1), y)) / (2.0 * step) * k;
    let dy = (g(x, y + 1) - g(x, y.saturating_sub(1))) / (2.0 * step) * k;
    let l = (dx * dx + dy * dy + 1.0).sqrt();
    [-dx / l, -dy / l, 1.0 / l]
}

fn main() {
    let out = std::env::args().nth(1).expect("matgen OUTDIR");
    planks(&format!("{out}/floor"), Matter::Floorboard, 2.4, 14, 1, 0.004, 0.55, 0.011);
    planks(&format!("{out}/oak"), Matter::Oak, 1.2, 6, 1, 0.003, 0.35, 0.02);
    // 絨毯（全面に一枚）
    {
        let size = 2.6f32; let c = weave(Design::Medallion, [size, size], 4);
        let full = size + 0.16; let step = full / N as f32; let p = c.page(step);
        let (mut a, mut n, mut r) = (RgbImage::from_pixel(N as u32, N as u32, Rgb([60, 50, 40])), RgbImage::from_pixel(N as u32, N as u32, Rgb([128, 128, 255])), RgbImage::from_pixel(N as u32, N as u32, Rgb([240; 3])));
        let h: Vec<f32> = p.dots.iter().map(|d| d.height).collect();
        for y in 0..N.min(p.size[1]) { for x in 0..N.min(p.size[0]) {
            let d = &p.dots[y * p.size[0] + x]; if d.cover <= 0.0 { continue }
            let q = relief(&h, p.size[0], p.size[1], x, y, step, 0.6);
            let yy = (N - 1 - y) as u32;
            a.put_pixel(x as u32, yy, Rgb(d.albedo.map(|c| b(to_srgb(c * 1.15)))));
            n.put_pixel(x as u32, yy, Rgb([b(q[0] * 0.5 + 0.5), b(q[1] * 0.5 + 0.5), b(q[2] * 0.5 + 0.5)]));
            r.put_pixel(x as u32, yy, Rgb([b(d.rough); 3]));
        }}
        println!("carpet page {}x{}", p.size[0], p.size[1]);
        a.save(format!("{out}/carpet_diff.png")).unwrap(); n.save(format!("{out}/carpet_nor.png")).unwrap(); r.save(format!("{out}/carpet_rough.png")).unwrap();
    }
    // 丸屋根の内側：半分の舟形を鏡に返して使う。タイル左半分=星空、右半分=唐草
    {
        let radius = 4.98f32; let gores = 12.0f32; let half = |t: f32| radius * t.cos() * std::f32::consts::PI / gores;
        let tall = radius * 1.38; // 頂の少し手前まで
        let (mut a, mut n, mut r) = (RgbImage::from_pixel(N as u32, N as u32, Rgb([44, 62, 120])), RgbImage::from_pixel(N as u32, N as u32, Rgb([128, 128, 255])), RgbImage::from_pixel(N as u32, N as u32, Rgb([210; 3])));
        for (col, style, seed) in [(0usize, Style::Night, 3u32), (1, Style::Gilded, 5)] {
            let mut edge = vec![[0.0, 0.0]];
            for k in 0..=40 { let t = k as f32 / 40.0; edge.push([half(t * tall / radius), tall * t]); }
            edge.push([0.0, tall]);
            let m = grow(&Web { edge, root: [0.10, 0.0], heart: [half(0.0), 0.0], seed, note: seed }, style);
            let step = tall / N as f32; // 縦いっぱい。横は half(0)=1.30m → 約 194px を 512px へ引き伸ばす
            let fine = step * 0.5; let p = m.paint(fine);
            let h: Vec<f32> = p.dots.iter().map(|d| d.height).collect();
            for y in 0..N { for x in 0..512 {
                let mx = (x as f32 + 0.5) / 512.0 * half(0.0); let my = (y as f32 + 0.5) * step;
                let ix = ((mx - p.from[0]) / fine) as isize; let iy = ((my - p.from[1]) / fine) as isize;
                if ix < 0 || iy < 0 || ix >= p.size[0] as isize || iy >= p.size[1] as isize { continue }
                let (ix, iy) = (ix as usize, iy as usize);
                let d = &p.dots[iy * p.size[0] + ix]; if d.cover <= 0.0 { continue }
                let q = relief(&h, p.size[0], p.size[1], ix, iy, fine, 0.5);
                let (xx, yy) = ((col * 512 + x) as u32, (N - 1 - y) as u32);
                a.put_pixel(xx, yy, Rgb(d.albedo.map(|c| b(to_srgb(c)))));
                n.put_pixel(xx, yy, Rgb([b(q[0] * 0.5 + 0.5), b(q[1] * 0.5 + 0.5), b(q[2] * 0.5 + 0.5)]));
                r.put_pixel(xx, yy, Rgb([b(d.rough); 3]));
            }}
            println!("dome {} {}x{}", style.name(), p.size[0], p.size[1]);
        }
        a.save(format!("{out}/dome_diff.png")).unwrap(); n.save(format!("{out}/dome_nor.png")).unwrap(); r.save(format!("{out}/dome_rough.png")).unwrap();
    }
}
