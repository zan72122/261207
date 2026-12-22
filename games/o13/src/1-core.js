/* ============================================================
   すなどけいの庭  1. 土台（乱数・光・季節の場・材質の共通部分）
   ------------------------------------------------------------
   季節は「S」という増え続ける実数。0=春 1=夏 2=秋 3=冬 4=次の春…
   砂が落ちるほど季節の波(front)が砂時計の足もとから外へ広がり、
   場所ごとに S がちがう。だから一枚の庭に二つ三つの季節が同居する。
   ============================================================ */
const T = THREE;
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let _seed = 20261222;
const rnd = () => { _seed = (_seed + 0x6D2B79F5) | 0; let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const lin = hex => new T.Color(hex);
const TAU = Math.PI * 2;

const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = T.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(35, 4 / 3, 0.5, 220);
const CAM0 = V3(0, 6.0, 17.6), LOOK0 = V3(0, 2.98, 0), FOV = 36;

/* ---------- 地形 ---------- */
const POND = { x: 4.75, z: 4.25, rx: 2.75, rz: 1.5, y: -0.17 };
const pondE = (x, z) => {
  const a = Math.atan2((z - POND.z) / POND.rz, (x - POND.x) / POND.rx);
  const w = 1 + .1 * Math.sin(a * 3 + .6) + .06 * Math.sin(a * 5 + 2);
  const dx = (x - POND.x) / (POND.rx * w), dz = (z - POND.z) / (POND.rz * w);
  return Math.sqrt(dx * dx + dz * dz);
};
function groundH(x, z) {
  const r = Math.hypot(x, z);
  let h = .3 * Math.sin(.27 * x + 1) * Math.sin(.24 * z + .5) * sstep(3.5, 9, r);
  h += sstep(-7, -34, z) * 5.2 * (.72 + .3 * Math.sin(.13 * x + 1.2) + .12 * Math.sin(.31 * x + 4));
  h += sstep(11, 34, Math.abs(x)) * 3.2;
  const e = pondE(x, z);
  h = mix(h, 0, 1 - sstep(1.1, 2.2, e));
  h -= .8 * (1 - sstep(.45, 1.16, e));
  return h;
}

/* ---------- ノイズのテクスチャ（継ぎ目なし） ---------- */
function makeNoise() {
  const N = 256, data = new Uint8Array(N * N * 4);
  const layer = (freqs) => {
    const out = new Float32Array(N * N); let amp = 1, tot = 0;
    for (const f of freqs) {
      const g = new Float32Array(f * f).map(rnd);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N * f, v = y / N * f, i = Math.floor(u), j = Math.floor(v);
        let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        const i1 = (i + 1) % f, j1 = (j + 1) % f;
        out[y * N + x] += amp * mix(mix(g[j * f + i], g[j * f + i1], a), mix(g[j1 * f + i], g[j1 * f + i1], a), b);
      }
      tot += amp; amp *= .55;
    }
    let lo = 9, hi = -9; for (const v of out) { const q = v / tot; if (q < lo) lo = q; if (q > hi) hi = q; }
    return out.map(v => (v / tot - lo) / (hi - lo));
  };
  const L = [layer([4, 8, 16, 32]), layer([8, 16, 32, 64]), layer([32, 64, 128]), layer([128])];
  for (let i = 0; i < N * N; i++) for (let k = 0; k < 4; k++) data[i * 4 + k] = L[k][i] * 255;
  const t = new T.DataTexture(data, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  t.cpu = (u, v, k) => { const x = ((u * N) & 255), y = ((v * N) & 255); return data[(y * N + x) * 4 + k] / 255; };
  return t;
}
const tNoise = makeNoise();

/* ---------- 季節の波が届く順番の地図 ---------- */
const F0X = -24, F0Z = -28, FS = 48;
const DN = 256, delayF = new Float32Array(DN * DN);
const tDelay = (() => {
  const data = new Uint8Array(DN * DN * 4);
  for (let j = 0; j < DN; j++) for (let i = 0; i < DN; i++) {
    const x = F0X + (i + .5) / DN * FS, z = F0Z + (j + .5) / DN * FS;
    const r = Math.hypot(x, z * 1.12), a = Math.atan2(z, x);
    let d = Math.pow(clamp(r / 27, 0, 1), .8);
    d += (tNoise.cpu(x * .02 + .3, z * .02 + .1, 0) - .5) * .22 * sstep(.8, 7, r) + .035 * Math.sin(a * 7 + r * .5) * sstep(1, 6, r);
    d = clamp(d, 0, .97);
    delayF[j * DN + i] = d; data[(j * DN + i) * 4] = d * 255; data[(j * DN + i) * 4 + 3] = 255;
  }
  const t = new T.DataTexture(data, DN, DN, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const delayAt = (x, z) => delayF[clamp((z - F0Z) / FS * DN | 0, 0, DN - 1) * DN + clamp((x - F0X) / FS * DN | 0, 0, DN - 1)];

/* ---------- 積もるもの・しみの地図（毎日の痕跡がここに残る） ----------
   A: 花びら / 雪 / 落ち葉 / 水    B: ひまわりの花びら / 踏みあと / しみ / きらめき */
const GN = 192, depA = new Float32Array(GN * GN * 4), depB = new Float32Array(GN * GN * 4);
const bytA = new Uint8Array(GN * GN * 4), bytB = new Uint8Array(GN * GN * 4);
const mkDep = b => { const t = new T.DataTexture(b, GN, GN, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const tDepA = mkDep(bytA), tDepB = mkDep(bytB);
const cellD = new Float32Array(GN * GN), cellN = new Float32Array(GN * GN), cellTree = new Float32Array(GN * GN);
const cellI = (x, z) => clamp((z - F0Z) / FS * GN | 0, 0, GN - 1) * GN + clamp((x - F0X) / FS * GN | 0, 0, GN - 1);
function dab(x, z, rad, fn) {           // 半径radの丸にfn(強さ,index*4)
  const c = FS / GN, i0 = Math.max(0, (x - rad - F0X) / c | 0), i1 = Math.min(GN - 1, (x + rad - F0X) / c | 0);
  const j0 = Math.max(0, (z - rad - F0Z) / c | 0), j1 = Math.min(GN - 1, (z + rad - F0Z) / c | 0);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const dx = F0X + (i + .5) * c - x, dz = F0Z + (j + .5) * c - z, q = 1 - (dx * dx + dz * dz) / (rad * rad);
    if (q > 0) { const k = (j * GN + i) * 4; fn(q, k); for (let m = 0; m < 4; m++) { bytA[k + m] = clamp(depA[k + m], 0, 1) * 255; bytB[k + m] = clamp(depB[k + m], 0, 1) * 255; } }
  }
}
const snowAt = (x, z) => depA[cellI(x, z) * 4 + 1];

/* ---------- 季節の波 ---------- */
const SAND = ['#ff8fb8', '#ffc21f', '#f2602a', '#cfe6ff'].map(lin);
const NF = 6;
const season = {
  base: 3, fronts: [], n: 3, ages: [0, 0, 0, 40], globalS: 3,
  /** いちばん新しい季節の番号（増え続ける） */
  S(x, z) { return this.Sd(delayAt(x, z)); },
  Sd(d) { let s = this.base; for (const f of this.fronts) s += sstep(0, .1, f.p - d); return s; },
  push() {
    if (this.fronts.length >= NF) { this.fronts.shift(); this.base++; }
    this.fronts.push({ p: -.02 }); this.n++; this.ages[this.n & 3] = 0;
  }
};
const U = {
  tDelay: { value: tDelay }, tDepA: { value: tDepA }, tDepB: { value: tDepB }, tNoise: { value: tNoise }, tAtlas: { value: null }, tRing: { value: null },
  uP: { value: new Float32Array(NF).fill(-1) }, uBase: { value: 3 }, uTime: { value: 0 }, uAge: { value: new T.Vector4(0, 0, 0, 1) },
  uSand: { value: SAND }, uSun: { value: V3(.4, .7, .5).normalize() }, uSunCol: { value: lin('#fff') }, uWind: { value: V3(1, 0, .3) },
  uTouch: { value: new T.Vector4(0, 0, 0, 0) }, uLook: { value: V3(0, 8, 30) }, uFog: { value: lin('#cfe9ff') },
  uTop: { value: lin('#6bb8ff') }, uGS: { value: 3 }, uYear: { value: 0 }, uFlow: { value: 0 }
};
const COMMON = /* glsl */`
uniform sampler2D tDelay,tDepA,tDepB,tNoise,tAtlas,tRing;
uniform float uP[${NF}]; uniform float uBase,uTime,uGS,uYear,uFlow; uniform vec4 uAge,uTouch;
uniform vec3 uSand[4]; uniform vec3 uSun,uSunCol,uWind,uLook,uFog,uTop;
vec2 fuv(vec2 xz){ return (xz-vec2(${F0X}.,${F0Z}.))/${FS}.; }
float delayV(vec2 xz){ return textureLod(tDelay,fuv(xz),0.).r; }
float seasonD(float d){ float s=uBase; for(int i=0;i<${NF};i++) s+=smoothstep(0.,.1,uP[i]-d); return s; }
float wS(float S,float q){ float x=mod(S-q+2.,4.)-2.; return clamp(1.-abs(x),0.,1.); }
vec4 wAll(float S){ return vec4(wS(S,0.),wS(S,1.),wS(S,2.),wS(S,3.)); }
float ageOf(float q){ return q<.5?uAge.x:q<1.5?uAge.y:q<2.5?uAge.z:uAge.w; }
vec3 sandOf(float n){ float q=mod(n+.01,4.); return q<1.?uSand[0]:q<2.?uSand[1]:q<3.?uSand[2]:uSand[3]; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+3.1)); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float backOut(float x){ x=clamp(x,0.,1.)-1.; return 1.+2.4*x*x*x+1.4*x*x; }
// 物の上に積もる雪（冬に深まり、春のはじめにだんだん消える）
float capSnow(float S){ return clamp(wS(S,3.)*smoothstep(0.,.35,uAge.w)+wS(S,0.)*(1.-smoothstep(.0,.3,uAge.x))*.8,0.,1.); }
`;

/** three の材質に、この庭共通の季節処理を差し込む */
function seasonal(base, o) {
  const patch = (sh, depth) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    const head = COMMON + 'varying vec3 vWP; varying vec3 vWN;\n' + (o.vary || '');
    const vs = 'vec3 P=position; vec3 N=normal;\n' + (o.vs || '') + '\nvWP=(modelMatrix*vec4(P,1.)).xyz; vWN=mat3(modelMatrix)*N;\n';
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + head + (o.vhead || ''));
    if (depth) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', vs + 'vec3 transformed=P;');
    else sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', vs + 'vec3 objectNormal=N;').replace('#include <begin_vertex>', 'vec3 transformed=P;');
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + head + (o.fhead || ''));
    if (depth) f = f.replace('#include <alphatest_fragment>', (o.cut || ''));
    else {
      f = f.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 glow=vec3(0.);\n' + (o.cut || '') + (o.fs || ''))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=glow;')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float fd=length(vWP-cameraPosition); gl_FragColor.rgb=mix(gl_FragColor.rgb,uFog,(1.-exp(-max(fd-20.,0.)*.016))*.85);`);
      if (o.nrm) f = f.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(' + o.nrm + ',0.)).xyz); vec3 nonPerturbedNormal=normal;');
    }
    sh.fragmentShader = f;
  };
  const m = new T[base]({ side: o.side || T.FrontSide, vertexColors: !!o.vc, ...(o.params || {}) });
  m.onBeforeCompile = s => patch(s, false);
  const id = 'k' + (seasonal.n = (seasonal.n || 0) + 1);
  m.customProgramCacheKey = () => id;
  const dm = new T.MeshDepthMaterial({ side: o.side || T.FrontSide }); dm.vertexColors = !!o.vc;
  dm.onBeforeCompile = s => patch(s, true); dm.customProgramCacheKey = () => id + 'd';
  m.userData.depth = dm;
  return m;
}
function add(geo, mat, shadow = 'cr', parent = scene) {
  const m = new T.Mesh(geo, mat); m.castShadow = shadow.includes('c'); m.receiveShadow = shadow.includes('r');
  if (mat.userData.depth) m.customDepthMaterial = mat.userData.depth;
  parent.add(m); return m;
}

/* ---------- 部品をひとつの形にまとめる ---------- */
/** list: {g, m:Matrix4, c:'#色' | fn(x,y,z)->Color, t:tag} */
function merge(list) {
  let n = 0, ni = 0;
  for (const p of list) { n += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), tag = new Float32Array(n), idx = new Uint32Array(ni);
  let o = 0, k = 0; const v = V3(), c = new T.Color(), nm = new T.Matrix4();
  for (const p of list) {
    const a = p.g.attributes.position, b = p.g.attributes.normal, M = p.m || new T.Matrix4(); nm.copy(M).invert().transpose();
    for (let i = 0; i < a.count; i++) {
      const lx = a.getX(i), ly = a.getY(i), lz = a.getZ(i);
      v.set(lx, ly, lz).applyMatrix4(M); pos.set([v.x, v.y, v.z], (o + i) * 3);
      v.set(b.getX(i), b.getY(i), b.getZ(i)).transformDirection(nm); nor.set([v.x, v.y, v.z], (o + i) * 3);
      c.copy(typeof p.c === 'function' ? p.c(lx, ly, lz) : lin(p.c || '#fff')); col.set([c.r, c.g, c.b], (o + i) * 3); tag[o + i] = p.t || 0;
    }
    if (p.g.index) for (let i = 0; i < p.g.index.count; i++) idx[k++] = p.g.index.getX(i) + o;
    else for (let i = 0; i < a.count; i++) idx[k++] = i + o;
    o += a.count;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTag', new T.BufferAttribute(tag, 1));
  g.setIndex(new T.BufferAttribute(idx, 1)); return g;
}
const mtx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V3(sx, sy, sz));
function instanced(geo, attrs, n) {
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; Object.assign(g.attributes, geo.attributes);
  for (const k in attrs) { const [a, s] = attrs[k]; g.setAttribute(k, new T.InstancedBufferAttribute(a, s)); }
  g.instanceCount = n; return g;
}
/** 花びら・葉っぱ用：先細りで反った一枚板（+Y方向へのびる） */
function petal(len, wid, curl = .3, cup = .3, seg = 4, tip = .5) {
  const p = [], nn = [], ix = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, w = wid * Math.pow(Math.sin(Math.PI * Math.min(.98, .08 + t * (.92 - tip * .0))), tip + .15) * (1 - .15 * t), z = curl * t * t * len;
    for (let s = -1; s <= 1; s++) { p.push(s * w, t * len, z + Math.abs(s) * cup * w); const q = V3(-s * cup, -2 * curl * t, 1).normalize(); nn.push(q.x, q.y, q.z); }
    if (i < seg) for (let s = 0; s < 2; s++) { const a = i * 3 + s; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nn), 3)); g.setIndex(ix); return g;
}
