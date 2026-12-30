// 共通の光: 焼き込みの環境光（プローブ・頂点・床の地図）＋窓から入る朝日＋影の地図1枚＋部屋の映り込み。どの面も数回の読み取りで済む軽さにする
import * as T from 'three';
import { O, oklch } from './color.js';
export const SUN = new T.Vector3(.90, .36, .24).normalize(), v4 = (n, f = () => new T.Vector4()) => Array.from({ length: n }, f);
export const FL = { x0: -6.4, z0: -7.6, w: 12.8, d: 16, W: 320, H: 400 };
export const U = {
  uTime: { value: 0 }, uSun: { value: SUN }, uSunCol: { value: oklch(.90, .085, 72, 5.2 / Math.PI, 'キー(朝日)') }, uWarm: { value: 0 }, uShM: { value: new T.Matrix4() }, uShD: { value: null }, uShC: { value: null },
  uPr: { value: null }, uN3: { value: null }, uSn: { value: null }, uEnv: { value: null }, uEnvLod: { value: 8 }, uSH: { value: v4(3) },
  uFH: { value: null }, uFLm: { value: null }, uGm: { value: null }, uOcc: { value: v4(8, () => new T.Vector4(0, -50, 0, .01)) }, uHer: { value: new T.Vector4(0, 0, 0, .6) }, uRip: { value: v4(8, () => new T.Vector4(0, 0, -99, 0)) }, uLamp: { value: v4(6, () => new T.Vector4(0, -50, 0, 0)) }, uFar: { value: 0 }, uBg: { value: null }, uBgOn: { value: 0 }, uRnd: { value: 0 }, uVP: { value: new T.Matrix4() },
};
/* 灯りと足もとの影は、使っている分だけを前につめて渡す（画素ごとの繰り返しが、その数で終わる）。1コマに1回だけつめ直す */
const pack = (src, on) => { const v = v4(src.length), n = { value: 0 }; let t = -1; const go = () => { if (t === U.uTime.value) return; t = U.uTime.value; let k = 0; for (const q of src) if (on(q)) v[k++].copy(q); n.value = k; }; return [{ get value() { go(); return v; } }, { get value() { go(); return n.value; } }]; };
[U.uOccA, U.uOccN] = pack(U.uOcc.value, q => q.y > -40 && q.w > .02); [U.uLampA, U.uLampN] = pack(U.uLamp.value, q => q.w > 0);
export const COMMON = /* glsl */`
precision highp float;precision highp int;precision highp sampler3D;precision highp samplerCube;precision highp sampler2DShadow;
uniform float uTime,uWarm,uEnvLod,uRnd;uniform vec3 uSun,uSunCol;uniform mat4 uShM;uniform sampler2DShadow uShD;uniform sampler2D uShC,uSn;uniform sampler3D uPr,uN3;uniform samplerCube uEnv;uniform vec4 uSH[3],uOccA[8],uLampA[6];uniform int uOccN,uLampN;
float sat(float x){return clamp(x,0.,1.);}float sq(float x){return x*x;}float lum(vec3 c){return dot(c,vec3(.25,.65,.10));}
vec4 n3(vec3 p){return texture(uN3,p);}float hash1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
const vec3 G0=vec3(-5.0,.12,-6.6),G1=vec3(5.2,4.2,7.6),GN=vec3(20.,9.,24.);
/* 春が進むほど、照り返しは雪の青から花と若草のあたたかさへ */
vec3 warm(vec3 e){float l=lum(e);return mix(e,l*vec3(1.16,1.01,.86),uWarm*.62);}
/* 部屋の環境光: 1枚に2段で持ち、2回だけ読む。a=平均の色と赤のかたより、b=明るい方向と青のかたより（緑は、明るさの和が合うように決まる） */
vec3 irr(vec3 p,vec3 n){vec3 u=clamp((p-G0)/(G1-G0),0.,1.);u=(u*(GN-1.)+.5)/GN;u.z*=.5;vec4 a=textureLod(uPr,u,0.),b=textureLod(uPr,u+vec3(0.,0.,.5),0.);return warm(max(a.rgb+dot(b.xyz,n)*vec3(a.w,(1.-.25*a.w-.10*b.w)/.65,b.w),a.rgb*.12));}
/* 人物の環境光: 胸の位置のプローブを1つだけCPUで読む */
vec3 irrH(vec3 n){vec4 k=vec4(1.,2.*n);return warm(max(vec3(dot(uSH[0],k),dot(uSH[1],k),dot(uSH[2],k)),vec3(uSH[0].x,uSH[1].x,uSH[2].x)*.15));}
vec3 envR(vec3 p,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,8.3),c=vec3(0.,1.7,.6);vec3 t=max((hi-p)/d,(lo-p)/d);float k=min(t.x,min(t.y,t.z));return warm(textureLod(uEnv,p+d*max(k,0.)-c,uEnvLod*(1.-sq(1.-rough))).rgb);}
float arch2(float u,float y,float w,float s,float c){u=abs(u);return y<s?u-w:length(vec2(u+c,y-s))-w-c;}
/* 窓の形に入る朝日。遠いほど縁がやわらぐ */
float winM_(vec3 p){float t=(6.02-p.x)/uSun.x;if(t<0.)return 0.;vec3 q=p+uSun*t;float a=arch2(q.z<.05?q.z+2.95:q.z-3.05,q.y,2.35,1.55,1.),pen=.09+.020*t,m=smoothstep(pen,-pen,a);if(m<=0.)return 0.;float ry=fract(q.y/.29),row=smoothstep(0.,.10+.05*t,min(ry,1.-ry));vec4 n=n3(vec3(q.z*.17,q.y*.42,.61));return m*(.60+.72*n.x)*mix(.86,1.,row);}
/* 同じ画素の中で、3cm以内の点をもう一度きかれたら、前の答えを返す（氷は同じ点を3回きく） */
vec3 wmP_=vec3(1e4);float wmV_=0.;float winMask(vec3 p){vec3 d=p-wmP_;if(dot(d,d)>.0009){wmP_=p;wmV_=winM_(p);}return wmV_;}
/* 影: 赤緑青=さえぎる物を抜けた光の色（氷は水色、ほかは黒） */
vec3 shadow(vec3 p,float r){vec4 c=uShM*vec4(p,1.);vec3 q=c.xyz*.5+.5;if(q.x<.004||q.y<.004||q.x>.996||q.y>.996)return vec3(1.);q.z-=.0012;vec2 e=r/vec2(1536.,1024.);vec2 f=e*vec2(.85,.34),g=e*vec2(-.34,.85);float s=(texture(uShD,vec3(q.xy+f,q.z))+texture(uShD,vec3(q.xy-f,q.z))+texture(uShD,vec3(q.xy+g,q.z))+texture(uShD,vec3(q.xy-g,q.z)))*.25;if(s>.999)return vec3(1.);return mix(texture(uShC,q.xy).rgb,vec3(1.),s);}
vec3 sunLight(vec3 p,float r){float m=winMask(p);if(m<=.002)return vec3(0.);return uSunCol*m*shadow(p,r);}
vec3 sunNoSh(vec3 p){return uSunCol*winMask(p);}
float occl(vec3 p,vec3 n){float o=1.;for(int i=0;i<uOccN;i++){vec4 s=uOccA[i];vec3 d=s.xyz-p;float l2=dot(d,d),r2=s.w*s.w;if(l2>r2*30.)continue;float l=sqrt(l2);o*=1.-.60*r2/max(l2,r2)*sat(dot(n,d)/l*.8+.35);}return o;}
const vec3 SHADOWC=${O(.36, .09, 285)};
vec3 aoTint(vec3 e,float ao){return e*mix(SHADOWC*(1.2+1.9*ao),vec3(1.),ao*.55+.45*ao*ao)*mix(vec3(.93,.95,1.16),vec3(1.),sat(lum(e)*.9));}
/* ひかりのしずくが周りを照らす灯り */
vec3 lamps(vec3 p,vec3 n){float s=0.;for(int i=0;i<uLampN;i++){vec4 l=uLampA[i];vec3 d=l.xyz-p;float r2=dot(d,d)+1e-4;s+=l.w*sat(dot(n,d)*inversesqrt(r2)*.7+.3)/(1.+r2*5.);}return s*${O(.88, .11, 78, 1.5)};}
float F_S(float f0,float c){c=1.-c;float k=c*c;return f0+(1.-f0)*k*k*c;}
float specB(vec3 n,vec3 v,vec3 l,float rough){vec3 h=normalize(v+l);float a=rough*rough,a2=a*a,nh=sat(dot(n,h)),d=nh*nh*(a2-1.)+1.;return min(a2/(d*d)*.06*sat(dot(n,l)*4.),6.);}
/* 奥と手前の大窓が輪郭を縁取る光 */
vec3 rimW(vec3 n,vec3 v){float k=smoothstep(-.35,.45,-dot(v,vec3(0.,0.,1.))*sign(n.z)*abs(n.z));return ${O(.95, .022, 215)}*pow(1.-sat(dot(n,v)),2.6)*.9;}
`;
/* 本描画は c/(1+max) に縮めて書く: 明るい窓を背にした輪郭が、MSAAの平均後もなめらかに残る。戻すのは post.js */
const ENC = (f, tr) => f.replace(/void main\(\)/, 'void shade_()') + '\nuniform float uEnc;void main(){shade_();vec3 c=max(oC.rgb,vec3(0.));if(uEnc>.5)c=c/(1.+max(c.r,max(c.g,c.b)));oC.rgb=c;' + (tr ? '' : 'oC.a=min(1./gl_FragCoord.w/30.,1.);') + '}'; /* 不透明な物の透明度の欄には、奥行きを書く（光の筋が使う） */
export const ENCU = { value: 0 };
export function mat(o) {
  const u = {}; for (const k in U) u[k] = U[k]; u.uEnc = ENCU; Object.assign(u, o.uniforms || {});
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: COMMON + (o.vs || ''), fragmentShader: COMMON + 'layout(location=0) out highp vec4 oC;\n' + (o.raw ? o.fs : ENC(o.fs, o.transparent)), side: o.side ?? T.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent, ...(o.transparent ? { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: o.add ? T.OneFactor : T.SrcAlphaFactor, blendDst: o.add ? T.OneMinusSrcColorFactor : T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } : {}), defines: o.defines || {}, polygonOffset: !!o.po, polygonOffsetFactor: o.po || 0, polygonOffsetUnits: o.po || 0 });
}
export const shadowMat = (vs, uniforms, ice, side = T.DoubleSide) => mat({ raw: 1, side, uniforms, vs, fs: `void main(){oC=vec4(${ice ? O(.80, .075, 215, .82) : O(.10, .03, 285, .2)},1.);}` });
export function noise3() { // 周期3Dノイズ 64^3
  const N = 64, d = new Uint8Array(N ** 3 * 4); let s = 1234567; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296, S = t => t * t * t * (t * (t * 6 - 15) + 10);
  const oct = P => { const l = Float32Array.from({ length: P ** 3 }, rnd), o = new Float32Array(N ** 3); let k = 0; for (let z = 0; z < N; z++) { const fz = z / N * P, Z = fz | 0, tz = S(fz - Z), Z1 = (Z + 1) % P; for (let y = 0; y < N; y++) { const fy = y / N * P, Y = fy | 0, ty = S(fy - Y), Y1 = (Y + 1) % P; for (let x = 0; x < N; x++) { const fx = x / N * P, X = fx | 0, tx = S(fx - X), X1 = (X + 1) % P, g = (a, b, c) => l[(c * P + b) * P + a], a = g(X, Y, Z) * (1 - tx) + g(X1, Y, Z) * tx, b = g(X, Y1, Z) * (1 - tx) + g(X1, Y1, Z) * tx, c = g(X, Y, Z1) * (1 - tx) + g(X1, Y, Z1) * tx, e = g(X, Y1, Z1) * (1 - tx) + g(X1, Y1, Z1) * tx; o[k++] = (a * (1 - ty) + b * ty) * (1 - tz) + (c * (1 - ty) + e * ty) * tz; } } } return o; };
  for (let c = 0; c < 4; c++) { const o = new Float32Array(N ** 3); for (const [P, w] of c == 3 ? [[32, 1]] : c == 2 ? [[16, .5], [32, .5]] : [[4, .5], [8, .28], [16, .15], [32, .07]]) { const q = oct(P); for (let i = 0; i < o.length; i++) o[i] += q[i] * w; } let lo = 9, hi = -9; for (const v of o) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < o.length; i++) d[i * 4 + c] = (o[i] - lo) / (hi - lo) * 255; }
  const t = new T.Data3DTexture(d, N, N, N); t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
export function snowTex() { // 雪の細かな凹凸: RG=傾き B=高さ A=きらめきの種。くり返しは約1m
  const N = 512, h = new Float32Array(N * N); let s = 777; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296, S = t => t * t * (3 - 2 * t);
  for (const [P, w] of [[6, .9], [13, .75], [29, .55], [61, .40], [127, .30], [256, .20]]) { const l = Float32Array.from({ length: P * P }, rnd); for (let y = 0; y < N; y++) { const fy = y / N * P, Y = fy | 0, ty = S(fy - Y), Y1 = (Y + 1) % P; for (let x = 0; x < N; x++) { const fx = x / N * P, X = fx | 0, tx = S(fx - X), X1 = (X + 1) % P; h[y * N + x] += w / P * 6 * ((l[Y * P + X] * (1 - tx) + l[Y * P + X1] * tx) * (1 - ty) + (l[Y1 * P + X] * (1 - tx) + l[Y1 * P + X1] * tx) * ty); } } }
  const d = new Uint8Array(N * N * 4), at = (x, y) => h[((y + N) % N) * N + (x + N) % N]; let lo = 1e9, hi = -1e9; for (const v of h) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, k = 26; d[i] = Math.max(0, Math.min(255, 128 + (at(x - 1, y) - at(x + 1, y)) * k * 127)); d[i + 1] = Math.max(0, Math.min(255, 128 + (at(x, y - 1) - at(x, y + 1)) * k * 127)); d[i + 2] = (at(x, y) - lo) / (hi - lo) * 255; d[i + 3] = rnd() * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
export const halfTex = (a, w, h, f = T.RGBAFormat) => { const t = new T.DataTexture(a, w, h, f, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
export const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
