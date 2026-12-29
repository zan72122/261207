/* ===== 指・おまかせ運転・毎フレームの更新 ===== */
const PX = () => Math.min(innerWidth / 1194, innerHeight / 834), scr = p => { const q = p.clone().project(G.cam); return { x: (q.x * .5 + .5) * innerWidth, y: (-q.y * .5 + .5) * innerHeight }; };
function near(list, pos, f, r) { let best = null, bd = r * PX(); for (const o of list) { const q = scr(pos(o)), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; best = o; } } return best; }
const onTray = (t, f) => { const h = V3(), n = V3(0, 1, 0).applyQuaternion(t.group.quaternion), p = new THREE.Plane().setFromNormalAndCoplanarPoint(n, t.group.position); if (!f.ray.intersectPlane(p, h)) return false; const l = t.group.worldToLocal(h); return Math.abs(l.x) < .56 && Math.abs(l.z) < .42; };
const inOven = f => { const O = G.oven, r = f.ray.clone().applyMatrix4(O.body.matrixWorld.clone().invert()); return r.intersectsBox(new THREE.Box3(V3(-.78, .05, -.5), V3(.78, 1.7, .62))); };

function onDown(f) {
  G.snd.wake(); S.idle = 0; S.touches++; G.autoT = 0; G.finger = f; const d = f.data, P = S.phase;
  if (P === 'toss') return toss(); if (P === 'deco') return deco(); if (P === 'load') return push(); if (P === 'party') return slice();
  if (P === 'bigbake') { S.boost = Math.min(1, S.boost + .5); G.oven.boing(2); G.fx.spark(G.oven.mouthPos(.1), { n: 8, color: oklch(.80, .16, 60), spread: .5, size: .2, up: .7 }); G.snd.note(G.snd.chordNote(Math.floor(S.bigBake * 8)), { inst: 'music', vel: .5, pan: -.3 }); G.team.forEach((a, i) => (i + S.touches) % 3 === 0 && a.joy(1)); return; }
  if (P === 'free' || P === 'bigknead') { const g = G.dough.mesh.visible && G.dough.grab(f.ray); if (g) { d.dough = g; d.y = g.point.y; d.p0 = f.on(g.point.y); d.last = d.p0.clone(); sfx().squish(.7, panOf(g.point.x)); G.dough.jiggle(.35); if (P === 'bigknead') G.team.forEach(a => a.joy(1)); return; } }
  if (P === 'free') {
    const c = near(G.cutters.filter(c => !c.busy), c => c.group.position, f, 62); if (c) { d.cut = c; c.lift.kick(2.6); sfx().tok(c.home.x * 2 + 2, panOf(c.home.x)); return; }
    const rt = G.trays.find(t => t.state === 'ready'); if (rt && (onTray(rt, f) || inOven(f))) { unload(rt, true); rt.fast = true; return; }
    const t = G.trays.find(t => t.state === 'home' && onTray(t, f)); if (t) { d.tray = t; d.off = t.group.position.clone().sub(f.on(.75)); t.wob = 1; for (const b of t.items) b.sq = 1; sfx().tok(-4, -.4, .8); return; }
    const ask = G.spot.filter(c => c && c.state === 'ask' && c.want), cu = near(ask, c => c.bubble.group.position, f, 74) || near(ask, c => c.a.headPos, f, 92); if (cu) return void serve(cu);
    const b = near(G.shelf.filter(b => b.state === 'shelf' && !b.held), b => b.position, f, 46); if (b) { d.bread = b; b.held = true; b.sq = 1; G.dragBread = b; sfx().pop(3, panOf(b.position.x), .6); return; }
    if (inOven(f)) { const O = G.oven; O.look(null); if (G.ovenBusy && G.ovenBusy.state === 'oven') { S.boost = Math.min(1, S.boost + .55); O.boing(2.2); sfx().puff(.8, -.6); G.fx.spark(O.mouthPos(.05), { n: 7, color: oklch(.80, .16, 60), spread: .45, size: .18, up: .6 }); for (const b of G.ovenBusy.items) b.sq = 1; G.snd.note(G.snd.chordNote(Math.floor(S.baking * 7)), { inst: 'kalimba', vel: .45, pan: -.4 }); } else { const h = G.trays.find(t => t.state === 'home' && t.items.length); if (h) sendTray(h); else { O.boing(2.4); O.smile(1.3); O.open(1); G.tl.after(.5, () => G.ovenBusy || O.open(0)); sfx().creak(-.6); sfx().pop(-5, -.6, .6); } } return; }
  }
  const an = near([G.baker, ...[...G.actors.values()].filter(a => a.group.visible)], a => a.headPos.add(V3(0, -.12, 0)), f, 80); if (an) { an.joy(1); an.boing(2); sfx().chirp(VOICE[an.kind], 'joy', panOf(an.pos.x)); G.fx.throw('heart', an.headPos.add(V3(0, .15, .15)), { n: 3, up: 1.3, speed: .35, size: .038, g: 1.4, life: 1.5, color: oklch(.78, .13, 15) }); return; }
  const pr = near(G.props.filter(p => p.g.visible), p => p.g.position.clone().add(V3(0, .12, 0)), f, 62); if (pr) { pr.s.kick(-3); pr.fn(pr.g.position); return; }
  // どこをさわっても、その場所が返事をする
  const h = f.on(.61), far = h.z < .3 || h.x < -2 || h.x > 2.15; const p = far ? f.ray.at(clamp(6.2, 1, 9), V3()) : h; G.fx.spark(p, { n: 5, spread: .3, size: .14 }); G.snd.note(G.snd.chordNote(Math.floor(f.x / innerWidth * 7)), { inst: 'music', vel: .3, pan: f.x / innerWidth * 1.4 - .7 }); if (p.y > 2.1) G.garland.breeze(2); if (Math.abs(p.x - DOORX) < .6 && p.z < -1) G.door.bellS.kick(6), sfx().doorbell();
}
function onMove(f) {
  S.idle = 0; const d = f.data; G.finger = f;
  if (d.dough) { const p = f.on(d.y), v = p.clone().sub(d.p0), m = p.distanceTo(d.last); d.dough.move(V3(v.x, Math.max(0, -v.z) * .18, v.z), .22); if (m > .004) { d.last.copy(p); growDough(Math.min(.45, m * 1.6), p.clone().setY(.66)); d.acc = (d.acc || 0) + m; if (S.phase === 'bigknead' && d.acc > .7) { d.acc = 0; G.team.forEach(a => a.joy(1)); } } return; }
  if (d.cut && f.moved) { const c = d.cut; c.drag = true; c.group.position.lerp(f.on(.80).add(V3(0, 0, -.02)), .55); if (G.R() < .2) c.wob.kick(1.5); return; }
  if (d.tray && f.moved) { const t = d.tray; t.drag = true; const p = f.on(.75).add(d.off); t.group.position.lerp(V3(clamp(p.x, -2.2, .4), .80, clamp(p.z, -.2, 1.5)), .5); G.oven.open(t.items.length ? .8 : .3); return; }
  if (d.bread && f.moved) { const b = d.bread; b.drag = true; const r = f.ray, k = (.38 - r.origin.z) / r.direction.z; b.position.lerp(r.at(k, V3()), .5); b.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(.95, 0, Math.sin(G.tl.time * 8) * .12)), .3); }
}
function onUp(f) {
  G.snd.wake(); const d = f.data; // iPad の Safari は指を離したときに音を許すことがある
  if (G.finger === f) G.tl.after(.8, () => { if (G.finger === f) G.finger = null; });
  if (d.dough) { d.dough.release(); G.dough.jiggle(f.moved ? .9 : 1.4); if (!f.moved) growDough(.22, V3(d.p0.x, .7, d.p0.z)); sfx().squish(.5); }
  if (d.cut) { d.cut.drag = false; if (S.phase === 'free') stamp(d.cut, f.moved); else G.tl.hop(d.cut.group, d.cut.home, { t: .3, h: .1 }); }
  if (d.tray) { const t = d.tray; t.drag = false; if (S.phase !== 'free' || !sendTray(t)) { if (t.state === 'home') { G.tl.hop(t.group, HOME.tray, { t: .3, h: .12 }); if (!G.ovenBusy) G.oven.open(0); } } }
  if (d.bread) { const b = d.bread; b.held = false; G.dragBread = null; b.drag = false; if (b.state !== 'shelf') return; const ask = G.spot.filter(c => c && c.state === 'ask'); let c = null; if (ask.length) c = f.moved ? near(ask, c => c.a.headPos.add(V3(0, -.2, 0)), f, 190) || near(ask, c => c.bubble.group.position, f, 140) : ask.find(c => c.want === b.kind) || ask[0]; if (c) give(c, b, f.moved); else { b.sq = 1; G.snd.note(G.snd.chordNote(b.slot % 7), { inst: 'music', vel: .45, pan: panOf(b.position.x) }); const p = spotPos(b.slot), q = b.quaternion.clone(); G.tl.hop(b, p, { t: .35, h: f.moved ? .2 : .14, on: k => b.quaternion.slerpQuaternions(q, G.tiltQ, k) }); } }
}

/* さわらないとき：くまが手本を見せながら店を進める */
function autopilot(dt) {
  if (S.phase !== 'free') return; const b = G.baker; const calm = S.idle > (S.touches ? 6 : 2.6) && !G.fest; if (!calm) { if (G.autoOn) { G.autoOn = false; b.pose.arm = [0, 0]; b.pose.lean = 0; baseTo(b, 0); if (b.pos.distanceTo(HOME.baker) > .1) b.walk([V3(b.pos.x, 0, -.35), HOME.baker], 1.3).then(() => b.turn(0)); } if (S.idle > (G.fest ? 1.6 : 2.4) && G.tl.time - (G.hintAt || 0) > 1.9) { G.hintAt = G.tl.time; hint(); } return; }
  if (!G.autoOn) { G.autoOn = true; G.autoT = .5; if (!G.spot[0]) b.walk([V3(HOME.dough.x, 0, -.02)], 1.0).then(ok => { b.turn(0); if (ok && G.autoOn) baseTo(b, .23); }); } G.autoT -= dt; if (G.autoT > 0) return; const t = G.trays.find(t => t.state === 'home'), n = t ? t.items.length : 6;
  if (t && n && canSend(t) && (n >= 6 || S.vol < 1.85)) { b.look(G.oven.mouthPos()); b.wave(.6); sendTray(t); G.autoT = 1.6; return; }
  if (n < 6 && !G.fest && S.vol >= 1.85 && (G.autoStamp || S.vol >= 4.6)) { G.autoStamp = S.vol - 1 >= 1.85; const L = G.cutters.filter(c => !c.busy && c !== G.lastCut && c !== G.lastCut2), un = L.filter(c => !S.types.has(c.kind)), c = G.R.pick(un.length && G.R() < .6 ? un : L); G.lastCut2 = G.lastCut; G.lastCut = c; b.look(c.home); b.pose.arm = [.7, .7]; stamp(c); G.autoT = 1.15; return; }
  if (S.vol < VMAX) { b.look(HOME.dough.clone().add(V3(0, .2, 0))); G.tl.tween({ t: .42, ease: ease.sine, on: k => { b.pose.arm = [.75 + .55 * Math.sin(k * Math.PI), .75 + .55 * Math.sin(k * Math.PI)]; b.pose.lean = .12 + .26 * Math.sin(k * Math.PI); } }); autoKnead((G.R() - .5) * 1.4, 1); G.autoT = .95; } else G.autoT = 1;
}
function hint() { const t = G.trays.find(t => t.state === 'home'), n = t ? t.items.length : 0; const ask = G.spot.find(c => c && c.state === 'ask'); if (ask) { ask.bubble.s.kick(4); ask.a.joy(1); return; } if (n && !G.ovenBusy && S.vol < 1.85) { t.nudge = 1; G.oven.open(.6); G.tl.after(.7, () => G.ovenBusy || G.oven.open(0)); G.baker.look(t.group.position.clone()); } else if (S.vol >= 3 && n < 6) { cutterWave(); G.baker.look(V3(0, .6, 1.7)); } else { G.dough.jiggle(1.2); G.baker.look(HOME.dough.clone()); } }

function update(dt) {
  G.dt = dt; const T = G.tl, t = T.time; T.step(dt); S.idle += dt; const f = G.finger;
  G.time += (G.timeT - G.time) * (1 - Math.exp(-2 * dt)); if (S.phase === 'free' && S.stage < 3) G.timeT = Math.min(.5, S.baked / 40); applyTime();
  autopilot(dt); G.dough.update(dt); G.oven.update(dt); updateOven(dt); updateShop(dt); G.door.update(dt); G.garland.update(dt); G.board.update(dt); G.out.update(dt);
  const O = G.oven, ff = f && f.on ? f.on(.75) : null; O.look(ff && ff.z > -.5 ? ff : S.phase === 'free' && G.trays[0].state === 'home' && G.trays[0].items.length ? HOME.tray : null);
  if (!G.autoOn && S.phase === 'free') { if (ff) G.baker.look(ff); else if (G.tl.time % 7 < .02) G.baker.look(null); }
  // 型
  for (const c of G.cutters) { const l = c.lift.step(dt), w = c.wob.step(dt); if (!c.busy && !c.drag) { c.group.position.copy(c.home); c.group.position.y += Math.max(-.01, l) * .55 - (c.away || 0) * .7; c.group.position.z += (c.away || 0) * .6; } c.group.rotation.set(c.busy || c.drag ? damp(c.group.rotation.x, .15, 14, dt) : damp(c.group.rotation.x, .50, 10, dt), 0, w * .5); c.group.visible = c.bread.visible = (c.away || 0) < .98; c.bread.position.copy(c.busy || c.drag ? c.home : c.group.position); c.bread.position.y -= c.busy || c.drag ? (c.away || 0) : .004; c.bread.rotation.set(.50, 0, 0); c.star.position.copy(c.home).add(V3(.085, .065 - (c.away || 0) * .7, -.085)); c.star.rotation.set(-.35, Math.sin(t * 1.3 + c.home.x * 3) * .5, 0); c.star.scale.setScalar(Math.max(.01, c.sS.step(dt))); c.star.visible = c.sS.t > 0 && (c.away || 0) < .9; }
  // 天板とその上のパン
  // 生地はほうっておいても少しずつふくらむ。天板は、しばらく置くと自分から窯へ行く
  if (S.phase === 'free' && S.vol < 3.2 && !G.dough.grabs.length) { S.vol += dt * .09; G.dough.radius = radOf(S.vol); }
  for (const tr of G.trays) if (tr.state === 'home' && tr.items.length && !tr.drag) { if (tr.items.length !== tr.lastN) { tr.lastN = tr.items.length; tr.rest = 0; } const r0 = tr.rest; tr.rest += dt; if (r0 < 5.2 && tr.rest >= 5.2) tr.nudge = 1; if (tr.rest > 6.4 && canSend(tr)) { tr.rest = 0; sendTray(tr); } } else { tr.lastN = 0; tr.rest = 0; }
  for (const tr of G.trays) { if (tr.nudge > 0) { tr.nudge -= dt * 1.4; tr.group.rotation.z = Math.sin(tr.nudge * 26) * .05 * Math.max(0, tr.nudge); } else if (tr.state === 'home') tr.group.rotation.z = 0; if (tr.wob > 0) { tr.wob -= dt * 2; } if (tr.wantGo && canSend(tr) && !tr.drag) sendTray(tr); if (tr.state === 'ready') { tr.wait -= dt; if (tr.wait <= 0) unload(tr, tr.fast); } else tr.fast = false; for (const b of tr.items) if (b.landed) { const p = slotPos(tr, b.idx); b.position.copy(p.pos); b.quaternion.copy(p.q); } }
  for (const b of G.breads.live) { if (b.sq > 0) b.sq = Math.max(0, b.sq - dt * 1.9); if (b.landed || b.state) { const q = 1 + (b.sq > 0 ? Math.sin((1 - b.sq) * 19) * .20 * b.sq : 0) + (b.pul || 0), e = b.eat ?? 1; b.es = damp(b.es ?? 1, e, 14, dt); b.scale.set(b.es / Math.sqrt(q), b.es * q, b.es / Math.sqrt(q)); } if (b.follow) { b.position.copy(b.follow.hand); if (b.fo) b.position.add(b.fo); } }
  // 動物
  const list = [G.baker, ...G.actors.values()]; for (const a of list) { if (!a.group.visible) continue; if (a !== G.baker && ff && S.phase === 'free' && G.crowd.size && a.lookPick === undefined) a.lookPick = 1; const x0 = Math.floor(a.phase / Math.PI); a.update(dt); if (Math.floor(a.phase / Math.PI) !== x0 && a.pos.z > -2.5 && a.speed > .3) sfx().step(.8, panOf(a.pos.x)); if (a.ball && !a.ball.fly) a.ball.position.copy(a.hand); }
  for (const c of G.crowd) { const h = c.a.headPos, B = c.bubble; B.group.position.set(h.x + .20, h.y + .40 * Math.max(1, c.a.size) + (c.a.kind === 'rabbit' ? .16 : 0), h.z + .10); B.group.rotation.x = -.32; B.update(dt); if (c.wantB) { c.wantB.visible = B.group.visible; const s = B.k || 0; B.group.updateMatrixWorld(true); c.wantB.position.copy(B.group.localToWorld(V3(0, -.02, .40))); c.wantB.rotation.set(1.02, 0, Math.sin(t * 2.2) * .1); c.wantB.scale.setScalar(Math.max(.01, s)); if (!B.group.visible && c.state !== 'ask') { c.wantB.free(); c.wantB = null; } } }
  for (const w of G.giant.wedges) if (w.hold) { const a = w.hold, c = V3(Math.sin(w.a) * .45, .2, Math.cos(w.a) * .45).multiplyScalar(G.giant.size * w.k * w.scale.x).applyQuaternion(w.quaternion); w.position.copy(a.hand).add(V3(0, .02, .02)).sub(c); }
  G.giant.update(); G.breads.update();
  for (const p of G.props) { const q = 1 + (p.s.step(dt) - 1); p.g.scale.set(1 / Math.sqrt(Math.max(.5, q)), q, 1 / Math.sqrt(Math.max(.5, q))); } if (G.pinRoll > 0) { G.pinRoll -= dt * 1.4; G.pin.position.x = 1.36 + Math.sin(G.pinRoll * Math.PI * 2) * .10; }
  // 接地影
  const C = G.contact, ty = .603; C.begin(); for (const a of list) if (a.group.visible) C.add(a.pos.x, .014, a.pos.z + .02, .36 * a.size, .30 * a.size, .52 * clamp(1 - a.y * 1.2, .2, 1) * clamp(1 - (a.baseY || 0) * 3)); if (G.dough.mesh.visible) { const p = G.dough.group.position, r = G.dough.r * 1.42; C.add(p.x, ty, p.z, r, r, .42 * smooth(.10, .28, r)); } for (const tr of G.trays) if (tr.state === 'home' && !tr.drag) C.add(tr.group.position.x, ty, tr.group.position.z + .06, .60, .44, .34); if (G.giant.grp.visible && ['shape', 'deco', 'pop', 'party'].includes(S.phase)) { const p = G.giant.root.position; C.add(p.x, ty, p.z, 1.0, .98, .5 * clamp(1 - (p.y - .6) * 1.5, 0, 1) * clamp(G.giant.wedges.filter(w => !w.gone).length / 5)); } for (const p of G.props) if (p.g.visible) C.add(p.g.position.x, ty, p.g.position.z, .20, .18, .36); for (const c of G.cutters) if (!c.away) C.add(c.home.x, ty, c.home.z + .02, .17, .15, .28); C.add(D_(0), .013, D_(1), 1.05, .82, .5); C.end();
  G.fx.update(dt); updateCamera(dt);
  const L = { gather: 2, toss: 2, bigknead: 3, shape: 3, deco: 3, load: 3, bigbake: .5, pop: 0, party: 4, finale: 3 }[S.phase]; G.snd.level = L ?? (G.fest ? 3 : S.stage === 1 ? .5 : S.stock < 9 ? 1 : 2);
}
const D_ = i => i ? G.roomData.oven[2] + .02 : G.roomData.oven[0] + .02;

(async () => {
  await buildStage(); captureEnv(); G.line = []; G.crowd = new Set(); G.spot = [null, null, null]; G.aud = []; buildShop(); G.contact = new PARTS.Contact({ cap: 48 }); G.scene.add(G.contact.mesh);
  new PARTS.Touch({ el: G.renderer.domElement, camera: G.cam, down: onDown, move: onMove, up: onUp });
  for (let i = 0; i < 4; i++) update(1 / 60); captureEnv(); G.renderer.compile(G.scene, G.cam);
  let last = performance.now(), acc = 0, fr = 0; const render = () => { if (G.needEnv) { G.needEnv = false; captureEnv(); } G.renderer.render(G.scene, G.cam); }; G.render = render;
  const loop = now => { if (!G.pause) { const raw = (now - last) / 1000; last = now; update(Math.min(.05, Math.max(.001, raw))); render(); // 重いときは解像度を少しずつ下げる
      if (raw < .25) { acc += raw; if (++fr >= 90) { const ms = acc / fr * 1000; G.ms = ms; if (ms > 21 && G.pr > 1.05) { G.pr = Math.max(1, G.pr - .2); resize(); } acc = fr = 0; } } } else last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.__game = { S, G, state: () => ({ phase: S.phase, stage: S.stage, loop: S.loop, vol: +S.vol.toFixed(2), baked: S.baked, stock: S.stock, customers: S.customers, types: [...S.types], tray: G.trays.map(t => t.state + t.items.length), baking: +(S.baking || 0).toFixed(2), line: G.line.length, crowd: G.crowd.size, flags: G.garland.count, chalk: G.board.count, trophies: G.trophies.length, time: +G.time.toFixed(2), idle: +S.idle.toFixed(1), ms: G.ms }), sim: async (sec, dt = 1 / 60) => { for (let i = 0, n = Math.round(sec / dt); i < n; i++) { update(dt); for (let k = 0; k < 6; k++) await null; } }, actor: k => actorOf(k), trophy: () => addTrophy(), put: k => { const b = G.breads.spawn(k, { size: .166, bake: .85 }); b.position.copy(G.oven.mouthPos(.3)); toShelf(b); }, screen: p => scr(V3(...p)), touch: { down: onDown, move: onMove, up: onUp } }; window.done = 1;
})().catch(e => { console.error(e.stack || e); window.done = 1; window.err = String(e); });
