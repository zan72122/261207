#!/usr/bin/env node
// 統合版の中で、部屋を本物のタッチ・実時間で遊び、画面写真を1枚の表にする（おうちから入る→遊ぶ→もどる、まで本番と同じ）
//   timeout 200 node tools/play-live.mjs NN "<台本>" [出力名] [--every 秒] [--cols 4] [--size 460] [--html dist/toybox_multi.html] [--vp 1366x1024]
// 台本は film.mjs と同じ命令（hint, hint*N, until N, wait, tap x,y, drag x,y … ms）＋ home（おうちへもどる）、enter（また入る）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { open } from './browser.mjs'; import { session, sleep } from './live-lib.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < A.length; i++) if (A[i].startsWith('--')) opt[A[i].slice(2)] = A[++i]; else pos.push(A[i]);
const [id, script = 'wait 1; hint*3', name = 'live'] = pos, dir = path.join(root, '.check', id); fs.mkdirSync(dir, { recursive: true });
const [vw, vh] = (opt.vp || '1366x1024').split('x').map(Number), b = await open(190), S = await session(b, pathToFileURL(path.resolve(root, opt.html || 'dist/toybox_multi.html')).href, { width: vw, height: vh }, 1);
const idx = await S.pr(id => TOYBOX.test.ids().indexOf(id), id); await sleep(700); if (!await S.enter(idx)) console.log('入室できない'); 
const F = [], t0 = Date.now(), log = []; let busy = true; const every = +(opt.every || .7) * 1000;
const cam = (async () => { while (busy && F.length < 40) { const t = Date.now(); const u = await S.page.screenshot({ type: 'jpeg', quality: 80 }); F.push({ t: ((t - t0) / 1000).toFixed(1), u: 'data:image/jpeg;base64,' + u.toString('base64'), k: await S.pr(() => TOYBOX.probe.sparks()) }); await sleep(Math.max(0, every - (Date.now() - t))); } })();
const hint = async () => { const h = await S.pr(() => TOYBOX.probe.hint()); if (h) { await S.gesture(h); log.push('hint ' + JSON.stringify(h.path.map(p => p.map(Math.round)))); } else { log.push('hint なし'); await sleep(1200); } return !!h; };
for (const c of script.split(';').map(s => s.trim().replace(/@$/, '').trim()).filter(Boolean)) {
  const [w, ...a] = c.split(/\s+/), m = /^hint(?:\*(\d+))?$/.exec(w);
  if (m) for (let i = 0; i < +(m[1] || 1); i++) { await hint(); await sleep(600); } else if (w === 'wait') await sleep(+a[0] * 1000); else if (w === 'tap') await S.gesture({ path: [a[0].split(',').map(Number)], ms: 80 });
  else if (w === 'drag') { const ms = /^\d+$/.test(a[a.length - 1]) ? +a.pop() : 800; await S.gesture({ path: a.map(p => p.split(',').map(Number)), ms }); }
  else if (w === 'until') { const k0 = await S.pr(() => TOYBOX.probe.sparks()); let i = 0; while (i < +a[0] && await S.pr(() => TOYBOX.probe.sparks()) === k0) { await hint(); await sleep(600); i++; } log.push(`ごほうび +${await S.pr(() => TOYBOX.probe.sparks()) - k0}（${i} 操作）`); }
  else if (w === 'home') log.push('もどる ' + await S.home()); else if (w === 'enter') { await sleep(600); log.push('入る ' + await S.enter(idx)); } else log.push('知らない命令: ' + c);
}
busy = false; await cam; const cols = +(opt.cols || 4), w = +(opt.size || 460), hh = Math.round(w * vh / vw);
const p2 = await b.newPage(), img = await p2.evaluate(async ({ F, cols, w, hh }) => { const c = document.createElement('canvas'); c.width = cols * (w + 6); c.height = Math.ceil(F.length / cols) * (hh + 6); const q = c.getContext('2d'); q.fillStyle = '#222'; q.fillRect(0, 0, c.width, c.height); for (let i = 0; i < F.length; i++) { const m = new Image(); m.src = F[i].u; await m.decode(); const x = (i % cols) * (w + 6), y = Math.floor(i / cols) * (hh + 6); q.drawImage(m, x, y, w, hh); q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(x + w - 90, y, 90, 22); q.fillStyle = F[i].k ? '#ffe066' : '#fff'; q.font = '15px sans-serif'; q.fillText(F[i].t + 's' + (F[i].k ? ' *' + F[i].k : ''), x + w - 84, y + 16); } return c.toDataURL('image/jpeg', .88); }, { F, cols, w, hh });
fs.writeFileSync(path.join(dir, `live-${name}.jpg`), Buffer.from(img.split(',')[1], 'base64')); S.errs.push(...await S.pr(() => TOYBOX.errors));
console.log(log.join('\n') + `\n${F.length}コマ / エラー ${S.errs.length}件 ${S.errs.slice(0, 3).join(' | ')}\n画像: ${dir}/live-${name}.jpg`); await b.close();
