import { measure, CONDITIONS } from './core.js';
const Ns = (process.argv[2] || '100,200,400,800,1600').split(',').map(Number);
const conds = (process.argv[3] || Object.keys(CONDITIONS).join(',')).split(',');
const search = process.argv[4] || 'hash';
measure(400, 'spread', search, { limitMs: 500 }); measure(400, 'point', search, { limitMs: 500 });
for (const n of Ns) for (const c of conds) {
  const r = measure(n, c, search, { limitMs: 2500 });
  console.log(String(n).padStart(5), c.padEnd(11), search.padEnd(5), 'mean', r.mean.toFixed(3), 'p95', r.p95.toFixed(3), 'peak', r.peak.toFixed(3), 'hold', r.hold.toFixed(3), 'pairs', String(r.peakPairs).padStart(8), 'landed', r.landed, 'near', r.nearest.toFixed(2), 'overlap', (r.overlap * 100).toFixed(0) + '%');
}
