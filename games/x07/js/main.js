/* 押し合い磁石カー — 進行・入力・描画
 * ・はじめは床に2台。30秒ほどで、おもちゃ箱がたおれて車がどっと出てくる（大きな変化は1回だけ）
 * ・そのあとは箱から1台ずつ、ちがう種類の車がころがり出てくる
 * ・押し合いが連鎖して「一周して戻る」か「長くつながる」と、まれに全部の車が大きな輪になってまわる
 */
(function () {
  'use strict';
  const PH = window.X07Physics, SP = window.X07Sprites, SC = window.X07Scene;
  const KX = SC.KX, KY = SC.KY;
  const clamp = PH.clamp, wrap = PH.wrap;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (u) => u * u * (3 - 2 * u);
  const ease5 = (u) => u * u * u * (u * (u * 6 - 15) + 10);
  const rand = (a, b) => a + Math.random() * (b - a);

  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const audio = new window.X07Audio();

  // ---------------- 車の顔ぶれ ----------------
  const INITIAL = [
    { type: 'mini', opt: { color: '#d63a31' } },
    { type: 'mini', opt: { color: '#2f6fd6' } },
  ];
  const SPILL = [
    { type: 'mini', opt: { color: '#f08db6' } },
    { type: 'taxi', opt: { color: '#f4c21b' } },
    { type: 'police', opt: { color: '#f4f4f1', hood: '#1c1d22', lightbar: 1 } },
    { type: 'mini', opt: { color: '#3aa86a' } },
    { type: 'ambulance', opt: { color: '#f6f7f8', stripe: '#e0584c', lightbar: 1 } },
  ];
  const ARRIVALS = [
    { type: 'windup', opt: { color: '#f0e2c4', accent: '#e66a5c' } },
    { type: 'bus', opt: { color: '#48a2d8', roof: '#f3efe4' } },
    { type: 'bubble', opt: { color: '#8ad6c6' } },
    { type: 'fire', opt: { color: '#d8322b', lightbar: 1 } },
    { type: 'mixer', opt: { color: '#f5f5f2' } },
    { type: 'dump', opt: { color: '#f2b705' } },
    { type: 'mini', opt: { color: '#8f6ad0' } },
    { type: 'mini', opt: { color: '#f08a2c' } },
  ];
  const HUES = [330, 22, 48, 130, 195, 265, 305];

  // ---------------- 状態 ----------------
  let W = 0, H = 0, dpr = 1, lay = null, bg = null, hand = null;
  // 描画の細かさ：重い端末で描画が追いつかないときだけ、自動で段階的に下げる
  const Q = { cap: 2, ts: [], skip: 60, prevCap: 0, prevMed: 0, locked: false, frameMs: 16.7 };
  const world = new PH.World(800, 600, 80);
  const light = new SC.Light();
  const sprites = new Map();     // car.id → 絵
  const G = {
    t: 0, lastInput: 0, timeScale: 1,
    spill: { state: 'idle', t: 0, ag: 0, wig: 0, theta: 0, jx: 0, jy: 0, rot: 0, doneAt: 0, bounce: 0 },
    spillCars: [], future: [], spawnQ: [],
    nextArrival: 1e9, maxN: 12,
    ring: null, lastRingEnd: -1e9,
    hint: { state: 'off', t: 0, lastEnd: -100 },
    fx: [], shake: 0,
    cat: { watch: 0, lookAng: 0, ear: 0, tail: 0, nextTwitch: 6 },
    pointers: new Map(),
    rollLevel: 0, introDone: false,
    melodyI: 0, melodyT: 0,
  };

  function S() { return lay.U / 90; }

  // ---------------- 配置 ----------------
  function computeLayout(w, h) {
    const U = clamp(Math.sqrt(w * h) / 10, 42, 125);
    const top = Math.max(U * 0.36, 16);
    const room = { x0: Math.round(U * 0.1), y0: Math.round(top), x1: Math.round(w - U * 0.11), y1: Math.round(h - U * 0.1) };
    const rw = room.x1 - room.x0, rh = room.y1 - room.y0;
    const bs = Math.min(1, (rw * 0.42) / (U * 2.3));
    const box = { w: U * 2.3 * bs, d: U * 1.45 * bs, h: U * 1.15 * bs };
    box.x0 = room.x1 - U * 0.1 - box.w; box.y0 = room.y0 + U * 0.2;
    const cr = U * 1.15 * Math.min(1, rw / (U * 6.5));
    const cushion = { x: room.x0 + cr + U * 0.1, y: room.y1 - cr - U * 0.1, r: cr };
    const rug = { x: room.x0 + rw * 0.46, y: room.y0 + rh * 0.56, rx: Math.min(rw * 0.36, U * 3.3), ry: Math.min(rh * 0.3, U * 2.6), mul: 1.9 };
    const wx0 = room.x0 + rw * 0.06;
    const win = { x0: wx0, x1: wx0 + Math.max(U * 3, rw * 0.34) };
    return { W: w, H: h, U, room, box, cushion, rug, win };
  }

  function boxRect(tipped) {
    const B = lay.box;
    return tipped ? { x0: B.x0, y0: B.y0 + B.d, x1: B.x0 + B.w, y1: B.y0 + B.d + B.h }
                  : { x0: B.x0, y0: B.y0, x1: B.x0 + B.w, y1: B.y0 + B.d };
  }
  function setObstacles() {
    const r = boxRect(G.spill.state === 'done' || G.spill.state === 'bounce');
    // 箱と壁のすきま（倒れたあとの奥の角も）には車が入れないようにする
    world.obstacles = [
      { kind: 'rect', name: 'box', x0: r.x0, y0: lay.room.y0 - lay.U, x1: lay.room.x1 + lay.U, y1: r.y1, e: 0.35 },
      { kind: 'circle', name: 'cushion', x: lay.cushion.x, y: lay.cushion.y, r: lay.cushion.r * 0.96, e: 0.12 },
    ];
    world.rug = lay.rug;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1, Q.cap);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    const first = !lay;
    W = w; H = h;
    lay = computeLayout(w, h);
    world.setSize(w, h, lay.U, lay.room);
    for (const c of G.future) c.resize(lay.U);
    for (const c of G.spillCars) c.resize(lay.U);
    setObstacles();
    light.resize(lay);
    setCanvasRes();
    const free = ((lay.room.x1 - lay.room.x0) * (lay.room.y1 - lay.room.y0) - lay.box.w * lay.box.h - Math.PI * lay.cushion.r * lay.cushion.r) / (lay.U * lay.U);
    G.maxN = clamp(Math.floor(free / 6.3), 7, 14);
    if (G.ring) endRing(true);
    if (first) init();
  }

  // キャンバスの画素数と、それに合わせた絵（床・手・車）を作り直す（配置は変えない）
  function setCanvasRes() {
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    bg = SC.buildBackground(lay, dpr);
    hand = SP.makeHand(lay.U, dpr);
    sprites.clear();
    Q.ts.length = 0; Q.skip = 45;
  }
  // 1コマの間隔を見て、遅ければ細かさを一段下げる。
  // 下げても速くならない（省電力モードで毎秒30コマに固定など）ときは元に戻し、以後は変えない。
  function watchQuality(ms) {
    Q.frameMs += (Math.min(ms, 120) - Q.frameMs) * 0.1;
    if (Q.locked || document.hidden) return;
    if (Q.skip > 0) { Q.skip--; return; }
    if (ms > 250) return;
    Q.ts.push(ms);
    if (Q.ts.length < 90) return;
    const a = Q.ts.slice().sort((x, y) => x - y), med = a[45];
    Q.ts.length = 0;
    if (Q.prevCap) {
      const was = Q.prevCap; Q.prevCap = 0;
      if (med > Q.prevMed * 0.85) { Q.cap = was; Q.locked = true; dpr = Math.min(2, window.devicePixelRatio || 1, Q.cap); setCanvasRes(); return; }
    }
    if (med > 26 && dpr > 1.01) {
      const next = [1.5, 1.25, 1].find(v => v < dpr - 0.01);
      Q.prevCap = dpr; Q.prevMed = med; Q.cap = next; dpr = next; setCanvasRes();
    }
  }

  function sprite(c) {
    let s = sprites.get(c.id);
    if (!s || s.U !== lay.U) { s = SP.makeCarSprites(c, lay.U, Math.min(2.5, dpr * 1.25)); s.U = lay.U; sprites.set(c.id, s); }
    return s;
  }

  function mkCar(spec) { return new PH.Car(world, spec.type, 0, 0, 0, spec.opt); }

  // ---------------- はじまり ----------------
  function init() {
    const R = lay.room, U = lay.U;
    const cx = (R.x0 + R.x1) / 2, cy = R.y0 + (R.y1 - R.y0) * 0.56;
    const span = Math.min(U * 1.7, (R.x1 - R.x0) * 0.24);
    const a = world.addCar(INITIAL[0].type, cx - span - U * 0.3, cy + U * 0.1, 0.05, INITIAL[0].opt);
    world.addCar(INITIAL[1].type, cx + span * 0.35, cy, -0.08, INITIAL[1].opt);
    G.introCar = a;
    G.spillCars = SPILL.map(mkCar);
    G.future = ARRIVALS.map(mkCar);
    world.on('push', onPush);
    world.on('hit', onHit);
    world.on('land', (c, v) => audio.land(Math.min(1, v / (900 * S()))));
    world.on('windup', () => audio.windup(0.75));
    world.on('drive', () => audio.whirr(2.8));
  }

  // ---------------- 物理のできごと ----------------
  const STATS = { depth: {}, loops: {}, pushes: 0 };
  function onPush(P, Q, info) {
    const s = S();
    const depth = info.depth;
    STATS.pushes++; STATS.depth[depth] = (STATS.depth[depth] || 0) + 1;
    if (info.loop) STATS.loops[info.loop.length] = (STATS.loops[info.loop.length] || 0) + 1;
    const str = clamp(info.strength / (700 * s), 0, 1);
    audio.magnet(depth - 1, str, Q.T.L > 1.3);
    Q.glow = 1; Q.glowHue = HUES[(depth - 1) % HUES.length];
    G.fx.push({ k: 'ripple', x: info.x, y: info.y, a: Math.atan2(Q.y - P.y, Q.x - P.x), t: 0, hue: Q.glowHue, s: 0.5 + str * 0.5, depth });
    if (Q.opt.lightbar) Q.flash = 2.5;
    tryRing(info, Q);
  }

  function onHit(kind, vn, x, y, c, other) {
    const s = S();
    const v = clamp(vn / (800 * s), 0, 1);
    if (kind === 'car') audio.click(v);
    else if (kind === 'wall') audio.knock(v * 0.8, false);
    else if (kind === 'box') {
      audio.knock(v, false);
      const sp = G.spill;
      if (sp.state === 'idle') {
        sp.wig = Math.min(1.2, sp.wig + v * 1.4);
        if (G.t > 10) sp.ag += Math.min(1, vn / (420 * s));
        audio.rattle(4, 0.05, 0.5 + v);
      } else if (sp.state === 'done') {
        sp.wig = Math.min(0.6, sp.wig + v);
      }
    } else if (kind === 'cushion') {
      audio.soft(v);
      G.cat.ear = 1; if (v > 0.3) G.cat.tail = 1;
    }
  }

  // ---------------- おもちゃ箱 ----------------
  function updateSpill(dt) {
    const sp = G.spill, U = lay.U, B = lay.box;
    sp.wig *= Math.exp(-5 * dt);
    sp.ag *= Math.exp(-0.03 * dt);
    if (sp.state === 'idle') {
      // 中の車がときどきカタッと動く（何か入っていると分かるように）
      if (G.t > 6 && Math.random() < dt * 0.12) { sp.wig = Math.max(sp.wig, 0.35); audio.rattle(3, 0.06, 0.35); }
      if ((G.t > 12 && sp.ag >= 2.4) || G.t >= 33) { sp.state = 'rattle'; sp.t = 0; sp.nextR = 0; }
    } else if (sp.state === 'rattle') {
      sp.t += dt;
      sp.wig = 0.5 + sp.t * 0.6;
      if (sp.t >= sp.nextR) { audio.rattle(6, 0.035, 0.6 + sp.t * 0.4); sp.nextR = sp.t + 0.22; }
      if (sp.t > 1.4) { sp.state = 'tip'; sp.t = 0; }
    } else if (sp.state === 'tip') {
      sp.t += dt;
      const u = Math.min(1, sp.t / 0.5);
      sp.theta = Math.PI / 2 * u * u;
      sp.wig *= 0.9;
      // 倒れてくる場所にいる車はよける
      const r = boxRect(true);
      for (const c of world.cars) {
        if (c.x > r.x0 - c.r && c.x < r.x1 + c.r && c.y < r.y1 + c.L * 0.5 && c.y > r.y0 - c.L) {
          c.vy += 900 * S() * dt * u; c.vx += (c.x < (r.x0 + r.x1) / 2 ? -1 : 1) * 300 * S() * dt;
        }
      }
      if (u >= 1) land();
    } else if (sp.state === 'bounce') {
      sp.t += dt;
      const u = Math.min(1, sp.t / 0.5);
      sp.theta = Math.PI / 2 - 0.09 * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u);
      if (u >= 1) { sp.state = 'done'; sp.theta = Math.PI / 2; }
    } else if (sp.state === 'done') {
      sp.theta = Math.PI / 2;
    }
    const k = sp.wig;
    sp.jx = Math.sin(G.t * 61) * k * U * 0.025;
    sp.jy = Math.sin(G.t * 47 + 1) * k * U * 0.012;
    sp.rot = Math.sin(G.t * 53 + 2) * k * 0.018;
  }

  function land() {
    const sp = G.spill, U = lay.U, B = lay.box, s = S();
    sp.state = 'bounce'; sp.t = 0; sp.theta = Math.PI / 2; sp.doneAt = G.t;
    audio.crash();
    G.shake = 1;
    const r = boxRect(true);
    setObstacles();
    for (const c of world.cars) {
      if (c.x > r.x0 - c.r && c.x < r.x1 + c.r && c.y > r.y0 - c.r && c.y < r.y1 + c.L * 0.5) {
        c.y = r.y1 + c.L * 0.6; c.vy = Math.abs(c.vy) + 250 * s;
      }
    }
    // ほこり
    for (let i = 0; i < 26; i++) {
      const x = rand(r.x0, r.x1), y = r.y1 + rand(-0.1, 0.3) * U;
      const a = rand(0, Math.PI * 2);
      G.fx.push({ k: 'dust', x, y, vx: Math.cos(a) * rand(20, 90) * s + rand(-30, 30) * s, vy: Math.abs(Math.sin(a)) * rand(30, 110) * s, t: 0, life: rand(0.9, 1.6), r: rand(0.12, 0.3) * U });
    }
    // 車がどっと出てくる
    const n = G.spillCars.length;
    const R = lay.room;
    const toC = Math.atan2((R.y0 + R.y1) / 2 - r.y1, (R.x0 + R.x1) / 2 - (r.x0 + r.x1) / 2);
    const base = clamp(toC, Math.PI * 0.5, Math.PI * 0.85);
    G.spillCars.forEach((c, i) => {
      const f = (i + 0.5) / n;
      G.spawnQ.push({
        at: G.t + 0.04 + i * 0.07, car: c,
        x: lerp(r.x0 + U * 0.35, r.x1 - U * 0.35, f) + rand(-0.1, 0.1) * U,
        y: r.y1 + c.L * 0.45,
        a: base + (0.5 - f) * 1.3 + rand(-0.15, 0.15),
        sp: rand(520, 860) * s, z: rand(0.3, 0.6) * U, vz: rand(80, 260) * s,
      });
    });
    G.spillCars = [];
    G.nextArrival = G.t + 30;
  }

  function spawnPending() {
    for (let i = G.spawnQ.length - 1; i >= 0; i--) {
      const q = G.spawnQ[i];
      if (G.t < q.at) continue;
      G.spawnQ.splice(i, 1);
      const c = q.car;
      c.x = q.x; c.y = q.y; c.a = q.a;
      c.vx = Math.cos(q.a) * q.sp; c.vy = Math.sin(q.a) * q.sp; c.w = rand(-1.5, 1.5);
      c.z = q.z; c.vz = q.vz;
      c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time };
      world.cars.push(c);
    }
  }

  function updateArrivals() {
    if (G.spill.state !== 'done' || G.ring || !G.future.length) return;
    if (world.cars.length + G.spawnQ.length >= G.maxN) return;
    if (G.t < G.nextArrival) return;
    const U = lay.U, s = S(), r = boxRect(true);
    const c = G.future[0];
    const x = rand(r.x0 + U * 0.45, r.x1 - U * 0.45), y = r.y1 + c.L * 0.5;
    // 出口がふさがっていたら少し待つ
    for (const o of world.cars) if (Math.hypot(o.x - x, o.y - y) < U * 1.2) { G.nextArrival = G.t + 1.5; return; }
    G.future.shift();
    G.spawnQ.push({ at: G.t, car: c, x, y, a: Math.PI / 2 + rand(-0.35, 0.35), sp: rand(260, 380) * s, z: 0.14 * U, vz: 40 * s });
    G.spill.wig = 0.6;
    audio.arrive();
    for (let i = 0; i < 6; i++) G.fx.push({ k: 'spark', x: x + rand(-0.4, 0.4) * U, y: y + rand(-0.3, 0.3) * U, t: -i * 0.05, life: 0.8, r: rand(0.12, 0.2) * U });
    G.nextArrival = G.t + rand(38, 50);
  }

  // ---------------- 大きな輪 ----------------
  function tryRing(info, Q) {
    if (G.ring || G.spill.state !== 'done' || G.t < 80) return;
    if (G.t - G.lastRingEnd < 100) return;
    const N = world.cars.length;
    const since = G.t - Math.max(G.lastRingEnd, G.spill.doneAt);
    const loop = info.loop ? info.loop.length : 0;
    // 押しが一周して戻ってくる／長くつながる — 偶然そろったときだけ
    const strong = loop >= 4 || info.depth >= 5 || (N >= 10 && info.depth >= 4);
    const weak = loop >= 3 || info.depth >= 4;
    const mild = info.depth >= 3;
    if ((N >= 8 && strong) || (since > 150 && weak) || (since > 240 && mild)) {
      const ids = info.loop || (Q.chain ? Q.chain.path : [Q.id]);
      startRing(ids);
    }
  }

  function startRing(ids) {
    const list = ids.map(id => world.cars.find(c => c.id === id)).filter(Boolean);
    G.ring = { phase: 'spark', t: 0, list };
    G.timeScale = 0.3;
    audio.sparkle(Math.max(5, list.length + 3));
    cancelHint();
  }

  function buildTrack() {
    const R = lay.room, U = lay.U;
    const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2 + U * 0.15;
    const rx0 = (R.x1 - R.x0) / 2 - U * 0.95, ry0 = (R.y1 - R.y0) / 2 - U * 1.0;
    const members = world.cars.filter(c => !c.hold && c.z < 0.2 * U);
    let need = 0;
    for (const c of members) need += c.L + U * 1.25;
    const perim = (rx, ry) => Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    let f = clamp(need / perim(rx0, ry0), 0.8, 1);
    const obs = world.obstacles;
    const clear = (rx, ry) => {
      for (let i = 0; i < 72; i++) {
        const a = i / 72 * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        for (const o of obs) {
          if (o.kind === 'circle') { if (Math.hypot(x - o.x, y - o.y) < o.r + U * 0.5) return false; }
          else {
            const qx = clamp(x, o.x0, o.x1), qy = clamp(y, o.y0, o.y1);
            if (Math.hypot(x - qx, y - qy) < U * 0.5) return false;
          }
        }
      }
      return true;
    };
    while (f > 0.5 && !clear(rx0 * f, ry0 * f)) f -= 0.03;
    const rx = rx0 * f, ry = ry0 * f;
    const K = 360, pts = [], cum = [0];
    for (let i = 0; i <= K; i++) { const a = i / K * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    for (let i = 1; i <= K; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const P = cum[K];
    const at = (s) => {
      s = ((s % P) + P) % P;
      let lo = 0, hi = K;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const u = (s - cum[lo]) / (cum[hi] - cum[lo] || 1);
      const x = lerp(pts[lo][0], pts[hi][0], u), y = lerp(pts[lo][1], pts[hi][1], u);
      return [x, y, Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0])];
    };
    const sOf = (x, y) => {
      let a = Math.atan2((y - cy) / ry, (x - cx) / rx); if (a < 0) a += Math.PI * 2;
      return cum[Math.min(K, Math.round(a / (Math.PI * 2) * K))];
    };
    return { cx, cy, rx, ry, P, at, sOf, members };
  }

  function beginGather() {
    const r = G.ring, U = lay.U;
    const tr = buildTrack();
    r.tr = tr;
    const m = tr.members;
    // まわる向き：いまの動きの合計で決める
    let Lm = 0;
    for (const c of m) Lm += (c.x - tr.cx) * c.vy - (c.y - tr.cy) * c.vx;
    r.dir = Math.abs(Lm) > 1 ? Math.sign(Lm) : (Math.random() < 0.5 ? 1 : -1);
    const arr = m.map(c => ({ c, s: tr.sOf(c.x, c.y) })).sort((a, b) => a.s - b.s);
    let tot = 0; for (const e of arr) tot += e.c.L;
    const gap = (tr.P - tot) / arr.length;
    let b = 0;
    arr.forEach((e, i) => { if (i > 0) b += (arr[i - 1].c.L + e.c.L) / 2 + gap; e.base = b; });
    let sx = 0, sy = 0;
    for (const e of arr) { const ang = (e.s - e.base) / tr.P * Math.PI * 2; sx += Math.cos(ang); sy += Math.sin(ang); }
    const off = Math.atan2(sy, sx) / (Math.PI * 2) * tr.P;
    for (const e of arr) {
      e.base += off; e.x0 = e.c.x; e.y0 = e.c.y; e.a0 = e.c.a;
      e.c.kin = true; e.c.ring = r; e.c.vz = e.c.vz || 0;
      e.c.chain = null;
    }
    r.arr = arr; r.travel = 0; r.v = 0;
    r.vmax = 5.4 * U;
  }

  function placeRing(dt, gatherU) {
    const r = G.ring, tr = r.tr;
    r.travel += r.v * dt * r.dir;
    for (const e of r.arr) {
      const c = e.c;
      if (!c.ring) continue;
      const p = tr.at(e.base + r.travel);
      const ta = p[2] + (r.dir < 0 ? Math.PI : 0);
      let nx, ny, na;
      if (gatherU < 1) {
        const u = ease5(gatherU);
        nx = lerp(e.x0, p[0], u); ny = lerp(e.y0, p[1], u);
        na = e.a0 + wrap(ta - e.a0) * u;
      } else {
        const bob = Math.sin(G.t * 3 + e.base * 0.02) * lay.U * 0.04;
        nx = p[0] + Math.cos(ta + Math.PI / 2) * bob; ny = p[1] + Math.sin(ta + Math.PI / 2) * bob; na = ta;
      }
      if (dt > 0) {
        c.vx = (nx - c.x) / dt; c.vy = (ny - c.y) / dt; c.w = wrap(na - c.a) / dt;
        c.odo += Math.hypot(nx - c.x, ny - c.y) * (Math.cos(c.a) * (nx - c.x) + Math.sin(c.a) * (ny - c.y) >= 0 ? 1 : -1);
      }
      c.x = nx; c.y = ny; c.a = na;
    }
  }

  function updateRing(dt) {
    const r = G.ring;
    if (!r) return;
    r.t += dt;
    const U = lay.U;
    if (r.phase === 'spark') {
      // 押し合いの道すじが順に光る
      r.list.forEach((c, i) => { if (r.t > i * 0.11 && r.t < i * 0.11 + dt * 1.5) { c.glow = 1.4; c.glowHue = HUES[i % HUES.length]; G.fx.push({ k: 'spark', x: c.x, y: c.y, t: 0, life: 0.9, r: 0.35 * U }); } });
      if (r.t > Math.max(0.9, r.list.length * 0.11 + 0.3)) {
        r.phase = 'gather'; r.t = 0; G.timeScale = 1;
        beginGather();
        audio.whoosh(true);
      }
    } else if (r.phase === 'gather') {
      const T = 2.4;
      r.v = r.vmax * 0.25 * ease(Math.min(1, r.t / T));
      placeRing(dt, Math.min(1, r.t / T));
      if (r.t >= T) { r.phase = 'spin'; r.t = 0; G.melodyT = 0; }
    } else if (r.phase === 'spin') {
      const T = 8.5;
      r.v = r.vmax * lerp(0.25, 1, ease(Math.min(1, r.t / 2.6)));
      placeRing(dt, 1);
      // オルゴール（速さに合わせて）
      G.melodyT -= dt;
      if (G.melodyT <= 0) { audio.melodyStep(G.melodyI++, 1); G.melodyT = lerp(0.42, 0.24, r.v / r.vmax); }
      // きらきら
      if (Math.random() < dt * 14) {
        const e = r.arr[Math.floor(Math.random() * r.arr.length)];
        if (e && e.c.ring) G.fx.push({ k: 'spark', x: e.c.x + rand(-0.3, 0.3) * U, y: e.c.y + rand(-0.3, 0.3) * U, t: 0, life: rand(0.5, 0.9), r: rand(0.1, 0.22) * U });
      }
      for (const e of r.arr) if (e.c.ring && e.c.opt.lightbar) e.c.flash = 1;
      if (r.t >= T) endRing(false);
    }
  }

  function endRing(quiet) {
    const r = G.ring;
    if (!r) return;
    const s = S();
    if (r.arr) {
      for (const e of r.arr) {
        const c = e.c;
        if (!c.ring) continue;
        c.kin = false; c.ring = null;
        if (!quiet && r.tr) {
          const ox = c.x - r.tr.cx, oy = c.y - r.tr.cy, d = Math.hypot(ox, oy) || 1;
          const v = r.v || r.vmax;
          const tx = Math.cos(c.a), ty = Math.sin(c.a);
          c.vx = tx * v * 0.8 + ox / d * v * 0.35;
          c.vy = ty * v * 0.8 + oy / d * v * 0.35;
          c.w = rand(-0.8, 0.8);
          c.vz = rand(60, 160) * s;
          c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time };
        } else { c.vx = 0; c.vy = 0; c.w = 0; }
      }
    }
    for (const c of world.cars) { if (c.ring) { c.ring = null; c.kin = false; } }
    if (!quiet) audio.burst();
    G.ring = null; G.timeScale = 1;
    G.lastRingEnd = G.t;
    if (G.nextArrival > G.t + 9) G.nextArrival = G.t + 9;
  }

  // ---------------- ヒント（手のお手本） ----------------
  function cancelHint() {
    const h = G.hint;
    if (h.state === 'on') {
      if (h.car && h.car.hold && h.car.hold.ghost) world.release(h.car);
      h.state = 'off'; h.lastEnd = G.t;
    }
  }
  function updateHint(dt) {
    const h = G.hint, U = lay.U, s = S();
    if (h.state === 'off') {
      if (G.ring || G.pointers.size || G.spill.state === 'rattle' || G.spill.state === 'tip') return;
      if (G.t - G.lastInput < 7 || G.t - h.lastEnd < 11 || G.t < 4) return;
      // 近くに相手がいる車を選ぶ
      let best = null, bd = 1e9;
      for (const a of world.cars) {
        if (a.hold || a.kin || a.speed() > 60 * s || a.z > 0) continue;
        for (const b of world.cars) {
          if (a === b) continue;
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d > U * 1.7 && d < bd) { bd = d; best = [a, b]; }
        }
      }
      if (!best) return;
      const [a, b] = best;
      const dx = (b.x - a.x) / bd, dy = (b.y - a.y) / bd;
      const go = Math.min(U * 1.8, Math.max(U * 0.8, bd - U * 1.2));
      h.state = 'on'; h.t = 0; h.car = a; h.x0 = a.x; h.y0 = a.y;
      h.x1 = clamp(a.x + dx * go, lay.room.x0 + U * 0.5, lay.room.x1 - U * 0.5);
      h.y1 = clamp(a.y + dy * go, lay.room.y0 + U * 0.5, lay.room.y1 - U * 0.5);
      h.grabbed = false; h.released = false;
      return;
    }
    h.t += dt;
    const c = h.car;
    if (!c || world.cars.indexOf(c) < 0) { h.state = 'off'; h.lastEnd = G.t; return; }
    if (h.t > 0.5 && !h.grabbed) {
      h.grabbed = true;
      world.grab(c, c.x, c.y); c.hold.ghost = true;
      c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time };
      h.gx = c.x; h.gy = c.y;
    }
    if (h.grabbed && !h.released) {
      const u = clamp((h.t - 0.5) / 1.0, 0, 1);
      const e = u < 1 ? (u * u * (3 - 2 * u)) * 0.85 + u * 0.15 : 1;
      c.hold.tx = lerp(h.gx, h.x1, e); c.hold.ty = lerp(h.gy, h.y1, e);
      if (c.chain) c.chain.t = world.time;
      if (u >= 1) { h.released = true; world.release(c); }
    }
    if (h.t > 2.2) { h.state = 'off'; h.lastEnd = G.t; }
  }

  // ---------------- 入力 ----------------
  function carAt(x, y) {
    const U = lay.U;
    let best = null, bd = Math.max(U * 0.3, 22);
    for (const c of world.cars) {
      const ca = Math.cos(c.a), sa = Math.sin(c.a);
      const lx = (x - c.x) * ca + (y - c.y) * sa, ly = -(x - c.x) * sa + (y - c.y) * ca;
      const qx = clamp(lx, -c.half, c.half);
      const d = Math.hypot(lx - qx, ly) - c.r;
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  function pos(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    cancelHint();
    G.lastInput = G.t;
    const [x, y] = pos(e);
    const U = lay.U, s = S();
    const c = carAt(x, y);
    const p = { id: e.pointerId, x0: x, y0: y, x, y, t0: performance.now(), car: null, samples: [[x, y, performance.now()]], moved: 0 };
    if (c && c.ring) {
      if (c.z < 0.05 * U) { c.vz = 380 * s; audio.hop(); }
      G.fx.push({ k: 'spark', x: c.x, y: c.y, t: 0, life: 0.7, r: 0.3 * U });
    } else if (c && !c.hold) {
      p.car = c; p.ox = c.x - x; p.oy = c.y - y;
      world.grab(c, c.x, c.y);
      c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time };
      audio.grab();
    } else if (!c) {
      const r0 = boxRect(G.spill.theta > 0.8), cu = lay.cushion;
      const nb = U * 0.15;
      if (x > r0.x0 - nb && x < r0.x1 + nb && y > r0.y0 - U * 0.6 && y < r0.y1 + nb) {
        // 箱をトントン：ゆれて中でカタカタ（倒れる前なら、何度かで倒れる）
        const sp = G.spill;
        if (sp.state === 'idle') { sp.wig = Math.min(1.2, sp.wig + 0.7); if (G.t > 10) sp.ag += 0.85; audio.rattle(5, 0.05, 0.8); }
        else if (sp.state === 'done') { sp.wig = Math.min(0.8, sp.wig + 0.5); audio.rattle(3, 0.05, 0.5); }
        audio.knock(0.6, false);
      } else if (Math.hypot(x - cu.x, y - cu.y) < cu.r) {
        // ねこをなでる：耳としっぽがぴくっ
        G.cat.ear = 1; G.cat.tail = 1;
        audio.soft(0.5);
      } else floorTap(x, y);
    }
    G.pointers.set(e.pointerId, p);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = G.pointers.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    const [x, y] = pos(e);
    p.moved = Math.max(p.moved, Math.hypot(x - p.x0, y - p.y0));
    p.x = x; p.y = y;
    const now = performance.now();
    p.samples.push([x, y, now]);
    while (p.samples.length > 2 && now - p.samples[0][2] > 120) p.samples.shift();
    G.lastInput = G.t;
    if (p.car && p.car.hold) { p.car.hold.tx = x + p.ox; p.car.hold.ty = y + p.oy; }
  });
  const up = (e) => {
    const p = G.pointers.get(e.pointerId);
    if (!p) return;
    G.pointers.delete(e.pointerId);
    G.lastInput = G.t;
    const c = p.car;
    if (!c || !c.hold) return;
    const s = S();
    const dtp = performance.now() - p.t0;
    if (dtp < 240 && p.moved < 12) {
      // 軽くつついた：つついた側と反対へ、前か後ろへ走り出す
      world.release(c);
      const ca = Math.cos(c.a), sa = Math.sin(c.a);
      const lx = (p.x0 - c.x) * ca + (p.y0 - c.y) * sa;
      const dir = lx < 0 ? 1 : -1;
      const v = 600 * s;
      c.vx = ca * v * dir; c.vy = sa * v * dir;
      audio.tap();
    } else {
      // はじく：指の速さをそのまま
      const sm = p.samples, a = sm[0], b = sm[sm.length - 1];
      const dt = Math.max(16, b[2] - a[2]) / 1000;
      let vx = (b[0] - a[0]) / dt, vy = (b[1] - a[1]) / dt;
      // 指を止めてから離したら勢いはなし。描画が遅い端末では指の動きが遅れて届くので、待つ時間をコマの長さに合わせて延ばし、少しずつ弱める
      const gap = performance.now() - b[2], lim = Math.max(90, Q.frameMs * 2.5);
      const k = clamp(1 - (gap - lim) / 120, 0, 1);
      vx *= k; vy *= k;
      c.hold.tvx = vx; c.hold.tvy = vy;
      world.release(c);
    }
  };
  canvas.addEventListener('pointerup', (e) => { audio.unlock(); up(e); });
  document.addEventListener('touchend', () => audio.unlock(), { passive: true });
  document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); if (document.hidden) releaseAll(); });
  window.addEventListener('blur', () => releaseAll());
  window.addEventListener('pagehide', () => releaseAll());
  // 指を置いたままアプリが裏へ回ったとき：つかんでいた車をそっと置く（指にくっついたままにしない）
  function releaseAll() {
    for (const p of G.pointers.values()) {
      const c = p.car;
      if (c && c.hold) { c.hold.tvx = 0; c.hold.tvy = 0; world.release(c); }
    }
    G.pointers.clear();
  }
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  function floorTap(x, y) {
    const U = lay.U, s = S();
    audio.tap();
    G.fx.push({ k: 'tap', x, y, t: 0 });
    for (const c of world.cars) {
      if (c.hold || c.kin) continue;
      const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy);
      if (d < U * 2.3 && d > 1) {
        const k = Math.pow(1 - d / (U * 2.3), 1.5);
        c.vx += dx / d * 300 * s * k; c.vy += dy / d * 300 * s * k;
        c.vz = Math.max(c.vz, 90 * s * k);
        c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time };
      }
    }
  }

  // ---------------- 毎フレーム ----------------
  let last = performance.now(), acc = 0;
  function frame(now) {
    watchQuality(now - last);
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    G.t += dt;
    update(dt);
    const h = 1 / 240;
    acc += dt * G.timeScale;
    let n = 0;
    while (acc >= h && n < 16) { world.step(h); acc -= h; n++; }
    if (n >= 16) acc = 0;
    world.updateLean(dt);
    render(dt);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    const s = S(), U = lay.U;
    // はじめの一押し：赤い車がそっと青い車に近づく
    if (!G.introDone && G.t > 0.9) {
      G.introDone = true;
      const c = G.introCar;
      if (c && !c.hold) { c.vx = Math.cos(c.a) * 360 * s; c.vy = Math.sin(c.a) * 360 * s; c.chain = { id: ++world.chainSeq, path: [c.id], t: world.time }; }
    }
    updateSpill(dt);
    spawnPending();
    updateArrivals();
    updateRing(dt);
    updateHint(dt);
    for (const c of world.cars) {
      if (c.hold && c.chain) c.chain.t = world.time;
      c.glow = Math.max(0, c.glow - dt * 1.1);
      c.flash = Math.max(0, (c.flash || 0) - dt);
      const sun = light.sunAt(c.x, c.y);
      c.sun = (c.sun || 0) + (sun - (c.sun || 0)) * Math.min(1, dt * 8);
    }
    // ねこ
    const cat = G.cat;
    cat.watch += ((G.ring && G.ring.phase !== 'spark' ? 1 : 0) - cat.watch) * Math.min(1, dt * (G.ring ? 2.5 : 0.8));
    if (G.ring && G.ring.arr) {
      let tx = 0, ty = 0, n = 0, bd = 1e9;
      for (const e of G.ring.arr) { const d = Math.hypot(e.c.x - lay.cushion.x, e.c.y - lay.cushion.y); if (d < bd) { bd = d; tx = e.c.x; ty = e.c.y; n = 1; } }
      if (n) {
        const target = Math.atan2(ty - lay.cushion.y, tx - lay.cushion.x) - Math.PI / 2;
        cat.lookAng += wrap(target - cat.lookAng) * Math.min(1, dt * 5);
      }
    }
    cat.ear = Math.max(0, cat.ear - dt * 4);
    cat.tail = Math.max(0, cat.tail - dt * 1.2);
    cat.nextTwitch -= dt;
    if (cat.nextTwitch <= 0) { cat.ear = 1; cat.nextTwitch = rand(7, 16); }
    // 転がる音
    let lv = 0;
    for (const c of world.cars) if (c.z < 0.05 * U) lv += c.speed() / (U * 6);
    G.rollLevel += (Math.min(1, lv) - G.rollLevel) * Math.min(1, dt * 6);
    audio.roll(G.rollLevel);
    G.shake = Math.max(0, G.shake - dt * 2.5);
    light.boost += ((G.ring && G.ring.phase !== 'spark' ? 1 : 0) - light.boost) * Math.min(1, dt * 1.5);
    // エフェクト
    for (const f of G.fx) {
      f.t += dt;
      if (f.k === 'dust') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.vy *= 0.96; }
    }
    G.fx = G.fx.filter(f => f.t < (f.life || (f.k === 'tap' ? 0.7 : 0.75)));
  }

  // ---------------- 描画 ----------------
  function render(dt) {
    const U = lay.U;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake * U * 0.12, (Math.random() - 0.5) * G.shake * U * 0.12);
    ctx.drawImage(bg, 0, 0, W, H);
    // 日ざし（車と箱とねこの影で切り抜く）
    light.update(G.t, world.cars, (g, sx, sy) => {
      const B = lay.box, tipped = G.spill.theta > 0.8;
      const r = boxRect(tipped), hb = tipped ? B.d : B.h;
      for (let k = 0; k <= 3; k++) g.fillRect(r.x0 + sx * hb * k / 3, r.y0 + sy * hb * k / 3, r.x1 - r.x0, r.y1 - r.y0);
      const cu = lay.cushion;
      for (let k = 0; k <= 2; k++) { g.beginPath(); g.arc(cu.x + sx * U * 0.35 * k / 2, cu.y + sy * U * 0.35 * k / 2, cu.r, 0, Math.PI * 2); g.fill(); }
    });
    light.draw(ctx);
    // 輪の光の道
    if (G.ring && G.ring.tr) {
      const tr = G.ring.tr;
      const a = G.ring.phase === 'gather' ? Math.min(1, G.ring.t / 2.4) : 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [w, al] of [[U * 1.1, 0.06], [U * 0.6, 0.08], [U * 0.22, 0.12]]) {
        ctx.strokeStyle = 'rgba(255,214,150,' + (al * a) + ')';
        ctx.lineWidth = w;
        ctx.beginPath(); ctx.ellipse(tr.cx, tr.cy, tr.rx, tr.ry, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    // おもちゃ箱
    drawToyBox();
    SC.drawCushion(ctx, lay);
    SC.drawCat(ctx, lay, G.cat, G.t);
    // 車
    const cars = world.cars.slice().sort((a, b) => (a.z + (a.lift || 0)) - (b.z + (b.lift || 0)) || (a.y - b.y));
    for (const c of cars) drawShadow(c);
    for (const c of cars) drawGlow(c);
    for (const c of cars) drawCar(c);
    drawFx();
    light.drawDust(ctx, G.t);
    drawHint();
    ctx.restore();
  }

  function drawToyBox() {
    const sp = G.spill, U = lay.U, B = lay.box;
    SC.drawBox(ctx, lay, sp, (P) => {
      // 箱の中の車
      let items;
      if (sp.state === 'idle' || sp.state === 'rattle' || (sp.state === 'tip' && sp.theta < 0.6)) {
        items = G.spillCars.map((c, i) => {
          const f = (i + 0.5) / G.spillCars.length;
          return { c, x: B.w * (0.2 + 0.6 * f) + Math.sin(i * 2.3) * B.w * 0.06, y: B.d * (0.3 + 0.4 * ((i * 0.618) % 1)), z: U * 0.12 + (i % 2) * U * 0.1, a: 1.2 + i * 1.9 };
        });
      } else if (sp.state === 'done' || sp.state === 'bounce') {
        items = G.future.slice(0, 2).map((c, i) => ({ c, x: B.w * (0.36 + 0.3 * i), y: B.d - U * 0.14, z: B.h * (0.55 + 0.2 * i), a: i ? 0.15 : Math.PI - 0.1 }));
      } else items = [];
      for (const it of items) {
        const jig = sp.wig * U * 0.03;
        const p = P(it.x + Math.sin(G.t * 40 + it.a) * jig, it.y, it.z);
        const s = sprite(it.c);
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(it.a + Math.sin(G.t * 33 + it.a) * sp.wig * 0.05);
        ctx.globalAlpha = 0.95;
        ctx.drawImage(s.body, -s.pw / 2, -s.ph / 2, s.pw, s.ph);
        ctx.restore();
      }
    });
  }

  function drawShadow(c) {
    const s = sprite(c), U = lay.U;
    const z = c.z + (c.lift || 0);
    ctx.save();
    ctx.translate(c.x + U * 0.03 + z * 0.22, c.y + U * 0.05 + z * 0.3);
    ctx.rotate(c.a);
    const k = 1 + z / U * 0.5;
    ctx.scale(k, k);
    ctx.globalAlpha = clamp(0.6 - z / U * 0.6, 0.15, 0.6);
    ctx.drawImage(s.shadow, -s.sw / 2, -s.sh / 2, s.sw, s.sh);
    ctx.restore();
  }

  function drawGlow(c) {
    if (c.glow <= 0.01) return;
    const U = lay.U;
    const r = c.L * 0.75 + U * 0.3;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
    const a = Math.min(1, c.glow) * 0.45;
    g.addColorStop(0, 'hsla(' + c.glowHue + ',95%,72%,' + a + ')');
    g.addColorStop(1, 'hsla(' + c.glowHue + ',95%,72%,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function wheelsOf(c) {
    const U = lay.U, L = c.L, t = c.type;
    if (t === 'bus' || t === 'fire') return [L / 2 - U * 0.3, -L / 2 + U * 0.34, -L / 2 + U * 0.58];
    if (t === 'dump' || t === 'mixer') return [L / 2 - U * 0.24, -L / 2 + U * 0.26, -L / 2 + U * 0.5];
    if (t === 'bubble') return [L * 0.26, -L * 0.26];
    return [L / 2 - U * 0.21, -L / 2 + U * 0.21];
  }

  function drawCar(c) {
    const s = sprite(c), U = lay.U;
    c.lift = (c.lift || 0) + ((c.hold ? U * 0.07 : 0) - (c.lift || 0)) * 0.3;
    const zz = c.z + c.lift;
    const X = c.x + KX * zz, Y = c.y - KY * zz;
    ctx.save();
    ctx.translate(X, Y);
    ctx.rotate(c.a);
    // タイヤ（転がる溝）
    const tl = U * (c.type === 'bubble' ? 0.15 : 0.19), tw = U * 0.085;
    const steer = c.drive > 0 && c.wind ? c.wind.steer * 0.35 : 0;
    const ws = wheelsOf(c);
    for (let i = 0; i < ws.length; i++) {
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(ws[i], sd * (c.W / 2 - tw * 0.22));
        if (i === 0 && steer) ctx.rotate(steer);
        ctx.fillStyle = '#1a1a1c';
        SP.rr(ctx, -tl / 2, -tw / 2, tl, tw, tw * 0.35); ctx.fill();
        ctx.save();
        SP.rr(ctx, -tl / 2, -tw / 2, tl, tw, tw * 0.35); ctx.clip();
        const sp = U * 0.045;
        const off = ((c.odo % sp) + sp) % sp;
        ctx.fillStyle = 'rgba(120,120,128,0.55)';
        for (let x = -tl / 2 - sp + off; x < tl / 2; x += sp) ctx.fillRect(x, -tw / 2, U * 0.012, tw);
        ctx.restore();
        ctx.restore();
      }
    }
    // 車体の傾き（慣性）
    const ca = Math.cos(c.a), sa = Math.sin(c.a);
    const lx = c.lax * ca + c.lay * sa, ly = -c.lax * sa + c.lay * ca;
    const k = 0.000012 * U;
    const ox = clamp(-lx * k, -U * 0.035, U * 0.035), oy = clamp(-ly * k, -U * 0.03, U * 0.03);
    ctx.drawImage(s.body, -s.pw / 2 + ox, -s.ph / 2 + oy, s.pw, s.ph);
    const sun = clamp((c.sun || 0) * (0.7 + 0.3 * light.intensity) + light.boost * 0.25, 0, 1);
    if (sun > 0.02) { ctx.globalAlpha = sun * 0.85; ctx.drawImage(s.lit, -s.pw / 2 + ox, -s.ph / 2 + oy, s.pw, s.ph); ctx.globalAlpha = 1; }
    ctx.translate(ox, oy);
    // 屋根のランプ
    if (c.opt.lightbar) drawLightbar(c);
    if (c.type === 'windup') drawKey(c);
    if (c.type === 'mixer') drawDrum(c);
    ctx.restore();
  }

  function drawLightbar(c) {
    const U = lay.U, L = c.L, W = c.W;
    const x = c.type === 'police' ? -L * 0.07 : c.type === 'ambulance' ? L * 0.26 : L * 0.25;
    const on = (c.flash || 0) > 0 || c.speed() > 330 * S();
    const bw = U * 0.07, bh = W * 0.62;
    const g = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    g.addColorStop(0, '#8e1a1a'); g.addColorStop(0.5, '#d23a32'); g.addColorStop(1, '#7f1616');
    ctx.fillStyle = g;
    SP.rr(ctx, x - bw / 2, -bh / 2, bw, bh, bw * 0.45); ctx.fill();
    if (on) {
      const sd = (Math.floor(G.t * 8) % 2) ? 1 : -1;
      ctx.save();
      SP.rr(ctx, x - bw / 2, -bh / 2, bw, bh, bw * 0.45); ctx.clip();
      ctx.fillStyle = '#ff6a50';
      ctx.fillRect(x - bw / 2, sd > 0 ? 0 : -bh / 2, bw, bh / 2);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(x, sd * bh * 0.25, 0, x, sd * bh * 0.25, U * 0.42);
      gl.addColorStop(0, 'rgba(255,80,60,0.5)'); gl.addColorStop(1, 'rgba(255,80,60,0)');
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(x, sd * bh * 0.25, U * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawKey(c) {
    const U = lay.U, L = c.L;
    const k = c.wind ? c.wind.key : 0;
    ctx.save();
    ctx.translate(-L * 0.3, 0);
    ctx.rotate(k);
    const g = ctx.createLinearGradient(-U * 0.12, 0, U * 0.12, 0);
    g.addColorStop(0, '#8a8f95'); g.addColorStop(0.5, '#eef1f4'); g.addColorStop(1, '#7d8288');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(40,40,45,0.5)'; ctx.lineWidth = 1;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sd * U * 0.075, 0, U * 0.065, U * 0.045, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath(); ctx.arc(0, 0, U * 0.028, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawDrum(c) {
    const U = lay.U, L = c.L, W = c.W;
    const cx = -L * 0.12, rx = L * 0.33, ry = W * 0.42;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, 0, rx, ry, 0, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(0, -ry, 0, ry);
    g.addColorStop(0, '#a9adb2'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(0.65, '#e9ebee'); g.addColorStop(1, '#8e9398');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(40,40,45,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.clip();
    const ph = (G.t * 0.7 + c.odo / U * 0.3) % 1;
    ctx.fillStyle = 'rgba(240,120,40,0.85)';
    const step = U * 0.22;
    for (let i = -6; i < 8; i++) {
      const x0 = cx - rx + (i + ph) * step;
      ctx.beginPath();
      ctx.moveTo(x0, -ry); ctx.lineTo(x0 + step * 0.45, -ry); ctx.lineTo(x0 + step * 0.45 + ry * 0.9, ry); ctx.lineTo(x0 + ry * 0.9, ry);
      ctx.closePath(); ctx.fill();
    }
    const sh = ctx.createLinearGradient(0, -ry, 0, ry);
    sh.addColorStop(0, 'rgba(0,0,0,0.25)'); sh.addColorStop(0.35, 'rgba(255,255,255,0.15)'); sh.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = sh; ctx.fillRect(cx - rx, -ry, rx * 2, ry * 2);
    ctx.restore();
  }

  function drawFx() {
    const U = lay.U;
    for (const f of G.fx) {
      if (f.t < 0) continue;
      if (f.k === 'ripple') {
        const u = f.t / 0.75, a = (1 - u) * (1 - u * 0.5) * f.s;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.lineCap = 'round';
        // 空気がゆらっと押されるような光の弧（2重）
        for (let k = 0; k < 2; k++) {
          const uu = Math.max(0, u - k * 0.18);
          if (uu <= 0) continue;
          const r = U * (0.2 + uu * 0.85);
          for (const [lw, al] of [[0.36, 0.3], [0.16, 0.5], [0.055, 1.0]]) {
            ctx.strokeStyle = 'hsla(' + f.hue + ',100%,76%,' + Math.min(1, a * al * (k ? 0.6 : 1)).toFixed(3) + ')';
            ctx.lineWidth = U * lw * (1 - uu * 0.45);
            ctx.beginPath(); ctx.arc(f.x, f.y, r, f.a - 0.75, f.a + 0.75); ctx.stroke();
          }
        }
        ctx.restore();
      } else if (f.k === 'tap') {
        const u = f.t / 0.7;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,248,230,' + (0.5 * (1 - u)) + ')';
        ctx.lineWidth = U * 0.04 * (1 - u);
        ctx.beginPath(); ctx.arc(f.x, f.y, U * (0.2 + u * 1.6), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (f.k === 'dust') {
        const u = f.t / f.life;
        ctx.save();
        const r = f.r * (0.6 + u * 1.4);
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, 'rgba(225,210,185,' + (0.32 * (1 - u)) + ')'); g.addColorStop(1, 'rgba(225,210,185,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (f.k === 'spark') {
        const u = f.t / f.life;
        const a = Math.sin(Math.PI * Math.min(1, u)) * 0.9;
        const r = f.r * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u)));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(f.x, f.y);
        ctx.rotate(f.t * 1.5);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.5);
        g.addColorStop(0, 'rgba(255,255,240,' + a + ')'); g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,230,' + (a * 0.8) + ')';
        for (let i = 0; i < 2; i++) {
          ctx.rotate(Math.PI / 2 * i);
          ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.08, r, 0); ctx.quadraticCurveTo(0, r * 0.08, -r, 0); ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  function drawHint() {
    const h = G.hint;
    if (h.state !== 'on' || !hand) return;
    const c = h.car;
    let a, lift;
    if (h.t < 0.5) { a = h.t / 0.5; lift = 1 - a; }
    else if (!h.released) { a = 1; lift = 0; }
    else { const u = clamp((h.t - 1.5) / 0.6, 0, 1); a = 1 - u; lift = u; }
    let x, y;
    if (!h.grabbed) { x = c.x; y = c.y; }
    else if (!h.released) { x = c.hold ? c.hold.tx : c.x; y = c.hold ? c.hold.ty : c.y; }
    else { x = h.x1; y = h.y1; }
    const U = lay.U;
    const lz = lift * U * 0.5;
    ctx.save();
    // 手の影
    ctx.globalAlpha = 0.16 * a;
    ctx.translate(x + U * 0.12 + lz * 0.3, y + U * 0.16 + lz * 0.4);
    ctx.drawImage(hand.shadow, -hand.tipX, -hand.tipY, hand.w, hand.h);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.72 * a;
    ctx.translate(x + KX * lz, y - KY * lz);
    const sc = 1 + lift * 0.12;
    ctx.scale(sc, sc);
    ctx.drawImage(hand.canvas, -hand.tipX, -hand.tipY, hand.w, hand.h);
    ctx.restore();
  }

  // ---------------- 開始 ----------------
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame((t) => { last = t; frame(t); });

  // 確認用（画面には出ない）
  window.__x07 = {
    G, world, lay: () => lay, stats: STATS, q: Q, dpr: () => dpr,
    spillNow() { if (G.spill.state === 'idle') { G.spill.state = 'rattle'; G.spill.t = 0; G.spill.nextR = 0; } },
    ringNow() { if (!G.ring) { G.t = Math.max(G.t, 81); startRing(world.cars.slice(0, 5).map(c => c.id)); } },
    arriveNow() { G.nextArrival = G.t; },
    skip(sec) { G.t += sec; },
  };
})();
