// node run.mjs → result.json, boards_a.jsonl, boards_b.jsonl を書く
import { writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = '/home/user/261207/opus56-burn-wave2/trials/pcg';
const { compile, reach } = await import(REPO + '/src/rules.mjs');
const { solve } = await import(REPO + '/src/solver.mjs');
const { dupKey } = await import(REPO + '/src/codec.mjs');
const { rng, classOf, opts, CLASSES } = await import(REPO + '/src/common.mjs');
import { generate, toBoard, setLensOut, K_, resetCount, cfg } from './fastgen.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), SEED = 555002, N = 3000;
opts.feasible = true;
const now = () => performance.now(), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];

// 生成（整数の配列へ）→ 形の変換 → 検証（compile + BFS）を、まとめて別々に測る
function batch(m, n, seed) {
  const out = new Int32Array(n * 8), lens = new Int32Array(n * 4), r = rng(seed);
  setLensOut(lens); resetCount();
  const t0 = now(); for (let i = 0; i < n; i++) generate(m, classOf(i), r, out, i * 8);
  const t1 = now(), work = { ...K_ }, boards = new Array(n); for (let i = 0; i < n; i++) boards[i] = toBoard(classOf(i), out, i * 8, lens);
  const t2 = now(), res = new Array(n); for (let i = 0; i < n; i++) res[i] = solve(compile(boards[i]));
  const t3 = now();
  return { out, boards, res, work, genMs: t1 - t0, convMs: t2 - t1, verMs: t3 - t2 };
}

function row(name, m, n, b) {
  const { out, boards, res, work } = b, hist = {}, byClass = {}, seen = new Set();
  let pass = 0, ship = 0, ge3 = 0, ge5 = 0, sum = 0, st = 0, stMax = 0, capped = 0, dup = 0, laid = 0;
  let steps = 0, viol = 0, tight = 0, stepsMax = 0, redrawn = 0, finalTry = 0, zero = 0, attMax = 0;
  for (let i = 0; i < n; i++) {
    const s = res[i], cls = classOf(i), c = byClass[cls] ??= { n: 0, pass: 0, lenSum: 0, attempts: 0, ship: 0, ge3: 0, ge5: 0, states: 0 }, tries = out[i * 8 + 6];
    c.n++; c.attempts += tries; c.states += s.states; st += s.states; if (s.states > stMax) stMax = s.states; if (s.capped) capped++;
    if (tries > 60) redrawn++; finalTry += (tries - 1) % 60 + 1; attMax = Math.max(attMax, tries);
    laid += boards[i].planks.filter(p => p.at !== 'S').length;
    if (m === 'b') { const k = out[i * 8 + 7]; steps += k; stepsMax = Math.max(stepsMax, k); if (s.length > k || !s.solvable) viol++; if (s.length === k) tight++; }
    if (!s.solvable) continue;
    pass++; c.pass++; c.lenSum += s.length; sum += s.length; hist[s.length] = (hist[s.length] || 0) + 1; if (s.length === 0) zero++;
    const key = dupKey(boards[i]); if (seen.has(key)) { dup++; continue; } seen.add(key);
    if (s.length < 1 || s.length > 8) continue;
    ship++; c.ship++; if (s.length >= 3) { ge3++; c.ge3++; } if (s.length >= 5) { ge5++; c.ge5++; }
  }
  for (const c of Object.values(byClass)) { c.passRate = c.pass / c.n; c.meanLen = c.lenSum / c.pass; c.attemptsMean = c.attempts / c.n; delete c.lenSum; }
  const per = d => ({ attempts: work.attempts / d, rocks: work.rocks / d, planks: work.planks / d, rand: work.rand / d, slotScans: work.scans / d, floods: work.floods / d, verStates: st / d });
  const o = { name, method: m, n, pass, ship, meanLen: sum / pass, hist, ge3, ge5, attemptsMean: work.attempts / n, attemptsMax: attMax, statesTotal: st, statesMax: stMax, capped,
    genMs: b.genMs, convMs: b.convMs, verMs: b.verMs, passRate: pass / n, duplicates: dup, zeroLen: zero, laidMean: laid / n,
    specsMean: work.specs / n, redrawnBoards: redrawn, finalSpecAttemptsMean: finalTry / n,
    failReasons: m === 'a' ? { C1: work.f1, C2: work.f2, C3: work.f3, placing: work.f4 } : { noMove: work.f1, notBackToBank: work.f2, noRoomForRocks: work.f3 },
    workPerBoard: per(n), workPerShip: per(ship), workPerGe3: per(ge3), workPerGe5: per(ge5), byClass };
  if (m === 'b') Object.assign(o, { stepsMean: steps / n, stepsMax, boundViolations: viol, tight, tightRate: tight / n });
  return o;
}

// ビット盤の間違い探し: rules.mjs の compile だけを使って C1〜C3・岩の数を確かめ直し、落ちた理由も分ける
function audit(m, b) {
  let c1 = 0, c2 = 0, c3 = 0, rocksOut = 0, staticCut = 0, searchOnly = 0;
  b.boards.forEach((bd, i) => {
    const cb = compile(bd), have = new Set(cb.lens), ok = cb.slots.filter(s => have.has(s.len));
    const deg = new Uint8Array(cb.N); ok.forEach(s => { deg[s.a] = 1; deg[s.b] = 1; });
    if (deg.some(v => !v)) c1++;
    if ([...have].some(d => ok.filter(s => s.len === d).length < 2)) c2++;
    if (reach(cb, cb.start, 0) >> 1 & 1) c3++;
    const [lo, hi] = CLASSES[classOf(i)].rocks; if (bd.rocks.length < lo || bd.rocks.length > hi) rocksOut++;
    if (!b.res[i].solvable) {
      let mk = 1; for (let g = true; g;) { g = false; for (const s of ok) if ((mk >> s.a & 1) !== (mk >> s.b & 1)) { mk |= 1 << s.a | 1 << s.b; g = true; } }
      if (mk >> 1 & 1) searchOnly++; else staticCut++;
    }
  });
  return { violateC1: c1, violateC2: c2, violateC3: c3, rocksOutOfRange: rocksOut, failStaticDisconnected: staticCut, failOnlySearchFinds: searchOnly };
}

// JIT の温め（捨てる）: 両方式 300 面ずつを3回
for (let k = 0; k < 3; k++) for (const m of ['a', 'b']) batch(m, 300, 900 + k);

// 本計測: 5回くり返し、順番を入れかえて時間の中央値を取る（盤面は毎回同じ）
const reps = { a: [], b: [] };
for (let k = 0; k < 5; k++) for (const m of k % 2 ? ['b', 'a'] : ['a', 'b']) reps[m].push(batch(m, N, SEED));
const rows = [];
for (const m of ['a', 'b']) {
  const b = reps[m][0], o = row(m === 'a' ? '(a) ランダム＋制約チェック（ビット盤）' : '(b) 逆向き生成（ビット盤）', m, N, b);
  for (const k of ['genMs', 'convMs', 'verMs']) { o[k] = med(reps[m].map(x => x[k])); o[k + 'Reps'] = reps[m].map(x => +x[k].toFixed(2)); }
  o.msPerShip = { gen: o.genMs / o.ship, genVer: (o.genMs + o.verMs) / o.ship };
  o.audit = audit(m, b); rows.push(o);
  writeFileSync(join(HERE, `boards_${m}.jsonl`), b.boards.slice(0, 1000).map((bd, i) => { const s = b.res[i];
    return JSON.stringify({ i, cls: classOf(i), ...bd, ok: s.solvable, len: s.length, ...(m === 'b' ? { steps: b.out[i * 8 + 7] } : {}), states: s.states, attempts: b.out[i * 8 + 6], solution: s.solution }); }).join('\n') + '\n');
}

// 種によるばらつき（10種 × 3,000）
const spread = {};
for (const m of ['a', 'b']) {
  const a = []; for (let k = 0; k < 10; k++) a.push(row('', m, N, batch(m, N, 555100 + k)));
  const f = g => { const v = a.map(g).sort((x, y) => x - y); return { mean: v.reduce((x, y) => x + y) / v.length, min: v[0], max: v.at(-1) }; };
  const cls = {}; for (const c of 'SML') { const t = { n: 0, pass: 0, ship: 0, ge3: 0, ge5: 0, attempts: 0, states: 0 }; for (const x of a) for (const k in t) t[k] += x.byClass[c][k];
    cls[c] = { ...t, passRate: t.pass / t.n, statesPerShip: t.states / t.ship, statesPerGe5: t.states / t.ge5, boardsPerGe5: t.n / t.ge5, attemptsPerGe5: t.attempts / t.ge5 }; }
  spread[m] = { byClassTotal: cls, seeds: 10, n: N, passRate: f(x => x.passRate), meanLen: f(x => x.meanLen), attemptsMean: f(x => x.attemptsMean), ship: f(x => x.ship), attemptsPerShip: f(x => x.workPerShip.attempts),
    rocksPerShip: f(x => x.workPerShip.rocks), planksPerShip: f(x => x.workPerShip.planks), randPerShip: f(x => x.workPerShip.rand), attemptsPerGe3: f(x => x.workPerGe3.attempts), attemptsPerGe5: f(x => x.workPerGe5.attempts),
    verStatesPerShip: f(x => x.workPerShip.verStates), ge3OfPass: f(x => x.ge3 / x.ship), statesMax: f(x => x.statesMax), ...(m === 'b' ? { boundViolations: a.reduce((s, x) => s + x.boundViolations, 0), tightRate: f(x => x.tightRate), stepsMean: f(x => x.stepsMean) } : {}) };
}

// 仕様の文章があいまいな所を変えたとき（同じ種）
const variants = [];
const vary = (name, m, ch) => { const keep = { ...cfg }; Object.assign(cfg, ch); const x = row(name, m, N, batch(m, N, SEED)); Object.assign(cfg, keep);
  variants.push({ name, method: m, passRate: x.passRate, meanLen: x.meanLen, ship: x.ship, ge3: x.ge3, ge5: x.ge5, attemptsMean: x.attemptsMean, laidMean: x.laidMean, workPerShip: x.workPerShip, ...(m === 'b' ? { boundViolations: x.boundViolations, tightRate: x.tightRate, stepsMean: x.stepsMean } : {}) }); };
vary('(a) C1 で岸を足場に数えない', 'a', { bankC1: false });
vary('(a) 板を川に置く確率 0.8', 'a', { stackP: 0.2 });
vary('(a) 板を川に置く確率 0.2', 'a', { stackP: 0.8 });
vary('(b) 手前へ寄せる重みなし', 'b', { leftBias: false });
vary('(b) ほかの板を後ろにつなぐ確率 0.8', 'b', { stackP: 0.2 });
vary('(b) ほかの板を後ろにつなぐ確率 0.2', 'b', { stackP: 0.8 });

// 元の試行の公開データ（boards_*.jsonl）から、最後に使った仕様での試行回数を計算して並べる
const orig = {};
for (const m of ['a', 'b']) { const L = readFileSync(`${REPO}/data/boards_${m}.jsonl`, 'utf8').trim().split('\n').map(x => JSON.parse(x));
  orig[m] = { n: L.length, attemptsMean: L.reduce((s, x) => s + x.attempts, 0) / L.length, finalSpecAttemptsMean: L.reduce((s, x) => s + (x.attempts - 1) % 60 + 1, 0) / L.length, redrawnBoards: L.filter(x => x.attempts > 60).length, laidMean: L.reduce((s, x) => s + x.planks.filter(p => p.at !== 'S').length, 0) / L.length }; }

writeFileSync(join(HERE, 'result.json'), JSON.stringify({ id: 'I2', title: '生成器2方式の独立再実装（ビット盤で同じ土俵）', conditions: { n: N, seed: SEED, feasible: true, classes: 'classOf(i)', warmup: '300面×3回×2方式（結果に入れない）', timing: '5回の中央値。gen=整数配列への生成, conv=rules.mjsの形への変換, ver=compile+BFS', node: process.version }, rows, spread, variants, original: orig }, null, 1));
const f = x => +x.toFixed(3);
for (const o of rows) console.log(o.method, JSON.stringify({ pass: o.pass, rate: f(o.passRate), ship: o.ship, meanLen: f(o.meanLen), hist: o.hist, ge3: o.ge3, ge5: o.ge5, att: f(o.attemptsMean), fin: f(o.finalSpecAttemptsMean), redrawn: o.redrawnBoards, laid: f(o.laidMean), st: o.statesTotal, stMax: o.statesMax, gen: f(o.genMs), conv: f(o.convMs), ver: f(o.verMs), steps: o.stepsMean, stepsMax: o.stepsMax, viol: o.boundViolations, tight: o.tight, fail: o.failReasons, audit: o.audit, perBoard: o.workPerBoard, perShip: o.workPerShip, byClass: o.byClass }));
console.log(JSON.stringify(spread, null, 0)); console.log(JSON.stringify(variants, (k, v) => typeof v === 'number' ? f(v) : v)); console.log(JSON.stringify(orig));
