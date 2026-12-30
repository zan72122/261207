// 人を描く。肌・布・髪・目・金・革を一枚の素材で描き分ける
import * as T from 'three';
import { mat, cast, U } from './common.js';
import { Rig } from './rig.js';
const VS = nb => /* glsl */`
in vec4 aP, aN, aC, aBi, aBw, aL, m0, m1, m2; in vec2 aU; uniform mat4 uB[${nb}]; uniform vec4 uQ; uniform vec3 uMo; uniform vec4 uSway; uniform vec4 uLeg[6]; out vec3 vW, vN; out vec4 vC; out vec2 vU; flat out float vM; out vec3 vO;
void main(){ vec3 p = aP.xyz * uQ.x + (m0.xyz * uMo.x + m1.xyz * uMo.y + m2.xyz * uMo.z) * uQ.y; ivec4 b = ivec4(aBi + .5); mat4 M = uB[b.x] * aBw.x + uB[b.y] * aBw.y + uB[b.z] * aBw.z + uB[b.w] * aBw.w; vec3 q = (M * vec4(p, 1.)).xyz, n = normalize(mat3(M) * aN.xyz);
  if (aL.y > .5){ float t = aL.x, t2 = t * t; vec2 c = uB[0][3].xz; vec2 r = q.xz - c; float s = uSway.z * t2, cs = cos(s), sn = sin(s); r = mat2(cs, sn, -sn, cs) * r; q.xz = c + r + uSway.xy * t2 * (.75 + .25 * t); q.y += min(dot(uSway.xy, uSway.xy) * t2 * .9, .10);
    float fl = sin(uTime * 3.1 + atan(r.x, r.y) * 3. ) * .5 + sin(uTime * 5.3 + atan(r.x, r.y) * 5. + 1.) * .5; q.xz += normalize(r + 1e-4) * fl * t2 * (.004 + .012 * uSway.w);
    for (int i = 0; i < 2; i++){ vec4 h = uLeg[i * 3], k = uLeg[i * 3 + 1], f = uLeg[i * 3 + 2]; vec3 g = q.y > k.y ? mix(k.xyz, h.xyz, clamp((q.y - k.y) / max(h.y - k.y, .02), 0., 1.)) : mix(f.xyz, k.xyz, clamp((q.y - f.y) / max(k.y - f.y, .02), 0., 1.)); vec2 d = normalize(q.xz - c + 1e-4), l = g.xz - c; float ll = length(l), al = smoothstep(.35, .98, dot(d, l / max(ll, 1e-3))); float lay = aL.y > .95 ? 0. : aL.y > .85 ? .016 : -.012; float need = dot(l, d) + k.w + lay - dot(q.xz - c, d); q.xz += d * max(need, 0.) * al * smoothstep(.08, .4, t); } }
  if (aL.y > .5 && uQ.z > .01){ float lay = aL.y > .95 ? .012 : aL.y > .85 ? .02 : .005, top = uQ.w + lay; if (q.y < top && q.z < .185){ q.z = mix(q.z, max(q.z, -.17), uQ.z); float e = .185 - abs(q.z); q.y = mix(q.y, top + .012 * sin(q.x * 38. + q.z * 9.) * smoothstep(0., .06, e) + .008, uQ.z); n = normalize(mix(n, vec3(n.x * .3, 1., n.z * .3), uQ.z)); } } // 腰かけると、すそは座面にのって垂れる
  vec4 w = modelMatrix * vec4(q, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; { float l = length(vN); vN = l > 1e-3 ? vN / l : vec3(0., 1., 0.); } vC = vec4(aC.rgb * aC.rgb, aC.a); vU = aU * 4.; vM = aP.w; vO = p; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = /* glsl */`
in vec3 vW, vN, vO; in vec4 vC; in vec2 vU; flat in float vM; uniform vec3 uEnv; uniform vec4 uLook; uniform float uK;
void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  int m = int(vM + .5); vec3 V = normalize(uCam - vW), N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 N0 = N, al = vC.rgb * .86; float ao = max(vC.a, m == 6 ? .72 : m == 1 ? .46 : .34), ro = .8, f0 = .04, tr = 0., wrap = .0; vec3 ad = vec3(0.); float d = distance(uCam, vW); vec2 dx = dFdx(vU), dy = dFdy(vU); float fw = max(length(dx), length(dy));
  vec3 px = dFdx(vW), py = dFdy(vW), r1 = cross(py, N), r2 = cross(N, px), Tu = r1 * dx.x + r2 * dy.x, Tv = r1 * dx.y + r2 * dy.y; Tu = normalize(Tu + 1e-6); Tv = normalize(Tv + 1e-6);
  if (m == 1){ // 布：織り目と、うすい毛羽の光
    float k = clamp(1.5 - fw * 1500., 0., 1.); vec2 q = vU * 2600.; vec2 s = sin(q); float w = s.x * s.y; N = normalize(N + (Tu * cos(q.x) * s.y + Tv * s.x * cos(q.y)) * .10 * k); float bl = vn(vU * 26.) * .6 + vn(vU * 90.) * .4; al *= (.90 + .20 * bl) * (1. + .07 * w * k); float ra = pow(1. - max(dot(N, V), 0.), 3.); ad = al * ra * .55; tr = .10; ro = .85; wrap = .12;
  } else if (m == 0){ ro = .48; f0 = .03; wrap = .30; }
  else if (m == 2){ float s = vn(vec2(vU.x * 260., vU.y * 9.)) * .55 + vn(vec2(vU.x * 95., vU.y * 4.)) * .45; float k = clamp(1.5 - fw * 160., .25, 1.); al *= mix(1., .58 + .84 * s, k); N = normalize(N + Tu * (s - .5) * .75 * k); wrap = .22; ro = .5; }
  else if (m == 5){ ro = .42 + .2 * vn(vU * 60.); al *= .82 + .36 * vn(vU * 34.); f0 = .045; }
  else if (m == 6){ float s = vn(vU * 120.); al *= .75 + .5 * s; N = normalize(N + (Tu * (s - .5) + Tv * (vn(vU * 120. + 9.) - .5)) * 1.1); wrap = .35; tr = .2; ad = al * pow(1. - max(dot(N0, V), 0.), 2.) * .5; }
  else if (m == 7){ vec2 q = vU * 90.; float a = sin(q.x * 3.14) * sin(q.y * 3.14); float s = step(0., a); float f = clamp(1.4 - fw * 120., 0., 1.); al *= mix(1., .72 + .4 * s + .2 * vn(vU * vec2(300., 60.)), f); tr = .15; }
  float sh = shadow(vW, N0); vec3 bk = vec3(uEnv.x * mix(.35, 1.12, ao) * (.35 + .65 * ao), uEnv.y * ao, uEnv.z / (1. + uEnv.z * .55) * (.4 + .6 * ao) * (.62 + .38 * N.y));
  if (m == 3){ // 目
    vec2 e = vU; float R = length(e); if (e.x > 1.5 || R > 1.6) { oC = vec4(fogged(lit(vec3(.75, .72, .70), N, vW, bk, sh, .3, 0.), vW), 1.); return; }
    vec2 c = e - uLook.xy; float r = length(c) / .62; vec3 sc = vec3(.86, .85, .86) * (1. - .30 * smoothstep(.55, 1.05, R)); sc *= mix(vec3(1.), vec3(1., .82, .78), smoothstep(.75, 1., R) * .6); float an = atan(c.y, c.x); float st = vn(vec2(an * 9., r * 3.)) * .6 + vn(vec2(an * 21., r * 5. + 3.)) * .4; vec3 ir = al * (.75 + 1.5 * smoothstep(.95, .35, r) * (.45 + .8 * st)) ; ir += al * 1.9 * smoothstep(.15, -.85, c.y / .62) * smoothstep(1., .5, r); ir *= mix(1., .28, smoothstep(.74, .97, r)); float pu = smoothstep(.46, .40, r); ir = mix(ir, vec3(.008, .006, .006), pu); float ed = smoothstep(1.02, .955, r); vec3 a2 = mix(sc, ir, ed);
    float lid = smoothstep(.35, .95, e.y); a2 *= 1. - .45 * lid; vec3 c1 = a2 * (uSunC * sh * max(dot(N0, uSun) * .5 + .5, 0.) * .55 + skyE(N0) * bk.x * 1.1 + uBounce * bk.y + uLampC * bk.z * 2.6 + .02); float L = dot(skyE(vec3(0., 1., 0.)), vec3(.33)) + dot(uSunC, vec3(.10)) + .10; vec2 h = c - vec2(-.20, .24); float g = smoothstep(.150, .115, length(h * vec2(1., .9))); h = c - vec2(.20, -.20); g += .55 * smoothstep(.075, .045, length(h)); c1 = mix(c1, vec3(1.35 * L + .25), g); oC = vec4(fogged(c1, vW), 1.); return; }
  vec3 c; if (m == 4){ vec3 R = reflect(-V, N); vec3 e = mix(skyE(R) * .8, skyBase(normalize(vec3(R.x, abs(R.y), R.z))), .7) * (R.y > -.1 ? 1. : .45) * ao + uLampC * bk.z * 2.; c = al * (e * 1.35 + uSunC * sh * (ggx(N, V, uSun, .24) * .55 + max(dot(N, uSun), 0.) * .22) + skyE(N) * .25); }
  else if (m == 0){ float nl = dot(N, uSun); vec3 w = clamp((vec3(nl) + vec3(.42, .16, .10)) / vec3(1.42, 1.16, 1.10), 0., 1.); w = w * w * (3. - 2. * w) * .5 + w * .5; float s2 = mix(sh, 1., .10); c = al * (uSunC * w * s2 * .92 + skyE(N) * bk.x + uBounce * bk.y + uLampC * bk.z * 2.6); c += uSunC * sh * ggx(N, V, uSun, .42) * .035; float fr = pow(1. - max(dot(N, V), 0.), 4.); c += skyE(N) * fr * .20 * ao + al * vec3(.9, .35, .2) * fr * uSunC * .06; }
  else { c = lit(al, N, vW, bk, sh, wrap, tr) + ad * (uSunC * sh * .35 + skyE(N0) * ao); c += uSunC * sh * ggx(N, V, uSun, ro) * f0 * 4.; c += skyE(reflect(-V, N)) * fres(max(dot(N, V), 0.), f0) * (1. - ro) * ao; }
  if (m == 2){ vec3 H = normalize(uSun + V); float s = vn(vec2(vU.x * 180., 3.)) - .5; float t1 = dot(normalize(Tv + N0 * (.10 + s * .22)), H), t2 = dot(normalize(Tv + N0 * (-.22 + s * .3)), H); c += uSunC * sh * (pow(sqrt(max(1. - t1 * t1, 0.)), 110.) * .085 + al * pow(sqrt(max(1. - t2 * t2, 0.)), 24.) * .30) * max(dot(N0, uSun) + .3, 0.) * ao; float up = pow(max(sqrt(1. - pow(dot(Tv, normalize(V + vec3(0., 1., 0.))), 2.)), 0.), 40.); c += skyE(vec3(0., 1., 0.)) * up * .05 * ao; }
  oC = vec4(fogged(c, vW), 1.); }`;
export class Folk {
  constructor(B, name, scene) {
    const d = B[name], g = new T.BufferGeometry(), A = (n, a, k, z) => g.setAttribute(n, new T.BufferAttribute(B.get(a), k, z)); A('aP', d.pos, 4, false); A('aN', d.nrm, 4, true); A('aU', d.uv, 2, true); A('aC', d.col, 4, true); A('aBi', d.bi, 4, false); A('aBw', d.bw, 4, true); A('aL', d.lat, 4, true); A('m0', d.m_blink, 4, true); A('m1', d.m_smile, 4, true); A('m2', d.m_open, 4, true); g.setIndex(new T.BufferAttribute(B.get(d.idx), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .7, 0), 1.6);
    this.rig = new Rig(B.bones, B.parent, d.J); this.meta = { ...d.meta, H: { hime: 1.24, miller: 1.52, baker: 1.5, boy: 1.27 }[name], braid: name === 'hime' }; const k = d.meta.k, nb = B.bones.length; this.u = { uB: { value: this.rig.out }, uQ: { value: new T.Vector4(d.s / 32767, d.ms, 0, 0) }, uMo: { value: new T.Vector3() }, uSway: { value: new T.Vector4() }, uLeg: { value: Array.from({ length: 6 }, () => new T.Vector4()) }, uEnv: { value: new T.Vector3(1, .1, 0) }, uLook: { value: new T.Vector4() }, uK: { value: k } };
    this.m = new T.Mesh(g, mat({ v: VS(nb), f: FS, u: this.u })); this.m.renderOrder = 1; scene.add(this.m); this.name = name;
    // 細かさの段：近く＝全部、少し離れて＝中くらい、影＝いちばん粗い番号表
    const ix = k => { const q = new T.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new T.BufferAttribute(B.get(d[k]), 1)); q.boundingSphere = g.boundingSphere; return q; }; this.g = d.idx1 ? [g, ix('idx1'), ix('idx2')] : [g, g, g]; this.sh = new T.Mesh(this.g[2], this.m.material); this.m.add(this.sh); cast(this.sh, mat({ v: VS(nb), f: FS, u: this.u, d: { DEPTH: 1 } }), true, false); this.sh.layers.set(1); this.sh.frustumCulled = false;
  }
  lod(d) { const k = d < (this.l0 || 4.2) ? 0 : d < 24 ? 1 : 2; if (this.m.geometry !== this.g[k]) this.m.geometry = this.g[k]; }
  commit() { this.rig.write(); const u = this.u.uLeg.value, r = this.rig; let i = 0; for (const s of 'LR') for (const b of ['thigh', 'shin', 'foot']) { const p = r.p(b + s); u[i++].set(p[0], p[1], p[2], .075); } }
}
