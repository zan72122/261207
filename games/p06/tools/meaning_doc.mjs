// 意味マップの文書を登録表から作る。node tools/meaning_doc.mjs （先に check_meaning.mjs を通すこと）
import fs from 'fs'; import {MEANING} from '../src/meaning.js'; const c=JSON.parse(fs.readFileSync(new URL('../bench/meaning_check.json',import.meta.url))); if(c.bad.length){ console.error('検査に不一致があるため文書を作りません',c.bad); process.exit(1); }
const R={walk:'歩いて行って触れる',far:'その場から触れる',ui:'画面の絵'}; const G=[['時間と塔',['ground','sky','hourglass','tower','gear','bell','drift']],['段階1 みずとパン',['valve','canal','fountain','wheel','sheaf','mill','sack','oven','loaf','table']],['段階2 はな',['bud','greenhouse','house','timetree']],['段階3 あかり',['bellows','furnace','glasslamp','shelf','lamp']],['姫・トキ・住人',['hime','toki','kuma','usagi','risu','neko','kokuma','kousagi','kitsune','kohituji','camel']],['町の草木と小物',null],['画面の絵',MEANING.filter(m=>m.r==='ui').map(m=>m.k)]]; const used=new Set(G.flatMap(g=>g[1]||[])); G[5][1]=MEANING.map(m=>m.k).filter(k=>!used.has(k)); const by=Object.fromEntries(MEANING.map(m=>[m.k,m]));
let o=`# 意味マップ — 触れるもの全件

この表は \`src/meaning.js\`（唯一の登録表）から \`node tools/meaning_doc.mjs\` で作った。手では直さない。

- 登録は **${MEANING.length}種**、町に実際に置かれているのは **${c.total}個**。
- 登録表にない種類は、置こうとした時点で起動が止まる（\`game.js\` の \`add\`）。
- \`node tools/check_meaning.mjs\` が次の3つを毎回確かめる。最後の結果は**不一致 ${c.bad.length}**。
  1. 登録表の全種類に返事の関数（\`acts.js\` の \`on_<種類>\`）があり、余分な関数もない。
  2. 登録表の全種類が町に1つ以上あり、登録のない物は置かれていない。
  3. 全種類に「始まってすぐ」と「遊び終えた後」の2つの局面で実際に触れ、返事の記録に加えて、音か粒が出る。
- 表の「普段」は、まだ順番でないときや普段の返事。「効くとき」は、連鎖が進む、または町の状態で返事が変わるとき。
- どれに触れても、叱る音や失敗の表示は出ない（世界の法則 L5・L6）。

`;
for(const[t,ks]of G){ o+=`## ${t}\n\n| 触れるもの | 個数 | 場所 | 意味 | 普段の返事 | 効くときの返事 | 残るもの | 届き方 |\n| --- | ---: | --- | --- | --- | --- | --- | --- |\n`; for(const k of ks){ const m=by[k]; o+=`| **${m.n}**<br>\`${k}\` | ${c.placed[k]||0} | ${m.p} | ${m.m} | ${m.b||'まだ現れていないので触れられない'} | ${m.a==='同じ'?'普段と同じ':m.a} | ${m.z} | ${R[m.r]} |\n`; } o+='\n'; }
fs.writeFileSync(new URL('../MEANING_MAP.md',import.meta.url),o); console.log('MEANING_MAP.md',o.length);
