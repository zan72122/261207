// Real-time smoke check. This runs the default animation loop without a virtual clock.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1194, height: 834 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack));
    await page.goto('http://127.0.0.1:3174/', { timeout: 90000 });
    const waitFor = (expr) => page.waitForFunction(expr, undefined, { timeout: 120000, polling: 300 });
    await waitFor('elapsed>0 && render.info.render.frame>1');
    const start = await page.evaluate('cam.position.toArray()');
    await page.touchscreen.tap(1055, 539);
    await waitFor("day.phase==='LANDED' && elapsed-lastLand>0.4");
    const arrival = await page.evaluate('cam.position.toArray()');
    assert.ok(arrival[1] > start[1] + 7);
    assert.equal(await page.evaluate('day.result.state'), 'FISH');
    const r = await page.locator('#next').boundingBox();
    await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await waitFor("day.phase==='CHOOSING' && !returnTrip");
    assert.equal(await page.evaluate('actors[0].react'), 'SPLASH');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ start, arrival, reaction: 'SPLASH', errors }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
