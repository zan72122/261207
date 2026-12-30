/* 音の始まり方：tools/slot.sh node measure/unlock.mjs（約50秒。待ち時間の数字を本番の値にする時は --alone）
 * 自動再生の制限を効かせた Chromium に、本物と同じ指の入力（CDP）を送って確かめる。JavaScript で作った偽の指では、人の操作と認められない。
 * iPad の実機と WebKit では確かめていない。iOS だけの決まりは、写した条件で代わりにする：
 *   ios    触れた時は許さず、離した時だけ許す
 *   割り込み state が 'interrupted' になり、resume が断られる
 *   時計止まり state は 'running' なのに currentTime が進まない
 * 比べる相手（素朴版）：触れた瞬間に AudioContext を作り、離した時に起こし、止まっていても全部予約する書き方。この検査が、だめな物をだめと言えるかも見る */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { serve, ROOT } from '../tools/lib.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await serve(), b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), errors = [], all = {};
const SND = ['material', 'core', 'touch', 'band', 'cues', 'start'].filter(f => fs.existsSync(path.join(ROOT, `js/snd/${f}.js`)));
const HTML = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,user-scalable=no"><style>html,body{margin:0;height:100%;touch-action:none}</style>${SND.map(f => `<script src="js/snd/${f}.js"></script>`).join('')}`;

const WATCH = rule => {                                                      // 数えるだけの見張り。ゲームの部品より先に入れる
  let ok = false; const W = window.__w = { made: [], states: [], hits: [], ups: [], loud: [], sess: null, warn: 0 }, now = () => performance.now();
  for (const n of ['pointerup', 'touchend', 'click']) window.addEventListener(n, () => { ok = true; if (n === 'pointerup') W.ups.push(now()); setTimeout(() => { ok = false; }, 0); }, true);
  if (rule === 'ios') Object.defineProperty(navigator, 'userActivation', { value: { get isActive() { return ok; } } });
  Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { set type(v) { W.sess = v; }, get type() { return W.sess; } } });
  if (rule === 'none') { delete window.AudioContext; delete window.webkitAudioContext; return; }
  if (rule === 'throw') { window.AudioContext = class { constructor() { W.made.push(now()); throw new DOMException('no device', 'NotSupportedError'); } }; return; }
  const N = window.AudioContext;
  window.AudioContext = class extends N {
    constructor(o) { super(o); W.ctx = this; W.made.push({ t: now(), ok: rule === 'ios' ? ok : navigator.userActivation.isActive }); if (rule === 'ios' && !ok) super.suspend(); this.addEventListener('statechange', () => W.states.push([Math.round(now()), this.state])); }
    get state() { return this.cut ? 'interrupted' : super.state; }
    get currentTime() { return this.froze ?? super.currentTime; }
    suspend() { this.froze = null; return super.suspend(); }
    resume() { return this.cut ? Promise.reject(new DOMException('interrupted', 'InvalidStateError')) : rule === 'ios' && !ok && !this.free ? new Promise(() => {}) : super.resume(); }
  };
};
const GAME = naive => {                                                       // ゲームの代わり：触れた所で音、毎コマ合奏、時々できごとの音
  const w = window.__w, strike = Snd.strike, MATS = Object.keys(MATERIAL); let ctx = null;
  const watchLoud = c => { const a = c.createAnalyser(), d = new Float32Array(a.fftSize = 2048); Snd.master.connect(a); setInterval(() => { a.getFloatTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); w.loud.push([performance.now(), m]); }, 8); };
  Snd.strike = o => { w.hits.push({ t: performance.now(), mat: o.mat, prio: o.prio, state: w.ctx.state }); return strike(o); };
  const up = () => { if (!ctx) { ctx = new AudioContext(); Snd.build(ctx); watchLoud(ctx); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); };
  if (naive) window.addEventListener('pointerup', () => ctx && up());
  const S = naive ? { ready: true, tap(m) { up(); Snd.strike({ mat: m, t: 0, f: Snd.freq(MATERIAL[m].walk[2]), prio: 3 }); }, cue(n) { if (ctx) Snd.strike({ mat: 'glass', t: 0, f: 600 }); } }
    : (Start.arm({ seed: 3, onReady: watchLoud }), Start);
  w.S = S; let last = null;
  const at = e => MATS[Math.floor(e.clientX / 1194 * MATS.length)] || MATS[0], hit = e => { if (e.type === 'pointermove' && !e.buttons) return; const m = at(e); if (e.type === 'pointerdown' || m !== last) { last = m; S.tap(m, { pan: 0 }); } };
  window.addEventListener('pointerdown', hit); window.addEventListener('pointermove', hit);
  if (window.Cue || naive) setInterval(() => S.cue('bead', 1, 0), 200);                // 止まっている間も、ゲームは音を頼み続ける
};
const shot = pg => pg.evaluate(() => ({ made: __w.made, states: __w.states, hits: __w.hits.filter(h => h.prio >= 3), other: __w.hits.filter(h => !(h.prio >= 3)).length, ups: __w.ups, loud: __w.loud.filter(l => l[1] > .003).map(l => l[0]), now: performance.now(), state: __w.ctx ? __w.ctx.state : null, sess: __w.sess, ready: __w.S.ready, ms: typeof Start === 'object' ? Start.ms : null }));
async function open(rule, naive) {
  const cx = await b.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true }), pg = await cx.newPage(); pg.on('pageerror', e => errors.push(`${rule}: ${e.stack || e}`)); pg.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await pg.route('**/unlock.html', r => r.fulfill({ contentType: 'text/html', body: HTML })); await pg.addInitScript(WATCH, rule); await pg.goto(srv.url + 'unlock.html'); await pg.evaluate(GAME, naive);
  const cdp = await cx.newCDPSession(pg), T = (type, pts = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  return { cx, pg, wait: t => pg.waitForTimeout(t), tap: async (x, y = 400, hold = 70) => { await T('touchStart', [[x, y]]); await pg.waitForTimeout(hold); await T('touchEnd'); }, T,
    hide: h => pg.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h) };
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1], r0 = x => x == null ? null : Math.round(x);

async function run(rule, naive) {
  const r = {};
  { // 1 何もしない → 1回タップ（5回の中央値）
    const lat = [], aud = [], n = []; let made0 = 0, okAll = true, sess;
    for (let i = 0; i < 5; i++) {
      const { cx, pg, wait, tap } = await open(rule, naive); await wait(i ? 200 : 1500); made0 += (await shot(pg)).made.length; await tap(80 + i * 149); await wait(700); const z = await shot(pg);
      lat.push(z.hits[0] ? z.hits[0].t - z.ups[0] : 1e9); aud.push(z.loud[0] ? z.loud[0] - z.ups[0] : 1e9); n.push(z.hits.length); okAll &&= z.made.every(m => m.ok); sess = z.sess; if (i === 4) r['準備の時間(ms)'] = z.ms; await cx.close(); }
    Object.assign(r, { '操作の前に作った AudioContext': made0, '作った時、操作と認められていた': okAll, '最初のタップで鳴らした音(5回)': n, '離してから鳴らすまで(ms,中央)': r0(med(lat)), '離してから出口で聞こえるまで(ms,中央)': r0(med(aud)), '離してから出口で聞こえるまで(ms,最悪)': r0(Math.max(...aud)), 'audioSession': sess }); }
  { // 2 長く押しながら、なぞり続けてから離す
    const { cx, pg, wait, T } = await open(rule, naive); await wait(200); await T('touchStart', [[80, 400]]); for (let i = 1; i <= 30; i++) { await T('touchMove', [[80 + (i * 311) % 1080, 400 + i]]); await wait(50); }
    const h = await shot(pg); await T('touchEnd'); await wait(500); const z = await shot(pg), go = z.states.find(s => s[1] === 'running'); // ためた物＝止まったまま予約した音＋動き出した瞬間の音
    Object.assign(r, { '長押し1.5秒の間に触れた数': 30, '長押しの間に止まったまま予約した音': h.hits.filter(q => q.state !== 'running').length, '離した瞬間に一斉に鳴った音': h.state === 'running' ? '—（触れた時から鳴る）' : go ? z.hits.filter(q => q.state !== 'running' || q.t < go[0] + 60 && q.t >= go[0] - 60).length : null }); await cx.close(); }
  { // 3 隠す → 戻す → タップ
    const { cx, pg, wait, tap, hide } = await open(rule, naive); await tap(80); await wait(500); await hide(true); await wait(300); const a = await shot(pg); await wait(700); const c = await shot(pg); await hide(false); await wait(400); const d = await shot(pg); await tap(400); await wait(400); const e = await shot(pg);
    Object.assign(r, { '隠れている間': a.state, '隠れている間に予約した音': c.hits.length + c.other - a.hits.length - a.other, '戻した直後': d.state, '戻したあとのタップ': e.state, 'そのタップで鳴った音': e.hits.length - d.hits.length });
    // 4 割り込み（電話など）→ その間に5回触る → 明ける → 1秒後にタップ
    await pg.evaluate(() => { const c = __w.ctx; c.suspend(); c.cut = true; c.dispatchEvent(new Event('statechange')); }); await wait(100); const f = await shot(pg); for (let i = 0; i < 5; i++) await tap(100 + i * 200); const g = await shot(pg); await pg.evaluate(() => { __w.ctx.cut = false; }); await wait(1000); const k = await shot(pg); await tap(700); await wait(400); const l = await shot(pg);
    Object.assign(r, { '割り込みの最中': f.state, '最中の5回のタップで予約した音': g.hits.length - f.hits.length, '割り込みが明けた、次のタップ': l.state, '次のタップで鳴った音（たまった分も含む）': l.hits.length - f.hits.length });
    // 5 時計が止まったまま「鳴っている」と言う
    await pg.evaluate(() => { const c = __w.ctx; c.free = true; c.froze = c.currentTime; }); await tap(300); await wait(500); const s = await pg.evaluate(() => ({ froze: __w.ctx.froze != null, state: __w.ctx.state })); r['時計止まりから戻ったか'] = !s.froze && s.state === 'running'; await cx.close(); }
  { // 6 起こしている途中で画面が隠れる
    const { cx, pg, wait, T, hide } = await open(rule, naive); await T('touchStart', [[80, 400]]); await T('touchEnd'); await hide(true); await wait(500); const z = await shot(pg); r['始まる瞬間に隠れた時、止まっているか'] = z.state !== 'running'; await cx.close(); }
  return r;
}
for (const rule of ['chromium', 'ios']) { all[`今回／${rule === 'ios' ? 'iOS の規則を写した条件' : 'Chromium の制限'}`] = await run(rule, false); }
all['素朴版／iOS の規則を写した条件'] = await run('ios', true);
for (const rule of ['none', 'throw']) { const { cx, pg, wait, tap } = await open(rule, false), n = errors.length; for (let i = 0; i < 5; i++) await tap(100 + i * 200); await wait(200); const z = await shot(pg); all[rule === 'none' ? 'AudioContext が無い' : 'AudioContext を作ると失敗する'] = { '例外': errors.length - n, '試した回数': z.made.length, 'Start.ready': z.ready }; await cx.close(); }

const line = Object.entries(all).slice(0, 2).map(([k, r]) => [k, { '操作の前に作らない': r['操作の前に作った AudioContext'] === 0 && r['作った時、操作と認められていた'], '最初のタップで鳴る': r['最初のタップで鳴らした音(5回)'].every(n => n === 1) && r['離してから出口で聞こえるまで(ms,最悪)'] < 1000, '一斉に鳴らない': r['長押しの間に止まったまま予約した音'] === 0 && !(r['離した瞬間に一斉に鳴った音'] > 1), '隠すと止まり、戻る': r['隠れている間'] === 'suspended' && r['隠れている間に予約した音'] === 0 && r['戻したあとのタップ'] === 'running', '中断から次のタップで戻る': r['割り込みが明けた、次のタップ'] === 'running' && r['次のタップで鳴った音（たまった分も含む）'] === 1 }]);
const out = { '確かめた物': `Chromium ${b.version()}＋本物の指入力(CDP)。iPad の実機と WebKit は未確認`, '音の部品': SND, '合否': Object.fromEntries(line), '例外と警告': errors, ...all };
fs.writeFileSync(path.join(ROOT, 'results/unlock.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1)); await b.close(); srv.close();
