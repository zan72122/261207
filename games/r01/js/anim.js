'use strict';
// ジェネレーターで書いた動きの台本（1フレームごとに dt を受け取る）

const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function* wait(s) { while (s > 0) s -= yield; }
function* tw(o, k, to, d, e = ease) {
  const f = o[k]; let t = 0;
  while (t < d) { t += yield; o[k] = f + (to - f) * e(Math.min(1, t / d)); }
  o[k] = to;
}
function* all(...gs) {
  let r = gs.map(g => g.next());
  while (r.some(x => !x.done)) { const dt = yield; r = r.map((x, i) => x.done ? x : gs[i].next(dt)); }
}
function angTo(cur, to) { while (to - cur > Math.PI) to -= Math.PI * 2; while (to - cur < -Math.PI) to += Math.PI * 2; return to; }
function halfWorld() { return (L.W / 2) / G.sR; }

// ---------- 移動 ----------
function* roll(x, vmax = 260) {
  const b = G.bot, st = G.st; let v = 0;
  while (Math.abs(x - b.x) > 0.5) {
    const dt = yield, rem = Math.abs(x - b.x), s = Math.sign(x - b.x);
    const lim = Math.min(vmax, Math.sqrt(2 * 520 * rem) + 15);
    v = Math.min(lim, v + 520 * dt);
    const step = Math.min(rem, v * dt);
    b.x += s * step;
    const fwd = s * b.dir; st.wheel += fwd * step / 60; st.track += fwd * step;
    Snd.drive(v / 260);
  }
  Snd.drive(0);
}
function* turn(d) {
  const b = G.bot; if (b.dir === d) return;
  Snd.whirr(0.45, 1.25); b.jv = -300;
  yield* tw(b, 'flip', d, 0.45);
  b.dir = d;
}
function* driveTo(x, face, vmax) {
  const b = G.bot, d = x - b.x;
  if (Math.abs(d) > 2) { const md = Math.sign(d); if (md !== b.dir) yield* turn(md); yield* roll(x, vmax); }
  if (face && face !== b.dir) yield* turn(face);
}
function* hop(v = 560) { G.bot.jv = -v; Snd.hop(); yield* wait(0.1); while (G.bot.jy < 0) yield; }

// ---------- アーム（ロボット1） ----------
const REACH = ARM1.S[0] + 110, GRIP = 32, CLAW_HOLD = 0.36;
function* armTo(tx, ty, d, claw, quiet) {
  const st = G.st, q = ik(ARM1, tx, ty);
  if (!quiet) Snd.servo(Math.min(0.5, d * 0.8));
  const gs = [tw(st, 'sh', angTo(st.sh, q.sh), d), tw(st, 'el', angTo(st.el, q.el), d)];
  if (claw != null) gs.push(tw(st, 'claw', claw, d));
  yield* all(...gs);
}
function* armFetch(it) {
  const st = G.st, dir = Math.sign(it.x - G.bot.x) || 1;
  yield* driveTo(it.x - dir * REACH, dir);
  yield* armTo(REACH, it.y - GRIP - 34, 0.55, 1);
  yield* armTo(REACH, it.y - GRIP, 0.35, null, true);
  Snd.servo(0.2); yield* tw(st, 'claw', CLAW_HOLD, 0.25);
  it.held = true; G.held = it; Snd.beep();
  yield* armTo(236, -215, 0.6);
}
function* armPlace(it, tx, ty) {
  const st = G.st, dir = Math.sign(tx - G.bot.x) || 1;
  yield* driveTo(tx - dir * REACH, dir);
  yield* armTo(REACH, ty - GRIP - 8, 0.6);
  yield* armTo(REACH, ty - GRIP, 0.3, null, true);
  G.held = null; it.held = false; it.x = tx; it.y = ty; Snd.land();
  yield* tw(st, 'claw', 1, 0.25);
  yield* armTo(236, -215, 0.5, 0.4);
}
function* dance1() {
  const b = G.bot, st = G.st;
  Snd.music(9); G.dancing = true;
  for (let i = 0; i < 2; i++) {
    yield* all(roll(b.x + 60), armTo(250, -320, 0.45, 1, true));
    yield* all(roll(b.x - 60), armTo(210, -150, 0.45, 0, true));
  }
  yield* hop(); yield* wait(0.15); yield* hop();
  yield* turn(-b.dir); yield* turn(-b.dir);
  yield* tw(b, 'tilt', -0.16, 0.3); st.spin = 10; yield* wait(0.5); yield* tw(b, 'tilt', 0, 0.3);
  for (let i = 0; i < 3; i++) { yield* armTo(270, -300, 0.3, 1, true); yield* armTo(250, -250, 0.3, 0, true); }
  G.dancing = false;
  yield* armTo(236, -215, 0.5, 0.4);
  yield* wait(0.6);
}
function* reward1() {
  const hw = halfWorld(), towers = [{ x: -(hw - 105), s: [] }, { x: hw - 105, s: [] }];
  for (let i = 0; i < 3; i++) { const it = { kind: 'block', x: towers[0].x, y: -BLOCK / 2 - BLOCK * i, col: i }; G.items.push(it); towers[0].s.push(it); }
  yield* boot();
  yield* armTo(236, -215, 0.6, 0.4);
  let from = 0, loops = 0;
  for (;;) {
    const A = towers[from], B = towers[1 - from];
    while (A.s.length) {
      const it = A.s.pop();
      yield* armFetch(it);
      yield* armPlace(it, B.x, -BLOCK / 2 - BLOCK * B.s.length);
      B.s.push(it);
      yield* wait(0.25);
    }
    yield* wait(0.4); Snd.beep();
    yield* dance1();
    yield* lap();
    if (++loops === 1) G.nextOn = true;
    from = 1 - from;
  }
}

// ---------- フォーク（ロボット2） ----------
const FORK_C = 236;
function* forkTo(h, d, quiet) { if (!quiet) Snd.lift(); yield* tw(G.st, 'fork', h, d); }
function* dance2() {
  const b = G.bot;
  Snd.music(9); G.dancing = true;
  for (let i = 0; i < 4; i++) {
    yield* all(forkTo(110, 0.32, true), roll(b.x + (i % 2 ? -50 : 50), 300));
    yield* forkTo(14, 0.32, true);
  }
  yield* hop(); yield* wait(0.15); yield* hop();
  yield* turn(-b.dir); yield* turn(-b.dir);
  for (let i = 0; i < 2; i++) { yield* tw(b, 'tilt', -0.08, 0.25); yield* tw(b, 'tilt', 0.08, 0.25); }
  yield* tw(b, 'tilt', 0, 0.2);
  G.dancing = false;
  yield* forkTo(24, 0.4);
  yield* wait(0.6);
}
function* reward2() {
  const hw = halfWorld(), X = [-(hw - 110), hw - 110];
  const load = { kind: 'pallet', x: X[0], y: 0, front: true };
  G.items.push(load);
  yield* boot();
  let from = 0, loops = 0;
  for (;;) {
    const fx = X[from], tx = X[1 - from];
    let dir = Math.sign(fx - G.bot.x) || 1;
    yield* driveTo(fx - dir * (FORK_C + 170), dir);
    yield* forkTo(0, 0.5);
    yield* roll(fx - dir * FORK_C, 130);
    G.held = load; Snd.beep();
    yield* forkTo(60, 0.9);
    yield* roll(G.bot.x - dir * 110, 150);
    dir = Math.sign(tx - G.bot.x) || 1;
    yield* driveTo(tx - dir * FORK_C, dir);
    yield* forkTo(0, 0.9);
    G.held = null; load.y = 0; Snd.land();
    yield* roll(G.bot.x - dir * 150, 150);
    yield* forkTo(24, 0.4);
    yield* wait(0.3); Snd.beep();
    yield* dance2();
    yield* lap();
    if (++loops === 1) G.nextOn = true;
    from = 1 - from;
  }
}

// 作業台をぐるっと走り回る（画面の外へ出て、反対側から戻ってくる）
function* lap() {
  const hw = halfWorld(), b = G.bot, st = G.st, back = b.x, d = b.dir, edge = hw + 330;
  Snd.beep(); G.robotFront = true;
  yield* roll(d * edge, 440);
  b.x = -d * edge; yield* wait(0.6);
  Snd.beep();
  yield* roll(back, 440);
  G.robotFront = false;
  yield* hop(420); st.spin = 6;
  yield* wait(0.5);
}

// ---------- 起動 ----------
function* boot() {
  const st = G.st, b = G.bot;
  G.phase = 'boot';
  yield* wait(0.6);
  Snd.power(); st.power = true;
  for (const v of [1, 0, 1, 0, 1]) { st.eyes = v; yield* wait(v ? 0.08 : 0.12); }
  yield* wait(0.3);
  st.beaconOn = true; Snd.boot();
  yield* wait(0.5);
  b.jv = -560; Snd.hop(); st.spin = 18; Snd.whirr(1.2);
  yield* wait(1.0);
  Snd.beep();
  yield* wait(0.6);
  const to = rewView();
  yield* all(tw(G, 'slide', 1, 0.9), tw(G.view, 'ox', to.ox, 1.6), tw(G.view, 'oy', to.oy, 1.6), tw(G.view, 'sc', to.sc, 1.6));
  G.phase = 'reward';
  yield* wait(0.3);
}

// ---------- 組み立て中の小さな反応 ----------
function* eyesOn() {
  const st = G.st;
  for (const v of [1, 0, 1, 0, 1]) { st.eyes = v; yield* wait(v ? 0.06 : 0.09); }
  Snd.beep();
}
function* blinkA() { const st = G.st; yield* tw(st, 'blink', 0, 0.07); yield* tw(st, 'blink', 1, 0.1); }
function* flowA() {
  const st = G.st; Snd.zap();
  yield* tw(st, 'flow', 1, 0.8, t => t);
  st.flow = 0; st.power = true; Snd.ding();
  yield* wait(0.25);
  st.spin = 9; Snd.whirr(0.9);
  if (isOn('body')) { yield* wait(0.5); yield* eyesOn(); }
}
function* shineA() { const st = G.st; Snd.ding(); yield* tw(st, 'shine', 1, 0.8, t => t); st.shine = 0; }
function* armWave() {
  const st = G.st;
  yield* armTo(250, -310, 0.45, 1);
  yield* armTo(260, -280, 0.25, 0, true);
  yield* armTo(260, -310, 0.25, 1, true);
  yield* armTo(231, -135, 0.5, 0.4);
}
function* forkWave() { yield* forkTo(140, 0.6); yield* wait(0.15); yield* forkTo(24, 0.6, true); }
function* beaconTest() { const st = G.st; st.beaconOn = true; yield* wait(1.6); if (G.phase === 'build') st.beaconOn = false; }
