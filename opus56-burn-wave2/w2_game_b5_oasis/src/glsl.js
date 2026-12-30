// 全部のシェーダが共有する土台：大域変数・雑音・空・影・光・空気・階調。
// 色は全て OKLCH から作る。光の強さは時刻（夕方→宵→月夜→夜明け）で JS 側が混ぜて渡す
import { oklch } from './base/oklch.js';
export const NRIP = 16, NDL = 6, NBLOB = 12;
export const f3 = (c) => `vec3(${c.map((v) => v.toFixed(5)).join(',')})`;
export const col = (l, c, h) => f3(oklch(l, c, h));
export const GLOBALS = `
layout(std140) uniform Globals {
  mat4 VP; mat4 iVP; mat4 SS; mat4 SD; mat4 SBo; mat4 SCa; // 影：SS=動かない物（1枚を使い回す） SD=姫のまわり SBo=渡し舟 SCa=歩くらくだ（SD・SBo・SCa は1枚を4つに分けて使う）
  vec4 eye;    // xyz, 時刻(秒)
  vec4 KD;     // 主な光（日か月）の向き xyz, 影の濃さ
  vec4 KC;     // 主な光の色 rgb, 月らしさ 0..1
  vec4 AU,AT,AA,AG; // まわりの光：上, 日の側, 反対側, 地面からの照り返し。w：灯り, 夜, 星, 予備
  vec4 HZ;     // 空気：濃さ, 高さの減り, 日の側のにじみ, 手前の余白
  vec4 wind;   // 風下 x,z, 風速, 突風
  vec4 misc;   // 1画素の角度, 露光, 灯りの輪(m), 夜 0..1
  vec4 pool;   // 水面の高さ, 満ち 0..1, 映り込み有無, 切り取り(1=水面より上だけ)
  vec4 blm;    // 開花の輪：中心 x,z, 開く半径, 閉じる半径
  vec4 blm2;   // 花の世代, 砂のきらめき, 月の道, 緑
  vec4 prn;    // 姫の足もと xyz, 影の素子
  vec4 shp;    // 影1画素 m（SS x, SS y, SD）, 縦解像度
  vec4 rip[${NRIP}];  // 波紋：x,z,始まり,強さ
  vec4 dl[${NDL * 2}];   // 動く灯り：位置+半径, 色
  vec4 blob[${NBLOB}]; // 接地の影：xyz, 半径
};`;
export const COMMON = GLOBALS + `
const float PI=3.14159265,TAU=6.2831853;
uniform sampler2D noiseT,skyT;
#define sat(x) clamp(x,0.0,1.0)
vec4 tn(vec2 p){return textureLod(noiseT,p/64.0,0.0);}
vec4 tnm(vec2 p){return texture(noiseT,p/64.0);}
vec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float u01(uint h){return float(h>>8u)/16777216.0;}
vec4 hash4(uint a){uint x=pcg(a),y=pcg(x),z=pcg(y),w=pcg(z);return vec4(u01(x),u01(y),u01(z),u01(w));}
uint cell(ivec2 c){return uint(c.x+32768)*7919u^uint(c.y+32768)*104729u;}
vec3 octDec(vec2 f){vec3 n=vec3(f,1.0-abs(f.x)-abs(f.y));if(n.z<0.0){vec2 t=(1.0-abs(n.yx))*vec2(n.x>=0.0?1.0:-1.0,n.y>=0.0?1.0:-1.0);n.xy=t;}return normalize(n);}
vec3 toLin(vec3 c){return c*(c*(c*0.305306011+0.682171111)+0.012522878);}
float gust(vec2 p){vec2 q=p-wind.xy*eye.w*3.0;float a=tn(q/11.0).x,b=tn(q/4.3+9.0).y;return clamp((a*0.68+b*0.32-0.30)*2.3,0.0,1.5)*wind.w;}
// 開花の輪：中心からの距離で順に開き、閉じる輪が後から追う。j は花ごとのずれ
float bloomAt(vec2 p,float j){float d=distance(p,blm.xy)+j*2.2;return smoothstep(0.0,3.2,blm.z-d)*(1.0-smoothstep(0.0,5.0,blm.w-d));}
// 灯りがともる輪
float lampAt(vec2 p){return AU.w*smoothstep(0.0,5.0,misc.z-distance(p,vec2(8.0,-4.0)));}
`;
export const LIGHTING = `
uniform sampler2DShadow ssT,sdT;
vec3 skyCol(vec3 d){float x=sqrt(abs(d.y));vec2 k=normalize(KD.xz);float c=smoothstep(-0.35,1.0,dot(vec3(d.x,abs(d.y),d.z),normalize(vec3(k.x,0.18,k.y))));return texture(skyT,vec2(x*0.984+0.008,c*0.5+0.25)).rgb;}
vec3 ambient(vec3 n,float ao){vec2 k=normalize(KD.xz);float s=dot(n.xz,k)*0.5+0.5;vec3 side=mix(AA.rgb,AT.rgb,s*s*(3.0-2.0*s)),a=n.y>0.0?mix(side,AU.rgb,n.y*n.y):mix(side,AG.rgb,-n.y);a+=AG.rgb*(0.34-0.30*n.y);return a*mix(0.55*ao,ao,0.55+0.45*ao);}
float tap(sampler2DShadow t,vec2 uv,float z,vec2 o){return 0.25*(textureLod(t,vec3(uv+vec2(-o.x,-o.y*0.4),z),0.0)+textureLod(t,vec3(uv+vec2(o.x,-o.y*0.7),z),0.0)+textureLod(t,vec3(uv+vec2(-o.x*0.5,o.y),z),0.0)+textureLod(t,vec3(uv+vec2(o.x*0.7,o.y*0.6),z),0.0));}
float shStat(vec3 wp,vec3 n){vec3 a=(SS*vec4(wp+n*0.07,1.0)).xyz;float e=max(abs(a.x),abs(a.y));if(e>=0.995||a.z>=1.0)return 1.0;float s=tap(ssT,a.xy*0.5+0.5,a.z*0.5+0.5-0.00010,vec2(1.3/4096.0,1.3/2048.0));return mix(s,1.0,smoothstep(0.90,0.99,e));}
float shTile(mat4 M,vec3 p,vec2 q){vec3 a=(M*vec4(p,1.0)).xyz;if(max(abs(a.x),abs(a.y))<0.98&&abs(a.z)<1.0)return tap(sdT,a.xy*0.25+0.25+q,a.z*0.5+0.5-0.0006,vec2(1.3*prn.w));return 1.0;}
float shDyn(vec3 wp,vec3 n){return min(shTile(SD,wp+n*(0.006+0.8*shp.z),vec2(0.0)),min(shTile(SBo,wp+n*0.014,vec2(0.5,0.0)),shTile(SCa,wp+n*0.010,vec2(0.0,0.5))));}
float shadowAt(vec3 wp,vec3 n){return mix(1.0,min(shStat(wp,n),shDyn(wp,n)),KD.w);}
float contact(vec3 p){float o=1.0;for(int i=0;i<${NBLOB};i++){vec4 b=blob[i];if(b.w<=0.0)continue;vec3 d=p-b.xyz;float q=length(vec3(d.x,d.y*1.6,d.z))/b.w;o*=1.0-0.55*exp(-q*q*2.2);}return o;}
// 触った灯り・花火のような、動く灯り
vec3 dynLight(vec3 p,vec3 n){vec3 r=vec3(0.0);for(int i=0;i<${NDL};i++){vec4 a=dl[i*2];if(a.w<=0.0)continue;vec3 d=a.xyz-p;float q=dot(d,d),f=sat(1.0-q/(a.w*a.w));if(f<=0.0)continue;r+=dl[i*2+1].rgb*f*f/(0.6+q)*(0.35+0.65*sat(dot(n,normalize(d))));}return r;}
const vec3 LAMPC=${col(0.80, 0.135, 66)};
float ggx(float nh,float r){float a=r*r,d=nh*nh*(a*a-1.0)+1.0;return a*a/(PI*d*d);}
// 空気遠近：遠いほど地平の空の色へ溶ける
vec3 haze(vec3 c,vec3 wp){vec3 v=wp-eye.xyz;float d=length(v);vec3 u=v/d;float f=1.0-exp(-max(0.0,d-HZ.w)*HZ.x*exp(-max(0.0,wp.y-10.0)*HZ.y));vec3 h=skyCol(normalize(vec3(u.x,0.012+0.10*sat(u.y),u.z)));return mix(c,h*HZ.z,f);}
vec3 lin2ok(vec3 c){vec3 q=pow(max(vec3(dot(c,vec3(0.4122214708,0.5363325363,0.0514459929)),dot(c,vec3(0.2119034982,0.6806995451,0.1073969566)),dot(c,vec3(0.0883024619,0.2817188376,0.6299787005))),1e-9),vec3(1.0/3.0));return vec3(dot(q,vec3(0.2104542553,0.7936177850,-0.0040720468)),dot(q,vec3(1.9779984951,-2.4285922050,0.4505937099)),dot(q,vec3(0.0259040371,0.7827717662,-0.8086757660)));}
vec3 ok2lin(vec3 c){float l=c.x+0.3963377774*c.y+0.2158037573*c.z,m=c.x-0.1055613458*c.y-0.0638541728*c.z,s=c.x-0.0894841775*c.y-1.2914855480*c.z;vec3 q=vec3(l*l*l,m*m*m,s*s*s);return vec3(dot(q,vec3(4.0767416621,-3.3077115913,0.2309699292)),dot(q,vec3(-1.2684380046,2.6097574011,-0.3413193965)),dot(q,vec3(-0.0041960863,-0.7034186147,1.7076147010)));}
// 階調：原版の仕上げ（肩のある明るさ・色相を守る・影だけ青紫へ寄せる）を画素ごとに
vec3 display(vec3 c){c=max(c*misc.y,1e-6);float Y=dot(c,vec3(0.2126,0.7152,0.0722)),T=Y*(1.0+Y/30.25)/(1.0+Y)*1.32;vec3 o=lin2ok(c*(T/Y));float L=0.5+(o.x-0.5)*1.06;L=L>0.71?0.71+0.245*(1.0-exp(-(L-0.71)/0.245)):L;L=0.03+max(L,0.0)*0.97;float k=1.06*clamp((1.02-L)/0.16,0.30,1.0),w=0.026*sat((0.66-L)/0.26)*sat((L-0.04)/0.12);o=vec3(L,o.y*k+w*0.14,o.z*k-w);vec3 r=clamp(ok2lin(o),0.0010,0.985);return mix(1.055*pow(r,vec3(1.0/2.4))-0.055,r*12.92,vec3(lessThanEqual(r,vec3(0.0031308))));}
vec3 fin(vec3 c,vec3 wp){return display(haze(c,wp));}
`;
// 雑音の表：64マスで繰り返す滑らかな雑音4本
export function noiseData(N = 512, period = 64) {
  const o = new Uint8Array(N * N * 4), h = (i, j, k) => { let x = Math.imul(((i % period) + period) % period, 374761393) ^ Math.imul(((j % period) + period) % period, 668265263) ^ Math.imul(k + 7, 1274126177); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const T = [0, 1, 2, 3].map((k) => { const t = new Float32Array(period * period); for (let j = 0; j < period; j++) for (let i = 0; i < period; i++) t[j * period + i] = h(i, j, k); return t; }), s = period / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + 0.5) * s, v = (y + 0.5) * s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), i1 = (i + 1) % period, j1 = (j + 1) % period; for (let k = 0; k < 4; k++) { const t = T[k], p = t[j * period + i], q = t[j * period + i1], r = t[j1 * period + i], w = t[j1 * period + i1]; o[(y * N + x) * 4 + k] = (p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b) * 255; } }
  return o;
}
