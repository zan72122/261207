'use strict';
// ゲーム本体：カメラ・入力・ふくらむ→プッ！・合体ジャンプ・光の変化・描画
(function (G) {
  const W = G.world, A = G.audio, T = G.tex;
  const Z0 = G.Z0, ZW = G.ZW, CAMH = G.CAMH;
  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d', { alpha: false });
  G.ctxMain = ctx;

  // ---------- 状態 ----------
  const S = {
    t: 0, changed: false, changeT: -1, L: 0, flash: 0,
    charging: false, chargeT: 0, pumpWait: 0, fullT: 0, synced: false,
    idle: 0, everTouched: false, assist: false, intro: true,
    demo: null, combined: null, slow: 0, timeScale: 1,
    birdT: 3, sun: 1,
  };
  G.S = S;
  const pointers = new Map();
  const cam = {
    x: 0, zoom: 3, H0: 0, W: 800, H: 600, dpr: 1, floorFrac: 0.8,
    sx(x, z) { return this.W / 2 + this.zoom * Z0 * (x - this.x) / z; },
    sy(y, z) { return this.H0 + this.zoom * Z0 * (CAMH - y) / z; },
    k(z) { return this.zoom * Z0 / z; },
  };

  // ---------- 描画の細かさ ----------
  // 画面の画素数に上限をつけ（大きな iPad でも塗る量を抑える）、
  // それでも1フレームが間に合わないときだけ、自動で一段ずつ解像度を下げる。
  const QS = new URLSearchParams(location.search);
  const Q = {
    forced: +QS.get('scale') || 0,       // テスト用：解像度を固定
    full: QS.get('full') === '1',        // テスト用：静かなときの間引きをしない
    level: 0, steps: [1, 0.87, 0.76, 0.66],
    maxPx: 3.3e6, ivs: [], lastChange: 0, log: [],
  };
  // 光の重ね合わせは、上に重ねた別のキャンバスにして、ブラウザの合成（GPU）にまかせる。
  // メインのキャンバスでは全画面の拡大・合成をしなくてよくなる。使えないブラウザでは今までどおり。
  const CSSOK = (p, v) => !!(window.CSS && CSS.supports && CSS.supports(p, v));
  const LAYERS = !QS.get('nolayers') && CSSOK('mix-blend-mode', 'multiply') && CSSOK('mix-blend-mode', 'screen');
  function layer(id, blend) {
    const c = document.createElement('canvas');
    c.id = id;
    c.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;touch-action:none;mix-blend-mode:' + blend + ';';
    document.body.appendChild(c);
    return c;
  }
  // おならの煙はふんわりした絵なので、半分の細かさの別キャンバス（光の下）に描く。
  const lay = LAYERS ? {
    puff: QS.get('nopuff') ? null : layer('puff', 'normal'),
    light: layer('light', 'multiply'),
    glow: layer('glow', 'screen'),
    fx: layer('fx', CSSOK('mix-blend-mode', 'plus-lighter') ? 'plus-lighter' : 'screen'),
    hand: layer('hand', 'normal'),
  } : null;
  let puffDirty = false;
  if (lay) { lay.puffCtx = lay.puff && lay.puff.getContext('2d'); lay.fxCtx = lay.fx.getContext('2d'); lay.handCtx = lay.hand.getContext('2d'); lay.handOn = true; }
  function renderScale() {
    if (Q.forced) return Q.forced;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const cap = Math.sqrt(Q.maxPx / Math.max(1, cam.W * cam.H));
    return Math.max(Math.min(1, d) * 0.75, Math.min(d, cap) * Q.steps[Q.level]);
  }
  function watchSpeed(iv) {
    if (Q.forced || S.t < 4 || document.hidden || iv > 120) return;
    Q.ivs.push(iv);
    if (Q.ivs.length < 90) return;
    const v = Q.ivs.slice().sort((a, b) => a - b), med = v[v.length >> 1];
    Q.ivs.length = 0;
    if (med > 19.5 && Q.level < Q.steps.length - 1 && S.t - Q.lastChange > 2) {
      Q.level++; Q.lastChange = S.t;
      Q.log.push([+S.t.toFixed(1), +med.toFixed(1), Q.level]);
      resize();
    }
  }

  // ---------- 準備 ----------
  let floorImg, floorPat, wallTexImg, wallCache = null, wallCacheS = 0, dapplePat, puffImgs, dustDot, glowDot;
  let animals = [];
  const parts = { puff: [], dust: [], motes: [] };

  function setup() {
    floorImg = T.makeFloor();
    floorPat = ctx.createPattern(floorImg, 'repeat');
    wallTexImg = makeWallTex(T.makeWallpaper());
    dapplePat = ctx.createPattern(T.makeDapple(), 'repeat');
    puffImgs = [T.makePuff(11), T.makePuff(23), T.makePuff(37)];
    G.SHADOW = T.makeSoftDot([24, 14, 8]);
    dustDot = T.makeSoftDot([210, 196, 176]);
    glowDot = T.makeSoftDot([255, 244, 214]);
    G.view = makeOutside();
    W.init();
    animals = [
      new G.Animal('puppy', 30, 0),
      new G.Animal('kitten', -6, 1),
      new G.Animal('rabbit', -33, 2),
      new G.Animal('hamster', -54, 3),
    ];
    // 列の間かく（うしろへ）
    animals[1].slot = -36; animals[2].slot = -63; animals[3].slot = -84;
    animals[1].link = -26; animals[2].link = -47; animals[3].link = -63;
    A.prepare(animals.map((a) => ({ voice: a.sp.voice, squeak: a.sp.squeak })));
    W.generate(1600);
    for (const a of animals) a.y = W.surfaceAt(a.x);
    // ほこり（光の中できらきら）
    for (let i = 0; i < 140; i++) parts.motes.push(newMote(true));
    resize();
    cam.x = targetCamX();
    cam.zoom = baseZoom();
    cam.H0 = cam.H * cam.floorFrac - cam.zoom * CAMH;
  }

  // 壁の下地（壁紙・上下の陰影・幅木）を前もって1枚に重ねておく。
  // 毎フレームは、これを1回貼るだけ（以前は壁紙・陰影・幅木を別々に3回塗っていた）。
  // 幅 512px＝壁紙のくり返し1つ分、高さ 480px＝床から天井まで 240cm（2px/cm）。
  function makeWallTex(paper) {
    const c = G.canvas(512, 480), x = c.getContext('2d');
    x.save(); x.translate(0, 480);
    x.fillStyle = x.createPattern(paper, 'repeat');
    x.fillRect(0, -480, 512, 480);
    x.restore();
    let g = x.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, 'rgba(60,50,40,0.28)');
    g.addColorStop(0.45, 'rgba(60,50,40,0.05)');
    g.addColorStop(0.9, 'rgba(60,50,40,0.04)');
    g.addColorStop(1, 'rgba(40,30,20,0.18)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 480);
    g = x.createLinearGradient(0, 466, 0, 480);
    g.addColorStop(0, 'rgb(246,242,234)'); g.addColorStop(0.2, 'rgb(226,220,210)'); g.addColorStop(1, 'rgb(196,188,176)');
    x.fillStyle = g; x.fillRect(0, 466, 512, 14);
    return c;
  }

  // 窓の外の景色（庭・生け垣・木・空・遠くの屋根）
  // 窓の外のまぶしさ（白っぽいかすみ）は、毎フレーム上から塗らずに、絵そのものに前もって混ぜておく。
  const HAZE = [255, 252, 240], HAZE_A = 0.29;
  const hazed = (c) => G.mix(c, HAZE, HAZE_A);
  function hazeCanvas(cv) {
    const x = cv.getContext('2d');
    x.save(); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(255,252,240,' + HAZE_A + ')';
    x.fillRect(0, 0, cv.width, cv.height);
    x.restore();
    return cv;
  }
  function makeOutside() {
    const r = G.rng(808);
    // 木の葉の茂み
    const tree = G.canvas(700, 640), tc = tree.getContext('2d');
    tc.fillStyle = 'rgb(96,74,56)';
    tc.beginPath(); tc.moveTo(330, 640); tc.lineTo(370, 640); tc.lineTo(360, 360); tc.lineTo(340, 360); tc.closePath(); tc.fill();
    for (let i = 0; i < 2600; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = 350 + Math.cos(a) * d * 300, y = 260 + Math.sin(a) * d * 210 + (r() - 0.5) * 30;
      const lit = G.clamp(0.5 + (350 - x) / 600 + (260 - y) / 500 + (r() - 0.5) * 0.4, 0, 1);
      const c = G.mix([40, 86, 44], [150, 196, 96], lit);
      tc.fillStyle = G.rgba(c, 0.9);
      tc.beginPath(); tc.ellipse(x, y, 7 + r() * 7, 4 + r() * 4, r() * 3, 0, Math.PI * 2); tc.fill();
    }
    // 生け垣
    const hedge = G.canvas(600, 160), hc = hedge.getContext('2d');
    hc.fillStyle = 'rgb(46,84,44)'; hc.fillRect(0, 30, 600, 130);
    for (let i = 0; i < 2400; i++) {
      const x = r() * 600, y = 20 + Math.pow(r(), 0.7) * 140;
      const lit = G.clamp(0.75 - (y - 20) / 160 + (r() - 0.5) * 0.5, 0, 1);
      hc.fillStyle = G.rgba(G.mix([30, 62, 34], [128, 178, 88], lit), 0.95);
      hc.beginPath(); hc.ellipse(x, y, 4 + r() * 4, 2.5 + r() * 2, r() * 3, 0, Math.PI * 2); hc.fill();
    }
    // 雲
    const cloud = G.canvas(400, 160), cc = cloud.getContext('2d');
    for (let i = 0; i < 22; i++) {
      const x = 60 + r() * 280, y = 70 + (r() - 0.5) * 50, rad = 30 + r() * 40;
      const g = cc.createRadialGradient(x, y - rad * 0.3, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.6, 'rgba(250,252,255,0.4)'); g.addColorStop(1, 'rgba(240,246,255,0)');
      cc.fillStyle = g; cc.beginPath(); cc.arc(x, y, rad, 0, Math.PI * 2); cc.fill();
    }
    // 遠くの屋根
    const roofs = G.canvas(1200, 200), rc = roofs.getContext('2d');
    let x = 0;
    while (x < 1200) {
      const w = 120 + r() * 160, h = 60 + r() * 90;
      const col = G.mix([150, 160, 176], [196, 200, 210], r());
      rc.fillStyle = G.rgb(col);
      rc.fillRect(x, 200 - h, w, h);
      rc.fillStyle = G.rgb(G.mix(col, [90, 96, 110], 0.5));
      rc.beginPath(); rc.moveTo(x - 8, 200 - h); rc.lineTo(x + w / 2, 200 - h - 30 - r() * 20); rc.lineTo(x + w + 8, 200 - h); rc.closePath(); rc.fill();
      x += w + 10 + r() * 60;
    }
    return { tree: hazeCanvas(tree), hedge: hazeCanvas(hedge), cloud: hazeCanvas(cloud), roofs: hazeCanvas(roofs) };
  }

  function baseZoom() {
    const land = cam.W >= cam.H;
    const z = land ? Math.min(cam.W / 300, cam.H / 168) : Math.min(cam.W / 195, cam.H / 260);
    return S.intro ? z * 0.8 : z;
  }
  function resize() {
    cam.W = window.innerWidth; cam.H = window.innerHeight;
    cam.dpr = renderScale();
    cv.width = Math.round(cam.W * cam.dpr); cv.height = Math.round(cam.H * cam.dpr);
    cv.style.width = cam.W + 'px'; cv.style.height = cam.H + 'px';
    if (lay) {
      for (const k of ['puff', 'light', 'glow', 'fx', 'hand']) if (lay[k]) { lay[k].style.width = cam.W + 'px'; lay[k].style.height = cam.H + 'px'; }
      lay.fx.width = lay.hand.width = cv.width; lay.fx.height = lay.hand.height = cv.height;
      if (lay.puff) { lay.puff.width = Math.ceil(cv.width / 2); lay.puff.height = Math.ceil(cv.height / 2); puffDirty = false; }
    }
    cam.floorFrac = cam.W >= cam.H ? 0.8 : 0.69;
  }
  window.addEventListener('resize', resize);

  // ---------- 入力 ----------
  function hitAnimal(px, py) {
    let best = -1, bd = 1e9;
    animals.forEach((a, i) => {
      const bc = a.bellyCenter();
      const sx = cam.sx(bc[0], Z0), sy = cam.sy(bc[1], Z0);
      const d = Math.hypot(px - sx, py - sy) / (cam.k(Z0) * a.sp.size);
      if (d < 0.75 && d < bd) { bd = d; best = i; }
    });
    return best;
  }
  function onDown(e) {
    e.preventDefault();
    A.init();
    S.everTouched = true;
    S.intro = false;
    S.idle = 0;
    if (S.demo) endDemo(false);
    const target = hitAnimal(e.clientX, e.clientY);
    pointers.set(e.pointerId, { target, t0: S.t, x: e.clientX, y: e.clientY });
    if (!S.charging) startCharge();
    S.pumpWait = 0;
    pump(target);
  }
  function onUp(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    S.idle = 0;
    if (pointers.size === 0 && S.charging && !(S.demo && S.demo.pressing)) {
      const held = S.t - p.t0;
      if (held < 0.24) S.pumpWait = 0.5;
      else release();
    }
  }
  cv.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  cv.addEventListener('pointermove', (e) => { const p = pointers.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchstart', (e) => { if (e.target === cv) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // ---------- ふくらませる ----------
  function startCharge() {
    S.charging = true; S.chargeT = 0; S.fullT = 0; S.synced = false;
  }
  function pressedTarget() {
    for (const p of pointers.values()) if (p.target >= 0) return p.target;
    return 0;
  }
  function pump(target) {
    const t = target >= 0 ? target : 0;
    animals.forEach((a, i) => {
      if (a.deflateT > 0) return;
      a.b = Math.min(1, a.b + (i === t ? 0.17 : 0.11));
      a.bvv += 2.2;
    });
    A.pump(animals[t].b);
  }
  function chargeUpdate(dt) {
    const pressing = pointers.size > 0 || (S.demo && S.demo.pressing);
    if (!S.charging) { A.inflateUpdate(0, false); return; }
    if (S.pumpWait > 0 && !pressing) {
      S.pumpWait -= dt;
      A.inflateUpdate(avgB(), false);
      if (S.pumpWait <= 0) release();
      return;
    }
    if (!pressing) return;
    S.chargeT += dt;
    const t = S.demo && S.demo.pressing ? 0 : pressedTarget();
    const boost = S.assist ? 2.6 : 1;
    animals.forEach((a, i) => {
      if (a.deflateT > 0) return;
      const rank = Math.abs(i - t);
      const delay = i === t ? 0 : 0.06 + rank * 0.1;
      const rate = (i === t ? 0.95 : 0.86) * boost;
      if (S.chargeT > delay) a.b = Math.min(1, a.b + rate * dt);
    });
    const all = animals.every((a) => a.b >= 0.72);
    if (all && !S.synced) {
      S.synced = true;
      A.ready3();
      animals.forEach((a, i) => { a.bvv += 3; a.lookTarget = i === 0 ? -0.1 : 0.15; a.lookT = 2; });
    }
    if (animals.every((a) => a.b >= 0.99)) {
      S.fullT += dt;
      if (S.fullT > 2.1) release();
    }
    A.inflateUpdate(avgB(), true);
  }
  const avgB = () => animals.reduce((s, a) => s + a.b, 0) / animals.length;

  // ---------- 手をはなす：プッ！ ----------
  function release() {
    if (!S.charging) return;
    S.charging = false; S.pumpWait = 0;
    A.inflateUpdate(0, false);
    const L = animals[0];
    const near = animals.every((a) => Math.abs(a.x - L.x) < 230);
    const combined = (animals.every((a) => a.b >= 0.72) && near) || (S.assist && !S.changed);
    if (combined) doCombined();
    else doSingles();
  }

  function deflate(a, dur) {
    a.deflateB0 = a.b; a.deflateDur = dur; a.deflateT = dur;
  }

  function doSingles() {
    const L = animals[0];
    const lb = L.b;
    animals.forEach((a, i) => {
      let b = a.b;
      if (b < 0.035) { a.b = 0; return; }
      if (i > 0) b = Math.min(b, lb + 0.08);
      const air = !a.grounded;
      const v = (90 + 300 * b) * (air ? 0.72 : 1);
      const ang = (34 + 18 * b) * Math.PI / 180;
      const vx = v * Math.cos(ang), vy = v * Math.sin(ang);
      const dur = 0.08 + 0.2 * b;
      if (air && a.vy < 0) a.vy *= 0.3;
      a.tax = vx / dur; a.tay = (vy + W.GRAV * dur * 0.5) / dur; a.thrustT = dur;
      a.grounded = false; a.ballistic = false;
      a.surpriseT = 0.14; a.happyT = 1.1;
      a.sqv += 3;
      emitPuff(a, a.b, false);
      A.fart({ f: a.sp.voice.f * (1.15 - 0.3 * a.b), flutter: a.sp.voice.flutter, dur: 0.12 + 0.55 * a.b, vol: 0.22 + 0.3 * a.b, delay: i * 0.02 });
      deflate(a, 0.12 + 0.3 * a.b);
    });
    A.vibrate(20);
  }

  // 合体ジャンプの軌道：山（と列のうしろの子）を確実にこえる高さをさがす
  function planCombined(L) {
    const chain = 70;
    const m = W.nextMountain(L.x, 650);
    // 山のてっぺんの上で一番高くなるように着地点をえらぶ
    let landX = m ? Math.max(m.x1 + chain + 45, 2 * (m.x0 + m.peakL + 25) - L.x) : L.x + 430;
    landX = W.safeLanding(landX, chain);
    const g = W.GRAV, y0 = L.y, y1 = W.surfaceAt(landX);
    let apex = Math.max(m ? m.peakH + 45 : 125, y0 + 60, W.maxTop(L.x + 10, landX) + 35);
    let best = null;
    for (let tries = 0; tries < 30; tries++, apex += 10) {
      const vy = Math.sqrt(2 * g * Math.max(10, apex - y0));
      const tt = vy / g + Math.sqrt(2 * Math.max(1, apex - y1) / g);
      const vx = (landX - L.x) / tt;
      best = { vx, vy, apex, landX, m };
      let ok = true;
      for (let t = 0.04; t < tt - 0.06; t += 0.02) {
        const x = L.x + vx * t, y = y0 + vy * t - 0.5 * g * t * t;
        if (x - L.x < 18 || landX - x < 12) continue;
        const need = Math.max(W.surfaceAt(x), W.surfaceAt(x - 30), W.surfaceAt(x - chain)) + 10;
        if (y < need) { ok = false; break; }
      }
      if (ok) break;
    }
    return best;
  }

  function doCombined() {
    const L = animals[0];
    const plan = planCombined(L);
    const m = plan.m, landX = plan.landX, apex = plan.apex;
    L.vx = plan.vx; L.vy = plan.vy; L.thrustT = 0; L.grounded = false; L.ballistic = true; L.noSide = true;
    const first = !S.changed && m === W.firstMountain;
    S.combined = { x0: L.x, landX, apex, m, first, t: 0 };
    animals.forEach((a, i) => {
      if (i > 0) { a.linked = true; a.grounded = false; a.thrustT = 0; }
      a.surpriseT = 0.18; a.happyT = 3;
      a.sqv += 4;
      emitPuff(a, Math.max(0.8, a.b), true);
      deflate(a, 0.6);
    });
    // 地面のほこりの輪
    for (let k = 0; k < 26; k++) {
      const d = k % 2 ? 1 : -1;
      parts.dust.push({ x: L.x - 30, y: L.y + 1, vx: d * (60 + Math.random() * 220), vy: 10 + Math.random() * 40, life: 1.2 + Math.random() * 0.6, t: 0, r: 2 + Math.random() * 3 });
    }
    A.bigFart(animals.map((a) => a.sp.voice));
    A.vibrate([30, 40, 60]);
    // 風：近くのものがゆれる
    for (const o of W.obs) if (Math.abs(o.x0 - L.x) < 160) W.poke(o, o.x0 + o.w / 2, -2.5);
    for (const d of W.decor) if (d.type === 'plant' && Math.abs(d.x - L.x) < 300) d.swayV += 1.4 * (d.x > L.x ? 1 : -1);
    for (const w of W.windows) if (Math.abs(w.cx - L.x) < 300) for (const p of w.panels) for (let i = 0; i < p.N; i++) p.sv[i] += 30 * (p.side);
    S.assist = false;
  }

  function emitPuff(a, b, big) {
    const bp = a.buttPos();
    const n = Math.round((big ? 10 : 3) + 9 * b);
    const s = a.sp.size;
    for (let i = 0; i < n; i++) {
      const sp = (big ? 90 : 40) + Math.random() * (big ? 160 : 90) * b;
      const ang = Math.PI + (Math.random() - 0.5) * (big ? 1.6 : 0.9) - 0.35;
      parts.puff.push({
        x: bp[0], y: bp[1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * 0.6 + 8,
        r: s * (0.12 + Math.random() * 0.1), gr: s * (0.5 + Math.random() * 0.6) * (0.5 + b) * (big ? 1.6 : 1),
        life: 0, max: 0.9 + Math.random() * 0.8 + (big ? 0.6 : 0), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 2,
        img: puffImgs[i % 3], a: 0.5 + Math.random() * 0.3,
      });
    }
    a.puffEmit = big ? 0.5 : 0.1 + 0.25 * b;
  }

  // ---------- 光が変わる（一度だけ） ----------
  function triggerChange(slow) {
    if (S.changed) return;
    S.changed = true;
    S.changeT = S.t;
    W.firstWindow.blow();
    A.whoosh(); A.shine();
    S.flash = 1;
    if (slow) S.slow = 1.25;
    S.birdT = 1.2;
    for (const p of W.firstWindow.panels) for (let i = 0; i < p.N; i++) p.sv[i] += 40 * p.side;
  }

  // ---------- お手本（指のヒント） ----------
  function startDemo(long) {
    const L = animals[0];
    S.demo = { t: 0, phase: 'in', long, pressing: false, hold: long ? 1.55 : 0.7, rip: [] };
    S.idle = 0;
    void L;
  }
  function endDemo(fade) {
    if (!S.demo) return;
    if (S.demo.pressing) S.demo.pressing = false;
    if (fade) { S.demo.phase = 'out'; S.demo.t = 0; }
    else S.demo = null;
  }
  function demoUpdate(dt) {
    const D = S.demo;
    if (!D) return;
    D.t += dt;
    if (D.phase === 'in' && D.t > 0.7) { D.phase = 'press'; D.t = 0; D.pressing = true; startCharge(); pump(0); D.rip.push(0); }
    else if (D.phase === 'press') {
      if (Math.floor(D.t / 0.45) > D.rip.length - 1) D.rip.push(D.t);
      if (D.t > D.hold) { D.pressing = false; D.phase = 'up'; D.t = 0; S.intro = false; release(); }
    } else if (D.phase === 'up' && D.t > 0.25) { D.phase = 'out'; D.t = 0; }
    else if (D.phase === 'out' && D.t > 0.6) { S.demo = null; }
  }

  // ---------- 友だちのついていく動き ----------
  function followerAI(dt) {
    const L = animals[0];
    for (let i = 1; i < animals.length; i++) {
      const a = animals[i];
      if (a.linked) {
        const bob = Math.sin(S.t * 9 + i) * 1.2;
        const tx = L.x + a.link, ty = L.y + bob + (i === 3 ? 4 : 0);
        a.x = G.damp(a.x, tx, 12, dt); a.y = G.damp(a.y, ty, 12, dt);
        a.vx = L.vx; a.vy = L.vy;
        continue;
      }
      a.hopCool -= dt;
      if (!a.grounded || a.thrustT > 0 || S.charging || a.deflateT > 0) continue;
      const slotX = L.x + a.slot;
      const dx = slotX - a.x;
      if (Math.abs(dx) > 11 && a.hopCool <= 0) {
        const hop = G.clamp(dx, -52, 52);
        let xt = a.x + hop;
        const maxH = W.maxTop(a.x, xt);
        const yt = W.surfaceAt(xt);
        const apex = Math.max(a.y, maxH) + 5 + Math.abs(hop) * 0.1;
        const g = W.GRAV;
        const vy = Math.sqrt(2 * g * Math.max(2, apex - a.y));
        const tt = vy / g + Math.sqrt(2 * Math.max(0.5, apex - yt) / g);
        a.vx = hop / tt; a.vy = vy; a.grounded = false; a.ballistic = true; a.noSide = true;
        a.hopCool = 0.12 + Math.random() * 0.25;
        if (apex - a.y > 26) {
          // 高いところへは小さなプッ！でのぼる
          emitPuff(a, 0.25, false);
          A.fart({ f: a.sp.voice.f * 1.2, flutter: a.sp.voice.flutter, dur: 0.13, vol: 0.16 });
        }
      }
    }
  }

  // ---------- 更新 ----------
  function targetCamX() {
    const L = animals[0];
    const port = cam.W < cam.H;
    const lead = (0.5 - (port ? 0.43 : S.intro ? 0.24 : 0.33)) * cam.W / cam.zoom;
    if (S.combined) return Math.max(L.x + lead * 0.6, (L.x + S.combined.landX) / 2 - lead * 0.6);
    return L.x + lead;
  }
  function camUpdate(dt) {
    const L = animals[0];
    let top = 0;
    for (const a of animals) top = Math.max(top, a.y + a.sp.size * 1.35);
    if (S.combined) top = Math.max(top, S.combined.apex + 42);
    const bz = baseZoom();
    const H = cam.H;
    const zT = Math.max(bz * 0.6, Math.min(bz, (H * (0.93 - 0.1)) / top));
    cam.zoom = G.damp(cam.zoom, zT, S.combined ? 3.2 : 1.6, dt);
    const floorS = G.clamp(H * 0.1 + cam.zoom * top, H * cam.floorFrac, H * 0.93);
    const H0t = floorS - cam.zoom * CAMH;
    cam.H0 = G.damp(cam.H0, H0t, S.combined ? 4.5 : 3, dt);
    cam.x = G.damp(cam.x, targetCamX(), S.combined ? 2.6 : 2.0, dt);
    void L;
  }

  function update(dtReal) {
    const dt0 = Math.min(0.05, dtReal);
    if (S.slow > 0) S.slow -= dt0;
    S.timeScale = G.damp(S.timeScale, S.slow > 0 ? 0.3 : 1, S.slow > 0 ? 10 : 3, dt0);
    const dt = dt0 * S.timeScale;
    S.t += dt0;
    S.idle += dt0;
    const L = animals[0];

    // 60秒以内に必ず大きな変化を見せる
    if (!S.changed && S.t > 42) {
      if (S.charging && !S.demo) S.assist = true;
      else if (!S.demo && !S.combined && L.grounded && !S.charging) { S.assist = true; startDemo(true); }
    }
    // ヒント（しばらく触らないとき）
    if (!S.demo && !S.charging && !S.combined && L.grounded && animals.every((a) => a.thrustT <= 0)) {
      const wait = S.everTouched ? 6 : 2.6;
      // 光が入ったあとは、長く放っておかれたらお手本もお休み（部屋はゆっくり動き続ける）
      const tooLong = S.changed && S.idle > 70;
      if (S.idle > wait && !tooLong) {
        const nx = W.nextObstacle(L.x - 20);
        const nearM = nx && nx.mountain && nx.x0 - L.x < 150;
        startDemo(!!nearM || (S.t > 42 && !S.changed));
      }
    }
    demoUpdate(dt0);
    chargeUpdate(dt0);

    // おなかがしぼむ
    for (const a of animals) {
      if (a.deflateT > 0) {
        a.deflateT -= dt;
        a.b = Math.max(0, a.deflateB0 * (a.deflateT / a.deflateDur));
        if (a.deflateT <= 0) { a.b = 0; a.bvv -= 2.5; }
      }
    }

    // 物理（細かく分けて）
    const sub = 3;
    for (let s = 0; s < sub; s++) {
      const h = dt / sub;
      for (const a of animals) a.step(h, W);
      followerAI(h);
    }
    // 合体ジャンプの着地
    if (S.combined) {
      S.combined.t += dt;
      if (L.grounded) {
        for (let i = 1; i < animals.length; i++) {
          const a = animals[i];
          a.linked = false; a.grounded = false; a.ballistic = false; a.noSide = true;
          a.vx = L.vx * 0.3; a.vy = -60;
          a.happyT = 1.6; a.giggleT = 1.2;
        }
        L.happyT = 1.6; L.giggleT = 1.2;
        setTimeout(() => animals.forEach((a, i) => A.squeak(a.sp.squeak, 2 + (i % 2))), 120);
        S.combined = null;
      }
    }
    // 光の変化のきっかけ：最初のソファの山をこえたとき
    const FM = W.firstMountain;
    if (!S.changed && FM) {
      const peakX = FM.x0 + FM.peakL;
      if ((L.x > peakX - 40 && L.y > FM.peakH - 30) || L.x > FM.x1 + 5) triggerChange(!!(S.combined && S.combined.first));
    }
    S.L = G.damp(S.L, S.changed ? G.clamp(W.firstWindow.open * 1.15, 0, 1) : 0, 2.5, dt0);
    S.flash = Math.max(0, S.flash - dt0 * 0.9);
    S.sun = 0.9 + 0.1 * Math.sin(S.t * 0.13) * Math.sin(S.t * 0.071 + 1);

    for (const a of animals) a.anim(dt);
    W.update(dt, animals);
    for (const w of W.windows) if (Math.abs(w.cx - cam.x) < 1100 || w.blowT > 0) w.update(dt, S.t, 0);
    camUpdate(dt0);
    W.generate(cam.x + 1400);
    W.cull(cam.x - 900);
    G.runJobs(3);
    updateParticles(dt);

    // 小鳥（窓が開いたあと）
    if (S.changed) {
      S.birdT -= dt0;
      if (S.birdT < 0) { A.bird(); S.birdT = 2.5 + Math.random() * 5; }
    }
  }

  function updateParticles(dt) {
    const P = parts.puff;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      const drag = Math.exp(-2.6 * dt);
      p.vx *= drag; p.vy = p.vy * drag + 6 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y < 1) { p.y = 1; p.vy = Math.abs(p.vy) * 0.2; }
      p.r += p.gr * dt * Math.exp(-p.life * 1.6);
      p.rot += p.vr * dt;
      if (p.life > p.max) P.splice(i, 1);
    }
    // 飛んでいる間の小さなけむり
    for (const a of animals) {
      if (a.puffEmit > 0) {
        a.puffEmit -= dt;
        if (Math.random() < 0.6) {
          const bp = a.buttPos();
          parts.puff.push({ x: bp[0], y: bp[1], vx: -a.vx * 0.2 - 20, vy: -a.vy * 0.1, r: a.sp.size * 0.08, gr: a.sp.size * 0.5, life: 0, max: 0.7 + Math.random() * 0.4, rot: Math.random() * 6, vr: 1, img: puffImgs[(Math.random() * 3) | 0], a: 0.45 });
        }
      }
    }
    const D = parts.dust;
    for (let i = D.length - 1; i >= 0; i--) {
      const p = D[i];
      p.t += dt;
      p.vx *= Math.exp(-2.2 * dt); p.vy = p.vy * Math.exp(-2 * dt) - 15 * dt;
      p.x += p.vx * dt; p.y = Math.max(0.3, p.y + p.vy * dt);
      if (p.t > p.life) D.splice(i, 1);
    }
    // 空中のほこり（ゆっくりただよう）
    for (const m of parts.motes) {
      m.x += (Math.sin(S.t * 0.3 + m.ph) * 1.2 + m.vx) * dt;
      m.y += (Math.cos(S.t * 0.23 + m.ph * 1.3) * 0.9 - 0.3) * dt;
      if (m.x < cam.x - 340 || m.x > cam.x + 340 || m.y < 0 || m.y > 230) Object.assign(m, newMote(false));
    }
    if (parts.puff.length > 170) parts.puff.splice(0, parts.puff.length - 170);
    if (parts.dust.length > 160) parts.dust.splice(0, parts.dust.length - 160);
  }
  function newMote(init) {
    return {
      x: cam.x + (Math.random() - 0.5) * 660, y: Math.random() * 220, z: Z0 - 60 + Math.random() * 150,
      vx: (Math.random() - 0.5) * 2, ph: Math.random() * 10, s: 0.5 + Math.random() * 0.9, init,
    };
  }
  W.dust = function (x, y, s, size) {
    const n = Math.round(4 + 8 * s);
    for (let i = 0; i < n; i++) {
      const d = i % 2 ? 1 : -1;
      parts.dust.push({ x: x + d * size * 0.2, y: y + 0.5, vx: d * (20 + Math.random() * 70 * s), vy: 8 + Math.random() * 30 * s, life: 0.6 + Math.random() * 0.5, t: 0, r: 1 + Math.random() * 2 });
    }
  };

  // ---------- 描画 ----------
  function setT(a, b, c, d, e, f) { ctx.setTransform(a * cam.dpr, b * cam.dpr, c * cam.dpr, d * cam.dpr, e * cam.dpr, f * cam.dpr); }
  function resetT() { ctx.setTransform(cam.dpr, 0, 0, cam.dpr, 0, 0); }

  function drawWall() {
    const z = ZW, k = cam.k(z);
    const yF = cam.sy(0, z);
    const yC = cam.sy(240, z);
    const sc = k / T.WALL_PPC;
    const ox = cam.sx(0, z);
    // 壁紙＋陰影＋幅木：いまの大きさに合わせた1枚（くり返し1つ分）を作り置きして、
    // 拡大なしでそのまま並べて貼る（拡大しながら塗るよりずっと軽い）。
    // 大きさが 0.3% 以上変わったら作り直す。
    // ズームの途中は、作り置きとの差が 4% までなら作り直さずに「なめらか補間なし」で少しだけ伸ばして貼る
    // （倍率がほぼ1なので見た目は同じで、なめらか補間で伸ばすより5倍ほど軽い）。差が大きくなったら作り直す。
    const d = cam.dpr, ds = sc * d;
    const near = (v) => Math.abs(v - ds) <= ds * 0.003;
    const close = (v) => Math.abs(v - ds) <= ds * 0.04;
    if (!wallCache || (!near(wallCacheS) && buildsLeft > 0 && (zoomStill >= 2 || !close(wallCacheS)))) {
      buildsLeft--;
      const tw = Math.max(1, Math.round(512 * ds)), th = Math.max(1, Math.round(480 * ds));
      if (!wallCache) wallCache = G.canvas(tw, th);
      wallCache.width = tw; wallCache.height = th;
      const wc = wallCache.getContext('2d');
      wc.imageSmoothingEnabled = true;
      wc.drawImage(wallTexImg, 0, 0, tw, th);
      wallCacheS = ds;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const tileW = 512 * sc;
    const n0 = Math.floor((0 - ox) / tileW);
    let wallTop;
    if (near(wallCacheS)) {
      // 床の線にぴったり合わせて、そのまま貼る
      const tw = wallCache.width, th = wallCache.height;
      const Y0 = Math.round(yF * d) - th;
      for (let X = Math.round((ox + n0 * tileW) * d); X < cv.width; X += tw) ctx.drawImage(wallCache, X, Y0);
      wallTop = Y0 / d;
    } else {
      const Y0 = Math.round(yC * d), Y1 = Math.round(yF * d);
      ctx.imageSmoothingEnabled = !close(wallCacheS);
      for (let n = n0; ox + n * tileW < cam.W; n++) {
        const X = Math.round((ox + n * tileW) * d), X2 = Math.round((ox + (n + 1) * tileW) * d);
        ctx.drawImage(wallCache, X, Y0, X2 - X, Y1 - Y0);
      }
      ctx.imageSmoothingEnabled = true;
      wallTop = Y0 / d;
    }
    resetT();
    // 天井
    const ceil = Math.max(yC, wallTop);
    if (ceil > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, yC));
      g.addColorStop(0, 'rgb(214,210,204)'); g.addColorStop(1, 'rgb(190,184,176)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cam.W, ceil);
      if (yC > 0) { ctx.fillStyle = 'rgb(236,232,226)'; ctx.fillRect(0, yC - 3 * k, cam.W, 3 * k); }
    }
    // 窓
    const yb = cam.sy(7, z);
    let bg = null;
    for (const w of W.windows) {
      const a = cam.sx(w.x0, z), b = cam.sx(w.x1, z);
      if (b < -50 || a > cam.W + 50) continue;
      prof('win', () => drawWindow(w));
      // 窓の下も幅木の続き、そこへ掃き出し窓のレール
      if (!bg) {
        bg = ctx.createLinearGradient(0, yb, 0, yF);
        bg.addColorStop(0, 'rgb(246,242,234)'); bg.addColorStop(0.2, 'rgb(226,220,210)'); bg.addColorStop(1, 'rgb(196,188,176)');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(a, yb, b - a, yF - yb);
      ctx.fillStyle = 'rgb(200,202,204)';
      ctx.fillRect(a, cam.sy(3, z), b - a, yF - cam.sy(3, z) + 1);
      ctx.fillStyle = 'rgb(150,152,156)';
      ctx.fillRect(a, cam.sy(1.2, z), b - a, 1.2 * k);
    }
  }

  const SKY = [[118, 170, 226], [170, 204, 236], [220, 232, 240]].map(hazed);
  const DECK = [[150, 118, 88], [176, 140, 104]].map(hazed);
  const DECK_LINE = 'rgba(' + hazed([90, 64, 44]).map(Math.round).join(',') + ',0.5)';
  // 窓の外の景色は、半分の細かさの下絵に描いておいて貼る（外はかすんでやわらかいので見た目は変わらない）。
  // 下絵は、カメラが動いたときと、1秒に20回まで（木のゆれ）だけ描き直す。
  function drawWindowView(w, a, top, b, bot, k) {
    const d = cam.dpr * 0.5;
    const cw = Math.max(1, Math.ceil((b - a) * d) + 1), ch = Math.max(1, Math.ceil((bot - top) * d) + 1);
    if (!w._vc) { w._vc = G.canvas(cw, ch); w._vx = w._vc.getContext('2d'); w._vkey = ''; }
    const c = w._vc, x = w._vx;
    const key = Math.round(a * cam.dpr * 2) + ',' + Math.round(top * cam.dpr * 2) + ',' + Math.round(cam.zoom * 4000) + ',' + cw + ',' + ch + ',' + Math.floor(S.t * 20);
    // カメラが動いているあいだは1コマおきに描き直す（外の景色の奥行きのずれは1px未満）
    const due = key !== w._vkey && (w._vskip || c.width !== cw || c.height !== ch || !w._vkey);
    w._vskip = key !== w._vkey && !due;
    if (due) {
      w._vkey = key;
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
      const base = () => x.setTransform(d, 0, 0, d, -a * d, -top * d);
      base();
      // 空（まぶしさのかすみは色に混ぜてある）
      let g = x.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, G.rgb(SKY[0])); g.addColorStop(0.55, G.rgb(SKY[1])); g.addColorStop(1, G.rgb(SKY[2]));
      x.fillStyle = g; x.fillRect(a - 2, top - 2, b - a + 4, bot - top + 4);
      const V = G.view;
      // 雲（ほとんど動かない遠さ）
      const cz = 60000;
      const cx = cam.sx(w.cx + ((S.t * 2) % 800) - 400, cz);
      x.globalAlpha = 0.85;
      x.drawImage(V.cloud, cx - 200 * k * 0.9, cam.sy(CAMH + 15000, cz) - 40 * k, 400 * k * 0.9, 160 * k * 0.9);
      x.drawImage(V.cloud, cx + 150 * k, cam.sy(CAMH + 9000, cz) - 30 * k, 300 * k * 0.6, 120 * k * 0.6);
      x.globalAlpha = 1;
      // 遠くの屋根
      const rz = ZW + 2600, rk = cam.k(rz);
      const rx = cam.sx(w.cx - 900, rz);
      x.drawImage(V.roofs, rx, cam.sy(900, rz), 1800 * rk, 900 * rk);
      // 木
      const tz = ZW + 800, tk = cam.k(tz);
      const sway = Math.sin(S.t * 0.8 + w.treeSeed) * 0.015;
      const tc = Math.cos(sway), ts = Math.sin(sway);
      const tx = cam.sx(w.cx + 60 + (w.treeSeed % 80), tz), ty = cam.sy(0, tz);
      x.setTransform(d * tc, d * ts, -d * ts, d * tc, (tx - a) * d, (ty - top) * d);
      x.drawImage(V.tree, -350 * tk * 1.1, -640 * tk * 1.1, 700 * tk * 1.1, 640 * tk * 1.1);
      base();
      // 生け垣
      const hz = ZW + 330, hk = cam.k(hz);
      const hy = cam.sy(115, hz);
      for (let X = w.x0 - 400; X < w.x1 + 400; X += 290) {
        const hx = cam.sx(X, hz);
        if (hx > b || hx + 300 * hk < a) continue;
        x.drawImage(V.hedge, hx, hy, 300 * hk, 135 * hk);
      }
      // ウッドデッキ
      const dy0 = cam.sy(0, hz), dy1 = bot + 4;
      g = x.createLinearGradient(0, dy0, 0, dy1);
      g.addColorStop(0, G.rgb(DECK[0])); g.addColorStop(1, G.rgb(DECK[1]));
      x.fillStyle = g; x.fillRect(a - 2, dy0, b - a + 4, dy1 - dy0);
      x.strokeStyle = DECK_LINE; x.lineWidth = 1;
      x.beginPath();
      for (let dd = 0; dd < 330; dd += 14) { const y = cam.sy(0, ZW + dd); x.moveTo(a - 2, y); x.lineTo(b + 2, y); }
      x.stroke();
    }
    ctx.drawImage(c, a, top, cw / d, ch / d);
  }

  function drawWindow(w) {
    const z = ZW, k = cam.k(z);
    const a = cam.sx(w.x0, z), b = cam.sx(w.x1, z);
    if (b < -50 || a > cam.W + 50) return;
    const top = cam.sy(w.h, z), bot = cam.sy(0, z);
    drawWindowView(w, a, top, b, bot, k);
    // 窓枠（アルミサッシ）
    const fr = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(cam.sx(x, z), cam.sy(y + hh, z), ww * k, hh * k); };
    const sash = 'rgb(222,222,218)', sashD = 'rgb(178,178,176)';
    fr(w.x0 - 5, 0, 5, w.h + 5, sash); fr(w.x1, 0, 5, w.h + 5, sash);
    fr(w.x0 - 5, w.h, w.w + 10, 5, sash);
    fr(w.cx - 3, 0, 6, w.h, sash); fr(w.cx + 2, 0, 1.2, w.h, sashD);
    fr(w.x0, w.h - 4, w.w, 4, sashD);
    fr(w.x0, 0, w.w, 4, sash);
    // ガラスの映りこみ
    ctx.save();
    ctx.beginPath(); ctx.rect(a, top, b - a, bot - top); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    for (const off of [30, 140]) {
      const x0 = cam.sx(w.x0 + off, z);
      ctx.moveTo(x0, bot); ctx.lineTo(x0 + 40 * k, bot); ctx.lineTo(x0 + 110 * k, top); ctx.lineTo(x0 + 70 * k, top); ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  // 床（遠近の帯で描く）
  // 帯の高さは以前と同じ 2px（ラグは縁がなめらかになるよう 1px）。
  // 帯の境目は実際の画素にそろえて、すき間やにじみが出ないようにする。
  // yFrom〜yTo を渡すと、その間（ラグや日だまりのある奥行き）だけ帯を作る。
  function floorRows(cb, yFrom, yTo, step) {
    step = step || 2;
    const f = cam.zoom * Z0, d = cam.dpr, H0 = cam.H0;
    const yW = Math.max(cam.sy(0, ZW), H0 + 2);
    let y = Math.floor(Math.max(0, yW, yFrom === undefined ? 0 : yFrom) * d) / d;
    const end = Math.min(cam.H, yTo === undefined ? cam.H : yTo);
    while (y < end) {
      let y2 = Math.min(end, Math.round((y + step) * d) / d);
      if (y2 <= y) y2 = y + 1 / d;
      cb(y, y2, f * CAMH / (y - H0), f * CAMH / (y2 - H0), f);
      y = y2;
    }
  }
  function texRow(pat, ppc, xOrig, dOrig, y, y2, za, zb, f, xa, xb) {
    const z = (za + zb) / 2;
    const va = (dOrig - za) * ppc, vb = (dOrig - zb) * ppc;
    if (vb - va < 1e-4) return;
    const a = (f / z) / ppc;
    const e = cam.W / 2 + f * (xOrig - cam.x) / z;
    const ds = (y2 - y) / (vb - va);
    setT(a, 0, 0, ds, e, y - ds * va);
    let u0 = (0 - e) / a, u1 = (cam.W - e) / a;
    if (xa !== undefined) { u0 = Math.max(u0, (xa - xOrig) * ppc); u1 = Math.min(u1, (xb - xOrig) * ppc); }
    if (u1 > u0) { ctx.fillStyle = pat; ctx.fillRect(u0, va, u1 - u0, vb - va); }
  }
  function drawFloor() {
    const ppc = T.FLOOR_PPC;
    floorRows((y, y2, za, zb, f) => texRow(floorPat, ppc, 0, ZW, y, y2, za, zb, f));
    resetT();
    const yW = cam.sy(0, ZW);
    // 壁ぎわの陰
    let g = ctx.createLinearGradient(0, yW, 0, yW + 16 * cam.k(ZW));
    g.addColorStop(0, 'rgba(40,24,12,0.35)'); g.addColorStop(1, 'rgba(40,24,12,0)');
    ctx.fillStyle = g; ctx.fillRect(0, yW, cam.W, 16 * cam.k(ZW));
    // ワックスのつや：窓の映りこみ
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const w of W.windows) {
      const a = cam.sx(w.x0, ZW), b = cam.sx(w.x1, ZW);
      if (b < 0 || a > cam.W) continue;
      const bright = w.first ? G.lerp(0.22, 0.5, S.L) : 0.5;
      const y0 = yW, y1 = cam.sy(-150, ZW);
      g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, 'rgba(255,246,226,' + (bright * 0.55).toFixed(3) + ')');
      g.addColorStop(0.5, 'rgba(255,246,226,' + (bright * 0.18).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,246,226,0)');
      ctx.fillStyle = g;
      ctx.fillRect(a + 4, y0, b - a - 8, Math.min(cam.H, y1) - y0);
    }
    ctx.restore();
    // ラグ
    for (const r of W.rugs) {
      if (!r.img) continue; // まだ作っている途中（画面に入るよりずっと先で作り終わる）
      const left = Math.min(cam.sx(r.x0, r.zn), cam.sx(r.x0, r.zf)), right = Math.max(cam.sx(r.x1, r.zn), cam.sx(r.x1, r.zf));
      if (right < 0 || left > cam.W) continue;
      if (!r.pat) r.pat = ctx.createPattern(r.img, 'no-repeat');
      floorRows((y, y2, za, zb, f) => texRow(r.pat, 3, r.x0, r.zf, y, y2, Math.min(za, r.zf), Math.max(zb, r.zn), f, r.x0, r.x1), cam.sy(0, r.zf), cam.sy(0, r.zn), 1);
    }
    resetT();
  }

  // 日だまり（窓から床へ）
  const SUN = { dx: 0.36, dy: -0.75, dz: -0.55 };
  function windowLightRange(w) {
    // 光が通る窓の横の範囲（カーテンのすき間）
    const pl = w.panels[0], pr = w.panels[1];
    const l = Math.max(w.x0, w.x(pl, pl.N - 1)), r = Math.min(w.x1, w.x(pr, pr.N - 1));
    return [l, r];
  }
  // 1フレームに1回だけ計算して使い回す（ほこりの粒ごとに計算しない）
  let lightFrame = -1;
  function winLight(w) {
    if (w._lf !== lightFrame) { w._lf = lightFrame; w._lr = windowLightRange(w); }
    return w._lr;
  }
  function drawSunPatches() {
    if (!dapplePat) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const w of W.windows) {
      const [l, r] = winLight(w);
      if (r - l < 0.5) continue;
      const a = cam.sx(w.x0 - 100, ZW), b = cam.sx(w.x1 + 200, ZW);
      if (b < 0 || a > cam.W) continue;
      const inten = (w.first ? Math.max(S.L, 0.35) : 1) * S.sun;
      const narrow = r - l < 30;
      ctx.globalAlpha = (narrow ? 0.75 : 0.55) * inten;
      const off = Math.sin(S.t * 0.5) * 4;
      // 光が床にとどく奥行きの範囲だけ
      const zFar = ZW + SUN.dz * (2 / -SUN.dy), zNear = ZW + SUN.dz * ((w.h - 2) / -SUN.dy);
      floorRows((y, y2, za, zb, f) => {
        const z = (za + zb) / 2;
        const t = (ZW - z) / -SUN.dz;
        const hy = -SUN.dy * t;
        if (hy < 2 || hy > w.h - 2) return;
        const sh = SUN.dx * t;
        texRow(dapplePat, 1.6, w.x0 + off, ZW, y, y2, za, zb, f, l + sh, r + sh);
      }, cam.sy(0, zFar) - 2, cam.sy(0, zNear) + 2);
      resetT();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // 壁ぎわの家具
  let decorSorted = [], decorN = -1, decorFirst = null;
  function drawDecor() {
    if (W.decor.length !== decorN || W.decor[0] !== decorFirst) {
      decorSorted = W.decor.slice().sort((p, q) => q.dz - p.dz);
      decorN = W.decor.length; decorFirst = W.decor[0];
    }
    const items = decorSorted;
    for (const d of items) {
      const z = ZW + d.dz, k = cam.k(z);
      const s = k / d.spr.ppc;
      const x = cam.sx(d.x, z);
      if (x > cam.W + 50 || x + (d.w + 20) * k < -50) continue;
      const y = cam.sy(d.y || 0, z);
      blitSprite(d, d.spr.img, d.spr.ox, d.spr.oy, x, y, s);
      if (d.leaves) {
        const L = d.leaves;
        const breeze = Math.sin(S.t * 0.9 + d.x) * 0.012 + d.sway * 0.06;
        ctx.save();
        ctx.translate(x + 17 * k, cam.sy(28, z));
        ctx.rotate(breeze);
        ctx.drawImage(L.img, -(L.ox + 45 * L.ppc) * s, -(L.oy - 28 * L.ppc) * s, L.img.width * s, L.img.height * s);
        ctx.restore();
      }
    }
  }

  // カーテン
  function drawCurtains(w) {
    const z = w.z, k = cam.k(z);
    const a = cam.sx(w.x0 - 60, z), b = cam.sx(w.x1 + 60, z);
    if (b < 0 || a > cam.W) return;
    const fab = [242, 226, 210];
    const topY = w.railY - 4;
    const backlitBase = w.first ? G.lerp(1, 0.55, S.L) : 0.55;
    for (const p of w.panels) {
      const N = p.N;
      const xs = [], bs = [];
      for (let i = 0; i < N; i++) { xs.push(w.x(p, i)); bs.push(p.s[i]); }
      for (let i = 0; i < N - 1; i++) {
        const x0 = xs[i], x1 = xs[i + 1];
        const gap = Math.abs(x1 - x0);
        const fold = Math.sqrt(Math.max(0, 1 - Math.pow(gap / p.maxGap, 2)));
        const mid = (x0 + x1) / 2;
        const inWin = mid > w.x0 + 2 && mid < w.x1 - 2;
        const backlit = inWin ? backlitBase : 0;
        const s0 = bs[i], s1 = bs[i + 1];
        const l0 = p.lift[i], l1 = p.lift[i + 1];
        // ひだ1つ＝丸い筒のように陰をつける
        const fx = 0.18 + 0.82 * fold;
        let col = G.mix(fab, [255, 244, 224], backlit);
        let kk = backlit ? 1.12 - 0.22 * fold : 1;
        const X0t = cam.sx(x0, z), X1t = cam.sx(x1, z);
        const X0b = cam.sx(x0 + s0, z), X1b = cam.sx(x1 + s1, z);
        const Yt = cam.sy(topY, z);
        const Yb0 = cam.sy(1 + l0, z), Yb1 = cam.sy(1 + l1, z);
        const left = Math.min(X0t, X0b, X1t, X1b), right = Math.max(X0t, X0b, X1t, X1b);
        const gr = ctx.createLinearGradient(left, 0, right, 0);
        const dark = backlit ? 0.8 : 0.72, hi = backlit ? 1.06 : 1.12;
        const lo = (p.side < 0) ? 0.35 : 0.6;
        gr.addColorStop(0, G.rgb(col, kk * G.lerp(1, dark, fx)));
        gr.addColorStop(lo, G.rgb(col, kk * G.lerp(1, hi, fx)));
        gr.addColorStop(1, G.rgb(col, kk * G.lerp(1, dark + 0.04, fx)));
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.moveTo(X0t, Yt); ctx.lineTo(X1t + 0.6, Yt);
        ctx.quadraticCurveTo(cam.sx(x1 + s1 * 0.15, z), (Yt + Yb1) / 2, X1b + 0.6, Yb1);
        ctx.quadraticCurveTo((X0b + X1b) / 2, Math.max(Yb0, Yb1) + fold * 2 * k, X0b, Yb0);
        ctx.quadraticCurveTo(cam.sx(x0 + s0 * 0.15, z), (Yt + Yb0) / 2, X0t, Yt);
        ctx.closePath();
        ctx.fill();
        void mid;
      }
      // 外側の重なり（すそのふち）
      ctx.strokeStyle = 'rgba(150,130,110,0.16)';
      ctx.lineWidth = Math.max(1, 0.5 * k);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const X = cam.sx(xs[i] + bs[i], z), Y = cam.sy(1 + p.lift[i], z);
        if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    }
    // 窓枠の影がカーテンに透ける（閉じているとき）
    if (w.first && S.L < 0.98) {
      ctx.save();
      ctx.globalAlpha = 0.12 * (1 - S.L);
      ctx.fillStyle = 'rgb(120,100,80)';
      const mx = cam.sx(w.cx - 4, z);
      ctx.fillRect(mx, cam.sy(w.h, z), 8 * k, w.h * k);
      ctx.fillRect(cam.sx(w.x0, z), cam.sy(w.h + 2, z), w.w * k, 5 * k);
      ctx.restore();
    }
    // カーテンレール
    const ry = cam.sy(w.railY + 2, z);
    const g = ctx.createLinearGradient(0, ry, 0, ry + 3 * k);
    g.addColorStop(0, 'rgb(240,238,232)'); g.addColorStop(1, 'rgb(170,166,158)');
    ctx.fillStyle = g;
    ctx.fillRect(cam.sx(w.x0 - 28, z), ry, (w.w + 56) * k, 3 * k);
  }

  // ---------- 拡大なしで貼れるように、今の大きさの絵を作り置き ----------
  // 拡大しながら描くより、そのままの大きさで貼るほうがずっと軽い。
  // ズーム中（大きさが毎フレーム変わる）は作らずにそのまま描き、落ちついたら作る。
  let zoomPrev = 0, zoomStill = 0, buildsLeft = 1;
  function zoomTick() {
    buildsLeft = 1; // 作り置きの作り直しは1フレームに1つまで（いっぺんに作ってカクつかない）
    zoomStill = Math.abs(cam.zoom - zoomPrev) < 4e-4 * cam.zoom ? zoomStill + 1 : 0;
    zoomPrev = cam.zoom;
  }
  // (ax, ay)：絵の中の足もとの点、(AX, AY)：それが画面のどこに来るか、s：絵1pxが画面で何px か
  function blitSprite(h, img, ax, ay, AX, AY, s) {
    const d = cam.dpr, need = s * d;
    const have = h._pc && h._pi === img, r = have ? need / h._ps : 0;
    if (!(have && Math.abs(r - 1) <= 0.003)) {
      const close = have && Math.abs(r - 1) <= 0.04;
      if (buildsLeft <= 0 || (zoomStill < 2 && close)) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (close) {
          // ズームの途中：作り置きを「なめらか補間なし」で少しだけ伸ばして貼る（壁と同じ）
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(h._pc, Math.round(AX * d - ax * need), Math.round(AY * d - ay * need), Math.round(h._pc.width * r), Math.round(h._pc.height * r));
          ctx.imageSmoothingEnabled = true;
        } else ctx.drawImage(img, (AX - ax * s) * d, (AY - ay * s) * d, img.width * need, img.height * need);
        resetT();
        return;
      }
      buildsLeft--;
      const W2 = Math.max(1, Math.round(img.width * need)), H2 = Math.max(1, Math.round(img.height * need));
      if (!h._pc) h._pc = G.canvas(W2, H2);
      const c = h._pc;
      c.width = W2; c.height = H2; h._pi = img; h._ps = need;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = true;
      x.drawImage(img, 0, 0, W2, H2);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(h._pc, Math.round(AX * d - ax * h._ps), Math.round(AY * d - ay * h._ps));
    resetT();
  }

  // 障害物（へこみつき）
  function drawObstacle(o) {
    const k = cam.k(Z0);
    const spr = o.spr, img = spr.img;
    const s = k / spr.ppc;
    const ox = cam.sx(o.x0, Z0) - spr.ox * s, fy = cam.sy(0, Z0);
    if (ox > cam.W || ox + img.width * s < 0) return;
    const oy = fy - spr.oy * s;
    if (Math.abs(o.dent) < 0.25) {
      blitSprite(o, img, spr.ox, spr.oy, cam.sx(o.x0, Z0), fy, s);
      return;
    }
    const cw = o.w > 120 ? 10 : 6;
    const wdt = o.bigSoft ? 20 : 16;
    for (let c = 0; c < img.width; c += cw) {
      const lx = (c + cw / 2 - spr.ox) / spr.ppc;
      const top = Math.max(8, o.top(lx));
      const d = (lx + o.x0 - o.dentX) / wdt;
      const dh = o.dent * Math.exp(-d * d);
      const q = 1 - dh / (top + 6);
      const w = Math.min(cw, img.width - c);
      ctx.drawImage(img, c, 0, w, img.height, ox + c * s, fy - spr.oy * s * q, w * s + 0.6, img.height * s * q);
    }
  }

  function drawParticles() {
    const k = cam.k(Z0);
    // 重ねたキャンバスがあれば、そこへ半分の細かさで。なければメインへ
    let c = ctx, s = cam.dpr;
    if (lay && lay.puff) {
      c = lay.puffCtx; s = lay.puff.width / cam.W;
      if (puffDirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lay.puff.width, lay.puff.height); puffDirty = false; }
      if (!parts.puff.length && !parts.dust.length) return;
      puffDirty = true;
    }
    for (const p of parts.puff) {
      const t = p.life / p.max;
      const a = p.a * (t < 0.1 ? t / 0.1 : 1) * Math.pow(1 - t, 1.4);
      if (a <= 0.01) continue;
      const sx = cam.sx(p.x, Z0), sy = cam.sy(p.y, Z0), r = p.r * k;
      if (sx + r < 0 || sx - r > cam.W || sy + r < 0 || sy - r > cam.H) continue;
      const cs = Math.cos(p.rot) * s, sn = Math.sin(p.rot) * s;
      c.globalAlpha = a;
      c.setTransform(cs, sn, -sn, cs, sx * s, sy * s);
      c.drawImage(p.img, -r, -r, r * 2, r * 2);
    }
    c.setTransform(s, 0, 0, s, 0, 0);
    for (const p of parts.dust) {
      const t = p.t / p.life;
      c.globalAlpha = 0.45 * (1 - t);
      const r = p.r * k * (1 + t);
      c.drawImage(dustDot, cam.sx(p.x, Z0) - r, cam.sy(p.y, Z0) - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
    if (c === ctx) resetT();
  }

  // 光の柱（窓から床へ）
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }
  function moteLit(m) {
    for (const w of W.windows) {
      const [l, r] = winLight(w);
      if (r - l < 0.5) continue;
      const t = (ZW - m.z) / -SUN.dz;
      if (t < 0) continue;
      const wy = m.y + -SUN.dy * t, wx = m.x - SUN.dx * t;
      if (wy > 0 && wy < w.h && wx > l && wx < r) return w.first ? Math.max(S.L, 0.4) : 1;
    }
    return 0;
  }
  function drawMotes() {
    // 重ねたキャンバス（足し算の合成）へ。なければメインに足し算で
    const c = lay ? lay.fxCtx : ctx;
    c.save();
    if (lay) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lay.fx.width, lay.fx.height); c.setTransform(cam.dpr, 0, 0, cam.dpr, 0, 0); } else c.globalCompositeOperation = 'lighter';
    for (const m of parts.motes) {
      const lit = moteLit(m);
      const a = 0.04 + lit * 0.55 * (0.6 + 0.4 * Math.sin(S.t * 2 + m.ph * 5));
      if (a < 0.03) continue;
      const k = cam.k(m.z);
      const r = (0.25 + m.s * 0.25) * k * (lit ? 1.6 : 1);
      const X = cam.sx(m.x, m.z), Y = cam.sy(m.y, m.z);
      if (X < -r || X > cam.W + r || Y < -r || Y > cam.H + r) continue;
      c.globalAlpha = a;
      c.drawImage(glowDot, X - r, Y - r, r * 2, r * 2);
    }
    c.restore();
  }

  // 部屋全体の明るさ（暗い朝 → 光いっぱい）
  // 光は、画面の1/4の大きさの2枚の下絵にまとめて描き、最後にそれぞれ1回ずつ重ねる。
  //  ・かげの下絵（かけ算）：部屋の明るさ＋窓のまわり＋日だまり＋周辺減光
  //  ・ひかりの下絵（スクリーン）：まぶしさ＋窓のにじみ＋光の柱
  // （以前は全画面の重ね塗りを4〜5回と、光の柱を4枚、別々にしていた）
  let lightCv = null, lightCtx = null, glowCv = null, glowCtx = null;
  function drawLighting() {
    const L = S.L;
    const fw = W.firstWindow;
    const cx = cam.sx(fw.cx, ZW), cy = cam.sy(100, ZW);
    const R = Math.max(cam.W, cam.H) * 0.95;
    const q = 0.25;
    const lw = Math.ceil(cam.W * q), lh = Math.ceil(cam.H * q);
    if (!lightCv || lightCv.width !== lw || lightCv.height !== lh) {
      lightCv = lay ? lay.light : G.canvas(lw, lh); lightCv.width = lw; lightCv.height = lh; lightCtx = lightCv.getContext('2d');
      glowCv = lay ? lay.glow : G.canvas(lw, lh); glowCv.width = lw; glowCv.height = lh; glowCtx = glowCv.getContext('2d');
    }
    // --- かげの下絵 ---
    const lc = lightCtx;
    lc.setTransform(q, 0, 0, q, 0, 0);
    lc.globalCompositeOperation = 'source-over';
    const dim = G.mix([92, 102, 138], [250, 246, 238], L);
    lc.fillStyle = G.rgb(dim);
    lc.fillRect(0, 0, cam.W, cam.H);
    lc.globalCompositeOperation = 'lighter';
    const add = (k) => [(255 - dim[0]) * k, (250 - dim[1]) * k, (240 - dim[2]) * k];
    for (const w of W.windows) {
      const amt = w.first ? 1 - L : 0;
      if (amt > 0.01) {
        const wx = cam.sx(w.cx, ZW), wy = cam.sy(140, ZW);
        const rw = w.w * cam.k(ZW) * 0.95, rh = 125 * cam.k(ZW);
        if (wx + rw * 1.6 > 0 && wx - rw * 1.6 < cam.W) {
          lc.save();
          lc.translate(wx, wy); lc.scale(1, rh / rw);
          const g = lc.createRadialGradient(0, 0, 0, 0, 0, rw * 1.5);
          g.addColorStop(0, G.rgba(add(0.95 * amt), 1));
          g.addColorStop(0.45, G.rgba(add(0.7 * amt), 1));
          g.addColorStop(1, G.rgba(add(0), 1));
          lc.fillStyle = g;
          lc.fillRect(-rw * 1.6, -rw * 1.6, rw * 3.2, rw * 3.2);
          lc.restore();
        }
      }
      // 日だまり（床と、その上の通り道）
      const [l, r] = winLight(w);
      if (r - l > 0.5) {
        const t1 = 4 / -SUN.dy, t2 = (w.h - 4) / -SUN.dy;
        const pt = (x, t) => [cam.sx(x + SUN.dx * t, ZW + SUN.dz * t), cam.sy(0, ZW + SUN.dz * t)];
        const a1 = pt(l, t1), b1 = pt(r, t1), b2 = pt(r, t2), a2 = pt(l, t2);
        const inten = (w.first ? Math.max(L, 0.6) : 1) * S.sun;
        lc.fillStyle = G.rgba([150 * inten, 110 * inten, 60 * inten], 1);
        lc.beginPath(); lc.moveTo(a1[0], a1[1]); lc.lineTo(b1[0], b1[1]); lc.lineTo(b2[0], b2[1]); lc.lineTo(a2[0], a2[1]); lc.closePath(); lc.fill();
      }
    }
    // 周辺減光（以前は最後に全画面へ塗っていたもの）
    const va = 0.32 - 0.12 * L;
    const vg = lc.createRadialGradient(cam.W / 2, cam.H * 0.55, Math.min(cam.W, cam.H) * 0.45, cam.W / 2, cam.H * 0.55, Math.max(cam.W, cam.H) * 0.78);
    vg.addColorStop(0, 'rgba(20,14,10,0)');
    vg.addColorStop(1, 'rgba(20,14,10,' + va.toFixed(3) + ')');
    lc.globalCompositeOperation = 'source-over';
    lc.fillStyle = vg;
    lc.fillRect(0, 0, cam.W, cam.H);

    // --- ひかりの下絵（黒の上に、光だけをスクリーンで重ねる） ---
    const gc = glowCtx;
    gc.setTransform(q, 0, 0, q, 0, 0);
    gc.globalCompositeOperation = 'source-over';
    gc.globalAlpha = 1;
    gc.fillStyle = '#000';
    gc.fillRect(0, 0, cam.W, cam.H);
    gc.globalCompositeOperation = 'screen';
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    const box = (x0, y0, x1, y1) => { bx0 = Math.min(bx0, x0); by0 = Math.min(by0, y0); bx1 = Math.max(bx1, x1); by1 = Math.max(by1, y1); };
    // 光があふれた瞬間のまぶしさ（明るくなってからは、ほんのりずっと）
    if (S.flash > 0 || L > 0.01) {
      const f = S.flash;
      const a = 0.32 * f * f + 0.06 * L * S.sun;
      const gg = gc.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9);
      gg.addColorStop(0, 'rgba(255,240,206,' + a.toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(255,240,206,' + (a * 0.25).toFixed(3) + ')');
      gc.fillStyle = gg;
      gc.fillRect(0, 0, cam.W, cam.H);
      box(0, 0, cam.W, cam.H);
    }
    // 窓まわりのにじみ
    for (const w of W.windows) {
      const x = cam.sx(w.cx, ZW), y = cam.sy(100, ZW), rr = w.w * cam.k(ZW) * 0.75;
      if (x + rr < 0 || x - rr > cam.W) continue;
      const amt = w.first ? 0.26 - 0.06 * L : 0.2;
      const gg = gc.createRadialGradient(x, y, 0, x, y, rr);
      gg.addColorStop(0, 'rgba(255,246,228,' + (amt * S.sun).toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(255,246,228,0)');
      gc.fillStyle = gg;
      gc.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      box(x - rr, y - rr, x + rr, y + rr);
    }
    // 光の柱（窓から床へ）。部屋の暗さの分だけ控えめに（以前は暗さのかけ算の下に描いていた）
    for (const w of W.windows) {
      const [l, r] = winLight(w);
      if (r - l < 0.5) continue;
      const inten = (w.first ? Math.max(L, 0.5) : 1) * S.sun * G.lerp(0.45, 0.95, L);
      const P = (x, y, z) => [cam.sx(x, z), cam.sy(y, z)];
      const tTop = w.h / -SUN.dy, zf = ZW - tTop * -SUN.dz;
      const pts = [P(l, 0, ZW), P(r, 0, ZW), P(l, w.h, ZW), P(r, w.h, ZW), P(l + SUN.dx * tTop, 0, zf), P(r + SUN.dx * tTop, 0, zf)];
      if (pts.every((p) => p[0] < -100) || pts.every((p) => p[0] > cam.W + 100)) continue;
      const hp = hull(pts);
      const c0 = P((l + r) / 2, w.h * 0.8, ZW), c1 = P((l + r) / 2 + SUN.dx * tTop * 0.8, 0, zf + 20);
      const g = gc.createLinearGradient(c0[0], c0[1], c1[0], c1[1]);
      const narrow = r - l < 30;
      const A0 = (narrow ? 0.2 : 0.1) * inten;
      g.addColorStop(0, 'rgba(255,236,190,' + A0.toFixed(3) + ')');
      g.addColorStop(0.65, 'rgba(255,236,190,' + (A0 * 0.4).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,236,190,0)');
      gc.fillStyle = g;
      // ふちをぼかすため、少しずつ細くして重ねる
      const cxh = hp.reduce((s2, p) => s2 + p[0], 0) / hp.length, cyh = hp.reduce((s2, p) => s2 + p[1], 0) / hp.length;
      for (let k2 = 0; k2 < 4; k2++) {
        const sc = 1 - k2 * 0.07;
        gc.globalAlpha = 0.25;
        gc.beginPath();
        hp.forEach((p, i) => { const X = cxh + (p[0] - cxh) * sc, Y = cyh + (p[1] - cyh) * (1 - k2 * 0.02); if (i) gc.lineTo(X, Y); else gc.moveTo(X, Y); });
        gc.closePath();
        gc.fill();
      }
      gc.globalAlpha = 1;
      for (const p of hp) box(p[0], p[1], p[0], p[1]);
    }
    // 周辺減光は光にもかかる
    if (bx1 > bx0) {
      const vm = gc.createRadialGradient(cam.W / 2, cam.H * 0.55, Math.min(cam.W, cam.H) * 0.45, cam.W / 2, cam.H * 0.55, Math.max(cam.W, cam.H) * 0.78);
      const e = Math.round(255 * (1 - va));
      vm.addColorStop(0, '#fff');
      vm.addColorStop(1, 'rgb(' + e + ',' + e + ',' + e + ')');
      gc.globalCompositeOperation = 'multiply';
      gc.fillStyle = vm;
      gc.fillRect(0, 0, cam.W, cam.H);
    }
    // 重ねたキャンバスなら、ここまでで終わり（ブラウザが合成する）
    if (lay) return;
    // --- 画面へ：かけ算1回、スクリーン1回（光のあるところだけ） ---
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(lightCv, 0, 0, lw / q, lh / q);
    if (bx1 > bx0) {
      const x0 = Math.max(0, Math.floor(bx0 * q) - 2), y0 = Math.max(0, Math.floor(by0 * q) - 2);
      const x1 = Math.min(lw, Math.ceil(bx1 * q) + 2), y1 = Math.min(lh, Math.ceil(by1 * q) + 2);
      if (x1 > x0 && y1 > y0) {
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(glowCv, x0, y0, x1 - x0, y1 - y0, x0 / q, y0 / q, (x1 - x0) / q, (y1 - y0) / q);
      }
    }
    ctx.restore();
  }

  // 指のヒント
  function drawHand() {
    const D = S.demo;
    let ctx = G.ctxMain;
    if (lay) {
      // 手は一番上の層に。出ていないときは層ごと消しておく
      if (!D) { if (lay.handOn) { lay.handCtx.setTransform(1, 0, 0, 1, 0, 0); lay.handCtx.clearRect(0, 0, lay.hand.width, lay.hand.height); lay.hand.style.display = 'none'; lay.handOn = false; } return; }
      if (!lay.handOn) { lay.hand.style.display = ''; lay.handOn = true; }
      ctx = lay.handCtx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, lay.hand.width, lay.hand.height);
      ctx.setTransform(cam.dpr, 0, 0, cam.dpr, 0, 0);
    }
    if (!D) return;
    const L = animals[0];
    const bc = L.bellyCenter();
    const tx = cam.sx(bc[0], Z0), ty = cam.sy(bc[1], Z0);
    let ox = 0, oy = 0, a = 1, press = 0;
    if (D.phase === 'in') { const t = G.easeOut(D.t / 0.7); ox = (1 - t) * 120; oy = (1 - t) * 160; a = t; }
    else if (D.phase === 'press') press = Math.min(1, D.t / 0.12);
    else if (D.phase === 'up') { press = 1 - D.t / 0.25; oy = -D.t * 40; }
    else if (D.phase === 'out') { ox = D.t * 60; oy = -10 + D.t * 120; a = 1 - D.t / 0.6; }
    const s = Math.max(46, Math.min(cam.W, cam.H) * 0.085) / 60;
    // 押している波紋
    if (D.phase === 'press' || D.phase === 'up') {
      ctx.save();
      for (const r0 of D.rip) {
        const t = (D.phase === 'press' ? D.t : D.hold + D.t) - r0;
        if (t < 0 || t > 1) continue;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - t)).toFixed(3) + ')';
        ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath(); ctx.arc(tx, ty, 8 + t * 46 * s, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, a) * 0.95;
    ctx.translate(tx + ox, ty + oy + press * 3);
    ctx.scale(s * (1 - press * 0.05), s * (1 - press * 0.05));
    ctx.rotate(-0.35);
    // 影
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(6, 52, 22, 30, 0, 0, Math.PI * 2); ctx.fill();
    // 手（人さし指をのばした手）
    ctx.fillStyle = 'rgb(255,250,246)';
    ctx.strokeStyle = 'rgba(120,100,90,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.quadraticCurveTo(-7, -6, 0, -6);
    ctx.quadraticCurveTo(7, -6, 7, 0);
    ctx.lineTo(8, 26);
    ctx.quadraticCurveTo(14, 20, 20, 26);
    ctx.quadraticCurveTo(26, 22, 30, 30);
    ctx.quadraticCurveTo(36, 28, 38, 38);
    ctx.lineTo(38, 62);
    ctx.quadraticCurveTo(36, 84, 14, 86);
    ctx.quadraticCurveTo(-12, 86, -18, 66);
    ctx.lineTo(-26, 46);
    ctx.quadraticCurveTo(-30, 36, -22, 34);
    ctx.quadraticCurveTo(-15, 34, -9, 44);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,130,120,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(20, 28); ctx.lineTo(20, 40); ctx.moveTo(30, 33); ctx.lineTo(30, 44); ctx.stroke();
    ctx.fillStyle = 'rgba(240,200,200,0.7)';
    ctx.beginPath(); ctx.ellipse(0, -1, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const PROF = {};
  function prof(name, fn) {
    if (!G.debug || !G.debug.prof) { fn(); return; }
    const fl = () => { if (!G.debug.flush) return; ctx.getImageData(0, 0, 1, 1); if (lay) for (const k of ['puff', 'light', 'glow', 'fx']) if (lay[k] && lay[k].width) lay[k].getContext('2d').getImageData(0, 0, 1, 1); };
    fl(); const t0 = performance.now(); fn(); fl(); PROF[name] = (PROF[name] || 0) * 0.95 + (performance.now() - t0) * 0.05;
  }
  function render() {
    lightFrame++;
    zoomTick();
    resetT();
    // 下地の全画面塗りはしない（天井・壁・床で画面がすき間なく埋まる）
    prof('wall', drawWall);
    prof('floor', drawFloor);
    prof('sun', drawSunPatches);
    resetT();
    // 壁ぎわ（カーテン・家具）
    prof('curtain', () => { for (const w of W.windows) drawCurtains(w); });
    prof('decor', drawDecor);
    // 通り道
    prof('obs', () => { for (const o of W.obs) drawObstacle(o); });
    prof('animals', () => {
      for (const a of animals) a.drawShadow(ctx, cam, W);
      const order = animals.slice().sort((p, q) => p.x - q.x);
      for (const a of order) a.draw(ctx, cam);
    });
    prof('parts', drawParticles);
    prof('light', drawLighting);
    prof('motes', drawMotes);
    drawHand();
  }

  // ---------- ループ ----------
  // 長いあいだ誰も触らず、だれも跳ねていない静かなときは、1コマおきに描く（30コマ/秒）。
  // 呼吸やカーテンのゆれは続くので、世界は止まらない。電池と熱をおさえて、あとで遅くならないように。
  function isQuiet() {
    if (Q.full) return false;
    if (S.idle < 8 || S.demo || S.charging || S.combined || S.pumpWait > 0 || S.flash > 0 || S.slow > 0 || pointers.size) return false;
    if (parts.puff.length || parts.dust.length) return false;
    for (const a of animals) if (!a.grounded || a.thrustT > 0 || a.deflateT > 0 || a.linked) return false;
    for (const w of W.windows) if (w.blowT > 0) return false;
    return Math.abs(cam.x - targetCamX()) < 2;
  }
  let last = performance.now(), skipped = false, wasQuiet = true;
  function frame(now) {
    requestAnimationFrame(frame);
    const quiet = isQuiet();
    if (quiet && !skipped) { skipped = true; return; }
    skipped = false;
    const iv = now - last;
    if (!quiet && !wasQuiet) watchSpeed(iv);
    wasQuiet = quiet;
    last = now;
    update(iv / 1000);
    render();
  }
  setup();
  requestAnimationFrame((t) => { last = t; frame(t); });
  // テスト用のつまみ
  G.debug = {
    S, cam, Q, parts, animals: () => animals, W, release, startCharge, pointers, triggerChange, PROF, prof: false, isQuiet,
    step(n, dt) { for (let i = 0; i < n; i++) update(dt || 1 / 60); },
    down(id, x, y) { onDown({ preventDefault() {}, pointerId: id, clientX: x, clientY: y }); },
    up(id) { onUp({ pointerId: id }); },
    render,
  };
})(window.G);
