// node shard.mjs <大きさ> <a|b> <n> <種> <from> <to>  … 1回60秒に収めるため、途中から途中までを測って rows/ に書く
import fs from 'node:fs'; import { measure } from './lib.mjs';
const [size, m, n, seed, from, to] = process.argv.slice(2).map((v, i) => i < 2 ? v : +v);
const t = performance.now(), rows = measure(size, m, n, seed, { from, to });
fs.writeFileSync(new URL(`rows/${size}_${m}_${seed}_${String(from).padStart(4, '0')}.jsonl`, import.meta.url), rows.map(r => JSON.stringify(r)).join('\n') + '\n');
console.log(size, m, seed, from, to, 'sec', ((performance.now() - t) / 1000).toFixed(1), 'capped', rows.filter(r => r.cap).length, 'pass', rows.filter(r => r.sol).length, 'bad', rows.reduce((s, r) => s + r.bad, 0), 'slotsMax', Math.max(...rows.map(r => r.slots)), 'nodesMax', Math.max(...rows.map(r => r.nodes)), 'states', rows.reduce((s, r) => s + r.st, 0));
