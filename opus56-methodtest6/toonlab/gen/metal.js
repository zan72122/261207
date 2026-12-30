// 金属：研磨砥粒が引いた筋を 1 本ずつ描く。色はほぼ一定にし、表情は高さと粗さに持たせる。
// （実物の金属がのっぺりした色なのに質感が豊かなのは、反射のにじみ方が場所で変わるため）

import { clamp01, cos, hexToLinear, mix, sin, smooth } from './dmath.js';
import { derive, unit2 } from './hash.js';
import { fbm2, noise2 } from './noise.js';
import { drawStrokes } from './strokes.js';

export function compileMetal(p, seed, ctx) {
  const { size, px, y0, y1 } = ctx;
  const S = (k) => derive(seed, k);
  const n = size * (y1 - y0);
  const T = p.tile;
  const spread = p.brushAngle * 0.017453292519943295;
  const angle = (r, c) => (spread > 1.5 ? r(c) * 3.14159265 : (r(c) + r(c + 1) - 1) * spread);
  const cut = new Float32Array(n);
  const ridge = new Float32Array(n);
  if (p.brush > 0) {
    // 本数は面積と長さで決める。解像度を変えても同じ筋が同じ場所に出る。
    const cover = T * T / p.brushLength;
    drawStrokes(cut, size, y0, y1, S(1), Math.round(cover * p.density * 9), (r) => ({
      x: r(0), y: r(1), angle: angle(r, 2), len: p.brushLength * (0.25 + 1.5 * r(4)) / px, width: (0.05 + 0.13 * r(5)) / px, amp: 0.25 + 0.75 * r(6) * r(6), bend: (r(7) - 0.5) * 0.004,
    }), 'max');
    drawStrokes(ridge, size, y0, y1, S(2), Math.round(cover * p.density * 4), (r) => ({
      x: r(0), y: r(1), angle: angle(r, 2), len: p.brushLength * (0.4 + 2 * r(4)) / px, width: (0.10 + 0.45 * r(5)) / px, amp: 0.15 + 0.5 * r(6),
    }), 'max');
  }
  const scr = new Float32Array(p.scratches > 0 ? n : 0);
  if (p.scratches > 0) {
    drawStrokes(scr, size, y0, y1, S(3), Math.round(p.scratches * T * T * 0.004), (r) => ({
      x: r(0), y: r(1), angle: r(2) * 3.14159265, len: (1.5 + 34 * r(3) * r(3) * r(3)) / px, width: (0.05 + 0.10 * r(4)) / px, amp: 0.15 + 0.85 * r(5) * r(5) * r(5), bend: (r(6) - 0.5) * 0.35,
    }));
  }
  // 拭き傷：近くの傷どうしは向きが揃う。傷の位置で低い周波数のノイズを読み、向きを決める
  const wipe = new Float32Array(p.wipe > 0 ? n : 0);
  if (p.wipe > 0) {
    const ws = S(4), wq = Math.max(1, Math.round(T / 110));
    drawStrokes(wipe, size, y0, y1, S(5), Math.round(p.wipe * T * T * 0.42), (r) => {
      const X = r(0), Y = r(1);
      const flow = noise2(ws, X * wq, Y * wq, wq, wq) * 2.6;
      return { x: X, y: Y, angle: flow + (r(2) + r(3) - 1) * 0.55 + (r(7) < 0.12 ? 1.4 : 0), len: (5 + 40 * r(4) * r(4)) / px, width: (0.05 + 0.07 * r(5)) / px, amp: 0.12 + 0.88 * r(6) * r(6) * r(6) * r(6), bend: (r(8) - 0.5) * 0.35 };
    }, 'max');
  }
  // 水滴跡：しずくが集まった場所を先に決め、そのまわりに点を散らす
  const spot = new Float32Array(p.spots > 0 ? n : 0);
  if (p.spots > 0) {
    const groups = Math.max(1, Math.round(p.spots * T * T / 1500));
    for (let g = 0; g < groups; g += 1) {
      const R = (k) => unit2(S(6), g, k);
      const m = 3 + Math.floor(R(2) * R(2) * 26);
      for (let q = 0; q < m; q += 1) {
        const Q = (k) => unit2(S(7), g * 64 + q, k);
        const reach = 14 * Q(0) * R(3) / T;
        const cx = (R(0) + reach * cos(Q(1) * 6.2831853)) * size;
        const cy = (R(1) + reach * sin(Q(1) * 6.2831853)) * size;
        const rad = (0.35 + 1.5 * Q(2) * Q(2) * Q(2)) / px;
        const amp = 0.3 + 0.7 * Q(3);
        for (let yy = Math.ceil(cy - rad * 1.3); yy <= cy + rad * 1.3; yy += 1) {
          const Y = ((yy % size) + size) % size;
          if (Y < y0 || Y >= y1) continue;
          for (let xx = Math.ceil(cx - rad * 1.3); xx <= cx + rad * 1.3; xx += 1) {
            const d = Math.sqrt((xx - cx) * (xx - cx) + (yy - cy) * (yy - cy)) / rad;
            // 乾いた縁は途切れ途切れで、中はほとんど跡が残らない
            const w = noise2(S(8) + q, xx / rad * 1.6, yy / rad * 1.6);
            const e = d + 0.28 * w;
            const rim = smooth(0.55, 0.9, e) * (1 - smooth(0.92, 1.2, e)) * clamp01(0.45 + 1.3 * noise2(S(9) + q, xx / rad * 0.9, yy / rad * 0.9));
            const a = amp * (0.22 * (1 - smooth(0.6, 1.1, e)) + 0.6 * rim);
            const i = (Y - y0) * size + (((xx % size) + size) % size);
            if (a > spot[i]) spot[i] = a;
          }
        }
      }
    }
  }
  const base = hexToLinear(p.color);
  const tar = hexToLinear(p.tarnishColor);
  const sW = S(10), sM = S(11), sT = S(12), sP = S(13), sL = S(14);
  const wp = Math.max(1, Math.round(T / 120));
  const mp = Math.max(1, Math.round(T / 90));
  const pp = Math.max(2, Math.round(T / 1.4));
  const lp = Math.max(4, Math.round(T / 5));
  const directional = clamp01(1 - p.brushAngle / 30) * clamp01(p.brush * 3);

  return (x, y, out) => {
    const u = (x + 0.5) / size;
    const v = (y + 0.5) / size;
    const i = (y - y0) * size + x;
    const c = cut[i];
    const rg = ridge[i];
    const wave = noise2(sW, u * wp, v * wp, wp, wp) + 0.35 * noise2(sW + 1, u * wp * 3, v * wp * 3, wp * 3, wp * 3);
    // 砥石の当たりむら：筋と同じ向きに長い帯
    const band = directional > 0 ? directional * noise2(sL, u * 2, v * lp, 2, lp) : 0;
    const sm = fbm2(sM, u * mp, v * mp, mp, mp, 4, 0.55);
    const smudge = p.smudge * smooth(-0.05, 0.55, sm);
    const s = p.scratches > 0 ? scr[i] : 0;
    const wp1 = p.wipe > 0 ? wipe[i] * p.wipe : 0;
    const sp = p.spots > 0 ? spot[i] : 0;
    let pit = 0;
    if (p.pits > 0) pit = p.pits * smooth(0.45, 0.75, noise2(sP, u * pp, v * pp, pp, pp) + 0.25 * sm);
    let tn = 0;
    if (p.tarnish > 0) tn = p.tarnish * smooth(0.35 - p.tarnish * 0.7, 0.75 - p.tarnish * 0.4, fbm2(sT, u * mp * 2, v * mp * 2, mp * 2, mp * 2, 5, 0.6) + 0.4 * pit + 0.25 * c);

    out.h = 0.045 * p.wave * wave - p.brush * (0.0042 * c - 0.0026 * rg) - 0.010 * s - 0.0012 * wp1 + 0.0008 * sp - 0.05 * pit;
    const g = 1 + 0.03 * band - 0.07 * p.brush * c + 0.03 * rg * p.brush - 0.35 * pit - 0.05 * s - 0.02 * sp;
    out.r = mix(base[0] * g, tar[0], tn * 0.85);
    out.g = mix(base[1] * g, tar[1], tn * 0.85);
    out.b = mix(base[2] * g, tar[2], tn * 0.85);
    out.rough = p.roughness + p.roughVar * (0.10 * band + 0.13 * c * p.brush - 0.07 * rg * p.brush) + 0.20 * smudge * (0.5 + p.roughVar) + 0.16 * s + 0.17 * wp1 + 0.20 * sp + 0.35 * pit + 0.38 * tn;
    out.metal = 1 - 0.75 * tn - 0.3 * pit;
  };
}
