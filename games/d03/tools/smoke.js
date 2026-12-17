// 動作確認用：ページを開いて、いくつかの状態をスクリーンショットする（scratch に保存）
// 使い方: node games/d03/tools/smoke.js <outdir> [scenario]
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const out = process.argv[2] || '.';
  const scen = process.argv[3] || 'basic';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  await page.goto(url);
  await page.evaluate(() => { localStorage.clear(); window.__osi.resetGifts(); });
  await page.waitForTimeout(2000);
  const shot = async (n) => { await page.screenshot({ path: path.join(out, n + '.png') }); console.log('shot', n, JSON.stringify(await page.evaluate(() => window.__osi.state()))); };
  await shot('a_initial');
  if (scen === 'basic') {
    // 右の襖をドラッグ
    const L = await page.evaluate(() => ({ seam: window.__osi.L.seam, hy: window.__osi.L.handleY, dx: window.__osi.L.handleDx }));
    let x = L.seam + L.dx, y = L.hy;
    await page.mouse.move(x, y); await page.mouse.down();
    for (let i = 0; i < 30; i++) { x += 5; await page.mouse.move(x, y); await page.waitForTimeout(16); }
    await page.waitForTimeout(500);
    await shot('b_open_small');
    await page.waitForTimeout(6000);
    await shot('c_open_6s');
    await page.waitForTimeout(4000);
    await shot('d_open_10s');
    await page.mouse.up();
    // ひらきっぱなしで待つ → クライマックス
    for (let i = 0; i < 40; i++) {
      const st = await page.evaluate(() => window.__osi.state());
      if (st.mode === 'climax') break;
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(600);
    await shot('e_climax_stare');
    await page.waitForTimeout(1400);
    await shot('f_climax_slam');
    await page.waitForTimeout(3000);
    await shot('g_gift_out');
    await page.waitForTimeout(2500);
    await shot('h_after');
  }
  if (scen === 'finale') {
    await page.evaluate(() => { localStorage.setItem('oshiire1mm.gifts', '4'); });
    await page.reload(); await page.waitForTimeout(1200);
    await page.evaluate(() => { window.__osi.open('R', 40); window.__osi.setP(0.97); });
    for (let i = 0; i < 40; i++) { const st = await page.evaluate(() => window.__osi.state()); if (st.mode === 'finale') break; await page.waitForTimeout(500); }
    await page.waitForTimeout(1500); await shot('f1_finale_opening');
    await page.waitForTimeout(3000); await shot('f2_finale_open');
    await page.mouse.click(600, 400);
    await page.waitForTimeout(1000); await shot('f3_finale_closing');
    await page.waitForTimeout(3500); await shot('f4_after_finale');
  }
  if (scen === 'wide') {
    await page.evaluate(() => { window.__osi.open('R', 260); window.__osi.open('L', 160); window.__osi.setP(0.35); window.__osi.T.p = 0.35; });
    await page.waitForTimeout(2500); await shot('w1_wide_far');
    await page.evaluate(() => { window.__osi.setP(0.62); });
    await page.waitForTimeout(1500); await shot('w2_wide_mid');
    await page.evaluate(() => { window.__osi.setP(0.9); });
    await page.waitForTimeout(1500); await shot('w3_wide_near');
  }
  if (scen === 'upper') {
    await page.evaluate(() => { window.__osi.T.level = 'upper'; window.__osi.open('R', 60); window.__osi.setP(0.5); });
    await page.waitForTimeout(1500); await shot('u1_upper_mid');
    await page.evaluate(() => { window.__osi.setP(0.85); });
    await page.waitForTimeout(1500); await shot('u2_upper_near');
  }
  if (scen === 'knock') {
    await page.evaluate(() => { window.__osi.setP(0.5); });
    await page.mouse.click(700, 300); await page.waitForTimeout(150); await shot('k1_tap');
    await page.mouse.click(700, 300); await page.waitForTimeout(1300); await shot('k2_reply');
  }
  if (scen === 'peek') {
    for (let i = 0; i < 120; i++) { const st = await page.evaluate(() => window.__osi.state()); if (st.mode === 'peek') break; await page.waitForTimeout(500); }
    await page.waitForTimeout(2600); await shot('p1_peek');
    for (let i = 0; i < 40; i++) { const st = await page.evaluate(() => window.__osi.state()); if (st.mode !== 'peek') break; await page.waitForTimeout(500); }
    for (let i = 0; i < 120; i++) { const st = await page.evaluate(() => window.__osi.state()); if (st.mode === 'peek') break; await page.waitForTimeout(500); }
    await page.waitForTimeout(2600); await shot('p2_peek_sleep');
  }
  console.log(errs.join('\n') || 'no errors');
  await browser.close();
})();
