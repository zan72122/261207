// 方式(b) の変種版。src/gen_reverse.mjs を写し、「逆の手」を変種のルールで絞り、戻した手順 (trace) を返すようにしただけ。
// 方式(b) 完成状態からの逆向き生成
// 「最後の1枚が向こう岸にかかった瞬間」から始め、板を1枚ずつ戻していく。
// 戻した先に足場が無ければ、そこに岩を1つ作る。手前の岸まで戻れたら、その状態が問題になる。
// 戻した手数 steps がそのまま正解手順の上限になる (最短手数 <= steps)。
import { drawSpec, CLASSES, RETRY } from '../../src/common.mjs';
import { row as rowOf } from './flow.mjs';
import { MAXLEN } from '../../src/rules.mjs';

const K = (x, y) => x + ',' + y;

function attempt(r, spec, T, decoys, v) {
  // 逆の手 p→s は、前向きの手 s→p が変種で許されるときだけ使える
  const fwd = (s, p) => v === 'O' || s === 'S' || (p === 'S' ? v === 'A' : rowOf(p) >= rowOf(s));
  const trace = [];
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
  let steps = 0;
  for (let guard = 0; guard < 40; guard++) {
    const now = reachFrom(at, -1);
    if (steps > 0 && now.has('S') && steps >= T) break;
    if (steps >= T + 3) return null;
    // 候補: (取る板, 残る側, 戻す先)
    const cand = [];
    lens.forEach((len, i) => {
      if (steps === 0 && i !== last) return;                      // 最初に戻すのは最後の1枚
      const p = pos[i];
      if (p === 'S') { if (!now.has('S')) return; const m = reachFrom('S', i); for (const s of spots(m, len, i)) if (fwd(s, p)) cand.push([i, m, s]); return; }
      const a = nodeOf(p.x1, p.y1), b = nodeOf(p.x2, p.y2);
      if (!now.has(a)) return;
      const ma = reachFrom(a, i), mb = ma.has(b) ? null : reachFrom(b, i);
      for (const m of [ma, mb]) {
        if (!m || m.has('G')) continue;
        for (const s of spots(m, len, i)) if (!same(p, s) && fwd(s, p)) cand.push([i, m, s]);
        if (m.has('S')) cand.push([i, m, 'S']);
      }
    });
    if (!cand.length) return null;
    // 手前の岸に近づく戻し方を少し優先する
    const weight = ([, m, s]) => { if (s === 'S') return 2; const x = Math.min(s.x1, s.x2); return m.has('S') ? 1 : 1 + 2 * Math.max(0, 3 - x); };
    let done = false;
    for (let t = 0; t < 12 && !done; t++) {
      let tot = 0; for (const c of cand) tot += weight(c);
      let u = r() * tot, c = cand[0]; for (const q of cand) { u -= weight(q); if (u <= 0) { c = q; break; } }
      const [i, m, s] = c, old = pos[i], anchor = [...m][0];
      pos[i] = s;
      const k = sig(reachFrom(anchor, -1));
      if (seen.has(k)) { pos[i] = old; continue; }
      seen.add(k); if (s !== 'S') commit(s); at = anchor; steps++; done = true; trace.push([i, old === 'S' ? null : [old.x1, old.y1, old.x2, old.y2]]);
    }
    if (!done) return null;
  }
  if (!reachFrom(at, -1).has('S')) return null;

  // 残りの岩は「飾り」。手順で使う置き場の途中には置かないので、正解手順は壊れない。
  const free = [];
  for (let x = 1; x <= w; x++) for (let y = 0; y < h; y++) if (!rocks.has(K(x, y)) && !keep.has(K(x, y))) free.push([x, y]);
  for (const c of r.shuffle(free)) { if (!decoys || rocks.size >= spec.rocks) break; rocks.set(K(...c), c); }
  if (decoys && rocks.size !== spec.rocks) return null;
  const board = { w, h, rocks: r.shuffle([...rocks.values()]), planks: lens.map((len, i) => ({ len, at: pos[i] === 'S' ? 'S' : [pos[i].x1, pos[i].y1, pos[i].x2, pos[i].y2] })) };
  return { board, steps, trace: trace.reverse() };
}

export function genFlow(r, cls, v, decoys = true) {
  let spec, T;
  for (let attempts = 1; ; attempts++) {
    if (attempts % RETRY === 1) { spec = drawSpec(r, cls); T = r.int(...CLASSES[cls].T); }
    if (attempts > 1e6) throw new Error('生成できない');
    const res = attempt(r, spec, T, decoys, v);
    if (res) return { ...res, attempts, spec, T };
  }
}
