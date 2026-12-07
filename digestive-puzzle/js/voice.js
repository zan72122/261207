/* たべもののたび — 音（BRIEF2 音声／BRIEF4 フック／BRIEF7 スナップ音の共通エンジン）
 *
 * 方針：
 * - 音声ファイルが無い場面は「無音で続行」。ファイルを所定の名前で置けば、そのまま鳴る。
 * - iPad Safari はユーザー操作のあとでないと音を出せないので、最初のタッチで各チャンネルを解錠する。
 * - 再生は <audio> 要素（消音スイッチの影響を受けにくい）。チャンネルごとに1つで、新しい音が前の音を止める。
 * - 何を鳴らそうとしたかは DP.Sound.log に残す（検証用。画面には出さない）。
 */
(function (DP) {
  'use strict';

  // ------------------------------------------------------------
  // BRIEF2 台詞（ひらがなは読み上げ用の正本）
  // ------------------------------------------------------------
  var IDS = ['mouth', 'eso', 'stomach', 'small', 'large', 'oshiri', 'saliva', 'liver', 'gall', 'panc'];
  var NAMES = {
    mouth: 'くち', eso: 'しょくどう', stomach: 'い', small: 'しょうちょう', large: 'だいちょう',
    oshiri: 'おしり', saliva: 'だえきせん', liver: 'かんぞう', gall: 'たんのう', panc: 'すいぞう'
  };
  var PLACED = {
    mouth: 'くち。たべものを、かみくだくよ',
    eso: 'しょくどう。たべものを、いへ、はこぶよ',
    stomach: 'い。たべものを、ドロドロに、するよ',
    small: 'しょうちょう。えいようを、からだに、とりこむよ',
    large: 'だいちょう。すいぶんを、すいとって、うんちを、つくるよ',
    oshiri: 'おしり。うんちが、でてくるよ',
    saliva: 'だえきせん。つばを、つくって、たべものを、やわらかく、するよ',
    liver: 'かんぞう。えいようを、ためて、わるいものを、こわすよ',
    gall: 'たんのう。あぶらを、こまかくする、おみずを、ためるよ',
    panc: 'すいぞう。たべものを、とかす、おみずを、つくるよ'
  };
  var WRONG = ['もういちど', 'だいじょうぶ', 'よく、みてみて', 'がんばれ', 'ちがうかも'];
  var COMPLETE = 'ぜんぶ、はまったよ。たべものの、たび、スタート！';

  var VOICE_DIR = 'voice/';
  /** 音声ファイルの一覧（digestive-puzzle/voice/ に、この名前で置くと鳴る） */
  var voice_files = [];
  IDS.forEach(function (id) { voice_files.push({ file: 'hold_' + id + '.mp3', kind: 'hold', id: id, text: NAMES[id] }); });
  IDS.forEach(function (id) { voice_files.push({ file: 'placed_' + id + '.mp3', kind: 'placed', id: id, text: PLACED[id] }); });
  WRONG.forEach(function (tx, i) { voice_files.push({ file: 'wrong' + (i + 1) + '.mp3', kind: 'wrong', id: String(i + 1), text: tx }); });
  voice_files.push({ file: 'complete.mp3', kind: 'complete', id: '', text: COMPLETE });

  DP.PIECE_IDS = IDS;
  DP.NAMES = NAMES;
  DP.voice_files = voice_files;

  // ------------------------------------------------------------
  // 再生エンジン
  // ------------------------------------------------------------
  // 解錠用の、ごく短い無音 WAV
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  var store = {};     // url -> { state: 'loading'|'ready'|'missing'|'unknown', blob: objectURL|null }
  var channels = {};  // name -> { el, cur, unlocked }
  var enabled = true;
  var log = [];
  var seq = 0;

  try { enabled = localStorage.getItem('dp.sound') !== '0'; } catch (e) { /* 保存できなくても動く */ }
  // 対応していれば、消音スイッチ中でも鳴る種類の音として扱ってもらう
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e2) { /* 無くても動く */ }

  function note(entry) {
    entry.n = ++seq;
    log.push(entry);
    if (log.length > 300) log.shift();
    return entry;
  }

  /** ファイルがあるかを先に確かめ、あればメモリに読んでおく（すぐ鳴らせるように） */
  function preload(url) {
    if (store[url]) return;
    var rec = store[url] = { state: 'loading', blob: null };
    if (!window.fetch || location.protocol === 'file:') { rec.state = 'unknown'; return; }
    // まず有無だけを軽く確かめる（無いファイルのために本文を落とさない）
    fetch(url, { method: 'HEAD' }).then(function (head) {
      if (head.status === 404 || head.status === 410) { rec.state = 'missing'; return null; }
      return fetch(url);
    }).then(function (res) {
      if (!res) return null;
      if (!res.ok) { rec.state = 'missing'; return null; }
      return res.blob();
    }).then(function (b) {
      if (!b) return;
      try { rec.blob = URL.createObjectURL(b); } catch (e) { rec.blob = null; }
      rec.state = 'ready';
    }).catch(function () {
      // 通信できなかっただけかもしれないので、鳴らすときに直接もう一度ためす
      rec.state = 'unknown';
    });
  }

  function channel(name) {
    var ch = channels[name];
    if (ch) return ch;
    var el = null;
    try {
      el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
    } catch (e) { el = null; }
    ch = channels[name] = { name: name, el: el, cur: null, unlocked: false, src: '' };
    if (el) {
      el.addEventListener('playing', function () { if (ch.cur) ch.cur.entry.result = 'played'; });
      el.addEventListener('ended', function () { finish(ch, 'ended'); });
      el.addEventListener('error', function () { fail(ch); });
    }
    return ch;
  }

  /** いまの音をおしまいにして、後続（onEnd）へ知らせる。必ず1回だけ呼ばれる */
  function finish(ch, why) {
    var cur = ch.cur;
    if (!cur) return;
    ch.cur = null;
    cur.entry.end = why;
    if (cur.onEnd) {
      try { cur.onEnd(why); } catch (e) { /* 後続の失敗で音まわりを止めない */ }
    }
  }

  function fail(ch) {
    var cur = ch.cur;
    if (!cur) return; // 解錠用の無音などは無視
    var rec = store[cur.url];
    if (cur.usedBlob) {
      // メモリからの再生に失敗 → ファイルを直接もう一度だけためす
      cur.usedBlob = false;
      start(ch, cur.url);
      return;
    }
    if (rec) rec.state = 'missing';
    cur.entry.result = 'missing';
    finish(ch, 'missing');
  }

  function start(ch, src) {
    var cur = ch.cur;
    try {
      // 同じ音をつづけて鳴らすときは読み直さない（カチッという短い音をすぐ出すため）
      if (ch.src !== src) { ch.el.src = src; ch.src = src; }
      else { try { ch.el.currentTime = 0; } catch (e0) { /* 無視 */ } }
      ch.el.volume = cur.volume;
      var pr = ch.el.play();
      if (pr && pr.catch) {
        pr.catch(function (err) {
          if (ch.cur !== cur) return; // もう別の音に替わっている
          if (err && err.name === 'NotAllowedError') {
            cur.entry.result = 'locked'; // まだ操作前で鳴らせない
            finish(ch, 'locked');
          }
          // そのほかの失敗は error イベント側で扱う
        });
      }
    } catch (e) {
      cur.entry.result = 'error';
      finish(ch, 'error');
    }
  }

  /**
   * 鳴らす。戻り値は記録（result: off / missing / try → played / locked / error）
   * o.onEnd は、鳴り終わり・鳴らせない・止められた、のどれでも必ず1回呼ばれる
   */
  function play(chName, url, o) {
    o = o || {};
    var ch = channel(chName);
    var entry = note({ ch: chName, url: url, kind: o.kind || '', id: o.id || '', result: 'try', end: '' });
    stop(chName);
    function done(result) {
      entry.result = result;
      entry.end = result;
      if (o.onEnd) { try { o.onEnd(result); } catch (e) { /* 無視 */ } }
      return entry;
    }
    if (!enabled) return done('off');
    preload(url);
    var rec = store[url];
    if (rec.state === 'missing') return done('missing');
    if (!ch.el) return done('error');
    ch.cur = { url: url, entry: entry, onEnd: o.onEnd || null, volume: o.volume == null ? 1 : o.volume, usedBlob: !!rec.blob };
    start(ch, rec.blob || url);
    return entry;
  }

  function stop(chName) {
    var ch = channels[chName];
    if (!ch) return;
    if (ch.cur) {
      var cur = ch.cur;
      if (cur.entry.result === 'try') cur.entry.result = 'cut';
      try { ch.el.pause(); } catch (e) { /* 無視 */ }
      finish(ch, 'stopped');
    }
  }

  /** ユーザー操作の中で呼ぶ：まだ解錠していないチャンネルを無音で一度だけ再生して解錠する */
  function gesture() {
    Object.keys(channels).forEach(function (k) {
      var ch = channels[k];
      if (!ch.el || ch.unlocked || ch.cur) return;
      try {
        ch.el.src = SILENT;
        ch.src = SILENT;
        var pr = ch.el.play();
        if (pr && pr.then) {
          pr.then(function () { ch.unlocked = true; if (!ch.cur) ch.el.pause(); }).catch(function () { /* 次の操作でもう一度 */ });
        } else {
          ch.unlocked = true;
        }
      } catch (e) { /* 無視 */ }
    });
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) {
    document.addEventListener(n, gesture, true);
  });

  DP.Sound = {
    log: log,
    store: store,
    channels: channels,
    isEnabled: function () { return enabled; },
    setEnabled: function (on) {
      enabled = !!on;
      try { localStorage.setItem('dp.sound', enabled ? '1' : '0'); } catch (e) { /* 無視 */ }
      if (!enabled) Object.keys(channels).forEach(stop);
      note({ ch: '', url: '', kind: 'switch', id: enabled ? 'on' : 'off', result: enabled ? 'on' : 'off', end: '' });
    },
    preload: preload,
    play: play,
    stop: stop,
    stopAll: function () { Object.keys(channels).forEach(stop); }
  };

  // ------------------------------------------------------------
  // BRIEF2 音声
  // ------------------------------------------------------------
  channel('voice');
  voice_files.forEach(function (v) { preload(VOICE_DIR + v.file); });

  var lastWrong = -1;
  DP.Voice = {
    /** 持ったとき：臓器名だけ */
    hold: function (id) { return play('voice', VOICE_DIR + 'hold_' + id + '.mp3', { kind: 'hold', id: id }); },
    /** はまったとき：臓器名＋働きを一言 */
    placed: function (id, onEnd) { return play('voice', VOICE_DIR + 'placed_' + id + '.mp3', { kind: 'placed', id: id, onEnd: onEnd }); },
    /** 間違えたとき：短い励ましをランダムに1つ（同じものを続けない） */
    wrong: function () {
      var i;
      do { i = Math.floor(Math.random() * WRONG.length); } while (i === lastWrong);
      lastWrong = i;
      return play('voice', VOICE_DIR + 'wrong' + (i + 1) + '.mp3', { kind: 'wrong', id: String(i + 1) });
    },
    /** 全部はまったとき：特別ボイス */
    complete: function (onEnd) { return play('voice', VOICE_DIR + 'complete.mp3', { kind: 'complete', onEnd: onEnd }); },
    stop: function () { stop('voice'); }
  };

  // ------------------------------------------------------------
  // BRIEF4 音のフック（トレイのピースをタップ＝動かさず離すと、その臓器らしい実録音）
  // ------------------------------------------------------------
  // 実録音のみ（合成音は使わない）。ファイルは digestive-puzzle/sfx/ に hook_<id>.mp3 の名前で置く。
  // 無いピースは無音。対応表と入手状況は BRIEF4_TABLE.md。
  // CC-BY の素材を置いたときは、下の credit に「題名 — 作者（CC BY 4.0）」のように書くと、
  // アプリ内（レベルボタンのパネルの下）に小さく全件表示される。CC0 は credit を空のままでよい。
  var SFX_DIR = 'sfx/';
  var hook_files = [
    { id: 'mouth', file: 'hook_mouth.mp3', sound: '噛む音（カリカリ・もぐもぐ）', license: '', credit: '' },
    { id: 'saliva', file: 'hook_saliva.mp3', sound: '水の滴る音（ぽたん）', license: '', credit: '' },
    { id: 'eso', file: 'hook_eso.mp3', sound: '飲み込む音（ゴクッ）', license: '', credit: '' },
    { id: 'stomach', file: 'hook_stomach.mp3', sound: 'お腹のぐるぐる・泡の音', license: '', credit: '' },
    { id: 'liver', file: 'hook_liver.mp3', sound: '水がこされて落ちる音（ろ過・コーヒーのドリップ）', license: '', credit: '' },
    { id: 'gall', file: 'hook_gall.mp3', sound: '液体が絞り出される音（ぴゅっ）', license: '', credit: '' },
    { id: 'panc', file: 'hook_panc.mp3', sound: 'シュワシュワ泡の音（炭酸）', license: '', credit: '' },
    { id: 'small', file: 'hook_small.mp3', sound: '水がくねくね流れる音（小川・ホース）', license: '', credit: '' },
    { id: 'large', file: 'hook_large.mp3', sound: '低いぐるぐる音（ゆっくりした泡・低い水音）', license: '', credit: '' },
    { id: 'oshiri', file: 'hook_oshiri.mp3', sound: 'コロンと落ちる音（木の玉・小石が転がって止まる）', license: '', credit: '' }
  ];
  DP.hook_files = hook_files;
  channel('hook');
  hook_files.forEach(function (h) { preload(SFX_DIR + h.file); });

  DP.Hook = {
    play: function (id) { return play('hook', SFX_DIR + 'hook_' + id + '.mp3', { kind: 'hook', id: id }); },
    stop: function () { stop('hook'); }
  };

  // ------------------------------------------------------------
  // BRIEF7 スナップ音（はまる瞬間の、木のカチッという実録音）
  // ------------------------------------------------------------
  // 実録音のみ（合成音は使わない）。digestive-puzzle/sfx/snap.mp3 を置くと鳴る。無ければ無音。
  var sfx_files = [
    { id: 'snap', file: 'snap.mp3', sound: '木のピースが木のわくにカチッとはまる音', license: '', credit: '' }
  ];
  DP.sfx_files = sfx_files;
  channel('snap');
  preload(SFX_DIR + 'snap.mp3');
  DP.Snap = {
    play: function () { return play('snap', SFX_DIR + 'snap.mp3', { kind: 'snap' }); }
  };

  /** アプリ内に表示するクレジット（credit が書かれた素材すべて） */
  DP.sfxCredits = function () {
    var out = [];
    hook_files.concat(DP.sfx_files || []).forEach(function (h) { if (h.credit) out.push(h.credit); });
    return out;
  };
})(window.DP);
