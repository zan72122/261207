// 雲と空：わた雲。起動時に「もこもこの高さ」を1枚の絵（512×384）へ計算しておき、遠くの板に光を当てて見せる。
// 縁は絵の不透明度で空へ溶ける。板は全部で1回の描画、三角形は1枚2つ。奥行き（α）は空のまま残すので虹・水面の処理に影響しない
import * as THREE from 'three';
import { U, skyTone } from '../gfx.js';

const TW = 512, TH = 384, CELLS = [[0, 0, 512, 256], [0, 256, 256, 128], [256, 256, 256, 128]];   // 大きい雲1、横長の小さい雲2
let sd = 41; const R = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
const LAT = Float32Array.from({ length: 4096 }, () => R());
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (p, q) => LAT[((q & 63) << 6) + (p & 63)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
const fb = (x, y) => (vn(x, y) * .5 + vn(x * 2.03 + 7, y * 2.03) * .27 + vn(x * 4.1, y * 4.1 + 3) * .15 + vn(x * 8.3 + 5, y * 8.3) * .08) - .5;

/** 丸い房を並べる：大きい房のまわりに中くらいの房、上の輪郭に小さい房。粘土の世界に合わせ、数は少なく丸く */
function puffs(big, floor) {
  const P = big.map(([x, y, r]) => [x, y, 0, r]);
  big.forEach(([x, y, r], b) => { for (let i = 0; i < 4; i++) { const a = (.06 + .29 * i + R(-.06, .06)) * Math.PI, k = r * R(.42, .60); P.push([x + Math.cos(a) * r * .74, Math.max(floor + k * .8, y + Math.sin(a) * r * .74), R(.10, .60) * r, k]); } for (let i = 0; i < 3; i++) { const a = (.12 + .3 * i + R(0, .16)) * Math.PI, k = r * R(.24, .34); P.push([x + Math.cos(a) * r * .95, Math.max(floor + k, y + Math.sin(a) * r * .95), R(.05, .35) * r, k]); } });
  return P;
}
export function bake() {
  const px = new Uint8Array(TW * TH * 4), box = (S, w, h, r) => { const T = new Float32Array(w * h), O = new Float32Array(w * h), n = 2 * r + 1, cl = (v, m) => v < 0 ? 0 : v > m ? m : v; for (let j = 0; j < h; j++) { let a = 0; for (let i = -r; i <= r; i++) a += S[j * w + cl(i, w - 1)]; for (let i = 0; i < w; i++) { T[j * w + i] = a / n; a += S[j * w + cl(i + r + 1, w - 1)] - S[j * w + cl(i - r, w - 1)]; } } for (let i = 0; i < w; i++) { let a = 0; for (let j = -r; j <= r; j++) a += T[cl(j, h - 1) * w + i]; for (let j = 0; j < h; j++) { O[j * w + i] = a / n; a += T[cl(j + r + 1, h - 1) * w + i] - T[cl(j - r, h - 1) * w + i]; } } return O; };
  const SHAPE = [
    [[-1.06, -.34, .21], [-.70, -.12, .35], [-.14, .10, .47], [.44, .00, .37], [.86, -.24, .29], [1.14, -.38, .17], [.10, -.26, .30]],
    [[-1.00, -.36, .18], [-.62, -.20, .30], [-.10, -.04, .38], [.42, -.20, .31], [.80, -.34, .21]],
    [[-1.02, -.36, .18], [-.64, -.24, .28], [-.18, -.28, .25], [.26, -.06, .39], [.72, -.28, .27]],
  ];
  CELLS.forEach(([cx, cy, w, h], c) => {
    const fl = -.54, big = SHAPE[c], Q = Float64Array.from(puffs(big, fl).flat()), N = Q.length, H = new Float32Array(w * h), D = new Float32Array(w * h), S = 3.0 / w, K = 17;   // 1枚の横幅＝3.0
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let x = (i + .5 - w / 2) * S, y = (j + .5 - h / 2) * S; if (y < fl - .12 || y > .72) continue; x += (vn(x * 4 + 20, y * 4 + 11 + c * 9) - .5) * .09; y += (vn(x * 4 + 40, y * 4 + 31 + c * 5) - .5) * .08;
      let e = 1, m = -9; for (let p = 0; p < N; p += 4) { const r = Q[p + 3], dx = x - Q[p], dy = y - Q[p + 1], R1 = r + .14; if (dx > R1 || dx < -R1 || dy > R1 || dy < -R1) continue; const q = dx * dx + dy * dy, z = Q[p + 2], f = r - Math.sqrt(q); if (f > m) m = f; if (f > 0) e += Math.exp(K * (z + Math.sqrt(r * r - q))) - 1; }
      const n = fb(x * 6 + 3, y * 6 + c * 3), k = j * w + i; let a = Math.min(1, Math.max(0, (m + .02 + n * .07) / .13)), b = Math.min(1, Math.max(0, (y - fl + .04 + n * .12) / .26));
      H[k] = Math.log(e) / K + n * .035; D[k] = a * a * (3 - 2 * a) * b * b * (3 - 2 * b);
    }
    const q = w >> 7, h1 = box(box(H, w, h, q), w, h, q), wide = box(box(H, w, h, w >> 5), w, h, w >> 5), al = box(D, w, h, w >> 8);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const g = (a, b) => h1[Math.min(h - 1, Math.max(0, j + b)) * w + Math.min(w - 1, Math.max(0, i + a))], k = j * w + i, nx = (g(-1, 0) - g(1, 0)) / (2 * S), ny = (g(0, -1) - g(0, 1)) / (2 * S), L = 1 / Math.hypot(nx, ny, 1);
      const o = ((cy + j) * TW + cx + i) * 4, ed = Math.min(1, Math.min(i, w - 1 - i, j, h - 1 - j) / 6); px[o] = 127.5 + nx * L * 127; px[o + 1] = 127.5 + ny * L * 127;
      px[o + 2] = 255 * Math.min(1, Math.max(0, .66 + (h1[k] - wide[k]) * 4.6)); px[o + 3] = 255 * al[k] * ed;   // B＝くぼみの陰り
    }
  });
  return px;
}

// [絵, x, y, z, 横幅, 縦の倍率, 左右反転, かすみ]  奥から順に
const LIST = [[1, -30, 14, -200, 46, .9, 0, .55], [2, 48, 15, -198, 54, .9, 1, .5], [2, -112, 20, -185, 62, 1, 0, .35], [1, 108, 25, -180, 60, 1, 1, .3], [0, -76, 31, -168, 62, 1, 0, .1], [0, 44, 34, -160, 56, 1, 1, .05]];
const W = 175, off = { value: 0 };
export function build(G) {
  const n = LIST.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4), r = new Float32Array(n * 4);
  LIST.forEach(([c, x, y, z, w, hk, fl, hz], i) => { const [cx, cy, cw, ch] = CELLS[c]; a.set([x, y, z, w], i * 4); b.set([w * ch / cw * hk, fl ? -1 : 1, hz, i * 3.7], i * 4); r.set([(fl ? cx + cw : cx) / TW, cy / TH, (fl ? -cw : cw) / TW, ch / TH], i * 4); });
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 4)); g.setAttribute('r', new THREE.InstancedBufferAttribute(r, 4));
  const tex = new THREE.DataTexture(bake(), TW, TH); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, ...skyTone(0), uC: { value: tex }, uOff: off }, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,   // 色だけ重ね、α（奥行き）は空の値を残す
    vertexShader: /* glsl */`attribute vec4 a,b,r; uniform float uOff; varying vec2 vU,vQ; varying vec3 vB; void main(){ float x=mod(a.x+uOff+${W}.,${W * 2}.)-${W}.; vec4 q=viewMatrix*vec4(x,a.y,a.z,1.); q.xy+=position.xy*vec2(a.w,b.x); gl_Position=projectionMatrix*q; vU=r.xy+(position.xy+.5)*r.zw; vQ=(position.xy+.5)*vec2(a.w,b.x)*.035+b.w; vB=vec3(b.y,b.z,b.w); }`,
    fragmentShader: /* glsl */`varying vec2 vU,vQ; varying vec3 vB; uniform sampler2D uC,uTile; uniform vec3 uT,uM,uH,uSunCol,uSunDir; uniform float uTime;
    void main(){ float w=texture2D(uTile,vQ*.30+vec2(uTime*.0022,uTime*.0009),2.).b-.5; vec4 t=texture2D(uC,vU+vec2(w,-w)*.008); float al=smoothstep(.02,.90,t.a+w*.16*(1.-t.a)); if(al<.004) discard;
      vec3 N=vec3((t.xy*2.-1.)*vec2(vB.x,1.),0.); N.z=sqrt(max(0.,1.-dot(N.xy,N.xy))); vec3 S=normalize(uSunDir+vec3(0.,.12,.15)); float l=smoothstep(-.45,.95,dot(N,S)); l*=mix(.62,1.,t.z);
      float k=max(uSunCol.r,max(uSunCol.g,uSunCol.b)); vec3 lit=mix(uSunCol/k,vec3(1.),.45)*1.70, sh=mix(mix(uM,uT,.45)*1.12,vec3(1.,.96,.98),.26); sh=mix(sh,uH,.35*smoothstep(.1,-.8,N.y));
      vec3 c=mix(sh,lit,l); c+=lit*.16*(1.-al)*(.4+.6*l);   // 薄い縁は光が透けて明るい
      c=mix(c,mix(uH,uM,.35),vB.y); gl_FragColor=vec4(c*al,al); }`,
  });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 101; G.W.A.add(q);
}
export function tick(dt, G) { off.value = (off.value + dt * .12) % (W * 2); skyTone(G.mood); }
export function touch(d, G) { return false; }
