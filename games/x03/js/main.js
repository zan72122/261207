'use strict';
// ---------- game director, rendering, input ----------
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const bgCv = document.createElement('canvas'), bgCtx = bgCv.getContext('2d');
const litCv = document.createElement('canvas'), litCtx = litCv.getContext('2d');
const view = { scale: 1, ox: 0, oy: 0, dpr: 1, x0: 0, y0: 0, x1: W, y1: H, cw: 0, ch: 0 };

const G = {
  t: 0, phase: 'pick', busy: false, round: 0, picks: [],
  kids: [], toys: {}, toyList: [],
  colKid: [0, 1, 2, 3, 4],
  toyCol: { bear: 0, train: 1, blocks: 2, ball: 3, drum: 4 },
  lastProgress: 0, hint: null, hintNext: 4.5,
  spot: { x: 800, y: 790, rx: 330, ry: 92, a: 0 }, spotFollow: null,
  zoom: 1, focus: { x: 800, y: 640 },
  ptr: { x: 0, y: 0, down: false, a: 0, ang: 0, lastTick: 0, overKid: null },
  combo: null, cast: null, story: [],
  autoDelay() { return this.round === 0 ? 9 : 24; },
};
const COLS = SHELF.cols;
const KID_Y = 640;
function colX(c) { return COLS[c]; }
function toyHome(type) {
  const c = G.toyCol[type];
  const row = { bear: 'B', train: 'C', blocks: 'A', ball: 'C', drum: 'B' }[type];
  return { x: colX(c), y: SHELF.rows[row] - 8 };
}
function kidAtCol(c) { return G.kids[G.colKid[c]]; }
function colOfKid(k) { return G.colKid.indexOf(k.i); }
function toyOfCol(c) { for (const t of G.toyList) if (G.toyCol[t.type] === c) return t; return null; }

function setup() {
  Scene.initSprites(); Scene.initMotes(); Garland.init();
  G.toys = {
    bear: new Bear(toyHome('bear')), train: new Train(toyHome('train')), blocks: new BlockSet(toyHome('blocks')),
    ball: new Ball(toyHome('ball')), drum: new Drum(toyHome('drum')),
  };
  G.toyList = Object.values(G.toys);
  for (let i = 0; i < 5; i++) {
    const k = new Kid(i, KID_LOOKS[i]);
    k.x = colX(i); k.y = KID_Y + [4, -2, 6, 0, 3][i];
    k.role = 'reach';
    G.kids.push(k);
  }
  assignReach();
  resize();
}

function assignReach() {
  for (let c = 0; c < 5; c++) {
    const k = kidAtCol(c), toy = toyOfCol(c);
    if (k.role !== 'reach') continue;
    k.mode = 'reach';
    k.reachTarget = toy && toy.state === 'shelf' ? toy.center() : null;
  }
}

// ---------- tickling ----------
function availableKids() {
  if (G.busy) return [];
  if (G.phase === 'pick') return G.kids.filter((k) => k.role === 'reach' && toyOfCol(colOfKid(k)) && toyOfCol(colOfKid(k)).state === 'shelf');
  if (G.phase === 'bell') return G.kids.filter((k) => k.role === 'reach');
  return [];
}
function tickle(kid, auto = false) {
  const av = availableKids();
  if (av.includes(kid)) {
    G.busy = true; G.hint = null;
    if (G.phase === 'pick') Tasks.spawn(fetchSeq(kid), 'main');
    else if (G.phase === 'bell') Tasks.spawn(ringSeq(kid), 'main');
    return true;
  }
  if (kid.giggleT <= 0.1) { kid.giggle(0.5, 0.6); Sound.giggle(kid.look.voice, kid.x, 0.5); }
  return false;
}

function* fetchSeq(kid) {
  const c = colOfKid(kid), toy = toyOfCol(c);
  kid.role = 'performer'; kid.mode = 'script'; kid.reachTarget = null;
  kid.giggle(0.75, 1); Sound.giggle(kid.look.voice, kid.x, 1);
  kid.rate = 14;
  kid.setPose({ hlx: -8, hly: -96, hrx: 10, hry: -92, tiptoe: 0, lookY: 0, lookX: 0, tilt: 0 });
  kid.expr = 'laugh';
  yield* wait(0.75);
  const tc = toy.center();
  yield* Act.jumpTo(kid, tc.y + 8, () => {
    Act.hold(kid, toy, 'overhead');
    Act.holdPose(kid, 'overhead');
    Sound.grab(kid.x); Act.sparkle(tc.x, tc.y, 5, 20);
    kid.expr = 'happy';
  });
  assignReach();
  const slot = SLOT[G.picks.length];
  // carry it to the rug
  yield* Act.walk(kid, slot.x + (slot.x < 800 ? -30 : 30), slot.y - 62, 330);
  yield* Act.place(kid, toy, slot.x, slot.y, () => {
    if (toy.type === 'train') toy.dir = -1;
  });
  if (toy.type === 'blocks') yield* dumpBlocks(kid, toy);
  kid.mode = 'idle'; kid.expr = 'happy';
  kid.watch = toy;
  G.picks.push({ kid, toy, type: toy.type });
  G.story.push(toy.type);
  if (G.picks.length === 1) {
    G.busy = false; G.lastProgress = G.t;
    Tasks.spawn(soloIdle(kid, toy), 'solo');
  } else {
    Tasks.cancelTag('solo');
    Sound.chime();
    const a = G.picks[0], b = G.picks[1];
    for (const p of G.picks) { const cc = p.toy.center(); Act.sparkle(cc.x, cc.y, 6, 30); }
    const key = [a.type, b.type].sort().join('+');
    G.combo = COMBOS[key];
    G.cast = { first: a, second: b, by: { [a.type]: a, [b.type]: b }, key };
    yield* G.combo.setup(G.cast);
    G.phase = 'bell'; G.busy = false; G.lastProgress = G.t;
    for (const k of G.kids) if (k.role === 'reach') { k.mode = 'reach'; }
  }
}

// blocks tumble out of the crate onto the rug
function* dumpBlocks(kid, set) {
  const cx = set.x, cy = set.y;
  set.dumped = true;
  Sound.wood(cx, 0.8);
  set.pieces.forEach((p, i) => {
    p.visible = true; p.phys = true; p.onTopOf = null;
    p.x = cx + rand(-30, 30); p.y = cy + rand(-6, 10); p.hc = 50 + i * 4; p.rot = rand(-1, 1);
    p.vx = rand(-170, 170) + (i - 5) * 18; p.vy = rand(-50, 60); p.vz = rand(150, 380); p.vr = rand(-6, 6);
  });
  yield* wait(0.25);
  // empty crate slides to the edge of the rug
  const ex = cx < 800 ? 330 : 1270, ey = 742;
  yield* tween(0.4, (e) => { set.x = lerp(cx, ex, e); set.y = lerp(cy, ey, e); });
  yield* wait(0.5);
}

function* soloIdle(kid, toy) {
  // the single toy does its own small thing: nothing combined yet
  while (true) {
    yield* wait(rand(2.2, 3.4));
    if (toy.type === 'train') {
      Act.reach(kid, toy.x, toy.y - 30, 12);
      const x0 = toy.x;
      Sound.chug(toy.x);
      yield* tween(0.9, (e) => { toy.x = x0 + Math.sin(e * Math.PI) * 30 * toy.dir; toy.wheel += 0.12 * toy.dir; });
      kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
    } else if (toy.type === 'drum') {
      Act.reach(kid, toy.x, toy.y - 60, 14);
      yield* wait(0.15); toy.strike(0.35);
      kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
    } else if (toy.type === 'ball') {
      toy.phys = true; toy.vz = 260; toy.vx = rand(-40, 40);
      yield* wait(1.2);
    } else if (toy.type === 'bear') {
      toy.poke(); toy.headTilt = rand(-0.2, 0.2);
      Sound.plush(toy.x);
    } else if (toy.type === 'blocks') {
      const p = pick(toy.pieces.filter((q) => !q.phys));
      if (p) { p.phys = true; p.vz = 160; p.vr = rand(-3, 3); }
    }
  }
}

// ---------- the bell ----------
function* ringSeq(kid) {
  kid.role = 'ringer'; kid.mode = 'script'; kid.reachTarget = null;
  kid.giggle(0.7, 1); Sound.giggle(kid.look.voice, kid.x, 1);
  kid.setPose({ hlx: -8, hly: -96, hrx: 10, hry: -92, tiptoe: 0, lookY: 0 });
  yield* wait(0.6);
  const tas = Garland.ribbon[Garland.ribbon.length - 1];
  const others = G.kids.filter((k) => k !== kid && k.role === 'reach');
  // step aside for the ringer if someone stands under the ribbon
  for (const o of others) if (Math.abs(o.x - 824) < 100) Tasks.spawn(Act.walk(o, o.x < 824 ? 700 : 950, o.y + 6, 240));
  yield* Act.walk(kid, 800 + 24, KID_Y + 14, 380);
  const kidRef = kid;
  let grabbed = false;
  yield* Act.jumpTo(kid, tas.y + 10, () => {
    grabbed = true;
    Garland.grabbed = () => { const h = kidRef.handWorld(-1); return { x: h.x, y: h.y - 4 }; };
    Sound.tinkle();
    kid.expr = 'laugh';
    kid.setPose({ hlx: -6, hly: -214, hrx: 22, hry: -190 });
  }, { oneHand: true });
  yield* wait(0.12);
  // let go -> the bell springs up and rings, every balloon sways
  Garland.grabbed = null;
  bigChange(kid);
}

function bigChange(ringer) {
  G.phase = 'show';
  Sound.bell(1);
  Garland.swayAll(1.25);
  Garland.jingle = 1;
  Tasks.spawn(showSeq(ringer), 'main');
}

function* lightsDown() {
  yield* wait(0.35);
  Sound.swish();
  yield* all(
    tween(1.3, (e) => { Scene.curtain = 1 - e; }, Ease.inOut),
    tween(1.6, (e) => { Scene.dark = e; }, Ease.inOut),
    seq(wait(0.7), call(() => Sound.click()), tween(0.5, (e) => { Scene.lampOn = e; G.spot.a = e; })),
    seq(wait(0.5), tween(1.0, (e) => { Garland.lightsOn = e; })),
    tween(2.4, (e) => { G.zoom = 1 + 0.07 * e; G.focus.y = lerp(640, 700, e); }, Ease.inOut),
  );
}
function* lightsUp() {
  Sound.click();
  yield* all(
    tween(1.2, (e) => { Scene.curtain = e; }, Ease.inOut),
    tween(1.3, (e) => { Scene.dark = 1 - e; G.spot.a = 1 - e; Scene.lampOn = 1 - e; Garland.lightsOn = 1 - e; }, Ease.inOut),
    tween(1.6, (e) => { G.zoom = 1 + 0.07 * (1 - e); G.focus.y = lerp(700, 640, e); }, Ease.inOut),
    seq(wait(0.2), call(() => Sound.swish())),
  );
}

function* showSeq(ringer) {
  const cast = G.cast;
  Tasks.spawn(lightsDown());
  // everyone else sits down to watch
  const aud = G.kids.filter((k) => k.role === 'reach' || k === ringer);
  yield* wait(0.5);
  aud.forEach((k, i) => {
    k.role = 'audience';
    Tasks.spawn(seq(Act.walk(k, k.x + (k === ringer ? (i % 2 ? -40 : 40) : 0), k === ringer ? 664 : 656, 220), call(() => { k.mode = 'sit'; k.watch = G.spot; k.expr = 'smile'; })));
  });
  Garland.dance = 0.35;
  yield* wait(1.4);
  // music box plays the little story
  const dur = Sound.musicBox(Sound.t + 0.05, 8, 0.36);
  yield* G.combo.show(cast);
  // applause!
  Sound.fanfare(); Sound.applause(2.4, 1);
  Garland.swayAll(0.6);
  const claps = G.kids.map((k) => (k.role === 'audience' ? Act.clap(k, 5) : Act.cheer(k, 1.2)));
  for (const k of G.kids) if (k.role === 'audience') k.expr = 'happy';
  yield* all(...claps);
  yield* wait(0.6);
  Garland.dance = 0;
  // curtains open, lights back
  Tasks.spawn(lightsUp());
  G.spotFollow = null;
  yield* resetSeq();
}

function* resetSeq() {
  G.phase = 'reset';
  const cast = G.cast;
  if (G.combo.cleanup) yield* G.combo.cleanup(cast);
  // audience stands up
  for (const k of G.kids) if (k.role === 'audience') { k.mode = 'idle'; }
  // performers bring toys back to the shelf
  yield* all(...[cast.first, cast.second].map((p) => returnToy(p.kid, p.toy)));
  // shuffle who stands where
  let perm;
  do { perm = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5); } while (perm.every((v, i) => v === G.colKid[i]));
  G.colKid = perm;
  yield* all(...G.kids.map((k) => seq(wait(rand(0, 0.3)), Act.walk(k, colX(colOfKid(k)) + rand(-6, 6), KID_Y + rand(-3, 6), 300))));
  for (const k of G.kids) { k.role = 'reach'; k.mode = 'reach'; k.expr = 'want'; k.watch = null; }
  assignReach();
  G.picks = []; G.cast = null; G.combo = null;
  G.round++; G.phase = 'pick'; G.busy = false; G.lastProgress = G.t; G.hintNext = G.t + 4;
}

// performer collects their toy wherever it ended up and puts it back on its shelf
function* returnToy(kid, toy) {
  kid.mode = 'script';
  yield* gatherToy(kid, toy);
  const home = toy.home;
  yield* Act.walk(kid, home.x + 4, KID_Y + 2, 330);
  Act.holdPose(kid, 'overhead'); kid.holdMode = 'overhead';
  yield* wait(0.15);
  yield* Act.jumpTo(kid, home.y - toy.height * 0.4 * 0.8, () => {
    kid.holding = null; toy.holder = null; toy.state = 'shelf'; toy.x = home.x; toy.y = home.y; toy.z = 0;
    if (toy.type === 'train') { toy.dir = 1; toy.path = null; }
    Sound.wood(home.x, 0.5);
    kid.setPose({ hlx: -20, hly: -200, hrx: 20, hry: -200 });
  });
  kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
}
function* gatherToy(kid, toy) {
  // where is it now?
  let pos;
  if (toy.state === 'cargo' && toy.inCar) { const sg = G.toys.train.segs[1]; pos = { x: sg.x, y: sg.y }; }
  else if (toy.state === 'held') pos = null;
  else pos = { x: toy.x, y: toy.y };
  if (toy.type === 'blocks') pos = { x: toy.x, y: toy.y };
  if (pos) {
    const side = pos.x < 800 ? -1 : 1;
    yield* Act.walk(kid, pos.x - side * 10, Math.max(676, pos.y - 58), 340);
  }
  if (toy.type === 'blocks') {
    // pieces hop back into the crate one by one
    const set = toy;
    const vis = set.pieces.filter((p) => p.visible);
    Act.reach(kid, set.x, set.y - 40, 16);
    for (const p of vis) {
      p.phys = false;
      const x0 = p.x, y0 = p.y, h0 = p.hc, r0 = p.rot;
      Tasks.spawn(seq(tween(0.35, (e, l) => { p.x = lerp(x0, set.x, e); p.y = lerp(y0, set.y - 4, e); p.hc = lerp(h0, 30, e) + Math.sin(l * Math.PI) * 60; p.rot = lerp(r0, 0, e); }), call(() => { p.visible = false; Sound.wood(set.x, 0.4, 1.1); })));
      yield* wait(0.07);
    }
    yield* wait(0.45);
    set.dumped = false;
    for (const p of set.pieces) { p.visible = false; p.onTopOf = null; p._bias = 0; }
  }
  if (toy.type === 'bear') { toy.tilt = 0; toy.armL = toy.armR = 0.25; toy.headTilt = 0; toy.sticks = false; toy.hugBall = null; }
  if (toy.type === 'drum') { toy.sticksOn = true; kid.sticks = false; }
  if (toy.type === 'ball') { toy.phys = false; toy.z = 0; toy.vx = toy.vy = toy.vz = 0; }
  if (toy.inCar) { const tr = G.toys.train; tr.cargo = tr.cargo.filter((c) => c !== toy); toy.inCar = null; }
  if (toy.type === 'train') { toy.speed = 0; toy.hidden = 0; }
  if (toy.state !== 'held' || toy.holder !== kid) yield* Act.pickUp(kid, toy, 'front');
}

// ---------- hints & auto progress ----------
function updateHints(dt) {
  const av = availableKids();
  if (!av.length || G.phase === 'show' || G.phase === 'reset') { G.hint = null; return; }
  if (G.phase === 'bell') { if (Math.random() < dt * 0.8) Garland.glint = 1; }
  const idle = G.t - G.lastProgress;
  if (!G.hint && G.t > G.hintNext && idle > 3.5) {
    const k = pick(av);
    G.hint = { kid: k, t: 0, x: 1700, y: 900, a: 0 };
    G.hintNext = G.t + 7;
  }
  if (G.hint) {
    const h = G.hint; h.t += dt;
    const k = h.kid;
    const tx = k.x + 40 * k.s, ty = k.y - 110 * k.s;
    if (h.t < 1.1) { const e = Ease.inOut(h.t / 1.1); h.x = lerp(1700, tx + 30, e); h.y = lerp(900, ty, e) - Math.sin(e * Math.PI) * 120; h.a = Math.min(1, h.t * 3); }
    else if (h.t < 3.0) { h.x = tx + Math.sin(h.t * 16) * 14; h.y = ty + Math.cos(h.t * 11) * 8; if (Math.random() < dt * 6) { k.giggle(0.25, 0.4); } if (Math.random() < dt * 3) Sound.tickleTick(k.x); }
    else { h.a = Math.max(0, h.a - dt * 2); if (h.a <= 0) G.hint = null; }
    if (!av.includes(k)) G.hint = null;
  }
  if (idle > G.autoDelay() && !G.busy) {
    // the feather tickles for real so the story never stalls
    const k = G.hint && av.includes(G.hint.kid) ? G.hint.kid : pick(av);
    if (k) { tickle(k, true); G.lastProgress = G.t; }
  }
}

// ---------- update ----------
function update(dt) {
  G.t += dt;
  Scene.update(dt);
  Garland.update(dt);
  Tasks.update(dt);
  for (const k of G.kids) k.update(dt);
  for (const t of G.toyList) t.update(dt);
  Particles.update(dt);
  if (G.phase === 'bell') {
    // children waiting at the shelf now reach for the bell's cord
    const tas = Garland.ribbon[Garland.ribbon.length - 1];
    for (const k of G.kids) if (k.role === 'reach') k.reachTarget = { x: lerp(k.x, tas.x, 0.5), y: tas.y - 40 };
  }
  if (G.spotFollow) { const p = G.spotFollow(); G.spot.x = approach(G.spot.x, p.x, 3, dt); G.spot.y = approach(G.spot.y, p.y, 3, dt); }
  updateHints(dt);
  // pointer feather
  const P = G.ptr;
  P.a = approach(P.a, P.down ? 1 : 0, P.down ? 20 : 5, dt);
  P.ang = -0.6 + Math.sin(G.t * 18) * (P.down ? 0.35 : 0.1);
}

// ---------- render ----------
function applyView(c, k = 1) {
  const z = G.zoom, s = view.scale * view.dpr * k;
  c.setTransform(s * z, 0, 0, s * z, (view.ox * view.dpr * k) + s * G.focus.x * (1 - z), (view.oy * view.dpr * k) + s * G.focus.y * (1 - z));
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2a1d14'; ctx.fillRect(0, 0, cv.width, cv.height);
  applyView(ctx);
  Scene.drawOutside(ctx);
  ctx.drawImage(bgCv, view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0);
  Scene.drawCurtains(ctx);
  Scene.drawLampHead(ctx, Scene.lampOn);
  Scene.drawSunPatch(ctx);
  // toys resting on the shelf
  for (const t of G.toyList) if (t.state === 'shelf') { t.layout && t.layout(); t.draw(ctx); }
  Garland.drawRope(ctx);
  Garland.drawBalloons(ctx);
  Garland.drawBell(ctx);
  // y-sorted world
  const items = [];
  for (const k of G.kids) items.push({ y: k.y, f: () => { k.draw(ctx); if (k.holding) drawHeld(k.holding); if (k.sticks) drawSticks(k); } });
  for (const t of G.toyList) {
    if (t.state !== 'rug') continue;
    if (t.type === 'train') {
      items.push({ y: t.segs[0].y, f: () => t.drawSeg(ctx, 0) });
      items.push({ y: t.segs[1].y, f: () => t.drawSeg(ctx, 1) });
    } else if (t.type === 'blocks') {
      items.push({ y: t.y, f: () => t.draw(ctx) });
    } else items.push({ y: t.y + (t.sortBias || 0), f: () => t.draw(ctx) });
  }
  const bs = G.toys.blocks;
  for (const p of bs.pieces) if (p.visible) items.push({ y: p.sortY, f: () => p.draw(ctx) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  G.toys.train.drawPuffs(ctx);
  drawParticles();
  Scene.drawShaft(ctx);
  drawDarkness();
  // feathers on top
  if (G.hint) Feather.draw(ctx, G.hint.x, G.hint.y, -0.5 + Math.sin(G.t * 16) * 0.3, G.hint.a, 1.1);
  if (G.ptr.a > 0.01) Feather.draw(ctx, G.ptr.x - 10, G.ptr.y + 6, G.ptr.ang, G.ptr.a, 1.1);
}
function drawHeld(t) {
  if (t.type === 'train') { t.layout(); t.drawSeg(ctx, 1); t.drawSeg(ctx, 0); }
  else t.draw(ctx);
}
function drawSticks(k) {
  for (const sd of [-1, 1]) {
    const h = k.handWorld(sd), s = k.s;
    const a = Math.PI / 2 + sd * (k.stickTilt ?? 0.45);
    const ex = h.x + Math.cos(a) * 40 * s, ey = h.y + Math.sin(a) * 40 * s;
    ctx.strokeStyle = '#d9b07a'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#c98f4f'; ctx.beginPath(); ctx.arc(ex, ey, 5 * s, 0, TAU); ctx.fill();
  }
}
function stickTip(k, sd) {
  const h = k.handWorld(sd), s = k.s;
  const a = Math.PI / 2 + sd * (k.stickTilt ?? 0.45);
  return { x: h.x + Math.cos(a) * 40 * s, y: h.y + Math.sin(a) * 40 * s };
}
function drawParticles() {
  for (const p of Particles.list) {
    const k = 1 - p.age / p.life;
    if (p.kind === 'spark') drawStar(ctx, p.x, p.y, p.size * Math.sin(k * Math.PI), `rgba(255,250,215,${0.9 * k})`);
    else if (p.kind === 'dust') { ctx.fillStyle = `rgba(230,210,180,${0.5 * k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.5 - k), 0, TAU); ctx.fill(); }
  }
}
function drawDarkness() {
  const d = Scene.dark;
  if (d < 0.01) return;
  const lc = litCtx;
  lc.setTransform(1, 0, 0, 1, 0, 0);
  lc.globalCompositeOperation = 'source-over';
  lc.clearRect(0, 0, litCv.width, litCv.height);
  lc.fillStyle = `rgba(16,12,40,${0.74 * d})`;
  lc.fillRect(0, 0, litCv.width, litCv.height);
  applyView(lc, 0.5);
  lc.globalCompositeOperation = 'destination-out';
  const S = G.spot;
  if (S.a > 0.01) {
    lc.save(); lc.translate(S.x, S.y); lc.scale(1, S.ry / S.rx);
    const g = lc.createRadialGradient(0, 0, 0, 0, 0, S.rx);
    g.addColorStop(0, `rgba(0,0,0,${0.95 * S.a})`); g.addColorStop(0.6, `rgba(0,0,0,${0.8 * S.a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g; lc.beginPath(); lc.arc(0, 0, S.rx, 0, TAU); lc.fill();
    lc.restore();
    // light also catches the performers standing above the pool
    lc.save(); lc.translate(S.x, S.y - 120); lc.scale(1, 1.1);
    const g2 = lc.createRadialGradient(0, 0, 0, 0, 0, S.rx * 0.85);
    g2.addColorStop(0, `rgba(0,0,0,${0.55 * S.a})`); g2.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g2; lc.beginPath(); lc.arc(0, 0, S.rx * 0.85, 0, TAU); lc.fill();
    lc.restore();
  }
  // fairy lights glow
  const L = Garland.lightsOn;
  if (L > 0.01) {
    for (const bl of Garland.bulbs) {
      const p = Garland.pts[bl.i];
      const g = lc.createRadialGradient(p.x, p.y + 10, 0, p.x, p.y + 10, 70);
      g.addColorStop(0, `rgba(0,0,0,${0.5 * L})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g; lc.fillRect(p.x - 70, p.y - 60, 140, 140);
    }
  }
  // lamp & curtain glow
  const lg = lc.createRadialGradient(LAMP.headX - 20, LAMP.headY + 20, 0, LAMP.headX - 20, LAMP.headY + 20, 220);
  lg.addColorStop(0, `rgba(0,0,0,${0.7 * Scene.lampOn})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
  lc.fillStyle = lg; lc.fillRect(LAMP.headX - 260, LAMP.headY - 240, 520, 520);
  const wg = lc.createRadialGradient(180, 280, 0, 180, 280, 200);
  wg.addColorStop(0, 'rgba(0,0,0,0.45)'); wg.addColorStop(1, 'rgba(0,0,0,0)');
  lc.fillStyle = wg; lc.fillRect(-40, 60, 440, 440);
  // composite
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(litCv, 0, 0, cv.width, cv.height);
  ctx.restore();
  // warm additive light
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (S.a > 0.01) {
    // beam from the lamp
    const hx = LAMP.headX - 22, hy = LAMP.headY + 22;
    const bg = ctx.createLinearGradient(hx, hy, S.x, S.y);
    bg.addColorStop(0, `rgba(255,214,150,${0.16 * S.a})`); bg.addColorStop(1, `rgba(255,214,150,${0.03 * S.a})`);
    ctx.fillStyle = bg;
    poly(ctx, [[hx - 14, hy - 10], [hx + 14, hy + 12], [S.x + S.rx * 0.2, S.y + S.ry], [S.x - S.rx * 0.95, S.y + S.ry * 0.2], [S.x - S.rx * 0.6, S.y - S.ry * 0.8]]);
    ctx.fill();
    ctx.save(); ctx.translate(S.x, S.y); ctx.scale(1, S.ry / S.rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, S.rx);
    g.addColorStop(0, `rgba(255,200,130,${0.14 * S.a})`); g.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, S.rx, 0, TAU); ctx.fill();
    ctx.restore();
    // motes in the beam
    for (let i = 0; i < 30; i++) {
      const f = (i * 0.137 + G.t * 0.02 * (1 + (i % 3) * 0.3)) % 1;
      const x = lerp(hx, S.x - S.rx * 0.3 + ((i * 53) % 200), f), y = lerp(hy, S.y - 20, f) + Math.sin(G.t + i) * 6;
      ctx.fillStyle = `rgba(255,236,200,${0.35 * S.a * Math.sin(f * Math.PI)})`;
      ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill();
    }
  }
  if (L > 0.01) {
    for (const bl of Garland.bulbs) {
      const p = Garland.pts[bl.i], tw = 0.7 + 0.3 * Math.sin(G.t * 3 + bl.ph);
      const g = ctx.createRadialGradient(p.x, p.y + 10, 0, p.x, p.y + 10, 22);
      g.addColorStop(0, rgba(bl.col, 0.9 * L * tw)); g.addColorStop(1, rgba(bl.col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y + 10, 22, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- resize ----------
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = window.innerWidth, ch = window.innerHeight;
  view.dpr = dpr; view.cw = cw; view.ch = ch;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  // portrait screens: crop the room's far sides a little so the shelf and kids stay big
  const fitW = cw < ch ? 1150 : W;
  const sc = Math.min(cw / fitW, ch / H);
  view.scale = sc; view.ox = (cw - W * sc) / 2; view.oy = (ch - H * sc) / 2;
  view.x0 = -view.ox / sc; view.y0 = -view.oy / sc; view.x1 = (cw - view.ox) / sc; view.y1 = (ch - view.oy) / sc;
  // background cache: a bit larger than the view so zooming never shows edges
  bgCv.width = Math.round((view.x1 - view.x0) * sc * dpr); bgCv.height = Math.round((view.y1 - view.y0) * sc * dpr);
  bgCtx.setTransform(sc * dpr, 0, 0, sc * dpr, -view.x0 * sc * dpr, -view.y0 * sc * dpr);
  Scene.renderBackground(bgCtx, view);
  litCv.width = Math.max(1, Math.round(cv.width / 2)); litCv.height = Math.max(1, Math.round(cv.height / 2));
  if (G.kids.length) assignReach();
}

// ---------- input ----------
function toLogical(cx, cy) {
  const z = G.zoom;
  const lx = (cx - view.ox) / view.scale, ly = (cy - view.oy) / view.scale;
  return { x: G.focus.x + (lx - G.focus.x) / z, y: G.focus.y + (ly - G.focus.y) / z };
}
function kidAt(x, y) {
  let best = null, bd = 1e9;
  for (const k of G.kids) {
    if (!k.hitTest(x, y)) continue;
    const d = Math.abs(k.x - x) + (k.role === 'reach' ? 0 : 40);
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}
function onDown(e) {
  e.preventDefault();
  Sound.init();
  const p = toLogical(e.clientX, e.clientY);
  const P = G.ptr; P.x = p.x; P.y = p.y; P.down = true; P.overKid = null;
  handleTap(p.x, p.y);
}
function onMove(e) {
  const p = toLogical(e.clientX, e.clientY);
  const P = G.ptr; P.x = p.x; P.y = p.y;
  if (!P.down) return;
  e.preventDefault();
  // rubbing across a child tickles too
  const k = kidAt(p.x, p.y);
  if (k && k !== P.overKid) { P.overKid = k; handleKid(k); }
  if (G.t - P.lastTick > 0.12) { P.lastTick = G.t; if (k) Sound.tickleTick(p.x); }
  const b = Garland.hitBalloon(p.x, p.y);
  if (b && G.t - (b.lastBop || 0) > 0.4) { b.lastBop = G.t; Garland.bop(b, sign(e.movementX || 1)); }
}
function onUp() { G.ptr.down = false; }
function handleKid(k) {
  tickle(k);
}
function handleTap(x, y) {
  // balloons first (they hang in front of the shelf top)
  const b = Garland.hitBalloon(x, y);
  if (b) { b.lastBop = G.t; Garland.bop(b, x < Garland.balloonPos(b).x ? 1 : -1); return; }
  // bell & cord
  if (Garland.hitBell(x, y)) {
    if (G.phase === 'bell' && !G.busy) {
      const av = availableKids();
      const k = av.sort((a, c) => Math.abs(a.x - 800) - Math.abs(c.x - 800))[0];
      if (k) { tickle(k); return; }
    }
    Sound.tinkle(); Garland.jingle = 0.5; Garland.bell.px -= 4; return;
  }
  const k = kidAt(x, y);
  if (k) { G.ptr.overKid = k; handleKid(k); return; }
  // tapping a toy on the shelf = asking the child below it
  for (const t of G.toyList) {
    if (t.state === 'shelf' && t.hitTest(x, y)) { const kk = kidAtCol(G.toyCol[t.type]); if (kk) handleKid(kk); return; }
  }
  // toys on the rug answer a poke
  for (const t of G.toyList) {
    if (t.state === 'rug' && t.hitTest(x, y)) { pokeToy(t); return; }
  }
}
function pokeToy(t) {
  if (G.phase === 'show') return;
  t.poke();
  if (t.type === 'train') { Sound.whistle(t.x, 1); t.puff(); }
  else if (t.type === 'drum') t.strike(0.5);
  else if (t.type === 'ball') { if (!t.phys) { t.phys = true; } t.vz = 300; }
  else if (t.type === 'bear') Sound.plush(t.x);
  else if (t.type === 'blocks') { const p = pick(t.pieces.filter((q) => q.visible && !q.onTopOf)); if (p && G.phase === 'pick') { p.phys = true; p.vz = 200; p.vr = rand(-4, 4); } else Sound.wood(t.x, 0.4); }
}
cv.addEventListener('pointerdown', onDown, { passive: false });
cv.addEventListener('pointermove', onMove, { passive: false });
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', onUp);
window.addEventListener('resize', () => { clearTimeout(G._rz); G._rz = setTimeout(resize, 120); });
document.addEventListener('gesturestart', (e) => e.preventDefault());

// ---------- loop ----------
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (!G.paused) update(dt);
  render();
  requestAnimationFrame(frame);
}

// debug / test hooks (used by automated screenshots)
window.__game = {
  G, Garland, Scene, Tasks,
  tickleCol(c) { const k = kidAtCol(c); return k ? tickle(k) : false; },
  tickleType(type) { return this.tickleCol(G.toyCol[type]); },
  ring() { const av = availableKids(); if (av.length) tickle(av[0]); },
  skip(sec, step = 1 / 60) { for (let t = 0; t < sec; t += step) update(step); render(); },
  pause(v) { G.paused = v; },
  phase() { return G.phase; },
};

setup();
requestAnimationFrame(frame);
