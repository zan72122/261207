// 統合版を「本物のタッチ入力・実時間」で触るための共通部品。verify.mjs と play-live.mjs が使う。
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function session(browser, url, vp, dsf) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: true, isMobile: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('request', q => { if (!/^(file|data|blob):/.test(q.url())) errs.push('外部通信 ' + q.url()); });
  await page.goto(url); const cdp = await ctx.newCDPSession(page), pr = (f, a) => page.evaluate(f, a);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1 })) });
  const scr = pts => pr(q => q.map(p => TOYBOX.probe.toScreen(p[0], p[1])), pts);
  const S = {
    page, ctx, errs, pr, scr, touch,
    tap: async p => { await touch('touchStart', [p]); await sleep(60); await touch('touchEnd', []); },
    // 舞台座標の {path, ms} を実時間どおりになぞる（送信が遅れたら途中の点は飛ばす）
    async gesture(h) {
      const pts = await scr(h.path); await touch('touchStart', [pts[0]]);
      if (pts.length === 1) await sleep(Math.max(60, Math.min(h.ms || 70, 400)));
      else { let L = 0; const s = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += d; return d; }), t0 = Date.now(); for (let u = 0; u < 1;) { u = Math.min(1, Math.max(.02, (Date.now() - t0) / h.ms)); let d = L * u, i = 0; while (i < s.length - 1 && d > s[i]) d -= s[i++]; const f = s[i] ? Math.min(1, d / s[i]) : 1; await touch('touchMove', [[pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]]); await sleep(8); } }
      await touch('touchEnd', []);
    },
    until: async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pr(f)) return true; await sleep(60); } return false; },
    grab: () => pr(() => { const s = document.getElementById('stage'), c = window.__c || (window.__c = document.createElement('canvas')); c.width = 200; c.height = 150; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s, 0, 0, 200, 150); return Array.from(q.getImageData(0, 0, 200, 150).data); }),
    dif: (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18) n++; return n / (a.length / 4); },
    async enter(i) { const c = (await scr([await pr(i => { const c = TOYBOX.probe.cell(i); return [c.x + c.w / 2, c.y + c.h / 2]; }, i)]))[0]; await S.tap(c); return S.until(() => TOYBOX.probe.scene() === 'room'); },
    async home() { await S.tap(await pr(() => TOYBOX.probe.home())); return S.until(() => TOYBOX.probe.scene() === 'hub'); },
  };
  return S;
}
