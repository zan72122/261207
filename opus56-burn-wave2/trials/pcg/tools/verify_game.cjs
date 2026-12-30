// node tools/verify_game.cjs [何面おきに調べるか=1] [A|B]   A と B に分けて同時に走らせてもよい
// 試作版の自動試験。収録した全盤面を、画面座標のポインターイベントだけで遊ぶ。4ページ並列。
//   solve : 保存した解答どおりにドラッグ → 全盤面で渡りきれるか
//   overlay: 板の絵を光る枠に重ねて離す (つかむ場所 5 通り、±0.15 マスのずれ)。最初の状態の全合法手と、解答の全手
//   putback: 板のまん中・両はしをつかみ、遠くへ運んでから元の所へ戻して離す / 10px ぶれたタップ → 盤面が変わらないか
//   twofinger: 別の指を草の上に置いたままでも、板を動かして渡りきれるか
//   wander: でたらめに 8 手動かし、外れた場所での指離しも混ぜたあと、ヒントに従うだけで渡りきれるか
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const url = 'file://' + path.resolve(__dirname, '../play/index.html') + '?hold&fast';
const inPage = async ([a, b, seed, part]) => {
  const g = window.__game, c = document.querySelector('#c'), r = { solve: 0, wander: 0, boards: 0, moves: 0, hintMoves: 0, maxHint: 0, taps: 0, fingers: 0, finger: 0, heroEnd: 0, corrected: 0, lays: 0, overlay: 0, returns: 0, putback: 0, twofinger: 0, bad: [] };
  let s = seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const P = (t, [x, y], id = 1) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: id, isPrimary: false, pointerType: 'touch', bubbles: true }));
  const drag = (p, q) => { P('pointerdown', p); P('pointermove', [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); P('pointermove', q); P('pointerup', q); };
  const near = (p, q, d = 9) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  // 中心どうしが重なる手 (その場で回す) はタップ→タップ。十字に重なる置き場のヒントでない側は、端のほうへ運ぶ
  const mv = (i, to) => { const p = g.plankXY(i), q = g.slotXY(i, to), h = g.hintMove(), twin = g.legal().some(([a, t]) => a === i && t !== to && near(g.slotXY(i, t), q)) && !(h.i === i && h.to === to);
    if (near(p, q)) { P('pointerdown', p); P('pointerup', p); P('pointerdown', q); P('pointerup', q); r.taps++; } else drag(p, twin ? g.slotXY(i, to, .8) : q); };
  for (let k = a; k < b; k++) {
    r.boards++; if (part !== 'B') { g.load(k); if (g.state().win) r.bad.push([k, '最初から勝ち']);
    g.solution().forEach(([i, to], j) => { if (j) g.tick(.9, .05); const h = g.heroXY(); mv(i, to); r.moves++; if (g.state().pos[i] !== to) r.bad.push([k, 'solve: ねらいと違う', i, to, g.state().pos.join(), g.plankXY(i).map(Math.round).join(), h.map(Math.round).join()]); });
    if (g.state().win && g.state().phase !== 'play') r.solve++; else r.bad.push([k, 'solve']);
    let fi = true; // 板のはしをつかみ、指を枠の中心へ運ぶ (ヒントの手の絵と同じ運び方)
    g.load(k); for (const [i, to] of g.solution()) { let e = [.3, -.3][r.fingers++ % 2] * g.lens()[i], a = g.plankAt(i, e); const q = g.slotXY(i, to); if (near(a, g.heroXY(), 48)) { e = -e; a = g.plankAt(i, e); r.heroEnd++; } // うさぎが立っている端は、うさぎをつかむ (既知の制限 S3)
      if (near(g.plankXY(i), q)) mv(i, to); else { P('pointerdown', a); P('pointermove', [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]); P('pointermove', q); let z = q; if (g.state().dragTo !== to) { r.corrected++; z = g.overlay(i, to, e); P('pointermove', z); } P('pointerup', z); } // 別の枠に吸着して見えたら、板の絵を見て直す
      if (g.state().pos[i] !== to) { fi = false; r.bad.push([k, 'finger', i, to, e, g.state().pos.join()]); break; } g.tick(.9, .05); }
    if (fi) r.finger++;
    }
    if (part === 'A') continue;
    let ov = true; // 見えている板を枠に重ねる運び方。中心が同じ「その場で回す」手と、岸へ戻す手は除く
    const lay = (i, to, e, jx, jz) => { const a = g.plankAt(i, e * g.lens()[i]), q = g.overlay(i, to, e * g.lens()[i], jx, jz); if (near(g.plankXY(i), g.slotXY(i, to))) return mv(i, to); P('pointerdown', a); P('pointermove', [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]); P('pointermove', q); P('pointerup', q); r.lays++; };
    g.load(k); for (const [i, to] of g.solution()) { lay(i, to, 0, 0, 0); if (g.state().pos[i] !== to) { ov = false; r.bad.push([k, 'overlay: 解答', i, to, g.state().pos.join()]); break; } g.tick(.9, .05); }
    g.load(k); const L0 = g.legal(), c0 = g.plankXY(0); { const w = [c0[0] + 90, c0[1] + 170]; P('pointerdown', c0); P('pointermove', w); g.tick(1.2, .05); if (g.state().dragging && g.state().dragTo === null && !near(g.imageXY(0), w, 7)) r.bad.push([k, '絵が指とずれる', g.imageXY(0).map(Math.round).join(), w.map(Math.round).join()]); P('pointercancel', w); }
    for (const [i, to] of L0) { if (to === g.state().stack) continue; const twin = L0.some(([a, t]) => a === i && t !== to && near(g.slotXY(i, t), g.slotXY(i, to))); if (twin) continue;
      const e = [0, -.3, .3, -.15, .15][r.lays % 5], j = [[0, 0], [.15, 0], [-.15, 0], [0, .15], [0, -.15]][(r.lays >> 1) % 5]; g.load(k); lay(i, to, e, ...j); if (g.state().pos[i] !== to) { ov = false; r.bad.push([k, 'overlay', i, to, e, j.join(), g.state().pos.join()]); } }
    if (ov) r.overlay++;
    let still = true;
    for (let i = 0; i < g.lens().length; i++) for (const e of [-.36, 0, .36]) { g.load(k); if (!g.legal().some(m => m[0] === i)) continue; const b4 = g.state().pos.join(), a = g.plankAt(i, e * g.lens()[i]);
      P('pointerdown', a); P('pointermove', [a[0] + 160, a[1] - 140]); P('pointermove', [a[0] + 60, a[1] + 40]); P('pointermove', [a[0] + 7, a[1] - 6]); P('pointerup', [a[0] + 7, a[1] - 6]); r.returns++;
      if (g.state().pos.join() !== b4) { still = false; r.bad.push([k, 'putback', i, e, b4, g.state().pos.join()]); }
      g.load(k); P('pointerdown', a); P('pointermove', [a[0] + 8, a[1] + 7]); P('pointerup', [a[0] + 8, a[1] + 7]); if (g.state().pos.join() !== b4 || g.state().sel !== i && g.state().sel === null && !near(a, g.heroXY(), 60)) { still = false; r.bad.push([k, 'jitter', i, e, b4, g.state().pos.join(), g.state().sel]); } }
    if (still) r.putback++;
    g.load(k); P('pointerdown', [innerWidth * .95, innerHeight * .95], 9);
    g.solution().forEach(([i, to]) => mv(i, to)); if (g.state().win) r.twofinger++; else r.bad.push([k, 'twofinger']);
    g.load(k);
    for (let n = 0; n < 8 && !g.state().win; n++) { const L = g.legal(), [i, to] = L[Math.floor(rnd() * L.length)], before = g.state().pos.join();
      if (n % 3 === 1) { drag(g.plankXY(i), [innerWidth * .97, innerHeight * .97]); if (g.state().pos.join() !== before) r.bad.push([k, '何もない所で離したのに動いた']); }
      mv(i, to); if (g.state().pos[i] !== to) r.bad.push([k, 'wander: ねらいと違う', i, to, g.state().pos.join(), before, g.plankXY(i).map(Math.round).join(), g.heroXY().map(Math.round).join()]); }
    let h = 0; while (!g.state().win && h < 60) { const m = g.hintMove(); mv(m.i, m.to); h++; }
    r.hintMoves += h; r.maxHint = Math.max(r.maxHint, h); if (g.state().win) r.wander++; else r.bad.push([k, 'wander']);
  }
  return r;
};
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], step = +(process.argv[2] || 1), part = process.argv[3] || '', W = part ? 2 : 4, sum = { solve: 0, wander: 0, boards: 0, moves: 0, hintMoves: 0, maxHint: 0, taps: 0, fingers: 0, finger: 0, heroEnd: 0, corrected: 0, lays: 0, overlay: 0, returns: 0, putback: 0, twofinger: 0, bad: [] };
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const p = await br.newPage({ viewport: { width: 1194, height: 834 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(url); await p.waitForFunction('window.__game'); const n = await p.evaluate('__game.boards'), a = Math.floor(n * w / W), b = Math.floor(n * (w + 1) / W / step + a * (1 - 1 / step));
    for (let i = a; i < b; i += 40) { const r = await p.evaluate(inPage, [i, Math.min(b, i + 40), 77 + i, part]); for (const k in r) if (k === 'bad') sum.bad.push(...r.bad); else if (k === 'maxHint') sum.maxHint = Math.max(sum.maxHint, r.maxHint); else sum[k] += r[k]; }
  }));
  await br.close(); const out = { ...sum, badCount: sum.bad.length, bad: sum.bad.slice(0, 12), pageErrors: errs.slice(0, 8) };
  if (step === 1) fs.writeFileSync(path.resolve(__dirname, `../data/verify_game${part && '_' + part}.json`), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out)); process.exit(sum.bad.length || errs.length ? 1 : 0);
})();
