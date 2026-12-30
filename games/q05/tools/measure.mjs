// 方式くらべの計測：node tools/measure.mjs <time|looks|scale|rings|parts|balance|ablate> [w h dpr]   結果は標準出力へ1行ずつJSON
import { createRequire } from 'module'; import { fileURLToPath } from 'url'; const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , what = 'time', w = 1194, h = 834, d = 1, only = ''] = process.argv, page = fileURLToPath(new URL('../trial.html', import.meta.url));
const b = await pw.chromium.launch(); const open = async (n, x = '') => { const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`file://${page}?bare=1&dpr=${d}&n=${n}${x}`); await p.waitForFunction('window.ready'); return p; };
const say = o => console.log(JSON.stringify(o)); const modes = only ? only.split(',') : ['none', 'hybrid', 'shader', 'particles'];
if (what === 'time') { const p = await open(16000); for (const m of modes) say(await p.evaluate(m => __trial.measure(m, { sec: 5, every: 20 }), m)); }
if (what === 'looks') { const p = await open(16000); for (const m of modes) say(await p.evaluate(m => __trial.looks(m), m)); }
if (what === 'balance') { const p = await open(16000); for (const m of ['hybrid', 'particles']) say({ m, ...(await p.evaluate(m => __trial.balance(m), m)) }); }
if (what === 'scale') for (const n of (only || '4000,8000,16000,32000').split(',')) { const p = await open(n); say(await p.evaluate(() => __trial.measure('particles', { sec: 2.5, every: 50 }))); await p.close(); }
if (what === 'rings') for (const n of (only || '8,40').split(',')) { const p = await open(16000, `&ring=${n}`); say({ ring: +n, ...(await p.evaluate(() => __trial.measure('shader', { sec: 5, every: 30 }))) }); await p.close(); }
if (what === 'parts') { const p = await open(1000); say(await p.evaluate(() => __trial.breakdown())); }
if (what === 'ablate') { const p = await open(1000); for (const m of only ? modes : ['hybrid', 'no_volume', 'no_drops', 'no_ripple', 'no_foam', 'flat_foam']) say(await p.evaluate(m => __trial.measure(m, { sec: 5, every: 20 }), m)); }   // 混成から1つずつ外した条件
await b.close();
