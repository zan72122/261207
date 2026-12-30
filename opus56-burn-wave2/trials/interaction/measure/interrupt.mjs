// 途中で切れた操作のあと、次のタップと見回しがふつうに効くかを数える → results/interrupt.json
import fs from 'node:fs'; import path from 'node:path'; import { open, inject } from './lib.mjs'; const out = {};
await Promise.all(['before', 'after'].map(async (w) => { const { b, p, errs } = await open(w); await inject(p); out[w] = await p.evaluate(async () => {
  const M = __M, a = __game, I = a.input, NEW = !!I.g, cv = document.getElementById('c'), F = M.fire, W = innerWidth, H = innerHeight, res = {}; let id = 10;
  const mv = (i, x, y, n = 8, dx = 12, dy = 4, type) => { for (let k = 1; k <= n; k++) { M.tick(16.7); F('pointermove', i, x + dx * k, y + dy * k, type); } };
  const cap = (i) => cv.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: i, pointerType: 'touch', bubbles: true })), empty = (t) => { const e = new Event(t, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: [] }); window.dispatchEvent(e); };
  // 切れ方。s は始める場所（地面か、つむじ風か）
  const CUT = {
    'pointercancel が来る': (i) => { F('pointercancel', i, 0, 0); cap(i); },
    'キャプチャだけ失う': (i) => cap(i),
    '離した知らせが来ず、残り0本の touchend だけ来る': async () => { empty('touchend'); await new Promise((k) => setTimeout(k, 75)); },
    '離した知らせが来ず、ウィンドウが裏へ回る': () => window.dispatchEvent(new Event('blur')),
    '離した知らせがまったく来ない': () => {},
    '離した知らせが来ず、ブラウザーも触れたままと思っている（5秒後に再開）': () => { M.tick(5000); return true; },
  };
  for (const from of ['見回しの途中', '物をつかんだ途中', '押しただけの途中']) for (const [name, cut] of Object.entries(CUT)) { const r = (res[from + '／' + name] = { タップが効く: 0, 見回しが効く: 0, カメラ停止が残る: 0, n: 0 });
    for (let s = 0; s < 6; s++) { M.scene(500 + s); const S = M.S(); if (from === '物をつかんだ途中' && !S.ws.length) continue; for (let k = 0; k < 10; k++) { M.zero(); const g0 = S.gr[k % S.gr.length], t = S.gr[(k * 7 + 3) % S.gr.length], st = from === '物をつかんだ途中' ? S.ws[0] : [g0.x, g0.y], i = id++; F('pointerdown', i, st[0], st[1]); if (from !== '押しただけの途中') mv(i, st[0], st[1]); else M.tick(100); if (!(await cut(i))) M.lift(i); M.tick(800);
      M.clear(); const j = id++; F('pointerdown', j, t.x, t.y); M.tick(90); F('pointerup', j, t.x, t.y); if (M.obs().taps.length === 1 && M.obs().taps[0] === 'ground') r['タップが効く']++; M.tick(800);
      M.clear(); const q = id++; F('pointerdown', q, 60, 60); mv(q, 60, 60, 10, 15, 3); F('pointerup', q, 210, 90); { const o = M.obs(); if (Math.hypot(o.yaw, o.pitch) > 70 && Math.abs(o.zoom) < 0.05) r['見回しが効く']++; } M.tick(800); if (NEW && (a.cam.frozen || I.held)) r['カメラ停止が残る']++; r.n++; M.lift(i); } } }
  return res; }); if (errs.length) throw new Error(errs[0]); await b.close(); }));
fs.writeFileSync(path.join(import.meta.dirname, 'results/interrupt.json'), JSON.stringify(out, null, 1)); for (const k of Object.keys(out.before)) { const f = (r) => `タップ ${r['タップが効く']}/${r.n}　見回し ${r['見回しが効く']}/${r.n}　停止残り ${r['カメラ停止が残る']}`; console.log(k + '\n   前 ' + f(out.before[k]) + '\n   後 ' + f(out.after[k])); } process.exit(0);
