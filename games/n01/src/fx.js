// 粒と光の帯
import * as THREE from 'three';
import { TAU } from './util.js';
const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation };

// 種類 0:けむり 1:きらめき 2:花びら 3:輪 4:羽根 5:花火の玉（明るい空でも色が見える）
export class FX {
  constructor(scene) {
    const N = this.N = 1500; this.i = 0; const F = k => new Float32Array(N * k); this.p = F(3); this.v = F(3); this.c = F(4); this.s = F(3); this.life = F(1); this.max = F(1).fill(1); this.sz = F(1); this.g = F(1); this.drag = F(1); this.a0 = F(1);
    const g = this.geo = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['aC', this.c, 4], ['aS', this.s, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage)); this.u = { uPx: { value: 1 } };
    const m = new THREE.ShaderMaterial({ ...blend, uniforms: this.u, vertexShader: 'attribute vec4 aC; attribute vec3 aS; uniform float uPx; varying vec4 vC; varying vec2 vS; void main(){ vec4 mv=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aC.a<=0.?0.:clamp(uPx*aS.x/-mv.z,0.,uPx*.4); vC=aC; vS=aS.yz; }',
      fragmentShader: `varying vec4 vC; varying vec2 vS;
void main(){ vec2 p=gl_PointCoord*2.-1.; float c=cos(vS.y),s=sin(vS.y); p=mat2(c,-s,s,c)*p; float r=length(p),k=vS.x;
 if(k<.5){ float a=smoothstep(1.,0.,r); a*=a*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*a,a); }
 else if(k<1.5){ float q=max(0.,1.-r); float st=.35*q*q+.05*max(0.,1.-abs(p.x))*max(0.,1.-abs(p.y))/(.05+min(abs(p.x),abs(p.y))*9.)*q; gl_FragColor=vec4(vC.rgb*st*vC.a*2.6,0.); }
 else if(k>4.5){ float a=smoothstep(1.,.5,r)*.9, g=exp(-r*r*5.); gl_FragColor=vec4((vC.rgb*(.75+g*.5)+vec3(1.)*g*g*.55)*a,a*.85)*vC.a; }
 else if(k<2.5){ p.x*=1.+.8*abs(sin(vS.y*2.3)); float d=length(p*vec2(1.5,1.))-.8+smoothstep(.22,0.,abs(p.x))*smoothstep(-.35,-.85,p.y)*.5; float a=smoothstep(.06,-.06,d)*vC.a; if(a<.01) discard; gl_FragColor=vec4(vC.rgb*(.86+.2*p.y)*a,a); }
 else if(k<3.5){ float a=smoothstep(.2,0.,abs(r-.78))*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*a,a*.25); }
 else { vec2 q=p; q.x+=q.y*q.y*.25; float w=.26*sqrt(max(0.,1.-q.y*q.y))*(1.-.2*q.y); float a=smoothstep(.05,-.03,abs(q.x)-w)*vC.a; if(a<.01) discard; float l=smoothstep(.04,.0,abs(q.x)); gl_FragColor=vec4(vC.rgb*(1.-.18*l-.1*step(.5,fract((q.y+abs(q.x))*7.)))*a,a); } }` });
    this.points = new THREE.Points(g, m); this.points.frustumCulled = false; this.points.renderOrder = 8; scene.add(this.points);
  }
  add(x, y, z, vx, vy, vz, size, life, col, a, kind, grav = 0, drag = 1) { const i = this.i = (this.i + 1) % this.N; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([col[0], col[1], col[2], a], i * 4); this.s[i * 3 + 1] = kind; this.s[i * 3 + 2] = kind === 3 ? 0 : Math.random() * TAU; this.sz[i] = size; this.life[i] = this.max[i] = life; this.g[i] = grav; this.drag[i] = drag; this.a0[i] = a; }
  puff(p, n, sp, size, col = [.98, .98, 1], a = .5) { for (let i = 0; i < n; i++) { const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k = sp * (.4 + Math.random()); this.add(p.x, p.y, p.z, Math.cos(t) * s * k, u * k, Math.sin(t) * s * k * .5, size * (.6 + Math.random() * .8), .8 + Math.random() * .8, col, a, 0, .1, 2.2); } }
  spark(p, n, sp, size, col = [1.6, 1.3, .7], life = 1) { for (let i = 0; i < n; i++) { const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k = sp * (.35 + Math.random()); this.add(p.x, p.y, p.z, Math.cos(t) * s * k, u * k, Math.sin(t) * s * k, size * (.5 + Math.random() * .8), life * (.6 + Math.random() * .8), col, 1, 1, -.7, 1.5); } }
  ring(p, size, col, life = .7) { this.add(p.x, p.y, p.z, 0, 0, 0, size, life, col, .85, 3, 0, 1); }
  drift(p, n, sp, size, cols, kind = 2, life = 3) { for (let i = 0; i < n; i++) { const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k = sp * (.3 + Math.random()); this.add(p.x, p.y, p.z, Math.cos(t) * s * k, u * k + .3, Math.sin(t) * s * k, size * (.6 + Math.random() * .7), life * (.6 + Math.random() * .8), cols[Math.random() * cols.length | 0], 1, kind, -.75, 1.3); } }
  shift(d) { for (let i = 0; i < this.N; i++) { this.p[i * 3] += d.x; this.p[i * 3 + 1] += d.y; this.p[i * 3 + 2] += d.z; } }
  update(dt, w = [0, 0, 0]) {
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) { this.c[i * 4 + 3] = 0; continue; } this.life[i] -= dt; const t = Math.max(0, this.life[i] / this.max[i]), k = Math.exp(-this.drag[i] * dt), o = i * 3, kind = this.s[o + 1], wf = kind === 2 || kind === 4 ? 1 : kind === 0 ? .35 : 0;
      this.v[o] = this.v[o] * k + w[0] * wf * dt; this.v[o + 1] = this.v[o + 1] * k + this.g[i] * dt; this.v[o + 2] = this.v[o + 2] * k + w[2] * wf * dt; for (let q = 0; q < 3; q++) this.p[o + q] += this.v[o + q] * dt;
      this.c[i * 4 + 3] = this.a0[i] * (kind === 0 ? t * Math.min(1, (1 - t) * 9) : kind === 3 ? t * t : Math.min(1, t * 2.4) * (kind === 1 ? .7 + .3 * Math.sin(this.life[i] * 21 + i) : 1)); this.s[o] = this.sz[i] * (kind === 0 ? 1.7 - t * .9 : kind === 1 || kind === 5 ? .4 + .6 * t : kind === 3 ? 1 - t * t * .85 : Math.min(1, (1 - t) * 9)); if (kind !== 3) this.s[o + 2] += dt * (kind === 2 ? 2.2 : kind === 4 ? 1.1 : .25) * (i & 1 ? 1 : -1);
    }
    for (const n of ['position', 'aC', 'aS']) this.geo.attributes[n].needsUpdate = true;
  }
}

// 通ったあとに残る光の帯（風の線・翼の線・大きな輪）
export class Trails {
  constructor(scene, n = 44, len = 40) {
    this.n = n; this.L = len; const v = n * len * 2; this.pos = new Float32Array(v * 3); this.tan = new Float32Array(v * 4); this.col = new Float32Array(v * 4); const idx = []; for (let i = 0; i < n; i++) for (let j = 0; j < len - 1; j++) { const a = (i * len + j) * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const g = this.geo = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.pos, 3], ['aT', this.tan, 4], ['aC', this.col, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ ...blend, side: THREE.DoubleSide, vertexShader: 'attribute vec4 aT,aC; varying vec4 vC; varying float vS; void main(){ vec4 mv=viewMatrix*vec4(position,1.); vec3 t=mat3(viewMatrix)*aT.xyz; vec3 s=cross(t,normalize(mv.xyz)); s/=max(length(s),.001); mv.xyz+=s*aT.w; vC=aC; vS=sign(aT.w); gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec4 vC; varying float vS; void main(){ float a=1.-vS*vS; a*=a*vC.a; if(a<.002) discard; gl_FragColor=vec4(vC.rgb*a,a*.82); }' });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh); this.T = Array.from({ length: n }, () => ({ on: false, p: Array.from({ length: len }, () => new THREE.Vector3()), k: 0, w: .1, a: 0, c: [1, 1, 1], every: .03, acc: 0, fade: 1 })); this.D = new THREE.Vector3();
  }
  get(o) { const t = this.T.find(t => !t.on && t.k === 0); if (!t) return null; Object.assign(t, { w: .1, a: 0, aTo: 1, c: [1, 1, 1], every: .03, acc: 0, fade: 2.5 }, o); t.on = true; t.k = 0; return t; }
  // 先端を動かす。一定時間ごとに節を増やす。
  push(t, x, y, z, dt) { if (!t) return; t.acc += dt; const p = t.p; if (t.k === 0) { p[0].set(x, y, z); p[1].set(x, y, z); t.k = 2; } if (t.acc >= t.every) { t.acc = 0; const l = p.pop(); p.unshift(l); t.k = Math.min(this.L, t.k + 1); } p[0].set(x, y, z); }
  end(t) { if (t) { t.on = false; t.aTo = 0; } }
  shift(d) { for (const t of this.T) if (t.k) for (const p of t.p) p.add(d); }
  update(dt) {
    let any = false; this.T.forEach((t, i) => {
      if (!t.k) { if (t.z) return; t.z = true; for (let j = 0; j < this.L * 2; j++) this.col[(i * this.L * 2 + j) * 4 + 3] = 0; return; } t.z = false; any = true; t.a += ((t.on ? t.aTo : 0) - t.a) * (1 - Math.exp(-dt * t.fade)); if (!t.on && t.a < .01) { t.k = 0; return; }
      const D = this.D; for (let j = 0; j < this.L; j++) { const q = Math.min(j, t.k - 1), P = t.p[q], A = t.p[Math.max(0, q - 1)], B = t.p[Math.min(t.k - 1, q + 1)]; D.subVectors(A, B); const u = j / (this.L - 1), al = j < t.k ? t.a * Math.pow(1 - u, 1.3) * Math.min(1, j * .5) : 0; for (const s of [0, 1]) { const o = (i * this.L + j) * 2 + s; this.pos[o * 3] = P.x; this.pos[o * 3 + 1] = P.y; this.pos[o * 3 + 2] = P.z; this.tan[o * 4] = D.x; this.tan[o * 4 + 1] = D.y; this.tan[o * 4 + 2] = D.z; this.tan[o * 4 + 3] = (s ? 1 : -1) * t.w * (.35 + .65 * (1 - u)); this.col[o * 4] = t.c[0]; this.col[o * 4 + 1] = t.c[1]; this.col[o * 4 + 2] = t.c[2]; this.col[o * 4 + 3] = al; } }
    });
    this.mesh.visible = any; for (const n of ['position', 'aT', 'aC']) this.geo.attributes[n].needsUpdate = true;
  }
}
