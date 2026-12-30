// 引数なしで全部を再現し result.json を書く。種 558006
import { writeFileSync } from 'node:fs';
import { rng, RULES, lazyBridge, lazyLen, build2R, repoBoards } from './graphs.mjs';
import { play, exact, exactUndo, LIMIT } from './play.mjs';
const SEED = 558006, POOL = 6000, PER = 40, LENS = [2, 3, 4, 5], T0 = performance.now(), ms = {};
const sum = a => a.reduce((p, q) => p + q, 0), mean = a => a.length ? sum(a) / a.length : null, rd = (v, d = 3) => v == null || Number.isNaN(v) ? null : +v.toFixed(d);
const pct = (a, p) => { const v = a[Math.min(a.length - 1, Math.ceil(p * a.length) - 1)]; return v === Infinity ? '300超' : v; };
const lap = k => { ms[k + 'Ms'] = Math.round(performance.now() - T0 - sum(Object.values(ms))); };

// 1. 盤面: 各ルール POOL 枚を (b) で作り、出荷できるもの (1〜8手・重複なし) を手数の段に分け、各段の先頭 PER 枚を使う
const D = {};
for (const [id, R] of Object.entries(RULES)) {
  const r = rng(SEED), seen = new Set(), pool = []; let att = 0;
  for (let i = 0; i < POOL; i++) { const o = R.gen(r, i); att += o.attempts; const k = R.dup(o.board); if (seen.has(k)) continue; seen.add(k); const g = R.build(o.board); if (!(g.len >= 1 && g.len <= 8)) continue; g.board = o.board; pool.push(g); }
  const pick = {}, safe = {}; for (const l of LENS) { const p = pool.filter(g => g.len === l); pick[l] = p.slice(0, PER); safe[l] = p.filter(g => !g.dead.includes(true)).slice(0, PER); }
  D[id] = { R, pool, att, pick, safe, all: LENS.flatMap(l => pick[l]), allSafe: LENS.flatMap(l => safe[l]) };
}
lap('generate');

// 2. 遊ばせる
const BOOT = {};
function cell(gs, child, rem, seed, plays = 200, q = 0.5) {
  const r = rng(seed), ops = [], perBoard = []; let fail = 0, un = 0, mv = 0, rep = 0, stuck = 0, inf = 0, was = 0, unAll = 0, trunc = 0;
  for (const g of gs) { let f = 0; for (let k = 0; k < plays; k++) { const o = play(g, child, rem, r, q, {}); unAll += o.undos; mv += o.ops; rep += o.rep; trunc += o.ok ? o.ops : LIMIT; if (o.ok) { ops.push(o.ops); un += o.undos; was += o.wasted; } else { fail++; f++; if (o.stuck) stuck++; if (o.inf) inf++; } } perBoard.push(f / plays); }
  const n = gs.length * plays, m = mean(perBoard); ops.sort((a, b) => a - b); const all = ops.concat(new Array(fail).fill(Infinity));
  return { boards: gs.length, plays: n, failRate: rd(fail / n, 4), failSE: rd(Math.sqrt(sum(perBoard.map(x => (x - m) ** 2)) / Math.max(1, gs.length - 1) / gs.length), 4), meanSolved: rd(mean(ops), 2), median: pct(all, .5), p95: pct(all, .95), meanCut300: rd(trunc / n, 1), undosSolved: rd(ops.length ? un / ops.length : null, 2), undoShare: rd(unAll / mv), repeatShare: unAll && rep ? rd(rep / unAll) : undefined };
}
const REM = { 0: '(0) なし', 1: '(1) 最初から', 2: '(2) 1手戻す', 3: '(3) 自動で1手戻す', 4: '(4) はね返す', 5: '(5) 手詰まりなしの盤面だけ' };
const CH = { R: 'でたらめ', L: '1手先だけ見る', K: '気づかずに続ける', T: '読める子(参考)' };
const rows = [], by = {}; let sd = SEED + 100;
for (const id in D) for (const rem of [0, 1, 2, 3, 4, 5]) for (const c of ['R', 'L', 'K', 'T']) {
  if (c === 'T' && rem && rem !== 5) continue;
  const set = rem === 5 ? D[id].safe : D[id].pick, rr = rem === 5 ? 0 : rem;
  const o = { name: `${id} ${REM[rem]} / ${CH[c]}`, rule: id, method: 'b', remedy: rem, child: c, n: 0, ...cell(LENS.flatMap(l => set[l]), c, rr, ++sd) };
  o.n = o.boards; o.byLen = Object.fromEntries(LENS.map(l => [l, set[l].length ? (({ boards, failRate, meanSolved, median, p95, undosSolved }) => ({ boards, failRate, meanSolved, median, p95, undosSolved }))(cell(set[l], c, rr, ++sd)) : null]));
  rows.push(o); by[id + rem + c] = o;
}
lap('main');

// 3. 確かめ: (i) 状態の図を各担当の数と照合 (ii) 遊ばせた結果を、確率を1手ずつ送る厳密な計算と照合 (iii) 1手戻しは履歴の木で照合
const chk = { graph: { boards: 0, lenMismatch: 0, deadMismatch: 0, pDeadMismatch: 0 }, exact: [], undoTree: [] }, EX = new Map();
for (const id in D) for (const g of D[id].all) { const o = g.owner(); chk.graph.boards++; if (o.len !== g.len) chk.graph.lenMismatch++; if (o.dead !== g.dead.filter(Boolean).length) chk.graph.deadMismatch++; g.pDead = o.pDead; }
function id0(g) { return !g.dead.includes(true); }
for (const id in D) for (const [c, rem] of [['K', 0], ['L', 0], ['R', 1], ['L', 1], ['K', 1], ['L', 3], ['K', 3]]) {
  const e = D[id].all.map(g => exact(g, c, rem)); if (c === 'K' && rem === 3) D[id].all.forEach((g, i) => { g.eUndo = e[i].undos; g.eOps = e[i].meanSolved; }); if (c === 'K' && rem === 0) D[id].all.forEach((g, i) => { if (Math.abs(e[i].inDead - g.pDead) > e[i].alive + 1e-9) chk.graph.pDeadMismatch++; });
  const ps = mean(e.map(x => x.pSolve)), m = sum(e.map(x => x.pSolve * (x.meanSolved || 0))) / sum(e.map(x => x.pSolve)), o = by[id + rem + c];
  chk.exact.push({ rule: id, remedy: rem, child: c, failExact: rd(1 - ps, 4), failPlayed: o.failRate, meanExact: rd(m, 2), meanPlayed: o.meanSolved, undosExact: rem ? rd(mean(e.map(x => x.undos)), 2) : undefined }); }
for (const id of ['V1', 'V2']) for (const c of ['R', 'L', 'K']) { const gs = [], ex = []; for (const g of D[id].all) { if (g.N > 60 || gs.length >= 25) continue; const e = exactUndo(g, c, .5, 600); if (e) { gs.push(g); ex.push(e); } }
  const o = cell(gs, c, 2, ++sd, 1000), ps = mean(ex.map(x => x.pSolve)); chk.undoTree.push({ rule: id, child: c, boards: gs.length, failExact: rd(1 - ps, 4), failPlayed: o.failRate, meanExact: rd(sum(ex.map(x => x.pSolve * x.meanSolved)) / sum(ex.map(x => x.pSolve)), 2), meanPlayed: o.meanSolved }); }
// (iv) 同じ段の別の盤面 (41〜80枚目) でも同じ傾向か
chk.otherBoards = []; for (const id in D) { const gs = LENS.flatMap(l => D[id].pool.filter(g => g.len === l).slice(PER, 2 * PER)); for (const rem of [0, 1, 2, 3]) { const o = cell(gs, 'K', rem, ++sd, 100), p = by[id + rem + 'K']; chk.otherBoards.push({ rule: id, remedy: rem, boards: gs.length, fail: o.failRate, failMain: p.failRate, cut: o.meanCut300, cutMain: p.meanCut300 }); } }
lap('check');

// 4. 選択の少なさ: 一本道 = 選ぶ場面が1つもない。正解だけ = 残った手はどれを打っても最短
function choice(g, prune) {
  const seen = new Set([0]), q = [0]; let one = true, only = true, sts = 0, multi = 0, legal = 0, safeM = 0, forced = 0;
  for (const s of q) { const M = prune ? g.next[s].filter(t => t < 0 || !g.dead[t]) : g.next[s], all = g.next[s].length; sts++; if (M.length > 1) one = false; if (all > 1) { multi++; legal += all; safeM += M.length; if (M.length === 1) forced++; }
    for (const t of M) { if (t >= 0 ? g.dist[t] !== g.dist[s] - 1 : g.dist[s] !== 1) only = false; if (t >= 0 && !seen.has(t)) { seen.add(t); q.push(t); } } }
  return { one, only, sts, multi, legal, safeM, forced };
}
const narrow = gs => { const a = gs.map(g => choice(g, false)), b = gs.map(g => choice(g, true)), sh = (x, k) => gs.length ? rd(mean(x.map(o => +o[k]))) : null; return { boards: gs.length, oneWayBefore: sh(a, 'one'), oneWay: sh(b, 'one'), onlyShortest: sh(b, 'only'), legalPerChoice: rd(sum(b.map(o => o.legal)) / sum(b.map(o => o.multi)), 2), safePerChoice: rd(sum(b.map(o => o.safeM)) / sum(b.map(o => o.multi)), 2), choiceLeavesOne: rd(sum(b.map(o => o.forced)) / sum(b.map(o => o.multi))) }; };
const scarcity = {};
for (const id in D) { const d = D[id], o = scarcity[id] = { pool: d.pool.length, generated: POOL, attempts: d.att, byLen: {}, all4: narrow(d.all) };
  for (const l of [1, 2, 3, 4, 5, 6, 7, 8]) { const p = d.pool.filter(g => g.len === l), s = p.filter(id0); if (!p.length) continue; o.byLen[l] = { shippable: p.length, safe: s.length, lostRate: rd(1 - s.length / p.length), safeOneWay: rd(mean(s.map(g => +choice(g).one))), safeOnlyShortest: rd(mean(s.map(g => +choice(g).only))), safeWithChoice: s.filter(g => !choice(g).one).length, generatedPerSafe: s.length ? rd(POOL / s.length, 1) : null, generatedPerSafeWithChoice: s.some(g => !choice(g).one) ? rd(POOL / s.filter(g => !choice(g).one).length, 1) : null, statesPerSafe: s.length ? rd(sum(p.map(g => g.N)) / s.length, 1) : null }; if (d.pick[l]) o.byLen[l].bounce = narrow(d.pick[l]); }
  const eq = LENS.map(l => o.byLen[l]); o.equalLen = { lostRate: rd(mean(eq.map(x => x.lostRate))), safeOneWay: rd(mean(eq.map(x => x.safeOneWay))) };
}
lap('scarcity');

// 5. 全状態の調査の大きさと、盤面に添えるときのバイト数
const size = {};
for (const id in D) { const gs = D[id].pool, a = gs.map(g => { const F = new Set(); g.next.forEach((m, i) => { if (!g.dead[i]) for (const t of m) if (t >= 0 && g.dead[t]) F.add(t); });
    let deadTree = 0; for (const f of F) { const sn = new Set([f]), q = [f]; for (const s of q) for (const t of g.next[s]) if (!sn.has(t)) { sn.add(t); q.push(t); } deadTree = Math.max(deadTree, q.length); }
    return { N: g.N, edges: sum(g.next.map(m => m.length)), F: F.size, bitmap: Math.ceil(g.N / 8), border: Math.min(Math.ceil(F.size * g.keyBits / 8), g.cells ? Math.ceil(g.cells / 8) : 1e9), deadTree, len: g.len }; });
  const st = k => { const v = a.map(x => x[k]).sort((p, q) => p - q); return { mean: rd(mean(v), 1), median: pct(v, .5), p95: pct(v, .95), max: v.at(-1) }; };
  size[id] = { boards: gs.length, states: st('N'), moves: st('edges'), borderStates: st('F'), bytesBitmap: st('bitmap'), bytesBorder: st('border'), deadSearchWorst: st('deadTree'), statesMeanByLen: Object.fromEntries(LENS.map(l => [l, rd(mean(a.filter(x => x.len === l).map(x => x.N)), 1)])) }; }
lap('size');

// 6. はじめから戻せるルール: 同じ盤面で比べる (V1 → 橋の板の本来のルール、V2 → 沈まない石)。リポジトリの (b) の盤面も同じ手数の段で遊ばせる
const rev = [];
const revRow = (name, gs, lens0) => { for (const c of ['K', 'L']) { const o = cell(gs, c, 0, ++sd, 40); rev.push({ name, child: c, ...o, lenMean: rd(mean(gs.map(g => g.len)), 2), lenBefore: lens0 ? rd(mean(lens0), 2) : undefined, opsPerLen: rd(o.meanSolved / mean(gs.map(g => g.len)), 2) }); } };
{ const src = D.V1.all, gs = src.map(g => { const z = lazyBridge(g.board), t = lazyBridge(g.board); z.len = lazyLen(t); z.seenStates = t.visited(); return z; }); size.V1.reversibleStatesToSolve = { mean: 0 }; { const v = gs.map(g => g.seenStates); size.V1.reversibleStatesToSolve = { mean: rd(mean(v), 1), max: Math.max(...v) }; } chk.reversibleUnsolved = gs.filter(g => g.len < 0).length; revRow('V1 の同じ盤面・板を何度でも動かせる', gs, src.map(g => g.len)); }
{ const src = D.V2.all, gs = src.map(g => build2R(g.board)); chk.reversibleDead2 = gs.filter(g => g.dead.includes(true)).length; revRow('V2 の同じ盤面・石が沈まない', gs, src.map(g => g.len)); size.V2.reversibleStates = rd(mean(gs.map(g => g.N)), 1); }
{ const got = repoBoards(SEED, PER, LENS); for (const l of LENS) got[l].forEach(g => { g.len = l; }); revRow('橋の板ゲーム本来の (b) 盤面', LENS.flatMap(l => got[l])); for (const l of LENS) { const o = cell(got[l], 'K', 0, ++sd, 40); rev.push({ name: `橋の板ゲーム本来の (b) 盤面 ${l}手`, child: 'K', ...o }); } }
lap('reversible');

// 7. 仮定を変える: もう1回押す確率 q、覚える子、飽きる子、気づかせるのを遅らせる、危ない所を見せない
const sens = [];
for (const id in D) { const A = D[id].all, add = (label, c, rem, q) => sens.push({ rule: id, label, child: c, remedy: rem, ...cell(A, c, rem, ++sd, 100, q) });
  for (const q of [0, .25, .75]) add(`(2) 続けて押す確率 ${q}`, 'K', 2, q);
  add('(1) すぐ気づく子', 'N', 1); add('(2) すぐ気づく子', 'N', 2); add('(2) 覚える子', 'M', 2); add('(3) 覚える子', 'M', 3); add('(1) 10手で飽きて押す子', 'B', 1); add('(2) 10手で飽きて押す子', 'B', 2);
  add('(3遅) 2手おくれて入る前まで戻す', 'K', 'd2'); add('(3遅) 動けなくなってから入る前まで戻す', 'K', 'dI'); add('(4見せない) 危ない所を選べなくする', 'K', 6); add('(4見せない) 1手先だけ見る子', 'L', 6); add('(3) 半分だけ考える子', 'H', 3); }
lap('sensitivity');

// 8. (3) の害の目盛り: 自動で戻された回数 ÷ でたらめに打つ子の期待値。10面つづけて遊ばせて、子どもの型を見分けられるか
const harm = {};
for (const id in D) { const r = rng(++sd), A = D[id].all, h = harm[id] = { expectedUndosPerBoard: rd(mean(A.map(g => g.eUndo)), 2), byLen: Object.fromEntries(LENS.map(l => [l, rd(mean(D[id].pick[l].map(g => g.eUndo)), 2)])), boardsWithNoUndo: A.filter(g => g.eUndo < 1e-9).length, series: {} };
  const use = A.filter(g => g.eUndo > 0); for (const n of [5, 10, 20]) for (const c of ['K', 'M', 'H', 'L', 'T']) { const v = []; for (let k = 0; k < 1000; k++) { let u = 0, e = 0; for (let j = 0; j < n; j++) { const g = r.pick(use); u += play(g, c, 3, r, .5, {}).undos; e += g.eUndo; } v.push(u / e); } (h.series[c] ||= {})[n] = { ratio: rd(mean(v)), over60: rd(mean(v.map(x => +(x >= .6)))) }; } 
  const t = by[id + '0T'].meanSolved; h.thinkerOps = t; const cut = (c, q) => q === 5 || q <= 3 ? by[id + q + c].meanCut300 : sens.find(s => s.rule === id && s.remedy === q && s.child === c).meanCut300, len = mean(A.map(g => g.len)), sl = mean(D[id].allSafe.map(g => g.len));
  // 考えない損 = 気づかずに続ける子の操作数 (300で打ち切り) ÷ 読める子の操作数。1に近いほど、考えても得をしない
  h.lossOfNotThinking = Object.fromEntries([1, 2, 'dI', 'd2', 3, 6, 5].map(q => { const base = q === 5 ? by[id + '5T'].meanCut300 : by[id + '0T'].meanCut300; return [q, { overThinker: rd(cut('K', q) / base, 2), overShortest: rd(cut('K', q) / (q === 5 ? sl : len), 2) }]; })); }
lap('harm');
const res = { id: 'N6', title: '手詰まりの救済をくらべる', conditions: { seed: SEED, pool: POOL, perCell: PER, lens: LENS, boards: Object.fromEntries(Object.keys(D).map(k => [k, D[k].all.length])), safeBoards: Object.fromEntries(Object.keys(D).map(k => [k, LENS.map(l => D[k].safe[l].length)])), playsPerBoard: 200, limit: LIMIT, ops: '打った手 (はね返り・自動戻しも含む) + 自分で押したボタン', again: 'ボタンで1手戻した後、続けてもう1回押す確率 0.5 (K, L)', children: CH, remedies: REM, unsolved: '中央値と95%点は、解けない回を無限大として全回から取る。meanSolved は解けた回だけの平均、meanCut300 は解けない回を300とした平均' }, rows, scarcity, size, reversible: rev, sensitivity: sens, harm, checks: chk, ...ms, totalMs: Math.round(performance.now() - T0) };
writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res.conditions)); console.log(JSON.stringify(ms), res.totalMs);
console.table(rows.map(({ name, boards, failRate, failSE, meanSolved, median, p95, meanCut300, undosSolved, undoShare, repeatShare }) => ({ name, boards, failRate, failSE, meanSolved, median, p95, meanCut300, undosSolved, undoShare, repeatShare })));
console.table(rows.filter(o => o.child === 'K').flatMap(o => LENS.map(l => ({ name: o.name, l, ...o.byLen[l] }))));
for (const id in scarcity) { console.log(id, JSON.stringify(scarcity[id].all4), JSON.stringify(scarcity[id].equalLen)); console.table(Object.entries(scarcity[id].byLen).map(([l, o]) => ({ l, ...o, bounce: undefined, b1: o.bounce?.oneWay, b1before: o.bounce?.oneWayBefore, bOnly: o.bounce?.onlyShortest, leave1: o.bounce?.choiceLeavesOne }))); }
console.log(JSON.stringify(size, null, 0)); console.table(rev); console.table(sens.map(({ rule, label, failRate, meanSolved, median, p95, meanCut300, undosSolved }) => ({ rule, label, failRate, meanSolved, median, p95, meanCut300, undosSolved })));
console.log(JSON.stringify(harm, null, 0)); console.log(JSON.stringify(chk.graph), chk.reversibleUnsolved, chk.reversibleDead2); console.table(chk.exact); console.table(chk.undoTree); console.table(chk.otherBoards); for (const id in harm) { console.log(id); console.table(harm[id].lossOfNotThinking); }
