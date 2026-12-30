// 比較実験: 掘る場所の配置を「逆生成」と「ランダム配置+事後検証」で作り、可解率と生成コストを測る。
//   node tools/trial.mjs            … 全部を順に測り、表を標準出力に出す
//   node tools/trial.mjs time       … 時間を測る部分だけ(他の処理を止めて動かす) → data/trial-time.json
//   node tools/trial.mjs count      … 数えるだけの部分 → data/trial-count.json
//   node tools/trial.mjs table      … 上の2つを合わせて data/trial.json を作り、TRIAL.md に貼る表を標準出力に出す
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { cpus } from 'node:os';
import * as B from '../src/board.js';
import { POOL } from '../src/pool.js';

const N = 200, REPEAT = 7, BIAS_N = [3000, 3000, 1500, 600];
const SEED = { random: 1_000_000, reverse: 5_000_000, nocheck: 9_000_000, forward: 13_000_000, redraw: 17_000_000, oneTry: 21_000_000 };
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1], mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const wilson = (k, n, z = 1.96) => { const p = k / n, d = 1 + z * z / n, m = p + z * z / (2 * n), s = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (m - s) / d), Math.min(1, (m + s) / d)]; };
const pct = (x, d = 1) => (100 * x).toFixed(d) + '%';
const GEN = {
  random: (st, seed, cost) => B.generateRandom(st, seed, cost),
  reverse: (st, seed, cost, visible = true) => B.generateReverse(st, seed, cost, { visible }),
  nocheck: (st, seed, cost) => B.generateReverse(st, seed, cost, { check: false }),
  forward: (st, seed, cost) => B.generateForward(st, seed, cost),
  oneTry: (st, seed, cost, visible = true) => B.generateReverse(st, seed, cost, { visible, oneTry: true }),
  redraw: (st, seed, cost, visible = true) => B.generateRedraw(st, seed, cost, { visible }),
};
const NAME = { reverse: '逆生成', random: 'ランダム', nocheck: '逆順だけ(検査なし)', forward: '前から順+検査', redraw: 'ランダム(砂山だけ引き直し)' }, ALL = ['reverse', 'random', 'nocheck', 'forward'];

// 読み手のちがい(感度分析)。基準は「向き45度まで」。ゆるい側と厳しい側の両方を試す。
// far: 「となり」と「もう1マス先」を見分けない読み手。向きは45度まで
const farFit = (clue, landmarks, cell) => {
  const near = landmarks.filter((m) => { const d = Math.max(Math.abs(m.c - cell.c), Math.abs(m.r - cell.r)); return d === 1 || d === 2; });
  if (clue.kind === 's') return clue.heard.every((t) => near.some((o) => o.type === t));
  const oct = (x, y) => Math.round(Math.atan2(y, x) / (Math.PI / 4)), gap = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };
  const place = (i, used) => i === clue.seen.length || near.some((m, j) => !used.includes(j) && m.type === clue.seen[i].type && gap(oct(m.c - cell.c, m.r - cell.r), oct(clue.seen[i].dc, clue.seen[i].dr)) <= 1 && place(i + 1, [...used, j]));
  return place(0, []);
};
const READERS = { strict: [(...a) => strictFit(...a), true], base: [B.fits, false], d90: [B.fitsWith(2), false], any: [B.fitsWith(4), false], far: [farFit, false] };
const readAll = (boards) => Object.fromEntries(Object.entries(READERS).map(([k, [f, e]]) => [k, boards.filter((b) => B.solve(b, undefined, f, e).ok).length]));

// 厳しい見分け(8方向をぴったり区別し、余分な目印も、何もないことも見逃さない)。感度分析用。
const strictFit = (clue, landmarks, cell) => {
  const near = B.around(landmarks, cell);
  if (clue.kind === 's') return [...new Set(near.map((o) => o.type))].sort().join() === clue.heard.join();
  const key = (l) => l.map((o) => `${o.type}${o.dc}${o.dr}`).sort().join();
  return key(near) === key(clue.seen);
};

// ---- 1. 生のまま 200 件ずつ作り、可解率を数える ----
function raw(st, method) {
  const r = { solvable: 0, visible: 0, both: 0, reasons: {} }, all = [];
  for (let i = 0; i < N; i++) {
    const b = GEN[method](st, SEED[method] + st.id * 100_000 + i);
    if (!B.wellFormed(b)) throw new Error('壊れた盤面 ' + method + ' ' + b.seed);
    const s = B.solve(b), v = B.allVisible(b);
    r.solvable += s.ok; r.visible += v; r.both += s.ok && v; all.push(b);
    if (!s.ok) r.reasons[s.reason] = (r.reasons[s.reason] || 0) + 1;
  }
  r.read = readAll(all); return r;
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
  const jobs = [['reverse', 'ship'], ['forward', 'ship'], ['random', 'ship'], ['redraw', 'ship'], ['reverse', 'solve'], ['random', 'solve'], ['redraw', 'solve']], out = {};
  for (let r = 0; r < REPEAT; r++) for (let j = 0; j < jobs.length; j++) { const [m, need] = jobs[(j + r) % jobs.length], c = collect(st, m, need), o = (out[m + ':' + need] ??= { times: [], cost: c.cost }); o.times.push(c.ms); }
  for (const o of Object.values(out)) { o.ms = med(o.times); o.min = Math.min(...o.times); o.max = Math.max(...o.times); }
  return out;
}

// ---- 3. できあがった盤面の偏り ----
function quality(boards) {
  const per = { marks: [], walk: [], alike: [], edge: [] };
  for (const b of boards) {
    const st = B.STAGES[b.stage], t = b.spots[b.chain.at(-1)], marks = [], walk = [], alike = [];
    b.chain.forEach((s, i) => {
      const q = b.spots[s], near = B.around(b.landmarks, q), types = new Set(near.map((o) => o.type)); marks.push(near.length);
      alike.push(b.spots.filter((p, k) => k !== s && B.around(b.landmarks, p).some((o) => types.has(o.type))).length);
      if (i) { const p = b.spots[b.chain[i - 1]]; walk.push(Math.hypot(p.c - q.c, p.r - q.r)); }
    });
    per.marks.push(mean(marks)); per.walk.push(mean(walk)); per.alike.push(mean(alike)); per.edge.push(+(t.c === 0 || t.r === 0 || t.c === st.cols - 1 || t.r === st.rows - 1));
  }
  return { n: boards.length, read: readAll(boards), friendly: boards.filter(B.friendly).length, ...Object.fromEntries(Object.entries(per).map(([k, a]) => { const m = mean(a); return [k, { m, v: a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) }]; })) };
}
const zOf = (a, b, na, nb) => (b.m - a.m) / Math.sqrt(a.v / na + b.v / nb); // 逆生成 − ランダム

// ---- 4. 何がランダムの可解率を下げるのか。1つの条件だけを動かす対照 -----------------------
const CTRL_N = 20000;
let emptyN = 0; const rate = (st, seed) => { let k = 0; emptyN = 0; for (let i = 0; i < CTRL_N; i++) { const r = B.solve(B.generateRandom(st, seed + i)); k += r.ok; emptyN += r.reason === 'empty'; } return k / CTRL_N; };
function control() {
  const big = B.STAGES[3], total = big.kinds.length + big.decoys;
  return {
    island: B.STAGES.map((st) => rate({ ...st, kinds: 'ppp', decoys: 3 }, 30_000_000 + st.id * 100_000)),
    sparse: B.STAGES.map((st) => [rate({ ...st, landmarks: B.STAGES[0].landmarks, kinds: 'ppp', decoys: 3 }, 30_500_000 + st.id * 100_000), emptyN / CTRL_N]),
    decoys: [0, 3, 8, 14].map((d) => [d, rate({ ...big, decoys: d }, 31_000_000 + d * 100_000)]),
    steps: [1, 2, 3, 4, 6].map((n) => [n, rate({ ...big, kinds: big.kinds.slice(0, n), decoys: total - n }, 33_000_000 + n * 100_000)]),
  };
}
// ---- 5. 種を変えると倍率はどれだけ動くか(作った島の数) ------------------------------------
const spread = (st, need) => [1, 2, 3, 4, 5].map((k) => { const a = collect(st, 'random', need, N, 2_000_000 + k * 300_000).cost.boards, b = collect(st, 'reverse', need, N, 2_000_000 + k * 300_000).cost.boards; return a / b; });
// ---- 6. 逆生成は1手あたり何マス試しているか。1マスしか試さないとどうなるか --------------------
function tries(st) { const a = collect(st, 'reverse', 'solve').cost, b = collect(st, 'oneTry', 'solve', 200, 700_000).cost; return { perBoard: a.cellTries / a.boards, perStep: a.cellTries / a.boards / st.kinds.length, oneTry: 200 / b.boards }; }

for (const st of B.STAGES) for (let i = 0; i < 2000; i++) { B.solve(B.generateRandom(st, i)); B.solve(B.generateReverse(st, i)); B.solve(B.generateForward(st, i)); B.solve(B.generateRedraw(st, i)); } // JIT を温める

const F = (k) => new URL(`../data/${k}.json`, import.meta.url), save = (k, v) => writeFileSync(F(k), JSON.stringify(v, null, 1)), load = (k) => JSON.parse(readFileSync(F(k), 'utf8')), part = process.argv[2] || 'all';
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
if (part === 'all' || part === 'time') save('trial-time', { when: new Date().toISOString(), node: process.version, cpu: cpus()[0].model, stages: B.STAGES.map((st) => costs(st)) });
if (part === 'all' || part === 'count') save('trial-count', { control: control(), stages: B.STAGES.map((st) => {
  const row = { stage: st.id, cells: B.islandCells(st).length, landmarks: st.landmarks.length, spots: st.kinds.length + st.decoys, kinds: st.kinds, raw: {}, quality: {} };
  for (const m of ALL) row.raw[m] = raw(st, m);
  for (const m of ['reverse', 'random']) row.quality[m] = quality(collect(st, m, 'ship', BIAS_N[st.id], 1_500_000).accepted);
  const a = row.quality.random, b = row.quality.reverse, zp = (x, y) => { const p = (x + y) / (a.n + b.n); return (y / b.n - x / a.n) / Math.sqrt(p * (1 - p) * (1 / a.n + 1 / b.n)); };
  row.z = { ...Object.fromEntries(['marks', 'walk', 'alike', 'edge'].map((k) => [k, zOf(a[k], b[k], a.n, b.n)])), d90: zp(a.read.d90, b.read.d90), friendly: zp(a.friendly, b.friendly) };
  row.tries = tries(st); row.spread = { solve: spread(st, 'solve'), ship: spread(st, 'ship') }; row.pool = readAll(POOL[st.id].map((r) => B.unpack(st.id, r)));
  return row;
}) });
if (part === 'time' || part === 'count') process.exit(0);
const tm = load('trial-time'), ct = load('trial-count'), out = { when: tm.when, node: tm.node, cpu: tm.cpu, N, REPEAT, control: ct.control, stages: ct.stages.map((s, i) => ({ ...s, cost: tm.stages[i] })) }; save('trial', out);

const L = [], WHY = { ambiguous: '候補が2つ以上', empty: '手がかりが空' };
L.push(`計測: ${out.when} / Node ${out.node} / ${out.cpu} / 時間は ${REPEAT} 回の中央値`, '');
L.push('### 可解率', '', '| 段階 | 方式 | 可解 | 可解率 | 95%信頼区間 | 隠れなし | 両方 | 主な失敗 |', '|---|---|--:|--:|---|--:|--:|---|');
for (const s of out.stages) for (const m of ALL) { const r = s.raw[m], ci = wilson(r.solvable, N); L.push(`| ${s.stage + 1} | ${NAME[m]} | ${r.solvable}/200 | ${pct(r.solvable / N)} | ${pct(ci[0])}–${pct(ci[1])} | ${r.visible} | ${r.both} | ${Object.entries(r.reasons).map(([k, v]) => `${WHY[k] || k} ${v}`).join('、') || 'なし'} |`); }
for (const m of ALL) { const k = out.stages.reduce((a, s) => a + s.raw[m].solvable, 0), b = out.stages.reduce((a, s) => a + s.raw[m].both, 0), ci = wilson(k, 800); L.push(`| **全部** | ${NAME[m]} | **${k}/800** | **${pct(k / 800)}** | ${pct(ci[0])}–${pct(ci[1])} | | ${b} | |`); }
const table = (title, need, ms) => {
  L.push('', '### ' + title, '', '| 段階 | 方式 | 作った島 | 捨てた島 | 採用率 | 合計時間 | 1枚あたり | 照合/枚 | 隠れ検査/枚 |', '|---|---|--:|--:|--:|--:|--:|--:|--:|');
  for (const s of out.stages) for (const m of ms) { const c = s.cost[m + ':' + need], q = c.cost; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.boards} | ${q.boards - N} | ${pct(N / q.boards, 2)} | ${c.ms.toFixed(1)} ms | ${(c.ms / N * 1000).toFixed(0)} µs | ${(q.matchTests / N).toFixed(0)} | ${(q.hiddenTests / N).toFixed(0)} |`); }
};
table('費用: 本編に出せる盤面を200件', 'ship', ['reverse', 'forward', 'random', 'redraw']); table('費用: 可解だけを条件に200件', 'solve', ['reverse', 'random', 'redraw']);
const r2 = (x) => String(+x.toPrecision(2));
L.push('', '### 倍率', '', '| 段階 | 可解だけ: 時間 | 可解だけ: 島の数 | 可解だけ: 照合回数 | 本編条件: 時間 | 本編条件: 島の数 | 本編条件: 照合回数 |', '|---|--:|--:|--:|--:|--:|--:|');
for (const s of out.stages) L.push(`| ${s.stage + 1} | ${['solve', 'ship'].flatMap((n) => { const a = s.cost['random:' + n], b = s.cost['reverse:' + n]; return [a.ms / b.ms, a.cost.boards / b.cost.boards, a.cost.matchTests / b.cost.matchTests]; }).map(r2).join(' | ')} |`);
L.push('', '### 工夫したランダム', '', '| 段階 | 可解だけ: 素直なランダム | 可解だけ: 工夫したランダム | 本編条件: 素直なランダム | 本編条件: 工夫したランダム |', '|---|--:|--:|--:|--:|'); for (const s of out.stages) L.push(`| ${s.stage + 1} | ${['solve', 'ship'].flatMap((n) => ['random', 'redraw'].map((m) => r2(s.cost[m + ':' + n].ms / s.cost['reverse:' + n].ms))).join(' | ')} |`);
L.push('', '### 試したマス', '', '| 段階 | 目印の並び1組から完成する割合 | そのために試したマス(島1枚) | 同じく1手あたり | 1手1マスしか試さない場合 | ランダム |', '|---|--:|--:|--:|--:|--:|'); for (const s of out.stages) L.push(`| ${s.stage + 1} | ${pct(N / s.cost['reverse:solve'].cost.boards)} | ${s.tries.perBoard.toFixed(1)} | ${s.tries.perStep.toFixed(1)} | ${pct(s.tries.oneTry, 2)} | ${pct(N / s.cost['random:solve'].cost.boards, 2)} |`);
L.push('', '### 種を変えた時', '', '| 段階 | 作った島の数の倍率(可解だけ、種5通り) | 同じく本編条件 |', '|---|---|---|'); for (const s of out.stages) L.push(`| ${s.stage + 1} | ${['solve', 'ship'].map((n) => s.spread[n].slice().sort((a, b) => a - b).map(r2).join('、')).join(' | ')} |`);
L.push('', '### 読み手のちがい', '', '| 段階 | 盤面 | 厳しい(8方向を正確に) | 基準(45度まで) | 90度まで許す | 向きを見ない | 2マス先もとなりと読む |', '|---|---|--:|--:|--:|--:|--:|');
for (const s of out.stages) for (const [n, r, N_] of [['逆生成', s.raw.reverse.read, N], ['ランダム', s.raw.random.read, N], ['本編の200枚', s.pool, 200]]) L.push(`| ${s.stage + 1} | ${n} | ${['strict', 'base', 'd90', 'any', 'far'].map((k) => pct(r[k] / N_)).join(' | ')} |`);
L.push('', '### 対照A 島だけを変える', '', '| ランダムの可解率(手数3・外れ3に固定) | 段階1の広さ | 段階2の広さ | 段階3の広さ | 段階4の広さ |', '|---|--:|--:|--:|--:|', `| 目印も一緒に増やす(5 / 7 / 8 / 10個) | ${out.control.island.map((x) => pct(x)).join(' | ')} |`, `| 目印は5個のまま | ${out.control.sparse.map((q) => pct(q[0])).join(' | ')} |`, `| 　そのうち、手がかりが空で行き止まった割合 | ${out.control.sparse.map((q) => pct(q[1])).join(' | ')} |`);
L.push('', '### 対照B 外れの数だけを変える', '', `| 外れの砂山(段階4の島、手数6) | ${out.control.decoys.map((q) => q[0] + '個').join(' | ')} |`, '|---|' + '--:|'.repeat(out.control.decoys.length), `| ランダムの可解率 | ${out.control.decoys.map((q) => pct(q[1], 2)).join(' | ')} |`);
L.push('', '### 対照C 手数だけを変える', '', `| 手数(段階4の島、砂山は合計14個のまま) | ${out.control.steps.map((q) => q[0] + '手').join(' | ')} |`, '|---|' + '--:|'.repeat(out.control.steps.length), `| ランダムの可解率 | ${out.control.steps.map((q) => pct(q[1], 2)).join(' | ')} |`);
L.push('', '### 性質', '', '| 段階 | 方式 | 調べた枚数 | 手がかり1つの目印数 | 次の場所までの距離(マス) | 似た砂山の数 | 宝が島の端 |', '|---|---|--:|--:|--:|--:|--:|');
for (const s of out.stages) { for (const m of ['reverse', 'random']) { const q = s.quality[m]; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.n} | ${q.marks.m.toFixed(2)} | ${q.walk.m.toFixed(2)} | ${q.alike.m.toFixed(2)} | ${pct(q.edge.m)} |`); } L.push(`| ${s.stage + 1} | 差の z 値(逆生成−ランダム) | | ${['marks', 'walk', 'alike', 'edge'].map((k) => s.z[k].toFixed(1)).join(' | ')} |`); }
L.push('', '### 合格した盤面どうし', '', '| 段階 | 方式 | 調べた枚数 | 90度の見間違いでも解ける | 向きを見なくても解ける | 5歳児向けの条件も満たす |', '|---|---|--:|--:|--:|--:|'); for (const s of out.stages) { for (const m of ['reverse', 'random']) { const q = s.quality[m]; L.push(`| ${s.stage + 1} | ${NAME[m]} | ${q.n} | ${pct(q.read.d90 / q.n)} | ${pct(q.read.any / q.n)} | ${pct(q.friendly / q.n)} |`); } L.push(`| ${s.stage + 1} | 差の z 値(逆生成−ランダム) | | ${s.z.d90.toFixed(1)} | | ${s.z.friendly.toFixed(1)} |`); }
console.log(L.join('\n'));
