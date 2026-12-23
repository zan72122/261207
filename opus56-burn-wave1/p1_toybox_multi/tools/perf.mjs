#!/usr/bin/env node
// 引っかかり探し: 遊んでいる最中の「計算」と「CPUだけで1コマ塗り終える」時間、およびキャンバスを新しく作る瞬間を部屋ごとに測る
//   timeout 200 node tools/perf.mjs [NN,NN]   （塗りはGPUなしの値なので実機より大幅に遅い。部屋どうしの比較と、突出したコマ探しに使う。混雑中は値がふくらむ）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
fs.mkdirSync(path.join(root, '.check/perf'), { recursive: true }); const b = await open(190), out = {};
for (const r of plan) {
  const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`); if (!fs.existsSync(f)) continue; const l = lintRoom(f); if (l.errs.length) { console.log(r.id, l.errs[0]); continue; }
  const h = path.join(root, '.check/perf', `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage({ viewport: { width: 1366, height: 1024 } }); await p.goto(pathToFileURL(h).href + '#manual');
  const m = await p.evaluate(id => {
    const T = TOYBOX.test, t00 = performance.now(), h = T.make(id, 77), make = performance.now() - t00, u = [], d = [], q = document.createElement('canvas').getContext('2d'); q.canvas.width = 1366; q.canvas.height = 1024; let n = 0, ops = 0, worst = { ms: 0 }, bakes = 0, lc = T.layerCount(h);
    const one = () => { const t = performance.now(); T.step(h, 1); const a = performance.now() - t; const c = T.layerCount(h); if (c > lc) { bakes++; lc = c; } u.push(a); let e = 0; if (n % 4 === 0) { const t1 = performance.now(); T.drawOn(h, q); q.getImageData(0, 0, 1, 1); e = performance.now() - t1; d.push(e); } if (n % 60 === 0) { ops = Math.max(ops, T.ops(h).ops); } if (n > 5 && a + e > worst.ms) worst = { ms: a + e, step: a, sec: n / 60, sparks: T.sparks(h) }; n++; };
    for (let k = 0; k < 26; k++) { const g = T.hint(h); if (g) T.gestureWith(h, g, one); for (let i = 0; i < 40; i++) one(); } T.kill(h);
    const st = a => { a.sort((x, y) => x - y); return [a.reduce((s, v) => s + v, 0) / a.length, a[Math.floor(a.length * .99)], a[a.length - 1]]; }; return { make, u: st(u), d: st(d), ops, worst, bakes };
  }, r.id); await p.close(); out[r.id] = m;
  console.log(`${r.id} 入室${m.make.toFixed(0)}ms 計算 平均${m.u[0].toFixed(2)}/99%${m.u[1].toFixed(1)}/最大${m.u[2].toFixed(0)}  CPU塗り 平均${m.d[0].toFixed(2)}/99%${m.d[1].toFixed(1)}/最大${m.d[2].toFixed(0)}ms  命令${m.ops}  途中の焼き込み${m.bakes}回  最悪 ${m.worst.ms.toFixed(0)}ms @${m.worst.sec.toFixed(1)}秒`);
}
await b.close();
