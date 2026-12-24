// 全マテリアル共通の照明: 焼き込み(頂点/テクスチャ/プローブSH) + 直射(暖色キー) + PMREM反射
import * as T from 'three';
import { O, oklch } from './color.js';
export const SUN = new T.Vector3(.90, .36, .24).normalize();
export const U = { // 共有 uniform
  uTime: { value: 0 }, uSun: { value: SUN }, uSunCol: { value: oklch(.90, .085, 72, 5.2 / Math.PI, 'キー(朝日)') },
  uShOp: { value: null }, uShTr: { value: null }, uShTc: { value: null }, uTreC: { value: new T.Vector4(0, 0, 0, 0) }, uHush: { value: 0 }, uWet: { value: new T.Vector2(0, 0) }, uShIce: { value: null }, uShM: { value: new T.Matrix4() }, uShTexel: { value: 1 / 2048 },
  uPrR: { value: null }, uPrG: { value: null }, uPrB: { value: null }, uEnv: { value: null }, uEnvLod: { value: 8 }, uN3: { value: null },
  uPxA: { value: .001 }, uRefr: { value: null }, uRefD: { value: null }, uBack: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uPass: { value: 1 }, uEnc: { value: 0 }, uMirP: { value: new T.Vector3() }, uVP: { value: new T.Matrix4() },
  uOcc: { value: Array.from({ length: 10 }, () => new T.Vector4(0, -50, 0, .01)) }, uOccK: { value: new Float32Array(10) },
  uCtT: { value: null }, uCtP: { value: [new T.Vector3(), new T.Vector3(), new T.Vector3()] }, uWaterT: { value: null }, uPlA: { value: null }, uMir: { value: null }, uMirM: { value: new T.Matrix4() }, uHem: { value: new T.Vector4(0, 0, .6, 0) }, uKnee: { value: [new T.Vector4(), new T.Vector4()] }, uSwg: { value: new T.Vector3() }, uHr: { value: Array.from({ length: 8 }, () => new T.Vector4(.6, .6, .6, .6)) }, uTrT: { value: null }, uFlT: { value: null }, uFH: { value: null }, uHnd: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -50, 0, .03)) }, uPad: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, .1, 0)) }, uPadR: { value: Array.from({ length: 5 }, () => new T.Vector4(1, 0, 1, 0)) }, uRip: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0)) },
};
export const COMMON = /* glsl */`
precision highp float; precision highp sampler3D; precision highp samplerCube;
#define PI 3.14159265
#ifdef TREE
#define SHMAP uShTr
#define TRSH 1.
#else
#define SHMAP uShOp
#define TRSH (in_?treeSh(p,q.xy):1.)
#endif
uniform float uEnc,uHush;uniform vec2 uWet; uniform vec3 uMirP; uniform vec2 uRes; uniform float uTime; uniform vec3 uSun,uSunCol; uniform sampler2D uShOp,uShIce,uShTr,uShTc;uniform vec4 uTreC; uniform mat4 uShM; uniform float uShTexel;
uniform sampler3D uPrR,uPrG,uPrB,uN3; uniform samplerCube uEnv; uniform float uEnvLod; uniform vec4 uOcc[10]; uniform float uOccK[10];
float sat(float x){return clamp(x,0.,1.);} float sq(float x){return x*x;} float lum(vec3 c){return dot(c,vec3(.25,.65,.10));}
vec4 n3(vec3 p){return texture(uN3,p);}
/* 1画素が覆う実寸(m): 画面微分(fwidth)は、縁の補間のずれと計算誤差で画素ごとにばらつき、しきい値を通すと砂嵐に見える。距離と面の傾きから求める */
uniform float uPxA;float pxm(vec3 p,vec3 n){vec3 d=cameraPosition-p;float l=length(d);return l*uPxA*(.8+.8/max(abs(dot(normalize(n),d/l)),.12));}
float hash1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// 環境光: 焼き込みプローブ（SH L1）→ E/π
const vec3 G0=vec3(-5.0,.12,-6.6),G1=vec3(5.2,4.2,6.4),GN=vec3(20.,9.,24.);
void probe(vec3 p,out vec4 r,out vec4 g,out vec4 b){vec3 u=clamp((p-G0)/(G1-G0),0.,1.);u=(u*(GN-1.)+.5)/GN;r=texture(uPrR,u);g=texture(uPrG,u);b=texture(uPrB,u);}
vec3 irr(vec3 p,vec3 n){vec4 r,g,b;probe(p,r,g,b);vec4 k=vec4(1.,2.*n);return max(vec3(dot(r,k),dot(g,k),dot(b,k)),vec3(r.x,g.x,b.x)*.12);}
float ffill(vec3 p){return 1.+.62*smoothstep(1.0,4.2,p.z);} /* 広間の手前側で人物に返る、雪の床からの明るい照り返し（作っていない手前の壁のぶん、焼いた光が暗い） */
vec3 irrAvg(vec3 p){vec4 r,g,b;probe(p,r,g,b);return vec3(r.x,g.x,b.x);}
// PMREM（three 0.188: キューブ, lod=maxLod*(1-(1-rough)^2)）。箱視差補正つき
vec3 envR(vec3 p,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5),c=vec3(0.,1.7,.6);vec3 t=max((hi-p)/d,(lo-p)/d);float k=min(t.x,min(t.y,t.z));vec3 q=p+d*max(k,0.)-c;return textureLod(uEnv,q,uEnvLod*(1.-sq(1.-rough))).rgb;}
vec3 envFar(vec3 d,float rough){return textureLod(uEnv,d,uEnvLod*(1.-sq(1.-rough))).rgb;}
// 朝日: 氷の窓を抜けた直射（窓の形は解析式、氷レンガの濃淡つき）
float arch2(float u,float y,float w,float s,float c){if(y<s)return abs(u)-w;float R=w+c;return max(length(vec2(u+c,y-s))-R,length(vec2(u-c,y-s))-R);}
float winMask(vec3 p){float t=(6.02-p.x)/uSun.x;if(t<0.)return 0.;vec3 q=p+uSun*t;float a=min(arch2(q.z+2.95,q.y,2.35,1.55,1.),arch2(q.z-3.05,q.y,2.35,1.55,1.));float pen=.09+.020*t;float m=smoothstep(pen,-pen,a);if(m<=0.)return 0.;
 float ry=fract(q.y/.29),row=smoothstep(0.,.10+.05*t,min(ry,1.-ry));float k=.55+.75*n3(vec3(q.z*.17,q.y*.55,.61)).x+.25*(n3(vec3(q.z*.6,q.y*1.3,.23)).y-.5);
 float ca=n3(vec3(q.yz*.21,.3)).x+n3(vec3(q.yz*.47,.7)).y;ca=pow(sat(1.-abs(ca-1.)*3.2),3.);
 return m*k*mix(.86,1.,row)*(.94+.22*ca);}
float ign(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));} // 交互勾配ノイズ: 隣の画素と散らばり方が補い合い、影のぼけが粒にならない（Jimenez 2014）
/* 2x2画素で分担: 4画素が90度ずつ違う向きで影を読み、微分で互いの値を借りて平均する（読む回数は同じまま、実質4倍の点数になる） */
#ifndef VERT
#ifndef THIN
#define SHN (gQn<.5?30:12)
#endif
#endif
#ifndef SHN
#define SHN 12
#endif
#ifdef VERT
/* 頂点で影を読む時: 画素の情報が無いので、回転なしの決まった並びで読む */vec2 qRot(float k){return vec2(.4+k,.5);}float qAvg(float s){return sat(s);}
#elif defined(THIN)
/* 毛のように画素ごとに面が変わる物: 隣の画素から値を借りない */vec2 qRot(float k){float a=ign(gl_FragCoord.xy+k);return vec2(a*6.283,fract(a*7.13+.5));}float qAvg(float s){return sat(s);}
#else
float gQn=1.;/* 0にすると画素ごとに散らさず、点数を増やして読む。肌では、散らした粒が布の織り目に見えるため */vec2 qRot(float k){if(gQn<.5)return vec2(.4+k,.5);vec2 f=floor(gl_FragCoord.xy),h=floor(f*.5),q=f-h*2.;float i=q.x+q.y*2.;return vec2((ign(h+k)+i*.25)*6.283,(i+.5)*.25);}float qAvg(float s){vec2 q=step(.5,fract(gl_FragCoord.xy*.5))-.5;s-=dFdx(s)*q.x;s-=dFdy(s)*q.y;return sat(s);}
#endif

/* 桜の影: 氷の窓でやわらいだ朝日なので、幹から離れるほど大きくぼける。枝と花の覆いを地図に焼き、縮小した段から読む（浅い角度で見ても縞や粒にならない） */
float treeSh(vec3 p,vec2 u){if(uTreC.w<.5)return 1.;float d=dot(uTreC.xz-p.xz,vec2(.9662,.2577));if(d<-.05)return 1.;float l=mix(.6,2.0,sat(d/3.6)),e=exp2(l)*.8/1024.;float c=textureLod(uShTc,u,l).r*.28+(textureLod(uShTc,u+vec2(e,e*.4),l).r+textureLod(uShTc,u+vec2(-e*.4,e),l).r+textureLod(uShTc,u+vec2(-e,-e*.4),l).r+textureLod(uShTc,u+vec2(e*.4,-e),l).r)*.18;return 1.-.88*c*smoothstep(-.05,.03,d);}
float shOpaque(vec3 p,float r){vec4 c=uShM*vec4(p,1.);vec3 q=c.xyz/c.w*.5+.5;bool in_=q.x>.002&&q.y>.002&&q.x<.998&&q.y<.998;/* 地図の外でも途中で抜けない: 隣の画素と値を貸し借りするので、抜けると境に線が出る */vec2 qr=qRot(0.);float a=qr.x;float s=0.,iw=1./(.00010*r+.00004);int N=SHN;float fN=float(N);
 if(in_)for(int i=0;i<N;i++){float f=sqrt((float(i)+qr.y)/fN),g=a+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g))*f*r*uShTexel;s+=sat((textureLod(SHMAP,q.xy+o,0.).r-(q.z-.0009-.0004*f*r*.3))*iw+1.);}else s=fN;return qAvg(s/fN)*TRSH;}
// 氷の影: 光を通すので真っ暗にせず、青みを帯びて薄まり、縁に集光のすじ
vec3 shIce(vec3 p){vec4 c=uShM*vec4(p,1.);vec3 q=c.xyz/c.w*.5+.5;bool in_=q.x>.01&&q.y>.01&&q.x<.99&&q.y<.99;float z=c.z/c.w*14.;vec2 th=vec2(0.);vec2 qr=qRot(7.);float a=qr.x;
 if(in_)for(int i=0;i<7;i++){float f=sqrt((float(i)+qr.y)/7.),g=a+float(i)*2.39996;vec2 t=textureLod(uShIce,q.xy+vec2(cos(g),sin(g))*f*3.5*uShTexel,0.).rg;float near=-t.x;if(t.y>-90.&&z>near+.02)th+=vec2(max(min(t.y,z)-near,0.),1.);}
 
#ifndef THIN
{vec2 q=step(.5,fract(gl_FragCoord.xy*.5))-.5;th-=dFdx(th)*q.x;th-=dFdy(th)*q.y;th=max(th,vec2(0.));}
#endif
float w=min(th.y/7.,1.);if(w<=0.)return vec3(1.);float d=th.x/7.;vec3 pw=p+(n3(p*.31+.2).xyz-.5)*.5;float bl=n3(pw*.43).y;vec3 pr=vec3(n3(pw*.9).x,n3(pw*.9+vec3(.004,.0025,.005)).x,n3(pw*.9+vec3(.008,.005,.010)).x);/* 凹凸のある氷を抜けた光: 幅も明るさも場所で変わる、やわらかな光だまり。色の分かれはごく淡く */ vec3 ca=pow(clamp(1.-abs(pr-.5)*mix(6.5,2.6,smoothstep(.35,.65,bl)),0.,1.),vec3(1.7));return mix(vec3(1.),exp(-d*vec3(.92,.46,.24))*(.80+.42*ca*mix(1.,.6,smoothstep(.35,.65,bl))),w);}
vec3 sunLight(vec3 p,float r){float m=winMask(p);if(m<=.001)return vec3(0.);return uSunCol*m*shOpaque(p,r)*shIce(p);}
// 動く物（プリンセス・彫刻）の接触影: 球近似の解析遮蔽。影色は暗い青紫へ寄せる
// 奥の大窓（面光源）が輪郭に回り込む光
vec3 backWin(vec3 p,vec3 n,vec3 v){vec3 L=vec3(clamp(p.x,-1.6,1.6),2.5,-7.2)-p;float d2=dot(L,L);L/=sqrt(d2);return ${O(.95, .022, 215)}*3.3*(26./(d2+26.))*pow(1.-sat(dot(n,v)),2.4)*smoothstep(-.45,.45,dot(n,L))*sat(dot(-v,L)*.75+.35);}
float occl(vec3 p,vec3 n){float o=1.;for(int i=0;i<10;i++){vec4 s=uOcc[i];vec3 d=s.xyz-p;float l2=dot(d,d),r2=s.w*s.w;if(l2>r2*36.)continue;float l=sqrt(l2);float c=dot(n,d)/l;float k=r2/max(l2,r2);o*=1.-uOccK[i]*k*sat(c*.8+.35);}return o;}
const vec3 SHADOWC=${O(.36, .09, 285, 1.0)};
vec3 aoTint(vec3 e,float ao){return e*mix(SHADOWC*(1.2+1.9*ao),vec3(1.),ao*.55+.45*ao*ao)*mix(vec3(.93,.95,1.16),vec3(1.),sat(lum(e)*.9));}
float D_GGX(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_S(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
float F_S(float f0,float c){return f0+(1.-f0)*pow(1.-c,5.);}
float specB(vec3 n,vec3 v,vec3 l,float rough,float f0){vec3 h=normalize(v+l);float a=rough*rough;return D_GGX(sat(dot(n,h)),a)*V_S(abs(dot(n,v))+1e-4,sat(dot(n,l)),a)*F_S(f0,sat(dot(v,h)))*sat(dot(n,l))*PI;}
`;
// 本描画だけ c/(1+max) に可逆圧縮して書き、MSAA の平均後に post で戻す（明るい窓を背にした輪郭がギザつかない）
// 極細の三角形では補間が破綻し、まれに1標本だけ数でない値になる（白い壁に黒い点が出る）。その標本は淡い氷色に置き換える。最適化に消されないようビット列で判定
const ENC = f => f.replace(/void main\(\)/, 'void shade_()') + '\n#ifdef UND\nuniform mat4 uVP;uniform float uPass;\n#endif\nvoid main(){\n#ifdef UND\n{/* 奥にある針状の三角形の奥行きが狂って、手前へ突き抜けた標本を捨てる */vec4 a=uVP*vec4(vP,1.),b=uVP*vec4(vP+normalize(cameraPosition-vP)*UND,1.);if(uPass>.5&&gl_FragCoord.z<b.z/b.w*.5+.5)discard;}\n#endif\nshade_();if(any(equal(floatBitsToUint(oC.rgb)&uvec3(0x7f800000u),uvec3(0x7f800000u)))){\n#ifdef UND\ndiscard;\n#endif\noC=vec4(.3,.34,.4,1.);}if(uEnc>.5){vec3 c=max(oC.rgb,vec3(0.));oC.rgb=c/(1.+max(c.r,max(c.g,c.b)));}else if(uEnc<-.5){/* 水鏡の絵: アルファに「水面からの近さ」を入れる（視線が水面を通る奥行きは画面上で逆数が一次式） */vec2 q=gl_FragCoord.xy/(uRes*.5)*2.-1.;float iz=max(uMirP.x*q.x+uMirP.y*q.y+uMirP.z,1e-3);oC.a=1.+exp(-max(iz/gl_FragCoord.w-1.,0.)/iz*7.);}}';
// 受け渡す値はすべて centroid 補間にする: 縁の画素で三角形の外へはみ出した値（ひだの縁の白黒の点線）を防ぐ。床だけは微分の滑らかさを優先して普通の補間
const CEN = (s, q, on) => on ? s.replace(new RegExp('(^|[;}\\n])(\\s*)' + q + ' (vec[234]|float) ', 'g'), '$1$2centroid ' + q + ' $3 ') : s;
// 確認用のソフトウェア描画だけの対策（und=許す奥行きのずれ m）: 1画素より細い三角形の奥行きが計算誤差で狂い、体の内側の面が手前へ突き抜けて「そばかす」や「砂粒」に見える。描く位置と奥行きが食い違う標本を捨てる（iPad の GPU では起きないので、何も足さない）
export const SWR = (() => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), s = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); return /swiftshader|llvmpipe|software/i.test(s); } catch (_) { return false; } })();
export function mat(o) {
  if (o.und && SWR) o.defines = { ...(o.defines || {}), UND: typeof o.und == 'string' ? o.und : o.und.toFixed(4) };
  const cen = !(o.defines && o.defines.FLOORM);
  const u = {}; for (const k in U) u[k] = U[k]; Object.assign(u, o.uniforms || {});
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: (o.vsun ? '#define VERT 1\n#define THIN 1\n' + COMMON : 'precision highp float;precision highp sampler2D;uniform float uTime;\n') + CEN(o.vs, 'out', cen), fragmentShader: COMMON + 'layout(location=0) out highp vec4 oC;\n' + ENC(CEN(o.fs, 'in', cen)), side: o.side ?? T.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, blending: o.blending ?? T.NormalBlending, blendSrc: o.blendSrc ?? T.SrcAlphaFactor, blendDst: o.blendDst ?? T.OneMinusSrcAlphaFactor, defines: o.defines || {} });
  m.uniformsNeedUpdate = true; return m;
}
export function makeNoise3() { // 周期 3Dノイズ 64^3 RGBA（R,G:滑らかな値ノイズ B:細かい A:点状の泡）
  const N = 64, d = new Uint8Array(N * N * N * 4); let s = 1234567; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const lat = {}; const L = (P, c) => lat[P + '_' + c] ||= Float32Array.from({ length: P ** 3 }, rnd);
  const S = t => t * t * t * (t * (t * 6 - 15) + 10);
  const oct = (P, c) => { const l = L(P, c), o = new Float32Array(N ** 3); let k = 0; for (let z = 0; z < N; z++) { const fz = z / N * P, Z = fz | 0, tz = S(fz - Z), Z1 = (Z + 1) % P; for (let y = 0; y < N; y++) { const fy = y / N * P, Y = fy | 0, ty = S(fy - Y), Y1 = (Y + 1) % P; for (let x = 0; x < N; x++) { const fx = x / N * P, X = fx | 0, tx = S(fx - X), X1 = (X + 1) % P; const g = (a, b, c) => l[(c * P + b) * P + a];
    const a = g(X, Y, Z) * (1 - tx) + g(X1, Y, Z) * tx, b = g(X, Y1, Z) * (1 - tx) + g(X1, Y1, Z) * tx, c = g(X, Y, Z1) * (1 - tx) + g(X1, Y, Z1) * tx, e = g(X, Y1, Z1) * (1 - tx) + g(X1, Y1, Z1) * tx; o[k++] = (a * (1 - ty) + b * ty) * (1 - tz) + (c * (1 - ty) + e * ty) * tz; } } } return o; };
  const A = [[4, .5], [8, .28], [16, .15], [32, .07]]; const ch = [0, 1, 2].map(c => { const o = new Float32Array(N ** 3); (c == 2 ? [[16, .5], [32, .5]] : A).forEach(([P, w]) => { const q = oct(P, c); for (let i = 0; i < o.length; i++) o[i] += q[i] * w; }); let lo = 9, hi = -9; for (const v of o) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return o.map(v => (v - lo) / (hi - lo)); });
  const bub = new Float32Array(N ** 3); for (let k = 0; k < 170; k++) { const cx = rnd() * N, cy = rnd() * N, cz = rnd() * N, r = 1.1 + rnd() * 1.6; for (let z = -3; z <= 3; z++) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const X = Math.floor(cx) + x, Y = Math.floor(cy) + y, Z = Math.floor(cz) + z; const q = Math.hypot(X - cx, Y - cy, Z - cz); const v = Math.max(0, 1 - q / r); const i = ((Z + N) % N * N + (Y + N) % N) * N + (X + N) % N; bub[i] = Math.max(bub[i], v); } }
  for (let i = 0; i < N ** 3; i++) { d[i * 4] = ch[0][i] * 255; d[i * 4 + 1] = ch[1][i] * 255; d[i * 4 + 2] = ch[2][i] * 255; d[i * 4 + 3] = bub[i] * 255; }
  const t = new T.Data3DTexture(d, N, N, N); t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function halfTex(a, w, h) { const t = new T.DataTexture(a, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }

// 格子 c ごとに頂点を1つの代表へまとめた粗い索引（影・裏面・屈折の下絵用。頂点データは共有）
export function lodIndex(geo, c, keep) {
  const p = geo.attributes.position.array, ix = geo.index.array, N = geo.attributes.normal && geo.attributes.normal.array, map = new Map(), rep = new Uint32Array(p.length / 3), o = [];
  for (let i = 0; i < rep.length; i++) { if (keep && keep(p, i * 3)) { rep[i] = i; continue; } const k = (Math.floor(p[i * 3] / c) + 2048) * 16777216 + (Math.floor(p[i * 3 + 1] / c) + 2048) * 4096 + Math.floor(p[i * 3 + 2] / c) + 2048, r = map.get(k); if (r === undefined) { map.set(k, i); rep[i] = i; } else rep[i] = r; }
  for (let t = 0; t < ix.length; t += 3) { const a = rep[ix[t]], b = rep[ix[t + 1]], d = rep[ix[t + 2]]; if (a == b || b == d || d == a) continue;
    if (N) { // まとめた結果、裏返ってしまった三角形は向きを直す（氷の裏面に点々と穴が出るのを防ぐ）
      const A = a * 3, B = b * 3, C = d * 3, ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[C] - p[A], vy = p[C + 1] - p[A + 1], vz = p[C + 2] - p[A + 2];
      if ((uy * vz - uz * vy) * (N[A] + N[B] + N[C]) + (uz * vx - ux * vz) * (N[A + 1] + N[B + 1] + N[C + 1]) + (ux * vy - uy * vx) * (N[A + 2] + N[B + 2] + N[C + 2]) < 0) { o.push(a, d, b); continue; }
    }
    o.push(a, b, d); }
  return new T.BufferAttribute(new Uint32Array(o), 1);
}
