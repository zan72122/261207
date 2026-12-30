// 全マテリアルが共有する値と GLSL。光・海の色・水ぎわの扱いを一か所で決める
import * as THREE from 'three';
export const ok = (L, C, H) => { // OKLCH → linear sRGB
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return new THREE.Vector3(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s);
};
export const G = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(.46, .80, -.39).normalize() }, uSunCol: { value: new THREE.Vector3(4.2, 3.35, 2.35) },
  uLampCol: { value: ok(.86, .105, 66).multiplyScalar(1.9) }, tCaus: { value: null }, tWave: { value: null }, tProbeA: { value: null }, tProbeB: { value: null },
  uProbeBox: { value: new THREE.Vector4(-14, -98, 28, 116) }, uDome: { value: new THREE.Vector4(0, -6, -42, 78) },
  uAmbT: { value: new THREE.Vector3(1.34, 1.06, 1.42) }, uGrade: { value: new THREE.Vector4(1.25, .28, 0, 0) },
  uLamps: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector2(0, 0)) }, uAwake: { value: 0 },
  uPoolRect: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uPoolTile: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uPoolLv: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) },
  tShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowOn: { value: 1 }, uHero: { value: new THREE.Vector4(0, 0, 0, 1) }, uFocus: { value: new THREE.Vector4(0, 0, 0, .0) }, uColA: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -1, 0)) }, uColB: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) }, uAspect: { value: 1.33 },
};
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2D;
uniform float uTime; uniform vec3 uSunDir, uSunCol, uLampCol, uAmbT; uniform vec4 uGrade; uniform sampler2D tCaus, tWave, tProbeA, tProbeB; uniform vec4 uProbeBox, uDome; uniform vec2 uLamps[5]; uniform float uAwake;
uniform vec4 uPoolRect[4], uPoolTile[4], uPoolLv[4]; uniform sampler2D tShadow; uniform mat4 uShadowM; uniform float uShadowOn; uniform vec4 uHero; uniform vec4 uFocus; uniform float uAspect;
float sat(float x){return clamp(x,0.,1.);} vec3 sq(vec3 v){return v*v;}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
// 海の色：見上げるほど明るい。空のかわり
vec3 seaBase(float y){
  vec3 c=mix(vec3(.012,.075,.110),vec3(.034,.205,.265),smoothstep(-.35,.03,y));
  c=mix(c,vec3(.085,.400,.470),smoothstep(-.02,.32,y)); c=mix(c,vec3(.30,.74,.76),smoothstep(.22,.72,y)); return mix(c,vec3(.72,.98,.92),smoothstep(.62,1.,y));
}
float domeExit(vec3 o,vec3 d){vec3 p=o-uDome.xyz;float b=dot(p,d),c=dot(p,p)-uDome.w*uDome.w;return -b+sqrt(max(b*b-c,0.));}
// 泡の外を通った距離だけ、海の青に吸われる
vec3 applySea(vec3 col,vec3 wp,vec3 cam){
  vec3 d=wp-cam;float L=length(d);d/=L;float ex=domeExit(cam,d);float w=max(L-ex,0.);
  vec3 fog=seaBase(max(d.y,-.12)*.9+.02);
  col=mix(fog*.55,col,exp(-L*.0042)); vec3 T=exp(-w*vec3(.075,.030,.024)); return col*T+fog*(1.-T);
}
float causAt(vec2 p){return texture2D(tCaus,p).r;}
// 海面のゆらぎが落とす光の網。日なたの所だけに使う
float seaCaustic(vec3 wp){vec2 p=wp.xz-uSunDir.xz/uSunDir.y*wp.y;float a=causAt(p*.115+vec2(uTime*.006,0.)),b=causAt(p.yx*.047-vec2(0.,uTime*.004));return .52+1.25*a*(.45+1.1*b);}
int poolOf(vec3 p){for(int i=0;i<4;i++){vec4 r=uPoolRect[i];if(all(lessThan(abs(p.xz-r.xy),r.zw+.06)))return i;}return -1;}
vec2 poolUV(int i,vec2 xz){vec4 r=uPoolRect[i],t=uPoolTile[i];return t.xy+(clamp((xz-r.xy)/r.zw,-.995,.995)*.5+.5)*t.zw;}
#ifdef USE_WATERLIGHT
// 池の近く：ぬれ・水中の光の網・水面からの照り返し
vec3 waterLight(vec3 wp,vec3 n,inout vec3 alb,inout float rough,float sunV,out float under){
  vec3 add=vec3(0.);under=0.;
  for(int i=0;i<4;i++){vec4 r=uPoolRect[i];vec2 q=abs(wp.xz-r.xy)-r.zw;float d=uPoolLv[i].w>.5?max(length(wp.xz-r.xy)-r.z,0.):length(max(q,0.)); /* 丸い池は円で判定。四角で見ると、外の床まで水中になる */ float lv=uPoolLv[i].x,act=uPoolLv[i].y,mx=uPoolLv[i].z;
    if(d>5.)continue;
    if(d<.10&&wp.y<mx+.12){
      float wl=texture2D(tWave,poolUV(i,wp.xz)).r; float edge=lv+wl*.8+.035*noise(wp.xz*7.+wp.y*3.);
      float wet=smoothstep(edge+.16,edge-.02,wp.y); float damp=smoothstep(mx+.12,mx-.05,wp.y)*step(.01,act)*.0; wet=max(wet,damp);
      alb*=mix(1.,.62,wet*(1.-step(wp.y,edge)*.35)); rough=mix(rough,.16,wet*.85);
      float dp=edge-wp.y; if(dp>0.){under=1.; alb*=mix(vec3(1.),vec3(.36,.46,.47),smoothstep(.015,.09,alb.r-alb.b)*smoothstep(.0,.30,dp)); /* 水の中の石は、ぬれて深い色に沈む（モザイクの青はそのまま） */ vec2 o=uSunDir.xz/uSunDir.y*min(dp,2.); vec2 u=poolUV(i,wp.xz+o*.75); vec2 e=uPoolTile[i].zw/(r.zw*2.)*.10;
        float c=texture2D(tWave,u).r*4.-texture2D(tWave,u+vec2(e.x,0)).r-texture2D(tWave,u-vec2(e.x,0)).r-texture2D(tWave,u+vec2(0,e.y)).r-texture2D(tWave,u-vec2(0,e.y)).r;
        float foc=clamp(1.+c*(6.+7.*min(dp,1.5)),.25,3.2); float web=causAt(wp.xz*.21+uTime*.013+c*.4)*causAt(wp.zx*.16-uTime*.010)*2.6; float k=(.35+web*1.5)*foc;
        add+=vec3(.55,.95,.92)*(.10+.42*sunV)*k*act*exp(-dp*.28); }
    }
    // 水面から上への照り返し
    float h=wp.y-lv; if(h>0.&&h<6.){float f=exp(-d*.55)*exp(-h*.42)*act;f*=mix(.25,1.,sat(.65-n.y*.65));if(f>.01){vec2 p=wp.xz+n.xz*h*.6+vec2(wp.y*.5,wp.y*.8);float w=causAt(p*.24+vec2(uTime*.021,-uTime*.014))*causAt(p.yx*.19-vec2(uTime*.017,uTime*.012));add+=vec3(.50,.92,.90)*w*f*.95;}}
  } return add;
}
#endif
#ifdef USE_HEROSHADOW
float heroShadow(vec3 wp,vec3 n){vec4 p=uShadowM*vec4(wp+n*.02,1.);vec3 q=p.xyz/p.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;const float e=1./768.;
  for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*e*.9;s+=step(q.z-.0022,texture2D(tShadow,q.xy+o).r);}return mix(1.,s*.25,uShadowOn);}
float heroAO(vec3 wp,vec3 n){vec3 d=wp-uHero.xyz;float r2=dot(d.xz,d.xz);return 1.-.55*exp(-r2*9.)*smoothstep(.35,0.,abs(d.y))*sat(n.y)*uHero.w;}
#endif
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r;a*=a;float nh=sat(dot(n,h));float d=nh*nh*(a-1.)+1.;float k=(r+1.);k=k*k*.125;float nv=sat(dot(n,v)),nl=sat(dot(n,l));return min(a/(3.14159*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),24.)*nl;}
vec3 probeA(vec2 xz){return sq(texture2D(tProbeA,(xz-uProbeBox.xy)/uProbeBox.zw).rgb)*2.4*uAmbT;} vec3 probeB(vec2 xz){return sq(texture2D(tProbeB,(xz-uProbeBox.xy)/uProbeBox.zw).rgb)*vec3(2.4,2.4,1.2);}
int areaOf(vec3 p){return p.z>-17.4?0:p.z>-42.?1:p.z>-69.5?2:3;}
`;
export const CFG = { a2c: true };
export const SEE = /* glsl */`
// 姫の手前に来た物は透かす。柱と小物は1つまるごと同じ濃さ、壁は姫のまわりだけ。
// 4倍サンプルの描画では、1画素の中の覆う割合で半透明にする（網目が出ない）
uniform vec4 uColA[4]; uniform vec2 uColB[4];
float tube(vec3 p,vec3 cam,float m){vec3 a=uFocus.xyz-cam;float L=length(a);a/=L;vec3 d=p-cam;float t=dot(d,a);float R=.95*clamp(t/L,0.,1.)+.25+m;return smoothstep(R*1.25,R*.55,length(d-a*t))*smoothstep(-.6-m,.1-m,t)*smoothstep(L-.42,L-.95,t);}
float veil(float k,vec4 frag){
  if(k<.02)return 1.; float n=fract(52.9829189*fract(dot(floor(frag.xy),vec2(.06711056,.00583715))));
#ifdef A2C
  if(k>.985)discard; /* すっかり消えた所は奥行きにも残さない（うしろの水が点々にならない） */ return clamp(1.-k*1.02+(n-.5)*.25*smoothstep(1.,.85,k),0.,1.);
#else
  if(k>.985||n<k*.95)discard; return 1.;
#endif
}
float seeThrough(vec3 wp,vec4 frag,vec3 cam,float wall){ // 石
  if(uFocus.w<.5)return 1.; float k=0.,c=0.;
  for(int i=0;i<4;i++){vec4 A=uColA[i];if(A.z>0.&&length(wp.xz-A.xy)<A.z*1.12&&wp.y>uColB[i].x-.02&&wp.y<uColB[i].y){c=1.;k=min(A.w*1.03,1.)*step(uColB[i].x+.58,wp.y);}}
  if(c<.5){float low=smoothstep(uFocus.y-.46,uFocus.y-.02,wp.y); /* 足もとの低い物は透かさない */ k=tube(wp,cam,0.)*low; if(wp.z<-79.85&&wp.z>-82.3&&abs(wp.x)<1.9&&wp.y<9.)k=0.; /* 祭壇は透かさない（カメラが上を通る） */}
  k=max(k,wall*smoothstep(1.55,.85,length(wp-cam))); if(k>=.02&&!gl_FrontFacing)discard; /* 透かした石の中の面は見せない */ return veil(k,frag);
}
float seeThing(vec4 o,float top,vec4 frag,vec3 cam){ // 小物。o=中心と半径、top=てっぺんの高さ（足もとの低い物は透かさない）
  if(uFocus.w<.5)return 1.; float k=tube(o.xyz,cam,o.w*.30)*smoothstep(uFocus.y-.42,uFocus.y-.12,top); return veil(max(k,smoothstep(o.w+.75,o.w+.30,length(o.xyz-cam))*step(cam.y-.5,top)),frag);
}
`;
// 物理寄りの簡略 PBR（動く物・部品）。光の地図から受けとる
export const PROBE_LIGHT = /* glsl */`
struct Lit{vec3 amb;vec3 lamp;float sun;};
Lit probeLit(vec3 wp){vec2 p=wp.xz;float o=step(abs(p.x),13.9)*step(-97.9,p.y)*step(p.y,17.9);vec3 A=probeA(p),B=probeB(p);
#ifdef PROBE_WIDE
  for(int i=0;i<4;i++){vec2 q=p+vec2(i<2?float(i)*2.6-1.3:0.,i<2?0.:float(i-2)*2.6-1.3);A=max(A,probeA(q));B=max(B,probeB(q));}
#endif
 vec2 l=uLamps[areaOf(wp)];Lit L;vec3 oA=vec3(.36,.80,.86)*1.15;
  L.amb=mix(oA,max(A,vec3(.085,.170,.190)),o);L.lamp=uLampCol*(B.r*l.x+B.g*l.y)*o;L.sun=mix(1.,min(B.b/max(uSunDir.y,.1),1.),o);return L;}
`;
export function shared(extra = {}) { return { ...G, ...extra }; }
export const defs = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => `#define ${k} ${v === true ? '' : v}\n`).join('');
