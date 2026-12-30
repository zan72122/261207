// 引数なし: 7x6・8x7 (n=600, 種557003) をその場で測り直し、重い 9x7・9x7+・9x8 と種ちがいは rows/ (shards.sh で作った分) を集計する。→ result.json
import fs from 'node:fs';
import { SIZES, FULL, SHIPMAX, measure, policy, dist, topShare, sum, quant, underCap } from './lib.mjs';
const R = '../../src/';
const { compile, initial, targets } = await import(R + 'rules.mjs'); import { timePolicies } from './time.mjs';
const T0 = performance.now(), here = new URL('./', import.meta.url).pathname, SEED = 557003, N = 600, CAPS = [500, 2000, 10000, 30000, 300000];
const load = (s, m, q) => fs.readdirSync(here + 'rows').filter(f => f.startsWith(`${s}_${m}_${q}_`)).sort().flatMap(f => fs.readFileSync(here + 'rows/' + f, 'utf8').trim().split('\n').map(JSON.parse));
const r1 = x => x == null ? null : +x.toFixed(1), r3 = x => x == null ? null : +x.toFixed(3), avg = a => sum(a) / a.length;
const boardOf = key => { const [wh, rk, pl] = key.split('|'), [w, h] = wh.split('x').map(Number); return { w, h, rocks: rk.split(';').map(s => s.split(',').map(Number)), planks: pl.split(';').map(s => { const [l, a] = s.split(':'); return { len: +l, at: a === 'S' ? 'S' : a.split(',').map(Number) }; }) }; };

const rows = [], distribution = {}, sameLength = {}, checks = { mismatch: 0, boards: 0, liveEqualsSaved: true };
for (const size of Object.keys(SIZES)) for (const m of ['a', 'b']) {
  const live = ['7x6', '8x7'].includes(size), saved = load(size, m, SEED), rs = live ? measure(size, m, N, SEED) : saved;
  checks.boards += rs.length; checks.mismatch += sum(rs.map(r => r.bad));
  if (live && saved.length) for (let i = 0; i < N; i++) if (rs[i].st !== saved[i].st || rs[i].key !== saved[i].key || rs[i].len !== saved[i].len) checks.liveEqualsSaved = false;
  const st = f => rs.filter(f).map(r => r.st), tot = sum(st(() => true)), all = st(() => true);
  const good = rs.filter(r => r.sol && r.len <= SHIPMAX);
  distribution[`${size} ${m}`] = { n: rs.length, source: live ? 'live' : 'rows', all: dist(all), pass: dist(st(r => r.sol)), fail: dist(st(r => !r.sol && !r.cap)), cappedAt300k: rs.filter(r => r.cap).length, cappedButDisconnected: rs.filter(r => r.cap && !r.conn).length,
    failDisconnected: dist(st(r => !r.sol && !r.conn)), failNeedsSearch: dist(st(r => !r.sol && r.conn)), pass5to8: dist(st(r => r.len >= 5 && r.len <= SHIPMAX)),
    top1pct: r3(topShare(all, .01)), top5pct: r3(topShare(all, .05)), top10pct: r3(topShare(all, .1)), top1pctPassOnly: r3(topShare(st(r => r.sol), .01)),
    shareDisconnected: r3(sum(st(r => !r.sol && !r.conn)) / tot), shareFail: r3(sum(st(r => !r.sol)) / tot), top1pctAreDisconnected: rs.slice().sort((x, y) => y.st - x.st).slice(0, 6).filter(r => !r.conn).length + '/6',
    capKeeping99pctOfShippable: quant(good.map(r => r.st), .99), slotsMax: Math.max(...rs.map(r => r.slots)), nodesMax: Math.max(...rs.map(r => r.nodes)) };
  sameLength[`${size} ${m}`] = Object.fromEntries([3, 4, 5, 6].map(L => { const x = rs.filter(r => r.len === L), b = x.map(r => { const cb = compile(boardOf(r.key)), s0 = initial(cb); return { moves: sum(cb.lens.map((_, i) => targets(cb, s0, i).length)), shore: cb.start.filter(p => p === cb.STACK).length / cb.lens.length }; });
    return [L, { n: x.length, medianStates: quant(x.map(r => r.st), .5), meanStates: r1(avg(x.map(r => r.st))), medianFirstMoves: quant(b.map(q => q.moves), .5), planksOnShore: r3(avg(b.map(q => q.shore))) }]; }));
  const push = (label, p) => { const q = policy(rs, p), full = p.cap === FULL && !p.d8 && !p.conn;
    const row = { name: `${size} ${label}`, method: m, n: q.n, pass: q.pass, ship: q.ship, meanLen: q.meanLen, hist: q.hist, ge3: q.ge3, ge5: q.ge5, ge7: q.ge7, tooLong: q.tooLong, attemptsMean: r3(avg(rs.map(r => r.att))), statesTotal: q.statesTotal,
      statesMax: Math.max(...rs.filter(r => !p.conn || r.conn).map(r => underCap(r, p.cap, p.d8 ? r.d8 : r.st).st)), capped: q.capped, statesPerShip: q.statesPerShip, statesPerGe5: q.statesPerGe5, passStates: q.passStates, failStates: q.failStates, cutStates: q.cutStates, genMs: r1(sum(rs.map(r => r.genMs))), verMs: full ? r1(sum(rs.map(r => r.verMs))) : null, source: live ? 'live' : 'rows' };
    if (m === 'b') Object.assign(row, { stepsMean: r3(avg(rs.map(r => r.steps))), boundViolations: rs.filter(r => r.sol && r.len > r.steps).length, tight: rs.filter(r => r.len === r.steps).length });
    rows.push(row); };
  for (const cap of CAPS) push(`cap${cap}`, { cap });
  push('d8', { cap: FULL, d8: true }); push('conn', { cap: FULL, conn: true }); push('conn+d8', { cap: FULL, conn: true, d8: true });
  for (const cap of CAPS.slice(0, 3)) push(`conn+d8+cap${cap}`, { cap, conn: true, d8: true });
}
// TRIAL.md の表と同じ盤面 (7種×400) と、大きい盤面の種ちがい: 出荷1枚あたりの状態数を種ごとに出し、(a)/(b) の比の範囲を見る
const POL = { 'cap300000': { cap: FULL }, 'cap30000': { cap: 30000 }, 'cap10000': { cap: 10000 }, 'cap2000': { cap: 2000 }, 'cap500': { cap: 500 }, 'conn': { conn: true }, 'conn+d8': { conn: true, d8: true }, 'conn+d8+cap10000': { conn: true, d8: true, cap: 10000 }, 'conn+d8+cap2000': { conn: true, d8: true, cap: 2000 }, 'conn+d8+cap500': { conn: true, d8: true, cap: 500 } };
const seeds = {}, TS = [4242, 5151, 6060, 7373, 8484, 9595, 10101], XS = [557003, 557004, 557005];
for (const [size, S] of [['7x6', TS], ['8x7', TS], ['9x7', XS], ['9x8', XS]]) {
  const A = S.map(q => load(size, 'a', q)), B = S.map(q => load(size, 'b', q)); if (A.some(x => !x.length) || B.some(x => !x.length)) continue;
  const all = A.flat(), tot = sum(all.map(r => r.st)), o = seeds[size] = { seeds: S, n: all.length, passRateA: r3(all.filter(r => r.sol).length / all.length), statesMaxA: Math.max(...all.map(r => r.st)), statesMaxB: Math.max(...B.flat().map(r => r.st)), statesTotalA: tot, statesTotalB: sum(B.flat().map(r => r.st)),
    top1pctA: r3(topShare(all.map(r => r.st), .01)), top1pctB: r3(topShare(B.flat().map(r => r.st), .01)), top1pctPerSeedA: A.map(x => r3(topShare(x.map(r => r.st), .01))), shareDisconnectedA: r3(sum(all.filter(r => !r.sol && !r.conn).map(r => r.st)) / tot), shareFailA: r3(sum(all.filter(r => !r.sol).map(r => r.st)) / tot), capped: all.filter(r => r.cap).length, cappedButDisconnected: all.filter(r => r.cap && !r.conn).length, policies: {} };
  if (S === TS) checks.boards += 2 * all.length; else checks.boards += 2 * all.length * (S.length - 1) / S.length; checks.mismatch += sum(all.concat(B.flat()).map(r => r.bad));
  for (const [k, p] of Object.entries(POL)) {
    const pa = A.map(x => policy(x, p)), pb = B.map(x => policy(x, p)), t = (x, f) => sum(x.map(v => v[f])), rat = pa.map((x, i) => x.statesPerShip / pb[i].statesPerShip);
    o.policies[k] = { shipA: t(pa, 'ship'), shipB: t(pb, 'ship'), ge5A: t(pa, 'ge5'), ge5B: t(pb, 'ge5'), ge7A: t(pa, 'ge7'), ge7B: t(pb, 'ge7'), statesA: t(pa, 'statesTotal'), statesB: t(pb, 'statesTotal'), perShipA: r1(t(pa, 'statesTotal') / t(pa, 'ship')), perShipB: r1(t(pb, 'statesTotal') / t(pb, 'ship')), perGe5A: r1(t(pa, 'statesTotal') / t(pa, 'ge5')), perGe5B: r1(t(pb, 'statesTotal') / t(pb, 'ge5')), ratioPooled: r1((t(pa, 'statesTotal') / t(pa, 'ship')) / (t(pb, 'statesTotal') / t(pb, 'ship'))), ratioMin: r1(Math.min(...rat)), ratioMax: r1(Math.max(...rat)) };
  }
}
// 参考の時間 (結論には使わない)。9x8 は time.mjs で別に測った分を読む
const timing = { '8x7': timePolicies('8x7', 300, 3) }; if (fs.existsSync(here + 'time_9x8.json')) timing['9x8'] = JSON.parse(fs.readFileSync(here + 'time_9x8.json', 'utf8'));
const out = { id: 'P3', title: '盤面を大きくしたときの検証コストの伸び方と、それを抑える方法', conditions: { seed: SEED, n: N, feasible: true, sizes: SIZES, caps: CAPS, policies: { capN: '状態数の上限 N で打ち切り、不合格にする', d8: '深さ8で探索を止める(出荷は8手まで)', conn: 'connectedOK で岸から岸までつながらない盤面を探索前に捨てる' }, liveSizes: ['7x6', '8x7'], rowsSizes: ['9x7', '9x7+', '9x8', '種ちがい'], unreachable: '岩を約3割にすると、10x9 で足場が31個に届き、11x9 以上は制約を超える。測ったのは 9x8 まで' }, checks, distribution, sameLength, seeds, timingReference: timing, rows };
fs.writeFileSync(here + 'result.json', JSON.stringify(out, null, 1));
console.log('sec', ((performance.now() - T0) / 1000).toFixed(1), JSON.stringify(checks));
