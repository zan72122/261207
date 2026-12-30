// 閾値を変えて誤判定を数える。node sweep.mjs <どれ> [乱数の種] → results/<どれ>.json
//   dist：移動の閾値　time：時間の上限　jitter：指のぶれの大きさ×移動の閾値　parts：作りを1つずつ外す　ほか：gesture.js の同じ名前の値
import fs from 'node:fs'; import path from 'node:path'; import { open, inject } from './lib.mjs';
const what = process.argv[2], seed = +(process.argv[3] || 1), R = path.join(import.meta.dirname, 'results'), D = [4, 6, 8, 11, 14, 18, 22, 26, 30, 36, 44, 56], T = [300, 450, 600, 900, 1200, 1600, 2000, 3000, 1e9];
const one = (k, l) => l.map((v) => ({ [k]: v })), SET = { dist: D.map((d) => ({ D: d })), time: T.map((t) => ({ T: t })), edge: one('edge', [0, 0.04, 0.06, 0.08, 0.1, 0.12, 0.16]), restEdge: one('restEdge', [200, 350, 500, 700, 1000, 2000]), together: one('together', [0, 60, 90, 120, 160, 200, 300]), near: one('near', [0, 80, 120, 160, 200, 260, 2000]), partner: one('partner', [0.2, 0.3, 0.45, 0.6, 0.8, 1]), flick: one('flick', [0, 300, 500, 800, 1200]), recent: one('recent', [100, 200, 400, 800, 1600, 1e9]), settle: one('settle', [0, 100, 180, 250, 350, 500]),
  // 作りを1つずつ外す
  parts: [{}, { lose: 1 }, { late: 1 }, { solo: 1 }, { together: 0 }, { edge: 0 }, { flick: 0 }, { settle: 0 }, { recent: 1e9 }] };
for (const J of [0.5, 1.5, 2]) SET['jitter' + J] = [6, 8, 11, 14, 18, 22, 26, 30, 36, 44].map((d) => ({ D: d, J }));
const sets = SET[what], only = !['dist', 'time'].includes(what) && !what.startsWith('jitter'), who = only ? ['after'] : ['before', 'after'], out = { what, seed, sets, scenes: 10, n: 20 };
await Promise.all(who.map(async (w) => { const { b, p, errs } = await open(w); await inject(p); const r = await p.evaluate((o) => __M.run(o), { seed, scenes: out.scenes, n: out.n, sets }); out[w] = r.out; out['sig_' + w] = r.sig.map((s) => s.c.length); out['full_' + w] = JSON.stringify(r.sig); if (errs.length) throw new Error(errs[0]); await b.close(); }));
if (!only && out.full_before !== out.full_after) throw new Error('改良前後で場面が違う'); delete out.full_before; delete out.full_after; fs.writeFileSync(path.join(R, `tune_${what}.json`), JSON.stringify(out)); process.exit(0);
