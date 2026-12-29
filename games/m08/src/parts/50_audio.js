/* ============================================================
   部品 50  Sound  ─ やさしい音の箱（汎用：音源ファイルなし・全部合成）
     const s = new PARTS.Sound({ volume:.8 }); 最初のタッチで s.wake()
     s.note(半音, {inst:'kalimba'|'music'|'flute'|'pluck'|'bell', vel, at, pan})   … 今鳴っている和音に合う音は s.chordNote(i)
     s.sfx.puff() / squish(強さ) / pop(高さ) / tok() / whoosh() / creak() / ding() / crackle() / munch() / step() / chirp(種の高さ,気分) / sparkle(i)
     s.music({ level:0..4 })  … 三拍子の曲。level が上がるほど楽器が増える
   低い音から足し算で作り、出口に「丸める低域フィルタ + 圧縮」を置いて、鋭い音・大きな音が出ないようにしている。
   ============================================================ */
PARTS.Sound = class {
  constructor({ volume = .8, bpm = 104 } = {}) { this.vol = volume; this.bpm = bpm; this.level = 0; this.chord = [0, 4, 7]; this.sfx = this.makeSfx(); this.log = []; }
  wake() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const a = this.ac = new AC({ latencyHint: 'interactive' });
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = .006; comp.release.value = .22; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6200; lp.Q.value = .3; const m = this.master = a.createGain(); m.gain.value = this.vol; this.bus = a.createGain(); this.bus.connect(lp); lp.connect(comp); comp.connect(m); m.connect(a.destination);
    const len = 1.9 * a.sampleRate, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const t = i / len, k = .5 - .42 * t; y += k * ((Math.random() * 2 - 1) - y); d[i] = y * (1 - t) ** 3.2 * (i < 400 ? i / 400 : 1); } } const rv = a.createConvolver(); rv.buffer = ir; const rg = a.createGain(); rg.gain.value = .55; this.rev = a.createGain(); this.rev.connect(rv); rv.connect(rg); rg.connect(this.bus);
    const nb = this.noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.mus = a.createGain(); this.mus.gain.value = .9; this.mus.connect(this.bus); this.musR = a.createGain(); this.musR.gain.value = .35; this.mus.connect(this.musR); this.musR.connect(this.rev); a.resume(); this.next = a.currentTime + .15; this.step_ = 0; this.timer = setInterval(() => this.tick(), 60);
    document.addEventListener('visibilitychange', () => { if (document.hidden) a.suspend(); else a.resume(); });
  }
  get now() { return this.ac ? this.ac.currentTime : 0; }
  hz(n) { return 261.63 * 2 ** (n / 12); }
  env(g, t, a, d, peak, s = 0, r = 0) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0001, peak * (s || .001)), t + a + d); if (r) g.gain.exponentialRampToValueAtTime(.0001, t + a + d + r); }
  out(pan = 0, wet = .25, dest) { const a = this.ac, g = a.createGain(); let e = g; if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); e = p; } e.connect(dest || this.bus); if (wet) { const w = a.createGain(); w.gain.value = wet; e.connect(w); w.connect(this.rev); } return g; }
  osc(type, f, t, dur, peak, { a = .004, to, bend, dest, sus = 0 } = {}) { const c = this.ac, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + (bend || dur)); this.env(g, t, a, dur, peak, sus); o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + dur + .05); return o; }
  noise(t, dur, peak, { type = 'bandpass', f = 800, to, q = .8, a = .01, dest } = {}) { const c = this.ac, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q; this.env(g, t, a, dur, peak); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + a + .05); }
  note(n, { inst = 'kalimba', vel = .5, at = 0, pan = 0, dest, wet = .3 } = {}) {
    if (!this.ac || !Number.isFinite(n)) return; const t = Math.max(this.now, at || this.now), f = this.hz(n), d = this.out(pan, dest ? .18 : wet, dest);
    if (inst === 'kalimba') { this.osc('sine', f, t, .9, vel * .30, { dest: d }); this.osc('sine', f * 2.0, t, .35, vel * .09, { dest: d }); this.osc('sine', f * 5.4, t, .07, vel * .045, { dest: d }); this.noise(t, .025, vel * .05, { f: 1400, dest: d, a: .002 }); }
    else if (inst === 'music') { this.osc('sine', f * 2, t, 1.3, vel * .16, { dest: d }); this.osc('sine', f * 4.01, t, .5, vel * .05, { dest: d }); this.osc('sine', f * 8.1, t, .12, vel * .015, { dest: d }); }
    else if (inst === 'bell') { for (const [r, g, l] of [[1, .20, 1.8], [2.0, .10, 1.2], [2.76, .045, .7], [5.4, .012, .3]]) this.osc('sine', f * r, t, l, vel * g, { dest: d }); }
    else if (inst === 'pluck') { this.osc('triangle', f, t, .30, vel * .34, { dest: d, a: .006 }); this.osc('sine', f * 2, t, .12, vel * .08, { dest: d }); }
    else if (inst === 'flute') { const o = this.osc('sine', f, t, .55, vel * .20, { dest: d, a: .06, sus: .35 }); this.osc('triangle', f * 2, t, .4, vel * .03, { dest: d, a: .07 }); const l = this.ac.createOscillator(), lg = this.ac.createGain(); l.frequency.value = 5; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + .8); this.noise(t, .3, vel * .012, { f: f * 2, q: 2, dest: d, a: .05 }); }
    else if (inst === 'pad') { for (const k of [-.06, .06]) this.osc('triangle', f * 2 ** (k / 12), t, 2.0, vel * .055, { dest: d, a: .5, sus: .4 }); }
  }
  chordNote(i) { const c = this.chord, n = c.length; return c[((i % n) + n) % n] + 12 * Math.floor(i / n); }
  makeSfx() {
    const S = this, go = f => (...a) => { if (S.ac && S.ac.state === 'running') { S.log.push(f.name); if (S.log.length > 60) S.log.shift(); f(...a); } }, R = Math.random; return {
      puff: go(function puff(v = 1, pan = 0) { const d = S.out(pan, .2); S.noise(S.now, .28, .10 * v, { type: 'lowpass', f: 1100, to: 260, dest: d, a: .012 }); }),
      squish: go(function squish(v = .6, pan = 0) { const t = S.now, d = S.out(pan, .12), f = 150 + 70 * R(); S.osc('sine', f, t, .20, .20 * v, { to: f * (1.5 + R() * .5), dest: d, a: .02 }); S.noise(t, .16, .06 * v, { f: 420, to: 900, q: 2.5, dest: d, a: .03 }); }),
      pop: go(function pop(p = 0, pan = 0, v = 1) { const t = S.now, d = S.out(pan, .25), f = 330 * 2 ** (p / 12); S.osc('sine', f * .6, t, .13, .30 * v, { to: f * 1.35, bend: .06, dest: d, a: .003 }); }),
      tok: go(function tok(p = 0, pan = 0, v = 1) { const t = S.now, d = S.out(pan, .15), f = 420 * 2 ** (p / 12); S.osc('sine', f, t, .07, .22 * v, { to: f * .7, dest: d, a: .002 }); S.noise(t, .03, .05 * v, { f: 1500, dest: d, a: .002 }); }),
      whoosh: go(function whoosh(pan = 0, v = 1) { S.noise(S.now, .42, .055 * v, { f: 380, to: 1100, q: 1.1, dest: S.out(pan, .2), a: .14 }); }),
      creak: go(function creak(pan = 0) { const t = S.now, d = S.out(pan, .2); S.osc('triangle', 190, t, .30, .045, { to: 260, dest: d, a: .06 }); S.osc('sine', 120, t, .34, .10, { to: 88, dest: d, a: .03 }); }),
      thud: go(function thud(v = 1, pan = 0) { const t = S.now, d = S.out(pan, .15); S.osc('sine', 130, t, .22, .34 * v, { to: 62, dest: d }); S.noise(t, .09, .05 * v, { type: 'lowpass', f: 500, dest: d, a: .003 }); }),
      ding: go(function ding(pan = 0, v = 1) { S.note(12, { inst: 'bell', vel: .62 * v, pan }); S.note(16, { inst: 'bell', vel: .50 * v, pan, at: S.now + .16 }); }),
      doorbell: go(function doorbell(pan = .5) { [19, 16, 12].forEach((n, i) => S.note(n, { inst: 'bell', vel: .42, pan, at: S.now + i * .15 })); }),
      crackle: go(function crackle(n = 14, pan = 0, v = 1) { const t = S.now, d = S.out(pan, .1); for (let i = 0; i < n; i++) S.noise(t + R() * 1.5, .012 + R() * .02, (.03 + R() * .05) * v, { f: 1500 + R() * 1900, q: 3, dest: d, a: .001 }); }),
      munch: go(function munch(pan = 0) { const t = S.now, d = S.out(pan, .1); for (let i = 0; i < 2; i++) { S.noise(t + i * .17, .07, .07, { f: 900, to: 500, q: 1.6, dest: d, a: .008 }); S.osc('sine', 180, t + i * .17, .06, .07, { to: 120, dest: d }); } }),
      step: go(function step(v = 1, pan = 0) { const t = S.now, d = S.out(pan, .08); S.osc('sine', 210 + R() * 50, t, .05, .055 * v, { to: 130, dest: d }); }),
      /* 動物の声：p は高さ、mood 'hi'|'joy'|'ask'|'yum' */
      chirp: go(function chirp(p = 0, mood = 'hi', pan = 0) { const t = S.now, d = S.out(pan, .25), f = 330 * 2 ** (p / 12), seq = { hi: [[0, 1, 1.25, .13]], joy: [[0, 1, 1.35, .10], [.13, 1.2, 1.6, .15]], ask: [[0, 1, 1.5, .20]], yum: [[0, 1.15, .95, .18], [.21, 1.05, .9, .22]] }[mood]; for (const [o, a, b, l] of seq) { const g = S.ac.createBiquadFilter(); g.type = 'lowpass'; g.frequency.setValueAtTime(700, t + o); g.frequency.linearRampToValueAtTime(1900, t + o + l * .5); g.frequency.linearRampToValueAtTime(800, t + o + l); g.Q.value = 2; g.connect(d); S.osc('triangle', f * a, t + o, l, .16, { to: f * b, dest: g, a: .025, sus: .3 }); S.osc('sine', f * a * 2, t + o, l, .05, { to: f * b * 2, dest: g, a: .03, sus: .3 }); } }),
      sparkle: go(function sparkle(i = 0, pan = 0, v = 1) { S.note(S.chordNote(3 + i), { inst: 'music', vel: .34 * v, pan }); }),
      swell: go(function swell(n = 6) { for (let i = 0; i < n; i++) S.note(S.chordNote(i), { inst: 'music', vel: .30, at: S.now + i * .085, pan: i / n - .5 }); })
    };
  }
  /* 曲：ハ長調の三拍子。16 小節で一回り。八分音符きざみ */
  tick() {
    const a = this.ac; if (!a || a.state !== 'running') return; const e = 60 / this.bpm / 2; if (this.next < a.currentTime - 1) this.next = a.currentTime + .1;
    const C = PARTS.SONG.chords, M = PARTS.SONG.melody, B = PARTS.SONG.counter; while (this.next < a.currentTime + .22) {
      const s = this.step_, bar = Math.floor(s / 6) % 16, b = s % 6, t = this.next + (b % 2 ? .012 : 0), L = this.level, c = C[bar]; if (b === 0) this.chord = c; const D = this.mus, r = () => .9 + Math.random() * .2;
      if (b === 0) { this.note(c[0] - 24, { inst: 'pluck', vel: .50 * r(), at: t, dest: D }); if (L >= 1) c.slice(0, 3).forEach((n, i) => this.note(n - (n > 6 ? 12 : 0), { inst: 'pad', vel: .55, at: t, dest: D, pan: (i - 1) * .4 })); }
      if ((b === 2 || b === 4) && L >= .5) { this.note(c[1] - 12, { inst: 'pluck', vel: .20 * r(), at: t, dest: D, pan: -.25 }); this.note(c[2] - 12, { inst: 'pluck', vel: .18 * r(), at: t, dest: D, pan: .25 }); }
      const m = M[bar][b]; if (m !== null && m !== undefined) { this.note(m, { inst: L >= 3 ? 'flute' : 'kalimba', vel: (L >= 1 ? .46 : .34) * r(), at: t, dest: D, pan: .1 }); if (L >= 3) this.note(m, { inst: 'music', vel: .20, at: t, dest: D, pan: .2 }); }
      const k = B[bar][b]; if (L >= 2 && k !== null && k !== undefined) this.note(k, { inst: 'music', vel: .20 * r(), at: t, dest: D, pan: -.35 });
      if (L >= 2 && b % 2 === 0) this.noise(t, .035, b === 0 ? .010 : .016, { type: 'highpass', f: 3800, dest: this.out(.3, 0, D), a: .004 }); if (L >= 3 && b === 0) this.osc('sine', 98, t, .16, .16, { to: 55, dest: this.out(0, .05, D) }); if (L >= 4 && b === 3) this.note(c[(bar + 1) % 3] + 12, { inst: 'bell', vel: .13, at: t, dest: D, pan: .4 }); this.next += e; this.step_++;
    }
  }
};
{ const _ = null, C = [0, 4, 7], F = [5, 9, 12], G = [7, 11, 14], Am = [-3, 0, 4], Dm = [2, 5, 9], Em = [4, 7, 11]; PARTS.SONG = {
  chords: [C, F, C, G, C, Am, Dm, G, F, G, Em, Am, F, C, G, C],
  melody: [[7, _, 12, _, 16, 14], [12, _, 9, _, _, _], [7, _, 12, _, 16, _], [14, _, _, _, _, 7], [7, _, 12, _, 16, 17], [19, _, 16, _, 12, _], [14, _, 17, 16, 14, _], [11, _, _, _, _, _], [17, _, 21, _, 17, _], [19, _, 14, _, _, _], [16, _, 19, _, 16, _], [12, _, _, _, 14, 16], [17, _, 16, _, 14, _], [16, _, 12, _, 7, _], [14, _, 11, _, 14, _], [12, _, _, _, _, _]],
  counter: [[_, _, 4, _, 7, _], [_, 5, 9, _, 12, 9], [_, _, 4, _, 7, _], [_, 7, 11, _, 14, _], [_, _, 4, _, 7, _], [_, 4, 9, _, 12, _], [_, 5, 9, _, 5, _], [_, 7, 11, 14, 19, _], [_, _, 9, _, 12, _], [_, 11, 14, _, 19, _], [_, _, 11, _, 7, _], [_, 9, 12, _, 16, _], [_, _, 9, _, 12, _], [_, _, 7, _, 4, _], [_, 5, 7, _, 11, _], [_, 7, 12, 16, 24, _]]
}; }
