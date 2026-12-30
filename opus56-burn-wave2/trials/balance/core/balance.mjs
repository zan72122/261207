// バランスの測定と判定。
//  測る：   node core/balance.mjs --game m09 --who idle,one,childA,childB,childC --seeds 1-6 [--set birdIdle=2,rest=16] [--secs 180] --out results/x.json
//  判定：   node core/balance.mjs --game m09 --judge results/x.json
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from './run.mjs';
const INJECT = [join(ROOT, 'core/ops.js'), join(ROOT, 'core/hands.js')];
export const loadBalance = async id => { const game = await loadGame(id), B = (await import(pathToFileURL(join(game.dir, 'balance.mjs')))).default; game.params = B.params; const L = join(game.dir, 'lines.json'); if (!(B.lines && B.lines.length) && existsSync(L)) B.lines = JSON.parse(readFileSync(L)); return { game, B }; }; // 判定の線は games/<id>/lines.json

// jobs: [{ who, seed, values, tweak, mutate, tag }]
export async function measure(id, jobs, { secs = 180, par = 4, keepSeries = false, open = {} } = {}) {
  const { game, B } = await loadBalance(id);
  return pool(jobs, par, async j => { const o = await openGame(game, Object.assign({ cfg: { seed: j.seed }, values: j.values, mutate: j.mutate, inject: [...INJECT, join(game.dir, 'play.js')] }, open)); try { const r = await o.page.evaluate(a => window.__HANDS.session(a), { who: j.who, seed: j.seed, secs, goal: B.goal, busy: B.busy, tweak: j.tweak }); if (!keepSeries) delete r.series; return Object.assign(r, { values: j.values || {}, tag: j.tag, secs, crash: o.crash.length ? o.crash : undefined }); } finally { await o.close(); } });
}
export const median = a => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
export const CHILDREN = ['childA', 'childB', 'childC'];

// 1つの設定ぶんの記録（同じ values・同じ secs）を、判定に使う数へまとめる。比べるときは必ず同じ種どうし
export function summarize(rows, B) {
  const R = rows.filter(r => r && !r.failed && !r.dead), by = who => R.filter(r => r.who === who).sort((a, b) => a.seed - b.seed), secs = R[0] && R[0].secs || 180, out = { secs, n: {}, who: {} }, idle = new Map(by('idle').map(r => [r.seed, r]));
  for (const who of [...new Set(R.map(r => r.who))]) {
    const L = by(who), T = L.map(r => r.first === null ? secs * 1.5 : r.first), g = L.flatMap(r => r.gaps), o = { first: median(T), firstWorst: Math.max(...T), reached: L.filter(r => r.first !== null).length / L.length, gap: g.length ? median(g) : null, gapMin: g.length ? Math.min(...g) : null, goals: median(L.map(r => r.end[B.goal] - r.start[B.goal])), acts: median(L.map(r => r.acts)), actsBeforeFirst: median(L.map(r => r.actsBeforeFirst)) };
    for (const k of B.progress) { o[k] = median(L.map(r => r.end[k] - r.start[k])); const q = L.filter(r => idle.has(r.seed)).map(r => (r.end[k] - r.start[k]) / Math.max(1e-9, idle.get(r.seed).end[k] - idle.get(r.seed).start[k])); o['vsIdle_' + k] = q.length ? median(q) : null; o['loses_' + k] = q.length ? q.filter(v => v < 1).length / q.length : null; }
    out.n[who] = L.length; out.who[who] = o;
  } return out;
}
// 線（B.lines）と照らし合わせる。side: 'easy' … 簡単すぎる側へ外れた、'hard' … 難しすぎる側へ外れた
export function judge(sum, lines) {
  const items = lines.map(l => { const w = sum.who[l.who]; const v = w ? w[l.key] : undefined; if (v === undefined || v === null || Number.isNaN(v)) return { ...l, value: null, side: 'なし', off: 0 }; let side = 'よい', off = 0; if (l.min != null && v < l.min) { side = l.below; off = Math.log2(l.min / Math.max(v, l.min / 16)); } else if (l.max != null && v > l.max) { side = l.above; off = Math.log2(v / l.max); } return { id: l.id, who: l.who, key: l.key, value: +v.toFixed(3), min: l.min, max: l.max, side, off: +(off * (l.weight || 1)).toFixed(3) }; });
  const E = items.filter(i => i.side === 'easy'), H = items.filter(i => i.side === 'hard'), D = items.filter(i => i.side === 'unfair'); const core = E.length && H.length ? 'まだら（簡単すぎと難しすぎが混ざる）' : E.length ? '簡単すぎ' : H.length ? '難しすぎ' : 'ちょうどよい';
  return { verdict: core + (D.length ? '・触り損あり' : ''), penalty: +items.reduce((s, i) => s + i.off, 0).toFixed(3), items };
}
export const seedList = s => String(s).split(',').flatMap(q => { const m = q.match(/^(\d+)-(\d+)$/); return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => +m[1] + i) : [+q]; });
export const setList = s => s ? Object.fromEntries(String(s).split(',').map(q => { const [k, v] = q.split('='); return [k, +v]; })) : {};
export function show(sum, J) { const f = v => v === null || v === undefined ? '—' : typeof v === 'number' ? (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2).replace(/\.?0+$/, '')) : v; const cols = Object.keys(Object.values(sum.who)[0]); console.log(['', ...cols].join('\t')); for (const [w, o] of Object.entries(sum.who)) console.log([w, ...cols.map(c => f(o[c]))].join('\t')); if (J) { console.log(`判定： ${J.verdict}（外れ具合 ${J.penalty}）`); for (const i of J.items) console.log(`  ${i.side === 'よい' ? '○' : i.side === 'なし' ? '—' : '×'} ${i.id}： ${f(i.value)}（${i.min ?? ''}〜${i.max ?? ''}） ${i.side}`); } }
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = argv(), id = a.game || 'm09', { B } = await loadBalance(id); let rows;
  if (a.judge) rows = JSON.parse(readFileSync(resolve(ROOT, a.judge))); else { const jobs = []; for (const seed of seedList(a.seeds || '1-6')) for (const who of String(a.who || 'idle,one,childA,childB,childC').split(',')) jobs.push({ who, seed, values: setList(a.set) }); rows = await measure(id, jobs, { secs: +(a.secs || 180), par: +(a.par || 4) }); if (a.out) { const f = resolve(ROOT, a.out); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(rows)); } }
  const bad = rows.filter(r => r.failed || r.dead || r.errors && r.errors.length || r.broken && r.broken.length); if (bad.length) console.log('異常のあった回:', bad.length, JSON.stringify(bad[0]).slice(0, 400)); const s = summarize(rows, B); show(s, B.lines && B.lines.length ? judge(s, B.lines) : null); await closeBrowser(); process.exit(0);
}
