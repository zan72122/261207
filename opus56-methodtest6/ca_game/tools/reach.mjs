// 実測2：盤面づくりと到達可能性の検査。落ちた割合・理由・時間。使い方: node tools/reach.mjs [試行数]
import { writeFileSync } from 'node:fs'; import { STAGES, PLAZA, tryBoard, makeBoard, verifyBoard } from '../src/gen/board.js';
const n = +(process.argv[2] || 1000), out = [];
for (let i = 0; i < 200; i++) tryBoard(STAGES[i % 3], i); // 温める
const q = (a, p) => { a = [...a].sort((x, y) => x - y); return +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(3); };
for (const st of [...STAGES, PLAZA]) {
  const fails = {}, tm = {}; let split = 0, pass = 0; const vt = [], tot = [], dead = [], small = [];
  for (let i = 0; i < n; i++) { const t0 = performance.now(), b = tryBoard(st, i * 104729 + 7, tm); tot.push(performance.now() - t0); if (b.rawComps > 1) split++; if (b.fail) { fails[b.fail] = (fails[b.fail] || 0) + 1; continue; } pass++; const t1 = performance.now(); verifyBoard(b); vt.push(performance.now() - t1); dead.push(b.dead.length); small.push(b.small.length); }
  const tries = [], mk = []; for (let i = 0; i < 200; i++) { const s = {}, t0 = performance.now(); makeBoard(st, i * 7717 + 3, s); mk.push(performance.now() - t0); tries.push(s.tries); }
  const r = { stage: st.id, w: st.w, h: st.h, p: st.p, iters: st.iters, trials: n, rawSplit: split / n, reject: (n - pass) / n, fails, verifyMs: { p50: q(vt, 0.5), p95: q(vt, 0.95), max: q(vt, 1) }, tryMs: { p50: q(tot, 0.5), p95: q(tot, 0.95) }, msPerPhase: Object.fromEntries(Object.entries(tm).map(([k, v]) => [k, +(v / n).toFixed(3)])), makeMs: { p50: q(mk, 0.5), p95: q(mk, 0.95), max: q(mk, 1) }, tries: { mean: +(tries.reduce((a, b) => a + b) / 200).toFixed(2), max: Math.max(...tries) }, deadMean: +(dead.reduce((a, b) => a + b, 0) / pass).toFixed(2), smallMean: +(small.reduce((a, b) => a + b, 0) / pass).toFixed(1) };
  out.push(r); console.log(JSON.stringify(r));
}
if (process.argv[3]) writeFileSync(new URL('../results/' + process.argv[3], import.meta.url), JSON.stringify(out, null, 1));
