// 地形：丘は細かい輪、谷は同心円の網。頂を中心に 12 の扇形へ分け、見えている扇だけ描く
import { hullPts } from '../camera.js'; import { gl, Program, buf, vao, tex2D, view } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { GROUND, FAR } from '../palette.js'; import { W } from '../world.js'; import { TAU } from '../base/math.js';
export const SEC = 12;
const VS = COMMON + `layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;out vec3 vP;out vec3 vN;void main(){vP=aP;vN=vec3(aN.x,sqrt(max(0.0,1.0-dot(aN,aN))),aN.y);gl_Position=VP*vec4(aP,1.0);}`;
// 丘の草地の大きな色むら。谷の焼き込みも同じ式
export const MEADOW = GROUND + `vec3 meadow(vec2 p){vec4 n3=tn(p/13.0);float tint=tn(p/40.0).x;vec3 g=grassCol(tint,n3);return g*(0.86+0.30*(tn(rot2(p,0.4)/4.6+3.0).x-0.5)+0.26*(tn(rot2(p,1.2)/15.0+6.0).y-0.5)+0.24*(tn(p/2.1).z-0.5));}\n`;
const HILL = COMMON + LIGHTING + MEADOW + `
in vec3 vP;in vec3 vN;out vec4 o;uniform sampler2D gmT;
// 踏み固めた土の砂利
vec3 gravel(vec2 p,float px){vec3 o=vec3(0.0,1.0,0.5);float S9[3]=float[3](0.034,0.078,0.19),D9[3]=float[3](0.60,0.34,0.10);for(int k=0;k<3;k++){float s=S9[k];vec2 q=rot2(p,0.4+1.1*float(k))/s,ic=floor(q);for(int j=0;j<9;j++){vec2 c=ic+vec2(float(j%3)-1.0,float(j/3)-1.0);vec4 h=hash4((uint(int(c.x))*73856093u)^(uint(int(c.y))*19349663u)^(uint(k)*40503u+77u));if(h.w>D9[k])continue;vec2 e=q-c-0.25-0.5*h.xy;vec2 v=rot2(e,h.z*6.28)*vec2(1.0,1.35+0.5*h.x);float r=0.18+0.22*h.y,l=length(v),aa=clamp(px/s,0.05,0.6),m=smoothstep(r+aa,r-aa,l),sd=dot(e,rot2(SUN.xz,0.4+1.1*float(k)))/max(r,0.05);if(m>0.0)o=mix(o,vec3(1.0,0.86+0.30*clamp(sd,-1.0,1.0)+0.22*(h.x-0.5),h.z),m);else o.y*=mix(1.0,0.78,smoothstep(r+0.22,r,l)*smoothstep(0.1,-0.6,sd));}}return o;}
void main(){vec2 p=vP.xz;vec3 n=normalize(vN);float d=distance(vP,eye.xyz),px=d*misc.x/sqrt(max(0.10,dot(n,normalize(eye.xyz-vP))));
 vec4 gm=texture(gmT,p/144.0+0.5);float road=gm.x*10.2-1.0,fd=gm.y*12.75-6.0;int fi=int(texelFetch(gmT,clamp(ivec2((p/144.0+0.5)*384.0),ivec2(0),ivec2(383)),0).z*255.0+0.5);if(max(abs(p.x),abs(p.y))>70.0){road=9.0;fd=-6.0;}
 vec4 n1=tnm(p*0.9),n2=tnm(rot2(p,0.9)*0.23),nf=tnm(p*4.7);float fine=1.0-smoothstep(0.004,0.03,px),farK=smoothstep(8.0,70.0,d);vec4 nm=tnm(rot2(p,1.7)*1.9),nb=tnm(rot2(p,0.5)*13.0);
 vec3 g=meadow(p)*mix(0.50,0.86,farK)*(0.84+0.30*n2.x+0.34*(n1.y-0.5)+0.34*(nm.x-0.5)+0.46*(nf.x-0.5)+0.60*(nb.y-0.5));g*=1.0+0.20*gust(p)*wind.w*wind.z/9.0*farK;
 // 手前の地面：葉のあいだに見える短い草の筋
 float kg=1.0-smoothstep(0.003,0.022,px);if(kg>0.0){float s1=tnm(rot2(p,0.35)*vec2(88.0,17.0)).x,s2=tnm(rot2(p,1.75)*vec2(73.0,15.0)+7.0).y,s3=tnm(rot2(p,2.6)*vec2(110.0,24.0)+3.0).z,bl9=max(s1,max(s2,s3));g*=mix(1.0,mix(0.50,1.42,smoothstep(0.42,0.80,bl9)),kg);g=mix(g,g*vec3(1.10,1.04,0.72),kg*0.6*smoothstep(0.62,0.85,s1));}
 // 花畑の土台：耕した土に若葉の筋
 float inF=smoothstep(-0.25,0.35,fd+0.5*(n1.x-0.5));vec3 soil=mix(SOIL[0],SOIL[1],n2.z*0.7+0.3*n1.x)*(0.86+0.28*n1.y);
 g=mix(g,mix(soil*0.62,g*0.92,0.42+0.4*smoothstep(0.35,0.65,n1.z)+0.18*farK),inF*0.75);
 float rw=length(p)/0.95,rf=abs(fract(rw)-0.5)*2.0,row=1.0-smoothstep(0.52,0.78,rf);vec3 lf=g; // 等高線に沿った畝。咲くと若葉が畝間まで茂る
 g=mix(g,soil*0.70*(0.8+0.4*nf.z),inF*(1.0-row)*0.62);
 // 咲いた花の色：遠いほど個体が粗くなるぶん、地面にも花色をのせる
 float jj=n1.w,bl=bloomAt(fi,p,jj);g=mix(g,lf*vec3(0.80,1.0,0.80)*(0.58+0.5*nb.x),bl*inF*0.96);float cov=bl*inF*mix(0.30,0.95,row)*mix(0.10,1.0,smoothstep(4.0,32.0,d))*(0.62+0.6*smoothstep(0.35,0.62,nf.x*0.6+nm.y*0.4))*smoothstep(-0.1,1.2,fd);
 vec3 c=mix(g,mix(FC[fi].rgb,mix(vec3(0.9,0.86,0.80),FC[fi].rgb,0.55),0.55*step(1.0,mod(floor(rw),2.0)))*(0.84+0.26*n1.z)*(1.0+0.7*(nf.y-0.5)),sat(cov));
 // 開いた畑のまわりに散る小花。遠くから見た丘で、一輪ずつの点として見せる（近くでは本物の花が立つ）
 float wc=bl*(1.0-inF)*exp(-max(0.0,-fd)*0.10)*smoothstep(26.0,58.0,d)*smoothstep(0.38,0.66,n2.x*0.5+n1.y*0.5);if(wc>0.01){for(int k=0;k<2;k++){float s9=k==0?0.36:0.25;vec2 q=rot2(p,0.7+1.4*float(k))/s9,ic=floor(q);vec4 h=hash4((uint(int(ic.x)+40000)*73856093u)^(uint(int(ic.y)+40000)*19349663u)^uint(k*131+7));if(h.w>wc*0.80)continue;float r=0.13+0.10*h.z,aa=clamp(px/s9,0.06,0.9),m=smoothstep(r+aa*0.6,r-aa*0.6,length(q-ic-0.32-0.36*h.xy))*min(1.0,r*1.8/aa);vec3 fc=h.z<0.5?FC[fi].rgb:mix(PETC[0],PETC[3],step(0.75,h.z));c=mix(c,fc,m*0.9);}}
 // 小道
 float kn=1.0-smoothstep(0.004,0.016,px),rd=road+(n2.w-0.5)*0.7+(n1.w-0.5)*0.35+(nf.z-0.5)*0.42+(nb.w-0.5)*0.42;if(kn>0.0){vec4 n9=tnm(rot2(p,0.8)*31.0),n8=tnm(rot2(p,2.1)*83.0);rd+=((n9.x-0.5)*0.42+(n8.y-0.5)*0.30)*kn;}float rk=1.0-smoothstep(0.05,mix(0.30,0.16,kn),rd);c=mix(c,(c*0.45+soil*0.34)*(0.62+0.5*nb.x),kn*0.85*(1.0-smoothstep(0.10,0.55,rd)));if(rk>0.0){float pb=smoothstep(0.54,0.70,nf.y*0.6+n1.z*0.4)*fine;soil=mix(soil,SOIL[2],pb*0.30);float k9=1.0-smoothstep(22.0,42.0,d);if(k9>0.0){vec3 gv=gravel(p,px);soil=mix(soil*mix(1.0,gv.y,k9),mix(SOIL[2],SOIL[3],gv.z)*gv.y,gv.x*k9*0.85);}c=mix(c,soil,rk);}
 // 大樹の根もとは苔と短い草
 float rt=length(p-tree.xy);c=mix(c,mix(${col(0.50, 0.085, 126)},${col(0.44, 0.05, 80)},smoothstep(0.35,0.7,n1.x))*(0.7+0.5*n1.y),(1.0-smoothstep(1.6,4.4,rt+2.0*(n2.x-0.5)))*0.8);
 // 満開のあと、木の下に積もる花びら
 float fall=sat((tree.z-0.25)*1.4)*(1.0-smoothstep(5.0,19.0,rt+4.0*(n2.y-0.5)));if(fall>0.0){float dn=fall*(0.30+0.75*smoothstep(0.30,0.70,n1.x*0.6+n2.z*0.4)),k9=1.0-smoothstep(0.010,0.028,px),cv=dn*0.62;vec3 pc=mix(PETC[0],PETC[1],n1.z)*(0.86+0.24*nf.z);if(k9>0.0){float m9=0.0;for(int k=0;k<2;k++){vec2 q=rot2(p,0.5+1.3*float(k))/0.074+float(k)*31.0,ic=floor(q);for(int j=0;j<4;j++){vec2 cc=ic+vec2(float(j&1),float(j>>1))-step(fract(q),vec2(0.5));vec4 hh=hash4((uint(int(cc.x)+40000)*73856093u)^(uint(int(cc.y)+40000)*19349663u)^uint(k*77));if(hh.w>dn)continue;vec2 v=rot2(q-cc-0.25-0.5*hh.xy,hh.z*6.28);float l=length(v*vec2(1.0,1.35-0.5*v.x)),aa=clamp(px/0.074,0.05,0.5),mm=smoothstep(0.42+aa,0.42-aa,l);if(mm>m9){m9=mm;pc=mix(mix(PETC[0],PETC[1],hh.x),PETC[2],0.25*hh.y)*(0.80+0.30*sat(0.5+v.x));}}}cv=mix(cv,m9*0.96,k9);}c=mix(c,pc,cv);}
 float steep=smoothstep(0.80,0.62,n.y)*(0.5+0.5*n2.x);c=mix(c,mix(SOIL[3],SOIL[0],n2.w),steep*0.6);
 vec2 e=vec2(0.35,0.0);n=normalize(n+vec3(n1.y-tnm((p+e.xy)*0.9).y,0.0,n1.y-tnm((p+e.yx)*0.9).y)*0.5*fine);
 float sh=cloudShade(p)*min(shGround(vP,vN),shNear(vP,vN,1.4)),nl=dot(n,SUN),dif=mix(sat(nl),sat(nl*0.6+0.4),mix(0.5,0.2,farK)*(1.0-rk));float ao=mix(0.64,1.0,max(farK,rk))*mix(0.35,1.0,smoothstep(1.4,3.2,rt));float ct=contact(vP);
 float sf=sat(cov)*(1.0-sh);vec3 r=c*(SUNC*dif*sh*mix(0.55,1.0,ct)+shadeAmb(ambient(n,ao),max(0.85*sf,0.46*(1.0-sh)))*(1.0+1.25*(1.0-sh))*mix(1.0,ct,0.62))+veil(sh*ct,ao)*(1.0-max(0.72*sf,0.45*(1.0-sh)));r=mix(r,r*vec3(0.86,0.80,1.04),1.0-ct);
 o=vec4(display(haze(r,vP)),1.0);}`;
const FARFS = COMMON + LIGHTING + MEADOW + FAR + `
in vec3 vP;in vec3 vN;out vec4 o;uniform sampler2D vA0,vA1,vA2,vB0,vB1,vB2;uniform vec3 vExt;
float rdg(vec2 p){float a=1.0-abs(tnm(p/190.0).x*2.0-1.0),b=1.0-abs(tnm(rot2(p,1.1)/57.0).y*2.0-1.0),c=1.0-abs(tnm(rot2(p,2.2)/27.0).z*2.0-1.0);return a*0.72+b*0.20+c*0.08;}
void main(){vec2 p=vP.xz;vec3 n=normalize(vN);float d=distance(vP,eye.xyz),e=max(abs(p.x),abs(p.y));
 vec2 wq=p+(tnm(p*0.45).xy-0.5)*1.6*(1.0-smoothstep(200.0,500.0,d))+(tnm(p*2.1).zw-0.5)*0.7*(1.0-smoothstep(120.0,300.0,d));vec4 a0=texture(vA0,wq/vExt.x*0.5+0.5),a1=texture(vA1,p/vExt.y*0.5+0.5),a2=texture(vA2,p/vExt.z*0.5+0.5),b0=texture(vB0,wq/vExt.x*0.5+0.5),b1=texture(vB1,p/vExt.y*0.5+0.5),b2=texture(vB2,p/vExt.z*0.5+0.5);
 float k0=smoothstep(vExt.x*0.86,vExt.x*0.98,e),k1=smoothstep(vExt.y*0.86,vExt.y*0.98,e);vec4 A=mix(a0,mix(a1,a2,k1),k0),B=mix(b0,mix(b1,b2,k1),k0);
 vec4 n1=tnm(p*0.9),n2=tnm(rot2(p,0.9)*0.23);float gr=(n1.x-0.5)*(1.0-smoothstep(90.0,320.0,d))+(n2.y-0.5)*(1.0-smoothstep(250.0,1200.0,d));
 // 谷の開花：輪が地平線へ走る。輪の先はひときわ明るい
 float r=length(p),w=smoothstep(0.0,60.0+r*0.10,misc.z-r+40.0*(n2.x-0.5)),rim=w*(1.0-w)*4.0;float cov=B.a*mix(0.46,1.0,w);cov=sat(cov+(gr*0.9)*cov*(1.0-cov)*2.6);vec3 fl=mix(mix(B.rgb,vec3(dot(B.rgb,vec3(0.3,0.5,0.2)))*vec3(0.98,1.02,0.86),0.30),B.rgb*1.06,w);
 float k7=1.0-smoothstep(150.0,320.0,d);if(k7>0.0&&cov>0.02){float m7=0.0,px7=d*misc.x*1.6;for(int k=0;k<2;k++){float s9=k==0?1.25:0.80;vec2 q=rot2(p,0.6+1.3*float(k))/s9,ic=floor(q);vec4 h=hash4((uint(int(ic.x)+40000)*73856093u)^(uint(int(ic.y)+40000)*19349663u)^uint(k*131+7));if(h.w>cov*1.15)continue;float r=0.24+0.16*h.z,aa=clamp(px7/s9,0.06,0.9);m7=max(m7,smoothstep(r+aa*0.6,r-aa*0.6,length((q-ic-0.32-0.36*h.xy)*vec2(1.0,1.0+0.4*h.x)))*min(1.0,r*1.8/aa));}cov=mix(cov,sat(cov*0.42+m7*0.75),k7);}
 vec3 c=mix(A.rgb*(1.0+0.55*gr),fl*(1.0+0.30*gr),cov);c*=1.0+0.35*rim*step(1.0,misc.z);float ml=smoothstep(120.0,330.0,vP.y);
 if(vP.y>100.0){vec2 pw=p+(tnm(p/230.0).xy-0.5)*130.0;float h0=rdg(pw),gx=rdg(pw+vec2(34.0,0.0))-h0,gz=rdg(pw+vec2(0.0,34.0))-h0;n=normalize(n+vec3(-gx,0.0,-gz)*1.7*ml);}
 c*=1.0+0.14*gust(p)*wind.w*(1.0-smoothstep(300.0,900.0,d));
 float sh=cloudShade(p)*shHill(vP,vN),nl=dot(n,SUN),dif=mix(sat(nl),sat(nl*0.6+0.4),0.2*(1.0-ml));vec3 V=normalize(eye.xyz-vP);float sf=cov*(1.0-sh);
 vec3 q=c*(SUNC*dif*sh+shadeAmb(ambient(n,1.0),0.85*sf))+veil(sh,1.0)*(1.0-0.72*sf);q+=c*SUNC*sh*pow(sat(dot(-V,SUN)),3.0)*0.35*(1.0-ml);
 o=vec4(display(haze(q,vP)),1.0);}`;
export function makeTerrain() {
  const T = { near: new Program('hill', VS, HILL), far: new Program('far', VS, FARFS) };
  // 頂点：輪ごと。頂の近くは分割を減らし、段の境は三角形で縫う
  const R = [0.5]; for (let r = 1.0; r < 66; r += r < 6 ? 0.5 : 0.62) R.push(r); while (R[R.length - 1] < 93) R.push(R[R.length - 1] * 1.022); const nh = R.length, seg = (r) => (r < 3 ? 64 : r < 9 ? 128 : r < 24 ? 256 : 512), FR = W.meta.far.R, nf = FR.length; const all = [...R, ...FR], cnt = all.map((r, j) => (j < nh ? seg(r) : 512)), start = []; let nv = 1; for (const c of cnt) { start.push(nv); nv += c; }
  const v = new ArrayBuffer(nv * 16), f = new Float32Array(v), s = new Int16Array(v); const put = (k, x, y, z, gx, gz) => { const l = Math.hypot(gx, 1, gz); f[k * 4] = x; f[k * 4 + 1] = y; f[k * 4 + 2] = z; s[k * 8 + 6] = Math.round((-gx / l) * 32767); s[k * 8 + 7] = Math.round((-gz / l) * 32767); };
  put(0, 0, W.Hn(0, 0)[0], 0, 0, 0); for (let j = 0; j < all.length; j++) for (let i = 0; i < cnt[j]; i++) { const a = (i / cnt[j]) * TAU, c = Math.cos(a), q = Math.sin(a), r = all[j], x = c * r, z = q * r; if (r < 140) { const h = W.Hn(x, z); put(start[j] + i, x, h[0], z, h[1], h[2]); } else { const b = j - nh, F = W.FH, S = 512, dr = b < nf - 1 ? (F[(b + 1) * S + i] - F[(b - 1) * S + i]) / (FR[b + 1] - FR[b - 1]) : 0, da = (F[b * S + ((i + 1) % S)] - F[b * S + ((i + S - 1) % S)]) / ((2 * TAU * r) / S); put(start[j] + i, x, F[b * S + i], z, dr * c - da * q, dr * q + da * c); } }
  // 番号：扇ごと（0..11＝丘の外周, 12..23＝谷, 24＝頂の近く）
  const ch = Array.from({ length: SEC * 2 + 1 }, () => []); for (let i = 0; i < cnt[0]; i++) ch[SEC * 2].push(0, start[0] + ((i + 1) % cnt[0]), start[0] + i);
  for (let j = 0; j + 1 < all.length; j++) { const n = cnt[j], m = cnt[j + 1], A = start[j], B = start[j + 1], sel = (i, k) => (all[j] < 9 ? SEC * 2 : (j < nh ? 0 : SEC) + Math.floor((i / k) * SEC)); if (n === m) for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; ch[sel(i, n)].push(A + i, A + i1, B + i, A + i1, B + i1, B + i); } else for (let i = 0; i < n; i++) { const i1 = (i + 1) % n, a = B + 2 * i, b = B + 2 * i + 1, c = B + ((2 * i + 2) % m); ch[sel(i, n)].push(A + i, b, a, A + i, A + i1, b, A + i1, c, b); } }
  const tot = ch.reduce((a, c) => a + c.length, 0), id = new Uint32Array(tot); let o = 0; T.ch = ch.map((c) => { id.set(c, o); const r = { o: o * 4, n: c.length }; o += c.length; return r; }); const vb = buf(v); T.vao = vao([{ loc: 0, buf: vb, size: 3, stride: 16 }, { loc: 1, buf: vb, size: 2, type: gl.SHORT, norm: true, stride: 16, off: 12 }], buf(id, gl.ELEMENT_ARRAY_BUFFER)); T.tris = tot / 3; T.vb = vb;
  // 扇の外接球（丘・谷で別）
  T.bs = ch.map((c) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < c.length; i += 7) for (let a = 0; a < 3; a++) { const q = f[c[i] * 4 + a]; if (q < lo[a]) lo[a] = q; if (q > hi[a]) hi[a] = q; } const u = new Float64Array(Math.ceil(c.length / 3) * 3); for (let i = 0; i < u.length / 3; i++) for (let a = 0; a < 3; a++) u[i * 3 + a] = f[c[Math.min(c.length - 1, i * 3)] * 4 + a]; return { lo, hi, hull: hullPts(u, u.length / 3, 3) }; });
  // 草のための高さの表（±108m, 0.75m）と、丘の地図
  const N = 289, h = new Float32Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = W.Hn((i - 144) * 0.75, (j - 144) * 0.75), k = (j * N + i) * 4; h[k] = q[0]; h[k + 1] = q[1]; h[k + 2] = q[2]; h[k + 3] = 1; } T.hT = tex2D({ w: N, h: N, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: h, min: gl.NEAREST, mag: gl.NEAREST });
  const g = W.gm, u = new Uint8Array(g.N * g.N * 4); for (let i = 0; i < g.N * g.N; i++) { u[i * 4] = g.ga[i]; u[i * 4 + 1] = g.gb[i]; u[i * 4 + 2] = g.gd[i]; u[i * 4 + 3] = 255; } T.gmT = tex2D({ w: g.N, h: g.N, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: u });
  T.draw = (tx, vis) => { gl.bindVertexArray(T.vao); T.near.use(tx); for (const k of [...Array(SEC).keys(), SEC * 2]) if (vis(T.bs[k])) gl.drawElements(gl.TRIANGLES, T.ch[k].n, gl.UNSIGNED_INT, T.ch[k].o); const L = T.far.use(tx); gl.uniform3fv(L.vExt, T.ext); for (let k = SEC; k < SEC * 2; k++) if (vis(T.bs[k])) gl.drawElements(gl.TRIANGLES, T.ch[k].n, gl.UNSIGNED_INT, T.ch[k].o); };
  return T;
}
