// 地面。12 m の升ごとに細かさを変え、縁だけは必ず同じ細かさにして割れ目を無くす
import * as T from 'three';
import { mat, cast, U } from './common.js';
export const GRASS = /* glsl */`
// 草の色。葉と地面と遠くの丘で同じ式を使い、境目を見せない
vec3 grassTone(vec2 p, float dry){ float a = vn(p * .055 + 3.), b = vn(p * .31 + 9.), c = vn(p * 1.7); vec3 g = mix(vec3(.082, .155, .030), vec3(.150, .215, .046), a); g = mix(g, vec3(.255, .235, .080), clamp(dry * 1.05 - .22 + (b - .5) * .5, 0., .8)); return g * (.82 + .36 * c); }
`;
const VS = /* glsl */`
in vec3 aP; in vec4 aN; out vec3 vW, vN; out vec2 vG; uniform sampler2D uG1; out vec4 vB;
void main(){ vec4 w = modelMatrix * vec4(aP, 1.); vW = w.xyz; vN = aN.xyz; vG = aP.xz / 144. + .5; float lb = 1.; vB = vec4(lampAt(w.xz)); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = /* glsl */`
uniform sampler2DArray uTA, uTAn, uTB, uTBn; uniform sampler2D uG0, uG1, uG2, uHt; in vec3 vW, vN; in vec2 vG; in vec4 vB;
${GRASS}
void add(inout vec3 al, inout vec3 nm, vec3 q, float w, vec2 dx, vec2 dy, vec3 tint){ vec4 c = textureGrad(uTA, q, dx, dy), m = textureGrad(uTAn, q, dx, dy); al += c.rgb * tint * w; nm += vec3(m.xy * 2. - 1., m.b) * w; }
void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  vec3 g0 = texture(uG0, vG).rgb, g1 = texture(uG1, vG).rgb, g2 = texture(uG2, vG).rgb; vec2 uv = vW.xz / 2.4, dx = dFdx(uv), dy = dFdy(uv); vec3 V = normalize(uCam - vW); float dist = distance(uCam, vW);
  vec3 ht = texture(uHt, uv).rgb; float mac = vn(vW.xz * .23), mic = vn(vW.xz * 1.9);
  // 高いところから先に顔を出すように混ぜる
  float a = g0.r, b = g0.g, f = g0.b, p = g2.r, me = max(0., 1. - a - b - f - p); vec4 w = vec4(a * (.35 + ht.r), b * (.35 + ht.g * .8), f * (.35 + ht.b), me * (.55 + .35 * mic)); float wp = p * .9; float mx = max(max(max(w.x, w.y), max(w.z, w.w)), wp) - .16;
  w = max(w - mx, 0.); wp = max(wp - mx, 0.); float s = w.x + w.y + w.z + w.w + wp; w /= s; wp /= s;
  vec3 al = vec3(0.), nm = vec3(0.); vec3 tone = grassTone(vW.xz, g2.g);
  if (w.x > .004) add(al, nm, vec3(uv, 0.), w.x, dx, dy, vec3(1.02, .98, .90) * (.86 + .3 * mac));
  if (w.y > .004) add(al, nm, vec3(uv, 2.), w.y, dx, dy, vec3(1.08, 1., .90) * (.84 + .34 * mac));
  if (w.w > .004){ vec3 q = vec3(uv, 3.); vec4 c = textureGrad(uTA, q, dx, dy), m = textureGrad(uTAn, q, dx, dy); float l = dot(c.rgb, vec3(.3, .6, .1)) / .115; float far = smoothstep(6., 34., dist); al += mix(c.rgb * tone / vec3(.115, .18, .045) * .85, tone * (.72 + .28 * l) * 1.05, .35 + .6 * far) * w.w; nm += vec3((m.xy * 2. - 1.) * (1. - .6 * far), .92) * w.w; }
  // 急な岸では横から貼る（模様が縦に伸びないように）
  vec3 gn = abs(vN); if (gn.y < .90 * length(vN)){ vec2 us = (gn.x > gn.z ? vW.zy : vW.xy) / 2.4; uv = us; dx = dFdx(us); dy = dFdy(us); }
  if (w.z > .004) add(al, nm, vec3(uv, 4.), w.z, dx, dy, vec3(1.05, .98, .88));
  if (wp > .004){ vec3 q = vec3(uv * 1.2, 10.); vec4 c = textureGrad(uTB, q, dx * 1.2, dy * 1.2), m = textureGrad(uTBn, q, dx * 1.2, dy * 1.2); al += c.rgb * wp; nm += vec3(m.xy * 2. - 1., m.b) * wp; }
  float ro = nm.z; vec3 N0 = normalize(vN), N = normalize(N0 + vec3(nm.x, 0., nm.y) * 1.15);
  // 水ぎわは濡れて濃い
  float wet = p * smoothstep(.25, .9, p); al *= 1. - .35 * wet; ro = mix(ro, .45, wet * .7);
  vec3 bk = vec3(g1.r, g1.g * g1.g * .5, g1.b * g1.b * 6. * vB.x); float sh = shadow(vW, N0); vec3 c = lit(al, N, vW, bk, sh, w.w * .25, 0.);
  float nv = max(dot(N, V), 0.); c += uSunC * sh * ggx(N, V, uSun, max(ro, .2)) * .16; c += skyE(reflect(-V, N)) * fres(nv, .03) * (1. - ro) * bk.x * .7; 
  oC = vec4(fogged(c, vW), 1.);
}`;
export function buildTerrain(W, h, scene) {
  const n = W.height.n, H = W.height.half, st = 2 * H / (n - 1), C = 24, nc = (n - 1) / C, M = mat({ v: VS, f: FS }), D = mat({ v: VS, f: FS, d: { DEPTH: 1 } }), cells = [];
  const at = (i, j) => h[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))], V = (i, j) => j * (C + 1) + i;
  const idx = s => { // 内側は荒く、縁は細かく
    const o = []; for (let j = 0; j < C; j += s) for (let i = 0; i < C; i += s) {
      const poly = []; const L = i === 0, R = i + s === C, B = j === 0, F = j + s === C, e = (x0, z0, x1, z1, fine) => { const k = fine ? s : 1; for (let q = 0; q < k; q++) poly.push(V(x0 + (x1 - x0) * q / k, z0 + (z1 - z0) * q / k)); };
      // 角の無い内側の点から扇に張る
      const cs = [[i, j], [i, j + s], [i + s, j + s], [i + s, j]], ed = [L, F, R, B]; let st0 = 0; for (let q = 0; q < 4; q++) if (!ed[q] && !ed[(q + 3) % 4]) { st0 = q; break; }
      for (let q = 0; q < 4; q++) { const k = (st0 + q) % 4, a = cs[k], b = cs[(k + 1) % 4]; e(a[0], a[1], b[0], b[1], ed[k]); }
      for (let q = 1; q < poly.length - 1; q++) o.push(poly[0], poly[q], poly[q + 1]);
    } return new T.BufferAttribute(new Uint16Array(o), 1); };
  const LO = [idx(1), idx(2), idx(6)];
  for (let cj = 0; cj < nc; cj++) for (let ci = 0; ci < nc; ci++) {
    const P = new Float32Array((C + 1) ** 2 * 3), N = new Int8Array((C + 1) ** 2 * 4); let lo = 1e9, hi = -1e9;
    for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { const a = ci * C + i, b = cj * C + j, k = V(i, j), y = at(a, b); P.set([a * st - H, y, b * st - H], k * 3); let nx = at(a - 1, b) - at(a + 1, b), nz = at(a, b - 1) - at(a, b + 1), q = 1 / Math.hypot(nx, 2 * st, nz); N.set([nx * q * 127, 2 * st * q * 127, nz * q * 127, 0], k * 4); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const c = new T.Vector3((ci + .5) * C * st - H, (lo + hi) / 2, (cj + .5) * C * st - H), aP = new T.BufferAttribute(P, 3), aN = new T.BufferAttribute(N, 4, true), gs = LO.map(ix => { const g = new T.BufferGeometry(); g.setAttribute('aP', aP); g.setAttribute('aN', aN); g.setIndex(ix); g.boundingSphere = new T.Sphere(c.clone(), Math.hypot(C * st * .71, (hi - lo) / 2)); return g; });
    const m = new T.Mesh(gs[0], M); m.matrixAutoUpdate = false; scene.add(m); m.renderOrder = 5; cells.push({ m, c, gs }); cast(m, D, true, true);
  }
  return { update(cam, q = 1) { for (const e of cells) { const d = Math.hypot(e.c.x - cam.x, e.c.z - cam.z) / q; e.m.geometry = e.gs[d < 24 ? 0 : d < 52 ? 1 : 2]; } } };
}
export class Ground { // 高さを引く
  constructor(W, h) { this.n = W.height.n; this.half = W.height.half; this.h = h; this.k = (this.n - 1) / (2 * this.half); }
  y(x, z) { const n = this.n; let u = (x + this.half) * this.k, v = (z + this.half) * this.k; u = Math.max(0, Math.min(n - 1.001, u)); v = Math.max(0, Math.min(n - 1.001, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.h, k = j * n + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b; }
}
