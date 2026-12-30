// 答えの分かっている版（games/m09/variants.mjs）を測り、予想の向き・判定・判定の安定さを調べる。
//  測る：   node tools/known.mjs measure [--par 4] [--limit 40] [--only K,R] [--who idle,childA] [--seeds 21-23]   … results/variants-m09.jsonl へ書き足す（ある条件は飛ばす）
//  残り：   node tools/known.mjs left
//  向き：   node tools/known.mjs direction        … findings/11_known/prediction.json とくらべる
//  判定：   node tools/known.mjs judge            … games/m09/lines.json で9版を判定し（--dry なら書き出さない）、findings/11_known/verdicts.json へ
//  安定さ： node tools/known.mjs stable           … 線を±15%動かしたとき（種が4個以上あれば、3個ずつの選び直しも）
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, openGame, closeBrowser, pool, argv } from '../core/run.mjs';
import { loadBalance, summarize, judge, median, seedList } from '../core/balance.mjs';
import variants from '../games/m09/variants.mjs';
const a = argv(), cmd = a._[0] || 'left', GAME = 'm09', SECS = 180, WHO = a.who ? String(a.who).split(',') : ['idle', 'one', 'childA', 'childB', 'childC'], KIDS = ['childA', 'childB', 'childC'], SEEDS = seedList(a.seeds || '21-23'), OUT = join(ROOT, 'results/variants-m09.jsonl'), DIR = join(ROOT, 'findings/11_known');
const { game, B } = await loadBalance(GAME), keyOf = r => [JSON.stringify(r.values || {}), r.who, r.seed, r.secs].join('|');
const load = () => existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const rowsOf = (code, seeds = SEEDS) => { const v = variants.find(q => q.code === code), k = JSON.stringify(v.values); return ALL.filter(r => JSON.stringify(r.values) === k && r.secs === SECS && seeds.includes(r.seed)); };
const ALL = load(), mean = q => q.reduce((s, v) => s + v, 0) / q.length, f2 = v => v === null || v === undefined || Number.isNaN(v) ? '—' : (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2).replace(/\.?0+$/, ''));

// だれが何個吹いたかを数える聞き耳。ゲームが出す「できごと」を読むだけで、動きは変えない
const EAR = `(() => { const arm = () => { const A = window.__ADAPTER, b = A.begin; A.begin = q => { b.call(A, q); const S = window.__game.S, C = window.__EAR = { hand: 0, handN: 0, bird: 0, birdN: 0, guide: 0, guideN: 0, auto: 0, autoN: 0 }, push = S.ev.push; S.ev.push = function (e) { if (e.type === 'blow') { C[e.who]++; C[e.who + 'N'] += e.n; } else if (e.type === 'auto') { const n = S.B.length; C.auto++; C.autoN += n <= 28 ? 3 : n <= 39 ? 2 : 1; } return push.call(this, e); }; }; }; window.__armEar = arm; })();`;
async function one(j) {
  const o = await openGame(game, { cfg: { seed: j.seed }, values: j.values, inject: [join(ROOT, 'core/ops.js'), join(ROOT, 'core/hands.js'), join(game.dir, 'play.js'), EAR] });
  try {
    const r = await o.page.evaluate(async q => { window.__armEar(); const r = await window.__HANDS.session(q); r.ear = window.__EAR; return r; }, { who: j.who, seed: j.seed, secs: SECS, goal: B.goal, busy: B.busy });
    if (r.series) { r.floatMean = +mean(r.series.map(s => s.floating)).toFixed(2); r.floatMax = Math.max(...r.series.map(s => s.floating)); delete r.series; }
    return Object.assign({ code: j.code }, r, { values: j.values, secs: SECS, crash: o.crash.length ? o.crash : undefined });
  } finally { await o.close(); }
}
if (cmd === 'measure' || cmd === 'left') {
  const have = new Set(ALL.map(keyOf)), only = a.only ? String(a.only).split(',') : null, jobs = [];
  for (const seed of SEEDS) for (const v of variants) if (!only || only.includes(v.code)) for (const who of WHO) { const j = { code: v.code, values: v.values, who, seed, secs: SECS }; if (!have.has(keyOf(j))) jobs.push(j); }
  console.log(`記録 ${ALL.length} 回、残り ${jobs.length} 回`);
  if (cmd === 'measure') { const t0 = Date.now(), J = jobs.slice(0, +(a.limit || 1e9)); await pool(J, +(a.par || 4), async j => { try { const r = await one(j); if (r.dead) throw new Error('起動しなかった'); appendFileSync(OUT, JSON.stringify(r) + '\n'); } catch (e) { console.log('失敗', j.code, j.who, j.seed, String(e).slice(0, 200)); throw e; } }); console.log(`${J.length} 回を ${((Date.now() - t0) / 1000).toFixed(0)} 秒で測った`); }
}

// ── 向き ──
const METRICS = {
  first: { read: r => r.first === null ? SECS * 1.5 : r.first, rel: .05 }, goals: { read: r => r.end.climaxes - r.start.climaxes, abs: .5 }, gap: { pooled: r => r.gaps, rel: .05 },
  born: { read: r => r.end.born - r.start.born, rel: .05 }, floating: { read: r => r.floatMean, rel: .05 }, pecks: { read: r => r.ear.bird, abs: 1 }, help: { read: r => r.ear.birdN + r.ear.autoN, rel: .05 },
};
function change(code, who, m) { // K との差（同じ種どうし）
  const M = METRICS[m], X = rowsOf(code).filter(r => r.who === who), Y = new Map(rowsOf('K').filter(r => r.who === who).map(r => [r.seed, r]));
  if (M.pooled) { const x = X.flatMap(M.pooled), y = [...Y.values()].flatMap(M.pooled); if (!x.length || !y.length) return { dir: null, k: y.length ? median(y) : null, v: x.length ? median(x) : null }; const d = median(x) / median(y) - 1; return { dir: d > M.rel ? '+' : d < -M.rel ? '-' : '0', d, k: median(y), v: median(x), agree: null }; }
  const P = X.filter(r => Y.has(r.seed)).map(r => [M.read(r), M.read(Y.get(r.seed))]); if (!P.length) return { dir: null }; const D = P.map(([x, y]) => M.abs ? x - y : x === y ? 0 : x / Math.max(1e-9, y) - 1), d = M.abs ? mean(D) : median(D), t = M.abs || M.rel, dir = d >= t ? '+' : d <= -t ? '-' : '0';
  return { dir, d, k: median(P.map(p => p[1])), v: median(P.map(p => p[0])), agree: D.filter(q => dir === '0' ? Math.abs(q) < t : Math.sign(q) === Math.sign(d)).length, n: D.length };
}
if (cmd === 'direction') {
  const pred = JSON.parse(readFileSync(join(DIR, 'prediction.json')))['予想'], T = []; for (const [code, p] of Object.entries(pred)) for (const m of Object.keys(METRICS)) for (const who of WHO) { const c = change(code, who, m); T.push({ code, m, who, want: p[m][who], got: c.dir, d: c.d === undefined ? null : +c.d.toFixed(3), k: c.k, v: c.v, agree: c.agree, n: c.n }); }
  const V = T.filter(t => t.got !== null && t.got !== undefined), hit = L => `${L.filter(t => t.want === t.got).length}/${L.length}`; const opp = V.filter(t => t.want !== '0' && t.got !== '0' && t.want !== t.got);
  console.log(`くらべられた組 ${V.length}（間が無くて外した組 ${T.length - V.length}）。当たり ${hit(V)}。「変わる」と予想した組 ${hit(V.filter(t => t.want !== '0'))}、「変わらない」と予想した組 ${hit(V.filter(t => t.want === '0'))}、向きが逆だった組 ${opp.length}`);
  const tab = (name, vals, get) => console.log(`${name}： ` + vals.map(v => { const L = V.filter(t => get(t) === v); return `${v} ${hit(L)}`; }).join('、')); tab('版ごと', Object.keys(pred), t => t.code); tab('数ごと', Object.keys(METRICS), t => t.m); tab('遊び手ごと', WHO, t => t.who);
  // まぐれの割合：版の名前を入れかえた予想でも、どれだけ当たるか（全部の入れかえを同じ重さで平均）
  const codes = Object.keys(pred); let s = 0, n = 0; for (const t of V) for (const c of codes) if (c !== t.code) { s += pred[c][t.m][t.who] === t.got; n++; } console.log(`版の名前を取りちがえた予想の当たり ${(100 * s / n).toFixed(1)}%、全部「変わらない」と答えた場合 ${(100 * V.filter(t => t.got === '0').length / V.length).toFixed(1)}%`);
  console.log('外れた組（版 数 遊び手 予想→実際 K の値→版の値 差 そろった種）'); for (const t of V.filter(t => t.want !== t.got)) console.log([t.code, t.m, t.who, `${t.want}→${t.got}`, `${f2(t.k)}→${f2(t.v)}`, t.d, t.n ? `${t.agree}/${t.n}` : ''].join('\t'));
  writeFileSync(join(DIR, 'direction.json'), JSON.stringify(T));
}

// ── 判定 ──
const linesOf = () => { const L = JSON.parse(readFileSync(join(ROOT, 'games/m09/lines.json'))); return Array.isArray(L) ? L : L.lines; };
const score = J => +J.items.reduce((s, i) => s + (i.side === 'hard' ? i.off : i.side === 'easy' ? -i.off : 0), 0).toFixed(3);
const verdictOf = (code, seeds, lines) => { const R = rowsOf(code, seeds), J = R.length ? judge(summarize(R, B), lines) : { verdict: '未測定', penalty: null, items: [] }; if (J.items.some(i => i.side === 'なし')) J.verdict = '値の無い線あり：' + J.verdict; return J; };
const rank = L => { const s = [...L].sort((x, y) => x - y); return L.map(v => (s.indexOf(v) + s.lastIndexOf(v)) / 2); }, spearman = (x, y) => { const p = rank(x), q = rank(y), mp = mean(p), mq = mean(q); return p.reduce((s, v, i) => s + (v - mp) * (q[i] - mq), 0) / Math.sqrt(p.reduce((s, v) => s + (v - mp) ** 2, 0) * q.reduce((s, v) => s + (v - mq) ** 2, 0)); };
if (cmd === 'table') { const cols = ['first', 'reached', 'gap', 'goals', 'born', 'vsIdle_born', 'vsIdle_merges', 'loses_born', 'loses_merges']; console.log(['版', '遊び手', ...cols, '漂う数', '小鳥の回数', '自分以外の玉'].join('\t')); for (const v of variants) { const R = rowsOf(v.code), s = summarize(R, B); for (const w of WHO) { const L = R.filter(r => r.who === w); if (L.length) console.log([v.code, w, ...cols.map(c => f2(s.who[w][c])), f2(median(L.map(r => r.floatMean))), f2(median(L.map(r => r.ear.bird))), f2(median(L.map(r => r.ear.birdN + r.ear.autoN)))].join('\t')); } } }
if (cmd === 'judge') {
  const lines = linesOf(), out = variants.map(v => { const J = verdictOf(v.code, SEEDS, lines); return { code: v.code, verdict: J.verdict, penalty: J.penalty, score: score(J), n: Object.fromEntries(WHO.map(w => [w, rowsOf(v.code).filter(r => r.who === w).length])), items: J.items }; }); if (!a.dry) writeFileSync(join(DIR, 'verdicts.json'), JSON.stringify(out, null, 1));
  console.log(['版', '判定', '外れ具合', '難しさの点', '外れた線'].join('\t')); for (const o of out) console.log([o.code, o.verdict, o.penalty, o.score, o.items.filter(i => i.off > 0 || !['よい', 'なし'].includes(i.side)).map(i => `${i.id}[${i.side} ${f2(i.value)}]`).join(' ') || 'なし'].join('\t'));
  const guess = JSON.parse(readFileSync(join(DIR, 'prediction.json')))['並びの予想（簡単→難しい）']['順'], by = Object.fromEntries(out.map(o => [o.code, o])), kid = (c, k) => median(KIDS.map(w => (summarize(rowsOf(c), B).who[w] || {})[k]).filter(v => v != null));
  const X = guess.map((_, i) => i), show = (n, g) => console.log(`${n}： 並び ${[...guess].sort((p, q) => g(p) - g(q)).join(' < ')}　予想との順位相関 ${spearman(X, guess.map(g)).toFixed(2)}`); console.log('予想： ' + guess.join(' < ')); show('難しさの点', c => by[c].score); show('最初の山場（子ども3人の中央）', c => kid(c, 'first')); show('山場の回数（少ないほど難しい）', c => -kid(c, 'goals'));
}
if (cmd === 'stable') {
  const lines = linesOf(), full = Object.fromEntries(variants.map(v => [v.code, verdictOf(v.code, SEEDS, lines)])), C3 = []; for (let i = 0; i < SEEDS.length; i++) for (let j = i + 1; j < SEEDS.length; j++) for (let k = j + 1; k < SEEDS.length; k++) C3.push([SEEDS[i], SEEDS[j], SEEDS[k]]);
  const side = v => v.replace('・触り損あり', ''); let ch = 0, cs = 0, n = 0; const flip = {};
  if (SEEDS.length > 3) { for (const v of variants) { const c = {}; for (const S of C3) { const J = verdictOf(v.code, S, lines); c[J.verdict] = (c[J.verdict] || 0) + 1; n++; if (J.verdict !== full[v.code].verdict) ch++; if (side(J.verdict) !== side(full[v.code].verdict)) cs++; J.items.forEach((it, i) => { if (it.side !== full[v.code].items[i].side) flip[it.id] = (flip[it.id] || 0) + 1; }); } console.log([v.code, `6個のとき「${full[v.code].verdict}」`, Object.entries(c).map(([k, q]) => `${k} ${q}`).join(' / ')].join('\t')); }
  console.log(`判定が変わった割合 ${ch}/${n} = ${(100 * ch / n).toFixed(1)}%（触り損の有無をのぞくと ${cs}/${n} = ${(100 * cs / n).toFixed(1)}%）`); console.log('線ごとの、側が変わった回数（全 ' + n + ' 回中）： ' + (Object.entries(flip).sort((x, y) => y[1] - x[1]).map(([k, q]) => `${k} ${q}`).join('、') || 'なし')); }
  console.log('\n線を動かしたとき（9版のうち判定が変わった版）'); const mv = (l, k) => { const o = { ...l }; if (l.key === 'reached') return o; /* 割合の線は1をこえられないので動かさない */ if (o.min != null) o.min *= k; if (o.max != null) o.max *= k; return o; }; let t = 0, tn = 0;
  for (const k of [.85, 1.15]) { const L = variants.filter(v => verdictOf(v.code, SEEDS, lines.map(l => mv(l, k))).verdict !== full[v.code].verdict); console.log(`全部の線を×${k}： ${L.length}/9  ${L.map(v => v.code + '→' + verdictOf(v.code, SEEDS, lines.map(l => mv(l, k))).verdict).join(' ')}`); }
  for (const l of lines.filter(q => q.key !== 'reached')) for (const e of ['min', 'max']) if (l[e] != null) for (const k of [.85, 1.15]) { const M = lines.map(q => q === l ? { ...q, [e]: q[e] * k } : q), L = variants.map(v => [v.code, verdictOf(v.code, SEEDS, M)]), F = L.filter(([c, J]) => J.verdict !== full[c].verdict), I = L.filter(([c, J]) => J.items.some((it, i) => it.side !== full[c].items[i].side)); t += F.length; tn += 9; if (I.length) console.log(`${l.id} の${e === 'min' ? '下' : '上'}の線 ${f2(l[e])}→${f2(l[e] * k)}： 判定が変わる ${F.length}/9 ${F.map(([c, J]) => c + '→' + J.verdict).join(' ')}（この線の内・外が変わる版 ${I.map(q => q[0]).join('')}）`); }
  console.log(`線を1本ずつ±15%動かした全 ${tn} 組のうち、判定が変わったのは ${t} 組 = ${(100 * t / tn).toFixed(1)}%`);
}
await closeBrowser(); process.exit(0);
