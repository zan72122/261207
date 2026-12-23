#!/usr/bin/env node
// お手本だけに素直に従い続ける子の検査: 種を変えて、同じお手本が不発のままくり返される「行き止まり」と、ごほうびの間隔を測る
// 操作のあとの休み（0.1〜2.6秒）と、ごほうびをながめる時間（0〜10秒）も、種と操作ごとに変える。同じお手本が不発のまま15秒・7回をこえたら NG
//   timeout 290 node tools/follow.mjs NN[,NN] [種の数=4] [ごほうびの回数=9] [お手本からのずれpx=0]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), SEEDS = +(process.argv[3] || 4), GOAL = +(process.argv[4] || 9), OFF = +(process.argv[5] || 0), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
fs.mkdirSync(path.join(root, '.check/follow'), { recursive: true }); const b = await open(280); let ng = 0;
for (const r of plan) {
  const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`), l = lintRoom(f); if (l.errs.length) { console.log(r.id, l.errs[0]); ng++; continue; }
  const h = path.join(root, '.check/follow', `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage({ viewport: { width: 700, height: 500 } }); p.setDefaultTimeout(270000); await p.goto(pathToFileURL(h).href + '#manual'); const rows = [];
  for (let k = 1; k <= SEEDS; k++) await p.evaluate(async ({ id, k, GOAL, OFF }) => {
    const T = TOYBOX.test, h = T.make(id, k * 17 + 3);  let s = k * 97; const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff; const wait = () => k === 1 ? 45 : k === 2 ? 42 : Math.round((k % 3 ? rnd() * rnd() * 150 : rnd() * 40) + 6), watch = () => k === 1 ? 0 : k === 2 ? 480 : Math.round(rnd() * 600); let seen = 0, n = 0, t0 = 0, stuck = 0, same = 0, worst = 0, at = 0, key = '', none = 0, noneMax = 0, last = 0; T.step(h, 60);
    while (T.sparks(h) < GOAL && n < GOAL * 40 && !T.dead(h)) {
      if (T.sparks(h) > seen) { seen = T.sparks(h); T.step(h, watch()); } const g = T.hint(h); if (!g) { T.step(h, 30); none += .5; noneMax = Math.max(noneMax, none); if (none > 40) break; continue; } none = 0;
      const pts = g.path || (g.tap ? [g.tap] : g.pts || []), kk = JSON.stringify(pts.map(q => q.map(v => Math.round(v / 12)))); const sp = T.sparks(h);
      const dx = (rnd() - .5) * 2 * OFF, dy = (rnd() - .5) * 2 * OFF, gg = OFF && g.path ? { ...g, path: g.path.map(q => [q[0] + dx, q[1] + dy, ...q.slice(2)]) } : g;
      T.gesture(h, gg); T.step(h, wait()); n++; if (kk === key && T.sparks(h) === sp) { same++; const d = T.steps(h) / 60 - t0; if (d > stuck) stuck = d; if (same > worst) { worst = same; at = T.steps(h) / 60; last = kk; } } else { same = 0; t0 = T.steps(h) / 60; } key = kk; if (n % 10 === 9) await new Promise(q => setTimeout(q, 0));
    }
    const a = T.sparkAt(h).map(v => v / 60), gaps = a.map((v, i) => i ? v - a[i - 1] : v), out = { sp: T.sparks(h), n, worst, stuck, at, noneMax, gap: Math.max(0, ...gaps), tail: T.steps(h) / 60 - (a.at(-1) || 0), dead: T.dead(h), sec: T.steps(h) / 60 }; T.drop && T.drop(h); return out;
  }, { id: r.id, k, GOAL, OFF }).then(q => rows.push(q), e => rows.push({ sp: 0, err: String(e).slice(0, 90) }));
  await p.close(); const bad = rows.filter(q => q.err || q.dead || q.sp < GOAL || q.stuck > 15 && q.worst > 6), ok = !bad.length; if (!ok) ng++;
  const m = k => Math.max(...rows.map(q => q[k] || 0)); console.log(`${ok ? 'OK' : 'NG'} ${r.id} ごほうび[${rows.map(q => q.sp).join(' ')}]/${GOAL} 間隔最長${m('gap').toFixed(0)}秒 最後のごほうびから${m('tail').toFixed(0)}秒 同じお手本の連続 最大${m('worst')}回・${m('stuck').toFixed(0)}秒 お手本なし最長${m('noneMax')}秒${ok ? '' : '  ' + JSON.stringify(bad[0])}`);
}
await b.close(); process.exit(ng ? 1 : 0);
