// 動く人物と小物の材質。間接光は補間した SH プローブ(9係数)、直接光は
//  太陽/月＝足元と頭の高さに焼いた見え方 × 人物まわりだけの影、灯籠＝プローブに焼いた見え方 × 距離減衰
import * as THREE from 'three';
import { G, L, COMMON, SHADOW, BRDF } from './light.js';
import { LIB, world, bmp, bin, tex2D } from './world.js';
import { sampleProbe, zoneWeights } from './probes.js';
const C0 = COMMON.replace('precision highp sampler2DShadow;', '');
const HZ = LIB.SURF.slice(LIB.SURF.indexOf('float outK'));
export const shared = { uAtlas: { value: null }, uAN: { value: null }, uAA: { value: null } };
// ---- 一つの動く物が受ける光 ----
export class Rig {
  constructor(o = {}) { this.h = o.h ?? 1; this.rate = o.rate ?? 9; this.fixed = !!o.fixed; this.u = { uSH: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) }, uVS: { value: new THREE.Vector4(1, 1, 1, 1) }, uY: { value: new THREE.Vector2(0, 1) }, uLm: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uLw: { value: new THREE.Vector3() }, uZn: { value: new THREE.Vector2() }, uGlow: { value: new THREE.Vector4() }, uEm: { value: 1 } }; this.sh = new Float32Array(27); this.vis = new Float32Array(8); this.a = new Float32Array(27); this.v = new Float32Array(8); this.first = true; this.lo = [1, 1]; this.hi = [1, 1]; }
  update(x, y, z, dt = 1) {
    sampleProbe(x, y + this.h * .55, z, this.sh, this.vis); const k = this.first ? 1 : 1 - Math.exp(-dt * this.rate); this.first = false;
    for (let i = 0; i < 27; i++) this.a[i] += (this.sh[i] - this.a[i]) * k; for (let i = 0; i < 8; i++) this.v[i] += (this.vis[i] - this.v[i]) * k; const u = this.u; for (let i = 0; i < 9; i++) u.uSH.value[i].set(this.a[i * 3], this.a[i * 3 + 1], this.a[i * 3 + 2]);
    world.vis(x, z, 0, this.lo); world.vis(x, z, 1, this.hi); const t = u.uVS.value; t.x += (this.lo[0] - t.x) * k; t.y += (this.lo[1] - t.y) * k; t.z += (this.hi[0] - t.z) * k; t.w += (this.hi[1] - t.w) * k; u.uY.value.set(y, y + 1.05);
    // 効いている灯籠を3つだけ選ぶ
    const P = G.uLampP.value; let best = [[0, 0], [0, 0], [0, 0]]; for (let i = 0; i < 8; i++) { const w = L.lamp[i] * this.v[i] * P[i].w; if (w < .002) continue; const d2 = (P[i].x - x) ** 2 + (P[i].y - y - .6) ** 2 + (P[i].z - z) ** 2, e = w / (d2 + .3); for (let j = 0; j < 3; j++) if (e > best[j][0]) { best.splice(j, 0, [e, i]); best.length = 3; break; } }
    for (let j = 0; j < 3; j++) { const [e, i] = best[j]; if (e > 0) { u.uLm.value[j].copy(P[i]); u.uLw.value.setComponent(j, L.lamp[i] * this.v[i] * P[i].w); } else u.uLw.value.setComponent(j, 0); }
    const [a, b] = zoneWeights(x, z); u.uZn.value.set(a, b);
  }
}
const VERT = /* glsl */`
#include <skinning_pars_vertex>
attribute vec4 col4;attribute vec4 tan4;varying vec3 vW,vN,vC,vT,vO;varying vec2 vU;flat varying int vK;
#ifdef INST
attribute vec4 iA,iB;varying vec4 vI;
#endif
void main(){vec3 transformed=position;vec3 objectNormal=normal;vec3 tt=tan4.xyz;vO=position;
#ifdef INST
 vI=iB;float cc=cos(iA.w),sc=sin(iA.w);
#endif
 #include <skinbase_vertex>
 #ifdef USE_SKINNING
 mat4 sm=mat4(0.);sm+=skinWeight.x*boneMatX;sm+=skinWeight.y*boneMatY;sm+=skinWeight.z*boneMatZ;sm+=skinWeight.w*boneMatW;sm=bindMatrixInverse*sm*bindMatrix;transformed=(sm*vec4(transformed,1.)).xyz;objectNormal=mat3(sm)*objectNormal;tt=mat3(sm)*tt;
 #endif
 vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vT=mat3(modelMatrix)*tt;vec3 c=col4.rgb;vC=c*c*2.;vK=int(col4.a*255.+.5);vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = /* glsl */`
uniform vec3 uSH[9];uniform vec4 uVS;uniform vec2 uY;uniform vec4 uLm[3];uniform vec3 uLw;uniform vec2 uZn;uniform vec4 uGlow;uniform float uEm;uniform sampler2D uAtlas;uniform sampler2DArray uAN;uniform float uAlpha;
varying vec3 vW,vN,vC,vT,vO;varying vec2 vU;flat varying int vK;
vec3 shE(vec3 n){return max(uSH[0]*.282095+(uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x)*.488603+(uSH[4]*(n.x*n.y)+uSH[5]*(n.y*n.z)+uSH[7]*(n.x*n.z))*1.092548+uSH[6]*(.315392*(3.*n.z*n.z-1.))+uSH[8]*(.546274*(n.x*n.x-n.y*n.y)),vec3(0.));}
float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
vec3 envD(vec3 r,float ro){vec3 c=vec3(0.);float o=1.-uZn.x-uZn.y;if(o>.01)c+=envS(r,ro,0.)*o;if(uZn.x>.01)c+=envS(r,ro,1.)*uZn.x;if(uZn.y>.01)c+=envS(r,ro,2.)*uZn.y;return c;}
void main(){
 vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vW);if(!gl_FrontFacing)n=-n;vec3 al=vC;float rough=.75,metal=0.,wrap=0.,ao=1.,cov=1.;vec3 sss=vec3(0.);float spk=1.;
 int K=vK;
 if(K==3){vec4 a=texture2D(uAtlas,vU);al=a.rgb*a.rgb*1.2*vC;metal=a.a*.85;rough=mix(.82,.34,a.a);vec3 m=texture(uAN,vec3(vU*vec2(34.,30.),11.)).rgb;vec3 T=normalize(cross(vec3(0.,1.,0.),n)+1e-4);n=normalize(n+(T*(m.r*2.-1.)+cross(n,T)*(m.g*2.-1.))*.30*(1.-a.a));}
 else if(K==7){vec3 m=texture(uAN,vec3(vU*1.6,11.)).rgb;vec3 T=normalize(cross(vec3(0.,1.,0.),n)+1e-4);n=normalize(n+(T*(m.r*2.-1.)+cross(n,T)*(m.g*2.-1.))*.28);rough=.82;}
 else if(K==1){rough=.56;wrap=.34;sss=vec3(.15,.052,.030);spk=.45;al*=.97+.06*n2(vO.xy*900.+vO.z*700.);}
 else if(K==4){float q=n2(vU*46.)*.5+n2(vU*110.)*.5;al*=.72+.5*q;rough=.40+.28*q;}
 else if(K==5){metal=.95;rough=.27;}
 else if(K==10){float q=n2(vU*vec2(26.,26.))*.6+n2(vU*70.)*.4;al*=.70+.52*q;wrap=.35;sss=vec3(.16,.13,.10);rough=.95;n=normalize(n+(vec3(n2(vU*60.),n2(vU*60.+7.),n2(vU*60.+19.))-.5)*.7);}
 else if(K==11){float q=n2(vU*vec2(90.,14.));al*=.80+.34*q;wrap=.22;sss=vec3(.10,.09,.08);rough=.80;}
 else if(K==8){rough=.32;al*=.55;}
 else if(K==9){rough=.10;}
 else if(K==12){vec2 p=vec2(abs(vO.x)-.074,vO.z);float r=length(p);float ink=ss(.0016,.0006,abs(r-.056))+.7*ss(.0012,.0004,abs(r-.041))+.6*ss(.0010,.0003,abs(p.x*.8+p.y*.6))*step(r,.056);vec2 g=floor(p*62.),f=fract(p*62.)-.5;float h=hh(g+step(0.,vO.x)*7.);ink+=ss(.28,.12,length(f))*step(.78,h)*step(r,.054);if(dFdx(vO.x)==dFdx(vO.x))al=mix(al,vec3(.10,.10,.26),clamp(ink,0.,1.)*.8*step(.5,abs(n.y)));rough=.9;}
 else if(K==13){ // 星の木の葉：丘の老木と同じ葉形の切りぬき、中肋と葉脈
  float w=.94*pow(max(1.-vU.x*vU.x,0.),.62)*(1.-.34*vU.x)-.02,ed=w-abs(vU.y);cov=clamp(ed/max(fwidth(ed),1e-4)+.5,0.,1.);if(cov<.04)discard;
  float px=fwidth(vU.y),rib=ss(.05+px,.015,abs(vU.y)),vq=abs(fract((vU.x-abs(vU.y)*.55)*4.5)-.5),vn=ss(.10,.02,.5-vq)*ss(.5,.12,px);al*=mix(1.,1.55,max(rib,vn*.35))*(.86+.24*n2(vU*vec2(7.,5.)+vO.xz*40.));rough=.50;sss=al*vec3(1.6,1.9,.7);}
 vec3 T=normalize(vT-n*dot(vT,n)+1e-5);float str=0.;
 if(K==2){float a=n2(vec2(vU.x*46.,vU.y*3.)),b=n2(vec2(vU.x*130.,vU.y*5.));str=a*.6+b*.4;al*=.52+.95*str;rough=.42;T=normalize(T+n*(str-.5)*.42);wrap=.15;ao=.72+.5*str;}
 if(K==6){ // 瞳：白目・虹彩・瞳孔・縁の影を式で描く
  float r=length(vU)/.655;vec2 d=vU/max(length(vU),1e-4);float an=atan(d.y,d.x);float f=n2(vec2(an*9.,r*3.))*.5+n2(vec2(an*22.,r*5.))*.5;bool warm=vC.r>vC.b*1.5;vec3 ir=mix(warm?vC*.35:vec3(.050,.085,.36),warm?vC:vec3(.20,.42,.86),ss(.30,.85,r)*(.55+.75*f));ir=mix(ir,warm?vC*1.2+.05:vec3(.55,.62,.95),.35*ss(.0,-.6,vU.y)*ss(.3,.8,r));ir*=ss(1.02,.86,r)*.92+.08;ir*=1.-ss(.44,.38,r)*.97;
  al=mix(warm?ir*.5:vec3(.80,.79,.80),ir,ss(1.03,.97,r));al*=mix(1.,.42,ss(.18,.55,vU.y));rough=.06;}
 float hy=ss(0.,1.,(vW.y-uY.x)/(uY.y-uY.x));vec2 vs=mix(uVS.xy,uVS.zw,hy);float sh=dynShadow(vW+n*.006);vec3 sun=uSunC*vs.x*mix(1.,sh,uShS.x),moon=uMoonC*vs.y*mix(1.,sh,uShS.y);
 vec3 amb=shE(n);if(wrap>0.)amb=mix(amb,shE(normalize(n*.6+v*.4)),wrap*.6);
 float a=max(rough*rough,.02),f0=mix(.04,.9,metal);vec3 dif=amb*ao,sp=vec3(0.);
 #define LIT(l,c) {float nl=dot(n,l);float w0=max(nl,0.),w1=max((nl+wrap)/(1.+wrap),0.);dif+=c*mix(w0,w1*w1,step(.001,wrap));dif+=c*sss*ss(-.55,.15,nl)*ss(.75,-.05,nl);if(K==2){vec3 h=normalize(l+v);float th=dot(T,h);float s=sqrt(max(0.,1.-th*th));float th2=dot(normalize(T+n*.16),h);float s2=sqrt(max(0.,1.-th2*th2));float g=ss(-.35,.45,nl);sp+=c*g*(vec3(.22)*pow(s,140.)+al*1.5*pow(s2,26.))*(.35+str);}else{sp+=c*ggx(n,v,l,a,f0)*PI;}}
 LIT(uSunD,sun) LIT(uMoonD,moon)
 vec3 lampSum=vec3(0.);for(int i=0;i<3;i++){if(uLw[i]<=0.)continue;vec3 d=uLm[i].xyz-vW;float q=dot(d,d);vec3 l=d/sqrt(q+.001);vec3 c=uLampC*uLw[i]*1.15/(q+2.6);lampSum+=c;LIT(l,c)}
 {vec3 c=starLit(vW,n,.35);dif+=c;}float nv=max(dot(n,v),0.);float occ=bodyO(vW,n);dif*=occ;
 vec2 eb=envBRDF(rough,nv);vec3 fc=mix(vec3(.04),al,metal);vec3 r=reflect(-v,n);vec3 env=(metal>.05||rough<.55)?envD(r,rough)*(fc*eb.x+eb.y):vec3(0.);
 if(K==3||K==7){float fz=pow(1.-nv,3.);dif+=amb*fz*.9;}if(K==2||K==10||K==11)dif+=amb*pow(1.-nv,3.)*.6;
 sp=min(sp,vec3(5.));sp*=spk*mix(1.,.55,metal);vec3 c=al*(1.-metal)*dif+sp*mix(vec3(1.),al,metal)*occ+env*mix(.45,1.,occ);
 if(K==6){ // 瞳のきらめき：左右の目で同じ側に、大きいのと小さいのを一つずつ。見る向きで少しすべる
  vec3 rt=normalize(cross(vec3(0.,1.,0.),v));vec2 pv=vec2(dot(n,rt),n.y-v.y);float up=ss(.0,.3,amb.g+lampSum.g*.2);
  float g=ss(.175,.145,length((pv-vec2(.17,.20))*vec2(1.,.88)));float g2=ss(.085,.065,length(pv-vec2(-.19,-.20)));
  c=mix(c,(amb*1.5+vec3(.16)+lampSum*.5+sun*.12),g*.92);c+=g2*(amb*.7+.05+lampSum*.2);}
 if(K==8){c+=vC*uEm*(.42+.85*pow(1.-nv,1.6))+vec3(1.,.80,.50)*uEm*pow(nv,5.)*.45;}
 if(K==9){vec3 tr=refract(-v,n,.72);c=al*(shE(-n)*.55+amb*.35)+envD(tr,.35)*al*1.25+env*2.2+sp*1.4;float e=ss(.55,1.,vU.x);c+=al*(amb+sun*.4)*e*.35;{vec3 q=tr*7.+vec3(vU.y*13.,vU.x*2.,0.);float f=pow(.5+.5*sin(q.x*1.9+q.y*2.7),4.)+.7*pow(.5+.5*sin(q.z*2.3-q.y*3.1+1.),5.);c+=al*(amb*1.6+sun*.25+vec3(.05,.045,.07))*(.30+1.2*f);}}
 if(K==1){float rim=pow(1.-nv,4.);c+=al*amb*rim*.5;}
 c+=uGlow.rgb*(uGlow.a+(1.-uGlow.a)*pow(1.-nv,2.));
 gl_FragColor=vec4(haze(c,vW),uAlpha*cov);}`;
const BO = LIB.SURF.slice(LIB.SURF.indexOf('float bodyOcc'), LIB.SURF.indexOf('vec3 shade')).replace('bodyOcc', 'bodyO').replace('i=0;i<6', 'i=2;i<6');
const frag = COMMON + SHADOW + BRDF + BO + HZ + FRAG;
export function dynMat(rig, o = {}) { return new THREE.ShaderMaterial({ uniforms: { ...G, ...rig.u, ...shared, uAlpha: { value: 1 } }, vertexShader: C0 + VERT, fragmentShader: frag, side: o.side ?? THREE.FrontSide }); }
export async function loadFig(name) {
  const buf = await bin(name); const dv = new DataView(buf), hl = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), o = 8 + hl; const TY = { float32: Float32Array, int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array, uint32: Uint32Array }, get = n => { const [a, c, t] = h.idx[n]; return new TY[t](buf, o + a, c); };
  const g = new THREE.BufferGeometry(), BA = THREE.BufferAttribute; g.setAttribute('position', new BA(get('pos'), 3)); g.setAttribute('normal', new BA(get('nrm'), 4, true)); g.setAttribute('tan4', new BA(get('tan'), 4, true)); g.setAttribute('col4', new BA(get('col'), 4, true)); g.setAttribute('uv', new BA(get('uv'), 2)); if (h.idx.si) { g.setAttribute('skinIndex', new BA(get('si'), 4)); g.setAttribute('skinWeight', new BA(get('sw'), 4, true)); } g.setIndex(new BA(get('idx'), 1)); return { h, g };
}
export function rigged(fig, rig, o) {
  const bones = fig.h.bones.map(b => { const x = new THREE.Bone(); x.name = b.n; return x; }), P = fig.h.bones.map(b => b.pos); fig.h.bones.forEach((b, i) => { const q = b.p < 0 ? [0, 0, 0] : P[b.p]; bones[i].position.set(P[i][0] - q[0], P[i][1] - q[1], P[i][2] - q[2]); if (b.p >= 0) bones[b.p].add(bones[i]); });
  const m = new THREE.SkinnedMesh(fig.g, dynMat(rig, o)); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.frustumCulled = false; const B = {}; bones.forEach((b, i) => { B[b.name] = b; b.userData.rest = b.position.clone(); b.userData.head = new THREE.Vector3(...P[i]); }); return { mesh: m, B, bones };
}
// ---- 動く物だけの影の地図（姫のまわり約8m） ----
export class ShadowMap {
  constructor(renderer, size = 768) { this.r = renderer; const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: d, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.cam = new THREE.OrthographicCamera(-3.6, 3.6, 3.6, -3.6, .1, 24); this.mat = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); this.mat.colorWrite = false; G.uShT.value = d; this.size = size; this.tris = 0; }
  render(scene, p, night) {
    const c = this.cam, d = night ? G.uMoonD.value : G.uSunD.value; c.position.copy(p).addScaledVector(d, 12); c.up.set(0, 1, 0); c.lookAt(p); c.updateMatrixWorld(); // 画素単位に丸めてちらつきを止める
    const e = c.matrixWorldInverse, t = 7.2 / this.size; const q = new THREE.Vector3(0, 0, 0).applyMatrix4(e); const ox = q.x - Math.round(q.x / t) * t, oy = q.y - Math.round(q.y / t) * t; c.translateX(ox); c.translateY(oy); c.updateMatrixWorld(); G.uShM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const r = this.r, b = scene.background; scene.overrideMaterial = this.mat; r.setRenderTarget(this.rt); r.clear(); const n0 = r.info.render.triangles; r.render(scene, c); this.tris = r.info.render.triangles - n0; scene.overrideMaterial = null; r.setRenderTarget(null); return b;
  }
}
export async function initDyn(renderer) { shared.uAtlas.value = await tex2D('princess.webp', renderer, { mip: true, aniso: 4, wrap: true }); shared.uAN.value = world.arrN; shared.uAA.value = world.arrA; }
