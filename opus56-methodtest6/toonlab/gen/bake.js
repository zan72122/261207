// レシピ -> PBR マップ。
//   1) bakeRows   : 画素ごとに 色・粗さ・金属度・高さ(mm) を独立に求める（行単位で分割できる）
//   2) deriveMaps : 全面の高さから法線と AO を導き、8bit に詰める
// DOM も three も要らない。Node・ブラウザ・Worker のどこでも同じバイト列になる。

import { clamp01, linearToSrgb255 } from './dmath.js';
import { hash2 } from './hash.js';
import { createRecipe } from './schema.js';
import { compileWood } from './wood.js';
import { compileFabric } from './fabric.js';
import { compileMetal } from './metal.js';

const COMPILE = { wood: compileWood, fabric: compileFabric, metal: compileMetal };

/**
 * 1 画素を ss x ss 点の平均で求める。布の 1 目が数画素しかない設定では、
 * 中心の 1 点だけを読むとざらつく（モアレになる）ため、細かさに応じて自動で増やす。
 */
export function autoSamples(rawRecipe, size) {
  const { material, params: p } = createRecipe(rawRecipe);
  if (material !== 'fabric') return 1;
  const pxPerYarn = size / Math.max(p.warpCount, p.weftCount);
  return pxPerYarn < 3 ? 3 : pxPerYarn < 11 ? 2 : 1;
}

/** y0..y1 行だけ計算する。surface は [色RGB(sRGB 0..255), 粗さ, 金属度] の Float32。 */
export function bakeRows(rawRecipe, size, y0 = 0, y1 = size, ss = autoSamples(rawRecipe, size)) {
  const recipe = createRecipe(rawRecipe);
  const S = size * ss;
  const sample = COMPILE[recipe.material](recipe.params, recipe.seed, { size: S, px: recipe.params.tile / S, y0: y0 * ss, y1: y1 * ss });
  const n = size * (y1 - y0);
  const height = new Float32Array(n);
  const surface = new Float32Array(n * 5);
  const inv = 1 / (ss * ss);
  const o = { r: 0, g: 0, b: 0, h: 0, rough: 0, metal: 0 };
  for (let y = y0, i = 0; y < y1; y += 1) {
    for (let x = 0; x < size; x += 1, i += 1) {
      let r = 0, g = 0, b = 0, h = 0, ro = 0, me = 0;
      for (let sy = 0; sy < ss; sy += 1) for (let sx = 0; sx < ss; sx += 1) {
        sample(x * ss + sx, y * ss + sy, o);
        r += o.r; g += o.g; b += o.b; h += o.h; ro += o.rough; me += o.metal;
      }
      height[i] = h * inv;
      const j = i * 5;
      surface[j] = linearToSrgb255(r * inv);
      surface[j + 1] = linearToSrgb255(g * inv);
      surface[j + 2] = linearToSrgb255(b * inv);
      surface[j + 3] = ro * inv;
      surface[j + 4] = me * inv;
    }
  }
  return { height, surface };
}

/** 端が巻き戻る箱型ぼかし（縦横分離）。 */
function blurWrap(src, size, r) {
  const tmp = new Float32Array(src.length);
  const dst = new Float32Array(src.length);
  const inv = 1 / (2 * r + 1);
  const w = (i) => ((i % size) + size) % size;
  for (let y = 0; y < size; y += 1) {
    const o = y * size;
    let acc = 0;
    for (let k = -r; k <= r; k += 1) acc += src[o + w(k)];
    for (let x = 0; x < size; x += 1) {
      tmp[o + x] = acc * inv;
      acc += src[o + w(x + r + 1)] - src[o + w(x - r)];
    }
  }
  // 縦は行ごとにまとめて進める（列ごとに飛び飛びに読むより速い）
  const acc = new Float64Array(size);
  for (let k = -r; k <= r; k += 1) { const o = w(k) * size; for (let x = 0; x < size; x += 1) acc[x] += tmp[o + x]; }
  for (let y = 0; y < size; y += 1) {
    const o = y * size;
    const add = w(y + r + 1) * size;
    const sub = w(y - r) * size;
    for (let x = 0; x < size; x += 1) { dst[o + x] = acc[x] * inv; acc[x] += tmp[add + x] - tmp[sub + x]; }
  }
  return dst;
}

/** 高さと表面値から、three.js が使う 3 枚（albedo / normal / orm）を作る。行 0 が v=0（下端）。 */
export function deriveMaps(rawRecipe, size, height, surface) {
  const { params: p } = createRecipe(rawRecipe);
  const px = p.tile / size;
  const n = size * size;
  const albedo = new Uint8Array(n * 4);
  const normal = new Uint8Array(n * 4);
  const orm = new Uint8Array(n * 4);

  // AO：周囲の平均より低い分を、ぼかし半径（mm）で割って「穴の深さ／広さ」にする
  const radii = [Math.max(1, Math.round(size / 340)), Math.max(2, Math.round(size / 85))];
  const blur = p.ao > 0 ? radii.map((r) => blurWrap(height, size, r)) : [];

  // 傾き（Sobel。重み合計 8 × 画素 mm で割ると、高さ mm の実際の勾配になる）
  const k = p.relief / (8 * px);
  const slope = new Float32Array(n * 2);
  let power = 0;
  for (let y = 0; y < size; y += 1) {
    const u = ((y + 1) % size) * size;
    const d = ((y - 1 + size) % size) * size;
    const m = y * size;
    for (let x = 0; x < size; x += 1) {
      const l = (x - 1 + size) % size;
      const r = (x + 1) % size;
      const dx = (height[u + r] - height[u + l] + 2 * (height[m + r] - height[m + l]) + height[d + r] - height[d + l]) * k;
      const dy = (height[u + l] - height[d + l] + 2 * (height[u + x] - height[d + x]) + height[u + r] - height[d + r]) * k;
      slope[(m + x) * 2] = dx;
      slope[(m + x) * 2 + 1] = dy;
      power += dx * dx + dy * dy;
    }
  }
  // 磨いた金属の傾きは 8bit の 1 目盛りより小さい。そのまま丸めると反射に砂目や段が出るので、
  // 傾きを 2^n 倍して格納し、材質側の normalScale (= 1 / 倍率) で元に戻す。
  const rms = Math.sqrt(power / n);
  let gain = 1;
  while (gain < 64 && rms * gain * 2 < 0.12) gain *= 2;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = y * size + x;
      const o = i * 4;
      const dx = slope[i * 2] * gain;
      const dy = slope[i * 2 + 1] * gain;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      // 8bit に落とすときの縞を、決まったノイズで散らす
      const h = hash2(0x51ab, x, y);
      const d0 = (h & 1023) / 1024;
      const d1 = ((h >>> 10) & 1023) / 1024;
      const d2 = ((h >>> 20) & 1023) / 1024;
      normal[o] = Math.floor((0.5 - 0.5 * dx * inv) * 255 + d0);
      normal[o + 1] = Math.floor((0.5 - 0.5 * dy * inv) * 255 + d1); // OpenGL (+Y)
      normal[o + 2] = Math.floor((0.5 + 0.5 * inv) * 255 + 0.5);
      normal[o + 3] = 255;

      let ao = 1;
      for (let b = 0; b < blur.length; b += 1) {
        const depth = (blur[b][i] - height[i]) * p.relief / (radii[b] * px);
        if (depth > 0) ao *= 1 - clamp01(depth * p.ao * (b === 0 ? 0.5 : 1.1)) * 0.85;
      }
      const s = i * 5;
      albedo[o] = Math.floor(surface[s] + d1 * 0.999);
      albedo[o + 1] = Math.floor(surface[s + 1] + d2 * 0.999);
      albedo[o + 2] = Math.floor(surface[s + 2] + d0 * 0.999);
      albedo[o + 3] = 255;
      orm[o] = Math.floor(ao * 255 + 0.5);
      const ro = surface[s + 3];
      orm[o + 1] = Math.floor((ro < 0.03 ? 0.03 : ro > 1 ? 1 : ro) * 254 + d2);
      orm[o + 2] = Math.floor(clamp01(surface[s + 4]) * 255 + 0.5);
      orm[o + 3] = 255;
    }
  }
  return { size, tile: p.tile, normalScale: 1 / gain, albedo, normal, orm };
}

/** 1 スレッドで全部。 */
export function bake(rawRecipe, { size = 1024, ss } = {}) {
  const { height, surface } = bakeRows(rawRecipe, size, 0, size, ss);
  return { ...deriveMaps(rawRecipe, size, height, surface), height };
}
