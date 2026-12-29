// 水：平らな水面に、風のさざ波と触れた波紋。映り込みは水面で折り返した景色を半分の大きさで描いて使う。水の下の色は砂のシェーダが描き終えている
import { gl, Program, buf, vao, tex2D } from '../gl.js'; import { COMMON, LIGHTING, col, NRIP } from '../glsl.js'; import { heightSrc } from './ground.js'; import { M4 } from '../base/math.js'; import { planes } from '../camera.js';
const WAVE = `uniform float uCalm;
vec2 slope(vec2 p,float px,float dep){float t=eye.w,k=uCalm*smoothstep(0.0,0.5,dep)+0.12;vec2 w=normalize(wind.xy),s=vec2(0.0);float g=0.55+0.6*tn(p*0.05-w*t*0.10).x;
 s+=(tnm(p*0.62+w*t*0.42).xy-0.5)*0.115;s+=(tnm(rot2(p,0.7)*1.55-w*t*0.60).zw-0.5)*0.105;s+=(tnm(rot2(p,-0.5)*4.3+w.yx*t*1.05).xy-0.5)*0.085*(1.0-smoothstep(0.03,0.25,px));s*=k*g;
 for(int i=0;i<${NRIP};i++){vec4 r=rip[i];float a=t-r.z;if(r.w<=0.0||a<0.0||a>9.0)continue;vec2 d=p-r.xy;float q=length(d)+1e-3,f=a*1.05,x=q-f;float e=exp(-x*x*1.7)*exp(-a*0.42)*smoothstep(0.0,0.25,a)/(1.0+q*0.16)*r.w;s+=d/q*e*cos(x*10.5)*0.42;}
 return s;}`;
const VS = COMMON + `HEIGHT
layout(location=0) in vec2 aP;out vec3 vP;void main(){vP=vec3(aP.x,pool.x,aP.y);gl_Position=VP*vec4(vP,1.0);}`;
const FS = COMMON + `HEIGHT` + LIGHTING + WAVE + `
in vec3 vP;out vec4 o;uniform sampler2D refT;uniform vec4 uV,uMn;
void main(){vec2 p=vP.xz;float gh=hAt(p),dep=pool.x-gh;if(dep<-0.01||p.y<-70.0)discard;vec3 V=eye.xyz-vP;float dist=length(V);V/=dist;float px=dist*misc.x;vec2 s=slope(p,px,dep);vec3 N=normalize(vec3(-s.x,1.0,-s.y));
 float nv=max(dot(N,V),0.015),F=0.035+0.965*pow(1.0-nv,4.2);vec2 uv=gl_FragCoord.xy/uV.xy;vec2 off=-s*vec2(0.42,0.80)*min(1.0,9.0/(dist+3.0))*1.7;float bl=clamp(log2(1.0+px*46.0*uCalm)+length(s)*5.0,0.0,2.6);vec3 R=reflect(-V,N);R.y=abs(R.y)+0.01;vec3 r=uV.z>0.5?textureLod(refT,clamp(uv+off,0.002,0.998),bl).rgb:display(skyCol(R));
 // 日の照り返しは光の向き、月の道は目に見える月の向きで。細かなさざ波の粒を立て、面で白く飛ばさない
 vec3 L=normalize(mix(KD.xyz,uMn.xyz,KC.w)),H=normalize(L+V);float sh=mix(1.0,shStat(vP+vec3(0.0,0.05,0.0),vec3(0.0,1.0,0.0)),KD.w*(1.0-KC.w)),rg=mix(0.10,0.20,smoothstep(0.004,0.05,px)),nh=sat(dot(N,H)),sp=ggx(nh,rg)*(0.02+0.98*pow(1.0-sat(dot(V,H)),5.0))*0.25/max(nv,0.12);float gn=tnm(p*vec2(2.6,1.5)+eye.w*vec2(0.21,0.34)).x*0.6+tnm(p*vec2(6.1,3.3)-eye.w*vec2(0.42,0.27)).y*0.4;sp*=mix(1.0,smoothstep(0.50,0.72,gn)*1.7,KC.w*smoothstep(0.1,0.5,uCalm));vec3 g=KC.rgb*sh*sat(L.y*4.0)*min(sp,mix(14.0,2.2,KC.w))*mix(1.0,uMn.w,KC.w);
 // 灯りの照り返しを少し足す（映り込みを使わない画質でも水辺が暖かく見える）
 vec3 b0=display(vec3(0.0));vec3 e=max(display(g*0.9)-b0,0.0);float edge=smoothstep(-0.005,0.035,dep),lip=(1.0-smoothstep(0.004,0.05,dep))*edge;
 vec3 ln=max(display((AU.rgb*1.2+KC.rgb*0.35)*0.75)-b0,0.0);float a=F*edge;o=vec4(r*a+e*edge+ln*lip*0.28,a);}`;
// 水脈：水源から泉へ走る細い流れ
const VT = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec3 aQ;out vec3 vP;out vec3 vQ;void main(){vP=aP.xyz;vQ=vec3(aP.w,aQ.xy);gl_Position=VP*vec4(vP,1.0);}`;
const FT = COMMON + LIGHTING + `in vec3 vP,vQ;out vec4 o;uniform vec4 uF;
const vec3 WC=${col(0.42, 0.070, 205)};
void main(){float s=vQ.x,v=vQ.y,len=vQ.z,t=eye.w;float head=uF.x,tail=uF.y;float wob=(tnm(vec2(s*1.1,uF.w*9.0)).x-0.5)*0.5;float hd=smoothstep(0.0,0.9,head-s-abs(v)*0.45)*smoothstep(0.0,2.2,s-tail);float n=tnm(vec2(s*2.2-t*3.0,v*1.6+uF.w*5.0)).x,m=tnm(vec2(s*6.0-t*6.2,v*4.0)).y;float w=mix(0.30,0.92,hd)*uF.z;float a=smoothstep(pool.x-0.16,pool.x+0.02,vP.y)*smoothstep(w,w-0.30,abs(v+wob*0.45)+(n-0.5)*0.30)*hd;if(a<0.01)discard;
 vec3 V=normalize(eye.xyz-vP),N=normalize(vec3((n-0.5)*0.55+(m-0.5)*0.35,1.0,(m-0.5)*0.5));float nv=max(dot(N,V),0.02),F=0.05+0.95*pow(1.0-nv,4.0);vec3 R=reflect(-V,N);R.y=abs(R.y)+0.02;vec3 L=KD.xyz,H=normalize(L+V);float sh=shadowAt(vP,N);vec3 c=WC*(AU.rgb*0.55+KC.rgb*0.35*sh)+LAMPC*lampAt(vP.xz)*0.05;c=mix(c,skyCol(R),F*0.85);c+=KC.rgb*sh*min(ggx(sat(dot(N,H)),0.20),16.0)*0.05;float fo=smoothstep(0.62,0.78,m*0.6+n*0.4)*0.35+smoothstep(0.9,0.0,head-s)*0.55*hd;c=mix(c,(AU.rgb*0.9+KC.rgb*sh*0.6)*vec3(0.86,0.90,0.90),fo*0.7);o=vec4(fin(c,vP)*a*0.86,a*0.86);}`;
export function makeWater(tx) {
  const H = heightSrc(), fl = (s) => s.replaceAll('HEIGHT', H), pw = new Program('water', fl(VS), fl(FS)), pt = new Program('stream', VT, FT), vb = buf(new Float32Array([-104, -70, 44, -70, 44, 44, -104, 44])), va = vao([{ loc: 0, buf: vb, size: 2 }], buf(new Uint16Array([0, 2, 1, 0, 3, 2]), gl.ELEMENT_ARRAY_BUFFER)); tx.refT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([120, 110, 140, 255]) });
  const S = [], R = { w: 0, h: 0, fb: null };
  return {
    streams: S, calm: 1, on: false, R,
    // 映り込みの描き先。w=0 で使わない
    target(w, h) { if (R.w === w && R.h === h) return; if (R.fb) { gl.deleteFramebuffer(R.fb); gl.deleteTexture(R.t.t); gl.deleteRenderbuffer(R.d); } R.w = w; R.h = h; R.fb = null; if (!w) return; R.t = tex2D({ w, h, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, min: gl.LINEAR_MIPMAP_LINEAR }); gl.bindTexture(gl.TEXTURE_2D, R.t.t); gl.generateMipmap(gl.TEXTURE_2D); R.fb = gl.createFramebuffer(); R.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.t.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R.d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); tx.refT = R.t; },
    // 水面で折り返した視点
    mirror(cam, y) { const M = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * y, 0, 1], VPm = M4.mul(cam.VP, M); return { eye: [cam.eye[0], 2 * y - cam.eye[1], cam.eye[2]], VP: VPm, iVP: M4.inv(VPm), pl: planes(VPm) }; },
    begin() { gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); gl.viewport(0, 0, R.w, R.h); gl.clearColor(0.4, 0.35, 0.45, 0); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    end() { gl.bindTexture(gl.TEXTURE_2D, R.t.t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    // 折れ線 [[x,y,z]…] を幅 hw(m) の帯にする
    addStream(path, hw, seed, H) { const v = [], I = [], K = 6; let s = 0; const n = path.length; for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], p = path[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; if (i) s += Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]); for (let k = 0; k <= K; k++) { const u = (k / K) * 2 - 1, x = p[0] + nx * u * hw, z = p[1] + nz * u * hw; v.push(x, H(x, z) + 0.022 - 0.012 * u * u, z, s, u, 0); } } for (let i = 5; i < v.length; i += 6) v[i] = s; for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k; I.push(a, a + K + 1, a + 1, a + 1, a + K + 1, a + K + 2); } const B = buf(new Float32Array(v)), E = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), q = { va: vao([{ loc: 0, buf: B, size: 4, stride: 24 }, { loc: 1, buf: B, size: 2, stride: 24, off: 16 }], E), B, E, n: I.length, len: s, head: 0, tail: -3, w: 1, seed, path }; S.push(q); return q; },
    drop(q) { const i = S.indexOf(q); if (i >= 0) S.splice(i, 1); gl.deleteBuffer(q.B); gl.deleteBuffer(q.E); gl.deleteVertexArray(q.va); },
    draw(w, h) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); if (S.length) { const L = pt.use(tx); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1.5, -3); for (const q of S) { gl.uniform4f(L.uF, q.head, q.tail, q.w, q.seed); gl.bindVertexArray(q.va); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.POLYGON_OFFSET_FILL); } if (this.on) { const L = pw.use(tx); gl.uniform1f(L.uCalm, this.calm); gl.uniform4fv(L.uMn, this.moon || [0, 1, 0, 0]); gl.uniform4f(L.uV, w, h, R.fb ? 1 : 0, 0); gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); } gl.depthMask(true); gl.disable(gl.BLEND); } };
}
