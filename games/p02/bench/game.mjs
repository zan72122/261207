// 実ゲームの中での計測。本物の世界・歩行・物語・360 羽の状態で、1 コマぶんの計算時間を測る。
// node bench/game.mjs OUT.json [羽数,羽数…]   描画（GPU）はこの環境では測れないので含めない
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { writeFileSync } from 'node:fs';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), port = +(process.env.PORT ?? 8127), out = process.argv[2], Ns = (process.argv[3] ?? '100,200,361,800').split(',').map(Number); const srv = spawn('node', [join(root, 'tools/serve.mjs'), join(root, 'dist'), port]); await new Promise((r) => srv.stdout.once('data', r)); process.on('exit', () => srv.kill());
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const rows = [];
for (const n of Ns) { const p = await b.newPage({ viewport: { width: 480, height: 336 } }); await p.goto(`http://localhost:${port}/?still&new&dpr=1&cap=${n}`); await p.waitForFunction('window.__p02?.ready', null, { timeout: 90000 });
  rows.push(...await p.evaluate((n) => {
    const P = __p02, G = P.G, B = G.birds, f = B.f; G.noSave = true; G.tap(1, 1); P.run(3.2); G.restore({ k: G.story.B.map((b) => b.id), s: 4, f: true }); f.n = Math.min(f.n, n); for (let i = f.n; i < n; i++) B.add(i % 4, Math.sin(i) * 20, 8 + i % 5, Math.cos(i) * 20); for (let i = 0; i < f.n; i++) { B._free(i, 1e6); B.inn[i] = 0; const a = i * 2.4; f.px[i] = Math.sin(a) * 20; f.pz[i] = Math.cos(a) * 20; f.py[i] = 6 + i % 7; }
    G.cam.play = () => {}; const c = { x: 0, y: 0, z: 18.7 }; G.princess.pos.set(-2.2, 0, 17.6); const DT = 1 / 60, out = [], med = (a) => { const s = [...a].sort((x, y) => x - y), k = Math.floor(s.length * .1), t = s.slice(k, s.length - k); return t.reduce((x, y) => x + y, 0) / t.length; }, p95 = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length * .95)]; };
    const flock = { v: 0 }; const st = f.step.bind(f); f.step = (dt) => { const a = performance.now(); st(dt); flock.v = performance.now() - a; };
    const run = (sec) => { const T = [], F = []; for (let i = 0; i < sec * 60; i++) { B.excite = Math.max(B.excite, .1); const a = performance.now(); G.step(DT); T.push(performance.now() - a); F.push(flock.v); } return { T, F }; };
    const peak = (a) => { let m = 0; for (let i = 0; i + 30 <= a.length; i++) { let s = 0; for (let k = 0; k < 30; k++) s += a[i + k]; m = Math.max(m, s / 30); } return m; };
    run(4);
    let warm = true; for (const d of ['design', 'design', 'slots32', 'point']) {
      f.landing = true; B.rise(true); for (let i = 0; i < f.n; i++) B._free(i, 1e6); B.excite = 0; const s = run(3.5); const free = { T: s.T.slice(-90), F: s.F.slice(-90) };
      const k = B.feed(c, 60, 4000); if (d !== 'design') { f.landing = false; const m = d === 'point' ? 1 : 32; for (let i = 0; i < f.n; i++) if (B.mode[i] === 4) { const j = i % m, r = .34 * .93 / Math.sqrt(Math.PI) * Math.sqrt(j + .5) * (m > 1), a = j * 2.39996; f.tx[i] = c.x + Math.cos(a) * r; f.ty[i] = .1; f.tz[i] = c.z + Math.sin(a) * r; } }
      const g = run(warm ? 2 : 7), h = run(warm ? .1 : 2); if (warm) { warm = false; continue; } /* 1 回目は暖機 */ out.push({ n: f.n, called: k, design: d, freeFlock: med(free.F), freeStep: med(free.T), peakFlock: peak(g.F), peakStep: peak(g.T), p95Step: p95(g.T), holdFlock: med(h.F), holdStep: med(h.T), pairs: f.pairs, landed: B.landed() }); }
    return out; }, n)); await p.close(); for (const r of rows.slice(-3)) console.log(JSON.stringify(r)); }
await b.close(); srv.kill(); if (out) writeFileSync(out, JSON.stringify(rows, null, 1)); process.exit(0);
