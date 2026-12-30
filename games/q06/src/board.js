// 盤面モデル。DOM も Three.js も使わない純粋な計算だけを置く。
// ゲーム本編(src/main.js)・比較検証(tools/trial.mjs)・配置プール(tools/make-pool.mjs)が
// 同じこのファイルを読むので、「検証した規則」と「遊ぶ規則」がずれない。
//
// 用語
//   目印 (landmark) … ヤシ・鐘・カエルなど。絵と音を持つ。
//   砂山 (spot)     … 掘れる場所。見た目はどれも同じ。
//   鎖   (chain)    … 掘る順番。chain[0..n-2] は地図の切れ端、chain[n-1] が宝箱。
//   おまけ (decoy)  … 鎖に入らない砂山。貝が出る。
//   手がかり i       … chain[i] の場所を示す。手がかり0は最初から手元、i+1 は chain[i] から出る。

// ---- 決定的な乱数 -------------------------------------------------------
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = (n) => Math.floor(next() * n);
  next.shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  return next;
}

// ---- 目印の種類。tall は「真うしろの砂山を隠す」背の高さ --------------------
export const TALL = new Set(['palm', 'windmill', 'pillar', 'lighthouse', 'bell', 'parasol']);

// ---- 段階の定義 ---------------------------------------------------------
// kinds: 手がかりの出し方。p=絵(切れ端に描いた周囲)、s=音(巻き貝から聞こえる周囲の音)
export const STAGES = [
  { id: 0, cols: 5, rows: 4, landmarks: ['palm', 'parasol', 'drum', 'bell', 'boat'],
    kinds: 'ppp', decoys: 3 },
  { id: 1, cols: 6, rows: 5, landmarks: ['mushroom', 'mushroom', 'frog', 'parrot', 'palm', 'palm', 'windmill'],
    kinds: 'pspp', decoys: 5 },
  { id: 2, cols: 7, rows: 6, landmarks: ['statue', 'statue', 'pillar', 'pillar', 'drum', 'geyser', 'geyser', 'bell'],
    kinds: 'pspsp', decoys: 6 },
  { id: 3, cols: 8, rows: 7, landmarks: ['lighthouse', 'owl', 'owl', 'crystal', 'crystal', 'mushroom', 'mushroom', 'frog', 'frog', 'palm'],
    kinds: 'pspssp', decoys: 8 },
];

// 島の形: 角を落とした長方形。
const cellCache = new Map();
export function islandCells(stage) {
  if (cellCache.has(stage.id)) return cellCache.get(stage.id);
  const out = [];
  const hx = stage.cols / 2, hz = stage.rows / 2;
  for (let r = 0; r < stage.rows; r++) for (let c = 0; c < stage.cols; c++) {
    const x = Math.abs((c + 0.5 - hx) / hx), z = Math.abs((r + 0.5 - hz) / hz);
    if (Math.pow(x, 3) + Math.pow(z, 3) <= 1.0) out.push({ c, r });
  }
  cellCache.set(stage.id, out);
  return out;
}

// ---- 計数器。壁時計だけに頼らず、方式ごとの仕事量を比べるため -------------------
export function newCost() {
  return { boards: 0, cellTries: 0, landmarkDraws: 0, hiddenTests: 0, matchTests: 0, deadEnds: 0, solverRuns: 0, solverSteps: 0 };
}

// ---- 周囲を読む -----------------------------------------------------------
// 砂山のまわり 8 マスにある目印。絵の手がかりの中身はこれだけで決まる
// (絵の端には、2マス上下にある背の高い目印の一部が写ることもある。判定には使わない)。
export function around(landmarks, cell) {
  const out = [];
  for (const m of landmarks) {
    const dc = m.c - cell.c, dr = m.r - cell.r;
    if (Math.max(Math.abs(dc), Math.abs(dr)) === 1) out.push({ type: m.type, dc, dr });
  }
  return out;
}

const OCT = { '1,0': 0, '1,1': 1, '0,1': 2, '-1,1': 3, '-1,0': 4, '-1,-1': 5, '0,-1': 6, '1,-1': 7 };
const octant = (o) => OCT[o.dc + ',' + o.dr];

// 手がかりを作る。プレイヤーに見える・聞こえる情報だけで、砂山の番号は入れない。
export function makeClue(landmarks, cell, kind) {
  const near = around(landmarks, cell);
  if (kind === 's') return { kind, heard: [...new Set(near.map((o) => o.type))].sort() };
  return { kind, seen: near.map((o) => ({ type: o.type, dc: o.dc, dr: o.dr })) };
}

// 手がかりが砂山 cell に「当てはまって見えるか」。5歳児の見間違いを見込んで甘めに判定する:
//  - 絵: 描かれた目印が全部、向きの違い45度以内でそろっていれば当てはまる。
//        描かれていない目印が余分にあっても区別の根拠にしない。
//  - 音: 聞こえた種類の目印が全部となりにあれば当てはまる。向きと個数は分からない。
// slack は許す向きのずれ(45度を1とする)。4 なら向きを見ない読み方になる。
export const fitsWith = (slack) => (clue, landmarks, cell, cost) => {
  if (cost) cost.matchTests++;
  const near = around(landmarks, cell);
  if (clue.kind === 's') return clue.heard.every((t) => near.some((o) => o.type === t));
  const used = new Array(near.length).fill(false);
  const place = (i) => {
    if (i === clue.seen.length) return true;
    const want = clue.seen[i];
    for (let j = 0; j < near.length; j++) {
      if (used[j] || near[j].type !== want.type) continue;
      const d = Math.abs(octant(near[j]) - octant(want));
      if (Math.min(d, 8 - d) > slack) continue;
      used[j] = true;
      if (place(i + 1)) return true;
      used[j] = false;
    }
    return false;
  };
  return place(0);
};
export const fits = fitsWith(1);

const clueIsEmpty = (clue) => (clue.kind === 's' ? clue.heard.length : clue.seen.length) === 0;

// カメラは手前から見下ろす。すぐ手前に背の高い目印があると砂山が隠れる。
export function isHidden(landmarks, cell, cost) {
  if (cost) cost.hiddenTests++;
  return landmarks.some((m) => m.c === cell.c && m.r === cell.r + 1 && TALL.has(m.type));
}

// ---- 両方式に共通: 目印をばらまく ------------------------------------------
// 目印どうしは隣り合わない(絵が重ならず、間に掘る余地が残る)。
function scatterLandmarks(stage, rng, cost) {
  const cells = islandCells(stage);
  for (;;) {
    const placed = [];
    const order = rng.shuffle(cells.slice());
    for (const type of stage.landmarks) {
      let ok = null;
      for (const cell of order) {
        cost.landmarkDraws++;
        if (placed.some((p) => Math.max(Math.abs(p.c - cell.c), Math.abs(p.r - cell.r)) < 2)) continue;
        ok = cell; break;
      }
      if (!ok) break;
      placed.push({ type, c: ok.c, r: ok.r });
    }
    if (placed.length === stage.landmarks.length) return placed;
  }
}

const freeCells = (stage, landmarks) =>
  islandCells(stage).filter((q) => !landmarks.some((m) => m.c === q.c && m.r === q.r));

// 盤面データをまとめる。spots は掘る順が読み取れないよう座標順に並べ直す。
function assemble(stage, landmarks, chainCells, decoyCells, method, seed) {
  const all = [...chainCells.map((q, i) => ({ q, i })), ...decoyCells.map((q) => ({ q, i: -1 }))];
  all.sort((a, b) => a.q.r - b.q.r || a.q.c - b.q.c);
  const spots = all.map(({ q }) => ({ c: q.c, r: q.r }));
  const chain = [];
  all.forEach((e, idx) => { if (e.i >= 0) chain[e.i] = idx; });
  const clues = chain.map((s, i) => makeClue(landmarks, spots[s], stage.kinds[i]));
  return { stage: stage.id, method, seed, landmarks, spots, chain, clues };
}

// ---- 方式B: ランダム配置。良し悪しは見ずに置く(合否は solve が決める) ---------------
export function generateRandom(stage, seed, cost = newCost()) {
  const rng = makeRng(seed);
  cost.boards++;
  const landmarks = scatterLandmarks(stage, rng, cost);
  const cells = rng.shuffle(freeCells(stage, landmarks));
  const n = stage.kinds.length;
  return assemble(stage, landmarks, cells.slice(0, n), cells.slice(n, n + stage.decoys), 'random', seed);
}

// ---- 方式A: 逆生成 --------------------------------------------------------
// 完成状態 = 鎖は全部掘り終わり、おまけの砂山だけが手つかずで残っている。
// そこから「最後に掘った物」を1つずつ埋め戻す。i を埋め戻す瞬間に埋まっている砂山は、
// 前向きに遊んで i を探す瞬間に残っている砂山とちょうど同じ。だから、その場で
// 「手がかり i が今埋まっている他の砂山に当てはまらない」ことを1回確かめれば、
// その一手は前向きにも必ず一意に見つかる。これを n 手くり返す。
// check:false は検査を外した対照実験用、visible:false は「隠れない」条件を外した費用比較用、
// oneTry:true は1手につき1マスしか試さない「本当の一発」を量る対照用(どれもゲームでは使わない)。
export function generateReverse(stage, seed, cost = newCost(), { check = true, visible = check, oneTry = false } = {}) {
  const rng = makeRng(seed);
  for (;;) {
    cost.boards++;
    const landmarks = scatterLandmarks(stage, rng, cost);
    const cells = rng.shuffle(freeCells(stage, landmarks));
    const decoys = cells.slice(0, stage.decoys);
    if (visible && decoys.some((q) => isHidden(landmarks, q, cost))) { cost.deadEnds++; continue; }
    const rest = cells.slice(stage.decoys);
    const buried = decoys.slice();
    const chainCells = [];
    let ok = true;
    for (let i = stage.kinds.length - 1; i >= 0; i--) {
      let pick = -1;
      for (let k = 0; k < rest.length; k++) {
        if (!check) { pick = k; break; }
        if (oneTry && k) break;
        const cell = rest[k]; cost.cellTries++;
        if (visible && isHidden(landmarks, cell, cost)) continue;
        const clue = makeClue(landmarks, cell, stage.kinds[i]);
        if (clueIsEmpty(clue)) continue;
        if (buried.some((q) => fits(clue, landmarks, q, cost))) continue;
        pick = k; break;
      }
      if (pick < 0) { ok = false; break; }
      const cell = rest.splice(pick, 1)[0];
      chainCells[i] = cell;
      buried.push(cell);
    }
    if (!ok) { cost.deadEnds++; continue; }
    return assemble(stage, landmarks, chainCells, decoys, check ? 'reverse' : 'reverse-nocheck', seed);
  }
}

// ---- 比較実験だけで使う: 前から順に置きながら検査する方式 --------------------------
// 逆生成と同じ「置くたびの検査」を、掘る順のまま前から行う。まだ置いていない後の砂山は見えないので、
// 新しいマスが「これまでの手がかり全部」に当てはまらないことも確かめる。逆順であること自体の効き目を量る対照。
export function generateForward(stage, seed, cost = newCost()) {
  const rng = makeRng(seed);
  for (;;) {
    cost.boards++;
    const landmarks = scatterLandmarks(stage, rng, cost), cells = rng.shuffle(freeCells(stage, landmarks)), decoys = cells.slice(0, stage.decoys);
    if (decoys.some((q) => isHidden(landmarks, q, cost))) { cost.deadEnds++; continue; }
    const rest = cells.slice(stage.decoys), chainCells = [], clues = [];
    for (let i = 0; i < stage.kinds.length; i++) {
      const pick = rest.findIndex((cell) => {
        if (isHidden(landmarks, cell, cost)) return false;
        const clue = makeClue(landmarks, cell, stage.kinds[i]);
        return !clueIsEmpty(clue) && !clues.some((c) => fits(c, landmarks, cell, cost)) && !decoys.some((q) => fits(clue, landmarks, q, cost)) && !!clues.push(clue);
      });
      if (pick < 0) break;
      chainCells.push(rest.splice(pick, 1)[0]);
    }
    if (chainCells.length < stage.kinds.length) { cost.deadEnds++; continue; }
    return assemble(stage, landmarks, chainCells, decoys, 'forward', seed);
  }
}

// ---- 比較実験だけで使う: 工夫したランダム -----------------------------------------
// 目印を残したまま砂山だけを30回まで引き直し、だめと分かった所で見切る。手がかりも要る分だけ作る。
// 「素直に書いたランダム」が不当に遅いのではないかを確かめるための対照。
export function generateRedraw(stage, seed, cost = newCost(), { visible = true, tries = 30 } = {}) {
  const rng = makeRng(seed), n = stage.kinds.length, all = n + stage.decoys;
  for (;;) {
    const landmarks = scatterLandmarks(stage, rng, cost), cells = freeCells(stage, landmarks);
    for (let t = 0; t < tries; t++) {
      cost.boards++; rng.shuffle(cells);
      const spots = cells.slice(0, all);
      if (visible && spots.some((q) => isHidden(landmarks, q, cost))) continue;
      let ok = true;
      for (let i = 0; ok && i < n; i++) {
        const clue = makeClue(landmarks, spots[i], stage.kinds[i]);
        ok = !clueIsEmpty(clue); for (let j = i + 1; ok && j < all; j++) if (fits(clue, landmarks, spots[j], cost)) ok = false;
      }
      if (ok) return assemble(stage, landmarks, spots.slice(0, n), spots.slice(n), 'redraw', seed);
    }
  }
}

// ---- 検証器: 手がかりだけで掘るプレイヤー ---------------------------------------
// 受け取るのは「見えている物」と「掘ったら出てくる物」だけ。推測では掘らない。
// 候補がちょうど1つのときだけ掘り、宝箱に着けば可解。生成方式の印(method)は見ない。
// fit は「当てはまって見える」の判定。感度分析で厳しさを変えられるよう差し替え可能にしてある。
// readEmpty: 何も描かれていない切れ端も「まわりに何もない」という情報として読む(感度分析だけで使う)。
export function solve(board, cost, fit = fits, readEmpty = false) {
  if (cost) cost.solverRuns++;
  const { landmarks, spots } = board;
  const dug = new Set();
  let clue = board.clues[0];
  const path = [];
  for (let step = 0; step < board.chain.length; step++) {
    if (cost) cost.solverSteps++;
    if (!readEmpty && clueIsEmpty(clue)) return { ok: false, reason: 'empty', step, candidates: [], path };
    const cand = [];
    for (let s = 0; s < spots.length; s++) if (!dug.has(s) && fit(clue, landmarks, spots[s], cost)) cand.push(s);
    if (cand.length !== 1) return { ok: false, reason: cand.length ? 'ambiguous' : 'none', step, candidates: cand, path };
    const s = cand[0];
    dug.add(s); path.push(s);
    // ここで初めて掘った結果を見る
    const at = board.chain.indexOf(s);
    if (at === board.chain.length - 1) return { ok: true, reason: 'treasure', step, path };
    if (at < 0) return { ok: false, reason: 'decoy', step, path };
    clue = board.clues[at + 1];
  }
  return { ok: false, reason: 'loop', step: -1, path };
}

// 可解性とは別の条件: どの砂山も目印のうしろに隠れていない。
export const allVisible = (board, cost) => !board.spots.some((q) => isHidden(board.landmarks, q, cost));

// 本編に出してよい盤面。三つとも満たすものだけを使う。
export const shippable = (board, cost) => allVisible(board, cost) && solve(board, cost).ok && wellFormed(board);

// ---- 本編だけの追加条件: 5歳児向けのやさしさ ------------------------------------
// shippable を通った盤面から、さらに次の三つを満たす物だけを遊びに使う。比較実験の合否には使わない。
//  - もっとおおざっぱな読み方でも解ける。はじめの2島は向きを見なくてよく、あとの2島は90度の見間違いまで許す
//  - 音の手がかりは、いちどに2種類まで
//  - 宝箱のすぐ手前に、背のある目印がない(山場がよく見える)
export const EASY_SLACK = [4, 4, 2, 2];
const LOW = new Set(['boat', 'frog', 'geyser']);
export function friendly(board) {
  const t = board.spots[board.chain[board.chain.length - 1]];
  return !board.landmarks.some((m) => m.c === t.c && m.r === t.r + 1 && !LOW.has(m.type))
    && board.clues.every((c) => c.kind !== 's' || c.heard.length <= 2)
    && solve(board, undefined, fitsWith(EASY_SLACK[board.stage])).ok;
}

// 規則どおりの形をしているか(重なり・島の外・手がかりの改ざん)。検証器とは別に見る。
export function wellFormed(board) {
  const stage = STAGES[board.stage];
  const inside = new Set(islandCells(stage).map((q) => q.c + ',' + q.r));
  const seen = new Set();
  for (const q of [...board.landmarks, ...board.spots]) {
    const k = q.c + ',' + q.r;
    if (!inside.has(k) || seen.has(k)) return false;
    seen.add(k);
  }
  if (board.spots.length !== stage.kinds.length + stage.decoys) return false;
  if (new Set(board.chain).size !== stage.kinds.length) return false;
  if (board.landmarks.map((m) => m.type).sort().join() !== stage.landmarks.slice().sort().join()) return false;
  return board.chain.every((s, i) =>
    JSON.stringify(makeClue(board.landmarks, board.spots[s], stage.kinds[i])) === JSON.stringify(board.clues[i]));
}

// プールの1行を盤面に戻す。手がかりは座標から作り直すので、ずれた手がかりは入り込まない。
export function unpack(stageId, row) {
  const stage = STAGES[stageId], [m, s, k] = row.split('/');
  const cells = (t) => t.match(/../g).map((p) => ({ c: parseInt(p[0], 36), r: parseInt(p[1], 36) }));
  const landmarks = cells(m).map((q, i) => ({ type: stage.landmarks[i], ...q }));
  const spots = cells(s), chain = [...k].map((x) => parseInt(x, 36));
  return { stage: stageId, method: 'pool', landmarks, spots, chain,
    clues: chain.map((p, i) => makeClue(landmarks, spots[p], stage.kinds[i])) };
}
