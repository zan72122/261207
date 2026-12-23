#!/usr/bin/env node
// 長く遊んだ状態の検査: お手本＋でたらめを混ぜて約5分ぶん遊び、描画命令・キャンバス・ごほうびの間隔を追う
//   timeout 200 node tools/longplay.mjs NN[,NN] [操作数=110]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), N = +(process.argv[3] || 110), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
fs.mkdirSync(path.join(root, '.check/long'), { recursive: true }); const b = await open(400); let ng = 0;
for (const r of plan) {
  const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`); if (!fs.existsSync(f)) continue; const l = lintRoom(f); if (l.errs.length) { console.log(r.id, l.errs[0]); ng++; continue; }
  const h = path.join(root, '.check/long', `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage({ viewport: { width: 700, height: 500 } }); p.setDefaultTimeout(390000); await p.goto(pathToFileURL(h).href + '#manual');
  const m = await p.evaluate(async ({ id, N }) => {
    const T = TOYBOX.test, h = T.make(id, 314); let s = 99; const r = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff; let max = 0, at = 0, n = 0, wait = 0, longWait = 0; const curve = []; const ops = k => { const o = T.ops(h).ops; if (o > max) { max = o; at = T.steps(h) / 60; } return o; };
    T.step(h, 60); while (n < N && !T.dead(h)) { const g = T.hint(h); if (g && r() < .85) { T.gesture(h, g); wait = 0; } else if (r() < .5) T.gesture(h, { path: [[r() * 1366, 150 + r() * 870]], ms: 90 }); else T.gesture(h, { path: [[r() * 1366, 150 + r() * 870], [r() * 1366, 150 + r() * 870]], ms: 500 }); const sp0 = T.sparks(h); T.step(h, 20); ops(); T.step(h, 25); if (T.sparks(h) > sp0) for (let i = 0; i < 6; i++) { T.step(h, 30); ops(); } if (n % 10 === 9) { curve.push(ops()); await new Promise(q => setTimeout(q, 0)); } n++; }
    const at2 = T.sparkAt(h).map(v => v / 60), gaps = at2.map((v, i) => i ? v - at2[i - 1] : v); const shot = T.shot(h, 800, 600);
    return { max, at, curve, sec: T.steps(h) / 60, sparks: T.sparks(h), gapMax: Math.max(...gaps), gapMin: Math.min(...gaps), mp: T.layerPixels(h) / 1e6, layers: T.layerCount(h), dead: T.dead(h), err: TOYBOX.errors.slice(0, 2), shot };
  }, { id: r.id, N });
  await p.close(); fs.writeFileSync(path.join(root, '.check/long', `${r.id}.png`), Buffer.from(m.shot.split(',')[1], 'base64')); const ok = !m.dead && !m.err.length && m.max <= 6000 && m.mp <= 16 && m.sparks >= 3; if (!ok) ng++;
  console.log(`${ok ? 'OK' : 'NG'} ${r.id} ${m.sec.toFixed(0)}秒ぶん 命令 最大${m.max}(@${m.at.toFixed(0)}秒) 推移[${m.curve.join(' ')}] ごほうび${m.sparks}回 間隔${m.gapMin.toFixed(0)}〜${m.gapMax.toFixed(0)}秒 ${m.mp.toFixed(1)}MP/${m.layers}枚 ${m.dead ? '停止' : ''} ${m.err.join(' | ')}`);
}
await b.close(); process.exit(ng ? 1 : 0);
