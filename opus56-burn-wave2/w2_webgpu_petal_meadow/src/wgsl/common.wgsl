// ===== 共通：大域変数・地形・分布規則・風・照明 =====
struct Globals {
  viewProj: mat4x4f, invViewProj: mat4x4f, view: mat4x4f,
  sh0: mat4x4f, sh1: mat4x4f, sh2: mat4x4f,
  eye: vec4f,      // xyz, 時刻(秒)
  sun: vec4f,      // 太陽への方向, 強さ
  sunCol: vec4f, skyCol: vec4f, horCol: vec4f, gndCol: vec4f,
  wind: vec4f,     // 風下の向き xz, 平均風速 m/s, 突風の強さ 0..1
  scroll: vec4f,   // 突風模様の移動量 xz, 細かい揺れの位相, 雲影の移動量
  misc: vec4f,     // 霞の強さ, 露光, 1画素の角度(rad), 望遠係数
  res: vec4f,      // 幅, 高さ, 花びらの最小画素, デバッグ
  princess: vec4f, // 足元 xyz, 表示 0/1
  dep: vec4f,      // 堆積格子の原点 xz, 1マス, 分割数
  sh3: mat4x4f,    // 丘陵全体の粗い影
};
struct Species { cin: vec4f, cout: vec4f, core: vec4f, shape: vec4f, stem: vec4f }; // shape: 花弁数,長さ,幅,すぼまり / stem: 高さ,型,葉,頭の傾き
struct Parcel { a: vec4f, s: vec4f }; // a: 角度,畝幅,畝間,ずれ / s: 種1,種2,種3,種の数
@group(0) @binding(0) var<uniform> G: Globals;
@group(0) @binding(1) var hA: texture_2d<f32>;
@group(0) @binding(2) var hB: texture_2d<f32>;
@group(0) @binding(3) var f0T: texture_2d<f32>;
@group(0) @binding(4) var f1T: texture_2d<f32>;
@group(0) @binding(5) var f2T: texture_2d<f32>;
@group(0) @binding(6) var flowT: texture_2d<f32>;
@group(0) @binding(7) var<uniform> PARC: array<Parcel, 256>;
@group(0) @binding(8) var<uniform> SPEC: array<Species, 16>;
@group(0) @binding(9) var smpC: sampler;
@group(0) @binding(10) var smpR: sampler;
@group(0) @binding(11) var noiseT: texture_2d<f32>;
@group(0) @binding(12) var skyT: texture_2d<f32>;
@group(0) @binding(13) var shT: texture_depth_2d_array;
@group(0) @binding(14) var smpS: sampler_comparison;
@group(0) @binding(15) var<storage, read> DEP: array<u32>;

const PI = 3.14159265; const TAU = 6.2831853;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn pcg(v: u32) -> u32 { let s = v * 747796405u + 2891336453u; let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
fn u01(h: u32) -> f32 { return f32(h >> 8u) / 16777216.0; }
fn hash4(a: u32) -> vec4f { let x = pcg(a); let y = pcg(x); let z = pcg(y); let w = pcg(z); return vec4f(u01(x), u01(y), u01(z), u01(w)); }
// 滑らかな雑音4本を1回の標本化で得る（1単位=1格子、64周期）
fn tn(p: vec2f) -> vec4f { return textureSampleLevel(noiseT, smpR, p / 64.0, 0.0); }
fn rot2(p: vec2f, a: f32) -> vec2f { let c = cos(a); let s = sin(a); return vec2f(c * p.x - s * p.y, s * p.x + c * p.y); }

// ---- 高さ（JS の bspl と同じ二次Bスプライン）。戻り値 (dh/dx, dh/dz, h)
fn bsplA(p: vec2f) -> vec3f {
  let u = (p + 1024.0) / 2.0 - 0.5; let i = vec2i(round(u)); let a = u - vec2f(i);
  let wx = vec3f(0.5 * (0.5 - a.x) * (0.5 - a.x), 0.75 - a.x * a.x, 0.5 * (0.5 + a.x) * (0.5 + a.x)); let dx = vec3f(a.x - 0.5, -2.0 * a.x, a.x + 0.5);
  let wz = vec3f(0.5 * (0.5 - a.y) * (0.5 - a.y), 0.75 - a.y * a.y, 0.5 * (0.5 + a.y) * (0.5 + a.y)); let dz = vec3f(a.y - 0.5, -2.0 * a.y, a.y + 0.5);
  var o = vec3f(0.0);
  for (var q = 0; q < 3; q++) { let j = clamp(i.y + q - 1, 0, 1023); let r = vec3f(textureLoad(hA, vec2i(clamp(i.x - 1, 0, 1023), j), 0).x, textureLoad(hA, vec2i(clamp(i.x, 0, 1023), j), 0).x, textureLoad(hA, vec2i(clamp(i.x + 1, 0, 1023), j), 0).x); let s = dot(r, wx); o += vec3f(dot(r, dx) * wz[q], s * dz[q], s * wz[q]); }
  return vec3f(o.xy * 0.5, o.z);
}
fn bsplB(p: vec2f) -> vec3f {
  let u = (p + 8192.0) / 32.0 - 0.5; let i = vec2i(round(u)); let a = u - vec2f(i);
  let wx = vec3f(0.5 * (0.5 - a.x) * (0.5 - a.x), 0.75 - a.x * a.x, 0.5 * (0.5 + a.x) * (0.5 + a.x)); let dx = vec3f(a.x - 0.5, -2.0 * a.x, a.x + 0.5);
  let wz = vec3f(0.5 * (0.5 - a.y) * (0.5 - a.y), 0.75 - a.y * a.y, 0.5 * (0.5 + a.y) * (0.5 + a.y)); let dz = vec3f(a.y - 0.5, -2.0 * a.y, a.y + 0.5);
  var o = vec3f(0.0);
  for (var q = 0; q < 3; q++) { let j = clamp(i.y + q - 1, 0, 511); let r = vec3f(textureLoad(hB, vec2i(clamp(i.x - 1, 0, 511), j), 0).x, textureLoad(hB, vec2i(clamp(i.x, 0, 511), j), 0).x, textureLoad(hB, vec2i(clamp(i.x + 1, 0, 511), j), 0).x); let s = dot(r, wx); o += vec3f(dot(r, dx) * wz[q], s * dz[q], s * wz[q]); }
  return vec3f(o.xy / 32.0, o.z);
}
fn terr(p: vec2f) -> vec3f { let e = max(abs(p.x), abs(p.y)); let m = smoothstep(900.0, 1008.0, e); if (m <= 0.0) { return bsplA(p); } if (m >= 1.0) { return bsplB(p); } return mix(bsplA(p), bsplB(p), m); }
fn terrN(t: vec3f) -> vec3f { return normalize(vec3f(-t.x, 1.0, -t.y)); }
fn hFast(p: vec2f) -> f32 { let e = max(abs(p.x), abs(p.y)); if (e < 1000.0) { return textureLoad(hA, vec2i((p + 1024.0) / 2.0), 0).x; } return textureLoad(hB, clamp(vec2i((p + 8192.0) / 32.0), vec2i(0), vec2i(511)), 0).x; }
fn inA(p: vec2f) -> f32 { return 1.0 - smoothstep(960.0, 1015.0, max(abs(p.x), abs(p.y))); }
fn uvA(p: vec2f) -> vec2f { return (p + 1024.0) / 2048.0; }

// ---- 花の分布規則：地面の色付けと個体配置が同じ関数を引くので、遠景の色と近景の花が一致する
fn rvZ(x: f32) -> f32 { return -262.0 + 26.0 * sin(x / 135.0) + 11.0 * sin(x / 47.0 + 1.3); } // 川の中心と半幅（terrain.js と同じ式）
fn rvH(x: f32) -> f32 { return mix(5.2 + 1.6 * sin(x / 61.0 + 0.4), 34.0, smoothstep(700.0, 1080.0, abs(x))); }
struct Cover { sp: u32, dens: f32, grass: f32, road: f32, allow: f32, wet: f32, ao: f32, shelter: f32, sunv: f32, parcel: f32, tint: f32, sp2: u32, mix2: f32 };
fn wild(p: vec2f, wet: f32) -> vec4f { // x=種 y=密度 z=次点の種 w=次点の割合
  let w = tn(p / 23.0).xy - 0.5; let q = p + w * 30.0; let a = tn(q / 58.0 + 7.3); let b = tn(rot2(q, 0.7) / 41.0 + 21.1); let c = tn(rot2(q, -0.4) / 260.0 + 3.7);
  let near = 1.0 - smoothstep(25.0, 150.0, length(p)); // 姫の丘は白・桃・青紫を濃く。赤と黄は差し色に留める
  var s = array<f32, 8>(a.x + 0.05 * near - 0.02, a.y * 0.72 + 0.22 * (c.x - 0.5), a.z * 0.95 + 0.45 * (c.y - 0.5) * (1.0 - near), a.w * 0.84 + 0.11 * near, b.x - 0.01 * near + 0.15 * (c.z - 0.5), b.y * 0.86 + 0.35 * wet + 0.13 * near, b.z * 0.76 + 0.30 * (c.w - 0.5) + 0.06 * near, b.w * 0.98 + 0.10 * near + 0.2 * (0.5 - c.x));
  // 地域の色：約400mごとに桃・青紫・金白のどれかが主役になり、遠目に大きな色の流れを作る
  let R = tn(rot2(p + w * 60.0, 0.25) / 390.0 + 13.0); let e3 = exp(vec3f(R.x + 0.07, R.y + 0.01, R.z - 0.05) * 11.0); let f3 = (e3 / (e3.x + e3.y + e3.z) - 0.33) * 0.50 * mix(1.0, 0.10, near);
  s[4] += f3.x; s[7] += f3.x; s[2] += f3.y; s[3] += f3.y * 0.8; s[5] += f3.y; s[6] += f3.z; s[0] += f3.z * 0.9 + 0.12 * f3.x; s[1] += f3.z * 0.7;
  var id = array<u32, 8>(1u, 2u, 3u, 4u, 7u, 8u, 9u, 11u); var m = -1.0; var k = 0u; var m2 = -1.0; var k2 = 0u;
  for (var i = 0u; i < 8u; i++) { if (s[i] > m) { m2 = m; k2 = k; m = s[i]; k = i; } else if (s[i] > m2) { m2 = s[i]; k2 = i; } }
  let clump = tn(q / 9.0 + 2.0).x; return vec4f(f32(id[k]), max(smoothstep(0.62 - 0.24 * near, 1.00 - 0.46 * near, m), 0.085 * smoothstep(0.35, 0.65, b.x + 0.3 * (clump - 0.5))) * mix(0.45, 1.0, smoothstep(0.30, 0.62, clump)), f32(id[k2]), 0.5 * smoothstep(0.12, 0.0, m - m2));
}
// 遠域の畑：升目を歪ませ、半分弱を畝つきの花畑にする
fn farParcel(p: vec2f) -> vec4f { // x=種(0=野) y=密度 z=畝 w=境界距離
  let q = rot2(p, 0.35) + (tn(p / 260.0).xy - 0.5) * 190.0; let cs = vec2f(330.0, 210.0); let c = floor(q / cs); let f = fract(q / cs); let h = hash4(u32(i32(c.x) + 5000) * 7919u + u32(i32(c.y) + 5000));
  let e = min(min(f.x, 1.0 - f.x) * cs.x, min(f.y, 1.0 - f.y) * cs.y); if (h.x > 0.36) { return vec4f(0.0, 0.0, 0.0, e); }
  let ang = (h.y - 0.5) * 2.4; let w = 6.5 + 6.5 * h.z; let r = rot2(q, ang).x / w; let row = floor(r); let nn = 2 + i32(h.w * 97.0) % 3; let sel = (i32(row) % nn + nn) % nn; /* 2〜4色を順に並べる */
  var ids = array<u32, 8>(5u, 12u, 3u, 13u, 7u, 6u, 11u, 5u); let base = u32(h.w * 7.99); let sp = ids[(base + u32(select(0, sel * 3 - 1, sel > 0))) % 8u];
  return vec4f(f32(sp), smoothstep(0.0, 4.0, e) * smoothstep(0.02, 0.12, min(fract(r), 1.0 - fract(r))), fract(r), e);
}
fn cover(p: vec2f) -> Cover {
  var o: Cover; let e = max(abs(p.x), abs(p.y)); let bn = 9.0 * (tn(p / 17.0 + 5.0).x - 0.5); let kB = smoothstep(880.0, 1000.0, e); // kB：近域と遠域の境へ向けて、同じ元の値へ寄せる
  if (e < 1000.0) {
    let uv = uvA(p); let a = textureSampleLevel(f0T, smpC, uv, 0.0); let b = textureSampleLevel(f1T, smpC, uv, 0.0); let c = textureSampleLevel(f2T, smpC, uv, 0.0);
    let pid = u32(textureLoad(f0T, vec2i(uv * 1024.0), 0).x * 255.0 + 0.5);
    o.road = a.w * 16.0 - 1.0 + 3.5 * smoothstep(955.0, 1000.0, e); o.tint = mix(a.z, tn(p / 40.0).x, kB); o.allow = b.x; o.wet = b.y; o.ao = mix(b.z, 1.0, kB); o.shelter = b.w * (1.0 - kB); o.sunv = mix(c.x, 1.0, kB); o.parcel = f32(pid);
    let clr = smoothstep(0.30, 0.86, o.allow) * smoothstep(0.0, 1.1, o.road);
    let ed = min((a.y - 0.5) * 16.0 + (tn(p / 1.9 + 11.0).x - 0.5) * 0.7, 986.0 + bn - 62.0 * smoothstep(0.25, 0.75, tn(p / 74.0 + 2.0).x) - e); if (pid == 0u || ed <= 0.0) { o.parcel = 0.0; }
    if (o.parcel > 0.5) { let ef = smoothstep(0.0, 1.5, ed); let P = PARC[pid]; let r = rot2(p, P.a.x).x / P.a.y + P.a.w; let row = i32(floor(r)); let n = max(1, i32(P.s.w)); let k = ((row % n) + n) % n; let f = fract(r); o.sp = u32(P.s[k]); o.dens = ef * smoothstep(0.0, 0.10, min(f, 1.0 - f) - P.a.z * 0.5) * clr * 1.35; o.grass = mix(0.80, 0.22, ef) * clr; o.sp2 = o.sp; o.mix2 = 0.0; }
    else { let w = wild(p, o.wet); o.sp = u32(w.x); o.dens = w.y * clr * mix(0.75, 1.0, o.sunv) * mix(1.0, smoothstep(0.25, 0.7, w.y + 0.25 * tn(p / 150.0).y), smoothstep(940.0, 1000.0, e)); o.sp2 = u32(w.z); o.mix2 = w.w; o.grass = clr; }
  } else {
    let alt = smoothstep(130.0, 250.0, textureLoad(hB, clamp(vec2i((p + 8192.0) / 32.0), vec2i(0), vec2i(511)), 0).x + 60.0 * (tn(p / 90.0).z - 0.5)); o.road = 16.0; o.tint = tn(p / 40.0).x; o.allow = 1.0; o.wet = 0.0; o.ao = 1.0; o.shelter = 0.0; o.sunv = 1.0; var f = farParcel(p); let fe = min(f.w, e - 1014.0 - bn - 62.0 * smoothstep(0.25, 0.75, tn(p / 74.0 + 9.0).y)); f.y *= smoothstep(0.0, 4.0, fe); if (fe <= 0.0) { f.x = 0.0; }
    var dr = select(1000.0, abs(p.y - rvZ(p.x)) - rvH(p.x), abs(p.x) < 3200.0); if (dr < 60.0) { dr += 90.0 * smoothstep(1.2, 5.0, bsplB(p).z - 1.2 - 0.0042 * p.x + 2.0 * (tn(p / 21.0).x - 0.5)); } /* 川底が水面より高い所は川ではない：斜面へ砂地の帯を上げない */ o.wet = 1.0 - smoothstep(0.0, 26.0, dr); o.allow = smoothstep(-0.6, 1.2, dr); let clr = smoothstep(0.30, 0.86, o.allow);
    if (f.x > 0.5) { o.sp = u32(f.x); o.dens = f.y; o.parcel = 255.0; o.grass = 0.4; o.sp2 = o.sp; o.mix2 = 0.0; } else { let w = wild(p, o.wet); o.sp = u32(w.x); o.dens = w.y * smoothstep(0.25, 0.7, w.y + 0.25 * tn(p / 150.0).y); o.sp2 = u32(w.z); o.mix2 = w.w; o.grass = 1.0; } o.dens *= (1.0 - alt) * clr; o.grass *= clr;
  }
  return o;
}
fn grassCol(tint: f32, n: vec4f) -> vec3f { // 草色：黄緑〜青緑。線形RGB（main.js が OKLCH から求めた4色）
  let a = mix(GRASS[0], GRASS[1], smoothstep(0.25, 0.75, tint)); return mix(a, mix(GRASS[2], GRASS[3], n.y), 0.45 * smoothstep(0.45, 0.8, n.x));
}

// ---- 風：質量保存の流れ場 × 遮蔽 × 移動する突風
fn flowBasis(p: vec2f) -> vec2f { let u = clamp((p + 1024.0) / 8.0 - 0.5, vec2f(0.0), vec2f(254.99)); let i = vec2i(u); let f = u - vec2f(i); let a = textureLoad(flowT, i, 0); let b = textureLoad(flowT, i + vec2i(1, 0), 0); let c = textureLoad(flowT, i + vec2i(0, 1), 0); let d = textureLoad(flowT, i + vec2i(1, 1), 0); let m = mix(mix(a, b, f.x), mix(c, d, f.x), f.y); return m.xy * G.wind.x + m.zw * G.wind.y; }
fn gust(p: vec2f) -> f32 { let q = p - G.scroll.xy; let a = tn(rot2(q, 0.3) / 46.0).x; let b = tn(q / 17.0 + 9.0).y; return clamp((a * 0.68 + b * 0.32 - 0.30) * 2.3, 0.0, 1.5); }
fn windSpeed(p: vec2f) -> f32 { return G.wind.z * mix(1.0, gust(p) * 1.5, G.wind.w); }

// ---- 照明
fn shadowTap(uv: vec2f, z: f32, l: i32, r: f32) -> f32 {
  var s = 0.0; let o = r / 2048.0; s += textureSampleCompareLevel(shT, smpS, uv + vec2f(-o, -o * 0.4), l, z); s += textureSampleCompareLevel(shT, smpS, uv + vec2f(o, -o * 0.7), l, z); s += textureSampleCompareLevel(shT, smpS, uv + vec2f(-o * 0.5, o), l, z); s += textureSampleCompareLevel(shT, smpS, uv + vec2f(o * 0.7, o * 0.6), l, z); return s * 0.25;
}
fn shTx(m: mat4x4f) -> f32 { return 2.0 / (2048.0 * length(vec3f(m[0][0], m[1][0], m[2][0]))); } // 影の1画素の大きさ m
fn shadowAt(wp: vec3f, n: vec3f, lv: i32) -> f32 { let x1 = shTx(G.sh1); let x2 = shTx(G.sh2); let x3 = shTx(G.sh3); /* ずらし量を影の1画素の大きさに合わせ、柱の根元に隙間を作らない */
  if (lv <= 0) { let a = (G.sh0 * vec4f(wp + n * 0.008, 1.0)).xyz; if (max(abs(a.x), abs(a.y)) < 0.98 && a.z > 0.0 && a.z < 1.0) { let u = a.xy * vec2f(0.5, -0.5) + 0.5; var s = 1.0; s = min(s, shadowTap(u, a.z + 0.0004, 0, 1.6)); let b1 = (G.sh1 * vec4f(wp + n * (0.015 + 0.9 * x1), 1.0)).xyz; if (max(abs(b1.x), abs(b1.y)) < 0.98) { s = min(s, shadowTap(b1.xy * vec2f(0.5, -0.5) + 0.5, b1.z + (0.02 + 1.3 * x1) * 0.001, 1, 1.2)); } return s; } }
  let b = (G.sh1 * vec4f(wp + n * (0.015 + 0.9 * x1), 1.0)).xyz; if (max(abs(b.x), abs(b.y)) < 0.98 && b.z > 0.0 && b.z < 1.0) { return shadowTap(b.xy * vec2f(0.5, -0.5) + 0.5, b.z + (0.02 + 1.3 * x1) * 0.001, 1, 1.2); }
  let c = (G.sh2 * vec4f(wp + n * (0.02 + 0.9 * x2), 1.0)).xyz; if (max(abs(c.x), abs(c.y)) < 0.98 && c.z > 0.0 && c.z < 1.0) { return shadowTap(c.xy * vec2f(0.5, -0.5) + 0.5, c.z + (0.02 + 1.3 * x2) * 0.000556, 2, 1.0); }
  let w = (G.sh3 * vec4f(wp + n * 0.8 * x3, 1.0)).xyz; if (max(abs(w.x), abs(w.y)) < 0.98 && w.z > 0.0 && w.z < 1.0) { return shadowTap(w.xy * vec2f(0.5, -0.5) + 0.5, w.z + 1.2 * x3 * 0.000294, 3, 0.8); }
  return 1.0;
}
fn cloudShade(p: vec2f) -> f32 { let n = tn((p + vec2f(G.scroll.w, G.scroll.w * 0.3)) / 330.0).z * 0.7 + tn((p + vec2f(G.scroll.w * 1.1, 0.0)) / 120.0 + 5.0).x * 0.3; return mix(0.62, 1.0, smoothstep(0.34, 0.56, n + 0.35 * exp(-dot(p, p) / 5000.0))); }
fn ambient(n: vec3f, ao: f32) -> vec3f { let up = n.y * 0.5 + 0.5; let sky = mix(G.horCol.rgb, G.skyCol.rgb, sat(n.y)); return mix(G.gndCol.rgb, sky, smoothstep(0.05, 0.85, up)) * mix(G.gndCol.rgb * 0.28 + 0.12, vec3f(1.0), ao) * ao; }
// 日陰の花：青い空の光だけだと橙と黄が茶と泥色に沈む。花びらどうしの照り返しとして、色味の無い光を足して彩度を保つ
fn shadeAmb(a: vec3f, k: f32) -> vec3f { let l = dot(a, vec3f(0.30, 0.55, 0.15)); return mix(a, l * vec3f(1.62, 1.44, 1.40), k); }
// 画素の大きさに合わせた粒：世界に固定した升目の乱数を、1.6画素前後の細かさで選ぶ。遠い草地をぼけた塗りにしない
fn cellH(p: vec2f, l: f32) -> vec4f { let q = floor(rot2(p, 0.61) / exp2(l)); return hash4((u32(i32(q.x)) * 73856093u) ^ (u32(i32(q.y)) * 19349663u) ^ (u32(i32(l) + 64) * 83492791u)); }
fn grain(p: vec2f, px: f32) -> vec4f { let l = log2(max(px * 1.5, 0.05)); let f = floor(l); let a = cellH(p, f); let b = cellH(p, f + 1.0); return select(a, b, b.w < smoothstep(0.2, 0.8, l - f)); }
fn veil(sh: f32, ao: f32) -> vec3f { return SHV * (0.030 + 0.230 * (1.0 - sh)) * (0.35 + 0.65 * ao); } // 影の中は表面が青紫の空を映す
fn skyDir(d: vec3f) -> vec3f { let u = atan2(d.z, d.x) / TAU + 0.5; let el = asin(clamp(d.y, -1.0, 1.0)); let v = clamp((el + 0.12) / 1.69, 0.002, 0.998); return textureSampleLevel(skyT, smpR, vec2f(u, 1.0 - v), 0.0).rgb; }
// 霞（監査を通過するまで misc.x = 0）
fn haze(c: vec3f, wp: vec3f) -> vec3f { if (G.misc.x <= 0.0) { return c; } let v = wp - G.eye.xyz; let d = length(v); let hh = exp(-max(0.0, wp.y - 20.0) / 420.0); let f = (1.0 - exp(-d * 0.00020 * G.misc.x)) * hh; let sd = pow(sat(dot(v / d, G.sun.xyz)), 6.0); let col = mix(G.horCol.rgb * 1.05, G.sunCol.rgb * 0.42, sd * 0.55); return mix(c, col, f); }
fn octDec(e: u32) -> vec3f { let f = unpack2x16snorm(e); var n = vec3f(f.x, f.y, 1.0 - abs(f.x) - abs(f.y)); if (n.z < 0.0) { let t = (1.0 - abs(n.yx)) * select(vec2f(-1.0), vec2f(1.0), n.xy >= vec2f(0.0)); n = vec3f(t.x, t.y, n.z); } return normalize(n); }
fn unS(c: u32) -> vec4f { let u = unpack4x8unorm(c); return vec4f(pow(u.rgb, vec3f(2.2)), u.a); }
fn depAt(p: vec2f) -> f32 { let n = i32(G.dep.w); let u = (p - G.dep.xy) / G.dep.z - 0.5; let i = vec2i(floor(u)); if (i.x < 0 || i.y < 0 || i.x >= n - 1 || i.y >= n - 1) { return 0.0; } let f = u - vec2f(i); let k = u32(i.y * n + i.x); let a = f32(DEP[k]); let b = f32(DEP[k + 1u]); let c = f32(DEP[k + u32(n)]); let d = f32(DEP[k + u32(n) + 1u]); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y) / 1024.0; } // 1.0 ≒ 花びら1層
