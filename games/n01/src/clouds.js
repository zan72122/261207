// 雲。体積から6方向の光の届き方を計算して板に焼き込んだ絵（assets/clouds.js）を、
// 太陽の向きで混ぜて描く。朝から夕日まで光が変わっても立体に見える。
import * as THREE from 'three';
import { clouds } from './store.js';
import { CloudBaker, COLS, ROWS, HX, HY, SHAPES } from './cloudbake.js';
export const CLOUD = { small: 0, wide: 1, tall: 2, long: 3, heap: 4, puff: 5, whale: 6, rabbit: 7, heart: 8, duck: 9, elephant: 10, dino: 11, fish: 12, star: 13, bear: 14, butterfly: 15 };

// 絵の読み込み。横向きの光・縦と奥行きの光・こさ、の3枚を2枚の絵にまとめ直す。
export class CloudAtlas {
  constructor(renderer) { this.r = renderer; this.n = SHAPES.length; this.rect = Array.from({ length: this.n }, () => new THREE.Vector4(-1, -1, 1, 1)); }
  async load(step) {
    const d = clouds(); if (d) {
      const im = await Promise.all(d.img.map(s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }))).catch(() => null);
      if (im) { this.combine(im); d.rect.forEach((r, i) => this.rect[i].set(...r)); d.img = null; await step(); return; }
    }
    const b = new CloudBaker(this.r); for (let i = 0; i < this.n; i++) { b.bake(i); await step(1 / this.n); } this.rt = b.rt;
  }
  combine(im) {
    const T = im.map(i => { const t = new THREE.Texture(i); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }), W = im[0].width, H = im[0].height;
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { C: { value: null }, M: { value: T[2] } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D C,M; void main(){ float a=smoothstep(.012,1.,texture2D(M,u).r); gl_FragColor=vec4(texture2D(C,u).rgb*a,a); }' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q);
    this.rt = [0, 1].map(i => { const t = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }); t.texture.anisotropy = 2; m.uniforms.C.value = T[i]; this.r.setRenderTarget(t); this.r.render(s, c); return t; }); this.r.setRenderTarget(null); T.forEach(t => t.dispose()); m.dispose();
  }
}

// 雲の群れ。1つの描画でまとめて描く。奥から順に並べておく（カメラはいつも奥を向く）。
export class CloudLayer {
  constructor(atlas, shared, max, order) {
    this.max = max; this.n = 0; const g = this.geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.setIndex(q.index); g.setAttribute('position', q.attributes.position);
    this.P = new Float32Array(max * 4); this.S = new Float32Array(max * 4); this.T = new Float32Array(max * 3).fill(1); this.aT = new THREE.InstancedBufferAttribute(this.T, 3); g.setAttribute('aT', this.aT.setUsage(THREE.DynamicDrawUsage)); this.aP = new THREE.InstancedBufferAttribute(this.P, 4); this.aS = new THREE.InstancedBufferAttribute(this.S, 4);
    this.aP.setUsage(THREE.DynamicDrawUsage); this.aS.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.aP); g.setAttribute('aS', this.aS); g.instanceCount = 0;
    this.u = { ...shared, tA: { value: atlas.rt[0].texture }, tB: { value: atlas.rt[1].texture }, uAll: { value: 1 }, uRect: { value: atlas.rect }, uNear: { value: new THREE.Vector2(3, 11) } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute vec4 aP,aS; attribute vec3 aT; varying vec3 vT; varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform vec3 uSunDir; uniform vec2 uNear;
uniform vec4 uRect[${SHAPES.length}];
void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float f=sign(aS.z), k=floor(abs(aS.z)-.5+.001); vec4 R=uRect[int(k)]; vec2 h=position.xy*.5+.5; vec2 q=vec2(f>0.?mix(R.x,R.z,h.x):mix(R.z,R.x,h.x),mix(R.y,R.w,h.y));
 mv.xy+=vec2(q.x*f,q.y)*aS.xy; gl_Position=projectionMatrix*mv; vU=(vec2(mod(k,${COLS}.),floor(k/${COLS}.))+clamp(q*.5+.5,.004,.996))/vec2(${COLS}.,${ROWS}.);
 vT=aT; vD=-mv.z; vA=aP.w*smoothstep(uNear.x,uNear.y,vD); vF=aS.w; vec3 l=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); vL=vec3(l.x*f,l.yz); vR=normalize(mv.xyz); }`,
      fragmentShader: `varying vec3 vT; varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform sampler2D tA,tB; uniform vec3 uSunCol,uCloudHi,uCloudLo,uFog,uGlow,uSunDir; uniform float uHaze,uAll;
void main(){ vec4 a=texture2D(tA,vU); if(a.a*vA*uAll<.004) discard; vec4 b=texture2D(tB,vU); vec3 A=a.rgb/a.a,B=b.rgb/max(b.a,.001);
 vec3 L=normalize(vL),w=L*L; A=A*(.55+.45*A); B=B*(.55+.45*B); float li=w.x*(L.x>0.?A.r:A.g)+w.y*(L.y>0.?A.b:B.r)+w.z*(L.z>0.?B.g:B.b);
 float to=max(dot(vR,normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.); float back=B.b*max(-L.z,0.);
 vec3 c=uSunCol*(li*.98+.07)+mix(uCloudLo,uCloudHi,clamp(A.b*.62+B.g*.3,0.,1.));
 c+=uSunCol*back*(pow(to,6.)*.55+pow(to,40.)*1.4)*(1.25-a.a*.55);
 c*=vT; float f=1.-exp(-vD*uHaze*vF); c=mix(c,uFog+uGlow*pow(to,7.)*.5,f);
 float al=vA*uAll; gl_FragColor=vec4(c*a.a,a.a)*al; }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.items = [];
  }
  // x,y,z 位置 / w 横幅の半分 / kind 形 / flip 左右反転 / haze かすみ方
  add(o) { const c = { a: 1, flip: 1, haze: 1, sx: 1, sy: 1, ...o }; this.items.push(c); return c; }
  sort() { this.items.sort((a, b) => a.z - b.z); return this; }
  flush() {
    let n = 0; const { P, S } = this;
    for (const c of this.items) { if (c.a <= .003 || n >= this.max) continue; const o = n++ * 4; P[o] = c.x; P[o + 1] = c.y; P[o + 2] = c.z; P[o + 3] = c.a; S[o] = c.w * c.sx; S[o + 1] = c.w * c.sy * HY / HX; S[o + 2] = c.flip * (c.kind + 1); S[o + 3] = c.haze; const t = c.tint, k = o / 4 * 3; this.T[k] = t ? t[0] : 1; this.T[k + 1] = t ? t[1] : 1; this.T[k + 2] = t ? t[2] : 1; }
    this.geo.instanceCount = n; this.aP.needsUpdate = this.aS.needsUpdate = this.aT.needsUpdate = true; this.mesh.visible = n > 0 && this.u.uAll.value > .003;
  }
}
