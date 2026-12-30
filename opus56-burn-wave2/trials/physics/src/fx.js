// 粒子の演出（担当5）。粒子エンジン（particles.js）の上に「いつ・どこへ・何色で・何個」を組む。
//
// 使い方（統合者）
//  ・1歩に1回、P.step() の直前に fx.ambient(stage, view) を必ず呼ぶ。空気の粒のほかに、飛んでいる光の玉・時間差の輪・段階の祝いの「時計」もここで進む
//  ・land / wake は1歩に何百回呼ばれてもよい（内部の持ち点で間引く）。drain / stir / pour / finale は続いている間、毎歩呼ぶ
//  ・finale(t) の t は 0 から始まる秒。t が戻ったら最初からやり直す。約8秒で自然に収まる
//  ・毎歩のメモリ確保はない（opts・光の玉・予約はすべて使い回し）
import { life, size, speed, zone, color, shape, spin, gravity, drag, drift, attract, swirl, fade, grow, colorTo } from './particles.js';

const PI = Math.PI, TAU = PI * 2;
// 色（OKLCH）。純白は使わず、明るい所も必ず少し色を含ませる
const CREAM = [0.97, 0.04, 92], PEACH = [0.93, 0.07, 55], ROSE = [0.90, 0.08, 5], LILAC = [0.90, 0.07, 305], AQUA = [0.93, 0.07, 215], MINT = [0.94, 0.08, 160];
const GOLD = [0.88, 0.15, 88], HONEY = [0.82, 0.16, 70], MOON = [0.96, 0.07, 98], MOONB = [0.90, 0.06, 265];
const RAIN = [[0.74, 0.19, 12], [0.80, 0.16, 55], [0.91, 0.16, 98], [0.86, 0.17, 150], [0.82, 0.13, 215], [0.72, 0.16, 268], [0.74, 0.18, 318]];
const PETALS = [[0.86, 0.14, 8], [0.82, 0.17, 2], [0.92, 0.11, 55], [0.88, 0.13, 345], [0.95, 0.09, 92]];
const CONF = [[0.76, 0.19, 8], [0.82, 0.16, 58], [0.92, 0.16, 98], [0.86, 0.16, 155], [0.80, 0.14, 228], [0.76, 0.16, 305], [0.95, 0.06, 80]];
// 変化の曲線
const soft = u => Math.min(1, u * 5) * Math.min(1, (1 - u) * 2.5);                                    // すっと現れ、ゆっくり消える
const hold = u => u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;                                               // しばらく保ってから消える
const blink = u => Math.sqrt(Math.sin(u * PI)) * (0.22 + 0.78 * Math.pow(0.5 - 0.5 * Math.cos(u * TAU * 4), 1.6)); // 蛍の明滅
const glitter = u => (1 - u) * (0.45 + 0.55 * Math.abs(Math.sin(u * PI * 5)));                        // ちらちら
const pop = u => u < 0.86 ? Math.min(1, u * 7) : 1 + (u - 0.86) * 2.4;                                 // 泡：ぷくっと出て最後に少しふくらんで消える

export function makeFx(P, R) {
  const D = (n, d) => P.define('fx.' + n, d), UP = PI / 2;
  // ---- 共通の素材
  D('dust', { max: 180, add: 0.4, init: [life(18, 30), size(20, 36), zone(6), color([CREAM, PEACH, ROSE], { keep: 0.7 }), shape('dot')], act: [drag(0.07), gravity(-0.012), colorTo([CREAM]), fade(0.55, 0, 'out'), grow(0.5, 1.6, 'out')] });
  D('smoke', { max: 160, add: 0.3, init: [life(34, 58), size(60, 110), zone(18), speed(1.8, 5.4, 'out'), color([PEACH, ROSE, LILAC, CREAM]), shape('dot')], act: [drag(0.075), gravity(-0.02), fade(0.5, 0, 'in'), grow(0.35, 1.2, 'out')] });
  D('glint', { max: 700, add: 0.3, init: [life(20, 38), size(16, 32), zone('circle', 28, 16), speed(1.4, 3.8, 'out'), color([CREAM, GOLD, PEACH], { keep: 0.25 }), shape('sparkle', 'sparkle', 'dot'), spin(-0.04, 0.04, -0.3, 0.3)], act: [drag(0.075), grow(0, 1, 'early'), fade(1, 0, 'late')] });
  D('burst', { max: 900, add: 0.25, init: [life(34, 62), size(16, 36), zone(30), speed(3, 10, 'out'), color([GOLD, CREAM, PEACH], { keep: 0.3 }), shape('sparkle', 'sparkle', 'dot'), spin(-0.08, 0.08)], act: [gravity(0.07), drag(0.055), grow(0.1, 1, u => Math.min(1, u * 3.2)), fade(0, 1, u => glitter(u) * 1.25)] });
  D('glow', { max: 160, add: 0.85, init: [life(14, 22), size(200, 230), color([[0.88, 0.12, 80]]), shape('dot')], act: [fade(0.6, 0, 'out'), grow(0.35, 1, 'out')] });
  D('lit', { max: 80, add: 0.7, init: [life(16, 24), size(84, 100), color([CREAM]), shape('dot')], act: [fade(0.34, 0, 'out'), grow(0.6, 1.1, 'out')] }); // 起きた子の足もとの淡い光。顔を白く飛ばさない濃さ
  D('ring', { max: 160, add: 0.3, init: [life(20, 26), size(96, 104), color([CREAM]), shape('ring')], act: [fade(0.85, 0, 'linear'), grow(0.15, 1, 'out')] });
  D('halo', { max: 60, add: 0.5, init: [life(44, 54), size(1000, 1000), color([MOON]), shape('ring')], act: [fade(0.8, 0, 'linear'), grow(0.05, 1, 'out')] });
  D('cross', { max: 60, add: 0.9, init: [life(16, 22), size(84, 104), color([CREAM, GOLD]), shape('sparkle'), spin(0.012, 0.03, 0, 0.5)], act: [fade(0.95, 0, 'out'), grow(0.3, 1, 'out')] });
  D('hearts', { max: 120, add: 0.1, init: [life(44, 70), size(20, 34), zone(20), speed(1.6, 4, PI * 0.2, PI * 0.8), color([[0.78, 0.17, 5], [0.84, 0.13, 0], [0.82, 0.14, 345]]), shape('heart'), spin(-0.01, 0.01, -0.4, 0.4)], act: [drag(0.03), gravity(-0.02), drift(10, 60), grow(0, 1, 'back'), fade(1, 0, 'late')] });
  // ---- 光の玉（くもへ飛ぶ）・流れ星・打ち上げ
  D('tail', { max: 1100, add: 0.5, init: [life(20, 32), size(18, 27), speed(0, 0.35), color([CREAM, MOON, AQUA], { keep: 0.2 }), shape('dot')], act: [fade(0.8, 0, 'linear'), grow(1, 0.12, 'linear')] });
  D('head', { max: 160, add: 0.65, init: [life(2, 2), size(46, 54), color([CREAM]), shape('dot')], act: [] });
  D('core', { max: 160, add: 0.4, init: [life(2, 2), size(34, 40), color([CREAM]), shape('sparkle'), spin(0, 0, -0.2, 0.2)], act: [] });
  D('fall', { max: 260, add: 0.4, init: [life(24, 44), size(9, 18), speed(0.2, 1.1), color([CREAM, GOLD], { keep: 0.4 }), shape('sparkle'), spin(-0.05, 0.05)], act: [gravity(0.05), drag(0.03), fade(0, 1, glitter)] });
  D('fly', { max: 120, add: 0.7, init: [life(46, 54), size(20, 26), speed(3, 6, PI * 0.15, PI * 0.85), color([CREAM]), shape('dot')], act: [attract(0, 0.9), fade(1, 0.5), grow(1, 0.6)] }); // 玉の席が足りない時の代役
  // ---- たまご
  D('shell', { max: 260, add: 0, init: [life(46, 74), size(32, 54), zone(24), speed(3.6, 8.4, PI * 0.1, PI * 0.9), color([[0.97, 0.03, 90], [0.95, 0.05, 70], [0.94, 0.05, 330], [0.95, 0.05, 210]], { keep: 0.6 }), shape('petal'), spin(-0.09, 0.09)], act: [gravity(0.21), drag(0.014), fade(1, 0, 'late'), grow(0.7, 1, 'early')] });
  D('jet', { max: 200, add: 0.7, stretch: 0.5, init: [life(16, 26), size(9, 15), zone(10), speed(6, 13, PI * 0.18, PI * 0.82), color([CREAM, GOLD], { keep: 0.5 }), shape('streak')], act: [drag(0.1), fade(1, 0, 'in')] });
  // ---- 泡と流れ
  D('bub', { max: 320, add: 0.15, init: [life(70, 130), size(18, 58), speed(1.8, 5, PI * 0.42, PI * 0.58), color([AQUA, LILAC, MINT, ROSE]), shape('bubble')], act: [drift(12, 70), grow(0, 1, pop), fade(1, 0, u => u < 0.88 ? 0 : (u - 0.88) / 0.12)] });
  D('flow', { max: 260, add: 0.7, stretch: 0.45, init: [life(20, 34), size(8, 14), speed(5, 11, -PI * 0.56, -PI * 0.44), color([GOLD, CREAM, AQUA, ROSE]), shape('streak')], act: [gravity(0.12), fade(0, 1, 'bell')] });
  D('mote', { max: 260, add: 0.35, init: [life(28, 50), size(14, 28), zone(30), speed(0.2, 0.9), color([CREAM, GOLD], { keep: 0.5 }), shape('sparkle', 'dot'), spin(-0.03, 0.03)], act: [gravity(0.045), drag(0.02), fade(0, 1, u => glitter(u) * Math.min(1, u * 8)), grow(0.4, 1, 'early')] });
  // ---- 段階の祝い
  D('bead', { max: 440, add: 0.75, init: [life(136, 160), size(24, 42), zone(9), color(RAIN), shape('dot', 'dot', 'dot', 'heart', 'sparkle')], act: [drag(0.075), fade(1, 0, u => u < 0.62 ? 0 : (u - 0.62) / 0.38), grow(0.4, 1, 'early')] });
  D('petal', { max: 420, add: 0, init: [life(140, 230), size(26, 46), zone(60, 20), speed(6, 21, PI * 0.3, PI * 0.7), color(PETALS), shape('petal'), spin(-0.05, 0.05)], act: [gravity(0.055), drag(0.028), drift(34, 95), fade(1, 0, 'late'), grow(0.3, 1, 'early')] });
  D('lamp', { max: 260, add: 0.75, init: [life(140, 230), size(30, 58), zone(90, 50), speed(1, 7, PI * 0.3, PI * 0.7), color([[0.84, 0.20, 122], [0.86, 0.18, 104], [0.84, 0.18, 145]]), shape('dot')], act: [drag(0.016), drift(26, 110), fade(0, 1, blink)] });
  D('twink', { max: 200, add: 0.7, init: [life(34, 70), size(26, 64), color([CREAM, AQUA, LILAC, MOON]), shape('sparkle'), spin(0, 0.015, -0.1, 0.1)], act: [fade(0, 1, 'bell'), grow(0.3, 1, 'bell')] });
  D('moon', { max: 460, add: 0.65, init: [life(110, 190), size(12, 30), zone(80, 30), speed(2.5, 8, PI * 0.36, PI * 0.64), color([[0.92, 0.12, 95], MOON, MOONB, LILAC]), shape('dot', 'sparkle'), spin(-0.02, 0.02)], act: [drag(0.014), gravity(0.012), drift(20, 120), fade(0, 1, u => soft(u) * (0.65 + 0.35 * Math.sin(u * 40)))] });
  D('spiral', { max: 420, add: 0.7, init: [life(80, 120), size(12, 38), zone(34), color([[0.88, 0.15, 90], [0.92, 0.12, 95], MOON, LILAC, AQUA]), shape('dot', 'dot', 'sparkle'), spin(-0.02, 0.02)], act: [drag(0.012), fade(0, 1, soft), grow(0.4, 1, 'out')] });
  D('bigbub', { max: 90, add: 0.12, init: [life(120, 200), size(44, 118), zone(60, 30), speed(2.2, 5, PI * 0.44, PI * 0.56), color([AQUA, LILAC, MOON, ROSE, MOONB]), shape('bubble')], act: [drag(0.004), drift(26, 130), grow(0, 1, pop), fade(1, 0, u => u < 0.9 ? 0 : (u - 0.9) * 10)] });
  // ---- 花火と満杯の祝い
  D('fw', { max: 900, add: 0.45, stretch: 0.8, init: [life(48, 78), size(14, 20), color(RAIN, { keep: 0.1 }), speed(9.5, 12.5), shape('streak')], act: [drag(0.052), gravity(0.045), fade(1, 0, 'late'), grow(0.35, 1, 'early')] });
  D('fwin', { max: 700, add: 0.45, init: [life(36, 66), size(14, 30), color([CREAM, GOLD, PEACH]), speed(1.5, 9), shape('sparkle', 'dot')], act: [drag(0.05), gravity(0.04), fade(0, 1, glitter)] });
  D('fwdot', { max: 700, add: 0.25, init: [life(62, 82), size(24, 32), color(RAIN, { keep: 0.12 }), shape('dot')], act: [drag(0.06), gravity(0.022), fade(1, 0, 'late'), grow(0.5, 1, 'early')] });
  D('gbead', { max: 200, add: 0.35, init: [life(56, 72), size(20, 28), color([[0.86, 0.17, 90], [0.82, 0.17, 74], [0.90, 0.15, 98]]), shape('dot')], act: [drag(0.06), fade(1, 0, 'late'), grow(0.4, 1, 'early')] });
  D('willow', { max: 500, add: 0.6, stretch: 1.5, init: [life(90, 136), size(13, 20), speed(3, 14), color([GOLD, HONEY, MOON]), shape('streak')], act: [drag(0.034), gravity(0.07), fade(0, 1, u => hold(u) * (0.7 + 0.3 * Math.sin(u * 60))), grow(0.3, 1, 'early')] });
  D('crackle', { max: 400, add: 0.7, init: [life(12, 26), size(14, 30), zone(190), color([CREAM, GOLD, MOON]), shape('sparkle')], act: [fade(0, 1, 'bell')] });
  D('conf', { max: 1100, add: 0, init: [life(200, 280), size(22, 42), speed(0.5, 3, -PI * 0.7, -PI * 0.3), color(CONF), shape('petal', 'petal', 'petal', 'heart'), spin(-0.07, 0.07)], act: [gravity(0.055), drag(0.014), drift(30, 90), fade(1, 0, 'late')] });
  D('beam', { max: 60, add: 0.9, stretch: 8, init: [life(90, 140), size(90, 150), color([[0.86, 0.12, 85], [0.84, 0.10, 40], [0.84, 0.10, 210], [0.82, 0.11, 300], [0.86, 0.11, 150]]), shape('streak')], act: [fade(0, 0.42, 'bell')] });
  // ---- 場面の空気
  D('fluff', { max: 40, add: 0.5, init: [life(280, 420), size(16, 30), speed(0.25, 0.7, -0.1, 0.9), color([CREAM, [0.96, 0.04, 130], PEACH]), shape('dot')], act: [drift(26, 170), fade(0, 0.9, soft)] });
  D('wing', { max: 24, add: 0, init: [life(300, 420), size(26, 42), speed(0.7, 1.4, -0.35, 0.25), color(PETALS), shape('petal'), spin(-0.012, 0.012)], act: [drift(34, 150), fade(0, 0.95, soft)] });
  D('gold', { max: 60, add: 0.7, init: [life(200, 320), size(12, 32), speed(0.2, 0.8, UP - 0.5, UP + 0.5), color([GOLD, HONEY, PEACH, MOON]), shape('dot', 'dot', 'sparkle')], act: [drift(22, 190), fade(0, 0.8, u => soft(u) * (0.7 + 0.3 * Math.sin(u * 24)))] });
  D('fire', { max: 50, add: 0.85, init: [life(260, 380), size(28, 48), speed(0.15, 0.7), color([[0.84, 0.20, 122], [0.86, 0.18, 104], [0.84, 0.18, 145]]), shape('dot')], act: [drift(40, 210), swirl(0.0002), fade(0, 0.95, blink)] });
  D('shard', { max: 60, add: 0.65, init: [life(180, 300), size(14, 34), speed(0.3, 0.9, -PI * 0.75, -PI * 0.55), color([MOON, MOONB, LILAC, AQUA, CREAM]), shape('sparkle', 'sparkle', 'dot'), spin(-0.015, 0.015)], act: [drift(12, 160), fade(0, 0.9, u => soft(u) * (0.55 + 0.45 * Math.sin(u * 30)))] });

  D('bokeh', { max: 14, add: 0.6, init: [life(420, 620), size(90, 190), speed(0.1, 0.5, 0, PI), color([PEACH, CREAM, AQUA, LILAC], { keep: 0 }), shape('dot')], act: [drift(40, 400), fade(0, 0.15, soft)] }); // 手前にぼけた大きな光。空気の厚み

  // ---- 使い回しの入れ物
  const O = { n: 1, color: -1, vx: 0, vy: 0, scale: 1, power: 1, tx: undefined, ty: undefined };
  function put(name, x, y, n, col, sc, pw, vx, vy) { O.n = n; O.color = col ?? -1; O.scale = sc ?? 1; O.power = pw ?? 1; O.vx = vx || 0; O.vy = vy || 0; O.tx = O.ty = undefined; return P.emit(name, x, y, O); }
  const V = { x0: -690, x1: 690, y0: -64, y1: 1000 }, rr = (a, b) => a + (b - a) * R();
  let clock = 0, dustPt = 6, wakePt = 10, stirPt = 6, arrive = 0, flying = 0, slot = 0;
  const thin = () => P.count < 600 ? 1 : P.count < 850 ? 0.6 : 0.35;       // 混んできたら1回あたりを減らす

  // 予約（少し後で起こる事）。固定の席だけを使う
  const J = 220, jAt = new Int32Array(J).fill(-1), jFn = new Uint8Array(J), jA = new Float32Array(J * 6); let jobs = 0;
  function later(dt, fn, x, y, a, b, c, d) {
    for (let i = 0; i < J; i++) if (jAt[i] < 0) { jAt[i] = clock + Math.max(1, dt | 0); jFn[i] = fn; const k = i * 6; jA[k] = x; jA[k + 1] = y; jA[k + 2] = a || 0; jA[k + 3] = b || 0; jA[k + 4] = c || 0; jA[k + 5] = d || 0; jobs++; return; }
  }
  const RING = 0, FRONT1 = 1, FRONT2 = 2, FRONT3 = 3, METEOR = 4, TWINK = 5, HALO = 6, CRACK = 7, FIREW = 8, STARS = 9, SPIRAL = 10;
  const run = [
    (x, y, col, sc) => put('fx.ring', x, y, 1, col, sc),
    (x, y) => { put('fx.petal', x, y, 5); put('fx.burst', x, y, 1.6, -1, 0.9, 0.9, 0, 3); },                                    // 花びらの波
    (x, y) => { put('fx.lamp', x, y, 4); put('fx.glint', x, y, 1.2, -1, 1, 1, 0, 2); },                                        // 蛍の波
    (x, y) => { put('fx.moon', x, y, 8); if (R() < 0.8) put('fx.bigbub', x, y, 1); },                                         // 月の粒と泡の波
    (x, y, x2, y2, sc, col) => launch(1, x, y, x2, y2, col, 34, sc),
    (x, y, sc) => put('fx.twink', x, y, 1, -1, sc),
    (x, y, sc, col) => put('fx.halo', x, y, 1, col, sc),
    (x, y, sc) => put('fx.crackle', x, y, 20, -1, sc),
    (x, y, col, type, sc) => bloom(x, y, col, type, sc),
    (x, y, n, col, sc) => put('fx.burst', x, y, n, col, sc, sc),
    (x, y, a) => { for (let k = 0; k < 3; k++) { const q = a + k * TAU / 3; put('fx.spiral', x, y, 2, -1, 1, 1, Math.cos(q) * 7.5, Math.sin(q) * 7.5); } }, // 月の光の渦巻き
  ];

  // 飛ぶ光（0 くもへ帰る玉 / 1 流れ星 / 2 打ち上げの玉）。尾は粒子エンジンの発生器で、動いた分だけ間を埋めて引く
  const W = []; for (let i = 0; i < 64; i++) { const o = { on: false, color: -1, scale: 1, perStep: 1 }; W.push({ on: false, mode: 0, t: 0, T: 50, color: -1, sc: 1, type: 0, x0: 0, y0: 0, x1: 0, y1: 0, x2: 0, y2: 0, x3: 0, y3: 0, o, e: P.stream('fx.tail', o) }); }
  function launch(mode, x, y, tx, ty, col, T, sc, type) {
    if (mode === 0 && flying >= 20) return false;                            // 連鎖が何本も重なった時：尾つきは20個まで、残りは軽い代役で飛ばす
    let w = null; for (let i = 0; i < W.length; i++) { slot = (slot + 1) % W.length; if (!W[slot].on) { w = W[slot]; break; } }
    if (!w) return false; flying++;
    w.on = true; w.mode = mode; w.t = 0; w.T = T; w.color = col; w.sc = sc || 1; w.type = type || 0; w.x0 = x; w.y0 = y; w.x3 = tx; w.y3 = ty;
    const dx = tx - x, dy = ty - y, side = (R() < 0.5 ? -1 : 1) * rr(70, 230);
    if (mode === 0) { w.x1 = x + side; w.y1 = y + 40 + Math.max(40, dy * 0.4); w.x2 = tx - side * 0.7; w.y2 = ty - Math.max(60, dy * 0.3); }   // ふわっと持ち上がってから、くもの下へ吸い込まれる
    else { const q = mode === 1 ? 26 : rr(-24, 24); w.x1 = x + dx * 0.33; w.y1 = y + dy * 0.33 + q; w.x2 = x + dx * 0.66; w.y2 = y + dy * 0.66 + q; }
    const e = w.e, o = w.o; o.color = col; o.scale = w.sc; e.x = e.px = x; e.y = e.py = y; e.acc = 0; e.perStep = 1; e.on = true; return true;
  }
  function fly() {
    flying = 0; for (let i = 0; i < W.length; i++) if (W[i].on) flying++;
    if (!flying) return;
    const gap = 9 + Math.max(0, flying - 6) * 1.5, few = flying < 14;
    for (let i = 0; i < W.length; i++) {
      const w = W[i]; if (!w.on) continue; w.t++;
      let u = w.t / w.T; u = w.mode === 0 ? u * u * (1.55 - 0.55 * u) * 0.75 + u * 0.25 : w.mode === 2 ? u * (1.6 - 0.6 * u) : u;
      const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u, x = a * w.x0 + b * w.x1 + c * w.x2 + d * w.x3, y = a * w.y0 + b * w.y1 + c * w.y2 + d * w.y3;
      const e = w.e, dist = Math.hypot(x - e.x, y - e.y); e.x = x; e.y = y; e.perStep = Math.min(5, 0.3 + dist / (gap * w.sc));
      const z = w.sc * (w.mode ? 1 : Math.min(1, 0.35 + w.t * 0.05)); put('fx.head', x, y, 1, w.color, z * (w.mode ? 1 : 0.9 + 0.2 * Math.sin(w.t * 0.5))); put('fx.core', x, y, 1, -1, z); // 起きた子の顔を隠さないよう、小さく生まれて大きくなる
      if ((w.t + i) % (w.mode === 1 ? 2 : few ? 5 : 10) === 0) put('fx.fall', x, y, 1, w.color, w.sc);
      if (w.t < w.T) continue;
      w.on = false; e.on = false;
      if (w.mode === 0 && arrive <= 0) { arrive = 5; put('fx.glint', x, y, 4, w.color, 0.9); put('fx.ring', x, y, 1, w.color, 1.1); put('fx.glow', x, y, 1, w.color, 0.5); }
      else if (w.mode === 2) bloom(x, y, w.color, w.type, w.sc);
    }
  }

  // 形の花火：輪郭の点へ向かって同じ割合で広がるので、開ききるまで形が崩れない（1 星 2 ハート 3 花）
  const N = 52, OUT = [null, new Float32Array(N * 2), new Float32Array(N * 2), new Float32Array(N * 2)];
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU, c = Math.cos(a + UP), s = Math.sin(a + UP), f = (i / N * 5) % 1, k = Math.abs(f - 0.5) * 2, st = 0.52 / (0.52 + (1 - k) * 0.48) * (0.52 + 0.48 * k * k);
    const fl = 0.74 + 0.26 * Math.abs(Math.cos(a * 2.5)); OUT[1][i * 2] = c * (0.35 * st + 0.65 * (0.5 + 0.5 * k)); OUT[1][i * 2 + 1] = s * (0.35 * st + 0.65 * (0.5 + 0.5 * k));
    OUT[2][i * 2] = Math.sin(a) ** 3; OUT[2][i * 2 + 1] = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + 0.08;
    OUT[3][i * 2] = c * fl; OUT[3][i * 2 + 1] = s * fl;
  }
  let nextType = 0, bonusAt = -99, endAt = -99;
  function bloom(x, y, col, type, sc) {
    sc = sc || 1; const q = P.count > 2600 ? 0.5 : 1;
    put('fx.glow', x, y, 1, col, 1.9 * sc); put('fx.cross', x, y, 1, -1, 0.9 * sc);
    if (type >= 1 && type <= 3) {
      const F = OUT[type], v = 12.4 * sc; for (let i = 0; i < N; i++) put('fx.fwdot', x, y, 1, col, 1, 1, F[i * 2] * v, F[i * 2 + 1] * v);
      if (q === 1) for (let i = 0; i < N; i += 2) put('fx.fwdot', x, y, 1, -1, 0.7, 1, F[i * 2] * v * 0.55, F[i * 2 + 1] * v * 0.55);
      put('fx.fwin', x, y, 12 * q, -1, 0.8, 0.5 * sc);
    } else if (type === 4) { put('fx.willow', x, y, 100 * q, -1, 1, sc); put('fx.fwin', x, y, 18 * q, -1, 1, sc); }
    else { put('fx.fw', x, y, 46 * q, col, 1, sc); put('fx.fw', x, y, 26 * q, (col + 2) % 6, 0.85, 0.6 * sc); put('fx.fwin', x, y, 22 * q, -1, 1, 0.9 * sc); }
    later(34, CRACK, x, y, sc);
  }

  // ---- 満杯の祝いの台本。[歩, 左右 -1〜1, 高さ(見える範囲の下から 0〜1), 色, 形, 大きさ]
  const SHOTS = [[36, 0, 0.80, 2, 0, 1.15], [66, -0.62, 0.74, 0, 2, 1], [92, 0.62, 0.77, 4, 1, 1], [120, -0.25, 0.84, 5, 0, 0.9], [138, 0.3, 0.70, 3, 3, 1], [166, -0.7, 0.82, 1, 0, 1], [186, 0.72, 0.68, 0, 2, 0.95], [208, 0.05, 0.86, 4, 3, 1.1],
    [234, -0.45, 0.70, 2, 1, 1], [252, 0.5, 0.84, 5, 0, 1], [276, -0.75, 0.66, 3, 0, 0.9], [292, 0.15, 0.78, 0, 2, 1.25], [316, 0.75, 0.80, 1, 3, 1], [334, -0.35, 0.85, 4, 0, 1], [356, 0.4, 0.72, 2, 1, 1.05], [372, -0.6, 0.80, 5, 3, 1],
    [398, -0.55, 0.82, 0, 0, 1.15], [404, 0.55, 0.82, 4, 0, 1.15], [412, 0, 0.88, 2, 2, 1.5], [424, -0.3, 0.86, 2, 4, 1.1], [428, 0.3, 0.86, 2, 4, 1.1]];
  for (const [i, x, y, c, k] of [[54, 0.9, 0.62, 5, 3], [80, -0.95, 0.60, 3, 0], [106, 0.1, 0.70, 1, 0], [152, 0.95, 0.80, 2, 2], [200, -0.92, 0.58, 4, 1], [222, 0.88, 0.60, 1, 0], [264, -0.1, 0.86, 3, 0], [304, -0.95, 0.80, 0, 3], [345, 0.95, 0.60, 5, 2], [386, 0.9, 0.84, 3, 1], [390, -0.92, 0.62, 1, 1]]) SHOTS.push([i, x, y, c, k, 0.85]); // 両わきの小さめの花火
  let fin = -1, lvl = 780;
  function finaleStep(i) {
    const mid = (V.x0 + V.x1) / 2, w = V.x1 - V.x0, h = V.y1 - V.y0, half = Math.min(860, w / 2 - 110);
    if (i === 0) { lvl = 790;                                                 // 幕開け：山の頂から光がふくらむ
      put('fx.glow', mid, lvl, 1, -1, 5); put('fx.burst', mid, lvl, 70, -1, 1.2, 1.7, 0, 3); put('fx.jet', mid, lvl, 26, -1, 1.6, 1.6);
      for (let k = 0; k < 4; k++) later(1 + k * 7, HALO, mid, lvl, 0.8 + k * 0.28, [2, 0, 4, 5][k]);
    }
    if (i % 9 === 0 && i < 400) { const f = (i / 9 * 3 % 8) / 7 * 2 - 1; put('fx.beam', mid + f * Math.min(620, half) * 0.8, V.y0 + 40, 1, -1, 1, 1, -f * 0.55 + rr(-0.1, 0.1), -1.5); } // 底から扇のように立つ光の柱
    if (i > 20 && i < 420) put('fx.conf', V.x0 + w * R(), V.y1 + 30, i > 390 ? 5.5 : 2.6, -1, rr(0.7, 1.1), 1);
    if (i > 10 && i < 440 && i % 3 === 0) put('fx.twink', V.x0 + w * R(), V.y0 + h * rr(0.55, 1), 1, -1, rr(0.6, 1.2));
    if (i % 4 === 0 && i < 430) put('fx.moon', mid + rr(-600, 600), lvl - 20, 2);
    if (i > 420 && i < 470) put('fx.shard', V.x0 + w * R(), V.y0 + h * rr(0.4, 1), 1, -1, 1.2);
    for (let k = 0; k < SHOTS.length; k++) { const s = SHOTS[k]; if (s[0] - 28 === i) { const x = mid + s[1] * half * 0.92, y = V.y0 + h * s[2], z = s[5] * 1.32; if (!launch(2, Math.max(-560, Math.min(560, x * 0.8)), lvl - 10, x, y, s[3], 28, z, s[4])) later(28, FIREW, x, y, s[3], s[4], z); } }
  }

  let ambStage = -1;
  return {
    land(x, y, v, col) {
      if (v < 2.5) return; const cost = v > 10 ? 1.6 : 1; if (dustPt < cost) return; dustPt -= cost;
      const s = Math.min(1.5, 0.6 + v * 0.055), sp = 0.7 + v * 0.07; put('fx.dust', x, y, v > 9 ? 2 : 1, col, s, 1, sp, 0.35); put('fx.dust', x, y, v > 9 ? 2 : 1, col, s, 1, -sp, 0.35);
      if (v > 11) put('fx.glint', x, y, 1.5, col, 0.6, 0.9, 0, 1);
    },
    wake(x, y, col, k = 0) {
      if (!k) { if (wakePt < 1) return; wakePt--; put('fx.glint', x, y, wakePt > 5 ? 3 : 1.5, col, 0.75, 0.9, 0, 0.6); if (wakePt > 7) put('fx.ring', x, y, 1, col, 0.7); return; }
      const q = thin(), s = Math.min(1.7, 0.95 + k * 0.03);                   // 連鎖が進むほど、輪が大きく・光が増え・時々ごほうび
      put('fx.ring', x, y, 1, col, 1.05 * s); put('fx.lit', x, y, 1, col, s); put('fx.glint', x, y, (3 + Math.min(5, k * 0.25)) * q, col, s, 0.9 + k * 0.015);
      if (k % 5 === 0) { put('fx.cross', x, y, 1, -1, s); put('fx.ring', x, y, 1, -1, 1.7 * s); put('fx.burst', x, y, 6 * q, col, 0.8, 0.8, 0, 2); }
      if (k > 9 && k % 3 === 0) put('fx.hearts', x, y, 1, -1, 0.9);
    },
    wisp(x, y, col, tx, ty) {
      if (!launch(0, x, y, tx, ty, col, 48 + (R() * 6 | 0), 1)) { O.n = 1; O.color = col; O.scale = O.power = 1; O.vx = O.vy = 0; O.tx = tx; O.ty = ty; P.emit('fx.fly', x, y, O); }
    },
    chainEnd(x, y, n) {
      const q = clock - endAt < 8 ? 0.3 : thin(), s = 0.8 + Math.min(1.6, n * 0.055), rings = n < 4 ? 1 : n < 9 ? 2 : n < 16 ? 3 : 5;
      endAt = clock;                                                          // 同時に終わった連鎖の2つ目からは星を控えめに
      put('fx.glow', x, y, 1, -1, 0.9 * s); put('fx.cross', x, y, 1, -1, s);
      for (let i = 0; i < rings; i++) later(1 + i * 5, RING, x, y, i ? (i * 2 + 2) % 6 : -1, s * (2 + i * 0.75));
      put('fx.burst', x, y, (6 + Math.min(54, n * 2)) * q, -1, 0.8 + s * 0.2, 0.55 + s * 0.35, 0, 1.5);
      if (n >= 8) put('fx.hearts', x, y, Math.min(12, n * 0.5) * q, -1, 1, 1.3);
      if (n >= 16 && q > 0.3) later(12, STARS, x, y, 26, -1, 1.25);
    },
    hatch(x, y, col) {
      const q = thin(); put('fx.glow', x, y, 1, -1, 1.35); put('fx.cross', x, y, 1, -1, 1.5); put('fx.ring', x, y, 1, col, 2.1); later(5, RING, x, y, -1, 3);
      put('fx.shell', x, y, 12 * q + 2, col); put('fx.jet', x, y, 9 * q, col); put('fx.burst', x, y, 13 * q, col, 0.9, 0.85, 0, 3);
    },
    bonus(x, y) {                                                             // 金の光の粒が、星の形にぱっと開く
      put('fx.glint', x, y, 4, -1, 1, 1.2); if (clock - bonusAt < 24) return; bonusAt = clock; y += 34;
      const F = OUT[1], v = 12.2; for (let i = 0; i < N; i++) put('fx.gbead', x, y, 1, -1, 1.1, 1, F[i * 2] * v, F[i * 2 + 1] * v);
      put('fx.glow', x, y, 1, 2, 1.1); put('fx.cross', x, y, 1, -1, 1.1); put('fx.ring', x, y, 1, 2, 2); put('fx.mote', x, y, 6, 2, 1.1, 1.5, 0, -2);
    },
    friendPop(x, y) {
      put('fx.smoke', x, y, 15); put('fx.glow', x, y, 1, -1, 1.2); put('fx.ring', x, y, 1, -1, 2.2); later(6, RING, x, y, 0, 3);
      put('fx.burst', x, y + 10, 18, -1, 1.1, 1, 0, 4); put('fx.hearts', x, y + 20, 4, -1, 1.1, 1.2, 0, 1); put('fx.jet', x, y, 7, -1, 1, 1.1);
    },
    stage(k, x0, x1, y) {
      lvl = y; const mid = (x0 + x1) / 2, w = (x1 - x0) / 2, M = 16, F = k === 1 ? FRONT1 : k === 2 ? FRONT2 : FRONT3;
      for (let i = 0; i < M; i++) { const u = (i + 0.5) / M; later(2 + i * 2.6, F, mid + u * w, y); later(2 + i * 2.6, F, mid - u * w, y); }   // 山の表面を、まん中から両端へ波が走る
      put('fx.glow', mid, y, 1, -1, 3.4); put('fx.burst', mid, y, 26, -1, 1.1, 1.2, 0, 3);
      if (k === 1) {                                                          // 虹：6色の光の玉が半円に開き、少しのあいだ空に架かる
        for (let c = 0; c < 6; c++) { const rad = 640 - c * 36, n = 62; for (let i = 0; i < n; i++) { const a = PI * (i + 0.5 + (c & 1) * 0.5) / n, v = rad * 0.075; put('fx.bead', mid, y - 30, 1, c, 1, 1, Math.cos(a) * v, Math.sin(a) * v); } }
        for (let i = 0; i < 3; i++) later(2 + i * 9, HALO, mid, y, 0.9 + i * 0.35, [0, 2, 4][i]);
      } else if (k === 2) {                                                   // 流れ星：右上から左下へ、次々に
        const h = Math.max(300, V.y1 - y);
        for (let i = 0; i < 13; i++) { const sx = V.x0 + (V.x1 - V.x0) * (0.28 + 0.82 * ((i * 0.38 + 0.1) % 1)), sy = y + h * (0.72 + 0.34 * ((i * 0.62) % 1)), L = rr(480, 760); later(6 + i * 9, METEOR, sx, sy, sx - L, sy - L * 0.42, i % 3 === 0 ? 1.7 : 1.15, [2, 4, 0, -1, 5, 3][i % 6]); }
        for (let i = 0; i < 34; i++) later(4 + i * 3, TWINK, rr(V.x0, V.x1), y + h * rr(0.25, 1), rr(0.6, 1.3));
      } else {                                                                // 月の光：大きな輪がゆっくり広がり、粒と泡が昇る
        for (let i = 0; i < 4; i++) later(1 + i * 12, HALO, mid, y + 60, 0.9 + i * 0.3, i % 2 ? 4 : -1);
        for (let i = 0; i < 54; i++) later(4 + i, SPIRAL, mid, y + 300, i * 0.12);
        for (let i = 0; i < 16; i++) later(10 + i * 5, TWINK, rr(V.x0, V.x1), rr(y + 60, V.y1), rr(0.6, 1.2));
      }
    },
    finale(t) { const to = Math.floor(t * 60 + 0.5); if (to <= fin || fin < 0) fin = -1; if (to - fin > 30) fin = to - 1; for (let i = fin + 1; i <= to; i++) finaleStep(i); fin = to; },
    fireworks(x, y, col, type) { if (type === undefined) { type = nextType; nextType = (nextType + 1) % 4; } bloom(x, y, col, type, 1); },
    drain(x, w) {
      put('fx.bub', x + (R() - 0.5) * w, rr(-20, 60), 1.7); put('fx.flow', x + (R() - 0.5) * w * 0.9, rr(20, 160), 1.6, -1, 1.3); if (clock % 7 === 0) { put('fx.glow', x + (R() - 0.5) * w * 0.8, 0, 1, clock / 7 % 6 | 0, 1.3); }
      if (clock % 3 === 0) put('fx.glint', x + (R() - 0.5) * w, rr(0, 60), 1);
    },
    touch(x, y) { put('fx.ring', x, y, 1, -1, 1.25); put('fx.glow', x, y, 1, -1, 0.5); put('fx.glint', x, y, 4, -1, 0.8, 1.1); },
    stir(x, y, vx, vy) {                                                      // 毎歩でも数歩おきでもよい（持ち点で一定の濃さになる）
      const v = Math.min(40, Math.hypot(vx || 0, vy || 0)), n = Math.min(stirPt, 1 + v * 0.16) * thin(), m = v > 0.01 ? Math.min(1, 5 / v) : 0; if (n < 0.3) return; stirPt -= n;
      put('fx.mote', x, y, n, R() * 6 | 0, 1.15, 1.8, (vx || 0) * m * 0.5, (vy || 0) * m * 0.5 + 1.4); if (clock % 3 === 0) put('fx.bub', x + rr(-30, 30), y, 1, -1, 0.6);
    },
    pour(x, y, col) { put('fx.mote', x, y, 1.6, col, 1, 1, 0, -3.2); if (clock % 3 === 0) put('fx.fall', x + rr(-24, 24), y, 1, -1, 1, 1, 0, -2.4); },
    ambient(stage, view) {
      clock++; if (view) { V.x0 = view.x0; V.x1 = view.x1; V.y0 = view.y0; V.y1 = view.y1; }
      dustPt = Math.min(7, dustPt + 0.9); wakePt = Math.min(10, wakePt + 0.7); stirPt = Math.min(7, stirPt + 1.4); arrive--;
      if (jobs) for (let i = 0; i < J; i++) if (jAt[i] >= 0 && jAt[i] <= clock) { jAt[i] = -1; jobs--; const k = i * 6; run[jFn[i]](jA[k], jA[k + 1], jA[k + 2], jA[k + 3], jA[k + 4], jA[k + 5]); }
      fly();
      const first = stage !== ambStage; ambStage = stage; const k = first ? 40 : 1, W = V.x1 - V.x0, H = V.y1 - V.y0;                              // 場面が変わった直後は、空がからっぽに見えないよう少し多めに
      for (let i = 0; i < k; i++) {
        const x = V.x0 + W * R(), y = V.y0 + H * rr(0.18, 1);
        if (stage === 0) { put('fx.fluff', x, y, first ? 0.4 : 0.075); put('fx.wing', x - 120, V.y0 + H * rr(0.4, 1), first ? 0.2 : 0.034); }
        else if (stage === 1) put('fx.gold', x, y, first ? 0.6 : 0.16); else if (stage === 2) put('fx.fire', x, y, first ? 0.5 : 0.11); else put('fx.shard', x, y, first ? 0.6 : 0.16);
        if (i % 5 === 0) put('fx.bokeh', x, y, first ? 0.5 : 0.014, stage === 0 ? -1 : stage === 1 ? 1 : stage === 2 ? 4 : 5);
      }
    },
    get flying() { return flying; }, get jobs() { return jobs; },
  };
}
