// From games/c230 with an HTTP server on port 4230. Requires Playwright and Chromium.
// Use the actual canvas, touch events, and decisions. No direct gameplay state writes.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const W = +process.env.W || 1194,
  H = +process.env.H || 834;
const L = [475, 666],
  R = [719, 666],
  YES = [234, 676],
  NO = [960, 676];
const point = ([x, y]) => [Math.round((x * W) / 1194), Math.round((y * H) / 834)];
const traces = [];
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: W, height: H },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: +process.env.DPR || 1,
    });
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text());
    });
    const session = await page.context().newCDPSession(page);
    const touch = (type, pos) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: pos ? [{ x: pos[0], y: pos[1], id: 1 }] : [],
      });
    const slide = async (start, end, release = true) => {
      const [x, y] = point(start),
        [u, v] = point(end);
      await touch('touchStart', [x, y]);
      await touch('touchMove', [Math.round(0.7 * x + 0.3 * u), Math.round(0.7 * y + 0.3 * v)]);
      await touch('touchMove', [u, v]);
      if (release) await touch('touchEnd');
    };
    const tap = (pos) => page.touchscreen.tap(...point(pos));
    const decision = async (p, q) => {
      await tap(p);
      await tap(q);
    };
    const read = () =>
      page.evaluate(() => ({
        id: state.id,
        sky: state.weather,
        water: state.water,
        crop: state.crop,
        next: tickets.map((a) => a.w.id),
        miracles: miracles.children.map((a) => a.name),
        no: pile.map((a) => a.w.id),
        round: state.round,
        album,
        done: state.done,
      }));
    const snap = async (name) => {
      if (process.env.NOSHOTS) return;
      await page.screenshot({ path: 'shots/' + name + '.png', timeout: 90000 });
      console.log('shot', name);
    };
    const check = async (id, record = false) => {
      const row = await read();
      if (record) traces.push(row);
      console.log(JSON.stringify(row));
      assert.equal(row.id, id);
      assert.equal(row.no.length + row.miracles.length + row.next.length, Math.min(12, 2 * (row.round + 1)));
    };
    // Step the browser clock between captures so the decorative motion is reproducible.
    await page.clock.install({ time: new Date('2026-01-01T09:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T09:00:02Z'));
    const frames = async (n = 1) => {
      for (let i = 0; i < n; i++) await page.clock.fastForward(120);
    };
    const start = async () => {
      await page.goto('http://127.0.0.1:4230/');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => ready, null, { polling: 100, timeout: 30000 });
      await frames(1);
    };
    const run = process.argv[2] || 'ABC';
    if (run.includes('A')) {
      await start();
      await snap('03-opening');
      await slide(L, [361, 568], false);
      await frames();
      await snap('04-drag');
      await touch('touchEnd');
      await check('AT_WINDOW');
      await slide(L, YES);
      await check('GRANTED_BLOOM');
      await slide(R, YES);
      await check('LOCKED');
      await frames(5);
      await snap('05-limited');
      await slide(R, NO);
      await check('KEPT_BLOOM', true);
      await decision(R, YES);
      await decision(L, NO);
      await check('KEPT_POND');
      await frames(5);
      await snap('06-wedding');
      await decision(L, YES);
      await decision(R, NO);
      await check('KEPT_VOWS');
      await frames(5);
      await snap('07-sun');
      await decision(R, YES);
      await decision(L, NO);
      await check('KEPT_WELL');
      await decision(R, YES);
      await decision(L, NO);
      await check('KEPT_FERRY');
      await frames(5);
      await snap('08-village');
      await decision(L, YES);
      await decision(R, NO);
      await check('FESTIVAL');
      await frames(5);
      await snap('09-festival');
      await tap([1134, 655]);
      assert.equal((await read()).album, 5);
      await slide(R, L);
      assert.equal((await read()).album, 4);
      await frames();
      await snap('10-stack');
      await tap(L);
      await tap([497, 667]);
      assert.equal((await read()).album, 6);
      await tap(R);
      await tap([597, 675]);
      await check('AT_WINDOW');
      await tap([1134, 57]);
      await frames(6);
      const before = await page.evaluate(() => eye.position.toArray());
      await slide([782, 423], [633, 516]);
      await frames(4);
      const after = await page.evaluate(() => eye.position.toArray());
      console.log('camera', before, after);
      assert.notDeepEqual(before, after);
      await snap('11-orbit');
    }
    if (run.includes('B')) {
      await start();
      await slide(R, YES);
      await slide(L, NO);
      await check('KEPT_BOOTS', true);
      await frames(5);
      await snap('12-rain');
      await decision(R, YES);
      await decision(L, NO);
      await decision(R, YES);
      await decision(L, NO);
      await check('KEPT_GRAIN');
      await frames(5);
      await snap('13-grain');
      await decision(L, YES);
      await decision(R, NO);
      await decision(R, YES);
      await decision(L, NO);
      await decision(R, YES);
      await decision(L, NO);
      await check('GREEN_VILLAGE');
      await frames(5);
      await snap('14-garden');
    }
    if (run.includes('C')) {
      await start();
      await slide(L, NO);
      await slide(R, NO);
      await check('NO_GIFT', true);
      assert.deepEqual((await read()).next, ['starfall', 'pin']);
      await frames(5);
      await snap('15-cloud');
      for (let i = 1; i < 6; i++) {
        await decision(L, NO);
        await decision(R, NO);
      }
      await check('SILENT_VILLAGE');
      const prev = await read();
      await frames(5);
      await page.clock.fastForward(60000);
      assert.deepEqual(await read(), prev);
      await snap('16-no-gift');
    }
    if (run.includes('X')) {
      for (const [left, right, id, sky, water, crop, next, terminal] of [
        [YES, NO, 'KEPT_BLOOM', 'sun', 0, 1, ['carp', 'pond'], 'FESTIVAL'],
        [NO, YES, 'KEPT_BOOTS', 'rain', 5, 4, ['laundry', 'pin'], 'GREEN_VILLAGE'],
        [NO, NO, 'NO_GIFT', 'cloud', 1, 1, ['starfall', 'pin'], 'SILENT_VILLAGE'],
      ]) {
        await start();
        await page.evaluate(() => {
          window.inputLog = [];
          for (let type of ['pointerdown', 'pointerup'])
            canvas.addEventListener(type, (e) =>
              inputLog.push([e.type, e.clientX, e.clientY, e.pointerType])
            );
        });
        await slide(L, left);
        await slide(R, right);
        await check(id, true);
        const rec = await page.evaluate(() => inputLog);
        console.log('inputs', JSON.stringify(rec));
        assert.deepEqual(
          rec.map((r) => r.slice(1)),
          [L, left, R, right].map((p) => [...point(p), 'touch'])
        );
        const result = await read();
        assert.deepEqual([result.sky, result.water, result.crop, result.next], [sky, water, crop, next]);
        // A second contrast test on the same final pair.
        await start();
        for (const winner of [L, R, L, R, R]) {
          await decision(winner, YES);
          await decision(winner === L ? R : L, NO);
        }
        assert.deepEqual((await read()).next, ['fireworks', 'terraces']);
        await slide(L, left);
        await slide(R, right);
        await check(terminal);
        const stable = await read();
        await page.clock.fastForward(60000);
        assert.deepEqual(await read(), stable);
      }
    }
    if (run.includes('E')) {
      for (const path of [
        [null, 'starfall', 'vows', 'mill', 'wheel', 'tree'],
        ['bloom', 'carp', 'vows', 'mill', 'parade', 'lantern'],
        ['boots', 'laundry', 'grain', 'market', 'reap', 'tree'],
      ]) {
        await start();
        for (const winner of path) {
          const options = (await read()).next;
          assert.ok(!winner || options.includes(winner));
          await decision(L, options[0] === winner ? YES : NO);
          await decision(R, options[1] === winner ? YES : NO);
        }
        await frames();
        const end = await read();
        assert.equal(end.done, true);
        assert.deepEqual(end.miracles, path.filter(Boolean));
        console.log('extra', end.miracles);
      }
    }
    if (run.includes('T')) {
      await start();
      await snap('17-large');
      await slide(L, YES);
      await slide(R, NO);
      await check('KEPT_BLOOM');
      await decision(R, YES);
      await decision(L, NO);
      await check('KEPT_POND');
    }
    assert.deepEqual(errors, []);
    console.log('PASS', W, H, run);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
