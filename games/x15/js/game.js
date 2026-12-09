'use strict';
// Game flow: pull the board together ("せーの"), release the water, then play by the new pond.
(function () {
  const X = window.X,
    W = X.W,
    S = X.S;
  const P = X.Props,
    B = X.Board,
    RP = X.Rope,
    AN = X.Animals;
  const Game = (X.Game = {});
  let G;

  const ROPE_END = [1400, 806, 18];
  const st = {
    heave: null,
    queue: 0,
    heaves: 0,
    lastInput: 0,
    drag: null,
    dragLean: 0,
    endOff: [0, 0],
    hintT: 0,
    hint: { a: 0, x: 0, y: 0, press: 0, lean: 0, off: [0, 0] },
    released: false,
    relT: 0,
    ducksIn: false,
    flies: 0,
    leakT: 0,
    flowLevel: 0,
    pondHint: 0,
    shore: null,
    sprayAcc: 0,
  };
  Game.st = st;
  let dog, cat, rab, animals;

  Game.init = function () {
    G = X.G;
    G.pellets = [];
    P.init();
    P.onResize(G.cam);
    X.Fish.init();
    dog = AN.make('dog', 1066, 618);
    cat = AN.make('cat', 1202, 690);
    rab = AN.make('rabbit', 1318, 752);
    animals = [dog, cat, rab];
    for (const a of animals) {
      a.lean = 0.25;
      a.hold = true;
      a.state = 'pull';
    }
    // estimate mouth points for the first rope layout
    dog._mouth = [52, -58];
    cat._mouth = [36, -26];
    rab._mouth = [28, -30];
    RP.init([
      { ref: 'board', p: B.handle() },
      { ref: 'dog', p: AN.mouthWorld(dog) },
      { ref: 'cat', p: AN.mouthWorld(cat) },
      { ref: 'rabbit', p: AN.mouthWorld(rab) },
      { ref: 'end', p: ROPE_END },
    ]);
    P.addButterfly(420, 560);
    P.addButterfly(1250, 420);
    st.lastInput = 0;
    if (X.Q.auto) st.autoAt = parseFloat(X.Q.auto);
  };

  function anchor(ref) {
    if (ref === 'board') return B.handle();
    if (ref === 'end') {
      const o = st.drag ? st.endOff : st.hint.off;
      return [ROPE_END[0] + o[0], ROPE_END[1] + o[1], ROPE_END[2]];
    }
    const a = ref === 'dog' ? dog : ref === 'cat' ? cat : rab;
    return AN.mouthWorld(a);
  }

  // ---------------- heave ("せーの") ----------------
  function heaveCurve(t) {
    // returns lean offset; negative = leaning in toward the board ("せー"), positive = pulling ("の!")
    if (t < 0.22) return -0.25 * Math.sin((t / 0.22) * Math.PI * 0.5);
    if (t < 0.44) return -0.25 + 0.08 * Math.sin(((t - 0.22) / 0.22) * Math.PI);
    if (t < 0.64) return -0.25 + 1.35 * X.easeOut((t - 0.44) / 0.2);
    if (t < 1.2) return X.lerp(1.1, 0.3, X.easeInOut((t - 0.64) / 0.56));
    return 0.3;
  }
  function startHeave() {
    st.heave = { t: 0, yanked: false, bob1: false };
  }
  function queueHeave() {
    if (st.released) return;
    if (!st.heave) startHeave();
    else if (st.queue < 1) st.queue++;
  }

  function updateHeave(dt) {
    const h = st.heave;
    if (!h) return 0;
    h.t += dt;
    if (!h.bob1 && h.t > 0.02) {
      h.bob1 = true;
      if (X.Audio) X.Audio.creak(0.35);
    }
    if (!h.yanked && h.t > 0.5) {
      h.yanked = true;
      st.heaves++;
      B.shake = 1;
      B.lift = 0.6 + st.heaves * 0.25;
      B.tilt = Math.min(0.6, st.heaves * 0.22);
      if (X.Audio) X.Audio.creak(1);
      st.leakT = 0.9;
      // spray from the gap under the board
      for (let i = 0; i < 10 + st.heaves * 10; i++)
        P.drop(W.board.x + X.R(-40, 40), W.board.y + 10, X.R(2, 8), X.R(-40, 40), X.R(60, 180), X.R(30, 140), X.R(1.2, 2.4), 'drop');
      for (const a of animals) a.ear = 3;
      if (st.heaves >= 3) release();
    }
    if (h.t > 1.25) {
      st.heave = null;
      if (st.queue > 0 && !st.released) {
        st.queue--;
        startHeave();
      }
    }
    return heaveCurve(h.t);
  }

  // ---------------- release ----------------
  function release() {
    if (st.released) return;
    st.released = true;
    st.relT = G.t;
    G.phase = 'release';
    S.released = true;
    S.applyBoard(-99);
    B.release();
    X.Fish.release();
    if (X.Audio) {
      X.Audio.pop();
      X.Audio.gush();
    }
    // spray + mist
    for (let i = 0; i < 70; i++)
      P.drop(W.board.x + X.R(-60, 60), W.board.y + X.R(-6, 8), X.R(4, 30), X.R(-90, 90), X.R(40, 260), X.R(80, 320), X.R(1.4, 3.2), 'drop');
    for (let i = 0; i < 14; i++) P.drop(W.board.x + X.R(-50, 50), W.board.y + X.R(0, 40), X.R(10, 30), X.R(-30, 30), X.R(20, 80), X.R(10, 40), X.R(30, 60), 'mist');
    // everybody lets go and tumbles back
    for (const a of animals) {
      a.hold = false;
      a.state = 'fall';
      a.stT = 0;
      a.vz = 260 + Math.random() * 80;
      a.z = 0.1;
      a.tumbleX = (a.kind === 'dog' ? 55 : a.kind === 'cat' ? 125 : 110) + Math.random() * 20;
      a.tumbleY = a.kind === 'cat' ? 40 : a.kind === 'rabbit' ? 30 : 0;
    }
    RP.pins = RP.pins.filter((p) => p.ref === 'board');
    st.queue = 0;
  }

  // ---------------- input ----------------
  Game.pointerDown = function (x, y, id) {
    st.lastInput = G.t;
    st.hint.a = 0;
    if (!st.released) {
      st.drag = { id, x0: x, y0: y, acc: 0, heaved: false };
      st.endOff = [0, 0];
      const d = S.depthAt(x, y);
      if (d > 0.1) {
        G.addRipple(x, y, 0.8);
        X.Fish.scare(x, y, 90);
      }
    } else {
      st.drag = { id, x0: x, y0: y, acc: 0, wake: 0 };
    }
  };
  Game.pointerMove = function (x, y, dd, p, id) {
    st.lastInput = G.t;
    const dr = st.drag;
    if (!dr || dr.id !== id) return;
    dr.acc += dd;
    if (!st.released) {
      // the rope end follows the finger (any direction pulls)
      let ox = x - dr.x0,
        oy = y - dr.y0;
      const m = Math.hypot(ox, oy);
      const lim = 120;
      if (m > lim) {
        ox *= lim / m;
        oy *= lim / m;
      }
      st.endOff = [Math.max(-20, ox * 0.8 + Math.abs(oy) * 0.3), oy * 0.5];
      st.dragLean = Math.min(0.85, m / 140);
      if (dr.acc > 110) {
        dr.acc = 0;
        dr.heaved = true;
        queueHeave();
      }
    } else {
      // wakes in the water
      dr.wake += dd;
      if (dr.wake > 26 && S.depthAt(x, y) > 0.08) {
        dr.wake = 0;
        G.addRipple(x, y, 0.55);
        S.bump(x, y, 0.06);
        X.Fish.scare(x, y, 60);
        if (Math.random() < 0.3 && X.Audio) X.Audio.plop(0.15, 0.8);
      }
    }
  };
  Game.pointerUp = function (x, y, isTap, p, id) {
    st.lastInput = G.t;
    const dr = st.drag;
    if (dr && dr.id === id) {
      st.drag = null;
      st.dragLean = 0;
      st.endOff = [0, 0];
      if (!st.released) {
        if (isTap || (!dr.heaved && p.moved > 10)) queueHeave();
        return;
      }
    }
    if (st.released && isTap) tapAfter(x, y);
  };

  function tapAfter(x, y) {
    if (X.Ducks.tap(x, y)) return;
    // animals
    for (const a of animals) {
      const hx = a.x + a.face * 20 * a.sc,
        hy = a.y - 30 * a.sc - a.z;
      if (Math.hypot(x - hx, (y - hy) * 0.9) < 50 * a.sc) {
        animalTap(a);
        return;
      }
    }
    const d = S.depthAt(x, y);
    if (d > 0.06) {
      // a pinch of fish food
      const n = 4 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++)
        G.pellets.push({ x: x + X.R(-14, 14), y: y + X.R(-8, 8), z: 26 + X.R(0, 10), vz: X.R(-20, 40), state: 'fall', t: 0, ph: Math.random() * 6, first: i === 0 });
      G.addRipple(x, y, 0.5);
      X.Fish.scare(x, y, 30);
      if (G.pellets.length > 60) G.pellets.splice(0, G.pellets.length - 60);
    } else {
      for (let i = 0; i < 8; i++) P.drop(x + X.R(-8, 8), y, 2, X.R(-50, 50), X.R(-10, 10), X.R(60, 160), 1, 'grass');
      // the dog trots over if the way is dry
      if (dog.state === 'idle' || dog.state === 'drink' || dog.state === 'sit') {
        let dry = true;
        for (let s = 0; s <= 1; s += 0.1) if (S.depthAt(X.lerp(dog.x, x, s), X.lerp(dog.y, y, s)) > 0.05) dry = false;
        if (dry && Math.hypot(x - dog.x, y - dog.y) > 30) {
          dog.state = 'walkTo';
          dog.target = [x + (x > dog.x ? -30 : 30), y];
          dog.next = 'sit';
        }
      }
      for (const a of animals) a.ear = 2;
    }
  }
  function animalTap(a) {
    if (a.z > 0) return;
    if (a.kind === 'dog') {
      a.vz = 360;
      a.z = 0.1;
      a.wag = 1;
      a.tongue = 1;
      a.excite = 2.5;
      if (X.Audio) X.Audio.pant();
    } else if (a.kind === 'cat') {
      a.vz = 200;
      a.z = 0.1;
      a.ear = 4;
      a.wag = 1;
      a.groom = 0;
    } else {
      a.vz = 330;
      a.z = 0.1;
      a.spinV = (Math.random() < 0.5 ? -1 : 1) * 7;
      if (X.Audio) X.Audio.hop();
    }
  }

  // ---------------- per-frame ----------------
  function findShore() {
    // a dry spot just right of the water for the dog to drink
    for (let x = 1060; x > 820; x -= 4) {
      const y = 700;
      if (S.depthAt(x - 26, y) > 0.08) return [x + 22, y];
    }
    return null;
  }

  function updateAnimalsPull(dt, lean) {
    const lags = [0, 0.06, 0.11];
    animals.forEach((a, i) => {
      a.leanHist = a.leanHist || [];
      a.leanHist.push(lean);
      if (a.leanHist.length > 12) a.leanHist.shift();
      const k = Math.max(0, a.leanHist.length - 1 - Math.round(lags[i] * 60));
      const target = a.leanHist[k];
      a.lean += (target - a.lean) * Math.min(1, dt * 14);
      a.wag = 0.35 + Math.max(0, a.lean - 0.6) * 0.5;
      a.ear = Math.max(0, a.ear - dt * 6);
    });
  }

  function updateAnimalsAfter(dt) {
    const rt = G.t - st.relT;
    for (const a of animals) {
      a.stT = (a.stT || 0) + dt;
      a.ear = Math.max(0, a.ear - dt * 5);
      if (a.spinV) {
        a.spin += a.spinV * dt;
        if (a.z <= 0) {
          a.spin = 0;
          a.spinV = 0;
        }
      }
      if (a.excite > 0) {
        a.excite -= dt;
        if (a.excite <= 0) a.tongue = 0.4;
      }
      if (a.state === 'fall') {
        a.lean += (0 - a.lean) * Math.min(1, dt * 8);
        a.fall = Math.min(1, a.fall + dt * 6);
        if (a.z > 0) {
          a.x += a.tumbleX * dt;
          a.y += a.tumbleY * dt;
        }
        if (a.stT > 1.3) {
          a.state = 'up';
          a.stT = 0;
        }
      } else if (a.state === 'up') {
        a.fall = Math.max(0, a.fall - dt * 2.5);
        a.sit = Math.max(0, a.sit - dt * 2);
        if (a.stT > 0.7) {
          a.state = 'joy';
          a.stT = 0;
          a.wag = 1;
          if (a.kind === 'dog') {
            a.tongue = 1;
            a.vz = 300;
            a.z = 0.1;
            if (X.Audio) X.Audio.pant();
          } else if (a.kind === 'rabbit') {
            a.vz = 340;
            a.z = 0.1;
            a.spinV = 8;
          } else {
            a.vz = 160;
            a.z = 0.1;
          }
        }
      } else if (a.state === 'joy') {
        if (a.kind === 'dog' && a.stT > 0.9 && a.stT < 1.0 && a.z <= 0) {
          a.vz = 280;
          a.z = 0.1;
        }
        if (a.stT > 2.2) {
          a.stT = 0;
          if (a.kind === 'dog') {
            a.state = 'wait';
          } else if (a.kind === 'cat') {
            a.state = 'sitC';
          } else a.state = 'hopAround';
        }
      } else if (a.kind === 'dog') {
        dogBrain(a, dt, rt);
      } else if (a.kind === 'cat') {
        catBrain(a, dt);
      } else {
        rabbitBrain(a, dt);
      }
      a.wag = Math.max(0.25, a.wag - dt * 0.15);
    }
  }

  function walkTo(a, tx, ty, sp, dt) {
    const dx = tx - a.x,
      dy = ty - a.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) {
      a.walking = Math.max(0, a.walking - dt * 5);
      return true;
    }
    a.walking = Math.min(1, a.walking + dt * 5);
    a.x += (dx / d) * sp * dt;
    a.y += (dy / d) * sp * dt;
    if (Math.abs(dx) > 3) a.face = dx < 0 ? -1 : 1;
    a.walk += dt * sp * 0.13;
    a.sit = Math.max(0, a.sit - dt * 4);
    return false;
  }

  function dogBrain(a, dt, rt) {
    // never stand in the water: step out to the dry side
    if (a.state !== 'walkTo' && a.z <= 0 && S.depthAt(a.x, a.y) > 0.04) {
      a.state = 'walkTo';
      a.target = [a.x + 60, a.y - 10];
      a.next = 'sit';
    }
    if (a.state === 'wait') {
      a.sit = Math.min(1, a.sit + dt * 2);
      if (rt > 9 && S.vLower > S.vTarget * 0.85) {
        st.shore = findShore();
        if (st.shore) {
          a.state = 'walkTo';
          a.target = st.shore;
          a.next = 'drink';
        }
      }
    } else if (a.state === 'walkTo') {
      a.lap = 0;
      if (walkTo(a, a.target[0], a.target[1], 85, dt)) {
        a.state = a.next || 'sit';
        a.stT = 0;
        a.face = -1;
      }
    } else if (a.state === 'drink') {
      a.walking = Math.max(0, a.walking - dt * 5);
      a.lap = 1;
      a.tongue = 0;
      if (Math.random() < dt * 3) {
        const m = AN.mouthWorld(a);
        if (S.depthAt(m[0] - 12, m[1]) > 0.04) G.addRipple(m[0] - 12, m[1], 0.25);
      }
      if (a.stT > 3.5) {
        a.state = 'sit';
        a.stT = 0;
        a.lap = 0;
      }
    } else if (a.state === 'sit') {
      a.walking = Math.max(0, a.walking - dt * 5);
      a.sit = Math.min(1, a.sit + dt * 2);
      a.tongue = a.excite > 0 ? 1 : 0.6;
      a.head = Math.sin(G.t * 0.7) * 0.12;
      if (a.stT > 7) {
        a.stT = 0;
        const s = S.vLower > S.vTarget * 0.85 ? findShore() : null;
        if (s && Math.hypot(s[0] - a.x, s[1] - a.y) < 400) {
          a.state = 'walkTo';
          a.target = s;
          a.next = 'drink';
        } else a.stT = 0;
      }
    }
  }
  function catBrain(a, dt) {
    a.sit = Math.min(1, a.sit + dt * 2);
    a.fall = Math.max(0, a.fall - dt * 3);
    if (a.stT > 3 && a.groom === 0 && Math.random() < dt * 0.4) {
      a.groom = 1;
      a.stT = 0;
    }
    if (a.groom > 0 && a.stT > 2.6) {
      a.groom = 0;
      a.stT = 0;
    }
    a.head = a.groom ? 0 : Math.sin(G.t * 0.5) * 0.1;
  }
  function rabbitBrain(a, dt) {
    a.sit = 0;
    a.fall = Math.max(0, a.fall - dt * 3);
    if (a.z <= 0) {
      a.hopWait = (a.hopWait || 1) - dt;
      if (a.hopWait <= 0) {
        // pick a dry spot nearby
        let tx = a.x,
          ty = a.y;
        for (let i = 0; i < 10; i++) {
          const nx = X.clamp(a.x + X.R(-90, 90), 1140, 1500),
            ny = X.clamp(a.y + X.R(-40, 40), 620, 880);
          let near = false;
          for (const o of animals) if (o !== a && Math.abs(o.x - nx) < 95 && Math.abs(o.y - ny) < 55) near = true;
          if (!near && S.depthAt(nx, ny) < 0.01 && S.depthAt(nx - 30, ny) < 0.01) {
            tx = nx;
            ty = ny;
            break;
          }
        }
        a.hop = [tx, ty];
        a.vz = 220;
        a.z = 0.1;
        a.face = tx < a.x ? -1 : 1;
        a.hopWait = 1.2 + Math.random() * 3;
        if (Math.random() < 0.4) a.hopWait += 3;
      }
    } else if (a.hop) {
      const dx = a.hop[0] - a.x,
        dy = a.hop[1] - a.y;
      a.x += dx * Math.min(1, dt * 3);
      a.y += dy * Math.min(1, dt * 3);
    }
  }

  function updatePellets(dt) {
    const v = [0, 0];
    for (let i = G.pellets.length - 1; i >= 0; i--) {
      const p = G.pellets[i];
      p.t += dt;
      if (p.state === 'fall') {
        p.vz -= 520 * dt;
        p.z += p.vz * dt;
        if (p.z <= 0) {
          p.z = 0;
          if (S.depthAt(p.x, p.y) > 0.05) {
            p.state = 'float';
            G.addRipple(p.x, p.y, 0.3);
            if (p.first && X.Audio) X.Audio.plop(0.35, 1.3);
          } else p.state = 'land';
        }
      } else if (p.state === 'float') {
        S.velAt(p.x, p.y, v);
        p.x += v[0] * dt * 0.3;
        p.y += v[1] * dt * 0.3;
        if (p.t > 40) p.state = 'eaten';
      } else if (p.state === 'land' && p.t > 4) p.state = 'eaten';
      if (p.state === 'eaten') G.pellets.splice(i, 1);
    }
  }

  // flow strength in the trench, for sound and spray
  function measureFlow() {
    let s = 0;
    const v = [0, 0];
    for (const [x, y] of [
      [804, 470],
      [790, 522],
      [760, 576],
    ]) {
      const d = S.depthAt(x, y);
      S.velAt(x, y, v);
      s += Math.min(1, d) * Math.hypot(v[0], v[1]);
    }
    return Math.min(1, s / 900);
  }

  function updateHint(dt) {
    const h = st.hint;
    const idle = G.t - st.lastInput;
    if (!st.released) {
      if (idle > 3 && !st.heave && !st.drag) {
        st.hintT += dt;
        const c = st.hintT % 3.4;
        const e = ROPE_END;
        // hand appears at the rope end, presses, pulls right and down
        h.a = c < 0.3 ? c / 0.3 : c < 2.6 ? 1 : Math.max(0, 1 - (c - 2.6) / 0.4);
        h.press = c < 0.5 ? 0 : c < 0.7 ? (c - 0.5) / 0.2 : c < 2.1 ? 1 : Math.max(0, 1 - (c - 2.1) / 0.2);
        const pull = c < 0.7 ? 0 : c < 1.9 ? X.easeInOut((c - 0.7) / 1.2) : c < 2.2 ? 1 : Math.max(0, 1 - (c - 2.2) / 0.3);
        h.off = [pull * 56, pull * 34];
        h.lean = pull * 0.5;
        h.x = e[0] + h.off[0];
        h.y = e[1] - e[2] + h.off[1];
      } else {
        st.hintT = 0;
        h.a = Math.max(0, h.a - dt * 4);
        h.lean = 0;
        h.off = [0, 0];
      }
    } else {
      h.lean = 0;
      h.off = [0, 0];
      if (G.phase === 'pond' && idle > 15 && G.t - st.relT > 16) {
        st.hintT += dt;
        const c = st.hintT % 6;
        h.a = c < 0.3 ? c / 0.3 : c < 1.4 ? 1 : Math.max(0, 1 - (c - 1.4) / 0.4);
        h.press = c < 0.5 ? 0 : c < 0.75 ? (c - 0.5) / 0.25 : Math.max(0, 1 - (c - 0.75) / 0.3);
        h.x = W.hollow.cx - 40;
        h.y = W.hollow.cy - 10;
      } else {
        st.hintT = 0;
        h.a = Math.max(0, h.a - dt * 4);
      }
    }
  }

  Game.update = function (dt) {
    updateHint(dt);
    if (!st.released) {
      // fallback: the friends start pulling by themselves
      const autoAt = st.autoAt !== undefined ? st.autoAt : 30;
      if (G.t > autoAt && !st.heave && !st.drag) queueHeave();
      const hc = updateHeave(dt);
      const base = 0.25 + Math.sin(G.t * 1.7) * 0.03;
      const lean = Math.max(base + (st.heave ? hc : 0), st.dragLean, st.hint.lean + base);
      updateAnimalsPull(dt, lean);
      // leaking under the board
      st.leakT = Math.max(0, st.leakT - dt);
      S.leak = st.leakT > 0 ? 1.2 + st.heaves * 0.8 : st.heaves >= 2 ? 0.12 : 0;
      if (st.heaves >= 2 && Math.random() < dt * 6) P.drop(W.board.x + X.R(-16, 16), W.board.y + 10, 2, X.R(-10, 10), X.R(30, 70), X.R(10, 40), 1.2, 'drop');
    } else {
      updateAnimalsAfter(dt);
      const rt = G.t - st.relT;
      if (rt > 4 && G.phase === 'release') G.phase = 'pond';
      // turbidity: muddy rush, then it settles
      if (rt < 1.2) G.turb = X.lerp(G.turb, 1, Math.min(1, dt * 4));
      else G.turb += (0.16 - G.turb) * Math.min(1, dt / 11);
      // top up the pond with the hose until it is full
      S.hoseBoost = rt > 3 && S.vLower < S.vTarget * 0.97 ? 7 : 0;
      if (!st.ducksIn && rt > 5 && S.vLower > S.vTarget * 0.45) {
        st.ducksIn = true;
        X.Ducks.spawn(G.cam);
        if (X.Audio) X.Audio.quack();
      }
      if (st.flies < 1 && rt > 10) {
        st.flies = 1;
        P.addDragonfly(G.cam.vx0 + G.cam.vw + 30, 300);
      }
      if (st.flies < 2 && rt > 18) {
        st.flies = 2;
        P.addDragonfly(G.cam.vx0 - 30, 500);
      }
      // spray where the rush hits the lower garden
      const fl = measureFlow();
      st.sprayAcc += dt * fl * 60;
      while (st.sprayAcc > 1) {
        st.sprayAcc -= 1;
        const pick = Math.random();
        const [x, y] = pick < 0.5 ? [X.R(770, 815), X.R(500, 530)] : [X.R(730, 790), X.R(560, 600)];
        if (S.depthAt(x, y) > 0.1) P.drop(x, y, 3, X.R(-60, 40), X.R(-10, 60), X.R(60, 190), X.R(1, 2.4), 'drop');
      }
    }
    // gentle surface life
    if (Math.random() < dt * 1.3) G.addRipple(W.hoseHit.x + X.R(-4, 4), W.hoseHit.y + X.R(-2, 2), 0.35);
    if (st.released && Math.random() < dt * 0.25) {
      // a fish nibbles at the surface
      const f = X.pick(X.Fish.list);
      if (f && f.mode === 'swim' && S.depthAt(f.x, f.y) > 0.3) G.addRipple(f.x, f.y, 0.2);
    }
    st.flowLevel = st.released ? measureFlow() : 0;
    if (X.Audio) X.Audio.update(st.flowLevel * 1.2 + (st.released ? 0.05 : 0), dt);

    for (const a of animals) AN.tick(a, dt);
    B.update(dt, G);
    RP.update(Math.min(dt, 1 / 30), anchor);
    X.Fish.update(dt, G);
    X.Ducks.update(dt, G);
    P.updateParts(dt, G);
    P.updateBugs(dt, G);
    updatePellets(dt);
  };

  // ---------------- drawing ----------------
  Game.drawOverlay = function (ctx) {
    const t = G.t;
    P.drawTreeShade(ctx, t);
    P.drawHoseStream(ctx, t);
    P.drawTulips(ctx, t);
    P.drawBugShadows(ctx);
    if (B.state === 'set') B.draw(ctx);
    RP.drawShadow(ctx);
    // sorted actors
    const items = [];
    for (const a of animals) items.push({ y: a.y, f: () => AN.draw(ctx, a), s: () => AN.drawShadow(ctx, a) });
    for (const d of X.Ducks.list) items.push({ y: d.y, f: () => X.Ducks.draw(ctx, d) });
    if (B.state !== 'set') items.push({ y: B.C[1] + (B.state === 'fly' ? 200 : 0), f: () => B.draw(ctx) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) if (it.s) it.s();
    X.Ducks.drawShadows(ctx);
    const ropeOnGround = st.released && G.t - st.relT > 0.6;
    if (ropeOnGround) RP.draw(ctx);
    P.drawPellets(ctx, G.pellets, t);
    if (!ropeOnGround) {
      // rope is held up by the animals: draw it before them so their mouths close over it
      RP.draw(ctx);
    }
    for (const it of items) it.f();
    P.drawParts(ctx);
    P.drawBugs(ctx);
    P.drawTree(ctx, t);
    P.drawForeground(ctx, t);
    P.drawCloudShadows(ctx, t, G.cam);
    const h = st.hint;
    if (h.a > 0.01) P.drawHand(ctx, h.x, h.y, h.press, h.a * 0.92);
  };
})();
