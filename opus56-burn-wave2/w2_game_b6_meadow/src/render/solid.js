// 立体の部品（建物・木の幹・小物）。頂点 16 バイト：位置 i16x3・材質・揺れ・法線・色
import { gl, Program, buf, vao, view } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { SKYF } from './sky.js'; import { mesh16, W } from '../world.js';
const VS = COMMON + `layout(location=0) in vec3 aP;layout(location=1) in vec2 aM;layout(location=2) in vec2 aN;layout(location=3) in vec4 aC;uniform vec3 uC,uH;uniform mat4 M;uniform mat4 uVP;uniform float uPass;out vec3 vP,vN,vL,vLN;out vec4 vC;flat out int vM;
void main(){vec3 l=uC+aP*uH;vec3 n=octDec(aN);vL=l;vLN=n;vec4 w=M*vec4(l,1.0);vec3 wn=normalize(mat3(M)*n);float sw=aM.y/255.0;if(sw>0.0){float g=wind.z*mix(1.0,gust(w.xz)*1.5,wind.w),f=scroll.z*2.2+dot(w.xyz,vec3(0.35,0.5,0.31));w.xyz+=vec3(wind.x,0.02*sin(f*1.7),wind.y)*sw*(0.010*g+0.004*g*sin(f)+0.0022*g*sin(f*2.7+l.x*5.0));}
 vP=w.xyz;vN=wn;vC=vec4(toLin(aC.rgb),aC.a);vM=int(aM.x+0.5);gl_Position=uPass>0.5?uVP*vec4(w.xyz-wn*0.012*step(uPass,1.5),1.0):VP*w;}`;
const FS = COMMON + LIGHTING + SKYF + `in vec3 vP,vN,vL,vLN;in vec4 vC;flat in int vM;out vec4 o;const vec3 WARM=${col(0.86, 0.12, 72)},MOSS=${col(0.56, 0.095, 124)};
// 樹皮の凹凸：u.x=幹を回る向き, u.y=伸びる向き（m）。割れ目 0 〜 畝 1
float barkH(vec2 q){float a=tnm(q*vec2(7.5,1.35)).x,b=tnm(q*vec2(15.0,3.1)+7.0).y,f=tnm(q*vec2(48.0,9.0)).z;return sat(smoothstep(0.0,0.26,abs(a-0.5)*1.7)*0.62+smoothstep(0.0,0.24,abs(b-0.5)*1.6)*0.28+0.22*(f-0.3));}
// 高さと傾き（dh/du.x, dh/du.y）
vec3 barkG(vec2 u,float e){vec4 w=tnm(u*vec2(1.3,0.55));vec2 q=u+vec2((w.x-0.5)*0.16,(w.y-0.5)*0.30);float h=barkH(q);return vec3(h,(barkH(q+vec2(e,0.0))-h)/e,(barkH(q+vec2(0.0,e*3.0))-h)/(e*3.0));}
vec2 faceUV(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
void main(){float d=distance(vP,eye.xyz),px=d*misc.x;vec3 V=normalize(eye.xyz-vP),n=normalize(vN);if(dot(n,V)<0.0)n=-n;vec3 c=vC.rgb;float ao=vC.a;int m=vM;vec2 uv=faceUV(vL,vLN);vec4 nz=tnm(uv*1.7);float det=1.0-smoothstep(0.012,0.06,px),tr=0.0,wrap=0.15,spec=0.02,glo=14.0;vec3 emi=vec3(0.0);
 if(m==1){vec4 s=tnm(uv*vec2(0.7,0.35));c*=0.86+0.22*s.x+0.10*(nz.y-0.5);c*=1.0-0.10*smoothstep(0.58,0.8,tnm(uv*vec2(3.0,0.5)+9.0).x);}
 else if(m==2||m==19){vec2 sz=m==19?vec2(0.30,0.26):vec2(0.62,0.30);float r=floor(uv.y/sz.y);vec2 u=vec2(uv.x/sz.x+0.5*mod(r,2.0),uv.y/sz.y),id=floor(u),f=fract(u);vec4 h=hash4(uint(int(id.x)+30000)*9277u+uint(int(id.y)+30000)*26699u);float e=min(min(f.x,1.0-f.x)*sz.x,min(f.y,1.0-f.y)*sz.y),j=smoothstep(0.008,0.032,e);float d2=1.0-smoothstep(0.05,0.26,px);c*=mix(mix(1.0,0.84+0.30*h.x,d2)*0.92,mix(0.52,0.82+0.34*h.x,j),det)*(0.80+0.30*tnm(uv*vec2(0.21,0.30)).x);n=normalize(n+(h.yzw-0.5)*0.22*det);}
 else if(m==3||m==11){vec2 al=abs(vLN.y)>0.8?uv.yx:uv;vec4 g=tnm(vec2(al.x*22.0,al.y*1.3)),g2=tnm(vec2(al.x*5.0,al.y*0.6));c*=0.80+0.30*g2.x+0.26*(g.x-0.5)*det;
  if(m==11&&vL.y<6.6&&length(vL.xz)<7.5){vec3 N=normalize(vN);float R=length(vL.xz),wr=smoothstep(1.75,2.5,R);vec2 tg=vec2(-vL.z,vL.x)/max(R,0.01);float al2=mix(vL.y,-R,wr);vec2 rt=vec2(atan(abs(N.y)+0.02,dot(N.xz,tg))*0.27+0.6*tnm(vL.xz*0.35).x*wr,al2);
   float e=max(0.0045,px*0.9),k=0.020*det;vec2 an=pow(abs(N.xz)+0.001,vec2(4.0));an/=an.x+an.y;vec3 up=vec3(0.0,1.0,0.0),gd=vec3(0.0);float hb=0.0;
   if(wr<0.99){float t=1.0-wr;if(an.x>0.06){vec3 g=barkG(vec2(vL.z,vL.y),e);hb+=g.x*an.x*t;gd+=(vec3(0.0,0.0,1.0)*g.y+up*g.z)*an.x*t;}if(an.y>0.06){vec3 g=barkG(vec2(vL.x+31.0,vL.y),e);hb+=g.x*an.y*t;gd+=(vec3(1.0,0.0,0.0)*g.y+up*g.z)*an.y*t;}}
   if(wr>0.01){vec3 ax=normalize(vec3(vL.x,0.0,vL.z)),g=barkG(rt,e);hb+=g.x*wr;gd+=(cross(ax,N)*(-g.y)-ax*g.z)*wr;}n=normalize(N-(gd-N*dot(gd,N))*k);if(dot(n,V)<0.05)n=normalize(n+V*(0.05-dot(n,V)));
   c=vC.rgb*mix(1.0,mix(0.50,1.13,smoothstep(0.05,0.75,hb)),mix(0.5,1.0,det))*(0.90+0.22*tnm(vec2(vL.x+vL.z,vL.y*0.6)*0.9).x);ao*=mix(1.0,mix(0.72,1.0,smoothstep(0.0,0.5,hb)),det);float ms=smoothstep(0.50,0.72,tnm(vL.xz*1.3+vL.y*0.7).z*0.7+0.3*tnm(vL.xz*5.0+vL.y*2.0).x)*smoothstep(0.15,0.75,N.y+0.25*(1.0-smoothstep(0.3,1.4,vL.y)))*(1.0-smoothstep(0.8,2.6,vL.y));c=mix(c,MOSS*(0.55+0.30*hb),0.60*ms);}}
 else if(m==4){vec4 h=tnm(vL.xz*1.9);c*=0.74+0.50*h.x;spec=0.05;glo=22.0;}
 else if(m==5){tr=0.6;wrap=0.45;c*=0.82+0.36*nz.x;}else if(m==6){tr=0.85;wrap=0.5;c*=0.90+0.2*nz.y;}
 else if(m==7){vec3 R=reflect(-V,n);float fr=0.05+0.95*pow(1.0-sat(dot(n,V)),5.0);emi=skyBase(vec3(R.x,abs(R.y),R.z))*mix(0.2,0.9,fr)+c*WARM*0.25;c*=0.12;}
 else if(m==8||m==13||m==18||m==21){vec3 R=reflect(-V,n);float f=m==8?0.75:0.05+0.5*pow(1.0-sat(dot(n,V)),4.0);emi=skyBase(vec3(R.x,abs(R.y)*0.9+0.05,R.z))*(m==8?c:vec3(1.0))*f;spec=m==8?0.9:0.4;glo=60.0;if(m==8)c*=0.35;}
 else if(m==10){float wv=sin(vL.x*260.0)*sin(vL.y*260.0+vL.z*260.0);c*=0.92+0.16*nz.x+0.05*wv*det;tr=0.35;wrap=0.3;}
 else if(m==12||m==20){vec4 g=tnm(vec2(uv.x*26.0,uv.y*2.0));c*=0.78+0.32*nz.x+0.40*(g.x-0.5)*det;n=normalize(n+vec3(g.x-0.5,0.0,g.y-0.5)*0.5*det);}
 else if(m==14)emi=c*WARM*1.2;else if(m==15){vec4 s=tnm(vL.xz*1.1+vL.y*0.7);c*=0.66+0.55*s.x;c=mix(c,MOSS*(0.7+0.6*s.y),smoothstep(0.45,0.85,n.y*0.7+s.z*0.5)*0.75);n=normalize(n+(s.xyz-0.5)*0.5);}
 else c*=0.92+0.16*nz.x;
 vec3 N0=normalize(vN);if(dot(N0,V)<0.0)N0=-N0;float sh=cloudShade(vP.xz)*shadowAt(vP,N0),nl=dot(n,SUN),dif=sat((nl+wrap)/(1.0+wrap)),bk=sat(-nl)*tr*0.7+pow(sat(dot(-V,SUN)),4.0)*tr*0.4;float lf=1.0-smoothstep(0.1,0.4,tr),lit=sh*mix(1.0,smoothstep(-0.05,0.22,nl),lf);float ct=contact(vP);
 vec3 r=c*(SUNC*sh*(dif+bk)+ambient(n,ao)*mix(vec3(1.0),mix(vec3(1.05,0.99,1.04),vec3(1.07,0.95,1.10),lf),1.0-lit)*ct)+veil(lit,ao)*mix(0.50,0.66,lf)+emi+SUNC*sh*spec*pow(sat(dot(n,normalize(V+SUN))),glo)*step(0.0,nl);o=vec4(display(haze(r,vP)),1.0);}`;
let P = null; const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export const solidProgram = () => P || (P = new Program('solid', VS, FS));
let PS = null; export const solidShadow = () => PS || (PS = new Program('solidSh', VS, 'out vec4 o;void main(){o=vec4(1.0);}'));
export class Solid {
  // d：mesh16 が返す形（v:16バイト頂点, i, c, h）
  constructor(d) { this.c = d.c; this.h = d.h; this.n = d.n; this.ty = d.i instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; const b = buf(d.v); this.vao = vao([{ loc: 0, buf: b, size: 3, type: gl.SHORT, norm: true, stride: 16 }, { loc: 1, buf: b, size: 2, type: gl.UNSIGNED_BYTE, stride: 16, off: 6 }, { loc: 2, buf: b, size: 2, type: gl.BYTE, norm: true, stride: 16, off: 8 }, { loc: 3, buf: b, size: 4, type: gl.UNSIGNED_BYTE, norm: true, stride: 16, off: 12 }], buf(d.i, gl.ELEMENT_ARRAY_BUFFER)); this.M = ID; this.lo = d.c.map((v, a) => v - d.h[a]); this.hi = d.c.map((v, a) => v + d.h[a]); this.tris = d.n / 3; }
  draw(L) { gl.uniform3fv(L.uC, this.c); gl.uniform3fv(L.uH, this.h); gl.uniformMatrix4fv(L.M, false, this.M); gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, this.n, this.ty, 0); }
}
// 自作の Mesh（base/mesh.js）→ 16 バイト頂点
export function fromMesh(m, tint) { const n = m.P.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) { const v = m.P[k * 3 + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } const c = lo.map((v, a) => (v + hi[a]) / 2), h = lo.map((v, a) => Math.max(1e-3, (hi[a] - v) / 2)), vb = new ArrayBuffer(n * 16), i16 = new Int16Array(vb), i8 = new Int8Array(vb), u8 = new Uint8Array(vb);
  for (let k = 0; k < n; k++) { for (let a = 0; a < 3; a++) i16[k * 8 + a] = Math.round(((m.P[k * 3 + a] - c[a]) / h[a]) * 32767); u8[k * 16 + 6] = m.X[k] & 255; u8[k * 16 + 7] = (m.X[k] >> 10) & 255; let x = m.N[k * 3], y = m.N[k * 3 + 1], z = m.N[k * 3 + 2]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let a = x / s, b = y / s; if (z < 0) [a, b] = [(1 - Math.abs(b)) * (a >= 0 ? 1 : -1), (1 - Math.abs(a)) * (b >= 0 ? 1 : -1)]; i8[k * 16 + 8] = Math.round(a * 127); i8[k * 16 + 9] = Math.round(b * 127); const C = m.C[k]; u8[k * 16 + 12] = C & 255; u8[k * 16 + 13] = (C >> 8) & 255; u8[k * 16 + 14] = (C >> 16) & 255; u8[k * 16 + 15] = C >>> 24; }
  return { v: u8, i: n <= 65535 ? new Uint16Array(m.I) : new Uint32Array(m.I), c, h, n: m.I.length }; }
export const packedSolid = (P0, s) => new Solid(mesh16(P0, s));
