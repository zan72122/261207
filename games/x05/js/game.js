'use strict';
// ゲームの進行（状態・ボールのできごと・毎フレームの更新）
const GM = (() => {
  const rooms = [new WORLD.Room(ROOMS.living), new WORLD.Room(ROOMS.hall), new WORLD.Room(ROOMS.bed), new WORLD.Room(ROOMS.kitchen)];
  const living = rooms[0];
  const cards = rooms.slice(1);
  const DIAG = { B: Math.PI / 4, F: -Math.PI / 4 };
  const PAIRS = [[0, 1, 'E'], [0, 2, 'S'], [1, 3, 'S'], [2, 3, 'E']];
  const S = {
    phase: 1, t: 0, zoomT: -1, dark: 1, solved: false,
    slots: [living, null, null, null],
    nextLaunch: 1.4, pawT: -1, launched: false, lastInput: 0, hintNext: 6.0, hint: null,
    needReset: false, finaleDone: false, loops: 0,
    trail: null, trailSweep: 0, trailAlpha: 0, trailT: 0, glowQ: [],
    bridges: {}, drag: null, cardsIn: false, popAt: -1, autoAt: -1, birdNext: 7, autoSolved: false, purrUntil: 0,
  };
  living.slot = 0; living.cx = 0.5; living.cy = 0.5; living.sc = 1; living.cardAmt = 0;
  { const p = living.piece('B'); p.atCenter = true; p.x = 0.5; p.y = 0.5; p.a = DIAG.B; }
  cards.forEach(r => { r.cardAmt = 1; r.cx = 9; r.cy = 9; r.sc = WORLD.CS; });

  function inGrid(c, r) { return c >= 0 && c <= 1 && r >= 0 && r <= 1; }
  function neighbor(room, side) {
    if (!room || room.slot < 0 || !room.def.doors[side]) return null;
    const [dx, dy] = U.DIR[side];
    const c = (room.slot % 2) + dx, r = (room.slot >> 1) + dy;
    if (!inGrid(c, r)) return null;
    const o = S.slots[r * 2 + c];
    if (!o || !o.def.doors[U.OPP[side]]) return null;
    return o;
  }
  const Wi = {
    living: () => living,
    origin: r => WORLD.SLOTS[Math.max(0, r.slot)],
    isPlaced: r => r.slot >= 0,
    neighbor,
    event: onBall,
    rollVol: () => (S.phase === 1 ? 1 : 0.75),
  };
  // ---- 家具を動かす ----
  function animPiece(p, x, y, a, dur) { p.anim = { x0: p.x, y0: p.y, a0: p.a, x, y, a, t: 0, dur }; }
  function placePiece(room, p, toCenter, dur = 0.32) {
    if (toCenter) {
      for (const q of room.pieces) if (q !== p && q.atCenter) { q.atCenter = false; animPiece(q, q.def.park.x, q.def.park.y, q.def.park.a, 0.55); }
      p.atCenter = true; animPiece(p, 0.5, 0.5, DIAG[p.def.type], dur);
    } else {
      p.atCenter = false; animPiece(p, p.def.park.x, p.def.park.y, p.def.park.a, dur + 0.1);
    }
    if (BALL.resting) S.nextLaunch = Math.min(S.nextLaunch, S.t + dur + 0.5);
    changed();
  }
  // 配置を変えたら、もどってくる途中のボールはすぐ出直す
  function changed() {
    S.dirty = true;
    if (BALL.moving && BALL.b.bounces >= 1) { S.quick = true; BALL.poof(); }
  }
  // ---- コマ（カード）を置く ----
  function placeCard(room, i) {
    room.slot = i; S.slots[i] = room; room.drag = false; room.lift = 0;
    room.anim = { from: { x: room.cx, y: room.cy, s: room.sc, a: room.ang, c: room.cardAmt }, to: { x: WORLD.SLOTS[i].x + 0.5, y: WORLD.SLOTS[i].y + 0.5, s: 1, a: 0, c: 0 }, t: 0, dur: 0.24 };
    SND.snap();
    FX.addRipple(WORLD.SLOTS[i].x + 0.5, WORLD.SLOTS[i].y + 0.5, 6);
    if (BALL.resting) S.nextLaunch = Math.min(S.nextLaunch, S.t + 1.0);
    changed();
  }
  function returnCard(room) {
    room.slot = -1; room.drag = false; room.lift = 0;
    const h = room.home;
    room.anim = { from: { x: room.cx, y: room.cy, s: room.sc, a: room.ang, c: room.cardAmt }, to: { x: h.x, y: h.y, s: h.s, a: h.a, c: 1 }, t: 0, dur: 0.42 };
  }
  function pickCard(room) {
    if (room.slot >= 0) { S.slots[room.slot] = null; room.slot = -1; }
    room.drag = true; room.anim = null; room.lift = 1;
    SND.pick();
  }
  function slideInCards() {
    S.cardsIn = true;
    cards.forEach((r, i) => {
      const h = r.home;
      const fx = WORLD.landscape ? h.x + 2.2 : h.x + (i - 1) * 0.4, fy = WORLD.landscape ? h.y + (i - 1) * 0.3 : h.y + 2.0;
      r.cx = fx; r.cy = fy; r.sc = h.s; r.ang = (i - 1) * 0.5 + 0.3;
      r.anim = { from: { x: fx, y: fy, s: h.s, a: r.ang, c: 1 }, to: { x: h.x, y: h.y, s: h.s, a: h.a, c: 1 }, t: -0.22 * i, dur: 1.1, back: true };
    });
    setTimeout(() => SND.pick(), 0); setTimeout(() => SND.pick(), 260); setTimeout(() => SND.pick(), 520);
  }
  // ---- ボールのできごと ----
  function onBall(type, d) {
    if (type === 'deflect') {
      SND.thump(0.9);
      const p = d.type && d.room.piece(d.type); if (p) p.hit = 1;
    } else if (type === 'bounce') {
      SND.knock(Math.min(1, d.speed + 0.2));
      d.room.doorWob[d.side] = 1;
      if (S.dirty) { S.quick = true; BALL.poof(); }
    } else if (type === 'enter') {
      d.glow = Math.max(d.glow, 0.3);
    } else if (type === 'box') {
      onBox(d.visited);
    } else if (type === 'home') {
      S.nextLaunch = S.t + (S.quick ? 0.45 : S.phase === 1 ? 1.4 : 2.0);
      S.quick = false;
      if (S.needReset) {
        S.needReset = false;
        const p = living.piece('F');
        if (p.atCenter) {
          placePiece(living, p, false, 0.9);
          const [x, y] = living.toWorld(0.5, 0.5); FX.addDots(10, x, y, 0.3); SND.sparkle();
        }
        S.nextLaunch = S.t + 2.0;
      }
    }
  }
  function onBox(visited) {
    living.toyJiggle = 1; SND.box();
    const [tx, ty] = living.toWorld(0.5, 0.13);
    FX.addDots(16, tx, ty, 0.45);
    if (S.phase === 1) {
      S.solved = true; S.phase = 'zoom'; S.zoomT = -1.0; S.lastInput = S.t;
      return;
    }
    if (visited.size >= 3) {
      const big = !S.finaleDone; S.finaleDone = true; S.loops++;
      SND.finale(); living.bearPop = 1;
      S.trail = BALL.b.trail.slice(); S.trailSweep = 0; S.trailAlpha = 1; S.trailT = 0;
      const order = ['living', ...visited];
      S.glowQ = order.map((id, i) => ({ room: rooms.find(r => r.def.id === id), at: S.t + 0.3 + i * 0.45 }));
      FX.addBubbles(big ? 28 : 12, -0.05, 0.4, 2.1, 2.2);
      S.popAt = S.t + (big ? 7 : 4.5);
    } else {
      S.popAt = S.t + 1.8;
    }
  }
  // ---- ヒント ----
  function pieceHint(room, p, toCenter) {
    if (!p) return null;
    const to = toCenter ? [0.5, 0.5, DIAG[p.def.type]] : [p.def.park.x, p.def.park.y, p.def.park.a];
    return { kind: 'piece', room, p, from: [p.x, p.y, p.a], to, t: 0, dur: 2.1, reps: 2 };
  }
  function cardHint(card, j) {
    return { kind: 'card', room: card, slot: j, from: [card.cx, card.cy, card.sc, card.ang], to: [WORLD.SLOTS[j].x + 0.5, WORLD.SLOTS[j].y + 0.5, 1, 0], t: 0, dur: 2.1, reps: 2 };
  }
  function wantedSlot() {
    const sim = BALL.simulate();
    if (sim.end !== 'closed') return -1;
    const [dx, dy] = U.DIR[sim.side];
    const c = (sim.room.slot % 2) + dx, r = (sim.room.slot >> 1) + dy;
    if (inGrid(c, r) && !S.slots[r * 2 + c]) return r * 2 + c;
    return -1;
  }
  function computeHint() {
    if (S.phase === 1) { const p = living.piece('F'); return p.atCenter ? null : pieceHint(living, p, true); }
    if (S.phase !== 2) return null;
    const sim = BALL.simulate();
    if (sim.end === 'box') {
      if (sim.visited.size >= 3) return null;
      return pieceHint(living, living.pieces.find(q => q.atCenter), false);
    }
    if (sim.end !== 'closed') return null;
    const room = sim.room, col = room.slot % 2, row = room.slot >> 1;
    const [dx, dy] = U.DIR[sim.side];
    if (inGrid(col + dx, row + dy)) {
      const j = (row + dy) * 2 + col + dx;
      if (!S.slots[j]) { const card = cards.find(q => q.slot < 0 && !q.drag); if (card) return cardHint(card, j); }
      return null;
    }
    const ins = U.SIDES.filter(sd => inGrid(col + U.DIR[sd][0], row + U.DIR[sd][1]));
    const target = ins.find(sd => sd !== sim.inSide);
    if (!target) return null;
    const need = BALL.stateFor(sim.inSide, target);
    if (!need) return pieceHint(room, room.pieces.find(q => q.atCenter), false);
    return pieceHint(room, room.piece(need), true);
  }
  function showHint() { const h = computeHint(); if (h) S.hint = h; return !!h; }
  function autoSolve() {
    S.autoSolved = true;
    const p = living.piece('F');
    if (p.atCenter) return;
    S.hint = pieceHint(living, p, true); S.hint.reps = 1; S.hint.dur = 1.8; S.hint.auto = true;
    S.autoAt = S.t + 0.45; S.nextLaunch = S.t + 99;
  }
  // ---- 毎フレーム ----
  function update(dt) {
    S.t += dt;
    const cam = WORLD.cam;
    if (S.phase === 'zoom') {
      S.zoomT += dt;
      const D = 3.3;
      if (S.zoomT >= 0 && !S.whooshed) { S.whooshed = true; SND.whoosh(); }
      const e = U.ease(U.clamp(S.zoomT / D, 0, 1));
      const a = WORLD.camFor(1), b = WORLD.camFor(2);
      // リビングの絵が画面上でなめらかに縮むように
      const VW = WORLD.VW, VH = WORLD.VH;
      const sa = a.s, sb = b.s;
      const xa = (0 - a.x) * sa + VW / 2, ya = (0 - a.y) * sa + VH / 2;
      const xb = (0 - b.x) * sb + VW / 2, yb = (0 - b.y) * sb + VH / 2;
      const s = Math.exp(U.lerp(Math.log(sa), Math.log(sb), e));
      const f = (sa - s) / Math.max(1e-6, sa - sb);
      const x0 = U.lerp(xa, xb, f), y0 = U.lerp(ya, yb, f);
      cam.s = s; cam.x = -(x0 - VW / 2) / s; cam.y = -(y0 - VH / 2) / s;
      S.dark = 1 - U.smooth(U.clamp((S.zoomT - 0.1) / 2.3, 0, 1));
      if (S.zoomT > 1.6 && !S.cardsIn) slideInCards();
      if (S.zoomT >= D) {
        S.phase = 2; S.dark = 0; S.popAt = S.t + 0.6; S.needReset = true;
        S.hintNext = S.t + 8; S.lastInput = S.t;
      }
    } else if (S.phase === 1) {
      Object.assign(cam, WORLD.camFor(1));
    } else {
      // 全部ならんだら絵本だけを映す
      const all = cards.every(r => r.slot >= 0 || r.drag);
      S.bookOnly = all;
      const tg = WORLD.camFor(2, all), k = Math.min(1, dt * 1.6);
      cam.s = Math.exp(U.lerp(Math.log(cam.s), Math.log(tg.s), k)); cam.x = U.lerp(cam.x, tg.x, k); cam.y = U.lerp(cam.y, tg.y, k);
    }
    // ねこがボールをおす
    if ((S.phase === 1 || S.phase === 2) && BALL.resting && S.pawT < 0 && S.t >= S.nextLaunch && !(S.drag && S.drag.kind === 'card')) { S.pawT = 0; S.launched = false; }
    if (S.pawT >= 0) {
      S.pawT += dt;
      living.paw = Math.sin(U.clamp(S.pawT / 0.42, 0, 1) * Math.PI);
      if (S.pawT > 0.21 && !S.launched) { S.launched = true; if (BALL.launch()) { SND.pon(); S.dirty = false; } }
      if (S.pawT > 0.42) { S.pawT = -1; living.paw = 0; }
    }
    const moving = BALL.b.mode === 'roll' || BALL.b.mode === 'gutter' || S.pawT >= 0;
    living.catAwake = U.lerp(living.catAwake, moving ? 1 : 0, Math.min(1, dt * 3));
    if (S.popAt > 0 && S.t >= S.popAt && BALL.b.mode === 'inbox' && S.phase === 2) { S.popAt = -1; BALL.popFromBox(); }
    BALL.update(dt);
    // ヒントと自動のたすけ
    if (S.phase === 1) {
      if (!S.drag && !S.hint && S.t - S.lastInput > 4 && S.t > S.hintNext) { showHint(); S.hintNext = S.t + 7.5; }
      if (S.t > 30 && !S.autoSolved && !S.drag && BALL.resting && S.pawT < 0) autoSolve();
      if (S.autoAt > 0 && S.t >= S.autoAt) {
        S.autoAt = -1;
        const p = living.piece('F');
        if (!p.atCenter && !p.drag) { placePiece(living, p, true, 0.9); SND.place(); }
        S.nextLaunch = S.t + 1.3;
      }
      const p = living.piece('F');
      const ph = S.t % 4.5;
      p.hop = !p.atCenter && !p.drag && ph < 0.45 && S.t > 2.5 ? ph / 0.45 : 0;
    } else if (S.phase === 2) {
      if (!S.drag && !S.hint && S.t - S.lastInput > 8 && S.t > S.hintNext) S.hintNext = S.t + (showHint() ? 8 : 2);
    }
    if (S.hint) { S.hint.t += dt; if (S.hint.t > S.hint.dur * S.hint.reps) S.hint = null; }
    // 部屋・家具・とびら
    for (const r of rooms) {
      if (r.anim) {
        const A = r.anim; A.t += dt;
        if (A.t >= 0) {
          const k = U.clamp(A.t / A.dur, 0, 1), e = A.back ? U.easeOutBack(k) : U.easeOut(k);
          r.cx = U.lerp(A.from.x, A.to.x, e); r.cy = U.lerp(A.from.y, A.to.y, e);
          r.sc = U.lerp(A.from.s, A.to.s, U.easeOut(k)); r.ang = U.lerp(A.from.a, A.to.a, e); r.cardAmt = U.lerp(A.from.c, A.to.c, U.easeOut(k));
          if (k >= 1) r.anim = null;
        }
      } else if (r !== living && r.slot < 0 && !r.drag && S.cardsIn) {
        const i = cards.indexOf(r), h = r.home;
        r.cx = h.x; r.cy = h.y + Math.sin(S.t * 1.1 + i * 2) * 0.008; r.sc = h.s; r.ang = h.a + Math.sin(S.t * 0.7 + i) * 0.012; r.cardAmt = 1;
      }
      for (const p of r.pieces) {
        if (p.anim) {
          const A = p.anim; A.t += dt; const k = U.clamp(A.t / A.dur, 0, 1), e = U.easeOut(k);
          p.x = U.lerp(A.x0, A.x, e); p.y = U.lerp(A.y0, A.y, e); p.a = U.angLerp(A.a0, A.a, e);
          p.lift = Math.max(p.lift, Math.sin(k * Math.PI) * 0.5);
          if (k >= 1) { p.anim = null; }
        }
        p.lift = p.drag ? U.lerp(p.lift, 1, Math.min(1, dt * 10)) : Math.max(0, p.lift - dt * 3);
        p.hit = Math.max(0, p.hit - dt * 2.2);
      }
      for (const sd of U.SIDES) {
        if (!r.def.doors[sd]) continue;
        const tgt = neighbor(r, sd) ? 1 : 0, cur = r.doorOpen[sd];
        r.doorOpen[sd] = tgt > cur ? Math.min(1, cur + dt * 2.4) : Math.max(0, cur - dt * 3);
        r.doorWob[sd] = Math.max(0, r.doorWob[sd] - dt * 3);
      }
      r.toyJiggle = Math.max(0, (r.toyJiggle || 0) - dt * 1.4);
      r.bearPop = Math.max(0, (r.bearPop || 0) - dt * 0.5);
      r.glow = Math.max(0, r.glow - dt * 0.6);
      r.audible = r.slot >= 0 && S.phase === 2;
    }
    for (const [a, b, sd] of PAIRS) {
      const key = a + '' + b;
      const br = S.bridges[key] || (S.bridges[key] = { amt: 0, glow: 0, on: false });
      const A = S.slots[a], B = S.slots[b];
      const on = !!(A && B && neighbor(A, sd) === B);
      if (on && !br.on) {
        br.glow = 1; SND.slide(); SND.link();
        const sa = WORLD.SLOTS[a]; const [mx, my] = sd === 'E' ? [sa.x + 1 + K.GUT / 2, sa.y + 0.5] : [sa.x + 0.5, sa.y + 1 + K.GUT / 2];
        FX.addDots(12, mx, my, 0.35);
      }
      br.on = on;
      br.amt = on ? Math.min(1, br.amt + dt * 2.2) : Math.max(0, br.amt - dt * 4);
      br.glow = Math.max(0, br.glow - dt * 0.7);
    }
    // 一周の光
    if (S.trail) {
      S.trailT += dt; S.trailSweep = Math.min(1, S.trailT / 2.6);
      if (S.trailT > 5) S.trailAlpha = Math.max(0, 1 - (S.trailT - 5) / 4);
      if (S.trailAlpha <= 0) S.trail = null;
    }
    for (let i = S.glowQ.length - 1; i >= 0; i--) {
      const q = S.glowQ[i];
      if (S.t >= q.at) { q.room.glow = 1; SND.sparkle(); const [x, y] = q.room.toWorld(0.5, 0.5); FX.addDots(14, x, y, 0.6); S.glowQ.splice(i, 1); }
    }
    if (S.t > S.purrUntil) SND.purr(false);
    if (S.t > S.birdNext) { S.birdNext = S.t + 9 + Math.random() * 16; if (S.phase !== 'zoom') SND.bird(); }
    FX.update(dt);
  }
  return { rooms, living, cards, S, DIAG, PAIRS, Wi, neighbor, placePiece, placeCard, returnCard, pickCard, slideInCards, computeHint, showHint, wantedSlot, update };
})();
