// P4: 盤面の枯渇と「実質同じ問題」の多さ。 node run.mjs → result.json (全部)
// 長い版 (曲線だけ、1組ずつ): node run.mjs S b 200000 → extra_S_b_200000.json
import fs from 'node:fs';
import * as L from './lib.mjs';
import { enumS } from './enum_s.mjs';
const T00 = performance.now(), HERE = new URL('./', import.meta.url).pathname, REPO = '../../';
const SEED = +(process.argv[5] ?? 557004), D = L.DEFS, now = () => performance.now();
const [X_CLS, X_M, X_N, X_SEED] = process.argv.slice(2), EXTRA = !!X_CLS;
const NS = EXTRA ? { [X_CLS]: +X_N } : { S: 20000, M: 10000, L: 10000 };
const CP = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 150000, 200000, 300000];
L.opts.feasible = true;
const out = { id: 'P4', title: '枯渇（新しい盤面がいつ出なくなるか）と、実質同じ問題の多さ', conditions: { seed: SEED, feasible: true, n: NS, checkpoints: CP, definitions: L.DEFNAME, note: 'pass・hist・meanLen は合格盤面、ship・ge3・ge5 は元の定義で重複を除いた1〜8手の盤面。verMs は初めて出た盤面だけの検証時間の合計 (同じ盤面は結果を使い回す)。statesTotal・statesMax・pass は全部の盤面で数えた' }, rows: [] };
const add = (h, k, n = 1) => h.set(k, (h.get(k) || 0) + n);
const hist = a => { const o = {}; for (const v of a) o[v] = (o[v] || 0) + 1; return o; };
// 枚数のちがう組を同じ合格枚数 m にそろえたときの、異なるものの数の期待値 (希薄化)
function rarefy(counts, n, m) {
  if (m > n) return null; const lf = [0]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
  const lc = (a, b) => b > a ? -Infinity : lf[a] - lf[b] - lf[a - b], den = lc(n, m); let s = 0;
  for (const c of counts) s += 1 - Math.exp(lc(n - c, m) - den); return s;
}
// 出方のかたより。collide = 合格盤面から2枚引いたとき同じになる確率 (枚数によらない重複の多さ)。effective = その逆数
function spread(counts, n) {
  let c2 = 0, f1 = 0, f2 = 0; for (const c of counts) { c2 += c * (c - 1); if (c === 1) f1++; if (c === 2) f2++; }
  const p = c2 / n / (n - 1); return { distinct: counts.length, collide: p, effective: 1 / p, newRateNext: f1 / n, chao1: Math.round(counts.length + (n - 1) / n * f1 * (f1 - 1) / 2 / (f2 + 1)) };
}
// ---- S の総数を数え上げる
const { raw, out: SA } = enumS(), Sall = { a: {}, any: {} };
{ const mk = () => Object.fromEntries(D.map(d => [d, new Set()])), any = mk(), a = mk(), h = {}, ha = {};
  for (const [k, loc] of SA) { const o = L.info(k); if (!o.ok || o.len < 1 || o.len > 8) continue; h[o.len] = (h[o.len] || 0) + 1; if (loc) ha[o.len] = (ha[o.len] || 0) + 1; for (const d of D) { any[d].add(o[d]); if (loc) a[d].add(o[d]); } }
  out.enumS = { placements: SA.size, solvable: Object.fromEntries(D.map(d => [d, any[d].size])), solvableHist: h, solvableLocalOK: Object.fromEntries(D.map(d => [d, a[d].size])), solvableLocalOKHist: ha, note: 'solvable = 渡れる板の組で、最初は渡れておらず、BFSで解ける全盤面 (両方式の上限)。solvableLocalOK = そのうち (a) の局所の制約を満たす盤面 = (a) が出しうる全部' };
}
// ---- M・L の総数の見積もり (岩の配置と板の組と置き方を一様に引いて重みをつける)
function estimate(cls, N, seed) {
  const r = L.rng(seed), c = L.CLASSES[cls], n = c.w * c.h, C = (a, b) => { let v = 1; for (let i = 0; i < b; i++) v = v * (a - i) / (i + 1); return v; };
  const g = (a, b) => b ? g(b, a % b) : a, ms = []; const rec = (k, lo, acc) => { if (!k) { if ((c.w + 1) % acc.reduce(g) === 0) ms.push(acc); return; } for (let l = lo; l <= 3; l++) rec(k - 1, l, [...acc, l]); };
  for (let k = c.planks[0]; k <= c.planks[1]; k++) rec(k, 1, []);
  const cells = []; for (let x = 1; x <= c.w; x++) for (let y = 0; y < c.h; y++) cells.push([x, y]);
  let W = 0; const nr = []; for (let k = c.rocks[0]; k <= c.rocks[1]; k++) { nr.push([k, C(n, k)]); W += C(n, k); }
  let s = 0, s2 = 0, sl = 0, s3 = 0;
  for (let t = 0; t < N; t++) {
    let u = r() * W, k = nr[0][0]; for (const [q, v] of nr) { u -= v; if (u <= 0) { k = q; break; } }
    const rocks = r.shuffle(cells).slice(0, k), lens = r.pick(ms), cb0 = L.compile({ w: c.w, h: c.h, rocks, planks: [] });
    // 同じ長さの板は区別しない: 並べ方を順序つきで引き、(同じ配置になる並べ方の数) で割る
    let w = 1; const used = [], planks = lens.map(len => { const o = ['S', ...cb0.slots.filter(q => q.len === len && !used.includes(q.id) && !cb0.conflict[q.id].some(z => used.includes(z)))]; w *= o.length; const q = r.pick(o); if (q !== 'S') used.push(q.id); return { len, at: q === 'S' ? 'S' : [q.x1, q.y1, q.x2, q.y2] }; });
    for (let l = 1; l <= 3; l++) { const same = planks.filter(p => p.len === l), sN = same.filter(p => p.at === 'S').length; for (let i = 2; i <= same.length; i++) w /= i; for (let i = 2; i <= sN; i++) w *= i; }
    const cb = L.compile({ w: c.w, h: c.h, rocks, planks }), v = L.solve(cb), x = v.solvable && v.length >= 1 && v.length <= 8 ? w * W * ms.length / 2 : 0;
    s += x; s2 += x * x; if (x && L.localOK(cb)) sl += x; if (x && v.length >= 3) s3 += x;
  }
  return { samples: N, solvable: s / N, se: Math.sqrt((s2 / N - (s / N) ** 2) / N), solvableLocalOK: sl / N, solvableGe3: s3 / N };
}
if (!EXTRA) out.totals = { S: { exact: out.enumS.solvable.i, estimateCheck: estimate('S', 6000, SEED) }, M: estimate('M', 6000, SEED + 1), L: estimate('L', 6000, SEED + 2), note: '上下反転を同一視した、解ける盤面の総数。M・L は無作為抽出による見積もりで se は標準誤差 (上下対称の盤面は少ないので2で割った近似)' };
// ---- 本体: 作り続ける
const keep = {};
for (const cls of EXTRA ? X_CLS : 'SML') {
  for (const [m, gen] of [['a', L.genRandom], ['b', L.genReverse]]) {
    if (EXTRA && m !== X_M) continue;
    const n = NS[cls], r = L.rng(SEED), cnt = Object.fromEntries(D.map(d => [d, new Map()])), g3 = Object.fromEntries(D.map(d => [d, new Set()])), g5 = Object.fromEntries(D.map(d => [d, new Set()]));
    const row = { name: cls, method: m, n, pass: 0 }, c3 = Object.fromEntries(D.map(d => [d, new Map()])), lens = [], ship = [], curve = [], seen = new Set();
    let att = 0, st = 0, sm = 0, cap = 0, gm = 0, vm = 0, steps = 0, viol = 0, tight = 0, outside = 0, tooLong = 0, vu = 0;
    for (let i = 1; i <= n; i++) {
      const t = now(), q = gen(r, cls); gm += now() - t; att += q.attempts;
      const k = L.dupKey(q.board), o = L.info(k); st += o.states; sm = Math.max(sm, o.states); if (!o.timed) { o.timed = true; vm += o.ms; vu++; } if (o.capped) cap++;
      if (cls === 'S' && !SA.has(k)) outside++;
      if (o.ok) {
        row.pass++; lens.push(o.len); if (m === 'b') { if (o.len > q.steps) viol++; if (o.len === q.steps) tight++; }
        if (o.len >= 1 && o.len <= 8) { if (!seen.has(k)) { seen.add(k); ship.push(o.len); } for (const d of D) { add(cnt[d], o[d]); if (o.len >= 3) { g3[d].add(o[d]); add(c3[d], o[d]); } if (o.len >= 5) g5[d].add(o[d]); } } else tooLong++;
      }
      if (m === 'b') steps += q.steps;
      if (CP.includes(i)) curve.push({ made: i, pass: row.pass, ...Object.fromEntries(D.map(d => [d, cnt[d].size])), ge3: Object.fromEntries(D.map(d => [d, g3[d].size])), ge5: Object.fromEntries(D.map(d => [d, g5[d].size])) });
    }
    Object.assign(row, { ship: ship.length, tooLong, meanLen: lens.reduce((x, y) => x + y, 0) / lens.length, hist: hist(lens), shipHist: hist(ship), ge3: ship.filter(l => l >= 3).length, ge5: ship.filter(l => l >= 5).length, attemptsMean: att / n, statesTotal: st, statesMax: sm, capped: cap, genMs: gm, verMs: vm, verifiedDistinct: vu });
    if (m === 'b') Object.assign(row, { stepsMean: steps / n, boundViolations: viol, tight });
    const np = row.pass - tooLong; row.curve = curve; row.spread = Object.fromEntries(D.map(d => [d, spread([...cnt[d].values()], np)]));
    const n3 = lens.filter(l => l >= 3 && l <= 8).length; row.passGe3 = n3; row.spreadGe3 = Object.fromEntries(D.map(d => [d, spread([...c3[d].values()], n3)]));
    row.top = Object.fromEntries(['ii_ps', 'iii'].map(d => [d, [...cnt[d]].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => [k, +(v / np).toFixed(4)])]));
    row.samePassGe3 = [200, 500, 1000, 2000].map(x => ({ pass: x, ...Object.fromEntries(D.map(d => { const v = rarefy([...c3[d].values()], n3, x); return [d, v && +v.toFixed(1)]; })) }));
    row.samePass = [370, 1000, 2000, 5000, 8000].map(x => ({ pass: x, ...Object.fromEntries(D.map(d => { const v = rarefy([...cnt[d].values()], np, x); return [d, v && +v.toFixed(1)]; })) }));
    if (cls === 'S') { row.outsideEnumeration = outside; row.shareOfAllSolvable = ship.length / out.enumS.solvable.i; row.shareOfLocalOK = [...seen].filter(k => SA.get(k)).length / out.enumS.solvableLocalOK.i; }
    keep[cls + m] = cnt; out.rows.push(row);
  }
  if (EXTRA) break;
  const A = keep[cls + 'a'], B = keep[cls + 'b'];
  out.overlap = out.overlap || {}; out.overlap[cls] = Object.fromEntries(D.map(d => { let c = 0; for (const k of A[d].keys()) if (B[d].has(k)) c++; return [d, { a: A[d].size, b: B[d].size, both: c, union: A[d].size + B[d].size - c }]; }));
  L.resetCache();
}
if (EXTRA) { out.wallMs = now() - T00; const f = `extra_${X_CLS}_${X_M}_${X_N}${process.argv[5] ? '_seed' + SEED : ''}.json`; fs.writeFileSync(HERE + f, JSON.stringify(out, null, 1)); console.log(f, 'wall', out.wallMs | 0); process.exit(0); }
out.sec = { curves: now() - T00 };
// ---- TRIAL.md 本計測の盤面で「1,000枚中88枚／371枚中10枚」を枚数をそろえて比べ直す
{ const rd = m => fs.readFileSync(REPO + `data/boards_${m}.jsonl`, 'utf8').trim().split('\n').map(JSON.parse).filter(b => b.ok), o = {};
  for (const m of 'ab') { const bs = rd(m), row = { pass: bs.length }; for (const c of ['all', 'S', 'M', 'L']) { const x = bs.filter(b => c === 'all' || b.cls === c).map(b => L.info(L.dupKey(b))); row[c] = { pass: x.length, dup: Object.fromEntries(D.map(d => { const h = new Map(); x.forEach(i => add(h, i[d])); return [d, { dup: x.length - h.size, distinct: h.size, counts: [...h.values()] }]; })) }; } o[m] = row; }
  for (const c of ['all', 'S', 'M', 'L']) for (const d of D) { const m = o.a[c].pass, q = o.b[c].dup[d]; q.dupAtSamePassAsA = +(m - rarefy(q.counts, o.b[c].pass, m)).toFixed(1); }
  for (const m of 'ab') for (const c of ['all', 'S', 'M', 'L']) for (const d of D) delete o[m][c].dup[d].counts;
  out.trialData = o; }
out.sec.trial = now() - T00;
// ---- 収録1,272盤面
const pack = fs.readFileSync(REPO + 'play/boards.js', 'utf8').match(/`([^`]*)`/)[1].split('\n').map(code => { const d = L.decode(code), k = L.dupKey(d.board), o = L.info(k); return { code, cls: d.cls, ...o, own: L.keysOf(d.board, L.compile(d.board), d.solution) }; });
{ const cnt = (f, d, own) => new Set(pack.filter(f).map(p => own && d !== 'i' ? p.own[d] : p[d])).size, all = () => true, P = out.pack = { boards: pack.length, notSolvable: pack.filter(p => !p.ok).length };
  P.distinct = Object.fromEntries(D.map(d => [d, cnt(all, d)])); P.distinctByStoredSolution = Object.fromEntries(D.map(d => [d, cnt(all, d, true)]));
  P.byLength = {}; for (let l = 1; l <= 7; l++) P.byLength[l] = { boards: pack.filter(p => p.len === l).length, ...Object.fromEntries(D.map(d => [d, cnt(p => p.len === l, d)])) };
  P.bySize = {}; for (const c of 'SML') P.bySize[c] = { boards: pack.filter(p => p.cls === c).length, ...Object.fromEntries(D.map(d => [d, cnt(p => p.cls === c, d)])) };
  P.biggestClass = Object.fromEntries(D.map(d => { const h = new Map(); pack.forEach(p => add(h, p[d])); const t = [...h].sort((x, y) => y[1] - x[1]).slice(0, 3); return [d, t]; }));
  // 最短解が何通りもある盤面: どの最短解を選ぶかで鍵が変わる。全部の最短解を調べ、(1) いちばん小さい鍵を代表にした数 (2) 鍵を1つでも共有すれば同じとした数
  const sols = b => { const cb = L.compile(b), Lm = L.solve(cb).length, memo = new Map(), res = [];
    const can = (st, rem) => { if (L.isWin(cb, st)) return rem === 0; if (!rem) return false; const k = L.keyOf(cb, st) + '/' + rem; if (memo.has(k)) return memo.get(k); let ok = false; for (let i = 0; i < cb.lens.length && !ok; i++) for (const t of L.targets(cb, st, i)) { const pos = st.pos.slice(); pos[i] = t.to; if (can({ pos, at: t.side }, rem - 1)) { ok = true; break; } } memo.set(k, ok); return ok; };
    const go = (st, rem, mv) => { if (res.length >= 500) return; if (!rem) { res.push(mv); return; } for (let i = 0; i < cb.lens.length; i++) for (const t of L.targets(cb, st, i)) { const pos = st.pos.slice(); pos[i] = t.to; const s = { pos, at: t.side }; if (can(s, rem - 1)) go(s, rem - 1, [...mv, [i, t.to]]); } };
    go(L.initial(cb), Lm, []); return { cb, res }; };
  let multi = 0, mx = 0, capd = 0; const sets = pack.map(p => { const b = L.fromKey(p.i), { cb, res } = sols(b); if (res.length > 1) multi++; mx = Math.max(mx, res.length); if (res.length >= 500) capd++; const o = Object.fromEntries(D.map(d => [d, new Set()])); for (const s of res) { const k = L.keysOf(b, cb, s); D.forEach(d => d !== 'i' && o[d].add(k[d])); } o.i.add(p.i); return o; });
  P.allShortest = { boardsWithSeveral: multi, max: mx, cappedAt500: capd, minKey: {}, linked: {} };
  for (const d of D) { P.allShortest.minKey[d] = new Set(sets.map(s => [...s[d]].sort()[0])).size; const par = sets.map((_, i) => i), f = i => par[i] === i ? i : par[i] = f(par[i]), own = new Map(); sets.forEach((s, i) => s[d].forEach(k => { if (own.has(k)) par[f(i)] = f(own.get(k)); else own.set(k, i); })); P.allShortest.linked[d] = new Set(sets.map((_, i) => f(i))).size; }
  sets.forEach((s, i) => pack[i].minIII = [...s.iii].sort()[0]);
}
out.sec.pack = now() - T00;
// ---- 続けて遊んだとき (src/game/main.js の pickNext と昇段の規則をそのまま再現)
function play(list, mode, r, len, tier0, gap) {
  const T = [[], [], [], [], []]; list.forEach(p => T[Math.min(5, p.len) - 1].push(p)); const done = new Set(), seq = []; let tier = tier0, streak = 0;
  for (let n = 0; n < len; n++) {
    const all = T[tier], left = all.filter(p => !done.has(p)), a = left.length ? left : all; let c = a;
    if (gap) { const rec = seq.slice(-gap).map(p => p.iii), f = a.filter(p => !rec.includes(p.iii)); if (f.length) c = f; }
    const p = n === 0 ? c[0] : c[Math.floor(r() * Math.min(12, c.length))]; seq.push(p); if (!left.length) seq.reused = (seq.reused || 0) + 1; done.add(p);
    if (mode === 'climb' && ++streak >= 3 && tier < 4) { tier++; streak = 0; }
  }
  return seq;
}
{ const thin = d => { const s = new Set(); return pack.filter(p => !s.has(p[d]) && s.add(p[d])); }, V = [['そのまま', pack, 0], ...D.slice(1).map(d => ['間引き:' + d, thin(d), 0]), ['そのまま＋直前3問と同じ手順の形を出さない', pack, 3], ['間引き:ii_ps＋直前3問と同じ手順の形を出さない', thin('ii_ps'), 3]];
  out.play = { rule: 'pickNext: その段の未クリアの先頭12枚から無作為。climb=ヒントなしで3問ごとに次の段（30問）。stay k=ずっとk手の段（20問）', runs: 200, rows: [] };
  for (const [name, list, gap] of V) {
    const per = [1, 2, 3, 4, 5].map(t => list.filter(p => Math.min(5, p.len) === t).length), o = { name, boards: list.length, perTier: per, modes: {} };
    for (const [mode, t0, len] of [['climb', 0, 30], ['stay', 0, 20], ['stay', 1, 20], ['stay', 2, 20], ['stay', 3, 20], ['stay', 4, 20]]) {
      const r = L.rng(SEED + 9), x = { iii: 0, iii_place: 0, ii_ps: 0, pairs: 0, in3: 0, kinds: 0, reused: 0 };
      for (let j = 0; j < 200; j++) { const s = play(list, mode, r, len, t0, gap); x.reused += s.reused || 0; x.kinds += new Set(s.map(p => p.iii)).size; for (let i = 1; i < s.length; i++) { x.pairs++; for (const d of ['iii', 'iii_place', 'ii_ps']) if (s[i][d] === s[i - 1][d]) x[d]++; if (s.slice(Math.max(0, i - 3), i).some(p => p.iii === s[i].iii)) x.in3++; } }
      o.modes[mode === 'climb' ? 'climb' : 'stay' + (t0 + 1)] = { sameShapeAsPrev: x.iii / x.pairs, samePlaceShapeAsPrev: x.iii_place / x.pairs, sameUsedBoardAsPrev: x.ii_ps / x.pairs, sameShapeWithinLast3: x.in3 / x.pairs, shapesSeen: x.kinds / 200, reusedPerRun: x.reused / 200 };
    }
    out.play.rows.push(o);
  } }
out.wallMs = now() - T00;
fs.writeFileSync(HERE + 'result.json', JSON.stringify(out, null, 1)); console.log('wall', out.wallMs | 0);
