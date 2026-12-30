// ボロノイのモザイクの道。割れた岩のかけらが、磨いためのうの敷石になって、ぴたりとはまる
import * as THREE from 'three';
import { U, mat, depthMat } from './shared.js';
import { rng, vnoise, smooth, mix, clamp } from '../core/rng.js';
import { rampTexture, PALS } from './textures.js';
import { oklch } from './color.js';

const TOP = 0.025, BED = 0.009, GAP = 0.0033, ROWS = 9, NIMP = 6, LAND = 0.2, END = 0.35;

// ---- 中心線：点の列をなめらかにつなぎ、長さで引けるようにする
function centerline(P) {
  const o = [], m = P.length - 1, K = 24;
  for (let i = 0; i <= m * K; i++) {
    const t = i / K, k = Math.min(m - 1, t | 0), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(m, k + 2)];
    o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)));
  }
  const S = [0]; for (let i = 1; i < o.length; i++) S.push(S[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]));
  const L = S[S.length - 1], T = o.map((_, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  // s＝道に沿った長さ、u＝横のずれ → 世界の x,z と、道の向き
  const at = (s, u = 0) => {
    const q = clamp(s, 0, L); let i = 0, j = S.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (S[k] <= q) i = k; else j = k; }
    const f = (q - S[i]) / (S[j] - S[i]), tx = mix(T[i][0], T[j][0], f), tz = mix(T[i][1], T[j][1], f), l = Math.hypot(tx, tz), X = tx / l, Z = tz / l;
    return [mix(o[i][0], o[j][0], f) + X * (s - q) - Z * u, mix(o[i][1], o[j][1], f) + Z * (s - q) + X * u, X, Z];
  };
  return { L, at, pts: o, S };
}

// ---- 道に沿った座標での分割
const clip = (P, mx, my, nx, ny) => { // (p-m)・n <= 0 の側を残す
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
    if (da <= 0) o.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
};
const areaC = (P) => { let A = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [A / 2, x / (3 * A), y / (3 * A)]; };
function cells(pts, L, W, r, last) {
  const n = pts.length, all = pts.map((p) => [...p, 1]), j = (k) => (last ? r.range(-k, k) : 0);
  // 外がわに鏡うつしの点を置いて、ふちを自然にとじる（最後だけ、ずらして不ぞろいに）
  for (const p of pts) { for (const e of [-W / 2, W / 2]) all.push([p[0] + j(0.13), 2 * (e + j(0.045)) - p[1]]); if (p[0] < 1.4) all.push([-p[0] + 2 * j(0.05), p[1] + j(0.12)]); if (p[0] > L - 1.4) all.push([2 * L - p[0] + 2 * j(0.05), p[1] + j(0.12)]); }
  return pts.map((p, i) => {
    let P = [[p[0] - 1.4, p[1] - 1.4], [p[0] + 1.4, p[1] - 1.4], [p[0] + 1.4, p[1] + 1.4], [p[0] - 1.4, p[1] + 1.4]];
    all.forEach((q, k) => { if (k === i) return; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l > 2.8 || l < 1e-6) return; const g = last ? GAP * (1 + 0.35 * Math.sin((i + k) * 12.9 + i * k)) : 0; P = clip(P, (p[0] + q[0]) / 2 - (dx / l) * g, (p[1] + q[1]) / 2 - (dy / l) * g, dx / l, dy / l); });
    return P;
  });
}
function layout(N, L, W, seed) {
  const r = rng(seed * 97 + 13), pts = [], a = (L * W) / N; let rem = N, s = 0, prev = 0;
  while (rem > 0) {
    let c = r() < 0.45 ? 3 : 2; if (c === prev && r() < 0.6) c = 5 - c; if (rem - c === 1) c = 5 - c; c = Math.min(c, rem); prev = c;
    const h = (c * a) / W, f = r() < 0.5 ? 1 : -1;
    for (let j = 0; j < c; j++) pts.push([s + h * (0.5 + f * (c === 3 ? (j === 1 ? 0.24 : -0.13) : j ? 0.17 : -0.17) + r.range(-0.17, 0.17)), ((j + 0.5) / c - 0.5) * W + r.range(-0.12, 0.12)]);
    s += h; rem -= c;
  }
  for (let k = 0; k < 3; k++) cells(pts, L, W, r, false).forEach((P, i) => { const c = areaC(P), q = k < 2 ? 0.8 : 0.4; pts[i][0] += (c[1] - pts[i][0]) * q; pts[i][1] += (c[2] - pts[i][1]) * q; });
  return cells(pts, L, W, r, true).map((P) => outline(P, r, seed));
}
// 短い辺をまとめ、角を丸め、辺をほんの少しうねらせる（同じ場所は同じだけずれるので、すき間は保たれる）
function outline(P, r, seed) {
  P = P.map((p) => [...p]);
  for (let go = true; go && P.length > 4;) { go = false; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.085) { a[0] = (a[0] + b[0]) / 2; a[1] = (a[1] + b[1]) / 2; P.splice((i + 1) % P.length, 1); go = true; break; } } }
  const o = [], n = P.length, D = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return Math.min(0.42 * Math.hypot(a[0] - p[0], a[1] - p[1]), 0.42 * Math.hypot(b[0] - p[0], b[1] - p[1]), r.range(0.06, 0.1)); });
  const go = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l]; };
  for (let i = 0; i < n; i++) {
    const p = P[i], a = go(p, P[(i + n - 1) % n], D[i]), b = go(p, P[(i + 1) % n], D[i]), nx = P[(i + 1) % n], e = go(nx, p, D[(i + 1) % n]);
    for (let k = 0; k <= 4; k++) { const t = k / 4, u = 1 - t; o.push([a[0] * u * u + 2 * p[0] * u * t + b[0] * t * t, a[1] * u * u + 2 * p[1] * u * t + b[1] * t * t]); }
    const l = Math.hypot(e[0] - b[0], e[1] - b[1]), m = l > 0.16 ? 2 : l > 0.05 ? 1 : 0; for (let k = 1; k <= m; k++) o.push([mix(b[0], e[0], k / (m + 1)), mix(b[1], e[1], k / (m + 1))]);
  }
  return o.map(([x, y]) => [x + 0.011 * vnoise(x * 3.1, 1.3, y * 3.1, seed + 5) + 0.004 * vnoise(x * 9, 4.1, y * 9, seed + 6), y + 0.011 * vnoise(x * 3.1, 7.7, y * 3.1, seed + 7) + 0.004 * vnoise(x * 9, 9.3, y * 9, seed + 8)]);
}

// ---- 岩の中と同じ色の帯を、太さごとにならしておく（遠くでちらつかない）
function softRamp() {
  const src = rampTexture(), d = src.image.data, W = 512, H = PALS.length, K = 8, o = new Uint8Array(W * H * K * 4);
  for (let row = 0; row < H; row++) {
    const lin = new Float32Array(W * 4), sum = new Float32Array((W + 1) * 4);
    for (let i = 0; i < W * 4; i++) { const v = d[row * W * 4 + i] / 255; lin[i] = i % 4 === 3 ? v : v * v; sum[i + 4] = sum[i] + lin[i]; }
    for (let k = 0; k < K; k++) for (let i = 0; i < W; i++) { const h = (1 << k) >> 1, a = Math.max(0, i - h), b = Math.min(W, i + Math.max(h, 1)), q = ((row * K + k) * W + i) * 4; for (let c = 0; c < 4; c++) { const v = (sum[b * 4 + c] - sum[a * 4 + c]) / (b - a); o[q + c] = Math.round((c === 3 ? v : Math.sqrt(v)) * 255); } }
  }
  src.dispose(); const t = new THREE.DataTexture(o, W, H * K, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// ---- 材質
const TILE_VS = /* glsl */ `
uniform sampler2D tSt; in vec2 aT;
vec4 st(int r){ return texelFetch(tSt,ivec2(int(aT.x+.5),r),0); }
vec3 place(vec3 l, vec3 n, out vec3 wn){
  vec4 a=st(0), b=st(1), c=st(2), m=st(3); float s=sin(a.y), k=cos(a.y); l.xz=mat2(k,s,-s,k)*l.xz*a.z; n.xz=mat2(k,s,-s,k)*n.xz;
  l.y+=dot(l.xz,b.zw); vec3 N=m.xyz, X=normalize(vec3(N.y,-N.x,0.)), Z=cross(X,N); wn=normalize(X*n.x+N*n.y+Z*n.z-X*b.z-Z*b.w);
  return c.xyz+X*l.x+N*(l.y+a.x)+Z*l.z;
}
`;
const RING = /* glsl */ `
uniform vec4 uImp[${NIMP}]; uniform int uImpN;
float ring(vec3 p){ float g=0.; for(int i=0;i<uImpN;i++){ vec4 q=uImp[i]; float d=distance(p.xz,q.xy), r=.12+q.z*1.9, w=d>r?.05:.09+q.z*.22, x=(d-r)/w; g+=exp(-x*x)*q.w*exp(-d*.75); } return g; }
`;
const TILE_FS = /* glsl */ `
in vec3 vW,vN,vL; in float vE; flat in vec4 vA,vP,vO,vD0,vD1,vD2; flat in float vG;
uniform sampler2D tBand; uniform vec3 uSand;
${RING}
vec4 band(float t, float lod){ lod=clamp(lod,0.,6.99); float k=floor(lod), x=clamp(t,.002,.998); vec4 a=texture(tBand,vec2(x,(vA.x*8.+k+.5)/${PALS.length * 8}.)), b=texture(tBand,vec2(x,(vA.x*8.+k+1.5)/${PALS.length * 8}.)); a=mix(a,b,lod-k); return vec4(a.rgb*a.rgb,a.a); }
// 晶洞のかべに平行なしま：六つの向きのかべまでの近さを、なめらかにつなぐ
float wall(vec2 q){ vec3 a=max(vec3(dot(q,vD0.xy),dot(q,vD0.zw),dot(q,vD1.xy)),0.), b=max(vec3(dot(q,vD1.zw),dot(q,vD2.xy),dot(q,vD2.zw)),0.); a*=a; b*=b; a*=a*a; b*=b*b; return pow(a.x+a.y+a.z+b.x+b.y+b.z+1e-9,.16667); }
float fold(float d){ float t=abs(1.-d); return t<vP.w?t/vP.w*.62:.62+(t-vP.w)/(1.02-vP.w)*.38; }
void main(){
  vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); vec3 p=vec3(vL.x+vL.y*.7,vL.y,vL.z-vL.y*.5);
  vec4 b=nz(p*.62+vO.xyz), c=nz(p*2.3+vO.yzx), d=nz(p*7.1+vO.zxy);
  float w=b.a*vO.w+c.a*.045+d.a*.008; vec2 q=(p.xz-vP.xy)*vP.z;
  float t=fold(wall(q)+w), fw=max(fwidth(t),1e-4), lod=log2(max(fw*512.*1.1,1.));
  // うすい透け：少し下の層のしまが、見る向きでずれて重なる
  vec2 par=V.xz/(V.y+.4)*.013*vP.z; float t1=fold(wall(q-par)+w+b.b*.02);
  vec4 k0=band(t,lod), k1=band(t1,lod+1.6); float cr=smoothstep(.15,.95,k0.a);
  vec3 col=mix(k0.rgb,k1.rgb,.16+.4*cr);
  col=pow(col,vec3(1.5))*mix(vec3(.74,.75,.8),vec3(.98,.96,.93),smoothstep(-.35,.4,b.a+c.a*.4)); // 磨いた石は、割れた面より色が深く見える
  // 髪の毛ほどの細いすじ
  float hl=band(fract(t*4.7+.13)*.6,lod+2.3).g; col*=mix(1.,.8+.42*hl,(1.-cr)*smoothstep(5.,2.,lod));
  col*=1.+.1*b.a+.07*d.a;
  // 石英：粒のかたまり。まん中は小さな水晶のくぼみ
  vec4 ce=texture(tCell,p*6.2+vO.zyx+c.xyz*.03), cf=texture(tCell,p*15.+vO.xzy); vec3 fv=vec3(ce.b,ce.a,fract(ce.b*7.3+ce.a*3.1))*2.-1.; float near=smoothstep(.02,.004,fw);
  float cav=smoothstep(.86,.93,t+c.a*.02)*step(.5,vG), rim=smoothstep(.83,.87,t+c.a*.02)*(1.-cav)*step(.5,vG);
  col*=1.+cr*near*((ce.b-.5)*.55+(cf.b-.5)*.3-.28*smoothstep(.16,.0,ce.g)); col=mix(col,col*mix(.78,mix(.45,1.25,ce.b)*(1.-.45*smoothstep(.12,.0,ce.g)),near),cav);
  Surf s; s.N=bump(gN,b.xyz*.25+c.xyz*.3+d.xyz*.12,.045+.05*cr); s.N=normalize(s.N+fv*(cav*.7+cr*.07)*near);
  s.rough=mix(mix(.1,.16,cr),.2,cav)+.05*sat(d.a+.2); s.f0=.065; s.wrap=.3; s.trans=col*.9; s.ao=1.-cav*.3; s.emit=vec3(0.); s.alb=col+rim*.06;
  if(cav>0.){ vec4 f=texture(tFacet,p*5.); vec3 g=normalize(s.N*.7+(f.rgb*2.-1.)); s.emit+=cav*near*(pow(sat(dot(g,normalize(uSun+V))),160.)*uSunCol*.8+pow(sat(dot(g,normalize(V+vec3(0.,1.,0.)))),200.)*uAmb[2]); }
  // ふちの下の方は、砂をかぶって暗い
  float low=smoothstep(${(TOP - 0.004).toFixed(4)},${(BED - 0.002).toFixed(4)},vL.y); s.ao*=mix(1.,.38,low)*mix(1.,aoAt(vW),.9);
  float du=low*smoothstep(-.35,.35,c.a+d.a*.6)*.75; s.alb=mix(s.alb,uSand,du); s.rough=mix(s.rough,.85,du); s.trans*=1.-du;
  // 低い角度では、中の色より映りこみが勝つ（磨いた石のつや）
  float gl=pow(1.-max(dot(s.N,V),.02),5.)*.88*(1.-du); s.alb*=1.-gl; s.trans*=1.-gl;
  vec3 light=normalize(col+.02)*.9+.35;
  if(uImpN>0) s.emit+=light*(col+.12)*ring(vW)*uSunCol*1.15;
  s.emit+=light*col*vA.y;
  oC=vec4(fogged(shade(s,vW,V,gN),vW),1.);
}`;
const BED_VS = 'in vec2 aS; in vec2 aDir; out vec3 vW,vN; out vec2 vS,vD; void main(){ vW=position; vN=normal; vS=aS; vD=aDir; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
const BED_FS = /* glsl */ `
in vec3 vW,vN; in vec2 vS,vD; uniform sampler2D tSdf, tSt; uniform vec4 uMap; uniform vec3 uSand,uSand2; uniform vec2 uMatte;
${RING}
float placed(vec2 uv){ ivec2 z=textureSize(tSdf,0); int id=int(texelFetch(tSdf,clamp(ivec2(uv*vec2(z)),ivec2(0),z-1),0).a+.5); return smoothstep(.62,.98,texelFetch(tSt,ivec2(id,1),0).y); }
void main(){
  vec2 uv=(vS-uMap.xy)/uMap.zw; vec4 m=texture(tSdf,uv); vec4 a=nz(vW*.33+.3), b=nz(vW*1.3), c=nz(vW*5.1);
  float d=m.r+b.a*.006, al=smoothstep(.2,.035,m.r+a.a*.09+b.a*.06); if(al<.004) discard;
  float on=placed(uv); if(on>.5&&m.r<-.012) discard; vec2 D=normalize(vD); vec3 gw=vec3(D.x*m.g-D.y*m.b,0.,D.y*m.g+D.x*m.b);
  vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); Surf s; vec3 N=bump(gN,a.xyz*.25+b.xyz*.4+c.xyz*.45,.42);
  // からの型：ふちがゆるく落ちて、底は平らにならした砂。外がわは、よせた砂がほんの少し高い
  float x=sat(-d/.055), sl=.46*4.*x*(1.-x)-.16*smoothstep(0.,.012,d)*smoothstep(.045,.012,d); float e=1.-on;
  N=normalize(N-gw*sl*e); float in_=smoothstep(.0,.05,-d)*e;
  s.alb=mix(uSand,uSand2,sat(a.a*.9+.45+b.a*.35))*(1.+.16*b.a+.2*c.a); s.alb*=mix(vec3(1.),vec3(.8,.77,.8),in_);
  vec4 ce=texture(tCell,vW*1.9); float gr=step(.72,ce.b)*smoothstep(.4,.25,ce.r); s.alb*=1.+gr*(ce.a-.5)*.7;
  s.N=N; s.rough=uMatte.x; s.f0=uMatte.y; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.);
  float o=on*smoothstep(.055,-.004,m.r); s.ao=aoAt(vW)*mix(1.,.4,o)*mix(1.,.8,e*smoothstep(-.075,-.012,d)*smoothstep(.012,-.02,d));
  vec3 col=shade(s,vW,V,gN);
  // 敷石のふちが砂に落とす、細い影
  vec2 sd=uSun.xz/max(uSun.y,.2)*.015, u2=uv+vec2(dot(sd,D),dot(sd,vec2(-D.y,D.x)))/uMap.zw; float sh=smoothstep(.004,-.007,texture(tSdf,u2).r)*placed(u2);
  col=mix(col,ambient(N)*s.alb*s.ao,sh*.9);
  if(uImpN>0) col+=uSunCol*s.alb*.4*ring(vW);
  oC=vec4(fogged(col,vW),al);
}`;

export function createPath(ctx, opts) {
  const { points, width = 1.15, tiles = 48, seed = 1 } = opts, ground = opts.ground || ctx.ground, look = opts.look || {};
  const line = centerline(points), L = line.L, group = new THREE.Group(); group.name = 'path';
  // ---- 分けて、入口から門への順にならべる
  const cs = layout(tiles, L, width, seed).map((o) => ({ o, c: areaC(o) })).sort((a, b) => a.c[1] - b.c[1]);
  const N = cs.length, stData = new Float32Array(N * ROWS * 4), stTex = new THREE.DataTexture(stData, N, ROWS, THREE.RGBAFormat, THREE.FloatType); stTex.minFilter = stTex.magFilter = THREE.NearestFilter;
  const S = (i, row) => (row * N + i) * 4, setRow = (i, row, ...v) => stData.set(v, S(i, row));
  // ---- 敷石の形。[ふちからの入り, 高さ, 面の傾き(度)]。2段の面取りのあと、ゆるくふくらむ
  const RINGS = [[0, -0.05, 0], [0, TOP - 0.0125, 16], [0.0065, TOP - 0.0045, 50], [0.02, TOP - 0.0002, 76], [0.045, TOP + 0.0036, 84]];
  const pos = [], nor = [], at = [], idx = [], slots = [], pr = rng(seed * 31 + 7);
  cs.forEach(({ o, c }, id) => {
    const w = o.map(([s, u]) => line.at(s, u)), m = line.at(c[1], c[2]), h = w.map((p) => ground.h(p[0], p[1])), n = w.length;
    // 足もとの地面に、平らな面を当てはめる（石は曲がらない）
    let xx = 0, xz = 0, zz = 0, xy = 0, zy = 0, hm = 0; w.forEach((p, i) => (hm += h[i] / n)); hm = (hm * 2 + ground.h(m[0], m[1])) / 3;
    w.forEach((p, i) => { const x = p[0] - m[0], z = p[1] - m[1], y = h[i] - hm; xx += x * x; xz += x * z; zz += z * z; xy += x * y; zy += z * y; });
    const det = xx * zz - xz * xz, gx = (xy * zz - zy * xz) / det + pr.range(-0.008, 0.008), gz = (zy * xx - xy * xz) / det + pr.range(-0.008, 0.008), l = Math.hypot(gx, 1, gz), nn = [-gx / l, 1 / l, -gz / l];
    let lift = 0; w.forEach((p, i) => { lift = Math.max(lift, h[i] - (hm + gx * (p[0] - m[0]) + gz * (p[1] - m[1])) - 0.009); });
    const ctr = [m[0], hm + Math.min(lift, 0.02), m[1]], xl = Math.hypot(nn[1], nn[0]), X = [nn[1] / xl, -nn[0] / xl, 0], Z = [X[1] * nn[2], -X[0] * nn[2], X[0] * nn[1] - X[1] * nn[0]];
    const loc = w.map((p) => { const x = p[0] - ctr[0], z = p[1] - ctr[2], y = gx * x + gz * z; return [x * X[0] + y * X[1], x * Z[0] + y * Z[1] + z * Z[2]]; });
    const cw = areaC(loc)[0] > 0 ? 1 : -1, rad = Math.sqrt(Math.abs(areaC(loc)[0]) / Math.PI), base = pos.length / 3;
    const on = loc.map((_, i) => { const a = loc[(i + n - 1) % n], b = loc[(i + 1) % n], x = (b[1] - a[1]) * cw, z = -(b[0] - a[0]) * cw, q = Math.hypot(x, z); return [x / q, z / q]; });
    const inn = Math.min(...loc.map((p, i) => p[0] * on[i][0] + p[1] * on[i][1]));
    const put = (x, y, z, nx, ny, nz, e) => { pos.push(x, y, z); nor.push(nx * 127, ny * 127, nz * 127, 0); at.push(id, e); };
    for (const [e, y, d] of RINGS) { const A = (d * Math.PI) / 180, C = Math.cos(A), Q = Math.sin(A); for (let i = 0; i < n; i++) put(loc[i][0] - on[i][0] * e, y, loc[i][1] - on[i][1] * e, on[i][0] * C, Q, on[i][1] * C, e); }
    const dome = pr.range(0.006, 0.0095); for (let i = 0; i < n; i++) { const x = loc[i][0] * 0.5, z = loc[i][1] * 0.5, q = 0.06; put(x, TOP + dome * 0.85, z, on[i][0] * q, 1, on[i][1] * q, 0.15); }
    put(0, TOP + dome, 0, 0, 1, 0, 0.3); const R = RINGS.length + 1, q = base + n * R;
    for (let k = 0; k < R - 1; k++) for (let i = 0; i < n; i++) { const a = base + k * n + i, b = base + k * n + ((i + 1) % n); cw > 0 ? idx.push(a, a + n, b, b, a + n, b + n) : idx.push(a, b, a + n, b, b + n, a + n); }
    for (let i = 0; i < n; i++) { const a = base + (R - 1) * n + i, b = base + (R - 1) * n + ((i + 1) % n); cw > 0 ? idx.push(a, q, b) : idx.push(a, b, q); }
    setRow(id, 0, 0, 0, 1, 0); setRow(id, 1, 0, 0, 0, 0); setRow(id, 2, ...ctr, rad); setRow(id, 3, ...nn, 0);
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; w.forEach((p, i) => { const y = ctr[1] + gx * (p[0] - ctr[0]) + gz * (p[1] - ctr[2]); [p[0], y - 0.05, p[1]].forEach((v, k) => (lo[k] = Math.min(lo[k], v))); [p[0], y + TOP + 0.008, p[1]].forEach((v, k) => (hi[k] = Math.max(hi[k], v))); });
    slots.push({ p: [ctr[0] + nn[0] * TOP, ctr[1] + nn[1] * TOP, ctr[2] + nn[2] * TOP], n: nn, r: rad, inn, lo, hi, on: false, t: -1, s: c[1] });
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nor), 4, true)); geo.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(at), 2)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));

  // ---- ふちまでの距離の絵（道に沿った座標）。型のくぼみ・目地・細い影が、全部これを読む
  const mg = 0.26, mw = 1024, mh = Math.round(((width + mg * 2) / (L + mg * 2)) * 1024 * 1.05), sx = (L + mg * 2) / mw, su = (width + mg * 2) / mh, sd = new Float32Array(mw * mh).fill(0.24), sid = new Uint16Array(mw * mh);
  cs.forEach(({ o }, id) => {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of o) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }
    const i0 = Math.max(0, Math.floor((a + mg - 0.24) / sx)), i1 = Math.min(mw - 1, Math.ceil((b + mg + 0.24) / sx)), j0 = Math.max(0, Math.floor((c + mg + width / 2 - 0.24) / su)), j1 = Math.min(mh - 1, Math.ceil((d + mg + width / 2 + 0.24) / su)), n = o.length;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * sx - mg, y = (j + 0.5) * su - mg - width / 2, k = j * mw + i, bx = Math.max(a - x, x - b, 0), by = Math.max(c - y, y - d, 0); if (bx * bx + by * by > sd[k] * sd[k] && sd[k] > 0) continue; if (sd[k] < 0) continue;
      let m = 1e9, ins = false;
      for (let e = 0, f = n - 1; e < n; f = e++) { const p = o[e], q = o[f], ex = q[0] - p[0], ey = q[1] - p[1], wx = x - p[0], wy = y - p[1]; let t = (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = wx - ex * t, dy = wy - ey * t, dd = dx * dx + dy * dy; if (dd < m) m = dd; if (p[1] > y !== q[1] > y && x < (ex * (y - p[1])) / ey + p[0]) ins = !ins; }
      m = Math.sqrt(m); if (ins) m = -m; if (m < sd[k]) { sd[k] = m; sid[k] = id; }
    }
  });
  const hf = THREE.DataUtils.toHalfFloat, sdf = new Uint16Array(mw * mh * 4);
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const k = j * mw + i, gx = (sd[j * mw + Math.min(mw - 1, i + 1)] - sd[j * mw + Math.max(0, i - 1)]) / (2 * sx), gy = (sd[Math.min(mh - 1, j + 1) * mw + i] - sd[Math.max(0, j - 1) * mw + i]) / (2 * su); sdf[k * 4] = hf(sd[k]); sdf[k * 4 + 1] = hf(gx); sdf[k * 4 + 2] = hf(gy); sdf[k * 4 + 3] = hf(sid[k]); }
  const sdfTex = new THREE.DataTexture(sdf, mw, mh, THREE.RGBAFormat, THREE.HalfFloatType); sdfTex.minFilter = sdfTex.magFilter = THREE.LinearFilter; sdfTex.needsUpdate = true;

  // ---- 砂の床
  const bs = Math.ceil((L + mg * 2) / 0.13), us = [-mg, -0.1, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.1, 1 + mg].map((q, i) => (i === 0 ? -mg : i === 1 ? -0.1 : i === 8 ? width + 0.1 : i === 9 ? width + mg : q * width) - width / 2), m = us.length, bp = [], bn = [], ba = [], bd = [], bi = [], nn = [0, 0, 0];
  for (let i = 0; i <= bs; i++) for (let j = 0; j < m; j++) { const s = -mg + ((L + mg * 2) * i) / bs, p = line.at(s, us[j]), out = Math.max(Math.abs(us[j]) - width / 2, -s, s - L, 0); ground.n(p[0], p[1], nn); bp.push(p[0], ground.h(p[0], p[1]) + 0.003 + (BED - 0.003) * (1 - smooth(0.02, 0.2, out)), p[1]); bn.push(...nn); ba.push(s, us[j]); bd.push(p[2], p[3]); if (i < bs && j < m - 1) { const a = i * m + j; bi.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bp), 3)); bg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bn), 3)); bg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(ba), 2)); bg.setAttribute('aDir', new THREE.BufferAttribute(new Float32Array(bd), 2)); bg.setIndex(new THREE.BufferAttribute(new Uint16Array(bi), 1));

  const v = (c) => ({ value: new THREE.Vector3(...c) }), bandTex = softRamp();
  const sh = { tSt: { value: stTex }, uImp: { value: Array.from({ length: NIMP }, () => new THREE.Vector4()) }, uImpN: { value: 0 }, uSand: v(look.sand || oklch(0.73, 0.055, 75)), uSand2: v(look.sand2 || oklch(0.65, 0.052, 64)), uMatte: { value: new THREE.Vector2(look.rough ?? 0.9, look.f0 ?? 0.03) } };
  const mTile = mat({ uniforms: { ...sh, tBand: { value: bandTex } }, fs: TILE_FS, vs: `${TILE_VS} out vec3 vW,vN,vL; out float vE; flat out vec4 vA,vP,vO,vD0,vD1,vD2; flat out float vG;
    void main(){ vec4 a=st(0), b=st(1); vL=position; vE=aT.y; vA=vec4(b.x,a.w,b.y,0.); vP=st(4); vO=st(5); vD0=st(6); vD1=st(7); vD2=st(8); vG=st(3).w; vW=place(position,normal.xyz,vN); gl_Position=b.y<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vW,1.); }` });
  const mBed = mat({ uniforms: { ...sh, tSdf: { value: sdfTex }, uMap: { value: new THREE.Vector4(-mg, -mg - width / 2, L + mg * 2, width + mg * 2) } }, vs: BED_VS, fs: BED_FS, transparent: true, depthWrite: false });
  const tileMesh = new THREE.Mesh(geo, mTile), bed = new THREE.Mesh(bg, mBed); tileMesh.name = 'path-tiles'; bed.name = 'path-bed'; bed.userData.sem = { one: 'path' }; tileMesh.userData.sem = { in: ['tile'], ids: 'aT' }; bed.renderOrder = -1; tileMesh.frustumCulled = bed.frustumCulled = false; group.add(bed, tileMesh);
  const dep = depthMat(`${TILE_VS} void main(){ vec3 n; vec3 w=place(position,normal.xyz,n); gl_Position=st(1).y<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`, { tSt: sh.tSt });
  ctx.pipe?.cast(tileMesh, dep); tileMesh.visible = false; stTex.needsUpdate = true;

  // ---- 1枚ごとの、めのうの切り口
  function agate(i, pal, sd2) {
    const r = rng((sd2 | 0) * 7919 + i * 104729 + 3), R = slots[i].r, kind = r(), a = r() * 6.2832, rot = r() * 6.2832;
    // 中心が石の中／ふちの近く／外 の3通り
    const off = kind < 0.42 ? r.range(0, 0.3) : kind < 0.72 ? r.range(0.5, 0.85) : r.range(1.05, 1.5), size = kind < 0.42 ? r.range(1.05, 1.4) : kind < 0.72 ? r.range(1.35, 1.8) : r.range(1.7, 2.3), tq = kind < 0.42 ? r.range(0.62, 0.84) : r.range(0.72, 0.95);
    setRow(i, 1, pal, 1, 0, 0); stData[S(i, 3) + 3] = kind < 0.72 && r() < 0.62 ? 1 : 0;
    setRow(i, 4, Math.cos(a) * off * R, Math.sin(a) * off * R, 1 / (size * R), tq); setRow(i, 5, r(), r(), r(), r.range(0.14, 0.3));
    const st = r.range(0.78, 1), sa = r() * 3.1416, D = []; for (let k = 0; k < 6; k++) { const q = rot + ((k + r.range(-0.3, 0.3)) / 6) * 6.2832, g = r.range(0.85, 1.25) * mix(st, 1.18, Math.abs(Math.cos(q - sa))); D.push(Math.cos(q) * g, Math.sin(q) * g); }
    setRow(i, 6, ...D.slice(0, 4)); setRow(i, 7, ...D.slice(4, 8)); setRow(i, 8, ...D.slice(8, 12));
  }
  let placed = 0, time = 0, busy = false; const imps = [];
  const api = {
    group, count: N, length: L, landAt: LAND, get placed() { return placed; },
    slotPos: (i) => [...slots[i].p], slotNormal: (i) => [...slots[i].n], slotRadius: (i) => slots[i].r,
    isPlaced: (i) => slots[i].on,
    // はめる。着地は landAt 秒後。instant:true で動きなし（つづきから始める時など）
    place(i, o = {}) {
      const s = slots[i]; if (!s || s.on) return false;
      agate(i, clamp((o.pal ?? i % PALS.length) | 0, 0, PALS.length - 1), o.seed ?? seed * 101 + i); s.on = true; placed++; tileMesh.visible = true;
      if (o.instant) { s.t = -1; setRow(i, 0, 0, 0, 1, 0); } else { stData[S(i, 1) + 1] = 0.6; s.t = 0; s.hit = false; s.spin = i % 2 ? 0.42 : -0.36; busy = true; setRow(i, 0, 0.17, s.spin, 0.8, 0.25); }
      stTex.needsUpdate = true; return true;
    },
    onPath(x, z) { let d = 1e9; for (const p of line.pts) { const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) d = q; } return d < (width / 2 + 0.04) ** 2; },
    update(dt) {
      if (!busy) return; dt = Math.min(dt, 0.1); time += dt; let live = false;
      for (let k = imps.length - 1; k >= 0; k--) { imps[k].a += dt; if (imps[k].a > 0.95) imps.splice(k, 1); else live = true; }
      slots.forEach((s, i) => {
        if (!s.on) return; let y = 0, spin = 0, sc = 1, gl = 0, tx = 0, tz = 0;
        stData[S(i, 1) + 1] = s.t < 0 ? 1 : 0.6 + 0.4 * smooth(0.12, LAND, s.t + dt); // 着地するまでは、型を見せておく
        if (s.t >= 0) {
          s.t += dt; live = true;
          if (s.t < LAND) { const k = s.t / LAND, e = 1 - (1 - k) ** 2.2; y = 0.17 * (1 - k * k); spin = s.spin * (1 - e); sc = 0.8 + 0.2 * e; gl = 0.25; }
          else {
            const k = clamp((s.t - LAND) / (END - LAND), 0, 1); y = -0.011 * Math.sin(k * Math.PI) * (1 - 0.35 * k); gl = 0.55 * Math.exp(-(s.t - LAND) * 5.5);
            if (!s.hit) { s.hit = true; imps.push({ x: s.p[0], z: s.p[2], a: s.t - LAND }); if (imps.length > NIMP) imps.shift(); }
            if (s.t > 1.1) { s.t = -1; gl = 0; }
          }
        }
        // となりの敷石が、遠いほどおくれて小さく波打つ
        for (const q of imps) { const dx = s.p[0] - q.x, dz = s.p[2] - q.z, d = Math.hypot(dx, dz); if (d < 0.05 || d > 1.9) continue; const w = q.a - d / 2.6; if (w <= 0) continue; const e = Math.exp(-d * 1.5) * Math.exp(-w * 8.5) * 0.017; y += e * Math.sin(w * 23); const g = (e * Math.cos(w * 23) * 0.9) / (s.r * d); tx -= g * dx * 0.35; tz -= g * dz * 0.35; }
        setRow(i, 0, y, spin, sc, gl); stData[S(i, 1) + 2] = tx; stData[S(i, 1) + 3] = tz;
      });
      imps.forEach((q, k) => sh.uImp.value[k].set(q.x, q.z, q.a, Math.exp(-q.a * 2.1) * (1 - smooth(0.55, 0.95, q.a)))); sh.uImpN.value = imps.length;
      stTex.needsUpdate = true; busy = live;
    },
    reset() { slots.forEach((s, i) => { s.on = false; s.t = -1; setRow(i, 0, 0, 0, 1, 0); setRow(i, 1, 0, 0, 0, 0); }); imps.length = 0; sh.uImpN.value = 0; placed = 0; busy = false; tileMesh.visible = false; stTex.needsUpdate = true; },
    semantics() {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; slots.forEach((s) => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], s.lo[k]); hi[k] = Math.max(hi[k], s.hi[k]); } });
      const mid = line.at(L / 2, 0);
      return [{ id: 'path', type: 'path', position: [mid[0], ground.h(mid[0], mid[1]), mid[1]], bounds: [lo, hi], movable: false, interact: 'tap', collision: 'ground' }, ...slots.map((s, i) => ({ id: 'tile-' + i, type: 'tile', position: [...s.p], bounds: [[...s.lo], [...s.hi]], movable: false, interact: 'tap', collision: 'ground' }))];
    },
    dispose() { ctx.pipe?.uncast(tileMesh); group.removeFromParent(); geo.dispose(); bg.dispose(); mTile.dispose(); mBed.dispose(); dep.dispose(); stTex.dispose(); sdfTex.dispose(); bandTex.dispose(); },
    slots, triangles: (idx.length + bi.length) / 3,
  };
  return api;
}
