// 通しプレイ試験の計器。ページの中で動く（page.evaluate に関数ごと渡す）。ゲームの部品を包んで「画面で何か起きたか」を数えるだけで、遊びには触らない。
export function installRecorder() {
  const P8 = window.__p08, { ctx, parts, camera } = P8, game = parts.game, nav = parts.nav, V3 = P8.THREE.Vector3;
  const R = window.__pt = { t: 0, steps: [], vis: 0, visT: 0, visUntil: 0, last: '', log: [], taps: [], events: [], wall: 0, wallAt: [], camWall: 0, first: {}, stillMax: 0, stillAt: null, stillTapMax: 0, stillTapAt: null, cueless: 0, cuelessMax: 0, cuelessAt: null, cuelessRun: 0, near: 0, frames: 0, maxBusy: 0, noise: {} };
  const see = (name, extra = 0) => { R.vis++; R.visT = R.t; R.last = name; if (extra) R.visUntil = Math.max(R.visUntil, R.t + extra); R.noise[name] = (R.noise[name] || 0) + 1; };
  const wrap = (o, n, f) => { if (!o || typeof o[n] !== 'function' || o[n].__pt) return; const g = o[n], w = function (...a) { const r = g.apply(this, a); f(a, r); return r; }; w.__pt = true; try { o[n] = w; } catch { /* 書き換えられない部品は数えない */ } };
  // 目に見える反応
  for (const n of ['tapRing', 'flyDrops', 'toro', 'gift', 'chainPull']) wrap(parts.items, n, () => see('items.' + n, n === 'tapRing' ? .4 : .7));
  wrap(parts.items, 'bubble', a => { if (a[1] || a[2]) see('items.bubble', .5); });
  wrap(parts.water, 'ripple', () => see('water.ripple', .8)); wrap(parts.animals, 'poke', () => see('animals.poke', 1));
  wrap(parts.princess, 'play', a => { if (a[0] !== 'idle' && a[0] !== 'walk') see('姫.' + a[0], a[0] === 'sit' ? .8 : 1); });
  wrap(parts.princess, 'lookAt', a => { if (a[0]) see('姫.lookAt', .4); });
  for (const k in parts.residents || {}) wrap(parts.residents[k], 'play', a => { if (a[0] !== 'idle') see(k + '.' + a[0], 1); });
  wrap(parts.rig, 'focus', a => see('rig.focus', a[0]?.time || 1)); wrap(parts.rig, 'talk', () => see('rig.talk', 1));
  wrap(parts.world, 'ignite', a => see('灯り ' + a[0], Math.min(9, parts.world.duration?.(a[0]) || 2.4)));
  for (const n of ['sendHome', 'poke']) wrap(parts.boats, n, () => see('boats.' + n, n === 'poke' ? 1 : 8)); wrap(parts.boats?.bell, 'ring', () => see('鐘', 2)); wrap(parts.boats?.bridge, 'lower', () => see('はね橋', 3));
  for (const n of ['setDrops', 'setGifts', 'setBoats']) { let old = ''; wrap(parts.hud, n, a => { const s = String(a[0]); if (s !== old) { old = s; see('hud.' + n, .3); } }); }
  let sounds = 0; wrap(parts.audio, 'sfx', a => { sounds++; });
  ctx.bus.on('*', (k, d) => { if (k === 'step' || k === 'tap') return; R.events.push([+R.t.toFixed(2), k, d?.g || d?.id || d?.to || d?.i || d?.n || '']); const key = k === 'light' ? 'light:' + d.g : k; R.first[key] ??= +R.t.toFixed(2); });
  // どのタップがゲームに届き、何に当たったか
  const tap0 = game.tap; game.tap = (x, y) => { const v0 = R.vis, s0 = sounds, st = game.state(), hit = tap0(x, y); R.hit = { x, y, kind: hit?.kind || null, id: hit?.id || hit?.t?.id || (hit?.kind === 'boat' ? hit.i : null), wall: !!hit?.wall, vis: R.vis - v0, snd: sounds - s0, busy: st.busy, sail: st.sailing, at: hit?.x !== undefined ? [hit.x, hit.z] : null }; return hit; };

  const eye = new V3(), q = new V3(), h2 = () => [innerWidth, innerHeight];
  /** 世界の点 → 画面。seen = 画面の内側にあり、建物に隠れていない */
  R.project = (x, y, z, slack = .8) => {
    camera.updateMatrixWorld(); eye.setFromMatrixPosition(camera.matrixWorld); const D = Math.hypot(x - eye.x, y - eye.y, z - eye.z); q.set(x, y, z).project(camera); const [w, h] = h2(), sx = (q.x * .5 + .5) * w, sy = (-q.y * .5 + .5) * h, front = q.z < 1;
    const inn = front && sx > 0 && sy > 0 && sx < w && sy < h; let clear = false; if (inn) { clear = true; for (let l = .4; l < D - slack; l += .2) { const k = l / D; if (nav.insideAt(eye.x + (x - eye.x) * k, eye.y + (y - eye.y) * k, eye.z + (z - eye.z) * k)) { clear = false; break; } } }
    return { x: sx, y: sy, d: D, front, inn, clear, seen: inn && clear, px: h / (2 * Math.tan(camera.fov * Math.PI / 360)) / D };
  };
  /** 目標が画面のどこにどう見えるか、光の道のどこまでが見えるか */
  R.look = () => {
    const s = game.state(), g = s.goal, A = ctx.anchors.houses, p = s.pos, o = { step: s.step, stage: s.stage, kind: g?.kind || null, id: g?.id || null, pos: p, dist: g ? Math.hypot(g.at[0] - p[0], g.at[2] - p[2]) : 0, state: s };
    if (g) {
      let pts = [[g.at[0], g.at[1] + .3, g.at[2]]], r = .9; const f = parts.boats?.ferry?.pos;
      if (g.kind === 'light' || g.kind === 'deliver' || (g.kind === 'receive' && A[g.id] && game.residents[g.id]?.mode !== 'wait')) { const a = A[g.id], c = game.residents[g.id]; pts = [[a.door[0], a.door[1] + 1.25, a.door[2]], a.sign, a.lamp]; r = 1.25; if (c && c.mode === 'out') pts.unshift([c.w.pos.x, c.w.pos.y + .9, c.w.pos.z]); }
      else if (g.kind === 'receive') { const w = game.residents[g.id].w.pos; pts = [[w.x, w.y + .9, w.z]]; r = .8; } else if (g.kind === 'sail' && f) { pts = [[f.x, f.y + .4, f.z], [g.at[0], g.at[1] + .1, g.at[2]]]; r = 1.7; }
      const v = pts.map(a => R.project(a[0], a[1], a[2], 1.3)); o.goal = v.find(a => a.seen) || v[0]; o.goalSeen = v.some(a => a.seen); o.goalPx = o.goal.px * r * 2;      // 見かけの直径（CSS px）
      eye.setFromMatrixPosition(camera.matrixWorld); const fx = Math.atan2(-camera.matrixWorld.elements[8], -camera.matrixWorld.elements[10]); let a = Math.atan2(pts[0][0] - eye.x, pts[0][2] - eye.z) - fx; a = Math.atan2(Math.sin(a), Math.cos(a)); o.turn = -a;             // + = 右を向けば見える
    }
    const T = game.guide?.points || [], tr = []; let L = 0; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i]; L += Math.hypot(b.x - a.x, b.z - a.z); if (L < 1.4) continue; const v = R.project(b.x, b.y + .12, b.z); if (v.seen && v.y < innerHeight - 20) tr.push({ x: v.x, y: v.y, L, px: v.px }); }
    o.trail = tr; o.trailLen = L; o.trailK = game.guide?.strength || 0; o.trailTurn = null; if (T.length > 2) { const n = T.findIndex((b, i) => i && Math.hypot(b.x - T[0].x, b.z - T[0].z) > 4), b = T[n > 0 ? n : T.length - 1], fx = Math.atan2(-camera.matrixWorld.elements[8], -camera.matrixWorld.elements[10]); eye.setFromMatrixPosition(camera.matrixWorld); let a = Math.atan2(b.x - eye.x, b.z - eye.z) - fx; o.trailTurn = -Math.atan2(Math.sin(a), Math.cos(a)); }
    const me = R.project(p[0], p[1] + .7, p[2]); o.me = { x: me.x, y: me.y, seen: me.seen }; return o;
  };
  /** 名前か種類で物を探し、画面の座標を返す（見えている物だけ） */
  R.things = f => game.targets().filter(t => !f || t.kind === f || t.t?.act === f || t.id === f || t.t?.id === f || (f === 'house' && t.t?.house)).map(t => ({ kind: t.kind, id: t.id || t.t?.id || t.i, act: t.t?.act, house: t.t?.house, r: t.r, ...R.project(t.p.x, t.p.y + (t.up || 0), t.p.z, t.r + .5) })).filter(t => t.seen && t.d < 60);

  let cur = null, lastStep = '', prevVis = 0, prevPos = [0, 0], still = 0, tapIn = false, inWall = false;
  const open = s => { cur = { id: s.step, stage: s.stage, t0: +R.t.toFixed(2), walk: 0, wait: 0, play: 0, sail: 0, len: 0, taps: 0, drags: 0, noResp: 0, maxResp: 0, cueless: 0, hidden: 0, drops0: s.drops, helped0: s.helped }; R.steps.push(cur); };
  R.noteTap = () => { if (cur) cur.taps++; R.tapPend = { t: R.t, v: R.vis }; tapIn = true; }; R.noteDrag = () => { if (cur) cur.drags++; see('drag', .3); };
  R.sample = dt => {
    const s = game.state(); R.s = s; if (s.step !== lastStep) { if (cur) { cur.t1 = +R.t.toFixed(2); cur.len = +(cur.t1 - cur.t0).toFixed(2); cur.helped = s.helped - cur.helped0; } lastStep = s.step; open(s); }
    if (s.index < (R.idx ?? 0)) (R.regress ||= []).push([+R.t.toFixed(1), R.idx, s.index, s.step]); R.idx = s.index;
    const mv = Math.hypot(s.pos[0] - prevPos[0], s.pos[2] - prevPos[1]); prevPos = [s.pos[0], s.pos[2]]; R.maxBusy = Math.max(R.maxBusy, s.busyRun || 0);
    if (s.sailing) cur.sail += dt; else if (s.busy || s.show) cur.play += dt; else if (s.walking) cur.walk += dt; else cur.wait += dt;
    if (mv > .01) { R.visT = R.t; R.vis++; }
    // 何も起きない時間：姫が動かず、目に見える反応も続いていない
    const live = mv > .01 || R.t < R.visUntil || R.vis !== prevVis || s.sailing || s.show; prevVis = R.vis; if (live) { still = 0; tapIn = false; } else { still += dt; if (still > R.stillMax) { R.stillMax = still; R.stillAt = [s.step, +R.t.toFixed(1)]; } if (tapIn && still > R.stillTapMax) { R.stillTapMax = still; R.stillTapAt = [s.step, +R.t.toFixed(1)]; } }
    if (R.tapPend && (R.vis > R.tapPend.v || live)) { const d = R.t - R.tapPend.t; cur.maxResp = Math.max(cur.maxResp, d); R.tapPend = null; }
    // 姫が歩けない場所に居ないか。カメラが壁の中に居ないか
    if (!s.sailing) { const ok = nav.walkable(s.pos[0], s.pos[2]), y = nav.height(s.pos[0], s.pos[2]), off = !ok || Math.abs(y - s.pos[1]) > .5; if (off && !inWall) { R.wall++; if (R.wallAt.length < 20) R.wallAt.push([s.step, ok ? '高さ' : '面', ...s.pos.map(v => +v.toFixed(2)), +y.toFixed(2)]); } inWall = off; }
    eye.copy(camera.position); if (nav.insideAt(eye.x, eye.y, eye.z)) { R.camWall++; if (R.camWall < 6) (R.camAt ||= []).push([s.step, ...eye.toArray().map(v => +v.toFixed(2))]); }
    // つぎの手がかり（目標そのもの・光の道）が画面にひとつも見えない時間
    if (!s.busy && !s.show && !s.sailing && !s.done && s.goal && !parts.rig.busy) { const l = R.look(), c = l.goalSeen || l.trail.length > 0; if (!l.goalSeen) cur.hidden += dt; if (!c) { cur.cueless += dt; R.cueless += dt; R.cuelessRun += dt; if (R.cuelessRun > R.cuelessMax) { R.cuelessMax = R.cuelessRun; R.cuelessAt = [s.step, +R.t.toFixed(1), s.pos.map(v => +v.toFixed(1)), +(parts.rig.yaw).toFixed(2)]; } } else R.cuelessRun = 0; }
    R.frames++;
  };
  /** 時間を sec 秒すすめる。until の文字が真になったら止まる。姫の状態を返す */
  R.run = (sec, until, dt = 1 / 30) => {
    const n = Math.max(1, Math.round(sec / dt)), f = typeof until === 'string' ? new Function('s', 'R', 'return ' + until) : null; let acc = 0;
    for (let i = 0; i < n; i++) { P8.step(1, dt); R.t += dt; acc += dt; if (acc >= .0999 || i === n - 1) { R.sample(acc); acc = 0; if (f && f(R.s, R)) break; } } return R.s;
  };
  R.report = () => { const s = game.state(); if (cur) { cur.t1 = +R.t.toFixed(2); cur.len = +(cur.t1 - cur.t0).toFixed(2); cur.helped = s.helped - cur.helped0; } for (const c of R.steps) for (const k in c) if (typeof c[k] === 'number') c[k] = +c[k].toFixed(2); return { regress: R.regress || [], t: R.t, steps: R.steps, first: R.first, events: R.events, wall: R.wall, wallAt: R.wallAt, camWall: R.camWall, camAt: R.camAt || [], frames: R.frames, stillMax: R.stillMax, stillAt: R.stillAt, stillTapMax: R.stillTapMax, stillTapAt: R.stillTapAt, cueless: R.cueless, cuelessMax: R.cuelessMax, cuelessAt: R.cuelessAt, maxBusy: R.maxBusy, noise: R.noise, state: s }; };
  R.sample(0); return true;
}
