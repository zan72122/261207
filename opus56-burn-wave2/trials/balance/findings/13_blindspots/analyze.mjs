// results/feel-m09.jsonl を読み、原本との同じ種どうしの差と、線（games/m09/lines.json）での判定を出す。
//  node findings/13_blindspots/analyze.mjs [--lines games/m09/lines.json] [--seeds 31-34]
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, argv } from '../../core/run.mjs';
import { summarize, judge, median, seedList } from '../../core/balance.mjs';
import B from '../../games/m09/balance.mjs';
import FEEL from '../../games/m09/feel.mjs';
const a = argv(), seen = new Map(); for (const l of readFileSync(join(ROOT, 'results/feel-m09.jsonl'), 'utf8').trim().split('\n')) { const r = JSON.parse(l); seen.set([r.v, r.who, r.seed].join('/'), r); }
const seeds = seedList(a.seeds || '31-34'), WHO = ['idle', 'one', 'childA', 'childB', 'childC'], get = (v, who, s) => seen.get([v, who, s].join('/')) || (who === 'idle' && ['lag', 'reverse', 'noReply'].includes(v) ? seen.get(['base', 'idle', s].join('/')) : undefined); // 触らない遊び手には、触ったときだけ変わる版は原本と同じ
const val = { first: r => r.first === null ? r.secs * 1.5 : r.first, gap: r => r.gaps.length ? median(r.gaps) : null, goals: r => r.end.climaxes - r.start.climaxes, born: r => r.end.born - r.start.born, merges: r => r.end.merges - r.start.merges };
const rowOf = (v, who, s) => { const r = get(v, who, s); if (!r) return null; const o = {}; for (const k in val) o[k] = val[k](r); const i = get(v, 'idle', s); o.vsIdle_born = i && who !== 'idle' ? o.born / val.born(i) : null; o.vsIdle_merges = i && who !== 'idle' ? o.merges / val.merges(i) : null; return o; };
const diffs = (v, who, k) => seeds.map(s => { const x = rowOf(v, who, s), y = rowOf('base', who, s); return x && y && x[k] !== null && y[k] !== null ? x[k] - y[k] : null; }).filter(d => d !== null);
const f = x => x === null || Number.isNaN(x) ? '—' : Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(2).replace(/\.?0+$/, ''), out = {};
const lf = join(ROOT, a.lines || 'games/m09/lines.json'), LJ = existsSync(lf) ? JSON.parse(readFileSync(lf, 'utf8')) : null, lines = LJ && (Array.isArray(LJ) ? LJ : LJ.lines);
for (const v of ['base', ...FEEL.map(x => x.id)]) {
  const have = WHO.map(w => seeds.filter(s => seen.has([v, w, s].join('/'))).length), F = FEEL.find(x => x.id === v); if (!have.some(Boolean)) continue; out[v] = { runs: have }; console.log(`\n■ ${v} ${F ? F.label : '原本'}  回数 ${WHO.map((w, i) => w + have[i]).join(' ')}`);
  if (F && F.drawOnly) { let same = 0, n = 0; for (const w of WHO) for (const s of seeds) { const x = seen.get([v, w, s].join('/')), y = get('base', w, s); if (x && y) { n++; const { v: _, ...p } = x, { v: __, ...q } = y; if (JSON.stringify(p) === JSON.stringify(q)) same++; } } out[v].same = [same, n]; console.log(`  記録の中身が原本と完全に同じ： ${same}/${n} 回`); continue; }
  const rows = seeds.flatMap(s => WHO.map(w => get(v, w, s))).filter(Boolean), sum = summarize(rows, B); out[v].sum = sum.who; if (lines) { const J = judge(sum, lines); out[v].judge = J; console.log(`  判定： ${J.verdict}（外れ具合 ${J.penalty}） ${J.items.filter(i => i.side !== 'よい').map(i => `${i.id}=${i.value}:${i.side}`).join('、')}`); }
  for (const w of WHO) console.log('  ' + w.padEnd(7), Object.keys(val).concat('vsIdle_born', 'vsIdle_merges').map(k => { const L = seeds.map(s => rowOf(v, w, s)).filter(Boolean).map(o => o[k]).filter(x => x !== null); if (!L.length) return null; let t = `${k} ${f(median(L))}`; if (v !== 'base') { const d = diffs(v, w, k), n = diffs('null', w, k), lim = n.length ? Math.max(...n.map(Math.abs)) : NaN, md = d.length ? median(d) : NaN, moved = v !== 'null' && d.length > 1 && (d.every(x => x > 0) || d.every(x => x < 0)) && Math.abs(md) > lim; t += `（差 ${f(md)}、揺れ ±${f(lim)}${moved ? ' ★' : ''}）`; if (moved) (out[v].moved = out[v].moved || []).push(`${w}.${k} ${f(median(L.length ? seeds.map(s => rowOf('base', w, s)).filter(Boolean).map(o => o[k]).filter(x => x !== null) : []))}→${f(median(L))}`); } return t; }).filter(Boolean).join('  '));
  if (rows.some(r => r.errors.length || r.broken.length || r.crash)) { const bad = rows.filter(r => r.errors.length || r.broken.length || r.crash); out[v].trouble = [...new Set(bad.flatMap(r => [...r.errors.map(e => e.msg.slice(0, 80)), ...r.broken.map(q => q.id)]))]; console.log('  見張り役が見つけた物：', bad.length + '回', out[v].trouble.join('、')); }
}
if (a.json) writeFileSync(resolve(ROOT, a.json), JSON.stringify(out, null, 1)); process.exit(0);
