// 画面の自動撮影： node shot.cjs <出力フォルダ> [幅 高さ 倍率]
const { chromium } = require('playwright'); const path = require('path');
module.exports = async function open(w, h, dpr, opt) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); const req = []; p.on('request', r => { if (!r.url().startsWith('data:') && !r.url().startsWith('file:')) req.push(r.url()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__game, null, { timeout: 60000 }).catch(() => {}); if (!(opt && opt.live)) await p.evaluate(() => window.__game && window.__game.manual(true)); return { b, p, errs, req };
};
if (require.main === module) (async () => {
  const out = process.argv[2], W = +process.argv[3] || 1366, H = +process.argv[4] || 1024, d = +process.argv[5] || 1; const { b, p, errs } = await module.exports(W, H, d); if (errs.length) console.log(errs.slice(0, 5).join('\n').slice(0, 3000));
  await p.evaluate(() => window.__game.run(1)); await p.waitForTimeout(700); const t0 = Date.now(); await p.screenshot({ path: out + '/a0.png' }); console.log('shot ms', Date.now() - t0); console.log(JSON.stringify(await p.evaluate(() => window.__game.state()))); await b.close();
})();
