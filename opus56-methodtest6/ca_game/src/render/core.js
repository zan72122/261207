// 描画の土台：共有の光の計算、影、にじみ、色の仕上げ
import * as THREE from 'three';

// OKLCH → 線形 RGB
export function lch(L, C, H) {
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return new THREE.Vector3(Math.max(0, 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), Math.max(0, -.0041960863 * l - .7034186147 * m + 1.707614701 * s));
}
export const lchs = (L, C, H, k) => lch(L, C, H).multiplyScalar(k);
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); black.needsUpdate = true;
const white = new THREE.DataTexture(new Uint8Array([255, 255, 0, 0]), 1, 1); white.needsUpdate = true;

/** すべての材質が共有する値 */
export const U = {
  uTime: { value: 0 }, uSunDir: { value: v3(.5, .7, .3) }, uSunCol: { value: v3(1, 1, 1) }, uSky: { value: v3(.2, .3, .4) }, uGround: { value: v3(.1, .1, .08) },
  uFogLow: { value: v3(.2, .3, .3) }, uFogHigh: { value: v3(.2, .3, .3) }, uFogSun: { value: v3(.2, .1, 0) }, uFogD: { value: .04 },
  uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowPx: { value: 1 / 2048 },
  uGlow: { value: black }, uStat: { value: white }, uGrid: { value: new THREE.Vector4(0, 0, 1, 1) }, uGlowPx: { value: new THREE.Vector2(.01, .01) }, uGlowCol: { value: v3(1, .7, .3) },
  uLamp: { value: new THREE.Vector4(0, 1, 0, 4) }, uLampCol: { value: v3(1, .6, .3) }, uPlayer: { value: new THREE.Vector4(0, 0, 0, 0) }, uFade: { value: new THREE.Vector4(0, 0, 0, 0) },
  uDapple: { value: 1 }, uLeaf: { value: null }, uWind: { value: 1 }, uNoise: { value: null }, uCamR: { value: v3(1, 0, 0) },
};

export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform float uTime; uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogLow, uFogHigh, uFogSun, uLampCol, uGlowCol, uCamR; uniform float uFogD, uDapple, uShadowPx, uWind;
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform sampler2D uGlow, uStat, uNoise; uniform vec4 uGrid, uLamp, uPlayer, uFade; uniform vec2 uGlowPx;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 gridUV(vec3 P){ return (P.xz-uGrid.xy)*uGrid.zw; }
// カメラと主人公を結ぶ線から c までの距離で、0（見せる）〜1（消す）
float segFade(vec2 c,float r){ if(uFade.z<0.) return 0.; vec2 a=uFade.xy, b=uPlayer.xz, d=b-a; float l=length(d)+1e-3; d/=l; float t=dot(c-a,d); if(t>l+r*.4) return 0.; t=clamp(t,-.5,l); return smoothstep(r+.55,r+.15,length(c-a-d*t)); }
`;

const FRAG = /* glsl */`
struct Surf { vec3 alb; vec3 n; float rough; float ao; float trans; float fuzz; float spec; vec3 emi; float a; };
float shadowAt(vec3 P, vec3 N){
  vec4 q=uShadowM*vec4(P+N*.035,1.); vec3 c=q.xyz*.5+.5; if(c.x<.01||c.y<.01||c.x>.99||c.y>.99||c.z>1.) return 1.;
  float r=uShadowPx*1.4; float s=texture(uShadow,vec3(c.xy+vec2(-r,-r*.4),c.z))+texture(uShadow,vec3(c.xy+vec2(r*.4,-r),c.z))+texture(uShadow,vec3(c.xy+vec2(r,r*.4),c.z))+texture(uShadow,vec3(c.xy+vec2(-r*.4,r),c.z)); s*.25;
  vec2 e=abs(c.xy-.5)*2.; return mix(s*.25,1.,smoothstep(.8,.98,max(e.x,e.y))); }
float dapple(vec3 P){ // 枝葉のすき間から落ちる光のむら
  vec2 p=P.xz+uSunDir.xz/max(.2,uSunDir.y)*(7.5-P.y); p+=vec2(sin(uTime*.35+p.y*.4),cos(uTime*.29+p.x*.35))*.07;
  float a=texture2D(uNoise,p*.045).r, b=texture2D(uNoise,p*.17+.3).g; float k=a*.62+b*.38; return mix(1.,smoothstep(.44,.62,k)*1.5+.06,uDapple); }
vec3 fogged(vec3 col, vec3 P){
  vec3 d=P-cameraPosition; float l=length(d); d/=l; float f=1.-exp(-pow(l*uFogD,1.5)); float low=exp(-max(P.y-.1,0.)*.55);
  f=clamp(f+low*(1.-exp(-l*uFogD*.55))*.35,0.,1.); float s=pow(max(dot(d,uSunDir),0.),5.);
  vec3 g=texture2D(uGlow,gridUV(P)).rgb; vec3 fc=mix(uFogLow,uFogHigh,smoothstep(0.,7.,P.y))+uFogSun*s;
  return mix(col,fc,f)+g*low*(.05+.35*f); }
vec3 shade(Surf s, vec3 P){
  vec3 V=normalize(cameraPosition-P), N=s.n; vec2 uv=gridUV(P); vec4 st=texture2D(uStat,uv); float hi=smoothstep(1.2,3.6,P.y); float ao=s.ao*mix(st.r,1.,hi);
  float nl=dot(N,uSunDir); float sh=1.; 
  #ifndef NO_SHADOW
  sh=shadowAt(P,N);
  #endif
  float sun=sh*dapple(P)*mix(st.g,1.,hi*.6);
  float dif=max(0.,(nl+.25)/1.25); dif*=dif*.5+.5; float back=pow(max(dot(-V,uSunDir),0.),3.);
  vec3 L=uSunCol*sun*(dif+s.trans*(max(0.,-nl)*.45+back*.5));
  vec3 amb=mix(uGround,uSky,N.y*.5+.5)*ao; amb+=uFogHigh*.25*ao*(1.-abs(N.y));
  // 光の地図：キノコや苔の光が、壁にさえぎられながら広がったもの
  vec3 g=texture2D(uGlow,uv).rgb; vec3 lw=vec3(.33); vec2 e=uGlowPx*1.5; float gx=dot(texture2D(uGlow,uv+vec2(e.x,0.)).rgb-texture2D(uGlow,uv-vec2(e.x,0.)).rgb,lw), gz=dot(texture2D(uGlow,uv+vec2(0.,e.y)).rgb-texture2D(uGlow,uv-vec2(0.,e.y)).rgb,lw);
  float gm=dot(g,lw); vec3 gd=normalize(vec3(gx,.12+gm*.35-P.y*.05,gz)+1e-4); float gw=exp(-max(P.y-.25,0.)*.75); L+=g*gw*(.42+.75*max(0.,dot(N,gd)*.75+.25))*mix(1.,ao,.6);
  // ランタン
  vec3 ld=uLamp.xyz-P; float ll=length(ld); ld/=ll; float at=pow(max(0.,1.-pow(ll/uLamp.w,2.)),2.)/(1.+ll*ll*.55); float ln=max(0.,(dot(N,ld)+.35)/1.35); L+=uLampCol*at*(ln+s.trans*.35)*mix(1.,ao,.5);
  vec3 col=s.alb*(L+amb);
  float sm=1.-s.rough, pw=exp2(1.5+sm*8.); vec3 H=normalize(V+uSunDir); float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.); 
  col+=s.spec*mix(.03,1.,smoothstep(.1,.7,sm))*(uSunCol*sun*pow(max(dot(N,H),0.),pw)*(pw+8.)*.035*max(nl,0.)*4.+uLampCol*at*pow(max(dot(N,normalize(V+ld)),0.),pw)*(pw+8.)*.03);
  vec3 R=reflect(-V,N); vec3 env=mix(uFogLow*.6,uSky+uFogHigh*.8,smoothstep(-.2,.6,R.y))*ao+g*gw*.5; col+=env*s.spec*mix(fr,.0,s.rough*.75)*1.4;
  float rim=pow(1.-max(dot(N,V),0.),3.); col+=s.fuzz*rim*(amb*.9+uSunCol*sun*(.16+back*.3)+g*gw*.45+uLampCol*at*.4)*(s.alb*1.6+.05);
  return col+s.emi; }
`;

/** プレイヤーの手前をふさぐ物を、点描で透かす */
const FADE = /* glsl */`
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void fadeNear(float k){ float r=max(vFd,smoothstep(1.3,.6,vZ)*step(0.,uFade.z)); if(r>ign(gl_FragCoord.xy)*.94+.03) discard; }
`;

const VMAIN = /* glsl */`
void main(){ vec3 P=vec3(0.), N=vec3(0.,1.,0.); vFd=0.; vert(P,N); vP=P; vN=N; vec4 v=viewMatrix*vec4(P,1.); vZ=-v.z; gl_Position=projectionMatrix*v; }`;

export const lib = { mats: [] };
/**
 * 材質を作る。vs は void vert(inout vec3 P, inout vec3 N)（世界座標を返す）、fs は void frag(inout Surf s)。
 * alpha: 切り抜き。fade: 手前で透かす強さ。shadow: 影用の材質も作る。
 */
export function material({ vs, fs, decl = '', vdecl = '', uniforms = {}, side = THREE.FrontSide, alpha = false, fade = 0, defines = {}, unlit = false, transparent = false, blending = THREE.NormalBlending, depthWrite = true, shadow = true, fog = true, polygonOffset = false }) {
  const all = { ...U, ...uniforms };
  const vert = COMMON + 'varying vec3 vP,vN; varying float vZ,vFd;\n' + decl + vdecl + vs + VMAIN;
  const frag = COMMON + 'varying vec3 vP,vN; varying float vZ,vFd;\n' + decl + FRAG + FADE + fs + /* glsl */`
  void main(){ Surf s; s.alb=vec3(.5); s.n=normalize(vN)*(gl_FrontFacing?1.:FLIP); s.rough=.9; s.ao=1.; s.trans=0.; s.fuzz=0.; s.spec=1.; s.emi=vec3(0.); s.a=1.;
  ${fade ? `fadeNear(${fade.toFixed(2)});` : ''}
  frag(s);
  ${alpha ? 'float aa=clamp((s.a-.5)/max(fwidth(s.a),.0001)+.5,0.,1.); if(aa<.02) discard;' : 'float aa=s.a;'}
  vec3 c=${unlit ? 's.emi' : 'shade(s,vP)'}; ${fog ? 'c=fogged(c,vP);' : ''} gl_FragColor=vec4(clamp(c,0.,14.),aa); }`;
  const m = new THREE.ShaderMaterial({ uniforms: all, vertexShader: vert, fragmentShader: frag, side, transparent, blending, depthWrite, defines: { FADEK: '1.', FLIP: side === THREE.DoubleSide ? '-1.' : '1.', ...defines }, polygonOffset, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  if (alpha) m.alphaToCoverage = true;
  if (shadow) {
    const dv = COMMON + 'varying vec3 vP,vN; varying float vZ,vFd;\n' + decl + vdecl + vs + VMAIN;
    const df = COMMON + 'varying vec3 vP,vN; varying float vZ,vFd;\n' + decl + FRAG + (alpha ? fs : '') + `void main(){ ${alpha ? 'Surf s; s.a=1.; s.n=vec3(0.,1.,0.); frag(s); if(s.a<.5) discard;' : ''} gl_FragColor=vec4(1.); }`;
    m.userData.depth = new THREE.ShaderMaterial({ uniforms: all, vertexShader: dv, fragmentShader: df, side: THREE.DoubleSide, defines: { FADEK: '1.', FLIP: '1.', DEPTH_PASS: '', ...defines } });
  }
  lib.mats.push(m); return m;
}

// ---------------------------------------------------------------- 描画器
const QUAD = new THREE.BufferGeometry(); QUAD.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
class Pass { constructor(fs, uniforms, o = {}) { this.u = uniforms; this.mesh = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 vUv;\n' + fs, depthTest: false, depthWrite: false, ...o })); this.mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.mesh); }
  run(r, rt) { r.setRenderTarget(rt); r.render(this.scene, qcam); } }

export class View {
  constructor(canvas, opt = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false, preserveDrawingBuffer: !!opt.keep });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; this.cam = new THREE.PerspectiveCamera(46, 4 / 3, .15, 90);
    this.scale = opt.scale || 1; this.samples = opt.samples ?? 4; this.setShadow(opt.shadow || 2048); this.casters = [];
    this.shadowCam = new THREE.OrthographicCamera(-9, 9, 9, -9, 1, 60); this.shadowCam.layers.set(1);
    const hf = THREE.HalfFloatType; this.mk = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: hf, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.down = new Pass(`uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); vec2 o=px; 
      vec3 a=texture2D(t,vUv).rgb, b=texture2D(t,vUv+vec2(-o.x,-o.y)).rgb, d=texture2D(t,vUv+vec2(o.x,-o.y)).rgb, e=texture2D(t,vUv+vec2(-o.x,o.y)).rgb, f=texture2D(t,vUv+vec2(o.x,o.y)).rgb;
      if(th>0.){ a/=1.+max(a.r,max(a.g,a.b))*.25; b/=1.+max(b.r,max(b.g,b.b))*.25; d/=1.+max(d.r,max(d.g,d.b))*.25; e/=1.+max(e.r,max(e.g,e.b))*.25; f/=1.+max(f.r,max(f.g,f.b))*.25; }
      c=a*.5+(b+d+e+f)*.125; if(th>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(th*.55,th*1.6,m); } gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = new Pass(`uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec2 o=px; vec3 c=texture2D(t,vUv).rgb*4.; c+=(texture2D(t,vUv+vec2(o.x,0.)).rgb+texture2D(t,vUv-vec2(o.x,0.)).rgb+texture2D(t,vUv+vec2(0.,o.y)).rgb+texture2D(t,vUv-vec2(0.,o.y)).rgb)*2.; c+=texture2D(t,vUv+o).rgb+texture2D(t,vUv-o).rgb+texture2D(t,vUv+vec2(o.x,-o.y)).rgb+texture2D(t,vUv+vec2(-o.x,o.y)).rgb; gl_FragColor=vec4(c/16.*k,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { transparent: true, blending: THREE.AdditiveBlending });
    this.fin = new Pass(`uniform sampler2D t,b; uniform float exposure,bloom,time,fade; uniform vec3 fadeCol,lift,gainc; uniform vec2 res;
      vec3 aces(vec3 v){ v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537, q=v*(.983729*v+.4329510)+.238081; v=a/q; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; vec3 bl=texture2D(b,vUv).rgb; c=c+bl*bloom; vec2 q=vUv-.5; float vg=1.-dot(q,q)*.55; c*=vg*exposure; c=c*gainc+lift*(1.-min(1.,dot(c,vec3(.33))*3.));
        c=mix(c,fadeCol,fade); c=aces(c); c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(vUv*res+fract(time)*61.)-.5)/160.; gl_FragColor=vec4(c,1.); }`,
      { t: { value: null }, b: { value: null }, exposure: { value: 1 }, bloom: { value: .5 }, time: { value: 0 }, fade: { value: 0 }, fadeCol: { value: v3(1, .9, .7) }, lift: { value: v3(0, 0, 0) }, gainc: { value: v3(1, 1, 1) }, res: { value: new THREE.Vector2(1, 1) } });
    this.resize(opt.w || innerWidth, opt.h || innerHeight, opt.dpr || Math.min(devicePixelRatio || 1, 2));
  }
  setShadow(n) { this.shadowRT?.dispose(); const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rt.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.LinearFilter; this.shadowRT = rt; U.uShadow.value = rt.depthTexture; U.uShadowPx.value = 1 / n; }
  resize(w, h, dpr = this.dpr) {
    this.w = w; this.h = h; this.dpr = dpr; this.r.setPixelRatio(1); const W = Math.round(w * dpr * this.scale), H = Math.round(h * dpr * this.scale); this.W = W; this.H = H; this.r.setSize(W, H, false); this.r.domElement.style.width = w + 'px'; this.r.domElement.style.height = h + 'px';
    this.main?.dispose(); this.bl?.forEach(b => b.dispose());
    this.main = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.samples, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.bl = []; let a = W >> 1, b = H >> 1; for (let i = 0; i < 5; i++) { this.bl.push(this.mk(Math.max(2, a), Math.max(2, b))); a >>= 1; b >>= 1; }
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fin.u.res.value.set(W, H);
  }
  /** 影を落とす物を登録する（1番の層で、影用の材質に差し替えて描く） */
  caster(m) { if (!m.material.userData.depth) return m; m.layers.enable(1); this.casters.push(m); return m; }
  uncast(m) { const i = this.casters.indexOf(m); if (i >= 0) this.casters.splice(i, 1); }
  shadowPass(cx, cy, cz, half = 9.5) {
    const c = this.shadowCam, d = U.uSunDir.value; c.left = c.bottom = -half; c.right = c.top = half; const px = 2 * half / this.shadowRT.width;
    // 影のちらつきを防ぐため、画素の幅で止める
    c.position.set(d.x * 28, d.y * 28, d.z * 28); c.lookAt(0, 0, 0); c.updateMatrixWorld(); const q = new THREE.Vector3(cx, cy, cz).applyMatrix4(c.matrixWorldInverse); q.x = Math.round(q.x / px) * px; q.y = Math.round(q.y / px) * px; q.applyMatrix4(c.matrixWorld);
    c.position.set(q.x + d.x * 0, q.y, q.z); c.near = -34; c.far = 26; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    U.uShadowM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const keep = this.casters.map(m => m.material); this.casters.forEach(m => { m.material = m.material.userData.depth; });
    const st = U.uShadow.value; U.uShadow.value = null; this.r.setRenderTarget(this.shadowRT); this.r.clear(); this.r.render(this.scene, c); U.uShadow.value = st;
    this.casters.forEach((m, i) => { m.material = keep[i]; });
  }
  render(shadowAt) {
    const r = this.r; r.info.reset(); this.cam.updateMatrixWorld(); U.uCamR.value.setFromMatrixColumn(this.cam.matrixWorld, 0);
    if (shadowAt) this.shadowPass(...shadowAt);
    r.setRenderTarget(this.main); r.setClearColor(0x0a1412, 1); r.clear(); r.render(this.scene, this.cam); this.stats = { calls: r.info.render.calls, tris: r.info.render.triangles };
    let src = this.main; this.bl.forEach((b, i) => { this.down.u.t.value = src.texture; this.down.u.px.value.set(1 / src.width, 1 / src.height); this.down.u.th.value = i ? 0 : 1.05; this.down.run(r, b); src = b; });
    for (let i = this.bl.length - 1; i > 0; i--) { this.up.u.t.value = this.bl[i].texture; this.up.u.px.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.up.u.k.value = .85; this.up.run(r, this.bl[i - 1]); }
    this.fin.u.t.value = this.main.texture; this.fin.u.b.value = this.bl[0].texture; this.fin.u.time.value = U.uTime.value; this.fin.run(r, null);
  }
}
