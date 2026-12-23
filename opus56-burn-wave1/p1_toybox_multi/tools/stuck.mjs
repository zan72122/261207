#!/usr/bin/env node
// めちゃくちゃに触ったあとでも、また遊べるか: 連打・引っぱり・お手本の場所の二度つつき・途中で指が消える を混ぜて攻め、
// そのあと 20秒以内にお手本が出て、お手本どおり30操作以内にごほうびへ届くか（統合版・早送り）
//   timeout 590 node tools/stuck.mjs [NN,NN] [種の数=16] [攻める回数=5]
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ids = process.argv[2] && process.argv[2] !== '-' ? process.argv[2].split(',') : Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')), SEEDS = +(process.argv[3] || 16), ROUNDS = +(process.argv[4] || 5), b = await open(580); let ng = 0;
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: 500, height: 400 } }); p.setDefaultTimeout(570000); await p.goto(pathToFileURL(path.join(root, 'dist/toybox_multi.html')).href + '#manual'); const bad = []; let maxHint = 0, maxOps = 0, maxSec = 0, checks = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const m = await p.evaluate(async ({ id, seed, ROUNDS }) => {
      const T = TOYBOX.test, h = T.make(id, seed); let q = seed * 7919 + 5; const r = () => (q = (Math.imul(q, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff, R = { hint: 0, ops: 0, sec: 0, n: 0, bad: [] }; T.step(h, 60);
      for (let k = 0; k < ROUNDS && !T.dead(h); k++) {
        const L = [];
        for (let i = 0; i < 14; i++) {
          const x = 60 + r() * 1240, y = 150 + r() * 850, g = T.hint(h), z = r();
          if (z < .3) { const o = g && r() < .7 ? g.path[0] : [x, y], gap = Math.floor(r() * 9), c = 2 + Math.floor(r() * 4); for (let j = 0; j < c; j++) { T.gesture(h, { path: [[o[0] + r() * 24 - 12, o[1] + r() * 24 - 12]], ms: 30 + r() * 60 }); T.step(h, gap); } L.push(`連打${c}`); }
          else if (z < .5 && g && g.path.length > 1) { const u = .2 + r() * .7, a = g.path[0], e = g.path[Math.max(1, Math.floor(u * (g.path.length - 1)))]; T.feed(h, 'down', a[0], a[1]); for (let j = 1; j <= 8; j++) { T.feed(h, 'move', a[0] + (e[0] - a[0]) * u * j / 8, a[1] + (e[1] - a[1]) * u * j / 8); T.step(h, 1); } T.feed(h, 'up', e[0], e[1], r() < .6); L.push('途中で離す'); }
          else { T.gesture(h, { path: [[x, y], [r() * 1366, 150 + r() * 860], [r() * 1366, 150 + r() * 860]], ms: 150 + r() * 900 }); L.push('引っぱり'); }
          T.step(h, Math.floor(r() * 12));
        }
        let w = 0; while (!T.hint(h) && w < 20) { T.step(h, 15); w += .25; } R.hint = Math.max(R.hint, w); if (w >= 20) { R.bad.push(`種${seed}-${k}: 20秒お手本なし（${L.slice(-4).join('・')}）`); break; }
        if (k % 2 === 1 || k === ROUNDS - 1) { const s0 = T.sparks(h), t0 = T.steps(h); let n = 0, e = 0; while (T.sparks(h) === s0 && n < 30 && e < 60 && !T.dead(h)) { const g = T.hint(h); if (g) { T.gesture(h, g); n++; } T.step(h, 40); e += .67; } R.n++; R.ops = Math.max(R.ops, n); R.sec = Math.max(R.sec, (T.steps(h) - t0) / 60); if (T.sparks(h) === s0) R.bad.push(`種${seed}-${k}: ${n}操作でもごほうびなし`); }
        await new Promise(z => setTimeout(z, 0));
      }
      if (T.dead(h)) R.bad.push(`種${seed}: 停止 ${TOYBOX.errors.slice(-1)}`); T.kill(h); return R;
    }, { id, seed, ROUNDS });
    bad.push(...m.bad); maxHint = Math.max(maxHint, m.hint); maxOps = Math.max(maxOps, m.ops); maxSec = Math.max(maxSec, m.sec); checks += m.n;
  }
  if (bad.length) ng++; console.log(`${bad.length ? 'NG' : 'OK'} ${id} 攻めたあと、お手本まで最長${maxHint}秒・ごほうびまで最長${maxOps}操作 ${maxSec.toFixed(0)}秒（${checks}回） ${bad.slice(0, 3).join(' / ')}`); await p.close();
}
await b.close(); process.exit(ng ? 1 : 0);
