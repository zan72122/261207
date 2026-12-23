#!/usr/bin/env node
// 部屋の「思い出」の検査: ごほうび3回ぶん遊ぶ → 出る → 入りなおす。ためた物が画面に残り、続きが遊べるか
//   timeout 280 node tools/memo.mjs NN[,NN]     画像: .check/memo/NN.jpg（左: はじめて入った時／中: 出る直前／右: 入りなおした時）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
fs.mkdirSync(path.join(root, '.check/memo'), { recursive: true }); const b = await open(270); let ng = 0;
for (const r of plan) {
  const l = lintRoom(path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`)); if (l.errs.length) { console.log('NG', r.id, l.errs[0]); ng++; continue; }
  const h = path.join(root, '.check/memo', `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage({ viewport: { width: 700, height: 500 } }); p.setDefaultTimeout(260000); await p.goto(pathToFileURL(h).href + '#manual');
  const m = await p.evaluate(async id => {
    const T = TOYBOX.test, img = u => new Promise(k => { const i = new Image(); i.onload = () => k(i); i.src = u; }), play = async (h, want, max) => { let n = 0; while (T.sparks(h) < want && n < max && !T.dead(h)) { const g = T.hint(h); if (g) T.gesture(h, g); T.step(h, g ? 40 : 60); if (++n % 8 === 0) await new Promise(q => setTimeout(q, 0)); } return n; };
    const f = T.make(id, 5); T.step(f, 90); const a = T.make(id, 5), n1 = await play(a, 3, 160); T.step(a, 600); const text = JSON.stringify(T.memo(a)), back = JSON.stringify(JSON.parse(text)); const c = T.make(id, 6, JSON.parse(text)); T.step(c, 90); const d = T.diff(f, c), s = [T.shot(f, 683, 512), T.shot(a, 683, 512), T.shot(c, 683, 512)], n2 = await play(c, 1, 60);
    // こわれた思い出を渡しても止まらない
    const z = T.make(id, 7, { v: 1, x: null, n: -3 }); T.step(z, 120); T.hint(z); const cv = document.createElement('canvas'); cv.width = 2061; cv.height = 512; const q = cv.getContext('2d'); for (let i = 0; i < 3; i++) q.drawImage(await img(s[i]), i * 689, 0);
    return { n1, sp: T.sparks(a), text: text.length > 2 ? text : '', same: text === back, d, n2, sp2: T.sparks(c), dead: [f, a, c, z].some(h => T.dead(h)), err: TOYBOX.errors.slice(0, 2), url: cv.toDataURL('image/jpeg', .82) };
  }, r.id);
  await p.close(); fs.writeFileSync(path.join(root, '.check/memo', `${r.id}.jpg`), Buffer.from(m.url.split(',')[1], 'base64')); const ok = m.sp >= 3 && m.text && m.text.length < 4000 && m.same && m.d > .01 && m.sp2 >= 1 && !m.dead && !m.err.length; if (!ok) ng++;
  console.log(`${ok ? 'OK' : 'NG'} ${r.id} 3回目まで${m.n1}操作 / 思い出 ${m.text ? m.text.length + '字' : 'なし'} / 入りなおした画面と初めての画面のちがい ${(m.d * 100).toFixed(1)}% / 入りなおして ${m.n2}操作でごほうび${m.sp2} ${m.dead ? '停止' : ''} ${m.err.join(' | ')} ${m.text.slice(0, 120)}`);
}
await b.close(); process.exit(ng ? 1 : 0);
