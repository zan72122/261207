// 撮影：node tools/shot.mjs <entry.js> <out.png> [--size 1366x1024] [--dpr 1] [--query a=1] [--js "式"] [--wait 60]
// 同時に走ってよい描画は2本まで（この箱はCPU4個で、描画もCPUで行うため）。待ち行列は自動
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import * as esbuild from 'esbuild';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export async function slot(n = 2, name = 'render') {
  const dir = path.join(os.tmpdir(), 'vg-locks'); fs.mkdirSync(dir, { recursive: true });
  for (;;) {
    for (let i = 0; i < n; i++) {
      const f = path.join(dir, `${name}.${i}`);
      try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); const free = () => { try { fs.unlinkSync(f); } catch {} }; process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); return free; }
      catch { try { const p = +fs.readFileSync(f, 'utf8'); if (p) process.kill(p, 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(f); } catch {} } }
    }
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));
  }
}
export const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export async function bundle(entry, extra = {}) { const r = await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', write: false, logLevel: 'error', target: 'safari16', loader: { '.glsl': 'text' }, ...extra }); return r.outputFiles[0].text; }
export const page = (js) => `<!doctype html><meta charset=utf8><style>html,body{margin:0;height:100%;overflow:hidden;background:#cde}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script type=module>${js.replace(/<\/script/g, '<\\/script')}</script>`;
if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
  const [w, h] = opt('size', '1366x1024').split('x').map(Number), out = a[1];
  const html = a[0].endsWith('.html') ? fs.readFileSync(a[0], 'utf8') : page(await bundle(a[0]));
  const free = await slot(+opt('slots', 2));
  const b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +opt('dpr', 1) });
  let bad = 0; p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { if (/GPU stall|swiftshader/i.test(m.text())) return; bad++; console.log('[console]', m.text().slice(0, 1800)); } }); p.on('pageerror', (e) => { bad++; console.log('[error]', String(e.stack).slice(0, 1200)); });
  await p.route('http://dev.local/**', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  const t = Date.now(); await p.goto('http://dev.local/?' + opt('query', ''));
  await p.waitForFunction(() => window.__done === true, null, { timeout: +opt('wait', 90) * 1000 }).catch(() => console.log('[timeout] __done が来ない'));
  const js = opt('js'); if (js) console.log(JSON.stringify(await p.evaluate(js)));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); await p.screenshot({ path: out, timeout: 120000 });
  console.log(out, `${Date.now() - t}ms`, bad ? `問題 ${bad} 件` : 'エラーなし'); await b.close(); free(); process.exit(0);
}
