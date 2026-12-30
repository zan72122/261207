import { replay } from './naive.mjs';
export function rng(seed) { // mulberry32 (リポジトリの src/common.mjs と同じ)
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)); f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
// B=岸の幅 h=たて R=川の列 extra=必要本数(=R)より多い丸太 trees=木 T=(b)の狙いの手数 (リポジトリと同じ値)
export const CLASSES = {
  S: { B: 4, h: 3, R: [1, 1], extra: [0, 1], trees: [1, 3], T: [2, 4] },
  M: { B: 4, h: 4, R: [1, 2], extra: [0, 1], trees: [2, 4], T: [3, 6] },
  L: { B: 5, h: 4, R: [2, 2], extra: [0, 2], trees: [2, 5], T: [4, 8] },
};
export const classOf = i => ['S', 'M', 'L'][i % 3];
export const RETRY = 60;
export function drawSpec(r, cls) { const c = CLASSES[cls], R = r.int(...c.R); return { cls, B: c.B, h: c.h, R, logs: R + r.int(...c.extra), trees: r.int(...c.trees) }; }

// 局所の制約。どれも1マスとその隣だけで決まる。渡れるかは見ない。
export function localOK(b) {
  const W = b.B + b.R, at = (x, y) => x < 0 || y < 0 || y >= b.h || x >= W ? '#' : x >= b.B ? '~' : b.trees.includes(y * W + x) ? '#' : '.';
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const l of b.logs) { const x = l % W, y = (l - x) / W; if (!D.some(([a, c]) => at(x - a, y - c) === '.' && at(x + a, y + c) !== '#')) return false; } // C1 どの丸太も、ほかの丸太が無ければ1方向以上に押せる
  { const x = b.rabbit % W, y = (b.rabbit - x) / W; if (!D.some(([a, c]) => at(x + a, y + c) === '.' && !b.logs.includes((y + c) * W + x + a))) return false; } // C2 うさぎの隣に空きがある
  for (let y = 0; y < b.h; y++) if (at(b.B - 1, y) === '.' && at(b.B - 2, y) === '.') return true; // C3 川へ押し込める行が1つ以上ある
  return false;
}
// 参考の前ふるい: 1本ずつ単独で (ほかの丸太とうさぎの居場所を無視して) 水まで押していける丸太が R 本以上あるか。必要条件で十分ではない。
export function staticOK(b) {
  const W = b.B + b.R, ok = (x, y) => x >= 0 && y >= 0 && y < b.h && x < b.B && !b.trees.includes(y * W + x); let n = 0;
  for (const l of b.logs) { const q = [[l % W, Math.floor(l / W)]], seen = new Set([l]); let hit = false; for (const [x, y] of q) { for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!ok(x - a, y - c)) continue; if (x + a >= b.B) { hit = true; break; } if (ok(x + a, y + c) && !seen.has((y + c) * W + x + a)) { seen.add((y + c) * W + x + a); q.push([x + a, y + c]); } } if (hit) break; } n += hit; }
  return n >= b.R;
}
export function genRandom(r, cls) {
  let s; for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) s = drawSpec(r, cls);
    const W = s.B + s.R, cells = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.B; x++) cells.push(y * W + x);
    const c = r.shuffle(cells), b = { cls, B: s.B, R: s.R, h: s.h, trees: c.slice(0, s.trees), logs: c.slice(s.trees, s.trees + s.logs), rabbit: c[s.trees + s.logs] };
    if (localOK(b)) return { board: b, attempts };
  }
}
// (b) 渡り終えた瞬間から、丸太を引き戻す。うさぎは歩いて回れる。引いた手の逆がそのまま正解手順になる。
function attempt(r, s, T, mode) {
  const W = s.B + s.R, row = r.int(0, s.h - 1), bridge = new Set(), logs = new Set(), keep = new Set();
  for (let i = 0; i < s.R; i++) bridge.add(row * W + s.B + i);
  const nb = (c, d) => { const x = c % W, y = (c - x) / W, a = x + [1, -1, 0, 0][d], b = y + [0, 0, 1, -1][d]; return a < 0 || a >= W || b < 0 || b >= s.h ? -1 : b * W + a; };
  const OPP = [1, 0, 3, 2], walkable = c => c >= 0 && (c % W < s.B || bridge.has(c)) && !logs.has(c);
  const region = from => { const q = [from], m = new Set(q); for (const c of q) for (let d = 0; d < 4; d++) { const n = nb(c, d); if (walkable(n) && !m.has(n)) { m.add(n); q.push(n); } } return m; };
  let me = row * W + s.B + s.R - 2, steps = 0; const sol = [], seen = new Set();
  for (;;) {
    const bare = bridge.size === 0 && ![...logs].some(l => l % W >= s.B);
    if (bare && steps >= T) break; if (steps >= T + 3) return null;
    const cand = [];
    for (const c of steps ? region(me) : [me]) for (let d = 0; d < 4; d++) { // うさぎが c に立ち、d 側にある丸太 (または橋) を反対へ引く
      const f = nb(c, d), back = nb(c, OPP[d]); if (f < 0 || !walkable(back)) continue;
      const un = !logs.has(f) && bridge.has(f); if (!logs.has(f) && !un) continue; if (!steps && !(un && d === 0)) continue;
      cand.push([c, d, f, back, un, un ? 4 : 1]);
    }
    let done = false;
    for (let t = 0; t < 12 && !done && cand.length; t++) {
      let u = r() * cand.reduce((a, c) => a + c[5], 0), k = 0; while (k < cand.length - 1 && (u -= cand[k][5]) > 0) k++;
      const [c, d, f, back, un] = cand[k]; if (un) bridge.delete(f); else logs.delete(f); logs.add(c);
      const key = [...logs].sort() + '|' + [...bridge].sort() + '|' + Math.min(...region(back));
      if (seen.has(key)) { logs.delete(c); if (un) bridge.add(f); else logs.add(f); cand.splice(k, 1); continue; }
      seen.add(key); me = back; steps++; sol.push([c, d]); for (const z of [c, f, back]) keep.add(z); done = true;
    }
    if (!done) return null;
  }
  sol.reverse();
  // 後から足す木と丸太。手順で丸太が通るマス・押すときに立つマスには置かない (リポジトリの (b) と同じ考え方)。うさぎが歩く道は見ていない。
  const main = [...logs], free = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.B; x++) { const c = y * W + x; if (!keep.has(c)) free.push(c); }
  const need = s.trees + s.logs - s.R; if (free.length < need) return null;
  const c = r.shuffle(free), trees = c.slice(0, s.trees), extra = c.slice(s.trees, need);
  for (const t of trees) keep.add(t); // 出発点: 足した物も置いた後で、最後に引いた場所から歩ける範囲のどこか
  const m0 = [me], ms = new Set(m0); const blocked = new Set([...trees, ...extra, ...main]); for (const q of m0) for (let d = 0; d < 4; d++) { const n = nb(q, d); if (n >= 0 && n % W < s.B && !blocked.has(n) && !ms.has(n)) { ms.add(n); m0.push(n); } }
  const board = { cls: s.cls, B: s.B, R: s.R, h: s.h, trees, logs: [...main, ...extra], rabbit: r.pick(m0) };
  if (!localOK(board)) return null;
  const intact = replay(board, sol); if (mode === 'replay' && !intact) return null;
  const cause = intact ? null : { tree: !replay({ ...board, logs: main }, sol), log: !replay({ ...board, trees: [] }, sol) };
  return { board, steps, sol, intact, cause, added: need };
}
export function genReverse(r, cls, mode = 'plain') {
  let s, T; for (let attempts = 1; ; attempts++) { if (attempts % RETRY === 1) { s = drawSpec(r, cls); T = r.int(...CLASSES[cls].T); } const o = attempt(r, s, T, mode); if (o) return { ...o, attempts }; }
}
// 上下反転と、うさぎの歩ける範囲内の立ち位置の違いは同じ盤面とみなす
export function canon(b) {
  const W = b.B + b.R, f = c => (b.h - 1 - Math.floor(c / W)) * W + c % W, S = a => a.slice().sort((x, y) => x - y).join();
  const one = g => { const bl = new Set([...b.trees.map(g), ...b.logs.map(g)]), q = [g(b.rabbit)], m = new Set(q); for (const c of q) { const x = c % W; for (const n of [x < b.B - 1 ? c + 1 : -1, x ? c - 1 : -1, c + W, c - W]) if (n >= 0 && n < W * b.h && !bl.has(n) && !m.has(n)) { m.add(n); q.push(n); } } return [b.R, S(b.trees.map(g)), S(b.logs.map(g)), Math.min(...m)].join('/'); };
  const k = [one(c => c), one(f)].sort()[0]; return b.cls + k;
}
