// 空：色の階段・日輪・月・星・周ごとに増える星座・薄い雲の筋
import { gl, Program, buf, vao } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { RNG, TAU } from '../base/math.js';
const VS = COMMON + `out vec3 vD;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.0-1.0;vec4 a=iVP*vec4(p,0.5,1.0);vD=a.xyz/a.w-eye.xyz;gl_Position=vec4(p,0.99999,1.0);}`;
export const MOONR = 0.028;
const FS = COMMON + LIGHTING + `in vec3 vD;out vec4 o;uniform vec4 uM;uniform vec4 uSn;
const vec3 MC=${col(0.93, 0.045, 88)},HC=${col(0.86, 0.055, 268)},SC=${col(0.90, 0.11, 70)};
void main(){vec3 d=normalize(vD);float px=misc.x;vec3 c=skyCol(d);
 // 高い空の薄い筋雲
 if(d.y>0.0){vec2 p=d.xz/(d.y+0.16);p=rot2(p,0.55);p.x+=eye.w*0.0011;float a=tn(p*vec2(3.0,15.0)+tn(p*4.0).xy*3.4).x,b=tn(p*vec2(8.0,36.0)+7.0).y,e=tn(p*1.7+3.0).z,s=smoothstep(0.46,0.92,a*0.72+b*0.28+(e-0.5)*0.75)*smoothstep(0.02,0.20,d.y)*smoothstep(0.95,0.45,d.y);float w=0.5+0.5*dot(normalize(d.xz),normalize(KD.xz));vec3 cc=mix(AT.rgb*1.0,skyCol(vec3(d.x,0.04,d.z)),0.6)*(1.0+0.30*w*(1.0-misc.w));c=mix(c,cc,s*mix(0.34,0.16,misc.w));}
 float gl2=0.0;
 // 日輪とまわりの光
 float sd=dot(d,uSn.xyz);if(uSn.w>0.0){vec3 k=KC.rgb*uSn.w;c+=SC*(0.55*exp((sd-1.0)/0.075)+7.0*exp((sd-1.0)/0.0045))*uSn.w*0.55;float r=acos(clamp(sd,-1.0,1.0));float disc=smoothstep(0.0125+px,0.0125-px,r);c=mix(c,SC*7.0,disc*uSn.w);gl2=max(gl2,disc*uSn.w);}
 // 星。目盛りの大きさを画面に合わせ、点は画素より小さくしない
 if(AA.w>0.01&&d.y>-0.02){float st=0.0;vec3 sc=vec3(0.0);for(int L=0;L<2;L++){float n=L==0?46.0:92.0;vec3 a=abs(d);int f=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;vec3 q=f==0?d.yzx:f==1?d.xzy:d.xyz;vec2 g=q.xy/abs(q.z)*n;ivec2 i=ivec2(floor(g));vec4 h=hash4(cell(i)+uint(f*2+(q.z>0.0?1:0))*9176u+uint(L)*77u);if(h.w>(L==0?0.84:0.66)){vec2 e=(fract(g)-0.2-0.6*h.xy)/n;float r=length(e),m=pow(h.z,9.0)*0.96+0.035,w=max(px*0.62,0.00042+0.00055*m),tw=0.80+0.20*sin(eye.w*(1.1+2.0*h.x)+h.y*40.0);st=exp(-r*r/(w*w))*m*tw*(L==0?1.6:0.8);sc+=mix(${col(0.92, 0.05, 260)},${col(0.93, 0.06, 80)},h.x)*st;}}
  // 淡い天の川
  vec3 mk=normalize(vec3(0.55,0.42,0.72));float b=dot(d,mk),w=exp(-b*b*17.0),t=tn(d.xz*13.0+d.y*9.0).x*0.6+tn(d.xy*31.0).y*0.4;c+=${col(0.62, 0.05, 285)}*w*smoothstep(0.30,0.85,t)*0.045*AA.w;
  float up=smoothstep(0.0,0.16,d.y);c+=sc*up*AA.w*1.5;gl2=max(gl2,sat(max(sc.r,sc.b)*0.5)*up*AA.w*0.5);}
 // 月：左から照らされた丸い球。模様は雑音で淡く
 if(uM.w>0.0){vec3 z=uM.xyz,x=normalize(cross(vec3(0.0,1.0,0.0),z)),y=cross(z,x);float cz=dot(d,z);if(cz>0.0){vec2 q=vec2(dot(d,x),dot(d,y))/${MOONR.toFixed(4)};float r=length(q);float hb=exp(-max(r-1.0,0.0)*0.62)*0.16+exp(-max(r-1.0,0.0)*0.12)*0.050;c+=mix(HC,MC,0.6)*hb*uM.w*(r>1.0?1.0:0.5);float e=px/${MOONR.toFixed(4)},m=smoothstep(1.0+e,1.0-e,r);if(m>0.0){float zz=sqrt(max(0.0,1.0-r*r));vec3 n=vec3(q,zz);float lit=smoothstep(-0.10,0.55,dot(n,normalize(vec3(-0.42,0.25,0.88))));vec2 u=q*1.35/(0.62+0.38*zz);float a=tn(u*2.1+4.0).x*0.55+tn(u*4.7+11.0).y*0.30+tn(u*10.0+2.0).z*0.15,mar=smoothstep(0.44,0.62,a);vec3 s=MC*mix(1.0,0.62,mar)*(0.92+0.16*tn(u*23.0).x)*mix(0.10,1.0,lit)*mix(0.80,1.0,zz);c=mix(c,s*2.35*uM.w+c*0.15,m);gl2=max(gl2,m*0.55*uM.w);}}}
 o=vec4(display(c),gl2);}`;
// 星座：周を終えるたびに1つ灯る。線は細く淡く、星は少し大きい
const VC = COMMON + `layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;uniform vec4 uC;out vec3 vC;void main(){int v=gl_VertexID;vec4 a=aA,b=aB;float on=smoothstep(a.w,a.w+1.0,uC.x);vec4 p0=VP*vec4(eye.xyz+a.xyz*9000.0,1.0);if(b.w<0.0){vec2 q=vec2(float(v&1)*2.0-1.0,float((v>>1)&1)*2.0-1.0);float s=max(-b.w*0.0040,misc.x*2.6);gl_Position=p0;gl_Position.xy+=q*s*p0.w/vec2(misc.x*shp.w*0.5*uC.y,misc.x*shp.w*0.5);vC=vec3(q,on);}else{vec4 p1=VP*vec4(eye.xyz+b.xyz*9000.0,1.0);if(p0.w<0.0||p1.w<0.0){gl_Position=vec4(0.0,0.0,-2.0,1.0);return;}vec2 d=normalize((p1.xy/p1.w-p0.xy/p0.w)*vec2(uC.y,1.0)+1e-6),n=vec2(-d.y,d.x)/vec2(uC.y,1.0);float t=float(v&1);vec4 p=mix(p0,p1,mix(0.06,0.94,t));p.xy+=n*(float((v>>1)&1)*2.0-1.0)*p.w*1.6/shp.w;gl_Position=p;vC=vec3(9.0,0.0,on*0.45);}gl_Position.z=gl_Position.w*0.99998;}`;
const FC = COMMON + `in vec3 vC;out vec4 o;void main(){float r=length(vC.xy),a=vC.x>5.0?0.55:exp(-r*r*7.0)+0.25*exp(-r*3.0)*smoothstep(1.0,0.6,r);vec3 c=${col(0.92, 0.055, 88)};a*=vC.z*AA.w;o=vec4(sqrt(c)*a*0.9,a*0.35);}`;
// 形は {点(方位°,高度°), 線}。順に：三日月・らくだ・狐・水がめ・椰子・舟・花・とり
export const SIGNS = [
  { p: [[-20, 44, 1.6], [-23, 40, 1], [-23.5, 35.5, 1.2], [-21, 31.5, 1], [-17, 29.5, 1.5], [-19, 34, 0.8], [-19.6, 39, 0.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
  { p: [[28, 34, 1], [30, 38, 1.4], [33, 36, 1], [36, 40, 1.5], [39, 35.5, 1], [41, 29, 1], [38, 29.5, 0.8], [32, 29.5, 0.8], [26.5, 39, 1.2]], l: [[8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7]] },
  { p: [[-48, 30, 1.2], [-44, 33, 1], [-41, 38, 1.4], [-39, 34, 1], [-37, 38, 1.4], [-37.5, 31, 1], [-54, 35, 1.3], [-43, 26, 0.8], [-39, 26, 0.8]], l: [[6, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 8], [1, 7]] },
  { p: [[52, 42, 1], [57, 42, 1], [56, 39, 1], [59, 34, 1.4], [56, 29, 1], [52, 29, 1], [50, 34, 1.4], [53, 39, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
  { p: [[2, 42, 1], [3, 49, 1.6], [-3, 51, 1.1], [-6, 47, 1], [8, 51, 1.1], [11, 47, 1], [3, 55, 1.1]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6]] },
  { p: [[72, 26, 1.1], [75, 23, 1], [82, 23, 1], [85, 26, 1.1], [78.5, 26, 0.8], [78.5, 36, 1.5], [84, 28, 0.9]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6]] },
  { p: [[-72, 38, 1.6], [-76, 41, 1], [-72, 44, 1], [-68, 41, 1], [-68.5, 36, 1], [-75.5, 36, 1], [-72, 27, 1]], l: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]] },
  { p: [[100, 34, 1.3], [105, 39, 1], [110, 34, 1.5], [115, 39, 1], [120, 34, 1.3]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] }];
// 星座のまん中の向き
export const signDir = (k) => { const D = Math.PI / 180, s = SIGNS[k].p, a = s.reduce((v, p) => v + p[0], 0) / s.length, e = s.reduce((v, p) => v + p[1], 0) / s.length; return [Math.sin(a * D) * Math.cos(e * D), Math.sin(e * D), -Math.cos(a * D) * Math.cos(e * D)]; };
export function makeSky(tx) {
  const pr = new Program('sky', VS, FS), pc = new Program('signs', VC, FC), va = gl.createVertexArray(), D = Math.PI / 180, dir = (a, e) => [Math.sin(a * D) * Math.cos(e * D), Math.sin(e * D), -Math.cos(a * D) * Math.cos(e * D)], v = []; SIGNS.forEach((s, k) => { for (const [a, b] of s.l) v.push(...dir(...s.p[a]), k, ...dir(...s.p[b]), 1); for (const p of s.p) v.push(...dir(p[0], p[1]), k, 0, 0, 0, -p[2]); }); const n = v.length / 8, B = buf(new Float32Array(v)), cv = vao([{ loc: 0, buf: B, size: 4, stride: 32, div: 1 }, { loc: 1, buf: B, size: 4, stride: 32, off: 16, div: 1 }]); void RNG; void TAU;
  return { moon: [0, 0, 1, 0], sun: [0, 0, 1, 1], signs: 0,
    draw(asp) { const L = pr.use(tx); gl.uniform4fv(L.uM, this.moon); gl.uniform4fv(L.uSn, this.sun); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(va); gl.drawArrays(gl.TRIANGLES, 0, 3); if (this.signs > 0.01) { const M = pc.use(tx); gl.uniform4f(M.uC, this.signs, asp, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(cv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); } gl.depthMask(true); gl.depthFunc(gl.LESS); } };
}
