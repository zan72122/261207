#!/usr/bin/env node
// 舞台の外側の塗り残し検査。放置・遊び中・ごほうび中を外側まで描き、桃色（塗り残し）の割合を数える。画像は .check/wide/NN-*.jpg
//   timeout 200 node tools/wide.mjs [NN,NN]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), dir = path.join(root, '.check/wide'); fs.mkdirSync(dir, { recursive: true });
const plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id)), b = await open(300); let ng = 0;
for (const r of plan) {
  const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`), l = lintRoom(f); if (l.errs.length) { console.log(r.id, l.errs[0]); ng++; continue; }
  const h = path.join(dir, `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage(); await p.goto(pathToFileURL(h).href + '#manual');
  const m = await p.evaluate(id => { const T = TOYBOX.test, h = T.make(id, 88), out = []; T.step(h, 90); out.push(['idle', T.wide(h)]); let worst = 0; for (let k = 0; k < 30 && T.sparks(h) < 2; k++) { const s0 = T.sparks(h), g = T.hint(h); if (g) T.gesture(h, g); T.step(h, 45); if (T.sparks(h) > s0) for (let i = 0; i < 5; i++) { const w = T.wide(h); if (w.miss >= worst) { worst = w.miss; } if (i === 2) out.push(['payoff' + T.sparks(h), w]); T.step(h, 35); } else if (k % 5 === 4) out.push(['play' + k, T.wide(h)]); } return { out, worst }; }, r.id); await p.close();
  for (const [n, w] of m.out) fs.writeFileSync(path.join(dir, `${r.id}-${n}.jpg`), Buffer.from(w.url.split(',')[1], 'base64')); const mx = Math.max(m.worst, ...m.out.map(o => o[1].miss)); if (mx > .0002) ng++; console.log(`${mx > .0002 ? 'NG' : 'OK'} ${r.id} 塗り残し 最大${(mx * 100).toFixed(2)}% [${m.out.map(o => o[0] + ':' + (o[1].miss * 100).toFixed(2)).join(' ')}]`);
}
await b.close(); process.exit(ng ? 1 : 0);
