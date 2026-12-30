// How often do two people get in each other's way?  Scripted parent + child, real down / move / up.
//   node clash.cjs                 roles (fixed / swapped / undecided) x design (off / on) x how much the colours are followed
//   node clash.cjs report | paired  the table / the same pairs with the design on against off, from clash.json
//   node clash.cjs coop            do deliberate two-hand moves still work with the design switched on?
// Needs playwright. Results are written next to this file as clash.json / coop.json.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');

/* ---------------- runs inside the page ---------------- */
function play({ seeds, ...rest }) { return seeds.map((seed) => pair({ seed, ...rest, start: seed % 2 }));
function pair({ seed, roles, follow, secs, start }) {
  const swap = roles === 'swap', NEAR = 110; // points: 2.3 cm on an 11-inch iPad, two hands are in each other's way
  const o = window.__o05, at = (x, y, z) => { const [a, b] = o.toScreen(x, y, z); return { x: a, y: b }; }, was0 = { ...o.G.ev };
  let r = seed * 7919 + 13;
  const R = (a = 1, b) => { r = (r * 16807) % 2147483647; const u = r / 2147483647; return b === undefined ? u * a : a + u * (b - a); };
  let gr = seed * 104729 + 7; // the game has dice of its own, so that both designs see the same people
  Math.random = () => { gr = (gr * 16807) % 2147483647; return gr / 2147483647; };
  const gauss = (s) => (R() + R() + R() + R() - 2) * 1.73 * s;
  const u = 834 / 10.1; // pixels per unit
  let nid = (window.fid = (window.fid || 0) + 1e6), clock = 0, shop = 0;
  const out = { same: 0, tangle: 0, item: 0, basket: 0, blind: 0, lost: 0, wrong: 0, acts: 0, split: 0, nearSwap: 0, swaps: 0, got: 0, hands: 0, slip: 0, times: [] };
  let near = false;
  const mk = (name, side, role) => ({ name, side, role, want: role, wait: R(0.2, 0.8), f: null, last: null, lastT: -9,
    // Every pair is a different pair: how well they aim, how quick they are, how much the child copies.
    ...(name === 'child' ? { aim: R(0.18, 0.4) * u, gap: [0.35, R(0.8, 1.6)], lag: [0.4, 3], speed: R(450, 800), mimic: R(0.1, 0.45) } : { aim: R(0.08, 0.16) * u, gap: [0.25, R(0.6, 1.1)], lag: [0.2, 2], speed: 900, mimic: 0.05 }) });
  // The parent sits on the right and has the basket, the child on the left picks. (start = 1: the other way round)
  const A = [mk('child', -1, start ? 'catch' : 'pick'), mk('parent', 1, start ? 'pick' : 'catch')];
  let swapAt = R(8, 14), lastSwap = -99;
  const clampX = (x) => Math.max(4, Math.min(1190, x)), clampY = (y) => Math.max(4, Math.min(830, y));
  // What a finger is on right now, as one comparable thing.
  const on = (a) => { const p = a.f && o.ptr.get(a.f.id); if (!p) return null;
    if (p.kind === 'item') return p.obj.slot && !p.obj.moved ? 'slot' + p.obj.slot.x + '/' + p.obj.slot.y : p.obj;
    if (p.kind === 'pair') return p.obj.g; if (p.kind === 'basket') return 'basket'; if (p.kind === 'blind') return 'blind' + p.obj; if (p.kind === 'big') return 'big'; return null; };
  const slotKey = (s) => 'slot' + s.x + '/' + s.y;
  const land = (a, b, plan) => {
    const x = clampX(plan.x + gauss(a.aim)), y = clampY(plan.y + gauss(a.aim)), id = nid++, theirs = on(b), recent = b.last === plan.key && clock - b.lastT < 0.3, bp = b.f && o.ptr.get(b.f.id), was = bp && bp.obj;
    out.acts++;
    const aimed = plan.key === theirs || recent;
    if (aimed) out.same++;
    a.last = plan.key; a.lastT = clock;
    o.down(id, x, y);
    a.f = { id, x, y, plan, t: 0 };
    const p = o.ptr.get(id), q = b.f && o.ptr.get(b.f.id);
    // Both fingers on one thing although neither meant to?
    let tan = null;
    if (p && q) { if (p.kind === 'pair' && p.obj === q.obj) tan = 'item'; else if (p.kind === 'basket' && q.kind === 'basket') tan = 'basket'; else if (p.kind === 'blind' && q.kind === 'blind' && p.obj === q.obj) tan = 'blind'; }
    if (tan) { out.tangle++; if (!aimed) out.slip++; out[tan]++; out.times.push(+(shop - lastSwap).toFixed(2)); if (shop - lastSwap < 4) out.nearSwap++; a.f.tan = b.f.tan = clock; }
    else if (q && b.f.plan.drag && was && was.b !== undefined && q.kind === 'none') out.lost++;
    const mine = p && (p.kind === plan.kind && (plan.kind !== 'item' || !plan.good || p.obj === plan.good || p.obj.name === plan.good.name));
    mine ? out.got++ : tan || out.wrong++;
  };
  const lift = (a) => { if (a.f) { o.up(a.f.id, false); a.f = null; } a.wait = R(a.gap[0], a.gap[1]); };
  const bk = (y) => at(o.W.bk.x, y, 2.9);
  const choose = (a, b) => {
    // Something on the floor: carry it to the basket.
    const floor = o.goods.filter((g) => g.state === 'free' && g.b && !g.big && !g.b.air && !g.b.inB);
    if (floor.length && R() < 0.3) { const g = floor[(R() * floor.length) | 0], s = at(g.b.x, g.b.y, g.b.z); return { kind: 'item', key: g, good: g, x: s.x, y: s.y, drag: true }; }
    const own = (s) => (s.x > 0.5 ? 1 : s.x < -0.5 ? -1 : 0);
    const mySide = (list) => (R() < follow ? list.filter((s) => own(s) !== -a.side) : list);
    if (R() < 0.14) {
      const c = mySide(o.cups).filter((s) => Math.abs(s.x - o.W.bk.x) > 2.9);
      if (c.length) { const s = c[(R() * c.length) | 0], open = o.blinds[s.cup].open.x > 0.6 && s.front && s.front.ready, q = at(s.x, open ? 0.95 : 1.4, open ? s.z : 1.05); return open ? { kind: 'item', key: slotKey(s), good: s.front, x: q.x, y: q.y, drag: R() < 0.5 } : { kind: 'blind', key: 'blind' + s.cup, x: q.x, y: q.y, hold: R(0.5, 1.2) }; }
    }
    const ready = o.slots.filter((s) => s.front && s.front.state !== 'top');
    let list = mySide(ready), s = null;
    if (R() < a.mimic * 0.3 && on(b) === 'basket') { const q = bk(1.5); return { kind: 'basket', key: 'basket', x: q.x + (R() < follow ? a.side * 2.07 : R(-1.9, 1.9)) * u, y: q.y, hold: R(0.6, 1.6) }; }
    { const t = on(b); if (t && t.b && !t.big && R() < a.mimic) { const q = at(t.b.x, t.b.y, t.b.z); return { kind: 'pair', key: t, x: q.x, y: q.y, drag: true }; } } // "I want that one"
    if (R() < a.mimic) { const k = on(b) || (clock - b.lastT < 1.2 && b.last); s = ready.find((q) => slotKey(q) === k); } // children want what the other one has
    s = s || list[(R() * list.length) | 0];
    const q = at(s.x, s.y + 0.45, s.z);
    return { kind: 'item', key: slotKey(s), good: { name: s.name }, x: q.x, y: q.y, drag: R() < 0.35 };
  };
  const act = (a, b, dt) => {
    a.wait -= dt;
    const f = a.f, p = f && o.ptr.get(f.id);
    if (f) {
      f.t += dt;
      if (f.tan && clock - f.tan > (a.name === 'child' ? 1.0 : 0.4) && p && (p.kind === 'pair' || (p.kind === 'basket' && a.want !== 'catch'))) { lift(a); return; } // the grown-up gives way first
      if (f.plan.hold && f.plan.kind === 'basket') { if (f.t > f.plan.hold) lift(a); return; }
      if (f.plan.kind === 'basket') {
        if (a.want !== 'catch') { lift(a); return; }
        const g = o.goods.filter((g) => g.state === 'free' && g.b && g.b.air && !g.b.inB).sort((m, n) => m.b.y - n.b.y)[0];
        if (g) { f.idle = 0; const s = at(g.b.x + g.b.vx * 0.2, 1.2, 3.9), c = at(o.W.bk.x, 1.2, 3.9), d = Math.max(-a.speed * dt, Math.min(a.speed * dt, s.x - c.x)); f.x = clampX(f.x + d); o.move(f.id, f.x, f.y); }
        else if ((f.idle = (f.idle || 0) + dt) > 2.2 && R() < dt * 0.7) { lift(a); a.once = 1; }
        return;
      }
      if (f.plan.kind === 'blind') { if (f.t > f.plan.hold) lift(a); return; }
      if (!f.plan.drag) { if (f.t > f.len) lift(a); else f.len = f.len || R(0.06, 0.15); return; }
      const t = bk(2.7), dx = t.x + (a.side * 20) - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy), m = a.speed * dt;
      if (d < 26 || f.t > 2.5) { lift(a); return; }
      f.x += (dx / d) * m; f.y += (dy / d) * m;
      o.move(f.id, f.x, f.y);
      return;
    }
    if (a.wait > 0) return;
    if (roles === 'free' && a.want === 'pick' && R() < 0.12) { a.want = 'catch'; a.next = 'pick'; a.at = shop + R(3, 7); }
    if (a.want === 'catch' && !a.once) {
      // The own grip when the colours are followed, otherwise anywhere along the basket.
      const s = bk(1.5), side = R() < follow ? a.side * (1.72 + 0.35) * u : R(-1.9, 1.9) * u;
      land(a, b, { kind: 'basket', key: 'basket', x: s.x + side, y: s.y - (R() < follow ? 10 : 0) });
      return;
    }
    a.once = 0;
    land(a, b, choose(a, b));
  };
  const sweep = { t: 0 };
  while (shop < secs && clock < secs * 9) {
    const ph = o.phase;
    if (ph === 'shop') {
      shop += 1 / 60;
      if (swap && shop > swapAt) { swapAt = shop + R(8, 14); lastSwap = shop; out.swaps++; A.forEach((a) => { a.next = a.want === 'pick' ? 'catch' : 'pick'; a.at = shop + R(a.lag[0], a.lag[1]); }); }
      A.forEach((a, i) => { if (a.next && shop > a.at) { a.want = a.next; a.next = null; } act(a, A[1 - i], 1 / 60); });
      const [m, n] = A, d = m.f && n.f ? Math.hypot(m.f.x - n.f.x, m.f.y - n.f.y) : 999;
      if (d < NEAR && !near) { near = true; out.hands++; } else if (d > NEAR * 1.3) near = false;
    } else {
      A.forEach((a) => a.f && lift(a));
      // Everything outside the shop is passed through as quickly as possible and not counted.
      if (ph === 'door' && !sweep.d) { sweep.d = 1; const i = nid++, j = nid++; o.down(i, 300, 500); o.down(j, 900, 500); o.update(1 / 60); o.up(i); o.up(j); }
      if (ph !== 'door') sweep.d = 0;
      if (ph === 'scan' && (sweep.t += 1 / 60) > 0.6) { sweep.t = 0; for (const y of [430, 520]) { const i = nid++; o.down(i, 30, y); for (let x = 30; x < 1170; x += 30) o.move(i, x, y); o.up(i); } }
      if ((ph === 'gift' || ph === 'eat') && (sweep.t += 1 / 60) > 0.25) { sweep.t = 0; const i = nid++; const g = ph === 'eat' && o.goods.find((q) => q.state === 'free' && q.b && !q.b.air), s = g ? at(g.b.x, g.b.y, g.b.z) : { x: 597 + R(-250, 250), y: 420 }; o.down(i, s.x, s.y); o.update(1 / 60); o.up(i); }
    }
    const dt = ph === 'shop' ? 1 / 60 : 1 / 30;
    o.update(dt);
    clock += dt;
  }
  A.forEach((a) => a.f && lift(a));
  out.mimic = +A[0].mimic.toFixed(2);
  out.split = (o.G.ev.split || 0) - (was0.split || 0);
  out.both = (o.G.ev.both || 0) - (was0.both || 0);
  out.min = shop / 60;
  out.seed = seed;
  return out;
}
}

/* Deliberate cooperation: the second hand means to take the same thing. How often does it work? */
function coop({ seed, n }) {
  const o = window.__o05, at = (x, y, z) => { const [a, b] = o.toScreen(x, y, z); return { x: a, y: b }; };
  let r = seed * 7919 + 13;
  const R = (a = 1, b) => { r = (r * 16807) % 2147483647; const u = r / 2147483647; return b === undefined ? u * a : a + u * (b - a); };
  Math.random = () => R();
  const gauss = (s) => (R() + R() + R() + R() - 2) * 1.73 * s, u = 834 / 10.1, step = (k) => { for (let i = 0; i < k; i++) o.update(1 / 60); };
  let id = 1;
  o.down(id, 300, 500); o.down(id + 1, 900, 500); step(2); o.up(id++); o.up(id++); step(150);
  const res = { share: [0, 0], sharePile: [0, 0], stretch: [0, 0], lift: [0, 0], holdOpen: [0, 0] };
  for (let i = 0; i < n; i++) {
    if (o.phase !== 'shop' || o.G.fill > o.G.cap - 3) break;
    step(70);
    const s = o.slots[(R() * 10) | 0], q = at(s.x, s.y + 0.45, s.z), a = id++, b = id++, k = i % 5;
    if (k === 0 || k === 1) {
      // 0: the parent holds the thing up in the air, the child grabs it.  1: the parent keeps it at its pile.
      o.down(a, q.x, q.y); step(6);
      const m = k ? [q.x, q.y] : [597 + R(-200, 200), 330];
      if (!k) for (let j = 1; j <= 12; j++) { o.move(a, q.x + (m[0] - q.x) * j / 12, q.y + (m[1] - q.y) * j / 12); step(2); }
      step(35);
      const g = o.ptr.get(a).obj;
      if (!g || !g.b) { o.up(a); continue; }
      const t = at(g.b.x, g.b.y, g.b.z);
      o.down(b, t.x + gauss(0.26 * u), t.y + gauss(0.26 * u));
      const key = k ? 'sharePile' : 'share';
      res[key][1]++; if (o.ptr.get(b) && o.ptr.get(b).kind === 'pair') res[key][0]++;
      for (let j = 1; j <= 14; j++) { o.move(a, t.x - j * 14, t.y); o.move(b, t.x + j * 14, t.y); step(2); }
      o.up(a); o.up(b);
      for (const f of [...o.goods]) if (f.state === 'free') { /* leave it to fall */ }
    } else if (k === 2) {
      const c = at(o.W.bk.x, 1.7, 3), e = 2.0 * u;
      o.down(a, c.x - e, c.y); step(8);
      o.down(b, c.x + e + gauss(0.26 * u), c.y + gauss(0.26 * u));
      res.stretch[1]++; if (o.hold.length === 2) res.stretch[0]++;
      step(10); o.up(a); o.up(b);
    } else if (k === 3 && o.big && o.big.g.state === 'top') {
      const m = o.big.g.mesh.position, c = at(m.x, m.y, m.z);
      o.down(a, c.x - 0.75 * u, c.y); step(8);
      o.down(b, c.x + 0.75 * u + gauss(0.2 * u), c.y + gauss(0.2 * u));
      res.lift[1]++; if (o.big.hands.length === 2) res.lift[0]++;
      step(4); o.up(a); o.up(b); step(80);
    } else if (k === 4) {
      const cu = o.cups.filter((c) => Math.abs(c.x - o.W.bk.x) > 3.1 && c.front), c = cu[(R() * cu.length) | 0];
      if (!c) continue;
      const p = at(c.x, 1.5, 1.05), d = at(c.x, 0.95, 0.4);
      o.down(a, p.x, p.y); step(35);
      o.down(b, d.x + gauss(0.26 * u), d.y + gauss(0.26 * u));
      res.holdOpen[1]++; if (o.ptr.get(b) && o.ptr.get(b).kind === 'item') res.holdOpen[0]++;
      step(5); o.up(b); step(5); o.up(a);
    } else { /* no big thing right now */ }
  }
  return res;
}

/* ---------------- outside ---------------- */
async function main() {
  const mode = process.argv[2] || 'table', T = { '.html': 'text/html', '.js': 'text/javascript' };
  const srv = http.createServer((q, s) => { const f = path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f)); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const kin = ['bunny', 'bear', 'frog', 'mouse'], friends = JSON.stringify(kin.map((k, i) => ({ kin: k, hat: ['apple', 'corn', 'milk', 'cheese'][i], hold: 'bread', gem: false, n: i })));
  const one = async (area, fn, arg) => {
    const c = await b.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true }), p = await c.newPage(), bad = [];
    p.on('pageerror', (e) => bad.push(e.message));
    await c.addInitScript((s) => localStorage.setItem('o05-friends', s), friends);
    await p.goto(`http://localhost:${srv.address().port}/?debug=step&area=${area}`);
    await p.waitForFunction(() => document.documentElement.dataset.ready === '1', { timeout: 60000 });
    const res = await p.evaluate(fn, arg);
    await c.close();
    if (bad.length) throw new Error(bad[0]);
    return res;
  };
  const jobs = [], rows = []; // three pairs play one after the other on the same page
  const seeds = +(process.env.SEEDS || 12), first = +(process.env.FIRST || 1), secs = +(process.env.SECS || 120);
  if (mode === 'coop') for (const area of [0, 1]) for (let s = first; s < first + seeds; s++) jobs.push([{ area, seed: s }, coop, { seed: s, n: 40 }]);
  else for (const roles of ['fixed', 'swap', 'free']) for (const area of [0, 1]) for (const follow of (process.env.FOLLOW || '0,0.5,1').split(',').map(Number)) for (let s = first; s < first + seeds; s += 3) jobs.push([{ roles, area, follow }, play, { seeds: [s, s + 1, s + 2].filter((k) => k < first + seeds), roles, follow, secs }]);
  let k = 0;
  await Promise.all(Array.from({ length: +(process.env.PAR || 4) }, async () => { while (k < jobs.length) { const [tag, fn, arg] = jobs[k++]; for (const r of [await one(tag.area, fn, arg)].flat()) rows.push({ ...tag, ...r }); } }));
  fs.writeFileSync(process.env.OUT || path.join(__dirname, mode === 'coop' ? 'coop.json' : 'clash.json'), JSON.stringify(rows));
  report(mode, rows);
  await b.close();
  srv.close();
}
function report(mode, rows) {
  if (mode === 'coop') {
    for (const area of [0, 1]) { const q = rows.filter((r) => r.area === area); console.log('design', area, ['share', 'sharePile', 'stretch', 'lift', 'holdOpen'].map((k) => { const a = q.reduce((n, r) => n + r[k][0], 0), t = q.reduce((n, r) => n + r[k][1], 0); return `${k} ${a}/${t}`; }).join('  ')); }
    return;
  }
  const key = (r) => [r.roles, r.area ? 'on ' : 'off', r.follow].join(), cells = [...new Set(rows.map(key))].sort();
  console.log('roles design follow |   n | acts/min | aimed at same | touched same /min (95% CI) | item basket blind | not meant | hands close | lost | wrong | both | near swap');
  for (const c of cells) {
    const q = rows.filter((r) => key(r) === c), m = (f) => q.reduce((n, r) => n + f(r) / r.min, 0) / q.length, v = q.map((r) => r.tangle / r.min);
    // Bootstrap over people (seeds), not over touches.
    let x = 12345; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647), B = [];
    for (let i = 0; i < 2000; i++) { let s = 0; for (let j = 0; j < v.length; j++) s += v[(rnd() * v.length) | 0]; B.push(s / v.length); }
    B.sort((a, b) => a - b);
    const f = (n, w = 5, d = 2) => n.toFixed(d).padStart(w), sw = q.reduce((n, r) => n + r.nearSwap, 0), tt = q.reduce((n, r) => n + r.tangle, 0);
    console.log(`${c.replace(/,/g, '    ').padEnd(18)} | ${f(q.length, 3, 0)} | ${f(m((r) => r.acts), 8, 1)} | ${f(m((r) => r.same), 8)} | ${f(m((r) => r.tangle), 6)} (${f(B[50], 4)}–${f(B[1949], 4)}) | ${f(m((r) => r.item))} ${f(m((r) => r.basket))} ${f(m((r) => r.blind))} | ${f(m((r) => r.slip), 9)} | ${f(m((r) => r.hands), 11)} | ${f(m((r) => r.lost), 4)} | ${f(m((r) => r.wrong))} | ${f(m((r) => r.both), 4)} | ${sw}/${tt}`);
  }
}
/* The same pair of people with the design on and off, difference per pair, bootstrap over pairs. */
function paired(rows) {
  const find = (roles, area, follow, seed) => rows.find((r) => r.roles === roles && r.area === area && r.follow === follow && r.seed === seed), seeds = [...new Set(rows.map((r) => r.seed))];
  const ci = (v) => { let x = 777; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647), B = [], m = v.reduce((a, b) => a + b, 0) / v.length; for (let i = 0; i < 4000; i++) { let q = 0; for (let j = 0; j < v.length; j++) q += v[(rnd() * v.length) | 0]; B.push(q / v.length); } B.sort((a, b) => a - b); return `${m >= 0 ? '+' : ''}${m.toFixed(2)} (${B[100].toFixed(2)}..${B[3899].toFixed(2)})`; };
  const M = { touched: 'tangle', item: 'item', basket: 'basket', 'not meant': 'slip', 'hands close': 'hands', wrong: 'wrong' };
  const line = (name, roles, [a1, f1], [a0, f0]) => console.log(`${name.padEnd(34)} ${roles.padEnd(6)}`, Object.entries(M).map(([k, m]) => { const v = seeds.map((s) => [find(roles, a1, f1, s), find(roles, a0, f0, s)]).filter((q) => q[0] && q[1]).map(([p, q]) => p[m] / p.min - q[m] / q.min); return `${k} ${ci(v)}`; }).join(' | '));
  for (const roles of ['fixed', 'swap', 'free']) {
    line('design on - off, nobody follows', roles, [1, 0], [0, 0]);
    line('design on - off, everybody follows', roles, [1, 1], [0, 1]);
    line('on+follow all - off+follow none', roles, [1, 1], [0, 0]);
    line('on+follow half - off+follow none', roles, [1, 0.5], [0, 0]);
  }
  for (const area of [0, 1]) { // roles against each other
    const v = (m, a, b) => ci(seeds.map((s) => { const p = find(a, area, 0, s), q = find(b, area, 0, s); return p[m] / p.min - q[m] / q.min; }));
    console.log(`design ${area ? 'on ' : 'off'}  swap - fixed: touched ${v('tangle', 'swap', 'fixed')} item ${v('item', 'swap', 'fixed')}   free - fixed: touched ${v('tangle', 'free', 'fixed')}`);
  }
  for (const area of [0, 1]) { const q = rows.filter((r) => r.area === area), v = seeds.map((s) => { const p = q.filter((r) => r.seed === s); return p.reduce((n, r) => n + r.item / r.min, 0) / p.length; }); console.log(`design ${area ? 'on ' : 'off'}  item contacts, all 9 conditions: ${ci(v)}`); }
  const d = seeds.map((s) => [1, 0].map((a) => { const p = rows.filter((r) => r.area === a && r.seed === s); return p.reduce((n, r) => n + r.item / r.min, 0) / p.length; })).map(([a, b]) => a - b);
  console.log('item contacts, on - off, all 9 conditions:', ci(d));
  const times = rows.filter((r) => r.roles === 'swap').flatMap((r) => r.times).filter((t) => t < 90), h = [0, 1, 2, 3, 4, 5, 6, 8, 10, 99];
  console.log('seconds since the swap was called:', h.slice(0, -1).map((a, i) => `${a}-${h[i + 1] === 99 ? '' : h[i + 1]}s ${times.filter((t) => t >= a && t < h[i + 1]).length}`).join('  '));
}
if (process.argv[2] === 'paired') paired(JSON.parse(fs.readFileSync(path.join(__dirname, 'clash.json'))));
else if (process.argv[2] === 'report') report(process.argv[3] === 'coop' ? 'coop' : 'table', JSON.parse(fs.readFileSync(path.join(__dirname, (process.argv[3] === 'coop' ? 'coop' : 'clash') + '.json'))));
else main().catch((e) => { console.error(e); process.exit(1); });
