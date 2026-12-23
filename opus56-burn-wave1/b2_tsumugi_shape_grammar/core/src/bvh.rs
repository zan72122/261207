// 8分岐BVH（AVX2）。葉は三角形・糸（丸断面セグメント）・球を8個ずつ束ねて一度に判定する。
use crate::vec::*;
use rayon::prelude::*;
use std::arch::x86_64::*;
use std::sync::atomic::{AtomicUsize, Ordering};

#[repr(C, align(64))]
#[derive(Clone, Copy)]
pub struct Node8 { pub b: [[f32; 8]; 6], pub child: [u32; 8] }
pub const EMPTY: u32 = u32::MAX;
pub const LEAF: u32 = 1 << 31;

#[derive(Clone, Copy)]
pub struct Ref { pub lo: [f32; 3], pub hi: [f32; 3], pub id: u32, pub _p: u32 }

pub struct Tree { pub nodes: Vec<Node8>, pub leaves: Vec<[u32; 8]>, pub lo: V3, pub hi: V3 }

#[derive(Clone, Copy)]
struct Bx { lo: [f32; 3], hi: [f32; 3] }
impl Bx {
    const E: Bx = Bx { lo: [f32::MAX; 3], hi: [f32::MIN; 3] };
    #[inline(always)] fn add(&mut self, lo: &[f32; 3], hi: &[f32; 3]) { for k in 0..3 { self.lo[k] = self.lo[k].min(lo[k]); self.hi[k] = self.hi[k].max(hi[k]); } }
    #[inline(always)] fn join(&mut self, o: &Bx) { self.add(&o.lo, &o.hi) }
    #[inline(always)] fn area(&self) -> f32 { let d = [self.hi[0]-self.lo[0], self.hi[1]-self.lo[1], self.hi[2]-self.lo[2]]; if d[0] < 0.0 { 0.0 } else { d[0]*d[1]+d[1]*d[2]+d[2]*d[0] } }
}
const NB: usize = 16;
#[derive(Clone, Copy)]
struct Bins { b: [[Bx; NB]; 3], n: [[u32; NB]; 3] }

struct Shared { nodes: *mut Node8, leaves: *mut [u32; 8], nn: AtomicUsize, nl: AtomicUsize, capn: usize, capl: usize }
unsafe impl Sync for Shared {}

struct Range<'a> { r: &'a mut [Ref], bx: Bx }

fn bounds(r: &[Ref]) -> (Bx, Bx) {
    let f = |c: &[Ref]| { let mut b = Bx::E; let mut cb = Bx::E; for x in c { b.add(&x.lo, &x.hi); let m = [x.lo[0]+x.hi[0], x.lo[1]+x.hi[1], x.lo[2]+x.hi[2]]; cb.add(&m, &m); } (b, cb) };
    if r.len() > 65536 { r.par_chunks(32768).map(f).reduce(|| (Bx::E, Bx::E), |mut a, b| { a.0.join(&b.0); a.1.join(&b.1); a }) } else { f(r) }
}
fn split<'a>(rg: Range<'a>) -> (Range<'a>, Range<'a>) {
    let r = rg.r; let n = r.len();
    let (_, cb) = bounds(r);
    let ext = [cb.hi[0]-cb.lo[0], cb.hi[1]-cb.lo[1], cb.hi[2]-cb.lo[2]];
    let sc = [0, 1, 2].map(|k| if ext[k] > 1e-12 { NB as f32 * 0.9999 / ext[k] } else { 0.0 });
    let f = |c: &[Ref]| { let mut b = Bins { b: [[Bx::E; NB]; 3], n: [[0; NB]; 3] };
        for x in c { for k in 0..3 { let i = (((x.lo[k]+x.hi[k]-cb.lo[k])*sc[k]) as usize).min(NB-1); b.b[k][i].add(&x.lo, &x.hi); b.n[k][i] += 1; } } b };
    let bins = if n > 65536 { r.par_chunks(32768).map(f).reduce(|| Bins { b: [[Bx::E; NB]; 3], n: [[0; NB]; 3] }, |mut a, b| { for k in 0..3 { for i in 0..NB { a.b[k][i].join(&b.b[k][i]); a.n[k][i] += b.n[k][i]; } } a }) } else { f(r) };
    let mut best = (f32::MAX, 0usize, 0usize);
    for k in 0..3 { if sc[k] == 0.0 { continue; }
        let mut ra = [0.0f32; NB]; let mut rn = [0u32; NB]; let mut b = Bx::E; let mut c = 0;
        for i in (1..NB).rev() { b.join(&bins.b[k][i]); c += bins.n[k][i]; ra[i] = b.area(); rn[i] = c; }
        let mut b = Bx::E; let mut c = 0;
        for i in 0..NB-1 { b.join(&bins.b[k][i]); c += bins.n[k][i]; if c == 0 || rn[i+1] == 0 { continue; }
            // 葉は8個単位なので、束の数で費用を測る
            let cost = b.area() * ((c + 7) / 8) as f32 + ra[i+1] * ((rn[i+1] + 7) / 8) as f32 + 1e-3 * (b.area() * c as f32 + ra[i+1] * rn[i+1] as f32);
            if cost < best.0 { best = (cost, k, i); } }
    }
    let mid = if best.0 < f32::MAX {
        let (_, k, i) = best; let mut a = 0; let mut b = n;
        while a < b { let x = &r[a]; if (((x.lo[k]+x.hi[k]-cb.lo[k])*sc[k]) as usize).min(NB-1) <= i { a += 1; } else { b -= 1; r.swap(a, b); } } a
    } else { n / 2 };
    let mid = if mid == 0 || mid == n { n / 2 } else { mid };
    let (l, rr) = r.split_at_mut(mid);
    let bl = bounds(l).0; let br = bounds(rr).0;
    (Range { r: l, bx: bl }, Range { r: rr, bx: br })
}
fn rec(sh: &Shared, rg: Range, me: usize) {
    let mut v: Vec<Range> = Vec::with_capacity(8); v.push(rg);
    while v.len() < 8 {
        let mut bi = usize::MAX; let mut ba = -1.0;
        for (i, x) in v.iter().enumerate() { if x.r.len() > 8 { let a = x.bx.area() * (x.r.len() as f32).sqrt(); if a > ba { ba = a; bi = i; } } }
        if bi == usize::MAX { break; }
        let x = v.swap_remove(bi); let (l, r) = split(x); v.push(l); v.push(r);
    }
    let mut nd = Node8 { b: [[f32::NAN; 8]; 6], child: [EMPTY; 8] };
    let mut todo: Vec<(Range, usize)> = Vec::new();
    for (i, x) in v.into_iter().enumerate() {
        for k in 0..3 { nd.b[k][i] = x.bx.lo[k]; nd.b[k+3][i] = x.bx.hi[k]; }
        if x.r.len() <= 8 {
            let l = sh.nl.fetch_add(1, Ordering::Relaxed); assert!(l < sh.capl);
            let mut a = [EMPTY; 8]; for (j, q) in x.r.iter().enumerate() { a[j] = q.id; }
            unsafe { *sh.leaves.add(l) = a; } nd.child[i] = LEAF | l as u32;
        } else { let c = sh.nn.fetch_add(1, Ordering::Relaxed); assert!(c < sh.capn); nd.child[i] = c as u32; todo.push((x, c)); }
    }
    unsafe { *sh.nodes.add(me) = nd; }
    let big = todo.iter().map(|x| x.0.r.len()).sum::<usize>() > 4096;
    if big { todo.into_par_iter().for_each(|(x, c)| rec(sh, x, c)); } else { for (x, c) in todo { rec(sh, x, c); } }
}
pub fn build(mut refs: Vec<Ref>) -> Tree {
    let n = refs.len(); let (b, _) = bounds(&refs);
    let capn = n + 8; let capl = n + 8;
    let mut nodes: Vec<Node8> = Vec::with_capacity(capn); let mut leaves: Vec<[u32; 8]> = Vec::with_capacity(capl);
    let sh = Shared { nodes: nodes.as_mut_ptr(), leaves: leaves.as_mut_ptr(), nn: AtomicUsize::new(1), nl: AtomicUsize::new(0), capn, capl };
    if n > 0 { rec(&sh, Range { r: &mut refs, bx: b }, 0); } else { unsafe { *sh.nodes = Node8 { b: [[f32::NAN; 8]; 6], child: [EMPTY; 8] }; } }
    unsafe { nodes.set_len(sh.nn.load(Ordering::Relaxed)); leaves.set_len(sh.nl.load(Ordering::Relaxed)); }
    let nodes = nodes.as_slice().to_vec(); let leaves = leaves.as_slice().to_vec();
    Tree { nodes, leaves, lo: V3::from(b.lo), hi: V3::from(b.hi) }
}

#[repr(C, align(32))] #[derive(Clone, Copy)] pub struct TriB { pub d: [[f32; 8]; 9], pub id: [u32; 8] }
#[repr(C, align(32))] #[derive(Clone, Copy)] pub struct CurB { pub d: [[f32; 8]; 8], pub id: [u32; 8] }
#[repr(C, align(32))] #[derive(Clone, Copy)] pub struct SphB { pub d: [[f32; 8]; 4], pub id: [u32; 8] }

pub struct RayP { pub o: V3, pub d: V3, idx: [__m256; 3], oid: [__m256; 3], neg: [usize; 3], ox: [__m256; 3], dx: [__m256; 3] }
impl RayP {
    #[inline(always)] pub fn new(o: V3, d: V3) -> RayP { unsafe {
        let f = |x: f32| if x.abs() < 1e-20 { 1e20f32.copysign(x) } else { 1.0 / x };
        let i = v3(f(d.x), f(d.y), f(d.z)); let s = |x: f32| _mm256_set1_ps(x);
        RayP { o, d, idx: [s(i.x), s(i.y), s(i.z)], oid: [s(o.x*i.x), s(o.y*i.y), s(o.z*i.z)], neg: [(i.x < 0.0) as usize, (i.y < 0.0) as usize, (i.z < 0.0) as usize], ox: [s(o.x), s(o.y), s(o.z)], dx: [s(d.x), s(d.y), s(d.z)] }
    } }
}
#[derive(Clone, Copy)]
pub struct Loc { pub t: f32, pub id: u32, pub u: f32, pub v: f32 }

pub trait Block { fn hit(&self, r: &RayP, tmin: f32, h: &mut Loc) -> bool; }

#[inline(always)] unsafe fn ld(a: &[f32; 8]) -> __m256 { _mm256_load_ps(a.as_ptr()) }
#[inline(always)] unsafe fn pick(mask: __m256, t: __m256, h: &mut Loc, id: &[u32; 8], u: __m256, v: __m256) -> bool {
    let mut m = _mm256_movemask_ps(mask); if m == 0 { return false; }
    #[repr(align(32))] struct A([f32; 8]);
    let mut ta = A([0.0; 8]); let mut ua = A([0.0; 8]); let mut va = A([0.0; 8]);
    _mm256_store_ps(ta.0.as_mut_ptr(), t); _mm256_store_ps(ua.0.as_mut_ptr(), u); _mm256_store_ps(va.0.as_mut_ptr(), v);
    let mut any = false;
    while m != 0 { let i = m.trailing_zeros() as usize; m &= m - 1; if ta.0[i] < h.t { h.t = ta.0[i]; h.id = id[i]; h.u = ua.0[i]; h.v = va.0[i]; any = true; } }
    any
}
impl Block for TriB {
    #[inline(always)] fn hit(&self, r: &RayP, tmin: f32, h: &mut Loc) -> bool { unsafe {
        let (e1x, e1y, e1z, e2x, e2y, e2z) = (ld(&self.d[3]), ld(&self.d[4]), ld(&self.d[5]), ld(&self.d[6]), ld(&self.d[7]), ld(&self.d[8]));
        let (dx, dy, dz) = (r.dx[0], r.dx[1], r.dx[2]);
        let px = _mm256_fmsub_ps(dy, e2z, _mm256_mul_ps(dz, e2y));
        let py = _mm256_fmsub_ps(dz, e2x, _mm256_mul_ps(dx, e2z));
        let pz = _mm256_fmsub_ps(dx, e2y, _mm256_mul_ps(dy, e2x));
        let det = _mm256_fmadd_ps(e1x, px, _mm256_fmadd_ps(e1y, py, _mm256_mul_ps(e1z, pz)));
        let inv = _mm256_div_ps(_mm256_set1_ps(1.0), det);
        let tx = _mm256_sub_ps(r.ox[0], ld(&self.d[0])); let ty = _mm256_sub_ps(r.ox[1], ld(&self.d[1])); let tz = _mm256_sub_ps(r.ox[2], ld(&self.d[2]));
        let u = _mm256_mul_ps(inv, _mm256_fmadd_ps(tx, px, _mm256_fmadd_ps(ty, py, _mm256_mul_ps(tz, pz))));
        let qx = _mm256_fmsub_ps(ty, e1z, _mm256_mul_ps(tz, e1y));
        let qy = _mm256_fmsub_ps(tz, e1x, _mm256_mul_ps(tx, e1z));
        let qz = _mm256_fmsub_ps(tx, e1y, _mm256_mul_ps(ty, e1x));
        let v = _mm256_mul_ps(inv, _mm256_fmadd_ps(dx, qx, _mm256_fmadd_ps(dy, qy, _mm256_mul_ps(dz, qz))));
        let t = _mm256_mul_ps(inv, _mm256_fmadd_ps(e2x, qx, _mm256_fmadd_ps(e2y, qy, _mm256_mul_ps(e2z, qz))));
        let e = _mm256_set1_ps(-1e-6);
        let m = _mm256_and_ps(_mm256_and_ps(_mm256_cmp_ps::<_CMP_GE_OQ>(u, e), _mm256_cmp_ps::<_CMP_GE_OQ>(v, e)),
            _mm256_and_ps(_mm256_cmp_ps::<_CMP_LE_OQ>(_mm256_add_ps(u, v), _mm256_set1_ps(1.000001)),
            _mm256_and_ps(_mm256_cmp_ps::<_CMP_GT_OQ>(t, _mm256_set1_ps(tmin)), _mm256_cmp_ps::<_CMP_LT_OQ>(t, _mm256_set1_ps(h.t)))));
        pick(m, t, h, &self.id, u, v)
    } }
}
impl Block for CurB {
    /// 視線と糸の軸の最接近点で判定。u=軸方向位置, v=断面内の横ずれ(-1..1)
    #[inline(always)] fn hit(&self, r: &RayP, tmin: f32, h: &mut Loc) -> bool { unsafe {
        let s = |x: f32| _mm256_set1_ps(x);
        let (ax, ay, az, ra) = (ld(&self.d[0]), ld(&self.d[1]), ld(&self.d[2]), ld(&self.d[3]));
        let (bx, by, bz, rb) = (ld(&self.d[4]), ld(&self.d[5]), ld(&self.d[6]), ld(&self.d[7])); // b は差分
        let (dx, dy, dz) = (r.dx[0], r.dx[1], r.dx[2]);
        let (wx, wy, wz) = (_mm256_sub_ps(ax, r.ox[0]), _mm256_sub_ps(ay, r.ox[1]), _mm256_sub_ps(az, r.ox[2]));
        let dt = |a: __m256, b: __m256, c: __m256, d: __m256, e: __m256, f: __m256| _mm256_fmadd_ps(a, d, _mm256_fmadd_ps(b, e, _mm256_mul_ps(c, f)));
        let bb = dt(bx, by, bz, bx, by, bz); let bd = dt(bx, by, bz, dx, dy, dz); let wd = dt(wx, wy, wz, dx, dy, dz); let wb = dt(wx, wy, wz, bx, by, bz);
        // d は単位長
        let den = _mm256_max_ps(_mm256_fnmadd_ps(bd, bd, bb), _mm256_mul_ps(bb, s(1e-7)));
        let u = _mm256_div_ps(_mm256_fmsub_ps(bd, wd, wb), den);
        let u = _mm256_min_ps(_mm256_max_ps(u, s(0.0)), s(1.0));
        let (cx, cy, cz) = (_mm256_fmadd_ps(u, bx, wx), _mm256_fmadd_ps(u, by, wy), _mm256_fmadd_ps(u, bz, wz));
        let tc = dt(cx, cy, cz, dx, dy, dz);
        let (qx, qy, qz) = (_mm256_fnmadd_ps(tc, dx, cx), _mm256_fnmadd_ps(tc, dy, cy), _mm256_fnmadd_ps(tc, dz, cz));
        let d2 = dt(qx, qy, qz, qx, qy, qz);
        let rr = _mm256_fmadd_ps(u, _mm256_sub_ps(rb, ra), ra); let r2 = _mm256_mul_ps(rr, rr);
        let t = _mm256_sub_ps(tc, _mm256_sqrt_ps(_mm256_max_ps(_mm256_sub_ps(r2, d2), s(0.0))));
        // 糸の中から出る光線の自己交差を避ける：視点側の面だけ採る
        let m = _mm256_and_ps(_mm256_cmp_ps::<_CMP_LT_OQ>(d2, r2), _mm256_and_ps(_mm256_cmp_ps::<_CMP_GT_OQ>(t, s(tmin)), _mm256_cmp_ps::<_CMP_LT_OQ>(t, s(h.t))));
        if _mm256_movemask_ps(m) == 0 { return false; }
        // 横ずれの符号： (d × b)・q
        let sx = _mm256_fmsub_ps(dy, bz, _mm256_mul_ps(dz, by)); let sy = _mm256_fmsub_ps(dz, bx, _mm256_mul_ps(dx, bz)); let sz = _mm256_fmsub_ps(dx, by, _mm256_mul_ps(dy, bx));
        let sg = dt(sx, sy, sz, qx, qy, qz);
        let hh = _mm256_div_ps(_mm256_sqrt_ps(d2), _mm256_max_ps(rr, s(1e-12)));
        let hh = _mm256_or_ps(hh, _mm256_andnot_ps(sg, s(-0.0))); // q は光線→軸なので符号を返す
        pick(m, t, h, &self.id, u, hh)
    } }
}
impl Block for SphB {
    #[inline(always)] fn hit(&self, r: &RayP, tmin: f32, h: &mut Loc) -> bool { unsafe {
        let s = |x: f32| _mm256_set1_ps(x);
        let (wx, wy, wz) = (_mm256_sub_ps(ld(&self.d[0]), r.ox[0]), _mm256_sub_ps(ld(&self.d[1]), r.ox[1]), _mm256_sub_ps(ld(&self.d[2]), r.ox[2]));
        let ra = ld(&self.d[3]);
        let tc = _mm256_fmadd_ps(wx, r.dx[0], _mm256_fmadd_ps(wy, r.dx[1], _mm256_mul_ps(wz, r.dx[2])));
        let (qx, qy, qz) = (_mm256_fnmadd_ps(tc, r.dx[0], wx), _mm256_fnmadd_ps(tc, r.dx[1], wy), _mm256_fnmadd_ps(tc, r.dx[2], wz));
        let d2 = _mm256_fmadd_ps(qx, qx, _mm256_fmadd_ps(qy, qy, _mm256_mul_ps(qz, qz)));
        let k = _mm256_fmsub_ps(ra, ra, d2); let ok = _mm256_cmp_ps::<_CMP_GT_OQ>(k, s(0.0));
        if _mm256_movemask_ps(ok) == 0 { return false; }
        let sq = _mm256_sqrt_ps(_mm256_max_ps(k, s(0.0)));
        let t0 = _mm256_sub_ps(tc, sq); let t1 = _mm256_add_ps(tc, sq);
        let near = _mm256_cmp_ps::<_CMP_GT_OQ>(t0, s(tmin)); let t = _mm256_blendv_ps(t1, t0, near);
        let m = _mm256_and_ps(ok, _mm256_and_ps(_mm256_cmp_ps::<_CMP_GT_OQ>(t, s(tmin)), _mm256_cmp_ps::<_CMP_LT_OQ>(t, s(h.t))));
        pick(m, t, h, &self.id, s(0.0), s(0.0))
    } }
}
/// 走査。ANY=true なら最初の命中で打ち切る。visit は葉番号を受けて命中の有無を返す。
#[inline(always)]
pub fn walk<const ANY: bool, F: FnMut(u32, &mut Loc) -> bool>(nodes: &[Node8], r: &RayP, tmin: f32, h: &mut Loc, mut visit: F) -> bool { unsafe {
    let mut st: [(u32, f32); 256] = std::mem::MaybeUninit::uninit().assume_init();
    let mut sp = 1; st[0] = (0, tmin); let mut any = false;
    let tm = _mm256_set1_ps(tmin);
    #[repr(align(32))] struct A([f32; 8]);
    while sp > 0 {
        sp -= 1; let (c, tn) = st[sp]; if tn >= h.t { continue; }
        if c & LEAF != 0 { if visit(c & !LEAF, h) { any = true; if ANY { return true; } } continue; }
        let nd = nodes.get_unchecked(c as usize);
        let f = |k: usize, far: usize| { let i = k + 3 * (r.neg[k] ^ far); _mm256_fmsub_ps(ld(&nd.b[i]), r.idx[k], r.oid[k]) };
        let tn = _mm256_max_ps(_mm256_max_ps(f(0, 0), f(1, 0)), _mm256_max_ps(f(2, 0), tm));
        let tf = _mm256_mul_ps(_mm256_min_ps(_mm256_min_ps(f(0, 1), f(1, 1)), _mm256_min_ps(f(2, 1), _mm256_set1_ps(h.t))), _mm256_set1_ps(1.000001));
        // NaN の空き枠は比較で落ちる
        let ch = _mm256_loadu_si256(nd.child.as_ptr() as *const __m256i);
        let em = _mm256_castsi256_ps(_mm256_cmpeq_epi32(ch, _mm256_set1_epi32(-1)));
        let mut m = _mm256_movemask_ps(_mm256_andnot_ps(em, _mm256_cmp_ps::<_CMP_LE_OQ>(tn, tf)));
        if m == 0 { continue; }
        let mut ta = A([0.0; 8]); _mm256_store_ps(ta.0.as_mut_ptr(), tn);
        let base = sp;
        while m != 0 { let i = m.trailing_zeros() as usize; m &= m - 1;
            let t = ta.0[i]; let mut j = sp; while j > base && st[j-1].1 < t { st[j] = st[j-1]; j -= 1; } st[j] = (nd.child[i], t); sp += 1; }
        debug_assert!(sp < 248);
    }
    any
} }
