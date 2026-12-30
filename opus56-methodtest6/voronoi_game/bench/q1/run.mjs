// 問い1の全部を測り直す：NODE_PATH=$(npm root -g) node bench/q1/run.mjs
//   → results/q1.json（所要3分以内）。--quick で粗く短く、--out で別名、--only gen|scene
// 測るあいだは slot(1,'bench') を持つので、ほかの測定と重ならない
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { createRequire, Module } from 'node:module';
import { execSync } from 'node:child_process';
if (!process.env.NODE_PATH) { process.env.NODE_PATH = execSync('npm root -g').toString().trim(); Module._initPaths(); }
const { chromium } = createRequire(import.meta.url)('playwright');
const { slot, ARGS, bundle, page } = await import('../../tools/shot.mjs');
const { COUNTS, CAVITY, warmGen, clockStep, stat, round } = await import('./lib.js');

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, quick = a.includes('--quick'), only = opt('only', '');
const file = path.resolve(root, opt('out', 'results/q1.json')), T0 = Date.now(), load = () => os.loadavg().map((v) => round(v, 2));
const say = (s) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}秒] 負荷 ${load()[0]} ${s}`);
const jst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' JST';

const res = { at: jst(), quick, cpu: os.cpus()[0].model, cores: os.cpus().length, node: process.version, loadBefore: null, loadAfter: null, sections: {} };
const sec = async (name, fn) => { const l = load(), t = Date.now(), data = await fn(); res.sections[name] = { load0: l, load1: load(), seconds: round((Date.now() - t) / 1000, 1), data }; say(`${name} 済（${res.sections[name].seconds}秒）`); };

// 画面なしの準備を先に済ませ、席を取ってから測る
const worker = await bundle(path.join(here, 'worker.js'), { format: 'iife' });
const gen = page(await bundle(path.join(here, 'page_gen.js'))), scene = page(await bundle(path.join(here, 'page_scene.js'), { define: { __WORKER__: JSON.stringify(worker) } }));
const free = await slot(1, 'bench'); say('開始'); res.loadBefore = load();
const b = await chromium.launch({ args: ARGS }); res.browser = 'Chromium ' + b.version();
const open = async (html, o = {}) => {
  const c = await b.newContext({ viewport: { width: 320, height: 240 }, hasTouch: true, ...o }), p = await c.newPage(); p.on('pageerror', (e) => console.log('[error]', String(e.stack).slice(0, 900))); p.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|swiftshader/i.test(m.text())) console.log('[console]', m.text().slice(0, 600)); });
  // 時計を細かくするため、分離された安全な場所（localhost）として開く
  await p.route('http://localhost/**', (r) => r.fulfill({ contentType: 'text/html', headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' }, body: html }));
  const cdp = await c.newCDPSession(p), slow = (rate) => cdp.send('Emulation.setCPUThrottlingRate', { rate });
  return { c, p, slow, go: async () => { await p.goto('http://localhost/'); await p.waitForFunction(() => window.__done === true, null, { timeout: 120000 }); } };
};
const Q = [10, 25, 50];
// 最初の1回：1条件ごとに、まっさらな作業場・ページを開き直す
const coldSum = (list) => ({ first: stat(list.map((r) => r.t[0])), second: stat(list.map((r) => r.t[1])), third: stat(list.map((r) => r.t[2])), tenth: stat(list.map((r) => r.t[r.t.length - 1])), ...(list[0].warmMs ? { warmMs: stat(list.map((r) => r.warmMs)) } : {}) });
const nodeCold = (d) => new Promise((ok, ng) => { const w = new Worker(new URL('./cold_node.mjs', import.meta.url), { workerData: d }); w.once('message', (m) => { ok(m); w.terminate(); }); w.once('error', ng); });
const webCold = async (d, rate = 1) => { const o = await open(gen); await o.go(); if (rate > 1) await o.slow(rate); const r = await o.p.evaluate((d) => window.__q1.cold(d.n, d), d); await o.c.close(); return r; };
const many = async (k, fn) => { const r = []; for (let i = 0; i < k; i++) r.push(await fn()); return coldSum(r); };

if (only !== 'scene') {
  await sec('nodeWarm', () => warmGen({ rocks: 32, reps: quick ? 1 : 3 }));
  await sec('nodeCold', async () => { const out = []; for (const level of [3, 4]) for (const n of level === 4 ? COUNTS : Q) out.push({ n, level, cavity: CAVITY, ...(await many(quick ? 2 : 7, () => nodeCold({ n, level }))) }); return out; });
  await sec('webWarm', async () => { const o = await open(gen); await o.go(); const step = await o.p.evaluate(() => window.__q1.step()), iso = await o.p.evaluate(() => crossOriginIsolated); const rows = await o.p.evaluate((d) => window.__q1.warm(d), { rocks: 32, reps: quick ? 1 : 3 }); await o.c.close(); return { clockStep: round(step, 4), isolated: iso, rows }; });
  await sec('webCold', async () => { const out = []; for (const n of COUNTS) out.push({ n, level: 4, cavity: CAVITY, ...(await many(quick ? 2 : 7, () => webCold({ n }))) }); return out; });
  await sec('webColdWarmed', async () => { const out = []; for (const [warm, warmN] of [[4, 25], [12, 25]]) for (const n of Q) out.push({ n, warm, warmN, ...(await many(quick ? 2 : 5, () => webCold({ n, warm, warmN }))) }); return out; });
  await sec('throttle', async () => {
    const out = [];
    for (const rate of [1, 2, 4, 6]) {
      const o = await open(gen); await o.go(); await o.p.evaluate((d) => window.__q1.warm(d), { levels: [4], cavities: [CAVITY], counts: [25], rocks: 12, reps: 1 }); await o.slow(rate);
      const rows = await o.p.evaluate((d) => window.__q1.warm(d), { levels: [4], cavities: [CAVITY], rocks: 30, reps: 1 }); await o.c.close();
      const cold = []; for (const n of Q) cold.push({ n, ...(await many(quick ? 1 : 3, () => webCold({ n }, rate))) });
      const warmed = []; for (const n of Q) warmed.push({ n, ...(await many(quick ? 1 : 2, () => webCold({ n, warm: 12, warmN: 25 }, rate))) });
      out.push({ rate, rows: rows.map((r) => ({ n: r.n, ms: r.ms, best: r.best })), cold, warmed });
    }
    return out;
  });
}
if (only !== 'gen') {
  const o = await open(scene); await o.go(); say('描画の用意ができた');
  await sec('burst', () => o.p.evaluate((d) => window.__s.burst(...d), [COUNTS, quick ? 3 : 12]));
  await sec('worker', () => o.p.evaluate((d) => window.__s.viaWorker(window.__workerSrc, ...d), [COUNTS, quick ? 3 : 8]));
  await sec('framesOne', () => o.p.evaluate((d) => window.__s.frames(...d), [[[1, 10], [1, 25], [1, 50], [1, 100], [1, 200]], { steps: quick ? 30 : 90, every: quick ? 6 : 4 }]));
  await sec('framesMany', () => o.p.evaluate((d) => window.__s.frames(...d), [[[15, 10], [6, 25], [3, 50], [30, 10], [12, 25], [6, 50], [3, 100]], { steps: quick ? 30 : 90, every: quick ? 6 : 4 }]));
  await sec('tap', async () => {
    const out = [];
    for (const n of COUNTS) { const r = []; for (let i = 0; i < (quick ? 2 : 6); i++) { await o.p.evaluate((d) => window.__s.armTap(...d), [i, n]); await o.p.touchscreen.tap(160, 120); r.push(await o.p.evaluate(() => window.__s.tap)); } const k = (f) => stat(r.map((x) => x[f])); out.push({ n, wait: k('wait'), work: k('work'), toFrame: k('toFrame'), draw: k('draw'), total: k('total'), totalWithFakeGpu: k('totalGpu') }); }
    return out;
  });
  await o.c.close();
  // 実際の大きさでの描画こみ。GPU は CPU の模擬なので「増え方」だけを読む
  const g = await open(scene, { viewport: { width: 1024, height: 768 } }); await g.go();
  await sec('fakeGpu', () => g.p.evaluate((d) => window.__s.frames(...d), [[[0, 0], [1, 10], [1, 25], [1, 50], [1, 100], [1, 200], [12, 25]], { steps: quick ? 12 : 24, every: 6, finish: true }]));
  await g.c.close();
}
await b.close(); res.loadAfter = load(); res.seconds = round((Date.now() - T0) / 1000, 1);
fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(res, null, 1)); free(); say(`→ ${file}`); process.exit(0);
