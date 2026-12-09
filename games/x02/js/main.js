/* ひと蹴りキックボード — 本体（時間のルール・カメラ・入力・描画の順番） */
'use strict';
(function () {
  const KB = window.KB;
  const { M, C, V } = KB;
  const G = KB.Girl;
  const D = KB.Ducks;
  const F = KB.FX;
  const S = KB.Scene;
  const Au = KB.Audio;

  const TS_MIN = 0.03;
  const TS_MAX = 2.2;

  const canvas = document.getElementById('stage');
  const g = canvas.getContext('2d', { alpha: false });

  const st = {
    worldTime: 0,
    ts: 1,
    dayPhase: 0,
    cloudShift: 0,
    cloudDim: 0,
    wind: -50,
    mode: 'intro',
    introT: 0,
    introHold: 1.5,
    introPan: 2.8,
    introFast: false,
    gustT: 0,
    gustLeaves: [],
    gustReset: false,
    idle: 0,
    rideT: 0,
    everTapped: false,
    autoT: 0,
    lookTarget: null,
    girlShade: 0,
    frozenFrom: 1,
    run: 0,
    cam: { x: 0, y: 0, zoom: 1, tilt: 0 },
  };
  KB.st = st;

  // ------------------------------------------------------------------
  // 画面サイズ
  // ------------------------------------------------------------------
  let vignette = null;
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    V.layout(w, h);
    canvas.width = V.W;
    canvas.height = V.H;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    vignette = null;
  }
  window.addEventListener('resize', resize);

  // ------------------------------------------------------------------
  // はじまり・やりなおし
  // ------------------------------------------------------------------
  function resetWorld() {
    st.worldTime = 0;
    st.ts = 1;
    st.cloudShift = 0;
    G.reset(C.X_START);
    D.reset();
    F.reset();
    S.resetDynamic();
    st.splashed = false;
    st.rideT = 0;
    st.idle = 0;
    st.autoT = 0;
  }

  function pondView() {
    return { x: 5900, y: C.DROP - C.CAM_H, zoom: 0.86, tilt: 140, frac: 0.5 };
  }
  function girlView() {
    const pb = M.smooth(3650, 4750, G.x);
    const zoom = M.lerp(1, V.portrait ? 0.9 : 0.86, pb);
    const tilt = M.lerp(0, V.portrait ? 90 : 140, pb);
    const frac = M.lerp(V.portrait ? 0.3 : 0.34, V.portrait ? 0.24 : 0.27, pb);
    return { x: G.x + ((0.5 - frac) * V.W) / (V.S * zoom), y: C.ground(G.x, 1) - C.CAM_H, zoom, tilt };
  }

  function startIntro(hold) {
    st.mode = 'intro';
    st.introT = 0;
    st.introHold = hold;
    st.introFast = false;
    const pv = pondView();
    st.cam = { x: pv.x, y: pv.y, zoom: pv.zoom, tilt: pv.tilt };
  }

  // ------------------------------------------------------------------
  // 入力（タップ＝ひと蹴り、ドラッグ＝つづけて蹴る）
  // ------------------------------------------------------------------
  const pointers = new Map();
  function userKick(strength) {
    st.idle = 0;
    st.autoT = 0;
    st.everTapped = true;
    if (st.mode === 'intro') {
      st.introFast = true;
      return;
    }
    if (st.mode !== 'ride') return;
    G.requestKick(strength, false);
    if (navigator.vibrate) {
      try {
        navigator.vibrate(8);
      } catch (e) {
        /* 無視 */
      }
    }
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    Au.init();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* 無視 */
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, acc: 0, t: performance.now() });
    userKick(1);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    const now = performance.now();
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const dtm = Math.max(1, now - p.t);
    p.acc += Math.abs(dx) + Math.abs(dy) * 0.6;
    const speed = (Math.hypot(dx, dy) / dtm) * 1000;
    p.x = e.clientX;
    p.y = e.clientY;
    p.t = now;
    if (p.acc > 70) {
      p.acc = 0;
      userKick(M.clamp(0.8 + speed / 1800, 0.8, 1.5));
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });

  // ------------------------------------------------------------------
  // 更新
  // ------------------------------------------------------------------
  function update(dt) {
    // 自動で蹴る（ずっと触らないときは、女の子が自分でゆっくり蹴りはじめる）
    if (st.mode === 'ride') {
      st.rideT += dt;
      st.idle += dt;
      const thr = D.ev && !D.done ? 8 : st.everTapped ? 6 : 3.2;
      if (st.idle > thr) {
        st.autoT -= dt;
        if (st.autoT <= 0) {
          G.requestKick(0.85, true);
          st.autoT = 0.74;
        }
      }
    }

    G.update(dt, st);
    for (const ev of G.consumeEvents()) {
      if (ev.type === 'plant') Au.kick(ev.s);
      else if (ev.type === 'joint') Au.joint(G.v / C.vref(G.x));
    }

    // 時間の速さ ＝ 女の子の動き
    let target;
    if (st.mode === 'intro') target = 1;
    else if (G.x >= C.X_MAX - 1) target = G.kick ? 0.9 : TS_MIN; // 道のおわりでは足の動きだけで
    else target = M.clamp(Math.pow(G.v / C.vref(G.x), 1.3), TS_MIN, TS_MAX);
    const tau = target > st.ts ? 0.08 : st.mode === 'ride' && st.rideT < 2 ? 0.5 : 0.22;
    const prev = st.ts;
    st.ts += (target - st.ts) * (1 - Math.exp(-dt / tau));
    // 止まった瞬間・動き出した瞬間の気配
    if (st.ts > 0.5) st.frozenFrom = Math.max(st.frozenFrom, st.ts);
    if (prev >= 0.14 && st.ts < 0.14 && st.frozenFrom > 0.5 && st.mode === 'ride') {
      Au.whoosh(true);
      Au.chime();
      st.frozenFrom = 0;
    }
    if (prev < 0.35 && st.ts >= 0.35 && st.mode === 'ride') Au.whoosh(false);

    const dtw = dt * st.ts;
    st.worldTime += dtw;
    st.dayPhase = M.smooth(4, 60, st.worldTime);
    st.cloudShift += 900 * dtw;
    st.cloudDim = M.smooth(0.15, 0.75, 0.5 + 0.5 * M.noise(st.worldTime * 0.07 + 11.3)) * 0.5;

    F.update(dtw, st);
    D.update(dtw, st);

    if (st.mode === 'ride' && G.x > C.TRIG_X && !D.ev) D.trigger();

    // 落ち葉の山をけちらす
    const vr = G.v / C.vref(G.x);
    if (G.v > 20) {
      let kicked = 0;
      for (const p of S.piles) {
        if (Math.abs(p.x - G.x) > 260) continue;
        for (const l of p.leaves) {
          if (!l.on) continue;
          const dx = l.x - G.x;
          if (dx > -70 && dx < 70 && Math.random() < 0.5 + vr * 0.5) {
            l.on = false;
            F.kickLeaf(l, vr);
            kicked++;
          }
        }
      }
      if (kicked > 0) Au.crunch(Math.min(1.2, 0.3 + kicked * 0.08));
      // 水たまり
      const pd = S.puddle;
      for (const wx of [G.x - 50, G.x + 52]) {
        if (Math.abs(wx - pd.x) < pd.rx * 0.85) {
          const n = Math.min(8, Math.floor(G.v * dt * 0.35 + Math.random()));
          if (n > 0) F.splash(wx - 10, C.ground(wx, 1) - 2, 1.0, n, 260 + G.v * 0.9, 1.0, -G.v * 0.35);
          if (Math.random() < dt * 14) F.puddleRipple((wx - pd.x) / pd.rx, 1);
          if (!st.splashed) {
            st.splashed = true;
            Au.splash(0.5, -0.2);
          }
        }
      }
    }
    if (Math.abs(G.x - S.puddle.x) > 400) st.splashed = false;

    // 遠くの小鳥
    if (Math.random() < dtw * 0.45) Au.chirp(0.55 + 0.45 * Math.min(1.3, st.ts));

    // 木陰
    let shade = 0;
    for (const t of S.trees) {
      const sh = t.shadow;
      if (!sh || Math.abs(sh.x - G.x) > sh.rx + 100) continue;
      const sway = Math.sin(st.worldTime * 0.9 + t.seed) * 14;
      const dx = (G.x - sh.x - sway) / sh.rx;
      const dz = (1 - sh.z) / sh.rz;
      const d = dx * dx + dz * dz;
      shade = Math.max(shade, 1 - M.smooth(0.35, 1, d));
    }
    shade *= 0.75 + 0.25 * M.noise(G.x / 45);
    st.girlShade = M.lerp(st.girlShade, shade, Math.min(1, dt * 8));

    // 視線：ゆっくりの時は目の前の葉、アヒルが飛んだら空
    st.lookTarget = null;
    if (G.headScreen) {
      const hx = G.headScreen[0];
      const hy = G.headScreen[1];
      let best = null;
      let bd = 1e9;
      if (D.ev && !D.done) {
        let sx = 0;
        let sy = 0;
        let n = 0;
        for (const d of D.list) {
          if (d.state === 'fly' || d.state === 'alert') {
            sx += d.sx;
            sy += d.sy;
            n++;
          }
        }
        if (n) best = [sx / n - hx, sy / n - hy];
      }
      if (!best && st.ts < 0.4) {
        for (const l of F.leaves) {
          if (l.ground || l.z > 1.2) continue;
          const px = V.sx(l.x, l.z);
          const py = V.sy(l.y, l.z);
          const dx = px - hx;
          const dy = py - hy;
          if (dx < -40 * V.S) continue;
          const d = Math.hypot(dx, dy);
          if (d < bd && d < 520 * V.S) {
            bd = d;
            best = [dx, dy];
          }
        }
      }
      if (best) {
        const L = Math.hypot(best[0], best[1]) || 1;
        st.lookTarget = [M.clamp(best[0] / L, -0.6, 1), M.clamp(best[1] / L, -1, 1)];
      }
    }

    // 池の水音・羽音
    const nearPond = M.smooth(3800, 4800, G.x);
    Au.frame(st, vr, D.flapLevel(), nearPond);

    // カメラ
    updateCamera(dt);

    // 終わり → 風がひと吹きして坂の上へ
    if (st.mode === 'ride' && D.done) startGust();
    if (st.mode === 'gust') updateGust(dt);
  }

  function updateCamera(dt) {
    const cam = st.cam;
    if (st.mode === 'intro') {
      st.introT += dt * (st.introFast ? 4 : 1);
      const pv = pondView();
      const gv = girlView();
      const t = M.clamp((st.introT - st.introHold) / st.introPan, 0, 1);
      const e = M.easeInOut(t);
      cam.x = M.lerp(pv.x, gv.x, e);
      cam.y = M.lerp(pv.y, gv.y, e);
      cam.zoom = M.lerp(pv.zoom, gv.zoom, e);
      cam.tilt = M.lerp(pv.tilt, gv.tilt, e);
      if (t >= 1) {
        st.mode = 'ride';
        st.rideT = 0;
        st.idle = 0;
      }
    } else if (st.mode === 'ride') {
      const gv = girlView();
      const k = 1 - Math.exp(-dt / 0.25);
      cam.x = M.lerp(cam.x, gv.x, Math.min(1, k * 2.5));
      cam.y = M.lerp(cam.y, gv.y, k);
      cam.zoom = M.lerp(cam.zoom, gv.zoom, k * 0.5);
      cam.tilt = M.lerp(cam.tilt, gv.tilt, k * 0.5);
    }
    V.camX = cam.x;
    V.camY = cam.y;
    V.zoom = cam.zoom;
    V.tilt = cam.tilt;
    V.updateHorizon();
  }

  // ------------------------------------------------------------------
  // 風のひと吹き（場面がわり）
  // ------------------------------------------------------------------
  function startGust() {
    st.mode = 'gust';
    st.gustT = 0;
    st.gustReset = false;
    st.gustLeaves = [];
    const n = 190;
    for (let i = 0; i < n; i++) {
      const tx = (-0.25 + Math.random() * 1.5) * V.W;
      const x0 = V.W * (1.1 + Math.random() * 1.4);
      st.gustLeaves.push({
        x0,
        vx: -(x0 - tx) / 1.25,
        y: (-0.15 + Math.random() * 1.3) * V.H,
        vy: (Math.random() - 0.3) * V.H * 0.15,
        s: V.H * (0.09 + Math.random() * 0.14),
        rot: Math.random() * 6.28,
        rs: (Math.random() - 0.5) * 7,
        fl: Math.random() * 6.28,
        fs: 3 + Math.random() * 6,
        li: (Math.random() * 10) | 0,
      });
    }
    Au.gust();
  }
  function updateGust(dt) {
    st.gustT += dt;
    if (!st.gustReset && st.gustT > 1.25) {
      st.gustReset = true;
      st.run++;
      resetWorld();
      st.mode = 'gust';
      const pv = pondView();
      st.cam = { x: pv.x, y: pv.y, zoom: pv.zoom, tilt: pv.tilt };
    }
    if (st.gustT > 2.7) {
      startIntro(0.9);
    }
  }
  function drawGust() {
    const t = st.gustT;
    const A = KB.A;
    const a = Math.max(0, 1 - Math.abs(t - 1.25) / 1.0);
    g.fillStyle = `rgba(250,226,160,${a * 0.75})`;
    g.fillRect(0, 0, V.W, V.H);
    for (const l of st.gustLeaves) {
      const x = l.x0 + l.vx * t;
      const y = l.y + l.vy * t + Math.sin(t * 3 + l.rot) * V.H * 0.03;
      if (x < -l.s || x > V.W + l.s) continue;
      const lf = A.leaves[l.li];
      const c = Math.cos(l.fl + l.fs * t);
      g.save();
      g.translate(x, y);
      g.rotate(l.rot + l.rs * t);
      g.scale(0.15 + 0.85 * Math.abs(c), 1);
      g.drawImage(c < 0 ? lf.blurBack : lf.blur, -l.s / 2, -l.s / 2, l.s, l.s);
      g.restore();
    }
  }

  // ------------------------------------------------------------------
  // 描画
  // ------------------------------------------------------------------
  const objs = [];
  function drawTreeObj(gg, t, s) {
    S.drawTreeSprite(gg, t, s.worldTime, false);
  }
  function drawPropObj(gg, p, s) {
    S.drawProp(gg, p, s, false);
  }
  function drawBuildingObj(gg, b) {
    S.drawBuilding(gg, b);
  }
  function drawStoneObj(gg, s) {
    S.drawStone(gg, s);
  }
  function drawTuftObj(gg, t, s) {
    S.drawTuft(gg, t, s.worldTime);
  }
  function drawGirlObj(gg, o, s) {
    G.draw(gg, s);
  }

  function crestClip() {
    const z = 2.6;
    const [xa, xb] = V.xRange(z, 100);
    g.beginPath();
    g.moveTo(-10, -10);
    g.lineTo(V.W + 10, -10);
    const n = 24;
    for (let i = n; i >= 0; i--) {
      const x = xa + ((xb - xa) * i) / n;
      g.lineTo(V.sx(x, z), V.sy(C.ground(x, z), z) + 2);
    }
    g.closePath();
    g.clip();
  }

  function render() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    S.drawSky(g, st);
    S.drawFloor(g, st);
    S.drawGroundDecals(g, st);
    G.drawShadow(g);

    objs.length = 0;
    // 木
    for (const t of S.trees) {
      const [xa, xb] = V.xRange(t.z, 900 * V.k(t.z));
      if (t.x < xa || t.x > xb) continue;
      objs.push({ z: t.z, o: t, d: drawTreeObj, c: t.z > 2.6 });
    }
    for (const p of S.props) {
      const [xa, xb] = V.xRange(p.z, 500 * V.k(p.z));
      if (p.x < xa || p.x > xb) continue;
      objs.push({ z: p.z, o: p, d: drawPropObj, c: p.z > 2.6 && p.kind !== 'swan' && p.kind !== 'pier' });
    }
    for (const b of S.buildings) objs.push({ z: b.z, o: b, d: drawBuildingObj, c: true });
    if (S.pondVisible()) for (const s of S.stones) objs.push({ z: s.z, o: s, d: drawStoneObj });
    {
      const [xa, xb] = V.xRange(0.7, 100);
      for (const t of S.tufts) if (t.x > xa && t.x < xb) objs.push({ z: t.z, o: t, d: drawTuftObj });
    }
    D.collect(objs);
    F.collect(objs, st);
    objs.push({ z: 1.0, o: G, d: drawGirlObj });
    objs.sort((a, b) => b.z - a.z);
    let clipped = false;
    for (const o of objs) {
      if (o.c && !clipped) {
        g.save();
        crestClip();
        clipped = true;
      } else if (!o.c && clipped) {
        g.restore();
        clipped = false;
      }
      o.d(g, o.o, st);
    }
    if (clipped) g.restore();

    // 雲の影
    if (st.cloudDim > 0.01) {
      g.globalCompositeOperation = 'multiply';
      const d = st.cloudDim;
      const gr = g.createLinearGradient(0, 0, V.W, 0);
      for (let i = 0; i <= 4; i++) {
        const wx = V.camX + ((i / 4 - 0.5) * V.W) / V.k(1);
        const dd = d * (0.6 + 0.4 * M.noise(wx / 1800 + st.worldTime * 0.05));
        gr.addColorStop(i / 4, M.css([255 - 70 * dd, 255 - 62 * dd, 255 - 40 * dd]));
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, V.W, V.H);
      g.globalCompositeOperation = 'source-over';
    }
    // 周辺減光（時間が止まるほど少し濃く）
    if (!vignette) {
      vignette = g.createRadialGradient(V.W / 2, V.H / 2, Math.min(V.W, V.H) * 0.35, V.W / 2, V.H / 2, Math.hypot(V.W, V.H) * 0.6);
      vignette.addColorStop(0, 'rgba(20,20,40,0)');
      vignette.addColorStop(1, 'rgba(20,20,40,1)');
    }
    g.globalAlpha = 0.18 + 0.22 * (1 - Math.min(1, st.ts));
    g.fillStyle = vignette;
    g.fillRect(0, 0, V.W, V.H);
    g.globalAlpha = 1;

    drawHint();
    if (st.mode === 'gust') drawGust();
  }

  // 「ここをトントン」の手（文字のかわり）
  function drawHint() {
    if (st.everTapped || st.mode !== 'ride' || st.rideT < 0.8) return;
    const t = st.rideT;
    const a = Math.min(1, (t - 0.8) * 2) * 0.85;
    const k = V.k(1);
    const fx = V.sx(G.x - 90, 0.93);
    const fy = V.sy(C.ground(G.x, 1), 0.93) - 10 * k;
    const cyc = (t % 1.1) / 1.1;
    const press = cyc < 0.25 ? Math.sin((cyc / 0.25) * Math.PI) : 0;
    // 波紋
    if (cyc < 0.6) {
      const rr = (cyc / 0.6) * 70 * k;
      g.strokeStyle = `rgba(255,255,255,${a * (1 - cyc / 0.6) * 0.9})`;
      g.lineWidth = 4 * k;
      g.beginPath();
      g.ellipse(fx, fy, rr, rr * 0.45, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // 手（人さし指）
    g.save();
    g.translate(fx + 8 * k, fy + (8 - press * 14) * k);
    g.scale(k * 1.15, k * 1.15);
    g.globalAlpha = a;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(8, 70, 34, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff6ee';
    g.strokeStyle = 'rgba(120,90,70,0.6)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-7, 0);
    g.quadraticCurveTo(-7, -8, 0, -8);
    g.quadraticCurveTo(7, -8, 7, 0);
    g.lineTo(7, 30);
    g.quadraticCurveTo(14, 24, 20, 30);
    g.quadraticCurveTo(28, 26, 32, 34);
    g.quadraticCurveTo(40, 32, 42, 42);
    g.lineTo(40, 66);
    g.quadraticCurveTo(36, 82, 14, 84);
    g.quadraticCurveTo(-8, 84, -14, 66);
    g.lineTo(-22, 44);
    g.quadraticCurveTo(-24, 36, -14, 38);
    g.lineTo(-7, 46);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------------
  // ループ
  // ------------------------------------------------------------------
  let last = performance.now();
  let paused = false;
  // 重い端末では内部解像度を下げてなめらかさを保つ
  let perfAvg = 16;
  let perfT = 0;
  let perfSince = 0;
  let workAvg = 8;
  function adapt(rawMs, workMs, dt) {
    if (document.hidden || rawMs > 250) return;
    perfAvg += (rawMs - perfAvg) * 0.05;
    workAvg += (workMs - workAvg) * 0.05;
    perfT += dt;
    perfSince += dt;
    if (perfT < 3 || perfSince < 2) return;
    const q = V.quality || 1;
    // 30fps 固定の端末で無駄に下げないよう、0.7 より下は描画処理自体が重いときだけ
    if (perfAvg > 26 && q > 0.5 && (q > 0.75 || workAvg > 14)) {
      V.quality = Math.max(0.5, q - 0.15);
      resize();
      perfSince = 0;
      perfAvg = 18;
    }
  }
  function frame(now) {
    const raw = now - last;
    const dt = Math.min(0.05, Math.max(0, raw / 1000));
    last = now;
    if (!paused) {
      const t0 = performance.now();
      update(dt);
      render();
      adapt(raw, performance.now() - t0, dt);
    }
    requestAnimationFrame(frame);
  }

  function boot() {
    resize();
    KB.A.build();
    S.generate();
    resetWorld();
    startIntro(1.5);
    updateCamera(0);
    render();
    requestAnimationFrame((t) => {
      last = t;
      frame(t);
    });
  }

  // 検証用（スクリーンショットなど）
  KB.debug = {
    pause(v) {
      paused = v !== false;
    },
    step(sec, kicksPerSec, dtStep) {
      const dt = dtStep || 1 / 60;
      let kt = 0;
      for (let t = 0; t < sec; t += dt) {
        if (kicksPerSec) {
          kt += dt * kicksPerSec;
          if (kt >= 1) {
            kt -= 1;
            userKick(1);
          }
        }
        update(dt);
      }
      render();
    },
    // 描かずに進める（アヒルが驚いてからの時間が t になるまで）
    untilEv(t, kicksPerSec) {
      const dt = 1 / 60;
      let kt = 0;
      for (let i = 0; i < 6000; i++) {
        if (D.ev && D.ev.t >= t) break;
        kt += dt * (kicksPerSec || 0);
        if (kt >= 1) {
          kt -= 1;
          userKick(1);
        }
        update(dt);
      }
      render();
      return { x: G.x, ev: D.ev && D.ev.t, ts: st.ts };
    },
    tap() {
      userKick(1);
    },
    st,
    G,
    D,
    F,
  };

  boot();
})();
