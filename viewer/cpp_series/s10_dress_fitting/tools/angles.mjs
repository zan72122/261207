// 操作の確認（マウス: 回転・拡大・移動 / タッチ: 回転・ピンチ・2本指移動）とエラー件数
import { open, close } from './shot.mjs';
const state = p => p.evaluate(() => ({ pos: viewer.camera.position.toArray(), tgt: viewer.controls.target.toArray() }));
const diff = (a, b) => [Math.hypot(...a.pos.map((v, i) => v - b.pos[i])), Math.hypot(...a.tgt.map((v, i) => v - b.tgt[i])), Math.hypot(...a.pos.map((v, i) => v - a.tgt[i])), Math.hypot(...b.pos.map((v, i) => v - b.tgt[i]))];
const report = (name, a, b) => { const [dp, dt, d0, d1] = diff(a, b); console.log(name, `camera moved ${dp.toFixed(3)} / target moved ${dt.toFixed(3)} / distance ${d0.toFixed(2)} -> ${d1.toFixed(2)}`); };
const wait = p => p.waitForTimeout(2500);
{ const { page, errors } = await open({ viewport: { width: 800, height: 450 } });
  await page.evaluate(() => viewer.setDepth(0)); await wait(page);
  const drag = async (button, dx, dy) => { await page.mouse.move(400, 200); await page.mouse.down({ button }); await page.mouse.move(400 + dx, 200 + dy, { steps: 8 }); await page.mouse.up({ button }); await wait(page); };
  let a = await state(page); await drag('left', 120, 20); let b = await state(page); report('mouse rotate', a, b);
  a = b; await page.mouse.move(400, 200); await page.mouse.wheel(0, -400); await wait(page); b = await state(page); report('mouse wheel zoom', a, b);
  a = b; await drag('right', 100, 40); b = await state(page); report('mouse pan', a, b);
  console.log('mouse errors:', errors.filter(e => !e.includes('GPU stall')).length); await page.close(); }
{ const { page, errors } = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  await page.evaluate(() => viewer.setDepth(0)); await wait(page);
  const cdp = await page.context().newCDPSession(page);
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const gesture = async (from, to) => { await send('touchStart', from); for (let k = 1; k <= 8; k++) await send('touchMove', from.map((p, i) => p.map((v, d) => v + (to[i][d] - v) * k / 8))); await send('touchEnd', []); await wait(page); };
  let a = await state(page); await gesture([[200, 300]], [[290, 320]]); let b = await state(page); report('touch rotate', a, b);
  a = b; await gesture([[150, 300], [240, 300]], [[90, 300], [300, 300]]); b = await state(page); report('touch pinch', a, b);
  a = b; await gesture([[150, 300], [240, 300]], [[190, 360], [280, 360]]); b = await state(page); report('touch 2-finger pan', a, b);
  await page.screenshot({ path: (process.argv[2] || '/tmp') + '/mobile.png' });
  console.log('touch errors:', errors.filter(e => !e.includes('GPU stall')).length); }
await close();
