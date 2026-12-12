'use strict';
/* 小さな動物：小道を歩いてきて、台に乗ると大きく跳ぶ */
var Animals = (function () {
  var L = G.L;
  var current = null;
  var friends = [];
  var spawnT = 0.4;
  var spawnIdx = 0;
  var idSeq = 1;
  var landings = 0;
  var crossedPond = 0;
  var hedgeSprite = null, hedgeK = 0;

  var ORDER = [
    { sp: 'rabbit', v: 'brown' }, { sp: 'chipmunk' }, { sp: 'hedgehog' }, { sp: 'chick' },
    { sp: 'rabbit', v: 'white' }, { sp: 'chipmunk' }, { sp: 'rabbit', v: 'gray' }, { sp: 'hedgehog' }, { sp: 'chick' }
  ];
  var RABBIT_COLS = {
    brown: { base: '#c79f78', light: '#eedbc2', dark: '#87634a', belly: '#f6efe4', tail: '#fbf8f2', ear: '#efb8ad' },
    white: { base: '#efebe5', light: '#ffffff', dark: '#bfb7ab', belly: '#ffffff', tail: '#ffffff', ear: '#f4c4bb' },
    gray: { base: '#a7a19a', light: '#d9d4cd', dark: '#6c6660', belly: '#efebe6', tail: '#f6f4f1', ear: '#e6b2aa' }
  };
  var SPEED = { rabbit: 108, chipmunk: 118, hedgehog: 78, chick: 88 };
  var SCALE = { rabbit: 1.12, chipmunk: 1.08, hedgehog: 1.08, chick: 1.04 };
  var HOP_LEN = { rabbit: 38, chipmunk: 24, hedgehog: 16, chick: 20 };

  // ---------- 生成 ----------
  function make(def) {
    var a = {
      id: idSeq++, sp: def.sp, v: def.v || '', x: -70, y: L.pathY, vx: 0, vy: 0, facing: 1,
      state: 'walk', st: 0, phase: 0, lift: 0, scale: SCALE[def.sp],
      pose: { squash: 1, tilt: 0, legs: 'stand', sitUp: 0, earBack: 0, earTwitch: 0, blink: 0, look: 0, phase: 0, flap: 0 },
      blinkT: U.rand(1, 3), twitchT: U.rand(1, 4), tapT: 0, excite: 0,
      used: {}, chain: 0, lastBand: null, band: null, hop: null, waitT: 0, sitUpT: 0,
      ph: Math.random() * 6, prevY: L.pathY, fur: [], spot: null, depthY: L.pathY, airT: 0
    };
    if (def.sp === 'rabbit') a.col = RABBIT_COLS[def.v || 'brown'];
    var r = U.rng(a.id * 7 + 3);
    for (var i = 0; i < 16; i++) a.fur.push({ a: -2.75 + i / 15 * 2.3 + (r() - 0.5) * 0.1, l: 3 + r() * 3, o: (r() - 0.5) * 0.5 });
    return a;
  }

  function spawn() {
    var def = ORDER[spawnIdx % ORDER.length];
    spawnIdx++;
    current = make(def);
    current.x = -70;
    current.state = 'walk';
  }

  // ---------- まわりの判定 ----------
  function zoneOf(x) {
    if (x < L.fenceX) return 0;
    if (x < L.pondL + 1) return 1;
    return 2;
  }
  function obstacleAhead(x) {
    var z = zoneOf(x);
    if (z === 0) return { x0: L.fenceX - 26, x1: L.fenceX + 26, wait: L.waitFence, reach: 250, kind: 'fence' };
    if (z === 1) return { x0: L.pondL, x1: L.pondR, wait: L.waitPond, reach: 340, kind: 'pond' };
    return null;
  }
  function zoneMin(x) {
    var z = zoneOf(x);
    if (z === 0) return -200;
    if (z === 1) return L.fenceX + 26;
    return L.pondR;
  }

  // どの台に、どこから乗るか
  function hopTarget(a, b) {
    var x = a.x;
    var len = b.len;
    var inset = U.clamp(Math.max(0.28, 26 / len), 0.15, 0.5);
    var s;
    if (x >= b.p0.x - 4 && x <= b.p1.x + 4) s = U.clamp(Bands.paramAtX(b, x) + 0.1 * a.facing, 0.12, 0.88);
    else if (x < b.p0.x) s = inset;
    else s = 1 - inset;
    var p = Bands.pointAt(b, s);
    return { band: b, s: s, x: p.x, y: p.y };
  }

  function chooseBand(a) {
    var bands = Bands.usable();
    if (!bands.length) return null;
    var obs = obstacleAhead(a.x);
    var zmin = zoneMin(a.x), zmax = obs ? obs.x0 : L.W + 50;
    var best = null, bestScore = 1e9;
    var newest = 0;
    bands.forEach(function (b) { if (b.id > newest) newest = b.id; });
    bands.forEach(function (b) {
      if (b.reserved) return;
      var tg = hopTarget(a, b);
      var tx = tg.x;
      var mode = null;
      if (a.used[b.id] && (zoneOf(a.x) === 2 || tx < a.x + 30)) return; // 一度つかった台は、前にあるときだけ
      if (tx >= zmin - 8 && tx <= zmax + 8) {
        mode = 'walk';
      } else if (obs && tx > obs.x0 - 8 && tx <= obs.x1 + 150 && tx - obs.wait <= obs.reach) {
        mode = 'over';
      } else return;
      var score = Math.abs(tx - a.x) + (tx < a.x ? 60 : 0) - (b.id === newest ? 160 : 0);
      if (score < bestScore) { bestScore = score; best = { tg: tg, mode: mode, obs: obs }; }
    });
    return best;
  }

  // ---------- 跳ぶ計算 ----------
  function landT(y0, vy, gy) {
    var g = G.GRAV, d = gy - y0;
    return (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * d))) / g;
  }

  function planFlight(x0, y0, vx, vy) {
    var g = G.GRAV;
    var top = 64;
    var maxUp = Math.sqrt(2 * g * Math.max(20, y0 - top));
    if (-vy > maxUp) vy = -maxUp;
    var T = landT(y0, vy, L.pathY);
    var target = x0 + vx * T;
    if (target > L.W - 40) target = L.W * U.rand(0.86, 0.93);
    if (target < 40) target = 40 + U.rand(0, 30);
    if (target > L.fenceX - 40 && target < L.fenceX + 40) target = L.fenceX + 62 + U.rand(0, 30);
    if (target > L.pondL - 16 && target < L.pondR + 30) {
      // 池の中には落ちない：近いほうの岸へ（手前の岸は柵を越えた先だけ）
      var nearOK = x0 < L.pondL - 60 && L.pondL - 45 > L.fenceX + 60;
      var frac = (target - L.pondL) / (L.pondR - L.pondL);
      if (nearOK && frac < 0.4 && x0 < L.pondL - 70) target = L.pondL - U.rand(40, 60);
      else target = Math.min(L.pondR + U.rand(50, 95), L.W - 40);
    }
    for (var i = 0; i < 24; i++) {
      T = landT(y0, vy, L.pathY);
      vx = (target - x0) / T;
      if (!(x0 < L.fenceX + 30 && target > L.fenceX - 30) || Math.abs(vx) < 1) break;
      var ok = true;
      [L.fenceX - 22, L.fenceX, L.fenceX + 22].forEach(function (fx) {
        var tf = (fx - x0) / vx;
        if (tf <= 0) return;
        var yf = y0 + vy * tf + 0.5 * g * tf * tf;
        if (yf > L.fenceTop - 18) ok = false;
      });
      if (ok) break;
      vy *= 1.07;
      if (-vy > maxUp) { vy = -maxUp; T = landT(y0, vy, L.pathY); vx = (target - x0) / T; break; }
    }
    return { vx: vx, vy: vy, T: T, target: target };
  }

  function launchVel(a, b) {
    var k = b.k, ang = b.ang;
    var h = 150 + 330 * k;
    if (ang < 0) h *= 1 + 0.5 * (-ang); else h *= 1 - 0.18 * ang;
    var phi = U.clamp(0.28 + ang * 0.75, 0.05, 0.85) + a.chain * 0.3 + U.rand(-0.05, 0.05);
    h *= Math.pow(0.85, a.chain) * U.rand(0.93, 1.07);
    if (a.chain >= 3) { phi = 0.7; }
    var vy0 = Math.sqrt(2 * G.GRAV * h);
    var vx0 = Math.max(70, vy0 * Math.tan(Math.min(phi, 1.1)));
    return { vx: vx0, vy: -vy0 };
  }

  // ---------- 状態の切りかえ ----------
  function startHop(a, tx, ty, band, s) {
    var g = G.GRAV;
    var x0 = a.x, y0 = a.y;
    var dist = Math.abs(tx - x0);
    var T = U.clamp(0.3 + dist / 620, 0.3, 0.85);
    var rise = y0 - ty;
    if (rise > 0) T = Math.max(T, Math.sqrt(2 * (rise + 20) / g) * 1.5);
    var vy = (ty - y0 - 0.5 * g * T * T) / T;
    for (var i = 0; i < 12; i++) {
      var ok = true;
      if (x0 < L.fenceX && tx > L.fenceX) {
        var vx2 = (tx - x0) / T;
        [L.fenceX - 22, L.fenceX, L.fenceX + 22].forEach(function (fx) {
          var tf = (fx - x0) / vx2;
          if (tf <= 0 || tf >= T) return;
          if (y0 + vy * tf + 0.5 * g * tf * tf > L.fenceTop - 16) ok = false;
        });
      }
      if (ok) break;
      T *= 1.12; vy = (ty - y0 - 0.5 * g * T * T) / T;
    }
    a.hop = { x0: x0, y0: y0, vx: (tx - x0) / T, vy: vy, T: T, t: 0, band: band, s: s, tx: tx, ty: ty };
    if (band) band.reserved = true;
    a.state = 'hop'; a.st = 0;
    a.facing = tx >= x0 ? 1 : -1;
    Sound.hop();
  }

  function startContact(a, b, s, vin) {
    a.state = 'contact'; a.st = 0; a.band = b;
    b.contact = { s: U.clamp(s, 0.06, 0.94), d: 0 }; b.reserved = true;
    if (a.lastBand === b) a.chain++; else a.chain = 0;
    a.cDepth = (16 + 36 * b.k) * U.clamp(vin / 900, 0.7, 1.35);
    a.cDur = 0.2 + 0.1 * b.k;
    if (Scene.inPond(a.x, L.waterY, -0.03)) { Scene.addRipple(a.x, L.waterY + 3, 36); Sound.plip(0.5); }
  }

  function launch(a) {
    var b = a.band;
    b.contact = null; b.reserved = false; b.uses++;
    Bands.wobble(b, a.cDepth * 0.55);
    var v = launchVel(a, b);
    var pl = planFlight(a.x, a.y, v.vx, v.vy);
    a.vx = pl.vx; a.vy = pl.vy;
    a.facing = a.vx >= 0 ? 1 : -1;
    a.state = 'air'; a.st = 0; a.airT = 0;
    a.lastBand = b; a.used[b.id] = true; a.band = null;
    a.flightFromZone = zoneOf(a.x);
    Sound.boing(b.k);
    Sound.whoosh(Math.min(1.2, pl.T));
    FX.drops(a.x, a.y + 4, 7, 26);
    if (Scene.inPond(a.x, L.waterY, -0.03)) { Scene.addRipple(a.x, L.waterY + 3, 60); Scene.addRipple(a.x + 6, L.waterY + 4, 30); }
    Flora.disturb(a.x, L.pathY, 70);
  }

  function land(a) {
    a.state = 'land'; a.st = 0;
    a.y = L.pathY; a.vx = 0; a.vy = 0;
    var strength = U.clamp(a.airT / 0.9, 0.5, 1.2);
    Sound.thud(0.8);
    FX.dust(a.x, L.pathY + 2, strength);
    FX.footprints(a.x, L.pathY + 4, a.sp === 'chick' ? 'chick' : 'paw', a.facing);
    landings++;
    var big = landings === 1;
    if (a.flightFromZone < 2 && zoneOf(a.x) === 2) { crossedPond++; if (crossedPond === 1) big = true; }
    Flora.bloom(a.x, big);
    a.chain = 0;
  }

  function landInWater(a) {
    // 念のため：水面にふれたら、スイレンの葉をけって向こう岸へ
    Scene.addRipple(a.x, L.waterY + 2, 46);
    Scene.addRipple(a.x, L.waterY + 2, 24);
    Sound.plip(1);
    FX.drops(a.x, L.waterY, 8, 12);
    a.y = L.waterY;
    startHop(a, Math.min(L.pondR + U.rand(50, 80), L.W - 40), L.pathY, null, 0);
  }

  // ---------- 更新 ----------
  function updateAnimal(a, dt, isCurrent) {
    var P = a.pose;
    a.st += dt;
    a.prevY = a.y;
    // まばたき・耳
    a.blinkT -= dt;
    if (a.blinkT <= 0) { a.blinkT = U.rand(1.8, 4.5); a.blinkOn = 0.13; }
    if (a.blinkOn > 0) { a.blinkOn -= dt; P.blink = 1; } else P.blink = 0;
    a.twitchT -= dt;
    if (a.twitchT <= 0) { a.twitchT = U.rand(1.5, 4); a.twitchOn = 0.25; }
    if (a.twitchOn > 0) { a.twitchOn -= dt; P.earTwitch = Math.sin((0.25 - a.twitchOn) / 0.25 * Math.PI * 3) * 0.12; } else P.earTwitch = 0;
    if (a.excite > 0) a.excite -= dt;

    var targetSit = 0, targetEarBack = 0;
    P.legs = 'stand'; P.tilt *= Math.pow(0.02, dt); P.look *= Math.pow(0.1, dt);
    var g = G.GRAV;

    if (a.state === 'walk' || a.state === 'wait') {
      a.y = a.depthY;
      var ch = isCurrent ? chooseBand(a) : null;
      var goalX, after = null;
      if (ch) {
        var tg = ch.tg;
        if (ch.mode === 'walk') {
          var dx = tg.x - a.x;
          var inRange = a.x >= tg.band.p0.x - 4 && a.x <= tg.band.p1.x + 4;
          if (Math.abs(dx) <= 62 || inRange) { startHop(a, tg.x, tg.y, tg.band, tg.s); return; }
          goalX = tg.x - Math.sign(dx) * 50;
        } else {
          goalX = ch.obs.wait;
          if (Math.abs(a.x - goalX) < 8 || a.x > goalX) { startHop(a, tg.x, tg.y, tg.band, tg.s); return; }
        }
      } else {
        var obs = isCurrent ? obstacleAhead(a.x) : null;
        if (obs) goalX = obs.wait;
        else if (isCurrent) {
          // 仲間のところへ
          if (a.spot === null) a.spot = claimSpot();
          goalX = L.friendSpots[a.spot].x;
          after = 'sit';
        } else goalX = a.x;
      }
      var d = goalX - a.x;
      if (Math.abs(d) > 4) {
        a.state = 'walk';
        a.facing = d > 0 ? 1 : -1;
        var sp = SPEED[a.sp];
        var step = Math.min(Math.abs(d), sp * dt);
        a.x += Math.sign(d) * step;
        a.phase = (a.phase + step / HOP_LEN[a.sp]) % 1;
        a.waitT = 0;
        if (after === 'sit') {
          // 奥行きもすこしずつ合わせる
          a.depthY = U.lerp(a.depthY, L.friendSpots[a.spot].y, Math.min(1, dt * 2.5));
        }
      } else {
        a.x = goalX;
        if (after === 'sit') {
          a.depthY = U.lerp(a.depthY, L.friendSpots[a.spot].y, Math.min(1, dt * 2.5));
          a.y = a.depthY;
          if (Math.abs(a.depthY - L.friendSpots[a.spot].y) < 1.5) { a.state = 'sit'; a.st = 0; a.facing = -1; a.sitUpT = U.rand(2, 5); return 'arrived'; }
          return null;
        }
        if (a.state !== 'wait') { a.state = 'wait'; a.st = 0; a.waitT = 0; Sound.voice(a.sp); }
        a.waitT += dt;
        a.facing = 1;
        a.phase = 0;
        targetSit = a.waitT > 0.7 ? 1 : 0;
        P.look = -0.15 - 0.1 * Math.sin(a.waitT * 1.3);
      }
    } else if (a.state === 'hop') {
      var h = a.hop;
      h.t += dt;
      var tt = Math.min(h.t, h.T);
      a.x = h.x0 + h.vx * tt;
      a.y = h.y0 + h.vy * tt + 0.5 * g * tt * tt;
      a.vy = h.vy + g * tt;
      P.legs = a.vy < -100 ? 'push' : (a.vy > 100 ? 'reach' : 'tuck');
      P.tilt = U.clamp(a.vy / 2600, -0.3, 0.3);
      if (h.t >= h.T) {
        if (h.band && h.band.state === 'ready') {
          startContact(a, h.band, h.s, Math.abs(a.vy));
        } else if (h.band) {
          h.band.reserved = false;
          a.state = 'air'; a.vx = h.vx; a.st = 0;
        } else {
          a.y = L.pathY; land(a);
        }
      }
    } else if (a.state === 'contact') {
      var b = a.band;
      if (!b || b.state !== 'ready') {
        if (b) { b.contact = null; b.reserved = false; }
        a.state = 'air'; a.vx = 60 * a.facing; a.vy = -200; a.band = null;
      } else {
        var tc = a.st / a.cDur, dd;
        if (tc < 0.6) dd = a.cDepth * U.easeOutCubic(tc / 0.6);
        else dd = a.cDepth * (1 - U.easeInCubic((tc - 0.6) / 0.4));
        b.contact.d = dd;
        var cp = Bands.contactPoint(b);
        a.x = cp.x; a.y = cp.y;
        P.squash = 1 - 0.32 * (dd / a.cDepth);
        P.legs = 'tuck';
        P.tilt = U.lerp(P.tilt, b.ang * 0.6, Math.min(1, dt * 12));
        targetEarBack = 0.3;
        if (tc >= 1) launch(a);
      }
    } else if (a.state === 'air') {
      a.airT += dt;
      a.vy += g * dt;
      a.x += a.vx * dt; a.y += a.vy * dt;
      P.legs = a.vy < -250 ? 'push' : (a.vy > 80 ? 'reach' : 'tuck');
      P.tilt = U.clamp(a.vy / 2600, -0.35, 0.35);
      P.squash = a.vy < -400 ? 1.12 : 1;
      targetEarBack = U.clamp(-a.vy / 700, 0, 1) * 0.8 + 0.2;
      // ほかの台にのる？
      var bands = Bands.usable();
      for (var i = 0; i < bands.length; i++) {
        var bb = bands[i];
        if (bb.reserved) continue;
        if (bb === a.lastBand && a.st < 0.25) continue;
        if (a.x < bb.p0.x + 4 || a.x > bb.p1.x - 4) continue;
        var by = Bands.surfaceY(bb, a.x);
        if (a.vy > 0 && a.prevY <= by + 3 && a.y >= by - 1) {
          a.y = by;
          startContact(a, bb, Bands.paramAtX(bb, a.x), a.vy);
          break;
        }
      }
      if (a.state === 'air' && a.vy > 0 && a.y >= L.pathY) {
        if (a.x > L.pondL + 4 && a.x < L.pondR - 4) landInWater(a);
        else { a.y = L.pathY; land(a); }
      }
      if (a.x < -100 || a.x > L.W + 100) { a.x = U.clamp(a.x, 30, L.W - 30); }
    } else if (a.state === 'land') {
      a.y = L.pathY;
      var lt = a.st / 0.32;
      P.squash = U.lerp(0.78, 1, U.easeOutBack(lt));
      P.legs = 'stand';
      if (a.st > 0.36) { a.state = 'walk'; a.st = 0; }
    } else if (a.state === 'sit') {
      a.y = a.depthY;
      a.sitUpT -= dt;
      if (a.sitUpT < 0) { targetSit = 1; if (a.sitUpT < -2.2) a.sitUpT = U.rand(5, 11); }
      P.look = Math.sin(G.t * 0.7 + a.ph) * 0.08;
    } else if (a.state === 'leave') {
      a.y = a.depthY; a.facing = 1;
      var st2 = SPEED[a.sp] * dt;
      a.x += st2; a.phase = (a.phase + st2 / HOP_LEN[a.sp]) % 1;
      if (a.x > L.W + 90) return 'gone';
    }

    // 歩く足どり（ぴょこぴょこ）
    a.lift = 0;
    if (a.state === 'walk' || a.state === 'leave') {
      var ph = a.phase;
      if (a.sp === 'rabbit') {
        a.lift = ph < 0.6 ? Math.sin(ph / 0.6 * Math.PI) * 10 : 0;
        P.legs = ph < 0.25 ? 'push' : (ph < 0.6 ? 'reach' : 'stand');
        P.tilt = ph < 0.6 ? Math.cos(ph / 0.6 * Math.PI) * -0.08 : 0;
      } else {
        a.lift = Math.abs(Math.sin(ph * Math.PI)) * (a.sp === 'hedgehog' ? 1.5 : 3);
        P.legs = 'stride'; P.phase = ph;
      }
    }
    // タップで、その場でぴょん
    if (a.tapT > 0) {
      a.tapT -= dt;
      var k2 = 1 - a.tapT / 0.42;
      a.lift += Math.sin(k2 * Math.PI) * 26;
      P.legs = k2 < 0.5 ? 'push' : 'reach';
    }
    if (a.excite > 0) targetEarBack = -0.15;
    P.sitUp += (targetSit - P.sitUp) * Math.min(1, dt * 5);
    P.earBack += (targetEarBack - P.earBack) * Math.min(1, dt * 8);
    if (a.state !== 'contact' && a.state !== 'land' && a.state !== 'air') P.squash += (1 - P.squash) * Math.min(1, dt * 10);
    P.flap = a.sp === 'chick' && (a.state === 'air' || a.tapT > 0 || (a.state === 'wait' && Math.sin(G.t * 2) > 0.7)) ? Math.sin(G.t * 30) : 0;
    return null;
  }

  function claimSpot() {
    var used = friends.map(function (f) { return f.spot; });
    for (var i = 0; i < L.friendSpots.length; i++) if (used.indexOf(i) < 0) return i;
    // いちばん古い仲間が おうちへ帰る
    var old = friends.filter(function (f) { return f.state === 'sit'; })[0];
    if (old) { old.state = 'leave'; var s = old.spot; old.spot = null; return s; }
    return 0;
  }

  function update(dt) {
    if (!current) {
      spawnT -= dt;
      if (spawnT <= 0) spawn();
    }
    if (current) {
      var r = updateAnimal(current, dt, true);
      if (r === 'arrived') {
        friends.push(current);
        current = null;
        spawnT = 1.4;
      }
    }
    for (var i = friends.length - 1; i >= 0; i--) {
      var f = friends[i];
      if (updateAnimal(f, dt, false) === 'gone') friends.splice(i, 1);
    }
  }

  // 新しい台ができたとき：耳をぴんと立てて よろこぶ
  function notifyBand() {
    if (current && (current.state === 'wait' || current.state === 'walk')) {
      current.excite = 0.6;
      if (current.state === 'wait') current.tapT = 0.42;
    }
  }

  function tapAt(x, y) {
    var all = friends.concat(current ? [current] : []);
    for (var i = 0; i < all.length; i++) {
      var a = all[i];
      var s = a.scale * Scene.ds(a.y);
      if (Math.abs(a.x - x) < 46 * s && y < a.y + 12 && y > a.y - a.lift - 95 * s) {
        if ((a.state === 'walk' || a.state === 'wait' || a.state === 'sit') && a.tapT <= 0) {
          a.tapT = 0.42; Sound.voice(a.sp); a.excite = 0.5;
          FX.glint(a.x + 10 * a.facing, a.y - 70 * s, 8);
        }
        return true;
      }
    }
    return false;
  }

  // ---------- 描く ----------
  function blob(c, x, y, rx, ry, rot, light, base, dark) {
    var r = Math.max(rx, ry);
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(rx / r, ry / r);
    c.fillStyle = U.ballGrad(c, 0, 0, r, light, base, dark);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function eye(c, x, y, r, blink) {
    if (blink > 0.5) {
      c.strokeStyle = 'rgba(40,25,15,0.85)'; c.lineWidth = 1.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - r * 0.9, y); c.quadraticCurveTo(x, y + r * 0.6, x + r * 0.9, y); c.stroke();
      return;
    }
    var g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, '#5b3b25'); g.addColorStop(0.55, '#24170e'); g.addColorStop(1, '#0c0705');
    c.fillStyle = g; U.ellipse(c, x, y, r * 0.92, r); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.95)'; U.ellipse(c, x - r * 0.32, y - r * 0.38, r * 0.34, r * 0.3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; U.ellipse(c, x + r * 0.35, y + r * 0.35, r * 0.14, r * 0.12); c.fill();
  }

  function legPose(P, t) {
    var hf = { x: -16, y: -3.5, r: 0 }, ff = { x: 21, y: -2 }, hh = { x: -20, y: -19 };
    if (P.legs === 'push') { hf = { x: -38, y: 0, r: 0.55 }; hh = { x: -23, y: -20 }; ff = { x: 29, y: -12 }; }
    else if (P.legs === 'tuck') { hf = { x: -10, y: -8, r: -0.15 }; ff = { x: 16, y: -11 }; }
    else if (P.legs === 'reach') { hf = { x: -5, y: -5, r: -0.15 }; ff = { x: 31, y: -1 }; }
    else if (P.legs === 'stride') {
      var e = Math.sin(P.phase * Math.PI * 2);
      hf = { x: -16 - e * 8, y: -3.5 + Math.max(0, e) * 1.5, r: e * 0.25 };
      ff = { x: 21 + e * 6, y: -2 - Math.max(0, -e) * 3 };
    }
    return { hf: hf, ff: ff, hh: hh };
  }

  function furStrokes(c, a, cx, cy, rx, ry, col) {
    c.strokeStyle = col; c.lineWidth = 0.9; c.lineCap = 'round';
    c.beginPath();
    a.fur.forEach(function (f) {
      var x = cx + Math.cos(f.a) * rx * 0.96, y = cy + Math.sin(f.a) * ry * 0.96;
      var tx = -Math.sin(f.a), ty = Math.cos(f.a);
      c.moveTo(x, y); c.lineTo(x - tx * f.l + Math.cos(f.a) * 1.2, y - ty * f.l + Math.sin(f.a) * 1.2);
    });
    c.stroke();
  }

  function drawRabbit(c, a, P) {
    var C = a.col, su = P.sitUp, th = -0.95 * su;
    var lp = legPose(P), hf = lp.hf, ff = lp.ff, hh = lp.hh;
    if (su > 0.05) { ff = { x: U.lerp(ff.x, 14, su), y: U.lerp(ff.y, -14, su) }; }
    function frame() { c.translate(-18, -14); c.rotate(th); c.translate(18, 14); }
    blob(c, hf.x + 5, hf.y - 1, 13, 4, hf.r, C.dark, U.shade(C.base, -0.18), C.dark);
    c.save(); frame();
    blob(c, -42, -31, 8.5, 8, 0, '#ffffff', C.tail, U.shade(C.tail, -0.18));
    blob(c, -6, -27, 32, 21, -0.08, C.light, C.base, C.dark);
    c.fillStyle = U.rgba(C.belly, 0.7); U.ellipse(c, 2, -14, 22, 7.5, -0.05); c.fill();
    furStrokes(c, a, -6, -27, 32, 21, U.rgba(C.light, 0.6));
    blob(c, ff.x - 5, ff.y - 6, 4.4, 8, 0.1, C.dark, U.shade(C.base, -0.15), C.dark);
    c.restore();
    blob(c, hh.x, hh.y, 19, 17, -0.2, C.light, C.base, C.dark);
    blob(c, hf.x, hf.y, 15, 4.6, hf.r, C.light, C.base, C.dark);
    c.save(); frame();
    blob(c, 18, -27, 15, 17, 0.2, C.light, C.base, C.dark);
    c.fillStyle = U.rgba(C.belly, 0.75); U.ellipse(c, 23, -21, 7.5, 10.5, 0.3); c.fill();
    blob(c, ff.x, ff.y - 6, 4.6, 8.5, 0.05, C.light, C.base, C.dark);
    blob(c, ff.x + 3, ff.y - 0.6, 6.5, 2.8, 0, C.light, C.base, C.dark);
    // 頭
    c.save(); c.translate(26, -38); c.rotate(0.75 * su + P.look); c.translate(-26, 38);
    var eb = P.earBack;
    ear(c, 21, -51, -0.34 - eb * 0.85, C, true);
    blob(c, 31, -44, 17, 14.5, 0.15, C.light, C.base, C.dark);
    c.fillStyle = U.rgba(C.belly, 0.55); U.ellipse(c, 38, -37, 9, 7, 0.2); c.fill();
    ear(c, 25, -53, -0.12 - eb * 0.95 + P.earTwitch, C, false);
    eye(c, 37.5, -47, 4.3, P.blink);
    c.fillStyle = '#e59ea4'; U.ellipse(c, 46.6, -41.5, 2.2, 1.7, 0.3); c.fill();
    c.strokeStyle = 'rgba(90,60,50,0.55)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(46.2, -40); c.quadraticCurveTo(45.5, -37, 43.5, -36.5); c.stroke();
    var wig = Math.sin(G.t * 9 + a.ph) * 0.6;
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(44, -40); c.lineTo(58, -43 + wig);
    c.moveTo(44, -39.5); c.lineTo(59, -39 + wig);
    c.moveTo(44, -39); c.lineTo(57, -35 + wig);
    c.stroke();
    c.restore();
    c.restore();
  }

  function ear(c, x, y, rot, C, far) {
    c.save(); c.translate(x, y); c.rotate(rot);
    if (far) blob(c, 0, -21, 6.8, 23, 0, U.shade(C.base, -0.05), U.shade(C.base, -0.2), C.dark);
    else {
      blob(c, 0, -22, 7.6, 24, 0, C.light, C.base, C.dark);
      var g = c.createLinearGradient(-3, 0, 4, 0);
      g.addColorStop(0, C.ear); g.addColorStop(1, U.shade(C.ear, -0.12));
      c.fillStyle = g; U.ellipse(c, 1.4, -20, 3.6, 17); c.fill();
    }
    c.restore();
  }

  var CHIP = { base: '#c98b4e', light: '#efc28c', dark: '#77491f', belly: '#f6e8d2', stripe: '#3a2a1f', stripeL: '#f5ecdc' };
  function drawChipmunk(c, a, P) {
    var C = CHIP, su = P.sitUp, th = -1.0 * su;
    var lp = legPose(P), hf = lp.hf, ff = lp.ff;
    hf = { x: hf.x * 0.8, y: hf.y, r: hf.r };
    ff = { x: ff.x * 0.9 + 1, y: ff.y };
    if (su > 0.05) ff = { x: U.lerp(ff.x, 22, su), y: U.lerp(ff.y, -26, su) };
    // しっぽ
    var wag = Math.sin(G.t * 3.2 + a.ph) * 0.12 + P.earBack * 0.4;
    c.save(); c.translate(-25, -17); c.rotate(-0.15 + wag - su * 0.4);
    c.lineCap = 'round'; c.lineJoin = 'round';
    function tailPath() { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-26, -8, -30, -40, -10, -56); }
    tailPath(); c.strokeStyle = U.rgba(C.dark, 0.85); c.lineWidth = 21; c.stroke();
    tailPath(); c.strokeStyle = C.base; c.lineWidth = 14; c.stroke();
    tailPath(); c.strokeStyle = U.rgba(C.light, 0.7); c.lineWidth = 6; c.stroke();
    tailPath(); c.strokeStyle = U.rgba(C.stripe, 0.7); c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(250,235,210,0.55)'; c.lineWidth = 0.8;
    c.beginPath();
    for (var i = 0; i < 18; i++) {
      var t = i / 17, mt = 1 - t;
      var px = mt * mt * mt * 0 + 3 * mt * mt * t * -26 + 3 * mt * t * t * -30 + t * t * t * -10;
      var py = 3 * mt * mt * t * -8 + 3 * mt * t * t * -40 + t * t * t * -56;
      c.moveTo(px - 9, py); c.lineTo(px - 13, py - 3);
      c.moveTo(px + 8, py); c.lineTo(px + 12, py - 2);
    }
    c.stroke();
    c.restore();
    function frame() { c.translate(-14, -10); c.rotate(th); c.translate(14, 10); }
    blob(c, hf.x + 4, hf.y - 1, 10, 3.4, hf.r, C.dark, U.shade(C.base, -0.2), C.dark);
    c.save(); frame();
    blob(c, -4, -20, 26, 15.5, -0.1, C.light, C.base, C.dark);
    // せなかのしま
    c.save(); U.ellipse(c, -4, -20, 26, 15.5, -0.1); c.clip();
    c.lineCap = 'round';
    [[13, C.stripe, 2.4], [10.5, C.stripeL, 1.8], [8, C.stripe, 2.2], [5.5, C.stripeL, 1.6], [3, C.stripe, 2]].forEach(function (s) {
      c.strokeStyle = s[1]; c.lineWidth = s[2];
      c.beginPath(); c.ellipse(-4, -20 + (15.5 - s[0]) * 0.2, 26 - (15.5 - s[0]) * 0.5, s[0], -0.1, Math.PI * 1.1, Math.PI * 1.85); c.stroke();
    });
    c.restore();
    c.fillStyle = U.rgba(C.belly, 0.85); U.ellipse(c, 2, -9, 19, 5.5, -0.05); c.fill();
    blob(c, ff.x - 4, ff.y - 5, 3.4, 6, 0.1, C.dark, U.shade(C.base, -0.15), C.dark);
    c.restore();
    blob(c, -16, -15, 13, 12, -0.2, C.light, C.base, C.dark);
    blob(c, hf.x, hf.y, 11, 3.6, hf.r, C.light, C.base, C.dark);
    c.save(); frame();
    blob(c, 13, -21, 11, 12, 0.2, C.light, C.base, C.dark);
    c.fillStyle = U.rgba(C.belly, 0.85); U.ellipse(c, 16, -16, 6, 8, 0.3); c.fill();
    blob(c, ff.x, ff.y - 5, 3.6, 6.4, 0.05, C.light, C.base, C.dark);
    // 頭
    c.save(); c.translate(18, -28); c.rotate(0.85 * su + P.look); c.translate(-18, 28);
    blob(c, 23, -31, 14.5, 12.5, 0.1, C.light, C.base, C.dark);
    blob(c, 33, -27.5, 7.5, 6, 0.1, C.light, U.shade(C.base, 0.15), U.shade(C.base, -0.1));
    c.lineCap = 'round';
    c.strokeStyle = C.stripeL; c.lineWidth = 2;
    c.beginPath(); c.moveTo(15, -35.5); c.quadraticCurveTo(25, -38, 34, -33.5); c.stroke();
    c.beginPath(); c.moveTo(17, -26.5); c.quadraticCurveTo(25, -26, 31, -24.5); c.stroke();
    c.strokeStyle = U.rgba(C.stripe, 0.8); c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(14, -31.5); c.quadraticCurveTo(24, -32.5, 34, -30); c.stroke();
    var e2 = P.earBack;
    c.save(); c.translate(16, -41); c.rotate(-0.25 - e2 * 0.6 + P.earTwitch);
    blob(c, 0, -2, 4, 5.4, 0, C.light, C.base, C.dark);
    c.fillStyle = '#e9c6a6'; U.ellipse(c, 0.6, -2, 2, 3.2); c.fill();
    c.restore();
    eye(c, 27, -31.5, 3.5, P.blink);
    c.fillStyle = '#4a3226'; U.ellipse(c, 40.2, -28, 1.8, 1.5); c.fill();
    c.strokeStyle = 'rgba(40,30,20,0.5)'; c.lineWidth = 0.5;
    var wg = Math.sin(G.t * 12 + a.ph) * 0.5;
    c.beginPath(); c.moveTo(38, -27); c.lineTo(50, -30 + wg); c.moveTo(38, -26.5); c.lineTo(50, -25 + wg); c.stroke();
    c.restore();
    c.restore();
  }

  function makeHedgeSprite() {
    var kk = G.scale * G.dpr * 1.2;
    var W2 = 80, H2 = 56, ox = 44, oy = 50;
    var cv = U.makeCanvas(W2 * kk, H2 * kk), c = cv.getContext('2d');
    c.setTransform(kk, 0, 0, kk, ox * kk, oy * kk);
    var r = U.rng(99);
    c.fillStyle = '#5e4a3b'; U.ellipse(c, -4, -18, 30, 19); c.fill();
    var passes = [[0, 0.62, '#3e2f24', 1.7], [0.5, 0.85, '#8d7660', 1.3], [0.78, 1, '#f1e6d2', 1.1]];
    var spines = [];
    for (var i = 0; i < 360; i++) {
      var a = Math.PI + 0.08 + r() * (Math.PI - 0.12);
      var rr = 0.35 + Math.sqrt(r()) * 0.68;
      var bx = -4 + Math.cos(a) * 30 * rr, by = -14 + Math.sin(a) * 20 * rr;
      var dir = a - 0.55 + (r() - 0.5) * 0.3;
      var len = 9 + r() * 5;
      spines.push([bx, by, Math.cos(dir), Math.sin(dir), len]);
    }
    spines.sort(function (p, q) { return p[1] - q[1]; });
    passes.forEach(function (ps) {
      c.strokeStyle = ps[2]; c.lineWidth = ps[3]; c.lineCap = 'round';
      c.beginPath();
      spines.forEach(function (s) {
        c.moveTo(s[0] + s[2] * s[4] * ps[0], s[1] + s[3] * s[4] * ps[0]);
        c.lineTo(s[0] + s[2] * s[4] * ps[1], s[1] + s[3] * s[4] * ps[1]);
      });
      c.stroke();
    });
    var g = c.createRadialGradient(-14, -32, 2, -4, -18, 36);
    g.addColorStop(0, 'rgba(255,250,235,0.3)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,20,10,0.25)');
    c.fillStyle = g; U.ellipse(c, -4, -18, 36, 26); c.fill();
    hedgeSprite = { cv: cv, w: W2, h: H2, ox: ox, oy: oy };
    hedgeK = kk;
  }

  function drawHedgehog(c, a, P) {
    if (!hedgeSprite || hedgeK !== G.scale * G.dpr * 1.2) makeHedgeSprite();
    var lp = legPose(P), hf = lp.hf, ff = lp.ff;
    var su = P.sitUp;
    c.fillStyle = '#7a5e4c';
    U.ellipse(c, hf.x * 0.6 + 2, hf.y - 1, 5, 2.6, hf.r); c.fill();
    U.ellipse(c, ff.x * 0.75, ff.y - 1, 4.5, 2.4); c.fill();
    // おなかの毛
    blob(c, 6, -9, 24, 9, 0, '#f6eadb', '#e3d1bb', '#b9a185');
    var sp = hedgeSprite;
    c.save(); c.translate(14, -14); c.rotate(-0.25 * su + P.look); c.translate(-14, 14);
    // 耳（とげのうしろ）
    c.fillStyle = '#c9a99a'; U.ellipse(c, 15, -25, 3.6, 3.2); c.fill();
    c.fillStyle = '#7a5a50'; U.ellipse(c, 15.4, -24.8, 1.8, 1.7); c.fill();
    c.restore();
    // 背中のとげ
    c.drawImage(sp.cv, -sp.ox, -sp.oy, sp.w, sp.h);
    // 顔（とげの前）
    c.save(); c.translate(14, -14); c.rotate(-0.25 * su + P.look); c.translate(-14, 14);
    var sn = Math.sin(G.t * 10 + a.ph) * (a.state === 'wait' ? 0.8 : 0.3);
    var g = c.createLinearGradient(10, -24, 30, -2);
    g.addColorStop(0, '#fbf1e3'); g.addColorStop(0.6, '#e8d7c1'); g.addColorStop(1, '#c2ab90');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(12, -23); c.quadraticCurveTo(26, -22, 38 + sn, -13); c.quadraticCurveTo(28, -3, 9, -3); c.quadraticCurveTo(5, -14, 12, -23); c.closePath(); c.fill();
    // ひたいの とげ
    c.lineCap = 'round';
    c.strokeStyle = '#4a3a2d'; c.lineWidth = 1.5;
    c.beginPath();
    for (var i = 0; i < 7; i++) { var bx = 8 + i * 1.6, by = -24 + i * 1.4; c.moveTo(bx - 4, by - 1); c.lineTo(bx + 3, by + 1.5); }
    c.stroke();
    c.strokeStyle = '#efe4d0'; c.lineWidth = 1.1;
    c.beginPath();
    for (i = 0; i < 7; i++) { var bx2 = 8 + i * 1.6, by2 = -24 + i * 1.4; c.moveTo(bx2 + 1.5, by2 + 0.8); c.lineTo(bx2 + 3.5, by2 + 1.6); }
    c.stroke();
    eye(c, 25.5, -16.5, 2.8, P.blink);
    c.fillStyle = U.ballGrad(c, 38.5 + sn, -13, 3, '#6a5a55', '#1d1714', '#0a0807');
    U.ellipse(c, 38.5 + sn, -13, 3, 2.8); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; U.ellipse(c, 37.6 + sn, -14, 0.9, 0.7); c.fill();
    c.strokeStyle = 'rgba(90,70,60,0.5)'; c.lineWidth = 0.6;
    c.beginPath(); c.moveTo(35, -9.5); c.quadraticCurveTo(32, -8, 29, -8.5); c.stroke();
    c.restore();
  }

  function drawChick(c, a, P) {
    var lp = legPose(P), hf = lp.hf, ff = lp.ff;
    var lx1 = -4 + (P.legs === 'stride' ? Math.sin(P.phase * Math.PI * 2) * 4 : 0), lx2 = 5 - (P.legs === 'stride' ? Math.sin(P.phase * Math.PI * 2) * 4 : 0);
    var tuck = P.legs === 'tuck' ? 5 : 0;
    c.strokeStyle = '#e8932e'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(lx1, -10); c.lineTo(lx1 - 1, -tuck);
    c.moveTo(lx1 - 1, -tuck); c.lineTo(lx1 + 4, -tuck); c.moveTo(lx1 - 1, -tuck); c.lineTo(lx1 - 4, -tuck + 0.5);
    c.moveTo(lx2, -10); c.lineTo(lx2 + 1, -tuck);
    c.moveTo(lx2 + 1, -tuck); c.lineTo(lx2 + 6, -tuck); c.moveTo(lx2 + 1, -tuck); c.lineTo(lx2 - 2, -tuck + 0.5);
    c.stroke();
    var su = P.sitUp;
    // からだ
    blob(c, -2, -21, 18.5, 16.5, 0, '#fff6b8', '#ffd84a', '#d9a51f');
    // うぶ毛
    c.strokeStyle = 'rgba(255,240,170,0.8)'; c.lineWidth = 0.8;
    c.beginPath();
    for (var i = 0; i < 26; i++) {
      var an = Math.PI * 0.9 + i / 25 * Math.PI * 1.3;
      var x = -2 + Math.cos(an) * 18, y = -21 + Math.sin(an) * 16;
      c.moveTo(x, y); c.lineTo(x + Math.cos(an) * 2.6, y + Math.sin(an) * 2.6);
    }
    c.stroke();
    blob(c, -20, -24, 5, 3.6, -0.5, '#fff3a6', '#f6cc3c', '#d9a51f');
    // つばさ
    c.save(); c.translate(-4, -24); c.rotate(-0.35 + P.flap * 0.5);
    blob(c, -3, 2, 9.5, 7, 0, '#ffec8a', '#f2c63a', '#c99419');
    c.restore();
    // 頭
    c.save(); c.translate(10, -32); c.rotate(-0.35 * su + P.look); c.translate(-10, 32);
    blob(c, 12, -36, 11.5, 11, 0, '#fff8c4', '#ffda4e', '#dcaa22');
    c.fillStyle = 'rgba(255,240,170,0.8)';
    U.ellipse(c, 9, -47, 2, 3.4, -0.3); c.fill(); U.ellipse(c, 12, -47.5, 1.6, 3, 0.2); c.fill();
    c.fillStyle = U.ballGrad(c, 25, -36, 4.5, '#ffc46a', '#f39a2b', '#c86d10');
    c.beginPath(); c.moveTo(21, -38.5); c.lineTo(28.5, -35.8); c.lineTo(21, -32.5); c.closePath(); c.fill();
    eye(c, 16.5, -39, 2.4, P.blink);
    c.fillStyle = 'rgba(255,170,120,0.35)'; U.ellipse(c, 15, -33, 3, 1.8); c.fill();
    c.restore();
  }

  function drawOne(c, a) {
    var P = a.pose;
    var s = a.scale * Scene.ds(a.depthY);
    var sy = P.squash, sx = 1 / Math.sqrt(Math.max(0.5, sy));
    c.save();
    c.translate(a.x, a.y - a.lift);
    if (a.facing < 0) c.scale(-1, 1);
    c.rotate(P.tilt);
    c.scale(s * sx, s * sy);
    if (a.sp === 'rabbit') drawRabbit(c, a, P);
    else if (a.sp === 'chipmunk') drawChipmunk(c, a, P);
    else if (a.sp === 'hedgehog') drawHedgehog(c, a, P);
    else drawChick(c, a, P);
    c.restore();
  }

  function shadowOf(c, a) {
    var gy = a.depthY;
    if (a.x > L.pondL + 2 && a.x < L.pondR - 2 && a.state !== 'contact') return;
    if (a.state === 'contact' || (a.state === 'hop' && a.hop && a.hop.band && a.hop.t > a.hop.T * 0.6)) {
      // 台の上：台の影にまかせる
    }
    var h = Math.max(0, gy - (a.y - a.lift));
    var s = a.scale * Scene.ds(gy);
    var k = U.clamp(1 - h / 420, 0.25, 1);
    c.fillStyle = 'rgba(45,40,20,' + (0.26 * k) + ')';
    U.ellipse(c, a.x + 6 + h * 0.12, gy + 3, 34 * s * k, 5.5 * s * k); c.fill();
  }

  function drawShadows(c) {
    friends.forEach(function (a) { shadowOf(c, a); });
    if (current) shadowOf(c, current);
  }
  function drawBackFriends(c) {
    friends.forEach(function (a) { if (a.depthY < L.pathY) drawOne(c, a); });
  }
  function drawMain(c) {
    friends.forEach(function (a) { if (a.depthY >= L.pathY) drawOne(c, a); });
    if (current) drawOne(c, current);
  }

  function drawReflection(c) {
    var a = current;
    if (!a) return;
    if (a.x < L.pondL - 40 || a.x > L.pondR + 40) return;
    c.save();
    c.translate(0, L.waterY * 2); c.scale(1, -1);
    c.globalAlpha = 0.3;
    drawOne(c, a);
    c.restore();
  }

  function rescale(sx, dy) {
    var all = friends.concat(current ? [current] : []);
    all.forEach(function (a) {
      a.x *= sx; a.y += dy; a.prevY += dy;
      a.depthY = a.spot !== null && L.friendSpots[a.spot] ? (a.state === 'sit' || a.state === 'leave' ? L.friendSpots[a.spot].y : a.depthY + dy) : a.depthY + dy;
      if (a.hop) { a.hop.x0 *= sx; a.hop.vx *= sx; a.hop.tx *= sx; a.hop.y0 += dy; a.hop.ty += dy; }
    });
    hedgeSprite = null;
  }

  return {
    update: update, drawShadows: drawShadows, drawBackFriends: drawBackFriends, drawMain: drawMain, drawReflection: drawReflection,
    notifyBand: notifyBand, tapAt: tapAt, rescale: rescale,
    current: function () { return current; }, friends: function () { return friends; },
    _make: make, _drawOne: drawOne,
    stats: function () { return { landings: landings, crossedPond: crossedPond }; }
  };
})();
