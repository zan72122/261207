/* 5歳児の模擬プレイ。node measure/playsim.mjs だけで動く。決まり（js/rules.js）を、いろいろな遊び方で最後まで回す */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), Rules = createRequire(import.meta.url)('../js/rules.js'), { IDS, CFG } = Rules, T0 = Date.now();
Object.assign(CFG, JSON.parse(process.env.RULES || '{}'));   // 数を試す時：RULES='{"FILL":10}' node measure/playsim.mjs --dry
const SEEDS = 24, LIMIT = 30 * 60, FLY = { jar: .5, lamp: .55, sky: 1.3 }, NAMES = ['asa', 'yugata', 'yoru'];
const rng = s => { let a = s * 2654435761 | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (a, r) => a[Math.floor(r() * a.length)], q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.round(p * (a.length - 1)))] : null; }, r1 = x => x == null ? null : Math.round(x * 10) / 10;

/* 子どもの型。rate：1秒に触る回数、drag：1回の動きがドラッグになる割合、hold：ドラッグにかかる秒数、miss：舞台に届かない割合、trace：夜に空をなぞる割合 */
const KIDS = {
  futsu:    { ja: '普通の子（毎秒1.2回）', rate: 1.2, drag: .28, hold: [1.6, 3], miss: .15, off: .06, trace: .25, want: [210, 330] },
  yukkuri:  { ja: 'ゆっくりの子（毎秒0.4回）', rate: .4, drag: .4, hold: [3, 6], miss: .3, off: .05, trace: .25, want: [0, 540] },
  renda:    { ja: '連打の子（毎秒8回）', rate: 8, drag: .02, hold: [.6, 1.5], miss: .2, off: .1, trace: .003, stay: true, want: [120, 540] },
  hitotsu:  { ja: '1つだけ触り続ける子', rate: 1.2, only: true, drag: 0, trace: 0, want: [0, 900] },
  hikanai:  { ja: 'ドラッグしない子', rate: 1.2, drag: 0, trace: 0, want: [0, 540] },
  aizu:     { ja: '合図が出た時だけ動く子', hintOnly: true, hold: [2, 4], miss: .2, want: [0, 1200] },
  tochu:    { ja: '触っては40秒離れる子', rate: 1.2, drag: .28, hold: [1.6, 3], miss: .15, off: .05, trace: .25, away: [20, 40], want: [0, 900] },
  nanimo:   { ja: '何もしない子', rate: 0, idle: true },
};

/** 1人ぶん。opt.dt：刻み、opt.mute：着いた知らせを呼ばない（絵の側が壊れた場合） */
function play(kid, seed, { dt = 1 / 60, rounds = 1, mute = false, limit = LIMIT, round = 0 } = {}) {
  const K = KIDS[kid], r = rng(seed * 31 + kid.length * 7), R = Rules.create({ seed, round }), born = {};
  const log = { stages: [], chain: Array(8).fill(0), chainBy: [[], [], []], jarMax: 0, jarEnd: null, lamps: 0, stars: 0, taps: 0, beads: 0, gap: 0, auto: 0, wokeSelf: 0, finished: 0, hints: 0, sig: 0, types: {} };
  let t = 0, act = 1 + r() * 2, drag = null, stroke = null, air = [], last = 0, st = 0, focus = null, left = 0, hint = null, start = 0, mine = 0, seen = [];
  const note = s => { for (const c of s) log.sig = (Math.imul(log.sig, 31) + c.charCodeAt(0)) | 0; };
  while (t < limit && log.finished < rounds) {
    t += dt; R.tick(dt);
    for (const e of R.take()) {
      note(JSON.stringify(e)); log.types[e.type] = (log.types[e.type] || 0) + 1; if (!/hint/.test(e.type)) { log.gap = Math.max(log.gap, t - last); last = t; }
      if (e.type === 'out') for (const id of e.ids) born[id] = t + 1.2;
      if (e.type === 'bead') { log.beads += 1 + e.path.length; log.chain[e.path.length]++; if (!R.busy) log.chainBy[R.stage].push(e.path.length); if (!mute) [e.from, ...e.path].forEach((m, k) => air.push({ t: t + k * .17 + FLY[e.to], m })); }
      if (e.type === 'stage' && e.n) { log.stages.push(t - st); st = t; if (e.n === 1) log.jarEnd = R.jar; }
      if (e.type === 'join' && Math.abs(t - mine) > 1e-6) log.auto++;
      if (e.type === 'finale') { log.stages.push(t - st); st = t; }
      if (e.type === 'next') { log.stages.push(t - st); log.total = log.total || t; st = t; log.finished++; for (const k in born) delete born[k]; drag = stroke = focus = null; }
      if (e.type === 'hint') { hint = { ...e, at: t + 1.2 }; log.hints++; } if (e.type === 'hintOff') hint = null;
    }
    air = air.filter(b => b.t > t ? true : (R.landed(b.m), false));
    log.jarMax = Math.max(log.jarMax, R.jar);
    if (K.idle) continue;
    if (drag) { if (t >= drag.t) { mine = t; R.drop(drag.id, r() < K.miss ? null : drag.off ? null : Math.floor(r() * 8)); for (const e of R.take()) seen.push(e); drag = null; act = t + .3 + r() * .5; } else continue; }
    // 自分の drop で起きた事も、同じ所で数える
    for (const e of seen) { note(JSON.stringify(e)); log.types[e.type] = (log.types[e.type] || 0) + 1; last = t; } seen = [];
    if (stroke) { R.sky(); if (t >= stroke) { stroke = null; act = t + .3; } continue; }
    if (K.hintOnly) { if (!hint || t < hint.at) continue; const h = hint; hint = null; if (h.kind === 'sky') stroke = t + 2; else if (h.kind === 'drag') { R.grab(h.id); drag = { id: h.id, t: t + 2 + r() * 2 }; } else R.tap(h.id); log.taps++; continue; }
    if (t < act) continue;
    act += (.45 + r() * 1.1) / K.rate; if (act < t) act = t; if (K.away && t % (K.away[0] + K.away[1]) > K.away[0]) continue;
    const here = IDS.filter(id => R.toys[id].out && t > (born[id] || 0)); if (!here.length) continue;
    if (K.only) { focus = here.includes(focus) ? focus : here[0]; log.taps++; R.tap(focus); continue; }
    if (R.stage === 1 && r() < K.drag) { const w = here.filter(id => R.toys[id].pad == null), s = here.filter(id => R.toys[id].pad != null), off = s.length && r() < K.off, id = off ? pick(s, r) : w.length && pick(w, r); if (id) { R.grab(id); drag = { id, off, t: t + K.hold[0] + r() * (K.hold[1] - K.hold[0]) }; continue; } }
    if (R.stage === 2 && r() < K.trace) { stroke = t + 1 + r() * 1.5; continue; }
    log.taps++; if (r() < .06) { R.tap(null); continue; }
    if (K.stay) { if (left-- <= 0 || !here.includes(focus)) { focus = pick(here, r); left = 5 + r() * 15; } R.tap(focus); continue; }
    const asleep = here.filter(id => !R.toys[id].awake), begun = asleep.filter(id => R.toys[id].taps), stage = here.filter(id => R.toys[id].pad != null);
    R.tap(asleep.length && r() < .65 ? pick(begun.length && r() < .6 ? begun : asleep, r) : R.stage === 1 && stage.length && r() < .7 ? pick(stage, r) : pick(here, r));
  }
  log.end = t; log.lamps = R.lamps; log.stars = R.stars; log.stage = R.stage; log.jar = R.jar; return log;
}

/** でたらめな入力。決まりの約束が1つでも破れたら、破れた所を返す */
function chaos(seed, count = 10000) {
  const r = rng(seed + 900), R = Rules.create({ seed, round: seed % 4 }), bad = [], junk = [null, undefined, 'neko', '__proto__', 'constructor', NaN, 3, {}, [], '', -1, 8, 2.5, 1e9, '3', Infinity]; let rounds = 0;
  const any = () => r() < .75 ? pick(IDS, r) : pick(junk, r); let t = 0;
  for (let k = 0; k < count && !bad.length; k++) {
    try {
      const x = r(), id = any();
      if (x < .45) { R.tap(id); if (r() < .3) R.tap(id); } else if (x < .65) R.drop(id, r() < .6 ? Math.floor(r() * 8) : pick(junk, r)); else if (x < .75) R.grab(id); else if (x < .9) R.landed(any()); else R.sky(r(), r());
      const dt = r() < .03 ? pick([NaN, -1, 0, undefined, 3, Infinity, '0.1'], r) : r() * .25; R.tick(dt); t += .12;
      for (const e of R.take()) { if (e.type === 'next') rounds++; if (e.type === 'bead' && (e.path.includes(e.from) || new Set(e.path).size !== e.path.length || e.path.length > 7)) bad.push('path'); }
      const pads = IDS.map(i => R.toys[i].pad).filter(p => p != null);
      if (R.jar < 0 || R.jar > CFG.JAR || R.lamps > 16 || R.stars > 24 || ![0, 1, 2].includes(R.stage) || new Set(pads).size !== pads.length || pads.some(p => !(Number.isInteger(p) && p >= 0 && p < 8)) || Object.keys(R.toys).length !== 8 || !(R.goalRatio >= 0 && R.goalRatio <= 1) || !Number.isFinite(R.age)) bad.push('state@' + k);
    } catch (e) { bad.push(String(e.stack).split('\n').slice(0, 2).join(' ')); }
  }
  return { rounds, bad };
}

const out = { made: 'node measure/playsim.mjs', seeds: SEEDS, unit: '秒', rules: CFG, kids: {}, stuck: 0 };
for (const kid in KIDS) {
  const L = Array.from({ length: SEEDS }, (_, s) => play(kid, s + 1, { round: s % 3, limit: KIDS[kid].idle ? 3600 : LIMIT })), K = KIDS[kid], done = L.filter(l => l.finished), stuck = K.idle ? L.filter(l => l.finished).length : L.length - done.length, tot = done.map(l => l.total);
  const range = a => a.length ? { mid: r1(q(a, .5)), min: r1(Math.min(...a)), max: r1(Math.max(...a)) } : null, all = L.flatMap(l => l.chainBy.flat());
  out.kids[kid] = { name: K.ja, finished: `${done.length}/${L.length}`, stuck, total: range(tot), inRange: K.want ? done.filter(l => l.total >= K.want[0] && l.total <= K.want[1]).length : null, want: K.want || '1時間放っておいても、次の周へ進まない', stages: Object.fromEntries([...NAMES, 'daidanen_kitaku'].map((n, i) => [n, range(L.filter(l => l.stages.length > i).map(l => l.stages[i]))])), taps: range(L.map(l => l.taps)), autoJoin: range(L.map(l => l.auto)), chain: { count: L.reduce((a, l) => a.map((v, i) => v + l.chain[i]), Array(8).fill(0)), byStage: NAMES.slice(0, 2).map((_, i) => { const a = L.flatMap(l => l.chainBy[i]); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100) / 100 : null; }), longest: Math.max(0, ...all) }, jarMax: Math.max(...L.map(l => l.jarMax)), jarAtEvening: range(L.filter(l => l.jarEnd != null).map(l => l.jarEnd)), longestQuiet: r1(Math.max(...L.map(l => l.gap))), hints: range(L.map(l => l.hints)) };
  if (K.idle) out.kids[kid].after1h = { stage: L[0].stage, jar: range(L.map(l => l.jar)), events: range(L.map(l => Object.entries(l.types).filter(([k]) => !/hint/.test(k)).reduce((a, [, v]) => a + v, 0))) };
  out.stuck += stuck;
}
/* 着いた知らせ landed が一度も来なくても終わるか */
{ const L = Array.from({ length: SEEDS }, (_, s) => play('futsu', s + 1, { mute: true })); out.noLanded = { finished: `${L.filter(l => l.finished).length}/${SEEDS}`, midTotal: r1(q(L.map(l => l.total || 9999), .5)) }; out.stuck += L.filter(l => !l.finished).length; }
/* 続けて10周 */
{ const L = Array.from({ length: 6 }, (_, s) => play('futsu', s + 1, { rounds: 10, limit: 9000 })); out.tenRounds = { finished: L.map(l => l.finished), minutes: L.map(l => r1(l.end / 60)) }; out.stuck += L.filter(l => l.finished < 10).length; }
/* 同じ種と同じ触り方なら同じ結果か。刻みを変えても大きく変わらないか */
{
  let same = 0; for (let s = 1; s <= SEEDS; s++) same += play('futsu', s).sig === play('futsu', s).sig; out.sameSeedSameResult = `${same}/${SEEDS}`;
  const mean = o => { const a = Array.from({ length: SEEDS * 2 }, (_, s) => play('futsu', s + 1, o).total); return a.reduce((x, y) => x + y, 0) / a.length; }; out.tick = { dt60: r1(mean({ dt: 1 / 60 })), dt20: r1(mean({ dt: 1 / 20 })), dt120: r1(mean({ dt: 1 / 120 })) };
  // 入力の時刻を刻みにそろえれば、出来事の並びは完全に同じはず
  let eq = 0; for (let s = 1; s <= SEEDS; s++) { const run = m => { const R = Rules.create({ seed: s }), r = rng(s), ev = []; for (let k = 0; k < 20 * 240; k++) { for (let j = 0; j < m; j++) R.tick(1 / 20 / m); ev.push(...R.take()); if (r() < .06) R.tap(pick(IDS, r)); if (r() < .015) R.drop(pick(IDS, r), Math.floor(r() * 8)); } return JSON.stringify(ev); }; eq += run(1) === run(3); } out.tick.sameEvents = `${eq}/${SEEDS}`;
}
{ const L = Array.from({ length: SEEDS }, (_, s) => chaos(s + 1)); out.chaos = { inputs: SEEDS * 10000, broken: L.filter(l => l.bad.length).length, examples: L.flatMap(l => l.bad).slice(0, 3), rounds: L.reduce((a, l) => a + l.rounds, 0), seedsWithoutRound: L.filter(l => !l.rounds).length }; out.stuck += out.chaos.broken + out.chaos.seedsWithoutRound; }
/* 約束の確かめ：同時の花火、手の合図の出る時・消える時、箱から出る順のちがい、乗せるほど早いこと */
{
  const run = (R, s, f) => { const ev = []; for (let i = 0; i < s * 60; i++) { f && f(i / 60); R.tick(1 / 60); for (const e of R.take()) ev.push({ ...e, t: R.age }); } return ev; };
  const toNight = R => { for (let i = 0; R.stage < 2 && i < 60 * 900; i++) { if (i % 20 === 0) R.tap(IDS[i / 20 % 8]); if (R.stage === 1 && i % 60 === 0) R.drop(IDS[i / 60 % 8], i / 60 % 8); R.tick(1 / 60); for (const e of R.take()) if (e.type === 'bead') for (const m of [e.from, ...e.path]) R.landed(m); } };
  let up = 0, most = 0; { const R = Rules.create({ seed: 3 }); toNight(R); run(R, 4); const air = []; for (let i = 0; i < 300; i++) { R.tap(IDS[i % 8]); R.tick(1 / 60); for (const e of R.take()) if (e.type === 'bead') air.push(R.age + 1.3); while (air.length && air[0] <= R.age) { air.shift(); R.landed(); } up = Math.max(up, air.length); } most = R.stars; }
  const R = Rules.create({ seed: 4 }), a = run(R, 6), on = a.find(e => e.type === 'hint'); R.tap(on.id); const off = R.take().some(e => e.type === 'hintOff'), again = run(R, 6).find(e => e.type === 'hint');
  const eve = n => { const L = []; for (let s = 1; s <= 12; s++) { const R = Rules.create({ seed: s, cfg: { AUTO: 1e9, JOIN: 0 } }); let i = 0; for (; R.stage < 1; i++) { if (i % 20 === 0) R.tap(IDS[i / 20 % 8]); R.tick(1 / 60); for (const e of R.take()) if (e.type === 'bead') for (const m of [e.from, ...e.path]) R.landed(m); } const t0 = R.age; for (let k = 0; k < n; k++) R.drop(IDS[k], k); for (i = 0; R.lamps < 16 && i < 60 * 900; i++) { if (i % 50 === 0) R.tap(IDS[i / 50 % 8]); R.tick(1 / 60); for (const e of R.take()) if (e.type === 'bead') for (const m of [e.from, ...e.path]) R.landed(m); } L.push(R.age - t0); } return r1(q(L, .5)); };
  out.checks = { fireworksAtOnce: up, starsIn5sOfMashing: most, firstHintAt: r1(on.t), hintOffOnTouch: off, hintAgainAfter: r1(again.t - on.t), outOrders: new Set(Array.from({ length: SEEDS }, (_, s) => run(Rules.create({ seed: s }), 2).find(e => e.type === 'out').ids.join())).size, lampsFullSecondsByToysOnStage: Object.fromEntries([0, 2, 4, 6, 8].map(n => [n, eve(n)])) };
}
out.seconds = r1((Date.now() - T0) / 1000);
if (!process.argv.includes('--dry')) fs.writeFileSync(path.join(HERE, '../results/playsim.json'), JSON.stringify(out, null, 1));
const f = o => o ? `${o.mid} (${o.min}〜${o.max})` : '—';
for (const k in out.kids) { const o = out.kids[k]; console.log(`${o.name}\n  終わった ${o.finished} 行き詰まり ${o.stuck} 範囲内 ${o.inRange}｜1周 ${f(o.total)}｜朝 ${f(o.stages.asa)} 夕 ${f(o.stages.yugata)} 夜 ${f(o.stages.yoru)}\n  触った ${f(o.taps)} 連鎖 ${o.chain.count.join('/')} 平均 ${o.chain.byStage.join('・')} びん最大 ${o.jarMax} 朝の終わり ${f(o.jarAtEvening)} 静けさ最長 ${o.longestQuiet} 自動 ${f(o.autoJoin)} 合図 ${f(o.hints)}`); if (o.after1h) console.log('  ', JSON.stringify(o.after1h)); }
console.log(JSON.stringify(out.checks)); console.log(JSON.stringify({ stuck: out.stuck, noLanded: out.noLanded, ten: out.tenRounds, same: out.sameSeedSameResult, tick: out.tick, chaos: out.chaos, seconds: out.seconds }));
