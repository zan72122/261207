// 粒：雪けむり・きらめき・こぼれる雪のかたまり
import * as THREE from 'three';
import { TAU } from './util.js';

export class FX {
  constructor(scene, ground, ballMat) {
    const N = this.N = 1000; this.i = 0; this.ground = ground;
    this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.s = new Float32Array(N * 3); // 大きさ・種類・回転
    this.life = new Float32Array(N); this.max = new Float32Array(N).fill(1); this.sz = new Float32Array(N); this.g = new Float32Array(N); this.drag = new Float32Array(N);
    const g = this.geo = new THREE.BufferGeometry(), dyn = (n, a, k) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); };
    dyn('position', this.p, 3); dyn('aC', this.c, 4); dyn('aS', this.s, 3);
    this.u = { uPx: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } };
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: 'attribute vec4 aC; attribute vec3 aS; uniform float uPx; varying vec4 vC; varying vec2 vS; void main(){ vec4 mv=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aC.a<=0.?0.:clamp(uPx*aS.x/-mv.z,0.,uPx*.25); vC=aC; vS=aS.yz; }',
      fragmentShader: `varying vec4 vC; varying vec2 vS; uniform vec3 uTint;
void main(){ vec2 p=gl_PointCoord*2.-1.; float c=cos(vS.y),s=sin(vS.y); p=mat2(c,-s,s,c)*p; float r=length(p);
 if(vS.x<.5){ float a=smoothstep(1.,0.,r); a*=a*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*uTint*a,a); }
 else if(vS.x<1.5){ float st=max(0.,1.-r)*.35*max(0.,1.-r)+.05*max(0.,1.-abs(p.x))*max(0.,1.-abs(p.y))/(.05+min(abs(p.x),abs(p.y))*9.)*max(0.,1.-r); gl_FragColor=vec4(vC.rgb*st*vC.a*2.6,0.); }
 else { float a=atan(p.y,p.x); float k=abs(cos(a*3.)); float arm=smoothstep(.13,.02,r*sqrt(1.-k*k)*1.0)*step(r,.95); float br=0.; for(int i=0;i<2;i++){ float q=.45+.28*float(i); br=max(br,smoothstep(.07,.02,abs(r*k-q-r*sqrt(1.-k*k)*.6))*step(r*sqrt(1.-k*k),.22)); } float al=max(arm,br)*vC.a; if(al<.01) discard; gl_FragColor=vec4(vC.rgb*al,al*.25); } }` });
    this.points = new THREE.Points(g, m); this.points.frustumCulled = false; this.points.renderOrder = 6; scene.add(this.points);
    // 雪のかたまり
    const LN = this.LN = 130, lg = new THREE.IcosahedronGeometry(1, 2), pa = lg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), k = 1 + .13 * Math.sin(x * 5 + y * 3) + .1 * Math.sin(z * 6 - y * 4); pa.setXYZ(i, x * k, y * k, z * k); } lg.computeVertexNormals();
    this.lumps = new THREE.InstancedMesh(lg, ballMat, LN); this.lumps.castShadow = true; this.lumps.receiveShadow = true; this.lumps.frustumCulled = false; this.L = Array.from({ length: LN }, () => ({ r: 0, t: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); this.li = 0; scene.add(this.lumps);
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion();
  }
  add(x, y, z, vx, vy, vz, size, life, r, g, b, a, kind, grav = 0, drag = 1) {
    const i = this.i = (this.i + 1) % this.N; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([r, g, b, a], i * 4); this.s[i * 3 + 1] = kind; this.s[i * 3 + 2] = Math.random() * TAU; this.sz[i] = size; this.life[i] = this.max[i] = life; this.g[i] = grav; this.drag[i] = drag; this.a0 = this.a0 || new Float32Array(this.N); this.a0[i] = a;
  }
  puff(x, y, z, vx, vy, vz, size = .7, life = .9, a = .5) { this.add(x, y, z, vx, vy, vz, size, life, .93, .96, 1, a, 0, -.7, 2.4); }
  burst(x, y, z, n, sp, size = .8) { for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random(), k = .5 + Math.random() * .7; this.puff(x, y, z, Math.cos(a) * sp * k, Math.random() * sp * .5, Math.sin(a) * sp * k, size * (.6 + Math.random() * .7), .7 + Math.random() * .6); } }
  spark(x, y, z, c = [1.6, 1.25, .6], sp = 1.4, size = .5, life = 1) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k = sp * (.4 + Math.random() * .8); this.add(x, y, z, Math.cos(a) * s * k, u * k + sp * .35, Math.sin(a) * s * k, size * (.5 + Math.random() * .8), life * (.6 + Math.random() * .7), c[0], c[1], c[2], 1, 1, -.9, 1.6); }
  sparks(x, y, z, n, c, sp, size, life) { for (let i = 0; i < n; i++) this.spark(x, y, z, c, sp, size, life); }
  crystal(x, y, z, vx, vy, vz, size, life, c = [1.1, 1.3, 1.6]) { this.add(x, y, z, vx, vy, vz, size, life, c[0], c[1], c[2], .95, 2, -.45, .9); }
  lump(x, y, z, vx, vy, vz, r) { const l = this.L[this.li = (this.li + 1) % this.LN]; l.p.set(x, y, z); l.v.set(vx, vy, vz); l.r = r; l.t = 1; }
  update(dt) {
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) { this.c[i * 4 + 3] = 0; continue; }
      this.life[i] -= dt; const t = Math.max(0, this.life[i] / this.max[i]), k = Math.exp(-this.drag[i] * dt), o = i * 3, kind = this.s[o + 1];
      this.v[o] *= k; this.v[o + 1] = this.v[o + 1] * k + this.g[i] * dt; this.v[o + 2] *= k;
      this.p[o] += this.v[o] * dt; this.p[o + 1] += this.v[o + 1] * dt; this.p[o + 2] += this.v[o + 2] * dt;
      this.c[i * 4 + 3] = this.a0[i] * (kind === 0 ? t * Math.min(1, (1 - t) * 9) : Math.min(1, t * 2.2) * (kind === 1 ? .7 + .3 * Math.sin(this.life[i] * 21 + i) : 1));
      this.s[o] = this.sz[i] * (kind === 0 ? 1.7 - t * .9 : kind === 1 ? .4 + .6 * t : Math.min(1, (1 - t) * 7)); this.s[o + 2] += dt * (kind === 2 ? .7 : .25) * (i & 1 ? 1 : -1);
    }
    for (const n of ['position', 'aC', 'aS']) this.geo.attributes[n].needsUpdate = true;
    this.L.forEach((l, i) => {
      if (l.t > 0) {
        const g = this.ground(l.p.x, l.p.z) + l.r * .5;
        if (l.p.y > g || l.v.y > 0) { l.v.y -= 8.5 * dt; l.p.addScaledVector(l.v, dt); if (l.p.y <= g) { l.p.y = g; if (l.v.y < -2.2 && l.r > .05) this.puff(l.p.x, g, l.p.z, 0, .3, 0, l.r * 5, .6, .35); l.v.multiplyScalar(0); } }
        else l.t -= dt * .8;
      }
      const s = l.r * Math.min(1, Math.max(0, l.t) * 2.5); this.lumps.setMatrixAt(i, this.M.compose(l.p, this.Q.setFromAxisAngle(l.v.lengthSq() ? new THREE.Vector3(1, .3, .2).normalize() : new THREE.Vector3(0, 1, 0), l.p.y * 3 + i), new THREE.Vector3(s, s, s)));
    });
    this.lumps.instanceMatrix.needsUpdate = true;
  }
}
