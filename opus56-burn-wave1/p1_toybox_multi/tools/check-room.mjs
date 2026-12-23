#!/usr/bin/env node
// 部品1つの検査: timeout 580 node tools/check-room.mjs rooms/room-NN-slug.js
// 結果は標準出力、画像は .check/NN/*.png
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { suite, fillRate } from './suite.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2]; if (!file) { console.error('使い方: node tools/check-room.mjs rooms/room-NN-slug.js'); process.exit(2); }
const l = lintRoom(path.resolve(file)); if (l.errs.length) { console.log('NG 静的検査\n' + l.errs.join('\n')); process.exit(1); }
const dir = path.join(root, '.check', l.id); fs.mkdirSync(dir, { recursive: true });
const html = path.join(dir, 'solo.html'); fs.writeFileSync(html, assemble([l]));
const b = await open(); const page = await b.newPage({ viewport: { width: 1366, height: 1024 } }); page.setDefaultTimeout(600000);
page.on('pageerror', e => console.log('pageerror ' + e.message)); await page.goto(pathToFileURL(html).href + '#manual');
const r = await suite(page, l.id), f = await fillRate(page, l.id);
r.tests.push({ name: '塗りの重さ 平均 ≤ 9枚・最大 ≤ 14枚', pass: f.avg <= 9 && f.max <= 14, detail: `平均${f.avg.toFixed(1)} 最大${f.max.toFixed(1)} 画素の読み${(f.get / 1000).toFixed(0)}k 書き${(f.put / 1000).toFixed(0)}k/コマ` });
r.tests.push({ name: '画素の読み書き 各 ≤ 120k/コマ', pass: f.get <= 120000 && f.put <= 120000, detail: '' }); r.pass = r.tests.every(t => t.pass);
for (const [k, v] of Object.entries(r.shots)) fs.writeFileSync(path.join(dir, k + '.png'), Buffer.from(v.split(',')[1], 'base64'));
for (const t of r.tests) console.log(`${t.pass ? 'OK' : 'NG'} ${t.name}${t.detail ? '  [' + t.detail + ']' : ''}`);
fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify({ pass: r.pass, tests: r.tests, info: r.info }, null, 1));
console.log(`${r.pass ? '合格' : '不合格'}  room-${l.id}-${l.slug}  画像: ${dir}/{idle,touch,after1,play,payoff,later,fuzz,thumb}.png`);
await b.close(); process.exit(r.pass ? 0 : 1);
