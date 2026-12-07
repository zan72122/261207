/* せかいのたてもの — 音（BRIEF2 音声／BRIEF4 音のフック／BRIEF7 スナップ音の共通エンジン）
 *
 * - ファイルが無い場面は「無音で続行」。所定の名前でファイルを置けば、コードを変えずにそのまま鳴る。
 * - iPad Safari はユーザー操作のあとでないと音を出せないので、最初のタッチで各チャンネルを解錠する。
 * - 再生は <audio> 要素。チャンネル（voice / hook / snap）ごとに1つで、新しい音が同じチャンネルの前の音を止める。
 * - 何を鳴らそうとしたかは LM.Sound.log に残す（検証用。画面には出さない）。
 */
(function (LM) {
  'use strict';

  // ---- BRIEF2 台詞表（正本：landmarks-puzzle/BRIEF.md）。読点は読み上げの間 ----
  var IDS = ['eiffel', 'tokyotower', 'pyramid', 'liberty', 'bigben', 'pisa', 'opera', 'taj', 'sagrada', 'greatwall', 'moai'];
  var NAMES = {
    eiffel: 'エッフェルとう', tokyotower: 'とうきょうタワー', pyramid: 'ピラミッド', liberty: 'じゆうの、めがみ',
    bigben: 'ビッグベン', pisa: 'ピサの、しゃとう', opera: 'オペラハウス', taj: 'タージマハル',
    sagrada: 'サグラダファミリア', greatwall: 'ばんりの、ちょうじょう', moai: 'モアイ'
  };
  var PHRASE = {
    eiffel: 'パリの、てつの、とうだよ', tokyotower: 'あかい、とうだよ', pyramid: 'エジプトの、おおきな、さんかく',
    liberty: 'アメリカの、シンボルだよ', bigben: 'ロンドンの、とけいとうだよ', pisa: 'かたむいて、いるよ',
    opera: 'かいがらの、やねだよ', taj: 'しろい、おしろだよ', sagrada: 'まだ、つくって、いるよ',
    greatwall: 'ながーい、かべだよ', moai: 'おおきな、いしの、かお'
  };
  var WRONG = ['もういちど', 'だいじょうぶ', 'よく、みてみて', 'がんばれ', 'ちがうかも'];
  var COMPLETE = 'ぜんぶ、はまったよ。せかいの、たてもの、たび、スタート！';

  var VOICE_DIR = 'voice/';
  /** 音声ファイルの一覧（landmarks-puzzle/voice/ に、この名前で置くと鳴る） */
  var voice_files = [];
  IDS.forEach(function (id) { voice_files.push({ file: 'hold_' + id + '.mp3', kind: 'hold', id: id, text: NAMES[id] }); });
  IDS.forEach(function (id) { voice_files.push({ file: 'placed_' + id + '.mp3', kind: 'placed', id: id, text: NAMES[id] + '。' + PHRASE[id] }); });
  WRONG.forEach(function (tx, i) { voice_files.push({ file: 'wrong' + (i + 1) + '.mp3', kind: 'wrong', id: String(i + 1), text: tx }); });
  voice_files.push({ file: 'complete.mp3', kind: 'complete', id: '', text: COMPLETE });

  LM.IDS = IDS;
  LM.NAMES = NAMES;
  LM.PHRASE = PHRASE;
  LM.voice_files = voice_files;
  /** 画面の帯に出す名前（BRIEF6）：読点（間）を取っただけの表記 */
  LM.displayName = function (id) { return (NAMES[id] || '').replace(/、/g, ''); };

  // ---- 再生エンジン ----
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  var store = {};    // url -> { state: 'loading'|'ready'|'missing'|'unknown', blob }
  var channels = {}; // name -> { el, cur }
  var enabled = true;
  var log = [];
  var seq = 0;
  try { enabled = localStorage.getItem('lm.sound') !== '0'; } catch (e) { /* 保存できなくても動く */ }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e2) { /* 無くても動く */ }

  function note(entry) {
    entry.n = ++seq;
    log.push(entry);
    if (log.length > 400) log.shift();
    return entry;
  }
  function preload(url) {
    if (store[url]) return store[url];
    var rec = store[url] = { state: 'loading', blob: null };
    if (!window.fetch || location.protocol === 'file:') { rec.state = 'unknown'; return rec; }
    fetch(url).then(function (res) {
      if (!res.ok) { rec.state = 'missing'; return null; }
      return res.blob();
    }).then(function (b) {
      if (!b) return;
      try { rec.blob = URL.createObjectURL(b); } catch (e) { rec.blob = null; }
      rec.state = 'ready';
    }).catch(function () { rec.state = 'unknown'; });
    return rec;
  }
  function channel(name) {
    var ch = channels[name];
    if (ch) return ch;
    var el = null;
    try { el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', ''); } catch (e) { el = null; }
    ch = channels[name] = { name: name, el: el, cur: null };
    if (el) {
      el.addEventListener('playing', function () { if (ch.cur) ch.cur.entry.result = 'played'; });
      el.addEventListener('ended', function () { finish(ch, 'ended'); });
      el.addEventListener('error', function () { if (ch.cur) { var r = store[ch.cur.url]; if (r && r.state !== 'ready') r.state = 'missing'; ch.cur.entry.result = 'missing'; finish(ch, 'error'); } });
    }
    return ch;
  }
  function finish(ch, why) {
    var cur = ch.cur;
    if (!cur) return;
    ch.cur = null;
    clearTimeout(cur.timer);
    cur.entry.end = why;
    if (cur.onEnd) { try { cur.onEnd(why); } catch (e) { /* 後続の失敗で音まわりを止めない */ } }
  }
  function later(fn) { if (fn) setTimeout(function () { fn('skip'); }, 0); }

  /** 鳴らす。無い・音声OFF・失敗のときは鳴らさずに onEnd をすぐ呼ぶ（無音で続行） */
  function play(chName, url, kind, onEnd, opt) {
    var entry = note({ ch: chName, kind: kind, url: url, t: Date.now(), result: 'trying' });
    if (!enabled) { entry.result = 'muted'; later(onEnd); return entry; }
    var rec = preload(url);
    if (rec.state === 'missing') { entry.result = 'missing'; later(onEnd); return entry; }
    var ch = channel(chName);
    if (!ch.el) { entry.result = 'noaudio'; later(onEnd); return entry; }
    if (ch.cur) { ch.el.pause(); finish(ch, 'stopped'); }
    ch.cur = { url: url, onEnd: onEnd, entry: entry };
    ch.cur.timer = setTimeout(function () { if (ch.cur && ch.cur.entry === entry) { entry.result = entry.result === 'trying' ? 'timeout' : entry.result; finish(ch, 'timeout'); } }, (opt && opt.maxMs) || 9000);
    try {
      ch.el.src = rec.state === 'ready' && rec.blob ? rec.blob : url;
      ch.el.volume = opt && opt.volume != null ? opt.volume : 1;
      ch.el.currentTime = 0;
      var pr = ch.el.play();
      if (pr && pr.catch) pr.catch(function () { if (ch.cur && ch.cur.entry === entry) { entry.result = rec.state === 'ready' ? 'blocked' : 'missing'; finish(ch, 'error'); } });
    } catch (e) { entry.result = 'error'; finish(ch, 'error'); }
    return entry;
  }
  function stop(chName) {
    var ch = channels[chName];
    if (ch && ch.cur) { try { ch.el.pause(); } catch (e) { /* なにもしない */ } finish(ch, 'stopped'); }
  }
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ['voice', 'hook', 'snap'].forEach(function (n) {
      var ch = channel(n);
      if (!ch.el) return;
      try { ch.el.src = SILENT; var pr = ch.el.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { /* なにもしない */ }
    });
    // 声のファイルが置いてあるかを先に確かめておく（無ければ以後は問い合わせない）
    voice_files.forEach(function (v) { preload(VOICE_DIR + v.file); });
    if (LM.Sound.extraPreload) LM.Sound.extraPreload.forEach(preload);
  }
  window.addEventListener('pointerdown', unlock, true);

  LM.Sound = {
    play: play,
    stop: stop,
    preload: preload,
    log: log,
    store: store,
    isOn: function () { return enabled; },
    setOn: function (on) {
      enabled = !!on;
      try { localStorage.setItem('lm.sound', enabled ? '1' : '0'); } catch (e) { /* なにもしない */ }
      if (!enabled) ['voice', 'hook', 'snap'].forEach(stop);
    },
    extraPreload: []
  };

  // ---- BRIEF2：場面ごとの声 ----
  var lastWrong = -1;
  function voice(file, kind, onEnd) { return play('voice', VOICE_DIR + file, kind, onEnd); }
  LM.on('hold', function (id) { voice('hold_' + id + '.mp3', 'hold'); });
  LM.on('placed', function (id) {
    var last = LM.state.placed === LM.pieces.length;
    voice('placed_' + id + '.mp3', 'placed', last ? function () { voice('complete.mp3', 'complete'); } : null);
  });
  LM.on('wrong', function () {
    var i;
    do { i = Math.floor(Math.random() * WRONG.length); } while (i === lastWrong && WRONG.length > 1);
    lastWrong = i;
    voice('wrong' + (i + 1) + '.mp3', 'wrong');
  });

  // ---- 音声 ON/OFF ボタン（帯の右はしに小さく。文字なしのスピーカーの絵） ----
  var BTN = { x: LM.W - 70, y: 60, r: 40 };
  LM.soundButton = BTN;
  LM.addUi({
    hit: function (x, y) { return Math.hypot(x - BTN.x, y - BTN.y) < BTN.r + 8; },
    down: function () {},
    up: function (e, x, y) { if (Math.hypot(x - BTN.x, y - BTN.y) < BTN.r + 30) LM.Sound.setOn(!enabled); }
  });
  LM.overlays.push(function (ctx) { LM.drawSoundButton(ctx); });
  LM.drawSoundButton = function (ctx) {
    ctx.save();
    ctx.translate(BTN.x, BTN.y);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, BTN.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d8b99'; ctx.strokeStyle = '#7d8b99'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(-10, -8); ctx.lineTo(2, -19); ctx.lineTo(2, 19); ctx.lineTo(-10, 8); ctx.lineTo(-20, 8); ctx.closePath(); ctx.fill();
    if (enabled) {
      ctx.beginPath(); ctx.arc(4, 0, 11, -0.8, 0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(4, 0, 20, -0.8, 0.8); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(10, -9); ctx.lineTo(24, 9); ctx.moveTo(24, -9); ctx.lineTo(10, 9); ctx.stroke();
    }
    ctx.restore();
  };
})(window.LM);
