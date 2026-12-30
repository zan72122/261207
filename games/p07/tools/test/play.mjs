// 通しプレイ：しるべの教えるとおりに触って、最初から まつり まで進めるかを確かめる（描画は止めて早送り）
//   node tools/test/play.mjs [撮影の置き場]
import { serve } from './serve.mjs'; import { launch, open } from './browser.mjs';
const out = process.argv[2]; const { s, url } = await serve(0), b = await launch(); const p = await open(b, url + 'dist/index.html?dpr=1', { w: 1194, h: 834 });
await p.waitForFunction(() => /ready|fail/.test(document.body.className), null, { timeout: 60000 }); await p.evaluate(() => { window.__hold = true; localStorage.clear(); const P = window.__p07; P.start(true); P.skip(4); });
let last = '', T = 0, n = 0, ok = true; const log = []; const shot = async k => { if (!out) return; await p.evaluate(() => { const P = window.__p07; P.w.white = 0; P.frame(1 / 60); }); await p.screenshot({ path: `${out}/play-${k}.png` }); };
for (let i = 0; i < 260; i++) {
  const r = await p.evaluate(() => { const P = window.__p07, g = P.g; const q = g.next(); const st0 = P.state(); if (!st0.moving && !st0.act && !g.queue) g.follow(); const t0 = g.time; for (let k = 0; k < 40; k++) { P.skip(.5); const s = P.state(); if (!s.moving && !s.act && !g.queue) break; } return { id: q.id, dt: g.time - t0, t: g.time, st: P.state() }; }); n++;
  const S = r.st, key = [S.stage, S.fed, S.sacks, S.bread, S.woven.toFixed(1), S.called, S.fest].join(); if (key !== last) { log.push(`${r.t.toFixed(0).padStart(5)}秒 段階${S.stage} した事:${r.id} 鳥${S.birds} 輪${S.ring} 風${S.wind} 回転${S.omega} パン${S.bread} 袋山${S.pile} 帆${S.woven.toFixed(2)} 毛${S.wool} 空${S.day}`); console.log(log.at(-1)); await shot(String(log.length).padStart(2, '0') + '-' + r.id); last = key; } if (S.fest) { await p.evaluate(() => window.__p07.skip(14)); await shot('99-fest'); break; } T = r.t;
}
const e = await p.evaluate(() => window.__p07.state()); ok = e.fest === 1 && e.bread >= 15 && e.woven >= 4 && e.birds === 192 && !p.errs.filter(x => !/ReadPixels/.test(x)).length; console.log(ok ? 'OK 通しプレイ' : 'NG 通しプレイ', JSON.stringify(e), p.errs.filter(x => !/ReadPixels/.test(x))); await b.close(); s.close(); process.exit(ok ? 0 : 1);
