#!/usr/bin/env node
// いじわるな指: 全室に同じ意地悪をかけ、そのあとお手本どおりに触ってごほうびまで何操作・何秒かを測る
// node mean.mjs NN[,NN] [attack,attack]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url'; const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // 監査役A3 が作った台本を取り込んだもの
const { open } = await import(root + '/tools/browser.mjs');
const ids = process.argv[2].split(','), only = process.argv[3] ? process.argv[3].split(',') : null, out = path.join(root, '.check/mean'); fs.mkdirSync(out, { recursive: true });
const b = await open(1100);
for (const id of ids) {
  const page = await b.newPage({ viewport: { width: 700, height: 500 } }); page.setDefaultTimeout(1000000);
  await page.goto(pathToFileURL(root + '/dist/toybox_multi.html').href + '#manual');
  const names = ['base', 'mashHint', 'mashCenter', 'half', 'cancel', 'reverse', 'fast', 'slow', 'hold', 'scribble', 'edges', 'corner', 'dropCorner', 'gridTap', 'show', 'fuzz'];
  const res = {}; const shots = [];
  for (const n of names) {
    if (only && !only.includes(n)) continue;
    const t0 = Date.now();
    const m = await page.evaluate(async ({ id, n }) => {
      const T = TOYBOX.test, h = T.make(id, 5), R = {}; const e0 = TOYBOX.errors.length;
      let s = 77; const r = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
      const st = k => T.step(h, k), G = (p, ms) => T.gesture(h, { path: p, ms });
      const hp = () => { const q = T.hint(h); return q; };
      const next = () => { for (let i = 0; i < 12; i++) { const q = hp(); if (q) return q; st(60); } return null; };
      st(120); const begin = T.steps(h);
      const attacks = {
        base() {},
        mashHint() { for (let i = 0; i < 70; i++) { const q = hp(); const p = q ? q.path[0] : [683, 520]; G([p], 30); st(2); } },
        mashCenter() { for (let i = 0; i < 80; i++) { G([[683 + (r() - .5) * 30, 560 + (r() - .5) * 30]], 30); st(2); } },
        half() { for (let i = 0; i < 12; i++) { const q = next(); if (!q) break; const p = q.path; const u = .25 + r() * .35; const P = p.length < 2 ? p : p.length === 2 ? [p[0], [p[0][0] + (p[1][0] - p[0][0]) * u, p[0][1] + (p[1][1] - p[0][1]) * u]] : p.slice(0, Math.max(2, Math.ceil(p.length * u))); G(P, q.ms * u); st(25); } },
        cancel() { for (let i = 0; i < 10; i++) { const q = next(); if (!q) break; const p = q.path, k = Math.max(4, Math.round(q.ms / 1000 * 60 * .6)); T.feed(h, 'down', p[0][0], p[0][1]); st(1); const e = p[p.length - 1], mm = p.length > 2 ? p[Math.floor(p.length / 2)] : p.length === 2 ? [(p[0][0] + e[0]) / 2, (p[0][1] + e[1]) / 2] : p[0]; for (let j = 1; j <= k; j++) { const x = p[0][0] + (mm[0] - p[0][0]) * j / k, y = p[0][1] + (mm[1] - p[0][1]) * j / k; T.velocity(h, x, y); T.feed(h, 'move', x, y); st(1); } T.feed(h, 'up', mm[0], mm[1], true); st(20); } },
        reverse() { for (let i = 0; i < 12; i++) { const q = next(); if (!q) break; G([...q.path].reverse(), q.ms); st(30); } },
        fast() { for (let i = 0; i < 16; i++) { const q = next(); if (!q) break; G(q.path, q.path.length > 1 ? 50 : 20); st(12); } },
        slow() { for (let i = 0; i < 4; i++) { const q = next(); if (!q) break; G(q.path, 9000); st(30); } },
        hold() { const q = next(); const p = q ? q.path[0] : [683, 520]; T.feed(h, 'down', p[0], p[1]); st(60 * 25); R.holdShot = T.shot(h, 480, 360); T.feed(h, 'up', p[0], p[1], false); st(20); },
        scribble() { let q = next(); let x = q ? q.path[0][0] : 683, y = q ? q.path[0][1] : 520; T.feed(h, 'down', x, y); st(1); for (let k = 0; k < 45; k++) { const nx = 40 + r() * 1290, ny = 180 + r() * 800, m = 8 + Math.floor(r() * 14); for (let j = 1; j <= m; j++) { const X = x + (nx - x) * j / m, Y = y + (ny - y) * j / m; T.velocity(h, X, Y); T.feed(h, 'move', X, Y); st(1); } x = nx; y = ny; } T.feed(h, 'up', x, y, false); st(30); },
        edges() { const E = [[5, 300, 5, 1015], [1361, 1015, 1361, 20], [1360, 10, 200, 6], [8, 1018, 1360, 1018], [1364, 512, 700, 512], [2, 700, 700, 700], [683, 1022, 683, 500], [683, 4, 683, 600]]; for (const e of E) { G([[e[0], e[1]], [e[2], e[3]]], 500); st(20); } const q = next(); if (q) for (const o of [[-200, 500], [1560, 500], [683, 1180], [683, -120]]) { const g = next(); if (!g) break; G([g.path[0], o], 450); st(30); } },
        corner() { for (let i = 0; i < 20; i++) { G([[142 + r() * 30, 60 + r() * 100]], 60); st(6); } for (let i = 0; i < 6; i++) { const q = next(); if (!q) break; G([q.path[0], [90, 90]], 500); st(20); G([[165, 165], [60, 60]], 300); st(10); } },
        dropCorner() { const C = [[30, 1000], [1340, 1000], [1340, 30], [30, 220], [683, 1010], [683, 160]]; for (let i = 0; i < 12; i++) { const q = next(); if (!q) break; G([q.path[0], C[i % 6]], 700); st(35); } },
        gridTap() { for (let y = 200; y <= 1000; y += 100) for (let x = 60; x <= 1320; x += 105) { G([[x, y]], 40); st(3); } },
        show() { let k = 0; while (k < 30 && !T.sparks(h)) { const q = next(); if (!q) break; T.gesture(h, q); let j = 0; while (j < 40 && !T.sparks(h)) { st(1); j++; } k++; } R.firstSpark = T.steps(h) / 60; for (let i = 0; i < 60; i++) { const m = r(), x = r() * 1366, y = 160 + r() * 860; if (m < .6) G([[x, y]], 40); else G([[x, y], [r() * 1366, 160 + r() * 860]], 160); st(3); } },
        fuzz() { for (let i = 0; i < 150; i++) { const x = r() * 1366, y = 150 + r() * 870; if (r() < .5) G([[x, y]], 60); else { const p = [[x, y]]; for (let q = 0; q < 1 + r() * 4; q++) p.push([r() * 1366, 150 + r() * 870]); G(p, 150 + r() * 700); } st(4); } },
      };
      attacks[n](); R.attackSec = (T.steps(h) - begin) / 60; R.sparksDuring = T.sparks(h); R.dead0 = T.dead(h); R.shotA = T.shot(h, 480, 360);
      try { R.stateA = JSON.stringify(T.state(h)).slice(0, 500); } catch (e) {}
      // 立ち直り: お手本どおり
      const k0 = T.sparks(h), s0 = T.steps(h); let op = 0, nul = 0, maxNul = 0, run = 0, first = null; const paths = [];
      while (op < 34 && T.sparks(h) === k0 && !T.dead(h) && (T.steps(h) - s0) < 60 * 200) { const q = hp(); if (q) { if (first === null) first = (T.steps(h) - s0) / 60; run = 0; if (paths.length < 40) paths.push(q.path.map(p => p.map(Math.round)).slice(0, 2).join('>') + (q.path.length > 2 ? '..' : '')); T.gesture(h, q); op++; for (let j = 0; j < 40 && T.sparks(h) === k0; j++) st(1); } else { st(20); nul += 1 / 3; run += 1 / 3; maxNul = Math.max(maxNul, run); } }
      for (let j = 0; j < 480 && T.sparks(h) === k0; j++) st(1);
      R.op = op; R.sec = +((T.steps(h) - s0) / 60).toFixed(1); R.ok = T.sparks(h) > k0; R.firstHint = first; R.maxNul = +maxNul.toFixed(1); R.dead = T.dead(h); R.errs = TOYBOX.errors.slice(e0, e0 + 3); st(50); R.shotB = T.shot(h, 480, 360); R.paths = paths; T.kill(h); return R;
    }, { id, n });
    shots.push([n + ' 直後', m.shotA], ...(m.holdShot ? [[n + ' 押さえ中', m.holdShot]] : []), [n + ` 立直り ${m.ok ? m.op + '操作' + m.sec + 's' : '×'}`, m.shotB]); delete m.shotA; delete m.shotB; delete m.holdShot; res[n] = m;
    console.log(`${id} ${n.padEnd(11)} 攻撃${m.attackSec.toFixed(0)}s中spark${m.sparksDuring} → ${m.ok ? 'OK' : 'NG!!'} ${m.op}操作 ${m.sec}s 初hint${m.firstHint === null ? 'なし' : m.firstHint.toFixed(1)} 最長null${m.maxNul} ${m.dead ? 'DEAD' : ''} ${m.errs.join('|').slice(0, 300)} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    fs.writeFileSync(`${out}/${id}${only ? '-' + only[0] : ''}.json`, JSON.stringify(res));
  }
  const u = await page.evaluate(async F => { const w = 380, hh = 285, cols = 6, c = document.createElement('canvas'); c.width = cols * (w + 4); c.height = Math.ceil(F.length / cols) * (hh + 4); const q = c.getContext('2d'); for (let i = 0; i < F.length; i++) { const m = new Image(); m.src = F[i][1]; await m.decode(); const x = i % cols * (w + 4), y = Math.floor(i / cols) * (hh + 4); q.drawImage(m, x, y, w, hh); q.fillStyle = 'rgba(0,0,0,.65)'; q.fillRect(x, y, 230, 22); q.fillStyle = '#fff'; q.font = '15px sans-serif'; q.fillText(F[i][0], x + 4, y + 16); } return c.toDataURL('image/jpeg', .85); }, shots);
  fs.writeFileSync(`${out}/${id}${only ? '-' + only[0] : ''}.jpg`, Buffer.from(u.split(',')[1], 'base64')); await page.close();
}
await b.close(); process.exit(0);
