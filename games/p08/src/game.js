// 遊びの進行。台本は story.js、物の見た目と音は parts。ここは「いま何をする所か」と「姫がどこへ歩くか」だけを決める。
// 描画に触らないので Node だけで最後まで通せる（tools/test_game.mjs）。時間は update(dt) だけで進む。
import * as THREE from 'three';
import { Bus, G } from './shared.js';
import * as S0 from './story.js';
const { STAGES, PLACES, HOUSES, RESIDENTS, PARCELS, GIFTS, STOCKS, CHAINS, GROUPS, DOCKS, LENS_WAIT, SAILOR_LANDS, STEPS, TORO, TAPS, DROP_LINES, WAKE, FLEET_GAP, expandDrops, wakeDrops, houseTargets, landHeight } = S0;

const KEY = 'p08', MAX_BUSY = 4, REACH = 2.2, WALK = 2.35, FINGER = 34;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => x < a ? a : x > b ? b : x, hyp = Math.hypot;
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
/** 位置を持つ物なら何でも {x,y,z} にする */
const posOf = o => { if (!o) return null; if (Array.isArray(o)) return { x: o[0], y: o[1], z: o[2] }; if (typeof o.x === 'number' && typeof o.z === 'number') return o; return posOf(o.pos || o.position || o.root?.position || o.mesh?.position || o.group?.position || null); };
const SAIL_ISLAND = STEPS.findIndex(s => s.id === 'sail_island'), FREE = STEPS.length - 1, SAIL_TOWN = STEPS.findIndex(s => s.id === 'sail_town');
const LIGHT_MAX = Object.entries(GROUPS).reduce((s, [k, g]) => s + (k === 'bg' ? 0 : g.flames + g.windows), 0);

export function createGame(ctx = {}, parts = {}) {
  const bus = ctx.bus || new Bus(), A = ctx.anchors, P = parts, nav = P.nav;
  const failed = new Set(), errors = [];
  /** 部品の関数を安全に呼ぶ。無ければ何もしない。壊れていても遊びは止めない（1回だけ記録する） */
  const call = (o, name, ...a) => { const f = o?.[name]; if (typeof f !== 'function') return undefined; try { return f.apply(o, a); } catch (e) { errors.push(name + ': ' + e.message); if (!failed.has(name)) { failed.add(name); console.error('game: ' + name + ' failed', e?.stack || e); } return undefined; } };
  // 遊びの音の名 → audio.js の音。同じ音色を使い回す物はここで決める
  const SFX = { spring: () => ['drop', { step: 0 }], ignite: () => ['light', { i: 0 }], hello: o => ['talk', { who: o.id, mood: 'happy' }], joy: () => ['talk', { who: 'child', mood: 'happy' }], bridge: o => ['bridgeDown', o], boat: o => ['boatHome', o], land: () => ['ferry'], begin: () => ['stage'], knock: () => ['tap'], wood: () => ['oar'], barrel: () => ['splash', { small: true }], rustle: () => ['tap'], leaves: () => ['tap'], iron: () => ['light', { i: 2 }], hum: () => ['light', { i: 1 }], flame: () => ['light', { i: 4 }], wonder: () => ['tap'], drop: o => ['drop', { step: o.combo || 0 }] };
  const sfx = (n, o = {}) => { const m = SFX[n]?.(o) || [n, o]; return call(P.audio, 'sfx', m[0], m[1]); };
  const store = { get() { try { return JSON.parse(globalThis.localStorage?.getItem(KEY) || 'null'); } catch { return null; } }, set(v) { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(v)); } catch { /* 保存できない端末でも遊べる */ } }, del() { try { globalThis.localStorage?.removeItem(KEY); } catch { /* 同上 */ } } };

  // ------------------------------------------------------------ 状態
  const s = { epoch: 0, meT: -99, i: 0, stage: 1, time: 0, drops: 0, lit: new Set(), boats: new Set(), gifts: new Set(), carrying: null, toro: 0, busy: 0, busyRun: 0, show: 0, idle: 0, nudge: 0, sail: null, bridge: false, clock: false, lens: false, cats: false, autoCd: 0, after: null, lights: 0, lightT: 0, guideT: 0, hint: 0, hintYaw: 0, dry: 0 };
  const chains = Object.fromEntries(CHAINS.map(c => [c, 0]));
  let timers = [], began = false;
  const after = (t, fn) => { timers.push({ t: s.time + t, fn }); };
  const lock = t => { s.busy = Math.max(s.busy, Math.min(t, MAX_BUSY - s.busyRun)); };
  const step = () => STEPS[s.i];
  const region = p => p.x > 43 ? 'island' : 'town';
  const pos = V(), taps = [...TAPS, ...houseTargets(A)], tapCd = {}, goalAt = V(), tmp = V(), tmp2 = V();

  // ------------------------------------------------------------ 歩く
  const floorY = (x, z, y0) => { let y = call(nav, 'height', x, z); if (!Number.isFinite(y)) y = landHeight(x, z, s.bridge); return Number.isFinite(y) ? y : y0 ?? 1.2; };
  const near = (x, z, from = pos) => { const q = call(nav, 'nearest', x, z, from); if (!q) return [x, z]; return Array.isArray(q) ? [q[0], q.length > 2 ? q[2] : q[1]] : [q.x, q.z]; };
  function route(from, x, z) {
    const r = call(nav, 'path', { x: from.x, y: from.y, z: from.z, 0: from.x, 1: from.z }, { x, z, y: floorY(x, z), 0: x, 1: z });
    if (!r) return null; const l = r.points || r;      // nav は「もう着いている」とき [] を返す
    const o = []; for (const p of l) { const q = Array.isArray(p) || ArrayBuffer.isView(p) ? { x: p[0], z: p.length > 2 ? p[2] : p[1] } : { x: p.x, z: p.z ?? p.y }; if (Number.isFinite(q.x) && Number.isFinite(q.z) && hyp(q.x - (o.at(-1)?.x ?? from.x), q.z - (o.at(-1)?.z ?? from.z)) > .02) o.push(q); }
    return o;
  }
  class Walker {
    constructor(ch, vmax, foot) { this.ch = ch; this.pos = V(); this.yaw = 0; this.path = null; this.k = 0; this.v = 0; this.vmax = vmax; this.cb = null; this.tag = null; this.foot = foot; this.d = 0; this.look = null; this.lookT = 0; this.act = 'idle'; }
    place(x, z, yaw = this.yaw, y) { this.stop(); this.pos.set(x, y ?? floorY(x, z), z); this.turn(yaw, true); this.sync(); }
    sync() { call(this.ch, 'setPos', this.pos.x, this.pos.y, this.pos.z); }
    turn(yaw, instant) { this.yaw = yaw; call(this.ch, 'face', yaw, !!instant); }
    faceTo(p) { if (p && hyp(p.x - this.pos.x, p.z - this.pos.z) > .05) this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z)); }
    play(n, o) { this.act = n; call(this.ch, 'play', n, o); }
    lookAt(v, t = 2.5) { this.lookT = v ? t : 0; call(this.ch, 'lookAt', v ? V(v.x, v.y, v.z) : null); }
    stop() { this.path = null; this.cb = null; this.tag = null; this.v = 0; if (this.ch) this.ch.speed = 0; }
    /** 道に沿って歩く。着いたら cb()。道が無ければ false */
    go(x, z, cb, tag) {
      const r = route(this.pos, x, z); if (!r) return false;
      this.cb = cb; this.tag = tag || null; if (this.act !== 'idle' && this.act !== 'walk') this.play('idle');
      if (!r.length) { this.path = null; this.v = 0; this.done(); return true; }
      this.path = r; this.k = 0; let L = 0, a = this.pos; for (const p of r) { L += hyp(p.x - a.x, p.z - a.z); a = p; } this.left = L; if (this.act !== 'walk') this.play('walk'); return true;
    }
    done() { const c = this.cb; this.path = null; this.v = 0; if (this.ch) this.ch.speed = 0; this.cb = null; this.tag = null; if (this.act === 'walk') this.play('idle'); c?.(); }
    update(dt) {
      if (this.lookT > 0 && (this.lookT -= dt) <= 0) call(this.ch, 'lookAt', null);
      if (!this.path) { if (this.v) { this.v = 0; if (this.ch) this.ch.speed = 0; } return; }
      const top = this.left > 14 ? this.vmax * 1.22 : this.vmax, want = Math.min(top, Math.sqrt(5 * Math.max(this.left, 0)) + .25); this.v += clamp(want - this.v, -9 * dt, 4.5 * dt);
      let m = this.v * dt; this.d += m;
      while (m > 0 && this.path) { const q = this.path[this.k], dx = q.x - this.pos.x, dz = q.z - this.pos.z, L = hyp(dx, dz); if (L <= m + 1e-6) { this.pos.x = q.x; this.pos.z = q.z; m -= L; this.left -= L; if (++this.k >= this.path.length) { this.settle(dt); this.sync(); this.done(); return; } } else { this.pos.x += dx / L * m; this.pos.z += dz / L * m; this.left -= m; m = 0; this.turn(Math.atan2(dx, dz)); } }
      this.settle(dt); if (this.ch) this.ch.speed = this.v; this.sync();
      if (this.foot && this.d > .62) { this.d = 0; this.foot(this.pos); }
    }
    settle(dt) { const y = floorY(this.pos.x, this.pos.z, this.pos.y); this.pos.y += (y - this.pos.y) * Math.min(1, dt * 16); if (Math.abs(y - this.pos.y) > .8) this.pos.y = y; }
  }
  const surface = p => call(nav, 'surface', p.x, p.z) || 'stone';
  const W = new Walker(P.princess, WALK, p => { const m = surface(p); bus.emit('step', m); if (!P.princess?.steps) sfx('step', { surface: m, vol: .5 }); });
  const R = {}; for (const id of Object.keys(RESIDENTS)) R[id] = { id, w: new Walker(P.residents?.[id], id === 'child' ? 1.9 : 1.7), mode: 'in', cool: 0, re: 0, hold: null };
  const show = (id, on) => { const c = P.residents?.[id]; if (c?.root) c.root.visible = on; };
  const rHold = (id, p) => { const old = R[id].hold; R[id].hold = p; call(P.residents?.[id], 'hold', p ? parcelObj(p) : null); if (old && old !== p && old !== s.carrying) parcelObj(old)?.removeFromParent?.(); };   // what nobody holds any more is put away, not left in the air
  const parcelObj = p => call(P.items, 'parcel', p) || null;
  const H = id => A.houses[id], at3 = a => ({ x: a[0], y: a[1], z: a[2] });
  const headOf = w => V(w.pos.x, w.pos.y + 1.2, w.pos.z);
  const headFn = v => { const c = P.princess; if (typeof c?.headPos === 'function') return c.headPos(v) || v; return v.set(pos.x, pos.y + 1.3, pos.z); };
  const intoLantern = () => { const o = V(pos.x, pos.y + .7, pos.z); return P.items?.lantern?.center?.(o) || o; };

  // ------------------------------------------------------------ しずく
  let drops = [];
  function dropAdd(list, sparkle) {
    const base = drops.length, L = list.map(d => ({ ...d, y: d.sea ? .25 : floorY(d.x, d.z) + .35, on: true, back: 0, idx: -1 }));
    const r = call(P.items, 'addDrops', L.map(d => ({ x: d.x, y: d.y, z: d.z, sea: d.sea, tag: d.line, delay: sparkle ? .12 * (d.k || 0) : 0 })));
    L.forEach((d, k) => { d.idx = Array.isArray(r) ? r[k] : typeof r === 'number' ? r + k : base + k; }); drops.push(...L); return L;
  }
  function dropClear() { call(P.items, 'clearDrops'); drops = []; }
  function gain(n, instant) { s.drops = Math.min(STOCKS.drops, s.drops + n); call(P.hud, 'setDrops', s.drops, STOCKS.drops); call(P.items?.lantern, 'setAmount', s.drops, !!instant); }
  function collect(d, depth, combo) {
    if (!d.on) return; d.on = false; d.back = s.time + 70; if (P.items?.chainPull) call(P.items, 'chainPull', d.idx, 0); else call(P.items, 'collect', d.idx); after(.35, () => { gain(1); sfx('drop', { combo }); });
    if (depth <= 0) return; let k = 0;
    for (const e of drops) if (e.on && !e.sea === !d.sea && Math.abs(e.y - d.y) < 1 && hyp(e.x - d.x, e.z - d.z) < 1.75) { after(.13 * ++k, () => { if (e.on) { if (depth === 3) chains.drops++; collect(e, depth - 1, combo + 1); } }); if (k >= 2) break; }
  }
  /** 足りないとき：濡れた石畳に、足もとから静かに湧く */
  function helpDrops(n) {
    const L = []; for (let k = 0; k < n; k++) { const a = W.yaw + (k - (n - 1) / 2) * .9, q = near(pos.x + 1.0 * Math.sin(a), pos.z + 1.0 * Math.cos(a)); L.push({ stage: 0, line: 'help', sea: false, x: q[0], z: q[1] }); }
    L.forEach((d, k) => { d.x += .001 * k; }); const D = dropAdd(L, true); sfx('spring'); s.helpT = s.time + 1.3; D.forEach((d, k) => after(.5 + .18 * k, () => collect(d, 0, k)));
  }
  /** 物や水から見つかった n 粒が灯籠へ飛ぶ */
  function dew(from, n) { call(P.items, 'flyDrops', V(from.x, from.y, from.z), intoLantern, n); after(.75, () => { gain(n); sfx('drop', { combo: n }); }); }

  // ------------------------------------------------------------ 灯り・船・港のできごと
  function light(g, instant, chain) {
    if (s.lit.has(g)) return; s.lit.add(g); if (instant && P.world?.instant) call(P.world, 'instant', g); else if (instant) call(P.world, 'setLevel', g, 1); else call(P.world, 'ignite', g);
    if (!instant) { if (chain) chains[GROUPS[g].kind]++; bus.emit('light', { g, id: G[g] }); chime(g); } s.lightT = 0;
  }
  /** 灯りが順に灯るあいだ、音も一段ずつのぼる */
  function chime(g) { const c = GROUPS[g], n = Math.min(14, c.kind === 'rope' ? c.flames : 2 + c.windows / 10 | 0), D = Math.min(7, call(P.world, 'duration', g) || 2.4), a = A.lamps?.filter(l => l.g === G[g]) || []; for (let k = 0; k < n; k++) { const q = a[a.length * k / n | 0]?.p; after(.1 + D * k / n, () => sfx(c.kind === 'rope' ? 'light' : 'window', { i: k, x: q?.[0], z: q?.[2] })); } }
  function countLights(force) {
    if (!force && s.lightT > s.time) return; s.lightT = s.time + .3;
    if (P.world?.litLamps && P.world?.litWindows) { const bg = P.world.windows ? P.world.windows.reduce((n, w) => n + (w.g === G.bg), 0) : GROUPS.bg.windows; s.lights = Math.max(0, call(P.world, 'litLamps') + call(P.world, 'litWindows') - bg); }
    else { s.lights = 0; for (const g of s.lit) if (g !== 'bg') s.lights += GROUPS[g].flames + GROUPS[g].windows; }
    call(P.audio, 'setLayers', 1 + Math.floor(5 * Math.min(1, s.lights / LIGHT_MAX * .8 + s.toro / TORO.max * .2 + 1e-6)));
  }
  function boat(i, instant) {
    if (s.boats.has(i)) return; s.boats.add(i); call(P.hud, 'setBoats', s.boats.size); if (instant) { call(P.boats, 'sendHome', i, { instant: true }); dropAdd(wakeDrops(i)); return; }
    const ep = s.epoch; let born = false; const wake = () => { if (born || ep !== s.epoch) return; born = true; if (i === 7) cue('sailorLands'); dropAdd(wakeDrops(i), true); sfx('wood', { x: WAKE.at[i][0], z: WAKE.at[i][1] }); };       // 航跡からしずくが生まれる
    call(P.boats, 'sendHome', i, wake, {}); after(22, wake); if (!P.boats) bus.emit('boatHome', { i }); sfx('boat', { x: pos.x * .6 + 12, z: 40 });
  }
  function fleet(l) { if (!l.length) return; boat(l[0]); if (l.length > 1) after(FLEET_GAP, () => { chains.fleet++; fleet(l.slice(1)); }); }
  // 見せ場のカメラ。over = 姫の肩ごしに見る。どれも指で動かすとすぐ姫に戻る（rig 側）
  const over = (p, back = 3.6, up = 2.5) => { const L = hyp(p.x - pos.x, p.z - pos.z) || 1; return { pos: V(pos.x - (p.x - pos.x) / L * back, pos.y + up, pos.z - (p.z - pos.z) / L * back), look: V(pos.x + (p.x - pos.x) * .7, pos.y + (p.y - pos.y) * .7 + .6, pos.z + (p.z - pos.z) * .7) }; };
  const FOCUS = {
    boat0: () => over(boatPos(0) || V(-26, 1.5, 24)), boat2: () => over(boatPos(2) || V(9, 1.5, 24), 3.6, 3), bridge: () => ({ pos: V(-10.8, 3.4, 5), look: V(-3, 2.4, .4) }), clock: () => ({ pos: V(10.5, 9, -8), look: V(5.2, 13.4, -19.4) }),
    ferry: () => ({ pos: V(24.2, 3.2, 11.6), look: V(28.6, .9, 19) }), lens: () => ({ pos: V(44, 4.2, 26), look: V(60.4, 13.6, 31.4) }), sea: () => ({ pos: V(62, 9, 20), look: V(34, 0, 34) }),
  };
  const boatPos = i => { const p = posOf(P.boats?.boats?.[i]); return p ? V(p.x, p.y + 1.5, p.z) : null; };
  const SHOW = { boat0: 3.2, boat2: 3.2, bridge: 4.2, clock: 3.4, ferry: 2.2, lens: 3, sea: 3.6, reunion: 3 };
  function endShow() { if (s.show > 0) { s.show = 0; call(P.rig, 'release'); } }
  function fx(type, arg, instant) {
    if (type === 'group') light(arg, instant, true);
    else if (type === 'boat') boat(arg, instant);
    else if (type === 'fleet') { if (instant) arg.forEach(i => boat(i, true)); else fleet(arg); }
    else if (type === 'cats') { s.cats = true; if (instant) { const q = STAGES[s.stage - 1].start; call(P.animals, 'settle', q[0], q[1] + .9); } else { call(P.animals, 'wakeCats'); after(.8, () => sfx('cat')); after(2, () => sfx('cat')); } }
    else if (type === 'bridge') { const ep = s.epoch, open = () => { if (ep === s.epoch) { s.bridge = true; call(nav, 'setBridge', true); const w = s.wait; s.wait = null; if (w && s.busy <= 0) w(); } }; if (instant) { call(P.boats?.bridge, 'lower', { instant: true }); open(); } else { call(P.boats?.bridge, 'lower', open, {}); after(4.6, open); sfx('bridge', { dur: 3.4, x: -3, z: .6 }); if (!P.boats) bus.emit('bridgeDown'); } }
    else if (type === 'clock') { s.clock = true; call(P.boats?.clock, 'start', { instant: !!instant }); if (!instant) { bus.emit('clock'); sfx('clock'); } }
    else if (type === 'bell') { if (!instant) ring(6); }
    else if (type === 'ferryLamp') { call(P.boats?.ferry, 'light', { instant: !!instant }); if (!instant) sfx('ferry'); }
    else if (type === 'lens') { s.lens = true; call(P.boats?.lens, 'on', { instant: !!instant }); if (!instant) { bus.emit('lighthouse'); sfx('lighthouse'); } }
    else if (type === 'reunion') { sailorHome(instant); if (!instant) { R.child.w.play('joy'); R.sailor.w.play('joy'); sfx('joy'); } }
    else if (type === 'waveAll') { if (!instant) { for (const id in R) if (R[id].mode === 'out' && id !== 'child' && id !== 'sailor') { R[id].w.play('wave'); R[id].cool = 20; } bus.emit('finale'); sfx('finale'); } }
    else if (type === 'focus' && !instant) { s.show = SHOW[arg] || 2.5; if (arg === 'reunion') call(P.rig, 'talk', R.child.w.pos, R.sailor.w.pos, { hold: s.show }); else call(P.rig, 'focus', { ...FOCUS[arg](), time: 1.1, hold: s.show - 1.1 }); }
  }
  function ring(n = 3) { if (P.boats?.bell) call(P.boats.bell, 'ring', n); else { bus.emit('bell'); sfx('bell', { n }); } }
  bus.on('bell', d => { if (d?.big) sfx('bell', { n: 1, x: d.x, z: d.z }); else if (d?.small) sfx('light', { i: 6, x: d.x, z: d.z }); });   // 鐘は、実際に舌が当たった瞬間に鳴る

  // ------------------------------------------------------------ 住人
  function comeOut(id, instant) {
    const r = R[id], h = H(id); r.mode = 'out'; show(id, true); call(P.boats?.doors, 'open', id, { instant: !!instant });
    if (instant) { r.w.place(h.out[0], h.out[2], Math.atan2(h.dir[0], h.dir[2]), h.out[1]); return; }
    r.w.place(h.inside[0], h.inside[2], Math.atan2(h.dir[0], h.dir[2]), h.out[1]); r.w.path = [{ x: h.out[0], z: h.out[2] }]; r.w.k = 0; r.w.left = hyp(h.out[0] - h.inside[0], h.out[2] - h.inside[2]); r.w.play('walk'); r.w.cb = () => { r.w.faceTo(W.pos); r.w.play('wave'); };
  }
  function sailorHome(instant) { const r = R.sailor, h = H('child'); r.mode = 'out'; show('sailor', true); if (instant || hyp(r.w.pos.x - h.out[0], r.w.pos.z - h.out[2]) > 9) r.w.place(h.out[0] + 1.15, h.out[2] + .25, -Math.PI / 2, h.out[1]); else if (!r.w.go(h.out[0] + 1.05, h.out[2] + .25, () => r.w.faceTo(R.child.w.pos))) r.w.place(h.out[0] + 1.05, h.out[2] + .25, -Math.PI / 2, h.out[1]); if (!instant) after(.4, () => R.child.w.faceTo(r.w.pos)); }
  function cue(name, instant) {
    if (name === 'oarsman' && s.lit.has('ferry')) { const r = R.ferry, d = DOCKS.town; r.mode = 'oar'; if (instant || !r.w.go(d[0] - .7, d[1] - .5, () => aboard())) { r.w.place(d[0] - .7, d[1] - .5, 0); aboard(true); } }
    if (name === 'lensWalk') { if (!s.lit.has('clock')) return; const r = R.clock; r.mode = 'wait'; rHold('clock', 'P6'); if (instant || !r.w.go(LENS_WAIT[0], LENS_WAIT[1], () => r.w.turn(Math.PI / 2))) r.w.place(LENS_WAIT[0], LENS_WAIT[1], Math.PI / 2); }
    if (name === 'sailorWait' && !instant) after(9, () => cue('sailorLands'));                  // 船8が遅れても、必ず降りてくる
    if (name === 'sailorLands') { const r = R.sailor; if (r.mode !== 'in') return; r.mode = 'wait'; show('sailor', true); r.w.place(SAILOR_LANDS[0], SAILOR_LANDS[1], -Math.PI / 2); rHold('sailor', 'P7'); r.w.play('wave'); }
  }
  function residents(dt) {
    const g = step(), n = R[g.from];
    for (const id in R) {
      const r = R[id]; if (r.mode === 'in') continue; if (r.mode === 'row') { const q = posOf(P.residents?.[id]); if (q) r.w.pos.set(q.x, q.y, q.z); continue; } r.cool -= dt; r.re -= dt;
      const d = hyp(pos.x - r.w.pos.x, pos.z - r.w.pos.z), same = Math.abs(pos.y - r.w.pos.y) < 1.6;
      if (r.mode === 'wait' && r === n && g.comes) {          // 品を持って、向こうから歩いてくる
        if (d > 1.35 && !s.sail && region(pos) === region(r.w.pos)) { if (r.re <= 0 && !(d < 2.6 && W.path)) { r.re = .7; const q = 1.2 / d; r.w.go(pos.x + (r.w.pos.x - pos.x) * q, pos.z + (r.w.pos.z - pos.z) * q, () => r.w.faceTo(pos)); } } else if (d <= 1.35 && r.w.path) { r.w.stop(); r.w.play('idle'); r.w.faceTo(pos); }
      } else if (r.mode === 'follow') {
        if (s.sail) { /* 舟の上：sailTick が置く */ } else if (region(pos) !== region(r.w.pos)) { const q = near(pos.x - .9 * Math.sin(W.yaw), pos.z - .9 * Math.cos(W.yaw)); r.w.place(q[0], q[1], W.yaw); }
        else if (r.re <= 0) { r.re = .5; if (d > 2.4) { const q = 1.3 / d; r.w.go(pos.x + (r.w.pos.x - pos.x) * q, pos.z + (r.w.pos.z - pos.z) * q, null); r.w.vmax = d > 5 ? 3.1 : 2.3; } else if (!r.w.path) r.w.faceTo(pos); }
      } else if (r.mode === 'oar') { /* 桟橋へ歩いている */ } else if (same && d < 3.4 && !r.w.path && r.cool <= 0 && s.busy <= 0) { r.cool = 16; r.w.faceTo(pos); r.w.lookAt(headOf(W), 4); r.w.play('wave'); }
      r.w.update(dt);
    }
  }

  // ------------------------------------------------------------ 手順
  function goalPos(out = goalAt) {
    const g = step(); if (g.kind === 'free') return null;
    if (g.kind === 'gather') return out.set(g.at[0], floorY(g.at[0], g.at[1]), g.at[1]);
    if (g.kind === 'sail') { const d = DOCKS[g.to === 'island' ? 'town' : 'island']; return out.set(d[0], 1.02, d[1]); }
    if (g.kind === 'receive' && g.comes) return R[g.from].mode === 'in' ? out.set(SAILOR_LANDS[0] - .9, 1.02, SAILOR_LANDS[1]) : out.copy(R[g.from].w.pos);
    const h = H(g.kind === 'receive' ? g.from : g.to); return out.set(...h.stand);
  }
  const goalCrest = () => { const g = step(); return g.kind === 'receive' ? HOUSES[g.from]?.crest || null : HOUSES[g.to]?.crest || null; };
  /** 吹き出し：姫の頭の上と届け先の戸口に、同じ家の印を浮かべる（姫のほうは数秒で消える） */
  let signFn = null, bubT = 0;
  function bubble() {
    if (signFn) { call(P.items, 'bubble', signFn, null, false); signFn = null; } if (!s.carrying) { bubT = 0; return call(P.items, 'bubble', headFn, null, false); }
    const to = PARCELS[s.carrying].to, k = HOUSES[to].crest, d = H(to); call(P.items, 'bubble', headFn, k, true); bubT = 7; signFn = v => v.set(d.stand[0] * .6 + d.door[0] * .4, d.door[1] + 2.35, d.stand[2] * .6 + d.door[2] * .4); call(P.items, 'bubble', signFn, k, true);
  }
  function carry(p, handing) { const old = s.carrying; s.carrying = p; call(P.princess, 'hold', p ? parcelObj(p) : null); if (old && old !== p && !handing) parcelObj(old)?.removeFromParent?.(); bubble(); }
  function advance() {
    const g = step(); s.after = null;
    for (const [t, type, arg] of g.fx || []) t > 0 ? after(t, () => fx(type, arg)) : fx(type, arg);
    if (s.i >= FREE) return; s.i++; const n = step(); s.idle = 0; s.nudge = 0; s.autoCd = 0;
    if (n.stage !== s.stage) { s.stage = n.stage; save(); bus.emit('stage', { n: s.stage }); call(P.audio, 'stage', s.stage); sfx('stage'); }
    enter(false);
  }
  function enter(instant) {
    const n = step(); if (n.cue) cue(n.cue, instant); if (n.kind === 'receive' && !n.comes) rHold(n.from, n.parcel);
    const h = goalHouse(), p = h ? H(h).stand : n.kind === 'sail' ? goalPos().toArray() : null; call(P.items, 'target', p ? V(...p) : null);
  }
  const goalHouse = () => { const g = step(); return g.kind === 'receive' ? (g.comes ? null : g.from) : HOUSES[g.to] ? g.to : null; };
  /** 目標へ向かう（タップでも、近づいたときの自動でも同じ道を通る） */
  function toGoal() {
    const g = step(), p = goalPos(); if (!p) return false;
    if (region(p) !== region(pos)) return cross(() => toGoal());
    if (g.kind === 'gather') return walk(p.x, p.z, null, 'goal');
    if (g.kind === 'sail') return walk(p.x, p.z, () => board(g.to), 'goal');
    if (g.kind === 'receive' && g.comes && R[g.from].mode === 'in') return walk(p.x, p.z, () => W.lookAt({ x: 36, y: 2, z: 30 }), 'goal');
    if (g.kind === 'receive' && g.comes) { const d = hyp(p.x - pos.x, p.z - pos.z); if (d < 1.7 && Math.abs(p.y - pos.y) < 1) { receive(g); return true; } const q = 1.2 / d; return walk(p.x + (pos.x - p.x) * q, p.z + (pos.z - p.z) * q, () => { if (step() === g && hyp(goalPos().x - pos.x, goalPos().z - pos.z) < REACH) receive(g); }, 'goal'); }
    return visit(g.kind === 'receive' ? g.from : g.to, 'goal');
  }
  function walk(x, z, cb, tag) {
    if (W.go(x, z, cb, tag)) return true;
    const q = near(x, z); if (W.go(q[0], q[1], cb, tag)) return true;
    if (tag === 'goal') { console.warn('game: no path to goal ' + step().id); W.place(q[0], q[1]); pos.copy(W.pos); cb?.(); return true; }   // 迷子止め：道が作れないときだけ、そっと置き直す
    return false;
  }
  /** 目標までの道を d メートルだけ歩く */
  function stroll(d) { const p = goalPos(tmp2), same = region(p) === region(pos), to = same ? p : { x: DOCKS[region(pos)][0], z: DOCKS[region(pos)][1] }, l = route(pos, to.x, to.z) || []; let L = 0, a = pos; for (const q of l) { L += hyp(q.x - a.x, q.z - a.z); a = q; if (L >= d) return walk(q.x, q.z, null); } return toGoal(); }
  function visit(id, tag) {
    const h = H(id), st = at3(h.stand); if (region(st) !== region(pos)) return cross(() => visit(id, tag));
    if (!s.bridge && st.x > -3 && pos.x < -3) { s.wait = () => visit(id, tag); return walk(-7.2, .6, () => { if (s.wait) shrug({ x: -3, y: 2, z: .6 }); }, tag); }      // 橋が下りるのを待って、下りたら続きを歩く
    return walk(st.x, st.z, () => { if (hyp(pos.x - st.x, pos.z - st.z) > 1.7) { if (tag !== 'goal') return shrug(at3(h.sign)); console.warn('game: goal out of reach ' + step().id); W.place(st.x, st.z); pos.copy(W.pos); } atHouse(id); }, tag);
  }
  function shrug(p) { W.faceTo(p); W.lookAt(p); W.play('wonder'); sfx('wonder'); }
  function atHouse(id) {
    const g = step(), h = H(id); W.faceTo(at3(h.door)); W.play('idle');
    if (!s.lit.has(id)) return pour(id);
    if (g.kind === 'light' && g.to === id) return advance();                       // 先に灯してあった
    if (g.kind === 'deliver' && g.to === id && s.carrying === g.parcel) return deliver(g);
    if (g.kind === 'receive' && g.from === id && !g.comes) return receive(g);
    if (R[id].mode === 'out') greet(id); else { sfx('knock'); W.play('wave'); }
  }
  /** 戸口に注ぐ → 窓 → 綱 → 戸が開く */
  function pour(id) {
    const need = HOUSES[id].need, h = H(id);
    if (s.drops < need) { const n = need - s.drops; W.lookAt(at3(h.lamp)); helpDrops(n); s.dry++; s.autoCd = 1.3; after(1.35, () => { if (!s.busy && !s.sail && !s.lit.has(id) && hyp(pos.x - h.stand[0], pos.z - h.stand[2]) < 1.7 && !W.path) pour(id); }); return; }
    lock(2.1); s.drops -= need; gain(0); W.play('pour', { rate: 1.6 }); W.lookAt(at3(h.lamp), 2); bus.emit('pour', { id }); sfx('pour'); after(.35, () => call(P.items, 'flyDrops', null, V(...h.lamp), need));
    after(.75, () => { light(id, false, true); sfx('ignite'); }); HOUSES[id].ropes.forEach((g, k) => after(1.35 + 1.1 * k, () => light(g, false, true)));
    after(1.0, () => { comeOut(id); sfx('door'); });
    after(2.1, () => { const g = step(); if (g.kind === 'light' && g.to === id) { advance(); if (step().kind === 'receive' && step().from === id) receive(step()); } else if (g.kind === 'deliver' && g.to === id && s.carrying === g.parcel) deliver(g); else if (g.kind === 'receive' && g.from === id && !g.comes) receive(g); else { W.play('joy'); after(.7, () => dew(headOf(R[id].w), 1)); } });
  }
  const closeUp = (r, hold) => call(P.rig, 'talk', pos, r.w.pos, { hold });
  function deliver(g) {
    if (s.after === g.id) return; const r = R[g.to], gift = GIFTS[g.parcel]; lock(1.8); W.stop(); W.faceTo(r.w.pos); r.w.faceTo(pos); W.play('give', { rate: 1.45 }); r.w.play('receive', { rate: 1.45 }); s.after = g.id; closeUp(r, 2);
    after(.9, () => { carry(null, true); rHold(g.to, g.parcel); sfx('deliver'); bus.emit('deliver', { id: g.parcel, to: g.to }); chains.deliver++; });
    after(1.0, () => call(P.items, 'gift', gift.n, headOf(r.w), headFn)); after(1.35, () => { r.w.play('joy'); r.cool = 10; s.gifts.add(gift.n); ornaments(gift.n); W.play('joy'); sfx('gift', { n: gift.n }); call(P.items, 'flyDrops', headOf(r.w), intoLantern, 3); });
    after(1.75, () => gain(3)); after(1.8, () => { if (step() === g) advance(); }); after(4.6, () => { if (R[g.to].hold === g.parcel) rHold(g.to, null); });
  }
  function receive(g) {
    if (s.after === g.id || R[g.from].mode === 'in') return; s.after = g.id; const r = R[g.from]; lock(1.7); W.stop(); r.w.stop(); W.faceTo(r.w.pos); r.w.faceTo(pos); r.w.play('give', { rate: 1.45 }); W.play('receive', { rate: 1.45 }); if (!P.rig?.busy) closeUp(r, 1.2);
    after(.9, () => { carry(g.parcel); rHold(g.from, null); sfx('receive'); bus.emit('receive', { id: g.parcel, from: g.from }); });
    after(1.7, () => { if (step() !== g) return; if (g.from === 'sailor') r.mode = 'follow'; if (g.from === 'clock') { r.mode = 'out'; r.w.play('wave'); r.cool = 12; } advance(); });
  }
  const mask = () => { let m = 0; for (const n of s.gifts) m |= 1 << n; return m; };
  function ornaments(fresh) { call(P.princess, 'setOrnaments', mask() >> 1, !fresh); call(P.hud, 'setGifts', mask(), fresh || 0); }
  function greet(id) {
    const r = R[id]; W.faceTo(r.w.pos); r.w.faceTo(pos); r.w.lookAt(headOf(W)); W.lookAt(headOf(r.w)); r.w.play(s.i === FREE ? 'joy' : 'wave'); W.play('wave'); sfx('hello', { id }); r.cool = 14;
    if ((tapCd['r_' + id] || 0) <= s.time) { tapCd['r_' + id] = s.time + 18; dew(headOf(r.w), 1); }
    if (s.carrying) { bubble(); r.w.lookAt(goalPos()); }                            // 届け先のほうを見てくれる
  }

  // ------------------------------------------------------------ 渡し舟
  /** 渡し守が先に乗って櫂を持つ */
  function aboard(instant) { const r = R.ferry; if (r.mode === 'row' || !P.boats?.ferry?.setRower || !P.residents?.ferry) return; if (r.mode === 'out' || hyp(r.w.pos.x - DOCKS.town[0], r.w.pos.z - DOCKS.town[1]) > 3 && !s.sail) r.w.place(DOCKS.town[0] - .7, DOCKS.town[1] - .5, 0); r.w.stop(); r.mode = 'row'; call(P.boats.ferry, 'setRower', P.residents.ferry, undefined, !!instant); }
  const canSail = () => s.i >= SAIL_ISLAND;
  function cross(then) { if (!canSail()) { const p = goalPos(tmp) || pos; shrug(p); return false; } const here = region(pos), d = DOCKS[here]; return walk(d[0], d[1], () => board(here === 'town' ? 'island' : 'town', then), 'goal'); }
  function board(to, then) {
    if (s.sail) return; W.stop(); const f = P.boats?.ferry, from = region(pos); if (from === to) return;
    const ride = typeof f?.ride === 'function' && !!P.princess; aboard(true); s.sail = { to, from, t: 0, dur: 11, then, a: DOCKS[from], b: DOCKS[to], ride, phase: 'in' }; lock(.9); sfx('ferry'); if (!P.boats) bus.emit('ferry', { to });
    if (P.princess) P.princess.riding = !ride; if (ride) call(f, 'ride', P.princess, 'seat'); else { call(f, 'board', P.princess); W.play('sit'); } if (R.sailor.mode === 'follow') { const w = R.sailor.w; w.stop(); w.play('sit'); if (w.ch) w.ch.riding = true; }
    after(ride ? 1.15 : .3, () => { if (!s.sail) return; s.sail.phase = 'go'; s.sail.t = 0; s.sail.oar = .8; if (P.princess) P.princess.riding = true; call(f, 'sail', to); });
  }
  function ferryPoint() {     // 部品が無いときの舟の道（岸から弧を描いて月の道を渡る）
    const f = s.sail, k = clamp(f.t / f.dur, 0, 1), e = k * k * (3 - 2 * k); return tmp.set(f.a[0] + (f.b[0] - f.a[0]) * e, .55, f.a[1] + (f.b[1] - f.a[1]) * e + 2.2 * Math.sin(Math.PI * e));
  }
  function sailTick(dt) {
    const S = s.sail, f = P.boats?.ferry, real = f && typeof f.sail === 'function' && f.pos; S.t += dt; if (S.phase !== 'go') { if (S.ride) W.pos.copy(posOf(P.princess) || W.pos); pos.copy(W.pos); return; }
    const p = real ? posOf(f.seat || f.pos) : ferryPoint(), px = W.pos.x, pz = W.pos.z; W.pos.set(p.x, p.y, p.z); if (hyp(p.x - px, p.z - pz) > 1e-4) W.yaw += wrap(Math.atan2(p.x - px, p.z - pz) - W.yaw) * Math.min(1, dt * 3);
    if (!S.ride) { call(P.princess, 'face', W.yaw, true); W.sync(); } pos.copy(W.pos); if ((S.oar -= dt) <= 0) { S.oar = 1.9; sfx('oar'); }
    if (R.sailor.mode === 'follow') { const w = R.sailor.w, q = posOf(f?.seat2); w.pos.set(q ? q.x : p.x - 1.1 * Math.sin(W.yaw), q ? q.y : p.y, q ? q.z : p.z - 1.1 * Math.cos(W.yaw)); w.turn(f?.yaw ?? W.yaw, true); w.sync(); }
    for (const d of drops) if (d.on && d.sea && hyp(d.x - pos.x, d.z - pos.z) < 3) collect(d, 3, 0);
    if (real ? S.t > 1 && (f.sailing === false || f.at === S.to) || S.t > 30 : S.t >= S.dur) { S.phase = 'out'; if (!S.ride) return land(); lock(1); call(f, 'alight', P.princess, undefined, { x: S.b[0], y: 1.02, z: S.b[1] }); after(1.0, () => { if (s.sail === S) land(); }); }
  }
  function land() {
    const S = s.sail; s.sail = null; if (P.princess) P.princess.riding = false; if (!S.ride) call(P.boats?.ferry, 'leave', P.princess); if (P.residents?.sailor) P.residents.sailor.riding = false; const d = DOCKS[S.to]; W.place(d[0], d[1], S.to === 'island' ? Math.PI / 2 : Math.PI); pos.copy(W.pos); W.play('idle'); sfx('land'); if (!P.boats) bus.emit('ferry', { at: S.to });
    if (R.sailor.mode === 'follow') { const q = near(d[0] - (S.to === 'island' ? .9 : 0), d[1] + (S.to === 'island' ? 0 : .6)); R.sailor.w.place(q[0], q[1], W.yaw); R.sailor.w.play('idle'); }
    const g = step(); if (g.kind === 'sail' && g.to === S.to) advance(); s.autoCd = .8; if (S.then) after(.3, S.then);
  }

  // ------------------------------------------------------------ タップ
  const cats = () => (P.animals?.cats || []).filter(c => c.mesh?.visible !== false && c.state !== 'hide').map(c => ({ kind: 'cat', o: c, p: posOf(c), r: .45, up: .2 })), gulls = () => (P.animals?.gulls || []).map(c => ({ kind: 'gull', o: c, p: posOf(c), r: .5, up: .1 }));
  function targets() {
    const l = taps.map(t => ({ kind: 'thing', t, p: at3(t.p), r: t.r })); for (const id in R) if (R[id].mode !== 'in') l.push({ kind: 'resident', id, p: R[id].w.pos, r: .8, up: .9 });
    l.push({ kind: 'princess', p: pos, r: .5, up: .85 }, ...cats(), ...gulls()); [...(P.boats?.boats || []), ...(P.boats?.moored || [])].forEach((b, i) => { const p = b.mesh?.visible === false ? null : posOf(b); if (p) l.push({ kind: 'boat', i, o: b, p, r: 1.7, up: 1.2 }); });
    const f = posOf(P.boats?.ferry); if (f) l.push({ kind: 'ferry', p: f, r: 1.7, up: .4 }); return l.filter(t => t.p && Number.isFinite(t.p.x));
  }
  /** 光線が最初に触れる床か水面 */
  function ground(o, d) {
    if (typeof nav?.raycastGround === 'function') { const r = call(nav, 'raycastGround', { origin: o, direction: d }); return r ? { x: r.x, y: r.y, z: r.z, water: r.kind === 'water', wall: r.kind === 'wall', walk: !!r.walkable, t: r.t } : null; }
    if (d.y > -.002) return null; let t = .3; const far = 170;
    while (t < far) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, h = landHeight(x, z, s.bridge); if (y <= (h ?? 0)) return { x, y: h ?? 0, z, t, water: h === null, wall: false }; t += clamp((y - (h ?? 0)) * .5, .08, 2.5); } return null;
  }
  function pick(cx, cy) {
    const cam = ctx.camera; if (!cam) return null; const w = ctx.dom?.clientWidth || globalThis.innerWidth || 1194, h = ctx.dom?.clientHeight || globalThis.innerHeight || 834; cam.updateMatrixWorld?.();
    const o = V().setFromMatrixPosition(cam.matrixWorld), d = V(cx / w * 2 - 1, 1 - cy / h * 2, .5).unproject(cam).sub(o).normalize(), g = ground(o, d), px = h / (2 * Math.tan(cam.fov * Math.PI / 360)); const goalId = step().from || step().to; let best = null, bs = 1e9;
    for (const t of targets()) {
      const c = tmp.set(t.p.x, t.p.y + (t.up || 0), t.p.z), D = c.distanceTo(o); if (g && D > g.t + t.r + (g.wall ? .6 : 2.6)) continue; const rad = clamp(t.r * px / D, FINGER, 260); c.project(cam); if (c.z > 1) continue;
      const miss = hyp((c.x * .5 + .5) * w - cx, (-c.y * .5 + .5) * h - cy) / rad; if (miss > 1 || t.kind === 'princess' && miss * rad > t.r * px / D) continue;
      if (g?.walk && miss * rad > t.r * px / D * (t.kind === 'boat' || t.kind === 'ferry' ? .8 : 1) && hyp(g.x - t.p.x, g.z - t.p.z) > (t.kind === 'boat' ? 0 : 1.7)) continue;      // 指の余裕だけで当たった物より、さわった床を優先する
      let sc = D * .5 + 9 * miss; if (t.kind === 'resident' && t.id === goalId || t.t?.house && t.t.house === goalId) sc -= 7; if (t.kind === 'cat' || t.kind === 'gull') sc -= 2; if (t.kind === 'princess') sc += 1; if (t.t?.act === 'post') sc += 2;
      if (sc < bs) { bs = sc; best = t; }
    }
    if (best) return best; if (!g) return { kind: 'sky', d }; return g.water ? { kind: 'water', x: g.x, z: g.z } : { kind: 'ground', x: g.x, y: g.y, z: g.z, wall: g.wall };
  }
  let queued = null;
  /** 画面のタップ（CSS px）。試験では当たった物を直接渡せる：tap({kind,…}) */
  function tap(a, b) {
    const hit = a && typeof a === 'object' ? a : Number.isFinite(a) && Number.isFinite(b) ? pick(a, b) : null; if (!hit) return null; s.idle = 0; s.nudge = 0; const p = hit.t ? at3(hit.t.p) : hit.p || (hit.x !== undefined ? { x: hit.x, y: hit.y ?? 0, z: hit.z } : null);
    if (s.hint === 1) { s.hint = 2; call(P.hud, 'hand', null); after(5, () => { if (s.hint === 2) { s.hint = 3; s.hintYaw = P.rig?.yaw ?? 0; call(P.hud, 'hand', V(), 'drag'); after(3.4, () => call(P.hud, 'hand', null)); } }); }
    bus.emit('tap', { kind: hit.kind, id: hit.id || hit.t?.id, x: p?.x, y: p?.y, z: p?.z }); if (hit.kind === 'ground') { call(P.items, 'tapRing', p.x, p.y, p.z); sfx('tap'); }
    if (s.busy > 0) { queued = hit; if (hit.kind === 'water') splash(hit); return hit; }        // 演出の間のタップは、すぐ波や音で応え、終わりしだい実行する
    act(hit); return hit;
  }
  function splash(h) { call(P.water, 'ripple', h.x, h.z, 1); call(P.items, 'tapRing', h.x, 0, h.z); sfx('water'); }
  function act(h) {
    endShow(); s.wait = null; const t = h.t; if (s.sail) return seaTap(h); s.autoCd = isGoal(h) ? 0 : 1.6; const same = p => region(p) === region(pos);
    switch (h.kind) {
      case 'ground': { if (h.wall) { let id = null, bd = 6; for (const k in A.houses) { const a = H(k), D = hyp(a.door[0] - h.x, a.door[2] - h.z); if (D < bd && Math.abs(a.door[1] - pos.y) < 9) { bd = D; id = k; } } if (id) return visit(id, id === goalHouse() ? 'goal' : null); }
        if (!same(h)) { W.faceTo(h); return canSail() ? cross(() => walk(h.x, h.z)) : shrug(h); } const q = near(h.x, h.z); return walk(q[0], q[1], null); }
      case 'water': return waterTap(h);
      case 'sky': W.play('wonder'); W.lookAt({ x: pos.x + h.d.x * 40, y: 1 + h.d.y * 40, z: pos.z + h.d.z * 40 }, 3); return sfx('wonder');
      // 姫をさわると行き先のほうを見て案内が濃くなる。続けてさわると、案内の光に沿って少し歩く
      case 'princess': { const q = goalPos(tmp2), again = s.time - s.meT < 6; s.meT = s.time; if (again && q) { sfx('tap'); s.autoCd = 0; return stroll(8); }
        W.play(s.gifts.size > 2 ? 'joy' : 'wave'); s.idle = 6.5; if (q) { W.lookAt({ x: q.x, y: q.y + 1.2, z: q.z }, 3); if (s.carrying) bubble(); } return sfx('drop', { combo: s.gifts.size }); }
      case 'cat': call(P.animals, 'poke', h.o); sfx('cat'); return comeNear(h.p, 1.3, () => W.play('joy'));
      case 'gull': call(P.animals, 'poke', h.o); sfx('gull'); W.faceTo(h.p); return W.lookAt(h.p, 3);
      case 'boat': splash(h.p); sfx('wood'); call(P.boats, 'poke', h.o?.id ?? h.i); W.faceTo(h.p); W.lookAt(h.p); return W.play('wave');
      case 'ferry': if (canSail()) return cross(null); sfx('wood'); splash(h.p); call(P.boats?.ferry, 'poke'); return comeNear(h.p, 2, () => W.lookAt(H('ferry') && at3(H('ferry').sign)));
      case 'resident': { const g = step(), r = R[h.id]; if (r.mode === 'row' && canSail()) return cross(null); if (r.mode === 'follow') { r.w.play('wave'); sfx('hello', { id: h.id }); return stroll(8); } if (g.kind === 'receive' && g.from === h.id || g.kind === 'deliver' && g.to === h.id) return toGoal(); r.w.lookAt(headOf(W)); if (h.id !== 'sailor' && r.mode === 'out' && hyp(r.w.pos.x - H(h.id).out[0], r.w.pos.z - H(h.id).out[2]) < .8) return visit(h.id); return comeNear(r.w.pos, 1.2, () => greet(h.id)); }
      case 'thing': return thing(t);
    }
  }
  const isGoal = h => { const g = step(), id = g.from || g.to; return h.id === id || h.t?.house === id || h.kind === 'ferry' && g.kind === 'sail'; };
  function comeNear(p, d, cb) { if (region(p) !== region(pos)) { W.faceTo(p); W.lookAt(p); return W.play('wave'); } const D = hyp(p.x - pos.x, p.z - pos.z), q = Math.min(1, d / Math.max(D, 1e-3)), n = near(p.x + (pos.x - p.x) * q, p.z + (pos.z - p.z) * q); return walk(n[0], n[1], () => { W.faceTo(p); W.lookAt(p); cb?.(); }) || shrug(p); }
  const SOUND = { splash: 'water', bell: 'bell', beam: 'hum', wood: 'wood', barrel: 'barrel', rustle: 'rustle', iron: 'iron', leaves: 'leaves', sit: 'wood', smell: 'rustle', flowers: 'leaves', post: 'iron' };
  const things = {};
  function thing(t) {
    if (t.act === 'house') return visit(t.house, t.house === goalHouse() ? 'goal' : null); const p = at3(t.p);
    if (t.act === 'bell' && s.clock) ring(); else sfx(t.act === 'post' && s.lit.has(t.g) ? 'flame' : t.act === 'bell' ? 'iron' : SOUND[t.act], { id: t.id }); W.lookAt(p);
    if (region(p) !== region(pos)) { W.faceTo(p); return W.play('wonder'); } things[t.id] = (things[t.id] || 0) + 1;
    const q = t.at || near(p.x, p.z); return walk(q[0], q[1], () => {
      W.faceTo(p); W.lookAt(p); if (hyp(q[0] - pos.x, q[1] - pos.z) > 2.5) return W.play('wonder');
      if (t.act === 'sit') return W.play('sit'); if (t.act === 'splash') call(P.water, 'ripple', p.x, p.z, .6); W.play(t.act === 'smell' || t.act === 'flowers' ? 'joy' : t.act === 'bell' || t.act === 'beam' || t.act === 'post' ? 'wonder' : 'receive');
      if (t.dew && (tapCd[t.id] || 0) <= s.time) { tapCd[t.id] = s.time + 45; dew(p, t.dew); }
    });
  }
  function waterTap(h) {
    splash(h); W.faceTo({ x: h.x, z: h.z }); if (s.i === FREE && hyp(h.x - pos.x, h.z - pos.z) < 45) return toro(h.x, h.z);
    if ((tapCd.water || 0) <= s.time) { tapCd.water = s.time + 5; dew({ x: h.x, y: .1, z: h.z }, 1); }                                  // 月の光は水にふれるとしずくになる
    if (region(h) === region(pos) && hyp(h.x - pos.x, h.z - pos.z) > 9) { const q = near(h.x, h.z); walk(q[0], q[1], () => W.faceTo({ x: h.x, z: h.z })); } else if (!W.path) W.lookAt({ x: h.x, y: 0, z: h.z });
  }
  function seaTap(h) { if (h.p || h.x !== undefined) { const p = h.t ? at3(h.t.p) : h.p || h; W.lookAt({ x: p.x, y: p.y ?? 0, z: p.z }); } if (h.kind === 'water') { splash(h); if (s.i === FREE) return toro(h.x, h.z); if ((tapCd.water || 0) <= s.time) { tapCd.water = s.time + 1.2; dew({ x: h.x, y: .1, z: h.z }, 1); } } else if (h.kind === 'gull') { call(P.animals, 'poke', h.o); sfx('gull'); } else sfx('wood'); }
  let toros = [];
  function toro(x, z) {
    if (!W.path && !s.sail) W.play('give', { rate: 1.3 }); call(P.items, 'toro', x, z); sfx('toro', { x, z }); s.lightT = 0; if (toros.length >= TORO.max) return;   // 満ちたあとは、水面に光の波が走る（items 側）
    const n = { x, z, lit: false }, from = toros.find(o => o.lit && hyp(o.x - x, o.z - z) < TORO.link); toros.push(n); s.toro = toros.length; if (!P.items) bus.emit('toro', { n: s.toro, x, z });
    after(from ? .9 : 1.3, () => { n.lit = true; if (from) chains.toro++; });
  }

  // ------------------------------------------------------------ 毎フレーム
  function guide() {
    const p = goalPos(tmp2), k = s.idle > 6 ? 1 : .35; if (!p || s.sail) { api.guide = null; return call(P.items, 'trail', null, 0); }
    const across = region(p) !== region(pos), to = across ? { x: DOCKS[region(pos)][0], z: DOCKS[region(pos)][1] } : p, r = route(pos, to.x, to.z) || [{ x: to.x, z: to.z }];
    const pts = [V(pos.x, pos.y, pos.z), ...r.map(q => V(q.x, floorY(q.x, q.z, pos.y), q.z))]; const h = goalHouse(); if (h && !across && !s.lit.has(h)) pts.push(V(...H(h).lamp)); api.guide = { points: pts, strength: k }; call(P.items, 'trail', pts, k);
  }
  function update(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, .25); if (!began) begin(s.stage); s.time += dt;
    if (s.busy > 0) { s.busy = Math.max(0, s.busy - dt); s.busyRun += dt; } else s.busyRun = 0;
    for (let guard = 0; guard < 200; guard++) { let k = -1; for (let i = 0; i < timers.length; i++) if (timers[i].t <= s.time && (k < 0 || timers[i].t < timers[k].t)) k = i; if (k < 0) break; const f = timers.splice(k, 1)[0]; f.fn(); }
    if (s.busy <= 0 && queued) { const h = queued; queued = null; s.busyRun = 0; act(h); }
    if (s.show > 0 && (s.show -= dt) <= 0) { s.show = 0; call(P.rig, 'release'); }
    if (s.sail) sailTick(dt); else { W.update(dt); pos.copy(W.pos); for (const d of drops) { if (d.on) { if (hyp(d.x - pos.x, d.z - pos.z) < 1.25 && Math.abs(d.y - .35 - pos.y) < 1.4) collect(d, 3, 0); } else if (d.line !== 'help' && s.time > d.back && hyp(d.x - pos.x, d.z - pos.z) > 9) { d.on = true; const r = call(P.items, 'addDrops', [{ x: d.x, y: d.y, z: d.z, tag: d.line }]); if (Array.isArray(r)) d.idx = r[0]; } } }
    residents(dt); countLights();
    const g = step(), p = goalPos(); s.autoCd -= dt;
    if (!s.sail && s.busy <= 0 && p) {
      if (g.kind === 'gather') { if (hyp(p.x - pos.x, p.z - pos.z) < 3 || pos.z < 5.4 || s.lit.size > 1) advance(); }
      else if (s.show <= 0 && s.autoCd <= 0 && W.tag !== 'goal' && region(p) === region(pos) && hyp(p.x - pos.x, p.z - pos.z) < REACH && Math.abs(p.y - pos.y) < 1.2) { toGoal(); s.autoCd = Math.max(s.autoCd, .4); }
    }
    if (s.busy <= 0 && !W.path && !s.sail && s.show <= 0) s.idle += dt; else if (W.path) s.idle = 0;
    if (s.idle > 20 && (s.nudge -= dt) <= 0) { s.nudge = 12; const q = goalPos(tmp2) || V(pos.x, 0, 30); W.faceTo(q); W.lookAt({ x: q.x, y: q.y + 1.2, z: q.z }, 4); W.play('wonder'); if (s.carrying) bubble(); }
    if (bubT > 0 && (bubT -= dt) <= 0) call(P.items, 'bubble', headFn, null, false);
    if ((s.guideT -= dt) <= 0) { s.guideT = .5; guide(); }
  }

  // ------------------------------------------------------------ 始まり・段階・保存
  const save = () => store.set({ v: 1, stage: s.stage });
  /** 段階 n の始まりを、台本の fx をそのまま即時に適用して作る（灯り・橋・船・飾りの二重管理をしない） */
  function goStage(n, soft) {
    n = clamp(Math.round(n) || 1, 1, STAGES.length); const S = STAGES[n - 1]; timers = []; queued = null; began = true; endShow(); call(P.rig, 'release'); if (s.sail) { call(P.boats?.ferry, 'leave', P.princess); if (P.princess) P.princess.riding = false; if (P.residents?.sailor) P.residents.sailor.riding = false; }
    Object.assign(s, { i: 0, stage: n, drops: n > 1 ? 6 : 0, epoch: s.epoch + 1, carrying: null, toro: 0, busy: 0, busyRun: 0, show: 0, idle: 0, nudge: 0, sail: null, bridge: false, clock: false, lens: false, cats: false, autoCd: .6, after: null, wait: null, lightT: 0, guideT: 0 });
    s.lit.clear(); for (const c of CHAINS) chains[c] = 0; s.boats.clear(); s.gifts.clear(); toros = []; for (const k in tapCd) delete tapCd[k];
    call(P.boats, 'reset'); if (P.items?.toros) P.items.toros.length = 0; call(P.animals, 'reset'); call(nav, 'setBridge', false); for (const g in GROUPS) call(P.world, 'setLevel', g, g === 'bg' ? 1 : 0); s.lit.add('bg'); dropClear(); dropAdd(expandDrops());
    for (const id in R) { const r = R[id]; r.mode = 'in'; r.cool = 3; r.re = 0; r.w.stop(); r.w.play('idle'); rHold(id, null); show(id, false); if (H(id)) call(P.boats?.doors, 'close', id, { instant: true }); }
    const openHouse = id => { if (!s.lit.has(id)) { light(id, true); HOUSES[id].ropes.forEach(g => light(g, true)); comeOut(id, true); } };
    while (STEPS[s.i].stage < n) { const g = STEPS[s.i]; if (HOUSES[g.to] && g.kind !== 'sail') openHouse(g.to); if (g.cue) cue(g.cue, true); if (g.kind === 'deliver') s.gifts.add(GIFTS[g.parcel].n); for (const [, t, a] of g.fx || []) fx(t, a, true); s.i++; }
    const last = STEPS.slice(0, s.i).filter(g => g.kind === 'receive').at(-1), done = last && STEPS.slice(0, s.i).some(g => g.kind === 'deliver' && g.parcel === last.parcel); if (R.clock.mode === 'wait' && s.i >= SAIL_ISLAND) { R.clock.mode = 'out'; rHold('clock', null); }
    W.place(S.start[0], S.start[1], soft ? W.yaw : S.yaw); if (soft) W.turn(S.yaw); pos.copy(W.pos); W.play('idle'); W.lookAt(null); call(P.boats?.ferry, 'place', 'town'); if (n > 2) cue('oarsman', true); if (n === 4) sailorHome(true); carry(last && !done ? last.parcel : null); ornaments(0); gain(0, true); call(P.hud, 'setBoats', s.boats.size); countLights(true); enter(true);
    if (!soft) call(P.rig, 'snap', pos, S.yaw + Math.PI); else if (P.rig) P.rig.yaw = S.yaw + Math.PI; call(P.audio, 'stage', n); save(); bus.emit('stage', { n, jump: true }); return api.state();
  }
  function begin(n) {
    n = n || 1; goStage(n, n === 1 && !began); if (n > 1) { call(P.hud, 'fade', 1, .01); after(.12, () => call(P.hud, 'fade', 0, 1.2)); } s.hint = 0; if (s.stage === 1) { s.hint = 1; after(1.6, () => { if (s.hint === 1) call(P.hud, 'hand', V(-20, 1.1, 22.6), 'tap'); }); } sfx('begin'); return api.state();
  }
  const savedStage = () => { const v = store.get(); return v && v.v === 1 && v.stage >= 1 && v.stage <= STAGES.length ? v.stage : 0; };
  /** 意味マップと突き合わせる件数。実装が実際に持っている物を数える（部品が無い試験中は台本の数） */
  function counts() {
    const w = P.world, n = (v, d) => Number.isFinite(v) ? v : d, len = v => Array.isArray(v) ? v.length : undefined, gsum = (k, not) => Object.entries(GROUPS).reduce((a, [id, g]) => a + (id === not ? 0 : g[k]), 0), D = expandDrops(), by = st => D.filter(d => d.stage === st).length;
    return {
      stages: STAGES.length, orders: new Set(STEPS.map(g => g.order)).size, steps: STEPS.length, places: PLACES.length, houses: Object.keys(A.houses).filter(k => HOUSES[k]).length, crests: new Set(Object.values(A.houses).map(h => h.crest)).size,
      residents: P.residents ? Object.keys(P.residents).length : Object.keys(RESIDENTS).length, parcels: P.items?.parcel ? Object.keys(PARCELS).filter(p => parcelObj(p)).length : Object.keys(PARCELS).length, gifts: Object.keys(GIFTS).length, stocks: Object.keys(STOCKS).length, chains: CHAINS.length,
      groups: Object.keys(GROUPS).filter(g => g in G).length, flames: n(w?.lampCount, gsum('flames')), windows: n(w?.windowCount, gsum('windows')), boats: n(len(P.boats?.boats), S0.BOATS), cats: n(len(P.animals?.cats), S0.CATS), gulls: n(len(P.animals?.gulls), S0.GULLS),
      ferry: n(P.boats?.counts?.ferry, 1), moored: n(P.boats?.counts?.moored, S0.MOORED), doors: n(P.boats?.counts?.doors, Object.keys(HOUSES).length), bridges: n(P.boats?.counts?.bridge, 1), clockFaces: n(P.boats?.counts?.clockFaces, A.clock?.length), bells: n(P.boats?.counts?.bell, 1), lenses: n(P.boats?.counts?.lens, 1), fountains: A.fountain ? 1 : 0, ferryDocks: Object.keys(DOCKS).length, things: TAPS.length, houseTargets: houseTargets(A).length, dropLines: DROP_LINES.length, drops1: by(1), drops2: by(2), drops3: by(3), drops4: by(4), wakeDrops: WAKE.at.length * WAKE.per, dropsMax: STOCKS.drops, toroMax: TORO.max,
    };
  }
  const api = {
    update, tap, begin, goStage, savedStage, counts, guide: null, bus,
    prepare() { goStage(savedStage() || 1); const a = STAGES[0].start; W.place(a[0], a[1], .3); pos.copy(W.pos); carry(null); call(P.items, 'trail', null, 0); call(P.items, 'target', null); began = false; }, titleUpdate(dt) { residents(dt); },
    resume() { return begin(savedStage() || 1); }, reset() { store.del(); goStage(1); store.del(); began = false; },
    state() { countLights(true); const g = step(), p = goalPos(tmp2); return { step: g.id, index: s.i, order: g.order, stage: s.stage, goal: p ? { kind: g.kind, id: g.to || g.from || null, crest: goalCrest(), at: [p.x, p.y, p.z] } : null, drops: s.drops, lights: s.lights, lightsMax: LIGHT_MAX, boats: s.boats.size, gifts: s.gifts.size, giftMask: mask(), carrying: s.carrying, toro: s.toro, chains: { ...chains }, pos: [pos.x, pos.y, pos.z], yaw: W.yaw, walking: !!W.path, busy: s.busy > 0, busyRun: s.busyRun, show: s.show > 0, sailing: !!s.sail, helped: s.dry, idle: s.idle, done: s.i === FREE, errors: errors.length }; },
    /** 開発用：いまの目標へ向かう（タップと同じ道筋） */
    toGoal: () => { if (s.busy > 0 || s.sail) return false; s.autoCd = 0; endShow(); return toGoal(); }, targets, pick, busyRun: () => s.busyRun, get drops() { return drops; }, residents: R, walker: W,
  };
  return api;
}
