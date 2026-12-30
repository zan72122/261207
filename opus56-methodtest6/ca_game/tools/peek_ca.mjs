import { generateCA } from '../src/gen/ca.js'; import { measure } from '../src/gen/metrics.js';
const [w, h, p, it, seed] = process.argv.slice(2).map(Number);
const g = generateCA({ w, h, p, iters: it, seed }), m = measure(g, w, h); const D = new Set(m.deadCells.map(d => d.cell));
for (let y = 0; y < h; y++) console.log(Array.from({ length: w }, (_, x) => { const i = y * w + x; return i === m.start ? 'S' : D.has(i) ? 'D' : m.grid[i] ? (g[i] ? '█' : 'o') : ' '; }).join(''));
const { grid, dist, deadCells, ...r } = m; console.log(JSON.stringify(r), deadCells.map(d => d.back.toFixed(1) + '/' + d.size).join(' '));
