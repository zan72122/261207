/* 組み立て役。決まり（Rules）・絵・音をつなぐ。 */
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search), IDS = ['wood', 'metal', 'water', 'paper', 'glass', 'drum', 'rubber', 'beans'];
  const COL = Object.fromEntries(Object.entries({ wood: '#e0a45c', metal: '#ffcb45', water: '#4fbdf0', paper: '#fff3df', glass: '#ff9ec7', drum: '#f0483f', rubber: '#58cc70', beans: '#ff8c36' }).map(([k, v]) => [k, hex(v)]));
  const WAIT = { wood: [-1.5, 3.05], metal: [1.5, 3.05], paper: [-3.7, 1.9], glass: [3.7, 1.9], drum: [-4, .1], rubber: [4, .1], beans: [-4.1, -1.6], water: [0, 3.15] };
  const CAM = [{ eye: [0, 6.6, 12.6], at: [0, 1.15, -.2], fov: .5 }, { eye: [0, 7.1, 12.3], at: [0, 1.1, -.2], fov: .5 }, { eye: [0, 5.2, 13.2], at: [0, 2.6, -.2], fov: .56 }];
  const CENTER = [0, 0, -.2], JAR = [4.1, 0, -1.7];
  const lerp = (a, b, k) => a + (b - a) * k, ease = x => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = Snd.stream(Date.now() & 0xffffff, 'view');
  const view = document.getElementById('view'), round0 = (() => { try { return +localStorage.otoRound || 0; } catch (e) { return 0; } })();

  let R, toys, up = {}, T = 0, cam = { ...CAM[0] }, round = Q.has('round') ? +Q.get('round') : round0, later = [], hint = null;
  let W = { day: 0, open: 0, rise: 0, spin: 0, lid: 0, lidTo: 0, shake: 0, boxZ: -2.7, full: 0, link: 0, beat: 0, charge: 0, lamps: Array(16).fill(0), lampOn: Array(16).fill(0), lampHit: Array(16).fill(0), stars: Array(24).fill(0), starOn: Array(24).fill(0), pads: Array(8).fill(0), stickers: round };
  let nextBeat = 0, beats = 0;
  const ripe = id => R.stage === 1 ? toys[id].pad != null : R.stage === 0 && toys[id].wakeTo > 0;   // いっせいにはねられる子
  const after = (s, f) => later.push({ t: T + s, f });
  const cue = (k, ...a) => Start.cue(k, ...a);                               // 鳴らせない間の音は捨てる。遊びは止めない
  const pan = x => clamp(x / 6, -.7, .7), top = t => [t.x, t.y + Toy.all[t.id].h * .95, t.z + .1];

  function newRound() {
    R = Rules.create({ seed: Q.has('seed') ? +Q.get('seed') + round : (round + 1) * 7919 + 13, round });
    toys = {}; for (const id of IDS) toys[id] = { id, x: 0, y: .2, z: -2.7, show: 0, s: 0, hit: 0, hv: 0, awake: 0, wakeTo: 0, blink: 0, nextBlink: 1 + rnd() * 4, beat: 0, hot: 0, yaw: 0, hop: null, pad: null, drag: null, seed: IDS.indexOf(id) };
    Jar.reset(); Object.assign(W, { lampOn: Array(16).fill(0), starOn: Array(24).fill(0), link: 0, lidTo: 0, full: 0, stickers: round });
    Snd.scale(round); hint = null;
  }
  /** 弧を描いて跳ぶ。to は位置を返す関数でもよい（動く舞台の上へ跳ぶため） */
  function hop(t, to, dur = .6, h = 1.6, cb) { t.hop = { t: 0, dur, h, from: [t.x, t.y, t.z], to: typeof to === 'function' ? to : () => to, cb }; }
  const waitAt = id => { const p = (R.stage ? WAIT : R.spot)[id]; return [p[0], 0, p[1]]; };
  const knock = (t, v = 1) => { t.hv += 15 * v; t.beat = Math.max(t.beat, v); };

  /* ---- 起きた事を、絵と音にする ---- */
  const ON = {
    out(e) {
      W.shake = 1; cue('lid'); W.lidTo = 1;
      e.ids.forEach((id, i) => after(.45 + i * .42, () => {
        const t = toys[id], m = Room.mouth(W.boxZ); [t.x, t.y, t.z] = [m[0], m[1] - .8, m[2]]; t.show = 1; t.s = .3; cue('out', i); Fx.puff(m, COL[id], 14);
        hop(t, waitAt(id), .8, 2.3, () => { knock(t, .7); Fx.ring([t.x, .06, t.z], COL[id], 1.1); });
      }));
      after(.45 + e.ids.length * .42 + .5, () => W.lidTo = 0);
    },
    bead(e) {
      // 触った子 → 起きている仲間の頭を順にはねる → 行き先。はねるたびに粒が1つ分かれて、行き先へ飛ぶ
      const c = COL[e.from], land = (from, id, k) => {
        if (e.to === 'jar') { const m = Jar.mouth; Fx.hop(from, m, COL[id], .5, () => { Jar.drop({ x: m[0] + (rnd() - .5) * .5, y: m[1] + .15, z: m[2] + (rnd() - .5) * .5, c: COL[id], vx: (rnd() - .5), vy: -1.5, vz: (rnd() - .5) }); R.landed(id); }); }
        else if (e.to === 'lamp') { const p = Room.lamp(e.i); Fx.hop(from, p, COL[id], .5 + .02 * Math.abs(from[0] - p[0]), () => { W.lampHit[e.i] = 1; R.landed(id); }); }
        else R.landed(id);
      };
      let at = top(toys[e.from]), who = e.from; const step = .17;
      if (e.to === 'sky') { const to = Night.star(e.i ?? 0, round); cue('rocket', pan(at[0])); Fx.rocket(at, to, c, e.from, () => { cue('burst', e.from, pan(to[0])); R.landed(e.from); }); return; }
      (e.path || []).forEach((id, k) => {
        const from = k ? e.path[k - 1] : e.from;
        after(k * step, () => Fx.hop(top(toys[from]), top(toys[id]), COL[from], step, () => { const t = toys[id]; knock(t, .55); if (Start.ready) Touch.echo(id, k + 1, { pan: pan(t.x) }); Fx.puff(top(t), COL[id], 5); }));
        after((k + 1) * step, () => land(top(toys[id]), id, k + 1));
      });
      land(at, who, 0);
    },
    wake(e) { const t = toys[e.id]; t.wakeTo = 1; cue('wake', e.id); knock(t, .9); Fx.puff(top(t), COL[e.id], 18); Fx.ring([t.x, .06, t.z], COL[e.id], 1.5); hop(t, waitAt(e.id), .45, .7); },
    goal() { cue('goal'); W.full = 1; W.shake = .6; },
    stage(e) {
      Input.release();
      if (e.n === 1) { W.lidTo = 0; after(.3, () => { for (const id of IDS) if (!toys[id].drag && toys[id].pad == null) hop(toys[id], waitAt(id), .7, 1.4); }); }
      if (e.n === 2) { cue('night'); Band.gain = .5; }
    },
    join(e) { const t = toys[e.id]; t.pad = e.pad; t.drag = null; hop(t, () => Stage.pad(e.pad, W.spin, W.rise), .28, .5, () => { knock(t, .9); const p = [t.x, t.y + .05, t.z]; Fx.ring(p, COL[e.id], 1.4); }); cue('join', e.id); if (Start.ready) { if (!Band.on) { Band.gain = 1; Band.start(Snd.ctx.currentTime, round * 31 + 5); } Band.join(e.id); } },
    leave(e) { const t = toys[e.id]; t.pad = null; Band.leave(e.id); if (!t.drag) hop(t, waitAt(e.id), .5, 1); },
    lamp(e) { W.lampOn[e.i] = 1; cue('lamp', e.i); const p = Room.lamp(e.i); Fx.puff(p, [1, .85, .5], 8); },
    star(e) { W.starOn[e.i] = 1; cue('star', e.i); Fx.puff(Night.star(e.i, round), [1, .95, .7], 6); },
    finale() {
      W.linkTo = 1; Band.gain = 1; cue('finale');
      after(.5, () => Fx.beads(Jar.burst()));
      for (let n = 0; n < 14; n++) { const id = IDS[n % 8]; after(1.4 + n * .8 + (n % 3) * .12, () => { const p = Night.star(n * 5 % 24, round); knock(toys[id], 1); Fx.rocket(top(toys[id]), [p[0] * .8, p[1] + .3, p[2] + .5], COL[id], id, () => cue('burst', id, pan(p[0]))); }); }
      IDS.forEach((id, i) => { for (let k = 0; k < 5; k++) after(1 + i * .16 + k * 2.4, () => hop(toys[id], () => Stage.pad(toys[id].pad ?? i, W.spin, W.rise), .5, .8, () => knock(toys[id], .8))); });
    },
    home() {
      cue('home'); Band.stop(); W.lidTo = 1; W.linkTo = 0; W.starOn.fill(0); W.lampOn.fill(0); W.down = 1;
      IDS.forEach((id, i) => after(.5 + i * .3, () => { const t = toys[id]; t.wakeTo = 0; t.pad = null; hop(t, () => { const m = Room.mouth(W.boxZ); return [m[0], m[1] - .9, m[2]]; }, .7, 2.2, () => { t.show = 0; W.shake = .5; cue('out', 7 - i); Fx.puff(Room.mouth(W.boxZ), COL[id], 8); }); }));
      after(.5 + 8 * .3 + .9, () => { W.lidTo = 0; W.stickers = round + 1; const m = Room.mouth(W.boxZ); Fx.puff([m[0], m[1] - .6, m[2] + 1], [1, .9, .5], 26); Fx.ring([m[0], m[1] - .6, m[2] + 1], [1, .9, .5], 2); cue('goal'); });
    },
    next(e) { round = e.round ?? round + 1; try { localStorage.otoRound = round; } catch (x) { /* 記録できない設定でも遊べる */ } W.down = 0; newRound(); },
    hint(e) { hint = e; }, hintOff() { hint = null; Hint.off(); },
  };

  /* ---- 触る ---- */
  function pick(x, y) {
    let best = null, bd = 1.12;
    for (const id of IDS) {
      const t = toys[id]; if (!t.show || t.drag) continue; const d = Toy.all[id], a = GL.project([t.x, t.y + d.h * .5, t.z]), k = Math.abs(GL.project([t.x + 1, t.y + d.h * .5, t.z])[0] - a[0]);
      const r = Math.hypot((x - a[0]) / Math.max(46, k * d.r * 1.12), (y - a[1]) / Math.max(50, k * d.h * .62)); if (r < bd) { bd = r; best = id; }
    }
    return best;
  }
  const floorAt = (x, y, h) => { const r = GL.ray(x, y), k = (h - r.o[1]) / r.d[1]; return [clamp(r.o[0] + r.d[0] * k, -5, 5), clamp(r.o[2] + r.d[2] * k, -4, 4)]; };
  const near = (p, x, y, r) => { const a = GL.project(p); return Math.hypot(a[0] - x, a[1] - y) < r; };
  const hands = {
    pick, first() { },
    tap(id) { const t = toys[id]; if (!t.show) return; knock(t); t.hot = 1; Fx.ring([t.x, t.y + .08, t.z], COL[id], 1); Start.tap(id, { pan: pan(t.x) }); R.tap(id); },
    sky(x, y, head) {
      if (W.open > .6) { const r = GL.ray(x, y), k = (-8.6 - r.o[2]) / r.d[2], p = [r.o[0] + r.d[0] * k, r.o[1] + r.d[1] * k, -8.6]; if (p[1] > 1.2) { cue('stroke', x / GL.size[0]); Fx.trail(p, [1, .9, .6]); R.sky(); return; } }
      if (!head) return;
      const m = Room.mouth(W.boxZ);
      if (near([m[0], m[1] * .5, m[2] + .6], x, y, 110)) { W.shake = Math.max(W.shake, .7); cue('out', 0); }
      else if (near([JAR[0], 1.1, JAR[2]], x, y, 90)) { Jar.poke(1); W.full = Math.max(W.full, .5); cue('bead', Jar.count, .6); }
      else { const f = floorAt(x, y, .02); Fx.puff([f[0], .1, f[1]], [1, .95, .8], 6); }
    },
    grab(id) { const t = toys[id]; if (R.stage !== 1 || !t.show || t.hop) return false; t.drag = { x: t.x, z: t.z }; R.grab(id); return true; },
    move(id, x, y) { const t = toys[id], f = floorAt(x, y + 24, .9); if (!t.drag || !isFinite(f[0] + f[1])) return; t.drag.x = f[0]; t.drag.z = f[1]; },
    drop(id) {
      const t = toys[id]; if (!t.drag) return; t.drag = null; let pad = null;
      if (Math.hypot(t.x - CENTER[0], t.z - CENTER[2]) < 3.15) { let bd = 9; for (let i = 0; i < 8; i++) { if (IDS.some(o => o !== id && toys[o].pad === i)) continue; const p = Stage.pad(i, W.spin, W.rise), d = Math.hypot(p[0] - t.x, p[2] - t.z); if (d < bd) { bd = d; pad = i; } } }
      const was = t.pad; t.pad = null; R.drop(id, pad); pump();
      if (t.pad == null && !t.hop) { if (pad != null && was != null) { t.pad = pad; hop(t, () => Stage.pad(pad, W.spin, W.rise), .25, .4); } else hop(t, waitAt(id), .5, 1); }
    },
  };
  const pump = () => { for (const e of R.take()) ON[e.type] ? ON[e.type](e) : console.warn('知らない出来事', e.type); };

  /* ---- 1歩進める ---- */
  function step(dt) {
    T += dt; R.tick(dt); pump();
    for (const l of later.filter(l => l.t <= T)) l.f(); later = later.filter(l => l.t > T);
    const to = (k, v, s) => { W[k] += (v - W[k]) * (1 - Math.exp(-dt * s)); }, st = W.down ? 0 : R.stage, up1 = st >= 1 || W.down && IDS.some(id => toys[id].pad != null);   // up1：最後の子が帰るまで、舞台は下げない
    
    to('day', st + (st === 1 ? .55 * R.concert : 0), .9); to('open', st === 2 ? 1 : 0, 1.1); to('rise', up1 ? 1 : 0, 2); to('boxZ', up1 ? -3.7 : -2.7, 2); to('lid', W.lidTo, 9); to('shake', 0, 2.2); to('full', 0, 1.2); to('link', W.linkTo || 0, .8); to('beat', 0, 6);
    W.spin += dt * .12 * W.rise;
    // 灯る前の電球も、ビーズが入るたびに少しずつ明るくする。進んでいることが見えるように
    for (let i = 0; i < 16; i++) { const v = W.lampOn[i] || (st === 1 && i === R.lamps ? .08 + .55 * R.lampFill : 0); W.lampHit[i] *= Math.exp(-dt * 6); W.lamps[i] += (Math.min(1, v + W.lampHit[i] * .35) - W.lamps[i]) * (1 - Math.exp(-dt * 9)); }
    for (let i = 0; i < 24; i++) W.stars[i] += (W.starOn[i] - W.stars[i]) * (1 - Math.exp(-dt * 5));
    const dragging = IDS.some(id => toys[id].drag);
    for (let i = 0; i < 8; i++) { const free = !IDS.some(id => toys[id].pad === i); W.pads[i] += ((R.stage === 1 && free ? (dragging ? 1 : .45) : 0) - W.pads[i]) * (1 - Math.exp(-dt * 6)); }
    if (Start.ready && Band.on) { const n = Snd.ctx.currentTime; Band.update(n); for (const e of Band.take(n)) { if (e.mat) { const t = toys[e.mat]; Band.pan[e.mat] = pan(t.x); knock(t, .3 + .5 * e.v); if (R.concert && e.v > .5) Fx.puff(top(t), COL[e.mat], 2); } if (e.bar != null) W.beat = 1; } }
    else if (st === 1 && T > nextBeat) { nextBeat = T + .3; const on = IDS.filter(id => toys[id].pad != null); if (on.length) knock(toys[on[++beats % on.length]], .6); if (beats % 8 === 0) W.beat = 1; }   // 音が出せない時も、おどりは続ける
    to('charge', R.charge >= 1 && !R.busy && IDS.filter(ripe).length > 1 ? 1 : 0, 5);
    for (const id of IDS) {
      const t = toys[id]; t.s += (t.show - t.s) * (1 - Math.exp(-dt * 8));
      const n = Math.max(1, Math.ceil(dt / .012)); for (let k = 0; k < n; k++) { const h = dt / n; t.hv += (-190 * t.hit - 8.5 * t.hv) * h; t.hit = clamp(t.hit + t.hv * h, -1, 1.1); }
      t.awake += (t.wakeTo - t.awake) * (1 - Math.exp(-dt * 7)); t.beat *= Math.exp(-dt * 7); t.hot *= Math.exp(-dt * 3.5);
      t.nextBlink -= dt; if (t.nextBlink < 0) { t.blink = 1; t.nextBlink = 2 + rnd() * 4; } t.blink = Math.max(0, t.blink - dt * 7);
      if (t.drag) { const k = 1 - Math.exp(-dt * 18); t.yaw = lerp(t.yaw, clamp((t.drag.x - t.x) * .5, -.5, .5), k); t.x = lerp(t.x, t.drag.x, k); t.z = lerp(t.z, t.drag.z, k); t.y = lerp(t.y, 1, k); }
      else if (t.hop) { const h = t.hop; h.t += dt; const k = Math.min(1, h.t / h.dur), p = h.to(), e = ease(k); t.x = lerp(h.from[0], p[0], e); t.z = lerp(h.from[2], p[2], e); t.y = lerp(h.from[1], p[1], e) + h.h * 4 * k * (1 - k); if (k >= 1) { t.hop = null; if (h.cb) h.cb(); } }
      else if (t.pad != null) [t.x, t.y, t.z] = Stage.pad(t.pad, W.spin, W.rise);
      if (!t.drag) t.yaw *= Math.exp(-dt * 6);
    }
    Jar.step(dt); Fx.step(dt);
    const c = CAM[st], k = 1 - Math.exp(-dt * 1.3); cam = { eye: cam.eye.map((v, i) => lerp(v, c.eye[i], k)), at: cam.at.map((v, i) => lerp(v, c.at[i], k)), fov: lerp(cam.fov, c.fov, k) };
  }

  /* ---- 描く ---- */
  function draw() {
    const [w, h] = GL.size, wide = 1194 / 834, asp = w / h, fov = 2 * Math.atan(Math.tan(cam.fov / 2) * Math.max(1, wide / asp));
    GL.begin({ eye: cam.eye, at: cam.at, fov, day: W.day, time: T });
    if (W.open > .01) Night.draw({ t: T, open: W.open, stars: W.stars, link: W.link, round });
    Room.draw({ t: T, day: W.day, open: W.open, lamps: W.lamps, lid: W.lid, shake: W.shake, boxZ: W.boxZ, round, stickers: W.stickers, rug: 1 });
    if (W.rise > .01) Stage.draw({ t: T, rise: W.rise, spin: W.spin, pads: W.pads, beat: W.beat });
    for (const id of IDS) {
      const t = toys[id]; if (t.s < .02 && !t.show) continue;
      const at = M4.trs(t.x, t.y, t.z, 0, t.yaw + (t.x > 0 ? -.05 : .05) * Math.abs(t.x), 0, .12 + .88 * t.s), st = { t: T + t.seed, hit: t.hit, awake: t.awake, blink: t.blink, beat: t.beat, hot: Math.min(1, t.hot * .6 + t.beat * .15 + (ripe(id) ? W.charge * (.2 + .14 * Math.sin(T * 5)) : 0)), seed: t.seed };
      for (const [part, m, o] of Toy.all[id].pose(st)) GL.draw(up[id][part], M4.mul(at, m), o);
    }
    Jar.draw({ t: T, goal: R.goalRatio, full: W.full, pos: JAR }); Fx.draw(); GL.end();
    if (hint) pointAt();
  }
  function pointAt() {
    const at = (id, k) => { const t = toys[id], d = Toy.all[id], p = GL.project([t.x + d.r * .35, t.y + d.h * k, t.z]); return pick(p[0], p[1]) === id ? p : GL.project([t.x, t.y + d.h * .5, t.z]); };   // 顔をかくさないよう右下を指す。手前の子に重なる時は、まん中
    if (hint.kind === 'tap') { const a = at(hint.id, .3); Hint.tap(a[0], a[1]); }
    else if (hint.kind === 'drag') {
      const free = i => !IDS.some(id => toys[id].pad === i), t = toys[hint.id], far = i => { const p = Stage.pad(i, W.spin, 1); return Math.hypot(p[0] - t.x, p[2] - t.z); };
      if (hint.pad == null || !free(hint.pad)) hint.pad = [0, 1, 2, 3, 4, 5, 6, 7].filter(free).sort((a, b) => far(a) - far(b))[0];
      if (hint.pad == null) return; const a = at(hint.id, .4), b = GL.project(Stage.pad(hint.pad, W.spin, W.rise)); Hint.drag(a[0], a[1], b[0], b[1]);
    } else { const [w, h] = GL.size; Hint.sky(w * .3, h * .3, w * .7, h * .26); }
  }

  /* ---- 重い時は、画質を下げて動きを守る ---- */
  let last = 0, slow = 0, q = 0, frames = 0;
  function loop(ms) {
    requestAnimationFrame(loop);                                               // 先に頼む。途中で1度つまずいても、次のコマは来る
    const dt = Math.min(.05, (ms - last) / 1000 || .016); const raw = ms - last; last = ms; step(dt); draw();
    if (++frames > 90 && raw < 400) { slow = slow * .96 + raw * .04; if (slow > 24 && q < 2 && !Q.has('q')) { GL.quality(++q); slow = 12; frames = 0; } }
  }

  GL.init(view); addEventListener('resize', () => GL.resize());
  if (Q.has('q')) GL.quality(+Q.get('q'));
  for (const id of IDS) { const b = Toy.all[id].build(); up[id] = {}; for (const k in b) up[id][k] = GL.mesh(b[k].mesh, { glass: b[k].glass }); }
  for (const m of [Room, Stage, Night, Jar]) m.build(); if (Fx.build) Fx.build();
  Jar.onLand = (v, n) => cue('bead', n, .6, v);
  newRound(); Input.attach(view, hands);
  Start.arm({ seed: round * 101 + 7 }); Touch.chord = d => Band.snap(d);                 // 合奏の間は、触った音を和音へ寄せる
  window.Game = { get R() { return R; }, get toys() { return toys; }, get W() { return W; }, get T() { return T; }, get round() { return round; }, step, draw, hands, ON, IDS };
  if (!Q.has('hold')) requestAnimationFrame(loop); document.title = 'おとの おもちゃばこ';
})();
