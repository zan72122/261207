// ===== 花びら：粒子計算（流れ場に沿う飛行 → くぼみでの滞留 → 着地と堆積）と描画 =====
struct Petal { p: vec3f, a: u32, v: vec3f, s: f32 }; // a: 帯(0..7, 7=野の花びら)|状態<<3|乱数<<8, s: 帯の媒介変数 または 残り時間
struct Sim { dt: f32, n: u32, frame: u32, ribs: u32, focus: vec4f, hol: array<vec4f, 4>, k: vec4f }; // focus: 中心xyz,半径 / hol: くぼみ xz,半径,底 / k: 堆積量, 風速10秒平均, _, 花びらの倍率
@group(1) @binding(0) var<uniform> S: Sim;
@group(1) @binding(1) var<storage, read_write> PT: array<Petal>;
@group(1) @binding(2) var<storage, read> RIB: array<vec4f>;  // 帯ごとに64点（xyz, 半幅）
@group(1) @binding(3) var<storage, read_write> DW: array<atomic<u32>>;
fn ribPt(r: u32, s: f32) -> vec4f { let u = clamp(s, 0.0, 0.9999) * 63.0; let i = u32(u); let f = u - f32(i); let a = RIB[r * 64u + i]; let b = RIB[r * 64u + min(63u, i + 1u)]; return mix(a, b, f); }
// 風の強さで帯の形が変わる：弱いと垂れて波が大きく遅く、強いと浮いて張り、細かくうねる
fn ribShape(r: u32, s: f32, t: f32) -> vec4f { let c = ribPt(r, s); let w = sat(G.wind.z / 10.0); let ph = f32(r) * 1.7; let sz = clamp(c.w / 6.0, 0.10, 1.0); let A = mix(9.0, 4.0, w) * sz * smoothstep(0.0, 0.12, s); let k = mix(7.0, 15.0, w); let y = A * 0.7 * sin(s * k * 1.0 - t * mix(0.16, 0.5, w) + ph) + mix(-3.0, 7.0, w) * sz * smoothstep(0.02, 0.3, s) * (1.0 - 0.7 * smoothstep(0.75, 1.0, s)); let x = A * sin(s * k * 0.62 - t * mix(0.11, 0.33, w) + ph * 2.0); return vec4f(c.x + x * 0.5, c.y + y, c.z + x, c.w * mix(1.5, 0.85, w)); }
fn curl(p: vec3f, t: f32) -> vec3f { let a = tn(p.xz * 0.11 + vec2f(t * 0.21, p.y * 0.09)); let b = tn(p.zx * 0.37 + vec2f(-t * 0.5, p.y * 0.31)); return (a.xyz - 0.5) * 2.0 + (b.xyz - 0.5) * 1.1; }
fn addDep(p: vec2f, amt: f32) { let n = i32(G.dep.w); let i = vec2i(floor((p - G.dep.xy) / G.dep.z)); if (i.x < 1 || i.y < 1 || i.x >= n - 1 || i.y >= n - 1) { return; } atomicAdd(&DW[u32(i.y * n + i.x)], u32(amt)); }
fn spawn(i: u32, first: bool) -> Petal { var q: Petal; let h = hash4(i * 747796405u + S.frame * 2891336453u + 17u); let g = hash4(i * 9781u + 5u); let rnd = u32(g.w * 16777215.0) << 8u;
  if (g.x < 0.72 && S.ribs > 0u) { var cw = array<f32, 7>(0.27, 0.42, 0.54, 0.68, 0.74, 0.83, 1.0); var r = 0u; for (var j = 0u; j < 6u; j++) { if (g.y > cw[j]) { r = j + 1u; } } /* 帯ごとの枚数の割合 */ q.s = select(h.x * 0.05, h.x, first); q.a = r | rnd; let c = ribShape(r, q.s, G.eye.w); q.p = c.xyz; q.v = vec3f(G.wind.x, 0.0, G.wind.y) * G.wind.z * 0.5; }
  else { let R = S.focus.w; var p = S.focus.xz + (h.xy - 0.5) * 2.0 * R; if (g.y > 0.45) { let k = u32(g.z * 2.99); let c = S.hol[k]; let a = h.x * TAU; p = c.xy + vec2f(cos(a), sin(a)) * c.z * (0.4 + 2.0 * h.y) - G.wind.xy * c.z * 1.2; } let y = terr(p).z; q.a = 7u | rnd; q.p = vec3f(p.x, y + 0.3 + pow(h.z, 2.2) * 13.0, p.y); q.v = vec3f(G.wind.x, 0.1, G.wind.y) * G.wind.z * 0.4; q.s = 5.0 + 16.0 * h.w; }
  return q; }
@compute @workgroup_size(64) fn init(@builtin(global_invocation_id) id: vec3u) { if (id.x < S.n) { PT[id.x] = spawn(id.x, true); } }
@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= S.n) { return; } var q = PT[i]; let dt = S.dt; let r = q.a & 7u; let st = (q.a >> 3u) & 1u; let h = hash4(i * 31u + S.frame * 1973u); let sd = f32(q.a >> 8u) / 16777216.0;
  if (st == 1u) { q.s -= dt; let sh = textureSampleLevel(f1T, smpC, uvA(q.p.xz), 0.0).w; let w = windSpeed(q.p.xz) * (1.0 - 0.85 * sh); if (q.s <= 0.0) { q = spawn(i, false); } else if (w > 8.5 && h.x < dt * 0.8) { q.a &= ~8u; q.v = vec3f(G.wind.x * 1.5, 1.6 + h.y, G.wind.y * 1.5); q.s = 6.0; } PT[i] = q; return; }
  let t = terr(q.p.xz); let gh = t.z; let hgt = q.p.y - gh; let inside = inA(q.p.xz); let sh = textureSampleLevel(f1T, smpC, uvA(q.p.xz), 0.0).w * inside;
  // 地形に沿う風：水平は流れ場、鉛直は斜面に沿う上昇・下降。地表とくぼみの中では弱まる
  let fl = mix(G.wind.xy, flowBasis(q.p.xz), inside); let prof = mix(0.45, 1.0, smoothstep(0.0, 9.0, hgt)) * (1.0 - 0.88 * sh * (1.0 - smoothstep(2.0, 14.0, hgt))); let sp = windSpeed(q.p.xz); var u = vec3f(fl.x, 0.0, fl.y) * sp * prof; u.y = (u.x * t.x + u.z * t.y) * exp(-max(0.0, hgt) / 22.0);
  let tb = curl(q.p, G.eye.w); u += tb * (0.55 + 0.13 * sp) * mix(1.0, 0.5, sh);
  // くぼみの渦：回りながら底へ寄る
  for (var k = 0; k < 3; k++) { let c = S.hol[k]; let d = q.p.xz - c.xy; let l = length(d); if (l < c.z * 1.5) { let m = (1.0 - smoothstep(c.z * 0.5, c.z * 1.5, l)) * (1.0 - smoothstep(3.0, 16.0, hgt)); let tan = vec2f(-d.y, d.x) / max(l, 0.5); let sw = tan * 2.0 * smoothstep(0.0, c.z * 0.5, l) - d / max(l, 0.5) * 0.65; u.x += sw.x * m; u.z += sw.y * m; } }
  let fall = 0.62 + 0.55 * sd; var tv = u - vec3f(0.0, fall, 0.0); var tau = 0.22;
  if (r < 7u) { // 帯：リボン状の断面（広く薄く、ねじれる）へ緩く引き戻す
    let c = ribShape(r, q.s, G.eye.w); let c2 = ribShape(r, q.s + 0.012, G.eye.w); let dl = c2.xyz - c.xyz; let L = max(length(dl), 0.01); let T = dl / L; var sdv = normalize(cross(vec3f(0.0, 1.0, 0.0), T)); let up = cross(T, sdv); let tw = q.s * 11.0 + f32(r) - G.eye.w * 0.12; let g = hash4(q.a >> 8u); let ox = (g.x + g.y + g.z - 1.5) * 0.66 + 0.22 * sin(q.s * 40.0 + f32(r)); let oy = (g.w - 0.5 + g.x - g.z) * 0.17; let e = sdv * cos(tw) + up * sin(tw); let f = up * cos(tw) - sdv * sin(tw); let goal = c.xyz + (e * ox + f * oy) * c.w * (1.0 + 0.5 * q.s); let sp2 = max(2.4, G.wind.z * 1.25) * (0.82 + 0.4 * sd); tv = T * sp2 + (goal - q.p) * 0.75 + tb * (0.5 + 0.05 * G.wind.z); tau = 0.5; q.s += dot(q.v, T) * dt / (L / 0.012);
    let weak = 1.0 - sat(G.wind.z / 9.0); if (h.y < dt * (0.012 + 0.05 * weak) || q.s >= 0.995) { if (q.s >= 0.995) { q = spawn(i, false); PT[i] = q; return; } q.a |= 7u; q.s = 14.0; } }
  q.v += (tv - q.v) * (1.0 - exp(-dt / tau)); q.p += q.v * dt; if (r == 7u) { q.s -= dt; }
  let g2 = hFast(q.p.xz); let gy = select(g2, terr(q.p.xz).z, abs(q.p.y - g2) < 4.0);
  if (q.p.y < gy + 0.05) { q.p.y = gy + 0.05; let w = sp * prof; let stick = select(0.06, 0.95, sh > 0.25) * (1.0 - smoothstep(2.6, 5.5, w)); if (h.z < max(stick, 0.02)) { q.a |= 15u; q.v = vec3f(0.0); q.s = 2.0 + 5.0 * h.w; addDep(q.p.xz, S.k.x * (0.7 + 0.6 * h.x) * mix(0.10, 1.0, smoothstep(0.10, 0.42, sh))); } else { q.v.y = 0.5 + 0.9 * h.w; } }
  if (r == 7u && (q.s <= 0.0 || distance(q.p.xz, S.focus.xz) > S.focus.w * 2.6)) { q = spawn(i, false); } PT[i] = q; }
// 堆積層：強風で風下へ少しずつ運ばれ、急な山は崩れて広がる
@group(1) @binding(4) var<storage, read_write> DN: array<u32>;
@compute @workgroup_size(8, 8) fn drift(@builtin(global_invocation_id) id: vec3u) { let n = i32(G.dep.w); let i = vec2i(id.xy); if (i.x >= n || i.y >= n) { return; } let k = u32(i.y * n + i.x); let a = f32(atomicLoad(&DW[k])); if (i.x < 1 || i.y < 1 || i.x >= n - 1 || i.y >= n - 1) { DN[k] = 0u; return; }
  let p = G.dep.xy + (vec2f(i) + 0.5) * G.dep.z; let sh = textureSampleLevel(f1T, smpC, uvA(p), 0.0).w; let w = windSpeed(p) * (1.0 - 0.8 * sh); let m = clamp((w - 4.5) * 0.010, 0.0, 0.09) * S.dt * 4.0; var s = a * (1.0 - m); let ux = i32(-sign(G.wind.x)); let uz = i32(-sign(G.wind.y)); let bx = f32(atomicLoad(&DW[u32(i.y * n + i.x + ux)])); let bz = f32(atomicLoad(&DW[u32((i.y + uz) * n + i.x)])); let fx = abs(G.wind.x) / (abs(G.wind.x) + abs(G.wind.y)); s += (bx * fx + bz * (1.0 - fx)) * m;
  let l = f32(atomicLoad(&DW[k - 1u])); let r = f32(atomicLoad(&DW[k + 1u])); let u = f32(atomicLoad(&DW[k - u32(n)])); let d = f32(atomicLoad(&DW[k + u32(n)])); s += (l + r + u + d - 4.0 * a) * 0.012; DN[k] = u32(clamp(s + 0.35, 0.0, 65000.0)); }
@compute @workgroup_size(64) fn copyDep(@builtin(global_invocation_id) id: vec3u) { if (id.x < arrayLength(&DN)) { atomicStore(&DW[id.x], DN[id.x]); } }

// ---- 描画：近い花びらは反った12三角形、遠い花びらは折れた2三角形。二つの描画に分けて束ねる
@group(1) @binding(5) var<storage, read> PR: array<Petal>;
@group(1) @binding(6) var<uniform> DR: vec4u; // 1個体の頂点数, 束ね数, 個数, 近=1/遠=0
struct PO { @builtin(position) pos: vec4f, @location(0) @interpolate(linear, centroid) col: vec3f };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> PO {
  var o: PO; o.pos = vec4f(0.0, 0.0, -1.0, 1.0); let k = vi / DR.x; let c = vi - k * DR.x; let i = ii * DR.y + k; if (i >= DR.z) { return o; } let q = PR[i]; let d = distance(q.p, G.eye.xyz); let zd = d * G.misc.w; let near = zd < 26.0; if (near != (DR.w == 1u)) { return o; }
  let c0 = G.viewProj * vec4f(q.p, 1.0); if (c0.w < 0.05 || abs(c0.x) > c0.w * 1.05 + 0.3 || abs(c0.y) > c0.w * 1.05 + 0.3) { return o; }
  let g = hash4(q.a >> 8u); let r = q.a & 7u; let rest = (q.a >> 3u) & 1u; let rib = r < 7u; var size = mix(0.030, 0.052, g.x); if (rib) { let c1 = RIB[r * 64u].w; size = mix(0.045, 0.085, g.x) * (1.0 + c1 * 0.60); } size *= S.k.w; let mn = G.res.z * G.misc.z * d; size = max(size, mn);
  // 回転：速さに応じて翻る
  let t = G.eye.w; let w = select(1.4 + 3.2 * g.y, 0.0, rest == 1u); let a = g.z * TAU + t * w; let b = g.w * TAU + t * w * 0.73 + sin(t * 1.7 + g.x * 9.0) * 0.6; let ca = cos(a); let sa = sin(a); let cb = cos(b); let sb = sin(b); var X = vec3f(cb, 0.0, -sb); var Y = vec3f(sb * sa, ca, cb * sa); var Z = vec3f(sb * ca, -sa, cb * ca); if (rest == 1u) { let n = terrN(terr(q.p.xz)); X = normalize(cross(n, vec3f(sb, 0.0, cb))); Y = n; Z = cross(X, Y); }
  var x = 0.0; var u = 0.0; if (DR.w == 1u) { var ss = array<f32, 36>(-1.0, 0.0, 0.0, -1.0, 0.0, -1.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, -1.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 0.0, -0.55, 0.0, 1.0, 0.55, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0); var uu = array<f32, 36>(0.18, 0.18, 0.5, 0.18, 0.5, 0.5, 0.18, 0.18, 0.5, 0.18, 0.5, 0.5, 0.5, 0.5, 0.74, 0.5, 0.74, 0.80, 0.5, 0.5, 0.74, 0.5, 0.80, 0.74, 0.80, 0.74, 1.0, 0.74, 0.80, 1.0, 0.0, 0.18, 0.18, 0.0, 0.18, 0.18); x = ss[c]; u = uu[c]; } else { var ss = array<f32, 6>(0.0, 1.0, 0.0, 0.0, 0.0, -1.0); var uu = array<f32, 6>(0.0, 0.55, 1.0, 0.0, 1.0, 0.55); x = ss[c]; u = uu[c]; }
  let wd = 0.46 * select(1.0, 0.92 * pow(sat(u * 1.32), 0.85) * (1.0 - 0.10 * smoothstep(0.8, 1.0, u)), DR.w == 1u); /* 付け根で細く先で広い、切れ込みのある桜の一枚：丸い板に見せない */ let bow = 0.30 + 0.25 * g.y; let l = vec3f(x * wd, bow * (u - 0.45) * (u - 0.45) + 0.22 * x * x, u - 0.5) * size; let p = q.p + X * l.x + Y * l.y + Z * l.z; let n = normalize(Y - X * x * 0.45 - Z * (u - 0.45) * 2.0 * bow);
  let cs = g.y * 3.99; let ci = u32(cs); var col = mix(PETC[ci], PETC[(ci + 1u) % 4u], fract(cs) * 0.5); if (rib) { let ox = abs(g.x + g.y + g.z - 1.5); col = mix(col * vec3f(1.0, 0.66, 0.76), min(col * 1.14, vec3f(0.97)), smoothstep(0.62, 0.10, ox)); } /* 帯の芯は明るく縁は濃く：束の厚みが読める */ col *= mix(0.72, 1.06, smoothstep(0.0, 0.5, u)) * (0.9 + 0.2 * g.x); let V = normalize(G.eye.xyz - p); let N = select(-n, n, dot(n, V) > 0.0); let nl = dot(N, G.sun.xyz); let sh = select(1.0, mix(select(0.62, 0.0, rest == 1u), 1.0, shadowAt(p, vec3f(0.0), 0)), d < 70.0) * cloudShade(q.p.xz); let fw = pow(sat(dot(-V, G.sun.xyz)), 4.0);
  let L = col * (G.sunCol.rgb * sh * (sat(nl * 0.8 + 0.2) * 0.85 + sat(-nl) * 0.80 + 0.6 * fw) + ambient(N, 1.0)); o.col = haze(L, p); o.pos = G.viewProj * vec4f(p, 1.0); return o; }
@fragment fn fs(i: PO) -> @location(0) vec4f { return vec4f(i.col, 1.0); }
