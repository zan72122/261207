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
out vec3 vW, vN; out vec2 vU; out vec4 vT, vB; flat out float vL;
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
  vW = w.xyz; vN = n; vU = aU * 8.; vL = aP.w; vT = vec4(aT.rgb * aT.rgb * 2., aT.a); float lb = aB.b * aB.b * 6.; lb /= 1. + lb * .34; vB = vec4(aB.r, aB.g * aB.g * .5, lb * lampAt(w.xz), 0.);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = /* glsl */`
uniform sampler2DArray uTA, uTAn, uTB, uTBn;
in vec3 vW, vN; in vec2 vU; in vec4 vT, vB; flat in float vL;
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
  vec3 V = normalize(uCam - vW); float dist = distance(uCam, vW);
  // 姫をかくす壁は、姫のまわりだけ網目に透かす
  if (uSee.w > 0.){ vec3 a = uSee.xyz - uCam; float L = length(a); vec3 d = a / L; float t = dot(vW - uCam, d); if (t < L - .9 && t > 0.){ float r = length(vW - uCam - d * t) / (t * .30 + .15); float k = uSee.w * (1. - smoothstep(.55, 1., r)); if (k > .02){ vec2 g = floor(gl_FragCoord.xy); float bay = fract(52.9829189 * fract(dot(g, vec2(.06711056, .00583715)))); if (bay < k * .92) discard; } } }
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float L = floor(vL + .5); vec2 dx = dFdx(vU), dy = dFdy(vU); vec3 al; float ro = .8, f0 = .04, tr = 0.; vec3 em = vec3(0.); float grp = floor(vT.a * 255. + .5);
  if (L < 18.5){
    vec4 c, m; if (L < 7.5){ vec3 q = vec3(vU, L); c = textureGrad(uTA, q, dx, dy); m = textureGrad(uTAn, q, dx, dy); } else { vec3 q = vec3(vU, L - 8.); c = textureGrad(uTB, q, dx, dy); m = textureGrad(uTBn, q, dx, dy); }
    al = c.rgb * vT.rgb; ro = m.b; vec2 nx = m.xy * 2. - 1.; vec3 px = dFdx(vW), py = dFdy(vW); vec3 r1 = cross(py, N), r2 = cross(N, px); vec3 t = r1 * dx.x + r2 * dy.x, b = r1 * dx.y + r2 * dy.y; float iv = 1. / sqrt(max(max(dot(t, t), dot(b, b)), 1e-20));
    N = normalize(t * iv * nx.x + b * iv * nx.y + N * sqrt(max(1. - dot(nx, nx), .1)));
    if (L == 15.) tr = .55; else if (L == 14.) tr = .15; else if (L == 16.) { f0 = .32; ro = max(ro * .75, .3); } 
  } else if (L < 19.5){ al = vT.rgb; ro = .55; }
  else if (L < 20.5){ al = vec3(.03, .035, .045); ro = .08; f0 = .06; float g = uGrp[int(grp)]; em = uLampC * g * (1.6 + 1.2 * vn(vW.xz * 3. + vW.y * 2.)) * (.7 + .3 * smoothstep(0., .6, abs(dot(N, V)))); }
  else { float g = uGrp[int(grp)]; al = vT.rgb * .5; em = uLampC * vT.rgb * g * 7. * (1. + .10 * sin(uTime * 9. + vW.x * 5.) * sin(uTime * 5.3 + vW.z * 3.)); }
  #ifdef INST
  al *= vA.rgb;
  #endif
  // 石や屋根の上に、うっすら苔とほこり
  float sh = shadow(vW, normalize(vN)); vec3 bk = vB.xyz;
  #ifdef INST
  bk.z += vA.a * .4;
  #endif
  vec3 c = lit(al, N, vW, bk, sh, 0., tr); float nv = max(dot(N, V), 0.);
  c += uSunC * sh * ggx(N, V, uSun, max(ro, .12)) * f0 * 25. * .16;
  float F = fres(nv, f0) * (1. - ro) * (1. - ro * .5); vec3 R = reflect(-V, N); c += mix(skyE(R) * .8, skyBase(R), 1. - ro) * F * bk.x * smoothstep(-.3, .2, R.y);
  oC = vec4(fogged(c + em, vW), 1.);
}`;
const MM = {};
export function villageMat(def = {}, u = {}) { const k = JSON.stringify(def); const m = (!Object.keys(u).length && MM[k]) || mat({ v: VS, f: FS, d: def, u, side: def.SAILC ? T.DoubleSide : T.FrontSide }); if (!Object.keys(u).length) MM[k] = m; return m; }
const depth = (def, u) => villageMat({ ...def, DEPTH: 1 }, u);
export function buildVillage(W, scene) {
  const M = villageMat(), D = depth({}); const out = { parts: {}, statics: [] };
  for (const d of W.static) { const g = geom(W, d), m = new T.Mesh(g, M); m.matrixAutoUpdate = false; m.matrix.copy(deq(d)); m.matrixWorldNeedsUpdate = true; scene.add(m); let dg = null; if (d.idxs) { dg = new T.BufferGeometry(); dg.setAttribute('aP', g.attributes.aP); for (const k in g.attributes) dg.setAttribute(k, g.attributes[k]); dg.setIndex(new T.BufferAttribute(W.get(d.idxs), 1)); dg.boundingSphere = g.boundingSphere; } cast(m, D, true, true, dg); out.statics.push(m); }
  for (const [n, d] of Object.entries(W.parts)) {
    const g = geom(W, d), o = new T.Group(), s = n.startsWith('cloth'); o.position.fromArray(d.pivot); o.rotation.order = 'YXZ'; o.rotation.y = d.rot; const spin = new T.Group(); o.add(spin); const u = s ? { uClo: { value: 0 } } : {}, df = s ? { SAILC: 1 } : {};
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
