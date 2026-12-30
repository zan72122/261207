/* ============================================================
   10. あそびの進行
   眠る気球 → ふくらむ → 離陸 → 雲あつめ → 雲をつきぬける → 朝日と鳥 → 着陸 → つぎの朝
   ============================================================ */
const NEED = 3, ND = 6, CE = [14, 27, 41, 55, 70, 86, 102], ENVC = BK.mouth + ENV.Cy; // CE：飾りの数ごとの高さ
// 雲が貼りつく順番（段, 左右の列）。顔のまわりから、つりあいよく埋まる
const ORDER = [[4, 0], [3, 1], [1, 0], [5, 1], [2, 1], [4, 2], [5, 0], [1, 1], [3, 2], [4, 1], [6, 0], [2, 2], [0, 0], [5, 2], [6, 1], [1, 2], [0, 1], [6, 2]];
const G = { st: 'ground', t: 0, fill: 0, fillN: 0, h: PAD_Y, vh: 0, x: 0, boost: 0, n: 0, mem: [], d: 0, list: [], unq: 0, unT: 0, idle: 0, lap: 0, kind: 0, taught: false, touched: false, combo: 0, comboT: 0, auto: 0, surge: 0, tilt: 0, tiltV: 0, rise: 0, riseOn: false, pend: 0, cool: 0, woke: false, fly: 0 };
const rig = new Rig(KINDS[0]), toW = (o, rel) => o.set(rel.x, rel.y + G.h, rel.z);

/* ---- どうぶつ ---- */
const pilot = (() => { const sp = { id: 'dog', fur: 0xf2d3a2, bel: 0xffffff, nose: 0x3a2a28, tail: '', f: (k) => { for (const e of [-1, 1]) k.add(sph(12, 9), 0xa9683c, { p: [e * .33, .02, .02], s: [.085, .2, .12], r: [0, 0, e * .25], rough: .85, fuzz: .5 }); k.add(dome(20, 9), 0x8a5638, { p: [0, .09, -.03], s: [.345, .27, .33], rough: .6 }); k.add(torus(.33, .035, 8, 26), 0xf3ddb4, { p: [0, .1, -.03], r: [PI / 2 - .1, 0, 0], rough: .9, fuzz: .5 }); for (const e of [-1, 1]) { k.add(torus(.088, .028, 7, 18), 0xffcf4a, { p: [e * .11, .225, .255], r: [-.5, e * .3, 0], metal: .5, rough: .3 }); k.add(sph(12, 8), 0x9fe2ff, { p: [e * .11, .225, .25], s: [.08, .08, .035], r: [-.5, e * .3, 0], rough: .08, glow: .3 }); } } }; const a = new Animal(0), g3 = animalGeo(sp, 0); a.sp = sp; a.body.geometry = g3.body; a.hm.geometry = g3.head; a.arms.forEach((m) => { m.geometry = g3.arm; }); rig.g.add(a.g); a.g.position.set(-.44, .62, -.36); a.g.scale.setScalar(1.12); a.g.visible = true; a.mode = 'ride'; return a; })();
const zoo = [0, 13, 3, 18, 5, 8, 1, 16, 9, 10, 23, 14].map((i) => new Animal(i)); // 乗るのは3匹ずつ、周ごとに交代
const SEAT = [[-.84, .5, .4], [0, .5, .52], [.84, .5, .4]], WAITP = [[-2.75, 2.95], [2.75, 2.95], [4.15, .75]], CROWD = [[-4.45, .6], [-4.1, -1.7], [4.0, -1.9], [-6.5, 4.5, 1], [6.5, 4.3, 1], [-7.9, 5.5, 1], [7.8, 5.3, 1]];
const faceCam = (x, z) => atan2(1.5 - x, 21 - z); let team = [], crowd = [];
function castTeam(first) { const o = zoo.map((_, i) => zoo[(i + G.lap * 3) % 12]); team = o.slice(0, 3); crowd = o.slice(3, 10); const rest = o.slice(10); rest.forEach((a) => { a.mode = 'off'; a.g.visible = false; }); const put = (a, x, z, gr) => { const y = gr ? landY(x, z) : PAD_Y, p = V(x, y, z), go = () => { a.place(p, faceCam(x, z), 'wait'); a.g.scale.setScalar(1.12); a.look = clamp(-x * .06, -.5, .5); }; if (first || !a.g.visible) go(); else a.leap(() => p, .7, 1.4, go); }; team.forEach((a, i) => put(a, ...WAITP[i])); crowd.forEach((a, i) => put(a, ...CROWD[i])); }
function boardOne(i) { const a = team[i]; if (!a || a.mode !== 'wait') return; const s = V(...SEAT[i]), w = V(); a.leap(() => w.copy(s).applyMatrix4(rig.g.matrixWorld), .62, 1.5, () => { rig.g.add(a.g); a.g.position.copy(s); a.g.rotation.set(0, 0, 0); a.g.scale.setScalar(1.2); a.mode = 'ride'; a.look = 0; a.cheer(.2); a.hopV = 0; G.tiltV += (i - 1) * .25 + .1; rig.env.jolt(-.5); pA.copy(w); pA.y += .8; burst(pA, 7, [0xffe27a, 0xffffff, 0xff9fbe], 2, .1); }); Snd.hop(i * 2); }

/* ---- 友だちの気球 ---- */
const FSPOT = [[-11.5, 5.4, -27, .6], [13.2, 6.6, -31, .6], [-21, 9.5, -48, .72], [23.5, 11, -54, .74], [7.5, 13.5, -66, .74]], TSPOT = [[-20.5, -3.2, -26, .62], [10.6, 1.4, -27, .6], [-15.5, -4, -46, .72], [17.5, 7.5, -50, .74], [10.5, 14, -64, .74]], friends = [];
function addFriend(kind, cells, star, from) { const f = new Friend(kind, cells, star), i = friends.length; if (friends.length >= 5) { const o = friends.shift(); scene.remove(o.g); freeGeo(o.g); o.env.tx.dispose(); o.env.mesh.material.dispose(); friends.push(f); } else friends.push(f); if (from) { f.p.copy(from.p); f.s = 1; f.fly = .55; } else { f.p.set(...FSPOT[i]); f.to.copy(f.p); f.s = f.sT = FSPOT[i][3]; } friends.forEach((q, j) => { q.to.set(FSPOT[j][0], FSPOT[j][1], FSPOT[j][2]); q.sT = FSPOT[j][3]; if (q !== f) q.fly = .5; }); return f; }
{ const R = rng(12); for (const k of [3, 1]) { const cells = Array.from({ length: 12 * ROWS }, () => ({ m: 0, s: 0, v: 0, g: 0, tilt: .5 })); for (let i = 0; i < 9; i++) { const [r, p] = ORDER[i], m = floor(R() * 6); for (const c of [6 + p, 5 - p, 11 - p, p]) Object.assign(cells[r * 12 + c], { m, g: 1 }); } addFriend(KINDS[k], cells, false); } }

/* ---- 集める雲 ---- */
const clouds = []; const NC = 9;
class SkyCloud {
  constructor(i) { this.i = i; this.m = i % 6; this.g = new T.Group(); this.art = null; this.p = V(); this.home = V(); this.v = V(); this.st = 'off'; this.s = 0; this.sT = 0; this.sV = 0; this.ph = random() * 6; this.g.visible = false; scene.add(this.g); this.set(this.m); }
  set(m) { this.m = m; if (this.art) this.g.remove(this.art); this.art = makeCloudArt(m, (this.i + m) % 4, true); this.g.add(this.art); }
}
for (let i = 0; i < NC; i++) clouds.push(new SkyCloud(i));
let bag = []; const nextM = () => { if (!bag.length) bag = [0, 1, 2, 3, 4, 5].sort(() => random() - .5); return bag.pop(); };
const viewW = () => 6.9 * cam.aspect * max(1, 1); // 気球の深さでの画面の半分の幅
function findHome(c, high) { let best = null, bd = -1; for (let q = 0; q < 70; q++) { const W = min(viewW(), 11.5), x = -.6 + (random() * 2 - 1) * (W - 1.7), y = high ? 9 + random() * 3 : -.4 + random() * 10.4; if (x < -.6 - W + 3.6) continue; const ex = (x - .1) / (G.d ? 5 : 4.1), ey = (y - 4.9) / 5.6; if (ex * ex + ey * ey < 1) continue; let d = 9; for (const o of clouds) if (o !== c && (o.st === 'perch' || o.st === 'drag')) d = min(d, hypot(o.home.x - x, (o.home.y - y) * 1.25)); if (d > bd) { bd = d; best = [x, y]; } } if (best) c.home.set(best[0], best[1], 1 + random() * .5); return bd; }
function spawn(c, delay = 0) { c.set(nextM()); findHome(c, false); const W = viewW(), side = random(); c.p.set(side < .4 ? c.home.x : c.home.x > 0 ? W + 4 : -W - 5, side < .4 ? 14 : c.home.y + 1 + random() * 2, c.home.z); c.v.set(0, 0, 0); c.st = 'perch'; c.s = .01; c.sT = 1.02 + random() * .16; c.sV = 0; c.dl = delay; c.g.visible = true; }
function scare() { clouds.forEach((c) => { if (c.st === 'perch' || c.st === 'auto') { c.st = 'leave'; c.v.set((c.p.x > 0 ? 1 : -1) * (2 + random()), 1.5, 0); } }); }
const absorbR = (p) => hypot(p.x - rig.g.position.x, (p.y - ENVC) / 1.12);
function absorb(list) { list.forEach((c, i) => { c.st = 'fly'; c.ft = -i * .15; c.from = c.p.clone(); c.fs = c.s; const idx = min(G.n + G.pend, 17), [r, p] = ORDER[idx], e = c.p.x >= rig.g.position.x ? 1 : -1; c.to = [e * (p + .5) * PI / 6, (ROW0 + (r + .5) * ROWH) / ENV.L]; G.pend++; }); G.taught = true; }
function collect(c) {
  G.pend--; rig.env.point(c.to[0], c.to[1], pA); pB.copy(pA).applyMatrix4(rig.env.g.matrixWorld); pB.z += .3; const m = c.m; for (let i = 0; i < 9; i++) FX.puff.emit({ p: pB, v: fv.set((random() - .5) * 4, (random() - .5) * 4, random() * 2), life: .7 + random() * .3, s: .26 + random() * .16, c: cloudTint[m], drag: 3 }); burst(pB, 9, [MOTIF_COL[m], 0xffffff, MOTIF_COL[m]], 3, .13); rig.env.jolt(1.1); rig.env.joy = max(rig.env.joy, .8); G.tiltV += (c.to[0] > 0 ? -1 : 1) * .12; G.vh += .5; G.comboT = 1.6; Snd.collect(m, G.combo++); team.forEach((a) => a.cheer(.1));
  if (G.n < NEED * ND) { const [r, p] = ORDER[G.n], tl = .5 + (random() - .5) * .22; for (const [q, t] of [[6 + p, tl], [5 - p, 1 - tl], [11 - p, tl], [p, 1 - tl]]) rig.env.setCell(q, r, m, t); G.n++; G.mem.push(m); Snd.level(G.d, G.mem); if (G.n % NEED === 0) { G.unq++; G.unT = max(G.unT, .5); } }
  if (G.st === 'sky' && G.n + G.pend < NEED * ND) spawn(c, random() * .6); else { c.st = 'off'; c.g.visible = false; }
}
function unlock() { // 飾りがひとつ増える → ぐーんと高く、ゆれも小さくなる
  G.unq--; const di = G.list[G.d], dc = DECOS[di]; G.d++; rig.addDeco(dc); Hud.pd[G.d - 1] = 0; rig.env.joy = 2.2; rig.env.puff(.12); G.vh += 5; G.surge = 1; rig.g.getWorldPosition(pA); const hy = { star: 9.4, rainbow: 10, garland: 8.6, wings: 6.4, ribbons: -.6, lanterns: 1, pinwheels: 1.7, flowers: 1.4, mobile: -.8 }[dc.id]; pA.y += hy; pA.z += 1.8; firework(pA, RAINBOW[G.d % 7], 22); burst(pA, 18, RAINBOW, 5, .2); Snd.deco(G.d); Snd.level(G.d, G.mem); team.forEach((a) => a.cheer(1)); pilot.cheer(.4); if (G.d === ND) { G.st = 'full'; G.t = 0; scare(); }
}

/* ---- バーナー ---- */
function fire(auto) {
  const st = G.st; if (G.cool > 0) return; G.cool = .13; rig.fire(1); pilot.excite = .5; if (!auto) pilot.sqV += 2; Snd.burn(st === 'ground' ? 1 : .85); rig.g.getWorldPosition(pA); pA.y += 2.6; for (let i = 0; i < 4; i++) FX.star.emit({ p: pA, v: fv.set((random() - .5) * 2.4, 1 + random() * 2, 1 + random()), life: .7, s: .09, c: pick([0xffd23f, 0xff9a3d, 0xffffff]), g: 1, drag: 1, spin: 6 });
  if (st === 'ground') { G.fill = min(1, G.fill + .078); rig.env.kV += .9; Snd.fill(G.fillN++); G.tiltV += (random() - .5) * .16; crowd.forEach((a) => { if (random() < .35) a.cheer(.1); }); if (G.fill >= 1) liftoff(); }
  else if (st === 'sky' || st === 'full') { G.vh += 1.9; G.boost = min(4.2, G.boost + 1.5); for (const c of clouds) if (c.st === 'perch') c.sV += .8; }
  else if (st === 'top') { G.vh += 1.3; if (G.riseOn) G.rise += .35; burst(pA, 14, RAINBOW, 4.5, .16); rig.env.joy = max(rig.env.joy, 1); team.forEach((a) => a.cheer(.3)); }
  else if (st === 'down') { G.boost = min(3, G.boost + 1.2); petals(pA, 5, 3); }
  else { rig.env.joy = 1; burst(pA, 12, RAINBOW, 4, .15); }
}
function liftoff() { if (G.st !== 'ground') return; G.st = 'lift'; G.t = 0; team.forEach((_, i) => boardOne(i)); rig.env.joy = 2; Snd.lift(); Snd.mode('sky'); Snd.level(0, []); pA.set(0, PAD_Y + .3, 0); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; FX.puff.emit({ p: fA.set(cos(a) * 2, PAD_Y + .2, sin(a) * 2).clone(), v: fv.set(cos(a) * (3 + random() * 2.6), .4 + random() * 1.3, sin(a) * (3 + random() * 2.6)), life: 1 + random() * .6, s: .26 + random() * .3, c: 0xfff6ea, drag: 1.8, spin: 2 }); } petals(V(0, 5, 2), 26, 5); burst(V(0, 7, 2), 20, RAINBOW, 6, .2); crowd.forEach((a) => a.cheer(1)); }
function startLap(first) { // 地上のはじまり
  G.st = 'ground'; G.t = 0; G.fill = 0; G.fillN = 0; G.n = 0; G.mem = []; G.d = 0; G.unq = 0; G.boost = 0; G.vh = 0; G.pend = 0; G.idle = first ? 0 : 1; G.woke = false; G.combo = 0; G.riseOn = false; G.rise = 0; G.h = PAD_Y; ropes.off = 0; const pool = DECOS.map((_, i) => i).slice(2).sort(() => random() - .5); G.list = [...pool.slice(0, 1), 1, ...pool.slice(1, 4), 0]; if (first) { rig.env.setKind(KINDS[0]); rig.env.k = rig.env.kT = 0; } castTeam(first); Snd.mode('sleep'); Snd.quiet = false; Snd.level(0, []); Hud.want = 0; }

/* ---- 画面と世界の対応 ---- */
const toScreen = (v, o) => { fA.copy(v).project(cam); o.x = (fA.x * .5 + .5) * innerWidth; o.y = (-fA.y * .5 + .5) * innerHeight; return o; };
const planeAt = (x, y, z, out) => { fA.set(x / innerWidth * 2 - 1, -(y / innerHeight * 2 - 1), .5).unproject(cam).sub(cam.position); return out.copy(cam.position).addScaledVector(fA, (z - cam.position.z) / fA.z); };
function rigHit(x, y) { planeAt(x, y, 0, pA); const dx = pA.x - rig.g.position.x, dy = pA.y - rig.g.position.y; const pad = G.st === 'ground' ? 1.1 : .2; return (abs(dx) < 1.9 + pad && dy > -.8 && dy < 3.2) || hypot(dx - (G.st === 'ground' ? (1 - G.fill) * 1.2 : 0), (dy - ENVC * (G.st === 'ground' ? mix(.72, 1, G.fill) : 1)) / 1.12) < 2.6 + pad; }
const sA = {}, sB = {};
function cloudAt(x, y, k = 1.2) { let b = null, bd = 1e9; const u = innerHeight / 13.9; for (const c of clouds) { if (c.st !== 'perch' && c.st !== 'auto') continue; toW(pA, c.p); toScreen(pA, sA); const d = hypot((sA.x - x) / 1.45, sA.y - y) / (u * c.s); if (d < k && d < bd) { bd = d; b = c; } } return b; }
function groundHit(x, y) { fA.set(x / innerWidth * 2 - 1, -(y / innerHeight * 2 - 1), .5).unproject(cam).sub(cam.position).normalize(); if (fA.y > -.02) return null; let yy = 0; for (let i = 0; i < 4; i++) { const t = (yy - cam.position.y) / fA.y; pA.copy(cam.position).addScaledVector(fA, t); yy = hypot(pA.x, pA.z) < 5.5 ? PAD_Y : landY(pA.x, pA.z); } return cam.position.distanceTo(pA) < 90 ? pA.clone() : null; }

/* ---- さわる ---- */
const drags = new Map(), dT = V();
function join(d, c) { c.st = 'drag'; c.sV += 3; d.chain.push(c); Snd.grab(d.chain.length - 1 + d.got); toW(pB, c.p); burst(pB, 7, [MOTIF_COL[c.m], 0xffffff], 2.4, .11); }
function down(e) {
  e.preventDefault(); if (drags.has(e.pointerId)) up(e); /* 離した合図が抜けたときの保険 */ const x = e.clientX, y = e.clientY; G.idle = 0; G.auto = 0; G.touched = true; const d = { x, y, x0: x, y0: y, t: 0, moved: 0, chain: [], got: 0, kind: 'free', rep: 0, vx: 0, vy: 0, trail: 0 }; drags.set(e.pointerId, d);
  if (G.st === 'sky') { const c = cloudAt(x, y); if (c) { d.kind = 'cloud'; join(d, c); return; } }
  if (G.st === 'top') { let bi = -1, bd = 64; Birds.B.forEach((b, i) => { if (Birds.mode === 'off') return; toScreen(b.p, sA); const q = hypot(sA.x - x, sA.y - y); if (q < bd) { bd = q; bi = i; } }); if (bi >= 0) { Birds.B[bi].loop = 1; Snd.chirp(bi); burst(Birds.B[bi].p, 6, [0xffffff, 0xffe27a], 2, .1); d.kind = 'bird'; return; } }
  if (['ground', 'land', 'dusk', 'lift'].includes(G.st)) { let b = null, bd = innerHeight * .07; for (const a of [...crowd, ...team]) { if (!a.g.visible || (a.mode === 'ride')) continue; a.g.getWorldPosition(pA); pA.y += .75; toScreen(pA, sA); const q = hypot(sA.x - x, sA.y - y); if (q < bd) { bd = q; b = a; } } if (b) { b.cheer(1); Snd.voiceAnimal(b.idx); b.g.getWorldPosition(pA); pA.y += 1.3; burst(pA, 7, [0xffe27a, 0xffffff, 0xff9fbe], 2, .1); d.kind = 'tap'; return; } }
  if (rigHit(x, y)) { d.kind = 'fire'; if (G.st === 'dusk') { planeAt(x, y, 2, pA); burst(pA, 8, RAINBOW, 2.4, .12); Snd.twinkle(); } else fire(); return; }
  for (const f of friends) { f.g.getWorldPosition(pA); pA.y += 5 * f.s; toScreen(pA, sA); if (f.g.visible && hypot(sA.x - x, sA.y - y) < innerHeight * .075) { f.env.joy = 1.4; f.env.puff(.12); f.env.fl = 1; burst(pA, 10, RAINBOW, 4, .2); Snd.twinkle(); d.kind = 'tap'; return; } }
  const p = land.visible && G.st !== 'sky' && G.st !== 'full' ? groundHit(x, y) : null; if (p) { if (hypot(p.x, p.z) > 5.7) { tapFlowers.add(p); Snd.sprout(); } else Snd.twinkle(); p.y += .5; burst(p, 6, [0xffe27a, 0xffffff, 0xff9fbe], 2, .1); d.kind = 'tap'; } else { planeAt(x, y, 2, pA); burst(pA, 6, [0xfff3a0, 0xffffff], 2, .12); Snd.twinkle(); }
}
function move(e) { const d = drags.get(e.pointerId); if (!d) return; e.preventDefault(); d.vx = mix(d.vx, e.clientX - d.x, .5); d.vy = mix(d.vy, e.clientY - d.y, .5); d.x = e.clientX; d.y = e.clientY; d.moved = max(d.moved, hypot(d.x - d.x0, d.y - d.y0)); G.idle = 0; if (d.kind === 'fire' && d.moved > innerHeight * .09 && (G.st === 'sky' || G.st === 'top')) d.kind = 'free'; }
function up(e) { const d = drags.get(e.pointerId); if (!d) return; drags.delete(e.pointerId); if (d.chain.length) { const h = d.chain[0], u = innerHeight / 13.9; pC.copy(h.p); pC.x += d.vx / u * 9; pC.y -= d.vy / u * 9; const near = (p) => absorbR(p) < 5.1; if (near(h.p) || (d.moved > 40 && near(pC) && absorbR(pC) < absorbR(h.p))) absorb(d.chain.splice(0)); else { const tapped = d.moved < 16 && d.t < .5; /* タップだけでも、雲が気球のほうへ寄ってくる */ d.chain.forEach((c) => { c.st = 'perch'; c.v.set(0, 0, 0); c.sV -= 1.5; if (tapped) { c.p.x = mix(c.p.x, rig.g.position.x, .02); c.home.set(mix(c.p.x, rig.g.position.x, .42), mix(c.p.y, ENVC, .42), 1.4); c.sV += 4; return; } const W = min(viewW(), 11.5) - 1.4; c.home.set(clamp(c.p.x, -W + 1.6, W - .6), clamp(c.p.y, -.6, 10.6), 1.2); }); d.chain = []; } } }
cv.addEventListener('pointerdown', down, { passive: false }); addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const id of [...drags.keys()]) up({ pointerId: id }); });
for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
function dragsUpdate(dt) {
  Birds.finger = null; for (const c of clouds) if (c.st === 'drag') { let held = false; for (const d of drags.values()) if (d.chain.includes(c)) held = true; if (!held) { c.st = 'perch'; c.home.copy(c.p); } }
  for (const d of drags.values()) { d.t += dt; if (d.kind === 'fire') { d.rep += dt; if (d.rep > .42) { d.rep = 0; fire(); } continue; }
    if (G.st === 'top' && Birds.mode !== 'off' && (d.kind === 'free' || d.kind === 'bird') && d.t > .12) { planeAt(d.x, d.y, 3.6, pA); Birds.finger = Birds.fv || (Birds.fv = V()); Birds.finger.copy(pA); d.trail += dt; if (d.trail > .07 && d.moved > 8) { d.trail = 0; FX.star.emit({ p: pA, v: fv.set((random() - .5) * .8, .3, 0), life: 1.1, s: .13, c: pick(RAINBOW), spin: 4, fl: .3 }); } G.idle = 0; continue; }
    if (G.st !== 'sky') { if (d.chain.length) { absorb(d.chain.splice(0)); } continue; }
    if (d.kind === 'tap') continue; planeAt(d.x, d.y, 3.2, dT); dT.y -= G.h; if (d.t > .06 || d.moved > 6) { const c = cloudAt(d.x, d.y, 1.15); if (c && d.chain.length < 9 && G.n + G.pend + d.chain.length < NEED * ND) join(d, c); } if (!d.chain.length) { d.trail += dt; if (d.trail > .06 && d.moved > 10) { d.trail = 0; toW(pC, dT); FX.star.emit({ p: pC, v: fv.set((random() - .5) * .6, .2, 0), life: .6, s: .09, c: 0xffffff, spin: 4 }); } continue; }
    const h = d.chain[0]; h.v.x += ((dT.x - h.p.x) * 300 - h.v.x * 30) * dt; h.v.y += ((dT.y - h.p.y) * 300 - h.v.y * 30) * dt; h.v.z += ((3.2 - h.p.z) * 160 - h.v.z * 24) * dt; h.p.addScaledVector(h.v, dt); for (let i = 1; i < d.chain.length; i++) { const a = d.chain[i - 1], c = d.chain[i]; fB.subVectors(c.p, a.p); const l = fB.length() || 1, L = 1.55; if (l > L) c.p.copy(a.p).addScaledVector(fB, mix(l, L, min(1, dt * 14)) / l); c.p.z = damp(c.p.z, 3 - i * .12, 6, dt); }
    if (absorbR(h.p) < 3.25) { d.got += d.chain.length; absorb(d.chain.splice(0)); } }
}
function cloudsUpdate(dt, t) {
  const W = viewW(); for (let i = 0; i < NC; i++) { const a = clouds[i]; if (a.st !== 'perch') continue; const X1 = min(W, 11.5) - 2.2; for (let j = 0; j < NC; j++) { const b = clouds[j]; if (i === j || b.st !== 'perch') continue; const dx = a.home.x - b.home.x, dy = (a.home.y - b.home.y) * 1.35, d = hypot(dx, dy); if (d < 3.1) { const k = (3.1 - d) * dt * 1.4 / (d || 1); a.home.x += (dx || .1) * k * .5; a.home.y += (dy || .1) * k; } } const ex = (a.home.x - rig.g.position.x) / (G.d ? 4.9 : 4.1), ey = (a.home.y - 4.9) / 5.4, e = hypot(ex, ey); if (e < 1) { a.home.x += sign(ex || 1) * (1 - e) * dt * 3; } a.home.x = clamp(a.home.x, -X1 + 1.4, X1); if (a.home.y > 10.6 && G.vh < 1) a.home.y -= dt * .8; if (a.home.y < -.4 && G.vh < 1) a.home.y += dt * .6; }
  for (const c of clouds) { if (c.st === 'off') continue; if (c.dl > 0) { c.dl -= dt; continue; }
    if (c.st === 'perch') { c.home.y -= clamp(G.vh, -4, 9) * dt * .30; c.home.x += sin(t * .13 + c.ph) * .05 * dt; if (c.home.y < -3.6 && G.st === 'sky') { spawn(c); c.p.set(c.home.x, 13.5, c.home.z); } fB.copy(c.home); fB.y += sin(t * .9 + c.ph) * .16; fB.x += sin(t * .5 + c.ph) * .14; c.p.x = damp(c.p.x, fB.x, 1.5, dt); c.p.y = damp(c.p.y, fB.y, 1.5, dt); c.p.z = damp(c.p.z, fB.z, 3, dt); }
    else if (c.st === 'auto') { fB.set(rig.g.position.x - c.p.x, ENVC - c.p.y, 2.6 - c.p.z); const l = fB.length(); c.p.addScaledVector(fB, min(1, 3.4 * dt / l)); const b = Birds.B[0]; b.hold = b.hv || (b.hv = V()); toW(b.hold, c.p); b.hold.x += (c.p.x < 0 ? -1.5 : 1.5) * c.s; b.hold.y += .5; b.hold.z += .4; if (absorbR(c.p) < 3.1) { b.hold = null; absorb([c]); G.taught = false; } }
    else if (c.st === 'leave') { c.v.x *= 1 + dt; c.p.addScaledVector(c.v, dt); if (abs(c.p.x) > W + 5) { c.st = 'off'; c.g.visible = false; } }
    else if (c.st === 'fly') { c.ft += dt * 1.75; const u = clamp(c.ft), e = u * u * (3 - 2 * u); rig.env.point(c.to[0], c.to[1], pA); pA.applyMatrix4(rig.env.g.matrixWorld); pA.y -= G.h; pA.z += .4; if (c.ft < 0) { c.p.lerp(pA, dt * .8); c.from.copy(c.p); } else { c.p.lerpVectors(c.from, pA, e); c.p.y += sin(u * PI) * 1.1; c.p.z += sin(u * PI) * 1.4; } if (c.ft >= 1) { collect(c); continue; } }
    c.sV += (((c.st === 'drag' ? 1.12 : 1) * c.sT - c.s) * 120 - c.sV * 10) * dt; c.s += c.sV * dt; const u = c.st === 'fly' ? clamp(c.ft) : 0, sc = max(.01, c.s * mix(1, .3, u * u)), sq = clamp(c.sV * .06, -.2, .2); toW(c.g.position, c.p); c.g.scale.set(sc * (1 - sq * .6), sc * (1 + sq), sc); c.g.rotation.set(-atan2(cam.position.y - c.g.position.y, 26) * .8, atan2(cam.position.x - c.g.position.x, 26) * .85 + sin(t * .6 + c.ph) * .1, c.st === 'drag' ? clamp(-c.v.x * .035, -.4, .4) : u * u * (c.to && c.to[0] > 0 ? -5 : 5) + sin(t * .8 + c.ph) * .05); }
}

/* ---- カメラ ---- */
const camP = V(.9, 4.4, 17.5), camL = V(.9, 2.9, 0), tP = V(), tL = V();
function camera(dt) {
  const st = G.st, f = sstep(0, 1, G.fill); let k = 2; if (st === 'ground') { tP.set(mix(1.0, 0, f), mix(4.4, 5.6, f), mix(17.5, 24.5, f)); tL.set(mix(.75, 0, f), mix(2.75, 4.65, f), 0); } else if (st === 'lift') { tP.set(-.6, 6.2, 26.5); tL.set(-.6, 4.9, 0); k = 1.2; } else if (st === 'sky' || st === 'full') { tP.set(-.6, 9.4 - (st === 'full' ? 1.6 : 0), 26.5); tL.set(-.6, 4.75, 0); k = 1.1; } else if (st === 'break') { tP.set(-.4, 2.8, 24.5); tL.set(-.4, 5.6, 0); k = 1.3; } else if (st === 'top') { const a = sstep(0, 5, G.t); tP.set(mix(0, 2.9, a), 6.7, 27.2); tL.set(mix(-.3, -1.35, a), mix(2.1, 5.5, sstep(.6, 4.4, G.t)), 0); k = 1.5; } else if (st === 'down') { const u = sstep(.62, 1, G.fly); tP.set(mix(-.3, 0, u), mix(11.5, 5.6, u), mix(27, 24.5, u)); tL.set(mix(-.3, 0, u), mix(3.4, 4.5, u), 0); k = 1.6; } else { const c = st === 'dusk' ? sstep(2.5, 6.5, G.t) : 0; tP.set(mix(0, 1, c), mix(5.4, 4.4, c), mix(23, 17.5, c)); tL.set(mix(0, .75, c), mix(4.2, 2.75, c), 0); k = 1.3; }
  camP.lerp(tP, 1 - exp(-k * dt)); camL.lerp(tL, 1 - exp(-k * dt)); cam.position.copy(camP); cam.position.y += G.h - (['ground', 'land', 'dusk'].includes(st) ? PAD_Y : 0); if (st === 'top' || (st === 'down' && !G.half)) cam.position.y = max(cam.position.y, SEA_Y + 20.2); /* 雲の中にカメラがもぐらない */ fB.copy(camL); fB.y += cam.position.y - camP.y; cam.lookAt(fB); cam.updateMatrixWorld();
}

/* ---- ヒントの手 ---- */
const hA = {}, hB = {}; const tapHand = (wp) => (t) => { toScreen(wp(), hA); const u = (t % 1.05) / 1.05, k = u < .35 ? sstep(0, .35, u) : 1 - sstep(.45, .8, u); return { x: hA.x + 6 + (1 - k) * 26, y: hA.y + 4 + (1 - k) * 34, s: 1 - k * .12 }; };
const pullW = () => { rig.pull.getWorldPosition(pB); pB.y -= .4; return pB; }; let hintC = null;
function hints(dt) {
  let f = null, id = ''; const busy = drags.size > 0, st = G.st; if (!busy) {
    if (st === 'ground' && G.idle > (G.touched ? 3.2 : 1.6)) { f = tapHand(pullW); id = 'burn'; }
    else if (st === 'sky' && ((!G.taught && G.t > 2.2 && G.idle > .8) || G.idle > 4.5)) { if (!hintC || hintC.st !== 'perch' || abs(hintC.p.x) > viewW() - 1.5) { hintC = null; let b = 1e9; for (const c of clouds) if (c.st === 'perch' && c.s > .6 && abs(c.p.x - c.home.x) < .9 && c.p.y > .5 && c.p.y < 9.5) { const q = absorbR(c.p); if (q < b) { b = q; hintC = c; } } } if (hintC) { id = 'drag' + hintC.i; f = (t) => { toW(pB, hintC.p); toScreen(pB, hA); pB.set(rig.g.position.x, G.h + ENVC - .8, 2); toScreen(pB, hB); const u = (t % 2.3) / 2.3, m = sstep(.22, .68, u); return { x: mix(hA.x, hB.x, m), y: mix(hA.y, hB.y, m), s: u < .18 ? 1.12 - .12 * sstep(.05, .18, u) : u > .72 ? 1 + .12 * sstep(.72, .8, u) : 1, o: 1 - sstep(.84, .97, u) }; }; } }
    else if (st === 'top' && Birds.mode !== 'off' && G.t > 15 && G.idle > 3 && G.idle % 14 < 7) { id = 'birds'; f = (t) => { const a = t * 1.5; return { x: innerWidth * (.50 + .24 * sin(a)), y: innerHeight * (.36 + .16 * sin(a * 2)), s: 1 }; }; } }
  Hand.set(f, id); Hand.update(dt);
}

/* ---- 進行 ---- */
function setWorld(top) { land.visible = farClouds.visible = !top; sea.visible = seaPuffs.g.visible = top; friends.forEach((f) => { f.g.visible = !top; }); }
let sea0 = 0, puffT = 0;
function advance(dt, t) {
  if (G.st === 'ground' || G.st === 'lift') team.forEach((a, i) => { if (a.mode === 'wait' && G.fill > [.28, .52, .76][i]) boardOne(i); });
  G.t += dt; if (!drags.size) G.idle += dt; G.cool -= dt; G.comboT -= dt; if (G.comboT < 0) G.combo = 0; G.boost = damp(G.boost, 0, .45, dt); G.surge = max(0, G.surge - dt * .5); const st = G.st, e = rig.env;
  if (st === 'ground') {
    const f = G.fill, sl = 1 - sstep(.45, .8, f); e.kT = f + sin(t * 1.5) * .022 * sl; e.tx0 = (1 - sstep(.02, .66, f)) * 1.85 + sin(t * .75) * .07 * sl; e.tz0 = -(1 - sstep(.02, .66, f)) * .45; e.eyeT = f < .55 ? 0 : f < .82 ? .45 : 1; if (f > .82 && !G.woke) { G.woke = true; e.joy = 1; Snd.wake(); } e.mouthT = 0; G.h = PAD_Y + max(0, sin(t * 2.2)) * .05 * sstep(.7, 1, f); air('dawn', 'dawn', 0);
    if (G.idle > 9) { G.auto -= dt; if (G.auto <= 0) { G.auto = 1.05; fire(true); } }
  } else if (st === 'lift') {
    e.kT = 1; e.tx0 = e.tz0 = 0; e.eyeT = 1; ropes.off = min(1, ropes.off + dt * 1.3); if (G.t < .45) G.vh = 0; else G.vh = damp(G.vh, 5.2, 1.1, dt); G.h += G.vh * dt; if (G.h > 9) { G.st = 'sky'; G.t = 0; G.idle = 0; Hud.want = 1; clouds.forEach((c, i) => { if (i < 6) spawn(c, i * .28); }); Birds.enter(V(0, G.h + 5, 0)); Birds.set('pals', 3); }
    air('dawn', 'high', sstep(10, 104, G.h));
  } else if (st === 'sky' || st === 'full') {
    const tg = CE[G.d] + G.boost + sin(t * .8) * mix(.5, .16, G.d / ND), vm = 5.5 + G.d * 1.3; G.vh += (clamp((tg - G.h) * .9, -3, vm) - G.vh) * min(1, dt * 1.5); G.h += G.vh * dt; if (G.unq > 0) { G.unT -= dt; if (G.unT <= 0) { G.unT = 1.5; unlock(); } }
    if (st === 'sky') { const want = min(NC, 6 + G.d, NEED * ND - G.n - G.pend); let live = 0; for (const c of clouds) if (['perch', 'drag', 'auto'].includes(c.st)) live++; if (live < want) { const c = clouds.find((q) => q.st === 'off'); if (c) spawn(c); }
      if (G.idle > 7.5 && !clouds.some((c) => c.st === 'auto')) { G.auto -= dt; if (G.auto <= 0) { G.auto = 2.4; const c = clouds.filter((q) => q.st === 'perch' && q.s > .6 && abs(q.p.x) < viewW()).sort((a, b) => absorbR(a.p) - absorbR(b.p))[0]; if (c) c.st = 'auto'; } } else if (G.idle < 7) for (const c of clouds) if (c.st === 'auto') { c.st = 'perch'; c.home.copy(c.p); Birds.B[0].hold = null; }
    } else if (G.t > 3.1 && G.unq === 0) { G.st = 'break'; G.t = 0; G.h0 = G.h; Snd.rush(); Birds.B[0].hold = null; }
    air('dawn', 'high', sstep(10, 104, G.h));
  } else if (st === 'break') {
    G.vh = damp(G.vh, 13, 1.5, dt); G.h += G.vh * dt; e.joy = .2; if (random() < dt * 30) FX.star.emit({ p: pA.set(rig.g.position.x + (random() - .5) * 3, G.h - .5, 1), v: fv.set((random() - .5) * 2, -3, 0), life: 1.2, s: .2, c: pick(RAINBOW), spin: 6, drag: .5 }); air('high', 'high', 0); mist.set(sstep(.75, 1.75, G.t), dt * 2.2); Hud.want = 0;
    if (G.t > 2.05) { G.st = 'top'; G.t = 0; G.h = SEA_Y - 1.5; G.vh = 6; G.rise = 0; G.riseOn = false; setWorld(true); Birds.set('off'); Snd.quiet = true; clouds.forEach((c) => { c.st = 'off'; c.g.visible = false; }); camP.set(0, 6.7, 26); camL.set(-.3, 1.8, 0); }
  } else if (st === 'top') {
    mist.set(1 - sstep(.1, 1.5, G.t), dt * 2.2); const tg = SEA_Y + 14.5 + sin(t * .6) * .3 + G.boost * .4; G.vh += (clamp((tg - G.h) * .9, -3, 9) - G.vh) * min(1, dt * 1.6); G.h += G.vh * dt; if (!G.riseOn && G.t > 2.6) { G.riseOn = true; Snd.sunrise(); } if (G.riseOn) G.rise = min(11, G.rise + dt); const u = G.rise / 11; u < .5 ? air('hush', 'blush', sstep(0, .5, u)) : air('blush', 'rise', sstep(.5, 1, u));
    if (G.rise > 7.9 && Snd.quiet) { Snd.quiet = false; Snd.mode('top'); e.joy = 3; team.forEach((a) => a.cheer(1)); pilot.cheer(1); toW(pA, fv.set(-7, 9, -6)); firework(pA, 0xffd23f); }
    if (G.t > 5.4 && Birds.mode === 'off') { Birds.enter(toW(pA, fv.set(0, 5, 0)).clone()); Birds.set('vee'); Snd.chirp(1); Snd.chirp(3); } const bt = G.t; if (bt > 5.4) Birds.set(bt < 17 ? 'vee' : bt < 25 ? 'ring' : bt < 33 ? 'heart' : bt < 40 ? 'vee' : 'ring'); if (random() < dt * .35) Snd.chirp(floor(random() * 9));
    friends.forEach((f, i) => { const on = G.t > 7 + i * .8, q = TSPOT[i]; if (on && !f.g.visible) { f.g.visible = true; f.p.set(q[0], SEA_Y - 9, q[2]); f.s = q[3]; f.fly = .45; } if (on) { f.to.set(q[0], SEA_Y + 14 + q[1], q[2]); f.sT = q[3]; } });
    if (G.rise > 8 && random() < dt * 1.6) { toW(pA, fv.set((random() - .5) * 18, 4 + random() * 8, -5)); FX.star.emit({ p: pA, v: fv.set(0, .3, 0), life: 2.4, s: .1, c: 0xfff0b0, fl: .5, spin: 2, grow: .3 }); }
    if (G.t > 46 && (!drags.size || G.t > 70)) { G.st = 'down'; G.t = 0; G.fly = 0; G.half = false; }
  } else if (st === 'down') {
    if (!G.half) { G.vh = damp(G.vh, -11, 1.4, dt); G.h += G.vh * dt; mist.set(sstep(.5, 1.6, G.t), -dt * 2.2); air('rise', 'rise', 0); if (G.t > 1.9) { G.half = true; G.t = 0; setWorld(false); G.h = CE[6]; Snd.mode('sky'); friends.forEach((f, j) => { f.p.set(...FSPOT[j]); f.to.copy(f.p); f.s = f.sT = FSPOT[j][3]; }); camP.set(-.3, 10.5, 27); camL.set(-.3, 3.6, 0); Birds.enter(V(-4, G.h + 5, 0)); Birds.set('ring', 9); } }
    else { mist.set(1 - sstep(.1, 1.6, G.t), -dt * 2.2); air('day', 'day', 0); G.fly = min(1, G.fly + dt / 10.5 * (1 - G.boost * .16)); const u = G.fly, w = u < .5 ? 2 * u * u : 1 - pow(-2 * u + 2, 2) / 2, h = mix(CE[6], PAD_Y, mix(w, sstep(0, 1, u), .4)); G.vh = (h - G.h) / max(dt, .001); G.h = h; if (u > .45) Birds.set('pals', 5); if (u >= 1) { G.st = 'land'; G.t = 0; G.vh = 0; e.jolt(-2.6); e.joy = 2; Snd.land(); G.out = 0; ropes.off = 0; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; FX.puff.emit({ p: fA.set(cos(a) * 1.8, PAD_Y + .15, sin(a) * 1.4).clone(), v: fv.set(cos(a) * (2.2 + random() * 2), .3 + random() * .9, sin(a) * (2.2 + random() * 2)), life: .8 + random() * .5, s: .2 + random() * .24, c: 0xfff6ea, drag: 2.2, spin: 2 }); } crowd.forEach((a) => a.cheer(1)); } }
  } else if (st === 'land') {
    air('day', 'day', 0); if (G.out < 3 && G.t > .9 + G.out * .5) { const i = G.out++, a = team[i], [x, z] = WAITP[i]; a.leap(() => fB.set(x, PAD_Y, z).clone(), .7, 1.6, () => { a.place(V(x, PAD_Y, z), faceCam(x, z), 'dance'); a.g.scale.setScalar(1.12); burst(V(x, PAD_Y + .8, z), 7, [0xff8fb0, 0xffffff, 0xffe27a], 2, .1); }); Snd.hop(i * 2); } if (G.t > 2.4 && !G.fan) { G.fan = true; Snd.fanfare(); Snd.mode('party'); crowd.forEach((a) => { if (a.mode === 'wait') a.mode = 'dance'; }); } if (G.fan && random() < dt * 5) petals(V((random() - .5) * 10, 11, 1), 2, 5); if (G.fan && random() < dt * 1.1) firework(V((random() - .5) * 18, 10 + random() * 3, -5), pick(RAINBOW)); if (G.t > 10) { G.st = 'dusk'; G.t = 0; G.fan = false; G.sw = 0; Snd.quiet = true; Snd.night(); }
  } else if (st === 'dusk') {
    if (G.sw === 0) { G.sw = 1; G.lap++; pB.copy(rig.g.position); addFriend(e.kind, e.cells, true, { p: pB }); rig.clear(); G.kind = G.lap % KINDS.length; e.setKind(KINDS[G.kind]); e.k = e.kT = 0; e.kV = 0; e.eye = e.eyeT = 0; e.joy = 0; e.bx = 1.85; e.bz = -.45; e.tx0 = 1.85; e.tz0 = -.45; rig.pop = 0; burst(V(0, 5, 2.5), 22, RAINBOW, 5, .2); zoo.forEach((a) => { if (a.mode === 'dance') a.mode = 'wait'; a.art.rotation.y = 0; }); }
    if (G.sw === 1 && G.t > 1.5) { G.sw = 2; Snd.hop(3); } if (rig.pop < 1 && G.t > 1.5) rig.pop = min(1, rig.pop + dt * 1.5); const q = G.t; q < 2.3 ? air('day', 'eve', sstep(0, 2.2, q)) : q < 4.6 ? air('eve', 'night', sstep(2.4, 4.5, q)) : air('night', 'dawn', sstep(4.9, 7.2, q)); e.kT = sin(t * 1.5) * .022; if (q > 7.3) startLap(false);
  }
}
function update(dt) {
  U.uTime.value += dt; const t = U.uTime.value; Snd.update(dt); advance(dt, t); dragsUpdate(dt); const st = G.st, air1 = !['ground', 'land', 'dusk'].includes(st), dk = st === 'top' || st === 'down' ? 1 : G.d / ND;
  // ゆれ：飾りがないうちは大きくふらふら、ふえるほど安定
  const A = air1 ? mix(.105, .012, sstep(0, 1, dk)) : 0; G.tiltV += ((sin(t * 1.35) * .7 + sin(t * 2.17 + 1) * .3) * A * 14 - G.tilt * 14 - G.tiltV * 2.2) * dt; G.tilt += G.tiltV * dt; G.x = damp(G.x, air1 ? sin(t * .62) * mix(.75, .22, dk) : 0, 1.6, dt); rig.tilt = clamp(G.tilt, -.24, .24); rig.lift = damp(rig.lift, clamp(abs(G.vh) / 9), 3, dt); if (st !== 'ground') { rig.env.tx0 = st === 'dusk' ? 1.85 : -rig.tilt * 1.5 - G.x * .02; if (st !== 'dusk') rig.env.tz0 = clamp(-G.vh * .012, -.12, .12); } if (st === 'land' || st === 'lift' || st === 'sky') rig.env.kT = 1;
  rig.g.position.set(G.x + sin(rig.tilt) * (air1 ? 6 : 0), G.h, 0); const pp = rig.pop ?? 1; rig.g.scale.setScalar(st === 'dusk' ? max(.001, pp < 1 ? easeOutBack(pp) : 1) : 1); rig.update(dt, t); rig.g.updateMatrixWorld(); if (st === 'dusk' && G.t < 1.5) rig.g.visible = false; else rig.g.visible = true;
  { let lx = 0, ly = 0; const d = [...drags.values()][0]; if (d) { planeAt(d.x, d.y, 3, pA); lx = clamp((pA.x - G.x) / 4, -1, 1); ly = clamp((pA.y - G.h - 6) / 4, -1, 1); } else if (st === 'top') { lx = -.8; ly = .1; } else { lx = sin(t * .5) * .5; ly = sin(t * .37) * .3; } rig.env.lxT = lx; rig.env.lyT = ly; pilot.look = team.length ? lx * .5 : 0; team.forEach((a) => { if (a.mode === 'ride') a.look = lx * .6; }); }
  cloudsUpdate(dt, t); camera(dt); for (const a of zoo) a.update(dt, Snd.beatV); pilot.update(dt, Snd.beatV); friends.forEach((f, i) => { if (st !== 'top') f.to.y = FSPOT[i][1] + (st === 'sky' || st === 'full' || st === 'break' ? (G.h - 1) * .62 : 0); if (f.g.visible) f.update(dt, t); });
  if (land.visible) { landUpdate(dt, t); ropes.update(rig); tapFlowers.update(dt); U.uGlow.value = 1 - clamp((Air.sunI - 2.2) / .6); } else { sea0 += dt * 3.2; sea.material.uniforms.off.value.set(sea0 * .86, sea0 * .5); sea.position.set(0, SEA_Y, 0); seaPuffs.update(sea0 * .86, sea0 * .5); U.uGlow.value = 1 - Air.disc * sstep(.0, .1, Air.el) * .7; }
  Birds.center.set(G.x, G.h + 5.6, 0); Birds.update(dt, t); streaks.update(dt, G.h + 4, ['ground', 'land', 'dusk'].includes(st) ? 0 : G.vh + G.surge * 3); FX.puff.update(dt); FX.star.update(dt); FX.petal.update(dt);
  skyUpdate(cam.position.x, cam.position.y, cam.position.z); aimSun(fB.set(air1 ? G.x : 0, G.h + (air1 ? 4.6 : 2.6), air1 ? 0 : -1), air1 ? 9 : 13.5); let p = 0; { const tb = [PAD_Y, ...CE.slice(0), SEA_Y + 10], pr = [0, .5, 1, 2, 3, 4, 5, 6, 7]; for (let i = 0; i < tb.length - 1; i++) if (G.h >= tb[i]) p = pr[i] + (pr[i + 1] - pr[i]) * clamp((G.h - tb[i]) / (tb[i + 1] - tb[i])); } Hud.draw(dt, { n: G.mem, decos: G.list.slice(0, G.d), p, kind: G.kind }); hints(dt);
}

/* ---- 画面サイズ・なめらかさの自動調整・ループ ---- */
let dprK = 1; const setSize = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(min(devicePixelRatio || 1, 2) * dprK); renderer.setSize(w, h); cam.aspect = w / h; cam.fov = 2 * atan2(tan15 * max(1, 1.3 / cam.aspect), 1) / DEG; cam.updateProjectionMatrix(); }; const tan15 = Math.tan(15 * DEG); addEventListener('resize', setSize); setSize(); startLap(true); setWorld(false);
// 遊び始めてからカクつかないよう、全部の材質と形を先に1回だけ小さく描いておく
function warmUp() { const back = [], tmp = DECOS.map((d) => { rig.addDeco(d); return d; }); scene.traverse((o) => { back.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); renderer.setPixelRatio(1); renderer.setSize(64, 48, false); air('dawn', 'dawn', 0); aimSun(V(0, 3, 0), 14); cam.position.set(0, 60, 60); cam.lookAt(0, 0, -20); cam.updateMatrixWorld(); renderer.render(scene, cam); void tmp; rig.clear(); for (const [o, v, f] of back) { o.visible = v; o.frustumCulled = f; } setSize(); }
let last = 0;
// 重いときだけ解像度を少しずつ下げる。下げても速くならないとき（省電力の30fps制限など）は元に戻して、以後は触らない
const Q = { sum: 0, n: 0, skip: 60, prev: 0, lock: false };
function autoQuality(raw) {
  if (Q.lock || raw > .25) return; if (Q.skip > 0) { Q.skip--; return; }
  Q.sum += raw; if (++Q.n < 80) return; const avg = Q.sum / Q.n; Q.sum = Q.n = 0;
  if (Q.prev && avg > Q.prev * .93) { dprK = min(1, dprK / .85); Q.lock = true; setSize(); return; }
  Q.prev = 0; if (avg > .0235 && dprK > .55) { Q.prev = avg; dprK *= .85; Q.skip = 12; setSize(); }
}
function frame(now) { requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw, .001, .05); if (document.hidden) return; autoQuality(raw); const n = dt > .024 ? 2 : 1; for (let i = 0; i < n; i++) update(dt / n); renderer.render(scene, cam); }
/*START*/
// 雲の絵を待つのは長くても2秒。音は、画面が出てから少しずつ受けとる
Promise.race([cloudArt.done.catch(() => 0), new Promise((r) => setTimeout(r, 2000))]).then(() => requestAnimationFrame((t) => { warmUp(); last = t; frame(t); document.body.classList.add('ready'); setTimeout(Snd.pull, 300); }));
/*END*/
