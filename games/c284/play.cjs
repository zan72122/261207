const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1194, height: 834 }, hasTouch: true });
  const errors = [];
  console.log('Chromium', browser.version());
  page.on('pageerror', (e) => {
    errors.push(e.stack);
    console.error(e.stack);
  });
  page.on('console', (m) => console.log(m.text()));
  await page.addInitScript(() => {
    window.requestAnimationFrame = (fn) => {
      window.step = fn;
      return 1;
    };
  });
  await page.goto('http://127.0.0.1:3174/');
  const prop = (expr) => page.evaluate(expr);
  // Step the game's real frame function. Skip GPU submission only between inspected frames.
  async function frames(n, paint = false) {
    await page.evaluate(
      ({ n, paint }) => {
        const old = render.render;
        render.render = function (sc, c) {
          if (sc !== scene) old.call(render, sc, c);
        };
        for (let i = 0; i < n; i++) {
          if (paint && i === n - 1) render.render = old;
          window.step(before + 125);
          framesCount = 0;
        }
        render.render = old;
      },
      { n, paint },
    );
  }
  async function shot(name, n = 2) {
    console.time(name);
    await frames(n, true);
    console.log(
      name,
      await prop(
        'JSON.stringify([day.phase,day.stage,day.result?.state,day.reaction,day.clouds.length,day.flowers.length,render.info.render,render.info.memory])',
      ),
    );
    await page.screenshot({ path: 'shots/' + name + '.png', timeout: 90000 });
    console.timeEnd(name);
  }
  const tap = async (sel) => {
    let [x, y] = await center(sel);
    await page.touchscreen.tap(x, y);
    return [x, y];
  };
  const center = async (sel) => {
    let b = await page.locator(sel).boundingBox();
    assert.ok(b, sel);
    return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)];
  };
  const floor = (n) => '.floor[data-n="' + n + '"]';
  async function drag(from, to) {
    let cdp = await page.context().newCDPSession(page);
    let [x, y] = await center(from),
      [X, Y] = await center(to);
    const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    await send('touchStart', [{ x, y }]);
    await send('touchMove', [{ x: (x + X) / 2, y: (y + Y) / 2 }]);
    await send('touchMove', [{ x: X, y: Y }]);
    await send('touchEnd', []);
    return [X, Y];
  }
  async function choose(num, from = null) {
    let pt = await (from ? drag(from, floor(num)) : tap(floor(num)));
    assert.equal(await prop('day.target'), num);
    console.log('input', num, pt.join(','), await prop('day.active'));
    await frames(15);
    assert.equal(await prop('day.phase'), 'LANDED');
    assert.equal(await prop('day.result.floor'), num);
    assert.equal(await prop('!!actors[day.active].hat'), await prop("day.result.state!=='BLOOM'"));
  }
  const next = async () => {
    await tap('#next');
    await frames(9);
    assert.notEqual(
      await prop('day.phase'),
      'LANDED',
      await prop('JSON.stringify([day.phase,gesture,next.hidden,panel.hidden])'),
    );
  };
  if (!process.argv.includes('--late')) {
    await shot('opening', 5);
    await drag('.bubble', '#logo');
    assert.equal(await prop('day.phase'), 'CHOOSING');
    await choose(2, '.bubble');
    await shot('bloom');
    assert.equal(await prop('day.result.state'), 'BLOOM');
    await next();
    assert.equal(await prop('actors[0].react'), 'FLOWER');
    await shot('flower');
    await page.reload();
    await frames(4);
    await choose(3);
    await shot('cupcake');
    assert.equal(await prop('day.result.state'), 'CUPCAKE');
    await next();
    assert.equal(await prop('actors[0].react'), 'SWEET');
    await shot('sweet');
    await page.reload();
    assert.equal(await prop('photos.length'), 1);
    await page.evaluate(() => localStorage.removeItem(storageKey));
    await page.reload();
  }
  await frames(5);

  await choose(1);
  if (!process.argv.includes('--late')) await shot('fish');
  assert.equal(await prop('day.result.state'), 'FISH');
  await next();
  assert.equal(await prop('actors[0].react'), 'SPLASH');
  if (!process.argv.includes('--late')) await shot('umbrella');
  await choose(3, '.bubble');
  await next();
  await tap(floor(1));
  await frames(3);
  assert.equal(await prop('day.phase'), 'RIDING');
  await choose(2);
  await next();
  await shot('pair');
  await choose(3, '.bubble[data-i="1"]');
  assert.equal(await prop('day.result.id'), 4);
  await shot('double');
  await next();
  await choose(4);
  await next();
  for (let i = 0; i < 4; i++) {
    await choose([5, 6, 4, 3][i]);
    await next();
  }
  await frames(3);
  for (let i = 0; i < 20 && !(await prop('sin((elapsed+.125)*7)>.06')); i++) await frames(1);
  await shot('thunder', 1);
  assert.ok(await prop('bolts.visible&&rain.visible'));
  await frames(34);
  await shot('ten');
  await page.setViewportSize({ width: 1366, height: 1024 });
  await frames(4);
  await shot('large');
  await choose(10, '.bubble[data-i="1"]');
  await shot('crown');
  await next();
  await choose(7);
  await next();
  for (let i = 0; i < 10; i++) {
    await choose([8, 9, 10, 1, 4, 5, 8, 9, 10, 2][i]);
    await next();
  }
  await shot('storm-party');
  assert.equal(await prop('day.ending'), 'STORM_PARTY');
  await page.setViewportSize({ width: 1194, height: 834 });
  await frames(2, true);

  await tap('#album');
  await page.screenshot({ path: 'shots/album.png' });
  await tap('#prev');
  assert.equal(await prop('page'), 0);
  await tap('.frame:first-child');
  assert.equal(await prop('zoom'), 0);
  await tap('#more');
  assert.equal(await prop('zoom'), 1);
  await tap('.close');
  await next();
  assert.equal(await prop('day.served'), 0);
  assert.deepEqual(errors, []);
  console.log('PASS');
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
