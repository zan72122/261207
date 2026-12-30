// 比較実験: 掘る場所の配置を「逆生成」と「ランダム配置+事後検証」で作り、可解率と生成コストを測る。
//   node tools/trial.mjs            … 本番 (各段階・各方式 200 件)
// 結果は data/trial.json に保存し、TRIAL.md に貼る表を標準出力に出す。
import { writeFileSync, mkdirSync } from 'node:fs';
import { cpus } from 'node:os';
import * as B from '../src/board.js';

const N = 200, REPEAT = 7, BIAS_N = [3000, 3000, 1000, 300];
const SEED = { random: 1_000_000, reverse: 5_000_000, nocheck: 9_000_000, forward: 13_000_000 };
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1], mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const wilson = (k, n, z = 1.96) => { const p = k / n, d = 1 + z * z / n, m = p + z * z / (2 * n), s = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (m - s) / d), Math.min(1, (m + s) / d)]; };
const pct = (x, d = 1) => (100 * x).toFixed(d) + '%';
const GEN = {
  random: (st, seed, cost) => B.generateRandom(st, seed, cost),
  reverse: (st, seed, cost, visible = true) => B.generateReverse(st, seed, cost, { visible }),
  nocheck: (st, seed, cost) => B.generateReverse(st, seed, cost, { check: false }),
  forward: (st, seed, cost) => B.generateForward(st, seed, cost),
};
const NAME = { reverse: '逆生成', random: 'ランダム', nocheck: '逆順だけ(検査なし)', forward: '前から順+検査' }, ALL = ['reverse', 'random', 'nocheck', 'forward'];

// 厳しい見分け(8方向をぴったり区別し、余分な目印も、何もないことも見逃さない)。感度分析用。
const strictFit = (clue, landmarks, cell) => {
  const near = B.around(landmarks, cell);
  if (clue.kind === 's') return [...new Set(near.map((o) => o.type))].sort().join() === clue.heard.join();
  const key = (l) => l.map((o) => `${o.type}${o.dc}${o.dr}`).sort().join();
  return key(near) === key(clue.seen);
};

// ---- 1. 生のまま 200 件ずつ作り、可解率を数える ----
function raw(st, method) {
  const r = { solvable: 0, visible: 0, both: 0, strict: 0, reasons: {} };
  for (let i = 0; i < N; i++) {
    const b = GEN[method](st, SEED[method] + st.id * 100_000 + i);
    if (!B.wellFormed(b)) throw new Error('壊れた盤面 ' + method + ' ' + b.seed);
    const s = B.solve(b), v = B.allVisible(b);
    r.solvable += s.ok; r.visible += v; r.both += s.ok && v; r.strict += B.solve(b, undefined, strictFit, true).ok;
    if (!s.ok) r.reasons[s.reason] = (r.reasons[s.reason] || 0) + 1;
  }
  return r;
}

// ---- 2. 合格した盤面を n 件そろえるまでの費用。どの方式にも同じ最終検証をかける ----
// need: 'ship' = 本編に出せる(可解・隠れなし・形が正しい) / 'solve' = 可解だけ
function collect(st, method, need, n = N, offset = 0) {
  const cost = B.newCost(), accepted = [], t0 = performance.now(); let k = 0;
  while (accepted.length < n) {
    const b = GEN[method](st, SEED[method] + 20_000_000 + st.id * 4_000_000 + offset + k++, cost, need === 'ship');
    if (need === 'ship' ? B.shippable(b, cost) : B.solve(b, cost).ok) accepted.push(b);
  }
  return { ms: performance.now() - t0, cost, accepted, attempts: k };
}
// 順番のくせが出ないよう、回ごとに方式の順をずらして測り、中央値を取る
function costs(st) {
  const jobs = [['reverse', 'ship'], ['forward', 'ship'], ['random', 'ship'], ['reverse', 'solve'], ['random', 'solve']], out = {};
  for (let r = 0; r < REPEAT; r++) for (let j = 0; j < jobs.length; j++) { const [m, need] = jobs[(j + r) % jobs.length], c = collect(st, m, need), o = (out[m + ':' + need] ??= { times: [], cost: c.cost }); o.times.push(c.ms); }
  for (const o of Object.values(out)) { o.ms = med(o.times); o.min = Math.min(...o.times); o.max = Math.max(...o.times); }
  return out;
}

// ---- 3. できあがった盤面の偏り ----
function quality(boards) {
  const marks = [], walk = [], alike = []; let edge = 0; const cells = new Set();
  for (const b of boards) {
    const st = B.STAGES[b.stage], t = b.spots[b.chain.at(-1)];
    b.chain.forEach((s, i) => {
      const q = b.spots[s], near = B.around(b.landmarks, q), types = new Set(near.map((o) => o.type)); marks.push(near.length);
      alike.push(b.spots.filter((p, k) => k !== s && B.around(b.landmarks, p).some((o) => types.has(o.type))).length);
      if (i) { const p = b.spots[b.chain[i - 1]]; walk.push(Math.hypot(p.c - q.c, p.r - q.r)); }
    });
    edge += t.c === 0 || t.r === 0 || t.c === st.cols - 1 || t.r === st.rows - 1; cells.add(t.c + ',' + t.r);
  }
  return { n: boards.length, marksPerClue: mean(marks), walk: mean(walk), alike: mean(alike), edge, treasureCells: cells.size };
}

for (const st of B.STAGES) for (let i = 0; i < 2000; i++) { B.solve(B.generateRandom(st, i)); B.solve(B.generateReverse(st, i)); B.solve(B.generateForward(st, i)); } // JIT を温める

const out = { when: new Date().toISOString(), node: process.version, cpu: cpus()[0].model, N, REPEAT, stages: [] };
for (const st of B.STAGES) {
  const row = { stage: st.id, cells: B.islandCells(st).length, landmarks: st.landmarks.length, spots: st.kinds.length + st.decoys, kinds: st.kinds, raw: {}, cost: costs(st), quality: {} };
  for (const m of ALL) row.raw[m] = raw(st, m);
  for (const m of ['reverse', 'random']) row.quality[m] = quality(collect(st, m, 'ship', BIAS_N[st.id], 1_500_000).accepted);
  const a = row.quality.random, b = row.quality.reverse, p = (a.edge + b.edge) / (a.n + b.n); row.edgeZ = (a.edge / a.n - b.edge / b.n) / Math.sqrt(p * (1 - p) * (1 / a.n + 1 / b.n));
  out.stages.push(row); console.error('stage', st.id, 'done');
}
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../data/trial.json', import.meta.url), JSON.stringify(out, null, 1));

const L = [], WHY = { ambiguous: '候補が2つ以上', empty: '手がかりが空' };
L.push(`計測: ${out.when} / Node ${out.node} / ${out.cpu} / 時間は ${REPEAT} 回の中央値`, '');
L.push('### 可解率', '', '| 段階 | 方式 | 可解 | 可解率 | 95%信頼区間 | 隠れなし | 両方 | 主な失敗 |', '|---|---|--:|--:|---|--:|--:|---|');
for (const s of out.stages) for (const m of ALL) { const r = s.raw[m], ci = wilson(r.solvable, N); L.push(`| ${s.stage + 1} | ${NAME[m]} | ${r.solvable}/200 | ${pct(r.solvable / N)} | ${pct(ci[0])}–${pct(ci[1])} | ${r.visible} | ${r.both} | ${Object.entries(r.reasons).map(([k, v]) => `${WHY[k] || k} ${v}`).join('、') || 'なし'} |`); }
for (const m of ALL) { const k = out.stages.reduce((a, s) => a + s.raw[m].solvable, 0), b = out.stages.reduce((a, s) => a + s.raw[m].both, 0), ci = wilson(k, 800); L.push(`| **全部** | ${NAME[m]} | **${k}/800** | **${pct(k / 800)}** | ${pct(ci[0])}–${pct(ci[1])} | | ${b} | |`); }
const table = (title, need, ms) => {
  L.push('', '### ' + title, '', '| 段階 | 方式 | 作った島 | 捨てた島 | 採用率 | 合計時間 | 1枚あたり | 照合/枚 | 隠れ検査/枚 |', '|---|---|--:|--:|--:|--:|--:|--:|--:|');
  for (const s of out.stages) for (const m of ms) { const c = s.cost[m + ':' + need], q = c.cost; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.boards} | ${q.boards - N} | ${pct(N / q.boards, 2)} | ${c.ms.toFixed(1)} ms | ${(c.ms / N * 1000).toFixed(0)} µs | ${(q.matchTests / N).toFixed(0)} | ${(q.hiddenTests / N).toFixed(0)} |`); }
};
table('費用: 本編に出せる盤面を200件', 'ship', ['reverse', 'forward', 'random']); table('費用: 可解だけを条件に200件', 'solve', ['reverse', 'random']);
L.push('', '### 倍率', '', '| 段階 | 本編条件: 時間 | 本編条件: 島の数 | 本編条件: 照合回数 | 可解だけ: 時間 | 可解だけ: 島の数 | 可解だけ: 照合回数 |', '|---|--:|--:|--:|--:|--:|--:|');
for (const s of out.stages) L.push(`| ${s.stage + 1} | ${['ship', 'solve'].flatMap((n) => { const a = s.cost['random:' + n], b = s.cost['reverse:' + n]; return [a.ms / b.ms, a.cost.boards / b.cost.boards, a.cost.matchTests / b.cost.matchTests]; }).map((x) => x.toFixed(1)).join(' | ')} |`);
L.push('', '### 感度分析', '', '| 段階 | 逆生成 | ランダム | (参考)甘い判定のランダム |', '|---|--:|--:|--:|');
for (const s of out.stages) L.push(`| ${s.stage + 1} | ${pct(s.raw.reverse.strict / N)} | ${pct(s.raw.random.strict / N)} | ${pct(s.raw.random.solvable / N)} |`);
L.push('', '### 性質', '', '| 段階 | 方式 | 調べた枚数 | 手がかり1つの目印数 | 次の場所までの距離(マス) | 似た砂山の数 | 宝が島の端 | 端の差の z 値 |', '|---|---|--:|--:|--:|--:|--:|--:|');
for (const s of out.stages) for (const m of ['reverse', 'random']) { const q = s.quality[m]; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.n} | ${q.marksPerClue.toFixed(2)} | ${q.walk.toFixed(2)} | ${q.alike.toFixed(2)} | ${pct(q.edge / q.n)} | ${m === 'random' ? s.edgeZ.toFixed(1) : ''} |`); }
console.log(L.join('\n'));
