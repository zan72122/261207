// 地面。12 m の升ごとに細かさを変え、縁だけは必ず同じ細かさにして割れ目を無くす
import * as T from 'three';
import { mat, cast, U } from './common.js';
export const GRASS = /* glsl */`
// 草の色。葉と地面と遠くの丘で同じ式を使い、境目を見せない
vec3 grassTone(vec2 p, float dry){ float a = vn(p * .055 + 3.), b = vn(p * .31 + 9.), c = vn(p * 1.7); vec3 g = mix(vec3(.082, .155, .030), vec3(.150, .215, .046), a); g = mix(g, vec3(.255, .235, .080), clamp(dry * 1.05 - .22 + (b - .5) * .5, 0., .8)); return g * (.82 + .36 * c); }
`;
const VS = /* glsl */`
in vec3 aP; in vec4 aN; out vec3 vW, vN; out vec2 vG; uniform sampler2D uG1; out vec4 vB; out vec2 vR;
void main(){ vec4 w = modelMatrix * vec4(aP, 1.); vW = w.xyz; vN = vec3(aN.x, sqrt(max(1. - aN.x * aN.x - aN.z * aN.z, .01)), aN.z); vR = vec2(aN.w * 3., aN.y); vG = aP.xz / 144. + .5; float lb = 1.; vB = vec4(lampAt(w.xz)); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = /* glsl */`
uniform sampler2DArray uTA, uTAn, uTB, uTBn; uniform sampler2D uG0, uG1, uG2, uHt; in vec3 vW, vN; in vec2 vG; in vec4 vB; in vec2 vR;
${GRASS}
void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  vec3 g0 = texture(uG0, vG).rgb, g1 = texture(uG1, vG).rgb, g2 = texture(uG2, vG).rgb; vec2 P = vW.xz, Px = dFdx(P), Py = dFdy(P), uv = P / 2.4, dx = Px / 2.4, dy = Py / 2.4; vec3 V = normalize(uCam - vW), qx = dFdx(vW), qy = dFdy(vW); float dist = distance(uCam, vW);
  float mac = vn(P * .23), mic = vn(P * 1.9), a = g0.r, b = g0.g, f = g0.b, p = g2.r, me = max(0., 1. - a - b - f - p);
  // 広場は、幅 60 cm の弧を一段ずつ敷く。素材は 60 cm ごとに目地で閉じた4段なので、弧ごとに別の段を別の所から敷くと、参照を増やさずにくり返しが消える
  vec4 cc = vec4(0.); vec3 cn = vec3(0., 0., .8); float hc = 0.;
  if (a > .004){
    float r = max(length(P), .05), R = r / .6 + .22 * sin(P.x * .52 + 1.) + .22 * sin(P.y * .47 + 2.) + .20 * mic, c = floor(R); vec2 er = P / r, et = vec2(-er.y, er.x), X = vec2(.8, .6), Y = vec2(-.6, .8); vec3 q; float ku = 1. / 2.4;
    if (c < 3.) { et = X; er = Y; q = vec3(dot(P, X), dot(P, Y), 0.) / 2.4; } else { float k = floor(6.28318 * (c + .5) * .25 + .5); ku = k / (6.28318 * r); q = vec3(atan(P.y, P.x) * k / 6.28318 + h11(c * 7.31 + 1.7), (floor(h11(c * 3.17 + 5.1) * 4.) + R - c) * .25, c == 19. ? 1. : 0.); }
    vec2 ex = vec2(dot(Px, et) * ku, dot(Px, er) / 2.4), ey = vec2(dot(Py, et) * ku, dot(Py, er) / 2.4); cc = textureGrad(uTA, q, ex, ey); vec3 m = textureGrad(uTAn, q, ex, ey).rgb; m.xy = m.xy * 2. - 1.; cn = vec3(et * m.x + er * m.y, m.z); hc = clamp((.95 - m.z) * 2.6, 0., 1.);
    // 目地の苔は場所ごとに。人の通らないふちほど多い
    float sand = smoothstep(.85, .93, m.z), wear = vn(P * .42 + 4.) * .6 + vn(P * 1.35) * .4 + .16 * smoothstep(8.5, 13., r); cc.rgb = mix(cc.rgb, vec3(.105, .150, .038) * (.65 + .8 * mic), sand * smoothstep(.50, .74, wear) * .88); cc.rgb *= 1. + .16 * (1. - sand) * smoothstep(.55, .25, wear); cn.z -= .07 * (1. - sand) * smoothstep(.55, .25, wear);
  }
  // 高いところから先に顔を出すように混ぜる（石だけの所では、高さの絵を読まない）
  if (b > .03 && b < .97) me += (vn(P * 5.3) - .42) * 1.1 * b * (1. - b) * 4.; vec2 ht = a < .985 ? textureGrad(uHt, uv, dx, dy).gb : vec2(0.); float rut = 0., rw = 0.;
  if (vR.x > .3 && b > .4 && vR.y > .02){ float e = vR.x - .86 - .24 * (mac - .5) - .20 * (mic - .5); rw = vR.y * smoothstep(.45, .7, b) * (1. - smoothstep(26., 44., dist)) * (.45 + .55 * smoothstep(.25, .6, vn(P * .31 + 8.))); rut = smoothstep(.24, .06, abs(e)) * rw; me += rw * .92 * smoothstep(1.04, 1.24, vR.x) * smoothstep(1.75, 1.45, vR.x) * smoothstep(.52, .72, vn(P * .8 + 3.)); }
  vec4 w = vec4(a * (.35 + hc), b * (.35 + ht.x * .8), f * (.35 + ht.y), me * (.55 + .35 * mic)); float wp = p * .9; float mx = max(max(max(w.x, w.y), max(w.z, w.w)), wp) - .16;
  w = max(w - mx, 0.); wp = max(wp - mx, 0.); float s = w.x + w.y + w.z + w.w + wp; w /= s; wp /= s;
  vec3 al = cc.rgb * vec3(1.02, .98, .90) * (.86 + .3 * mac) * w.x, nm = cn * w.x; vec3 tone = w.w > .004 ? grassTone(P, g2.g) : vec3(0.);
  if (w.y > .004){ vec3 q = vec3(uv, 2.), m = textureGrad(uTAn, q, dx, dy).rgb; al += textureGrad(uTA, q, dx, dy).rgb * vec3(1.08, 1., .90) * (.84 + .34 * mac) * (1. - .26 * rut) * (1. + .10 * rw * smoothstep(.95, 1.3, vR.x)) * w.y; nm += vec3((m.xy * 2. - 1.) * (1. - .6 * rut), m.b - .10 * rut) * w.y; }
  if (w.w > .004){ vec3 q = vec3(uv, 3.); vec4 c = textureGrad(uTA, q, dx, dy), m = textureGrad(uTAn, q, dx, dy); float l = dot(c.rgb, vec3(.3, .6, .1)) / .115; float far = smoothstep(6., 34., dist); al += mix(c.rgb * tone / vec3(.115, .18, .045) * .85, tone * (.72 + .28 * l) * 1.05, .35 + .6 * far) * w.w; nm += vec3((m.xy * 2. - 1.) * (1. - .6 * far), .92) * w.w; }
  // うねは麦の列にそろえる。急な岸では横から貼る（模様が縦に伸びないように。変わり目は細かくばらす）
  vec3 gn = abs(vN), ax = vec3(1., 0., 0.), ay = vec3(0., 0., 1.); if (gn.y < (.86 + .08 * mic) * length(vN)){ uv = (gn.x > gn.z ? vW.zy : vW.xy) / 2.4; ax = gn.x > gn.z ? vec3(0., 0., 1.) : vec3(1., 0., 0.); ay = vec3(0., 1., 0.); } else if (f > .5){ ax = vec3(.98723, 0., -.15932); ay = vec3(.15932, 0., .98723); uv = vec2(dot(P, ax.xz), dot(P, ay.xz)) / 2.88; }
  float sc = f > .5 && ay.z > .5 ? 2.88 : 2.4; dx = vec2(dot(qx, ax), dot(qx, ay)) / sc; dy = vec2(dot(qy, ax), dot(qy, ay)) / sc; vec3 sn = vec3(0.);
  if (w.z > .004){ vec3 q = vec3(uv, 4.), m = textureGrad(uTAn, q, dx, dy).rgb; m.xy = m.xy * 2. - 1.; al += textureGrad(uTA, q, dx, dy).rgb * vec3(1.05, .98, .88) * w.z; sn += (ax * m.x + ay * m.y) * w.z; nm.z += m.z * w.z; }
  if (wp > .004){ vec3 q = vec3(uv * 1.2, 10.), m = textureGrad(uTBn, q, dx * 1.2, dy * 1.2).rgb; m.xy = m.xy * 2. - 1.; al += textureGrad(uTB, q, dx * 1.2, dy * 1.2).rgb * wp; sn += (ax * m.x + ay * m.y) * wp; nm.z += m.z * wp; }
  float ro = nm.z; vec3 N0 = normalize(vN); if (rut > .01){ float hx = dFdx(rut), hy = dFdy(rut); vec3 r1 = cross(qy, N0), r2 = cross(N0, qx); float d = dot(qx, r1); N0 = normalize(N0 + .045 * (r1 * hx + r2 * hy) / (abs(d) > 1e-9 ? d : 1e-9)); } vec3 N = normalize(N0 + (vec3(nm.x, 0., nm.y) + sn) * 1.15);
  // 水ぎわは濡れて濃い
  float wet = p * smoothstep(.25, .9, p); al *= 1. - .35 * wet; ro = mix(ro, .45, wet * .7);
  vec3 bk = vec3(g1.r, g1.g * g1.g * .5, g1.b * g1.b * 6. * vB.x); float sh = shadow(vW, normalize(vN)); vec3 c = lit(al, N, vW, bk, sh, w.w * .25, 0.);
  float nv = max(dot(N, V), 0.); c += uSunC * sh * ggx(N, V, uSun, max(ro, .2)) * .16; c += skyE(reflect(-V, N)) * fres(nv, .03) * (1. - ro) * bk.x * .7; 
  oC = vec4(fogged(c, vW), 1.);
}`;
// 道のふちからの遠さ（m）。わだちは、ふちから同じ所を通る
function laneIn(H) {
  const im = U.uG0.value.image, S = 512, k = 2 * H / S, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, S, S); const px = x.getImageData(0, 0, S, S).data, D = new Float32Array(S * S); for (let i = 0; i < S * S; i++) D[i] = px[i * 4 + 1] + px[i * 4] > 127 ? 99 : 0;
  const r2 = Math.SQRT2; for (const [a, b, s] of [[0, S, 1], [S - 1, -1, -1]]) for (let j = a; j !== b; j += s) for (let i = a; i !== b; i += s) { const q = j * S + i; if (!D[q]) continue; let v = D[q]; if (j - s >= 0 && j - s < S) { v = Math.min(v, D[q - s * S] + 1); if (i > 0) v = Math.min(v, D[q - s * S - 1] + r2); if (i < S - 1) v = Math.min(v, D[q - s * S + 1] + r2); } if (i - s >= 0 && i - s < S) v = Math.min(v, D[q - s] + 1); D[q] = v; }
  return (X, Z) => { const u = Math.max(0, Math.min(S - 1.001, (X + H) / k - .5)), v = Math.max(0, Math.min(S - 1.001, (Z + H) / k - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * S + i; return ((D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + S] * (1 - a) + D[q + S + 1] * a) * b) * k; };
}
export function buildTerrain(W, h, scene) {
  const n = W.height.n, H = W.height.half, rin = laneIn(H), thin = (x, z) => { let m = 0; for (let k = 0; k < 8; k++) m = Math.max(m, rin(x + Math.cos(k * .785) * 1.3, z + Math.sin(k * .785) * 1.3)); return Math.max(0, Math.min(1, (2.15 - m) / .3)); }, // 庭のように広い所には、わだちを付けない
    st = 2 * H / (n - 1), C = 24, nc = (n - 1) / C, M = mat({ v: VS, f: FS }), D = mat({ v: VS, f: FS, d: { DEPTH: 1 } }), cells = [];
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
  // 法線の y は x と z から戻せるので、その席にわだちの濃さを入れる。w は道のふちからの遠さ
  for (let cj = 0; cj < nc; cj++) for (let ci = 0; ci < nc; ci++) {
    const P = new Float32Array((C + 1) ** 2 * 3), N = new Int8Array((C + 1) ** 2 * 4); let lo = 1e9, hi = -1e9;
    for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { const a = ci * C + i, b = cj * C + j, k = V(i, j), y = at(a, b); P.set([a * st - H, y, b * st - H], k * 3); let nx = at(a - 1, b) - at(a + 1, b), nz = at(a, b - 1) - at(a, b + 1), q = 1 / Math.hypot(nx, 2 * st, nz); const X = a * st - H, Z = b * st - H, d = rin(X, Z); N.set([nx * q * 127, d > .2 ? 127 * thin(X, Z) : 127, nz * q * 127, Math.min(127, d / 3 * 127)], k * 4); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const c = new T.Vector3((ci + .5) * C * st - H, (lo + hi) / 2, (cj + .5) * C * st - H), aP = new T.BufferAttribute(P, 3), aN = new T.BufferAttribute(N, 4, true), gs = LO.map(ix => { const g = new T.BufferGeometry(); g.setAttribute('aP', aP); g.setAttribute('aN', aN); g.setIndex(ix); g.boundingSphere = new T.Sphere(c.clone(), Math.hypot(C * st * .71, (hi - lo) / 2)); return g; });
    const m = new T.Mesh(gs[0], M); m.matrixAutoUpdate = false; scene.add(m); m.renderOrder = 5; cells.push({ m, c, gs }); cast(m, D, true, true);
  }
  return { update(cam, q = 1) { for (const e of cells) { const d = Math.hypot(e.c.x - cam.x, e.c.z - cam.z) / q; e.m.geometry = e.gs[d < 24 ? 0 : d < 52 ? 1 : 2]; } } };
}
export class Ground { // 高さを引く
  constructor(W, h) { this.n = W.height.n; this.half = W.height.half; this.h = h; this.k = (this.n - 1) / (2 * this.half); }
  y(x, z) { const n = this.n; let u = (x + this.half) * this.k, v = (z + this.half) * this.k; u = Math.max(0, Math.min(n - 1.001, u)); v = Math.max(0, Math.min(n - 1.001, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.h, k = j * n + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b; }
}
