// 全部のシェーダが共有する土台：大域変数・雑音・影・光・空気・階調。元作品の common.wgsl を WebGL2 へ移した物
import { oklch } from './base/oklch.js';
export const NF = 8;
const f3 = (c) => `vec3(${c.map((v) => v.toFixed(5)).join(',')})`;
export const col = (l, c, h) => f3(oklch(l, c, h));
// 光：キー＝低い金色の日、フィル＝青い空、接触影＝暗い青紫
export const LIGHT = { az: 24, el: 38, sun: [0.94, 0.075, 76], sunI: 3.35, sky: [0.72, 0.085, 258], skyI: 0.86, hor: [0.88, 0.040, 230], horI: 0.72, gnd: [0.66, 0.070, 118], gndI: 0.50 };
export const SUN = (() => { const a = (LIGHT.az * Math.PI) / 180, e = (LIGHT.el * Math.PI) / 180; return [Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)]; })();
const c3 = (l, i) => oklch(...l).map((v) => v * i);
export const LC = { sun: c3(LIGHT.sun, LIGHT.sunI), sky: c3(LIGHT.sky, LIGHT.skyI), hor: c3(LIGHT.hor, LIGHT.horI), gnd: c3(LIGHT.gnd, LIGHT.gndI) };
export const GLOBALS = `
layout(std140) uniform Globals {
  mat4 VP; mat4 iVP; mat4 SH[3];      // 影：0=姫のまわり 1=丘 2=谷
  vec4 eye;                            // xyz, 時刻
  vec4 wind;                           // 風下 xz, 風速, 突風の強さ
  vec4 scroll;                         // 突風模様の移動 xz, 揺れの位相, 雲影の移動
  vec4 misc;                           // 1画素の角度, 露光, 谷の開花の輪(m), 影の素子
  vec4 shx;                            // 影1画素の大きさ m（3つ）, 縦解像度
  vec4 FA[${NF}];                      // 花畑：中心 xz, 向き, 開いた割合
  vec4 FB[${NF}];                      // 開花の起点 xz, 開く輪の半径, 閉じる輪の半径
  vec4 FC[${NF}];                      // 花色 rgb(線形), 種
  vec4 blob[16];                       // 接触影：xyz, 半径
  vec4 tree;                           // 大樹：xz, 満開 0..1, ざわめき
  vec4 pr;                             // 姫の足もと xyz, 草を分ける半径
};`;
export const COMMON = GLOBALS + `
const float PI=3.14159265,TAU=6.2831853;
uniform sampler2D noiseT,gsT; uniform sampler2DShadow sh0,sh1,sh2;
#define sat(x) clamp(x,0.0,1.0)
const vec3 SUN=${f3(SUN)}; const vec3 SUNC=${f3(LC.sun)},SKYC=${f3(LC.sky)},HORC_=${f3(LC.hor)},GNDC=${f3(LC.gnd)};
const vec3 SHV=${col(0.55, 0.10, 280)};
vec4 tn(vec2 p){return textureLod(noiseT,p/64.0,0.0);}
vec4 tnm(vec2 p){return texture(noiseT,p/64.0);}
vec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float u01(uint h){return float(h>>8u)/16777216.0;}
vec4 hash4(uint a){uint x=pcg(a),y=pcg(x),z=pcg(y),w=pcg(z);return vec4(u01(x),u01(y),u01(z),u01(w));}
vec3 octDec(vec2 f){vec3 n=vec3(f,1.0-abs(f.x)-abs(f.y));if(n.z<0.0){vec2 t=(1.0-abs(n.yx))*vec2(n.x>=0.0?1.0:-1.0,n.y>=0.0?1.0:-1.0);n.xy=t;}return normalize(n);}
vec3 toLin(vec3 c){return c*(c*(c*0.305306011+0.682171111)+0.012522878);}
// 風：同じ突風を草・花・布・髪・花びらが読むので、揺れが連動する
float gust(vec2 p){vec2 q=p-scroll.xy;float a=tn(rot2(q,0.3)/46.0).x,b=tn(q/17.0+9.0).y;return clamp((a*0.68+b*0.32-0.30)*2.3,0.0,1.5);}
// 花畑の開き具合：起点からの輪。閉じる輪が後から追う
float bloomAt(int f,vec2 p,float j){float d=distance(p,FB[f].xy)+j*1.6;return smoothstep(0.0,2.4,FB[f].z-d)*(1.0-smoothstep(0.0,3.0,FB[f].w-d));}
`;
export const LIGHTING = `
float tap(sampler2DShadow t,vec2 uv,float z,float o){return 0.25*(textureLod(t,vec3(uv+vec2(-o,-o*0.4),z),0.0)+textureLod(t,vec3(uv+vec2(o,-o*0.7),z),0.0)+textureLod(t,vec3(uv+vec2(-o*0.5,o),z),0.0)+textureLod(t,vec3(uv+vec2(o*0.7,o*0.6),z),0.0));}
float shHill(vec3 wp,vec3 n){vec3 a=(SH[1]*vec4(wp+n*(0.05+1.2*shx.y),1.0)).xyz;float e=max(abs(a.x),abs(a.y)),k=a.z<0.999?1.0-smoothstep(0.80,0.98,e):0.0,s=1.0;if(k>0.0)s=tap(sh1,a.xy*0.5+0.5,a.z*0.5+0.5-0.0006,1.1/2048.0);if(k<1.0){vec3 b=(SH[2]*vec4(wp+n*1.1*shx.z,1.0)).xyz;float q=1.0;if(max(abs(b.x),abs(b.y))<0.985&&b.z<0.999)q=tap(sh2,b.xy*0.5+0.5,b.z*0.5+0.5-0.0008,1.0/2048.0);s=mix(q,s,k);}return s;}
float shNear(vec3 wp,vec3 n,float r){vec3 a=(SH[0]*vec4(wp+n*(0.004+0.6*shx.x),1.0)).xyz;if(max(abs(a.x),abs(a.y))<0.98&&abs(a.z)<1.0)return tap(sh0,a.xy*0.5+0.5,a.z*0.5+0.5-0.0005,r*misc.w);return 1.0;}
// 地面と草花が受ける影。焼いた絵（gsT）を読み、丘の外は谷の影へなめらかにつなぐ
float shGround(vec3 wp,vec3 n){float e=max(abs(wp.x),abs(wp.z)),k=smoothstep(64.0,73.0,e);float s=k<1.0?textureLod(gsT,wp.xz/150.0+0.5,0.0).x:1.0;return k>0.0?mix(s,shHill(wp,n),k):s;}
float shadowAt(vec3 wp,vec3 n){return min(shHill(wp,n),shNear(wp,n,1.4));}
// 雲の影：ゆっくり丘を渡る
float cloudShade(vec2 p){float n=tn((p+vec2(scroll.w,scroll.w*0.3))/330.0).z*0.7+tn((p+vec2(scroll.w*1.1,0.0))/120.0+5.0).x*0.3;return mix(0.66,1.0,smoothstep(0.34,0.56,n+0.30*exp(-dot(p,p)/6000.0)));}
vec3 ambient(vec3 n,float ao){float up=n.y*0.5+0.5;vec3 sky=mix(HORC_,SKYC,sat(n.y));return mix(GNDC,sky,smoothstep(0.05,0.85,up))*mix(GNDC*0.28+0.12,vec3(1.0),ao)*ao;}
vec3 shadeAmb(vec3 a,float k){float l=dot(a,vec3(0.30,0.55,0.15));return mix(a,l*vec3(1.62,1.44,1.40),k);}
vec3 veil(float sh,float ao){return SHV*(0.030+0.230*(1.0-sh))*(0.35+0.65*ao);}
// 動く物の足もと：暗い青紫の接触影
float contact(vec3 p){float o=1.0;for(int i=0;i<16;i++){vec4 b=blob[i];if(b.w<=0.0)continue;vec3 d=p-b.xyz;float q=length(vec3(d.x,d.y*1.6,d.z))/b.w;o*=1.0-0.62*exp(-q*q*2.2);}return o;}
// 空気遠近：晴れた日の薄い青。遠い谷ほど空の色へ溶ける
vec3 haze(vec3 c,vec3 wp){vec3 v=wp-eye.xyz;float d=length(v);float hh=exp(-max(0.0,wp.y-30.0)/520.0);float f=(1.0-exp(-max(0.0,d-60.0)*0.00052))*hh;float sd=pow(sat(dot(v/d,SUN)),6.0);vec3 col=mix(HORC_*1.10,SUNC*0.36,sd*0.45);return mix(c,col,f*0.92);}
// 階調：露光→なだらかな肩→sRGB。色相の崩れを抑える
vec3 curve(vec3 x){vec3 a=x*(x*2.51+0.03),b=x*(x*2.43+0.59)+0.14;return clamp(a/b,0.0,1.0);}
vec3 display(vec3 c){c=max(c,0.0)*misc.y;float pk=max(c.r,max(c.g,c.b));c=mix(curve(c),curve(vec3(pk))*c/max(pk,1e-4),0.45);return mix(1.055*pow(c,vec3(1.0/2.4))-0.055,c*12.92,vec3(lessThanEqual(c,vec3(0.0031308))));}
`;
// 雑音の表：64マスで繰り返す滑らかな雑音4本
export function noiseData(N = 512, period = 64) {
  const o = new Float32Array(N * N * 4), h = (i, j, k) => { let x = Math.imul(((i % period) + period) % period, 374761393) ^ Math.imul(((j % period) + period) % period, 668265263) ^ Math.imul(k + 7, 1274126177); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const T = [0, 1, 2, 3].map((k) => { const t = new Float32Array(period * period); for (let j = 0; j < period; j++) for (let i = 0; i < period; i++) t[j * period + i] = h(i, j, k); return t; }), s = period / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + 0.5) * s, v = (y + 0.5) * s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), i1 = (i + 1) % period, j1 = (j + 1) % period; for (let k = 0; k < 4; k++) { const t = T[k], p = t[j * period + i], q = t[j * period + i1], r = t[j1 * period + i], w = t[j1 * period + i1]; o[(y * N + x) * 4 + k] = p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; } }
  return o;
}
