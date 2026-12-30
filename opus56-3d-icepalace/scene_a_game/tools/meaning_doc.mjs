// 意味マップの文書を、ゲームが使う一覧（src/meaning.js）から作る: node tools/meaning_doc.mjs
import fs from 'fs'; import { MEANING as M } from '../src/meaning.js'; const H = { tap: 'さわる', near: '近づく・歩く', auto: 'ひとりでに' }, n = k => M.filter(m => m.how == k).length;
fs.writeFileSync(new URL('../MEANING_MAP.md', import.meta.url), `# 意味マップ — 画面の中の物の、意味と反応

全部で **${M.length}件**（さわる ${n('tap')}・近づく ${n('near')}・ひとりでに ${n('auto')}）。この表は、ゲームが実際に使っている一覧 \`src/meaning.js\` から \`node tools/meaning_doc.mjs\` で作っている。
\`node tools/test.mjs meaning\` が、表の行数・一覧の件数・実装された反応（\`src/play.js\` の \`act\`）の件数と名前がすべて同じこと、そして1件ずつ「反応の前後で世界の数が変わったこと」を確かめる。

| # | id | 物 | きっかけ | 意味 | 反応 | 変わるもの（次につながる） |
|---|---|---|---|---|---|---|
${M.map((m, i) => `| ${i + 1} | \`${m.id}\` | ${m.name} | ${H[m.how]} | ${m.mean} | ${m.react} | ${m.change} |`).join('\n')}

## つながり（連鎖と蓄積）
- ひかり（日なた・こんもり・柱・アーケード・窓・つぼみ・睡蓮・蝶）→ 台の氷の芽に灯る → 全部灯ると彫刻がとける → 小川と花畑 → つぼみと蝶が生まれる → 蝶がひかりを運ぶ → つぎの彫刻がもっと早くとける
- つぼみがひとつ開くと、近くのつぼみへ伝わって続けて開く（段階が進むほど長く続く。最大4つ）
- 花・つぼみ・桜の花びら → ドレスの花かざりが一輪ずつ増える → つぎの冬から始めても残る
`); console.log(M.length, '件');
