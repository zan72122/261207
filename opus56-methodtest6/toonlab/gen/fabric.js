// 布：糸を 1 本ずつ立体として扱い、織り組織の行列に従って上下に交差させる。
// 高さが一番高い糸が見える、という単純な規則だけで、平織・綾・朱子が同じ式から出る。

import { clamp01, hexToLinear, mix, smooth } from './dmath.js';
import { derive, unit2 } from './hash.js';
import { fbm2, noise1, noise2 } from './noise.js';
import { drawStrokes } from './strokes.js';

const mod = (a, n) => { const m = a % n; return m < 0 ? m + n : m; };
// 1 = たて糸が上、-1 = よこ糸が上
export const WEAVES = {
  plain: { repeat: 2, up: (i, j) => (mod(i + j, 2) === 0 ? 1 : -1) },
  twill31: { repeat: 4, up: (i, j) => (mod(i - j, 4) === 0 ? -1 : 1) },
  twill22: { repeat: 4, up: (i, j) => (mod(i - j, 4) < 2 ? 1 : -1) },
  satin5: { repeat: 5, up: (i, j) => (mod(i * 2 - j, 5) === 0 ? -1 : 1) },
  knit: { repeat: 1 }, // 編み地。交差ではなく V 字の輪の列なので knitStitch で別に解く
  basket: { repeat: 4, up: (i, j) => (mod((mod(i, 4) >> 1) + (mod(j, 4) >> 1), 2) === 0 ? 1 : -1) },
};
const fit = (n, r) => Math.max(1, Math.round(n / r)) * r;

export function compileFabric(p, seed, ctx) {
  const { size, px, y0, y1 } = ctx;
  const S = (k) => derive(seed, k);
  const { repeat, up } = WEAVES[p.weave];
  const N = [fit(p.warpCount, repeat), fit(p.weftCount, repeat)]; // たて糸本数, よこ糸本数
  const pitch = [p.tile / N[0], p.tile / N[1]]; // mm
  const fill = [p.warpFill, p.weftFill];
  const rad = [pitch[0] * fill[0] * 0.5, pitch[1] * fill[1] * 0.5];
  const amp = 0.5 * p.crimp * (rad[0] + rad[1]);
  // 糸に沿う方向の交差数（たて糸は よこ糸の本数だけ交差する）
  const along = [N[1], N[0]];
  const P = [0, 1].map((k) => ({
    slub: Math.max(1, Math.round(along[k] / 14)),
    slubFine: Math.max(1, Math.round(along[k] / 4)),
    jit: Math.max(1, Math.round(along[k] / 9)),
    tw: Math.max(1, Math.round(along[k] * p.twist)),
    dye: Math.max(1, Math.round(along[k] / 20)),
  }));
  const sJ = S(1), sSl = S(2), sF = S(3), sDye = S(4), sYarn = S(5), sCloud = S(6);
  // 繊維の筋が画素より細かくなったら消す（モアレ防止）
  const fiberSeen = clamp01(rad[0] / px * 0.5 - 0.35);
  const cols = [hexToLinear(p.warpColor), hexToLinear(p.weftColor)];
  const core = hexToLinear(p.coreColor);

  const fuzz = new Float32Array(p.fuzz > 0 ? size * (y1 - y0) : 0);
  if (p.fuzz > 0) {
    const mean = (pitch[0] + pitch[1]) * 0.5;
    drawStrokes(fuzz, size, y0, y1, S(9), Math.round(p.fuzz * N[0] * N[1] * 0.55), (r) => ({
      x: r(0), y: r(1), angle: r(2) * 6.2831853, len: mean * (1.2 + 4.5 * r(3) * r(3)) / px, width: Math.min(1.1, mean * 0.09 / px), amp: 0.25 + 0.75 * r(4) * r(4), bend: (r(5) - 0.5) * 1.1,
    }));
  }

  // 糸 k 種（0 たて / 1 よこ）の q 番が、幅方向 c・長さ方向 a（ともに交差単位）で作る面
  const hit = { z: 0, dx: 0, fib: 0, q: 0, crown: 0 };
  function yarn(k, c, a, best) {
    const base = Math.floor(c);
    const side = c - base < 0.5 ? -1 : 1;
    let found = best;
    for (let n = 0; n < 2; n += 1) {
      const q0 = base + n * side;
      const q = mod(q0, N[k]);
      const pr = P[k];
      const line = q * 2 + k;
      const off = 0.10 * noise1(sJ, line, a * pr.jit / along[k], pr.jit);
      const thick = 1 + p.slub * (0.24 * noise1(sSl, line, a * pr.slub / along[k], pr.slub) + 0.10 * noise1(sSl + 5, line, a * pr.slubFine / along[k], pr.slubFine));
      // 交差点の間を滑らかに上下する
      const aa = a - 0.5;
      const j = Math.floor(aa);
      const f = aa - j;
      const w0 = k === 0 ? up(q, mod(j, N[1])) : -up(mod(j, N[0]), q);
      const w1 = k === 0 ? up(q, mod(j + 1, N[1])) : -up(mod(j + 1, N[0]), q);
      const lift = w0 + (w1 - w0) * f * f * (3 - 2 * f);
      const hw = 0.5 * fill[k] * thick * (1 + 0.10 * lift); // 浮いた所は少しふくらむ
      const dx = (c - (q0 + 0.5 + off)) / hw;
      const d2 = dx * dx;
      if (d2 >= 1) continue;
      const round = Math.sqrt(1 - d2);
      const z = amp * lift + rad[k] * 0.72 * thick * round;
      if (z > found) {
        found = z;
        hit.z = z; hit.dx = dx; hit.q = line; hit.k = k; hit.crown = round * (0.5 + 0.5 * lift); hit.a = a;
        hit.thick = thick;
      }
    }
    return found;
  }

  // 天竺編みの表目：1 目は 2 本の足が V 字に開き、上端は次の目の下へもぐる
  function knitStitch(c0, c1, best) {
    const i = Math.floor(c0);
    const j = Math.floor(c1);
    const cx = c0 - i - 0.5;
    const cy = c1 - j;
    const own = cx < 0 ? -1 : 1;
    let found = best;
    for (let s = 0; s < 2; s += 1) { // 自分の足と、はみ出してくる隣の目の足
      const wale = mod(i + s * own, N[0]);
      const ax = s === 0 ? cx * own : 1 - cx * own;
      const side = s === 0 ? own : -own;
      for (let n = 0; n < 2; n += 1) {
        const t = (cy + n) / 2.0; // 足は 2 段ぶんの長さ。必ず次の足に重なるので、列の中に穴は空かない
        if (t >= 1) continue;
        const course = mod(j - n, N[1]);
        const thick = 1 + p.slub * (0.22 * noise1(sSl, course, wale / 6, Math.max(1, Math.round(N[0] / 6))) + 0.16 * noise1(sSl + 5, course * 2 + (side > 0 ? 1 : 0), wale, N[0]));
        const off = 0.045 * noise1(sJ, course, wale, N[0]);
        const ctr = 0.165 + 0.15 * t + off;
        const dx = (ax - ctr) / (0.182 * p.warpFill * thick);
        const d2 = dx * dx;
        if (d2 >= 1) continue;
        const round = Math.sqrt(1 - d2);
        const arch = 1 - t; // 下の段が手前。上端へ向かって次の足の下へもぐる
        const z = rad[0] * (0.16 * arch + 0.5 * thick * round) + amp * arch;
        if (z > found) {
          found = z;
          hit.z = z; hit.dx = dx * side; hit.q = course; hit.k = 1; hit.crown = round * clamp01(0.4 + arch); hit.a = wale + 0.5 + t * 0.5 * side; hit.thick = thick;
        }
      }
    }
    return found;
  }

  const knit = p.weave === 'knit';
  const cP = 4;
  const wanX = Math.max(1, Math.round(N[0] / 3)), wanY = Math.max(1, Math.round(N[1] / 7));
  return (x, y, out) => {
    const u = (x + 0.5) / size;
    const v = (y + 0.5) / size;
    const i = (y - y0) * size + x;
    // 編み地は伸び縮みするので、列も段もまっすぐには並ばない
    const c0 = u * N[0] + (knit ? 0.35 * noise2(sSl + 11, u * 9, v * 14, 9, 14) + 0.07 * noise2(sSl + 12, u * wanX, v * wanY, wanX, wanY) : 0);
    const c1 = v * N[1] + (knit ? 0.9 * noise2(sSl + 13, u * 12, v * 9, 12, 9) + 0.35 * noise2(sSl + 14, u * wanX, v * wanY, wanX, wanY) : 0);
    const floorZ = knit ? rad[0] * 0.22 : -amp - rad[0] * 0.55; // 編み地のすき間の底は裏側の糸で、浅い
    hit.k = -1;
    let z = knit ? knitStitch(c0, c1, floorZ) : yarn(0, c0, c1, floorZ);
    if (!knit) z = yarn(1, c1, c0, z);
    const cloud = fbm2(sCloud, u * cP, v * cP, cP, cP, 3);
    let R, G, B, rough = p.roughness;
    if (hit.k < 0) { // 糸のすき間：奥は暗い
      const back = knit ? 0.72 : 0.14;
      R = cols[0][0] * back; G = cols[0][1] * back; B = cols[0][2] * back;
      out.h = floorZ;
    } else {
      const k = hit.k;
      const pr = P[k];
      const q = hit.q;
      // 撚り：糸の表面を斜めに走る繊維
      const tq = hit.a * pr.tw / along[k] + hit.dx * 0.55 * (1 + 0.35 * hit.dx * hit.dx);
      const fib = fiberSeen * (0.65 * noise2(sF + q * 7, tq * 3, hit.dx * 1.4, pr.tw * 3, 0) + 0.5 * noise2(sF + q * 7 + 3, tq * 7, hit.dx * 2.2, pr.tw * 7, 0));
      // 編み地では、針 1 本ごとの差が縦の筋になる
      const needle = knit ? 0.55 * (unit2(sYarn, mod(Math.floor(c0), N[0]), 2) - 0.5) - 0.12 * (unit2(sYarn, q, 1) - 0.5) : 0;
      const dye = p.variation * (needle + 0.30 * (unit2(sYarn, q, 1) - 0.5) + 0.22 * noise1(sDye, q, hit.a * pr.dye / along[k], pr.dye));
      const main = k === 0 || knit;
      const col = cols[main ? 0 : 1];
      R = col[0]; G = col[1]; B = col[2];
      if (main && p.fade > 0) { // 摩擦の当たる頂点から芯の色が出る
        const f = p.fade * smooth(0.45, 1.02, hit.crown + 0.30 * fib + 0.22 * cloud) * (0.8 + 0.6 * dye);
        R = mix(R, core[0], f); G = mix(G, core[1], f); B = mix(B, core[2], f);
      }
      const edge = 1 - 0.42 * hit.dx * hit.dx * hit.dx * hit.dx; // 糸の側面は隣の糸に隠れて暗い
      const depth = knit ? 0.8 + 0.2 * smooth(floorZ, rad[0] * 0.55 + amp, z) : 0.55 + 0.45 * smooth(floorZ, amp * 0.4 + rad[k] * 0.6, z);
      const g = (1 + dye + 0.42 * p.fiber * fib + 0.05 * cloud) * edge * depth;
      R *= g; G *= g; B *= g;
      out.h = z + 0.16 * rad[k] * p.fiber * fib;
      rough += p.roughVar * 0.12 * fib;
    }
    if (p.fuzz > 0) {
      const fz = fuzz[i];
      if (fz > 0) {
        const lum = 0.35 + 0.65 * (hit.k === 1 ? 1 : 0.6);
        const t = fz * 0.42;
        R = mix(R, (cols[0][0] * 0.5 + cols[1][0] * 0.5) * lum + core[0] * 0.15, t);
        G = mix(G, (cols[0][1] * 0.5 + cols[1][1] * 0.5) * lum + core[1] * 0.15, t);
        B = mix(B, (cols[0][2] * 0.5 + cols[1][2] * 0.5) * lum + core[2] * 0.15, t);
        out.h += fz * rad[0] * 0.35;
      }
    }
    out.r = R; out.g = G; out.b = B;
    out.rough = rough;
    out.metal = 0;
  };
}
