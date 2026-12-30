// 生の集計を見る。例: node tools/peek.mjs results/calib.jsonl [秒]
import { METRICS, BOT_NAMES, load, median, quant, gap, delta } from './stats.mjs';
const [f, sec] = process.argv.slice(2), R = load(f), T = +(sec || 0), by = {}; for (const r of R) ((by[r.build] ??= {})[r.bot] ??= []).push(T ? r.series[T - 1] : r.metrics);
const fmt = v => Math.abs(v) >= 100 ? v.toFixed(0) : (+v.toFixed(2)).toString();
for (const [b, B] of Object.entries(by)) {
  const M = METRICS[b.slice(0, 3)]; console.log(`\n== ${b}  ` + Object.entries(B).map(([k, v]) => k + ':' + v.length).join(' ')); const bots = ['idle', 'mash', 'curious', 'shortest', 'twin'].filter(k => B[k]);
  for (const m of [...M, ...(b.startsWith('m01') ? [{ k: 'restyle', name: '（参考）着せ替え' }] : [])]) {
    const v = k => B[k].map(r => r[m.k]), cmp = (x, y) => B[x] && B[y] ? `${gap(v(x), v(y)).toFixed(2)}/${delta(v(x), v(y)).toFixed(2)}` : '-';
    console.log(m.name.padEnd(16, '　').slice(0, 16), bots.map(k => `${k} ${fmt(median(v(k)))}[${fmt(quant(v(k), 0))}-${fmt(quant(v(k), 1))}]`.padEnd(27)).join(''), '| 放置×連打', cmp('mash', 'idle'), '放置×好奇', cmp('curious', 'idle'), '放置×最短', cmp('shortest', 'idle'), '| 連打×好奇', cmp('curious', 'mash'), '最短×まね', cmp('shortest', 'twin'));
  }
}
