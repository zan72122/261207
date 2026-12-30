// node bench/node.mjs  群れの計算だけを測る（描画なし）
import { suite } from './core.js'; const a = process.argv; const r = suite({ reps: +(a[2] || 3), Ns: (a[3] || '64,128,256').split(',').map(Number), kinds: a[4] ? [a[4]] : undefined });
for (const q of r) console.log([q.kind.padEnd(5), String(q.N).padStart(3), q.mode.padEnd(6), '集合後', q.late.toFixed(3), 'ms [', q.lo.toFixed(3), q.hi.toFixed(3), '] p95', q.p95.toFixed(3), 'max', q.max.toFixed(3), '12秒合計', q.total.toFixed(0), '組', q.pairs, '升の最大', q.maxCell, '着席', q.sat, '間隔', q.gap.toFixed(3)].join(' '));
