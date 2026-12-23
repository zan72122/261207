// 共通ライブラリ：タッチ操作・撮影・エラー収集。各ツールから使う
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execFileSync('npm', ['root', '-g']).toString().trim() + '/playwright'); }
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function launch() {
  return pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
}
// 1ページ開く。エラー・外部通信・画面への文字描画を記録する
export async function open(browser, html, { w = 1024, h = 768, dpr = 1, seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const log = { errors: [], external: [], warnings: 0 };
  page.on('pageerror', e => log.errors.push('pageerror: ' + String(e.stack || e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console: ' + m.text().slice(0, 400)); if (m.type() === 'warning') log.warnings++; });
  page.on('crash', () => log.errors.push('page crash'));
  await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob|about):/.test(u)) return r.continue(); log.external.push(u.slice(0, 200)); return r.abort(); });
  await page.addInitScript(() => {
    window.__txt = []; for (const k of ['fillText', 'strokeText']) { const o = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (s, ...a) { if (window.__txt.length < 50) window.__txt.push(String(s)); return o.call(this, s, ...a); }; }
    window.addEventListener('unhandledrejection', e => console.error('unhandledrejection ' + (e.reason && e.reason.stack || e.reason)));
    window.__ac = 0; const A = window.AudioContext; if (A) window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac++; } };
  });
  await page.goto('file://' + path.resolve(html) + '?seed=' + seed, { waitUntil: 'load', timeout: 20000 });
  const cdp = await ctx.newCDPSession(page);
  const P = {
    page, ctx, log, w, h,
    ev: (f, a) => page.evaluate(f, a),
    touch: (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i, radiusX: 8, radiusY: 8, force: 1 })) }),
    ready: () => page.waitForFunction(() => window.__game && typeof window.__game.state === 'function', null, { timeout: 10000 }).then(() => true, () => false),
    pause: b => page.evaluate(b => window.__game.pause(b), b),
    adv: s => page.evaluate(s => window.__game.advance(s), s),
    state: () => page.evaluate(() => JSON.parse(JSON.stringify(window.__game.state()))),
    targets: () => page.evaluate(() => JSON.parse(JSON.stringify(window.__game.targets()))),
    reset: () => page.evaluate(() => window.__game.reset()),
    // 描画を間引く案でも古い絵を撮らないよう、描画が追いつくのを待つ
    settle: async (ms = 160) => { await sleep(ms); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); },
    shot: (file, q = 82) => page.screenshot({ path: file, type: /\.png$/.test(file) ? 'png' : 'jpeg', ...(/\.png$/.test(file) ? {} : { quality: q }), timeout: 20000 }),
    buf: () => page.screenshot({ type: 'png', timeout: 20000 }),
  };
  // step(秒): 時間を進める関数。paused時は advance、実時間時は sleep。
  P.tap = async (x, y, step) => { await P.touch('touchStart', [[x, y]]); await step(0.07); await P.touch('touchEnd', []); await step(0.05); };
  P.drag = async (pts, ms, step) => { // pts: [[x,y],...] 折れ線。10〜24分割で補間
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(6, Math.min(24, Math.round(len / 25))); const at = u => { let d = u * len; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= l || i === pts.length - 1) { const k = l ? Math.min(1, d / l) : 1; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } d -= l; } return pts[0]; };
    await P.touch('touchStart', [pts[0]]); await step(0.05);
    for (let i = 1; i <= n; i++) { await P.touch('touchMove', [at(i / n)]); await step(ms / 1000 / n); }
    await P.touch('touchEnd', []); await step(0.05);
  };
  P.act = async (t, step) => t.kind === 'drag' ? P.drag([[t.x, t.y], ...(t.path || [])], t.ms || 600, step) : P.tap(t.x, t.y, step);
  return P;
}
// 2枚のPNGの画素差：差が大きい画素の割合（ブラウザ内で比較）
export async function diff(P, a, b) {
  return P.page.evaluate(async ([a, b]) => {
    const im = async s => createImageBitmap(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: 'image/png' }));
    const [A, B] = [await im(a), await im(b)]; const w = Math.min(512, A.width), h = Math.round(A.height * w / A.width);
    const d = i => { const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const x = d(A), y = d(B); let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 24) n++; return +(n / (w * h) * 100).toFixed(3);
  }, [a.toString('base64'), b.toString('base64')]);
}
export function sheet(files, out, cols = 4, width = 480) { // 一覧画像
  files = files.filter(f => fs.existsSync(f)); if (!files.length) return; const rows = Math.ceil(files.length / cols); const tmp = fs.mkdtempSync('/tmp/p2sheet'); files.forEach((f, i) => fs.copyFileSync(f, `${tmp}/${String(i).padStart(4, '0')}.jpg`));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${tmp}/%04d.jpg`, '-vf', `scale=${width}:-2,tile=${cols}x${rows}:padding=6:color=0x334455`, '-frames:v', '1', '-q:v', '4', out], { timeout: 30000 }); fs.rmSync(tmp, { recursive: true });
}
export const badNum = (o, p = '') => { let r = []; if (o === null) return r; if (typeof o === 'object') for (const k in o) r = r.concat(badNum(o[k], p + '.' + k)); return r; };
