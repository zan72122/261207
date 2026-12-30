// 公園の「形」だけの定義。段階ごとの滑り台・階段・小道と、足を置ける高さ。描画を含まない。
import { v, clamp, lerp, smooth, TAU } from './m.js';
import { Track } from './track.js';

export const VASE = [10.3, 0, 3.7];
export const LAND = [7.95, 0, 3.75];
export const POND = { x: 3.4, z: -10.2, rx: 7.2, rz: 3.6 };
export const TROUGH = { r: .82, half: 1.16 };
export const STEP = { rise: .2, run: .27, width: 1.7 };
export const PLAT = { x: -6.2, z: -1.6, half: .95 };
const HEIGHTS = [4.2, 6, 7.8];

export function hill(x, z) {
  // 遊び場は平ら。外へ行くほどゆるい丘。
  const d = Math.hypot(x * .82, (z - .5) * 1.12), e = smooth(13.5, 30, d);
  let h = e * (1.6 + 1.5 * Math.sin(x * .16 + 1.2) + 1.3 * Math.cos(z * .19 - x * .05)) + smooth(24, 60, d) * 3.5;
  h += .07 * Math.sin(x * .55 + z * .3) * Math.sin(z * .5 - .7) * smooth(5, 9, d);
  if (z > 6) h *= 1 - .75 * smooth(6, 14, z);
  const px = (x - POND.x) / POND.rx, pz = (z - POND.z) / POND.rz, pd = Math.hypot(px, pz);
  const flat = 1 - smooth(1.05, 1.7, pd); h = lerp(h, .05, flat);
  h -= .75 * (1 - smooth(.62, 1.02, pd));
  return h;
}

function helix(cx, cz, r, a0, turns, y0, y1, n) {
  const out = []; for (let i = 0; i <= n; i++) { const a = a0 + TAU * turns * i / n; out.push([cx + Math.cos(a) * r, lerp(y0, y1, i / n), cz + Math.sin(a) * r]); } return out;
}
const END = [[4.4, .62, 2.95], [6.3, .5, 3.45]];
const SLIDES = [
  () => [[-5.3, 4.2, -1.6], [-4.3, 4.0, -1.6], [-2.3, 2.95, -1.0], [-.2, 1.98, .5], [2.1, 1.15, 1.95], ...END],
  () => [[-5.3, 6, -1.6], [-4.3, 5.82, -1.75], [-1.8, 5.05, -3.0], [1.3, 4.35, -4.05], [3.7, 3.85, -4.0], [5.25, 3.56, -3.35], [5.85, 3.3, -1.95], [5.25, 3.05, -.6], [3.7, 2.78, .05], [1.2, 2.4, .05], [-.7, 2.1, .05], [-1.95, 1.9, .15], [-3.05, 1.7, .62], [-3.5, 1.52, 1.65], [-3.05, 1.34, 2.7], [-1.95, 1.2, 3.15], [.8, .95, 3.05], ...END],
  () => [[-5.3, 7.8, -1.6], [-4.3, 7.62, -1.75], [-2.2, 7.05, -3.3], [.4, 6.55, -4.9], ...helix(1.3, -2.2, 2.85, -Math.PI * .28, 1.42, 6.05, 1.9, 13), [-1.65, 1.66, .3], [-2.78, 1.5, .76], [-3.25, 1.36, 1.86], [-2.78, 1.22, 2.96], [-1.65, 1.09, 3.42], [1.4, .87, 3.2], ...END],
];

export const STAGES = HEIGHTS.map((h, i) => {
  const n = Math.round(h / STEP.rise), top = PLAT.x - PLAT.half, bx = top - n * STEP.run, z = PLAT.z;
  const slide = new Track(SLIDES[i](), { bank: i ? .75 : .8, soft: i ? .42 : 0 });
  const path = new Track([[LAND[0], 0, LAND[2]], [6.3, 0, 5.4], [2.6, 0, 6.5], [-3, 0, 6.5], [Math.max(bx + 3.6, -9.2), 0, 5.6], [bx - .2, 0, 3.7], [bx - 1.75, 0, 1.6], [bx - 1.7, 0, -.55], [bx - .75, 0, z - .02], [bx, 0, z]]);
  const climbLen = Math.hypot(n * STEP.run, h);
  return { i, h, n, bx, top, z, slide, path, climbLen, stairs: { bx, top, n, z } };
});

// 階段の i 段目（1..n）の踏面の中心
export const stairPoint = (st, i) => [st.bx + (i - .5) * STEP.run, i * STEP.rise, st.z];
export function onStairs(st, x, z) { return Math.abs(z - st.z) < STEP.width / 2 + .1 && x > st.bx - .02 && x < st.top + .01; }
export function groundY(st, x, z) {
  if (Math.abs(z - PLAT.z) < 1.1 && x >= st.top - .001 && x < PLAT.x + PLAT.half + .25) return st.h;
  if (onStairs(st, x, z)) return clamp(Math.ceil((x - st.bx) / STEP.run), 0, st.n) * STEP.rise;
  return hill(x, z);
}
// 足の置き場。階段の上では踏面の中ほどへ寄せる。
export function foothold(st, x, z) {
  if (onStairs(st, x, z)) { const i = clamp(Math.ceil((x - st.bx) / STEP.run), 1, st.n); return [st.bx + (i - .56) * STEP.run, i * STEP.rise, z]; }
  if (Math.abs(z - st.z) < 1 && x > st.top - .02 && x < st.top + .12 && st.h) return [st.top + .12, st.h, z];
  return [x, groundY(st, x, z), z];
}

// 空の虹。左の雲から右の器へ。中央の頂から滑り降りる。
export const RAINBOW = (() => {
  const pts = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * (1 - i / 28), c = Math.cos(a), s = Math.sin(a); pts.push([-3.6 + c * 16.6, -.6 + s * 14.2, -8.6 + (i / 28) * 1.5]); } return new Track(pts);
})();
// 3段目の滑り台と終点が重ならないよう、手前へ大きくまわって降りる
export const FINALE = new Track([[-5.2, 13.4, -7.8], [-3.2, 13.5, -7.7], [0, 12.9, -7.2], [3.2, 11.3, -6.2], [6.6, 9.1, -5.2], [9.4, 7.0, -4.0], [10.4, 5.6, -1.4], [8.6, 4.6, 1.3], [5, 3.75, 2.3], [1.4, 3.15, 2.2], [-1.6, 2.75, 2.2], [-3.5, 2.42, 2.9], [-4.0, 2.1, 4.2], [-3.0, 1.8, 5.55], [-.9, 1.45, 6.1], [1.5, 1.1, 6.0], [3.6, .75, 5.8], [5.3, .5, 5.6]], { bank: 1.0, soft: .42 });
