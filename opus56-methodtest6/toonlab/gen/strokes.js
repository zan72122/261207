// ストローク層：有限の長さを持つ線を 1 本ずつトーラス上に描く。
// 引き伸ばしたノイズでは「始まりと終わりのある傷・毛羽・導管」が出せないため、別の道具として持つ。
// 線 k の形はカウンタ型ハッシュ hash(seed, k, ch) で決まるので、行分割して並列に描いても
// 結果は 1 ビットも変わらない。

import { sin, cos } from './dmath.js';
import { unit2 } from './hash.js';

/**
 * field(Float32Array, size x (y1-y0)) へ count 本を描く。
 * shape(r, k) は { x, y, angle, len, width, amp, bend } を返す（位置は 0..1、長さは px）。
 * r(ch) は k 番目の線の ch 番目の乱数 [0,1)。
 * mode: 'max' は濃い方を残す、'add' は加算。
 */
export function drawStrokes(field, size, y0, y1, seed, count, shape, mode = 'max') {
  let k = 0;
  const r = (ch) => unit2(seed, k, ch);
  for (k = 0; k < count; k += 1) {
    const s = shape(r, k);
    const cx = cos(s.angle);
    const cy = sin(s.angle);
    const horizontal = cx * cx >= cy * cy;
    const major = horizontal ? cx : cy;
    const minor = horizontal ? cy : cx;
    const slope = minor / major;
    const half = s.len * 0.5 * (major < 0 ? -major : major);
    if (half < 0.5) continue;
    const mc = (horizontal ? s.x : s.y) * size;
    const nc = (horizontal ? s.y : s.x) * size;
    const hw = s.width * 0.5;
    const thin = s.width < 1 ? s.width : 1; // 1px より細い線は濃さで表す
    const bend = s.bend || 0;
    const m0 = Math.ceil(mc - half);
    const m1 = Math.floor(mc + half);
    for (let m = m0; m <= m1; m += 1) {
      const t = (m - mc) / half; // -1..1
      const taper = 1 - t * t;
      const n = nc + (m - mc) * slope + bend * (t * t - 0.33) * half;
      const lo = Math.ceil(n - hw - 1);
      const hi = Math.floor(n + hw + 1);
      for (let q = lo; q <= hi; q += 1) {
        const d = q < n ? n - q : q - n;
        let c = hw + 0.5 - d;
        if (c <= 0) continue;
        if (c > 1) c = 1;
        let X = horizontal ? m : q;
        let Y = horizontal ? q : m;
        Y %= size; if (Y < 0) Y += size;
        if (Y < y0 || Y >= y1) continue;
        X %= size; if (X < 0) X += size;
        const i = (Y - y0) * size + X;
        const a = c * thin * taper * s.amp;
        if (mode === 'add') field[i] += a;
        else if (a > field[i]) field[i] = a;
      }
    }
  }
}
