// このゲームの岩の配置を WFC で作る。板は drawSpec で引き、最初の位置は方式(a)と同じ半々。
import { WFC } from './wfc_pool.mjs';
import { compile } from '../../../src/rules.mjs';
import { CLASSES, RETRY, drawSpec, rng } from '../../../src/common.mjs';
const bits = m => [0, 1, 2, 3].filter(i => m >> i & 1).length;

// 地形タイル: R=岩 A=浅瀬 D=深い水 K=岸ぎわの水
//  K は岸に接する列だけ・岸に接する列は K か R だけ / D は D と A だけに隣り合う (岩にも岸ぎわにも触れない) / rr=false なら岩どうしは隣り合わない
const terrain = rr => { const T = ['R', 'A', 'D', 'K'], ok = (a, b) => !((a === 'D' && (b === 'R' || b === 'K')) || (b === 'D' && (a === 'R' || a === 'K')) || (!rr && a === 'R' && b === 'R'));
  return { rock: t => t === 'R', make: wr => new WFC(T, ok, ok, t => t === 'R' ? wr : 1), init: w => x => (x === 0 || x === w - 1) ? 0b1001 : 0b0111 }; };

// つながりタイル: 岩は上下左右に「腕」を持ち、腕の先は必ず別の岩か岸に届く。水は 何も通らない P / 横の道 h1 h2 / 縦の道 v1 v2 (数字は岩から何マス目か)
//  → どの岩も、板がかかる距離 (1〜3、lens を渡せば手持ちの長さだけ) に少なくとも minArm 個の相手がいる。交差タイルは作らない。
const ARMT = [{ p: 1, a: 0 }, { h: 1, a: 0 }, { h: 2, a: 0 }, { v: 1, a: 0 }, { v: 2, a: 0 }, ...Array.from({ length: 15 }, (_, i) => ({ rock: 1, a: i + 1 }))];
const arms = (minArm, inHand) => { const T = ARMT.filter(t => !t.rock || bits(t.a) >= minArm);
  // 右/下へ出る信号: 0=なし 1=岩(岸)の直後 2=水1マス通過 3=水2マス通過
  const outH = t => t.rock ? (t.a & 1 ? 1 : 0) : t.h ? t.h + 1 : 0, outV = t => t.rock ? (t.a & 2 ? 1 : 0) : t.v ? t.v + 1 : 0;
  const inH = (t, s, L) => t.rock ? (t.a & 4 ? s > 0 && L.includes(s) : s === 0) : t.h ? s === t.h : s === 0, inV = (t, s, L) => t.rock ? (t.a & 8 ? s > 0 && L.includes(s) : s === 0) : t.v ? s === t.v : s === 0;
  return { inHand, rock: t => !!t.rock, make: (wr, L) => new WFC(T, (a, b) => inH(b, outH(a), L), (a, b) => inV(b, outV(a), L), t => t.rock ? wr : 1),
    init: (w, h, L) => (x, y) => T.reduce((m, t, i) => (x === 0 && !inH(t, 0, L) && !inH(t, 1, L)) || (x === w - 1 && outH(t) && !L.includes(outH(t))) || (y === 0 && !inV(t, 0, L)) || (y === h - 1 && outV(t)) ? m : m | 1 << i, 0) }; };

export const SETS = {
  rnd: { title: '元の(a) 一様ランダム' },
  t0: { title: '地形・岩は隣り合わない', ...terrain(false) },
  t1: { title: '地形・岩の隣り合いも可', ...terrain(true) },
  c1: { title: '岩は孤立しない(距離1〜3の相手が1つ以上)', ...arms(1, false) },
  h1: { title: '同上、ただし手持ちの板の長さだけ数える', ...arms(1, true) },
  h2: { title: '手持ちの長さで相手が2つ以上(行き止まりなし)', ...arms(2, true) },
};
const cache = new Map();
// 岩タイルの重みは、できる岩の平均数がそのサイズの帯の中央になるよう二分探索で決める (種は本計測と別の1)
function calibrate(G, cls, w, h, L) {
  const mid = (CLASSES[cls].rocks[0] + CLASSES[cls].rocks[1]) / 2, r = rng(1); let lo = Math.log(1e-3), hi = Math.log(1e3), c, wr, m;
  for (let k = 0; k < 10; k++) { wr = Math.exp((lo + hi) / 2); const set = G.make(wr, L); c = { set, wr, start: set.prepare(w, h, G.init(w, h, L)) }; if (!c.start) return c;
    let s = 0, n = 0; for (let i = 0; i < 80; i++) { const g = set.run(c.start, r); if (g) { n++; for (const t of g) if (G.rock(set.tiles[t])) s++; } } m = n ? s / n : 0;
    if (m < mid) lo = Math.log(wr); else hi = Math.log(wr); }
  c.mean = m; return c;
}
export const calibrated = () => Object.fromEntries([...cache].map(([k, c]) => [k, c.start ? { wr: +c.wr.toPrecision(3), meanRocks: +c.mean.toFixed(2) } : '置けない']));
export function wfcRocks(r, name, cls, spec, stat, cap = 400) { // 岩の数が仕様と同じになるまで引き直す (数の条件を(a)とそろえる)
  const G = SETS[name], { w, h } = CLASSES[cls], L = G.inHand ? [...new Set(spec.lens)] : [1, 2, 3], key = name + cls + L.join('');
  let c = cache.get(key); if (!c) { c = calibrate(G, cls, w, h, L); cache.set(key, c); }
  if (!c.start) return null;
  for (let k = 0; k < cap; k++) {
    stat.runs++; const g = c.set.run(c.start, r); if (!g) { stat.contra++; continue; }
    const rocks = []; g.forEach((t, i) => { if (G.rock(c.set.tiles[t])) rocks.push([i % w + 1, (i / w) | 0]); });
    stat.done++; stat.rocks += rocks.length; stat['n' + cls] = (stat['n' + cls] || 0) + 1; stat['r' + cls] = (stat['r' + cls] || 0) + rocks.length;
    if (spec.rocks === null || rocks.length === spec.rocks) return { rocks, g, c };
  }
  return null;
}
// gen_random.mjs の genRandom と同じ手順。岩の置き方だけを差し替える (rnd なら乱数の使い方まで同じ → run.mjs で一致を確認)
export function genBoard(r, cls, name, filter, stat) {
  let spec;
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) spec = drawSpec(r, cls);
    let rocks;
    if (name === 'rnd') { const cells = []; for (let x = 1; x <= spec.w; x++) for (let y = 0; y < spec.h; y++) cells.push([x, y]); rocks = r.shuffle(cells).slice(0, spec.rocks); }
    else { const o = wfcRocks(r, name, cls, spec, stat); if (!o) { stat.gaveUp++; attempts += RETRY - 1 - (attempts - 1) % RETRY; continue; } rocks = o.rocks; }
    const bare = { w: spec.w, h: spec.h, rocks, planks: [] }, cb0 = compile(bare), used = [];
    const planks = spec.lens.map(len => {
      if (r() < 0.5) return { len, at: 'S' };
      const c = cb0.slots.filter(s => s.len === len && !used.includes(s.id) && !cb0.conflict[s.id].some(t => used.includes(t)));
      if (!c.length) return { len, at: 'S' };
      const s = r.pick(c); used.push(s.id); return { len, at: [s.x1, s.y1, s.x2, s.y2] };
    });
    const board = { ...bare, planks }, cb = compile(board);
    if (!filter || filter(cb)) return { board, attempts, spec };
  }
}
