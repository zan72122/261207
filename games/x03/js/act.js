'use strict';
// ---------- choreography helpers ----------
const GRAV = 2200;
const RUGC = { x: 800, y: 772 };
const SLOT = [{ x: 610, y: 786 }, { x: 990, y: 786 }];
function rugPos(u, v) { return { x: 800 + u * 520, y: 772 + v * 95 }; }

// elliptical loop path around the rug (clockwise on screen: bottom side runs leftwards)
function makeLoop(a = 380, b = 70, cx = 800, cy = 774) {
  const N = 256, pts = [], cum = [0];
  for (let i = 0; i <= N; i++) { const th = (i / N) * TAU; pts.push([cx + a * Math.cos(th), cy + b * Math.sin(th)]); }
  for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  const L = cum[N];
  return {
    L, a, b, cx, cy,
    at(d) {
      d = ((d % L) + L) % L;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
      const f = (d - cum[lo]) / (cum[hi] - cum[lo] || 1);
      const th = ((lo + f) / N) * TAU;
      return { x: cx + a * Math.cos(th), y: cy + b * Math.sin(th), tx: -a * Math.sin(th), ty: b * Math.cos(th), th };
    },
    distAtAngle(th) { th = ((th % TAU) + TAU) % TAU; const i = Math.floor((th / TAU) * N); return cum[i]; },
  };
}
// straight path
function makeLine(x0, y0, x1, y1) {
  const L = dist(x0, y0, x1, y1);
  return { L, at(d) { const f = clamp(d / L, -0.5, 1.5); return { x: lerp(x0, x1, f), y: lerp(y0, y1, f), tx: x1 - x0, ty: y1 - y0 }; } };
}

const Act = {
  *walk(kid, x, y, speed = 320) {
    kid.mode = 'script';
    const x0 = kid.x, y0 = kid.y, d = dist(x0, y0, x, y);
    if (d < 2) return;
    const dur = d / speed;
    kid.walking = 1;
    kid.setPose({ lean: clamp((x - x0) / d, -1, 1) * 0.06 });
    let t = 0, lastStep = 0;
    while (t < dur) {
      const dt = yield; t += dt;
      const f = Ease.sine(Math.min(1, t / dur));
      kid.x = lerp(x0, x, f); kid.y = lerp(y0, y, f);
      kid.z = Math.abs(Math.sin(kid.walkPhase)) * 7;
      const st = Math.floor(kid.walkPhase / Math.PI);
      if (st !== lastStep) { lastStep = st; Sound.step(kid.x); }
    }
    kid.x = x; kid.y = y; kid.z = 0; kid.walking = 0; kid.setPose({ lean: 0 });
  },
  *hop(kid, x, y, h = 60, dur = 0.45) {
    kid.mode = 'script';
    const x0 = kid.x, y0 = kid.y;
    kid.setPose({ crouch: 0.6 }); yield* wait(0.08);
    kid.setPose({ crouch: 0, tuck: 0.4 });
    yield* tween(dur, (e, l) => { kid.x = lerp(x0, x, l); kid.y = lerp(y0, y, l); kid.z = 4 * h * l * (1 - l); }, Ease.linear);
    kid.z = 0; kid.setPose({ tuck: 0, crouch: 0.4 }); Sound.land(kid.x, 0.5);
    yield* wait(0.08); kid.setPose({ crouch: 0 });
  },
  // vertical jump so that the raised hands reach world point tgt.y; onPeak() at top
  *jumpTo(kid, tgtY, onPeak, opts = {}) {
    kid.mode = 'script';
    kid.rate = 16;
    kid.setPose({ crouch: 1, hlx: -28, hly: -64, hrx: 28, hry: -64, stretch: 0, tiptoe: 0, lookY: -1 });
    yield* wait(0.16);
    const handUp = kid.y - 208 * kid.s;
    const h = Math.max(30, handUp - tgtY);
    let vz = Math.sqrt(2 * GRAV * h);
    kid.setPose({ crouch: 0, stretch: 1, hlx: opts.oneHand ? -30 : -14, hly: -212, hrx: 14, hry: -214, tuck: 0 });
    Sound.jump(kid.x, clamp(h / 320, 0.2, 1.2));
    kid.vz = vz;
    while (kid.vz > 0) { const dt = yield; kid.vz -= GRAV * dt; kid.z = Math.max(0, kid.z + kid.vz * dt); }
    if (onPeak) onPeak();
    yield* wait(0.04);
    kid.setPose({ stretch: 0, tuck: 0.55 });
    while (kid.z > 0) {
      const dt = yield; kid.vz -= GRAV * dt; kid.z += kid.vz * dt;
      if (opts.during) opts.during();
      if (kid.z < 30) kid.setPose({ tuck: 0 });
    }
    kid.z = 0; kid.vz = 0;
    Sound.land(kid.x, clamp(h / 300, 0.3, 1));
    kid.setPose({ crouch: 0.9, tuck: 0, stretch: 0 });
    yield* wait(0.13);
    kid.setPose({ crouch: 0 });
    kid.rate = 10;
  },
  hold(kid, toy, mode = 'overhead') {
    toy.state = 'held'; toy.holder = kid; kid.holding = toy; kid.holdMode = mode;
    if (toy.type === 'train') { toy.path = null; toy.dir = 1; }
  },
  holdPose(kid, mode) {
    if (mode === 'overhead') kid.setPose({ hlx: -22, hly: -196, hrx: 22, hry: -196 });
    else kid.setPose({ hlx: -24, hly: -104, hrx: 24, hry: -104 });
  },
  // put the held toy down on the rug at x,y (kid should be standing just behind)
  *place(kid, toy, x, y, after) {
    kid.setPose({ crouch: 0.6, hlx: -26, hly: -70, hrx: 26, hry: -70, lookY: 0.6 });
    const a0 = toy.anchor();
    kid.holding = null; toy.holder = null; toy.state = 'rug';
    const s0 = a0.y; toy.x = a0.x; toy.y = y; toy.z = y - a0.y;
    if (toy.type === 'train') { toy.dir = toy.dir || 1; }
    yield* tween(0.3, (e) => { toy.x = lerp(a0.x, x, e); toy.z = lerp(y - s0, 0, e); }, Ease.out);
    toy.x = x; toy.z = 0;
    if (toy.type === 'drum') Sound.drum(x, 0.2); else if (toy.type === 'ball') Sound.bounce(x, 0.4); else if (toy.type === 'bear') Sound.plush(x); else Sound.wood(x, 0.6);
    toy.poke();
    if (after) after();
    kid.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42, lookY: 0.3 });
    yield* wait(0.1);
  },
  *pickUp(kid, toy, mode = 'front') {
    kid.setPose({ crouch: 0.6, hlx: -24, hly: -74, hrx: 24, hry: -74, lookY: 0.6 });
    yield* wait(0.18);
    const a0 = toy.anchor();
    this.hold(kid, toy, mode); this.holdPose(kid, mode);
    kid.setPose({ crouch: 0 });
    Sound.grab(kid.x);
    yield* wait(0.15);
  },
  *clap(kid, n = 3) {
    kid.handsBusy = n * 0.2 + 0.1;
    for (let i = 0; i < n; i++) {
      kid.setPose({ hlx: -16, hly: -112, hrx: 16, hry: -112 }); yield* wait(0.12);
      kid.setPose({ hlx: -2, hly: -112, hrx: 2, hry: -112 }); yield* wait(0.08);
      Sound.clap(kid.x);
    }
    kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
  },
  *cheer(kid, dur = 0.8) {
    kid.expr = 'happy';
    kid.handsBusy = dur;
    kid.setPose({ hlx: -44, hly: -196, hrx: 44, hry: -196 });
    if (kid.mode === 'sit') { yield* wait(dur); kid.setPose({ hlx: -22, hly: -22, hrx: 22, hry: -22 }); return; }
    const prev = kid.mode; kid.mode = 'script'; kid.vz = 0;
    yield* tween(0.36, (e, l) => { kid.z = 4 * 40 * l * (1 - l); }, Ease.linear);
    kid.z = 0; Sound.land(kid.x, 0.3);
    yield* wait(Math.max(0, dur - 0.36));
    kid.mode = prev;
    kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
  },
  sparkle(x, y, n = 8, spread = 40) {
    for (let i = 0; i < n; i++) Particles.add({ x: x + rand(-spread, spread), y: y + rand(-spread, spread) * 0.6, vx: rand(-20, 20), vy: rand(-40, -10), life: rand(0.6, 1.1), size: rand(6, 12), kind: 'spark' });
  },
  // kid faces & reaches toward a world point with both hands (local conversion)
  reach(kid, wx, wy, spread = 10) {
    const l = kid.toLocal(wx, wy);
    kid.setPose({ hlx: l.x - spread, hly: l.y, hrx: l.x + spread, hry: l.y });
  },
};
