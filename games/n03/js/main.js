'use strict';
// ───────────────────────── 20. さわる（タップとドラッグだけ） ─────────────────────────
const pointers = new Map(), _v = V3();
// さわれる物の名前。意味マップ（SEMANTIC_MAP.md）と1対1。はじめの行は台所、つぎの行は注文の窓口
const TOUCH = ['cloud', 'bowl', 'baker', 'cake', 'tray', 'star', 'guest', 'ask', 'mini', 'shelf', 'gstar', 'bloom', 'stand', 'house', 'isle', 'lawn', 'sky',
  'odish', 'oplate', 'oguest', 'obubble', 'omist', 'oback'];
function toWorld(x, y, z) { _v.set(x / W * 2 - 1, -(y / H) * 2 + 1, .5).unproject(camera).sub(camera.position).normalize(); const t = (z - camera.position.z) / _v.z; return V3().copy(camera.position).addScaledVector(_v, t); }
function toScreen(p) { _v.copy(p).project(camera); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, z: _v.z }; }
const pxPer = (p) => H / (2 * Math.tan(camera.fov * Math.PI / 360) * Math.max(1, camera.position.distanceTo(p)));
function pickAt(x, y) { // 小さな指でも当たるよう、画面の上での近さで選ぶ
  const g = Game, c = cellPx(), make = g.phase === 'make'; if (make && trayY < .3 && !Ord.on) { const a = trayPos(0), b = trayPos(TN - 1); if (y > a.y - c * .66 && x > a.x - c * .62) return { kind: 'tray', o: clamp(Math.round((x - a.x) / ((b.x - a.x) / (TN - 1))), 0, TN - 1) }; }
  const L = [], add = (kind, p, r, o, pri = 1, min = 34) => { const s = toScreen(p); if (s.z > 1) return; const d = Math.hypot(s.x - x, s.y - y) / Math.max(r * pxPer(p), min); if (d < 1) L.push({ kind, o, d: d * pri }); };
  const BACK = { mini: 1, shelf: 1, gstar: 1, house: 1, isle: 1, bloom: 1, stand: 1 }; const s = g.star; if (topper.visible && s.st !== 'come') add('star', s.p, .78, null, .55, 48); if (make) for (const q of g.clouds) if (q.st === 'drift') add('cloud', q.p, .72 * zf(), q, .75, 46);
  { const w = make ? askOf() : null; if (w && w.st === 'sit') add('ask', askPos(w, V3()), .66 * zf(), w, .5, 54); }
  add('bowl', V3(BOWL.x, BOWL.y + .62, BOWL.z), 1.12, null, .8); add('baker', V3(baker.a.pos.x, baker.a.pos.y + 1.35, 0), 1.25, 1, 1); for (const q of g.guests) if (q.st === 'sit' || q.st === 'come') add('guest', V3(q.p.x, q.p.y + .7, q.p.z), .85, q, .95, 40); for (const q of g.leaving) if (q.st === 'wait') add('guest', V3(q.p.x, q.p.y + .7, q.p.z), .8, q, .95);
  { const p = toWorld(x, y, 0), n = landed(), top = cakeTop.y; if (p.y > STAND_Y - .5 && p.y < top + (n ? .45 : .8)) { let R = 1.7; if (n) { const l = g.layers[clamp(g.layers.findIndex((q) => q.state === 'on' && p.y < q.g.position.y + q.h), 0, n - 1)]; R = l && p.y > STAND_Y ? (p.y > top ? g.layers[n - 1].R : l.R) : 1.6; } const d = Math.abs(p.x - cakeTop.x) / (R + .22); if (d < 1) L.push({ kind: 'cake', o: null, d: d * .7 }); } }
  minis.forEach((m) => { if (m) { const p = V3(); m.g.getWorldPosition(p); p.y += .2; add('mini', p, .32, m, 1.1, 30); } }); if (minis.root) add('shelf', V3(SHELF.x, 1.25, SHELF.z), 1.05, null, 1.35); garland.s.forEach((v, i) => { if (v) { const p = garlandPos(i, V3()); p.y -= .16; add('gstar', p, .26, i, 1.05, 24); } }); blooms.forEach((f) => add('bloom', V3(f.x, f.y + .3, f.z), .3, f, 1, 24)); { const a = toScreen(V3(CAKE.x, .84, 1.5)), R = 2.05 * pxPer(V3(CAKE.x, .8, 1.5)), d = Math.max(Math.abs(x - a.x) / R, y > a.y ? (y - a.y) / (R * .42) : (a.y - y) / (R * .12)); if (d < 1) L.push({ kind: 'stand', o: null, d: .5 + d * .5 }); }
  add('house', V3(HOUSE.x + .3, 1.5, HOUSE.z + 1), 1.5, null, 1.25); ISLES.forEach((o, i) => add('isle', V3(o.p.x, o.g.position.y + (i === 4 ? 0 : .8), o.p.z), 3.1 * o.s, i, 1.3));
  const front = L.some((h) => !BACK[h.kind]); const F = front ? L.filter((h) => !BACK[h.kind]) : L; F.sort((a, b) => a.d - b.d); if (F[0]) return F[0]; const q = lawn.at(x, y); return q ? { kind: 'lawn', o: q } : null; // 手前の物が いつも先に こたえる
}
function setFinger(p) { p.w = toWorld(p.x, p.y, 1.55); }
function sweep(p) { // 指の近くの雲が わたあめのように くっつく
  const g = Game, r = .92 * zf(); for (const c of g.clouds) { if (c.st !== 'drift') continue; const d = Math.hypot(c.p.x - p.w.x, c.p.y - p.w.y); if (d < r) catchCandy(c, p); else if (d < r * 2.3) { c.v.x += (p.w.x - c.p.x) / d * .55; c.v.y += (p.w.y - c.p.y) / d * .55; } }
  if (p.ball.length && Math.hypot(p.w.x - BOWL.x, p.w.y - BOWL.y - .9) < 1.05) toBowl(p);
}
function tapBowl() { const g = Game; if (g.q.length >= NEED && g.phase === 'make') { if (stackLayer()) return; } baker.stir = Math.max(baker.stir, .8); dough.jig.v += 1.8; bowlS.v += 2; baker.a.jump(2); baker.hs.v += 3; Snd.boing(); Snd.whisk1(); if (g.q.length < NEED) g.hintT = 1.8; }
function tapStar() { const g = Game, s = g.star; if (s.st !== 'float' && s.st !== 'drag') return; if (g.layers.some((l) => l.state === 'fly')) { s.want = 1; if (s.st === 'drag') s.st = 'float'; s.sq.v += 3; return; } s.want = 0; starTo('toTop'); }
function pDown(id, x, y) {
  if (pointers.has(id)) pUp(id); // 指をはなした知らせが 届かなかったとき
  const g = Game, p = { id, x, y, sx: x, sy: y, mode: 'none', ball: [], far: 0 }; pointers.set(id, p); setFinger(p); if (Ord.on || Ord.a > .3) { ordDown(p); return; } const h = pickAt(x, y); g.tk = h ? h.kind : 'sky'; if (g.phase !== 'make') { p.mode = 'fest'; festTouch(p, h, true); return; }
  if (!h) { p.mode = 'gather'; sweep(p); return; }
  if (h.kind === 'tray') { p.mode = 'tray'; p.i = h.o; g.sel = h.o; g.tray[h.o].s.v += 3; return; }
  if (h.kind === 'star') { p.mode = 'star'; g.star.sq.v += 2; return; }
  if (h.kind === 'cloud') { p.mode = 'gather'; catchCandy(h.o, p); sweep(p); return; }
  if (h.kind === 'bowl' || h.kind === 'baker') { p.mode = 'bowl'; if (h.kind === 'baker') Snd.voice('mee', 1, .7); tapBowl(); return; }
  if (h.kind === 'ask' || (h.kind === 'guest' && h.o.order && h.o.st === 'sit')) { p.mode = 'none'; openOrder(h.o); return; }
  if (h.kind === 'cake') { p.mode = 'cake'; return; }
  p.mode = 'gather'; p.used = 1; if (h.kind === 'guest') h.o.react(); else if (h.kind === 'mini') ringMini(h.o); else if (h.kind === 'isle') tapIsle(h.o); else backTap(h);
}
function backTap(h) { if (h.kind === 'house') tapHouse(); else if (h.kind === 'shelf') tapShelf(); else if (h.kind === 'gstar') tapGstar(h.o); else if (h.kind === 'lawn') tapLawn(h.o); else if (h.kind === 'bloom') tapBloom(h.o); else if (h.kind === 'stand') tapStand(); else return false; return true; }
function tapIsle(i) { const o = ISLES[i]; o.gl = 1; Snd.notice(i); for (let k = 0; k < 14; k++) later(k * .03, () => { const a = k / 14 * TAU; fx.add(V3(o.p.x + Math.cos(a) * 3 * o.s, o.p.y + o.s + Math.sin(a) * 2.4 * o.s, o.p.z + 2), V3(Math.cos(a) * 2, Math.sin(a) * 2 + 1, 0), { type: pick([1, 3, 2]), size: rr(.9, 1.6), life: rr(.8, 1.3), color: pick([0xffffff, 0xffe27a, 0xff9ec4]), g: .6 }); }); } // とおくの島も こたえる
function pMove(id, x, y) {
  const p = pointers.get(id), g = Game; if (!p) return; const dx = x - p.x; p.x = x; p.y = y; p.far = Math.max(p.far, Math.hypot(x - p.sx, y - p.sy)); setFinger(p); if (p.mode === 'ord') { ordMove(p); return; }
  if (g.phase !== 'make') { if (p.mode !== 'fest') { p.mode = 'fest'; } festTouch(p, null, false, dx); return; }
  if (p.mode === 'gather') sweep(p); else if (p.mode === 'cake') { if (p.far > 26) { p.turn = 1; p.acc = (p.acc ?? 0) + dx; } } else if (p.mode === 'tray') { if (p.far > 24 && !p.carry && g.tray[p.i].n > 0 && !(g.tray[p.i].wait > 0)) { p.carry = { k: g.tray[p.i].k, p: trayWorld(p.i), s: trayScale() }; g.tray[p.i].n--; Snd.pop(1); } } else if (p.mode === 'star') { if (p.far > 16 && g.star.st === 'float') g.star.st = 'drag'; g.star.to = toWorld(x, y, 1.6); }
}
function pUp(id) {
  const p = pointers.get(id), g = Game; if (!p) return; pointers.delete(id); if (p.mode === 'ord') { ordUp(p); return; } if (p.ball.length) { toBowl(p); return; }
  if (p.carry) { const t = g.tray[p.i], s = g.phase === 'make' && tapSpot(p.x, p.y), spot = s && s.d < 130 ? s : g.phase === 'make' ? autoSpot() : null; if (spot) { addDeco(p.carry.k, spot, p.carry.p, p.carry.s); if (t.n <= 0) t.wait = .45; } else { t.n = Math.min(3, t.n + 1); t.s.v += 3; Snd.boing(); g.hintT = 1.8; } return; }
  if (p.turn) { g.rotV = clamp(p.tv ?? 0, -4.5, 4.5); return; }
  if (g.phase !== 'make') { if (g.star.st === 'drag') tapStar(); return; }
  if (p.mode === 'tray') dropFromTray(p.i); else if (p.mode === 'star') tapStar();
  else if (p.mode === 'cake' && !p.turn) { if (!landed()) { tapBowl(); return; } let i = g.sel; if (g.tray[i].wait > 0 || g.tray[i].n <= 0) i = g.tray.findIndex((t) => t.n > 0 && !(t.wait > 0)); const s = tapSpot(p.x, p.y); if (i >= 0 && s) { const k = g.sel; dropFromTray(i, s); g.sel = k; } }
  else if (p.mode === 'gather' && !p.used && p.far < 26) { if (g.clouds.length < 14) { const c = new Candy(nextHue(), p.w.x, p.w.y, V3(p.w.x, p.w.y, 1.4)); c.s.v = 4; g.clouds.push(c); fx.burst(p.w, 8, { types: [0, 1], v: 1.4, size: 1.3 }); Snd.poof(); } else { fx.burst(p.w, 9, { types: [1, 3], v: 1.6 }); Snd.poof(); } }
}
function festTouch(p, h, first, dx = 0) { // 山場のあいだ：さわると 花火・歌・メリーゴーラウンドが はやくなる
  const g = Game; if (g.phase === 'party') { g.spinV = clamp(g.spinV + dx * .009, -3.4, 3.4); g.rotV = clamp(g.rotV + dx * .02, -5, 5); }
  if (first) { if (h && h.kind === 'guest') { h.o.react(); return; } if (h && h.kind === 'star') { g.star.sq.v += 5; Snd.pluckSoft(); Snd.note(9, .06); burstRing(g.star.p, 10); return; } if (h && (h.kind === 'bowl' || h.kind === 'baker')) { baker.cheer = 1; baker.a.jump(2.6); baker.hs.v += 4; Snd.voice('mee', 1); return; }
    if (h && h.kind === 'cake' && landed()) { const s = tapSpot(p.x, p.y), L = s && g.layers[s.li]; if (L) { L.sq.v += 3; L.gl = 1; Snd.note(L.i, .1); const q = V3(); layerPoint(L.L, s.th, s.t, q).applyMatrix4(L.g.matrixWorld); fx.burst(q, 12, { types: [3, 1, 2], v: 2.2, size: 1.3, colors: RAIN7 }); return; } } if (h && h.kind === 'mini') { ringMini(h.o); return; } if (h && h.kind === 'isle') { tapIsle(h.o); return; } if (h && h.kind !== 'cake' && backTap(h)) return; const w = toWorld(p.x, p.y, -1); firework(w.x, w.y, -1, 1); p.lx = p.x; p.ly = p.y; return; }
  if (Math.hypot(p.x - (p.lx ?? -99), p.y - (p.ly ?? -99)) > 44) { p.lx = p.x; p.ly = p.y; const w = toWorld(p.x, p.y, 1); fx.burst(w, 4, { types: [1, 3, 0], v: 1.1, size: 1.2, colors: RAIN7 }); p.nn = ((p.nn ?? 0) + 1) % PENTA.length; if (Snd.ready) Snd.tone(mtof(PENTA[p.nn]), Snd.t, { bell: 1, d: .8, v: .035 }); }
}
function updatePointers(dt) { let look = null; for (const p of pointers.values()) { if (p.turn) { const a = (p.acc ?? 0) / (1.55 * H / viewH); p.acc = 0; Game.rot += a; Game.rotV = 0; p.tv = damp(p.tv ?? 0, a / Math.max(dt, .001), 14, dt); } if (p.mode === 'gather') { setFinger(p); if (Game.phase === 'make') sweep(p); } if (p.w) look = p.w; if (p.carry) { const w = toWorld(p.x, p.y, 2.4); w.y += .1; p.carry.p.lerp(w, 1 - Math.exp(-22 * dt)); const s = p.carry.s = damp(p.carry.s, DECOS[p.carry.k].s * 1.35, 9, dt), up = DECOS[p.carry.k].up; _m4.compose(_a.copy(p.carry.p).add(_b.set(0, up ? -s * .4 : 0, 0)), _q.setFromEuler(_eu.set(.1, Math.sin(time * 3) * .3, 0)), _s.set(s, s, s)); field.add(p.carry.k, _m4); if (rnd() < dt * 14) fx.add(p.carry.p, V3(0, -.2, 0), { type: 1, size: .2, life: .5, color: 0xfff0a8 }); } if (p.mode === 'star' && Game.star.st === 'drag') Game.star.to = toWorld(p.x, p.y, 1.6); } Game.look = look; }
const user = (f) => (id, x, y) => { Game.idle = 0; if (!Game.touched) Game.touched = true; f(id, x, y); };
const uDown = user((id, x, y) => { Snd.start(); demoStop(); pDown(id, x, y); }), uMove = user(pMove), uUp = user((id) => { pUp(id); if (Snd.ctx && Snd.ctx.state !== 'running') Snd.start(); });
const opt = { passive: false };
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); if (e.pointerType === 'mouse' && e.button !== 0) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* 古い端末では不要 */ } if (started) uDown(e.pointerId, e.clientX, e.clientY); }, opt);
canvas.addEventListener('pointermove', (e) => { e.preventDefault(); if (pointers.has(e.pointerId)) uMove(e.pointerId, e.clientX, e.clientY); }, opt);
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, (e) => { const p = pointers.get(e.pointerId); if (p) { if (n !== 'pointerup') p.cancel = 1; uUp(e.pointerId); } }, opt); // 画面の側で 切れた操作は、注文のつまずきに 数えない
window.addEventListener('blur', () => { for (const [id, p] of [...pointers]) { p.cancel = 1; pUp(id); } });
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, (e) => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') Snd.start(); }, opt);

// ───────────────────────── 21. 見本の手：文字のかわりに、実際にやって見せる ─────────────────────────
const demo = { on: false, a: 0, x: 0, y: 0, press: 0, down: false, steps: [], i: 0, t: 0, n: 0, deco: 0, goal: 8, fx: 0, fy: 0 };
function demoStop() { if (demo.down) { demo.down = false; const p = pointers.get('demo'); if (p) p.cancel = 1; pUp('demo'); } demo.on = false; demo.steps = []; }
function planDemo() {
  const g = Game, S = [], at = (f, d, press, hold) => S.push({ f, d, press, hold: hold ?? 0 }), tap = (f) => { at(f, .75, 0); at(f, .16, 1); at(f, .28, 0); };
  if (Ord.on || Ord.a > .1) { if (!planOrderDemo(S, at)) return false; demo.n++; demo.steps = S; demo.i = 0; demo.t = 0; return true; }
  { const w = askOf(); if (w && w.askT > 1 && demo.ask !== g.cycle && g.q.length < NEED) { demo.ask = g.cycle; tap(() => toScreen(askPos(w, V3()))); demo.n++; demo.steps = S; demo.i = 0; demo.t = 0; return true; } } // 注文も、1つのケーキに1回だけ やって見せる
  if (g.star.st === 'float' && landed() >= demo.goal && !g.layers.some((l) => l.state === 'fly') && g.guests.length >= Math.min(landed(), g.called)) { tap(() => toScreen(g.star.p)); }
  else if (g.q.length >= NEED && demo.deco <= 0 && g.layers.length < MAXL) { tap(() => toScreen(V3(BOWL.x, BOWL.y + .85, BOWL.z + .4))); demo.deco = landed() ? 2 : 1; }
  else if (demo.deco > 0 && landed()) { demo.deco--; if (demo.n % 2) { const i = Math.floor(rnd() * TN); tap(() => trayPos(i)); } else { const s = autoSpot(); const f = () => { const L = s && g.layers[s.li]; return L && L.state === 'on' ? toScreen(layerPoint(L.L, s.th, s.t, V3()).applyMatrix4(L.g.matrixWorld)) : toScreen(cakeTop); }; tap(f); } }
  else { const c = g.clouds.filter((q) => q.st === 'drift' && q.p.x > viewR.x0 && q.p.x < viewR.x1 && q.p.y < viewR.y1); if (c.length < 2) return false; let p = V3(BOWL.x + 3, BOWL.y + 4, 0); const o = []; let left = [...c]; while (o.length < Math.min(4, c.length) && left.length) { left.sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p)); const q = left.shift(); o.push(q); p = q.p; } o.sort((a, b) => b.p.distanceTo(BOWL) - a.p.distanceTo(BOWL)); o.forEach((q, i) => at(() => toScreen(q.p), i ? .62 : .85, i ? 1 : 0)); at(() => toScreen(V3(BOWL.x + .1, BOWL.y + 1.3, BOWL.z)), .85, 1); at(() => toScreen(V3(BOWL.x + .6, BOWL.y + 1.7, BOWL.z)), .3, 0); }
  demo.n++; demo.steps = S; demo.i = 0; demo.t = 0; return true;
}
function updateDemo(dt, time) {
  const g = Game, d = demo; if (![...pointers.keys()].some((k) => k !== 'demo')) g.idle += dt; const wait = g.touched ? (g.q.length >= NEED ? 6.5 : 9) : 2.2;
  if (!d.on && g.phase === 'make' && g.idle > (d.ran ? Math.min(wait, g.touched ? 2 : .55) : wait) && !(pointers.size > (pointers.has('demo') ? 1 : 0)) && !g.layers.some((l) => l.state === 'fly' && l.t < .5)) { if (g.idle < (g.touched ? 6.5 : 2.2)) d.ran = 0; else if (planDemo()) { d.on = true; d.ran = 1; if (d.a < .05) { d.x = W * .55; d.y = H * .6; } d.fx = d.x; d.fy = d.y; } }
  if (d.on && g.phase !== 'make') demoStop(); let press = 0;
  if (d.on) { const s = d.steps[d.i]; if (!s) { if (d.down) { d.down = false; pUp('demo'); } d.on = false; } else { if (s.press && !d.down) { d.down = true; pDown('demo', d.x, d.y); } if (!s.press && d.down) { d.down = false; pUp('demo'); } press = s.press; d.t += dt; const u = Math.min(1, d.t / s.d), q = s.f(), e = u * u * (3 - 2 * u); d.x = lerp(d.fx, q.x, e); d.y = lerp(d.fy, q.y, e) - (s.press ? 0 : Math.sin(u * Math.PI) * 8); if (d.down) pMove('demo', d.x, d.y); if (u >= 1) { d.i++; d.t = 0; d.fx = d.x; d.fy = d.y; } } }
  d.a = damp(d.a, d.on || (d.ran && g.idle > 2 && g.phase === 'make') ? 1 : 0, d.on ? 7 : 4, dt); d.press = damp(d.press, press, 14, dt); hand.visible = d.a > .02; if (!hand.visible) return; hand.material.opacity = d.a * .97; const D = 5, k = 2 * D * Math.tan(camera.fov * Math.PI / 360) / H, px = clamp(H * .15, 80, 140) * (1.1 - d.press * .14 + Math.sin(time * 5) * .015); hand.position.set((d.x - W / 2) * k, -(d.y - H / 2) * k, -D).applyMatrix4(camera.matrixWorld); hand.scale.set(px * k, px * k, 1);
}

// ───────────────────────── 22. まわす ─────────────────────────
let time = 0, last = 0, started = false; const manual = params.has('manual');
function shelfAndHouse(dt) { const s = clamp(shelfW.step(0, dt), -.3, .3), h = clamp(houseW.step(0, dt), -.3, .3), w = clamp(standW.step(0, dt), -.3, .3); minis.root.rotation.z = s * .12; houseG.scale.set(1 + h * .12, 1 - h * .22, 1 + h * .12); standG.scale.set(1 + w * .06, 1 - w * .10, 1 + w * .06); }
function update(dt) {
  time += dt; U.time.value = time; for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) { const f = timers.splice(i, 1)[0].f; f(); } const g = Game; g.hintT = Math.max(0, (g.hintT ?? 0) - dt);
  updatePhase(dt, time); updateCamera(dt, time); field.begin(); motifF.begin(); bloomF.begin(); cupF.begin(); swF.begin(); updateRim(dt, time); updateBlooms(dt, time); shelfAndHouse(dt); updatePointers(dt); updateCake(dt, time); for (let i = g.clouds.length - 1; i >= 0; i--) { const c = g.clouds[i]; c.update(dt, time); if (c.st === 'gone') { c.dispose(); g.clouds.splice(i, 1); } }
  updateDough(dt, time); if (g.star.want && !g.layers.some((l) => l.state === 'fly')) tapStar(); updateDecos(dt, time); updateTray(dt, time); g.guests.forEach((q, k) => q.update(dt, time, k)); for (let i = g.leaving.length - 1; i >= 0; i--) { const q = g.leaving[i]; q.update(dt, time, i); if (q.st === 'gone') { q.dispose(); g.leaving.splice(i, 1); } }
  updateGifts(dt, time); updateStarFly(dt, time); updateStar(dt, time); baker.update(dt, time, g.look || (g.star.st !== 'hide' && g.phase !== 'make' ? _c.copy(g.star.p) : baker.stir > 0 ? _c.set(BOWL.x + .3, 1.2, 2) : _c.set(CAKE.x, cakeTop.y, 1))); updateIsles(dt, time); updateGarland(dt, time); updateDrift(dt); updateArch(dt, g.phase === 'party' || g.phase === 'eat' || (g.phase === 'cream' && river.u.g0.value > .4)); updateTod(dt); updateAmbient(dt, time); updateOrder(dt, time); updateDemo(dt, time); motifF.end(); bloomF.end(); cupF.end(); swF.end(); field.end(); flames.end(); applyPal(); fx.update(dt, time); Snd.layer = landed(); Snd.tick();
}
function frame(now) { requestAnimationFrame(frame); if (manual) return; const raw = (now - last) / 1000; last = now; if (document.hidden) return; tuneQuality(raw); let dt = clamp(raw, .001, .1); while (dt > 0) { const h = Math.min(dt, .034); update(h); dt -= h; } drawFrame(); }
let frameN = 0; function drawFrame() { const s = renderer.shadowMap; s.autoUpdate = !quality.half; if (quality.half) s.needsUpdate = (++frameN & 1) === 0; renderer.render(scene, camera); }
let standG = null; const breathe = () => new Promise((r) => setTimeout(r, 0));
async function boot() {
  shapes = await (window.shapesReady || shapes); // 裏のスレッドの しごとが おわるのを待つ
  resize(); applyPal(); for (const s of [buildClouds, buildStage, buildHouse, buildShelf, buildBowl, buildIsles, buildGarland, buildRiver, buildArch, buildFlames]) { s(); await breathe(); if (s === buildClouds) { buildMotifs(); await breathe(); } } for (let k = 0; k < DECOS.length; k++) { decoGeo(k); if (k % 4 === 3) await breathe(); } standG = buildCakeStand(world); topper = buildTopper(actors); baker = new Baker(); field = new DecoField(scene); buildTray(); buildOrder(); await breathe();
  for (const k of new Set(ISLES.flatMap((o) => o.sp))) { buildSpecies(k); await breathe(); } for (let i = 0; i < MAXL; i++) for (const t of LTYPE) layerGeo(i, t); await breathe();
  loadShelf(); updateCamera(9, 0); cam.h = camGoal().h; cam.cy = camGoal().cy; updateCamera(.01, 0); for (let i = 0; i < 7; i++) spawnCandy(true);
  // はじめて出るときに 引っかからないよう、先に準備しておく
  const w = [new Layer(0, 'cloud', [0, 1, 2], cakeG)]; w[0].setCream(1); river.m.visible = topper.visible = true; const gst = new Guest(0); dressLayer(w[0], 0); update(.016); topper.visible = river.m.visible = true; field.begin(); DECOS.forEach((d, k) => field.add(k, TRS([0, 1, 0], [0, 0, 0], .01))); field.end(); flames.add(V3(), .01, 0); flames.end(); renderer.compile(scene, camera); renderer.render(scene, camera); w[0].dispose(); gst.dispose(); ISLES[0].k = 0; ISLES[0].gl = 0; river.m.visible = false; for (let i = 0; i < 3; i++) update(.016);
  started = true; canvas.classList.add('on'); const ld = document.getElementById('l'); ld.classList.add('off'); setTimeout(() => ld.remove(), 1200); last = performance.now(); if (manual) renderer.render(scene, camera); requestAnimationFrame(frame);
}
// 動作確認用（読むだけの状態と、こま送り）。遊びには関わらない
window.__game = {
  counts: () => ({ touch: TOUCH, hues: HUES.length, shapes: shapeGeos.length, motifs: motifF.geos.length, layerTypes: LTYPE.length, maxLayers: MAXL, decos: DECOS.length, species: ISLES.reduce((n, o) => n + o.sp.length, 0), seats: GSLOT.length, isles: ISLES.length, shelf: MINI_POS.length, garland: garland.max, rim: rim.N, blooms: BLOOM_MAX, tods: PAL.length, levels: LV.length }),
  support: () => ({ ...Sup.save(), as: Sup.as, range: Sup.range(), log: Sup.log }),
  shapes: () => shapeJobs(),
  get ready() { return started; }, state: () => { const g = Game; return { phase: g.phase, pt: +g.pt.toFixed(2), layers: g.layers.length, landed: landed(), q: g.q.length, clouds: g.clouds.filter((c) => c.st === 'drift').length, held: g.clouds.filter((c) => c.st === 'held').length, guests: g.guests.length, seated: g.guests.filter((q) => q.st === 'sit').length, leaving: g.leaving.length, decos: g.decos.length, star: g.star.st, tray: g.tray.map((t) => DECOS[t.k].id + t.n).join(' '), sel: g.sel, open: open.size, cycle: g.cycle, cakes: g.cakes, minis: minis.filter(Boolean).length, garland: garland.n, total: { ...g.total }, demo: demo.on, vh: +viewH.toFixed(2), dpr: quality.dpr, time: +time.toFixed(1) }; },
  at: (n, i = 0) => { const g = Game, c = g.clouds.filter((q) => q.st === 'drift'); if (n === 'tray') return trayPos(i); const p = n === 'cloud' ? c[i] && c[i].p : n === 'bowl' ? V3(BOWL.x, BOWL.y + .8, BOWL.z) : n === 'cake' ? V3(cakeTop.x, lerp(STAND_Y, cakeTop.y, .5), 0) : n === 'top' ? cakeTop : n === 'star' ? g.star.p : n === 'guest' ? g.guests[i] && V3(g.guests[i].p.x, g.guests[i].p.y + .7, g.guests[i].p.z) : n === 'baker' ? V3(-2.6, 2.6, 0) : null; return p ? toScreen(p) : null; },
  step: (n = 1, dt = 1 / 60, draw = true) => { for (let i = 0; i < n; i++) update(dt); if (draw) renderer.render(scene, camera); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }),
};
boot();
