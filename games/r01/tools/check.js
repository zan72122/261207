// ヘッドレスブラウザ確認スクリプト（とれすぎクレーン）
//   node games/r01/tools/check.js
// - iPad Pro 12.9 横相当（1366x1024, タッチ）と iPad Pro 11 横（1194x834）で開く
// - エラー0、放置でも画面が動く、各操作で状態が変わる、を確かめて JSON で出力
// - 代表画面を games/r01/shots/ に保存
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const SHOTS = path.join(ROOT, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { checks: [], errors: [] };
function check(name, ok, detail) { report.checks.push({ name, ok: !!ok, detail }); console.log((ok ? 'OK  ' : 'NG  ') + name + '  ' + JSON.stringify(detail)); }

async function open(browser, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console.error: ' + m.text()); });
  await page.goto(URL);
  await page.waitForFunction(() => window.__game && window.__game.pile > 0);
  return { ctx, page, errs };
}
const st = page => page.evaluate(() => ({ state: __game.state, clawX: Math.round(__game.clawX), targetX: Math.round(__game.targetX), held: __game.held, pile: __game.pile, units: __game.units, onShelf: __game.stats.onShelf, collected: __game.stats.collected, drops: __game.stats.drops, hint: __game.hint, audio: __game.audio }));
const scr = (page, x, y) => page.evaluate(([x, y]) => __game.toScreen(x, y), [x, y]);

(async () => {
  const browser = await chromium.launch();

  // ------------------------------------------------ iPad Pro 12.9 landscape-ish
  const A = await open(browser, { viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = A.page;
  await sleep(2600);
  const s0 = await st(p);
  check('起動：山が満杯・爪は待機・ヒントの手が出る', s0.pile === 46 && s0.state === 'idle' && s0.hint, s0);
  await p.screenshot({ path: path.join(SHOTS, '01_start.png') });

  // idle: the world keeps moving, but nothing is collected by itself
  const i1 = await p.screenshot(); await sleep(700); const i2 = await p.screenshot();
  const idleFree = await p.evaluate(() => { const c0 = __game.stats.collected; __game.fast(20); return __game.stats.collected - c0; });
  check('放置：画面が動き続ける（0.7秒差のスクショが違う）', !i1.equals(i2), { differ: !i1.equals(i2) });
  check('放置20秒：勝手に景品は出ない', idleFree === 0, { collectedWhileIdle: idleFree });
  await p.evaluate(() => __game.render());

  // tap inside the glass -> claw slides there
  let q = await scr(p, 450, 420);
  await p.touchscreen.tap(q.x, q.y); await sleep(900);
  const s1 = await st(p);
  check('ガラスをタップ：爪がその位置へ横移動', s1.targetX === 450 && Math.abs(s1.clawX - 450) <= 2 && s1.audio !== 'none', s1);

  // drag (pointer) -> claw follows
  const a = await scr(p, 420, 400), b = await scr(p, 660, 380);
  await p.mouse.move(a.x, a.y); await p.mouse.down();
  for (let i = 1; i <= 12; i++) { await p.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await sleep(25); }
  await p.mouse.up(); await sleep(700);
  const s2 = await st(p);
  check('ドラッグ：爪がゆびについてくる', Math.abs(s2.clawX - 660) <= 2, s2);

  // lever left
  q = await scr(p, 430 - 40, 880);
  await p.mouse.move(q.x, q.y); await p.mouse.down(); await sleep(450); await p.mouse.up(); await sleep(300);
  const s3 = await st(p);
  check('レバーを左へ：爪が左へ動く', s3.clawX < s2.clawX - 100, { before: s2.clawX, after: s3.clawX });

  // big button -> one full grab cycle
  const before = await st(p);
  q = await scr(p, 624, 894);
  await p.touchscreen.tap(q.x, q.y); await sleep(80);
  const s4 = await st(p);
  check('↓ボタン：爪がおりはじめる', s4.state === 'down', s4);
  await p.waitForFunction(() => __game.state === 'up');
  await sleep(380);
  const s5 = await st(p);
  await p.screenshot({ path: path.join(SHOTS, '02_grab.png') });
  check('掴み：1回で景品が複数まとめて持ち上がる', s5.held >= 7, { held: s5.held });
  await p.waitForFunction(() => __game.state === 'idle' && __game.flyers === 0 && __game.queue === 0, null, { timeout: 15000 });
  await sleep(300);
  const s6 = await st(p);
  check('取り出し口→棚：取れた景品が棚に積まれる', s6.onShelf - before.onShelf >= s5.held, { shelfBefore: before.onShelf, shelfAfter: s6.onShelf, held: s5.held });
  check('補充：山は元の数にもどる', s6.pile === 46, { pile: s6.pile });
  check('掴みのあと爪は元の位置へもどる', Math.abs(s6.clawX - before.clawX) <= 3, { before: before.clawX, after: s6.clawX });

  // swipe down in the glass = drop
  const c = await scr(p, s6.clawX, 300), d = await scr(p, s6.clawX, 520);
  await p.mouse.move(c.x, c.y); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(c.x, c.y + (d.y - c.y) * i / 8); await sleep(20); }
  await p.mouse.up(); await sleep(100);
  const s7 = await st(p);
  check('ガラスの中で下へスワイプ：爪がおりる', s7.state === 'down' || s7.state === 'dig' || s7.state === 'close', s7);
  await p.waitForFunction(() => __game.state === 'idle', null, { timeout: 15000 });

  // tap a prize on the shelf -> it hops
  await sleep(1500);
  const hit = await p.evaluate(() => { const u = __game._units()[0], it = u.items.find(i => i.landed), R = u.rect; return __game.toScreen(R.x + it.x * R.s, R.y + it.y * R.s); });
  await p.touchscreen.tap(hit.x, hit.y); await sleep(60);
  const jumps = await p.evaluate(() => __game._units()[0].items.filter(i => i.jump > 0).length);
  check('棚の景品をタップ：ぴょんと跳ねる', jumps >= 1, { jumping: jumps });

  // many grabs (fast forward) -> shelves keep growing, pile never shrinks
  const long = await p.evaluate(() => {
    const out = []; __game.autoplay(true);
    for (let k = 0; k < 8; k++) {
      __game.fast(40);
      // sample when the claw is back at rest and the refill had a moment (held prizes are not part of the pile)
      __game.autoplay(false); let n = 0; while (__game.state !== 'idle' && n++ < 900) __game.fast(1 / 60); __game.fast(2);
      out.push({ t: (k + 1) * 40, pile: __game.pile, units: __game.units, shelf: __game.stats.onShelf });
      __game.autoplay(true);
    }
    __game.autoplay(false); __game.fast(0.5);
    const a = __game.audit(30);
    return { out, audit: a, stats: { ...__game.stats } };
  });
  const minPileIdle = Math.min(...long.out.map(o => o.pile));
  check('たくさん遊ぶ：棚がどんどん増える', long.out[long.out.length - 1].units >= 4, long.out.map(o => `${o.t}s:棚${o.units}台/${o.shelf}個/山${o.pile}`));
  check('たくさん遊んでも山は減らない（掴みのあと毎回46個にもどる）', minPileIdle >= 46, { minPile: minPileIdle });
  check('1回の掴みの最大数', long.stats.maxGrab >= 14, { maxGrab: long.stats.maxGrab, drops: long.stats.drops, collected: long.stats.collected });
  check('物理：景品が床にめりこまない・ケースの外に出ない', long.audit.floorHit === 0 && long.audit.outside === 0, long.audit);
  await sleep(1600);
  // one more live grab for a lively "collection" shot
  q = await scr(p, 624, 894); await p.touchscreen.tap(q.x, q.y);
  await p.waitForFunction(() => __game.state === 'open'); await sleep(900);
  await p.screenshot({ path: path.join(SHOTS, '03_shelves.png') });
  A.errs.push(...(await p.evaluate(() => window.__errors)));
  check('エラー0（iPad Pro 12.9 相当）', A.errs.length === 0, A.errs);
  await A.ctx.close();

  // ------------------------------------------------ iPad Pro 11 landscape (device preset)
  const B = await open(browser, { ...devices['iPad Pro 11 landscape'] });
  await sleep(1200);
  q = await scr(B.page, 560, 894 - 0); q = await scr(B.page, 624, 894);
  await B.page.touchscreen.tap(q.x, q.y);
  await B.page.waitForFunction(() => __game.state === 'up'); await sleep(300);
  const sb = await st(B.page);
  await B.page.screenshot({ path: path.join(SHOTS, '04_ipad11_grab.png') });
  check('iPad Pro 11 横：ボタンで掴める', sb.held >= 7, sb);
  B.errs.push(...(await B.page.evaluate(() => window.__errors)));
  check('エラー0（iPad Pro 11 横）', B.errs.length === 0, B.errs);
  await B.ctx.close();

  // ------------------------------------------------ portrait: rotate hint only, no errors
  const C = await open(browser, { viewport: { width: 834, height: 1194 }, hasTouch: true });
  await sleep(800);
  C.errs.push(...(await C.page.evaluate(() => window.__errors)));
  check('たて向き：回転のピクトグラムのみ・エラー0', C.errs.length === 0, C.errs);
  await C.ctx.close();

  await browser.close();
  const ng = report.checks.filter(c => !c.ok).length;
  console.log(`\n${report.checks.length - ng}/${report.checks.length} OK`);
  fs.writeFileSync(path.join(__dirname, 'last-check.json'), JSON.stringify(report, null, 2));
  process.exit(ng ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
