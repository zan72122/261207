// 生成器 (a)(b)。石の数・花の数・盤面サイズの引き方は drawSpec で共通。同じ仕様で RETRY 回続けて失敗したら引き直す規則も共通。
export { rng } from '../../src/common.mjs';
export const CLASSES = {
  S: { w: 4, h: 3, stones: [4, 5], flowers: [1, 2], T: [3, 5] },
  M: { w: 5, h: 4, stones: [6, 8], flowers: [1, 3], T: [4, 6] },
  L: { w: 6, h: 5, stones: [8, 11], flowers: [2, 4], T: [5, 8] },
};
export const classOf = i => ['S', 'M', 'L'][i % 3];
const RETRY = 60, STEPCAP = 8;
const drawSpec = (r, cls) => { const c = CLASSES[cls]; return { cls, w: c.w, h: c.h, stones: r.int(...c.stones), flowers: r.int(...c.flowers) }; };

// 局所の制約 (どれも「解けるための必要条件」だけ。破っていれば不要な石か、絶対に解けない)
// C1 どの石にも、跳ぶ相手になりうる石か岸が1つ以上 (同じ行か列で距離 maxD 以内。間の石は沈みうるので問わない)
// C2 花の石には、それが2つ以上 (入る所と出る所)
// C3 手前の岸から跳べる石が1つ以上、向こう岸へ跳べる石が1つ以上
const near = (b, i, j) => { const [x, y] = b.stones[i], [u, v] = b.stones[j]; return (x === u || y === v) && Math.abs(x - u) + Math.abs(y - v) <= b.maxD; };
export function localOK(b) {
  let s = 0, g = 0;
  for (let i = 0; i < b.stones.length; i++) {
    const [x, , f] = b.stones[i]; let d = 0;
    if (x <= b.maxD) { d++; s++; } if (b.w + 1 - x <= b.maxD) { d++; g++; }
    for (let j = 0; j < b.stones.length; j++) if (j !== i && near(b, i, j)) d++;
    if (d < (f ? 2 : 1)) return false;
  }
  return s > 0 && g > 0;
}
// 参考: 安い連結チェック。跳ぶ相手をたどって、手前の岸から花全部と向こう岸へ届くか (必要条件)
export function connectedOK(b) {
  const n = b.stones.length, m = new Set(), q = [];
  b.stones.forEach(([x], i) => { if (x <= b.maxD) { m.add(i); q.push(i); } });
  while (q.length) { const i = q.pop(); for (let j = 0; j < n; j++) if (!m.has(j) && near(b, i, j)) { m.add(j); q.push(j); } }
  return b.stones.every((s, i) => !s[2] || m.has(i)) && [...m].some(i => b.w + 1 - b.stones[i][0] <= b.maxD);
}
export function genRandom(r, cls, maxD) {
  for (let attempts = 1, spec; ; attempts++) {
    if (attempts % RETRY === 1) spec = drawSpec(r, cls);
    const cells = []; for (let x = 1; x <= spec.w; x++) for (let y = 0; y < spec.h; y++) cells.push([x, y]);
    const stones = r.shuffle(cells).slice(0, spec.stones).map(([x, y], i) => [x, y, i < spec.flowers ? 1 : 0]);
    const board = { w: spec.w, h: spec.h, maxD, stones };
    if (localOK(board)) return { board, attempts, spec };
  }
}
// (b) 向こう岸に着いた瞬間から逆向きに歩き、踏んだ所に石を置く。
// 逆向きの1歩 p→今の石 が成り立つ条件: p は空きマスで、間に「すでに置いた石」(= あとで踏むので、まだ沈んでいない石) が無い。
export function reverseWalk(r, spec, T, maxD) {
  const { w, h } = spec, K = (x, y) => x * 16 + y, has = new Set(), path = [], keep = new Set();
  const put = (x, y, tx, ty) => { path.push([x, y]); has.add(K(x, y)); const dx = Math.sign(tx - x), dy = Math.sign(ty - y); for (let a = x + dx, b = y + dy; a !== tx || b !== ty; a += dx, b += dy) keep.add(K(a, b)); };
  const last = r.int(Math.max(1, w + 1 - maxD), w), row = r.int(0, h - 1); put(last, row, w + 1, row);
  for (;;) {
    const [x, y] = path.at(-1), steps = path.length + 1;
    let clear = x <= maxD; for (let k = 1; k < x; k++) if (has.has(K(k, y))) clear = false;
    if (steps >= T && clear && path.length >= spec.flowers) { for (let k = 1; k < x; k++) keep.add(K(k, y)); break; }
    if (steps >= STEPCAP || path.length >= spec.stones) return null;
    const cand = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= maxD; k++) { const u = x + dx * k, v = y + dy * k; if (u < 1 || u > w || v < 0 || v >= h || has.has(K(u, v))) break; cand.push([u, v]); }
    if (!cand.length) return null;
    put(...r.pick(cand), x, y);
  }
  path.reverse();
  return { path, keep, has, K, steps: path.length + 1 };
}
export function genReverse(r, cls, maxD) {
  for (let attempts = 1, spec, T; ; attempts++) {
    if (attempts % RETRY === 1) { spec = drawSpec(r, cls); T = r.int(...CLASSES[cls].T); }
    const v = reverseWalk(r, spec, T, maxD); if (!v) continue;
    const idx = new Set(r.shuffle(v.path.map((_, i) => i)).slice(0, spec.flowers));
    const base = v.path.map(([x, y], i) => [x, y, idx.has(i) ? 1 : 0]);
    const free = []; for (let x = 1; x <= spec.w; x++) for (let y = 0; y < spec.h; y++) if (!v.has.has(v.K(x, y))) free.push([x, y, 0]);
    const need = spec.stones - base.length, order = r.shuffle(free), safe = order.filter(([x, y]) => !v.keep.has(v.K(x, y)));
    if (safe.length < need) continue;
    const mk = extra => ({ w: spec.w, h: spec.h, maxD, stones: r2shuffle(r, base.concat(extra)) });
    return { board: mk(safe.slice(0, need)),   // 本命: 正解の跳び道の途中には飾りを置かない
      naive: mk(order.slice(0, need)),         // 比較: 同じ道・同じ花で、飾りを空きマスのどこにでも置く
      bare: mk([]),                            // 比較: 飾りなし
      path: v.path.concat([[spec.w + 1, v.path.at(-1)[1]]]), steps: v.steps, attempts, spec, decoys: need };
  }
}
const r2shuffle = (r, a) => r.shuffle(a); // 並び順から正解が漏れないように混ぜる
