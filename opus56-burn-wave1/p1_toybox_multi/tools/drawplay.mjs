#!/usr/bin/env node
// 1コマも飛ばさずに描きながら遊ぶ検査: 描く途中だけで起きる例外と、1コマで絵が大きく変わる所（すりかわり・点滅）を探す
//   timeout 290 node tools/drawplay.mjs NN [ごほうびの回数=4] [種=5] [お手本の割合=1]      画像: .check/drawplay/NN-jump*.jpg（大きく変わった所の 直前｜直後）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; import { open } from './browser.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), only = (process.argv[2] || '').split(',').filter(Boolean), GOAL = +(process.argv[3] || 4), SEED = +(process.argv[4] || 5), P = +(process.argv[5] || 1), plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms.filter(r => !only.length || only.includes(r.id));
const out = path.join(root, '.check/drawplay'); fs.mkdirSync(out, { recursive: true }); const LIM = +(process.env.LIM || 280), b = await open(LIM + 5), T0 = Date.now(); let ng = 0;
for (const r of plan) {
  const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`), l = lintRoom(f); if (l.errs.length) { console.log(r.id, l.errs[0]); ng++; continue; }
  const h = path.join(out, `${r.id}.html`); fs.writeFileSync(h, assemble([l])); const p = await b.newPage({ viewport: { width: 500, height: 400 } }); p.setDefaultTimeout(LIM * 1000); await p.goto(pathToFileURL(h).href + '#manual');
  await p.evaluate(({ id, SEED }) => {
    const T = TOYBOX.test, h = T.make(id, SEED), mk = () => { const c = document.createElement('canvas'); c.width = 342; c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(342 / 1366, .25); return { c, g }; };
    let A = mk(), B = mk(), n = 0, prev = null; const D = window.D = { T, h, jumps: [], hist: [], frames: 0 };
    D.one = () => {
      T.step(h, 1); n++; [A, B] = [B, A]; T.drawOn(h, A.g); const d = A.g.getImageData(0, 0, 342, 256).data; D.frames++;
      if (prev) { let c = 0; for (let i = 0; i < d.length; i += 16) if (Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]) > 60) c++; c /= d.length / 16; const m = D.hist.length ? D.hist.reduce((a, v) => a + v, 0) / D.hist.length : 0;
        if (c > .035 && c > m * 3 + .02) { const j = { t: n / 60, c, m, sp: T.sparks(h) }; if (D.jumps.length < 60) { const w = document.createElement('canvas'); w.width = 688; w.height = 256; const q = w.getContext('2d'); q.drawImage(B.c, 0, 0); q.drawImage(A.c, 346, 0); j.w = w; } D.jumps.push(j); }
        D.hist.push(c); if (D.hist.length > 12) D.hist.shift(); }
      prev = d;
    };
    let s = SEED * 31; D.rnd = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff; for (let i = 0; i < 30; i++) D.one();
  }, { id: r.id, SEED });
  let st = null, stop = ''; const t1 = Date.now(), share = (LIM * 1000 - (t1 - T0) - 8000) / (plan.length - plan.indexOf(r));
  while (true) {
    st = await p.evaluate(({ P }) => { const D = window.D, T = D.T, h = D.h, g = T.hint(h), k = T.sparks(h); if (g && D.rnd() < P) T.gestureWith(h, g, D.one); else if (P < 1 && D.rnd() < .6) { const q = () => [D.rnd() * 1366, 120 + D.rnd() * 880]; T.gestureWith(h, D.rnd() < .5 ? { path: [q()], ms: 90 } : { path: [q(), q()], ms: 450 }, D.one); } const w = 6 + Math.floor(D.rnd() * 60); for (let i = 0; i < w && !T.dead(h); i++) D.one(); if (T.sparks(h) > k && D.rnd() < .7) for (let i = 0; i < 300 && !T.dead(h); i++) D.one(); return { sp: T.sparks(h), dead: T.dead(h), t: T.steps(h) / 60, err: TOYBOX.errors.slice(0, 2) }; }, { P });
    if (st.dead || st.err.length) { stop = '例外'; break; } if (st.sp >= GOAL) break; if (st.t > GOAL * 60) { stop = 'ごほうびが来ない'; break; } if (Date.now() - t1 > share) { stop = '時間ぎれ（描くのが重い）'; break; }
  }
  const J = await p.evaluate(() => { const L = window.D.jumps, S = [...L].sort((a, b) => b.c - a.c).slice(0, 8).sort((a, b) => a.t - b.t); return { n: L.length, frames: window.D.frames, list: S.map(j => ({ t: +j.t.toFixed(2), c: +(j.c * 100).toFixed(1), sp: j.sp, img: j.w ? j.w.toDataURL('image/jpeg', .8) : '' })) }; });
  for (const f of fs.readdirSync(out)) if (f.startsWith(r.id + '-jump')) fs.rmSync(path.join(out, f)); J.list.forEach((j, i) => { if (j.img) fs.writeFileSync(path.join(out, `${r.id}-jump${i + 1}.jpg`), Buffer.from(j.img.split(',')[1], 'base64')); });
  const bad = st.dead || st.err.length || stop === 'ごほうびが来ない'; if (bad) ng++;
  console.log(`${bad ? 'NG' : 'OK'} ${r.id} ${J.frames}コマ描いた／${st.t.toFixed(0)}秒ぶん／ごほうび ${st.sp}回${stop ? `（${stop}）` : ''}  1コマの大きな変化 ${J.n}か所: ${J.list.map(j => `${j.t}秒 ${j.c}%`).join('、') || 'なし'} ${st.err.join(' | ')}`); await p.close();
}
await b.close(); process.exit(ng ? 1 : 0);
