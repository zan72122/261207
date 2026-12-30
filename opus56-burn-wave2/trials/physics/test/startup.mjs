// 担当18：起動の速さと記憶量の実測。実際の1ファイル版を開き、絵づくり・転送・固まり・記憶量を部品別に数える。
//   tools/slot.sh node test/startup.mjs [--html 測る html] [--runs 3] [--mem] [--label 名前] [--out results/startup.json]
//   最終測定は QUIET=1 tools/slot.sh node test/startup.mjs …
// 部品は「テクスチャへ転送した瞬間の呼び出し元」で見分ける（部品側のコードには何も足さない）。絵づくり時間 = 前の転送の終わりから、この転送の始まりまで。
// 2D canvas の描画命令は遅延実行されるので、転送の直前に1画素読んで描き切らせ、それも絵づくりに含める（転送時間と混ぜないため）。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'; import { resolve, dirname } from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
import { build } from '../build.mjs'; import { serve, GL_ARGS } from '../tools/page.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = dirname(dirname(fileURLToPath(import.meta.url)));
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1] === undefined || A[i + 1].startsWith('--') ? true : A[i + 1]; };
const runs = +opt('runs', 3), mem = !!opt('mem', false), label = opt('label', 'いまの版'), outFile = opt('out', ''), W = +opt('w', 1366), H = +opt('h', 1024), DPR = +opt('dpr', 2);
let html = opt('html', ''); if (!html) { mkdirSync(root + '/dev/startup', { recursive: true }); html = 'dev/startup/index.html'; build(root + '/src/main.js', root + '/' + html); }

function probe() {                                          // ページの中で最初に走る
  const now = () => performance.now(), S = window.__su = { tex: [], scenes: [], long: [], frames: [], read: { n: 0, px: 0, slow: 0, slowPx: 0 }, imageData: 0, compile: 0, programs: 0, script: 0, ready: 0, firstDraw: 0, cv: { made: 0, live: 0, peak: 0, noGC: 0, peakNoGC: 0, unshrunk: {} } };
  const px = new WeakMap(), wrf = new WeakSet(), C = S.cv; const fin = new FinalizationRegistry(id => { C.live -= sizes[id]; sizes[id] = 0; }), sizes = [];
  const HP = HTMLCanvasElement.prototype, gc = HP.getContext, W = Object.getOwnPropertyDescriptor(HP, 'width'), Hh = Object.getOwnPropertyDescriptor(HP, 'height');
  const put = c => { const id = px.get(c); if (id === undefined) return; const b = W.get.call(c) * Hh.get.call(c) * 4, d = b - sizes[id]; sizes[id] = b; C.live += d; C.noGC += d; C.peak = Math.max(C.peak, C.live); C.peakNoGC = Math.max(C.peakNoGC, C.noGC); };
  HP.getContext = function (k, o) { if (k === '2d' && !px.has(this)) { px.set(this, sizes.length); sizes.push(0); C.made++; fin.register(this, sizes.length - 1); put(this); if (o?.willReadFrequently) wrf.add(this); } if (k === 'webgl2') S.script ||= now(); return gc.call(this, k, o); };
  for (const [n, D] of [['width', W], ['height', Hh]]) Object.defineProperty(HP, n, { configurable: true, enumerable: true, get: D.get, set(v) { D.set.call(this, v); put(this); } });
  const CP = CanvasRenderingContext2D.prototype, gid = CP.getImageData, cid = CP.createImageData;
  CP.getImageData = function (...a) { const r = gid.apply(this, a), n = r.width * r.height; S.read.n++; S.read.px += n; if (!wrf.has(this.canvas)) { S.read.slow++; S.read.slowPx += n; } S.imageData += n * 4; return r; };
  CP.createImageData = function (...a) { const r = cid.apply(this, a); S.imageData += r.data.length; return r; };
  const G = WebGL2RenderingContext.prototype, ti = G.texImage2D, gm = G.generateMipmap; let last = 0, phase = 0, wasLayer = false, sc = -1;
  const who = st => {
    if (/buildScene/.test(st)) { const layer = /Array\.map/.test(st); if (layer && !wasLayer) sc++; wasLayer = layer; return `場面${window.__scene ?? sc} ${layer ? 'layers' : 'sprites'}`; }
    if (/new BodyPass/.test(st)) return 'bodies'; if (/new ParticlePass/.test(st)) return 'particlepass'; if (/new Tank/.test(st)) return 'tank'; if (/Friend/.test(st)) return 'friend'; if (/new (Cloud|Hint)/.test(st)) return 'cloud'; return 'その他';
  };
  G.texImage2D = function (...a) {
    const src = a.length === 6 ? a[5] : null; if (!src || !src.width) return ti.apply(this, a);
    const p = who(new Error().stack), w = src.width, h = src.height; let t0;
    if (src instanceof HTMLCanvasElement) { const g = gc.call(src, '2d'); if (g) gid.call(g, 0, 0, 1, 1); } t0 = now();
    ti.apply(this, a); const t1 = now(); S.tex.push({ p, w, h, bake: t0 - last, up: t1 - t0, mip: 0, at: t1 }); last = t1; C.unshrunk[p] = 0;
  };
  G.generateMipmap = function (t) { const t0 = now(); gm.call(this, t); const q = S.tex.at(-1), d = now() - t0; if (q) { q.mip = 1; q.up += d; last = now(); } };
  for (const n of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter']) { const f = G[n]; G[n] = function (...a) { const t = now(), r = f.apply(this, a); S.compile += now() - t; if (n === 'linkProgram') S.programs++; return r; }; }
  let game; Object.defineProperty(window, '__game', { configurable: true, get: () => game, set(v) { game = v; const V = v.view, b = V.buildScene; if (b) V.buildScene = function (k, ...r) { const t = now(); last = t; window.__scene = k; const q = b.call(this, k, ...r); window.__scene = undefined; S.scenes.push([k, t, now()]); return q; }; } });
  new PerformanceObserver(l => { for (const e of l.getEntries()) S.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  document.addEventListener('DOMContentLoaded', () => { last ||= now(); const L = document.getElementById('load'); if (L) new MutationObserver(() => { if (!S.ready && L.classList.contains('done')) { S.ready = now(); S.texAtReady = S.tex.length; } }).observe(L, { attributes: true, attributeFilter: ['class'] }); }, { once: true });
  last = now(); let prev = 0; const loop = t => { requestAnimationFrame(loop); if (S.ready) { if (!S.firstDraw) S.firstDraw = now(); if (S.frames.length < 1200) S.frames.push(+(t - (prev || t)).toFixed(1)); prev = t; } }; requestAnimationFrame(loop);
}
const med = a => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, r1 = v => Math.round(v * 10) / 10, MB = b => r1(b / 1048576);

const s = await serve(), all = [], url = s.url + (html.startsWith('/') ? '/abs' + html : '/' + html) + '?seed=5'; let errors = [];
for (let r = 0; r < runs; r++) {
  const b = await chromium.launch({ args: [...GL_ARGS, '--disable-accelerated-2d-canvas'] }), cx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: true }), p = await cx.newPage();
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text())); await p.addInitScript(probe);
  const bc = await b.newBrowserCDPSession(), cdp = await cx.newCDPSession(p); await p.goto(url); await p.waitForFunction(() => window.__su.ready > 0, null, { timeout: 55000 });
  await p.waitForTimeout(+opt('after', 700));
  const S = await p.evaluate(() => ({ ...window.__su, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0, heap: performance.memory?.usedJSHeapSize || 0 }));
  if (mem) {
    const rss = pid => { try { const t = readFileSync(`/proc/${pid}/status`, 'utf8'); return [+/VmHWM:\s+(\d+)/.exec(t)[1] / 1024, +/VmRSS:\s+(\d+)/.exec(t)[1] / 1024]; } catch { return [0, 0]; } };
    const P = (await bc.send('SystemInfo.getProcessInfo')).processInfo; S.proc = {}; for (const q of P) { const v = rss(q.id); if (!S.proc[q.type] || S.proc[q.type][0] < v[0]) S.proc[q.type] = v.map(r1); }
    S.heapBefore = await cdp.send('Runtime.getHeapUsage'); await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); S.heapAfter = await cdp.send('Runtime.getHeapUsage'); S.cvAfterGC = await p.evaluate(() => window.__su.cv.live);
  }
  all.push(S); await b.close();
}
s.close();
// ---- まとめ
const parts = [...new Set(all.flatMap(S => S.tex.map(t => t.p)))], row = {};
for (const p of parts) { const f = k => med(all.map(S => S.tex.filter(t => t.p === p).reduce((q, t) => q + t[k], 0))), T = all[0].tex.filter(t => t.p === p); row[p] = { 枚数: T.length, 絵づくりms: r1(f('bake')), 転送ms: r1(f('up')), テクスチャMB: MB(T.reduce((q, t) => q + t.w * t.h * 4 * (t.mip ? 4 / 3 : 1), 0)), 最大: T.map(t => [t.w, t.h]).sort((a, b) => b[0] * b[1] - a[0] * a[1])[0].join('×') }; }
const M = f => r1(med(all.map(f))), tot = S => S.tex.reduce((q, t) => q + t.w * t.h * 4 * (t.mip ? 4 / 3 : 1), 0), before = S => S.tex.slice(0, S.texAtReady);
const R = { label, 時刻: new Date().toISOString(), 画面: `${W}×${H}@${DPR}`, 静かな測定: !!process.env.QUIET, 回数: runs,
  起動ms: { 台本の読み込みまで: M(S => S.script), 待ち画面の最初の絵: M(S => S.fcp), 遊べるまで: M(S => S.ready), ゲームの最初の1コマ: M(S => S.firstDraw), 絵づくり計: M(S => before(S).reduce((q, t) => q + t.bake, 0)), 転送計: M(S => before(S).reduce((q, t) => q + t.up, 0)), シェーダ準備: M(S => S.compile), シェーダ数: all[0].programs, 起動中に一度に固まる最長: M(S => Math.max(0, ...S.long.filter(l => l[0] < S.ready).map(l => l[1]))), 遊び始めた後に固まる最長: M(S => Math.max(0, ...S.long.filter(l => l[0] >= S.ready).map(l => l[1]))) },
  遊べるまで各回: all.map(S => Math.round(S.ready)), 場面ごとの固まり: Object.fromEntries([0, 1, 2, 3].map(k => ['場面' + k, M(S => { const q = S.scenes.find(v => v[0] === k); return q ? q[2] - q[1] : 0; })])), 部品別: row,
  記憶: { テクスチャ合計MB: MB(tot(all[0])), 遊べる時点のテクスチャMB: MB(before(all[0]).reduce((q, t) => q + t.w * t.h * 4 * (t.mip ? 4 / 3 : 1), 0)), 描く板の枚数: all[0].cv.made, 描く板の同時最大MB_回収なしの最悪: MB(all[0].cv.peakNoGC), 描く板の同時最大MB_この環境の回収あり: MB(Math.max(...all.map(S => S.cv.peak))), 起動後に残る板MB_回収なし: MB(all[0].cv.noGC), 読み戻し回数: all[0].read.n, 読み戻し百万画素: r1(all[0].read.px / 1e6), 画素配列の延べMB: MB(all[0].imageData),
    ...(mem ? { JSヒープMB_回収前: MB(all[0].heapBefore.usedSize), JSヒープMB_回収後: MB(all[0].heapAfter.usedSize), 配列の外部領域MB_回収前: MB(all[0].heapBefore.backingStorageSize || 0), 配列の外部領域MB_回収後: MB(all[0].heapAfter.backingStorageSize || 0), 回収後に残る板MB: MB(all[0].cvAfterGC), プロセスMB_最大と今: all[0].proc } : {}) }, 誤り: errors.slice(0, 5) };
console.log(JSON.stringify({ ...R, 部品別: undefined }, null, 1)); console.table(row);
if (opt('list', false)) for (const t of all[0].tex) console.log(t.p, `${t.w}×${t.h}`, 'bake', r1(t.bake), 'up', r1(t.up), '@', Math.round(t.at));
if (outFile) { const f = resolve(root, outFile), J = existsSync(f) ? JSON.parse(readFileSync(f)) : { 注意: 'iPad 実機ではない。この箱（Xeon 2.1GHz、4コア共有、画面描画はソフト計算）の Chromium での値', 記録: [] }; J.記録 = J.記録.filter(q => q.label !== label).concat(R); writeFileSync(f, JSON.stringify(J, null, 1)); }
if (errors.length) process.exitCode = 1;
