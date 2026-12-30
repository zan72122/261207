// semantic_map.json -> SEMANTIC_MAP.md
import fs from 'fs';const m=JSON.parse(fs.readFileSync('semantic_map.json'));const on={tap:'タップ',drag:'ドラッグ',hold:'長押し'},J=Object.fromEntries(m.items.map(i=>[i.id,i.ja]));
let o=`# 意味マップ — 触れるもの全 ${m.items.length} 件

この表は \`semantic_map.json\` から \`node tools/semantic_doc.mjs\` で作る。手で直さない。ゲームも同じ JSON を読み、触れる範囲（at・r）と、触ったときに動く処理（act）をそこから決める。
\`node tools/check_map.mjs\` が、1件ずつ本当に指で触って、書いてある処理が動くことを確かめる。

| 番号 | もの | 段階 | 意味 | 触り方 → 反応 | つながる先 |
|---|---|---|---|---|---|
`;m.items.forEach((i,k)=>{o+=`| ${k+1} | **${i.ja}**<br>\`${i.id}\` | ${i.stage} | ${i.meaning} | ${i.gestures.map(g=>`**${on[g.on]}**：${g.reaction}`).join('<br>')} | ${i.links.map(l=>J[l]||l).join('、')||'—'} |\n`;});
fs.writeFileSync('SEMANTIC_MAP.md',o);console.log('items',m.items.length);
