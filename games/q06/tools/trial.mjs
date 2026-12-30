// 比較実験: 掘る場所の配置を「逆生成」と「ランダム配置+事後検証」で作り、可解率と生成コストを測る。
//   node tools/trial.mjs            … 本番 (各段階・各方式 200 件)
// 結果は data/trial.json に保存し、TRIAL.md に貼る表を標準出力に出す。
import { writeFileSync, mkdirSync } from 'node:fs';
import { cpus } from 'node:os';
import * as B from '../src/board.js';

const N = 200, REPEAT = 7, ATTEMPT_CAP = 3_000_000;
const SEED = { random: 1_000_000, reverse: 5_000_000, nocheck: 9_000_000 };
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const wilson = (k, n, z = 1.96) => {
  const p = k / n, d = 1 + z * z / n, m = p + z * z / (2 * n), s = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, (m - s) / d), Math.min(1, (m + s) / d)];
};
const pct = (x, d = 1) => (100 * x).toFixed(d) + '%';
const GEN = {
  random: (st, seed, cost) => B.generateRandom(st, seed, cost),
  reverse: (st, seed, cost) => B.generateReverse(st, seed, cost),
  nocheck: (st, seed, cost) => B.generateReverse(st, seed, cost, { check: false }),
};

// 厳しい見分け(8方向をぴったり区別し、余分な目印も見逃さない)での判定。感度分析用。
const strictFit = (clue, landmarks, cell) => {
  const near = B.around(landmarks, cell);
  if (clue.kind === 's') return [...new Set(near.map((o) => o.type))].sort().join() === clue.heard.join();
  const key = (l) => l.map((o) => `${o.type}${o.dc}${o.dr}`).sort().join();
  return key(near) === key(clue.seen);
};

// ---- 1. 生のまま 200 件ずつ作り、可解率を数える ----
function raw(st, method) {
  const r = { solvable: 0, visible: 0, both: 0, strict: 0, reasons: {}, steps: [] };
  for (let i = 0; i < N; i++) {
    const b = GEN[method](st, SEED[method] + st.id * 100_000 + i);
    if (!B.wellFormed(b)) throw new Error('壊れた盤面 ' + method + ' ' + b.seed);
    const s = B.solve(b), v = B.allVisible(b);
    r.solvable += s.ok; r.visible += v; r.both += s.ok && v; r.strict += B.solve(b, undefined, strictFit).ok;
    r.reasons[s.reason] = (r.reasons[s.reason] || 0) + 1;
    if (!s.ok) r.steps.push(s.step);
  }
  return { ...r, meanFailStep: mean(r.steps), steps: undefined };
}

// ---- 2. 「本編に出せる盤面」を 200 件そろえるまでの費用 ----
function costOf(st, method, offset = 0, repeat = REPEAT) {
  const times = [], verify = []; let cost, accepted, attempts;
  for (let rep = 0; rep < repeat; rep++) {
    cost = B.newCost(); accepted = []; attempts = 0; let tv = 0;
    const t0 = performance.now();
    while (accepted.length < N && attempts < ATTEMPT_CAP) {
      const b = GEN[method](st, SEED[method] + 20_000_000 + st.id * 4_000_000 + offset + attempts, cost);
      attempts++;
      const a = performance.now();
      const ok = B.shippable(b, cost);
      tv += performance.now() - a;
      if (ok) accepted.push(b);
    }
    times.push(performance.now() - t0); verify.push(tv);
  }
  return { accepted, attempts, ms: med(times), verifyMs: med(verify), cost };
}

// ---- 3. できあがった盤面の偏り ----
function quality(boards) {
  const marks = [], walk = [], alike = [], edge = []; const heat = {};
  for (const b of boards) {
    const st = B.STAGES[b.stage];
    b.chain.forEach((s, i) => {
      const q = b.spots[s], near = B.around(b.landmarks, q);
      marks.push(near.length);
      const types = new Set(near.map((o) => o.type));
      alike.push(b.spots.filter((p, k) => k !== s && B.around(b.landmarks, p).some((o) => types.has(o.type))).length);
      if (i) { const p = b.spots[b.chain[i - 1]]; walk.push(Math.hypot(p.c - q.c, p.r - q.r)); }
    });
    const t = b.spots[b.chain.at(-1)];
    edge.push(+(t.c === 0 || t.r === 0 || t.c === st.cols - 1 || t.r === st.rows - 1));
    heat[t.c + ',' + t.r] = (heat[t.c + ',' + t.r] || 0) + 1;
  }
  return { marksPerClue: mean(marks), walk: mean(walk), alike: mean(alike), treasureOnEdge: mean(edge),
    treasureCells: Object.keys(heat).length, heat };
}
const tvd = (a, b) => { // 宝の場所の分布の差 (0=同じ 1=完全に別)
  const sum = (h) => Object.values(h).reduce((x, y) => x + y, 0), A = sum(a), C = sum(b);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].reduce((t, k) => t + Math.abs((a[k] || 0) / A - (b[k] || 0) / C), 0) / 2;
};

for (const st of B.STAGES) for (let i = 0; i < 3000; i++) { B.solve(B.generateRandom(st, i)); B.solve(B.generateReverse(st, i)); } // JIT を温める

const out = { when: new Date().toISOString(), node: process.version, cpu: cpus()[0].model, N, REPEAT, stages: [] };
for (const st of B.STAGES) {
  const rawR = {}, c = {}, q = {};
  for (const m of ['reverse', 'random', 'nocheck']) rawR[m] = raw(st, m);
  for (const m of ['reverse', 'random']) { const r = costOf(st, m); q[m] = quality(r.accepted); c[m] = { ...r, accepted: r.accepted.length }; }
  const row = { stage: st.id, cells: B.islandCells(st).length, landmarks: st.landmarks.length, spots: st.kinds.length + st.decoys, kinds: st.kinds, raw: rawR, cost: c, quality: q, tvd: tvd(q.reverse.heat, q.random.heat),
    tvdNoise: tvd(q.random.heat, quality(costOf(st, 'random', 2_000_000, 1).accepted).heat) };
  delete q.reverse.heat; delete q.random.heat;
  out.stages.push(row);
  console.error('stage', st.id, 'done');
}
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../data/trial.json', import.meta.url), JSON.stringify(out, null, 1));

const L = [];
L.push(`計測: ${out.when} / Node ${out.node} / ${out.cpu} / 時間は ${REPEAT} 回の中央値`, '');
L.push('### 可解率 (生のまま各200件)', '', '| 段階 | 方式 | 可解 | 可解率 | 95%信頼区間 | 見える | 可解かつ見える | 主な失敗 |', '|---|---|--:|--:|---|--:|--:|---|');
const NAME = { reverse: '逆生成', random: 'ランダム', nocheck: '逆順だけ(検査なし)' }, WHY = { ambiguous: '候補が2つ以上', empty: '手がかりが空', treasure: '' };
const tot = {};
for (const s of out.stages) for (const m of ['reverse', 'random', 'nocheck']) {
  const r = s.raw[m], ci = wilson(r.solvable, N); tot[m] ??= { s: 0, b: 0, strict: 0 }; tot[m].s += r.solvable; tot[m].b += r.both; tot[m].strict += r.strict;
  L.push(`| ${s.stage + 1} | ${NAME[m]} | ${r.solvable}/200 | ${pct(r.solvable / N)} | ${pct(ci[0])}–${pct(ci[1])} | ${r.visible} | ${r.both} | ${Object.entries(r.reasons).filter(([k]) => k !== 'treasure').map(([k, v]) => `${WHY[k] || k} ${v}`).join('、') || 'なし'} |`);
}
for (const m of ['reverse', 'random', 'nocheck']) { const ci = wilson(tot[m].s, 800); L.push(`| 全部 | ${NAME[m]} | ${tot[m].s}/800 | ${pct(tot[m].s / 800)} | ${pct(ci[0])}–${pct(ci[1])} | | ${tot[m].b} | |`); }
L.push('', '### 本編に出せる盤面を200件そろえる費用', '', '| 段階 | 方式 | 試行 | 捨てた数 | 採用率 | 合計時間 | 1枚あたり | うち検証 | 照合回数/枚 | マス検査/枚 |', '|---|---|--:|--:|--:|--:|--:|--:|--:|--:|');
for (const s of out.stages) for (const m of ['reverse', 'random']) {
  const c = s.cost[m];
  const made = c.cost.boards;
  L.push(`| ${s.stage + 1} | ${NAME[m]} | ${made} | ${made - c.accepted} | ${pct(c.accepted / made, 2)} | ${c.ms.toFixed(1)} ms | ${(c.ms / c.accepted * 1000).toFixed(0)} µs | ${pct(c.verifyMs / c.ms, 0)} | ${(c.cost.matchTests / c.accepted).toFixed(0)} | ${(c.cost.cellTests / c.accepted).toFixed(0)} |`);
}
L.push('', '| 段階 | 時間の倍率 (ランダム÷逆生成) | 作った島の数の倍率 | 照合回数の倍率 |', '|---|--:|--:|--:|');
for (const s of out.stages) { const a = s.cost.random, b = s.cost.reverse; L.push(`| ${s.stage + 1} | ${(a.ms / a.accepted / (b.ms / b.accepted)).toFixed(1)} | ${(a.cost.boards / a.accepted / (b.cost.boards / b.accepted)).toFixed(1)} | ${(a.cost.matchTests / a.accepted / (b.cost.matchTests / b.accepted)).toFixed(1)} |`); }
L.push('', '### 感度分析: 見分けを厳しくした場合の可解率 (8方向を区別し、余分な目印も見逃さない理想のプレイヤー)', '', '| 段階 | 逆生成 | ランダム |', '|---|--:|--:|');
for (const s of out.stages) L.push(`| ${s.stage + 1} | ${pct(s.raw.reverse.strict / N)} | ${pct(s.raw.random.strict / N)} |`);
L.push('', '### 採用された盤面の性質', '', '| 段階 | 方式 | 手がかり1つの目印数 | 次の場所までの距離(マス) | 似た砂山の数 | 宝が島の端 | 宝の場所の種類 | 宝の分布の差 (逆生成とランダム) | 同 (ランダムどうし=誤差の目安) |', '|---|---|--:|--:|--:|--:|--:|--:|--:|');
for (const s of out.stages) for (const m of ['reverse', 'random']) { const q = s.quality[m]; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.marksPerClue.toFixed(2)} | ${q.walk.toFixed(2)} | ${q.alike.toFixed(2)} | ${pct(q.treasureOnEdge, 0)} | ${q.treasureCells} | ${m === 'reverse' ? s.tvd.toFixed(2) : ''} | ${m === 'reverse' ? s.tvdNoise.toFixed(2) : ''} |`); }
console.log(L.join('\n'));
