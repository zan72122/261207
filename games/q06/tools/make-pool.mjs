// 本編用の配置プールを作る。比較実験と同じ逆生成で作り、検証(可解・見える・形が正しい)を通し、
// さらに 5歳児向けの条件(friendly)を満たした物だけを、段階ごとに200枚 src/pool.js に書き出す。
import { writeFileSync } from 'node:fs';
import * as B from '../src/board.js';
const ch = (q) => q.c.toString(36) + q.r.toString(36);
const stats = []; // 選び方の記録
const pools = B.STAGES.map((st) => {
  const seen = new Set(), rows = []; let made = 0, pass = 0;
  for (let i = 0; rows.length < 200; i++) {
    const b = B.generateReverse(st, 700_000_000 + st.id * 10_000_000 + i); made++;
    if (!B.shippable(b)) { console.error('不合格を除外', st.id, i); continue; }
    pass++; if (!B.friendly(b)) continue;
    // 目印は STAGES の並び順、砂山は座標順なので、座標と鎖だけで完全に復元できる
    const row = `${b.landmarks.map(ch).join('')}/${b.spots.map(ch).join('')}/${b.chain.map((k) => k.toString(36)).join('')}`;
    if (!seen.has(row)) { seen.add(row); rows.push(row); }
  }
  stats.push({ stage: st.id, made, pass, used: rows.length }); console.log(`段階${st.id + 1}: 逆生成 ${made} 枚 → 検証に合格 ${pass} 枚 → やさしさの条件で ${rows.length} 枚を採用 (${(100 * rows.length / made).toFixed(1)}%)`);
  return rows;
});
writeFileSync(new URL('../src/pool.js', import.meta.url),
  '// 自動生成: node tools/make-pool.mjs — 検証を通った配置だけ。手で編集しない。\nexport const POOL = ' + JSON.stringify(pools, null, 0).replace(/\],\[/g, '],\n[') + ';\n');
console.log(pools.map((p, i) => `段階${i + 1}: ${p.length}`).join(' / '));
writeFileSync(new URL('../data/pool.json', import.meta.url), JSON.stringify(stats));
