// 使い方: node verify.mjs <html> --out <dir> [--quick] [--serial]
// 放置 / タップ / ドラッグ / でたらめ操作 / エラー / 通信 / 画面内文字 を、本物のタッチイベントで調べる。
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const { chromium } = pw;
const args = process.argv.slice(2);
const file = path.resolve(args[0]);
const out = path.resolve(args[args.indexOf('--out') + 1] || '.');
const quick = args.includes('--quick');
fs.mkdirSync(out, { recursive: true });
const name = path.basename(file, '.html');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
const helper = await browser.newPage();
const diff = (a, b) => helper.evaluate(async ([a, b]) => {
  const load = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 400; c.height = Math.round(400 * i.height / i.width); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
  const A = await load(a), B = await load(b); let n = 0;
  for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 12) n++;
  return n / (A.length / 4);
}, [a.toString('base64'), b.toString('base64')]);

// 3つの検査を別ページで並列に走らせる（--serial で1つずつ、--quick で 1366 の操作検査だけ）
const JOBS = quick ? [{ W: 1366, H: 1024, idle: 2, play: true }]
  : [{ W: 1366, H: 1024, idle: 7, play: false }, { W: 1366, H: 1024, idle: 1, play: true }, { W: 1194, H: 834, idle: 1, play: true }];

async function runJob({ W, H, idle: N, play }) {
  const r = { viewport: `${W}x${H}`, kind: play ? 'play' : 'idle35s', errors: [], warnings: [], requests: [], checks: {}, info: {} };
  const tag = `${name}-${W}${play ? '' : '-idle'}`;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage(); page.setDefaultTimeout(120000);
  page.on('pageerror', e => r.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') r.errors.push('console: ' + m.text()); else if (m.type() === 'warning') r.warnings.push(m.text().slice(0, 200)); });
  page.on('request', q => { const u = q.url(); if (!/^(data|blob|about):/.test(u) && u !== pathToFileURL(file).href) r.requests.push(u.slice(0, 200)); });
  await page.addInitScript(() => {
    window.__txt = [];
    for (const P of [CanvasRenderingContext2D.prototype, window.OffscreenCanvasRenderingContext2D && OffscreenCanvasRenderingContext2D.prototype]) if (P) for (const f of ['fillText', 'strokeText']) { const o = P[f]; P[f] = function (t, ...a) { window.__txt.push(String(t)); return o.call(this, t, ...a); }; }
  });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: p.id ?? i, radiusX: 12, radiusY: 12, force: 0.5 })) });
  const tap = async p => { await touch('touchStart', [p]); await sleep(70); await touch('touchEnd', []); };
  const drag = async (pts, ms = 700) => {
    const seg = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) seg.push({ x: pts[i].x + (pts[i + 1].x - pts[i].x) * k / 10, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k / 10 });
    seg.push(pts[pts.length - 1]);
    await touch('touchStart', [seg[0]]); for (const p of seg.slice(1)) { await touch('touchMove', [p]); await sleep(ms / seg.length); } await sleep(60); await touch('touchEnd', []);
  };
  const st = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__game.state())));
  const hints = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__game.hints())));
  const shot = async n => { const b = await page.screenshot({ timeout: 120000 }); if (n) fs.writeFileSync(path.join(out, `${tag}-${n}.png`), b); return b; };
  const J = JSON.stringify;
  try {
    await page.goto(pathToFileURL(file).href); await sleep(3000);
    r.checks.hook = await page.evaluate(() => !!(window.__game && window.__game.state && window.__game.hints && window.__game.state().play && window.__game.state().idle));
    if (!r.checks.hook) throw new Error('__game フックなし');
    // 放置
    const s0 = await st(); const samples = []; let prevShot = await shot('1-start'), prev = s0;
    for (let i = 0; i < N; i++) { await sleep(5000); const s = await st(), b = await shot(i === N - 1 ? '2-idle' : ''); samples.push({ idleChanged: J(s.idle) !== J(prev.idle), playSame: J(s.play) === J(s0.play), px: +(await diff(prevShot, b)).toFixed(4) }); prev = s; prevShot = b; }
    r.info.idleSamples = samples; r.info.stateStart = s0; r.info.stateIdleEnd = prev;
    r.checks.idleStateMoves = samples.every(s => s.idleChanged);
    r.checks.idlePixelsMove = samples.every(s => s.px > 0.0005);
    r.checks.idleDoesNotPlay = samples.every(s => s.playSame);
    if (play) {
    // タップ
    let b0 = await st(); r.info.hints0 = await hints(); let ok = false; let bb = await shot('');
    r.info.tapPx = [];
    for (let i = 0; i < 4; i++) { const h = await hints(); if (!h.tap?.length) break; const p = h.tap[i % h.tap.length]; r.info.tapPx.push(p); await tap(p); await sleep(900); if (J((await st()).play) !== J(b0.play)) { ok = true; r.info.tapNeeded = i + 1; break; } }
    r.checks.tapChanges = ok; r.info.playAfterTap = (await st()).play; r.info.tapDiff = +(await diff(bb, await shot('3-tap'))).toFixed(4);
    // ドラッグ
    b0 = await st(); ok = false; bb = await shot('');
    for (let i = 0; i < 4; i++) { const h = await hints(); if (!h.drag?.length) break; await drag(h.drag[i % h.drag.length]); await sleep(900); if (J((await st()).play) !== J(b0.play)) { ok = true; r.info.dragNeeded = i + 1; break; } }
    r.checks.dragChanges = ok; r.info.playAfterDrag = (await st()).play; r.info.dragDiff = +(await diff(bb, await shot('4-drag'))).toFixed(4);
    // hints を使わない操作（情報）
    let hit = 0; for (let y = 1; y <= 3; y++) for (let x = 1; x <= 4; x++) { const a = J((await st()).play); await tap({ x: W * x / 5, y: H * y / 4 }); await sleep(350); if (J((await st()).play) !== a) hit++; }
    r.info.blindTapChanged = `${hit}/12`;
    hit = 0; for (let i = 0; i < 6; i++) { const a = J((await st()).play); await drag([0, 1, 2, 3].map(() => ({ x: W * (.1 + .8 * rnd()), y: H * (.12 + .76 * rnd()) })), 900); await sleep(350); if (J((await st()).play) !== a) hit++; }
    r.info.blindDragChanged = `${hit}/6`; await shot('5-blind');
    // hints に沿って続けて遊ぶ
    for (let i = 0; i < (quick ? 5 : 9); i++) { const h = await hints(); if (h.drag?.length) await drag(h.drag[i % h.drag.length], 600); if (h.tap?.length) await tap(h.tap[i % h.tap.length]); await sleep(300); }
    r.info.playAfterLong = (await st()).play; await shot('6-play');
    // でたらめ（2本指を含む）
    const t1 = Date.now(); while (Date.now() - t1 < (quick ? 4000 : 8000)) {
      const p = () => ({ x: W * rnd(), y: H * rnd() }); const k = rnd();
      if (k < .5) await tap(p()); else if (k < .8) await drag([p(), p()], 250);
      else { const a = { ...p(), id: 0 }, b = { ...p(), id: 1 }; await touch('touchStart', [a]); await touch('touchStart', [a, b]); await touch('touchMove', [{ ...p(), id: 0 }, { ...p(), id: 1 }]); await touch('touchEnd', []); }
    }
    await sleep(4000); const p1 = await st(); let ba = await shot('7-monkey'); await sleep(3000); const p2 = await st();
    r.checks.aliveAfterMonkey = J(p1.idle) !== J(p2.idle) && (await diff(ba, await shot(''))) > 0.0005;
    r.info.playSettles = J(p1.play) === J(p2.play);
    r.info.stateEnd = p2;
    }
    const txt = await page.evaluate(() => ({ canvas: [...new Set(window.__txt)].filter(t => t.trim()).slice(0, 10), dom: (document.body.innerText || '').trim().slice(0, 100), svg: [...document.querySelectorAll('svg text')].map(e => e.textContent).join('').slice(0, 100) }));
    r.info.text = txt; r.checks.noText = !txt.canvas.length && !txt.dom && !txt.svg;
  } catch (e) { r.errors.push('verify: ' + e.message.slice(0, 400)); }
  r.checks.noErrors = r.errors.length === 0; r.checks.noRequests = r.requests.length === 0;
  r.pass = Object.values(r.checks).every(Boolean) && Object.keys(r.checks).length >= (play ? 10 : 7);
  await ctx.close().catch(() => {});
  return r;
}
const results = [];
if (args.includes('--serial')) for (const j of JOBS) results.push(await runJob(j)); else results.push(...await Promise.all(JOBS.map(runJob)));
await browser.close();
const outJson = { file: name, date: new Date().toISOString(), quick, pass: results.every(r => r.pass), results };
fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(outJson, null, 1));
for (const r of results) console.log(r.viewport, r.kind, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks), '\n  tap', r.info.tapNeeded, 'drag', r.info.dragNeeded, 'blindTap', r.info.blindTapChanged, 'blindDrag', r.info.blindDragChanged, 'settles', r.info.playSettles, 'idlePx', JSON.stringify(r.info.idleSamples?.map(s => s.px)), 'errors', JSON.stringify(r.errors.slice(0, 5)), 'req', r.requests.slice(0, 3), 'warn', r.warnings.slice(0, 2));
console.log(outJson.pass ? 'ALL PASS' : 'NOT PASS', path.join(out, name + '.json'));
process.exit(outJson.pass ? 0 : 1);
