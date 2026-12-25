// 普通の開き方（撮影用の指定なし）で実時間の動作を確かめる：node tools/livecheck.cjs [html] [w] [h]
// 起動 → 自動で回る描画のコマ数を数える → 視点の操作と風の操作を送る → エラー0を確認
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), [, , html = path.join(root, 'dist/index.html'), w = '480', h = '270'] = process.argv, LIM = +(process.env.LIMIT || 85) * 1000;
const kill = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, LIM);
(async () => {
  const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url.startsWith('/?') || q.url === '/' ? fs.readFileSync(html) : ''); }).listen(0, '127.0.0.1'); await new Promise((r) => s.on('listening', r));
  const b = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface', '--use-angle=swiftshader', '--disable-gpu-watchdog', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); let errs = 0;
  p.on('console', (m) => { if (m.type() === 'error') { errs++; console.log('[error]', m.text().slice(0, 300)); } }); p.on('pageerror', (e) => { errs++; console.log('[pageerror]', String(e).slice(0, 300)); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction('window.__ready||window.__fail', null, { timeout: LIM }); const f = await p.evaluate('window.__fail'); if (f) { console.log('FAIL', f); process.exit(1); }
  console.log('起動', Date.now() - t0, 'ms'); const fr = () => p.evaluate('__app.r.frame ?? __app.r.frames ?? __app.r.time'); const a = await fr(), t1 = Date.now(), SEC = +(process.env.SEC || 20);
  await p.waitForTimeout(SEC * 500); await p.mouse.move(+w / 2, +h / 2); await p.mouse.down(); await p.mouse.move(+w / 2 + 60, +h / 2 + 10, { steps: 4 }); await p.mouse.up(); await p.mouse.wheel(0, 120); await p.waitForTimeout(SEC * 500); const c = await fr();
  console.log('進んだ量（コマ数または秒）', (c - a).toFixed(2), '経過', ((Date.now() - t1) / 1000).toFixed(1), '秒', '動的品質', JSON.stringify(await p.evaluate('({scale:__app.r.q.scale,dens:__app.r.q.dens,petals:__app.r.q.petals,ms:__app.r.ema||null})')));
  console.log('エラー数', errs, 'WebGPUエラー', JSON.stringify(await p.evaluate('__app.errors().length'))); clearTimeout(kill); await b.close(); process.exit(errs ? 1 : 0);
})().catch((e) => { console.log('ERR', String(e.stack || e).slice(0, 600)); process.exit(1); });
