// ===== 草花の配置（計算）：見えている升目 → 候補個体 → 間引き → 7種の描画列へ追記 =====
struct Lv { cell: f32, m: u32, r0: f32, r1: f32, kind: u32, bucket: u32, dmax: f32, base: u32, cap: u32, first: u32, count: u32, wide: f32, dens: f32, p0: f32, p1: f32, p2: f32 };
struct Inst { x: f32, y: f32, z: f32, a: u32, n: u32, hw: u32, c: u32, e: u32 }; // a: 種|向き|乱数, hw: 高さ幅, c: 葉色+光, e: 種2色混合等
@group(1) @binding(0) var<uniform> L: Lv;
@group(1) @binding(1) var<storage, read> CE: array<vec4i>; // 頁：升x, 升z, 開始番号, 升の候補総数
@group(1) @binding(2) var<storage, read_write> OUT: array<Inst>;
@group(1) @binding(3) var<storage, read_write> CNT: array<atomic<u32>, 16>;
fn hidden(p: vec3f, d: f32) -> bool { if (d < 45.0) { return false; } let e = G.eye.xyz; for (var i = 1; i <= 7; i++) { let t = f32(i) / 8.0; let q = mix(e, p, t); if (hFast(q.xz) > q.y + 1.2 + 0.006 * d) { return true; } } return false; }
// 升の中は低食い違い列（R2）で並べる：先頭 n 個だけ使っても均一なので、距離で滑らかに減らせる
fn r2seq(k: u32, h: vec4f) -> vec2f { return fract(vec2f(f32(k * 3242174889u) , f32(k * 2447445414u)) / 4294967296.0 + h.xy); }
@compute @workgroup_size(64) fn cs(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_index) li: u32) {
  let pg = wg.x + wg.y * 32768u; if (pg >= L.count) { return; } let ce = CE[L.first + pg]; let k = u32(ce.z) + li; let ch = hash4((u32(ce.x + 60000) * 73856093u) ^ (u32(ce.y + 60000) * 19349663u) ^ (L.bucket * 977u));
  let seed = pcg((u32(ce.x + 60000) * 73856093u) ^ (u32(ce.y + 60000) * 19349663u) ^ (k * 83492791u + L.bucket * 977u)); let h = hash4(seed); let p = (vec2f(ce.xy) + r2seq(k, ch)) * L.cell + (h.xy - 0.5) * 1.5 * L.cell / sqrt(f32(ce.w)); let rank = (f32(k) + 0.5) / f32(ce.w);
  let e0 = G.eye.xyz; let flat = distance(p, e0.xz); let zd0 = flat * G.misc.w; if (zd0 > L.r1 * 1.02) { return; }
  let t = terr(p); let wp = vec3f(p.x, t.z, p.y); let d = distance(wp, e0); let zd = d * G.misc.w; if (zd < L.r0 || zd >= L.r1) { return; }
  let cp = G.viewProj * vec4f(wp + vec3f(0.0, 0.3, 0.0), 1.0); let mg = cp.w * 1.04 + 1.0; if (cp.w < -0.5 || abs(cp.x) > mg || cp.y > mg || cp.y < -mg - 0.6) { return; }
  let h2 = hash4(seed ^ 0x9e3779b9u); let n = terrN(t); if (n.y < 0.62) { return; } let c = cover(p + (h2.xy - 0.5) * 0.8);
  // 距離で密度を落とす。失う被覆は幅で補う
  let fall = pow(max(zd, L.r0 + 0.01) / max(L.r0, L.p0), -L.p1); let keep = clamp(fall, 0.0, 1.0) * L.dens; var w = L.wide * pow(1.0 / max(0.02, clamp(fall, 0.0, 1.0)), 0.5) / sqrt(max(0.12, L.dens));
  var o: Inst; o.x = wp.x; o.y = wp.y - 0.01; o.z = wp.z; let nz = tn(p / 13.0); var hh = 1.0; var sp = 0u; var pr = 1.0; if (rank >= keep) { return; }
  let nearHill = 1.0 - smoothstep(2.0, 9.0, length(p - G.princess.xz)); var mx = select(c.sp, c.sp2, h2.z < c.mix2); let hillK = (1.0 - smoothstep(16.0, 60.0, length(p))) * step(c.parcel, 0.5); if (h2.x < 0.62 * hillK) { var nm = array<u32, 8>(1u, 8u, 11u, 1u, 4u, 9u, 1u, 3u); let q = p + (h2.xy - 0.5) * 0.9; let ck = tn(q / 3.4 + 9.0); mx = nm[u32(fract(ck.x * 2.6 + ck.y * 1.7 + select(0.0, h2.w, h2.z < 0.16)) * 7.99)]; } /* 丘の上：同じ花が3mほどの群れになる */
  if (L.kind == 0u) { // 草
    pr *= clamp(c.grass, 0.0, 1.0) * mix(1.0, 0.62, c.dens); hh = (0.20 + 0.26 * nz.y + 0.16 * h.z) * mix(1.0, 1.55, c.wet) * mix(1.0, 0.72, nearHill) * mix(0.55, 1.0, smoothstep(0.0, 2.6, c.road)); hh *= 1.0 + 0.35 * smoothstep(40.0, 260.0, zd); let lk = (1.0 - smoothstep(16.0, 24.0, length(p))) * smoothstep(0.2, 0.9, c.road) * (1.0 - clamp(c.grass, 0.0, 1.0)); if (lk > 0.0) { let bl = abs(rot2(p - vec2f(6.6, -9.9), 0.22)); if (bl.x < 1.19 && bl.y < 0.94) { return; } pr = max(pr, lk * 0.92); hh = mix(hh, 0.030 + 0.045 * h.z, smoothstep(0.1, 0.6, lk)); } /* 茶席のまわりは刈った短い芝（敷物の下は除く） */ }
  else { sp = mx; pr *= max(c.dens, 0.42 * hillK * c.grass) * mix(1.0, mix(0.14, 3.0, smoothstep(0.40, 0.60, tn(p / 2.7 + 31.0).z * 0.65 + tn(p / 7.5 + 3.0).w * 0.35)), hillK); let S = SPEC[sp]; hh = S.stem.x * (0.72 + 0.5 * h.z) * mix(1.0, 0.86, nearHill); if (c.parcel > 0.5) { hh *= 0.94 + 0.05 * h.z; } }
  if (h.w >= pr) { return; } if (hidden(wp + vec3f(0.0, 0.6, 0.0), d)) { return; }
  let g = grassCol(c.tint, nz) * (0.80 + 0.45 * h2.x); let gc = pow(g, vec3f(1.0 / 2.2));
  let lit = c.sunv * shadowAt(wp + vec3f(0.0, hh * 0.6, 0.0), vec3f(0.0, 1.0, 0.0), 1);
  o.a = sp | (u32(h2.w * 1023.0) << 5u) | (u32(h2.y * 255.0) << 15u) | (u32(c.shelter * 255.0) << 23u); o.n = pack2x16snorm(n.xz); o.hw = pack2x16float(vec2f(hh, w)); o.c = pack4x8unorm(vec4f(gc, lit)); o.e = pack4x8unorm(vec4f(c.ao, h2.z, h2.x, c.sunv));
  let s = atomicAdd(&CNT[L.bucket], 1u); if (s < L.cap) { OUT[L.base + s] = o; }
}
// 堆積した花びらを実体として並べる：1升の堆積量に応じて枚数と積もる高さが増える
@compute @workgroup_size(64) fn settled(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_index) li: u32) {
  let pg = wg.x + wg.y * 32768u; if (pg >= L.count) { return; } let ce = CE[L.first + pg]; let k = u32(ce.z) + li;
  let seed = pcg((u32(ce.x + 60000) * 73856093u) ^ (u32(ce.y + 60000) * 19349663u) ^ (k * 83492791u + 1234567u)); let h = hash4(seed); let p = (vec2f(ce.xy) + h.xy) * L.cell; let dq = depAt(p); if (dq < 0.02) { return; }
  let d2 = distance(p, G.eye.xz) * G.misc.w; if (d2 >= L.r1 || d2 < L.r0) { return; } let keep = L.dens * (1.0 - exp(-dq * 0.40)) * clamp(pow(max(d2, L.p0) / L.p0, -L.p1), 0.0, 1.0); if (h.z > keep) { return; }
  let t = terr(p); let up = min(0.35, dq * 0.0045); let wp = vec3f(p.x, t.z + up * (0.7 + 0.5 * h.w) + 0.012, p.y); let cp = G.viewProj * vec4f(wp, 1.0); let mg = cp.w * 1.03 + 0.5; if (cp.w < 0.0 || abs(cp.x) > mg || abs(cp.y) > mg) { return; }
  let h2 = hash4(seed ^ 77u); let c = cover(p); var o: Inst; o.x = wp.x; o.y = wp.y; o.z = wp.z; let n = terrN(t); o.n = pack2x16snorm(clamp(n.xz + (h2.xy - 0.5) * 0.9, vec2f(-0.95), vec2f(0.95)) * 0.7); let sz = L.wide * (0.75 + 0.5 * h2.z) * pow(max(1.0, d2 / L.p0), 0.55);
  o.a = u32(h.w * 31.0) | (u32(h2.w * 1023.0) << 5u) | (u32(h2.y * 255.0) << 15u); o.hw = pack2x16float(vec2f(sz, sz)); let deep = smoothstep(0.8, 9.0, dq); o.c = pack4x8unorm(vec4f(deep, h2.x, 0.0, c.sunv * shadowAt(wp, vec3f(0.0, 1.0, 0.0), 1))); o.e = pack4x8unorm(vec4f(c.ao, h2.z, 0.0, c.sunv));
  let s = atomicAdd(&CNT[L.bucket], 1u); if (s < L.cap) { OUT[L.base + s] = o; }
}
// 描画引数へ変換（束ねる個体数で割る）
struct Arg { v: u32, i: u32, fv: u32, fi: u32 };
@group(1) @binding(4) var<storage, read_write> ARGS: array<Arg, 16>;
@group(1) @binding(5) var<uniform> BK: array<vec4u, 16>; // 頂点数/個体, 束ね数, 容量, 開始
@compute @workgroup_size(1) fn args() { for (var b = 0u; b < 16u; b++) { let c = min(atomicLoad(&CNT[b]), BK[b].z); let k = max(1u, BK[b].y); ARGS[b] = Arg(BK[b].x * k, (c + k - 1u) / k, 0u, 0u); atomicStore(&CNT[b], c); } }
@compute @workgroup_size(1) fn reset() { for (var b = 0u; b < 16u; b++) { atomicStore(&CNT[b], 0u); } }
