// 空・雲・遠い山。朝の谷をつつむ背景
// 雲は、作るときに一度だけ立体の雲を光線で計算して1枚の絵に焼き、毎コマはそれを読むだけにする（iPad で軽い）
import * as THREE from 'three';
import { U, mat } from './shared.js';
import { oklch } from './color.js';
import { rng, vnoise, smooth, clamp, mix } from '../core/rng.js';

// 画面に出したい色から、仕上げ（pipeline.js の mFin）を通す前の光の強さを逆算する
const EX = 0.72;
function finish(c) {
  c = c.map((v) => v * EX * 1.55);
  const a = [0.59719 * c[0] + 0.35458 * c[1] + 0.04823 * c[2], 0.076 * c[0] + 0.90834 * c[1] + 0.01566 * c[2], 0.0284 * c[0] + 0.13383 * c[1] + 0.83777 * c[2]].map((v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081));
  const o = [1.60475 * a[0] - 0.53108 * a[1] - 0.07367 * a[2], -0.10208 * a[0] + 1.10813 * a[1] - 0.00605 * a[2], -0.00327 * a[0] - 0.07276 * a[1] + 1.07602 * a[2]].map((v) => clamp(v, 0, 1));
  const l = 0.2126 * o[0] + 0.7152 * o[1] + 0.0722 * o[2];
  return o.map((v) => Math.max(0, l + (v - l) * 1.12));
}
function look(L, C, H) {
  const t = oklch(L, C, H).map((v) => Math.min(v, 0.93)); let x = t.slice();
  for (let i = 0; i < 40; i++) { const f = finish(x); x = x.map((v, k) => clamp(v * ((t[k] + 1e-4) / (f[k] + 1e-4)) ** 0.8, 1e-4, 6)); }
  return x;
}
const V = (c, k = 1) => ({ value: new THREE.Vector3(...c).multiplyScalar(k) });

const KIND = {
  valley: {
    top: [0.62, 0.105, 249], mid: [0.785, 0.076, 238], hor: [0.905, 0.04, 84], low: [0.875, 0.026, 222], glow: [0.935, 0.05, 82], lit: [0.945, 0.016, 84], half: [0.905, 0.012, 80], dim: [0.855, 0.022, 266], far: [0.8, 0.045, 240], cover: -0.06, haze: 0.0,
  },
  waterside: {
    top: [0.64, 0.094, 243], mid: [0.79, 0.066, 233], hor: [0.9, 0.026, 95], low: [0.875, 0.024, 215], glow: [0.935, 0.045, 85], lit: [0.94, 0.013, 86], half: [0.905, 0.01, 82], dim: [0.855, 0.02, 260], far: [0.8, 0.042, 225], cover: -0.05, haze: 0.14,
  },
  cave: {
    top: [0.62, 0.105, 249], mid: [0.785, 0.076, 238], hor: [0.905, 0.04, 84], low: [0.875, 0.026, 222], glow: [0.935, 0.05, 82], lit: [0.945, 0.016, 84], half: [0.905, 0.012, 80], dim: [0.855, 0.022, 266], far: [0.8, 0.045, 240], cover: 0.05, haze: 0.0,
  },
};

// 空の地の色。山のかすみ先も同じ式を使うので、境目が切り抜きに見えない
const SKY = `
uniform vec3 uTop,uMid,uLow,uHor,uGlow; uniform float uGain;
vec3 skyBase(vec3 d){
  float y=max(d.y,0.), mu=dot(d,uSun); vec2 h=normalize(d.xz+1e-5), sh=normalize(uSun.xz); float side=dot(h,sh)*.5+.5;
  vec3 c=mix(uHor*mix(vec3(.93,.95,1.02),vec3(1.03,1.,.95),side),uLow,1.-exp(-y*13.)); c=mix(c,uMid,smoothstep(-.02,.34,y)); c=mix(c,uTop,smoothstep(.12,.85,y)*(1.-.15*side*(1.-y)));
  float g=exp(-(1.-mu)*26.)*.24+exp(-(1.-mu)*120.)*.5; c=mix(c,uLow*1.03,exp(-(1.-mu)*6.)*.42); c=c*(1.-.6*min(g,1.))+uGlow*g*.85; // 広い光は白っぽく、芯だけあたたかく
  return c*uGain;
}`;

// ---- 雲を一度だけ焼く。横＝方位、縦＝高さ。r=日の当たり g=空の光 b=うすい所 a=濃さ（どれも濃さを掛けた値）
const CW = 2048, CH = 640;
const BAKE = `
in vec3 vD; uniform vec3 uSeed; uniform float uCover;
const float H0=1.05, H1=1.8, RE=1500.;
float alt(vec3 p){ return p.y+dot(p.xz,p.xz)/(2.*RE); }
float enter(float s,float H){ return RE*(-s+sqrt(s*s+2.*H/RE)); }
float cover(vec3 p){ return textureLod(tNoise,vec3(p.xz*.07,0.)+uSeed,0.).a*2.-1.-max(length(p.xz)-5.,0.)*.014; } // 遠い空ほど、すき間を多く
float dens(vec3 p,float h,float c,bool fine){
  float prof=c*1.75+uCover-.40-.55*h*h-.16*h; if(prof<-.34) return 0.;
  vec3 q=p+vec3(h*.12,0.,0.);
  float w=1.-textureLod(tCell,q*.3+uSeed.zxy,0.).r*1.275; float v=fine?1.-textureLod(tCell,q*.78+uSeed.yzx,0.).r*1.275:.42;
  float x=fine?1.-textureLod(tCell,q*1.75+uSeed.xzy,0.).r*1.275:.42; float d=prof+(w-.45)*.6*smoothstep(-.34,-.02,prof)+(v-.42)*.4+(x-.42)*.2; return sat(d*6.5)*smoothstep(0.,.09,h+(w-.5)*.06);
}
void main(){
  vec2 uv=gl_FragCoord.xy/vec2(${CW}.,${CH}.); float az=(uv.x-.5)*6.2831853, sy=uv.y*uv.y*1.02-.02, cy=sqrt(max(0.,1.-sy*sy)); vec3 d=vec3(sin(az)*cy,sy,-cos(az)*cy);
  float t0=enter(max(sy,.004),H0), t1=min(enter(max(sy,.004),H1),t0+9.);
  if(sy<.012||t0>42.){ oC=vec4(0.); return; }
  float clr=.3*smoothstep(.84,.97,dot(d,uSun))+.3*smoothstep(.3,.62,sy); // 太陽のまわりと頭の上は晴れ間に
  float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); const int N=56; float dt=(t1-t0)/float(N), T=1., S=0., A=0., D=0.;
  for(int i=0;i<N;i++){
    float t=t0+(float(i)+jit)*dt; vec3 p=d*t; float h=(alt(p)-H0)/(H1-H0); if(h<0.||h>1.) continue;
    float c=cover(p)-clr, k=dens(p,h,c,true); if(k<.01) continue;
    float tau=0., l=.035; vec3 q=p; for(int j=0;j<4;j++){ q+=uSun*l; float hq=(alt(q)-H0)/(H1-H0); if(hq<1.) tau+=dens(q,hq,cover(q)-clr,j<2)*l; l*=2.05; }
    float a=1.-exp(-k*dt*22.), sun=exp(-tau*16.)*.66+exp(-tau*3.4)*.34; sun*=mix(1.,1.-exp(-k*3.),.4);
    S+=T*a*sun; A+=T*a*(.5+.5*smoothstep(0.,.6,h))*(.72+.28*exp(-tau*1.5)); D+=T*a*t; T*=1.-a; if(T<.01) break;
  }
  float al=1.-T; D/=max(al,1e-3); float hz=1.-exp(-max(D-2.,0.)*.055); hz=mix(hz,1.,smoothstep(18.,34.,D)); // 遠い雲ほど空にとける
  oC=vec4(S*(1.-hz),A*(1.-hz),al*(1.-al)*4.*(1.-hz),al*(1.-hz));
}`;
function bakeClouds(r, K, seed) {
  const rt = new THREE.WebGLRenderTarget(CW, CH, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const q = rng(seed * 13 + 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = mat({ uniforms: { uSeed: V([q(), q(), q()]), uCover: { value: K.cover } }, vs: 'out vec3 vD; void main(){ vD=position; gl_Position=vec4(position.xy,0.,1.); }', fs: BAKE, depthTest: false, depthWrite: false });
  const s = new THREE.Scene(), o = new THREE.Mesh(g, m), cam = new THREE.Camera(); o.frustumCulled = false; s.add(o);
  const old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; rt.scissorTest = true;
  // 1回の描画が長くならないよう、縦の帯に分けて焼く
  const n = 8; rt.texture.generateMipmaps = false;
  for (let i = 0; i < n; i++) { if (i === n - 1) rt.texture.generateMipmaps = true; rt.scissor.set((i * CW) / n, 0, CW / n, CH); r.setRenderTarget(rt); r.render(s, cam); }
  r.setRenderTarget(old); r.autoClear = ac; g.dispose(); m.dispose(); return rt;
}

// ---- 遠い山。外の層から内へ順に並べた1つの網目
const LAYERS = {
  valley: [
    { r: [84, 92, 98, 104, 112], e: [0, 0.42, 0.78, 1, 0.55], n: 380, amp: 23, f: 0.034, base: 5, notch: 0.42, type: 0, tree: 0 },
    { r: [56, 61, 66, 70, 74, 80], e: [0, 0.3, 0.62, 0.86, 1, 0.5], n: 420, amp: 12.5, f: 0.05, base: 2.2, notch: 0.62, type: 1, tree: 0.8 },
    { r: [25, 37, 41, 45, 49, 54], e: [-0.6, -0.2, 0.3, 0.72, 1, 0.6], n: 380, amp: 4.4, f: 0.06, base: 0.4, notch: 0.75, type: 2, tree: 1.25 },
  ],
  waterside: [
    { r: [84, 92, 98, 104, 112], e: [0, 0.42, 0.78, 1, 0.55], n: 380, amp: 24, f: 0.03, base: 6, notch: 0.35, type: 3, tree: 0 },
    { r: [56, 61, 66, 70, 74, 80], e: [0, 0.3, 0.62, 0.86, 1, 0.5], n: 420, amp: 14, f: 0.042, base: 2.5, notch: 0.55, type: 3, tree: 0.85 },
    { r: [25, 37, 41, 45, 49, 54], e: [-0.6, -0.2, 0.3, 0.72, 1, 0.6], n: 380, amp: 5.2, f: 0.055, base: 0.5, notch: 0.7, type: 4, tree: 1.35 },
  ],
};
const ridge = (x, z, s, oct) => { let a = 0.56, v = 0, w = 1; for (let o = 0; o < oct; o++) { let n = 1 - Math.abs(vnoise(x, 0.5, z, s + o * 7)); n = n * n * w; w = clamp(n * 1.6, 0, 1); v += a * n; a *= 0.48; x = x * 2.07 + 3.1; z = z * 2.07 - 1.7; } return 0.86 * (v / 0.86) ** 1.45; };
const MW = 1024, MH = 56;
function buildMountains(kind, seed) {
  const P = [], N = [], T = [], I = []; const L = LAYERS[kind], info = [];
  // 尾根と谷のこまかい向き（rg）と、くぼみの暗さ（b）を、層ごとに横長の絵へ焼く
  const D = new Uint8Array(MW * MH * L.length * 4), by = (v) => clamp(Math.round(v * 255), 0, 255);
  const bake = (li, q, h) => {
    const H = new Float32Array(MW * MH), r0 = q.r[0], dr = (q.r[q.r.length - 1] * 1.04 - r0) / (MH - 1), at = (i, j) => H[clamp(j, 0, MH - 1) * MW + ((i + MW) % MW)];
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const a = ((i + 0.5) / MW) * Math.PI * 2, r = r0 + dr * j; const x = Math.sin(a) * r, z = -Math.cos(a) * r, wv = 2.2 * vnoise(x * 0.12, 4.4, z * 0.12, 91), e = smooth(0, 0.35, j / MH);
      const g1 = Math.abs(vnoise(Math.sin(a) * r * 0.42 + wv, r * 0.05, Math.cos(a) * r * 0.42 + wv, 92)), g2 = Math.abs(vnoise(x * 1.05 - wv, r * 0.09, z * 1.05 + wv, 93)); // 水がけずったすじ
      H[j * MW + i] = h(x, z, 4) + e * q.amp * (q.type === 2 || q.type === 4 ? 0.02 : 0.085) * (Math.sqrt(g1) * 1.1 + Math.sqrt(g2) * 0.5); }
    for (let j = 0, o = li * MW * MH * 4; j < MH; j++) for (let i = 0; i < MW; i++, o += 4) {
      const a = ((i + 0.5) / MW) * Math.PI * 2, r = r0 + dr * j, gt = (at(i + 1, j) - at(i - 1, j)) / ((r * Math.PI * 4) / MW), gr = (at(i, j + 1) - at(i, j - 1)) / (dr * 2), S = Math.sin(a), C = -Math.cos(a), gx = gr * S - gt * C, gz = gr * C + gt * S, l = Math.hypot(gx, 1, gz);
      const m = (at(i + 4, j) + at(i - 4, j) + at(i, j + 5) + at(i, j - 5) + at(i + 9, j) + at(i - 9, j)) / 6; D[o] = by((-gx / l) * 0.5 + 0.5); D[o + 1] = by((-gz / l) * 0.5 + 0.5); D[o + 2] = by(0.5 + (at(i, j) - m) * 0.42 * (12 / q.amp)); D[o + 3] = 255;
    }
  };
  L.forEach((q, li) => {
    const s = seed * 31 + li * 101, NOTCH = 0.12 + li * 0.07;
    const env = (r) => { const R = q.r, E = q.e; if (r <= R[0]) return E[0]; for (let i = 1; i < R.length; i++) if (r <= R[i]) return mix(E[i - 1], E[i], (r - R[i - 1]) / (R[i] - R[i - 1])); return E[E.length - 1]; };
    const h = (x, z, oct = 4) => {
      const r = Math.hypot(x, z), a = Math.atan2(x, -z); const wx = 3.2 * vnoise(x * 0.05, 1.3, z * 0.05, s + 50), wz = 3.2 * vnoise(x * 0.05, 7.3, z * 0.05, s + 51);
      let d = Math.abs(a - NOTCH); d = Math.min(d, 6.2832 - d); const k = 1 - q.notch * Math.exp(-(d * d) / 0.075);
      const big = 0.72 + 0.5 * vnoise(Math.cos(a) * 2.1 + 4, li * 3.3, Math.sin(a) * 2.1, s + 9);
      const e = env(r); return -2.2 + e * (q.base + q.amp * k * big * ridge((x + wx) * q.f, (z + wz) * q.f, s, oct)) + (e < 0 ? 0 : 0.5 * vnoise(x * 0.3, 2, z * 0.3, s + 3) * e);
    };
    const nor = (x, z) => { const e = 0.55, a = h(x + e, z) - h(x - e, z), b = h(x, z + e) - h(x, z - e), l = Math.hypot(a, 2 * e, b); return [-a / l, (2 * e) / l, -b / l]; };
    bake(li, q, h); const rows = q.r.length, n = q.n, base = P.length / 3; let top = -9; const crest = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i <= n; i++) {
      const a = (i % n) / n * Math.PI * 2, wob = 1 + 0.035 * vnoise(Math.cos(a) * 6, j * 0.7, Math.sin(a) * 6, s + 77) * (j ? 1 : 0), r = q.r[j] * wob, x = Math.sin(a) * r, z = -Math.cos(a) * r, y = h(x, z);
      P.push(x, y, z); N.push(...nor(x, z)); T.push(-1 - i / n, clamp((r - q.r[0]) / (q.r[rows - 1] * 1.04 - q.r[0]), 0.01, 0.99), q.type, li); top = Math.max(top, y);
      (crest[j] ||= []).push([x, y, z]);
    }
    const strip = (o, n2) => { for (let i = 0; i < n2; i++) I.push(o + i, o + i + 1, o + n2 + 1 + i, o + i + 1, o + n2 + 2 + i, o + n2 + 1 + i); };
    // 木立ちの帯：斜面の段ごとに、奥から手前へ
    const treeRow = (j, H, dy) => {
      const o = P.length / 3, st = 2, m = n / st; let u = 0, prev = null;
      for (let up = 0; up < 2; up++) { u = 0; prev = null; for (let i = 0; i <= m; i++) { const c = crest[j][i * st]; if (prev) u += Math.hypot(c[0] - prev[0], c[2] - prev[2]); prev = c; const y = c[1] - 0.25 + dy; P.push(c[0], y + up * H * 1.35, c[2]); const l = Math.hypot(c[0], c[2]); N.push(-c[0] / l * 0.8, 0.6, -c[2] / l * 0.8); T.push(up * 1.35, u / H, q.type, j + li * 7); } }
      strip(o, m);
    };
    for (let j = rows - 2; j >= 0; j--) {
      const o = base + j * (n + 1); for (let i = 0; i < n; i++) I.push(o + i, o + i + 1, o + n + 1 + i, o + i + 1, o + n + 2 + i, o + n + 1 + i);
      if (q.tree && (j === rows - 2 || (li === 2 && j >= 2))) treeRow(j, q.tree, 0);
    }
    info.push({ r: q.r, top });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(T), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
  const tex = new THREE.DataTexture(D, MW, MH * L.length, THREE.RGBAFormat); tex.wrapS = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  return { g, info, tex, n: L.length };
}
const MFS = `
in vec3 vW,vN; in vec4 vT; uniform float uHaze,uNL; uniform vec3 uFar; uniform sampler2D tRel;
float hs(float n){ return fract(sin(n*12.9898+4.1)*43758.5453); }
float tree(vec2 p,float s){ float a=0.; for(int k=0;k<2;k++){ float f=float(k)*.5, c=floor(p.x*1.9+f), r=hs(c+s*17.+f*91.), H=(.42+.66*r)*(.8+.35*sin(c*.21+s*5.)); float x=abs(p.x*1.9+f-c-.5-(hs(c+s+f*7.)-.5)*.5)/1.9, y=p.y/H; float w=(.2+.09*hs(c+3.*s))*H*pow(max(1.-y,0.),.85)*(.74+.34*fract(-y*(4.5+3.*r))); float e=max(fwidth(p.x),.012); a=max(a,smoothstep(e,-e,x-w)*sat(w/e)*step(y,1.)*step(.2,hs(c*1.7+s+f*31.))); } return a; }
void main(){
  vec3 v=vW-cameraPosition; float d=length(v); v/=d; bool tr=vT.x>-.5; float al=1.;
  vec4 a=nz(vW*vec3(.045,.06,.045)+.3), b=nz(vW*vec3(.19,.23,.19)); vec3 gN=normalize(vN); float ty=vT.z, cv=.5; if(!tr){ vec4 q=texture(tRel,vec2(-1.-vT.x,(vT.w+mix(.5/56.,1.-.5/56.,vT.y))/uNL)); vec2 n=q.xy*2.-1.; gN=vec3(n.x,sqrt(max(1.-dot(n,n),.02)),n.y); cv=q.z; }
  Surf s; s.N=bump(gN,a.xyz*.4+b.xyz*.75,ty>1.5&&ty<2.5?.3:.5); float slope=s.N.y, hgt=vW.y;
  vec3 rock=mix({oklch(.66,.055,62)},{oklch(.76,.05,78)},sat(.5+a.a+.6*b.a+.25*sin(hgt*2.2+a.a*7.))), grass=mix({oklch(.58,.07,125)},{oklch(.68,.07,112)},sat(.5+1.2*b.a)), pine=mix({oklch(.36,.045,150)},{oklch(.46,.055,135)},sat(.5+b.a));
  if(ty>2.5){ rock=mix({oklch(.52,.03,250)},{oklch(.62,.03,230)},sat(.5+a.a+b.a)); grass=mix({oklch(.5,.05,160)},{oklch(.58,.055,145)},sat(.5+b.a)); pine=mix({oklch(.34,.04,190)},{oklch(.42,.045,170)},sat(.5+b.a)); }
  vec4 e=nz(vW*vec3(.7,.5,.7)); float gr=smoothstep(.5,.92,slope+.12*a.a+.12*b.a+.1*e.a-(cv-.5)*.5), fo=smoothstep(-.05,.45,.25*a.a+.3*b.a+.25*e.a+.3-(cv-.5)*1.1-hgt*(ty<.5||ty>2.5&&ty<3.5?.022:.04)); 
  vec4 ce=texture(tCell,vW*vec3(.2,.09,.2)); float crown=1.-ce.r*1.2;
  s.alb=mix(rock,grass,gr*(ty<.5?.5:1.)); s.alb=mix(s.alb,pine*(.55+.9*crown)*(.8+.4*ce.b),fo*.92);
  float shd=1.;
  if(tr){ vec2 q=vec2(vT.y,vT.x); al=tree(q,vT.w); if(al<.02) discard; s.alb=pine*(.7+.5*sat(q.y)); s.N=normalize(gN+b.xyz*.6); shd=.55+.45*sat(q.y); }
  float nl=dot(s.N,uSun); vec3 c=s.alb*(uSunCol*sat(nl*.92+.08)*mix(1.,.6,fo*(1.-crown))*mix(.4,1.3,smoothstep(.2,.8,cv))/PI+ambient(s.N)*(.35+.8*smoothstep(.15,.85,cv))*shd);
  c+=uSunCol*s.alb*(tr?.5:.12)*pow(sat(dot(v,uSun)),4.)*(tr?sat(vT.x):1.)*.3; // 日を背にした木のふちの透け
  float low=exp(-max(hgt+1.,0.)*.2), f=1.-exp(-d*.0042-max(d-50.,0.)*.0105-uHaze*d*.03); f=sat(f+(1.-f)*low*smoothstep(28.,75.,d)*(.62+.6*a.a));
  vec3 hd=normalize(vec3(v.x,max(v.y,0.)*.5+.04,v.z)); float mu=sat(dot(v,uSun)); vec3 hz=mix(uFar*uGain,skyBase(hd),sat(.25+.5*low+.45*mu*mu)); oC=vec4(mix(c,hz,min(f,.96)),al);
}`;

export function createSky(ctx, { kind = 'valley', seed = 1 } = {}) {
  const K = KIND[kind] || KIND.valley, r = ctx.pipe.r, group = new THREE.Group(); group.name = 'sky';
  const rt = bakeClouds(r, K, seed), gain = { value: 1 };
  const col = { uTop: V(look(...K.top)), uMid: V(look(...K.mid)), uLow: V(look(...K.low)), uHor: V(look(...K.hor)), uGlow: V(look(...K.glow)), uGain: gain };
  const u = { ...col, tCloud: { value: rt.texture }, uLit: V(look(...K.lit)), uHalf: V(look(...K.half)), uDim: V(look(...K.dim)), uDrift: { value: 0 }, uBoil: { value: 0 }, uOff: { value: seed * 0.317 % 1 } };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = mat({
    uniforms: u, depthWrite: false, side: THREE.DoubleSide,
    vs: 'out vec3 vD; void main(){ vec4 a=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vD=transpose(mat3(viewMatrix))*(a.xyz/a.w); gl_Position=vec4(position.xy,.99999,1.); }',
    fs: SKY + `in vec3 vD; uniform sampler2D tCloud; uniform vec3 uLit,uHalf,uDim; uniform float uDrift,uOff,uBoil;
    // なめらかな拡大（4回読み）
    vec4 cubic(vec2 uv,float lod){ vec2 S=vec2(${CW}.,${CH}.); if(lod>.5) return textureLod(tCloud,uv,lod); vec2 x=uv*S-.5, f=fract(x); x-=f; vec2 a=f*f, b=a*f, w0=(1.-3.*f+3.*a-b)/6., w1=(4.-6.*a+3.*b)/6., w3=b/6., w2=1.-w0-w1-w3, g0=w0+w1, g1=w2+w3, h0=(x-.5+w1/g0)/S, h1=(x+1.5+w3/g1)/S;
      return (textureLod(tCloud,h0,0.)*g0.x+textureLod(tCloud,vec2(h1.x,h0.y),0.)*g1.x)*g0.y+(textureLod(tCloud,vec2(h0.x,h1.y),0.)*g0.x+textureLod(tCloud,h1,0.)*g1.x)*g1.y; }
    void main(){
      vec3 d=normalize(vD); float px=length(fwidth(d)), mu=dot(d,uSun); vec3 c=skyBase(d);
      // 高い所の、すじ雲
      vec2 q=d.xz/(max(d.y,0.)+.16); q=mat2(.82,-.57,.57,.82)*q; vec4 n1=nz(vec3(q.x*.09+uDrift*.8,q.y*.12,uOff)); vec4 n2=nz(vec3(q.x*.24+n1.a*.16+uDrift*1.3,q.y*.8+n1.r*.2,uOff+.4+n1.g*.06));
      float ci=smoothstep(.02,.7,n1.a*1.1+n2.a*.5)*smoothstep(.12,.45,d.y)*.36*(1.-.6*pow(sat(mu),6.)); c=mix(c,(uLit*1.25+uGlow*.4*pow(sat(mu),12.))*uGain,ci*(.75+.25*n2.a));
      // もくもく雲
      vec4 e=nz(d*vec3(8.,9.5,8.)+uOff+vec3(0.,uBoil,0.)); float v=sqrt(max(d.y+.02,0.)/1.02); vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5+uDrift,v)+e.xy*vec2(.0011,.0024)*smoothstep(.02,.1,d.y);
      vec4 k=cubic(uv,log2(max(px*${(CW / 6.2832).toFixed(1)},1.)));
      float ia=1./max(k.a,.004), li=sat(k.r*ia*1.05+.5*(1.-k.a)*(1.-k.a)), am=sat(k.g*ia); vec3 cl=mix(uDim*(.93+.09*am),uHalf,smoothstep(.0,.36,li)); cl=mix(cl,uLit,smoothstep(.2,.95,li)); cl=mix(cl,uGlow*.92,.75*pow(sat(mu),7.)*(.4+.6*li))*k.a; // 日に近い雲は、あたたかい乳白
      c=c*(1.-k.a)+cl*uGain;
      c+=uSunCol*uGain*(smoothstep(.9994,.99992,mu)*4.+exp(-(1.-mu)*1400.)*.9)*(1.-k.a*.8);
      if(d.y<0.) c*=mix(1.,.8,smoothstep(0.,-.5,d.y));
      oC=vec4(c,1.);
    }`,
  });
  const dome = new THREE.Mesh(g, m); dome.frustumCulled = false; dome.renderOrder = -10; dome.userData.sem = { one: ['sky', 'cloud'] }; group.add(dome);
  const own = [rt, g, m], items = [['sky-dome', 'sky', [0, 0, 0], 120], ['sky-clouds', 'cloud', [0, 60, 0], 110]];
  dome.onBeforeRender = () => { gain.value = EX / (ctx.pipe.mFin.uniforms.ex.value || EX); };
  let info = [];
  if (LAYERS[kind]) {
    const b = buildMountains(kind, seed); info = b.info;
    const mm = mat({ uniforms: { ...col, uFar: V(look(...K.far)), tRel: { value: b.tex }, uNL: { value: b.n }, uHaze: { value: K.haze } }, vs: 'in vec4 aT; out vec3 vW,vN; out vec4 vT; void main(){ vW=position; vN=normal; vT=aT; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: SKY + MFS, side: THREE.DoubleSide, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const mo = new THREE.Mesh(b.g, mm); mo.frustumCulled = false; mo.renderOrder = -9; mo.userData.sem = { one: Array(b.n).fill('mountain') }; group.add(mo); own.push(b.g, b.tex, mm);
  }
  return {
    group,
    update(dt, t) { u.uDrift.value = Math.sin(t / 500) * 0.048; u.uBoil.value = t * 0.0022; }, // 行って戻る、とてもゆっくりした流れ
    dispose() { for (const o of own) o.dispose(); group.clear(); group.removeFromParent(); },
    semantics() {
      const L = items.map(([id, type, p, R]) => ({ id, type, position: p, bounds: [[-R, 0, -R], [R, R, R]], movable: false, interact: 'none', collision: 'none' }));
      info.forEach((q, i) => { const R = q.r[q.r.length - 1]; L.push({ id: 'mountain-' + i, type: 'mountain', position: [0, 0, -q.r[Math.floor(q.r.length / 2)]], bounds: [[-R, -4, -R], [R, q.top, R]], movable: false, interact: 'none', collision: 'none' }); });
      return L;
    },
  };
}
