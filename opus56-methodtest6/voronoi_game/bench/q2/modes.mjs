// 裏方が使える所・禁止された所（CSP）・file:// で、割る係が止まらないことを確かめる：NODE_PATH=$(npm root -g) node bench/q2/modes.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { bundle, page, slot, ARGS } from '../../tools/shot.mjs'; import { workerDefine, ROOT } from './embed.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
export async function modes(browser) {
  const entry = path.join(ROOT, 'bench/q2/modes_page.js'), html = page(await bundle(entry, { define: await workerDefine() })), plain = page(await bundle(entry)), out = {};
  const csp = `default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; worker-src 'none'`;
  const f = path.join(ROOT, '.tmp/q2/modes.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  for (const [k, body, headers, url] of [['普通のhttps', html, {}], ['CSPでWorker禁止', html, { 'content-security-policy': csp }], ['file://', null, null, 'file://' + f], ['埋めこみ無し', plain, {}], ['Workerが起動しない', html.replace('<script type=module>', '<script>window.Worker=class{constructor(){} postMessage(){} terminate(){}}</script><script type=module>'), {}]]) {
    const p = await browser.newPage(); p.on('pageerror', (e) => console.log('[error]', k, String(e).slice(0, 300)));
    if (!url) await p.route('https://dev.local/**', (r) => r.fulfill({ contentType: 'text/html', headers, body }));
    await p.goto(url || 'https://dev.local/'); await p.waitForFunction(() => window.__done); out[k] = await p.evaluate(() => window.__run()); await p.close();
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) { const free = await slot(2); const b = await chromium.launch({ args: ARGS }); console.log(JSON.stringify(await modes(b), null, 1)); await b.close(); free(); process.exit(0); }
