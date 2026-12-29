// 立体の部品（建物・木の幹・小物）。頂点 16 バイト：位置 i16x3・材質・揺れ・法線・色
import { gl, Program, buf, vao, view } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { SKYF } from './sky.js'; import { mesh16, W } from '../world.js';
const VS = COMMON + `layout(location=0) in vec3 aP;layout(location=1) in vec2 aM;layout(location=2) in vec2 aN;layout(location=3) in vec4 aC;uniform vec3 uC,uH;uniform mat4 M;uniform mat4 uVP;uniform float uPass;out vec3 vP,vN,vL,vLN;out vec4 vC;flat out int vM;
void main(){vec3 l=uC+aP*uH;vec3 n=octDec(aN);vL=l;vLN=n;vec4 w=M*vec4(l,1.0);vec3 wn=normalize(mat3(M)*n);float sw=aM.y/255.0;if(sw>0.0){float g=wind.z*mix(1.0,gust(w.xz)*1.5,wind.w),f=scroll.z*2.2+dot(w.xyz,vec3(0.35,0.5,0.31));w.xyz+=vec3(wind.x,0.02*sin(f*1.7),wind.y)*sw*(0.010*g+0.004*g*sin(f)+0.0022*g*sin(f*2.7+l.x*5.0));}
 vP=w.xyz;vN=wn;vC=vec4(toLin(aC.rgb),aC.a);vM=int(aM.x+0.5);gl_Position=uPass>0.5?uVP*vec4(w.xyz-wn*0.012*step(uPass,1.5),1.0):VP*w;}`;
const FS = COMMON + LIGHTING + SKYF + `in vec3 vP,vN,vL,vLN;in vec4 vC;flat in int vM;out vec4 o;const vec3 WARM=${col(0.86, 0.12, 72)},MOSS=${col(0.56, 0.095, 124)};
vec2 faceUV(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
void main(){float d=distance(vP,eye.xyz),px=d*misc.x;vec3 V=normalize(eye.xyz-vP),n=normalize(vN);if(dot(n,V)<0.0)n=-n;vec3 c=vC.rgb;float ao=vC.a;int m=vM;vec2 uv=faceUV(vL,vLN);vec4 nz=tnm(uv*1.7);float det=1.0-smoothstep(0.012,0.06,px),tr=0.0,wrap=0.15,spec=0.02,glo=14.0;vec3 emi=vec3(0.0);
 if(m==1){vec4 s=tnm(uv*vec2(0.7,0.35));c*=0.86+0.22*s.x+0.10*(nz.y-0.5);c*=1.0-0.10*smoothstep(0.58,0.8,tnm(uv*vec2(3.0,0.5)+9.0).x);}
 else if(m==2||m==19){vec2 sz=m==19?vec2(0.30,0.26):vec2(0.62,0.30);float r=floor(uv.y/sz.y);vec2 u=vec2(uv.x/sz.x+0.5*mod(r,2.0),uv.y/sz.y),id=floor(u),f=fract(u);vec4 h=hash4(uint(int(id.x)+30000)*9277u+uint(int(id.y)+30000)*26699u);float e=min(min(f.x,1.0-f.x)*sz.x,min(f.y,1.0-f.y)*sz.y),j=smoothstep(0.008,0.032,e);float d2=1.0-smoothstep(0.05,0.26,px);c*=mix(mix(1.0,0.84+0.30*h.x,d2)*0.92,mix(0.52,0.82+0.34*h.x,j),det)*(0.80+0.30*tnm(uv*vec2(0.21,0.30)).x);n=normalize(n+(h.yzw-0.5)*0.22*det);}
 else if(m==3||m==11){vec2 al=abs(vLN.y)>0.8?uv.yx:uv;vec4 g=tnm(vec2(al.x*22.0,al.y*1.3)),g2=tnm(vec2(al.x*5.0,al.y*0.6));c*=0.80+0.30*g2.x+0.26*(g.x-0.5)*det;
  if(m==11){float a=atan(vL.z,vL.x);vec4 b1=tnm(vec2(a*2.6+0.5*g2.y,vL.y*1.1)*2.0),b2=tnm(vec2(a*7.0,vL.y*2.6)*2.0);float cr=smoothstep(0.38,0.52,b1.x*0.6+b2.y*0.4);float r0=1.0-smoothstep(1.2,3.6,length(vL.xz));c*=mix(1.0,mix(0.55,1.10,cr),det*r0);c=mix(c,MOSS*0.62,0.55*smoothstep(0.50,0.75,nz.z*0.6+0.4*smoothstep(3.0,0.0,vL.y))*smoothstep(4.5,0.0,vL.y));n=normalize(n+(vec3(b1.y,b2.x,b1.w)-0.5)*0.75*det*r0);}}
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
