// 停止の判断（実装者の外）。批評者が書いた pdca/round-N.json だけを読み、6項目の規則を機械的に当てはめる。
//  round-N.json = { round, commit, score(0-100), findings:[{sev:'S0'..'S3', title, evidence}] }
// 使い方: node pdca/judge.mjs → 判定を表示し pdca/verdict.json に書く。実装者はこの判定に従う（上書きしない）。
import { readFileSync, readdirSync, writeFileSync } from 'fs';
const dir = new URL('.', import.meta.url), rs = readdirSync(dir).filter(f => /^round-\d+\.json$/.test(f)).map(f => JSON.parse(readFileSync(new URL(f, dir)))).sort((a, b) => a.round - b.round);
export function judge(rs) {
  if (!rs.length) return { action: '継続', rule: '-', why: 'まだ批評がない' };
  const n = rs.length, cur = rs[n - 1], heavy = cur.findings.filter(f => f.sev === 'S0' || f.sev === 'S1').length;
  let best = 0; rs.forEach((r, i) => { if (r.score > rs[best].score) best = i; });
  if (heavy === 0) return { action: '終了（合格）', rule: 2, keep: cur.commit, why: `第${cur.round}回で S0・S1 がゼロ。確認のための修正はしない` };
  if (n > 1 && cur.score < rs[n - 2].score) return { action: '打ち切り（最良世代へ戻す）', rule: 4, keep: rs[best].commit, why: `点数が ${rs[n - 2].score} → ${cur.score} に悪化` };
  if (n - 1 - best >= 3) return { action: '凍結（最良世代）', rule: 3, keep: rs[best].commit, why: '最高点が3回連続で更新されなかった' };
  if (n >= 3) return { action: '凍結（到達点）', rule: 1, keep: rs[best].commit, why: '批評の上限3回に達した' };
  return { action: '継続', rule: '-', why: `S0・S1 が ${heavy} 件。直して第${n + 1}回へ`, fix: cur.findings.filter(f => f.sev === 'S0' || f.sev === 'S1').map(f => f.title) };
}
if (process.argv[1]?.endsWith('judge.mjs')) { const v = judge(rs); v.known = rs.length ? rs[rs.length - 1].findings.filter(f => f.sev === 'S2' || f.sev === 'S3').map(f => f.title) : []; writeFileSync(new URL('verdict.json', dir), JSON.stringify(v, null, 1)); console.log(v); }
