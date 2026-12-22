//! 形状の置き場。鍵は「造形に関わるソースそのもの」のハッシュ＋格子の細かさ。
//! 造形コードを1文字でも変えれば必ず作り直しになり、古い形の混入が起きない。
use crate::mesh::*;
use std::io::{BufReader, BufWriter};
use std::time::Instant;

pub trait Blob: Sized {
    fn put(&self, w: &mut BufWriter<std::fs::File>) -> std::io::Result<()>;
    fn take(r: &mut BufReader<std::fs::File>) -> std::io::Result<Self>;
}
impl Blob for TriMesh {
    fn put(&self, w: &mut BufWriter<std::fs::File>) -> std::io::Result<()> {
        self.save(w)
    }
    fn take(r: &mut BufReader<std::fs::File>) -> std::io::Result<Self> {
        TriMesh::load(r)
    }
}
impl Blob for Curves {
    fn put(&self, w: &mut BufWriter<std::fs::File>) -> std::io::Result<()> {
        self.save(w)
    }
    fn take(r: &mut BufReader<std::fs::File>) -> std::io::Result<Self> {
        Curves::load(r)
    }
}
impl Blob for Vec<TriMesh> {
    fn put(&self, w: &mut BufWriter<std::fs::File>) -> std::io::Result<()> {
        use std::io::Write;
        w.write_all(&(self.len() as u64).to_le_bytes())?;
        self.iter().try_for_each(|m| m.save(w))
    }
    fn take(r: &mut BufReader<std::fs::File>) -> std::io::Result<Self> {
        use std::io::Read;
        let mut b = [0u8; 8];
        r.read_exact(&mut b)?;
        (0..u64::from_le_bytes(b)).map(|_| TriMesh::load(r)).collect()
    }
}
pub fn fnv(parts: &[&str], extra: &str) -> u64 {
    let mut h = 0xcbf2_9ce4_8422_2325u64;
    for p in parts.iter().chain([&extra]) {
        for b in p.bytes() {
            h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
        }
        h = h.rotate_left(7) ^ 0x55;
    }
    h
}
/// すべての造形が依存する土台。
/// （bvh_ray.rs を入れ忘れ、光線投射を直したのに古い髪を読み続けた事故のあと、土台は全部入れる）
const BASE: [&str; 8] = [include_str!("bvh.rs"), include_str!("bvh_ray.rs"), include_str!("cloth.rs"), include_str!("math.rs"), include_str!("mesh.rs"), include_str!("noise.rs"), include_str!("rng.rs"), include_str!("sdf.rs")];

/// 入力そのものの指紋。ソースを列挙するより確実なので、上流の形に依存する造形はこれを鍵に入れる
pub fn digest(v: &[crate::math::V3]) -> String {
    let mut h = 0xcbf2_9ce4_8422_2325u64;
    for p in v {
        for c in [p.x, p.y, p.z] {
            h = (h ^ u64::from(c.to_bits())).wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    format!("{h:016x}")
}
pub fn cached<T: Blob>(name: &str, src: &[&str], param: f32, f: impl FnOnce() -> T) -> T {
    let mut all = BASE.to_vec();
    all.extend_from_slice(src);
    let key = fnv(&all, &format!("{name} {param:.6}"));
    let path = format!("cache/{name}-{key:016x}.bin");
    if let Ok(fl) = std::fs::File::open(&path) {
        match T::take(&mut BufReader::with_capacity(1 << 20, fl)) {
            Ok(m) => return m,
            Err(e) => eprintln!("{path}: 読めないので作り直す ({e})"),
        }
    }
    let t = Instant::now();
    let m = f();
    eprintln!("  造形 {name}: {:.1}s", t.elapsed().as_secs_f32());
    let _ = std::fs::create_dir_all("cache");
    let tmp = format!("{path}.tmp{}", std::process::id());
    let ok = std::fs::File::create(&tmp).and_then(|fl| {
        let mut w = BufWriter::with_capacity(1 << 20, fl);
        m.put(&mut w)?;
        std::io::Write::flush(&mut w)
    });
    match ok.and_then(|_| std::fs::rename(&tmp, &path)) {
        Ok(()) => {}
        Err(e) => eprintln!("{path}: 保存できない ({e})"),
    }
    m
}
