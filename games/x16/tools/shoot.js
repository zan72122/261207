// スクリーンショットを撮る： node games/x16/tools/shoot.js
// （Playwright が必要。画面には何も足さず、ふつうに操作して撮る）
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const OUT = path.join(ROOT, 'shots');

async function waitMode(p, m) {
  for (let t = 0; t < 100; t++) {
    if ((await p.evaluate(() => window.__x16.G.mode)) === m) return;
    await p.waitForTimeout(150);
  }
}
async function drawCat(p, i, side, shotDuring) {
  await waitMode(p, 'wide');
  const k = await p.evaluate((i) => window.__x16.kidScreen(i), i);
  await p.mouse.click(k.x, k.y);
  await waitMode(p, 'draw');
  await p.waitForTimeout(300);
  for (let s = 0; s < 3; s++) {
    const a = await p.evaluate(([i, s, side]) => window.__x16.headScreen(i, side * 26, 21 + s * 11), [i, s, side]);
    const c = await p.evaluate(([i, s, side]) => window.__x16.headScreen(i, side * 70, 12 + s * 20), [i, s, side]);
    await p.mouse.move(a.x, a.y); await p.mouse.down();
    for (let q = 1; q <= 10; q++) {
      await p.mouse.move(a.x + (c.x - a.x) * q / 10, a.y + (c.y - a.y) * q / 10 + Math.sin(q * 1.3) * 3);
      await p.waitForTimeout(18);
    }
    if (shotDuring && s === 2) await shotDuring();
    await p.mouse.up();
    await p.waitForTimeout(350);
  }
}

(async () => {
  const b = await chromium.launch();
  // 横（タブレット）
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  await p.goto(URL);
  await p.waitForTimeout(2200);
  await p.screenshot({ path: path.join(OUT, '01_morning_before.jpg'), type: 'jpeg', quality: 88 });
  await drawCat(p, 2, 1, async () => { await p.screenshot({ path: path.join(OUT, '02_drawing_whiskers.jpg'), type: 'jpeg', quality: 88 }); });
  await p.waitForTimeout(3300);
  await p.screenshot({ path: path.join(OUT, '03_becomes_cat.jpg'), type: 'jpeg', quality: 88 });
  await waitMode(p, 'event');
  await p.waitForTimeout(4600);
  await p.screenshot({ path: path.join(OUT, '04_big_change_after.jpg'), type: 'jpeg', quality: 88 });
  await drawCat(p, 1, -1);
  await drawCat(p, 3, 1);
  await waitMode(p, 'wide');
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(OUT, '05_three_cats.jpg'), type: 'jpeg', quality: 88 });
  await drawCat(p, 0, 1);
  await drawCat(p, 4, -1);
  await waitMode(p, 'wide');
  await p.waitForTimeout(7000);
  await p.screenshot({ path: path.join(OUT, '06_finale.jpg'), type: 'jpeg', quality: 88 });
  await p.close();
  // 縦（スマホ）
  const q = await b.newPage({ viewport: { width: 430, height: 860 }, deviceScaleFactor: 2 });
  await q.goto(URL);
  await q.waitForTimeout(1500);
  await q.screenshot({ path: path.join(OUT, '07_portrait_before.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
})();
