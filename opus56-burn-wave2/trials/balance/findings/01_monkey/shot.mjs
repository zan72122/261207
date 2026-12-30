// 再現手順を本物の描画で流し、決めた時刻の画面を写真にする。
//   node findings/01_monkey/shot.mjs repro-hero-vanish.json 21.5,22.5,24 [--dpr .5]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadGame, openGame, closeBrowser, argv } from '../../core/run.mjs';
const HERE = join(ROOT, 'findings/01_monkey'), a = argv(), game = await loadGame('m09'), R = JSON.parse(readFileSync(join(HERE, a._[0]), 'utf8')), times = a._[1].split(',').map(Number), t0 = Date.now();
const o = await openGame(game, { cfg: { seed: R.seed, gl: 'real' }, dpr: +a.dpr || .5, inject: [join(ROOT, 'core/ops.js'), join(HERE, 'engine.js')] });
await o.page.exposeFunction('__shot', async (t, ct) => { const f = join(HERE, a._[0].replace(/\.json$/, '') + `-${t}s.jpg`); await o.page.screenshot({ path: f, type: 'jpeg', quality: 70, timeout: 90e3 }); console.log(f, '山場', ct.toFixed(1), '秒目', Math.round((Date.now() - t0) / 1000) + '秒'); });
const r = await o.page.evaluate(async q => { await window.__K.boot(); return window.__M01.trial(q); }, { ops: R.ops, sec: Math.max(...times) + .2, seed: R.seed, shots: times }); console.log(r.found.map(f => `${f.id}@${f.at}`).join(' ／ ')); await o.close(); await closeBrowser(); process.exit(0);
