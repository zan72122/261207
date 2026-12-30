// 描画の流れ：光の網 → 波 → 姫の影 → 不透明 → 空中の水 → 水面と透明物 → 光のにじみ → 仕上げ
import * as THREE from 'three';
import { G, CFG, COMMON } from './shared.js';
import { View } from './view.js';
const FS = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
export class Pass { // 画面いっぱいの三角形1枚
  constructor(frag, uniforms, o = {}) { this.m = new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: 'precision highp float;varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false, ...o }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); this.s = new THREE.Scene(); this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.s.add(this.mesh); this.c = Pass.cam ??= new THREE.Camera(); }
  render(r, target) { r.setRenderTarget(target); r.render(this.s, this.c); }
  get u() { return this.m.uniforms; }
}
export class Pipeline {
  constructor(canvas, opt = {}) {
    this.opt = { msaa: 4, scale: 1, ...opt }; CFG.a2c = this.opt.msaa > 0;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false, preserveDrawingBuffer: !!opt.keep });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false; r.setPixelRatio(1);
    this.opaque = new THREE.Scene(); this.trans = new THREE.Scene(); this.falls = new THREE.Scene(); this.casters = new THREE.Scene(); for (const s of [this.opaque, this.trans, this.falls, this.casters]) s.matrixWorldAutoUpdate = true;
    this.cam = new THREE.PerspectiveCamera(42, 1.33, .12, 420);
    // 光の網（コースティクス）：つながる模様を毎フレーム1枚
    this.rtCaus = rt(256, 256, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); G.tCaus.value = this.rtCaus.texture;
    this.pCaus = new Pass(`uniform float uTime; void main(){vec2 p=mod(vUv*6.2831853,6.2831853)-250.;vec2 i=p;float c=1.;float t0=uTime*.55+23.;for(int n=0;n<5;n++){float t=t0*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c/=5.;c=1.17-pow(c,1.4);c=pow(abs(c),8.);gl_FragColor=vec4(min(c,1.6),0.,0.,1.);}`, { uTime: G.uTime });
    // 姫の影：太陽から見た小さな深度の絵
    this.rtSh = rt(768, 768, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); G.tShadow.value = this.rtSh.texture; this.shCam = new THREE.OrthographicCamera(-2.6, 2.6, 2.6, -2.6, .1, 14);
    this.copy = new Pass(`uniform sampler2D tC,tD;void main(){gl_FragColor=texture2D(tC,vUv);gl_FragDepth=texture2D(tD,vUv).r;}`, { tC: { value: null }, tD: { value: null } }, { depthWrite: true, depthTest: true, depthFunc: THREE.AlwaysDepth });
    this.uScene = { tScene: { value: null }, tDepth: { value: null }, tFalls: { value: null }, uRes: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2(.12, 420) }, uInvPV: { value: new THREE.Matrix4() } };
    this.down = new Pass(`uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*e).rgb;}c/=8.;if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);c=min(c,vec3(9.));}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, e: { value: new THREE.Vector2() }, k: { value: 0 } });
    this.up = new Pass(`uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*e*.5).rgb*2.;c+=texture2D(t,vUv+vec2(i==0?-1.:i==1?1.:0.,i==2?-1.:i==3?1.:0.)*e).rgb;}gl_FragColor=vec4(c/12.*k,1.);}`, { t: { value: null }, e: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.fin = new Pass(COMMON + `uniform sampler2D tC,tB;uniform vec2 e;uniform float uFade,uExp;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      float lu(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}
      void main(){ vec3 c=texture2D(tC,vUv).rgb; 
       float a=lu(texture2D(tC,vUv+vec2(-1,-1)*e).rgb),b=lu(texture2D(tC,vUv+vec2(1,-1)*e).rgb),d=lu(texture2D(tC,vUv+vec2(-1,1)*e).rgb),f=lu(texture2D(tC,vUv+vec2(1,1)*e).rgb),m=lu(c);
       vec2 g=vec2(-((a+b)-(d+f)),((a+d)-(b+f)));float mn=min(m,min(min(a,b),min(d,f))),mx=max(m,max(max(a,b),max(d,f)));
       if(mx-mn>max(.035,mx*.13)){float r=1./(min(abs(g.x),abs(g.y))+max((a+b+d+f)*.03,.008));g=clamp(g*r,-6.,6.)*e;vec3 p=.5*(texture2D(tC,vUv+g*(-.1667)).rgb+texture2D(tC,vUv+g*.1667).rgb);vec3 q=p*.5+.25*(texture2D(tC,vUv-g*.5).rgb+texture2D(tC,vUv+g*.5).rgb);float l=lu(q);c=(l<mn||l>mx)?p:q;}
       c+=texture2D(tB,vUv).rgb*.30; vec2 q=vUv-.5; c*=1.-dot(q,q)*.38; c*=uExp;
       c=aces(c*1.05); float L=dot(c,vec3(.25,.65,.10)); c=max(mix(vec3(L),c,uGrade.x),0.); c=mix(c,c*c*(3.-2.*c),uGrade.y); c=mix(vec3(.012,.020,.045),vec3(1.,.992,.975),c);
       c*=uFade; c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.; gl_FragColor=vec4(c,1.);}`, { ...G, tC: { value: null }, tB: { value: null }, e: { value: new THREE.Vector2() }, uFade: { value: 1 }, uExp: { value: 1.06 } });
    this.pre = []; this.mid = []; this.stats = {}; this.view = new View(); this.force = null;
  }
  resize(w, h, dpr) {
    this.css = [w, h]; this.dpr = dpr; const r = this.r; r.setSize(w, h, false); r.domElement.width = Math.round(w * Math.min(dpr, this.opt.maxOut ?? 2)); r.domElement.height = Math.round(h * Math.min(dpr, this.opt.maxOut ?? 2)); this.setScale(this.opt.scale);
  }
  setScale(s) { // 内部の描画解像度（CSS px に対する倍率）
    this.opt.scale = s; const W = Math.max(16, Math.round(this.css[0] * s)), H = Math.max(16, Math.round(this.css[1] * s)); this.W = W; this.H = H; for (const k of ['rtA', 'rtC', 'rtF', ...(this.bl ?? []).map((_, i) => i)]) (typeof k === 'number' ? this.bl[k] : this[k])?.dispose();
    const dA = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); dA.format = THREE.DepthFormat; this.rtA = rt(W, H, { depthBuffer: true, depthTexture: dA, samples: this.opt.msaa }); this.rtC = rt(W, H, { depthBuffer: true }); this.rtF = rt(W >> 1, H >> 1); this.bl = []; let bw = W >> 1, bh = H >> 1; for (let i = 0; i < 6 && bh > 8; i++) { this.bl.push(rt(bw, bh)); bw >>= 1; bh >>= 1; }
    const u = this.uScene; u.tScene.value = this.rtA.texture; u.tDepth.value = dA; u.tFalls.value = this.rtF.texture; u.uRes.value.set(W, H); this.cam.aspect = W / H; G.uAspect.value = W / H; this.cam.updateProjectionMatrix(); this.r.domElement.width = Math.round(this.css[0] * Math.min(this.dpr, 2)); this.r.domElement.height = Math.round(this.css[1] * Math.min(this.dpr, 2));
  }
  // 始まる前に全部の部品を小さく1度ずつ描き、シェーダーと形を GPU に載せておく（遊んでいる途中で止まらないように）
  warm() {
    const S = [], s = this.opt.scale; for (const c of [this.opaque, this.trans, this.falls, this.casters]) c.traverse(o => { S.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    this.setScale(.12); for (const f of [0, 1]) { this.force = f; for (const [o] of S) o.visible = true; this.render(); } this.force = null; for (const [o, v, c] of S) { o.visible = v; o.frustumCulled = c; if (o.userData.cells) o.userData.key = ''; } this.setScale(s);
  }
  render() {
    const r = this.r, gl = r.getContext(), cam = this.cam; r.info.reset(); cam.updateMatrixWorld(); this.view.update(this.opaque, cam, G.uFocus.value, this.force, this.occl?.on); this.uScene.uInvPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    this.pCaus.render(r, this.rtCaus); for (const f of this.pre) f(r);
    // 影
    const h = G.uHero.value, s = G.uSunDir.value, c = this.shCam; c.position.set(h.x + s.x * 7, h.y + .8 + s.y * 7, h.z + s.z * 7); c.lookAt(h.x, h.y + .8, h.z); c.updateMatrixWorld(); c.updateProjectionMatrix(); G.uShadowM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); r.setRenderTarget(this.rtSh); r.setClearColor(0xffffff, 1); r.clear(); r.render(this.casters, c);
    r.setRenderTarget(this.rtA); r.setClearColor(0x06222e, 1); r.clear(); r.render(this.opaque, cam); this.stats.callsA = r.info.render.calls;
    r.setRenderTarget(this.rtF); r.setClearColor(0, 0); r.clear(); if (this.falls.children.some(o => o.visible)) r.render(this.falls, cam); for (const f of this.mid) f(r);
    this.copy.u.tC.value = this.rtA.texture; this.copy.u.tD.value = this.rtA.depthTexture; r.setRenderTarget(this.rtC); r.clear(); this.copy.render(r, this.rtC); r.render(this.trans, cam);
    // にじみ
    const D = this.down, U = this.up, B = this.bl; let src = this.rtC; for (let i = 0; i < B.length; i++) { D.u.t.value = src.texture; D.u.e.value.set(1 / src.width, 1 / src.height); D.u.k.value = i === 0 ? 1 : 0; D.render(r, B[i]); src = B[i]; }
    for (let i = B.length - 1; i > 0; i--) { U.u.t.value = B[i].texture; U.u.e.value.set(1 / B[i].width, 1 / B[i].height); U.u.k.value = .85; U.render(r, B[i - 1]); }
    const F = this.fin; F.u.tC.value = this.rtC.texture; F.u.tB.value = B[0].texture; F.u.e.value.set(1 / this.W, 1 / this.H); r.setRenderTarget(null); r.setViewport(0, 0, r.domElement.width, r.domElement.height); F.render(r, null); this.stats.calls = r.info.render.calls; this.stats.tris = r.info.render.triangles;
  }
}
