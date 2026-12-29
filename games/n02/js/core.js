"use strict";
/* ============================================================
   よるの すいぞくかん  (n02)
   夜の水族館の、まるい通路。水槽にさわると、ねむっていた魚が1匹ずつ光り、
   その光が暗い通路へひろがっていく。
   画面内に文字は一切出さない。音はすべて WebAudio 合成。
   ============================================================ */
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sat = x => clamp(x, 0, 1);
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, l, dt) => b + (a - b) * Math.exp(-l * dt);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let srnd = mulberry(20261231);              // 景色づくり用（毎回おなじ水族館になる）
const srange = (a, b) => a + (b - a) * srnd();
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = c => new THREE.Color(c);

/* ---- 建物の寸法 ----  床 y=0、客は +z 側から奥（-z）を見る */
const WALLH = 6.55;                          // 壁の上端
const PANELS = [];                           // 平らな壁5枚（水槽の窓つき）
const TANKS = [];                            // 水槽7つ：左から 0..6（虹の順）
{ /* 正面の壁から左右へ折れていく */
  const c = { cx: 0, cz: -3, w: 4.4, nx: 0, nz: 1, xx: 1, xz: 0 };
  const side = (x0, z0, deg, w, s) => { const a = deg * PI / 180, dx = Math.cos(a), dz = Math.sin(a); return { cx: s * (x0 + dx * w / 2), cz: z0 + dz * w / 2, w, xx: dx, xz: s * dz, nx: -s * dz, nz: dx, ex: x0 + dx * w, ez: z0 + dz * w }; };
  const mr = side(2.2, -3, 35, 3.35, 1), ml = side(2.2, -3, 35, 3.35, -1), nr = side(mr.ex, mr.ez, 50, 4.6, 1), nl = side(mr.ex, mr.ez, 50, 4.6, -1);
  PANELS.push(nl, ml, c, mr, nr);
  /* off: 窓の中心（壁の中心からのずれ、客から見て右が +） */
  const win = (p, off, hw, y0, ys, rise) => ({ kind: 0, panel: p, x: p.cx + p.xx * off, z: p.cz + p.xz * off, off, hw, y0, ys, rise, y1: ys + rise, nx: p.nx, nz: p.nz, xx: p.xx, xz: p.xz, D: 2.6 });
  const pil = (x, z, r) => { const l = Math.hypot(-x * .35, 13 - z); return { kind: 1, x, z, r, hw: r, y0: .95, y1: 5.55, nx: -x * .35 / l, nz: (13 - z) / l, D: r * 2 }; };
  const so = (q, s, w) => s * (q - w / 2);
  TANKS.push(win(nl, so(1.30, -1, 4.6), 1.02, .82, 4.48, 1.0), win(ml, so(2.14, -1, 3.35), 1.00, .82, 4.72, 1.0), pil(-2.27, -1.75, .56), win(c, 0, 1.62, .82, 4.55, 1.30), pil(2.27, -1.75, .56), win(mr, so(2.14, 1, 3.35), 1.00, .82, 4.72, 1.0), win(nr, so(1.30, 1, 4.6), 1.02, .82, 4.48, 1.0));
  for (const t of TANKS) { if (t.kind) { const l = Math.hypot(t.nx, t.nz); t.nx /= l; t.nz /= l; t.xx = t.nz; t.xz = -t.nx; } t.cy = (t.y0 + t.y1) / 2; t.hh = (t.y1 - t.y0) / 2; const vx = -t.x, vz = 13 - t.z; t.sk = t.kind ? 0 : (vx * t.xx + vz * t.xz) / (vx * t.nx + vz * t.nz); }   // sk: ななめから見る水槽は、奥ほど視線の先へずらす
}
const NT = TANKS.length;
/* 水槽の中の座標（右・上・手前）と世界座標の行き来。手前 d=0 がガラス、奥へ行くほど d が負 */
const toWorld = (t, x, y, d, o) => (d < 0 && (x += d * t.sk), o).set(t.x + t.xx * x + t.nx * d, y, t.z + t.xz * x + t.nz * d);

/* ---- 虹の順の光の色 ---- hi: 光と明るい水 / mid: 水 / lo: 奥の水 / em: 通路を照らす色 */
const HUES = [
  { hi: '#ffb27a', mid: '#e8643a', lo: '#7a2136', em: '#ff8a4a' },   // だいだい
  { hi: '#ffe59a', mid: '#e3a22c', lo: '#7a4418', em: '#ffc648' },   // 金
  { hi: '#b4ffcf', mid: '#28b98a', lo: '#0c5560', em: '#58f0a8' },   // みどり
  { hi: '#a6f4ff', mid: '#1f9fdc', lo: '#103c96', em: '#4cc8ff' },   // 水色
  { hi: '#c3ccff', mid: '#5a68ea', lo: '#26258c', em: '#8494ff' },   // 青むらさき
  { hi: '#eebcff', mid: '#a24fdc', lo: '#481d86', em: '#cc7cff' },   // むらさき
  { hi: '#ffc6de', mid: '#ea5c9c', lo: '#7c1f66', em: '#ff78b4' },   // もも
].map(h => ({ hi: col(h.hi), mid: col(h.mid), lo: col(h.lo), em: col(h.em) }));

/* ---- 全シェーダ共有ユニフォーム ---- */
const v3s = n => Array.from({ length: n }, () => V3());
const U = {
  uTime: { value: 0 }, uCaus: { value: null }, uNoise: { value: null },
  tP: { value: TANKS.map(t => V3(t.x, t.cy, t.z)) }, tN: { value: TANKS.map(t => V3(t.nx, 0, t.nz)) }, tX: { value: TANKS.map(t => V3(t.xx, 0, t.xz)) },
  tS: { value: TANKS.map(t => new THREE.Vector4(t.hw, t.hh, t.kind, 0)) },             // 半幅・半高・種類・光のとどく半径
  tE: { value: v3s(NT) }, tHi: { value: v3s(NT) }, tMid: { value: v3s(NT) }, tLo: { value: v3s(NT) }, tL: { value: new Float32Array(NT) },
  uLan: { value: new THREE.Vector4(0, 1, 3, 1) }, uMoon: { value: 1 }, uSea: { value: 0 }, uDim: { value: 0 }, uStars: { value: 0 }, uMant: { value: new THREE.Vector4(0, 20, 0, 0) },
};
const fullU = extra => Object.assign({}, U, extra || {});

const canvasEl = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true });
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 4 / 3, .3, 140);
const LAY_NOREF = 1;                         // 床の映り込みには描かないもの
camera.layers.enable(LAY_NOREF);

/* ---- 部屋の光：水槽の窓を「面の光」として、壁・床・ペンギンを照らす ---- */
const GL_COMMON = /* glsl */`
#define NT ${NT}
uniform float uTime, uMoon, uSea, uDim, uStars; uniform sampler2D uCaus, uNoise; uniform vec4 uLan, uMant;
uniform vec3 tP[NT], tN[NT], tX[NT], tE[NT], tHi[NT], tMid[NT], tLo[NT]; uniform vec4 tS[NT]; uniform float tL[NT];
float sat(float x){ return clamp(x,0.,1.); }
float hash1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec2 hash2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))))*43758.5453); }
`;
const GL_ROOM = /* glsl */`
/* 光が床をはうように広がる：半径 tS.w の外にはまだ届かない */
vec3 roomDiffuse(vec3 p, vec3 n){
  vec3 s = vec3(0.);
  for (int i = 0; i < NT; i++) {
    float L = tL[i]; if (L < .004) continue;
    vec3 d = tP[i] - p; vec4 S = tS[i];
    float ax = clamp(dot(-d, tX[i]), -S.x, S.x), ay = clamp(-d.y, -S.y, S.y);
    vec3 q = d + tX[i]*ax*.82 + vec3(0.,ay*.72,0.);
    float r2 = dot(q,q) + .10, r = sqrt(r2); vec3 l = q / r;
    float face = S.z > .5 ? .62 : sat(dot(-l, tN[i])*.85 + .15);
    float f = sat(dot(n,l)*.80 + .20) * face * (S.x*S.y*1.15) / (r2 + S.x*S.y*.55);
    f *= smoothstep(S.w, S.w*.55 - .4, r);
    s += tE[i] * f;
  }
  return s;
}
vec3 lanternLight(vec3 p, vec3 n){ vec3 d = uLan.xyz - p; float r2 = dot(d,d) + .06; float r = sqrt(r2); return vec3(1.,.56,.22) * uLan.w * sat(dot(n, d/r)*.7 + .3) * 1.05 / (r2 + .18) * smoothstep(5.5, .5, r); }
vec3 ambientLight(vec3 n, vec3 p){ vec3 m = mix(vec3(.020,.034,.088), vec3(.060,.098,.215), n.y*.5+.5) * uMoon; return m * (.55 + .45*smoothstep(0., 7., p.y)) + vec3(.16,.30,.52) * uSea * (n.y*.4+.6) * .55; }
/* つやのある面に映る窓（光る四角の代表点） */
vec3 roomSpec(vec3 p, vec3 n, vec3 v, float ro){
  vec3 r = reflect(-v, n), s = vec3(0.);
  for (int i = 0; i < NT; i++) { if (tL[i] < .004) continue; vec4 S = tS[i];
    float dn = dot(r, tN[i]), t = dot(tP[i] - p, tN[i]) / (abs(dn) < .02 ? .02*sign(dn+.0001) : dn);
    if (t < .02) { t = 3.; dn = 0.; }
    vec3 q = p + r*t - tP[i]; float dx = max(abs(dot(q, tX[i])) - S.x, 0.), dy = max(abs(q.y) - S.y, 0.), w = ro*t + .05;
    float e = exp(-(dx*dx + dy*dy)/(w*w)); if (S.z < .5) e *= step(dn, -.02);
    s += tE[i] * e * smoothstep(S.w, S.w*.5, length(tP[i]-p)); }
  return s;
}
`;
/* 水槽の中：手前ガラスからの奥行きで、その水槽の水の色へ溶ける */
const GL_TANK = /* glsl */`
vec3 tankWater(int i, float y01){ vec3 c = mix(tLo[i], tMid[i], smoothstep(.0,.70,y01)); return mix(c, tHi[i], smoothstep(.62,1.15,y01)*.46); }
float tankY(int i, vec3 p){ return (p.y - tP[i].y)/(tS[i].y*2.) + .5; }
float tankDepth(int i, vec3 p){ return max(0., dot(tP[i] + tN[i]*(tS[i].z > .5 ? tS[i].x : 0.) - p, tN[i])); }
float caus(vec3 p){ vec2 q = p.xz*.31 + p.y*vec2(.11,-.07); return min(texture2D(uCaus, q + vec2(uTime*.021, uTime*.013)).r, texture2D(uCaus, q*1.31 + vec2(-uTime*.017, uTime*.023) + .37).r); }
vec3 tankLight(int i, vec3 p, vec3 n){ float y = tankY(i,p); float up = n.y*.5+.5; vec3 L = tHi[i]*(.30 + 1.05*up*up)*(.55 + .6*y) + tMid[i]*.42; L += tHi[i]*caus(p)*2.4*sat(n.y*.8+.35)*(.35+.65*tL[i]); return L; }
vec3 tankFog(int i, vec3 c, vec3 p){ float d = tankDepth(i,p)*(tS[i].z > .5 ? .42 : .30); vec3 T = exp(-d*vec3(1.05,.92,.86)); return c*T + tankWater(i, tankY(i,p))*(1.-T); }
`;
const VS_WORLD = /* glsl */`varying vec3 vP, vN; varying vec2 vUv; varying vec3 vC; varying vec3 vK; attribute vec3 aK; attribute vec3 color;
void main(){ vK = aK; vC = color; vUv = uv; vN = mat3(modelMatrix)*normal; vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const FS_VARY = 'varying vec3 vP, vN; varying vec2 vUv; varying vec3 vC; varying vec3 vK;\n';
const mkMat = (vs, fs, o = {}) => { const { u, ...rest } = o; return new THREE.ShaderMaterial({ uniforms: fullU(u), vertexShader: GL_COMMON + vs, fragmentShader: GL_COMMON + GL_ROOM + GL_TANK + fs, ...rest }); };
const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const addMesh = (g, m, ro = 0, noref = false, parent = scene) => { const q = new THREE.Mesh(g, m); q.renderOrder = ro; q.frustumCulled = false; if (noref) q.layers.set(LAY_NOREF); parent.add(q); return q; };

/* 頂点を1つずつ足していく形の組み立て役 */
class GeoB {
  constructor() { this.p = []; this.uv = []; this.c = []; this.k = []; this.i = []; this.n = 0; }
  v(x, y, z, u, v, c, k0 = 0, k1 = 0, k2 = 0) { this.p.push(x, y, z); this.uv.push(u, v); this.c.push(c.r, c.g, c.b); this.k.push(k0, k1, k2); return this.n++; }
  q(a, b, c, d) { this.i.push(a, b, d, b, c, d); }
  grid(rows, closed = false) { for (let i = 0; i < rows.length - 1; i++) { const r = rows[i], s = rows[i + 1], n = r.length; for (let j = 0; j < (closed ? n : n - 1); j++) this.q(r[j], r[(j + 1) % n], s[(j + 1) % n], s[j]); } }
  build(normals = true) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.k, 3)); g.setIndex(this.i); if (normals) g.computeVertexNormals(); return g; }
}
const WHITE = col('#ffffff');
function curveFn(p) {                                  // 単調ぎみの3次補間
  const n = p.length, m = new Array(n);
  for (let i = 0; i < n; i++) {
    if (i === 0) m[i] = (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]);
    else if (i === n - 1) m[i] = (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]);
    else { const a = (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]), b = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]); m[i] = a * b <= 0 ? 0 : 2 * a * b / (a + b); }
  }
  return t => {
    if (t <= p[0][0]) return p[0][1]; if (t >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (t > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], s = (t - p[i][0]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * p[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * p[i + 1][1] + (s3 - s2) * h * m[i + 1];
  };
}
