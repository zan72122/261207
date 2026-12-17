// でたらめ操作テスト：ランダムなタップ・ドラッグ・放置を続けて、エラーや値の破綻がないか見る
// 使い方: node games/d03/tools/monkey.js [秒数]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const secs = +(process.argv[2] || 90);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '../index.html'));
  await page.evaluate(() => { localStorage.clear(); window.__osi.resetGifts(); });
  const modes = {}; let maxGifts = 0, bad = 0;
  const t0 = Date.now();
  const r = (a, b) => a + Math.random() * (b - a);
  while (Date.now() - t0 < secs * 1000) {
    const a = Math.random();
    if (a < 0.35) { // ドラッグ
      let x = r(250, 950), y = r(100, 640); const dir = Math.random() < 0.65 ? (x > 597 ? 1 : -1) : (x > 597 ? -1 : 1);
      await page.mouse.move(x, y); await page.mouse.down();
      const n = (r(5, 40)) | 0;
      for (let i = 0; i < n; i++) { x += dir * r(2, 14); await page.mouse.move(x, y + r(-2, 2)); await page.waitForTimeout(16); }
      await page.waitForTimeout(r(0, 2500));
      await page.mouse.up();
    } else if (a < 0.6) { // タップ（襖・うさぎ・あかり・おくりもの）
      const pts = [[r(250, 950), r(100, 640)], [188, 760], [74, 700], [r(320, 900), 763]];
      const p = pts[(Math.random() * pts.length) | 0];
      await page.mouse.click(p[0], p[1]);
    } else if (a < 0.75) { // 両手
      await page.touchscreen.tap(r(250, 950), r(100, 640));
    } else { // 放置
      await page.waitForTimeout(r(500, 9000));
    }
    const s = await page.evaluate(() => ({ ...window.__osi.state(), L: window.__osi.D.L.off, R: window.__osi.D.R.off, max: window.__osi.L.maxOff }));
    modes[s.mode] = (modes[s.mode] || 0) + 1; maxGifts = Math.max(maxGifts, s.gifts);
    if (![s.p, s.pv, s.L, s.R].every(Number.isFinite) || s.L < -0.01 || s.R < -0.01 || s.L > s.max + 0.01 || s.R > s.max + 0.01 || s.p < 0 || s.p > 1) { bad++; console.log('BAD', JSON.stringify(s)); }
  }
  console.log('modes seen', JSON.stringify(modes), 'gifts', maxGifts, 'bad', bad);
  console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 10).join('\n') : 'no errors');
  await browser.close();
})();
