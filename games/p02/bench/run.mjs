// 群れの正式計測（Node）。1 条件ずつ別プロセスで測り、3 回の中央値を取る。
// node bench/run.mjs OUT.json [組] 組 = main | brute | gap
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const self = fileURLToPath(import.meta.url);
if (process.argv[2] === '--one') { const { measure } = await import('./core.js'); const [n, c, s, gap] = process.argv.slice(3); const o = gap ? { gap: +gap } : {}; measure(300, 'spread', s, { limitMs: 250 }); measure(300, 'point', s, { limitMs: 250 }); measure(300, 'slotsNland', s, { limitMs: 250 }); console.log(JSON.stringify(measure(+n, c, s, { limitMs: 20000, ...o }))); process.exit(0); }
const [out, set = 'main'] = process.argv.slice(2); const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]; const J = [];
if (set === 'main') for (const n of [100, 200, 400, 800, 1600]) for (const c of ['spread', 'point', 'slots8', 'slots32', 'slotsN4', 'slotsN', 'slotsNland', 'pointCap']) J.push([n, c, 'hash']);
if (set === 'brute') for (const n of [100, 200, 400, 800, 1600]) for (const c of ['spread', 'point']) J.push([n, c, 'brute']);
if (set === 'gap') for (const g of [.10, .17, .25, .34, .50, .70]) for (const c of ['slotsN', 'slotsNland']) J.push([800, c, 'hash', g]);
const R = []; for (const j of J) { const r = [0, 1, 2].map(() => JSON.parse(execFileSync(process.execPath, [self, '--one', ...j.map(String)], { encoding: 'utf8' }))); const m = { ...r[0] }; for (const k of ['mean', 'p95', 'peak', 'hold', 'free', 'peakPairs']) m[k] = med(r.map((x) => x[k])); m.spreadOfRuns = Math.max(...r.map((x) => x.peak)) / Math.min(...r.map((x) => x.peak)); if (j[3]) m.gap = j[3]; R.push(m); console.log(j.join(' '), 'free', m.free.toFixed(3), 'peak', m.peak.toFixed(3), 'hold', m.hold.toFixed(3), 'pairs', m.peakPairs, 'near', m.nearest.toFixed(2), 'overlap', (m.overlap * 100).toFixed(0) + '%'); }
writeFileSync(out, JSON.stringify({ host: `${os.cpus()[0].model} ×${os.cpus().length}`, node: process.version, set, rows: R }, null, 1));
