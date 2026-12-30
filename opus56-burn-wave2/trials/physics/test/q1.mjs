// 問い1: 眠らせる処理の有無と1コマの時間。 計測の中身（場面・方式・集計）は src/bench_sleep.js にあり、ここは順番待ち・起動・保存・まとめだけ。
//   node test/q1.mjs                  全部（下の PARTS を1本ずつ。各1分以内）→ results/q1.md まで作る
//   node test/q1.mjs <場所> <中身>    1本だけ。例: node test/q1.mjs browser A ／ node test/q1.mjs node mix ／ node test/q1.mjs slow B
//   node test/q1.mjs report           測り直さず results/q1-*.json から results/q1.json と results/q1.md を作り直す
// 場所: node=物理だけ（Node）／browser=1コマ全部（GPUなし Chromium）／slow=同、CPUを4倍遅く／real=60コマ/秒の間隔で回す確認／paint=画素塗り（参考）
// 時間計測は他の重い処理が止まっている間だけ走らせる（QUIET=1 tools/slot.sh で自分を包み直す）
import { spawnSync } from 'child_process'; import { readFileSync, writeFileSync, existsSync } from 'fs'; import { createServer } from 'http'; import { createRequire } from 'module';
import { measure, get, stats, MODES, COUNTS, SCENES, MIXES } from '../src/bench_sleep.js';
const root = new URL('..', import.meta.url).pathname, self = new URL(import.meta.url).pathname, out = p => `${root}results/q1-${p}.json`;
const PARTS = ['node ABCD', 'node mix', 'browser A', 'browser B', 'browser C', 'browser D', 'browser mix', 'slow A', 'slow B', 'slow C', 'slow D', 'slow mix', 'real B', 'paint 600'];
const SEEDS = [1, 2, 3];                                 // 山の種。1つの種ごとに方式の順番を入れ替えて3回測る（合計9回）
const [where, what] = process.argv.slice(2);

const load = () => readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).map(Number);
const cpu = () => { const v = readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return { idle: v[3] + v[4], steal: v[7] || 0, all: v.slice(0, 8).reduce((a, b) => a + b, 0) }; };
const planOf = w => w === 'mix' ? { scenes: 'ABC', counts: [600], mixes: ['ball', 'star'] } : { scenes: w, counts: COUNTS, mixes: ['std'] };

if (!where) {
  const t = Date.now(), bad = [];
  for (const p of PARTS) { const r = spawnSync(process.execPath, [self, ...p.split(' ')], { stdio: 'inherit' }); if (r.status) bad.push(p); }
  report(); console.log(`全部で ${((Date.now() - t) / 1000).toFixed(0)}秒`); if (bad.length) { console.error('失敗: ' + bad.join(' / ')); process.exit(1); }
} else if (where === 'report') report();
else if (!process.env.QUIET) process.exit(spawnSync(root + 'tools/slot.sh', [process.execPath, self, where, what], { stdio: 'inherit', env: { ...process.env, QUIET: '1' } }).status ?? 1);
else await one(where, what);

async function one(where, what) {
  const t0 = Date.now(), l0 = load(), c0 = cpu(), runs = []; let extra = {};
  if (where === 'node') for (const seed of SEEDS) runs.push(await measure({ ...planOf(what), rounds: 3, seed }));
  else {
    const b = await browser(where === 'real'), p = b.page; extra = { clock: await p.evaluate(() => __bench.clock()), isolated: await p.evaluate(() => __bench.isolated()), chromium: b.version };
    if (where === 'paint') extra.paint = await p.evaluate(n => __bench.paint(n), +what);
    else for (const seed of where === 'real' ? [1] : SEEDS) runs.push(await p.evaluate(([q, o]) => __bench.run(q, o), [{ ...planOf(what), rounds: 3, seed, ...(where === 'real' ? { counts: [600] } : {}), limit: where === 'slow' ? 1.6 : 1.25 }, { paced: where === 'real', throttle: where === 'slow' ? 4 : 1 }]));
    await b.close(); if (b.errors.length) { console.error('ページの誤り:\n' + b.errors.join('\n')); process.exit(1); }
  }
  const c1 = cpu(), info = { part: `${where} ${what}`, at: new Date(t0 + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' JST', sec: (Date.now() - t0) / 1000, loadBefore: l0, loadAfter: load(), busyCores: (1 - (c1.idle - c0.idle) / (c1.all - c0.all)) * 4, steal: (c1.steal - c0.steal) / (c1.all - c0.all), node: process.version, ...extra, dropped: runs.reduce((a, r) => a + r.dropped, 0) };
  const cells = merge(runs); writeFileSync(out(`${where}-${what}`), JSON.stringify({ info, cells }, (k, v) => typeof v === 'number' ? +v.toPrecision(5) : v, 1));
  console.log(`[${info.part}] ${info.sec.toFixed(0)}秒 負荷 ${l0[0]}→${info.loadAfter[0]} 捨てた回 ${info.dropped}` + (extra.paint ? ` 塗り ${extra.paint.med.toFixed(0)}ms` : ''));
  for (const c of cells.filter(c => c.mode === 'off')) console.log(`  ${c.scene} ${c.mix} ${c.n}: ` + MODES.map(m => { const q = get(cells, c.scene, c.n, m.id, c.mix); return `${m.id} ${q.frame.mean.toFixed(3)}(物理${q.step.mean.toFixed(3)}, 起${q.awake.toFixed(0)})`; }).join('  '));
}
// 種ごとの集計を1つに。平均は平均の平均、中央値と95%点は種ごとの値の中央、最大は最大
function merge(runs) {
  const m = new Map(), mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1], av = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const r of runs) for (const c of r.cells) { const k = [c.mix, c.scene, c.n, c.mode].join(); (m.get(k) || m.set(k, []).get(k)).push(c); }
  const st = (L, k) => ({ mean: av(L.map(c => c[k].mean)), med: mid(L.map(c => c[k].med)), p95: mid(L.map(c => c[k].p95)), max: Math.max(...L.map(c => c[k].max)) });
  return [...m.values()].map(L => ({ mix: L[0].mix, scene: L[0].scene, n: L[0].n, mode: L[0].mode, frames: L.reduce((a, c) => a + c.frames, 0), step: st(L, 'step'), frame: st(L, 'frame'), write: av(L.map(c => c.write)), draw: av(L.map(c => c.draw)),
    rounds: L.flatMap(c => c.rounds), roundsFrame: L.flatMap(c => c.roundsFrame), busyMax: Math.max(...L.flatMap(c => c.busy)), sums: L.flatMap(c => c.sums), bodies: av(L.map(c => c.bodies)), awake: av(L.map(c => c.awake)), solved: av(L.map(c => c.solved)), contacts: av(L.map(c => c.contacts)), gap: L[0].gap }));
}
// 計測ページを1ファイルにまとめ（実機で開く物と同じ中身）、時計の刻みが細かくなる条件（COOP/COEP）で配る
async function browser(paced) {
  const { bundle, page: html } = await import('../build.mjs'), { GL_ARGS } = await import('../tools/page.mjs'), { chromium } = createRequire(import.meta.url)('playwright');
  const doc = html(bundle(root + 'src/bench_sleep.js').js, '眠らせる処理の計測'), s = createServer((q, r) => { r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }); r.end(q.url === '/' ? doc : ''); });
  await new Promise(k => s.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ args: [...GL_ARGS, ...(paced ? [] : ['--disable-frame-rate-limit', '--disable-gpu-vsync'])] }), p = await b.newPage({ viewport: { width: 1366, height: 1024 } }), errors = [];
  p.on('pageerror', e => errors.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await p.context().newCDPSession(p); await p.exposeFunction('__throttle', rate => cdp.send('Emulation.setCPUThrottlingRate', { rate })); // 山を作る間は遅くしない（1本1分以内に収めるため）
  p.setDefaultTimeout(110e3); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction(() => window.__bench);
  return { page: p, errors, version: b.version(), close: async () => { await b.close(); s.close(); } };
}
function report() {}
