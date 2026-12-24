// ビューワーを headless Chromium で開き、視点ごとの撮影と操作の確認をする。
// 使い方: node check.mjs <three パッケージの場所> <撮影の出力先> [視点,視点...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(process.env.PLAYWRIGHT || '/usr/lib/node_modules/playwright')); }
const [three, out, list] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'application/octet-stream', 'content-length': fs.statSync(p).size }); fs.createReadStream(p).pipe(r); });
await new Promise(res => srv.listen(0, res));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(opt) {
  const ctx = await browser.newContext(opt); const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', route => route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(three, route.request().url().split('three@0.188.0/')[1])) }));
  page.route('**/favicon.ico', r => r.fulfill({ status: 204 }));
  await page.goto(`http://localhost:${srv.address().port}/index.html?shot=1`);
  await page.waitForFunction(() => window.__view?.ready(), null, { timeout: 300000 });
  return page;
}
const page = await open({ viewport: { width: 1280, height: 720 } });
for (const p of (list || 'full,princess,portrait,eyes,sleigh,fox,lantern,ice').split(',')) {
  await page.evaluate(p => { window.__view.preset(p); window.__view.render(); }, p);
  await page.waitForTimeout(300); await page.screenshot({ path: `${out}/${p}.png`, timeout: 120000 }); console.log('shot', p);
}
const cam = () => page.evaluate(() => [...window.__view.camera.position.toArray(), ...window.__view.controls.target.toArray()].map(v => +v.toFixed(3)));
const drag = async (button) => { await page.mouse.move(640, 300); await page.mouse.down({ button }); await page.mouse.move(760, 340, { steps: 4 }); await page.mouse.up({ button }); await page.waitForTimeout(1500); };
await page.evaluate(() => window.__view.preset('full'));
let a = await cam(); await drag('left'); let b = await cam(); console.log('mouse rotate', String(a) !== String(b));
await page.mouse.wheel(0, -400); await page.waitForTimeout(1500); let c = await cam(); console.log('wheel zoom', String(b) !== String(c));
await drag('right'); let d = await cam(); console.log('mouse pan', String(c.slice(3)) !== String(d.slice(3)));
console.log('tris', await page.evaluate(() => window.__view.renderer.info.render.triangles));
const m = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
const cdp = await m.context().newCDPSession(m);
const mc = () => m.evaluate(() => [...window.__view.camera.position.toArray(), ...window.__view.controls.target.toArray()].map(v => +v.toFixed(3)));
const touch = async (frames) => { for (let i = 0; i < frames.length; i++) await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: frames[i] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await m.waitForTimeout(1500); };
const seq = f => [0, 1, 2, 3, 4].map(i => f(i).map(([x, y], id) => ({ x, y, id })));
a = await mc(); await touch(seq(i => [[150 + i * 25, 400]])); b = await mc(); console.log('touch rotate', String(a) !== String(b));
await touch(seq(i => [[160 - i * 15, 400], [230 + i * 15, 400]])); c = await mc(); console.log('touch pinch', String(b) !== String(c));
await touch(seq(i => [[160 + i * 15, 400 + i * 10], [230 + i * 15, 400 + i * 10]])); d = await mc(); console.log('touch pan', String(c.slice(3)) !== String(d.slice(3)));
await m.screenshot({ path: `${out}/mobile.png`, timeout: 120000 });
console.log('errors/warnings', errors.length, errors.slice(0, 10));
await browser.close(); srv.close();
