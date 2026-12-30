// 実際のタッチ入力で最初から最後まで遊ぶ。目当て(goal)だけを頼りに、画面座標へ指を置く。
// node tools/play.mjs <名前> [plays=1] [seed=1] [sloppy=0..1] [shots=1] [w h] [stop=治した人数で打ち切り]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { execSync } from 'node:child_process';
const pw = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , name, plays = 1, seed = 1, sloppy = 0, shots = 0, w = 1194, h = 834, q = ''] = process.argv; const S = process.env.SHOTDIR || 'logs/shots';
let r0 = (+seed * 7919 + 13) >>> 0; const rnd = () => { let t = (r0 = (r0 + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
const cx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: true, deviceScaleFactor: +process.env.DPR || 1 }); const p = await cx.newPage(); const errs = [];
p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message, e.stack?.split('\n').slice(0, 5).join('\n')); }); p.on('console', m => { if (m.type() === 'error') { errs.push(m.text()); console.log('CE', m.text()); } });
await p.goto('file://' + process.cwd() + `/index.html?test&dpr=${process.env.DPR || 1}&seed=${seed}&${q}`); await p.waitForFunction('window.ready', null, { timeout: 90000 }); const cdp = await cx.newCDPSession(p);
const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.max(1, Math.min(+w - 2, x)), y: Math.max(1, Math.min(+h - 2, y)), id: 1 }] });
const step = n => p.evaluate(n => { __game.step(n); const g = __game.goal(), s = __game.state(); return { g, s }; }, n); let sn = 0;
const snap = async t => { if (!+shots) return; if (sn < (+process.env.SNAPFROM || 0)) { sn++; return; } fs.mkdirSync(S, { recursive: true }); await p.evaluate('__game.render()'); await p.screenshot({ path: `${S}/${name}_${String(sn++).padStart(3, '0')}_${t}.png` }); };
let held0 = -1, wait0 = 0; const margins = []; const out = { name, seed: +seed, sloppy: +sloppy, view: [+w, +h], input: 'CDP touch', plays: [] }; let st = await step(10), same = 0, lastN = -1; const wall = Date.now();
for (let k = 0; k < +plays; k++) {
  const pick = [], stuckAt = []; let done = false, tEnd0 = 0, verbs = {}, lastNow = null, idle = 0, attempts = 0, touches = 0, t0 = st.s.t, logs = null, ended = false;
  while (!done) {
    if (Date.now() - wall > (+process.env.LIMIT || 560) * 1000) { stuckAt.push('time limit'); break; }
    const { g, s } = st; if (s.now !== lastNow) { lastNow = s.now; if (s.now) console.log(`  [${(s.t - t0).toFixed(0)}s] ${s.now}`); }
    if (s.ended && !ended) { ended = true; logs = await p.evaluate('__game.log()'); await snap('ending'); console.log('  ended'); }
    if (s.days > k || (process.env.PREF && s.done.includes(process.env.PREF) && g)) { done = true; await snap('after'); break; }
    if (!g) { st = await step(12); idle += 12; if (idle > 60 * 40) { stuckAt.push({ why: 'no goal 40s', s }); break; } continue; } idle = 0;
    for (const [k, a] of [['from', g.from], ['to', g.to], ...(g.opts || []).map(o => ['opt', o.at])]) if (a) { const m = Math.min(a[0], a[1], w - a[0], h - a[1]); if (m < 46 && same === 1) margins.push([s.now, g.kind, k, Math.round(a[0]), Math.round(a[1]), s.shot]); } if (g.n === lastN) { same++; if (same > 80) { stuckAt.push({ why: 'goal never completes', g, s }); break; } } else { same = 0; lastN = g.n; verbs[s.now + ':' + g.kind] = (verbs[s.now + ':' + g.kind] || 0) + 1; if (+shots) { await step(20); await snap((s.now || 'choose') + '_' + g.kind); } }
    if (rnd() < +sloppy * .5) { await T('touchStart', rnd() * w, rnd() * h); await step(3); if (rnd() < .5) { await T('touchMove', rnd() * w, rnd() * h); await step(2); } await T('touchEnd'); st = await step(6); touches++; if (!st.g || st.g.n !== g.n) continue; }
    if (g.kind === 'choose' && g.opts.length < s.options.length && (held0 = held0 === g.n ? held0 : (wait0 = 0, g.n)) && wait0++ < 25) { st = await step(12); same--; continue; } // 来るものが全部そろうまで待ってから選ぶ（最長5秒）
    if (g.kind === 'choose' && process.env.PREF && s.options.includes(process.env.PREF) && !g.opts.some(o => o.id === process.env.PREF)) { st = await step(12); same--; continue; } touches++; const j = +sloppy * 22, J = () => (rnd() - .5) * 2 * j; st = await step(1); if (!st.g || st.g.n !== g.n) continue; const G = st.g;
    if (g.kind === 'choose' || g.kind === 'pick') { const o = g.opts.find(o => o.id === process.env.PREF) || g.opts[Math.floor(rnd() * g.opts.length)]; if (g.kind === 'choose') pick.push({ opts: g.opts.map(o => o.id), chose: o.id }); await T('touchStart', o.at[0] + J(), o.at[1] + J()); await step(4); await T('touchEnd'); st = await step(10); continue; }
    if (g.kind === 'tap') { await T('touchStart', G.from[0] + J(), G.from[1] + J()); await step(4); await T('touchEnd'); st = await step(8); if (+shots && same === 1) await snap('tap'); continue; }
    let [x, y] = G.from; x += J(); y += J(); await T('touchStart', x, y); st = await step(2); let t = 0; const drop = rnd() < +sloppy * .3 ? .5 : 9; const sx = x, sy = y; let mid = false;
    while (st.g && st.g.n === g.n && t < 16) {
      const c = st.g, R = c.r * c.ppu; let tx, ty; t += 3 / 60; if (t > drop) break;
      if (c.kind === 'drag') { const u = Math.min(1, t / .8), e = u * u * (3 - 2 * u); tx = sx + (c.to[0] - sx) * e; ty = sy + (c.to[1] - sy) * e - (c.via ? Math.sin(Math.PI * u) * c.ppu * .6 : 0); if (u >= 1) { if (c.hold || t < 1.0) { tx += Math.sin(t * 9) * c.ppu * .10; ty += Math.cos(t * 7) * c.ppu * .06; } else { tx += Math.sin(t * 9) * c.ppu * .3; ty += Math.cos(t * 9) * c.ppu * .12; if (t > 5) break; } } }
      else if (c.kind === 'circle') { const a = t * 7; tx = c.to[0] + Math.cos(a) * R; ty = c.to[1] + Math.sin(a) * R * .7; }
      else if (c.kind === 'rub') { tx = c.to[0] + Math.sin(t * 7) * R; ty = c.to[1] + Math.sin(t * 3.1) * R * .4; }
      else if (c.kind === 'swipe') { const u = Math.min(1, t / 1.3); tx = sx + (c.to[0] - sx) * u; ty = sy + (c.to[1] - sy) * u - Math.sin(Math.PI * u) * 60; if (u >= 1) break; }
      else throw new Error('kind ' + c.kind); await T('touchMove', tx + J() * .3, ty + J() * .3); st = await step(3); if (+shots && !mid && t > 1.1) { mid = true; await snap(g.kind); }
      if (c.kind === 'drag' && !c.hold && t > .84 && st.g && st.g.n === g.n && t < .9) { // まず一度放してみる
        await T('touchEnd'); st = await step(8); if (!st.g || st.g.n !== g.n) break; const f = st.g.from; await T('touchStart', f[0], f[1]); st = await step(2); t = .95; }
    }
    await T('touchEnd'); st = await step(6); if (+shots && (!st.g || st.g.n !== g.n)) { st = await step(20); await snap(g.kind + '_end'); }
  }
  const s = st.s; out.plays.push({ k: k + 1, finished: done, seconds: +(s.t - t0).toFixed(1), touches, order: (logs || await p.evaluate('__game.log()')).map(e => e.id), picks: pick, log: logs, verbs, broken: stuckAt }); console.log(`play ${k + 1}: ${done ? 'OK' : 'NG'} ${(s.t - t0).toFixed(0)}s touches ${touches}`, stuckAt.length ? JSON.stringify(stuckAt).slice(0, 700) : ''); console.log('  ' + out.plays[k].order.join(' > ')); if (!done) { await snap('STUCK'); break; } t0 = s.t; lastNow = null;
}
out.errors = errs; out.edge = margins; if (margins.length) console.log('edge', JSON.stringify(margins).slice(0, 900)); out.wall = (Date.now() - wall) / 1000; fs.mkdirSync('logs', { recursive: true }); fs.writeFileSync(`logs/${name}.json`, JSON.stringify(out, null, 1)); console.log('wall', out.wall, 'errors', errs.length); await b.close();
