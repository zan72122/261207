#!/usr/bin/env node
// ゆっくりな子の模擬: お手本の slow 倍の時間で触り、毎回 gap 秒休む。ごほうびまでの操作数と秒数を数える。
//   node tools/slowkid.mjs [id,id]
import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'); const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 1024 } }); await p.goto(pathToFileURL(path.join(root, 'dist/toybox16.html')).href + '#manual');
const ids = (await p.evaluate(() => TOYBOX.test.ids())).filter(i => !process.argv[2] || process.argv[2].split(',').includes(i));
for (const id of ids) {
  const row = []; for (const [slow, gap] of [[1, .7], [2, 1.5], [2.5, 3]]) row.push(await p.evaluate(([id, slow, gap]) => { const T = TOYBOX.test, h = T.make(id, 501); T.step(h, 120); let n = 0, s = 120; while (n < 40 && !T.sparks(h)) { const g = T.hint(h); if (g) { g.ms *= slow; s += T.gesture(h, g); n++; } else s += 0; const k = Math.round(gap * 60); T.step(h, k); s += k; if (s > 60 * 240) break; } const r = `${T.sparks(h) ? '' : '×'}${n}回/${Math.round(s / 60)}秒`; T.kill(h); return r; }, [id, slow, gap]));
  console.log(id, 'ふつう', row[0], ' ゆっくり', row[1], ' とてもゆっくり', row[2]);
}
await b.close();
