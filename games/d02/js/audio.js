'use strict';
/* 音：すべて WebAudio で合成。最初のタップで初期化。音量はやさしく。 */
var Sound = (function () {
  var ctx = null, master = null, noiseBuf = null;
  var ok = false;
  var stretch = null;
  var lastBird = 0, nextBird = 6;

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 4;
    comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(comp); comp.connect(ctx.destination);
    // iOS の解錠：無音バッファを鳴らす
    try {
      var b = ctx.createBuffer(1, 1, 22050);
      var s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) { }
    var len = Math.floor(ctx.sampleRate * 1.0);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    ok = true;
  }

  function live() { return ok && ctx && ctx.state === 'running'; }

  function envGain(t0, attack, peak, decay) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
    return g;
  }

  function tone(o) {
    if (!live()) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t0);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + (o.glide || o.dur * 0.6));
    var g = envGain(t0, o.attack || 0.006, o.gain || 0.1, o.dur);
    var out = g;
    if (o.lp) {
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp;
      osc.connect(f); f.connect(g);
    } else osc.connect(g);
    out.connect(master);
    osc.start(t0); osc.stop(t0 + (o.attack || 0.006) + o.dur + 0.05);
  }

  function noise(o) {
    if (!live()) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = o.rate || 1;
    var f = ctx.createBiquadFilter(); f.type = o.ftype || 'lowpass';
    f.frequency.setValueAtTime(o.f0 || 800, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
    f.Q.value = o.q || 0.7;
    var g = envGain(t0, o.attack || 0.01, o.gain || 0.1, o.dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + o.dur + 0.1);
  }

  // ぼよ〜ん（長い台ほど低い）
  function boing(k) {
    if (!live()) return;
    k = U.clamp(k, 0, 1);
    var t0 = ctx.currentTime;
    var f0 = U.lerp(330, 170, k);
    var dur = U.lerp(0.45, 0.75, k);
    var osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(f0 * 0.7, t0);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.55, t0 + 0.09);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.2, t0 + dur);
    var lfo = ctx.createOscillator(); lfo.frequency.value = U.lerp(16, 10, k);
    var lg = ctx.createGain();
    lg.gain.setValueAtTime(f0 * 0.16, t0);
    lg.gain.exponentialRampToValueAtTime(0.5, t0 + dur);
    lfo.connect(lg); lg.connect(osc.frequency);
    var g = envGain(t0, 0.012, 0.22, dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); lfo.start(t0); osc.stop(t0 + dur + 0.1); lfo.stop(t0 + dur + 0.1);
    // ふわっとした低い音
    tone({ f0: 120, f1: 70, dur: 0.16, gain: 0.12, glide: 0.12 });
  }

  function pluck(f) { tone({ type: 'triangle', f0: f || 660, f1: (f || 660) * 1.01, dur: 0.28, gain: 0.07, lp: 2400 }); }
  function toc(delay) { tone({ type: 'sine', f0: 820, f1: 600, dur: 0.07, gain: 0.05, delay: delay || 0 }); noise({ f0: 2500, ftype: 'bandpass', q: 2, dur: 0.04, gain: 0.03, delay: delay || 0 }); }
  function thud(strength) {
    var s = strength === undefined ? 1 : strength;
    noise({ f0: 500, f1: 180, dur: 0.16, gain: 0.12 * s });
    tone({ f0: 140, f1: 65, dur: 0.14, gain: 0.1 * s, glide: 0.12 });
  }
  var PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];
  function bloom(i, base) {
    var n = PENTA[(i + (base || 0)) % PENTA.length];
    tone({ type: 'sine', f0: n, dur: 0.7, gain: 0.045, delay: 0 });
    tone({ type: 'sine', f0: n * 2.01, dur: 0.35, gain: 0.012, delay: 0 });
  }
  function hop() { tone({ f0: 520, f1: 900, dur: 0.1, gain: 0.04, glide: 0.07 }); }
  function whoosh(dur) { noise({ ftype: 'bandpass', f0: 380, f1: 1300, q: 0.9, dur: dur || 0.6, gain: 0.04, attack: 0.08 }); }
  function plip(v) {
    var s = v === undefined ? 1 : v;
    var f = U.rand(700, 1000);
    tone({ f0: f, f1: f * 2.1, dur: 0.12, gain: 0.07 * s, glide: 0.05 });
  }
  function squeakTap() { tone({ type: 'triangle', f0: 380, f1: 520, dur: 0.22, gain: 0.05, lp: 1800 }); }
  function sparkle() { tone({ f0: 2093, dur: 0.25, gain: 0.025 }); tone({ f0: 2637, dur: 0.3, gain: 0.02, delay: 0.06 }); }
  function puff() { noise({ ftype: 'highpass', f0: 2500, dur: 0.35, gain: 0.03, attack: 0.03 }); }

  function voice(sp) {
    if (sp === 'chick') {
      tone({ f0: 2600, f1: 3400, dur: 0.1, gain: 0.035, glide: 0.06 });
      tone({ f0: 3300, f1: 2500, dur: 0.12, gain: 0.03, glide: 0.1, delay: 0.14 });
    } else if (sp === 'chipmunk') {
      tone({ type: 'triangle', f0: 2300, f1: 2500, dur: 0.05, gain: 0.03, lp: 4000 });
      tone({ type: 'triangle', f0: 2300, f1: 2500, dur: 0.05, gain: 0.03, lp: 4000, delay: 0.1 });
    } else if (sp === 'hedgehog') {
      noise({ ftype: 'bandpass', f0: 1400, q: 1.5, dur: 0.12, gain: 0.04 });
      noise({ ftype: 'bandpass', f0: 1500, q: 1.5, dur: 0.1, gain: 0.035, delay: 0.16 });
    } else {
      // うさぎ：鼻をならすような小さな音
      noise({ ftype: 'bandpass', f0: 3000, q: 2, dur: 0.06, gain: 0.03 });
      noise({ ftype: 'bandpass', f0: 3200, q: 2, dur: 0.06, gain: 0.03, delay: 0.09 });
    }
  }

  function bird() {
    if (!live()) return;
    var base = U.rand(2600, 3400);
    var n = U.randi(2, 4);
    for (var i = 0; i < n; i++) {
      tone({ f0: base, f1: base * U.rand(1.15, 1.35), dur: 0.08, gain: 0.014, glide: 0.06, delay: i * 0.13 });
    }
  }

  // 線を引いているあいだの、ゴムがのびるような音
  function stretchStart() {
    if (!live() || stretch) return;
    var t0 = ctx.currentTime;
    var osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, t0);
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.022, t0 + 0.08);
    osc.connect(f); f.connect(g); g.connect(master);
    osc.start(t0);
    stretch = { osc: osc, g: g };
  }
  function stretchUpdate(len) {
    if (!stretch || !live()) return;
    var f = 240 + Math.min(len, 600) * 0.75;
    stretch.osc.frequency.setTargetAtTime(f, ctx.currentTime, 0.05);
  }
  function stretchStop() {
    if (!stretch) return;
    if (live()) {
      var t0 = ctx.currentTime;
      stretch.g.gain.cancelScheduledValues(t0);
      stretch.g.gain.setTargetAtTime(0.0001, t0, 0.03);
      stretch.osc.stop(t0 + 0.2);
    }
    stretch = null;
  }

  function update(t) {
    if (!live()) return;
    if (t - lastBird > nextBird) {
      lastBird = t; nextBird = U.rand(7, 16);
      bird();
    }
  }

  return {
    init: init, boing: boing, pluck: pluck, toc: toc, thud: thud, bloom: bloom, hop: hop,
    whoosh: whoosh, plip: plip, squeakTap: squeakTap, sparkle: sparkle, puff: puff, voice: voice,
    stretchStart: stretchStart, stretchUpdate: stretchUpdate, stretchStop: stretchStop, update: update,
    isOn: function () { return live(); }
  };
})();
