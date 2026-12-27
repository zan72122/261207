//! ブラウザの中で毎フレーム、陰関数からメッシュを抽出する（オフラインと同じ Marching Tetrahedra のコード）
use implicit::{live::*, mt::*, vec::*};
static mut V: Vec<f32> = Vec::new(); static mut I: Vec<u32> = Vec::new(); static mut EV: u32 = 0;
#[no_mangle] #[allow(static_mut_refs)]
pub extern "C" fn run(t: f32, flow: f32, k: f32, h: f32, ax: f32, ay: f32, az: f32) -> u32 {
    let f = Live::new(t, flow, k, v3(ax, ay, az)); let (lo, hi) = bounds(); let mut st = Stats::default(); let mut m = extract(&f, lo, hi, h, 1.12, &mut st);
    let e = h * 0.35; let cell = h * 6.; let r = par_local(&m.pos, cell, &f, h, |q, i| { let p = m.pos[i]; let a = q.d(p + v3(e, -e, -e)); let b = q.d(p + v3(-e, -e, e)); let c = q.d(p + v3(-e, e, -e)); let d = q.d(p + v3(e, e, e)); let g = v3(a - b - c + d, -a - b + c + d, -a + b - c + d) / (4. * e); let dd = (a + b + c + d) * 0.25; let s = dd / g.len2().max(0.2); (p - g * s.clamp(-0.4 * h, 0.4 * h), g.norm()) }); for (i, (p, n)) in r.into_iter().enumerate() { m.pos[i] = p; m.nrm[i] = n }
    unsafe { V.clear(); for (p, n) in m.pos.iter().zip(&m.nrm) { let s = n.x.abs() + n.y.abs() + n.z.abs(); let (mut x, mut y) = (n.x / s, n.y / s); if n.z < 0. { let a = (1. - y.abs()) * if x >= 0. { 1. } else { -1. }; let b = (1. - x.abs()) * if y >= 0. { 1. } else { -1. }; x = a; y = b } V.extend_from_slice(&[p.x, p.y, p.z, x, y]) } I = m.idx; EV = st.evals as u32; I.len() as u32 }
}
#[no_mangle] #[allow(static_mut_refs)] pub extern "C" fn vptr() -> *const f32 { unsafe { V.as_ptr() } }
#[no_mangle] #[allow(static_mut_refs)] pub extern "C" fn vlen() -> u32 { unsafe { V.len() as u32 } }
#[no_mangle] #[allow(static_mut_refs)] pub extern "C" fn iptr() -> *const u32 { unsafe { I.as_ptr() } }
#[no_mangle] pub extern "C" fn evals() -> u32 { unsafe { EV } }
