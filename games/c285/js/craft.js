// craft.js — 手描き風ではなく、素材そのものに見える質感を起動時に生成する道具箱
import * as THREE from '../vendor/three.module.min.js';

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 値ノイズ（タイル可能）
function makeNoise(size, seed) {
  const r = rng(seed);
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = r();
  return function (x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = ((xi % size) + size) % size, y0 = ((yi % size) + size) % size;
    const x1 = (x0 + 1) % size, y1 = (y0 + 1) % size;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = g[y0 * size + x0], b = g[y0 * size + x1], c = g[y1 * size + x0], d = g[y1 * size + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
export function fbm(noise, x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += noise(x * f, y * f) * a; n += a; a *= 0.5; f *= 2; }
  return s / n;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(c, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.needsUpdate = true;
  return t;
}
function pixels(w, h, fn) {
  const c = canvas(w, h), ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    const col = fn(x, y);
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = col[3] === undefined ? 255 : col[3];
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// 高さ関数から法線マップを作る
function normalFromHeight(w, h, height, strength) {
  const H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = height(x, y);
  return pixels(w, h, (x, y) => {
    const l = H[y * w + ((x - 1 + w) % w)], r = H[y * w + ((x + 1) % w)];
    const u = H[((y - 1 + h) % h) * w + x], dn = H[((y + 1) % h) * w + x];
    let nx = (l - r) * strength, ny = (u - dn) * strength, nz = 1;
    const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    return [(nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255];
  });
}

export const T = {};

export function buildTextures() {
  const n1 = makeNoise(64, 11), n2 = makeNoise(128, 23), n3 = makeNoise(32, 37);

  // 床：幅広のオーク材フローリング
  {
    const W = 1024, Hh = 1024, planks = 6;
    const r = rng(5);
    const tones = Array.from({ length: 40 }, () => 0.82 + r() * 0.3);
    const offs = Array.from({ length: 40 }, () => r());
    const c = pixels(W, Hh, (x, y) => {
      const pw = W / planks;
      const pi = Math.floor(x / pw);
      const len = Hh / 2;
      const seg = Math.floor((y / len) + offs[pi] * 2);
      const id = (pi * 7 + seg * 3) % 40;
      const lx = (x % pw) / pw;
      const grain = fbm(n2, x * 0.02 + id * 13, y * 0.0025, 4);
      const rings = Math.sin((grain * 9 + lx * 3) * 6.283) * 0.5 + 0.5;
      const knot = fbm(n1, x * 0.05, y * 0.05, 3);
      let t = tones[id] * (0.86 + rings * 0.12 + knot * 0.06);
      const edge = Math.min(lx, 1 - lx) * pw;
      const ey = Math.abs(((y / len + offs[pi] * 2) % 1)) * len;
      if (edge < 1.6 || ey < 1.6) t *= 0.55;
      return [196 * t, 140 * t, 94 * t];
    });
    T.floor = tex(c, { repeat: [3, 3] });
  }
  // テーブル天板：はちみつ色のメープル
  {
    const c = pixels(1024, 512, (x, y) => {
      const g = fbm(n2, x * 0.004, y * 0.03, 5);
      const rings = Math.sin(g * 40) * 0.5 + 0.5;
      const t = 0.88 + rings * 0.1 + fbm(n1, x * 0.08, y * 0.08, 2) * 0.05;
      return [214 * t, 160 * t, 104 * t];
    });
    T.table = tex(c, { repeat: [1, 1] });
  }
  // 壁紙：生成りに小花
  {
    const S = 512;
    const c = canvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = '#f4ead9'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 64) {
      ctx.fillStyle = 'rgba(214,190,160,0.18)';
      ctx.fillRect(i, 0, 22, S);
    }
    const r = rng(9);
    for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 8; xx++) {
      const cx = xx * 64 + 43 + (yy % 2) * 32, cy = yy * 64 + 20;
      ctx.fillStyle = r() < 0.5 ? 'rgba(226,140,150,0.55)' : 'rgba(150,180,140,0.55)';
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * 6.283;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 3.2, 2.4, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = 'rgba(240,200,110,0.8)';
      ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, 6.283); ctx.fill();
    }
    T.wall = tex(c, { repeat: [5, 3] });
  }
  // ギンガムチェックのランナー
  {
    const S = 256;
    const c = pixels(S, S, (x, y) => {
      const a = (Math.floor(x / 16) % 2), b = (Math.floor(y / 16) % 2);
      const k = a + b;
      const w = fbm(n3, x * 0.5, y * 0.5, 2) * 0.08 + 0.92;
      const base = k === 2 ? [196, 74, 84] : k === 1 ? [226, 160, 164] : [250, 240, 236];
      return [base[0] * w, base[1] * w, base[2] * w];
    });
    T.gingham = tex(c, { repeat: [3, 10] });
  }
  // クリームの凹凸（法線）
  {
    const S = 256;
    const c = normalFromHeight(S, S, (x, y) => fbm(n2, x * 0.06, y * 0.06, 4) + Math.sin(x * 0.11 + fbm(n1, x * 0.03, y * 0.03) * 8) * 0.08, 5);
    T.frostN = tex(c, { srgb: false, repeat: [2, 2] });
  }
  // スポンジの気泡（法線）
  {
    const S = 256;
    const c = normalFromHeight(S, S, (x, y) => {
      const v = fbm(n2, x * 0.18, y * 0.18, 3);
      return v < 0.42 ? v * 0.3 : v;
    }, 7);
    T.crumbN = tex(c, { srgb: false, repeat: [1, 1] });
  }
  // ケーキの断面（u=中心から外へ、v=段の下から上へ）
  function crumbSide(sponge, filling, jam, frost, band) {
    const W = 256, Hh = 512;
    const c = pixels(W, Hh, (x, y) => {
      const u = x / W, v = 1 - y / Hh;
      // 横方向に 128px 周期でつながる気泡
      const pore = fbm(n2, x * 0.5, y * 0.5, 3);
      const p = pore < 0.4 ? 0.78 : 1;
      let col = [sponge[0] * p, sponge[1] * p, sponge[2] * p];
      if (v < 0.035) col = col.map(c0 => c0 * 0.72);
      const fv = v - 0.5;
      if (Math.abs(fv) < 0.055) {
        col = filling.slice();
        if (Math.abs(fv) < 0.035 && Math.sin(u * 16 * Math.PI) > 0.55) col = [214, 52, 64];
      }
      if (fv > -0.075 && fv < -0.055) col = jam.slice();
      if (v > 0.955 || (band && u > 0.965)) col = frost.slice();
      const w = 0.94 + fbm(n1, x * 0.5, y * 0.5, 2) * 0.1;
      return [col[0] * w, col[1] * w, col[2] * w];
    });
    return band ? tex(c) : tex(c, { repeat: [1, 1] });
  }
  const FL = {
    Vanilla: [[238, 196, 118], [252, 246, 236], [186, 34, 52], [252, 246, 238]],
    Choco: [[112, 66, 40], [246, 236, 226], [120, 24, 40], [92, 52, 34]],
    Berry: [[244, 178, 178], [252, 246, 240], [190, 30, 60], [250, 214, 220]],
    Matcha: [[176, 196, 110], [250, 246, 234], [160, 40, 60], [236, 242, 222]]
  };
  for (const k in FL) { T['crumb' + k] = crumbSide(...FL[k], true); T['arc' + k] = crumbSide(...FL[k], false); }
  // 断面の水平面（クリームに苺の粒）
  {
    const S = 256;
    const r = rng(77);
    const c = canvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = '#fbf3e8'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 26; i++) {
      const x = r() * S, y = r() * S, rad = 6 + r() * 9;
      const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
      g.addColorStop(0, '#f5b6b8'); g.addColorStop(0.6, '#d23a4a'); g.addColorStop(1, '#a8202e');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.8, r() * 3, 0, 6.283); ctx.fill();
    }
    const img = ctx.getImageData(0, 0, S, S);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = 0.95 + (n2((i / 4) % S * 0.3, Math.floor(i / 4 / S) * 0.3) - 0.5) * 0.08;
      img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
    }
    ctx.putImageData(img, 0, 0);
    T.crumbCap = tex(c, { repeat: [1, 1] });
  }
  // 苺の表皮（u=周方向、v=先端→肩）
  {
    const W = 256, Hh = 256;
    const c = pixels(W, Hh, (x, y) => {
      const u = x / W, v = y / Hh;
      // 種の配列：斜めにずらした格子
      const rows = 11, cols = 14;
      const vy = v * rows, row = Math.floor(vy);
      const ux = u * cols + (row % 2) * 0.5;
      const dx = (ux - Math.floor(ux)) - 0.5, dy = (vy - row) - 0.5;
      const d = Math.hypot(dx * 1.2, dy);
      let col = [mix(150, 214, v), mix(8, 30, v), mix(22, 40, v)];
      if (v > 0.9) col = [mix(214, 236, (v - 0.9) * 10), mix(30, 120, (v - 0.9) * 10), mix(40, 90, (v - 0.9) * 10)];
      if (d < 0.32) { const k = 1 - d / 0.32; col = [col[0] * (1 - k * 0.5), col[1] * (1 - k * 0.5), col[2] * (1 - k * 0.5)]; }
      if (d < 0.13 && v < 0.93) col = [236, 196, 90];
      return col;
    });
    T.strawberry = tex(c);
    const cn = normalFromHeight(256, 256, (x, y) => {
      const u = x / 256, v = y / 256, rows = 11, cols = 14;
      const vy = v * rows, row = Math.floor(vy);
      const ux = u * cols + (row % 2) * 0.5;
      const dx = (ux - Math.floor(ux)) - 0.5, dy = (vy - row) - 0.5;
      const d = Math.hypot(dx * 1.2, dy);
      return d < 0.3 ? -(1 - d / 0.3) * 1.2 + (d < 0.12 ? 0.9 : 0) : 0;
    }, 3);
    T.strawberryN = tex(cn, { srgb: false });
  }
  // キウイの断面
  {
    const S = 256;
    const c = pixels(S, S, (x, y) => {
      const dx = x / S - 0.5, dy = y / S - 0.5;
      const rr = Math.hypot(dx, dy) * 2, a = Math.atan2(dy, dx);
      let col = [132, 180, 40];
      col = col.map((c0, i) => c0 * (0.9 + rr * 0.15));
      const rays = Math.sin(a * 36) * 0.5 + 0.5;
      if (rr < 0.28) col = [236, 238, 196];
      else if (rr < 0.44 && rays > 0.82) col = [30, 26, 16];
      else if (rr < 0.6) col = [col[0] * (0.92 + rays * 0.08), col[1], col[2]];
      if (rr > 0.94) col = [150, 118, 60];
      return col;
    });
    T.kiwi = tex(c);
  }
  // 毛並み（バンプ）
  {
    const S = 256;
    const c = pixels(S, S, (x, y) => {
      const v = fbm(n2, x * 0.35, y * 0.08, 3) * 0.6 + fbm(n3, x * 0.9, y * 0.2, 2) * 0.4;
      const g = v * 255; return [g, g, g];
    });
    T.fur = tex(c, { srgb: false, repeat: [3, 3] });
  }
  // ワッフルコーン（お城の屋根）
  {
    const S = 256;
    const c = pixels(S, S, (x, y) => {
      const a = Math.abs(((x + y) / 32) % 1 - 0.5), b = Math.abs(((x - y + 512) / 32) % 1 - 0.5);
      const ridge = Math.min(a, b) < 0.08 ? 0.78 : 1;
      const w = 0.9 + fbm(n1, x * 0.2, y * 0.2) * 0.15;
      return [206 * ridge * w, 146 * ridge * w, 74 * ridge * w];
    });
    T.waffle = tex(c, { repeat: [3, 2] });
  }
  // よだれかけの柄
  {
    const S = 256;
    const c = canvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = '#fffaf3'; ctx.fillRect(0, 0, S, S);
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) {
      const cx = xx * 64 + 32 + (yy % 2) * 24, cy = yy * 64 + 32;
      ctx.fillStyle = '#e0404e';
      ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.quadraticCurveTo(cx - 12, cy - 2, cx - 7, cy - 8); ctx.quadraticCurveTo(cx, cy - 12, cx + 7, cy - 8); ctx.quadraticCurveTo(cx + 12, cy - 2, cx, cy + 12); ctx.fill();
      ctx.fillStyle = '#5aa04a'; ctx.beginPath(); ctx.ellipse(cx, cy - 10, 6, 3, 0, 0, 6.283); ctx.fill();
    }
    ctx.strokeStyle = '#e88a96'; ctx.lineWidth = 10; ctx.strokeRect(0, 0, S, S);
    T.bib = tex(c);
  }
  // 台所のタイル
  {
    const W = 512, Hh = 512;
    const c = pixels(W, Hh, (x, y) => {
      const row = Math.floor(y / 32), xo = (x + (row % 2) * 32) % 64, yo = y % 32;
      const grout = xo < 2 || yo < 2;
      const w = 0.95 + fbm(n1, x * 0.05, y * 0.05) * 0.06;
      return grout ? [196, 190, 180] : [244 * w, 242 * w, 236 * w];
    });
    T.tile = tex(c, { repeat: [4, 1.2] });
  }
  // 窓の外：やわらかい庭と空
  {
    const W = 512, Hh = 512;
    const r = rng(3);
    const c = canvas(W, Hh), ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, Hh);
    g.addColorStop(0, '#bfe0f6'); g.addColorStop(0.55, '#eef6f4'); g.addColorStop(0.56, '#a9cf8e'); g.addColorStop(1, '#7fae6a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 9; i++) {
      const x = r() * W, y = 80 + r() * 120;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + k * 18, y + Math.sin(k) * 6, 28, 14, 0, 0, 6.283); ctx.fill(); }
    }
    for (let i = 0; i < 7; i++) {
      const x = i * 80 + r() * 40, h = 90 + r() * 80;
      ctx.fillStyle = `rgba(${70 + r() * 30},${120 + r() * 40},${70 + r() * 20},0.9)`;
      ctx.beginPath(); ctx.ellipse(x, 290 - h * 0.4, 50, h * 0.55, 0, 0, 6.283); ctx.fill();
    }
    T.garden = tex(c);
  }
  // 絵：くまの親子とケーキ（抽象的な色面）
  {
    const W = 256, Hh = 320;
    const c = canvas(W, Hh), ctx = c.getContext('2d');
    ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = '#f2c6a8'; ctx.beginPath(); ctx.arc(128, 150, 90, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.arc(96, 160, 34, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(74, 132, 12, 0, 6.283); ctx.arc(118, 132, 12, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.arc(170, 146, 44, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(142, 110, 14, 0, 6.283); ctx.arc(198, 110, 14, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(84, 220, 90, 40);
    ctx.fillStyle = '#e0404e'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(94 + i * 18, 216, 7, 0, 6.283); ctx.fill(); }
    T.painting = tex(c);
  }
  // 天板の大理石（キッチン）
  {
    const c = pixels(512, 256, (x, y) => {
      const v = fbm(n2, x * 0.01, y * 0.02, 5);
      const vein = Math.abs(Math.sin((x * 0.01 + v * 6) * 3.1));
      const k = vein < 0.05 ? 0.82 : 1;
      return [236 * k, 232 * k, 226 * k];
    });
    T.marble = tex(c);
  }
  // 敷物
  {
    const S = 512;
    const c = pixels(S, S, (x, y) => {
      const dx = x / S - 0.5, dy = y / S - 0.5, rr = Math.hypot(dx, dy) * 2;
      const band = Math.floor(rr * 7);
      const cols = [[214, 178, 140], [236, 214, 186], [196, 120, 110], [236, 214, 186], [150, 168, 132], [236, 214, 186], [206, 160, 120]];
      const b = cols[Math.min(band, 6)];
      const w = 0.9 + fbm(n3, x * 0.6, y * 0.6, 2) * 0.15;
      return [b[0] * w, b[1] * w, b[2] * w];
    });
    T.rug = tex(c);
  }
  return T;
}

// ---- 幾何ユーティリティ ----
export function merge(geos) {
  let total = 0;
  const parts = geos.map(g => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (!ng.attributes.normal) ng.computeVertexNormals();
    total += ng.attributes.position.count;
    return ng;
  });
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  let o = 0;
  for (const g of parts) {
    const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv ? g.attributes.uv.array : null;
    pos.set(p, o * 3); nor.set(n, o * 3);
    if (u) uv.set(u, o * 2);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
export function xform(g, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
  g.applyMatrix4(m);
  return g;
}

// 環境光を作るための小さな部屋
export function makeEnvironment(renderer) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 10), new THREE.MeshBasicMaterial({ color: 0x8a7462, side: THREE.BackSide }));
  room.position.y = 2;
  s.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0x5a3f2c }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.4; s.add(floor);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.2, 6.4) }));
  win.position.set(4.9, 2.2, 0); win.rotation.y = -Math.PI / 2; s.add(win);
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.2, 3.2) }));
  lamp.position.set(0, 4.4, 0); lamp.rotation.x = Math.PI / 2; s.add(lamp);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.25, 1.1) }));
  back.position.set(0, 2.5, -4.9); s.add(back);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.035);
  pm.dispose();
  return rt.texture;
}
