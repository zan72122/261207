// 比較実験用：泉の池の水を「すべて粒子」で解く版。MLS-MPM（二次の重み、密度から圧力を決める弱圧縮の流体）
// 1歩＝粒から格子へ1回、格子の更新、格子から粒へ1回。密度は粒へ戻すときに読み、次の歩で使う（散らばしを1回に減らす工夫）
#![no_std]
#![allow(static_mut_refs)]
use core::arch::wasm32::*;
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! { core::arch::wasm32::unreachable() }
const MAXN: usize = 160_000;
const MAXG: usize = 420_000;
const HALF: f32 = 6.0; // 計算する箱の半分の幅。池の外側の床（縁）も含む
#[repr(C, align(16))]
struct Buf<const N: usize>([f32; N]);
#[repr(C, align(16))]
struct UBuf<const N: usize>([u32; N]);
static mut X: Buf<{ MAXN * 4 }> = Buf([0.; MAXN * 4]); // 位置 xyz, 密度
static mut V: Buf<{ MAXN * 4 }> = Buf([0.; MAXN * 4]); // 速さ
static mut C: Buf<{ MAXN * 12 }> = Buf([0.; MAXN * 12]); // 速さの傾き（列3本）
static mut T: Buf<{ MAXN * 20 }> = Buf([0.; MAXN * 20]); // 並べかえの作業場
static mut G: Buf<{ MAXG * 4 }> = Buf([0.; MAXG * 4]); // 格子：運動量 xyz, 質量
static mut K: UBuf<{ MAXG + 1 }> = UBuf([0; MAXG + 1]);
static mut EM: Buf<64> = Buf([0.; 64]); // 吹き出し口：p.xyz, 広がり, v.xyz, 放射
static mut S: St = St { n: 0, nx: 0, ny: 0, nz: 0, dx: 0., inv: 0., vol: 0., k: 0., cur: 0, seed: 1, r: 5., level: 0., ped: 0. };
struct St { n: usize, nx: usize, ny: usize, nz: usize, dx: f32, inv: f32, vol: f32, k: f32, cur: usize, seed: u32, r: f32, level: f32, ped: f32 }
fn rnd(s: &mut u32) -> f32 { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; (*s & 0xffffff) as f32 / 16777216.0 }
fn sqrt(x: f32) -> f32 { f32x4_extract_lane::<0>(f32x4_sqrt(f32x4_splat(x))) }
#[no_mangle] pub extern "C" fn px() -> *const f32 { unsafe { X.0.as_ptr() } }
#[no_mangle] pub extern "C" fn pv() -> *const f32 { unsafe { V.0.as_ptr() } }
#[no_mangle] pub extern "C" fn pe() -> *mut f32 { unsafe { EM.0.as_mut_ptr() } }
#[no_mangle] pub extern "C" fn count() -> usize { unsafe { S.n } }
#[no_mangle] pub extern "C" fn cells() -> usize { unsafe { S.nx * S.ny * S.nz } }
// 座標：池の中心が原点、底が y=0。円い池（半径 r、深さ level）と、まん中の柱（半径 ped）
#[no_mangle] pub extern "C" fn init(dx: f32, sp: f32, r: f32, level: f32, height: f32, ped: f32, k: f32) -> usize { unsafe {
    let s = &mut S; s.dx = dx; s.inv = 1. / dx; s.r = r; s.level = level; s.ped = ped; s.vol = sp * sp * sp; s.k = k; s.nx = (2. * (HALF + 3. * dx) * s.inv) as usize + 2; s.nz = s.nx; s.ny = (height * s.inv) as usize + 5; if s.nx * s.ny * s.nz > MAXG { return 0; }
    let m = (r / sp) as i32 + 1; let my = (level / sp) as i32; let mut n = 0; let mut sd = 7u32;
    for j in 0..my { for i in -m..m { for q in -m..m { let x = (i as f32 + 0.5 + (rnd(&mut sd) - 0.5) * 0.3) * sp; let z = (q as f32 + 0.5 + (rnd(&mut sd) - 0.5) * 0.3) * sp; let d = sqrt(x * x + z * z); if d > r - sp * 0.5 || d < ped + sp * 0.5 || n >= MAXN { continue; } X.0[n * 4] = x; X.0[n * 4 + 1] = (j as f32 + 0.5) * sp; X.0[n * 4 + 2] = z; X.0[n * 4 + 3] = 1.; for a in 0..4 { V.0[n * 4 + a] = 0.; } for a in 0..12 { C.0[n * 12 + a] = 0.; } n += 1; } } }
    s.n = n; s.cur = 0; n } }
// 口 e から m 粒吹き出す。粒は、水面の近くで縁にいるもの（あふれた水）を回す
#[no_mangle] pub extern "C" fn emit(e: usize, m: usize) -> usize { unsafe {
    let s = &mut S; let mut done = 0; let mut tries = 0; while done < m && tries < s.n / 2 { tries += 1; let i = s.cur; s.cur = (s.cur + 1) % s.n; let (x, y, z) = (X.0[i * 4], X.0[i * 4 + 1], X.0[i * 4 + 2]); let d = x * x + z * z; if y > s.level + 0.02 || y < s.level * 0.25 || d < (s.r * 0.62) * (s.r * 0.62) { continue; }
        let q = &EM.0[e * 8..e * 8 + 8]; let a = rnd(&mut s.seed) * 6.28318; let (c, sn) = cs(a); let b = sqrt(rnd(&mut s.seed)); let j = 0.94 + 0.12 * rnd(&mut s.seed); if q[3] < 0. { let r = -q[3]; X.0[i * 4] = q[0] + c * r; X.0[i * 4 + 2] = q[2] + sn * r; } else { X.0[i * 4] = q[0] + c * b * q[3]; X.0[i * 4 + 2] = q[2] + sn * b * q[3]; } let adv = rnd(&mut s.seed) / 60.; X.0[i * 4] += q[4] * adv + c * q[7] * adv; X.0[i * 4 + 2] += q[6] * adv + sn * q[7] * adv; X.0[i * 4 + 1] = q[1] + q[5] * adv + (rnd(&mut s.seed) - 0.5) * 0.06; X.0[i * 4 + 3] = 1.; V.0[i * 4] = q[4] * j + c * q[7]; V.0[i * 4 + 1] = q[5] * j; V.0[i * 4 + 2] = q[6] * j + sn * q[7]; for a in 0..12 { C.0[i * 12 + a] = 0.; } done += 1; } done } }
fn cs(a: f32) -> (f32, f32) { let mut x = a - 3.14159265; let s0 = { let y = 1.27323954 * x - 0.405284735 * x * (if x < 0. { -x } else { x }); 0.225 * (y * (if y < 0. { -y } else { y }) - y) + y }; x += 1.57079633; if x > 3.14159265 { x -= 6.2831853; } let c0 = { let y = 1.27323954 * x - 0.405284735 * x * (if x < 0. { -x } else { x }); 0.225 * (y * (if y < 0. { -y } else { y }) - y) + y }; (-c0, -s0) }
// 近い粒を記憶の上でも近くに並べる（速さのため）
#[no_mangle] pub extern "C" fn sort() { unsafe {
    let s = &S; let nc = s.nx * s.ny * s.nz; for a in 0..=nc { K.0[a] = 0; } let o = HALF + 3. * s.dx; let cell = |i: usize| -> usize { let a = ((X.0[i * 4] + o) * s.inv) as usize; let b = (X.0[i * 4 + 1] * s.inv) as usize + 2; let c = ((X.0[i * 4 + 2] + o) * s.inv) as usize; ((c * s.ny + b) * s.nx + a).min(nc - 1) };
    for i in 0..s.n { K.0[cell(i) + 1] += 1; } for a in 0..nc { K.0[a + 1] += K.0[a]; } for i in 0..s.n { let c = cell(i); let j = K.0[c] as usize; K.0[c] += 1; for a in 0..4 { T.0[j * 20 + a] = X.0[i * 4 + a]; T.0[j * 20 + 4 + a] = V.0[i * 4 + a]; } for a in 0..12 { T.0[j * 20 + 8 + a] = C.0[i * 12 + a]; } }
    for i in 0..s.n { for a in 0..4 { X.0[i * 4 + a] = T.0[i * 20 + a]; V.0[i * 4 + a] = T.0[i * 20 + 4 + a]; } for a in 0..12 { C.0[i * 12 + a] = T.0[i * 20 + 8 + a]; } } } }
#[no_mangle] pub extern "C" fn step(dt: f32) { unsafe {
    let s = &S; let (nx, ny, nz) = (s.nx, s.ny, s.nz); let nc = nx * ny * nz; let g = G.0.as_mut_ptr(); core::ptr::write_bytes(g, 0, nc * 4); let o = HALF + 3. * s.dx; let oy = 2. * s.dx; let inv = s.inv; let org = f32x4(o, oy, o, 0.); let vinv = f32x4_splat(inv); let half = f32x4_splat(0.5);
    let k4 = 4. * inv * inv * dt; // 圧力の係数（質量は体積=1粒ぶんで1に正規化）
    macro_rules! w3 { ($fx:expr) => {{ let f = $fx; let a = f32x4_sub(f32x4_splat(1.5), f); let b = f32x4_sub(f, f32x4_splat(1.)); let c = f32x4_sub(f, half); [f32x4_mul(half, f32x4_mul(a, a)), f32x4_sub(f32x4_splat(0.75), f32x4_mul(b, b)), f32x4_mul(half, f32x4_mul(c, c))] }} }
    let mut i = 0; while i < s.n { let xp = v128_load(X.0.as_ptr().add(i * 4) as *const v128); let vp = v128_load(V.0.as_ptr().add(i * 4) as *const v128); let gp = f32x4_mul(f32x4_add(f32x4_replace_lane::<3>(xp, 0.), org), vinv); let base = f32x4_floor(f32x4_sub(gp, half)); let fx = f32x4_sub(gp, base); let w = w3!(fx); let b = i32x4_trunc_sat_f32x4(base); let (bx, by, bz) = (i32x4_extract_lane::<0>(b) as usize, i32x4_extract_lane::<1>(b) as usize, i32x4_extract_lane::<2>(b) as usize);
        let rho = f32x4_extract_lane::<3>(xp); let r2 = rho * rho; let p = s.k * (r2 * r2 * rho * r2 - 1.); let p = if p < 0. { 0. } else { p }; let st = -(-p) * k4 / (if rho > 0.2 { rho } else { 0.2 }) ; let c = C.0.as_ptr().add(i * 12) as *const v128; let c0 = f32x4_add(v128_load(c), f32x4(st, 0., 0., 0.)); let c1 = f32x4_add(v128_load(c.add(1)), f32x4(0., st, 0., 0.)); let c2 = f32x4_add(v128_load(c.add(2)), f32x4(0., 0., st, 0.));
        // 運動量 = w (v + C d)。d は格子点と粒の差
        let d0 = f32x4_mul(f32x4_neg(fx), f32x4_splat(s.dx)); let vv = f32x4_replace_lane::<3>(f32x4_add(vp, f32x4_add(f32x4_mul(c0, f32x4_splat(f32x4_extract_lane::<0>(d0))), f32x4_add(f32x4_mul(c1, f32x4_splat(f32x4_extract_lane::<1>(d0))), f32x4_mul(c2, f32x4_splat(f32x4_extract_lane::<2>(d0)))))), 1.); let (sx, sy, sz) = (f32x4_replace_lane::<3>(f32x4_mul(c0, f32x4_splat(s.dx)), 0.), f32x4_replace_lane::<3>(f32x4_mul(c1, f32x4_splat(s.dx)), 0.), f32x4_replace_lane::<3>(f32x4_mul(c2, f32x4_splat(s.dx)), 0.));
        let wx = [f32x4_extract_lane::<0>(w[0]), f32x4_extract_lane::<0>(w[1]), f32x4_extract_lane::<0>(w[2])]; let wy = [f32x4_extract_lane::<1>(w[0]), f32x4_extract_lane::<1>(w[1]), f32x4_extract_lane::<1>(w[2])]; let wz = [f32x4_extract_lane::<2>(w[0]), f32x4_extract_lane::<2>(w[1]), f32x4_extract_lane::<2>(w[2])];
        let mut vz = vv; for q in 0..3 { let mut vy = vz; for j in 0..3 { let ww = wz[q] * wy[j]; let ptr = g.add(((((bz + q) * ny) + by + j) * nx + bx) * 4) as *mut v128; let mut vx = vy; for a in 0..3 { v128_store(ptr.add(a), f32x4_add(v128_load(ptr.add(a)), f32x4_mul(vx, f32x4_splat(ww * wx[a])))); vx = f32x4_add(vx, sx); } vy = f32x4_add(vy, sy); } vz = f32x4_add(vz, sz); } i += 1; }
    // 格子：重さで割り、重力と壁
    let gr = f32x4(0., -9.8 * dt, 0., 0.); let r1 = s.r - 0.5 * s.dx; let r0 = s.ped; let rim = s.level + 0.12; for c in 0..nz { let z = c as f32 * s.dx - o; for a in 0..nx { let x = a as f32 * s.dx - o; let d2 = x * x + z * z; let wall = d2 > r1 * r1; let ped = d2 < r0 * r0; for b in 0..ny { let ptr = g.add(((c * ny + b) * nx + a) * 4) as *mut v128; let q = v128_load(ptr); let m = f32x4_extract_lane::<3>(q); if m > 1e-7 { let mut v = f32x4_add(f32x4_replace_lane::<3>(f32x4_div(q, f32x4_splat(m)), m), gr); if b <= 2 { v = f32x4_replace_lane::<1>(v, f32x4_extract_lane::<1>(v).max(0.)); } let ny_ = b as f32 * s.dx - oy; let wall = wall && ny_ < rim; if wall && ny_ > rim - 1.6 * s.dx { v = f32x4_replace_lane::<1>(v, f32x4_extract_lane::<1>(v).max(0.)); } if wall || (ped && ny_ < 2.6) { let d = sqrt(d2).max(1e-4); let (nx_, nz_) = (x / d, z / d); let vn = f32x4_extract_lane::<0>(v) * nx_ + f32x4_extract_lane::<2>(v) * nz_; if (wall && vn > 0.) || (ped && vn < 0.) { v = f32x4_sub(v, f32x4(vn * nx_, 0., vn * nz_, 0.)); } } v128_store(ptr, v); } } } }
    let bi = 4. * inv; let rl = s.r - 0.4 * s.dx; let (cx, cy) = ((nx - 4) as f32 * s.dx - o, (ny - 5) as f32 * s.dx); i = 0;
    while i < s.n { let xp = v128_load(X.0.as_ptr().add(i * 4) as *const v128); let gp = f32x4_mul(f32x4_add(f32x4_replace_lane::<3>(xp, 0.), org), vinv); let base = f32x4_floor(f32x4_sub(gp, half)); let fx = f32x4_sub(gp, base); let w = w3!(fx); let b = i32x4_trunc_sat_f32x4(base); let (bx, by, bz) = (i32x4_extract_lane::<0>(b) as usize, i32x4_extract_lane::<1>(b) as usize, i32x4_extract_lane::<2>(b) as usize); let wx = [f32x4_extract_lane::<0>(w[0]), f32x4_extract_lane::<0>(w[1]), f32x4_extract_lane::<0>(w[2])]; let wy = [f32x4_extract_lane::<1>(w[0]), f32x4_extract_lane::<1>(w[1]), f32x4_extract_lane::<1>(w[2])]; let wz = [f32x4_extract_lane::<2>(w[0]), f32x4_extract_lane::<2>(w[1]), f32x4_extract_lane::<2>(w[2])]; let (fx_, fy_, fz_) = (f32x4_extract_lane::<0>(fx), f32x4_extract_lane::<1>(fx), f32x4_extract_lane::<2>(fx));
        let zero = f32x4_splat(0.); let (mut v, mut b0, mut b1, mut b2) = (zero, zero, zero, zero); for q in 0..3 { for j in 0..3 { let ww = wz[q] * wy[j]; let ptr = g.add(((((bz + q) * ny) + by + j) * nx + bx) * 4) as *const v128; let a0 = f32x4_mul(v128_load(ptr), f32x4_splat(ww * wx[0])); let a1 = f32x4_mul(v128_load(ptr.add(1)), f32x4_splat(ww * wx[1])); let a2 = f32x4_mul(v128_load(ptr.add(2)), f32x4_splat(ww * wx[2])); let row = f32x4_add(a0, f32x4_add(a1, a2)); v = f32x4_add(v, row); b0 = f32x4_add(b0, f32x4_sub(f32x4_add(a1, f32x4_add(a2, a2)), f32x4_mul(row, f32x4_splat(fx_)))); b1 = f32x4_add(b1, f32x4_mul(row, f32x4_splat(j as f32 - fy_))); b2 = f32x4_add(b2, f32x4_mul(row, f32x4_splat(q as f32 - fz_))); } }
        let rho = f32x4_extract_lane::<3>(v) * s.vol * inv * inv * inv; let mut np = f32x4_add(xp, f32x4_mul(v, f32x4_splat(dt))); let c = C.0.as_mut_ptr().add(i * 12) as *mut v128; let bb = f32x4_splat(bi); v128_store(c, f32x4_mul(b0, bb)); v128_store(c.add(1), f32x4_mul(b1, bb)); v128_store(c.add(2), f32x4_mul(b2, bb)); let (mut x, mut y, mut z) = (f32x4_extract_lane::<0>(np), f32x4_extract_lane::<1>(np), f32x4_extract_lane::<2>(np)); if y < 0.2 * s.dx { y = 0.2 * s.dx; } if y > cy { y = cy; } let d2 = x * x + z * z; if d2 > rl * rl && y < rim { if y > rim - 0.25 { y = rim; } else { let k = rl / sqrt(d2); x *= k; z *= k; } } if !(x > -cx && x < cx) { x = 0.; } if !(z > -cx && z < cx) { z = 0.; } np = f32x4(x, y, z, rho); v128_store(X.0.as_mut_ptr().add(i * 4) as *mut v128, np); v128_store(V.0.as_mut_ptr().add(i * 4) as *mut v128, f32x4_replace_lane::<3>(v, 0.)); i += 1; } } }
