// 床: 雪 → 雪どけ → 苔と若草。水は各彫刻からの「届くまでの道のり」の地図を、時間とともに塗り広げる（画面全体の流体計算はしない）
import * as T from 'three';
import { mat, U, FL, halfTex, sm, cl, rng, SUN } from './gl.js';
import { O } from './color.js';
import { SPOTS, POOL, LPOOL, CH, chanD, ell } from './spots.js';
export const GN = 192, GM = 240;
const toH = T.DataUtils.toHalfFloat, fromH = T.DataUtils.fromHalfFloat;
export const slope = (x, z) => .016 * Math.min(Math.hypot(x - POOL[0], z - POOL[1]), 4) - .034;
export function buildGround(pk) {
  const W = FL.W, H = FL.H, h = pk.f32('floor.h'), l = pk.arr('floor.l'), wz = new Float32Array(W * H), G = { group: new T.Group(), t: [0, 0, 0], on: [0, 0, 0], ripN: 0 };
  const nz = (() => { const r = rng(91), a = Float32Array.from({ length: 41 * 41 }, r); return (x, z) => { x = (x + 9) * 1.9; z = (z + 9) * 1.9; const i = x | 0, j = z | 0, f = x - i, g = z - j, q = (i, j) => a[(j % 41) * 41 + i % 41], s = t => t * t * (3 - 2 * t); return (q(i, j) * (1 - s(f)) + q(i + 1, j) * s(f)) * (1 - s(g)) + (q(i, j + 1) * (1 - s(f)) + q(i + 1, j + 1) * s(f)) * s(g); }; })();
  /* 水の通る溝と池の底を、水面より必ず低く整える */
  const zone = (x, z) => { const w = (nz(x * 2.2, z * 2.2) - .5) * .10; let d = 9; for (let k = 0; k < 4; k++) d = Math.min(d, chanD(x, z, k) + w); const e = Math.min(ell(x, z, POOL) + w * 1.3, ell(x, z, LPOOL) + w); return Math.max(1 - sm(.09, .27, d), 1 - sm(.80, 1.12, e)); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = FL.x0 + FL.w * i / (W - 1), z = FL.z0 + FL.d * j / (H - 1), k = j * W + i; if (Math.abs(x) > 4.2 || z < -4 || z > 4.2) continue; const q = zone(x, z); wz[k] = q; if (q > 0) { const b = sm(0, .45, q); h[k] = h[k] * (1 - b) + b * (slope(x, z) + .014 - .062 * q); } }
  /* 右の窓の間の柱は、足もとを吹きだまりに埋める */
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = FL.x0 + FL.w * i / (W - 1), z = FL.z0 + FL.d * j / (H - 1); if (x < 4.1 || x > 5.7) continue; let b = 0; for (const [z0, z1] of [[-6.4, -4.98], [-.86, .98], [5.24, 6.9]]) b = Math.max(b, sm(z0 - .75, z0 + .15, z) * (1 - sm(z1 - .15, z1 + .75, z))); if (b > 0) { const k = j * W + i, u = nz(x * 1.1, z * .9 + 2), t = sm(4.25 + .25 * u, 5.0, x); h[k] = Math.max(h[k], h[k] * (1 - b * t) + b * t * (.13 + .17 * u + .05 * nz(x * 1.7 - 3, z * 1.7 + 4 + (z < 0 ? 6 : 0)))); } }
  const hf = new Uint16Array(W * H * 4), at = (i, j) => h[Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))], ex = FL.w / (W - 1), ez = FL.d / (H - 1);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, nx = (at(i - 1, j) - at(i + 1, j)) / (2 * ex), nz_ = (at(i, j - 1) - at(i, j + 1)) / (2 * ez); hf[k * 4] = toH(h[k]); hf[k * 4 + 1] = toH(nx); hf[k * 4 + 2] = toH(nz_); hf[k * 4 + 3] = toH(wz[k]); }
  U.uFH.value = halfTex(hf, W, H); U.uFLm.value = halfTex(l, W, H);
  /* 春の地図 R=雪どけ G=水 B=光の道 A=歩いた跡 */
  const N = GN * GM, gm = new Uint8Array(N * 4), gt = new T.DataTexture(gm, GN, GM); gt.minFilter = gt.magFilter = T.LinearFilter; gt.needsUpdate = true; U.uGm.value = gt; G.gm = gm;
  const cx = i => FL.x0 + FL.w * ((i % GN) + .5) / GN, cz = i => FL.z0 + FL.d * ((i / GN | 0) + .5) / GM, zn = new Float32Array(N), edge = new Float32Array(N), Tk = [], R = new Float32Array(N), S = new Float32Array(N), Wt = new Float32Array(N), B = new Float32Array(N), Tr = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = cx(i), z = cz(i); zn[i] = zone(x, z); edge[i] = Math.min(1, Math.max(0, Math.min(5.0 - Math.abs(x), z + 6.9, 7.0 - z) / .9)); }
  const cell = (x, z) => Math.max(0, Math.min(GM - 1, (z - FL.z0) / FL.d * GM | 0)) * GN + Math.max(0, Math.min(GN - 1, (x - FL.x0) / FL.w * GN | 0));
  for (const s of SPOTS) { const D = new Float32Array(N).fill(1e9), bk = Array.from({ length: 900 }, () => []), st = cell(s.x, s.z), Q = .02; D[st] = 0; bk[0].push(st); const dl = FL.w / GN; /* 0.02刻みの桶で近い順に塗り広げる */
    for (let b = 0; b < bk.length; b++) for (let n = 0; n < bk[b].length; n++) { const i = bk[b][n]; if (D[i] < b * Q - 1e-6) continue; const x = i % GN, z = i / GN | 0; for (let q = 0; q < 8; q++) { const u = x + [1, -1, 0, 0, 1, 1, -1, -1][q], v = z + [0, 0, 1, -1, 1, -1, 1, -1][q]; if (u < 0 || v < 0 || u >= GN || v >= GM) continue; const j = v * GN + u, c = D[i] + dl * (q < 4 ? 1 : 1.414) * (zn[j] > .4 ? .42 : 1 + .8 * nz(cx(j) * .8, cz(j) * .8)); if (c < D[j] - 1e-4) { D[j] = c; const e = Math.min(bk.length - 1, c / Q | 0); bk[Math.max(e, b)].push(j); } } } Tk.push(D); }
  G.Tk = Tk; G.cell = cell; G.R = R; G.S = S; G.Wt = Wt;
  G.flow = k => { if (!G.on[k]) { G.on[k] = 1; G.t[k] = 0; } };
  const stamp = (A, x, z, r, v) => { const i0 = Math.max(0, (x - r - FL.x0) / FL.w * GN | 0), i1 = Math.min(GN - 1, (x + r - FL.x0) / FL.w * GN | 0), j0 = Math.max(0, (z - r - FL.z0) / FL.d * GM | 0), j1 = Math.min(GM - 1, (z + r - FL.z0) / FL.d * GM | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * GN + i, d = Math.hypot(cx(k) - x, cz(k) - z) / r; if (d < 1) A[k] = Math.max(A[k], v * Math.min(1, (1 - d) * 1.8)); } };
  G.bloomAt = (x, z, r, v = 1) => stamp(S, x, z, r, v); G.glowAt = (x, z, r, v = 1) => stamp(B, x, z, r, v); G.trailAt = (x, z, r, v = 1) => stamp(Tr, x, z, r, v);
  G.ripple = (x, z, a = 1) => { const q = U.uRip.value[G.ripN++ % 8]; q.set(x, z, U.uTime.value, a); };
  G.at = (A, x, z) => A[cell(x, z)]; G.wet = (x, z) => Wt[cell(x, z)] * zn[cell(x, z)]; G.spring = 0;
  let acc = 0; G.step = (dt, force) => { for (let k = 0; k < 3; k++) if (G.on[k]) G.t[k] += dt; acc += dt; if (acc < 1 / 15 && !force) return; const e = Math.min(acc, .2); acc = 0; let sum = 0, cnt = 0; const kr = 1 - Math.exp(-e * 1.5), kw = 1 - Math.exp(-e * 2.2), db = Math.exp(-e * 1.25), da = e * .016;
    const F = SPOTS.map((s, k) => G.on[k] ? Math.min(s.lim, .15 + G.t[k] * .36) : -9), Fw = SPOTS.map((s, k) => G.on[k] ? G.t[k] * .40 : -9);
    for (let i = 0; i < N; i++) { let q = S[i], w = 0; for (let k = 0; k < 3; k++) { if (F[k] < 0) continue; const d = Tk[k][i]; q = Math.max(q, cl((F[k] - d) / .55)); if (zn[i] > .02) w = Math.max(w, cl((Fw[k] - d) / .25)); } q *= edge[i]; if (q > R[i]) R[i] += (q - R[i]) * kr; if (w > Wt[i]) Wt[i] += (w - Wt[i]) * kw; B[i] *= db; if (Tr[i] > 0) Tr[i] = Math.max(0, Tr[i] - da); if (edge[i] > .5) { cnt++; sum += R[i]; } const o = i * 4; gm[o] = R[i] * 255; gm[o + 1] = Wt[i] * 255; gm[o + 2] = B[i] * 255; gm[o + 3] = Tr[i] * 255; } G.spring = sum / cnt; gt.needsUpdate = true; };
  G.floorAt = (x, z) => { const u = cl((x - FL.x0) / FL.w) * (W - 1), v = cl((z - FL.z0) / FL.d) * (H - 1), i = Math.min(W - 2, u | 0), j = Math.min(H - 2, v | 0), f = u - i, g = v - j, a = (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g; return a - .022 * sm(.3, .7, R[cell(x, z)]); };
  G.reset = () => { for (const A of [R, S, Wt, B, Tr]) A.fill(0); G.on.fill(0); G.t.fill(0); G.step(1, 1); };
  const UV = `uniform sampler2D uFH,uFLm,uGm;vec2 fuv(vec2 p){return ((p-vec2(${FL.x0.toFixed(1)},${FL.z0.toFixed(1)}))/vec2(${FL.w.toFixed(1)},${FL.d.toFixed(1)})*vec2(${W - 1}.,${H - 1}.)+.5)/vec2(${W}.,${H}.);}vec2 guv(vec2 p){return (p-vec2(${FL.x0.toFixed(1)},${FL.z0.toFixed(1)}))/vec2(${FL.w.toFixed(1)},${FL.d.toFixed(1)});}float gTh(float R,vec2 p){vec4 a=n3(vec3(p*.62,.3)),b=n3(vec3(p*2.7,.7));float n=a.x*.55+b.y*.45;return smoothstep(.40,.60,R+(n-.5)*.95*(1.-abs(2.*R-1.)));}`;
  G.UV = UV;
  const fg = new T.PlaneGeometry(FL.w, FL.d, 150, 188); fg.rotateX(-Math.PI / 2); fg.translate(FL.x0 + FL.w / 2, 0, FL.z0 + FL.d / 2);
  const fm = mat({ vs: UV + `out vec3 vP;void main(){vP=position;vec4 h=textureLod(uFH,fuv(position.xz),0.);float R=smoothstep(.3,.7,textureLod(uGm,guv(position.xz),0.).r);vP.y=h.r-.022*R+(1.-R)*.050*smoothstep(.0,.9,h.a);/* 溝は、雪がとけて初めて現れる */gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fs: UV + /* glsl */`uniform sampler2D uSn_;in vec3 vP;void main(){
 vec2 p=vP.xz;vec4 H=texture(uFH,fuv(p)),L=texture(uFLm,fuv(p)),g=texture(uGm,guv(p));vec3 v=cameraPosition-vP;float d=length(v);v/=d;
 float f1=smoothstep(11.,2.,d),f2=smoothstep(5.,1.,d);vec4 s1=texture(uSn,p*.83),s2=texture(uSn,mat2(.8,.6,-.6,.8)*p*.21);vec4 ns=n3(vec3(p*.62,.3)),n2=n3(vec3(p*2.7,.7)),nf=n3(vec3(p*11.,.2));
 float R=g.r,th=smoothstep(.40,.60,R+(ns.x*.55+n2.y*.45-.5)*.95*(1.-abs(2.*R-1.))),slush=smoothstep(.10,.42,R)*(1.-th),wet=g.g*smoothstep(.40,.80,H.a);
 /* 歩いた跡: 裾がなでた、やわらかなくぼみ */
 float tr=g.a*(1.-th);vec2 e_=vec2(1.4/192.,1.4/240.);vec2 dt_=vec2(texture(uGm,guv(p)+vec2(e_.x,0.)).a-texture(uGm,guv(p)-vec2(e_.x,0.)).a,texture(uGm,guv(p)+vec2(0.,e_.y)).a-texture(uGm,guv(p)-vec2(0.,e_.y)).a);
 vec2 bump=(s1.xy-.5)*.40*f1*(1.-.55*tr)+(s2.xy-.5)*.13+(nf.xy-.5)*.22*f2;
 float zk=(1.-th)*smoothstep(.0,.12,H.a);vec3 n=normalize(vec3(H.y*(1.-.88*zk),1.,H.z*(1.-.88*zk))+vec3(bump.x,0.,bump.y)*mix(1.,.55,slush)*(1.-.35*th)+vec3(dt_.x,0.,dt_.y)*.42*(1.-th));
 float ao=L.a*occl(vP+vec3(0.,.02,0.),vec3(0.,1.,0.));vec3 E=aoTint(warm(L.rgb),ao)*(1.+1.0*dot(n-vec3(0.,1.,0.),normalize(vec3(.75,.55,-.28))));vec3 sl=sunLight(vP+vec3(0.,.02,0.),2.6);
 float lit=sat(lum(sl)*1.2)*sat(dot(n,uSun)*1.8+.05);E*=mix(vec3(.90,.985,1.17),vec3(1.),max(th,lit));/* 朝日に背を向けた斜面は、雪の中を抜けた光で青く明るい */E+=sl*(1.-th)*sat(.42-dot(n,uSun))*vec3(.36,.56,1.02);vec3 snow=mix(${O(.915, .022, 238)},${O(.968, .012, 92)},.45+.45*s1.z);snow=mix(snow,snow*${O(.84, .045, 226)}*1.45,slush*.8+tr*.10);
 float mo=n2.x*.55+nf.z*.45;vec3 mos=mix(${O(.52, .085, 142)},${O(.76, .115, 122)},smoothstep(.22,.80,mo*.7+nf.y*.3));mos=mix(mos,${O(.84, .115, 108)},smoothstep(.55,.85,ns.z*.6+n2.y*.4)*.55);mos=mix(mos,${O(.62, .065, 165)},smoothstep(.55,.80,ns.y)*.45);mos=mix(mos,${O(.50, .045, 70)},smoothstep(.66,.84,n2.x)*.40);mos*=mix(1.,.66+.68*nf.w,f2*.8+.2);
 mos=mix(mos,${O(.60, .045, 110)}*(.75+.5*nf.x),wet);                                              /* 水の底は小石と砂 */
 vec3 alb=mix(snow,mos,th);float eg=th*(1.-th)*4.;float nl=dot(n,uSun);
 vec3 c=alb*(E*(1.-.42*eg*step(.5,th))+sl*mix(sat(nl*.66+.255)*1.62,sat(nl*.95+.16)*1.75,th)+lamps(vP,n));
 c+=${O(.80, .075, 220)}*sat(1.-ao)*lum(E)*.10*(1.-th);c+=(E*.5+sl*.6)*eg*(1.-th)*.32;                 /* 雪のふちは光を透かす */
 c+=envR(vP,reflect(-v,normalize(n+vec3(0.,2.,0.))),.34)*F_S(.02,sat(v.y))*(.22+slush*1.1+wet)*ao;
 {vec3 q=vP*vec3(74.,20.,74.),i=floor(q),z=hash33(i);if(z.x>.955&&th<.5){vec3 m=normalize(n+(z-.5)*1.5);float s=pow(sat(dot(m,normalize(v+uSun))),80.)+.4*pow(sat(dot(m,normalize(v+vec3(0.,.4,-.9)))),60.);c+=(sl*3.4+E*2.0)*s*smoothstep(.36,.10,length(fract(q).xz-.5))*smoothstep(8.,2.,d);}}
 /* 光の道: 白い雪の上でも見えるよう、床を金色に染めて、粒を流す */
 {float b=g.b;if(b>.01){float w=n3(vec3(p*3.1-vec2(0.,uTime*.10),uTime*.12)).x,k=n3(vec3(p*13.,uTime*.35)).y,q=sat(b*(1.05+.7*(w-.5)));c=mix(c,(lum(c)*.62+.16)*${O(.84, .150, 74, 1.25)},q*.82);c+=${O(.88, .125, 82)}*b*(.10+2.6*smoothstep(.72,.90,k));}}
 oC=vec4(c,1.);}` });
  const floor = new T.Mesh(fg, fm); floor.frustumCulled = false; floor.name = 'floor'; G.group.add(floor); G.floor = floor;
  /* 水面 */
  const wg = new T.PlaneGeometry(7.6, 7.4, 100, 98); wg.rotateX(-Math.PI / 2); wg.translate(.2, 0, .4); { const p = wg.attributes.position.array, ix = wg.index.array, keep = []; for (let i = 0; i < p.length; i += 3) p[i + 1] = slope(p[i], p[i + 2]); const z = k => zone(p[k * 3], p[k * 3 + 2]) > .001; for (let i = 0; i < ix.length; i += 3) if (z(ix[i]) || z(ix[i + 1]) || z(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]); wg.setIndex(keep); }
  const wm = mat({ transparent: true, uniforms: { uRfl: { value: null }, uRM: { value: new T.Matrix4() }, uRK: { value: 0 } }, vs: UV + `out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);/* 岸の線は、床の網目ではなく水の深さで決める: 奥行きだけ少し手前に置く */vec4 c_=projectionMatrix*viewMatrix*vec4(vP+normalize(cameraPosition-vP)*.055,1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}`, fs: UV + /* glsl */`uniform vec4 uRip[8];uniform sampler2D uRfl;uniform mat4 uRM;uniform float uRK;in vec3 vP;void main(){vec2 p=vP.xz,fu=fuv(p),e=vec2(.85/320.,.85/400.);vec4 g=texture(uGm,guv(p));vec4 H=(texture(uFH,fu+e)+texture(uFH,fu-e)+texture(uFH,fu+vec2(e.x,-e.y))+texture(uFH,fu+vec2(-e.x,e.y)))*.25;float dp=vP.y+(n3(vec3(p*1.9,.4)).x-.5)*.010-(H.r-.022*smoothstep(.3,.7,g.r))-(1.-g.g)*.075;if(dp<=0.)discard;vec3 v=cameraPosition-vP;float d=length(v);v/=d;
 vec4 a=n3(vec3(p*.8+vec2(uTime*.03,-uTime*.02),uTime*.035)),b=n3(vec3(p*3.1-vec2(uTime*.05,uTime*.03),uTime*.07));vec2 w=(a.xy-.5)*.15+(b.xy-.5)*.15;float hl=0.;
 for(int i=0;i<8;i++){vec4 r=uRip[i];float t=uTime-r.z;if(t<0.||t>3.2)continue;vec2 q=p-r.xy;float l=length(q)+1e-4,x=(l-t*.62)*17.,e=exp(-x*x*.10)*exp(-t*1.1)*r.w*smoothstep(0.,.1,t);w+=q/l*cos(x*1.6)*e*.55;hl+=e*max(0.,cos(x*1.6));}
 vec3 n=normalize(vec3(w.x,1.,w.y));float nv=sat(dot(n,v)),F=F_S(.03,nv);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 E=warm(texture(uFLm,fuv(p)).rgb);
 vec3 rf=envR(vP,r,.05)*vec3(.80,.95,1.);if(uRK>.5){vec4 c4=uRM*vec4(vP+vec3(w.x,0.,w.y)*.9,1.);vec4 m=texture(uRfl,c4.xy/c4.w*.5+.5);rf=mix(rf,m.rgb/max(1.-max(m.r,max(m.g,m.b)),.05),m.a);}
 float k=1.-exp(-dp*30.);vec3 sl=sunLight(vP+vec3(0.,.02,0.),3.);vec3 c=mix(${O(.86, .075, 192)},${O(.66, .105, 208)},k)*(E*.85+sl*.40);float sh=smoothstep(.012,.0,dp);
 float al=mix(.22,.70,k);float gli=pow(sat(a.z*.6+b.z*.55-.02),14.);vec3 o=c*al+rf*min(F*2.4+.05,1.)+sl*3.*pow(sat(dot(r,uSun)),240.)*8.+(E*.6+sl*1.6)*gli+E*hl*.45+(E+sl)*sh*.30;float A=sat(al+F*1.2+sh*.25);oC=vec4(o/max(A,.05),A*smoothstep(0.,.005,dp));}` });
  const water = new T.Mesh(wg, wm); water.frustumCulled = false; water.name = 'water'; water.renderOrder = 2; G.group.add(water); G.water = water; G.wm = wm;
  G.step(1, 1); return G;
}
