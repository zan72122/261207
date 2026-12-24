// 使い方: node build.mjs <作品の dist/index.html>  → ./index.html を生成
// 作品の HTML に読み込み表示・ボタン・操作層を差し込むだけ（作品のコードと素材は変えない）
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(here, f), 'utf8');
let h = fs.readFileSync(process.argv[2], 'utf8');
const put = (mark, text, last) => { const i = last ? h.lastIndexOf(mark) : h.indexOf(mark); if (i < 0) throw new Error('not found: ' + mark); h = h.slice(0, i) + text + h.slice(i); };
const notice = `<!-- three.js (MIT License) Copyright © 2010-2026 three.js authors
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
Body base mesh: MakeHuman (CC0) -->\n`;
put('<canvas id="c">', notice);
put('<script type="text/plain"', rd('ui.html'));
put('</body>', `<script>\n${rd('viewer.js')}</script>\n`, true);
fs.writeFileSync(path.join(here, 'index.html'), h); console.log('index.html', Buffer.byteLength(h), 'bytes');
