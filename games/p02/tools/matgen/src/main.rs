//! Every surface of the flying library, grown with MapSynth.
//!
//! `matgen OUT [name ...]` writes two PNGs per surface:
//!   `<name>_c.png`  sRGB base colour with the cavity shade already in it
//!   `<name>_n.png`  normal x, normal y (OpenGL, +Y up), and roughness in blue.
//!                   Surfaces with gold in them keep "metal" in the top half of blue:
//!                   blue = rough/2 for everything else, 0.5 + rough/2 for gold.
//! Row 0 of every PNG is the top of the texture (v = 1).
use mapsynth::carpet::{Design, weave};
use mapsynth::carve::{Band, Field as Carved, Ornament, Relief};
use mapsynth::field::{Field, par_rows};
use mapsynth::ground::{self, Kind, LeafShape};
use mapsynth::hide::{hide, skin};
use mapsynth::masonry::{self, Bond, MasonryParams};
use mapsynth::material::{Material, to_srgb};
use mapsynth::mural::{Style, Web, grow as paint_mural};
use mapsynth::noise::{fbm, lerp, lerp3, smooth};
use mapsynth::rock::{self, JointSet, RockParams};
use mapsynth::solid::{At, Matter, look};
use std::f32::consts::{PI, TAU};
use std::path::{Path, PathBuf};

type V = [f32; 3];

/// One finished sheet, row 0 at the top.
struct Sheet {
    w: usize,
    h: usize,
    col: Vec<V>,
    /// Height in metres.
    hgt: Vec<f32>,
    rough: Vec<f32>,
    metal: Option<Vec<f32>>,
    texel: f32,
    wrap: [bool; 2],
    /// Multiplies the slopes.
    bump: f32,
    /// How strongly hollows are darkened.
    cavity: f32,
}

impl Sheet {
    fn new(w: usize, h: usize, texel: f32) -> Self {
        Sheet { w, h, col: vec![[0.0; 3]; w * h], hgt: vec![0.0; w * h], rough: vec![0.8; w * h], metal: None, texel, wrap: [true, true], bump: 1.0, cavity: 0.55 }
    }
    fn at(&self, x: i32, y: i32) -> f32 {
        let xi = if self.wrap[0] { x.rem_euclid(self.w as i32) } else { x.clamp(0, self.w as i32 - 1) };
        let yi = if self.wrap[1] { y.rem_euclid(self.h as i32) } else { y.clamp(0, self.h as i32 - 1) };
        self.hgt[yi as usize * self.w + xi as usize]
    }
    fn write(&self, dir: &Path, name: &str) {
        let (w, h) = (self.w, self.h);
        let mut nrm = vec![[0.0f32; 3]; w * h];
        par_rows(&mut nrm, w, |y, row| {
            for (x, o) in row.iter_mut().enumerate() {
                let (xi, yi) = (x as i32, y as i32);
                let dx = (self.at(xi + 1, yi) - self.at(xi - 1, yi)) / (2.0 * self.texel) * self.bump;
                let dy = (self.at(xi, yi - 1) - self.at(xi, yi + 1)) / (2.0 * self.texel) * self.bump;
                let l = (dx * dx + dy * dy + 1.0).sqrt();
                // how deep it lies among its neighbours
                let here = self.at(xi, yi);
                let mut occ = 0.0;
                for k in 0..8 {
                    let a = k as f32 * TAU / 8.0;
                    let mut rise = 0.0f32;
                    for r in [2.0f32, 5.0, 12.0] {
                        let hh = self.at(xi + (a.cos() * r) as i32, yi + (a.sin() * r) as i32);
                        rise = rise.max((hh - here) * self.bump / (r * self.texel));
                    }
                    occ += rise.atan() / (0.5 * PI);
                }
                *o = [-dx / l, -dy / l, 1.0 - self.cavity * (occ / 8.0 * 1.6).min(1.0)];
            }
        });
        let q = |v: f32| (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8;
        let c = image::RgbImage::from_fn(w as u32, h as u32, |x, y| {
            let i = y as usize * w + x as usize;
            image::Rgb([0, 1, 2].map(|k| q(to_srgb(self.col[i][k] * nrm[i][2]))))
        });
        let n = image::RgbImage::from_fn(w as u32, h as u32, |x, y| {
            let i = y as usize * w + x as usize;
            let r = self.rough[i].clamp(0.04, 1.0);
            let b = match &self.metal {
                Some(m) => if m[i] > 0.5 { 0.5 + 0.5 * r } else { 0.5 * r * 0.92 },
                None => r,
            };
            image::Rgb([q(nrm[i][0] * 0.5 + 0.5), q(nrm[i][1] * 0.5 + 0.5), q(b)])
        });
        c.save(dir.join(format!("{name}_c.png"))).expect("save");
        n.save(dir.join(format!("{name}_n.png"))).expect("save");
        println!("{name} {w}x{h}");
    }
    fn from_material(m: &Material) -> Self {
        let mut s = Sheet::new(m.n, m.n, m.size_m / m.n as f32);
        s.col = m.albedo.clone();
        s.hgt = m.height.d.clone();
        s.rough = m.rough.d.clone();
        s
    }
    /// Pulls every colour toward a new mean, keeping its share of the contrast.
    fn regrade(&mut self, mean: V, contrast: f32, keep_hue: f32) {
        let n = self.col.len() as f32;
        let old = self.col.iter().fold([0.0f32; 3], |a, c| [a[0] + c[0] / n, a[1] + c[1] / n, a[2] + c[2] / n]);
        let ol = (old[0] + old[1] + old[2]) / 3.0;
        for c in &mut self.col {
            let l = (c[0] + c[1] + c[2]) / 3.0 / ol;
            for k in 0..3 {
                let own = c[k] / old[k];
                let t = lerp(l, own, keep_hue);
                c[k] = mean[k] * t.max(0.02).powf(contrast);
            }
        }
    }
}

fn mixv(a: V, b: V, t: f32) -> V {
    lerp3(a, b, t)
}
fn scale(a: V, s: f32) -> V {
    a.map(|v| v * s)
}
fn hash(i: u32) -> f32 {
    let mut x = i.wrapping_mul(0x9E37_79B9) ^ 0x5bd1_e995;
    x ^= x >> 15;
    x = x.wrapping_mul(0x85eb_ca6b);
    x ^= x >> 13;
    (x & 0xff_ffff) as f32 / 16_777_216.0
}

// ---- built stone ------------------------------------------------------------------------------

/// Warm limestone: the walls of the library.
fn ashlar_wall() -> Sheet {
    let p = MasonryParams {
        bond: Bond::Ashlar, courses: 6.0, aspect: 2.05, irregular: 0.45, joint_w: 2.6, joint_d: 0.006, round_r: 9.0, corner: 6.0, wobble: 3.0,
        dome: 0.004, tilt: 0.004, rough_amp: 0.0045, chip: 0.35, size_m: 2.4,
        stone: [[0.33, 0.275, 0.205], [0.46, 0.395, 0.30], [0.60, 0.53, 0.42]], mortar: [0.40, 0.35, 0.27],
        swatches: vec![([0.47, 0.40, 0.305], 0.34), ([0.54, 0.465, 0.36], 0.28), ([0.42, 0.365, 0.29], 0.16), ([0.56, 0.455, 0.335], 0.14), ([0.44, 0.405, 0.345], 0.08)],
        ..masonry::ashlar(11)
    };
    let mut s = Sheet::from_material(&masonry::grow(&p, 1024));
    s.bump = 0.9;
    s
}
/// Large worn flags: the floor of the hall.
fn flags() -> Sheet {
    let p = MasonryParams {
        bond: Bond::Ashlar, courses: 4.0, aspect: 1.45, irregular: 0.5, joint_w: 3.0, joint_d: 0.006, round_r: 11.0, corner: 9.0, wobble: 3.5,
        dome: 0.0035, tilt: 0.0035, rough_amp: 0.0028, chip: 0.3, size_m: 2.4,
        stone: [[0.30, 0.25, 0.19], [0.42, 0.36, 0.28], [0.54, 0.47, 0.37]], mortar: [0.24, 0.20, 0.15],
        swatches: vec![([0.45, 0.385, 0.30], 0.30), ([0.38, 0.33, 0.265], 0.22), ([0.51, 0.43, 0.33], 0.22), ([0.36, 0.335, 0.30], 0.14), ([0.48, 0.375, 0.275], 0.12)],
        ..masonry::ashlar(23)
    };
    let mut s = Sheet::from_material(&masonry::grow(&p, 1024));
    // Five centuries of slippers: the crowns are smooth, the joints are not.
    let (lo, hi) = range(&s.hgt);
    for i in 0..s.hgt.len() {
        let up = smooth(0.35, 0.9, (s.hgt[i] - lo) / (hi - lo));
        s.rough[i] = lerp(0.86, 0.46, up) + 0.10 * (s.rough[i] - 0.7);
    }
    s.bump = 0.8;
    s
}
/// Square setts outside, from the fitted Poly Haven preset, warmed a little.
fn setts() -> Sheet {
    let p = mapsynth::presets::get("cobblestone_square").expect("preset");
    let mut s = Sheet::from_material(&p.grow(1024));
    s.regrade([0.36, 0.315, 0.245], 1.0, 0.75);
    s
}
/// Blue-grey stone with moss in the joints: the paths of the forest.
fn moss_stone() -> Sheet {
    let p = MasonryParams {
        bond: Bond::Cobble, courses: 7.0, irregular: 0.75, joint_w: 7.0, joint_d: 0.014, round_r: 22.0, dome: 0.012, tilt: 0.005, rough_amp: 0.004, chip: 0.3, size_m: 2.4,
        stone: [[0.17, 0.16, 0.13], [0.27, 0.255, 0.21], [0.38, 0.36, 0.30]], mortar: [0.075, 0.115, 0.03],
        ..masonry::cobble(5)
    };
    let mut s = Sheet::from_material(&masonry::grow(&p, 1024));
    let (lo, hi) = range(&s.hgt);
    let n = s.w;
    for i in 0..s.hgt.len() {
        let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
        let up = (s.hgt[i] - lo) / (hi - lo);
        let patch = fbm(u, v, 4, 5, 0.6, 91) * 0.5;
        let moss = smooth(0.62, 0.36, up + patch * 0.8);
        let green = mixv([0.060, 0.105, 0.022], [0.17, 0.22, 0.05], 0.5 + fbm(u, v, 40, 3, 0.4, 7));
        s.col[i] = mixv(s.col[i], green, moss * 0.92);
        s.hgt[i] += moss * 0.004 * (1.0 + fbm(u, v, 90, 2, 0.3, 13));
        s.rough[i] = lerp(s.rough[i], 0.97, moss);
    }
    s
}
fn range(v: &[f32]) -> (f32, f32) {
    v.iter().fold((f32::MAX, f32::MIN), |a, x| (a.0.min(*x), a.1.max(*x)))
}

/// The rock that carries the islands: pale, jointed, with lichen and a little moss on it.
fn cliff() -> Sheet {
    let p = RockParams {
        size_m: 4.0,
        sets: vec![
            JointSet { angle: 0.08, spread: 0.10, count: 7, length: 0.0, aperture: 1.6 },
            JointSet { angle: 1.42, spread: 0.22, count: 9, length: 0.0, aperture: 1.0 },
            JointSet { angle: 0.6, spread: 0.5, count: 16, length: 190.0, aperture: 0.7 },
        ],
        block_step: 0.09, facet_tilt: 0.0002, facets: 10, rough_amp: 0.050, round_r: 10.0, round_d: 0.012, joint_d: 0.012, stain_w: 9.0, chips: 260.0,
        rock: [[0.150, 0.125, 0.100], [0.255, 0.215, 0.170], [0.370, 0.320, 0.255]], chip: [[0.29, 0.26, 0.21], [0.42, 0.36, 0.28]],
        ..rock::rock_face(3)
    };
    let mut s = Sheet::from_material(&rock::grow(&p, 1024));
    let n = s.w;
    for i in 0..s.col.len() {
        let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
        let l = smooth(0.18, 0.42, fbm(u, v, 5, 6, 0.55, 17));
        s.col[i] = mixv(s.col[i], [0.44, 0.42, 0.33], 0.45 * l);
        let m = smooth(0.20, 0.38, fbm(u, v, 3, 6, 0.6, 71));
        s.col[i] = mixv(s.col[i], [0.115, 0.150, 0.045], 0.55 * m);
    }
    s
}

/// Loose stones lying on the islands: the same rock as the cliff, broken small, so no joints cross it.
fn boulder() -> Sheet {
    let p = RockParams {
        size_m: 1.5,
        sets: vec![JointSet { angle: 0.3, spread: 0.9, count: 5, length: 60.0, aperture: 0.35 }],
        block_step: 0.0, facet_tilt: 0.0, facets: 6, rough_amp: 0.055, round_r: 4.0, round_d: 0.030, joint_d: 0.004, stain_w: 3.0, chips: 40.0,
        rock: [[0.215, 0.185, 0.150], [0.275, 0.238, 0.192], [0.345, 0.302, 0.245]], chip: [[0.29, 0.26, 0.21], [0.42, 0.36, 0.28]],
        ..rock::rock_face(9)
    };
    let mut s = Sheet::from_material(&rock::grow(&p, 1024));
    let n = s.w;
    for i in 0..s.col.len() {
        let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
        let l = smooth(0.22, 0.30, fbm(u, v, 4, 7, 0.55, 23)) * (0.7 + 0.3 * fbm(u, v, 40, 3, 0.5, 5));
        s.col[i] = mixv(s.col[i], [0.47, 0.46, 0.37], 0.75 * l);
        let o = smooth(0.34, 0.40, fbm(u, v, 6, 6, 0.55, 61));
        s.col[i] = mixv(s.col[i], [0.52, 0.34, 0.12], 0.45 * o);
        let m = smooth(0.24, 0.40, fbm(u, v, 4, 6, 0.6, 33));
        s.col[i] = mixv(s.col[i], [0.115, 0.150, 0.045], 0.5 * m);
    }
    s
}

// ---- ground -----------------------------------------------------------------------------------

fn meadow() -> Sheet {
    let f = |kind, per_m2, size, age, clump, clump_m, fresh, dry| ground::Fall { kind, per_m2, size, age, clump, clump_m, fresh, dry };
    let mut p = ground::grass(31);
    p.soil = [0.075, 0.085, 0.03];
    p.soil_damp = [0.05, 0.06, 0.02];
    p.falls = vec![
        f(Kind::Crumb, 5000.0, (0.002, 0.005), (0.8, 1.0), 0.0, 0.2, [0.09, 0.09, 0.035], [0.09, 0.09, 0.035]),
        f(Kind::Tuft, 9000.0, (0.02, 0.055), (0.0, 0.2), 0.2, 0.3, [0.085, 0.165, 0.030], [0.17, 0.20, 0.06]),
        f(Kind::Tuft, 9000.0, (0.02, 0.06), (0.0, 0.2), 0.4, 0.4, [0.125, 0.225, 0.040], [0.21, 0.24, 0.075]),
        f(Kind::Leaf(LeafShape::Trefoil), 900.0, (0.010, 0.022), (0.0, 0.2), 0.8, 0.35, [0.075, 0.165, 0.040], [0.16, 0.19, 0.07]),
    ];
    Sheet::from_material(&ground::grow(&p, 1024))
}
fn woodland() -> Sheet {
    let f = |kind, per_m2, size, age, clump, clump_m, fresh, dry| ground::Fall { kind, per_m2, size, age, clump, clump_m, fresh, dry };
    let mut p = ground::forest_floor(8);
    p.soil = [0.11, 0.080, 0.045];
    p.soil_damp = [0.07, 0.052, 0.030];
    p.falls = vec![
        f(Kind::Crumb, 9000.0, (0.002, 0.005), (0.8, 1.0), 0.0, 0.2, [0.13, 0.095, 0.055], [0.13, 0.095, 0.055]),
        f(Kind::Leaf(LeafShape::Ellipse), 1500.0, (0.018, 0.045), (0.3, 0.8), 0.3, 0.5, [0.27, 0.165, 0.065], [0.20, 0.125, 0.055]),
        f(Kind::Leaf(LeafShape::Lobed), 420.0, (0.04, 0.075), (0.3, 0.8), 0.3, 0.5, [0.33, 0.18, 0.055], [0.21, 0.125, 0.05]),
        f(Kind::Twig, 60.0, (0.04, 0.15), (0.2, 0.5), 0.0, 0.2, [0.15, 0.115, 0.08], [0.12, 0.09, 0.06]),
        f(Kind::Tuft, 5200.0, (0.012, 0.035), (0.0, 0.2), 0.85, 0.5, [0.095, 0.185, 0.035], [0.17, 0.20, 0.07]),
        f(Kind::Rosette, 1500.0, (0.012, 0.026), (0.0, 0.2), 0.9, 0.45, [0.090, 0.185, 0.045], [0.15, 0.19, 0.06]),
    ];
    Sheet::from_material(&ground::grow(&p, 1024))
}
/// White coral sand, raked by the wind.
fn sand() -> Sheet {
    let mut p = ground::sand(4);
    p.soil = [0.66, 0.565, 0.42];
    p.soil_damp = [0.55, 0.46, 0.335];
    p.falls = p.falls.into_iter().take(1).map(|mut f| { f.fresh = [0.72, 0.63, 0.49]; f.dry = [0.63, 0.54, 0.41]; f }).collect();
    let mut s = Sheet::from_material(&ground::grow(&p, 1024));
    let n = s.w;
    for i in 0..s.hgt.len() {
        let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
        let bend = 0.9 * fbm(u, v, 3, 3, 0.7, 5);
        let ph = (v * 17.0 + bend) * TAU;
        let r = 0.5 + 0.5 * (ph + 0.55 * ph.cos()).sin();
        let on = 0.55 + 0.45 * fbm(u, v, 2, 3, 0.6, 77);
        s.hgt[i] += 0.0065 * r * on;
        s.col[i] = scale(s.col[i], 0.93 + 0.12 * r * on);
    }
    s
}
fn bark() -> Sheet {
    let p = mapsynth::presets::get("bark_brown_02").expect("preset");
    let mut s = Sheet::from_material(&p.grow(1024));
    s.regrade([0.175, 0.130, 0.088], 0.92, 0.55);
    s
}

// ---- wood -------------------------------------------------------------------------------------

/// Boards of oak side by side, 1.6 m square: grain runs along u. Lengthways it mirrors at the ends.
fn boards(tint: V, seed: u32, joints: bool) -> Sheet {
    let (w, h, size) = (1024usize, 1024usize, 1.6f32);
    let mut s = Sheet::new(w, h, size / w as f32);
    let rows = if joints { 8 } else { 5 };
    let mut out = vec![([0.0f32; 3], 0.0f32, 0.0f32); w * h];
    par_rows(&mut out, w, |y, row| {
        for (x, o) in row.iter_mut().enumerate() {
            let v = (y as f32 + 0.5) / h as f32 * rows as f32;
            let k = v.floor();
            let across = (v - k - 0.5) * size / rows as f32;
            let half = [1.4, 0.5 * size / rows as f32, 0.014];
            let id = seed + k as u32 * 17;
            let along = (x as f32 + 0.5) / w as f32 * size - 0.5 * size + (hash(id) - 0.5) * 0.9;
            let l = look(Matter::Oak, &At { p: [along, across, half[2]], n: [0.0, 0.0, 1.0], half, seed: id, px: size / w as f32, wear: 0.12, ..At::default() });
            let edge = (half[1] - across.abs()) / 0.004;
            let gap = if joints { smooth(1.0, 0.0, edge) } else { smooth(0.6, 0.0, edge) * 0.35 };
            let tone = 0.88 + 0.24 * hash(id ^ 77);
            let c = [0, 1, 2].map(|i| l.albedo[i] * tint[i] * tone * (1.0 - 0.75 * gap));
            *o = (c, l.height - 0.0012 * gap, l.rough);
        }
    });
    for (i, o) in out.into_iter().enumerate() {
        s.col[i] = o.0;
        s.hgt[i] = o.1;
        s.rough[i] = o.2.clamp(0.28, 0.8);
    }
    s.bump = 1.4;
    s
}

// ---- cloth and paint --------------------------------------------------------------------------

fn rug(d: Design, size: [f32; 2], seed: u32, w: usize) -> Sheet {
    let c = weave(d, size, seed);
    let step = size[0] / w as f32;
    let p = c.page(step);
    let mut s = Sheet::new(p.size[0], p.size[1], step);
    s.wrap = [false, false];
    for y in 0..p.size[1] {
        for x in 0..p.size[0] {
            let d = &p.dots[(p.size[1] - 1 - y) * p.size[0] + x];
            let i = y * p.size[0] + x;
            s.col[i] = if d.cover > 0.0 { scale(d.albedo, 1.18) } else { [0.42, 0.36, 0.27] };
            s.hgt[i] = d.height;
            s.rough[i] = d.rough;
        }
    }
    s.bump = 0.5;
    s.cavity = 0.35;
    s
}

/// One gore of the painted dome: `half` is its half width by height up the gore.
fn gore(style: Style, foot: f32, top: f32, tall: f32, seed: u32, w: usize, h: usize) -> Sheet {
    let n = 48;
    let half = |t: f32| lerp(foot, top, 1.0 - (t * 0.5 * PI).cos());
    let mut edge = Vec::new();
    for k in 0..=n {
        let t = k as f32 / n as f32;
        edge.push([half(t), t * tall]);
    }
    for k in (0..=n).rev() {
        let t = k as f32 / n as f32;
        edge.push([-half(t), t * tall]);
    }
    let web = Web { edge, root: [0.0, 0.0], heart: [0.0, tall], seed, note: 3 };
    let step = tall / h as f32;
    let page = paint_mural(&web, style).paint(step);
    let mut s = Sheet::new(w, h, step);
    s.wrap = [false, false];
    let mut metal = vec![0.0; w * h];
    // The gore is stretched to a rectangle: u runs from rib to rib at every height.
    for y in 0..h {
        let t = (h - 1 - y) as f32 / h as f32;
        for x in 0..w {
            let px = ((x as f32 + 0.5) / w as f32 * 2.0 - 1.0) * half(t) * 0.996;
            let py = t * tall;
            let i = (((px - page.from[0]) / step) as usize).min(page.size[0] - 1);
            let j = (((py - page.from[1]) / step) as usize).min(page.size[1] - 1);
            let d = &page.dots[j * page.size[0] + i];
            let k = y * w + x;
            s.col[k] = d.albedo;
            s.hgt[k] = d.height;
            s.rough[k] = d.rough;
            metal[k] = d.metal;
        }
    }
    s.metal = Some(metal);
    s.cavity = 0.3;
    s
}

/// A round floor of night-blue plaster and gold dust for the star island.
fn star_floor() -> Sheet {
    let n = 1024usize;
    let r = 3.4f32;
    let edge = (0..96).map(|k| { let a = k as f32 / 96.0 * TAU; [r * a.cos(), r * a.sin()] }).collect();
    let page = paint_mural(&Web { edge, root: [0.0, -r], heart: [0.0, 0.0], seed: 12, note: 5 }, Style::Night).paint(2.0 * r / n as f32);
    let mut s = Sheet::new(n, n, 2.0 * r / n as f32);
    s.wrap = [false, false];
    let mut metal = vec![0.0; n * n];
    for y in 0..n {
        for x in 0..n {
            let j = (n - 1 - y).min(page.size[1] - 1);
            let d = &page.dots[j * page.size[0] + x.min(page.size[0] - 1)];
            let k = y * n + x;
            s.col[k] = if d.cover > 0.0 { d.albedo } else { [0.02, 0.05, 0.19] };
            s.hgt[k] = d.height;
            s.rough[k] = if d.metal > 0.5 { d.rough } else { 0.32 };
            metal[k] = d.metal;
        }
    }
    s.metal = Some(metal);
    s
}

// ---- carved stone -----------------------------------------------------------------------------

/// Runs of moulding stacked in one sheet, 2 m long and 2 m tall. Row by row from the bottom:
/// rope, balls, roses, vine, a plain ogee, dentils, and flat dressed stone on top.
/// The table of rows is repeated in tools/blender/lib.py (TRIM).
fn trim() -> Sheet {
    let n = 1024usize;
    let size = 2.0f32;
    let step = size / n as f32;
    let mut s = Sheet::new(n, n, step);
    s.wrap = [true, false];
    let base: V = [0.52, 0.45, 0.35];
    // (from, to) in metres up the sheet
    let bands: [(f32, f32, Option<Band>); 7] = [
        (0.00, 0.14, Some(Band::Rope)),
        (0.14, 0.34, Some(Band::Balls)),
        (0.34, 0.64, Some(Band::Roses)),
        (0.64, 1.00, Some(Band::Vine)),
        (1.00, 1.20, None), // ogee
        (1.20, 1.40, None), // dentils
        (1.40, 2.00, None), // dressed stone
    ];
    for (b, (lo, hi, band)) in bands.iter().enumerate() {
        let wide = hi - lo;
        let r: Option<Relief> = band.map(|k| k.cut(wide * 0.90, size, 40 + b as u32, step));
        for y in 0..n {
            let up = (n - 1 - y) as f32 * step + 0.5 * step;
            if up < *lo || up >= *hi {
                continue;
            }
            let v = (up - lo) / wide;
            for x in 0..n {
                let i = y * n + x;
                let along = (x as f32 + 0.5) * step;
                let (u, w) = (x as f32 / n as f32, up / size);
                let fine = 0.0011 * fbm(u, w, 24, 5, 0.6, 3);
                let mut open = 1.0;
                let mut h = match b {
                    4 => 0.030 * (0.5 - 0.5 * (v * PI).cos()) + if v > 0.9 { 0.010 } else { 0.0 },
                    5 => {
                        let k = (along / size * 20.0).rem_euclid(1.0);
                        let tooth = smooth(0.16, 0.20, k) * smooth(0.84, 0.80, k) * smooth(0.16, 0.20, v) * smooth(0.96, 0.92, v);
                        open = lerp(0.55, 1.0, tooth);
                        0.035 * tooth
                    }
                    _ => 0.0,
                };
                if let Some(r) = &r {
                    let p = [along, (v - 0.5) * wide];
                    h = r.height(p);
                    open = r.at(p).open;
                }
                // a fillet between the bands
                let lip = smooth(0.05, 0.0, v.min(1.0 - v));
                if band.is_some() {
                    h = h.max(0.010 * lip);
                }
                s.hgt[i] = h + fine;
                let tone = 1.0 + 0.22 * fbm(u, w, 6, 5, 0.6, 21);
                let grime = mixv([0.50, 0.43, 0.36], [1.0; 3], open);
                s.col[i] = [0, 1, 2].map(|k| base[k] * tone * grime[k]);
                s.rough[i] = 0.80;
            }
        }
    }
    s.cavity = 0.35;
    s
}

/// A square of carved vine for spandrels, planters and the ends of the shelves.
fn panel() -> Sheet {
    let n = 1024usize;
    let size = 1.4f32;
    let step = size / n as f32;
    let edge = vec![[-0.5 * size, 0.0], [0.5 * size, 0.0], [0.5 * size, size], [-0.5 * size, size]];
    let r = Carved { edge, seed: 9 }.cut(Ornament::Vine, step);
    let mut s = Sheet::new(n, n, step);
    s.wrap = [false, false];
    for y in 0..n {
        for x in 0..n {
            let i = y * n + x;
            let p = [r.from[0] + (x as f32 + 0.5) * step, (n - 1 - y) as f32 * step];
            let c = r.at(p);
            let (u, v) = (x as f32 / n as f32, y as f32 / n as f32);
            s.hgt[i] = r.height(p);
            let grime = mixv([0.46, 0.40, 0.33], [1.0; 3], c.open);
            let tone = 1.0 + 0.2 * fbm(u, v, 5, 5, 0.6, 2);
            s.col[i] = [0.54, 0.47, 0.365].iter().zip(grime).map(|(a, b)| a * b * tone).collect::<Vec<_>>().try_into().unwrap();
            s.rough[i] = 0.82;
        }
    }
    s.bump = 0.8;
    s.cavity = 0.3;
    s
}
fn net() -> Sheet {
    let n = 1024usize;
    let size = 1.4f32;
    let step = size / n as f32;
    let edge = vec![[-0.5 * size - 0.2, -0.2], [0.5 * size + 0.2, -0.2], [0.5 * size + 0.2, size + 0.2], [-0.5 * size - 0.2, size + 0.2]];
    let r = Carved { edge, seed: 4 }.cut(Ornament::Net, step);
    let mut s = Sheet::new(n, n, step);
    s.wrap = [false, false];
    for y in 0..n {
        for x in 0..n {
            let i = y * n + x;
            let p = [-0.5 * size + (x as f32 + 0.5) * step, (n - 1 - y) as f32 * step];
            let c = r.at(p);
            s.hgt[i] = r.height(p);
            let grime = mixv([0.46, 0.40, 0.33], [1.0; 3], c.open);
            s.col[i] = [0.54 * grime[0], 0.47 * grime[1], 0.365 * grime[2]];
            s.rough[i] = 0.82;
        }
    }
    s.bump = 0.8;
    s.cavity = 0.3;
    s
}

// ---- bindings ---------------------------------------------------------------------------------

fn seg(p: [f32; 2], a: [f32; 2], b: [f32; 2]) -> f32 {
    let (pa, ba) = ([p[0] - a[0], p[1] - a[1]], [b[0] - a[0], b[1] - a[1]]);
    let t = ((pa[0] * ba[0] + pa[1] * ba[1]) / (ba[0] * ba[0] + ba[1] * ba[1])).clamp(0.0, 1.0);
    ((pa[0] - ba[0] * t).powi(2) + (pa[1] - ba[1] * t).powi(2)).sqrt()
}
/// Distance to the line of a pressed ornament, in units of its radius.
fn stamp(kind: u32, x: f32, y: f32) -> f32 {
    let (r, a) = (x.hypot(y), y.atan2(x));
    let petal = |n: f32, inner: f32, outer: f32| {
        let k = (a / TAU * n).round() * TAU / n;
        let (c, s) = (k.cos(), k.sin());
        let (u, v) = (x * c + y * s, y * c - x * s);
        let t = ((u - inner) / (outer - inner)).clamp(0.0, 1.0);
        v.abs() - (outer - inner) * 0.26 * (PI * t.powf(0.8)).sin() + if u < inner || u > outer { 0.05 + (u - u.clamp(inner, outer)).abs() } else { 0.0 }
    };
    match kind % 8 {
        0 => petal(8.0, 0.25, 0.95).min((r - 0.16).abs() - 0.05),
        1 => {
            // a star
            let n = 5.0;
            let k = ((a - PI / 2.0) / TAU * n).round() * TAU / n + PI / 2.0;
            let d = (a - k).abs();
            r - 0.9 / (1.0 + 2.1 * (d / (PI / n)).powf(0.8))
        }
        2 => (r - 0.75).abs().min((r - 0.55).abs() + 0.02).min(petal(6.0, 0.05, 0.5)) - 0.035,
        3 => {
            // a leaf on its stem
            let t = ((y + 0.9) / 1.8).clamp(0.0, 1.0);
            let w = 0.42 * (PI * t.powf(0.75)).sin();
            let rim = (x.abs() - w).abs() - 0.05;
            let vein = (((y - x.abs() * 0.8 + 2.0) * 3.2).rem_euclid(1.0) - 0.5).abs() * 0.3 - 0.03;
            let mid = x.abs() - 0.03;
            if t <= 0.0 || t >= 1.0 { 0.2 } else { rim.min(mid).min(if x.abs() < w { vein } else { 1.0 }) }
        }
        4 => {
            // a scallop
            let q = [x, y + 0.75];
            let (rr, aa) = (q[0].hypot(q[1]), q[0].atan2(q[1]));
            if aa.abs() < 1.05 { ((rr - 1.45 + 0.06 * (aa * 14.0).cos()).abs() - 0.045).min(((aa * 5.0).rem_euclid(1.0) - 0.5).abs() * rr * 0.36 - 0.035 + if rr > 1.4 { 1.0 } else { 0.0 }) } else { 0.3 }
        }
        5 => {
            // a crescent
            let d1 = r - 0.8;
            let d2 = (x - 0.36).hypot(y - 0.16) - 0.66;
            d1.max(-d2)
        }
        6 => {
            // a bird in one line
            let wing = (x * x / 0.8 + (y - 0.15 - 0.35 * x.abs()).powi(2) / 0.03).sqrt() * 0.17 - 0.17;
            let body = (x.powi(2) / 0.03 + (y + 0.1).powi(2) / 0.35).sqrt() * 0.17 - 0.17;
            wing.min(body)
        }
        _ => petal(4.0, 0.0, 1.0).min((r - 0.28).abs() - 0.04),
    }
}

const DYES: [V; 16] = [
    [0.235, 0.040, 0.030], [0.030, 0.060, 0.150], [0.050, 0.110, 0.055], [0.240, 0.130, 0.045],
    [0.115, 0.050, 0.030], [0.290, 0.215, 0.120], [0.045, 0.105, 0.120], [0.135, 0.035, 0.070],
    [0.080, 0.045, 0.030], [0.330, 0.105, 0.045], [0.070, 0.085, 0.035], [0.060, 0.050, 0.120],
    [0.380, 0.290, 0.180], [0.030, 0.085, 0.090], [0.185, 0.060, 0.025], [0.105, 0.085, 0.070],
];

/// 16 spines side by side on top (each 128x512), 8 covers below (each 256x512).
/// The same grid is read by the book shader: spine k is column k of the upper half.
fn bindings() -> Sheet {
    let (w, h) = (2048usize, 1024usize);
    let mut s = Sheet::new(w, h, 0.05 / 128.0);
    s.wrap = [false, false];
    let calf = hide("old leather").expect("hide");
    let mut out = vec![([0.0f32; 3], 0.0f32, 0.0f32, 0.0f32); w * h];
    par_rows(&mut out, w, |y, row| {
        for (x, o) in row.iter_mut().enumerate() {
            let spine = y < 512;
            let cell = if spine { x / 128 } else { x / 256 };
            let cw = if spine { 128.0 } else { 256.0 };
            let (u, v) = (((x as f32 + 0.5) / cw).fract(), 1.0 - ((y % 512) as f32 + 0.5) / 512.0);
            let dye = if spine { DYES[cell] } else { DYES[[0, 1, 2, 3, 6, 7, 11, 13][cell]] };
            let seed = (if spine { 100 } else { 300 }) + cell as u32;
            // metres on the binding: a spine is 5 cm of 21, a cover 15 cm of 21
            let (mw, mh) = if spine { (0.05, 0.21) } else { (0.15, 0.21) };
            let p = [u * mw + seed as f32, v * mh, 0.0];
            let k = skin(&calf, p, seed, mw / cw, 0.35);
            let mut c = scale(dye, k.tone);
            let mut hgt = k.height * 1.6;
            let mut rough = k.rough + 0.14;
            let mut gold = 0.0f32;
            // rubbing at the ends and the hinges
            let e = if spine { v.min(1.0 - v) / 0.05 } else { (u.min(1.0 - u) * 0.7).min(v.min(1.0 - v)) / 0.03 };
            let rub = smooth(1.4, 0.0, e + 0.9 * fbm(u, v, 9, 4, 0.5, seed));
            c = mixv(c, [0.30, 0.215, 0.135], 0.55 * rub);
            rough = lerp(rough, 0.8, 0.5 * rub);
            let worn = 0.5 + fbm(u, v, 14, 4, 0.4, seed ^ 9); // gold rubs away in patches
            let mut lay = |d: f32, soft: f32| gold = gold.max(smooth(soft, -soft, d) * smooth(0.02, 0.30, worn));
            if spine {
                let bands = [4u32, 5, 3, 5, 4, 0, 5, 4, 5, 3, 0, 4, 5, 4, 3, 5][cell] as f32;
                if bands > 0.0 {
                    for b in 0..bands as u32 {
                        let vb = (b as f32 + 1.0) / (bands + 1.0);
                        let d = (v - vb) * mh;
                        hgt += 0.0026 * (1.0 - (d / 0.0042).powi(2)).max(0.0).sqrt();
                        lay((d.abs() - 0.0068).abs() * 200.0 - 0.10, 0.09);
                    }
                    let f = (v * (bands + 1.0)).fract();
                    let b = (v * (bands + 1.0)).floor() as u32;
                    let pick = (cell as u32 * 5 + if b % 2 == 0 { 0 } else { 3 }) % 8;
                    let tall = mh / (bands + 1.0);
                    let r = (0.30 * tall).min(0.017);
                    let (px, py) = ((u - 0.5) * mw / r, (f - 0.5) * tall / r);
                    if cell % 3 != 2 || b == bands as u32 - 1 {
                        lay(stamp(pick, px, py), 0.10);
                    } else {
                        // a label of another leather
                        let q = ((px.abs() - 1.25).max(py.abs() - 0.8)).max(0.0);
                        if q <= 0.0 { c = scale([0.24, 0.05, 0.035], k.tone); }
                        lay((px.abs() - 1.25).max(py.abs() - 0.8).abs() - 0.04, 0.05);
                        lay(stamp(pick, px * 1.7, py * 1.7), 0.12);
                    }
                } else {
                    for vb in [0.10f32, 0.13, 0.87, 0.90] {
                        lay(((v - vb) * mh).abs() * 200.0 - 0.10, 0.08);
                    }
                    let (px, py) = ((u - 0.5) * mw / 0.016, (v - 0.5) * mh / 0.016);
                    lay(stamp(cell as u32, px, py), 0.10);
                    lay(((px.abs() + (py.abs() - 2.4).max(0.0)) - 0.5).abs() - 0.05, 0.05);
                }
                // the spine is round: fake a little of it for flat far spines
                c = scale(c, 0.72 + 0.28 * (PI * u).sin().powf(0.6));
            } else {
                let q = [(u - 0.5) * mw, (v - 0.5) * mh];
                let bx = |ix: f32, iy: f32| (q[0].abs() - (0.5 * mw - ix)).max(q[1].abs() - (0.5 * mh - iy));
                lay((bx(0.008, 0.008).abs() - 0.0009) * 900.0, 0.5);
                lay((bx(0.012, 0.012).abs() - 0.0004) * 900.0, 0.4);
                let corner = [q[0].abs() - 0.052, q[1].abs() - 0.082];
                lay(stamp(0, corner[0] / 0.012, corner[1] / 0.012), 0.10);
                let (x1, y1) = (q[0] / 0.036, q[1] / 0.036);
                lay(stamp(cell as u32, x1, y1), 0.06);
                let ell = ((q[0] / 0.050).powi(2) + (q[1] / 0.064).powi(2)).sqrt();
                lay(((ell - 1.0).abs() - 0.02) * 6.0, 0.10);
                for m in 0..24 {
                    let a = m as f32 / 24.0 * TAU;
                    lay((seg(q, [0.055 * a.cos(), 0.070 * a.sin()], [0.0585 * a.cos(), 0.0745 * a.sin()]) - 0.0008) * 700.0, 0.4);
                }
            }
            let c = mixv(c, [0.92, 0.62, 0.26], gold);
            hgt -= 0.0003 * gold;
            *o = (c, hgt, lerp(rough, 0.34, gold), gold);
        }
    });
    let mut metal = vec![0.0; w * h];
    for (i, o) in out.into_iter().enumerate() {
        s.col[i] = o.0;
        s.hgt[i] = o.1;
        s.rough[i] = o.2;
        metal[i] = o.3;
    }
    s.metal = Some(metal);
    s.bump = 1.2;
    s
}

/// Hammered brass, tileable: only its tone and dents, the shader makes it metal.
fn brass() -> Sheet {
    let n = 512usize;
    let mut s = Sheet::new(n, n, 0.5 / n as f32);
    let h = Field::from_fn(n, |x, y| {
        let (u, v) = (x as f32 / n as f32, y as f32 / n as f32);
        let c = mapsynth::noise::worley(u * 22.0, v * 22.0, 22, 22, 1.0, 1.0, 0.9, 5);
        0.0011 * smooth(0.0, 0.75, c.f1) + 0.0003 * fbm(u, v, 30, 3, 0.5, 2)
    });
    for i in 0..n * n {
        let (u, v) = ((i % n) as f32 / n as f32, (i / n) as f32 / n as f32);
        s.hgt[i] = h.d[i];
        let stain = smooth(0.05, 0.45, fbm(u, v, 4, 6, 0.55, 8));
        s.col[i] = mixv([0.86, 0.60, 0.27], [0.48, 0.30, 0.13], 0.75 * stain);
        s.rough[i] = lerp(0.24, 0.50, stain);
    }
    s.metal = Some(vec![1.0; n * n]);
    s
}

/// Leather or woven cloth in a pale tint, dyed later by the game.
fn stuff(m: Matter, size: f32) -> Sheet {
    let n = 512usize;
    let mut s = Sheet::new(n, n, size / n as f32);
    let mut out = vec![([0.0f32; 3], 0.0f32, 0.0f32); n * n];
    par_rows(&mut out, n, |y, row| {
        for (x, o) in row.iter_mut().enumerate() {
            // four copies folded together so that it repeats
            let (u, v) = ((x as f32 + 0.5) / n as f32, (y as f32 + 0.5) / n as f32);
            let at = |a: f32, b: f32| look(m, &At { p: [a * size, b * size, 0.01], n: [0.0, 0.0, 1.0], half: [9.0, 9.0, 0.01], seed: 5, px: size / n as f32, tint: Some([0.72; 3]), wear: 0.25, ..At::default() });
            let (wx, wy) = (smooth(0.85, 1.0, u), smooth(0.85, 1.0, v));
            let l = [at(u, v), at(u - 1.0, v), at(u, v - 1.0), at(u - 1.0, v - 1.0)];
            let k = [(1.0 - wx) * (1.0 - wy), wx * (1.0 - wy), (1.0 - wx) * wy, wx * wy];
            let f = |g: &dyn Fn(&mapsynth::solid::Look) -> f32| (0..4).map(|i| g(&l[i]) * k[i]).sum::<f32>();
            *o = ([f(&|l| l.albedo[0]), f(&|l| l.albedo[1]), f(&|l| l.albedo[2])], f(&|l| l.height), f(&|l| l.rough));
        }
    });
    for (i, o) in out.into_iter().enumerate() {
        s.col[i] = o.0;
        s.hgt[i] = o.1;
        s.rough[i] = o.2.clamp(0.25, 0.95);
    }
    s
}

fn main() {
    let mut args = std::env::args().skip(1);
    let out = PathBuf::from(args.next().expect("matgen OUT [name ...]"));
    std::fs::create_dir_all(&out).expect("out");
    let want: Vec<String> = args.collect();
    let list: Vec<(&str, fn() -> Sheet)> = vec![
        ("ashlar", ashlar_wall), ("flags", flags), ("setts", setts), ("mossstone", moss_stone), ("cliff", cliff), ("boulder", boulder),
        ("meadow", meadow), ("woodland", woodland), ("sand", sand), ("bark", bark),
        ("oak", || boards([1.0, 0.86, 0.70], 3, true)), ("walnut", || boards([0.52, 0.35, 0.235], 51, false)),
        ("rug_a", || rug(Design::Medallion, [2.4, 3.6], 1, 1024)), ("rug_b", || rug(Design::Blossom, [1.5, 4.6], 4, 512)),
        ("rug_c", || rug(Design::Star, [2.0, 3.0], 2, 768)),
        ("dome_night", || gore(Style::Night, 2.1, 0.62, 7.6, 21, 512, 1536)), ("dome_gild", || gore(Style::Gilded, 2.1, 2.1, 3.2, 6, 1024, 1024)),
        ("star_floor", star_floor), ("trim", trim), ("panel", panel), ("net", net), ("bindings", bindings), ("brass", brass), ("leather", || stuff(Matter::Leather, 0.25)), ("linen", || stuff(Matter::Linen, 0.10)),
    ];
    for (name, make) in list {
        if want.is_empty() || want.iter().any(|w| w == name) {
            make().write(&out, name);
        }
    }
}
