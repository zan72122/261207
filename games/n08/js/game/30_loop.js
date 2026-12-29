/* ===== 指・おまかせ運転・毎フレームの更新 ===== */
const PX = () => Math.min(innerWidth / 1194, innerHeight / 834), scr = p => G.st.screen(p);
function near(list, pos, f, r) { let best = null, bd = r * PX(); for (const o of list) { const q = scr(pos(o)), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; best = o; } } return best; }
/* 指の先の 3D の位置：木の前では立てた面、台の上では寝た面。つなぎ目はなめらか */
function dragPoint(f) { const r = f.ray, k = (.35 - r.origin.z) / r.direction.z, p = r.at(k, V3()); if (p.y >= .98) return p; const t = f.on(.98); return t.z < .35 || t.z > 2.4 ? V3(p.x, Math.max(.75, p.y), clamp(t.z, .35, 1.75)) : t; }
const jarPos = () => HOME.mixer.clone().add(V3(0, .42, 0)), parPos = () => HOME.parfait.clone().add(V3(0, .24, 0));

function mixerTap() {
  const s = G.stations.mixer, M = G.mixer; M.boing(2.2); if (s.st === 'spin') { s.boost = Math.min(1.5, s.boost + .8); M.face.smile(1); G.fx.spark(jarPos(), { n: 6, spread: .5, size: .18 }); note(Math.floor(s.k * 8) + 2, { inst: 'music', vel: .4 }); return; } if (s.st === 'idle' && s.items.length && startMix()) return;
  if (s.st === 'idle') { const b = basketFruits(); M.lid(1); G.tl.after(.9, () => G.stations.mixer.st === 'idle' && !G.stations.mixer.items.length && M.lid(0)); M.face.smile(1); sfx().pop(4, 0, .7); if (b.length) feed('mixer', takeOut(G.R.pick(b))); }
}
function onDown(f) {
  G.bfly.scatter(f.ray.at(5, V3()));   G.snd.wake(); S.idle = 0; S.touches++; G.finger = f; const d = f.data, P = S.phase;
  if (P === 'grow') { const h = G.tree.hit(f.ray); if (h) G.fx.spark(h.point, { n: 8, spread: .6, size: .24 }); return growTree(); }
  if (P === 'rain') return rainBurst(9); if (P === 'scoop') { d.scoop = 0; d.last = { x: f.x, y: f.y }; return void scoop(f.on(.7)); }
  if (P === 'party') { const a = near(G.hungry, a => a.headPos, f, 130); treat(a || undefined); return; }
  if (P === 'free') {
    const ask = G.spot.filter(c => c && c.state === 'ask'), cu = near(ask, c => c.bubble.group.position, f, 66) || near(ask, c => c.a.headPos, f, 74), ready = [...G.products].filter(p => p.st === 'tray');
    const pr = near(ready, p => p.g.group.position.clone().add(V3(0, .17, 0)), f, 58); if (pr) { d.prod = pr; pr.st = 'held'; pr.g.boing(1.2); sfx().tok(4, .5, .7); return; }
    if (cu) { const p = ready.find(p => p.kinds.includes(cu.want)) || ready[0]; if (p) return void serve(p, cu); cu.eager = 1; cu.a.joy(1); cu.bubble.s.kick(4); sfx().chirp(VOICE[cu.kind], 'ask', panOf(cu.a.pos.x)); G.mixer.boing(1.6); for (const q of basketFruits()) if (q.kind === cu.want) q.sq = 1; return; }
    const hung = near(G.slots.filter(s => s.f && (s.f.st === 'hang' || s.f.st === 'grow' && s.f.g > .6)).map(s => s.f), q => q.position, f, 50); if (hung) { hung.st = 'hang'; d.fruit = hung; d.tied = true; hung.sq = .6; sfx().pop(2, panOf(hung.position.x), .5); return; }
    const inJar = near([1], jarPos, f, 84); const b = near(basketFruits(), q => q.position, f, inJar ? 30 : 50); if (b) { d.fruit = takeOut(b); return; }
    if (inJar || near([1], () => HOME.mixer.clone().add(V3(0, .14, .2)), f, 70)) return mixerTap();
    if (near([1], parPos, f, 66)) { const s = G.stations.parfait; s.glass && s.glass.boing(1.8); note(5, { inst: 'bell', vel: .3 }); const b = basketFruits(); if (b.length && canFeed('parfait')) feed('parfait', takeOut(G.R.pick(b))); return; }
    if (near([1], () => HOME.basket.clone().add(V3(0, .12, 0)), f, 92)) { G.basket.boing(2.2); sfx().tok(-3, -.4, .9); G.pile.wake(G.bowl.list); for (const b of G.bowl.list) b.v.set(rnd(-.4, .4), rnd(1.2, 2.0), rnd(-.4, .4)); return; }
    const h = G.tree.hit(f.ray); if (h) { d.tree = h; return tapTree(h); }
  }
  const an = near([G.keeper, ...[...G.crowd].map(c => c.a)], a => a.headPos.add(V3(0, -.10, 0)), f, 62); if (an) { an.joy(1); an.boing(2); sfx().chirp(VOICE[an.kind], 'joy', panOf(an.pos.x)); hearts(an, 3); return; }
  for (const b of G.bushes) { const h = b.hit(f.ray); if (h) { b.boing(2); sfx().rustle(.7, panOf(h.point.x)); G.fx.throw('petal', h.point, { n: 6, colors: [oklch(.66, .15, 142), oklch(.90, .07, 5)], up: .9, speed: .6, size: .032, life: 2 }); return; } }
  const l = near(G.lamps, o => o.position, f, 46); if (l) { l.userData.k = 1; note(G.lamps.indexOf(l) * 2 + 4, { inst: 'bell', vel: .35, pan: panOf(l.position.x) }); G.fx.spark(l.position, { n: 6, spread: .4, size: .18 }); return; }
  /* どこをさわっても、その場所が返事をする */
  const p = f.on(.61), D = G.room.table, onT = p.x > D[0] && p.x < D[1] && p.z > D[2] && p.z < D[3], up = f.ray.direction.y > -.05; let q = p; if (!onT) { q = f.ray.at(7, V3()); if (!up) for (let t = 3; t < 14; t += .12) { const r = f.ray.at(t, V3()); if (r.y < hill(r.x, r.z)) { q = r; G.meadow.touch(r); sfx().rustle(.4, panOf(r.x)); G.fx.throw('petal', r.clone().add(V3(0, .08, 0)), { n: 4, colors: [oklch(.97, .015, 95), oklch(.90, .12, 95)], up: 1, speed: .5, size: .024, life: 2 }); break; } } } G.fx.spark(q, { n: 5, spread: .3, size: .15 }); note(Math.floor(f.x / innerWidth * 7), { inst: 'music', vel: .3, pan: f.x / innerWidth * 1.4 - .7 }); if (q.y > 2.3) { G.garland.breeze(2); G.far.gust(5); }
}
function onMove(f) {
  S.idle = 0; const d = f.data; G.finger = f; if (S.phase === 'scoop' && d.last) { const m = Math.hypot(f.x - d.last.x, f.y - d.last.y); if (m > 130 * PX()) { d.last = { x: f.x, y: f.y }; scoop(f.on(.7)); } return; }
  if (S.phase === 'grow' && f.moved) { d.g = (d.g || 0) + 1; if (d.g % 14 === 0) growTree(); return; }
  if (d.fruit) { const q = d.fruit, p = dragPoint(f); if (d.tied) { if (!q.slot || q.st !== 'hang') { d.fruit = null; return; } const r = hangRest(q), v = p.clone().sub(r); v.z = 0; const L = v.length(); q.pull = v.clone().multiplyScalar(Math.min(1, .17 / Math.max(.17, L)) * .75); G.tree.sx.t = clamp(v.x, -.4, .4) * .22; if (L > .27) { q.pull = null; G.tree.sx.t = 0; pick(q); G.tree.boing(.9, -Math.sign(v.x)); d.tied = false; } } else if (q.st === 'held') { q.to = p.add(V3(0, .085, 0)); q.big = 1; } return; }
  if (d.prod && f.moved) { const P = d.prod, r = f.ray, k = (.40 - r.origin.z) / r.direction.z, p = r.at(k, V3()); P.to = V3(p.x, Math.max(.62, p.y - .17), p.z + (p.y < .9 ? .5 : 0)); return; }
  if (d.tree && f.moved && S.phase === 'free') { const h = G.tree.hit(f.ray); d.m = (d.m || 0) + 1; if (h && d.m % 9 === 0) shakeTree(h, .6); if (h && d.m % 26 === 0) tapTree(h); }
}
function onUp(f) {
  G.snd.wake(); const d = f.data; if (G.finger === f) G.tl.after(.8, () => { if (G.finger === f) G.finger = null; });
  if (d.fruit) { const q = d.fruit; q.to = null; if (d.tied) { G.tree.sx.t = 0; q.pull = null; if (q.slot && q.st === 'hang') { if (!f.moved) toBasket(pick(q)); else q.sw.kick(5); } return; } if (q.st !== 'held') return; if (S.phase !== 'free') { q.st = 'fly'; G.tl.tween({ t: .3, on: k => q.g = Math.max(.01, 1 - k) }).then(() => q.free()); return; }
    const J = near([1], () => HOME.mixer.clone().add(V3(0, .55, 0)), f, 125), R = near([1], () => HOME.parfait.clone().add(V3(0, .35, 0)), f, 110), a = f.moved && near([G.keeper, ...[...G.crowd].filter(c => c.state === 'ask' || c.state === 'seat').map(c => c.a)], a => a.headPos.add(V3(0, -.15, 0)), f, 92);
    if (!f.moved) { const k = canFeed('mixer') && (G.stations.mixer.items.length || !canFeed('parfait') || G.R() < .5) ? 'mixer' : canFeed('parfait') ? 'parfait' : 'mixer'; feed(k, q); } else if (J && (!R || G.stations.mixer.st === 'idle')) feed('mixer', q); else if (R) feed('parfait', q); else if (a) eatFruit(q, a); else toBasket(q); return; }
  if (d.prod) { const P = d.prod; P.to = null; if (P.st !== 'held') return; const ask = G.spot.filter(c => c && c.state === 'ask'), c = f.moved ? near(ask, c => c.a.headPos.add(V3(0, -.2, 0)), f, 190) || near(ask, c => c.bubble.group.position, f, 120) : ask.find(c => P.kinds.includes(c.want)) || ask[0]; P.st = 'tray'; P.t = 0; if (c && S.phase === 'free') serve(P, c); else if (P.slot !== undefined) { P.st = 'back'; G.tl.hop(P.g.group, traySlot(P.slot), { t: .32, h: .15 }).then(() => { if (P.st === 'back') { P.st = 'tray'; P.t = 0; } }); } }
}

/* さわらないとき：ペンギンが手本を見せながら店を進める */
function autopilot(dt) {
  if (S.phase !== 'free') return; const k = G.keeper, calm = S.idle > (S.touches ? 7 : 2.4), B = basketFruits(), hang = G.slots.filter(s => s.f && s.f.st === 'hang').map(s => s.f);
  /* かごがいっぱいなら、手が止まっているあいだに果物が自分からとびこむ */
  G.selfT = (G.selfT || 0) + dt; if (!calm && B.length >= 9 && G.selfT > 3.2) { G.selfT = 0; const t = canFeed('mixer') ? 'mixer' : canFeed('parfait') ? 'parfait' : null; if (t) feed(t, takeOut(G.R.pick(B))); }
  if (!calm) { G.autoOn = false; if (S.idle > 2.6 && G.tl.time - (G.hintAt || 0) > 2.1) { G.hintAt = G.tl.time; hint(B, hang); } return; } G.autoOn = true; G.autoT = (G.autoT ?? .5) - dt; if (G.autoT > 0) return; const m = canFeed('mixer'), p = canFeed('parfait'), want = G.spot.filter(c => c && c.state === 'ask').map(c => c.want);
  if (B.length && (m || p) && (B.length > 5 || B.length > 2 && want.length || hang.length < 2)) { const t = m && (!p || G.stations.mixer.items.length || !G.stations.parfait.items.length && G.R() < .5) ? 'mixer' : p ? 'parfait' : 'mixer', q = B.find(f => want.includes(f.kind)) || G.R.pick(B); k.look(t === 'mixer' ? jarPos() : parPos()); k.wave(.5); feed(t, takeOut(q)); G.autoT = .85; return; }
  if (hang.length && B.length < 11) { const q = hang.find(f => want.includes(f.kind)) || G.R.pick(hang); k.look(q.position.clone()); k.pose.arm = [1.6, .6]; G.tl.after(.5, () => k.pose.arm = [0, 0]); k.boing(1); toBasket(pick(q)); G.autoT = .75; return; }
  if (G.slots.some(s => !s.f)) { const s = G.R.pick(G.slots.filter(s => !s.f)); k.look(G.tree.point(s.i, s.dir)); k.joy(1); G.tl.after(.25, () => tapTree({ i: s.i, dir: s.dir, point: G.tree.point(s.i, s.dir) })); G.autoT = 1.5; return; } G.autoT = .6;
}
function hint(B, hang) { const ask = G.spot.find(c => c && c.state === 'ask'), P = [...G.products].find(p => p.st === 'tray'); if (P && ask) { P.g.boing(1.8); ask.bubble.s.kick(4); ask.a.joy(1); return; } if (B.length >= 2 && (canFeed('mixer') || canFeed('parfait'))) { G.mixer.boing(1.4); G.mixer.face.smile(1.2); G.mixer.lid(.8); G.tl.after(.8, () => G.stations.mixer.st === 'idle' && G.mixer.lid(0)); for (const f of B.slice(0, 4)) f.sq = 1; G.keeper.look(jarPos()); return; } if (hang.length) { for (const f of hang) { f.sq = .8; f.sw.kick(rnd(-3, 3)); } G.keeper.look(hang[0].position.clone()); return; } shakeTree(null, .8); G.keeper.look(G.tree.point(0, V3(0, 0, 1))); }

function update(dt) {
  const T = G.tl, t = T.time; T.step(dt); S.idle += dt; const f = G.finger; G.until = G.until.filter(([fn, res]) => fn() ? (res(), false) : true);
  if (S.phase === 'free') G.timeT = G.time > 1 ? 2 : S.here / NEED * .62; G.time += (G.timeT - G.time) * (1 - Math.exp(-(G.timeT === 2 ? 1.1 : 1.6) * dt)); if (G.timeT === 2 && G.time > 1.985) { G.time = 0; G.timeT = 0; } applyTime(dt);
  autopilot(dt); stepMix(dt); stepProducts(dt); stepGuests(dt); S.big = damp(S.big, S.bigT, 3.2, dt); G.tree.grow = S.big * S.big * (3 - 2 * S.big);
  if (S.phase === 'grow') { S.gt = (S.gt || 0) - dt; if (S.idle > 1.6 && S.gt <= 0) { S.gt = .72; growTree(); } } else if (S.phase === 'rain') { G.dropT += dt * (G.dropT < 0 ? 1 : 24); while (G.dropT > 1 && G.drop.length) { G.dropT--; dropFruit(G.drop.pop()); } if (G.drop.length && G.R() < dt * 2.2) G.tree.boing(1.1, rnd(-1, 1)); } else if (S.phase === 'scoop') { G.scoopT -= dt; if (G.scoopT <= 0) scoop(); } else if (S.phase === 'party') { G.partyT -= dt; if (G.partyT <= 0 && G.hungry.length) treat(); }
  if (G.trem) G.tree.rustle(dt * 5), G.tree.sx.kick(rnd(-9, 9) * dt * 6);
  G.tree.update(dt); for (const b of G.bushes) b.update(dt); G.meadow.update(dt); G.bfly.glow = G.lamp * .6; G.bfly.call(S.phase === 'free' && f && f.ray && !f.data.fruit && !f.data.prod ? dragPoint(f) : null); G.bfly.update(dt); G.out.update(dt); G.far.update(dt); G.garland.update(dt); G.board.update(dt); G.basket.update(dt); G.mixer.update(dt);
  /* 机から出ていった果物・大きなグラスの壁 */
  for (const h of G.pile.heads) h.p.copy(h.a.headPos).add(V3(0, -.04, -.05)); G.pile.step(dt);
  for (const q of G.fruits.live) {
    if (q.sq > 0) q.sq = Math.max(0, q.sq - dt * 1.9); if (q.sw) q.sw.step(dt);
    if ((q.st === 'hang' || q.st === 'grow' || q.st === 'bus') && q.slot) { const p = hangRest(q); if (q.pull) p.add(q.pull); q.position.copy(p); q.rotation.set(0, q.yaw, q.sw.x * .22 + (q.pull ? q.pull.x * .8 : 0)); }
    else if (q.st === 'held' && q.to) { q.position.lerp(q.to, 1 - Math.exp(-24 * dt)); q.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(.1, 0, Math.sin(t * 8) * .14)), 1 - Math.exp(-10 * dt)); }
    else if (q.st === 'mix') { const L = G.stations.mixer.items, i = L.indexOf(q); q.position.copy(G.mixer.inside(Math.max(0, i), 3)); q.rotation.set(G.mixer.a * .7 + i, G.mixer.a * .4, i); }
    else if (q.st === 'hand' && q.follow) q.position.copy(q.follow.hand).add(V3(0, .03, .03));
    else if (q.st === 'bite' && q.follow) { q.position.copy(mouth(q.follow)); q.rotation.set(.2, 0, Math.sin(t * 16) * .10); }
    else if (q.st === 'crown') { q.position.copy(HOME.giant).add(q.o).add(V3(0, G.giant.y * 2.75, 0)); q.rotation.set(.35 * Math.cos(q.a), q.a, -.35 * Math.sin(q.a)); }
    q.bk = damp(q.bk || 0, q.st === 'held' && q.big ? .16 : 0, 14, dt); const w = 1 + (q.sq > 0 ? Math.sin((1 - q.sq) * 19) * .18 * q.sq : 0), g = (q.g ?? 1) * (q.sizeK ?? 1) * (1 + q.bk) * (['basket', 'rain', 'hang', 'grow', 'bus', 'held', 'fly', 'mix', 'top', 'crown', 'hand', 'bite', 'want'].includes(q.st) && !(G.stow && q.st === 'top') ? 1 : .001); q.scale.set(g / Math.sqrt(w), g * w, g / Math.sqrt(w)); q.glow = q.st === 'bus' ? .30 * G.glow : .10 * G.glow;
  }
  for (const P of G.products) if (P.st === 'held' && P.to) P.g.group.position.lerp(P.to, 1 - Math.exp(-22 * dt));
  /* 道具の出し入れ（山場のあいだは引っこむ） */
  const w = 1 - G.stow; for (const [o, h, k] of [[G.basket.group, HOME.basket, 1], [G.mixer.group, HOME.mixer, 1], [G.tray.group, HOME.tray, 1]]) { o.visible = w > .02; if (o !== G.basket.group) o.scale.setScalar(Math.max(.01, w)); else o.scale.multiplyScalar(Math.max(.01, w)); } { const s = G.stations.parfait; if (s.glass && G.stow) s.glass.group.visible = false; else if (s.glass) s.glass.group.visible = true; }
  for (const g of G.glasses) g.update(dt); for (const g of G.trophies) g && g.update(dt);
  /* 動物 */
  const ff = f && f.ray ? dragPoint(f) : null, list = [G.keeper, ...[...G.crowd].map(c => c.a)]; for (const a of list) { if (!a.group.visible) continue; a.baseY = hill(a.pos.x, a.pos.z); const x0 = Math.floor(a.phase / Math.PI); a.update(dt); if (Math.floor(a.phase / Math.PI) !== x0 && a.speed > .3) sfx().step(a.pos.z > -2 ? .7 : .3, panOf(a.pos.x)); }
  if (S.phase === 'free') { if (ff && (f.data.fruit || f.data.prod)) { G.keeper.look(ff); for (const c of G.crowd) if (c.state !== 'walk' && c.state !== 'served') c.a.look(ff); G.looked = true; } else if (G.looked) { G.looked = false; for (const c of G.crowd) c.a.look(null); G.keeper.look(null); } }
  for (const c of G.crowd) { const h = c.a.headPos, B = c.bubble; B.group.position.set(h.x + .17, h.y + .38 * Math.max(1, c.a.size) + (c.a.kind === 'rabbit' ? .16 : 0), h.z + .10); B.group.rotation.x = -.16; B.update(dt); if (c.wantF) { const s = B.k || 0; B.group.updateMatrixWorld(true); c.wantF.position.copy(B.group.localToWorld(V3(0, -.01, .42))); c.wantF.rotation.set(-.1, Math.sin(t * 1.4) * .35, Math.sin(t * 2.2) * .1); c.wantF.g = Math.max(.01, s); if (c.state !== 'ask' && s < .05) { c.wantF.free(); c.wantF = null; } } }
  G.fruits.update(); for (const l of G.lamps) { l.userData.k = damp(l.userData.k || 0, 0, 1.6, dt); l.rotation.z = Math.sin(t * 1.1 + l.position.x * 2) * .05 + Math.sin(t * 9) * .30 * l.userData.k; }
  /* 接地影 */
  const C = G.contact, ty = .604; C.begin(); for (const a of list) if (a.group.visible) C.add(a.pos.x, hill(a.pos.x, a.pos.z) + .02, a.pos.z + .02, .36 * a.size, .30 * a.size, .50 * clamp(1 - a.y * 1.2, .2, 1)); if (w > .3) { C.add(HOME.basket.x, ty, HOME.basket.z + .02, .46, .42, .5 * w); C.add(HOME.mixer.x, ty, HOME.mixer.z + .02, .36, .32, .5 * w); C.add(HOME.tray.x, ty, HOME.tray.z + .02, .62, .30, .32 * w); } for (const g of G.glasses) { const p = g.group.position; if (g.group.visible && p.y < .70) C.add(p.x, ty, p.z + .01, g.r * 1.35 * g.size, g.r * 1.2 * g.size, .40); } C.end();
  G.fx.update(dt); G.st.updateCamera(dt); G.snd.level = { gather: 2, grow: 3, bloom: 3, fruit: 1, rain: 4, scoop: 3, party: 4, finale: 3 }[S.phase] ?? (S.here < 2 ? .5 : S.here < 7 ? 1 : 2);
}

/* 音：m08 の Sound に、この庭だけの効果音と曲を足す（部品の中身は書きかえない） */
function addSounds() {
  const s = G.snd, on = f => (...a) => { if (s.ac && s.ac.state === 'running') f(...a); }; Object.assign(s.sfx, {
    pluck: on((p = 0, pan = 0) => { const t = s.now, d = s.out(pan, .25), f = 300 * 2 ** (p / 12); s.osc('sine', f, t, .10, .26, { to: f * 1.9, bend: .05, dest: d, a: .003 }); s.noise(t, .05, .06, { f: 1300, dest: d, a: .002 }); s.osc('triangle', f * 2, t + .05, .16, .05, { dest: d }); }),
    rustle: on((v = 1, pan = 0) => { const t = s.now, d = s.out(pan, .15); for (let i = 0; i < 4; i++) s.noise(t + i * .055 + Math.random() * .02, .10, .034 * v, { f: 1500 + Math.random() * 1100, to: 900, q: .9, dest: d, a: .02 }); }),
    whir: on((len = 2, pan = 0) => { const t = s.now, d = s.out(pan, .1); s.osc('triangle', 98, t, len, .075, { to: 190, bend: len * .5, dest: d, a: .15, sus: .5 }); s.osc('sine', 196, t, len, .05, { to: 392, bend: len * .5, dest: d, a: .2, sus: .4 }); s.noise(t, len, .035, { f: 500, to: 900, q: 1.2, dest: d, a: .2 }); }),
    pour: on((len = 1, pan = 0) => { const t = s.now, d = s.out(pan, .15); s.noise(t, len, .05, { f: 500, to: 1100, q: 2.2, dest: d, a: .08 }); for (let i = 0; i < 9; i++) { const f = 300 + i * 45 + Math.random() * 60; s.osc('sine', f, t + i * len / 9, .06, .06, { to: f * 1.5, dest: d, a: .006 }); } }),
    slurp: on((pan = 0) => { const t = s.now, d = s.out(pan, .12); s.osc('sine', 260, t, .20, .10, { to: 520, dest: d, a: .03 }); s.noise(t, .18, .035, { f: 700, to: 1300, q: 3, dest: d, a: .03 }); }),
    bonk: on((p = 0, pan = 0) => { const t = s.now, d = s.out(pan, .2), f = 240 * 2 ** (p / 24); s.osc('sine', f, t, .16, .20, { to: f * 1.6, bend: .05, dest: d, a: .003 }); })
  });
  const _ = null, C = [0, 4, 7], Am = [-3, 0, 4], F = [5, 9, 12], Gc = [7, 11, 14], Em = [4, 7, 11], Dm = [2, 5, 9], up = L => L.map(b => b.map(n => n === null ? n : n + 2)); PARTS.SONG = { // ニ長調の新しい曲
    chords: up([C, Am, F, Gc, C, Em, F, Gc, Am, Em, F, C, Dm, Gc, C, C]), melody: up([[12, _, 7, _, 4, 7], [9, _, 12, _, _, _], [9, _, 12, _, 17, 16], [14, _, _, _, 11, 12], [16, _, 12, _, 7, _], [11, _, 16, _, _, _], [17, 16, 14, _, 12, _], [14, _, _, _, _, _], [21, _, 16, _, 12, _], [19, _, 16, _, _, _], [17, _, 12, _, 9, 12], [16, _, _, _, 14, 12], [14, _, 17, _, 21, _], [19, _, 14, _, 11, _], [12, _, 16, _, 19, _], [12, _, _, _, _, _]]),
    counter: up([[_, 4, 7, _, 12, _], [_, 0, 4, _, 9, _], [_, 5, 9, _, 12, _], [_, 7, 11, _, 14, _], [_, 4, 7, _, 12, _], [_, 4, 7, _, 11, _], [_, 5, 9, _, 5, _], [_, 7, 11, 14, 19, _], [_, 4, 9, _, 4, _], [_, 7, 11, _, 7, _], [_, 5, 9, _, 5, _], [_, 7, 12, _, 7, _], [_, 5, 9, _, 14, _], [_, 7, 11, _, 17, _], [_, 7, 12, _, 7, _], [_, 7, 12, 16, 24, _]]) };
}
/* 大きなグラスは、降ってくる果物にとって「かべ」。口から入った果物は中へ */
function giantWall(b) { if (!G.giant.group.visible || G.stow < .9) return; const c = HOME.giant, dx = b.p.x - c.x, dz = b.p.z - c.z, d = Math.hypot(dx, dz) || 1e-4, y = b.p.y - c.y, H = 1.21; if (y < 0 || y > H + b.r) return; const R = (y > H * .22 ? G.giant.rad(clamp(y / 2.75, 0, .42)) * 2.75 : .16) + .02; if (b.o.eat || y > H - .10 && d < R - b.r * .3) { b.o.eat = 1; const m = Math.max(.02, R - .04 - b.r), lo = c.y + .36; if (d > m) { b.p.x = c.x + dx * m / d; b.p.z = c.z + dz * m / d; b.touch = 1; } if (b.p.y < lo) { b.p.y = lo; b.touch = 1; } return; } if (d < R + b.r) { const k = (R + b.r) / d; b.p.x = c.x + dx * k; b.p.z = c.z + dz * k; b.touch = 1; } }
function tableWall(b) { giantWall(b); const [x0, x1, z0, z1, ty] = G.room.table; if (b.p.y > ty && b.p.y < ty + .42 && b.p.z > z0 && b.p.x > x0 - .1 && b.p.x < x1 + .1) { b.p.x = clamp(b.p.x, x0 + b.r, x1 - b.r); b.p.z = Math.min(b.p.z, z1 - b.r * .8); if (b.p.z < z0 + b.r) b.p.z = z0 + b.r; } else if (b.p.y < ty - .1 && b.p.x > x0 && b.p.x < x1 && b.p.z > z0 - b.r && b.p.z < z1 + b.r) b.p.z = b.p.z > 1.1 ? z1 + b.r : z0 - b.r; }

(async () => {
  Object.assign(G, { until: [], products: new Set(), glasses: new Set(), spot: [null, null, null], crowd: new Set(), cameNow: new Set(), stow: 0, drop: [], tops: [], hungry: [] }); await buildStage(); G.set.light = [.86, 0, 0]; G.st.capture(); addSounds(); buildYard(); G.pile.wall = tableWall;
  new PARTS.Touch({ el: G.st.renderer.domElement, camera: G.cam, down: onDown, move: onMove, up: onUp }); for (let i = 0; i < 4; i++) update(1 / 60); G.st.capture(); G.st.renderer.compile(G.scene, G.cam); for (const i of [1, 6, 9]) sprout(G.slots[i % G.slots.length]);
  G.st.render(); if (/[?&]hold/.test(location.search)) document.getElementById('cover').remove(); else COVER.bye(); G.st.run(update);
  window.__game = { S, G, state: () => ({ phase: S.phase, picked: S.picked, basket: G.bowl.list.length, tree: G.slots.filter(s => s.f).length, made: S.made, mixer: G.stations.mixer.st + G.stations.mixer.items.length, parfait: G.stations.parfait.st + G.stations.parfait.items.length, tray: G.tray.items.filter(Boolean).length, customers: S.customers, here: S.here, crowd: G.crowd.size, types: [...S.types], loop: S.loop, big: +S.big.toFixed(2), scoop: S.scoop, fed: S.fed, flags: G.garland.count, chalk: G.board.count, trophies: G.trophies.length, time: +G.time.toFixed(2), live: G.fruits.live.size, pile: G.pile.B.length, glasses: G.glasses.size, idle: +S.idle.toFixed(1), ms: G.st.ms }),
    sim: async (sec, dt = 1 / 60) => { for (let i = 0, n = Math.round(sec / dt); i < n; i++) { update(dt); for (let k = 0; k < 6; k++) await null; } }, screen: p => scr(V3(...p)), touch: { down: onDown, move: onMove, up: onUp }, fn: { quick: () => { for (const c of [...G.crowd]) if (c.seat === undefined) { c.a.group.visible = false; c.a.busy = false; c.bubble.show(false); if (c.wantF) c.wantF.free(); G.crowd.delete(c); } G.spot = [null, null, null]; for (const k of KINDS) S.types.add(k); S.picked = Math.max(S.picked, 30); for (let i = 0; i < NEED; i++) { if (S.here >= NEED) break; const k = nextGuest(); if (!k) break; const a = actorOf(k); a.busy = true; G.cameNow.add(k); a.group.visible = true; a.bubble ??= new PARTS.Bubble({ size: .235 }); if (!a.bubble.group.parent) G.scene.add(a.bubble.group); a.bubble.show(false); const n = [...G.crowd].filter(c => c.seat !== undefined).length; if (n >= NEED) break; a.pos.copy(SEATS[n]); a.face = a.faceT = 0; a.group.rotation.y = 0; G.crowd.add({ a, k, kind: a.kind, state: 'seat', seat: n, t: 0, spot: -1, bubble: a.bubble }); S.here++; S.customers++; G.garland.add({ map: G.faces.map, uv: G.faces.uv[a.kind] }); } }, tapTree, sprout, pick, toBasket, feed, festival, arrive, addTrophy } }; window.done = 1;
})().catch(e => { console.error(e.stack || e); window.done = 1; window.err = String(e); });
