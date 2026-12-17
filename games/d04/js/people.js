'use strict';
// ============================================================
//  CAST : 楽団・指揮者・客席の人たち（動きと描画）
//  M（毎フレーム game.js が作る）:
//   mode: title|opening|intro|play|poised|hold|blast|after|idle
//   beat, h(待たせた秒), ten(0..1), rel(ジャーンからの秒), I, A, bx, by, br, t, down
// ============================================================
const CAST = (() => {
  const { circ, ell, rrect, fs, limb, arm, clamp, lerp, mix } = ART;
  const C = {};
  const R = (a, b) => a + Math.random() * (b - a);
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const jit = (t, s, f) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 1.73 + s * 2.1) * 0.4;
  const SK = ['#ffe0c8', '#f6c8a0', '#e0a77e', '#b97a52', '#8d5a3b'];
  const CON = { x: 600, y: 586, k: 1.28 };
  C.CON = CON;

  // ---------------- 楽団 ----------------
  const mus = [
    { role: 'timp', kind: 'stand', x: 392, y: 352, k: 0.95, skin: SK[1], hair: 'short', hairCol: '#4a3020', body: 'suit', tie: '#d94a5f' },
    { role: 'tri', kind: 'stand', x: 520, y: 352, k: 0.74, skin: SK[0], hair: 'pigtails', hairCol: '#e3a33c', body: 'dress', dress: '#ffb0cf' },
    { role: 'cym', kind: 'stand', x: 790, y: 352, k: 1.06, skin: SK[2], hair: 'spiky', hairCol: '#2b2320', body: 'suit', tie: '#e04060' },
    { role: 'flute', kind: 'sit', x: 300, y: 424, k: 0.9, skin: SK[0], hair: 'long', hairCol: '#7a4a2a', body: 'dress', dress: '#a8dcf2' },
    { role: 'tpt', kind: 'sit', x: 452, y: 424, k: 0.93, skin: SK[1], hair: 'curly', hairCol: '#c0602a', body: 'suit' },
    { role: 'horn', kind: 'sit', x: 748, y: 424, k: 0.9, skin: SK[3], hair: 'bob', hairCol: '#2a2030', body: 'dress', dress: '#c9b4f2' },
    { role: 'tuba', kind: 'sit', x: 872, y: 424, k: 0.98, skin: SK[0], hair: 'bald', hairCol: '#9a8a80', body: 'suit', mustache: true, mustacheCol: '#9a8a80' },
    { role: 'vln', kind: 'sit', x: 292, y: 548, k: 1.0, skin: SK[0], hair: 'bun', hairCol: '#5a3a22', body: 'dress', dress: '#f49ac1', necklace: true },
    { role: 'vln', kind: 'sit', x: 382, y: 548, k: 1.0, skin: SK[2], hair: 'short', hairCol: '#1e1a1a', body: 'suit', glasses: true },
    { role: 'vln', kind: 'sit', x: 470, y: 548, k: 0.98, skin: SK[1], hair: 'pony', hairCol: '#e8c070', body: 'dress', dress: '#ffd96e' },
    { role: 'cello', kind: 'sit', x: 742, y: 548, k: 1.0, skin: SK[1], hair: 'short', hairCol: '#6b4a30', body: 'suit', mustache: true },
    { role: 'cello', kind: 'sit', x: 838, y: 548, k: 0.98, skin: SK[4], hair: 'bob', hairCol: '#1a1418', body: 'dress', dress: '#9fe0c8' },
    { role: 'dbass', kind: 'stand', x: 910, y: 600, k: 0.98, skin: SK[2], hair: 'curly', hairCol: '#3a2a20', body: 'suit' },
  ];
  // ---------------- ボックス席 ----------------
  const box = [
    { id: 'L1', x: 70, y: 242, k: 0.95, skin: SK[0], hair: 'bun', hairCol: '#a0522d', body: 'dress', dress: '#c58ae0', hat: 'feather', hatCol: '#ffd2e6', face: 1 },
    { id: 'L2', x: 142, y: 246, k: 0.95, skin: SK[1], hair: 'short', hairCol: '#5a4030', body: 'suit', mustache: true, hat: 'top', face: 1 },
    { id: 'L3', x: 70, y: 476, k: 0.92, skin: SK[0], hair: 'grandma', hairCol: '#e8e4ea', body: 'dress', dress: '#9ab8e8', glasses: true, face: 1 },
    { id: 'L4', x: 142, y: 484, k: 0.78, skin: SK[1], hair: 'pigtails', hairCol: '#6a3a1a', body: 'dress', dress: '#ff9fc4', hat: 'ribbon', hatCol: '#ff5c9a', face: 1 },
    { id: 'R1', x: 1058, y: 246, k: 0.95, skin: SK[2], hair: 'bald', hairCol: '#5a4030', body: 'suit', glasses: true, face: -1 },
    { id: 'R2', x: 1130, y: 244, k: 0.93, skin: SK[3], hair: 'curly', hairCol: '#2a1a22', body: 'dress', dress: '#ffcf6a', necklace: true, face: -1 },
    { id: 'R3', x: 1058, y: 486, k: 0.76, skin: SK[0], hair: 'spiky', hairCol: '#c0703a', body: 'suit', tie: '#3a7fe0', face: -1 },
    { id: 'R4', x: 1130, y: 478, k: 0.92, skin: SK[1], hair: 'bob', hairCol: '#4a2a1a', body: 'dress', dress: '#8fd6b8', face: -1 },
  ];
  // ---------------- 客席（後ろ姿） ----------------
  const HAIRS = ['short', 'bun', 'bald', 'curly', 'pigtails', 'long', 'pony', 'short', 'bob', 'grandma'];
  const HCOL = ['#3a2418', '#6b4a30', '#1e1a1a', '#a0522d', '#e3b04c', '#7a5a8a', '#d8d4dc', '#8a3a2a'];
  const crowd = [];
  const backX = [62, 180, 298, 416, 534, 666, 784, 902, 1020, 1138];
  const frontX = [96, 300, 505, 700, 900, 1104];
  const hats = { 2: 'bowler', 6: 'feather', 8: 'beret', 11: 'ribbon', 13: 'top', 15: 'bowler' };
  let ci = 0;
  for (const x of backX) {
    crowd.push({ row: 0, x: x + R(-6, 6), y: 718, r: 19, skin: SK[ci % 5], hair: HAIRS[ci % HAIRS.length], hairCol: HCOL[(ci * 3) % HCOL.length], cloth: ['#3a3450', '#6a2a4a', '#2a4a5a', '#5a4a2a'][ci % 4], hat: hats[ci] || null, seed: R(0, 100) });
    ci++;
  }
  for (const x of frontX) {
    crowd.push({ row: 1, x: x + R(-8, 8), y: 806, r: 31, skin: SK[(ci + 2) % 5], hair: HAIRS[(ci + 3) % HAIRS.length], hairCol: HCOL[(ci * 5) % HCOL.length], cloth: ['#3a3450', '#6a2a4a', '#2a4a5a', '#5a4a2a'][ci % 4], hat: hats[ci] || null, seed: R(0, 100) });
    ci++;
  }
  crowd.forEach((c, i) => {
    if (c.hat && c.hair === 'bald') c.hair = 'short';
    c.cougher = (i % 4 === 1);
    c.turn = 0; c.turnT = 0; c.nextTurn = R(3.5, 9); c.turnDir = i % 2 ? 1 : -1; c.turnEnd = 0;
    c.shake = 0; c.coughAt = R(6, 10); c.bub = null;
  });

  const con = { turn: 0, wigOff: 0, wig: { x: 0, y: 0, vx: 0, vy: 0, rot: 0, fly: false }, puddle: 0, sweatAcc: 0, glance: 0 };
  C.con = con;
  const cat = { on: false, x: 1010, y: 632, st: 'none', t: 0, dir: -1, puff: 0 };
  C.cat = cat;

  [...mus, ...box].forEach(p => { p.E = {}; p.blinkAt = R(1, 4); p.blink = 0; p.seed = R(0, 100); p.hatAnim = null; p.saccade = { x: 0, y: 0, t: 0 }; });
  crowd.forEach(p => { p.E = {}; p.hatAnim = null; });

  C.mus = mus; C.box = box; C.crowd = crowd;
  const byRole = (r) => mus.find(m => m.role === r);
  const boxId = (id) => box.find(b => b.id === id);

  // 共通：視線
  function lookAt(p, tx, ty) {
    const dx = tx - p.hx, dy = ty - p.hy, L = Math.hypot(dx, dy) || 1;
    const k = clamp(L / 60, 0.3, 1);
    p.E.lx = dx / L * k; p.E.ly = dy / L * k;
  }
  function blinkUpdate(p, t) {
    if (t > p.blinkAt) { p.blink = 0.13; p.blinkAt = t + R(2, 5); }
  }

  // ヒット（拍）判定：直近のイベントからの拍差
  function hitAmt(beat, list, w) {
    let a = 0;
    for (const e of list) { const d = beat - e; if (d >= 0 && d < w) a = Math.max(a, 1 - d / w); }
    return a;
  }

  // 一時イベント
  const glare = { until: 0, tx: 0, ty: 0 };   // みんなでにらむ（チューバのうっかり）
  C.glare = glare;
  const tummyLook = { until: 0 };

  // =========================================================
  //  UPDATE
  // =========================================================
  let PARTS = null, SNDX = null;
  C.bind = (parts, snd) => { PARTS = parts; SNDX = snd; };

  const gagFlags = {};
  C.resetGags = () => {
    for (const k in gagFlags) delete gagFlags[k];
    glare.until = 0; tummyLook.until = 0;
    con.glance = 0; con.sweatAcc = 0;
    crowd.forEach(c => { c.nextTurn = R(3.5, 9); c.turn = 0; c.turnEnd = 0; c.coughAt = R(6, 10); c.bub = null; });
    box.forEach(b => { b.ep = 0; });
  };
  C.resetCycle = () => { con.puddle = 0; con.wig.askew = 0; con.wig.fly = false; };
  function once(key) { if (gagFlags[key]) return false; gagFlags[key] = true; return true; }

  C.update = (dt, M) => {
    const t = M.t;
    const holdish = M.mode === 'hold' || M.mode === 'poised';
    const h = M.mode === 'hold' ? M.h : 0;
    // ---- 一回きりのギャグ ----
    if (M.mode === 'hold') {
      if (h > 8 && once('tummy')) { SNDX.tummy(0.9, 0.7); tummyLook.until = t + 2.2; const b = boxId('R3'); PARTS.bubble(b.x - 10, b.y - 40, 'ex', 1.6); }
      if (h > 11 && once('oops')) {
        SNDX.oops(1); const tb = byRole('tuba'); glare.until = t + 2.0; glare.tx = tb.hx; glare.ty = tb.hy;
        PARTS.puffAt(tb.x + 4, tb.hy - 50, 3, '#fff8e0'); tb.oopsT = t;
      }
      if (h > 5 && once('gulp1')) SNDX.gulp(0.8);
      if (h > 11.5 && once('gulp2')) SNDX.gulp(0.9);
      if (h > 18 && once('cat')) { cat.on = true; cat.st = 'walk'; cat.x = 1010; cat.t = 0; cat.dir = -1; cat.puff = 0; }
    }
    // ---- 楽団 ----
    for (const p of mus) updMusician(p, dt, M);
    updConductor(dt, M);
    for (const p of box) updBox(p, dt, M);
    for (const p of crowd) updCrowd(p, dt, M);
    updCat(dt, M);
    // 帽子アニメ
    for (const p of [...box, ...crowd]) {
      if (p.hatAnim) { p.hatAnim.t += dt; if (p.hatAnim.t > p.hatAnim.dur) p.hatAnim = null; }
    }
  };

  // ---------- 楽団 ----------
  function updMusician(p, dt, M) {
    const t = M.t, E = p.E, h = M.h;
    const k = p.k, r = 20 * k;
    blinkUpdate(p, t);
    p.blink = Math.max(0, p.blink - dt);
    E.eyes = 'open'; E.brow = 0; E.mouth = 'smile'; E.puff = 0; E.red = 0; E.sweat = 0; E.wind = 0; E.hairUp = 0; E.blush = 0;
    p.trem = 0; p.bob = 0; p.lean = 0; p.headDy = 0;
    const mode = M.mode;
    // 胴のアンカー
    const hip = p.kind === 'sit' ? p.y : p.y - 44 * k;
    p.sy0 = hip - 50 * k;
    p.hx = p.x; p.hy = p.sy0 - r * 0.95;
    if (mode === 'play' || mode === 'intro') {
      const b = M.beat;
      p.bob = mode === 'play' ? Math.abs(Math.sin(b * Math.PI)) * -2.2 * k : 0;
      lookAt(p, CON.x, CON.y - 150);
      if (mode === 'play' && b >= 6) { E.brow = 0.6; E.mouth = 'line'; }
    } else if (mode === 'poised' || mode === 'hold') {
      const ten = M.ten;
      lookAt(p, M.bx, M.by);
      E.brow = 0.4 + 0.6 * ten; E.mouth = ten > 0.25 ? 'wavy' : 'line';
      p.trem = 0.15 + 0.6 * ten;
      if (h > 4) E.sweat = 1; if (h > 9) E.sweat = 2;
      // ボールが近いと のけぞる
      const d = Math.hypot(M.bx - p.x, M.by - (p.sy0 - r));
      if (d < 170 && mode === 'hold') { const a = (1 - d / 170); p.lean = -Math.sign(M.bx - p.x) * a * 8 * k; E.eyes = 'wide'; E.sweat = Math.max(E.sweat, 2); }
      if (glare.until > t && p.role !== 'tuba') { lookAt(p, glare.tx, glare.ty); E.brow = -0.8; E.mouth = 'frown'; }
    } else if (mode === 'blast') {
      const k2 = 1 - clamp(M.rel / 0.7, 0, 1);
      E.eyes = M.I > 0.45 ? 'squeeze' : 'wide'; E.mouth = 'O';
      E.wind = Math.sign(p.x - M.rx || 1) * M.I * 2.2 * k2;
      if (M.I > 0.4) E.hairUp = M.I * k2;
    } else if (mode === 'after') {
      E.eyes = 'happy'; E.mouth = 'big';
      const bowT = M.rel - 1.0;
      p.headDy = bowT > 0 && bowT < 1 ? Math.sin(bowT * Math.PI) * 6 * k : 0;
    } else { // title / idle / opening
      const s = p.saccade;
      if (t > s.t) { s.t = t + R(1.2, 3.5); s.x = R(-1, 1); s.y = R(-0.5, 0.6); }
      E.lx = s.x; E.ly = s.y;
      p.bob = Math.sin(t * 1.2 + p.seed) * 1.2;
    }
    if (p.blink > 0 && E.eyes === 'open') E.eyes = 'closed';

    // ---- 役ごと ----
    const fn = ROLE[p.role];
    if (fn && fn.upd) fn.upd(p, dt, M);
  }

  // 役ごとのポーズ（upd）と描画（draw）
  const ROLE = {};
  // ===== ヴァイオリン =====
  ROLE.vln = {
    upd(p, dt, M) {
      const k = p.k;
      const x = p.x, sy = p.sy0 + p.bob;
      p.vx = x + 15 * k; p.vy = sy + 3 * k; p.vrot = -0.32;
      const neck = { x: p.vx + Math.cos(p.vrot) * 30 * k, y: p.vy + Math.sin(p.vrot) * 30 * k };
      const bridge = { x: p.vx + Math.cos(p.vrot) * -9 * k, y: p.vy + Math.sin(p.vrot) * -9 * k };
      p.lh = neck;
      let hand, tip;
      const mode = M.mode;
      if (mode === 'play') {
        const b = M.beat;
        const saw = b < 6 ? Math.sin(b * Math.PI) : Math.sin(b * Math.PI * 8) * 0.4;
        hand = { x: x - 22 * k + saw * 20 * k, y: sy + 16 * k };
      } else if (mode === 'intro') hand = { x: x - 26 * k, y: sy + 16 * k };
      else if (mode === 'poised' || mode === 'hold') {
        const tr = p.trem * 3 * k;
        hand = { x: x - 28 * k + jit(M.t, p.seed, 40) * tr, y: sy - 34 * k + jit(M.t, p.seed + 3, 37) * tr };
        tip = { x: hand.x + 40 * k, y: hand.y - 52 * k };
      } else if (mode === 'blast') {
        hand = { x: x - 52 * k, y: sy + 22 * k }; tip = { x: hand.x - 30 * k, y: hand.y - 58 * k };
      } else if (mode === 'after') {
        hand = { x: x - 40 * k, y: sy + 26 * k }; tip = { x: hand.x - 8 * k, y: hand.y - 66 * k };
      } else {
        p.vx = x + 10 * k; p.vy = p.y - 6 * k; p.vrot = -1.25;
        p.lh = { x: p.vx + Math.cos(p.vrot) * 26 * k, y: p.vy + Math.sin(p.vrot) * 26 * k };
        hand = { x: x - 24 * k, y: p.y - 6 * k }; tip = { x: hand.x + 30 * k, y: hand.y + 50 * k };
      }
      if (!tip) {
        const dx = bridge.x - hand.x, dy = bridge.y - hand.y, L = Math.hypot(dx, dy) || 1;
        tip = { x: hand.x + dx / L * 68 * k, y: hand.y + dy / L * 68 * k };
      }
      p.rh = hand; p.tip = tip;
      if (M.mode === 'play' || M.mode === 'poised' || M.mode === 'hold') { p.headTilt = 3 * k; }
      else p.headTilt = 0;
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, p.headTilt);
      INST.violin(g, p.vx, p.vy, k, p.vrot);
      arm(g, x + r * 1.3, sy + r * 0.3, p.lh.x, p.lh.y, r * 0.42, sleeve(p), -8 * k, p.skin);
      INST.bow(g, p.rh.x, p.rh.y, p.tip.x, p.tip.y, k);
      arm(g, x - r * 1.3, sy + r * 0.3, p.rh.x, p.rh.y, r * 0.42, sleeve(p), 10 * k, p.skin);
    }
  };
  // ===== チェロ・コントラバス =====
  ROLE.cello = {
    upd(p, dt, M) {
      const k = p.k, x = p.x, big = p.role === 'dbass';
      const sy = p.sy0 + p.bob;
      const s = big ? 1.35 : 1;
      p.cx = x + (big ? -6 : 0) * k; p.cy = (big ? p.y - 58 * k : p.y - 2 * k); p.crot = big ? 0.12 : 0.2;
      const loc = (lx, ly) => ({ x: p.cx + (lx * Math.cos(p.crot) - ly * Math.sin(p.crot)) * s, y: p.cy + (lx * Math.sin(p.crot) + ly * Math.cos(p.crot)) * s });
      p.lh = loc(1 * k, -42 * k);
      const mode = M.mode;
      let hand, tip;
      const bowY = loc(0, 3 * k).y;
      if (mode === 'play') {
        const b = M.beat;
        const saw = b < 6 ? Math.sin(b * Math.PI) : Math.sin(b * Math.PI * 8) * 0.4;
        hand = { x: p.cx - 38 * k * s + saw * 16 * k, y: bowY + 2 * k };
        tip = { x: hand.x + 72 * k * s, y: hand.y + 6 * k };
      } else if (mode === 'intro') { hand = { x: p.cx - 40 * k * s, y: bowY + 2 * k }; tip = { x: hand.x + 72 * k * s, y: hand.y + 6 * k }; }
      else if (mode === 'poised' || mode === 'hold') {
        const tr = p.trem * 3 * k;
        hand = { x: x - 44 * k + jit(M.t, p.seed, 41) * tr, y: sy - 30 * k + jit(M.t, p.seed + 2, 33) * tr };
        tip = { x: hand.x + 26 * k, y: hand.y - 64 * k };
      } else if (mode === 'blast') { hand = { x: x - 64 * k, y: bowY + 10 * k }; tip = { x: hand.x - 36 * k, y: hand.y - 60 * k }; }
      else if (mode === 'after') { hand = { x: x - 50 * k, y: bowY + 6 * k }; tip = { x: hand.x - 10 * k, y: hand.y - 70 * k }; }
      else { hand = { x: x - 34 * k, y: p.y + 6 * k }; tip = { x: hand.x + 10 * k, y: hand.y + 58 * k }; }
      p.rh = hand; p.tip = tip;
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy, big = p.role === 'dbass';
      if (big) ART.legs(g, x, p.y - 44 * k, p.y, r, p, 0.1, 0);
      else ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      INST.cello(g, p.cx, p.cy, k, p.crot, big);
      arm(g, x + r * 1.3, sy + r * 0.3, p.lh.x, p.lh.y, r * 0.42, sleeve(p), -6 * k, p.skin);
      INST.bow(g, p.rh.x, p.rh.y, p.tip.x, p.tip.y, k);
      arm(g, x - r * 1.3, sy + r * 0.3, p.rh.x, p.rh.y, r * 0.42, sleeve(p), 10 * k, p.skin);
    }
  };
  ROLE.dbass = ROLE.cello;
  // ===== フルート =====
  ROLE.flute = {
    upd(p, dt, M) {
      const k = p.k, mode = M.mode;
      let up = 0;
      if (mode === 'play') up = Math.sin(M.beat * Math.PI * 2) * 2 * k;
      else if (mode === 'poised' || mode === 'hold') { up = -4 * k; p.E.puff = 0.25 + 0.3 * M.ten; p.E.mouth = 'puff'; }
      else if (mode === 'blast') up = -24 * k;
      p.fup = up;
      p.holding = !(mode === 'title' || mode === 'idle' || mode === 'opening' || mode === 'after');
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      const my = p.hy + r * 0.5;
      if (p.holding) {
        const x1 = p.hx + 8 * k, y1 = my, x2 = p.hx - 62 * k, y2 = my + 10 * k + p.fup;
        INST.flute(g, x1, y1, x2, y2, k);
        arm(g, x - r * 1.3, sy + r * 0.3, lerp(x1, x2, 0.62), lerp(y1, y2, 0.62), r * 0.42, sleeve(p), 8 * k, p.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, lerp(x1, x2, 0.2), lerp(y1, y2, 0.2) + 2, r * 0.42, sleeve(p), -10 * k, p.skin);
      } else {
        INST.flute(g, x - 40 * k, p.y - 6 * k, x + 34 * k, p.y - 10 * k, k);
        arm(g, x - r * 1.3, sy + r * 0.3, x - 20 * k, p.y - 7 * k, r * 0.42, sleeve(p), 6 * k, p.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, x + 18 * k, p.y - 9 * k, r * 0.42, sleeve(p), -6 * k, p.skin);
      }
    }
  };
  // ===== トランペット（ほっぺがふくらむ） =====
  ROLE.tpt = {
    upd(p, dt, M) {
      const k = p.k, mode = M.mode, E = p.E, h = M.h;
      p.ang = 0.05; p.holding = true;
      if (mode === 'play') { p.ang = -0.05 + Math.sin(M.beat * Math.PI) * -0.06; E.puff = M.beat >= 4 ? 0.45 : 0.2; E.mouth = 'puff'; }
      else if (mode === 'intro') { p.ang = 0; E.puff = 0.1; E.mouth = 'puff'; }
      else if (mode === 'poised' || mode === 'hold') {
        p.ang = -0.22;
        E.puff = clamp(0.45 + h / 7, 0, 1.25); E.mouth = 'puff';
        E.red = clamp((h - 2.5) / 7, 0, 0.9);
        if (h > 4.5) E.eyes = 'squeeze';
        if (h > 10 && Math.random() < dt * 2.2) PARTS.steam(p.hx + (Math.random() < 0.5 ? -1 : 1) * 22 * k, p.hy - 2);
        if (glare.until > M.t) E.eyes = 'open';
      } else if (mode === 'blast') { p.ang = -0.55; E.puff = 0; }
      else if (mode === 'after') { p.ang = 0.3; }
      else { p.holding = false; }
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      if (p.holding) {
        const mx = p.hx + 3 * k, my = p.hy + r * 0.5;
        INST.trumpet(g, mx, my, k, p.ang, 1);
        const c = Math.cos(p.ang), s = Math.sin(p.ang);
        const vx = mx + c * 18 * k - s * -6 * k, vy = my + s * 18 * k + c * -6 * k;
        const ux = mx + c * 20 * k - s * 12 * k, uy = my + s * 20 * k + c * 12 * k;
        arm(g, x - r * 1.3, sy + r * 0.3, ux, uy, r * 0.42, sleeve(p), 12 * k, p.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, vx, vy, r * 0.42, sleeve(p), -12 * k, p.skin);
        if (p.E.puff > 0.9) { // ぷるぷる
          ART.shakeLines(g, p.hx, p.hy + r * 0.2, r * 1.1, clamp(p.E.puff - 0.9, 0, 0.35) * 2);
        }
      } else {
        INST.trumpet(g, x - 24 * k, p.y - 8 * k, k * 0.9, 0, 1);
        arm(g, x - r * 1.3, sy + r * 0.3, x - 10 * k, p.y - 6 * k, r * 0.42, sleeve(p), 6 * k, p.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, x + 12 * k, p.y - 8 * k, r * 0.42, sleeve(p), -6 * k, p.skin);
      }
    }
  };
  // ===== ホルン =====
  ROLE.horn = {
    upd(p, dt, M) {
      const mode = M.mode;
      p.lift = (mode === 'poised' || mode === 'hold') ? -6 * p.k : (mode === 'blast' ? -14 * p.k : 0);
      if (mode === 'play') p.lift = Math.sin(M.beat * Math.PI) * -2 * p.k;
      if (mode === 'poised' || mode === 'hold') { p.E.puff = 0.3 + 0.4 * M.ten; p.E.mouth = 'puff'; }
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      const cx = x + 16 * k, cy = sy + 20 * k + p.lift;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.hx + 4 * k, p.hy + r * 0.5); g.quadraticCurveTo(cx - 4 * k, cy - 22 * k, cx, cy - 17 * k);
      g.lineWidth = 4 * k + 3; g.strokeStyle = OL; g.stroke(); g.lineWidth = 4 * k; g.strokeStyle = '#f3c33b'; g.stroke();
      INST.horn(g, cx, cy, k, 0.1);
      arm(g, x - r * 1.3, sy + r * 0.3, cx - 12 * k, cy - 8 * k, r * 0.42, sleeve(p), 10 * k, p.skin);
      arm(g, x + r * 1.3, sy + r * 0.3, cx + 30 * k, cy + 20 * k, r * 0.42, sleeve(p), -10 * k, p.skin);
    }
  };
  // ===== チューバ（うっかり「ぷぅ」） =====
  ROLE.tuba = {
    upd(p, dt, M) {
      const mode = M.mode, E = p.E, k = p.k;
      p.wob = 0;
      if (mode === 'play') p.wob = Math.sin(M.beat * Math.PI) * 0.04;
      if (mode === 'poised' || mode === 'hold') { E.puff = 0.4 + 0.4 * M.ten; E.mouth = 'puff'; E.red = clamp((M.h - 4) / 10, 0, 0.5); }
      if (p.oopsT && M.t - p.oopsT < 2.4 && mode === 'hold') {
        const a = M.t - p.oopsT;
        p.wob = Math.sin(a * 30) * 0.08 * Math.max(0, 1 - a / 0.8);
        E.eyes = 'wide'; E.red = 0.9; E.puff = 0; E.mouth = 'o'; E.sweat = 3; E.brow = 1; p.headDy = 4 * k * Math.min(1, a * 3);
      }
      if (mode === 'blast') p.wob = Math.sin(M.rel * 40) * 0.1 * (1 - clamp(M.rel / 0.7, 0, 1));
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.lap(g, x, p.y, r, p);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.hx - 4 * k, p.hy + r * 0.5); g.quadraticCurveTo(x - 20 * k, sy + 4 * k, x - 6 * k, sy + 14 * k);
      g.lineWidth = 4 * k + 3; g.strokeStyle = OL; g.stroke(); g.lineWidth = 4 * k; g.strokeStyle = '#f3c33b'; g.stroke();
      INST.tuba(g, x + 10 * k, p.y - 22 * k, k, p.wob);
      arm(g, x - r * 1.3, sy + r * 0.3, x - 12 * k, p.y - 26 * k, r * 0.42, sleeve(p), 8 * k, p.skin);
      arm(g, x + r * 1.3, sy + r * 0.3, x + 22 * k, p.y - 10 * k, r * 0.42, sleeve(p), -8 * k, p.skin);
    }
  };
  // ===== ティンパニ =====
  ROLE.timp = {
    upd(p, dt, M) {
      const k = p.k, x = p.x, sy = p.sy0, mode = M.mode;
      const dL = { x: x - 29 * k, y: p.y - 22 * k }, dR = { x: x + 29 * k, y: p.y - 22 * k };
      p.dL = dL; p.dR = dR; p.vib = 0;
      let lh, rh, ltip, rtip;
      const up = (d, a) => ({ x: d.x, y: d.y - 8 * k - a * 26 * k });
      if (mode === 'play') {
        const b = M.beat;
        let a = 1 - hitAmt(b, [0, 4], 0.5);
        let aL = a, aR = a;
        if (b >= 6) { const f = Math.sin(b * Math.PI * 9); aL = 0.25 + 0.25 * Math.max(0, f); aR = 0.25 + 0.25 * Math.max(0, -f); }
        ltip = up(dL, aL * 0.8); rtip = up(dR, aR * 0.8);
        if (hitAmt(b, [0, 4], 0.4) > 0.6) p.vib = 2;
      } else if (mode === 'intro') { ltip = up(dL, 0.6); rtip = up(dR, 0.6); }
      else if (mode === 'poised' || mode === 'hold') {
        const tr = p.trem * 3 * k;
        ltip = { x: x - 26 * k + jit(M.t, p.seed, 39) * tr, y: sy - 52 * k + jit(M.t, p.seed + 1, 31) * tr };
        rtip = { x: x + 26 * k + jit(M.t, p.seed + 5, 43) * tr, y: sy - 52 * k + jit(M.t, p.seed + 7, 35) * tr };
      } else if (mode === 'blast') { ltip = { x: dL.x, y: dL.y - 4 * k }; rtip = { x: dR.x, y: dR.y - 4 * k }; p.vib = 4 * (1 - M.rel / 0.7); }
      else if (mode === 'after') { ltip = { x: x - 40 * k, y: sy - 40 * k }; rtip = { x: x + 40 * k, y: sy - 40 * k }; }
      else { ltip = { x: x - 6 * k, y: sy + 30 * k }; rtip = { x: x + 6 * k, y: sy + 30 * k }; }
      const hp = (tp, s) => ({ x: tp.x + s * 10 * k, y: tp.y + 20 * k });
      lh = hp(ltip, 1); rh = hp(rtip, -1);
      if (mode === 'poised' || mode === 'hold' || mode === 'after') { lh = { x: ltip.x + 4 * k, y: ltip.y + 22 * k }; rh = { x: rtip.x - 4 * k, y: rtip.y + 22 * k }; }
      p.lh = lh; p.rh = rh; p.ltip = ltip; p.rtip = rtip;
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.legs(g, x, p.y - 44 * k, p.y, r, p, 0, 0);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      headF(g, p, 0);
      INST.timpani(g, p.dL.x, p.dL.y, k, p.vib);
      INST.timpani(g, p.dR.x, p.dR.y, k, p.vib);
      arm(g, x - r * 1.3, sy + r * 0.3, p.lh.x, p.lh.y, r * 0.42, sleeve(p), 8 * k, null);
      arm(g, x + r * 1.3, sy + r * 0.3, p.rh.x, p.rh.y, r * 0.42, sleeve(p), -8 * k, null);
      INST.stick(g, p.lh.x, p.lh.y, p.ltip.x, p.ltip.y, k);
      INST.stick(g, p.rh.x, p.rh.y, p.rtip.x, p.rtip.y, k);
      circ(g, p.lh.x, p.lh.y, r * 0.26); fs(g, p.skin, OL, 2);
      circ(g, p.rh.x, p.rh.y, r * 0.26); fs(g, p.skin, OL, 2);
    }
  };
  // ===== シンバル（いちばんの見せ場） =====
  ROLE.cym = {
    upd(p, dt, M) {
      const k = p.k, x = p.x, mode = M.mode, E = p.E, h = M.h;
      let sy = p.sy0;
      let spread, lift, face = 0.3, crash = false;
      p.knee = 0; p.tip = 0;
      if (mode === 'play') {
        const b = M.beat;
        const pre = sm((b - 6) / 1.5);
        spread = lerp(26 + Math.sin(b * Math.PI) * 3, 64, pre); lift = lerp(18, -28, pre);
        if (b >= 6) { E.eyes = 'wide'; E.brow = 0.5; E.mouth = 'line'; }
        else { E.eyes = 'open'; lookAt(p, CON.x, CON.y - 150); }
      } else if (mode === 'intro') { spread = 26; lift = 18; }
      else if (mode === 'poised' || mode === 'hold') {
        spread = 64 - M.ten * 4; lift = -28;
        p.trem = 0.25 + 1.6 * M.ten;
        face = 0.34;
        E.brow = 0.8; E.mouth = h > 3 ? 'wavy' : 'line'; E.red = clamp((h - 6) / 10, 0, 0.6);
        E.sweat = h > 2.5 ? (h > 7 ? 3 : 2) : 1;
        if (h > 9) p.knee = M.ten * 5 * k;
        if (h > 13) p.tip = 4 * k;
        if (glare.until > M.t) { lookAt(p, glare.tx, glare.ty); E.brow = -0.7; }
        else if (Math.floor(M.t * 0.7 + p.seed) % 3 === 0) lookAt(p, CON.x, CON.y - 170); // 指揮者をチラッ
        if (h > 1.5 && Math.random() < dt * (0.8 + M.ten * 3)) PARTS.sweatFly(p.hx, p.hy - 10, 1);
      } else if (mode === 'blast') {
        crash = true; spread = 12; lift = 24; // 顔が見えるよう胸の前でジャーン
        E.eyes = M.I > 0.55 ? 'swirl' : 'squeeze'; E.spin = M.t * 14; E.mouth = 'O';
        E.hairUp = 0.4 + M.I;
      } else if (mode === 'after') {
        spread = lerp(12, 40, sm(M.rel / 1.5)); lift = lerp(24, 4, sm(M.rel / 1.5)); face = lerp(0.9, 0.35, sm(M.rel / 1.2));
        crash = M.rel < 0.9;
        if (M.I > 0.55 && M.rel < 1.5) { E.eyes = 'swirl'; E.spin = M.t * 10; E.mouth = 'big'; }
      } else { spread = 22; lift = 32; }
      const tr = p.trem * 3.2 * k;
      const jx = (s) => jit(M.t, p.seed + s, 47) * tr, jy = (s) => jit(M.t, p.seed + s + 9, 53) * tr;
      p.sy0 = sy - p.tip;
      p.lh = { x: x - spread * k + jx(0), y: p.sy0 + lift * k + jy(0) };
      p.rh = { x: x + spread * k + jx(4), y: p.sy0 + lift * k + jy(4) };
      p.face = crash ? 0.95 : face; p.crash = crash;
      p.vibR = crash ? Math.sin(M.t * 70) * 2.5 * k * (mode === 'blast' ? 1 : 0.5) : 0;
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.legs(g, x, p.y - 44 * k - p.tip, p.y, r, p, 0.05, Math.sin(p.knee ? (performance.now() / 1000) * 30 : 0) * p.knee);
      ART.torso(g, x, sy, r, 50 * k, p, p.lean * 0.4);
      const R0 = 31 * k;
      if (p.crash) {
        headF(g, p, 0);
        arm(g, x - r * 1.3, sy + r * 0.3, p.lh.x, p.lh.y, r * 0.42, sleeve(p), 10 * k, p.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, p.rh.x, p.rh.y, r * 0.42, sleeve(p), -10 * k, p.skin);
        INST.cymbal(g, p.lh.x - 6 * k, p.lh.y, R0 + p.vibR, -0.1, p.face, 0);
        INST.cymbal(g, p.rh.x + 6 * k, p.rh.y, R0 - p.vibR, 0.1, p.face, 0.9);
      } else {
        headF(g, p, 0);
        const side = (hx, hy, s) => {
          arm(g, x + s * r * 1.3, sy + r * 0.3, hx, hy, r * 0.42, sleeve(p), s * -12 * k, null);
          INST.cymbal(g, hx + s * 4 * k, hy, R0, s * 0.12, p.face, p.trem > 0.5 ? 0.6 : 0);
          circ(g, hx, hy, r * 0.26); fs(g, p.skin, OL, 2);
        };
        side(p.lh.x, p.lh.y, -1); side(p.rh.x, p.rh.y, 1);
        if (p.trem > 0.6) {
          ART.shakeLines(g, p.lh.x - 8 * k, p.lh.y, 16 * k, clamp(p.trem - 0.6, 0, 1));
          ART.shakeLines(g, p.rh.x + 8 * k, p.rh.y, 16 * k, clamp(p.trem - 0.6, 0, 1));
        }
      }
    }
  };
  // ===== トライアングル（こども） =====
  ROLE.tri = {
    upd(p, dt, M) {
      const k = p.k, x = p.x, sy = p.sy0, mode = M.mode, E = p.E, h = M.h;
      p.th = { x: x + 24 * k, y: sy - 4 * k };
      let bt;
      if (mode === 'play') { const a = hitAmt(M.beat, [0, 4], 0.4); bt = { x: x + 10 * k, y: sy + 14 * k - (1 - a) * 6 * k }; }
      else if (mode === 'poised' || mode === 'hold') {
        const tr = p.trem * 3 * k;
        bt = { x: x - 6 * k + jit(M.t, p.seed, 50) * tr, y: sy - 34 * k + jit(M.t, p.seed + 3, 45) * tr };
        if (h > 6 && glare.until < M.t) { const s = p.saccade; if (M.t > s.t) { s.t = M.t + R(0.4, 0.9); s.x = R(-1, 1); s.y = R(-0.5, 0.5); } E.lx = s.x; E.ly = s.y; }
        if (h > 9 && (M.t % 6) < 1.4) { E.mouth = 'yawn'; E.eyes = 'closed'; }
      } else if (mode === 'blast') bt = { x: x + 12 * k, y: sy + 16 * k };
      else if (mode === 'after') { bt = { x: x - 20 * k, y: sy - 20 * k }; }
      else { bt = { x: x - 10 * k, y: sy + 26 * k }; p.th = { x: x + 16 * k, y: sy + 22 * k }; }
      p.bt = bt;
      p.trot = mode === 'blast' ? Math.sin(M.t * 50) * 0.25 : (mode === 'play' ? Math.sin(M.beat * 6) * 0.08 : 0);
    },
    draw(g, p) {
      const k = p.k, r = 20 * k, x = p.x, sy = p.sy;
      ART.legs(g, x, p.y - 44 * k, p.y, r, p, 0, 0);
      ART.torso(g, x, sy, r, 50 * k, p, 0);
      headF(g, p, 0);
      INST.triangle(g, p.th.x, p.th.y + 4, k * 1.1, p.trot);
      arm(g, x + r * 1.3, sy + r * 0.3, p.th.x, p.th.y, r * 0.42, sleeve(p), -8 * k, p.skin);
      g.beginPath(); g.moveTo(p.bt.x, p.bt.y); g.lineTo(p.bt.x + 14 * k, p.bt.y + 14 * k); g.lineWidth = 2.5; g.strokeStyle = '#aab'; g.stroke();
      arm(g, x - r * 1.3, sy + r * 0.3, p.bt.x, p.bt.y, r * 0.42, sleeve(p), 8 * k, p.skin);
    }
  };

  function sleeve(p) { return p.body === 'suit' ? (p.suit || '#2d2a3e') : p.dress; }
  function headF(g, p, tilt) {
    const k = p.k, r = 20 * k;
    const E = Object.assign({}, p.E);
    if (p.blink > 0 && E.eyes === 'open') E.eyes = 'closed';
    ART.headFront(g, p.hx + (tilt || 0), p.hy, r, p, E);
  }

  // =========================================================
  //  指揮者
  // =========================================================
  function updConductor(dt, M) {
    const k = CON.k, x = CON.x, mode = M.mode;
    const hip = CON.y - 44 * k, sy = hip - 52 * k;
    con.sy = sy; con.hip = hip;
    con.E = { eyes: 'open', brow: 0, mouth: 'smile', sweat: 0 };
    con.trem = 0; con.dip = 0; con.tails = 0; con.knee = 0;
    let R0, L0, bt = 0;
    const P4 = [[30, 26], [-14, 6], [62, 6], [36, -34]];   // 4拍子の図形（右手）
    const front = mode === 'idle' || mode === 'title' || mode === 'opening';
    let tgtTurn = front ? 1 : 0;
    if (mode === 'intro') {
      const b = M.beat;
      const tap = Math.max(hitAmt(b, [-2, -1.75], 0.2), 0);
      R0 = { x: x + 34 * k, y: sy + 4 * k + tap * 10 * k }; L0 = { x: x - 24 * k, y: sy + 24 * k };
      if (b > -1.1) { const a = sm((b + 1.1) / 0.6); R0 = { x: lerp(R0.x, x + 40 * k, a), y: lerp(R0.y, sy - 30 * k, a) }; L0 = { x: lerp(L0.x, x - 40 * k, a), y: lerp(L0.y, sy - 26 * k, a) }; }
      bt = -0.3;
    } else if (mode === 'play') {
      const b = M.beat;
      if (b < 6) {
        const i = Math.floor(b) % 4, f = b - Math.floor(b);
        const a = P4[i], c = P4[(i + 1) % 4];
        const e = sm(f * 1.25);
        const bounce = Math.sin(f * Math.PI) * -8 * (1 - f);
        R0 = { x: x + lerp(a[0], c[0], e) * k, y: sy + (lerp(a[1], c[1], e) + bounce) * k };
        L0 = { x: x - 36 * k - Math.sin(b * Math.PI / 2) * 6 * k, y: sy + (4 - b * 3) * k };
      } else {
        const a = sm((b - 6) / 1.4);
        R0 = { x: x + lerp(40, 44, a) * k, y: sy + lerp(10, -58, a) * k };
        L0 = { x: x - lerp(36, 44, a) * k, y: sy + lerp(-14, -58, a) * k };
      }
      bt = -0.4;
    } else if (mode === 'poised' || mode === 'hold') {
      const h = M.h;
      con.trem = 0.2 + 1.2 * M.ten;
      const tr = con.trem * 3 * k;
      R0 = { x: x + 44 * k + jit(M.t, 1, 44) * tr, y: sy - 58 * k + jit(M.t, 2, 39) * tr };
      L0 = { x: x - 44 * k + jit(M.t, 3, 41) * tr, y: sy - 58 * k + jit(M.t, 4, 36) * tr };
      bt = -0.15;
      // ふり返る
      const gl = [[5, 6.8], [11.8, 13.4], [17, 18.6], [22, 23.6], [27, 28.6], [32, 33.6]];
      let g2 = 0;
      for (const [a, b] of gl) if (h > a && h < b) g2 = 1;
      if (h > 34 && (h % 5) < 1.6) g2 = 1;
      con.glance = g2;
      tgtTurn = g2 ? -0.8 : 0;
      con.E = { eyes: h > 8 ? 'wide' : 'open', brow: 1, mouth: 'wavy', sweat: h > 3 ? 2 : 1, red: clamp((h - 8) / 12, 0, 0.5) };
      if (h > 14) con.knee = 3 * k;
      // 汗が飛ぶ
      if (h > 1.8) {
        con.sweatAcc += dt * (0.8 + Math.min(4.5, h * 0.35));
        while (con.sweatAcc > 1) {
          con.sweatAcc -= 1;
          PARTS.sweatFly(x + R(-18, 18), sy - 30 * k, 1, true);
        }
      }
    } else if (mode === 'blast') {
      const a = sm(M.rel / 0.12);
      R0 = { x: x + lerp(44, 82, a) * k, y: sy + lerp(-58, 34, a) * k };
      L0 = { x: x - lerp(44, 82, a) * k, y: sy + lerp(-58, 34, a) * k };
      con.dip = 8 * k * (1 - clamp(M.rel / 0.7, 0, 1)); con.tails = M.I;
      bt = 0.9;
    } else if (mode === 'after') {
      R0 = { x: x + 40 * k, y: sy + 30 * k }; L0 = { x: x - 40 * k, y: sy + 30 * k };
      const A = M.A;
      tgtTurn = (M.rel > 0.6 && M.rel < A - 0.55) ? 1 : 0;
      con.E = { eyes: 'happy', brow: 0, mouth: 'big', sweat: 2 };
      bt = 0.6;
    } else {
      // 待機：正面を向いて「おして〜」
      R0 = { x: x + 30 * k, y: sy + 26 * k }; L0 = { x: x - 30 * k, y: sy + 26 * k };
      con.E = { eyes: 'open', brow: 0.9, mouth: 'wavy', sweat: 1, lx: 0, ly: 0.4 };
      if (mode === 'idle') {
        const c = (M.t % 6);
        if (c < 2.2) { R0 = { x: x + 34 * k, y: sy - 44 * k }; con.E.lx = 0.2; con.E.ly = -1; con.E.mouth = 'o'; } // ボールを指さす
      }
    }
    // 回転（後ろ→前）
    const sp = 4.5;
    con.turn += clamp(tgtTurn - con.turn, -dt * sp, dt * sp);
    con.R = R0; con.L = L0; con.bt = bt;
    // かつら
    const w = con.wig;
    if (w.fly) {
      w.vy += 700 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.rot += w.vr * dt;
      w.vx += (x - w.x) * 2.5 * dt; w.vx *= 0.99;
      const headY = sy - 25.6 * 0.95 + con.dip;
      if (w.vy > 0 && w.y > headY - 22) { w.fly = false; w.askew = (Math.random() < 0.5 ? -1 : 1) * R(0.25, 0.45); SNDX.squish(0.5); }
    }
  }
  C.blowWig = (I) => {
    const w = con.wig;
    w.fly = true; w.x = CON.x; w.y = con.sy - 30; w.vx = R(-60, 60); w.vy = -520 - 260 * I; w.rot = 0; w.vr = R(-9, 9);
  };

  function drawConductor(g, M) {
    const k = CON.k, r = 20 * k, x = CON.x;
    const sy = con.sy + con.dip, hip = con.hip + con.dip * 0.5;
    const P = { skin: SK[1], hair: 'wig', hairCol: '#f4f1f6', body: 'suit', suit: '#1f1c2c', tie: '#ffffff' };
    const turn = con.turn;
    const sx = Math.max(0.12, Math.abs(Math.cos(turn * Math.PI / 2 * (turn > 0 ? 1 : 0)) * 1));
    // 指揮台
    rrect(g, x - 52, CON.y - 2, 104, 48, 6); fs(g, '#7a4a30', OL, 2.2);
    g.fillStyle = '#f2c14e'; g.fillRect(x - 50, CON.y + 4, 100, 4);
    g.fillStyle = '#5c3220'; g.fillRect(x - 50, CON.y + 30, 100, 10);
    if (con.puddle > 0.05) { ell(g, x + 30, CON.y + 2, 12 * con.puddle + 4, 3 * con.puddle + 1.5); fs(g, 'rgba(150,215,255,0.8)', '#3a7fb0', 1.2); }
    const frontView = turn > 0.5;
    const flipS = Math.max(0.15, Math.abs(turn - 0.5) * 2);
    g.save();
    if (turn > 0.02 && turn < 0.98) { g.translate(x, 0); g.scale(flipS, 1); g.translate(-x, 0); }
    const headY = sy - r * 0.95;
    const wig = con.wig;
    if (!frontView) {
      // 足
      ART.legs(g, x, hip, CON.y, r, P, 0.12, con.knee ? Math.sin(M.t * 28) * con.knee : 0);
      // しっぽ（燕尾）
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(x + s * r * 0.2, hip - 6);
        g.quadraticCurveTo(x + s * r * 1.3, hip + 10 - con.tails * 30, x + s * r * (0.9 + con.tails * 1.2), hip + r * 1.6 - con.tails * r * 1.2);
        g.lineTo(x + s * r * 0.15, hip + r * 0.6); g.closePath(); fs(g, P.suit, OL, 2);
      }
      // 背中
      g.beginPath(); g.moveTo(x - r * 1.6, sy + r * 0.2); g.quadraticCurveTo(x - r * 1.6, sy - 2, x - r * 0.9, sy - 3);
      g.lineTo(x + r * 0.9, sy - 3); g.quadraticCurveTo(x + r * 1.6, sy - 2, x + r * 1.6, sy + r * 0.2);
      g.lineTo(x + r * 1.25, hip); g.lineTo(x - r * 1.25, hip); g.closePath(); fs(g, P.suit, OL, 2.2);
      g.beginPath(); g.moveTo(x, sy + 4); g.lineTo(x, hip - 4); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.15)'; g.stroke();
      // 腕
      const sL = { x: x - r * 1.35, y: sy + r * 0.25 }, sR = { x: x + r * 1.35, y: sy + r * 0.25 };
      arm(g, sL.x, sL.y, con.L.x, con.L.y + con.dip, r * 0.44, P.suit, 10 * k, null);
      arm(g, sR.x, sR.y, con.R.x, con.R.y + con.dip, r * 0.44, P.suit, -10 * k, null);
      // 指揮棒
      const bx = con.R.x, by = con.R.y + con.dip;
      const ang = -Math.PI / 2 + 0.45 + con.bt;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang) * 46 * k, by + Math.sin(ang) * 46 * k);
      g.lineCap = 'round'; g.lineWidth = 4.5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#ffffff'; g.stroke();
      for (const hnd of [con.L, con.R]) {
        g.beginPath(); g.arc(hnd.x, hnd.y + con.dip + 4, r * 0.3, 0, TAU); fs(g, '#ffffff', OL, 1.6);
        circ(g, hnd.x, hnd.y + con.dip, r * 0.27); fs(g, P.skin, OL, 2);
      }
      // えり
      g.beginPath(); g.moveTo(x - r * 0.5, sy - 2); g.lineTo(x + r * 0.5, sy - 2); g.lineTo(x + r * 0.3, sy + 6); g.lineTo(x - r * 0.3, sy + 6); g.closePath(); fs(g, '#ffffff', OL, 1.5);
      // 頭（後ろ）
      const E = Object.assign({ wind: 0 }, con.E);
      if (M.mode === 'blast') E.wind = M.I * 1.5 * (1 - clamp(M.rel / 0.7, 0, 1));
      const P2 = Object.assign({}, P);
      if (wig.fly || wig.askew) { P2.hair = 'bald'; P2.hairCol = '#e8e2ea'; }
      ART.headBack(g, x, headY, r, P2, turn < 0 ? turn : 0, E);
      if (!wig.fly && wig.askew) wigBlob(g, x + wig.askew * 26, headY - r * 0.45, r, wig.askew);
    } else {
      // 正面（おじぎ）
      const bow = M.mode === 'after' ? (M.rel > 1.0 && M.rel < 2.1 ? Math.sin((M.rel - 1.0) / 1.1 * Math.PI) : 0) : 0;
      ART.legs(g, x, hip, CON.y, r, P, 0.1, 0);
      ART.torso(g, x, sy + bow * 6, r, hip - sy - bow * 6, P, 0);
      const E = Object.assign({}, con.E);
      const P2 = Object.assign({}, P);
      if (wig.fly || wig.askew) { P2.hair = 'bald'; P2.hairCol = '#e8e2ea'; }
      const hy = headY + bow * 22 * k;
      const wigOn = () => { if (!wig.fly && wig.askew) wigBlob(g, x + wig.askew * 26, hy - r * 0.55, r, wig.askew); };
      if (M.mode === 'idle' && (M.t % 6) < 2.2) {
        arm(g, x - r * 1.3, sy + r * 0.3, x - 18 * k, sy + 24 * k, r * 0.44, P.suit, 8 * k, P.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, x + 34 * k, sy - 40 * k, r * 0.44, P.suit, -8 * k, P.skin);
        g.beginPath(); g.moveTo(x + 34 * k, sy - 40 * k); g.lineTo(x + 40 * k, sy - 82 * k); g.lineCap = 'round';
        g.lineWidth = 4.5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
        ART.headFront(g, x, hy, r, P2, E); wigOn();
      } else {
        ART.headFront(g, x, hy, r, P2, E); wigOn();
        // 手をおなかの前で
        arm(g, x - r * 1.3, sy + r * 0.3, x - 6 * k, sy + 34 * k, r * 0.44, P.suit, 8 * k, P.skin);
        arm(g, x + r * 1.3, sy + r * 0.3, x + 6 * k, sy + 30 * k, r * 0.44, P.suit, -8 * k, P.skin);
      }
    }
    g.restore();
    con.hx = x; con.hy = headY;
  }
  C.drawFlying = (g, M) => { const w = con.wig; if (w.fly) wigBlob(g, w.x, w.y, 20 * CON.k, w.rot); };
  function wigBlob(g, wx, wy, r, rot) {
    g.save(); g.translate(wx, wy); g.rotate(rot);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; circ(g, Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.5, r * 0.36); fs(g, '#f4f1f6', OL, 1.6); }
    ell(g, 0, 0, r * 0.9, r * 0.5); fs(g, '#f4f1f6');
    g.restore();
  }

  // =========================================================
  //  ボックス席
  // =========================================================
  function updBox(p, dt, M) {
    const t = M.t, E = p.E, h = M.h, mode = M.mode;
    const k = p.k, r = 19 * k;
    blinkUpdate(p, t); p.blink = Math.max(0, p.blink - dt);
    E.eyes = 'open'; E.brow = 0; E.mouth = 'smile'; E.puff = 0; E.red = 0; E.sweat = 0; E.wind = 0; E.blush = 0; E.hairUp = 0;
    p.dy = 0; p.dx = 0; p.act = null; p.actT = 0;
    p.hx = p.x; p.hy = p.y;
    if (mode === 'play' || mode === 'intro') {
      lookAt(p, 600, 330);
      if (mode === 'play') p.dy = Math.abs(Math.sin(M.beat * Math.PI)) * -1.5;
      if (p.id === 'L4' && mode === 'play') { p.dy = Math.abs(Math.sin(M.beat * Math.PI)) * -4; E.eyes = 'happy'; }
    } else if (mode === 'poised' || mode === 'hold') {
      lookAt(p, M.bx, M.by);
      E.brow = 0.3 + 0.5 * M.ten; E.mouth = M.ten > 0.3 ? 'line' : 'o';
      if (glare.until > t) { lookAt(p, glare.tx, glare.ty); E.brow = -0.7; E.mouth = 'frown'; }
      if (tummyLook.until > t && p.id !== 'R3') { const b = boxId('R3'); lookAt(p, b.x, b.y); }
      boxGag(p, dt, M);
    } else if (mode === 'blast') {
      const k2 = 1 - clamp(M.rel / 0.7, 0, 1);
      E.eyes = 'wide'; E.mouth = 'O'; E.wind = (p.face) * M.I * 2 * k2 * -1; E.hairUp = M.I > 0.5 ? M.I * k2 : 0;
      p.dx = -p.face * M.I * 8 * k2; p.dy = -M.I * 10 * k2;
      if (p.id === 'R1' || p.id === 'L1') { E.eyes = 'squeeze'; E.mouth = 'big'; }
    } else if (mode === 'after') {
      E.eyes = 'happy'; E.mouth = 'big'; p.act = 'clap'; p.actT = M.rel;
      if (M.I > 0.55) p.dy = -12;
      lookAt(p, 600, 400);
    } else {
      const s = p.saccade;
      if (t > s.t) { s.t = t + R(1.5, 4); s.x = R(-1, 1); s.y = R(-0.4, 0.6); s.talk = Math.random() < 0.4; }
      E.lx = s.x; E.ly = s.y;
      if (s.talk && mode !== 'idle') E.mouth = (Math.floor(t * 6) % 2) ? 'o' : 'smile';
    }
    if (p.blink > 0 && E.eyes === 'open') E.eyes = 'closed';
  }
  function boxGag(p, dt, M) {
    const h = M.h, E = p.E, t = M.t;
    if (M.mode !== 'hold') return;
    switch (p.id) {
      case 'L1': // オペラグラス → くしゃみガマン
        if (h > 4) p.act = 'glasses';
        if (h > 15) {
          const c = (h - 15) % 3;
          if (c < 1.6) { p.act = 'sneezehold'; E.eyes = 'squeeze'; E.mouth = 'O'; p.dy = -c * 3; E.red = 0.3; }
        }
        break;
      case 'L2': // 時計
        if (h > 6) {
          p.act = 'watch'; E.ly = 0.8; E.lx = -0.2; E.brow = 0.8;
          if (Math.floor(h) !== p.lastTick) { p.lastTick = Math.floor(h); SNDX.tick(0.25, -0.7); }
          if ((h % 4) > 3) { lookAt(p, M.bx, M.by); }
          if (h > 13 && (h % 5) > 3.8) { p.act = 'watchshake'; }
          if (Math.floor(h) % 5 === 1 && p.lastBub !== Math.floor(h)) { p.lastBub = Math.floor(h); PARTS.bubble(p.x + 6, p.y - 44, 'clock', 1.2); }
        }
        break;
      case 'L3': // うとうと
        if (h > 9) { E.eyes = 'half'; p.dy = 2; }
        if (h > 10.5) {
          E.eyes = 'closed'; E.mouth = 'o'; p.dy = 5 + Math.sin(t * 1.6) * 2; p.dx = 3;
          if (Math.floor(h * 0.8) !== p.lastZ) { p.lastZ = Math.floor(h * 0.8); PARTS.bubble(p.x + 16, p.y - 36, 'sleep', 1.5); }
          if (h > 12 && Math.floor(h / 3) !== p.lastSnore) { p.lastSnore = Math.floor(h / 3); SNDX.mumble(0.25, -0.7); }
        }
        break;
      case 'L4': // そわそわ → 手をふる
        if (h > 3) { const s = p.saccade; if (t > s.t) { s.t = t + R(0.4, 1); s.x = R(-1, 1); s.y = R(-0.6, 0.6); } E.lx = s.x; E.ly = s.y; p.dy = Math.sin(t * 8) * 1.5; }
        if (h > 7) { p.act = 'cheeks'; E.mouth = 'puff'; E.puff = 0.5; }
        if (h > 12) { p.act = 'wave'; E.mouth = 'big'; E.eyes = 'open'; lookAt(p, M.bx, M.by); if (Math.floor(h / 2.5) !== p.lastB) { p.lastB = Math.floor(h / 2.5); PARTS.bubble(p.x + 14, p.y - 40, 'heart', 1.4); } }
        break;
      case 'R1': { // せきガマン
        const eps = [3, 7.5, 12, 15, 18, 21, 24, 27, 30];
        let on = false;
        for (const e of eps) if (h > e && h < e + 1.5) { on = true; if (p.ep !== e) { p.ep = e; SNDX.cough(0, 0.8, 0.7, true); } }
        if (h > 30 && (h % 3) < 1.5) { on = true; const e = Math.floor(h / 3); if (p.ep !== e) { p.ep = e; SNDX.cough(0, 0.8, 0.7, true); } }
        if (on) { p.act = 'mouth'; E.eyes = 'squeeze'; E.puff = 0.8; E.red = 0.5; E.mouth = 'puff'; p.dy = Math.sin(t * 30) * 1.5; p.dx = Math.sin(t * 23) * 1; }
        break;
      }
      case 'R2': // ひそひそ → あおぐ
        if (h > 5 && h < 10) {
          p.act = 'whisper'; p.dx = -8; E.mouth = 'o'; lookAt(p, p.x - 60, p.y);
          if (Math.floor(h * 1.2) !== p.lastW) { p.lastW = Math.floor(h * 1.2); SNDX.whisper(0.35, 0.7); }
          if (Math.floor(h) === 6 && p.lastB !== 6) { p.lastB = 6; PARTS.bubble(p.x - 30, p.y - 42, 'dots', 1.6); }
        }
        if (h > 12) { p.act = 'fan'; p.actT = t; E.brow = 0.6; E.sweat = 1; E.mouth = 'wavy'; }
        break;
      case 'R3': // おなかぐぅ
        if (tummyLook.until > t) { p.act = 'tummy'; E.eyes = 'wide'; E.red = 0.7; E.sweat = 2; E.mouth = 'wavy'; E.brow = 1; }
        else if (h > 10) { p.dx = Math.sin(t * 5) * 3; E.mouth = 'frown'; }
        break;
      case 'R4': // しーっ
        if (h > 8.4 && h < 10.5) { p.act = 'shh'; lookAt(p, p.x - 60, p.y + 10); E.brow = 0.6; E.mouth = 'kiss'; }
        if (h > 14 && (h % 6) < 2) { p.act = 'whisper'; p.dx = -6; E.mouth = 'o'; lookAt(p, p.x - 60, p.y + 10); if (Math.floor(h * 1.3) !== p.lastW) { p.lastW = Math.floor(h * 1.3); SNDX.whisper(0.3, 0.75); } }
        break;
    }
  }

  function drawBox(g, p, M) {
    const k = p.k, r = 19 * k;
    const x = p.x + p.dx, y = p.y + p.dy;
    p.hx = x; p.hy = y;
    const sy = y + r * 0.95;
    // 胴（したはてすりで隠れる）
    ART.torso(g, x, sy, r, 60, p, 0);
    const P = p;
    const E = Object.assign({}, p.E);
    const sl = p.body === 'suit' ? '#2d2a3e' : p.dress;
    const shL = { x: x - r * 1.3, y: sy + r * 0.3 }, shR = { x: x + r * 1.3, y: sy + r * 0.3 };
    const act = p.act;
    // 帽子の飛び
    let hatOff = null;
    if (p.hatAnim) {
      const a = p.hatAnim, u = a.t / a.dur;
      hatOff = { dx: a.dx * u, dy: -a.h * 4 * u * (1 - u), rot: a.spin * u };
    }
    const drawHat = () => {
      if (!p.hat) return;
      if (hatOff) { g.save(); g.translate(x + hatOff.dx, y + hatOff.dy); g.rotate(hatOff.rot); ART.hat(g, 0, 0, r, p.hat, p.hatCol); g.restore(); }
      else ART.hat(g, x, y, r, p.hat, p.hatCol);
    };
    if (act === 'clap') {
      ART.headFront(g, x, y, r, P, E); drawHat();
      const gap = 4 + Math.abs(Math.sin(p.actT * 16)) * 12;
      const hy2 = M.I > 0.55 ? y - r * 1.55 : sy + r * 0.3;
      arm(g, shL.x, shL.y, x - gap, hy2, r * 0.42, sl, 6, p.skin);
      arm(g, shR.x, shR.y, x + gap, hy2, r * 0.42, sl, -6, p.skin);
      return;
    }
    ART.headFront(g, x, y, r, P, E); drawHat();
    if (act === 'glasses') {
      arm(g, shL.x, shL.y, x - r * 0.4, y + r * 0.35, r * 0.42, sl, 8, p.skin);
      arm(g, shR.x, shR.y, x + r * 0.4, y + r * 0.35, r * 0.42, sl, -8, p.skin);
      for (const s of [-1, 1]) { rrect(g, x + s * r * 0.36 - r * 0.2, y - r * 0.2, r * 0.4, r * 0.42, 3); fs(g, '#e8c25a', OL, 1.6); circ(g, x + s * r * 0.36, y - r * 0.02, r * 0.14); fs(g, '#8fd0ff', OL, 1.2); }
      g.beginPath(); g.moveTo(x + r * 0.4, y + r * 0.2); g.lineTo(x + r * 0.5, y + r * 1.3); g.lineWidth = 2; g.strokeStyle = '#e8c25a'; g.stroke();
    } else if (act === 'sneezehold') {
      arm(g, shR.x, shR.y, x + r * 0.1, y + r * 0.42, r * 0.42, sl, -8, p.skin);
      g.beginPath(); g.moveTo(x - r * 0.25, y + r * 0.42); g.lineTo(x + r * 0.35, y + r * 0.42); g.lineWidth = r * 0.22; g.lineCap = 'round'; g.strokeStyle = p.skin; g.stroke();
    } else if (act === 'watch' || act === 'watchshake') {
      const sh = act === 'watchshake' ? Math.sin(M.t * 40) * 4 : 0;
      const wx = act === 'watchshake' ? x + r * 1.1 + sh : x + r * 0.2, wy = act === 'watchshake' ? y + r * 0.1 : sy + r * 0.5;
      arm(g, shR.x, shR.y, wx + 4, wy + 6, r * 0.42, sl, -6, p.skin);
      circ(g, wx, wy, r * 0.36); fs(g, '#f2c14e', OL, 2);
      circ(g, wx, wy, r * 0.26); fs(g, '#fffaf0', OL, 1.2);
      g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx, wy - r * 0.18); g.moveTo(wx, wy); g.lineTo(wx + r * 0.13 * Math.cos(M.t * 6), wy + r * 0.13 * Math.sin(M.t * 6));
      g.lineWidth = 1.5; g.strokeStyle = OL; g.stroke();
      if (act === 'watchshake') ART.shakeLines(g, wx, wy, r * 0.5, 0.7);
    } else if (act === 'cheeks') {
      arm(g, shL.x, shL.y, x - r * 0.85, y + r * 0.35, r * 0.42, sl, 10, p.skin);
      arm(g, shR.x, shR.y, x + r * 0.85, y + r * 0.35, r * 0.42, sl, -10, p.skin);
    } else if (act === 'wave') {
      const w = Math.sin(M.t * 10) * r * 0.5;
      arm(g, shL.x, shL.y, x - r * 1.6 + w, y - r * 1.2, r * 0.42, sl, -10, p.skin);
      arm(g, shR.x, shR.y, x + r * 1.6 + w, y - r * 1.2, r * 0.42, sl, 10, p.skin);
    } else if (act === 'mouth') {
      arm(g, shR.x, shR.y, x + r * 0.05, y + r * 0.5, r * 0.42, sl, -10, p.skin);
      circ(g, x + r * 0.05, y + r * 0.5, r * 0.3); fs(g, p.skin, OL, 2);
      ART.shakeLines(g, x, y + r * 0.6, r * 1.2, 0.6);
    } else if (act === 'whisper') {
      arm(g, shL.x, shL.y, x - r * 0.75, y + r * 0.45, r * 0.42, sl, 10, p.skin);
    } else if (act === 'fan') {
      const a = Math.sin(M.t * 18) * 0.5;
      const fx = x + r * 1.05, fy = y + r * 0.4;
      arm(g, shR.x, shR.y, fx, fy, r * 0.42, sl, -8, p.skin);
      g.save(); g.translate(fx, fy); g.rotate(-1.2 + a);
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.1, -0.6, 0.6); g.closePath(); fs(g, '#ff9fc4', OL, 1.6);
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 0.28) * r * 1.1, Math.sin(i * 0.28) * r * 1.1); g.lineWidth = 1; g.strokeStyle = OL; g.stroke(); }
      g.restore();
    } else if (act === 'tummy') {
      arm(g, shL.x, shL.y, x - r * 0.5, sy + r * 1.3, r * 0.42, sl, 8, p.skin);
      arm(g, shR.x, shR.y, x + r * 0.5, sy + r * 1.3, r * 0.42, sl, -8, p.skin);
    } else if (act === 'shh') {
      arm(g, shR.x, shR.y, x + r * 0.05, y + r * 0.55, r * 0.42, sl, -10, p.skin);
      g.beginPath(); g.moveTo(x + r * 0.05, y + r * 0.55); g.lineTo(x + r * 0.05, y + r * 0.1); g.lineWidth = r * 0.16; g.lineCap = 'round'; g.strokeStyle = OL; g.stroke();
      g.lineWidth = r * 0.1; g.strokeStyle = p.skin; g.stroke();
    }
  }
  function drawBalustrade(g, side, y1) {
    const bx = side < 0 ? 18 : W - 18 - 174;
    const top = y1 - 44;
    rrect(g, bx - 12, top, 198, y1 + 16 - top, 8); fs(g, '#f6e7c8', OL, 2.5);
    rrect(g, bx - 14, top - 6, 202, 12, 6); fs(g, '#c8324b', OL, 2);
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 5; i++) { circ(g, bx + 12 + i * 37.5, top + 26, 7); fs(g, '#f2c14e', '#b8862b', 1.5); }
    g.fillStyle = 'rgba(184,134,43,0.6)'; g.fillRect(bx - 8, y1 + 4, 190, 3);
  }

  // =========================================================
  //  客席（後ろ姿）
  // =========================================================
  function updCrowd(p, dt, M) {
    const t = M.t, mode = M.mode, h = M.h;
    p.E = { eyes: 'open', mouth: 'line', brow: 0 };
    p.dy = 0; p.dx = 0; p.clap = 0; p.shake = 0;
    if (mode === 'play') { p.dy = Math.abs(Math.sin(M.beat * Math.PI + p.seed)) * -1.5; p.turn *= 0.9; }
    else if (mode === 'hold' || mode === 'poised') {
      if (mode === 'hold' && h > p.nextTurn && p.turnEnd < t) {
        p.turnEnd = t + R(1.0, 2.0); p.turnDir = Math.random() < 0.5 ? -1 : 1;
        p.nextTurn = h + R(2.5, 7) * (1.2 - M.ten * 0.7);
        if (Math.random() < 0.7) SNDX.whisper(0.18 + 0.2 * M.ten, (p.x - 600) / 600);
        else SNDX.mumble(0.25 + 0.2 * M.ten, (p.x - 600) / 600);
        if (Math.random() < 0.35 + M.ten * 0.3) PARTS.bubble(p.x + p.turnDir * p.r * 0.6, p.y - p.r * 1.9, Math.random() < 0.5 ? 'q' : 'dots', 1.3, p.row ? 1.2 : 0.8);
      }
      const tgt = p.turnEnd > t ? p.turnDir * 0.85 : 0;
      p.turn += clamp(tgt - p.turn, -dt * 5, dt * 5);
      if (p.turnEnd > t) { p.dx = p.turnDir * 3; p.E.mouth = 'o'; }
      if (p.cougher && mode === 'hold' && h > p.coughAt) {
        const c = h - p.coughAt;
        if (c < 1.2) { p.shake = 1; if (!p.coughed) { p.coughed = true; SNDX.cough(0, 0.6, (p.x - 600) / 600, true); } }
        else { p.coughAt = h + R(4, 8); p.coughed = false; }
      }
      p.dy = -M.ten * 2;
      if (glare.until > t) { p.turn += clamp(0 - p.turn, -dt * 6, dt * 6); }
    } else if (mode === 'blast') {
      const k2 = 1 - clamp(M.rel / 0.7, 0, 1);
      p.dy = -M.I * 22 * k2 * (p.row ? 1.2 : 0.8); p.turn = 0;
      p.E.wind = Math.sign(p.x - M.rx) * M.I * 1.6 * k2;
    } else if (mode === 'after') {
      p.clap = 1; p.turn *= 0.8;
      if (M.I > 0.55) p.dy = -6;
    } else {
      // 開演前・待機：となりと話す
      if (t > p.nextTurn + (p.idleOff || 0)) { p.idleOff = 0; p.nextTurn = t + R(3, 9); p.turnEnd = t + R(1, 2.2); p.turnDir = Math.random() < 0.5 ? -1 : 1; }
      const tgt = p.turnEnd > t ? p.turnDir * 0.8 : 0;
      p.turn += clamp(tgt - p.turn, -dt * 4, dt * 4);
    }
  }
  function drawCrowdRow(g, row, M) {
    const list = crowd.filter(c => c.row === row);
    for (const p of list) {
      const r = p.r;
      const sh = p.shake ? Math.sin(M.t * 35 + p.seed) * 2 : 0;
      const x = p.x + p.dx + sh, y = p.y + p.dy;
      p.hx = x; p.hy = y;
      // かた
      rrect(g, x - r * 1.7, y + r * 0.75, r * 3.4, r * 2.2, r * 0.8); fs(g, p.cloth, OL, 2);
      ART.headBack(g, x, y, r, p, p.turn, p.E);
      // 拍手の手（頭の上で）
      if (p.clap) {
        const ph = Math.sin(M.t * 14 + p.seed);
        const gap = r * 0.22 + Math.max(0, ph) * r * 0.55;
        const hy = y - r * (M.I > 0.55 ? 1.75 : 1.35);
        arm(g, x - r * 1.3, y + r * 0.9, x - gap, hy, r * 0.32, p.cloth, -r * 0.55, null);
        arm(g, x + r * 1.3, y + r * 0.9, x + gap, hy, r * 0.32, p.cloth, r * 0.55, null);
        for (const s of [-1, 1]) { ell(g, x + s * gap, hy - r * 0.05, r * 0.2, r * 0.3, s * 0.2); fs(g, p.skin, OL, 1.8); }
        if (ph < -0.6) { g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { const a = -Math.PI / 2 + i * 0.6; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.45, hy + Math.sin(a) * r * 0.45); g.lineTo(x + Math.cos(a) * r * 0.75, hy + Math.sin(a) * r * 0.75); g.lineWidth = 2; g.strokeStyle = '#fff3b0'; g.stroke(); } }
      }
      if (p.hat) {
        if (p.hatAnim) {
          const a = p.hatAnim, u = a.t / a.dur;
          g.save(); g.translate(x + a.dx * u, y - a.h * 4 * u * (1 - u)); g.rotate(a.spin * u); ART.hat(g, 0, 0, r, p.hat, '#ffd2e6'); g.restore();
        } else ART.hat(g, x - p.turn * r * 0.2, y, r, p.hat, '#ffd2e6');
      }
    }
    // いすの背もたれ
    const sy = row === 0 ? 742 : 834, sh = row === 0 ? 46 : 70, sw = row === 0 ? 112 : 190;
    for (const p of list) {
      rrect(g, p.x - sw / 2, sy, sw, sh, row === 0 ? 14 : 22);
      const gr = g.createLinearGradient(0, sy, 0, sy + sh);
      gr.addColorStop(0, '#c23048'); gr.addColorStop(1, '#6a1426');
      fs(g, gr, '#2a0712', 2);
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(p.x - sw / 2 + 10, sy + 5, sw - 20, 4);
    }
  }

  // =========================================================
  //  ねこ
  // =========================================================
  function updCat(dt, M) {
    if (!cat.on) return;
    cat.t += dt;
    if (cat.st === 'walk') {
      cat.x += cat.dir * 70 * dt;
      if (cat.x < 700) { cat.st = 'sit'; cat.t = 0; SNDX.meow(0.7); }
    } else if (cat.st === 'sit') {
      if (M.mode !== 'hold') { cat.st = 'jump'; cat.t = 0; cat.puff = 1; }
    } else if (cat.st === 'jump') {
      cat.x -= 380 * dt;
      if (cat.x < 160) { cat.on = false; cat.st = 'none'; }
    }
  }
  function drawCat(g, M) {
    if (!cat.on) return;
    const x = cat.x;
    let y = 628;
    const walk = cat.st === 'walk';
    if (cat.st === 'jump') y -= Math.max(0, Math.sin(Math.min(1, cat.t / 0.6) * Math.PI)) * 60;
    const fur = '#f2a65a', furD = '#c97a34';
    const pf = cat.st === 'jump' ? 1.25 : 1;
    g.save(); g.translate(x, y); g.scale(cat.dir * -1 * pf, pf);
    // しっぽ
    const tw = Math.sin(M.t * (cat.st === 'sit' ? 2.5 : 6)) * 0.5;
    g.beginPath(); g.moveTo(14, -8); g.quadraticCurveTo(34, -10, 32 + tw * 10, -34);
    g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = OL; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = fur; g.stroke();
    // 体
    if (cat.st === 'sit') { ell(g, 6, -14, 16, 18); fs(g, fur, OL, 2); }
    else {
      ell(g, 2, -12, 22, 12); fs(g, fur, OL, 2);
      const lg = walk ? Math.sin(M.t * 12) * 4 : 0;
      for (const [lx, ph] of [[-12, 1], [-4, -1], [10, -1], [16, 1]]) { g.beginPath(); g.moveTo(lx, -4); g.lineTo(lx + lg * ph, 4); g.lineWidth = 6; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = fur; g.stroke(); }
    }
    // 頭
    const hx = cat.st === 'sit' ? 0 : -18, hy = cat.st === 'sit' ? -36 : -22;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 5, hy - 8); g.lineTo(hx + s * 12, hy - 18); g.lineTo(hx + s * 13, hy - 4); g.closePath(); fs(g, fur, OL, 1.8); }
    circ(g, hx, hy, 12); fs(g, fur, OL, 2);
    g.beginPath(); g.moveTo(hx - 4, hy - 11); g.lineTo(hx - 2, hy - 6); g.moveTo(hx + 4, hy - 11); g.lineTo(hx + 2, hy - 6); g.lineWidth = 2; g.strokeStyle = furD; g.stroke();
    const look = cat.st === 'sit' ? -2 : 0;
    if (cat.st === 'jump') { for (const s of [-1, 1]) { circ(g, hx + s * 4.5, hy - 1, 3.2); fs(g, '#fff', OL, 1.2); circ(g, hx + s * 4.5, hy - 1, 1.2); fs(g, OL); } }
    else for (const s of [-1, 1]) { ell(g, hx + s * 4.5, hy - 1 + look, 2.2, 3); fs(g, OL); }
    circ(g, hx, hy + 3, 1.5); fs(g, '#ff8fa8');
    g.restore();
  }

  // =========================================================
  //  描画まとめ
  // =========================================================
  function prepMus(p) {
    const k = p.k, r = 20 * k;
    p.sy = p.sy0 + (p.bob || 0);
    p.hx = p.x + (p.lean || 0); p.hy = p.sy - r * 0.95 + (p.headDy || 0);
  }
  C.prep = () => { mus.forEach(prepMus); };
  C.drawStage = (g, M) => {
    const back = mus.filter(m => m.y < 380), mid = mus.filter(m => m.y >= 380 && m.y < 500), front = mus.filter(m => m.y >= 500);
    for (const list of [back, mid, front]) {
      for (const p of list) {
        prepMus(p);
        // 震え（からだ全体）
        g.save();
        if (p.trem > 0.4 && (M.mode === 'hold')) { const a = (p.trem - 0.4) * 1.2; g.translate(jit(M.t, p.seed, 61) * a, jit(M.t, p.seed + 1, 57) * a * 0.5); }
        ROLE[p.role].draw(g, p, M);
        g.restore();
      }
    }
  };
  C.drawConductor = (g, M) => { drawConductor(g, M); drawCat(g, M); };
  C.drawBoxes = (g, M) => {
    for (const p of box) drawBox(g, p, M);
    for (const side of [-1, 1]) { drawBalustrade(g, side, 318); drawBalustrade(g, side, 548); }
  };
  C.drawCrowd = (g, M) => { drawCrowdRow(g, 0, M); drawCrowdRow(g, 1, M); };

  // ジャーンの瞬間
  C.onRelease = (I, rx, ry) => {
    // 帽子が飛ぶ
    if (I > 0.28) {
      for (const p of [...box, ...crowd]) if (p.hat) p.hatAnim = { t: 0, dur: 0.9 + I * 0.6, h: 30 + 90 * I, dx: R(-20, 20) * I, spin: R(-1, 1) * (2 + 6 * I) };
    }
    if (I > 0.75) C.blowWig(I);
    // せき・くしゃみの けむり
    const coughers = [boxId('R1'), boxId('L1'), ...crowd.filter(c => c.cougher)];
    for (const p of coughers) PARTS.puffAt(p.hx + (p.face ? -p.face * 10 : 0), (p.hy || p.y) + 10, 2 + Math.round(3 * I), '#ffffff');
    if (I > 0.3) PARTS.puffAt(boxId('L1').x + 20, boxId('L1').y + 10, 4, '#ffffff');
    // 汗がぜんぶ飛ぶ
    for (const p of mus) PARTS.sweatFly(p.hx, p.hy - 10, 1 + Math.round(2 * I));
    PARTS.sweatFly(CON.x, con.sy - 30, 2 + Math.round(4 * I));
    if (I > 0.5) {
      const L1 = boxId('L1');
      for (let i = 0; i < 4; i++) PARTS.feather(L1.x + 10, L1.y - 30);
    }
  };
  return C;
})();
