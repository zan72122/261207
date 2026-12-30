// 人と動物の体。骨の行列は自前で解き、1体1描画。手足は「届けたい場所」を渡すと肘と膝が決まる(IK)
import * as THREE from 'three';
import { shader, U, clamp, lerp } from '../engine/common.js';
import { bin, BASE } from '../engine/assets.js';
import { faceTexture, WHO, FACE } from './face.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NB = 19;
const VS = `attribute vec4 aC; attribute vec4 aL; attribute vec4 sI; attribute vec4 sW; uniform mat4 uB[${NB}]; varying vec3 wp; varying vec3 vn; varying vec3 bn; varying vec3 bp; varying vec2 vu; varying vec4 vc; varying float vl;
void main(){ mat4 m=uB[int(sI.x+.5)]*sW.x+uB[int(sI.y+.5)]*sW.y+uB[int(sI.z+.5)]*sW.z+uB[int(sI.w+.5)]*sW.w; vec4 p=m*vec4(position,1.); wp=p.xyz; vn=mat3(m)*normal.xyz; bn=normal.xyz; bp=position; vu=uv; vc=vec4(aC.rgb*aC.rgb,aC.a); vl=aL.x; gl_Position=projectionMatrix*viewMatrix*p; }`;
const FS = `uniform sampler2D tF; uniform vec4 uFace; uniform float uRow, uBlush; varying vec3 wp; varying vec3 vn; varying vec3 bn; varying vec3 bp; varying vec2 vu; varying vec4 vc; varying float vl;
float petal(vec2 p, float r){ float a=atan(p.x,p.y); float k=abs(fract(a/1.25664+.5)-.5)*2.; float d=length(p); float R=r*(.62+.38*(1.-k*k))*(1.-.16*smoothstep(.16,.0,k)); return smoothstep(R,R-fwidth(d)*1.2-.0004,d); }
void main(){ int l=int(vl+.5); vec3 n=normalize(vn), a=vc.rgb; if(!gl_FrontFacing) n=-n; vec3 V=normalize(uEye-wp); float ao=mix(.30,1.,vc.a), rough=.82, tr=0., sp=.3; vec2 q=abs(bn.z)>abs(bn.x)?bp.xy:bp.zy;
  if(l==0||l==9){ tr=.32; rough=.62; sp=.34; 
    if(l==9){ float f=smoothstep(.10,.38,bn.z); vec2 b1=(vu-vec2(.235,.335))/vec2(.105,.062), b2=(vu-vec2(.765,.335))/vec2(.105,.062); a=mix(a,a*vec3(1.02,.60,.58),(exp(-dot(b1,b1))+exp(-dot(b2,b2)))*uBlush*f);
      vec2 g=vu; vec4 t=vec4(0.); if(g.y>.37&&g.y<.715){ g.x-=uFace.z; float y=(.72-g.y+uFace.w)/.36*${FACE.EH}.; t=texture(tF,vec2((clamp(g.x,.02,.98)+uFace.x)/3.,(uRow*${FACE.ROW}.+y)/${FACE.h}.)); } else if(g.y>.085&&g.y<.295){ float y=(.30-g.y)/.22*${FACE.MH}.; t=texture(tF,vec2((clamp(g.x,.02,.98)+uFace.y)/3.,(uRow*${FACE.ROW}.+${FACE.EH}.+y)/${FACE.h}.)); }
      a=mix(a,t.rgb/max(t.a,.02),t.a*f); rough=mix(rough,.35,t.a*f); tr*=1.-t.a*f; ao=mix(ao,1.,f*.5); } }
  else if(l==1){ float s=texture(uNoise,vec2(atan(bp.x,bp.z)*3.0+bp.x*9.,bp.y*.10)).a*.6+texture(uNoise,vec2(bp.x*26.+bp.z*9.,bp.y*.35)).a*.4; a*=.62+.76*s; vec3 T=normalize(vec3(0.,1.,0.)-n*n.y); n=normalize(n+(s-.5)*.42*cross(T,n)); rough=.40; sp=.75; float th=dot(T,normalize(uSunDir+V)); a+=vec3(.040,.032,.030)*(.4+1.2*s)*pow(sqrt(max(1.-th*th,0.)),38.)*smoothstep(-.1,.4,dot(n,uSunDir)); }
  else if(l==2||l==3||l==4||l==10){ vec2 w=q*620.; float th=.5+.25*(sin(w.x)*sin(w.y)); float fw=fwidth(w.x)+fwidth(w.y); a*=mix(.90+.2*th,1.,sat(fw*.35)); tr=.05; sp=.12; rough=.92; ao*=1.; 
    if(l==3){ vec2 c=q/.050; c.x+=mod(floor(c.y),2.)*.5; vec2 id=floor(c); vec2 f=fract(c)-.5; float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5); f+=(vec2(h,fract(h*7.))-.5)*.36; float an=h*6.28; f=mat2(cos(an),-sin(an),sin(an),cos(an))*f; float r=.20+.10*fract(h*13.); float m=petal(f,r)*step(.22,h); vec3 pc=mix(vec3(.97,.90,.90),vec3(.78,.24,.33),step(.72,h)); a=mix(a,pc,m*.86); a=mix(a,vec3(.92,.70,.35),smoothstep(r*.22,r*.14,length(f))*step(.22,h)); }
    if(l==4){ float x=(abs(bn.z)>abs(bn.x)?bp.x:bp.z)/.021; float s=smoothstep(.30,.24,abs(fract(x)-.5))*.55+smoothstep(.06,.03,abs(fract(x+.5)-.5))*.7; a=mix(a,a*.42,s*.72); }
    if(l==10){ vec2 c=q/.046; c.x+=mod(floor(c.y),2.)*.5; vec2 f=abs(fract(c)-.5); float m=min(max(smoothstep(.05,.03,f.x)*smoothstep(.22,.19,f.y),smoothstep(.05,.03,f.y)*smoothstep(.22,.19,f.x))+0.,1.); a=mix(a,mix(vec3(.92,.92,.88),vec3(.20,.30,.50),step(.45,dot(a,vec3(.33)))),m*.85); } }
  else if(l==5){ float s=sin(vu.x*60.+vu.y*90.)*.5+.5; a*=.7+.4*s; }
  else if(l==6||l==11){ float s=texture(uNoise,q*(l==6?7.:9.)).a, s2=texture(uNoise,q.yx*vec2(3.,14.)).a; a*=.74+.30*s+.22*s2; tr=.18; rough=.95; sp=.1; n=normalize(n+(vec3(s,s2,s)-.5)*.35); float f=pow(1.-sat(dot(n,V)),3.); a+=a*f*.6; }
  else if(l==7){ rough=.16; sp=1.2; } else if(l==8){ rough=.8; tr=.12; }
  vec3 c=light(Surf(a,n,rough,ao,tr,sp),wp,V,false); float rim=pow(1.-sat(dot(n,V)),3.)*(.35+.65*sat(n.y*.5+.5)); c+=a*rim*(uSkyCol*.55+uSunCol*.05*sat(dot(n,uSunDir)+.6)); 
  gl_FragColor=vec4(finish(fogged(c,wp)),1.); }`;
export async function loadFigures() {
  const [b, rig] = await Promise.all([bin('people.bin'), fetch(BASE.url + 'rig.json').then(r => r.json())]); const n = new DataView(b).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, F = {}; const tex = faceTexture();
  for (const k in meta) { const m = meta[k], v = m.v; let p = o + m.o; const A = (T, c) => { const a = new T(b.slice(p, p + v * c * T.BYTES_PER_ELEMENT)); p += v * c * T.BYTES_PER_ELEMENT; return a; }; const pos = A(Float32Array, 3), nor = A(Int8Array, 4), uv = A(Float32Array, 2), col = A(Uint8Array, 4), si = A(Uint8Array, 4), sw = A(Uint8Array, 4), idx = new Uint32Array(b.slice(p, p + m.i * 4)), lay = new Uint8Array(v * 4); for (let i = 0; i < v; i++) lay[i * 4] = nor[i * 4 + 3];
    const g = new THREE.BufferGeometry(), at = (n, a, c, nm) => g.setAttribute(n, new THREE.BufferAttribute(a, c, nm)); at('position', pos, 3); at('normal', nor, 4, true); at('uv', uv, 2); at('aC', col, 4, true); at('aL', lay, 4, false); at('sI', si, 4, false); at('sW', sw, 4, true); g.setIndex(new THREE.BufferAttribute(v < 65536 ? Uint16Array.from(idx) : idx, 1)); F[k] = { g, J: rig[k].J.map(a => V(...a)), ...rig[k], J_: 0, name: k, tris: m.i / 3 }; F[k].J = rig[k].J.map(a => V(...a)); }
  F.tex = tex; return F;
}
export class Figure {
  constructor(F, kind, scale = 1) {
    const f = this.f = F[kind]; this.kind = kind; this.J = f.J; this.s = scale; this.B = Array.from({ length: NB }, () => new THREE.Matrix4()); this.pos = V(); this.yaw = 0; this.W = new THREE.Matrix4(); this.face = new THREE.Vector4(0, 0, 0, 0); this.u = { uB: { value: this.B }, tF: { value: F.tex }, uFace: { value: this.face }, uRow: { value: Math.max(0, WHO.indexOf(kind)) }, uBlush: { value: .55 } };
    this.mesh = new THREE.Mesh(f.g, shader({ vs: VS, fs: FS, uniforms: this.u })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.name = 'fig:' + kind; this.R = Array.from({ length: NB }, () => new THREE.Quaternion()); this.P = Array.from({ length: NB }, () => V());
  }
  root() { this.W.compose(this.pos, qa.setFromAxisAngle(UP, this.yaw), va.setScalar(this.s)); }
  flush(n) { for (let i = 0; i < n; i++) { m1.makeRotationFromQuaternion(this.R[i]); m1.setPosition(this.P[i]); m2.makeTranslation(-this.J[i].x, -this.J[i].y, -this.J[i].z); this.B[i].multiplyMatrices(this.W, m1).multiply(m2); } }
  // 骨 i の局所点を世界座標へ（籠や道具を持たせる）
  at(i, x, y, z, out = V()) { return out.set(x, y, z).applyMatrix4(this.B[i]); }
  boneMatrix(i, out) { return out.copy(this.B[i]); }
}
const UP = V(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), va = V(), vb = V(), vc = V(), vd = V(), ve = V(), vf = V(), eu = new THREE.Euler(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), bA = new THREE.Matrix4(), bB = new THREE.Matrix4();
const E = (q, a, k = 1) => q.setFromEuler(eu.set(a[0] * k, a[1] * k, a[2] * k, 'YXZ'));
const basis = (m, d, n) => { vd.crossVectors(d, n).normalize(); ve.crossVectors(vd, d); return m.makeBasis(d, ve, vd); };
export const POSE = () => ({ hip: [0, 0, 0], hr: [0, 0, 0], sp: [0, 0, 0], hd: [0, 0, 0], hl: [.2, .5, .06], hR: [-.2, .5, .06], fl: [.06, .065, 0, 0], fr: [-.06, .065, 0, 0], pl: [.35, -.3, -1], pr: [-.35, -.3, -1], kl: [.12, 0, 1], kr: [-.12, 0, 1] });
export class Human extends Figure {
  constructor(F, kind, scale = 1) { super(F, kind, scale); this.p = POSE(); this.t = POSE(); this.tail = [0, 0, 0, 0]; this.tv = [0, 0, 0, 0]; this.phase = 0; this.blink = 1 + Math.random() * 3; this.mood = 0; this.lastPos = V(1e9, 0, 0); const J = this.J; this.len = { ua: J[5].distanceTo(J[6]), fa: J[6].distanceTo(J[7]), th: J[11].distanceTo(J[12]), sh: J[12].distanceTo(J[13]) }; this.base(this.t); this.base(this.p);
    this.bind = {}; for (const [k, a, b, c, pole] of [['al', 5, 6, 7, V(0, 0, -1)], ['ar', 8, 9, 10, V(0, 0, -1)], ['ll', 11, 12, 13, V(0, 0, 1)], ['lr', 14, 15, 16, V(0, 0, 1)]]) { const d1 = J[b].clone().sub(J[a]).normalize(), d2 = J[c].clone().sub(J[b]).normalize(), n = V().crossVectors(d1, pole).normalize(); this.bind[k] = { b1: basis(new THREE.Matrix4(), d1, n).clone().transpose(), b2: basis(new THREE.Matrix4(), d2, n).clone().transpose() }; } }
  base(p) { const J = this.J, x = J[5].x, y = J[0].y; Object.assign(p, POSE()); const h = J[5].y - (this.len ? (this.len.ua + this.len.fa) * .96 : .28); p.hl = [x + .055, h, .035]; p.hR = [-x - .055, h, .035]; p.fl = [J[13].x * 1.05, J[13].y, .012, 0]; p.fr = [-J[13].x * 1.05, J[13].y, -.012, 0]; return p; }
  limb(k, a, b, c, S, T, pole, l1, l2) { // S→T。pole の側へ肘(膝)を出す
    const B = this.bind[k]; va.copy(T).sub(S); let L = va.length() || 1e-4; const mx = (l1 + l2) * .9985; if (L > mx) { T.copy(S).addScaledVector(va, mx / L); L = mx; } L = Math.max(L, Math.abs(l1 - l2) + .02); va.normalize(); const n = vb.crossVectors(va, pole).normalize(); if (n.lengthSq() < .5) n.set(1, 0, 0); const side = vc.crossVectors(n, va).normalize(); const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), h = l1 * Math.sqrt(1 - ca * ca); const P = this.P, R = this.R; P[a].copy(S); P[b].copy(S).addScaledVector(va, l1 * ca).addScaledVector(side, h); P[c].copy(T); const N = vf.copy(n);
    const d1 = V().copy(P[b]).sub(S).normalize(), d2 = V().copy(T).sub(P[b]).normalize(); m1.multiplyMatrices(basis(bA, d1, N), B.b1); R[a].setFromRotationMatrix(m1); m1.multiplyMatrices(basis(bA, d2, N), B.b2); R[b].setFromRotationMatrix(m1); }
  // 目標の姿勢 t へ、なめらかに近づける
  ease(dt, k = 12) { const a = 1 - Math.exp(-dt * k); for (const n in this.t) { const p = this.p[n], t = this.t[n]; for (let i = 0; i < t.length; i++) p[i] += (t[i] - p[i]) * a; } }
  solve(dt = 0) {
    const J = this.J, P = this.P, R = this.R, p = this.p, L = this.len; this.root(); P[0].copy(J[0]).add(va.set(...p.hip)); E(R[0], p.hr); const chain = (i, j, e, k) => { P[i].copy(J[i]).sub(J[j]).applyQuaternion(R[j]).add(P[j]); R[i].copy(R[j]).multiply(E(qb, e, k)); }; chain(1, 0, p.sp, .5); chain(2, 1, p.sp, .5); chain(3, 2, p.hd, .4); chain(4, 3, p.hd, .6);
    for (const [k, a, b, c, T, pole] of [['al', 5, 6, 7, p.hl, p.pl], ['ar', 8, 9, 10, p.hR, p.pr]]) { const S = V().copy(J[a]).sub(J[2]).applyQuaternion(R[2]).add(P[2]), D = V(...T); this.limb(k, a, b, c, S, D, V(...pole).applyQuaternion(R[2]), L.ua, L.fa); R[c].copy(R[b]); const g = a === 5 ? p.gl : p.gr; if (g) R[c].multiply(E(qb, g)); }
    for (const [k, a, b, c, T, pole] of [['ll', 11, 12, 13, p.fl, p.kl], ['lr', 14, 15, 16, p.fr, p.kr]]) { const S = V().copy(J[a]).sub(J[0]).applyQuaternion(R[0]).add(P[0]), D = V(T[0], T[1], T[2]); this.limb(k, a, b, c, S, D, V(...pole), L.th, L.sh); R[c].setFromEuler(eu.set(T[3], (a === 11 ? .12 : -.12) + (T[4] || 0), 0, 'YXZ')); }
    // 髪：ばねの遅れ
    if (dt > 0) { const v = va.copy(this.pos).sub(this.lastPos); if (v.lengthSq() > 4) v.set(0, 0, 0); v.divideScalar(dt); this.lastPos.copy(this.pos); const c = Math.cos(this.yaw), s = Math.sin(this.yaw), fz = v.x * s + v.z * c, fx = v.x * c - v.z * s, dy = clamp(((this.yaw - (this.ly ?? this.yaw)) / dt) || 0, -6, 6); this.ly = this.yaw; const w = Math.sin(U.uTime.value * 1.3 + 1) * .03; const T = [clamp(fz * .085, 0, .5) + .02, clamp(-fx * .05 - dy * .05, -.4, .4) + w]; const q = this.tail, u = this.tv; const st = Math.min(dt, .033); for (let i = 0; i < 4; i++) { const tg = i < 2 ? T[i] : q[i - 2] * 1.25; u[i] += ((tg - q[i]) * (i < 2 ? 70 : 46) - u[i] * (i < 2 ? 9 : 6.5)) * st; q[i] += u[i] * st; } }
    const q = this.tail; P[17].copy(J[17]).sub(J[4]).applyQuaternion(R[4]).add(P[4]); qa.copy(R[2]).slerp(qb.identity(), .25); R[17].copy(qa).multiply(E(qb, [q[0], 0, q[1]])); P[18].copy(J[18]).sub(J[17]).applyQuaternion(R[17]).add(P[17]); R[18].copy(qa).multiply(E(qb, [q[2], 0, q[3]])); this.flush(NB);
    // まばたき
    if (dt > 0) { this.blink -= dt; if (this.blink < -.12) this.blink = 1.6 + Math.random() * 3.4; } const f = this.face; f.x = this.eyes ?? (this.mood === 1 ? 2 : this.blink < 0 ? 1 : 0); f.y = this.mouth ?? (this.mood === 1 ? 1 : this.mood === 2 ? 2 : 0); }
  // 歩き。phase は進んだ距離から決まる（足がすべらない）
  walk(t, sp, dist, o = {}) {
    const J = this.J, leg = J[0].y, run = clamp((sp - 1.9) / 1.6), S = leg * lerp(.40, .62, run); this.phase += dist / (S * 4) * Math.PI * 2; const f = this.phase, k = clamp(sp / 1.0), an = J[13].y, x = J[13].x; this.base(t);
    for (const [n, ph, sx] of [['fl', 0, 1], ['fr', Math.PI, -1]]) { const a = f + ph, s = Math.sin(a), c = Math.cos(a); const up = Math.max(0, c); t[n] = [sx * x * lerp(1.05, .8, k), an + up * leg * lerp(.11, .25, run) * k, s * S * k + .01, (up * lerp(.35, .9, run) * (s < 0 ? 1 : .2) - Math.max(0, s) * (1 - up) * .28) * k]; }
    t.hip = [Math.sin(f) * .012 * k, (-Math.abs(Math.sin(f)) * .030 - .008 + run * .018) * k, 0]; t.hr = [.03 * k + run * .06, -Math.sin(f) * .16 * k, Math.cos(f) * .03 * k]; t.sp = [.03 * k + run * .13, Math.sin(f) * .24 * k, 0]; t.hd = [-.05 * k - run * .10, -Math.sin(f) * .08 * k, 0];
    const sh = J[5].y, L = (this.len.ua + this.len.fa) * lerp(.95, .74, run); for (const [n, ph, sx] of [['hl', Math.PI, 1], ['hR', 0, -1]]) { const sw = Math.sin(f + ph) * lerp(.55, .95, run) * k + lerp(.06, .55, run); t[n] = [sx * (J[5].x + .045), sh - Math.cos(sw) * L, Math.sin(sw) * L + .02]; } return t; }
  hands(l, r, M) { if (l) this.t.hl = l; if (r) this.t.hR = r; return this; }
  local(v, out = V()) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = v.x - this.pos.x, z = v.z - this.pos.z; return out.set((x * c - z * s) / this.s, (v.y - this.pos.y) / this.s, (x * s + z * c) / this.s); }
  world(x, y, z, out = V()) { return out.set(x, y, z).applyMatrix4(this.W); }
}
export class Beast extends Figure { // 親子の骨を角度で動かす
  constructor(F, kind, scale, par) { super(F, kind, scale); this.par = par; this.e = this.J.map(() => [0, 0, 0]); this.off = [0, 0, 0]; }
  solve() { this.root(); const { J, P, R, par, e } = this; for (let i = 0; i < J.length; i++) { const j = par[i]; if (j < 0) { P[i].copy(J[i]).add(va.set(...this.off)); E(R[i], e[i]); } else { P[i].copy(J[i]).sub(J[j]).applyQuaternion(R[j]).add(P[j]); R[i].copy(R[j]).multiply(E(qb, e[i])); } } this.flush(J.length); }
}
export const PAR = { inu: [-1, 0, 1, 0, 1, 1, 0, 0, 4, 5, 6, 7], niwatori: [-1, 0, 0, 0, 0, 0, 0], hiyoko: [-1, 0, 0, 0, 0, 0, 0], kaeru: [-1], sakana: [1, -1, 1] };
