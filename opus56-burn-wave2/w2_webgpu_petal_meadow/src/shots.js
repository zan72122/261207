// 納品画角8点と監査画角。すべて同じシーンをカメラだけ変えて撮る
const Y = (w, x, z) => w.T.heightAt(x, z);
import { PRINCESS as P } from './world/terrain.js';
export const SHOTS = {
  wide: (w) => ({ eye: [1.6, Y(w, 1.6, -0.4) + 2.95, -0.4], target: [-0.6, 41.5, -60], fov: 44, sh1: [-10, 34, -80, 130] }),
  empty: (w) => ({ ...SHOTS.wide(w), hide: true }),
  princess: (w) => { const y = Y(w, P.x, P.z); return { eye: [P.x + 2.6, y + 1.35, P.z + 3.5], target: [P.x, y + 0.92, P.z], fov: 30, sh1: [P.x, y, P.z - 15, 70] }; },
  face: (w) => { const y = Y(w, P.x, P.z); return { eye: [P.x + 0.84, y + 1.66, P.z + 0.76], target: [P.x - 0.01, y + 1.555, P.z + 0.03], fov: 25, sh1: [P.x, y, P.z - 15, 70] }; },
  mid: (w) => ({ eye: [-14, Y(w, -14, -40) + 7, -40], target: [-60, 11, -97], fov: 42 }),
  far: (w) => ({ eye: [8, Y(w, 8, -6) + 5, -6], target: [30, Y(w, 30, -430) + 8, -430], fov: 13 }),
  top: (w) => ({ eye: [20, 640, -120], target: [20, 0, -290], fov: 50, sh1: [0, 20, -100, 190], sh2: [70, 20, -420, 400] }),
  detail: (w) => ({ eye: [1.55, Y(w, 1.55, -6.9) + 0.62, -6.9], target: [2.75, Y(w, 2.75, -8.7) + 0.14, -8.7], fov: 36, sh1: [2, 53, -9, 26] }),
  // 遠景の抜き打ち
  a1: (w) => ({ eye: [8, 60, -6], target: [150, 60, -520], fov: 14 }), a2: (w) => ({ eye: [60, Y(w, 60, -330) + 9, -330], target: [15, Y(w, 15, -440) + 5, -440], fov: 40 }),
  hill: (w) => ({ eye: [95, Y(w, 95, 60) + 14, 60], target: [0, 46, -8], fov: 38 }), south: (w) => ({ eye: [4, Y(w, 4, -12) + 3, -12], target: [0, 44, 60], fov: 45 }),
};
export const shotCam = (w, k) => SHOTS[k](w);
