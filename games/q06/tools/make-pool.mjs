// 本編用の配置プールを作る。比較実験で数えた「逆生成・生のまま200件」と同じ種を使い、
// 検証(可解・見える・形が正しい)を通った物だけを src/pool.js に書き出す。
import { writeFileSync } from 'node:fs';
import * as B from '../src/board.js';
const ch = (q) => q.c.toString(36) + q.r.toString(36);
const pools = B.STAGES.map((st) => {
  const seen = new Set(), rows = [];
  for (let i = 0; i < 200; i++) {
    const b = B.generateReverse(st, 5_000_000 + st.id * 100_000 + i);
    if (!B.shippable(b)) { console.error('不合格を除外', st.id, i); continue; }
    // 目印は STAGES の並び順、砂山は座標順なので、座標と鎖だけで完全に復元できる
    const row = `${b.landmarks.map(ch).join('')}/${b.spots.map(ch).join('')}/${b.chain.map((k) => k.toString(36)).join('')}`;
    if (!seen.has(row)) { seen.add(row); rows.push(row); }
  }
  return rows;
});
writeFileSync(new URL('../src/pool.js', import.meta.url),
  '// 自動生成: node tools/make-pool.mjs — 検証を通った配置だけ。手で編集しない。\nexport const POOL = ' + JSON.stringify(pools, null, 0).replace(/\],\[/g, '],\n[') + ';\n');
console.log(pools.map((p, i) => `段階${i + 1}: ${p.length}`).join(' / '));
