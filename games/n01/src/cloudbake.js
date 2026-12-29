// 雲。起動時に雲の体積を計算し、右・左・上・下・手前・奥の6方向から光がどれだけ届くかを板に焼き込む。
// 描く時はその6枚を太陽の向きで混ぜるので、朝から夕日まで光が変わっても立体に見える。
import * as THREE from 'three';
import { clamp, mix, noise3, rng, sat, smooth, TAU } from './util.js';

export const HX = 1.6, HY = 1, HZ = 1, COLS = 4, ROWS = 4;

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
export const SHAPES = [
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
  // ぞう
  [[.34, -.02, 0, .46], [.62, -.04, 0, .4], [-.36, .24, 0, .38], [-.12, .3, .3, .27], [-.05, .12, .34, .24], [-.74, .12, 0, .17], [-.9, -.06, 0, .145], [-1.0, -.24, 0, .13], [-1.12, -.38, 0, .12], [-1.27, -.36, 0, .11], [-1.36, -.22, 0, .1], [.08, -.46, 0, .2], [.76, -.46, 0, .2], [1.03, .1, 0, .08], [1.13, -.04, 0, .07]],
  // くびながりゅう
  [[.2, -.12, 0, .42], [.5, -.16, 0, .36], [-.2, .06, 0, .26], [-.42, .28, 0, .19], [-.56, .48, 0, .16], [-.66, .66, 0, .15], [-.82, .72, 0, .17], [-.98, .68, 0, .11], [.86, -.22, 0, .24], [1.1, -.3, 0, .17], [1.3, -.34, 0, .12], [1.45, -.32, 0, .08], [-.02, -.5, 0, .17], [.52, -.5, 0, .17]],
  // さかな
  [[-.34, 0, 0, .46], [.04, 0, 0, .42], [.36, 0, 0, .29], [.58, 0, 0, .18], [.8, .2, 0, .2], [.97, .37, 0, .16], [.8, -.2, 0, .2], [.97, -.37, 0, .16], [0, .48, 0, .17], [.18, .52, 0, .12], [-.76, -.02, 0, .19]],
  // ほし
  [[0, 0, 0, .42], ...[0, 1, 2, 3, 4].flatMap(k => { const a = TAU * (.25 + k / 5), c = Math.cos(a), q = Math.sin(a); return [[c * .44, q * .44, 0, .25], [c * .66, q * .66, 0, .16], [c * .83, q * .83, 0, .1]]; })],
  // くま
  [[0, .3, .05, .42], [-.36, .66, 0, .17], [.36, .66, 0, .17], [0, .2, .42, .2], [0, -.4, 0, .44], [-.46, -.22, .1, .17], [.46, -.22, .1, .17], [-.36, -.72, .15, .2], [.36, -.72, .15, .2]],
  // ちょうちょ
  [[0, 0, 0, .15], [0, .2, 0, .13], [0, -.2, 0, .13], [0, .42, 0, .11], ...[-1, 1].flatMap(q => [[q * .45, .3, 0, .38], [q * .74, .44, 0, .26], [q * .4, -.26, 0, .3], [q * .58, -.36, 0, .2], [q * .13, .64, 0, .06], [q * .22, .78, 0, .07]])],
];

function volume(blobs, [NX, NY, NZ]) {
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
function detail(S) {
  const out = new Uint8Array(S * S * S * 4), cells = [5, 10, 20].map((n, q) => { const r = rng(7 + q), p = []; for (let i = 0; i < n * n * n * 3; i++) p.push(r()); return { n, p }; });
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

// q = 細かさ：{ vol:[体積の升目], tile:[1つの絵の幅,高さ], steps, det }
export const LOW = { vol: [64, 40, 40], tile: [512, 320], steps: 60, det: 40, hq: 0 }, HIGH = { vol: [144, 90, 90], tile: [640, 400], steps: 190, det: 80, hq: 1 };
export class CloudBaker {
  constructor(renderer, q = LOW) {
    this.r = renderer; this.q = q; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const [TW, TH] = q.tile;
    const o = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false };
    this.rt = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(TW * COLS, TH * ROWS, o); t.texture.anisotropy = 2; return t; });
    this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { A: { value: null }, B: { value: null }, D: { value: detail(q.det) }, uW: { value: 0 }, uS: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp sampler3D; varying vec2 u; uniform sampler3D A,B,D; uniform float uW,uS; float gn,gm;
float shape(vec3 p){ float d=(texture(A,p).a-.5)/1.2; gn=.5; gm=.5; if(d>.16) return d; vec3 q=p*vec3(3.2,2.,2.)+uS*vec3(.37,.61,.13); vec3 w=texture(D,q*.62).rgb; vec3 w2=texture(D,q*1.9+.3).rgb; gn=w.r*.62+w.g*.38; gm=w2.r*.6+w2.g*.4; return d-(gn-.47)*.22-(gm-.5)*.055${q.hq ? '-(w2.b-.5)*.022' : ''}; }
float dens(vec3 p){ return smoothstep(.012,-.05,shape(p)); }
${q.hq ? 'float shade(vec3 p, vec3 e){ return exp(-(dens(p+e*.035)*.6+dens(p+e*.085)*.5+dens(p+e*.16)*.3)); }' : ''}
void main(){ float al=0.; vec3 c=vec3(0.); const int N=${q.steps}; float K=1.-pow(.66,60./float(N));
 for(int i=0;i<N;i++){ vec3 p=vec3(u,1.-(float(i)+.5)/float(N)); float d=shape(p); if(d>.012) continue; float n=gn,m=gm;
  float s=smoothstep(.012,-.05,d)*K; if(s<.001) continue; vec3 l=uW<.5?texture(A,p).rgb:texture(B,p).rgb;
  ${q.hq ? `vec3 h=vec3(.3125,.5,.5); vec3 k=uW<.5?vec3(shade(p,vec3(h.x,0.,0.)),shade(p,vec3(-h.x,0.,0.)),shade(p,vec3(0.,h.y,0.))):vec3(shade(p,vec3(0.,-h.y,0.)),shade(p,vec3(0.,0.,h.z)),shade(p,vec3(0.,0.,-h.z)));
  l*=mix(vec3(.42),vec3(1.34),k)*mix(.86,1.06,smoothstep(.24,.76,n));` : 'l*=mix(.74,1.12,smoothstep(.24,.76,n))*mix(.95,1.04,m);'}
  c+=min(l,1.)*s*(1.-al); al+=s*(1.-al); if(al>.992) break; }
 float e=smoothstep(0.,.03,u.x)*smoothstep(1.,.97,u.x)*smoothstep(0.,.03,u.y)*smoothstep(1.,.97,u.y);
 gl_FragColor=vec4(c,al)*e; }` });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); quad.frustumCulled = false; this.scene.add(quad);
  }
  bake(i) {
    const [a, b] = volume(SHAPES[i], this.q.vol), A = tex3(a, ...this.q.vol), B = tex3(b, ...this.q.vol), r = this.r, u = this.mat.uniforms, [TW, TH] = this.q.tile, x = i % COLS * TW, y = (i / COLS | 0) * TH;
    u.A.value = A; u.B.value = B; u.uS.value = i;
    this.rt.forEach((t, w) => { t.viewport.set(x, y, TW, TH); t.scissor.set(x, y, TW, TH); t.scissorTest = true; u.uW.value = w; r.setRenderTarget(t); const ac = r.autoClear; r.autoClear = false; r.render(this.scene, this.cam); r.autoClear = ac; t.scissorTest = false; t.viewport.set(0, 0, TW * COLS, TH * ROWS); });
    r.setRenderTarget(null); A.dispose(); B.dispose();
  }
}
