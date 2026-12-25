// ===== 立体部品：GPU で間引きとLOD選別 → 部品×LOD ごとに束ね描画。材質は式で計算 =====
struct SI { p: vec3f, pre: u32, q: vec4f, s: vec3f, anim: f32, ca: u32, cb: u32, seed: u32, fl: u32 };
struct PF { r: f32, px0: f32, px1: f32, n: u32, vis: vec4u, ic: vec4u, first: vec4u }; // vis: LODごとの可視列の開始, ic: 番号数, first: 番号の開始
@group(1) @binding(0) var<storage, read> IN: array<SI>;
@group(1) @binding(1) var<storage, read> PFS: array<PF>;
@group(1) @binding(2) var<storage, read_write> VIS: array<u32>;
@group(1) @binding(3) var<storage, read_write> VC: array<atomic<u32>>;
struct Arg { v: u32, i: u32, fv: u32, fi: u32 };
@group(1) @binding(4) var<storage, read_write> ARGS: array<Arg>;
@group(1) @binding(5) var<uniform> CU: vec4f; // 0=通常 1..4=影の段, LODの倍率, 個体数, 部品数
@compute @workgroup_size(64) fn cull(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(CU.z)) { return; } let s = IN[i]; let F = PFS[s.pre]; let ms = max(s.s.x, max(s.s.y, s.s.z)); let R = F.r * ms; let c = s.p; var lod = 0u;
  if (CU.x < 0.5) { let cp = G.viewProj * vec4f(c, 1.0); let dist = distance(c, G.eye.xyz); if (cp.w < -R) { return; } let sx = length(vec3f(G.viewProj[0].x, G.viewProj[1].x, G.viewProj[2].x)); let sy = length(vec3f(G.viewProj[0].y, G.viewProj[1].y, G.viewProj[2].y)); if (abs(cp.x) > cp.w + R * (sx + 1.0) || abs(cp.y) > cp.w + R * (sy + 1.0)) { return; } let px = R / max(0.05, dist - R * 0.5) / G.misc.z * CU.y * (0.86 + 0.28 * f32((s.seed >> 9u) & 255u) / 255.0); if (px < 0.35) { return; } lod = select(select(2u, 1u, px > F.px1), 0u, px > F.px0); lod = min(lod, F.n - 1u); }
  else { if ((s.fl & 1u) != 0u) { return; } var m = G.sh0; if (CU.x > 1.5) { m = G.sh1; } if (CU.x > 2.5) { m = G.sh2; } if (CU.x > 3.5) { m = G.sh3; } let cp = (m * vec4f(c, 1.0)).xyz; let k = length(vec3f(m[0].x, m[1].x, m[2].x)) * R; if (abs(cp.x) > 1.0 + k || abs(cp.y) > 1.0 + k) { return; } let px = k * 1024.0; if (px < 0.7) { return; } lod = min(select(select(2u, 1u, px > F.px1 * 1.5), 0u, px > F.px0 * 2.0), F.n - 1u); }
  let k = s.pre * 3u + lod; let n = atomicAdd(&VC[k], 1u); VIS[F.vis[lod] + n] = i; }
@compute @workgroup_size(64) fn args(@builtin(global_invocation_id) id: vec3u) { let k = id.x; if (k >= u32(CU.w) * 3u) { return; } let F = PFS[k / 3u]; let l = k % 3u; let n = atomicLoad(&VC[k]); let ic = max(3u, F.ic[l]); let K = max(1u, 384u / ic); ARGS[k] = Arg(ic * K, (n + K - 1u) / K, 0u, 0u); }
@compute @workgroup_size(64) fn reset(@builtin(global_invocation_id) id: vec3u) { if (id.x < arrayLength(&VC)) { atomicStore(&VC[id.x], 0u); } }

@group(1) @binding(6) var<storage, read> VB: array<u32>;
@group(1) @binding(7) var<storage, read> IB: array<u32>;
@group(1) @binding(8) var<storage, read> VR: array<u32>;
@group(1) @binding(9) var<uniform> DU: vec4u; // 可視列の開始, 番号数, 番号の開始, 個数の番地
@group(1) @binding(10) var<storage, read> VCR: array<u32>;
struct SO { @builtin(position) pos: vec4f, @location(0) @interpolate(perspective, centroid) wp: vec3f, @location(1) @interpolate(perspective, centroid) n: vec3f, @location(2) @interpolate(perspective, centroid) c: vec4f, @location(3) @interpolate(perspective, centroid) lp: vec3f, @location(4) @interpolate(flat) m: vec4u, @location(5) @interpolate(perspective, centroid) ln: vec3f };
fn qrot(q: vec4f, v: vec3f) -> vec3f { let a = cross(q.xyz, v); return v + 2.0 * cross(q.xyz, a + v * q.w); }
struct SVt { wp: vec3f, n: vec3f, lp: vec3f, ln: vec3f, c: vec4f, x: u32, seed: u32, ok: bool };
fn fetch(vi: u32, ii: u32) -> SVt { var o: SVt; let K = max(1u, 384u / DU.y); let j = vi / DU.y; let e = ii * K + j; if (e >= VCR[DU.w]) { o.ok = false; return o; } o.ok = true; let s = IN[VR[DU.x + e]]; let v = IB[DU.z + vi - j * DU.y] * 6u; let lp = vec3f(bitcast<f32>(VB[v]), bitcast<f32>(VB[v + 1u]), bitcast<f32>(VB[v + 2u])); let ln = octDec(VB[v + 3u]); var c = unS(VB[v + 4u]); let x = VB[v + 5u]; let tm = (x >> 8u) & 3u; if (tm == 1u) { c = vec4f(c.rgb * unS(s.ca).rgb * 1.35, c.a); } if (tm == 2u) { c = vec4f(c.rgb * unS(s.cb).rgb * 1.35, c.a); }
  o.lp = lp * s.s; o.ln = ln; var w = s.p + qrot(s.q, o.lp); let sw = f32((x >> 10u) & 255u) / 255.0;
  if (s.anim != 0.0) { let a = s.anim * G.scroll.z * 0.12; let ca = cos(a); let sa = sin(a); let l = o.lp; w = s.p + qrot(s.q, vec3f(l.x * ca - l.y * sa, l.x * sa + l.y * ca, l.z)); } // 風車・水車：局所 z 軸まわりに回る
  if (sw > 0.0) { let g = windSpeed(w.xz); let f = G.scroll.z * 2.2 + dot(w, vec3f(0.35, 0.5, 0.31)) + f32(s.seed & 255u); let h = max(0.3, abs(o.lp.y)); let amp = sw * (0.010 * g + 0.004 * g * sin(f) + 0.0022 * g * sin(f * 2.7 + lp.x * 5.0)) * min(2.4, 0.35 + 0.4 * h); w += vec3f(G.wind.x, 0.02 * sin(f * 1.7), G.wind.y) * amp; w.y += sw * 0.006 * g * sin(f * 3.1 + lp.z * 6.0); }
  o.wp = w; o.n = normalize(qrot(s.q, ln / max(s.s, vec3f(1e-4)))); o.c = c; o.x = x; o.seed = s.seed; return o; }
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SO { var o: SO; let f = fetch(vi, ii); if (!f.ok) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; } o.wp = f.wp; o.n = f.n; o.c = f.c; o.lp = f.lp; o.ln = f.ln; o.m = vec4u(f.x & 255u, (f.x >> 18u) & 255u, f.seed, 0u); o.pos = G.viewProj * vec4f(f.wp, 1.0); return o; }
@vertex fn vsSh(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { let f = fetch(vi, ii); if (!f.ok) { return vec4f(0.0, 0.0, -1.0, 1.0); } return SHM[DUs.x] * vec4f(f.wp, 1.0); }
@group(1) @binding(11) var<uniform> DUs: vec4u;
@group(1) @binding(12) var<uniform> SHM: array<mat4x4f, 4>;

fn faceUV(p: vec3f, n: vec3f) -> vec2f { let a = abs(n); if (a.y > a.x && a.y > a.z) { return p.xz; } if (a.x > a.z) { return vec2f(p.z, p.y); } return p.xy; }
fn cw(p: vec3f) -> f32 { return 1.0 - 0.8 * smoothstep(40.0, 400.0, distance(p, G.eye.xyz) * G.misc.w); } // 遠い水面は波を平らに
fn ta0(p: vec3f) -> f32 { return shadowAt(p, vec3f(0.0, 1.0, 0.0), select(1, 0, distance(p, G.eye.xyz) < 40.0)); } // 水面に落ちる影
fn hc(p: vec2f) -> vec4f { return hash4(u32(i32(p.x) + 30000) * 9277u + u32(i32(p.y) + 30000) * 26699u); }
// 川面の映り込み：反射の向きへ歩き、地形に当たれば岸の色、影の地図の面のすぐ内側なら杭や舟の色を返す
fn mirror(wp: vec3f, Rv: vec3f) -> vec4f { let far = distance(wp, G.eye.xyz) * G.misc.w; if (far > 420.0) { return vec4f(0.0); } let up = vec3f(Rv.x, max(Rv.y, 0.02), Rv.z); var s = 0.10; let lit = G.sunCol.rgb * 0.42 + mix(G.horCol.rgb, G.skyCol.rgb, 0.5) * 0.55; let x1 = shTx(G.sh1);
  for (var k = 0; k < 18; k++) { let q = wp + up * s; let b = (G.sh1 * vec4f(q, 1.0)).xyz; if (s < 9.0 && x1 < 0.12 && max(abs(b.x), abs(b.y)) < 0.98) { let uv = b.xy * vec2f(0.5, -0.5) + 0.5; let z = textureLoad(shT, vec2i(uv * 2048.0), 1, 0); let dz = (z - b.z) * 1000.0; if (dz > 0.04 && dz < 0.42 + 0.25 * s) { return vec4f(vec3f(0.36, 0.25, 0.17) * lit, 0.88); } }
    if (k > 6) { let h = hFast(q.xz); if (h > q.y - 0.25) { let c = cover(q.xz); let S = SPEC[c.sp]; let a = mix(grassCol(c.tint, tn(q.xz / 13.0)) * 0.80, S.cout.rgb, sat(c.dens * 0.55)); return vec4f(a * lit, 0.92); } }
    s *= 1.42; }
  return vec4f(0.0); }
@fragment fn fs(i: SO) -> @location(0) vec4f {
  let d = distance(i.wp, G.eye.xyz); let zd = d * G.misc.w; let V = normalize(G.eye.xyz - i.wp); var n = normalize(i.n); if (dot(n, V) < 0.0) { n = -n; } var c = i.c.rgb; var ao = i.c.a; let m = i.m.x; let em = f32(i.m.y) / 255.0; let px = d * G.misc.z; let sd = u01(pcg(i.m.z)); let uv = faceUV(i.lp, i.ln); var spec = 0.02; var gl = 14.0; var tr = 0.0; var emi = vec3f(0.0); var wrap = 0.15; let nz = tn(uv * 1.7 + sd * 50.0);
  let det = 1.0 - smoothstep(0.012, 0.06, px); // 画素が粗い時は細かい模様を平均へ戻す
  switch m {
    case 1u: { let s = tn(uv * vec2f(0.7, 0.35) + sd * 20.0); let st = tn(uv * vec2f(3.0, 0.5) + 9.0).x; c *= 0.86 + 0.22 * s.x + 0.10 * (nz.y - 0.5) + 0.06 * (tn(uv * 9.0).x - 0.5) * det; let drip = smoothstep(0.58, 0.8, st) * 0.10; c *= 1.0 - drip; c = mix(c, c * vec3f(0.80, 0.86, 0.74), 0.45 * smoothstep(1.0, 0.0, i.lp.y + s.y * 0.8)); } // 漆喰：雨だれと裾の苔
    case 2u, 19u: { let sz = select(vec2f(0.62, 0.30), vec2f(0.30, 0.26), m == 19u); let r = floor(uv.y / sz.y); let u = vec2f(uv.x / sz.x + 0.5 * (r % 2.0) + (hc(vec2f(r, 3.0)).x - 0.5) * 0.3, uv.y / sz.y); let id = floor(u); let f = fract(u); let h = hc(id); let e = min(min(f.x, 1.0 - f.x) * sz.x, min(f.y, 1.0 - f.y) * sz.y); let j = smoothstep(0.008, 0.032, e + 0.012 * (nz.x - 0.5)); let det2 = 1.0 - smoothstep(0.05, 0.26, px); let bg = tn(uv * vec2f(0.21, 0.30) + sd * 13.0); let dr = tn(vec2f(uv.x * 0.80 + sd * 7.0, uv.y * 0.07)).y; let cs2 = hc(vec2f(floor(uv.y / (sz.y * 5.0)), 11.0)).x; /* 遠目に残る色むら・雨だれ・段の明暗 */ let lg = 0.80 + 0.30 * bg.x + 0.16 * (cs2 - 0.5); c *= mix(mix(1.0, 0.84 + 0.30 * h.x, det2) * 0.92, mix(0.52, 0.82 + 0.34 * h.x, j), det) * lg * (1.0 - 0.20 * smoothstep(0.55, 0.80, dr)); c = mix(c, c * vec3f(1.07, 0.99, 0.88), smoothstep(0.45, 0.70, bg.y) * 0.7); c = mix(c, c * vec3f(0.92, 1.0, 0.78), 0.35 * smoothstep(0.55, 0.8, nz.z)); n = normalize(n + (vec3f(h.y, h.z, h.w) - 0.5) * 0.22 * det); ao *= mix(1.0, mix(0.75, 1.0, j), det); }
    case 3u, 11u: { let a = abs(i.ln); let al = select(uv, uv.yx, a.y > 0.8); let g = tn(vec2f(al.x * 22.0, al.y * 1.3) + sd * 9.0); let g2 = tn(vec2f(al.x * 5.0, al.y * 0.6) + sd * 31.0); c *= 0.80 + 0.30 * g2.x + 0.26 * (g.x - 0.5) * det; if (m == 11u) { c *= 0.80 + 0.4 * tn(vec2f(i.lp.x * 6.0 + i.lp.z * 6.0, i.lp.y * 1.6)).y; c = mix(c, c * vec3f(0.85, 1.05, 0.7), 0.3 * smoothstep(0.5, 0.8, nz.z)); } }
    case 4u: { let h = tn(i.lp.xz * 1.9 + sd * 13.0); c *= 0.74 + 0.50 * h.x; c = mix(c, c * vec3f(0.82, 0.98, 0.70), 0.45 * smoothstep(0.60, 0.85, tn(i.lp.xz * 0.55 + sd * 7.0).z)); spec = 0.05; gl = 22.0; c *= 0.9 + 0.2 * tn(uv * 8.0).x * det; }
    case 5u: { let fl = smoothstep(120.0, 520.0, zd); tr = 0.75 - 0.35 * fl; wrap = 0.45; c *= (0.82 + 0.36 * nz.x) * mix(vec3f(1.0), vec3f(0.80, 0.80, 0.98), fl); /* 遠い葉：葉どうしの影が消える分を暗く落ち着かせる */ spec = 0.05; gl = 20.0; }
    case 6u: { tr = 0.85; wrap = 0.5; c *= 0.90 + 0.2 * nz.y; }
    case 7u: { let R = reflect(-V, n); let fr = 0.05 + 0.95 * pow(1.0 - sat(dot(n, V)), 5.0); let r = skyDir(vec3f(R.x, abs(R.y), R.z)); let inr = c * (0.35 + 0.65 * nz.x); emi = r * mix(0.20, 0.9, fr) + inr * WARM * (0.25 + 1.6 * em); c *= 0.12; }
    case 8u: { let R = reflect(-V, n); let r = skyDir(vec3f(R.x, abs(R.y) * 0.9 + 0.05, R.z)); emi = r * c * 0.75; spec = 0.9; gl = 60.0; c *= 0.35; }
    case 9u: { var mk = 0.0; let fdir = vec2f(-1.0, 0.0); let t = G.eye.w; let rv = rvZ(i.wp.x); let onR = step(abs(i.wp.z - rv), rvH(i.wp.x) + 3.0) * step(abs(i.wp.y - 1.2 - 0.0042 * i.wp.x), 0.9); let q = vec2f(i.wp.x, i.wp.z - rv * onR); /* 川は川筋に沿った座標で流す */ let w1 = tn(q * 0.8 - fdir * t * 0.9); let w2 = tn(rot2(q, 0.6) * 2.1 - fdir * t * 1.6); let w3 = tn(q * 6.3 - fdir * t * 2.6); let w4 = (tn(vec2f(q.x * 7.0 + t * 3.1, q.y * 15.0)) + tn(rot2(q, 0.45) * vec2f(13.0, 27.0) + vec2f(t * 3.7, 5.0))) * 0.5 - 0.5; let nr = 1.0 - smoothstep(6.0, 34.0, distance(i.wp, G.eye.xyz) * G.misc.w); n = normalize(vec3f((w1.x - 0.5) * 0.30 + (w2.x - 0.5) * 0.24 + (w3.x - 0.5) * 0.22 * det + w4.x * 0.34 * nr, 1.0, (w1.y - 0.5) * 0.30 + (w2.y - 0.5) * 0.24 + (w3.y - 0.5) * 0.22 * det + w4.y * 0.50 * nr)); n = normalize(vec3f(n.x * cw(i.wp), n.y, n.z * cw(i.wp))); let R = reflect(-V, n); let fr = 0.03 + 0.97 * pow(1.0 - sat(dot(n, V)), 5.0); let r = mix(skyDir(vec3f(R.x, abs(R.y) + 0.02, R.z)), mix(G.horCol.rgb, G.skyCol.rgb, sat(abs(R.y) * 1.3)) * 0.9, 0.55); /* さざ波でならされた空：雲の縁を立てない */ var r2 = r; if (onR > 0.5) { let m = mirror(i.wp, normalize(reflect(-V, normalize(vec3f(n.x * 0.32, 1.0, n.z * 0.32))))); r2 = mix(r, m.rgb, m.a); mk = m.a; } let st = tn(vec2f(q.x * 0.33 + t * 0.40, q.y * 3.4) + (w1.xy - 0.5) * 0.9); let bk = smoothstep(2.6, 0.2, rvH(i.wp.x) - abs(q.y)) * onR; let mid = smoothstep(1.2, 3.4, rvH(i.wp.x) - abs(q.y)) * onR; let foam = (1.0 - 0.86 * mid) * smoothstep(0.60, 1.02, st.x * 0.66 + st.y * 0.16 + w3.z * 0.10 + 0.26 * bk + 0.40 * (1.0 - ao) * onR) * mix(0.12, 1.0, onR) * mix(1.0, smoothstep(0.30, 0.62, tn(vec2f(q.x * 2.3 + t * 1.1, q.y * 9.0)).x * 0.6 + w3.x * 0.4), det) * mix(1.0, smoothstep(0.50, 0.66, tn(vec2f(q.x * 4.6 + t * 1.6, q.y * 19.0)).z * 0.7 + w3.y * 0.3), nr) * mix(0.06, 1.0, 1.0 - smoothstep(25.0, 130.0, distance(i.wp, G.eye.xyz) * G.misc.w)); /* 泡の筋：流れに沿って細長く、岸に寄るほど出る */ emi = r2 * fr * 0.95; c = mix(c * mix(1.0, 0.62, mk) * (0.50 + 0.34 * w1.z) * mix(0.62, 1.0, ta0(i.wp)), FOAM, foam * mix(0.55, 0.26, nr)); spec = 1.3; gl = 180.0; ao = 1.0; }
    case 10u: { let wv = sin(i.lp.x * 260.0) * sin(i.lp.y * 260.0); c *= 0.92 + 0.16 * nz.x + 0.05 * wv * det; tr = 0.35; wrap = 0.3; }
    case 12u, 20u: { let g = tn(vec2f(uv.x * 26.0, uv.y * 2.0) + sd * 9.0); let g2 = tn(uv * vec2f(7.0, 1.2)); c *= 0.70 + 0.32 * g2.x + 0.40 * (g.x - 0.5) * det + 0.14; n = normalize(n + vec3f(g.x - 0.5, 0.0, g.y - 0.5) * 0.5 * det); }
    case 13u: { let R = reflect(-V, n); let fr = 0.05 + 0.6 * pow(1.0 - sat(dot(n, V)), 4.0); emi = skyDir(vec3f(R.x, abs(R.y), R.z)) * fr; spec = 0.5; gl = 70.0; c *= 0.94 + 0.1 * nz.x; }
    case 14u: { emi = c * WARM * (1.2 + 3.5 * em); }
    case 15u: { let s = tn(i.lp.xz * 1.1 + i.lp.y * 0.7 + sd * 40.0); c *= 0.66 + 0.55 * s.x + 0.2 * (tn(uv * 7.0).x - 0.5) * det; c = mix(c, MOSS * (0.7 + 0.6 * s.y), smoothstep(0.45, 0.85, n.y * 0.7 + s.z * 0.5) * 0.75); n = normalize(n + (vec3f(s.x, s.y, s.z) - 0.5) * 0.5); }
    case 16u: { wrap = 0.35; tr = 0.15; }
    case 17u: { let g = tn(vec2f(uv.x * 40.0, uv.y * 3.0)); c *= 0.8 + 0.4 * g.x; spec = 0.12; gl = 24.0; }
    case 18u: { spec = 0.35; gl = 40.0; c *= 0.8 + 0.3 * nz.x; }
    case 21u: { spec = 0.25; gl = 50.0; wrap = 0.25; }
    default: { c *= 0.92 + 0.16 * nz.x; }
  }
  if (em > 0.0 && m != 7u && m != 14u) { emi += c * em * 2.2; }
  let ta = select(1.0, textureSampleLevel(f2T, smpC, uvA(i.wp.xz), 0.0).x, inA(i.wp.xz) > 0.5); let sh = mix(ta, 1.0, 0.0) * cloudShade(i.wp.xz) * shadowAt(i.wp, normalize(i.n) * sign(dot(i.n, V)), 0); let nl = dot(n, G.sun.xyz); let dif = sat((nl + wrap) / (1.0 + wrap)); let bk = sat(-nl) * tr * 0.7 + pow(sat(dot(-V, G.sun.xyz)), 4.0) * tr * 0.4; let H = normalize(V + G.sun.xyz);
  let lf = 1.0 - smoothstep(0.1, 0.4, tr); let lit = sh * mix(1.0, smoothstep(-0.05, 0.22, nl), lf); /* 葉や花びらは光が透けるので、面の向きで陰へ落とさない */
  var o = c * (G.sunCol.rgb * sh * (dif + bk) + ambient(n, ao) * mix(vec3f(1.0), mix(vec3f(1.05, 0.99, 1.04), vec3f(1.10, 0.92, 1.18), lf), 1.0 - lit)) + veil(lit, ao) * mix(0.50, 0.66, lf) + emi + G.sunCol.rgb * sh * spec * pow(sat(dot(n, H)), gl) * step(0.0, nl); return vec4f(haze(o, i.wp), 1.0); }
