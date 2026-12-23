#!/usr/bin/env node
// 連続写真: 部屋を台本どおりに触り、時間を追ったコマを1枚の表にする（動き・手ざわりを目で確かめる道具）
//   timeout 300 node tools/film.mjs rooms/room-NN-slug.js "<台本>" [出力名] [--every 秒] [--cols 4] [--seed 5] [--crop x,y,w,h] [--size 460]
// 台本は ; 区切り（どの命令の後ろにも " @" をつけると、その間だけ撮る。@ がなければ全部撮る）
//   hint            お手本どおりに1回（なければ1.5秒待つ）     hint*5      5回くり返す（間に0.7秒）
//   wait 2          2秒放置                                   tap 683,520
//   drag 100,500 700,300 900,600 1200    点を順になぞる。最後の数字1つはミリ秒（省略 800）
//   until 20        ごほうびが起きるまで hint をくり返す（最大20回）
// 例: node tools/film.mjs rooms/room-10-domino.js "wait 1; hint*3; until 20; wait 4 @" payoff --every .4
// 白い丸は指の位置、左上の番号は秒。出力は .check/NN/film-<名>.png、各コマの state は film-<名>.json
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < A.length; i++) if (A[i].startsWith('--')) opt[A[i].slice(2)] = A[++i]; else pos.push(A[i]);
const [file, script = 'wait 1; hint*4', name = 'a'] = pos; const l = lintRoom(path.resolve(file)); if (l.errs.length) { console.log(l.errs.join('\n')); process.exit(1); }
const dir = path.join(root, '.check', l.id); fs.mkdirSync(dir, { recursive: true }); const html = path.join(dir, `film-${name}.html`); fs.writeFileSync(html, assemble([l]));
const b = await open(240), page = await b.newPage({ viewport: { width: 800, height: 600 } }); page.on('pageerror', e => console.log('pageerror ' + e.message)); await page.goto(pathToFileURL(html).href + '#manual');
const crop = opt.crop ? opt.crop.split(',').map(Number) : null;
const r = await page.evaluate(({ id, script, every, seed, crop }) => {
  const T = TOYBOX.test, h = T.make(id, seed), F = [], cmds = script.split(';').map(s => s.trim()).filter(Boolean), marked = cmds.some(c => c.endsWith('@')); let n = 0, on = !marked, finger = null, next = 0, log = [];
  const snap = () => { if (F.length >= 48) return; const u = T.shot(h); F.push({ t: +(n / 60).toFixed(2), u, f: finger, s: T.state(h), k: T.sparks(h) }); };
  const one = () => { T.step(h, 1); n++; if (on && n >= next) { snap(); next = n + Math.round(every * 60); } };
  const run = k => { for (let i = 0; i < k; i++) one(); };
  const ges = g => { const N = Math.max(2, Math.round(g.ms / 1000 * 60)), L = []; let tot = 0; for (let i = 1; i < g.path.length; i++) { const d = Math.hypot(g.path[i][0] - g.path[i - 1][0], g.path[i][1] - g.path[i - 1][1]); L.push(d); tot += d; } const at = u => { let d = u * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const q = L[i] ? Math.min(1, d / L[i]) : 1; return [g.path[i][0] + (g.path[i + 1][0] - g.path[i][0]) * q, g.path[i][1] + (g.path[i + 1][1] - g.path[i][1]) * q]; } d -= L[i]; } return g.path[0]; }; let c = 0; finger = g.path[0]; T.gestureWith(h, g, () => { c++; finger = at(Math.min(1, c / N)); one(); }); finger = null; };
  for (let c of cmds) {
    if (marked) on = c.endsWith('@'); c = c.replace(/@$/, '').trim(); const [w, ...a] = c.split(/\s+/), m = /^hint(?:\*(\d+))?$/.exec(w);
    if (m) for (let i = 0; i < +(m[1] || 1); i++) { const g = T.hint(h); if (g) { ges(g); log.push('hint ' + JSON.stringify(g.path.map(p => p.map(Math.round))) + ' ' + Math.round(g.ms)); run(m[1] ? 42 : 6); } else { log.push('hint なし'); run(90); } }
    else if (w === 'wait') run(Math.round(+a[0] * 60)); else if (w === 'tap') ges({ path: [a[0].split(',').map(Number)], ms: 90 });
    else if (w === 'drag') { const ms = /^\d+$/.test(a[a.length - 1]) ? +a.pop() : 800; ges({ path: a.map(p => p.split(',').map(Number)), ms }); }
    else if (w === 'until') { let i = 0; const k0 = T.sparks(h); while (i < +a[0] && T.sparks(h) === k0) { const g = T.hint(h); if (g) { ges(g); run(42); i++; } else { run(60); i += .3; } } log.push(`ごほうび ${T.sparks(h) - k0} 回（${Math.ceil(i)} 操作）`); }
    else log.push('知らない命令: ' + c);
  }
  window.__F = F; return { F: F.map(f => ({ t: f.t, k: f.k, s: f.s })), log, sparks: T.sparks(h), sec: n / 60, dead: T.dead(h) }; // 絵は大きいので、ページの中に置いたまま並べる
}, { id: l.id, script, every: +(opt.every || .5), seed: +(opt.seed || 5), crop });
const cols = +(opt.cols || 4), w = +(opt.size || 460), hh = Math.round(crop ? w * crop[3] / crop[2] : w * .75);
const img = await page.evaluate(async ({ cols, w, hh, crop }) => { const F = window.__F, rows = Math.ceil(F.length / cols) || 1, c = document.createElement('canvas'); c.width = cols * (w + 6); c.height = rows * (hh + 6); const q = c.getContext('2d'); q.fillStyle = '#222'; q.fillRect(0, 0, c.width, c.height); q.imageSmoothingQuality = 'high'; for (let i = 0; i < F.length; i++) { const m = new Image(); m.src = F[i].u; await m.decode(); const x = (i % cols) * (w + 6), y = Math.floor(i / cols) * (hh + 6), R = crop || [0, 0, 1366, 1024], z = w / R[2]; q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.drawImage(m, ...R, x, y, w, hh); if (F[i].f) { q.strokeStyle = '#fff'; q.lineWidth = 4; q.fillStyle = 'rgba(255,60,60,.8)'; q.beginPath(); q.arc(x + (F[i].f[0] - R[0]) * z, y + (F[i].f[1] - R[1]) * z, 9, 0, 7); q.fill(); q.stroke(); } q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(x, y, 86, 22); q.fillStyle = F[i].k ? '#ffe066' : '#fff'; q.font = '15px sans-serif'; q.fillText(F[i].t.toFixed(1) + 's' + (F[i].k ? ' *' + F[i].k : ''), x + 5, y + 16); q.restore(); } return c.toDataURL('image/png'); }, { cols, w, hh, crop });
fs.writeFileSync(path.join(dir, `film-${name}.png`), Buffer.from(img.split(',')[1], 'base64')); fs.writeFileSync(path.join(dir, `film-${name}.json`), JSON.stringify(r.F.map(f => ({ t: f.t, sparks: f.k, state: f.s }))));
fs.rmSync(html, { force: true }); console.log(r.log.join('\n')); console.log(`${r.F.length}コマ / ${r.sec.toFixed(1)}秒 / ごほうび ${r.sparks} 回${r.dead ? ' / 部屋が例外で止まった' : ''}\n画像: ${dir}/film-${name}.png`); await b.close();
