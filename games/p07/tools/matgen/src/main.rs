//! Every surface of the windmill village, grown with MapSynth.
//!
//! `matgen OUT [name ...]` writes two PNGs per surface (row 0 is the top, v = 1):
//!   `<name>_c.png`  RGB sRGB base colour with the cavity shade in it, A = height 0..1 inside the sheet
//!   `<name>_n.png`  normal x, normal y (OpenGL, +Y up), roughness
use mapsynth::field::par_rows;
use mapsynth::ground::{self, Fall, Kind, LeafShape};
use mapsynth::masonry::{self, Bond, MasonryParams};
use mapsynth::material::{Material, to_srgb};
use mapsynth::noise::{fbm, lerp, lerp3, smooth};
use mapsynth::rock::{self, JointSet, RockParams};
use mapsynth::solid::{At, Matter, look};
use std::f32::consts::{PI, TAU};
use std::path::{Path, PathBuf};

type V = [f32; 3];

struct Sheet { n: usize, col: Vec<V>, hgt: Vec<f32>, rough: Vec<f32>, texel: f32, bump: f32, cavity: f32 }

fn q(v: f32) -> u8 { (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8 }
fn range(v: &[f32]) -> (f32, f32) {
    // 0.5 % .. 99.5 %: single grains must not eat the whole span
    let mut s: Vec<f32> = v.iter().step_by(7).copied().collect();
    s.sort_by(|a, b| a.total_cmp(b));
    (s[s.len() / 200], s[s.len() - 1 - s.len() / 200])
}
fn hash(i: u32) -> f32 {
    let mut x = i.wrapping_mul(0x9E37_79B9) ^ 0x5bd1_e995;
    x ^= x >> 15; x = x.wrapping_mul(0x85eb_ca6b); x ^= x >> 13;
    (x & 0xff_ffff) as f32 / 16_777_216.0
}

impl Sheet {
    fn new(n: usize, size: f32) -> Self {
        Sheet { n, col: vec![[0.5; 3]; n * n], hgt: vec![0.0; n * n], rough: vec![0.8; n * n], texel: size / n as f32, bump: 1.0, cavity: 0.55 }
    }
    fn of(m: &Material) -> Self {
        let mut s = Sheet::new(m.n, m.size_m);
        s.col = m.albedo.clone(); s.hgt = m.height.d.clone(); s.rough = m.rough.d.clone(); s
    }
    fn at(&self, x: i32, y: i32) -> f32 {
        let n = self.n as i32; self.hgt[(y.rem_euclid(n) * n + x.rem_euclid(n)) as usize]
    }
    /// Change every pixel: f(u, v, height 0..1, colour, rough, height m)
    fn paint(&mut self, f: impl Fn(f32, f32, f32, &mut V, &mut f32, &mut f32)) {
        let (lo, hi) = range(&self.hgt); let n = self.n;
        for i in 0..n * n {
            let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
            let h = ((self.hgt[i] - lo) / (hi - lo).max(1e-9)).clamp(0.0, 1.0);
            f(u, v, h, &mut self.col[i], &mut self.rough[i], &mut self.hgt[i]);
        }
    }
    /// Pull the mean colour to `mean`, keep its share of contrast and hue spread.
    fn regrade(mut self, mean: V, contrast: f32, keep_hue: f32) -> Self {
        let n = self.col.len() as f32;
        let old = self.col.iter().fold([0.0f32; 3], |a, c| [a[0] + c[0] / n, a[1] + c[1] / n, a[2] + c[2] / n]);
        let ol = (old[0] + old[1] + old[2]) / 3.0;
        for c in &mut self.col {
            let l = (c[0] + c[1] + c[2]) / 3.0 / ol;
            for k in 0..3 { c[k] = mean[k] * lerp(l, c[k] / old[k], keep_hue).max(0.02).powf(contrast); }
        }
        self
    }
    fn write(&self, dir: &Path, name: &str) {
        let n = self.n;
        let mut nrm = vec![[0.0f32; 3]; n * n];
        par_rows(&mut nrm, n, |y, row| for (x, o) in row.iter_mut().enumerate() {
            let (xi, yi) = (x as i32, y as i32);
            let dx = (self.at(xi + 1, yi) - self.at(xi - 1, yi)) / (2.0 * self.texel) * self.bump;
            let dy = (self.at(xi, yi - 1) - self.at(xi, yi + 1)) / (2.0 * self.texel) * self.bump;
            let l = (dx * dx + dy * dy + 1.0).sqrt();
            let here = self.at(xi, yi); let mut occ = 0.0;
            for k in 0..8 {
                let a = k as f32 * TAU / 8.0; let mut rise = 0.0f32;
                for r in [2.0f32, 5.0, 12.0] { rise = rise.max((self.at(xi + (a.cos() * r) as i32, yi + (a.sin() * r) as i32) - here) * self.bump / (r * self.texel)); }
                occ += rise.atan() / (0.5 * PI);
            }
            *o = [-dx / l, -dy / l, 1.0 - self.cavity * (occ / 8.0 * 1.6).min(1.0)];
        });
        let (lo, hi) = range(&self.hgt);
        let c = image::RgbaImage::from_fn(n as u32, n as u32, |x, y| {
            let i = y as usize * n + x as usize; let k = nrm[i][2];
            image::Rgba([q(to_srgb(self.col[i][0] * k)), q(to_srgb(self.col[i][1] * k)), q(to_srgb(self.col[i][2] * k)), q((self.hgt[i] - lo) / (hi - lo).max(1e-9))])
        });
        let m = image::RgbImage::from_fn(n as u32, n as u32, |x, y| {
            let i = y as usize * n + x as usize; image::Rgb([q(nrm[i][0] * 0.5 + 0.5), q(nrm[i][1] * 0.5 + 0.5), q(self.rough[i].clamp(0.04, 1.0))])
        });
        c.save(dir.join(format!("{name}_c.png"))).expect("save");
        m.save(dir.join(format!("{name}_n.png"))).expect("save");
        println!("{name} {n}");
    }
}
fn mix(a: V, b: V, t: f32) -> V { lerp3(a, b, t.clamp(0.0, 1.0)) }
fn fall(kind: Kind, per_m2: f32, size: (f32, f32), age: (f32, f32), clump: f32, clump_m: f32, fresh: V, dry: V) -> Fall { Fall { kind, per_m2, size, age, clump, clump_m, fresh, dry } }

// ---- stone ------------------------------------------------------------------------------------

/// The square: river cobbles laid by hand in sand, crowns polished by clogs, grass in some joints.
fn cobble(n: usize) -> Sheet {
    let p = MasonryParams {
        courses: 15.0, irregular: 0.55, joint_w: 5.0, joint_d: 0.013, round_r: 24.0, dome: 0.013, tilt: 0.004, rough_amp: 0.0022, chip: 0.12, size_m: 2.4,
        stone: [[0.24, 0.20, 0.155], [0.37, 0.32, 0.255], [0.52, 0.46, 0.37]], mortar: [0.27, 0.215, 0.145],
        swatches: vec![([0.40, 0.345, 0.27], 0.30), ([0.47, 0.41, 0.325], 0.24), ([0.32, 0.29, 0.25], 0.16), ([0.45, 0.33, 0.245], 0.14), ([0.36, 0.345, 0.325], 0.16)],
        ..masonry::cobble(41)
    };
    let mut s = Sheet::of(&masonry::grow(&p, n));
    s.paint(|u, v, h, c, r, y| {
        *r = lerp(0.90, 0.50, smooth(0.45, 0.95, h)) + 0.06 * fbm(u, v, 30, 3, 0.5, 5);
        let moss = smooth(0.42, 0.20, h) * smooth(0.02, 0.28, fbm(u, v, 3, 4, 0.55, 19));
        *c = mix(*c, mix([0.10, 0.145, 0.035], [0.17, 0.20, 0.06], 0.5 + fbm(u, v, 60, 2, 0.5, 3)), moss * 0.85); *y += moss * 0.0025; *r = lerp(*r, 0.95, moss);
    });
    s
}
/// Worn sandstone flags round the mill and down the hill steps.
fn flags(n: usize) -> Sheet {
    let p = MasonryParams {
        bond: Bond::Ashlar, courses: 4.0, aspect: 1.35, irregular: 0.6, joint_w: 3.5, joint_d: 0.008, round_r: 12.0, corner: 12.0, wobble: 5.0, dome: 0.004, tilt: 0.004, rough_amp: 0.0032, chip: 0.38, size_m: 2.4,
        stone: [[0.31, 0.26, 0.19], [0.45, 0.385, 0.295], [0.58, 0.51, 0.40]], mortar: [0.19, 0.16, 0.10],
        swatches: vec![([0.49, 0.42, 0.325], 0.32), ([0.42, 0.365, 0.29], 0.24), ([0.55, 0.465, 0.35], 0.20), ([0.40, 0.375, 0.335], 0.12), ([0.51, 0.40, 0.30], 0.12)], ..masonry::ashlar(57)
    };
    let mut s = Sheet::of(&masonry::grow(&p, n));
    s.paint(|u, v, h, c, r, _| {
        *r = lerp(0.9, 0.58, smooth(0.35, 0.9, h)); let m = smooth(0.35, 0.12, h) * smooth(-0.1, 0.25, fbm(u, v, 4, 4, 0.55, 23)); *c = mix(*c, [0.12, 0.16, 0.045], 0.8 * m);
    });
    s
}
/// Field stones laid dry: garden walls, the mill's foot, the sheepfold.
fn rubble(n: usize) -> Sheet {
    let p = MasonryParams {
        courses: 9.0, irregular: 0.95, joint_w: 6.0, joint_d: 0.024, round_r: 20.0, dome: 0.018, tilt: 0.009, rough_amp: 0.0060, chip: 0.4, size_m: 2.4, wobble: 7.0,
        stone: [[0.24, 0.205, 0.155], [0.38, 0.33, 0.26], [0.53, 0.47, 0.38]], mortar: [0.15, 0.12, 0.085],
        swatches: vec![([0.42, 0.365, 0.285], 0.34), ([0.50, 0.44, 0.35], 0.22), ([0.335, 0.30, 0.25], 0.18), ([0.46, 0.355, 0.26], 0.14), ([0.38, 0.36, 0.33], 0.12)], ..masonry::cobble(73)
    };
    let mut s = Sheet::of(&masonry::grow(&p, n));
    s.paint(|u, v, h, c, _, _| {
        let l = smooth(0.20, 0.42, fbm(u, v, 7, 5, 0.55, 17)) * smooth(0.4, 0.8, h); *c = mix(*c, [0.50, 0.485, 0.37], 0.42 * l);
        let g = smooth(0.22, 0.40, fbm(u, v, 5, 5, 0.6, 81)); *c = mix(*c, [0.36, 0.27, 0.08], 0.35 * g * smooth(0.5, 0.9, h));
    });
    s
}
/// Dressed limestone: bridge, oven, quoins, well.
fn ashlar(n: usize) -> Sheet {
    let p = MasonryParams {
        bond: Bond::Ashlar, courses: 8.0, aspect: 1.9, irregular: 0.5, joint_w: 2.6, joint_d: 0.007, round_r: 9.0, corner: 7.0, wobble: 4.0, dome: 0.006, tilt: 0.005, rough_amp: 0.005, chip: 0.42, size_m: 2.4,
        stone: [[0.34, 0.285, 0.21], [0.48, 0.415, 0.32], [0.62, 0.55, 0.44]], mortar: [0.36, 0.31, 0.235],
        swatches: vec![([0.52, 0.45, 0.35], 0.36), ([0.58, 0.51, 0.405], 0.26), ([0.46, 0.40, 0.32], 0.18), ([0.56, 0.455, 0.335], 0.12), ([0.45, 0.42, 0.365], 0.08)], ..masonry::ashlar(11)
    };
    Sheet::of(&masonry::grow(&p, n))
}
/// Limewash, twenty coats of it over rubble: soft hollows, brush marks, a few bald places.
fn limewash(n: usize) -> Sheet {
    let p = MasonryParams {
        courses: 9.0, irregular: 0.9, joint_w: 4.0, plaster: 0.90, plaster_d: 0.010, joint_d: 0.012, dome: 0.010, rough_amp: 0.0030, size_m: 3.0,
        stone: [[0.30, 0.25, 0.18], [0.43, 0.37, 0.285], [0.55, 0.49, 0.39]], mortar: [0.34, 0.285, 0.20], plaster_col: [0.80, 0.755, 0.66], ..masonry::plastered(29)
    };
    let mut s = Sheet::of(&masonry::grow(&p, n));
    s.paint(|u, v, _, c, r, y| {
        let l = (c[0] + c[1] + c[2]) / 3.0; let on = smooth(0.50, 0.66, l);
        let brush = fbm(u, v * 0.25, 90, 3, 0.55, 7) * 0.5 + fbm(u, v, 9, 4, 0.5, 31);
        let tone = 1.0 + 0.10 * brush; let warm = mix([0.83, 0.785, 0.69], [0.74, 0.66, 0.53], smooth(0.05, 0.42, fbm(u, v, 3, 5, 0.55, 43)));
        *c = mix(*c, warm.map(|k| k * tone), on * 0.92); *y += on * (0.0011 * fbm(u, v * 0.3, 70, 3, 0.55, 9) + 0.004 * fbm(u, v, 5, 3, 0.5, 13)); *r = lerp(0.92, 0.80, on);
    });
    s.bump = 1.0; s.cavity = 0.4; s
}
fn cliff(n: usize) -> Sheet {
    let p = RockParams {
        size_m: 3.0, sets: vec![JointSet { angle: 0.10, spread: 0.12, count: 6, length: 0.0, aperture: 1.6 }, JointSet { angle: 1.40, spread: 0.24, count: 7, length: 0.0, aperture: 1.0 }, JointSet { angle: 0.6, spread: 0.5, count: 14, length: 190.0, aperture: 0.7 }],
        block_step: 0.07, facet_tilt: 0.0002, facets: 10, rough_amp: 0.040, round_r: 12.0, round_d: 0.012, joint_d: 0.010, stain_w: 9.0, chips: 220.0,
        rock: [[0.185, 0.155, 0.120], [0.31, 0.265, 0.205], [0.44, 0.385, 0.30]], chip: [[0.31, 0.27, 0.21], [0.45, 0.39, 0.30]], ..rock::rock_face(3)
    };
    let mut s = Sheet::of(&rock::grow(&p, n));
    s.paint(|u, v, _, c, r, _| {
        *c = mix(*c, [0.47, 0.45, 0.35], 0.45 * smooth(0.16, 0.42, fbm(u, v, 6, 6, 0.55, 17)));
        let m = smooth(0.14, 0.36, fbm(u, v, 3, 6, 0.6, 71)); *c = mix(*c, [0.13, 0.17, 0.05], 0.6 * m); *r = lerp(*r, 0.95, m);
    });
    s
}

// ---- ground -----------------------------------------------------------------------------------

/// The lanes: beaten ochre earth, wheel-polished, with small stones and chaff.
fn lane(n: usize) -> Sheet {
    let mut p = ground::gravel(12); p.size_m = 2.4;
    p.soil = [0.40, 0.290, 0.175]; p.soil_damp = [0.30, 0.212, 0.125]; p.bed_relief = 0.010;
    p.falls = vec![
        fall(Kind::Crumb, 9000.0, (0.002, 0.006), (0.6, 1.0), 0.2, 0.3, [0.42, 0.315, 0.20], [0.36, 0.265, 0.165]),
        fall(Kind::Pebble, 420.0, (0.006, 0.018), (0.0, 0.4), 0.6, 0.35, [0.47, 0.405, 0.31], [0.37, 0.32, 0.25]),
        fall(Kind::Pebble, 38.0, (0.018, 0.040), (0.0, 0.4), 0.5, 0.5, [0.50, 0.44, 0.35], [0.38, 0.33, 0.265]),
        fall(Kind::Straw, 130.0, (0.02, 0.07), (0.3, 0.8), 0.7, 0.4, [0.62, 0.50, 0.27], [0.45, 0.35, 0.20]),
    ];
    Sheet::of(&ground::grow(&p, n))
}
fn meadow(n: usize) -> Sheet {
    let mut p = ground::grass(31); p.size_m = 2.4; p.soil = [0.12, 0.105, 0.045]; p.soil_damp = [0.08, 0.075, 0.03];
    p.falls = vec![
        fall(Kind::Crumb, 5000.0, (0.002, 0.005), (0.8, 1.0), 0.0, 0.2, [0.12, 0.105, 0.045], [0.12, 0.105, 0.045]),
        fall(Kind::Straw, 500.0, (0.03, 0.08), (0.3, 0.8), 0.4, 0.4, [0.36, 0.32, 0.13], [0.28, 0.23, 0.11]),
        fall(Kind::Tuft, 8000.0, (0.02, 0.055), (0.0, 0.2), 0.2, 0.3, [0.105, 0.180, 0.032], [0.21, 0.225, 0.065]),
        fall(Kind::Tuft, 8500.0, (0.02, 0.06), (0.0, 0.2), 0.4, 0.4, [0.150, 0.245, 0.042], [0.25, 0.26, 0.08]),
        fall(Kind::Leaf(LeafShape::Trefoil), 800.0, (0.010, 0.022), (0.0, 0.2), 0.8, 0.35, [0.085, 0.175, 0.040], [0.17, 0.20, 0.07]),
    ];
    Sheet::of(&ground::grow(&p, n))
}
/// Ploughed loam with chaff and cut stubble trodden in.
fn tilth(n: usize) -> Sheet {
    let mut p = ground::gravel(77); p.size_m = 2.4; p.soil = [0.27, 0.175, 0.098]; p.soil_damp = [0.19, 0.122, 0.068]; p.bed_relief = 0.018;
    p.falls = vec![
        fall(Kind::Crumb, 7000.0, (0.004, 0.014), (0.6, 1.0), 0.3, 0.3, [0.28, 0.185, 0.105], [0.22, 0.145, 0.082]),
        fall(Kind::Straw, 950.0, (0.03, 0.11), (0.1, 0.6), 0.5, 0.5, [0.70, 0.55, 0.27], [0.50, 0.38, 0.20]),
        fall(Kind::Tuft, 260.0, (0.015, 0.035), (0.0, 0.2), 0.8, 0.4, [0.13, 0.20, 0.045], [0.22, 0.22, 0.08]),
    ];
    let mut s = Sheet::of(&ground::grow(&p, n));
    s.paint(|_, v, _, c, _, y| { let f = (v * 8.0 * TAU).sin(); *y += 0.016 * f; let k = 1.0 + 0.10 * f; *c = c.map(|a| a * k); }); s
}
fn pebbles(n: usize) -> Sheet {
    let mut p = ground::gravel(5); p.size_m = 2.4; p.soil = [0.21, 0.165, 0.105]; p.soil_damp = [0.15, 0.12, 0.08]; p.bed_relief = 0.02;
    p.falls = vec![
        fall(Kind::Pebble, 2600.0, (0.010, 0.025), (0.0, 0.4), 0.1, 0.3, [0.40, 0.345, 0.26], [0.28, 0.25, 0.20]), fall(Kind::Pebble, 700.0, (0.03, 0.065), (0.0, 0.4), 0.2, 0.4, [0.45, 0.395, 0.31], [0.30, 0.275, 0.235]),
        fall(Kind::Pebble, 120.0, (0.08, 0.16), (0.0, 0.4), 0.3, 0.5, [0.47, 0.415, 0.33], [0.33, 0.295, 0.25]),
    ];
    Sheet::of(&ground::grow(&p, n))
}

// ---- wood, clay, straw, cloth, iron --------------------------------------------------------------

/// Boards side by side: grain along u, `rows` boards across v.
fn boards(n: usize, m: Matter, tint: V, tone_spread: f32, rows: usize, seed: u32, wear: f32, paint: Option<V>, size: f32) -> Sheet {
    let mut s = Sheet::new(n, size); let mut out = vec![([0.0f32; 3], 0.0f32, 0.0f32); n * n]; let per = size / rows as f32;
    par_rows(&mut out, n, |y, row| for (x, o) in row.iter_mut().enumerate() {
        let v = (y as f32 + 0.5) / n as f32 * rows as f32; let k = v.floor(); let across = (v - k - 0.5) * per; let half = [size * 0.95, 0.5 * per, 0.014]; let id = seed + k as u32 * 17;
        // the grain has to close on itself along u: two pieces of one board, cross-faded
        let u = (x as f32 + 0.5) / n as f32; let one = |al: f32| look(m, &At { p: [al, across, half[2]], n: [0.0, 0.0, 1.0], half, seed: id, px: size / n as f32, wear, tint: paint, ..At::default() });
        let a = one((u - 0.5) * size); let b = one((u - 0.5) * size - size * if u > 0.5 { 1.0 } else { -1.0 }); let w = 0.5 * smooth(0.36, 0.5, (u - 0.5).abs());
        let edge = (half[1] - across.abs()) / 0.0035; let gap = smooth(1.0, 0.0, edge); let tone = 1.0 - 0.5 * tone_spread + tone_spread * hash(id ^ 77);
        *o = ([0, 1, 2].map(|i| lerp(a.albedo[i], b.albedo[i], w) * tint[i] * tone * (1.0 - 0.8 * gap)), lerp(a.height, b.height, w) - 0.0022 * gap, lerp(a.rough, b.rough, w));
    });
    for (i, o) in out.into_iter().enumerate() { s.col[i] = o.0; s.hgt[i] = o.1; s.rough[i] = o.2.clamp(0.35, 0.95); }
    s.bump = 1.6; s
}
/// Old oak left out in the weather: silver on the crowns, dark in the checks.
fn weathered(n: usize) -> Sheet {
    let mut s = boards(n, Matter::Oak, [0.80, 0.74, 0.70], 0.30, 5, 900, 0.5, None, 1.6);
    s.paint(|u, v, _, c, r, y| {
        let g = fbm(u * 0.5, v, 6, 3, 0.5, 3); let check = smooth(0.30, 0.55, fbm(u * 0.12, v, 64, 4, 0.55, 51)); let l = (c[0] + c[1] + c[2]) / 3.0;
        *c = mix(*c, [l * 1.18, l * 1.08, l * 0.94], 0.45 + 0.6 * g); *c = c.map(|a| a * (1.0 - 0.55 * check)); *y -= 0.0012 * check; *r = 0.86;
    }); s
}
fn beam(n: usize) -> Sheet {
    let mut s = boards(n, Matter::Oak, [0.40, 0.345, 0.30], 0.24, 4, 300, 0.4, None, 1.6);
    s.paint(|u, v, _, c, r, y| { let check = smooth(0.26, 0.5, fbm(u * 0.10, v, 50, 4, 0.55, 57)); *c = c.map(|a| a * (1.0 - 0.6 * check)); *y -= 0.0018 * check; let ad = fbm(u, v * 0.4, 14, 3, 0.5, 5); *y += 0.0022 * ad; *r = 0.82; }); s
}
fn deal(n: usize) -> Sheet { boards(n, Matter::Floorboard, [0.92, 0.80, 0.66], 0.22, 6, 40, 0.35, Some([0.62, 0.47, 0.32]), 1.6).regrade([0.44, 0.315, 0.195], 0.9, 0.25) }
/// Milk paint on boards, chalky and rubbed through on the arrises. White here: the tint makes it blue or green.
fn painted(n: usize) -> Sheet {
    let mut s = boards(n, Matter::PaintedWood, [1.0, 1.0, 1.0], 0.10, 8, 610, 0.42, Some([0.72, 0.71, 0.68]), 1.6);
    s.paint(|u, v, _, c, r, _| { let k = 0.94 + 0.16 * fbm(u * 0.3, v, 20, 4, 0.5, 9); *c = c.map(|a| a * k); *r = 0.62 + 0.12 * fbm(u, v, 12, 3, 0.5, 2); }); s
}
/// Fired clay of the roof tiles: flashed, limed and lichened.
fn clay(n: usize) -> Sheet {
    let mut s = Sheet::new(n, 1.2);
    s.paint(|u, v, _, c, r, y| {
        let a = fbm(u, v, 4, 6, 0.55, 3); let b = fbm(u, v, 26, 4, 0.55, 9); let g = fbm(u, v, 110, 2, 0.5, 21);
        let mut k = mix([0.47, 0.185, 0.088], [0.62, 0.300, 0.155], 0.5 + 0.9 * a + 0.35 * b); k = mix(k, [0.30, 0.125, 0.070], smooth(0.16, 0.42, fbm(u, v, 5, 5, 0.6, 33)) * 0.75);
        k = mix(k, [0.60, 0.52, 0.38], smooth(0.22, 0.42, fbm(u, v, 11, 5, 0.6, 61)) * 0.55); *c = k.map(|q| q * (1.0 + 0.22 * g)); *y = 0.0009 * b + 0.0007 * g + 0.0014 * a; *r = 0.80;
    });
    s.bump = 1.3; s
}
/// Straws laid along v: thatch, sheaves, bales, the feed. Thousands of single stalks, each with its own tone.
fn straw(n: usize) -> Sheet {
    let mut s = Sheet::new(n, 0.9); let nf = n as f32; for h in &mut s.hgt { *h = -0.02; } s.col.fill([0.10, 0.068, 0.030]);
    let total = 5200;
    for i in 0..total {
        let r = |k: u32| hash(i as u32 * 13 + k); let (x0, y0) = (r(0) * nf, r(1) * nf); let len = lerp(0.16, 0.46, r(2)) * nf; let a = (r(3) - 0.5) * 0.30 + (r(4) - 0.5) * (r(5) * 0.5); let wid = lerp(1.6, 3.6, r(6)) * nf / 512.0; let z = i as f32 / total as f32 * 0.012 + r(7) * 0.004; let bend = (r(8) - 0.5) * 0.3;
        let tone = 0.62 + 0.62 * r(9); let base = mix([0.60, 0.445, 0.205], [0.70, 0.60, 0.36], r(10)); let base = mix(base, [0.36, 0.27, 0.155], smooth(0.72, 0.95, r(11)));
        let steps = len as usize; for t in 0..steps {
            let f = t as f32 / len; let ang = a + bend * (f - 0.5); let cx = x0 + (f - 0.5) * len * ang.sin(); let cy = y0 + (f - 0.5) * len * ang.cos(); let node = 1.0 + 0.35 * smooth(0.03, 0.0, ((f * 3.0 + r(12)).fract() - 0.5).abs());
            let w = wid * node; let lo = (cx - w).floor() as i32; let hi = (cx + w).ceil() as i32;
            for xi in lo..=hi { let d = (xi as f32 - cx) / w; if d.abs() >= 1.0 { continue; } let h = z + 0.0022 * (1.0 - d * d).sqrt() * w / 3.0; let ni = n as i32; let k = ((cy as i32).rem_euclid(ni) * ni + xi.rem_euclid(ni)) as usize;
                if h > s.hgt[k] { s.hgt[k] = h; let sh = tone * (0.72 + 0.28 * (1.0 - d * d).sqrt()) * (0.94 + 0.12 * hash((xi * 7 + i as i32) as u32)); s.col[k] = base.map(|q| q * sh); s.rough[k] = 0.72; } }
        }
    }
    s.bump = 0.75; s.cavity = 0.75; s
}
/// Hand-woven cloth, plain weave with slubs: sails, sacks, aprons, table linen.
fn canvas(n: usize) -> Sheet {
    let mut s = Sheet::new(n, 0.32); let threads = 96.0f32;
    s.paint(|u, v, _, c, r, y| {
        let slub = |k: f32, t: f32, sd: u32| 0.72 + 0.28 * hash(k.rem_euclid(threads) as u32 * 31 + sd) + 0.30 * fbm(t, k.rem_euclid(threads) / threads, 8, 3, 0.5, sd);
        let (a, b) = (u * threads, v * threads); let (i, j) = (a.floor(), b.floor()); let (fx, fy) = (a - i - 0.5, b - j - 0.5); let over = ((i as i32 + j as i32) & 1) == 0;
        let (wa, wb) = (slub(i, v, 3) * 0.47, slub(j, u, 71) * 0.47); let hx = (1.0 - (fx / wa).powi(2)).max(0.0).sqrt(); let hy = (1.0 - (fy / wb).powi(2)).max(0.0).sqrt();
        let up = |t: f32| 0.5 + 0.5 * (t * PI).cos(); let ha = hx * wa * 1.2 + if over { 0.45 * up(fy) } else { -0.45 * up(fy) }; let hb = hy * wb * 1.2 + if over { -0.45 * up(fx) } else { 0.45 * up(fx) };
        let (h, on, id) = if ha > hb { (ha, hx, i as u32 * 7 + 1) } else { (hb, hy, j as u32 * 11 + 5) }; let tone = (0.86 + 0.20 * hash(id)) * (0.55 + 0.45 * on); let st = 1.0 - 0.16 * smooth(0.05, 0.4, fbm(u, v, 3, 4, 0.55, 15));
        *c = [0.72, 0.655, 0.53].map(|q| q * tone * st); *y = h * 0.0011; *r = 0.90;
    });
    s.bump = 0.9; s.cavity = 0.5; s
}
fn iron(n: usize) -> Sheet {
    let mut s = Sheet::new(n, 0.6);
    s.paint(|u, v, _, c, r, y| {
        let l = look(Matter::MillSteel, &At { p: [(u - 0.5) * 0.6, (v - 0.5) * 0.6, 0.01], n: [0.0, 0.0, 1.0], half: [0.6, 0.6, 0.01], seed: 5, px: 0.0012, wear: 0.4, ..At::default() });
        let rust = smooth(0.12, 0.40, fbm(u, v, 6, 6, 0.6, 5)); let edge = smooth(0.0, 0.15, (u.min(1.0 - u)).min(v.min(1.0 - v))); let h = fbm(u, v, 14, 4, 0.55, 41);
        *c = mix([0.115, 0.105, 0.105], [0.28, 0.140, 0.070], rust * 0.8); *c = c.map(|q| q * (0.9 + 0.35 * h) * (0.96 + 0.04 * edge)); *y = 0.0016 * h + 0.0008 * rust + l.height * 0.0; *r = lerp(0.46, 0.88, rust);
    }); s
}
/// Slow-baked crust: blistered, floured in the slashes.
fn crust(n: usize) -> Sheet {
    let mut s = Sheet::new(n, 0.30);
    s.paint(|u, v, _, c, r, y| {
        let a = fbm(u, v, 5, 5, 0.55, 3); let b = fbm(u, v, 34, 4, 0.55, 9);
        let mut k = mix([0.52, 0.255, 0.085], [0.75, 0.47, 0.190], 0.5 + 0.8 * a + 0.4 * b); k = mix(k, [0.30, 0.125, 0.045], smooth(0.18, 0.45, b + a * 0.6) * 0.7); k = mix(k, [0.86, 0.74, 0.55], smooth(0.10, 0.36, fbm(u, v, 12, 5, 0.6, 51)) * 0.62);
        *c = k; *y = 0.0016 * b + 0.0018 * a; *r = 0.62;
    }); s
}

fn main() {
    let mut a = std::env::args().skip(1); let out = PathBuf::from(a.next().expect("matgen OUT [name ...]")); std::fs::create_dir_all(&out).expect("mkdir"); let only: Vec<String> = a.collect();
    type F = Box<dyn Fn() -> Sheet>;
    // the first eight go to the 1024 array, the rest to the 512 array. The order is the layer number (src/engine/mats.js, tools/model/kit.py).
    let all: Vec<(&str, F)> = vec![
        ("cobble", Box::new(|| cobble(1024))), ("flags", Box::new(|| flags(1024))), ("lane", Box::new(|| lane(1024))), ("meadow", Box::new(|| meadow(1024))),
        ("tilth", Box::new(|| tilth(1024))), ("limewash", Box::new(|| limewash(1024))), ("rubble", Box::new(|| rubble(1024))), ("ashlar", Box::new(|| ashlar(1024))),
        ("cliff", Box::new(|| cliff(1024))), ("weathered", Box::new(|| weathered(1024))), ("beam", Box::new(|| beam(1024))), ("deal", Box::new(|| deal(1024))), ("painted", Box::new(|| painted(1024))),
        ("clay", Box::new(|| clay(1024))), ("straw", Box::new(|| straw(1024))), ("canvas", Box::new(|| canvas(1024))), ("iron", Box::new(|| iron(1024))), ("crust", Box::new(|| crust(1024))), ("pebbles", Box::new(|| pebbles(1024))),
    ];
    for (n, f) in &all { if only.is_empty() || only.iter().any(|o| o == n) { f().write(&out, n); } }
}
