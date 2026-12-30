// 試作版の自動試験。収録した全盤面を、画面座標のポインターイベントだけで遊ぶ。4ページ並列。
//   solve : 保存した解答どおりにドラッグ → 全盤面で渡りきれるか
//   putback: 板のまん中・両はしをつかみ、遠くへ運んでから元の所へ戻して離す / 10px ぶれたタップ → 盤面が変わらないか
//   twofinger: 別の指を草の上に置いたままでも、板を動かして渡りきれるか
//   wander: でたらめに 8 手動かし、外れた場所での指離しも混ぜたあと、ヒントに従うだけで渡りきれるか
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const url = 'file://' + path.resolve(__dirname, '../play/index.html') + '?hold&fast';
const inPage = async ([a, b, seed]) => {
  const g = window.__game, c = document.querySelector('#c'), r = { solve: 0, wander: 0, boards: 0, moves: 0, hintMoves: 0, maxHint: 0, taps: 0, returns: 0, putback: 0, twofinger: 0, bad: [] };
  let s = seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const P = (t, [x, y], id = 1) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: id, isPrimary: false, pointerType: 'touch', bubbles: true }));
  const drag = (p, q) => { P('pointerdown', p); P('pointermove', [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); P('pointermove', q); P('pointerup', q); };
  const near = (p, q, d = 9) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
  // 中心どうしが重なる手 (その場で回す) はタップ→タップ。十字に重なる置き場のヒントでない側は、端のほうへ運ぶ
  const mv = (i, to) => { const p = g.plankXY(i), q = g.slotXY(i, to), h = g.hintMove(), twin = g.legal().some(([a, t]) => a === i && t !== to && near(g.slotXY(i, t), q)) && !(h.i === i && h.to === to);
    if (near(p, q)) { P('pointerdown', p); P('pointerup', p); P('pointerdown', q); P('pointerup', q); r.taps++; } else drag(p, twin ? g.slotXY(i, to, .8) : q); };
  for (let k = a; k < b; k++) {
    r.boards++; g.load(k); if (g.state().win) r.bad.push([k, '最初から勝ち']);
    g.solution().forEach(([i, to], j) => { if (j) g.tick(.9, .05); const h = g.heroXY(); mv(i, to); r.moves++; if (g.state().pos[i] !== to) r.bad.push([k, 'solve: ねらいと違う', i, to, g.state().pos.join(), g.plankXY(i).map(Math.round).join(), h.map(Math.round).join()]); });
    if (g.state().win && g.state().phase !== 'play') r.solve++; else r.bad.push([k, 'solve']);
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
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], step = +(process.argv[2] || 1), W = 4, sum = { solve: 0, wander: 0, boards: 0, moves: 0, hintMoves: 0, maxHint: 0, taps: 0, returns: 0, putback: 0, twofinger: 0, bad: [] };
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const p = await br.newPage({ viewport: { width: 1194, height: 834 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(url); await p.waitForFunction('window.__game'); const n = await p.evaluate('__game.boards'), a = Math.floor(n * w / W), b = Math.floor(n * (w + 1) / W / step + a * (1 - 1 / step));
    for (let i = a; i < b; i += 40) { const r = await p.evaluate(inPage, [i, Math.min(b, i + 40), 77 + i]); for (const k in r) if (k === 'bad') sum.bad.push(...r.bad); else if (k === 'maxHint') sum.maxHint = Math.max(sum.maxHint, r.maxHint); else sum[k] += r[k]; }
  }));
  await br.close(); const out = { ...sum, badCount: sum.bad.length, bad: sum.bad.slice(0, 12), pageErrors: errs.slice(0, 8) };
  if (step === 1) fs.writeFileSync(path.resolve(__dirname, '../data/verify_game.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out)); process.exit(sum.bad.length || errs.length ? 1 : 0);
})();
