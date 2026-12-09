'use strict';
// 音（すべて WebAudio で合成。ファイルは使わない）
//
// 軽く・確実に鳴らすためのしくみ
// ・起動直後に OfflineAudioContext で全部の音を一度だけ「録音」して、バッファに並べておく
//   （部屋の響きもこみ。最初のタッチで鳴る音から先にできるよう3本に分けて同時に録る）。
//   鳴らすときはバッファの一部を再生するだけなので、
//   1回の「プッ！」で何十個もノードを作ったり、重い残響を常に動かしたりしない。
// ・出口（ボイス）は決まった数だけ作って使い回す。同時に鳴らせる数には上限があり、
//   あふれたら優先度の低い古い音から、すっと消して入れかえる。
// ・AudioContext は最初のタッチで作って resume する。pointerdown／touchend／click など
//   どの合図でも試す（iOS は touchend でしか許可しないことがある）。止まったら次のタッチで再開。
// ・この音のしくみは Math.random を使わない（画面の動きの乱数を乱さない）。
(function (G) {
  const A = G.audio = {};
  const rnd = G.rng(5150);
  const TAIL = 0.55;          // 響きの尾の長さ（秒）
  const NV = 12;              // ふつうのボイス数
  const NP = 2;               // 左右に振るボイス数（小鳥）
  const CAP = { fart: 6, land: 2, squeak: 3, pump: 2, bump: 2, boing: 1, bird: 2 };
  let C = null, bus = null;
  const SL = {};              // 名前 → { off, dur, b（どのバッファか） }
  const voices = [], panVoices = [];
  let inflate = null;
  let gestureAt = -1e9;
  let bankState = 'none';
  let spec = null;
  A.ready = false;
  A.stats = { played: 0, dropped: 0, stolen: 0, peak: 0, nodes: 0 };
  const nowMs = () => (window.performance ? performance.now() : Date.now());

  // ---------- 1. 音を前もって録音する ----------
  // 合成のレシピ（もとの手作りの音と同じ作り方。c は OfflineAudioContext）
  function makeRecipes(c, dry, send, noiseBuf) {
    const out = (node, rev) => { node.connect(dry); if (rev !== false) node.connect(send); };
    const noise = () => { const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; };
    const R = {};
    R.fart = function (t0, o) {
      const f = o.f || 110, dur = o.dur || 0.35, vol = o.vol === undefined ? 0.5 : o.vol, fl = o.flutter || 24;
      const osc = c.createOscillator(); osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 1.3, t0);
      osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.035);
      let t = t0 + 0.035;
      while (t < t0 + dur) {
        const k = (t - t0) / dur;
        osc.frequency.linearRampToValueAtTime(f * (0.9 + rnd() * 0.22) * (1 - 0.28 * k), t + 0.028);
        t += 0.028;
      }
      const osc2 = c.createOscillator(); osc2.type = 'square';
      osc2.frequency.setValueAtTime(f * 0.5, t0);
      osc2.frequency.linearRampToValueAtTime(f * 0.42, t0 + dur);
      const o2g = c.createGain(); o2g.gain.value = 0.35;
      const am = c.createGain(); am.gain.value = 0.55;
      const lfo = c.createOscillator(); lfo.type = 'square';
      lfo.frequency.setValueAtTime(fl * 1.15, t0);
      lfo.frequency.linearRampToValueAtTime(fl * 0.8, t0 + dur);
      const lfoG = c.createGain(); lfoG.gain.value = 0.45;
      lfo.connect(lfoG); lfoG.connect(am.gain);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5;
      lp.frequency.setValueAtTime(f * 10, t0);
      lp.frequency.exponentialRampToValueAtTime(f * 4.5, t0 + dur);
      const env = c.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      env.gain.setValueAtTime(vol, t0 + dur * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      osc.connect(am); osc2.connect(o2g); o2g.connect(am);
      am.connect(lp); lp.connect(env); out(env);
      const n = noise();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 5; bp.Q.value = 1.2;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(vol * 0.18, t0 + 0.02);
      ng.gain.exponentialRampToValueAtTime(0.0005, t0 + dur * 1.15);
      n.connect(bp); bp.connect(ng); out(ng);
      osc.start(t0); osc2.start(t0); lfo.start(t0); n.start(t0, rnd());
      const end = t0 + dur * 1.2 + 0.05;
      osc.stop(end); osc2.stop(end); lfo.stop(end); n.stop(end);
      return dur * 1.2 + 0.05;
    };
    R.big = function (t0, vs) {
      vs.forEach((v, i) => R.fart(t0 + i * 0.012, { f: v.f, flutter: v.flutter, dur: 0.75 + i * 0.05, vol: 0.32 }));
      R.fart(t0, { f: 58, flutter: 16, dur: 1.15, vol: 0.5 });
      const t1 = t0 + 0.5;
      const n = noise();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(900, t1); bp.frequency.exponentialRampToValueAtTime(300, t1 + 0.9);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t1); g.gain.exponentialRampToValueAtTime(0.12, t1 + 0.08); g.gain.exponentialRampToValueAtTime(0.0005, t1 + 1.0);
      n.connect(bp); bp.connect(g); out(g);
      n.start(t1); n.stop(t1 + 1.1);
      return 1.6;
    };
    // ふくらむ音：1秒でちょうど一周する輪（ループ再生して、速さで音の高さを変える）
    R.inflate = function (t0) {
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 180;
      const vib = c.createOscillator(); vib.frequency.value = 7;
      const vg = c.createGain(); vg.gain.value = 12;
      vib.connect(vg); vg.connect(o.frequency);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.value = 400;
      const g = c.createGain(); g.gain.value = 1;
      const n = noise(); const nf = c.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2500;
      const ng = c.createGain(); ng.gain.value = 0.34;
      n.connect(nf); nf.connect(ng); out(ng, false);
      o.connect(bp); bp.connect(g); out(g, false);
      o.start(t0); vib.start(t0); n.start(t0);
      o.stop(t0 + 2); vib.stop(t0 + 2); n.stop(t0 + 2);
      return 2;
    };
    R.pump = function (t0) {
      const level = 0.5;
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(300 + level * 500, t0);
      o.frequency.exponentialRampToValueAtTime(600 + level * 700, t0 + 0.08);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.12);
      o.connect(g); out(g, false);
      o.start(t0); o.stop(t0 + 0.14);
      return 0.14;
    };
    R.ready3 = function (t0) {
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0 + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.06, t0 + i * 0.06 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0005, t0 + i * 0.06 + 0.7);
        o.connect(g); out(g);
        o.start(t0 + i * 0.06); o.stop(t0 + i * 0.06 + 0.75);
      });
      return 0.87;
    };
    R.land = function (t0, hard) {
      const s = 0.6, v = 0.3;
      const n = noise();
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = hard ? 1800 : 380 + 200 * s;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t0 + (hard ? 0.08 : 0.16));
      n.connect(lp); lp.connect(g); out(g);
      n.start(t0, rnd()); n.stop(t0 + 0.2);
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + 0.12);
      const og = c.createGain(); og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(v * 0.8, t0 + 0.005); og.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.14);
      o.connect(og); out(og);
      o.start(t0); o.stop(t0 + 0.16);
      return 0.2;
    };
    R.bump = function (t0) {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(220, t0); o.frequency.exponentialRampToValueAtTime(120, t0 + 0.15);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.2);
      o.connect(g); out(g);
      o.start(t0); o.stop(t0 + 0.22);
      return 0.22;
    };
    R.boing = function (t0) {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(150, t0);
      o.frequency.exponentialRampToValueAtTime(320, t0 + 0.09);
      o.frequency.exponentialRampToValueAtTime(140, t0 + 0.35);
      const vib = c.createOscillator(); vib.frequency.value = 14;
      const vg = c.createGain(); vg.gain.value = 18; vib.connect(vg); vg.connect(o.frequency);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.4);
      o.connect(g); out(g);
      o.start(t0); vib.start(t0); o.stop(t0 + 0.42); vib.stop(t0 + 0.42);
      return 0.42;
    };
    R.squeak = function (t0, f, n) {
      let end = 0;
      for (let i = 0; i < n; i++) {
        const t = t0 + i * 0.11 + rnd() * 0.02;
        const o = c.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.04);
        o.frequency.exponentialRampToValueAtTime(f * 0.95, t + 0.09);
        const h = c.createOscillator(); h.type = 'sine'; h.frequency.value = f * 2.01;
        const hg = c.createGain(); hg.gain.value = 0.25;
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
        o.connect(g); h.connect(hg); hg.connect(g); out(g);
        o.start(t); h.start(t); o.stop(t + 0.11); h.stop(t + 0.11);
        end = t + 0.11 - t0;
      }
      return end;
    };
    R.whoosh = function (t0) {
      const n = noise();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
      bp.frequency.setValueAtTime(250, t0); bp.frequency.exponentialRampToValueAtTime(1400, t0 + 0.35); bp.frequency.exponentialRampToValueAtTime(400, t0 + 1.2);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.15); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.3);
      n.connect(bp); bp.connect(g); out(g);
      n.start(t0); n.stop(t0 + 1.35);
      return 1.35;
    };
    R.shine = function (t0) {
      const notes = [1046.5, 1318.5, 1568, 2093, 1568, 2637];
      notes.forEach((f, i) => {
        const t = t0 + 0.1 + i * 0.09;
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 1.2);
        o.connect(g); out(g);
        o.start(t); o.stop(t + 1.25);
      });
      return 0.1 + 5 * 0.09 + 1.25;
    };
    R.bird = function (t0, n, base) {
      let end = 0, t = t0;
      for (let i = 0; i < n; i++) {
        const o = c.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(base, t);
        o.frequency.exponentialRampToValueAtTime(base * 1.4, t + 0.03);
        o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.07);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.028, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0003, t + 0.08);
        o.connect(g); out(g);
        o.start(t); o.stop(t + 0.09);
        end = t + 0.09 - t0;
        t += 0.09 + rnd() * 0.05;
      }
      return end;
    };
    return R;
  }

  const FART_B = [0.15, 0.5, 0.9];
  const fartName = (si, bi) => 'fart' + si + '_' + bi;

  // 録音は3つに分けて同時に進める（最初のタッチで鳴る音から先にできあがる）
  //  0：ポンプ・ふくらむ音　1：プッ！と鳴き声　2：そのほか
  // 長さは、先にノードだけ組んで測ってから、ちょうどの長さで録音する（むだな無音を録らない）。
  const BUFS = [];
  function bankItems() {
    const g = [[], [], []];
    g[0].push(['pump', (R, t) => R.pump(t)]);
    g[0].push(['inflate', (R, t) => R.inflate(t), true]);
    spec.forEach((s, si) => {
      FART_B.forEach((b, bi) => {
        g[1].push([fartName(si, bi), (R, t) => R.fart(t, { f: s.voice.f * (1.15 - 0.3 * b), flutter: s.voice.flutter, dur: 0.12 + 0.55 * b, vol: 0.22 + 0.3 * b })]);
      });
      g[1].push(['sq' + si + '_2', (R, t) => R.squeak(t, s.squeak, 2)]);
      g[1].push(['sq' + si + '_3', (R, t) => R.squeak(t, s.squeak, 3)]);
    });
    g[2].push(['big', (R, t) => R.big(t, spec.map((s) => s.voice))]);
    g[2].push(['ready3', (R, t) => R.ready3(t)]);
    g[2].push(['land', (R, t) => R.land(t, false)]);
    g[2].push(['landH', (R, t) => R.land(t, true)]);
    g[2].push(['bump', (R, t) => R.bump(t)]);
    g[2].push(['boing', (R, t) => R.boing(t)]);
    g[2].push(['whoosh', (R, t) => R.whoosh(t)]);
    g[2].push(['shine', (R, t) => R.shine(t)]);
    for (let i = 0; i < 4; i++) {
      const n = 2 + i, base = 2600 + ((i * 0.37 + 0.2) % 1) * 1400;
      g[2].push(['bird' + i, (R, t) => R.bird(t, n, base)]);
    }
    return g;
  }
  // c の上に音を並べて組む。probe のときは長さを測るだけ（響きの下ごしらえはしない）
  function place(c, items, probe) {
    const SR = c.sampleRate;
    const dry = c.createGain(); dry.gain.value = 1; dry.connect(c.destination);
    let send;
    if (probe) send = c.createGain();
    else {
      const conv = c.createConvolver();
      const len = Math.floor(SR * 0.7);
      const ir = c.createBuffer(2, len, SR);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.6;
      }
      conv.buffer = ir;
      const wet = c.createGain(); wet.gain.value = 0.16;
      conv.connect(wet); wet.connect(c.destination);
      send = conv;
    }
    const noiseBuf = c.createBuffer(1, probe ? 1 : SR * 2, SR);
    if (!probe) { const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1; }
    const R = makeRecipes(c, dry, send, noiseBuf);
    const sl = {};
    let cur = 0.02;
    for (const [name, fn, loop] of items) {
      if (loop) {
        // ループ用：後半の1秒（フィルターが落ちついたところ）を使う
        const d = fn(R, cur);
        sl[name] = { off: cur + 1, dur: 1, loop: true };
        cur += d + TAIL + 0.05;
      } else {
        const d = fn(R, cur + 0.005);
        sl[name] = { off: cur, dur: d + TAIL };
        cur += d + TAIL + 0.05;
      }
    }
    return { sl, len: cur };
  }
  function renderGroup(OAC, items, gi, finish) {
    let SR = 32000;
    const mk = (n) => {
      try { return new OAC(2, n, SR); } catch (e) {
        SR = 44100;
        try { return new OAC(2, n, SR); } catch (e2) { return null; }
      }
    };
    const probe = mk(1);
    if (!probe) { finish(false); return; }
    // 鳴き声・小鳥は少しゆらぐので、0.4 秒の余裕をもたせる
    const len = place(probe, items, true).len + 0.4;
    const c = mk(Math.ceil(len * SR));
    if (!c) { finish(false); return; }
    const { sl } = place(c, items, false);
    let got = false;
    const done = (buf) => {
      if (got) return;
      got = true;
      if (!buf) { finish(false); return; }
      BUFS[gi] = buf;
      for (const k in sl) { sl[k].b = gi; SL[k] = sl[k]; }
      finish(true, len);
    };
    try {
      c.oncomplete = (e) => done(e.renderedBuffer);
      const p = c.startRendering();
      if (p && p.then) p.then(done).catch(() => done(null));
    } catch (e) { done(null); }
  }
  function buildBank() {
    if (bankState !== 'none' || !spec) return;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) { bankState = 'failed'; return; }
    bankState = 'rendering';
    const groups = bankItems();
    const tR = nowMs();
    let left = groups.length, ok = 0, secs = 0;
    const info = A.bankInfo = { seconds: 0, firstMs: -1, allMs: -1 };
    groups.forEach((items, gi) => renderGroup(OAC, items, gi, (good, len) => {
      left--;
      if (good) { ok++; secs += len; if (info.firstMs < 0 && gi === 0) info.firstMs = Math.round(nowMs() - tR); }
      refreshReady();
      if (!left) {
        bankState = ok === groups.length ? 'ready' : ok ? 'partial' : 'failed';
        info.seconds = +secs.toFixed(1); info.allMs = Math.round(nowMs() - tR);
      }
    }));
  }

  // ゲームの準備のときに呼ぶ：4匹の声の高さを教えてもらい、少しあとで録音を始める
  A.prepare = function (list) {
    spec = list;
    setTimeout(buildBank, 30);
  };

  // ---------- 2. 本物の AudioContext（最初のタッチで） ----------
  function mkVoice(pan) {
    const g = C.createGain(); g.gain.value = 0;
    let p = null;
    if (pan && C.createStereoPanner) { p = C.createStereoPanner(); g.connect(p); p.connect(bus); } else g.connect(bus);
    return { g, p, src: null, end: 0, start: 0, pri: 0, kind: '' };
  }
  function create() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    // iOS：マナーモードのスイッチで音が消えないように（使えるときだけ）
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { /* なし */ }
    try { C = new AC({ latencyHint: 'interactive' }); } catch (e) {
      try { C = new AC(); } catch (e2) { C = null; return false; }
    }
    const master = C.createGain(); master.gain.value = 0.9;
    const comp = C.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master.connect(comp); comp.connect(C.destination);
    bus = master;
    for (let i = 0; i < NV; i++) voices.push(mkVoice(false));
    for (let i = 0; i < NP; i++) panVoices.push(mkVoice(true));
    const ig = C.createGain(); ig.gain.value = 0; ig.connect(bus);
    inflate = { g: ig, src: null, offAt: 0, level: -1, active: false };
    C.onstatechange = refreshReady;
    return true;
  }
  function refreshReady() {
    A.ready = !!(C && BUFS.length && C.state === 'running');
    if (C && C.state !== 'running' && inflate && inflate.src) { try { inflate.src.stop(); } catch (e) { /* なし */ } inflate.src = null; }
  }
  // タッチのたびに呼ばれる。まだ鳴らせない状態なら、作る・再開する
  A.unlock = function () {
    gestureAt = nowMs();
    if (!C && !create()) return;
    if (C.state !== 'running') {
      try { const p = C.resume(); if (p && p.then) p.then(refreshReady, () => {}); } catch (e) { /* なし */ }
      // iOS の古い作法：タッチの中で無音を一瞬鳴らすと、音の出口がひらく
      try { const b = C.createBuffer(1, 1, C.sampleRate); const s = C.createBufferSource(); s.buffer = b; s.connect(C.destination); s.start(0); } catch (e) { /* なし */ }
    }
    refreshReady();
  };
  A.init = A.unlock;
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown']) {
    window.addEventListener(ev, A.unlock, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!C) return;
    if (!document.hidden && C.state !== 'running') { try { const p = C.resume(); if (p && p.then) p.then(refreshReady, () => {}); } catch (e) { /* なし */ } }
    refreshReady();
  });
  window.addEventListener('pageshow', () => { if (C && C.state !== 'running') { try { C.resume().then(refreshReady, () => {}); } catch (e) { /* なし */ } } });

  // 鳴らしてよいか：動いている、またはタッチ直後で再開待ち（すぐ動きだす）のとき
  function canPlay() {
    if (!C || !BUFS.length) return false;
    if (C.state === 'running') return true;
    return nowMs() - gestureAt < 400;
  }

  // ---------- 3. ボイスの割り当て ----------
  function pick(pool, kind, pri, now) {
    let free = null, same = 0, oldestSame = null, weakest = null, active = 0;
    for (const v of pool) {
      if (v.end <= now) { if (!free) free = v; continue; }
      active++;
      if (v.kind === kind) { same++; if (!oldestSame || v.start < oldestSame.start) oldestSame = v; }
      if (!weakest || v.pri < weakest.pri || (v.pri === weakest.pri && v.start < weakest.start)) weakest = v;
    }
    if (active + 1 > A.stats.peak) A.stats.peak = active + 1;
    const cap = CAP[kind] || 99;
    if (same >= cap) return { v: oldestSame, steal: true };
    if (free) return { v: free, steal: false };
    if (weakest && weakest.pri <= pri) return { v: weakest, steal: true };
    return null;
  }
  function play(name, o) {
    o = o || {};
    if (!canPlay()) return;
    const sl = SL[name];
    if (!sl) return;
    const pool = o.pan !== undefined && panVoices.length ? panVoices : voices;
    const kind = o.kind || name, pri = o.pri === undefined ? 1 : o.pri;
    const now = C.currentTime;
    const got = pick(pool, kind, pri, now);
    if (!got) { A.stats.dropped++; return; }
    const v = got.v, g = v.g.gain;
    let t = now + (o.delay || 0);
    if (got.steal) {
      // 前の音はすっと消してから入れかえる（ぷつっと鳴らない）
      A.stats.stolen++;
      g.cancelScheduledValues(now);
      g.setTargetAtTime(0, now, 0.006);
      if (v.src) { try { v.src.stop(now + 0.03); } catch (e) { /* なし */ } }
      t = Math.max(t, now + 0.03);
      g.setValueAtTime(o.gain === undefined ? 1 : o.gain, t);
    } else {
      g.cancelScheduledValues(now);
      g.setValueAtTime(o.gain === undefined ? 1 : o.gain, now);
    }
    if (v.p) v.p.pan.setValueAtTime(o.pan || 0, now);
    const rate = o.rate || 1;
    const src = C.createBufferSource();
    src.buffer = BUFS[sl.b];
    src.playbackRate.value = rate;
    src.connect(v.g);
    src.start(t, sl.off, sl.dur);
    v.src = src; v.kind = kind; v.pri = pri; v.start = now; v.end = t + sl.dur / rate + 0.02;
    A.stats.played++;
  }
  const jit = (a) => 1 + (rnd() - 0.5) * 2 * a;

  // ---------- 4. ゲームから呼ぶ音 ----------
  function speciesOf(o) {
    if (!spec) return 0;
    let best = 0, bd = 1e9;
    spec.forEach((s, i) => { const d = Math.abs(s.voice.flutter - (o.flutter || 0)) * 10 + Math.abs(Math.log((o.f || 110) / s.voice.f)); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  // プッ！
  A.fart = function (o) {
    if (!spec) return;
    const si = speciesOf(o);
    const b = G.clamp(((o.dur || 0.35) - 0.12) / 0.55, 0, 1);
    let bi = 0;
    for (let i = 1; i < FART_B.length; i++) if (Math.abs(FART_B[i] - b) < Math.abs(FART_B[bi] - b)) bi = i;
    const bb = FART_B[bi];
    const fRec = spec[si].voice.f * (1.15 - 0.3 * bb), vRec = 0.22 + 0.3 * bb;
    const vol = o.vol === undefined ? 0.5 : o.vol;
    play(fartName(si, bi), { rate: G.clamp((o.f || fRec) / fRec, 0.6, 1.6) * jit(0.03), gain: vol / vRec, delay: o.delay || 0, kind: 'fart', pri: 2 });
  };
  // みんなで大きなプッ！（合体）
  A.bigFart = function () { play('big', { pri: 3, kind: 'big' }); };
  // ふくらむ音（ゴム風船がのびる）：ループを1本だけ使い回す
  A.inflateUpdate = function (level, active) {
    const sl = SL.inflate;
    if (!inflate || !sl || !C || C.state !== 'running') return;
    const t = C.currentTime;
    if (active && !inflate.src) {
      const s = C.createBufferSource();
      s.buffer = BUFS[sl.b]; s.loop = true; s.loopStart = sl.off; s.loopEnd = sl.off + sl.dur;
      s.connect(inflate.g);
      s.start(t, sl.off);
      inflate.src = s; inflate.level = -1;
    }
    if (!inflate.src) return;
    if (active !== inflate.active || Math.abs(level - inflate.level) > 0.01) {
      inflate.src.playbackRate.setTargetAtTime((180 + level * 520) / 180, t, 0.05);
      inflate.g.gain.setTargetAtTime(active ? 0.035 + level * 0.03 : 0, t, active ? 0.04 : 0.03);
      inflate.level = level;
      if (!active && inflate.active) inflate.offAt = t;
      inflate.active = active;
    }
    // しばらく静かなら止める（ずっと動かしておかない）
    if (!active && t - inflate.offAt > 0.4) {
      try { inflate.src.stop(); } catch (e) { /* なし */ }
      inflate.src = null; inflate.level = -1;
    }
  };
  A.pump = function (level) { play('pump', { rate: (300 + level * 500) / 550, pri: 1 }); };
  A.ready3 = function () { play('ready3', { pri: 2 }); };
  A.land = function (s, size, ob) {
    const hard = ob && ob.type === 'books';
    const v = (0.12 + 0.3 * s) * G.clamp(size / 30, 0.4, 1.2);
    play(hard ? 'landH' : 'land', { gain: v / 0.3, rate: jit(0.06) * (hard ? 1 : 0.85 + 0.3 * s), kind: 'land', pri: 1 });
  };
  A.bump = function (s) { play('bump', { gain: (0.15 * s + 0.05) / 0.2, rate: jit(0.04), pri: 1 }); };
  A.boing = function (s) { play('boing', { gain: (0.18 + 0.1 * s) / 0.28, rate: jit(0.03), pri: 1 }); };
  // うれしい声（きゅっきゅっ）
  A.squeak = function (f, n) {
    if (!spec) return;
    let si = 0, bd = 1e9;
    spec.forEach((s, i) => { const d = Math.abs(s.squeak - f); if (d < bd) { bd = d; si = i; } });
    play('sq' + si + '_' + (n >= 3 ? 3 : 2), { rate: (f / spec[si].squeak) * jit(0.03), kind: 'squeak', pri: 1 });
  };
  A.whoosh = function () { play('whoosh', { pri: 3 }); };
  A.shine = function () { play('shine', { pri: 3 }); };
  A.bird = function () { play('bird' + ((rnd() * 4) | 0), { pan: (rnd() - 0.5) * 1.4, rate: jit(0.08), kind: 'bird', pri: 0 }); };
  A.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* なし */ } };
  A.state = () => ({ ctx: C ? C.state : 'none', bank: bankState, stats: A.stats });
})(window.G);
