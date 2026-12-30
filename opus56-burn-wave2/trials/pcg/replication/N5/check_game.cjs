// 本物のゲーム (play/index.html) を、決めた「考える時間」の列で遊ばせ、ヒントの回数・段・進む数を記録する。1ページ・約100面。
// 結果 check_game.json を run.mjs が読み、模型の規則で同じ列を計算して突き合わせる。
const { chromium } = require('playwright'); const fs = require('fs');
const url = 'file:///home/user/261207/opus56-burn-wave2/trials/pcg/play/index.html?hold&fast';
const inPage = ([seed, n, med]) => {
  const g = window.__game, c = document.querySelector('#c'), out = [];
  let s = seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, gs = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283185307 * rnd());
  const P = (t, [x, y]) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, pointerType: 'touch', bubbles: true }));
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 9;
  const mv = (i, to) => { const p = g.plankXY(i), q = g.slotXY(i, to), h = g.hintMove(), twin = g.legal().some(([a, t]) => a === i && t !== to && near(g.slotXY(i, t), q)) && !(h.i === i && h.to === to);
    if (near(p, q)) { P('pointerdown', p); P('pointerup', p); P('pointerdown', q); P('pointerup', q); } else { const z = twin ? g.slotXY(i, to, .8) : q; P('pointerdown', p); P('pointermove', [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2]); P('pointermove', z); P('pointerup', z); } };
  for (let k = 0; k < n; k++) {
    const st = g.state(), Ts = [], tier0 = st.tier, streak0 = k ? out[k - 1].streak : (JSON.parse(localStorage.getItem('kawawatari1') || '{}').streak || 0); let hints = 0, m = 0, bad = 0;
    while (!g.state().win && m < 40) {
      let T; do T = med * Math.exp(.6 * gs()); while ([2, 2.2, 6, 11].some(w => Math.abs(T - w) < .12)); T = Math.min(T, 25);
      Ts.push(+T.toFixed(3)); g.tick(T, .02); hints = g.state().hints;
      const L = g.legal(), h = g.hintMove(); let [i, to] = m < 3 && rnd() < .25 ? L[Math.floor(rnd() * L.length)] : [h.i, h.to]; // ときどき寄り道し、あとは解答かヒントどおり
      mv(i, to); if (g.state().pos[i] !== to) bad++; m++;
    }
    for (let q = 0; q < 2000 && !(g.state().phase === 'play' && g.state().n > st.n); q++) g.tick(.01, .02);
    const sv = JSON.parse(localStorage.getItem('kawawatari1'));
    out.push({ idx: st.idx, L: st.solLen, first: k === 0, Ts, hints, tier0, streak0, tier: sv.tier, streak: sv.streak, n: sv.n, bad });
  }
  return out;
};
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await br.newPage({ viewport: { width: 900, height: 640 } }), errs = [], log = [];
  p.on('pageerror', e => errs.push(e.message));
  let k = 0; for (const med of [3, 1.2, 1.5, 5, 0, 5, 3, 4, 0, 2, 3, 2.5]) { if (!med) { await p.evaluate(() => localStorage.clear()); continue; } await p.goto(url); await p.waitForFunction('window.__game'); log.push(...await p.evaluate(inPage, [558005 + k++, 9, med])); }
  await br.close(); fs.writeFileSync(__dirname + '/check_game.json', JSON.stringify({ errs, log })); console.log(errs.length, log.length, log.map(q => q.L + ':' + q.hints + ':' + q.tier + '/' + q.streak + (q.bad ? '!' : '')).join(' '));
})();
