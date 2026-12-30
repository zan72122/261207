// 村の素材で描く物（建物・橋・風車の動く所・小物・木の幹）
import * as T from 'three';
import { mat, cast, U } from './common.js';
import { geom, deq } from './assets.js';

const VS = /* glsl */`
in vec4 aP, aN, aT, aB; in vec2 aU;
#ifdef INST
in mat4 instanceMatrix;
in vec4 iA; out vec4 vA;
#endif
out vec3 vW, vN; out vec2 vU; centroid out vec4 vT, vB; flat out float vL, vTop;
void main(){
  mat4 M = modelMatrix;
  #ifdef INST
  M = M * instanceMatrix; vA = iA;
  #endif
  vec4 w = M * vec4(aP.xyz, 1.); vec3 n = normalize(mat3(M) * aN.xyz);
  #ifdef SAILC
  float bil = sin(aU.x * 25.13 + 1.) ; w.xyz += n * uWind * .02 * sin(uTime * 7. + aP.x * .0004 + aP.y * .0003);
  #endif
  w.xyz += jig(w.xyz);
  vW = w.xyz; vN = n; vU = aU * 8.; vL = aP.w; vTop = aN.w * 15.875;
  #ifdef INST
  vTop = vL > 8.5 && vL < 9.5 ? 99. : -99.;
  #endif
  vT = vec4(aT.rgb * aT.rgb * 2., aT.a); float lb = aB.b * aB.b * 6.; lb /= 1. + lb * .34; vB = vec4(aB.r, aB.g * aB.g * .5, lb * lampAt(w.xz), 0.);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = /* glsl */`
uniform sampler2DArray uTA, uTAn, uTB, uTBn;
in vec3 vW, vN; in vec2 vU; centroid in vec4 vT, vB; flat in float vL, vTop;
#ifdef INST
in vec4 vA;
#endif
#ifdef SAILC
uniform float uClo;
#endif
#ifdef SEE
uniform float uFade;
#endif
void main(){
  #ifdef SAILC
  if (vT.a * 255. / 200. > uClo) discard;
  #endif
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  // 縁の画素では色と焼いた光が面の外まで延ばされ、負の点になる。面の中の値（centroid）を使い、念のため 0 で止める
  vec3 tint = max(vT.rgb, 0.); vec3 V = normalize(uCam - vW); float dist = distance(uCam, vW);
  // 姫をかくす物を透かす。目から姫への線より上に頭が出ている一続きの面（幹・柱・壁）だけを、横の近さで根もとまで消す。床・食卓・低い塀は残る。頭の上の屋根（瓦・藁）はえぐらない。
  // 濃さは MSAA の4つの点に 1/4 ずつ渡す（alpha to coverage）。点々は出ない
  float see = 1.; if (uSee.w > 0. && vTop > -10.){ vec3 a = uSee.xyz - uCam; float h = length(a.xz), t = dot(vW.xz - uCam.xz, a.xz) / h; vec3 q = vW - uCam - a * (t / h); if (t > 0. && t < h - .5){ float w = t * .20 + .15, r = length(vec3(q.x, max(q.y, 0.) * (vL > 12.5 && vL < 14.5 ? 1.3 : .5), q.z)) / w; see = 1. - uSee.w * smoothstep(1., .52, r) * smoothstep(h - .5, h - 1., t) * smoothstep(-.1, .3, vTop - uCam.y - a.y * t / h); see = floor(see * 4. + .5) * .25; if (see < .2) discard; } }
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float L = floor(vL + .5); bool lime = L == 5.; vec2 vU2 = vU, dx = dFdx(vU), dy = dFdy(vU); vec3 al; float ro = .8, f0 = .04, tr = 0.; vec3 em = vec3(0.); float grp = floor(vT.a * 255. + .5);
  if (L < 18.5){
    // 漆喰のはがれ：場所ごとに開け、そこだけ下の石積みを読む（参照の数は同じ。同じ形は二度と出ない）
    float lip = 0.; if (L == 5.){ vec2 q = vU * 3.; float e = vn(q * .55 + 2.) * .34 + vn(q * 1.6) * .34 + vn(q * 5.2) * .22 + (dist < 24. ? vn(q * 15.) : .5) * .10, k = e - .755; lip = smoothstep(-.022, -.004, k) * step(k, 0.); if (k > 0.){ L = 6.; vU2 *= 1.25; dx *= 1.25; dy *= 1.25; lip = -smoothstep(.028, .0, k); } }
    vec4 c, m; if (L < 7.5){ vec3 q = vec3(vU2, L); c = textureGrad(uTA, q, dx, dy); m = textureGrad(uTAn, q, dx, dy); } else { vec3 q = vec3(vU, L - 8.); c = textureGrad(uTB, q, dx, dy); m = textureGrad(uTBn, q, dx, dy); }
    al = c.rgb * tint; ro = m.b; if (lime){ if (L == 6.) al = mix(al * (1. + .55 * lip), vec3(.62, .57, .47) * tint, .30); else al *= 1. + .10 * lip; } vec2 nx = m.xy * 2. - 1.; vec3 px = dFdx(vW), py = dFdy(vW); vec3 r1 = cross(py, N), r2 = cross(N, px); vec3 t = r1 * dx.x + r2 * dy.x, b = r1 * dx.y + r2 * dy.y; float iv = 1. / sqrt(max(max(dot(t, t), dot(b, b)), 1e-20));
    N = normalize(t * iv * nx.x + b * iv * nx.y + N * sqrt(max(1. - dot(nx, nx), .1)));
    if (L == 15.) tr = .55; else if (L == 14.) tr = .15; else if (L == 16.) { f0 = .32; ro = max(ro * .75, .3); } 
  } else if (L < 19.5){ al = tint; ro = .55; }
  else if (L < 20.5){ al = vec3(.03, .035, .045); ro = .08; f0 = .06; float g = uGrp[int(grp)]; em = uLampC * g * (1.6 + 1.2 * vn(vW.xz * 3. + vW.y * 2.)) * (.7 + .3 * smoothstep(0., .6, abs(dot(N, V)))); }
  else { float g = uGrp[int(grp)]; al = tint * .5; em = uLampC * tint * g * 7. * (1. + .10 * sin(uTime * 9. + vW.x * 5.) * sin(uTime * 5.3 + vW.z * 3.)); }
  #ifdef INST
  al *= vA.rgb;
  #endif
  // 石や屋根の上に、うっすら苔とほこり
  float sh = shadow(vW, normalize(vN)); vec3 bk = max(vB.xyz, 0.);
  #ifdef INST
  bk.z += vA.a * .4;
  #endif
  vec3 c = lit(al, N, vW, bk, sh, 0., tr); float nv = max(dot(N, V), 0.);
  c += uSunC * sh * ggx(N, V, uSun, max(ro, .12)) * f0 * 25. * .16;
  float F = fres(nv, f0) * (1. - ro) * (1. - ro * .5); vec3 R = reflect(-V, N); c += mix(skyE(R) * .8, skyBase(R), 1. - ro) * F * bk.x * smoothstep(-.3, .2, R.y);
  oC = vec4(fogged(c + em, vW), see);
}`;
const MM = {};
export function villageMat(def = {}, u = {}) { const k = JSON.stringify(def); const m = (!Object.keys(u).length && MM[k]) || mat({ v: VS, f: FS, d: def, u, side: def.SAILC ? T.DoubleSide : T.FrontSide }); m.alphaToCoverage = !def.DEPTH; if (!Object.keys(u).length) MM[k] = m; return m; }
// 一続きの面ごとに、頭の高さを法線の空いている所へ書いておく（床のように上を向いた面は、いつも残す）
function tops(W, d, all) {
  const P = W.get(d.pos), N = W.get(d.nrm), I = W.get(d.idx), n = P.length / 4; if (all) { for (let i = 0; i < n; i++) N[i * 4 + 3] = 127; return; }
  const U = new Uint32Array(n), Y = new Float32Array(n).fill(-1e9), F = new Float32Array(n), C = new Uint32Array(n), k = d.s / 32767, c = d.c ? d.c[1] : 0, f = i => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; }; for (let i = 0; i < n; i++) U[i] = i;
  for (let i = 0; i < I.length; i += 3) { const a = f(I[i]), b = f(I[i + 1]); if (a !== b) U[b] = a; const e = f(I[i + 2]), g = f(a); if (e !== g) U[e] = g; }
  for (let i = 0; i < n; i++) { const r = f(i); Y[r] = Math.max(Y[r], P[i * 4 + 1] * k + c); F[r] += N[i * 4 + 1]; C[r]++; } for (let i = 0; i < n; i++) { const r = f(i); N[i * 4 + 3] = F[r] / C[r] > 108 ? -127 : Math.max(-126, Math.min(127, Math.round(Y[r] * 8))); }
}
const depth = (def, u) => villageMat({ ...def, DEPTH: 1 }, u);
export function buildVillage(W, scene) {
  const M = villageMat(), D = depth({}); const out = { parts: {}, statics: [] };
  for (const d of W.static) { tops(W, d); const g = geom(W, d), m = new T.Mesh(g, M); m.matrixAutoUpdate = false; m.matrix.copy(deq(d)); m.matrixWorldNeedsUpdate = true; scene.add(m); let dg = null; if (d.idxs) { dg = new T.BufferGeometry(); dg.setAttribute('aP', g.attributes.aP); for (const k in g.attributes) dg.setAttribute(k, g.attributes[k]); dg.setIndex(new T.BufferAttribute(W.get(d.idxs), 1)); dg.boundingSphere = g.boundingSphere; } cast(m, D, true, true, dg); out.statics.push(m); }
  for (const [n, d] of Object.entries(W.parts)) {
    tops(W, d, 1); const g = geom(W, d), o = new T.Group(), s = n.startsWith('cloth'); o.position.fromArray(d.pivot); o.rotation.order = 'YXZ'; o.rotation.y = d.rot; const spin = new T.Group(); o.add(spin); const u = s ? { uClo: { value: 0 } } : {}, df = s ? { SAILC: 1 } : {};
    const m = new T.Mesh(g, villageMat(df, u)); m.matrixAutoUpdate = false; m.matrix.copy(deq(d)); spin.add(m); scene.add(o); if (!s && n !== 'sails') cast(m, depth(df, u)); out.parts[n] = { o, spin, m, u, rot: d.rot, pivot: d.pivot };
  }
  // 帆の影（common.js の sailSh）に、いまの帆の向きと布の開きを渡す
  out.sailShadow = () => { const s = out.parts.sails; s.spin.updateWorldMatrix(true, false); const e = s.spin.matrixWorld.elements; U.uSp.value.set(e[12], e[13], e[14]); U.uSx.value.set(e[0], e[1], e[2]); U.uSy.value.set(e[4], e[5], e[6]); U.uSc.value.set(...[0, 1, 2, 3].map(k => out.parts['cloth' + k].u.uClo.value)); };
  return out;
}
// くり返し置く小物。set(i, 行列, 色, 灯り) で置く
export class Props {
  constructor(W, d, max, scene, o = {}) {
    const g = geom(W, d); this.q = deq(d); this.m = new T.InstancedMesh(g, villageMat({ INST: 1 }), max); this.a = new T.InstancedBufferAttribute(new Float32Array(max * 4).fill(1), 4); for (let i = 0; i < max; i++) this.a.array[i * 4 + 3] = 0; g.setAttribute('iA', this.a); this.m.count = 0; this.m.frustumCulled = false; this.t = new T.Matrix4(); scene.add(this.m); if (o.shadow !== false) cast(this.m, depth({ INST: 1 }), true, !!o.wide);
  }
  set(i, M, r = 1, g = r, b = r, l = 0) { this.m.setMatrixAt(i, this.t.multiplyMatrices(M, this.q)); this.a.array.set([r, g, b, l], i * 4); if (i >= this.m.count) this.m.count = i + 1; this.m.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
  hide(i) { this.t.makeScale(0, 0, 0); this.m.setMatrixAt(i, this.t); this.m.instanceMatrix.needsUpdate = true; }
}
