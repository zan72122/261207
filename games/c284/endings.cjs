// Exercise all three finales via the buttons' keyboard activation path.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1194, height: 834 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack));
    await page.addInitScript(() => (window.requestAnimationFrame = (fn) => (window.step = fn)));
    await page.goto('http://127.0.0.1:3174/', { timeout: 90000 });
    for (const [n, ending] of [
      [0, 'GARDEN'],
      [1, 'RAINBOW'],
      [21, 'STORM_PARTY'],
    ]) {
      const result = await page.evaluate((mistakes) => {
        const old = render.render;
        render.render = function (sc, c) {
          if (sc !== scene) old.call(render, sc, c);
        };
        function frames(n) {
          for (let i = 0; i < n; i++) {
            window.step(before + 125);
            framesCount = 0;
          }
        }
        if (day.phase === 'FINALE') next.click();
        frames(3);
        for (let i = 0; i < 21; i++) {
          const goal = day.guests[day.active].want;
          const n = i < mistakes ? (goal === 1 ? 3 : 1) : goal;
          document.querySelector('.floor[data-n="' + n + '"]').click();
          frames(15);
          if (day.phase !== 'LANDED') throw Error('No arrival for guest ' + i);
          next.click();
          frames(8);
        }
        render.render = old;
        frames(1);
        return {
          ending: day.ending,
          flowers: garden.children.length,
          clouds: roof.children.length,
          garland: garland.visible,
          rainbow: rainbow.visible,
          hasPrint: pin.visible && printMaterial.map.image.width === 256,
          calls: render.info.render.calls,
          triangles: render.info.render.triangles,
        };
      }, n);
      console.log(result);
      assert.equal(result.ending, ending);
      assert.equal(result.flowers, 21 - n);
      assert.equal(result.clouds, n);
      assert.equal(result.garland, n === 0);
      assert.equal(result.rainbow, n === 1);
      assert.equal(result.hasPrint, n > 0);
      await page.screenshot({
        path: 'shots/' + ending.toLowerCase().replace('_', '-') + '.png',
        timeout: 90000,
      });
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
