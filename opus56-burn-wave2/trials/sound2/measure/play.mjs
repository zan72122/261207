/* 本物の指入力で、朝から次の周の始まりまで遊び切れるかの検査。
 * tools/slot.sh node measure/play.mjs [型 …] [--seed 1,2] [--photo 置き場所] [--limit 秒] [--rounds 周] → results/play.json（型と種ごとに書き足す）
 * 触るのは CDP の Input.dispatchTouchEvent だけ。Rules は読むだけで、直接は進めない。
 * 時計：ゲームは Game.step(1/60) で早送りし、指の受け取り（input.js）と手の合図（hint.js）の時計もゲームの時間に合わせる。
 * 音（AudioContext）だけは本当の時間で動くので、合奏の音と絵の同期はここでは確かめられない。 */
import fs from 'node:fs'; import path from 'node:path'; import { open, ROOT } from '../tools/lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const LIMIT = +arg('limit', 1500), PHOTO = arg('photo', null), ROUNDS = +arg('rounds', 1), ONLY = arg('views', ''), SEEDS = String(arg('seed', '1')).split(',').map(Number), OUT = path.join(ROOT, 'results/play.json');
const rng = s => { let a = s * 2654435761 | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const r1 = x => Math.round(x * 10) / 10, NAMES = ['朝', '夕方', '夜', '大団円と片付け'], IDS = ['wood', 'metal', 'water', 'paper', 'glass', 'drum', 'rubber', 'beans'];

/* ---- ページの中 ---- */
function clockwork() {   // 読み込みより前に入れる
  let t = 0, seq = 1e6; const jobs = new Map(), raf = [], real = { st: window.setTimeout, si: window.setInterval, ct: window.clearTimeout, ci: window.clearInterval };
  performance.now = () => t; window.requestAnimationFrame = f => (raf.push(f), raf.length);
  const mine = () => /\/js\/input\.js/.test(new Error().stack);   // 音の見張り（start.js）は本当の時間のまま
  window.setTimeout = (f, ms, ...a) => { if (!mine()) return real.st.call(window, f, ms, ...a); jobs.set(++seq, { at: t + (ms || 0), f }); return seq; };
  window.setInterval = (f, ms, ...a) => { if (!mine()) return real.si.call(window, f, ms, ...a); jobs.set(++seq, { at: t + ms, f, every: ms }); return seq; };
  window.clearTimeout = k => jobs.delete(k) || real.ct.call(window, k); window.clearInterval = k => jobs.delete(k) || real.ci.call(window, k);
  window.CLOCK = ms => { t += ms; for (const [k, j] of [...jobs]) if (j.at <= t && jobs.has(k)) { if (j.every) j.at = t + j.every; else jobs.delete(k); try { j.f(); } catch (e) { real.st.call(window, () => { throw e; }); } } for (const f of raf.splice(0)) f(t); };
}
async function spy() {   // 見るだけの仕掛け。遊びの中身は変えない
  const G = Game, src = await (await fetch('js/main.js')).text(), WAIT = eval('(' + src.match(/const WAIT = (\{.*?\});/)[1] + ')'), MORNING = eval('(' + src.match(/const MORNING = (\{.*?\});/)[1] + ')');
  const S = window.SPY = { ev: [], got: [], hint: null, bad: {}, last: {}, curve: [], n: 0, joinWhileHeld: 0, jarMax: 0 };
  for (const k of Object.keys(G.ON)) { const f = G.ON[k]; G.ON[k] = e => { if (k === 'join' && G.toys[e.id].drag) S.joinWhileHeld++; S.ev.push({ ...e, t: +G.T.toFixed(2) }); if (k === 'hint') S.hint = { ...e, at: G.T, p: null }; if (k === 'hintOff') S.hint = null; f(e); }; }
  for (const k of ['tap', 'sky', 'grab', 'drop']) { const f = G.hands[k]; G.hands[k] = (...a) => { const v = f(...a); S.got.push(k === 'sky' ? ['sky'] : [k, a[0], k === 'grab' ? !!v : undefined]); return v; }; }
  for (const k of ['tap', 'drag', 'sky']) { const f = Hint[k]; Hint[k] = (...a) => { if (S.hint) S.hint.p = a; f(...a); }; }
  const flag = (k, v) => { const b = S.bad[k] ||= { 回数: 0, 例: [] }; b.回数++; if (b.例.length < 4) b.例.push({ 秒: +G.T.toFixed(1), 段階: G.R.stage, ...v }); };
  const still = {}; let stageAt = 0, stageWas = 0;
  function look() {   // 0.5秒ごと：取り残し・重なり・決まりと絵の食い違い
    const R = G.R, calm = []; if (R.stage !== stageWas) { stageWas = R.stage; stageAt = G.T; } const moving = G.T - stageAt < 2;   // 段階の変わり目は、みんなが動く途中
    for (const id of G.IDS) {
      const t = G.toys[id], q = R.toys[id], quiet = t.show && !t.hop && !t.drag; still[id] = quiet ? (still[id] || 0) + 1 : 0;
      if (still[id] < 3) continue; calm.push(id);
      if (t.pad !== q.pad) flag('決まりと絵で、乗っている場所が違う', { id, 絵: t.pad, 決まり: q.pad });
      const home = (R.stage ? WAIT : MORNING)[id]; if (t.pad == null && !S.going && !moving && Math.hypot(t.x - home[0], t.z - home[1]) > .25) flag('置き場所でも舞台でもない所に取り残し', { id, x: +t.x.toFixed(2), z: +t.z.toFixed(2) });
      if (q.awake && t.wakeTo !== 1 && !S.going) flag('決まりでは起きたのに、絵が眠ったまま', { id });
      if (R.stage === 2 && t.pad == null && !S.going) flag('夜なのに舞台に乗っていない', { id });
      const p = GL.project([t.x, t.y + Toy.all[id].h * .5, t.z]); if (p[0] < 10 || p[0] > GL.size[0] - 10 || p[1] < 10 || p[1] > GL.size[1] - 10) flag('画面の外にいる', { id, px: p.map(Math.round) });
    }
    for (const id of G.IDS) if (R.toys[id].out && !G.toys[id].show) { still['_' + id] = (still['_' + id] || 0) + 1; if (still['_' + id] > 12 && !S.going) flag('箱から出たはずなのに見えない', { id }); } else still['_' + id] = 0;
    for (let i = 0; i < calm.length; i++) for (let j = 0; j < i; j++) { const a = G.toys[calm[i]], b = G.toys[calm[j]], d = Math.hypot(a.x - b.x, a.z - b.z); if (d < (Toy.all[a.id].r + Toy.all[b.id].r) * .75) flag(S.going ? '片付けの間に、2つが重なっている' : '2つが重なっている', { ids: [a.id, b.id], 間: +d.toFixed(2) }); }
    if (R.stage === 0 && Math.abs(Jar.count - R.jar) > 3 && !S.going) flag('びんの見た目の数と、決まりの数が3つ以上違う', { 見た目: Jar.count, 決まり: R.jar });
  }
  const no = () => {}; S.see = () => { const k = ['draw', 'ball', 'spark', 'end'], o = k.map(n => GL[n]); k.forEach(n => { GL[n] = no; }); try { G.draw(); } finally { k.forEach((n, i) => { GL[n] = o[i]; }); } };   // カメラと合図だけを進める（絵の具は使わない）
  S.go = n => {
    for (let i = 0; i < n; i++) {
      CLOCK(1000 / 60); G.step(1 / 60); S.n++; S.jarMax = Math.max(S.jarMax, Jar.count);
      if (S.ev.length) { const e = S.ev[S.ev.length - 1]; if (e.type === 'home') S.going = true; if (e.type === 'next') S.going = false; }
      if (S.n % 30 === 0) look(); if (S.n % 300 === 0) S.curve.push([Math.round(G.T), G.R.stage, G.R.jar, Jar.count, G.R.lamps, G.R.stars]);
    }
    S.see(); const R = G.R, ev = S.ev.splice(0), got = S.got.splice(0), h = S.hint;
    return { T: G.T, stage: R.stage, round: G.round, busy: R.busy, concert: R.concert, jar: R.jar, seen: Jar.count, lamps: R.lamps, stars: R.stars, charge: R.charge, ev, got, hint: h && h.p ? { kind: h.kind, id: h.id, p: h.p, age: G.T - h.at } : null, size: GL.size, ready: Start.ready, fingers: Input.count, toys: G.IDS.map(id => { const t = G.toys[id], p = GL.project([t.x, t.y + Toy.all[id].h * .5, t.z]); return { id, x: p[0], y: p[1], show: !!t.show, ok: !!t.show && !t.hop, awake: R.toys[id].awake, pad: t.pad, drag: !!t.drag, taps: R.toys[id].taps }; }), pads: Array.from({ length: 8 }, (_, i) => GL.project(Stage.pad(i, G.W.spin, G.W.rise)).slice(0, 2)) };
  };
}

/* ---- 遊び方の型。1つの動きを終えたら、次までの秒数を返す ---- */
const KIDS = {
  futsu: { ja: 'ふつうの子（1〜2秒に1回。合図が出たら、その通りにする）', async act(c) {
    const s = c.s, h = s.hint; if (h && h.age > 1) return await c.follow(h), 1 + c.r();
    if (c.pause > 0) { c.pause--; return .5; } if (c.r() < .07) c.pause = 12;                     // ときどき手を止めて、画面を見る
    const l = s.toys.filter(t => t.ok), z = l.filter(t => !t.awake); if (l.length) await c.tap(z.length && c.r() < .65 ? c.any(z) : c.any(l)); return .8 + c.r(); } },
  hitotsu: { ja: '1つの物だけ連打する子（毎秒6〜8回）', async act(c) { const t = c.s.toys.find(t => t.id === 'wood'); if (t.show) c.spot = t; await c.tap(c.spot || { x: 420, y: 560 }, .05); return .07 + c.r() * .05; } },
  hikanai: { ja: '引っぱらない子（夕方も夜も、触るだけ）', async act(c) { const h = c.s.hint, l = c.s.toys.filter(t => t.ok); if (l.length) await c.tap(h && h.id && c.r() < .5 ? c.s.toys.find(t => t.id === h.id) : c.any(l)); return .7 + c.r() * .9; } },
  nihon: { ja: '2本指でばんばん叩く子（毎秒3〜4回。ねらわず、指も少しずれる）', async act(c) {
    const l = c.s.toys.filter(t => t.show), at = () => { const t = l.length && c.r() < .75 ? c.any(l) : { x: 200 + c.r() * 800, y: 250 + c.r() * 450 }; return [t.x + (c.r() - .5) * 70, t.y + (c.r() - .5) * 70]; };
    const a = at(), b = at(); await c.down([1, ...a], [2, ...b]); await c.wait(.06); if (c.r() < .3) { await c.move([1, a[0] + (c.r() - .5) * 60, a[1] + (c.r() - .5) * 60], [2, b[0] + (c.r() - .5) * 60, b[1] + (c.r() - .5) * 60]); await c.wait(.05); } await c.up(); return .13 + c.r() * .12; } },
  noseoroshi: { ja: '舞台に乗せたり下ろしたりばかりする子', async act(c) {
    const s = c.s; if (s.stage !== 1) { const l = s.toys.filter(t => t.ok), z = l.filter(t => !t.awake); if (l.length) await c.tap(c.any(z.length ? z : l)); return .8 + c.r() * .8; }
    const l = s.toys.filter(t => t.ok); if (!l.length) return .3; const t = c.any(l), on = t.pad != null, to = on ? [c.r() < .5 ? 130 + c.r() * 120 : 950 + c.r() * 120, 420 + c.r() * 330] : [470 + c.r() * 260, 330 + c.r() * 130]; c.moves[on ? '下ろす' : '乗せる']++;
    await c.drag([t.x, t.y], to, .5 + c.r() * .6); return .3 + c.r() * .5; } },
  nazoru: { ja: '指を離さずに、画面じゅうをなぞる子（3〜8秒ずつ。夕方は、最初に触れた子を運んでしまう）', async act(c) {
    const p = () => [150 + c.r() * 900, 120 + c.r() * 640], q = c.r() < .5 ? c.any(c.s.toys) : null; let [x, y] = q && q.show ? [q.x, q.y] : p(); await c.down([1, x, y]);
    for (let left = 3 + c.r() * 5; left > 0;) { const [tx, ty] = p(), n = Math.max(3, Math.round(Math.hypot(tx - x, ty - y) / 45)); for (let i = 1; i <= n; i++) { await c.move([1, x + (tx - x) * i / n, y + (ty - y) * i / n]); await c.wait(.05); } left -= n * .05; x = tx; y = ty; }
    await c.up(); return .2 + c.r() * .6; } },
  hanasanai: { ja: 'つかんだまま放さない子（6〜14秒持ち続ける。ほかの指は使わない）', async act(c) {
    const s = c.s, l = s.toys.filter(t => t.ok); if (!l.length) return .3; if (s.stage !== 1) { await c.tap(c.any(l)); return .8 + c.r() * .8; }
    const t = c.any(l); await c.down([1, t.x, t.y]); const till = c.s.T + 6 + c.r() * 8; let a = 0; while (c.s.T < till && c.s.round < ROUNDS) { a += .35; await c.move([1, 597 + Math.cos(a) * 330, 470 + Math.sin(a) * 150]); await c.wait(.12); } await c.up(); return .4 + c.r(); } },
};

async function play(kid, seed) {
  const o = await open(`index.html?hold=1&seed=${seed}&round=0`, { gl: true, touch: true }), warns = [], started = Date.now();
  o.page.on('console', m => m.type() === 'warning' && warns.push(m.text())); o.errors.length = 0; await o.ctx.addInitScript(clockwork); await o.page.reload(); await o.page.evaluate(spy);
  const cdp = await o.ctx.newCDPSession(o.page), r = rng(seed * 97 + kid.length), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  let pts = []; const pt = ([id, x, y]) => ({ id, x: Math.max(1, Math.min(1192, x)), y: Math.max(1, Math.min(832, y)), radiusX: 18, radiusY: 18, force: .5 });
  const L = { 触れた指: 0, 鳴った: 0, 空や床: 0, つかんだ: 0, 離した: 0, ねらい通り: 0, ねらい違い: 0, 違いの例: [], 合図: { tap: 0, drag: 0, sky: 0 }, 従った合図: { tap: 0, drag: 0, sky: 0 }, 従って届いた: { tap: 0, drag: 0, sky: 0 }, 届かない例: [] };
  const ev = [], marks = [], chains = [0, 1, 2].map(() => Array(8).fill(0)); let shot = 0;
  const c = {
    r, s: null, moves: { 乗せる: 0, 下ろす: 0 }, pause: 0, any: a => a[Math.floor(r() * a.length)],
    async wait(sec) { let n = Math.max(1, Math.round(sec * 60)), got = []; while (n > 0) { const k = Math.min(30, n); n -= k; const s = c.s = await o.page.evaluate(n => SPY.go(n), k); got.push(...s.got); for (const e of s.ev) { ev.push(e); note(e); } if (PHOTO) await camera(); } c.s.got = got; for (const g of got) { if (g[0] === 'tap') L.鳴った++; if (g[0] === 'sky') L.空や床++; if (g[0] === 'grab' && g[2]) L.つかんだ++; if (g[0] === 'drop') L.離した++; } return c.s; },
    async down(...a) { L.触れた指 += a.length; pts = a.map(pt); await send('touchStart', pts); }, async move(...a) { pts = a.map(pt); await send('touchMove', pts); }, async up() { pts = []; await send('touchEnd', []); },
    async tap(t, hold = .1) { const x = t.x + (r() - .5) * 24, y = t.y + (r() - .5) * 24; await c.down([1, x, y]); const s = await c.wait(hold); await c.up(); const g = s.got.find(g => g[0] === 'tap'); if (!t.id) return; if (g && g[1] === t.id) L.ねらい通り++; else { L.ねらい違い++; if (L.違いの例.length < 8) L.違いの例.push({ 秒: r1(s.T), 段階: s.stage, ねらい: t.id, 鳴った: g ? g[1] : null, x: Math.round(x), y: Math.round(y) }); } },
    async drag(a, b, sec) { await c.down([1, ...a]); await c.wait(.12); const n = Math.max(4, Math.round(sec / .05)); let got = c.s.got; for (let i = 1; i <= n; i++) { const k = i / n, e = k * k * (3 - 2 * k); await c.move([1, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]); await c.wait(.05); got = got.concat(c.s.got); } await c.wait(.15); await c.up(); await c.wait(.5); return got.concat(c.s.got); },
    async follow(h) { L.従った合図[h.kind]++; const from = ev.length; let ok = false; if (h.kind === 'tap') { await c.down([1, h.p[0], h.p[1]]); const s = await c.wait(.1); await c.up(); ok = s.got.some(g => g[0] === 'tap' && g[1] === h.id); h.鳴った = (s.got.find(g => g[0] === 'tap') || [])[1] ?? null; } else { await c.drag(h.p.slice(0, 2), h.p.slice(2), 1.4); ok = h.kind === 'sky' ? c.s.stage === 2 : ev.slice(from).some(e => e.type === 'join' && e.id === h.id); } if (ok) L.従って届いた[h.kind]++; else if (L.届かない例.length < 6) L.届かない例.push({ 秒: r1(c.s.T), 段階: c.s.stage, ...h, p: h.p.map(Math.round), 起きた事: ev.slice(from).map(e => e.type + (e.id ? ':' + e.id : '')).join(' ') }); },
  };
  let state = { jar: 0 }; const note = e => {
    if (e.type === 'hint') L.合図[e.kind]++; if (e.type === 'bead' && e.path) { const st = e.to === 'jar' ? 0 : e.to === 'lamp' ? 1 : 2; chains[st][e.path.length]++; }
    if (e.type === 'stage' && e.n || e.type === 'finale' || e.type === 'next') marks.push(e.t);
  };
  const views = [['1朝_始まり', s => s.T > 3], ['2朝_連鎖', s => s.stage === 0 && s.toys.filter(t => t.awake).length >= 3 && s.ev.some(e => e.type === 'bead' && e.path.length >= 2), .35], ['3朝_箱が開く', () => ev.filter(e => e.type === 'out').length >= 2, 1.1], ['4朝_全員起きた', s => s.stage === 0 && s.toys.every(t => t.awake)], ['5夕方_引っぱる合図', s => s.stage === 1 && s.hint && s.hint.kind === 'drag' && s.hint.age > 1.2], ['6夕方_運んでいる', s => s.stage === 1 && s.toys.some(t => t.drag)], ['7夕方_電球が半分', s => s.lamps >= 8], ['8夕方_合奏', s => s.concert > .4], ['9夜_花火', s => s.stage === 2 && s.stars >= 4 && s.ev.some(e => e.type === 'bead'), 1.35], ['10夜_星が20', s => s.stars >= 20], ['11大団円', () => ev.some(e => e.type === 'finale'), 1.4], ['12片付け', () => ev.some(e => e.type === 'home'), 1.6], ['13次の周', s => s.round === 1 && ev.filter(e => e.type === 'out').length >= 5, 2]];
  let hot = false; async function camera() { if (hot || shot >= views.length) return; if (ONLY && !ONLY.split(',').some(k => views[shot][0].startsWith(k))) { shot++; return; } const v = views[shot]; if (!v[1](c.s)) { const later = views.findIndex((w, i) => i > shot && w[1](c.s) && i >= shot + 2); if (later > 0) shot = later; else return; } hot = true; const w = views[shot++]; if (w[2]) { const s = await o.page.evaluate(n => SPY.go(n), Math.round(w[2] * 60)); for (const e of s.ev) { ev.push(e); note(e); } c.s = { ...s, got: [] }; } await o.page.evaluate(() => Game.draw()); fs.mkdirSync(PHOTO, { recursive: true }); await o.page.screenshot({ path: path.join(PHOTO, `${kid}_${w[0]}.png`) }); hot = false; }
  await c.wait(.5); let crash = null;
  try { while (c.s.round < ROUNDS && c.s.T < LIMIT * ROUNDS) { const w = await KIDS[kid].act(c); await c.wait(w); } if (c.s.round >= ROUNDS) { if (PHOTO) await c.wait(6); else await c.wait(4); } } catch (e) { crash = String(e.stack || e); }
  if (pts.length) await c.up(); const end = await o.page.evaluate(() => ({ bad: SPY.bad, curve: SPY.curve, held: SPY.joinWhileHeld, jarMax: SPY.jarMax, stuck: Start.ms, busy: Fx.busy }));
  const at = [0, ...marks], done = ev.some(e => e.type === 'next'), first = k => ev.find(e => e.type === k), n = k => ev.filter(e => e.type === k).length, tail = done ? ev.findIndex(e => e.type === 'next') : ev.length, laps = ev.filter(e => e.type === 'next').map(e => e.t);
  const res = { 型: KIDS[kid].ja, 種: seed, 次の周まで行けた: done, 止まった所: done ? null : { 秒: r1(c.s.T), 段階: c.s.stage, びん: c.s.jar, 電球: c.s.lamps, 星: c.s.stars }, 段階ごとの秒: Object.fromEntries(NAMES.map((k, i) => [k, at[i + 1] == null ? null : r1(at[i + 1] - at[i])])), 一周の秒: done ? r1(marks[3]) : null, ...(ROUNDS > 1 ? { 頼んだ周: ROUNDS, 遊べた周: laps.length, 周ごとの秒: laps.map((t, i) => r1(t - (laps[i - 1] || 0))), 周ごとの段階の秒: laps.map((_, i) => [0, 1, 2, 3].map(k => r1(marks[i * 4 + k] - (marks[i * 4 + k - 1] || 0)))) } : {}),
    次の周の始まり: done ? { 周: c.s.round, 段階: c.s.stage, びん: c.s.jar, 電球: c.s.lamps, 星: c.s.stars, 箱から出た: n('out') - ev.slice(0, tail).filter(e => e.type === 'out').length } : null, ...L, 乗せ下ろし: c.moves,
    ビーズの組: n('bead'), びんの見た目の最大: end.jarMax, 電球: ev.slice(0, tail).filter(e => e.type === 'lamp').length, 星: ev.slice(0, tail).filter(e => e.type === 'star').length, 起きた: ev.slice(0, tail).filter(e => e.type === 'wake').length, 乗った: n('join'), 降りた: n('leave'),
    連鎖: Object.fromEntries(['朝', '夕方'].map((k, i) => [k, { 長さごとの回数: chains[i], 最長: chains[i].reduce((m, v, j) => v ? j : m, 0) }])), つかんでいる子が自分で舞台へ跳んだ: end.held, おかしな様子: end.bad, エラー: o.errors, 警告: warns, 検査の失敗: crash, 音の仕組み: end.stuck, 移り変わり: { 見出し: ['秒', '段階', 'びん（決まり）', 'びん（見た目）', '電球', '星'], 値: end.curve }, 実時間の秒: r1((Date.now() - started) / 1000) };
  await o.close(); return res;
}

const want = process.argv.slice(2).filter((a, i, l) => KIDS[a] && !/^--/.test(l[i - 1] || '')), kids = want.length ? want : Object.keys(KIDS);
for (const seed of SEEDS) for (const kid of kids) {
  const v = await play(kid, seed), all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { 項目: {} };
  all.作った時刻 = new Date().toISOString(); all.方法 = 'Playwright の Chromium（1194×834）に CDP Input.dispatchTouchEvent で本物の指入力を送り、Game.step(1/60) で早送り。iPad の実機ではない。音の時計だけは実時間'; all.項目[`${kid}#${seed}${ROUNDS > 1 ? `×${ROUNDS}周` : ''}`] = v; fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
  console.log(v.次の周まで行けた ? '○' : '×', kid, seed, JSON.stringify({ ...v, 移り変わり: undefined, 音の仕組み: undefined }));
}
