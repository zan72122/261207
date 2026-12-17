// 納品用スクリーンショット（iPad Pro 11" 2020 横 = 1194x834, 2倍）
// 使い方（リポジトリのルートで）: node games/d03/tools/shots.js
// 実際の操作（マウス=指）で進め、時間を早送りしない。finale だけ途中から始める。
const { chromium } = require('playwright');
const path = require('path');

const OUT = path.resolve(__dirname, '../shots');
const URL = 'file://' + path.resolve(__dirname, '../index.html');

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  const mk = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, deviceScaleFactor: 2, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    return { ctx, page };
  };
  const st = (page) => page.evaluate(() => window.__osi.state());
  const waitFor = async (page, pred, ms = 60000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (pred(await st(page))) return true; await page.waitForTimeout(100); }
    return false;
  };
  const shot = async (page, name) => { await page.screenshot({ path: path.join(OUT, name) }); console.log(name, JSON.stringify(await st(page))); };

  // ---- 1〜3：はじめから、ふつうに遊ぶ
  {
    const { ctx, page } = await mk();
    await page.goto(URL);
    await page.evaluate(() => { localStorage.clear(); window.__osi.resetGifts(); });
    await page.reload();
    await page.waitForTimeout(2000);
    // 指のヒントが動いている途中で撮る
    const ph = await page.evaluate(() => window.__osi.G.t % 2.8);
    await page.waitForTimeout(((1.3 - ph + 2.8) % 2.8) * 1000);
    await shot(page, '01_initial.png');
    const L = await page.evaluate(() => ({ seam: __osi.L.seam, hy: __osi.L.handleY, dx: __osi.L.handleDx }));
    // 右の襖の引手に指をかけて、そろそろ右へ
    let x = L.seam + L.dx, y = L.hy;
    await page.mouse.move(x, y); await page.mouse.down();
    for (let i = 0; i < 28; i++) { x += 5; await page.mouse.move(x, y + Math.sin(i) * 1.5); await page.waitForTimeout(30); }
    await waitFor(page, (s) => s.pv > 0.5);
    await shot(page, '02_operating.png');
    await waitFor(page, (s) => s.pv > 0.86);
    await shot(page, '02b_operating_near.png');
    await page.mouse.up();
    await waitFor(page, (s) => s.mode === 'climax');
    await page.waitForTimeout(450);
    await shot(page, '02c_climax_stare.png');
    await waitFor(page, (s) => s.mode === 'play' && s.gifts === 1);
    await page.waitForTimeout(1800);
    await shot(page, '03_changed.png');
    await ctx.close();
  }
  // ---- 3b：おくりものが5つになると、押し入れが明るくひらく
  {
    const { ctx, page } = await mk();
    await page.goto(URL);
    await page.evaluate(() => { localStorage.setItem('oshiire1mm.gifts', '4'); });
    await page.reload();
    await page.waitForTimeout(1000);
    const L = await page.evaluate(() => ({ seam: __osi.L.seam, hy: __osi.L.handleY, dx: __osi.L.handleDx }));
    let x = L.seam - L.dx, y = L.hy;
    await page.mouse.move(x, y); await page.mouse.down();
    for (let i = 0; i < 40; i++) { x -= 6; await page.mouse.move(x, y); await page.waitForTimeout(25); }
    await page.mouse.up();
    await waitFor(page, (s) => s.mode === 'finale', 90000);
    await page.waitForTimeout(5200);
    await shot(page, '03b_changed_finale.png');
    await ctx.close();
  }
  // ---- 4：さわらずに置いておく → うさぎは眠り、襖がひとりでに1ミリ…
  {
    const { ctx, page } = await mk();
    await page.goto(URL);
    await page.evaluate(() => { localStorage.setItem('oshiire1mm.gifts', '2'); });
    await page.reload();
    await page.mouse.click(1194 / 2 + 150, 300); // 一度だけノック（音を起こす）。あとは放置
    await waitFor(page, (s) => s.mode === 'peek' && s.idle > 24, 120000);
    await page.waitForTimeout(2300);
    await shot(page, '04_idle.png');
    await ctx.close();
  }
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
  await browser.close();
})();
