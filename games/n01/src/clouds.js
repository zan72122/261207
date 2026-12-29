// 雲。起動時に雲の体積を計算し、右・左・上・下・手前・奥の6方向から光がどれだけ届くかを板に焼き込む。
// 描く時はその6枚を太陽の向きで混ぜるので、朝から夕日まで光が変わっても立体に見える。
import * as THREE from 'three';
import { clamp, mix, noise3, rng, sat, smooth, TAU } from './util.js';

const NX = 64, NY = 40, NZ = 40, HX = 1.6, HY = 1, HZ = 1, TW = 512, TH = 320, COLS = 2, ROWS = 5;
export const CLOUD = { small: 0, wide: 1, tall: 2, long: 3, heap: 4, puff: 5, whale: 6, rabbit: 7, heart: 8, duck: 9 };

// 形は球の集まり [x, y, z, 半径]
function heap(seed, n, w, h, r0) {
  const r = rng(seed), b = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = Math.cos(t * 1.25), R = r0 * (.62 + .5 * k) * (.85 + r() * .3);
    b.push([t * w, -.52 + R * .55, (r() - .5) * .3, R]);
    if (k > .55) b.push([t * w * .72 + (r() - .5) * .2, -.52 + R * .9 + h * k * (.5 + r() * .5), (r() - .5) * .34, R * (.62 + r() * .3)]);
    if (k > .8) b.push([t * w * .5 + (r() - .5) * .24, -.4 + R + h * k * (.95 + r() * .4), (r() - .5) * .2, R * (.42 + r() * .24)]);
  }
  return b;
}
const SHAPES = [
  heap(11, 5, .72, .26, .36), heap(23, 8, 1.14, .3, .36), heap(37, 6, .74, .5, .38), heap(41, 9, 1.22, .1, .27), heap(59, 7, .98, .42, .4),
  [[0, -.05, 0, .5], [.3, -.2, .1, .34], [-.32, -.18, .05, .36], [.1, .2, 0, .32]],
  // くじら
  [[-.35, -.05, 0, .5], [-.7, -.1, 0, .42], [.05, -.1, 0, .44], [.42, -.12, 0, .32], [.72, -.02, 0, .22], [.95, .14, 0, .17], [1.12, .34, 0, .16], [1.3, .44, 0, .13], [.98, .42, 0, .14], [.84, .52, 0, .11], [-.52, .58, 0, .09], [-.6, .74, 0, .11], [-.4, .76, 0, .1], [-.1, -.5, .2, .18]],
  // うさぎ
  [[0, -.3, 0, .42], [-.36, -.48, 0, .28], [.38, -.46, 0, .3], [.0, .1, .05, .32], [-.16, .44, 0, .13], [-.19, .62, 0, .13], [-.2, .78, 0, .11], [.16, .44, 0, .13], [.21, .62, 0, .13], [.25, .78, 0, .11], [.72, -.42, 0, .16]],
  // ハート
  [[-.32, .28, 0, .36], [.32, .28, 0, .36], [0, .05, 0, .4], [-.2, -.08, 0, .34], [.2, -.08, 0, .34], [0, -.32, 0, .28], [0, -.56, 0, .17], [-.5, .12, 0, .22], [.5, .12, 0, .22]],
  // あひる
  [[-.42, .36, 0, .3], [-.76, .28, 0, .14], [-.88, .27, 0, .1], [-.34, .02, 0, .22], [-.2, -.28, 0, .38], [.16, -.34, 0, .42], [.52, -.24, 0, .32], [.8, -.04, 0, .19], [.95, .12, 0, .12]],
];

function volume(blobs) {
  const N = NX * NY * NZ, sdf = new Float32Array(N), den = new Float32Array(N), at = (i, j, k) => (k * NY + j) * NX + i, dx = 2 * HX / NX;
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = (i + .5) / NX * 2 * HX - HX, y = (j + .5) / NY * 2 * HY - HY, z = (k + .5) / NZ * 2 * HZ - HZ;
    let d = 9;
    for (const b of blobs) { const e = Math.hypot(x - b[0], y - b[1], (z - b[2]) * 1.05) - b[3], h = Math.max(.12 - Math.abs(d - e), 0); d = Math.min(d, e) - h * h * 2.1; }
    d = Math.max(d, (-.66 - y) * .8) + noise3(x * 5, y * 5, z * 5) * .055 + noise3(x * 10 + 5, y * 10, z * 10) * .03;
    sdf[at(i, j, k)] = d; den[at(i, j, k)] = sat(-d / .1);
  }
  // 6方向の光の通りやすさ。1層ずつ進めながら少しぼかし、雲の中で散らばる光をまねる。
  const lit = (axis, sign) => {
    const T = new Float32Array(N), dim = [NX, NY, NZ], st = [1, NX, NX * NY], n = dim[axis], [u, v] = [0, 1, 2].filter(a => a !== axis);
    for (let s = 0; s < n; s++) {
      const q = sign > 0 ? n - 1 - s : s;
      for (let b = 0; b < dim[v]; b++) for (let a = 0; a < dim[u]; a++) {
        const p = q * st[axis] + a * st[u] + b * st[v]; let t = 1;
        if (s) {
          const o = p + sign * st[axis], l = a ? o - st[u] : o, r = a < dim[u] - 1 ? o + st[u] : o, d = b ? o - st[v] : o, e = b < dim[v] - 1 ? o + st[v] : o;
          t = (T[o] * 2 + T[l] + T[r] + T[d] + T[e]) / 6;
        }
        T[p] = t * Math.exp(-den[p] * dx * 5.2);
      }
    }
    return T;
  };
  const L = [lit(0, 1), lit(0, -1), lit(1, 1), lit(1, -1), lit(2, 1), lit(2, -1)], A = new Uint8Array(N * 4), B = new Uint8Array(N * 4), q = v => clamp(v * 255, 0, 255);
  for (let i = 0; i < N; i++) { A[i * 4] = q(L[0][i]); A[i * 4 + 1] = q(L[1][i]); A[i * 4 + 2] = q(L[2][i]); A[i * 4 + 3] = q(sdf[i] * 1.2 + .5); B[i * 4] = q(L[3][i]); B[i * 4 + 1] = q(L[4][i]); B[i * 4 + 2] = q(L[5][i]); }
  return [A, B];
}

// もこもこの細部。球状のくぼみ（ワーリーノイズ）を繰り返しタイルにする。
function detail() {
  const S = 40, out = new Uint8Array(S * S * S * 4), cells = [5, 10].map((n, q) => { const r = rng(7 + q), p = []; for (let i = 0; i < n * n * n * 3; i++) p.push(r()); return { n, p }; });
  for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) cells.forEach(({ n, p }, q) => {
    const x = (i + .5) / S * n, y = (j + .5) / S * n, z = (k + .5) / S * n, X = x | 0, Y = y | 0, Z = z | 0; let m = 9;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const o = ((((Z + c + n) % n) * n + (Y + b + n) % n) * n + (X + a + n) % n) * 3, u = X + a + p[o] - x, v = Y + b + p[o + 1] - y, w = Z + c + p[o + 2] - z; m = Math.min(m, u * u + v * v + w * w);
    }
    out[((k * S + j) * S + i) * 4 + q] = clamp((1 - Math.sqrt(m)) * 255, 0, 255);
  });
  return tex3(out, S, S, S, THREE.RepeatWrapping);
}
function tex3(d, w, h, z, wrap) {
  const t = new THREE.Data3DTexture(d, w, h, z); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1;
  if (wrap) t.wrapS = t.wrapT = t.wrapR = wrap; t.needsUpdate = true; return t;
}

export class CloudAtlas {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const o = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false };
    this.rt = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(TW * COLS, TH * ROWS, o); t.texture.anisotropy = 2; return t; });
    this.det = detail();
    this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { A: { value: null }, B: { value: null }, D: { value: this.det }, uW: { value: 0 }, uS: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp sampler3D; varying vec2 u; uniform sampler3D A,B,D; uniform float uW,uS;
void main(){ float al=0.; vec3 c=vec3(0.); const int N=60;
 for(int i=0;i<N;i++){ vec3 p=vec3(u,1.-(float(i)+.5)/float(N)); vec4 a=texture(A,p); float d=(a.a-.5)/1.2;
  if(d>.14) continue;
  vec3 q=p*vec3(3.2,2.,2.)+uS*vec3(.37,.61,.13); vec2 w=texture(D,q*.62).rg*vec2(.62,.38); vec2 w2=texture(D,q*1.9+.3).rg; float n=w.x+w.y, m=w2.x*.6+w2.y*.4;
  d-=(n-.47)*.22+(m-.5)*.055;
  float s=smoothstep(.012,-.05,d)*.34; if(s<.003) continue;
  vec3 b=texture(B,p).rgb; vec3 l=uW<.5?a.rgb:b; l*=mix(.74,1.12,smoothstep(.24,.76,n))*mix(.95,1.04,m);
  c+=l*s*(1.-al); al+=s*(1.-al); if(al>.99) break; }
 float e=smoothstep(0.,.05,u.x)*smoothstep(1.,.95,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.95,u.y);
 gl_FragColor=vec4(c,al)*e; }` });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); quad.frustumCulled = false; this.scene.add(quad); this.n = SHAPES.length;
  }
  bake(i) {
    const [a, b] = volume(SHAPES[i]), A = tex3(a, NX, NY, NZ), B = tex3(b, NX, NY, NZ), r = this.r, u = this.mat.uniforms, x = i % COLS * TW, y = (i / COLS | 0) * TH;
    u.A.value = A; u.B.value = B; u.uS.value = i;
    this.rt.forEach((t, w) => { t.viewport.set(x, y, TW, TH); t.scissor.set(x, y, TW, TH); t.scissorTest = true; u.uW.value = w; r.setRenderTarget(t); const ac = r.autoClear; r.autoClear = false; r.render(this.scene, this.cam); r.autoClear = ac; t.scissorTest = false; t.viewport.set(0, 0, TW * COLS, TH * ROWS); });
    r.setRenderTarget(null); A.dispose(); B.dispose();
  }
}

// 雲の群れ。1つの描画でまとめて描く。奥から順に並べておく（カメラはいつも奥を向く）。
export class CloudLayer {
  constructor(atlas, shared, max, order) {
    this.max = max; this.n = 0; const g = this.geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.setIndex(q.index); g.setAttribute('position', q.attributes.position);
    this.P = new Float32Array(max * 4); this.S = new Float32Array(max * 4); this.aP = new THREE.InstancedBufferAttribute(this.P, 4); this.aS = new THREE.InstancedBufferAttribute(this.S, 4);
    this.aP.setUsage(THREE.DynamicDrawUsage); this.aS.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', this.aP); g.setAttribute('aS', this.aS); g.instanceCount = 0;
    this.u = { ...shared, tA: { value: atlas.rt[0].texture }, tB: { value: atlas.rt[1].texture }, uAll: { value: 1 }, uNear: { value: new THREE.Vector2(3, 11) } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute vec4 aP,aS; varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform vec3 uSunDir; uniform vec2 uNear;
void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float f=sign(aS.z); mv.xy+=position.xy*aS.xy; gl_Position=projectionMatrix*mv;
 float k=floor(abs(aS.z)-.5+.001); vec2 t=vec2(position.x*f,position.y)*.5+.5; vU=(vec2(mod(k,${COLS}.),floor(k/${COLS}.))+clamp(t,.004,.996))/vec2(${COLS}.,${ROWS}.);
 vD=-mv.z; vA=aP.w*smoothstep(uNear.x,uNear.y,vD); vF=aS.w; vec3 l=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); vL=vec3(l.x*f,l.yz); vR=normalize(mv.xyz); }`,
      fragmentShader: `varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform sampler2D tA,tB; uniform vec3 uSunCol,uCloudHi,uCloudLo,uFog,uGlow,uSunDir; uniform float uHaze,uAll;
void main(){ vec4 a=texture2D(tA,vU); if(a.a*vA*uAll<.004) discard; vec4 b=texture2D(tB,vU); vec3 A=a.rgb/a.a,B=b.rgb/max(b.a,.001);
 vec3 L=normalize(vL),w=L*L; A=A*(.55+.45*A); B=B*(.55+.45*B); float li=w.x*(L.x>0.?A.r:A.g)+w.y*(L.y>0.?A.b:B.r)+w.z*(L.z>0.?B.g:B.b);
 float to=max(dot(vR,normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.); float back=B.b*max(-L.z,0.);
 vec3 c=uSunCol*(li*.98+.07)+mix(uCloudLo,uCloudHi,clamp(A.b*.62+B.g*.3,0.,1.));
 c+=uSunCol*back*(pow(to,6.)*.55+pow(to,40.)*1.4)*(1.25-a.a*.55);
 float f=1.-exp(-vD*uHaze*vF); c=mix(c,uFog+uGlow*pow(to,7.)*.5,f);
 float al=vA*uAll; gl_FragColor=vec4(c*a.a,a.a)*al; }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.items = [];
  }
  // x,y,z 位置 / w 横幅の半分 / kind 形 / flip 左右反転 / haze かすみ方
  add(o) { const c = { a: 1, flip: 1, haze: 1, sx: 1, sy: 1, ...o }; this.items.push(c); return c; }
  sort() { this.items.sort((a, b) => a.z - b.z); return this; }
  flush() {
    let n = 0; const { P, S } = this;
    for (const c of this.items) { if (c.a <= .003 || n >= this.max) continue; const o = n++ * 4; P[o] = c.x; P[o + 1] = c.y; P[o + 2] = c.z; P[o + 3] = c.a; S[o] = c.w * c.sx; S[o + 1] = c.w * c.sy * HY / HX; S[o + 2] = c.flip * (c.kind + 1); S[o + 3] = c.haze; }
    this.geo.instanceCount = n; this.aP.needsUpdate = this.aS.needsUpdate = true; this.mesh.visible = n > 0 && this.u.uAll.value > .003;
  }
}
