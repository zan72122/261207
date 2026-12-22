/* ===================================================================
   音：すべてその場で合成する
   のばす音は、速さ・伸び具合から 高さ／明るさ／響き を連続的に変える
   =================================================================== */
class Sound {
  constructor() { this.ctx = null; this.voices = new Map(); this.mon = { freq: 0, cutoff: 0, wet: 0, gain: 0 }; this.beat = 0; this.next = 0; this.night = 0; this.melo = 4; this.seedR = makeRng(99); this.busy = 0; }
  unlock() {
    if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return; } this.build(); }
    if (this.ctx.state !== 'running' && this.ctx.resume) { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  }
  build() {
    const c = this.ctx, t = c.currentTime; this.out = c.createGain(); this.out.gain.value = 0.0001; this.out.gain.exponentialRampToValueAtTime(0.85, t + 0.6);
    const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; cmp.attack.value = 0.004; cmp.release.value = 0.2; this.out.connect(cmp); cmp.connect(c.destination);
    // 響き：やわらかい部屋
    const n = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n, a = 0.5 - 0.42 * k; lp += ((this.seedR() * 2 - 1) - lp) * a; d[i] = lp * Math.pow(1 - k, 2.6) * (i < 400 ? i / 400 : 1); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.9; this.rev.connect(rg); rg.connect(this.out);
    this.bgm = c.createGain(); this.bgm.gain.value = 0.5; this.bgm.connect(this.out); this.bgmW = c.createGain(); this.bgmW.gain.value = 0.35; this.bgmW.connect(this.rev);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = this.seedR() * 2 - 1; this.nb = nb;
    // 窯の火の音：低い風＋ぱちぱち
    const fs = c.createBufferSource(); fs.buffer = nb; fs.loop = true; const ff = c.createBiquadFilter(); ff.type = 'lowpass'; ff.frequency.value = 220; this.fireG = c.createGain(); this.fireG.gain.value = 0.03; fs.connect(ff); ff.connect(this.fireG); this.fireG.connect(this.out); fs.start();
    this.next = t + 0.8;
  }
  get on() { return this.ctx && this.ctx.state === 'running'; }
  /* ---- のばす音（指 1 本に 1 声） ---- */
  stretch(id, speed, ext, thin) {
    if (!this.on) { this.param(speed, ext, thin); return; } const c = this.ctx, t = c.currentTime; let v = this.voices.get(id);
    if (!v) {
      v = {}; v.a = c.createOscillator(); v.a.type = 'triangle'; v.b = c.createOscillator(); v.b.type = 'sine'; v.s = c.createOscillator(); v.s.type = 'sine'; v.lfo = c.createOscillator(); v.lfo.frequency.value = 5.2; v.lg = c.createGain(); v.lg.gain.value = 0;
      v.lfo.connect(v.lg); v.lg.connect(v.a.detune); v.lg.connect(v.b.detune); v.f = c.createBiquadFilter(); v.f.type = 'lowpass'; v.f.Q.value = 3.2; v.f2 = c.createBiquadFilter(); v.f2.type = 'peaking'; v.f2.gain.value = 9; v.f2.Q.value = 2.5;
      v.ga = c.createGain(); v.ga.gain.value = 0.5; v.gb = c.createGain(); v.gb.gain.value = 0.32; v.gs = c.createGain(); v.gs.gain.value = 0.3; v.g = c.createGain(); v.g.gain.value = 0; v.w = c.createGain(); v.w.gain.value = 0.1;
      v.n = c.createBufferSource(); v.n.buffer = this.nb; v.n.loop = true; v.nf = c.createBiquadFilter(); v.nf.type = 'bandpass'; v.nf.Q.value = 1.4; v.ng = c.createGain(); v.ng.gain.value = 0;
      v.a.connect(v.ga); v.b.connect(v.gb); v.s.connect(v.gs); v.ga.connect(v.f); v.gb.connect(v.f); v.gs.connect(v.f); v.f.connect(v.f2); v.f2.connect(v.g); v.n.connect(v.nf); v.nf.connect(v.ng); v.ng.connect(v.g); v.g.connect(this.out); v.g.connect(v.w); v.w.connect(this.rev);
      const p0 = this.param(speed, ext, thin); v.a.frequency.value = p0.freq; v.b.frequency.value = p0.freq * 1.5; v.s.frequency.value = p0.freq * 0.5; for (const o of [v.a, v.b, v.s, v.lfo, v.n]) o.start(); this.voices.set(id, v);
    }
    const p = this.param(speed, ext, thin), k = 0.045; v.last = t;
    v.a.frequency.setTargetAtTime(p.freq, t, k); v.b.frequency.setTargetAtTime(p.freq * 1.4983, t, k); v.s.frequency.setTargetAtTime(p.freq * 0.5, t, k);
    v.f.frequency.setTargetAtTime(p.cutoff, t, k); v.f2.frequency.setTargetAtTime(500 + p.cutoff * 0.6, t, 0.08); v.g.gain.setTargetAtTime(p.gain, t, p.gain > v.pg ? 0.04 : 0.10); v.pg = p.gain; v.w.gain.setTargetAtTime(p.wet, t, 0.08); v.lg.gain.setTargetAtTime(6 + 26 * p.sp, t, 0.1); v.nf.frequency.setTargetAtTime(p.freq * 3, t, k); v.ng.gain.setTargetAtTime(0.10 + 0.10 * p.sp, t, k);
  }
  param(speed, ext, thin) {
    const sp = 1 - Math.exp(-speed / 420), e = clamp(ext / 5, 0, 1.2);
    const freq = 150 * Math.pow(2, sp * 1.55 + e * 0.75), cutoff = 320 + 2100 * sp * sp + 700 * e, wet = 0.08 + 0.55 * sp + 0.15 * e, gain = 0.20 * Math.pow(sp, 0.8) * (0.75 + 0.25 * e);
    Object.assign(this.mon, { freq, cutoff, wet, gain }); return { sp, freq, cutoff, wet, gain };
  }
  endStretch(id) { const v = this.voices.get(id); if (!v) return; this.voices.delete(id); const t = this.ctx.currentTime; v.g.gain.setTargetAtTime(0, t, 0.09); v.a.frequency.setTargetAtTime(v.a.frequency.value * 0.72, t, 0.1); for (const o of [v.a, v.b, v.s, v.lfo, v.n]) o.stop(t + 0.7); setTimeout(() => { try { v.g.disconnect(); v.w.disconnect(); } catch (e) {} }, 1200); }
  /* ---- 単発の音 ---- */
  tone(f, o) {
    if (!this.on) return; o = o || {}; const c = this.ctx, t = Math.max(c.currentTime, o.at || 0) + (o.delay || 0), g = c.createGain(), d = o.dur || 0.5, a = o.atk || 0.004, v = o.vol || 0.2; const osc = c.createOscillator(); osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d * 0.7));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); let n = osc; if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); n = fl; } n.connect(g); g.connect(o.bus || this.out);
    if (o.wet !== 0) { const w = c.createGain(); w.gain.value = o.wet || 0.25; g.connect(w); w.connect(this.rev); } osc.start(t); osc.stop(t + d + 0.05);
  }
  noise(o) { if (!this.on) return; const c = this.ctx, t = c.currentTime + (o.delay || 0), s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + (o.atk || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur); s.connect(f); f.connect(g); g.connect(this.out); if (o.wet) { const w = c.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(this.rev); } s.start(t, Math.random() * 0.5); s.stop(t + o.dur + 0.05); }
  note(i) { const P = [0, 2, 4, 7, 9]; return 261.63 * Math.pow(2, (P[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); }
  bell(f, v, delay, long) { for (const [m, a, d] of [[1, 1, 1.5], [2.0, 0.45, 1.0], [3.01, 0.22, 0.6], [5.4, 0.08, 0.25]]) this.tone(f * m, { vol: v * a, dur: d * (long || 1), delay, wet: 0.5 }); }
  mari(f, v, delay) { this.tone(f, { vol: v, dur: 0.45, delay, wet: 0.3 }); this.tone(f * 3.98, { vol: v * 0.22, dur: 0.09, delay, wet: 0.1 }); }
  tear() { this.tone(330, { to: 880, glide: 0.07, dur: 0.16, vol: 0.26, type: 'sine', wet: 0.4 }); this.tone(1320, { delay: 0.05, dur: 0.12, vol: 0.06, wet: 0.5 }); this.noise({ f: 1400, to: 500, dur: 0.07, vol: 0.08, q: 0.8 }); this.mari(this.note(8), 0.12, 0.1); this.mari(this.note(10), 0.12, 0.19); }
  merge() { this.tone(180, { to: 95, glide: 0.16, dur: 0.3, vol: 0.32, wet: 0.2 }); this.tone(260, { to: 420, glide: 0.22, delay: 0.09, dur: 0.34, vol: 0.18, wet: 0.35 }); this.bell(this.note(7), 0.05, 0.16, 0.6); this.bell(this.note(9), 0.05, 0.25, 0.6); }
  boing(sz) { const f = 300 - sz * 1.1; this.tone(f, { to: f * 1.7, glide: 0.10, dur: 0.36, vol: 0.24, type: 'triangle', lp: 1400, wet: 0.25 }); this.tone(f * 1.7, { to: f * 1.2, glide: 0.2, delay: 0.09, dur: 0.3, vol: 0.12, lp: 1400 }); }
  plop(i) { this.mari(this.note(5 + i), 0.18); this.tone(500, { to: 260, glide: 0.05, dur: 0.08, vol: 0.09 }); }
  pick(i) { this.tone(this.note(8 + i), { to: this.note(9 + i), glide: 0.05, dur: 0.14, vol: 0.1 }); }
  land() { this.tone(130, { to: 62, glide: 0.12, dur: 0.24, vol: 0.4, wet: 0.15 }); this.noise({ f: 900, to: 260, dur: 0.28, vol: 0.10, q: 0.6, wet: 0.2 }); }
  slurp() { this.tone(240, { to: 760, glide: 0.35, dur: 0.42, vol: 0.16, type: 'triangle', lp: 1200, wet: 0.35 }); this.noise({ f: 300, to: 1600, dur: 0.5, vol: 0.06, q: 1.2, wet: 0.3 }); }
  ding() { this.bell(1046.5, 0.16, 0, 1.4); this.bell(1318.5, 0.12, 0.14, 1.4); this.bell(1568, 0.12, 0.28, 1.6); }
  shelf(i) { this.bell(this.note(5 + (i * 2) % 9), 0.12, 0, 0.9); this.tone(160, { to: 100, dur: 0.12, vol: 0.12 }); }
  chirp(k) { for (let i = 0; i < (k || 2); i++) { const f = 2100 + Math.random() * 500; this.tone(f, { to: f * 1.35, glide: 0.05, delay: i * 0.13, dur: 0.09, vol: 0.05, wet: 0.3 }); } }
  flame() { this.noise({ f: 260, to: 900, dur: 0.7, vol: 0.16, q: 0.5, atk: 0.12, wet: 0.2 }); }
  puff() { this.noise({ f: 1500, to: 500, dur: 0.22, vol: 0.05, q: 0.6 }); this.mari(this.note(3 + (Math.random() * 6 | 0)), 0.07); }
  /* ---- 背景の音楽：オルゴール風のゆっくりしたワルツを その場で作る ---- */
  tick(baking) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime; this.fireG.gain.setTargetAtTime(0.022 + 0.05 * baking, t, 0.4);
    if (Math.random() < 0.03 + 0.07 * baking) this.noise({ f: 1800 + Math.random() * 2400, dur: 0.02 + Math.random() * 0.03, vol: 0.012 + Math.random() * 0.02, q: 2, atk: 0.002 });
    if (this.next < t - 1) this.next = t + 0.1; const R = this.seedR, spb = 60 / (92 - 22 * this.night);
    while (this.next < t + 0.25) {
      const b = this.beat++, bar = Math.floor(b / 3) % 8, q = b % 3, CH = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16], [2, 5, 9], [7, 11, 14]][bar], f = s => 130.81 * Math.pow(2, s / 12), v = 0.055 - 0.02 * this.night;
      const mb = (fr, vol, dl) => { this.tone(fr, { at: this.next, delay: dl || 0, vol, dur: 1.5, bus: this.bgm, wet: 0.22 }); this.tone(fr * 4.02, { at: this.next, delay: dl || 0, vol: vol * 0.14, dur: 0.3, bus: this.bgm, wet: 0.2 }); };
      if (q === 0) this.tone(f(CH[0]), { at: this.next, vol: v * 1.1, dur: 1.6, type: 'triangle', lp: 700, bus: this.bgm, wet: 0.2 }); else { mb(f(CH[1] + 12), v * 0.45); mb(f(CH[2] + 12), v * 0.4); }
      if (q === 0 || R() < 0.55) { this.melo += Math.floor(R() * 5) - 2; if (this.melo < 1) this.melo = 2; if (this.melo > 9) this.melo = 7; let s = [0, 2, 4, 7, 9][this.melo % 5] + 12 * Math.floor(this.melo / 5); if (q === 0) { let bd = 99, bs = s; for (const x of CH) for (const o of [0, 12]) { const d = Math.abs(x % 12 + o - s); if (d < bd) { bd = d; bs = x % 12 + o; } } s = bs; } mb(f(s + 24), v * 1.15); if (R() < 0.22) mb(f(s + 31), v * 0.6, spb * 0.5); }
      this.next += spb;
    }
  }
}
