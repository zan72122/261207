// 段階2「みずべの谷」：朝の光がさす、ぬれた青灰色の岩にかこまれた浅い水辺
import * as THREE from 'three';
import { mat, depthMat } from './shared.js';
import { oklch, mul, withColors } from './color.js';
import { staticRockMaterial, staticDepth } from './minerals.js';
import { makeGround } from '../core/ground.js';
import { makeRock, computeNormals } from '../core/rockshape.js';
import { rng, fbm, vnoise, smooth, clamp, mix } from '../core/rng.js';
import { createWater, bakeWaterMap, WATER_GLSL } from './water.js';
import { createSky } from './sky.js';

const LEVEL = 0, HALF = 16;
const LIGHT = {
  sun: [-0.23, 0.6, -0.7], sunCol: mul(oklch(0.93, 0.072, 76), 7.4),
  amb: [mul(oklch(0.76, 0.03, 225), 0.74), mul(oklch(0.8, 0.05, 82), 0.8), mul(oklch(0.86, 0.045, 238), 0.98), mul(oklch(0.64, 0.045, 95), 0.6), mul(oklch(0.81, 0.035, 95), 0.86), mul(oklch(0.84, 0.055, 82), 0.85)],
  fogCol: oklch(0.88, 0.03, 225), fogSun: mul(oklch(0.95, 0.07, 82), 1.25), fog: [0.0085, 0, 0.12, 0], ex: 0.86,
};
const PATH = [[0, 6.4], [-0.75, 4.5], [-0.95, 2.4], [-0.35, 0.2], [0.65, -2.1], [1.2, -4.3], [1.1, -6.0], [0.4, -7.4], [0, -8.4]];
const FALL = { x: 5.25, z: -6.7, dx: -0.36, dz: 0.933, top: 2.5, mid: 1.12 }; // 落ち口の位置と、流れ出る向き

// 点の列をなめらかにつなぐ
function curve(P, n = 90) {
  const o = [], m = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * m, k = Math.min(m - 1, t | 0), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(m, k + 2)];
    o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)));
  }
  return o;
}
const PL = curve(PATH);
function pathD(x, z) { let d = 1e9; for (const p of PL) { const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); }
const edge = (x, z) => Math.hypot(x / 10.3, (z + 0.5) / 10.9) + 0.055 * vnoise(x * 0.23 + 3.1, 0.5, z * 0.23, 5) + 0.12 * smooth(-1.6, -6.5, x) * smooth(6, 0, z) - 0.03 * smooth(1, 6, x);
// ころがり玉の通り道：左の岸を、奥から手前へゆるく下る浅いくぼみ [x, z, 高さ]
const CHAIN = [[-6.7, -4.7, 0.98], [-6.05, -2.5, 0.66], [-5.4, -0.75, 0.37], [-4.75, 0.95, 0.1]];
function gully(x, z) {
  let bd = 9, by = 0; for (let i = 0; i < CHAIN.length - 1; i++) { const a = CHAIN[i], b = CHAIN[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), i ? 0 : -0.3, 1), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < bd) { bd = d; by = mix(a[2], b[2], t); } }
  return [bd, by + 0.13 * bd * bd];
}
function height(x, z) {
  const d = pathD(x, z), e = edge(x, z), n1 = fbm(x * 0.42, 1.7, z * 0.42, 3, 3), n2 = vnoise(x * 1.5, 3.3, z * 1.5, 8);
  const wb = 1.05 + 0.5 * vnoise(x * 0.5 + 9, 0, z * 0.5, 21), bar = 1 - smooth(wb * 0.75, wb + 0.85, d);
  let h = mix(clamp(-0.2 + 0.09 * n1 + 0.012 * n2, -0.25, -0.1), 0.135 + 0.03 * n1 + 0.012 * n2, bar);
  const bk = smooth(0.6, 0.83, e), low = 1 - 0.55 * Math.exp(-(x * x) / 7) * smooth(-5, -8, z);
  h = Math.max(h, mix(h, (0.62 + 0.16 * n1 + 0.03 * n2) * low, bk));
  h += bk * 0.34 * smooth(-1.5, -5, x) * smooth(3.5, -5.5, z);       // 左の岸は奥ほど高い坂（ころがり玉の通り道）
  const [gd, gy] = gully(x, z); h = mix(gy, h, smooth(0.7, 1.75, gd));
  h += 1.05 * smooth(0.93, 1.16, e) * (1 + 0.5 * n1) - Math.max(0, e - 1.27) * 5;
  const f = Math.hypot(x - FALL.x - FALL.dx * 0.7, z - FALL.z - FALL.dz * 0.7); // 滝つぼ（浅いまま）
  return mix(h, Math.min(h, -0.2), 1 - smooth(0.7, 1.7, f));
}

// ---- 大岩。[x, z, 底からの沈み, 半径, 縦の比, 横の比, 丸さ, 種, 細かさ]
const BOULDERS = [
  // 滝のがけ（奥の右）
  [5.9, -8.75, 0.75, 1.62, 1.0, 1.2, 0.18, 41, 4], [4.35, -9.1, 0.5, 1.2, 1.15, 1.0, 0.28, 42, 4], [7.55, -7.0, 0.8, 1.75, 1.12, 1.0, 0.25, 43, 4], [5.45, -7.25, -0.08, 0.8, 0.85, 1.15, 0.35, 44, 4],
  [4.15, -7.45, 0.2, 0.62, 0.8, 1.1, 0.4, 45, 3], [6.55, -5.75, 0.25, 0.7, 0.85, 1.1, 0.4, 46, 3],
  // 右の岩かべ（高く、近い）
  [9.0, -4.0, 0.9, 1.95, 1.05, 1.0, 0.3, 47, 4], [10.0, -0.9, 0.9, 2.2, 1.15, 1.05, 0.25, 48, 4], [9.6, 2.5, 0.8, 1.7, 0.95, 1.1, 0.35, 49, 4], [10.4, 5.4, 0.9, 2.3, 1.05, 1.0, 0.3, 50, 3], [8.0, 7.9, 0.6, 1.5, 0.9, 1.1, 0.35, 51, 3],
  [7.7, -1.9, 0.35, 0.8, 0.8, 1.1, 0.4, 52, 3], [8.1, 4.2, 0.35, 0.75, 0.75, 1.15, 0.45, 53, 3], [11.6, -5.6, 0.5, 2.9, 1.25, 1.0, 0.25, 54, 3],
  // 左（低く、ひらけている）
  [-9.6, -5.3, 0.8, 1.7, 0.85, 1.15, 0.35, 55, 4], [-10.6, -1.9, 0.9, 1.75, 0.8, 1.15, 0.4, 56, 4], [-9.9, 1.7, 0.7, 1.3, 0.85, 1.1, 0.4, 57, 3], [-10.3, 4.7, 0.8, 1.9, 0.85, 1.05, 0.35, 58, 3], [-7.9, 7.7, 0.6, 1.45, 0.85, 1.1, 0.35, 59, 3],
  [-8.5, -3.3, 0.3, 0.7, 0.75, 1.15, 0.45, 60, 3], [-8.6, 3.4, 0.28, 0.6, 0.8, 1.1, 0.45, 61, 3],
  // 奥（門の左右。門のまわりは空ける）
  [-4.75, -10.3, 0.7, 1.5, 0.95, 1.05, 0.3, 62, 4], [-7.1, -9.0, 0.9, 1.95, 0.95, 1.05, 0.3, 63, 4], [4.1, -11.4, 0.6, 1.4, 1.0, 1.0, 0.3, 64, 3], [-3.75, -8.5, 0.22, 0.5, 0.8, 1.1, 0.4, 65, 3],
  // さらに奥の、もやにかすむ岩
  [-5.0, -14.6, 0.5, 2.5, 1.1, 1.05, 0.25, 66, 3], [-10.8, -11.5, 0.5, 2.8, 1.0, 1.05, 0.25, 67, 3], [4.7, -13.3, 0.5, 2.9, 1.3, 1.0, 0.25, 68, 3], [9.4, -11.2, 0.5, 3.3, 1.4, 1.0, 0.2, 69, 3], [0.4, -17.4, 0.5, 2.9, 1.0, 1.25, 0.25, 70, 3],
  // うしろ（ふり向いた時の景色）
  [-5.0, 11.0, 0.6, 1.8, 0.9, 1.15, 0.3, 71, 3], [0.7, 12.6, 0.4, 2.2, 0.85, 1.25, 0.3, 72, 3], [4.9, 10.9, 0.6, 1.75, 0.9, 1.15, 0.3, 73, 3], [-2.3, 12.1, 0.6, 1.5, 0.95, 1.2, 0.3, 80, 3], [2.9, 11.9, 0.5, 1.2, 0.8, 1.2, 0.3, 81, 3], [6.9, 9.7, 0.5, 1.2, 0.85, 1.1, 0.3, 82, 3], [-6.7, 9.6, 0.5, 1.15, 0.85, 1.1, 0.3, 83, 3], [-3.4, 10.3, 0.3, 0.6, 0.75, 1.2, 0.4, 84, 3], [3.6, 10.2, 0.3, 0.55, 0.75, 1.2, 0.4, 85, 3],
  // 水の中・岸の低い石
  [-4.55, -6.9, 0.2, 0.62, 0.6, 1.25, 0.5, 74, 3], [3.1, -7.5, 0.2, 0.48, 0.65, 1.2, 0.5, 75, 3], [6.3, 1.9, 0.25, 0.62, 0.62, 1.25, 0.5, 76, 3], [-4.4, 4.9, 0.24, 0.58, 0.6, 1.2, 0.5, 77, 3], [4.4, 5.9, 0.25, 0.6, 0.62, 1.2, 0.5, 78, 3], [-2.5, -0.9, 0.17, 0.36, 0.6, 1.25, 0.55, 79, 3],
];

// 水が長いあいだに削った、横の段と細いみぞ。外形の関数 R も同じだけ変える（中にあるかの判定と合わせる）
function layered(s, seed) {
  const R = s.R, per = 0.62 + 0.25 * ((seed * 0.618) % 1), f = (x, y, z) => { const q = R(x, y, z), h = (y * q * s.sc[1]) / per + 0.55 * vnoise(x * 1.7 + seed, y * 0.8, z * 1.7, 6), t = h - Math.floor(h), k = smooth(0, 0.22, t) * (1 - smooth(0.72, 1, t)); return 1 + (0.085 * (k - 0.6) * smooth(-0.35, 0.45, vnoise(x * 1.3 + seed * 1.7, y * 1.1, z * 1.3, 14)) * (1 - 0.6 * y * y) + 0.035 * vnoise(x * 6 + seed, y * 9, z * 6, 4)) * Math.min(1.3, 0.5 + s.radius * 0.35); };
  s.R = (x, y, z) => R(x, y, z) * f(x, y, z); let b = 0;
  for (let i = 0; i < s.pos.length; i += 3) { const x = s.pos[i] / s.sc[0], y = s.pos[i + 1] / s.sc[1], z = s.pos[i + 2] / s.sc[2], l = Math.hypot(x, y, z), k = f(x / l, y / l, z / l); s.pos[i] *= k; s.pos[i + 1] *= k; s.pos[i + 2] *= k; b = Math.max(b, Math.hypot(s.pos[i], s.pos[i + 1], s.pos[i + 2])); }
  s.bound = b; computeNormals(s.pos, s.idx, s.nrm);
}

export function createStage(ctx) {
  const { pipe, U } = ctx, group = new THREE.Group(); group.name = 'waterside';
  const own = [], casts = [], keep = (...o) => { own.push(...o); return o[0]; };
  const oldWater = U.uWater.value; U.uWater.value = LEVEL;
  const ground = makeGround(height, HALF, 136), R0 = rng(2202), noAO = { value: 0 };

  // ---- 大岩の形・中にあるかの判定
  const eul = new THREE.Euler(), M4 = new THREE.Matrix4();
  const rocks3 = BOULDERS.map(([x, z, sink, r, sy, sx, round, seed, level]) => {
    const q = rng(seed * 7), s = makeRock(seed, { radius: r, scale: [sx, sy, 1], planes: 13 + q.int(6), rough: 0.09, level, round: round * 0.45 }); layered(s, seed);
    M4.makeRotationFromEuler(eul.set(q.range(-0.16, 0.16), q.range(0, 6.28), q.range(-0.16, 0.16))); const e = M4.elements, m = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]];
    return { x, z, y: Math.hypot(x, z) > 13 ? r * sy * 0.62 : Math.min(ground.h(x, z), 1.1) + r * sy * 0.9 - sink, r, s, m, b: s.bound, seed };
  });
  const depthIn = (o, x, y, z) => {
    const a = x - o.x, b = y - o.y, c = z - o.z; if (a * a + b * b + c * c > o.b * o.b) return 9;
    const m = o.m, u = (a * m[0] + b * m[1] + c * m[2]) / o.s.sc[0], v = (a * m[3] + b * m[4] + c * m[5]) / o.s.sc[1], w = (a * m[6] + b * m[7] + c * m[8]) / o.s.sc[2], l = Math.hypot(u, v, w) || 1e-4;
    return l / o.s.R(u / l, v / l, w / l);
  };
  const inside = (x, y, z, k = 1, not = null) => { for (const o of rocks3) if (o !== not && depthIn(o, x, y, z) < k) return true; return false; };
  const occl = (x, y, z, nx, ny, nz, not) => { let k = 1; for (const o of rocks3) { if (o === not) continue; const a = o.x - x, b = o.y - y, c = o.z - z, d2 = a * a + b * b + c * c, r = o.r * 0.95; if (d2 > r * r * 16) continue; const d = Math.sqrt(d2) + 1e-4, f = Math.max(0, (a * nx + b * ny + c * nz) / d + 0.25) / 1.25; k *= 1 - 0.82 * f * Math.min(1, (r * r) / d2); } return k; };
  // 見えない面を捨てながら1つの網にまとめる
  const eyes = [[0, 1.8, 8.4], [-7.5, 2, 3], [-7, 2, -5], [0, 1.8, -8], [7, 1.8, 3], [5.5, 1.6, -4.5], [0, 1.6, 0], [-3, 1.7, 7], [3.5, 1.7, 7]];
  {
    const P = [], N = [], A = [], I = [];
    for (const o of rocks3) {
      const { pos, nrm, idx } = o.s, n = pos.length / 3, wp = new Float32Array(n * 3), wn = new Float32Array(n * 3), hid = new Uint8Array(n), m = o.m, map = new Int32Array(n).fill(-1);
      for (let i = 0; i < n; i++) {
        const a = pos[i * 3], b = pos[i * 3 + 1], c = pos[i * 3 + 2], d = nrm[i * 3], e = nrm[i * 3 + 1], f = nrm[i * 3 + 2];
        const x = o.x + a * m[0] + b * m[3] + c * m[6], y = o.y + a * m[1] + b * m[4] + c * m[7], z = o.z + a * m[2] + b * m[5] + c * m[8];
        wp.set([x, y, z], i * 3); wn.set([d * m[0] + e * m[3] + f * m[6], d * m[1] + e * m[4] + f * m[7], d * m[2] + e * m[5] + f * m[8]], i * 3);
        hid[i] = y < ground.h(x, z) - 0.06 || inside(x, y, z, 0.97, o) ? 1 : 0;
      }
      for (let t = 0; t < idx.length; t += 3) {
        const v = [idx[t], idx[t + 1], idx[t + 2]]; if (hid[v[0]] && hid[v[1]] && hid[v[2]]) continue;
        const a = v[0] * 3; let seen = false; for (const e of eyes) if (v.some((k) => (e[0] - wp[k * 3]) * wn[k * 3] + (e[1] - wp[k * 3 + 1]) * wn[k * 3 + 1] + (e[2] - wp[k * 3 + 2]) * wn[k * 3 + 2] > -0.1)) { seen = true; break; }
        if (!seen) continue;
        for (const k of v) {
          if (map[k] < 0) {
            map[k] = P.length / 3; const x = wp[k * 3], y = wp[k * 3 + 1], z = wp[k * 3 + 2], g = Math.max(ground.h(x, z), LEVEL); P.push(x, y, z); N.push(wn[k * 3], wn[k * 3 + 1], wn[k * 3 + 2]);
            A.push(clamp(occl(x, y, z, wn[k * 3], wn[k * 3 + 1], wn[k * 3 + 2], o) * mix(0.5, 1, smooth(-0.02, 0.45, y - g + 0.3 * Math.max(0, wn[k * 3 + 1]))), 0.12, 1));
          }
          I.push(map[k]);
        }
      }
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(A), 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(staticRockMaterial({ kind: 1, a: oklch(0.63, 0.026, 232), b: oklch(0.53, 0.03, 250), c: oklch(0.74, 0.028, 190) }, 1.5));
    // 水につかった所の色と、こけ・ぬれた帯を足す（部品がなければそのまま動く）
    const fs = m.fragmentShader; m.fragmentShader = fs.replace('void main(){', () => WATER_GLSL + withColors(`void wetRock(inout Surf s, vec3 p, vec3 V, vec3 g){ vec4 n=nz(p*.29+.3), f=nz(p*3.1); s.N=bump(s.N,f.xyz,.3); s.alb*=1.+.3*f.a; float up=smoothstep(.25,.8,g.y+n.a*.45+f.a*.12), lo=smoothstep(2.6,.2,p.y+n.a*1.2);
        float mo=up*smoothstep(-.35,.25,n.a+lo*.35+f.a*.3); vec3 mc=mix({oklch(.47,.066,142)},{oklch(.66,.074,122)},sat(f.a*.8+.45+.25*n.b)); s.alb=mix(s.alb,mc*(1.+.25*f.a),mo*.86); s.N=normalize(mix(s.N,bump(g,f.xyz,.55),mo*.6)); s.rough=mix(s.rough,.92,mo);
        float w=wetAt(p,n.a+f.a*.5); s.alb*=mix(1.,.72,w); s.rough=mix(s.rough,.3,w*.8); vec2 r=vec2(0.); if(p.y<uWater) underwater(p,V,ripA(p.xz),s); }\nvoid main(){`)).replace('oC=vec4(fogged(shade(s,vW', 'wetRock(s,vW,V,gN); oC=vec4(fogged(shade(s,vW');
    const mesh = new THREE.Mesh(g, m); mesh.name = 'boulders'; mesh.userData.sem = { in: ['boulder'] }; mesh.frustumCulled = false; group.add(mesh); const d = keep(staticDepth(THREE.DoubleSide)); casts.push([mesh, d]);
  }

  // ---- 段階の岩（割れる岩）の並び。egg の列は左の岸の坂を、奥から手前へ下る
  const rocks = [
    { x: -6.7, z: -4.7, size: 'L', egg: true }, { x: -6.05, z: -2.5, size: 'M', egg: true }, { x: -5.4, z: -0.75, size: 'S', egg: true }, { x: -4.75, z: 0.95, size: 'M', egg: false },
    { x: -2.75, z: -3.1, size: 'L', egg: false }, { x: 5.35, z: -0.35, size: 'M', egg: false }, { x: 2.35, z: -0.9, size: 'M', egg: false }, { x: 3.2, z: 2.3, size: 'S', egg: false },
    { x: -1.0, z: -5.7, size: 'S', egg: false }, { x: -2.75, z: 3.6, size: 'S', egg: false }, { x: 5.2, z: 3.8, size: 'S', egg: false },
  ];
  const clear = (x, z, r) => pathD(x, z) > 0.78 + r && rocks.every((q) => Math.hypot(q.x - x, q.z - z) > { S: 0.42, M: 0.7, L: 1.05 }[q.size] + r) && !(Math.abs(x) < 3 + r && Math.abs(z + 9.5) < 0.9 + r) && !(Math.abs(x) < 0.9 + r && z > 6);

  // ---- 石ころ（立体の小石。手前は細かく、奥はあらく）
  const contacts = [], stones = [];
  {
    const base = {}; for (const l of [2, 1]) base[l] = Array.from({ length: 7 }, (_, i) => makeRock(300 + i, { radius: 1, scale: [1, 1, 1], planes: 9, rough: 0.05, level: l, round: 0.55 }));
    const r = rng(515), P = [], N = [], C = [], I = [];
    const put = (x, z, s) => {
      const y = ground.h(x, z), sy = s * r.range(0.42, 0.68), sz = s * r.range(0.72, 1), a = r.range(0, 6.28), ca = Math.cos(a), sa = Math.sin(a), near = z > 2.2 && s > 0.085 && Math.abs(x) < 4.5, b = base[near ? 2 : 1][r.int(7)], col = r(), cj = r(), n = b.pos.length / 3, map = new Int32Array(n).fill(-1), cy = y + sy * r.range(0.12, 0.42);
      for (let t = 0; t < b.idx.length; t += 3) {
        if (b.pos[b.idx[t] * 3 + 1] < -0.2 && b.pos[b.idx[t + 1] * 3 + 1] < -0.2 && b.pos[b.idx[t + 2] * 3 + 1] < -0.2) continue;
        for (let k = 0; k < 3; k++) {
          const v = b.idx[t + k]; if (map[v] < 0) {
            map[v] = P.length / 3; const u = b.pos[v * 3] * s, w = b.pos[v * 3 + 2] * sz, h = b.pos[v * 3 + 1]; P.push(x + u * ca - w * sa, cy + h * sy, z + u * sa + w * ca);
            const nx = b.nrm[v * 3] / s, ny = b.nrm[v * 3 + 1] / sy, nz = b.nrm[v * 3 + 2] / sz, l = Math.hypot(nx, ny, nz); N.push((nx * ca - nz * sa) / l, ny / l, (nx * sa + nz * ca) / l); C.push(col, cj, clamp(0.5 + h * 0.75, 0.25, 1));
          }
          I.push(map[v]);
        }
      }
      stones.push({ x, y, z, s }); contacts.push([x, z, s * 1.55, 0.62]);
    };
    for (let i = 0, g = 0; i < 9000 && stones.length < 410; i++) {
      const x = r.range(-8.4, 8.4), z = r.range(-9, 8.2), h = ground.h(x, z), d = pathD(x, z), big = r(); if (h > 0.3 || (h > 0.2 && r() > 0.3)) continue;
      const cl = vnoise(x * 0.55, 7.7, z * 0.55, 31); if (cl < r.range(-0.6, 0.5)) continue; // かたまりと、すき間
      const s = big > 0.93 ? r.range(0.15, 0.23) : big > 0.55 ? r.range(0.08, 0.14) : r.range(0.045, 0.08); if (z < -1 && s < 0.08) continue;
      if (d < 0.8 + s || !clear(x, z, s) || inside(x, h + 0.03, z, 1.05) || stones.some((q) => Math.hypot(q.x - x, q.z - z) < (q.s + s) * 0.82)) continue;
      put(x, z, s); g++;
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(mat({
      vs: 'in vec3 aC; out vec3 vW,vN,vC; void main(){ vW=position; vN=normal; vC=aC; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fs: `in vec3 vW,vN,vC; ${WATER_GLSL} ${PEB}
      void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); vec4 b=nz(vW*.9+vC.x*7.), c=nz(vW*3.7+vC.y*5.); Surf s; s.N=bump(gN,b.xyz*.4+c.xyz*.35,.34); s.alb=pebCol(vC.x,vC.y)*(1.+.22*b.a+.22*c.a); float v=smoothstep(.05,.0,abs(b.a+c.a*.15-.06))*step(.72,vC.y); s.alb=mix(s.alb,{oklch(.86,.02,95)},v*.7);
        s.rough=.68; s.f0=.035; s.ao=vC.z*aoAt(vW); s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); float w=wetAt(vW,b.a); s.alb*=mix(1.,.6,w); s.rough=mix(s.rough,.2,w); if(vW.y<uWater) underwater(vW,V,ripA(vW.xz),s);
        oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'stones'; mesh.userData.sem = { in: ['pebbles'], pad: 0.6 }; mesh.frustumCulled = false; group.add(mesh); casts.push([mesh, keep(depthMat('void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }'))]);
  }

  // ---- 草・しだ・水草：1枚の網にまとめる
  const tufts = [];
  {
    const r = rng(808), P = [], N = [], K = [], C = [], I = [];
    // 1本の葉：根元から先へ細くなり、しなだれる
    const blade = (x, y, z, dx, dz, L, W, lean, bend, hue, lig, seg, ph, y0 = 0) => {
      const o = P.length / 3; let px = x, py = y, pz = z, an = lean;
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, w = W * (i === seg ? 0.04 : Math.pow(1 - t, 0.75) * (0.55 + 0.45 * Math.min(1, t * 4))), sx = -dz * w, sz = dx * w, ny = Math.sin(an), nh = -Math.cos(an) * 0.6;
        for (const s of [-1, 1]) { P.push(px + sx * s, py, pz + sz * s); const a = -dx * Math.cos(an) + -dz * s * 0.45, c = -dz * Math.cos(an) + dx * s * 0.45, b = Math.sin(an) + 0.55, l = Math.hypot(a, b, c); N.push(a / l, b / l, c / l); K.push(y0 + t * (1 - y0), ph, L * t * t * 0.09); C.push(lig, hue); }
        px += (dx * Math.sin(an) * L) / seg; pz += (dz * Math.sin(an) * L) / seg; py += (Math.cos(an) * L) / seg; an += bend / seg;
      }
      for (let i = 0; i < seg; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2); if (i < seg - 1) I.push(a + 1, a + 3, a + 2); }
    };
    const grass = (x, z, R, n, L) => { const y = ground.h(x, z), ph = r.range(0, 6.28), hu = r.range(-0.5, 0.5), lg = r.range(-0.3, 0.3), near = z > 1.5; for (let i = 0; i < n; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r()) * R, bx = x + Math.cos(a) * q, bz = z + Math.sin(a) * q, b = a + r.range(-0.7, 0.7), k = r.range(0.55, 1.1); blade(bx, ground.h(bx, bz) - 0.02, bz, Math.cos(b), Math.sin(b), L * k, 0.0085 + 0.006 * r(), 0.1 + (q / R) * 0.42, r.range(0.4, 1.5), hu + r.range(-0.25, 0.25), lg + r.range(-0.3, 0.3), near ? 4 : z < -2 || Math.abs(x) > 8 ? 2 : 3, ph); } tufts.push({ type: 'grass', x, y, z, r: R + L * 0.5, h: L, n }); contacts.push([x, z, R * 1.9, 0.6]); };
    const reed = (x, z, n, L) => { const y = ground.h(x, z), ph = r.range(0, 6.28); for (let i = 0; i < n; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r()) * 0.2, b = r.range(0, 6.28); blade(x + Math.cos(a) * q, y - 0.03, z + Math.sin(a) * q, Math.cos(b), Math.sin(b), L * r.range(0.55, 1.1), 0.011 + 0.007 * r(), r.range(0.02, 0.2), r.range(0.05, 0.75), 0.35 + r.range(-0.3, 0.3), r.range(-0.3, 0.35), 5, ph, 0.15); } tufts.push({ type: 'reed', x, y, z, r: 0.3, h: L, n }); contacts.push([x, z, 0.34, 0.4]); };
    // しだ：一枚の葉に、小さな葉が両側へ対に並ぶ
    const fern = (x, z, S) => {
      const y = ground.h(x, z), nf = 7 + r.int(4), a0 = r.range(0, 6.28), ph = r.range(0, 6.28), hu = r.range(-0.35, 0.15);
      for (let f = 0; f < nf; f++) {
        const a = a0 + (f / nf) * 6.283 + r.range(-0.25, 0.25), dx = Math.cos(a), dz = Math.sin(a), L = S * r.range(0.75, 1.1), m = 13; let px = x + dx * 0.02, py = y, pz = z + dz * 0.02, an = r.range(0.28, 0.5); const be = r.range(1.0, 1.5);
        for (let i = 0; i <= m; i++) {
          const t = i / m, st = L / m; if (i > 1) {
            const w = L * 0.27 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.13 + t * 0.87)), 0.8) * (1 - 0.25 * t);
            for (const s of [-1, 1]) { // 小葉：細いひし形2枚
              const sx = -dz * s, sz = dx * s, ux = dx * Math.sin(an), uy = Math.cos(an), uz = dz * Math.sin(an), o = P.length / 3, hw = st * 0.5, ex = sx * w + ux * w * 0.38, ey = uy * w * 0.38 - w * 0.2, ez = sz * w + uz * w * 0.38;
              const nv = [-dx * Math.cos(an) + sx * 0.25, Math.sin(an) + 0.35, -dz * Math.cos(an) + sz * 0.25], nl = Math.hypot(...nv);
              for (const [p, q] of [[0, 0], [0.42, -0.85], [0.42, 1], [1, 0]]) { P.push(px + ex * p + ux * hw * q, py + ey * p + uy * hw * q + (q ? 0.004 : 0), pz + ez * p + uz * hw * q); N.push(nv[0] / nl, nv[1] / nl, nv[2] / nl); K.push(0.3 + 0.7 * t, ph + f, L * t * 0.05); C.push(hu * 0.5 + (p > 0.9 ? 0.25 : 0) - 0.12 + 0.3 * t, hu + 0.1 * p); }
              I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
            }
          }
          px += dx * Math.sin(an) * st; pz += dz * Math.sin(an) * st; py += Math.cos(an) * st; an += be / m;
        }
      }
      tufts.push({ type: 'fern', x, y, z, r: S, h: S * 0.7, n: nf }); contacts.push([x, z, S * 0.75, 0.5]);
    };
    const spot = (n, tries, f) => { let k = 0; for (let i = 0; i < tries && k < n; i++) if (f()) k++; };
    // しだ：大岩の足もと
    spot(27, 900, () => { const o = rocks3[r.int(rocks3.length)], a = r.range(0, 6.28), q = o.r * r.range(0.95, 1.35), x = o.x + Math.cos(a) * q, z = o.z + Math.sin(a) * q, h = ground.h(x, z); if (Math.hypot(x, z) > 10.6 || h < 0.1 || h > 1.7 || inside(x, h + 0.12, z, 1.08) || !clear(x, z, 0.4) || tufts.some((t) => Math.hypot(t.x - x, t.z - z) < 0.55)) return false; fern(x, z, r.range(0.34, 0.62)); return true; });
    for (const [x, z, s] of [[-3.7, 5.7, 0.5], [3.9, 6.9, 0.46]]) fern(x, z, s);
    // 水ぎわの草：岸の線にそって群れる
    spot(400, 24000, () => { const x = r.range(-11, 11), z = r.range(-12.5, 9.5), h = ground.h(x, z); if (h < 0.05 || h > 1.75 || Math.hypot(x, z) > 13 || vnoise(x * 0.5, 2.2, z * 0.5, 77) < r.range(-0.75, 0.3) || !clear(x, z, 0.16) || inside(x, h + 0.1, z, 1.1) || tufts.some((t) => Math.hypot(t.x - x, t.z - z) < 0.3)) return false; if (h < 0.17 && pathD(x, z) < 2.2 && r() > 0.22) return false; grass(x, z, r.range(0.06, 0.16) * (z < -4 ? 1.3 : 1), z > 2 ? 24 : 16, r.range(0.2, 0.46)); return true; });
    // あし：左の浅瀬の奥と、右の岸ぎわ
    spot(26, 3000, () => { const c = r() < 0.72 ? [-4.0, -3.6, 1.5, 2.6] : [6.2, 1.2, 1.0, 2.2], x = c[0] + r.gauss() * c[2] * 0.5, z = c[1] + r.gauss() * c[3] * 0.5, h = ground.h(x, z); if (h > -0.02 || !clear(x, z, 0.25) || pathD(x, z) < 1.7 || inside(x, 0, z, 1.1) || tufts.some((t) => Math.hypot(t.x - x, t.z - z) < 0.3)) return false; reed(x, z, 15, r.range(0.6, 1.0)); return true; });
    const g = keep(new THREE.BufferGeometry()); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['aK', K, 3], ['aC', C, 2]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const SW = 'vec3 sway(vec3 p, vec3 k){ float a=sin(uTime*.9+p.x*.7+p.z*.5)+.5*sin(uTime*2.1+k.y); p.x+=k.z*(a*.8+.5); p.z+=k.z*sin(uTime*.7+k.y+p.x)*.7; return p; }';
    const m = keep(mat({
      side: THREE.DoubleSide,
      vs: `in vec3 aK; in vec2 aC; uniform float uTime; out vec3 vW,vN; out vec3 vC; ${SW} void main(){ vW=sway(position,aK); vN=normal; vC=vec3(aC,aK.x); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
      fs: `in vec3 vW,vN,vC; ${WATER_GLSL}
      void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); if(dot(gN,V)<0.&&gN.y<.6) gN=normalize(gN-2.*dot(gN,V)*V*.6); Surf s; s.N=gN;
        vec3 c=mix({oklch(.50,.066,146)},{oklch(.66,.078,126)},sat(vC.x*.8+.28+.35*vC.z)); c=mix(c,{oklch(.76,.07,104)},sat(vC.y*.6-.05)*vC.z); s.alb=c*mix(.55,1.05,vC.z);
        s.rough=.5; s.f0=.03; s.ao=mix(.35,1.,smoothstep(.0,.6,vC.z))*aoAt(vW); s.wrap=.45; s.trans=c*vec3(1.05,1.1,.6)*1.35*mix(.4,1.,vC.z); s.emit=vec3(0.);
        if(vW.y<uWater) underwater(vW,V,vec2(0.),s); oC=vec4(fogged(shade(s,vW,V,vec3(0.,.4,0.)+gN*.2+uSun*.4),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'plants'; mesh.userData.sem = { in: ['reed', 'fern', 'grass'], pad: 0.4 }; mesh.frustumCulled = false; group.add(mesh);
    casts.push([mesh, keep(depthMat(`in vec3 aK; uniform float uTime; ${SW} void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(sway(position,aK),1.); }`, {}, THREE.DoubleSide))]);
  }

  // ---- 花（岸の小花・水草の丸葉と花）。道がのびると手前から順に開く
  const uOpen = { value: 0 }, flowers = [], pads = [];
  {
    const r = rng(626), B = [], PT = [], F = [], I = [];
    const v = (b, p, f) => { B.push(...b); PT.push(...p); F.push(...f); return B.length / 3 - 1; };
    const order = (z) => clamp((6.6 - z) / 15.4, 0, 0.93) * 0.92 + r.range(0, 0.05);
    const petal = (b, a, len, W, o, kind, ph, lay, seg = 3) => { const dx = Math.cos(a), dz = Math.sin(a), id = []; for (let i = 0; i <= seg; i++) { const t = i / seg, w = W * Math.pow(Math.sin(Math.PI * (0.1 + 0.84 * Math.pow(t, 0.8))), 0.75); id.push(v(b, [dx, dz, t * len, -w], [o, kind, 1 + lay * 0.1, ph]), v(b, [dx, dz, t * len, 0], [o, kind, 1 + lay * 0.1, ph]), v(b, [dx, dz, t * len, w], [o, kind, 1 + lay * 0.1, ph])); } for (let i = 0; i < seg; i++) for (const k of [0, 1]) { const q = i * 3 + k; I.push(id[q], id[q + 1], id[q + 3], id[q + 1], id[q + 4], id[q + 3]); } };
    const dome = (b, R, H, o, kind, ph) => { const c = v(b, [0, 0, 0, H], [o, kind, 2, ph]); let q0, q1; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, q = v(b, [Math.cos(a), Math.sin(a), R, 0], [o, kind, 2, ph]); if (i) I.push(c, q, q1); else q0 = q; q1 = q; } I.push(c, q0, q1); };
    const small = (x, z, hs, S, kind) => { const y = ground.h(x, z), o = order(z), ph = r.range(0, 6.28), lx = r.range(-0.03, 0.03), lz = r.range(-0.03, 0.03), b = [x + lx, y + hs, z + lz], n = kind === 2 ? 4 : 5, a0 = r.range(0, 6.28);
      const s0 = v([x, y - 0.01, z], [1, 0, 0, -0.0035], [o, kind, 0, ph]), s1 = v([x, y - 0.01, z], [1, 0, 0, 0.0035], [o, kind, 0, ph]), s2 = v(b, [1, 0, 0, -0.0025], [o, kind, 0, ph]), s3 = v(b, [1, 0, 0, 0.0025], [o, kind, 0, ph]); I.push(s0, s1, s2, s1, s3, s2);
      for (let i = 0; i < n; i++) petal(b, a0 + (i / n) * 6.283, S, S * (kind === 2 ? 0.42 : 0.36), o, kind, ph, 0, 2); dome(b, S * 0.2, S * 0.17, o, kind, ph); flowers.push({ x, y, z, r: S, h: hs, kind }); };
    // 岸の小花：3〜6輪ずつの群れ
    let k = 0; for (let i = 0; i < 9000 && k < 76; i++) { let x = r.range(-8, 8), z = r.range(-8.4, 7.4); if (k < 44) { const p = PL[2 + r.int(PL.length - 8)], a = r.range(0, 6.28), q = r.range(0.86, 1.4); x = p[0] + Math.cos(a) * q; z = p[1] + Math.sin(a) * q; } const h = ground.h(x, z), d = pathD(x, z); if (h < 0.025 || h > 1.05 || d < 0.86 || (k >= 44 && d < 2) || !clear(x, z, 0.2) || inside(x, h + 0.08, z, 1.12) || flowers.some((f) => Math.hypot(f.x - x, f.z - z) < 0.42)) continue; const kd = r.int(4), n = 3 + r.int(3), la = r.range(0, 6.28), lp = r.range(0, 6.28); for (let j = 0; j < 7; j++) petal([x, h - 0.003, z], la + j * 0.9 + r.range(-0.2, 0.2), r.range(0.06, 0.105), 0.0145, -1, 6, lp, 0, 2); contacts.push([x, z, 0.17, 0.45]); for (let j = 0; j < n; j++) { const a = r.range(0, 6.28), q = r.range(0.03, 0.28), fx = x + Math.cos(a) * q, fz = z + Math.sin(a) * q; if (ground.h(fx, fz) > 0.01 && pathD(fx, fz) > 0.72) small(fx, fz, r.range(0.07, 0.19), r.range(0.032, 0.052), kd); } k++; }
    // 水草：左の静かな浅瀬と、右手前
    const pad = (x, z, R) => { const a0 = r.range(0, 6.28), ph = r.range(0, 6.28), b = [x, LEVEL + 0.012, z], n = 26, c = v(b, [0, 0, 0, a0], [0, r(), 3, ph]); let q1, m1; for (let i = 0; i <= n; i++) { const a = a0 + 0.13 + (i / n) * (6.283 - 0.26), R2 = R * (1 + 0.035 * Math.sin(a * 5 + ph)), m = v(b, [Math.cos(a), Math.sin(a), R2 * 0.62, a], [0.62, F[c * 4 + 1], 3, ph]), q = v(b, [Math.cos(a), Math.sin(a), R2, a], [1, F[c * 4 + 1], 3, ph]); if (i) { I.push(c, m, m1, m1, m, q, m1, q, q1); } q1 = q; m1 = m; } pads.push({ x, z, r: R }); contacts.push([x + 0.06, z - 0.02, R * 1.15, 0.5]); };
    const lily = (x, z, S) => { const o = order(z), ph = r.range(0, 6.28), b = [x, LEVEL + 0.03, z]; for (let l = 0; l < 3; l++) { const n = [8, 7, 5][l]; for (let i = 0; i < n; i++) petal(b, l * 0.4 + (i / n) * 6.283, S * [1, 0.86, 0.66][l], S * 0.24, o, 5, ph, l + 1, 3); } dome(b, S * 0.2, S * 0.3, o, 5, ph); flowers.push({ x, y: LEVEL, z, r: S, h: 0.08, kind: 5 }); };
    for (const [cx, cz, n, rad, nl] of [[2.3, 4.3, 9, 0.95, 3], [-3.1, 1.4, 10, 1.1, 4], [-1.9, -1.3, 7, 0.8, 2], [3.5, 0.2, 6, 0.8, 2], [3.9, -3.7, 6, 0.8, 2]]) {
      let c = 0; const mine = []; for (let i = 0; i < 500 && c < n; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q, R = r.range(0.1, 0.19); if (ground.h(x, z) > -0.05 || !clear(x, z, R + 0.05) || inside(x, 0, z, 1.2) || pads.some((p) => Math.hypot(p.x - x, p.z - z) < (p.r + R) * 0.96)) continue; pad(x, z, R); mine.push([x, z, R]); c++; }
      for (let i = 0; i < nl && i < mine.length; i++) { const [x, z, R] = mine[i], a = r.range(0, 6.28); lily(x + Math.cos(a) * R * 0.75, z + Math.sin(a) * R * 0.75, r.range(0.095, 0.13)); }
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B), 3)); g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(PT), 4)); g.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(F), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(mat({
      side: THREE.DoubleSide, uniforms: { uOpen },
      vs: `in vec4 aP,aF; uniform float uTime,uOpen; out vec3 vW,vN,vK; out float vO; 
      void main(){ float part=floor(aF.z+.001), lay=(aF.z-part)*10.; vec3 b=position, p=b, n=vec3(0.,1.,0.); float k=smoothstep(0.,.055,uOpen-aF.x); bool lily=aF.y>4.5&&aF.y<5.5, leaf=aF.y>5.5;
        float sw=sin(uTime*1.1+aF.w)*.006; vec3 d=vec3(aP.x,0.,aP.y); float bob=.003*sin(uTime*.8+b.x*2.+b.z);
        if(part<.5){ p.x+=aP.w; n=vec3(0.,.6,.8); }
        else if(part<1.5){ float g=mix(lily?.7:.62,1.,k); float th=mix(1.5,lily?.12+lay*.27:.3,k), be=mix(-.5,lily?.35:-.35,k); if(leaf){ th=.95; be=-1.3; } float a=th+be*aP.z/.1*.5; vec3 S=vec3(-d.z,0.,d.x); 
          vec3 T=d*cos(a)+vec3(0.,sin(a),0.); n=normalize(-d*sin(a)+vec3(0.,cos(a),0.)-S*aP.w*22.); p=b+(d*.12*.05+T*aP.z+S*aP.w*mix(.55,1.,k)+vec3(0.,1.,0.)*abs(aP.w)*.5)*g; if(!lily) p.xz+=sw; else p.y+=bob; }
        else if(part<2.5){ p=b+(d*aP.z+vec3(0.,aP.w+.002,0.))*mix(.3,1.,k); n=normalize(d+vec3(0.,.8,0.)); if(!lily) p.xz+=sw; else p.y+=bob; }
        else { p=b+d*aP.z; p.y+=bob+aF.x*aF.x*.012*(.6+.4*sin(aP.w*3.+aF.w)); n=normalize(vec3(0.,1.,0.)-d*aF.x*.12); }
        vW=p; vN=n; vK=vec3(part,aF.y,part<1.5?aP.z:aF.x); vO=part>2.5?aP.w:k; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fs: `in vec3 vW,vN,vK; in float vO;
      void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); if(vK.x>.5&&vK.x<1.5&&dot(gN,V)<0.) gN=-gN; Surf s; s.N=gN; s.rough=.55; s.f0=.03; s.ao=1.; s.wrap=.4; s.emit=vec3(0.); vec3 c; float k=vK.y;
        if(vK.x<.5){ c={oklch(.58,.07,132)}; s.trans=c; }
        else if(vK.x<1.5){ vec3 tip=k>5.5?{oklch(.56,.07,138)}:k<.5?{oklch(.90,.045,92)}:k<1.5?{oklch(.82,.078,355)}:k<2.5?{oklch(.76,.075,272)}:k<4.?{oklch(.88,.08,96)}:{oklch(.88,.05,352)}; float r=vK.z/(k>4.5?.115:.042); c=mix(tip*vec3(1.,1.02,.82),tip,smoothstep(.0,.7,r)); if(k>5.5) c=mix({oklch(.42,.06,142)},{oklch(.64,.076,126)},smoothstep(.0,2.,r)); else c=mix({oklch(.72,.07,125)},c,mix(smoothstep(.55,1.1,r)*.8,1.,vO)); s.trans=c*.6; s.ao=mix(.62,1.,sat(r)); }
        else if(vK.x<2.5){ c={oklch(.84,.08,88)}; s.trans=c*.3; }
        else { vec4 a=nz(vW*.7+k*5.); float an=atan(vN.x,vN.z), ve=smoothstep(.10,.0,abs(fract(an*2.6)-.5)*vK.z)*.5; c=mix({oklch(.56,.068,146)},{oklch(.68,.074,122)},sat(k*.7+a.a*.6+.1)); c=mix(c,c*1.28+.02,ve*smoothstep(1.,.3,vK.z)); c=mix(c,{oklch(.58,.06,60)},smoothstep(.86,1.,vK.z)*.45); c*=.86+.4*a.a-.12*smoothstep(.35,.0,vK.z); s.N=bump(gN,a.xyz,.3); s.rough=.4; s.f0=.045; s.trans=c*.4; s.ao=.95; }
        s.alb=c; if(dot(s.N,uSun)<0.&&vK.x>.5&&vK.x<2.5) s.wrap=.7; s.ao*=vK.x>2.5?1.:aoAt(vW); oC=vec4(fogged(shade(s,vW,V,vec3(0.,.5,0.)+uSun*.5),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'flowers'; mesh.userData.sem = { in: ['flowers', 'lily', 'lilypad'], pad: 0.5 }; mesh.frustumCulled = false; group.add(mesh);
  }

  // ---- 地面：小石・しめった砂・こけ。水の中はゆらめく
  const near = (x, z) => { for (const o of rocks3) if (Math.hypot(o.x - x, o.z - z) < o.b * 1.02) return true; return false; };
  const map = keep(bakeWaterMap({
    ground, level: LEVEL, half: HALF, n: 512, contacts, solid: (x, z) => near(x, z) && inside(x, LEVEL, z, 1),
    shade: (x, z, y) => (Math.hypot(x, z) > 13.5 ? 0.6 : occl(x, y, z, 0, 1, 0, null)),
    moss: (x, z, h) => smooth(0.2, 0.46, h + 0.09 * fbm(x * 1.1, 4.4, z * 1.1, 2, 12)) * smooth(0.75, 1.25, pathD(x, z) + 0.25 * vnoise(x * 1.9, 0, z * 1.9, 4)),
  }));
  const peb = keep(pebbleTexture()); keep(peb.userData.col);
  {
    const g0 = ground.mesh(), I = []; for (let t = 0; t < g0.i.length; t += 3) { let far = true, hid = true; for (let k = 0; k < 3; k++) { const v = g0.i[t + k] * 3, x = g0.p[v], y = g0.p[v + 1], z = g0.p[v + 2]; if (Math.hypot(x, z) < 15.9 && z < 13.4) far = false; if (hid && !(near(x, z) && inside(x, y + 0.02, z, 0.93))) hid = false; } if (!far && !hid) I.push(g0.i[t], g0.i[t + 1], g0.i[t + 2]); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(g0.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(g0.n, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(mat({
      uniforms: { tG: { value: map }, tPeb: { value: peb }, tPebC: { value: peb.userData.col }, uGR: { value: new THREE.Vector4(-HALF, -HALF, 1 / (HALF * 2), 1 / (HALF * 2)) } },
      vs: 'out vec3 vW,vN; void main(){ vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fs: `in vec3 vW,vN; uniform sampler2D tG,tPeb,tPebC; uniform vec4 uGR; ${WATER_GLSL} ${PEB}
      void main(){
        vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); vec2 q=vW.xz, w=vec2(0.); float dep=uWater-vW.y; if(dep>0.) q+=wobble(vW,dep,w);
        vec4 g=texture(tG,(vW.xz-uGR.xy)*uGR.zw), a=nz(vW*.075), b=nz(vW*.37+.21); 
        // 小石：大きさのちがう2枚を、むらに合わせて入れかえる（くり返しが見えない）
        vec2 u1=q*.43, u2=mat2(.819,.574,-.574,.819)*q*.66+.37; vec4 p1=texture(tPeb,u1), p2=texture(tPeb,u2); float k=smoothstep(-.12,.12,a.a+b.a*.35+(p2.b-p1.b)*.25); vec4 p=mix(p1,p2,k); vec2 pn=mix(p1.rg*2.-1.,mat2(.819,-.574,.574,.819)*(p2.rg*2.-1.),k); vec3 pc=mix(texture(tPebC,u1).rgb,texture(tPebC,u2).rgb,k); pc*=pc;
        float far=smoothstep(4.,15.,length(cameraPosition-vW)), st=smoothstep(.04,.16,p.b);
        vec3 sand=mix({oklch(.66,.035,85)},{oklch(.56,.03,70)},sat(b.a+.5)); vec3 alb=mix(sand*.72,pc,st)*mix(.55,1.08,smoothstep(.02,.55,p.b)); alb*=1.+.2*a.a+.22*b.a;
        Surf s; s.rough=.78; s.f0=.03; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.ao=mix(1.,smoothstep(-.15,.5,p.b),.55); vec3 N=normalize(gN+vec3(pn.x,0.,pn.y)*mix(.9,.45,far));
        if(g.a>.003){ // こけ：ふかふかした丸いもり上がり
          vec4 f=nz(vW*2.3), cu=texture(tCell,vec3(q*.47+b.rb*.035,.3+a.a*.1)); float cd=1.-cu.r*cu.r*1.5, mk=smoothstep(.32,.62,g.a+(f.a*.22+b.a*.2)-p.b*.14*(1.-g.a)); vec4 f2=nz(vW*vec3(7.1,3.,7.1)); vec3 mc=mix({oklch(.44,.064,146)},{oklch(.64,.076,122)},sat(.22+.45*f.a+.4*b.a+.3*f2.a+.2*cd*cu.b+.1*cd)); mc*=mix(.84,1.05,smoothstep(.0,.6,cu.g+f.a*.3)); mc=mix(mc,{oklch(.66,.07,110)},smoothstep(.1,.5,a.a+f.a*.2)*.4);
          alb=mix(alb,mc*(1.+.3*f2.a),mk); N=normalize(mix(N,bump(gN,f.xyz*.7+f2.xyz*.6,.75),mk)); s.rough=mix(s.rough,.93,mk); s.ao=mix(s.ao,sat(.8+.35*f.a+.3*f2.a)*mix(.82,1.,smoothstep(.0,.5,cu.g+f.a*.3)),mk); s.wrap=mk*.25; }
        float wt=wetAt(vW,b.a+a.a*.6)*(1.-g.a); alb*=mix(1.,.6,wt); s.rough=mix(s.rough,.24,wt*(.5+.5*st)); s.f0=mix(s.f0,.045,wt);
        s.alb=alb; s.N=N; s.ao*=mix(.3,1.,g.b)*aoAt(vW); if(dep>0.) underwater(vW,V,w,s);
        oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'ground'; mesh.userData.sem = { one: 'ground' }; mesh.frustumCulled = false; group.add(mesh);
  }

  // ---- 水面
  const foot = [FALL.x + FALL.dx * 0.95, FALL.z + FALL.dz * 0.95], water = createWater(ctx, { level: LEVEL, ground, size: 11, map, fall: [foot[0], foot[1], 0.72] }); group.add(water.mesh);
  // ---- 滝・しぶき・虹
  const fall = createFall(inside, foot, map); own.push(...fall.own); group.add(fall.sheet, fall.mist);
  // ---- 空
  const sky = ctx.noSky ? null : createSky(ctx, { kind: 'waterside', seed: 22 }); if (sky) group.add(sky.group);

  for (const [m, d] of casts) pipe.cast(m, d);
  let time = 0, tileT = 0, gemT = 0, open = 0, gem = 0;
  const statics = []; // 当たりの球。大岩1つを1〜3個で近似する
  for (const o of rocks3) { if (Math.hypot(o.x, o.z) - o.r > 11.5) continue; statics.push({ x: o.x, y: o.y, z: o.z, r: o.r * 0.93 }); if (o.r > 1.1) { const a = Math.atan2(-o.z, -o.x); statics.push({ x: o.x + Math.cos(a + 0.8) * o.r * 0.42, y: o.y - o.r * 0.3, z: o.z + Math.sin(a + 0.8) * o.r * 0.42, r: o.r * 0.66 }, { x: o.x + Math.cos(a - 0.8) * o.r * 0.42, y: o.y - o.r * 0.3, z: o.z + Math.sin(a - 0.8) * o.r * 0.42, r: o.r * 0.66 }); } }

  return {
    hasSky: !!sky, id: 'waterside', light: LIGHT, ground, water: LEVEL, pals: [4, 3, 5], start: { x: 0, z: 8.2, yaw: 0 }, gate: { x: 0, z: -9.5, rotY: 0 }, path: { points: PATH, width: 1.15, tiles: 48 },
    rocks, statics, group, splash: water.splash, waterPart: water,
    walkable: (x, z) => { if (edge(x, z) > 0.9 || Math.hypot(x, z) > 10.4) return false; if (Math.hypot(x - foot[0], z - foot[1]) < 1.0) return false; const y = Math.max(ground.h(x, z), LEVEL); for (const o of rocks3) if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.b + 0.35) ** 2 && (depthIn(o, x, y + 0.35, z) < 1.3 || depthIn(o, x, y + 1.0, z) < 1.25)) return false; return true; },
    update(dt, t) {
      time += dt; open += (tileT - open) * (1 - Math.exp(-dt * 1.6)); gem += (gemT - gem) * (1 - Math.exp(-dt * 0.9)); uOpen.value = open * 1.06; water.uniforms.uGlit.value = gem; fall.uGem.value = gem;
      water.update(dt, t); sky?.update?.(dt, t);
    },
    progress(tiles01, gems01) { tileT = clamp(tiles01, 0, 1); gemT = clamp(gems01, 0, 1); },
    semantics() {
      const L = [], it = (id, type, position, r, h, interact = 'none', collision = 'none', movable = false) => L.push({ id, type, position, bounds: [[position[0] - r, position[1], position[2] - r], [position[0] + r, position[1] + h, position[2] + r]], movable, interact, collision });
      it('ground', 'ground', [0, 0, 0], HALF, 3, 'walk', 'ground');
      rocks3.forEach((o, i) => L.push({ id: `boulder${i}`, type: 'boulder', position: [o.x, o.y, o.z], bounds: [[o.x - o.b, o.y - o.b, o.z - o.b], [o.x + o.b, o.y + o.b, o.z + o.b]], movable: false, interact: 'none', collision: statics.some((s) => s.x === o.x && s.z === o.z) ? 'solid' : 'none' }));
      const bin = (list, size, type, h) => { const m = new Map(); for (const q of list) { const k = `${Math.floor(q.x / size)}_${Math.floor(q.z / size)}`; (m.get(k) || m.set(k, []).get(k)).push(q); } for (const [k, a] of m) { const xs = a.map((q) => q.x), zs = a.map((q) => q.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), y = a[0].y ?? LEVEL; L.push({ id: `${type}${k}`, type, count: a.length, position: [(x0 + x1) / 2, y, (z0 + z1) / 2], bounds: [[x0, y, z0], [x1, y + h, z1]], movable: false, interact: 'none', collision: 'none' }); } };
      bin(stones, 2, 'pebbles', 0.2); tufts.forEach((q, i) => it(`${q.type}${i}`, q.type, [q.x, q.y, q.z], q.r, q.h)); bin(flowers.filter((f) => f.kind < 5), 1.5, 'flowers', 0.2); flowers.filter((f) => f.kind === 5).forEach((q, i) => it(`lily${i}`, 'lily', [q.x, q.y, q.z], q.r, 0.1)); pads.forEach((q, i) => it(`pad${i}`, 'lilypad', [q.x, LEVEL, q.z], q.r, 0.03));
      L.push({ id: 'water', type: 'water', position: [0, LEVEL, 0], bounds: water.bounds, movable: false, interact: 'splash', collision: 'none' }); it('waterfall', 'waterfall', [FALL.x, LEVEL, FALL.z], 0.8, FALL.top); it('mist', 'mist', [foot[0], LEVEL, foot[1]], 1.1, 1.2); it('rainbow', 'rainbow', [foot[0], LEVEL, foot[1]], 1.5, 2);
      if (sky?.semantics) L.push(...sky.semantics()); return L;
    },
    counts: { stones: stones.length, tufts: tufts.length, flowers: flowers.length, pads: pads.length },
    dispose() { for (const [m] of casts) pipe.uncast(m); for (const o of own) o.dispose?.(); water.dispose(); sky?.dispose?.(); U.uWater.value = oldWater; group.clear(); },
  };
}

// 小石の色：青灰・あたたかい灰・乳色・うす緑・少しだけ赤みのある石
const PEB = /* glsl */ `vec3 pebCol(float a, float b){ vec3 c=a<.34?{oklch(.62,.026,238)}:a<.56?{oklch(.70,.026,75)}:a<.72?{oklch(.55,.028,255)}:a<.84?{oklch(.80,.022,90)}:a<.93?{oklch(.65,.022,150)}:{oklch(.66,.042,42)}; return c*mix(.76,1.18,b); }`;

// 丸い小石をしきつめた、継ぎ目のない2枚（1枚目 rg=傾き, b=高さ／2枚目 石の色の平方根）
const PEBC = [[0.61, 0.018, 235, 0.3], [0.68, 0.032, 76, 0.6], [0.53, 0.02, 250, 0.72], [0.77, 0.03, 86, 0.86], [0.63, 0.028, 150, 0.93], [0.65, 0.044, 50, 1]];
function pebbleTexture(N = 512) {
  const r = rng(4711), H = new Float32Array(N * N), T = new Float32Array(N * N), C = new Uint8Array(N * N * 4), n0 = 1500, wrap = (v) => ((v % N) + N) % N;
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k++) { const v = 0.05 + 0.05 * vnoise((x / N) * 97, (y / N) * 97, 0, 1), c = oklch(0.6 + v * 0.6, 0.032, 78); for (let q = 0; q < 3; q++) C[k * 4 + q] = Math.sqrt(c[q]) * 255; C[k * 4 + 3] = 255; T[k] = v; }
  for (let i = 0; i < n0; i++) {
    const R0 = 0.0085 + 0.03 * Math.pow(1 - i / n0, 2.2); let x, y, ok = false;
    for (let t = 0; t < 14 && !ok; t++) { x = r() * N; y = r() * N; ok = true; for (let a = 0; a < 7 && ok; a++) { const q = a ? R0 * N * 0.62 : 0, A = a * 1.047; if (H[wrap((y + Math.sin(A) * q) | 0) * N + wrap((x + Math.cos(A) * q) | 0)] > 0) ok = false; } } if (!ok) continue;
    const a = r.range(0, 3.14), ca = Math.cos(a), sa = Math.sin(a), rx = R0 * r.range(0.98, 1.25), ry = R0 * r.range(0.72, 0.98), pw = r.range(2, 2.7), p1 = r.range(0, 6), hh = Math.min(1, 0.35 + R0 * 17), kc = r(), pc = PEBC.find((q) => kc <= q[3]), dl = r.range(-0.07, 0.06), sp = r() < 0.3 ? 0.05 : 0.02, w = Math.ceil(rx * N * 1.2), sx = r.range(-0.3, 0.3), sy = r.range(-0.3, 0.3), se = r.int(99);
    for (let j = -w; j <= w; j++) for (let i2 = -w; i2 <= w; i2++) {
      const u = (i2 * ca + j * sa) / N / rx, v = (-i2 * sa + j * ca) / N / ry, an = Math.atan2(v, u), q = (Math.pow(Math.abs(u), pw) + Math.pow(Math.abs(v), pw)) * (1 + 0.1 * Math.sin(an * 2 + p1) + 0.07 * Math.sin(an * 3 + p1 * 2)); if (q >= 1) continue;
      const h = hh * Math.pow(1 - q, 0.55) * (1 + sx * u + sy * v), k = wrap((y | 0) + j) * N + wrap((x | 0) + i2); if (h < H[k]) continue;
      H[k] = h; T[k] = 0.1 + h * 0.9; const no = vnoise(u * 3 + se, v * 3, 1.5, 9) * 0.05 + vnoise(u * 11 + se, v * 11, 1.5, 9) * sp, c = oklch(pc[0] + dl + no, pc[1], pc[2]); for (let g = 0; g < 3; g++) C[k * 4 + g] = Math.sqrt(c[g]) * 255;
    }
  }
  const d = new Uint8Array(N * N * 4), at = (x, y) => T[(y & (N - 1)) * N + (x & (N - 1))], b = (v) => clamp(Math.round(v * 127.5 + 127.5), 0, 255);
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k++) { const gx = (at(x + 1, y) - at(x - 1, y)) * 5.5, gy = (at(x, y + 1) - at(x, y - 1)) * 5.5, l = Math.sqrt(1 + gx * gx + gy * gy); d[k * 4] = b(-gx / l); d[k * 4 + 1] = b(-gy / l); d[k * 4 + 2] = clamp(T[k], 0, 1) * 255; d[k * 4 + 3] = 255; }
  const tx = (data) => { const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }, t = tx(d); t.userData.col = tx(C); return t;
}

// ---- 滝：落ち口からなめらかに曲がり、中ほどの岩で一度ひろがって、もう一度やさしく落ちる
function createFall(inside, foot, map) {
  const own = [], uGem = { value: 0 }, D = [FALL.dx, FALL.dz], S = [-FALL.dz, FALL.dx], r = rng(909);
  const P = [], A = [], K = [], I = []; // 位置 / 前向きのふくらみ / (横 -1..1, 流れた時間, 種, 濃さ)
  // 流れの道すじを、速さといっしょにたどる
  const topAt = (f, side) => { const x = FALL.x + D[0] * f + S[0] * side, z = FALL.z + D[1] * f + S[1] * side; let y = 3.4; while (y > 0.6 && !inside(x, y, z, 1.01)) y -= 0.02; return y; };
  const line = (lx, seed, side) => {
    const L = [], dt = 0.024; let f = -1.5, y = topAt(f, side) + 0.035, vy = 0, st = 0, v = 0.6; const mid = FALL.mid + 0.09 * Math.sin(seed * 3 + lx * 5), midF = 0.6 + 0.1 * Math.sin(lx * 5 + seed * 2);
    for (let i = 0; i < 190; i++) {
      L.push([f, y, i * dt]);
      if (st === 0) { f += v * dt; const q = topAt(f, side) + 0.035; if (q < y - 0.05 && f > -0.7 || f > 0.1) { st = 1; vy = 0.15; } else y = mix(y, Math.max(q, y - 0.03), 0.5); }
      else if (st === 1) { vy += 5.6 * dt; f += v * 0.8 * dt; y -= vy * dt; if (y < mid) { st = 2; vy = 0.35; } } else if (st === 2) { f += 0.85 * dt; y -= vy * dt * 0.6; if (f > midF) { st = 3; vy = 0.35; } } else { vy += 5.6 * dt; f += 0.42 * dt; y -= vy * dt; if (y < -0.03) break; }
    }
    return L;
  };
  const sheet = (cx, w0, w1, seed, off, dens, NU, NV) => {
    const o = P.length / 3; for (let i = 0; i <= NU; i++) {
      const u = (i / NU) * 2 - 1, L = line(u, seed, cx + u * w0); let fmax = -9; for (let j = 0; j <= NV; j++) {
        const t = (j / NV) * (L.length - 1), a = L[t | 0], b = L[Math.min(L.length - 1, (t | 0) + 1)], q = t % 1, f = mix(a[0], b[0], q), y = mix(a[1], b[1], q), tm = mix(a[2], b[2], q), dn = clamp((L[0][1] - 0.12 - y) / FALL.top, 0, 1), sp = smooth(0.35, 0.62, dn);
        const w = mix(w0, w1, sp) * (1 + 0.06 * Math.sin(y * 4 + seed)), side = cx * mix(1, 1.35, sp) + u * w, bul = 0.085 * (1 - u * u) + off; let x = FALL.x + D[0] * (f + bul) + S[0] * side, z = FALL.z + D[1] * (f + bul) + S[1] * side;
        for (let g = 0; g < 90 && y > 0.02 && inside(x, y, z, 1.03); g++) { x += D[0] * 0.02; z += D[1] * 0.02; }
        { const F = (x - FALL.x) * D[0] + (z - FALL.z) * D[1]; if (F < fmax) { x += D[0] * (fmax - F); z += D[1] * (fmax - F); } else fmax = F; }
        P.push(x, y, z); K.push(u, tm, seed, dens * smooth(0, 0.12, j / NV)); A.push(dn);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = o + i * (NV + 1) + j; I.push(a, a + 1, a + NV + 1, a + 1, a + NV + 2, a + NV + 1); }
  };
  sheet(0, 0.36, 0.46, 1.3, -0.03, 0.8, 20, 52); sheet(0.07, 0.17, 0.27, 2.7, 0.05, 0.8, 10, 48); sheet(-0.4, 0.08, 0.15, 4.1, 0.01, 0.75, 6, 46); sheet(0.41, 0.05, 0.12, 5.9, 0.02, 0.7, 6, 46); sheet(-0.18, 0.08, 0.12, 7.3, 0.09, 0.8, 6, 46);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(A), 1)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(K), 4)); g.setIndex(I); g.computeVertexNormals();
  const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const m = mat({
    ...blend, side: THREE.DoubleSide, uniforms: { uDir: { value: new THREE.Vector3(D[0], 0, D[1]) } },
    vs: `in float aD; in vec4 aK; uniform float uTime; uniform vec3 uDir; uniform sampler3D tNoise; out vec3 vW,vN; out vec4 vK; out float vD;
      void main(){ float f=aK.y-uTime*.8; vec4 n=textureLod(tNoise,vec3(aK.x*.11+aK.z*.37,f*.16,aK.z*.21),0.)*2.-1., e=textureLod(tNoise,vec3(aK.x*.26,f*.3,aK.z*.5+.3),0.)*2.-1.; float a=smoothstep(.02,.3,aD);
        vW=position+uDir*(n.a*.07+e.a*.04)*a+vec3(-uDir.z,0.,uDir.x)*(n.r*.05*aK.x+e.b*.02)*a; vN=normalize(normal*sign(dot(normal,uDir)+.2*normal.y+1e-4)+vec3(-uDir.z,0.,uDir.x)*(n.r*.5+e.r*.6+aK.x*.55)); vK=aK; vD=aD; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: `in vec3 vW,vN; in vec4 vK; in float vD;
      void main(){ vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N; float f=vK.y-uTime*.8;
        vec4 a=nz(vec3(vK.x*.2*(1.+.5*vD)+vK.z,f*.11,vK.z*.3)), b=nz(vec3(vK.x*.62+vK.z*2.,f*.24,.4+vK.z)), c=nz(vec3(vK.x*1.5+vK.z,f*.7,.8+uTime*.05)); 
        float th=nz(vec3(vK.x*2.3+vK.z*1.7,f*.09,.6)).a, st=a.a*.6+b.a*.75+c.a*.45+th*.5*(1.-.5*vD), ed=1.-smoothstep(.35+a.b*.5+b.a*.25,1.,abs(vK.x)+c.a*.28+th*.2); float al=vK.w*ed*smoothstep(-.42,.35,st+vD*.3-.02);
        float foam=smoothstep(.0,.6,st+vD*.3)*(.4+.6*vD)+smoothstep(.14,.0,vW.y)*.5+smoothstep(.2,.02,abs(vW.y-${FALL.mid.toFixed(2)}+.03+a.a*.08))*.4; foam=sat(foam);
        N=normalize(N+vec3(a.r,b.g*.4,a.b)*.5); float F=.03+.97*pow(1.-sat(dot(N,V)),5.); vec3 L=sunAt(vW+uSun*.35,N); vec3 am=ambient(normalize(N+vec3(0.,.6,0.)));
        vec3 clear={oklch(.80,.04,200)}, white={oklch(.95,.016,215)}; vec3 k=mix(clear,white,foam); vec3 col=k*(am*.8+L*(.16+.12*sat(dot(N,uSun))+.3*pow(sat(dot(-V,uSun)*.5+.5),4.)));
        vec3 R=reflect(-V,N); float sp=pow(sat(dot(normalize(uSun+V),N)),90.)*1.8+pow(sat(dot(normalize(uSun+V),normalize(N+c.xyz*.5))),400.)*7.; al=sat(al*mix(.42,.92,foam)); vec3 o=col*al+(envAt(R,.12)*F*.8+L*sp*.16)*ed*vK.w; al=max(al,F*ed*.6); oC=vec4(fogged(o/max(al,.03),vW)*al,al); }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'waterfall'; mesh.userData.sem = { one: 'waterfall' }; mesh.frustumCulled = false; mesh.renderOrder = 6; own.push(g, m);

  // 霧・しずく・虹：カメラを向く小さな面を1回で描く。iS = (種類, 大きさ, 位相, 速さ)
  const iP = [], iS = []; const add = (x, y, z, ...s) => { iP.push(x, y, z); iS.push(...s); }, mx = FALL.x + D[0] * 0.66, mz = FALL.z + D[1] * 0.66;
  for (let i = 0; i < 26; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r()) * 0.85; add(foot[0] + Math.cos(a) * q, 0.12 + r() * 0.2, foot[1] + Math.sin(a) * q, 0, r.range(0.35, 0.75), r(), r.range(0.07, 0.13)); }
  for (let i = 0; i < 6; i++) add(mx + S[0] * r.range(-0.5, 0.5), FALL.mid + 0.05, mz + S[1] * r.range(-0.5, 0.5), 0, r.range(0.2, 0.36), r(), r.range(0.1, 0.18));
  for (const [x, z, w, y] of [[-3.6, -5.8, 1.7, 0.3], [-5.6, -7.6, 2.0, 0.95], [2.2, -7.9, 1.5, 0.45], [-2.6, -8.3, 1.8, 0.6], [7.0, -3.6, 1.5, 0.6], [-7.2, -6.6, 1.9, 1.2], [1.6, -11.6, 2.6, 1.0], [-4.2, -12.2, 2.8, 1.2], [3.2, -5.4, 1.3, 0.2]]) add(x, y, z, 3, w, r(), 0.03);
  for (let i = 0; i < 110; i++) { const low = i < 78, u = r.range(-0.55, 0.55); add((low ? foot[0] : mx) + S[0] * u, low ? 0 : FALL.mid, (low ? foot[1] : mz) + S[1] * u, 1, r.range(0.006, 0.014), r(), r.range(1.1, 1.9)); }
  add(foot[0] - 0.15, -0.35, foot[1] + 0.55, 2, 1.9, 0, 0);
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(iP), 3)); q.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(iS), 4)); q.instanceCount = iP.length / 3;
  const mm = mat({
    ...blend, uniforms: { uGem, tG: { value: map } },
    vs: `in vec3 iP; in vec4 iS; uniform float uTime,uGem; out vec2 vU; out vec3 vW; out vec3 vS;
      void main(){ vU=position.xy; vec3 X=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x), Y=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y); float l=fract(uTime*iS.w+iS.z), r=iS.y, h=fract(iS.z*91.7)*6.283; vec3 c=iP; float a=0.;
        if(iS.x<.5){ c+=vec3(cos(h)*.45,.55,sin(h)*.45)*l*(.4+r); r*=.6+.8*l; a=sin(l*3.1416)*.085; }
        else if(iS.x<1.5){ float t=l*.62; vec2 d=vec2(cos(h),sin(h))*(.25+.5*fract(iS.z*37.)); c+=vec3(d.x*t,(1.05+.7*fract(iS.z*13.))*t-3.4*t*t,d.y*t); r*=1.-.4*l; a=.8*smoothstep(1.,.75,l); }
        else if(iS.x<2.5){ Y=vec3(0.,1.,0.); X=normalize(vec3(X.x,0.,X.z)); a=uGem; }
        else { Y=vec3(0.,.3,0.); X=normalize(vec3(X.x,0.,X.z)); c.x+=sin(uTime*.05+h)*.6; a=.14*smoothstep(1.5,4.,distance(c,cameraPosition)); }
        vW=c+(X*position.x+Y*position.y)*r; vS=vec3(iS.x,a,iS.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); if(a<.002) gl_Position=vec4(2.,2.,2.,1.); }`,
    fs: `in vec2 vU; in vec3 vW,vS; uniform sampler2D tG;
      void main(){ float r=length(vU); if(vS.x<.5||vS.x>2.5){ float k=max(0.,1.-r*r); k*=k; vec4 n=nz(vec3(vU*.12+vS.z*3.,uTime*.02)); float a=k*vS.y*(1.+.8*n.a); float gh=max(texture(tG,vW.xz/${(HALF * 2).toFixed(1)}+.5).r,0.); a*=smoothstep(0.,vS.x>2.5?.45:.22,vW.y-gh); vec3 c={oklch(.95,.02,205)}*(ambient(vec3(0.,1.,0.))*.75+uSunCol*.24); if(vS.x>2.5) c=mix(uFogCol,uFogSun,.45); oC=vec4(fogged(c,vW)*a,a); }
        else if(vS.x<1.5){ float a=smoothstep(1.,.35,r)*vS.y; vec3 c={oklch(.94,.02,210)}*(ambient(vec3(0.,1.,0.))*.8+uSunCol*.3); c+=uSunCol*smoothstep(.45,.0,length(vU-vec2(-.3,.35)))*.5; oC=vec4(c*a*.75,a*.6); }
        else { // 虹：外から赤、内へ紫。ごくうすく、上のほうだけ
          float x=(r-.80)/.15; if(x<-.3||x>1.3||vU.y<0.) discard; vec3 c=exp(-pow(vec3(x-.80,x-.50,x-.20)/vec3(.22,.21,.22),vec3(2.)))*vec3(1.,.86,1.05); c+=vec3(.3,.0,.12)*exp(-pow((x-.02)/.1,2.)); float a=smoothstep(.12,.55,vU.y)*smoothstep(1.,.75,abs(vU.x))*vS.y*(.8+.2*sin(uTime*.6)); oC=vec4(c*a*.115,0.); } }`,
  });
  const mist = new THREE.Mesh(q, mm); mist.name = 'mist'; mist.userData.sem = { one: ['mist', 'rainbow'] }; mist.frustumCulled = false; mist.renderOrder = 7; own.push(q, mm);
  return { sheet: mesh, mist, uGem, own };
}
