"use strict";
/* ============================================================ クラゲ・タツノオトシゴ・チンアナゴ・マンタ */
function eyePart(B, ex, ey, ez, er, dir, iris, sx = 1) {      // 目玉ひとつ（dir: 向き、s>0 が手前側）
  const s = Math.sign(dir.z) || 1, o = dir.clone().normalize(), ax = V3(1, 0, 0).addScaledVector(o, -o.x).normalize(), ay = V3().crossVectors(o, ax).multiplyScalar(s); if (ay.y < 0) ay.negate(); const R = 6, Q = 16, rows = [], c = col(iris);
  for (let i = 0; i <= R; i++) { const th = i / R * PI * .62, r = []; for (let j = 0; j < Q; j++) { const f = j / Q * TAU, a = Math.sin(th) * Math.cos(f), b = Math.sin(th) * Math.sin(f), d = Math.cos(th); r.push(B.v(ex + (ax.x * a + ay.x * b + o.x * d) * er, ey + (ax.y * a + ay.y * b + o.y * d) * er, ez + (ax.z * a + ay.z * b + o.z * d) * er, i / R * 1.24 * Math.cos(f) * sx, i / R * 1.24 * Math.sin(f), c, 1)); } rows.push(r); }
  for (let i = 0; i < R; i++) for (let j = 0; j < Q; j++) { const a = rows[i][j], b = rows[i][(j + 1) % Q], c2 = rows[i + 1][(j + 1) % Q], d = rows[i + 1][j]; if (s > 0) B.q(d, c2, b, a); else B.q(a, b, c2, d); }
}
/* 曲線にそって太さの変わる管 */
function tubeTo(B, pts, rad, cf, { n = 24, q = 10, sq = 1, k = 3, k1 = null, k2 = 0, cap = true } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts), rows = []; let a = V3(0, 0, 1);
  for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPoint(t), d = cv.getTangent(t), b = V3().crossVectors(d, a).normalize(); const a2 = V3().crossVectors(b, d).normalize(); a = a2; const r = rad(t), w = []; for (let j = 0; j < q; j++) { const f = j / q * TAU, ca = Math.cos(f), sa = Math.sin(f); w.push(B.v(p.x + (b.x * ca + a2.x * sa * sq) * r, p.y + (b.y * ca + a2.y * sa * sq) * r, p.z + (b.z * ca + a2.z * sa * sq) * r, t, j / q, cf(t, ca, sa), k, k1 ? k1(t) : 0, k2 ? k2(t) : 0)); } rows.push(w); }
  B.grid(rows, true);
  if (cap) for (const [t, r, f] of [[0, rows[0], 1], [1, rows[n], 0]]) { const p = cv.getPoint(t), c = B.v(p.x, p.y, p.z, t, 0, cf(t, 0, 0), k, k1 ? k1(t) : 0, k2 ? k2(t) : 0); for (let j = 0; j < q; j++) f ? B.i.push(r[(j + 1) % q], r[j], c) : B.i.push(r[j], r[(j + 1) % q], c); }
}
function buildSeahorse() {
  const B = new GeoB(), F = new GeoB(), c0 = col('#c07cf4'), c1 = col('#ffd9f4'), c2 = col('#7a3fc4'), o = new THREE.Color();
  const spine = [[-.02, .335, 0], [-.105, .27, 0], [-.135, .15, 0], [-.07, .03, 0], [-.025, -.09, 0], [-.055, -.21, 0], [-.10, -.32, 0], [-.075, -.43, 0], [.015, -.475, 0], [.075, -.42, 0], [.045, -.355, 0], [-.005, -.375, 0]].map(a => V3(...a));
  const rf = curveFn([[0, .066], [.10, .068], [.22, .098], [.34, .122], [.46, .095], [.6, .052], [.78, .032], [1, .013]]);
  tubeTo(B, spine, t => rf(t) * (1 + .11 * Math.pow(Math.abs(Math.sin(t * 58)), 3) * (1 - t * .4)), (t, ca) => { const k = Math.pow(Math.abs(Math.sin(t * 58)), 3); o.copy(c0).lerp(c1, sat(-ca * .9 + .1) * .85); o.lerp(c2, sat(ca) * .55); o.lerp(c1, k * .35); return o; }, { n: 96, q: 16, sq: .82 });
  /* 頭と長い口 */
  tubeTo(B, [[-.075, .355, 0], [-.01, .375, 0], [.06, .355, 0], [.13, .325, 0], [.20, .30, 0], [.245, .288, 0]].map(a => V3(...a)), curveFn([[0, .025], [.12, .078], [.32, .084], [.52, .046], [.72, .030], [.93, .034], [1, .022]]), (t, ca) => o.copy(c0).lerp(c1, sat(-ca * .7 + .15) * .8 + smooth(.8, 1, t) * .4), { n: 30, q: 16, sq: .86 });
  for (let i = 0; i < 5; i++) { const a = -.5 + i * .33; tubeTo(B, [V3(-.035 + a * .055, .425, 0), V3(-.045 + a * .10, .47, 0), V3(-.052 + a * .15, .505 - Math.abs(a) * .03, 0)], t => .016 * (1 - t * .75), () => o.copy(c1), { n: 4, q: 6 }); }
  for (const s of [1, -1]) { eyePart(B, .022, .378, s * .055, .036, V3(.32, .08, s), '#ffe07a'); const R = 5, rows = []; for (let i = 0; i <= R; i++) { const r = []; for (let j = 0; j < 12; j++) { const f = j / 12 * TAU, q = i / R * .030; r.push(B.v(.060 + Math.cos(f) * q, .330 + Math.sin(f) * q * .8, s * (.066 - (i / R) ** 2 * .008), 0, 0, o.copy(col('#ff7fae')).lerp(c0, smooth(.2, 1, i / R)), 3)); } rows.push(r); } for (let i = 0; i < R; i++) for (let j = 0; j < 12; j++) { const a = rows[i][j], b = rows[i][(j + 1) % 12], c = rows[i + 1][(j + 1) % 12], d = rows[i + 1][j]; s > 0 ? B.q(d, c, b, a) : B.q(a, b, c, d); } }
  const sheet = (fn, nu, nv, a, b, fl, k2) => { const rows = []; for (let i = 0; i <= nv; i++) { const v = i / nv, r = []; for (let j = 0; j <= nu; j++) { const u = j / nu, p = fn(u, v); r.push(F.v(p[0], p[1], p[2], u, v, o.copy(a).lerp(b, v), 4, fl * v, k2)); } rows.push(r); } F.grid(rows); };
  sheet((u, v) => { const y = lerp(.13, -.075, u), x = -.215 + Math.pow(u - .3, 2) * .27 + (u > .3 ? (u - .3) * .06 : 0); return [x - v * .15 * Math.sin(PI * lerp(.18, .9, u)), y + v * .035, 0]; }, 14, 5, col('#e7b2ff'), col('#fff2ff'), .035, 2);
  for (const s of [1, -1]) sheet((u, v) => [-.065 - v * .075 * Math.sin(PI * lerp(.2, .85, u)), lerp(.335, .255, u), s * (.066 + v * .03)], 6, 4, col('#e7b2ff'), col('#fff2ff'), .02, 3 * s);
  return { body: B.build(), fin: F.build() };
}
/* チンアナゴ：まっすぐな管を、頂点シェーダで砂から出して曲げる。y = -s（頭の先からの距離） */
const EEL_L = 1.75;
function buildEel() {
  const B = new GeoB(), n = 60, q = 14, rows = [], R = s => .076 * Math.sqrt(1 - Math.pow(1 - Math.min(s / .085, 1), 2)) * (1 - .12 * smooth(.1, .3, s));
  for (let i = 0; i <= n; i++) { const s = Math.pow(i / n, 1.5) * EEL_L, r = Math.max(.001, R(s)), w = []; for (let j = 0; j < q; j++) { const f = j / q * TAU; w.push(B.v(Math.cos(f) * r, -s, Math.sin(f) * r, .5 - Math.cos(f) * r / .19, 1 - s / EEL_L, WHITE, 0)); } rows.push(w); } B.grid(rows, true);
  for (const s of [1, -1]) eyePart(B, .016, -.078, s * .054, .036, V3(.15, .35, s), '#ffe9a0');
  return B.build();
}
const EEL_VS = /* glsl */`{ float E = iSw.w, s = -p.y, a = E - s, H = 1.45 + iSw.z*.5, Lh = .30; float u = clamp((a - (E - Lh))/Lh, 0., 1.); float hy = a - u*Lh; vec2 c = vec2(Lh/H*(1.-cos(H*u)), hy + Lh/H*sin(H*u)); float th = H*u; float w = clamp(a/max(E,.3), 0., 1.2); float bd = iSw.y*sin(iSw.x + a*2.2)*w*w*.55, bd2 = iSw.y*cos(iSw.x*.83 + a*1.7)*w*w*.3;
  float ct = cos(th), st = sin(th); vec3 q0 = p; p.x = c.x + q0.x*ct + bd; p.y = c.y - q0.x*st; p.z = q0.z + bd2; n = normalize(vec3(n.x*ct + n.y*st, -n.x*st + n.y*ct, n.z)); if (a < -.12) { p.y = -.12; } }`;
function paintEel(kind) {
  const [c, g] = mkCanvas(128, 1024), r = mulberry(12 + kind); const y = s => s / EEL_L * 1024, o = (x, yy, rx, ry, cl) => { g.fillStyle = cl; g.beginPath(); g.ellipse(x, yy, rx, ry, 0, 0, TAU); g.fill(); };
  if (kind === 0) { g.fillStyle = '#fff6ea'; g.fillRect(0, 0, 128, 1024); for (let i = 0; i < 420; i++) o(r() * 128, y(.10) + r() * 900, 1.5 + r() * 2.6, 1.5 + r() * 2.6, '#3a2f4a'); o(64, y(.20), 30, 15, '#3a2f4a'); o(64, y(.62), 26, 15, '#3a2f4a'); }
  else { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 128, 1024); for (let s = .11; s < EEL_L; s += .135) { g.fillStyle = '#ff8a2e'; g.beginPath(); g.moveTo(0, y(s)); g.quadraticCurveTo(64, y(s + .02), 128, y(s)); g.lineTo(128, y(s + .068)); g.quadraticCurveTo(64, y(s + .088), 0, y(s + .068)); g.fill(); } }
  o(26, y(.095), 13, 9, 'rgba(255,110,140,.55)'); o(100, y(.095), 13, 9, 'rgba(255,110,140,.55)'); g.strokeStyle = 'rgba(80,30,50,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, y(.050)); g.quadraticCurveTo(20, y(.082), 34, y(.068)); g.stroke();
  return canvasTex(c, { aniso: 8 });
}
/* クラゲ：かさ・四つ葉の胃・ふちのひだ・長い足 */
function buildJelly() {
  const B = new GeoB(), o = new THREE.Color(), N = 18, M = 40, prof = t => { const a = t * PI * .56; return [Math.sin(a) * .5 * (1 + .05 * Math.sin(t * PI)), Math.cos(a) * .44 - .02]; };
  for (const inner of [0, 1]) { const rows = []; for (let i = 0; i <= N; i++) { const t = i / N, [r, y] = prof(t), k = inner ? .90 : 1, w = []; for (let j = 0; j <= M; j++) { const f = j / M * TAU, sc = 1 + .045 * Math.pow(t, 6) * Math.cos(f * 16); w.push(B.v(Math.cos(f) * r * k * sc, (y - (inner ? .02 : 0)) * k - .035 * Math.pow(t, 8) * Math.cos(f * 16), Math.sin(f) * r * k * sc, j / M, t, WHITE, 0, inner)); } rows.push(w); } B.grid(inner ? rows.reverse() : rows); }
  for (let a = 0; a < 4; a++) { const cx = Math.cos(a * PI / 2 + PI / 4) * .135, cz = Math.sin(a * PI / 2 + PI / 4) * .135, rows = []; for (let i = 0; i <= 8; i++) { const th = i / 8 * PI, w = []; for (let j = 0; j < 12; j++) { const f = j / 12 * TAU; w.push(B.v(cx + Math.sin(th) * Math.cos(f) * .105, .15 + Math.cos(th) * .055, cz + Math.sin(th) * Math.sin(f) * .105, 0, 0, WHITE, 2)); } rows.push(w); } B.grid(rows, true); }
  /* ひだのある口の腕（リボン）と細い足 */
  const rib = (f0, r0, L, wd, k1, seg, tw) => { const rows = []; for (let i = 0; i <= seg; i++) { const t = i / seg, r = r0 * (1 - t * .35), w = wd * (1 - Math.pow(t, 2) * .85) * (.75 + .25 * Math.cos(t * 30)); const row = []; for (let j = 0; j <= 2; j++) { const e = (j - 1) * w, an = f0 + t * tw; row.push(B.v(Math.cos(f0) * r - Math.sin(an) * e, -.06 - t * L, Math.sin(f0) * r + Math.cos(an) * e, j / 2, t, WHITE, 3, k1)); } rows.push(row); } B.grid(rows); };
  for (let i = 0; i < 5; i++) rib(i / 5 * TAU + .3, .10, .95 + .25 * (i % 2), .070, 1, 26, 5);
  for (let i = 0; i < 16; i++) rib(i / 16 * TAU, .455, 1.15 + .45 * ((i * 7) % 5) / 5, .011, .6, 20, .3);
  for (const s of [-1, 1]) eyePart(B, s * .135, .085, .455, .042, V3(s * .25, .05, 1), '#ffffff', 1);
  { const pts = [[-.045, .028, .497], [0, -.004, .507], [.045, .028, .497]].map(a => V3(...a)); tubeTo(B, pts, () => .0085, () => o.set('#3a1d58'), { n: 10, q: 6, k: 5 }); }
  return B.build();
}
const JELLY_VS = /* glsl */`{ float t = iSw.x, dn = clamp((.42 - p.y)/.5, 0., 1.), sq = sin(t); if (aK.x < .5 || aK.x > .5 && aK.x < 1.5 || aK.x > 4.5) { float r = 1. + iSw.y*(-.20*sq*dn*dn + .05*sq); p.xz *= r; p.y *= 1. + iSw.y*.10*sq; }
  else if (aK.x > 2.5) { float q = uv.y; float r = 1. - iSw.y*.17*sin(t - q*2.6)*(1.-q*.4); p.xz *= r; p.x += sin(t*.5 - q*4.2 + atan(position.z,position.x))*.09*q*aK.y + iSw.z*q*q*.5; p.z += cos(t*.43 - q*3.6)*.07*q; p.y *= 1. + iSw.y*.08*sin(t - q*2.); } }`;
const JELLY_FS = GL_GLOW + /* glsl */`
void main(){ int i = int(vSt.x + .5); vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n,v) < 0.) n = -n; float fc = sat(dot(n,v)), rim = pow(1.-fc, 1.7), g = vGl.w, pr = vSt.z*(.5+.5*sin(uTime*3.+vP.x*4.)), m = max(g, pr*.4);
  if (vK.x > .5 && vK.x < 1.5) { vec3 c = eyeball(n, v, i); gl_FragColor = vec4(tankFog(i,c,vP), 1.); return; }
  if (vK.x > 4.5) { gl_FragColor = vec4(vC*.35, 1.)*.9; return; }
  vec3 gc = vGl.rgb, hi = mix(gc, vec3(1.), .45), L = tankLight(i, vP, n); vec3 c; float a;
  if (vK.x < .5) { float rays = .5 + .5*cos(vUv.x*201.); a = .10 + .62*rim + .10*smoothstep(.55,1.,vUv.y)*rays; c = (vec3(.55,.66,.95)*L*.55 + vec3(.10,.15,.30))*(1.-sat(m)*.5) + (mix(gc,hi,rim)*(.45 + 1.0*rim) + hi*.45*smoothstep(.86,1.,vUv.y))*m; float sp = pow(sat(dot(n, normalize(vec3(-.3,1.,.25)+v))), 60.); c += sp*vec3(1.2)*(.25+m); a = min(1., a + sp*.6); }
  else if (vK.x < 2.5) { a = (.42 + .3*rim)*(.30 + .70*sat(m)); c = vec3(.75,.75,1.)*L*.7*(1.-sat(m)*.5) + hi*m*1.15; }
  else { float q = vUv.y; a = (.52 - .40*q)*(vK.y > .8 ? 1. : .85)*smoothstep(1.,.8,q); c = vec3(.45,.55,.85)*L*.5 + vec3(.05,.08,.16) + mix(hi, gc, q)*m*(1.05 - .45*q); }
  gl_FragColor = vec4(tankFog(i,c,vP)*a, a*.80); }`;
function buildCreatures() {
  const sh = buildSeahorse(); mkKind('horse', [{ geo: sh.body, vs: 'p.x += sin(iSw.x*.6 + p.y*4.)*.018*smoothstep(.1,-.45,p.y);' , swim: false }, { geo: sh.fin, map: TEX.fin, fs: FIN_FS, fin: 1, swim: false, vs: 'p.z += aK.y*sin(iSw.x*3. - uv.x*9.)*1.2; p.x += aK.y*cos(iSw.x*3. - uv.x*7.)*.4;' }], { uLid: { value: col('#c07cf4') }, uSk: { value: 0 } });
  const eg = buildEel(); for (const i of [0, 1]) mkKind('eel' + i, [{ geo: i ? eg.clone() : eg, map: paintEel(i), vs: EEL_VS, swim: false }], { uLid: { value: col('#ffe6cf') }, uSk: { value: 0 } });
  mkKind('jelly', [{ geo: buildJelly(), vs: JELLY_VS, fs: JELLY_FS, swim: false, fin: 1, ro: 11 }], { uLid: { value: col('#e2d8ff') } });
}
/* ============================================================ マンタ：床のモザイクと同じ形・同じ石の色で光る */
const MANTA = {};
function mantaGeo(N = 72, M = 30, eye = 1) {
  const B = new GeoB(), th = curveFn([[0, .118], [.08, .112], [.18, .070], [.4, .036], [.7, .017], [1, .003]]);
  for (const sd of [1, -1]) { const rows = []; for (let i = 0; i <= N; i++) { const x = lerp(-1, 1, i / N), s = Math.abs(x), a = M_LE(Math.min(.9995, s)), b = M_TE(Math.min(.9995, s)), r = []; for (let j = 0; j <= M; j++) { const t = j / M, c = (1 - Math.cos(t * PI)) / 2, f = lerp(a, b, c), h = th(s) * Math.pow(Math.sin(PI * Math.pow(t, .62)), .8) * (sd > 0 ? 1 : .62) * (s > .999 ? 0 : 1); r.push(B.v(x, h * sd, f, (x - MOS.x0) / (MOS.W * MOS.sx), (f - MOS.f0) / (MOS.H * MOS.sx), WHITE, 0, sd)); } rows.push(r); } if (sd < 0) rows.reverse(); B.grid(rows); }
  /* 頭の前の2枚の「うで」 */
  for (const s of [1, -1]) { const rows = [], n = 14, q = 12; for (let i = 0; i <= n; i++) { const t = i / n, w = .046 * (1 - Math.pow(t, 3) * .8), r = []; const cx = s * (.125 + .035 * Math.sin(t * 2.4)), cf = .30 + t * .26, cy = -.02 - t * t * .06; for (let j = 0; j < q; j++) { const f = j / q * TAU, x = cx + Math.cos(f) * w * .85, y = cy + Math.sin(f) * w * .55; r.push(B.v(x, y, cf, (x - MOS.x0) / (MOS.W * MOS.sx), (cf - MOS.f0) / (MOS.H * MOS.sx), WHITE, 1, Math.sin(f) >= 0 ? 1 : -1, t)); } rows.push(r); } if (s) B.grid(rows.reverse(), true); }
  /* しっぽ */
  { const rows = [], n = 24, q = 8; for (let i = 0; i <= n; i++) { const t = i / n, w = .024 * (1 - t * .88), r = []; for (let j = 0; j < q; j++) { const f = j / q * TAU; r.push(B.v(Math.cos(f) * w, .015 + Math.sin(f) * w, -.40 - t * .85, 0, 0, WHITE, 2, 1, t)); } rows.push(r); } B.grid(rows, true); }
  /* 目 */
  for (const s of [1, -1]) { const rows = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI, r = []; for (let j = 0; j < 16; j++) { const f = j / 16 * TAU, nx = Math.cos(a) * s, ny = Math.sin(a) * Math.cos(f), nz = Math.sin(a) * Math.sin(f); r.push(B.v(s * .176 + nx * .030 * eye, -.012 + ny * .034 * eye, .300 + nz * .034 * eye, ny, nz, WHITE, 3, 1, Math.cos(a))); } rows.push(r); } B.grid(s > 0 ? rows.reverse() : rows, true); }
  const g = B.build(false);
  /* 法線は、羽ばたきのあとに画面の傾きから求めるので、ここでは表裏だけ */
  g.computeVertexNormals(); return g;
}
function buildManta() {
  const g = mantaGeo(), U2 = { uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uFlap: { value: new THREE.Vector4(0, 1, 0, 0) }, uMos: { value: null }, uGlowM: { value: 0 }, uGrain: { value: TEX.grainN } };
  MANTA.u = U2; const m = MANTA.mesh = addMesh(g, mkMat(/* glsl */`uniform vec4 uFlap; varying vec3 vP, vL, vN; varying vec2 vUv; varying vec3 vK; attribute vec3 aK;
    void main(){ vK = aK; vUv = uv; vL = position; vec3 p = position; float s = abs(p.x), t = uFlap.x; float w = pow(s, 1.55);
      float a = sin(t - s*1.35 + p.z*.55)*uFlap.y; p.y += w*a*.62 - w*w*.05 + sin(t - s*1.35)*.0; p.x *= 1. - w*abs(a)*.17; p.z -= w*cos(t - s*1.1)*.05*uFlap.y; p.y += uFlap.z*p.x*p.x*sign(p.x)*.25;
      p.y -= (1.-smoothstep(0.,.3,s))*sin(t)*.045*uFlap.y; if (aK.x > 1.5) { p.x += sin(t*.7 - aK.z*3.)*.10*aK.z; p.y += sin(t - 1. - aK.z*2.4)*.09*aK.z; } if (aK.x > .5 && aK.x < 1.5) p.x += sign(p.x)*-.03*aK.z*(1.+sin(t*.5));
      float dy = 1.55*pow(max(s,.001), .55)*a*.62*sign(p.x); vec3 n = normal; n = normalize(vec3(n.x - dy*n.y, n.y + dy*n.x, n.z));
      vN = mat3(modelMatrix)*n; vec4 wp = modelMatrix*vec4(p,1.); vP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`,
    /* glsl */`varying vec3 vP, vL, vN; varying vec2 vUv; varying vec3 vK; uniform sampler2D uMos, uGrain; uniform float uGlowM; uniform vec4 uTint;
    void main(){ vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n,v) < 0.) n = -n; float belly = vK.y < 0. ? 1. : 0., s = abs(vL.x), f = vL.z; float nz = texture2D(uNoise, vL.xz*1.7).r;
      vec3 back = mix(vec3(.018,.040,.105), vec3(.05,.10,.22), nz); back = mix(back, vec3(.55,.68,.86), smoothstep(.07,.0,abs(length(vec2(s-.20,(f-.10)*1.5))-.13)-.035)*smoothstep(.0,.12,f)*.75);
      vec3 bel = mix(vec3(.62,.74,.92), vec3(.88,.94,1.), nz); bel = mix(bel, vec3(.10,.17,.34), smoothstep(.52,.95,s + (nz-.5)*.25) + smoothstep(-.20,-.42,f)*.0);
      if (belly > .5 && vK.x < .5) { for (int k = 0; k < 5; k++) { float fk = float(k); vec2 q = vec2(s - (.155 - fk*.012), f - (.165 - fk*.058)); q.y -= q.x*.35; bel = mix(bel, vec3(.07,.13,.30), smoothstep(.012,.004,abs(q.y))*smoothstep(.062,.05,abs(q.x))*.85); } bel = mix(bel, vec3(.05,.09,.22), smoothstep(.010,.0,abs(f - (.325 - s*s*1.6)))*smoothstep(.115,.095,s)); for (int k = 0; k < 9; k++) { vec2 h = hash2(vec2(float(k), 3.7)); bel = mix(bel, vec3(.09,.15,.32), smoothstep(.022,.014,length(vec2(vL.x - (h.x-.5)*.34, f + .06 + h.y*.24)))*.75); } }
      vec3 alb = mix(back, bel, belly); float up = n.y*.5+.5; if (vK.x > 2.5) { vec2 e = vUv; vec3 ec = vec3(.012,.016,.04) + vec3(1.6)*(smoothstep(.34,.24,length(e-vec2(.30,.36))) + .6*smoothstep(.18,.10,length(e-vec2(-.34,-.05)))) + vec3(.9,.75,.45)*smoothstep(.30,.12,vK.z)*uGlowM; gl_FragColor = vec4(ec,1.); return; }
      vec3 c = alb*(mix(vec3(.05,.10,.22), vec3(.45,.72,1.05), up*up)*(.45+.75*uSea) + vec3(.35,.55,.85)*belly*.32*(.3+uSea));
      vec4 mo = texture2D(uMos, vUv); mo.rgb = mix(mo.rgb, uTint.rgb*mo.a*.92, uTint.a); float k = vK.x < .5 ? 1. : vK.x < 1.5 ? .9 : 0.; float rim = pow(1.-sat(dot(n,v)), 3.);
      c = mix(c, c*.35, uGlowM*mo.a*.75*k); float wv = .5 + .5*sin(uTime*1.75 - s*5. + f*3.); vec3 em = mo.rgb*uGlowM*k*(1.35 + 1.1*wv*wv) + vec3(.5,.75,1.1)*uGlowM*k*rim*.8; c += vec3(.35,.62,1.)*rim*.5*(.3+uSea);
      float dist = length(cameraPosition - vP); vec3 T = exp(-max(0.,dist-7.)*vec3(.105,.060,.042)); vec3 wc = mix(vec3(.010,.026,.075), vec3(.012,.055,.150), uSea*(.4+.6*sat(vP.y*.05))); gl_FragColor = vec4(c*T + wc*(1.-T) + em*exp(-max(0.,dist-7.)*vec3(.020,.014,.011)), 1.); }`, { u: U2, side: THREE.DoubleSide }), 1);
  m.visible = false;
}
