'use strict';
// 画面の大きさ・指の入力・描く順番
(() => {
  const { clamp, lerp } = U, cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false }), G = Game.G, Q = new URLSearchParams(location.search);
  let S = 1, W = 1400, Hh = 1000, last = 0, tall = false, bakeList = [], tintAt = -1, items = [], ready = false;
  if (Q.has('level')) G.level = clamp(+Q.get('level') | 0, 0, 4); // 変奏の強さを比べる時だけ使う
  function resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), k = Math.min(1, Math.sqrt(5.7e6 / (w * h * d * d))); tall = h > w * 1.02; cv.width = Math.round(w * d * k); cv.height = Math.round(h * d * k);
    S = Math.min(cv.height / 1000, cv.width / 1240); W = cv.width / S; Hh = cv.height / S; G.half = Math.min(545, W / 2 - 95); World.resize(W, Hh, S, World.season); G.bg = G.prev = null; G.fade = 1; Game.show(G.look ?? 0);
    for (const m of [Sky, Flora, FX, Guide]) m.resize && m.resize(); bakeList = Object.keys(Animals.all).sort((a, b) => (Game.G.animals[b].on ? 1 : 0) - (Game.G.animals[a].on ? 1 : 0)); if (ready) while (bakeList.length) bakeOne(); tintAt = -1;
  }
  const bakeOne = () => { const id = bakeList.shift(); Animals.bake(id, S); Animals.tint(id, ...World.PAL[G.look ?? 0].tint); };
  const toWorld = e => [(e.clientX / innerWidth * cv.width - cv.width / 2) / S, (e.clientY / innerHeight * cv.height) / S - (Hh - 1000)];

  // 指。iPad では、指を離した時に初めて音が許される
  const free = () => { if (G.stage === 'intro') Music.onUnlock = Game.begin; Music.unlock(); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (tall) return; free(); try { cv.setPointerCapture(e.pointerId); } catch { } Game.down(e.pointerId, ...toWorld(e)); });
  cv.addEventListener('pointermove', e => { if (tall) return; for (const q of e.getCoalescedEvents && Music.started ? [e] : [e]) Game.move(e.pointerId, ...toWorld(q)); });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, e => { if (k === 'pointerup' && !tall) free(); Game.up(e.pointerId); });
  for (const k of ['touchend', 'click']) addEventListener(k, () => { if (!tall) free(); }, { passive: true });
  for (const k of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(k, e => e.preventDefault(), { passive: false });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Game.releaseAll(); Music.sleep(); } else { last = 0; Music.wake(); } }); addEventListener('blur', () => Game.releaseAll()); addEventListener('pagehide', () => Music.sleep());
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(resize, 120); }); setInterval(() => Music.tick(), 50);

  const img = (c, x, y, w, h) => g.drawImage(c, x, y, w, h);
  function shadow(a) { const k = Game.depth(a.y) * (Animals.all[a.id].size || 1), q = 1 - clamp(a.air / 200, 0, .6); g.fillStyle = `rgba(28,16,60,${.3 * q})`; U.ell(g, a.x, a.y + 3, 74 * k * q, 17 * k * q); g.fill(); }
  function drawAnimal(a) { const k = Game.depth(a.y), sq = a.air > 1 && !a.lift ? 1 + Math.min(.06, a.air / 900) : 1; if (G.t - a.lead < .6 || a.s.solo > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 * Math.max(a.s.solo, .75 * clamp(1.6 - (G.t - a.lead) * 1.8)); const r = 165 * k; img(U.glow(a.color), a.x - r, a.y - r * .42, r * 2, r * .84); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } shadow(a); if (Animals.ready(a.id)) Animals.draw(g, a.id, a.x, a.y - a.air, k * sq, a.s); }
  function drawBush(i) { const h = World.HIDE[i], b = G.bg.bush[i], p = Game.list.find(a => !a.on && a.spot === i), sh = G.shake && G.shake[0] === i ? Math.max(0, 1 - (G.t - G.shake[1]) * 2.2) : 0, r = Math.sin(G.t * 31) * .035 * (sh + (p && p.peek < 1 ? 1 : 0)) + Math.sin(G.t * .8 + i) * .006;
    if (p && Animals.ready(p.id)) { const u = U.back(p.peek), bob = Math.abs(Math.sin(Game.beat * Math.PI)) * 7; g.save(); g.beginPath(); g.rect(h.x - 260, h.y - 480, 520, 440); g.clip(); Animals.peek(g, p.id, h.x, h.y - 118 * h.s + (1 - u) * 150 - bob, .74 * h.s ** .4, p.s); g.restore(); const q = 130 + 14 * Math.sin(G.t * 5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3 * p.peek; img(U.glow(p.color), h.x - q, h.y - 110 * h.s - q, q * 2, q * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.save(); g.translate(h.x, h.y); g.rotate(r); g.scale(h.s, h.s); if (G.prev && G.fade < 1) { img(G.prev.bush[i], -150, -172, 300, 190); g.globalAlpha = G.fade; } img(b, -150, -172, 300, 190); g.restore(); }
  const bushItem = World.HIDE.map((h, i) => ({ y: h.y, draw: () => drawBush(i) })), animalItem = Game.list.map(a => ({ a, y: 0, draw: () => drawAnimal(a) }));
  function layer(k) { const f = G.fade; if (G.prev && f < 1) { g.globalAlpha = k === 'tree' ? 1 : 1; put(G.prev, k); g.globalAlpha = f; } put(G.bg, k); g.globalAlpha = 1; }
  function put(b, k) { if (k === 'bg') img(b.bg, -W / 2, 1000 - Hh, W, Hh); else if (k === 'front') img(b.front, -W / 2, 0, W, 1000); else { const T = World.TREE; img(b.tree, T.x, T.y, T.w, T.h); } }

  function draw() {
    const t = G.t, B = Game.beat; g.setTransform(S, 0, 0, S, cv.width / 2, cv.height - 1000 * S); layer('bg'); Sky.draw(g, t, B);
    const sh = G.shakeTree ? Math.max(0, 1 - (t - G.shakeTree) * 1.6) : 0; g.save(); g.transform(1, 0, Math.sin(t * .55) * .006 + Math.sin(t * 26) * .008 * sh, 1, 0, 0); g.transform(1, 0, 0, 1, -(Math.sin(t * .55) * .006) * 570, 0); layer('tree'); const o = Game.list.find(a => !a.on && a.spot === Game.HOLLOW); if (o && Animals.ready(o.id)) { g.save(); U.ell(g, 0, 420, 32, 38); g.clip(); Animals.peek(g, o.id, 0, 452 + (1 - U.back(o.peek)) * 90 - Math.abs(Math.sin(B * Math.PI)) * 3, .42, o.s); g.restore(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4 * o.peek; img(U.glow(o.color), -110, 310, 220, 220); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } FX.lamps(g, t, B); g.restore();
    Flora.links(g, Game.links(), t, B); items.length = 0; for (const i of Flora.items()) items.push(i); for (const i of bushItem) items.push(i); for (const i of animalItem) if (i.a.on) { i.y = i.a.lift > .3 ? 1200 : i.a.y; items.push(i); } items.sort((p, q) => p.y - q.y); for (const i of items) i.draw(g); Flies.draw(g, t); layer('front'); FX.over(g, t);
    if (G.intro > 0) Guide.intro(g, t, G.intro); Guide.draw(g, t, B);
  }
  function frame(ms) {
    requestAnimationFrame(frame); const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; if (tall) { g.setTransform(1, 0, 0, 1, 0, 0); Guide.turn(g, cv.width, cv.height); return; }
    Music.tick(); if (Music.todo) Music.bakeSlice(G.stage === 'intro' ? 9 : 4); if (bakeList.length) bakeOne(); else if (tintAt !== (G.look ?? 0) && (G.fade > .45 || !G.prev)) { tintAt = G.look ?? 0; tq = Object.keys(Animals.all); } if (tq.length) Animals.tint(tq.shift(), ...World.PAL[tintAt].tint); Game.update(dt); if (G.bg) draw();
  }
  let tq = []; Game.setup(true); resize(); ready = true; globalThis.__game = { Game, Music, state: Game.state, draw, step(dt, n = 1) { for (let i = 0; i < n; i++) Game.update(dt); }, get S() { return S; }, get W() { return W; }, toClient(x, y) { return [(x * S + cv.width / 2) / cv.width * innerWidth, (y * S + cv.height - 1000 * S) / cv.height * innerHeight]; } };
  requestAnimationFrame(frame);
})();
