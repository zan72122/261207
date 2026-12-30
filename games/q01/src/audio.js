// 音はすべてその場で合成（外部ファイルなし）
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; const hz = m => 440 * 2 ** ((m - 69) / 12);
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98]; // 家ごとの鈴の高さ：届けるたびに曲がつながる
const VOICE = [1.55, .72, 1.25, 1.1, .92, 1.15, 1.8, .85, .95, 1.6, 1.0];
// 16小節の自作ワルツ [拍, 音, 長さ]。3/4
const MEL = [[0, 77, 2], [2, 79, 1], [3, 81, 2], [5, 77, 1], [6, 84, 2], [8, 81, 1], [9, 79, 3], [12, 82, 2], [14, 81, 1], [15, 79, 2], [17, 76, 1], [18, 77, 2], [20, 81, 1], [21, 79, 3], [24, 77, 2], [26, 79, 1], [27, 81, 2], [29, 84, 1], [30, 86, 2], [32, 84, 1], [33, 81, 3], [36, 82, 1], [37, 81, 1], [38, 79, 1], [39, 81, 2], [41, 76, 1], [42, 77, 3], [45, 77, 3]];
const CH = [[53, 57, 60], [50, 57, 65], [58, 62, 65], [48, 55, 64], [55, 58, 62], [48, 58, 64], [53, 57, 60], [48, 55, 64], [53, 57, 60], [50, 57, 65], [58, 62, 65], [57, 60, 65], [55, 58, 62], [48, 58, 64], [53, 57, 60], [53, 57, 60]];
export class Audio {
  constructor(ctx = null) { this.ctx = ctx; this.on = !!ctx; this.mood = 'morning'; this.beat = 0; this.next = 0; this.last = {}; if (ctx) this.setup(); }
  unlock() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); this.setup(); this.on = true; } catch { return; } } if (this.ctx.state !== 'running' && this.ctx.resume) this.ctx.resume().catch(() => { }); }
  setup() {
    const c = this.ctx; this.master = c.createGain(); this.master.gain.value = .8; const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .18; this.master.connect(lim); lim.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = .85; this.sfx.connect(this.master); this.mus = c.createGain(); this.mus.gain.value = .42; this.mus.connect(this.master);
    const len = c.sampleRate * 1.7 | 0, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const e = Math.pow(1 - i / len, 3.2); lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * e; } } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rev.connect(rg); rg.connect(this.master);
    const nl = c.sampleRate * 2, nb = this.nb = c.createBuffer(1, nl, c.sampleRate), q = nb.getChannelData(0); for (let i = 0; i < nl; i++) q[i] = Math.random() * 2 - 1; this.next = c.currentTime + .15; this.beat = 0;
  }
  get now() { return this.ctx.currentTime; }
  tone(f, t, d, g, o = {}) { if (f > 15000 || o.to > 15000) return; const c = this.ctx, s = c.createOscillator(), a = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.gl || d)); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + (o.at || .006)); a.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(a); let out = a; if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; a.connect(l); out = l; } if (o.vib) { const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = o.vib; vg.gain.value = f * .02; v.connect(vg); vg.connect(s.frequency); v.start(t); v.stop(t + d); } out.connect(o.bus || this.sfx); if (o.rv) { const r = c.createGain(); r.gain.value = o.rv; out.connect(r); r.connect(this.rev); } s.start(t); s.stop(t + d + .03); }
  bell(m, t, g = .2, d = 1.5, bus, rv = .35) { const f = hz(m); this.tone(f, t, d, g, { bus, rv }); this.tone(f * 2.0, t, d * .55, g * .30, { bus }); this.tone(f * 3.01, t, d * .32, g * .17, { bus, rv }); this.tone(f * 5.4, t, d * .10, g * .10, { bus }); }
  noise(t, d, g, o = {}) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = o.type || 'lowpass'; f.Q.value = o.q || .7; f.frequency.setValueAtTime(o.f || 800, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + (o.at || .01)); a.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(f); f.connect(a); a.connect(o.bus || this.sfx); if (o.rv) { const r = c.createGain(); r.gain.value = o.rv; a.connect(r); r.connect(this.rev); } s.start(t, Math.random() * 1.5); s.stop(t + d + .03); }
  chirp(k, t, g = .16, up = 1) { const f = 430 * k; this.tone(f, t, .16, g, { type: 'triangle', to: f * (up ? 1.55 : .75), gl: .11, lp: 2600, rv: .15, at: .015 }); this.tone(f * 2, t, .13, g * .22, { type: 'sine', to: f * (up ? 3.1 : 1.5), gl: .11 }); }
  play(name, n = 0) {
    if (!this.on) return; const lim = { step: .16, near: .12, slide: .10, whump: .09, tree: .08, soft: .09, orn: .05, pop: .04, snow: .3 }[name], T = this.now; if (lim && T - (this.last[name] ?? -9) < lim) return; this.last[name] = T; const t = T + .008, R = Math.random;
    switch (name) {
      case 'step': this.noise(t, .10, .20, { type: 'bandpass', f: 1500 + R() * 700, q: .9 }); this.noise(t + .035, .07, .12, { type: 'bandpass', f: 2700, q: 1.2 }); break;
      case 'pop': this.tone(hz(PENTA[n % 5] - 5), t, .20, .20, { to: hz(PENTA[n % 5] + 7), gl: .06, rv: .2 }); this.bell(PENTA[n % 8], t + .05, .10, .7); break;
      case 'pick': this.bell(PENTA[n % 8], t, .17, .8); this.bell(PENTA[(n + 2) % 10], t + .08, .17, 1.0); break;
      case 'back': this.bell(79, t, .11, .6); this.bell(74, t + .11, .11, .8); this.noise(t + .4, .12, .07, { f: 900 }); break;
      case 'swish': this.noise(t, .28, .10, { type: 'bandpass', f: 700, to: 2400, q: .8, at: .08 }); break;
      case 'near': this.tone(hz(88), t, .12, .13, { rv: .2 }); break;
      case 'go': this.tone(330, t, .12, .16, { type: 'triangle', to: 520, lp: 1800 }); break;
      case 'door': this.noise(t, .09, .22, { f: 520 }); this.tone(190, t, .11, .20, { to: 130, type: 'triangle' }); break;
      case 'knock': for (const d of [0, .14]) { this.tone(260, t + d, .08, .22, { to: 170, type: 'triangle' }); this.noise(t + d, .04, .10, { type: 'bandpass', f: 1100 }); } break;
      case 'bell': { const m = PENTA[n % 12]; this.bell(m, t, .19, 1.6); this.bell(m + (n % 2 ? 7 : 4), t + .13, .15, 1.8); break; }
      case 'happy': { const k = VOICE[n % 11]; this.chirp(k, t + .05, .17); this.chirp(k * 1.18, t + .22, .17); this.chirp(k * 1.42, t + .38, .15); break; }
      case 'hey': this.chirp(.95, t, .16); this.chirp(1.25, t + .16, .16); break;
      case 'no': this.tone(300, t, .24, .13, { type: 'triangle', to: 260, lp: 1200, vib: 9 }); this.tone(262, t + .28, .32, .13, { type: 'triangle', to: 215, lp: 1200, vib: 9 }); break;
      case 'snow': this.noise(t, 1.7, .055, { type: 'highpass', f: 5200, at: .5, rv: .3 }); for (let i = 0; i < 9; i++) this.bell(PENTA[11 - i] + (i % 3 ? 0 : 12), t + .12 + i * .11 + R() * .03, .035, .7); break;
      case 'slide': this.noise(t, .62, .20, { type: 'bandpass', f: 420 + n * 60, to: 1500 + n * 120, q: .6, at: .16 }); break;
      case 'whump': this.tone(118 + n * 6, t, .42, .50, { to: 42, gl: .22, at: .004 }); this.noise(t, .55, .26, { f: 900, to: 180, at: .006, rv: .25 }); this.bell(PENTA[Math.min(11, n + 1)], t + .06, .08, .8); break;
      case 'tree': this.noise(t, .38, .11, { type: 'bandpass', f: 2600, to: 1300, q: .8, at: .05 }); break;
      case 'soft': this.noise(t, .26, .15, { f: 620, to: 210 }); this.tone(120, t, .16, .16, { to: 62 }); break;
      case 'mini': this.tone(hz(76 + (n % 5) * 2), t, .13, .16, { to: hz(88 + (n % 5) * 2), gl: .06, type: 'triangle', lp: 3000 }); this.chirp(2.1, t + .13, .10); this.chirp(2.4, t + .25, .09); break;
      case 'orn': { const s = [60, 64, 65, 67, 69, 72, 74, 76, 77, 79, 81, 84]; this.bell(s[n % 12] + 12, t, .20, 2.2, undefined, .6); this.bell(s[n % 12] + 24, t + .07, .08, 1.6); break; }
      case 'rumble': this.noise(t, 2.1, .32, { f: 160, to: 420, at: .4, rv: .2 }); this.tone(52, t, 1.9, .28, { to: 38, at: .3 }); break;
      case 'fanfare': [65, 69, 72, 77, 81, 84].forEach((m, i) => this.bell(m + 12 * (i > 4), t + i * .085, .17, 1.6)); break;
      case 'jingle': for (let i = 0; i < 10; i++) for (const f of [6100, 7900]) this.noise(t + i * .15, .07, i % 2 ? .035 : .06, { type: 'bandpass', f, q: 9 }); [77, 81, 84, 89].forEach((m, i) => this.bell(m, t + i * .15, .13, 1.2)); break;
      case 'cascade': [53, 57, 60, 65, 69, 72, 77, 81, 84, 89, 93].forEach((m, i) => this.bell(m, t + .25 + i * .34, .17, 2)); break;
      case 'magic': for (let i = 0; i < 16; i++) this.bell([89, 93, 96, 101][i % 4] - (i >> 2) * 5, t + i * .14, .07, 1.3); break;
      case 'open': for (let i = 0; i < 15; i++) this.bell([53, 57, 60, 65, 69, 72, 77, 81, 84, 89, 93, 96, 101, 105, 108][i], t + i * .045, .11, 1.8); break;
      case 'party': this.mood = 'party'; for (const m of [65, 69, 72, 77, 81]) this.bell(m, t, .13, 2.6); break;
    }
  }
  update() { // 先読みで伴奏を並べる
    if (!this.on || this.ctx.state === 'suspended') return; const now = this.now; if (this.next < now - .5) this.next = now + .1; const M = this.mood, bpm = { morning: 104, dusk: 92, night: 82, party: 132 }[M], sp = 60 / bpm;
    while (this.next < now + .35) {
      const b = this.beat % 48, bar = (b / 3) | 0, in3 = b % 3, t = this.next, bus = this.mus, ch = CH[bar], lap = (this.beat / 48) | 0; const party = M === 'party';
      for (const [q, m, d] of MEL) if (q === b) { this.bell(m + (M === 'night' ? 0 : 0), t, party ? .23 : .17, .5 + d * sp * .9, bus, .4); if (party || (lap % 2 && M !== 'morning')) this.bell(m + 12, t + .012, .055, .8, bus); if (party) this.tone(hz(m - 12), t, d * sp, .06, { type: 'triangle', lp: 1500, bus, at: .02 }); }
      if (in3 === 0) { this.tone(hz(ch[0] - 12), t, sp * 2.4, .20, { type: 'triangle', lp: 700, bus, at: .02 }); if (M !== 'morning') for (const m of ch) this.tone(hz(m), t, sp * 3.2, .032, { type: 'triangle', lp: 1100, bus, at: .35, rv: .4 }); } else { for (const m of ch.slice(1)) this.tone(hz(m + 12), t, .26, party ? .060 : .042, { type: 'triangle', lp: 2200, bus, rv: .15 }); }
      if (party || M === 'morning' && lap % 2) for (const k of party ? [0, .5] : [0]) this.noise(t + k * sp, .05, k ? .030 : .055, { type: 'bandpass', f: 7000, q: 6, bus }); if (party && in3 === 0) this.tone(110, t, .16, .22, { to: 50, bus });
      this.beat++; this.next += sp;
    }
  }
}
