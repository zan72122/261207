#!/usr/bin/env node
// 5歳のいろいろな触り方で、ごほうびに届くか・固まらないか
//   timeout 290 node tools/styles.mjs NN[,NN] [触り方の名前,…]
// それぞれの触り方だけで90秒ぶん遊び（最初のごほうびの秒・回数）、そのあとお手本どおりに触って立ち直る秒を測る
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), pick = (process.argv[3] || '').split(',').filter(Boolean), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
fs.mkdirSync(path.join(root, '.check/styles'), { recursive: true }); const b = await open(280); let ng = 0;
const NEED = ['ゆっくり3倍', 'とてもゆっくり6倍', '短め6割', 'ずれる70px'], ALL = [...NEED, 'とても速い', '逆向き', '丸', 'ぎざぎざ', '上へはらう', '横に往復', 'つつくだけ', 'でたらめ'];
for (const r of plan) {
  const l = lintRoom(path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`)); if (l.errs.length) { console.log('NG', r.id, l.errs[0]); ng++; continue; }
  const h = path.join(root, '.check/styles', `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const out = []; const p = await b.newPage({ viewport: { width: 500, height: 400 } }); p.setDefaultTimeout(270000); await p.goto(pathToFileURL(h).href + '#manual');
  for (const name of ALL.filter(n => !pick.length || pick.includes(n))) {
    const m = await p.evaluate(async ({ id, name }) => {
      const T = TOYBOX.test, h = T.make(id, 21); let s = 77; const R = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff, C = (v, a, b) => Math.max(a, Math.min(b, v)), in_ = q => [C(q[0], 20, 1346), C(q[1], 20, 1004)];
      const mod = g => {
        const P = g.path, a = P[0], z = P[P.length - 1], tap = P.length < 2; const loop = (f, n, ms) => ({ path: Array.from({ length: n }, (_, i) => in_(f(i / (n - 1)))), ms });
        switch (name) {
          case 'ゆっくり3倍': return { path: P, ms: tap ? 350 : g.ms * 3 }; case 'とてもゆっくり6倍': return { path: P, ms: tap ? 700 : Math.min(9000, g.ms * 6) }; case 'とても速い': return { path: P, ms: tap ? 40 : Math.max(60, g.ms * .25) };
          case '短め6割': { if (tap) return g; let L = 0; const D = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); D.push(d); L += d; } let left = L * .6; const o = [a]; for (let i = 1; i < P.length; i++) { if (D[i - 1] >= left) { const u = D[i - 1] ? left / D[i - 1] : 1; o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]); break; } left -= D[i - 1]; o.push(P[i]); } return { path: o, ms: g.ms * .7 }; }
          case 'ずれる70px': { const dx = (R() - .5) * 140, dy = (R() - .5) * 140; return { path: P.map((q, i) => in_(tap ? [q[0] + dx * .4, q[1] + dy * .4] : [q[0] + (i ? dx : dx * .3) + (R() - .5) * 30, q[1] + (i ? dy : dy * .3) + (R() - .5) * 30])), ms: g.ms }; }
          case '逆向き': return { path: [...P].reverse(), ms: g.ms }; case '丸': { const k = 90 + R() * 110, d = R() < .5 ? 1 : -1; return loop(u => [a[0] + Math.sin(u * 6.6 * d) * k, a[1] - k + Math.cos(u * 6.6) * k], 26, 900 + R() * 700); }
          case 'ぎざぎざ': { const k = 60 + R() * 60, w = 260 + R() * 260, d = a[0] > 683 ? -1 : 1; return loop(u => [a[0] + u * w * d, a[1] + (Math.round(u * 8) % 2 ? -k : 0)], 9, 900 + R() * 500); }
          case '上へはらう': return { path: [a, in_([a[0] + (R() - .5) * 40, a[1] - 300])], ms: 220 }; case '横に往復': { const w = 120 + R() * 160; return loop(u => [a[0] + Math.sin(u * 12.6) * w, a[1] + (R() - .5) * 24], 21, 1200); }
          case 'つつくだけ': return { path: [in_([a[0] + (R() - .5) * 60, a[1] + (R() - .5) * 60])], ms: 90 }; default: return R() < .4 ? { path: [[R() * 1366, 150 + R() * 870]], ms: 90 } : { path: [[R() * 1366, 150 + R() * 870], [R() * 1366, 150 + R() * 870], [R() * 1366, 150 + R() * 870]], ms: 300 + R() * 900 };
        }
      };
      let n = 0, none = 0, last = null, noneMax = 0; T.step(h, 60); while (T.steps(h) < 5400 && !T.dead(h)) { const g = T.hint(h); if (g) { last = g; noneMax = Math.max(noneMax, none); none = 0; } else none++; if (g || (last && none > 4)) { T.gesture(h, mod(g || last)); n++; T.step(h, 30); } else T.step(h, 45); if (n % 10 === 9) await new Promise(q => setTimeout(q, 0)); }
      const at = T.sparkAt(h).map(v => Math.round(v / 60)), k = T.sparks(h), t1 = T.steps(h); let i = 0; while (T.sparks(h) === k && T.steps(h) - t1 < 4800 && !T.dead(h)) { const g = T.hint(h); if (g) T.gesture(h, g); T.step(h, 36); if (++i % 10 === 0) await new Promise(q => setTimeout(q, 0)); }
      const res = { n, first: at[0] || 0, k, back: T.sparks(h) > k ? Math.round((T.steps(h) - t1) / 60) : -1, dead: T.dead(h), err: TOYBOX.errors.slice(0, 1) }; T.kill(h); return res;
    }, { id: r.id, name });
    const must = NEED.includes(name), bad = m.dead || m.err.length || m.back < 0 || (must && !m.k), warn = !bad && (!m.k || m.first > 45 || m.back > 45); if (bad) ng++; out.push(`  ${bad ? 'NG  ' : warn ? '注意' : 'OK  '} ${name.padEnd(9, '　')} ${m.k ? `最初のごほうび ${m.first}秒・90秒で${m.k}回` : '90秒でごほうび0回'}（${m.n}操作）／そのあとお手本で ${m.back < 0 ? '80秒たっても届かない' : m.back + '秒'} ${m.dead ? '停止' : ''}${m.err.join('')}`);
  }
  await p.close(); console.log(`${r.id} ${r.name}\n${out.join('\n')}`);
}
await b.close(); process.exit(ng ? 1 : 0);
