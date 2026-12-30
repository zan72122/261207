// 静物：焼き付け済みの世界を読みこんで描く
import * as THREE from 'three';
import { G, COMMON, SHADOW, BRDF, INDOOR } from './light.js';
const A = 'assets/';
const prog = { n: 0, total: 1, cb: null }; export const onProgress = f => { prog.cb = f; };
const step = () => { prog.n++; prog.cb && prog.cb(prog.n / prog.total); };
export async function bmp(url) { const b = await (await fetch(A + url)).blob(); const i = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); step(); return i; }
export async function bin(url) { const r = await fetch(A + url); const s = r.body.pipeThrough(new DecompressionStream('gzip')); const b = await new Response(s).arrayBuffer(); step(); return b; }
export const mem = { tex: 0, list: [] };
function note(n, bytes) { mem.tex += bytes; mem.list.push([n, bytes]); }
export async function tex2D(url, renderer, { mip = true, aniso = 1, wrap = false } = {}) {
  const im = await bmp(url), t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = aniso; t.colorSpace = THREE.NoColorSpace; if (wrap) t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; note(url, im.width * im.height * 4 * (mip ? 4 / 3 : 1)); renderer.initTexture(t); im.close && im.close(); return t;
}
// 素材は2枚の配列テクスチャにまとめ、静物ぜんぶを一つのシェーダで描く
async function texArray(files, renderer, srgb, aniso) {
  const gl = renderer.getContext(), N = 1024, n = files.length, lv = 11, t = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(T, t); gl.texStorage3D(T, lv, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, N, N, n); gl.bindTexture(T, null);
  await Promise.all(files.map(async (f, i) => { const im = await bmp('tex/' + f); gl.bindTexture(T, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage3D(T, 0, 0, 0, i, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.bindTexture(T, null); im.close && im.close(); }));
  gl.bindTexture(T, t); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(T, e.TEXTURE_MAX_ANISOTROPY_EXT, aniso); gl.bindTexture(T, null); renderer.resetState();
  const o = new THREE.DataArrayTexture(null, N, N, n); const p = renderer.properties.get(o); p.__webglTexture = t; p.__webglInit = true; o.version = 0; p.__version = 0; note(srgb ? '素材(色)' : '素材(法線・粗さ)', N * N * 4 * 4 / 3 * n); return o;
}
// ライトマップの復号と、法線マップ・動く物の影・灯籠の向きを足す共通部
const LM = /* glsl */`
uniform sampler2D uLD,uLN,uL0,uL1,uL2; uniform vec4 uLS; uniform float uZone,uDayGain;
struct Lit{vec3 amb;float sun,moon;vec3 lamp;float lampI;};
Lit bakedLight(vec2 uv,float x){Lit o;vec3 m0=texture2D(uL0,uv).rgb;vec2 sv=clamp((m0.rg-.012)*1.0122,0.,1.);o.sun=sv.x;o.moon=sv.y;o.amb=vec3(0.);
 if(uDayTint.r>.001)o.amb+=cub(texture2D(uLD,uv).rgb)*uLS.x*uDayTint*uDayGain;
 if(uNgtTint.r>.001)o.amb+=cub(texture2D(uLN,uv).rgb)*uLS.y*uNgtTint;
 float l=0.;if(uLampA.x+uLampA.y+uLampA.z+uLampA.w+uLampB.x+uLampB.y+uLampB.z+uLampB.w>.001){vec3 m1=cub(texture2D(uL1,uv).rgb),m2=cub(texture2D(uL2,uv).rgb);l=(m0.b*m0.b*m0.b*uLampA.x+dot(m1,uLampA.yzw)+m2.r*(x<0.?uLampB.x:uLampB.w)+m2.g*uLampB.y+m2.b*uLampB.z)*uLS.z;}
 l=lsoft(l);o.lampI=l;o.lamp=uLampC*l;return o;}
`;
const LAMPDIR = /* glsl */`
vec3 lampDir(vec3 p){vec3 s=vec3(0.,.02,0.);for(int i=0;i<8;i++){float w=i<4?uLampA[i]:uLampB[i-4];if(w>.001){vec3 d=uLampP[i].xyz-p;float q=dot(d,d);if(q<220.)s+=d*(w/(q*sqrt(q)+.05));}}return s;}
`;
const SURF = /* glsl */`
float bodyOcc(vec3 p,vec3 n){float o=1.;for(int i=0;i<6;i++){vec4 s=uOcc[i];if(s.w<=0.)continue;vec3 d=s.xyz-p;float q=dot(d,d);if(q<s.w*s.w*22.){float c=clamp(dot(n,d)/sqrt(q)*.75+.25,0.,1.);o*=1.-min(.82,c*s.w*s.w/(q+s.w*s.w*.12));}}return o;}
// 遠くの羊の影：影の画像は姫のまわりだけなので、球で近似して地面へ落とす
float orbSh(vec3 p,vec3 l){float o=1.;for(int i=2;i<5;i++){vec4 s=uOcc[i];if(s.w<=0.||p.y>s.y+.1)continue;vec2 d=s.xz-p.xz;if(dot(d,d)>9.)continue;float m=max(s.y-p.y,.0)/max(l.y,.15),t=clamp(dot(d,l.xz)/max(dot(l.xz,l.xz),.01),0.,m),k=t/(m+1e-3);float r=s.w*mix(.75,1.15,k);o*=1.-.72*ss(r*1.35,r*.45,length(d-l.xz*t));}return o;}
vec3 shade(vec3 wp,vec3 ng,vec3 n,vec3 al,float rough,float metal,Lit b,vec3 ld){
 vec3 v=normalize(cameraPosition-wp);float a=max(rough*rough,.02);float oc=bodyOcc(wp,ng);
 float nr=(1.+.55*n.y)/(1.+.55*ng.y);nr=mix(1.,nr,.9);vec3 amb=b.amb*nr*oc;
 float sh=1.;if(uShS.x+uShS.y>.01)sh=dynShadow(wp);float s1=b.sun*mix(1.,sh,uShS.x)*orbSh(wp,uSunD),s2=b.moon*mix(1.,sh,uShS.y)*orbSh(wp,uMoonD);
 vec3 sun=uSunC*s1,moon=uMoonC*s2;
 vec3 l=ld/(length(ld)+1e-5);float ng_=dot(ng,l)*.5+.5,n_=dot(n,l)*.5+.5;float lr=clamp((n_*n_+.03)/(ng_*ng_+.03),.25,2.2);vec3 lamp=b.lamp*lr*mix(1.,oc,.8);
 vec3 dif=amb+lamp+starLit(wp,n,.1)*oc+sun*max(dot(n,uSunD),0.)+moon*max(dot(n,uMoonD),0.);
 float f0=mix(.04,.9,metal);vec3 sp=sun*ggx(n,v,uSunD,a,f0)*PI+moon*ggx(n,v,uMoonD,a,f0)*PI+b.lamp*ggx(n,v,l,max(a,.06),f0)*PI/max(ng_,.35)*.8;
 vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.);vec2 eb=envBRDF(rough,nv);vec3 fc=mix(vec3(.04),al,metal);
 float open=clamp(dot(b.amb+b.lamp,vec3(.33))/(dot(uDayTint,vec3(.16))+uNgtTint.r*.028+.02),0.,1.);
 vec3 env=(metal>.05||rough<.62)?envS(r,rough,uZone)*(fc*eb.x+eb.y)*(uZone<.5?open:mix(open,1.,.75)):vec3(0.);
 if(uZone>.5&&metal<.05)env*=mix(.15,1.,ss(-.30,.12,r.y));   // 室内の映りこみは部屋の中央で撮った一枚。床ぎわの壁が下向きに映すのは、すぐ前の暗い床のはず
 sp=min(sp,vec3(1.5));return al*(1.-metal)*dif+sp*mix(vec3(1.),al,metal)+env;}
float outK(vec3 wp){return mix(1.,uOutK,ss(4.85,5.25,length(wp.xz-vec2(0.,-17.))));}
vec3 haze(vec3 c,vec3 wp){float d=length(wp-cameraPosition);float f=1.-exp(-max(d-10.,0.)*.0032);vec3 h=vec3(.62,.76,.98)*uSky.x*.85+vec3(1.0,.56,.40)*uSky.y*.8+vec3(.055,.082,.15)*uSky.z;return mix(c,h,f)*outK(wp);}
`;
export const LIB = { LM, LAMPDIR, SURF };
const U = extra => Object.assign({ ...G }, extra);
function staticMat(lm, h, zone, gain) {
  return new THREE.ShaderMaterial({
    uniforms: U({ uLD: { value: lm.day }, uLN: { value: lm.ngt }, uL0: { value: lm.m0 }, uL1: { value: lm.m1 }, uL2: { value: lm.m2 }, uLS: { value: new THREE.Vector4(h.scale.SD / (zone === 1 ? h.scale.KD : 1), h.scale.SN / (zone === 1 ? h.scale.KN : 1), h.scale.SL, 0) }, uAA: { value: world.arrA }, uAN: { value: world.arrN }, uZone: { value: zone }, uDayGain: { value: gain }, uGlow: { value: new THREE.Vector3() }, uShiftN: { value: 0 } }),
    vertexShader: COMMON.replace('precision highp sampler2DShadow;', '') + /* glsl */`
attribute vec4 tan4,col4;attribute vec2 lu;varying vec3 vW,vN,vT,vC,vL,vO,vON;varying float vH;varying vec2 vU;centroid out vec2 vL2;flat varying int vK;flat varying float vTri;
${LAMPDIR}
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vO=position;vON=normal;vN=normalize(mat3(modelMatrix)*normal);vT=mat3(modelMatrix)*tan4.xyz;vH=tan4.w;vU=uv*(32767./1024.);vL2=lu;vec3 c=col4.rgb;vC=c*c*2.;float k=floor(col4.a*255.+.5);vTri=k>=63.5?1.:0.;vK=int(k-64.*vTri+.5);vL=lampDir(w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: COMMON + SHADOW + BRDF + LM + SURF + /* glsl */`
uniform sampler2DArray uAA,uAN;uniform vec3 uGlow;varying vec3 vW,vN,vT,vC,vL,vO,vON;varying float vH;varying vec2 vU;centroid in vec2 vL2;flat varying int vK;flat varying float vTri;
void main(){vec3 ng=normalize(vN+vec3(0.,1e-5,0.)),n;vec3 al;float rough;float lay=float(vK);
 vec3 q=vO*.42;vec2 d0x=dFdx(q.zy),d0y=dFdy(q.zy),d1x=dFdx(q.xz),d1y=dFdy(q.xz),d2x=dFdx(q.xy),d2y=dFdy(q.xy),ux=dFdx(vU),uy=dFdy(vU);
 if(vTri>.5){vec3 g=cross(dFdx(vO),dFdy(vO));g/=length(g)+1e-12;g=abs(g)*.8+abs(normalize(vON))*.2;/* 投影の向きは面の実際の傾きで決める（ならした法線だけだと、荒い岩で模様が流れる） */vec3 w=pow(g,vec3(5.));w/=w.x+w.y+w.z;al=vec3(0.);vec3 nn=vec3(0.);rough=0.;
  if(w.x>.05){al+=textureGrad(uAA,vec3(q.zy,lay),d0x,d0y).rgb*w.x;vec3 t=textureGrad(uAN,vec3(q.zy,lay),d0x,d0y).rgb;rough+=t.b*w.x;nn+=vec3(0.,t.g*2.-1.,t.r*2.-1.)*w.x;}
  if(w.y>.05){al+=textureGrad(uAA,vec3(q.xz,lay),d1x,d1y).rgb*w.y;vec3 t=textureGrad(uAN,vec3(q.xz,lay),d1x,d1y).rgb;rough+=t.b*w.y;nn+=vec3(t.r*2.-1.,0.,t.g*2.-1.)*w.y;}
  if(w.z>.05){al+=textureGrad(uAA,vec3(q.xy,lay),d2x,d2y).rgb*w.z;vec3 t=textureGrad(uAN,vec3(q.xy,lay),d2x,d2y).rgb;rough+=t.b*w.z;nn+=vec3(t.r*2.-1.,t.g*2.-1.,0.)*w.z;}
  al/=max(dot(w,step(vec3(.05),w)),.3);n=normalize(ng+nn*mix(.42,1.,ss(4.6,5.6,length(vW.xz-vec2(-19.,-5.5)))));
  float moss=ss(.55,.92,ng.y+.25*(al.g-.35))*ss(.9,.2,vW.y*.25);al=mix(al,al*vec3(.52,.62,.30),moss*.75);
 }else{al=textureGrad(uAA,vec3(vU,lay),ux,uy).rgb;vec3 t=textureGrad(uAN,vec3(vU,lay),ux,uy).rgb;rough=t.b;vec2 m=t.rg*2.-1.;if(vK==4)m*=.62*(vW.y<.075?mix(.12,1.,ss(.6,.985,ng.y)):1.);vec3 T=vT-ng*dot(vT,ng);T/=length(T)+1e-4;vec3 B=cross(ng,T)*(vH<0.?-1.:1.);n=normalize(T*m.x+B*m.y+ng*(sqrt(max(0.,1.-dot(m,m)))+1e-3));}
 if(vK==6){al=mix(al,vec3(dot(al,vec3(.33)))*vec3(1.05,1.,.93),.62);n=normalize(mix(ng,n,.6));}al*=vC;float metal=vK==10?.92:(vK==9?.12:(vK==13?.0:0.));if(vK==10)rough=clamp(rough+.06,.2,.7);if(vK==7||vK==8)rough*=.82;
 {vec3 d1=dFdx(n),d2=dFdy(n);float r2=rough*rough;rough=sqrt(sqrt(min(1.,r2*r2+min(.35*(dot(d1,d1)+dot(d2,d2)),.20))));}   // 一画素の中で向きが大きく変わる縁は、つやを広げて点滅を防ぐ
 Lit b=bakedLight(vL2,vW.x);vec3 c=shade(vW,ng,n,al,rough,metal,b,vL);c+=uGlow*(.35+.65*pow(1.-max(dot(n,normalize(cameraPosition-vW)),0.),2.))*(al*.8+.2);
 gl_FragColor=vec4(haze(c,vW),1.);}`,
  });
}
function terrainMat(lm, h) {
  return new THREE.ShaderMaterial({
    uniforms: U({ uLD: { value: lm.day }, uLN: { value: lm.ngt }, uL0: { value: lm.m0 }, uL1: { value: lm.m1 }, uL2: { value: lm.m2 }, uLS: { value: new THREE.Vector4(h.scale.SD, h.scale.SN, h.scale.SL, 0) }, uAA: { value: world.arrA }, uAN: { value: world.arrN }, uZone: { value: 0 }, uDayGain: { value: 1 } }),
    vertexShader: COMMON.replace('precision highp sampler2DShadow;', '') + /* glsl */`
attribute vec4 spl;varying vec3 vW,vN,vL;varying vec4 vS;varying vec2 vL2;${LAMPDIR}
void main(){vW=position;vN=normal;vS=spl;vL2=(position.xz+34.)/68.;vL=lampDir(position);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: COMMON + SHADOW + BRDF + LM + SURF + /* glsl */`
uniform sampler2DArray uAA,uAN;varying vec3 vW,vN,vL;varying vec4 vS;varying vec2 vL2;
void layer(float k,float s,float w,inout vec3 al,inout vec3 nr,inout float ws){vec2 u=vW.xz/s;vec3 a=texture(uAA,vec3(u,k)).rgb,m=texture(uAN,vec3(u,k)).rgb;float h=dot(a,vec3(.6));w*=.35+h*2.;w=w*w;al+=a*w;nr+=vec3(m.rg*2.-1.,m.b)*w;ws+=w;}
void main(){vec3 ng=normalize(vN),al=vec3(0.),nr=vec3(0.);float ws=1e-4;vec4 s=vS;
 float big=texture(uAA,vec3(vW.xz*.043+.3,3.)).r,mid=texture(uAA,vec3(vW.zx*.13,1.)).g;
 if(s.x>.01){vec3 a=vec3(0.),b=vec3(0.);float w=0.;layer(0.,2.2,s.x,a,b,w);layer(0.,5.3,s.x*.8,a,b,w);a*=mix(vec3(.80,.92,.70),vec3(1.22,1.10,.92),ss(.30,.62,big))*(.75+.6*mid);al+=a;nr+=b;ws+=w;}
 if(s.y>.01)layer(1.,1.6,s.y,al,nr,ws);if(s.z>.01)layer(2.,1.35,s.z,al,nr,ws);if(s.w>.01)layer(3.,2.4,s.w,al,nr,ws);
 al/=ws;nr/=ws;vec3 n=normalize(ng+vec3(nr.x,0.,-nr.y)*1.1);
 Lit b=bakedLight(vL2,vW.x);b.amb*=1.+${(INDOOR - 1).toFixed(2)}*uDayTint.r*(1.-ss(.75,1.25,length((vW.xz-vec2(-19.4,-5.5))/vec2(2.5,2.3))));vec3 c=shade(vW,ng,n,al,clamp(nr.z,.3,1.),0.,b,vL);gl_FragColor=vec4(haze(c,vW),1.);}`,
  });
}
function leafMat(h, tw) { // tw: 葉の材質を渡すと、ゆれを共有する小枝の材質になる
  const m = new THREE.ShaderMaterial({ defines: tw ? { TWIG: 1 } : {},
    uniforms: U({ uSp: { value: tw ? sprigTex() : null }, uLS: { value: new THREE.Vector4(h.scale.SD, h.scale.SN, h.scale.SL, 0) }, uSway: { value: 1 }, uShake: { value: 0 } }), side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: COMMON.replace('precision highp sampler2DShadow;', '') + /* glsl */`
attribute vec4 day4,ngt4,la4,lb4,col4;uniform vec4 uWind;uniform vec4 uLS;uniform float uSway,uShake;varying vec3 vC,vN,vS,vW;varying vec2 vV,vL,vU;
void main(){int k=gl_VertexID%4;vL=vec2(k<2?-1.:1.,k==1||k==2?1.:-1.);int q=gl_VertexID/4;float va=col4.a>.6?3.:float((q*7+q/5)%3);vU=(vec2(mod(va,2.),floor(va*.5))+.5+vL*vec2(.496,(q%2==0?.496:-.496)))*.5;vec3 p=position;float ph=dot(col4.rgb,vec3(31.,47.,13.))+dot(day4.rgb,vec3(19.,7.,23.));float g=sin(uTime*1.1+p.x*.35)*.5+.5;vec3 o=vec3(sin(uTime*2.3+ph*4.),sin(uTime*3.1+ph*6.)*.5,cos(uTime*2.7+ph*5.))*(.012+.022*g)*uSway;float hs=uShake*exp(-pow(length(p.xz-vec2(18.4,1.2))/3.4,4.));o+=vec3(sin(uTime*31.+ph*9.),cos(uTime*27.+ph*7.)*.6,sin(uTime*29.+ph*5.))*.07*hs;p+=o;
 vec3 al=col4.rgb*col4.rgb;vN=normal;vW=p;vec3 e=cub(day4.rgb)*uLS.x*uDayTint+cub(ngt4.rgb)*uLS.y*uNgtTint+uLampC*(dot(cub(la4.rgb),uLampA.xyz)+la4.a*la4.a*la4.a*uLampA.w+dot(cub(lb4.rgb),uLampB.xyz)+lb4.a*lb4.a*lb4.a*uLampB.w)*uLS.z;
 vS=al;
#ifdef TWIG
 vC=e;
#else
 vC=al*e;
#endif
 vV=vec2(day4.a,ngt4.a);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: COMMON.replace('precision highp sampler2DShadow;', '') + SURF.slice(SURF.indexOf('float outK')) + /* glsl */`
varying vec3 vC,vN,vS,vW;varying vec2 vV,vL,vU;
#ifdef TWIG
uniform sampler2D uSp;
void main(){vec2 dx=dFdx(vU)*vec2(1024.,512.),dy=dFdy(vU)*vec2(1024.,512.);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));vec4 t=texture2D(uSp,vU);float a0=t.a*(1.+.28*lod),al=clamp((a0-.45)/max(fwidth(a0),.10)+.5,0.,1.);if(al<.04)discard;vec2 m=t.rg/max(t.a,.02);
 vec3 v=normalize(cameraPosition-vW),n=normalize(vN);vec3 A=mix(vec3(.150,.225,.085)*(.75+.5*fract(vS.g*37.)),vS*1.12,ss(.3,.7,m.g))*m.r*1.25,g=A*vec3(1.25,1.2,.8);float a=dot(n,uSunD),b=dot(n,uMoonD),dp=.62+.38*ss(-1.,.3,vL.x);
 vec3 c=A*vC*dp+uSunC*vV.x*(A*max(a*.8+.2,0.)+g*.35*pow(max(dot(-v,uSunD),0.),3.))+uMoonC*vV.y*(A*max(b*.8+.2,0.));gl_FragColor=vec4(haze(c,vW),al);}
#else
// 四角い板の中に、先のとがった葉の形を切りぬく（縁は多重標本でならす）。中脈と、左右の折れで陰影をつける
void main(){float w=.94*pow(max(1.-vL.x*vL.x,0.),.62)*(1.-.34*vL.x)-.02,ed=w-abs(vL.y),al=clamp(ed/max(fwidth(ed),1e-4)+.5,0.,1.);if(al<.04)discard;vec3 v=normalize(cameraPosition-vW),n=normalize(vN);float sh=(vL.y>0.?1.10:.88)*(1.-.20*ss(.10,.0,abs(vL.y)));vec3 g=vS*vec3(1.3,1.35,.6);float a=dot(n,uSunD),b=dot(n,uMoonD);
 vec3 c=vC+uSunC*vV.x*(vS*max(a,0.)+g*max(-a*.7+.15,0.)*.55*(.6+1.2*pow(max(dot(-v,uSunD),0.),3.)))+uMoonC*vV.y*(vS*max(b,0.)+g*max(-b*.7+.15,0.)*.5);gl_FragColor=vec4(haze(c*sh,vW),al);}
#endif`,
  }); if (tw) for (const k of ['uSway', 'uShake']) m.uniforms[k] = tw.uniforms[k]; return m;
}
// 高原のヒースの小枝：茎・脇枝・細い葉・釣り鐘の花を一度だけ画布に描き、板に貼る。R＝明るさ、G＝花か葉か、α＝切りぬき
function sprigTex() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd(); g.lineCap = 'round';
  const col = (v, f) => `rgb(${Math.max(0, Math.min(255, v * 255)) | 0},${f * 255 | 0},0)`, oval = (x, y, a, rx, ry, v, f) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(rx, 0, rx, ry, 0, 0, 7); g.fillStyle = col(v, f); g.fill(); g.restore(); };
  const bell = (x, y, a, k) => { const v = R(.62, .95); g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(1, -8, 12, -10, 19, -6.5); g.lineTo(23, -7.5); g.lineTo(21.5, -2.5); g.lineTo(24, 0); g.lineTo(21.5, 2.5); g.lineTo(23, 7.5); g.lineTo(19, 6.5); g.bezierCurveTo(12, 10, 1, 8, 0, 0); g.fillStyle = col(v * .78, 1); g.fill(); g.beginPath(); g.ellipse(10, -2.6, 8, 3.2, .1, 0, 7); g.fillStyle = col(v * 1.12, 1); g.fill(); g.beginPath(); g.ellipse(2.2, 0, 3.4, 3.6, 0, 0, 7); g.fillStyle = col(.62, 0); g.fill(); g.restore(); };
  const stem = (x, y, a, L, w, bend, bloom, k) => { const n = Math.ceil(L / 6), P = []; let px = x, py = y, q = a; for (let i = 0; i <= n; i++) { P.push([px, py, q]); q += bend / n; px += Math.cos(q) * L / n; py += Math.sin(q) * L / n; } g.strokeStyle = col(.42, .12); for (let i = 0; i < n; i++) { g.lineWidth = w * (1 - .7 * i / n); g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); }
    const at = u => P[Math.min(n, u * n | 0)]; for (let pass = 0; pass < 2; pass++) for (let i = 0, m = L / 5.2 | 0; i < m; i++) { const u = .06 + .94 * i / m, [qx, qy, qa] = at(u); if (u > bloom + .06 && i % 3) continue; const sg = (i + pass) % 2 ? 1 : -1, l = R(9, 14) * k * (1 - .35 * u); oval(qx, qy, qa + sg * R(.55, .95), l, 2.7 * k, pass ? R(.75, 1.15) : R(.45, .65), 0); }
    if (bloom < 1) for (let pass = 0; pass < 2; pass++) for (let i = 0, m = L * (1 - bloom) / 6.2 | 0; i < m; i++) { const u = bloom + (1 - bloom) * (i + .5 * pass) / m, [qx, qy, qa] = at(u), sg = i % 2 ? 1 : -1; bell(qx, qy, qa + sg * R(.5, 1.25), k * (1.12 - .5 * u) * (pass ? .92 : 1)); } return at; };
  for (let v = 0; v < 4; v++) { const ox = v % 2 * W, oy = (v >> 1) * H; g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, W - 4, H - 4); g.clip(); g.translate(ox, oy); const leafy = v === 3, b = leafy ? 2 : [.42, .34, .5][v], a0 = R(-.05, .05); const at = stem(6, H / 2, a0, 452, 6, R(-.18, .18), b, 1.15); for (let j = 0; j < 7; j++) { const u = .10 + j * .095, [x, y, a] = at(u), sg = j % 2 ? 1 : -1; stem(x, y, a + sg * R(.42, .62), R(190, 250) * (1 - .55 * u), 3.4, -sg * R(.25, .45), leafy ? 2 : R(.22, .5), .95); } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; note('小枝の絵', W * H * 16 * 4 / 3); return t;
}
export const world = { regions: {}, group: new THREE.Group(), arrA: null, arrN: null };
export async function loadWorld(renderer, aniso) {
  prog.total = 1 + 1 + 30 + 10 + 3;
  const buf = await bin('world.bin'); const dv = new DataView(buf), hl = dv.getUint32(4, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))); const o = 8 + hl;
  const TY = { float32: Float32Array, int8: Int8Array, uint8: Uint8Array, int16: Int16Array, uint16: Uint16Array, uint32: Uint32Array }; const get = n => { const [a, c, t] = h.idx[n]; return new TY[t](buf, o + a, c); };
  world.h = h; world.get = get; const BA = THREE.BufferAttribute;
  const env = bin('env.bin').then(b => { const t = new THREE.DataArrayTexture(new Uint16Array(b), 128, 64, 9); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.needsUpdate = true; G.uEnv.value = t; note('反射用全周', 128 * 64 * 9 * 8 * 4 / 3); });
  const nm = h.mats.map(m => String(m.id).padStart(2, '0') + '_' + m.name);
  const lm = {}; const jobs = [env, texArray(nm.map(n => n + '_a.webp'), renderer, true, aniso).then(t => world.arrA = t), texArray(nm.map(n => n + '_n.jpg'), renderer, false, Math.min(4, aniso)).then(t => world.arrN = t)];
  for (const p of ['t', 'w']) { lm[p] = {}; for (const k of ['day', 'ngt', 'm0', 'm1', 'm2']) jobs.push(tex2D(`lm/${p}_${k}.webp`, renderer, { mip: true, aniso: 2 }).then(t => lm[p][k] = t)); }
  jobs.push(...[['Day', 'day'], ['Dusk', 'dusk'], ['Ngt', 'night']].map(([a, b]) => tex2D(`sky_${b}.webp`, renderer, { mip: false, wrap: true }).then(t => G['uSky' + a].value = t)));
  await Promise.all(jobs); world.lm = lm; G.uTD.value = lm.t.day; G.uTN.value = lm.t.ngt; G.uT0.value = lm.t.m0; G.uT1.value = lm.t.m1; G.uT2.value = lm.t.m2;
  // 静物
  const at = { position: new BA(get('w_pos'), 3), normal: new BA(get('w_nrm'), 4, true), tan4: new BA(get('w_tan'), 4, true), uv: new BA(get('w_uv'), 2, true), lu: new BA(get('w_lu'), 2, true), col4: new BA(get('w_col'), 4, true) };
  const ix = new BA(get('w_idx'), 1); const mats = { out: staticMat(lm.w, h, 0, 1), inn: staticMat(lm.w, h, 1, INDOOR), gro: staticMat(lm.w, h, 2, INDOOR) }; world.mats = mats;
  for (const r of h.regions) {
    const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(ix); g.setDrawRange(r.start, r.count);
    const mn = new THREE.Vector3(...r.min), mx = new THREE.Vector3(...r.max); if (r.pivot && r.name.startsWith('mv')) { const p = new THREE.Vector3(...r.pivot); mn.sub(p); mx.sub(p); } const bs = new THREE.Box3(mn, mx).getBoundingSphere(new THREE.Sphere()); bs.radius += .3; g.boundingSphere = bs; g.boundingBox = new THREE.Box3(mn, mx);
    const inn = r.name === 'obs_int' || r.name === 'mv_scope' || r.name === 'mv_chest'; let m = inn ? mats.inn : r.name === 'grotto' ? mats.gro : mats.out;
    if (r.name.startsWith('mv')) { m = m.clone(); for (const k in G) m.uniforms[k] = G[k]; const src = inn ? mats.inn : mats.out; for (const k of ['uLD', 'uLN', 'uL0', 'uL1', 'uL2', 'uAA', 'uAN', 'uLS']) m.uniforms[k] = src.uniforms[k]; m.uniforms.uGlow = { value: new THREE.Vector3() }; }
    const o3 = new THREE.Mesh(g, m); o3.name = r.name; if (r.pivot && r.name.startsWith('mv')) o3.position.set(...r.pivot); o3.userData.rest = o3.position.clone(); world.regions[r.name] = o3; world.group.add(o3);
  }
  // 地形
  const tm = terrainMat(lm.t, h), ta = { position: new BA(get('t_pos'), 3), normal: new BA(get('t_nrm'), 4, true), spl: new BA(get('t_w'), 4, true) }, ti = new BA(get('t_idx'), 1);
  h.terrain.forEach(([s, c], i) => { const g = new THREE.BufferGeometry(); for (const k in ta) g.setAttribute(k, ta[k]); g.setIndex(ti); g.setDrawRange(s, c); const sx = [1, -1, 1, -1][i], sz = [1, 1, -1, -1][i]; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(sx * 17, -4, sz * 17), 27); const m = new THREE.Mesh(g, tm); m.name = 'terrain' + i; world.group.add(m); });
  // 葉
  const lp = get('l_pos'); for (let q = 0; q < lp.length; q += 12) for (let k = 0; k < 3; k++) { const [a, b, c, d] = [lp[q + k], lp[q + 3 + k], lp[q + 6 + k], lp[q + 9 + k]], m = (a + c) / 2 * .8 + (b + d) / 2 * .2, x = (c - a) / 2, y = (b - d) / 2; lp[q + k] = m - x - y; lp[q + 3 + k] = m - x + y; lp[q + 6 + k] = m + x + y; lp[q + 9 + k] = m + x - y; } // ひし形→長方形（葉の形は画素側で切りぬく）
  const l4 = (n) => new BA(get(n), 4, true), la = { position: new BA(lp, 3), normal: l4('l_nrm'), col4: l4('l_col'), day4: l4('l_day'), ngt4: l4('l_ngt'), la4: l4('l_la'), lb4: l4('l_lb') }, li = new BA(get('l_idx'), 1); world.leafMat = leafMat(h);
  for (const [s, c, sp] of [[0, h.leaves.treeIdx, new THREE.Sphere(new THREE.Vector3(18.4, 5.4, 1.2), 5)], [h.leaves.treeIdx, li.count - h.leaves.treeIdx, null]]) { const g = new THREE.BufferGeometry(); for (const k in la) g.setAttribute(k, la[k]); g.setIndex(li); g.setDrawRange(s, c); g.boundingSphere = sp || new THREE.Sphere(new THREE.Vector3(), 40); const m = new THREE.Mesh(g, s ? leafMat(h, world.leafMat) : world.leafMat); m.name = s ? 'shrub' : 'treeleaf'; world.group.add(m); }
  // 当たり・高さ
  const S = h.walk.S, R = h.walk.R, WH = get('walk_h'), WV = get('walk_v'), NAV = get('nav'), OCC = get('occ'), cell = 2 * R / S; world.S = S; world.cell = cell; world.R = R; world.NAV = NAV;
  world.height = (x, z) => { let u = (x + R) / cell - .5, v = (z + R) / cell - .5; u = Math.min(S - 1.001, Math.max(0, u)); v = Math.min(S - 1.001, Math.max(0, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * S + i; return (WH[q] * (1 - a) + WH[q + 1] * a) * (1 - b) + (WH[q + S] * (1 - a) + WH[q + S + 1] * a) * b; };
  world.cellOf = (x, z) => { const i = Math.floor((x + R) / cell), j = Math.floor((z + R) / cell); return i < 0 || j < 0 || i >= S || j >= S ? -1 : j * S + i; }; world.free = (x, z) => { const c = world.cellOf(x, z); return c >= 0 && NAV[c] > 0; };
  // 人物用の日向（足元と頭の高さで別に焼いた 0..1）
  world.vis = (x, z, k, out) => { let u = (x + R) / cell - .5, v = (z + R) / cell - .5; u = Math.min(S - 1.001, Math.max(0, u)); v = Math.min(S - 1.001, Math.max(0, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j, q = (j * S + i) * 4, w = S * 4; for (let c = 0; c < 2; c++) { const o = q + k * 2 + c; out[c] = ((WV[o] * (1 - a) + WV[o + 4] * a) * (1 - b) + (WV[o + w] * (1 - a) + WV[o + w + 4] * a) * b) / 255; } };
  const [ox, oy, oz] = h.occ.n, lo = h.occ.lo, oh = h.occ.h; world.solid = (x, y, z) => { const i = Math.floor((x - lo[0]) / oh), j = Math.floor((y - lo[1]) / oh), k = Math.floor((z - lo[2]) / oh); if (i < 0 || j < 0 || k < 0 || i >= ox || j >= oy || k >= oz) return false; const b = (i * oy + j) * oz + k; return (OCC[b >> 3] >> (b & 7) & 1) === 1; };
  world.probe = { h, data: half(get('probe')) }; return world;
}
function half(a) { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const h = a[i], s = h >> 15 ? -1 : 1, e = h >> 10 & 31, f = h & 1023; o[i] = s * (e === 0 ? f * 5.9604645e-8 : e === 31 ? 0 : (1 + f / 1024) * Math.pow(2, e - 15)); } return o; }
// 丸屋根の扉：夜の重みで横へ滑る
export function setShutter(t) { for (const [n, s] of [['shutterL', -1], ['shutterR', 1]]) { const m = world.regions[n]; m.position.set(s * world.h.layout.SHIFT * t, -.10 * t, 0); } }
