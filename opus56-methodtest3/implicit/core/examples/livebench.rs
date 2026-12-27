use implicit::{live::*, mt::*, vec::*};
fn main() { let (lo, hi) = bounds(); for h in [0.0055f32, 0.0065] { let f = Live::new(1., 1., 1., v3(0.9, 0.1, 0.1)); let mut st = Stats::default(); let m = extract(&f, lo, hi, h, 1.12, &mut st); println!("{:?} {}", st, m.pos.len()); } }
