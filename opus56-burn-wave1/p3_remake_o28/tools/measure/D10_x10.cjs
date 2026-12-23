// D10 追加場面（390x844）：横つまみ／空から雲へ横切り／空タップ／ぶれタップ／手のひら先着。後半は描画なしの数値だけ
const path = require('path'), fs = require('fs');
const { probe, mark } = require('/home/user/261207/opus56-burn-wave1/p3_remake_o28/tools/scenes/_lib.cjs');
module.exports = { opts: { fps: 8, seed: 20, w: 390, h: 844, scale: .7 }, sheet: { n: 48, cols: 8, tw: 220 }, async run(g) {
  g.probe = probe; const R = {};
  await g.step(1);
  await g.ev(() => { window.__d = 0; const o = drop; window.drop = (c, n) => { if (!n) window.__d++; return o(c, n) } });
  const st = () => g.ev(() => ({ d: __d, pt: pt.length, grabs: clouds.filter(c => c.grab).map(c => c.id), ptr: [...ptr].map(([k, p]) => [k, p.o, p.g ? p.g.c.id : null, +p.mv.toFixed(0)]), cl: clouds.map(c => { camera(); const s = project(c.x, c.y, c.z); return [c.id, +s[0].toFixed(0), +s[1].toFixed(0), +c.R.toFixed(2), +c.sq.toFixed(2), +c.wring.toFixed(2)] }) }));
  // 画面の当たり地図
  R.map = {}; for (const [w, h] of [[390, 844], [844, 390], [1024, 768]]) R.map[w + 'x' + h] = await g.ev(([w, h]) => {
    const ow = cssW, oh = cssH; cssW = w; cssH = h; camera(); const un = unit(); const K = { cloud: 0, orb: 0, ground: 0, dead: 0 }; let vis = 0, n = 0, deadRows = {}; const stp = 6;
    const cs = clouds.map(c => { const s = project(c.x, c.y, c.z); return { id: c.id, s, hw: c.R * 1.6 * un + 26, hh: c.R * un + 30, sp: c.p.map(p => { const q = project(c.x + p.x, c.y + p.y, c.z + p.z); return [q[0], q[1], (p.r + .12) * un] }) } });
    const os = project(orb.x, orb.y, -8);
    for (let y = stp / 2; y < h; y += stp) for (let x = stp / 2; x < w; x += stp) { n++; let b = 1, k = null; for (const c of cs) { const d = Math.hypot((x - c.s[0]) / c.hw, (y - c.s[1]) / c.hh); if (d < b) { b = d; k = 'cloud' } } const d = Math.hypot(x - os[0], y - os[1]) / (1.35 * un + 30); if (d < 1 && (d < b * .8 || !k)) k = 'orb'; if (!k) k = ground(x, y) ? 'ground' : 'dead'; K[k]++; const r = (y / h * 20 | 0) * 5; (deadRows[r] = deadRows[r] || { cloud: 0, orb: 0, ground: 0, dead: 0 })[k]++; if (cs.some(c => c.sp.some(q => Math.hypot(x - q[0], y - q[1]) < q[2]))) vis++ }
    const pc = v => +(100 * v / n).toFixed(1); const out = { unit: +un.toFixed(2), hit: Object.fromEntries(Object.entries(K).map(([a, v]) => [a, pc(v)])), cloudPixels: pc(vis), rows: Object.fromEntries(Object.entries(deadRows).map(([r, o]) => { const t = o.cloud + o.orb + o.ground + o.dead; return [r, Object.entries(o).map(([k, v]) => k[0] + Math.round(100 * v / t)).join(' ')] })), clouds: cs.map(c => { const xs = c.sp.flatMap(q => [q[0] - q[2], q[0] + q[2]]), ys = c.sp.flatMap(q => [q[1] - q[2], q[1] + q[2]]); return { id: c.id, at: c.s.map(Math.round), seen: [Math.round(Math.max(...xs) - Math.min(...xs)), Math.round(Math.max(...ys) - Math.min(...ys))], hit: [Math.round(c.hw * 2), Math.round(c.hh * 2)] } }) }; cssW = ow; cssH = oh; camera(); return out }, [w, h]);
  g.rec = true; await g.step(.25);
  // A 横つまみ
  let c = await g.cloud('any'); mark(g, 'A横つまみ 開始'); await g.down(c.px - 55, c.py, 1); await g.down(c.px + 55, c.py, 2); R.pinch0 = await st(); let d0 = R.pinch0.d;
  for (let i = 1; i <= 6; i++) { await g.move(c.px - 55 + i * 7, c.py, 1); await g.move(c.px + 55 - i * 7, c.py, 2); await g.step(.125) } R.pinch1 = await st(); await g.step(.25); await g.up(c.px - 13, c.py, 1); await g.up(c.px + 13, c.py, 2); mark(g, 'A 離した'); await g.step(.75); R.pinch2 = await st();
  // B 空から始めて雲を横切る
  c = await g.cloud('any'); mark(g, 'B空から雲へ横切り'); R.cross0 = await st(); await g.drag([[c.px + 20, c.py + 95], [c.px, c.py], [c.px - 10, c.py - 70]], .5); await g.step(.6); R.cross1 = await st();
  // C 雲と街のあいだの空をタップ
  c = await g.cloud('any'); mark(g, 'C空タップ'); R.sky0 = await st(); await g.tap(c.px, c.py + 100, .1); await g.step(.5); R.sky1 = await st();
  // D 横に22pxぶれたタップ
  c = await g.cloud('any'); mark(g, 'D横22pxぶれタップ'); R.dr0 = await st(); await g.drag([[c.px, c.py], [c.px + 22, c.py + 3]], .2); await g.step(1); R.dr1 = await st();
  // E 手のひらが先・指が後
  c = await g.cloud('any'); mark(g, 'E手のひら先着5点'); R.palm0 = await st(); const Q = [[40, 90], [-10, 75], [-55, 55], [-70, 10], [0, 0]]; for (let i = 0; i < 5; i++) await g.down(c.px + Q[i][0], c.py + Q[i][1], i + 1); R.palm1 = await st(); await g.step(.6); R.palm2 = await st(); for (let i = 4; i >= 0; i--) await g.up(c.px + Q[i][0], c.py + Q[i][1], i + 1); await g.step(.5); R.palm3 = await st();
  g.rec = false; if (process.env.P3SHARD && process.env.P3SHARD !== '0') return;
  // 以下は数値だけ
  R.tap = []; for (const [dx, dy] of [[0, 0], [10, 0], [15, 0], [18, 0], [25, 0], [40, 0], [0, 10], [0, 18], [0, 25], [0, 40], [0, -18], [0, -25], [0, -40]]) for (const dur of [.15, .3]) { await g.step(1.8); c = await g.cloud('any'); const a = await st(); let mxs = 0; const id = c.id; await g.down(c.px, c.py, 1); const N = 5; for (let i = 1; i <= N; i++) { await g.move(c.px + dx * i / N, c.py + dy * i / N, 1); await g.ev(n => { __vt += n * 1000 / 60; __game.step(n, 1 / 60) }, Math.max(1, Math.round(dur * 60 / N))) } await g.up(c.px + dx, c.py + dy, 1); let hi = 0; for (let i = 0; i < 12; i++) { await g.ev(n => { __vt += n * 1000 / 60; __game.step(n, 1 / 60) }, 5); hi = Math.max(hi, await g.ev(id => { const c = clouds.find(c => c.id === id); return c ? c.sq : -9 }, id)) } const b = await st(); R.tap.push({ dx, dy, dur, drops: b.d - a.d, sqMax: +hi.toFixed(2), kind: c.q }) }
  // 雲の真下・真横をタップ：どこまで雲になるか
  R.off = []; for (const [ax, ay] of [[0, 1], [1, 0], [0, -1]]) for (const d of [20, 30, 40, 45, 50, 55, 60, 70, 80, 100, 140]) { await g.step(.5); c = await g.cloud('any'); const a = await st(); await g.down(c.px + ax * d, c.py + ay * d, 1); const m = await st(); await g.up(c.px + ax * d, c.py + ay * d, 1); R.off.push({ ax, ay, d, got: m.ptr[0] && m.ptr[0][1], same: m.ptr[0] && m.ptr[0][2] === c.id, newParts: m.pt - a.pt, R: +(c.m).toFixed(2) }) }
  // 速い払い：1コマ(60Hz)ごとに指と雲のずれ
  R.flick = []; for (const [vx, vy, ms] of [[90, 60, 200], [150, 0, 120], [-150, 0, 120], [0, 160, 120], [0, 320, 250]]) { await g.step(2); c = await g.cloud('any'); const a = await st(); const L = []; await g.down(c.px, c.py, 1); const N = Math.max(2, Math.round(ms / 16.67)); for (let i = 1; i <= N; i++) { await g.move(c.px + vx * i / N, c.py + vy * i / N, 1); await g.ev(() => { __vt += 1000 / 60; __game.step(1, 1 / 60) }); const s = await g.ev(id => { camera(); const c = clouds.find(c => c.id === id); if (!c) return null; const p = project(c.x, c.y, c.z); return [p[0], p[1], c.wring, c.emit] }, c.id); L.push(s && [Math.round(c.px + vx * i / N - s[0]), Math.round(c.py + vy * i / N - s[1]), +s[2].toFixed(2), +s[3].toFixed(2)]) } await g.up(c.px + vx, c.py + vy, 1); const x1 = await g.ev(id => { const c = clouds.find(c => c.id === id); return c && { x: c.x, vx: c.vx } }, c.id); await g.step(1.5); const b = await st(); const x2 = await g.ev(id => { const c = clouds.find(c => c.id === id); return c && { x: c.x, vx: c.vx, grab: !!c.grab } }, c.id); R.flick.push({ vx, vy, ms, startX: Math.round(c.px), drops: b.d - a.d, last: L.slice(-1)[0], maxLag: Math.max(...L.filter(Boolean).map(q => Math.hypot(q[0], q[1]))) | 0, x1, x2, merged: b.cl.length < a.cl.length }) }
  // cancel・画面外・同じ番号の指がもう一度おりる
  const cev = (type, id) => g.ev(({ type, id }) => document.getElementById('c').dispatchEvent(new PointerEvent(type, { pointerId: id, bubbles: true })), { type, id });
  await g.step(2); c = await g.cloud('any'); await g.down(c.px, c.py, 1); await g.step(.2); await g.move(c.px + 40, c.py, 1); await cev('pointercancel', 1); R.cancel = await st(); await g.step(1); 
  c = await g.cloud('any'); await g.down(c.px, c.py, 1); await g.move(420, c.py - 20, 1); await g.step(.3); R.outside = await st(); await g.up(420, c.py - 20, 1); await g.step(.2); R.outside2 = await st(); await g.step(2);
  c = await g.cloud('any'); await g.down(c.px, c.py, 7); await g.step(.2); await g.down(200, 700, 7); await g.up(200, 700, 7); R.reuse = await st(); await g.step(4); R.reuse4s = await st();
  // 2本指で2つの雲を持って近づける
  fs.writeFileSync(path.join(__dirname, 'nums.json'), JSON.stringify(R, null, 0));
} };
