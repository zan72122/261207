// 問い2の実測をまとめて行い results/q2.json に書く：node bench/q2/run.mjs   （--quick で回数を減らす、--out 書き先）
import { spawnSync, execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module';
const need = createRequire(import.meta.url);
try { need.resolve('playwright'); } catch { // playwright は全体に入れてあるので、場所を教えて自分を起動し直す
  if (process.env.Q2_AGAIN) throw new Error('playwright が見つからない');
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, Q2_AGAIN: '1', NODE_PATH: execSync('npm root -g').toString().trim() } }); process.exit(r.status ?? 1);
}
const { bundle, page, slot, ARGS } = await import('../../tools/shot.mjs'), { workerDefine, ROOT } = await import('./embed.mjs'), { quality, focusSweep } = await import('./quality.mjs'), { modes } = await import('./modes.mjs'), { chromium } = need('playwright');
const quick = process.argv.includes('--quick'), oi = process.argv.indexOf('--out'), out = path.resolve(oi > 0 ? process.argv[oi + 1] : path.join(ROOT, 'results/q2.json')), T0 = Date.now(), load = () => os.loadavg().map((x) => +x.toFixed(2));
const tw = Date.now(), free = await slot(1, 'bench'), waited = (Date.now() - tw) / 1000, res = { いつ: new Date().toISOString(), 箱: { cpu: os.cpus()[0].model, 個数: os.cpus().length, node: process.version }, 混み具合: { 始め: load() } };
const define = await workerDefine(), html = page(await bundle(path.join(ROOT, 'bench/q2/page.js'), { define })); res.裏方プログラムの大きさ_KB = +(define.__WORKER_SRC__.length / 1024).toFixed(1);
const b = await chromium.launch({ args: ARGS }); res.箱.chromium = b.version();
// 1項目ごとに新しい窓（別の入れ物）を開く。時計の目盛りを細かくするため、他のページから切りはなす指定を付ける
const run = async (name, arg) => { const c = await b.newContext(), p = await c.newPage(); p.on('pageerror', (e) => console.log('[error]', name, String(e.stack).slice(0, 600))); await p.route('https://dev.local/**', (r) => r.fulfill({ contentType: 'text/html', headers: { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }, body: html })); await p.goto('https://dev.local/'); await p.waitForFunction(() => window.__done); res.時計が細かい = await p.evaluate(() => window.__iso); const v = await p.evaluate(([n, a]) => window.__run(n, a), [name, arg]); await c.close(); console.log(name, JSON.stringify(arg || ''), ((Date.now() - T0) / 1000).toFixed(1) + 's', load()[0]); return v; };
const med = (a) => [...a].sort((x, y) => x - y)[(a.length - 1) >> 1]; // 2回なら速い方（箱の混み具合の影響が小さい方）
res.温まっていない1回目 = {};
for (const z of ['M', 'L', 'G']) { const c = [], w = []; for (let i = 0; i < (quick ? 1 : 2); i++) { c.push(await run('cold', { z })); w.push(await run('cold', { z, warm: true })); }
  res.温まっていない1回目[z] = { その場_1回目: med(c.map((q) => q.now[0])), その場_2回目: med(c.map((q) => q.now[1])), その場_12回目: med(c.map((q) => q.now[11])), 裏方_慣らしなしの1回目: med(c.map((q) => q.later)), 裏方_12個を慣らしたあと: med(w.map((q) => q.later)) }; }
res.温まったあと = await run('warm', { reps: quick ? 12 : 30 });
const ld = []; for (let i = 0; i < (quick ? 1 : 2); i++) ld.push(await run('load')); ld.sort((x, y) => x.読み込み.A同じスレッド - y.読み込み.A同じスレッド); Object.assign(res, ld[(ld.length - 1) >> 1]);
res.破片の数とその場計算 = await run('sweep', { reps: quick ? 6 : 12 }); res.連鎖 = await run('chain'); res.GPUへ送る時間_参考 = await run('upload');
res.混み具合.終わり = load(); res.どの環境でも動くか = await modes(b); await b.close(); free();
res.割れ方の質 = {}; for (const z of ['S', 'M', 'L', 'G']) { res.割れ方の質[z] = quality(z, quick ? 3 : z === 'G' ? 3 : 8, z === 'G' ? 3 : 4); console.log('quality', z, ((Date.now() - T0) / 1000).toFixed(1) + 's'); }
res.寄せる強さと質_M = focusSweep('M', quick ? 3 : 8, 4); res.順番待ちの秒 = +waited.toFixed(1); res.かかった秒 = +((Date.now() - T0) / 1000 - waited).toFixed(1); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(out, res.かかった秒 + 's'); process.exit(0);
