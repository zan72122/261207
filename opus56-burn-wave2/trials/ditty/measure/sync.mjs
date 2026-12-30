// 指・音・絵・拍のずれ：実時間のブラウザで「さわった→鳴った→動いた」と「曲の拍と動物の上下」の時刻の差を測る。
// 使い方：node measure/sync.mjs <tap|play|scene|pose> [--big] [--lag 0.2] [--fix] ／ 何回かに分けて動かし、results/sync.json に書き足す。
//   tap＝(a)(b) さわる ／ play＝(c)(d) 連鎖と拍（出力の遅れを4通り） ／ scene＝(e) 場面の変わり目 ／ pose＝9匹の「いちばん下」が拍のどこか（時計を使わない確認）
//   --big＝iPad と同じ大きさで描く（この機械では重く、1コマが長い。機械のせいの分を見るため） ／ --fix＝下の FIX の書きかえをページの上だけで当てて測る（game/ の中は変えない）
//
// ==== 合格の線（測る前に決めた。あとから動かさない）====
// 1. 音：指が触れた時刻 → スピーカーから出る時刻が、最大 120ms。理由：0.1秒前後までの遅れなら「自分が鳴らした」と感じられる、という一般の目安。拍に寄せる待ちも、この中に入れて数える。
//    Bluetooth の遅れ（0.1〜0.2秒）は端末の側で決まり、ゲームでは縮められない。だから (a) の合否は、内蔵スピーカー相当（ブラウザの答える遅れのまま）で決める。
// 2. 絵：触れた時刻 → 動物の位置が変わった最初のコマを描き終えるまで、最大 50ms。理由：60コマの画面で3コマ。音より先に返るので、音が少しおくれても「さわれた」と分かる。
// 3. 拍と絵：いちばん下の時刻と、耳に届く拍の時刻の差が ±45ms 以内（真ん中の値と、5%・95% の値のすべて）。理由：放送の目安 ITU-R BT.1359 で、音が先に出るずれに気づき始めるのが約45ms。逆向き（絵が先）は約125ms まで気づきにくいが、拍に乗る動きなので厳しいほうにそろえる。
// 4. 連鎖・場面の変わり目：3 と同じ ±45ms（同じ「はねる」動きなので）。
// 機械のせいの分：コマ間隔が 60コマの画面（16.7ms）より長い分は、ゲームではなくこの機械のせい。小さい画面（400×300。計算は同じで、描く量だけ少ない）で測った値で合否を決め、--big の値はそのまま並べる。
import { open, serve } from './open.mjs'; import { chromium } from './browser.mjs'; import { ROOT, med, q } from './lib.mjs'; import { readFileSync, writeFileSync, existsSync } from 'fs'; import { execSync } from 'child_process';
const LINE = { sound: 120, picture: 50, beat: 45 }, V = 1000 / 60;
const has = k => process.argv.includes('--' + k), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, PART = process.argv[2] || 'tap', BIG = has('big'), FIXED = has('fix'), LAG = arg('lag', null), OUT = arg('out', ROOT + 'results/sync.json');

// ---- 直し方の案。[ファイル, 元の行の一部, 書きかえ]。元が見つからなければ、その場で止まる（ゲーム側が先に直っていたら、消してよい）----
const FIX = [
  // 1) 耳に届くまでの遅れを1か所で答える。baseLatency（音のかたまり1つ）＋outputLatency（端末の側）。答えない端末では 0
  ['music', 'const beat = () => { if (!started) return clock() * 1.6; const k = tickAt(clock());', 'const lag = () => ctx ? (ctx.outputLatency || 0) + (ctx.baseLatency || 0) : 0;\n  const beat = () => { if (!started) return clock() * 1.6; const h = clock() - lag(); if (old && h < t0) return max(0, old.beats + (h - old.t0) / old.spt / 4); const k = tickAt(h);'],
  ['music', 'function heard(f) { const now = clock() - (ctx && ctx.outputLatency || 0);', 'function heard(f) { const now = clock() - lag();'],
  // 2) 次の周は最大1.2秒先に予約される。その時刻が来るまでは、前の周の速さで拍を数える（場面で速さが変わるため）
  ['music', 'else { passNo++; if (jump)', 'else { old = { t0, spt, beats }; passNo++; if (jump)'],
  ['music', 'want = false, beats = 0;', 'want = false, beats = 0, old = null;'],
  ['music', 'jump = tail = null; more = []; beats = 0;', 'jump = tail = null; more = []; beats = 0; old = null;'],
  ['music', 'heard, beat, clock,', 'heard, beat, lag, clock,'],
  // 3) 場面の変わり目・連鎖で仲間がはねる時・線の光を、耳に届く時刻に合わせる。さわった動物（k===0）はすぐ動く
  ['game', 'beat = () => alive() ? Music.beat() : G.t * 1.8;', 'beat = () => alive() ? Music.beat() : G.t * 1.8, ear = () => now() - (alive() ? Music.lag() : 0);'],
  ['game', 'if (nextAt && now() >= nextAt.at)', 'if (nextAt && ear() >= nextAt.at)'],
  ['game', 'const c = G.chain, u = c.real ? Music.clock() - c.T0 : G.t - c.T0;', 'const c = G.chain, u = c.real ? Music.clock() - c.T0 : G.t - c.T0, v = c.real ? u - Music.lag() : u;'],
  ['game', 'if (!s.done && u >= s.at)', 'if (!s.done && (s.k ? v : u) >= s.at)'],
  ['game', 'l.e.pulse = u >= l.t0 && u <= l.t1 ? (l.flip ? 1 - (u - l.t0) / (l.t1 - l.t0) : (u - l.t0) / (l.t1 - l.t0)) : null;', 'l.e.pulse = v >= l.t0 && v <= l.t1 ? (l.flip ? 1 - (v - l.t0) / (l.t1 - l.t0) : (v - l.t0) / (l.t1 - l.t0)) : null;'],
  ['game', 'if (u > c.end)', 'if (v > c.end)'],
];

// ---- ページの中の記録係 ----
function recorder(L0) {
  const R = globalThis.__rec = { frames: [], clock: [], taps: [], starts: [], sings: [], heard: [], grids: [], next: [], marks: [], events: [] }, now = () => performance.now(); let tap = null, call = null, frame = null, L = L0;
  const d = Object.getOwnPropertyDescriptor(AudioContext.prototype, 'outputLatency'); Object.defineProperty(AudioContext.prototype, 'outputLatency', { configurable: true, get() { return L ?? d.get.call(this); } });
  R.setLag = v => { L = v; R.marks.push({ p: now(), L: v ?? Music.ctx.outputLatency }); };
  const s0 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (w = 0, ...a) { const ct = this.context.currentTime; R.starts.push({ w: Math.max(w, ct), ct, p: now(), tap: tap ? tap.i : -1, call }); return s0.call(this, w, ...a); };
  const raf = requestAnimationFrame; globalThis.requestAnimationFrame = f => raf(ms => { const u = frame = { ms, a: now(), y: {} }; try { f(ms); } finally { u.e = now(); frame = null; snap(u); R.frames.push(u); } });
  function snap(u) { const g = globalThis.__game; u.jump = {}; u.air = {}; if (!g) return; const G = g.Game.G; u.scene = G.scene; u.stage = G.stage; for (const a of g.Game.list) if (a.on) { u.jump[a.id] = a.jump; u.air[a.id] = a.air || 0; } if (G.chain) { u.T0 = G.chain.T0; u.links = G.chain.links.map(l => ({ t0: l.t0, t1: l.t1, k: l.e.pulse == null ? null : l.flip ? 1 - l.e.pulse : l.e.pulse })); } }
  addEventListener('pointerdown', e => { R.taps.push(tap = { i: R.taps.length, t: e.timeStamp, h: now(), n: R.frames.length, label: R.label, L: globalThis.Music && Music.ctx ? Music.ctx.outputLatency : null }); }, true);
  addEventListener('pointerdown', () => { if (tap) tap.he = now(); tap = null; });
  setInterval(() => { const c = globalThis.Music && Music.ctx; if (c) R.clock.push([now(), c.currentTime]); }, 4);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'pointerdown') R.events.push({ t: e.startTime, d: e.duration }); }).observe({ type: 'event', durationThreshold: 16 }); } catch { }
  R.hookMusic = () => {
    const grid = () => { const g = __mx(), k = R.grids.at(-1); if (!k || k.t0 !== g.t0 || k.spt !== g.spt || k.beats !== g.beats) R.grids.push({ ...g, from: k && k.beats === g.beats && k.pass === g.pass ? Music.clock() : g.t0 }); };
    const t0 = Music.tick; Music.tick = () => { t0(); if (Music.started) grid(); };
    const b0 = Music.beat; Music.beat = () => { const v = b0(); if (frame && frame.b === undefined && Music.started) { frame.b = v; frame.bp = now(); } return v; };
    for (const k of ['sing', 'fx', 'chime']) { const f = Music[k]; Music[k] = (...a) => { const c = { k, a: a.slice(0, 3), p: now(), tap: tap ? tap.i : -1, i: R.sings.length }, was = call; R.sings.push(c); call = c.i; try { return f(...a); } finally { call = was; } }; }
    const h0 = Music.heard; Music.heard = f => h0(e => { R.heard.push({ part: e.p, t: e.t, p: now() }); f(e); });
    const n0 = Music.next; Music.next = o => { const at = n0(o); R.next.push({ at, p: now(), from: __game.Game.G.scene }); return at; };
  };
  R.hookPuppet = () => { const f = Animals.draw; Animals.draw = (g, id, x, y, ...o) => { if (frame) frame.y[id] = y; return f(g, id, x, y, ...o); }; };
}
// ゲームの中の、外から見えない道具を、測る時だけ見えるようにする
const edit = (name, src) => {
  if (FIXED) for (const [f, a, b] of FIX) if (f === name) { if (src.split(a).length !== 2) throw Error(`書きかえる所が1つに決まらない：${name}「${a.slice(0, 60)}」`); src = src.replace(a, () => b); }
  if (name === 'puppet') return src + '\n;__rec.hookPuppet();';
  if (name === 'music') { const k = 'return { load, start,'; if (!src.includes(k)) throw Error('music.js の出口の形が変わった'); return src.replace(k, 'globalThis.__mx = () => ({ t0, spt, beats, pass: passNo }); ' + k) + '\n;__rec.hookMusic();'; }
  const k = 'return { G, list,'; if (!src.includes(k)) throw Error('game.js の出口の形が変わった'); return src.replace(k, `globalThis.__gx = { ${['advance', 'bridge', 'SEATS'].map(n => `${n}: typeof ${n} === 'undefined' ? null : ${n}`).join(', ')}, soil: () => { dirty = true; } }; ` + k);
};
async function start(lag = null) {
  const srv = await serve(), real = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), [w, h] = BIG ? [1366, 1024] : [400, 300], body = Object.fromEntries(['music', 'game', 'puppet'].map(n => [n, edit(n, readFileSync(ROOT + `game/js/${n}.js`, 'utf8'))]));
  const browser = { close: () => real.close(), async newContext(o) { const c = await real.newContext(o); await c.addInitScript(recorder, lag); for (const n in body) await c.route(`**/js/${n}.js`, r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: body[n] })); return c; } };
  const g = await open({ w, h, srv, browser }); g.version = real.version(); await g.wait(600); await label(g, 'はじめのひと触り'); await g.tap(0, 740); await g.page.waitForFunction(() => Music.started && !Music.todo && __game.Game.G.intro === 0, null, { timeout: 25000 }); await g.wait(500); return g;
}
const label = (g, s) => g.page.evaluate(s => { __rec.label = s; }, s);
// 9匹を席に着け、すずらんの橋で1つにつなぐ
const gather = g => g.page.evaluate(() => { const G = __game.Game.G; for (const id in G.animals) { const [x, y] = __gx.SEATS[id]; Object.assign(G.animals[id], { on: true, spot: -1, hop: 0, x, y }); Music.join(id, true); } __gx.soil(); for (let i = 0; i < 12; i++) __gx.bridge(); });
const take = g => g.page.evaluate(() => { const { setLag, hookMusic, hookPuppet, ...o } = __rec; return { ...o, late: Music.stats.late, L: Music.ctx.outputLatency, base: Music.ctx.baseLatency || .01 }; });

// ---- 時計を合わせる ----
// AudioContext の時計は、音のかたまり（約10ms）を計算するたびに飛び飛びに進む。時刻 t の音は「時計が t を越えた時に計算されたかたまり」の中にある。
// だから、その瞬間（i 番目の記録）を探して合わせる。機械が混むと音の時計は止まりながら進むので、全体を1本の線では合わせない。getOutputTimestamp() の答えともそろう（音のかたまり1つ分をふくむ）
function clocks(D) {
  const C = D.clock.filter((c, i) => c[1] > 0 && (!i || c[1] !== D.clock[i - 1][1])), B = D.base * 1000, after = (v, k) => { let a = 0, b = C.length - 1; while (a < b) { const m = a + b >> 1; if (C[m][k] <= v) a = m + 1; else b = m; } return a; };
  return { perf: t => { const c = C[after(t, 1)]; return c[0] - (c[1] - t) * 1000 + B; }, ctx: p => { const i = after(p, 0), c = C[i > 0 && C[i][0] > p ? i - 1 : i]; return c[1] + Math.min(0, (p - c[0] - B) / 1000); } };
}
// 耳に届いている拍。周の変わり目は、予約した時刻からではなく、その時刻が来てから新しい速さで数える
const trueBeat = (D, t) => { let g = D.grids[0]; for (const k of D.grids) if (k.from <= t) g = k; return { v: g.beats + (t - g.t0) / g.spt / 4, len: g.spt * 4000 }; };
const beatTime = (D, n) => { let r = null; for (let i = 0; i < D.grids.length; i++) { const g = D.grids[i], t = g.t0 + (n - g.beats) * 4 * g.spt, end = D.grids[i + 1] ? D.grids[i + 1].from : 1e9; if (t >= g.from - 1e-6 && t < end - 1e-6) r = t; } return r; };
const r1 = x => Math.round(x * 10) / 10, stat = a => a.length ? { 回数: a.length, 中央値: r1(med(a)), '95%': r1(q(a, .95)), 最大: r1(Math.max(...a)), 最小: r1(Math.min(...a)) } : { 回数: 0 };
const both = a => a.length ? { 回数: a.length, 中央値: r1(med(a)), '5%': r1(q(a, .05)), '95%': r1(q(a, .95)), 最小: r1(Math.min(...a)), 最大: r1(Math.max(...a)) } : { 回数: 0 };
const inside = (s, line) => s.回数 > 0 && Math.abs(s.中央値) <= line && Math.abs(s['5%']) <= line && Math.abs(s['95%']) <= line;
const machine = D => { const f = D.frames.slice(5), d = f.slice(1).map((x, i) => x.ms - f[i].ms), o = D.clock.filter(c => c[1] > 0).map(c => c[0] - c[1] * 1000); return { コマ間隔: stat(d), '1コマの計算と描画': stat(f.map(x => x.e - x.a)), 測る間に音の時計が遅れた分: r1(Math.min(...o.slice(-40)) - Math.min(...o.slice(0, 40))), 予約が間に合わなかった回数: D.late }; };

// ---- (a)(b) さわる ----
async function partTap() {
  const g = await start(LAG === null ? null : +LAG), P = g.page;
  await label(g, 'うさぎ'); for (let i = 0; i < (BIG ? 14 : 26); i++) { await g.tap((i % 3 - 1) * 14, 735 + i % 4 * 6, 0, 40); await g.wait(430 + i * 97 % 260); }
  const spots = await P.evaluate(() => { const H = World.HIDE[1], m = Flora.mush && Flora.mush[0]; return [['しげみ', H.x, H.y - 60 * H.s], ['木', 60, 200], ['きのこ', m ? m.x : -430, (m ? m.y : 620) - 20], ['地面', 300, 940], ['空', 600, 60]]; });
  for (let k = 0; k < 2; k++) for (const [n, x, y] of spots) { await label(g, n); await g.tap(x, y, 0, 40); await g.wait(310 + k * 90); }
  // 9匹それぞれ。連打（連鎖の最中のひと触り）も入る
  await gather(g); await g.wait(500); for (const id of ['bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock', 'mari']) { await label(g, '動物：' + id); const [x, y] = await P.evaluate(id => { const a = __game.Game.G.animals[id]; return [a.x, a.y - 60 * __game.Game.depth(a.y)]; }, id); await g.tap(x, y, 0, 40); await g.wait(470); }
  // 音そのものの立ち上がり：鳴り始めから、はじめの0.4秒でいちばん大きい所の半分（−6dB）に届くまで
  const rise = await P.evaluate(() => { const o = {}; for (const { id } of Tone.tasks) { if (!/^[a-z]+\d+$/.test(id)) continue; const w = Music.bufferOf(Music.ctx, id).getChannelData(0), n = Math.min(w.length, Tone.SR * .4 | 0); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(w[i])); let i = 0; while (i < n && Math.abs(w[i]) < m / 2) i++; (o[id.replace(/\d+/, '')] ||= []).push(i / Tone.SR * 1000); } return o; });
  const D = await take(g), err = g.errors.slice(), ver = g.version; await g.close(); const K = clocks(D), rows = [];
  for (const t of D.taps) {
    const st = D.starts.filter(s => s.tap === t.i).sort((a, b) => a.w - b.w)[0]; if (!st) { rows.push({ t, label: t.label, none: true }); continue; }
    const w = K.perf(st.w), L = t.L ?? D.L, r = { t, label: t.label, book: w - t.t, wait: (st.w - st.ct) * 1000, input: t.h - t.t, js: st.p - t.h, out: w + L * 1000 - t.t, out60: V + st.p - t.h + (st.w - st.ct) * 1000 + D.base * 1000 + L * 1000 };
    const f = D.frames.slice(t.n), id = t.label === 'うさぎ' ? 'mari' : (t.label || '').split('：')[1], base = D.frames[t.n - 1]; if (id && base && base.air[id] === 0) { const k = f.findIndex(u => u.y[id] < base.y[id] - 1); if (k >= 0 && k < 30) { r.nth = k + 1; r.pic = f[k].e - t.t; r.pic60 = t.he - t.h + V + (f[k].e - f[k].a); } }
    const ev = D.events.find(e => Math.abs(e.t - t.t) < 2); if (ev) r.paint = ev.d; rows.push(r);
  }
  const ok = rows.filter(r => !r.none && r.label !== 'はじめのひと触り'), first = rows.find(r => r.label === 'はじめのひと触り'), pic = ok.filter(r => r.pic !== undefined), OUTK = '触れた→スピーカーから出る（ブラウザの答える出力の遅れ込み）', O60 = '60コマの画面なら（入力待ち最大1コマ＋計算＋拍待ち＋音のかたまり1つ＋出力の遅れ）', PK = '触れた→動いたコマを描き終える', P60 = '60コマの画面なら（計算＋待ち最大1コマ＋描画）';
  const a = { 合格の線: `最大 ${LINE.sound}ms`, '触れた→予約した時刻': stat(ok.map(r => r.book)), うち拍に合わせる待ち: stat(ok.map(r => r.wait)), 'うち処理の遅れ（入力が届くまで）': stat(ok.map(r => r.input)), 'うち処理の遅れ（計算）': stat(ok.map(r => r.js)), [OUTK]: stat(ok.map(r => r.out)), [O60]: stat(ok.map(r => r.out60)), 出力の遅れ: r1(D.L * 1000), 鳴らなかった所: rows.filter(r => r.none).map(r => r.label), '音の立ち上がり（半分の大きさまで。上の値には入れていない）': Object.fromEntries(Object.entries(rise).map(([k, v]) => [k, r1(med(v))])), はじめのひと触り: first && !first.none ? r1(first.out) : '指を触れた時には鳴らさず、離した時に始まる' };
  a.合否 = a[OUTK].最大 <= LINE.sound ? '合格' : '不合格'; a['機械を除いた合否'] = a[O60].最大 <= LINE.sound ? '合格' : '不合格';
  const b = { 合格の線: `最大 ${LINE.picture}ms`, [PK]: stat(pic.map(r => r.pic)), 何コマ目に動いたか: stat(pic.map(r => r.nth)), [P60]: stat(pic.map(r => r.pic60)), '確かめ：ブラウザが答える、触れた→画面に出る（8ms刻み）': stat(ok.filter(r => r.paint).map(r => r.paint)) };
  b.合否 = b[PK].最大 <= LINE.picture ? '合格' : '不合格'; b['機械を除いた合否'] = b[P60].最大 <= LINE.picture && b.何コマ目に動いたか.最大 === 1 ? '合格' : '不合格';
  return { ver, err, 機械: machine(D), 'a さわった音': a, 'b さわった絵': b };
}

// ---- (c)(d) 連鎖と拍 ----
async function partPlay() {
  const g = await start(), P = g.page, lags = LAG !== null ? [+LAG] : [null, .02, .1, .2], out = {}; await gather(g); await g.wait(700);
  for (const L of lags) { await P.evaluate(L => __rec.setLag(L), L); await g.wait(300); const end = Date.now() + (lags.length > 1 ? 8200 : 20000); let k = 0; while (Date.now() < end) { const id = ['mari', 'vln', 'bass'][k++ % 3], [x, y] = await P.evaluate(id => { const a = __game.Game.G.animals[id]; return [a.x, a.y - 60 * __game.Game.depth(a.y)]; }, id); await g.tap(x, y, 0, 40); await P.waitForFunction(() => !__game.Game.G.chain, null, { timeout: 8000 }).catch(() => { }); await g.wait(420); } }
  const D = await take(g), err = g.errors.slice(), ver = g.version; await g.close(); const K = clocks(D);
  D.marks.forEach((m, mi) => { const a = m.p + 250, b = D.marks[mi + 1] ? D.marks[mi + 1].p : 1e18, Lm = m.L * 1000, F = D.frames.filter(f => f.a > a && f.a < b && f.b !== undefined), hop = [], hopE = [], line = [], hit = [], low = [], lowE = [], all = [];
    // 連鎖：2匹目からの、鳴る時刻と、はねる最初のコマ・光が着く時刻
    for (const s of D.sings) { if (s.k !== 'sing' || s.tap >= 0 || s.p < a || s.p > b - 600) continue; const st = D.starts.filter(x => x.call === s.i).sort((x, y) => x.w - y.w)[0]; if (!st) continue; const snd = K.perf(st.w) + Lm, id = s.a[0]; let f = null; for (let i = 1; i < F.length; i++) if (F[i].a > snd - 500 && F[i].a < snd + 300 && F[i].jump[id] > (F[i - 1].jump[id] ?? 9) + .02) { f = F[i]; break; } if (f) { hop.push(f.a - snd); hopE.push(f.e - snd); }
      let best = null; for (const u of F) if (u.links && Math.abs(u.a - snd) < 700) for (const l of u.links) if (l.k !== null && Math.abs(u.T0 + l.t1 - st.w) < .004 && l.k > .3) best = u.a + (1 - l.k) * (l.t1 - l.t0) * 1000; if (best !== null) line.push(best - snd); }
    for (const h of D.heard) if (h.p > a && h.p < b) hit.push(h.p - K.perf(h.t) - Lm);
    // 拍：描いた拍が整数（＝いちばん下）になる瞬間を、前後のコマから求める
    for (let i = 1; i < F.length; i++) { const x = F[i - 1], y = F[i], n = Math.ceil(x.b), t = trueBeat(D, K.ctx(y.bp) - m.L); all.push((t.v - y.b) * t.len); if (y.b >= n && n > x.b && y.b - x.b < .5) { const T = beatTime(D, n); if (T === null) continue; const u = (n - x.b) / (y.b - x.b), snd = K.perf(T) + Lm, c = n - x.b < y.b - n ? x : y; low.push(x.bp + (y.bp - x.bp) * u - snd); lowE.push(c.e - snd); } }
    const HK = '音→はねる最初のコマ（＋は絵がおくれ、−は絵が先）', BK = '拍の音→いちばん下（＋は絵がおくれ、−は絵が先）', c = { 合格の線: `±${LINE.beat}ms`, [HK]: both(hop), '同じく、描き終わりまで（この機械の描画時間込み）': both(hopE), '音→線の光が着く': both(line), '音→楽器をたたく動き': both(hit) }, d = { 合格の線: `±${LINE.beat}ms`, [BK]: both(low), '同じく、いちばん下に近いコマの描き終わり（この機械の描画時間込み）': both(lowE), 全部のコマでのずれ: both(all) };
    c.合否 = inside(c[HK], LINE.beat) && inside(c['音→線の光が着く'], LINE.beat) && inside(c['音→楽器をたたく動き'], LINE.beat) ? '合格' : '不合格'; d.合否 = inside(d[BK], LINE.beat) ? '合格' : '不合格';
    out[lags[mi] === null ? `ブラウザのまま（${r1(Lm)}ms）` : `${m.L}秒`] = { 'c 連鎖': c, 'd 拍と上下': d }; });
  return { ver, err, 機械: machine(D), 出力の遅れごと: out };
}

// ---- (e) 場面の変わり目 ----
async function partScene() {
  const g = await start(LAG === null ? null : +LAG), P = g.page, rows = [], N = BIG ? 3 : 4; await gather(g);
  for (let i = 0; i < N; i++) { await P.waitForFunction(() => __game.Game.G.scene > 2 || World.get(__game.Game.G.scene + 1, 6), null, { timeout: 15000, polling: 30 }).catch(() => { }); await g.wait(700); const s = await P.evaluate(() => { __gx.advance(); return __game.Game.G.scene; }); await P.waitForFunction(s => __game.Game.G.scene !== s || __game.Game.G.stage !== 'play', s, { timeout: 15000 }); } await g.wait(500);
  const D = await take(g), err = g.errors.slice(), ver = g.version, Lm = (LAG === null ? D.L : +LAG) * 1000, KEY = '音→絵（＋は絵がおくれ、−は絵が先）'; await g.close(); const K = clocks(D);
  for (const x of D.next) { const c = K.ctx(x.p), was = D.grids.filter(j => j.from <= c).at(-1), head = D.grids.find(k => was && k.pass > was.pass && k.t0 > c), i = D.frames.findIndex(f => f.a > x.p && (f.scene !== x.from || f.stage !== 'play')); if (!head || i < 0) continue; const f = D.frames[i], snd = K.perf(head.t0) + Lm; rows.push({ 場面: f.stage === 'play' ? `${x.from}→${f.scene}` : '山場の始まり', [KEY]: r1(f.a - snd), 描き終わりまで: r1(f.e - snd), 約束した時刻と実際の周の頭の差: r1((x.at - head.t0) * 1000), 直前のコマ間隔: r1(f.ms - D.frames[i - 1].ms) }); }
  const v = rows.map(r => r[KEY]); return { ver, err, 機械: machine(D), 'e 場面の変わり目': { 合格の線: `±${LINE.beat}ms`, 出力の遅れ: r1(Lm), まとめ: both(v), 場面ごと: rows, 合否: v.length >= N && v.every(x => Math.abs(x) <= LINE.beat) ? '合格' : '不合格' } };
}

// ---- 9匹の「いちばん下」は、本当に拍の頭か（拍を少しずつ進めて、部品の高さの平均を見る。時計は使わない）----
async function partPose() {
  const g = await start(), r = await g.page.evaluate(() => { const c = U.cv(500, 500), x = c.getContext('2d'), d0 = CanvasRenderingContext2D.prototype.drawImage, o = {}; let sum = 0, n = 0; CanvasRenderingContext2D.prototype.drawImage = function (...a) { if (this === x) { sum += this.getTransform().f; n++; } return d0.apply(this, a); };
    for (const id in Animals.all) { const y = []; for (let i = 0; i < 128; i++) { sum = n = 0; x.setTransform(1, 0, 0, 1, 250, 450); Animals.draw(x, id, 0, 0, .8, { t: 1, beat: 8 + i / 32, hit: 0, n: 0, side: 1, m: 72, sus: 0, lift: 0, happy: 0, blink: 0, look: 0, solo: 0 }); y.push(sum / n); } const lo = Math.max(...y), hi = Math.min(...y), at = y.map((v, i) => [v, i]).filter(([v, i]) => v >= y[(i + 127) % 128] && v > y[(i + 1) % 128] && v > hi + (lo - hi) * .7).map(([, i]) => i / 32); o[id] = { 上下の幅: +(lo - hi).toFixed(2), いちばん下の拍: at }; } CanvasRenderingContext2D.prototype.drawImage = d0; return o; });
  const err = g.errors.slice(), ver = g.version; await g.close(); return { ver, err, 'いちばん下が来る拍（0〜4拍で調べた。整数なら拍の頭）': r };
}

const hash = f => execSync(`sha256sum "${ROOT}game/js/${f}.js"`).toString().slice(0, 12), seal = { 'music.js': hash('music'), 'game.js': hash('game'), 'main.js': hash('main') };
const { ver, err, ...body } = await { tap: partTap, play: partPlay, scene: partScene, pose: partPose }[PART]();
const J = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}, key = PART + (BIG ? '_big' : '') + (LAG !== null ? '_lag' + LAG : '') + (FIXED ? '_fix' : '');
J.道具 = `Chromium ${ver}（画面なし、実時間）`; J.測定 ||= {}; J.測定[key] = { 測った時刻: new Date().toISOString(), 画面: BIG ? '1366×1024' : '400×300', 測ったファイルの印: seal, 直しを当てたか: FIXED, エラー: err, ...body }; writeFileSync(OUT, JSON.stringify(J, null, 1) + '\n'); console.log(key, JSON.stringify(J.測定[key], null, 1));
