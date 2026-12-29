// 砂の地面：近く（泉の町）は距離で細かさが変わる升目、遠くの砂丘と岩山は先に間引いた網。色と凹凸は画素ごとに決める
import { gl, Program, buf, vao, tex2D, view } from '../gl.js'; import { COMMON, LIGHTING, col, NRIP } from '../glsl.js'; import { W } from '../world.js'; import { inBox } from '../camera.js'; import { unchan, unmesh } from '../base/unpack.js';
const HT = `uniform highp sampler2D hN;const float NC=NEARC;const int NN=NEARN;
float hAt(vec2 p){vec2 u=clamp(p/NC+float(NN)*0.5,vec2(0.0),vec2(float(NN)-1.001));ivec2 i=ivec2(floor(u));vec2 f=u-vec2(i);float a=texelFetch(hN,i,0).x,b=texelFetch(hN,i+ivec2(1,0),0).x,c=texelFetch(hN,i+ivec2(0,1),0).x,d=texelFetch(hN,i+ivec2(1,1),0).x;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}`;
export const heightSrc = () => HT.replace('NEARC', W.near.c.toFixed(5)).replace('NEARN', String(W.near.N));
// 水の下に見える物の色：深さで青緑へ沈む。水ぎわの揺れる光も
export const WATER = `
const vec3 WABS=vec3(1.15,0.30,0.24),WCOL=${col(0.50, 0.085, 205)},WDEEP=${col(0.34, 0.080, 225)};
float caust(vec2 p,float t){vec2 a=p*0.55+vec2(t*0.05,t*0.031);float u=tnm(a*3.1+tn(a*1.7).yz*2.2).x,v=tnm(a*3.4-vec2(t*0.11,-t*0.07)+tn(a*1.3+5.0).xy*2.4).y;float k=1.0-abs(u-v)*3.0;return pow(sat(k),3.0)*0.8*(1.0-0.75*KC.w);}
vec3 underwater(vec3 c,vec3 wp,vec3 alb){float d=pool.x-wp.y;vec3 V=normalize(eye.xyz-wp);float cz=sqrt(1.0-(1.0-V.y*V.y)*0.5625),l=d/cz+d*1.3;vec3 T=exp(-WABS*l*0.62);vec3 amb=AU.rgb*0.9+KC.rgb*max(KD.y,0.0)*0.8;return c*T+mix(WCOL,WDEEP,sat(d*0.35))*amb*(1.0-exp(-l*0.34))*0.62+alb*0.0;}`;
export const SANDTEX = `
uniform sampler2D ripT,nN,cA,cB,cM,cF,lampT,dynT,trT;
// 手前の絵の座標。x=東, y=南
vec2 uvN(vec2 p){return p/(NC*float(NN))+0.5+0.5/float(NN);}
const vec3 DRY0=${col(0.775, 0.083, 71)},DRY1=${col(0.735, 0.092, 62)},DRY2=${col(0.80, 0.070, 78)},STKD=${col(0.695, 0.100, 58)},STKL=${col(0.845, 0.062, 79)},LEED=${col(0.690, 0.088, 64)},LEEL=${col(0.855, 0.064, 78)},STRK=${col(0.695, 0.100, 60)},PATHC=${col(0.590, 0.080, 58)},DEPC=${col(0.84, 0.056, 80)},WET0=${col(0.630, 0.082, 77)},WET1=${col(0.495, 0.070, 80)},SALTC=${col(0.90, 0.028, 82)},GRN=${col(0.50, 0.085, 118)},GRN2=${col(0.60, 0.100, 122)};
const vec3 RK0=${col(0.655, 0.078, 50)},RK1=${col(0.715, 0.070, 62)},RS0=${col(0.585, 0.072, 42)},RS1b=${col(0.665, 0.070, 56)},RC0=${col(0.700, 0.080, 58)},RC1=${col(0.765, 0.062, 72)},RV=${col(0.525, 0.064, 40)},RD=${col(0.79, 0.055, 72)};
float h11(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
vec3 rockCol(vec3 p,float slope){float dc=distance(p,vec3(163.0,40.0,-1245.0)),fr=step(520.0,dc),per=6.5+10.5*fr;vec2 q=vec2(p.x,-p.z);float dp=(1.15*sin(q.x*0.0019+1.3*sin(q.y*0.0013))+0.70*sin(q.y*0.0031+q.x*0.0023))*(0.55+0.45*fr),zz=p.y+(tn(p.xz*0.012*4.0).x-0.5)*per*0.45,u=zz/per+dp,t=u+sin(u*0.357)+0.5*sin(u*0.83+1.0),f=fract(t),k=floor(t),hd=smoothstep(0.40,0.60,f)*(1.0-smoothstep(0.93,1.0,f)),rn=tn(p.xz*0.045*3.0).y;
 vec3 m=mix(RK0,RK1,smoothstep(0.35,0.65,rn)),c=mix(m,mix(mix(RS0,RS1b,h11(k)),mix(RC0,RC1,h11(k+7.0)),hd),0.10+0.70*smoothstep(0.2,0.85,h11(k+3.0)));float f2=fract(t*1.9+0.3);c=mix(c,RD,smoothstep(0.35,0.55,f2)*(1.0-smoothstep(0.88,1.0,f2))*0.16);float v=tnm(vec2(p.x+p.z,p.y*0.08)*0.5).z;c=mix(c,RV,smoothstep(0.50,0.70,v)*smoothstep(0.6,1.0,slope)*0.5);return c*(0.93+0.14*tnm(p.xz*0.7+p.y).x);}
`;
const VS = (near) => COMMON + `HEIGHT
${near ? 'layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;' : 'layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;uniform vec3 uLo,uEx;out vec3 vN;'}
out vec3 vP;void main(){${near ? `float s=aI.z,L=aI.w;vec2 g=aG*32.0,p=aI.xy+g*s;float d=distance(vec3(p.x,hAt(p),p.y),eye.xyz),r=misc2x*exp2(L),k=smoothstep(r*0.78,r*0.98,d);vec2 o=fract(g*0.5)*2.0;p-=o*s*k;float y=hAt(p);if(aG.x>1.5){}vP=vec3(p.x,y,p.y);` : 'vP=uLo+aP*uEx;vN=octDec(aN);'}gl_Position=VP*vec4(vP,1.0);}`;
const FS = (near) => COMMON + `HEIGHT` + LIGHTING + WATER + SANDTEX + `in vec3 vP;${near ? '' : 'in vec3 vN;'}out vec4 o;
void main(){vec3 wp=vP,V=eye.xyz-wp;
#ifdef EDGE
if(max(abs(wp.x),abs(wp.z))<127.6)discard;
#endif
float dist=length(V);V/=dist;vec2 p=wp.xz;float px=dist*misc.x;
 float wet=0.0,salt=0.0,pathw=0.0,slide=0.0,dep=0.0,streak=0.0,green=0.0,rock=0.0,ao=1.0,svis=1.0;vec3 N;
${near ? ` vec2 uv=uvN(p);vec2 g=texture(nN,uv).xy;N=normalize(vec3(-g.x,1.0,-g.y));vec4 a=texture(cA,uv),b=texture(cB,uv);wet=a.x;salt=a.y;pathw=a.z;slide=a.w;dep=b.x;streak=b.y;green=b.z;ao=b.w;vec2 um=p/2048.0+0.5;vec4 mm=texture(cM,um);svis=mix(mm.b,mm.a,KC.w);`
  : ` N=normalize(vN);vec2 um=p/2048.0+0.5,uf=p/6144.0+0.5;float iM=smoothstep(0.5,0.48,max(abs(um.x-0.5),abs(um.y-0.5))),iF=smoothstep(0.5,0.47,max(abs(uf.x-0.5),abs(uf.y-0.5)));vec4 a=mix(mix(vec4(0.0,smoothstep(0.55,0.9,1.0-N.y)*0.8,1.0,1.0),texture(cF,uf),iF),texture(cM,um),iM);slide=a.x;rock=a.y;svis=mix(a.z,a.w,KC.w);streak=smoothstep(0.5,0.8,tnm(p*0.05).w)*0.4;`}
 float slope=sqrt(max(0.0,1.0-N.y*N.y))/max(N.y,0.05);
 // 大きなむら・風の筋
 float big=tnm(p*0.035*2.0).x,med=tnm(p*0.35*2.0+13.0).y,fine=tnm(p*9.0).z;vec2 w=rot2(p,-0.279);float wv=tnm(w*vec2(0.06,0.72)).x*0.6+tnm(w*vec2(0.13,1.7)+5.0).y*0.4,flat_=1.0-smoothstep(0.42,0.60,slope);
 vec3 dry=mix(DRY0,DRY1,smoothstep(0.35,0.65,big));dry=mix(dry,DRY2,smoothstep(0.4,0.7,med)*0.35);dry=mix(dry,STKD,smoothstep(0.52,0.72,wv)*flat_*0.55);dry=mix(dry,STKL,smoothstep(0.46,0.28,wv)*flat_*0.46);
 float steep=smoothstep(0.30,0.46,slope);dry=mix(dry,LEED,smoothstep(0.03,0.16,slide)*steep*0.24);dry=mix(dry,LEEL,smoothstep(0.16,1.0,slide)*0.46);dry=mix(dry,STRK,streak*0.48);dry=mix(dry,DEPC,smoothstep(0.2,0.9,dep)*0.42);float tr=pathw*(0.55+0.45*smoothstep(0.38,0.62,tnm(p*2.2).x));dry=mix(dry,PATHC,min(tr*1.1,0.8));
 // 粒のつぶつぶ：近くだけ
 float gk=1.0-smoothstep(0.0006,0.004,px);if(gk>0.0){vec4 gr=tn(p*230.0),g2=tn(p*97.0+3.0);dry*=1.0+gk*((gr.x-0.5)*0.24+(g2.y-0.5)*0.12);dry=mix(dry,dry*vec3(0.62,0.52,0.45),gk*smoothstep(0.74,0.82,gr.z)*0.6);}
 // 湿り：もとの湿り＋水ぎわ＋めざめた水脈
 float hy=wp.y-pool.x,dynw=0.0;
${near ? ` vec4 dy=texture(dynT,p/DYNW+0.5);dynw=dy.x;float lap=1.0-smoothstep(0.0,0.22,hy+(fine-0.5)*0.05);wet=max(wet*mix(0.25,1.0,pool.y),max(dynw,lap*step(-2.6,pool.x)));green*=mix(0.35,1.0,blm2.w);` : ''}
 float wn=wet+(fine-0.5)*0.10,wk=smoothstep(0.10,0.75,wn);vec3 c=mix(dry,mix(WET0,WET1,smoothstep(0.45,1.0,wn)),wk);c=mix(c,SALTC,smoothstep(0.16,0.95,salt*(0.62+0.48*smoothstep(0.38,0.62,tnm(p*1.3+31.0).y))+(fine-0.5)*0.5*sat(salt*4.0))*0.62*(1.0-wk*0.6));c=mix(c,mix(GRN,GRN2,med),green*0.75);
 if(rock>0.01)c=mix(c,rockCol(wp,slope),rock);
 float gz=mix(0.16,1.0,smoothstep(0.10,0.55,abs(dot(N,KD.xyz))));
 // 風紋：波長 8.5cm の本物の計算から。斜面と湿りで弱まる
 float rip=(1.0-smoothstep(0.30,0.60,slope))*(1.0-smoothstep(0.30,0.80,wet))*(1.0-rock)*(1.0-0.85*pathw);
${near ? ` vec4 tk=vec4(0.5);vec2 tq=(p-prn.xz)/TRW;float tin=(1.0-smoothstep(0.40,0.49,max(abs(tq.x),abs(tq.y))));if(tin>0.0)tk=mix(vec4(0.5,0.5,0.0,0.5),texture(trT,p/TRW),tin);else tk=vec4(0.5,0.5,0.0,0.5);rip*=1.0-tk.z;` : ''}
 if(rip>0.01&&px<0.06){float f=smoothstep(0.42,0.58,tn(p*0.11*4.0).x);vec2 r1=texture(ripT,rot2(p,-0.279)/10.24).xy-0.5,r2=texture(ripT,rot2(p,-0.219)*0.71/10.24+0.3).xy-0.5;vec2 r=mix(rot2(r1,0.279),rot2(r2,0.219)*0.92,f)*2.0*0.85*rip*mix(0.07,0.32,smoothstep(0.36,0.66,tnm(p*0.17+21.0).x*0.6+tnm(p*0.051+3.0).z*0.4));r*=mix(0.45,1.0,gz);N=normalize(N+vec3(-r.x,0.0,-r.y));c*=1.0-0.06*rip*sat(-dot(r,vec2(0.96,0.28)))*2.0;}
${near ? ` {vec2 r=(tk.xy-0.5)*2.6;N=normalize(N+vec3(-r.x,0.0,-r.y));c*=mix(1.0,0.86,tk.z*0.8);}` : ''}
 if(gk>0.0){vec4 q=tn(p*160.0+7.0);N=normalize(N+vec3(q.x-0.5,0.0,q.y-0.5)*0.30*gk*gz*(1.0-0.7*wk));}
 vec3 L=KD.xyz;float nl=dot(N,L),sh=near_ShadowHere*contact(wp)*mix(1.0,svis,KD.w);
 // 砂はざらついた面：横からの光でも暗く落ちにくい（Oren–Nayar の近似）
 float nv=max(dot(N,V),0.03),s=dot(L,V)-nl*nv,tt=s>0.0?1.0/max(max(nl,nv),0.05):1.0,on=sat(nl)*(0.80+0.30*s*tt*(1.0-wk));vec3 r=c*(KC.rgb*on*sh+ambient(N,ao)+dynLight(wp,N));
${near ? ` float lp=texture(lampT,uv).x;lp=lp*lp*4.0*lampAt(p);r+=c*LAMPC*lp*2.2;` : ''}
 // 湿った砂の照り、乾いた粒のきらめき
 vec3 H=normalize(L+V);float rg=mix(0.60,0.30,wk),fr=0.03+0.97*pow(1.0-sat(dot(V,H)),5.0);r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),rg)*fr*0.25*(0.25+1.6*wk);if(wk>0.0){vec3 R=reflect(-V,N);r+=skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*(0.02+0.30*pow(1.0-nv,5.0))*wk*wk*ao*0.9;}
 if(px<0.012&&blm2.y>0.0){vec2 gp=p*160.0;ivec2 ci=ivec2(floor(gp));vec4 h=hash4(cell(ci));if(h.w>0.965){vec3 fnr=normalize(vec3(h.x-0.5,0.65,h.y-0.5));float sp=pow(sat(dot(normalize(fnr+N*0.6),H)),420.0);vec2 e=fract(gp)-0.5;r+=KC.rgb*sh*sp*exp(-dot(e,e)*14.0)*3.0*blm2.y*(1.0-smoothstep(0.004,0.012,px))*(1.0-wk);}}
${near ? ` if(hy<0.0&&pool.x>-2.6){float ca=caust(p,eye.w)*exp(hy*0.55)*smoothstep(0.0,-0.10,hy);r+=c*KC.rgb*sh*ca*max(L.y,0.12)*2.6;r=underwater(r,wp,c);}
#ifdef MIRROR
if(hy<-0.02)discard;
#endif
` : ''}
 o=vec4(fin(r,wp),0.0);}`;
const SHV = COMMON + `HEIGHT
layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;uniform mat4 uVP;void main(){vec2 p=aI.xy+aG*32.0*aI.z;gl_Position=uVP*vec4(p.x,hAt(p),p.y,1.0);}`;
export const TRW = 16, DYNW = 128;
// 乗り移りの起きない絵（縮小段つき）を手で作る：RG16F と RGBA8
const half = (a, n, k) => { const m = n >> 1, o = a instanceof Uint8Array ? new Uint8Array(m * m * k) : new Float32Array(m * m * k); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) { const q = (j * 2 * n + i * 2) * k + c; o[(j * m + i) * k + c] = (a[q] + a[q + k] + a[q + n * k] + a[q + n * k + k]) * 0.25; } return o; };
export function mipTex(a, n, k, { wrap = null, aniso = 4 } = {}) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const u8 = a instanceof Uint8Array, F = u8 ? [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE] : k === 1 ? [gl.R16F, gl.RED, gl.FLOAT] : [gl.RG16F, gl.RG, gl.FLOAT]; gl.texImage2D(gl.TEXTURE_2D, 0, F[0], n, n, 0, F[1], F[2], a); if (u8) gl.generateMipmap(gl.TEXTURE_2D); else for (let l = 1, m = n, b = a; m > 1; l++) { b = half(b, m, k); m >>= 1; gl.texImage2D(gl.TEXTURE_2D, l, F[0], m, m, 0, F[1], F[2], b); } const P = (q, v) => gl.texParameteri(gl.TEXTURE_2D, q, v); P(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); P(gl.TEXTURE_MAG_FILTER, gl.LINEAR); P(gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); P(gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e && aniso) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return { t, w: n, h: n, target: gl.TEXTURE_2D }; }
const grad = (T) => { const { N, c, h } = T, o = new Float32Array(N * N * 2), s = 1 / (2 * c); for (let j = 0; j < N; j++) { const a = Math.max(0, j - 1) * N, b = Math.min(N - 1, j + 1) * N, r = j * N; for (let i = 0; i < N; i++) { const l = i ? i - 1 : 0, q = i < N - 1 ? i + 1 : i; o[(r + i) * 2] = (h[r + q] - h[r + l]) * s; o[(r + i) * 2 + 1] = (h[b + i] - h[a + i]) * s; } } return o; };
export function makeGround(tx, P, R, DP) {
  const n = W.near, m = P ? P.meta : null, one = new Uint8Array([0, 0, 0, 255]), u8 = (d, N) => mipTex(view(P, d), N, 4); tx.hN = tex2D({ w: n.N, h: n.N, ifmt: gl.R32F, fmt: gl.RED, type: gl.FLOAT, data: n.h, min: gl.NEAREST, mag: gl.NEAREST }); tx.nN = mipTex(grad(n), n.N, 2); const uc = (t) => mipTex(unchan(P, t), t.N, 4); void u8; tx.cA = m ? uc(m.cA) : mipTex(new Uint8Array(4), 1, 4); tx.cB = m ? uc(m.cB) : mipTex(one, 1, 4); if (m) { tx.cM = uc(m.cmid); tx.cF = uc(m.cfar); const l = unchan(P, m.lamp, 1); for (let i = 0; i < l.length; i++) l[i] = Math.min(255, l[i] * 2.008); tx.lampT = tex2D({ w: m.lamp.N, h: m.lamp.N, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: l, mips: true }); } tx.ripT = R || mipTex(new Uint8Array([128, 128, 128, 255]), 1, 4, { wrap: gl.REPEAT });
  const H = heightSrc(), fill = (s, near) => s.replaceAll('HEIGHT', H + `\nconst float DYNW=${DYNW.toFixed(1)},TRW=${TRW.toFixed(1)};uniform float uR;\n#define misc2x uR\n`).replaceAll('near_ShadowHere', near ? 'shadowAt(wp,N)' : '1.0');
  const pN = new Program('sand', fill(VS(true)), fill(FS(true), true)), pM = new Program('sandM', fill(VS(true)), '#define MIRROR\n' + fill(FS(true), true)), pF = DP ? new Program('dunes', fill(VS(false)), fill(FS(false), false)) : null, pE = DP ? new Program('dunesE', fill(VS(false)), '#define EDGE\n' + fill(FS(false), false)) : null, pS = new Program('sandSh', fill(SHV), 'out vec4 o;void main(){o=vec4(1.0);}');
  // 32×32 の升。縁の内側へ折れた裾で継ぎ目を隠す必要がないよう、隣と同じ式で溶ける
  const v = [], I = []; for (let j = 0; j <= 32; j++) for (let i = 0; i <= 32; i++) v.push(i / 32, j / 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const a = j * 33 + i; (i + j) & 1 ? I.push(a, a + 33, a + 1, a + 1, a + 33, a + 34) : I.push(a, a + 33, a + 34, a, a + 34, a + 1); } const vb = buf(new Float32Array(v)), ib = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, 16 * 1024, gl.DYNAMIC_DRAW); const va = vao([{ loc: 0, buf: vb, size: 2 }, { loc: 1, buf: inst, size: 4, div: 1 }], ib), data = new Float32Array(4 * 1024);
  const half2 = (n.N / 2) * n.c, top = 32, lv = Math.round(Math.log2(top * 2 / (32 * 0.25))), bb = new Map(), bound = (x, z, s) => { const k = x * 4096 + z + s * 1e8; let b = bb.get(k); if (!b) { let lo = 1e9, hi = -1e9; const st = Math.max(n.c, s / 24); for (let j = 0; j <= s; j += st) for (let i = 0; i <= s; i += st) { const h = W.H(x + i, z + j); if (h < lo) lo = h; if (h > hi) hi = h; } b = [lo - 0.4, hi + 0.4]; bb.set(k, b); } return b; };
  const pick = (eye, pl, r0, bias = 0) => { let c = 0; const go = (x, z, L) => { const s = 8 * 2 ** L, b = bound(x, z, s); if (!inBox(pl, [x, b[0], z], [x + s, b[1], z + s])) return; const dx = Math.max(x - eye[0], 0, eye[0] - x - s), dz = Math.max(z - eye[2], 0, eye[2] - z - s), dy = Math.max(b[0] - eye[1], 0, eye[1] - b[1]), d = Math.hypot(dx, dy, dz); if (L > bias && d < r0 * 2 ** (L - 1)) { const h = s / 2; go(x, z, L - 1); go(x + h, z, L - 1); go(x, z + h, L - 1); go(x + h, z + h, L - 1); } else if (c < 1024) data.set([x, z, s / 32, L], 4 * c++); }; for (let z = -half2; z < half2; z += 64) for (let x = -half2; x < half2; x += 64) go(x, z, lv); return c; };
  const far = DP ? DP.meta.parts.map((k) => { const g = unmesh(DP, [k.v], [k.i], 8), b = buf(g.V), sm = g.nv < 65536; const U = new Uint16Array(g.V.buffer, g.V.byteOffset, g.nv * 4), ins = (i) => Math.max(Math.abs(k.lo[0] + (U[i * 4] / 65535) * k.ex[0]), Math.abs(k.lo[2] + (U[i * 4 + 2] / 65535) * k.ex[2])) < 127.6; let ne = 0; if (k.lo[0] < 128 && k.lo[0] + k.ex[0] > -128 && k.lo[2] < 128 && k.lo[2] + k.ex[2] > -128) { const a = [], b2 = []; for (let i = 0; i < g.ni; i += 3) { const c = ins(g.I[i]) + ins(g.I[i + 1]) + ins(g.I[i + 2]); if (c === 3) continue; (c ? b2 : a).push(g.I[i], g.I[i + 1], g.I[i + 2]); } ne = b2.length; g.I = new Uint32Array([...a, ...b2]); g.ni = g.I.length; } return { ne, lo: k.lo, ex: k.ex, hi: k.lo.map((q, i) => q + k.ex[i]), n: g.ni, it: sm ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, va: vao([{ loc: 0, buf: b, size: 3, type: gl.UNSIGNED_SHORT, norm: true, stride: 8 }, { loc: 1, buf: b, size: 2, type: gl.BYTE, norm: true, stride: 8, off: 6 }], buf(sm ? new Uint16Array(g.I) : g.I, gl.ELEMENT_ARRAY_BUFFER)) }; }) : [];
  const draw = (cam, r0 = 22, bias = 0, mir = false) => { let t = 0; const c = pick(cam.eye, cam.pl, r0, bias); if (c) { gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c * 4)); const L = (mir ? pM : pN).use(tx); gl.uniform1f(L.uR, r0); gl.bindVertexArray(va); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c); t += (c * I.length) / 3; } if (pF) for (const e of [0, 1]) { const L = (e ? pE : pF).use(tx); for (const k of far) { const n = e ? k.ne : k.n - k.ne; if (!n || !inBox(cam.pl, k.lo, k.hi)) continue; gl.uniform3f(L.uLo, ...k.lo); gl.uniform3f(L.uEx, ...k.ex); gl.bindVertexArray(k.va); gl.drawElements(gl.TRIANGLES, n, k.it, e ? (k.n - k.ne) * (k.it === gl.UNSIGNED_SHORT ? 2 : 4) : 0); t += n / 3; } } gl.disable(gl.CULL_FACE); return t; };
  const shadow = (vp) => { let c = 0; for (let z = -half2; z < half2; z += 16) for (let x = -half2; x < half2; x += 16) data.set([x, z, 0.5, 0], 4 * c++); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c * 4)); const L = pS.use({ hN: tx.hN }); gl.uniformMatrix4fv(L.uVP, false, vp); gl.disable(gl.CULL_FACE); gl.bindVertexArray(va); gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c); };
  void NRIP; return { draw, shadow };
}
