// 数値を1つずつ振って測り、判定する。途中で止めても、つづきから動く。
//  測る：  node games/c74/sweep.mjs --seeds 1-6 [--only base,hold×0.5]
//  表：    node games/c74/sweep.mjs --table
import { readFileSync, existsSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, openGame, pool, closeBrowser, argv } from '../../core/run.mjs';
import { loadBalance, judge, seedList, median } from '../../core/balance.mjs';
const a = argv(), FILE = join(ROOT, a.file || 'results/sweep-c74.jsonl'), { B } = await loadBalance('c74'), P = id => B.params.find(p => p.id === id);
const sets = [{ name: 'base', values: {} }, ...B.params.flatMap(p => p.values.map((v, i) => ({ name: `${p.id}×${p.times ? p.times[i] : +(v / p.base).toFixed(2)}`, values: { [p.id]: v } })))];
const WHO = ['childA', 'childB', 'childC', 'mash'], read = () => existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
if (!a.table) {
  const done = new Set(read().map(r => [r.set, r.who, r.seed].join())), only = a.only && String(a.only).split(','), jobs = [];
  for (const seed of seedList(a.seeds || '1-6')) for (const s of sets) if (!only || only.includes(s.name)) for (const who of String(a.who || WHO).split(',')) if (!done.has([s.name, who, seed].join())) jobs.push({ who, seed, values: s.values, tag: s.name });
  // 開くのに時間がかかるので、同じ設定・同じ種の遊び手は、1枚のページで続けて遊ばせる
  const groups = [...Map.groupBy(jobs, j => j.tag + '|' + j.seed).values()], { game } = await loadBalance('c74'), inject = ['core/ops.js', 'core/hands.js', 'games/c74/play.js'].map(f => join(ROOT, f)); console.log('のこり', jobs.length, '回、', groups.length, 'ページ');
  await pool(groups, +(a.par || 4), async g => { const o = await openGame(game, { cfg: { seed: g[0].seed }, values: g[0].values, inject }); try { for (const j of g) { const r = await o.page.evaluate(async q => { await window.__K.boot(); window.__ADAPTER.restart(); return window.__HANDS.session(q); }, { who: j.who, seed: j.seed, secs: +(a.secs || 180), goal: B.goal, busy: B.busy }); appendFileSync(FILE, JSON.stringify({ set: j.tag, who: r.who, seed: r.seed, values: j.values, secs: +(a.secs || 180), runs: r.end.runs, plays: r.end.plays, acts: r.acts, count: r.count, broken: r.broken, errors: r.errors.concat(o.crash) }) + '\n'); } } catch (e) { console.log('失敗', g[0].tag, g[0].seed, String(e).slice(0, 300)); } finally { await o.close(); } });
}
// 1回ずつの結果を、判定に使う数へまとめる（core の summarize は「終わりの値 − 始めの値」しか作れないので、割合はここで作る）
const rows = read(), sumOf = L => { const who = {}; for (const w of WHO) { const R = L.filter(r => r.who === w).flatMap(r => r.runs); if (R.length) who[w] = { n: R.length, wins: R.filter(r => r.win).length, winRate: R.filter(r => r.win).length / R.length, dodged: median(R.map(r => r.dodged)), stars: median(R.map(r => r.stars)), starsPerSec: R.reduce((s, r) => s + r.stars, 0) / R.reduce((s, r) => s + r.sec, 0) }; } return { who }; };
export const table = sets.map(s => { const L = rows.filter(r => r.set === s.name), S = sumOf(L); return L.length ? { name: s.name, seeds: new Set(L.map(r => r.seed)).size, S, J: judge(S, B.lines), broken: L.filter(r => r.broken.length).length, ids: [...new Set(L.flatMap(r => r.broken.map(b => b.id)))], errors: L.filter(r => r.errors.length).length, rows: L.length } : null; }).filter(Boolean);
const pc = v => v === undefined ? '—' : Math.round(v * 100) + '%', f = (o, k) => o ? o[k] : undefined;
for (const t of table) { const w = t.S.who; console.log(`| ${t.name} | ${t.seeds} | ${['childA', 'childB', 'childC', 'mash'].map(k => `${pc(f(w[k], 'winRate'))}(${f(w[k], 'wins')}/${f(w[k], 'n')})`).join(' | ')} | ${['childA', 'childB', 'childC'].map(k => f(w[k], 'dodged')).join('・')} | ${['childA', 'childB', 'childC'].map(k => f(w[k], 'stars')).join('・')} | ${t.J.verdict} | ${t.J.items.filter(i => i.side !== 'よい').map(i => `${i.id}=${i.value}:${i.side}`).join('、')} | ${t.broken}/${t.rows} ${t.ids.join('、')} |`); }
await closeBrowser(); process.exit(0);
