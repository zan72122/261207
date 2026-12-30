// 音はすべてその場で合成する（音声ファイルなし）
import { clamp, mix, rnd } from './util.js';
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const SC = [0, 2, 4, 5, 7, 9, 11];
export const deg = (d, base = 65) => base + SC[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7); // ヘ長調の音階（0=ファ）
const BPM = 116;
// 失敗の音を、成功の音と同じ大きさまで持ち上げる（tools/sound.mjs で実測して決めた）
const GAIN = { crack: 2.3, splat: 1.9, shock: 1.7, purun: 1.75, giggle: 2.5, henlaugh: 2, yolk: 1.9, up: 1.5, oops: 1.7, boing: 1.9, baa: 1.4, squeak: 1.3, pop: 1.6, ahh: 1.4, sizzle: 1.1, splash: 1.5, bubble: 1.4, blink: 1.8, flower: 1.4, tinycrack: 2, knock: 1.8, chirp: 1.4, cluck: 1.4, tap: 1.3, mofu: 1.8, huh: 1.5, mee: 1.7, atchi: 1.7, toot: 1.6, bah: 2, kusu: 1.8, step: 1.5, lay2: 1.3, place: 0.9, hatch: 1.4, roll: 2.6 };

export class Snd {
  constructor() { this.on = false; this.gk = 1; this.mode = 'calm'; this.tension = 0; this.choir = 0; this.party = 0; this.beat0 = 0; this.nxt = 0; this.step16 = 0; this.fake = 0; this.log = []; }
  init(ctx) {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} ctx = new AC({ latencyHint: 'interactive' }); }
    const c = (this.c = ctx), G = (v, to) => { const g = c.createGain(); g.gain.value = v; to && g.connect(to); return g; };
    const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = 0.004; cp.release.value = 0.16; const sh = c.createWaveShaper(), cv0 = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = ((i - 512) / 512) * 2, q = Math.abs(x); cv0[i] = Math.sign(x) * (q < 0.7 ? q : 0.7 + 0.27 * Math.tanh((q - 0.7) / 0.27)); } sh.curve = cv0; sh.connect(c.destination); const out = G(0.45, sh); cp.connect(out); this.master = cp;
    this.fx = G(0.95, cp); this.mus = G(0.55, cp); this.mlp = c.createBiquadFilter(); this.mlp.type = 'lowpass'; this.mlp.frequency.value = 9000; this.mlp.connect(this.mus); this.m = this.mlp;
    const n = c.sampleRate * 1.3, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { const u = i / n; s += ((Math.random() * 2 - 1) - s) * (0.75 - 0.6 * u); d[i] = s * (1 - u) ** 3.2; } } const cv = c.createConvolver(); cv.buffer = ir; const rv = G(0.5, cp); cv.connect(rv); this.rev = G(1, cv); G(0.22, this.rev); this.fxr = G(0.2, this.rev); this.fx.connect(this.fxr); this.mr = G(0.28, this.rev); this.mlp.connect(this.mr);
    const nb = (this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // つまびく弦（ピチカート）
    { const f = 220, L = Math.round(c.sampleRate / f), b = (this.kb = c.createBuffer(1, c.sampleRate * 0.9, c.sampleRate)), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { if (i < L) { p += ((Math.random() * 2 - 1) - p) * 0.55; d[i] = p; } else d[i] = 0.5 * (d[i - L] + d[i - L + (i > L ? -1 : 0)]) * 0.988; } this.kf = c.sampleRate / (L + 0.5); }
    this.on = true; this.beat0 = c.currentTime + 0.12; this.nxt = this.beat0; this.step16 = 0;
  }
  resume() { if (this.c && this.c.state !== 'running') this.c.resume().catch(() => {}); }
  get now() { return this.c ? this.c.currentTime : 0; }
  // ── 部品
  env(v, t, a, d, to) { const g = this.c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * this.gk, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to || this.fx); return g; }
  osc(type, f, t, dur, to, f2, curve = 1) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f), t); if (f2) curve ? o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur) : o.frequency.linearRampToValueAtTime(f2, t + dur); o.connect(to); o.start(t); o.stop(t + dur + 0.05); return o; }
  noise(t, dur, v, type, f, q = 1, f2, a = 0.002, to) { const s = this.c.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = this.c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; s.connect(b); b.connect(this.env(v, t, a, dur, to)); s.start(t, Math.random() * 1.5); s.stop(t + dur + a + 0.05); }
  // ── 楽器
  kalimba(m, t, v, to) { const f = mtof(m); this.osc('sine', f, t, 0.9, this.env(v, t, 0.003, 0.85, to)); this.osc('sine', f * 2.01, t, 0.3, this.env(v * 0.22, t, 0.002, 0.28, to)); this.osc('sine', f * 5.4, t, 0.07, this.env(v * 0.14, t, 0.001, 0.06, to)); }
  glock(m, t, v, to) { const f = mtof(m); this.osc('sine', f, t, 1.3, this.env(v, t, 0.002, 1.2, to)); this.osc('sine', f * 2.76, t, 0.5, this.env(v * 0.3, t, 0.001, 0.4, to)); this.osc('sine', f * 5.4, t, 0.15, this.env(v * 0.14, t, 0.001, 0.12, to)); }
  pizz(m, t, v, to) { const s = this.c.createBufferSource(); s.buffer = this.kb; s.playbackRate.value = mtof(m) / this.kf; const g = this.env(v * 1.5, t, 0.002, 0.45, to); s.connect(g); s.start(t); s.stop(t + 0.6); }
  tuba(m, t, d, v, to) { const f = mtof(m), g = this.env(v, t, 0.03, d, to), l = this.c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(f * 7, t); l.frequency.exponentialRampToValueAtTime(f * 2.2, t + d); l.connect(g); this.osc('sawtooth', f, t, d, l); this.osc('triangle', f, t, d, l); }
  // 声：母音のかたちを2つの山で作る
  voice(t, dur, f0, f1, v, vow = 'a', o = {}) { v *= this.gk; const F = { a: [850, 1450], o: [480, 900], u: [330, 800], i: [330, 2500], e: [520, 2000] }[vow], k = o.size || 1.25, c = this.c, s = c.createOscillator(); s.type = o.type || 'sawtooth'; s.frequency.setValueAtTime(f0, t); if (o.mid) s.frequency.linearRampToValueAtTime(o.mid, t + dur * 0.45); s.frequency.linearRampToValueAtTime(f1, t + dur); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vr || 7; lg.gain.value = f0 * o.vib; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + dur + 0.1); } const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + Math.min(0.03, dur * 0.2)); e.gain.setValueAtTime(v * 0.85, t + dur * 0.65); e.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04); e.connect(o.to || this.fx); F.forEach((q, i) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(q * k, t); if (o.vow2) b.frequency.linearRampToValueAtTime({ a: [850, 1450], o: [480, 900], u: [330, 800], i: [330, 2500], e: [520, 2000] }[o.vow2][i] * k, t + dur * 0.7); const g = c.createGain(); g.gain.value = i ? 0.8 : 1.3; s.connect(b); b.connect(g); g.connect(e); }); s.start(t); s.stop(t + dur + 0.1); }
  // ── 効果音
  play(n, ...a) { this.log.push(n); if (this.log.length > 60) this.log.shift(); if (this.on && this.c.state === 'running') this.at(n, this.now + 0.005, ...a); }
  at(n, t, ...a) { this.gk = GAIN[n] || 1; this['s_' + n](t, ...a); this.gk = 1; }
  s_pick(t) { this.osc('sine', 420, t, 0.12, this.env(0.22, t, 0.005, 0.12), 760); this.noise(t, 0.06, 0.05, 'bandpass', 2500, 2); }
  s_tick(t, l) { const f = 900 + 900 * l; this.osc('triangle', f, t, 0.04, this.env(0.05 + 0.16 * l, t, 0.001, 0.045), f * 0.8); this.noise(t, 0.02, 0.05 + 0.08 * l, 'bandpass', 3200, 4); }
  s_oops(t) { this.voice(t, 0.34, 560, 900, 0.2, 'a', { mid: 980, size: 1.5 }); this.osc('sine', 1500, t, 0.55, this.env(0.12, t, 0.02, 0.5), 560); }
  s_crack(t, hard = 1) { for (let i = 0; i < 4 + hard * 5; i++) { const q = t + (i ? rnd(0.13) * rnd() : 0); this.noise(q, 0.018, 0.5 - i * 0.03, 'bandpass', rnd(2200, 6500), 2.5); } this.osc('triangle', 1900, t, 0.03, this.env(0.35, t, 0.001, 0.035), 500); this.osc('sine', 210, t, 0.12, this.env(0.5 * hard, t, 0.002, 0.13), 70); }
  s_tinycrack(t) { for (let i = 0; i < 3; i++) this.noise(t + i * 0.035 + rnd(0.01), 0.014, 0.35, 'bandpass', rnd(3000, 6000), 3); }
  s_splat(t, k = 1) { this.noise(t, 0.22, 0.5 * k, 'lowpass', 2400, 1.5, 260); this.osc('sine', 330, t, 0.16, this.env(0.5 * k, t, 0.004, 0.17), 88); this.osc('sine', 700, t + 0.05, 0.1, this.env(0.16, t + 0.05, 0.005, 0.1), 1300); for (let i = 0; i < 5; i++) { const q = t + 0.08 + rnd(0.28); this.osc('sine', rnd(500, 900), q, 0.05, this.env(0.09, q, 0.003, 0.05), rnd(1000, 1700)); } }
  s_up(t, d = 0.6) { this.osc('sine', 420, t, d, this.env(0.16, t, 0.03, d), 1650); this.osc('sine', 424, t, d, this.env(0.08, t, 0.03, d), 1670); }
  s_down(t, d = 0.5) { this.osc('sine', 1600, t, d, this.env(0.15, t, 0.03, d), 380); }
  s_purun(t, p = 1) { const o = this.c.createOscillator(), l = this.c.createOscillator(), lg = this.c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190 * p, t); o.frequency.exponentialRampToValueAtTime(420 * p, t + 0.16); o.frequency.exponentialRampToValueAtTime(330 * p, t + 0.7); l.frequency.setValueAtTime(17, t); l.frequency.linearRampToValueAtTime(9, t + 0.7); lg.gain.setValueAtTime(95 * p, t); lg.gain.exponentialRampToValueAtTime(4, t + 0.7); l.connect(lg); lg.connect(o.frequency); o.connect(this.env(0.36, t, 0.008, 0.72)); o.start(t); l.start(t); o.stop(t + 0.8); l.stop(t + 0.8); }
  s_blink(t) { this.osc('square', 1500, t, 0.03, this.env(0.05, t, 0.001, 0.03), 1900); this.osc('square', 1500, t + 0.17, 0.03, this.env(0.05, t + 0.17, 0.001, 0.03), 1900); }
  s_boing(t, p = 1) { const o = this.c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(150 * p, t); o.frequency.exponentialRampToValueAtTime(620 * p, t + 0.26); const l = this.c.createOscillator(), g = this.c.createGain(); l.frequency.value = 26; g.gain.setValueAtTime(60, t); g.gain.linearRampToValueAtTime(5, t + 0.35); l.connect(g); g.connect(o.frequency); o.connect(this.env(0.4, t, 0.004, 0.36)); o.start(t); l.start(t); o.stop(t + 0.4); l.stop(t + 0.4); }
  s_yolk(t, d = 0, happy = 1) { const f = mtof(deg(d, 65)); this.voice(t, 0.13, f, f * 1.12, 0.26, 'u', { size: 1.5, vow2: 'i' }); this.voice(t + 0.15, 0.2, f * (happy ? 1.5 : 1.1), f * (happy ? 1.33 : 0.9), 0.26, 'u', { size: 1.5, vow2: 'a' }); }
  s_giggle(t, p = 1) { for (let i = 0; i < 6; i++) this.voice(t + i * 0.095, 0.07, (620 - i * 22 + (i % 2) * 70) * p, (540 - i * 20) * p, 0.2 * (1 - i * 0.1), 'a', { size: 1.55 }); }
  s_sizzle(t, d = 2.2) { this.noise(t, d, 0.16, 'highpass', 5200, 0.7, 7500, 0.12); this.noise(t, d * 0.7, 0.1, 'bandpass', 3300, 0.8, 2600, 0.05); for (let i = 0; i < 24; i++) { const q = t + rnd(d * 0.9); this.noise(q, 0.012, 0.16, 'bandpass', rnd(3500, 8000), 4); } }
  s_ahh(t) { this.voice(t, 0.9, 520, 330, 0.2, 'a', { mid: 560, size: 1.5, vib: 0.02 }); }
  s_splash(t, k = 1) { this.noise(t, 0.5 * k, 0.42 * k, 'bandpass', 900, 0.6, 3800, 0.012); this.noise(t + 0.06, 0.8, 0.13 * k, 'highpass', 3500, 0.5, 6000, 0.05); this.osc('sine', 190, t, 0.2, this.env(0.5 * k, t, 0.004, 0.2), 60); for (let i = 0; i < 9; i++) { const q = t + 0.1 + rnd(0.55), f = rnd(500, 1300); this.osc('sine', f, q, 0.06, this.env(0.09, q, 0.004, 0.07), f * 1.9); } }
  s_bubble(t) { for (let i = 0; i < 5; i++) { const q = t + i * 0.09 + rnd(0.03), f = 340 + i * 90; this.osc('sine', f, q, 0.07, this.env(0.16, q, 0.004, 0.08), f * 1.9); } }
  s_place(t, i = 0) { const n = [0, 2, 4, 7, 9, 11, 14][i % 7]; this.noise(t, 0.16, 0.13, 'lowpass', 1500, 0.8, 500); this.kalimba(deg(n, 65), t, 0.42); this.glock(deg(n + 7, 65), t + 0.07, 0.2); this.glock(deg(n + 9, 65), t + 0.16, 0.14); }
  s_catch(t) { [4, 7, 9, 11, 14].forEach((d, i) => this.glock(deg(d, 65), t + i * 0.05, 0.2)); this.osc('sine', 300, t, 0.14, this.env(0.3, t, 0.004, 0.15), 620); this.noise(t, 0.3, 0.08, 'highpass', 6000, 0.7); }
  s_swish(t, k = 1) { this.noise(t, 0.24, 0.12 * k, 'bandpass', 700, 1, 2600, 0.05); }
  s_pop(t, p = 1) { this.osc('sine', 260 * p, t, 0.09, this.env(0.42, t, 0.002, 0.1), 900 * p); this.noise(t, 0.03, 0.14, 'bandpass', 1800, 1.5); }
  s_flower(t, i = 0) { this.glock(deg(7 + (i % 6) * 2, 65), t, 0.07); }
  s_straw(t) { for (let i = 0; i < 5; i++) this.noise(t + i * 0.03, 0.05, 0.08, 'highpass', rnd(3000, 6000), 0.8); }
  s_cluck(t, n = 3) { for (let i = 0; i < n; i++) this.voice(t + i * 0.15, 0.075, 430 + rnd(60), 330, 0.22, 'o', { size: 1.15, vow2: 'a' }); }
  s_lay(t) { this.voice(t, 0.5, 300, 520, 0.16, 'u', { size: 1.1, vib: 0.05, vr: 22 }); this.osc('sine', 230, t + 0.6, 0.12, this.env(0.5, t + 0.6, 0.002, 0.13), 1100); }
  s_proud(t) { for (let i = 0; i < 3; i++) this.voice(t + i * 0.13, 0.08, 450, 380, 0.22, 'o', { size: 1.15, vow2: 'a' }); this.voice(t + 0.42, 0.42, 520, 560, 0.26, 'o', { mid: 860, size: 1.15, vow2: 'a' }); }
  s_shock(t) { for (let i = 0; i < 2; i++) this.voice(t + i * 0.1, 0.07, 480, 420, 0.24, 'o', { size: 1.15, vow2: 'e' }); this.voice(t + 0.2, 0.62, 640, 720, 0.34, 'e', { mid: 1220, size: 1.15, vow2: 'a', vib: 0.035, vr: 17 }); }
  s_henlaugh(t) { for (let i = 0; i < 6; i++) this.voice(t + i * 0.13, 0.085, 560 - i * 12 + (i % 2) * 90, 470, 0.22, 'o', { size: 1.15, vow2: 'a' }); }
  s_baa(t, p = 1) { this.voice(t, 0.7, 330 * p, 270 * p, 0.3, 'e', { mid: 355 * p, size: 0.95, vib: 0.05, vr: 9.5 }); }
  s_chirp(t, d = 0, v = 0.16) { const f = mtof(deg(d, 89)); this.osc('sine', f * 0.78, t, 0.06, this.env(v, t, 0.004, 0.07), f * 1.12); this.osc('sine', f * 1.12, t + 0.075, 0.07, this.env(v * 0.8, t + 0.075, 0.003, 0.075), f * 0.86); }
  s_peep(t) { this.osc('sine', 1900, t, 0.07, this.env(0.05, t, 0.01, 0.08), 2500); }
  s_knock(t, i = 0) { this.osc('triangle', 700 + i * 60, t, 0.05, this.env(0.3, t, 0.001, 0.055), 420); this.noise(t, 0.015, 0.2, 'bandpass', 2600, 3); }
  s_roll(t, d = 1.5) { for (let q = 0; q < d; q += 0.052) this.noise(t + q, 0.05, 0.05 + 0.16 * (q / d) ** 1.5, 'bandpass', 330 + 250 * (q / d), 1.2); }
  s_hatch(t, i = 0) { this.noise(t, 0.02, 0.3, 'bandpass', 4200, 2); this.osc('sine', 300, t, 0.08, this.env(0.3, t, 0.002, 0.09), 1000); this.glock(deg([7, 9, 11, 14, 16, 18, 21][i % 7], 65), t, 0.22); this.s_chirp(t + 0.12, i % 7, 0.13); }
  s_fan(t) { const N = [[0, 0], [0, 0.13], [0, 0.26], [4, 0.39], [2, 0.65], [4, 0.78], [7, 0.95]]; for (const [d, q] of N) { for (const e of [0, 2]) this.tuba(deg(d + e, 65), t + q, d === 7 ? 1.0 : 0.2, 0.17); this.glock(deg(d + 7, 65), t + q, 0.13); } this.noise(t + 0.95, 1.3, 0.13, 'highpass', 5500, 0.5); this.drum(t + 0.95, 'k', this.fx, 0.7); }
  s_flag(t) { [0, 4, 7, 9, 14].forEach((d, i) => this.glock(deg(d + 7, 65), t + i * 0.075, 0.17)); this.noise(t, 0.35, 0.07, 'bandpass', 1500, 1, 4500, 0.1); }
  s_squeak(t, d = 1.5) { const o = this.osc('sine', 1250, t, d, this.env(0.13, t, 0.05, d), 430); const l = this.c.createOscillator(), g = this.c.createGain(); l.frequency.setValueAtTime(23, t); l.frequency.linearRampToValueAtTime(8, t + d); g.gain.value = 55; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + d); }
  s_taiko(t) { for (const [q, v] of [[0, 0.8], [0.22, 0.5], [0.33, 0.9]]) { this.osc('sine', 150, t + q, 0.35, this.env(v * 0.8, t + q, 0.002, 0.38), 62); this.noise(t + q, 0.05, v * 0.25, 'lowpass', 1200, 1); } this.voice(t + 0.33, 0.35, 520, 700, 0.24, 'o', { mid: 760, size: 1.4 }); }
  s_firework(t, i = 0) { this.osc('sine', 700, t, 0.35, this.env(0.1, t, 0.02, 0.34), 1900); const q = t + 0.38; this.osc('sine', 130, q, 0.3, this.env(0.55, q, 0.002, 0.3), 45); this.noise(q, 0.7, 0.24, 'bandpass', 1800, 0.5, 600); for (let k = 0; k < 12; k++) this.noise(q + 0.12 + rnd(0.6), 0.015, 0.13, 'bandpass', rnd(4000, 8000), 4); this.glock(deg([7, 11, 14, 9, 16][i % 5], 65), q, 0.16); }
  s_warm(t) { [0, 4, 7].forEach((d, i) => this.voice(t + i * 0.02, 1.1, mtof(deg(d, 65)), mtof(deg(d, 65)), 0.07, 'u', { size: 1.1, vib: 0.008 })); }
  s_tap(t) { this.kalimba(deg(Math.floor(rnd(7)), 77), t, 0.14); }
  s_shimmer(t) { for (let i = 0; i < 9; i++) this.glock(deg(7 + i, 65), t + i * 0.055, 0.1); }
  // ── 寄り道の声と音
  s_mofu(t, k = 1) { this.noise(t, 0.2, 0.3 * k, 'lowpass', 700, 0.8, 220, 0.012); this.osc('sine', 170, t, 0.16, this.env(0.34 * k, t, 0.008, 0.17), 90); }
  s_huh(t, k = 1) { this.voice(t, 0.34, 300, 430, 0.26 * k, 'e', { size: 0.95, vib: 0.03, vr: 9 }); }
  s_mee(t, k = 1) { this.voice(t, 0.62, 760, 640, 0.3 * k, 'e', { mid: 830, size: 1.5, vib: 0.07, vr: 11 }); this.voice(t, 0.1, 620, 760, 0.16 * k, 'u', { size: 1.5 }); }
  s_atchi(t) { for (let i = 0; i < 8; i++) this.voice(t + i * 0.115, 0.075, (760 + (i % 2) * 130 + i * 14) * 1, 700 + (i % 2) * 90, 0.24, i % 2 ? 'i' : 'a', { size: 1.6 }); }
  s_step(t, i = 0) { this.osc('triangle', i ? 620 : 520, t, 0.035, this.env(0.17, t, 0.001, 0.04), 300); this.noise(t, 0.02, 0.09, 'bandpass', 1900, 2); }
  s_toot(t, k = 1) { for (const [q, d] of [[0, 0.14], [0.21, 0.6]]) { for (const [f, v] of [[deg(4, 65), 1], [deg(6, 65), 0.7], [deg(9, 65), 0.6]]) this.voice(t + q, d, mtof(f), mtof(f) * 0.985, 0.17 * v * k, 'o', { size: 1.2, type: 'square' }); this.noise(t + q, d, 0.05 * k, 'bandpass', 2400, 0.8, 1800, 0.02); } }
  s_lull(t) { [[0, 0], [4, 0.26], [7, 0.52], [4, 0.78], [2, 1.04], [4, 1.3], [9, 1.56], [7, 1.82]].forEach(([d, q]) => this.kalimba(deg(d, 65), t + q, 0.24)); for (const q of [0, 1.04]) this.voice(t + q, 0.95, mtof(deg(q ? 2 : 0, 65)), mtof(deg(q ? 2 : 0, 65)), 0.09, 'u', { size: 1.2, vib: 0.01 }); }
  s_strain(t, d = 1.25) { this.voice(t, d, 260, 470, 0.22, 'u', { size: 1.1, vib: 0.06, vr: 24 }); for (let q = 0; q < d; q += 0.075) { const v = 0.12 + 0.34 * (q / d) ** 1.6; this.osc('sine', 120 + 40 * (q / d), t + q, 0.08, this.env(v, t + q, 0.002, 0.09), 70); } }
  s_lay2(t, i = 0) { this.osc('sine', 260 + i * 70, t, 0.13, this.env(0.42, t, 0.002, 0.14), 1200 + i * 260); this.glock(deg([4, 7, 11][i % 3], 65), t + 0.08, 0.2); }
  s_kusu(t) { for (let i = 0; i < 4; i++) this.voice(t + i * 0.1, 0.05, 640 + (i % 2) * 60, 560, 0.15, 'u', { size: 1.7 }); }
  s_bah(t) { this.voice(t, 0.5, 420, 700, 0.36, 'a', { mid: 880, size: 1.5, vib: 0.03, vr: 13 }); this.voice(t + 0.02, 0.4, 630, 1050, 0.2, 'a', { mid: 1200, size: 1.6 }); this.noise(t, 0.05, 0.2, 'bandpass', 2200, 1.5); this.osc('sine', 180, t, 0.18, this.env(0.4, t, 0.002, 0.2), 70); }
  // ── 音楽：場面で編成が変わる（calm=のんびり / sneak=運び中のしのび足 / party=山場）
  drum(t, k, to, v = 1) { if (k === 'k') { this.osc('sine', 130, t, 0.16, this.env(0.6 * v, t, 0.002, 0.17, to), 46); } else if (k === 'c') { for (const q of [0, 0.012, 0.026]) this.noise(t + q, 0.09, 0.2 * v, 'bandpass', 1500, 1, 1100, 0.001, to); } else if (k === 'h') this.noise(t, 0.035, 0.09 * v, 'highpass', 8000, 0.7, 0, 0.001, to); else this.osc('triangle', k === 'w' ? 1050 : 780, t, 0.05, this.env(0.2 * v, t, 0.001, 0.05, to), 700); }
  hush(d = 0.6, lp = 260) { if (!this.on) return; const t = this.now, g = this.mus.gain, f = this.mlp.frequency; g.cancelScheduledValues(t); f.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.0001, t + 0.05); f.setValueAtTime(9000, t); f.exponentialRampToValueAtTime(lp, t + 0.08); g.setValueAtTime(0.0001, t + d); g.linearRampToValueAtTime(0.55, t + d + 0.12); f.setValueAtTime(lp, t + d); f.exponentialRampToValueAtTime(9000, t + d + 0.2); }
  beat() { return this.on && this.c.state === 'running' ? ((this.now - this.beat0) * BPM) / 60 : this.fake; }
  tick(dt) { this.fake = this.on && this.c.state === 'running' ? this.beat() : this.fake + (dt * BPM) / 60; if (!this.on || this.c.state !== 'running') return; const s = 60 / BPM / 4; if (this.nxt < this.now - 0.3) { const k = Math.ceil((this.now - this.nxt) / s); this.nxt += k * s; this.step16 += k; } while (this.nxt < this.now + 0.13) { this.bar(this.step16, this.nxt + (this.step16 % 2 ? s * 0.14 : 0)); this.step16++; this.nxt += s; } }
  bar(n, t) {
    const CH = [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8], [0, 2, 4], [2, 4, 6], [3, 5, 7], [4, 6, 8]], RT = [0, -2, 3, 4, 0, 2, 3, 4], b = Math.floor(n / 16) % 8, s = n % 16, ch = CH[b], m = this.m, P = this.mode === 'party', K = this.mode === 'sneak';
    if (this.mode === 'chase') { // おいかけっこ：ぶんちゃか走る
      if (s % 4 === 0) this.tuba(deg(RT[b] + (s % 8 ? 4 : 0) - 7, 53), t, 0.15, 0.3, m); if (s % 4 === 2) { for (const q of ch) this.pizz(deg(q, 65), t, 0.15, m); this.drum(t, 'h', m, 1); } this.drum(t, s % 4 ? 'x' : 'w', m, s % 2 ? 0.14 : 0.28); const R = [0, 1, 2, 4, 2, 4, 6, 7, 6, 4, 2, 4, 2, 1, 0, 1]; this.kalimba(deg(ch[0] % 7 + R[(s + b * 2) % 16] + 7, 65), t, s % 4 ? 0.13 : 0.2, m); if (s === 12) this.drum(t, 'c', m, 0.7); return; }
    if (K) { // しのび足
      const w = [0, , , , 4, , , , 2, , , , 4, , 3, ,][s]; if (w !== undefined) { this.pizz(deg(ch[0] % 7 + w - 7, 65), t, 0.34, m); } if (s % 8 === 4) this.pizz(deg(ch[1] % 7, 65), t, 0.16, m); if (s % 4 === 2) this.drum(t, s % 8 === 2 ? 'w' : 'x', m, 0.35 + 0.5 * this.tension); if (this.tension > 0.45 && s % 2) this.drum(t, 'w', m, this.tension * 0.5); if (s === 0 && b % 2 === 0) this.pizz(deg(RT[b] - 7, 53), t, 0.4, m); return; }
    // 伴奏
    const ar = [0, , 1, , 2, , 1, , 3, , 2, , 1, , 2, ,][s]; if (ar !== undefined) this.kalimba(deg(ar === 3 ? ch[0] + 7 : ch[ar], 65), t, 0.15 + (s % 8 ? 0 : 0.04), m);
    if (s === 0 || s === 8 || (P && s === 14)) this.tuba(deg(RT[b] + (s === 8 ? 4 : 0) - 7, 53), t, P ? 0.26 : 0.34, P ? 0.3 : 0.17, m);
    if (s % 4 === 2) this.drum(t, 'h', m, P ? 1.4 : 0.6);
    // うた
    const ML = { 0: [4, 2, 4, 7], 1: [5, , 4, 2], 2: [3, 5, 7, 5], 3: [4, , , ,], 4: [4, 2, 4, 7], 5: [9, , 7, 4], 6: [5, 7, 5, 3], 7: [4, 3, 1, ,] }[b], cy = Math.floor(n / 128) % 2;
    if (s % 4 === 0 && ML[s / 4] !== undefined) { const d = ML[s / 4]; if (P) { this.glock(deg(d + 7, 65), t, 0.16, m); this.tuba(deg(d, 65), t, 0.28, 0.12, m); // 合唱：住みついた きみまるの数だけ声が重なる
        const nC = Math.min(6, this.choir); for (let i = 0; i < nC; i++) this.voice(t + 0.012 * i, 0.3, mtof(deg(d + [0, 2, 4, 7, -3, 9][i], 65)), mtof(deg(d + [0, 2, 4, 7, -3, 9][i], 65)) * 1.01, 0.1, ['a', 'o', 'a', 'u', 'o', 'a'][i], { size: 1.45, vib: 0.012, to: m }); if (this.party > 5) this.s_chirp(t + 0.13, d, 0.04); } else if (cy === 1 || b > 3) this.kalimba(deg(d + 7, 65), t, 0.15, m); }
    if (P) { if (s % 8 === 0) this.drum(t, 'k', m); if (s % 8 === 4) this.drum(t, 'c', m); if (s % 2 === 0) this.drum(t, 'h', m, 0.7); if (s === 15 || s === 13) this.drum(t, 'w', m, 0.5); }
  }
}
