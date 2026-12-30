// 改良版の逆向き生成。src/gen_reverse.mjs を写し、BFS を差し込む口 (o.*) だけを足した。口を全部閉じると元と同じ盤面を出す (run.mjs で確認)。
//   o.step   'any' 元のまま / 'check' 戻すたびに BFS、本当に1手遠ざかったときだけ採用 / 'far' 全候補を BFS し最も遠い候補を採用
//   o.decoy  true なら飾りの岩を置くたびに BFS、最短手数が縮む岩は捨てる
//   o.pick   'far' 全状態を広げて最遠の状態を問題にする / 'target' ちょうど T 手の状態を問題にする
//   o.slack  狙い T を何手まで超えてよいか (元は 3)
//   o.bank   true なら、広げた1回から 1〜8手の問題を手数ごとに1枚ずつ取り出して all に入れる
//   C        { bfs, states, ... } 生成の内側で使った BFS の回数と状態数。捨てた試みの分も含む
// 「最後の1枚が向こう岸にかかった瞬間」から始め、板を1枚ずつ戻していく。
// 戻した先に足場が無ければ、そこに岩を1つ作る。手前の岸まで戻れたら、その状態が問題になる。
// 戻した手数 steps がそのまま正解手順の上限になる (最短手数 <= steps)。
const SRC = '../../src/';
const { drawSpec, CLASSES, RETRY } = await import(SRC + 'common.mjs');
import { compile, distance, expand } from './bfs.mjs';

const K = (x, y) => x + ',' + y;

function attempt(r, spec, T, o, C) {
  const decoys = true, slack = o.slack ?? 3;
  const { w, h, lens } = spec;
  const rocks = new Map();        // "x,y" -> true
  const keep = new Set();         // 岩を置いてはいけないマス (手順で使った置き場の途中)
  const nodeOf = (x, y) => x === 0 ? 'S' : x === w + 1 ? 'G' : K(x, y);
  const pos = lens.map(() => null); // null = まだどこにもない, 'S' = 手前の岸, {x1..}
  const canon = (ax, ay, bx, by) => (ax < bx || ay < by) ? { x1: ax, y1: ay, x2: bx, y2: by } : { x1: bx, y1: by, x2: ax, y2: ay };
  const inner = s => { const o = [], n = Math.abs(s.x2 - s.x1) + Math.abs(s.y2 - s.y1); for (let i = 1; i < n; i++) o.push(K(s.x1 + Math.sign(s.x2 - s.x1) * i, s.y1 + Math.sign(s.y2 - s.y1) * i)); return o; };
  const reachFrom = (from, skip) => {
    const m = new Set([from]); let grew = true;
    while (grew) { grew = false; pos.forEach((p, i) => { if (i === skip || !p || p === 'S') return; const a = nodeOf(p.x1, p.y1), b = nodeOf(p.x2, p.y2); if (m.has(a) !== m.has(b)) { m.add(a); m.add(b); grew = true; } }); }
    return m;
  };
  const crosses = (s, i) => { const c = inner(s); return pos.some((p, j) => j !== i && p && p !== 'S' && inner(p).some(q => c.includes(q))); };
  const same = (p, s) => p && p !== 'S' && p.x1 === s.x1 && p.y1 === s.y1 && p.x2 === s.x2 && p.y2 === s.y2;
  const commit = s => { for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) if (x >= 1 && x <= w) rocks.set(K(x, y), [x, y]); inner(s).forEach(c => keep.add(c)); };
  // 足場 (ax,ay) から長さ len の置き場候補。岸は全行を足場とみなす。
  const spots = (m, len, i) => {
    const out = [], froms = [];
    for (const n of m) { if (n === 'S') for (let y = 0; y < h; y++) froms.push([0, y]); else if (n !== 'G') froms.push(rocks.get(n)); }
    for (const [ax, ay] of froms) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const bx = ax + dx * len, by = ay + dy * len;
      if (by < 0 || by >= h || bx < 0 || bx > w) continue;       // 向こう岸(w+1)へは戻さない = 解けた状態に戻さない
      if (ax === 0 && dx === 0) continue;
      const s = canon(ax, ay, bx, by);
      if (inner(s).some(c => rocks.has(c))) continue;             // 途中に岩がある
      if (bx >= 1 && !rocks.has(K(bx, by)) && (keep.has(K(bx, by)) || rocks.size >= spec.rocks)) continue;
      if (crosses(s, i) || pos.some((p, j) => j !== i && same(p, s))) continue;
      out.push(s);
    }
    return out;
  };

  // いまの岩と板をルール側の盤面に直す。hero = 主人公の足場の名前
  const toBoard = () => ({ w, h, rocks: [...rocks.values()], planks: lens.map((len, i) => ({ len, at: pos[i] === 'S' ? 'S' : [pos[i].x1, pos[i].y1, pos[i].x2, pos[i].y2] })) });
  const cache = new Map(); // 同じ岩の配置なら置き場の表を使い回す (状態の数え方には影響しない)
  const nowState = hero => {
    const names = [...rocks.keys()], key = names.join(';'); let c = cache.get(key);
    if (!c) { const cb = compile({ w, h, rocks: [...rocks.values()], planks: [] }); cb.lens = lens; c = { cb, slot: new Map(cb.slots.map(q => [q.x1 + ',' + q.y1 + ',' + q.x2 + ',' + q.y2, q.id])) }; cache.set(key, c); }
    const at = hero === 'S' ? 0 : hero === 'G' ? 1 : 2 + names.indexOf(hero);
    return [c.cb, { pos: pos.map(p => { if (p === 'S') return c.cb.STACK; const j = c.slot.get(p.x1 + ',' + p.y1 + ',' + p.x2 + ',' + p.y2); if (j === undefined) throw new Error('置き場がない'); return j; }), at }];
  };
  const measure = hero => { const [cb, st] = nowState(hero), v = distance(cb, st); C.bfs++; C.states += v.states; C.max = Math.max(C.max, v.states); return v.d; };

  // 完成状態: 最後の1枚が 岩r → 向こう岸
  const last = r.int(0, lens.length - 1), row = r.int(0, h - 1);
  const rx = w + 1 - lens[last];
  if (rx < 1) return null;
  const fin = { x1: rx, y1: row, x2: w + 1, y2: row };
  pos[last] = fin; commit(fin);
  let at = K(rx, row);
  // ほかの板は「足場につながった所」に置いておく
  for (const i of r.shuffle(lens.map((_, i) => i))) {
    if (i === last) continue;
    const c = spots(reachFrom(at, last), lens[i], i);
    if (!c.length) return null;
    const s = r.pick(c); pos[i] = s; commit(s);
  }
  // ここから手を戻す
  const seen = new Set();
  const sig = m => [...pos.map(p => p === 'S' ? 'S' : K(p.x1, p.y1) + K(p.x2, p.y2)), [...m].sort()[0]].join('|');
  let steps = 0, D = 0; const trace = [];
  for (let guard = 0; guard < 40; guard++) {
    const now = reachFrom(at, -1);
    if (steps > 0 && now.has('S') && (o.step === 'far' ? D : steps) >= T) break;
    if (steps >= T + slack) return null;
    // 候補: (取る板, 残る側, 戻す先)
    const cand = [];
    lens.forEach((len, i) => {
      if (steps === 0 && i !== last) return;                      // 最初に戻すのは最後の1枚
      const p = pos[i];
      if (p === 'S') { if (!now.has('S')) return; const m = reachFrom('S', i); for (const s of spots(m, len, i)) cand.push([i, m, s]); return; }
      const a = nodeOf(p.x1, p.y1), b = nodeOf(p.x2, p.y2);
      if (!now.has(a)) return;
      const ma = reachFrom(a, i), mb = ma.has(b) ? null : reachFrom(b, i);
      for (const m of [ma, mb]) {
        if (!m || m.has('G')) continue;
        for (const s of spots(m, len, i)) if (!same(p, s)) cand.push([i, m, s]);
        if (m.has('S')) cand.push([i, m, 'S']);
      }
    });
    if (!cand.length) return null;
    // 手前の岸に近づく戻し方を少し優先する
    const weight = ([, m, s]) => { if (s === 'S') return 2; const x = Math.min(s.x1, s.x2); return m.has('S') ? 1 : 1 + 2 * Math.max(0, 3 - x); };
    let done = false;
    const drawW = list => { let tot = 0; for (const c of list) tot += weight(c); let u = r() * tot; for (let j = 0; j < list.length; j++) { u -= weight(list[j]); if (u <= 0) return j; } return 0; };
    // 候補を仮に置いて最短手数を測る。new rock も仮に置き、採用しなければ取り除く
    const probe = ([i, m, s]) => {
      const old = pos[i], anchor = [...m][0], added = [];
      pos[i] = s;
      if (s !== 'S') for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) if (x >= 1 && x <= w && !rocks.has(K(x, y))) { rocks.set(K(x, y), [x, y]); added.push(K(x, y)); }
      const d = measure(anchor);
      pos[i] = old; added.forEach(k => rocks.delete(k));
      return d;
    };
    const take = ([i, m, s], d) => { pos[i] = s; if (s !== 'S') commit(s); at = [...m][0]; steps++; D = d; done = true; };
    if (o.step === 'check') {
      const list = cand.slice();
      for (let t = 0; t < 12 && list.length && !done; t++) { const c = list.splice(drawW(list), 1)[0]; const d = probe(c); C.tried++; if (d === steps + 1) take(c, d); else C.near++; }
    } else if (o.step === 'far') {
      let best = -1, ties = [];
      for (const c of cand) { const [i, m, s] = c, old = pos[i]; pos[i] = s; const k = sig(reachFrom([...m][0], -1)); pos[i] = old; if (seen.has(k)) continue; const d = probe(c); C.tried++; if (d > best) { best = d; ties = []; } if (d === best) ties.push([c, k]); }
      if (ties.length) { const j = drawW(ties.map(q => q[0])); seen.add(ties[j][1]); take(ties[j][0], best); }
    } else for (let t = 0; t < 12 && !done; t++) {
      let tot = 0; for (const c of cand) tot += weight(c);
      let u = r() * tot, c = cand[0]; for (const q of cand) { u -= weight(q); if (u <= 0) { c = q; break; } }
      const [i, m, s] = c, old = pos[i], anchor = [...m][0];
      pos[i] = s;
      const k = sig(reachFrom(anchor, -1));
      if (seen.has(k)) { pos[i] = old; continue; }
      seen.add(k); if (s !== 'S') commit(s); at = anchor; steps++; done = true; if (o.watch) trace.push(measure(anchor));
    }
    if (!done) return null;
  }
  if (!reachFrom(at, -1).has('S')) return null;
  let cur = o.decoy || o.watch ? (o.step === 'any' ? measure('S') : D) : 0; const beforeDecoy = cur;

  // 残りの岩は「飾り」。手順で使う置き場の途中には置かないので、正解手順は壊れない。
  const free = [];
  for (let x = 1; x <= w; x++) for (let y = 0; y < h; y++) if (!rocks.has(K(x, y)) && !keep.has(K(x, y))) free.push([x, y]);
  for (const c of r.shuffle(free)) { if (!decoys || rocks.size >= spec.rocks) break; rocks.set(K(...c), c);
    if (o.decoy) { const d = measure('S'); if (d < cur) { rocks.delete(K(...c)); C.decoyBad++; } else cur = d; } }
  if (decoys && rocks.size !== spec.rocks) return null;
  const board = { w, h, rocks: r.shuffle([...rocks.values()]), planks: lens.map((len, i) => ({ len, at: pos[i] === 'S' ? 'S' : [pos[i].x1, pos[i].y1, pos[i].x2, pos[i].y2] })) };
  if (o.pick) {
    const cb = compile(board), e = expand(cb, { pos: cb.start.slice(), at: 0 }); C.bfs++; C.states += e.states; C.max = Math.max(C.max, e.states);
    if (e.capped) { C.capped++; return null; }
    const byD = []; for (let i = 0; i < e.sts.length; i++) if (e.dist[i] > 0 && e.onS(i)) (byD[e.dist[i]] ??= []).push(i);
    const want = o.pick === 'far' ? byD.length - 1 : T;
    if (!byD[want]) return null;
    const toB = id => ({ ...board, planks: board.planks.map((p, i) => { const q = cb.slots[e.sts[id].pos[i]]; return { len: p.len, at: q ? [q.x1, q.y1, q.x2, q.y2] : 'S' }; }) });
    const b2 = toB(r.pick(byD[want]));
    return { board: b2, steps: want, all: o.bank && byD.slice(0, 9).map((ids, d) => ids && d ? { d, starts: ids.length, board: toB(r.pick(ids)) } : null).filter(Boolean), far: byD.length - 1, kinds: byD.slice(1, 9).filter(Boolean).length, has8: !!byD[8], startsGe5: byD.slice(5, 9).reduce((a, x) => a + (x?.length ?? 0), 0) };
  }
  return { board, steps, trace, beforeDecoy };
}

export const counter = () => ({ bfs: 0, states: 0, max: 0, tried: 0, near: 0, decoyBad: 0, capped: 0 });
// fixT を渡すと狙いの手数を固定する (仕様を引き直しても T は変えない)。渡さなければ元と同じく仕様と一緒に引き直す。
export function genImproved(r, cls, o, fixT, stop = Infinity) {
  let spec, T, T0; const C = counter();
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) { spec = drawSpec(r, cls); T = fixT ?? r.int(...CLASSES[cls].T); T0 ??= T; }
    if (attempts > 1e6) throw new Error('生成できない');
    const res = attempt(r, spec, T, o, C);
    if (res) return { ...res, attempts, spec, T, T0, C };
    if (C.states > stop || attempts > 20000) return { fail: true, attempts, C };
  }
}
