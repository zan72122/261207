// N5: 自動ヒントによる昇段の停滞を、子どもの模型で見積もる。引数なしで全部を再現し result.json を書く。
import fs from 'node:fs';
import * as M from './model.mjs';
const SEED = 558005, HERE = new URL('./', import.meta.url).pathname, T0 = performance.now(), { rng, RULES, STYLES, TIERS, LEN, DEC } = M;
const rd = (x, k = 3) => +x.toFixed(k), mean = a => a.reduce((x, y) => x + y, 0) / a.length, med = a => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];
const hash = s => { let h = SEED; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rows = [], checks = {};

// ==== 1. 写し取りの確かめ ====
{ // 元のソースの行をそのまま実行して、写した規則と全通り比べる
  const src = fs.readFileSync(M.REPO + 'src/game/main.js', 'utf8').split('\n');
  const J = src.find(l => l.includes('save.streak >= 3')), WL = src.find(l => l.includes('const wait = first')).match(/const wait = ([^;]+);/)[1], HL = src.find(l => l.includes('idleT = lv.solLen === 1')).match(/idleT = ([^;]+);/)[1];
  const jf = new Function('save', 'hints', 'save.n++;' + J), wf = new Function('first', 'lv', 'return ' + WL), hf = new Function('lv', 'return ' + HL);
  const PN = src.slice(src.findIndex(l => l.startsWith('function pickNext')), src.findIndex(l => l.startsWith('function pickNext')) + 4).join('\n');
  let n = 0, bad = 0; const eq = (a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) bad++; };
  for (let tier = 0; tier < 5; tier++) for (let streak = 0; streak < 16; streak++) for (let hints = 0; hints < 8; hints++) for (const f of [true, false]) { const a = { n: 0, tier, streak }, b = { ...a }, c = { ...a }; jf(a, hints); M.judge0(b, hints); M.judge(RULES.now, c, hints, 3, 5, f); eq(a, b); eq(a, c); }
  for (let L = 1; L < 8; L++) for (const f of [true, false]) { eq(wf(f, { solLen: L }), M.WAIT(f, L)); if (!f) eq(hf({ solLen: L }), M.HEAD(f, L)); }
  const r = rng(SEED); for (let k = 0; k < 3000; k++) { const save = { n: k % 9 ? 1 : 0, tier: k % 5, done: {} }; TIERS[k % 5].forEach(i => { if (r() < (k % 7) / 6) save.done[i] = 1; }); const u = r(); const pick = new Function('save', 'TIERS', 'BOARDS', 'Math', PN + '\nreturn pickNext();')(save, TIERS, LEN.map((_, i) => i), Object.assign(Object.create(Math), { random: () => u, floor: Math.floor, min: Math.min })); eq(pick, M.pickNext(save, () => u)); }
  checks.source = { compared: n, mismatch: bad };
  let d = 0; LEN.forEach((L, b) => { if (M.graph(b).d[0] !== L) d++; }); checks.graph = { boards: LEN.length, shortestMismatch: d, states: M.graphStates };
}
if (fs.existsSync(HERE + 'check_game.json')) { // 本物のゲームを同じ考える時間の列で動かした記録と比べる
  const { log, errs } = JSON.parse(fs.readFileSync(HERE + 'check_game.json')); let h = 0, t = 0, one = 0;
  for (const q of log) { const W = M.WAIT(q.first, q.L), k = q.Ts.filter((T, j) => T > W - (j ? 0 : M.HEAD(q.first, q.L))).length, s = { tier: q.tier0, streak: q.streak0, n: 0 }; M.judge0(s, k); if (k !== q.hints) h++; if (s.tier !== q.tier || s.streak !== q.streak) t++; if (q.L === 1) one++; }
  checks.realGame = { boards: log.length, oneMoveBoards: one, withHints: log.filter(q => q.hints).length, moves: log.reduce((a, q) => a + q.Ts.length, 0), hintMismatch: h, tierMismatch: t, wrongPlacement: log.reduce((a, q) => a + q.bad, 0), pageErrors: errs.length };
}
// 紙の計算との一致: まちがえない・触らない子が 1手の面で「ヒントなし」になる率は正規分布の表から出る
const Phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), p = .3989423 * Math.exp(-x * x / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const qOf = (m, sd, lim) => Phi(Math.log(lim / m) / sd);
function stuckTheory(m, sd, N, session = 10, lim = 2, lim1 = 2.2) { let a = [1, 0, 0]; for (let k = 0; k < N; k++) { const q = qOf(m, sd, k % session ? lim : lim1); a = [a[0] * (1 - q), a[1] * (1 - q) + a[0] * q, a[2] * (1 - q) + a[1] * q]; } return a[0] + a[1] + a[2]; }
const perfect = { look: 9, slip: 0, miss: 0, follow: 0, wait: 0 };
{ const pts = []; for (const [m, sd] of [[2, .3], [2, .5], [3, .3], [3, .5], [3, .8], [4, .5], [6, .5], [6, .8], [12, .8]]) for (const N of [30, 100]) { const r = rng(hash(`th${m}${sd}${N}`)); let s = 0; const K = 1000; for (let k = 0; k < K; k++) if (M.child({ ...perfect, med: m, sd }, r, { boards: N, stopOnUp: true }).save.tier === 0) s++; pts.push({ med: m, sd, boards: N, theory: rd(stuckTheory(m, sd, N)), model: rd(s / K) }); }
  checks.theory = { points: pts.length, maxGap: rd(Math.max(...pts.map(p => Math.abs(p.theory - p.model)))), pts }; }

// ==== 2. 停滞が始まる速さ ====
const speed = [];
for (const sd of [.3, .5, .8]) { const find = (N, want) => { let lo = .5, hi = 60; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (stuckTheory(m, sd, N) < want) lo = m; else hi = m; } return rd(lo, 1); };
  speed.push({ sd, over2sec: [2, 3, 4, 6].map(m => [m, rd(1 - qOf(m, sd, 2), 2)]), med10pctStuck30: find(30, .1), medHalfStuck30: find(30, .5), med90pctStuck30: find(30, .9), medHalfStuck10: find(10, .5), medHalfStuck100: find(100, .5) }); }

// ==== 3. 力の表 (ヒントなしで、最短の3倍以内の手数で解ける割合) と、その子に合う段 ====
const ability = {};
for (const st in STYLES) { const r = rng(hash('ab' + st)); ability[st] = TIERS.map(list => { let n = 0; for (let k = 0; k < 600; k++) { const b = list[k % Math.min(100, list.length)], p = M.playBoard(b, { ...STYLES[st], wait: 0, follow: 0, med: .5, sd: .1 }, r, { noHint: true }); if (!p.gave && p.moves <= 3 * LEN[b]) n++; } return n / 600; }); }
const fitTier = a => { let k = 0; while (k < 4 && a[k] >= .7 && a[k + 1] >= .7) k++; return k; };
const fit = Object.fromEntries(Object.keys(STYLES).map(s => [s, fitTier(ability[s])]));

// ==== 4. 模型 × 速さ × 決め方。100面 × 50人 ====
const sig = LEN.map((L, b) => { const d = DEC[b], cb = M.graph(b), w = d.board.w; return d.cls + '|' + d.solution.map(([i, to]) => d.board.planks[i].len + (d.board.planks[i].at === 'S' ? 's' : 'r')).join(); }); // 似ている = 川の大きさ・使う板の長さ・板が岸にあるか川にあるか、が全手で同じ
const longest = (a, same) => { let best = 1, c = 1; for (let i = 1; i < a.length; i++) { c = same(a[i - 1], a[i]) ? c + 1 : 1; if (c > best) best = c; } return best; };
function group(name, kids, rule, { boards = 100, session = 10, st, extra = {} }) {
  const up = [[], [], [], [], []], tiers = [0, 0, 0, 0, 0]; let easy = 0, hard = 0, gave = 0, trouble = 0, stay100 = 0, stay30 = 0, mostly = 0, firstDown = 0, firstN = 0, downs = 0, exact = 0, near = 0, simRun = [], oneRun = [], cruise = [], back = 0;
  for (const { log } of kids) {
    for (let k = 1; k < 5; k++) { const i = log.findIndex(x => x.tier >= k); up[k].push(i < 0 ? Infinity : i + 1); }
    if (!log.some(x => x.tier > 0)) stay100++; if (!log.slice(0, 31).some(x => x.tier > 0)) stay30++; if (log.filter(x => x.tier === 0).length >= boards / 2) mostly++;
    const f = fit[st], a = ability[st]; let c = 0, cb = 0, seen = new Set(), left = false;
    log.forEach((x, i) => { tiers[x.tier]++; if (x.tier < f) easy++; if (x.tier > 0 && a[x.tier] < .5) hard++; if (x.gave) gave++; if (x.gave || x.moves > 3 * LEN[x.b]) trouble++;
      const dn = i + 1 < log.length && log[i + 1].tier < x.tier; if (dn) downs++; if (x.first && x.tier > 0 && i > 0) { firstN++; if (dn) firstDown++; }
      if (seen.has(x.b)) exact++; seen.add(x.b); if (log.slice(Math.max(0, i - 5), i).some(y => sig[y.b] === sig[x.b])) near++;
      if (x.tier > 0) left = true; else if (left) { back++; left = false; }
      c = !x.gave && x.moves === LEN[x.b] && !x.followed && x.tier < f ? c + 1 : 0; if (c > cb) cb = c; });
    cruise.push(cb); simRun.push(longest(log, (p, q) => sig[p.b] === sig[q.b])); oneRun.push(longest(log.filter(x => 1), (p, q) => p.tier === 0 && q.tier === 0));
  }
  const K = kids.length, q = a => { const v = med(a); return v === Infinity ? null : v; }, cnt = a => rd(a.filter(x => x < Infinity).length / K, 2);
  return { name, n: K, boards, session, ...extra, stayOne30: rd(stay30 / K, 2), stayOne100: rd(stay100 / K, 2), mostlyOne: rd(mostly / K, 2), arrive: { '2手': [q(up[1]), cnt(up[1])], '3手': [q(up[2]), cnt(up[2])], '4手': [q(up[3]), cnt(up[3])], '5手以上': [q(up[4]), cnt(up[4])] }, tierShare: tiers.map(x => Math.round(x / K)), tooEasy: rd(easy / K, 1), tooHard: rd(hard / K, 1), trouble: rd(trouble / K, 1), gave: rd(gave / K, 1), firstDownRate: firstN ? rd(firstDown / firstN, 2) : null, downs: rd(downs / K, 1), fallBackToOne: rd(back / K, 2), sameBoardAgain: rd(exact / K, 1), similarWithin5: rd(near / K, 1), similarRun: med(simRun), oneMoveRun: med(oneRun), cruiseRun: med(cruise) };
}
const MEDS = [1, 2, 3, 4, 6, 12], KIDS = 50;
function kidsOf(st, m, sd, ruleKey, opt = {}, K = KIDS, tag = '') { const r = rng(hash(st + m + sd + tag)); return Array.from({ length: K }, () => M.child({ ...STYLES[st], med: m, sd, ...(opt.c || {}) }, r, { rule: RULES[ruleKey], session: 10, ...opt })); }
const agg = {};
for (const rk in RULES) for (const st in STYLES) for (const m of MEDS) { const g = group(`${rk}/${st}/${m}秒`, kidsOf(st, m, .5, rk), RULES[rk], { st, extra: { part: 'grid', rule: rk, style: st, med: m, sd: .5 } }); rows.push(g); (agg[rk] ??= []).push(g); }
// 決め方ごとのまとめ: 30の組 (打ち方5 × 速さ6) の平均。考える子 = 3秒以上でたらめ以外, 速い子 = 1〜2秒
const ruleTable = Object.entries(agg).map(([rk, a]) => { const f = (sel, key) => rd(mean(a.filter(sel).map(x => x[key])), 1), slow = x => x.med >= 3 && x.style !== 'random', fast = x => x.med <= 2, weak = x => ['random', 'look1', 'follow'].includes(x.style), all = () => true;
  return { name: rk, part: 'rules', title: RULES[rk].title, ...Object.fromEntries([3, 4, 6, 12].map(m => ['stay30_' + m + 's', rd(mean(a.filter(x => x.med === m && x.style !== 'random').map(x => x.stayOne30)), 2)])), stay100_6s: rd(mean(a.filter(x => x.med === 6 && x.style !== 'random').map(x => x.stayOne100)), 2), tooEasy: f(all, 'tooEasy'), tooHard: f(all, 'tooHard'), sum: rd(f(all, 'tooEasy') + f(all, 'tooHard'), 1), tooEasyThink: f(slow, 'tooEasy'), tooHardThink: f(slow, 'tooHard'), tooHardFastWeak: f(x => fast(x) && weak(x), 'tooHard'), troubleAll: f(all, 'trouble'), gaveAll: f(all, 'gave'), tooHardRandomSlow: f(x => x.med >= 3 && x.style === 'random', 'tooHard'), tooHardByStyle: Object.fromEntries(Object.keys(STYLES).map(s => [s, f(x => x.style === s, 'tooHard')])), tooEasyByStyle: Object.fromEntries(Object.keys(STYLES).map(s => [s, f(x => x.style === s, 'tooEasy')])) }; });

// ==== 5. 停滞する子の割合を、子どもの集まりの仮定を振って幅で ====
const pop = [], PK = 200;
for (const rk of ['now', 'wait6', 'half', 'one']) for (const center of [2, 3, 4, 6]) for (const between of [.3, .6]) for (const sd of [.3, .5, .8]) for (const touch of [0, .3, .6]) for (const preview of [0, 1]) for (const habit of [0, .02]) {
  if (rk !== 'now' && (habit || touch === .3 || between === .3 && sd !== .5)) continue; // 別案は粗く
  const r = rng(hash(`pop${center}${between}${sd}${touch}${preview}${habit}`)), names = ['look1', 'look3', 'follow', 'waiter']; let s30 = 0, s10 = 0; 
  for (let k = 0; k < PK; k++) { const c = { ...STYLES[names[k % 4]], med: center * Math.exp(between * M.gauss(r)), sd, touch, preview }, { log, save } = M.child(c, r, { rule: RULES[rk], boards: 30, stopOnUp: true, habit }); if (save.tier === 0) s30++; if (save.tier === 0 || log.length > 10) s10++; }
  pop.push({ rule: rk, center, between, sd, touch, preview, habit, s10: s10 / PK, s30: s30 / PK });
}
const range = a => { const s = a.slice().sort((x, y) => x - y), p = q => rd(s[Math.round((s.length - 1) * q)], 2); return { min: p(0), p10: p(.1), median: p(.5), p90: p(.9), max: p(1) }; };
const popRows = [];
for (const rk of ['now', 'wait6', 'half', 'one']) { const a = pop.filter(x => x.rule === rk); popRows.push({ name: `集まり全体/${rk}`, part: 'population', rule: rk, n: a.length, stuck30: range(a.map(x => x.s30)), over10: range(a.map(x => x.s10)) });
  for (const c of [2, 3, 4, 6]) { const b = a.filter(x => x.center === c); popRows.push({ name: `まん中の子が${c}秒/${rk}`, part: 'population', rule: rk, center: c, n: b.length, stuck30: range(b.map(x => x.s30)), over10: range(b.map(x => x.s10)) }); } }
const now = pop.filter(x => x.rule === 'now'), effect = Object.fromEntries(['center', 'between', 'sd', 'touch', 'preview', 'habit'].map(k => [k, Object.fromEntries([...new Set(now.map(x => x[k]))].map(v => [v, rd(mean(now.filter(x => x[k] === v).map(x => x.s30)), 2)]))]));

// ==== 6. 振ってみる: 開き直す間隔・触ってから考える・がまん・ばらつき ====
const vary = [];
for (const st of ['look1', 'look3']) for (const m of [3, 6]) {
  for (const session of [5, 10, 20, 100]) vary.push(group(`${st}/${m}秒/開き直し${session}面ごと`, kidsOf(st, m, .5, 'now', { session }), RULES.now, { st, session, extra: { part: 'vary', style: st, med: m } }));
  for (const touch of [.3, .6, .9]) vary.push(group(`${st}/${m}秒/先に触る${touch}`, kidsOf(st, m, .5, 'now', { c: { touch } }), RULES.now, { st, extra: { part: 'vary', style: st, med: m, touch } }));
}
const patience = []; for (const [sec, moves] of [[120, 30], [240, 60], [600, 150]]) { Object.assign(M.GIVE, { sec, moves }); for (const rk of ['now', 'redo']) for (const st of ['random', 'look1']) patience.push(group(`がまん${sec}秒${moves}手/${rk}/${st}/1秒`, kidsOf(st, 1, .5, rk), RULES[rk], { st, extra: { part: 'patience', rule: rk, style: st, med: 1, sec, moves } })); } Object.assign(M.GIVE, { sec: 240, moves: 60 });
// 害の決め方を変えても順位は変わらないか: 「できる」の線 0.6 / 0.7 / 0.8
const robust = [.6, .7, .8].map(line => { const f2 = Object.fromEntries(Object.keys(STYLES).map(s => { const a = ability[s]; let k = 0; while (k < 4 && a[k] >= line && a[k + 1] >= line) k++; return [s, k]; })); const o = { line, fit: f2 }; for (const rk in RULES) o[rk] = rd(mean(agg[rk].map(g => { const e = g.tierShare.reduce((s, x, t) => s + (t < f2[g.style] ? x : 0), 0), h = g.tierShare.reduce((s, x, t) => s + (t > 0 && ability[g.style][t] < line - .2 ? x : 0), 0); return e + h; })), 1); return o; });

const one = TIERS[0], classes = one.reduce((o, b) => (o[DEC[b].cls] = (o[DEC[b].cls] || 0) + 1, o), {}), sigs = one.reduce((o, b) => (o[sig[b]] = (o[sig[b]] || 0) + 1, o), {});
const out = { id: 'N5', title: '自動ヒントによる昇段の停滞の見積もり（子どもの模型）', conditions: { seed: SEED, boardsPerChild: 100, kids: KIDS, session: 10, give: M.GIVE, styles: STYLES, meds: MEDS, tierSizes: TIERS.map(a => a.length), oneMoveBoards: { classes, similarKinds: sigs }, harm: { tooEasy: '自分に合う段より下の段で遊んだ面の数（100面中）。合う段 = ヒントなしで最短の3倍以内の手数で7割以上解ける、いちばん上の段', tooHard: '同じ条件で5割も解けない段で遊んだ面の数（1手の段は除く）' } }, checks, stuckRule: '停滞 = 30面終えても1手の段から一度も出ていない。集まりは、上の段へ行ける4種（でたらめ以外）を同数', ability: Object.fromEntries(Object.entries(ability).map(([k, a]) => [k, a.map(x => rd(x, 2))])), fit, speed, popEffect: effect, robust, rows: [...ruleTable, ...popRows, ...rows, ...vary, ...patience], runMs: Math.round(performance.now() - T0) };
fs.writeFileSync(HERE + 'result.json', JSON.stringify(out, null, 1));
const show = (t, a) => { console.log('\n' + t); console.table(a); };
console.log(JSON.stringify({ ...checks, theory: { points: checks.theory.points, maxGap: checks.theory.maxGap } })); console.log(out.ability, fit, JSON.stringify(out.conditions.oneMoveBoards)); console.log(JSON.stringify(speed, null, 0)); console.log(JSON.stringify(effect));
show('決め方', ruleTable.map(({ part, title, tooHardByStyle: h, tooEasyByStyle: e, ...x }) => ({ ...x, easyBy: Object.values(e).join(' '), hardBy: Object.values(h).join(' ') }))); show('集まり', popRows.map(x => ({ name: x.name, n: x.n, s30: Object.values(x.stuck30).join(' '), o10: Object.values(x.over10).join(' ') })));
const br = g => ({ name: g.name, s30: g.stayOne30, s100: g.stayOne100, most1: g.mostlyOne, a2: g.arrive['2手'].join('/'), a3: g.arrive['3手'].join('/'), a5: g.arrive['5手以上'].join('/'), tiers: g.tierShare.join(' '), easy: g.tooEasy, hard: g.tooHard, trbl: g.trouble, gave: g.gave, fDown: g.firstDownRate, back: g.fallBackToOne, sim5: g.similarWithin5, simRun: g.similarRun, oneRun: g.oneMoveRun, cruise: g.cruiseRun, again: g.sameBoardAgain });
show('今のまま', rows.filter(x => x.rule === 'now').map(br)); show('振る', vary.map(br)); show('がまん', patience.map(br)); console.table(robust.map(({ fit, ...x }) => x)); console.log('ms', out.runMs);
