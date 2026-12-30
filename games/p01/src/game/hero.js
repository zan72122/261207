// ミナモ姫：骨と動き。歩行・手をのばす・まばたき・見つめるは式で、髪とドレスは小さなばねで揺れる
import * as THREE from 'three';
import { G, COMMON, PROBE_LIGHT, shared, defs } from '../gl/shared.js';
import { pearlMat } from '../gl/materials.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion; const HV = /* glsl */`
#include <skinning_pars_vertex>
attribute vec4 color;
#ifdef MORPH
attribute vec3 m0,m1,m2;uniform vec3 uM;
#endif
#ifdef HAIR
attribute vec4 aux;varying vec4 vT;
#endif
#ifdef EYES
attribute vec4 aux;varying float vS;
#endif
varying vec3 vW,vN,vC,vL;varying float vA;varying vec2 vUv;
void main(){ vec3 p=position,n=normal;
#ifdef MORPH
 p+=m0*uM.x+m1*uM.y+m2*uM.z;
#endif
 vL=p;vUv=uv;vC=color.rgb*color.rgb;vA=color.a;
 #include <skinbase_vertex>
 vec4 sv=bindMatrix*vec4(p,1.);vec4 s=boneMatX*sv*skinWeight.x+boneMatY*sv*skinWeight.y+boneMatZ*sv*skinWeight.z+boneMatW*sv*skinWeight.w;
 mat4 sm=boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w;
 vec4 w=modelMatrix*(bindMatrixInverse*s);mat3 m3=mat3(modelMatrix)*mat3(sm);vN=normalize(m3*n);
#ifdef HAIR
 vT=vec4(normalize(m3*aux.xyz),aux.w);
#endif
#ifdef EYES
 vS=aux.x;
#endif
 vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HF = /* glsl */`varying vec3 vW,vN,vC,vL;varying float vA;varying vec2 vUv;uniform vec2 uGaze;uniform float uCrown;
#ifdef HAIR
varying vec4 vT;
#endif
#ifdef EYES
varying float vS;
#endif
void main(){ vec3 n=normalize(vN),V=cameraPosition-vW;V=normalize(V);if(dot(n,V)<-.02)n=-n;float nv=sat(dot(n,V));Lit L=probeLit(vW);vec3 alb=vC;float rough=.5,under;vec3 wl=waterLight(vW,n,alb,rough,L.sun*uSunDir.y,under);float ca=mix(1.,seaCaustic(vW),.7);
 float sh=mix(.35,1.,heroShadow(vW+n*.012,n));vec3 amb=max(L.amb,vec3(.10,.20,.22))*mix(.62,1.18,n.y*.5+.5)+vec3(.05,.045,.04);vec3 sun=uSunCol*L.sun*ca*sh/3.14159;vec3 lamp=L.lamp*(.8+.3*nv);float nl=dot(n,uSunDir);vec3 R=reflect(-V,n);vec3 env=seaBase(R.y*.85+.1);vec3 c;
 vec3 rimc=mix(vec3(.55,.95,.98),vec3(1.,.95,.8),L.sun)*(.25+L.amb.g*.5+L.sun*.35);float rim=pow(1.-nv,3.)*sat(.55+.45*n.y);
#if defined(SKIN)
 vec3 d3=vec3(sat((nl+.45)/1.45),sat((nl+.22)/1.22),sat((nl+.14)/1.14));d3=d3*d3*(3.-2.*d3)*.35+d3*.65; c=alb*(amb*vec3(1.24,1.0,.90)+sun*d3*vec3(1.06,1.,.95)+lamp+wl*.6)+alb*vec3(.055,.018,.012)*(1.-nv)*(amb+sun);c+=env*(.018+.20*pow(1.-nv,5.))*1.1;c+=uSunCol*L.sun*sh*ggx(n,V,uSunDir,.42)*.016;c+=rimc*rim*.13;
#elif defined(HAIR)
 float st=noise(vec2(vUv.x*34.+vT.w*50.,vUv.y*.9+vT.w*9.))*.6+noise(vec2(vUv.x*90.+vT.w*80.,vUv.y*1.7))*.4;vec3 T=normalize(vT.xyz+n*(st-.5)*.42);alb*=.74+.52*st;alb=mix(alb,alb*vec3(1.08,.90,.72),(1.-nv)*.35);
 float th=dot(T,uSunDir);float dif=sqrt(max(1.-th*th,0.))*sat(nl*.6+.55);vec3 H=normalize(uSunDir+V);float a=dot(normalize(T+n*.10),H),b=dot(normalize(T-n*.16),H);float s1=pow(max(1.-a*a,0.),46.),s2=pow(max(1.-b*b,0.),16.);
 vec3 Hy=normalize(vec3(0.,1.,0.)+V*.8);float ay=dot(normalize(T+n*.12),Hy);float s3=pow(max(1.-ay*ay,0.),26.);c=alb*(amb+sun*dif+lamp+wl*.5);c+=(sun*(s1*.34+s2*alb*.85)+amb*s3*(alb*.9+.10)*.75+lamp*s3*alb*.5)*(.55+.6*st)*sat(nl*.5+.8);c+=rimc*rim*alb*.75;
#elif defined(EYES)
 float gs=1.;vec2 q=vUv-uGaze*vec2(1.,1.);float r=length(q);float an=atan(q.y,q.x);float ir=.575,pu=.235;vec3 wh=vec3(.86,.90,.91)*(.80+.20*smoothstep(.95,.35,length(vUv)));wh=mix(wh,vec3(.80,.62,.58),smoothstep(.55,.95,abs(vUv.x))*.25);
 float fb=.55+.45*noise(vec2(an*6.,r*4.));vec3 iris=mix(vec3(.030,.23,.30),vec3(.16,.62,.60),smoothstep(.12,-.55,q.y/ir)*.85+.22*fb*smoothstep(pu,ir,r));iris=mix(iris,vec3(.95,.80,.45),.16*smoothstep(pu+.12,pu,r));iris*=mix(1.,.22,smoothstep(ir-.12,ir,r));
 float aa=fwidth(r)*1.2+.006;vec3 e=mix(iris,vec3(.012,.018,.035),smoothstep(pu+aa,pu-aa,r));e=mix(e,wh,smoothstep(ir-aa,ir+aa,r));float lid=smoothstep(.62,.18,vUv.y+.05*0.);e*=mix(.50,1.,lid);
 c=e*(amb*.95+sun*sat(nl*.5+.6)*.8+lamp)*1.12;vec2 h1=q-vec2(-.20,.235),h2=q-vec2(.20,-.20);c+=vec3(1.,.99,.95)*(smoothstep(.125,.085,length(h1*vec2(1.,.92)))*1.35+smoothstep(.062,.036,length(h2))*.7)*(.55+.45*sat(L.amb.g+L.sun));c+=env*(.03+.35*pow(1.-nv,4.));
#elif defined(DRESS)
 vec2 w=vUv*vec2(420.,160.);float wv=.5+.5*sin(w.x)*sin(w.y);float gold=step(vA,.35);float trans=.35*sat(-nl*.6+.2);float d=sat((nl+.28)/1.28)+trans;vec3 ir=.5+.5*cos(6.2831*(nv*1.35+vL.y*1.2+vec3(0.,.33,.62)));alb*=mix(vec3(1.),.88+.24*ir,.55*vA);c=alb*(amb*1.05+sun*d+lamp+wl*.7);
 float sheen=pow(1.-nv,2.6);c+=(alb*.45+.12)*(amb*.9+sun*.25)*sheen;c+=mix(vec3(1.),ir,.7)*env*.16*pow(1.-nv,2.)*(.6+.5*wv);float gl=pow(sat(noise(vL.xy*430.+vL.z*300.)-.72)*3.6,3.)*pow(sat(dot(n,normalize(V+uSunDir*.7))),6.);c+=vec3(1.,.96,.88)*gl*(.35+L.sun*.9)*vA;
 vec3 g=alb*(env*1.5+amb*.35)+uSunCol*L.sun*sh*ggx(n,V,uSunDir,.28)*alb*.35;c=mix(c,g+alb*lamp,gold*.75);c+=rimc*rim*.10;
#elif defined(JEWEL)
 float pearl=step(vA,.05),gold=step(.75,vA);vec3 ir=.5+.5*cos(6.2831*(nv*.9+vec3(.1,.40,.72)));vec3 pc=mix(alb,ir,.18)*(amb*1.05+sun*sat((nl+.3)/1.3)+lamp)+env*(.10+.7*pow(1.-nv,4.));vec3 h=normalize(V+vec3(-.2,.9,.4));pc+=vec3(1.,.97,.9)*pow(sat(dot(n,h)),70.)*.8;vec3 g=alb*(env*1.7+amb*.4+lamp+sun*.25)+uSunCol*L.sun*sh*ggx(n,V,uSunDir,.22)*alb*.6;vec3 s=alb*(amb+sun*sat((nl+.3)/1.3)+lamp)+ir*env*.35;c=mix(mix(s,g,gold),pc,pearl);
 c+=uCrown*pearl*vec3(1.,.90,.72)*.18*(.75+.25*sin(uTime*3.+vL.x*40.));
#else
 c=alb*(amb+sun*sat((nl+.3)/1.3)+lamp);c+=env*.04;
#endif
 gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.);}`;
const mat = (d, side = THREE.FrontSide, u = {}) => new THREE.ShaderMaterial({ uniforms: shared({ uGaze: { value: new THREE.Vector2() }, uCrown: { value: 0 }, uM: { value: new V3(0, 1, 0) }, ...u }), vertexShader: defs(d) + COMMON + HV, fragmentShader: defs({ ...d, USE_WATERLIGHT: true, USE_HEROSHADOW: true }) + COMMON + PROBE_LIGHT + HF, side });
const tq = new Q(), tq2 = new Q(), tv = new V3(), tv2 = new V3(), tv3 = new V3(), tm = new THREE.Matrix4(); const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Hero {
  constructor(C, CM, scene, casters) {
    this.root = new THREE.Group(); scene.add(this.root); const B = this.B = CM.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.userData.q = new V3(...b.q); return o; }); this.b = {}; CM.bones.forEach((b, i) => { this.b[b.n] = B[i]; const p = b.p; if (p < 0) { this.root.add(B[i]); B[i].position.copy(B[i].userData.q); } else { B[p].add(B[i]); B[i].position.copy(B[i].userData.q).sub(B[p].userData.q); } }); for (const o of B) o.userData.r = o.position.clone(); this.root.updateMatrixWorld(true); const sk = this.sk = new THREE.Skeleton(B);
    this.uM = { value: new V3(0, 1, 0) }; this.uGaze = { value: new THREE.Vector2() }; this.uCrown = { value: 0 }; const u = { uM: this.uM, uGaze: this.uGaze, uCrown: this.uCrown }; const M = { pr_head: mat({ SKIN: true, MORPH: true }, 0, u), pr_skin: mat({ SKIN: true }, 0), pr_hair: mat({ HAIR: true }, 2), pr_dress: mat({ DRESS: true }, 2), pr_jewel: mat({ JEWEL: true }, 2, u), pr_eyes: mat({ EYES: true }, 0, u), pr_lash: mat({ MORPH: true }, 2, u), pr_mouth: mat({}, 2) };
    const cast = this.castM = new THREE.ShaderMaterial({ vertexShader: `precision highp float;\n#include <skinning_pars_vertex>\nvarying float z;void main(){\n#include <skinbase_vertex>\nvec4 v=vec4(position,1.);vec4 s=boneMatX*v*skinWeight.x+boneMatY*v*skinWeight.y+boneMatZ*v*skinWeight.z+boneMatW*v*skinWeight.w;gl_Position=projectionMatrix*viewMatrix*modelMatrix*s;z=gl_Position.z/gl_Position.w*.5+.5;}`, fragmentShader: `precision highp float;varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}`, side: 2 });
    this.croot = new THREE.Group(); casters.add(this.croot); this.meshes = {}; for (const k in M) { const m = new THREE.SkinnedMesh(C[k].g, M[k]); if (!C[k].g.attributes.color) C[k].g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C[k].nv * 4).fill(255), 4, true)); m.bind(sk, new THREE.Matrix4()); m.bindMode = 'detached'; m.bindMatrixInverse.identity(); m.frustumCulled = false; scene.add(m); m.matrixAutoUpdate = false; m.matrix.identity(); this.meshes[k] = m; if (['pr_hair', 'pr_dress', 'pr_skin', 'pr_head'].includes(k)) { const s = new THREE.SkinnedMesh((C[k + '_lo'] ?? C[k]).g, cast); s.bind(sk, new THREE.Matrix4()); s.bindMode = 'detached'; s.bindMatrixInverse.identity(); s.frustumCulled = false; s.matrixAutoUpdate = false; casters.add(s); } }
    this.x = 0; this.y = 0; this.z = 0; this.yaw = Math.PI; this.speed = 0; this.ph = 0; this.w = 0; this.act = null; this.t = 0; this.blink = 2; this.look = null; this.lx = 0; this.ly = 0; this.smile = .55; this.smileT = .55; this.mouth = 0; this.hop = 0; this.arm = { L: { w: 0, t: new V3() }, R: { w: 0, t: new V3() } }; this.spin = 0; this.happy = 0;
    // 首かざり：集めた真珠が、まん中から左右へ1つずつ並ぶ
    const Sd = CM.strand, od = Sd.map((p, i) => i).sort((a, b) => Math.abs(b - 11.6) - Math.abs(a - 11.6)) /* 首に近い両はしから順に、まん中でつながるまで */; this.sp = od.map(i => new V3(...Sd[i]).sub(this.b.chest.userData.q)); this.sk_ = Sd.map(() => 0); const sg = new THREE.SphereGeometry(1, 12, 9); sg.setAttribute('glow', new THREE.InstancedBufferAttribute(new Float32Array(24), 1)); this.strand = new THREE.InstancedMesh(sg, pearlMat({ hue: .1 }), 24); this.strand.frustumCulled = false; this.strand.count = 0; this.b.chest.add(this.strand); this.pearls = 0;
    // ばね：各節の先の位置を追う
    this.ch = []; const chain = (names, o) => { const J = names.map((n, i) => { const b = this.b[n], c = this.b[names[i + 1]]; const d = c ? c.userData.r.clone() : b.userData.r.clone().normalize().multiplyScalar(o.tip); return { b, d, l: d.length(), dn: d.clone().normalize(), p: new V3(), v: new V3(), ...o, i }; }); this.ch.push(J); };
    for (let c = 0; c < 12; c++) chain([0, 1, 2, 3].map(j => `sk${c}_${j}`), { tip: .10, st: 62, dr: 6.5, g: .8, lim: [.34, .30, .34, .42], w: .012 }); for (let i = 0; i < 3; i++) chain([0, 1, 2, 3, 4].map(j => `hr${i}_${j}`), { tip: .10, st: 26, dr: 4.0, g: 1.2, lim: [.12, .30, .42, .55, .6], w: .02, back: true }); for (let i = 0; i < 2; i++) chain([0, 1, 2].map(j => `bw${i}_${j}`), { tip: .12, st: 24, dr: 3.6, g: 1.0, lim: [.4, .6, .7], w: .03 }); this.reset = true; this.legs = {};
  }
  place(x, y, z, yaw) { this.x = x; this.y = y; this.z = z; if (yaw !== undefined) this.yaw = yaw; this.reset = true; }
  play(n, d, o = {}) { this.act = { n, d, t: 0, ...o }; }
  rot(b, x, y, z) { this.b[b].quaternion.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); }
  ik(s, target, w) { // 肩→ひじ→手くび
    if (w < .002) return; const a = this.b['arm' + s], f = this.b['fore' + s], h = this.b['hand' + s], p = a.parent; tm.copy(p.matrixWorld).invert(); const T = tv.copy(target).applyMatrix4(tm).sub(a.position), l1 = f.userData.r.length(), l2 = h.userData.r.length() + .035; let d = Math.min(Math.max(T.length(), Math.abs(l1 - l2) + .02), (l1 + l2) * .995); const dir = T.normalize(); const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)); const sd = s === 'L' ? 1 : -1; const pole = tv2.set(.55 * sd, -.8, -.45); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); const E = tv3.copy(dir).multiplyScalar(l1 * ca).addScaledVector(pole, l1 * sa); const r0 = f.userData.r.clone().normalize(); const q1 = new Q().setFromUnitVectors(r0, E.clone().normalize()); const W = dir.clone().multiplyScalar(d).sub(E).normalize().applyQuaternion(q1.clone().invert()); const q2 = new Q().setFromUnitVectors(h.userData.r.clone().normalize(), W); a.quaternion.slerp(q1, w); f.quaternion.slerp(q2, w); h.quaternion.slerp(tq.setFromEuler(new THREE.Euler(-.5, 0, 0)), w * .8);
  }
  update(dt, t) {
    this.t = t; const b = this.b, A = this.act; if (A) { A.t += dt; if (A.t >= A.d) this.act = null; } const mv = Math.min(1, this.speed / 1.4); this.w = damp(this.w, mv, 9, dt); const w = this.w, run = sm(2.2, 3.2, this.speed); this.ph += dt * this.speed * Math.PI / (.50 + .16 * run); const s = Math.sin(this.ph), c = Math.cos(this.ph), br = Math.sin(t * 1.9), id = 1 - w; let bob = (Math.abs(c) * .030 - .012) * w * (1 + run * .7), lean = .05 * w + .07 * run, tw = 0, jump = 0, sway = id * .012 * Math.sin(t * .9), hx = 0, hy = 0, hz = 0, crouch = 0;
    const arms = { L: [-s * (.42 + .25 * run) * w - .02, 0, .06 * w + .05 * id + .02 * br * id], R: [s * (.42 + .25 * run) * w - .02, 0, -.06 * w - .05 * id - .02 * br * id] }, fo = { L: -.28 * w - .22 - .35 * run, R: -.28 * w - .22 - .35 * run }; let gl = 0, gr = 0; this.smileT = .50 + this.happy * .5; this.happy = Math.max(0, this.happy - dt * .35); let open = this.happy > .3 ? .55 : 0;
    if (A) { const u = A.t / A.d, e = sm(0, .22, u) * sm(1, .80, u); if (A.n === 'turn') { // 輪の棒を両手でにぎり、まわる棒についていく。下まで来たら、次の棒へ持ちかえる
        const R = .262, c0 = A.p, ax = [Math.cos(this.yaw), -Math.sin(this.yaw)], fw = [Math.sin(this.yaw), Math.cos(this.yaw)], P = Math.PI / 3, vr = A.spin?.() ?? 0; for (const [k, a0] of [['L', -1.22], ['R', Math.PI + .06]]) { let a = ((-vr - a0) % P + P) % P, f = 1 - a / P, up = 0; if (f > .74) { const q = (f - .74) / .26, g = q * q * (3 - 2 * q); a += (P - a) * g; up = Math.sin(q * Math.PI) * .055; } a += a0; const z = -.022 - up; this.arm[k].t.set(c0[0] + ax[0] * Math.cos(a) * R + fw[0] * z, c0[1] + Math.sin(a) * R, c0[2] + ax[1] * Math.cos(a) * R + fw[1] * z); } gl = gr = e; lean += .16 * e; tw = Math.sin(vr * 6) * .07 * e; hx = -.05 * e; }
      if (A.n === 'touch') { gr = e; this.arm.R.t.set(...A.p); lean += .13 * e; hx = .05 * e; }
      if (A.n === 'offer') { gl = gr = e; const f = [Math.sin(this.yaw), Math.cos(this.yaw)], r = [Math.cos(this.yaw), -Math.sin(this.yaw)]; for (const [k, o] of [['L', .13], ['R', -.13]]) this.arm[k].t.set(this.x + f[0] * .34 + r[0] * o, this.y + .82 + .12 * u, this.z + f[1] * .34 + r[1] * o); hx = -.10 * e; }
      if (A.n === 'raise') { const k = sm(.02, .20, u) * sm(1, .86, u); gl = gr = k; const f = [Math.sin(this.yaw), Math.cos(this.yaw)], r = [Math.cos(this.yaw), -Math.sin(this.yaw)]; for (const [q, o] of [['L', .205], ['R', -.205]]) this.arm[q].t.set(this.x + f[0] * .05 + r[0] * o, this.y + 1.36, this.z + f[1] * .05 + r[1] * o); hx = -.16 * k; this.happy = Math.max(this.happy, .9 * k); open = .6 * k; }
      if (A.n === 'cheer') { const k = e; arms.L = [-.25 * k, 0, 2.05 * k + arms.L[2] * (1 - k)]; arms.R = [-.25 * k, 0, -2.05 * k + arms.R[2] * (1 - k)]; fo.L = fo.R = -.45 * k; jump = Math.abs(Math.sin(A.t * 5.6)) * .13 * k; hx = -.16 * k; this.happy = Math.max(this.happy, .9 * k); open = .9 * k; }
      if (A.n === 'spin') { this.spin = sm(.05, .95, u) * Math.PI * 4; arms.L = [0, 0, .95 * e + .05]; arms.R = [0, 0, -.95 * e - .05]; fo.L = fo.R = -.15; hx = -.12 * e; this.happy = Math.max(this.happy, e); open = .6 * e; jump = .02 * e; } else this.spin = 0;
      if (A.n === 'wave') { arms.R = [-.35 * e, 0, -2.3 * e - .05]; fo.R = -.5 * e; b.foreR.userData.wz = Math.sin(A.t * 9) * .45 * e; this.happy = Math.max(this.happy, .7 * e); hz = .08 * e; open = .4 * e; }
      if (A.n === 'pick') { crouch = Math.sin(Math.min(1, u) * Math.PI) * .16; lean += crouch * 2.1; gr = sm(.05, .4, u) * sm(1, .7, u); this.arm.R.t.set(...A.p); hx = -.2 * crouch; }
      if (A.n === 'hop') { jump = Math.sin(Math.min(1, u) * Math.PI) * .32; arms.L[2] += .7 * e; arms.R[2] -= .7 * e; this.happy = Math.max(this.happy, .5 * e); }
      if (A.n === 'wow') { arms.L = [-1.25 * e, 0, .35 * e]; arms.R = [-1.25 * e, 0, -.35 * e]; fo.L = fo.R = -1.65 * e; hx = -.16 * e; this.happy = Math.max(this.happy, .8 * e); open = e; } } else this.spin = 0;
    { const S = this.strand; S.count = this.pearls; S.visible = this.pearls > 0; let ch = false; for (let i = 0; i < 24; i++) { const g = i < this.pearls ? 1 : 0; if (this.sk_[i] !== g) { this.sk_[i] = g ? Math.min(1, this.sk_[i] + dt * 2.2) : 0; ch = true; } if (g) { const k = this.sk_[i], e = k < 1 ? 1 + 1.6 * Math.sin(k * Math.PI) * (1 - k) : 1; tm.makeScale(.0072 * e * k ** .3, .0072 * e * k ** .3, .0072 * e * k ** .3).setPosition(this.sp[i]); S.setMatrixAt(i, tm); } } if (ch) S.instanceMatrix.needsUpdate = true; }
    this.root.position.set(this.x, this.y + jump, this.z); this.root.rotation.set(0, this.yaw + this.spin, 0); const H = b.hips; H.position.set(sway * 2 + s * .010 * w, H.userData.r.y + bob - crouch + br * .0015, 0); H.position.z = H.userData.r.z; H.quaternion.setFromEuler(new THREE.Euler(lean * .35, s * .10 * w, c * .035 * w + sway, 'YXZ')); this.rot('spine', lean * .4 + .01 * br, tw * .5 - s * .06 * w, -c * .02 * w - sway); this.rot('chest', lean * .35 + .014 * br, tw * .6 - s * .10 * w, -c * .025 * w - sway * .5);
    for (const [k, o] of [['L', 1], ['R', -1]]) { const a = arms[k]; this.rot('arm' + k, a[0], a[1], a[2]); this.rot('fore' + k, fo[k], 0, k === 'R' ? (b.foreR.userData.wz ?? 0) : 0); this.rot('hand' + k, .06, 0, 0); const q = o * s, u = Math.max(0, -o * c); this.rot('leg' + k, (-q * (.50 + .2 * run) - .10 * u) * w - crouch * 2.4, 0, 0); this.rot('shin' + k, (u * .85 + .10) * w + crouch * 4.4, 0, 0); this.rot('foot' + k, (.22 * q) * w - crouch * 1.6, 0, 0); } b.foreR.userData.wz = 0;
    // 見る向き
    let ty = Math.sin(t * .37) * .12 * id, tp = .02; if (this.look) { const dx = this.look[0] - this.x, dz = this.look[2] - this.z, dy = this.look[1] - (this.y + 1.0); let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 2.2) { ty = Math.max(-1.0, Math.min(1.0, a)); tp = -Math.max(-.5, Math.min(.75, Math.atan2(dy, Math.hypot(dx, dz)))); } } this.lx = damp(this.lx, ty, 5, dt); this.ly = damp(this.ly, tp, 5, dt); this.rot('neck', this.ly * .35 + hx * .4 - lean * .5, this.lx * .35, hz * .4); this.rot('head', this.ly * .55 + hx * .6 - lean * .5, this.lx * .50 + s * .03 * w, hz * .6 + .03 * Math.sin(t * .53) * id); this.uGaze.value.set(Math.sin(this.lx * .30 + Math.sin(t * .37) * .03), -Math.sin(this.ly * .28) + .015);
    this.root.updateMatrixWorld(true); this.ik('L', this.arm.L.t, gl); this.ik('R', this.arm.R.t, gr); for (const k of ['L', 'R']) b['slv' + k].quaternion.identity().slerp(b['arm' + k].quaternion, .56); /* 袖は腕の半分だけ回る */ b.clavL.updateMatrixWorld(true); b.clavR.updateMatrixWorld(true);
    this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.4; const bl = this.blink < .16 ? Math.sin(this.blink / .16 * Math.PI) : 0; this.smile = damp(this.smile, this.smileT, 6, dt); this.mouth = damp(this.mouth, open, 9, dt); this.uM.value.set(Math.min(1, Math.max(bl, this.happy > .85 ? .0 : 0) + this.smile * .06), 1 - this.mouth, this.smile); this.springs(Math.min(dt, .04), t);
  }
  springs(dt, t) {
    const back = this.b.chest.matrixWorld, fx = Math.sin(this.yaw + this.spin), fz = Math.cos(this.yaw + this.spin); const pw = new V3(), pq = new Q(), sc = new V3(), dir = new V3(), rd = new V3(), n = dt > .017 ? 2 : 1, h = dt / n; if (this.reset || (this.lp && Math.hypot(this.x - this.lp[0], this.z - this.lp[2], this.y - this.lp[1]) > .9)) { this.reset = false; for (const J of this.ch) for (const j of J) { j.b.quaternion.identity(); j.b.updateMatrixWorld(true); j.p.copy(j.d).applyMatrix4(j.b.matrixWorld); j.v.set(0, 0, 0); } } this.lp = [this.x, this.y, this.z];
    for (let k = 0; k < n; k++) for (const J of this.ch) for (const j of J) { const par = j.b.parent.matrixWorld; par.decompose(pw, pq, sc); pw.copy(j.b.position).applyMatrix4(par); rd.copy(j.dn).applyQuaternion(pq); const wx = Math.sin(t * 1.3 + j.i * .7 + pw.x) * j.w, wz = Math.cos(t * 1.1 + j.i * .5 + pw.z) * j.w; dir.copy(rd).multiplyScalar(j.l).add(pw); j.v.x += ((dir.x - j.p.x) * j.st + wx * 9) * h; j.v.y += ((dir.y - j.p.y) * j.st - j.g * .35) * h; j.v.z += ((dir.z - j.p.z) * j.st + wz * 9) * h; j.v.multiplyScalar(Math.exp(-j.dr * h)); const sp = j.v.length(); if (sp > 6) j.v.multiplyScalar(6 / sp); j.p.addScaledVector(j.v, h);
      if (j.back) { tv.setFromMatrixPosition(back); const d = (j.p.x - tv.x) * fx + (j.p.z - tv.z) * fz; if (d > -.065) { j.p.x -= fx * (d + .065); j.p.z -= fz * (d + .065); } }
      dir.copy(j.p).sub(pw).normalize(); const an = Math.acos(Math.min(1, Math.max(-1, dir.dot(rd)))), lm = j.lim[j.i]; if (an > lm) { tq.setFromUnitVectors(rd, dir); tq2.identity().slerp(tq, lm / an); dir.copy(rd).applyQuaternion(tq2); } const np = tv2.copy(dir).multiplyScalar(j.l).add(pw); j.v.addScaledVector(tv3.copy(np).sub(j.p), .35 / h * .25); j.p.copy(np); dir.applyQuaternion(tq.copy(pq).invert()); j.b.quaternion.setFromUnitVectors(j.dn, dir); j.b.updateMatrix(); j.b.matrixWorld.multiplyMatrices(par, j.b.matrix); }
  }
  // かんむりをのせる場所（頭の骨に合わせて動く）
  crownAt(o, s) { tm.makeRotationFromEuler(new THREE.Euler(-.12, 0, 0)).scale(tv.set(s, s, s)).setPosition(0, .186, -.006); o.matrixAutoUpdate = false; o.matrix.multiplyMatrices(this.b.head.matrixWorld, tm); o.matrixWorldNeedsUpdate = true; }
  handPos(k = 'R', o = new V3()) { return o.setFromMatrixPosition(this.b['hand' + k].matrixWorld); }
  headPos(o = new V3()) { return o.set(0, .09, 0).applyMatrix4(this.b.head.matrixWorld); }
}
