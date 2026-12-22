import * as THREE from 'three';
import { oklch } from './color.js';
// 毛 = 3角柱のチューブ(実メッシュ)。中心線バッファを4点ずらして参照し、連続した筒をインスタンスで組む
const KS = 8;
const HV = (sh, pre) => /* glsl */`
precision highp float;precision highp int;precision highp sampler2D;invariant gl_Position;uniform sampler2D uPts,uChunk;uniform float uRad,uPx,uTaper;
${sh ? (pre ? 'uniform vec3 uCam;' : '') : 'out vec3 vW,vT,vCn;out float vS,vId;uniform vec3 uCam;'}
vec4 pt(int i){return texelFetch(uPts,ivec2(i&4095,i>>12),0);}
void main(){int ci=gl_InstanceID*128+int(position.z);if(ci>=textureSize(uChunk,0).x*textureSize(uChunk,0).y){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 chunk=texelFetch(uChunk,ivec2(ci&1023,ci>>10),0);if(chunk.y<2.){gl_Position=vec4(2.,2.,2.,1.);return;}
 int st=int(chunk.x),n=int(chunk.y),off=int(chunk.z);float id=chunk.w;int i=min(off+int(position.y),n-1);
 vec4 q=pt(st+i);vec3 P=q.xyz;float s=float(i)/float(n-1);vec3 T=normalize(pt(st+min(i+1,n-1)).xyz-pt(st+max(i-1,0)).xyz);
 vec3 nn=normalize(cross(T,vec3(.31,.85,.42))),b=cross(T,nn);vec4 w=modelMatrix*vec4(P,1.);
 float r=uRad*mix(1.,.3,smoothstep(.55,1.,s)*uTaper);
 ${sh && !pre ? '' : 'r=max(r,uPx*distance(w.xyz,uCam));'}
 float an=position.x*2.0943951;vec3 o=nn*cos(an)+b*sin(an);w.xyz+=mat3(modelMatrix)*o*r;
 ${sh ? '' : 'vW=w.xyz;vT=mat3(modelMatrix)*T;vCn=mat3(modelMatrix)*o;vS=s;vId=id;'}
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const base = () => { const g = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let q = 0; q < 128; q++) { const o = p.length / 3; for (let j = 0; j <= KS; j++) for (let c = 0; c < 3; c++) p.push(c, j, q); for (let j = 0; j < KS; j++) for (let c = 0; c < 3; c++) { const a = o + j * 3 + c, b = o + j * 3 + (c + 1) % 3; ix.push(a, b, a + 3, b, b + 3, a + 3); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
export function pointTex(pos) { const n = pos.length / 3, h = Math.ceil(n / 4096); const a = new Float32Array(4096 * h * 4); for (let i = 0; i < n; i++) { a[i * 4] = pos[i * 3]; a[i * 4 + 1] = pos[i * 3 + 1]; a[i * 4 + 2] = pos[i * 3 + 2]; } const t = new THREE.DataTexture(a, 4096, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }
export function strandGeo(len, step = 1, kinds = null, want = null) {
  const c = []; let o = 0; for (let i = 0; i < len.length; i++) { if (i % step === 0 && (!want || want.includes(kinds[i]))) for (let k = 0; k < len[i] - 1; k += KS) c.push(o, len[i], k, i); o += len[i]; }
  const g = base(); const nc = c.length / 4, H = Math.ceil(nc / 1024); const a = new Float32Array(1024 * H * 4); a.set(c); g.userData.chunk = new THREE.DataTexture(a, 1024, H, THREE.RGBAFormat, THREE.FloatType); g.userData.chunk.needsUpdate = true; g.instanceCount = Math.ceil(nc / 128); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.3, 0), 3); return g;
}
// 展開済みの実メッシュ版(中心 + 断面方向 + 接線)。GPUメモリを使う代わりに頂点処理が軽い
const HF = (sh) => /* glsl */`
precision highp float;precision highp int;in vec4 off,tan4;uniform float uRad,uPx,uTaper;
${sh ? '' : 'out vec3 vW,vT,vCn;out float vS,vId;uniform vec3 uCam;'}
void main(){vec4 w=modelMatrix*vec4(position,1.);float s=off.w*.5+.5;float r=uRad*mix(1.,.3,smoothstep(.55,1.,s)*uTaper);
 ${sh ? '' : 'r=max(r,uPx*distance(w.xyz,uCam));'}
 vec3 o=mat3(modelMatrix)*off.xyz;w.xyz+=o*r;
 ${sh ? '' : 'vW=w.xyz;vT=mat3(modelMatrix)*tan4.xyz;vCn=o;vS=s;vId=floor((tan4.w*.5+.5)*255.+.5);'}
 gl_Position=projectionMatrix*viewMatrix*w;}`;
export function strandFat(pos, len, step = 1, kinds = null, want = null) {
  let nv = 0, ni = 0; const S = []; let o = 0; for (let i = 0; i < len.length; i++) { if (i % step === 0 && (!want || want.includes(kinds[i]))) { S.push([o, len[i], i]); nv += len[i] * 3; ni += (len[i] - 1) * 18; } o += len[i]; }
  const P = new Float32Array(nv * 3), O = new Int8Array(nv * 4), T = new Int8Array(nv * 4), I = new Uint32Array(ni); let v = 0, q = 0; const ca = [1, -.5, -.5], sa = [0, .8660254, -.8660254];
  for (const [o, L, id] of S) for (let j = 0; j < L; j++) {
    const a = (o + Math.max(0, j - 1)) * 3, b = (o + Math.min(L - 1, j + 1)) * 3, c = (o + j) * 3; let tx = pos[b] - pos[a], ty = pos[b + 1] - pos[a + 1], tz = pos[b + 2] - pos[a + 2]; let l = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1); tx *= l; ty *= l; tz *= l;
    let nx = ty * .42 - tz * .85, ny = tz * .31 - tx * .42, nz = tx * .85 - ty * .31; l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx; const s = j / (L - 1) * 254 - 127;
    for (let k = 0; k < 3; k++, v++) { P[v * 3] = pos[c]; P[v * 3 + 1] = pos[c + 1]; P[v * 3 + 2] = pos[c + 2]; O[v * 4] = 127 * (nx * ca[k] + bx * sa[k]); O[v * 4 + 1] = 127 * (ny * ca[k] + by * sa[k]); O[v * 4 + 2] = 127 * (nz * ca[k] + bz * sa[k]); O[v * 4 + 3] = s; T[v * 4] = tx * 127; T[v * 4 + 1] = ty * 127; T[v * 4 + 2] = tz * 127; T[v * 4 + 3] = (id * 37) % 255 - 127; if (j < L - 1) { const n = v - k + (k + 1) % 3; I[q++] = v; I[q++] = n; I[q++] = v + 3; I[q++] = n; I[q++] = n + 3; I[q++] = v + 3; } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('off', new THREE.BufferAttribute(O, 4, true)); g.setAttribute('tan4', new THREE.BufferAttribute(T, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.3, 0), 3); return g;
}
export const HAIR_BSDF = /* glsl */`
float gA(float B,float th){return exp(-.5*th*th/(B*B))/(2.5066283*B);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// Karis 2016 の近似 Marschner (R/TT/TRT) + 多重散乱
vec3 hairBSDF(vec3 L,vec3 V,vec3 T,vec3 C,float rough,vec3 thru,float back){
 float VL=dot(V,L),sL=dot(T,L),sV=dot(T,V);float cd=cos(.5*abs(asin(clamp(sV,-1.,1.))-asin(clamp(sL,-1.,1.))));vec3 Lp=L-sL*T,Vp=V-sV*T;float cp=dot(Lp,Vp)*inversesqrt(dot(Lp,Lp)*dot(Vp,Vp)+1e-4);float ch=sqrt(clamp(.5+.5*cp,0.,1.));
 float n_=1.19/cd+.36*cd;float sh=.035;float B=rough*rough;vec3 S=vec3(0.);
 {float sa=sin(-2.*sh),ca=cos(-2.*sh);float shi=2.*sa*(ca*ch*sqrt(1.-sV*sV)+sa*sV);float M=gA(B*1.41421*ch+1e-3,sL+sV-shi);float N=.25*ch;float f=.0465+.9535*pow5(1.-sqrt(clamp(.5+.5*VL,0.,1.)));S+=M*N*f;}
 {float M=gA(B*.5+.02,sL+sV-sh);float a=1./n_;float h=ch*(1.+a*(.6-.8*cp));float f=.0465+.9535*pow5(1.-cd*sqrt(clamp(1.-h*h,0.,1.)));float Fp=(1.-f)*(1.-f);vec3 Tp=pow(C,vec3(.5*sqrt(clamp(1.-h*h*a*a,0.,1.))/cd));float N=exp(-3.65*cp-3.98);S+=M*N*Fp*Tp*back;}
 {float M=gA(B*2.,sL+sV-4.*sh);float f=.0465+.9535*pow5(1.-cd*.5);float Fp=(1.-f)*(1.-f)*f;vec3 Tp=pow(C,vec3(.8/cd));float N=exp(17.*cp-16.78);S+=M*N*Fp*Tp;}
 S*=thru;return max(S,0.);}
vec3 hairMS(vec3 L,vec3 V,vec3 T,vec3 C,vec3 thru){vec3 fN=normalize(V-T*dot(V,T));float w=(dot(fN,L)+1.)/(4.*PI);vec3 ct=pow(C/max(lum(C),1e-3),vec3(1.-clamp(lum(thru),0.,1.)));return sqrt(C)*w*ct*thru;}
`;
export function hairMat(E, { root, mid, tip, rad = .000075, px = .16, rough = .32, dens = 1, fat = false, spec = 1 } = {}) {
  const u = { uPts: { value: null }, uChunk: { value: null }, uRad: { value: rad }, uPx: { value: px }, uTaper: { value: 1 }, cR: { value: root }, cM: { value: mid }, cT: { value: tip }, uRough: { value: rough }, uDens: { value: dens }, uSpec: { value: spec } };
  const m = E.opaque({ vert: fat ? HF(false) : HV(false), u, side: THREE.DoubleSide, pre: HAIR_BSDF, frag: /* glsl */`
in vec3 vW,vT,vCn;in float vS,vId;uniform vec3 cR,cM,cT;uniform float uRough,uDens,uSpec;
void main(){vec3 T=normalize(vT),V=normalize(uCam-vW);uint h=uhash(uint(vId)*7u+3u);float r1=hf(h),r2=hf(uhash(h));
 vec3 C=mix(cR,cM,smoothstep(.0,.22,vS));C=mix(C,cT,smoothstep(.35,1.,vS)*.8);C*=mix(vec3(.62,.56,.50),vec3(1.12,1.12,1.10),r1);C=mix(C,C.gbr*.0+cT*1.1,step(.86,r2)*.4);C=clamp(C,.01,.93);
 T=normalize(T+(vec3(r1,r2,hf(uhash(h+5u)))-.5)*.10);vec3 c=vec3(0.);
 vec3 kx=mix(vec3(95.,150.,240.),vec3(30.,55.,110.),C.r)*uDens;
 {float d=keyOcc(vW+uKeyDir*.0009);vec3 th=exp(-d*kx);float dir=exp(-d*260.*uDens);c+=uKeyCol*(hairBSDF(uKeyDir,V,T,C,uRough,vec3(dir),.55)*1.8*uSpec+hairMS(uKeyDir,V,T,C,th)*.78);}
 for(int i=0;i<2;i++){float d=envOcc(i,vW+uEnvDir[i]*.0012);vec3 th=exp(-d*kx);float dir=exp(-d*260.*uDens);c+=uEnvCol[i]*(hairBSDF(uEnvDir[i],V,T,C,max(uRough,.38),vec3(dir),.8)*1.25*uSpec+hairMS(uEnvDir[i],V,T,C,th)*.80);c+=C*uEnvCol[i].g/PI*(vec3(1.)-th)*vec3(.20,.13,.085)*uSpec;}
 {float l=max(c.r,max(c.g,c.b));c*=min(1.,3.2/max(l,1e-4));}emit(c,vW);}` });
  m.userData.fat = fat;
  return m;
}
export function hairShadow(E, rad, tex, ch, fat) { return E.mat({ vert: fat ? HF(true) : HV(true), frag: 'out vec4 o;void main(){o=vec4(1.);}', u: { uPts: { value: tex }, uChunk: { value: ch }, uRad: { value: rad }, uPx: { value: 0 }, uTaper: { value: 1 } }, side: THREE.DoubleSide }); }
export function hairMesh(E, pack, { mat, step = 1, shStep = 3, shRad = .00016, kinds, noShadow } = {}) {
  const { pos, len, kind } = pack.attrs, fat = mat.userData.fat; let g; if (fat) g = strandFat(pos.a, len.a, step, kind?.a, kinds); else { pack.tex = pack.tex || pointTex(pos.a); mat.uniforms.uPts.value = pack.tex; g = strandGeo(len.a, step, kind?.a, kinds); mat.uniforms.uChunk.value = g.userData.chunk; }
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (!noShadow) { m.userData.shadow = ['hero', 'env']; const sg = m.userData.shadowGeo = fat ? strandFat(pos.a, len.a, shStep, kind?.a, kinds) : strandGeo(len.a, shStep, kind?.a, kinds); m.userData.shadowMat = hairShadow(E, shRad, pack.tex, sg.userData.chunk, fat); } return m;
}
