/* 時間：tools/slot.sh --alone node measure/cost.mjs（約3分。ほかの作業が静かな時に）。道具の試し：tools/slot.sh node measure/cost.mjs --quick（約40秒、結果は書かない）
 * 起動の準備・1回鳴らす手間・触った時の手間・いちばん重い場面・先に波形へ焼く方式との比べ。主な処理の速さを4分の1に落とした時も測る。
 * 合格の線（この検証機で、落とさない時）：起動時の音の準備 100ms 以内／1回鳴らす手間は95%が 4ms 以内
 * 注意：CDP の速さ落としは JavaScript の側だけに効く。音を計算する裏の処理には効かないので、そちらは掛け算で見積もる */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { open, ROOT } from '../tools/lib.mjs';
const QUICK = process.argv.includes('--quick'), SND = ['material', 'core', 'touch', 'band', 'cues', 'start'], round = (o, n = 2) => typeof o === 'number' ? +o.toFixed(n) : Array.isArray(o) ? o.map(x => round(x, n)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, round(v, n)])) : o;
const o = await open('preview.html'), load0 = os.loadavg()[0];
// 時計の刻みを 0.1ms から 0.005ms に細かくするため、よそから切り離したページとして配る
await o.ctx.route('**/cost.html', r => r.fulfill({ contentType: 'text/html', headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' }, body: `<!doctype html><meta charset=utf-8>${SND.map(f => `<script src="js/snd/${f}.js"></script>`).join('')}` }));
const TOOLS = q => { window.MATS = Object.keys(MATERIAL); window.sum = a => { a = a.slice().sort((x, y) => x - y); return { '中央値': a[a.length >> 1], '95%': a[Math.floor(a.length * .95)], '最悪': a[a.length - 1], '回数': a.length }; }; window.T = f => { const a = performance.now(); f(); return performance.now() - a; }; window.QUICK = q; window.zz = ms => new Promise(k => setTimeout(k, ms)); };
async function page(slow) { const p = await o.ctx.newPage(); p.on('pageerror', e => o.errors.push(String(e.stack || e))); await p.goto(o.url + 'cost.html'); await p.evaluate(TOOLS, QUICK); const c = await o.ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }); return p; }

/* 起動：毎回まっさらのページで。最初の1音は、プログラムがまだ温まっていないので別に見る */
async function boot(slow) {
  const all = []; for (let i = 0; i < (QUICK ? 3 : 12); i++) { const p = await page(slow); all.push(await p.evaluate(async i => { let c; const ctx = T(() => { c = new AudioContext({ latencyHint: 'interactive' }); }), build = T(() => Snd.build(c, null, { seed: 3 })), band = T(() => Band.compose(3)), first = T(() => Touch.tap(MATS[i % MATS.length], { pan: 0 })); return { ctx, build, band, first, sum: ctx + build + band + first }; }, i)); await p.close(); }
  const S = a => { a = a.sort((x, y) => x - y); return { '中央値': a[a.length >> 1], '最悪': a.at(-1) }; }, g = k => S(all.map(x => x[k]));
  return { 'AudioContext を作る': g('ctx'), '音の土台の準備 Snd.build': g('build'), '作曲 Band.compose': g('band'), '最初の1音（温まる前）': g('first'), '全部': g('sum') };
}
/* 1回鳴らす手間。実時間で鳴らしながら、素材を回して測る */
const strike = p => p.evaluate(async () => {
  const c = new AudioContext(); Snd.build(c); await c.resume(); const r = {}, src = {}, all = []; for (const m of MATS) { r[m] = []; src[m] = 0; }
  for (let i = 0; i < (QUICK ? 15 : 100); i++) for (const m of MATS) { const [lo, len] = MATERIAL[m].walk, d = lo + i % len, f = Snd.freq(d); let h; const t = T(() => { h = Snd.strike({ mat: m, t: c.currentTime + .004, f, deg: d, pan: .1, soft: i % 2 * .2 }); }); if (i > 1) { r[m].push(t); all.push(t); } src[m] = Math.max(src[m], h.n); if (Snd.live.length > 24) Snd.prune(c.currentTime); await zz(4); }
  // 比べる相手：先に焼いた波形を再生するだけ
  const buf = c.createBuffer(1, 24000, 48000), play = []; for (let i = 0; i < 300; i++) { play.push(T(() => { const s = c.createBufferSource(), g = c.createGain(), q = c.createStereoPanner(); s.buffer = buf; g.gain.value = .001; q.pan.value = .1; s.connect(g).connect(q).connect(Snd.tapOut); s.start(c.currentTime + .004); })); await zz(4); }
  await c.close(); return { '全部まとめて': sum(all), '素材ごと': Object.fromEntries(MATS.map(m => [m, { ...sum(r[m]), '音源の数': src[m] }])), '比べる相手：焼いた波形を再生するだけ': sum(play) };
});
/* 触った時の手間。空いている時と、合奏の中で3本指が毎秒8回ずつ（合わせて24回）たたく時 */
const tap = p => p.evaluate(async () => {
  const c = new AudioContext(); Snd.build(c); await c.resume(); const idle = [], busy = [], upd = [], cue = []; let peak = 0;
  for (let i = 0; i < (QUICK ? 24 : 160); i++) { for (const h of Snd.live) if (!h.gone) Snd.fade(h, c.currentTime, .003); Snd.prune(c.currentTime + 1); Touch.reset(); await zz(45); idle.push(T(() => Touch.tap(MATS[i % 8]))); }
  Band.start(c.currentTime, 5); for (const m of MATS) Band.join(m); const r = Snd.stream(7, 'x'), t0 = performance.now(), D = QUICK ? 3000 : 14000; let next = 0, n = 0;
  while (performance.now() - t0 < D) { upd.push(T(() => { Band.update(c.currentTime); Band.take(c.currentTime); })); const e = performance.now() - t0; if (e > next) { next += 1000 / 24; const m = MATS[Math.floor(r() * 8)]; const t = T(() => { Touch.tap(m, { pan: 0 }); }); busy.push(t); if (n++ % 3 === 0) cue.push(T(() => { Touch.echo && Touch.echo(MATS[n % 8], 2); Cue.bead(n, 0); })); peak = Math.max(peak, Snd.sources(c.currentTime)); } await zz(12); }
  const tot = [...busy, ...upd, ...cue].reduce((a, b) => a + b, 0); Band.stop(); await c.close();
  return { '空いている時': sum(idle), '混んでいる時（合奏＋毎秒24回）': sum(busy), '合奏の1コマぶん': sum(upd), 'はねた音とびんの音': sum(cue), 'JavaScript の割合(%)': tot / D * 100, '音源の最大': peak };
});
/* 裏の計算：20秒の場面を、実時間の何倍で書き出せるか。本番と同じように、50ミリ秒ごとに止めて予約する。ばらつくので3回の中央値 */
const render = p => p.evaluate(async () => {
  const SEC = QUICK ? 4 : 20, SR = 48000, out = {}, home = m => MATERIAL[m].walk[2], raw = (m, t) => Snd.strike({ mat: m, t, f: Snd.freq(home(m)), deg: home(m), prio: 3 });
  const once = async ({ band, hit, echo }) => { const c = new OfflineAudioContext(2, SR * SEC, SR); Snd.build(c, null, { seed: 3 }); Touch.reset(); const r = Snd.stream(7, 'x'); let js = 0, peak = 0, n = 0; if (band) { Band.start(0, 5); for (const m of MATS) Band.join(m); }
    for (let q = 0; q < SEC * 20; q++) c.suspend(q / 20).then(() => { js += T(() => { const t = q / 20; if (band) Band.update(t); for (let i = Math.floor((q + 1) * 1.2) - Math.floor(q * 1.2); hit && i > 0; i--) { hit(MATS[Math.floor(r() * 8)], t); if (n++ % 3 === 0) { echo(MATS[n % 8], t); Cue.bead(n, 0); } } peak = Math.max(peak, Snd.live.reduce((a, h) => a + (h.end > t ? h.n : 0), 0)); }); c.resume(); });
    const a = performance.now(); await c.startRendering(); const ms = performance.now() - a - js; Band.stop(); return { ms, peak }; };
  for (const [name, plan] of [['何も鳴らさない（残響だけ）', {}], ['合奏だけ（8人）', { band: 1 }], ['合奏＋3本指の連打（毎秒24回）', { band: 1, hit: m => Touch.tap(m), echo: m => Touch.echo(m, 2) }], ['同じ場面で、連打を抑えずに全部鳴らした時', { band: 1, hit: raw, echo: raw }]]) { const a = []; for (let i = 0; i < 3; i++) a.push(await once(plan)); a.sort((x, y) => x.ms - y.ms); const ms = a[1].ms; out[name] = { '実時間の何倍': SEC * 1000 / ms, '1コアに占める割合(%)': ms / SEC / 10, '3回の幅(%)': [a[0].ms / SEC / 10, a[2].ms / SEC / 10], '音源の最大': a[1].peak }; }
  return out;
});
/* 先に波形へ焼く方式（plinkfx と先行試行の考え方）にしたら。同じ音を1本の長い書き出しに並べ、まとめて焼く（いちばん速い焼き方） */
const bake = p => p.evaluate(async () => {
  const SR = 48000, r = {}; for (const [name, takes, all] of [['素材×音階の段×録り直し3つ', 3, true], ['素材ごとに1つずつ', 1, false]]) {
    const list = []; { const c = new OfflineAudioContext(1, 1, SR); Snd.build(c); let at = 0; for (const m of MATS) { const [lo, len, home] = MATERIAL[m].walk; for (let d = lo; d < lo + len; d++) if (all || d === home) for (let k = 0; k < takes; k++) { const seed = k * 97 + d + 1, end = Snd.strike({ mat: m, t: 0, f: Snd.freq(d), deg: d, seed }).end; list.push({ m, d, seed, at }); at += Math.ceil(end * 128) / 128; } } list.sec = at; }
    const t0 = performance.now(), c = new OfflineAudioContext(1, Math.ceil(list.sec * SR), SR); Snd.build(c, null, { wet: 0 }); const g = c.createGain(); g.connect(c.destination);
    for (const x of list) c.suspend(x.at).then(() => { Snd.strike({ mat: x.m, t: x.at, f: Snd.freq(x.d), deg: x.d, seed: x.seed, out: g }); Snd.prune(x.at); c.resume(); }); await c.startRendering();
    r[name] = { '波形の数': list.length, '波形の長さ(秒)': list.sec, '焼く時間(秒)': (performance.now() - t0) / 1000, 'メモリ(MB)': list.sec * SR * 4 / 1048576 }; }
  r['今回の方式で持つ波形（雑音と残響）'] = { 'メモリ(MB)': (Math.floor(SR * 1.5) + 2 * Math.floor(SR * .85)) * 4 / 1048576 }; return r;
});
const run = async slow => { const r = { '起動の準備(ms)': await boot(slow) }; for (const [k, f] of [['1回鳴らす手間 Snd.strike(ms)', strike], ['触った時の手間 Touch.tap(ms)', tap]]) { const p = await page(slow); r[k] = await f(p); await p.close(); } return r; };
const x1 = await run(1); let p = await page(1); const heavy = await render(p); await p.close(); p = await page(1); const baked = await bake(p); await p.close(); const x4 = await run(4);
const b = x1['起動の準備(ms)'], s = x1['1回鳴らす手間 Snd.strike(ms)']['全部まとめて'], out = round({ '測った時刻': new Date().toISOString(), '測り方': process.env.ALONE === '0' ? '' : `ほかの作業と時間を分けたか：${process.argv.includes('--shared') ? '分けていない（参考の値）' : 'tools/slot.sh --alone で流す決まり'}`, '機械': `${os.cpus()[0].model} ${os.cpus().length}コア（ほかの作業と共有）。始めの混みぐあい ${load0.toFixed(1)}／終わり ${os.loadavg()[0].toFixed(1)}`,
  '合否': { '起動時の準備 100ms 以内（最悪の回で見る）': [b['全部']['最悪'], b['全部']['最悪'] <= 100 ? '合格' : '不合格'], '1回鳴らす手間の95%が 4ms 以内': [s['95%'], s['95%'] <= 4 ? '合格' : '不合格'], '触った時の手間の95%（混んでいる時）': [x1['触った時の手間 Touch.tap(ms)']['混んでいる時（合奏＋毎秒24回）']['95%'], x1['触った時の手間 Touch.tap(ms)']['混んでいる時（合奏＋毎秒24回）']['95%'] <= 4 ? '合格' : '不合格'] },
  'そのままの速さ': x1, '4分の1の速さ': x4, '裏の計算（20秒の場面）': heavy, '先に波形へ焼く方式にしたら': baked, 'エラー': o.errors });
if (!QUICK) fs.writeFileSync(path.join(ROOT, 'results/cost.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1)); await o.close();
