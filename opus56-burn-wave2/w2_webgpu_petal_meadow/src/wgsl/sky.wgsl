// ===== 空：雲を体積として積分する。低解像の全天図（反射・環境光用）と、画面解像度の直接積分（背景用）の二段 =====
@group(1) @binding(0) var skyOut: texture_storage_2d<rgba16float, write>;
@group(1) @binding(1) var<uniform> SK: vec4f; // 開始行, 行数, 雲の時刻, _
@group(1) @binding(2) var volOut: texture_storage_3d<rgba8unorm, write>;
@group(1) @binding(3) var volT: texture_3d<f32>;
// ---- 雲の素：64³ の反復する体積雑音（R=勾配雑音×細胞雑音の塊, G,B=細胞雑音の泡, A=勾配雑音）
fn hv(c: vec3i, n: i32, s: u32) -> vec4f { let q = ((c % n) + n) % n; return hash4((u32(q.x) * 73856093u) ^ (u32(q.y) * 19349663u) ^ (u32(q.z) * 83492791u) ^ (s * 2654435761u)); }
fn worley(p: vec3f, n: i32, s: u32) -> f32 { let x = p * f32(n); let i = vec3i(floor(x)); let f = fract(x); var m = 9.0; for (var a = -1; a <= 1; a++) { for (var b = -1; b <= 1; b++) { for (var c = -1; c <= 1; c++) { let o = vec3i(a, b, c); let r = vec3f(o) + hv(i + o, n, s).xyz - f; m = min(m, dot(r, r)); } } } return 1.0 - sat(sqrt(m)); }
fn grad(p: vec3f, n: i32, s: u32) -> f32 { let x = p * f32(n); let i = vec3i(floor(x)); let f = fract(x); let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); var r = 0.0; for (var k = 0; k < 8; k++) { let o = vec3i(k & 1, (k >> 1) & 1, k >> 2); let g = hv(i + o, n, s).xyz * 2.0 - 1.0; let w = mix(1.0 - u, u, vec3f(o)); r += dot(g, f - vec3f(o)) * w.x * w.y * w.z; } return r; }
@compute @workgroup_size(4, 4, 4) fn vol(@builtin(global_invocation_id) id: vec3u) { let p = (vec3f(id) + 0.5) / 64.0; let pf = sat(0.5 + 0.62 * (grad(p, 4, 1u) + 0.5 * grad(p, 8, 2u) + 0.25 * grad(p, 16, 3u))); let w1 = worley(p, 4, 4u); let w2 = worley(p, 8, 5u); let w3 = worley(p, 16, 6u); let w4 = worley(p, 24, 7u); let wf = w1 * 0.6 + w2 * 0.27 + w3 * 0.13; let pw = sat((pf - (wf - 1.0)) / (1.0 - (wf - 1.0))); textureStore(volOut, vec3i(id), vec4f(sat(pw * 1.6 - 0.55), wf, w2 * 0.55 + w3 * 0.3 + w4 * 0.15, pf)); }
fn vn(p: vec3f) -> vec4f { return textureSampleLevel(volT, smpR, p, 0.0); }
const CB = 1.15; const CH = 1.75; // 雲底・厚み km
fn covAt(x: vec2f) -> f32 { let w = x + vec2f(SK.z, SK.z * 0.2); let a = tn(rot2(w, 0.5) * 0.17 + 13.3); let b = tn(rot2(w, 1.4) * 0.47 + 4.1); let near = 0.17 * (1.0 - smoothstep(4.0, 13.0, length(x))); return smoothstep(0.525 + near, 0.80 + near * 0.6, a.x * 0.45 + b.y * 0.55); } /* 頭上は雲を減らして青空を残す */
var<private> rD: f32; // 雲の表面までの近さ（負＝外）。歩幅の調節に使う
var<private> rP: f32; // 泡のふくらみ
fn dens(p: vec3f, fine: f32) -> f32 { rD = -0.5;  // 積雲：被覆が高い所ほど高く盛り上がる丸天井を、細胞雑音の泡でふくらませる
  let und = tn(rot2(p.xz + SK.z, 0.8) * 1.1 + 3.0); let h = (p.y - CB - 0.15 * und.x - 0.05 * und.y) / CH; if (h < 0.0 || h > 1.0) { return 0.0; } let cov = covAt(p.xz); if (cov < 0.02) { return 0.0; } /* 雲底を波打たせ、板に見せない */
  let w = p + vec3f(SK.z, 0.0, SK.z * 0.2); let jt = tn(w.xz * 0.21 + 5.0); let r1 = rot2(w.xz + (jt.xy - 0.5) * 3.2, 0.62); let r2 = rot2(w.xz + (jt.zw - 0.5) * 1.8, 1.93); let yy = w.y + (jt.y - 0.5) * 1.6; let n = vn(vec3f(r1.x, yy, r1.y) * vec3f(0.42, 0.50, 0.42)); let e = vn(vec3f(r2.x, yy, r2.y) * vec3f(1.05, 1.15, 1.05) + 0.37); /* 向きと位置を揺らし、64³ の繰り返しを隠す */ let top = 0.10 + 0.86 * sqrt(cov); let hh = h / top; if (hh > 1.25) { rD = -0.35 * (hh - 1.0); return 0.0; }
  let body = cov * 1.25 - 0.92 * hh * hh * (0.55 + 0.45 * hh) - 0.16; let puff = (n.y - 0.62) * 0.95 + (e.y - 0.60) * 0.62 + (n.x - 0.5) * 0.25; var d = body + puff * (0.55 + 0.45 * smoothstep(0.0, 0.25, h)); rD = d; rP = puff; if (d <= 0.0) { return 0.0; }
  let e2 = vn(w * vec3f(3.1, 3.4, 3.1) + 0.11); d -= (0.075 + 0.12 * fine) * (1.0 - e2.y) * exp(-d * 5.0); rD = d; return sat(d * mix(6.0, 2.4, smoothstep(5.0, 22.0, length(p.xz)))) * smoothstep(0.0, 0.07, h) * 9.0; } // 遠いほど縁を柔らかく：行ごとの歩幅のずれが櫛状に見えるのを防ぐ
fn clear(d: vec3f) -> vec3f { // 晴天の地：天頂は深い青、地平は明るい空色、太陽側だけ桃金色
  let y = sat(d.y); let s = max(0.0, dot(d, G.sun.xyz)); let hs = normalize(vec2f(G.sun.x, G.sun.z)); let hd = d.xz / max(length(d.xz), 1e-3); let side = 0.5 + 0.5 * dot(hs, hd); let hor = mix(HORC, HAZEW, 0.25 + 0.75 * side * side);
  var c = mix(SKYM, ZEN, smoothstep(0.10, 0.80, y)); c = mix(c, hor, exp(-y * mix(9.0, 5.5, side))); c += G.sunCol.rgb * (0.045 * pow(s, 4.0) + 0.13 * pow(s, 40.0) + 3.0 * smoothstep(0.99985, 0.99995, s)); return c; }
fn sky(d: vec3f, N: i32, j: f32, fine: f32) -> vec3f {
  var c = clear(d); if (d.y <= 0.012) { return c; } let s = max(0.0, dot(d, G.sun.xyz)); let t0 = CB / d.y; let t1 = min((CB + CH) / d.y, 60.0); if (t0 > 52.0) { return c; }
  // 薄い高層の筋雲
  { let q = d.xz / max(d.y, 0.05) * 11.0; let wv = tn(q * 0.10 + 40.0).xy - 0.5; let g2 = tn(q * 0.31 + 9.0).zw - 0.5; let f = rot2(q + wv * 6.0 + g2 * 2.2, 0.35); let ci = smoothstep(0.42, 0.80, tn(vec2f(f.x * 0.065, f.y * 0.14) + 31.0).x) * smoothstep(0.30, 0.62, tn(rot2(q, 0.3) * 0.13 + 7.0).y); let fb = 0.46 * tn(vec2f(f.x * 0.17, f.y * 0.50) + 5.0).x + 0.32 * tn(rot2(vec2f(f.x * 0.42, f.y * 1.15), 0.2) + 17.0).y + 0.22 * tn(rot2(vec2f(f.x * 1.1, f.y * 2.3), 0.3) + 3.0).z; c = mix(c, CLOUDL * G.sunCol.rgb * 0.34 + 0.10, 0.36 * pow(smoothstep(0.0, 1.15, ci * (0.30 + 0.70 * smoothstep(0.28, 0.72, fb)) * 1.10 - 0.95 * (0.60 - fb) - 0.05), 1.35) * smoothstep(0.10, 0.35, d.y)); }
  // 歩幅は距離に比例（地平近くの長い経路でも縞が出ない）。空いた所は大股、雲の中は小股
  var T = 1.0; var L = vec3f(0.0); let ph = 0.70 + 0.55 * pow(s, 3.0) + 1.3 * pow(s, 24.0); let fs0 = max(0.040, t0 * 0.0062) * 44.0 / f32(N); var t = t0 + j * fs0 * 0.25; var inside = false; var skin = 1.0; var last = 0.0;
  for (var i = 0; i < N * 6; i++) { if (t > t1) { break; } var p = d * t; if (covAt(p.xz) < 0.03) { last = fs0 * 2.6; t += last; inside = false; continue; } var q = dens(p, fine); if (q <= 0.01) { last = fs0 * clamp(-rD * 7.0, 0.22, 1.4); t += last; inside = false; continue; } /* 縁の近くは小股：かすめる光線が雲を飛び越え、行ごとの櫛になるのを防ぐ */ let pf = rP;
    if (!inside) { inside = true; var a = t - last; var b = t; skin = 0.010 + 0.0010 * t0; for (var k = 0; k < 7; k++) { let m = (a + b) * 0.5; if (dens(d * m, fine) > 0.01) { b = m; } else { a = m; } } t = b; p = d * t; q = max(0.02, dens(p, fine)); } // 雲の表面を二分探索で正確に捉える
    let dt = min(fs0, skin); skin *= 1.7; t += dt; last = dt; // 表面の皮は細かく刻む（ざらつき防止）
   
    var od = 0.0; od += dens(p + G.sun.xyz * 0.07, 0.0) * 0.10; od += dens(p + G.sun.xyz * 0.20, 0.0) * 0.17; od += dens(p + G.sun.xyz * 0.46, 0.0) * 0.32;
    let hh = sat((p.y - CB) / CH); let lit = exp(-od * 1.9) * 0.78 + exp(-od * 0.42) * 0.22; let pw = 1.0 - 0.45 * exp(-q * 0.9); let e = CLOUDL * G.sunCol.rgb * lit * pw * ph * 0.44 + mix(CLOUDD, HORC, 0.42 * hh) * mix(0.64, 0.98, smoothstep(0.0, 0.55, hh)) * (0.88 + 0.24 * tn(p.xz * 2.3 + p.y * 1.7).z) * mix(1.0, clamp(0.90 + 1.15 * pf + 0.42 * (tn(rot2(p.xz, 0.9) * 0.95 + 11.0).y - 0.5), 0.70, 1.28), 1.0 - 0.6 * hh); /* 雲底は泡のふくらみで明暗を付け、一枚の灰色の板にしない */ let a = 1.0 - exp(-q * dt * 3.2); L += T * a * e; T *= 1.0 - a; if (T < 0.02) { T = 0.0; break; } }
  let f = exp(-t0 * 0.024) * smoothstep(0.012, 0.045, d.y); return mix(c, c * T + L, f); }
@compute @workgroup_size(8, 8) fn bake(@builtin(global_invocation_id) id: vec3u) {
  let dim = textureDimensions(skyOut); let px = vec2u(id.x, id.y + u32(SK.x)); if (px.y >= dim.y || id.y >= u32(SK.y)) { return; }
  let u = (f32(px.x) + 0.5) / f32(dim.x); let v = 1.0 - (f32(px.y) + 0.5) / f32(dim.y); let el = v * 1.69 - 0.12; let az = (u - 0.5) * TAU; let d = vec3f(cos(el) * cos(az), sin(el), cos(el) * sin(az));
  textureStore(skyOut, vec2i(px), vec4f(sky(d, select(22, 44, SK.w > 0.5), u01(pcg(px.x * 1973u + px.y * 9277u)), SK.w), 1.0)); }
struct SV { @builtin(position) pos: vec4f, @location(0) ndc: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> SV { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0; var o: SV; o.pos = vec4f(p, 0.0, 1.0); o.ndc = p; return o; }
@fragment fn fs(i: SV) -> @location(0) vec4f { let a = G.invViewProj * vec4f(i.ndc, 0.5, 1.0); let d = normalize(a.xyz / a.w - G.eye.xyz); if (G.res.w < 0.5) { return vec4f(skyDir(d), 1.0); } let j = fract(52.9829189 * fract(dot(floor(i.pos.xy), vec2f(0.06711056, 0.00583715)))); return vec4f(sky(d, 44, j, 1.0), 1.0); }
