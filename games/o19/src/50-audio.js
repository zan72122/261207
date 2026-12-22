/* ============================================================
   50-audio  音：波形はすべて計算で作り、位置と種類から旋律が決まる
   ============================================================ */
const h31 = q => { const s = sin(q * 12.9898) * 43758.5453; return s - Math.floor(s); };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const SR = 32000;
/* 減衰する倍音の足し合わせ（漸化式で高速に） */
function additive(f, dur, parts, atk = .002, noise = 0, seed = 7) {
  const n = dur * SR | 0, o = new Float32Array(n), r = mulberry(seed);
  for (const [q, a, tau, det = 0] of parts) { const w = TAU * (f * q + det) / SR; if (w > 2.7) continue; const k = 2 * cos(w), d = exp(-1 / (tau * SR)); let y1 = 0, y2 = -sin(w), e = a; for (let i = 0; i < n; i++) { o[i] += y1 * e; const y = k * y1 - y2; y2 = y1; y1 = y; e *= d; } }
  if (noise) { let lp = 0; const m = min(n, SR * .03 | 0); for (let i = 0; i < m; i++) { lp += (r() * 2 - 1 - lp) * .25; o[i] += lp * noise * (1 - i / m) ** 2; } }
  const A = max(1, atk * SR | 0); for (let i = 0; i < A; i++) o[i] *= .5 - .5 * cos(PI * i / A); const R = min(n, SR * .12 | 0); for (let i = 0; i < R; i++) o[n - 1 - i] *= i / R; return o;
}
/* 息や弓で鳴らす、ふくらみのある音 */
function sung(f, dur, harm, o = {}) {
  const n = dur * SR | 0, b = new Float32Array(n), r = mulberry(11); let ph = 0, lp = 0; const at = o.atk || .06, rl = o.rel || .35;
  for (let i = 0; i < n; i++) { const t = i / SR, vib = (o.vib || .006) * sstep(.12, .45, t) * sin(TAU * (o.vf || 5.1) * t); const g = o.bend ? o.bend(t) : 0; ph += TAU * f * (1 + vib) * Math.pow(2, g / 12) / SR; let s = 0; for (let k = 0; k < harm.length; k++) if (f * (k + 1) < 9000) s += harm[k] * sin(ph * (k + 1)); lp += ((r() * 2 - 1) - lp) * .12; s += lp * (o.br || 0); b[i] = s * sstep(0, at, t) * sstep(0, rl, dur - t) * (o.dec ? exp(-t / o.dec) : 1); }
  return b;
}
const INST = {
  tine: { v: .42, f: q => additive(q, 1.9, [[1, .75, .62], [1, .25, .9, .7], [2.0, .16, .30], [3.01, .07, .16], [6.27, .10, .055]], .0015, .05) },
  glass: { v: .30, f: q => additive(q, 2.6, [[1, .70, .95], [1, .30, 1.2, 1.1], [2.32, .16, .42], [4.25, .09, .20], [6.63, .03, .08]], .004) },
  marimba: { v: .62, f: q => additive(q, .95, [[1, .9, .24], [3.93, .20, .065], [9.4, .06, .022]], .002, .14) },
  harp: { v: .45, f: q => additive(q, 1.7, [[1, .7, .55], [2, .32, .34], [3, .15, .22], [4, .09, .14], [5, .05, .09], [6, .03, .06]], .002, .04) },
  bass: { v: .55, f: q => additive(q, 1.5, [[1, .85, .50], [2, .28, .28], [3, .10, .15]], .008, .03) },
  bell: { v: .40, f: q => additive(q, 3.4, [[.5, .30, 1.5], [1, .62, 1.2], [1, .2, 1.3, .6], [2, .30, .75], [2.51, .13, .48], [3.01, .12, .38], [4.1, .07, .22], [5.4, .04, .12]], .004, .04) },
  ocarina: { v: .26, f: q => sung(q, .62, [1, .10, .05], { atk: .045, rel: .28, br: .10, vib: .005 }) },
  whistle: { v: .29, f: q => sung(q, .50, [1, .18, .10], { atk: .03, rel: .22, br: .22, vib: .004, bend: t => -1.2 * exp(-t * 26) }) },
  bow: { v: .25, f: q => sung(q, 1.35, [1, .34, .20, .10, .05], { atk: .11, rel: .60, vib: .0075, vf: 5.3 }) },
  chirp: { v: .37, f: q => sung(q, .44, [1, .06], { atk: .012, rel: .20, br: .03, vib: .004, bend: t => t < .07 ? 5 * sin(PI * t / .07) : t < .14 ? 4 * sin(PI * (t - .07) / .07) : 0 }) },
  pad: { v: .13, f: q => { const a = sung(q, 2.4, [1, .42, .24, .12, .06], { atk: .38, rel: 1.25, vib: .003, vf: 4.4 }), b = sung(q * 1.0035, 2.4, [1, .35, .18, .08], { atk: .45, rel: 1.2, vib: .003, vf: 3.9 }); for (let i = 0; i < a.length; i++) a[i] = (a[i] + b[i]) * .6; return a; } },
  ting: { v: .16, f: q => additive(q, .8, [[1, .5, .20], [2.76, .3, .12], [5.4, .18, .06]], .001) },
  chuff: { v: .20, f: () => { const n = SR * .14 | 0, o = new Float32Array(n), r = mulberry(5); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / n; a += ((r() * 2 - 1) - a) * .28; b += (a - b) * .5; o[i] = b * sstep(0, .12, t) * (1 - t) ** 2 * 1.7; } return o; }, fix: 60 },
  tick: { v: .10, f: () => additive(2100, .05, [[1, .5, .006], [1.7, .3, .004]], .0005, .25), fix: 60 },
  wood: { v: .5, f: () => additive(196, .25, [[1, .8, .055], [2.7, .3, .025], [5.1, .12, .012]], .001, .25), fix: 60 }
};
/* ---- 作曲：段（いつ）と輪（高さ）と種類（音色）→ 音 ---- */
const SCALE = [0, 2, 4, 5, 7, 9, 11], d2s = d => SCALE[mod(d, 7)] + 12 * Math.floor(d / 7);
const CONTOUR = [ // 内側の輪は低く、外側の輪ほど高い。24段＝四小節のワルツ
  [-7, -3, -5, -3, 0, -3, -5, -2, 0, -2, -3, -5, -4, 0, -2, 0, 2, 0, -3, 1, -1, -3, -5, -3],
  [2, 4, 5, 4, 2, 4, 5, 4, 2, 0, 2, 4, 3, 5, 7, 5, 4, 3, 1, 3, 4, 6, 4, 3],
  [7, 9, 11, 9, 8, 7, 9, 11, 12, 11, 9, 7, 10, 9, 7, 8, 9, 10, 8, 11, 9, 8, 6, 8]];
const PROG = [ // 針が一周するごとに四小節ずつ進む。八周でひとまわり
  [0, 5, 3, 4], [0, 2, 3, 4], [5, 2, 3, 0], [1, 4, 0, 0], [3, 4, 2, 5], [1, 4, 0, 5], [3, 0, 1, 4], [1, 4, 0, 0]];
const KEYS = [5, 2, 0, 7];                             // 昼ヘ長調 → 夕ニ長調 → 夜ハ長調 → 朝ト長調(下)
const Music = {
  key: 5, bar: null,
  chord(step, rot) { return PROG[mod(rot, 8)][Math.floor(step / 6)]; },
  snap(d, ch, strong) { let best = null; for (let e = 0; e < 7 && best === null; e++) for (const c of [d + e, d - e]) { const r = mod(c - ch, 7); let good = r === 0 || r === 2 || r === 4; if (!good && !strong && (r === 1 || r === 5)) { const s = SCALE[mod(c, 7)]; good = ![0, 2, 4].some(q => { const z = abs(SCALE[mod(ch + q, 7)] - s); return z === 1 || z === 11; }); } if (good) { best = c; break; } } return best; },
  deg(lane, step, rot) { return this.snap(CONTOUR[lane][step], this.chord(step, rot), step % 2 === 0); },
  midi(d) { const k = this.key > 6 ? this.key - 12 : this.key; return 60 + k + d2s(d); },
  hue(lane, step) { return 25 + clamp((CONTOUR[lane][step] + 7) / 19) * 300; },
  /* 1つの置き物が、針の通過で奏でるフレーズ */
  phrase(kind, lane, step, rot, T, sd, dens, pan) {
    const ch = this.chord(step, rot), d = this.deg(lane, step, rot), n = this.midi(d), up = (k) => this.midi(this.snap(d + k, ch, true)), acc = step % 6 === 0 ? 1.12 : step % 2 === 0 ? 1 : .86, v = acc * dens, alt = mod(rot + step, 4) === 3, hz = (h) => (h31(step * 7.3 + rot * 3.1 + lane + h) - .5), P = (i, m, t, q, s) => Snd.play(i, m, max(T, T + t * sd + hz(t) * .010), q * v * (1 + hz(t + 5) * .16), pan, s), hi = m => m > 91 ? m - 12 : m, lo = m => { while (m > 58) m -= 12; while (m < 38) m += 12; return m; };
    switch (kind) {
      case 'horse': P('marimba', n, 0, .95); P('marimba', up(alt ? 4 : 2), .5, .38); P('marimba', alt ? up(2) : n, .75, .26); break;
      case 'flower': P('glass', hi(n + 12), 0, .85, .55); P('glass', hi(up(alt ? 2 : 4) + 12), .5, .34, .6); break;
      case 'train': P('whistle', hi(n), 0, .62); P('whistle', this.midi(this.snap(d - 2, ch, true)), 0, .46); for (let k = 0; k < 6; k++) P('chuff', 60, k * .5, .75 * (1 - k * .13) * (k % 2 ? .6 : 1)); break;
      case 'ferris': P('tine', n, 0, .75); P('tine', up(alt ? 4 : 2), .5, .50); P('tine', up(alt ? 2 : 4), 1, .46); if (dens > .55) P('tine', up(7), 1.5, .40); break;
      case 'dancer': P('bow', hi(n), 0, .82, .5); P('tine', hi(n + 12), 0, .26); break;
      case 'cup': P('harp', n, 0, .80); P('ting', hi(n + 12), 0, .55); P('harp', up(alt ? 2 : -2), 1, .36); break;
      case 'bird': P('chirp', hi(n + 12), 0, .72); P('chirp', hi(up(2) + 12), 1.5, .34); break;
      case 'balloon': P('pad', n - 12, 0, .8, .5); P('pad', up(2) - 12, 0, .6, .5); P('pad', up(4) - 12, .15, .55, .5); P('glass', n, 0, .20); break;
      case 'tower': P('bell', lo(this.midi(this.snap(d - 7, ch, true))), 0, .85, .45); P('tine', hi(n + 12), 0, .15); break;
      case 'swing': for (let k = 0; k < (dens > .6 ? 5 : 3); k++) P('harp', up(alt ? k * 2 - 2 : 6 - k * 2), k * .5, .56 - k * .06); break;
    }
  },
  /* 伴奏：置いた数に応じて少しずつ厚くなる低音と和音 */
  backing(step, rot, T, sd, n) {
    const ch = this.chord(step, rot), lvl = .16 + .22 * clamp(n / 18), b = step % 6, near = (d) => { let m = this.midi(d); while (m > 72) m -= 12; while (m < 57) m += 12; return m; };
    if (b === 0) { let m = this.midi(ch) - 24; while (m > 50) m -= 12; while (m < 36) m += 12; Snd.play('bass', m, T, lvl * 1.7, 0, .25); }
    if (b === 2 || b === 4) { Snd.play('harp', near(ch + 2), T, lvl * .62, -.15, .4); Snd.play('harp', near(ch + 4), T + .012, lvl * .52, .15, .4); }
    if (n >= 12 && b === 3 && Math.floor(step / 6) % 2 === 1) { let m = this.midi(ch + 4) - 24; while (m < 36) m += 12; Snd.play('bass', m, T, lvl * .8, 0, .25); }
    Snd.play('tick', 60, T, .16 + (b === 0 ? .10 : 0), .3, .1);
  }
};
const Snd = {
  buf: {}, ctx: null, off: null, q: [],
  /* 音色の下ごしらえ：読み込み後の空き時間に少しずつ */
  prepare() { const R = { tine: [60, 90], glass: [69, 93], marimba: [54, 87], harp: [54, 90], bass: [36, 51], bell: [36, 60], whistle: [57, 90], bow: [57, 90], chirp: [69, 93], pad: [42, 78], ting: [69, 93] }; const l = []; for (const k in R) for (let m = R[k][0]; m <= R[k][1]; m += 3) l.push([k, m]); l.sort((a, b) => abs(a[1] - 69) - abs(b[1] - 69)); this.q = [['chuff', 60], ['tick', 60], ['wood', 60], ...l]; },
  idle(ms) { const t0 = performance.now(); while (this.q.length && performance.now() - t0 < ms) { const [i, m] = this.q.shift(); this.get(i, m); } },
  get(i, m) { const I = INST[i], k = I.fix || Math.round(m / 3) * 3, id = i + k; if (!this.buf[id]) this.buf[id] = { d: I.f(mtof(k)), k }; const b = this.buf[id]; if (this.ctx && !b.b) { b.b = this.ctx.createBuffer(1, b.d.length, SR); b.b.getChannelData(0).set(b.d); b.d = b.b.getChannelData(0); } return b; },
  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
      let c; try { c = new AC({ latencyHint: 'interactive' }); } catch (e) { return; } this.graph(c);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { });
  },
  graph(c) {
    this.ctx = c; {
      const out = this.out = c.createGain(); out.gain.value = 0; const sh = c.createBiquadFilter(); sh.type = 'highshelf'; sh.frequency.value = 4800; sh.gain.value = -5; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.knee.value = 18; cp.ratio.value = 3.2; cp.attack.value = .006; cp.release.value = .22; out.connect(sh); sh.connect(hp); hp.connect(cp); const fin = c.createGain(); fin.gain.value = .92; cp.connect(fin); fin.connect(c.destination);
      this.bus = c.createGain(); this.bus.connect(out); this.wet = c.createGain(); this.wet.gain.value = .85; const cv = c.createConvolver(), sr = c.sampleRate, L = 2.3 * sr | 0, ir = c.createBuffer(2, L, sr), r = mulberry(77); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { const t = i / sr, cut = lerp(.55, .06, clamp(t / 1.6)) * 32000 / sr; lp += ((r() * 2 - 1) - lp) * cut; d[i] = lp * exp(-t / .52) * sstep(0, .012, t) * (cut < .3 ? 1.4 : 1); } for (const [t, a] of [[.013, .5], [.021, .35], [.034, .3], [.047, .22]]) d[(t + k * .003) * sr | 0] += a * (k ? -1 : 1); } cv.buffer = ir; this.wet.connect(cv); const wg = c.createGain(); wg.gain.value = .32; cv.connect(wg); wg.connect(out);
      out.gain.setValueAtTime(0, c.currentTime); out.gain.linearRampToValueAtTime(.98, c.currentTime + .5);
    }
  },
  get on() { return this.ctx && (this.ctx.state === 'running' || this.force); },
  /* 画面の時計（秒）→ 音の時計 */
  sync(now) { if (!this.on) { this.off = null; return; } const o = this.ctx.currentTime - now; if (this.off === null || abs(o - this.off) > .06) this.off = o; else this.off += (o - this.off) * .02; },
  play(i, m, T, vel, pan = 0, send = .32) {
    if (!this.on || this.off === null || vel < .012) return; const c = this.ctx, t = T + this.off; if (t < c.currentTime - .05) return; const b = this.get(i, m), s = c.createBufferSource(); s.buffer = b.b; s.playbackRate.value = INST[i].fix ? 1 : Math.pow(2, (m - b.k) / 12);
    const g = c.createGain(), hiCut = m > 80 ? Math.pow(.955, m - 80) : 1; g.gain.value = INST[i].v * vel * hiCut; s.connect(g); let o = g; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.7, .7); g.connect(p); o = p; } o.connect(this.bus); const w = c.createGain(); w.gain.value = send; o.connect(w); w.connect(this.wet); s.start(max(t, c.currentTime)); s.onended = () => { g.disconnect(); o.disconnect(); w.disconnect(); };
  },
  now(i, m, v = .6, pan = 0, d = 0, send = .35) { this.play(i, m, performance.now() / 1000 + .008 + d, v, pan, send); }
};
