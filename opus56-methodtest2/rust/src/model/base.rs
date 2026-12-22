//! MakeHuman CC0 基礎メッシュの読み込み・モーフ・骨格・細分割。形の判断は princess.rs 側で行う。
use crate::math::*;
use crate::mesh::*;
use rayon::prelude::*;
use std::collections::HashMap;
use std::io::Read;

pub const DATA: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/data/makehuman_cc0/");

pub fn gunzip(rel: &str) -> Vec<u8> {
    let p = format!("{DATA}{rel}");
    let f = std::fs::File::open(&p).unwrap_or_else(|e| panic!("{p}: {e}"));
    let mut v = vec![];
    flate2::read::GzDecoder::new(f).read_to_end(&mut v).expect("gz 展開");
    v
}
/// 灰色の部位マスク（1024²）
pub struct Mask(Vec<u8>);
impl Mask {
    pub fn load(n: &str) -> Mask {
        let v = gunzip(&format!("mask_{n}.gray.gz"));
        assert_eq!(v.len(), 1024 * 1024);
        Mask(v)
    }
    pub fn at(&self, u: f32, v: f32) -> f32 {
        let x = (u * 1024.0 - 0.5).clamp(0.0, 1022.99);
        let y = ((1.0 - v) * 1024.0 - 0.5).clamp(0.0, 1022.99);
        let (i, j) = (x as usize, y as usize);
        let g = |a: usize, b: usize| self.0[(j + b) * 1024 + i + a] as f32 / 255.0;
        lerp(lerp(g(0, 0), g(1, 0), x - i as f32), lerp(g(0, 1), g(1, 1), x - i as f32), y - j as f32)
    }
}

#[derive(Clone)]
enum Anchor {
    Mean(Vec<u32>),
}
#[derive(Clone)]
struct Bone {
    parent: Option<usize>,
    head: Anchor,
    tail: Anchor,
}
/// 基礎メッシュ。座標はメートル、+Y 上、+Z 正面、+X が本人の左。
#[derive(Clone)]
pub struct Human {
    pub v: Vec<V3>,
    pub uv: Vec<V2>,
    /// 体表の四角形（頂点, uv）
    pub quads: Vec<([u32; 4], [u32; 4])>,
    pub groups: HashMap<String, Vec<[u32; 4]>>,
    bones: Vec<Bone>,
    index: HashMap<String, usize>,
    /// 頂点ごとの (骨, 重み)
    skin: Vec<Vec<(u32, f32)>>,
}
/// 姿勢。骨ごとの世界変換。
#[derive(Clone)]
pub struct Pose {
    pub x: Vec<Xf>,
    head: Vec<V3>,
    tail: Vec<V3>,
    parent: Vec<Option<usize>>,
    index: HashMap<String, usize>,
}
impl Human {
    pub fn load() -> Human {
        let s = String::from_utf8(gunzip("base.obj.gz")).unwrap();
        let (mut v, mut uv, mut quads) = (vec![], vec![], vec![]);
        let mut groups: HashMap<String, Vec<[u32; 4]>> = HashMap::new();
        let mut g = String::new();
        for l in s.lines() {
            let mut it = l.split_ascii_whitespace();
            match it.next() {
                Some("v") => {
                    let a: Vec<f32> = it.map(|x| x.parse().unwrap()).collect();
                    v.push(v3(a[0], a[1], a[2]) * 0.1);
                }
                Some("vt") => {
                    let a: Vec<f32> = it.map(|x| x.parse().unwrap()).collect();
                    uv.push(v2(a[0], a[1]));
                }
                Some("g") => g = it.next().unwrap_or("").to_string(),
                Some("f") => {
                    let mut a = [0u32; 4];
                    let mut b = [0u32; 4];
                    for (k, t) in it.enumerate() {
                        let mut p = t.split('/');
                        a[k] = p.next().unwrap().parse::<u32>().unwrap() - 1;
                        b[k] = p.next().map_or(0, |x| x.parse::<u32>().unwrap() - 1);
                    }
                    if g == "body" {
                        quads.push((a, b));
                    }
                    groups.entry(g.clone()).or_default().push(a);
                }
                _ => {}
            }
        }
        let j: serde_json::Value = serde_json::from_slice(&gunzip("rig.json.gz")).unwrap();
        let arr = j.as_array().unwrap();
        let index: HashMap<String, usize> = arr.iter().enumerate().map(|(i, b)| (b["name"].as_str().unwrap().to_string(), i)).collect();
        let anchor = |a: &serde_json::Value| -> Anchor {
            match a[0].as_str().unwrap() {
                "c" => {
                    let mut ids: Vec<u32> = groups[a[1].as_str().unwrap()].iter().flatten().copied().collect();
                    ids.sort();
                    ids.dedup();
                    Anchor::Mean(ids)
                }
                "v" => Anchor::Mean(vec![a[1].as_u64().unwrap() as u32]),
                _ => Anchor::Mean(a[1].as_array().unwrap().iter().map(|x| x.as_u64().unwrap() as u32).collect()),
            }
        };
        let mut skin = vec![vec![]; v.len()];
        let bones = arr
            .iter()
            .enumerate()
            .map(|(i, b)| {
                for w in b["w"].as_array().unwrap() {
                    skin[w[0].as_u64().unwrap() as usize].push((i as u32, w[1].as_f64().unwrap() as f32));
                }
                Bone { parent: b["parent"].as_str().and_then(|p| index.get(p).copied()), head: anchor(&b["head"]), tail: anchor(&b["tail"]) }
            })
            .collect();
        for s in &mut skin {
            let t: f32 = s.iter().map(|x| x.1).sum();
            if t > 0.0 {
                s.iter_mut().for_each(|x| x.1 /= t);
            } else {
                s.push((index["root"] as u32, 1.0));
            }
        }
        Human { v, uv, quads, groups, bones, index, skin }
    }
    /// モーフを w 倍で足す。名前は targets/ からの相対（拡張子なし）
    pub fn morph(&mut self, name: &str, w: f32) {
        let s = String::from_utf8(gunzip(&format!("targets/{name}.target.gz"))).unwrap();
        for l in s.lines() {
            let mut it = l.split_ascii_whitespace();
            let Some(Ok(i)) = it.next().map(|x| x.parse::<usize>()) else { continue };
            let mut f = || it.next().and_then(|x| x.parse::<f32>().ok()).unwrap_or(0.0);
            let d = v3(f(), f(), f());
            self.v[i] += d * (0.1 * w);
        }
    }
    /// w>0 なら incr/up/out… の第2名、w<0 なら第1名を使う
    pub fn morph2(&mut self, base: &str, neg: &str, pos: &str, w: f32) {
        if w > 0.0 {
            self.morph(&format!("{base}-{pos}"), w)
        } else if w < 0.0 {
            self.morph(&format!("{base}-{neg}"), -w)
        }
    }
    fn anchor(&self, a: &Anchor) -> V3 {
        let Anchor::Mean(v) = a;
        v.iter().map(|&i| self.v[i as usize]).sum::<V3>() / v.len() as f32
    }
    pub fn center_of(&self, group: &str) -> V3 {
        let g = &self.groups[group];
        g.iter().flatten().map(|&i| self.v[i as usize]).sum::<V3>() / (g.len() * 4) as f32
    }
    pub fn rest_pose(&self) -> Pose {
        Pose {
            x: vec![Xf::ID; self.bones.len()],
            head: self.bones.iter().map(|b| self.anchor(&b.head)).collect(),
            tail: self.bones.iter().map(|b| self.anchor(&b.tail)).collect(),
            parent: self.bones.iter().map(|b| b.parent).collect(),
            index: self.index.clone(),
        }
    }
    /// 四角形メッシュ（体表）を取り出す
    pub fn body(&self) -> QuadMesh {
        QuadMesh {
            v: self.v[..self.used()].to_vec(),
            uv: self.uv.clone(),
            q: self.quads.iter().map(|q| q.0).collect(),
            quv: self.quads.iter().map(|q| q.1).collect(),
            w: self.skin[..self.used()].to_vec(),
            rest: self.v[..self.used()].to_vec(),
        }
    }
    fn used(&self) -> usize {
        self.quads.iter().flat_map(|q| q.0).max().unwrap() as usize + 1
    }
    pub fn skin_of(&self, i: usize) -> &[(u32, f32)] {
        &self.skin[i]
    }
}
impl Pose {
    pub fn id(&self, n: &str) -> usize {
        *self.index.get(n).unwrap_or_else(|| panic!("骨 {n} は無い"))
    }
    pub fn head(&self, n: &str) -> V3 {
        let i = self.id(n);
        self.x[i].p(self.head[i])
    }
    pub fn tail(&self, n: &str) -> V3 {
        let i = self.id(n);
        self.x[i].p(self.tail[i])
    }
    pub fn xf(&self, n: &str) -> Xf {
        self.x[self.id(n)]
    }
    /// 骨 n とその子孫へ世界変換 r を掛ける
    pub fn apply(&mut self, n: &str, r: &Xf) {
        let i = self.id(n);
        for k in 0..self.x.len() {
            let mut p = Some(k);
            while let Some(q) = p {
                if q == i {
                    self.x[k] = r.mul(&self.x[k]);
                    break;
                }
                p = self.parent[q];
            }
        }
    }
    /// 骨の付け根を中心に、世界軸 axis 回りに deg 度回す
    pub fn rot(&mut self, n: &str, axis: V3, deg: f32) {
        let r = Xf::rot_about(self.head(n), axis, deg.to_radians());
        self.apply(n, &r);
    }
    /// 骨の向きを d に向ける
    pub fn aim(&mut self, n: &str, tip: V3, d: V3) {
        let h = self.head(n);
        let m = M3::rot_between(tip - h, d);
        self.apply(n, &Xf { m, t: h - m.mulv(h) });
    }
    pub fn skin(&self, p: V3, w: &[(u32, f32)]) -> V3 {
        let mut o = V3::ZERO;
        for &(b, k) in w {
            o += self.x[b as usize].p(p) * k;
        }
        o
    }
}

/// Catmull-Clark 用の四角形メッシュ
#[derive(Clone)]
pub struct QuadMesh {
    pub v: Vec<V3>,
    pub uv: Vec<V2>,
    pub q: Vec<[u32; 4]>,
    pub quv: Vec<[u32; 4]>,
    /// 骨の重み。空にすれば以後の細分割で運ばない
    pub w: Vec<Vec<(u32, f32)>>,
    /// v と同じ規則で細分割される別の座標（変形前の位置）
    pub rest: Vec<V3>,
}
impl QuadMesh {
    /// 1段細分割。頂点の骨重みも同じ重みで配る
    pub fn subdivide(&self) -> QuadMesh {
        let nv = self.v.len();
        let nf = self.q.len();
        let mut edge: HashMap<(u32, u32), (u32, [u32; 2], u8)> = HashMap::with_capacity(nf * 2);
        let mut elist: Vec<(u32, u32)> = vec![];
        for (fi, q) in self.q.iter().enumerate() {
            for k in 0..4 {
                let (a, b) = (q[k], q[(k + 1) % 4]);
                let e = edge.entry((a.min(b), a.max(b))).or_insert_with(|| {
                    elist.push((a.min(b), a.max(b)));
                    (elist.len() as u32 - 1, [u32::MAX; 2], 0)
                });
                if (e.2 as usize) < 2 {
                    e.1[e.2 as usize] = fi as u32;
                }
                e.2 += 1;
            }
        }
        let smooth = |sv: &[V3]| -> Vec<V3> {
            let fp: Vec<V3> = self.q.iter().map(|q| q.iter().map(|&i| sv[i as usize]).sum::<V3>() * 0.25).collect();
            let mut fsum = vec![(V3::ZERO, 0u32); nv];
            for (fi, q) in self.q.iter().enumerate() {
                for &i in q {
                    fsum[i as usize].0 += fp[fi];
                    fsum[i as usize].1 += 1;
                }
            }
            let mut esum = vec![(V3::ZERO, 0u32); nv];
            let mut bsum = vec![(V3::ZERO, 0u32); nv];
            for &(a, b) in &elist {
                let m = (sv[a as usize] + sv[b as usize]) * 0.5;
                let edge_n = edge[&(a, b)].2;
                for i in [a, b] {
                    esum[i as usize].0 += m;
                    esum[i as usize].1 += 1;
                    if edge_n == 1 {
                        bsum[i as usize].0 += m;
                        bsum[i as usize].1 += 1;
                    }
                }
            }
            let mut v = Vec::with_capacity(nv + elist.len() + nf);
            for i in 0..nv {
                let p = sv[i];
                let n = fsum[i].1 as f32;
                v.push(if fsum[i].1 == 0 {
                    p
                } else if bsum[i].1 >= 2 {
                    p * 0.5 + bsum[i].0 / bsum[i].1 as f32 * 0.5
                } else {
                    (fsum[i].0 / n + esum[i].0 / esum[i].1 as f32 * 2.0 + p * (n - 3.0)) / n
                });
            }
            v.extend(elist.iter().map(|&(a, b)| {
                let e = &edge[&(a, b)];
                let m = sv[a as usize] + sv[b as usize];
                if e.2 == 2 { (m + fp[e.1[0] as usize] + fp[e.1[1] as usize]) * 0.25 } else { m * 0.5 }
            }));
            v.extend_from_slice(&fp);
            v
        };
        let mix = |ids: &[(u32, f32)]| -> Vec<(u32, f32)> {
            let mut o: Vec<(u32, f32)> = vec![];
            for &(i, k) in ids {
                for &(b, w) in &self.w[i as usize] {
                    if let Some(x) = o.iter_mut().find(|x| x.0 == b) { x.1 += w * k } else { o.push((b, w * k)) }
                }
            }
            if o.len() > 8 {
                o.sort_by(|a, b| b.1.total_cmp(&a.1));
                o.truncate(8);
                let s: f32 = o.iter().map(|x| x.1).sum();
                o.iter_mut().for_each(|x| x.1 /= s);
            }
            o
        };
        let v = smooth(&self.v);
        let rest = if self.rest.is_empty() { vec![] } else { smooth(&self.rest) };
        let w = if self.w.is_empty() {
            vec![]
        } else {
            let mut w = self.w.clone();
            w.par_extend(elist.par_iter().map(|&(a, b)| mix(&[(a, 0.5), (b, 0.5)])));
            w.par_extend(self.q.par_iter().map(|q| mix(&q.map(|i| (i, 0.25)))));
            w
        };
        // uv は面ごとに線形
        let mut uv = self.uv.clone();
        let mut euv: HashMap<(u32, u32), u32> = HashMap::new();
        let (mut q, mut quv) = (Vec::with_capacity(nf * 4), Vec::with_capacity(nf * 4));
        for fi in 0..nf {
            let f = self.q[fi];
            let t = self.quv[fi];
            let ei: [u32; 4] = std::array::from_fn(|k| {
                let (a, b) = (f[k], f[(k + 1) % 4]);
                nv as u32 + edge[&(a.min(b), a.max(b))].0
            });
            let et: [u32; 4] = std::array::from_fn(|k| {
                let (a, b) = (t[k], t[(k + 1) % 4]);
                *euv.entry((a.min(b), a.max(b))).or_insert_with(|| {
                    uv.push((self.uv[a as usize] + self.uv[b as usize]) * 0.5);
                    uv.len() as u32 - 1
                })
            });
            let ci = (nv + elist.len() + fi) as u32;
            uv.push(t.iter().fold(v2(0., 0.), |s, &i| s + self.uv[i as usize]) * 0.25);
            let ct = uv.len() as u32 - 1;
            for k in 0..4 {
                q.push([f[k], ei[k], ci, ei[(k + 3) % 4]]);
                quv.push([t[k], et[k], ct, et[(k + 3) % 4]]);
            }
        }
        QuadMesh { v, uv, q, quv, w, rest }
    }
    pub fn normals(&self) -> Vec<V3> {
        let mut n = vec![V3::ZERO; self.v.len()];
        for q in &self.q {
            let p = q.map(|i| self.v[i as usize]);
            let f = (p[2] - p[0]).cross(p[3] - p[1]);
            for &i in q {
                n[i as usize] += f;
            }
        }
        n.par_iter_mut().for_each(|x| *x = x.norm());
        n
    }
    /// 三角形化。UV の縫い目では頂点を複製し、attr[0..2]=uv、rest=変形前座標を付ける
    pub fn tris(&self) -> TriMesh {
        let n = self.normals();
        let mut m = TriMesh::new();
        let mut id: HashMap<(u32, u32), u32> = HashMap::with_capacity(self.v.len());
        for (q, t) in self.q.iter().zip(&self.quv) {
            let c: [u32; 4] = std::array::from_fn(|k| {
                *id.entry((q[k], t[k])).or_insert_with(|| {
                    m.v.push(self.v[q[k] as usize]);
                    m.n.push(n[q[k] as usize]);
                    m.rest.push(self.rest[q[k] as usize]);
                    let u = self.uv[t[k] as usize];
                    m.attr.push([u.x, u.y, 0.0, 0.0]);
                    m.v.len() as u32 - 1
                })
            });
            let v = |i: u32| m.v[i as usize];
            let [a, b, c, d] = c;
            if (v(a) - v(c)).len2() < (v(b) - v(d)).len2() { m.tri.extend([[a, b, c], [a, c, d]]) } else { m.tri.extend([[a, b, d], [b, c, d]]) }
        }
        m
    }
}
