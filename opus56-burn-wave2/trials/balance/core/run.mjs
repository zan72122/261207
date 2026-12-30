// 共通部品（Node側）。ゲームを開く・数値を差し替える・並列に回す。
import { createRequire } from 'node:module';
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { dirname, join, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary' };
const ORIGIN = 'http://game.test';

// games/<id>/ の設定（game.mjs）を読む
export async function loadGame(id) { const dir = join(ROOT, 'games', id); const m = await import(pathToFileURL(join(dir, 'game.mjs'))); return Object.assign({ id, dir, root: join(dir, 'game'), entry: 'index.html', viewport: { width: 1194, height: 834 } }, m.default); }

// 数値の差し替え：find の {v} に値を入れた文字列が、原本にちょうど1回だけ現れることを確かめてから置きかえる
export function patchSource(text, file, params, values) {
  for (const [id, v] of Object.entries(values || {})) {
    const p = params.find(q => q.id === id); if (!p) throw new Error('知らない数値: ' + id); if ((p.file || 'index.html') !== file) continue;
    const from = p.find.replace('{v}', p.base), n = text.split(from).length - 1; if (n !== 1) throw new Error(`「${id}」の場所が ${n} 個ある（1個のはず）: ${from}`);
    text = text.replace(from, () => p.find.replace('{v}', v));
  } return text;
}
let shared = null; export const browser = (args = []) => shared || (shared = chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args] }));
export const closeBrowser = async () => { if (shared) { const b = await shared; shared = null; await b.close(); } };

// 順番待ち：何個のプログラムを同時に動かしても、開くページは機械全体で CPU の数まで（仮想の時計なので、待っても結果は変わらない）
const SLOTS = +process.env.BALANCE_SLOTS || cpus().length, SLOTDIR = join(tmpdir(), 'balance-slots'); const nap = ms => new Promise(r => setTimeout(r, ms));
async function takeSlot() { mkdirSync(SLOTDIR, { recursive: true }); for (;;) { for (let i = 0; i < SLOTS; i++) { const f = join(SLOTDIR, 's' + i); try { writeFileSync(f, String(process.pid), { flag: 'wx' }); return () => { try { rmSync(f); } catch (_) { } }; } catch (_) { try { const pid = +readFileSync(f, 'utf8'); if (pid) process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') try { rmSync(f); } catch (_) { } } } } await nap(120 + Math.random() * 200); } }

// ゲームを1枚のページで開く。opt: { cfg, values, mutate(text,file)->text, viewport, inject:[js], dpr }
export async function openGame(game, opt = {}) {
  const release = await takeSlot(); try { return await open(game, opt, release); } catch (e) { release(); throw e; }
}
async function open(game, opt, release) {
  const b = await browser(), ctx = await b.newContext({ viewport: opt.viewport || game.viewport, deviceScaleFactor: opt.dpr || 1, hasTouch: true, isMobile: false, serviceWorkers: 'block' }), page = await ctx.newPage(), net = [];
  await page.route('**/*', async r => {
    const u = new URL(r.request().url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue();
    if (u.origin !== ORIGIN) { net.push('外部への通信: ' + u.href.slice(0, 200)); return r.abort(); }
    let f = decodeURIComponent(u.pathname).replace(/^\/+/, ''); if (!f || f.endsWith('/')) f += game.entry; const p = join(game.root, f); if (!p.startsWith(game.root) || !existsSync(p) || !statSync(p).isFile()) { if (f !== 'favicon.ico') net.push('見つからないファイル: ' + f); return r.fulfill({ status: 404, body: '' }); }
    let body = readFileSync(p); if (/\.(html|js|mjs|css|json)$/.test(p)) { let t = body.toString('utf8'); t = patchSource(t, f, game.params || [], opt.values); if (opt.mutate) t = opt.mutate(t, f); body = Buffer.from(t); }
    return r.fulfill({ status: 200, contentType: MIME[extname(p)] || 'application/octet-stream', body });
  });
  const crash = []; page.on('crash', () => crash.push('ページが落ちた')); page.on('pageerror', e => crash.push('pageerror: ' + String(e && e.stack || e).slice(0, 300)));
  await page.addInitScript(`window.__CFG=${JSON.stringify(opt.cfg || {})};`); await page.addInitScript({ path: join(ROOT, 'core/page.js') }); for (const s of opt.inject || []) await page.addInitScript(existsSync(s) ? { path: s } : s);
  await page.addInitScript({ path: join(game.dir, 'adapter.js') });
  await page.goto(ORIGIN + '/' + game.entry, { waitUntil: 'load', timeout: 60e3 });
  return { page, ctx, net, crash, close: async () => { release(); await ctx.close().catch(() => { }); } };
}
// 仕事の一覧を n 並列でこなす（結果は元の順で返る）
export async function pool(items, n, fn) { const out = new Array(items.length); let i = 0, done = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; try { out[k] = await fn(items[k], k); } catch (e) { out[k] = { failed: String(e && e.stack || e).slice(0, 600) }; } done++; if (process.stderr.isTTY || done % 25 === 0) process.stderr.write(`  ${done}/${items.length}\n`); } })); return out; }
export const argv = () => { const o = { _: [] }, a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[++i]; } else o._.push(a[i]); return o; };
