// 木目：丸太を板に挽いた断面をそのまま計算する。
// 板 1 枚ごとに「丸太のどこを、どの角度で切ったか」を持たせ、年輪の中心からの距離で縞を出す。
// 継ぎ目は板の目地に落ちるので、板の内部は周期ノイズに縛られない（繰り返しが見えにくい）。

import { clamp01, hexToLinear, mix, smooth } from './dmath.js';
import { derive, hash2, unit2 } from './hash.js';
import { noise1, noise2 } from './noise.js';
import { drawStrokes } from './strokes.js';

export function compileWood(p, seed, ctx) {
  const { size, px, y0, y1 } = ctx; // px = 1 画素の mm
  const S = (k) => derive(seed, k);
  const T = p.tile;
  const rows = p.rows;
  const B = p.boards;
  const W = T / rows;
  const L = T / B;
  const jit = B > 1 ? p.lengthJitter * 0.45 : 0;
  const sRow = S(1), sBoard = S(2), sWob = S(3), sFib = S(4), sTone = S(5), sSm = S(6), sRing = S(7), sCut = S(8);
  // 画素より細かい波は、折り返しノイズになる前に振幅を落とす
  const seen = (mm) => clamp01(mm / px * 0.7 - 0.7);

  const boards = [];
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < B; k += 1) {
      const id = r * 64 + k;
      const u = (c) => unit2(sBoard, id, c);
      const quarter = u(0) < p.cut;
      const sign = u(1) < 0.5 ? -1 : 1;
      boards.push({
        // 板目は年輪の接線近く、柾目は中心から横に離れた所を切る
        t0: quarter ? sign * (W * 0.5 + 25 + 90 * u(2)) : (u(2) - 0.5) * W * 0.9,
        d0: quarter ? 2 + 14 * u(3) : 6 + 60 * u(3),
        slopeD: quarter ? 0.012 * (u(4) - 0.5) : (u(4) < 0.5 ? -1 : 1) * (0.016 + 0.034 * u(17)), // 丸太は必ず先細りなので、板目では 0 にしない
        slopeT: 0.02 * (u(5) - 0.5),
        ring: p.ringWidth * (0.7 + 0.7 * u(6)),
        tone: (u(7) + u(8) - 1) * p.variation,
        warm: (u(9) - 0.5) * p.variation,
        con: 1 + p.variation * (1.1 * u(16) * u(16) * u(16) - 0.4), // 年輪がくっきり出る板と、ほとんど見えない板
        lift: (u(10) - 0.5) * 0.2 * clamp01(p.gap),
        dir: u(11) < 0.5 ? -1 : 1,
        knot: u(12) < p.knots ? { s: (0.15 + 0.7 * u(13)) * L, t: (u(14) - 0.5) * W * 0.7, r: Math.min(W * 0.16, 3 + 9 * u(15)) } : null,
        n: hash2(sBoard, id, 99),
      });
    }
  }

  // 導管（ring-porous 材の短い濃い筋）と擦り傷は 1 本ずつ描く
  const poreField = new Float32Array(size * (y1 - y0));
  if (p.pores > 0) {
    drawStrokes(poreField, size, y0, y1, S(20), Math.round(p.pores * T * T * 0.055), (r) => {
      const w = (0.18 + 0.2 * r(4)) / px;
      const wide = Math.max(w, 0.8); // 画素より細い導管は、幅を保って薄くする
      return { x: r(0), y: r(1), angle: (r(2) - 0.5) * 0.05, len: (3 + 11 * r(3) * r(3)) / px, width: wide, amp: (0.55 + 0.45 * r(5)) * Math.sqrt(w / wide) };
    });
  }
  const scratchField = new Float32Array(p.wear > 0 ? size * (y1 - y0) : 0);
  if (p.wear > 0) {
    drawStrokes(scratchField, size, y0, y1, S(21), Math.round(p.wear * T * T * 0.0011), (r) => ({
      x: r(0), y: r(1), angle: (r(2) - 0.5) * (r(3) < 0.7 ? 0.7 : 3.1), len: (6 + 60 * r(4) * r(4)) / px, width: (0.15 + 0.25 * r(5)) / px, amp: 0.2 + 0.8 * r(6) * r(6), bend: (r(7) - 0.5) * 0.12,
    }));
  }

  const early = hexToLinear(p.early);
  const late = hexToLinear(p.late);
  const pore = hexToLinear(p.pore);
  // 繊維は 0.55mm が基準。画素がそれより粗いときは消さずに、描ける最小の太さ（約 1.4 画素）へ束ねる
  const fine = Math.max(0.55, 1.4 * px), mid = Math.max(1.5, 3 * px);
  const aFine = p.fiber, aMid = p.fiber;
  const smP = Math.max(1, Math.round(T / 160));

  return (x, y, out) => {
    const u = (x + 0.5) / size;
    const v = (y + 0.5) / size;
    const i = (y - y0) * size + x;
    const ry = v * rows;
    const row = Math.floor(ry);
    let t = (ry - row - 0.5) * W;
    // 板の区切り（境界 k は k + ずれ にある）
    const xx = u * B + unit2(sRow, row, 7);
    let k = Math.floor(xx);
    const cutAt = (q) => q + (unit2(sCut, row, ((q % B) + B) % B) - 0.5) * 2 * jit;
    let a = cutAt(k);
    let b;
    if (xx < a) { b = a; k -= 1; a = cutAt(k); } else {
      b = cutAt(k + 1);
      if (xx >= b) { k += 1; a = b; b = cutAt(k + 1); }
    }
    const bd = boards[row * B + (((k % B) + B) % B)];
    const s0 = (xx - a) * L;
    const s1 = (b - xx) * L;
    const s = bd.dir > 0 ? s0 : s1;
    const tl = t * bd.dir;

    // --- 年輪：髄（丸太の中心）からの距離
    const wob = noise2(sWob ^ bd.n, s / 260, tl / 70) * 6 + noise2(derive(sWob, 1) ^ bd.n, s / 90, tl / 24) * 0.7;
    const f1 = noise2(sFib ^ bd.n, tl / fine, s / 34) * aFine;
    const f2 = noise2(derive(sFib, 2) ^ bd.n, tl / mid, s / 80) * aMid;
    let dz = bd.d0 + bd.slopeD * s + wob * p.figure;
    let dt = tl - bd.t0 - bd.slopeT * s;
    let knotM = 0;
    let knotR = 0;
    if (bd.knot) {
      const ks = (s - bd.knot.s) / 1.9;
      const kt = tl - bd.knot.t;
      knotR = Math.sqrt(ks * ks + kt * kt) + noise2(sWob ^ bd.n, ks / 6, kt / 6) * 1.2;
      const q = knotR / bd.knot.r;
      knotM = 1 - smooth(0.85, 1.15, q);
      dz += bd.knot.r * 1.5 * 1 / (1 + q * q * 0.8); // 節のまわりで年輪が避ける
    }
    const rad = Math.sqrt(dt * dt + dz * dz) + 1e-6;
    // 年輪が板の面の上でどれだけ引き伸ばされるか（面に沿った変化率）。板目の山の頂点で小さくなる
    const gt = Math.abs(dt) / rad;
    const gs = (Math.abs(bd.slopeD) + 0.006) * Math.abs(dz) / rad;
    // 繊維 1 束ごとに縁がわずかにずれる。ずれは面の上の長さ（幅方向 0.25mm、長さ方向 2.5mm ほど）で決める
    let rho = (rad + (0.28 * f1 + 0.6 * f2) * (0.25 * gt + 2.5 * gs)) / bd.ring;
    if (knotM > 0.5) rho = knotR / Math.max(0.9, bd.ring * 0.35);
    rho += 1.5 * noise1(sRing ^ bd.n, 0, rho * 0.23) + 0.35 * noise1(sRing ^ bd.n, 5, rho * 0.9); // 広い年と狭い年
    const ri = Math.floor(rho);
    const ph = rho - ri;
    const seenRing = clamp01(bd.ring / px * 0.5 - 0.6); // 年輪が画素に近づいたら平均色へ
    // 1 本の年輪も、場所によって濃くなったり消えかけたりする
    const along = noise2(derive(sRing, 9) ^ bd.n, s / 95, rho * 0.8);
    const strength = clamp01(0.25 + 0.75 * unit2(sRing ^ bd.n, ri, 1) + 0.45 * along) * seenRing;
    // 接線に近い所では 1 本の年輪が幅広く引き伸ばされる。晩材（濃い線）は細いまま、外側の縁は画素の幅で切れる
    const flat = 1 - smooth(0.05, 0.55, gt);
    const edge = clamp01(Math.max(0.05, Math.min(0.2, (gt + gs) / bd.ring * px * 3)));
    const lateW = (0.30 * smooth(0.1, 0.7, ph) + 0.70 * smooth(0.42 + 0.26 * flat, 0.93, ph)) * (1 - smooth(1 - edge, 1, ph)) * strength;

    // --- 繊維・色むら
    const streak = noise2(sTone ^ bd.n, s / 420, tl / 13);
    const vein = noise2(derive(sTone, 4) ^ bd.n, s / 140 + wob * 0.05, tl / 4.2) * 0.6 + noise2(derive(sTone, 5) ^ bd.n, s / 70, tl / 2.1) * 0.4; // 年輪とは別に走る、にじんだ筋
    const cloud = noise2(derive(sTone, 3) ^ bd.n, s / 110, tl / 45);

    const m = clamp01(lateW * p.ringContrast * bd.con * (1 + 0.55 * f1 + 0.45 * f2) + 0.14 + (0.18 * streak + 0.42 * vein) * p.ringContrast + 0.09 * f1 + 0.13 * f2);
    let g = 1 + bd.tone * 0.42 + 0.17 * f1 + 0.10 * f2 + 0.07 * cloud;
    let R = mix(early[0], late[0], m);
    let G = mix(early[1], late[1], m);
    let Bl = mix(early[2], late[2], m);
    const warm = bd.warm * 0.28 + streak * 0.06;
    R *= g * (1 + warm * 0.35);
    G *= g;
    Bl *= g * (1 - warm * 0.8);
    if (knotM > 0) {
      const kd = knotM * (0.62 + 0.25 * lateW);
      R = mix(R, pore[0] * 1.5, kd); G = mix(G, pore[1] * 1.3, kd); Bl = mix(Bl, pore[2] * 1.2, kd);
    }

    // --- 導管は早材に集まる
    const po = p.pores > 0 ? poreField[i] * (1 - 0.7 * smooth(0.2, 0.6, ph)) * (1 - knotM) : 0;
    const pd = po * 0.62;
    R = mix(R, pore[0], pd); G = mix(G, pore[1], pd); Bl = mix(Bl, pore[2], pd);

    // --- 板の縁
    const at = t < 0 ? -t : t;
    let e = W * 0.5 - at;
    const eEnd = s0 < s1 ? s0 : s1;
    if (eEnd < e) e = eEnd;
    e -= p.gap * 0.5;
    // 目地が 1 画素より細いときは、画素に占める割合だけ暗くする
    const inGap = (1 - clamp01(e / px + 0.5)) * (p.gap < px ? p.gap / px : 1);
    const bev = p.bevel > 0 ? clamp01(1 - e / p.bevel) : 0;
    const scr = p.wear > 0 ? scratchField[i] : 0;
    const edgeWear = p.wear * bev * (1 - inGap) * clamp01(0.5 + cloud + f2);

    let h = bd.lift + 0.007 * lateW + 0.004 * vein + 0.010 * f1 + 0.012 * f2 - 0.11 * po - 0.05 * scr;
    h += 0.0010 * W * (2 * t / W) * (2 * t / W) * (bd.warm > 0 ? 1 : -1); // 反り
    h -= bev * bev * p.bevel * 0.45;
    h = mix(h, -p.bevel * 0.5 - (p.gap < 0.6 ? p.gap * 0.6 : 0.9), inGap); // 糊で詰まった細い目地は浅い

    const dark = 1 - 0.86 * inGap - 0.22 * bev * bev * (1 - inGap);
    const lift = 1 + 0.10 * scr + 0.16 * edgeWear;
    out.r = R * dark * lift; out.g = G * dark * lift; out.b = Bl * dark * lift;
    out.h = h;
    const sm = noise2(sSm, u * smP, v * smP, smP, smP) + 0.5 * noise2(sSm + 9, u * smP * 4, v * smP * 4, smP * 4, smP * 4);
    out.rough = p.roughness + p.roughVar * (0.16 * sm + 0.05 * bd.warm) + 0.30 * po - 0.07 * lateW + 0.03 * f1 + 0.22 * scr + 0.15 * edgeWear + 0.45 * inGap + 0.1 * knotM;
    out.metal = 0;
  };
}
