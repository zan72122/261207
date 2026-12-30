// 判定：記録から「操作が効いているか」を判定する。
// 例: node tools/judge.mjs results/valid.jsonl [--secs 180] [--builds m09,m01]
import { fileURLToPath } from 'node:url';
import { METRICS, BOT_NAMES, load, median, quant, gap, delta } from './stats.mjs';

// しきい値（種1〜10 の測定だけを見て決めた値。理由は TRIAL.md）　ok: 点がこれ以上なら合格　ng: 点がこれ未満なら疑い（間は要確認）
export const TH = { ok: .3, ng: .15 };
// 触る意味：放置型と比べる。選ぶ意味：手数が同じ2体どうしを比べる
export const A_PAIRS = [['mash', 'idle'], ['curious', 'idle'], ['shortest', 'idle']], B_PAIRS = [['curious', 'mash'], ['shortest', 'twin']];
export const LABEL = { ok: '操作が効いている', video: '疑い：動画と同じ', any: '疑い：どこを触っても同じ', check: '要確認' };

// 2体のボットの差。指標ごとに v = 差の大きさ D × 差の確かさ |δ|（どちらも 0〜1）。点 s = v の中央値（0〜1）
export function score(B, M, [x, y]) {
  const cells = M.map(m => { const a = B[x].map(r => r[m.k]), b = B[y].map(r => r[m.k]), D = gap(a, b), d = delta(a, b); return { k: m.k, D, d, v: D * Math.abs(d) }; });
  return { pair: [x, y], cells, s: median(cells.map(c => c.v)) };
}
// B: { ボット名: [指標の表, …] }、M: 主要指標の一覧。触る点・選ぶ点は、それぞれの組のうち最も大きい点。総合点は両者の小さい方
export function judge(B, M, th = TH, pairs = { A: A_PAIRS, B: B_PAIRS }) {
  const run = P => P.filter(([x, y]) => B[x]?.length && B[y]?.length).map(p => score(B, M, p)), A = run(pairs.A), S = run(pairs.B);
  const top = L => L.length ? Math.max(...L.map(p => p.s)) : 1, touch = top(A), pick = top(S), lv = v => v >= th.ok ? 2 : v >= th.ng ? 1 : 0;
  return { A, B: S, touch: A.length ? touch : null, pick: S.length ? pick : null, total: Math.min(touch, pick), verdict: lv(touch) === 0 ? 'video' : lv(touch) === 2 && lv(pick) === 0 ? 'any' : lv(touch) + lv(pick) === 4 ? 'ok' : 'check' };
}
// 追加検査：「どこを触っても同じ」と出たときだけ見る。最短型と、押す時刻だけをでたらめに変えた時刻ずらし型を比べる（固定した基準 judge には入れていない）
export const timing = (B, M) => B?.late?.length && B.shortest?.length ? score(B, M, ['shortest', 'late']).s : null;
export const TIMING = t => t >= TH.ok ? '合格に改める（いつ触るかで結果が変わる）' : t < TH.ng ? '疑いのまま' : '要確認';
// 段階0：同じ種で、放置型とほかのボットの最終状態の指紋が一致した回数（全部一致なら、入力は結果に届いていない）
export function identical(R) { const by = {}; for (const r of R) (by[r.seed] ??= {})[r.bot] = r.print; let same = 0, all = 0; for (const s of Object.values(by)) if (s.idle) for (const [b, p] of Object.entries(s)) if (b !== 'idle') { all++; if (p === s.idle) same++; } return { same, all }; }
export const at = (r, secs) => secs && secs < r.secs ? r.series.find(x => x.t === secs)?.m ?? r.series[secs - 1] : r.metrics;
export function group(R, secs = 0) { const G = {}; for (const r of R) ((G[r.build] ??= {})[r.bot] ??= []).push(at(r, secs)); return G; }
export const metricsOf = build => METRICS[build.split('-')[0]], BOTS = ['idle', 'mash', 'curious', 'shortest', 'twin'], SHOW = [...BOTS, 'late'];
export const short = b => BOT_NAMES[b].slice(0, -1);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = process.argv[2], o = Object.fromEntries(process.argv.slice(3).join(' ').split('--').filter(Boolean).map(s => s.trim().split(/\s+/)));
  const R = load(f); if (!R.length) { console.error('記録がありません: ' + f); process.exit(1); }
  const G = group(R, +(o.secs || 0)), num = v => Math.abs(v) >= 100 ? v.toFixed(0) : (+v.toFixed(1)).toString(), list = o.builds ? o.builds.split(',') : Object.keys(G);
  console.log('| 版 | 判定 | 総合点 | 触る点 | 選ぶ点 | ' + [...A_PAIRS, ...B_PAIRS].map(([x, y]) => `${short(x)}×${short(y)}`).join(' | ') + ' | 放置と完全に同じ |\n|---|---' + '|---:'.repeat(9) + '|');
  for (const b of list) { const J = judge(G[b], metricsOf(b)), I = identical(R.filter(r => r.build === b)), p = [...J.A, ...J.B]; console.log(`| ${b} | ${LABEL[J.verdict]} | **${J.total.toFixed(2)}** | ${J.touch?.toFixed(2) ?? '-'} | ${J.pick?.toFixed(2) ?? '-'} | ` + [...A_PAIRS, ...B_PAIRS].map(q => p.find(z => z.pair.join() === q.join())?.s.toFixed(2) ?? '-').join(' | ') + ` | ${I.same}/${I.all}回 |`); }
  for (const b of list) { const t = timing(G[b], metricsOf(b)); if (t !== null) console.log(`追加検査 ${b}：間合いの点（最短×時刻ずらし） ${t.toFixed(2)}${judge(G[b], metricsOf(b)).verdict === 'any' ? ' → ' + TIMING(t) : ''}`); }
  for (const build of list) {
    const B = G[build], M = metricsOf(build), J = judge(B, M), have = SHOW.filter(b => B[b]), P = [...J.A, ...J.B];
    console.log(`\n### ${build}（各ボット ${have.map(b => B[b].length).join('・')} 回。中央値 [真ん中の半分の範囲]。右側は 差の大きさ D × 差の確かさ δ）\n`);
    console.log('| 指標 | ' + have.map(b => BOT_NAMES[b]).join(' | ') + ' | ' + P.map(p => p.pair.map(short).join('×')).join(' | ') + ' |'); console.log('|---' + '|---:'.repeat(have.length + P.length) + '|');
    M.forEach((m, i) => console.log(`| ${m.name} | ` + have.map(b => { const v = B[b].map(r => r[m.k]); return `${num(median(v))} [${num(quant(v, .25))}–${num(quant(v, .75))}]`; }).join(' | ') + ' | ' + P.map(p => { const c = p.cells[i], t = `${c.D.toFixed(2)} × ${c.d.toFixed(2)}`; return c.v >= TH.ok ? `**${t}**` : t; }).join(' | ') + ' |'));
    console.log('| 点（中央値） |' + ' |'.repeat(have.length) + P.map(p => ` **${p.s.toFixed(2)}** |`).join(''));
  }
}
