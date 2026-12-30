// 遊びの進み方：5歳児の遊び方を11種類まねて、2回目の音楽会まで進めるか・どのくらいで進むかを測る。
// 使い方：node measure/play.mjs [--only ていねい,連打] [--seed 1] [--noaudio] [--noreal] [--stub <代役.js>] [--out 名前.json]
// 早送りは、にせの AudioContext（時計だけが進む）を step と一緒に進める。曲の切れ目を待つ時間も本番と同じに数えられる。--noaudio なら Game の時計だけで進める。
import { open, serve } from './open.mjs'; import { chromium } from './browser.mjs'; import { save } from './lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] ?? true); }, has = k => process.argv.includes('--' + k);
const KIDS = ['ていねい', 'ゆっくり', '連打', '三本指', 'なぞる', '運ぶ', 'ときどき', '放置', '空と地面', '手を置く', 'まぜこぜ'], ONLY = arg('only', '') ? arg('only').split(',') : KIDS, SEED = +arg('seed', 1), STUB = arg('stub', ''), AUDIO = !has('noaudio');
const LIMIT = { 放置: 600, ときどき: 2400, 手を置く: 600, 空と地面: 900 }, MAXT = 1500; // ゲームの中の秒数。ここまで来ても2回目が終わらなければ打ち切る

// 時計だけのにせの音声。音は出ない
const FAKE = `(() => { let s = ${SEED} * 7919 + 1; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
if (!${AUDIO}) return; const P = v => ({ value: v, setValueAtTime() { }, setTargetAtTime() { }, linearRampToValueAtTime() { }, exponentialRampToValueAtTime() { }, cancelScheduledValues() { } }), N = o => ({ connect: n => n, disconnect() { }, ...o });
globalThis.AudioContext = globalThis.webkitAudioContext = class { constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 44100; this.outputLatency = 0; this.destination = N(); globalThis.__fake = this; } resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); }
createGain() { return N({ gain: P(1) }); } createWaveShaper() { return N({}); } createConvolver() { return N({}); } createStereoPanner() { return N({ pan: P(0) }); } createBuffer(c, n, r) { return { duration: n / r, length: n, copyToChannel() { } }; } createBufferSource() { return N({ playbackRate: P(1), start() { }, stop() { } }); } }; })();`;

// ---- ページの中で動く：1人の子どもが遊ぶ ----
function playInPage({ kid, seed, maxT, audio, every = 0 }) {
  const { Game, Music } = __game, G = Game.G, W0 = performance.now(), dt = 1 / 60, DEP = y => Game.depth(y); let s = seed * 977 + kid.length * 131 + kid.charCodeAt(0); const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[R() * a.length | 0], jit = n => (R() + R() - 1) * n, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  globalThis.requestAnimationFrame = () => 0; const get = World.get, bgs = {}; World.get = i => bgs[i + '_' + World.season] || (bgs[i + '_' + World.season] = { fake: i }); // 絵は描かない（早送りのため）
  // ---- 見つけた不具合 ----
  const bugs = {}, bug = (k, d) => { const b = bugs[k] || (bugs[k] = { n: 0, t: +G.t.toFixed(1), scene: G.scene, stage: G.stage, concert: G.concert, detail: d }); b.n++; };
  // 飛んだ光が、かならず着くか
  const orbs = new Set(), orb0 = FX.orb; FX.orb = (x, y, c, i, o = {}) => { if (i === null || i === undefined) return orb0(x, y, c, i, o); const q = { i, t: G.t + (o.delay || 0) }; orbs.add(q); return orb0(x, y, c, i, { ...o, onHit() { orbs.delete(q); o.onHit && o.onHit(); } }); };
  // ---- 指 ----
  let touches = 0; const down = (id, x, y) => { touches++; Game.down(id, x, y); }, move = (id, x, y) => Game.move(id, x, y), up = id => Game.up(id);
  const here = () => Game.list.filter(a => a.on && !a.bye && !a.hop), body = a => [a.x + jit(30), a.y - 85 * DEP(a.y) + jit(30)]; const peek = () => { const p = Game.list.find(a => !a.on && a.spot >= 0 && a.peek > .9); if (!p) return null; const q = Game.spotOf(p.spot); return [q.x + jit(40), q.y - 85 * q.s + jit(40)]; };
  function* tap(id, x, y, hold = .08) { down(id, x, y); yield hold; up(id); }
  function* path(id, pts, dur) { down(id, ...pts[0]); const n = Math.max(2, dur / dt | 0), m = pts.length - 1; for (let i = 1; i <= n; i++) { yield dt; const u = i / n * m, k = Math.min(m - 1, u | 0), f = u - k; move(id, pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f); } up(id); }
  const anywhere = () => [(R() - .5) * 1240, 60 + R() * 890], grass = () => [(R() - .5) * 1100, 610 + R() * 330], free = () => { for (let i = 0; i < 20; i++) { const [x, y] = grass(); if (!here().some(a => Math.abs(a.x - x) < 95 && y < a.y + 20 && y > a.y - 190)) return [x, y]; } return [0, 560]; };
  const scenery = () => { const r = R(); return r < .4 ? [(R() - .5) * 1240, 30 + R() * 400] : r < .6 ? [(R() - .5) * 700, 120 + R() * 300] : free(); };
  function* careful(seePeek, every = 1.5) { for (; ;) { const p = seePeek && peek(); if (p && R() < .7) yield* tap(1, ...p); else { const a = here(); if (a.length) yield* tap(1, ...body(pick(a))); } yield every - .08; } }
  const KID = {
    ていねい: () => [careful(true)],
    ゆっくり: () => [careful(true, 3)], // 3秒に1回
    連打: () => [(function* () { for (; ;) { yield* tap(1, 0, 735, .07); yield 1 / 6 - .07; } })()],
    三本指: () => [(function* () { for (; ;) { const [x, y] = [(R() - .5) * 1100, 250 + R() * 690]; for (let i = 0; i < 3; i++) run(path(1 + i, [[x + (i - 1) * 85 + jit(20), y + jit(50)], [x + (i - 1) * 85 + jit(40), y + jit(60)]], .06 + R() * .1), R() * .04); yield .4; } })()],
    なぞる: () => [(function* () { for (; ;) { const a = here(), pts = [R() < .5 && a.length ? body(pick(a)) : grass()]; for (let k = 2 + R() * 3 | 0; k--;) pts.push([(R() - .5) * 1150, 480 + R() * 460]); yield* path(1, pts, 1 + R() * 2); yield .4; } })()],
    運ぶ: () => [(function* () { for (; ;) { const a = here(); if (a.length) { const q = pick(a); yield* path(1, [body(q), [(R() - .5) * 1150, 480 + R() * 460]], 1.2); } yield .6; } })()],
    ときどき: () => [(function* () { for (; ;) { yield 7.9; const p = peek(), a = here(); yield* tap(1, ...(p && R() < .6 ? p : R() < .7 && a.length ? body(pick(a)) : anywhere())); } })()],
    放置: () => [], 間かく: () => [careful(true, every)],
    同じ手: () => [(function* () { for (let n = 0; ; n++) { const st = Game.state(), p = st.peek[0], al = st.animals.filter(x => !x.hop), q = p && n % 4 ? p : al[n * 5 % Math.max(1, al.length)]; if (q) yield* tap(1, q.x, p && n % 4 ? q.y : q.y - 70, .05); yield 1.45; } })()], // real() と同じ手順
    空と地面: () => [(function* () { for (; ;) { yield* tap(1, ...scenery()); yield 1.1; } })()],
    手を置く: () => [(function* () { down(9, -500, 975); for (; ;) yield 9; })(), careful(false)], // 片手を画面のすみに置いたまま、もう片方で動物だけをさわる
    まぜこぜ: () => [(function* () { for (; ;) { const p = peek(), a = here(), r = R(); if (p && R() < .5) yield* tap(1, ...p); else if (r < .5 && a.length) for (let k = 1 + R() * 3 | 0, q = pick(a); k--;) { yield* tap(1, ...body(q)); yield .3; } else if (r < .64 && a.length) yield* path(1, [body(pick(a)), grass()], 1.1); else if (r < .78) yield* path(1, [grass(), grass(), grass()], 1.6); else yield* tap(1, ...anywhere()); yield .5 + R() * 1.6; } })()]
  };
  const threads = [], run = (g, wait = 0) => threads.push({ g, at: G.t + wait });
  // ---- 記録 ----
  const T0 = G.t, L0 = G.log.join;
  const tierSum = k => World.TIERS.slice(0, k).reduce((a, b) => a + b, 0), power = i => FX.power ? FX.power[i] || 0 : FX.lit[i] ? 1 : 0, litAll = () => { let n = 0; for (let i = 0; i < World.LAMPS.length; i++) if (FX.lit[i]) n++; return n; }, sumAll = () => { let n = 0; for (let i = 0; i < World.LAMPS.length; i++) n += power(i); return n; };
  let hintSec = 0, capAt = null; const fullSec = [0, 0, 0, 0], over = {}, hinted = { on: -9 }; for (const k of ['tap', 'drag']) { const f = Guide[k]; Guide[k] = (...a) => { hinted.on = G.t; return f(...a); }; }
  const marks = [], gaps = [], per = []; let last = G.t, lastKey = '', lastWhy = '', key0 = '', prevOn = new Set(['mari']), peak = { flowers: 0, bells: 0, live: 0, lamps: 0 }, firstPeek = {}, chainAt = 0, waitAt = 0, minT = 0, minL = 0, minW = performance.now(), snap = null, prevStage = '', prevLit = 0;
  const num = (o, w) => { for (const k in o) if (typeof o[k] === 'number' && !Number.isFinite(o[k])) bug('NaN', w + '.' + k); };
  function watch() {
    const t = G.t, on = Game.list.filter(a => a.on), st = Game.state(), nl = litAll(), key = G.stage + G.scene + G.concert, busy = G.stage === 'play';
    if (key !== key0) { marks.push([+t.toFixed(1), G.stage, G.scene, G.concert]); if (G.stage === 'morning' && !snap) snap = { flowers: Flora.flowers.length, bells: Flora.bells.length, longest: G.log.longest, chains: G.log.chains }; key0 = key; }
    if (t - hinted.on < .1) hintSec += .25; if (capAt === null && Flora.flowers.length >= 150) capAt = t; const pk = sumAll() + '|' + on.length + '|' + st.peek.map(p => p.id) + '|' + key; if (pk !== lastKey) { if (t - last >= 30 && busy) gaps.push({ from: +last.toFixed(1), to: +t.toFixed(1), was: lastWhy }); last = t; lastKey = pk; } lastWhy = `場面${G.scene} 灯り${st.lit}/${st.need} のぞき=${st.peek.map(p => p.id).join() || 'なし'}`;
    // 数が合うか
    if (busy && G.scene < 4) { for (let i = 0; i < World.LAMPS.length; i++) { const tier = World.LAMPS[i].tier; if (tier < G.scene && power(i) < 1) bug('前の段の実が消えている', { i, tier, power: power(i) }); if (tier > G.scene && FX.lit[i]) bug('先の段の実が灯っている', { i, tier }); } if (FX.tier !== Math.min(3, G.scene)) bug('段と場面がずれている', [FX.tier, G.scene]); const joined = on.filter(a => !a.bye).length; if (joined < 1 + G.scene * 2 || joined > 3 + G.scene * 2) bug('動物の数が場面と合わない', { on: on.map(a => a.id), scene: G.scene }); }
    if (G.stage === 'finale' && (on.length !== 9 || sumAll() !== World.LAMPS.length)) bug('大えんそうで9匹・全部の灯りがそろっていない', { on: on.length, nl });
    if (busy && G.scene === 0 && prevStage === 'morning' && (nl || sumAll())) bug('2回目の始まりに灯りが残っている', [nl, sumAll()]); prevStage = G.stage;
    for (const q of orbs) if (t - q.t > 5) { bug('光が着かない', q.i); orbs.delete(q); }
    const ids = G.log.join.slice(-8 * 1).map(j => j[0]); if (new Set(on.map(a => a.id)).size !== on.length) bug('同じ動物が2匹', on.map(a => a.id)); const cur = G.log.join.slice(G.concert * 8).map(j => j[0]); if (new Set(cur).size !== cur.length) bug('同じ動物が2回入ってきた', cur);
    if (Game.list.filter(a => !a.on && a.spot >= 0).length > 1) bug('同時に2匹のぞいている', st.peek);
    if (busy) for (const id of prevOn) if (!on.some(a => a.id === id) && !(G.concert && t - marks[marks.length - 1][0] < 1)) bug('動物が消えた', id); prevOn = new Set(on.map(a => a.id));
    if (busy && Music.here) for (const a of on) if (!a.hop && !Music.here.has(a.id)) bug('いる動物の楽器が入っていない', a.id);
    for (const a of on) { num(a, a.id); num(a.s, a.id + '.s'); if (!a.hop && !a.liftTo && !a.bye && (Math.abs(a.x) > G.half + 1 || a.y < 611 || a.y > 931)) bug('動物が草地の外にいる', [a.id, a.x | 0, a.y | 0]); if (!a.hop && !a.bye && !a.liftTo) for (const b of on) if (b.id < a.id && !b.hop && !b.bye && !b.liftTo && Math.hypot(a.x - b.x, (a.y - b.y) * 1.6) < 60) { const k = a.id + '+' + b.id, j = L0[L0.length - 1], how = j && t - j[1] < 1.9 && (j[0] === a.id || j[0] === b.id) ? '席に着いた時' : '置いた時'; over[k] ||= { from: +(t - T0).toFixed(1), sec: 0, d: Math.hypot(a.x - b.x, (a.y - b.y) * 1.6) | 0, how, at: [a.x | 0, a.y | 0, b.x | 0, b.y | 0] }; over[k].sec += .25; bug('動物が重なっている', { a: a.id, b: b.id, ...over[k] }); } if (a.liftTo && !threads.some(q => q.g)) bug('持ち上がったまま', a.id); }
    for (const f of Flora.flowers) if (!Number.isFinite(f.x + f.y + (f.size || 1))) bug('NaN', 'flower'); for (const e of Game.links()) if (!Number.isFinite(e.ax + e.ay + e.bx + e.by)) bug('NaN', 'link');
    if (Flora.flowers.length > 150) bug('花が150をこえた', Flora.flowers.length); if (Flora.bells.length > 14) bug('すずらんが14をこえた', Flora.bells.length);
    if (G.chain) { chainAt ||= t; if (t - chainAt > 25) { bug('連鎖が終わらない', G.chain.size); } } else chainAt = 0;
    if (busy && st.lit >= st.need && !G.concert) fullSec[G.scene] += .25; if (busy && st.lit >= st.need && on.length >= 3 + G.scene * 2 && !on.some(a => a.hop)) { waitAt ||= t; if (t - waitAt > 16 && t - marks[marks.length - 1][0] > 52) bug('段が満ちたのに場面が進まない', { lit: st.lit, scene: G.scene }); } else waitAt = 0;
    peak.flowers = Math.max(peak.flowers, Flora.flowers.length); peak.bells = Math.max(peak.bells, Flora.bells.length); peak.lamps = Math.max(peak.lamps, nl); if (Music.desk) peak.live = Math.max(peak.live, Music.desk.live.length);
    if (t - minT >= 60) { const w = performance.now(); per.push({ lights: G.log.lights - minL, ms: Math.round(w - minW) }); minT = t; minL = G.log.lights; minW = w; }
  }
  // ---- 進める ----
  minT = last = G.t; for (const g of KID[kid]()) run(g, kid === '同じ手' ? 0 : 2); let steps = 0, err = null;
  try {
    while (G.t - T0 < maxT && G.concert < (every ? 1 : 2)) {
      if (audio) __fake.currentTime += dt; for (let i = 0; i < threads.length; i++) { const q = threads[i]; let guard = 0; while (q.g && q.at <= G.t + 1e-6 && guard++ < 50) { const r = q.g.next(); if (r.done) q.g = null; else q.at = Math.max(q.at, G.t - dt) + r.value; } } for (let i = threads.length; i--;) if (!threads[i].g) threads.splice(i, 1);
      if (audio && steps % 3 === 0) Music.tick(); Game.update(dt); if (++steps % 15 === 0) watch();
    }
  } catch (e) { err = String(e && e.stack || e).split('\n').slice(0, 4).join(' | '); bug('例外', err); }
  watch(); const L = G.log, rel = t => +(t - T0).toFixed(1), end1 = (marks.find(m => m[3] === 1) || [])[0]; if (G.stage === 'play' && G.t - last >= 30) gaps.push({ from: +last.toFixed(1), to: null, was: lastWhy });
  const at = (sc, c, stage) => { const m = marks.find(m => m[2] === sc && m[3] === c && (!stage || m[1] === stage)); return m ? rel(m[0]) : null; }, conc = c => ({ ほたるの夜: at(1, c), 月夜: at(2, c), 大えんそうかい: at(3, c), 山場: at(3, c, 'finale'), 朝: at(4, c) });
  const until = end1 ?? G.t, l1 = per.slice(0, Math.max(1, Math.round((until - T0) / 60)));
  return { kid, reachedSecond: end1 !== undefined, secondStart: end1 === undefined ? null : rel(end1), secondDone: G.concert >= 2, thirdStart: G.concert >= 2 ? rel(G.t) : null, played: rel(G.t), scenes: conc(0), scenes2: conc(1), join: L.join.slice(0, 8).map(([id, t]) => [id, rel(t)]), join2: L.join.slice(8, 16).map(([id, t]) => [id, rel(t)]), lightsPerMin: Math.round(l1.reduce((a, b) => a + b.lights, 0) / l1.length), lightsByMin: per.map(p => p.lights), touches, chains: L.chains, longest: L.longest, drags: L.drags, atMorning: snap, end: { flowers: Flora.flowers.length, bells: Flora.bells.length }, peak, hintSec, fullSec, flowerCapAt: capAt === null ? null : rel(capAt), overlaps: over, gaps: gaps.map(g => ({ from: rel(g.from), to: g.to === null ? null : rel(g.to), sec: Math.round((g.to ?? G.t) - g.from), was: g.was })), bugs, msPerMinute: per.map(p => p.ms), wallMs: Math.round(performance.now() - W0), logSizes: { join: L.join.length, scene: L.scene.length } };
}

const srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), t0 = Date.now(), out = { when: new Date().toISOString(), clock: AUDIO ? '曲の切れ目を待つ時間も入れた早送り（にせの音声の時計）' : 'Game の時計だけの早送り', seed: SEED, stub: !!STUB, kids: {}, pace: [], real: null, fastSame: null };
const line = (n, r) => { const S = r.scenes; console.log(`${n}\t2回目まで ${r.secondStart ?? '×（' + r.played + '秒で打ち切り）'}\t場面 ${Object.values(S).join('/')}\t2周目おわり ${r.thirdStart ?? '-'}\t光/分 ${r.lightsPerMin}\t最長 ${r.longest}\t花 ${r.atMorning?.flowers ?? r.end.flowers} すずらん ${r.atMorning?.bells ?? r.end.bells}\t止まり ${r.gaps.map(g => g.from + '〜' + (g.to ?? '') + '(' + g.was + ')').join(' ') || 'なし'}\t${Object.entries(r.bugs).map(([k, b]) => k + '×' + b.n + '@' + b.t + JSON.stringify(b.detail)).join(' ') || '不具合なし'}${r.errors.length ? ' 例外 ' + r.errors : ''}\t${r.wallMs}ms`); };
async function one(kid, every = 0, maxT = 0) {
  const o = await open({ w: 683, h: 512, stub: STUB, srv, browser: { newContext: async a => { const c = await browser.newContext(a); await c.addInitScript(FAKE); return c; } } });
  try {
    if (AUDIO) await o.page.evaluate(async () => { Music.onUnlock = Game.begin; Music.unlock(); await 0; await 0; await new Promise(r => setTimeout(r, 0)); }); else await o.page.evaluate(() => Game.begin());
    const r = await o.page.evaluate(playInPage, { kid, seed: SEED, maxT: maxT || LIMIT[kid] || MAXT, audio: AUDIO, every }); r.errors = o.errors.slice(0, 5);
    if (kid === '間かく') { out.pace.push({ every, firstConcertMin: r.secondStart === null ? null : +(r.secondStart / 60).toFixed(1), scenes: r.scenes, fullSec: r.fullSec, longestGap: Math.max(0, ...r.gaps.map(g => g.sec)), bugs: r.bugs }); line(every + '秒に1回', r); } else if (kid === '同じ手') out.fastSame = r; else { out.kids[kid] = r; line(kid, r); }
  } catch (e) { out.kids[kid] = { kid, crash: String(e).slice(0, 400), errors: o.errors.slice(0, 5) }; console.log(kid, 'こわれた', String(e).slice(0, 300), o.errors.slice(0, 3)); } finally { await o.page.close(); }
}
// 音ありの実時間：ていねいな子が、本物のタッチで1.5秒に1回さわる。早送りの結果と、動物が加わった時刻を比べる
async function real(sec) {
  const o = await open({ w: 683, h: 512, stub: STUB, srv, browser }); let n = 0; await o.tap(0, 735); await o.page.waitForFunction(() => Game.G.stage === 'play', null, { timeout: 8000 }).catch(() => { }); const a = await o.page.evaluate(() => { const L = Game.G.log, w = performance.now(); globalThis.__real = { join: [], frames: 0, dt: [] }; L.join.push = function (x) { __real.join.push([x[0], +((performance.now() - w) / 1000).toFixed(1)]); return Array.prototype.push.call(this, x); }; let q = w; const f = () => { const n = performance.now(); __real.dt.push(n - q); q = n; requestAnimationFrame(f); }; requestAnimationFrame(f); return { t: Game.G.t, c: Music.clock(), w }; }), end = Date.now() + sec * 1000;
  while (Date.now() < end) { const s = Date.now(), st = await o.state(), p = st.peek[0], q = p && n % 4 ? p : st.animals.filter(x => !x.hop)[n * 5 % Math.max(1, st.animals.filter(x => !x.hop).length)]; if (q) await o.tap(q.x, p && n % 4 ? q.y : q.y - 70); n++; await o.wait(Math.max(0, 1500 - (Date.now() - s))); }
  const r = await o.page.evaluate(a => ({ gameSec: +(Game.G.t - a.t).toFixed(1), audioSec: +(Music.clock() - a.c).toFixed(1), wallSec: +((performance.now() - a.w) / 1000).toFixed(1), audio: Music.ctx && Music.ctx.state, fpsMedian: Math.round(1000 / __real.dt.sort((x, y) => x - y)[__real.dt.length >> 1]), joinWall: __real.join, late: Music.stats.late, peakVoices: Music.stats.peak, t0: a.t, st: Game.state() }), a); r.scene = r.st.log.scene.map(t => +(t - r.t0).toFixed(1)); r.lit = r.st.lit; r.lights = r.st.log.lights; r.longest = r.st.log.longest; r.taps = r.st.log.taps; delete r.st; r.errors = o.errors.slice(0, 5); await o.page.close(); out.real = r; console.log('音ありの実時間', JSON.stringify(r)); const f = out.fastSame; if (f) { r.fastSame = { join: f.join, scenes: f.scenes }; console.log('同じ手の早送り', JSON.stringify(r.fastSame)); } delete out.fastSame;
}
const queue = ONLY.map(k => [k]); if (!has('noreal')) queue.push(['同じ手', 0, 60]); if (!arg('only', '')) for (const e of [1, 2, 5, 8]) queue.push(['間かく', e]); const work = async () => { while (queue.length) await one(...queue.shift()); }; await Promise.all([...(has('noreal') ? [work()] : [real(+arg('sec', 42))]), work(), work()]);
out.wallSec = +((Date.now() - t0) / 1000).toFixed(1); out.kids = Object.fromEntries(KIDS.filter(k => out.kids[k]).map(k => [k, out.kids[k]])); out.pace.sort((a, b) => a.every - b.every); await browser.close(); srv.close(); if (!has('nosave')) save(arg('out', 'play.json'), out); console.log('全体', out.wallSec, '秒');
