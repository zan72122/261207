// 動物と主人公の描画：骨で動かす、毛は薄い層を重ねる
import * as THREE from 'three'; import { material, U, v3 } from '../render/core.js';
import bGirl from '../../assets/m_girl.bin'; import bRabbit from '../../assets/m_rabbit.bin'; import bSquirrel from '../../assets/m_squirrel.bin'; import bHedgehog from '../../assets/m_hedgehog.bin'; import bFrog from '../../assets/m_frog.bin'; import bOwl from '../../assets/m_owl.bin'; import bFox from '../../assets/m_fox.bin'; import bBear from '../../assets/m_bear.bin'; import bFawn from '../../assets/m_fawn.bin'; import bMouse from '../../assets/m_mouse.bin';
const RAW = { girl: bGirl, rabbit: bRabbit, squirrel: bSquirrel, hedgehog: bHedgehog, frog: bFrog, owl: bOwl, fox: bFox, bear: bBear, fawn: bFawn, mouse: bMouse }, cache = {};
export function loadModel(name) {
  if (cache[name]) return cache[name]; const s = atob(RAW[name]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const hl = new DataView(u.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); let o = 4 + hl; const n = h.nv, take = (T, k) => { const a = new T(u.buffer.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a; };
  const P = take(Uint16Array, n * 4), N = take(Int8Array, n * 4), C = take(Uint8Array, n * 4), I = take(Uint8Array, n * 4), W = take(Uint8Array, n * 4), G = take(Uint8Array, n); o = 4 + hl + Math.ceil((o - 4 - hl) / 4) * 4; const T = take(Uint16Array, h.ni); const G4 = new Uint8Array(n * 4); for (let i = 0; i < n; i++) G4[i * 4] = G[i];
  const g = new THREE.BufferGeometry(); g.setAttribute('pf', new THREE.BufferAttribute(P, 4, true)); g.setAttribute('nk', new THREE.BufferAttribute(N, 4, false)); g.setAttribute('col', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('si', new THREE.BufferAttribute(I, 4, false)); g.setAttribute('sw', new THREE.BufferAttribute(W, 4, true)); g.setAttribute('gl', new THREE.BufferAttribute(G4, 4, true)); g.setIndex(new THREE.BufferAttribute(T, 1)); return cache[name] = { ...h, geo: g }; }
const NB = 15;
const VS = /* glsl */`attribute vec4 pf,nk,col,si,sw,gl; attribute float shell; uniform mat4 uB[${NB}]; uniform vec3 uLo,uHi; uniform float uFurK; varying vec4 vC; varying vec3 vB; varying vec4 vK;
vec3 s2l(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
void vert(inout vec3 P, inout vec3 N){ vec3 q=mix(uLo,uHi,pf.xyz); vB=q; vec3 n=normalize(nk.xyz); float fur=pf.w*.06*uFurK; vec3 hn=n;
  float h=shell; q+=n*fur*h; q+=vec3(0.,-.55,-.35)*fur*h*h*(1.-abs(n.y)*.5);
  mat4 M=uB[int(si.x+.5)]*sw.x+uB[int(si.y+.5)]*sw.y+uB[int(si.z+.5)]*sw.z+uB[int(si.w+.5)]*sw.w; P=(M*vec4(q,1.)).xyz; N=normalize(mat3(M)*n); vC=vec4(s2l(col.rgb),col.a); vK=vec4(nk.w,gl.x,h,fur); }`;
const FS = /* glsl */`uniform float uSmile,uDens,uLit,uGirl; uniform vec3 uTone; uniform vec4 uMouth; varying vec4 vC; varying vec3 vB; varying vec4 vK;
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
void frag(inout Surf s){ float k=vK.x, h=vK.z; s.alb=min(vC.rgb*(k<.5?uTone:vec3(1.)),vec3(.92)); s.ao=vC.a; vec3 V=normalize(cameraPosition-vP);
  if(h>.001){ vec3 q=mat3(.66,.42,-.62,-.71,.60,-.36,.22,.68,.70)*vB*uDens; q+=sin(q.yzx*.71+1.3)*.45; vec3 id=floor(q), f=fract(q)-.5; float r=h31(id); vec3 o=vec3(h31(id+3.),h31(id+7.),h31(id+11.))-.5; float d=length(f-o*.62); float len=.45+.55*r; float w=(1.-h/len)*.62; s.a=clamp((w-d)*4.+.5,0.,1.)*step(.0012,vK.w); if(s.a<.12||h>len) discard; s.alb*=mix(.50,1.22,h)*(.86+.28*r); if(vK.y>.2) s.alb=mix(s.alb*.55,vec3(.72,.60,.44),smoothstep(.45,.85,h)); s.ao*=mix(.55,1.,h); s.fuzz=.5; s.rough=1.; s.spec=.06; s.trans=.25*h; return; }
  if(vK.w>.0012) s.alb*=.55;
  if(k<.5){ s.rough=mix(.9,.28,vK.y); s.spec=.2+vK.y*1.3; s.fuzz=.3; if(uMouth.x>0.){ vec2 m=vec2(abs(vB.x),vB.y); float y=uMouth.y+uMouth.x*.0+ (m.x*m.x)*uMouth.z; float l=smoothstep(.0022,.0008,abs(m.y-y))*step(m.x,uMouth.x)*step(uMouth.w,vB.z); s.alb=mix(s.alb,vec3(.05,.03,.02),l*.8); } }
  else if(k<1.5){ float e=smoothstep(-.4,.7,-s.n.y); s.alb=mix(vec3(.012,.008,.007),vec3(.11,.055,.03),e*.8); s.rough=.12; s.spec=1.1; vec3 l1=normalize(V+uCamR*-.34+vec3(0.,.42,0.)), l2=normalize(V+uCamR*.30-vec3(0.,.32,0.)); s.emi=vec3(1.5,1.42,1.3)*smoothstep(.955,.975,dot(s.n,l1))+vec3(.30,.24,.18)*smoothstep(.95,.985,dot(s.n,l2)); }
  else if(k<2.5){ s.rough=.3; s.spec=1.; vec3 l1=normalize(V+vec3(0.,.5,0.)); s.emi=vec3(.35)*smoothstep(.93,.98,dot(s.n,l1)); }
  else if(k<3.5){ if(uGirl>.5){ float th=atan(vB.x,vB.z+.012), hem=.232+.012*cos(th*5.+1.), r=length(vec2(vB.x,(vB.z+.012)*1.06)); float on=step(.165,r)*step(vB.y,.30); float yy=vB.y-hem; s.alb=mix(s.alb,vec3(.66,.42,.13),on*smoothstep(.012,.0135,yy)*smoothstep(.0245,.023,yy)); } vec3 q=vB*vec3(260.,260.,260.); float w=sin(q.x+q.z)*sin(q.y*1.05); s.alb*=.93+.09*w; float n=texture2D(uNoise,vB.xy*1.7+vB.z).g; s.alb*=.86+.28*n; s.rough=.95; s.spec=.12; s.fuzz=.55; s.trans=.10; }
  else if(k<4.5){ s.rough=.6; s.spec=.35; s.fuzz=.35; s.trans=.18; if(vB.z>.05&&vB.y>.70){ vec2 p=vec2(abs(vB.x),vB.y); float bl=smoothstep(.040,.010,length((p-vec2(.074,.803))*vec2(1.,1.25))); s.alb=mix(s.alb,vec3(.84,.24,.18),bl*.5);
      float cx=vB.x; float o=uSmile; float yc=.7825+cx*cx*(9.+o*3.); float half_=.0215+o*.004; float edge=smoothstep(half_+.002,half_-.002,abs(cx)); float line=smoothstep(.0030,.0014,abs(vB.y-yc))*edge; float yb=yc-o*.020*max(0.,1.-cx*cx/(half_*half_)); float open=step(vB.y,yc)*smoothstep(yb-.0012,yb+.0012,vB.y)*edge*step(.05,o); s.alb=mix(s.alb,mix(vec3(.30,.05,.05),vec3(.72,.22,.20),smoothstep(yc-.006,yb,vB.y)),open); s.alb=mix(s.alb,vec3(.24,.06,.05),line*.85);
      vec2 e=p-vec2(.0465,.8445); float r=length(e/vec2(.0205,.0275)); float lash=smoothstep(1.16,1.06,r)*smoothstep(.80,.92,r)*smoothstep(.0,.012,e.y); s.alb=mix(s.alb,vec3(.10,.05,.04),clamp(lash,0.,1.)); 
      float br=smoothstep(.0034,.0014,abs(p.y-(.8905-pow((p.x-.050)*7.,2.)*.09)))*smoothstep(.026,.020,abs(p.x-.050)); s.alb=mix(s.alb,vec3(.42,.24,.10),br*.75); } }
  else if(k<5.5){ s.rough=.5; s.spec=.4; float st=sin(vB.x*640.+sin(vB.y*60.)*2.)*.5+.5; s.alb*=.84+.26*st*vC.a; s.fuzz=.45; s.trans=.3; }
  else if(k<6.5){ s.rough=.42; s.spec=.7; s.alb*=.85+.3*texture2D(uNoise,vB.xy*3.+vB.z*2.).g; }
  else { s.rough=.25; s.spec=2.2; }
  s.emi+=s.alb*uLit; }`;
export class Actor {
  constructor(name, view, { shells = 7 } = {}) {
    const m = this.m = loadModel(name); this.name = name; this.bones = m.bones; this.nb = m.bones.length; this.L = m.bones.map(() => ({ r: new THREE.Euler(), p: v3(0, 0, 0), s: v3(1, 1, 1) })); this.W = Array.from({ length: NB }, () => new THREE.Matrix4()); this.out = Array.from({ length: NB }, () => new THREE.Matrix4()); this.root = new THREE.Matrix4(); this.pos = v3(0, 0, 0); this.yaw = 0; this.lean = 0; this.scale = 1;
    const fur = m.name !== 'girl' && m.name !== 'frog'; const g = new THREE.InstancedBufferGeometry(); g.index = m.geo.index; for (const k in m.geo.attributes) g.setAttribute(k, m.geo.attributes[k]); const S = Float32Array.from({ length: shells + 1 }, (_, i) => i / shells); g.setAttribute('shell', new THREE.InstancedBufferAttribute(S, 1)); g.instanceCount = fur ? shells + 1 : 1; this.maxShell = g.instanceCount; this.geo = g;
    const dens = { hedgehog: 78, owl: 95, bear: 95, mouse: 190, squirrel: 150 }[name] || 120;
    this.uni = { uB: { value: this.out }, uLo: { value: v3(...m.lo) }, uHi: { value: v3(...m.hi) }, uFurK: { value: 1 }, uSmile: { value: 0 }, uDens: { value: dens }, uLit: { value: 0 }, uGirl: { value: name === 'girl' ? 1 : 0 }, uTone: { value: v3(1, 1, 1) }, uMouth: { value: new THREE.Vector4(...(m.smile ? [m.smile[2], m.smile[0], 9, .06] : [0, 0, 0, 0])) } };
    const mat = material({ vs: VS, fs: FS, uniforms: this.uni }); if (fur) mat.alphaToCoverage = true; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.view = view; view.scene.add(this.mesh); if (fur) { const sg = this.sgeo = new THREE.InstancedBufferGeometry(); sg.index = g.index; for (const k in m.geo.attributes) sg.setAttribute(k, m.geo.attributes[k]); sg.setAttribute('shell', new THREE.InstancedBufferAttribute(new Float32Array([.3]), 1)); sg.instanceCount = 1; this.shm = new THREE.Mesh(sg, mat); this.shm.frustumCulled = false; view.caster(this.shm); this.shm.layers.set(1); view.scene.add(this.shm); } else view.caster(this.mesh); this.blink = 1 + Math.random() * 3; this.t = Math.random() * 10; this.t0 = 0; this.mesh.userData = {};
  }
  bone(n) { const i = this.bones.findIndex(b => b.n === n); return this.L[i]; }
  reset() { for (const l of this.L) { l.r.set(0, 0, 0); l.p.set(0, 0, 0); l.s.set(1, 1, 1); } }
  /** 骨 → 頂点の行列。at を軸に回す */
  solve() {
    const T = new THREE.Matrix4(), R = new THREE.Matrix4(), q = new THREE.Quaternion(); this.root.compose(this.pos, q.setFromEuler(new THREE.Euler(this.lean, this.yaw, 0, 'YXZ')), v3(this.scale, this.scale, this.scale));
    this.bones.forEach((b, i) => { const l = this.L[i], a = b.at; T.makeTranslation(a[0] + l.p.x, a[1] + l.p.y, a[2] + l.p.z); R.compose(v3(0, 0, 0), q.setFromEuler(l.r), l.s); const M = this.W[i]; M.copy(b.p < 0 ? this.root : this.W[b.p]).multiply(T).multiply(R); T.makeTranslation(-a[0], -a[1], -a[2]); M.multiply(T); this.out[i].copy(M); });
  }
  point(n, x, y, z) { const i = this.bones.findIndex(b => b.n === n); return v3(x, y, z).applyMatrix4(this.W[i]); }
  dispose() { this.view.scene.remove(this.mesh); this.view.uncast(this.mesh); if (this.shm) { this.view.scene.remove(this.shm); this.view.uncast(this.shm); this.sgeo.dispose(); } this.geo.dispose(); this.mesh.material.userData.depth.dispose(); this.mesh.material.dispose(); }
}
