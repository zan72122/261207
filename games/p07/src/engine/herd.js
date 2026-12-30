// 鳥・羊・蝶の群れを描く。一匹ずつの動き（羽ばたき・歩き・草食み）は頂点の計算だけで付ける
import * as T from 'three';
import { mat, cast } from './common.js';
const HEAD = /* glsl */`in vec4 aP, aP2, aN, aN2, aC, aK, iP, iQ, iC, iR; uniform vec2 uS; out vec3 vW, vN, vC, vL; out vec4 vK, vI; flat out float vH;
vec3 ry(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); } vec3 rx(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); } vec3 rz(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }`;
const BV = HEAD + /* glsl */`
// iP=場所と向き iQ=(上下の傾き, 体の傾き, 羽ばたきの強さ, 飛び 0..1) iC=(色, 大きさ, ついばみ, 種) iR=(首の向き, 羽づくろい, 0, 0)
void main(){ float f = iQ.w; vec3 p = mix(aP.xyz, aP2.xyz, f) * uS.x, n = normalize(mix(aN.xyz, aN2.xyz, f)); vL = p; float pt = aK.x; float sg = pt > .9 ? -1. : 1.;
  if (pt > .7){ float t = uTime * (30. + 7. * fract(iC.w * 7.3)) + iC.w * 60.; float u = aK.y; float a = (sin(t - u * 1.1) * .95 + .22) * iQ.z + (1. - iQ.z) * .16; a *= f; float bend = -max(cos(t - .6), 0.) * .5 * iQ.z * u * f; vec3 h = vec3(sg * .016, .012, 0.); vec3 q = p - h; q = rz(q, sg * (a + bend)); p = q + h; n = rz(n, sg * (a + bend)); }
  if (f < .99){ float k = smoothstep(.022, .05, aP.y * uS.x) * (1. - f); vec3 pv = vec3(0., .034, -.006); float pk = iC.z * 1.15; p = mix(p, rx(p - pv, pk) + pv, k); n = mix(n, rx(n, pk), k); float hd = aK.w * k; vec3 np = vec3(0., .082, .036); float yw = iR.x * (1. - iC.z); p = mix(p, ry(p - np, yw) + np, hd); n = mix(n, ry(n, yw), hd); p.y += k * .0025 * sin(uTime * 2.6 + iC.w * 40.); if (pt > .05 && pt < .15) p.y += sin(uTime * 7. + iC.w * 50.) * max(0., sin(uTime * .7 + iC.w * 90.)) * .010 * smoothstep(-.04, -.11, p.z); }
  p = rz(p, iQ.y * f); n = rz(n, iQ.y * f); p = rx(p, -iQ.x * f); n = rx(n, -iQ.x * f); p = ry(p, iP.w) * iC.y; n = ry(n, iP.w); vec3 w = iP.xyz + p; vW = w; vN = n; vC = aC.rgb * aC.rgb; vK = aK; vI = iC; vH = lampAt(iP.xz) * exp(-max(iP.y - 4., 0.) * .28); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const BF = /* glsl */`in vec3 vW, vN, vC, vL; in vec4 vK, vI; flat in float vH; void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  int k = int(vI.x + .5); vec3 bk, be, ba; if (k == 0){ bk = vec3(.24, .27, .31); be = vec3(.82, .80, .76); ba = vec3(.045, .05, .06); } else if (k == 1){ bk = vec3(.035, .13, .42); be = vec3(.84, .66, .44); ba = vec3(.02, .035, .09); } else if (k == 2){ bk = vec3(.50, .27, .065); be = vec3(.84, .60, .15); ba = vec3(.10, .055, .025); } else { bk = vec3(.88, .85, .80); be = vec3(.93, .91, .87); ba = vec3(.74, .72, .68); }
  float pt = vK.x; vec3 al = mix(be, bk, clamp(vC.r - vC.g * .6, 0., 1.)); al = mix(al, ba, clamp(vC.b, 0., 1.)); float ro = .7; if (pt > .2 && pt < .3) al = k == 3 ? vec3(.62, .30, .08) : vec3(.16, .10, .06); vec3 V = normalize(uCam - vW), N = normalize(vN); if (!gl_FrontFacing) N = -N; if (pt > .4 && pt < .6){ al = vec3(.012); ro = .1; }
  float ft = pt > .7 ? .82 + .18 * sin(vK.y * 90. + vK.z * 14.) : .93 + .07 * sin(vL.z * 1500.) * sin(vL.x * 1700.); al *= mix(1., ft, clamp(3. - distance(uCam, vW) * .4, 0., 1.)); float sh = shadow(vW, N); vec3 c = lit(al, N, vW, vec3(.85, .12, vH * .10), sh, .25, pt > .7 ? .5 : .1); if (ro < .2) c += (uSunC * sh * .5 + skyE(vec3(0., 1., 0.))) * pow(max(dot(reflect(-V, N), normalize(uSun + vec3(0., .4, 0.))), 0.), 30.) * 1.2; if (k == 3) c += al * (uLampC * .10 + uSunC * .12 + skyE(vec3(0., 1., 0.)) * .45); c += skyE(N) * pow(1. - max(dot(N, V), 0.), 3.) * .12; oC = vec4(fogged(c, vW), 1.); }`;
const SV = HEAD + /* glsl */`
// iQ=(歩きの位相, 歩きの強さ, 首の下げ, 首の向き) iC=(色, 大きさ, 毛の量, 種) iR=(伏せ, はね, 目を閉じる, 0)
void main(){ vec3 p = aP.xyz * uS.x, n = aN.xyz; vL = p; float pt = aK.x, am = iQ.y, ph = iQ.x, li = iR.x; vec3 c0 = vec3(0., .435, -.02);
  if (pt < .1){ float k = mix(.80, 1.06, iC.z) + .012 * sin(uTime * 1.7 + iC.w * 30.); vec3 o = aK.w > .9 ? vec3(0., .656, .255) : c0; p = o + (p - o) * mix(1., k, aK.w > .9 ? .5 : 1.); }
  if (pt > .4 && pt < .6){ float L = floor(aK.y * 4.); float of = L < .5 ? 0. : L < 1.5 ? .5 : L < 2.5 ? .75 : .25; float t = fract(ph + of) * 6.2832; float a = sin(t) * .48 * am; vec3 h = vec3(p.x, .345, L < 1.5 ? .145 : -.175); vec3 q = p - h; float lift = max(cos(t), 0.) * am; q.y += lift * .055 * aK.z; float fo = li, fr = L < 1.5 ? 1. : 0.; q.y *= mix(1., mix(.60, .78, fr), fo); q = rx(q, a - lift * .35 * aK.z - 1.50 * fo); n = rx(n, a - 1.50 * fo); q.x += sign(p.x) * mix(.075, -.012, fr) * fo; p = q + h; p.y += .012 * fo; }
  float hd = aK.w; if (hd > .01){ vec3 pv = vec3(0., .50, .17); float g = iQ.z * hd; p = rx(p - pv, g) + pv; n = rx(n, g); p.z += .03 * g; float y = iQ.w * hd; vec3 q2 = vec3(0., .55, .24); p = ry(p - q2, y) + q2; n = ry(n, y); }
  p.y -= li * .318; if (pt < .1 && aK.w < .5){ float fl = .012, u = max(fl + .10 - p.y, 0.) * li; p.xz *= 1. + u * .55; p.y = mix(p.y, max(p.y, fl + .10 - .10 * (1. - exp(-u / .10))), li); } p.y += am * abs(sin(ph * 6.2832 * 2.)) * .016 + iR.y; p.x += am * sin(ph * 6.2832) * .008; p.y += li * .004 * sin(uTime * 1.6 + iC.w * 20.);
  p = ry(p, iP.w) * iC.y; n = ry(n, iP.w); vec3 w = iP.xyz + p; vW = w; vN = n; vC = aC.rgb * aC.rgb; vK = aK; vI = vec4(iC.xyz, iR.z); vH = lampAt(iP.xz) * exp(-max(iP.y - 4., 0.) * .28); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const SF = /* glsl */`in vec3 vW, vN, vC, vL; in vec4 vK, vI; flat in float vH; void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  float pt = vK.x; vec3 al = vC, V = normalize(uCam - vW), N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 N0 = N; bool wool = pt < .1; int k = int(vI.x + .5); if (wool){ if (k == 1) al *= vec3(.34, .20, .125); else if (k == 2) al *= vec3(.80, .62, .44); vec2 q = vL.xz * 60. + vL.y * 47.; float d = clamp(2.2 - distance(uCam, vW) * .22, 0., 1.); float s = vn(q) * .6 + vn(q * 2.3) * .4; al *= mix(1., .70 + .55 * s, d); N = normalize(N + (vec3(vn(q + 3.), vn(q.yx + 5.), vn(q + 11.)) - .5) * .9 * d); al = mix(al * .80, al, vI.z); }
  float ro = pt > .7 && pt < .9 ? .1 : .75; if (pt > .7 && pt < .9 && vI.w > .5) al = vec3(.09, .05, .035);
  float sh = shadow(vW, N0), ao = smoothstep(.05, .45, vL.y) * .45 + .55; vec3 c;
  if (pt > .95){ vec3 R = reflect(-V, N); c = al * (mix(skyE(R), skyBase(vec3(R.x, abs(R.y), R.z)), .6) * 1.2 + uSunC * sh * (ggx(N, V, uSun, .3) * .5 + max(dot(N, uSun), 0.) * .3)); }
  else { c = lit(al, N, vW, vec3(ao * .95, .13, vH * .10), sh, wool ? .45 : .15, wool ? .30 : 0.); if (wool){ float r = pow(1. - max(dot(N0, V), 0.), 2.5); c += al * r * (uSunC * sh * (.25 + .9 * pow(max(dot(-V, uSun), 0.), 2.)) + skyE(N0) * .5); } if (ro < .2) c += (uSunC * sh * .4 + skyE(vec3(0., 1., 0.)) * 1.2) * pow(max(dot(reflect(-V, N), normalize(vec3(.2, .9, .3))), 0.), 20.); }
  oC = vec4(fogged(c, vW), 1.); }`;
const FV = HEAD + `void main(){ vec3 p = aP.xyz * uS.x, n = aN.xyz; float pt = aK.x; float sg = pt > .9 ? -1. : 1.; if (pt > .7){ float a = (sin(uTime * 21. + iC.w * 50.) * .75 + .35) * iQ.z + (1. - iQ.z) * (1.2 + .2 * sin(uTime * 2. + iC.w * 9.)); p = rz(p, sg * a); n = rz(n, sg * a); } p = rx(p, -.4); p = ry(p, iP.w) * iC.y; n = ry(n, iP.w); vW = iP.xyz + p; vN = n; vC = aC.rgb * aC.rgb; vK = aK; vI = iC; vL = p; vH = 0.; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FF = `in vec3 vW, vN, vC, vL; in vec4 vK, vI; flat in float vH; void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 k = vI.x < .5 ? vec3(.90, .86, .70) : vI.x < 1.5 ? vec3(.90, .56, .10) : vec3(.22, .42, .80); vec3 al = vK.x > .7 ? vC * k : vec3(.03); vec3 c = lit(al, N, vW, vec3(.95, .1, 0.), 1., .4, .7); oC = vec4(fogged(c, vW), 1.); }`;
export class Herd {
  constructor(B, names, scene, cap, kind, dist) {
    const [v, f] = kind === 'bird' ? [BV, BF] : kind === 'sheep' ? [SV, SF] : [FV, FF]; this.dist = dist.map(d => d * d); this.L = names.map(n => {
      const d = B[n], g = new T.InstancedBufferGeometry(), A = (k, a, z) => g.setAttribute(k, new T.BufferAttribute(B.get(a), 4, z)); A('aP', d.pos, false); A('aP2', d.pos2, false); A('aN', d.nrm, true); A('aN2', d.nrm2, true); A('aC', d.col, true); A('aK', d.k, true); g.setIndex(new T.BufferAttribute(B.get(d.idx), 1)); const at = ['iP', 'iQ', 'iC', 'iR'].map(k => { const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = 0;
      const u = { uS: { value: new T.Vector2(d.s / 32767, 0) } }, m = new T.Mesh(g, mat({ v, f, u, side: kind === 'fly' ? T.DoubleSide : T.FrontSide })); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); if (kind !== 'fly') cast(m, mat({ v, f, u, d: { DEPTH: 1 } }), true, false); return { g, at, m, n: 0 }; });
  }
  begin(cam) { this.cx = cam.x; this.cy = cam.y; this.cz = cam.z; for (const l of this.L) l.n = 0; }
  add(x, y, z, yaw, q0, q1, q2, q3, c0, c1, c2, c3, r0 = 0, r1 = 0, r2 = 0) {
    const d = (x - this.cx) ** 2 + (y - this.cy) ** 2 + (z - this.cz) ** 2, k = this.L.length === 1 ? 0 : d < this.dist[0] ? 0 : d < this.dist[1] ? 1 : 2, l = this.L[k], i = l.n++ * 4, [a, b, c, e] = l.at; a.array[i] = x; a.array[i + 1] = y; a.array[i + 2] = z; a.array[i + 3] = yaw; b.array[i] = q0; b.array[i + 1] = q1; b.array[i + 2] = q2; b.array[i + 3] = q3; c.array[i] = c0; c.array[i + 1] = c1; c.array[i + 2] = c2; c.array[i + 3] = c3; e.array[i] = r0; e.array[i + 1] = r1; e.array[i + 2] = r2;
  }
  end() { for (const l of this.L) { l.g.instanceCount = l.n; l.m.visible = l.n > 0; if (l.n) for (const a of l.at) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } } }
}
