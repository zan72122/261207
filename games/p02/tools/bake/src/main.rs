//! `bake IN OUT RAYS`: light for lightmap texels and for loose points (vertices, books, probes).
//!
//! Three layers are kept apart so the game can mix any hour of the day from them:
//!   0 sky      light of an even sky (brighter overhead), with every bounce
//!   1 bounce   what sunlit surfaces give back (the sun itself is drawn live with shadow maps)
//!   2 lamps    lamp light, direct and bounced
//!
//! IN: u32 header length, JSON-free header of u32 counts, then raw little-endian arrays. See tools/model/world.py.
mod bvh;
use bvh::*;
use std::io::Read;
use std::sync::atomic::{AtomicUsize, Ordering};

struct In { w: usize, ntri: usize, npt: usize, nlamp: usize, sun: V, pos: Vec<f32>, nrm: Vec<f32>, luv: Vec<f32>, alb: Vec<f32>, kind: Vec<u32>, vid: Vec<u32>, pt: Vec<f32>, lamps: Vec<f32> }

fn read(path: &str) -> In {
    let mut b = Vec::new(); std::fs::File::open(path).expect("open").read_to_end(&mut b).expect("read");
    let mut at = 0usize;
    let mut u = |n: usize| { let v: Vec<u32> = b[at..at + n * 4].chunks_exact(4).map(|c| u32::from_le_bytes(c.try_into().unwrap())).collect(); at += n * 4; v };
    let h = u(4); let (w, t, p, l) = (h[0] as usize, h[1] as usize, h[2] as usize, h[3] as usize);
    let f = |v: Vec<u32>| v.into_iter().map(f32::from_bits).collect::<Vec<_>>();
    let sun = f(u(3)); let pos = f(u(t * 9)); let nrm = f(u(t * 9)); let luv = f(u(t * 6)); let alb = f(u(t)); let kind = u(t); let vid = u(t * 3); let pt = f(u(p * 6)); let lamps = f(u(l * 5));
    In { w, ntri: t, npt: p, nlamp: l, sun: norm([sun[0], sun[1], sun[2]]), pos, nrm, luv, alb, kind, vid, pt, lamps }
}

fn par<T: Send, F: Fn(usize, &mut T) + Sync>(data: &mut [T], f: F) {
    let n = std::thread::available_parallelism().map_or(4, |x| x.get()); let len = data.len(); let chunk = 512;
    let next = AtomicUsize::new(0); let ptr = data.as_mut_ptr() as usize; let f = &f; let next = &next;
    std::thread::scope(|s| { for _ in 0..n { s.spawn(move || loop {
        let a = next.fetch_add(chunk, Ordering::Relaxed); if a >= len { break; }
        // SAFETY: every index is handed out once, so no two threads touch the same element.
        for i in a..(a + chunk).min(len) { f(i, unsafe { &mut *(ptr as *mut T).add(i) }); }
    }); } });
}

#[inline] fn rnd(s: &mut u32) -> f32 { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; (*s >> 8) as f32 / 16_777_216.0 }
fn basis(n: V) -> (V, V) { let a = if n[1].abs() < 0.9 { [0.0, 1.0, 0.0] } else { [1.0, 0.0, 0.0] }; let t = norm(cross(a, n)); (t, cross(n, t)) }
fn sky(d: V) -> f32 { if d[1] > 0.0 { 0.72 + 0.42 * d[1] } else { 0.72 + 0.30 * d[1] } } // clouds below give light back too

const GLASS: u32 = 1; const HOLE: u32 = 2;

fn main() {
    let a: Vec<String> = std::env::args().collect(); let g = read(&a[1]); let rays: usize = a.get(3).and_then(|s| s.parse().ok()).unwrap_or(64);
    let t0 = std::time::Instant::now();
    let ids: Vec<u32> = (0..g.ntri as u32).filter(|&i| g.kind[i as usize] != HOLE).collect(); let bvh = Bvh::new(&g.pos, &ids);
    eprintln!("bvh {} tris {:.1?}", ids.len(), t0.elapsed());
    let v3 = |s: &[f32], i: usize| -> V { [s[i], s[i + 1], s[i + 2]] };
    // --- texels: which triangle covers them
    let w = g.w; let mut tex: Vec<Option<(V, V)>> = vec![None; w * w];
    for t in 0..g.ntri {
        if g.luv[t * 6] < 0.0 { continue; }
        let q: Vec<[f32; 2]> = (0..3).map(|k| [g.luv[t * 6 + k * 2] * w as f32, g.luv[t * 6 + k * 2 + 1] * w as f32]).collect();
        let (x0, x1) = (q.iter().map(|p| p[0]).fold(f32::MAX, f32::min) - 1.0, q.iter().map(|p| p[0]).fold(f32::MIN, f32::max) + 1.0); let (y0, y1) = (q.iter().map(|p| p[1]).fold(f32::MAX, f32::min) - 1.0, q.iter().map(|p| p[1]).fold(f32::MIN, f32::max) + 1.0);
        let det = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if det.abs() < 1e-9 { continue; }
        for y in (y0.max(0.0) as usize)..=(y1 as usize).min(w - 1) { for x in (x0.max(0.0) as usize)..=(x1 as usize).min(w - 1) {
            let (px, py) = (x as f32 + 0.5, y as f32 + 0.5);
            let u = ((px - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (py - q[0][1])) / det; let v = ((q[1][0] - q[0][0]) * (py - q[0][1]) - (px - q[0][0]) * (q[1][1] - q[0][1])) / det;
            let e = 0.75 / det.abs().sqrt(); let inside = u >= 0.0 && v >= 0.0 && u + v <= 1.0; if !(u > -e && v > -e && u + v < 1.0 + e) { continue; }
            if !inside && tex[y * w + x].is_some() { continue; }
            let (u, v) = (u.clamp(0.0, 1.0), v.clamp(0.0, 1.0)); let s = if u + v > 1.0 { u + v } else { 1.0 }; let (u, v) = (u / s, v / s);
            let mix = |a: &[f32]| add(add(mul(v3(a, t * 9), 1.0 - u - v), mul(v3(a, t * 9 + 3), u)), mul(v3(a, t * 9 + 6), v));
            tex[y * w + x] = Some((mix(&g.pos), norm(mix(&g.nrm))));
        } }
    }
    // --- one list of places: texels first, then points
    let cover: Vec<u32> = (0..(w * w) as u32).filter(|&i| tex[i as usize].is_some()).collect(); let nt = cover.len();
    let mut place: Vec<(V, V)> = cover.iter().map(|&i| tex[i as usize].unwrap()).collect(); place.extend((0..g.npt).map(|i| (v3(&g.pt, i * 6), norm(v3(&g.pt, i * 6 + 3)))));
    let mut slot = vec![u32::MAX; w * w]; for (k, &i) in cover.iter().enumerate() { slot[i as usize] = k as u32; }
    eprintln!("{} texels, {} points {:.1?}", nt, g.npt, t0.elapsed());
    // light passes glass, tinted; returns what is left of it
    let shadow = |o: V, d: V, tmax: f32| -> f32 { let (mut o, mut left, mut far) = (o, 1.0f32, tmax); for _ in 0..6 { match bvh.trace(o, d, far, false) { None => return left, Some(h) => { if g.kind[h.id as usize] != GLASS { return 0.0; } left *= 0.42; o = add(o, mul(d, h.t + 1e-3)); far -= h.t + 1e-3; } } } 0.0 };
    // --- light that comes straight
    let mut direct = vec![[0.0f32; 3]; place.len()];
    par(&mut direct, |i, o| {
        let (p, n) = place[i]; let q = add(p, mul(n, 0.012)); let nl = dot(n, g.sun); if nl > 0.0 { o[1] = nl * shadow(q, g.sun, 1e4); }
        let mut s = (i as u32).wrapping_mul(0x9E37_79B9) | 1; for _ in 0..4 { rnd(&mut s); }
        for l in 0..g.nlamp { let c = &g.lamps[l * 5..l * 5 + 5]; let d = sub([c[0], c[1], c[2]], q); let d2 = dot(d, d); let e = c[3] / (d2 + c[4] * c[4] * 2.0); if e < 0.0025 { continue; }
            let k = if d2 < 9.0 { 6 } else { 2 }; let mut sum = 0.0;
            for _ in 0..k { let j = norm([rnd(&mut s) - 0.5, rnd(&mut s) - 0.5, rnd(&mut s) - 0.5]); let d = add(d, mul(j, c[4] * 1.3)); let len = dot(d, d).sqrt(); let u = mul(d, 1.0 / len); let nl = dot(n, u); if nl <= 0.0 { continue; } if bvh.trace(q, u, (len - 0.02).max(0.01), true).is_none() { sum += nl; } }
            o[2] += e * sum / k as f32; }
    });
    eprintln!("direct {:.1?}", t0.elapsed());
    // --- bounces: gather, look up what the last round left at the place that was hit
    let nth = |t: usize, u: f32, v: f32, e: &Vec<[f32; 3]>| -> [f32; 3] {
        if g.luv[t * 6] >= 0.0 { let b = 1.0 - u - v; let x = (g.luv[t * 6] * b + g.luv[t * 6 + 2] * u + g.luv[t * 6 + 4] * v) * w as f32; let y = (g.luv[t * 6 + 1] * b + g.luv[t * 6 + 3] * u + g.luv[t * 6 + 5] * v) * w as f32; let s = slot[(y as usize).min(w - 1) * w + (x as usize).min(w - 1)]; if s == u32::MAX { [0.0; 3] } else { e[s as usize] } }
        else { let q = [1.0 - u - v, u, v]; let mut r = [0.0; 3]; for k in 0..3 { let c = e[nt + g.vid[t * 3 + k] as usize]; for j in 0..3 { r[j] += c[j] * q[k]; } } r }
    };
    let mut full = direct.clone(); let rounds = 3;
    for r in 0..rounds {
        let nr = if r + 1 == rounds { rays } else { (rays / 3).max(12) }; let prev = full.clone(); let mut next = vec![[0.0f32; 3]; place.len()];
        par(&mut next, |i, o| {
            let (p, n) = place[i]; let q = add(p, mul(n, 0.015)); let (t, b) = basis(n); let mut s = (i as u32).wrapping_mul(0x85EB_CA6B).wrapping_add(r as u32 * 977) | 1; for _ in 0..5 { rnd(&mut s); }
            let (ox, oy) = (rnd(&mut s), rnd(&mut s)); let mut sum = [0.0f32; 3];
            for k in 0..nr {
                let u1 = ((k as f32 + 0.5) / nr as f32 + ox).fract(); let u2 = (k as f32 * 0.618_034 + oy).fract() * std::f32::consts::TAU;
                let rr = u1.sqrt(); let d = add(add(mul(t, rr * u2.cos()), mul(b, rr * u2.sin())), mul(n, (1.0 - u1).max(0.0).sqrt()));
                let (mut org, mut left) = (q, 1.0f32);
                for _ in 0..4 { match bvh.trace(org, d, 1e4, false) {
                    None => { sum[0] += left * sky(d); break; }
                    Some(h) => { let t = h.id as usize; if g.kind[t] == GLASS { left *= 0.42; org = add(org, mul(d, h.t + 1e-3)); continue; }
                        let q = &g.nrm[t * 9..t * 9 + 3]; if dot([q[0], q[1], q[2]], d) > 0.35 && h.t < 0.05 { break; } // inside a wall
                        let c = nth(t, h.u, h.v, &prev); let al = g.alb[t]; for j in 0..3 { sum[j] += left * al * c[j]; } break; } } }
            }
            for j in 0..3 { o[j] = sum[j] / nr as f32; }
        });
        for i in 0..full.len() { full[i] = [next[i][0], next[i][1] + direct[i][1], next[i][2] + direct[i][2]]; }
        eprintln!("round {r}: {nr} rays {:.1?}", t0.elapsed());
        if r + 1 == rounds { for i in 0..full.len() { full[i][1] = next[i][1]; } } // the sun itself is drawn live
    }
    // --- calm the grain in the lightmap: neighbours that lie in the same plane
    let mut img: Vec<[f32; 3]> = vec![[-1.0; 3]; w * w]; for (k, &i) in cover.iter().enumerate() { img[i as usize] = full[k]; }
    for step in [1i32, 2, 3] {
        let src = img.clone(); par(&mut img, |i, o| {
            let Some((p, n)) = tex[i] else { return; }; let (x, y) = ((i % w) as i32, (i / w) as i32); let mut sum = [0.0f32; 3]; let mut ws = 0.0;
            for dy in -2..=2i32 { for dx in -2..=2i32 { let (xx, yy) = (x + dx * step, y + dy * step); if xx < 0 || yy < 0 || xx >= w as i32 || yy >= w as i32 { continue; } let j = yy as usize * w + xx as usize; let Some((p2, n2)) = tex[j] else { continue; };
                let nn = dot(n, n2); if nn < 0.8 { continue; } let e = sub(p2, p); let off = dot(e, n).abs(); let d2 = dot(e, e); if d2 > 0.5 { continue; }
                let c = src[j]; let here = src[i]; let mut rel = 0.0f32; for k in 0..3 { rel += ((c[k] - here[k]) / (here[k] + 0.03)).powi(2); }
                let wt = (-((dx * dx + dy * dy) as f32) * 0.28).exp() * (-off * 30.0).exp() * (-rel * 2.2).exp(); ws += wt; for k in 0..3 { sum[k] += c[k] * wt; } } }
            if ws > 0.0 { *o = sum.map(|s| s / ws); }
        });
    }
    // bleed into the gutters
    for _ in 0..4 { let src = img.clone(); par(&mut img, |i, o| { if o[0] >= 0.0 { return; } let (x, y) = ((i % w) as i32, (i / w) as i32); let mut s = [0.0f32; 3]; let mut c = 0.0; for (dx, dy) in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, 1), (-1, 1), (1, -1)] { let (xx, yy) = (x + dx, y + dy); if xx < 0 || yy < 0 || xx >= w as i32 || yy >= w as i32 { continue; } let q = src[yy as usize * w + xx as usize]; if q[0] >= 0.0 { for k in 0..3 { s[k] += q[k]; } c += 1.0; } } if c > 0.0 { *o = s.map(|v| v / c); } }); }
    let mut out: Vec<u8> = Vec::with_capacity((w * w + g.npt) * 12); for c in &img { for k in 0..3 { out.extend(c[k].max(0.0).to_le_bytes()); } } for c in &full[nt..] { for k in 0..3 { out.extend(c[k].to_le_bytes()); } }
    std::fs::write(&a[2], out).expect("write"); eprintln!("done {:.1?}", t0.elapsed());
}
