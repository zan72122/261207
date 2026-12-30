// 問い2の後半：1周の作曲・音色作り・最初の音までにかかる時間。Node と Chromium（そのまま／CDP で4倍遅く）で測る。
// 使い方：flock <cpu.lock> node measure/time.mjs を3回。1回（1分以内）ごとに DITTY_TMP（なければ OS の一時フォルダ）へ生の値をため、
//         そのつど、たまった回の中央値を results/time.json に書く（何回ぶんかは repeats）。--summary なら測らずにまとめだけ書き直す。途中で3つのファイルが変わったら、ためた分は捨てて数え直す。--restart でも数え直す
import { readFileSync, writeFileSync, existsSync, rmSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path'; import { createServer } from 'http'; import { createHash } from 'crypto'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import vm from 'vm';
import { ROOT, save, med, q } from './lib.mjs';
const FILES = ['compose', 'tone', 'music'], LEVELS = [0, 1, 2, 3, 4], ANIMALS = [1, 5, 9], REPS = 3, SEED = 1, LINE = { composeMs: 5, firstSoundMs: 1000 };
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10, stat = a => ({ med: r2(med(a)), p95: r2(q(a, .95)), max: r2(Math.max(...a)), n: a.length });
const sha = () => Object.fromEntries(FILES.map(n => [n + '.js', createHash('sha256').update(readFileSync(ROOT + `game/js/${n}.js`)).digest('hex')])), load = () => +readFileSync('/proc/loadavg', 'utf8').split(' ')[0];

// ページでも Node でも同じ測り方をする。1回目 → 2〜10回目 → 160回で温めたあと100回（種と周を変えながら）
const MEASURE_FIRST = `(([level, animals, seed]) => {
  const now = () => performance.now(), here = globalThis.__here = new Set(Compose.PARTS.slice(0, animals)), c0 = globalThis.process ? process.cpuUsage() : null, t0 = now(), song = globalThis.__song = Compose.song(seed, level), t1 = now(); song.pass(0, { here }); const t2 = now(), c = c0 && process.cpuUsage(c0);
  return { song: t1 - t0, first: t2 - t1, cpu: c && (c.user + c.system) / 1000 };
})`;
const MEASURE_REST = `(([level, animals, seed]) => {
  const now = () => performance.now(), here = globalThis.__here, song = globalThis.__song, early = [], hot = [], S = [1, 2, 3, 4].map(k => Compose.song(seed + k, level));
  for (let n = 1; n < 10; n++) { const a = now(); song.pass(n, { here }); early.push(now() - a); }
  for (let i = 0; i < 160; i++) S[i % 4].pass(i >> 2, { here }); for (let i = 0; i < 100; i++) { const s = S[i % 4], n = 40 + (i >> 2), a = now(); s.pass(n, { here }); hot.push(now() - a); }
  return { early, hot };
})`;
const MEASURE_TONE = `(() => { const ids = [], c0 = globalThis.process ? process.cpuUsage() : null, a = performance.now(); let bytes = 0; for (const t of Tone.tasks) { const b = performance.now(), w = t.make(); ids.push([t.id, performance.now() - b, w.byteLength]); bytes += w.byteLength; } const total = performance.now() - a, c = c0 && process.cpuUsage(c0); return { ids, total, bytes, cpu: c && (c.user + c.system) / 1000 }; })()`;
// 決まった量の計算。ほかの仕事に邪魔されると長くなるので、混み具合の物差しになる
const SPIN = `(() => { const a = performance.now(); let x = 0; for (let i = 0; i < 2e7; i++) x = Math.imul(x ^ i, 16777619); return performance.now() - a + (x === 1 ? 1e-9 : 0); })()`;

// Node の子：毎回まっさらな状態から始める
if (process.argv[2] === '--child') {
  const j = JSON.parse(process.argv[3]); for (const n of j.tone ? ['compose', 'tone'] : ['compose']) vm.runInThisContext(readFileSync(ROOT + `game/js/${n}.js`, 'utf8'), { filename: n + '.js' });
  console.log(JSON.stringify(j.tone ? vm.runInThisContext(MEASURE_TONE) : { ...vm.runInThisContext(MEASURE_FIRST)(j.pass), ...vm.runInThisContext(MEASURE_REST)(j.pass) })); process.exit(0);
}
const child = j => JSON.parse(spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--child', JSON.stringify(j)], { encoding: 'utf8' }).stdout);

const STORE = join(process.env.DITTY_TMP || tmpdir(), 'ditty-time-raw.json'), sha0 = sha(), started = Date.now();
let store = existsSync(STORE) && !process.argv.includes('--restart') ? JSON.parse(readFileSync(STORE)) : null; if (!store || JSON.stringify(store.sha) !== JSON.stringify(sha0) || store.reps.length >= REPS && !process.argv.includes('--summary')) store = { sha: sha0, reps: [], raw: { node: {}, chrome1: {}, chrome4: {} }, notes: [] };
const { raw, notes } = store, rep = store.reps.length, { serve, chromium } = await import('./browser.mjs'), srv = await serve(), b = await chromium.launch(), version = b.version(), bcdp = await b.newBrowserCDPSession();
// 5マイクロ秒の細かさで測れるように、「外と切り離した」ページとして配り直す（ふつうは0.1ミリ秒きざみ）
const iso = await new Promise(ok => { const s = createServer(async (q, r) => { const x = await fetch(srv.url + q.url); r.writeHead(x.status, { 'content-type': x.headers.get('content-type') || 'text/plain', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp', 'cross-origin-resource-policy': 'same-origin' }); r.end(Buffer.from(await x.arrayBuffer())); }).listen(0, () => ok({ url: 'http://localhost:' + s.address().port, close: () => s.close() })); });
async function open(rate) {
  const c = await b.newContext({ viewport: { width: 1366, height: 1024 } }), p = await c.newPage(); p.on('pageerror', e => notes.push('page error: ' + e.message));
  const cdp = await c.newCDPSession(p); if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate }); return { c, p, cdp };
}
const renderers = async () => (await bcdp.send('SystemInfo.getProcessInfo')).processInfo.filter(x => x.type === 'renderer').map(x => x.id);
const privateKB = pid => { try { return +/Private_Dirty:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8'))[1]; } catch { return null; } };
// その計算だけに使った時間（ほかの仕事に順番をゆずって待った分は入らない）。画面側の仕事の時計で測る
const used = async (cdp, f) => { const get = async () => (await cdp.send('Performance.getMetrics')).metrics.find(x => x.name === 'TaskDuration').value * 1000; await cdp.send('Performance.enable', { timeDomain: 'threadTicks' }); const a = await get(), r = await f(); return { ...r, cpu: await get() - a }; };
const heap = async cdp => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return { js: h.usedSize, buffers: h.backingStorageSize }; };

// 本番と同じ流れ：毎コマ bakeSlice(ms) で波形を用意し、tapAt ミリ秒後（'ready'＝全部できてから）に画面をさわる。さわったら、ゲームの始まりと同じことをする
async function flow(rate, slice, tapAt) {
  const { c, p, cdp } = await open(rate); await p.addInitScript(() => { window.__starts = []; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (w, ...a) { if (w !== undefined) window.__starts.push([performance.now(), w - this.context.currentTime]); return f.call(this, w, ...a); }; });
  const olds = await renderers(); await p.goto(iso.url + '/bare'); const pid = (await renderers()).filter(x => !olds.includes(x))[0], before = await heap(cdp), mem0 = privateKB(pid);
  await p.evaluate(ms => {
    const R = window.__r = { t0: performance.now(), frames: [], slices: [], mari: 0, done: 0, tap: null, left0: Music.todo }; let last = 0;
    Music.onUnlock = () => { const a = performance.now(); Music.load(1, 2); Music.start(); Music.fx('v_mari', .8); R.beginJs = performance.now() - a; };
    document.getElementById('b').addEventListener('pointerdown', e => { const a = performance.now(); Music.unlock(); R.tap = e.timeStamp; R.wait = a - e.timeStamp; R.unlockJs = performance.now() - a; R.todoAtTap = Music.todo; });
    const frame = t => { if (last && (!R.done || R.tap !== null && t < R.tap + 1500)) R.frames.push([t - last, t]); last = t; requestAnimationFrame(frame); Music.tick(); if (Music.todo) { const a = performance.now(); Music.bakeSlice(ms); R.slices.push(performance.now() - a); if (!Music.todo) R.done = performance.now(); } }; requestAnimationFrame(frame);
  }, slice);
  if (tapAt === 'ready') { await p.waitForFunction(() => window.__r.done, null, { polling: 30 }); await p.waitForTimeout(100); } else if (tapAt) await p.waitForTimeout(tapAt);
  await p.locator('#b').click({ force: true }); await p.waitForFunction(() => window.__starts.length && window.__r.done, null, { polling: 30 }); await p.waitForTimeout(150);
  const r = await p.evaluate(() => ({ ...window.__r, starts: window.__starts.slice(0, 60), base: Music.ctx.baseLatency, iso: crossOriginIsolated, tapped: window.__r.tap })), after = await heap(cdp), mem1 = privateKB(pid); await c.close();
  const pre = r.frames.filter(f => tapAt === 'ready' ? f[1] < r.done + 17 : f[1] <= r.done + 17).map(f => f[0]), around = r.frames.filter(f => f[1] > r.tap && f[1] < r.tap + 1500).map(f => f[0]);
  return { bakeAll: r.done - r.t0, slices: r.slices.length, longestSlice: Math.max(...r.slices), longestFrame: Math.max(...pre), tapToScheduled: r.starts[0][0] - r.tap, tapToAudible: Math.min(...r.starts.map(([t, d]) => t + Math.max(0, d) * 1000)) - r.tap, inputWait: r.wait, unlockJs: r.unlockJs, beginJs: r.beginJs, longestFrameAfterTap: Math.max(...around), todoAtTap: r.todoAtTap, memJs: after.js - before.js, memBuffers: after.buffers - before.buffers, memProcessKB: mem0 && mem1 ? mem1 - mem0 : null, isolated: r.iso };
}

const m = { at: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }), loadavg1: load() }, measure = !process.argv.includes('--summary');
if (measure) {
  m.spinNodeMs = r1(vm.runInThisContext(SPIN));
  const N = raw.node; for (const l of LEVELS) for (const a of ANIMALS) (N[`${l}/${a}`] ||= []).push(child({ pass: [l, a, SEED + rep] })); (N.tone ||= []).push(child({ tone: 1 }));
  for (const rate of [1, 4]) {
    const C = raw['chrome' + rate]; for (const l of LEVELS) for (const a of ANIMALS) { const { c, p, cdp } = await open(rate), arg = JSON.stringify([l, a, SEED + rep]); await p.goto(iso.url + '/bare'); const x = await used(cdp, () => p.evaluate(`${MEASURE_FIRST}(${arg})`)); (C[`${l}/${a}`] ||= []).push({ ...x, ...await p.evaluate(`${MEASURE_REST}(${arg})`) }); await c.close(); }
    { const { c, p, cdp } = await open(rate); await p.goto(iso.url + '/bare'); (C.tone ||= []).push(await used(cdp, () => p.evaluate(MEASURE_TONE))); m[`spinChrome${rate}xMs`] = r1(await p.evaluate(SPIN)); m.preciseTimer = await p.evaluate(() => crossOriginIsolated); await c.close(); }
    for (const [k, s, t] of [['slice4_ready', 4, 'ready'], ['slice9_at0', 9, 0]]) (C[k] ||= []).push(await flow(rate, s, t));
  }
  m.loadavgEnd = load(); m.seconds = r1((Date.now() - started) / 1000);
}
await b.close(); srv.close(); iso.close();
if (JSON.stringify(sha()) !== JSON.stringify(sha0)) { console.log('測っている間に compose / tone / music が書き換わったので、この回は捨てる'); process.exit(1); }
if (measure) { store.reps.push(m); writeFileSync(STORE, JSON.stringify(store)); } console.log(`${store.reps.length}/${REPS} 回目`, JSON.stringify(m)); if (!store.reps.length) process.exit(1);

// ---- まとめ ----
const compose = R => { const rows = []; for (const l of LEVELS) for (const a of ANIMALS) { const x = R[`${l}/${a}`]; rows.push({ level: l, animals: a, firstMs: r2(med(x.map(y => y.first))), firstCpuMs: r2(med(x.map(y => y.cpu))), firstMaxMs: r2(Math.max(...x.map(y => y.first))), songMs: r2(med(x.map(y => y.song))), laps2to10: stat(x.flatMap(y => y.early)), warm: stat(x.flatMap(y => y.hot)) }); } return rows; };
const over = R => { const all = k => LEVELS.flatMap(l => ANIMALS.flatMap(a => R[`${l}/${a}`].flatMap(k))), first = all(x => [x.first]), hot = all(x => x.hot), early = all(x => x.early); return { first: stat(first), firstCpu: stat(all(x => [x.cpu])), laps2to10: stat(early), warm: stat(hot), over5msInWarmPercent: r2(hot.filter(x => x > LINE.composeMs).length / hot.length * 100) }; };
const kind = id => id.replace(/\d+$/, ''), mid = (T, f) => med(T.map(f)), pick = (t, f) => t.ids.filter(f).reduce((a, x) => a + x[1], 0);
const tone = T => { const ids = T[0].ids.map(x => x[0]), lastMari = ids.map(kind).lastIndexOf('mari'), kinds = [...new Set(ids.map(kind))]; return { totalMs: r1(mid(T, t => t.total)), totalCpuMs: r1(mid(T, t => t.cpu)), worstRunMs: r1(Math.max(...T.map(t => t.total))), upToMariMs: r1(mid(T, t => t.ids.slice(0, lastMari + 1).reduce((a, x) => a + x[1], 0))), upToMariCount: lastMari + 1, mariOnlyMs: r1(mid(T, t => pick(t, x => kind(x[0]) === 'mari'))), count: ids.length, longest: T[0].ids.map((x, i) => [x[0], r1(mid(T, t => t.ids[i][1]))]).sort((x, y) => y[1] - x[1]).slice(0, 5), byKindMs: Object.fromEntries(kinds.map(k => [k, r1(mid(T, t => pick(t, x => kind(x[0]) === k)))])) }; };
const flows = F => { const o = {}; for (const k of ['bakeAll', 'slices', 'longestSlice', 'longestFrame', 'longestFrameAfterTap', 'tapToScheduled', 'tapToAudible', 'inputWait', 'unlockJs', 'beginJs', 'todoAtTap']) { const v = F.map(x => x[k]); o[k] = { med: r1(med(v)), max: r1(Math.max(...v)) }; } return o; };
const MB = x => r2(x / 1048576), F1 = raw.chrome1, F4 = raw.chrome4, bytes = F1.tone[0].bytes, side = R => ({ compose: { overall: over(R), rows: compose(R) }, tone: tone(R.tone) }), chrome = R => ({ ...side(R), flow: { note: '単位はミリ秒。bakeAll＝全部の波形ができるまで、tapToScheduled＝指がふれてから最初の音が予約されるまで、tapToAudible＝さらにその音の時刻まで（出力機器の遅れは含まない）', bakeSlice4_tapAfterReady: flows(R.slice4_ready), bakeSlice9_tapAtOnce: flows(R.slice9_at0) } });
const out = {
  question: '問い2（後半）：生成にかかる時間', measuredAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }) + ' JST', sha256: sha0, repeats: store.reps.length, filesUnchangedDuringRun: true,  machine: { cores: 4, reps: store.reps, node: process.version, chromium: version, note: 'spin＝決まった計算にかかった時間。回ごとに大きく違えば、ほかの仕事に邪魔されている。名前に Cpu が付く値は、その計算だけに使った時間（順番待ちを除く。song と1回目の pass の合計）。付かない値は、待ちも含めて実際にかかった時間' },
  line: null, node: side(raw.node), chromium: chrome(F1), chromium4x: chrome(F4),
  memory: { wavesMB: MB(bytes), count: F1.tone[0].ids.length, longestWave: F1.tone[0].ids.slice().sort((x, y) => y[2] - x[2])[0].filter((_, i) => i !== 1), processGrowthMB: r1(med(F1.slice4_ready.map(x => x.memProcessKB ?? 0)) / 1024), jsBuffersGrowthMB: MB(med(F1.slice4_ready.map(x => x.memBuffers))), jsHeapGrowthMB: MB(med(F1.slice4_ready.map(x => x.memJs))), note: 'waves＝波形そのもの（32000Hz・32ビット・モノラル）。processGrowth＝空のページから、全部の波形を用意して音を鳴らし始めるまでに、Chromium の画面側の仕事が抱えたメモリの増え方（波形の写し・残響・音の仕組みを含む）' },
  notes
};
const worst = r => { const o = r.compose.overall; return { firstMs: o.first, firstCpuMs: o.firstCpu, laps2to10Ms: o.laps2to10, warmMs: o.warm, over5msInWarmPercent: o.over5msInWarmPercent }; }, F = x => x.flow, sound = x => ({ tapAfterReady: F(x).bakeSlice4_tapAfterReady.tapToScheduled, tapAtOnce: F(x).bakeSlice9_tapAtOnce.tapToScheduled });
out.line = { ...LINE, compose: { node: worst(out.node), chromium: worst(out.chromium), chromium4x: worst(out.chromium4x) }, firstSound: { chromium: sound(out.chromium), chromium4x: sound(out.chromium4x) } };
const okC = x => x.compose.overall.first.max <= 5 && x.compose.overall.warm.max <= 5, okS = x => Math.max(sound(x).tapAfterReady.max, sound(x).tapAtOnce.max) <= 1000;
out.line.pass = { composeChromiumEvenWorst: okC(out.chromium), composeChromium4xMedian: out.chromium4x.compose.overall.first.med <= 5 && out.chromium4x.compose.overall.warm.med <= 5, composeChromium4xEvenWorst: okC(out.chromium4x), firstSoundChromium: okS(out.chromium), firstSoundChromium4x: okS(out.chromium4x) };
out.limits = ['iPad の実機ではない。4倍遅くする設定は、画面側の計算を間引いて止める仕組みで、細かい計算では止まった分がまるごと1回に乗るため、最悪の値は大きめに出る。音の計算（別の流れ）と描画の速さは変わらない', '描画のない空のページで測った。ゲームでは同じコマに絵の計算が加わる', '音の出る機器がない環境なので、耳に届くまでの遅れ（iPad の内蔵スピーカーやBluetooth）は含まない', '4コアを15の仕事で分け合う中で測った。混み具合は machine に残した'];
save('time.json', out); console.log(JSON.stringify({ line: out.line, tone: [out.node, out.chromium, out.chromium4x].map(x => { const { byKindMs, ...t } = x.tone; return t; }), flow1: out.chromium.flow, flow4: out.chromium4x.flow, memory: out.memory, machine: out.machine, notes }, (k, v) => k === 'note' ? undefined : v));
