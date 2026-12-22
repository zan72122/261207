#![allow(dead_code)]
#![allow(clippy::needless_range_loop, clippy::too_many_arguments, clippy::type_complexity)]
mod bvh;
mod bvh_ray;
mod cache;
mod check;
mod cloth;
mod color;
mod math;
mod mesh;
mod model;
mod noise;
mod preview;
mod render;
mod rng;
mod sdf;
mod simd;
mod stage;

/// 素朴な引数読み: --名前 値
pub struct Args(Vec<String>);
impl Args {
    pub fn get(&self, k: &str) -> Option<&str> {
        self.0.iter().position(|a| a == &format!("--{k}")).and_then(|i| self.0.get(i + 1)).map(|s| s.as_str())
    }
    pub fn num<T: std::str::FromStr>(&self, k: &str, d: T) -> T {
        self.get(k).map_or(d, |s| s.parse().unwrap_or_else(|_| panic!("--{k} の値が読めない: {s}")))
    }
    pub fn has(&self, k: &str) -> bool {
        self.0.iter().any(|a| a == &format!("--{k}"))
    }
}
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let cmd = a.first().cloned().unwrap_or_default();
    let args = Args(a);
    match cmd.as_str() {
        "preview" => preview::run(&args),
        "render" => stage::run(&args),
        "check" => check::run(&args),
        "develop" => stage::redevelop(&args),
        _ => eprintln!("使い方: icepalace preview --part head|... [--w 800 --h 1000 --spp 16 --yaw 0]"),
    }
}
