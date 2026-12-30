// 方式(a) ランダム配置＋制約チェック
// 岩と板をでたらめに置き、「局所の制約」がすべて成り立つまで引き直す。
// 局所の制約はどれも盤面の一部だけを見れば判定できるもの。全体として渡れるかは見ていない。
import { compile, isWin, initial, S, G } from './rules.mjs';
import { drawSpec, RETRY } from './common.mjs';

export function localOK(cb) {
  const usable = new Set(cb.lens);
  const deg = new Array(cb.N).fill(0);
  const byLen = [0, 0, 0, 0];
  for (const s of cb.slots) { byLen[s.len]++; if (usable.has(s.len)) { deg[s.a]++; deg[s.b]++; } }
  if (deg.some(d => d === 0)) return false;          // C1 どの岩にも両岸にも、手持ちの板が合う置き場が1つ以上ある
  if (cb.lens.some(l => byLen[l] < 2)) return false;  // C2 どの板にも置き場が2か所以上ある
  if (isWin(cb, initial(cb))) return false;           // C3 最初から渡れてしまわない
  return true;
}

// 参考: 全体の連結だけを見る安い前ふるい (手持ちの長さの置き場をたどって岸から岸へ届くか)。必要条件で、十分ではない。
export function connectedOK(cb) {
  const usable = new Set(cb.lens);
  let m = 1 << S, grew = true;
  while (grew) { grew = false; for (const s of cb.slots) if (usable.has(s.len)) { const a = (m >> s.a) & 1, b = (m >> s.b) & 1; if (a !== b) { m |= (1 << s.a) | (1 << s.b); grew = true; } } }
  return ((m >> G) & 1) === 1;
}

export function genRandom(r, cls, filter = localOK) {
  let spec;
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) spec = drawSpec(r, cls);
    if (attempts > 1e6) throw new Error('生成できない');
    const cells = [];
    for (let x = 1; x <= spec.w; x++) for (let y = 0; y < spec.h; y++) cells.push([x, y]);
    const rocks = r.shuffle(cells).slice(0, spec.rocks);
    const bare = { w: spec.w, h: spec.h, rocks, planks: [] };
    const cb0 = compile(bare);
    const used = [];
    const planks = spec.lens.map(len => { // 板は半々で「手前の岸」か「川のどこか」
      if (r() < 0.5) return { len, at: 'S' };
      const c = cb0.slots.filter(s => s.len === len && !used.includes(s.id) && !cb0.conflict[s.id].some(t => used.includes(t)));
      if (!c.length) return { len, at: 'S' };
      const s = r.pick(c); used.push(s.id);
      return { len, at: [s.x1, s.y1, s.x2, s.y2] };
    });
    const board = { ...bare, planks };
    const cb = compile(board);
    if (filter(cb)) return { board, attempts, spec };
  }
}
