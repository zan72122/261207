/* いきのたび — ゲーム本体（MVP）
 *
 * - 型はめ：トレイ（4つ）からドラッグ → 近ければ吸着 → 外れたらトレイへ戻る
 * - 子どもはいつも呼吸している。はまるたびに深呼吸をひとつして、空気がその場所まで進む
 * - 全部はまると、吸う・吐くの通しアニメ：横隔膜が下がる → 肺がふくらむ → 胸が上がる → 空気が入る。吐くときは逆
 * - 画面に文字・数字は出さない（fillText を一切使わない）。音なし。失敗・減点なし
 */
(function (RP) {
  'use strict';
  var W = RP.W, H = RP.H;
  var clamp = RP.clamp, lerp = RP.lerp, ease = RP.ease, rand = RP.rand, span = RP.span;
  var AIR = RP.AIR, FEET = RP.FEET, WAIST = RP.WAIST, RING = RP.RING, HAND = RP.HAND, REG = RP.REG, HILUM = RP.HILUM;

  var qs;
  try { qs = new URLSearchParams(location.search); } catch (e) { qs = { get: function () { return null; } }; }
  var SPEED = clamp(parseFloat(qs.get('speed')) || 1, 0.25, 12); // 検証用の早送り（画面には何も出ない）

  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var view = { w: 0, h: 0, dpr: 1, s: 1, ox: 0, oy: 0 };
  var bgCanvas = document.getElementById('bg'); // 動かない背景は別キャンバスに一度だけ描く
  var layers = { base: null, torso: null, head: null, wells: null };

  // トレイ（体の左右に2つずつ）
  var PADS = [{ x: 186, y: 228 }, { x: 186, y: 572 }, { x: 1014, y: 228 }, { x: 1014, y: 572 }];
  var PAD_R = 108;
  var SNAP_AUTO = 26;    // ドラッグ中、ここまで近づけば自分から吸いつく
  var SNAP_RELEASE = 70; // はなしたとき、ここまで近ければ吸着
  var BIG_REST = { x: 968, y: 384, r: 68 }; // ゴールの大きなしゃぼん玉がうかぶ場所
  var CONFETTI = ['#ff8fa8', '#ffd15c', '#8fd9a8', '#7cc7f2', '#c6a5f0', '#ffb37a'];

  // 呼吸のしかた（amp＝深さ。tin 吸う／hold とめる／tout 吐く／rest ひとやすみ。秒）
  var BREATH = {
    idle: { amp: 0.36, tin: 1.5, hold: 0.12, tout: 1.7, rest: 0.45, per: 1 },
    deep: { amp: 0.8, tin: 1.6, hold: 0.3, tout: 1.75, rest: 0.25, per: 3 },
    finale: { amp: 1, tin: 1.9, hold: 0.3, tout: 1.9, rest: 0.2, per: 4 },
    last: { amp: 1, tin: 2.1, hold: 0.45, tout: 2.5, rest: 0.3, per: 4 }
  };
  var SIDES = ['lungR', 'lungL'];
  var CHEST_X = 0.042, CHEST_Y = 0.028; // 深く吸ったとき、胸が横にふくらむ・肩が上がる割合

  // ------------------------------------------------------------
  // 状態
  // ------------------------------------------------------------
  var pieces = {}, pieceList = [];
  RP.PIECES.forEach(function (def) {
    var p = {
      def: def, id: def.id, z: def.z,
      state: 'queue', pad: -1, x: 0, y: 0, scale: 1, tween: null,
      placedAt: -99, pulseAt: -99, pulseKind: '', appearAt: 0, ph: Math.random() * 6.28,
      sprite: null, bbox: null, cx: 0, cy: 0, w: 0, h: 0, trayScale: 1, dragScale: 1
    };
    pieces[def.id] = p;
    pieceList.push(p);
  });
  var byZ = pieceList.slice().sort(function (a, b) { return a.z - b.z; });

  var state = {
    t: 0,
    phase: 'play', // play → finale → complete → resetting → play
    queue: [],
    drag: null,
    breath: null, breathCount: 0,
    vol: 0, volLung: 0, volChest: 0, // 息の量 0..1（横隔膜→肺→胸の順に少しずつ遅れて動く）
    fr: { tsx: 1, tsy: 1, hdy: 0 },
    puffs: [],      // 空気のつぶ（体の座標）
    flow: { trachea: 0, bronchi: 0 },
    bubbles: [],    // しゃぼん玉（画面の座標）
    big: null,      // ゴールの大きなしゃぼん玉
    particles: [],  // キラキラ（画面の座標）
    confetti: [],
    mouthSx: 1, mouthSy: 1, sniff: 0, ringPuff: 0,
    fig: { dy: 0, rot: 0 },
    hops: [],
    happyUntil: 0, blinkAt: 2, blinkU: 0,
    look: { x: 0, y: 0 },
    padAlpha: [1, 1, 1, 1],
    lastInputAt: -99, wandHopAt: -99,
    finaleAt: 0, finaleN: -1, celebrateAt: -99, resetAt: 0, confAcc: 0,
    clouds: [],
    events: [] // 検証用の記録（表示はしない）
  };
  function log(type, data) {
    state.events.push({ t: Math.round(state.t * 100) / 100, type: type, data: data || null });
    if (state.events.length > 600) state.events.shift();
  }

  [[120, 96, 1.0, 9], [520, 300, 0.7, 6], [900, 60, 0.85, 12], [1010, 420, 0.6, 7], [320, 480, 0.55, 5]].forEach(function (c) {
    state.clouds.push({ x: c[0], y: c[1], s: c[2], v: c[3] });
  });

  // ------------------------------------------------------------
  // 下ごしらえ（寸法とり・スプライト）
  // ------------------------------------------------------------
  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  /** 使い終わったキャンバスのメモリを返す（iPad Safari はキャンバス総量に上限がある） */
  function free(c) { if (c) { c.width = 0; c.height = 0; } }

  var lungPts = { lungR: [], lungL: [] }; // 肺の中の、空気がたまる場所

  function measurePieces() {
    var c = mk(W, H);
    var g = c.getContext('2d', { willReadFrequently: true });
    pieceList.forEach(function (p) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, W, H);
      p.def.draw(g);
      var d = g.getImageData(0, 0, W, H).data;
      var x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (var y = 0; y < H; y++) {
        var row = y * W * 4;
        for (var x = 0; x < W; x++) {
          if (d[row + x * 4 + 3] > 10) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      }
      p.bbox = { x0: x0, y0: y0, x1: x1 + 1, y1: y1 + 1 };
      p.w = p.bbox.x1 - x0;
      p.h = p.bbox.y1 - y0;
      p.cx = (x0 + p.bbox.x1) / 2;
      p.cy = (y0 + p.bbox.y1) / 2;
      var maxDim = Math.max(p.w, p.h);
      p.trayScale = clamp(172 / maxDim, 0.5, 1.95); // トレイでは見やすい大きさに
      p.dragScale = clamp(84 / maxDim, 1, 1.4);     // 小さいピースは持っている間すこし大きく
    });
    // 肺の中の点（ふちから少し内側）をあらかじめ拾っておく
    g.setTransform(1, 0, 0, 1, 0, 0);
    SIDES.forEach(function (id) {
      var shape = RP.LUNG_SHAPE[id], b = pieces[id].bbox, n = 0, guard = 0;
      function inside(x, y) { return g.isPointInPath(shape, x, y); }
      while (n < 36 && guard++ < 4000) {
        var x = rand(b.x0, b.x1), y = rand(b.y0 + 40, b.y1);
        if (inside(x, y) && inside(x - 15, y) && inside(x + 15, y) && inside(x, y - 15) && inside(x, y + 15)) {
          lungPts[id].push([x, y]);
          n++;
        }
      }
      // 万一ひとつも拾えなかったら、まんなかを使う
      if (!lungPts[id].length) lungPts[id].push([pieces[id].cx, pieces[id].cy], [pieces[id].cx, pieces[id].cy + 40], [pieces[id].cx, pieces[id].cy - 30], [pieces[id].cx, pieces[id].cy + 70]);
      while (lungPts[id].length < 4) lungPts[id].push(lungPts[id][0]);
    });
    free(c);
  }

  function tint(img, color) {
    var c = mk(img.width, img.height), g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /** シルエットを e ピクセルぶん内側へけずる */
  function erode(img, e) {
    var c = mk(img.width, img.height), g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      g.drawImage(img, Math.cos(a) * e, Math.sin(a) * e);
    }
    return c;
  }

  var SPAD = 12;
  function buildSprites() {
    pieceList.forEach(function (p) {
      if (p.sprite) { free(p.sprite.img); free(p.sprite.shadow); free(p.sprite.well); }
      var mul = Math.max(p.trayScale, p.dragScale, 1.12);
      var res = Math.min(view.s * view.dpr * mul, 4.5);
      var ww = p.w + SPAD * 2, hh = p.h + SPAD * 2;
      var c = mk(ww * res, hh * res), g = c.getContext('2d');
      g.setTransform(res, 0, 0, res, -(p.bbox.x0 - SPAD) * res, -(p.bbox.y0 - SPAD) * res);
      p.def.draw(g);
      // かげ（シルエットを少しずつずらして重ね、やわらかくする）
      var sil = tint(c, '#4a5a78');
      var sc = mk(c.width, c.height), sg = sc.getContext('2d');
      sg.globalAlpha = 0.09;
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2, rr = (i % 2 ? 3.4 : 1.6) * res;
        sg.drawImage(sil, Math.cos(a) * rr, Math.sin(a) * rr);
      }
      // くぼみ（ふちが暗く、上のふちは少し太い＝へこんで見える。重なっても形が分かる）
      var wc = tint(c, '#5a3d25');
      var wg = wc.getContext('2d');
      wg.globalCompositeOperation = 'source-atop';
      var er = erode(c, 2.1 * res), erT = tint(er, '#bda183');
      wg.drawImage(erT, 0, 1.3 * res);
      free(sil); free(er); free(erT);
      p.sprite = { img: c, shadow: sc, well: wc, ox: p.bbox.x0 - SPAD, oy: p.bbox.y0 - SPAD, w: ww, h: hh };
    });
  }

  function buildChild() {
    var res = view.s * view.dpr;
    [['base', RP.drawBase], ['torso', RP.drawTorso], ['head', RP.drawHead]].forEach(function (q) {
      var r = REG[q[0]];
      free(layers[q[0]]);
      layers[q[0]] = mk(r.w * res, r.h * res);
      var g = layers[q[0]].getContext('2d');
      g.setTransform(res, 0, 0, res, -r.x * res, -r.y * res);
      q[1](g);
    });
  }

  /** むねのくぼみ（重なるので1枚に焼いてから、まとめて半透明で描く） */
  function buildWells() {
    var res = view.s * view.dpr, r = REG.torso;
    if (!layers.wells || layers.wells.width !== Math.ceil(r.w * res) || layers.wells.height !== Math.ceil(r.h * res)) {
      free(layers.wells);
      layers.wells = mk(r.w * res, r.h * res);
    }
    var g = layers.wells.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, layers.wells.width, layers.wells.height);
    g.setTransform(res, 0, 0, res, -r.x * res, -r.y * res);
    byZ.forEach(function (p) {
      if (p.state === 'placed' || !p.sprite || p.def.frame !== 'torso') return;
      g.drawImage(p.sprite.well, p.sprite.ox, p.sprite.oy, p.sprite.w, p.sprite.h);
    });
  }

  function buildBackground() {
    // ぼんやりした絵なので等倍で十分（CSS で画面いっぱいに引きのばされる）
    bgCanvas.width = Math.max(1, Math.round(view.w));
    bgCanvas.height = Math.max(1, Math.round(view.h));
    RP.drawBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height);
  }

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    if (!w || !h) return;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = w;
    view.h = h;
    // ノッチ・ホームバーをよける（下は地面しか無いので半分だけ空ける）
    var inset = { t: 0, r: 0, b: 0, l: 0 };
    var probe = document.getElementById('safe');
    if (probe && window.getComputedStyle) {
      var cs = getComputedStyle(probe);
      inset.t = parseFloat(cs.paddingTop) || 0;
      inset.r = parseFloat(cs.paddingRight) || 0;
      inset.b = (parseFloat(cs.paddingBottom) || 0) * 0.5;
      inset.l = parseFloat(cs.paddingLeft) || 0;
    }
    var aw = Math.max(50, w - inset.l - inset.r), ah = Math.max(50, h - inset.t - inset.b);
    view.s = Math.min(aw / W, ah / H);
    view.ox = inset.l + (aw - W * view.s) / 2;
    view.oy = inset.t + (ah - H * view.s) / 2;
    canvas.width = Math.round(w * view.dpr);
    canvas.height = Math.round(h * view.dpr);
    buildBackground();
    buildChild();
    buildSprites();
    buildWells();
  }

  // ------------------------------------------------------------
  // 座標：体の部分（frame）→ 体（fig）→ 画面のワールド
  //   torso は呼吸でこしを支点にふくらむ。head は肩と一緒に上がる。fig はジャンプとゆれ
  // ------------------------------------------------------------
  function applyFig(g) {
    var f = state.fig;
    g.translate(FEET.x, FEET.y + f.dy);
    g.rotate(f.rot);
    g.translate(-FEET.x, -FEET.y);
  }
  function applyFrame(g, frame) {
    var fr = state.fr;
    if (frame === 'torso') {
      g.translate(WAIST.x, WAIST.y);
      g.scale(fr.tsx, fr.tsy);
      g.translate(-WAIST.x, -WAIST.y);
    } else if (frame === 'head') {
      g.translate(0, fr.hdy);
    }
  }
  function figToWorld(x, y) {
    var f = state.fig;
    var px = x - FEET.x, py = y - FEET.y;
    var c = Math.cos(f.rot), s = Math.sin(f.rot);
    return { x: FEET.x + px * c - py * s, y: FEET.y + f.dy + px * s + py * c };
  }
  function frameToWorld(frame, x, y) {
    var fr = state.fr;
    if (frame === 'torso') return figToWorld(WAIST.x + (x - WAIST.x) * fr.tsx, WAIST.y + (y - WAIST.y) * fr.tsy);
    if (frame === 'head') return figToWorld(x, y + fr.hdy);
    return figToWorld(x, y);
  }
  function target(p) { return frameToWorld(p.def.frame, p.cx, p.cy); }

  // ------------------------------------------------------------
  // ゲームの流れ
  // ------------------------------------------------------------
  function isPlaced(id) { return pieces[id].state === 'placed'; }

  function newGame() {
    state.queue = RP.shuffle(pieceList.map(function (p) { return p.id; }));
    pieceList.forEach(function (p) {
      p.state = 'queue'; p.pad = -1; p.tween = null; p.pulseAt = -99; p.pulseKind = ''; p.placedAt = -99;
    });
    for (var i = 0; i < PADS.length; i++) dealToPad(i, 0.25 + i * 0.12);
    state.phase = 'play';
    state.puffs.length = 0;
    state.big = null;
    state.finaleN = -1;
    state.celebrateAt = -99;
    state.padAlpha = [1, 1, 1, 1];
    if (layers.wells) buildWells();
    log('newGame', { order: state.queue.slice() });
    startBreath('idle');
  }

  function dealToPad(i, delay) {
    if (!state.queue.length) return;
    var p = pieces[state.queue.shift()];
    p.state = 'tray';
    p.pad = i;
    p.x = PADS[i].x;
    p.y = PADS[i].y;
    p.scale = p.trayScale;
    p.appearAt = state.t + delay;
    p.tween = null;
  }

  function pulse(p, kind) { p.pulseAt = state.t; p.pulseKind = kind; }
  function hop(h, dur, delay) { state.hops.push({ t0: state.t + (delay || 0), h: h, dur: dur }); }

  function place(p) {
    var pad = p.pad;
    p.state = 'placed';
    p.pad = -1;
    p.placedAt = state.t;
    p.tween = null;
    p.scale = 1;
    pulse(p, 'pop');
    dealToPad(pad, 0.3);
    buildWells();
    state.happyUntil = Math.max(state.happyUntil, state.t + 1.1);
    hop(7, 0.32);
    log('snap', { id: p.id });

    var all = pieceList.every(function (q) { return q.state === 'placed'; });
    if (all) {
      // ぜんぶそろった：吸う・吐くの通しアニメへ
      state.phase = 'finale';
      state.finaleN = -1;
      state.finaleAt = state.t + 0.7;
      fadePuffs();
      log('allPlaced');
    } else {
      // 深呼吸をひとつ。空気がこのピースのところまで進む
      startBreath('deep', { focus: p.id });
    }
  }

  // ------------------------------------------------------------
  // 呼吸
  // ------------------------------------------------------------
  function startBreath(kind, opt) {
    opt = opt || {};
    var c = BREATH[kind];
    var amp = c.amp;
    if (kind === 'idle' && state.phase === 'complete') amp = 0.46;
    // 横隔膜がはまると、呼吸が力づよくなる
    if (!isPlaced('dia')) amp *= kind === 'idle' ? 0.8 : 0.72;
    fadePuffs();
    var b = {
      kind: kind, focus: opt.focus || null, n: opt.n || 0,
      t0: state.t, v0: state.vol, amp: amp,
      tin: c.tin, hold: c.hold, tout: c.tout, rest: c.rest, per: c.per,
      phase: 'in', reach: {}, outLogged: false
    };
    if (kind === 'idle' && state.phase === 'complete') b.per = 2;
    b.total = b.tin + b.hold + b.tout + b.rest;
    state.breath = b;
    state.breathCount++;
    spawnPuffs(b);
    log('breath', { kind: kind, focus: b.focus, amp: Math.round(amp * 100) / 100 });
    return b;
  }

  function volAt(b, u) {
    if (u <= 0) return b.v0;
    if (u < b.tin) return lerp(b.v0, b.amp, ease.inOutSine(u / b.tin));
    u -= b.tin;
    if (u < b.hold) return b.amp;
    u -= b.hold;
    if (u < b.tout) return lerp(b.amp, 0, ease.inOutSine(u / b.tout));
    return 0;
  }

  function updateBreath() {
    var b = state.breath, t = state.t;
    var u = t - b.t0;
    state.vol = volAt(b, u);            // 横隔膜がまず動く
    state.volLung = volAt(b, u - 0.1);  // つられて肺がふくらむ
    state.volChest = volAt(b, u - 0.16); // 胸が上がる
    var ph = u < b.tin ? 'in' : u < b.tin + b.hold ? 'hold' : u < b.tin + b.hold + b.tout ? 'out' : 'rest';
    if (ph !== b.phase) {
      var prev = b.phase;
      b.phase = ph;
      if (ph === 'hold' || (ph === 'out' && prev === 'in')) log('inhaled', { kind: b.kind, vol: Math.round(state.vol * 100) / 100 });
      if (ph === 'out') onExhaleStart(b);
      if (ph === 'rest') onExhaleEnd(b);
    }
    if (u >= b.total) nextBreath();
  }

  function onExhaleStart(b) {
    if (b.kind === 'finale' || b.kind === 'last') state.happyUntil = Math.max(state.happyUntil, state.t + b.tout);
    if (b.kind === 'last') {
      // さいごの大きな息で、大きなしゃぼん玉がふくらむ
      state.big = { mode: 'grow', x: 0, y: 0, r: 0, t0: state.t, hopAt: -99 };
      log('bigGrow');
    }
  }

  function onExhaleEnd(b) {
    log('exhaled', { kind: b.kind });
    if (b.kind === 'last') celebrate();
  }

  function nextBreath() {
    if (state.phase === 'finale' && state.finaleN >= 0) {
      state.finaleN++;
      if (state.finaleN === 1) { startBreath('finale', { n: 1 }); return; }
      if (state.finaleN === 2) { startBreath('last', { n: 2 }); return; }
    }
    var focus = null;
    if (state.phase === 'play' && state.breathCount % 3 === 0 && state.t - state.lastInputAt > 2.5) {
      // ときどき、まだ外とつながっていないピースにも空気が通る
      var loose = pieceList.filter(function (p) {
        return p.state === 'placed' && p.id !== 'nose' && p.id !== 'mouth' && p.id !== 'dia';
      });
      if (loose.length) focus = RP.pick(loose).id;
    }
    startBreath('idle', { focus: focus });
  }

  // ------------------------------------------------------------
  // 空気のつぶ
  //   道すじ：入口（はな・くち）→ のど → 気管 → 気管支の枝 → 肺の中
  //   ピースの区切り S = [入口, 気管の上, 分かれ目, 枝の先, 肺の中]
  // ------------------------------------------------------------
  function spawnPuffs(b) {
    var plan = [];
    ['nose', 'mouth'].forEach(function (entry) {
      if (!isPlaced(entry)) return;
      SIDES.forEach(function (side) {
        var P = [entry, 'trachea', 'bronchi', side], k = 0;
        while (k < 4 && isPlaced(P[k])) k++;
        for (var n = 0; n < b.per; n++) plan.push({ entry: entry, side: side, i0: 0, i1: k - 1 });
      });
    });
    // はめたばかりのピースが外とつながっていなければ、その場所に空気があらわれて通る
    var foci = b.focus === 'dia' ? SIDES : b.focus ? [b.focus] : [];
    var anyEntry = isPlaced('nose') || isPlaced('mouth');
    foci.forEach(function (x) {
      if (x === 'nose' || x === 'mouth' || !isPlaced(x)) return;
      SIDES.forEach(function (side) {
        var P = [null, 'trachea', 'bronchi', side], xi = P.indexOf(x);
        if (xi < 0) return;
        var i0 = xi, i1 = xi;
        while (i0 > 1 && isPlaced(P[i0 - 1])) i0--;
        while (i1 < 3 && isPlaced(P[i1 + 1])) i1++;
        if (i0 === 1 && anyEntry) return; // もう外とつながっている
        var cnt = Math.max(2, b.per) * (xi === 3 ? 2 : 1);
        for (var n = 0; n < cnt; n++) plan.push({ entry: null, side: side, i0: i0, i1: i1 });
      });
    });
    plan = RP.shuffle(plan);
    for (var i = 0; i < plan.length; i++) state.puffs.push(makePuff(b, plan[i], i, plan.length));
  }

  function makePuff(b, pl, idx, total) {
    var sgn = Math.random() < 0.5 ? -1 : 1;
    var nostril = AIR.nostril[sgn < 0 ? 0 : 1];
    var twigs = AIR.twigs[pl.side];
    var twig = twigs[Math.floor(Math.random() * twigs.length)];
    var tgt = RP.pick(lungPts[pl.side]);
    var tip = twig[twig.length - 1];
    var pts = [];
    if (pl.entry === 'mouth') pts.push([600 + sgn * 9, AIR.mouth.y], [600 + sgn * 3, 230]);
    else pts.push([nostril.x, nostril.y], [600 + sgn * 4, 192], [600, 222]);
    pts.push([AIR.throat.x, AIR.throat.y], [600, 282], [600, 318]);
    for (var i = 0; i < twig.length; i++) pts.push(twig[i]);
    pts.push([lerp(tip[0], tgt[0], 0.5) + rand(-8, 8), lerp(tip[1], tgt[1], 0.5)], tgt);
    var poly = new RP.Poly(RP.spline(pts, 3));
    var S = [0, poly.nearestS(AIR.throat.x, AIR.throat.y), poly.nearestS(AIR.carina.x, AIR.carina.y), poly.nearestS(tip[0], tip[1]), poly.length];
    var sA = S[pl.i0], sB = S[pl.i1 + 1];
    if (pl.i0 === 0 && pl.i1 === 0) sB = 15;              // 入口だけ：すこし入って、そのまま出てくる
    else if (pl.i1 === 1) sB -= 12;                        // 気管まで：下のはしで止まる
    var p = {
      b: b, entry: pl.entry, side: pl.side, i0: pl.i0, i1: pl.i1,
      poly: poly, S: S, sA: sA, sB: sB, sgn: sgn,
      inPoly: null, outPoly: null, toRing: false,
      dIn: (total > 1 ? idx / (total - 1) : 0) * 0.3 + rand(0, 0.04), tIn: 0.62,
      dOut: (total > 1 ? idx / (total - 1) : 0) * 0.28 + rand(0, 0.04), tOut: 0.64,
      r: b.kind === 'idle' ? rand(6.5, 8.5) : rand(8, 11),
      off: rand(-5, 5), spark: Math.random() < 0.5, ph: rand(0, 6.28),
      x: 0, y: 0, alpha: 0, used: 0, s: sA, mode: 'wait', gone: false, fade: 1, done: false, piece: -1
    };
    if (pl.i0 === 0) {
      if (pl.entry === 'mouth') {
        var mx = 600 + sgn * 9;
        p.inPoly = new RP.Poly(RP.spline([[600 + sgn * rand(120, 200), rand(236, 300)], [600 + sgn * 46, 228], [mx, AIR.mouth.y]], 3));
        p.outPoly = new RP.Poly(RP.spline([[mx, AIR.mouth.y], [688, 200 + rand(-12, 12)], [RING.x - 16, RING.y + rand(-7, 7)]], 3));
        p.toRing = true;
      } else {
        p.inPoly = new RP.Poly(RP.spline([[600 + sgn * rand(130, 215), rand(150, 250)], [nostril.x + sgn * 30, nostril.y + 24], [nostril.x, nostril.y]], 3));
        p.outPoly = new RP.Poly(RP.spline([[nostril.x, nostril.y], [nostril.x + sgn * 16, 200], [600 + sgn * rand(70, 135), rand(238, 292)]], 3));
      }
    }
    if (sB - sA < 60) p.tIn = p.tOut = 0.5;
    return p;
  }

  function softLinear(u) { return 0.55 * u + 0.45 * ease.inOutSine(u); }

  /** つぶの位置を、道のり dist（入ってくる向きに測る。マイナスは外）から求める */
  function puffAt(p, dist, out) {
    var x, y, a = 1, zone = 'main', s = p.sA;
    var lenIn = p.inPoly ? p.inPoly.length : 0;
    if (dist < 0 && p.inPoly && !out) {
      var q = p.inPoly.at(lenIn + dist);
      x = q.x; y = q.y; zone = 'in';
      a = span(lenIn + dist, 0, 26);
    } else if (dist < 0 && p.outPoly && out) {
      var o = p.outPoly.at(-dist);
      x = o.x; y = o.y; zone = 'out';
      a = p.toRing ? 1 : 1 - span(-dist, p.outPoly.length * 0.45, p.outPoly.length);
    } else {
      s = clamp(p.sA + Math.max(0, dist), p.sA, p.sB);
      var m = p.poly.at(s);
      // 管の中で横にちらばる
      var k = p.off * (1 - span(s, p.S[3], p.S[3] + 26));
      if (p.i0 === 0) k *= span(s, 0, 20);
      x = m.x - Math.sin(m.ang) * k;
      y = m.y + Math.cos(m.ang) * k;
      // 肺の中は、肺と一緒にふくらむ
      if (s > p.S[3]) {
        var w = span(s, p.S[3], p.S[3] + 30), hl = HILUM[p.side], v = state.volLung;
        x = lerp(x, hl.x + (x - hl.x) * (1 + 0.075 * v), w);
        y = lerp(y, hl.y + (y - hl.y) * (1 + 0.105 * v), w);
      }
      // 顔の中（入口〜のど）はうっすら。入口だけのときは中で見えなくなる
      if (p.i0 === 0 && s < p.S[1]) {
        if (p.i1 === 0) a = 1 - span(s, 3, 13);
        else a = 1 - 0.62 * span(s, 3, 13) * (1 - span(s, p.S[1] - 12, p.S[1]));
      }
      if (p.i0 > 0) a = span(dist, 0, 14); // 途中からあらわれる
    }
    return { x: x, y: y, a: a, zone: zone, s: s };
  }

  function updatePuffs(dt) {
    var t = state.t, ps = state.puffs;
    state.flow.trachea = 0;
    state.flow.bronchi = 0;
    for (var i = ps.length - 1; i >= 0; i--) {
      var p = ps[i], b = p.b;
      if (p.gone) {
        p.fade -= dt * 4;
        if (p.fade <= 0) { ps.splice(i, 1); continue; }
      }
      if (p.done) { ps.splice(i, 1); continue; }
      var u = t - b.t0;
      var lenIn = p.inPoly ? p.inPoly.length : 0, lenMain = p.sB - p.sA, lenOut = p.outPoly ? p.outPoly.length : 0;
      var ui = clamp((u / b.tin - p.dIn) / p.tIn, 0, 1);
      var uo = clamp(((u - b.tin - b.hold) / b.tout - p.dOut) / p.tOut, 0, 1);
      var pos, moving = false;
      if (uo <= 0) {
        // 吸う：外 → 入口 → 中へ
        var d = (lenIn + lenMain) * softLinear(ui) - lenIn;
        pos = puffAt(p, d, false);
        p.dist = d; p.out = false;
        p.alpha = pos.a * span(ui, 0, 0.1);
        moving = ui > 0 && ui < 1;
        if (ui >= 1) {
          // 肺の中でふわふわ
          pos.x += Math.cos(t * 2.3 + p.ph) * 3.2;
          pos.y += Math.sin(t * 2.9 + p.ph) * 3.2;
        }
        if (ui > 0 && !p.gone) noteReach(p, pos);
      } else {
        // 吐く：来た道をもどって、入口から外へ
        var d2 = lenMain - (lenMain + lenOut) * softLinear(uo);
        pos = puffAt(p, d2, true);
        p.dist = d2; p.out = true;
        p.alpha = pos.a;
        if (p.i0 > 0) p.alpha = Math.min(pos.a, 1 - span(uo, 0.82, 1));
        moving = uo < 1;
        if (pos.zone === 'out' && !b.outLogged && !p.gone) { b.outLogged = true; log('airOut', { from: p.entry, kind: b.kind }); }
        if (uo >= 1) {
          p.done = true;
          if (p.toRing) blowBubble(b);
        }
      }
      // 肺まで届いた空気は、体をめぐって色が変わる
      if (p.i1 === 3) p.used = span(u, b.tin * (p.dIn + p.tIn) + 0.15, b.tin + b.hold + b.tout * 0.2);
      p.x = pos.x; p.y = pos.y; p.s = pos.s; p.zone = pos.zone;
      if (moving && pos.zone === 'main') {
        if (pos.s > p.S[1] && pos.s < p.S[2]) state.flow.trachea = 1;
        else if (pos.s >= p.S[2] && pos.s < p.S[3]) state.flow.bronchi = 1;
      }
    }
  }

  var ROUTE_NAMES = ['entry', 'trachea', 'bronchi', 'lung'];
  function noteReach(p, pos) {
    if (pos.zone !== 'main') return;
    var i = pos.s < p.S[1] ? 0 : pos.s < p.S[2] ? 1 : pos.s < p.S[3] ? 2 : 3;
    if (i === 3 && pos.s < p.S[3] + 12) return;
    var name = i === 0 ? (p.entry || 'entry') : i === 3 ? p.side : ROUTE_NAMES[i];
    if (i === 0 && !p.entry) return;
    if (!p.b.reach[name]) {
      p.b.reach[name] = true;
      log('air', { at: name, kind: p.b.kind });
    }
  }

  function fadePuffs() {
    state.puffs.forEach(function (p) { p.gone = true; });
  }

  // ------------------------------------------------------------
  // しゃぼん玉
  // ------------------------------------------------------------
  function blowBubble(b) {
    state.ringPuff = 1;
    if (b.kind === 'last') return; // さいごの息は、ぜんぶ大きなしゃぼん玉へ
    if (state.bubbles.length > 34) return;
    if (b.kind === 'idle' && state.phase !== 'complete' && Math.random() < 0.5) return; // ふだんの息は、ひかえめに
    var w = frameToWorld('torso', RING.x, RING.y);
    var big = b.kind !== 'idle';
    state.bubbles.push({
      x: w.x + rand(-4, 8), y: w.y + rand(-8, 4), r: 0, r1: big ? rand(11, 22) : rand(8, 13),
      vx: rand(-6, 78), vy: rand(-74, -18), age: 0, life: rand(3.2, 6.4), ph: rand(0, 6.28), sw: rand(8, 26)
    });
    log('bubble', { kind: b.kind });
  }

  function popBubble(i) {
    var q = state.bubbles[i];
    sparkBurst(q.x, q.y, 5, ['#ffffff', '#c9efff', '#ffd6ec'], 36 + q.r);
    state.bubbles.splice(i, 1);
  }

  function sparkBurst(x, y, n, colors, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * (i + Math.random() * 0.6) / n;
      var v = speed * rand(0.6, 1.1);
      state.particles.push({
        x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        age: 0, life: rand(0.4, 0.7), r: rand(4, 6.5), color: RP.pick(colors)
      });
    }
  }

  function celebrate() {
    state.celebrateAt = state.t;
    state.happyUntil = state.t + 6.5;
    for (var i = 0; i < 5; i++) hop(i % 2 ? 16 : 24, 0.42, 0.1 + i * 0.5);
    // 大きなしゃぼん玉が、ふわりと はなれていく
    var big = state.big;
    if (big) { big.mode = 'float'; big.t0 = state.t; big.x0 = big.x; big.y0 = big.y; }
    // 左右からクラッカー
    for (var k = 0; k < 70; k++) {
      var left = k % 2 === 0;
      spawnConfetti(left ? rand(-20, 60) : rand(W - 60, W + 20), rand(H * 0.55, H * 0.8),
        (left ? 1 : -1) * rand(160, 520), rand(-760, -380));
    }
    log('celebrate');
  }

  function spawnConfetti(x, y, vx, vy) {
    if (state.confetti.length > 260) return;
    state.confetti.push({
      x: x, y: y, vx: vx, vy: vy, rot: rand(0, 6.28), vr: rand(-6, 6),
      w: rand(9, 16), h: rand(6, 11), color: RP.pick(CONFETTI), shape: Math.random() < 0.25 ? 1 : 0,
      ph: rand(0, 6.28), fl: rand(4, 9), age: 0, life: rand(3.2, 5)
    });
  }

  function startReset() {
    if (state.phase !== 'complete') return;
    state.phase = 'resetting';
    state.resetAt = state.t;
    state.celebrateAt = -99;
    fadePuffs();
    var big = state.big;
    if (big) {
      sparkBurst(big.x, big.y, 12, ['#ffffff', '#c9efff', '#ffd6ec', '#fff3a0'], 150);
      state.big = null;
    }
    byZ.forEach(function (p, i) {
      p.pulseKind = 'vanish';
      p.pulseAt = state.t + i * 0.045;
    });
    log('reset');
  }

  // ------------------------------------------------------------
  // 入力
  // ------------------------------------------------------------
  function toWorld(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.ox) / view.s, y: (e.clientY - r.top - view.oy) / view.s };
  }

  function pickPiece(wx, wy) {
    var best = null, bd = 1e9;
    pieceList.forEach(function (p) {
      if (p.state !== 'tray' && p.state !== 'return') return;
      if (state.t < p.appearAt) return;
      var pad = PADS[p.pad];
      var d = Math.min(Math.hypot(wx - p.x, wy - p.y), Math.hypot(wx - pad.x, wy - pad.y));
      if (d < PAD_R + 10 && d < bd) { bd = d; best = p; }
    });
    return best;
  }

  function onDown(e) {
    e.preventDefault();
    state.lastInputAt = state.t;
    var w = toWorld(e);
    var big = state.big;
    if (big && big.r > 20 && Math.hypot(w.x - big.x, w.y - big.y) < big.r + 26) {
      // 大きなしゃぼん玉をタップ：お祝いが落ち着いていれば、もう一回
      if (state.phase === 'complete') startReset();
      else big.hopAt = state.t;
      return;
    }
    if (state.drag) return;
    var p = state.phase === 'play' ? pickPiece(w.x, w.y) : null;
    if (!p) {
      var canPlay = state.phase === 'play' || state.phase === 'complete';
      var rw = frameToWorld('torso', RING.x, RING.y), hw = frameToWorld('torso', HAND.x, HAND.y);
      if (canPlay && (Math.hypot(w.x - rw.x, w.y - rw.y) < 48 || Math.hypot(w.x - hw.x, w.y - hw.y) < 40)) {
        // しゃぼん玉の輪をタップ：ふーっと深呼吸（口までつながっていれば、しゃぼん玉が出る）
        state.wandHopAt = state.t;
        if (state.breath.kind === 'idle') startBreath('deep');
        return;
      }
      // 小さなしゃぼん玉はタップでわれる（かたまっていたら、指にいちばん近いもの）
      var hit = -1, hd = 1e9;
      for (var i = 0; i < state.bubbles.length; i++) {
        var q = state.bubbles[i];
        var bd = Math.hypot(w.x - q.x, w.y - q.y);
        if (bd < q.r + 20 && bd < hd) { hd = bd; hit = i; }
      }
      if (hit >= 0) { popBubble(hit); return; }
      if (canPlay && w.x > 440 && w.x < 760 && w.y > 20 && w.y < 790) {
        // 子どもをタップ：にっこりして小さくジャンプ
        state.happyUntil = Math.max(state.happyUntil, state.t + 0.9);
        if (!state.hops.length) hop(10, 0.34);
      }
      return;
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 無くても動く */ }
    p.state = 'drag';
    p.tween = null;
    state.drag = {
      id: p.id, pid: e.pointerId, px: w.x, py: w.y,
      gx: p.x - w.x, gy: p.y - w.y, s0: p.scale, t0: state.t,
      lift: e.pointerType === 'mouse' ? 0 : 36
    };
    log('pick', { id: p.id });
  }

  function onMove(e) {
    var d = state.drag;
    if (!d || d.pid !== e.pointerId) return;
    e.preventDefault();
    var w = toWorld(e);
    d.px = w.x;
    d.py = w.y;
    state.lastInputAt = state.t;
  }

  function onUp(e) {
    var d = state.drag;
    if (!d || d.pid !== e.pointerId) return;
    e.preventDefault();
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* 無視 */ }
    var w = toWorld(e);
    if (e.type !== 'pointercancel') { d.px = w.x; d.py = w.y; }
    state.lastInputAt = state.t;
    var p = pieces[d.id];
    state.drag = null;
    var tg = target(p);
    var near = Math.hypot(p.x - tg.x, p.y - tg.y) < SNAP_RELEASE || Math.hypot(d.px - tg.x, d.py - tg.y) < SNAP_RELEASE - 12;
    if (near) snapTo(p); else returnToTray(p);
  }

  function snapTo(p) {
    var tg = target(p);
    p.state = 'snap';
    p.tween = {
      t0: state.t, dur: 0.17, x0: p.x, y0: p.y, s0: p.scale, x1: tg.x, y1: tg.y, s1: 1, ease: ease.outCubic,
      done: function () { place(p); }
    };
  }

  function returnToTray(p) {
    var pad = PADS[p.pad];
    p.state = 'return';
    p.tween = {
      t0: state.t, dur: 0.4, x0: p.x, y0: p.y, s0: p.scale, x1: pad.x, y1: pad.y, s1: p.trayScale, ease: ease.outCubic,
      done: function () { p.state = 'tray'; }
    };
    log('return', { id: p.id });
  }

  function dropDrag() {
    var d = state.drag;
    if (!d) return;
    state.drag = null;
    returnToTray(pieces[d.id]);
  }
  window.addEventListener('blur', dropDrag);
  document.addEventListener('visibilitychange', function () { if (document.hidden) dropDrag(); });

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart'].forEach(function (n) {
    document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
  });

  // ------------------------------------------------------------
  // 更新
  // ------------------------------------------------------------
  function update(dt) {
    var t = state.t;

    // 通しアニメの開始（さいごのピースが落ち着いてから）
    if (state.phase === 'finale' && state.finaleN < 0 && t >= state.finaleAt) {
      state.finaleN = 0;
      state.bubbles.forEach(function (q) { q.life = Math.min(q.life, q.age + 0.6); });
      log('finaleStart');
      startBreath('finale', { n: 0 });
    }

    // 呼吸（放置しても止まらない）
    updateBreath();
    var b = state.breath;
    var vc = state.volChest, fr = state.fr;
    fr.tsx = 1 + CHEST_X * vc;
    fr.tsy = 1 + CHEST_Y * vc;
    fr.hdy = -(WAIST.y - 252) * CHEST_Y * vc;

    // 体：ほんの少しゆれる・ジャンプ
    var f = state.fig;
    f.rot = Math.sin(t * Math.PI * 2 / 6.3) * 0.0045;
    var dy = 0;
    for (var i = state.hops.length - 1; i >= 0; i--) {
      var hp = state.hops[i];
      var hu = (t - hp.t0) / hp.dur;
      if (hu >= 1) { state.hops.splice(i, 1); continue; }
      if (hu > 0) dy -= hp.h * Math.sin(Math.PI * hu);
    }
    f.dy = dy;

    // まばたき
    if (t > state.blinkAt) {
      state.blinkU = (t - state.blinkAt) / 0.16;
      if (state.blinkU >= 1) { state.blinkU = 0; state.blinkAt = t + rand(2.2, 5); }
    }

    // はな・くちの動き（吸うとき：はながひくひく、くちが開く／吐くとき：くちが「ふー」）
    var k = clamp(b.amp * 1.25, 0, 1);
    var msx = 1, msy = 1, sn = 0;
    if (b.phase === 'in') {
      var iu = clamp((t - b.t0) / b.tin, 0, 1);
      msx = 1 - 0.04 * k; msy = 1 + 0.3 * k * Math.sin(Math.PI * Math.min(1, iu * 1.3));
      sn = k * Math.sin(Math.PI * iu) * (0.6 + 0.4 * Math.sin(t * 14));
    } else if (b.phase === 'out') {
      msx = 1 - 0.46 * k; msy = 1 - 0.1 * k;
    }
    var mk2 = Math.min(1, dt * 9);
    state.mouthSx += (msx - state.mouthSx) * mk2;
    state.mouthSy += (msy - state.mouthSy) * mk2;
    state.sniff += (sn - state.sniff) * Math.min(1, dt * 14);
    state.ringPuff = Math.max(0, state.ringPuff - dt * 3);

    // ドラッグ中のピース
    var d = state.drag;
    if (d) {
      var p = pieces[d.id];
      var dk = ease.outCubic(clamp((t - d.t0) / 0.16, 0, 1));
      p.x = d.px + lerp(d.gx, 0, dk);
      p.y = d.py + lerp(d.gy, -d.lift, dk);
      p.scale = lerp(d.s0, p.dragScale, dk);
      var tg = target(p);
      if (Math.hypot(p.x - tg.x, p.y - tg.y) < SNAP_AUTO || Math.hypot(d.px - tg.x, d.py - tg.y) < SNAP_AUTO - 6) {
        try { canvas.releasePointerCapture(d.pid); } catch (err) { /* 無視 */ }
        state.drag = null;
        snapTo(p);
      }
    }

    // トゥイーン
    pieceList.forEach(function (q) {
      var tw = q.tween;
      if (!tw) return;
      var u = clamp((t - tw.t0) / tw.dur, 0, 1), e = tw.ease(u);
      q.x = lerp(tw.x0, tw.x1, e);
      q.y = lerp(tw.y0, tw.y1, e);
      q.scale = lerp(tw.s0, tw.s1, e);
      if (u >= 1) { q.tween = null; tw.done(); }
    });

    updatePuffs(dt);

    // 大きなしゃぼん玉
    var big = state.big;
    if (big) {
      if (big.mode === 'grow') {
        var gu = clamp((t - big.t0) / (b.kind === 'last' ? b.tout : 1), 0, 1);
        big.r = BIG_REST.r * (0.12 + 0.88 * ease.outQuad(gu)) * (1 + 0.03 * Math.sin(t * 13));
        var rw = frameToWorld('torso', RING.x, RING.y);
        big.x = rw.x + big.r * 0.62;
        big.y = rw.y - big.r * 0.72;
      } else if (big.mode === 'float') {
        var fu = clamp((t - big.t0) / 1.7, 0, 1), fe = ease.inOutSine(fu);
        big.r = BIG_REST.r;
        big.x = lerp(big.x0, BIG_REST.x, fe);
        big.y = lerp(big.y0, BIG_REST.y, fe) - Math.sin(Math.PI * fu) * 40;
        if (fu >= 1) { big.mode = 'rest'; big.t0 = t; }
      } else {
        var ru = t - big.t0;
        big.x = BIG_REST.x + Math.sin(ru * 0.9) * 7;
        big.y = BIG_REST.y + Math.sin(ru * 1.6) * 9;
      }
    }

    // 視線
    var lx = 0, ly = 0, tgt = null;
    if (state.drag) tgt = { x: state.drag.px, y: state.drag.py };
    else if (big) tgt = big;
    else if (b.kind !== 'idle' && b.phase === 'out' && isPlaced('mouth')) tgt = { x: RING.x + 30, y: RING.y - 30 };
    if (tgt) {
      var ex = tgt.x - 600, ey = tgt.y - 122, el = Math.hypot(ex, ey) || 1;
      var m = Math.min(1, el / 120);
      lx = ex / el * 4 * m; ly = ey / el * 3.4 * m;
    } else if (b.kind !== 'idle' && b.phase === 'in') {
      ly = -2.2;
    } else {
      lx = Math.sin(t * 0.43) * 2.6; ly = Math.sin(t * 0.31 + 1) * 1.4;
    }
    state.look.x += (lx - state.look.x) * Math.min(1, dt * 7);
    state.look.y += (ly - state.look.y) * Math.min(1, dt * 7);

    // お祝い（紙ふぶきはしばらく降りつづける）
    if (state.celebrateAt > 0) {
      var ct = t - state.celebrateAt;
      if (ct < 4.4 && state.phase !== 'resetting') {
        state.confAcc += dt * 34;
        while (state.confAcc >= 1) {
          state.confAcc -= 1;
          spawnConfetti(rand(-40, W + 40), rand(-80, -20), rand(-40, 40), rand(60, 160));
        }
      }
      if (state.phase === 'finale' && ct > 3.0) {
        state.phase = 'complete';
        log('complete');
      }
      if (ct > 6) state.celebrateAt = -99;
    }

    // もう一回（大きなしゃぼん玉をタップ）
    if (state.phase === 'resetting' && t - state.resetAt > 0.9) newGame();

    // トレイの台：もう出すピースが無ければ消えていく
    for (var pi = 0; pi < PADS.length; pi++) {
      var used = false;
      for (var qi = 0; qi < pieceList.length; qi++) {
        var qq = pieceList[qi];
        if (qq.pad === pi && qq.state !== 'placed' && qq.state !== 'queue') { used = true; break; }
      }
      var want = used || state.queue.length > 0 ? 1 : 0;
      state.padAlpha[pi] += (want - state.padAlpha[pi]) * Math.min(1, dt * 4);
    }

    // しゃぼん玉
    var bs = state.bubbles;
    for (var bi = bs.length - 1; bi >= 0; bi--) {
      var o = bs[bi];
      o.age += dt;
      if (o.age >= o.life || o.y < -40 || o.x > W + 40) {
        if (o.y > -20) sparkBurst(o.x, o.y, 3, ['#ffffff', '#c9efff'], 24);
        bs.splice(bi, 1);
        continue;
      }
      o.r = o.r1 * ease.outBack(clamp(o.age / 0.35, 0, 1));
      o.vx *= 1 - 0.5 * dt;
      o.vy += (-24 - o.vy) * Math.min(1, dt * 0.7);
      o.x += (o.vx + Math.sin(o.ph + o.age * 1.7) * o.sw) * dt;
      o.y += o.vy * dt;
    }

    // キラキラ・紙ふぶき
    var ps = state.particles;
    for (var a = ps.length - 1; a >= 0; a--) {
      var q = ps[a];
      q.age += dt;
      if (q.age >= q.life) { ps.splice(a, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 1 - 2.2 * dt;
      q.vy *= 1 - 2.2 * dt;
    }
    var cf = state.confetti;
    for (var c = cf.length - 1; c >= 0; c--) {
      var cc = cf[c];
      cc.age += dt;
      if (cc.age >= cc.life || cc.y > H + 60) { cf.splice(c, 1); continue; }
      cc.vy += 420 * dt;
      cc.vx *= 1 - 0.9 * dt;
      if (cc.vy > 150) cc.vy = 150 + (cc.vy - 150) * (1 - 3 * dt);
      cc.x += (cc.vx + Math.sin(cc.ph + cc.age * 2.3) * 30) * dt;
      cc.y += cc.vy * dt;
      cc.rot += cc.vr * dt;
    }

    // 雲は風にながれつづける
    state.clouds.forEach(function (cl) {
      cl.x += cl.v * dt;
      if (cl.x > W + 110 * cl.s) cl.x = -110 * cl.s;
    });
  }

  // ------------------------------------------------------------
  // 描画
  // ------------------------------------------------------------
  function drawSprite(g, p, img, x, y, sx, sy, rot, ax, ay) {
    var sp = p.sprite;
    g.save();
    g.translate(x + (ax || 0), y + (ay || 0));
    if (rot) g.rotate(rot);
    g.scale(sx, sy);
    g.drawImage(img, sp.ox - p.cx - (ax || 0), sp.oy - p.cy - (ay || 0), sp.w, sp.h);
    g.restore();
  }

  function drawPlaced(g, p) {
    var t = state.t;
    var sx = 1, sy = 1, ax = 0, ay = 0;
    var w = Math.sin(t * 1.9 + p.ph) * 0.007; // いつも小さく動いている
    if (p.id === 'lungR' || p.id === 'lungL') {
      // 肺：息の量でふくらむ・しぼむ（気管支が入るところが支点）
      var v = state.volLung;
      sx = 1 + 0.075 * v + w;
      sy = 1 + 0.105 * v - w;
      ax = HILUM[p.id].x - p.cx;
      ay = HILUM[p.id].y - p.cy;
    } else if (p.id === 'mouth') {
      sx = state.mouthSx + w; sy = state.mouthSy - w;
      ay = -p.h / 2 + 8;
    } else if (p.id === 'nose') {
      sx = 1 + 0.09 * state.sniff + w; sy = 1 + 0.05 * state.sniff - w;
      ay = -p.h / 2 + 4;
    } else if (p.id === 'trachea' || p.id === 'bronchi') {
      // 空気が通っている間、ぷるぷるする
      var fl = state.flow[p.id] * Math.sin(t * 11) * 0.012;
      sx = 1 + w + fl; sy = 1 - w + fl;
    }
    var pu = (t - p.pulseAt);
    if (pu >= 0) {
      if (p.pulseKind === 'pop' && pu < 0.5) {
        var u1 = pu / 0.5;
        var bb = Math.sin(u1 * Math.PI * 2.5) * (1 - u1) * 0.17;
        sx += bb; sy += bb;
      } else if (p.pulseKind === 'vanish') {
        var u4 = clamp(pu / 0.3, 0, 1);
        var s4 = 1 + 0.2 * Math.sin(u4 * Math.PI) - ease.inQuad(u4);
        sx *= Math.max(0, s4); sy *= Math.max(0, s4);
        if (u4 >= 1) return;
      }
    }
    if (p.id === 'dia') {
      // 横隔膜：吸うと下がって平らになる。吐くとドームにもどる（形そのものを描きなおす）
      var py = RP.diaPeakY(state.vol) + RP.DIA.tc * 0.5;
      g.save();
      g.translate(p.cx, py);
      g.scale(sx + w, sy - w);
      g.translate(-p.cx, -py);
      RP.drawDiaphragm(g, state.vol, t < state.happyUntil);
      g.restore();
      return;
    }
    drawSprite(g, p, p.sprite.img, p.cx, p.cy, sx, sy, 0, ax, ay);
  }

  function drawLoose(g, p, lifted) {
    var t = state.t;
    var x = p.x, y = p.y, s = p.scale, rot = 0;
    if (p.state === 'tray') {
      var au = clamp((t - p.appearAt) / 0.36, 0, 1);
      if (au <= 0) return;
      s *= ease.outBack(au);
      y += Math.sin(t * 1.5 + p.ph) * 3.2;
      rot = Math.sin(t * 1.1 + p.ph * 1.7) * 0.04;
    }
    var sh = lifted ? 12 : 5;
    g.save();
    g.globalAlpha = lifted ? 0.5 : 0.75;
    drawSprite(g, p, p.sprite.shadow, x + sh * 0.5, y + sh, s, s, rot);
    g.restore();
    drawSprite(g, p, p.sprite.img, x, y, s, s, rot);
  }

  function drawPuffs(g) {
    var t = state.t;
    // 空気が届いた肺は、ふくらんでいる間キラキラする
    var v = state.volLung;
    if (v > 0.12) {
      SIDES.forEach(function (id) {
        if (!isPlaced(id) || !state.breath.reach[id]) return;
        var hl = HILUM[id];
        for (var i = 0; i < 4; i++) {
          var q = lungPts[id][i];
          var tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9);
          g.globalAlpha = clamp(v * 1.3, 0, 1) * tw * 0.9;
          RP.sparkle(g, hl.x + (q[0] - hl.x) * (1 + 0.075 * v), hl.y + (q[1] - hl.y) * (1 + 0.105 * v), 5 + 4 * tw, '#ffffff');
        }
      });
      g.globalAlpha = 1;
    }
    state.puffs.forEach(function (p) {
      var a = p.alpha * p.fade;
      if (a <= 0.02) return;
      // しっぽ（流れの向きが分かるように）
      var dir = p.out ? 1 : -1;
      for (var k = 2; k >= 1; k--) {
        var q = puffAt(p, p.dist + dir * k * 9, p.out);
        if (q.zone !== p.zone) continue;
        g.globalAlpha = a * q.a * (k === 1 ? 0.5 : 0.26);
        g.fillStyle = RP.mix('#8fd2fc', '#c3b1f1', p.used);
        g.beginPath();
        g.arc(q.x, q.y, p.r * (k === 1 ? 0.72 : 0.5), 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = a;
      RP.drawPuff(g, p.x, p.y, p.r, p.used, p.spark, t);
    });
    g.globalAlpha = 1;
  }

  function render() {
    var g = ctx, t = state.t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    var k = view.dpr * view.s;
    g.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);

    // ながれる雲
    g.fillStyle = 'rgba(255,255,255,0.5)';
    state.clouds.forEach(function (cl) { RP.drawCloud(g, cl.x, cl.y + Math.sin(t * 0.4 + cl.x * 0.01) * 3, cl.s); });

    // トレイの台
    for (var i = 0; i < PADS.length; i++) {
      var pa = state.padAlpha[i];
      if (pa < 0.01) continue;
      g.save();
      g.globalAlpha = pa;
      g.fillStyle = 'rgba(110,160,190,0.13)';
      g.beginPath(); g.arc(PADS[i].x, PADS[i].y + 6, PAD_R, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.66)';
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 5;
      g.beginPath(); g.arc(PADS[i].x, PADS[i].y, PAD_R, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }

    // 足もとのかげ
    var air = clamp(-state.fig.dy / 30, 0, 1);
    g.fillStyle = 'rgba(70,110,100,' + (0.14 - 0.05 * air) + ')';
    g.beginPath();
    g.ellipse(600, 788, 190 * (1 - 0.15 * air), 12 * (1 - 0.15 * air), 0, 0, Math.PI * 2);
    g.fill();

    // ---- 体 ----
    g.save();
    applyFig(g);
    g.drawImage(layers.base, REG.base.x, REG.base.y, REG.base.w, REG.base.h);

    g.save();
    applyFrame(g, 'torso');
    g.drawImage(layers.torso, REG.torso.x, REG.torso.y, REG.torso.w, REG.torso.h);
    // ハートのもよう（とくとく）
    var hb = Math.pow(Math.max(0, Math.sin(t * 5.2)), 6);
    RP.drawHeart(g, RP.HEART.x, RP.HEART.y, RP.HEART.r, hb);
    g.restore();

    g.save();
    applyFrame(g, 'head');
    g.drawImage(layers.head, REG.head.x, REG.head.y, REG.head.w, REG.head.h);
    RP.drawEyes(g, state.look, state.blinkU > 0 ? Math.sin(state.blinkU * Math.PI) : 0, t < state.happyUntil ? 1 : 0);
    g.globalAlpha = 0.36;
    ['mouth', 'nose'].forEach(function (id) {
      var p = pieces[id];
      if (p.state !== 'placed') g.drawImage(p.sprite.well, p.sprite.ox, p.sprite.oy, p.sprite.w, p.sprite.h);
    });
    g.restore();

    g.save();
    applyFrame(g, 'torso');
    g.globalAlpha = 0.36;
    g.drawImage(layers.wells, REG.torso.x, REG.torso.y, REG.torso.w, REG.torso.h);
    g.restore();

    byZ.forEach(function (p) {
      if (p.state !== 'placed') return;
      g.save();
      applyFrame(g, p.def.frame);
      drawPlaced(g, p);
      g.restore();
    });

    g.save();
    applyFrame(g, 'torso');
    // しゃぼん玉の輪（タップするとぴょこん）
    var wh = clamp((t - state.wandHopAt) / 0.45, 0, 1);
    g.save();
    g.translate(HAND.x, HAND.y);
    g.rotate(Math.sin(wh * Math.PI * 2) * 0.12 * (1 - wh) + Math.sin(t * 1.3) * 0.012);
    g.translate(-HAND.x, -HAND.y);
    RP.drawWand(g, t, state.ringPuff);
    g.restore();
    RP.drawThumb(g);
    drawPuffs(g);
    g.restore();
    g.restore();

    // ---- ワールド座標系 ----
    pieceList.forEach(function (p) { if (p.state === 'tray') drawLoose(g, p, false); });
    pieceList.forEach(function (p) { if (p.state === 'return' || p.state === 'snap') drawLoose(g, p, true); });

    state.bubbles.forEach(function (o) {
      if (o.r < 0.5) return;
      g.save();
      g.globalAlpha = 1 - span(o.age / o.life, 0.88, 1) * 0.5;
      RP.drawBubble(g, o.x, o.y, o.r, t + o.ph, false);
      g.restore();
    });

    // ゴールの大きなしゃぼん玉
    var big = state.big;
    if (big && big.r > 1) {
      var bh = clamp((t - big.hopAt) / 0.5, 0, 1);
      var wob = 1 + Math.sin(t * 5.2) * 0.02 + Math.sin(bh * Math.PI * 3) * 0.08 * (1 - bh);
      g.save();
      g.translate(big.x, big.y);
      g.scale(wob, 2 - wob);
      RP.drawBubble(g, 0, 0, big.r, t, big.mode !== 'grow', true);
      g.restore();
      if (big.mode === 'rest') {
        // まわりのキラキラ
        for (var si = 0; si < 4; si++) {
          var sa = t * 0.9 + si * Math.PI / 2;
          var tw = 0.6 + 0.4 * Math.sin(t * 4 + si * 1.7);
          g.save();
          g.globalAlpha = 0.9 * tw;
          RP.sparkle(g, big.x + Math.cos(sa) * big.r * 1.32, big.y + Math.sin(sa) * big.r * 1.22, 10 * tw, si % 2 ? '#fff3a0' : '#ffffff');
          g.restore();
        }
      }
    }

    state.particles.forEach(function (q) {
      var kk = q.age / q.life;
      g.save();
      g.globalAlpha = 1 - kk;
      RP.sparkle(g, q.x, q.y, q.r * (1 - kk * 0.4), q.color);
      g.restore();
    });

    if (state.drag) drawLoose(g, pieces[state.drag.id], true);

    // 紙ふぶき
    state.confetti.forEach(function (o) {
      g.save();
      g.globalAlpha = 1 - span(o.age / o.life, 0.8, 1);
      g.translate(o.x, o.y);
      g.rotate(o.rot);
      g.scale(1, Math.cos(o.ph + o.age * o.fl));
      g.fillStyle = o.color;
      if (o.shape === 1) { g.beginPath(); g.arc(0, 0, o.h * 0.75, 0, Math.PI * 2); g.fill(); }
      else g.fillRect(-o.w / 2, -o.h / 2, o.w, o.h);
      g.restore();
    });
  }

  // ------------------------------------------------------------
  // ループ
  // ------------------------------------------------------------
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    var sub = Math.max(1, Math.ceil(SPEED));
    for (var i = 0; i < sub; i++) {
      var d = dt * SPEED / sub;
      state.t += d;
      update(d);
    }
    render();
    requestAnimationFrame(frame);
  }

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 80);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize);

  measurePieces();
  resize();
  newGame();
  requestAnimationFrame(frame);

  // 検証用（画面には何も出さない）
  RP.debug = {
    state: state, pieces: pieces, view: view, PADS: PADS, BIG_REST: BIG_REST,
    target: target, frameToWorld: frameToWorld,
    worldToClient: function (x, y) { return { x: x * view.s + view.ox, y: y * view.s + view.oy }; }
  };
})(window.RP);
