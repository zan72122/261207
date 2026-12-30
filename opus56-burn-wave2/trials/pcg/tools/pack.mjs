// 出荷パックを作る。収録前に1枚ずつ「復元→BFS→保存した解答の再生」をやり直し、1つでも外れたら止まる。
import fs from 'node:fs'; import zlib from 'node:zlib';
import { compile, initial, apply, isWin, S } from '../src/rules.mjs';
import { solve } from '../src/solver.mjs';
import { decode, dupKey } from '../src/codec.mjs';
const D = new URL('../', import.meta.url).pathname;
const src = JSON.parse(fs.readFileSync(D + 'data/shipped.json'));
const seen = new Set(), all = []; let crossDup = 0;
for (const m of ['a', 'b']) for (const code of src[m]) {
  const { cls, board, solution } = decode(code), k = dupKey(board);
  if (seen.has(k)) { crossDup++; continue; } seen.add(k);
  const cb = compile(board), v = solve(cb);
  let st = initial(cb); for (const [i, to] of solution) { if (isWin(cb, st)) throw new Error('途中で解けている'); st = apply(cb, st, i, to); if (!st) throw new Error('違反手'); }
  if (!v.solvable || v.length !== solution.length || !isWin(cb, st)) throw new Error('未検証の盤面が混ざった: ' + code);
  all.push({ code, m, L: solution.length, c: 'SML'.indexOf(cls), river: board.planks.filter(p => p.at !== 'S').length, states: v.states });
}
// 手数 → サイズ → 最初から川にある板が少ない順 → 迷いの広さ
all.sort((p, q) => p.L - q.L || p.c - q.c || p.river - q.river || p.states - q.states || (p.code < q.code ? -1 : 1));
const txt = all.map(b => b.code).join('\n');
fs.writeFileSync(D + 'play/boards.js', 'window.BOARDS=`' + txt + '`;\n');
const by = f => all.reduce((o, b) => (o[f(b)] = (o[f(b)] || 0) + 1, o), {});
const r = { boards: all.length, fromA: by(b => b.m).a, fromB: by(b => b.m).b, crossMethodDuplicates: crossDup, byLength: by(b => b.L), bytes: txt.length, gzip: zlib.gzipSync(txt, { level: 9 }).length, brotli: zlib.brotliCompressSync(txt).length, bytesPerBoard: txt.length / all.length };
fs.writeFileSync(D + 'data/pack.json', JSON.stringify(r, null, 1)); console.log(r);
