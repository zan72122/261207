// 3つのルールの「全状態の調査」chk と、部品の足し方・動かし方。ルール本体と生成器は V1 / V3 / V4 から import する。
// chk(board) = { ok:解ける(1手以上), len:最短手数, dead:もう勝てない状態の数, states:到達できる全状態, choice, fork, bad:[原因の部品] }
//   choice = 押せる/置ける/すべれる先が2つ以上ある状態がある (V2 と同じ定義)。 fork = 始めの方へ戻る先を除いても2つ以上ある状態がある (V3 はすべり戻りだけで choice になるため)
import { compile as rc, reach, has, S, G } from '../../src/rules.mjs';
import { dupKey as dup1 } from '../../src/codec.mjs';
import { plankLen, rng } from '../../src/common.mjs';
import * as V1 from '../V1/variant.mjs';
import * as ice from '../V3/ice.mjs';
import * as g3 from '../V3/gen.mjs';
import * as r4 from '../V4/rules.mjs';
import * as g4 from '../V4/gen.mjs';
export { rng };
export const W = { states: 0, checks: 0 };
// グラフ (状態 i の行き先 = to[off[i]..off[i+1]]、win[i]) から数える。番号は幅優先の発見順。
let CAP = 4096, depth = new Int32Array(CAP), alive = new Uint8Array(CAP), deg = new Int32Array(CAP + 2), src = new Int32Array(CAP * 8), stack = new Int32Array(CAP);
function grade(n, off, to, win, want) {
  const E = off[n]; if (n > CAP) { CAP = n * 2; depth = new Int32Array(CAP); alive = new Uint8Array(CAP); deg = new Int32Array(CAP + 2); stack = new Int32Array(CAP); } if (E > src.length) src = new Int32Array(E * 2);
  depth.fill(-1, 0, n); alive.fill(0, 0, n); deg.fill(0, 0, n + 2); depth[0] = 0; let len = -1, choice = false, fork = false, sp = 0;
  for (let i = 0; i < n; i++) { if (win[i]) { alive[i] = 1; stack[sp++] = i; if (len < 0) len = depth[i]; continue; } for (let e = off[i]; e < off[i + 1]; e++) { const t = to[e]; if (depth[t] < 0) depth[t] = depth[i] + 1; deg[t + 2]++; } }
  for (let i = 0; i < n; i++) deg[i + 2] += deg[i + 1]; // 逆向きの表: t へ来る状態 = src[deg[t]..deg[t+1]]
  for (let i = 0; i < n; i++) if (!win[i]) { let a = -1, f = -1; for (let e = off[i]; e < off[i + 1]; e++) { const t = to[e]; src[deg[t + 1]++] = i; if (t === i) continue; if (a < 0) a = t; else if (t !== a) choice = true; if (depth[t] >= depth[i]) { if (f < 0) f = t; else if (t !== f) fork = true; } } }
  while (sp) { const s = stack[--sp]; for (let e = deg[s]; e < deg[s + 1]; e++) { const p = src[e]; if (!alive[p]) { alive[p] = 1; stack[sp++] = p; } } }
  let dead = 0; const fatal = []; for (let i = 0; i < n; i++) { if (!alive[i]) dead++; else if (want && !win[i]) for (let e = off[i]; e < off[i + 1]; e++) if (!alive[to[e]]) fatal.push(i, e); }
  W.states += n; W.checks++;
  return { ok: len >= 1, len, dead, states: n, choice, fork, fatal };
}
const others = (cells, used) => cells.filter(c => !used.has(c.join()));
const box = (w, h) => { const o = []; for (let x = 1; x <= w; x++) for (let y = 0; y < h; y++) o.push([x, y]); return o; };

// ---------- V1 置いたら動かせない板 ----------
const inner = ([x1, y1, x2, y2]) => { const o = []; for (let i = 1; i < x2 - x1 + y2 - y1; i++) o.push(x1 === x2 ? [x1, y1 + i] : [x1 + i, y1]); return o; };
const held = b => { const end = new Set(), mid = new Set(); for (const p of b.planks) if (p.at !== 'S') { end.add(p.at.slice(0, 2).join()); end.add(p.at.slice(2).join()); inner(p.at).forEach(c => mid.add(c.join())); } return { end, mid }; };
export const v1 = {
  id: 'V1', name: 'V1 置いたら動かせない板', classes: V1.CLASSES,
  genA: (r, c) => ({ board: V1.genRandom(r, c).board }),
  genB: (r, c) => { const o = V1.genReverse(r, c); return { board: o.board, bars: [...o.planned, ...o.board.planks.filter(p => p.at !== 'S').map(p => p.at)] }; },
  key: dup1,
  chk(b) {
    const P = V1.prep(b), id = new Map([[1, 0]]), pl = [[]], m = [reach(P.cb, P.fixed, S)], off = [0], to = [], win = [], mv = [];
    for (let i = 0; i < pl.length; i++) {
      if (has(m[i], G)) { win.push(1); off.push(to.length); continue; } win.push(0); const p = pl[i];
      for (const s of V1.moves(P, p, m[i])) { let q = [], k = 1, x = s; for (const y of p) { if (x < y) { q.push(x); k = k * 64 + x; x = 99; } q.push(y); k = k * 64 + y; } if (x < 99) { q.push(x); k = k * 64 + x; }
        let j = id.get(k); if (j === undefined) { j = pl.length; id.set(k, j); pl.push(q); m.push(reach(P.cb, P.fixed.concat(q), S)); } to.push(j); mv.push(s); }
      off.push(to.length);
    }
    const g = grade(pl.length, off, to, win, true), bad = new Map(); // 原因: まちがいの手で使った置き場の、両端の岩
    for (let z = 1; z < g.fatal.length; z += 2) { const s = P.cb.slots[mv[g.fatal[z]]]; for (const c of [[s.x1, s.y1], [s.x2, s.y2]]) if (c[0] >= 1 && c[0] <= b.w) bad.set(c.join(), c); }
    g.bad = [...bad.values()]; return g;
  },
  // 飾り = 固定の橋に触れない岩。(b) では正解の板の両端も残す
  strip(o, method) { const b = o.board, keep = new Set(), no = new Set(); for (const s of (method === 'b' ? o.bars : b.planks.filter(p => p.at !== 'S').map(p => p.at))) { keep.add(s.slice(0, 2).join()); keep.add(s.slice(2).join()); inner(s).forEach(c => no.add(c.join())); }
    const rocks = b.rocks.filter(c => keep.has(c.join())), used = new Set([...rocks.map(c => c.join()), ...no]); return { core: { ...b, rocks }, need: b.rocks.length - rocks.length, cand: others(box(b.w, b.h), used) }; },
  add: (b, c) => ({ ...b, rocks: b.rocks.concat([c]) }),
  mutate(r, b, q) {
    const u = r(), h = held(b);
    const mv = b.rocks.map((c, i) => i).filter(i => !h.end.has(b.rocks[i].join()));
    if (u < 0.7 || (q.dead && q.ok)) { if (!mv.length) return null; let L = mv; if (q.dead && q.bad.length && r() < 0.5) { const s = new Set(q.bad.map(c => c.join())), t = mv.filter(i => s.has(b.rocks[i].join())); if (t.length) L = t; }
      const i = r.pick(L), used = new Set([...b.rocks.map(c => c.join()), ...h.mid]); return { ...b, rocks: b.rocks.map((c, j) => j === i ? r.pick(others(box(b.w, b.h), used)) : c) }; }
    const hand = b.planks.map((p, i) => i).filter(i => b.planks[i].at === 'S'), fix = b.planks.map((p, i) => i).filter(i => b.planks[i].at !== 'S');
    if (u < 0.85 || !fix.length) { const i = r.pick(hand); return { ...b, planks: b.planks.map((p, j) => j === i ? { len: plankLen(r), at: 'S' } : p) }; }
    const i = r.pick(fix), cb = rc({ ...b, planks: b.planks.filter((p, j) => j !== i && p.at !== 'S') }), s = cb.slots.filter(s => !cb.start.some(p => p === s.id || cb.conflict[p]?.includes(s.id))); if (!s.length) return null;
    const t = r.pick(s); return { ...b, planks: b.planks.map((p, j) => j === i ? { len: t.len, at: [t.x1, t.y1, t.x2, t.y2] } : p) };
  },
  cross(b, q) { const e = V1.explore(V1.prep(b)); return e.states === q.states && e.dead === q.dead && V1.solve(V1.prep(b)).length === q.len; },
  local: b => V1.localOK(V1.prep(b)),
  growFromUnsolved: true,
};

// ---------- V3 すべる氷 ----------
export const v3 = {
  id: 'V3', name: 'V3 すべる氷', classes: g3.CLASSES,
  genA: (r, c) => ({ board: g3.genA(r, g3.CLASSES[c]).b }),
  genB: (r, c) => { const o = g3.genB(r, g3.CLASSES[c]); return { board: o.b, core: o.core, stops: o.stops }; },
  key: b => { const f = z => { const Y = y => z ? b.h - 1 - y : y; return [b.w, b.h, Y(b.sy), Y(b.gy)] + '|' + b.rocks.map(([x, y]) => Y(y) * b.w + x).sort((p, q) => p - q); }; const a = f(0), c = f(1); return a < c ? a : c; },
  chk(b, from = null) {
    const c = ice.compile(b), start = from ? (from[1] + 1) * c.W + from[0] : c.start, id = new Map([[start, 0]]), q = [start], off = [0], to = [], win = [], dirs = [];
    if (c.wall[start]) { W.checks++; W.states++; return { ok: false, len: -1, dead: 1, states: 1, choice: false, fork: false, bad: [] }; }
    for (let i = 0; i < q.length; i++) { win.push(q[i] === c.goal ? 1 : 0);
      if (!win[i]) for (let d = 0; d < 4; d++) { const t = ice.slide(c, q[i], d); if (t === q[i]) continue; if (!id.has(t)) { id.set(t, q.length); q.push(t); } to.push(id.get(t)); dirs.push(d); } off.push(to.length); }
    const g = grade(q.length, off, to, win, true), bad = new Map(); // 原因: まちがいの手を止めた岩
    for (let z = 1; z < g.fatal.length; z += 2) { const e = g.fatal[z], p = q[to[e]] + c.step[dirs[e]], x = p % c.W, y = (p - x) / c.W - 1; if (x >= 1 && x <= b.w && y >= 0 && y < b.h) bad.set(x + ',' + y, [x, y]); }
    g.bad = [...bad.values()]; return g;
  },
  path(o) { const no = new Set(); let [x, y] = [1, o.board.sy]; no.add([x, y].join()); for (const [a, c] of o.stops) { while (x !== a || y !== c) { x += Math.sign(a - x); y += Math.sign(c - y); no.add([x, y].join()); } } return no; },
  strip(o, method) { const b = o.board, core = method === 'b' ? o.core : [], used = new Set(core.map(c => c.join())); if (method === 'b') this.path(o).forEach(k => used.add(k)); else { used.add('1,' + b.sy); used.add(b.w + ',' + b.gy); }
    return { core: { ...b, rocks: core }, need: b.rocks.length - core.length, cand: others(box(b.w, b.h), used) }; },
  add: (b, c) => ({ ...b, rocks: b.rocks.concat([c]) }),
  mutate(r, b, q) {
    const u = r(); if (u < 0.1) return { ...b, sy: r.int(0, b.h - 1) }; if (u < 0.2) return { ...b, gy: r.int(0, b.h - 1) };
    let L = b.rocks.map((c, i) => i); if (q.dead && q.bad.length && r() < 0.5) { const s = new Set(q.bad.map(c => c.join())), t = L.filter(i => s.has(b.rocks[i].join())); if (t.length) L = t; }
    const i = r.pick(L), used = new Set([...b.rocks.map(c => c.join()), '1,' + b.sy, b.w + ',' + b.gy]); return { ...b, rocks: b.rocks.map((c, j) => j === i ? r.pick(others(box(b.w, b.h), used)) : c) };
  },
  cross(b, q) { const c = ice.compile(b), a = ice.analyze(c); return a.nDead === q.dead && a.dist0 === q.len && a.reach + 1 === q.states; },
  local: b => { const a = new Uint8Array(b.w * b.h); b.rocks.forEach(([x, y]) => a[y * b.w + x - 1] = 1); return g3.localOK({ w: b.w, h: b.h, a }, b.sy, b.gy); },
  growFromUnsolved: true,
};

// ---------- V4 丸太を押す ----------
const bank = b => { const w = b.B + b.R, o = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.B; x++) o.push(y * w + x); return o; };
export const v4 = {
  id: 'V4', name: 'V4 丸太を押す', classes: g4.CLASSES,
  genA: (r, c) => ({ board: g4.genRandom(r, c).board }),
  genB: (r, c) => { const o = g4.genReverse(r, c, 'replay'); return { board: o.board, sol: o.sol }; },
  key: g4.canon,
  chk(b, bridge = 0) {
    const c = r4.compile(b); if (bridge) { c.land |= bridge; c.river &= ~bridge; }
    const g = r4.explore(c, { full: true }), q = grade(g.states, g.off, g.to, g.win, false); q.bad = []; return q;
  },
  strip(o, method) { const b = o.board, w = b.B + b.R, no = new Set([...b.logs.slice(0, b.R), b.rabbit]); let logs = b.logs.slice(0, b.R);
    if (method === 'b') for (const [c, d] of o.sol) { const s = [1, -1, w, -w][d]; for (const z of [c, c - s, c + s]) no.add(z); }
    const kinds = [...b.trees.map(() => 't'), ...b.logs.slice(b.R).map(() => 'l')]; return { core: { ...b, trees: [], logs }, need: kinds.length, kinds, cand: bank(b).filter(c => !no.has(c)) }; },
  add: (b, c, kind) => kind === 'l' ? { ...b, logs: b.logs.concat(c) } : { ...b, trees: b.trees.concat(c) },
  mutate(r, b) { const u = r(), used = new Set([...b.trees, ...b.logs, b.rabbit]), c = r.pick(bank(b).filter(z => !used.has(z)));
    if (u < 0.55 && b.trees.length) { const i = r.int(0, b.trees.length - 1); return { ...b, trees: b.trees.map((z, j) => j === i ? c : z) }; }
    if (u < 0.85) { const i = r.int(0, b.logs.length - 1); return { ...b, logs: b.logs.map((z, j) => j === i ? c : z) }; } return { ...b, rabbit: c }; },
  cross(b, q) { const a = r4.analyze(r4.compile(b), () => 0, 0); return a.states === q.states && a.dead === q.dead && a.length === q.len; },
  local: b => g4.localOK(b),
  growFromUnsolved: false,
};
export const parts = { bank, box, others };
