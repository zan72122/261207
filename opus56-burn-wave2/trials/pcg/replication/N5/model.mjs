// 画面なしの模型。規則の部分は src/game/main.js を写した（行番号は NOTE.md）。盤面と動きは正式ルール src/rules.mjs をそのまま使う。
import fs from 'node:fs';
export const REPO = '../../';
const { initial, isWin, targets, compile } = await import(REPO + 'src/rules.mjs');
const { decode } = await import(REPO + 'src/codec.mjs');
const { keyOf } = await import(REPO + 'src/solver.mjs');
export { rng } from '../../src/common.mjs';

export const CODES = fs.readFileSync(REPO + 'play/boards.js', 'utf8').match(/`([\s\S]*)`/)[1].split('\n');
export const DEC = CODES.map(decode);
export const LEN = DEC.map(d => d.solution.length);
export const TIERS = [[], [], [], [], []]; LEN.forEach((L, i) => TIERS[Math.min(5, L) - 1].push(i)); // main.js 15

// ---- 盤面 → 状態のつながり。勝ちは -1 ----
const cache = []; export let graphStates = 0;
export function graph(b) {
  if (cache[b]) return cache[b];
  const cb = compile(DEC[b].board), s0 = initial(cb), id = new Map([[keyOf(cb, s0), 0]]), sts = [s0], nx = [];
  for (let h = 0; h < sts.length; h++) { // 到達できる全状態
    const st = sts[h], out = [], tried = new Set();
    for (let i = 0; i < cb.lens.length; i++) { const tag = cb.lens[i] * 100 + st.pos[i]; if (tried.has(tag)) continue; tried.add(tag);
      for (const t of targets(cb, st, i)) { const pos = st.pos.slice(); pos[i] = t.to; const n = { pos, at: t.side };
        if (isWin(cb, n)) { out.push(-1); continue; }
        const k = keyOf(cb, n); let v = id.get(k); if (v === undefined) { v = sts.length; id.set(k, v); sts.push(n); } out.push(v); } }
    nx.push(out);
  }
  const N = sts.length, d = new Int32Array(N).fill(99), rev = Array.from({ length: N }, () => []); let q = [];
  nx.forEach((o, s) => { for (const v of o) if (v < 0) { if (d[s] !== 1) { d[s] = 1; q.push(s); } } else rev[v].push(s); });
  for (let h = 0; h < q.length; h++) for (const p of rev[q[h]]) if (d[p] === 99) { d[p] = d[q[h]] + 1; q.push(p); }
  const best = nx.map((o, s) => o.filter(v => v < 0 ? d[s] === 1 : d[v] === d[s] - 1)); // 最短に近づく手
  const route = new Map(); let st = s0; // main.js 58: 保存した解答の道筋
  for (const [i, to] of DEC[b].solution) { const t = targets(cb, st, i).find(q => q.to === to), pos = st.pos.slice(); pos[i] = to; const n = { pos, at: t.side }, w = isWin(cb, n); route.set(id.get(keyOf(cb, st)), w ? -1 : id.get(keyOf(cb, n))); st = n; }
  graphStates += N; return cache[b] = { nx, best, d, route, N, L: LEN[b] };
}

// ---- ゲームの規則 ----
export const WAIT = (first, L) => first ? 2.2 : L === 1 ? 6 : 11;            // main.js 262
export const HEAD = (first, L) => first ? 0 : L === 1 ? 4 : 0;               // main.js 149 (最初の面は settle を通らないので 0)
export function pickNext(save, r) {                                          // main.js 20-23
  const all = TIERS[save.tier]; let a = []; for (const i of all) if (!save.done[i]) { a.push(i); if (a.length === 12) break; } // 使うのは先頭12面だけなので、そこで打ち切る（元の行との一致は run.mjs で確かめる）
  if (!a.length) a = all;
  return save.n === 0 ? a[0] : a[Math.floor(r() * Math.min(12, a.length))];
}
export function judge0(save, hints) {                                        // main.js 136-137
  save.n++;
  if (hints === 0) { save.streak++; if (save.streak >= 3 && save.tier < 4) { save.tier++; save.streak = 0; } } else if (hints >= 3) { save.streak = 0; if (save.tier > 0) save.tier--; }
}
// 昇段の決め方。score = 進む数に足す量, down = 段を下げるか, keep = 下げても数を残す, head = 面の始めの先行秒
const base = { score: h => h === 0 ? 1 : 0, down: h => h >= 3, head: HEAD, judgeFirst: true, keep: false };
export const RULES = {
  now: { ...base, title: '今のまま' },
  wait6: { ...base, title: '1手の面の待ち時間を2秒→6秒（149行の 4 を 0 に）', head: () => 0 },
  half: { ...base, title: 'ヒント1〜2回の面を半分と数える', score: h => h === 0 ? 1 : h < 3 ? .5 : 0 },
  one: { ...base, title: '1手の面だけ、ヒントが出ても1と数える', score: (h, L) => h === 0 || L === 1 ? 1 : 0 },
  total: { ...base, title: '3回以上でも進む数を0に戻さない（合計で数える）', keep: true },
  redo: { ...base, title: '時間でなく置き直しの回数で見る（余分1手以内で進む・6手以上で下がる）', score: (h, L, m) => m - L <= 1 ? 1 : 0, down: (h, L, m) => m - L >= 6 },
  redo2: { ...base, title: '同じ（余分2手以内で進む・8手以上で下がる）', score: (h, L, m) => m - L <= 2 ? 1 : 0, down: (h, L, m) => m - L >= 8 },
  skip: { ...base, title: '開いて最初の面は判定に使わない', judgeFirst: false },
  wait6skip: { ...base, title: '待ち時間6秒＋最初の面は判定しない', head: () => 0, judgeFirst: false },
  halfskip: { ...base, title: '半分＋最初の面は判定しない', score: h => h === 0 ? 1 : h < 3 ? .5 : 0, judgeFirst: false },
};
export function judge(rule, save, hints, L, moves, first) {
  save.n++; if (first && !rule.judgeFirst) return;
  const s = rule.score(hints, L, moves);
  if (s > 0) { save.streak += s; if (save.streak >= 3 && save.tier < 4) { save.tier++; save.streak = 0; } }
  else if (rule.down(hints, L, moves)) { if (!rule.keep) save.streak = 0; if (save.tier > 0) save.tier--; }
}

// ---- 子どもの模型 ----
// 打ち方。look = 何手先まで見えるか, slip = 見えていてもまちがえる割合, miss = 置けない所へ運ぶ等の空振り, follow = 出たヒントに従う割合, wait = ヒントが出るまで待つ割合
export const STYLES = {
  random: { title: 'でたらめに置く子', look: 0, slip: 0, miss: .3, follow: 0, wait: 0 },
  look1: { title: '1手先が見える子', look: 1, slip: .1, miss: .15, follow: .3, wait: 0 },
  look3: { title: '3手先が見える子', look: 3, slip: .1, miss: .1, follow: .3, wait: 0 },
  follow: { title: 'ヒントに従う子（1手先が見える）', look: 1, slip: .1, miss: .15, follow: 1, wait: 0 },
  waiter: { title: '3回に1回、ヒントを待つ子（2手先が見える）', look: 2, slip: .1, miss: .1, follow: 1, wait: 1 / 3 },
};
// 考える時間 = 絵が止まってから（置いた後なら置いてから）次に板へ触れるまでの秒。中央値 med の対数正規、ばらつき sd。
// touch = 先に画面のどこかを触ってから考える割合（触ると待ち時間が 0 から数え直しになる。186行→183行）
export const GIVE = { sec: 240, moves: 60 };
export function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
export function playBoard(b, c, r, { first = false, head = HEAD, noHint = false, speed = 1 } = {}) {
  const g = graph(b), L = g.L, W = WAIT(first, L); let s = 0, hints = 0, moves = 0, t = 0, followed = 0, idle0 = head(first, L), start = true; const trail = [0];
  for (;;) {
    let T = c.med * speed * Math.exp(c.sd * gauss(r)), budget = W - idle0; idle0 = 0;
    if (start && c.preview) T = Math.max(.3, T - c.preview); start = false;
    if (c.touch && r() < c.touch) { const a = .8 * Math.exp(.3 * gauss(r)); if (a > budget && !noHint) hints++; t += a; budget = W; }
    const waits = c.wait && !noHint && r() < c.wait; if (waits) T = Infinity;
    let hinted = false, foll = false;
    if (T > budget && !noHint) { hints++; hinted = true; foll = waits || r() < c.follow; t += foll ? budget + 2 : T; } else t += T;
    if (!foll && c.miss && r() < c.miss) { t += 1.5; if (t > GIVE.sec) return { hints, moves, t, gave: true, followed }; continue; }
    let v; if (foll) { followed++; v = g.route.has(s) ? g.route.get(s) : trail[trail.length - 2]; } // main.js 229-233
    else if (g.d[s] <= c.look && r() >= c.slip) v = g.best[s][Math.floor(r() * g.best[s].length)];
    else { let o = g.nx[s]; if (c.look > 0 && trail.length > 1) { const p = trail[trail.length - 2], f = o.filter(x => x !== p); if (f.length) o = f; } v = o[Math.floor(r() * o.length)]; }
    moves++; t += 1.5; if (v < 0) return { hints, moves, t, gave: false, followed };
    s = v; const j = trail.indexOf(s); if (j >= 0) trail.length = j + 1; else trail.push(s);             // main.js 122-123
    if (t > GIVE.sec || moves >= GIVE.moves) return { hints, moves, t, gave: true, followed };
  }
}
// 1人が boards 面遊ぶ。session 面ごとに開き直す（開いて最初の面は待ち時間 2.2 秒）。投げ出したら開き直し
export function child(c, r, { rule = RULES.now, boards = 100, session = 10, stopOnUp = false, habit = 0 } = {}) {
  const save = { done: {}, tier: 0, streak: 0, n: 0 }, log = []; let first = true, inS = 0, at = 0;
  for (let k = 0; k < boards; k++) {
    if (inS === session) { first = true; inS = 0; }
    const b = pickNext(save, r), tier = save.tier, speed = habit ? Math.max(.5, (1 - habit) ** at) : 1, p = playBoard(b, c, r, { first, head: rule.head, speed });
    if (p.gave) { first = true; inS = 0; log.push({ b, tier, first: true, ...p }); continue; }
    save.done[b] = 1; judge(rule, save, p.hints, LEN[b], p.moves, first); log.push({ b, tier, first, ...p }); first = false; inS++; at = save.tier === tier ? at + 1 : 0;
    if (stopOnUp && save.tier > 0) break;
  }
  return { log, save };
}
