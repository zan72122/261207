// 記録から無作為に選んだ行を、いまのコードで遊び直し、最後の状態の指紋まで同じになるかを調べる。
// 使い方: node tests/replay.mjs [行数=12] [くじの種=1]（4つ同時に走らせて、12行でおよそ1分）
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { ROOT, playOnce } from '../tools/run.mjs';
import { load, sample, mulberry } from '../tools/stats.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [n = 12, seed = 1] = process.argv.slice(2).map(Number), all = ['calib', 'valid', 'extra'].flatMap(f => load(join(ROOT, `results/${f}.jsonl`)).map((r, i) => ({ ...r, from: `${f} ${i + 1}行目` }))), rows = sample(all, n, mulberry(seed * 977 + 5));
let k = 0, bad = 0;
await Promise.all(Array.from({ length: Math.min(4, n) }, async () => {
  const b = await chromium.launch();
  while (k < rows.length) {
    const r = rows[k++], cfg = { bot: r.bot, gameSeed: r.seed, botSeed: r.seed, secs: r.secs, rate: r.rate };
    if (['twin', 'late'].includes(r.bot)) cfg.log = (await playOnce(b, r.build, { ...cfg, bot: 'shortest', keepLog: true })).log;
    const x = await playOnce(b, r.build, cfg), ok = x.print === r.print && JSON.stringify(x.metrics) === JSON.stringify(r.metrics); if (!ok) bad++;
    console.log(ok ? 'OK ' : 'NG ', r.from.padEnd(14), r.build, r.bot, '種' + r.seed, '毎秒' + r.rate + '回', r.print);
  }
  await b.close();
}));
console.log(bad ? `再現しない記録 ${bad} 件` : `${rows.length}件すべて再現`); process.exit(bad ? 1 : 0);
