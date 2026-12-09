'use strict';
// ---------- the ten little stories: every pair of toys makes something neither does alone ----------
const LOOP = makeLoop(380, 70, 800, 774);

// --- helpers ---
function* flyPiece(p, x, y, hc, rot, dur = 0.5, arc = 70, v = 0.7) {
  p.phys = false; p.visible = true;
  const x0 = p.x, y0 = p.y, h0 = p.hc, r0 = p.rot;
  yield* tween(dur, (e, l) => { p.x = lerp(x0, x, e); p.y = lerp(y0, y, e); p.hc = lerp(h0, hc, e) + Math.sin(l * Math.PI) * arc; p.rot = lerp(r0, rot, e); }, Ease.inOut);
  p.x = x; p.y = y; p.hc = hc; p.rot = rot;
  if (v > 0) Sound.wood(x, v, p.kind === 'cube' ? 1.2 : 1);
}
// a performer fetches a piece: walks near, crouches, the piece goes where it's put
function* buildPiece(kid, p, x, y, hc, rot, standX, standY) {
  yield* Act.walk(kid, standX ?? x + (kid.x < x ? -70 : 70), standY ?? Math.max(690, y - 60), 360);
  Act.reach(kid, p.x, p.y - p.hc * p.s, 14);
  kid.setPose({ crouch: 0.5 });
  yield* wait(0.12);
  Act.reach(kid, x, y - hc * depthScale(y) * 0.9, 12);
  yield* flyPiece(p, x, y, hc, rot, 0.45, 60);
  kid.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
}
function nearestLoopD(x, y) {
  const th = Math.atan2((y - LOOP.cy) / LOOP.b, (x - LOOP.cx) / LOOP.a);
  return LOOP.distAtAngle(th);
}
// put the parked train on the loop at angle th (kid pushes it there)
function* trainOnLoop(kid, train, th, standY) {
  const p = LOOP.at(LOOP.distAtAngle(th));
  yield* Act.walk(kid, p.x + 70, standY ?? Math.max(690, p.y - 62), 360);
  Act.reach(kid, train.x, train.y - 30, 14);
  kid.setPose({ crouch: 0.5 });
  const x0 = train.x, y0 = train.y;
  Sound.chug(x0, 0.5);
  yield* tween(0.5, (e) => { train.x = lerp(x0, p.x, e); train.y = lerp(y0, p.y, e); train.wheel -= 0.15; });
  train.path = LOOP; train.d = LOOP.distAtAngle(th); train.speed = 0;
  kid.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
}
function* runTrain(train, dist, speed, ease = Ease.inOut) {
  const d0 = train.d;
  const dur = Math.abs(dist) / speed;
  let prev = d0;
  yield* tween(dur, (e) => { train.d = d0 + dist * e; train.speed = 0; train.wheel += (train.d - prev) / 11; train.manualMove(train.d - prev); prev = train.d; }, ease);
}
Train.prototype.manualMove = function (dd) {
  const sp = Math.abs(dd) * 60;
  this.acc = (this.acc || 0) + Math.abs(dd); this.pacc = (this.pacc || 0) + Math.abs(dd);
  if (this.acc > 64) { this.acc = 0; Sound.chug(this.x, clamp(sp / 300, 0.25, 1)); }
  if (this.pacc > 150 && this.hidden < 0.5) { this.pacc = 0; this.puff(); }
};
function* kidsWatch(cast, target) {
  for (const p of [cast.first, cast.second]) { p.kid.mode = 'idle'; p.kid.watch = target; }
}
function both(cast) { return [cast.first.kid, cast.second.kid]; }
function spotOn(x, y, rx = 340, ry = 95) { G.spotFollow = () => ({ x, y }); G.spot.rx = rx; G.spot.ry = ry; }
function spotFollowObj(fn, rx = 300, ry = 90) { G.spotFollow = fn; G.spot.rx = rx; G.spot.ry = ry; }
function* stepAside(kid, x, y) { yield* Act.walk(kid, x, y, 330); kid.mode = 'idle'; }
// drum striking with sticks held by a kid standing behind the drum
function* strike(kid, drum, side, v = 1, upT = 0.1, downT = 0.07) {
  const s = drum.s, top = drum.topY();
  const tip = { x: drum.x + side * 24 * s, y: top + 2 };
  const a = Math.PI / 2 + side * (kid.stickTilt ?? 0.45);
  const hand = { x: tip.x - Math.cos(a) * 40 * kid.s, y: tip.y - Math.sin(a) * 40 * kid.s };
  const lHand = kid.toLocal(hand.x, hand.y);
  const key = side < 0 ? ['hlx', 'hly'] : ['hrx', 'hry'];
  kid.setPose({ [key[0]]: lHand.x, [key[1]]: lHand.y - 46 * v });
  yield* wait(upT);
  kid.rate = 30;
  kid.setPose({ [key[0]]: lHand.x, [key[1]]: lHand.y });
  yield* wait(downT);
  drum.strike(v);
  for (const b of Garland.balloons) b.om += 0.12 * v * (Math.random() - 0.5);
  kid.rate = 14;
}
function* takeSticks(kid, drum) {
  Act.reach(kid, drum.x, drum.topY(), 20);
  yield* wait(0.2);
  drum.sticksOn = false; kid.sticks = true; kid.stickTilt = 0.45;
  Sound.wood(drum.x, 0.3, 1.4);
  kid.setPose({ hlx: -26, hly: -100, hrx: 26, hry: -100 });
}
function* moveToy(toy, x, y, dur = 0.5, arc = 30) {
  const x0 = toy.x, y0 = toy.y, z0 = toy.z;
  yield* tween(dur, (e, l) => { toy.x = lerp(x0, x, e); toy.y = lerp(y0, y, e); toy.z = lerp(z0, 0, e) + Math.sin(l * Math.PI) * arc; });
  toy.x = x; toy.y = y; toy.z = 0;
}
// kid carries a toy (already on rug) to a new spot
function* carryToy(kid, toy, x, y, standDy = -58) {
  yield* Act.walk(kid, toy.x + (kid.x < toy.x ? -40 : 40), Math.max(680, toy.y + standDy), 360);
  yield* Act.pickUp(kid, toy, 'front');
  yield* Act.walk(kid, x + (kid.x < x ? -36 : 36), Math.max(680, y + standDy), 300);
  yield* Act.place(kid, toy, x, y);
}

// unused blocks are tidied into a neat little pile beside their crate
function* tidyLeftovers(set, used) {
  const left = set.x < 800;
  const rest = set.pieces.filter((p) => p.visible && !used.includes(p));
  const baseX = left ? 300 : 1300, dir = left ? 1 : -1;
  let i = 0;
  for (const p of rest) {
    const lying = p.kind === 'bar';
    const x = baseX + dir * (i % 4) * 46 + (i >= 4 ? dir * 20 : 0), y = 792 + Math.floor(i / 4) * 34 + (i % 2) * 6;
    Tasks.spawn(flyPiece(p, x, y, lying ? p.w / 2 : p.h / 2, lying ? Math.PI / 2 : 0, 0.5, 60, 0.35));
    p._bias = 0;
    i++;
    yield* wait(0.08);
  }
}

const COMBOS = {};

// 1) train + bear : the bear rides in the wagon
COMBOS['bear+train'] = {
  *setup(c) {
    const T = c.by.train, B = c.by.bear;
    yield* all(
      trainOnLoop(T.kid, T.toy, Math.PI * 0.42),
      seq(wait(0.3), Act.walk(B.kid, B.toy.x + (B.toy.x < 800 ? -40 : 40), 722, 340)),
    );
    // the bear climbs aboard (carried in by its friend)
    yield* Act.pickUp(B.kid, B.toy, 'front');
    const car = T.toy.segs[1];
    yield* Act.walk(B.kid, car.x + 10, car.y - 60, 320);
    B.kid.setPose({ crouch: 0.5, hlx: -20, hly: -80, hrx: 20, hry: -80 });
    yield* wait(0.15);
    B.kid.holding = null; B.toy.holder = null;
    B.toy.state = 'cargo'; B.toy.inCar = T.toy; T.toy.cargo.push(B.toy);
    Sound.plush(car.x); B.toy.poke();
    B.kid.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
    Sound.whistle(T.toy.x, 1); T.toy.puff();
    yield* all(stepAside(T.kid, 520, 690), stepAside(B.kid, 1080, 690));
    yield* kidsWatch(c, T.toy);
  },
  *show(c) {
    const T = c.by.train, B = c.by.bear, tr = T.toy;
    spotFollowObj(() => ({ x: tr.segs[0].x, y: tr.segs[0].y + 4 }), 300, 92);
    Sound.whistle(tr.x, 2);
    yield* wait(0.5);
    // round and round: the bear sways on the bends
    const sway = Tasks.spawn((function* () { while (true) { const dt = yield; const p = LOOP.at(tr.d - tr.gap); B.toy.tilt = approach(B.toy.tilt, -clamp(Math.cos(p.th) * 0.25, -0.25, 0.25), 4, dt); } })());
    yield* runTrain(tr, LOOP.L * 1.0, 300, Ease.sine);
    Sound.whistle(tr.x, 1);
    for (const k of both(c)) Tasks.spawn(Act.cheer(k, 0.7));
    yield* runTrain(tr, LOOP.L * 0.55, 260, Ease.inOut);
    Tasks.cancel(sway);
    // stops; the bear's paw flops in a little wave
    B.toy.tilt = 0;
    Sound.whistle(tr.x, 2); tr.puff();
    for (let i = 0; i < 2; i++) {
      yield* tween(0.3, (e) => { B.toy.armR = lerp(0.25, -2.4, e); });
      yield* tween(0.3, (e) => { B.toy.armR = lerp(-2.4, -1.6, e); });
      yield* tween(0.25, (e) => { B.toy.armR = lerp(-1.6, -2.4, e); });
    }
    yield* tween(0.4, (e) => { B.toy.armR = lerp(-2.4, 0.25, e); });
  },
  *cleanup(c) {},
};

// 2) train + blocks : the children build a tunnel and the train goes through
COMBOS['blocks+train'] = {
  *setup(c) {
    const T = c.by.train, K = c.by.blocks, set = K.toy;
    const P = set.pieces, arch1 = P[0], arch2 = P[1], tri = P[2];
    yield* all(
      trainOnLoop(T.kid, T.toy, Math.PI * 0.12, 700),
      seq(
        buildPiece(K.kid, arch1, 740, 850, 33, 0, 690, 760),
      ),
    );
    yield* all(
      buildPiece(T.kid, arch2, 860, 850, 33, 0, 960, 760),
      seq(wait(0.35), (function* () {
        // the leftover blocks become a little town inside the loop
        const rest = P.slice(3);
        const spots = [[700, 760, 20, 0], [740, 752, 20, 0], [860, 752, 40, 0], [890, 760, 40, 0], [800, 746, 40, 0], [660, 770, 40, 0], [940, 772, 40, 0]];
        for (let i = 0; i < rest.length; i++) {
          const [x, y, hc] = spots[i];
          Tasks.spawn(flyPiece(rest[i], x, y, rest[i].h / 2, 0, 0.5, 70, 0.4));
          yield* wait(0.12);
        }
      })()),
    );
    // the roof goes on top
    K.kid.setPose({ crouch: 0 });
    yield* Act.walk(K.kid, 800, 762, 300);
    Act.reach(K.kid, tri.x, tri.y - 40, 14);
    yield* wait(0.15);
    Act.reach(K.kid, 800, 850 - 120, 10);
    tri._bias = 2;
    yield* flyPiece(tri, 800, 850, 66 + 22, 0, 0.55, 90, 0.9);
    arch1._bias = 1; arch2._bias = 1;
    Act.sparkle(800, 720, 8, 60);
    yield* Act.cheer(K.kid, 0.6);
    yield* all(stepAside(T.kid, 1240, 724), stepAside(K.kid, 360, 724));
    yield* kidsWatch(c, T.toy);
  },
  *show(c) {
    const T = c.by.train, tr = T.toy;
    spotFollowObj(() => ({ x: tr.segs[0].x * 0.5 + 400, y: tr.segs[0].y * 0.5 + 400 }), 420, 105);
    Sound.whistle(tr.x, 2);
    yield* wait(0.4);
    // through the tunnel ... and out again! (peek-a-boo, twice)
    const peek = Tasks.spawn((function* () {
      let inside = false;
      while (true) {
        yield;
        const l = tr.segs[0], k = tr.segs[1];
        const inL = l.y > 820 && Math.abs(l.x - 800) < 130, inK = k.y > 820 && Math.abs(k.x - 800) < 130;
        tr.hidden = inL || inK ? 0.6 : 0;
        if (inL && !inside) { inside = true; }
        if (!inL && inside && l.x < 800) { inside = false; Sound.whistle(l.x, 1); Sound.ooh(); for (const kk of both(c)) kk.giggle(0.4, 0.5); }
      }
    })());
    yield* runTrain(tr, LOOP.L * 1.0, 280, Ease.sine);
    yield* runTrain(tr, LOOP.L * 0.94, 240, Ease.out);
    Tasks.cancel(peek); tr.hidden = 0;
    Sound.whistle(tr.x, 2); tr.puff();
    yield* wait(0.6);
  },
};

// 3) train + drum : every drum beat pushes the train on, faster and faster
COMBOS['drum+train'] = {
  *setup(c) {
    const T = c.by.train, D = c.by.drum;
    yield* all(
      trainOnLoop(T.kid, T.toy, Math.PI * 0.35),
      carryToy(D.kid, D.toy, 800, 792, -52),
    );
    yield* Act.walk(D.kid, 800, 742, 260);
    yield* takeSticks(D.kid, D.toy);
    yield* stepAside(T.kid, 1250, 730);
    T.kid.watch = T.toy;
    D.kid.mode = 'script';
    yield* strike(D.kid, D.toy, -1, 0.5);
    yield* strike(D.kid, D.toy, 1, 0.5);
  },
  *show(c) {
    const T = c.by.train, D = c.by.drum, tr = T.toy, k = D.kid;
    spotOn(800, 780, 470, 115);
    const gaps = [0.62, 0.6, 0.55, 0.5, 0.46, 0.42, 0.38, 0.34, 0.3, 0.3, 0.28, 0.26, 0.26, 0.24, 0.24, 0.22];
    let side = -1;
    for (let i = 0; i < gaps.length; i++) {
      yield* strike(k, D.toy, side, 0.6 + i * 0.03);
      side = -side;
      const step = 70 + i * 14;
      Tasks.spawn(runTrain(tr, step, step / (gaps[i] * 0.9), Ease.out));
      yield* wait(Math.max(0, gaps[i] - 0.17));
    }
    // drum roll ... BOOM!
    for (let i = 0; i < 14; i++) { yield* strike(k, D.toy, side, 0.4, 0.03, 0.03); side = -side; Tasks.spawn(runTrain(tr, 34, 520, Ease.linear)); }
    yield* wait(0.1);
    k.setPose({ hlx: -40, hly: -180, hrx: 40, hry: -180 });
    yield* wait(0.18);
    k.setPose({ hlx: -24, hly: -62, hrx: 24, hry: -62 }); k.rate = 30;
    yield* wait(0.07);
    D.toy.strike(1.3); Sound.drum(800, 1, 0.8);
    Garland.swayAll(0.4);
    Sound.whistle(tr.x, 2); tr.puff();
    k.rate = 12;
    yield* wait(0.8);
  },
  *cleanup(c) { c.by.drum.kid.sticks = false; },
};

// 4) train + ball : the train pushes the ball, the ball gets a ride
COMBOS['ball+train'] = {
  *setup(c) {
    const T = c.by.train, Bl = c.by.ball, tr = T.toy, ball = Bl.toy;
    ball.phys = false;
    yield* all(
      trainOnLoop(T.kid, tr, Math.PI * 0.2),
      Act.walk(Bl.kid, 1010, 772, 320),
    );
    const ahead = LOOP.at(tr.d + 86);
    Act.reach(Bl.kid, ball.x, ball.y - 30, 14);
    yield* moveToy(ball, ahead.x, ahead.y + 2, 0.7, 40);
    ball.sortBias = 1;
    Sound.bounce(ball.x, 0.4);
    yield* stepAside(Bl.kid, 1240, 738);
    yield* stepAside(T.kid, 380, 724);
    yield* kidsWatch(c, tr);
  },
  *show(c) {
    const T = c.by.train, Bl = c.by.ball, tr = T.toy, ball = Bl.toy;
    spotFollowObj(() => ({ x: tr.segs[0].x, y: tr.segs[0].y }), 320, 95);
    Sound.whistle(tr.x, 1);
    yield* wait(0.3);
    // pushing the ball along
    const push = Tasks.spawn((function* () {
      let prev = tr.d;
      while (true) { yield; const p = LOOP.at(tr.d + 86 * (1 + 0.05)); ball.x = p.x; ball.y = p.y + 2; ball.rot -= (tr.d - prev) / 34; prev = tr.d; }
    })());
    yield* runTrain(tr, LOOP.L * 0.75, 230, Ease.sine);
    // train brakes on the back side, the ball keeps rolling ... to its friend
    Tasks.cancel(push);
    const k = Bl.kid;
    ball.phys = true; ball.vx = 260; ball.vy = 20; ball.vz = 120;
    Sound.whistle(tr.x, 1);
    k.mode = 'script';
    yield* Act.walk(k, 1180, 760, 300);
    yield* waitUntil(() => ball.x > 1100 || ball.vx < 30);
    ball.phys = false;
    yield* moveToy(ball, 1180, 800, 0.25, 20);
    yield* Act.pickUp(k, ball, 'front');
    Sound.ooh();
    // and tosses it into the wagon!
    const car = tr.segs[1];
    k.setPose({ hlx: -30, hly: -190, hrx: 30, hry: -190 });
    yield* wait(0.2);
    const a0 = ball.anchor();
    k.holding = null; ball.holder = null; ball.state = 'rug';
    ball.x = a0.x; ball.y = car.y; ball.z = car.y - a0.y;
    const x0 = ball.x, z0 = ball.z;
    yield* tween(0.7, (e, l) => { ball.x = lerp(x0, car.x, l); ball.z = lerp(z0, 40 * ball.s, l) + Math.sin(l * Math.PI) * 170; ball.rot += 0.2; }, Ease.linear);
    ball.state = 'cargo'; ball.inCar = tr; tr.cargo.push(ball);
    Sound.bounce(car.x, 0.8); Sound.wood(car.x, 0.4);
    k.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
    Tasks.spawn(Act.cheer(k, 0.8));
    Sound.whistle(tr.x, 2);
    yield* runTrain(tr, LOOP.L * 0.62, 260, Ease.inOut);
    tr.puff();
  },
};

// 5) bear + blocks : a tall tower with the bear on top ... wobble ... caught!
COMBOS['bear+blocks'] = {
  *setup(c) {
    const B = c.by.bear, K = c.by.blocks, P = K.toy.pieces, bear = B.toy;
    const X = 800, Y = 796;
    Tasks.spawn(tidyLeftovers(K.toy, [P[0], P[1], P[3], P[4], P[5]]));
    yield* buildPiece(K.kid, P[0], X, Y, 33, 0, X - 120, 750);
    P[1]._bias = 1;
    yield* all(
      buildPiece(K.kid, P[1], X, Y, 66 + 33, 0, X - 120, 750),
      seq(wait(0.2), Act.walk(B.kid, bear.x + (bear.x < 800 ? -40 : 40), 730, 330), Act.pickUp(B.kid, bear, 'overhead')),
    );
    yield* Act.walk(B.kid, X + 110, 752, 300);
    // up you go
    B.kid.setPose({ hlx: -50, hly: -200, hrx: -20, hry: -200 });
    yield* wait(0.25);
    B.kid.holding = null; bear.holder = null; bear.state = 'rug';
    bear.x = X; bear.y = Y; bear.sortBias = 5;
    const topZ = (66 + 66) * bear.s;
    bear.z = topZ + 20;
    yield* tween(0.3, (e) => { bear.z = lerp(topZ + 20, topZ, e); });
    Sound.plush(X); bear.poke();
    B.kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
    yield* stepAside(B.kid, X + 150, 760);
    yield* stepAside(K.kid, X - 150, 760);
    yield* kidsWatch(c, bear);
  },
  *show(c) {
    const B = c.by.bear, K = c.by.blocks, P = K.toy.pieces, bear = B.toy;
    const X = 800, Y = 796;
    spotFollowObj(() => ({ x: X, y: Y }), 300, 100);
    const stack = [P[0], P[1]];
    let height = 132;
    const add = [P[3], P[4], P[5]];
    // higher ... and higher
    for (let i = 0; i < add.length; i++) {
      const p = add[i];
      const kid = i % 2 ? B.kid : K.kid;
      kid.mode = 'script';
      Act.reach(kid, X, Y - (height + 40) * bear.s, 18);
      kid.setPose({ tiptoe: 1 });
      // lift the bear, slip a block under it
      yield* tween(0.35, (e) => { bear.z = (height + 30 * e + (p.h) * e) * bear.s; });
      p._bias = 2 + i;
      yield* flyPiece(p, X, Y, height + p.h / 2, 0, 0.45, 50, 0.8);
      height += p.h;
      stack.push(p);
      yield* tween(0.2, (e) => { bear.z = lerp(height + 30, height, e) * bear.s; });
      Sound.plush(X); bear.poke();
      Sound.ooh();
      kid.setPose({ tiptoe: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
      yield* wait(0.35);
    }
    // wobble...
    const sway = (ang) => {
      let h = 0;
      for (const p of stack) {
        const hcLocal = h + p.h / 2;
        p.rot = ang; p.x = X + Math.sin(ang) * hcLocal * p.s; p.hc = Math.cos(ang) * hcLocal + Math.abs(Math.sin(ang)) * p.w / 2;
        h += p.h;
      }
      bear.x = X + Math.sin(ang) * h * bear.s; bear.z = Math.cos(ang) * h * bear.s; bear.tilt = ang;
    };
    for (const k of both(c)) k.expr = 'oh';
    yield* tween(2.2, (e, l) => { sway(Math.sin(l * Math.PI * 5) * 0.09 * l); }, Ease.linear);
    // ... and over it goes. The bear lands safe in a friend's arms.
    yield* tween(0.35, (e) => sway(e * 0.3), Ease.in);
    const catcher = B.kid;
    catcher.mode = 'script';
    stack.forEach((p, i) => { p.phys = true; p.vx = 120 + i * 40 + rand(-30, 30); p.vy = rand(-10, 30); p.vz = rand(60, 200); p.vr = rand(2, 5); });
    const bx0 = bear.x, bz0 = bear.z;
    const cx = catcher.x;
    Act.reach(catcher, cx, catcher.y - 150 * catcher.s, 20);
    catcher.expr = 'oh';
    yield* tween(0.55, (e, l) => {
      const tgt = catcher.handsMid();
      bear.x = lerp(bx0, tgt.x, l); bear.y = lerp(Y, catcher.y + 1, l);
      bear.z = lerp(bz0, catcher.y + 1 - tgt.y - 30, l) + Math.sin(l * Math.PI) * 60; bear.tilt = lerp(0.3, TAU * 0.5 + 0.3, l);
    }, Ease.linear);
    bear.tilt = 0;
    Act.hold(catcher, bear, 'front'); Act.holdPose(catcher, 'front');
    Sound.plush(catcher.x); catcher.expr = 'laugh'; catcher.giggle(0.8, 1); Sound.giggle(catcher.look.voice, catcher.x, 1);
    yield* wait(0.9);
    K.kid.giggle(0.6, 1);
    yield* wait(0.4);
  },
};

// 6) bear + drum : the bear plays the drum (a friend helps with its paws)
COMBOS['bear+drum'] = {
  *setup(c) {
    const B = c.by.bear, D = c.by.drum, bear = B.toy, drum = D.toy;
    yield* all(
      carryToy(D.kid, drum, 800, 812, -56),
      seq(wait(0.2), Act.walk(B.kid, bear.x + (bear.x < 800 ? -40 : 40), 730, 330), Act.pickUp(B.kid, bear, 'front')),
    );
    yield* Act.walk(B.kid, 800, 734, 280);
    B.kid.setPose({ crouch: 0.4 });
    yield* wait(0.2);
    B.kid.holding = null; bear.holder = null; bear.state = 'rug';
    bear.x = 800; bear.y = 776; bear.z = 0; bear.sortBias = 0;
    Sound.plush(800);
    drum.sticksOn = false; bear.sticks = true; Sound.wood(800, 0.3, 1.4);
    bear.armL = bear.armR = -0.2;
    yield* stepAside(D.kid, 1040, 740);
    // the helper kneels behind the bear
    B.kid.mode = 'script';
    B.kid.setPose({ crouch: 0.55, hlx: -40, hly: -86, hrx: 40, hry: -86, lookY: 0.6 });
    D.kid.watch = bear;
  },
  *show(c) {
    const B = c.by.bear, D = c.by.drum, bear = B.toy, drum = D.toy, k = B.kid;
    spotOn(800, 800, 300, 100);
    const beat = 0.36;
    const hit = function* (side, v) {
      const key = side < 0 ? 'armL' : 'armR';
      yield* tween(beat * 0.45, (e) => { bear[key] = lerp(-0.2, -1.3, e); }, Ease.out);
      yield* tween(beat * 0.15, (e) => { bear[key] = lerp(-1.3, -0.15, e); }, Ease.in);
      drum.strike(v); bear.poke();
      for (const b of Garland.balloons) b.om += 0.06 * (Math.random() - 0.5);
      yield* tween(beat * 0.2, (e) => { bear[key] = lerp(-0.15, -0.3, e); });
    };
    const handsFollow = Tasks.spawn((function* () { while (true) { yield; const s = bear.s; const lw = bear.x - 26 * s, rw = bear.x + 26 * s, y = bear.y - (64 - 20) * s; const L = k.toLocal(lw, y), R = k.toLocal(rw, y); k.setPose({ hlx: L.x, hly: L.y - (bear.armL + 0.2) * 22, hrx: R.x, hry: R.y - (bear.armR + 0.2) * 22 }); } })());
    // don - don - do-do-don  (x3)
    for (let r = 0; r < 3; r++) {
      yield* hit(-1, 0.7); yield* hit(1, 0.7);
      yield* hit(-1, 0.6); yield* hit(1, 0.6); yield* hit(-1, 1);
      yield* wait(beat * 0.6);
      if (r === 1) Sound.ooh();
    }
    // big finish: hurray!
    yield* all(hit(-1, 1.2), hit(1, 1.2));
    Garland.swayAll(0.4);
    Tasks.cancel(handsFollow);
    yield* tween(0.35, (e) => { bear.armL = bear.armR = lerp(-0.3, -2.6, e); });
    k.setPose({ crouch: 0, hlx: -44, hly: -190, hrx: 44, hry: -190 }); k.expr = 'happy';
    yield* wait(0.8);
    yield* tween(0.3, (e) => { bear.armL = bear.armR = lerp(-2.6, 0.25, e); });
  },
  *cleanup(c) { c.by.bear.toy.sticks = false; },
};

// 7) ball + bear : rolling the ball to the bear ... bonk ... and finally it hugs the ball
COMBOS['ball+bear'] = {
  *setup(c) {
    const Bl = c.by.ball, B = c.by.bear, ball = Bl.toy, bear = B.toy;
    ball.phys = false;
    yield* all(
      carryToy(B.kid, bear, 1040, 800, -60),
      carryToy(Bl.kid, ball, 560, 806, -60),
    );
    yield* stepAside(B.kid, 1120, 736);
    Bl.kid.mode = 'script';
    yield* Act.walk(Bl.kid, 500, 770, 260);
    Bl.kid.watch = bear; B.kid.watch = bear;
  },
  *show(c) {
    const Bl = c.by.ball, B = c.by.bear, ball = Bl.toy, bear = B.toy, k = Bl.kid;
    spotOn(800, 800, 420, 105);
    const roll = function* (speed, strength) {
      k.mode = 'script';
      Act.reach(k, ball.x, ball.y - 24, 14); k.setPose({ crouch: 0.6 });
      yield* wait(0.3);
      k.setPose({ crouch: 0.3, hlx: 10, hly: -96, hrx: 50, hry: -96 });
      ball.state = 'rug'; ball.phys = false;
      Sound.step(ball.x);
      // roll along the floor
      yield* during((dt) => { ball.x += speed * dt; ball.rot += (speed * dt) / (ball.R * ball.s); return ball.x > bear.x - 64 * bear.s; });
    };
    const back = function* (speed) {
      const target = k.x + 70;
      yield* during((dt) => { ball.x -= speed * dt; ball.rot -= (speed * dt) / (ball.R * ball.s); speed *= Math.exp(-0.5 * dt); return ball.x < target || speed < 40; });
      k.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
    };
    // 1st: a little bonk, the bear rocks and comes back up
    yield* roll(420, 1);
    Sound.bounce(ball.x, 0.7); Sound.plush(bear.x);
    Tasks.spawn(tween(0.9, (e, l) => { bear.tilt = -Math.sin(l * Math.PI) * 0.45 * (1 - l * 0.3); }, Ease.linear));
    yield* back(300);
    yield* wait(0.3);
    // 2nd: harder -- the bear tips right over!
    yield* roll(620, 1.4);
    Sound.bounce(ball.x, 1); Sound.plush(bear.x); Sound.ooh();
    yield* all(
      tween(0.5, (e) => { bear.tilt = -1.45 * e; bear.armL = bear.armR = lerp(0.25, -0.9, e); }, Ease.outBack),
      back(380),
    );
    // its friend sits it back up
    B.kid.mode = 'script';
    yield* Act.walk(B.kid, bear.x + 50, 742, 320);
    Act.reach(B.kid, bear.x, bear.y - 60, 16); B.kid.setPose({ crouch: 0.5 });
    yield* tween(0.45, (e) => { bear.tilt = lerp(-1.45, 0, e); bear.armL = bear.armR = lerp(-0.9, 0.25, e); }, Ease.outBack);
    Sound.plush(bear.x);
    B.kid.setPose({ crouch: 0, hlx: -30, hly: -42, hrx: 30, hry: -42 });
    yield* wait(0.4);
    // 3rd: gently ... the bear catches it in a hug
    yield* roll(300, 0.6);
    Sound.bounce(ball.x, 0.3);
    yield* tween(0.5, (e) => { bear.armL = bear.armR = lerp(0.25, 0.9, e); ball.x = lerp(ball.x, bear.x - 30 * bear.s, 0.1); }, Ease.out);
    ball.sortBias = 2; bear.sortBias = 0;
    yield* tween(0.4, (e) => { ball.x = lerp(ball.x, bear.x, e); ball.y = lerp(ball.y, bear.y + 3, e); ball.z = lerp(0, 10, e); });
    Sound.plush(bear.x);
    bear.poke();
    Act.sparkle(bear.x, bear.y - 70, 8, 40);
    yield* wait(0.8);
  },
  *cleanup(c) { c.by.ball.toy.sortBias = 0; },
};

// 8) blocks + drum : the beat makes the blocks dance on the drumhead ... then jump off
COMBOS['blocks+drum'] = {
  *setup(c) {
    const K = c.by.blocks, D = c.by.drum, P = K.toy.pieces, drum = D.toy;
    yield* carryToy(D.kid, drum, 800, 808, -54);
    yield* Act.walk(D.kid, 800, 754, 260);
    const Y = 808, base = 54; // drumhead height (local)
    const dancers = [[P[3], 772, base + 20, 0], [P[4], 828, base + 20, 0], [P[5], 772, base + 40 + 40, 0], [P[6], 828, base + 40 + 40, 0]];
    Tasks.spawn(tidyLeftovers(K.toy, dancers.map((d) => d[0])));
    let i = 0;
    for (const [p, x, hc, rot] of dancers) {
      p._bias = 2 + i; p.onTopOf = drum;
      if (i % 2 === 0) yield* buildPiece(K.kid, p, x, Y, hc, rot, 660, 770);
      else yield* flyPiece(p, x, Y, hc, rot, 0.45, 60);
      i++;
    }
    K.kid.mode = 'idle'; K.kid.watch = drum;
    yield* takeSticks(D.kid, drum);
    D.kid.stickTilt = 0.75;
  },
  *show(c) {
    const K = c.by.blocks, D = c.by.drum, P = K.toy.pieces, drum = D.toy, k = D.kid;
    spotOn(800, 800, 300, 100);
    const dancers = [P[3], P[4], P[5], P[6]];
    const rest = dancers.map((p) => ({ hc: p.hc, x: p.x }));
    const hop = dancers.map(() => ({ z: 0, v: 0, r: 0, vr: 0 }));
    const dance = Tasks.spawn((function* () {
      while (true) {
        const dt = yield;
        dancers.forEach((p, i) => {
          const h = hop[i];
          h.v -= 1400 * dt; h.z += h.v * dt; if (h.z < 0) { if (h.v < -120) Sound.wood(p.x, 0.25, 1.3); h.z = 0; h.v = 0; }
          h.vr += (-h.r * 80 - h.vr * 6) * dt; h.r += h.vr * dt;
          const below = i >= 2 ? hop[i - 2].z : 0;
          p.hc = rest[i].hc + (h.z + below) / p.s; p.rot = h.r;
        });
      }
    })());
    let side = -1;
    for (let i = 0; i < 12; i++) {
      const v = 0.6 + i * 0.05;
      yield* strike(k, drum, side, v);
      side = -side;
      hop.forEach((h, j) => { h.v = (90 + i * 16) * rand(0.8, 1.2) * (j < 2 ? 1 : 0.7); h.vr += rand(-3, 3); });
      yield* wait(0.18);
      if (i === 6) Sound.ooh();
    }
    // the big one
    k.setPose({ hlx: -40, hly: -180, hrx: 40, hry: -180 });
    yield* wait(0.25);
    Tasks.cancel(dance);
    k.rate = 30; k.setPose({ hlx: -24, hly: -66, hrx: 24, hry: -66 });
    yield* wait(0.07);
    drum.strike(1.4); Sound.drum(800, 1, 0.8);
    Garland.swayAll(0.3);
    dancers.forEach((p, i) => { p.onTopOf = null; p.phys = true; p.vx = (i % 2 ? 1 : -1) * rand(160, 280); p.vy = rand(-20, 40); p.vz = rand(500, 700); p.vr = rand(-9, 9); p._bias = 0; });
    k.rate = 12;
    for (const kk of both(c)) { kk.giggle(1.2, 1); }
    Sound.giggle(K.kid.look.voice, K.kid.x, 1);
    yield* wait(1.6);
  },
  *cleanup(c) { c.by.drum.kid.sticks = false; },
};

// 9) ball + blocks : the ball knocks over a whole row of standing blocks
COMBOS['ball+blocks'] = {
  *setup(c) {
    const Bl = c.by.ball, K = c.by.blocks, P = K.toy.pieces, ball = Bl.toy;
    ball.phys = false;
    const Y = 812, xs = [690, 762, 834, 906, 978];
    const bars = [P[5], P[6], P[7], P[8], P[9]];
    Tasks.spawn(tidyLeftovers(K.toy, [...bars, P[3]]));
    yield* all(
      (function* () { for (let i = 0; i < 3; i++) yield* buildPiece(K.kid, bars[i], xs[i], Y, 40, 0, xs[i] - 20, 752); })(),
      seq(carryToy(Bl.kid, ball, 470, 812, -60), (function* () { for (let i = 3; i < 5; i++) yield* buildPiece(Bl.kid, bars[i], xs[i], Y, 40, 0, xs[i] + 30, 752); })()),
    );
    // a cube at the end of the line
    yield* flyPiece(P[3], 1060, Y, 20, 0, 0.5, 60);
    yield* stepAside(K.kid, 1150, 744);
    Bl.kid.mode = 'script';
    yield* Act.walk(Bl.kid, 410, 764, 300);
    K.kid.watch = bars[2];
  },
  *show(c) {
    const Bl = c.by.ball, K = c.by.blocks, P = K.toy.pieces, ball = Bl.toy, k = Bl.kid;
    const bars = [P[5], P[6], P[7], P[8], P[9]];
    spotOn(780, 806, 420, 100);
    Act.reach(k, ball.x, ball.y - 24, 14); k.setPose({ crouch: 0.6 });
    yield* wait(0.4);
    k.setPose({ crouch: 0.2, hlx: 10, hly: -96, hrx: 50, hry: -96 });
    const speed = 380;
    yield* during((dt) => { ball.x += speed * dt; ball.rot += (speed * dt) / (ball.R * ball.s); return ball.x > bars[0].x - 40 * bars[0].s; });
    Sound.bounce(ball.x, 0.6);
    // the ball bumps back a little while the row goes down
    Tasks.spawn(tween(1.4, (e, l) => { const v = 70 * (1 - l); ball.x -= v / 60; ball.rot -= v / 60 / (ball.R * ball.s); }, Ease.linear));
    // domino cascade
    const fall = (p, to, dur) => {
      const s = p.s, piv = { x: p.x + (p.w / 2) * s };
      return tween(dur, (e) => {
        const th = to * e;
        p.rot = th;
        p.x = piv.x + s * (-(p.w / 2) * Math.cos(th) + (p.h / 2) * Math.sin(th));
        p.hc = (p.w / 2) * Math.sin(th) + (p.h / 2) * Math.cos(th);
      }, Ease.in);
    };
    const tasks = [];
    for (let i = 0; i < bars.length; i++) {
      const last = i === bars.length - 1;
      tasks.push(Tasks.spawn(seq(fall(bars[i], last ? Math.PI / 2 : 1.05, 0.38 - i * 0.02), call(() => Sound.wood(bars[i].x, 0.7, 1 + i * 0.12)))));
      yield* wait(0.26 - i * 0.015);
    }
    yield* wait(0.3);
    // the last one nudges the cube off the end
    const cube = P[3];
    cube.phys = true; cube.vx = 220; cube.vz = 120; cube.vr = 4;
    Sound.ooh();
    yield* Act.cheer(K.kid, 0.7);
    yield* wait(0.5);
  },
};

// 10) ball + drum : the drum bounces the ball higher and higher ... up to the balloons!
COMBOS['ball+drum'] = {
  *setup(c) {
    const Bl = c.by.ball, D = c.by.drum, ball = Bl.toy, drum = D.toy;
    ball.phys = false;
    yield* carryToy(D.kid, drum, 800, 808, -54);
    yield* Act.walk(D.kid, 800, 754, 260);
    yield* Act.walk(Bl.kid, ball.x + (ball.x < 800 ? -40 : 40), 740, 320);
    yield* Act.pickUp(Bl.kid, ball, 'front');
    yield* Act.walk(Bl.kid, 880, 770, 300);
    // set the ball on the drumhead
    const a0 = ball.anchor();
    Bl.kid.holding = null; ball.holder = null; ball.state = 'rug';
    ball.x = a0.x; ball.y = drum.y + 1; ball.z = drum.y + 1 - a0.y; ball.sortBias = 2;
    const top = 54 * drum.s;
    yield* tween(0.35, (e) => { ball.x = lerp(a0.x, 800, e); ball.z = lerp(drum.y + 1 - a0.y, top, e); });
    Sound.bounce(800, 0.4); drum.strike(0.2);
    yield* stepAside(Bl.kid, 1080, 750);
    yield* takeSticks(D.kid, drum);
    D.kid.stickTilt = 0.8;
    Bl.kid.watch = ball;
  },
  *show(c) {
    const Bl = c.by.ball, D = c.by.drum, ball = Bl.toy, drum = D.toy, k = D.kid;
    spotFollowObj(() => ({ x: 800 * 0.6 + ball.x * 0.4, y: 806 }), 320, 100);
    const top = 54 * drum.s;
    // vertical bouncing on the drumhead
    let vz = 0, landX = 800;
    const bounceTo = function* (v, toX = 800, onTop = true) {
      vz = v; const x0 = ball.x; let t = 0; const T = (2 * v) / 1900;
      while (true) {
        const dt = yield; t += dt;
        vz -= 1900 * dt; ball.z += vz * dt; ball.x = lerp(x0, toX, Math.min(1, t / T)); ball.rot += dt * 2;
        const ground = onTop ? top : 0;
        if (ball.z <= ground && vz < 0) { ball.z = ground; break; }
      }
      ball.squash = 0.3;
      if (onTop) { drum.strike(clamp(v / 700, 0.4, 1.2)); Sound.bounce(ball.x, 0.6); } else Sound.bounce(ball.x, 0.6);
    };
    let side = -1;
    for (let i = 0; i < 4; i++) {
      yield* strike(k, drum, side, 0.7 + i * 0.1); side = -side;
      yield* bounceTo(220 + i * 110);
    }
    // a big one sends it over to the friend ...
    yield* strike(k, drum, side, 1.1); side = -side;
    Bl.kid.mode = 'script';
    Act.reach(Bl.kid, 1040, Bl.kid.y - 120, 20);
    yield* bounceTo(620, 1050, false);
    ball.z = 0;
    ball.state = 'rug';
    yield* Act.pickUp(Bl.kid, ball, 'front');
    Sound.ooh();
    yield* wait(0.25);
    // ... who throws it back: BOOM, right up to the balloons!
    Bl.kid.setPose({ hlx: -30, hly: -186, hrx: 30, hry: -186 });
    yield* wait(0.18);
    const a0 = ball.anchor();
    Bl.kid.holding = null; ball.holder = null; ball.state = 'rug';
    ball.x = a0.x; ball.y = drum.y + 1; ball.z = ball.y - a0.y;
    yield* bounceTo(380, 800, true);
    Bl.kid.setPose({ hlx: -30, hly: -42, hrx: 30, hry: -42 });
    k.expr = 'oh'; Bl.kid.expr = 'oh';
    // up up up
    vz = 1500;
    let bopped = false;
    while (true) {
      const dt = yield;
      vz -= 1900 * dt; ball.z += vz * dt; ball.rot += dt * 3;
      const sy = ball.y - ball.z;
      if (!bopped && sy < 262) {
        bopped = true;
        let best = Garland.balloons[0], bd = 1e9;
        for (const b of Garland.balloons) { const p = Garland.balloonPos(b), d = Math.abs(p.x - ball.x); if (d < bd) { bd = d; best = b; } }
        Garland.bop(best, 1); Garland.swayAll(0.35); Sound.ooh();
      }
      if (ball.z <= top && vz < 0) { ball.z = top; break; }
    }
    drum.strike(1.3); Sound.drum(800, 1, 0.8); ball.squash = 0.35;
    yield* bounceTo(160);
    yield* bounceTo(70);
    for (const kk of both(c)) Tasks.spawn(Act.cheer(kk, 0.8));
    yield* wait(0.6);
  },
  *cleanup(c) { c.by.drum.kid.sticks = false; c.by.ball.toy.sortBias = 0; },
};
