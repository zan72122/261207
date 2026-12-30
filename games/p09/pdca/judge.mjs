// 監査の記録だけから、続けるか止めるかを決める。node pdca/judge.mjs
// log.json: [{round, commit, score, S0, S1, S2, S3}]
import fs from 'fs';
export function judge(L) {
  if (!L.length) return { verdict: 'CONTINUE', why: '監査がまだない' }; const last = L[L.length - 1], prev = L.slice(0, -1), best = L.reduce((a, b) => b.score > a.score ? b : a), pb = prev.length ? Math.max(...prev.map(r => r.score)) : -1;
  if (last.score < pb) return { verdict: 'STOP', keep: best.commit, why: `悪化（${pb}→${last.score}）。最良の世代に戻して打ち切り` };
  if (last.S0 + last.S1 === 0) return { verdict: 'STOP', keep: last.commit, why: 'S0・S1が0。合格の後の修正はしない' };
  if (L.length >= 3) return { verdict: 'STOP', keep: best.commit, why: '監査3回に達した。到達点で凍結' };
  if (L.length - 1 - L.indexOf(best) >= 3) return { verdict: 'STOP', keep: best.commit, why: '最高点が3回更新されない' };
  return { verdict: 'CONTINUE', why: `S0 ${last.S0}・S1 ${last.S1} を直して次の監査へ（残り${3 - L.length}回）` };
}
if (process.argv[1]?.endsWith('judge.mjs')) { const f = new URL('./log.json', import.meta.url), L = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : []; console.log(JSON.stringify(judge(L), null, 1)); }
