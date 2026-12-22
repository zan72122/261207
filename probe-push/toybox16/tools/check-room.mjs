#!/usr/bin/env node
// 部品1つの検査: node tools/check-room.mjs rooms/room-NN-slug.js
// 結果は標準出力、画像は .check/NN/*.png
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs';
import { assemble } from './build.mjs';
import { suite } from './suite.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2]; if (!file) { console.error('使い方: node tools/check-room.mjs rooms/room-NN-slug.js'); process.exit(2); }
const l = lintRoom(path.resolve(file));
if (l.errs.length) { console.log('NG 静的検査\n' + l.errs.join('\n')); process.exit(1); }
const dir = path.join(root, '.check', l.id); fs.mkdirSync(dir, { recursive: true });
const html = path.join(dir, 'solo.html'); fs.writeFileSync(html, assemble([l]));
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1366, height: 1024 } });
page.on('pageerror', e => console.log('pageerror ' + e.message));
await page.goto(pathToFileURL(html).href + '#manual');
page.setDefaultTimeout(600000);
const r = await suite(page, l.id);
for (const [k, v] of Object.entries(r.shots)) fs.writeFileSync(path.join(dir, k + '.png'), Buffer.from(v.split(',')[1], 'base64'));
for (const t of r.tests) console.log(`${t.pass ? 'OK' : 'NG'} ${t.name}${t.detail ? '  [' + t.detail + ']' : ''}`);
console.log(`${r.pass ? '合格' : '不合格'}  room-${l.id}-${l.slug}  画像: ${dir}/{idle,touch,after1,play,payoff,later,fuzz,thumb}.png`);
await b.close(); process.exit(r.pass ? 0 : 1);
