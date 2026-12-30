// 音の検査：node tools/audio_check.mjs [--only tap,gem] [--quick]
// 全部の音を OfflineAudioContext で書き出し、最大振幅・長さ・周波数の重心・段差・同時発音・CPU 時間を測る。絵は .tmp/audio/
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { slot, bundle, page as html } from './shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, '.tmp/audio'); fs.mkdirSync(out, { recursive: true });
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1] || true; }, quick = process.argv.includes('--quick');
const free = await slot(1, 'audio'), b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1024, height: 768 } });
let bad = 0; const ng = (m) => { bad++; console.log('  ✗ ' + m); };
p.on('pageerror', (e) => ng('例外 ' + e.stack)); p.on('console', (m) => { if (m.type() === 'error') ng(m.text()); });
const js = html(await bundle(path.join(root, 'src/dev/audio.js'))); await p.route('http://dev.local/**', (r) => r.fulfill({ contentType: 'text/html', body: js }));
await p.goto('http://dev.local/'); await p.waitForFunction(() => window.__done);
const shoot = async (f) => { const d = await p.evaluate(() => document.querySelector('canvas').toDataURL()); fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64')); };
const f = (x, n = 2) => x.toFixed(n).padStart(7);

// ① 一つずつ
const LONG = { gateOpen: 7, stageClear: 6, finale: 11, burst: 4, gemSet: 5, chain: 5 };
const list = await p.evaluate(() => __A.createAudio().debug.names.concat());
const spec = []; for (const n of list) { spec.push([n, n, 0]); if (['tile', 'chain', 'gem', 'gemSet', 'burst'].includes(n)) spec.push([n + ' p3', n, 3], [n + ' p9', n, 9], [n + ' p14', n, 14]); }
const only = arg('only'), use = only ? spec.filter((s) => only.split(',').includes(s[1])) : spec;
const res = await p.evaluate(async ([use, LONG]) => { const o = []; window.__items = []; for (const [label, name, p] of use) { const r = await __A.render({ dur: LONG[name] || 3, ev: [[0.02, name, { v: 1, p }]] }); __items.push([label, r]); o.push({ label, ...__A.measure(r), clicks: __A.clicks(r, 0.1).length, voices: r.stats.maxVoices }); } __A.draw(document.querySelector('canvas'), __items, 6, 200, 170, 0); return o; }, [use, LONG]);
await shoot('sounds.png');
// 短い音は、出だし0.4秒を拡大した絵も
await p.evaluate(() => { const z = __items.filter(([n]) => ['tap', 'crack', 'clack', 'tink', 'roll', 'splash', 'step', 'birdChirp', 'birdPeck', 'flower', 'tile p3', 'burst'].includes(n)).map(([n, r]) => [n, { L: r.L.slice(0, 21600), R: r.R.slice(0, 21600) }]); __A.draw(document.querySelector('canvas'), z, 4, 300, 240); }); await shoot('zoom.png');
console.log('\n① 一つずつ（v=1）\n音             最大   強さdB  長さs   重心Hz  >5kHz%  >8kHz%  <200Hz%  頭の段差  尻の残り  部品数');
for (const r of res) {
  console.log(r.label.padEnd(12), f(r.peak, 3), f(r.rmsDb, 1), f(r.len), f(r.cent, 0), f(r.hi * 100, 1), f(r.vh * 100, 1), f(r.lo * 100, 1), f(r.head, 4), f(r.tail, 5), String(r.voices).padStart(5));
  if (r.nan) ng(r.label + '：数でない値'); if (r.peak < 0.02) ng(r.label + '：無音に近い'); if (r.peak > 0.7) ng(r.label + '：大きすぎる'); if (r.cent > 4600) ng(r.label + '：耳に刺さる高さ'); if (r.vh > 0.06) ng(r.label + '：8kHz 以上が多い'); if (r.lo > 0.25) ng(r.label + '：低い響きが多い'); if (r.head > 0.03) ng(r.label + `：始まりの段差 ${r.head}`); if (r.tail > 0.002) ng(r.label + `：終わりが切れている ${r.tail}`); if (Math.abs(r.dc) > 5e-4) ng(r.label + '：中心のずれ');
}
if (!only) {
  // ⓪ 検査の目が開いているか：静かな所に小さな段差（0.01）をわざと入れて、見つけられること
  const eye = await p.evaluate(async () => { const r = await __A.render({ dur: 3, ev: [[0.02, 'gemSet', {}]] }), n = __A.clicks(r, 0.1).length; for (let i = 96000; i < r.L.length; i++) r.L[i] += 0.01; return [n, __A.clicks(r, 0.1).length]; }); console.log(`\n⓪ わざと入れた段差：入れる前 ${eye[0]} 件 → 入れた後 ${eye[1]} 件`); if (eye[0] || !eye[1]) ng('段差の検出が働いていない');
  // ② 焼いた波形の端・量・時間
  const ends = await p.evaluate(() => { const a = __A.createAudio(); for (const s of ['waterside', 'cave']) a.setStage(s); const t = performance.now(); a.debug.warm(); const ms = performance.now() - t, e = __A.bufferEnds(a), k = Object.entries(a.debug.stats.bakes).sort((x, y) => y[1] - x[1]); return { ...e, ms, slow: a.debug.stats.slow, slowKey: a.debug.stats.slowKey, top: k.slice(0, 8), count: k.length }; });
  console.log(`\n② 焼いた波形 ${ends.count} 個 ${(ends.bytes / 1e6).toFixed(1)}MB、全部で ${ends.ms.toFixed(0)}ms（1歩の最大 ${ends.slow.toFixed(1)}ms＝${ends.slowKey} の前後）。重い順：${ends.top.map(([k, v]) => `${k} ${v.toFixed(1)}ms`).join('、')}`); if (ends.bad.length) ng('端に段差：' + ends.bad.join(','));
  // ③ たくさん同時
  const crowd = await p.evaluate(async (list) => {
    const o = {}, R = __A.rng(3), short = list.filter((n) => !['gateOpen', 'stageClear', 'finale'].includes(n)); window.__items = [];
    const run = async (k, s) => { const r = await __A.render(s); __items.push([k, r]); const cr = r.cpu.render / (s.dur * 1000); o[k] = { ...__A.measure(r), voices: r.maxAll, dropped: r.stats.dropped, stolen: r.stats.stolen, lost: r.stats.lost, clicks: __A.clicks(r, 0.05), rt: cr, up: r.cpu.update.sort((a, b) => a - b), pl: r.cpu.play.sort((a, b) => a - b) }; };
    await run('30個同時', { dur: 5, ev: Array.from({ length: 30 }, (_, i) => [0.1, short[i % short.length], { p: i % 10, pan: R() * 2 - 1 }]) });
    await run('大きい音だけ30個', { dur: 6, ev: Array.from({ length: 30 }, (_, i) => [0.1 + (i % 5) * 0.01, ['burst', 'chain', 'gem', 'gemSet', 'tile', 'tap', 'stageClear', 'gateOpen', 'finale', 'crack'][i % 10], { p: i % 12 }]) });
    await run('かけらの雨 毎秒200', { dur: 4, stage: 'valley', music: 1, amb: 1, ev: Array.from({ length: 600 }, (_, i) => [0.2 + i / 200, R() < 0.6 ? 'clack' : 'tink', { v: R(), pan: R() * 2 - 1 }]) });
    const ch = []; for (let i = 0; i < 8; i++) { const t = 1 + i * 0.75; ch.push([t, 'tap', {}], [t + 0.05, 'crack', { p: i }], [t + 0.25, 'burst', { p: i }], [t + 0.27, 'chain', { p: i }], [t + 0.35, 'gem', { p: i }], [t + 0.6, 'gemFly', { p: i }], [t + 1.4, 'gemSet', { p: i }]); for (let j = 0; j < 40; j++) ch.push([t + 0.3 + R() ** 1.5 * 1.2, R() < 0.5 ? 'clack' : 'tink', { v: R(), pan: R() * 2 - 1 }]); for (let j = 0; j < 12; j++) ch.push([t + 1.3 + j * 0.09, 'tile', { p: i * 12 + j }]); }
    await run('8連鎖の遊び', { dur: 11, stage: 'cave', music: 1, amb: 1, ev: ch }); __A.draw(document.querySelector('canvas'), __items, 2, 500, 240); return o;
  }, list); await shoot('crowd.png');
  console.log('\n③ 同時に鳴らす\n場面                    最大   平均dB  重心Hz  最大の数 捨てた 席ゆずり プチッ  音の計算（実時間比%）');
  for (const [k, r] of Object.entries(crowd)) { console.log(k.padEnd(14, '　'), f(r.peak, 3), f(r.avgDb, 1), f(r.cent, 0), String(r.voices).padStart(6), String(r.dropped).padStart(7), String(r.stolen).padStart(6), String(r.clicks.length).padStart(6), f(r.rt * 100, 1)); if (r.peak >= 0.95) ng(k + '：天井を超えた'); if (r.voices > 24) ng(k + '：24を超えた'); if (/雨|連鎖/.test(k)) { console.log('    間引いた音', JSON.stringify(r.lost)); for (const n of Object.keys(r.lost)) if (!['clack', 'tink', 'roll', 'step', 'm', 'amb', 'flower~', 'chain~', 'gemSet~', 'crack~'].includes(n)) ng(`${k}：大事な音 ${n} が ${r.lost[n]} 回消えた`); } if (r.nan) ng(k + '：数でない値'); if (r.clicks.length) console.log('    段差の候補', JSON.stringify(r.clicks.slice(0, 8))); }
  // ④ 音楽と環境音（段階ごと）
  const mus = await p.evaluate(async (dur) => { const o = {}; window.__items = []; for (const s of ['valley', 'waterside', 'cave']) for (const [k, m, a] of [['音楽', 1, 0], ['環境音', 0, 1], ['両方', 1, 1]]) { const r = await __A.render({ dur, stage: s, music: m, amb: a, fps: 30 }); if (m && a) __items.push([s, r]); r.L = r.L.slice(4 * 48000); r.R = r.R.slice(4 * 48000); o[s + ' ' + k] = { ...__A.measure(r), clicks: __A.clicks(r), rt: r.cpu.render / dur / 1000, voices: r.maxAll }; } __A.draw(document.querySelector('canvas'), __items, 1, 1200, 260); return o; }, quick ? 20 : 45); await shoot('music.png');
  console.log('\n④ 静かな音楽と環境音\n場面                 最大   平均dB  重心Hz  <200Hz%  最大の数 プチッ 実時間比%');
  for (const [k, r] of Object.entries(mus)) { console.log(k.padEnd(18), f(r.peak, 3), f(r.avgDb, 1), f(r.cent, 0), f(r.lo * 100, 1), String(r.voices).padStart(6), String(r.clicks.length).padStart(6), f(r.rt * 100, 1)); if (r.avgDb > -26 || r.avgDb < -62) ng(k + '：平均の強さ'); if (r.clicks.length) ng(k + '：段差 ' + JSON.stringify(r.clicks.slice(0, 5))); }
  // ⑤ 段階の切りかえ・本物の AudioContext（さわる前に鳴らしても落ちない→さわると動く→消音）
  const sw = await p.evaluate(async () => { const r = await __A.render({ dur: 14, stage: 'valley', music: 1, amb: 1, sw: [[5, 'waterside'], [9, 'cave']] }); return { ...__A.measure(r), clicks: __A.clicks(r) }; }); console.log(`\n⑤ 段階の切りかえ：最大 ${sw.peak.toFixed(3)}、プチッ ${sw.clicks.length}`); if (sw.clicks.length) ng('切りかえの段差 ' + JSON.stringify(sw.clicks));
  await p.goto('http://dev.local/?board=1'); await p.waitForFunction(() => window.__done);
  await p.evaluate(() => { const a = __board; a.play('tap'); a.update(0.016, 0); a.setMuted(true); a.setMuted(false); a.play('ない名前'); }); await p.waitForFunction(() => __board.debug.jobs === 0, null, { timeout: 60000 });
  await p.mouse.click(600, 100); await p.waitForTimeout(600); const st = await p.evaluate(() => ({ s: __board.debug.ctx?.state, t: __board.debug.ctx?.currentTime })); console.log(`   さわった後の状態 ${st.s}、時計 ${st.t?.toFixed(2)}s`); if (st.s !== 'running' || !(st.t > 0)) ng('解錠できない');
  const cpu = await p.evaluate(async () => { const a = __board, R = __A.rng(9), n = (['splash', 'finale'].forEach((x) => a.play(x, { v: 0.05 })), await new Promise((r) => setTimeout(r, 2000)), a.debug.names).filter((x) => !['gateOpen', 'stageClear', 'finale'].includes(x)), P = [], U = []; for (let i = 0; i < 240; i++) { await new Promise(requestAnimationFrame); for (let j = 0; j < 4; j++) { const k = n[R.int(n.length)], q = performance.now(); a.play(k, { p: i % 12, v: R() }); P.push(performance.now() - q); } const q = performance.now(); a.update(0.016, i / 60); U.push(performance.now() - q); } const s = (x) => (x.sort((p, q) => p - q), { avg: x.reduce((p, q) => p + q) / x.length, p95: x[(x.length * 0.95) | 0], max: x[x.length - 1] }); await a.debug.ctx.suspend(); a.unlock(); await new Promise((r) => setTimeout(r, 300)); return { play: s(P), update: s(U), again: a.debug.ctx.state, max: a.debug.stats.maxVoices }; });
  for (const k of ['play', 'update']) console.log(`   ${k}：平均 ${cpu[k].avg.toFixed(3)}ms、95% ${cpu[k].p95.toFixed(3)}ms、最大 ${cpu[k].max.toFixed(3)}ms`); console.log(`   止まった後にもう一度さわる → ${cpu.again}`); if (cpu.again !== 'running') ng('復帰できない');
  // 時計が止まったまま動かない iOS の癖をまねて、さわると作り直されることを確かめる
  const re = await p.evaluate(async () => { const a = __board, old = a.debug.ctx, c = old.currentTime; Object.defineProperty(old, 'currentTime', { get: () => c }); a.update(0.016, 0); await new Promise((r) => setTimeout(r, 1700)); return old === a.debug.ctx && (window.__old = old, 1); }); await p.mouse.click(700, 100); await p.waitForTimeout(500);
  const nw = await p.evaluate(() => ({ fresh: __board.debug.ctx !== window.__old, s: __board.debug.ctx.state, t: __board.debug.ctx.currentTime, n: __board.debug.voices.length })); console.log(`   時計が止まった時 → 作り直し ${nw.fresh}、${nw.s}、${nw.t.toFixed(2)}s`); if (!re || !nw.fresh || nw.s !== 'running') ng('作り直しが働かない');
  await p.evaluate(() => __board.setMuted(true)); await p.waitForTimeout(4500); const left = await p.evaluate(() => __board.debug.voices.length); console.log(`   消音して4.5秒後に残っている部品 ${left}`); if (left) ng('部品が残っている');
}
console.log(bad ? `\n問題 ${bad} 件` : '\nすべて合格'); await b.close(); free(); process.exit(bad ? 1 : 0);
