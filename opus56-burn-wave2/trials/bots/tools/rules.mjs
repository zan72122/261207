// 判定の規則どうしを比べる。どの組を使うかだけを変え、(1) 本物とダミーの点がどれだけ離れるか (2) 回数や時間を減らしても正しく判定できるか、を調べる。
// 例: node tools/rules.mjs results/calib.jsonl [--secs 180] [--n 3,5,10,20] [--trials 400] [--times 30,60,90,120,150,180]
import { fileURLToPath } from 'node:url';
import { load, mulberry, sample, quant } from './stats.mjs';
import { judge, group, metricsOf, TH, A_PAIRS, B_PAIRS } from './judge.mjs';

export const RULES = {
  mc: { name: '連打型×好奇心型だけ', A: [], B: [['curious', 'mash']] },
  im: { name: '放置型×連打型だけ', A: [['mash', 'idle']], B: [] },
  ia: { name: '放置型×（連打・好奇心・最短）', A: A_PAIRS, B: [] },
  four: { name: '4種のボットだけ（上の2つの両方）', A: A_PAIRS, B: [['curious', 'mash']] },
  st: { name: '最短型×ものまね型だけ', A: [], B: [['shortest', 'twin']] },
  full: { name: '5体すべて（この文書の案）', A: A_PAIRS, B: B_PAIRS },
};
export const isReal = b => !b.includes('-');
export const needs = P => [...new Set([...P.A, ...P.B].flat())];
export const totals = (G, rule, builds, th = TH) => Object.fromEntries(builds.filter(b => needs(RULES[rule]).every(k => G[b]?.[k]?.length)).map(b => [b, judge(G[b], metricsOf(b), th, RULES[rule])]));
// くじ引きで n 回ずつ取り出して判定する、を trials 回くり返す（記録が n 回以下なら全部使って1回だけ）
export function tally(G, build, rule, n, trials, rnd, th = TH) {
  const B = G[build], M = metricsOf(build), P = RULES[rule], need = needs(P); if (need.some(b => !B?.[b]?.length)) return null;
  const once = need.every(b => B[b].length <= n), out = { ok: 0, check: 0, any: 0, video: 0 }, k = once ? 1 : trials, pts = [];
  for (let i = 0; i < k; i++) { const S = Object.fromEntries(need.map(b => [b, B[b].length <= n ? B[b] : sample(B[b], n, rnd)])), J = judge(S, M, th, P); out[J.verdict]++; pts.push(J.total); }
  for (const x in out) out[x] /= k; out.once = once; out.lo = quant(pts, .025); out.hi = quant(pts, .975); return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const o = Object.fromEntries(process.argv.slice(3).join(' ').split('--').filter(Boolean).map(s => s.trim().split(/\s+/))), R = load(process.argv[2]), rnd = mulberry(7), trials = +(o.trials || 400), ns = (o.n || '3,5,10,20').split(',').map(Number), secs = +(o.secs || 180);
  const G = group(R, secs), builds = Object.keys(G), real = builds.filter(isReal), fake = builds.filter(b => !isReal(b));
  console.log('| 使う比較 | ' + builds.join(' | ') + ' | 本物の最低 | ダミーの最高 | 離れ具合 |\n|---' + '|---:'.repeat(builds.length + 3) + '|');
  for (const [id, r] of Object.entries(RULES)) { const t = totals(G, id, builds), lo = Math.min(...real.map(b => t[b].total)), hi = Math.max(...fake.map(b => t[b]?.total ?? 0)); console.log(`| ${r.name} | ` + builds.map(b => t[b]?.total.toFixed(2) ?? '-').join(' | ') + ` | ${lo.toFixed(2)} | ${hi.toFixed(2)} | ${(lo - hi).toFixed(2)} |`); }
  console.log('\n回数を減らしたときに出うる総合点の幅（くじ引き ' + trials + ' 回の 95% が入る範囲。5体すべて）\n| 回数 | ' + builds.join(' | ') + ' |\n|---' + '|---:'.repeat(builds.length) + '|');
  for (const n of ns) console.log(`| ${n}回 | ` + builds.map(b => { const t = tally(G, b, 'full', n, trials, rnd); return t ? t.once ? t.lo.toFixed(2) + '（全部使用）' : `${t.lo.toFixed(2)}〜${t.hi.toFixed(2)}` : '-'; }).join(' | ') + ' |');
  const pct = x => x === 1 ? '100' : x === 0 ? '0' : (x * 100).toFixed(x > .99 || x < .01 ? 1 : 0), right = (t, b) => isReal(b) ? t.ok : t.any + t.video;
  const show = (t, b) => t ? `${pct(right(t, b))}%${t.check ? `(要確認${pct(t.check)})` : ''}` : '-';
  console.log(`\n正しい判定の割合（本物→「効いている」、ダミー→「疑い」）。${secs}秒`);
  for (const [id, r] of Object.entries(RULES)) { console.log('\n' + r.name); for (const b of builds) console.log('  ' + b.padEnd(14), ns.map(n => `n=${n}: ${show(tally(G, b, id, n, trials, rnd), b)}`.padEnd(26)).join('')); }
  if (o.times) { console.log(`\n遊ぶ長さを変えたとき（5体すべて、n=${ns.join('/')}）`); for (const t of o.times.split(',').map(Number)) { const g = group(R, t); console.log(`  ${t}秒 `.padEnd(8), builds.map(b => `${b}: ${ns.map(n => show(tally(g, b, 'full', n, trials, rnd), b)).join('/')}`).join('  ')); } }
}
