// ===== 地形：四分木の塊を束ね描画。1画素ごとに花畑の分布・道・堆積・影を計算 =====
@group(1) @binding(0) var<storage, read> CH: array<vec4f>;   // 原点x, 原点z, 1辺, 裾の深さ
struct TV { @builtin(position) pos: vec4f, @location(0) wp: vec3f };
const GN = 32u;
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> TV {
  let c = CH[ii]; let q = vi / 6u; let k = vi % 6u; let W = GN + 2u; var x = i32(q % W) - 1; var z = i32(q / W) - 1;
  var ox = array<i32, 6>(0, 0, 1, 1, 0, 1); var oz = array<i32, 6>(0, 1, 0, 0, 1, 1); x += ox[k]; z += oz[k];
  let cx = clamp(x, 0, i32(GN)); let cz = clamp(z, 0, i32(GN)); let skirt = f32(cx != x || cz != z);
  let p = c.xy + vec2f(f32(cx), f32(cz)) * c.z / f32(GN); let t = terr(p); var y = t.z - skirt * c.w;
  y += min(0.35, depAt(p) * 0.0045); var o: TV; o.wp = vec3f(p.x, y, p.y); o.pos = G.viewProj * vec4f(o.wp, 1.0); return o;
}
fn specCol(s: u32, r: f32) -> vec3f { let S = SPEC[s]; return mix(S.cout.rgb, S.cin.rgb, 0.30 + 0.25 * r); }
fn rib(p: vec2f) -> f32 { let a = 1.0 - abs(tn(rot2(p, 0.6) / vec2f(26.0, 40.0)).x * 2.0 - 1.0); let b = 1.0 - abs(tn(rot2(p, 1.9) / 11.0).y * 2.0 - 1.0); let c = 1.0 - abs(tn(rot2(p, 2.7) / 4.6).z * 2.0 - 1.0); return a * 0.55 + b * 0.30 + c * 0.15; } // 峰の岩肋（望遠で効く細かい段）
fn rdg(p: vec2f) -> f32 { let a = 1.0 - abs(tn(p / 190.0).x * 2.0 - 1.0); let b = 1.0 - abs(tn(rot2(p, 1.1) / 57.0).y * 2.0 - 1.0); let c = 1.0 - abs(tn(rot2(p, 2.2) / 27.0).z * 2.0 - 1.0); return a * 0.72 + b * 0.20 + c * 0.08; }
// 踏み固めた土の砂利：升目ごとに1粒、3段の大きさ。x=石か土か y=明るさ z=石の色
fn gravel(p: vec2f, px: f32) -> vec3f { var o = vec3f(0.0, 1.0, 0.5); var S9 = array<f32, 3>(0.034, 0.078, 0.19); var D9 = array<f32, 3>(0.60, 0.34, 0.10);
  for (var k = 0; k < 3; k++) { let s = S9[k]; let q = rot2(p, 0.4 + 1.1 * f32(k)) / s; let ic = floor(q); for (var j = 0; j < 9; j++) { let c = ic + vec2f(f32(j % 3) - 1.0, f32(j / 3) - 1.0); let h = hash4((u32(i32(c.x)) * 73856093u) ^ (u32(i32(c.y)) * 19349663u) ^ (u32(k) * 40503u + 77u)); if (h.w > D9[k]) { continue; } let e = q - c - 0.25 - 0.5 * h.xy; let a = h.z * 6.28; let v = rot2(e, a) * vec2f(1.0, 1.35 + 0.5 * h.x); let r = 0.18 + 0.22 * h.y; let l = length(v); let aa = clamp(px / s, 0.05, 0.6); let m = smoothstep(r + aa, r - aa, l); let sd = dot(e, rot2(G.sun.xz, 0.4 + 1.1 * f32(k))) / max(r, 0.05); if (m > 0.0) { o = mix(o, vec3f(1.0, 0.86 + 0.30 * clamp(sd, -1.0, 1.0) + 0.22 * (h.x - 0.5), h.z), m); } else { o.y *= mix(1.0, 0.78, smoothstep(r + 0.22, r, l) * smoothstep(0.1, -0.6, sd)); } } }
  return o; }
// 道に散った花びら：細長い一枚ずつ
fn roadPetal(p: vec2f, px: f32) -> f32 { let s = 0.105; let q = p / s; let c = floor(q); let h = hash4((u32(i32(c.x)) * 19349663u) ^ (u32(i32(c.y)) * 73856093u) ^ 911u); if (h.w > 0.17) { return 0.0; } let e = rot2(q - c - 0.3 - 0.4 * h.xy, h.z * 6.28); let l = length(e * vec2f(1.0, 1.7)); let aa = clamp(px / s, 0.05, 0.5); return smoothstep(0.22 + aa, 0.22 - aa, l); }
// 足元の下草：細い葉を4層、向きを変えて重ねる。x=明るさ y=枯れ具合
fn sod(p: vec2f, px: f32) -> vec2f { var o = vec2f(0.46, 0.08); var A = array<f32, 5>(0.35, 1.52, 2.65, 0.95, 2.05);
  for (var k = 0; k < 5; k++) { let L = f32(k) / 4.0; let sz = vec2f(0.013, 0.085) * (1.0 + 0.25 * f32(k % 3)); var q = rot2(p, A[k]) / sz + vec2f(f32(k) * 17.3, 0.0); let cx = floor(q.x); q.y += u01(pcg(u32(i32(cx) + 40000) + u32(k) * 7919u)); let id = vec2u(vec2i(i32(cx), i32(floor(q.y))) + vec2i(40000)); let h = hash4(id.x * 1973u + id.y * 9277u + u32(k) * 26699u); let f = vec2f(q.x - cx, fract(q.y)) - 0.5;
    let taper = 1.0 - pow(abs(f.y) * 2.0, 2.4); let off = (h.x - 0.5) * 0.45 + (f.y * f.y - 0.08) * (h.y - 0.5) * 2.2; let aa = clamp(px / sz.x, 0.06, 0.6); let w = 0.30 * taper; let m = smoothstep(w + aa, w - aa, abs(f.x - off)) * step(h.z, 0.78) * step(0.04, taper);
    let li = mix(0.50, 1.0, L) * (0.70 + 0.55 * h.w) * (0.86 + 0.30 * (f.y + 0.5)) * (1.0 - 0.22 * smoothstep(0.10, 0.0, abs(f.x - off))); o = mix(o, vec2f(li, step(0.93, h.w * 0.5 + h.y * 0.5) * 0.7), m); }
  return o; }
@fragment fn fs(i: TV) -> @location(0) vec4f {
  let pxw = max(length(dpdx(i.wp.xz)), length(dpdy(i.wp.xz)));
  let p = i.wp.xz; let d = distance(i.wp, G.eye.xyz); let zd = d * G.misc.w; let t = terr(p); var n = terrN(t); let c = cover(p);
  let n1 = tn(p * 0.9); let n2 = tn(rot2(p, 0.9) * 0.23); let n3 = tn(p / 13.0); let fine = 1.0 - smoothstep(20.0, 160.0, zd); let pxg = d * G.misc.z / sqrt(max(0.10, dot(n, normalize(G.eye.xyz - i.wp)))); let gk = smoothstep(22.0, 90.0, zd); var gr = vec4f(0.5); if (gk > 0.0) { gr = grain(p, pxg); }
  // 草の地色。近くは葉の陰で暗く、遠くは葉先の明るさに寄せる
  let farK = smoothstep(14.0, 130.0, zd); var g = grassCol(c.tint, n3) * mix(0.50, 0.88, farK) * (0.80 + 0.40 * mix(0.5, n2.x, 0.8) + 0.25 * (n1.y - 0.5) * fine + 0.55 * (tn(rot2(p, 1.7) * 3.7).x * 0.6 + tn(rot2(p, 0.5) * 8.3).y * 0.4 - 0.5) * (1.0 - smoothstep(25.0, 90.0, zd)) * smoothstep(8.0, 24.0, zd) + (0.45 * (tn(rot2(p, 1.7) * 0.62).z - 0.5) * (1.0 - smoothstep(300.0, 900.0, zd)) + 0.55 * (tn(rot2(p, 0.4) / 4.6 + 3.0).x - 0.5) * (1.0 - smoothstep(900.0, 2400.0, zd)) + 0.34 * (tn(rot2(p, 1.2) / 15.0 + 6.0).y - 0.5)) * smoothstep(20.0, 70.0, zd)); /* 草の束の明暗を3つの大きさで重ねる */
  g *= 1.0 + gk * 0.62 * (gr.x - 0.5); let gs = gust(p) * G.wind.w * G.wind.z / 9.0 * (1.0 - 0.8 * c.shelter); g *= 1.0 + 0.22 * gs * farK;
  if (zd < 26.0) { let nr = 1.0 - smoothstep(8.0, 26.0, zd); let sd = sod(p, pxw); g = mix(g, mix(g * sd.x * vec3f(0.92, 1.16, 0.88), SOIL[0] * sd.x * 0.58, sd.y * 0.45), nr); } // 足元：短い下草と枯れ葉の重なり
  // 花の色：遠いほど個体描画が粗くなるぶん、地面側の被覆を濃くする
  let gr2 = smoothstep(0.30, 0.70, tn(rot2(p, 0.8) / 2.7 + 8.0).y * 0.6 + tn(rot2(p, 2.0) / 7.3).w * 0.4); let speck = mix(smoothstep(0.35, 0.75, n1.x), mix(0.25 + 0.74 * gr2, 0.62, smoothstep(900.0, 2200.0, zd)), smoothstep(30.0, 220.0, zd)); let mixs = 1.06 * mix(specCol(c.sp, mix(n2.y, gr.w, gk)), specCol(c.sp2, mix(n2.z, gr.w, gk)), mix(c.mix2 * step(0.5, n1.z), step(gr.z, c.mix2), gk)) * (1.0 + gk * 0.30 * (gr.x - 0.5)); /* 個体と同じ割合で種を粒ごとに選ぶ */ var cov = sat(c.dens * mix(0.012, 0.82, smoothstep(14.0, 130.0, zd)) * mix(0.55, 1.25, speck)); { let c1 = tn(p / 5.3 + 4.0).x * 0.55 + tn(rot2(p, 1.1) / 13.0).y * 0.45; let ck = smoothstep(0.36, 0.60, c1); let far2 = smoothstep(700.0, 1600.0, zd); cov = sat(cov * mix(mix(0.28, 1.45, ck), 1.0, far2) * step(c.parcel, 0.5) + cov * step(0.5, c.parcel)); } cov = mix(cov, step(gr.y, cov), 0.62 * gk); /* 花の粒：被覆の割合だけ、画素の細かさで花の色を立てる */ // 株立ちの濃淡：花と草が混ざって濁らないよう、かたまりで分ける

  var col = mix(g, mixs * (0.86 + 0.2 * n2.w), cov);
  var ribv = 0.0;
  // 高い峰：花畑の上は青緑の林、さらに上は岩と残雪。遠い稜線を色の層で分ける
  if (max(abs(p.x), abs(p.y)) > 1000.0 && i.wp.y > 100.0) { // 峰の襞：尾根と谷筋の起伏を法線へ足す
    let ml = smoothstep(120.0, 330.0, i.wp.y); let pw = p + (tn(p / 230.0).xy - 0.5) * 130.0; let d1 = 34.0; let h0 = rdg(pw); let gx = rdg(pw + vec2f(d1, 0.0)) - h0; let gz = rdg(pw + vec2f(0.0, d1)) - h0; n = normalize(n + vec3f(-gx, 0.0, -gz) * 1.7 * ml);
    let gk = ml * (1.0 - smoothstep(1.2, 5.0, d * G.misc.z)); if (gk > 0.0) { let r0 = rib(pw); ribv = r0 * gk; let rx = rib(pw + vec2f(4.0, 0.0)) - r0; let rz = rib(pw + vec2f(0.0, 4.0)) - r0; n = normalize(n + vec3f(-rx, 0.0, -rz) * 1.5 * gk); } }
  if (max(abs(p.x), abs(p.y)) > 1000.0) { let hy = i.wp.y + 60.0 * (tn(p / 90.0).z - 0.5); let fo = smoothstep(120.0, 230.0, hy); let bumps = tn(p / 9.0); let qv = vec2f(select(p.x, p.y, abs(n.x) > abs(n.z)), i.wp.y * 1.5 + 0.25 * (p.x + p.y)); let gf = 1.0 - smoothstep(1.6, 5.5, d * G.misc.z); let grn = 1.0 + ((tn(qv / 14.0).x * 0.55 + tn(rot2(qv, 0.7) / 5.6).y * 0.45) - 0.5) * 0.95 * gf; /* 林の粒は斜面の向きに貼り、引き伸ばさない */ let up = smoothstep(150.0, 380.0, hy); let fw2 = smoothstep(0.42, 0.60, tn(rot2(p, 0.5) / vec2f(210.0, 74.0) + 3.0).x) * (1.0 - smoothstep(230.0, 330.0, hy)); /* 花畑の筋が林の間へ入り込む */ let fcol = mix(mix(FOREST[0], g, 0.35), MTN[0], up) * (0.78 + 0.30 * bumps.x) * (0.80 + 0.40 * tn(p / 47.0).y) * grn * (1.0 + 0.42 * (gr.x - 0.5)); col = mix(col, fcol, fo * 0.92 * (1.0 - 0.75 * fw2)); let rk = smoothstep(290.0, 480.0, hy + 160.0 * (1.0 - n.y)); col = mix(col, mix(MTN[1], FOREST[2], 0.35 + 0.4 * n3.x) * (0.80 + 0.30 * rdg(p)) * mix(1.0, grn, 0.7) * (1.0 + 0.30 * (gr.x - 0.5)), rk); let sn = smoothstep(400.0, 620.0, hy + 210.0 * (0.62 - rdg(p)) + 60.0 * (tn(p / 120.0).w - 0.5)) * smoothstep(0.46, 0.76, n.y) * (1.0 - 0.80 * smoothstep(0.66, 0.84, ribv)); col = mix(col, FOREST[3], sn); }
  // 土の道：轍・砂利・散った花びら
  let rd = c.road + (n3.y - 0.5) * 0.9 + (n1.w - 0.5) * 0.35 * fine; let road = (1.0 - smoothstep(-0.05, 0.55, rd)) * step(0.02, c.allow + 1.0); let pbn = tn(rot2(p, 0.35) * 5.1).x * 0.40 + tn(rot2(p, 1.23) * 9.7).y * 0.35 + tn(rot2(p, 2.2) * 21.0).z * 0.25; let peb = smoothstep(0.54, 0.70, pbn) * fine; var soil = mix(SOIL[0], SOIL[1], n2.z * 0.7 + 0.3 * n1.x) * (0.86 + 0.28 * n1.y); soil = mix(soil, SOIL[2], peb * 0.30); if (zd < 60.0) { let gv = gravel(p, pxw); let k9 = 1.0 - smoothstep(34.0, 60.0, zd); soil = mix(soil * mix(1.0, gv.y, k9), mix(SOIL[2], SOIL[3], gv.z) * gv.y, gv.x * k9 * 0.85); let pl = roadPetal(p, pxw) * k9 * smoothstep(0.40, 0.62, n1.x); soil = mix(soil, SPEC[7].cout.rgb, pl * 0.9); }
  // 建物の足元・空き地は踏み固めた土と短い草
  let bare = (1.0 - c.allow) * (1.0 - c.wet); let gb = 1.0 - smoothstep(14.0, 40.0, length(p)); col = mix(col, mix(soil, g * 1.15, mix(0.62 * smoothstep(0.35, 0.6, n3.z) * smoothstep(0.30, 0.62, n1.x * 0.5 + tn(p * 3.1).y * 0.5), 0.86 + 0.14 * smoothstep(0.42, 0.62, n1.x * 0.6 + n1.z * 0.4), gb)), bare * 0.85); /* 姫の丘の空き地は刈り込んだ短い草 */ col = mix(col, soil, road);
  // 川辺：濡れた石と砂
  let shore = smoothstep(0.86, 1.0, c.wet); { var sand = mix(SOIL[2], SOIL[3], n1.x) * (0.55 + 0.4 * n1.z); let k9 = (1.0 - smoothstep(34.0, 60.0, zd)) * shore; if (k9 > 0.0) { let gv = gravel(p + 7.7, pxw); sand = mix(sand * mix(1.0, gv.y, k9), mix(SOIL[3], SOIL[2], gv.z) * gv.y * 0.95, gv.x * k9 * 0.9) * mix(1.0, 0.86 + 0.28 * tn(p * 23.0).y, k9); } col = mix(col, sand, shore * (1.0 - c.allow)); }
  // 急斜面は土と岩が覗く
  let steep = smoothstep(0.80, 0.62, n.y) * (0.5 + 0.5 * n2.x); col = mix(col, mix(SOIL[3], SOIL[0], n3.w), steep * 0.75);
  // 花びらの堆積：薄い層は桜色、重なるほど濃い紅へ（流れ→滞留→痕跡）
  let dp = depAt(p + (n1.xy - 0.5) * 0.5 * fine); if (dp > 0.01) { let k = 1.0 - exp(-dp * 0.55); let deep = smoothstep(0.8, 9.0, dp); let grain = mix(1.0, 0.72 + 0.56 * tn(p * 9.0).x, fine); let dc = mix(mix(DRIFT[0], DRIFT[1], smoothstep(0.0, 0.45, deep)), DRIFT[2], smoothstep(0.35, 1.0, deep)) * grain; let pn = 0.5 * tn(p * 1.7).x + 0.3 * tn(rot2(p, 0.8) * 0.52).y + 0.2 * tn(p * 5.1).z; let mk = smoothstep(pn - 0.09, pn + 0.09, 1.05 * k - 0.02); col = mix(col, dc, sat(mk * (0.80 + 0.35 * deep)) * 0.97); }
  // 細かな凹凸で法線を揺らす
  let e = 0.5; let bx = tn((p + vec2f(e, 0.0)) * 0.9).y - n1.y; let bz = tn((p + vec2f(0.0, e)) * 0.9).y - n1.y; n = normalize(n + vec3f(-bx, 0.0, -bz) * 0.55 * fine);
  let sh = c.sunv * cloudShade(p) * shadowAt(i.wp, vec3f(0.0, 1.0, 0.0), select(1, 0, zd < 40.0)); let nl = dot(n, G.sun.xyz); let dif = mix(sat(nl), sat(nl * 0.6 + 0.4), mix(0.55, 0.20, farK) * (1.0 - road)); // 草むらは回り込みが大きい
  let ao = c.ao * mix(0.62, 1.0, farK); let shf = cov * (1.0 - sh) * (1.0 - road); var o = col * (G.sunCol.rgb * dif * sh + shadeAmb(ambient(n, ao), 0.85 * shf)) + veil(sh, ao) * (1.0 - 0.72 * shf); /* 日陰の花は透ける光で色を保つ */ let V = normalize(G.eye.xyz - i.wp); o += col * G.sunCol.rgb * sh * pow(sat(dot(-V, G.sun.xyz)), 3.0) * 0.35 * farK; // 逆光で花と葉が透ける
  return vec4f(haze(o, i.wp), 1.0);
}
