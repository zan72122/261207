// c229 browser verification: serves games/c229 locally, drives it with real touch events (CDP),
// writes screenshots to shots/ and a JSON record to tools/verify-report.json.
// usage: node tools/verify.cjs   (needs the preinstalled Playwright + Chromium)
'use strict';
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.txt': 'text/plain', '.md': 'text/plain' };

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        rsp.writeHead(404);
        return rsp.end();
      }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const srv = await serve();
  const ORIGIN = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const report = { origin: 'local', cases: {}, external: [], errors: [], requests: 0 };

  async function open(w, h, manual = true) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      report.requests++;
      if (!url.startsWith(ORIGIN) && !url.startsWith('data:')) {
        report.external.push(url);
        return route.abort();
      }
      return route.continue();
    });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => report.errors.push('pageerror ' + e.message));
    pg.on('console', (m) => {
      if (m.type() === 'error') report.errors.push('console ' + m.text());
    });
    await pg.goto(ORIGIN + '/index.html' + (manual ? '?manual' : ''));
    await pg.waitForFunction(() => window.__c229);
    const cdp = await ctx.newCDPSession(pg);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const api = {
      pg,
      ctx,
      async drag(x0, y0, x1, y1, midShot) {
        await touch('touchStart', x0, y0);
        const n = 10;
        for (let i = 1; i <= n; i++) await touch('touchMove', x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
        if (midShot) await api.shot(midShot, true);
        await touch('touchEnd', x1, y1);
      },
      adv: (s) => pg.evaluate((s) => __c229.advance(s), s),
      snap: () => pg.evaluate(() => __c229.snapshot()),
      anc: () => pg.evaluate(() => __c229.anchors()),
      reset: () => pg.evaluate(() => __c229.reset()),
      async shot(name, render) {
        if (render) await pg.evaluate(() => __c229.render());
        await pg.screenshot({ path: path.join(SHOTS, name) });
        (report.shots = report.shots || []).push(name);
      },
      async until(pred, max = 60, step = 0.25) {
        for (let t = 0; t < max; t += step) {
          const s = await api.snap();
          if (pred(s)) return s;
          await api.adv(step);
        }
        throw new Error('until timeout ' + pred.toString());
      },
    };
    return api;
  }
  const must = (cond, msg) => {
    if (!cond) throw new Error('ASSERT ' + msg);
  };
  const pickOne = (s) => ({
    state: s.last && s.last.state,
    press: s.last && s.last.press,
    release: s.last && s.last.release,
    d: s.last && s.last.d,
    far: s.last && s.last.far,
  });

  const P = await open(1194, 834);
  const { drag, adv, snap, anc, reset, shot, until } = P;

  // ---------------- A. three-case contrast on the salt jar (kitchen start, H = 834)
  const A = {};
  // A1 SORA: press on the empty floor
  await reset();
  await adv(3);
  let a = await anc();
  let before = await snap();
  await drag(300, 700, 420, 640);
  let s = await snap();
  must(s.last.state === 'SORA', 'A1 SORA');
  await adv(1.2);
  await shot('03-sora.png');
  await adv(10);
  let s2 = await snap();
  must(s2.bubbles === 0 && s2.targets.salt === 'AVAILABLE' && s2.pickable.includes('salt'), 'A1 nothing shifted');
  A.SORA = { input: pickOne(s), saltAnchor: [Math.round(a.salt[0].x), Math.round(a.salt[0].y)], camYawBefore: before.camYaw, camYawAfter: s2.camYaw, camPosBefore: before.camPos, camPosAfter: s2.camPos, saltState: s2.targets.salt, bubbles: s2.bubbles, pickable: s2.pickable, jars: s2.meshes.salt, jarsBefore: before.meshes.salt };
  // A2 ICHIMIRI: small drag on the jar (mid-drag ring captured)
  await reset();
  await adv(3);
  a = await anc();
  before = await snap();
  const sx = Math.round(a.salt[0].x) + 2,
    sy = Math.round(a.salt[0].y) + 2;
  await drag(sx, sy, sx + 60, sy, '02-ring.png');
  s = await snap();
  must(s.last.state === 'ICHIMIRI' && s.targets.salt === 'SHIFTED', 'A2 ICHIMIRI');
  await adv(0.8);
  const swapped = (await snap()).meshes.salt;
  s2 = await until((q) => q.perMember.mama === 1, 20);
  await adv(0.5);
  await shot('04-ichimiri.png');
  s2 = await snap();
  A.ICHIMIRI = { input: pickOne(s), jarsBefore: before.meshes.salt, jarsAfter: swapped, saltState: s2.targets.salt, mamaBubbles: s2.perMember.mama, mamaTilt: s2.tilt.mama, mamaSuspects: s2.suspects.mama, log: s2.log, pickable: s2.pickable };
  // A3 BARE: long drag on the jar (mid-drag ring captured outside)
  await reset();
  await adv(3);
  a = await anc();
  before = await snap();
  await drag(sx, sy, sx + 400, sy, '02b-ring-out.png');
  s = await snap();
  must(s.last.state === 'BARE' && s.targets.salt === 'BARE', 'A3 BARE');
  await adv(0.9);
  await shot('05-bare.png');
  const atBare = (await snap()).meshes.salt;
  await adv(60);
  s2 = await snap();
  must(JSON.stringify(s2.meshes.salt) === JSON.stringify(atBare), 'A3 no auto-correction');
  must(s2.bubbles === 0 && s2.exposed === 1 && !s2.pickable.includes('salt'), 'A3 no bubble, locked');
  // pressing the far jar again is now just a SORA (it is no longer a target)
  a = await anc();
  await drag(Math.round(a.salt[0].x), Math.round(a.salt[0].y), Math.round(a.salt[0].x) + 50, Math.round(a.salt[0].y));
  const again = await snap();
  A.BARE = { input: pickOne(s), jarsBefore: before.meshes.salt, jarsAt: atBare, jarsAfter60s: s2.meshes.salt, saltState: s2.targets.salt, bubbles: s2.bubbles, exposed: s2.exposed, mamaStack: s2.stacks.mama, pickable: s2.pickable, pressAgain: again.last.state };
  report.cases.A = A;

  // ---------------- B. full play, every drag inside the ring, order salt>mug>shoes>key>cushion>remote
  async function dragTarget(id, idx, dx, dy, mid) {
    const an = await anc();
    const p = an[id][idx];
    await drag(Math.round(p.x), Math.round(p.y), Math.round(p.x + dx), Math.round(p.y + dy), mid);
    return snap();
  }
  async function untilStage(n) {
    await until((q) => q.phase === 'PLAY' && q.stage === n, 60);
    await adv(1.0);
  }
  const B = { steps: [] };
  await reset();
  await adv(3);
  await shot('06-kitchen.png');
  B.steps.push(pickOne(await dragTarget('salt', 0, 60, 0)));
  await until((q) => q.job === null && q.targets.salt === 'USED', 30);
  B.steps.push(pickOne(await dragTarget('mug', 0, -50, 30)));
  await until((q) => q.job && q.job.endsWith('MUTUAL'), 30);
  await adv(1.6);
  await shot('07-mutual.png');
  B.afterKitchen = await snap();
  await untilStage(1);
  await adv(3.0);
  await shot('08-genkan-hint.png');
  B.steps.push(pickOne(await dragTarget('shoes', 1, 30, 40)));
  await until((q) => q.job === 'ARE:shoes:USE', 20);
  await adv(1.3);
  await shot('09-shoes.png');
  await until((q) => q.job === null, 30);
  B.steps.push(pickOne(await dragTarget('key', 0, -40, 10)));
  await adv(0.3);
  await shot('10-key-hop.png');
  await until((q) => q.job && q.job.endsWith('MUTUAL'), 30);
  await adv(1.5);
  await shot('11-key-mutual.png');
  B.afterGenkan = await snap();
  await untilStage(2);
  B.steps.push(pickOne(await dragTarget('cushion', 1, 70, 0)));
  await adv(0.35);
  await shot('12-cushion-swap.png');
  await until((q) => q.targets.cushion === 'USED', 30);
  await adv(0.4);
  await shot('13-cushion-are.png');
  await until((q) => q.job === null, 30);
  B.steps.push(pickOne(await dragTarget('remote', 0, 30, -20)));
  await until((q) => q.job === 'ARE:remote:USE', 20);
  await adv(1.3);
  await shot('14-remote.png');
  await until((q) => q.job && q.job.endsWith('MUTUAL'), 30);
  await adv(1.6);
  await shot('15-remote-mutual.png');
  B.afterLiving = await snap();
  await until((q) => q.phase === 'SHOW', 60);
  await adv(4.0);
  await shot('16-fin-oowarai.png');
  await until((q) => q.phase === 'OVERVIEW', 30);
  await adv(3);
  await shot('17-overview.png');
  B.end = await snap();
  must(B.end.finale === 'FIN_OOWARAI' && B.end.bubbles === 6 && B.end.laughs === 3, 'B oowarai');
  // replay by tapping the arrow
  const rp = await P.pg.evaluate(() => __c229.replayScreen());
  await drag(Math.round(rp.x), Math.round(rp.y), Math.round(rp.x), Math.round(rp.y));
  await adv(0.2);
  B.afterReplay = await snap();
  must(B.afterReplay.phase === 'PLAY' && B.afterReplay.stage === 0 && B.afterReplay.bubbles === 0, 'B replay');
  report.cases.B = B;

  // ---------------- C. mixed: BARE / ICHIMIRI / SORA → FIN_KUSUKUSU
  const C = { steps: [] };
  await reset();
  await adv(3);
  C.steps.push(pickOne(await dragTarget('salt', 1, -380, 60)));
  await until((q) => q.job === null, 20);
  C.steps.push(pickOne(await dragTarget('mug', 0, 40, 40)));
  await untilStage(1);
  await drag(1000, 720, 760, 650); // empty genkan floor → SORA (camera turns)
  C.steps.push(pickOne(await snap()));
  await adv(0.8);
  C.steps.push(pickOne(await dragTarget('shoes', 0, -20, 30)));
  await until((q) => q.job === null && q.targets.shoes === 'USED', 30);
  C.steps.push(pickOne(await dragTarget('key', 0, -300, 120)));
  await adv(0.9);
  await shot('18-key-drop.png');
  await untilStage(2);
  C.steps.push(pickOne(await dragTarget('remote', 0, 30, 30)));
  await until((q) => q.job === null && q.targets.remote === 'USED', 30);
  C.steps.push(pickOne(await dragTarget('cushion', 2, 120, 300)));
  await adv(1.0);
  await shot('19-cushion-drop.png');
  await until((q) => q.phase === 'SHOW', 60);
  await adv(4.0);
  await shot('20-fin-kusukusu.png');
  C.end = await snap();
  must(C.end.finale === 'FIN_KUSUKUSU' && C.end.bubbles === 3 && C.end.exposed === 3, 'C kusukusu');
  report.cases.C = C;

  // ---------------- D. every drag too far → FIN_SHIIN
  const D = { steps: [] };
  await reset();
  await adv(3);
  D.steps.push(pickOne(await dragTarget('salt', 0, 420, 0)));
  D.steps.push(pickOne(await dragTarget('mug', 0, 300, 120)));
  await untilStage(1);
  D.steps.push(pickOne(await dragTarget('shoes', 0, 330, 60)));
  D.steps.push(pickOne(await dragTarget('key', 0, -320, 160)));
  await untilStage(2);
  D.steps.push(pickOne(await dragTarget('remote', 0, 260, 220)));
  D.steps.push(pickOne(await dragTarget('cushion', 0, -200, 320)));
  await until((q) => q.phase === 'SHOW', 60);
  await adv(4.0);
  await shot('21-fin-shiin.png');
  await until((q) => q.phase === 'OVERVIEW', 30);
  await adv(3);
  await shot('22-overview-bare.png');
  D.end = await snap();
  must(D.end.finale === 'FIN_SHIIN' && D.end.bubbles === 0 && D.end.exposed === 6 && D.end.laughs === 0, 'D shiin');
  report.cases.D = D;

  // ---------------- E. order matters: kitchen mug first
  const E = {};
  await reset();
  await adv(3);
  await dragTarget('mug', 0, -40, 20);
  await until((q) => q.job === null && q.targets.mug === 'USED', 30);
  await dragTarget('salt', 0, 50, 0);
  await until((q) => q.job && q.job.endsWith('PUZZLED'), 30);
  await adv(0.6);
  await shot('23-order-mug-first.png');
  E.end = await snap();
  report.cases.E = { log: E.end.log, laughs: E.end.laughs, suspects: E.end.suspects };

  // ---------------- browser cross-check of all 8 stage orders (all ICHIMIRI)
  const orders = [];
  for (let m = 0; m < 8; m++) {
    await reset();
    await adv(3);
    const seq = [];
    for (let st = 0; st < 3; st++) {
      const ids = [['salt', 'mug'], ['shoes', 'key'], ['remote', 'cushion']][st];
      if ((m >> st) & 1) ids.reverse();
      if (st > 0) await untilStage(st);
      for (const id of ids) {
        seq.push(id);
        await dragTarget(id, 0, 40, 10);
        await until((q) => q.job === null && q.targets[id] === 'USED', 40);
      }
    }
    await until((q) => q.phase === 'SHOW', 60);
    const q = await snap();
    orders.push({ order: seq.join('>'), laughPairs: q.laughPairs, log: q.log, finale: q.finale });
  }
  report.orders = orders;
  await P.ctx.close();

  // ---------------- F. iPad Pro 12.9 landscape
  const F = await open(1366, 1024);
  await F.adv(4);
  await F.shot('24-ipad-1366.png');
  report.cases.F = { anchors: await F.anc() };
  await F.ctx.close();

  // ---------------- G. real-time loop (no manual stepping)
  const Gp = await open(1194, 834, false);
  await Gp.pg.waitForTimeout(2500);
  const ga = await Gp.anc();
  await Gp.drag(Math.round(ga.salt[0].x), Math.round(ga.salt[0].y), Math.round(ga.salt[0].x) + 50, Math.round(ga.salt[0].y));
  let gs;
  for (let i = 0; i < 40; i++) {
    await Gp.pg.waitForTimeout(500);
    gs = await Gp.snap();
    if (gs.perMember.mama === 1) break;
  }
  report.cases.G = { realtimeMamaBubbles: gs.perMember.mama, log: gs.log, t: gs.last && gs.last.t };
  await Gp.shot('25-realtime.png');
  await Gp.ctx.close();

  await browser.close();
  srv.close();
  fs.writeFileSync(path.join(__dirname, 'verify-report.json'), JSON.stringify(report, null, 1));
  console.log('external', report.external.length, 'errors', report.errors.length, 'requests', report.requests);
  console.log(report.errors.join('\n'));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
