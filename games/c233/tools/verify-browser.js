// 実ブラウザ検証：CDP の touch イベントで部品をドラッグ／タップし、到達状態と構造変化を記録する。
// 使い方：games/c233 で `python3 -m http.server 8233` を立て、`node tools/verify-browser.js <出力dir>`。
// 時間だけは __c233.step で早送りする（ソフトウェア描画だと実時間が遅いため）。入力はすべて実タッチ。
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'shots';
const ONLY = process.argv[3] || 'all'; // all | trio | extra | journey | ipad
const on = k => ONLY === 'all' || ONLY === k;
const URL = 'http://localhost:8233/index.html';
const VIEW = { width: 1194, height: 834 }; // iPad Pro 11" (2020) 横

async function open(b, query, view) {
  const ctx = await b.newContext({ viewport: view || VIEW, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL + (query || ''));
  await p.waitForFunction(() => window.__c233, null, { timeout: 30000 });
  await p.waitForTimeout(3000);
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const T = {
    async drag(a, c, steps = 16) {
      await touch('touchStart', [{ x: a.x, y: a.y, id: 1 }]);
      for (let i = 1; i <= steps; i++) { const u = i / steps; await touch('touchMove', [{ x: a.x + (c.x - a.x) * u, y: a.y + (c.y - a.y) * u, id: 1 }]); await p.waitForTimeout(16); }
      await touch('touchEnd', []); await p.waitForTimeout(150);
    },
    async tap(a) { await touch('touchStart', [{ x: a.x, y: a.y, id: 2 }]); await p.waitForTimeout(50); await touch('touchEnd', []); await p.waitForTimeout(180); }
  };
  const H = {
    st: () => p.evaluate(() => __c233.state()),
    cell: (x, z, y) => p.evaluate(a => __c233.cellToScreen(a[0], a[1], a[2]), [x, z, y || 0]),
    tile: k => p.evaluate(k => __c233.tileRect(k), k),
    btn: sel => p.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel),
    adv: sec => p.evaluate(s => { __c233.pause(true); __c233.step(s, 1 / 30); __c233.pause(false); }, sec),
    async place(kind, x, z, taps) {
      const from = await H.tile(kind), to = await H.cell(x, z);
      await T.drag(from, to);
      for (let i = 0; i < (taps || 0); i++) await T.tap(await H.cell(x, z, 0.35));
      return { from, to };
    },
    async play() { await T.tap(await H.btn('.buttons .btn.big')); },
    async toResult() {
      for (let i = 0; i < 60; i++) { await H.adv(1); const s = await H.st(); if (s.mode === 'result') break; }
      await p.waitForTimeout(1700); await H.adv(1.2); await p.waitForTimeout(200);
      return H.st();
    },
    async settle() { let prev = null; for (let i = 0; i < 20; i++) { await H.adv(1); const c = (await H.st()).camera; if (prev && Math.abs(c.x - prev.x) + Math.abs(c.y - prev.y) + Math.abs(c.z - prev.z) < 0.01) break; prev = c; } await p.waitForTimeout(300); },
    shot: name => p.screenshot({ path: OUT + '/' + name })
  };
  return { ctx, p, T, H, errs };
}

const log = [];
function rec(o) { log.push(o); console.log(JSON.stringify(o)); }
const pick = s => ({ outcome: s.outcome, steps: s.steps, fired: s.fired.join('>'), trash: s.trash, foul: s.foul, litter: s.litter, heap: s.heap, records: s.records, resultShown: s.resultShown, nextButton: s.buttons.next, placements: s.placements });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

  // ---- 対照トレース：同じ盤面・同じ球、置く列 x だけを変える（実タッチのドラッグ） ----
  if (on('trio')) for (const [x, file] of [[10, '03-trio-x10-MISS.png'], [12, '04-trio-x12-HAT_ON.png'], [14, '05-trio-x14-FIZZLE.png']]) {
    const { ctx, H, errs } = await open(b, '');
    const before = pick(await H.st());
    const d = await H.place('ball', x, 8, 0);
    const placed = (await H.st()).placements;
    await H.play();
    const s = await H.toResult();
    await H.shot(file);
    await H.adv(30); const h = await H.st(); // 結果の後さらに30秒進めても状態が変わらないか
    rec({ case: 'trio', hold30s: { outcome: h.outcome, trash: h.trash, mode: h.mode }, input: { kind: 'ball', cell: [x, 8], dropPx: [Math.round(d.to.x), Math.round(d.to.y)], fromTilePx: [Math.round(d.from.x), Math.round(d.from.y)] }, placed, before: { litter: before.litter, heap: before.heap, records: before.records }, after: pick(s), shot: file, errors: errs });
    await ctx.close();
  }

  // ---- 補足例：反則・人違い（Stage1）と 段数不足（Stage3） ----
  const extra = [
    { name: '06-FOUL.png', q: '', parts: [['ball', 11, 8, 0], ['domino', 11, 2, 1]] },
    { name: '07-WRONG_HEAD.png', q: '', parts: [['ball', 13, 8, 0], ['domino', 13, 4, 3]] },
    { name: '08-HAT_SHORT-s3.png', q: '?stage=3', parts: [['can', 6, 8, 1], ['ball', 9, 8, 1], ['alarm', 1, 0, 1], ['skate', 6, 1, 2]] }
  ];
  if (on('extra')) for (const c of extra) {
    const { ctx, H, errs } = await open(b, c.q);
    for (const [k, x, z, t] of c.parts) await H.place(k, x, z, t);
    const placed = (await H.st()).placements;
    await H.play();
    const s = await H.toResult();
    await H.shot(c.name);
    rec({ case: 'extra', placed, after: pick(s), shot: c.name, errors: errs });
    await ctx.close();
  }

  // ---- 通し：Stage1 失敗→やり直し→成功→Stage2 成功→Stage3 成功（蓄積の確認） ----
  if (on('journey')) {
    const { ctx, p, T, H, errs } = await open(b, '');
    const seq = [];
    await H.place('ball', 10, 8, 0); await H.play();
    let s = await H.toResult(); seq.push(['s1 run1', pick(s)]);
    await T.tap(await H.btn('.rbtns .btn:nth-child(2)')); await H.adv(3); await p.waitForTimeout(300);
    s = await H.st(); seq.push(['s1 retry', pick(s)]);
    await T.drag(await H.cell(10, 8, 0.35), await H.cell(12, 8)); // 置いた球を動かす
    await H.play(); s = await H.toResult(); seq.push(['s1 run2', pick(s)]);
    await T.tap(await H.btn('.rbtns .btn:nth-child(1)')); await H.settle();
    s = await H.st(); seq.push(['s2 loaded', pick(s)]);
    await H.shot('09-stage2-edit.png');
    await H.place('bucket', 7, 8, 1); await H.place('ball', 9, 8, 1);
    seq.push(['s2 placed', pick(await H.st())]);
    await H.play(); s = await H.toResult(); seq.push(['s2 run', pick(s)]);
    await H.shot('10-stage2-HAT_ON.png');
    await T.tap(await H.btn('.rbtns .btn:nth-child(1)')); await H.settle();
    s = await H.st(); seq.push(['s3 loaded', pick(s)]);
    await H.shot('11-stage3-edit.png');
    await H.place('bucket', 2, 0, 2); await H.place('can', 7, 8, 1); await H.place('ball', 9, 8, 1);
    seq.push(['s3 placed', pick(await H.st())]);
    await H.play();
    // 大連鎖の途中を1枚
    for (let i = 0; i < 6; i++) await H.adv(1);
    await p.waitForTimeout(200); await H.shot('12-stage3-chain-midway.png');
    s = await H.toResult(); seq.push(['s3 run', pick(s)]);
    await H.shot('13-stage3-HAT_ON.png');
    // 記録の掲示板を見る（カメラを掲示板側へ1本指ドラッグで回す）
    await T.tap(await H.btn('.rbtns .btn:nth-child(2)')); await H.adv(3); await p.waitForTimeout(300);
    s = await H.st(); seq.push(['s3 retry (heap sweep)', pick(s)]);
    const c0 = { x: 600, y: 300 };
    await T.drag(c0, { x: 860, y: 230 }, 20); await H.adv(1.5); await p.waitForTimeout(200);
    await H.shot('14-board-after-drag.png');
    s = await H.st(); seq.push(['camera after drag', { camera: s.camera }]);
    rec({ case: 'journey', seq, errors: errs });
    await ctx.close();
  }

  // ---- iPad Pro 12.9" 横 ----
  if (on('ipad')) {
    const { ctx, H } = await open(b, '?stage=3', { width: 1366, height: 1024 });
    await H.shot('15-ipad129-stage3.png');
    await ctx.close();
  }
  fs.writeFileSync(OUT + '/verify-log.json', JSON.stringify(log, null, 1));
  await b.close();
})();
