// 測定の土台そのものを確かめる。使い方: node tests/selftest.mjs [名前...]   名前を省くと全部を並べて実行
import { createRequire } from 'node:module';
import { openPage, playOnce, VIEW } from '../tools/run.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const cfg = (bot, seed, o) => ({ bot, gameSeed: seed, botSeed: seed, secs: 60, rate: 4, ...o }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), twinOf = (a, b) => same(a.metrics, b.metrics) && a.print === b.print;

// 本物のタッチ（ブラウザの入力経路）で、記録した手の動きを再生する。時計だけは1コマずつ進める
async function realTouch(browser, build, c, log) {
  const { ctx, page } = await openPage(browser, build, { ...c, bot: 'replay', log: [] }), cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await page.evaluate(async () => { const H = window.__HARNESS; window.__trust = [0, 0]; for (const k of ['pointerdown', 'pointermove', 'pointerup']) addEventListener(k, e => { window.__trust[e.isTrusted ? 0 : 1]++; }, true); await H.boot(window.__ADAPTER); window.__ADAPTER.start(H.cfg, H.mulberry); });
  let on = false, x = 0, y = 0; const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  for (let f = 0; f < c.secs * 60; f++) {
    const p = log[f]; if (p && !on) { on = true; [x, y] = p; await send('touchStart', [{ x, y }]); } else if (p && (p[0] !== x || p[1] !== y)) { [x, y] = p; await send('touchMove', [{ x, y }]); } else if (!p && on) { on = false; await send('touchEnd', []); }
    await page.evaluate(async t => { await window.__HARNESS.frame(); window.__ADAPTER.onFrame(t); }, (f + 1) / 60);
  }
  const r = await page.evaluate(() => ({ metrics: window.__ADAPTER.metrics(), trust: window.__trust })); await ctx.close(); return r;
}

const T = {
  '同じ種なら毎回同じ結果': async b => { const o = []; for (const g of ['m09', 'm01']) { const x = await playOnce(b, g, cfg('mash', 3)), y = await playOnce(b, g, cfg('mash', 3)); o.push([twinOf(x, y), g, x.metrics, x.print]); } return o; },
  '種を変えれば展開も変わる': async b => { const o = []; for (const g of ['m09', 'm01']) { const x = await playOnce(b, g, cfg('mash', 4)), y = await playOnce(b, g, cfg('mash', 5)); o.push([x.print !== y.print, g, x.metrics, y.metrics]); } return o; },
  '描画を止めても結果は同じ': async b => { const o = []; for (const g of ['m09', 'm01']) { const x = await playOnce(b, g, cfg('curious', 6)), y = await playOnce(b, g, cfg('curious', 6, { photo: true })); o.push([twinOf(x, y), g, x.metrics]); } return o; },
  'm09：本物のタッチで再生しても同じ結果': async b => { const c = cfg('shortest', 7, { keepLog: true, secs: 40 }), x = await playOnce(b, 'm09', c), y = await realTouch(b, 'm09', c, x.log); return [[same(x.metrics, y.metrics) && y.trust[0] > 0 && !y.trust[1], '最短型', x.metrics, y.metrics, `本物の入力 ${y.trust[0]} 件`]]; },
  'm01：本物のタッチで再生しても同じ結果': async b => { const c = cfg('curious', 7, { keepLog: true, secs: 40 }), x = await playOnce(b, 'm01', c), y = await realTouch(b, 'm01', c, x.log); return [[same(x.metrics, y.metrics) && y.trust[0] > 0 && !y.trust[1], '好奇心型', x.metrics, y.metrics, `本物の入力 ${y.trust[0]} 件`]]; },
  '操作無効版は、どのボットでも原本の放置と同じ': async b => { const o = []; for (const g of ['m09', 'm01']) { const x = await playOnce(b, g, cfg('idle', 8)); for (const bot of ['mash', 'shortest']) { const y = await playOnce(b, g + '-dead', cfg(bot, 8)); o.push([twinOf(x, y) && y.hand.taps > 0, g + ' ' + bot, y.metrics, `叩いた回数 ${y.hand.taps}`]); } } return o; },
  '反応だけ版の「効き100%」は原本と同じ': async b => { const o = []; for (const bot of ['mash', 'shortest']) { const x = await playOnce(b, 'm09', cfg(bot, 9)), y = await playOnce(b, 'm09-eff100', cfg(bot, 9)); o.push([twinOf(x, y), bot, x.metrics, y.metrics]); } return o; },
};

const pick = process.argv.slice(2), names = Object.keys(T).filter(n => !pick.length || pick.some(p => n.includes(p))); let bad = 0, k = 0;
await Promise.all(Array.from({ length: Math.min(4, names.length) }, async () => { const b = await chromium.launch(); while (k < names.length) { const n = names[k++]; try { const t = Date.now(), r = await T[n](b); for (const [ok, ...d] of r) { if (!ok) bad++; console.log(ok ? 'OK ' : 'NG ', n, '|', d.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' ')); } console.log('    ', ((Date.now() - t) / 1000).toFixed(0) + '秒'); } catch (e) { bad++; console.log('NG ', n, '|', e.message.slice(0, 500)); } } await b.close(); }));
console.log(bad ? `不合格 ${bad} 件` : 'すべて合格'); process.exit(bad ? 1 : 0);
