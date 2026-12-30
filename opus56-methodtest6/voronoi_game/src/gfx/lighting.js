// 場面ごとの光を共有の uniform へ入れる。表（テクスチャ）の用意
import * as THREE from 'three';
import { U } from './shared.js';
import { noiseTexture, cellTexture, facetTexture, rampTexture } from './textures.js';
import { octTex } from './minerals.js';
import { oklch, mul } from './color.js';

export const LIGHT = {
  // 第1段階「ひだまりの谷」の朝の光（基準）
  valley: { sun: [-0.52, 0.6, -0.6], sunCol: mul(oklch(0.93, 0.07, 78), 5.2), amb: [oklch(0.7, 0.05, 250), oklch(0.72, 0.05, 80), mul(oklch(0.82, 0.07, 245), 1.25), mul(oklch(0.62, 0.06, 75), 0.75), mul(oklch(0.72, 0.045, 250), 1), mul(oklch(0.74, 0.05, 70), 0.95)].map((c) => mul(c, 1.05)), fogCol: oklch(0.86, 0.045, 240), fogSun: mul(oklch(0.95, 0.07, 85), 1.5), fog: [0.012, 0, 0.12, 0], ex: 0.72 },
};
export function applyLight(pipe, l) {
  U.uSun.value.set(...l.sun).normalize(); U.uSunCol.value.set(...l.sunCol); l.amb.forEach((c, i) => U.uAmb.value[i].set(...c));
  U.uFogCol.value.set(...l.fogCol); U.uFogSun.value.set(...l.fogSun); U.uFog.value.set(...l.fog); pipe.mFin.uniforms.ex.value = l.ex;
  const p = l.pts || []; for (let i = 0; i < 4; i++) { const q = p[i]; U.uPt.value[i].set(...(q ? q.pos : [0, -50, 0]), q ? q.w ?? 0.6 : 1); U.uPtC.value[i].set(...(q ? q.col : [0, 0, 0])); }
  U.uCave.value = l.beam ? 1 : 0; if (l.beam) U.uBeam.value.set(...l.beam);
  pipe.setSun(U.uSun.value, l.half || 15, l.center);
}
export function initTextures() { U.tNoise.value = noiseTexture(); U.tCell.value = cellTexture(); U.tFacet.value = facetTexture(); U.tRamp.value = rampTexture(); U.tOct.value = octTex; const w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); w.needsUpdate = true; U.tWin.value = w; }
