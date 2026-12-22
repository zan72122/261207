//! 完成画像の色検査。純白・純黒・彩度ゼロの灰が1画素も無いことを確かめる。
use crate::Args;
use crate::color::*;

pub fn run(a: &Args) {
    let mut bad = false;
    for f in a.0.iter().skip(1).filter(|f| f.ends_with(".png")) {
        let dec = png::Decoder::new(std::io::BufReader::new(std::fs::File::open(f).unwrap_or_else(|e| panic!("{f}: {e}"))));
        let mut r = dec.read_info().unwrap();
        let mut b = vec![0; r.output_buffer_size()];
        let i = r.next_frame(&mut b).unwrap();
        assert_eq!((i.color_type, i.bit_depth), (png::ColorType::Rgb, png::BitDepth::Eight), "{f}: 8bit RGB ではない");
        let (mut white, mut black, mut gray, mut cmin) = (0u64, 0u64, 0u64, f32::MAX);
        let mut hist = [0u64; 10];
        for p in b[..i.buffer_size()].chunks_exact(3) {
            white += (p == [255; 3]) as u64;
            black += (p == [0; 3]) as u64;
            gray += (p[0] == p[1] && p[1] == p[2]) as u64;
            let l = |x: u8| srgb_decode(x as f32 / 255.0);
            let (l, a, b) = rgb_to_oklab(rgb(l(p[0]), l(p[1]), l(p[2])));
            cmin = cmin.min(a.hypot(b));
            hist[((l * 10.0) as usize).min(9)] += 1;
        }
        let n = (i.width * i.height) as f32;
        println!("{f}  {}×{}  純白 {white} / 純黒 {black} / 無彩灰 {gray}  最小彩度 {cmin:.4}", i.width, i.height);
        println!("    明度の分布 {}", hist.iter().map(|h| format!("{:.0}%", *h as f32 / n * 100.0)).collect::<Vec<_>>().join(" "));
        bad |= white + black + gray > 0;
    }
    if bad {
        std::process::exit(1)
    }
}
