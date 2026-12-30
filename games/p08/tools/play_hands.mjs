// 通しプレイ試験の「手」。5歳児と同じく、画面を指でタップするかドラッグするだけ。ページの中の時間は __pt.run で進める。
import { installRecorder } from './play_page.mjs';
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wait = ms => new Promise(r => setTimeout(r, ms));

export async function hands(page, { seed = 1, dir, shots = true, fs, shake = 10, dpr }) {
  const rnd = rng(seed), W = () => page.viewportSize(), errs = [], cdp = await page.context().newCDPSession(page), shotsTaken = [], seenKey = new Set(), misses = [], noResp = []; let taps = 0, lost = 0, drags = 0, evN = 0, tShots = 0;
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|swiftshader|GL Driver|software WebGL/i.test(t))) errs.push([m.type(), t.slice(0, 300), h.where]); }); page.on('pageerror', e => errs.push(['例外', (e.stack || e.message).slice(0, 500), h.where]));
  const ev = (f, a) => page.evaluate(f, a);
  const h = {
    where: 'title', page, rnd, ev, errs, misses, noResp, shotsTaken, wait, get taps() { return taps; }, get lost() { return lost; }, get drags() { return drags; }, get shotSeconds() { return tShots; },
    async ready() { await page.waitForFunction('window.__ready===true', null, { timeout: 240000, polling: 200 }); if (process.env.PT_CSS) await page.addStyleTag({ content: process.env.PT_CSS }); await ev(installRecorder); evN = 0; },
    /** 描いて1枚残す */
    async shot(name) {
      if (!shots) return; const t = Date.now(); await ev(() => { window.__p08.renderFrame(); }); await wait(80); const f = `${dir}/${String(shotsTaken.length).padStart(2, '0')}_${name}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 88, timeout: 120000 }); const l = await ev(() => { const l = window.__pt?.look(); return l && { step: l.step, seen: l.goalSeen, trail: l.trail.length, t: window.__pt.t }; }); shotsTaken.push({ f, ...l }); tShots += (Date.now() - t) / 1000;
    },
    look: () => ev(() => window.__pt.look()), state: () => ev(() => window.__p08.parts.game.state()),
    /** 時間をすすめる。初めての見せ場では途中で1枚撮る */
    async run(sec, until, showy = true) {
      let left = sec, s; for (;;) {
        const r = await ev(([sec, until, n]) => { const R = window.__pt, t = R.t, s = R.run(sec, until ? `(${until})||R.events.length>${n}` : `R.events.length>${n}`); return { s, dt: R.t - t, ev: R.events.slice(n), n: R.events.length, stop: until ? !!new Function('s', 'R', 'return ' + until)(s, R) : false }; }, [left, until || '', evN]);
        s = r.s; h.where = s.step; left -= r.dt; evN = r.n; for (const [, k, id] of r.ev) { const key = k === 'light' ? 'light_' + id : k === 'boatHome' ? 'boat_' + (id || 0) : k; if (!showy || !shots || seenKey.has(key) || !/^light_(westq|plaza|upper|town1|town2|island|eastq)|^boat_(0|2|5)|bridgeDown|clock|lighthouse|finale|^ferry|^deliver|^pour/.test(key)) continue; seenKey.add(key); await ev(d => { window.__pt.run(d); }, key === 'pour' ? .7 : 1.5); await h.shot('連鎖_' + key); }
        if (r.stop || left <= .001) return s;
      }
    },
    /** 本物の指のタップ */
    async tap(x, y, why = '', exact = false) {
      const { width: w, height: hh } = W(); if (!exact) { x += (rnd() + rnd() - 1) * shake; y += (rnd() + rnd() - 1) * shake; } x = Math.min(w - 2, Math.max(2, x)); y = Math.min(hh - 2, Math.max(2, y));
      const el = await ev(([x, y]) => { window.__pt.hit = null; const e = document.elementFromPoint(x, y); return e?.id === 'c' ? 'c' : e?.closest?.('button')?.className || e?.className?.baseVal || e?.className || e?.tagName; }, [x, y]);
      await page.touchscreen.tap(x, y); taps++; const hit = await ev(() => { window.__pt.noteTap(); return window.__pt.hit; }); if (el === 'c' && !hit) { lost++; noResp.push([h.where, why, 'タップがゲームに届かない', Math.round(x), Math.round(y)]); } else if (hit && !hit.vis && !hit.busy && !hit.sail) { const v = await ev(() => { const R = window.__pt, n = R.vis; R.run(1); return R.vis - n; }); if (!v) noResp.push([h.where, why, '1秒たっても画面に変化なし' + (hit.snd ? '（音だけ）' : ''), hit.kind, hit.id, Math.round(x), Math.round(y)]); } return { el, ...hit };
    },
    touch: (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: p[2] ?? i, radiusX: 12, radiusY: 12, force: 1 })) }),
    /** 指でなでて見まわす */
    async drag(dx, dy = 0, { from, n = 10, lift = true } = {}) {
      const { width: w, height: hh } = W(), x0 = from?.[0] ?? w / 2 - dx / 2, y0 = from?.[1] ?? hh * .45; await h.touch('touchStart', [[x0, y0]]); for (let i = 1; i <= n; i++) { await h.touch('touchMove', [[x0 + dx * i / n, y0 + dy * i / n]]); await ev(() => { window.__pt.run(1 / 30); }); } if (lift) await h.touch('touchEnd', []); drags++; await ev(() => { window.__pt.noteDrag(); });
    },
    button: sel => ev(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height } : null; }, sel),
    async start(shotName) { await ev(() => { window.__pt.run(2.5); }); if (shotName) await h.shot(shotName); const b = await h.button('.go'); await page.touchscreen.tap(b.x, b.y); const s = await ev(() => { window.__pt.run(1 / 30); return window.__pt.s; }); if (!await ev(() => document.getElementById('hud').classList.contains('on'))) errs.push(['進行', '始めるボタンを押しても始まらない', 'title']); return s; },
    report: () => ev(() => window.__pt.report()),
  };
  return h;
}

/** 素直な子の1手：見えている目標か、光の道の先をさわる。どちらも見えなければ見まわす */
export async function followOnce(h, o = {}) {
  const l = await h.look(), s = l.state; h.where = s.step; if (s.done) return l;
  if (s.sailing) { await h.run(3, '!s.sailing'); return l; } if (s.busy || s.show) { await h.run(5, '!s.busy&&!s.show'); await h.run(o.think ?? .5); return l; }
  let a = null; const w = h.page.viewportSize(), ok = p => p && p.x > 12 && p.y > 12 && p.x < w.width - 12 && p.y < w.height - 12 && !(p.x < 120 && p.y > w.height - 120); const P = h.prev || { d: 9 }, same = Math.hypot(s.pos[0] - (P.x ?? 99), s.pos[2] - (P.z ?? 99)) < .5; h.still = same ? (h.still || 0) + 1 : 0; h.prev = { x: s.pos[0], z: s.pos[2] };
  if (l.goalSeen && ok(l.goal) && l.goal.d < 48) a = { ...l.goal, why: '目標 ' + l.kind + ' ' + (l.id || '') };
  else { const T = l.trail.filter(ok), t = h.still % 4 === 3 ? null : T[Math.max(0, T.length - 1 - (h.still % 4) * Math.ceil(T.length / 3))]; if (t) a = { ...t, why: '光の道' }; }          // 進まなければ、道の別の所 → 見まわす
  if (!a && (h.blind = (h.blind || 0) + 1) > 3) { h.blind = 0; (h.blindAt ||= []).push([s.step, ...s.pos.map(v => +v.toFixed(1)), +(l.trailTurn ?? 0).toFixed(2), l.trail.length]); a = { x: w.width * .5, y: w.height * .45, why: '手がかりが見えず前をさわる' }; } if (a) h.blind = 0;
  if (!a) { const turn = l.trailTurn ?? l.turn ?? 1; const px = Math.max(-520, Math.min(520, -turn / .00157)); await h.drag(Math.abs(px) < 120 ? 120 * Math.sign(px || 1) : px, 0); await h.run(.7); h.looks = (h.looks || 0) + 1; return l; }
  const hit = await h.tap(a.x, a.y, a.why); (h.log ||= []).push([s.step, a.why, hit.kind, hit.id ?? '', Math.round(a.x), Math.round(a.y), +(a.L ?? 0).toFixed(1), ...s.pos.map(v => +v.toFixed(1))]); if (a.why.startsWith('目標')) { const good = l.kind === 'gather' ? hit.kind === 'ground' : l.kind === 'sail' ? hit.kind === 'ferry' || (hit.kind === 'ground' && l.dist < 60) : hit.id === l.id || String(hit.id || '').endsWith('_' + l.id) || (hit.kind === 'ground' && hit.wall); if (!good) h.misses.push([s.step, a.why, '→', hit.kind, hit.id, `距離${a.d.toFixed(1)}m`, `見かけ${Math.round(l.goalPx)}px`, Math.round(a.x), Math.round(a.y)]); }
  await h.run(.3); await h.run(o.patience ?? 14, '(!s.walking&&!s.busy)||s.busy||s.show||s.done||s.sailing'); await h.run(o.think ?? (.5 + h.rnd() * .8)); return l;
}
