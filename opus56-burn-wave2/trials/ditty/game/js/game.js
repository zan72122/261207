'use strict';
// 遊びの決まり：さわると鳴る → 光が木に溜まる → 森から次の動物がのぞく → 場面が進み、曲が変奏される。
// 溜まるもの：木の灯り（鳴らすと増える）と、草地の花（つながると増え、動物どうしの橋になって連鎖をのばす）。
globalThis.Game = (() => {
  const { clamp, lerp, ease, rng, TAU } = U, L = World.LAMPS;
  // 席：背の高い動物は後ろ、小さい動物は前。だれの楽器も隠れないようにする
  const STAY = 34; let since = 0, staying = 0; // 1つの場面にとどまる最短の秒数（曲のひとまわりは約36秒）
  const SEATS = { mari: [0, 812], bass: [-322, 728], drum: [312, 738], harp: [168, 652], acc: [-172, 890], shake: [172, 902], oca: [-150, 650], vln: [438, 826], glock: [-424, 838] };
  const HOLLOW = 4, REACH = 245, REACHB = 205, FLAT = 1.6; // 奥行きは見た目より遠いので、縦の差を1.6倍して距離を測る
  const SPEED = [1, .95, 1, 1.05, 1.08], FLIES = [0, 9, 6, 10, 0];
  const G = { t: 0, scene: 0, stage: 'intro', concert: 0, intro: 1, animals: {}, chain: null, idle: 0, fade: 1, bg: null, prev: null, half: 520, log: { taps: 0, lights: 0, chains: 0, longest: 0, drags: 0, join: [], scene: [] } };
  let R = rng(20261230), order = [], starts = [], nodes = [], edges = [], dirty = true, sinceBell = 0, flying = new Set(), waitAdvance = 0, nextAt = null, finale = null, hintN = 0, hintT = 0, tapSeed = 0, strum = 0, cueT = [];
  let gapT = 0, gapB = 0;
  const alive = () => Music.ctx && Music.ctx.state === 'running' && Music.started, now = () => alive() ? (gapT = Music.clock() - G.t, Music.clock()) : G.t + gapT, beat = () => alive() ? (gapB = Music.beat() - G.t * 1.8, Music.beat()) : G.t * 1.8 + gapB; // 電話などで音が止まっても、時計と拍は続きから進む
  const depth = y => lerp(.6, .9, clamp((y - 600) / 330)), dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * FLAT);
  const later = (s, f) => cueT.push([G.t + s, f]);

  for (const id of Compose.PARTS) G.animals[id] = { id, x: 0, y: 0, on: false, peek: 0, spot: -1, lift: 0, liftTo: 0, hop: 0, bye: 0, color: '#fff', light: -9, jump: 0, lead: 0, s: { t: 0, beat: 0, hit: 0, n: 0, side: 1, m: 72, sus: 0, lift: 0, happy: 0, blink: 0, look: 0, solo: 0 }, susEnd: 0, susLen: 1, glad: 0, solo: 0, blinkAt: 1 + R() * 3 };
  const list = Object.values(G.animals), on = () => list.filter(a => a.on && !a.bye);
  const spotOf = i => i === HOLLOW ? { x: 0, y: 452, s: .5 } : World.HIDE[i];

  // ---- 始まり ----
  function setup(first) {
    const others = Compose.PARTS.filter(p => p !== 'mari'); if (first) order = ['bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock']; else { order = others; for (let i = order.length - 1; i; i--) { const j = R() * (i + 1) | 0;[order[i], order[j]] = [order[j], order[i]]; } }
    for (const a of list) { a.on = a.id === 'mari'; a.peek = 0; a.spot = -1; a.bye = 0; a.hop = 0; a.liftTo = a.lift = 0; a.color = (Animals.all[a.id] || {}).color || '#ffd45e'; }
    const m = G.animals.mari; m.x = SEATS.mari[0]; m.y = SEATS.mari[1]; G.scene = 0; FX.tier = 0; Flies.count = 0; waitAdvance = 0; nextAt = null; finale = null; flying.clear(); dirty = true; for (const p of Compose.PARTS) Music.join(p, p === 'mari');
    FX.blossom = 0; Flora.bloom(0);
  }
  // 音が許された時に、いちどだけ呼ばれる
  function begin() { if (G.stage !== 'intro') return; G.stage = 'play'; since = G.t; staying = 0; G.log.scene.push(+G.t.toFixed(1)); Music.load(seed(), G.level ?? 2); Music.start(); poke(G.animals.mari, 1); say('mari'); FX.burst(0, 720, G.animals.mari.color, 18); later(.15, () => touchAnimal(G.animals.mari)); }
  const seed = () => 11 + G.concert * 7;
  const say = (id, v = .8) => Music.fx('v_' + id, v, .97 + R() * .06);
  const poke = (a, k = 1) => { a.jump = Math.max(a.jump, k); a.glad = G.t + .9; };

  // ---- 光：木の実を1つ灯す。段がいっぱいなら花になる ----
  const tierEnd = () => World.TIERS.slice(0, Math.min(4, G.scene + 1)).reduce((a, b) => a + b, 0), tierFrom = () => tierEnd() - World.TIERS[Math.min(3, G.scene)];
  const power = i => FX.power[i] || 0, lit = () => { let n = 0; for (let i = tierFrom(); i < tierEnd(); i++) n += power(i) * 2; return n; }, need = () => World.TIERS[Math.min(3, G.scene)] * 2; // 実1つは光2つで満灯
  function light(x, y, color, delay = 0) {
    G.log.lights++; if (G.stage !== 'play' || G.scene > 3) { FX.rise(x, y, color); return; }
    const free = []; for (const half of [0, .5]) if (!free.length) for (let i = tierFrom(); i < tierEnd(); i++) if (power(i) === half && !flying.has(i)) free.push(i); // まず全部のつぼみを開き、次に満灯にする
    if (!free.length) { FX.orb(x, y, color, null, { delay }); if (R() < .5) flower(x, y, color); return; }
    const i = free[Math.min(free.length - 1, R() * Math.min(5, free.length) | 0)]; flying.add(i); FX.orb(x, y, color, i, { delay, onHit() { flying.delete(i); FX.setLit(i, color, Math.min(1, power(i) + .5)); Music.chime([0, 2, 3, 4, 5, 7][i % 6], .22); check(); } });
  }
  function flower(x, y, color) { for (let k = 0; k < 9; k++) { const a = R() * TAU, r = 70 + R() * 90, fx = clamp(x + Math.cos(a) * r, -G.half, G.half), fy = clamp(y + Math.sin(a) * r / FLAT, 592, 965); if (Object.values(SEATS).some(([sx, sy]) => Math.abs(fx - sx) < 78 && fy > sy - 14 && fy < sy + 84)) continue; /* 楽器の前には咲かせない */ if (!Flora.flowers.some(f => Math.hypot(f.x - fx, (f.y - fy) * FLAT) < 26)) { Flora.plant(fx, fy, color); return; } } }

  // 溜まりぐあいを見て、次の動物をのぞかせる・場面を進める
  function check() {
    if (G.stage !== 'play' || G.scene > 3) return; const n = lit(), all = need(), k = G.scene * 2;
    [[.22, 0], [.6, 1]].forEach(([r, j]) => { const a = G.animals[order[k + j]]; if (n >= Math.round(all * r) && !a.on && a.spot < 0 && !list.some(b => b.spot >= 0 && !b.on)) peekOut(a); });
    if (n >= all && order.slice(0, k + 2).every(id => G.animals[id].on) && !waitAdvance) {
      const rest = STAY - (G.t - since); if (rest > 0) { if (!staying) { staying = 1; FX.wave(); later(rest, () => { staying = 0; check(); }); } return; } // 曲をひとまわり聴いてから次の季節へ。待つ間の光は花になる
      waitAdvance = 1; FX.wave(); Music.fx('star', .6); later(.7, advance); }
  }
  function peekOut(a) { const used = list.filter(b => b.spot >= 0).map(b => b.spot); a.spot = a.id === 'oca' ? HOLLOW : [0, 1, 2, 3].filter(i => !used.includes(i)).sort((p, q) => (G.lastSpot ?? 9) % 2 === p % 2 ? 1 : (G.lastSpot ?? 9) % 2 === q % 2 ? -1 : p - q)[0]; G.lastSpot = a.spot; a.peekT = G.t; Music.fx('rustle', 1); if (Animals.ready && !Animals.ready(a.id)) Animals.bake(a.id, World.S); }
  function joinIn(a) {
    if (a.on || a.spot < 0) return; const s = spotOf(a.spot), [x, y] = SEATS[a.id]; Object.assign(a, { on: true, hop: 1, x0: s.x, y0: s.y, x1: x, y1: y, x: s.x, y: s.y, peek: 0 }); a.spot = -1; G.log.join.push([a.id, +G.t.toFixed(1)]);
    say(a.id, 1); Music.fx('lift', .8); Music.pan(a.id, clamp(x / 900, -.6, .6));[0, 2, 3, 5].forEach((d, k) => Music.chime(d, .3, now() + .08 + k * .09)); FX.burst(s.x, s.y - 70, a.color, 16);
  }
  function landed(a) { a.hop = 0; dirty = true; spread(a); Music.join(a.id, true); Music.fx('drop', .7); FX.ring(a.x, a.y - 6, a.color); FX.burst(a.x, a.y - 60, a.color, 22); for (const b of on()) poke(b, .7); for (let k = 0; k < 3; k++) flower(a.x, a.y, a.color); later(.25, () => check()); }

  // 場面を進める。曲は次の4小節の切れ目で、新しい周（変奏）の頭に飛ぶ。絵もその時に変わる
  function advance() {
    if (G.stage !== 'play') return; const last = G.scene === 3, o = last ? { lift: 2, speed: SPEED[4], over: { a: ['state', 'lift'], b: ['broad', 'up'], drum: 'march', bass: 'bounce', arp: 'roll', pad: 'chop', shake: 'sixteen', glock: 'echo' } } : { speed: SPEED[G.scene + 1] };
    const T = alive() ? Music.next(o) : 0; nextAt = { at: T || now() + 2.5, last };
  }
  function show(i, ms = 1e9) { const b = World.get(i, ms); if (!b || b === G.bg) return b; G.prev = G.bg; G.bg = b; G.fade = G.prev ? 0 : 1; G.look = i; return b; }
  function enter(i) { G.scene = i; since = G.t; staying = 0; G.log.scene.push(+G.t.toFixed(1)); show(i); FX.tier = Math.min(3, i); Flies.count = FLIES[i]; waitAdvance = 0; FX.leaves(26, G.animals.mari.color); FX.wave(); for (const a of on()) poke(a, 1); if (i === 2) later(4, () => Sky.shoot()); }
  function startFinale() { G.stage = 'finale'; finale = { t0: now(), beat: -1, len: alive() ? 128 * Music.spt : 17 }; Flies.count = 14; Sky.concerts = G.concert + 1; Sky.trace(); FX.wave(); for (const a of on()) poke(a, 1); }
  function runFinale() {
    const u = now() - finale.t0, k = clamp(u / finale.len), b = Math.floor(beat()); FX.blossom = ease(k * 1.6); Flora.bloom(ease(k * 3));
    if (b !== finale.beat) { finale.beat = b; if (b % 2 === 0) { const s = Sky.tracing || b % 4 ? 1 : -1; /* 左上に星座を描いている間は右だけ */ FX.firework(s * (470 + R() * 130), s > 0 ? 275 + R() * 90 : 130 + R() * 150, list[R() * 9 | 0].color); } if (b % 4 === 0) { FX.wave(); for (const a of on()) poke(a, .8); } if (b % 8 === 4) FX.petals(16); }
    if (u >= finale.len) { G.stage = 'closing'; const T = alive() ? Music.finish() : 0, w = Math.max(.1, (T || now() + 1) - now()); later(w, () => { for (const a of on()) poke(a, 1); FX.petals(60); for (let i = 0; i < 5; i++) later(i * .22, () => FX.firework((i % 2 ? 1 : -1) * (500 + i * 22), 180 + (i * 67) % 150, list[i].color)); }); later(w + 4.2, morning); }
  }
  // 朝：灯りは花びらになって散り、動物たちは森へ帰る。空には星座が、草地には花が残る
  function morning() { G.stage = 'morning'; G.scene = 4; show(4); Flora.bloom(0); Flies.count = 0; G.log.scene.push(+G.t.toFixed(1)); later(2.2, () => { FX.clearLamps(); FX.petals(40); }); later(3.2, () => { let k = 0; for (const a of on()) if (a.id !== 'mari') { const i = k++; later(i * .28, () => { a.bye = 1; const s = World.HIDE[(a.x < 0 ? 0 : 1) + (a.y > 760 ? 2 : 0)]; Object.assign(a, { hop: 1, x0: a.x, y0: a.y, x1: s.x, y1: s.y }); say(a.id, .55); Music.join(a.id, false); }); } }); later(7.4, again); }
  function again() { G.concert++; World.season = G.concert % 4; Flora.clear(40); for (const b of Flora.bells.slice()) Flora.removeBell(b); setup(false); show(0); G.stage = 'play'; since = G.t; staying = 0; G.log.scene.push(+G.t.toFixed(1)); Music.stop(); Music.load(seed(), G.level ?? 2); Music.start(); poke(G.animals.mari, 1); say('mari'); }

  // ---- つながり：近い動物どうしと、すずらんの橋を、いちばん短い線で結ぶ ----
  function relink() {
    dirty = false; nodes = [...on().filter(a => !a.hop && !a.liftTo).map(a => ({ a, x: a.x, y: a.y })), ...Flora.bells.map(b => ({ b, x: b.x, y: b.y }))]; const E = []; for (let i = 0; i < nodes.length; i++) for (let j = 0; j < i; j++) { const d = dist(nodes[i], nodes[j]); if (d < (nodes[i].a && nodes[j].a ? REACH : REACHB)) E.push([d, i, j]); }
    E.sort((p, q) => p[0] - q[0]); const up = nodes.map((_, i) => i), root = i => { while (up[i] !== i) i = up[i]; return i; }; edges = []; for (const [d, i, j] of E) { const p = root(i), q = root(j); if (p === q) continue; up[p] = q; edges.push({ i, j, d, pulse: null, ax: 0, ay: 0, bx: 0, by: 0, color: '#fff' }); }
    nodes.forEach((n, i) => { n.root = root(i); n.near = edges.filter(e => e.i === i || e.j === i); }); for (const e of edges) { const p = nodes[e.i], q = nodes[e.j]; Object.assign(e, { ax: p.x, ay: p.y - 4, bx: q.x, by: q.y - 4, color: (p.a || p.b).color }); }
  }
  // 離れている仲間のあいだに、すずらんの灯りを1つ植える
  function bridge() {
    if (dirty) relink(); if (Flora.bells.length >= 14) { const n = nodes.find(n => n.b && n.near.length < 2); if (n) Flora.removeBell(n.b); dirty = true; return; }
    let best = null; for (const p of nodes) for (const q of nodes) if (p.root < q.root && !(p.b && q.b)) { const d = dist(p, q); if (!best || d < best.d) best = { d, p, q }; } if (!best) return;
    const { d, p, q } = best, k = d < REACHB * 1.9 ? .5 : REACHB * .82 / d, x = lerp(p.x, q.x, k), y = clamp(lerp(p.y, q.y, k) + 8, 600, 950); if (Flora.bells.some(b => dist(b, { x, y }) < 60)) return; Flora.bell(x, y, (p.a || p.b).color); Music.chime(4, .3); Music.chime(7, .25, now() + .12); sinceBell = 0; dirty = true;
  }

  // ---- 連鎖：さわった動物から、つながっている仲間へ、主題のメロディが1音ずつ渡っていく ----
  function touchAnimal(a) {
    poke(a, .8); if (G.chain || a.hop) { solo(a); return; } if (dirty) relink(); const s = nodes.findIndex(n => n.a === a); if (s < 0) { solo(a); return; }
    const from = { [s]: -1 }, len = { [s]: 0 }, queue = [s], seq = []; while (queue.length) { queue.sort((p, q) => len[p] - len[q]); const i = queue.shift(); seq.push(i); for (const e of nodes[i].near) { const j = e.i === i ? e.j : e.i; if (j in from) continue; from[j] = i; len[j] = len[i] + e.d; e.from = i; queue.push(j); } }
    const who = seq.filter(i => nodes[i].a), T = Music.steps(who.length), at = {}; who.forEach((i, k) => at[i] = T[k] - T[0]);
    for (const i of who.slice(1)) { const path = [i]; let p = from[i]; while (nodes[p].b && !(p in at)) { path.push(p); p = from[p]; } path.push(p); const t0 = at[p], t1 = at[i], n = path.length - 1; for (let k = 1; k < n; k++) at[path[k]] = lerp(t1, t0, k / n); } for (const i of seq) if (!(i in at)) at[i] = at[from[i]] + .22;
    const running = alive(); G.chain = { T0: running ? T[0] : G.t, real: running, base: T[0], steps: seq.map(i => ({ n: nodes[i], at: at[i], k: who.indexOf(i), sung: false, done: false })), links: edges.filter(e => e.from !== undefined && seq.includes(e.i)).map(e => { const f = e.from, g = f === e.i ? e.j : e.i; e.from = undefined; return { e, flip: f === e.j, t0: at[f], t1: at[g] }; }), size: who.length, end: Math.max(...Object.values(at)) + .3 };
    G.log.chains++; G.log.longest = Math.max(G.log.longest, who.length); runChain();
  }
  function runChain() {
    const c = G.chain, u = c.real ? Music.clock() - c.T0 : G.t - c.T0; for (const s of c.steps) { if (s.n.a && !s.sung && u > s.at - .1) { s.sung = true; if (s.n.a.on && !s.n.a.liftTo) Music.sing(s.n.a.id, s.k, c.base + s.at); } if (!s.done && u >= s.at) { s.done = true; arrive(s, c); } }
    for (const l of c.links) l.e.pulse = u >= l.t0 && u <= l.t1 ? (l.flip ? 1 - (u - l.t0) / (l.t1 - l.t0) : (u - l.t0) / (l.t1 - l.t0)) : null;
    if (u > c.end) { for (const l of c.links) l.e.pulse = null; G.chain = null; if (c.size >= 5) { Sky.shoot(); FX.wave(); FX.petals(14); } if (++sinceBell >= 2) bridge(); }
  }
  function arrive(s, c) { const n = s.n; if (n.b) { Flora.poke({ type: 'bell', o: n.b }, 1); return; } const a = n.a; if (a.liftTo) return; poke(a, .5 + Math.min(.6, s.k * .08)); light(a.x, a.y - 120 * depth(a.y), a.color); if (s.k) { flower(a.x, a.y, a.color); if (s.k >= 3) FX.burst(a.x, a.y - 100, a.color, 6 + s.k); } a.light = G.t; }
  // 連鎖の最中や、なぞった時は、その動物だけが鳴る。続けてさわると主題がうたになる
  function solo(a, i = Music.tapIndex()) { Music.sing(a.id, i, now()); if (G.t - a.light > .45) { a.light = G.t; light(a.x, a.y - 120 * depth(a.y), a.color); if (R() < .3) flower(a.x, a.y, a.color); } }

  // ---- 指 ----
  const fingers = new Map(), fl = [];
  function hitAnimal(x, y) { let best = null, bd = 1; for (const a of on()) { if (a.hop) continue; const d = Animals.all[a.id], k = depth(a.y) * (d.size || 1), h = Math.min(d.h, 240) * k, r = Math.hypot((x - a.x) / Math.max(72, 82 * k), (y - (a.y - h * .46)) / Math.max(82, h * .62)); if (r < bd) { bd = r; best = a; } } return best; }
  const hitPeek = (x, y) => list.find(a => !a.on && a.spot >= 0 && a.peek > .3 && Math.hypot(x - spotOf(a.spot).x, y - (spotOf(a.spot).y - 85 * spotOf(a.spot).s)) < 125);
  function down(id, x, y) {
    G.idle = 0; Guide.hide(); if (G.stage === 'intro') { FX.ring(x, y, '#fff0b0'); return; } G.log.taps++; const f = { id, x, y, sx: x, sy: y, kind: 'sweep', a: null, last: null, t: G.t }; fingers.set(id, f);
    if (G.stage === 'finale' || G.stage === 'closing') { if (y < 620 && !hitAnimal(x, y)) { FX.firework(x, Math.min(y, 420), list[tapSeed++ % 9].color); Music.chime(tapSeed * 2 % 9, .5); return; } }
    const p = hitPeek(x, y); if (p) { f.kind = 'none'; joinIn(p); return; }
    const a = hitAnimal(x, y); if (a) { f.kind = 'animal'; f.a = a; f.ox = x - a.x; f.oy = y - a.y; if (!list.some(b => b !== a && fingerOn(b, id))) touchAnimal(a); else solo(a); return; }
    const s = Sky.hit(x, y); if (s) { f.kind = 'none'; Sky.tap(s); if (s.type === 'star') { Music.fx('star', 1); for (let i = 0; i < 5; i++) light(s.x + (R() - .5) * 60, s.y + (R() - .5) * 60, list[(tapSeed + i) % 9].color, i * .09); tapSeed += 5; for (let i = 0; i < 3; i++) later(.5 + i * .2, () => flower((R() - .5) * 700, 660 + R() * 230, list[R() * 9 | 0].color)); } else { Music.fx('moon', .9); if (G.t - (G.moonT || -9) > 1.2) { G.moonT = G.t; light(s.x, s.y, '#fff2b8'); } } return; }
    const h = Flora.hit(x, y); if (h) { Flora.poke(h, 1); f.last = h.o; if (h.type === 'mush') { f.kind = 'none'; Music.fx('boing', .9, [1, 1.12, 1.26, 1.5][tapSeed++ % 4]); FX.burst(h.x, h.y - 50, '#ffe28a', 8); if (G.t - (h.o.lightT || -9) > .8) { h.o.lightT = G.t; light(h.x, h.y - 60, '#ffe28a'); } return; } Music.chime(tapSeed++ * 2 % 9, .55); if (h.type === 'bell') { const n = nodes.find(n => n.b === h.o), m = n && nodes.filter(q => q.a && q.root === n.root).sort((p, q) => dist(p, h) - dist(q, h))[0]; if (m && !G.chain) touchAnimal(m.a); } return; }
    const b = World.HIDE.findIndex(q => Math.hypot(x - q.x, (y - (q.y - 60 * q.s)) * 1.2) < 125 * q.s); if (b >= 0) { f.kind = 'none'; Music.fx('rustle', .9); G.shake = [b, G.t]; FX.burst(World.HIDE[b].x, World.HIDE[b].y - 90, '#bfe88a', 7); return; }
    if (y < 440 && Math.abs(x) < 470) { f.kind = 'none'; Music.fx(y > 330 && Math.abs(x) < 90 ? 'wood' : 'rustle', .8); FX.wave(); FX.leaves(6); G.shakeTree = G.t; spare(x, y); return; }
    FX.ring(x, y, '#fff3c0'); Music.chime([0, 1, 2, 3, 4][Math.abs(x / 120 | 0) % 5], .22); spare(x, y);
  }
  // 動物のいない所をさわっても、ゆっくり進む（木や草や空だけをさわる子も、行き止まりにしない）
  function spare(x, y) { if (G.stage !== 'play' || G.t - (G.spareT || -9) < 1.3) return; G.spareT = G.t; const c = on()[tapSeed++ % on().length].color; light(x, Math.min(y, 940), c); if (y > 600) flower(x, y, c); }
  const fingerOn = (a, but) => { for (const f of fingers.values()) if (f.id !== but && f.a === a && f.up) return true; return false; };
  function move(id, x, y) {
    const f = fingers.get(id); if (!f) return; G.idle = 0; f.x = x; f.y = y;
    if (f.kind === 'animal') { const a = f.a; if (!f.up && Math.hypot(x - f.sx, y - f.sy) > 18 && !a.hop && !a.bye && ![...fingers.values()].some(q => q !== f && q.a === a && q.up)) { f.up = true; a.liftTo = 1; dirty = true; G.log.drags++; Music.mute(a.id, true); Music.fx('lift', .9); } if (f.up) { a.x = clamp(x - f.ox * .3, -G.half - 60, G.half + 60); a.y = clamp(y - f.oy + 34, 420, 990); } return; }
    if (f.kind !== 'sweep') return; FX.trail(id, x, y); if (Flora.sweep(x, y) && G.t - (f.ch || 0) > .09) { f.ch = G.t; Music.chime(strum++ * 2 % 10, .3); }
    const a = hitAnimal(x, y); if (a !== f.last && a) { poke(a, .7); solo(a, strum++); } f.last = a;
  }
  // ほかの動物に重ならない所まで、少しずつずらす。押し出せない時は、いちばん近い空いた所へ
  function spread(a) {
    const hit = (x, y) => on().find(b => b !== a && !b.hop && Math.hypot(x - b.x, (y - b.y) * FLAT) < 118); let b;
    for (let k = 0; k < 12 && (b = hit(a.x, a.y)); k++) { const d = dist(a, b) || 1; a.x = clamp(a.x + (a.x - b.x + (k ? 0 : .5)) / d * 40, -G.half, G.half); a.y = clamp(a.y + (a.y - b.y) / d * 24, 612, 930); }
    if (hit(a.x, a.y)) for (let r = 60; r < 700; r += 40) for (let k = 0; k < 16; k++) { const x = a.x + Math.cos(k * TAU / 16) * r, y = a.y + Math.sin(k * TAU / 16) * r / FLAT; if (Math.abs(x) <= G.half && y >= 612 && y <= 930 && !hit(x, y)) { a.x = x; a.y = y; return; } }
  }
  function up(id) {
    const f = fingers.get(id); if (!f) return; fingers.delete(id); FX.endTrail(id); for (const q of Flies.release(id)) light(q.x, q.y, q.color || '#e6ff8a', R() * .25);
    if (f.kind === 'animal' && f.up) { const a = f.a; a.liftTo = 0; a.y = clamp(a.y, 612, 930); a.x = clamp(a.x, -G.half, G.half); spread(a); Music.mute(a.id, false); Music.fx('drop', .9); Music.pan(a.id, clamp(a.x / 900, -.6, .6)); FX.ring(a.x, a.y - 4, a.color); poke(a, .6); const was = edges.length; relink(); const n = nodes.find(n => n.a === a); if (n && n.near.length) { Music.chime(2, .4, now() + .05); Music.chime(5, .4, now() + .15); FX.burst(a.x, a.y - 60, a.color, 12); } }
  }
  function releaseAll() { for (const id of [...fingers.keys()]) up(id); }

  // ---- 毎コマ ----
  function react(e) { const a = G.animals[e.p]; if (!a || (!a.on && !e.solo)) return; const s = a.s; s.hit = Math.max(s.hit, .55 + e.v * .45); s.n++; s.side = -s.side; s.m = e.m; a.susEnd = G.t + e.n; a.susLen = Math.max(.1, e.n); if (e.lead) a.lead = G.t; if (e.solo) { a.solo = G.t; FX.rise(a.x + (R() - .5) * 60, a.y - 190 * depth(a.y), a.color); } }
  function hint(dt) {
    G.idle += dt; if (G.stage !== 'play') { hintT = 0; return; } /* 指を置いたままでも、動かなければ手引きを出す */ const p = list.find(a => !a.on && a.spot >= 0), wait = p ? 2.5 : 6; if (p && G.t - p.peekT > 14) { joinIn(p); Guide.hide(); return; } if (G.idle < wait) return; hintT += dt;
    if (p) { const s = spotOf(p.spot); Guide.tap(s.x, s.y - 85 * s.s); return; } if (hintT > 7) { hintT = -4; hintN++; Guide.hide(); return; } if (hintT < 0) return; if (dirty) relink();
    const alone = nodes.find(n => n.a && !n.near.length), m = G.animals.mari; if (hintN % 2 && alone && nodes.length > 1) { const q = nodes.filter(n => n !== alone && n.a).sort((x, y) => dist(x, alone) - dist(y, alone))[0]; if (q) { const d = dist(alone, q), k = 1 - 150 / d; Guide.drag(alone.x, alone.y - 80, lerp(alone.x, q.x, k), lerp(alone.y, q.y, k) - 80); return; } }
    if (hintN % 2 && nodes.length > 2) { Guide.drag(-240, 884, 230, 884); return; } // みんなつながっている時は、草地をなぞる見本（花とほたると動物が鳴る）
    const t = nodes.filter(n => n.a).sort((x, y) => y.near.length - x.near.length)[0]; if (t) Guide.tap(t.a.x, t.a.y - 90 * depth(t.a.y));
  }
  function update(dt) {
    G.t += dt; const t = G.t, B = beat(); G.beat = B; for (let i = cueT.length; i--;) if (cueT[i][0] <= t) { const f = cueT[i][1]; cueT.splice(i, 1); f(); }
    if (G.stage !== 'intro') G.intro = Math.max(0, G.intro - dt / 1.1); Music.heard(react); if (nextAt && now() >= nextAt.at) { const n = nextAt; nextAt = null; n.last ? startFinale() : enter(G.scene + 1); } if (G.stage === 'finale') runFinale(); if (G.chain) runChain();
    for (const a of list) {
      const s = a.s; s.t = t; s.beat = B; s.hit *= Math.exp(-dt * 6.5); s.sus = clamp((a.susEnd - t) / a.susLen); s.solo = clamp(1.2 - (t - a.solo) * 2); s.happy = t < a.glad ? 1 : 0; a.jump = Math.max(0, a.jump - dt * 2.4); a.lift = lerp(a.lift, a.liftTo, 1 - Math.exp(-dt * 14)); s.lift = a.lift;
      if (t > a.blinkAt) { const u = (t - a.blinkAt) / .16; s.blink = Math.sin(Math.PI * clamp(u)); if (u > 1) { s.blink = 0; a.blinkAt = t + 1.6 + R() * 3.6; } }
      if (a.spot >= 0 && !a.on) a.peek = Math.min(1, a.peek + dt * 1.7);
      if (a.hop) { a.hop = Math.max(0, a.hop - dt / 1.15); const u = 1 - a.hop; a.x = lerp(a.x0, a.x1, u); a.y = lerp(a.y0, a.y1, u); a.air = Math.abs(Math.sin(u * Math.PI * 3)) * 78 * (1 - u * .4); if (!a.hop) { a.air = 0; if (a.bye) { a.on = false; a.bye = 0; Music.fx('rustle', .5); } else landed(a); } } else a.air = Math.sin(Math.PI * Math.min(1, a.jump)) * 34 * (a.jump > 0 ? 1 : 0) + a.lift * 46;
    }
    if (dirty) relink(); fl.length = 0; for (const f of fingers.values()) if (f.kind === 'sweep') fl.push(f); FX.update(dt, t, B); Sky.update(dt, t, B, G.look ?? 0); Flies.update(dt, t, fl); Flora.update(dt, t, B); Guide.update(dt, t); hint(dt);
    if (G.fade < 1) { G.fade = Math.min(1, G.fade + dt / 3.2); if (G.fade >= 1) { G.prev = null; World.drop([G.look]); } } else if (G.stage !== 'intro') World.get(G.scene < 3 ? G.scene + 1 : G.scene === 3 ? 4 : 0, 3);
    if (G.scene >= 2 && G.stage === 'play' && t - (G.starT ?? t - 6) > 11) { G.starT = t; Sky.shoot(); }
  }
  const links = () => edges;
  const state = () => ({ t: +G.t.toFixed(2), stage: G.stage, scene: G.scene, concert: G.concert, lit: lit(), need: need(), here: on().map(a => a.id), peek: list.filter(a => !a.on && a.spot >= 0).map(a => ({ id: a.id, x: spotOf(a.spot).x, y: spotOf(a.spot).y - 85 * spotOf(a.spot).s })), animals: on().map(a => ({ id: a.id, x: a.x, y: a.y, hop: a.hop })), chain: G.chain ? G.chain.size : 0, flowers: Flora.flowers.length, bells: Flora.bells.length, edges: edges.length, pass: Music.passNo, log: G.log });
  return { G, list, setup, begin, down, move, up, releaseAll, update, links, state, depth, spotOf, show, HOLLOW, get beat() { return G.beat || 0; } };
})();
