// 粒子エンジンの検査と計時（Node だけ）。 node test/particles.mjs [--time 計時も行い results/particles.json へ書く]
import { Particles, STRIDE, SHAPE, life, size, speed, zone, color, shape, spin, gravity, drag, drift, fade, grow, colorTo, attract, swirl } from '../src/particles.js';
import { okrgb, ITEM_COLORS } from '../src/color.js'; import { rng } from './util.mjs'; import { writeFileSync } from 'fs'; import v8 from 'v8'; import vm from 'vm';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('NG', m); } }, near = (a, b, e = 1e-3) => Math.abs(a - b) <= e;
const mk = (o = {}) => new Particles({ cap: 6000, R: rng(7), ...o }), run = (P, k) => { while (k--) P.step(); };
// 全部の部品を1つずつ以上使う4種類
const defs = P => {
  P.define('dust', { max: 9000, init: [life(30, 60), size(6, 14), speed(1, 4, 0, Math.PI), zone('rect', 30, 6), color([[0.9, 0.05, 80]]), shape('dot')], act: [gravity(0.05), drag(0.04), fade(0.8, 0, 'late'), grow(0.6, 1.4)] });
  P.define('spark', { max: 9000, add: 1, init: [life(20, 50), size(8, 20), speed(2, 6), zone('circle', 12), color([[0.95, 0.1, 95], [0.9, 0.1, 200]], { keep: 0.3 }), shape('sparkle', 'heart'), spin(-0.1, 0.1)], act: [gravity(0.12), drag(0.03), fade(1, 0, 'late'), grow(0, 1, 'early'), colorTo([[0.7, 0.2, 5], [0.6, 0.2, 300]])] });
  P.define('wisp', { max: 9000, add: 0.6, init: [life(40, 60), size(5, 10), speed(1, 5), color([[0.9, 0.1, 150]]), shape('streak')], act: [attract(0.001, 1), swirl(0.0004), fade(1, 0.2)] });
  P.define('petal', { max: 9000, init: [life(50, 90), size(10, 18), speed(0.5, 1, -2, -1), zone('arc', 80, 0, 3), color([[0.88, 0.08, 350]]), shape('petal'), spin(-0.05, 0.05)], act: [drift(12, 70), gravity(0.004), drag(0.01), fade(0, 1, 'early'), fade(1, 0, 'late')] });
  return P;
};

{ // 寿命
  const P = mk(); P.define('a', { max: 500, init: [life(10, 20), size(4), shape('dot')] }); P.emit('a', 0, 0, { n: 300 });
  run(P, 9); ok(P.count === 300, '最短寿命の前に消えた ' + P.count); run(P, 11); ok(P.count === 0, '最長寿命の後に残った ' + P.count);
  P.define('one', { max: 5, init: [life(8)] }); P.emit('one', 0, 0); let t = 0; while (P.count) { P.step(); t++; } ok(t === 8, 'life(8) が ' + t + ' 歩');
}
{ // 使い回し：入れ物は作り直されず、詰め直しても中身が入れ替わらない（順番も保つ）
  for (const add of [0, 1]) { const P = mk(), K = P.define('a', { max: 400, add, init: [life(5, 40)] }), X = K.x; let id = 0;
    for (let s = 0; s < 500; s++) { const a = K.n, m = P.emit('a', 0, 0, { n: 9 }); for (let i = a; i < a + m; i++) { K.size[i] = ++id; K.r[i] = id % 97; } P.step();
      for (let i = 0; i < K.n; i++) { if (K.r[i] !== K.size[i] % 97) { ok(false, '別の粒子と混ざった'); s = 1e9; break; } if (!add && i && K.size[i] <= K.size[i - 1]) { ok(false, '重なり順が変わった'); s = 1e9; break; } } }
    ok(K.x === X && K.x.length === 400, '入れ物を作り直した'); ok(id > 3000, '400個の入れ物で ' + id + ' 個を回した'); }
}
{ // 個数・上限・間引き
  const P = mk({ cap: 1000 }); P.define('a', { max: 700, init: [life(50)] }); P.define('b', { init: [life(50)] });
  ok(P.emit('a', 0, 0, { n: 600 }) === 600 && P.count === 600, 'emit の個数'); ok(P.emit('a', 0, 0, { n: 300 }) === 100 && P.dropped === 200, '種類の上限 ' + P.dropped);
  ok(P.emit('b', 0, 0, { n: 400 }) === 300 && P.count === 1000 && P.dropped === 300, '全体の上限 ' + P.count); ok(P.emit('b', 0, 0) === 0 && P.dropped === 301, '満杯で新規を捨てる');
  run(P, 50); ok(P.count === 0 && P.emit('b', 0, 0, { n: 5 }) === 5, '空けば また出せる');
  const Q = mk({ cap: 1000 }); Q.define('s', { init: [life(1000)] }); const e = Q.stream('s', { perStep: 0.3, x: 5, y: 6 }); run(Q, 100); ok(Math.abs(Q.count - 30) <= 1, 'stream 0.3×100歩 = ' + Q.count);
  e.on = false; run(Q, 10); const c = Q.count; ok(Math.abs(c - 30) <= 1, 'on=false で止まる'); e.on = true; e.perStep = 50; run(Q, 40); ok(Q.count === 900, 'stream は1割を emit に残す ' + Q.count);
  ok(Q.emit('s', 0, 0, { n: 200 }) === 100 && Q.count === 1000, '残した1割を emit が使える'); e.stop(); Q.step(); ok(Q.streams.length === 0, 'stop で外れる');
  const buf = new Float32Array(10 * STRIDE); ok(Q.write(buf) === 10, '小さい buf でもあふれない');
}
{ // 再現性と NaN なし
  const go = seed => { const P = defs(mk({ R: rng(seed) })), buf = new Float32Array(6000 * STRIDE), e = P.stream('petal', { perStep: 1.7 }); let h = 0, bads = 0, m = 0;
    for (let s = 0; s < 400; s++) { e.x = Math.sin(s / 20) * 300; e.y = 600; if (s % 7 === 0) P.emit('dust', s, 0, { n: 20 }); if (s % 9 === 0) P.emit('spark', s, 50, { n: 30, color: s % 6, scale: 1.5, vx: 2, vy: 3 }); if (s % 11 === 0) P.emit('wisp', s, 90, { n: 10, tx: 300, ty: 400, color: 2 });
      P.step(); m = P.write(buf); for (let i = 0; i < m * STRIDE; i++) { if (!Number.isFinite(buf[i])) bads++; h = (h * 31 + (buf[i] * 1000 | 0)) | 0; }
      for (let i = 0; i < m; i++) { const q = i * STRIDE; if (buf[q + 4] < 0 || buf[q + 4] > 6 || buf[q + 5] < 0 || buf[q + 5] > 1.0001 || buf[q + 8] < 0 || buf[q + 8] > 1.0001 || buf[q + 2] <= 0) bads++; } }
    return { h, bads, m }; };
  const a = go(3), b = go(3), c = go(4); ok(a.h === b.h, '同じ種で違う結果'); ok(a.h !== c.h, '種を変えても同じ結果'); ok(a.bads === 0, 'NaN・範囲外 ' + a.bads); ok(a.m > 100, '描く数 ' + a.m);
  const P = defs(mk()); P.emit('wisp', 1, 2, { n: 5 }); P.emit('wisp', 1, 2, { n: 5, tx: 9 }); P.emit('spark', 0, 0, { n: 5, color: undefined }); P.emit('spark', 0, 0, { n: 5, color: null }); P.emit('spark', 0, 0); run(P, 5);
  const buf = new Float32Array(600); const m = P.write(buf); ok(m > 10 && buf.every(Number.isFinite), '省いた指定で NaN');
}
{ // 変化の中身
  const P = mk({ cap: 100 }), buf = new Float32Array(1100), at = (o, i = 0) => { P.write(buf); return buf[i * STRIDE + o]; };
  P.define('f', { init: [life(100), size(10), color([[0.8, 0.1, 90]])], act: [fade(1, 0), grow(1, 3), colorTo([[0.5, 0.1, 270]])] }); P.emit('f', 0, 0); run(P, 50);
  ok(near(at(8), 0.5, 0.01) && near(at(2), 20, 0.1), 'fade/grow の中間 ' + at(8) + ' ' + at(2)); run(P, 49); ok(near(at(5), okrgb(0.5, 0.1, 270)[0], 0.02), 'colorTo の終わり'); P.clear();
  P.define('g', { init: [life(100), size(10), speed(0)], act: [gravity(0.1)] }); P.emit('g', 0, 0, { vy: 1 }); run(P, 10); ok(near(at(1), 10 - 0.1 * 55), 'gravity ' + at(1)); P.clear();
  P.define('t', { init: [life(40), size(5), speed(3, 6)], act: [attract(0.002, 1)] }); P.emit('t', 0, 0, { n: 20, tx: 200, ty: 100 }); run(P, 39); let far = 0; for (let i = 0; i < 20; i++) far = Math.max(far, Math.hypot(at(0, i) - 200, at(1, i) - 100)); ok(far < 14, 'attract(k,1) が寿命の終わりに届かない ' + far); P.clear();
  P.define('w', { init: [life(500), size(5), zone('circle', 50, 50)], act: [swirl(0.002), drag(0.05)] }); P.emit('w', 0, 0); const a0 = Math.atan2(at(1), at(0)); run(P, 20); const da = Math.atan2(at(1), at(0)) - a0; ok(Math.atan2(Math.sin(da), Math.cos(da)) > 0, 'swirl は正で反時計回り'); P.clear();
  P.define('o', { init: [life(500), size(5), zone('circle', 50, 50), speed(2, 2, 'out')] }); P.emit('o', 10, 20, { n: 30 }); run(P, 10); let e = 0; for (let i = 0; i < 30; i++) e = Math.max(e, Math.abs(Math.hypot(at(0, i) - 10, at(1, i) - 20) - 70)); ok(e < 0.01, "speed(..,'out') " + e); P.clear();
  P.define('c', { init: [life(500), size(5), color([[0.9, 0.02, 90]])] }); P.emit('c', 0, 0, { n: 50, color: 4 }); const blue = okrgb(...ITEM_COLORS[4]); let hit = 0; for (let i = 0; i < 50; i++) if (at(7, i) > at(5, i) && Math.abs(at(7, i) - blue[2]) < 0.2) hit++; ok(hit === 50, 'opts.color の上書き ' + hit); P.clear();
  P.define('s', { init: [life(500), size(5), shape('streak'), speed(4, 4, 1, 1)] }); P.emit('s', 0, 0); P.step(); ok(near(at(3), 1) && at(10) > 2 && at(4) === SHAPE.streak, '筋の向きと伸び'); P.clear();
  P.define('mv', { init: [life(500), size(5)] }); const m = P.stream('mv', { perStep: 4, x: 0, y: 0 }); P.step(); m.x = 40; P.step(); ok([1, 2, 3, 4].every(k => near(at(0, k + 3), k * 10)), '動く発生器は間を埋める');
}
{ // メモリ：流し続けて 3000 歩。増えた分が粒子の入れ物1つより小さいこと
  v8.setFlagsFromString('--expose-gc'); const gc = vm.runInNewContext('gc'), P = defs(mk()), buf = new Float32Array(6000 * STRIDE); for (const k of ['dust', 'spark', 'wisp', 'petal']) P.stream(k, { perStep: 10 });
  const go = k => { while (k--) { P.step(); P.write(buf); } }; go(500); gc(); const a = process.memoryUsage().heapUsed; go(3000); const b = process.memoryUsage().heapUsed; console.log(`3000歩で増えたヒープ ${((b - a) / 1024).toFixed(0)} KB（GC前、粒子 ${P.count} 個、延べ ${P.born} 個）`); ok(b - a < 3e6, 'ヒープが増えすぎ ' + (b - a));
}
console.log(bad ? `不合格 ${bad}/${n}` : `検査 ${n} 項目すべて合格`);

if (process.argv.includes('--time')) {
  // 比べる相手：元の設計どおり「1粒=1オブジェクト、Behaviour を1粒ずつ適用、描画用の値も毎歩計算」を同じ中身で自作した物
  // objStep は寿命切れを配列の splice で抜く素直な書き方、objFast は抜き方だけ末尾交換に直した物（型付き配列の効果を splice の遅さと分けて見るため）
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  class ObjEngine {
    constructor(R, fast) { this.R = R; this.fast = fast; this.list = []; this.pool = []; }
    add() { const R = this.R, p = this.pool.pop() || { p: { x: 0, y: 0 }, v: { x: 0, y: 0 }, color: { r: 0, g: 0, b: 0 }, behaviours: [] }; p.p.x = R() * 100; p.p.y = 0; const a = R() * 6.28, s = 1 + R() * 4; p.v.x = Math.cos(a) * s; p.v.y = Math.sin(a) * s; p.age = 0; p.life = 30 + R() * 30; p.size = 6 + R() * 8; p.rot = 0; p.spin = R() * 0.1; p.color.r = p.color.g = p.color.b = 0.9;
      p.behaviours.length = 0; p.behaviours.push(ObjEngine.grav, ObjEngine.drag, ObjEngine.fade, ObjEngine.grow, ObjEngine.move); this.list.push(p); }
    step() { const L = this.list; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; for (const b of p.behaviours) b(p); if (p.age >= p.life) { this.pool.push(p); if (this.fast) { const q = L.pop(); if (q !== p) L[i] = q; } else L.splice(i, 1); } } }
    write(buf) { let q = 0; for (const p of this.list) { buf[q] = p.p.x; buf[q + 1] = p.p.y; buf[q + 2] = p.size * p.scale; buf[q + 3] = p.rot; buf[q + 4] = 0; buf[q + 5] = p.color.r; buf[q + 6] = p.color.g; buf[q + 7] = p.color.b; buf[q + 8] = p.alpha; buf[q + 9] = 0; buf[q + 10] = 1; q += STRIDE; } }
    static grav(p) { p.v.y -= 0.05; } static drag(p) { p.v.x *= 0.96; p.v.y *= 0.96; } static fade(p) { p.alpha = 1 - clamp(p.age / p.life); } static grow(p) { p.scale = 0.6 + 0.8 * clamp(p.age / p.life); } static move(p) { p.p.x += p.v.x; p.p.y += p.v.y; p.rot += p.spin; p.age++; }
  }
  const pick = (a, q) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * q)], f = v => +v.toFixed(3), rows = [], names = ['dust', 'spark', 'wisp', 'petal'], mean = [45, 35, 50, 70];
  for (const N of [1000, 3000, 6000, 12000, 20000]) {   // 寿命で死んだ分だけ流し続け、N 個前後で釣り合った状態を計る
    const P = defs(new Particles({ cap: N, R: rng(5), reserve: 0 })), buf = new Float32Array(N * STRIDE), O = new ObjEngine(rng(5)), O2 = new ObjEngine(rng(5), true);
    names.forEach((k, i) => P.stream(k, { perStep: N / 4 / mean[i] * 1.1, x: i * 50, y: 0, tx: 200, ty: 300 })); const per = N / 45; let acc = 0;
    const T = { s: [], w: [], os: [], ow: [], o2: [] }; for (let s = 0; s < 700; s++) { const a = performance.now(); P.step(); const b = performance.now(); P.write(buf); const c = performance.now(); acc += per; const k = acc | 0; acc -= k; for (let i = 0; i < k; i++) O.add(); O.step(); const d = performance.now(); O.write(buf); const e = performance.now(); for (let i = 0; i < k; i++) O2.add(); O2.step(); const g = performance.now(); if (s >= 200) { T.o2.push(g - e); T.s.push(b - a); T.w.push(c - b); T.os.push(d - c); T.ow.push(e - d); } }
    const r = { n: P.count, stepMed: f(pick(T.s, 0.5)), stepP95: f(pick(T.s, 0.95)), writeMed: f(pick(T.w, 0.5)), writeP95: f(pick(T.w, 0.95)), objN: O.list.length, objStepMed: f(pick(T.os, 0.5)), objStepP95: f(pick(T.os, 0.95)), objWriteMed: f(pick(T.ow, 0.5)), objFastStepMed: f(pick(T.o2, 0.5)), objFastStepP95: f(pick(T.o2, 0.95)) }; rows.push(r);
    console.log(`${String(N).padStart(6)}個 (実 ${r.n}) 1歩 中央 ${r.stepMed} / 95% ${r.stepP95} ms、書き出し ${r.writeMed} ms ｜ 1粒1オブジェクト (実 ${r.objN}) 1歩 ${r.objStepMed} / ${r.objStepP95} ms（削除だけ末尾交換にすると ${r.objFastStepMed} ms）、書き出し ${r.objWriteMed} ms`);
  }
  writeFileSync(new URL('../results/particles.json', import.meta.url), JSON.stringify({ when: new Date().toISOString(), node: process.version, note: '4種類（変化3〜5個ずつ）を流し続けた定常状態。500歩の中央値と95%点。ms', rows }, null, 1));
}
process.exit(bad ? 1 : 0);
