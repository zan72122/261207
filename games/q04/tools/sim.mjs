// 物語の芯だけを読み、(1) 起こりうる全状態を調べて行き止まりを探す (2) 多数回遊ばせて散らばりを測る
import fs from 'node:fs';
import * as D from '../src/director.js';
import { STORYLETS, BY_ID, TOTAL, HAND } from '../src/storylets.js';
const USE = { usagi_mimi: ['mint', 2], kuma_onaka: ['mint', 2], kaeru_shakkuri: ['mint', 2], fukurou_nemu: ['bell', 2], ahiru_kushami: ['mint', 2] };
const pct = x => (100 * x).toFixed(1) + '%';

// ---------- (1) 全状態探索：抽選は「どれが出てもよい」、子どもの選択は「どれを選んでもよい」とみなして全部たどる ----------
function explore(rules = {}) {
  const deck = rules.deck || STORYLETS; const ix = Object.fromEntries(deck.map((s, i) => [s.id, i]));
  const key = st => [st.done.map(d => ix[d]).sort((a, b) => a - b).join('.'), [...st.hand].sort().join(','), st.event || '', st.finale || '',
    st.eventAge, st.herb ? JSON.stringify(st.herb) : '', has(st, 'bed:kami') ? 'k' : '', has(st, 'bed:bell') ? 'b' : ''].join('|');
  const has = D.has;
  const clone = st => ({ ...st, tags: [...st.tags], done: [...st.done], hand: [...st.hand], log: [], herb: st.herb && { ...st.herb } });
  const seen = new Set(); const dead = []; let ends = 0, minOpt = 9; const optHist = {}; const finales = {};
  // fill の全抽選結果を列挙する
  function fills(st) {
    let front = [clone(st)];
    for (;;) {
      const next = []; let grew = false;
      for (const s of front) {
        if (s.hand.length < HAND && s.cured + s.hand.length < TOTAL) {
          const l = D.openList(s, 'patient', rules);
          if (l.length) { grew = true; for (const p of l) { const c = clone(s); c.hand.push(p.id); c.hand.sort(); next.push(c); } continue; }
        }
        next.push(s);
      }
      const u = new Map(next.map(s => [key(s), s])); front = [...u.values()]; if (!grew) break;
    }
    const out = [];
    for (const s of front) {
      let left = null;
      if (s.event && s.cured - s.eventAge >= 2) { left = s.event; s.event = null; }
      if (s.event && D.stageOf(s) > BY_ID[s.event].win[1]) { left = s.event; s.event = null; }
      if (!s.event && D.stageOf(s) < 4 && s.hand.length) {
        const l = D.openList(s, 'event', rules).filter(x => x.id !== left);
        if (l.length) { for (const e of l) { const c = clone(s); c.event = e.id; c.eventAge = c.cured; out.push(c); } continue; }
      }
      if (D.stageOf(s) === 4 && !s.hand.length && !s.finale) {
        const l = D.openList(s, 'finale', rules); if (l.length) { for (const f of l) { const c = clone(s); c.finale = f.id; c.event = null; out.push(c); } continue; }
      }
      out.push(s);
    }
    return out;
  }
  const s0 = D.newState(1); if (rules.init) rules.init(s0);
  const stack = fills(s0);
  while (stack.length) {
    const st = stack.pop(); const k = key(st); if (seen.has(k)) continue; seen.add(k);
    if (st.ended) { ends++; finales[st.done.at(-1)] = (finales[st.done.at(-1)] || 0) + 1; continue; }
    const pats = st.finale ? [st.finale] : st.hand; const opts = D.options(st);
    if (!pats.length) { dead.push({ done: st.done, tags: st.tags, cured: st.cured }); continue; }
    if (!st.finale && st.cured + HAND <= TOTAL) { minOpt = Math.min(minOpt, st.hand.length); optHist[st.hand.length] = (optHist[st.hand.length] || 0) + 1; }
    for (const id of opts) for (const p of (BY_ID[id].pick ? [0, 1] : [0])) {
      const c = clone(st); D.complete(c, id, p); c.log = []; if (rules.after) rules.after(c, BY_ID[id]);
      if (c.ended) { stack.push(c); continue; }
      stack.push(...fills(c));
    }
  }
  return { states: seen.size, ends, dead, minOpt, optHist, finales };
}

// ---------- (2) たくさん遊ばせる ----------
function play(seed, seen = {}, rules = {}, policy) {
  const st = D.newState(seed, seen); if (rules.init) rules.init(st);
  const pr = { rnd: seed * 7919 + 13 }; const R = () => D.rand(pr);
  for (let i = 0; i < 60; i++) {
    D.fill(st, rules); if (st.ended) break; const o = D.options(st);
    if (!(st.finale || st.hand.length)) return { st, stuck: true };
    const id = policy ? policy(st, o, R) : o[Math.floor(R() * o.length)];
    D.complete(st, id, Math.floor(R() * 2)); if (rules.after) rules.after(st, BY_ID[id]);
    if (st.ended) break;
  }
  return { st, stuck: !st.ended };
}
const jac = (a, b) => { const A = new Set(a), B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };
const tau = (a, b) => { const c = a.filter(x => b.includes(x)); let s = 0, n = 0; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { n++; s += b.indexOf(c[i]) < b.indexOf(c[j]) ? 1 : -1; } return n ? s / n : 1; };
function spread(N, mk) {
  const runs = []; let stuck = 0; for (let i = 0; i < N; i++) { const r = mk(i); if (r.stuck) stuck++; runs.push(r.st.done); }
  let J = 0, T = 0, n = 0; for (let i = 0; i + 1 < N; i += 2) { J += jac(runs[i], runs[i + 1]); T += tau(runs[i], runs[i + 1]); n++; }
  const first = {}; for (const r of runs) for (const x of r) first[x] = (first[x] || 0) + 1;
  return { N, stuck, uniq: new Set(runs.map(r => r.join('>'))).size, sets: new Set(runs.map(r => [...r].sort().join())).size, J: J / n, T: T / n, rate: first, len: runs.reduce((a, r) => a + r.length, 0) / N };
}
export { explore, play, spread, jac, tau };

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = {}; const N = 10000;
  const t0 = Date.now(); const ex = explore(); out.explore = { ...ex, dead: ex.dead.length, deadStates: ex.dead.slice(0, 20) };
  console.log('【本番の設計】到達しうる状態', ex.states, '/ 終わりまで着いた状態', ex.ends, '/ 行き止まり', ex.dead.length, '/ 待合いの最少人数', ex.minOpt, ex.optHist, ex.finales, (Date.now() - t0) + 'ms');
  const s = spread(N, i => play(i + 1)); out.spread = s;
  console.log(`【${N}回・さわり方は無作為】行き止まり`, s.stuck, '並びの種類', s.uniq, '顔ぶれの種類', s.sets, '2回の重なりJ', s.J.toFixed(3), '順序の一致τ', s.T.toFixed(3), '平均', s.len.toFixed(1), '個');
  console.log('出現率', Object.entries(s.rate).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pct(v / N)).join(' / '));
  // 前に見た出来事を控えめにする働きの有無
  const pair = nov => { let J = 0, T = 0, all = 0, F = 0; const M = 3000; for (let i = 0; i < M; i++) { let seen = {}; const rs = []; for (let k = 0; k < 3; k++) { const r = play(i * 31 + k * 1009 + 5, nov ? seen : {}); rs.push(r.st.done); for (const d of r.st.done) seen[d] = (seen[d] || 0) + 1; }
    J += (jac(rs[0], rs[1]) + jac(rs[1], rs[2]) + jac(rs[0], rs[2])) / 3; T += (tau(rs[0], rs[1]) + tau(rs[1], rs[2]) + tau(rs[0], rs[2])) / 3; all += new Set(rs.flat()).size; F += new Set(rs.map(r => r.at(-1))).size; } return { J: J / M, tau: T / M, seen3: all / M, finales3: F / M }; };
  out.memoryOff = pair(false); out.memoryOn = pair(true);
  console.log('続けて3回：記憶なし', out.memoryOff, '記憶あり', out.memoryOn);

  // ---------- (3) 条件の作り方をわざと崩して、どこで壊れるかを見る ----------
  const noNet = STORYLETS.filter(x => !x.net);
  const V = {
    'A 本番': {},
    'A− 安全弁だけ外す': { noValve: true },
    'B 受け皿（前提なしの出来事）を外す': { deck: noNet, noValve: true },
    'C 段階の窓をぴったり1つに狭める': { noValve: true, extra: (st, s) => s.kind === 'finale' || s.win[0] === D.stageOf(st) },
    'D B＋C': { noValve: true, deck: noNet, extra: (st, s) => s.kind === 'finale' || s.win[0] === D.stageOf(st) },
    'E 薬草の残りを前提にし、補充なし': { noValve: true, init: st => { st.herb = { mint: 3, kami: 3, bell: 3 }; }, extra: (st, s) => { const u = USE[s.id]; return !u || st.herb[u[0]] >= u[1]; }, after: (st, s) => { const u = USE[s.id]; if (u) st.herb[u[0]] -= u[1]; } },
    'F D＋E': { noValve: true, deck: noNet, init: st => { st.herb = { mint: 3, kami: 3, bell: 3 }; }, extra: (st, s) => { const u = USE[s.id]; return (s.kind === 'finale' || s.win[0] === D.stageOf(st)) && (!u || st.herb[u[0]] >= u[1]); }, after: (st, s) => { const u = USE[s.id]; if (u) st.herb[u[0]] -= u[1]; } },
  };
  out.variants = {};
  for (const [k, r] of Object.entries(V)) {
    const e = explore(r), q = spread(N, i => play(i + 1, {}, r));
    out.variants[k] = { states: e.states, dead: e.dead.length, minOpt: e.minOpt, solo: e.optHist[1] || 0, stuckRate: q.stuck / N, J: q.J, tau: q.T, sample: e.dead.slice(0, 3) };
    console.log(k.padEnd(24), '状態', e.states, '行き止まり状態', e.dead.length, '選べる相手が1人だけの状態', e.optHist[1] || 0, '遊んで詰まる率', pct(q.stuck / N), 'J', q.J.toFixed(2), 'τ', q.T.toFixed(2), e.dead[0] ? '例:' + e.dead[0].done.join('>') : '');
  }
  fs.mkdirSync(new URL('../logs/', import.meta.url), { recursive: true });
  fs.writeFileSync(new URL('../logs/'+(process.argv[2]||'sim')+'.json', import.meta.url), JSON.stringify(out, null, 1));
}
