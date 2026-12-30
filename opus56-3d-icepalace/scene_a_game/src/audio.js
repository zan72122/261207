// 音: すべてその場で計算して鳴らす（録音は使わない）。はじめに楽器の一音ずつを波形として計算しておき、鳴らす時は速さを変えて流すだけなので、演奏中の計算はとても軽い
// 曲は ニ長調の三拍子・48小節（およそ2分）。段階が進むと楽器が増える: 1=氷のオルゴールとガラスの余韻 2=+水のしずく 3=+木の音・竪琴・低い支え 4=+弦と笛・ひろがる和音
// 反応の音は、いま鳴っている和音に合う五音（nt）だけで作るので、いつ・いくつ重なっても濁らない
const SR = 44100, TAU = 6.283185307, mf = m => 440 * 2 ** ((m - 69) / 12), db = v => 10 ** (v / 20), R = Math.random;
let sd = 20261230; const rn = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm = (L, v = .9) => { let m = 0; for (const d of L) for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i])); for (const d of L) for (let i = 0; i < d.length; i++) d[i] *= v / m; return L; };
/* 打つ・はじく音: 減っていく倍音の足し算 [倍率, 大きさ, 減る秒] */
const modal = (m, s, P, at = .002) => { const n = s * SR | 0, d = new Float32Array(n), a = at * SR, z = n * .25; for (const [r, v, tau] of P) { const w = TAU * mf(m) * r / SR; if (w > 1.5) continue; const e = Math.exp(-1 / (tau * SR)), k = 2 * e * Math.cos(w), q = e * e; let y1 = 0, y0 = v * e * Math.sin(w); for (let i = 1; i < n; i++) { d[i] += y0; const y = k * y0 - q * y1; y1 = y0; y0 = y; } } for (let i = 0; i < a; i++) d[i] *= .5 - .5 * Math.cos(Math.PI * i / a); for (let i = 0; i < z; i++) d[n - 1 - i] *= .5 - .5 * Math.cos(Math.PI * i / z); return norm([d]); };
/* しずく: 高さが下からすっと上がって決まる泡の音 */
const dripW = m => { const n = .55 * SR | 0, d = new Float32Array(n), f = mf(m); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * f * (1 - .42 * Math.exp(-t / .011)) / SR; d[i] = (Math.sin(p) + .13 * Math.sin(2 * p) * Math.exp(-t / .04)) * Math.exp(-t / .085) * Math.min(1, t / .003) * Math.min(1, (n - i) / 2000); } return norm([d]); };
/* 長くのびる音: 倍音ごとに少し幅を持たせた波を逆変換で作る。左右は別の波なので広がり、つなぎ目なく回り続ける */
const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, wr = Math.cos(TAU / l), wi = Math.sin(TAU / l); for (let k = 0, cr = 1, ci = 0; k < h; k++) { for (let i = k; i < n; i += l) { const j = i + h, xr = re[j] * cr - im[j] * ci, xi = re[j] * ci + im[j] * cr; re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi; } const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } };
const halo = (m, bits, H, cents) => { const N = 1 << bits, re = new Float64Array(N), im = new Float64Array(N), f0 = mf(m); H.forEach((a, i) => { const f = f0 * (i + 1) * N / SR, w = Math.max(.6, f * (2 ** (cents / 1200) - 1)); for (let k = Math.max(1, f - 4 * w | 0); k < f + 4 * w && k < N / 2; k++) { const g = a * Math.exp(-(((k - f) / w) ** 2)) / Math.sqrt(w), p = TAU * rn(), q = TAU * rn(); re[k] += g * (Math.cos(p) - Math.sin(q)); im[k] += g * (Math.sin(p) + Math.cos(q)); re[N - k] += g * (Math.cos(p) + Math.sin(q)); im[N - k] += g * (Math.cos(q) - Math.sin(p)); } }); fft(re, im); return norm([Float32Array.from(re), Float32Array.from(im)]); };
/* 雑音の部品: 粒 g(波形, 始まり秒, 高さ, 細さ, 大きさ, 長さ秒, 立ち上がり秒) を足していく。wrap なら輪になって続く */
const grain = (d, t0, f, q, v, len, at = .002) => { const n = d.length, w = TAU * f / SR, r = Math.exp(-w / (2 * q)), k = 2 * r * Math.cos(w), g = (1 - r * r) * v * 3; let y1 = 0, y2 = 0; for (let i = 0, o = t0 * SR | 0, L = len * SR | 0; i < L; i++) { const t = i / L, y = (rn() * 2 - 1) * g + k * y1 - r * r * y2; y2 = y1; y1 = y; d[(o + i) % n] += y * Math.min(1, i / (at * SR)) * (1 - t) ** 2.4; } };
const make = (s, f) => { const d = new Float32Array(s * SR | 0); f(d); const z = Math.min(1500, d.length / 4 | 0); return [d, z]; }, once = (s, f) => { const [d, z] = make(s, f), n = d.length; for (let i = 0; i < z; i++) d[n - 1 - i] *= i / z; return norm([d]); };
const bubble = (d, t0, f, v, len) => { let p = 0; for (let i = 0, o = t0 * SR | 0, n = d.length, L = len * SR | 0; i < L; i++) { const t = i / L; p += TAU * f * (1 + .35 * t) / SR; d[(o + i) % n] += Math.sin(p) * v * Math.min(1, i / 90) * (1 - t) ** 3; } };
/* 楽器の棚: 名前 → [元の高さ, 左右の波形…] の並び。いちばん近い高さの物を使う */
const instruments = () => ({
  box: [72, 84].map(m => [m, modal(m, 2.0, [[1, 1, .52], [1.0025, .4, .66], [2, .2, .26], [3, .10, .13], [5.4, .022, .035]], .0015)]),
  glass: [68, 81].map(m => [m, modal(m, 3.0, [[1, 1, .85], [1.0028, .62, .95], [2, .13, .5], [3, .12, .28], [5.04, .025, .10]], .007)]),
  wood: [55, 69].map(m => [m, modal(m, 1.1, [[1, 1, .26], [2, .10, .10], [4, .22, .055], [9.2, .03, .014]], .003)]),
  harp: [57, 69, 81].map(m => [m, modal(m, 2.0, Array.from({ length: 9 }, (_, i) => [i + 1, Math.sin((i + 1) * .72) / (i + 1) ** 1.35, .62 / (i + 1) ** .75]), .002)]),
  bass: [[47, modal(47, 2.6, [[1, 1, .75], [2, .5, .5], [3, .16, .25], [4, .05, .12]], .014)]],
  drip: [66, 78].map(m => [m, dripW(m)]),
  halo: [[76, halo(76, 16, [1, .10, .05], 7)]], str: [[64, halo(64, 17, [1, .62, .42, .26, .17, .10, .06, .035], 26)]], flute: [[72, halo(72, 16, [1, .24, .10, .03], 9)]],
  crunch: [0, 1, 2].map(() => [0, once(.26, d => { for (let i = 0; i < 34; i++) { const h = i < 20, t = (h ? .012 : .105) + (rn() + rn()) * (h ? .035 : .05); grain(d, t, 620 + 1500 * rn() ** 1.6, 2.5, (.35 + .65 * rn()) * (h ? 1 : .62), .014 + .03 * rn()); } grain(d, 0, 260, .8, .5, .12, .006); })]),
  grass: [0, 1].map(() => [0, once(.22, d => { grain(d, 0, 210, 1, 1.1, .10, .008); for (let i = 0; i < 12; i++) grain(d, .01 + .1 * rn(), 1100 + 900 * rn(), 1.6, .16, .03, .006); })]),
  poof: [[0, once(.8, d => { grain(d, 0, 420, .7, 1, .75, .018); grain(d, .01, 900, .8, .5, .5, .03); for (let i = 0; i < 26; i++) grain(d, .02 + .5 * rn() ** 1.5, 1300 + 1500 * rn(), 3, .22 * rn(), .03); })]],
  wing: [[0, once(.5, d => { for (let i = 0; i < 6; i++) grain(d, i * .068, 760 + 90 * i, 1.1, 1 - i * .13, .06, .02); })]],
  splash: [0, 1].map(() => [0, once(.5, d => { grain(d, 0, 900, .8, .45, .22, .01); for (let i = 0; i < 9; i++) bubble(d, .02 + .28 * rn(), 520 + 700 * rn(), .2 + .2 * rn(), .035 + .04 * rn()); })]),
  wind: [[0, once(4, d => { for (let i = 0; i < 9; i++) grain(d, i * .28, 760 - 45 * i, 2.2, .6 + .4 * Math.sin(i * .4), 1.5, .6); })]],
  brook: [[0, norm([0, 1].map(() => make(4.1, d => { for (let i = 0; i < 120; i++) bubble(d, 4 * rn(), 330 + 720 * rn() ** 1.7, .1 + .3 * rn() ** 2, .03 + .06 * rn()); for (let i = 0; i < 24; i++) grain(d, i * .171, 480, .7, .10, .9, .4); })[0]))]],
});
// ---- 和音: b=低い音, p=この和音に合う五音（レミファ♯ラシ を少しだけ変える）, t=五音の中の和音の音の番号, v=弦の重ね方
const P0 = [62, 64, 66, 69, 71], PG = [62, 64, 67, 69, 71], PA = [61, 64, 66, 69, 71], CH = {
  D: { b: 50, p: P0, t: [0, 2, 3], v: [57, 62, 66, 76] }, F: { b: 54, p: P0, t: [0, 2, 3], v: [57, 62, 69, 76] }, B: { b: 47, p: P0, t: [0, 2, 4], v: [62, 66, 69, 74] }, G: { b: 43, p: PG, t: [0, 2, 4], v: [59, 62, 69, 74] },
  E: { b: 52, p: PG, t: [1, 2, 4], v: [59, 62, 67, 74] }, A: { b: 45, p: PA, t: [0, 1, 3], v: [57, 64, 71, 73] }, C: { b: 49, p: PA, t: [0, 1, 3], v: [57, 64, 69, 76] }, f: { b: 45, p: PA, t: [0, 2, 3], v: [61, 64, 69, 73] } };
/* 五音の n 番目（0=まん中のレ, 5=その上のレ, 10=さらに上）。12より上は一つ下の段へ折り返し、きつい高さを出さない */
const pn = (h, n) => { while (n > 12) n -= 5; return h.p[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5); }, ct = (h, k) => h.t[((k % 3) + 3) % 3] + 5 * Math.floor(k / 3);
// ---- 旋律: 8小節×6段。音名+高さ:拍。- は休み。f と c はいつも半音上（ニ長調）。1段ごとに別の節なので、約2分のあいだ同じ並びは出てこない
const NN = { c: 1, d: 2, e: 4, f: 6, g: 7, a: 9, b: 11 }, parse = s => s.split('|').map(b => { let t = 0; return b.trim().split(' ').map(q => { const [n, l] = q.split(':'), o = [t, n == '-' ? 0 : NN[n[0]] + 12 * (+n[1] + 1), +l]; t += +l; return o; }).filter(o => o[1]); });
const SONG = [
  ['DBGAFGEA', 'f5:1 a5:2|b5:1.5 a5:.5 f5:1|g5:1 f5:1 d5:1|e5:3|d5:1 f5:2|b5:1 d6:2|b5:1 a5:1 g5:1|a5:3'],
  ['BfGFEADD', 'd6:2 b5:1|a5:1 c5:2|g5:1 b5:1 a5:1|f5:3|g5:1 a5:1 b5:1|c6:1.5 b5:.5 a5:1|a5:2 f5:1|d5:3'],
  ['GFEDGABA', '-:3|a4:1 d5:2|-:3|f5:1 e5:1 a4:1|-:3|e5:1 a5:2|-:3|c5:1 e5:1 a5:1'],
  ['GAfBEADA', 'b5:1.5 a5:.5 g5:1|a5:1.5 b5:.5 c6:1|a5:2 f5:1|f5:1 b5:2|g5:1 b5:1 d6:1|c6:2 e5:1|a5:1.5 g5:.5 f5:1|e5:1 a5:2'],
  ['DCBfGFAD', 'd6:2 a5:1|c6:2 e5:1|b5:1 a5:1 d5:1|a5:3|g5:1 b5:1 a5:1|f5:1 d5:1 a5:1|g5:1 e5:1 c5:1|d5:3'],
  ['BGDAEGAA', '-:3|b4:1 d5:2|-:3|e5:3|-:3|g5:1 a5:1 b5:1|-:3|a5:3'],
].map(([c, m]) => ({ c: [...c].map(k => CH[k]), m: parse(m) }));
/* 段階ごとの楽器の大きさ。段階が変わると、小節の区切りごとに少しずつ近づく */
const LAY = { box: [.30, .27, .25, .20], halo: [.115, .075, .05, .03], drip: [0, .13, .07, .045], wood: [0, 0, .17, .15], bass: [0, 0, .20, .22], harp: [0, 0, .06, .12], str: [0, 0, .018, .062], flute: [0, 0, 0, .085] }, BPM = [70, 76, 81, 86];
const SEND = { box: .55, glass: .7, wood: .22, harp: .4, bass: .06, drip: .45, halo: .8, str: .5, flute: .5, crunch: .10, grass: .08, poof: .3, wing: .2, splash: .3, wind: .4, brook: .25 };
/* 反応の音の大きさ（dB）。tools での実測をもとに、曲より4〜8dB大きくそろえた */
const LV = {};
export function buildAudio() {
  const A = { on: false, stage: 1 }, live = []; let I = instruments(), c, ext = 0, bus = {}, mus, sfx, end, brook, next = 0, bar = 0, seg = 0, B = 60 / BPM[0], hist = [], lv = {}, held = 0, woke = 0, off = 0; const cnt = {}, now = () => c.currentTime;
  A.start = x => {
    if (c) { if (c.state != 'running' && !off && c.resume) { woke = performance.now(); const p = c.resume(); p && p.catch && p.catch(() => { }); } return; }
    const K = window.AudioContext || window.webkitAudioContext; if (!x && !K) return; try { c = x || new K({ latencyHint: 'interactive' }); } catch (e) { try { c = new K(); } catch (e) { return; } } ext = x ? 1 : 0; A.on = true; woke = performance.now();
    const G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    /* 出口: 高い所を少しやわらげ、重なった時だけ押さえ、さいごに -1dB を決して越えない曲線を通す */
    end = G(1, c.destination); A.meter = c.createAnalyser(); A.meter.fftSize = 2048; end.connect(A.meter); const sh = c.createWaveShaper(), W = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const u = (i / 2048 - 1) * 2, a = Math.abs(u); W[i] = Math.sign(u) * (a < .5 ? a : .5 + .37 * Math.tanh((a - .5) / .37)); } sh.curve = W; sh.connect(end);
    const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 8; cp.ratio.value = 4; cp.attack.value = .004; cp.release.value = .22; cp.connect(G(.5, sh)); const hs = c.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 4200; hs.gain.value = -5; hs.connect(cp); const lc = c.createBiquadFilter(); lc.type = 'highpass'; lc.frequency.value = 70; lc.Q.value = .5; lc.connect(hs);
    /* 広間のひびき: だんだん暗くなる残響 */
    const sr = c.sampleRate, n = sr * 2.3 | 0, ir = c.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / n, w = rn() * 2 - 1, q = .55 * (1 - t) ** 2 + .06; l += (w - l) * q; m += (l - m) * (q + .15); d[i] = m / Math.sqrt(q) * Math.exp(-5.2 * t) * (1 - t) * Math.min(1, i / (sr * .018)); } } const cv = c.createConvolver(); cv.buffer = ir; cv.connect(lc); const pre = c.createBiquadFilter(); pre.type = 'highpass'; pre.frequency.value = 240; pre.Q.value = .5; const wet = G(.9, pre); pre.connect(cv);
    mus = G(1, lc); sfx = G(1, lc); const mw = G(1, wet), sw = G(1, wet); A.duck = (v, s) => { const t = now(); for (const g of [mus.gain, mw.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(db(-v), t, .06); g.setTargetAtTime(1, t + s, .7); } };
    for (const k in I) { bus[k] = [mus, sfx].map((o, j) => { const g = G(1, o); g.connect(G(SEND[k], j ? sw : mw)); return g; }); I[k] = I[k].map(([m, L]) => { const b = c.createBuffer(L.length, L[0].length, SR); L.forEach((d, i) => b.getChannelData(i).set(d)); return [m, b]; }); }
    { const s = c.createBufferSource(); s.buffer = I.brook[0][1]; s.loop = true; s.loopEnd = 4.1; brook = G(0, bus.brook[0]); s.connect(brook); s.start(); } for (const k in LAY) lv[k] = 0; next = now() + .35;
    if (!x && c.state != 'running' && c.resume) { const p = c.resume(); p && p.catch && p.catch(() => { }); }
  };
  /* iPad: 指を離した時にも起こす（Safari は離した時の操作だけを「はじめの操作」と認めることがある） */
  if (typeof addEventListener == 'function') for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, () => A.start(), { capture: true, passive: true });
  const ok = () => c && !off && (ext || c.state == 'running' || c.state == 'suspended' && performance.now() - woke < 600);
  // ---- 一音を鳴らす。hold があれば、のびる音（立ち上がり, 保つ, 消える 秒）
  const voice = (k, m, t, v, o = {}) => { const j = o.fx ? 1 : 0, L = I[k], b = m ? L.reduce((a, q) => Math.abs(q[0] - m) < Math.abs(a[0] - m) ? q : a) : L[R() * L.length | 0], s = c.createBufferSource(), g = c.createGain(); s.buffer = b[1]; s.playbackRate.value = m ? 2 ** ((m - b[0]) / 12) : o.r || 1; t = Math.max(t, now()); let e = t + b[1].duration / s.playbackRate.value;
    if (o.hold) { const [a, h, r] = o.hold; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + h); g.gain.setTargetAtTime(0, t + a + h, r / 5); e = t + a + h + r * 1.4; } else g.gain.setValueAtTime(v, t);
    s.connect(g); let x = g; if (o.pan && c.createStereoPanner) { x = c.createStereoPanner(); x.pan.value = o.pan; g.connect(x); } x.connect(bus[k][j]); s.start(t, o.hold ? R() * .8 : 0); s.stop(e);
    if (j) { /* 反応の音は同時に26まで。越えたら、いちばん古い音をすっと消す */ const n = now(); for (let i = live.length; i--;) if (live[i].e < n) live.splice(i, 1); live.push({ s, g, e, t }); if (live.length > 26) { const q = live.shift(); const u = Math.max(n, q.t); q.g.gain.cancelScheduledValues(u); q.g.gain.setTargetAtTime(0, u, .02); try { q.s.stop(u + .16); } catch (x) { } } } };
  const chord = t => { let h = CH.D; for (const q of hist) if (q[0] <= t + .02) h = q[1]; return h; };
  // ---- 反応の音。n(楽器, 五音の番号, 遅れ秒, 大きさ, 左右) k(楽器, 和音の積み重ねの番号, …)
  let T = 0, V = 1; const n = (i, q, d = 0, v = .3, p = 0, o) => voice(i, pn(chord(T + d), q), T + d, v * V, { fx: 1, pan: p, ...o }), k = (i, q, d = 0, v = .3, p = 0, o) => { const h = chord(T + d); voice(i, pn(h, ct(h, q)), T + d, v * V, { fx: 1, pan: p, ...o }); }, z = (i, v, r = 1, d = 0, p = 0) => voice(i, 0, T + d, v * V, { fx: 1, r, pan: p }), rp = () => R() * .7 - .35, hold = (m, d, v, i = 'str', a = .5, h = 1, r = 1.6) => voice(i, m, T + d, v * V, { fx: 1, hold: [a, h, r] });
  const FL = [[7, 8], [9, 8], [9, 10], [12, 10], [8, 10], [9, 11], [10, 12], [11, 10]], seq = {}; /* 続けて起きた回数: s 秒あくと はじめから */ const run = (i, s) => { const q = seq[i] = seq[i] && T - seq[i][1] < s ? [seq[i][0] + 1, T] : [0, T]; return q[0]; };
  const S = Object.assign(Object.create(null), {
    drop: a => { const q = 4 + Math.min(8, a ?? held); held = Math.min(13, held + 1); n('box', q, 0, .5, rp() * .5); n('glass', q, .012, .16); n('box', q + (q > 10 ? -3 : 2), .085, .24, .15); },
    lit: (a = 0) => { held = Math.max(0, held - 1); const f = run('lit', .2), v = f ? .8 : 1; k('glass', a, 0, .42 * v); k('box', a, 0, .30 * v); if (!f) for (let i = 1; i <= Math.min(a, 3); i++) k('harp', a - i, i * .045, .20, i % 2 ? -.3 : .3); if (!a) k('wood', 0, 0, .3); },
    petal: () => { const q = run('petal', 1.2), u = [8, 9, 7, 10, 8, 11, 9, 7][q % 8]; n('harp', u, 0, .30, rp()); },
    flower: () => { const q = run('flower', 4), [a, b] = FL[q % 8]; z('poof', .10, 1.5); n('harp', a, 0, .5, -.12); n('box', a, 0, .22, -.12); n('harp', b, .15, .5, .12); n('box', b, .15, .24, .12); k('wood', 0, 0, .28); },
    step: (a = 1) => { cnt.st = !cnt.st; a ? z('crunch', .30, .92 + .16 * R(), 0, cnt.st ? .1 : -.1) : z('grass', .34, .9 + .2 * R(), 0, cnt.st ? .1 : -.1); },
    snow: () => { z('poof', .55, .95 + .1 * R()); n('harp', 5, .10, .34, -.2); n('harp', 7, .19, .36); n('box', 8, .28, .40, .2); n('glass', 10, .40, .16); },
    ice: (a = 0) => { const q = a % 7; n('glass', 3 + q, 0, .5); n('glass', 5 + q, .075, .3, -.25); n('box', 8 + q % 5, .15, .24, .25); n('wood', 3 + q, 0, .22); },
    glass: () => { [12, 10, 9, 7, 5].forEach((q, i) => n(i % 2 ? 'box' : 'glass', q, i * .115, i % 2 ? .3 : .34, .4 - i * .2)); hold(pn(chord(T), 5), 0, .10, 'halo', .3, .4, 1.4); },
    water: () => { const h = ct(chord(T), 2 + (R() * 3 | 0)); n('drip', h, 0, .55, rp()); z('splash', .22, .85 + .3 * R(), .01, rp()); n('drip', h + 2, .11 + .05 * R(), .22, rp()); },
    melt: () => { A.duck(5, 5); held = 0; for (let i = 0; i < 11; i++) { n('harp', i, i * .085, .20 + .012 * i, -.4 + i * .08); if (i % 2 == 0) n('drip', i + 1, i * .085 + .04, .22, .4 - i * .08); } [3, 4, 5, 4, 5, 6, 5, 6, 7, 6, 7, 8].forEach((q, i) => { const d = 1.15 + i * .30; k(i % 3 == 2 ? 'glass' : 'box', q, d, .30, i % 2 ? .3 : -.3); k('harp', q - 3, d + .15, .22, i % 2 ? -.2 : .2); }); for (const m of chord(T + 1).v) hold(m, .4, .085, 'str', 1.4, 1.0, 2); [0, 2, 3, 5, 6].forEach((q, i) => k(i > 2 ? 'box' : 'harp', q, 4.85 + i * .055, .42, -.3 + i * .15)); for (const m of chord(T + 4.85).v) hold(m, 4.6, .08, 'str', .5, .7, 2.2); voice('bass', chord(T + 4.85).b, T + 4.85, .4 * V, { fx: 1 }); },
    greet: () => { n('box', 7, 0, .42, -.1); n('wood', 7, 0, .30, -.1); n('box', 8, .14, .42); n('wood', 8, .14, .30); n('box', 10, .28, .46, .1); n('harp', 10, .28, .3, .1); n('harp', 5, .28, .3, .1); },
    wing: () => { const q = run('wing', 2); z('wing', .30, .95 + .1 * R(), 0, rp()); [8, 10, 9].forEach((u, i) => n('harp', u + q % 3, .04 + i * .075, .20, -.3 + i * .3)); },
    tree: () => { A.duck(5, 5); for (let i = 0; i < 13; i++) n('harp', i, i * .07, .24, -.45 + i * .075); for (const m of chord(T + .9).v) hold(m, .5, .10, 'str', .9, 1.6, 2.6); voice('bass', chord(T + .95).b, T + .95, .42 * V, { fx: 1 }); [[7, .95], [8, 1.35], [9, 2.0], [10, 2.35], [8, 2.75], [12, 3.4]].forEach(([q, d], i) => { n('box', q, d, .42, .1); n('glass', q, d, .18, -.1); n('harp', q - 3, d + .13, .2, i % 2 ? .4 : -.4); }); [11, 10, 8, 7, 5].forEach((q, i) => n('box', q, 3.75 + i * .16, .22, .4 - i * .2)); },
    winter: () => { A.duck(5, 4); held = 0; z('wind', .42); [12, 10, 9, 8, 7, 5, 4, 3].reduce((d, q, i) => { n('glass', q, d, .34, i % 2 ? .35 : -.35); n('box', q, d + .012, .20, i % 2 ? .35 : -.35); return d + .19 + .035 * i; }, .05); hold(74, .6, .12, 'halo', 1.2, 1, 2); hold(69, .6, .10, 'halo', 1.2, 1, 2); },
    /* 光の道が咲く: 一輪ごとに、足もとから先へ音がのぼる */ guide: a => { const q = a ?? run('guide', 1.6), u = [5, 7, 8, 9, 10, 12, 11, 12][Math.min(7, q | 0)]; n('box', u, 0, .30, -.3 + (q % 8) * .085); n('glass', u, .01, .10); },
    /* つぎの彫刻が目を覚ます: 息をすうようにガラスがふくらみ、遠くから二つの音が呼ぶ */ wake: () => { A.duck(3, 1.6); for (const q of [1, 2, 4]) { const h = chord(T); hold(pn(h, ct(h, q)), 0, .13, 'halo', .75, .3, 1.6); } k('glass', 2, .60, .34, -.15); k('glass', 4, .92, .40, .15); k('box', 4, .92, .26, .15); k('box', 5, 1.22, .16, .3); k('box', 4, 1.52, .09, -.3); },
    /* 桃色のひかりが生まれる: 笛がふっと開いて、竪琴がとじる */ pink: () => { const h = chord(T); hold(pn(h, ct(h, 3)), 0, .16, 'flute', .07, .10, .5); hold(pn(h, ct(h, 4)), .16, .17, 'flute', .07, .16, .7); k('harp', 3, 0, .30, -.2); k('harp', 4, .16, .34, .1); k('harp', 5, .30, .26, .25); },
    /* ひかりが地面に入って花になる: しずくが下へ落ち、木の音で根がつき、花がぽんと上がる */ plant: () => { n('drip', 8, 0, .34); n('drip', 6, .09, .34); n('drip', 3, .18, .4); n('wood', 0, .30, .55); n('wood', 3, .30, .3); z('poof', .08, 1.7, .44); n('harp', 7, .46, .40, -.1); n('box', 10, .57, .36, .1); },
    /* 氷のアーケード: 宮殿の楽器 */ chime: (a = 0) => { n('glass', 3 + a, 0, .42, -.4 + a * .09); n('box', 3 + a, .01, .26, -.4 + a * .09); n('wood', a, 0, .22); },
    /* ドレスに花が一輪 */ garland: () => { [3, 4, 5, 6].forEach((q, i) => k(i < 3 ? 'harp' : 'box', q, i * .06, .34, -.2 + i * .13)); },
    /* 雪の壁: 粉雪がさらさら */ wall: () => { z('poof', .22, 1.25); [9, 7, 8].forEach((q, i) => n('box', q, .05 + i * .09, .16, rp())); },
  });
  /* 同じ音が続けて来たら、だんだん控えめに（水・足音・花びら・羽） */ const GAP = { petal: .055, water: .07, wing: .09, guide: .05, step: .12 }, last = {}, tired = {};
  A.play = (name, a) => { const f = S[name]; if (!f || !ok()) return; T = now() + .004; if (T - (last[name] ?? -9) < (GAP[name] || .03)) return; const w = tired[name] = Math.min(4, (tired[name] || 0) * Math.exp(-(T - (last[name] ?? -9)) / 1.4) + 1); last[name] = T; V = db((LV[name] || 0) - 1.6 + .55 * (Math.min(4, A.stage) - 1)) * (GAP[name] ? 1 / (1 + .16 * (w - 1)) : 1); try { f(a); } catch (e) { } };
  // ---- 曲: 一小節ずつ、少し先に組み立てて予約する
  const play = (t, st) => {
    const sec = SONG[seg % 6], cyc = seg / 6 | 0, i = bar % 8, h = sec.c[i], hn = i < 7 ? sec.c[i + 1] : SONG[(seg + 1) % 6].c[0], M = sec.m[i], e = B / 2, hum = () => (R() - .5) * .012; hist.push([t, h]); if (hist.length > 4) hist.shift(); for (const x in LAY) { const g = LAY[x][st]; lv[x] += (g - lv[x]) * (bar + seg ? .34 : .8); if (Math.abs(lv[x]) < .004) lv[x] = 0; }
    const p = (k, m, d, v, pan, o) => v > .002 && voice(k, m, t + d + (o && o.hold ? 0 : hum() + .006), v * (o && o.hold ? 1 : .9 + .2 * R()), { pan, ...o }), arc = .86 + .14 * Math.sin(Math.PI * (i + .5) / 8);
    /* ガラスの余韻 */ if (lv.halo) { const a = pn(h, ct(h, 2 + (i & 1))), b = pn(h, ct(h, 4)); p('halo', a, 0, lv.halo, 0, { hold: [B * .9, B * 1.7, B * 1.8] }); p('halo', st ? a - 12 : b, B * .3, lv.halo * .7, 0, { hold: [B, B * 1.4, B * 1.8] }); }
    /* 旋律: 冬は間をあけて、氷のオルゴールがぽつり、ぽつり。まわるたびに持ち主と飾りが変わる */
    const lead = st < 3 ? 0 : (cyc + seg) % 3, thin = st == 0; M.forEach(([b, m, l], j) => { if (thin && (j && i % 2 || j > 1)) return; const v = lv.box * arc * (b ? .84 : 1) * (lead == 1 ? .6 : 1); p('box', m, b * B, v, .12); if (thin && !j && R() < .55) p('box', m > 80 ? m - 12 : pn(h, ct(h, 5)), (b + 1.5) * B, v * .38, -.4); if (lv.flute) { const o = lead == 1 ? 0 : -12; p('flute', m + o, b * B, lv.flute * arc * (o ? 1.1 : .8), -.1, { hold: [.09, l * B * .86 - .1, .5] }); } if (lv.harp && lead == 2) p('harp', m - 12, b * B, lv.harp * .9, .25); /* 飾り: 長い音のあとに、こだま */ if (!thin && l >= 2 && (cyc + i + R() * 2 | 0) % 2) p('box', pn(h, ct(h, 4 + (R() * 2 | 0))), (b + 1.5) * B, v * .36, -.35); });
    if (thin && !M.length && R() < .7) p('box', pn(h, ct(h, 4 + (R() * 3 | 0))), (R() < .5 ? 1 : 2) * B, lv.box * .5, -.3);
    /* しずく: 八分音符で和音をなぞる。形は小節ごとに変わる */ const PT = [[1, 2, 3, 4, 3, 2], [1, 3, 2, 4, 3, 2], [4, 3, 2, 1, 2, 3], [1, 2, 4, 3, 4, 2]][(bar + seg * 3 + cyc) % 4]; if (lv.drip) for (let q = 0; q < 6; q++) if (R() < (q % 2 ? .62 : .9)) p('drip', pn(h, ct(h, PT[q])), q * e, lv.drip * (q ? .75 : 1), Math.sin(q * 1.9 + bar) * .5);
    /* 木の音と低い支え: ぶん・ちゃ・ちゃ と、流れる形を段で入れかえる */ if (lv.wood) { if ((seg + cyc) % 2) [0, 2, 3, 5, 3, 2].forEach((q, j) => p('wood', pn(h, ct(h, q)) - 12, j * e, lv.wood * (j ? .62 : 1), j % 2 ? .3 : -.3)); else { p('wood', pn(h, ct(h, 0)) - 12, 0, lv.wood, -.2); for (const b of [1, 2]) for (const q of [1, 2]) p('wood', pn(h, ct(h, q)), b * B, lv.wood * .5, .25); } }
    if (lv.bass) { p('bass', h.b, 0, lv.bass, 0); if (i % 4 == 3 && hn.b != h.b) p('bass', (h.b + hn.b) / 2 > h.b ? h.b + 7 > 55 ? h.b : h.b + 7 : h.b, 2 * B, lv.bass * .55, 0); }
    if (lv.harp) { const U = [[0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 2], [0, 2, 1, 3, 2, 4]][(bar * 5 + seg) % 3]; U.forEach((q, j) => p('harp', pn(h, ct(h, q)) - (st > 2 && q < 3 ? 0 : 0), j * e + .01, lv.harp * (j ? .7 : 1), -.45 + q * .18)); if (st > 2 && i == 7) for (let q = 0; q < 8; q++) p('harp', pn(hn, q + 2), 2 * B + q * B / 8, lv.harp * .5, -.4 + q * .1); }
    /* 弦: 和音がゆっくり重なって入れかわる。上の声がそっと答える */ if (lv.str) { h.v.forEach((m, j) => p('str', m, 0, lv.str * (j == 3 ? .7 : 1), 0, { hold: [B * .7, B * 2.2, B * 1.3] })); if (st > 2 && !M.length) p('flute', pn(h, ct(h, 3 + i % 2)), B * .5, lv.flute * .7, .3, { hold: [.3, B * 1.6, .9] }); }
  };
  A.step = (wet = 0) => { if (!c || off || !ext && c.state != 'running') return; const t = now(), st = Math.max(0, Math.min(3, (A.stage | 0) - 1)); if (cnt.wet !== wet) { cnt.wet = wet; brook.gain.setTargetAtTime(.05 * wet, t, 1.2); } if (next < t) next = t + .12; /* 画面が止まっていた時、ためずに いまから */ if (next < t + .5) { play(next, st); next += B * 3; B += (60 / BPM[st] - B) * .4; if (++bar > 7) { bar = 0; seg++; } } };
  A.names = Object.keys(S);
  /* 画面を離れたら止め、もどったら鳴らす。ぶつっと切れないように、すっと小さくしてから */ A.mute = m => { off = m ? 1 : 0; if (!c) return; const t = now(), g = end.gain; clearTimeout(cnt.tm); g.cancelScheduledValues(t); g.setTargetAtTime(m ? 0 : 1, t, m ? .012 : .12); if (m) cnt.tm = setTimeout(() => { if (off && c.suspend) c.suspend(); }, 90); else if (c.state != 'running' && c.resume) { const p = c.resume(); p && p.catch && p.catch(() => { }); } };
  return A;
}
