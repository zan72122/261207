/* たべもののたび — ゲーム本体
 *
 * - 型はめ：トレイ（4つ）からドラッグ → 近ければ吸着 → 外れたらトレイへ戻る
 * - はまるたびに、その臓器で食べ物が1段階すすむ。全部はまると口から最後まで通しで流れる
 * - 失敗・減点なし
 * - BRIEF2：音声（持った・はまった・間違えた・完成）。ファイルが無ければ無音で続行。右上に音声ON/OFFの小さなボタン
 * - BRIEF3：難易度（レベル1〜99）。助けの軸5つを levels.js の表どおりに切り替える。右上に小さなレベルボタン
 * - BRIEF4：音のフック。トレイのピースをタップ（動かさず離す）と、その臓器らしい実録音（ファイルが無ければ無音）
 * - BRIEF5：前後アイコン（持っている間、はまる場所のそばに「前と後の臓器」の小さなアイコン）
 * - BRIEF5R：自動ヒント（しばらく触らないと、トレイのピースを左から順に、対象スロットが光る）
 *   ※ BRIEF5／5R は常時オンのヒント（HINT）。BRIEF3 のレベル軸「隣の臓器の光」（cfg.glow）とは別の仕組み
 * - BRIEF6：ひらがな表示（持ったとき・はめたとき、画面上の帯に臓器名。次のピースを持つまで残る。大人がON/OFF）
 * - BRIEF7：吸着の手ざわり（近づくと吸い寄せられる・はまる瞬間のスナップ音と小さなフラッシュ・臓器ごとの喜ぶ動き）
 * - BRIEF8：やさしいモード（レベル表示の長押しで切り替え。ピンクの表示・近づくと対象が黄色く光る・吸着範囲2.75倍）
 */
(function (DP) {
  'use strict';
  var W = DP.W, H = DP.H;
  var clamp = DP.clamp, lerp = DP.lerp, ease = DP.ease, rand = DP.rand, span = DP.span;
  var R = DP.ROUTE, ORDER = DP.TUBE_ORDER, HAND = DP.HAND, FEET = DP.FEET;

  var qs;
  try { qs = new URLSearchParams(location.search); } catch (e) { qs = { get: function () { return null; } }; }
  var SPEED = clamp(parseFloat(qs.get('speed')) || 1, 0.25, 12); // 検証用の早送り（画面には何も出ない）

  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var view = { w: 0, h: 0, dpr: 1, s: 1, ox: 0, oy: 0, inset: { t: 0, r: 0, b: 0, l: 0 } };
  // 固定UI（右上の小さなボタン）。位置は画面の右上すみに合わせて resize() で決める
  var ui = {
    left: 0, right: W, top: 0,
    sound: { x: W - 38, y: 38, r: 22, pressAt: -9 },
    level: { x: W - 92, y: 38, r: 22, popAt: -9, easyAt: -9 },
    // レベルボタンをタップしたときだけ出る、大人用の小さなパネル（固定UIではない）
    panel: { open: false, changed: false, credits: [], x: 0, y: 0, w: 300, h: 196, minus: { x: 0, y: 0, r: 27 }, plus: { x: 0, y: 0, r: 27 } },
    press: null
  };
  var FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif';

  // ------------------------------------------------------------
  // BRIEF3：難易度（レベルごとの助けの状態 cfg は levels.js の表から）
  // ------------------------------------------------------------
  var level = 1, cfg = DP.levelAxes(1), wellsDirty = false;
  (function () {
    var n = parseInt(qs.get('level'), 10);
    if (!(n >= 1)) { try { n = parseInt(localStorage.getItem('dp.level'), 10); } catch (e) { n = 1; } }
    level = clamp(n || 1, 1, DP.LEVEL_MAX);
    cfg = DP.levelAxes(level);
  })();
  // ------------------------------------------------------------
  // BRIEF8：やさしいモード（2歳向け）。レベル表示を長押しで切り替え、もう一度長押しで戻る
  // ------------------------------------------------------------
  var easy = false;
  try { easy = localStorage.getItem('dp.easy') === '1'; } catch (eE) { /* 保存できなくても動く */ }
  var EASY_MUL = 2.75; // 吸い付きの範囲を通常の約2.75倍に
  var LONG_MS = 800;   // 長押しとみなす時間（実時間）
  function snapMul() { return easy ? EASY_MUL : 1; }
  function setEasy(on) {
    easy = !!on;
    try { localStorage.setItem('dp.easy', easy ? '1' : '0'); } catch (e) { /* 無視 */ }
    ui.level.easyAt = state.t;
    ui.level.popAt = state.t;
    log('easy', { on: easy });
  }
  /** いま離したら（または持ったままで）吸着する近さか。吸着の判定はここ1か所 */
  function snapReach(d, p, base, margin) {
    var tg = figToWorld(p.cx, p.cy), mul = snapMul();
    var rx = d.rx == null ? p.x : d.rx, ry = d.ry == null ? p.y : d.ry;
    return Math.hypot(rx - tg.x, ry - tg.y) < base * mul || Math.hypot(d.px - tg.x, d.py - tg.y) < (base - margin) * mul;
  }

  // ------------------------------------------------------------
  // BRIEF6：ひらがな表示（初期はON。大人がパネルでON/OFF）
  // ------------------------------------------------------------
  var kanaOn = true;
  try { kanaOn = localStorage.getItem('dp.kana') !== '0'; } catch (eK) { /* 保存できなくても動く */ }
  function setKana(on) {
    kanaOn = !!on;
    try { localStorage.setItem('dp.kana', kanaOn ? '1' : '0'); } catch (e) { /* 無視 */ }
    log('kana', { on: kanaOn });
  }
  /** 帯に出す名前を切り替える（持ったとき・はめたとき）。次に持つまで残る */
  function showName(id, placed) {
    var k = state.kana;
    if (k.id !== id) k.changeAt = state.t;
    k.id = id;
    k.placed = !!placed;
    if (placed) k.placedAt = state.t;
  }

  // ------------------------------------------------------------
  // BRIEF5／5R：ヒント（常時オン。レベル cfg とは無関係に働く）
  // ------------------------------------------------------------
  var HINT = {
    icons: true,  // BRIEF5：前後アイコン
    auto: true,   // BRIEF5R：自動ヒント
    idle: 8,      // これだけ触らないと、自動ヒントの「周」が始まる（秒）
    step: 1.5,    // 1ピースあたりの光る時間（秒）
    gap: 6        // 周と周のあいだ（秒）
  };
  var ICON_BOX = 32;
  /**
   * 自動ヒントを出す周（BRIEF5R）。周＝トレイを左から右へひとまわり。はめるたびに1周目から数えなおす。
   *   序盤（はめた数 0〜3）：毎周 ／ 中盤（4〜6）：2周目以降 ／ 終盤（7〜9）：3周目のみ
   */
  function hintShownOnLap(placedCount, lap) {
    if (placedCount < 4) return true;
    if (placedCount < 7) return lap >= 2;
    return lap === 3;
  }

  // くぼみ（スロット）の見え方：色ヒント・輪郭の段階ごとの濃さ
  var WELL = { fillAlpha: [0.62, 0.5, 0.36], lineAlpha: [0.8, 0.36, 0.2], neutral: '#bda183', pale: '#d9cdb9', line: '#5a3d25' };
  var bgCanvas = document.getElementById('bg'); // 動かない背景は別キャンバスに一度だけ描く
  var layers = { child: null, wells: null, wellLines: null };
  var CREG = { x: 356, y: 0, w: 520, h: 800 }; // 子ども・くぼみを焼く範囲

  // トレイ（体の左右に2つずつ）
  var PADS = [{ x: 186, y: 228 }, { x: 186, y: 572 }, { x: 1014, y: 228 }, { x: 1014, y: 572 }];
  var PAD_R = 108;
  var SNAP_AUTO = 26;    // ドラッグ中、ここまで近づけば自分から吸いつく
  var SNAP_RELEASE = 70; // はなしたとき、ここまで近ければ吸着
  var MAGNET_R = 92;     // BRIEF7：ここまで近づくと、見た目が的へ吸い寄せられはじめる（吸着の判定そのものは変えない）
  var MAGNET_MAX = 0.62; // 吸い寄せの強さ（1で的にぴったり）
  var JOY_DUR = 1.15;    // BRIEF7：はまった臓器が喜ぶ動きの長さ（秒）
  var POOP_LAND = { x: 905, y: 722, r: 54 };
  var CONFETTI = ['#ff8fa8', '#ffd15c', '#8fd9a8', '#7cc7f2', '#c6a5f0', '#ffb37a'];

  // ------------------------------------------------------------
  // 状態
  // ------------------------------------------------------------
  var pieces = {}, pieceList = [];
  DP.PIECES.forEach(function (def) {
    var p = {
      def: def, id: def.id, kind: def.kind, z: def.z,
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
    journey: null,
    particles: [],  // 体の座標系（しずく・星）
    confetti: [],   // 画面の座標系
    poop: null,
    handFood: true, handFoodAt: 0,
    mouthOpen: 1, churn: 0,
    fig: { dy: 0, sx: 1, sy: 1, rot: 0 },
    hops: [],
    happyUntil: 0, blinkAt: 2, blinkU: 0,
    look: { x: 0, y: 0 },
    padAlpha: [1, 1, 1, 1],
    lastInputAt: -99, nextIdleAt: 9,
    finaleAt: 0, finaleHold: false, finaleMax: 0, finalStarted: false, celebrateAt: -99, resetAt: 0,
    bubbles: [],
    flash: null, // BRIEF7：はまった瞬間の小さなフラッシュ { id, t0 }
    hint: { lap: 0, nextAt: 8, sweep: null }, // BRIEF5R
    kana: { id: null, placed: false, changeAt: -9, placedAt: -9 }, // BRIEF6
    events: [] // 検証用の記録（表示はしない）
  };
  function log(type, data) {
    state.events.push({ t: Math.round(state.t * 100) / 100, type: type, data: data || null });
    if (state.events.length > 400) state.events.shift();
  }

  for (var bi = 0; bi < 9; bi++) {
    state.bubbles.push({ x: rand(0, W), y: rand(0, H), r: rand(14, 44), v: rand(5, 13), ph: rand(0, 6.28) });
  }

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
      p.trayScale = clamp(172 / maxDim, 0.5, 1.95); // トレイでは見やすい大きさに（小さいものは小さめのまま）
      p.dragScale = clamp(84 / maxDim, 1, 1.4);     // 小さいピースは持っている間すこし大きく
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
      if (p.sprite) {
        free(p.sprite.img); free(p.sprite.shadow); free(p.sprite.glow); free(p.sprite.glowY); free(p.sprite.icon);
        free(p.sprite.wellFill); free(p.sprite.wellLine);
      }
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
      free(sil);
      // 光（形のまわりがぼんやり光る。ぼんやりで良いので半分の解像度）
      var glw = mk(c.width * 0.5, c.height * 0.5), gg = glw.getContext('2d');
      var wsil = tint(c, '#ffffff');
      gg.globalAlpha = 0.34;
      for (var k2 = 0; k2 < 12; k2++) {
        var a2 = k2 / 12 * Math.PI * 2, r2 = (k2 % 2 ? 7 : 3.5) * res * 0.5;
        gg.drawImage(wsil, Math.cos(a2) * r2, Math.sin(a2) * r2, glw.width, glw.height);
      }
      free(wsil);
      // 小さなアイコン（BRIEF5 の前後アイコン用）
      var ires = view.s * view.dpr, isc = Math.min(ICON_BOX / Math.max(p.w, p.h), 0.8);
      var ic = mk(ICON_BOX * ires, ICON_BOX * ires), ig = ic.getContext('2d');
      ig.setTransform(ires * isc, 0, 0, ires * isc, (ICON_BOX / 2 - p.cx * isc) * ires, (ICON_BOX / 2 - p.cy * isc) * ires);
      p.def.draw(ig);
      p.sprite = {
        img: c, shadow: sc, glow: glw, glowY: tint(glw, '#ffe24a'), icon: ic, wellFill: null, wellLine: null, res: res,
        ox: p.bbox.x0 - SPAD, oy: p.bbox.y0 - SPAD, w: ww, h: hh
      };
    });
  }

  /**
   * くぼみ（スロット）の絵をレベルに合わせて作る。
   * - 色ヒント（BRIEF3 軸2）：臓器と同じ色 → 薄い色 → グレー
   * - 輪郭（BRIEF3 軸3）：はっきりした線 → 薄い線 → なし（上のふちに、へこみの影だけ）
   */
  function buildWellSprites() {
    pieceList.forEach(function (p) {
      var sp = p.sprite;
      if (!sp) return;
      free(sp.wellFill); free(sp.wellLine);
      var res = sp.res, c = sp.img;
      var col = WELL.neutral;
      if (cfg.color === 0) col = DP.ORGAN_COLOR[p.id];
      else if (cfg.color === 1) col = DP.mix(DP.ORGAN_COLOR[p.id], WELL.pale, 0.6);
      sp.wellFill = tint(c, col);
      var ln = tint(c, WELL.line), lg = ln.getContext('2d');
      lg.globalCompositeOperation = 'destination-out';
      if (cfg.outline === 2) {
        lg.drawImage(c, 0, 3.2 * res);
      } else {
        var er = erode(c, (cfg.outline === 0 ? 3.3 : 1.9) * res);
        lg.drawImage(er, 0, (cfg.outline === 0 ? 0.9 : 1.3) * res); // 上のふちを少し太く＝へこんで見える
        free(er);
      }
      sp.wellLine = ln;
    });
  }

  function buildChild() {
    var res = view.s * view.dpr;
    free(layers.child);
    layers.child = mk(CREG.w * res, CREG.h * res);
    var g = layers.child.getContext('2d');
    g.setTransform(res, 0, 0, res, -CREG.x * res, -CREG.y * res);
    DP.drawChild(g);
  }

  function sizeLayer(name) {
    var res = view.s * view.dpr, w = Math.ceil(CREG.w * res), h = Math.ceil(CREG.h * res);
    if (!layers[name] || layers[name].width !== w || layers[name].height !== h) {
      free(layers[name]);
      layers[name] = mk(w, h);
    }
    var g = layers[name].getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    g.setTransform(res, 0, 0, res, -CREG.x * res, -CREG.y * res);
    return g;
  }

  /** まだはまっていないピースのくぼみを、色の層と線の層に焼く（重なりは上のピースが勝つ） */
  function buildWells() {
    var gf = sizeLayer('wells'), gl = sizeLayer('wellLines');
    byZ.forEach(function (p) {
      if (p.state === 'placed' || !p.sprite || !p.sprite.wellFill) return;
      var sp = p.sprite;
      gf.drawImage(sp.wellFill, sp.ox, sp.oy, sp.w, sp.h);
      gl.globalCompositeOperation = 'destination-out';
      gl.drawImage(sp.img, sp.ox, sp.oy, sp.w, sp.h);
      gl.globalCompositeOperation = 'source-over';
      gl.drawImage(sp.wellLine, sp.ox, sp.oy, sp.w, sp.h);
    });
    // 色の層と線の層を、レベルごとの濃さで1枚にまとめておく（毎フレーム描くのは1枚だけ＝MVPと同じ軽さ）
    gf.setTransform(1, 0, 0, 1, 0, 0);
    gf.globalCompositeOperation = 'destination-in';
    gf.globalAlpha = WELL.fillAlpha[cfg.color];
    gf.fillStyle = '#000';
    gf.fillRect(0, 0, layers.wells.width, layers.wells.height);
    gf.globalCompositeOperation = 'source-over';
    gf.globalAlpha = WELL.lineAlpha[cfg.outline];
    gf.drawImage(layers.wellLines, 0, 0);
    gf.globalAlpha = 1;
  }

  function buildBackground() {
    // ぼんやりした絵なので等倍で十分（CSS で画面いっぱいに引きのばされる）
    bgCanvas.width = Math.max(1, Math.round(view.w));
    bgCanvas.height = Math.max(1, Math.round(view.h));
    DP.drawBackground(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height);
  }

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    if (!w || !h) return;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = w;
    view.h = h;
    // ノッチ・ホームバーをよける（下は床しか無いので半分だけ空ける）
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
    view.inset = inset;
    layoutUI();
    canvas.width = Math.round(w * view.dpr);
    canvas.height = Math.round(h * view.dpr);
    buildBackground();
    buildChild();
    buildSprites();
    buildWellSprites();
    buildWells();
    wellsDirty = false;
  }

  /** 固定UIの位置：画面の右上すみ（ワールドの外の余白があればそこへ寄せる） */
  function layoutUI() {
    ui.left = (view.inset.l - view.ox) / view.s;
    ui.right = (view.w - view.inset.r - view.ox) / view.s;
    ui.top = (view.inset.t - view.oy) / view.s;
    ui.sound.x = ui.right - 38;
    ui.sound.y = ui.top + 38;
    ui.level.x = ui.sound.x - 54;
    ui.level.y = ui.sound.y;
    var pn = ui.panel;
    pn.x = ui.right - 12 - pn.w;
    pn.y = ui.top + 70;
    pn.minus.x = pn.x + 52; pn.minus.y = pn.y + 50;
    pn.plus.x = pn.x + pn.w - 52; pn.plus.y = pn.y + 50;
  }
  function hitButton(b, w) { return Math.hypot(w.x - b.x, w.y - b.y) < b.r + 10; }

  // ---- レベルの切り替え ----
  function setLevel(n, save) {
    n = clamp(Math.round(n), 1, DP.LEVEL_MAX);
    if (n === level) return false;
    level = n;
    cfg = DP.levelAxes(n);
    if (save !== false) { try { localStorage.setItem('dp.level', String(n)); } catch (e) { /* 保存できなくても動く */ } }
    wellsDirty = true; // くぼみの絵は次の描画の前に作り直す
    ui.level.popAt = state.t;
    log('level', { level: n, axes: DP.LEVEL_TABLE[n - 1] });
    return true;
  }
  function openPanel() { layoutCredits(); ui.panel.open = true; ui.panel.changed = false; }
  function closePanel() {
    var pn = ui.panel;
    if (!pn.open) return;
    pn.open = false;
    // レベルを変えたら、そのレベルの並びで最初から
    if (pn.changed) { pn.changed = false; restartGame(); }
  }
  function panelDown(w, e) {
    var pn = ui.panel, what = hitButton(pn.minus, w) ? 'minus' : hitButton(pn.plus, w) ? 'plus' : '';
    if (!what && w.y > pn.y + KANA_ROW - 22 && w.y < pn.y + KANA_ROW + 22) {
      // ひらがな表示のON/OFF（BRIEF6）
      setKana(!kanaOn);
      pn.kanaAt = state.t;
      return;
    }
    if (!what) return;
    if (setLevel(level + (what === 'plus' ? 1 : -1))) pn.changed = true;
    ui.press = { what: what, pid: e.pointerId, t0: performance.now(), next: performance.now() + 450, repeating: false };
  }
  /** 押しっぱなしで ＋／− を連続で動かす（実時間で数える） */
  function uiTick(now) {
    var pr = ui.press;
    if (pr && pr.what === 'level' && !pr.long && now - pr.t0 >= LONG_MS) {
      // レベル表示の長押し：やさしいモードの切り替え（BRIEF8）
      pr.long = true;
      setEasy(!easy);
    }
    if (pr && (pr.what === 'minus' || pr.what === 'plus') && now >= pr.next) {
      pr.repeating = true;
      pr.next = now + 90;
      if (setLevel(level + (pr.what === 'plus' ? 1 : -1))) ui.panel.changed = true;
    }
    if (wellsDirty && !(pr && pr.repeating)) {
      wellsDirty = false;
      buildWellSprites();
      buildWells();
    }
  }

  // ------------------------------------------------------------
  // 体の座標 → 画面のワールド座標（呼吸・ジャンプぶんのずれ）
  // ------------------------------------------------------------
  function applyFig(g) {
    var f = state.fig;
    g.translate(FEET.x, FEET.y + f.dy);
    g.rotate(f.rot);
    g.scale(f.sx, f.sy);
    g.translate(-FEET.x, -FEET.y);
  }
  function figToWorld(x, y) {
    var f = state.fig;
    var px = (x - FEET.x) * f.sx, py = (y - FEET.y) * f.sy;
    var c = Math.cos(f.rot), s = Math.sin(f.rot);
    return { x: FEET.x + px * c - py * s, y: FEET.y + f.dy + px * s + py * c };
  }

  // ------------------------------------------------------------
  // ゲームの流れ
  // ------------------------------------------------------------
  function isPlaced(id) { return pieces[id].state === 'placed'; }

  function newGame() {
    // 完成してからの「もう一回」は、次のレベルへ（BRIEF3）
    if (state.levelUpPending) {
      state.levelUpPending = false;
      if (!easy) setLevel(level + 1); // やさしいモードの間は、レベルを進めない（BRIEF8）
    }
    // BRIEF3 軸1：トレイの並び（流れ順 → ランダム）
    state.queue = cfg.tray === 0 ? DP.FLOW_ORDER.slice() : DP.shuffle(pieceList.map(function (p) { return p.id; }));
    pieceList.forEach(function (p) {
      p.state = 'queue'; p.pad = -1; p.tween = null; p.pulseAt = -99; p.pulseKind = ''; p.placedAt = -99; p.tapAt = -9;
    });
    var order0 = state.queue.slice();
    for (var i = 0; i < PADS.length; i++) dealToPad(i, 0.25 + i * 0.12);
    state.phase = 'play';
    state.journey = null;
    state.particles.length = 0;
    state.poop = null;
    state.handFood = true;
    state.handFoodAt = state.t;
    state.mouthOpen = 1;
    state.churn = 0;
    state.finalStarted = false;
    state.nextIdleAt = state.t + 9;
    state.padAlpha = [1, 1, 1, 1];
    state.kana.id = null;
    resetHint();
    if (layers.child) buildWells();
    log('newGame', { order: order0, level: level });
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
    // BRIEF7：カチッ（実録音。ファイルが無ければ無音）＋小さなフラッシュ。喜ぶ動きは drawPlaced が placedAt から描く
    DP.Snap.play();
    state.flash = { id: p.id, t0: state.t };
    burst(p.cx, p.cy, 6, ['#ffffff', '#fff3a0', '#ffe9b0'], Math.max(46, Math.min(p.w, p.h) * 0.9));
    DP.Hook.stop();
    dealToPad(pad, 0.3);
    buildWells();
    state.happyUntil = Math.max(state.happyUntil, state.t + 1.1);
    hop(7, 0.32);
    log('snap', { id: p.id });
    resetHint();
    showName(p.id, true);

    var all = pieceList.every(function (q) { return q.state === 'placed'; });
    if (all) {
      state.phase = 'finale';
      state.finalStarted = false;
      cancelJourney();
      if (p.kind === 'helper') helperAct(p.id);
      state.finaleAt = state.t + (p.kind === 'helper' ? 1.25 : 0.65);
      // BRIEF2：最後のピースの声 → 完成の特別ボイス → 通しアニメ。
      // 声が無い（無音）ときはすぐ次へ進むので、待ち時間は増えない。声が長くても上限で必ず始まる
      state.finaleHold = true;
      state.finaleMax = state.t + 14;
      log('allPlaced');
      DP.Voice.placed(p.id, function (why) {
        if (state.phase !== 'finale' || state.finalStarted) return;
        if (why === 'stopped') { state.finaleHold = false; return; }
        DP.Voice.complete(function () { state.finaleHold = false; });
      });
    } else if (p.kind === 'helper') {
      DP.Voice.placed(p.id);
      helperAct(p.id);
    } else {
      DP.Voice.placed(p.id);
      tubeVignette(p.id);
    }
    state.nextIdleAt = state.t + 9;
  }

  // ---- 助っ人のはたらき（しずくを管へ送る） ----
  var HELP = {
    saliva: { from: 'salivaFrom', to: 'salivaTo', fill: '#93dcf4', line: '#55b6d8' },
    liver: { from: 'liverFrom', to: 'liverTo', fill: '#97d67f', line: '#62aa52' },
    gall: { from: 'gallFrom', to: 'gallTo', fill: '#97d67f', line: '#62aa52' },
    panc: { from: 'pancFrom', to: 'pancTo', fill: '#ffdb6b', line: '#e3ad3c' }
  };
  function helperAct(id, delay) {
    var h = HELP[id];
    if (!h || !isPlaced(id)) return;
    delay = delay || 0;
    var p = pieces[id];
    p.pulseAt = state.t + delay;
    p.pulseKind = 'squeeze';
    var a = R[h.from], b = R[h.to];
    for (var i = 0; i < 3; i++) {
      state.particles.push({
        kind: 'drop', a: a, b: { x: b.x + rand(-3, 3), y: b.y + rand(-3, 3) },
        bend: rand(-10, 10), t0: state.t + delay + 0.12 + i * 0.15, dur: 0.5,
        r: 6.2, fill: h.fill, line: h.line
      });
    }
    log('helper', { id: id });
  }

  // ---- 食べ物の旅 ----
  function softLinear(u) { return 0.55 * u + 0.45 * ease.inOutSine(u); }

  function stepPath(poly, s0, s1, dur, o) {
    o = o || {};
    return {
      dur: dur,
      enter: function (j) {
        var p0 = poly.at(s0);
        this.dx = j.tok.vis ? j.tok.x - p0.x : 0;
        this.dy = j.tok.vis ? j.tok.y - p0.y : 0;
        j.tok.vis = true;
        j.tok.alpha = 1;
        j.tok.scale = 1;
        if (o.enter) o.enter(j);
      },
      update: function (j, u, dt) {
        var e = (o.ease || softLinear)(u);
        var s = lerp(s0, s1, e);
        var p = poly.at(s);
        var k = 1 - span(u, 0, 0.14);
        j.tok.x = p.x + this.dx * k;
        j.tok.y = p.y + this.dy * k;
        if (o.stage) j.tok.stage = lerp(o.stage[0], o.stage[1], o.stageSpan ? span(u, o.stageSpan[0], o.stageSpan[1]) : u);
        if (o.r) j.tok.r = lerp(o.r[0], o.r[1], u);
        if (o.tick) o.tick(j, u, dt, s, p);
      },
      exit: o.exit
    };
  }

  function stepPopIn(pt, stage, r) {
    return {
      dur: 0.24,
      enter: function (j) {
        j.tok.vis = true; j.tok.x = pt.x; j.tok.y = pt.y; j.tok.stage = stage; j.tok.r = r; j.tok.alpha = 1; j.tok.scale = 0;
      },
      update: function (j, u) { j.tok.scale = ease.outBack(u); }
    };
  }

  function stepFadeOut() {
    return {
      dur: 0.42,
      enter: function (j) {
        if (j.tok.vis) burst(j.tok.x, j.tok.y, 5, ['#fff3a0', '#ffffff', '#ffd97a'], 34);
      },
      update: function (j, u) {
        j.tok.scale = 1 + 0.3 * ease.outCubic(u);
        j.tok.alpha = 1 - ease.inQuad(u);
      },
      exit: function (j) { j.tok.vis = false; }
    };
  }

  function burst(x, y, n, colors, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * (i + Math.random() * 0.6) / n;
      var v = speed * rand(0.6, 1.1);
      state.particles.push({
        kind: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        age: 0, life: rand(0.45, 0.75), r: rand(4, 6.5), color: DP.pick(colors)
      });
    }
  }

  function pushOrgan(j, id, first) {
    var S = j.steps;
    j.organ = id;
    log('organ', { id: id, final: j.final });
    switch (id) {
      case 'mouth':
        // 手のおにぎりが口へ → もぐもぐ → かまれて小さなつぶに
        S.push({
          dur: 0.62,
          enter: function (jj) {
            state.handFood = false;
            jj.tookHand = true;
            jj.tok.vis = true; jj.tok.stage = 0; jj.tok.alpha = 1; jj.tok.scale = 1;
          },
          update: function (jj, u) {
            var e = ease.inOutQuad(u);
            jj.tok.x = lerp(HAND.x, R.mouth.x, e);
            jj.tok.y = lerp(HAND.y, R.mouth.y - 2, e) - Math.sin(Math.PI * e) * 64;
            jj.tok.r = lerp(32, 20, e);
            state.mouthOpen = 1 + 0.32 * span(u, 0.35, 0.9);
          }
        });
        S.push({
          dur: 1.4,
          update: function (jj, u) {
            jj.tok.alpha = 1 - span(u, 0, 0.1);
            jj.tok.scale = 1 - 0.45 * span(u, 0, 0.1);
            if (u >= 0.1) jj.tok.vis = false;
            if (u < 0.1) state.mouthOpen = 1.32;
            else if (u < 0.9) state.mouthOpen = 0.66 + 0.46 * Math.cos((u - 0.1) / 0.8 * 3 * Math.PI * 2);
            else state.mouthOpen = lerp(1.12, 1.3, span(u, 0.9, 1));
            if (!jj.sal && u > 0.16) { jj.sal = true; helperAct('saliva'); }
          },
          exit: function (jj) { jj.tok.stage = 1; }
        });
        S.push({
          dur: 0.5,
          enter: function (jj) {
            jj.tok.vis = true; jj.tok.alpha = 1; jj.tok.x = R.mouth.x; jj.tok.y = R.mouth.y + 3; jj.tok.r = 18; jj.tok.stage = 1; jj.tok.scale = 0;
          },
          update: function (jj, u) {
            jj.tok.scale = ease.outBack(span(u, 0, 0.6));
            state.mouthOpen = lerp(1.3, 1, span(u, 0.55, 1));
          },
          exit: function () { state.mouthOpen = 1; }
        });
        break;

      case 'eso':
        // ごっくん：つぶのまま下へ
        if (first) S.push(stepPopIn(R.eso.at(0), 1, 19));
        S.push(stepPath(R.eso, 0, R.eso.length, 1.05, { stage: [1, 1], r: [18, 19], ease: ease.inOutQuad }));
        break;

      case 'stomach':
        // ぐるぐるまぜられて、つぶ → ドロドロ
        if (first) S.push(stepPopIn(R.stomach.at(0), 1, 19));
        S.push(stepPath(R.stomach, 0, R.stomach.length, 2.5, {
          stage: [1, 2], stageSpan: [0.28, 0.8], r: [19, 24],
          tick: function (jj, u) { state.churn = Math.sin(Math.PI * span(u, 0.02, 0.98)); },
          exit: function () { state.churn = 0; }
        }));
        break;

      case 'small':
        // 十二指腸で助っ人の汁がまざる → うねうね進みながら栄養（星）が体へ
        if (first) S.push(stepPopIn(R.small.at(0), 2, 24));
        S.push(stepPath(R.small, 0, R.duoS, 0.7, { stage: [2, 2], r: [24, 22] }));
        S.push({
          dur: 1.5,
          enter: function (jj) {
            var any = isPlaced('liver') || isPlaced('gall') || isPlaced('panc');
            this.dur = any ? 1.5 : 0.3;
            jj.hx = jj.tok.x; jj.hy = jj.tok.y;
            helperAct('liver', 0);
            helperAct('gall', 0.28);
            helperAct('panc', 0.46);
          },
          update: function (jj, u) {
            jj.tok.stage = 2 + ease.inOutSine(span(u, 0.35, 1));
            jj.tok.y = jj.hy + Math.sin(u * Math.PI * 4) * 1.6;
          }
        });
        S.push(stepPath(R.small, R.duoS, R.small.length, 3.5, {
          stage: [3, 4], stageSpan: [0.2, 1], r: [22, 19],
          enter: function (jj) { jj.emit = 0; },
          tick: function (jj, u, dt, s, p) {
            // 横行結腸のうしろをくぐる間はうっすら
            if (isPlaced('large')) {
              var a = span(s, R.tunnelA - 6, R.tunnelA + 6), b = span(s, R.tunnelB - 6, R.tunnelB + 6);
              jj.tok.alpha = 1 - 0.78 * (a - b);
            }
            jj.emit -= dt;
            if (jj.emit <= 0 && s > R.tunnelB + 10) {
              jj.emit = 0.17;
              var ang = rand(0, Math.PI * 2);
              state.particles.push({
                kind: 'star', x: p.x, y: p.y, vx: Math.cos(ang) * rand(34, 60), vy: Math.sin(ang) * rand(34, 60) - 8,
                age: 0, life: rand(1.1, 1.6), r: rand(7.5, 11), rot: rand(0, 6), vr: rand(-2, 2),
                color: DP.pick(['#fff2a0', '#ffd97a', '#ffc4d6', '#fff6c8'])
              });
            }
          },
          exit: function (jj) {
            jj.tok.alpha = 1;
            // 栄養をもらって元気に
            state.happyUntil = Math.max(state.happyUntil, state.t + 1.0);
            hop(9, 0.34);
          }
        }));
        break;

      case 'large':
        // 水分（青いしずく）が吸われて、だんだん茶色く・かたく
        if (first) S.push(stepPopIn(R.large.at(0), 4, 19));
        S.push(stepPath(R.large, 0, R.large.length, 3.3, {
          stage: [4, 5], stageSpan: [0.1, 0.9], r: [19, 20],
          enter: function (jj) { jj.emit = 0.1; jj.side = 1; },
          tick: function (jj, u, dt, s, p) {
            jj.emit -= dt;
            if (jj.emit <= 0 && u < 0.9) {
              jj.emit = 0.24;
              jj.side = -jj.side;
              var n = p.ang + Math.PI / 2 * jj.side;
              state.particles.push({
                kind: 'water', x: p.x + Math.cos(n) * 12, y: p.y + Math.sin(n) * 12,
                vx: Math.cos(n) * 44, vy: Math.sin(n) * 44, ang: n,
                age: 0, life: 1.0, r: 6.2
              });
            }
          }
        }));
        break;

      case 'oshiri':
        // （全部そろった通しのときだけ）かわいいうんちがぽん！
        S.push({
          dur: 0.75,
          enter: function (jj) {
            pulse(pieces.oshiri, 'wiggle');
            jj.sx = jj.tok.x; jj.sy = jj.tok.y;
            jj.tok.vis = true; jj.tok.alpha = 1; jj.tok.scale = 1;
          },
          update: function (jj, u) {
            var e = ease.inOutQuad(span(u, 0.25, 1));
            jj.tok.x = lerp(jj.sx, R.oshiri.x, e);
            jj.tok.y = lerp(jj.sy, R.oshiri.y + 22, e);
            jj.tok.stage = 5 + 0.5 * span(u, 0.5, 1);
            jj.tok.r = lerp(20, 21, u);
          }
        });
        S.push({
          dur: 1.0,
          enter: function (jj) {
            jj.sx = jj.tok.x; jj.sy = jj.tok.y;
            burst(jj.tok.x, jj.tok.y, 8, ['#fff3a0', '#ffffff', '#ffc4d6', '#bfeaff'], 60);
            log('poopOut');
          },
          update: function (jj, u) {
            var e = ease.outQuad(u);
            jj.tok.x = lerp(jj.sx, POOP_LAND.x, e);
            jj.tok.y = lerp(jj.sy, POOP_LAND.y, u) - Math.sin(Math.PI * u) * 150;
            jj.tok.stage = 5.5 + 0.5 * span(u, 0, 0.25);
            jj.tok.r = lerp(21, POOP_LAND.r / 1.05, ease.outCubic(u));
          },
          exit: function (jj) {
            var w = figToWorld(jj.tok.x, jj.tok.y);
            state.poop = { x: w.x, y: w.y, r: POOP_LAND.r, bornAt: state.t, goneAt: -1 };
            jj.tok.vis = false;
            celebrate();
          }
        });
        break;
    }
  }

  function startJourney(startId, final) {
    cancelJourney();
    var j = {
      idx: ORDER.indexOf(startId), final: !!final, organ: startId,
      steps: [], si: 0, st: 0, ending: false, done: false, tookHand: false,
      tok: { x: 0, y: 0, stage: 0, r: 15, alpha: 1, scale: 1, vis: false }
    };
    state.journey = j;
    log('journeyStart', { from: startId, final: j.final });
    pushOrgan(j, startId, true);
    return j;
  }

  function advance(j) {
    if (j.ending || (j.final && j.organ === 'oshiri')) { j.done = true; return; }
    var nextId = ORDER[j.idx + 1];
    var canGo = nextId && isPlaced(nextId) && (nextId !== 'oshiri' || j.final);
    if (canGo) {
      j.idx++;
      pushOrgan(j, nextId, false);
      return;
    }
    // ここまで。おしりがはまっていれば、ふりふりだけ（うんちは全部そろってから）
    if (nextId === 'oshiri' && isPlaced('oshiri')) pulse(pieces.oshiri, 'wiggle');
    j.ending = true;
    j.steps.push(stepFadeOut());
  }

  function updateJourney(dt) {
    var j = state.journey;
    if (!j) return;
    var guard = 0;
    while (!j.done && guard++ < 10) {
      if (j.si >= j.steps.length) { advance(j); continue; }
      var st = j.steps[j.si];
      if (!st.started) {
        st.started = true;
        j.st = 0;
        if (st.enter) st.enter(j);
      } else {
        j.st += dt;
      }
      var u = st.dur > 0 ? clamp(j.st / st.dur, 0, 1) : 1;
      if (st.update) st.update(j, u, dt);
      if (u >= 1) {
        if (st.exit) st.exit(j);
        j.si++;
        dt = 0;
        continue;
      }
      break;
    }
    if (j.done) endJourney(j);
  }

  function endJourney(j) {
    if (state.journey === j) state.journey = null;
    state.churn = 0;
    state.mouthOpen = 1;
    if (j.tookHand && !j.final) regrowHandFood(0.25);
    state.nextIdleAt = state.t + rand(7, 10);
    log('journeyEnd', { at: j.organ, final: j.final });
  }

  function cancelJourney() {
    var j = state.journey;
    if (!j) return;
    if (j.tok.vis) burst(j.tok.x, j.tok.y, 4, ['#ffffff', '#fff3a0'], 28);
    state.journey = null;
    state.churn = 0;
    state.mouthOpen = 1;
    if (j.tookHand) regrowHandFood(0.1);
  }

  function regrowHandFood(delay) {
    state.handFood = true;
    state.handFoodAt = state.t + delay;
  }

  /** いま流れている旅が、このまま id まで届くか */
  function journeyWillReach(id) {
    var j = state.journey;
    if (!j || j.ending || j.done) return false;
    var xi = ORDER.indexOf(id);
    if (xi <= j.idx) return false;
    for (var i = j.idx + 1; i <= xi; i++) if (!isPlaced(ORDER[i])) return false;
    return true;
  }

  function tubeVignette(id) {
    if (id === 'oshiri') {
      pulse(pieces.oshiri, 'wiggle');
      pieces.oshiri.pulseAt = state.t + 0.35;
      return;
    }
    if (journeyWillReach(id)) return;
    startJourney(id, false);
  }

  function startIdleJourney() {
    // いまつながっているところまで、食べ物がもう一度たびをする
    var heads = [];
    for (var i = 0; i < ORDER.length - 1; i++) {
      if (isPlaced(ORDER[i]) && (i === 0 || !isPlaced(ORDER[i - 1]))) heads.push(ORDER[i]);
    }
    var helpers = ['saliva', 'liver', 'gall', 'panc'].filter(isPlaced);
    if (!heads.length || (helpers.length && Math.random() < 0.25)) {
      if (helpers.length) helperAct(DP.pick(helpers));
      else if (isPlaced('oshiri')) pulse(pieces.oshiri, 'wiggle');
      state.nextIdleAt = state.t + rand(5, 8);
      return;
    }
    startJourney(isPlaced('mouth') ? 'mouth' : DP.pick(heads), false);
  }

  function celebrate() {
    state.celebrateAt = state.t;
    state.happyUntil = state.t + 6.5;
    for (var i = 0; i < 5; i++) hop(i % 2 ? 16 : 24, 0.42, 0.1 + i * 0.5);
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
      w: rand(9, 16), h: rand(6, 11), color: DP.pick(CONFETTI), shape: Math.random() < 0.25 ? 1 : 0,
      ph: rand(0, 6.28), fl: rand(4, 9), age: 0, life: rand(3.2, 5)
    });
  }

  function startReset() {
    if (state.phase !== 'complete') return;
    state.levelUpPending = true;
    clearBoard();
    log('reset');
  }

  /** ピースを外して、少しあとに新しいゲームを始める */
  function clearBoard() {
    state.phase = 'resetting';
    state.resetAt = state.t;
    state.celebrateAt = -99;
    state.finaleHold = false;
    cancelJourney();
    DP.Voice.stop();
    if (state.poop && state.poop.goneAt < 0) state.poop.goneAt = state.t;
    byZ.forEach(function (p, i) {
      p.pulseKind = 'vanish';
      p.pulseAt = state.t + i * 0.035;
    });
  }

  /** 大人がレベルを変えたとき：いまのゲームをやめて、新しいレベルで最初から */
  function restartGame() {
    if (state.phase === 'resetting') return;
    dropDrag();
    state.levelUpPending = false;
    clearBoard();
    log('restart', { level: level });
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
    cancelHintSweep();
    var w = toWorld(e);
    if (ui.panel.open) {
      // パネルが出ている間は、パネルの操作か「閉じる」だけ
      var pn = ui.panel;
      if (w.x >= pn.x && w.x <= pn.x + pn.w && w.y >= pn.y && w.y <= pn.y + pn.h) panelDown(w, e);
      else closePanel();
      return;
    }
    if (hitButton(ui.level, w)) {
      if (!state.drag) ui.press = { what: 'level', pid: e.pointerId, t0: performance.now() };
      return;
    }
    if (hitButton(ui.sound, w)) {
      // 音声ON/OFF（固定UIはこのボタンだけ）
      DP.Sound.setEnabled(!DP.Sound.isEnabled());
      ui.sound.pressAt = state.t;
      if (!DP.Sound.isEnabled()) state.finaleHold = false;
      log('sound', { on: DP.Sound.isEnabled() });
      return;
    }
    var po = state.poop;
    if (po && po.goneAt < 0 && Math.hypot(w.x - po.x, w.y - po.y) < po.r * 1.7) {
      // うんちをタップ：お祝いが落ち着いていれば、もう一回
      if (state.phase === 'complete') startReset();
      else po.hopAt = state.t;
      return;
    }
    if (state.drag) return;
    var p = state.phase === 'play' ? pickPiece(w.x, w.y) : null;
    if (!p) {
      if (state.phase !== 'play' && state.phase !== 'complete') return;
      var hw = figToWorld(HAND.x, HAND.y);
      if (state.handFood && Math.hypot(w.x - hw.x, w.y - hw.y) < 52) {
        // 手のおにぎりをタップ：口がはまっていれば「あーん」、まだならぴょこんと跳ねるだけ
        if (isPlaced('mouth') && !state.journey) startJourney('mouth', false);
        else state.handHopAt = state.t;
      } else if (w.x > 446 && w.x < 754 && w.y > 20 && w.y < 790) {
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
      lift: e.pointerType === 'mouse' ? 0 : 36,
      sx: w.x, sy: w.y, r0: performance.now(), moved: false, voiced: false
    };
    log('pick', { id: p.id });
    showName(p.id, false);
  }

  // 「持った」と「タップ」の見分け（BRIEF4）：
  //  動かし始めた／しばらく押さえた → 持った（BRIEF2 の hold ボイス。フックは鳴らさない）
  //  動かさずにすぐ離した           → タップ（フックの音。hold ボイスは鳴らさない）
  var TAP_MOVE = 10, TAP_HOLD_MS = 450;
  function startHold(d) {
    if (d.voiced) return;
    d.voiced = true;
    DP.Hook.stop();
    DP.Voice.hold(d.id);
    log('hold', { id: d.id });
  }

  function onMove(e) {
    var d = state.drag;
    if (!d || d.pid !== e.pointerId) return;
    e.preventDefault();
    var w = toWorld(e);
    d.px = w.x;
    d.py = w.y;
    state.lastInputAt = state.t;
    if (!d.moved && Math.hypot(w.x - d.sx, w.y - d.sy) > TAP_MOVE) {
      d.moved = true;
      startHold(d);
    }
  }

  function onUp(e) {
    var pr = ui.press;
    if (pr && pr.pid === e.pointerId) {
      ui.press = null;
      if (pr.what === 'level' && !pr.long && e.type !== 'pointercancel') openPanel();
      return;
    }
    var d = state.drag;
    if (!d || d.pid !== e.pointerId) return;
    e.preventDefault();
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* 無視 */ }
    var w = toWorld(e);
    if (e.type !== 'pointercancel') { d.px = w.x; d.py = w.y; }
    state.lastInputAt = state.t;
    var p = pieces[d.id];
    state.drag = null;
    if (!d.moved && !d.voiced && e.type !== 'pointercancel') {
      // タップ：その臓器らしい音（BRIEF4）。ピースはその場でぷるんとして台に戻る
      returnToTray(p, true);
      p.tapAt = state.t;
      log('tap', { id: p.id });
      DP.Hook.play(p.id);
      return;
    }
    var near = snapReach(d, p, SNAP_RELEASE, 12);
    if (near) { snapTo(p); return; }
    // 自分の台の上で離しただけなら「置きなおし」。それ以外の場所で離したら「間違えた」
    var pad = PADS[p.pad];
    var back = Math.min(Math.hypot(p.x - pad.x, p.y - pad.y), Math.hypot(d.px - pad.x, d.py - pad.y)) < PAD_R + 6;
    returnToTray(p);
    if (!back && e.type !== 'pointercancel') {
      log('wrong', { id: p.id });
      DP.Voice.wrong();
    }
  }

  function snapTo(p) {
    var tg = figToWorld(p.cx, p.cy);
    p.state = 'snap';
    p.tween = {
      t0: state.t, dur: 0.17, x0: p.x, y0: p.y, s0: p.scale, x1: tg.x, y1: tg.y, s1: 1, ease: ease.outCubic,
      done: function () { place(p); }
    };
  }

  function returnToTray(p, quiet) {
    var pad = PADS[p.pad];
    p.state = 'return';
    p.tween = {
      t0: state.t, dur: quiet ? 0.2 : 0.4, x0: p.x, y0: p.y, s0: p.scale, x1: pad.x, y1: pad.y, s1: p.trayScale, ease: ease.outCubic,
      done: function () { p.state = 'tray'; }
    };
    if (!quiet) log('return', { id: p.id });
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

    // 体：呼吸でゆっくり上下、ほんの少しゆれる（放置しても止まらない）
    var br = Math.sin(t * Math.PI * 2 / 3.7);
    var f = state.fig;
    f.sx = 1 + 0.004 * br;
    f.sy = 1 + 0.009 * br;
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

    // ドラッグ中のピース
    var d = state.drag;
    if (d) {
      var p = pieces[d.id];
      var k = ease.outCubic(clamp((t - d.t0) / 0.16, 0, 1));
      // 指についてくる「もとの位置」（吸着の判定はこちらで行う＝正確さの要求は変えない）
      d.rx = d.px + lerp(d.gx, 0, k);
      d.ry = d.py + lerp(d.gy, -d.lift, k);
      if (!d.voiced && performance.now() - d.r0 > TAP_HOLD_MS) startHold(d);
      var tg = figToWorld(p.cx, p.cy);
      var dist = Math.hypot(d.rx - tg.x, d.ry - tg.y);
      // BRIEF7：近づくほど、見た目が的へ吸い寄せられる
      var want = 0;
      var magR = MAGNET_R * snapMul();
      if (dist < magR) {
        var m = 1 - dist / magR;
        want = MAGNET_MAX * m * m * (3 - 2 * m);
      }
      d.pull = (d.pull || 0) + (want - (d.pull || 0)) * Math.min(1, dt * 16);
      p.x = lerp(d.rx, tg.x, d.pull);
      p.y = lerp(d.ry, tg.y, d.pull);
      p.scale = lerp(lerp(d.s0, p.dragScale, k), 1, d.pull);
      if (snapReach(d, p, SNAP_AUTO, 6)) {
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

    // 視線
    var lx = 0, ly = 0, target = null;
    if (state.drag) target = { x: state.drag.px, y: state.drag.py };
    else if (state.journey && state.journey.tok.vis) target = state.journey.tok;
    else if (state.poop && state.poop.goneAt < 0) target = state.poop;
    if (target) {
      var ex = target.x - 600, ey = target.y - 132, el = Math.hypot(ex, ey) || 1;
      var m = Math.min(1, el / 120);
      lx = ex / el * 4 * m; ly = ey / el * 3.4 * m;
    } else {
      lx = Math.sin(t * 0.43) * 2.6; ly = Math.sin(t * 0.31 + 1) * 1.4;
    }
    state.look.x += (lx - state.look.x) * Math.min(1, dt * 7);
    state.look.y += (ly - state.look.y) * Math.min(1, dt * 7);

    // 通しアニメの開始
    if (state.phase === 'finale' && !state.finalStarted && t >= state.finaleAt &&
      (!state.finaleHold || t >= state.finaleMax)) {
      state.finalStarted = true;
      state.particles.length = 0;
      startJourney('mouth', true);
    }
    updateJourney(dt);

    // お祝い（紙ふぶきはしばらく降りつづける）
    if (state.celebrateAt > 0) {
      var ct = t - state.celebrateAt;
      if (ct < 4.4 && state.phase !== 'resetting') {
        state.confAcc = (state.confAcc || 0) + dt * 34;
        while (state.confAcc >= 1) {
          state.confAcc -= 1;
          spawnConfetti(rand(-40, W + 40), rand(-80, -20), rand(-40, 40), rand(60, 160));
        }
      }
      if (state.phase === 'finale' && ct > 3.0) {
        state.phase = 'complete';
        regrowHandFood(0.2);
        state.nextIdleAt = t + 11;
        log('complete');
      }
      if (ct > 6) state.celebrateAt = -99;
    }

    // もう一回（うんちをタップ）
    if (state.phase === 'resetting' && t - state.resetAt > 0.85) newGame();

    // ひとりでに動く（放置中）
    if ((state.phase === 'play' || state.phase === 'complete') && !state.journey && !state.drag &&
      t > state.nextIdleAt && t - state.lastInputAt > 2.5) {
      startIdleJourney();
    }

    updateAutoHint(t);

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

    // 粒
    var ps = state.particles;
    for (var a = ps.length - 1; a >= 0; a--) {
      var q = ps[a];
      if (q.kind === 'drop') {
        if (t > q.t0 + q.dur) { burst(q.b.x, q.b.y, 2, [q.fill, '#ffffff'], 18); ps.splice(a, 1); }
        continue;
      }
      q.age += dt;
      if (q.age >= q.life) { ps.splice(a, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.kind === 'star') { q.vx *= 1 - 0.9 * dt; q.vy *= 1 - 0.9 * dt; q.rot += q.vr * dt; }
      else if (q.kind === 'water') { q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.6 * dt; }
      else if (q.kind === 'spark') { q.vx *= 1 - 2.2 * dt; q.vy *= 1 - 2.2 * dt; }
    }
    var cf = state.confetti;
    for (var c = cf.length - 1; c >= 0; c--) {
      var o = cf[c];
      o.age += dt;
      if (o.age >= o.life || o.y > H + 60) { cf.splice(c, 1); continue; }
      o.vy += 420 * dt;
      o.vx *= 1 - 0.9 * dt;
      if (o.vy > 150) o.vy = 150 + (o.vy - 150) * (1 - 3 * dt);
      o.x += (o.vx + Math.sin(o.ph + o.age * 2.3) * 30) * dt;
      o.y += o.vy * dt;
      o.rot += o.vr * dt;
    }
    state.bubbles.forEach(function (b) {
      b.y -= b.v * dt;
      if (b.y < -b.r - 10) { b.y = H + b.r + 10; b.x = rand(0, W); }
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
    var sx = 1, sy = 1, rot = 0, ax = 0, ay = 0;
    // いつも小さく動いている
    var w = Math.sin(t * 1.9 + p.ph) * 0.013;
    sx += w; sy -= w;
    if (p.id === 'mouth') {
      sy *= clamp(state.mouthOpen, 0.2, 1.4);
      ay = -p.h / 2 + 4; // 上のくちびるを支点に開け閉め
    }
    if (p.id === 'stomach' && state.churn > 0) {
      var c = Math.sin(t * 11) * 0.055 * state.churn;
      sx += c; sy -= c;
      rot += Math.sin(t * 7) * 0.02 * state.churn;
    }
    if (p.id === 'small' || p.id === 'large' || p.id === 'eso') {
      // 食べ物が通っている間、ぜん動っぽくふくらむ
      var j = state.journey;
      if (j && j.organ === p.id && j.tok.vis) {
        var v = Math.sin(t * 9) * 0.012;
        sx += v; sy += v;
      }
    }
    // BRIEF7：はまった直後、その臓器らしく小さく喜ぶ
    var ju = (t - p.placedAt) / JOY_DUR, wave = null;
    if (ju >= 0 && ju < 1) {
      var dk = 1 - ju;
      var o1 = Math.sin(ju * Math.PI * 4) * dk, o2 = Math.sin(ju * Math.PI * 6) * dk;
      var pop0 = Math.sin(Math.min(1, ju / 0.22) * Math.PI) * 0.1; // まず、ぽんと少し大きく
      sx += pop0; sy += pop0;
      switch (p.id) {
        case 'mouth': sy *= 1 + 0.3 * Math.abs(o2); break;                                   // ぱくぱく
        case 'saliva': sx += 0.13 * o2; sy -= 0.13 * o2; break;                               // ぷるぷる
        case 'eso': wave = { amp: 3.4 * dk, k: 0.085, sp: 15 }; break;                        // ごっくん（上から下へ波）
        case 'stomach': rot += 0.12 * o1; sx += 0.05 * o2; sy -= 0.05 * o2; ay = -p.h * 0.35; break; // ゆらゆら（上を支点に）
        case 'liver': sx += 0.07 * Math.abs(o1); sy += 0.07 * Math.abs(o1); rot += 0.035 * o2; break; // えっへん
        case 'gall': sx += 0.17 * o2; sy -= 0.17 * o2; break;                                 // きゅっきゅっ
        case 'panc': rot += 0.1 * o2; ax = -p.w * 0.38; break;                                // しっぽをふりふり（頭を支点に）
        case 'small': wave = { amp: 4.4 * dk, k: 0.11, sp: 13 }; break;                       // うねうね
        case 'large': wave = { amp: 3.8 * dk, k: 0.045, sp: 8 }; break;                       // もこもこ（ゆっくり大きく）
        case 'oshiri': sy += 0.14 * Math.abs(o1); sx -= 0.07 * Math.abs(o1); ay = p.h * 0.4; break; // ぴょこぴょこ
      }
    }
    var pu = (t - p.pulseAt);
    if (pu >= 0) {
      if (p.pulseKind === 'pop' && pu < 0.5) {
        var u1 = pu / 0.5;
        var b = Math.sin(u1 * Math.PI * 2.5) * (1 - u1) * 0.17;
        sx += b; sy += b;
      } else if (p.pulseKind === 'squeeze' && pu < 0.7) {
        var u2 = pu / 0.7;
        var q = Math.sin(u2 * Math.PI * 3) * (1 - u2) * 0.14;
        sx -= q; sy += q;
      } else if (p.pulseKind === 'wiggle' && pu < 0.8) {
        var u3 = pu / 0.8;
        rot += Math.sin(u3 * Math.PI * 6) * (1 - u3) * 0.26;
      } else if (p.pulseKind === 'vanish') {
        var u4 = clamp(pu / 0.3, 0, 1);
        var s4 = 1 + 0.2 * Math.sin(u4 * Math.PI) - ease.inQuad(u4);
        sx *= Math.max(0, s4); sy *= Math.max(0, s4);
        if (u4 >= 1) return;
      }
    }
    if (wave && !rot) drawSpriteWave(g, p, sx, sy, wave);
    else drawSprite(g, p, p.sprite.img, p.cx, p.cy, sx, sy, rot, ax, ay);
  }

  /** 絵を横に細く切って、段ごとに左右へずらして描く（腸がうねる・食道がごっくんする動き） */
  function drawSpriteWave(g, p, sx, sy, wave) {
    var sp = p.sprite, img = sp.img, k = img.width / sp.w, SL = 3;
    g.save();
    g.translate(p.cx, p.cy);
    g.scale(sx, sy);
    g.translate(-p.cx, -p.cy);
    for (var y = 0; y < sp.h; y += SL) {
      var sh = Math.min(SL * k + 1, img.height - y * k);
      if (sh <= 0) break;
      var dx = Math.sin(y * wave.k - state.t * wave.sp) * wave.amp;
      g.drawImage(img, 0, y * k, img.width, sh, sp.ox + dx, sp.oy + y, sp.w, sh / k);
    }
    g.restore();
  }

  /** BRIEF7：はまった瞬間の小さなフラッシュ（ピースが白く光って、輪がひろがる） */
  function drawSnapFlash(g) {
    var f = state.flash;
    if (!f) return;
    var u = (state.t - f.t0) / 0.32;
    if (u >= 1) { state.flash = null; return; }
    var p = pieces[f.id], e = ease.outCubic(u);
    drawGlow(g, p, 'glow', (1 - u) * (1 - u));
    g.save();
    g.globalAlpha = 0.85 * (1 - u);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 5 * (1 - u) + 1;
    g.beginPath();
    g.ellipse(p.cx, p.cy, p.w / 2 + 6 + 24 * e, p.h / 2 + 6 + 24 * e, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  function drawLoose(g, p, lifted) {
    var t = state.t;
    var x = p.x, y = p.y, s = p.scale, rot = 0;
    var tu = (t - (p.tapAt || -9)) / 0.55;
    if (tu >= 0 && tu < 1) {
      // タップされた：ぷるん
      var tb = Math.sin(tu * Math.PI * 3) * (1 - tu);
      s *= 1 + 0.13 * tb;
      rot += 0.09 * tb;
    }
    if (p.state === 'tray') {
      var au = clamp((t - p.appearAt) / 0.36, 0, 1);
      if (au <= 0) return;
      s *= ease.outBack(au);
      y += Math.sin(t * 1.5 + p.ph) * 3.2;
      rot += Math.sin(t * 1.1 + p.ph * 1.7) * 0.04;
      // 自動ヒント（BRIEF5R）：いま示しているピースも光る
      var hn = hintNow();
      if (hn && hn.id === p.id) {
        s *= 1 + 0.05 * hn.a;
        g.save();
        g.globalAlpha = hn.a;
        drawSprite(g, p, p.sprite.glowY, x, y, s * 1.04, s * 1.04, rot);
        g.restore();
      }
    }
    var sh = lifted ? 12 : 5;
    g.save();
    g.globalAlpha = lifted ? 0.5 : 0.75;
    drawSprite(g, p, p.sprite.shadow, x + sh * 0.5, y + sh, s, s, rot);
    g.restore();
    drawSprite(g, p, p.sprite.img, x, y, s, s, rot);
  }

  function drawParticle(g, q) {
    var t = state.t;
    if (q.kind === 'drop') {
      var u = (t - q.t0) / q.dur;
      if (u < 0 || u > 1) return;
      var e = ease.inOutQuad(u);
      var mx = (q.a.x + q.b.x) / 2, my = (q.a.y + q.b.y) / 2;
      var nx = -(q.b.y - q.a.y), ny = q.b.x - q.a.x, nl = Math.hypot(nx, ny) || 1;
      var cx = mx + nx / nl * q.bend, cy = my + ny / nl * q.bend;
      var x = (1 - e) * (1 - e) * q.a.x + 2 * (1 - e) * e * cx + e * e * q.b.x;
      var y = (1 - e) * (1 - e) * q.a.y + 2 * (1 - e) * e * cy + e * e * q.b.y;
      var e2 = Math.min(1, e + 0.05);
      var x2 = (1 - e2) * (1 - e2) * q.a.x + 2 * (1 - e2) * e2 * cx + e2 * e2 * q.b.x;
      var y2 = (1 - e2) * (1 - e2) * q.a.y + 2 * (1 - e2) * e2 * cy + e2 * e2 * q.b.y;
      DP.droplet(g, x, y, q.r * (0.6 + 0.4 * Math.min(1, u * 4)), Math.atan2(y2 - y, x2 - x), q.fill, q.line);
      return;
    }
    var k = q.age / q.life;
    g.save();
    if (q.kind === 'star') {
      g.globalAlpha = k < 0.15 ? k / 0.15 : 1 - span(k, 0.55, 1);
      DP.star5(g, q.x, q.y, q.r * (0.7 + 0.3 * Math.sin(k * Math.PI)), q.rot, q.color);
    } else if (q.kind === 'water') {
      g.globalAlpha = 1 - span(k, 0.5, 1);
      DP.droplet(g, q.x, q.y, q.r, q.ang, '#9fdcf6', '#5fb9dd');
    } else {
      g.globalAlpha = 1 - k;
      DP.sparkle(g, q.x, q.y, q.r * (1 - k * 0.4), q.color);
    }
    g.restore();
  }

  // ------------------------------------------------------------
  // BRIEF5R：自動ヒント（常時オン）。しばらく触らないと、トレイのピースを左から順に、対象スロットが光る
  // ------------------------------------------------------------
  function resetHint() {
    var h = state.hint;
    h.lap = 0;
    h.sweep = null;
    h.nextAt = state.t + HINT.idle;
  }
  function cancelHintSweep() {
    var h = state.hint;
    if (h.sweep) { h.sweep = null; h.nextAt = state.t + HINT.gap; }
  }
  /** トレイに出ているピースを、左から右（左上→左下→右上→右下）の順に */
  function trayLeftToRight() {
    return pieceList.filter(function (p) { return p.state === 'tray' && state.t >= p.appearAt + 0.4; })
      .sort(function (a, b) { return a.pad - b.pad; })
      .map(function (p) { return p.id; });
  }
  function updateAutoHint(t) {
    var h = state.hint;
    if (!HINT.auto || state.phase !== 'play' || state.drag || ui.panel.open) {
      if (h.sweep) cancelHintSweep();
      return;
    }
    if (h.sweep) {
      var i = Math.floor((t - h.sweep.t0) / HINT.step);
      if (i >= h.sweep.list.length) {
        h.sweep = null;
        h.nextAt = t + HINT.gap;
      } else if (i !== h.sweep.i) {
        h.sweep.i = i;
        log('hint', { id: h.sweep.list[i], lap: h.sweep.lap, n: i });
      }
      return;
    }
    if (t < h.nextAt || t - state.lastInputAt < HINT.idle) return;
    var list = trayLeftToRight();
    if (!list.length) return;
    h.lap++;
    var placedCount = pieceList.filter(function (p) { return p.state === 'placed'; }).length;
    var show = hintShownOnLap(placedCount, h.lap);
    log('hintLap', { lap: h.lap, placed: placedCount, show: show, list: list });
    if (show) h.sweep = { t0: t, list: list, lap: h.lap, i: -1 };
    else h.nextAt = t + list.length * HINT.step + HINT.gap; // 出さない周も、同じ長さだけ待つ
  }
  /** いま自動ヒントで示しているピースと、その光の強さ（0〜1） */
  function hintNow() {
    var sw = state.hint.sweep;
    if (!sw) return null;
    var u = (state.t - sw.t0) / HINT.step, i = Math.floor(u);
    if (i < 0 || i >= sw.list.length) return null;
    var f = u - i;
    var env = Math.min(1, f / 0.18, (1 - f) / 0.22);
    return { id: sw.list[i], a: Math.max(0, env) * (0.78 + 0.22 * Math.sin(state.t * 8)) };
  }
  /** 自動ヒント：対象スロットが光る（体の座標系） */
  function drawAutoHintSlot(g) {
    var hn = hintNow();
    if (hn && pieces[hn.id].state === 'tray') drawGlow(g, pieces[hn.id], 'glowY', hn.a);
  }

  // ------------------------------------------------------------
  // BRIEF5：前後アイコン（常時オン）。持っている間、はまる場所のそばに「前の臓器」「後ろの臓器」の小さなアイコン
  // （BRIEF3 軸5 の drawLevelNeighborGlow とは別もの。こちらはレベルで消えない）
  // ------------------------------------------------------------
  function drawNeighborIcons(g) {
    var d = state.drag;
    if (!HINT.icons || !d) return;
    var nb = DP.FLOW_NEIGHBORS[d.id], an = DP.HINT_ANCHORS[d.id], me = pieces[d.id];
    var u = ease.outBack(clamp((state.t - d.t0) / 0.24, 0, 1));
    ['prev', 'next'].forEach(function (k, i) {
      var id = nb[k], a = an[k];
      if (!id || !a) return;
      var ang = a.ang;
      if (ang == null) ang = k === 'prev' ? Math.atan2(me.cy - a.y, me.cx - a.x) : Math.atan2(a.y - me.cy, a.x - me.cx);
      var col = k === 'prev' ? '#58aee0' : '#ff9a55', R = 21;
      g.save();
      g.translate(a.x, a.y + Math.sin(state.t * 3 + i * 2) * 1.4);
      g.scale(u, u);
      // 矢じるし＝流れの向き（前のアイコン → はまる場所 → 後ろのアイコン）
      g.save();
      g.rotate(ang);
      var ax = k === 'prev' ? R + 3 : -(R + 13);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(ax, -8); g.lineTo(ax + 10, 0); g.lineTo(ax, 8); g.closePath(); g.fill();
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.96)';
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.stroke();
      g.drawImage(pieces[id].sprite.icon, -ICON_BOX / 2, -ICON_BOX / 2, ICON_BOX, ICON_BOX);
      g.restore();
    });
  }

  // ---- BRIEF3 の助け（レベルで変わる） ----

  /** 形のまわりの光を描く（体の座標系） */
  function drawGlow(g, p, key, alpha) {
    var sp = p.sprite;
    if (!sp || !sp[key] || alpha <= 0.01) return;
    g.save();
    g.globalAlpha = Math.min(1, alpha);
    g.drawImage(sp[key], sp.ox, sp.oy, sp.w, sp.h);
    g.restore();
  }

  /**
   * BRIEF3 軸5「隣の臓器の光」：持っているピースの、流れで前・後ろの臓器が光る（前後 → 前だけ → なし）。
   * レベルで外れていく助け。BRIEF5 の前後アイコン（常時オン）とは別の仕組み
   */
  function drawLevelNeighborGlow(g) {
    var d = state.drag;
    if (!d || cfg.glow === 2) return;
    var nb = DP.FLOW_NEIGHBORS[d.id];
    var ids = cfg.glow === 0 ? [nb.prev, nb.next] : [nb.prev];
    var a = (0.66 + 0.3 * Math.sin(state.t * 5.2)) * clamp((state.t - d.t0) / 0.2, 0, 1);
    ids.forEach(function (id) { if (id) drawGlow(g, pieces[id], 'glow', a); });
  }

  /** BRIEF3 軸4「流れの矢印」：食べ物の進む道（常時うっすら → 完成ピースの所だけ → なし） */
  function drawFlowArrows(g) {
    if (cfg.arrows === 2) return;
    var SP = 30, off = (state.t * 11) % SP;
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    DP.ARROW_ROUTE.forEach(function (seg) {
      if (cfg.arrows === 1 && !isPlaced(seg.id)) return;
      var L = seg.poly.length;
      for (var s = off; s < L; s += SP) {
        if (seg.skip && s > seg.skip[0] && s < seg.skip[1]) continue;
        var a = Math.min(1, s / 9, (L - s) / 9); // 端ではふわっと出入り
        if (a <= 0.02) continue;
        var p = seg.poly.at(s);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.ang);
        g.globalAlpha = 0.5 * a;
        g.beginPath();
        g.moveTo(-3.5, -5); g.lineTo(2.5, 0); g.lineTo(-3.5, 5);
        g.strokeStyle = 'rgba(110,75,50,0.6)';
        g.lineWidth = 5.6;
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.stroke();
        g.restore();
      }
    });
    g.restore();
  }

  /** BRIEF8：やさしいモードで、いま対象を黄色く光らせる強さ（0＝光らない）。「離せばはまる近さ」に入ると光る */
  function easyGlowNow() {
    var d = state.drag;
    if (!easy || !d) return 0;
    var p = pieces[d.id];
    if (!snapReach(d, p, SNAP_RELEASE, 12)) return 0;
    var tg = figToWorld(p.cx, p.cy);
    var rx = d.rx == null ? p.x : d.rx, ry = d.ry == null ? p.y : d.ry;
    var k = clamp(1 - Math.hypot(rx - tg.x, ry - tg.y) / (SNAP_RELEASE * EASY_MUL), 0, 1);
    return (0.6 + 0.4 * k) * (0.86 + 0.14 * Math.sin(state.t * 9));
  }
  function drawEasyTargetGlow(g) {
    var a = easyGlowNow();
    if (a > 0) drawGlow(g, pieces[state.drag.id], 'glowY', a);
  }

  /**
   * BRIEF6：ひらがなの帯。画面の上（左上）に、臓器名だけを大きく出す。
   * まんなか上は子どもの頭なので、頭にかからない左上に置いている
   */
  var BAND = { cx: 238, cy: 60, h: 82, font: 54 };
  function drawNameBand(g) {
    var k = state.kana;
    if (!kanaOn || !k.id) return;
    var name = DP.NAMES[k.id];
    var t = state.t;
    var cy = Math.max(BAND.cy, ui.top + BAND.cy);
    var u = clamp((t - k.changeAt) / 0.3, 0, 1);
    var s = 0.86 + 0.14 * ease.outBack(u);
    var pu = clamp((t - k.placedAt) / 0.5, 0, 1);
    if (k.placed && pu < 1) s *= 1 + 0.1 * Math.sin(pu * Math.PI * 2) * (1 - pu); // はまった：ぽよん
    g.save();
    g.translate(BAND.cx, cy);
    g.scale(s, s);
    g.font = 'bold ' + BAND.font + 'px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    var w = Math.max(150, g.measureText(name).width + 56);
    var box = DP.roundRectPath(-w / 2, -BAND.h / 2, w, BAND.h, BAND.h / 2);
    g.fillStyle = 'rgba(80,110,120,0.14)';
    g.fill(DP.roundRectPath(-w / 2 + 2, -BAND.h / 2 + 5, w, BAND.h, BAND.h / 2));
    g.fillStyle = 'rgba(255,255,255,0.93)';
    g.fill(box);
    g.strokeStyle = DP.C[k.id === 'mouth' ? 'mouthLine' : k.id + 'Line'] || '#9ab7bd';
    g.lineWidth = 4;
    g.stroke(box);
    g.fillStyle = '#5a4636';
    g.fillText(name, 0, 3);
    g.restore();
  }

  /** レベルボタン（いまのレベルの数字） */
  function drawLevelButton(g) {
    var b = ui.level;
    var pu = clamp((state.t - b.popAt) / 0.45, 0, 1);
    var s = 1 + 0.24 * Math.sin(pu * Math.PI);
    g.save();
    g.translate(b.x, b.y);
    if (easy) {
      // BRIEF8：やさしいモードの状態表示（ピンクの「やさしい」）
      var eu = ease.outBack(clamp((state.t - b.easyAt) / 0.35, 0, 1));
      g.save();
      g.translate(-b.r - 8, 0);
      g.scale(eu, eu);
      g.fillStyle = '#ff8fb1';
      g.fill(DP.roundRectPath(-88, -15, 88, 30, 15));
      g.fillStyle = '#ffffff';
      g.font = 'bold 15px ' + FONT;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('やさしい', -44, 1);
      g.restore();
    }
    g.scale(s, s);
    g.fillStyle = easy ? 'rgba(255,224,234,0.95)' : 'rgba(255,255,255,0.78)';
    g.strokeStyle = easy ? '#ff8fb1' : 'rgba(95,150,165,0.6)';
    g.lineWidth = easy ? 3.5 : 2.5;
    g.beginPath(); g.arc(0, 0, b.r, 0, Math.PI * 2); g.fill(); g.stroke();
    // 長押しの進みぐあい（輪がのびる）
    var pr = ui.press;
    if (pr && pr.what === 'level' && !pr.long) {
      var lu = clamp((performance.now() - pr.t0) / LONG_MS, 0, 1);
      if (lu > 0.25) {
        g.strokeStyle = '#ff8fb1';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath(); g.arc(0, 0, b.r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (lu - 0.25) / 0.75); g.stroke();
      }
    }
    g.fillStyle = easy ? '#e0527f' : '#5b8b99';
    g.font = 'bold ' + (level >= 10 ? 20 : 22) + 'px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(level), 0, 1.5);
    g.restore();
  }

  /** 大人用パネル：レベルの −／＋ と、いまの助けの状態 */
  function drawPanel(g) {
    var pn = ui.panel;
    if (!pn.open) return;
    g.save();
    g.fillStyle = 'rgba(60,90,100,0.18)';
    g.fill(DP.roundRectPath(pn.x + 2, pn.y + 5, pn.w, pn.h, 22));
    g.fillStyle = 'rgba(255,255,255,0.96)';
    g.strokeStyle = 'rgba(95,150,165,0.55)';
    g.lineWidth = 2.5;
    var box = DP.roundRectPath(pn.x, pn.y, pn.w, pn.h, 22);
    g.fill(box); g.stroke(box);
    // − と ＋
    [pn.minus, pn.plus].forEach(function (b, i) {
      var can = i === 0 ? level > 1 : level < DP.LEVEL_MAX;
      g.fillStyle = can ? '#e3f3f5' : '#f1f4f4';
      g.strokeStyle = can ? '#5b8b99' : '#c3cfd2';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.lineWidth = 4.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(b.x - 10, b.y); g.lineTo(b.x + 10, b.y);
      if (i === 1) { g.moveTo(b.x, b.y - 10); g.lineTo(b.x, b.y + 10); }
      g.stroke();
    });
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#7fa3ad';
    g.font = 'bold 13px ' + FONT;
    g.fillText('レベル', pn.x + pn.w / 2, pn.y + 20);
    g.fillStyle = '#44707d';
    g.font = 'bold 42px ' + FONT;
    g.fillText(String(level), pn.x + pn.w / 2, pn.y + 56);
    // 助けの状態（●＝助けが残っている、○＝外れている）
    var cw = (pn.w - 24) / 5, st = DP.LEVEL_TABLE[level - 1];
    for (var i = 0; i < 5; i++) {
      var cx = pn.x + 12 + cw * (i + 0.5), mx = DP.LEVEL_AXIS_MAX[i], v = +st[i];
      g.fillStyle = '#7fa3ad';
      g.font = 'bold 11px ' + FONT;
      g.fillText(DP.LEVEL_AXIS_LABEL[i], cx, pn.y + 104);
      for (var k = 0; k < mx; k++) {
        var dx = cx + (k - (mx - 1) / 2) * 13;
        g.beginPath(); g.arc(dx, pn.y + 124, 4.6, 0, Math.PI * 2);
        if (k < mx - v) { g.fillStyle = '#58b3a6'; g.fill(); }
        else { g.strokeStyle = '#b9cdd1'; g.lineWidth = 1.8; g.stroke(); }
      }
    }
    // ひらがな表示のスイッチ（BRIEF6）
    var ky = pn.y + KANA_ROW, kx = pn.x + pn.w - 58;
    g.strokeStyle = 'rgba(95,150,165,0.25)';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(pn.x + 16, ky - 24); g.lineTo(pn.x + pn.w - 16, ky - 24); g.stroke();
    g.textAlign = 'left';
    g.fillStyle = '#44707d';
    g.font = 'bold 15px ' + FONT;
    g.fillText('ひらがな', pn.x + 22, ky + 1);
    g.fillStyle = kanaOn ? '#58b3a6' : '#c9d5d8';
    g.fill(DP.roundRectPath(kx - 24, ky - 13, 48, 26, 13));
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(kx + (kanaOn ? 11 : -11), ky, 10, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center';
    // 音の素材のクレジット（BRIEF4：CC-BY などクレジットが要る素材は、ここに小さく全件出す）
    if (pn.credits.length) {
      g.textAlign = 'left';
      g.fillStyle = '#7fa3ad';
      g.font = 'bold 10px ' + FONT;
      g.fillText('おとの クレジット', pn.x + 16, pn.y + PANEL_H0 + 4);
      g.font = '9.5px ' + FONT;
      g.fillStyle = '#6b8891';
      pn.credits.forEach(function (ln, i2) { g.fillText(ln, pn.x + 16, pn.y + PANEL_H0 + 19 + i2 * 12.5); });
    }
    g.restore();
  }

  /** クレジットをパネルの幅で折り返し、パネルの高さを決める */
  var PANEL_H0 = 196, KANA_ROW = 166;
  function layoutCredits() {
    var pn = ui.panel, lines = [];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = '9.5px ' + FONT;
    DP.sfxCredits().forEach(function (c) {
      var cur = '';
      Array.from('・' + c).forEach(function (ch) {
        if (ctx.measureText(cur + ch).width > pn.w - 32) { lines.push(cur); cur = '　' + ch; }
        else cur += ch;
      });
      if (cur) lines.push(cur);
    });
    ctx.restore();
    pn.credits = lines;
    pn.h = PANEL_H0 + (lines.length ? 14 + lines.length * 12.5 + 8 : 0);
  }

  /** 音声ON/OFFボタン（スピーカーの絵。文字なし） */
  function drawSoundButton(g) {
    var b = ui.sound, on = DP.Sound.isEnabled();
    var pu = clamp((state.t - b.pressAt) / 0.25, 0, 1);
    var s = 1 + 0.14 * Math.sin(pu * Math.PI);
    var ink = on ? '#5b8b99' : '#a8bcc3';
    g.save();
    g.translate(b.x, b.y);
    g.scale(s, s);
    g.fillStyle = 'rgba(255,255,255,0.78)';
    g.strokeStyle = on ? 'rgba(95,150,165,0.6)' : 'rgba(150,175,182,0.5)';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(0, 0, b.r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = ink;
    g.strokeStyle = ink;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-12, -4); g.lineTo(-7, -4); g.lineTo(-0.5, -10); g.lineTo(-0.5, 10); g.lineTo(-7, 4); g.lineTo(-12, 4);
    g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 2.6;
    if (on) {
      g.beginPath(); g.arc(1, 0, 5.5, -0.85, 0.85); g.stroke();
      g.beginPath(); g.arc(1, 0, 10.5, -0.8, 0.8); g.stroke();
    } else {
      g.beginPath(); g.moveTo(4.5, -4.5); g.lineTo(12.5, 4.5); g.moveTo(12.5, -4.5); g.lineTo(4.5, 4.5); g.stroke();
    }
    g.restore();
  }

  function render() {
    var g = ctx, t = state.t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    var k = view.dpr * view.s;
    g.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);

    // ただよう泡
    g.fillStyle = 'rgba(255,255,255,0.26)';
    state.bubbles.forEach(function (b) {
      g.beginPath();
      g.arc(b.x + Math.sin(t * 0.5 + b.ph) * 14, b.y, b.r, 0, Math.PI * 2);
      g.fill();
    });

    // トレイの台
    for (var i = 0; i < PADS.length; i++) {
      var pa = state.padAlpha[i];
      if (pa < 0.01) continue;
      g.save();
      g.globalAlpha = pa;
      g.fillStyle = 'rgba(120,170,180,0.13)';
      g.beginPath(); g.arc(PADS[i].x, PADS[i].y + 6, PAD_R, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.62)';
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 5;
      g.beginPath(); g.arc(PADS[i].x, PADS[i].y, PAD_R, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }

    drawNameBand(g);

    // 足もとのかげ
    var air = clamp(-state.fig.dy / 30, 0, 1);
    g.fillStyle = 'rgba(70,100,110,' + (0.13 - 0.05 * air) + ')';
    g.beginPath();
    g.ellipse(600, 788, 178 * (1 - 0.15 * air), 12 * (1 - 0.15 * air), 0, 0, Math.PI * 2);
    g.fill();

    // ---- 体の座標系 ----
    g.save();
    applyFig(g);
    g.drawImage(layers.child, CREG.x, CREG.y, CREG.w, CREG.h);
    DP.drawEyes(g, state.look, state.blinkU > 0 ? Math.sin(state.blinkU * Math.PI) : 0, t < state.happyUntil ? 1 : 0);
    g.drawImage(layers.wells, CREG.x, CREG.y, CREG.w, CREG.h); // 色と線は buildWells で1枚にまとめてある
    drawLevelNeighborGlow(g);
    drawAutoHintSlot(g);
    drawEasyTargetGlow(g);
    byZ.forEach(function (p) { if (p.state === 'placed') drawPlaced(g, p); });
    drawSnapFlash(g);
    drawFlowArrows(g);
    drawNeighborIcons(g);

    // 手のおにぎり
    if (state.handFood) {
      var hu = clamp((t - state.handFoodAt) / 0.35, 0, 1);
      if (hu > 0) {
        g.save();
        var hh = clamp((t - (state.handHopAt || -9)) / 0.45, 0, 1);
        g.translate(HAND.x, HAND.y + Math.sin(t * 2.1) * 1.8 - Math.sin(hh * Math.PI) * 16);
        g.rotate(Math.sin(t * 1.3) * 0.05);
        var hs = ease.outBack(hu);
        g.scale(hs, hs);
        DP.drawFood(g, 0, 32, t);
        g.restore();
      }
    }

    state.particles.forEach(function (q) { drawParticle(g, q); });

    var j = state.journey;
    if (j && j.tok.vis && j.tok.alpha > 0.01 && j.tok.scale > 0.01) {
      var tk = j.tok;
      g.save();
      g.globalAlpha = clamp(tk.alpha, 0, 1);
      g.translate(tk.x, tk.y + Math.sin(t * 9) * 0.8);
      g.scale(tk.scale, tk.scale);
      if (tk.stage > 0.5 && tk.stage < 5.6) {
        var halo = g.globalAlpha;
        g.fillStyle = '#ffffff';
        g.globalAlpha = halo * 0.3;
        g.beginPath(); g.arc(0, 0, tk.r * 1.5, 0, Math.PI * 2); g.fill();
        g.globalAlpha = halo * 0.42;
        g.beginPath(); g.arc(0, 0, tk.r * 1.24, 0, Math.PI * 2); g.fill();
        g.globalAlpha = halo;
      }
      DP.drawFood(g, tk.stage, tk.r, t);
      g.restore();
    }
    g.restore();

    // ---- ワールド座標系 ----
    pieceList.forEach(function (p) { if (p.state === 'tray') drawLoose(g, p, false); });
    pieceList.forEach(function (p) { if (p.state === 'return' || p.state === 'snap') drawLoose(g, p, true); });

    // うんち（ゴール）
    var po = state.poop;
    if (po) {
      var age = t - po.bornAt;
      var land = ease.outElastic(clamp(age / 0.9, 0, 1));
      var sq = 1 + (1 - land) * 0.25;
      var bob = Math.abs(Math.sin(t * 3.2)) * 7;
      var ph = clamp((t - (po.hopAt || -9)) / 0.5, 0, 1);
      bob += Math.sin(ph * Math.PI) * 34;
      var s = 1;
      if (po.goneAt >= 0) {
        var gu = clamp((t - po.goneAt) / 0.4, 0, 1);
        s = 1 + 0.25 * Math.sin(gu * Math.PI) - ease.inQuad(gu);
        bob += gu * 60;
      }
      if (s > 0.01) {
        g.fillStyle = 'rgba(70,100,110,0.13)';
        g.beginPath();
        g.ellipse(po.x, po.y + po.r * 1.02, po.r * 0.95 * s, 9 * s, 0, 0, Math.PI * 2);
        g.fill();
        g.save();
        g.translate(po.x, po.y + po.r - bob);
        g.scale(s * sq, s * (2 - sq) * (1 + Math.sin(t * 6.4) * 0.025));
        g.translate(0, -po.r);
        DP.drawPoop(g, po.r, t, true);
        g.restore();
        // まわりのキラキラ（においの線は描かない）
        for (var si = 0; si < 4; si++) {
          var sa = t * 0.9 + si * Math.PI / 2;
          var tw = 0.6 + 0.4 * Math.sin(t * 4 + si * 1.7);
          g.save();
          g.globalAlpha = 0.9 * tw * clamp(s, 0, 1);
          DP.sparkle(g, po.x + Math.cos(sa) * po.r * 1.45, po.y - 6 + Math.sin(sa) * po.r * 1.2, 9 * tw, si % 2 ? '#fff3a0' : '#ffffff');
          g.restore();
        }
      }
    }

    if (state.drag) drawLoose(g, pieces[state.drag.id], true);

    drawSoundButton(g);
    drawLevelButton(g);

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

    drawPanel(g);
  }

  // ------------------------------------------------------------
  // ループ
  // ------------------------------------------------------------
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    uiTick(now);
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
  DP.debug = {
    state: state, pieces: pieces, view: view, PADS: PADS, ui: ui,
    level: function () { return level; }, cfg: function () { return cfg; }, setLevel: setLevel,
    HINT: HINT, hintShownOnLap: hintShownOnLap, hintNow: hintNow,
    kana: function () { return kanaOn; }, KANA_ROW: KANA_ROW,
    easy: function () { return easy; }, easyGlowNow: easyGlowNow, snapMul: snapMul,
    figToWorld: figToWorld,
    worldToClient: function (x, y) { return { x: x * view.s + view.ox, y: y * view.s + view.oy }; }
  };
})(window.DP);
