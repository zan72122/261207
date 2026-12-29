use igame::live::*; static mut IN: Vec<f32> = Vec::new(); static mut OUT: Option<Out> = None;
#[allow(static_mut_refs)] #[no_mangle] pub extern "C" fn buf() -> *mut f32 { unsafe { if IN.is_empty() { IN = vec![0.; 8192] } IN.as_mut_ptr() } }
#[allow(static_mut_refs)] #[no_mangle] pub extern "C" fn run_live(n: usize, h: f32) -> usize { unsafe { let o = OUT.get_or_insert_with(Out::default); let s = parse(&IN[..n]); run(&s, h, o); o.idx.len() } }
#[allow(static_mut_refs)] #[no_mangle] pub extern "C" fn vptr() -> *const u8 { unsafe { OUT.as_ref().unwrap().v.as_ptr() } }
#[allow(static_mut_refs)] #[no_mangle] pub extern "C" fn vlen() -> usize { unsafe { OUT.as_ref().unwrap().v.len() } }
#[allow(static_mut_refs)] #[no_mangle] pub extern "C" fn iptr() -> *const u32 { unsafe { OUT.as_ref().unwrap().idx.as_ptr() } }
