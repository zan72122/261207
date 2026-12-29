// 描画の土台。太陽1灯＋環境光。影は近景（動く物・細部）と遠景（木立・静的）の2枚を重ねる。
import * as THREE from 'three'; import { GLSL_OK, Pv, P } from './oklch.js';
export const NCAP = 14;
const depthTex = n => { const t = new THREE.DepthTexture(n, n, THREE.FloatType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; return t; };
export const U = {
  uSun: { value: new THREE.Vector3(.5, .5, .5) }, uSunCol: { value: Pv('sun', 12.5) }, uTime: { value: 0 }, uJit: { value: new THREE.Vector4(0, 0, 0, 0) },
  uNear: { value: null }, uNearM: { value: new THREE.Matrix4() }, uFar: { value: null }, uFarM: { value: new THREE.Matrix4() }, uShT: { value: new THREE.Vector4(1 / 2048, 1 / 2048, .0012, .003) },
  uCapA: { value: Array.from({ length: NCAP }, () => new THREE.Vector4(0, -99, 0, .01)) }, uCapB: { value: Array.from({ length: NCAP }, () => new THREE.Vector4(0, -99, 0, .01)) },
  uFogC: { value: Pv('fog', 1.15) }, uFogD: { value: Pv('fogDeep', .34) }, uFogP: { value: new THREE.Vector4(.0135, .10, 1.2, 0) }, uAmb: { value: new THREE.Vector4(.72, 1, 1, 1) }, uLW: { value: new THREE.Vector2(1, 1) }, uWind: { value: new THREE.Vector4(.8, .3, 1, 0) },
};
export const GLSL_LIGHT = /* glsl */`
uniform vec3 uSun,uSunCol; uniform mat4 uNearM,uFarM; uniform highp sampler2DShadow uNear,uFar; uniform vec4 uShT,uJit,uFogP,uAmb; uniform vec3 uFogC,uFogD; uniform vec4 uCapA[${NCAP}],uCapB[${NCAP}];
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shTap(highp sampler2DShadow m,vec3 c,float r,int n,float rot){ if(any(lessThan(c.xy,vec2(.004)))||any(greaterThan(c.xy,vec2(.996)))||c.z>1.)return 1.; float s=0.; for(int i=0;i<n;i++){float a=float(i)*2.39996+rot,q=sqrt((float(i)+.5)/float(n))*r; s+=texture(m,vec3(c.xy+vec2(cos(a),sin(a))*q,c.z));} return s/float(n);}
float sunVis(vec3 w,vec3 n){ float rot=ign(gl_FragCoord.xy)*6.2831*uJit.w+uJit.z*6.2831; float b=clamp(1.-dot(n,uSun),0.,1.);
 vec4 a=uNearM*vec4(w+n*(.006+.014*b),1.); a.z-=.00035; float s=shTap(uNear,a.xyz,uShT.z,12,rot);
 vec4 f=uFarM*vec4(w+n*.05,1.); f.z-=.0006; s*=shTap(uFar,f.xyz,uShT.w,9,rot*1.7); return s;}
// 体のカプセルによる環境光の遮り（接地感の要：脚の付け根や蹄の下が静かに暗くなる）
float capAO(vec3 p,vec3 n){ float o=1.; for(int i=0;i<${NCAP};i++){ vec3 a=uCapA[i].xyz,b=uCapB[i].xyz,ab=b-a; float t=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-6),0.,1.); vec3 d=a+ab*t-p; float r=mix(uCapA[i].w,uCapB[i].w,t),l2=dot(d,d),l=sqrt(l2); if(l>r*7.+.05)continue; float c=clamp(dot(n,d/l)*.62+.38,0.,1.); o*=1.-clamp(c*r*r/max(l2,r*r*1.02),0.,.93);} return o;}
vec3 applyFog(vec3 c,vec3 w,vec3 cam){ vec3 v=w-cam; float d=length(v); vec3 r=v/d; float h=max(uFogP.y,.001); float od=uFogP.x*d*(.45+.55*exp(-max(w.y+.4,0.)*.35)); float f=1.-exp(-od*(1.+d*.018)); float m=pow(clamp(dot(r,uSun)*.5+.5,0.,1.),5.); return mix(c,mix(uFogD,uFogC,.18+.82*m),clamp(f,0.,1.)); }
`;
let uid = 0;
// 標準マテリアルに太陽・影・霧・接触影を差し込む。opt: vertPars, vert(transformed を触る), fragPars, color(diffuseColor), normal, rough, ao(式), trans(透過光の式), emis, world(頂点側で独自の世界座標)
export function litMat(base, opt = {}) {
  const m = base; m.userData.opt = opt; const id = 'lit' + (uid++); m.customProgramCacheKey = () => id;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, opt.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uTime;uniform vec4 uWind;\n${opt.vertPars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${opt.vertNormal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${opt.vert || ''}`)
      .replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);vec4 wP_=mvPosition;\n#ifdef USE_INSTANCING\nwP_=instanceMatrix*wP_;\n#endif\nwP_=modelMatrix*wP_;${opt.world || ''}\nvW=wP_.xyz;mvPosition=viewMatrix*wP_;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${GLSL_LIGHT}\n${GLSL_OK}\n${opt.fragPars || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${opt.color || ''}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${opt.rough || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${opt.normal || ''}`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>\n vec3 Nw=inverseTransformDirection(geometryNormal,viewMatrix); vec3 Vw=normalize(cameraPosition-vW); float sv=${opt.noShadow ? '1.' : 'sunVis(vW,' + (opt.shN || 'Nw') + ')'}; ${opt.pre || ''}
 { IncidentLight dl; dl.direction=normalize((viewMatrix*vec4(uSun,0.)).xyz); dl.color=uSunCol*sv; dl.visible=true; RE_Direct(dl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } ${opt.trans || ''}`)
      .replace('#include <aomap_fragment>', `float aoT=${opt.ao || '1.'}${opt.cap === false ? '' : '*capAO(vW,Nw)'}; vec3 aoC=mix(vec3(aoT),vec3(1.),.0)+(1.-aoT)*vec3(.035,.022,.045)*2.; reflectedLight.indirectDiffuse*=aoC*uAmb.x; reflectedLight.indirectSpecular*=aoT*aoT*uAmb.x;\n${opt.emis || ''}`)
      .replace('#include <opaque_fragment>', `outgoingLight=applyFog(outgoingLight,vW,cameraPosition);\n#include <opaque_fragment>`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
    if (opt.frag) s.fragmentShader = opt.frag(s.fragmentShader); m.userData.shader = s;
  }; return m;
}
// 影用：同じ頂点変形を通した深度だけの材質
export function depthMat(opt = {}, side = THREE.DoubleSide) {
  const m = new THREE.MeshBasicMaterial({ side, colorWrite: false }); const id = 'dep' + (uid++); m.customProgramCacheKey = () => id;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, opt.uniforms || {}); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;uniform vec4 uWind;\n${opt.vertPars || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n#if !defined(USE_ENVMAP)&&!defined(USE_SKINNING)\nvec3 objectNormal=normal;\n#endif\n${opt.depthPre || ''}\n${opt.vert || ''}`).replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);vec4 wP_=mvPosition;\n#ifdef USE_INSTANCING\nwP_=instanceMatrix*wP_;\n#endif\nwP_=modelMatrix*wP_;${opt.world || ''}\nmvPosition=viewMatrix*wP_;gl_Position=projectionMatrix*mvPosition;`); };
  return m;
}
export class Shadows {
  constructor(r, nN = 2048, nF = 4096) {
    this.r = r; this.near = new THREE.WebGLRenderTarget(nN, nN, { depthTexture: depthTex(nN) }); this.far = new THREE.WebGLRenderTarget(nF, nF, { depthTexture: depthTex(nF) }); U.uNear.value = this.near.depthTexture; U.uFar.value = this.far.depthTexture;
    this.cam = new THREE.OrthographicCamera(); this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.casters = []; for (const t of [this.near, this.far]) { r.setRenderTarget(t); r.clear(); } r.setRenderTarget(null);
  }
  // kind: 1=近景 2=遠景 3=両方
  add(mesh, kind = 1, opt, side) { mesh.userData.dep = depthMat(opt || mesh.material.userData?.opt || {}, side); mesh.userData.kind = kind; this.casters.push(mesh); return mesh; }
  render(scene, which, center, R, depth) {
    const { r, cam } = this, rt = which === 1 ? this.near : this.far, vis = [], keep = new Map(); cam.left = cam.bottom = -R; cam.right = cam.top = R; cam.near = 0; cam.far = depth; const s = U.uSun.value;
    const up = Math.abs(s.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), tx = 2 * R / rt.width; cam.up.copy(up); cam.position.set(0, 0, 0); cam.lookAt(-s.x, -s.y, -s.z); cam.updateMatrixWorld();
    const c = center.clone().applyMatrix4(new THREE.Matrix4().copy(cam.matrixWorld).invert()); c.x = Math.round(c.x / tx) * tx; c.y = Math.round(c.y / tx) * tx; c.applyMatrix4(cam.matrixWorld); cam.position.copy(c).addScaledVector(s, depth * .5); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    (which === 1 ? U.uNearM : U.uFarM).value.multiplyMatrices(this.bias, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    scene.traverse(o => { if (o.isMesh || o.isPoints) { vis.push([o, o.visible]); } }); const set = new Set(this.casters.filter(m => m.userData.kind & which && m.visible)); for (const [o] of vis) o.visible = set.has(o);
    for (const m of set) { keep.set(m, m.material); m.material = m.userData.dep; }
    const bg = scene.background, env = scene.environment; scene.background = null; scene.environment = null; const ot = r.getRenderTarget(); const nN = U.uNear.value, nF = U.uFar.value; U.uNear.value = U.uFar.value = this.dummy ||= depthTex(1);
    r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.setRenderTarget(ot); U.uNear.value = nN; U.uFar.value = nF; scene.background = bg; scene.environment = env; for (const [m, k] of keep) m.material = k; for (const [o, v] of vis) o.visible = v;
  }
}
// ---- 後処理：空気中の光→ブルーム→階調→OKLab で色調整
const FS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post {
  constructor(r) { this.r = r; this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.cam = new THREE.Camera(); this.P = {
    vol: { ...U, tD: { value: null }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uF: { value: 0 }, uVol: { value: 1 } }, bl: { tA: { value: null }, uT: { value: new THREE.Vector2() }, uK: { value: 0 } },
    add: { tA: { value: null }, tV: { value: null }, tD: { value: null }, uT: { value: new THREE.Vector2() }, uW: { value: 1 }, uAOon: { value: 1 }, uInv: { value: new THREE.Matrix4() }, uPV: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uJit: U.uJit }, fin: { tA: { value: null }, tB: { value: null }, uExp: { value: 1 }, uAsp: { value: 1 }, uSeed: { value: 0 } } };
    const M = (f, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...o });
    this.mVol = M(`varying vec2 vUv;uniform sampler2D tD;uniform mat4 uInv;uniform vec3 uCam;uniform float uVol;uniform float uTime;${GLSL_LIGHT}
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){ float d=texture2D(tD,vUv).r; vec4 p=uInv*vec4(vUv*2.-1.,d*2.-1.,1.); vec3 w=p.xyz/p.w,v=w-uCam; float L=min(length(v),34.); vec3 r=normalize(v); float mu=dot(r,uSun),g=.72,ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.0796+.012; float s=0.; const int N=28; float j=fract(ign(gl_FragCoord.xy)+uJit.z);
 for(int i=0;i<N;i++){ float t=(float(i)+j)/float(N);t=t*t*.6+t*.4; vec3 q=uCam+r*L*t; float dt=L*(1.2*t+.4)/float(N); vec4 f=uFarM*vec4(q,1.); float a=1.; if(all(greaterThan(f.xy,vec2(.003)))&&all(lessThan(f.xy,vec2(.997)))&&f.z<1.) a=texture(uFar,vec3(f.xy,f.z-.0006)); vec4 n=uNearM*vec4(q,1.); if(all(greaterThan(n.xy,vec2(.003)))&&all(lessThan(n.xy,vec2(.997)))&&n.z<1.) a*=texture(uNear,vec3(n.xy,n.z)); float den=exp(-max(q.y,0.)*.22)*(.55+.9*ns(q*.55+vec3(uTime*.05,0.,uTime*.03))); s+=a*den*dt; } gl_FragColor=vec4(uSunCol*s*ph*.0115*uVol,1.); }`, this.P.vol);
    this.mBl = M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uT;uniform float uK;void main(){vec3 s=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?2.:1.)*(y==0?2.:1.);vec3 c=texture2D(tA,vUv+vec2(x,y)*uT).rgb;if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK,uK*3.,l)/(1.+l*.06);}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`, this.P.bl);
    this.mUp = M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uT;void main(){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;s+=texture2D(tA,vUv+vec2(cos(a),sin(a))*uT*1.6).rgb;}gl_FragColor=vec4(s/8.,1.);}`, this.P.bl, { blending: THREE.AdditiveBlending, transparent: true });
    this.mAdd = M(`varying vec2 vUv;uniform sampler2D tA,tV,tD;uniform vec2 uT;uniform float uW,uAOon;uniform mat4 uInv,uPV;uniform vec3 uCam;uniform vec4 uJit; vec3 wp(vec2 u){vec4 p=uInv*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return p.xyz/p.w;} float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){ vec3 c=texture2D(tA,vUv).rgb; vec3 v=vec3(0.);float w=0.; float d0=length(wp(vUv)-uCam); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 u=vUv+vec2(x,y)*uT;float k=exp(-abs(length(wp(u)-uCam)-d0)*1.5/(d0*.1+.2))+.02;v+=texture2D(tV,u).rgb*k;w+=k;}
 float ao=0.,aw=0.; if(uAOon>0.&&d0<30.){ vec3 P=wp(vUv); vec2 px=1./vec2(textureSize(tD,0)); vec3 dx1=wp(vUv+vec2(px.x,0.))-P,dx2=P-wp(vUv-vec2(px.x,0.)),dy1=wp(vUv+vec2(0.,px.y))-P,dy2=P-wp(vUv-vec2(0.,px.y)); vec3 dx=dot(dx1,dx1)<dot(dx2,dx2)?dx1:dx2,dy=dot(dy1,dy1)<dot(dy2,dy2)?dy1:dy2; vec3 N=normalize(cross(dx,dy)); float R=.16+.02*d0; float sc=R/d0*.9; float rot=fract(ign(gl_FragCoord.xy)+uJit.z)*6.2831; for(int i=0;i<14;i++){float a=float(i)*2.39996+rot,q=sqrt((float(i)+.5)/14.);vec2 u=vUv+vec2(cos(a),sin(a)*1.6)*q*sc; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue; vec3 V=wp(u)-P;float l=length(V);ao+=max(0.,dot(N,V/l)-.12)*smoothstep(R*1.6,R*.2,l);aw+=1.;} ao=clamp(1.-ao/max(aw,1.)*1.55,.25,1.);} else ao=1.;
 float lum=dot(c,vec3(.3,.6,.1)); ao=mix(ao,1.,smoothstep(.5,3.,lum)); vec3 tint=mix(vec3(.20,.13,.30)*.5,vec3(1.),ao); gl_FragColor=vec4(c*mix(vec3(ao),tint,.35)+v/w,uW); }`, this.P.add, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
    this.mFin = M(`varying vec2 vUv;uniform sampler2D tA,tB;uniform float uExp,uAsp,uSeed;${GLSL_OK}
 vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453);}
 void main(){ vec4 A=texture2D(tA,vUv); vec3 c=A.rgb/max(A.a,1e-4); c+=texture2D(tB,vUv).rgb*.055; vec2 q=(vUv-.5)*vec2(uAsp,1.); c*=1.-.30*smoothstep(.35,1.15,length(q)); c=aces(c*uExp/.6*1.0);
 // OKLab 上の色調整：暗部は寒色の紫へ、明部は暖色へ。純黒・純白・無彩色を避ける
 vec3 L=toLab(c); float sh=smoothstep(.55,.0,L.x),hi=smoothstep(.6,1.,L.x); L.yz=L.yz*1.07+vec2(.006,-.016)*sh+vec2(.003,.012)*hi; L.x=mix(L.x,L.x*L.x*(3.-2.*L.x),.30); L.x=mix(.080,.985,L.x); c=max(fromLab(L),0.); c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.*1.4,1.); }`, this.P.fin);
  }
  size(w, h, ms = 4) { for (const k of ['main', 'acc', 'vol', ...(this.mips || []).map((_, i) => 'm' + i)]) this[k]?.dispose?.(); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.w = w; this.h = h; this.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms, depthTexture: dt }); this.acc = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.vol = new THREE.WebGLRenderTarget(w >> 1, h >> 1, o); this.mips = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 6 && b > 8; i++, a >>= 1, b >>= 1) this.mips.push(new THREE.WebGLRenderTarget(a, b, o)); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  // n 回の部分描画を積算（n=1 が実時間表示）
  accumulate(scene, cam, i) {
    const { r, P } = this, inv = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    P.vol.tD.value = P.add.tD.value = this.main.depthTexture; P.vol.uInv.value.copy(inv); P.add.uInv.value.copy(inv); P.vol.uCam.value.copy(cam.position); P.add.uCam.value.copy(cam.position); r.autoClear = false; this.pass(this.mVol, this.vol);
    if (i === 0) { r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(); } P.add.tA.value = this.main.texture; P.add.tV.value = this.vol.texture; P.add.uT.value.set(1 / this.vol.width, 1 / this.vol.height); this.pass(this.mAdd, this.acc); r.autoClear = true;
  }
  finish(n, target = null) {
    const { r, P } = this; r.autoClear = false; // 積算値は αに枚数が入っている
    P.bl.tA.value = this.norm(n).texture; let src = this.w, sh = this.h; this.mips.forEach((m, i) => { if (i) P.bl.tA.value = this.mips[i - 1].texture; P.bl.uT.value.set(1 / src, 1 / sh); P.bl.uK.value = i ? 0 : 1.15; this.pass(this.mBl, m); src = m.width; sh = m.height; });
    for (let i = this.mips.length - 1; i > 0; i--) { P.bl.tA.value = this.mips[i].texture; P.bl.uT.value.set(1 / this.mips[i].width, 1 / this.mips[i].height); this.pass(this.mUp, this.mips[i - 1]); }
    P.fin.tA.value = this.acc.texture; P.fin.tB.value = this.mips[0].texture; P.fin.uAsp.value = this.w / this.h; this.pass(this.mFin, target); r.autoClear = true;
  }
  norm() { this.nm ||= new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: `varying vec2 vUv;uniform sampler2D tA;void main(){vec4 a=texture2D(tA,vUv);gl_FragColor=vec4(a.rgb/max(a.a,1e-4),1.);}`, uniforms: { tA: { value: null } }, depthTest: false, depthWrite: false }); if (!this.nt || this.nt.width !== this.w || this.nt.height !== this.h) { this.nt?.dispose(); this.nt = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, depthBuffer: false }); } this.nm.uniforms.tA.value = this.acc.texture; this.pass(this.nm, this.nt); return this.nt; }
}
