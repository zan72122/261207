// 遊びくらべのページを、本物の描画とタッチで通しで確かめる。   node human/check.mjs <手順> --dir <一時フォルダ>
//  手順： text … 差し替えが core/run.mjs と同じか ／ start … はじめの画面と1回目 ／ go --plays n … 続きから n 回ぶん ／ more … 4回のあと、のこりの6回へ進む ／ end … 結果のコピー ／ limit … 時間切れで質問へ変わるか ／ nosave … 保存できない環境。--view land|port|phone で大きさを変える
//  記録は一時フォルダのブラウザに残るので、命令を分けて呼ぶこと自体が「途中で閉じても続きからできる」の確かめになる。
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { ROOT, patchSource, argv } from '../core/run.mjs';
import balance from '../games/m09/balance.mjs';
import versions from '../games/m09/variants.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), a = argv(), step = a._[0], dir = resolve(a.dir), shots = join(dir, 'shots'), URL_ = 'https://asobi.test/play.html'; mkdirSync(shots, { recursive: true });
const view = { land: { width: 1194, height: 834 }, port: { width: 834, height: 1194 }, phone: { width: 390, height: 844 } }[a.view || 'land'];
const ctx = await chromium.launchPersistentContext(join(dir, 'profile' + (a.profile || '')), { viewport: view, deviceScaleFactor: 1, hasTouch: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], permissions: ['clipboard-read', 'clipboard-write'] });
const log = [], say = (...q) => { log.push(q.join(' ')); console.log(...q); }, sha = t => createHash('sha256').update(t).digest('hex').slice(0, 12);
try {
  const page = ctx.pages()[0] || await ctx.newPage(), out = []; page.on('pageerror', e => out.push('例外 ' + e.message)); page.on('console', m => { if (m.type() === 'error') out.push('console ' + m.text()); });
  await ctx.route('**/*', r => { const u = r.request().url(); if (u === URL_) return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: readFileSync(join(ROOT, 'human/play.html')) }); if (/^(data|blob|about):/.test(u)) return r.continue(); if (!u.endsWith('/favicon.ico')) out.push('通信 ' + u); return r.abort(); });
  const snap = n => page.screenshot({ path: join(shots, `${n}.jpg`), type: 'jpeg', quality: 80, timeout: 60e3 });
  const over = () => page.evaluate(() => { const d = document.documentElement, bad = []; for (const b of document.querySelectorAll('button,h1,h2,p,span,figure')) { const r = b.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1 || b.scrollWidth > b.clientWidth + 2 && getComputedStyle(b).display !== 'inline')) bad.push(b.id || b.textContent.slice(0, 12)); } return { 縦のはみ出し: Math.max(0, d.scrollHeight - innerHeight), 横のはみ出し: bad, 小さいボタン: [...document.querySelectorAll('button')].filter(b => b.offsetHeight && b.offsetHeight < 44).map(b => b.textContent) }; });
  const inner = f => page.frames().find(x => x !== page.mainFrame()), G = (fn, v) => inner().evaluate(fn, v), tap = async s => { const b = await page.locator(s).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const ready = async () => { const t = Date.now(); await page.waitForFunction(() => P && P.on, null, { timeout: 100e3, polling: 250 }); return ((Date.now() - t) / 1000).toFixed(1) + '秒'; };
  const now = () => page.evaluate(() => ({ order: DB.now && DB.now.order, n: DB.now && DB.now.plays.length, done: DB.done.length }));
  await page.goto(URL_);
  if (step === 'text') {
    const game = readFileSync(join(ROOT, 'games/m09/game/index.html'), 'utf8'), h = await page.evaluate(async () => { const o = {}; for (const v of VERSIONS) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(patchSource(GAME, 'index.html', PARAMS, v.values))); o[v.code] = [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12); } return o; });
    for (const v of versions) say(v.code, h[v.code], h[v.code] === sha(patchSource(game, 'index.html', balance.params, v.values)) ? '一致' : '★ちがう', v.code === 'K' ? (h.K === sha(game) ? '＝原本そのまま' : '★原本とちがう') : '');
    const st = await page.evaluate(() => { let bad = 0, first = {}; const N = 3000; for (let i = 0; i < N; i++) { const o = order('all'), c = {}; o.forEach(x => c[x] = (c[x] || 0) + 1); const r = Object.keys(c).filter(k => c[k] === 2), i1 = o.indexOf(r[0]), i2 = o.lastIndexOf(r[0]); if (o.length !== 10 || r.length !== 1 || Object.keys(c).length !== 9 || i2 - i1 < 5) bad++; first[o[0]] = (first[o[0]] || 0) + 1; const e = extend(order('4')); if (e.length !== 10 || new Set(e).size !== 9) bad++; } return { bad, first }; }); say('順番 3000回：おかしい順番', st.bad, '1番目に出た版', JSON.stringify(st.first));
  }
  if (step === 'home') { await snap('home_' + (a.view || 'land')); say(JSON.stringify(await over())); }
  if (step === 'start' || step === 'go' || step === 'more') {
    if (step === 'more') { await tap('#peek'); say('4回のあと「のこりの6回も遊ぶ」が出る', await page.locator('#more').isVisible()); await tap('#more'); } else if (step === 'start') { if (a.who) await tap(`#who [data-v=${a.who}]`); if (a.sec) await tap(`#sec [data-v="${a.sec}"]`); await tap(`[data-mode="${a.mode || '4'}"]`); } else { await snap('resume_' + (a.view || 'land')); await tap('#resume'); }
    say(JSON.stringify(await now()));
    for (let k = 0; k < +(a.plays || 1); k++) {
      const wait = await ready(), code = await page.evaluate(() => P.code); if (+(a.plays || 1) === 1 || k === 0) await page.waitForTimeout(1500);
      // 本物のタッチで3か所：ストロー・空・くま（場所はゲームの画面の割合）
      const box = await page.locator('#stage iframe').boundingBox(), pt = await G(() => { const g = window.__game, w = [[-1.6, 2.045, 1.71], [0, 3.6, .55]], bear = g.animals.find(q => q.id === 'bear'); w.push([bear.x, bear.y + .6 * bear.s, bear.z]); return w.map(p => { const s = g.scr(p); return [s[0], s[1]]; }); });
      for (const [x, y] of pt) { await page.touchscreen.tap(box.x + x, box.y + y); await page.waitForTimeout(150); }
      if (k === 0) await snap(`play_${a.view || 'land'}_${code}`);
      const sec = +(a.game || 70); await G(s => { const g = window.__game; g.pause(true); for (let i = 0; i < s; i++) g.step(1); g.pause(false); }, sec); await page.waitForTimeout(700); // 描画なしで先へ進める（機械の描画が遅いため）
      const st = await page.evaluate(() => ({ starts: P.starts, taps: P.taps.map(q => q.k).join(''), wall: +P.wall.toFixed(1) }));
      await tap('#stop'); const t0 = await G(() => window.__game.S.t); await page.waitForTimeout(400); const t1 = await G(() => window.__game.S.t); if (k === 0) { await snap(`ask_${a.view || 'land'}`); say(JSON.stringify(await over())); await tap('#back'); await page.waitForTimeout(900); const t2 = await G(() => window.__game.S.t); say('質問のあいだ止まる', t0 === t1, '／ もどると動く', t2 > t1); await tap('#stop'); }
      const n0 = (await now()).n; await tap('#next').catch(() => { }); say('答える前の「つぎへ」は効かない', (await now()).n === n0);
      const pickA = q => page.locator(`.ans[data-q=${q}]`).nth((k * 2 + code.charCodeAt(0)) % 3); for (const q of ['t', 'f', 'a']) { const b = await pickA(q).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); }
      if (k === 0) await snap(`asked_${a.view || 'land'}`); await tap('#next'); await page.waitForTimeout(200); say(code, '開くまで', wait, JSON.stringify(st), '→', JSON.stringify(await now()), '開いているゲーム', await page.evaluate(() => document.querySelectorAll('iframe').length));
      if (!await page.evaluate(() => !!DB.now)) break;
    }
  }
  if (step === 'limit') { // 時間切れ：短い時間にして、山場の途中では切らないことも見る
    await page.evaluate(() => { DB.sec = 8; save(); home(); }); await tap('[data-mode="4"]'); await ready(); await G(() => { const g = window.__game; g.pause(true); g.blow(9, 'hand'); let n = 0; while (!g.S.climax && n++ < 300) g.step(.5); g.pause(false); }); const t = Date.now(); await page.waitForFunction(() => P && P.wall > 9, null, { timeout: 60e3 }); say('9秒の時点（山場の途中）で遊びの画面のまま', await page.evaluate(() => !document.getElementById('play').hidden && P.last.busy)); await G(() => { const g = window.__game; g.pause(true); while (g.S.climax) g.step(.5); g.pause(false); }); await page.waitForFunction(() => !document.getElementById('ask').hidden, null, { timeout: 40e3 }); say('山場が終わると質問へ', await page.evaluate(() => +P.wall.toFixed(1)), '秒 ／「もう少し遊ぶ」は', await page.evaluate(() => getComputedStyle(document.getElementById('back')).visibility)); }
  if (step === 'end') { if (await page.evaluate(() => document.getElementById('peek').hidden)) say('結果なし'); else { await tap('#peek'); await tap('#copy'); await page.waitForTimeout(300); const clip = await page.evaluate(() => navigator.clipboard.readText()); say('コピーした文字列と画面が同じ', clip === await page.evaluate(() => document.getElementById('out').value), clip.length + '文字', await page.locator('#said').textContent()); writeFileSync(join(dir, 'copied.txt'), clip); await snap('end_' + (a.view || 'land')); say(JSON.stringify(await over())); } }
  if (step === 'nosave') { // 保存できない環境
    await page.addInitScript(() => { const no = () => { throw new DOMException('使えない'); }; for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get: no }); }); await page.reload(); await tap('[data-mode="4"]'); await ready(); await tap('#stop'); for (const q of ['t', 'f', 'a']) await tap(`.ans[data-q=${q}] >> nth=1`); await tap('#next'); await ready(); say('保存できなくても2回目へ進む', JSON.stringify(await now()), await page.evaluate(() => canSave)); }
  say('異常', out.length ? out.join(' | ') : 'なし');
} catch (e) { say('失敗', String(e).slice(0, 500)); } finally { await ctx.close(); writeFileSync(join(dir, `log_${step}_${Date.now()}.txt`), log.join('\n')); } process.exit(0);
