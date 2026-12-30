// 段階1「ひだまりの谷」：朝いちばんの日がさす、黄土色の砂岩の小さな谷
import * as THREE from 'three';
import { mat } from './shared.js';
import { oklch, mul, withColors } from './color.js';
import { staticRockMaterial, staticDepth } from './minerals.js';
import { makeGround } from '../core/ground.js';
import { makeRock, computeNormals } from '../core/rockshape.js';
import { rng, fbm, vnoise, smooth, clamp, mix } from '../core/rng.js';
import { createGrass, createFlowers, createFluff } from './plants.js';
import { createSky } from './sky.js';

const HALF = 18;
export const LIGHT = {
  sun: [-0.31, 0.6, -0.62], sunCol: mul(oklch(0.93, 0.072, 78), 6.6),
  amb: [mul(oklch(0.74, 0.045, 262), 0.74), mul(oklch(0.80, 0.055, 80), 0.8), mul(oklch(0.84, 0.055, 248), 1.0), mul(oklch(0.70, 0.065, 72), 0.66), mul(oklch(0.76, 0.042, 268), 0.8), mul(oklch(0.84, 0.055, 80), 0.85)],
  fogCol: oklch(0.87, 0.035, 236), fogSun: mul(oklch(0.95, 0.07, 84), 1.4), fog: [0.0105, 0, 0.13, 0], ex: 0.82,
};
// 道。奥の曲がりが、窓の色の光（1.7, −6 あたり）の上を通る
const PATH = [[0, 6.4], [-0.6, 4.8], [-1.05, 3.0], [-0.85, 1.1], [0, -0.9], [1.05, -2.8], [1.7, -4.6], [1.7, -6.1], [0.95, -7.5], [0, -8.4]];
function curve(P, n = 100) {
  const o = [], m = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * m, k = Math.min(m - 1, t | 0), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(m, k + 2)];
    o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)));
  }
  return o;
}
const PL = curve(PATH);
function near(x, z) { let d = 1e9, k = 0; for (let i = 0; i < PL.length; i++) { const p = PL[i], q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; k = i; } } return [Math.sqrt(d), k / (PL.length - 1)]; }
const pathD = (x, z) => near(x, z)[0];

// 岩壁の岩（先に地面なしの高さで置く）[x, z, 半径, 縦の比, 横の比, 向き, 沈み(半径の割合), 種, 細かさ, 高さの指定]
const WALL = [
  // 左の壁（高い。日かげの面がこちらを向く）
  [-10.6, -6.4, 2.7, 1.35, 1.15, 0.3, 0.30, 11, 4], [-11.6, -2.2, 3.1, 1.5, 1.1, 1.2, 0.30, 12, 5], [-11.0, 2.4, 2.6, 1.15, 1.2, 2.0, 0.30, 13, 4], [-9.9, 6.6, 2.2, 1.0, 1.25, 0.7, 0.32, 14, 4],
  [-8.55, -4.2, 1.25, 0.95, 1.2, 0.4, 0.35, 15, 4], [-8.9, 0.4, 1.35, 0.8, 1.3, 1.9, 0.38, 16, 4], [-8.35, 4.4, 0.95, 0.75, 1.3, 0.2, 0.40, 17, 3], [-12.6, -4.6, 2.6, 1.0, 1.3, 0.9, 0, 18, 4, 5.0],
  // 右の壁（日のあたる面がこちらを向く）
  [10.4, -7.2, 2.5, 1.2, 1.2, 2.6, 0.30, 21, 4], [11.8, -3.4, 3.0, 1.2, 1.15, 0.2, 0.30, 22, 5], [11.0, 0.9, 2.5, 1.55, 1.05, 1.3, 0.28, 23, 5], [10.6, 5.2, 2.4, 1.0, 1.25, 2.2, 0.30, 24, 4],
  [8.9, -5.0, 1.2, 0.85, 1.3, 1.0, 0.38, 25, 4], [8.7, -0.9, 1.0, 0.8, 1.25, 2.9, 0.38, 26, 4], [8.6, 3.1, 1.3, 0.9, 1.2, 0.6, 0.36, 27, 4], [12.4, -1.2, 2.2, 0.9, 1.3, 0.4, 0, 28, 4, 4.8],
  // 奥（門の両わきは空ける）
  [-7.4, -10.4, 2.0, 1.2, 1.15, 1.5, 0.30, 31, 4], [7.5, -11.0, 2.0, 1.35, 1.1, 0.8, 0.30, 32, 4], [-5.1, -11.3, 0.95, 0.85, 1.25, 0.4, 0.36, 33, 3], [5.2, -10.6, 0.8, 0.8, 1.2, 2.1, 0.38, 34, 3],
  [-11.5, -13.0, 3.3, 1.5, 1.1, 2.4, 0.3, 35, 4], [12.0, -13.4, 3.2, 1.6, 1.1, 1.1, 0.3, 36, 4],
  // うしろ（ふり向いた時）
  [-6.8, 10.6, 2.2, 1.0, 1.2, 0.5, 0.32, 41, 4], [-2.4, 12.6, 2.4, 0.9, 1.3, 1.7, 0.32, 42, 4], [2.6, 12.4, 2.1, 1.05, 1.25, 2.7, 0.32, 43, 4], [7.0, 10.0, 2.3, 1.15, 1.15, 0.1, 0.32, 44, 4], [-4.3, 9.9, 0.8, 0.75, 1.3, 1.2, 0.4, 45, 3], [4.6, 9.8, 0.9, 0.8, 1.2, 2.3, 0.4, 46, 3],
];
// 坂の高さ：中央がいちばん低いU字、奥ほどわずかに高い。外は急に上がって岩壁へ
function height0(x, z) {
  const [d] = near(x, z), r = Math.hypot(x * 0.98, z), n1 = fbm(x * 0.3, 1.7, z * 0.3, 3, 3), n2 = vnoise(x * 1.05, 3.3, z * 1.05, 8), away = smooth(0.8, 2.8, d);
  const gap = smooth(-7.6, -9.6, z) * (1 - smooth(4.0, 6.2, Math.abs(x)));   // 門のまわりは開ける
  let h = 0.021 * (8.4 - clamp(z, -10, 11)) + 0.034 * Math.max(0, d - 1.15) ** 1.72 * (1 - gap * 0.85) + away * (0.13 * n1 * (1 - gap * 0.6) + 0.035 * n2);
  h += 1.5 * smooth(9.8, 13.4, r) * (1 - gap) * (1 + 0.5 * n1) - 2.6 * smooth(13.4, 18, r) - gap * 0.75 * smooth(-10.6, -13.5, z);
  return h;
}
// 地層のかたい層（出っぱる）・やわらかい層（へこむ）。全部の岩で共通なので、横のしまがそろう
const LAY = (() => { const r = rng(515), L = []; let y = -3, hard = 1; while (y < 13) { const t = hard ? r.range(0.45, 1.25) : r.range(0.16, 0.5); L.push([y, hard ? r.range(0.45, 1) : r.range(-1, -0.35)]); y += t; hard = !hard; } return L; })();
const prof = (y) => { let k = 0; while (k < LAY.length - 2 && LAY[k + 1][0] < y) k++; const a = LAY[k], b = LAY[k + 1]; return mix(a[1], b[1], smooth(b[0] - 0.13, b[0], y)) + 0.12 * vnoise(3.7, y * 4, 1.3, 51); };
const DIP = (x, z) => 0.075 * x - 0.03 * z;                                                       // 地層のわずかな傾き
const RAD = { S: 0.34, M: 0.6, L: 0.95 };

export function createStage(ctx) {
  const { pipe } = ctx, group = new THREE.Group(); group.name = 'valley';
  const own = [], casts = [], keep = (o) => { own.push(o); return o; };

  // ---- 岩壁の岩の形
  const eul = new THREE.Euler(), M4 = new THREE.Matrix4();
  const wall = WALL.map(([x, z, r, sy, sx, rot, sink, seed, level, top]) => {
    const q = rng(seed * 7 + 1), s = makeRock(seed * 13 + 5, { radius: r, scale: [sx, sy, 1], planes: 11 + q.int(5), rough: 0.06, level, round: 0.04 });
    M4.makeRotationFromEuler(eul.set(q.range(-0.1, 0.1), rot, q.range(-0.1, 0.1))); const e = M4.elements, m = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]];
    return { x, z, y: top ?? height0(x, z) + r * sy * (0.92 - sink), r, s, m, b: s.bound * 1.12, seed, sy, sx };
  });
  const depthIn = (o, x, y, z) => {
    const a = x - o.x, b = Math.max(y - o.y, -0.12 * o.r), c = z - o.z; if (a * a + b * b + c * c > o.b * o.b) return 9; // 中心より下は柱のように真下へのびる
    const m = o.m, u = (a * m[0] + b * m[1] + c * m[2]) / o.s.sc[0], v = (a * m[3] + b * m[4] + c * m[5]) / o.s.sc[1], w = (a * m[6] + b * m[7] + c * m[8]) / o.s.sc[2], l = Math.hypot(u, v, w) || 1e-4;
    return l / o.s.R(u / l, v / l, w / l);
  };
  const inside = (x, y, z, k = 1, not = null) => { for (const o of wall) if (o !== not && depthIn(o, x, y, z) < k) return true; return false; };
  const wallD = (x, z) => { let d = 9; for (const o of wall) { const a = Math.hypot(o.x - x, o.z - z); if (a < o.b + 2.5) { const y = height0(x, z), k = depthIn({ ...o, b: 99 }, x, y, z); d = Math.min(d, (k - 1) * o.r); } } return d; };
  const occl = (x, y, z, nx, ny, nz, not) => { let k = 1; for (const o of wall) { if (o === not) continue; const a = o.x - x, b = o.y - y, c = o.z - z, d2 = a * a + b * b + c * c, r = o.r * 0.95; if (d2 > r * r * 14) continue; const d = Math.sqrt(d2) + 1e-4, f = Math.max(0, (a * nx + b * ny + c * nz) / d + 0.3) / 1.3; k *= 1 - 0.8 * f * Math.min(1, (r * r) / d2); } return k; };

  // ---- 地面。岩の根もとには砂がたまって、すそが少し上がる
  const skirt = new Map(), key = (x, z) => `${Math.round(x * 100)}_${Math.round(z * 100)}`;
  const ground = makeGround((x, z) => { const w = Math.hypot(x, z) > 6.5 ? wallD(x, z) : 9; skirt.set(key(x, z), w); return height0(x, z) + 0.26 * Math.exp(-Math.max(0, w) / 0.42) * smooth(-0.5, 0.1, w); }, HALF, 144);

  // ---- 割れる岩の並び。egg の列は、左の坂を奥の高い方から手前へ下る／右は L から手前の S へ
  const rocks = [
    { x: -5.7, z: -5.3, size: 'L', egg: true }, { x: -5.15, z: -2.7, size: 'M', egg: true }, { x: -4.1, z: -0.4, size: 'M', egg: true }, { x: -2.85, z: 1.75, size: 'M', egg: false },
    { x: 4.75, z: -1.5, size: 'M', egg: true }, { x: 2.75, z: 2.35, size: 'L', egg: true }, { x: 1.95, z: 4.75, size: 'S', egg: false },
    { x: -2.0, z: -3.6, size: 'S', egg: false }, { x: 4.6, z: -5.6, size: 'S', egg: false }, { x: -4.2, z: 4.6, size: 'S', egg: false }, { x: 5.3, z: 1.6, size: 'S', egg: false },
  ];
  const clear = (x, z, r) => rocks.every((q) => Math.hypot(q.x - x, q.z - z) > RAD[q.size] * 1.12 + r) && !(Math.abs(x) < 2.9 + r && Math.abs(z + 9.5) < 0.8 + r);

  // ---- 草のこさ（0..1）。地面の色と草の株が同じ関数を使うので、必ずなじむ
  const dens = (x, z) => {
    const d = pathD(x, z), n = fbm(x * 0.27 + 4, 6.1, z * 0.27, 3, 61), m = vnoise(x * 0.9, 2.2, z * 0.9, 62), r = Math.hypot(x, z);
    let k = smooth(1.25, 3.1, d + 0.75 * m) * smooth(-0.16, 0.14, n + 0.14 * m + 0.02); // 道ばたはまばら、所々に砂地
    k = Math.max(k, 0.8 * smooth(0.2, 0.42, vnoise(x * 0.6 + 7, 9, z * 0.6, 63)) * smooth(1.0, 1.7, d));
    return clamp(k * (1 - 0.7 * smooth(13, 16, r)), 0, 1);
  };

  // ---- 岩壁の網（見えない面は捨てて1つにまとめる）
  {
    const eyes = [[0, 1.8, 8.4], [-6.6, 2.2, 3], [-6.4, 2.2, -5], [0, 1.9, -8], [6.4, 2, 4], [6.6, 2.2, -4.5], [0, 1.6, 0], [-3, 1.7, 7.5], [3.5, 1.7, 7.5]];
    const P = [], N = [], A = [], C = [], I = [];
    for (const o of wall) {
      const { pos, idx } = o.s, n = pos.length / 3, wp = new Float32Array(n * 3), wn = new Float32Array(n * 3), hid = new Uint8Array(n), m = o.m, map = new Int32Array(n).fill(-1), q = rng(o.seed), amp = Math.min(0.3, 0.11 * o.r + 0.02), tint = [q.range(-1, 1), q.range(-1, 1)];
      const J = [0, 1, 2].map(() => { const a = q.range(0, 3.14); return [Math.cos(a), Math.sin(a), q.range(-0.5, 0.5) * o.r, q.range(0.07, 0.13)]; }); // 縦の割れ目
      for (let i = 0; i < n; i++) {
        const a = pos[i * 3], b = pos[i * 3 + 1], c = pos[i * 3 + 2]; let X = a * m[0] + b * m[3] + c * m[6]; const Y = a * m[1] + b * m[4] + c * m[7]; let Z = a * m[2] + b * m[5] + c * m[8]; const yn = Math.min(0, Y / (o.r * o.sy) + 0.05), fl = (1 + 0.16 * yn * yn) / Math.sqrt(Math.max(0.14, 1 - yn * yn)); X *= fl; Z *= fl;
        const l = Math.hypot(X, Z) + 1e-4, wy = o.y + Y + DIP(o.x + X, o.z + Z), k = prof(wy) + 0.3 * vnoise((o.x + X) * 0.9, wy * 1.6, (o.z + Z) * 0.9, 53), side = smooth(0.12, 0.5, l / (Math.hypot(X, Y, Z) + 1e-4)); let push = amp * smooth(-0.6, 0.7, k) * 1.8 - amp;
        for (const j of J) { const u = X * j[0] + Z * j[1] - j[2] + 0.12 * vnoise(Y * 1.3, o.seed, 0.5, 5); push -= 0.55 * amp * Math.exp(-((u / j[3]) ** 2)); }
        X += (X / l) * push * side; Z += (Z / l) * push * side; wp.set([o.x + X, o.y + Y, o.z + Z], i * 3);
      }
      computeNormals(wp, idx, wn);
      for (let i = 0; i < n; i++) { const x = wp[i * 3], y = wp[i * 3 + 1], z = wp[i * 3 + 2]; hid[i] = y < ground.h(x, z) - 0.08 || inside(x, y, z, 0.86, o) ? 1 : 0; }
      for (let t = 0; t < idx.length; t += 3) {
        const v = [idx[t], idx[t + 1], idx[t + 2]]; if (hid[v[0]] && hid[v[1]] && hid[v[2]]) continue;
        let seen = false; for (const e of eyes) if (v.some((k) => (e[0] - wp[k * 3]) * wn[k * 3] + (e[1] - wp[k * 3 + 1]) * wn[k * 3 + 1] + (e[2] - wp[k * 3 + 2]) * wn[k * 3 + 2] > -0.1)) { seen = true; break; }
        if (!seen) continue;
        for (const k of v) {
          if (map[k] < 0) {
            map[k] = P.length / 3; const x = wp[k * 3], y = wp[k * 3 + 1], z = wp[k * 3 + 2], g = y - ground.h(x, z), ny = wn[k * 3 + 1], pr = prof(y + DIP(x, z)), above = prof(y + 0.22 + DIP(x, z));
            P.push(x, y, z); N.push(wn[k * 3], ny, wn[k * 3 + 2]); C.push(clamp(g, -1, 4), tint[0], tint[1], pr);
            A.push(clamp(occl(x, y, z, wn[k * 3], ny, wn[k * 3 + 2], o) * mix(0.45, 1, smooth(-0.05, 0.9, g + 0.4 * Math.max(0, ny))) * (1 - 0.38 * smooth(0.05, 0.55, above - pr)) * (1 - 0.3 * smooth(0.1, -0.7, ny)), 0.12, 1));
          }
          I.push(map[k]);
        }
      }
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(A), 1)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(staticRockMaterial({ kind: 0, a: oklch(0.755, 0.056, 79), b: oklch(0.655, 0.056, 66), c: oklch(0.85, 0.042, 86) }, 2.1));
    // 地層を少し傾け、雨だれの筋・段の上の草・根もとの砂を足す
    m.vertexShader = m.vertexShader.replace('in float aAO;', 'in float aAO; in vec4 aC; out vec4 vG;').replace('vA=aAO;', 'vA=aAO; vG=aC;');
    m.fragmentShader = m.fragmentShader.replace('in float vA;', 'in float vA; in vec4 vG;').replace('outer(vW,vW,1.,1.,s);', () => withColors(`outer(vW+vec3(0.,.075*vW.x-.03*vW.z,0.),vW,1.,1.,s);
      { vec4 q=nz(vec3(vW.x*.33,vW.y*.045,vW.z*.33)), f=nz(vW*1.3); float up=smoothstep(.45,.85,gN.y+f.a*.18);
        s.alb*=mix(vec3(1.),vec3(1.10,1.0,.90),vG.y*.5+.0)*(1.+.10*vG.z); s.alb=mix(s.alb,s.alb*{oklch(.90,.045,62)}*1.2,smoothstep(.0,.5,-vG.w+f.a*.2)*.5); s.alb=mix(s.alb,{oklch(.86,.042,84)},smoothstep(.1,.7,vG.w+f.a*.25)*.22); { vec4 e=nz(vec3(vW.x*.05,(vW.y+.075*vW.x-.03*vW.z)*.62,vW.z*.05)+f.xyz*.006); float ln=(1.-smoothstep(.0,.045,abs(e.a-.05)))*smoothstep(-.3,.2,f.b+q.b)*(1.-up); s.alb*=1.-.5*ln; s.ao*=1.-.35*ln; s.N=normalize(s.N+vec3(0.,sign(e.a-.05)*ln*.5,0.)); }
        s.alb*=mix(1.,.74,smoothstep(.12,.5,q.a+f.a*.18)*(1.-up)*.8);
        float mo=up*smoothstep(-.05,.35,q.b+f.a*.45+.1); s.alb=mix(s.alb,mix({oklch(.55,.062,118)},{oklch(.70,.065,104)},f.a*.5+.5),mo*.62); s.rough=mix(s.rough,.95,mo);
        float sa=smoothstep(.42,.02,vG.x+f.a*.28)*smoothstep(-.2,.45,gN.y+.35); s.alb=mix(s.alb,{oklch(.77,.05,76)},sa*.8); }`));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'wall'; mesh.userData.sem = { in: ['boulder'] }; mesh.frustumCulled = false; group.add(mesh); casts.push([mesh, keep(staticDepth(THREE.DoubleSide))]);
  }

  // ---- 小石（立体）。坂のすそ・道のふち・岩壁の根もとに集まる
  const stones = [];
  {
    const base = [1, 2].map((l) => Array.from({ length: 8 }, (_, i) => makeRock(300 + i * 7, { radius: 1, scale: [1, 1, 1], planes: 8, rough: 0.06, level: l, round: 0.35 })));
    const r = rng(515), P = [], N = [], C = [], I = [];
    const put = (x, z, s) => {
      const y = ground.h(x, z), nr = s > 0.1 && Math.hypot(x, z - 3) < 6.5, b = base[nr ? 1 : 0][r.int(8)], sy = s * r.range(0.5, 0.8), sz = s * r.range(0.7, 1), a = r.range(0, 6.28), ca = Math.cos(a), sa = Math.sin(a), col = r(), cj = r(), n = b.pos.length / 3, map = new Int32Array(n).fill(-1), cy = y + sy * r.range(0.15, 0.4);
      for (let t = 0; t < b.idx.length; t += 3) {
        const v3 = [b.idx[t], b.idx[t + 1], b.idx[t + 2]]; if (v3.every((v) => b.pos[v * 3 + 1] < -0.35)) continue;
        for (const v of v3) {
          if (map[v] < 0) {
            map[v] = P.length / 3; const u = b.pos[v * 3] * s, w = b.pos[v * 3 + 2] * sz, h = b.pos[v * 3 + 1]; P.push(x + u * ca - w * sa, cy + h * sy, z + u * sa + w * ca);
            const nx = b.nrm[v * 3] / s, ny = b.nrm[v * 3 + 1] / sy, nz = b.nrm[v * 3 + 2] / sz, l = Math.hypot(nx, ny, nz); N.push((nx * ca - nz * sa) / l, ny / l, (nx * sa + nz * ca) / l); C.push(col, cj, clamp(0.45 + h * 0.8, 0.25, 1));
          }
          I.push(map[v]);
        }
      }
      stones.push({ x, y, z, s });
    };
    const ok = (x, z, s) => { const h = ground.h(x, z); return Math.hypot(x, z) < 12.5 && pathD(x, z) > 0.72 + s && clear(x, z, s) && !inside(x, h + 0.03, z, 1.02) && !stones.some((q) => Math.hypot(q.x - x, q.z - z) < (q.s + s) * 0.9); };
    // 大きめの石のまわりに小さい石がより添う「群れ」で置く
    for (let g = 0, tries = 0; g < 36 && tries < 900; tries++) {
      const atWall = r() < 0.4, o = wall[r.int(wall.length)], a = r.range(0, 6.28), cx = atWall ? o.x + Math.cos(a) * o.r * 1.25 : r.range(-8, 8), cz = atWall ? o.z + Math.sin(a) * o.r * 1.25 : r.range(-9, 8);
      const S = r.range(0.09, 0.24) * (atWall ? 1.35 : 1); if (Math.hypot(cx, cz) > 11.5 || !ok(cx, cz, S)) continue; put(cx, cz, S); g++;
      const m = 2 + r.int(5); for (let i = 0; i < m; i++) { const b = r.range(0, 6.28), d = S * r.range(1.15, 3.6), s = S * r.range(0.16, 0.5), x = cx + Math.cos(b) * d, z = cz + Math.sin(b) * d; if (ok(x, z, s)) put(x, z, s); }
    }
    for (let i = 0, k = 0; i < 1500 && k < 60; i++) { const x = r.range(-6, 6), z = r.range(-8, 8.4), s = r.range(0.022, 0.06); if (vnoise(x * 0.7, 4, z * 0.7, 91) > 0 && ok(x, z, s)) { put(x, z, s); k++; } }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(mat({
      vs: 'in vec3 aC; out vec3 vW,vN,vC; void main(){ vW=position; vN=normal; vC=aC; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fs: `in vec3 vW,vN,vC; void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); vec4 b=nz(vW*.8+vC.x*7.), c=nz(vW*3.3+vC.y*5.), st=nz(vec3(vW.x*.2,vW.y*2.6,vW.z*.2)+vC.x*3.); Surf s; s.N=bump(gN,b.xyz*.4+c.xyz*.45,.42);
        vec3 k=vC.x<.42?{oklch(.74,.055,70)}:vC.x<.66?{oklch(.65,.055,52)}:vC.x<.9?{oklch(.82,.036,84)}:{oklch(.60,.022,330)}; s.alb=k*mix(.8,1.14,vC.y)*(1.+.22*b.a+.25*c.a); s.alb=mix(s.alb,{oklch(.84,.04,82)},smoothstep(.1,.45,st.a)*.4);
        s.alb=mix(s.alb,{oklch(.76,.05,76)},smoothstep(.55,.95,gN.y+c.a*.3)*.3); s.rough=.8; s.f0=.035; s.ao=vC.z*aoAt(vW); s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'stones'; mesh.userData.sem = { in: ['pebbles'] }; mesh.frustumCulled = false; group.add(mesh); casts.push([mesh, keep(staticDepth())]);
  }

  // ---- 草。低い芝の株・背の高い株（穂つき）
  const tufts = [], talls = [], R1 = rng(909), n3 = [0, 1, 0];
  const tuft = (x, z, s, r, dry, li, L) => { const y = ground.h(x, z); ground.n(x, z, n3); L.push({ x, y, z, s, r, n: [...n3], seed: R1.range(0, 9), dry, li, ao: clamp(0.35 + 0.65 * occl(x, y, z, 0, 1, 0, null), 0.4, 1) }); };
  const free = (x, z, k) => !inside(x, ground.h(x, z) + 0.08, z, k);
  const farT = [];
  for (let i = 0; i < 60000 && tufts.length + farT.length < 2100; i++) {
    const x = R1.range(-12.5, 12.5), z = R1.range(-13, 10), r = Math.hypot(x, z), d = pathD(x, z); if (r > 12.6 || d < 0.95) continue;
    const k = dens(x, z), dc = Math.hypot(x, z - 6), nr = Math.abs(x) < 6.5 && z > -2.5; if (R1() > (k * k * k * 0.95 + 0.006) * (nr ? 1 : 0.6) || !clear(x, z, 0.02) || !free(x, z, 1.0)) continue;
    const big = R1(), hump = 0.5 + 0.5 * vnoise(x * 0.75 + 3, 4, z * 0.75, 75); tuft(x, z, mix(0.1, 0.34, k * hump * (0.4 + 0.6 * big)) * (nr ? 1 : 1.15), mix(0.09, 0.22, big) * (nr ? 1 : 1.4), clamp(0.3 - 0.3 * k + 0.5 * vnoise(x * 0.35, 5, z * 0.35, 71) + 0.12, 0, 1), 0.4 * vnoise(x * 0.8, 3, z * 0.8, 72), nr && dc < 9 ? tufts : farT);
  }
  // 割れる岩・岩壁・小石の根もとにより添う草
  for (const q of rocks) { const m = q.size === 'S' ? 3 : 6; for (let i = 0; i < m; i++) { const a = R1.range(0, 6.28), d = RAD[q.size] * R1.range(1.12, 1.4), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (pathD(x, z) > 1.0) tuft(x, z, R1.range(0.12, 0.24), 0.07, R1.range(0.1, 0.5), 0, tufts); } }
  for (let i = 0, k = 0; i < 4000 && k < 190; i++) { const o = wall[R1.int(wall.length)], a = R1.range(0, 6.28), d = o.r * R1.range(0.85, 1.5), x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; if (Math.hypot(x, z) > 11.8 || !free(x, z, 1.0) || free(x, z, 1.3) || vnoise(x * 0.8, 1, z * 0.8, 73) < -0.25) continue; k++; if (R1() < 0.72) tuft(x, z, R1.range(0.16, 0.36), 0.12, R1.range(0.1, 0.6), 0, tufts); else tuft(x, z, R1.range(0.4, 0.62), 0.12, R1.range(0.3, 0.8), 0, talls); }
  for (let i = 0; i < 6000 && talls.length < 130; i++) { const x = R1.range(-9.5, 9.5), z = R1.range(-10.5, 8.8); if (dens(x, z) < 0.5 || pathD(x, z) < 1.9 || vnoise(x * 0.42 + 2, 8, z * 0.42, 74) < 0.12 || !clear(x, z, 0.25) || !free(x, z, 1.08) || talls.some((q) => Math.hypot(q.x - x, q.z - z) < 0.28)) continue; tuft(x, z, R1.range(0.34, 0.56), R1.range(0.07, 0.14), R1.range(0.25, 0.85), 0, talls); }
  const G1 = createGrass(tufts, { blades: 8, seg: 3 }), G2 = createGrass(talls, { blades: 11, seg: 3, ears: 3 }), G3 = createGrass(farT, { blades: 8, seg: 2, width: 1.5 }); G1.name = 'grass'; G2.name = 'tallgrass'; G3.name = 'fargrass'; G1.userData.sem = G3.userData.sem = { in: ['grass'], pad: 0.02 }; G2.userData.sem = { in: ['tallgrass'], pad: 0.02 }; G3.material.uniforms.uVivid = G1.material.uniforms.uVivid;
  for (const q of [G1, G2, G3]) { keep(q.geometry); keep(q.material); group.add(q); }

  // ---- 花。道ばたの花は s（道の手前から奥 0..1）の順に咲く。坂の花は初めから咲いている
  const flowers = [], R2 = rng(4242);
  const flower = (x, z, kind, s) => { const S = [0.105, 0.085, 0.1, 0.085][kind] * R2.range(0.82, 1.2); flowers.push({ x, y: ground.h(x, z), z, kind, s: S, h: [0.2, 0.17, 0.25, 0.2][kind] * R2.range(0.75, 1.3), seed: R2.range(0, 9), b: s === null ? 1 : 0, at: s, v: 0 }); };
  const spaced = (x, z, d) => !flowers.some((q) => Math.hypot(q.x - x, q.z - z) < d);
  for (let i = 0, grp = 0; i < 2600 && flowers.length < 100; i++) {
    const t = grp / 34, k = Math.min(PL.length - 2, Math.floor(t * (PL.length - 1))), p = PL[k], q = PL[k + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, sd = grp % 2 ? 1 : -1, d = 0.78 + R2() ** 1.6 * 0.75, cx = p[0] - ((q[1] - p[1]) / l) * sd * d, cz = p[1] + ((q[0] - p[0]) / l) * sd * d; grp = grp >= 34 ? 0 : grp + 1;
    const kind = Math.floor(clamp(vnoise(cx * 0.5 + 3, 1, cz * 0.5, 95) * 2.6 + 2, 0, 3.99)), m = 1 + R2.int(4);
    for (let j = 0; j < m; j++) { const a = R2.range(0, 6.28), e = j ? R2.range(0.09, 0.26) : 0, x = cx + Math.cos(a) * e, z = cz + Math.sin(a) * e, [pd, s] = near(x, z); if (pd < 0.72 || pd > 1.75 || z < -8.3 || !clear(x, z, 0.03) || !spaced(x, z, 0.085)) continue; flower(x, z, R2() < 0.8 ? kind : R2.int(4), s); }
  }
  const nPath = flowers.length;
  for (let i = 0; i < 5000 && flowers.length < nPath + 55; i++) { const x = R2.range(-9, 9), z = R2.range(-9.5, 8), c = vnoise(x * 0.55, 6, z * 0.55, 96); if (c < 0.22 || pathD(x, z) < 1.8 || dens(x, z) < 0.3 || !clear(x, z, 0.12) || !free(x, z, 1.1) || !spaced(x, z, 0.13)) continue; flower(x, z, Math.floor(clamp(vnoise(x * 0.35 + 9, 1, z * 0.35, 97) * 3 + 2, 0, 3.99)), null); }
  const F = createFlowers(flowers); F.name = 'flowers'; F.userData.sem = { in: ['path-flowers', 'meadow-flowers'], pad: 0.02, all: true }; keep(F.geometry); keep(F.material); group.add(F);
  const fluff = createFluff(110, 77); fluff.name = 'fluff'; fluff.userData.sem = { one: 'fluff' }; keep(fluff.geometry); keep(fluff.material); group.add(fluff);

  // ---- 地面の見た目
  const grit = gravelTexture(); grit.forEach(keep);
  {
    const gm = ground.mesh(), n = gm.p.length / 3, M = new Float32Array(n * 4); const foot = [...rocks.map((q) => [q.x, q.z, RAD[q.size] * 1.25, 0.5]), ...stones.filter((q) => q.s > 0.07).map((q) => [q.x, q.z, q.s * 1.7, 0.42])];
    for (let i = 0; i < n; i++) {
      const x = gm.p[i * 3], y = gm.p[i * 3 + 1], z = gm.p[i * 3 + 2], w = skirt.get(key(x, z)) ?? 9; let ao = occl(x, y, z, gm.n[i * 3], gm.n[i * 3 + 1], gm.n[i * 3 + 2], null) * mix(0.55, 1, smooth(0, 0.7, w));
      for (const f of foot) { const d = Math.hypot(f[0] - x, f[1] - z) / f[2]; if (d < 1.4) ao *= 1 - f[3] * 0.7 * (1 - smooth(0.4, 1.4, d)); }
      M.set([dens(x, z), clamp(ao, 0.15, 1), pathD(x, z), smooth(0.9, 0.1, w)], i * 4);
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(gm.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(gm.n, 3)); g.setAttribute('aM', new THREE.BufferAttribute(M, 4));
    const I = []; for (let t = 0; t < gm.i.length; t += 3) { const k = [gm.i[t], gm.i[t + 1], gm.i[t + 2]]; if (k.every((v) => (skirt.get(key(gm.p[v * 3], gm.p[v * 3 + 2])) ?? 9) < -0.9 || Math.hypot(gm.p[v * 3], gm.p[v * 3 + 2]) > 17.5)) continue; I.push(...k); } g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
    const m = keep(mat({
      uniforms: { uVivid: G1.material.uniforms.uVivid, tGr: { value: grit[0] }, tGc: { value: grit[1] } },
      vs: 'in vec4 aM; out vec3 vW,vN; out vec4 vM; void main(){ vW=position; vN=normal; vM=aM; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fs: `in vec3 vW,vN; in vec4 vM; uniform float uVivid; uniform sampler2D tGr,tGc;
      void main(){
        vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); float dist=length(cameraPosition-vW);
        vec4 a=nz(vW*.083), b=nz(vW*.41+a.xyz*.03), c=nz(vW*2.1), d=nz(vec3(vW.x,vW.y*.6,vW.z)*7.1);
        vec2 u1=vW.xz*.62+b.xy*.012, u2=mat2(.8,.6,-.6,.8)*vW.xz*.247+.37; vec4 g=texture(tGr,u1), k=texture(tGc,u1), g2=texture(tGr,u2), k2=texture(tGc,u2);
        float pd=vM.z+b.a*.34+c.a*.08;
        float gw=smoothstep(.25,.62,vM.x+b.a*.26+c.a*.24+d.a*.12);                      // 草地
        float pk=smoothstep(1.3,.5,pd);                                                // 踏み固めた道
        float gv=clamp(.16+b.b*.45+a.a*.6+c.a*.22+smoothstep(.5,1.,pd)*smoothstep(2.1,1.05,pd)*.5+vM.w*.35-pk*.34,0.,1.)*(1.-gw*.8); // 砂利の多さ
        vec3 sand=mix({oklch(.775,.044,84)},{oklch(.70,.05,73)},sat(a.a*.8+b.a*.7+.42)); sand=mix(sand,{oklch(.67,.048,56)},smoothstep(.2,.7,a.b+c.a*.2)*.4);
        vec3 col=mix(sand,mix({oklch(.70,.05,74)},{oklch(.625,.048,64)},sat(c.a*.7+.5)),pk*.75);
        col*=(1.+.16*c.a+.10*d.a)*(.74+.52*g.a); float ao=1.; vec2 sl=(g.rg*2.-1.)*.34;
        // 砂利：砂に半分うまった石。多さが減るほど深く沈む
        float lv=mix(1.02,.14,gv), st=smoothstep(lv,lv+.09,g.b), rim=smoothstep(lv-.24,lv,g.b)*(1.-st); col=mix(col,k.rgb*k.rgb*(1.+.16*c.a),st*.92); ao*=1.-.42*rim; sl+=(g.rg*2.-1.)*st*1.35;
        float l2=mix(1.25,.42,gv*(1.-pk)), s2=smoothstep(l2,l2+.09,g2.b), r2=smoothstep(l2-.22,l2,g2.b)*(1.-s2); col=mix(col,k2.rgb*k2.rgb*(1.+.2*d.a+.16*c.a)*(.8+.4*g.a),s2*.92); ao*=1.-.45*r2; sl=mix(sl,(g2.rg*2.-1.)*1.5,s2);
        // 草地：低い芝・こけ・かれ草の色
        vec3 gr=mix({oklch(.47,.054,120)},{oklch(.61,.064,110)},sat(.5+b.a*.9+c.a*.6)); gr=mix(gr,{oklch(.67,.052,92)},smoothstep(.1,.6,a.b-b.a*.6)*.6); gr=mix(gr,{oklch(.56,.078,125)},uVivid*.4); gr*=(.62+.76*g.a)*(1.+.42*d.a); col=mix(col,gr,gw*.92*(1.-st*.6)); ao*=1.-gw*.22*sat(.5-d.a*1.5);
        Surf s; float fd=mix(1.,.45,smoothstep(3.,16.,dist)); s.N=normalize(gN-vec3(sl.x,0.,sl.y)*fd*(1.-gw*.5)); s.N=bump(s.N,b.xyz*.25+c.xyz*.5+d.xyz*(.28+.5*gw),.34); s.alb=col; s.rough=mix(.94,.78,max(st,s2)); s.f0=.03; s.ao=ao*vM.y*aoAt(vW); s.wrap=.08*gw; s.trans=vec3(0.); s.emit=vec3(0.);
        oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
    }));
    const mesh = new THREE.Mesh(g, m); mesh.name = 'ground'; mesh.userData.sem = { one: 'ground' }; mesh.frustumCulled = false; group.add(mesh);
  }

  const sky = ctx.noSky ? null : createSky(ctx, { kind: 'valley', seed: 11 }); if (sky) group.add(sky.group);
  for (const [m, d] of casts) pipe.cast(m, d);

  // ---- 当たりの球（大岩1つを1〜3個で近似）と、歩ける所
  const statics = [];
  for (const o of wall) { if (Math.hypot(o.x, o.z) - o.r > 11) continue; const h = o.r * Math.min(1, o.sy); statics.push({ x: o.x, y: Math.min(o.y, ground.h(o.x, o.z) + h * 0.5), z: o.z, r: o.r * 0.96 }); if (o.r > 1.5) { const a = Math.atan2(-o.z, -o.x); for (const k of [-0.9, 0.9]) statics.push({ x: o.x + Math.cos(a + k) * o.r * 0.45, y: o.y - o.r * 0.25, z: o.z + Math.sin(a + k) * o.r * 0.45, r: o.r * 0.68 }); } }
  let time = 0, tileT = 0, gemT = 0, gem = 0;
  const spring = flowers.map(() => 0);
  return {
    id: 'valley', light: LIGHT, ground, water: null, pals: [0, 1, 2], start: { x: 0, z: 8.2, yaw: 0 }, gate: { x: 0, z: -9.5, rotY: 0 }, path: { points: PATH, width: 1.15, tiles: 48 },
    rocks, statics, group, hasSky: !!sky,
    walkable: (x, z) => { if (Math.hypot(x, z) > 9.9 || z > 9) return false; const y = ground.h(x, z); for (const o of wall) if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.b + 0.4) ** 2 && (depthIn(o, x, y + 0.35, z) < 1 + 0.4 / o.r || depthIn(o, x, y + 1.1, z) < 1 + 0.35 / o.r)) return false; return true; },
    update(dt, t) {
      time += dt; gem += (gemT - gem) * (1 - Math.exp(-dt * 0.9));
      // ぽんと咲く：少し行きすぎてから落ち着く、ばねの動き
      for (let i = 0; i < flowers.length; i++) { const f = flowers[i]; if (f.at === null) continue; const go = tileT > 0 && tileT >= f.at * 0.985 ? 1 : 0; if (f.b === go && Math.abs(f.v) < 1e-3) continue; let h = Math.min(dt, 0.1); while (h > 0) { const e = Math.min(h, 0.016); f.v += ((go - f.b) * 46 - f.v * 7.5) * e; f.b += f.v * e; h -= e; } if (Math.abs(f.b - go) < 2e-3 && Math.abs(f.v) < 2e-2) { f.b = go; f.v = 0; } F.setBloom(i, Math.max(0, f.b)); }
      G1.material.uniforms.uVivid.value = gem; G2.material.uniforms.uVivid.value = gem * 0.8; fluff.material.uniforms.uAmount.value = 0.16 + 0.84 * gem; sky?.update?.(dt, t);
    },
    progress(tiles01, gems01) { tileT = clamp(tiles01, 0, 1); gemT = clamp(gems01, 0, 1); },
    semantics() {
      const L = [], it = (id, type, p, r, h, extra = {}) => L.push({ id, type, position: p, bounds: [[p[0] - r, p[1], p[2] - r], [p[0] + r, p[1] + h, p[2] + r]], movable: false, interact: 'none', collision: 'none', ...extra });
      it('ground', 'ground', [0, 0, 0], HALF, 3, { interact: 'walk', collision: 'ground' });
      wall.forEach((o, i) => L.push({ id: `wall${i}`, type: 'boulder', position: [o.x, o.y, o.z], bounds: [[o.x - o.b, o.y - o.b, o.z - o.b], [o.x + o.b, o.y + o.b, o.z + o.b]], movable: false, interact: 'none', collision: statics.some((s) => s.x === o.x && s.z === o.z) ? 'solid' : 'none' }));
      const bin = (list, size, type, h) => { const m = new Map(); for (const q of list) { const k = `${Math.floor(q.x / size)}_${Math.floor(q.z / size)}`; (m.get(k) || m.set(k, []).get(k)).push(q); } for (const [k, a] of m) { const xs = a.map((q) => q.x), ys = a.map((q) => q.y), zs = a.map((q) => q.z), lo = [Math.min(...xs), Math.min(...ys), Math.min(...zs)], hi = [Math.max(...xs), Math.max(...ys) + h, Math.max(...zs)]; L.push({ id: `${type}${k}`, type, count: a.length, position: [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2], bounds: [lo, hi], movable: false, interact: 'none', collision: 'none' }); } };
      bin(stones, 3, 'pebbles', 0.2); bin([...tufts, ...farT], 3, 'grass', 0.25); bin(talls, 3, 'tallgrass', 0.6); bin(flowers.filter((f) => f.at !== null), 1.5, 'path-flowers', 0.3); bin(flowers.filter((f) => f.at === null), 2, 'meadow-flowers', 0.3);
      it('fluff', 'fluff', [0, 0.4, -1], 9, 3.4, { count: fluff.geometry.instanceCount, movable: true }); if (sky?.semantics) L.push(...sky.semantics()); return L;
    },
    counts: { wall: wall.length, stones: stones.length, tufts: tufts.length + farT.length, talls: talls.length, flowers: flowers.length },
    dispose() { for (const [m] of casts) pipe.uncast(m); for (const o of own) o.dispose?.(); sky?.dispose?.(); group.clear(); },
  };
}

// 砂と砂利の継ぎ目のない2枚（約1.6m四方）。1枚目 rg=傾き b=石の高さ a=砂つぶの明るさ／2枚目 石の色の平方根
function gravelTexture(N = 512) {
  const r = rng(8123), H = new Float32Array(N * N), G = new Float32Array(N * N).fill(0.5), C = new Uint8Array(N * N * 4).fill(180), w = (v) => ((v % N) + N) % N;
  for (let i = 0; i < 26000; i++) { const x = r() * N, y = r() * N, q = r.range(0.7, 2.3), k = r() < 0.5 ? r.range(0.15, 0.42) : r.range(0.55, 0.95), m = Math.ceil(q); for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const e = 1 - (a * a + b * b) / (q * q); if (e > 0) { const o = w((y | 0) + b) * N + w((x | 0) + a); G[o] += (k - G[o]) * Math.min(1, e * 1.5); } } }
  const COL = [[0.74, 0.048, 76], [0.64, 0.05, 62], [0.83, 0.03, 88], [0.56, 0.03, 40], [0.70, 0.02, 100], [0.60, 0.018, 330]];
  for (let i = 0; i < 1500; i++) {
    const S = N * (0.0045 + 0.026 * (1 - i / 1500) ** 3.2), x = r() * N, y = r() * N; let ok = true; for (let a = 0; a < 8 && ok; a++) { const q = a ? S * 0.75 : 0; if (H[w((y + Math.sin(a * 0.9) * q) | 0) * N + w((x + Math.cos(a * 0.9) * q) | 0)] > 0) ok = false; } if (!ok) continue;
    // 角の少し丸い、いびつな多角形の石
    const nf = 5 + r.int(4), F = Array.from({ length: nf }, (_, k) => { const a = ((k + r.range(-0.3, 0.3)) / nf) * 6.283; return [Math.cos(a), Math.sin(a), r.range(0.72, 1.1)]; }), sq = r.range(0.7, 1), an = r.range(0, 3.14), ca = Math.cos(an), sa = Math.sin(an), hh = r.range(0.45, 1), tx = r.range(-0.35, 0.35), ty = r.range(-0.35, 0.35), kc = r(), pc = COL[kc < 0.34 ? 0 : kc < 0.58 ? 1 : kc < 0.78 ? 2 : kc < 0.88 ? 3 : kc < 0.96 ? 4 : 5], dl = r.range(-0.06, 0.06), m = Math.ceil(S * 1.25);
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) {
      const u = (a * ca + b * sa) / S, v = (-a * sa + b * ca) / S / sq; let e = 0; for (const f of F) { const t = (u * f[0] + v * f[1]) / f[2]; if (t > 0) { const t4 = t * t * t * t; e += t4 * t4; } } e = Math.sqrt(Math.sqrt(Math.sqrt(e))); if (e >= 1) continue;
      const o = w((y | 0) + b) * N + w((x | 0) + a), h = hh * Math.pow(1 - e ** 3, 0.5) * (1 + tx * u + ty * v); if (h < H[o]) continue; H[o] = h;
      const c = oklch(pc[0] + dl + 0.05 * vnoise(u * 3 + i, v * 3, 1.5, 9) + 0.03 * vnoise(u * 9 + i, v * 9, 1.5, 9), pc[1], pc[2]); for (let q = 0; q < 3; q++) C[o * 4 + q] = Math.sqrt(c[q]) * 255;
    }
  }
  const d = new Uint8Array(N * N * 4), at = (x, y) => H[w(y) * N + w(x)] + G[w(y) * N + w(x)] * 0.12, b = (v) => clamp(Math.round(v * 127.5 + 127.5), 0, 255);
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { d[o] = b((at(x + 1, y) - at(x - 1, y)) * 2.2); d[o + 1] = b((at(x, y + 1) - at(x, y - 1)) * 2.2); d[o + 2] = clamp(H[y * N + x] * 235, 0, 255); d[o + 3] = G[y * N + x] * 255; }
  return [d, C].map((q) => { const t = new THREE.DataTexture(q, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
}
