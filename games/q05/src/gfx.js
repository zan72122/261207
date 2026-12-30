// 描画：①不透明物を HDR+深度(α)で描く → ②水・水滴・ガラスを重ねる → ③にじみ → ④色調
import * as THREE from 'three';
import { NX, NZ, DX, X0, Z0 } from './sim.js';
import { oklch } from './util.js';

const col = (L, C, H, k = 1) => new THREE.Color().setRGB(...oklch(L, C, H).map(v => v * k), THREE.LinearSRGBColorSpace);
THREE.ShaderChunk.opaque_fragment = 'gl_FragColor = vec4( outgoingLight, 1.0 / gl_FragCoord.w );';   // α に視点からの奥行きを入れる

// 朝・昼・夕・夜明けの色（OKLCH）
export const MOODS = [
  { top: col(.62, .115, 245), mid: col(.80, .075, 222), hor: col(.93, .045, 85), sun: col(.95, .075, 78, 3.2), amb: .62, shallow: col(.86, .105, 185), mids: col(.66, .115, 205), deep: col(.43, .105, 240), dir: [-.42, .62, .42], exp: 1.02, haze: col(.90, .045, 200) },
  { top: col(.58, .13, 248), mid: col(.78, .09, 228), hor: col(.93, .04, 205), sun: col(.97, .045, 88, 3.5), amb: .68, shallow: col(.88, .11, 182), mids: col(.67, .12, 207), deep: col(.42, .115, 244), dir: [-.32, .76, .34], exp: 1.0, haze: col(.90, .04, 215) },
  { top: col(.55, .10, 285), mid: col(.76, .11, 40), hor: col(.89, .125, 78), sun: col(.88, .13, 62, 3.5), amb: .74, shallow: col(.80, .09, 170), mids: col(.58, .095, 215), deep: col(.38, .10, 268), dir: [-.62, .44, .22], exp: 1.06, haze: col(.86, .10, 65) },
];
const V3 = THREE.Vector3, V2 = THREE.Vector2;
export const U = {
  uTime: { value: 0 }, uRes: { value: new V2(1, 1) }, uScene: { value: null }, uTile: { value: null }, uWaveN: { value: null }, uA: { value: null }, uB: { value: null }, uRip: { value: null }, uShore: { value: null }, uPhase: { value: new V2() },
  uSkyTop: { value: new THREE.Color() }, uSkyMid: { value: new THREE.Color() }, uSkyHor: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: new V3(0, 1, 0) }, uAmb: { value: .6 }, uHaze: { value: new THREE.Color() },
  uShal: { value: new THREE.Color() }, uMids: { value: new THREE.Color() }, uDeep: { value: new THREE.Color() }, uSwell: { value: 1 }, uRain: { value: 0 }, uRO: { value: new V2(-10, -14) }, uBk: { value: new THREE.Vector3(0, -99, 0) },
};
export function setMood(f, light) {
  const n = MOODS.length, a = MOODS[Math.floor(f) % n], b = MOODS[(Math.floor(f) + 1) % n], t = f - Math.floor(f), L = (u, k) => u.value.copy(a[k]).lerp(b[k], t);
  L(U.uSkyTop, 'top'); L(U.uSkyMid, 'mid'); L(U.uSkyHor, 'hor'); L(U.uSunCol, 'sun'); L(U.uHaze, 'haze'); L(U.uShal, 'shallow'); L(U.uMids, 'mids'); L(U.uDeep, 'deep');
  U.uSunDir.value.set(...a.dir.map((v, i) => v + (b.dir[i] - v) * t)).normalize(); U.uAmb.value = a.amb + (b.amb - a.amb) * t; light.exp = a.exp + (b.exp - a.exp) * t;
}

// ---------------------------------------------------------------- 模様（起動時に計算して敷き詰めテクスチャに）
export function makeTiles() {
  const N = 512, d = new Uint8Array(N * N * 4); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lat = {}; const vn = (x, y, p, id) => { const L = lat[id] || (lat[id] = Float32Array.from({ length: p * p }, R)); const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), g = (a, b) => L[((b % p + p) % p) * p + (a % p + p) % p]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  const fb = (x, y, p, id) => { let a = .5, r = 0; for (let o = 0; o < 4; o++) { r += a * vn(x * (p << o), y * (p << o), p << o, id + o); a *= .5; } return r / .9375; };
  const cells = c => { const P = new Float32Array(c * c * 2); for (let i = 0; i < P.length; i++) P[i] = .08 + .84 * R(); return (x, y) => { x *= c; y *= c; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const k = (((j + q) % c + c) % c) * c + ((i + p) % c + c) % c, dx = i + p + P[k * 2] - x, dy = j + q + P[k * 2 + 1] - y, e = dx * dx + dy * dy; if (e < a) { b = a; a = e; } else if (e < b) b = e; } return [Math.sqrt(a), Math.sqrt(b)]; }; };
  const A = cells(9), B = cells(21), C = cells(46), K = cells(8);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, w1 = fb(x, y, 5, 'a') - .5, w2 = fb(x, y, 5, 'q') - .5, X = x + w1 * .085, Y = y + w2 * .085, k = (j * N + i) * 4;
    const a = A(X, Y), b = B(X + w2 * .02, Y), c = C(X, Y), big = 1 - Math.min(1, (a[1] - a[0]) / .62), mid = 1 - Math.min(1, (b[1] - b[0]) / .60), fine = 1 - Math.min(1, (c[1] - c[0]) / .62), n = fb(x, y, 6, 'n');
    const lace = Math.min(1, Math.max(0, big * .56 + mid * .27 + fine * .13 + (n - .5) * .34 + .02));
    d[k] = lace * 255; d[k + 1] = (fine * .6 + mid * .4) * 255; d[k + 2] = n * 255;
    const q = K(x + w1 * .05, y + w2 * .05); d[k + 3] = Math.pow(1 - Math.min(1, (q[1] - q[0]) * .92), 3.2) * 255;
  }
  const T = new THREE.DataTexture(d, N, N); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.needsUpdate = true;
  const M = 256, H1 = new Float32Array(M * M), H2 = new Float32Array(M * M), W = (n, lo, hi) => Array.from({ length: n }, () => { const a = R() * 6.283, f = lo + R() * (hi - lo); return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), R() * 6.283, 1 / f]; });
  const w1 = W(22, 2, 9), w2 = W(30, 6, 24); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let a = 0, b = 0; for (const [p, q, f, m] of w1) a += m * (1 - Math.abs(Math.sin(Math.PI * (p * i + q * j) / M + f)) * 2); for (const [p, q, f, m] of w2) b += m * Math.sin(6.2832 * (p * i + q * j) / M + f); H1[j * M + i] = a; H2[j * M + i] = b; }
  const e = new Uint8Array(M * M * 4); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const g = (H, a, b) => H[((j + b + M) % M) * M + (i + a + M) % M], k = (j * M + i) * 4, q = v => Math.max(0, Math.min(255, 127.5 + v * 127.5)); e[k] = q((g(H1, 1, 0) - g(H1, -1, 0)) * 5); e[k + 1] = q((g(H1, 0, 1) - g(H1, 0, -1)) * 5); e[k + 2] = q((g(H2, 1, 0) - g(H2, -1, 0)) * 3.2); e[k + 3] = q((g(H2, 0, 1) - g(H2, 0, -1)) * 3.2); }
  const S = new THREE.DataTexture(e, M, M); S.wrapS = S.wrapT = THREE.RepeatWrapping; S.magFilter = THREE.LinearFilter; S.minFilter = THREE.LinearMipmapLinearFilter; S.generateMipmaps = true; S.anisotropy = 4; S.needsUpdate = true;
  U.uTile.value = T; U.uWaveN.value = S;
}
export const GLSL = {};
export function floatTex(arr, w, h) { const t = new THREE.DataTexture(arr, w, h, THREE.RGBAFormat, THREE.FloatType); t.internalFormat = 'RGBA16F'; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }

// ---------------------------------------------------------------- 共通 GLSL
export const SKY = /* glsl */`
uniform vec3 uSkyTop,uSkyMid,uSkyHor,uSunCol,uSunDir,uHaze; uniform float uAmb,uTime;
vec3 skyc(vec3 d){ float y=max(d.y,0.); vec3 c=mix(uSkyHor,uSkyMid,smoothstep(0.,.20,y)); c=mix(c,uSkyTop,smoothstep(.10,.85,y)); float s=max(dot(d,uSunDir),0.); return c+uSunCol*(pow(s,5.)*.035+pow(s,48.)*.10); }`;
const DOM = `const vec2 D0=vec2(${X0.toFixed(1)},${Z0.toFixed(1)}); const vec2 DS=vec2(${(NX * DX).toFixed(3)},${(NZ * DX).toFixed(3)}); const vec2 DE=vec2(${(1 / NX).toFixed(7)},${(1 / NZ).toFixed(7)});`;
const COMMON = /* glsl */`
uniform sampler2D uScene,uTile,uWaveN,uA,uB,uRip,uShore; uniform vec2 uRes,uPhase; uniform vec3 uShal,uMids,uDeep; uniform float uSwell,uRain; uniform vec2 uRO; uniform vec3 uBk;
${DOM}
float domMask(vec2 p){ vec2 q=(p-D0)/DS; vec2 e=smoothstep(vec2(0.),vec2(.045,.07),q)*smoothstep(vec2(0.),vec2(.045,.0001),1.-q); return e.x*e.y; }
float coast(float x){ return .34*sin(x*.52+.8)+.16*sin(x*1.37+2.1); }
float seabed(vec2 p){ float s=p.y+coast(p.x)*smoothstep(7.,1.,abs(p.y-1.5)); return s>0.? s*.07 : -2.3*(1.-exp(s*.036)); }
float swellH(vec2 p){ float t=uTime-p.y/2.75; return uSwell*(.085*sin(1.12*t+.06*p.x)+.040*sin(1.67*t-.16*p.x+1.9)+.024*sin(2.41*t+.21*p.x+3.8)); }`;

/** 水面の色づけ。海・水たまりで共用 */
const SHADE = /* glsl */`
vec3 shadeWater(vec3 W, vec3 N, float T, float foam, float shallowK, vec2 suv, vec2 off, float wd, float haze, float glint, out float vis){
  vec4 b0=texture2D(uScene,suv); vis=smoothstep(-.10,-.03,b0.a-wd);
  vec4 bg=texture2D(uScene,suv+off); if(bg.a<wd-.02) bg=b0;
  vec3 V=normalize(cameraPosition-W); float NV=clamp(dot(N,V),0.,1.);
  vec3 tr=exp(-T*vec3(1.30,.30,.24)); vec3 sc=mix(uShal,uMids,1.-exp(-T*.85)); sc=mix(sc,uDeep,1.-exp(-max(T-1.2,0.)*.26));
  float lit=.42+.58*clamp(uSunDir.y*1.25,0.,1.); vec3 body=bg.rgb*tr*mix(vec3(1.),vec3(.96,1.02,1.01),shallowK)+sc*(1.-exp(-T*vec3(1.15,.95,.85)))*lit*.92;
  body+=mix(uShal,vec3(.35,1.,.86),.35)*glint*lit*.42; body*=1.+clamp(dot(N.xz,uSunDir.xz)*1.15-.0,-.42,.42)*smoothstep(.12,.5,T);
  vec3 R=reflect(-V,N); R.y=abs(R.y)*.96+.04; float F=.02+.98*pow(1.-NV,5.); F=min(F,.72);
  vec3 rs=skyc(R); rs=mix(rs,uSkyMid,.45*smoothstep(.35,.02,R.y)); vec3 c=mix(body,rs,F*mix(.72,1.,shallowK));
  vec3 H=normalize(V+uSunDir); float nh=max(dot(N,H),0.); c+=uSunCol*(pow(nh,520.)*5.5+pow(nh,90.)*.16)*(.35+.65*smoothstep(.02,.2,T));
  return mix(c,uHaze,haze);
}
vec3 foamCol(vec3 N, float m){ float l=clamp(dot(N,uSunDir)*.6+.42,0.,1.); return (uSunCol*.43*l+mix(uSkyMid,uSkyTop,.3)*uAmb*.62)*mix(.80,1.08,m); }`;

Object.assign(GLSL, { SKY, COMMON, SHADE });
// ---------------------------------------------------------------- 海面
export function makeSea() {
  const xs = [], zs = []; for (let i = 0; i <= NX; i++) xs.push(X0 + i * DX); let q = .28; for (let x = X0; x > -190; ) { x -= q; q *= 1.22; xs.unshift(x); } q = .28; for (let x = X0 + NX * DX; x < 190; ) { x += q; q *= 1.22; xs.push(x); }
  for (let j = 0; j <= NZ; j++) zs.push(Z0 + j * DX); q = .28; for (let z = Z0; z > -420; ) { z -= q; q *= 1.16; zs.unshift(z); }
  const nx = xs.length, nz = zs.length, P = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6); let k = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { P[k++] = xs[i]; P[k++] = 0; P[k++] = zs[j]; } k = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; I[k++] = a; I[k++] = a + nx; I[k++] = a + 1; I[k++] = a + 1; I[k++] = a + nx; I[k++] = a + nx + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: /* glsl */`uniform float uTime; varying vec3 vW; varying float vD; ${COMMON}
    void main(){ vec3 p=position; float m=domMask(p.xz); vec2 uv=(p.xz-D0)/DS; vec4 a=texture2D(uA,uv); float e=mix(swellH(p.xz),a.g,m); p.y=e; p.z+=clamp(a.a,-2.,2.)*.10*m*smoothstep(.0,.25,a.r); vW=p; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; vD=gl_Position.w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; varying float vD; ${SKY} ${COMMON} ${SHADE}
    float lace(vec2 p,float r){ float a=texture2D(uTile,p*.105).r, b=texture2D(uTile,p*.23+.37).g; float v=a*.78+b*.22; float th=mix(.80,.335,pow(clamp(r,0.,1.),.8)); return smoothstep(th-.035,th+.085,v); }
    void main(){
      vec2 P=vW.xz; float m=domMask(P); vec2 uv=(P-D0)/DS; vec4 A=texture2D(uA,uv);
      vec4 ax=texture2D(uA,uv+vec2(DE.x,0.)), bx=texture2D(uA,uv-vec2(DE.x,0.)), az=texture2D(uA,uv+vec2(0.,DE.y)), bz=texture2D(uA,uv-vec2(0.,DE.y));
      float dep=max(-seabed(P),0.); float h=mix(dep+swellH(P),A.r,m); float hs=mix(h,(ax.r+bx.r+az.r+bz.r+A.r*2.)/6.,m);
      vec4 tl=texture2D(uTile,P*.31); float jag=(tl.b-.5)*.020+(tl.g-.5)*.008; float cov=smoothstep(.0045,.0135,hs+jag*smoothstep(.10,.02,h)*step(.5,m)); if(cov<.01||length(vW.xz-uBk.xz)<.30+.60*max(0.,vW.y-uBk.y)) discard;
      float e=.25; vec2 gs=vec2(swellH(P+vec2(e,0.))-swellH(P-vec2(e,0.)),swellH(P+vec2(0.,e))-swellH(P-vec2(0.,e)))/(2.*e);
      vec2 g=mix(gs,vec2(ax.g-bx.g,az.g-bz.g)/${(2 * DX).toFixed(2)},m);
      vec2 ru=(P-uRO)/vec2(20.,19.); float rm=step(0.,ru.x)*step(ru.x,1.)*step(0.,ru.y)*step(ru.y,1.)*smoothstep(.008,.06,h); vec2 re=vec2(.005,.00526);
      vec2 gr=vec2(texture2D(uRip,ru+vec2(re.x,0.)).r-texture2D(uRip,ru-vec2(re.x,0.)).r,texture2D(uRip,ru+vec2(0.,re.y)).r-texture2D(uRip,ru-vec2(0.,re.y)).r)*5.; g+=gr/(1.+length(gr)*1.3)*rm*1.25;
      vec4 B=texture2D(uB,uv)*step(.02,m); vec2 q0=P-B.xy,q1=P-B.zw; float w0=1.-abs(2.*uPhase.x-1.), w1=1.-w0; if(m<.02){ w0=1.; w1=0.; }
      float dist=length(cameraPosition-vW); float dk=smoothstep(.0,.35,h); vec2 dr=vec2(.02,.055)*uTime;
      vec4 n0=texture2D(uWaveN,q0*.17+dr), n1=texture2D(uWaveN,q1*.17+dr+.31); vec2 nn=((n0.xy*w0+n1.xy*w1)*2.-1.)*.13+(texture2D(uWaveN,P*.052-dr*.35).xy*2.-1.)*.11; vec2 n2=(texture2D(uWaveN,P*.42+dr.yx*2.1).zw*2.-1.)*.075;
      g+=(nn+n2*smoothstep(26.,7.,dist))*dk*mix(1.,.42,smoothstep(14.,70.,dist));
      g*=1.25; vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 V=normalize(cameraPosition-vW);
      vec2 suv=gl_FragCoord.xy/uRes; vec2 off=vec2(N.x,-N.z)*min(h,.55)*vec2(.85,.75)/max(dist,3.)*1.15;
      float sd=texture2D(uScene,suv).a-vD; float tv=h/max(V.y,.22); float T=h<.16? tv : min(tv,max(sd,.0)*1.05+.02); T=mix(T,max(T,tv),smoothstep(14.,24.,dist));
      // 白泡：密度は数値、かたちは編み目模様のしきい値
      float big=texture2D(uTile,q0*.045+.13).b*w0+texture2D(uTile,q1*.045+.13).b*w1; float edge=smoothstep(.075,.014,h)*smoothstep(-.25,.7,A.a)*m*.70; float rho=min(A.b,.92)*m*(.50+.85*smoothstep(.34,.66,big))+edge; float touch=smoothstep(.30,.02,sd)*smoothstep(.10,.3,h)*step(-.02,sd); rho=max(rho,touch*.50); rho+=smoothstep(.10,.26,vW.y)*.0;
      rho=min(rho,1.08); float f=0.; float fs=0.; if(rho>.03){ q0.y-=vW.y*.95*m; q1.y-=vW.y*.95*m; f=lace(q0,rho)*w0+lace(q1,rho)*w1; vec2 so=uSunDir.xz*.09; fs=(lace(q0+so,rho)*w0+lace(q1+so,rho)*w1)*smoothstep(.35,.03,h); }
      float glint=smoothstep(-.02,.36,vW.y-g.y*.30)*smoothstep(.12,.45,h)*mix(.45,.95,m); float haze=smoothstep(30.,330.,dist)*.86; float vis;
      vec3 c=shadeWater(vW,N,T,f,smoothstep(.12,.0,h),suv,off,vD,haze,glint,vis);
      c*=1.-fs*.26*(1.-f); vec2 fg=vec2(dFdx(f),dFdy(f)); vec3 FN=normalize(N+vec3(-fg.x,0.,fg.y)*1.6); c=mix(c,foamCol(FN,f),clamp(f*(.93-.25*smoothstep(.25,.0,rho)),0.,1.)*(1.-haze));
      gl_FragColor=vec4(c,cov*vis);
    }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; return mesh;
}
/** 岩の水たまりの水面 */
export function makePool(pool, tex) {
  const seg = 40, ring = 10, P = [], I = []; for (let r = 0; r <= ring; r++) for (let s = 0; s <= seg; s++) { const a = s / seg * 6.28318, k = r / ring * 1.0; P.push(Math.cos(a) * pool.rx * k, 0, Math.sin(a) * pool.rz * k); if (r < ring && s < seg) { const q = r * (seg + 1) + s; I.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const u = { ...U, uPR: { value: tex }, uPB: { value: new THREE.Vector4(pool.rip.x0, pool.rip.z0, pool.rip.dx * 39, pool.rx * 2.6 / pool.rx) }, uFoam: { value: 0 }, uFill: { value: 0 }, uLip: { value: new V2(...pool.lip) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`uniform sampler2D uPR; uniform vec4 uPB; varying vec3 vW; varying float vD; varying vec2 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vR=(w.xz-uPB.xy)/uPB.z; w.y+=texture2D(uPR,vR).r*.9; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; vD=gl_Position.w; }`,
    fragmentShader: /* glsl */`varying vec3 vW; varying float vD; varying vec2 vR; uniform sampler2D uPR; uniform float uFoam,uFill; uniform vec2 uLip; ${SKY} ${COMMON} ${SHADE}
    void main(){ float e=1./40.; vec2 g=vec2(texture2D(uPR,vR+vec2(e,0.)).r-texture2D(uPR,vR-vec2(e,0.)).r,texture2D(uPR,vR+vec2(0.,e)).r-texture2D(uPR,vR-vec2(0.,e)).r)*7.; vec2 P=vW.xz;
      g+=(texture2D(uWaveN,P*.30+uTime*vec2(.03,.02)).xy*2.-1.)*.05+(texture2D(uWaveN,P*.8-uTime*.05).zw*2.-1.)*.03; vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 V=normalize(cameraPosition-vW);
      vec2 suv=gl_FragCoord.xy/uRes; float sd=texture2D(uScene,suv).a-vD; if(sd<-.10) discard; float T=clamp(sd*1.1,0.,2.); float dist=length(cameraPosition-vW);
      float flow=smoothstep(1.,1.12,uFill); vec2 L=normalize(uLip-vec2(modelMatrixX(),0.)); float rho=uFoam*.62+smoothstep(.16,.01,sd)*.42; vec2 q=P*1.7+uTime*.05; float v=texture2D(uTile,q*.19).r*.8+texture2D(uTile,q*.41).g*.2; float f=smoothstep(1.02-rho,1.22-rho*.9,v); float vis;
      vec3 c=shadeWater(vW,N,T*1.25,f,.2,suv,vec2(N.x,-N.z)*min(T,.5)/dist,vD,0.,0.,vis); c=mix(c,foamCol(N,f),f*.92); gl_FragColor=vec4(c,smoothstep(-.06,.0,sd)); }`.replace('vec2 L=normalize(uLip-vec2(modelMatrixX(),0.)); ', '') });
  const mesh = new THREE.Mesh(g, m); mesh.position.set(pool.x, pool.level, pool.z); mesh.renderOrder = 2; mesh.frustumCulled = false; mesh.userData.u = u; return mesh;
}
/** 段から段への流れ落ち（帯）。形は放物線、白さは流量で決まる */
export function makeFall(a, b, wid) {
  const n = 18, w = 8, P = [], UV = [], I = []; const A = new V3(...a), B = new V3(...b), d = new V3().subVectors(B, A), side = new V3(-d.z, 0, d.x).normalize();
  for (let i = 0; i <= n; i++) { const t = i / n, x = A.x + d.x * Math.min(1, t * 1.02), z = A.z + d.z * t, y = A.y + d.y * t * t; for (let j = 0; j <= w; j++) { const s = j / w * 2 - 1, k = wid * (1 - .25 * t) * s; P.push(x + side.x * k, y + (1 - s * s) * .055, z + side.z * k); UV.push(s, t); if (i < n && j < w) { const q = i * (w + 1) + j; I.push(q, q + 1, q + w + 1, q + 1, q + w + 2, q + w + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const u = { ...U, uFlow: { value: 0 }, uHead: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; varying vec3 vW,vN; varying float vD; void main(){ vU=uv; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); vD=gl_Position.w; }`,
    fragmentShader: /* glsl */`varying vec2 vU; varying vec3 vW,vN; varying float vD; uniform float uFlow,uHead; ${SKY} ${COMMON} ${SHADE}
    void main(){ if(uFlow<.004||vU.y>uHead) discard; float wd=mix(.45,1.,smoothstep(0.,.5,uFlow)); float s=abs(vU.x)/wd; if(s>1.) discard; float n=texture2D(uTile,vec2(vU.x*.10,vU.y*.42-uTime*.62)).r, n2=texture2D(uTile,vec2(vU.x*.22+.4,vU.y*.7-uTime*.95)).g;
      vec3 N=normalize(vN*sign(vN.y)+vec3((n-.5)*.9,0.,(n2-.5)*.7)); float f=smoothstep(.62-.28*uFlow-.22*vU.y,.92-.2*uFlow,n*.7+n2*.45); vec2 suv=gl_FragCoord.xy/uRes; float vis; vec3 c=shadeWater(vW,N,.10+.16*(1.-s)*uFlow,f,.6,suv,N.xz*.012,vD,0.,.15,vis); c=mix(c,foamCol(N,f)*1.05,f*.9);
      float al=smoothstep(1.,.72,s+(n2-.5)*.35)*smoothstep(.0,.08,vU.y+.06)*smoothstep(uHead,uHead-.12,vU.y); gl_FragColor=vec4(c,al*vis*mix(.72,.96,f)); }` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.userData.u = u; return mesh;
}
/** 水滴（インスタンス板。速度方向に伸びる粒の屈折と照り） */
export function makeDrops(drops, max = drops.max) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const mk = (a, n) => { const b = new THREE.InstancedBufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b; };
  g.setAttribute('ip', mk(drops.p, 3)); g.setAttribute('iv', mk(drops.v, 3)); g.setAttribute('is', mk(drops.s, 1)); const kk = new Float32Array(max); g.setAttribute('ik', mk(kk, 1)); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: /* glsl */`attribute vec3 ip,iv; attribute float is,ik; varying vec2 vP; varying float vD,vK,vS,vH; void main(){ vec4 c=viewMatrix*vec4(ip,1.); vec3 v=(viewMatrix*vec4(iv,0.)).xyz; float sp=length(v.xy); vec2 a=sp>.05? v.xy/sp : vec2(0.,1.); float st=ik>.5?1.:1.+min(sp*mix(.34,.13,smoothstep(.02,.06,is)),2.4); vH=fract(is*917.3); vec2 q=position.xy; vP=q; vK=ik; vS=is; c.xy+=(a*q.y*st+vec2(a.y,-a.x)*q.x/sqrt(st))*is; gl_Position=projectionMatrix*c; vD=gl_Position.w; }`,
    fragmentShader: /* glsl */`varying vec2 vP; varying float vD,vK,vS,vH; ${SKY} ${COMMON}
    void main(){ float an=atan(vP.y,vP.x), wb=1.+(.20*sin(an*2.+vH*40.)+.13*sin(an*3.+vH*90.))*step(vK,.5); float r=dot(vP,vP)*wb*mix(1.12,1.,vK); if(r>1.) discard; vec2 suv=gl_FragCoord.xy/uRes; float sd=texture2D(uScene,suv).a-vD; if(sd<0.) discard;
      if(vK>.5){ float a=exp(-r*3.2)*.22; vec3 mc=uSkyMid*.55+uSunCol*.16; mc=mix(mc,vec3(dot(mc,vec3(.3,.5,.2)))*vec3(.99,1.02,1.08),.45); gl_FragColor=vec4(mc,a*.85*smoothstep(0.,.3,sd)*uAmb*1.6); return; }
      float z=sqrt(1.-r); vec3 n=vec3(vP.x,vP.y,z); vec3 bg=texture2D(uScene,clamp(suv-n.xy*.030,0.,1.)).rgb; vec3 c=bg*vec3(.80,.97,1.)+uShal*.10; float fr=pow(1.-z,2.2), upN=smoothstep(-.75,.55,n.y); c=mix(c,uSkyMid*1.05+.08,fr*.9*upN); c*=1.-.30*smoothstep(.1,.75,n.y)*(1.-fr); c=mix(c,vec3(1.,.99,.96)*(uAmb+.45),smoothstep(-.15,-.85,n.y)*.45*z); c=mix(c,vec3(.80,.90,.95)*(uAmb+.35),smoothstep(.055,.022,vS)*.8); c+=uSunCol*(smoothstep(.90,1.,dot(n,normalize(vec3(.42,.62,.66))))*.95+smoothstep(.78,.98,dot(n,normalize(vec3(-.35,-.62,.60))))*.12); gl_FragColor=vec4(c,smoothstep(1.,.80,r)*mix(mix(.86,.40,smoothstep(.022,.055,vS)),.95,smoothstep(.15,.75,r)*mix(.35,1.,upN)+smoothstep(.90,1.,dot(n,normalize(vec3(.42,.62,.66)))))); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6;
  mesh.userData.sync = () => { const n = g.instanceCount = drops.n; mesh.visible = n > 0; for (let i = 0; i < n; i++) kk[i] = drops.k[i]; for (const a of ['ip', 'iv', 'is', 'ik']) { const at = g.attributes[a]; at.clearUpdateRanges(); at.addUpdateRange(0, n * at.itemSize); at.needsUpdate = true; } };
  return mesh;
}

// ---------------------------------------------------------------- 立体物の質感
/** 頂点色＋焼き込みAO＋縁の回り込み光。opts.sand で砂浜になる */
export function toyMat({ rough = .5, sand = false, wet = 0, rock = false, whale = false, rim = .22, env = 1, side } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !sand, roughness: rough, envMapIntensity: env }); if (side) m.side = side;
  m.userData.u = { uGlow: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; varying vec3 vRest; uniform sampler2D uTile,uShore,uA,uWaveN; uniform vec3 uSunDir,uSunCol,uSkyMid,uSkyTop,uSkyHor; uniform float uTime,uAmb,uGlow; ${DOM} float gAO; float gWet; float gDep; float gBump;`);
    if (!sand) {
      f = f.replace('#include <color_fragment>', `diffuseColor.rgb*=clamp(vColor.rgb,0.,1.5); gAO=clamp(vColor.a,0.,1.); gWet=0.; ${whale ? `{ vec3 r=vRest; float a=atan(r.x,r.z-.6), u=a/1.30, au=abs(u); float ym=-.10-.17*(1.-u*u)+.10*pow(au,6.); float eb=-.30+.20*smoothstep(.2,2.2,r.z)-.20*smoothstep(-.2,-1.6,r.z); float ed=mix(eb,ym,smoothstep(.92,.55,au)*step(.6,r.z)); float fin=step(1.10,abs(r.x))*step(r.z,.98)*step(r.y,-.34); float aa=fwidth(r.y)*1.2+.004; float t=smoothstep(ed+aa,ed-aa,r.y)*(1.-fin)*(1.-smoothstep(-1.5,-2.1,r.z)); float gv=smoothstep(.62,.96,cos(atan(r.x,-(r.y-.1))*19.))*smoothstep(-1.4,-.7,r.z)*smoothstep(ed-.05,ed-.14,r.y); vec3 cr=mix(vec3(.93,.84,.68),vec3(.62,.58,.60),gv*.6); diffuseColor.rgb=mix(diffuseColor.rgb,cr,t); float ln=smoothstep(.030*(1.-.35*pow(au,4.))+aa*.6,.030*(1.-.35*pow(au,4.))-aa*.6,abs(r.y-ym))*step(au,1.)*step(.6,r.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.055,.14),ln); }` : ''} ${wet ? `gWet=smoothstep(${wet.toFixed(2)},-.05,vWp.y+(texture2D(uTile,vWp.xz*.4).b-.5)*.35); diffuseColor.rgb*=mix(1.,.62,gWet);` : ''} ${rock ? `{ vec3 bn=abs(cross(dFdx(vWp),dFdy(vWp))); bn=bn/max(max(bn.x,max(bn.y,bn.z)),1e-12)+1e-3; bn=pow(bn,vec3(3.)); bn/=bn.x+bn.y+bn.z; float ra=texture2D(uTile,vWp.zy*.42).b*bn.x+texture2D(uTile,vWp.xz*.42).b*bn.y+texture2D(uTile,vWp.xy*.42).b*bn.z; float rb=texture2D(uTile,vWp.zy*1.6+.3).b*bn.x+texture2D(uTile,vWp.xz*1.6+.3).b*bn.y+texture2D(uTile,vWp.xy*1.6+.3).b*bn.z; gBump=ra; diffuseColor.rgb*=.74+.52*(ra*.6+rb*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.80,.67),smoothstep(.55,.80,rb)*.22); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.52,.58),smoothstep(.46,.28,ra)*.40); }` : ''}`)
        .replace('#include <normal_fragment_maps>', `${rock ? '{ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); float bx=dFdx(gBump), by=dFdy(gBump); vec3 r1=cross(py,normal), r2=cross(normal,px); float dt_=dot(px,r1); vec3 sg=sign(dt_)*(bx*r1+by*r2); vec3 nb=abs(dt_)*normal-sg*.55; float nl=dot(nb,nb), fl=length(px)*length(py); if(nl>1e-20&&abs(dt_)>fl*.02) normal=nb*inversesqrt(nl); }' : ''}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,gWet);')
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=mix(gAO,1.,.25); reflectedLight.directDiffuse*=mix(gAO,1.,.62);`)
        .replace('#include <opaque_fragment>', `{ vec3 vd=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,vd),0.,1.),3.); vec3 wn=inverseTransformDirection(normal,viewMatrix); outgoingLight+=diffuseColor.rgb*(uSkyMid*fr*${rim.toFixed(2)}*(wn.y*.5+.6)+uSunCol*.045*smoothstep(-.6,.5,dot(wn,uSunDir))*gAO)+uGlow*diffuseColor.rgb; }\n#include <opaque_fragment>`);
    } else {
      f = f.replace('#include <color_fragment>', /* glsl */`
        vec2 P=vWp.xz; vec2 su=(P-vec2(-9.,-2.))/vec2(18.,8.4); float sm=step(0.,su.x)*step(su.x,1.)*step(0.,su.y)*step(su.y,1.); vec4 sh=texture2D(uShore,clamp(su,.004,.996)); sh.gb*=sm;
        vec4 A=texture2D(uA,(P-D0)/DS); gDep=A.r; float g1=texture2D(uTile,P*.9).b, g2=texture2D(uTile,vec2(P.x*.7+P.y*.71,P.y*.7-P.x*.71)*2.7+.2).g, g3=texture2D(uTile,P*.13).b;
        vec2 jw=(vec2(texture2D(uTile,P*.55+.1).b,texture2D(uTile,P*.55+.6).b)-.5)*vec2(.030,.062); float wr=0.; for(int i=0;i<4;i++){ vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.); wr+=texture2D(uShore,clamp(su+jw+o*vec2(.0040,.0085),.004,.996)).r*.25; }   // 濡れ跡の縁：格子の段差を消してにじませる
        gWet=max(wr,smoothstep(.002,.02,A.r)); float out_=step(su.y,0.); gWet=max(gWet,out_*smoothstep(.35,-.05,vWp.y));
        vec3 dry=mix(vec3(.84,.63,.42),vec3(.96,.80,.60),smoothstep(.3,.72,g3*.6+g1*.4)); vec2 Pa=vec2(P.x*.8-P.y*.6,P.x*.6+P.y*.8), Pb=vec2(P.x*.45+P.y*.893,P.y*.45-P.x*.893); float gr=texture2D(uTile,Pa*4.3).g*.45+texture2D(uTile,Pb*2.9+.6).r*.55; dry*=.86+.16*g2+.26*(gr-.4); float sp=texture2D(uTile,P*5.1).r; dry=mix(dry,vec3(.55,.36,.24),smoothstep(.80,.92,sp)*.35); dry=mix(dry,vec3(1.,.93,.84),smoothstep(.22,.12,sp)*.30);
        vec3 wetc=dry*vec3(.60,.52,.48); vec3 bc=mix(dry,wetc,smoothstep(.12,.85,gWet)); bc*=1.-sh.g*.20; bc=mix(bc,vec3(.42,.30,.24),sh.b*.42);
        float cd=smoothstep(.03,.30,A.r)*smoothstep(1.25,.25,A.r)*.42; float c1=texture2D(uTile,P*.21+vec2(uTime*.017,uTime*.024)).a, c2=texture2D(uTile,P*.26-vec2(uTime*.021,-uTime*.013)+.4).a; bc*=1.+cd*(min(c1,c2)*3.4-.10)+cd*c1*c2*1.6; diffuseColor.rgb=bc; gAO=1.-sh.g*.35;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.96,.17,smoothstep(.55,.98,gWet)*step(gDep,.03)+smoothstep(.2,.7,gWet)*.0); roughnessFactor=mix(roughnessFactor,.62,smoothstep(.55,.15,gWet)*smoothstep(.02,.2,gWet));')
        .replace('#include <normal_fragment_maps>', /* glsl */`{ float ex=1./256.,ez=1./120.; float k=smoothstep(.8,.2,gWet); vec2 gg=vec2(texture2D(uShore,su+vec2(ex,0.)).g-texture2D(uShore,su-vec2(ex,0.)).g,texture2D(uShore,su+vec2(0.,ez)).g-texture2D(uShore,su-vec2(0.,ez)).g)*sm*1.7;
          vec2 q=P; q.y+=.35*sin(P.x*.7)+.25*(texture2D(uTile,P*.05).b-.5)*4.; float rp=cos(q.y*17.+sin(P.x*1.9)*.7+(g1-.5)*3.); float up=smoothstep(2.4,4.2,P.y+(g3-.5)*2.); gg.y+=rp*.085*up*k; gg+=(texture2D(uWaveN,P*2.1).zw*2.-1.)*.10*k+(texture2D(uWaveN,P*.35).xy*2.-1.)*.07; if(gDep>.05) gg.y+=cos(q.y*9.+sin(P.x*1.3))*.10*smoothstep(.05,.3,gDep);
          vec3 wn=inverseTransformDirection(normal,viewMatrix); wn=normalize(wn+vec3(-gg.x,0.,-gg.y)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gAO; { float gl=texture2D(uTile,vWp.xz*7.3).g; reflectedLight.directSpecular+=directionalLights[0].color*smoothstep(.93,.99,gl)*smoothstep(.4,.0,gWet)*.18; }');
    }
    f = f.replace('#include <opaque_fragment>', `outgoingLight=all(lessThan(abs(outgoingLight),vec3(1e3)))?clamp(outgoingLight,0.,40.):diffuseColor.rgb*.5;\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `toy${sand}${wet}${rim}${rock}${whale}`; return m;
}
// 見える空だけの色（高さの sin で 0→.13→.34 の範囲が画面に入る）。海の反射・ガラス・環境光は SKY のまま変えない
const TONES = [   // [時刻, 上, 中, 地平]。青→桃の途中が灰色に濁らないよう、間の時刻にも色を置く
  [0, [.66, .125, 247], [.81, .085, 228], [.945, .035, 205]],
  [1, [.65, .125, 250], [.81, .085, 235], [.955, .038, 80]],
  [1.6, [.68, .105, 272], [.825, .070, 338], [.955, .070, 60]],
  [2, [.69, .100, 322], [.830, .096, 34], [.945, .104, 72]],
  [2.5, [.68, .100, 285], [.83, .072, 5], [.950, .055, 75]],
  [3, [.66, .125, 247], [.81, .085, 228], [.945, .035, 205]],
].map(([t, ...c]) => [t, ...c.map((v, i) => col(...v, i === 2 ? 1.14 : 1.03))]);
const skyU = { uT: { value: TONES[0][1].clone() }, uM: { value: TONES[0][2].clone() }, uH: { value: TONES[0][3].clone() } };
export function skyTone(f) { f = (f % 3 + 3) % 3; let i = 0; while (i < TONES.length - 2 && f > TONES[i + 1][0]) i++; const a = TONES[i], b = TONES[i + 1], t = (f - a[0]) / (b[0] - a[0]); skyU.uT.value.copy(a[1]).lerp(b[1], t); skyU.uM.value.copy(a[2]).lerp(b[2], t); skyU.uH.value.copy(a[3]).lerp(b[3], t); return skyU; }
export function makeSky() {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...skyU }, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*400.,1.); gl_Position.z=gl_Position.w*.99999; }',
    fragmentShader: `varying vec3 vP; uniform vec3 uT,uM,uH,uSunCol,uSunDir; void main(){ vec3 d=normalize(vP); float y=max(d.y,0.); vec3 c=mix(uH,uM,smoothstep(-.02,.15,y)); c=mix(c,uT,smoothstep(.06,.36,y)); float s=max(dot(d,uSunDir),0.); float g=max(0.,dot(normalize(d.xz+1e-4),normalize(uSunDir.xz))*.5+.5); c+=uSunCol*(g*g*exp(-y*9.)*.030+pow(s,48.)*.10+smoothstep(.9992,.9996,s)*3.); c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.004; gl_FragColor=vec4(c,1e3); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m); mesh.frustumCulled = false; mesh.renderOrder = 100; return mesh;
}

// ---------------------------------------------------------------- パイプライン
export class Pipeline {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false }); r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.A = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4, depthBuffer: true, resolveDepthBuffer: false }); this.B = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }); this.blur = [0, 1, 2, 3].map(() => [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false })));
    { const gl = r.getContext(), okFB = t => { r.setRenderTarget(t); const k = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; r.setRenderTarget(null); return k; }; if (!okFB(this.A)) { this.A.dispose(); this.A = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true }); } }   // 浮動小数点のMSAAが使えない端末ではMSAAなしに落とす
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.qc = new THREE.Camera(); const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const mk = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 vU;' + f, depthTest: false, depthWrite: false });
    this.mCopy = mk('uniform sampler2D t; void main(){ vec3 c=texture2D(t,vU).rgb; gl_FragColor=vec4(all(lessThan(abs(c),vec3(1e3)))?clamp(c,0.,60.):vec3(.5),1.); }', { t: { value: null } });
    this.mMix = mk('uniform sampler2D a,b; uniform float k; void main(){ gl_FragColor=mix(texture2D(a,vU),texture2D(b,vU),k); }', { a: { value: null }, b: { value: null }, k: { value: 0 } });
    this.mDown = mk('uniform sampler2D t; uniform vec2 p; uniform float th; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2) c+=min(texture2D(t,vU+p*vec2(i,j)).rgb,vec3(9.)); c*.25; c/=4.; float l=max(c.r,max(c.g,c.b)); c*=th>0.? smoothstep(th,th+1.2,l) : 1.; gl_FragColor=vec4(c,1.); }', { t: { value: null }, p: { value: new V2() }, th: { value: 0 } });
    this.mBlur = mk('uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,vU).rgb*.227; c+=(texture2D(t,vU+p*1.385).rgb+texture2D(t,vU-p*1.385).rgb)*.316; c+=(texture2D(t,vU+p*3.231).rgb+texture2D(t,vU-p*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, p: { value: new V2() } });
    this.mOut = mk(/* glsl */`uniform sampler2D t,b0,b1,b2,b3; uniform float ex,fade; uniform vec3 fadeC;
      vec3 aces(vec3 v){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777), b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v=a*v; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return clamp(b*v,0.,1.); }
      void main(){ vec3 c=texture2D(t,vU).rgb; c+=(texture2D(b0,vU).rgb*.30+texture2D(b1,vU).rgb*.28+texture2D(b2,vU).rgb*.24+texture2D(b3,vU).rgb*.22)*.55; vec2 q=vU-.5; c*=1.-dot(q,q)*.34; c=aces(c*ex*1.42); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.16); c=mix(c,fadeC,fade); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`,
      { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, ex: { value: 1 }, fade: { value: 0 }, fadeC: { value: new THREE.Color('#fff4e2') } });
  }
  /** 画質の段階を切り替える口（src/quality.js の LEVELS）。既定は最高＝この口を呼ばないのと同じ */
  tune({ msaa = 4, shadow = 2048, blur = 0 } = {}, light) {
    if (this.A.samples && this.A.samples !== msaa) { this.A.samples = msaa; this.A.dispose(); }
    this.cut = blur; const s = light && light.shadow; if (s && s.mapSize.x !== shadow) { s.mapSize.set(shadow, shadow); if (s.map) { s.map.dispose(); s.map = null; } }
  }
  /** MSAA をまとめた後の A には深さの面がいらない（奥行きは α にある）ので、three が作った分を捨てる */
  slim() { const p = this.r.properties.get(this.A), gl = this.r.getContext(); if (!p.__webglMultisampledFramebuffer || !p.__webglDepthbuffer) return; const s = this.r.state; s.bindFramebuffer(gl.FRAMEBUFFER, p.__webglFramebuffer); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null); s.bindFramebuffer(gl.FRAMEBUFFER, p.__webglMultisampledFramebuffer); gl.deleteRenderbuffer(p.__webglDepthbuffer); delete p.__webglDepthbuffer; }
  /** 見えない物を送らない。skin＝骨で動く物（外接球を1.6倍に広げて判定）、inst＝置き場所の束（毎コマ囲む球を作り直す）、still＝動かない水面 */
  cull(skin, inst, still) {
    for (const m of skin) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.boundingSphere = m.geometry.boundingSphere.clone(); m.boundingSphere.radius *= 1.6; m.frustumCulled = true; }
    for (const m of still) { m.geometry.computeBoundingSphere(); m.geometry.boundingSphere.radius *= 1.4; m.frustumCulled = true; }
    for (const m of inst) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.boundingSphere = new THREE.Sphere(); m.frustumCulled = true; } this.inst = inst;
  }
  wrap(m) {
    const a = m.instanceMatrix.array, g = m.geometry.boundingSphere, S = m.boundingSphere, ext = g.center.length() + g.radius; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, k = 0; if (!m.count) { S.center.set(0, 0, 0); S.radius = -1e9; return; }
    for (let i = 0; i < m.count; i++) { const o = i * 16, x = a[o + 12], y = a[o + 13], z = a[o + 14]; k = Math.max(k, a[o] * a[o] + a[o + 1] * a[o + 1] + a[o + 2] * a[o + 2], a[o + 4] * a[o + 4] + a[o + 5] * a[o + 5] + a[o + 6] * a[o + 6], a[o + 8] * a[o + 8] + a[o + 9] * a[o + 9] + a[o + 10] * a[o + 10]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    S.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); S.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + ext * Math.sqrt(k);
  }
  size(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; const r = this.r; r.setPixelRatio(dpr); r.setSize(w, h, false); const W = Math.floor(w * dpr), H = Math.floor(h * dpr); this.A.setSize(W, H); this.B.setSize(W, H); this.blur.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, W >> (i + 2)), Math.max(2, H >> (i + 2))))); U.uRes.value.set(W, H); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.qs, this.qc); }
  render(sA, sB, cam, exp) {
    const r = this.r; if (this.inst) this.inst.forEach(this.wrap); r.setRenderTarget(this.A); this.slim(); r.clear(true, true, false); r.render(sA, cam); this.mCopy.uniforms.t.value = this.A.texture; this.pass(this.mCopy, this.B);
    if (sB) { U.uScene.value = this.A.texture; r.setRenderTarget(this.B); r.render(sB, cam); }
    let src = this.B, W = U.uRes.value.x, H = U.uRes.value.y; const d = this.mDown.uniforms, g = this.mBlur.uniforms;
    this.blur.forEach(([a, b], i) => { d.t.value = src.texture; d.p.value.set(1 / W, 1 / H); d.th.value = i ? 0 : 1.05; this.pass(this.mDown, a); W = a.width; H = a.height; if (this.cut && !i) { src = a; return; } g.t.value = a.texture; g.p.value.set(1 / W, 0); this.pass(this.mBlur, b); g.t.value = b.texture; g.p.value.set(0, 1 / H); this.pass(this.mBlur, a); src = a; });
    const o = this.mOut.uniforms; o.t.value = this.B.texture; this.blur.forEach((p, i) => o['b' + i].value = p[0].texture); o.ex.value = exp; this.pass(this.mOut, null);
  }
}
/** 環境光（空＋太陽＋砂の照り返し）から PMREM を作る */
export function makeEnv(renderer) {
  const s = new THREE.Scene(); const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 vP; ${SKY} void main(){ vec3 d=normalize(vP); vec3 c=skyc(d)*.95; vec3 g=mix(vec3(.62,.47,.33),vec3(.24,.46,.50),smoothstep(.2,-.4,d.z)); c=mix(c,g*(uSunCol*.10+.35),smoothstep(.02,-.12,d.y)); float s=max(dot(d,uSunDir),0.); c+=uSunCol*smoothstep(.985,.996,s)*3.; gl_FragColor=vec4(c,1.); }` });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), m)); const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
