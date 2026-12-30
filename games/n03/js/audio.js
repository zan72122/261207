'use strict';
// ───────────────────────── 18. 音（すべてその場で合成・やさしい音だけ） ─────────────────────────
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const Snd = {
  ctx: null, ready: false, step: 0, next: 0, layer: 0, party: false,
  start() { // 最初にさわった時に始まる
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC({ latencyHint: 'interactive' });
    const out = this.master = c.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(.8, c.currentTime + 1.2);
    const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 5200; soft.Q.value = .3; // 鋭い高音を丸める
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.knee.value = 14; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .22; out.connect(soft); soft.connect(lim); lim.connect(c.destination);
    const len = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const t = i / len; lp += ((Math.random() * 2 - 1) - lp) * lerp(.5, .08, t); d[i] = lp * Math.pow(1 - t, 2.6) * (i < 300 ? i / 300 : 1); } }
    const rv = this.rev = c.createConvolver(); rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .85; rv.connect(rg); rg.connect(out);
    this.mus = c.createGain(); this.mus.gain.value = .8; this.mus.connect(out); const ms = c.createGain(); ms.gain.value = .38; this.mus.connect(ms); ms.connect(rv);
    this.sfx = c.createGain(); this.sfx.gain.value = .9; this.sfx.connect(out); const ss = c.createGain(); ss.gain.value = .3; this.sfx.connect(ss); ss.connect(rv);
    const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.sfx); s.start(); return { b, g }; };
    this.windN = loop('lowpass', 420, .4);
    this.next = c.currentTime + .35; this.step = 0; this.ready = true; if (c.state !== 'running') c.resume().catch(() => {});
  },
  get t() { return this.ctx.currentTime; },
  tone(f, t, o = {}) { // 丸い鐘・木琴のような音
    if (!this.ready) return; const c = this.ctx, g = c.createGain(), v = o.v ?? .1, d = o.d ?? .6, a = o.a ?? .006; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(o.out || this.sfx);
    const mk = (type, m, vv, dd) => { const s = c.createOscillator(), q = c.createGain(); s.type = type; s.frequency.setValueAtTime(f * m, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to * m, t + (o.gl ?? d * .7)); q.gain.setValueAtTime(vv, t); if (dd) q.gain.exponentialRampToValueAtTime(.0001, t + dd); s.connect(q); q.connect(g); s.start(t); s.stop(t + a + d + .05); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + a + d + .05); } };
    mk(o.type || 'sine', 1, 1); if (o.bell) { mk('sine', 2, .22, d * .5); mk('sine', 3.98, .10, .11); }
  },
  hiss(t, f0, f1, d, v, q = 1) { if (!this.ready) return; const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); s.connect(b); b.connect(g); g.connect(this.sfx); s.start(t, Math.random()); s.stop(t + d + .02); },
  // ── できごとの音 ──（段の音は ドレミファソラシド…と 1つずつ高くなる）
  note(i, v = .09, dt = 0, d = 1.2) { if (this.ready) this.tone(mtof(LNOTE[clamp(i, 0, LNOTE.length - 1)]), this.t + dt, { bell: 1, d, v }); },
  catchPuff(n) { if (!this.ready) return; const t = this.t; this.hiss(t, 420, 700, .16, .06, .7); this.tone(mtof(PENTA[Math.min(n, PENTA.length - 1)]), t, { bell: 1, d: .7, v: .06 }); },
  plop(n) { if (!this.ready) return; const t = this.t; this.tone(300 + n * 18, t, { to: 170 + n * 10, d: .16, v: .09, gl: .1 }); this.hiss(t, 500, 300, .18, .05, .6); },
  readyDing() { if (!this.ready) return; const t = this.t; [77, 81, 84].forEach((m, i) => this.tone(mtof(m), t + i * .09, { bell: 1, d: .9, v: .055 })); },
  whisk1() { if (this.ready) this.hiss(this.t, 900, 1300, .1, .022, 1.2); },
  toss() { if (!this.ready) return; const t = this.t; this.hiss(t, 320, 760, .42, .07, .7); this.tone(210, t, { to: 420, d: .4, gl: .34, v: .05 }); },
  land(i) { if (!this.ready) return; const t = this.t; this.tone(150, t, { to: 82, d: .26, v: .15, gl: .14 }); this.hiss(t, 420, 200, .3, .10, .5); this.note(i, .11, .01, 1.6); if (i >= 2) this.note(i - 2, .05, .03, 1.4); if (i >= 4) this.note(i - 4, .04, .05, 1.4); },
  deco(i) { if (!this.ready) return; const t = this.t; this.tone(420, t, { to: 300, d: .08, v: .05, gl: .05 }); this.note(i, .075, .02, .9); },
  pop(k = 0) { if (this.ready) this.tone(380 + k * 40, this.t, { to: 560 + k * 40, d: .12, v: .05, gl: .08 }); },
  boing() { if (this.ready) this.tone(260, this.t, { to: 380, d: .3, v: .08, gl: .1, vib: [15, 18] }); },
  notice(k) { if (!this.ready) return; const t = this.t; [72, 77, 79, 81, 84].slice(0, 2 + (k > 1) + (k > 3)).forEach((m, i) => this.tone(mtof(m + 12), t + i * .11, { d: 1.3, v: .026 })); },
  star() { if (!this.ready) return; const t = this.t; [65, 69, 72, 77, 81].forEach((m, i) => this.tone(mtof(m), t + i * .06, { bell: 1, d: 1.8, v: .08 })); this.tone(130, t, { to: 78, d: .3, v: .12, gl: .15 }); },
  fly() { if (!this.ready) return; const t = this.t; this.tone(360, t, { to: 880, d: 1.1, gl: 1, v: .045, a: .05, vib: [7, 9] }); this.hiss(t, 400, 900, 1.1, .05, .6); },
  river(d) { if (!this.ready) return; const t = this.t, S = [53, 57, 60, 65, 69, 72, 77, 81, 84, 81, 77, 72]; for (let i = 0; i < 24; i++) this.tone(mtof(S[i % 12]), t + i * d / 24, { bell: 1, d: 1.5, v: .042 }); this.hiss(t, 260, 620, d, .06, .4); },
  cream(i) { if (!this.ready) return; const t = this.t; this.note(i, .10, 0, 2); this.note(Math.max(0, i - 2), .05, .04, 1.8); this.tone(mtof(LNOTE[i]) / 2, t, { to: mtof(LNOTE[i]) / 2.4, d: .8, gl: .7, v: .045, a: .06, vib: [5, 4] }); this.hiss(t, 380, 220, .7, .05, .5); },
  munch(k) { if (!this.ready) return; const t = this.t; this.tone(230 + k * 25, t, { to: 170, d: .09, v: .06, type: 'triangle', gl: .06 }); this.tone(260 + k * 25, t + .13, { to: 190, d: .09, v: .05, type: 'triangle', gl: .06 }); this.hiss(t, 600, 420, .12, .03, .8); },
  poof() { if (this.ready) { this.hiss(this.t, 500, 260, .4, .07, .6); this.tone(mtof(pick([77, 79, 81, 84])), this.t + .02, { d: .8, v: .035 }); } },
  voice(kind, pitch = 1, vol = 1) { // どうぶつの小さな声（ことばではない）
    if (!this.ready) return; const t = this.t, T = (f, to, d, at = 0, v = .07, type = 'triangle', gl) => this.tone(f * pitch, t + at, { to: to * pitch, d, v: v * vol, type, gl: gl ?? d * .6, a: .02, vib: [6.5, 5 * pitch] });
    switch (kind) {
      case 'piyo': T(900, 1250, .12, 0, .045, 'sine'); T(880, 1200, .13, .17, .045, 'sine'); break; case 'nya': T(420, 620, .16, 0, .06); T(620, 430, .26, .13, .055); break; case 'wan': T(300, 420, .1, 0, .08); T(330, 440, .11, .19, .08); break;
      case 'gao': T(180, 260, .22, 0, .09); T(260, 190, .3, .18, .08); break; case 'bo': T(230, 300, .16, 0, .08); T(270, 330, .18, .2, .07); break; case 'bu': T(210, 250, .1, 0, .08); T(230, 280, .12, .14, .08); break; case 'mee': this.tone(400 * pitch, t, { to: 370 * pitch, d: .5, v: .06 * vol, type: 'triangle', a: .03, vib: [11, 24] }); break;
      case 'kero': for (let i = 0; i < 4; i++) T(300 + i * 30, 380 + i * 30, .06, i * .075, .065); break; case 'pon': T(260, 200, .14, 0, .1, 'sine'); T(300, 230, .16, .18, .1, 'sine'); break; case 'kon': T(480, 640, .11, 0, .06); T(520, 700, .13, .17, .06); break; case 'chu': T(820, 1050, .08, 0, .04, 'sine'); T(900, 1150, .08, .11, .04, 'sine'); T(860, 1200, .1, .22, .04, 'sine'); break;
      case 'kira': [79, 84, 88].forEach((m, i) => this.tone(mtof(m), t + i * .08, { bell: 1, d: .7, v: .05 * vol })); T(500, 700, .2, .02, .04); break; case 'pao': T(300, 520, .22, 0, .07); T(520, 460, .34, .18, .06); break; default: T(520, 760, .13, 0, .055); T(640, 860, .14, .16, .05);
    } },
  // ── 第2次で ふえた音 ──
  chord() { return (this.ch || [41, 65, 69, 72]).slice(1); },
  box(li, k, v = .04) { // オルゴール：段が高いほど 高い音。いま流れている 和音の音だけを つかう
    if (!this.ready) return false; const t = Math.max(this.t, (this.boxT ?? -1) + .085); if (t - this.t > .3) return false; this.boxT = t; /* 重なったら すこしずつ ずらして ポロロンと鳴らす */ const c = this.chord(), m = c[li % 3] + 12 * Math.floor(li / 3) - (li > 8 ? 12 : 0); this.tone(mtof(m), t, { d: .9, v, a: .003 }); this.tone(mtof(m) * 2, t, { d: .28, v: v * .28 }); if (k % 3 === 0) this.tone(mtof(m) * 3, t, { d: .1, v: v * .12 }); return true;
  },
  ask() { if (!this.ready) return; const t = this.t; [72, 77, 76].forEach((m, i) => this.tone(mtof(m), t + i * .13, { d: .55, v: .05, a: .012 })); },
  yes(i = 0) { if (!this.ready) return; const t = this.t; [69 + i * 3, 72 + i * 2, 77 + i * 2].forEach((m, k) => this.tone(mtof(m), t + k * .07, { bell: 1, d: .9, v: .055 })); },
  thanks() { if (!this.ready) return; const t = this.t; [65, 69, 72, 77, 76, 77].forEach((m, i) => this.tone(mtof(m), t + [0, .1, .2, .32, .5, .62][i], { bell: 1, d: 1.2, v: .06 })); this.tone(mtof(53), t, { d: 1.1, v: .06, a: .01 }); },
  bloom(n) { if (!this.ready) return; const t = this.t; this.tone(mtof(PENTA[Math.abs(n) % 8]), t, { d: .7, v: .05, a: .02 }); this.hiss(t, 700, 500, .16, .025, .7); },
  wood(n) { if (!this.ready) return; const t = this.t; this.tone(330, t, { to: 300, d: .1, v: .07, gl: .05 }); this.tone(440, t + .09, { to: 410, d: .1, v: .05, gl: .05 }); },
  glass(n) { if (!this.ready) return; const t = this.t; [77, 81, 84, 89].slice(0, 2 + Math.min(2, n >> 1)).forEach((m, i) => this.tone(mtof(m), t + i * .05, { d: 1.1, v: .034 })); },
  wind(a) { if (this.ready && Math.abs(a - (this._w ?? 0)) > .03) { this._w = a; this.windN.g.gain.setTargetAtTime(a * .13, this.t, .5); this.windN.b.frequency.setTargetAtTime(260 + a * 420, this.t, .6); } },
  // ── 音楽：台所のオルゴール（4拍子）。段がふえるほど 楽器がふえていく ──
  tick() {
    if (!this.ready || this.ctx.state !== 'running') return; const c = this.ctx; if (this.next < c.currentTime - .4) this.next = c.currentTime + .08;
    while (this.next < c.currentTime + .22) { const s = this.step; this.beat(s, this.next); this.step++; const b = this.party ? .262 : .285; this.next += s % 2 ? b * .88 : b * 1.12; }
  },
  beat(s, t) {
    const CH = [[41, 65, 69, 72], [38, 65, 69, 74], [46, 65, 70, 74], [36, 64, 67, 72], [41, 65, 69, 72], [45, 64, 69, 72], [43, 65, 70, 74], [41, 65, 69, 72], [46, 65, 70, 74], [45, 65, 69, 72], [43, 62, 67, 70], [36, 64, 67, 70], [41, 65, 69, 72], [38, 65, 69, 74], [43, 62, 70, 74], [41, 65, 69, 72]];
    const bar = Math.floor(s / 8) % 16, i = s % 8, ch = this.ch = CH[bar], n = this.layer, P = this.party, M = this.mus, pz = (m, v, d = .28) => this.tone(mtof(m), t, { d, v, out: M, type: 'triangle', a: .004 });
    if (i === 0) this.tone(mtof(ch[0]), t, { d: .7, v: .09, out: M, a: .01 }); if (i === 4 && (n > 0 || P)) this.tone(mtof(ch[0] + (bar % 2 ? 7 : 12)), t, { d: .5, v: .055, out: M, a: .01 });
    if ((i === 2 || i === 6) && (P || n >= 1 || bar % 2 === 0)) for (let k = 1; k < 4; k++) pz(ch[k], .018);
    if (i === 0 && bar % 2 === 0) this.pad(ch, t, P ? .022 : .011 + n * .0008);
    const m = MEL[bar][i]; if (m) { const ord = MELORD[bar * 8 + i]; if (P || ord < 7 + n * 6) { this.tone(mtof(m), t, { bell: 1, d: 1.1, v: .056, out: M }); if (P) this.tone(mtof(m + 12), t + .01, { d: .8, v: .012, out: M }); } }
    if ((P || n >= 3) && i % 2 === 1) this.tone(mtof(ch[1 + ((s >> 1) % 3)] + 12), t, { d: .4, v: P ? .018 : .011, out: M }); if ((P || n >= 5) && (i === 3 || i === 7)) pz(ch[1 + (bar % 3)] + (i === 7 ? 12 : 0), .022, .18);
    if (P || n >= 6) { const c = this.ctx; if (i % 2 === 0) { const q = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); q.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = 2600; b.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i % 4 ? .012 : .007, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .09); q.connect(b); b.connect(g); g.connect(M); q.start(t, Math.random()); q.stop(t + .11); } }
  },
  pad(ch, t, v) { const c = this.ctx, d = 3.9, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 850; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.1); g.gain.linearRampToValueAtTime(0, t + d + .6); f.connect(g); g.connect(this.mus); for (const m of ch.slice(1)) for (const de of [-4, 5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = de; o.connect(f); o.start(t); o.stop(t + d + .7); } },
};
// 段の音：ファから はじまる ドレミファソラシド…
const LNOTE = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84], PENTA = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 84, 81];
const MEL = [[72, 0, 69, 0, 65, 0, 69, 0], [74, 0, 0, 69, 0, 0, 65, 0], [70, 0, 74, 0, 77, 0, 74, 0], [76, 0, 0, 74, 72, 0, 0, 0], [81, 0, 79, 77, 0, 72, 0, 0], [76, 0, 0, 72, 0, 0, 69, 0], [74, 0, 70, 0, 72, 0, 76, 0], [77, 0, 0, 0, 0, 0, 72, 0],
  [74, 0, 77, 0, 82, 0, 81, 0], [81, 0, 0, 77, 0, 0, 72, 0], [70, 0, 74, 0, 79, 0, 77, 0], [76, 0, 79, 0, 72, 0, 0, 0], [81, 0, 79, 77, 0, 72, 0, 69], [74, 0, 77, 0, 81, 0, 0, 0], [79, 0, 77, 0, 76, 0, 74, 0], [77, 0, 0, 0, 65, 0, 0, 0]];
const MELORD = (() => { const a = []; MEL.forEach((b, i) => b.forEach((m, j) => { if (m) a.push(i * 8 + j); })); const R = rng(6), o = {}, f = a.filter((k) => k % 8 === 0), r = a.filter((k) => k % 8 !== 0); const sh = (l) => l.map((v) => [R(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]); [...sh(f), ...sh(r)].forEach((k, i) => (o[k] = i)); return o; })();
document.addEventListener('visibilitychange', () => { if (!Snd.ctx) return; if (document.hidden) Snd.ctx.suspend().catch(() => {}); else Snd.ctx.resume().catch(() => {}); });
