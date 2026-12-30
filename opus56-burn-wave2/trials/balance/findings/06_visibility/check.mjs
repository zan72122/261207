// 担当06：見つけた4件の破綻が「本物の動き」でも起きるか・起きる窓の広さ・画面に出る差を確かめる道具。
//   node findings/06_visibility/check.mjs windows [--seeds 1-6]   遊び手3人×種ごとの180秒で、危ない瞬間が占める時間
//   node findings/06_visibility/check.mjs boot [--n 6] [--slow 1,4,6]  本物の時計・本物のタッチで、起動前の窓
//   node findings/06_visibility/check.mjs lost [--which b,c,d,e]   本物の描画を WEBGL_lose_context で本当に落とす
//   node findings/06_visibility/check.mjs gpu                      描画の担当プロセスそのものを落とす
//   node findings/06_visibility/check.mjs shots [--which a,b,c,d]  破綻した画面／していない画面
//   node findings/06_visibility/check.mjs fix                      (a) を1か所だけ直したときに何が起きるか
//   node findings/06_visibility/check.mjs hand                     人が手で行う場合の手数と秒数
//   node findings/06_visibility/check.mjs sum                      記録から報告用の数を出す
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadavg } from 'node:os';
const HERE = dirname(fileURLToPath(import.meta.url)), BASE = join(HERE, '../..'), REC = join(HERE, 'records'); mkdirSync(REC, { recursive: true });
const { ROOT, loadGame, openGame, browser, closeBrowser, pool, argv } = await import(pathToFileURL(join(BASE, 'core/run.mjs')));
const TMP = process.env.CHECK_TMP || '/tmp/claude-0/s/062898881081/scratchpad/agents/06'; mkdirSync(TMP, { recursive: true });
const OPS = join(ROOT, 'core/ops.js'), HANDS = join(ROOT, 'core/hands.js'), PLAY = join(ROOT, 'games/m09/play.js'), game = await loadGame('m09');
const a = argv(), cmd = a._[0], put = (f, o) => { writeFileSync(join(REC, f), JSON.stringify(o, null, 1)); console.log('記録:', join(REC, f)); }, get = f => JSON.parse(readFileSync(join(REC, f), 'utf8'));
const seeds = (s => { const [p, q] = String(s).split('-').map(Number); return Array.from({ length: (q || p) - p + 1 }, (_, i) => p + i); })(a.seeds || '1-6');

// ── 1. 窓の広さ：1コマごとに、いま落とされたら破綻するかを調べる ──
const PROBE = `(() => { const K = window.__K, f = K.frame; const P = window.__P = { n: 0, spans: {}, lostPearls: [] }, open = {};
  const see = (k, on) => { if (on && open[k] == null) open[k] = P.n; if (!on && open[k] != null) { (P.spans[k] = P.spans[k] || []).push([open[k], P.n]); delete open[k]; } };
  K.frame = async () => { await f(); const g = window.__game; if (!g) return; const S = g.S; P.n++; const sum = S.pearls + S.pearlQ.length;
    see('光が飛んでいる', S.P.some(p => p.kind === 2)); see('山場（全体）', !!S.climax); see('山場・空の時刻がずれる区間', !!S.climax && S.phaseT !== S.climaxes); see('花の種が飛んでいる', S.P.some(p => p.flower != null) || !!(S.climax && S.climax.seeds && S.climax.seeds.length)); see('粒が299をこえている', sum > 299); see('300粒でふたが閉まる動き', S.fuse >= 0 && S.fuse < 1.9); if (sum > 299) P.lostPearls.push(sum - 299); };
  P.close = () => { for (const k of Object.keys(open)) see(k, false); }; })();`;
const SEED = `{ const s = +sessionStorage.getItem('chkseed'); if (s) { window.__K.cfg.seed = s; Math.random = window.__K.mulberry(s * 7919 + 17); } }`; // page.js と同じ種の作り方
async function windows() {
  const jobs = []; for (const seed of seeds) for (const who of ['childA', 'childB', 'childC']) if (!existsSync(join(TMP, `win_${who}_${seed}.json`))) jobs.push({ who, seed });
  // 1枚のページを読み直して使い回す（順番待ちを1回で済ませる）。種は読み直しのたびに差し替え、効いたことを確かめる
  if (jobs.length) { const o = await openGame(game, { cfg: { seed: 1 }, inject: [SEED, OPS, HANDS, PLAY, PROBE] }); try {
    for (const { who, seed } of jobs) { await o.page.evaluate(s => sessionStorage.setItem('chkseed', s), seed); await o.page.reload({ waitUntil: 'load' });
      const r = await o.page.evaluate(async q => { if (window.__K.cfg.seed !== q.seed) throw new Error('種が違う'); const r = await window.__HANDS.session(q); window.__P.close(); const p = window.__P; return { who: q.who, seed: q.seed, frames: p.n, spans: p.spans, lostPearls: p.lostPearls, end: { born: r.end.born, grown: r.end.grown, climaxes: r.end.climaxes, jars: r.end.jars, lampsLit: r.end.lampsLit }, start: { grown: r.start.grown }, acts: r.acts, errors: r.errors }; }, { who, seed, secs: 180, goal: 'climaxes', busy: 'inClimax' }); writeFileSync(join(TMP, `win_${who}_${seed}.json`), JSON.stringify(r)); } } finally { await o.close(); } }
  const all = readdirSync(TMP).filter(f => /^win_/.test(f)).map(f => JSON.parse(readFileSync(join(TMP, f), 'utf8'))).sort((p, q) => p.who < q.who ? -1 : p.who > q.who ? 1 : p.seed - q.seed); put('windows.json', { note: 'spans は [始まり, 終わり) のコマ番号（1コマ=1/60秒）', runs: all });
}

// ── 2. 起動前の窓：本物の時計・本物の描画・ブラウザ本来のタッチ ──
const MARK = `(() => { const now = performance.now.bind(performance), M = window.__M = { taps: [], errs: [] }; const ael = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, ...r) { if (t === 'pointerdown' && this && this.id === 'c' && M.listen == null) M.listen = now(); return ael.call(this, t, ...r); };
  const st = window.setTimeout; window.setTimeout = function (f, ms, ...r) { if (f && f.name === 'boot' && M.armed == null) { M.armed = now(); return st(() => { M.boot0 = now(); try { f(); } finally { M.boot1 = now(); } }, ms, ...r); } return st(f, ms, ...r); };
  ael.call(window, 'pointerdown', e => { const q = { at: +e.timeStamp.toFixed(1), got: +now().toFixed(1), trusted: e.isTrusted, type: e.pointerType, err: 0 }; M.taps.push(q); M.cur = q; }, true);
  ael.call(window, 'error', e => { M.errs.push({ t: +now().toFixed(1), msg: String(e.message).slice(0, 120) }); if (M.cur) M.cur.err = 1; }, true);
  document.addEventListener('DOMContentLoaded', () => { const v = document.getElementById('veil'); if (v) new MutationObserver(() => { if (M.veil == null && v.className === 'off') M.veil = now(); }).observe(v, { attributes: true }); }); })();`;
async function boot() {
  const out = existsSync(join(REC, 'boot.json')) && a.add ? get('boot.json') : { runs: [] }, vp = { width: 597, height: 417 };
  for (const slow of String(a.slow || '1,4,6').split(',').map(Number)) { const o = await openGame(game, { cfg: { seed: 1, clock: 'real', gl: 'real', audio: 'on' }, viewport: vp, inject: [OPS, MARK] });
    try { const cdp = await o.ctx.newCDPSession(o.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
     for (let k = 0; k < +(a.n || 6); k++) { const flood = k % 2 === 1; let stop = false, sent = 0; const la = loadavg()[0];
      const load = o.page.reload({ waitUntil: 'load', timeout: 90e3 });
      const pound = (async () => { while (!stop) { const x = 60 + (sent * 97) % 480, y = 40 + (sent * 61) % 340; cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 0 }] }).catch(() => { }); cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => { }); sent++; await new Promise(r => setTimeout(r, 6)); } })();
      if (!flood) stop = true; await load; const t0 = Date.now(); let m; for (;;) { m = await o.page.evaluate(() => { const M = window.__M; return { listen: M.listen, armed: M.armed, boot0: M.boot0, boot1: M.boot1, veil: M.veil, paint: performance.getEntriesByType('paint').map(p => [p.name, +p.startTime.toFixed(1)]), resp: performance.getEntriesByType('navigation')[0].responseEnd, taps: M.taps, errs: M.errs }; }).catch(() => ({})); if (m.boot1 != null) stop = true; if (m.veil != null || Date.now() - t0 > 60e3) break; await new Promise(r => setTimeout(r, 150)); }
      stop = true; await pound; const bad = m.taps.filter(t => t.err), r = { slow, flood, load1: +la.toFixed(1), resp: m.resp, listen: m.listen, armed: m.armed, boot0: m.boot0, boot1: m.boot1, veil: m.veil, paint: m.paint, sent, taps: m.taps.length, trusted: m.taps.every(t => t.trusted), failed: bad.length, failedAt: bad.length ? [Math.min(...bad.map(t => t.at)), Math.max(...bad.map(t => t.at))] : null, before: m.taps.filter(t => t.at < m.boot0).length, during: m.taps.filter(t => t.at >= m.boot0 && t.at < m.boot1).length, failedDuring: bad.filter(t => t.at >= m.boot0).length, errs: [...new Set(m.errs.map(e => e.msg))], sample: m.taps.slice(0, 40) };
      out.runs.push(r); console.log(JSON.stringify(Object.assign({}, r, { sample: undefined, paint: undefined }))); writeFileSync(join(REC, 'boot.json'), JSON.stringify(out, null, 1)); }
    } catch (e) { console.log('失敗', slow, String(e).slice(0, 200)); } finally { await o.close(); }
  }
}

// ── 3. 本物の描画の消失 ──
const WHERE = { b: { name: 'ランタンへ光が飛んでいる最中', until: 'S.P.some(p => p.kind === 2 && p.t > .3)' }, c: { name: '山場の最中（はじける前）', until: 'S.climax && S.climax.t > 5' }, d: { name: 'ビンが300粒になった瞬間', until: 'S.pearls >= 300' }, e: { name: '山場ではじけた直後（種が飛んでいる）', until: 'S.climax && S.climax.t > 12.5' }, n: { name: 'ふつうの庭（くらべる相手）', until: 'S.t > 20 && !S.P.some(p => p.kind === 2)' } };
const TAKE = `window.__take = () => { const S = window.__game.S; return { t: +S.t.toFixed(2), born: S.born, grown: S.grown, climaxes: S.climaxes, phaseT: S.phaseT, phase: +S.phase.toFixed(2), pearls: S.pearls, queue: S.pearlQ.length, jars: S.jars, sum: S.pearls + S.jars * 300 + S.pearlQ.length, lamps: S.lamps, lit: S.lampOn ? [...S.lampOn].reduce((a, b) => a + b, 0) : 0, fly: S.P.filter(p => p.kind === 2).map(p => p.lamp), flowers: S.flowers.filter(f => f.goal).length, seeds: S.P.filter(p => p.flower != null).length + (S.climax && S.climax.seeds ? S.climax.seeds.length : 0), climaxT: S.climax ? +S.climax.t.toFixed(2) : null, floating: S.B.length }; };
addEventListener('DOMContentLoaded', () => { const c = document.getElementById('c'); if (c) c.addEventListener('webglcontextlost', e => sessionStorage.setItem('chk06', JSON.stringify({ at: window.__take(), trusted: e.isTrusted, wall: Date.now() })), true); });`;
async function lost(crash) {
  const file = crash ? 'gpu.json' : 'lost.json', out = existsSync(join(REC, file)) && a.add ? get(file) : { runs: [] };
  for (const w of String(a.which || (crash ? 'b' : 'b,c,d,e,n')).split(',')) {
    const o = await openGame(game, { cfg: { seed: 1, clock: 'real', gl: 'real', audio: 'on' }, viewport: { width: 480, height: 336 }, inject: [OPS, TAKE] });
    try {
      if (!await o.page.evaluate(() => window.__K.boot(90))) throw new Error('起動しない');
      // ここまでの早送りだけは、ゲーム自身の窓口 __game.step（計算だけを進める）を使う。落とす前の数コマから先は、すべて本物
      const pre = await o.page.evaluate(async until => { const g = window.__game, S = g.S, K = window.__K, ok = () => Function('S', 'return !!(' + until + ')')(S); const raf = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); }); g.pause(true); let i = 0; while (!ok() && i++ < 60 * 400) { g.step(1 / 60 - 1e-6); if (i % 600 === 0) await K.rest(); } g.pause(false); await raf(3); return { still: ok(), s: window.__take(), frames: K.T.frames, lost: K.gls.map(x => x.isContextLost()) }; }, WHERE[w].until);
      const nav = o.page.waitForNavigation({ timeout: 60e3 }).then(() => true, () => false), t0 = Date.now();
      if (crash) { const cdp = await (await browser()).newBrowserCDPSession(); cdp.send('Browser.crashGpuProcess').catch(() => { }); } else await o.page.evaluate(() => { const g = window.__K.gls[0]; g.getExtension('WEBGL_lose_context').loseContext(); });
      const again = await nav, took = Date.now() - t0; let post = null, later = null, up = false, ev = null;
      if (again) { up = await o.page.evaluate(() => window.__K.boot(90)).catch(() => false); ev = await o.page.evaluate(() => JSON.parse(sessionStorage.getItem('chk06'))).catch(() => null); if (up) { post = await o.page.evaluate(() => window.__take()); later = await o.page.evaluate(() => { const g = window.__game, on = ids => ids.map(i => g.S.lampOn ? g.S.lampOn[i] : 0); g.pause(true); g.step(40); return Object.assign(window.__take(), { on: g.S.lampOn ? [...g.S.lampOn] : [] }); }); } }
      const errors = await o.page.evaluate(() => window.__K.T.errors).catch(() => []), at = ev && ev.at, r = { which: w, name: WHERE[w].name, way: crash ? '描画の担当プロセスを落とす' : 'WEBGL_lose_context', still: pre.still, reload: again, tookMs: took, trusted: ev && ev.trusted, at, post, later40s: later, up, errors: errors.map(e => [e.phase, e.kind, e.msg.slice(0, 160)]), crash: o.crash };
      if (at && post) r.verdict = { lampNeverLit: at.fly.filter(i => !later.on[i]), skyBehind: later.climaxT == null || later.climaxes === post.climaxes ? post.climaxes - post.phaseT : null, pearlsLost: at.sum - post.sum, flowersLost: at.flowers + at.seeds - post.flowers, climaxGone: at.climaxT != null && post.climaxT == null };
      out.runs.push(r); console.log(JSON.stringify(Object.assign({}, r, { later40s: undefined }))); writeFileSync(join(REC, file), JSON.stringify(out, null, 1));
    } catch (e) { console.log('失敗', w, String(e).slice(0, 300)); } finally { await o.close(); }
  }
}

// ── 4. 並べた画面：同じ種・同じ時刻で、破綻だけが違う2枚 ──
const MUTE = `window.__mute = on => { const g = window.__K.gls[0]; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'generateMipmap']) if (on) g[k] = () => { }; else delete g[k]; if (!on) window.__game.R.envPhase = -1; };
window.__go = async n => { for (let i = 0; i < n; i++) { await window.__K.frame(); if (i % 300 === 299) await window.__K.rest(); } };
window.__shot = async (n, name) => { window.__mute(false); await window.__go(n); const c = document.querySelector('canvas'), u = c.toDataURL('image/png'); window.__mute(true); return u; };`;
const png = (name, u) => { const f = join(TMP, name + '.png'); writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(f); return f; };
async function shots() {
  const V = { width: +(a.w || 1194), height: +(a.h || 834) }, open = extra => openGame(game, Object.assign({ cfg: { seed: 1, gl: 'real' }, viewport: V, inject: [OPS, TAKE, MUTE] }, extra)), info = existsSync(join(REC, 'shots.json')) ? get('shots.json') : {};
  const again = async o => { await o.page.evaluate(() => sessionStorage.clear()); await o.page.reload({ waitUntil: 'load', timeout: 60e3 }); }; // 1つの場面は1枚のページで済ませ、読み直して使い回す
  for (const w of String(a.which || 'a,b,c,d').split(',')) {
    const o = await open(); if (w === 'a') { try { for (const v of ['tap', 'none', 'answered']) { if (a.only && a.only !== v) continue; await again(o); const r = await o.page.evaluate(async v => { const K = window.__K, A = window.__ADAPTER; const x = .2010 * innerWidth, y = .69 * innerHeight; if (v === 'tap') { K.T.phase = '起動前'; K.guard(() => K.hand.press(9, x, y)); K.guard(() => K.hand.lift(9)); } K.T.phase = 'load'; await K.boot(); window.__mute(true); const p = A.find('straw', K.mulberry(5)); if (v === 'answered') { K.hand.press(9, p.x, p.y); K.hand.lift(9); } await window.__go(84); const u = await window.__shot(6); return { u, p, s: window.__take(), errors: K.T.errors, hash: K.hash(A.print()) }; }, v); png('a_' + v, r.u); delete r.u; info['a_' + v] = r; } } finally { await o.close(); } }
    else try { for (const v of ['before', 'broken', 'right']) { if (a.only && a.only !== v) continue; await again(o);
      const r1 = await o.page.evaluate(async ({ until, v }) => { const K = window.__K, S = window.__game.S, ok = () => Function('S', 'return !!(' + until + ')')(window.__game.S); await K.boot(); window.__mute(true); let i = 0; while (!ok() && i++ < 60 * 300) await window.__go(1); if (v === 'before') return { u: await window.__shot(6), at: window.__take() }; const at = window.__take(); document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true })); const k = JSON.parse(sessionStorage.getItem('m09-keep')), was = Object.assign({}, k, { fl: k.fl.reduce((a, b) => a + b, 0) }); if (v === 'right') { k.on = k.on || Array(53).fill(0); for (const i of at.fly) k.on[i]++; k.phase = k.climaxes; for (const f of [...window.__game.S.P.filter(p => p.flower != null).map(p => p.flower), ...(window.__game.S.climax && window.__game.S.climax.seeds || [])]) k.fl[f] = 1; if (at.sum - at.jars * 300 > 299) { k.pearls = at.pearls + at.queue - 300; k.jars++; } sessionStorage.setItem('m09-keep', JSON.stringify(k)); } return { at, was }; }, { until: WHERE[w].until, v });
      if (v === 'before') { png(w + '_before', r1.u); info[w + '_before'] = r1.at; } else {
        const nav = o.page.waitForNavigation({ timeout: 60e3 }); o.page.evaluate(() => window.__go(60)).catch(() => { }); await nav;
        const r2 = await o.page.evaluate(async secs => { const K = window.__K; await K.boot(); window.__mute(true); await window.__go(Math.round(secs * 60) - 6); const u = await window.__shot(6), s = window.__take(), g = window.__game; return { u, s, lamps: g.lamps().map(l => { const q = g.scr(l); return [Math.round(q[0]), Math.round(q[1]), l[5] ? 1 : 0]; }), on: g.S.lampOn ? [...g.S.lampOn] : [], cv: [document.querySelector('canvas').width, document.querySelector('canvas').height] }; }, w === 'c' ? 9 : 4);
        png(`${w}_${v}`, r2.u); delete r2.u; info[`${w}_${v}`] = Object.assign({ atLoss: r1.at, kept: r1.was }, r2); } } } catch (e) { console.log('失敗', w, String(e).slice(0, 300)); } finally { await o.close(); }
    writeFileSync(join(REC, 'shots.json'), JSON.stringify(info));
  }
}

// ── 5. (a) を1か所だけ直したらどうなるか ──
async function fix() {
  const F = [['原本のまま', null], ['pick の中だけ直す（LAMPS が空なら飛ばす）', t => t.replace('if (!LAMPS[i][5]) continue; const s = scr(LAMPS[i]); if (Math.hypot(x - s[0], y - s[1]) < 30 * u)', 'if (!LAMPS[i] || !LAMPS[i][5]) continue; const s = scr(LAMPS[i]); if (Math.hypot(x - s[0], y - s[1]) < 30 * u)')], ['最初の1コマを描くまで、触っても受けつけない', t => t.replace("cv.addEventListener('pointerdown', e => { e.preventDefault();", "cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!R.fr) return;")]], out = [];
  for (const [name, m] of F) { const o = await openGame(game, { cfg: { seed: 1 }, inject: [OPS, TAKE], mutate: m ? (t => { const u = m(t); if (u === t) throw new Error('置きかえる場所が無い'); return u; }) : undefined }); try { out.push(Object.assign({ name }, await o.page.evaluate(async () => { const K = window.__K, O = window.__OPS; K.T.phase = '起動前'; K.guard(() => K.hand.press(9, .5 * innerWidth, .5 * innerHeight)); K.guard(() => K.hand.move(9, .6 * innerWidth, .4 * innerHeight)); K.guard(() => K.hand.lift(9)); K.T.phase = 'あと'; await K.boot(); const w = O.watcher(); await O.play([{ wait: 5 }], { watch: w }); return { errors: K.T.errors.map(e => [e.phase, e.msg.split('\n').slice(0, 2).join(' | ')]), bad: K.badNumbers(window.__ADAPTER.roots(), ''), found: w.found, state: window.__take() }; }))); } finally { await o.close(); } }
  put('fix.json', out); for (const r of out) console.log(JSON.stringify(r));
}

// ── 6. 人が手で行う場合：実行した操作列から、手数と秒数を数える ──
async function hand() {
  const S = await import(pathToFileURL(join(ROOT, 'games/m09/smoke.mjs'))), COUNT = `(() => { const K = window.__K, c = window.__C = { down: 0, moves: 0, held: 0 }, H = K.hand, p = H.press, f = K.frame; H.press = (...q) => { c.down++; return p(...q); }; K.frame = async () => { await f(); if (H.down.size) c.held++; }; })();`;
  const jobs = [...S.cases.map(c => ({ suite: 'script', name: c.name, ops: [{ wait: c.warm || .02 }, ...c.ops, { wait: c.after || .5 }], early: c.early, need: c.more ? '数の差' : c.back ? '返事' : '見張り' })), ...S.lost.map(l => ({ suite: 'lost', name: l.name, ops: l.before, extra: 25 })), { suite: 'lost', name: '玉をつかんだまま、画面の向きを4回変える', ops: [{ wait: 15 }, { hold: 'bubble', sec: .5 }], extra: 4 * 2.5 + 8 }, ...S.moments.map(m => ({ suite: 'map', name: m.name, ops: [{ until: m.until, max: 240 }], touches: 96 }))];
  const o = await openGame(game, { cfg: { seed: 1 }, inject: [COUNT, OPS] }), res = []; try { for (const j of jobs) { await o.page.reload({ waitUntil: 'load' }); const r = await o.page.evaluate(async j => { const K = window.__K; await K.boot(); const f0 = K.T.frames; await window.__OPS.play(j.ops); return { sec: +((K.T.frames - f0) / 60 + (j.extra || 0)).toFixed(1), down: window.__C.down + (j.early ? j.early.length : 0), heldSec: +(window.__C.held / 60).toFixed(1), missed: [...window.__OPS.missed] }; }, j); res.push({ suite: j.suite, name: j.name, need: j.need, ops: j.ops.filter(o => o.wait == null && !o.until && o.hide == null).length, ...r }); } } finally { await o.close(); }
  put('hand.json', res); for (const r of res) console.log(JSON.stringify(r));
}

// ── 7. 記録から報告用の数を出す ──
function sum() {
  const W = get('windows.json').runs, out = { windows: {}, perRun: {} }, len = L => (L || []).reduce((s, [p, q]) => s + q - p, 0), keys = [...new Set(W.flatMap(r => Object.keys(r.spans)))];
  for (const who of ['childA', 'childB', 'childC', '全員']) { const R = W.filter(r => who === '全員' || r.who === who), n = R.reduce((s, r) => s + r.frames, 0), o = out.windows[who] = { 回: R.length, 秒: +(n / 60).toFixed(0) }; for (const k of keys) { const L = R.map(r => len(r.spans[k]) / r.frames * 100); o[k] = { 割合: +(R.reduce((s, r) => s + len(r.spans[k]), 0) / n * 100).toFixed(2), 最小: +Math.min(...L).toFixed(2), 最大: +Math.max(...L).toFixed(2), 回数: +(R.reduce((s, r) => s + (r.spans[k] || []).length, 0) / R.length).toFixed(1), 一回の秒: +(R.reduce((s, r) => s + len(r.spans[k]), 0) / 60 / Math.max(1, R.reduce((s, r) => s + (r.spans[k] || []).length, 0))).toFixed(2) }; } const q = R.flatMap(r => r.lostPearls).sort((x, y) => x - y); o.失う粒 = q.length ? { 中央: q[q.length >> 1], 最大: q[q.length - 1] } : null; o.大きく育つ回数 = +(R.reduce((s, r) => s + r.end.grown - r.start.grown, 0) / R.length).toFixed(1); }
  const any = W.map(r => { const f = new Uint8Array(r.frames + 1); for (const k of ['光が飛んでいる', '山場・空の時刻がずれる区間', '粒が299をこえている']) for (const [p, q] of r.spans[k] || []) f.fill(1, p, q); return f.reduce((x, y) => x + y, 0) / r.frames; }); out.どれか1つ = +(any.reduce((x, y) => x + y, 0) / any.length * 100).toFixed(2);
  const any5 = W.map(r => { const f = new Uint8Array(r.frames + 1); for (const k of ['光が飛んでいる', '山場・空の時刻がずれる区間', '粒が299をこえている', '花の種が飛んでいる']) for (const [p, q] of r.spans[k] || []) f.fill(1, p, q); return f.reduce((x, y) => x + y, 0) / r.frames; }); out.花もふくめてどれか1つ = +(any5.reduce((x, y) => x + y, 0) / any5.length * 100).toFixed(2);
  if (existsSync(join(REC, 'boot.json'))) { const med = L => { const q = L.filter(x => x != null).sort((x, y) => x - y); return q.length ? +q[q.length >> 1].toFixed(1) : null; }; out.boot = {}; for (const slow of [...new Set(get('boot.json').runs.map(r => r.slow))]) { const R = get('boot.json').runs.filter(r => r.slow === slow), F = R.filter(r => r.flood); out.boot['CPU ' + slow + '分の1'] = { 回: R.length, 窓ms_受付開始から起動まで: med(R.map(r => r.boot0 - r.listen)), 最小: Math.min(...R.map(r => +(r.boot0 - r.listen).toFixed(1))), 最大: Math.max(...R.map(r => +(r.boot0 - r.listen).toFixed(1))), 起動の処理ms: med(R.map(r => r.boot1 - r.boot0)), 覆いが消えるまでms: med(R.map(r => r.veil)), 例外が出たタッチの時刻の幅ms: F.map(r => r.failedAt && [...r.failedAt.map(x => Math.round(x)), r.failed]), 本物のタッチ: F.reduce((s, r) => s + r.taps, 0), 例外: F.reduce((s, r) => s + r.failed, 0), 起動処理中のタッチ: F.reduce((s, r) => s + r.during, 0), 起動処理中の例外: F.reduce((s, r) => s + r.failedDuring, 0) }; } }
  if (existsSync(join(REC, 'hand.json'))) { const H = get('hand.json'), by = {}; for (const h of H) { const o = by[h.suite] = by[h.suite] || { 件: 0, 触る回数: 0, ゲーム内の秒: 0 }; o.件++; o.触る回数 += h.down + (h.suite === 'map' ? 96 : 0); o.ゲーム内の秒 = +(o.ゲーム内の秒 + h.sec).toFixed(1); } out.hand = by; }
  put('summary.json', out); console.log(JSON.stringify(out, null, 1));
}

await ({ sum, windows, boot, lost: () => lost(false), gpu: () => lost(true), shots, fix, hand }[cmd] || (() => console.log('使い方は先頭の注釈を参照')))(); await closeBrowser();
