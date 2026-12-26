// 自分で触って確かめる：連続フレーム・まばたき・溶け具合・タップ・網目・縦画面
// 使い方：node tools/play.mjs seq|ui|phone 出力フォルダ
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const what = process.argv[2];
const out = process.argv[3];
const env = process.env;
const page0 = 'file://' + path.resolve(env.PAGE || 'dist') + '/index.html';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(q, w, h, o = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o });
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(page0 + q, { waitUntil: 'load', timeout: 180000 });
  await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 180000 });
  return [p, errs];
}

if (what === 'seq') {
  const [p, errs] = await open(env.Q || '?t=2&sm=2048&view=princess', +(env.W || 640), +(env.H || 400));
  const t0 = +(env.T0 || 2), n = +(env.N || 12), dt = +(env.DT || 0.0667);
  await p.evaluate(() => document.body.classList.add('shot'));
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.__v.step(t), t0 + i * dt);
    await p.screenshot({ path: out + '/f' + String(i).padStart(3, '0') + '.png' });
  }
  console.log('連続', n, '枚', errs);
}

if (what === 'ui') {
  const [p, errs] = await open('?sm=1024&dpr=.45', 1000, 640);
  const snap = (n) => p.screenshot({ path: out + '/' + n + '.png' });
  const melt = (k) => p.evaluate((k) => { const m = document.querySelector('#melt'); m.value = m[k]; m.dispatchEvent(new Event('input')); }, k);
  await p.waitForTimeout(2000); await snap('1_start');
  const bt = await p.$$('[data-v]'); console.log('視点ボタン', bt.length);
  await bt[3].click(); await p.waitForTimeout(5000); await snap('2_berry');
  await melt('min'); await p.waitForTimeout(3000); await snap('3_hard');
  await melt('max'); await p.waitForTimeout(3000); await snap('4_soft');
  await p.mouse.click(550, 300); await p.waitForTimeout(2500); await snap('5_tap');
  await p.click('#wire'); await p.waitForTimeout(4000); await snap('6_wire'); await p.click('#wire');
  await p.mouse.move(500, 300); await p.mouse.down(); await p.mouse.move(700, 260, { steps: 5 }); await p.mouse.up(); await p.mouse.wheel(0, 400);
  await p.waitForTimeout(3000); await snap('7_drag');
  await p.click('#info'); await p.waitForTimeout(1500); await snap('8_info');
  console.log('エラー', errs, await p.evaluate(() => [window.__v.err(), window.__v.ft(), document.querySelector('#ms').textContent]));
}

if (what === 'ui2') {
  const [p, errs] = await open('?sm=512&dpr=.4', 900, 600);
  const snap = (n) => p.screenshot({ path: out + '/' + n + '.png' });
  await p.mouse.move(450, 300); await p.mouse.down(); await p.mouse.move(650, 260, { steps: 4 }); await p.mouse.up(); await p.mouse.wheel(0, 400);
  await p.waitForTimeout(2500); await snap('7_drag');
  await p.keyboard.press('3'); await p.waitForTimeout(4000); await snap('8_key3');
  await p.click('#info'); await p.waitForTimeout(800); await p.click('#still'); await p.waitForTimeout(5000); await snap('9_info_still');
  console.log('エラー', errs, await p.evaluate(() => [window.__v.err(), Math.round(window.__v.ft()), window.__v.st.q, window.__v.st.acc, document.querySelector('#ms').textContent]));
}

if (what === 'phone') {
  for (const [n, w, h] of [['port', 390, 844], ['land', 844, 390]]) {
    const [p, errs] = await open('?sm=1024&dpr=.8', w, h, { hasTouch: true, isMobile: true });
    await p.waitForTimeout(3000); await p.screenshot({ path: out + '/' + n + '.png' }); console.log(n, errs); await p.close();
  }
}
await b.close();
