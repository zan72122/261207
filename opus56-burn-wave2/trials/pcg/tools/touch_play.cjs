// 実時間の通し遊び。一時停止も早送りも使わず、ブラウザの本物のタッチ入力 (CDP) で3面を続けて渡る。
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await br.newContext({ viewport: { width: 760, height: 530 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '../play/index.html')); await p.waitForFunction('window.__game');
  const cdp = await ctx.newCDPSession(p), T = (type, xy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: xy ? [{ x: xy[0], y: xy[1], id: 1 }] : [] }), log = [], G = f => p.evaluate(f), shots = process.argv[2];
  for (let k = 0; k < 3; k++) {
    await p.waitForFunction('__game.state().phase==="play"', null, { timeout: 60000 }); const s0 = await G('__game.state()'), sol = await G('__game.solution()'), t0 = Date.now();
    for (const [i, to] of sol) { const [a, b] = await p.evaluate(([i, to]) => [__game.plankXY(i), __game.slotXY(i, to)], [i, to]);
      if (k % 2 === 0) { await T('touchStart', a); for (let q = 1; q <= 6; q++) await T('touchMove', [a[0] + (b[0] - a[0]) * q / 6, a[1] + (b[1] - a[1]) * q / 6]); await T('touchEnd'); } else { await T('touchStart', a); await T('touchEnd'); await p.waitForTimeout(200); await T('touchStart', b); await T('touchEnd'); } await p.waitForTimeout(400); }
    const s1 = await G('__game.state()'); log.push({ idx: s0.idx, how: k % 2 ? 'tap-tap' : 'drag', win: s1.win }); if (shots) await p.screenshot({ path: shots + k + '.png' });
    await p.waitForFunction(n => __game.state().n > n, s0.n, { timeout: 60000 }); log[k].clearSec = (Date.now() - t0) / 1000;
  }
  const reload = await G('__game.state().n'); await p.reload(); await p.waitForFunction('window.__game'); log.push({ savedAfterReload: (await G('__game.state().n')) === reload });
  console.log(JSON.stringify({ log, errs })); await br.close(); process.exit(errs.length || log.some(l => l.win === false) ? 1 : 0);
})();
