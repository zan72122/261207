// 着水点の波：池ごとの波動方程式。R=高さ G=速さ B=新しい泡 A=残り泡。1枚のテクスチャに4つの池を並べる
import * as THREE from 'three';
import { G } from '../gl/shared.js';
import { Pass, rt } from '../gl/pipeline.js';
const S = 512; export const TILES = [[2, 2, 252, 70], [264, 2, 200, 200], [2, 80, 256, 208], [264, 208, 160, 160]]; // px
export class Waves {
  constructor(L) {
    this.a = rt(S, S); this.b = rt(S, S); const P = L.pools; this.pools = [P.moat, P.spring, P.deep, P.altar]; this.flow = [0, 1, 2, 3].map(() => [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()]);
    this.pools.forEach((p, i) => { const c = p.c ?? [(p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2], hx = p.shape === 'rect' ? (p.x1 - p.x0) / 2 : p.r, hz = p.shape === 'rect' ? (p.z1 - p.z0) / 2 : p.r; p.cx = c[0]; p.cz = c[1]; p.hx = hx; p.hz = hz; p.tile = TILES[i]; const t = TILES[i]; G.uPoolRect.value[i].set(c[0], c[1], hx, hz); G.uPoolTile.value[i].set(t[0] / S, t[1] / S, t[2] / S, t[3] / S); G.uPoolLv.value[i].set(p.start, 0, p.start, p.shape === 'rect' ? 0 : 1); });
    this.step = new Pass(`uniform sampler2D t;uniform vec4 uTile;uniform vec2 uHalf;uniform vec3 uShape;uniform float dt,c2,uDamp;uniform vec4 uF[3];
      vec2 toW(vec2 px){return ((px-uTile.xy)/uTile.zw*2.-1.)*uHalf;}
      float in_(vec2 w){if(uShape.x<.5)return 1.;float r=length(w);return step(r,uShape.y)*step(uShape.z,r);}
      vec4 at(vec2 px,vec4 me){vec2 q=clamp(px,uTile.xy+.5,uTile.xy+uTile.zw-.5);if(in_(toW(q))<.5||q!=px)return vec4(me.r,0.,me.b,me.a);return texture2D(t,q/512.);}
      void main(){vec2 px=gl_FragCoord.xy;vec2 w=toW(px);if(in_(w)<.5){gl_FragColor=vec4(0.);return;}vec4 m=texture2D(t,px/512.);vec4 l=at(px-vec2(1,0),m),r=at(px+vec2(1,0),m),d=at(px-vec2(0,1),m),u=at(px+vec2(0,1),m);
       vec2 dx=uHalf*2./uTile.zw;float lap=(l.r+r.r-2.*m.r)/(dx.x*dx.x)+(u.r+d.r-2.*m.r)/(dx.y*dx.y);
       float v=(m.g+dt*c2*lap)*exp(-uDamp*dt);v+=dt*.55*(l.g+r.g+u.g+d.g-4.*m.g);float h=(m.r+v*dt)*exp(-.10*dt);
       vec2 vel=-vec2(r.r-l.r,u.r-d.r)*1.2;for(int i=0;i<3;i++){vec2 q=w-uF[i].xy;float k=dot(q,q);vel+=q*uF[i].z/(k+.35);}
       vec2 bp=px-vel*dt/dx;vec4 f=at(bp,m);float A=mix(f.b,(l.b+r.b+u.b+d.b)*.25,.05),B=mix(f.a,(l.a+r.a+u.a+d.a)*.25,.02);
       float br=max(abs(v)-.55,0.)*.8;A=(A+br*dt)*exp(-dt*1.05);B=(B+A*dt*.85)*exp(-dt*.30);gl_FragColor=vec4(clamp(h,-.6,.6),clamp(v,-6.,6.),min(A,1.6),min(B,1.3));}`,
      { t: { value: null }, uTile: { value: new THREE.Vector4() }, uHalf: { value: new THREE.Vector2() }, uShape: { value: new THREE.Vector3() }, dt: { value: 1 / 120 }, c2: { value: 1 }, uDamp: { value: .5 }, uF: { value: [] } });
    // 粒の着水：点を足しこむ（数値側が決めた量と位置）
    this.N = 160; const g = new THREE.BufferGeometry(); this.dp = new Float32Array(this.N * 3); this.dq = new Float32Array(this.N * 4); g.setAttribute('position', new THREE.BufferAttribute(this.dp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('q', new THREE.BufferAttribute(this.dq, 4).setUsage(THREE.DynamicDrawUsage)); this.dg = g; this.n = 0;
    this.dm = new THREE.ShaderMaterial({ vertexShader: `attribute vec4 q;varying vec4 vq;void main(){vq=q;gl_Position=vec4(position.xy,0.,1.);gl_PointSize=q.x*2.+2.;}`, fragmentShader: `precision highp float;varying vec4 vq;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float k=exp(-r*3.2);float k2=exp(-r*10.);gl_FragColor=vec4(0.,(k2*3.1-k)*vq.y,k*vq.z,k*vq.w);}`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
    this.ds = new THREE.Scene(); const pts = new THREE.Points(g, this.dm); pts.frustumCulled = false; this.ds.add(pts); this.cam = new THREE.Camera(); this.active = [true, false, false, false]; this.clear = true; G.tWave.value = this.a.texture; this.acc = 0;
  }
  // 池 i の世界座標 (x,z) に衝撃。r[m] 半径、v 速さ（下向き負）、f 泡
  drop(i, x, z, r, v, f = 0, f2 = 0) {
    if (this.n >= this.N) return; const p = this.pools[i], t = p.tile, px = t[0] + ((x - p.cx) / p.hx * .5 + .5) * t[2], pz = t[1] + ((z - p.cz) / p.hz * .5 + .5) * t[3], m = r / (p.hx * 2) * t[2]; if (px < t[0] + 1 || pz < t[1] + 1 || px > t[0] + t[2] - 1 || pz > t[1] + t[3] - 1) return;
    const k = this.n++; this.dp[k * 3] = px / S * 2 - 1; this.dp[k * 3 + 1] = pz / S * 2 - 1; this.dq.set([m, v, f, f2], k * 4);
  }
  update(r, dt, levels) {
    if (this.clear) { r.setClearColor(0, 0); for (const q of [this.a, this.b]) { r.setRenderTarget(q); r.clear(); } this.clear = false; }
    const T0 = performance.now(); const st = this.step.u;
    if (this.n) { this.dg.setDrawRange(0, this.n); this.dg.attributes.position.needsUpdate = this.dg.attributes.q.needsUpdate = true; r.setRenderTarget(this.a); r.render(this.ds, this.cam); this.n = 0; }
    this.acc = Math.min(this.acc + dt, 1 / 24); const h = 1 / 90; let k = 0;
    while (this.acc >= h && k < 3) { this.acc -= h; k++; st.t.value = this.a.texture; st.dt.value = h; this.b.scissorTest = false;
      for (let i = 0; i < 4; i++) { if (!this.active[i]) continue; const p = this.pools[i], t = p.tile, dep = Math.max(levels[i] - p.bottom, .05); st.uTile.value.set(...t); st.uHalf.value.set(p.hx, p.hz); st.uShape.value.set(p.shape === 'rect' ? 0 : 1, p.r ?? 0, p.r0 ?? 0); st.c2.value = Math.min(9.8 * dep * .55, 7.2); st.uDamp.value = .55; st.uF.value = this.flow[i]; this.b.viewport.set(...t); this.b.scissor.set(...t); this.b.scissorTest = true; this.step.render(r, this.b); }
      this.b.viewport.set(0, 0, S, S); this.b.scissorTest = false; [this.a, this.b] = [this.b, this.a]; }
    G.tWave.value = this.a.texture; this.ms = performance.now() - T0;
  }
}
