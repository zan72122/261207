/* ============================================================
   5. 音（すべてその場で作る、まるい音だけ）
   ============================================================ */
const sfx = {
  ac: null,
  start() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let ac; try { ac = new AC(); } catch (e) { return; } this.ac = ac; ac.resume().catch(() => { });
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 6; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; const out = ac.createGain(); out.gain.value = .75; out.connect(lp); lp.connect(comp); comp.connect(ac.destination); this.out = out;
    const len = ac.sampleRate * 2.6 | 0, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { l += (Math.random() * 2 - 1 - l) * .35; d[i] = l * Math.pow(1 - i / len, 2.6); } }
    const cv = ac.createConvolver(); cv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .55; cv.connect(wet); wet.connect(out); this.rev = cv;
    const nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.nb = nb;
    const loop = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); return { b, g }; };
    this.sandN = loop('bandpass', 3000, .7); this.windN = loop('lowpass', 420, .3); this.rubN = loop('bandpass', 1100, .6);
  },
  ok() { return this.ac && this.ac.state === 'running'; },
  note(f, v = .1, dur = 1.6, type = 'sine', when = 0, bright = 0, pan = 0) {
    if (!this.ok()) return; const ac = this.ac, t = ac.currentTime + when, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + .05);
    if (bright) { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.frequency.value = f * 3.0; g2.gain.setValueAtTime(bright, t); g2.gain.exponentialRampToValueAtTime(.0001, t + dur * .35); o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur); }
    let e = g; if (ac.createStereoPanner && pan) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -.7, .7); g.connect(p); e = p; } e.connect(this.out); e.connect(this.rev);
  },
  puff(f0, f1, v, dur) { if (!this.ok()) return; const ac = this.ac, t = ac.currentTime, s = ac.createBufferSource(); s.buffer = this.nb; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .3); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(b); b.connect(g); g.connect(this.out); g.connect(this.rev); s.start(t, Math.random()); s.stop(t + dur + .05); },
  SC: [[0, 2, 4, 7, 9, 12, 14, 16], [0, 4, 5, 7, 11, 12, 16, 17], [0, 2, 3, 7, 8, 12, 14, 15], [0, 3, 5, 7, 10, 12, 15, 19]], RT: [523.25, 440, 392, 466.16],
  hz(q, i) { const s = this.SC[q], n = ((i % 8) + 8) % 8; return this.RT[q] * Math.pow(2, s[n] / 12 + Math.floor(i / 8)); },
  tap(q, x = 0) { this.note(this.hz(q, 2 + Math.random() * 6 | 0), .13, 1.8, 'sine', 0, .16, x); },
  chime(q) { for (let i = 0; i < 5; i++) this.note(this.hz(q, i + 1), .075, 2.4, 'sine', i * .11, .15, i * .2 - .4); },
  whoosh() { this.puff(260, 900, .07, .7); },
  drop(x = 0) { if (!this.ok()) return; const ac = this.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(980, t + .09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.10, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(g); g.connect(this.out); g.connect(this.rev); o.start(t); o.stop(t + .4); },
  soft() { this.puff(500, 220, .09, .35); this.note(150, .09, .3); },
  hop() { this.note(250, .035, .14); },
  step: 0, next: 0, mel: 3,
  // 季節ごとに音階と拍がかわるオルゴール。二度と同じ曲にはならない
  music(q) {
    if (!this.ok()) return; const t = this.ac.currentTime; const beat = [.40, .36, .46, .54][q]; if (this.next < t - 1) this.next = t + .1;
    while (this.next < t + .25) {
      const s = this.step++, w = this.next - t, b = s % 16;
      if (b % 8 === 0) { const r = [0, 3, 4, 2][(s >> 3) & 3]; const f = this.hz(q, r) / 4; this.note(f, .085, 4.2, 'triangle', w); this.note(f * 1.5, .035, 4.0, 'sine', w + .02); }
      if ((b % 2 === 0 && Math.random() < .72) || Math.random() < [.22, .26, .14, .08][q]) { this.mel = clamp(this.mel + [-2, -1, -1, 0, 1, 1, 2][Math.random() * 7 | 0], 0, 9); this.note(this.hz(q, this.mel), .042, [1.6, 1.3, 2.0, 2.8][q], 'sine', w, [.16, .10, .06, .22][q], Math.sin(s) * .5); }
      this.next += beat;
    }
  },
  update(q, flow, wind, rub) { if (!this.ok()) return; const t = this.ac.currentTime; this.sandN.g.gain.setTargetAtTime(clamp(flow, 0, 1.2) * .012, t, .15); this.windN.g.gain.setTargetAtTime(.02 + wind * .03, t, .6); this.rubN.g.gain.setTargetAtTime(rub * .03, t, .08); this.rubN.b.frequency.value = [1500, 1300, 2000, 800][q]; this.music(q); }
};
const wake = () => sfx.start();
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click']) window.addEventListener(e, wake, { passive: true });
document.addEventListener('visibilitychange', () => { if (sfx.ac) document.hidden ? sfx.ac.suspend().catch(() => { }) : sfx.ac.resume().catch(() => { }); });
