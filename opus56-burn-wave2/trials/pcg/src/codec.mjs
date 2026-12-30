// 出荷用の文字列形式。1文字 = 6bit。 [サイズ][岩のビット列][板の数][(長さ,位置)...][(板,行き先)...]
import { compile } from './rules.mjs';
import { CLASSES } from './common.mjs';
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const V = Object.fromEntries([...A].map((c, i) => [c, i]));

export function normalize(b) { // 岩の並び順をそろえる
  return { ...b, rocks: b.rocks.slice().sort((p, q) => p[1] - q[1] || p[0] - q[0]) };
}
export function encode(cls, board, solution) {
  const cb = compile(board), { w, h } = board;
  let s = cls; const bits = new Array(w * h).fill(0);
  board.rocks.forEach(([x, y]) => bits[y * w + x - 1] = 1);
  for (let i = 0; i < bits.length; i += 6) s += A[bits.slice(i, i + 6).reduce((v, b, k) => v | b << k, 0)];
  s += A[cb.lens.length]; cb.lens.forEach((l, i) => s += A[l] + A[cb.start[i]]);
  solution.forEach(([i, to]) => s += A[i] + A[to]);
  return s;
}
export function decode(s) {
  const cls = s[0], { w, h } = CLASSES[cls]; let p = 1;
  const rocks = [], n = w * h;
  for (let i = 0; i < n; i += 6) { const v = V[s[p++]]; for (let k = 0; k < 6 && i + k < n; k++) if (v >> k & 1) rocks.push([(i + k) % w + 1, Math.floor((i + k) / w)]); }
  const cb0 = compile({ w, h, rocks, planks: [] });
  const planks = []; for (let k = V[s[p++]]; k > 0; k--) { const len = V[s[p++]], at = V[s[p++]]; const q = cb0.slots[at]; planks.push({ len, at: q ? [q.x1, q.y1, q.x2, q.y2] : 'S' }); }
  const solution = []; while (p < s.length) solution.push([V[s[p++]], V[s[p++]]]);
  return { cls, board: { w, h, rocks, planks }, solution };
}
// 上下反転を同じ盤面とみなす重複判定キー (川の向きがあるので左右反転は別物)
export function dupKey(board) {
  const f = fl => { const Y = y => fl ? board.h - 1 - y : y; const c = ([x1, y1, x2, y2]) => { const a = [x1, Y(y1)], b = [x2, Y(y2)]; return (a[0] < b[0] || a[1] < b[1] ? [...a, ...b] : [...b, ...a]).join(); };
    return board.w + 'x' + board.h + '|' + board.rocks.map(([x, y]) => x + ',' + Y(y)).sort().join(';') + '|' + board.planks.map(p => p.len + ':' + (p.at === 'S' ? 'S' : c(p.at))).sort().join(';'); };
  const a = f(false), b = f(true); return a < b ? a : b;
}
