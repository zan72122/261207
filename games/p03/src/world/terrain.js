import * as THREE from 'three';
import { shader, smooth, clamp, lerp, rng } from '../engine/common.js';
import * as L from './layout.js';
const N = 768, W = L.HALF * 2;
export const LAYERS = ['t0_grass', 't1_litter', 't2_path', 't3_moss', 't4_kawara', 't5_tanbo', 't6_ishidatami', 't7_iwa'];
let shadeTex, shadeData; const px = v => clamp(Math.round((v + L.HALF) / W * N - .5), 0, N - 1);
// 建物・木・物の下を暗くする（接地の影）
export function groundAO(x, z, w, d, a = 0, k = .55, soft = .7) { const R = Math.hypot(w, d) / 2 + soft, c = Math.cos(a), s = Math.sin(a); for (let j = px(z - R); j <= px(z + R); j++) for (let i = px(x - R); i <= px(x + R); i++) { const dx = (i + .5) / N * W - L.HALF - x, dz = (j + .5) / N * W - L.HALF - z, u = Math.abs(dx * c - dz * s) - w / 2, v = Math.abs(dx * s + dz * c) - d / 2, q = Math.hypot(Math.max(u, 0), Math.max(v, 0)), o = 1 - k * (1 - smooth(0, soft, q)); const p = (j * N + i) * 4 + 2; shadeData[p] = Math.min(shadeData[p], o * 255); } if (shadeTex) shadeTex.needsUpdate = true; }
export function openness(x, z, r, v) { for (let j = px(z - r); j <= px(z + r); j++) for (let i = px(x - r); i <= px(x + r); i++) { const q = Math.hypot((i + .5) / N * W - L.HALF - x, (j + .5) / N * W - L.HALF - z); const p = (j * N + i) * 4; shadeData[p] = Math.min(shadeData[p], lerp(v, 1, smooth(r * .35, r, q)) * 255); } }
export function buildTerrain(texA, texN, uniforms) {
  const c0 = new Uint8Array(N * N * 4), c1 = new Uint8Array(N * N * 4); shadeData = new Uint8Array(N * N * 4); const r = rng(3);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / N * W - L.HALF, z = (j + .5) / N * W - L.HALF, k = (j * N + i) * 4, n = L.noise(x * .33, z * .33), n2 = L.noise(x * .1 + 5, z * .1), g = L.grove(x, z), gz = Math.max(g, L.groveAt(x, z) * .85), rd = L.riverD(x, z), rw = L.riverW(x, z), h = L.H(x, z), wy = L.riverY(x, z), sl = L.slope(x, z), pd = L.pathD(x, z) + n * .35, st = L.stoneD(x, z) + n * .10;
    const w = [0, 0, 0, 0, 0, 0, 0, 0]; const put = (l, a) => { if (a <= 0) return; a = Math.min(a, 1); for (let q = 0; q < 8; q++) w[q] *= 1 - a; w[l] += a; };
    w[0] = 1; put(3, smooth(.1, .55, n2 - .05) * .35); put(1, smooth(.18, .55, gz + n * .16)); put(3, gz * smooth(.25, .5, n2 + n * .3) * .8); put(7, smooth(.85, 1.35, sl + n * .2));
    if (Math.abs(x) < 24 && Math.abs(z) < 24) put(2, smooth(.42, .78, (1 - smooth(5, 13, Math.hypot(x * .72, (z + 3) * 1.0))) + n * .22) * .9);
    put(2, smooth(.45, -.25, pd)); put(6, smooth(.16, -.10, st));
    const wet = rd - rw; put(4, smooth(1.5 + n * .8, .1, wet)); put(7, smooth(-36.5, -39.5, z) * smooth(8, 3, wet) * .9); for (const p of L.PADDY) { const d = Math.max(p.x0 - x, x - p.x1, p.z0 - z, z - p.z1); put(5, smooth(.05, -.15, d)); } const pp = Math.hypot(x - L.POND.x, z - L.POND.z); put(4, smooth(L.POND.r + .35, L.POND.r - .1, pp + n * .2)); put(4, smooth(.75, .4, L.ditchD(x, z) + n * .2) * .9);
    for (let q = 0; q < 4; q++) { c0[k + q] = w[q] * 255; c1[k + q] = w[q + 4] * 255; }
    shadeData[k] = 255 * (1 - .74 * smooth(.05, .8, gz)); shadeData[k + 1] = 255 * Math.max(smooth(.5, .02, h - wy) * smooth(2.5, .5, wet), smooth(L.POND.r + .4, L.POND.r - .3, pp)); shadeData[k + 2] = 255; shadeData[k + 3] = clamp(128 + n2 * 127, 0, 255);
  }
  const T = (d, mip = true) => { const t = new THREE.DataTexture(d, N, N); t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = mip; t.needsUpdate = true; return t; };
  shadeTex = T(shadeData, false); uniforms.uShade.value = shadeTex;
  const M = 130, V = M * 2 + 1, f = i => Math.sign(i) * (.44 * Math.abs(i) + (L.HALF - .44 * M) / M ** 3 * Math.abs(i) ** 3), pos = new Float32Array(V * V * 3), nor = new Int8Array(V * V * 4), idx = new Uint32Array(M * M * 24); let q = 0;
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const x = f(i - M), z = f(j - M), k = j * V + i, a = L.normalAt(x, z); pos[k * 3] = x; pos[k * 3 + 1] = L.H(x, z); pos[k * 3 + 2] = z; for (let c = 0; c < 3; c++) nor[k * 4 + c] = a[c] * 127; if (i < V - 1 && j < V - 1) { idx[q++] = k; idx[q++] = k + V; idx[q++] = k + 1; idx[q++] = k + 1; idx[q++] = k + V; idx[q++] = k + V + 1; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
  const mat = shader({
    vs: `varying vec3 wp; varying vec3 vn; void main(){ wp=position; vn=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    fs: `varying vec3 wp; varying vec3 vn; uniform sampler2DArray tA,tN; uniform sampler2D c0,c1; uniform float uWet;
    const float SZ[8]=float[8](1.8,1.75,2.2,1.6,2.0,1.9,2.6,3.0); const float RG[8]=float[8](.92,.88,.93,.95,.62,.78,.78,.85);
    vec3 nrmSum; vec3 albSum; float wSum; float rSum; float topH;
    void lay(int i, float w, vec2 p, vec2 dx, vec2 dy, float mac){ if(w<.02) return; float s=1./SZ[i]; vec3 uv=vec3(p*s,float(i));
      vec3 a=textureGrad(tA,uv,dx*s,dy*s).rgb; vec3 n=textureGrad(tN,uv,dx*s,dy*s).rgb;
      if(i<4||i==7){ vec2 r=mat2(.8,-.6,.6,.8)*p*s*.37+.31; vec3 u2=vec3(r,float(i)); vec2 ddx=mat2(.8,-.6,.6,.8)*dx*s*.37, ddy=mat2(.8,-.6,.6,.8)*dy*s*.37; vec3 a2=textureGrad(tA,u2,ddx,ddy).rgb; a=mix(a, a2, .18+.5*smoothstep(.35,.7,mac)); }
      float h=n.b*.5+w*1.0; float k=exp((h-1.)*13.)*step(.02,w)+1e-5; albSum+=a*k; vec2 nn=(n.rg*2.-1.); nrmSum+=vec3(nn,1.)*k; rSum+=RG[i]*k; wSum+=k; }
    void main(){ vec2 cuv=wp.xz/(uWorld*2.)+.5; vec4 A=texture(c0,cuv), B=texture(c1,cuv); vec2 p=wp.xz, dx=dFdx(p), dy=dFdy(p); vec4 nz=texture(uNoise,p*.027), nf=texture(uNoise,p*.19);
      albSum=vec3(0.); nrmSum=vec3(0.); wSum=0.; rSum=0.; float mac=nz.g;
      lay(0,A.r,p,dx,dy,mac); lay(1,A.g,p,dx,dy,mac); lay(2,A.b,p,dx,dy,mac); lay(3,A.a,p,dx,dy,mac); lay(4,B.r,p,dx,dy,mac); lay(5,B.g,p,dx,dy,mac); lay(6,B.b,p,dx,dy,mac); lay(7,B.a,p,dx,dy,mac);
      vec3 a=albSum/wSum; vec3 tn=nrmSum/wSum; float rough=rSum/wSum; vec3 n0=normalize(vn); vec3 n=normalize(vec3(n0.x+tn.x*1.15, n0.y, n0.z-tn.y*1.15));
      vec4 sh=shadeAt(wp); a*= .72+.42*nz.r; a=mix(a,a*vec3(1.12,.98,.80),(nz.b-.35)*A.r*.9); a=mix(a,a*vec3(.92,.86,.95),A.r*.55); a*=.92+.16*nf.a;
      float wet=sat(sh.g*(.75+.5*nf.r))+uWet*B.g; wet=min(wet,1.); a*=mix(1.,.52,wet); rough=mix(rough,.28,wet); 
      vec3 V=normalize(uEye-wp); float cav=clamp(.62+.5*(1.-abs(tn.x)-abs(tn.y)),.55,1.);
      gl_FragColor=vec4(finish(fogged(light(Surf(a,n,rough,cav,0.,.35+wet*.9),wp,V,true),wp)),1.); }`,
    uniforms: { tA: { value: texA }, tN: { value: texN }, c0: { value: T(c0) }, c1: { value: T(c1) } },
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.name = 'terrain'; mesh.userData.tris = q / 3; return mesh;
}
