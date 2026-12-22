// 音も規則で決まる：もの自身の素材（木・ガラス・金属・布）× いま持っている性質。
const PENTA = [0, 2, 4, 7, 9];
const st = n => Math.pow(2, n / 12);
export const scale = i => { const o = Math.floor(i / 5); return PENTA[((i % 5) + 5) % 5] + o * 12; };
const ROOT = 261.63;
const CHORDS = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]];
const TUNE = [4, 7, 9, 7, 12, null, 9, null, 7, 4, 7, null, 2, null, 4, null, 0, 4, 7, 9, 12, null, 14, null, 12, 9, 7, null, 9, null, 7, null];
export class Sound {
  constructor() { this.ok = false; this.bpm = 88; this.step = 0; this.next = 0; this.t0 = 0; this.vtime = 0; this.bub = 0; this.stirL = 0; this.n = 0; }
  unlock() {
    if (!this.c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = (this.c = new A());
      this.out = c.createGain(); this.out.gain.value = 0.0001; this.out.gain.exponentialRampToValueAtTime(0.8, c.currentTime + 1.2);
      const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = 0.004; cp.release.value = 0.2; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9500; this.out.connect(lp); lp.connect(cp); cp.connect(c.destination);
      // 台所らしい、やわらかい響き
      const len = c.sampleRate * 1.9, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < len; i++) { const x = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); y += (x - y) * (0.55 - 0.4 * (i / len)); d[i] = y; } }
      this.rv = c.createConvolver(); this.rv.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.55; this.rv.connect(rg); rg.connect(this.out);
      const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.nb = nb;
      this.music = c.createGain(); this.music.gain.value = 1.15; this.music.connect(this.out); this.music.connect(this.rv);
      // かきまぜる水音（鳴りっぱなしで、音量と明るさだけ動かす）
      const s = c.createBufferSource(); s.buffer = nb; s.loop = true; this.sf = c.createBiquadFilter(); this.sf.type = 'bandpass'; this.sf.frequency.value = 500; this.sf.Q.value = 1.3; this.sg = c.createGain(); this.sg.gain.value = 0; s.connect(this.sf); this.sf.connect(this.sg); this.sg.connect(this.out); s.start();
      this.next = c.currentTime + 0.1; this.ok = true;
    }
    if (this.c.state !== 'running') this.c.resume().catch(() => {});
  }
  get now() { return this.c.currentTime; }
  // 基本の音色。part = 倍音の並び
  tone(f, t, o = {}) {
    if (!this.ok || this.n > 46) return; const c = this.c, { type = 'sine', a = 0.004, d = 0.4, g = 0.2, gl = 0, wob = 0, lp = 0, rv = 0.35, bus = this.out, vr = 7 } = o; f = Math.min(5200, Math.max(38, f));
    const os = c.createOscillator(), ga = c.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (gl) os.frequency.exponentialRampToValueAtTime(Math.max(30, f * st(gl * 12)), t + d * 0.7);
    ga.gain.setValueAtTime(0.0001, t); ga.gain.linearRampToValueAtTime(g, t + a); ga.gain.exponentialRampToValueAtTime(0.0001, t + a + d); let nd = os;
    if (wob > 0.02) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.setValueAtTime(vr * 1.6, t); l.frequency.linearRampToValueAtTime(vr * 0.7, t + d); lg.gain.setValueAtTime(f * wob * 0.16, t); lg.gain.exponentialRampToValueAtTime(f * wob * 0.01 + 0.01, t + d); l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + a + d + 0.05); }
    if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; q.Q.value = 0.8; os.connect(q); nd = q; }
    nd.connect(ga); ga.connect(bus); if (rv) { const r = c.createGain(); r.gain.value = rv; ga.connect(r); r.connect(this.rv); } os.start(t); os.stop(t + a + d + 0.05); this.n++; os.onended = () => { this.n--; };
  }
  noise(t, o = {}) {
    if (!this.ok || this.n > 46) return; const c = this.c, { f = 900, f2 = f, q = 1, d = 0.2, g = 0.15, a = 0.004, type = 'bandpass', rv = 0.2 } = o; const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + d); const ga = c.createGain(); ga.gain.setValueAtTime(0.0001, t); ga.gain.linearRampToValueAtTime(g, t + a); ga.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(b); b.connect(ga); ga.connect(this.out); if (rv) { const r = c.createGain(); r.gain.value = rv; ga.connect(r); r.connect(this.rv); } s.start(t, Math.random()); s.stop(t + a + d + 0.05); this.n++; s.onended = () => { this.n--; };
  }
  // 「もの」の声：素材の倍音に、性質がそのまま効く
  voice(mat, note, V, g = 0.22, t = 0, bus) {
    if (!this.ok) return; t = t || this.now + 0.002; const f = ROOT * st(note) * V.pitch, L = V.len, lp = V.muffle > 0.05 ? 500 + 5200 * Math.pow(1 - V.muffle, 2) : 0, o = { gl: V.gliss * 0.9, wob: V.wob, lp, bus };
    const M = { wood: [['triangle', 1, 1, 0.22], ['sine', 2.76, 0.28, 0.08]], metal: [['sine', 1, 0.8, 0.9], ['sine', 2.76, 0.3, 0.5], ['sine', 5.4, 0.12, 0.25]], glass: [['sine', 2, 0.7, 0.7], ['sine', 4.02, 0.25, 0.4], ['sine', 1, 0.35, 0.3]], soft: [['sine', 1, 0.9, 0.3], ['triangle', 2, 0.18, 0.18]], cloth: [['sine', 1, 0.8, 0.24], ['sine', 1.5, 0.2, 0.15]] }[mat] || [['sine', 1, 1, 0.3]];
    for (const [ty, m, a, d] of M) this.tone(f * m, t, { ...o, type: ty, g: g * a, d: d * L });
    if (V.ring > 0.08) { this.tone(f * 3.01, t, { ...o, g: g * 0.35 * V.ring, d: 0.9 }); this.tone(f * 5.43, t + 0.015, { ...o, g: g * 0.18 * V.ring, d: 0.7 }); }
    if (V.shimmer > 0.08) for (let i = 0; i < 4; i++) this.tone(ROOT * 4 * st(scale(i * 2 + (note > 0 ? 1 : 0))), t + 0.05 + i * 0.055, { g: 0.05 * V.shimmer, d: 0.7, rv: 0.8 });
    if (V.thud > 0.08) { this.tone(78, t, { g: 0.5 * V.thud, d: 0.3, gl: -0.6 }); this.noise(t, { f: 180, f2: 70, d: 0.2, g: 0.3 * V.thud, type: 'lowpass' }); }
    if (V.hot > 0.1) this.noise(t + 0.02, { f: 2600, f2: 5200, d: 0.35, g: 0.05 * V.hot, q: 0.7 });
    if (V.alive > 0.1) this.chirp(note, V, g * 0.8 * V.alive, t + 0.06);
  }
  // いのちの声：「ぴゃ」「むにゃ」
  chirp(note, V, g, t) {
    if (!this.ok || this.n > 40) return; const c = this.c, f = Math.min(1100, Math.max(170, 420 * st(note * 0.35) * V.pitch)), o = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), ga = c.createGain(), d = 0.17 * V.len; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.85, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + d * 0.45); o.frequency.linearRampToValueAtTime(f * (0.95 + V.gliss * 0.5), t + d); b.type = 'bandpass'; b.Q.value = 3; b.frequency.setValueAtTime(500, t); b.frequency.linearRampToValueAtTime(1300, t + d * 0.5); b.frequency.linearRampToValueAtTime(700, t + d); b2.type = 'lowpass'; b2.frequency.value = 2400 * (1 - V.muffle * 0.6);
    ga.gain.setValueAtTime(0.0001, t); ga.gain.linearRampToValueAtTime(g, t + 0.03); ga.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05); o.connect(b); b.connect(b2); b2.connect(ga); ga.connect(this.out); const r = c.createGain(); r.gain.value = 0.3; ga.connect(r); r.connect(this.rv); o.start(t); o.stop(t + d + 0.1); this.n++; o.onended = () => { this.n--; };
  }
  plop(note, D, big = 1) { // なべに落ちる音：とろみが低く長く、軽さが上がり調子にする
    if (!this.ok) return; const t = this.now, v = Math.min(1, D.visc); this.tone(300 * st(note * 0.4) * D.voice.pitch * (1 - 0.35 * v), t, { d: 0.16 + 0.25 * v, g: 0.34 * big, gl: 0.7 - 0.5 * v }); this.noise(t, { f: 1300 * (1 - 0.6 * v), f2: 420, d: 0.22 + 0.2 * v, g: 0.13 * big, q: 0.8 }); this.voice('metal', note + 12, D.voice, 0.13, t + 0.1);
  }
  splash(D, notes) { // かかった音：しぶき＋その薬だけの小さなメロディ
    if (!this.ok) return; const t = this.now, v = Math.min(1, D.visc); this.noise(t, { f: 1700 * (1 - 0.6 * v), f2: 380, d: 0.28 + 0.3 * v, g: 0.2, q: 0.7 });
    const n = [...new Set(notes)].slice(-5); n.forEach((k, i) => this.tone(ROOT * 2 * st(k), t + 0.09 + i * 0.085 * (1 + 0.5 * v), { type: 'triangle', g: 0.13, d: 0.55 * D.voice.len, wob: D.voice.wob * 0.7, gl: D.voice.gliss * 0.3, lp: D.voice.muffle > 0.1 ? 2600 : 0, rv: 0.6 }));
  }
  bubble(D) { // 泡の音：大きい泡は低く、小さい泡は高く、とろみでゆっくり「ぼこっ」
    if (!this.ok) return; const v = Math.min(1, D.visc), f = (330 + Math.random() * 420) * Math.pow(D.scale, -1.4) * (1 - 0.55 * v) * (1 - 0.4 * D.down) * (1 + 0.3 * D.up); this.tone(f, this.now, { d: 0.07 + 0.14 * v, g: 0.045 + 0.05 * v, gl: 0.8 - 0.3 * v, rv: 0.2 }); if (D.song > 0.1) this.tone(ROOT * 2 * st(scale((Math.random() * 9) | 0)), this.now + 0.03, { g: 0.07 * D.song, d: 0.6, rv: 0.6 });
  }
  stir(sp, D) { if (!this.ok) return; const v = Math.min(1, D.visc), k = Math.min(1, sp); this.sg.gain.setTargetAtTime(k * (0.085 - 0.03 * v), this.now, 0.08); this.sf.frequency.setTargetAtTime((380 + 900 * k) * (1 - 0.6 * v) * (1 + 0.35 * D.up), this.now, 0.1); }
  pour() { if (this.ok) for (let i = 0; i < 7; i++) this.tone(500 + Math.random() * 500, this.now + i * 0.13, { d: 0.1, g: 0.05, gl: 0.6 }); }
  whoosh(up = 0) { if (this.ok) this.noise(this.now, { f: 500, f2: 1300 + up * 1200, d: 0.24, g: 0.05, q: 1.2, a: 0.06 }); }
  tick(k) { if (this.ok) this.tone(k ? 1500 : 1180, this.now, { d: 0.03, g: 0.018, rv: 0.1 }); }
  beatPos(vt) { return vt * (this.bpm / 60); }
  // 静かなオルゴール。歌う「もの」が増えると合奏になる
  tickMusic(singers, night) {
    if (!this.ok || this.c.state !== 'running') return; const sp = 60 / this.bpm / 2; if (this.next < this.now - 0.5) this.next = this.now + 0.05;
    while (this.next < this.now + 0.14) {
      const s = this.step++, t = this.next; this.next += sp; const bar = Math.floor(s / 16) % 4, ch = CHORDS[bar], i16 = s % 16, soft = 0.8 - 0.25 * night;
      if (i16 === 0) for (const n of ch.slice(0, 3)) this.tone(ROOT * 0.5 * st(n), t, { a: 0.7, d: 60 / this.bpm * 7.5, g: 0.05 * soft, type: 'triangle', lp: 700, bus: this.music, rv: 0 });
      if (i16 % 4 === 0) this.tone(ROOT * 0.25 * st(ch[i16 % 8 ? 2 : 0]), t, { d: 0.7, g: 0.10 * soft, bus: this.music, rv: 0 });
      const n = TUNE[s % 32], rest = Math.floor(s / 32) % 3 === 2; if (n !== null && !rest) { this.tone(ROOT * 2 * st(n), t, { d: 0.9, g: 0.06 * soft, bus: this.music, rv: 0 }); this.tone(ROOT * 8 * st(n), t, { d: 0.22, g: 0.010 * soft, bus: this.music, rv: 0 }); } else if (rest && i16 % 3 === 0) this.tone(ROOT * 2 * st(ch[(s * 5) % 4]), t, { d: 0.8, g: 0.035 * soft, bus: this.music, rv: 0 });
    }
  }
  sing(mat, base, V, beat, id, g) { // 歌：和音の中の自分の音を、自分のリズムで
    if (!this.ok) return; const ch = CHORDS[Math.floor(this.step / 16) % 4], n = ch[(id * 2 + beat * (1 + (id % 3))) % 4] + 12 * (((id % 3) - 0) - (V.pitch < 0.8 ? 1 : 0)); if ((beat + id) % (id % 2 ? 2 : 1) === 0 || beat % 4 === 0) this.voice(mat, n, { ...V, thud: 0, alive: V.alive * 0.3 }, g);
  }
}
