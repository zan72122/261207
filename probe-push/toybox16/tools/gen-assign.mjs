#!/usr/bin/env node
// rooms.json（割り振りの原本）から、一覧 ASSIGNMENT.md と、担当者に渡す assign/NN.md を作る。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { rooms } = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8'));
for (const k of ['id', 'slug', 'accent', 'name', 'phenomenon', 'gesture']) if (new Set(rooms.map(r => r[k])).size !== 16) throw new Error('重複: ' + k);
fs.mkdirSync(path.join(root, 'assign'), { recursive: true });
fs.writeFileSync(path.join(root, 'ASSIGNMENT.md'), `# 16部屋の割り振り\n\n原本は \`rooms.json\`。subagent を起動する前に記録した。現象と操作は、どの2部屋も重ならない。\n\n| 番号 | 部屋 | 現象 | 操作 | 部品ファイル |\n|---|---|---|---|---|\n${rooms.map(r => `| ${r.id} | ${r.name} | ${r.phenomenon} | ${r.gesture} | \`rooms/room-${r.id}-${r.slug}.js\` |`).join('\n')}\n`);
for (const r of rooms) fs.writeFileSync(path.join(root, 'assign', r.id + '.md'), `# 担当: ${r.name}\n\n- ファイル: \`rooms/room-${r.id}-${r.slug}.js\`\n- id: \`'${r.id}'\` / slug: \`'${r.slug}'\` / accent: \`'${r.accent}'\`\n- 現象: ${r.phenomenon}\n- 操作: **${r.gesture}**（これを主役にする。ほかの操作を必要にしない）\n\n## 情景と色\n${r.scene}\n\n## 遊び\n${r.play}\n\n## ごほうび（ここで api.spark）\n${r.payoff}\n\n## 小窓 thumb\n${r.thumb}\n\nここに書いたのは骨組み。細部の工夫、発見、手ざわりは担当者が足して、よりよくしてよい。\n`);
console.log('ASSIGNMENT.md と assign/01〜16.md を書いた');
