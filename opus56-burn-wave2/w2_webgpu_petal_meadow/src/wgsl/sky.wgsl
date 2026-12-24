// ===== 空：雲を体積として積分し、全天図へ焼く（計算シェーダ）。背景描画はそれを引く =====
@group(1) @binding(0) var skyOut: texture_storage_2d<rgba16float, write>;
@group(1) @binding(1) var<uniform> SK: vec4f; // 開始行, 行数, 雲の時刻, _
fn n3(p: vec3f) -> f32 { let z = floor(p.z); let f = p.z - z; let a = tn(p.xy + z * vec2f(17.0, 31.0)); let b = tn(p.xy + (z + 1.0) * vec2f(17.0, 31.0)); let s = f * f * (3.0 - 2.0 * f); return mix(a.x, b.x, s); }
fn dens(p: vec3f) -> f32 { // p: km。雲底 1.2km〜頂 2.9km の積雲
  let h = (p.y - 1.2) / 1.7; if (h < 0.0 || h > 1.0) { return 0.0; } let w = p + vec3f(SK.z, 0.0, SK.z * 0.2); let base = tn(w.xz * 0.62 + 3.1).x * 0.62 + tn(rot2(w.xz, 0.8) * 1.5 + 9.0).y * 0.38; let cov = smoothstep(0.50, 0.74, base); let top = 0.12 + 0.88 * cov * cov; if (h > top || cov <= 0.0) { return 0.0; }
  var d = cov * 1.05 + 0.06; d -= 0.62 * (1.0 - n3(vec3f(w.x * 3.1, w.z * 3.1, w.y * 3.3))) * mix(0.6, 1.0, h); d -= 0.34 * n3(vec3f(w.x * 8.7, w.z * 8.7, w.y * 9.1)); d -= 0.14 * n3(vec3f(w.x * 21.0, w.z * 21.0, w.y * 20.0)); d *= smoothstep(0.0, 0.07, h) * smoothstep(top, top * 0.5, h); return max(0.0, d) * 7.0; }
@compute @workgroup_size(8, 8) fn bake(@builtin(global_invocation_id) id: vec3u) {
  let dim = textureDimensions(skyOut); let px = vec2u(id.x, id.y + u32(SK.x)); if (px.y >= dim.y || id.y >= u32(SK.y)) { return; }
  let u = (f32(px.x) + 0.5) / f32(dim.x); let v = 1.0 - (f32(px.y) + 0.5) / f32(dim.y); let el = v * 1.69 - 0.12; let az = (u - 0.5) * TAU; let d = vec3f(cos(el) * cos(az), sin(el), cos(el) * sin(az));
  let y = sat(d.y); let s = max(0.0, dot(d, G.sun.xyz)); var c = mix(G.horCol.rgb, G.skyCol.rgb, 1.0 - exp(-y * 4.2)) ; c = mix(c, ZEN, smoothstep(0.25, 1.0, y) * 0.75);
  c = mix(c, HAZEW, 0.55 * exp(-y * 13.0)); c += G.sunCol.rgb * (0.055 * pow(s, 5.0) + 0.16 * pow(s, 60.0) + 3.0 * smoothstep(0.99985, 0.99995, s));
  if (d.y > 0.012) {
    let t0 = 1.2 / d.y; let t1 = min(2.9 / d.y, 46.0); if (t0 < 44.0) { var T = 1.0; var L = vec3f(0.0); let N = 40; let dt = (t1 - t0) / f32(N); let j = u01(pcg(px.x * 1973u + px.y * 9277u));
      for (var i = 0; i < N; i++) { let p = d * (t0 + (f32(i) + j) * dt); let q = dens(p); if (q > 0.002) { var od = 0.0; for (var k = 1; k <= 4; k++) { od += dens(p + G.sun.xyz * 0.11 * f32(k) * f32(k) * 0.6) * 0.11 * f32(k); } let lit = exp(-od * 2.4) * 0.80 + exp(-od * 0.55) * 0.20; let pw = 1.0 - 0.55 * exp(-q * 2.5); let ph = 0.75 + 0.9 * pow(s, 5.0); let hh = sat((p.y - 1.2) / 1.4); let e = CLOUDL * G.sunCol.rgb * lit * pw * ph * 0.62 + mix(CLOUDD, G.skyCol.rgb * 1.35, hh) * 0.62; let a = 1.0 - exp(-q * dt * 2.4); L += T * a * e; T *= 1.0 - a; if (T < 0.02) { break; } } }
      let f = exp(-t0 * 0.030); c = mix(c, c * T + L, f * smoothstep(0.012, 0.05, d.y)); } }
  textureStore(skyOut, vec2i(px), vec4f(c, 1.0));
}
struct SV { @builtin(position) pos: vec4f, @location(0) ndc: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> SV { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0; var o: SV; o.pos = vec4f(p, 0.0, 1.0); o.ndc = p; return o; }
@fragment fn fs(i: SV) -> @location(0) vec4f { let a = G.invViewProj * vec4f(i.ndc, 0.5, 1.0); let d = normalize(a.xyz / a.w - G.eye.xyz); return vec4f(skyDir(d), 1.0); }
