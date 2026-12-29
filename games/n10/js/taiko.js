(() => {
'use strict';
/* ══════════════════════════════════════════════════════════════════════
   0. 小道具
   ══════════════════════════════════════════════════════════════════════ */
const { PI, sin, cos, abs, min, max, sqrt, pow, exp, floor, hypot, atan2 } = Math;
const TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, rate, dt) => lerp(b, a, exp(-rate * dt));
const easeOut = x => 1 - pow(1 - clamp(x), 3);
const easeBack = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * pow(x - 1, 3) + c * pow(x - 1, 2); };
function makeRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R0 = makeRng(20261229);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* 色は #rrggbb で書き、リニア値の配列にして使う */
function rgb(hex) { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }
function hash2(x, y) { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); }
function noise2(x, y) {
  const xi = floor(x), yi = floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}

/* ══════════════════════════════════════════════════════════════════════
   1. おはやしの曲(自作)
   使う音は レ・ミ・ファ♯・ラ・シ だけ。半音のとなり合わせが1つも無いので、
   いつ、どの太鼓と重なっても濁らない。[音の高さ, 長さ(8分音符いくつ分)]
   ══════════════════════════════════════════════════════════════════════ */
const PHRASE = {
  A: { n: [[81, 1], [81, 1], [83, 1], [86, 1], [83, 1], [81, 1], [78, 2], [78, 1], [81, 1], [83, 1], [81, 1], [78, 1], [76, 1], [74, 2]], c: 'DBDD' },
  B: { n: [[76, 1], [76, 1], [78, 1], [81, 1], [78, 1], [76, 1], [74, 2], [71, 1], [74, 1], [76, 1], [78, 1], [76, 4]], c: 'ADBE' },
  C: { n: [[81, 2], [83, 1], [86, 1], [86, 1], [83, 1], [81, 2], [83, 1], [81, 1], [78, 1], [76, 1], [78, 4]], c: 'DABB' },
  D: { n: [[74, 1], [76, 1], [78, 1], [81, 1], [83, 2], [81, 2], [78, 1], [76, 1], [74, 1], [76, 1], [74, 4]], c: 'DEAD' },
  E: { n: [[86, 2], [83, 2], [81, 1], [83, 1], [86, 2], [83, 1], [81, 1], [78, 1], [81, 1], [83, 4]], c: 'BDAE' }
};
const FORM = 'ABADCCADEDEA';
const ROOT = { D: [50, 57], B: [47, 54], E: [52, 59], A: [45, 52] };
const PENTA = [2, 4, 6, 9, 11];
const TUNE = []; for (const f of FORM) { let t = 0; for (const [m, d] of PHRASE[f].n) { TUNE.push({ m, d, t, c: PHRASE[f].c[floor(t / 4)], first: t === 0, strong: t % 4 === 0 }); t += d; } }
/* 五音音階の中で k 段となりの音 */
const penta = (m, k) => { let x = m; const s = k < 0 ? -1 : 1; for (let i = 0; i < abs(k); i++) do x += s; while (!PENTA.includes(((x % 12) + 12) % 12)); return x; };

/* 太鼓:大きい順に0〜6。x,y,z は皮のまん中、r は皮の半径、tilt は手前への傾き、m は音の高さ、move は踊りの形 */
const DRUMS = [
  { r: 1.22, x: 0, y: 4.02, z: -2.62, tilt: 1.50, yaw: 0, m: 38, hue: '#ff5a4a', kind: 'big' },
  { r: 1.06, x: -4.05, y: 1.36, z: 4.55, tilt: .80, yaw: .30, m: 45, hue: '#ff7b3d', kind: 'naga' },
  { r: .92, x: 4.10, y: 1.24, z: 4.65, tilt: .80, yaw: -.30, m: 47, hue: '#ffc23a', kind: 'naga' },
  { r: .74, x: -2.22, y: 1.00, z: 5.25, tilt: .82, yaw: .17, m: 50, hue: '#7ed957', kind: 'oke' },
  { r: .64, x: 2.42, y: .92, z: 5.30, tilt: .82, yaw: -.17, m: 54, hue: '#45c8ff', kind: 'oke' },
  { r: .52, x: -.74, y: .80, z: 5.62, tilt: .84, yaw: .05, m: 57, hue: '#a98bff', kind: 'shime' },
  { r: .44, x: .92, y: .74, z: 5.66, tilt: .84, yaw: -.06, m: 62, hue: '#ff8ac0', kind: 'shime' }
];

/* ══════════════════════════════════════════════════════════════════════
   2. ついてくるお囃子
   曲が先に流れて子どもが合わせるのではなく、お囃子が子どもに合わせる。
   ・1回叩くと、旋律がその瞬間に1音すすむ(だから必ず太鼓と重なる)
   ・叩く間があくと、まん中に小さな合いの手が入る
   ・叩くのをやめると、お囃子が自分でゆっくり続ける
   ══════════════════════════════════════════════════════════════════════ */
function makeFollow() {
  const c = { q: .27, iti: .54, conf: 0, last: -9, lastMel: -9, next: 0, fill: 1e9, n: 0, live: false, taps: 0 };
  /* durOf():つぎの旋律の音の長さ(8分音符いくつ分か)。emit(種類, 時刻, 自分で鳴ったか) */
  c.start = t => { c.next = t; c.fill = 1e9; };
  c.run = (t, durOf, emit) => {
    for (let i = 0; i < 24; i++) {
      if (c.fill <= t && c.fill < c.next) { emit('fill', c.fill, true); c.fill = c.live ? 1e9 : c.fill + c.q * 2; continue; }
      if (c.next > t) break;
      const T = c.next; c.live = false; const d = emit('mel', T, true) || durOf(); c.lastMel = T; c.next = T + c.q * d; c.fill = T + c.q * (d > 1 ? 1 : .5);
    }
  };
  c.hit = (t, emit) => {
    const iti = t - c.last; c.last = t; c.taps++;
    if (iti < 1.6 && iti > .05) {
      const r = abs(Math.log(iti / c.iti)); c.conf = lerp(c.conf, r < .3 ? 1 : 0, .4); c.iti = r > .7 ? iti : lerp(c.iti, iti, .5);
      let h = c.iti; while (h > .40) h /= 2; while (h < .20) h *= 2; c.q = clamp(lerp(c.q, h, .2), .21, .38);
    } else if (iti >= 1.6) { c.conf = 0; c.iti = .54; }
    c.live = true;
    if (t - c.lastMel > .14) { emit('mel', t, false); c.lastMel = t; } else emit('orn', t, false);
    c.next = t + clamp(c.iti * 1.6, .62, 1.3); c.fill = c.iti > .30 && c.conf > .45 ? t + c.iti * .5 : 1e9;
  };
  return c;
}

/* ══════════════════════════════════════════════════════════════════════
   3. 音づくり
   全部の音を起動時にこの場で計算する(録音素材なし)。Worker の中で動く。
   ══════════════════════════════════════════════════════════════════════ */
function synthCore() {
  const SR = 44100, TAU = Math.PI * 2;
  let seed = 7;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const noise = () => rnd() * 2 - 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const buf = s => new Float32Array(Math.ceil(s * SR));
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function biquad(type, f, q) {
    const w = TAU * Math.min(f, SR * .45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return x => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  function filt(b, ...fs) { for (let i = 0; i < b.length; i++) { let x = b[i]; for (const f of fs) x = f(x); b[i] = x; } return b; }
  function fadeEdges(b, a = .0015, r = .03) {
    const A = a * SR | 0, R = r * SR | 0, n = b.length;
    for (let i = 0; i < A; i++) b[i] *= i / A;
    for (let i = 0; i < R; i++) b[n - 1 - i] *= i / R;
    return b;
  }
  function peak(b, p) { let m = 1e-9; for (const x of b) m = Math.max(m, Math.abs(x)); const g = p / m; for (let i = 0; i < b.length; i++) b[i] *= g; return b; }
  function rms(b, r, t0 = .25, t1 = 1.4) {
    let s = 0, n = 0; const a = Math.min(b.length, t0 * SR | 0), z = Math.min(b.length, t1 * SR | 0);
    for (let i = a; i < z; i++) { s += b[i] * b[i]; n++; }
    const g = r / Math.sqrt(s / Math.max(1, n) + 1e-12); for (let i = 0; i < b.length; i++) b[i] *= g; return b;
  }
  /* 減衰する倍音の和(弦をはじく・板をたたく) */
  function modal(sec, list) {
    const b = buf(sec);
    for (const [f, a, d, ph = 0] of list) {
      if (f > 9000) continue;
      const w = TAU * f / SR, k = 2 * Math.cos(w), g = Math.exp(-1 / (d * SR));
      let s1 = Math.sin(ph - w), s2 = Math.sin(ph - 2 * w), e = a;
      for (let i = 0; i < b.length; i++) { const s = k * s1 - s2; s2 = s1; s1 = s; b[i] += s * e; e *= g; if (e < 1e-6) break; }
    }
    return b;
  }
  /* 胴の響き:たくさんの小さな共鳴の山。ビブラートで倍音がこの山を横切るので音が生きる */
  function body(peaks, lowCut, highCut) {
    const T = new Float32Array(1200);
    for (let i = 0; i < T.length; i++) {
      const f = i * 10 + 1; let g = .32;
      for (const [pf, pg, bw] of peaks) { const x = (f - pf) / bw; g += pg / (1 + x * x); }
      g *= 1 / (1 + Math.pow(f / highCut, 3)) * (f / (f + lowCut));
      T[i] = g;
    }
    return f => T[Math.min(1199, f / 10 | 0)];
  }
  /* 持続音:倍音ごとの強さを少しずつ動かしながら足し合わせる */
  function sustain(o) {
    const n = Math.ceil(o.sec * SR), b = new Float32Array(n), f = o.f, K = Math.max(2, Math.min(o.K, Math.floor(7600 / f)));
    const amp = new Float32Array(K + 1), tgt = new Float32Array(K + 1);
    let th = o.ph || 0, drift = 0, dv = 0;
    const jit = o.jit || 0, vd = o.vibDepth || 0, vr = o.vibRate || 5.4, vph = o.vibPh || 0;
    for (let i = 0; i < n; i += 64) {
      const t = i / SR, von = sm(o.vibOn || .25, (o.vibOn || .25) + .45, t);
      dv = dv * .97 + noise() * jit; drift = drift * .985 + dv * .1;
      const v = Math.sin(TAU * vr * t + vph) * vd * von, fr = f * (1 + v + drift) * (o.scoop ? 1 - o.scoop * Math.exp(-t * 28) : 1);
      const br = o.bright ? o.bright(t) : 1;
      for (let k = 1; k <= K; k++) tgt[k] = o.amp(k, fr * k, br, t) * (1 + (o.trem || 0) * von * Math.sin(TAU * vr * t + vph + .6));
      if (i === 0) amp.set(tgt);
      const w = TAU * fr / SR, end = Math.min(n, i + 64);
      const step = new Float32Array(K + 1); for (let k = 1; k <= K; k++) step[k] = (tgt[k] - amp[k]) / 64;
      for (let j = i; j < end; j++) {
        th += w; const c2 = 2 * Math.cos(th); let s1 = Math.sin(th), s0 = 0, sum = 0;
        for (let k = 1; k <= K; k++) { sum += s1 * amp[k]; amp[k] += step[k]; const s = c2 * s1 - s0; s0 = s1; s1 = s; }
        b[j] = sum;
      }
    }
    const A = o.att, e = o.env || (() => 1);
    for (let j = 0; j < n; j++) { const t = j / SR; b[j] *= (1 - Math.exp(-t / A * 3)) * sm(0, A * .7, t) * e(t); }
    return b;
  }
  function addNoise(b, amt, fs, env) { for (let i = 0; i < b.length; i++) { let x = noise(); for (const f of fs) x = f(x); b[i] += x * amt * env(i / SR); } return b; }

  const KOTO = body([[260, .7, 60], [520, .8, 110], [980, .5, 200], [2100, .50, 600], [3400, .30, 700]], 120, 5400);
  const V = {
    /* 琴:旋律の芯。はじいた瞬間がまるい */
    koto(m) {
      const f = hz(m), L = [], p = .17, T = .95 * Math.pow(.5, (m - 62) / 22);
      for (let k = 1; k <= 20; k++) L.push([f * k * Math.sqrt(1 + .00008 * k * k), Math.sin(Math.PI * k * p) / Math.pow(k, 1.0) * (.40 + KOTO(f * k)), T / (1 + .20 * k + .035 * k * k)]);
      const b = modal(2.0, L); addNoise(b, .20, [biquad('bp', 1900, .8)], t => Math.exp(-t / .007));
      return peak(fadeEdges(filt(b, biquad('lp', 5800, .6)), .0015, .2), .8);
    },
    /* 篠笛:息の音がまじる明るい笛 */
    fue(m) {
      const f = hz(m), sp = [0, 1, .60, .36, .18, .10, .05], hi = Math.max(0, (m - 74) / 24);
      const b = sustain({ sec: 2.0, f, K: 6, att: .035, vibDepth: .0060, vibRate: 5.6, vibOn: .22, trem: .16, jit: .0003, scoop: .03,
        bright: t => .78 + .3 * Math.exp(-t * 9), amp: (k, fk, br) => sp[k] * Math.pow(br, k - 1) * (k > 1 ? 1 - hi * .55 : 1) });
      addNoise(b, .7, [biquad('bp', f * 1.01, 5), biquad('lp', 5200, .7)], t => sm(0, .03, t) * (.5 + 1.2 * Math.exp(-t / .05)));
      addNoise(b, .085, [biquad('bp', 3300, .6)], t => sm(0, .02, t) * (.4 + 2 * Math.exp(-t / .04)));
      return fadeEdges(rms(filt(b, biquad('lp', 6600, .6)), .2, .1, 1.0), .004, .1);
    },
    /* 低い弦:曲の足もと */
    bass(m) {
      const f = hz(m), L = [], T = .75; for (let k = 1; k <= 16; k++) L.push([f * k, Math.sin(Math.PI * k * .22) / Math.pow(k, 1.1) * (k < 6 ? 1.3 : .8), T / (1 + .24 * k + .02 * k * k)]);
      const b = modal(1.7, L); addNoise(b, .3, [biquad('bp', 220, 1.2)], t => Math.exp(-t / .016));
      return peak(fadeEdges(filt(b, biquad('lp', 1500, .6)), .003, .2), .8);
    },
    /* 鈴の音:提灯がともる時、花火の余韻 */
    bell(m) {
      const f = hz(m), s = Math.pow(.5, (m - 77) / 24), b = modal(2.2, [[f, 1, .62 * s], [f * 1.0016, .35, .8 * s], [f * 2.756, .26, .18 * s], [f * 2, .06, .28 * s]]);
      return peak(fadeEdges(filt(b, biquad('lp', 5600, .6)), .003, .2), .8);
    }
  };
  const ZONES = { koto: [57, 88, 3], fue: [68, 89, 3], bass: [38, 53, 3], bell: [74, 98, 3] };

  /* 太鼓:皮のいくつもの揺れ方を重ね、小さな端末でも聞こえるよう胴の鳴りを足す。k は大きさの順(0が最大) */
  function don(m, k, alt) {
    const f = hz(m), big = 1 - k / 6, sec = .7 + .9 * big, b = buf(sec), T = .13 + .26 * big, md = [[1, 1, 1], [1.5 + alt * .012, .62, .62], [1.98, .46 + .30 * big, .50], [2.46, .34 + .34 * big, .40], [3.02, .22 + .30 * big, .32], [3.9, .13 + .24 * big, .24], [5.1, .05 + .16 * big, .18]].map(x => [...x, 0]);
    const n1 = biquad('lp', 380 + 420 * (1 - big), .7), n2 = biquad('bp', 760 + 620 * (1 - big), .9), n3 = biquad('bp', 210 + 60 * k, 1.6), n4 = biquad('bp', 1900 + 180 * k, .8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR, g = 1 + (.20 + .12 * big) * Math.exp(-t / .024); let s = 0;
      for (const q of md) { q[3] += TAU * f * q[0] * g / SR; s += Math.sin(q[3]) * q[1] * Math.exp(-t / (T * q[2])); }
      const w = noise(); s = Math.tanh(s * (1.1 + .5 * big)) + n3(w) * 2.2 * Math.exp(-t / (.05 + .05 * big)) + n1(w) * 1.5 * Math.exp(-t / .022) + n2(w) * 1.15 * Math.exp(-t / .013) + n4(w) * .62 * Math.exp(-t / .008);
      b[i] = s * sm(0, .0016, t);
    }
    return peak(fadeEdges(filt(b, biquad('lp', 3200 + 1600 * (1 - big), .6)), .001, .2), .85);
  }
  /* ふちを打つ「カッ」。木の短い音 */
  function ka(k) { const f = 620 + 62 * k, b = modal(.3, [[f, 1, .030], [f * 1.62, .55, .022], [f * 2.41, .30, .014]]); addNoise(b, .35, [biquad('bp', f * 1.4, 1)], t => Math.exp(-t / .006)); return peak(fadeEdges(filt(b, biquad('lp', 3200, .6)), .0012, .05), .7); }

  const FX = {
    pop() { const b = buf(.35); let th = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; th += TAU * (330 + 420 * (1 - Math.exp(-t / .035))) / SR; b[i] = Math.sin(th) * Math.exp(-t / .06) * sm(0, .006, t); } return peak(fadeEdges(b), .5); },
    hop() { const b = buf(.3); let th = 0; const n = biquad('lp', 500, .7); for (let i = 0; i < b.length; i++) { const t = i / SR; th += TAU * (170 + 90 * Math.exp(-t / .03)) / SR; b[i] = Math.sin(th) * Math.exp(-t / .05) * sm(0, .004, t) + n(noise()) * .9 * Math.exp(-t / .03); } return peak(fadeEdges(b), .5); },
    /* 手拍子:何匹もの小さな手が、わずかにずれて重なる */
    clap() { const b = buf(.32), f = biquad('bp', 1250, .8), g = biquad('lp', 3800, .7), at = [0, .007, .013, .021, .031]; for (let i = 0; i < b.length; i++) { const t = i / SR; let e = 0; at.forEach((a, j) => { if (t >= a) e += Math.exp(-(t - a) / (j === 4 ? .045 : .006)) * (j === 4 ? .8 : .7) * sm(a, a + .0015, t); }); b[i] = g(f(noise())) * e; } return peak(fadeEdges(b), .5); },
    /* 当たり鉦:高いが、まるく短い */
    kane() { const b = modal(.5, [[1480, 1, .060], [2217, .55, .040], [2960, .36, .034], [3730, .20, .024], [4650, .10, .018]]); return peak(fadeEdges(filt(b, biquad('lp', 5000, .6)), .002, .1), .4); },
    /* 花火がのぼる「ひゅう」 */
    hyu() { const b = buf(1.35), n = biquad('bp', 900, 3); let th = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, u = t / 1.3, f = 440 + 420 * Math.pow(u, .7) + 9 * Math.sin(TAU * 7 * t); th += TAU * f / SR; b[i] = (Math.sin(th) * .55 + n(noise()) * .9) * sm(0, .12, t) * (1 - sm(.75, 1.28, t)); } return peak(fadeEdges(b, .01, .05), .4); },
    /* 遠くでひらく「ぽーん」。低くやわらかい */
    boom() { const b = buf(1.9), l = biquad('lp', 260, .7), l2 = biquad('lp', 900, .6); let th = 0; for (let i = 0; i < b.length; i++) { const t = i / SR, w = noise(); th += TAU * (74 + 60 * Math.exp(-t / .05)) / SR; b[i] = (Math.sin(th) * .9 * Math.exp(-t / .22) + Math.sin(2 * th) * .5 * Math.exp(-t / .13) + l(w) * 2.4 * Math.exp(-t / .30) + l2(w) * .5 * Math.exp(-t / .09)) * sm(0, .010, t); } return peak(fadeEdges(b, .003, .4), .8); },
    /* 光がこぼれる「ぱらぱら」 */
    para() { const b = buf(1.6), f = biquad('bp', 2300, .7), g = biquad('lp', 4600, .6); let e = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; if (rnd() < .0011 * (1 - t / 1.6)) e = .3 + rnd() * .7; e *= .993; b[i] = g(f(noise())) * e * sm(0, .1, t) * Math.exp(-t / .7); } return peak(fadeEdges(b, .01, .2), .35); },
    /* 炎がふくらむ「ぼわっ」 */
    flare() { const b = buf(.9), f = biquad('lp', 520, .6), g = biquad('bp', 240, .8); for (let i = 0; i < b.length; i++) { const t = i / SR, w = noise(); b[i] = (f(w) + g(w)) * sm(0, .10, t) * Math.exp(-t / .20) * (1 + .3 * Math.sin(TAU * 13 * t)); } return peak(fadeEdges(b, .01, .15), .5); },
    /* みんなの「わっ」:母音の形をした、まるい合唱 */
    wah() { const n = Math.ceil(.75 * SR), o = new Float32Array(n), VW = body([[720, 1.2, 90], [1150, .7, 110], [2600, .18, 240]], 80, 3000);
      [[62, 0], [66, .012], [69, .02], [74, .006], [78, .026]].forEach(([m, dl], j) => { const f = hz(m), x = sustain({ sec: .7, f, K: 18, att: .035, ph: j, vibDepth: .004, vibRate: 5.2 + j * .2, vibOn: .1, jit: .0008, scoop: .10, bright: () => 1, amp: (k, fk) => Math.pow(k, -.9) * VW(fk), env: t => 1 - sm(.18, .62, t) }); const D = dl * SR | 0; for (let i = 0; i + D < n && i < x.length; i++) o[i + D] += x[i]; });
      return peak(fadeEdges(filt(o, biquad('lp', 2800, .6)), .004, .1), .5); },
    chirp() { const b = buf(.9); let th = 0; const N = [[0, .11, 2100, 2500], [.17, .1, 2400, 2100], [.33, .22, 1900, 2350]]; for (let i = 0; i < b.length; i++) { const t = i / SR; let e = 0, f = 2000; for (const [a, d, f0, f1] of N) if (t >= a && t < a + d) { const x = (t - a) / d; e = Math.sin(Math.PI * x) ** 2; f = f0 + (f1 - f0) * Math.sin(x * 1.5); } th += TAU * f / SR; b[i] = Math.sin(th) * e; } return peak(fadeEdges(b), .3); }
  };
  /* 継ぎ目のない環境音:夜の虫と、薪のはぜる音 */
  function crickets() {
    const N = 6 * SR, o = new Float32Array(N);
    for (const [f, rate, per, ph, a] of [[2093, 21, 2, 0, 1], [2349, 26, 3, 1.1, .7], [1760, 17, 1.5, .4, .5]])
      for (let i = 0; i < N; i++) { const t = i / SR, c = ((t + ph) % per) / per, e = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, c / .62))), 1.5); o[i] += a * e * Math.sin(TAU * Math.round(f * 6) / 6 * t) * (.5 - .5 * Math.cos(TAU * rate * t)); }
    return peak(o, .3);
  }
  function fire() {
    const N = 7 * SR, X = SR, b = new Float32Array(N + X), f = biquad('lp', 300, .6), g = biquad('bp', 1100, .8), h = biquad('lp', 2400, .7); let e = 0;
    for (let i = 0; i < b.length; i++) { const t = i / SR, w = noise(); if (rnd() < .00016) e = .25 + rnd() * .75; e *= .9965; b[i] = f(w) * (.55 + .25 * Math.sin(TAU * t / 7 * 3) + .2 * Math.sin(TAU * t / 7 * 8)) + h(g(noise())) * e * 1.5; }
    const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = i < X ? b[i] * Math.sqrt(i / X) + b[N + i] * Math.sqrt(1 - i / X) : b[i]; return peak(o, .5);
  }
  /* 木立に囲まれた広場の響き(やわらかい残響) */
  function hall() {
    const n = 2.3 * SR | 0, L = new Float32Array(n), R = new Float32Array(n);
    for (const [ch, s] of [[L, 11], [R, 29]]) {
      seed = s * 7919; let y = 0, y2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR, c = .10 + .42 * Math.exp(-t * 2.6);
        y += (noise() - y) * c; y2 += (y - y2) * Math.min(1, c * 1.8);
        ch[i] = y2 * Math.exp(-t / .48) * sm(0, .035, t) * 1.6;
      }
      for (const [d, a] of [[.013, .5], [.021, .42], [.034, .34], [.047, .28], [.062, .2]]) { const p = (d + s * .00013) * SR | 0; for (let j = 0; j < 40; j++) ch[p + j] += a * Math.sin(Math.PI * j / 40) * .22; }
      const f = biquad('hp', 160, .7); filt(ch, f);
    }
    let e = 0; for (let i = 0; i < n; i++) e += L[i] * L[i]; const g = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
    return [L, R];
  }
  /* 必要になる順に作る:まず太鼓、つぎに旋律 */
  function* jobs(drums) {
    for (let i = 1; i < drums.length; i++) { seed = i * 77; yield ['don:' + i, [don(drums[i], i, 0)]]; }
    seed = 5; yield ['don:0', [don(drums[0], 0, 0)]];
    for (const k of ['hop', 'pop', 'clap', 'kane']) { seed = k.length * 31; yield ['fx:' + k, [FX[k]()]]; }
    for (let i = 0; i < drums.length; i++) { seed = i * 41 + 3; yield ['ka:' + i, [ka(i)]]; }
    yield ['ir', hall()];
    for (const id of ['koto', 'fue', 'bass', 'bell']) { const [a, z, st] = ZONES[id]; for (let m = a; m <= z; m += st) { seed = m * 131 + id.length; yield [id + ':' + m, [V[id](m)]]; } }
    for (const k of ['wah', 'hyu', 'boom', 'para', 'flare', 'chirp']) { seed = k.length * 57 + 9; yield ['fx:' + k, [FX[k]()]]; }
    yield ['fire', [fire()]]; yield ['crickets', [crickets()]];
  }
  return { SR, ZONES, jobs };
}

/* ══════════════════════════════════════════════════════════════════════
   4. 音の出口
   太鼓とお囃子を別々の道に通し、叩いた瞬間はお囃子が一歩さがる。
   ══════════════════════════════════════════════════════════════════════ */
const MIX = { koto: [.27, .10, .30], fue: [.185, .05, .55], bass: [.21, .10, .12], bell: [.10, .14, .60] };  /* [音量, 余韻, 響きへ送る量] */
const audio = {
  ctx: null, buf: {}, chan: {}, ZONES: null, off: 0, last: '', voices: 0, heat: 0,
  prepare(order) {
    const put = (k, d) => { this.raw[k] = d; if (this.ctx) this.toBuffer(k); }; this.raw = {}; const core = synthCore(); this.ZONES = core.ZONES; this.SR = core.SR;
    const slow = () => { const it = core.jobs(order); const go = () => { const t = performance.now(); let r; do { r = it.next(); if (!r.done) put(...r.value); } while (!r.done && performance.now() - t < 6); if (!r.done) setTimeout(go, 12); }; go(); };
    try {
      const url = URL.createObjectURL(new Blob([`const c=(${synthCore.toString()})();onmessage=e=>{for(const [k,d] of c.jobs(e.data))postMessage([k,d],d.map(x=>x.buffer))}`], { type: 'text/javascript' }));
      const w = new Worker(url); let got = 0; w.onmessage = e => { got++; put(...e.data); }; w.onerror = () => { if (!got) slow(); }; w.postMessage(order);
    } catch (e) { slow(); }
  },
  toBuffer(k) {
    const d = this.raw[k]; if (!d || this.buf[k]) return; const b = this.ctx.createBuffer(d.length, d[0].length, this.SR); d.forEach((x, i) => b.getChannelData(i).set(x)); this.buf[k] = b; delete this.raw[k];
    if (k === 'ir') this.conv.buffer = b; if (k === 'fire' || k === 'crickets') this.loop(k);
  },
  open() {
    if (this.ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 対応していない端末 */ }
    const c = this.ctx = new AC({ latencyHint: 'interactive' }), g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    this.out = g(.92, c.destination);
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -11; lim.knee.value = 9; lim.ratio.value = 9; lim.attack.value = .003; lim.release.value = .14; lim.connect(this.out);
    const tone = c.createBiquadFilter(); tone.type = 'highshelf'; tone.frequency.value = 1500; tone.gain.value = 3.5; tone.connect(lim);
    this.bus = g(.66, tone); this.conv = c.createConvolver(); const wet = g(.55, tone); this.conv.connect(wet); this.send = g(1, this.conv);
    this.duck = g(1, this.bus); this.duckSend = g(1, this.send); this.band = g(1, this.duck); this.bandSend = g(1, this.duckSend); this.drums = g(1, this.bus); this.drumSend = g(.16, this.send); this.fxOut = g(1, this.bus);
    for (const id in MIX) { const v = g(1, this.band), s = g(MIX[id][2], this.bandSend); v.connect(s); this.chan[id] = v; }
    for (const k of Object.keys(this.raw)) this.toBuffer(k);
  },
  unlock() { this.open(); if (!this.ctx || this.ctx.state === 'running' || document.hidden) return; const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); },
  loop(k) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.bus); s.start(); this[k + 'G'] = g; },
  get now() { return this.ctx ? this.ctx.currentTime : 0; },
  get running() { return !!this.ctx && this.ctx.state === 'running'; },
  src(b, t, rate, v, pan, to, wet) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); let o = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.75, .75); g.connect(p); o = p; } o.connect(to); let w = null; if (wet) { w = c.createGain(); w.gain.value = wet; o.connect(w); w.connect(this.send); }
    s.start(t); this.voices++; s.onended = () => { this.voices--; o.disconnect(); if (w) w.disconnect(); }; return { s, g };
  },
  /* 太鼓。続けて速く叩くほど一打は少しやさしくなり、うるさくならない */
  drum(i, v = 1, rim = false, pan = 0, when = 0) {
    if (!this.running) return false; const b = this.buf[(rim ? 'ka:' : 'don:') + i]; if (!b) return false; const c = this.ctx, t = max(c.currentTime, when); this.heat = min(1.6, this.heat * exp(-max(0, t - (this.ht || 0)) * 2.4) + .34); this.ht = t;
    const soft = 1 / (1 + max(0, this.heat - .5) * 1.25), k = v * soft * (rim ? .34 : [.66, .64, .64, .62, .60, .56, .52][i]); const n = this.src(b, t, 1 + (R0() - .5) * .024, k, pan, this.drums, rim ? .10 : .13);
    if (this.lastDrum && this.lastDrum.i === i) this.lastDrum.g.gain.setTargetAtTime(0, t, .03); this.lastDrum = { i, g: n.g };
    const d = this.duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(.36, t, .004); d.setTargetAtTime(1, t + .20, .15); return true;
  },
  note(id, m, when, dur, v, ring) {
    if (!this.running) return null; const z = this.ZONES[id], zm = clamp(z[0] + Math.round((m - z[0]) / z[2]) * z[2], z[0], z[0] + floor((z[1] - z[0]) / z[2]) * z[2]), b = this.buf[id + ':' + zm]; if (!b) return null;
    const c = this.ctx, t = max(when, c.currentTime), s = c.createBufferSource(), g = c.createGain(), X = MIX[id], hold = ring || dur, a = X[0] * v; s.buffer = b; s.playbackRate.value = pow(2, (m - zm) / 12);
    g.gain.setValueAtTime(a, t); g.gain.setTargetAtTime(0, t + hold, X[1]); s.connect(g); g.connect(this.chan[id]); s.start(t); s.stop(t + hold + X[1] * 7); this.voices++; s.onended = () => { this.voices--; g.disconnect(); };
    return { g, end: t + hold };
  },
  release(h, t) { if (h && this.ctx && t < h.end) { t = max(t, this.ctx.currentTime); h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, .035); } },
  fx(k, { v = 1, rate = 1, pan = 0, when = 0, wet = .3 } = {}) { if (!this.running) return; const b = this.buf['fx:' + k]; if (b) this.src(b, max(this.ctx.currentTime, when), rate, v * .5, pan, this.fxOut, wet); },
  set(param, v, tc = .15) { if (this.ctx) param.setTargetAtTime(v, this.ctx.currentTime, tc); }
};

/* ══════════════════════════════════════════════════════════════════════
   5. 描画の土台:レンダラ、共有ユニフォーム、材質、仕上げ(にじむ光・色調)
   ══════════════════════════════════════════════════════════════════════ */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x101828, 1);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x2a2450, .015);
const camera = new THREE.PerspectiveCamera(34, 1.4, .5, 140);

/* すべてのシェーダーが同じ入れ物を見る */
const U = {
  uTime: { value: 0 }, uBeat: { value: 0 }, uWind: { value: 1 }, uDance: { value: 0 }, uNight: { value: 0 }, uPulse: { value: 0 },
  uKeyDir: { value: V3(-.45, .75, .5).normalize() }, uKeyCol: { value: new THREE.Color() }, uAmbCol: { value: new THREE.Color() }, uRim: { value: new THREE.Color() },
  uFogCol: { value: new THREE.Color() }, uFogDen: { value: .02 }, uGlow: { value: .0 }, uPx: { value: 1 },
  uFireA: { value: new THREE.Vector4(-6.9, 3, -3.2, 0) }, uFireB: { value: new THREE.Vector4(6.9, 3, -3.2, 0) }, uWarm: { value: new THREE.Color('#ff9a48') }, uLamp: { value: 0 }, uFlash: { value: new THREE.Color(0, 0, 0) }
};
const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 2); key.castShadow = true;
Object.assign(key.shadow.camera, { left: -10.5, right: 10.5, top: 9, bottom: -8, near: 4, far: 40 });
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .035; key.shadow.radius = 3.2;
key.position.set(-8, 15, 11); key.target.position.set(0, 1, 0); scene.add(key, key.target);
/* 篝火ふたつと、提灯の明かり */
const fireLight = [-1, 1].map(s => { const l = new THREE.PointLight(0xff8a3c, 0, 30, .7); l.position.set(s * 6.7, 3.4, -2.9); scene.add(l); return l; });
const lampLight = new THREE.PointLight(0xffc27a, 0, 30, 1.0); lampLight.position.set(0, 7.4, 5.5); scene.add(lampLight);
const GLSL_FIRE = `uniform vec4 uFireA,uFireB; uniform vec3 uWarm,uFlash; uniform float uLamp;
vec3 fireAt(vec3 p,vec3 n){ vec3 a=uFireA.xyz-p,b=uFireB.xyz-p,c=vec3(0.,7.,3.)-p; float da=dot(a,a),db=dot(b,b);
 float l=uFireA.w*(dot(n,a)/sqrt(da)*.5+.5)/(1.+da*.055)+uFireB.w*(dot(n,b)/sqrt(db)*.5+.5)/(1.+db*.055)+uLamp*(dot(n,normalize(c))*.5+.5)/(1.+dot(c,c)*.012);
 return uWarm*l+uFlash; }`;

const GLSL_NOISE = `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
/* 風のゆれ + 拍に合わせたゆれ。h=根元からの高さ、ph=木ごとのずれ */
const GLSL_SWAY = `
uniform float uTime,uBeat,uWind,uDance;
vec3 swayOff(float h,float ph,float side){
  float w=sin(uTime*.8+ph)*.6+sin(uTime*1.9+ph*2.3)*.25;
  float b=sin(uBeat*3.14159265);
  float bend=h*h*(.0016*w*uWind+.0092*uDance*b*side);
  float hop=h*.026*uDance*abs(sin(uBeat*3.14159265));
  return vec3(bend,hop-bend*bend*.35,bend*.25*sin(ph));
}`;

/* ぬいぐるみの布地:細かい毛羽、逆光でふちが光る */
function plushMaterial(fuzz = 1) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, envMapIntensity: .35 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRim: U.uRim, uFuzz: { value: fuzz } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; uniform vec3 uRim; uniform float uFuzz;' + GLSL_NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float nz=vnoise(vOP*46.)*.6+vnoise(vOP*105.)*.4; float nl=vnoise(vOP*7.);
        diffuseColor.rgb*=1.+uFuzz*((nz-.5)*.34+(nl-.5)*.14);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 q=vOP*78.; float e=.5; vec3 g=vec3(vnoise(q+vec3(e,0,0))-vnoise(q-vec3(e,0,0)),vnoise(q+vec3(0,e,0))-vnoise(q-vec3(0,e,0)),vnoise(q+vec3(0,0,e))-vnoise(q-vec3(0,0,e))); normal=normalize(normal-g*.17*uFuzz); }`)
      .replace('#include <opaque_fragment>', `{ float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); float fr=pow(1.-nv,2.6);
        outgoingLight+=(diffuseColor.rgb*.75+.12)*uRim*fr*(.55+.45*uFuzz)*(normal.y*.45+.75); }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'plush';
  return m;
}
/* 楽器・小物:頂点ごとに 粗さ/金属/発光 を持つ */
function propMaterial(sway) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRim: U.uRim, uGlow: U.uGlow, uTime: U.uTime, uBeat: U.uBeat, uWind: U.uWind, uDance: U.uDance });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rm; varying vec3 vRM; varying vec3 vOP;' + (sway ? 'attribute vec4 aRoot;' + GLSL_SWAY : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM=rm; vOP=position;' + (sway ? 'transformed+=swayOff(max(0.,position.y-aRoot.y),aRoot.w,aRoot.x>0.?-1.:1.);' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRM; varying vec3 vOP; uniform vec3 uRim; uniform float uGlow;' + GLSL_NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (sway ? 'diffuseColor.rgb*=.72+.56*vnoise(vec3(vOP.x*9.,vOP.y*1.6,vOP.z*9.));' : 'diffuseColor.rgb*=1.+(vnoise(vec3(vOP.x*34.,vOP.y*7.,vOP.z*34.))-.5)*.22*step(.3,vRM.x)*(1.-vRM.y);'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRM.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRM.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vRM.z*(.12+uGlow);')
      .replace('#include <opaque_fragment>', `{ float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); outgoingLight+=(diffuseColor.rgb*.6+.05)*uRim*pow(1.-nv,3.)*.6; }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'prop' + (sway ? 1 : 0);
  return m;
}
const matPlush = plushMaterial(1), matSkin = plushMaterial(.25), matProp = propMaterial(false), matTrunk = propMaterial(true);
matSkin.roughness = .55;
const matCloth = propMaterial(false); matCloth.side = THREE.DoubleSide; matCloth.envMapIntensity = .3; matCloth.customProgramCacheKey = () => 'cloth';

/* ── 仕上げ:HDRで描き、明るい所だけにじませ、色調を整える ── */
const post = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(g); quad.frustumCulled = false; const sc = new THREE.Scene(); sc.add(quad);
  const vs = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
  const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  const down = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first;
    vec3 s(vec2 o){ vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(24.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,1.9,l)/(1.+l*.12);} return c; }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; gl_FragColor=vec4(c,1.); }`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  const up = mk(`varying vec2 vUv; uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float k;
    void main(){ vec3 c=texture2D(t,vUv).rgb*.25; for(int i=0;i<4;i++){ vec2 a=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.); c+=texture2D(t,vUv+a*px).rgb*.125; vec2 d=i==0?vec2(1.):i==1?vec2(-1.,1.):i==2?vec2(1.,-1.):vec2(-1.); c+=texture2D(t,vUv+d*px).rgb*.0625; }
    gl_FragColor=vec4(texture2D(b,vUv).rgb+c*k,1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .9 } });
  const out = mk(`varying vec2 vUv; uniform sampler2D t; uniform sampler2D b; uniform float bloom,uNight,uTime,expo,fade; uniform vec3 fadeCol;
    vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); const float s=.76; if(p<s) return c; float d=1.-s; float n=1.-d*d/(p+d-s); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
    void main(){ vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bloom*mix(.30,1.,smoothstep(.15,.85,uNight));   /* 明るい夕方は、にじみを弱く(白い毛や赤いはっぴが白く飛ばないように) */
 c*=expo;
      vec2 q=vUv-.5; float v=1.-dot(q,q)*mix(.42,.75,uNight); c*=v;
      float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,mix(1.1,1.14,uNight));
      c=mix(c,c*vec3(.93,.98,1.09)+vec3(.0,.002,.010),uNight*.7); c=neutral(max(c,0.));
      c=mix(fadeCol,c,fade);
      c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uTime)*43758.5453)-.5)/255.;
      gl_FragColor=vec4(c,1.); }`,
    { t: { value: null }, b: { value: null }, bloom: { value: .55 }, uNight: U.uNight, uTime: U.uTime, expo: { value: 1 }, fade: { value: 0 }, fadeCol: { value: new THREE.Color(.012, .02, .05) } });
  let hdr = null, D = [], P = [], W = 0, H = 0;
  function size(w, h, samples) {
    [hdr, ...D, ...P].forEach(r => r && r.dispose());
    const o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    hdr = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples });
    W = w; H = h; D = []; P = [];
    for (let i = 0; i < 5; i++) { w = max(2, w >> 1); h = max(2, h >> 1); D.push(new THREE.WebGLRenderTarget(w, h, o)); P.push(new THREE.WebGLRenderTarget(w, h, o)); }
  }
  function pass(m, target) { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); }
  function render() {
    renderer.setRenderTarget(hdr); renderer.clear(); renderer.render(scene, camera);
    let src = hdr;
    for (let i = 0; i < D.length; i++) { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; pass(down, D[i]); src = D[i]; }
    for (let i = D.length - 2; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.b.value = D[i].texture; up.uniforms.px.value.set(1 / src.width, 1 / src.height); pass(up, P[i]); src = P[i]; }
    out.uniforms.t.value = hdr.texture; out.uniforms.b.value = src.texture; pass(out, null);
  }
  return { size, render, out };
})();

/* ── 形をためて1つの網目にまとめる袋 ── */
class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.r = []; this.i = []; this.x = []; this.root = null; }
  add(geo, col, { r = .55, m = 0, e = 0, at = null, rot = null, s = null, mat = null, shade = null } = {}) {
    const M = mat || new THREE.Matrix4().compose(at ? V3(...at) : V3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]), 'YXZ')), s ? (typeof s === 'number' ? V3(s, s, s) : V3(...s)) : V3(1, 1, 1));
    const N = new THREE.Matrix3().getNormalMatrix(M), P = geo.attributes.position, Q = geo.attributes.normal, b = this.p.length / 3, v = V3(), c = typeof col === 'string' ? rgb(col) : col, flip = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z);
      const k = shade ? shade(v.x, v.y, v.z) : 1; this.c.push(c[0] * k, c[1] * k, c[2] * k); this.r.push(r, m, e);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z);
      if (this.root) this.x.push(...this.root);
    }
    const I = geo.index; const cnt = I ? I.count : P.count, g = i => I ? I.getX(i) : i;
    for (let i = 0; i < cnt; i += 3) flip ? this.i.push(b + g(i), b + g(i + 2), b + g(i + 1)) : this.i.push(b + g(i), b + g(i + 1), b + g(i + 2));
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('rm', f(this.r, 3));
    if (this.x.length) g.setAttribute('aRoot', f(this.x, 4));
    g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    return g;
  }
  mesh(mat = matProp, shadow = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = shadow; return m; }
}
const G = {
  ball: (r = 1, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b),
  cyl: (r0, r1, h, n = 20, open = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, open),
  tor: (R, r, a = 28, b = 8, arc = TAU) => new THREE.TorusGeometry(R, r, b, a, arc),
  lathe: (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n),
  tube: (pts, r, n = 32, k = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), n, r, k, closed),
  /* 角の丸い箱 */
  box(w, h, d, r = .03, seg = 2) {
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x, -y - r); s.lineTo(x, -y - r); s.absarc(x, -y, r, -PI / 2, 0); s.lineTo(x + r, y); s.absarc(x, y, r, 0, PI / 2); s.lineTo(-x, y + r); s.absarc(-x, y, r, PI / 2, PI); s.lineTo(-x - r, -y); s.absarc(-x, -y, r, PI, PI * 1.5);
    const b = min(r, d * .3), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 4 }); g.translate(0, 0, -d / 2 + b); return g;
  },
  plate(shape, d, b = .02, curve = 14) { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: curve }); g.translate(0, 0, -d / 2 + b); return g; },
  /* 太さの変わる管 */
  taper(pts, rad, n = 28, k = 10) {
    const g = G.tube(pts, 1, n, k), P = g.attributes.position, c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), q = V3();
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = rad(i / n); for (let j = 0; j <= k; j++) { const o = i * (k + 1) + j; P.setXYZ(o, q.x + (P.getX(o) - q.x) * r, q.y + (P.getY(o) - q.y) * r, q.z + (P.getZ(o) - q.z) * r); } }
    return g;
  }
};

/* ══════════════════════════════════════════════════════════════════════
   6. ねんど:丸い形どうしを溶け合わせて、継ぎ目のない体を作る
   (符号付き距離 → Surface Nets。色も形の境目でなめらかに混ざる)
   ══════════════════════════════════════════════════════════════════════ */
function clay({ parts, paint = [], h = .05, ao = 1 }) {
  const S = [];
  const push = (p, sx) => {
    const c = typeof p.col === 'string' ? rgb(p.col) : p.col;
    if (p.r3) {
      let inv = null;
      if (p.rot) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.rot[0], p.rot[1] * sx, p.rot[2] * sx, 'YXZ')).invert().elements; inv = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; }
      S.push({ t: 0, x: p.at[0] * sx, y: p.at[1], z: p.at[2], a: p.r3[0], b: p.r3[1], c: p.r3[2], inv, k: p.k ?? .12, col: c });
    } else {
      const A = [p.a[0] * sx, p.a[1], p.a[2]], B = [p.b[0] * sx, p.b[1], p.b[2]], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      S.push({ t: 1, x: A[0], y: A[1], z: A[2], d, dd: d[0] ** 2 + d[1] ** 2 + d[2] ** 2, a: p.ra, b: p.rb, k: p.k ?? .12, col: c });
    }
  };
  for (const p of parts) { push(p, 1); if (p.mx) push(p, -1); }
  const PT = [];
  for (const p of paint) for (const sx of p.mx ? [1, -1] : [1]) PT.push({ x: p.at[0] * sx, y: p.at[1], z: p.at[2], a: p.r3[0], b: p.r3[1], c: p.r3[2], rz: (p.rz || 0) * sx, s: p.s ?? .25, o: p.o ?? 1, col: typeof p.col === 'string' ? rgb(p.col) : p.col });
  const one = (s, x, y, z) => {
    let px = x - s.x, py = y - s.y, pz = z - s.z;
    if (s.t === 0) {
      if (s.inv) { const m = s.inv, X = m[0] * px + m[1] * py + m[2] * pz, Y = m[3] * px + m[4] * py + m[5] * pz; pz = m[6] * px + m[7] * py + m[8] * pz; px = X; py = Y; }
      const kx = px / s.a, ky = py / s.b, kz = pz / s.c, k0 = sqrt(kx * kx + ky * ky + kz * kz); if (k0 < 1e-6) return -min(s.a, s.b, s.c);
      const lx = kx / s.a, ly = ky / s.b, lz = kz / s.c; return k0 * (k0 - 1) / sqrt(lx * lx + ly * ly + lz * lz);
    }
    const t = clamp((px * s.d[0] + py * s.d[1] + pz * s.d[2]) / s.dd);
    return hypot(px - s.d[0] * t, py - s.d[1] * t, pz - s.d[2] * t) - lerp(s.a, s.b, t);
  };
  const sdf = (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < S.length; i++) { const s = S[i], e = one(s, x, y, z); if (i === 0) { d = e; continue; } const q = max(s.k - abs(d - e), 0) / s.k; d = min(d, e) - q * q * s.k * .25; }
    return d;
  };
  const color = (x, y, z) => {
    let w = 0, r = 0, g = 0, b = 0, m = 1e9; const E = S.map(s => { const e = one(s, x, y, z); if (e < m) m = e; return e; });
    S.forEach((s, i) => { const q = exp(-(E[i] - m) * 42); w += q; r += s.col[0] * q; g += s.col[1] * q; b += s.col[2] * q; });
    r /= w; g /= w; b /= w;
    for (const p of PT) {
      let X = x - p.x, Y = y - p.y; const Z = (z - p.z) / p.c; if (p.rz) { const c = cos(p.rz), s = sin(p.rz), t = X * c + Y * s; Y = -X * s + Y * c; X = t; } X /= p.a; Y /= p.b;
      const q = (1 - smooth(1 - p.s, 1 + p.s, sqrt(X * X + Y * Y + Z * Z))) * p.o; r = lerp(r, p.col[0], q); g = lerp(g, p.col[1], q); b = lerp(b, p.col[2], q);
    }
    return [r, g, b];
  };
  let lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const s of S) { const R = s.t ? max(s.a, s.b) : max(s.a, s.b, s.c); for (const e of s.t ? [[s.x, s.y, s.z], [s.x + s.d[0], s.y + s.d[1], s.z + s.d[2]]] : [[s.x, s.y, s.z]]) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], e[i] - R); hi[i] = max(hi[i], e[i] + R); } }
  lo = lo.map(v => v - h * 2.5); hi = hi.map(v => v + h * 2.5);
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz), B = 4, safe = h * B * 1.5;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = sdf(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), far = abs(c) > safe * 1.25;
    for (let K = k; K < min(nz, k + B); K++) for (let J = j; J < min(ny, j + B); J++) for (let I = i; I < min(nx, i + B); I++) F[I + nx * (J + ny * K)] = far ? c : sdf(lo[0] + I * h, lo[1] + J * h, lo[2] + K * h);
  }
  const id = new Int32Array(F.length).fill(-1), P = [], N = [], C = [], I = [], O = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const b = i + nx * (j + ny * k); let m = 0; for (let q = 0; q < 8; q++) if (F[b + O[q]] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0;
    for (const [a, c] of ED) if ((m >> a & 1) !== (m >> c & 1)) { const f0 = F[b + O[a]], f1 = F[b + O[c]], t = f0 / (f0 - f1); X += lerp(a & 1, c & 1, t); Y += lerp(a >> 1 & 1, c >> 1 & 1, t); Z += lerp(a >> 2, c >> 2, t); n++; }
    let x = lo[0] + (i + X / n) * h, y = lo[1] + (j + Y / n) * h, z = lo[2] + (k + Z / n) * h, gx, gy, gz; const e = h * .35;
    for (let it = 0; it < 2; it++) {
      gx = sdf(x + e, y, z) - sdf(x - e, y, z); gy = sdf(x, y + e, z) - sdf(x, y - e, z); gz = sdf(x, y, z + e) - sdf(x, y, z - e); const L = hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
      if (it === 0) { const d = clamp(sdf(x, y, z), -h, h); x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    let occ = 1; if (ao) { const a = sdf(x + gx * .07, y + gy * .07, z + gz * .07) / .07, c = sdf(x + gx * .2, y + gy * .2, z + gz * .2) / .2; occ = lerp(1, clamp(.42 + .3 * clamp(a) + .28 * clamp(c)), ao); }
    const c = color(x, y, z); id[b] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz); C.push(c[0] * occ, c[1] * occ, c[2] * occ);
  }
  const quad = (a, b, c, d) => {
    a = id[a] * 3; b = id[b] * 3; c = id[c] * 3; d = id[d] * 3; if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[b], vy = P[d + 1] - P[b + 1], vz = P[d + 2] - P[b + 2];
    const f = (uy * vz - uz * vy) * (N[a] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[c + 2]) > 0;
    a /= 3; b /= 3; c /= 3; d /= 3; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const b = i + nx * (j + ny * k), s = F[b] < 0;
    if (s !== F[b + 1] < 0) quad(b, b - nx, b - nx - nx * ny, b - nx * ny, !s);
    if (s !== F[b + nx] < 0) quad(b, b - nx * ny, b - 1 - nx * ny, b - 1, !s);
    if (s !== F[b + nx * ny] < 0) quad(b, b - 1, b - 1 - nx, b - nx, !s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
  g.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
  /* 顔の部品を貼る位置:正面から当たる表面の z */
  const front = (x, y) => { let z = hi[2]; for (let i = 0; i < 60; i++) { const d = sdf(x, y, z); if (d < .002) break; z -= max(d * .8, .003); if (z < lo[2]) return 0; } return z; };
  const nrm = (x, y, z) => { const e = .01; return V3(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize(); };
  return { geo: g, sdf, front, nrm };
}

/* ══════════════════════════════════════════════════════════════════════
   7. どうぶつ
   原点は足もと、正面は +z、身長はおよそ 1.9。s は体の大きさ。
   ══════════════════════════════════════════════════════════════════════ */
/* はっぴの色 = その子が連れてくる提灯の色 */
const HUE = { rabbit: '#ff6f8f', frog: '#ffb52e', cat: '#3f8dff', monkey: '#ff5a48', bear: '#2fb5a0', mouse: '#a877ff', shiba: '#3cc06a', pig: '#38b6e8', fox: '#4a62e0', sheep: '#ff8438', boar: '#e04f9c', panda: '#f04a4a', tanuki: '#d8362f' };
const CAST = ['rabbit', 'frog', 'cat', 'monkey', 'mouse', 'pig', 'shiba', 'fox', 'bear', 'sheep', 'boar', 'panda'];
/* はちまき:まく子とその色 */
const BANDANA = { monkey: ['#ffffff', '#ff5a48'], frog: ['#ffffff', '#3f8dff'], bear: ['#ffffff', '#ff5a48'], shiba: ['#ffffff', '#3cc06a'], boar: ['#ffffff', '#e04f9c'], tanuki: ['#ffffff', '#e8433a'], pig: ['#ffffff', '#38b6e8'] };

const SPEC = {
  rabbit: { kind: 'rabbit', s: .98, fur: '#ecdccb', arm: '#ecdccb', paw: '#f6ece2', foot: '#f3e8dc', eye: [.19, .03, .08], nose: [0, -.08, .045], mouth: [-.165, .06], body: [.39, .48, .34],
    head: { parts: [{ at: [0, 0, 0], r3: [.46, .43, .42], col: '#ecdccb' }, { at: [.10, -.13, .30], r3: [.14, .11, .12], col: '#f8efe5', k: .08, mx: 1 }],
      paint: [{ at: [.30, -.10, .3], r3: [.10, .075, .3], col: '#ff9fa6', s: .5, o: .75, mx: 1 }] },
    ears: { at: [.17, .34, -.04], rz: -.10, parts: [{ a: [0, 0, 0], b: [.03, .62, -.02], ra: .095, rb: .10, col: '#ecdccb', k: .1 }], paint: [{ at: [.015, .36, .10], r3: [.055, .30, .08], col: '#f8b3ba', s: .3 }] },
    bodyParts: [{ at: [0, .47, 0], r3: [.38, .48, .33], col: '#ecdccb' }], belly: ['#f8f0e6', [0, .42, .28], [.25, .34, .2]],
    tail: { at: [0, .28, -.34], parts: [{ at: [0, 0, 0], r3: [.15, .15, .14], col: '#ffffff' }] } },
  bear: { kind: 'bear', s: 1.34, fur: '#94613a', arm: '#94613a', paw: '#7c4e2c', foot: '#7c4e2c', eye: [.20, .06, .066], nose: [0, -.055, .078], mouth: [-.175, .07], body: [.47, .53, .42],
    head: { parts: [{ at: [0, 0, 0], r3: [.51, .45, .44], col: '#94613a' }, { at: [0, -.13, .30], r3: [.23, .17, .20], col: '#ecd0a4', k: .09 }, { at: [.37, .33, -.03], r3: [.16, .16, .09], col: '#8a5833', k: .07, mx: 1 }],
      paint: [{ at: [.38, .34, .05], r3: [.085, .085, .07], col: '#e3b98a', s: .3, mx: 1 }, { at: [.33, -.09, .3], r3: [.10, .075, .3], col: '#f28a70', s: .5, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .50, 0], r3: [.46, .53, .41], col: '#94613a' }], belly: ['#ecd0a4', [0, .46, .33], [.29, .38, .2]],
    tail: { at: [0, .30, -.40], parts: [{ at: [0, 0, 0], r3: [.11, .11, .1], col: '#8a5833' }] } },
  fox: { kind: 'fox', s: 1.0, fur: '#ec8232', arm: '#ec8232', paw: '#5a3325', foot: '#5a3325', eye: [.20, .05, .076], nose: [0, -.115, .055], mouth: [-.20, .06], body: [.38, .49, .34],
    head: { parts: [{ at: [0, 0, 0], r3: [.49, .40, .41], col: '#ec8232' }, { a: [0, -.10, .22], b: [0, -.13, .54], ra: .20, rb: .075, col: '#fdf1e2', k: .16 }, { at: [.33, -.10, .08], r3: [.19, .15, .20], col: '#fdf1e2', k: .12, mx: 1 }, { a: [.29, .24, -.02], b: [.39, .64, -.05], ra: .17, rb: .03, col: '#ec8232', k: .06, mx: 1 }],
      paint: [{ at: [0, -.30, .2], r3: [.5, .20, .5], col: '#fdf1e2', s: .25 }, { at: [.345, .42, .08], r3: [.075, .17, .10], col: '#fbe3cf', s: .3, mx: 1 }, { at: [.40, .66, -.05], r3: [.12, .13, .2], col: '#5a3325', s: .3, mx: 1 }, { at: [0, .02, .40], r3: [.09, .16, .2], col: '#ee8a3c', s: .4 }] },
    bodyParts: [{ at: [0, .48, 0], r3: [.37, .49, .33], col: '#ec8232' }], belly: ['#fdf1e2', [0, .60, .28], [.23, .34, .2]],
    tail: { at: [0, .22, -.26], parts: [{ a: [0, 0, 0], b: [-.30, .10, -.34], ra: .09, rb: .20, col: '#ec8232', k: .15 }, { a: [-.30, .10, -.34], b: [-.52, .50, -.34], ra: .20, rb: .19, col: '#ec8232', k: .15 }, { a: [-.52, .50, -.34], b: [-.55, .80, -.24], ra: .16, rb: .05, col: '#fdf1e2', k: .1 }] } },
  frog: { kind: 'frog', s: .86, skin: 1, fur: '#7cc552', arm: '#7cc552', paw: '#97d86a', foot: '#6db246', eye: [.27, .33, .095], nose: null, mouth: [-.09, .20], body: [.42, .44, .37],
    head: { parts: [{ at: [0, 0, 0], r3: [.55, .35, .43], col: '#7cc552' }, { at: [.27, .27, .10], r3: [.17, .18, .17], col: '#86cf5b', k: .1, mx: 1 }],
      paint: [{ at: [0, -.27, .22], r3: [.46, .20, .5], col: '#eef3b4', s: .25 }, { at: [.38, -.06, .26], r3: [.10, .07, .3], col: '#ff9d88', s: .5, o: .75, mx: 1 }, { at: [.10, .24, -.10], r3: [.08, .06, .2], col: '#5fa63c', s: .3, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .42, 0], r3: [.42, .44, .36], col: '#7cc552' }], belly: ['#eef3b4', [0, .38, .3], [.30, .34, .22]] },
  boar: { kind: 'boar', s: 1.04, fur: '#a8714a', arm: '#a8714a', paw: '#6f4a35', foot: '#6f4a35', eye: [.21, .06, .072], nose: null, mouth: [-.25, .08], body: [.44, .49, .39],
    head: { parts: [{ at: [0, 0, 0], r3: [.49, .43, .43], col: '#a8714a' }, { a: [0, -.09, .28], b: [0, -.09, .49], ra: .18, rb: .155, col: '#c98f68', k: .09 }, { a: [.30, .27, 0], b: [.43, .47, .02], ra: .13, rb: .035, col: '#8d5b3a', k: .06, mx: 1 }],
      paint: [{ at: [0, .32, 0], r3: [.055, .4, .40], col: '#f3d9ae', s: .3 }, { at: [.17, .34, -.04], r3: [.05, .3, .36], col: '#f3d9ae', s: .3, mx: 1 }, { at: [0, -.09, .64], r3: [.16, .15, .05], col: '#f2ab98', s: .3 }, { at: [.33, -.10, .3], r3: [.10, .07, .3], col: '#ff9478', s: .5, o: .75, mx: 1 }] },
    bodyParts: [{ at: [0, .47, 0], r3: [.43, .49, .38], col: '#a8714a' }], belly: ['#eccba0', [0, .42, .3], [.29, .36, .2]],
    tail: { at: [0, .36, -.36], parts: [{ a: [0, 0, 0], b: [.05, .08, -.14], ra: .035, rb: .03, col: '#8d5b3a', k: .03 }, { a: [.05, .08, -.14], b: [.08, -.03, -.2], ra: .045, rb: .05, col: '#8d5b3a', k: .03 }] } },
  mouse: { kind: 'mouse', s: .82, fur: '#b7b3c6', arm: '#b7b3c6', paw: '#f4c3c0', foot: '#f4c3c0', eye: [.18, .03, .075], nose: [0, -.10, .05], mouth: [-.20, .06], body: [.35, .43, .31],
    head: { parts: [{ at: [0, 0, 0], r3: [.44, .40, .41], col: '#b7b3c6' }, { a: [0, -.09, .28], b: [0, -.11, .48], ra: .16, rb: .06, col: '#efe9f0', k: .14 }, { at: [.41, .37, -.05], r3: [.29, .29, .075], rot: [0, .25, 0], col: '#a9a4ba', k: .05, mx: 1 }],
      paint: [{ at: [.42, .37, .03], r3: [.20, .20, .10], col: '#f7b9bd', s: .18, mx: 1 }, { at: [.28, -.10, .32], r3: [.10, .07, .3], col: '#f59aa0', s: .5, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .42, 0], r3: [.34, .43, .30], col: '#b7b3c6' }], belly: ['#efe9f0', [0, .38, .26], [.24, .32, .2]],
    tail: { at: [0, .16, -.24], parts: [{ a: [0, 0, 0], b: [.22, -.02, -.28], ra: .035, rb: .03, col: '#f4c3c0', k: .04 }, { a: [.22, -.02, -.28], b: [.46, .16, -.34], ra: .03, rb: .024, col: '#f4c3c0', k: .04 }, { a: [.46, .16, -.34], b: [.56, .40, -.28], ra: .024, rb: .018, col: '#f4c3c0', k: .04 }] } },
  tanuki: { kind: 'tanuki', s: 1.18, fur: '#a98a68', arm: '#5f483b', paw: '#54403a', foot: '#54403a', eye: [.20, .03, .072], nose: [0, -.075, .066], mouth: [-.185, .07], body: [.50, .52, .45],
    head: { parts: [{ at: [0, 0, 0], r3: [.52, .42, .42], col: '#a98a68' }, { a: [0, -.10, .22], b: [0, -.12, .42], ra: .20, rb: .11, col: '#f3e5cd', k: .14 }, { at: [.38, -.09, .04], r3: [.18, .16, .18], col: '#e3d0b2', k: .12, mx: 1 }, { at: [.34, .34, -.03], r3: [.14, .15, .08], col: '#5f483b', k: .06, mx: 1 }],
      paint: [{ at: [.225, .00, .30], r3: [.165, .125, .4], rz: -.42, col: '#66503f', s: .2, mx: 1 }, { at: [0, .20, .3], r3: [.12, .16, .3], col: '#e3d0b2', s: .4, o: .8 }, { at: [.35, .35, .04], r3: [.075, .085, .07], col: '#d9b996', s: .3, mx: 1 }, { at: [.36, -.14, .28], r3: [.09, .065, .3], col: '#ff937c', s: .5, o: .75, mx: 1 }] },
    bodyParts: [{ at: [0, .49, .02], r3: [.49, .52, .44], col: '#a98a68' }], belly: ['#f7ecd6', [0, .44, .34], [.36, .38, .24]], leaf: 1,
    tail: { at: [0, .22, -.36], parts: [{ a: [0, 0, 0], b: [-.22, .10, -.34], ra: .13, rb: .20, col: '#a98a68', k: .15 }, { a: [-.22, .10, -.34], b: [-.38, .32, -.46], ra: .19, rb: .11, col: '#5f483b', k: .12 }] } },
  cat: { kind: 'cat', s: .94, fur: '#fbf3e8', arm: '#fbf3e8', paw: '#fffaf2', foot: '#fffaf2', eye: [.20, .03, .080], nose: [0, -.085, .042], mouth: [-.165, .070], body: [.37, .46, .33], pinkNose: 1,
    head: { parts: [{ at: [0, 0, 0], r3: [.49, .41, .41], col: '#fbf3e8' }, { at: [.09, -.13, .31], r3: [.13, .10, .11], col: '#fffaf2', k: .08, mx: 1 }, { a: [.27, .24, -.02], b: [.38, .56, -.05], ra: .165, rb: .03, col: '#fbf3e8', k: .06, mx: 1 }],
      paint: [{ at: [.36, .42, -.02], r3: [.26, .30, .5], col: '#f0933f', s: .14 }, { at: [-.36, .42, -.02], r3: [.24, .28, .5], col: '#4a3f45', s: .14 }, { at: [.335, .38, .09], r3: [.06, .14, .08], col: '#ffc4b4', s: .3 }, { at: [-.335, .38, .09], r3: [.06, .14, .08], col: '#ffc4b4', s: .3 }, { at: [.31, -.10, .3], r3: [.10, .07, .3], col: '#ff9fa0', s: .5, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .45, 0], r3: [.36, .46, .32], col: '#fbf3e8' }],
    tail: { at: [0, .20, -.28], parts: [{ a: [0, 0, 0], b: [.36, .10, -.24], ra: .075, rb: .07, col: '#fbf3e8', k: .1 }, { a: [.36, .10, -.24], b: [.60, .46, -.20], ra: .07, rb: .065, col: '#f0933f', k: .1 }, { a: [.60, .46, -.20], b: [.58, .78, -.14], ra: .065, rb: .06, col: '#4a3f45', k: .1 }] } },
  monkey: { kind: 'monkey', s: .92, fur: '#9a6540', arm: '#9a6540', paw: '#f4c5a2', foot: '#f4c5a2', eye: [.155, .05, .074], nose: null, mouth: [-.16, .10], body: [.36, .45, .32],
    head: { parts: [{ at: [0, 0, 0], r3: [.45, .42, .41], col: '#9a6540' }, { at: [0, -.13, .24], r3: [.27, .20, .24], col: '#f8d0ae', k: .10 }, { at: [.47, .02, -.02], r3: [.16, .17, .08], col: '#9a6540', k: .05, mx: 1 }],
      paint: [{ at: [.145, .07, .36], r3: [.185, .19, .3], col: '#f8d0ae', s: .14, mx: 1 }, { at: [0, -.10, .4], r3: [.30, .20, .3], col: '#f8d0ae', s: .16 }, { at: [.48, .02, .05], r3: [.10, .11, .08], col: '#f4bd9b', s: .25, mx: 1 }, { at: [.27, -.09, .32], r3: [.09, .065, .3], col: '#ff8d78', s: .5, o: .75, mx: 1 }] },
    bodyParts: [{ at: [0, .44, 0], r3: [.35, .45, .31], col: '#9a6540' }], belly: ['#f8d0ae', [0, .40, .26], [.22, .32, .2]],
    tail: { at: [0, .16, -.26], parts: [{ a: [0, 0, 0], b: [-.30, .02, -.26], ra: .05, rb: .045, col: '#9a6540', k: .05 }, { a: [-.30, .02, -.26], b: [-.52, .34, -.28], ra: .045, rb: .045, col: '#9a6540', k: .05 }, { a: [-.52, .34, -.28], b: [-.40, .58, -.26], ra: .045, rb: .04, col: '#9a6540', k: .05 }, { a: [-.40, .58, -.26], b: [-.28, .46, -.25], ra: .04, rb: .045, col: '#b98258', k: .05 }] } },
  panda: { kind: 'panda', s: 1.12, fur: '#f7f4ee', arm: '#3b3640', paw: '#2f2b34', foot: '#2f2b34', eye: [.195, .015, .068], nose: [0, -.085, .062], mouth: [-.18, .070], body: [.46, .51, .41],
    head: { parts: [{ at: [0, 0, 0], r3: [.53, .45, .44], col: '#f7f4ee' }, { at: [0, -.14, .30], r3: [.20, .15, .17], col: '#fffdf8', k: .09 }, { at: [.36, .35, -.04], r3: [.16, .16, .09], col: '#3b3640', k: .04, mx: 1 }],
      paint: [{ at: [.215, .00, .34], r3: [.135, .165, .4], rz: -.55, col: '#3b3640', s: .15, mx: 1 }, { at: [.36, -.15, .28], r3: [.09, .065, .3], col: '#ffa0a0', s: .5, o: .75, mx: 1 }] },
    bodyParts: [{ at: [0, .48, 0], r3: [.45, .51, .40], col: '#f7f4ee' }],
    tail: { at: [0, .28, -.38], parts: [{ at: [0, 0, 0], r3: [.11, .10, .1], col: '#f7f4ee' }] } },
  sheep: { kind: 'sheep', s: .96, fur: '#fff6e6', arm: '#f0d6bd', paw: '#7c6256', foot: '#7c6256', eye: [.17, -.01, .074], nose: [0, -.13, .040], mouth: [-.205, .058], body: [.45, .47, .40], pinkNose: 1,
    head: { parts: [{ at: [0, -.03, .02], r3: [.40, .40, .39], col: '#f4dcc6' }, { a: [.34, .06, -.02], b: [.58, -.06, 0], ra: .10, rb: .055, col: '#ecc9ae', k: .06, mx: 1 }, { at: [0, .30, .02], r3: [.26, .20, .28], col: '#fff6e6', k: .05 }, { at: [.22, .24, .06], r3: [.18, .17, .22], col: '#fff6e6', k: .05, mx: 1 }, { at: [.33, .10, -.12], r3: [.17, .20, .22], col: '#fff6e6', k: .05, mx: 1 }, { at: [0, .10, -.24], r3: [.32, .32, .22], col: '#fff6e6', k: .06 }],
      paint: [{ at: [.27, -.13, .32], r3: [.09, .065, .3], col: '#ff9f98', s: .5, o: .75, mx: 1 }] },
    bodyParts: [{ at: [0, .46, 0], r3: [.42, .46, .38], col: '#fff6e6' }, { at: [.24, .24, .16], r3: [.20, .19, .20], col: '#fff6e6', k: .05, mx: 1 }, { at: [.26, .26, -.18], r3: [.20, .20, .20], col: '#fff6e6', k: .05, mx: 1 }, { at: [0, .20, .26], r3: [.18, .16, .16], col: '#fff6e6', k: .05 }],
    tail: { at: [0, .30, -.40], parts: [{ at: [0, 0, 0], r3: [.13, .12, .11], col: '#fff6e6' }] } },
  shiba: { kind: 'shiba', s: 1.0, fur: '#df9348', arm: '#df9348', paw: '#fdf0de', foot: '#fdf0de', eye: [.195, .05, .074], nose: [0, -.085, .060], mouth: [-.18, .075], body: [.40, .48, .35],
    head: { parts: [{ at: [0, 0, 0], r3: [.49, .42, .42], col: '#df9348' }, { at: [0, -.14, .29], r3: [.20, .15, .19], col: '#fdf0de', k: .10 }, { at: [.31, -.13, .10], r3: [.20, .16, .20], col: '#fdf0de', k: .12, mx: 1 }, { a: [.28, .27, -.02], b: [.37, .56, -.03], ra: .15, rb: .045, col: '#df9348', k: .06, mx: 1 }],
      paint: [{ at: [0, -.31, .2], r3: [.5, .19, .5], col: '#fdf0de', s: .25 }, { at: [.33, .40, .09], r3: [.065, .14, .08], col: '#ffd9bd', s: .3, mx: 1 }, { at: [.165, .20, .38], r3: [.065, .045, .2], col: '#fdf0de', s: .3, mx: 1 }, { at: [.34, -.08, .3], r3: [.09, .065, .3], col: '#ff9076', s: .5, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .47, 0], r3: [.39, .48, .34], col: '#df9348' }], belly: ['#fdf0de', [0, .46, .28], [.25, .40, .2]],
    tail: { at: [0, .44, -.30], parts: [{ a: [0, 0, 0], b: [.02, .20, -.20], ra: .11, rb: .13, col: '#df9348', k: .1 }, { a: [.02, .20, -.20], b: [.12, .40, -.06], ra: .13, rb: .11, col: '#e8a864', k: .1 }, { a: [.12, .40, -.06], b: [.20, .30, .02], ra: .11, rb: .07, col: '#fdf0de', k: .08 }] } },
  pig: { kind: 'pig', s: .90, skin: 1, fur: '#f8b4b0', arm: '#f8b4b0', paw: '#f29d9c', foot: '#ee9695', eye: [.20, .06, .070], nose: null, mouth: [-.24, .075], body: [.43, .45, .38],
    head: { parts: [{ at: [0, 0, 0], r3: [.49, .42, .42], col: '#f8b4b0' }, { a: [0, -.08, .30], b: [0, -.08, .47], ra: .165, rb: .150, col: '#f29d9c', k: .07 }, { a: [.27, .28, .02], b: [.40, .44, .16], ra: .13, rb: .05, col: '#f29d9c', k: .06, mx: 1 }],
      paint: [{ at: [.33, -.11, .3], r3: [.10, .07, .3], col: '#ff7f84', s: .5, o: .7, mx: 1 }] },
    bodyParts: [{ at: [0, .44, 0], r3: [.42, .45, .37], col: '#f8b4b0' }],
    tail: { at: [0, .34, -.36], parts: [{ a: [0, 0, 0], b: [.08, .06, -.10], ra: .035, rb: .032, col: '#f29d9c', k: .03 }, { a: [.08, .06, -.10], b: [.02, .14, -.14], ra: .032, rb: .03, col: '#f29d9c', k: .03 }, { a: [.02, .14, -.14], b: [.09, .20, -.20], ra: .03, rb: .022, col: '#f29d9c', k: .03 }] } }
};

function sharedGeo() {
  const eye = new Bag();
  eye.add(G.ball(1, 22, 16), '#1c1116', { r: .12, s: [1, 1.08, .55] });
  eye.add(G.ball(1, 10, 8), '#ffffff', { r: .3, e: 1.2, at: [-.34, .42, .44], s: [.30, .32, .12] });
  eye.add(G.ball(1, 8, 6), '#ffffff', { r: .3, e: .8, at: [.32, -.36, .47], s: [.15, .16, .08] });
  const arc = new Bag().add(G.tor(1, .2, 18, 6, PI), '#3a2320', { r: .6 });
  const nose = new Bag().add(G.ball(1, 16, 12), '#33201f', { r: .22, s: [1.15, .82, .7] }).add(G.ball(1, 8, 6), '#ffffff', { r: .3, e: .5, at: [-.3, .38, .55], s: [.26, .14, .1] });
  const pink = new Bag().add(G.ball(1, 16, 12), '#f08a94', { r: .3, s: [1.15, .82, .7] });
  const mouth = new Bag().add(G.ball(1, 16, 12), '#8e2f38', { r: .5, s: [1, 1, .35] }).add(G.ball(1, 12, 8), '#f58c93', { r: .5, at: [0, -.42, .18], s: [.62, .42, .25] });
  const bow = new Bag();
  for (const s of [1, -1]) bow.add(G.lathe([[.01, 0], [.05, .01], [.095, .08], [.11, .16], [.09, .185], [.01, .19]], 14), '#ffffff', { r: .6, rot: [0, 0, -s * PI / 2], s: [1, 1, .55] });
  bow.add(G.ball(.05, 12, 8), '#ffffff', { r: .6 });
  return { eye: eye.geo(), arc: arc.geo(), nose: nose.geo(), pink: pink.geo(), mouth: mouth.geo(), bow: bow.geo() };
}
let SG = null;

function makeAnimal(id) {
  const sp = SPEC[id], a = { id, sp, s: sp.s, hands: [V3(-.42, .3, .12), V3(.42, .3, .12)], arms: [], feet: [], ears: [] };
  SG = SG || sharedGeo();
  const mat = sp.skin ? matSkin : matPlush, cast = (g, m = mat) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
  const root = a.root = new THREE.Group(), hop = a.hop = new THREE.Group(), body = a.body = new THREE.Group(), head = a.head = new THREE.Group();
  root.add(hop); hop.add(body); hop.scale.setScalar(sp.s);
  /* からだ */
  const paint = [];
  if (sp.belly) paint.push({ at: sp.belly[1], r3: sp.belly[2], col: sp.belly[0], s: .22 });
  if (sp.kind === 'boar') for (const x of [0, .15]) paint.push({ at: [x, .6, -.3], r3: [.045, .4, .3], col: '#f3d9ae', s: .3, mx: x ? 1 : 0 });
  const bc = clay({ parts: sp.bodyParts, paint, h: .058 }); body.add(cast(bc.geo));
  /* 足 */
  for (const s of [-1, 1]) {
    const f = cast(clay({ parts: [{ at: [0, 0, .05], r3: [.13, .085, .19], col: sp.foot }, ...(sp.kind === 'frog' ? [{ at: [.09, -.02, .20], r3: [.05, .045, .09], col: sp.foot, k: .06, mx: 1 }] : [])], h: .05, ao: .4 }).geo);
    f.position.set(s * sp.body[0] * .52, .075, .08); hop.add(f); a.feet.push(f);
  }
  /* 腕(二本の骨 + 手) */
  const L1 = .30, L2 = .31, ra = sp.kind === 'bear' ? .125 : .10; a.L1 = L1; a.L2 = L2;
  const upG = clay({ parts: [{ a: [0, 0, 0], b: [0, -L1, 0], ra: ra * 1.05, rb: ra * .9, col: sp.arm }], h: .05, ao: 0 }).geo;
  const foG = clay({ parts: [{ a: [0, 0, 0], b: [0, -L2 * .8, 0], ra: ra * .9, rb: ra * .85, col: sp.arm }, { at: [0, -L2, .01], r3: [ra * 1.12, ra * 1.12, ra * 1.05], col: sp.paw, k: .06 }], h: .05, ao: 0 }).geo;
  for (const s of [-1, 1]) {
    const u = cast(upG), f = cast(foG); body.add(u, f);
    a.arms.push({ u, f, sh: V3(s * sp.body[0] * .80, sp.body[1] * 1.56, .05), side: s });
  }
  /* あたま */
  const hy = sp.body[1] * 1.82 + sp.head.parts[0].r3[1] * .72; a.neck = V3(0, hy, .04); head.position.copy(a.neck); body.add(head);
  const hc = clay({ parts: sp.head.parts, paint: sp.head.paint, h: .042 }); head.add(cast(hc.geo)); a.front = hc.front;
  if (sp.ears) for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * sp.ears.at[0], sp.ears.at[1], sp.ears.at[2]); e.rotation.z = s * sp.ears.rz; e.userData.rz = s * sp.ears.rz;
    e.add(cast(clay({ parts: sp.ears.parts.map(p => ({ ...p, a: [p.a[0] * s, p.a[1], p.a[2]], b: [p.b[0] * s, p.b[1], p.b[2]] })), paint: sp.ears.paint.map(p => ({ ...p, at: [p.at[0] * s, p.at[1], p.at[2]] })), h: .045, ao: 0 }).geo)); head.add(e); a.ears.push(e);
  }
  /* 顔 */
  const flat = (g, x, y, k, m = matProp, lift = 0) => { const z = hc.front(x, y), o = new THREE.Mesh(g, m); o.position.set(x, y, z + lift); const n = hc.nrm(x, y, z); o.lookAt(o.position.clone().add(V3(n.x * .75, n.y * .55, max(n.z, .5)))); o.scale.setScalar(k); head.add(o); return o; };
  const [ex, ey, er] = sp.eye; a.er = er;
  a.eyes = [-1, 1].map(s => flat(SG.eye, s * ex, ey, er)); a.arcs = [-1, 1].map(s => { const o = flat(SG.arc, s * ex, ey, er * .92, matProp, .012); o.visible = false; o.userData.q = o.quaternion.clone(); return o; });
  a.arcFlip = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), PI);
  if (sp.nose) flat(sp.kind === 'rabbit' || sp.kind === 'mouse' || sp.pinkNose ? SG.pink : SG.nose, sp.nose[0], sp.nose[1], sp.nose[2]);
  if (sp.kind === 'boar' || sp.kind === 'pig') for (const s of [-1, 1]) { const o = new THREE.Mesh(SG.nose, matProp); o.scale.set(.026, .045, .02); o.position.set(s * .055, -.08, hc.front(s * .055, -.08)); head.add(o); }
  if (sp.kind === 'frog') for (const s of [-1, 1]) { const o = new THREE.Mesh(SG.nose, matProp); o.scale.setScalar(.018); o.position.set(s * .05, .07, hc.front(s * .05, .07)); head.add(o); }
  if (sp.mouth) {
    const [my, mw] = sp.mouth, pts = []; const omega = !['frog', 'boar', 'pig', 'monkey'].includes(sp.kind);
    for (let i = 0; i <= 12; i++) { const x = lerp(-mw, mw, i / 12), q = abs(x) / mw, y = my + (omega ? -sin(min(1, q) * PI) * mw * .34 : (q * q - 1) * mw * .45); pts.push([x, y, hc.front(x, y) + .004]); }
    const b = new Bag().add(G.tube(pts, .0115, 24, 6), '#4a2a26', { r: .7 }); a.smile = b.mesh(matProp, false); head.add(a.smile);
    a.mouth = flat(SG.mouth, 0, my - mw * .35, mw * .8, matProp, -.012); a.mouth.scale.set(mw * .7, .001, mw * .7); a.mw = mw;
  }
  /* とくべつな飾り */
  const extra = new Bag();
  if (sp.leaf) { const l = new THREE.Shape(); l.moveTo(0, -.16); l.bezierCurveTo(.17, -.10, .15, .10, 0, .20); l.bezierCurveTo(-.15, .10, -.17, -.10, 0, -.16);
    extra.add(G.plate(l, .024, .008), '#79c04a', { r: .6, at: [.03, .44, .10], rot: [-1.15, .35, 0] }); extra.add(G.tube([[.03, .43, .22], [.035, .455, .10], [.02, .46, -.06]], .008, 10, 5), '#b5e07a', { r: .7 }); extra.add(G.tube([[.03, .43, .25], [.04, .47, .33]], .012, 6, 5), '#5a9a3a', { r: .7 }); }
  if (extra.p.length) head.add(extra.mesh());
  if (sp.tail) { const t = a.tail = new THREE.Group(); t.position.set(...sp.tail.at); t.add(cast(clay({ parts: sp.tail.parts, h: .055 }).geo)); body.add(t); }
  dress(a, sp, id, hc, cast);
  a.height = (hy + .5) * sp.s;
  /* 演技のための状態 */
  Object.assign(a, { blink: 1 + R0() * 4, joy: 0, sleep: 0, open: 0, look: V3(), earV: 0, earA: 0, cheer: 0, focus: 0, seed: R0() * 100, step: 0 });
  return a;
}

/* ── はっぴと、はちまき ── */
function dress(a, sp, id, hc, cast) {
  const [bx, , bz] = sp.bodyParts[0].r3, cy = sp.bodyParts[0].at[1], by = sp.bodyParts[0].r3[1], hue = HUE[id], fluff = sp.kind === 'sheep' ? .05 : 0, B = new Bag();
  const rad = v => { const y = lerp(cy - by * .50, cy + by * .84, v), e = sqrt(max(.02, 1 - ((y - cy) / by) ** 2)); return [y, bx * e + .042 + fluff * (1 - v) + .085 * pow(1 - v, 2.2)]; };
  const gap = v => lerp(.40, .16, v), dark = rgb(hue).map(x => x * .42), W = rgb('#fff9ee'), H = rgb(hue), at = (q, v, o = 0) => { const [y, r] = rad(v), k = r + o + .012 * sin(q * 9) * pow(1 - v, 2); return [sin(q) * k, y, cos(q) * k * bz / bx]; };
  /* 布は、襟・すそ・身ごろの三つにわけて張る(色の境目がくっきりする) */
  const P = [], C = [], I = [], patch = (qa, qb, va, vb, nq, nv, col, o = 0) => { const s = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nq; i++) { const v = lerp(va, vb, j / nv); P.push(...at(lerp(qa(v), qb(v), i / nq), v, o)); C.push(...col); if (i && j) { const k = s + j * (nq + 1) + i; I.push(k - nq - 2, k - nq - 1, k, k - nq - 2, k, k - 1); } } };
  const cw = v => gap(v) + .17 + .10 * v, L0 = v => cw(v) - .02, R0_ = v => TAU - cw(v) + .02; patch(L0, R0_, .115, 1, 36, 9, H); patch(L0, R0_, 0, .125, 36, 2, W, .004); patch(gap, cw, 0, 1, 2, 12, W, .016); patch(v => TAU - cw(v), v => TAU - gap(v), 0, 1, 2, 12, W, .016);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const n0 = g.attributes.normal, p0 = g.attributes.position, mid = 5 * 37 + 18; if (n0.getX(mid) * p0.getX(mid) + n0.getZ(mid) * p0.getZ(mid) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); g.computeVertexNormals(); }
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('rm', new THREE.BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 ? 0 : .92), 3));
  a.body.add(cast(g, matCloth));
  /* 帯 */
  { const pts = []; for (let k = 0; k < 28; k++) pts.push(at(k / 28 * TAU, .30, .016)); B.add(G.tube(pts, .038, 56, 7, true), dark, { r: .85 }); const kn = at(.0, .30, .035); for (const s of [-1, 1]) { B.add(G.ball(1, 10, 8), dark, { at: [kn[0] + s * .055, kn[1] + .012, kn[2]], s: [.055, .036, .028], rot: [0, 0, s * .5], r: .85 }); B.add(G.ball(1, 8, 6), dark, { at: [kn[0] + s * .035, kn[1] - .085, kn[2] + .01], s: [.024, .075, .016], rot: [0, 0, s * .28], r: .85 }); } }
  /* 背中の丸いしるし */
  { const p = at(PI, .66, .012); B.add(G.ball(1, 22, 10), '#fff9ee', { at: p, s: [.155, .155, .022], rot: [-.16, 0, 0], r: .9 }); for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; B.add(G.ball(1, 10, 6), hue, { at: [p[0] + sin(q) * .068, p[1] + cos(q) * .068, p[2] - .016 + cos(q) * .010], s: [.042, .042, .014], r: .9 }); } }
  a.body.add(B.mesh());
  /* そで */
  const ra = sp.kind === 'bear' ? .125 : .10, sl = new Bag().add(G.lathe([[ra * 1.36, -.236], [ra * 1.62, -.236], [ra * 1.64, -.286], [ra * 1.40, -.292]].reverse(), 20), '#fff9ee', { r: .9 }).add(G.lathe([[ra * 1.05, -.10], [ra * 1.50, -.25], [ra * 1.60, -.246], [ra * 1.50, -.18], [ra * 1.34, -.06], [ra * 1.22, .02], [ra * .7, .075]], 20), hue, { r: .92 }); for (const A of a.arms) A.u.add(sl.mesh(matCloth));
  /* はちまき:頭の形をなぞって巻く、ねじり布 */
  const band = BANDANA[id]; if (band) {
    const y0 = sp.kind === 'frog' ? .14 : .235, pts = [], K = 40; for (let k = 0; k < K; k++) { const q = k / K * TAU, dx = sin(q), dz = cos(q), lim = sp.head.parts[0].r3[0] * 1.06; let r = .1; const yy = y0 - (1 - cos(q)) * .05; while (r < lim && hc.sdf(dx * r, yy, dz * r) < 0) r += .006; pts.push([dx * (r + .006), yy, dz * (r + .006)]); }
    const t = G.tube(pts, .040, 120, 9, true), c0 = rgb(band[0]), c1 = rgb(band[1]), cnt = t.attributes.position.count, col = new Float32Array(cnt * 3), rm = new Float32Array(cnt * 3); for (let i = 0; i < cnt; i++) { const u = floor(i / 10), v = i % 10, s = ((u * .30 + v / 9 * 1) % 1.5 + 1.5) % 1.5 < .5 ? c1 : c0; col.set(s, i * 3); rm[i * 3] = .9; } t.setAttribute('color', new THREE.BufferAttribute(col, 3)); t.setAttribute('rm', new THREE.BufferAttribute(rm, 3)); a.head.add(cast(t, matCloth));
    const kb = new Bag(), z = pts[0][2] + .03; for (const s of [-1, 1]) kb.add(G.ball(1, 10, 8), band[s > 0 ? 1 : 0], { at: [.10 + s * .055, y0 + .05, z - .03], s: [.055, .034, .03], rot: [0, 0, s * .7], r: .9 }); a.head.add(kb.mesh());
  }
}

/* 二本の骨で手を目標へ。届かないときは、おもちゃらしく少し伸びる */
const _d = V3(), _e = V3(), _p = V3(), _q = new THREE.Quaternion(), _dn = V3(0, -1, 0), _x = V3();
function solveArms(a) {
  for (let i = 0; i < 2; i++) {
    const A = a.arms[i], T = a.hands[i]; _d.copy(T).sub(A.sh); const D = _d.length() || .001, st = max(1, D / (a.L1 + a.L2) * 1.01), l1 = a.L1 * st, l2 = a.L2 * st; _d.divideScalar(D);
    const c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), s = sqrt(1 - c * c);
    _p.set(A.side * .9, -.75, -.30); _p.addScaledVector(_d, -_p.dot(_d)).normalize();
    _e.copy(A.sh).addScaledVector(_d, l1 * c).addScaledVector(_p, l1 * s);
    A.u.position.copy(A.sh); A.u.quaternion.setFromUnitVectors(_dn, _x.copy(_e).sub(A.sh).normalize()); A.u.scale.set(1, st, 1);
    A.f.position.copy(_e); A.f.quaternion.setFromUnitVectors(_dn, _x.copy(T).sub(_e).normalize()); A.f.scale.set(1, st, 1);
  }
}

/* ══════════════════════════════════════════════════════════════════════
   8. たいこ
   皮のまんなかを原点、皮の向きを +z として作る。胴は奥(-z)へのびる。
   ══════════════════════════════════════════════════════════════════════ */
const drums = [];
/* 皮の絵:太鼓ごとにちがう大きなしるし */
function skinTexture(i, hue) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'), R = makeRng(i * 31 + 5); c.translate(256, 256);
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 256); g.addColorStop(0, '#fff6df'); g.addColorStop(.72, '#fbe9c6'); g.addColorStop(1, '#dcb98a'); c.fillStyle = g; c.fillRect(-256, -256, 512, 512);
  for (let k = 0; k < 60; k++) { const q = R() * TAU, r = R() * 240, s = 20 + R() * 60, h = c.createRadialGradient(cos(q) * r, sin(q) * r, 0, cos(q) * r, sin(q) * r, s); h.addColorStop(0, R() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(190,140,80,.07)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(-256, -256, 512, 512); }
  c.fillStyle = hue; c.strokeStyle = hue; c.lineJoin = c.lineCap = 'round';
  const P = [
    () => { for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * TAU / 3); c.beginPath(); c.arc(0, -62, 50, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-50, -66); c.bezierCurveTo(-52, -140, 60, -158, 132, -52); c.bezierCurveTo(80, -118, 40, -108, 46, -40); c.fill(); c.restore(); } c.lineWidth = 15; c.beginPath(); c.arc(0, 0, 176, 0, TAU); c.stroke(); },                                   /* 三つ巴 */
    () => { c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); for (let k = 0; k < 12; k++) { c.save(); c.rotate(k * TAU / 12); c.beginPath(); c.moveTo(-17, -92); c.quadraticCurveTo(0, -178, 17, -92); c.closePath(); c.fill(); c.restore(); } },                                                                                                                            /* おひさま */
    () => { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 74 : 158, q = -PI / 2 + k * PI / 5; c.lineTo(cos(q) * r, sin(q) * r); } c.closePath(); c.lineWidth = 26; c.stroke(); c.fill(); },                                                                                                                                                                /* ほし */
    () => { for (const [x, y, r] of [[0, -62, .4], [58, 26, 2.5], [-58, 26, 4.6]]) { c.save(); c.translate(x, y); c.rotate(r - .4); c.beginPath(); c.moveTo(0, 62); c.bezierCurveTo(-92, 6, -58, -76, 0, -34); c.bezierCurveTo(58, -76, 92, 6, 0, 62); c.fill(); c.restore(); } c.lineWidth = 13; c.beginPath(); c.arc(0, 0, 178, 0, TAU); c.stroke(); },                               /* はっぱ */
    () => { c.lineWidth = 22; for (const y of [-74, 0, 74]) { c.beginPath(); for (let x = -140; x <= 140; x += 4) { const X = x, Y = y + sin(x * .056) * 25; x === -140 ? c.moveTo(X, Y) : c.lineTo(X, Y); } c.stroke(); } },                                                                                                                                                     /* なみ */
    () => { for (let k = 0; k < 5; k++) { const q = k / 5 * TAU - PI / 2; c.beginPath(); c.arc(cos(q) * 84, sin(q) * 84, 62, 0, TAU); c.fill(); } c.fillStyle = '#fff3d2'; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); },                                                                                                                                                  /* うめ */
    () => { c.beginPath(); c.moveTo(0, 138); c.bezierCurveTo(-218, -10, -128, -172, 0, -78); c.bezierCurveTo(128, -172, 218, -10, 0, 138); c.fill(); }                                                                                                                                                                                                                          /* ハート */
  ]; P[i]();
  c.globalCompositeOperation = 'source-over'; for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(255,246,223,${R() * .10})`; c.beginPath(); c.arc((R() - .5) * 400, (R() - .5) * 400, 2 + R() * 7, 0, TAU); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* 皮の上を広がる光の輪(叩いた場所から) */
function rippleMat(hue) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(hue) }, t: { value: [9, 9, 9] }, p: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, inv: { value: 0 }, uTime: U.uTime },
    vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 c; uniform float t[3]; uniform vec2 p[3]; uniform float inv,uTime; void main(){ float r=length(v); if(r>1.) discard; float a=0.,w=0.;
      for(int i=0;i<3;i++){ float d=distance(v,p[i]); float k=exp(-t[i]*4.2); a+=exp(-pow((d-t[i]*3.4)*7.,2.))*k; w+=exp(-d*d*9.)*exp(-t[i]*11.); }
      float g=inv*(exp(-pow((r-.55-.30*sin(uTime*3.2))*5.,2.))*.55+.12); gl_FragColor=vec4(c*(a*.95+g*.62)+vec3(1.,.9,.7)*w*.60,1.); }` });
}
function buildDrums() {
  DRUMS.forEach((d, i) => {
    const r = d.r, g = new THREE.Group(), body = new THREE.Group(), b = new Bag(), big = d.kind === 'big', L = big ? 2.0 : d.kind === 'naga' ? r * 1.65 : d.kind === 'oke' ? r * 1.5 : r * .92, WOODC = big ? '#8f2a20' : ['', '#a8352a', '#7a4526', '#c98a4b', '#b9773e', '#3c3a58', '#8a3355'][i];
    const back = (pts, n = 44) => { const q = G.lathe(pts, n); q.rotateX(PI / 2); return q; };   /* 回転体の軸を z に。y=0 が皮、-y が奥 */
    if (d.kind === 'shime') {
      b.add(back([[r * .10, -L], [r * .80, -L], [r * .86, -L * .75], [r * .90, -L * .5], [r * .86, -L * .25], [r * .80, -.03], [r * .8, 0]]), WOODC, { r: .3 });
      for (const y of [-.02, -L]) { b.add(G.tor(r * 1.10, .038, 44, 9), '#f3e3c2', { at: [0, 0, y], r: .7 }); b.add(back([[0, y + .004], [r * 1.10, y + .012]]), '#fbe9c6', { r: .7 }); b.add(G.tor(r * 1.02, .018, 40, 7), '#3a2a26', { at: [0, 0, y + .02], r: .6 }); }
      const n = 10; for (let k = 0; k < n; k++) for (const s of [0, 1]) { const q0 = (k + s) / n * TAU, q1 = (k + 1 - s) / n * TAU, R1 = r * 1.11; b.add(G.tube([[cos(q0) * R1, sin(q0) * R1, -.02], [cos((q0 + q1) / 2) * r * 1.0, sin((q0 + q1) / 2) * r * 1.0, -L / 2], [cos(q1) * R1, sin(q1) * R1, -L]], .022, 8, 6), d.hue, { r: .8 }); } b.add(G.tor(r * 1.015, .034, 40, 8), d.hue, { at: [0, 0, -L / 2], r: .8 });
    } else {
      const bulge = d.kind === 'oke' ? .06 : .17, pts = []; for (let k = 0; k <= 14; k++) { const v = k / 14; pts.push([r * (1 + bulge * sin(v * PI)), -L * (1 - v)]); }
      b.add(back(pts, 52), WOODC, { r: d.kind === 'oke' ? .55 : .24, shade: (x, y) => { const q = atan2(y, x); return .86 + .24 * noise2(q * 9 + 20, 3) + .08 * sin(q * 26); } });
      for (const y of [-.0, -L]) { b.add(back(y ? [[r * .96, y - .02], [r * 1.0, y], [r * 1.06, y + .10], [r * 1.045, y + .15]] : [[r * 1.07, -.17], [r * 1.045, -.10], [r * 1.02, -.02], [r * .985, .012]], 52), '#f0d9ad', { r: .7 }); }
      if (d.kind === 'naga' || big) { const n = big ? 40 : 30; for (const y of [-.105, -L + .10]) for (let k = 0; k < n; k++) { const q = k / n * TAU; b.add(G.ball(big ? .042 : .035, 8, 6), GOLDC, { at: [cos(q) * r * 1.052, sin(q) * r * 1.052, y], r: .28, m: .75 }); }
        for (const s of [-1, 1]) { b.add(G.ball(.09, 14, 10), GOLDC, { at: [s * r * 1.16, 0, -L * .5], s: [.5, 1, 1], r: .28, m: .8 }); b.add(G.tor(.13, .024, 24, 8), GOLDC, { at: [s * r * 1.22, -.12, -L * .5], rot: [0, PI / 2, 0], r: .28, m: .8 }); } }
      else { const n = 9; for (const y of [-.05, -L + .02]) b.add(G.tor(r * 1.09, .036, 48, 9), '#4a2d24', { at: [0, 0, y], r: .5 }); for (let k = 0; k < n; k++) for (const s of [0, 1]) { const q0 = (k + s) / n * TAU, q1 = (k + 1 - s) / n * TAU, R1 = r * 1.115; b.add(G.tube([[cos(q0) * R1, sin(q0) * R1, -.05], [cos((q0 + q1) / 2) * R1, sin((q0 + q1) / 2) * R1, -L / 2], [cos(q1) * R1, sin(q1) * R1, -L + .02]], .022, 10, 6), '#fff4de', { r: .85 }); } b.add(back([[r * 1.085, -L * .60], [r * 1.10, -L * .57], [r * 1.10, -L * .43], [r * 1.085, -L * .40]], 48), d.hue, { r: .8 }); }
    }
    body.add(b.mesh());
    const skin = new THREE.Mesh(new THREE.CircleGeometry(r * .99, 56), new THREE.MeshStandardMaterial({ map: skinTexture(i, d.hue), color: 0xe2d8c8, roughness: .62, envMapIntensity: .35, emissive: new THREE.Color(d.hue), emissiveIntensity: 0, emissiveMap: null })); skin.position.z = .014; skin.receiveShadow = true; body.add(skin);
    const rip = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.98, r * 1.98), rippleMat(d.hue)); rip.position.z = .035; rip.renderOrder = 3; body.add(rip);
    g.add(body); g.position.set(d.x, d.y, d.z); g.rotation.order = 'YXZ'; g.rotation.y = d.yaw; g.rotation.x = -(PI / 2 - d.tilt); scene.add(g);
    /* 台 */
    if (!big) {
      const s = new Bag(), gy = groundY(d.x, d.z) - d.y, up = V3(0, 0, 1).applyEuler(g.rotation), sd = V3(1, 0, 0).applyEuler(g.rotation), bk = up.clone().multiplyScalar(-L * .5), W = d.kind === 'shime' ? '#6b3a2a' : '#5b3527', lw = .06 + r * .03;
      for (const k of [-1, 1]) { const top = bk.clone().addScaledVector(sd, k * r * 1.10); for (const f of [-1, 1]) s.add(G.tube([[top.x, top.y + .05, top.z], [top.x + k * .10, lerp(top.y, gy, .55), top.z + f * r * .42], [top.x + k * .14, gy, top.z + f * r * .72]], lw, 12, 8), W, { r: .45 }); s.add(G.ball(lw * 1.7, 12, 9), GOLDC, { at: [top.x, top.y + .05, top.z], r: .3, m: .7 }); }
      for (const f of [-1, 1]) s.add(G.tube([[bk.x - sd.x * r * 1.2, gy * .62 + bk.y * .38, bk.z - sd.z * r * 1.2 + f * r * .45], [bk.x + sd.x * r * 1.2, gy * .62 + bk.y * .38, bk.z + sd.z * r * 1.2 + f * r * .45]], lw * .8, 6, 8), W, { r: .45 });
      const sm = s.mesh(); sm.position.set(d.x, d.y, d.z); stay(sm);
      const sh = shadowBlob(); sh.position.set(d.x, groundY(d.x, d.z) + .03, d.z - .3); sh.scale.set(r * 1.7, 1, r * 1.5);
    }
    drums.push({ ...d, i, g, body, skin, rip: rip.material.uniforms, ri: 0, v: 0, q: 0, glow: 0, inv: 0, hits: 0, side: 1, L, c: { x: 0, y: 0 }, ex: { x: 0, y: 0 }, ey: { x: 0, y: 0 } });
  });
}
const GOLDC = '#f0bd4e';
const _dv = V3(), _dw = V3();
/* 画面の上での太鼓の楕円(指が当たったかを調べる) */
function placeDrums() { for (const d of drums) { d.g.updateMatrixWorld(); toScreen(d.g.localToWorld(_dv.set(0, 0, 0)), d.c); toScreen(d.g.localToWorld(_dv.set(d.r, 0, 0)), d.ex); toScreen(d.g.localToWorld(_dv.set(0, d.r, 0)), d.ey); } }
/* 皮の座標(-1..1)に直す */
function skinUV(d, x, y) { const ax = d.ex.x - d.c.x, ay = d.ex.y - d.c.y, bx = d.ey.x - d.c.x, by = d.ey.y - d.c.y, D = ax * by - ay * bx, px = x - d.c.x, py = y - d.c.y; return [(px * by - py * bx) / D, (ax * py - ay * px) / D]; }
function updateDrums(dt) {
  for (const d of drums) {
    d.q += d.v * dt; d.v += (-d.q * 620 - d.v * 17) * dt; const s = clamp(d.q, -.16, .16); d.body.scale.set(1 + s * .35, 1 + s * .35, 1 - s); d.body.position.z = -max(0, s) * .5 * d.r;
    for (let k = 0; k < 3; k++) d.rip.t.value[k] += dt; d.glow = max(0, d.glow - dt * 3.4); d.inv = damp(d.inv, d.want || 0, 5, dt); d.rip.inv.value = d.inv; d.skin.material.emissiveIntensity = d.glow * .16;
  }
}

/* ── ばち:叩いた瞬間に皮の上にあり、はね返って消える ── */
const sticks = [];
function buildSticks() {
  const b = new Bag(); b.add(G.taper([[0, 0, 0], [0, .5, 0], [0, 1.15, 0]], t => .038 + .016 * t, 10, 10), '#f0cf95', { r: .5 }); b.add(G.ball(.043, 12, 9), '#f6dcab', { r: .5 }); b.add(G.cyl(.056, .056, .30, 12), '#e8433a', { at: [0, 1.0, 0], r: .6 }); b.add(G.ball(.056, 12, 8), '#fff4de', { at: [0, 1.17, 0], r: .5 }); const geo = b.geo();
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(geo, matProp), g = new THREE.Group(); m.castShadow = false; g.add(m); g.visible = false; scene.add(g); sticks.push({ g, t: 9, s: 1, d: null }); }
}
let stickI = 0;
function swing(d, u, v, ghost = 0) { const k = sticks[stickI]; stickI = (stickI + 1) % sticks.length; k.t = ghost ? -.32 : 0; k.s = d.side; d.side *= -1; k.d = d; k.ghost = ghost; k.g.scale.setScalar(clamp(d.r * 1.05, .62, 1.15)); d.g.localToWorld(_dv.set(u * d.r, v * d.r, .03)); k.g.position.copy(_dv); return k; }
const _qe = new THREE.Euler(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _yy = V3(0, 1, 0);
function updateSticks(dt) {
  for (const k of sticks) {
    k.t += dt; const L = k.ghost ? .55 : .34; if (k.t > L) { k.g.visible = false; continue; } k.g.visible = true;
    /* 柄は手前・下へ。叩いたあと持ち上がる */
    const a = k.t < 0 ? pow(-k.t / .32, .7) * .95 : easeOut(k.t / .16) * .75, fade = 1 - smooth(L * .55, L, k.t); _dw.set(k.s * .62, .30 + a * .75, 1.0 + .2 * a).normalize(); _qa.setFromUnitVectors(_yy, _dw); _qb.copy(k.d.g.quaternion); k.g.quaternion.copy(_qb).multiply(_qa); k.g.children[0].position.y = a * .30; k.g.children[0].scale.setScalar(max(.001, fade * (k.t < 0 ? 1 - smooth(-.26, -.32, k.t) * .9 : 1)));
  }
}

/* ══════════════════════════════════════════════════════════════════════
   9. 森のひろば
   ══════════════════════════════════════════════════════════════════════ */
const RING = { x: 0, z: -2.6, rx: 5.35, rz: 3.55 };
const inPlaza = (x, z, k = 1) => (x / (9.0 * k)) ** 2 + ((z + .2) / (8.2 * k)) ** 2;
function groundY(x, z) {
  const e = inPlaza(x, z);
  return smooth(.9, -1.5, z) * .46 * smooth(9, 6.5, abs(x)) + smooth(-2, -7, z) * .40 + smooth(-8.2, -15, z) * 2.6 + smooth(8.6, 15, abs(x)) * 1.5 * smooth(9, -2, z) + (noise2(x * .35 + 9, z * .35) - .5) * .34 * smooth(1.0, 1.6, e);
}
const standY = groundY;
const forest = {};
const GLSL_FOG = 'uniform vec3 uFogCol; uniform float uFogDen; vec3 fogged(vec3 c,float d){ float f=1.-exp(-uFogDen*uFogDen*d*d); return mix(c,uFogCol,f); }';
const pick = (...k) => Object.fromEntries(k.map(n => [n, U[n]]));
const FIREU = () => pick('uFireA', 'uFireB', 'uWarm', 'uLamp', 'uFlash');

/* 地面の色。遠くは頂点の色、広場のまわりは前もって焼いた絵(assets/ground.webp)で描く */
const GA = { x0: -13, x1: 13, z0: -12.5, z1: 10 }, _gc = ['#4f7a3e', '#6f9648', '#3c6440', '#c49a6c', '#a67c55', '#dcb988'].map(rgb);
function groundCol(x, z, out) {
  const [a, b, d, e, e2, e3] = _gc, n = noise2(x * .7, z * .7), m = noise2(x * .16 + 4, z * .16), q = inPlaza(x, z) + (noise2(x * .9, z * .9) - .5) * .34, k = 1 - smooth(.86, 1.08, q), rr = sqrt(((x - RING.x) / RING.rx) ** 2 + ((z - RING.z) / RING.rz) ** 2), path = exp(-(((rr - 1) * 4.2) ** 2)) * .8, sp = noise2(x * 2.3 + 3, z * 2.3);
  for (let c = 0; c < 3; c++) { const s = lerp(lerp(e2[c], e[c], n * .7 + sp * .5), e3[c], path * (.5 + .5 * sp)), gr = lerp(lerp(d[c], a[c], m), b[c], n * .7); out[c] = lerp(gr, s, k); } return k;
}
/* 動かないものの一覧。影のたまる所(隅・物の下)を前もって計算し、assets/shade.bin から読む */
const still = [], stay = m => { still.push(m); scene.add(m); return m; };
function buildGround() {
  const g = new THREE.PlaneGeometry(66, 54, 176, 144); g.rotateX(-PI / 2); g.translate(0, 0, -8);
  const P = g.attributes.position, C = new Float32Array(P.count * 3), o = [0, 0, 0]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, groundY(x, z)); groundCol(x, z, o); C.set(o, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); const mt = plushMaterial(.6), u = forest.groundU = { gMap: { value: null }, gK: { value: 0 } }, base = mt.onBeforeCompile;
  mt.onBeforeCompile = s => { base(s); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('uniform vec3 uRim;', 'uniform vec3 uRim; uniform sampler2D gMap; uniform float gK;').replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q=(vOP.xz-vec2(${GA.x0.toFixed(1)},${GA.z0.toFixed(1)}))/vec2(${(GA.x1 - GA.x0).toFixed(1)},${(GA.z1 - GA.z0).toFixed(1)}); vec2 e=min(q,1.-q); float k=gK*smoothstep(0.,.05,min(e.x,e.y)); if(k>0.) diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(gMap,q).rgb,k); }`); }; mt.customProgramCacheKey = () => 'ground';
  const m = new THREE.Mesh(g, mt); m.receiveShadow = true; scene.add(m); forest.ground = m;
}
/* 焼いておいた絵と影を読みこむ。読めない時も、そのまま遊べる */
const ASSET = document.currentScript && document.currentScript.src ? new URL('../assets/', document.currentScript.src).href : 'assets/';
async function loadBaked() {
  if (location.protocol === 'file:') return;
  const img = new Image(); img.decoding = 'async'; img.src = ASSET + 'ground.webp'; const a = img.decode().then(() => { const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; forest.groundU.gMap.value = t; forest.groundU.gK.value = 1; });
  const b = fetch(ASSET + 'shade.bin').then(r => r.ok ? r.arrayBuffer() : null).then(q => { if (!q) return; const u = new Uint8Array(q), n = still.reduce((s, m) => s + m.geometry.attributes.position.count, 0); if (u.length !== n) return; let k = 0; for (const m of still) { const c = m.geometry.attributes.color; for (let i = 0; i < c.count; i++) { const s = .30 + .70 * u[k++] / 255; c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s); } c.needsUpdate = true; } });
  await Promise.race([Promise.allSettled([a, b]), new Promise(r => setTimeout(r, 5000))]);
}

/* ── やぐら ── */
const YAG = { x: .35, z: -3.7, w: 5.3, d: 3.1, y: 2.60, top: 6.55 };
function buildYagura() {
  const b = new Bag(), { x, z, w, d, y, top } = YAG, W = '#8a5230', DW = '#5f3624', gy = groundY(x, z) - .3, X = w / 2 - .16, Z = d / 2 - .16;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.add(G.cyl(.13, .15, top - gy, 14), W, { at: [x + sx * X, (top + gy) / 2, z + sz * Z], r: .5 }); b.add(G.cyl(.20, .24, .24, 14), '#8d8a90', { at: [x + sx * X, gy + .42, z + sz * Z], r: .8 }); }
  for (const sz of [-1, 1]) for (const s of [-1, 1]) b.add(G.tube([[x - s * X, gy + .4, z + sz * Z], [x + s * X, y - .2, z + sz * Z]], .06, 4, 8), DW, { r: .6 });
  b.add(G.box(w + .5, .20, d + .5, .05), '#c48a55', { at: [x, y - .10, z], r: .6 }); for (let k = 0; k < 11; k++) b.add(G.box(.012, .012, d + .46, .003), '#7a4a2c', { at: [x - w / 2 + (k + .5) * w / 11, y + .003, z], r: .9 }); b.add(G.box(w + .62, .13, .13, .03), '#d23a30', { at: [x, y - .05, z + d / 2 + .25], r: .35 }); for (const s of [-1, 1]) b.add(G.box(.13, .13, d + .6, .03), '#d23a30', { at: [x + s * (w / 2 + .25), y - .05, z], r: .35 });
  /* てすり(まん中はあける) */
  for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) b.add(G.cyl(.035, .04, .52, 9), '#d23a30', { at: [x + s * (w / 2 + .1), y + .26, z - d / 2 + .1 + k * (d - .1) / 3], r: .4 }); b.add(G.cyl(.042, .042, d + .2, 9), '#d23a30', { at: [x + s * (w / 2 + .1), y + .52, z], rot: [PI / 2, 0, 0], r: .4 }); }
  /* 屋根:反りのあるかわら屋根 */
  for (const [yy, l, dd] of [[top - .16, w + .1, .16], [top - .55, w - .2, .10]]) { for (const s of [-1, 1]) { b.add(G.box(l, dd, .15, .03), W, { at: [x, yy, z + s * Z], r: .55 }); b.add(G.box(.15, dd, d - .1, .03), W, { at: [x + s * X, yy, z], r: .55 }); } }
  { const N = 26, M = 9, P = [], I = [], C = [], hw = w / 2 + .85, hd = d / 2 + .85, H = 1.25, base = [rgb('#3e5f78'), rgb('#4d7590')];
    for (let f = 0; f < 4; f++) { const s0 = P.length / 3; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, u = (i / N * 2 - 1), k = 1 - v * .92, lift = pow(abs(u), 3) * .22 * (1 - v) * (1 - v), yy = top + .02 + H * (v * .62 + v * v * .38) + lift + .028 * abs(sin((u * k + 1) * 9 * PI)); const a = u * k, X1 = f % 2 ? (f === 1 ? 1 : -1) * hw * k : a * hw * (f ? -1 : 1), Z1 = f % 2 ? a * hd * (f === 1 ? -1 : 1) : (f ? -1 : 1) * hd * k; P.push(x + X1, yy, z + Z1); const c = base[floor((u * k + 1) * 18) % 2]; C.push(...c.map(q => q * (.85 + .3 * ((j * 1.0) % 2 ? 1 : .8)))); if (i && j) { const q = s0 + j * (N + 1) + i; I.push(q - N - 2, q - N - 1, q, q - N - 2, q, q - 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('rm', new THREE.BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 ? 0 : .42), 3)); const m = new THREE.Mesh(g, matCloth); m.castShadow = true; stay(m);
    b.add(G.box(w * .20, .16, .24, .05), '#33506a', { at: [x, top + H + .02, z], r: .4 }); for (const s of [-1, 1]) b.add(G.ball(.12, 12, 9), GOLDC, { at: [x + s * w * .11, top + H + .14, z], r: .3, m: .7 }); for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(G.ball(.075, 10, 8), GOLDC, { at: [x + s * hw, top + .22, z + q * hd], r: .3, m: .7 }); }
  /* 大太鼓の台 */
  { const D = DRUMS[0], by = y; for (const s of [-1, 1]) for (const q of [.30, 1.5]) { b.add(G.tube([[D.x + s * .92, by, D.z - q], [D.x + s * .80, by + .30, D.z - q], [D.x + s * .66, D.y - .98, D.z - q]], .085, 8, 9), '#4a2a22', { r: .4 }); } for (const s of [-1, 1]) b.add(G.box(.16, .14, 1.7, .04), '#4a2a22', { at: [D.x + s * .90, by + .09, D.z - .9], r: .4 }); b.add(G.box(1.8, .10, .12, .03), '#4a2a22', { at: [D.x, by + .22, D.z - .28], r: .4 }); }
  stay(b.mesh());
  /* 紅白の幕 */
  { const P = [], C = [], I = [], N = 132, M = 8, red = rgb('#e23b32'), wh = rgb('#fff6ea'), y1 = y - .14, y0 = y - 1.28, run = [[x - w / 2 - .2, z - d / 2], [x - w / 2 - .2, z + d / 2 + .2], [x + w / 2 + .2, z + d / 2 + .2], [x + w / 2 + .2, z - d / 2]], len = [d + .2, w + .4, d + .2], tot = len[0] + len[1] + len[2];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { let s = i / N * tot, k = 0; while (k < 2 && s > len[k]) { s -= len[k]; k++; } const A = run[k], B = run[k + 1], t = s / len[k], v = j / M, nx = (B[1] - A[1]) / len[k], nz = -(B[0] - A[0]) / len[k], wv = .055 * sin(i / N * tot * 5.2) * (1 - v) + .02; P.push(lerp(A[0], B[0], t) - nx * wv, lerp(y0 + .10 * pow(abs(sin(i / N * tot * 1.18)), 1.5), y1, v), lerp(A[1], B[1], t) - nz * wv); const c = floor(i / N * tot / .44) % 2 ? red : wh, sh = .80 + .2 * cos(i / N * tot * 5.2); C.push(c[0] * sh, c[1] * sh, c[2] * sh); if (i && j) { const q = j * (N + 1) + i; I.push(q - N - 2, q - N - 1, q, q - N - 2, q, q - 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('rm', new THREE.BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 ? 0 : .9), 3)); const m = new THREE.Mesh(g, matCloth); m.castShadow = m.receiveShadow = true; stay(m); }
}

/* ── 鳥居と屋台 ── */
const wheels = [];
function buildProps() {
  const b = new Bag(), T = [-6.3, -11.6], ty = groundY(...T) - .2, V = '#e2492f';
  for (const s of [-1, 1]) { b.add(G.cyl(.15, .20, 4.0, 16), V, { at: [T[0] + s * 1.35, ty + 2.0, T[1]], rot: [0, 0, s * .03], r: .4 }); b.add(G.cyl(.24, .27, .34, 16), '#2e2a30', { at: [T[0] + s * 1.38, ty + .2, T[1]], r: .6 }); }
  b.add(G.box(3.5, .20, .20, .04), V, { at: [T[0], ty + 3.15, T[1]], r: .4 }); b.add(G.taper([[-2.45, 4.22, 0], [-1.2, 4.03, 0], [0, 4.0, 0], [1.2, 4.03, 0], [2.45, 4.22, 0]].map(p => [T[0] + p[0], ty + p[1], T[1]]), () => .17, 20, 8), V, { r: .4 }); b.add(G.taper([[-2.6, 4.47, 0], [-1.2, 4.24, 0], [0, 4.2, 0], [1.2, 4.24, 0], [2.6, 4.47, 0]].map(p => [T[0] + p[0], ty + p[1], T[1]]), () => .13, 20, 8), '#2e2a30', { r: .5 }); b.add(G.box(.34, .55, .12, .03), '#2e2a30', { at: [T[0], ty + 3.58, T[1] + .06], r: .5 }); b.add(G.tor(.10, .03, 20, 8), GOLDC, { at: [T[0], ty + 3.60, T[1] + .14], r: .3, m: .6 });
  for (let k = 0; k < 5; k++) b.add(G.box(2.6, .22, .5, .05), '#8d8a92', { at: [T[0], groundY(T[0], T[1] + 3.3 - k * .62) + .02, T[1] + 3.3 - k * .62], r: .85 });
  /* 屋台 */
  const stall = (sx, sz, ry, c1, c2) => {
    const q = new THREE.Matrix4().makeRotationY(ry).setPosition(sx, groundY(sx, sz), sz), add = (g, c, o = {}) => { const M = q.clone().multiply(new THREE.Matrix4().compose(V3(...(o.at || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))), V3(1, 1, 1))); b.add(g, c, { ...o, mat: M }); }, W = '#9a6238';
    for (const x of [-1.45, 1.45]) for (const z of [-.7, .7]) add(G.cyl(.06, .07, 2.6, 10), W, { at: [x, 1.3, z], r: .6 });
    add(G.box(3.1, .85, .10, .03), '#d9a368', { at: [0, .52, .72], r: .7 }); add(G.box(3.3, .09, .75, .03), '#efc58c', { at: [0, .98, .55], r: .6 }); add(G.box(3.0, 1.9, .05, .02), c2, { at: [0, 1.6, -.72], r: .9 }); for (let k = 0; k < 4; k++) add(G.ball(.17, 12, 8), k % 2 ? c1 : '#fff6ea', { at: [-1.05 + k * .7, .52, .775], r: .8 });
    for (let k = 0; k < 10; k++) { const x = -1.62 + (k + .5) * .324, c = k % 2 ? c1 : '#fff6ea'; add(G.box(.324, .035, 2.0, .01), c, { at: [x, 2.72, .18], rot: [.26, 0, 0], r: .85, e: .10 }); add(G.ball(.162, 10, 7), c, { at: [x, 2.44, 1.14], r: .85, e: .10 }); }
    for (let k = 0; k < 7; k++) { const x = -1.2 + k * .4; add(G.cyl(.012, .012, .42, 6), '#fff3da', { at: [x, 1.20, .52], r: .6 }); add(G.ball(.095, 12, 9), ['#e8352c', '#ff8a2c', '#e8352c', '#7bc648'][k % 4], { at: [x, 1.45, .52], r: .16 }); }
    for (let k = 0; k < 5; k++) { const p = V3(-1.2 + k * .6, 2.06, .86).applyMatrix4(q); wheels.push({ p, ry, c: ['#ff5a6a', '#ffd23f', '#45c8ff', '#7ed957', '#ff8ac0'][k], a: k }); }
  };
  stall(8.7, -5.6, -.62, '#e8433a', '#7a3a4a'); stall(-9.1, -5.2, .66, '#3f8dff', '#34507e'); stall(5.7, -10.2, -.22, '#f0a02c', '#8a5a3a');
  stay(b.mesh());
  /* かざぐるま */
  const w = new Bag(); for (let k = 0; k < 6; k++) { const q = k / 6 * TAU; w.add(G.ball(1, 10, 6), k % 2 ? '#fff8ee' : '#ffffff', { at: [cos(q) * .13, sin(q) * .13, .02], s: [.115, .058, .02], rot: [.35, 0, q], r: .5, e: .25 }); } w.add(G.ball(.034, 8, 6), GOLDC, { at: [0, 0, .05], r: .3 }); const wg = w.geo();
  for (const o of wheels) { const mt = matProp.clone(); mt.onBeforeCompile = matProp.onBeforeCompile; mt.customProgramCacheKey = matProp.customProgramCacheKey; mt.color.set(o.c); o.m = new THREE.Mesh(wg, mt); o.m.position.copy(o.p); o.m.rotation.y = o.ry; o.m.rotation.order = 'YXZ'; scene.add(o.m); }
}

/* ── 木・しげみ・草 ── */
function leafTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), r = makeRng(5);
  for (let i = 0; i < 15; i++) { const t = i * 2.4, d = i < 9 ? 34 : 14, x = 64 + cos(t) * d * (.7 + r() * .4), y = 64 + sin(t) * d * (.7 + r() * .4), s = 13 + r() * 6, q = t + r(); c.save(); c.translate(x, y); c.rotate(q); const l = 168 + r() * 87 | 0; c.fillStyle = `rgb(${l},${l},${l})`; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .85, s, 0); c.quadraticCurveTo(0, s * .85, -s, 0); c.fill(); c.restore(); }
  const t = new THREE.CanvasTexture(cv); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
class Foliage {
  constructor() { this.pos = []; this.nor = []; this.root = []; this.col = []; this.balls = []; }
  blob(x, y, z, r, n, col, rootY, ph, side, size = .62, sq = .85) {
    this.balls.push([x, y, z, r, sq]);
    const a = rgb(col);
    for (let i = 0; i < n; i++) {
      const u = 1 - (i + .5) / n * 2, q = i * 2.39996 + ph, k = sqrt(1 - u * u), nx = cos(q) * k, ny = u, nz = sin(q) * k; if (nz < -.55) continue;
      const w = r * (.80 + R0() * .26), s = size * (.75 + R0() * .55), v = .86 + R0() * .28, lift = .72 + .34 * smooth(-1, .8, ny);
      this.pos.push(x + nx * w, y + ny * w * sq, z + nz * w); this.nor.push(nx, ny + .15, nz, s); this.root.push(rootY, ph + (nx + nz) * .3, side, R0() * TAU); this.col.push(a[0] * v * lift, a[1] * v * lift, a[2] * v * lift);
    }
  }
  mesh() {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const I = (n, a, k) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), k)); I('iPos', this.pos, 3); I('iNor', this.nor, 4); I('iRoot', this.root, 4); I('iCol', this.col, 3); g.instanceCount = this.pos.length / 3;
    const m = new THREE.ShaderMaterial({ uniforms: { ...pick('uTime', 'uBeat', 'uWind', 'uDance', 'uKeyDir', 'uKeyCol', 'uAmbCol', 'uRim', 'uFogCol', 'uFogDen'), ...FIREU(), map: { value: leafTexture() } }, alphaToCoverage: true,
      vertexShader: GLSL_SWAY + GLSL_FIRE + `attribute vec3 iPos,iCol; attribute vec4 iNor,iRoot; varying vec2 vU; varying vec3 vC; varying float vD; uniform vec3 uKeyDir,uKeyCol,uAmbCol,uRim;
        void main(){ vec3 p=iPos; p+=swayOff(max(0.,p.y-iRoot.x),iRoot.y,iRoot.z); vec3 n=normalize(iNor.xyz); float a=iRoot.w+.16*sin(uTime*1.7+iRoot.w*9.+p.x)*(1.+uDance); vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*iNor.w;
          vec4 mv=viewMatrix*vec4(p,1.); mv.xy+=q; gl_Position=projectionMatrix*mv; vU=position.xy+.5; vD=-mv.z;
          float l=dot(n,uKeyDir)*.5+.5; l*=l; vec3 V=normalize(cameraPosition-p); float rim=pow(1.-abs(dot(n,V)),2.)*max(0.,n.y*.6+.5);
          vC=iCol*(uAmbCol*(.55+.45*n.y)+uKeyCol*l+fireAt(p,n))+uRim*rim*(iCol+.02)*.9; }`,
      fragmentShader: GLSL_FOG + `uniform sampler2D map; varying vec2 vU; varying vec3 vC; varying float vD; void main(){ vec4 t=texture2D(map,vU); float a=clamp((t.a-.45)/max(fwidth(t.a),.001)+.5,0.,1.); if(a<.02) discard; gl_FragColor=vec4(fogged(vC*(.55+.6*t.r),vD),a); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
}
const GREENS = ['#5f8f42', '#4f7f42', '#74a04a', '#427548', '#86a850', '#3c6f4c'];
const TREES = [[-10.6, -3.0, 7.8, 0], [-13.0, -6.6, 9.4, 1], [-10.0, -9.4, 7.6, 2], [-12.2, 1.4, 8.4, 3], [10.8, -3.0, 8.0, 4], [13.2, -6.4, 9.2, 0], [10.6, -9.6, 7.8, 3], [12.2, 1.2, 8.6, 1], [-14.5, -13, 9.0, 5], [14.5, -13, 9.0, 5], [-10.8, -17, 6.8, 1], [1.8, -18.5, 5.4, 0], [10.6, -17.4, 6.6, 2], [-2.6, -19, 5.0, 3]];
function buildTrees() {
  const F = new Foliage(), T = new Bag();
  TREES.forEach(([x, z, h, c], i) => {
    const y = groundY(x, z) - .15, ph = i * 1.37, side = x > 0 ? -1 : 1, R = makeRng(i * 77 + 3), lean = (R() - .5) * .8, far = z < -11, r0 = .32 + h * .026; T.root = [x, y, z, ph];
    T.add(G.taper([[x, y - .3, z], [x + lean * .3, y + h * .25, z], [x + lean * .7, y + h * .5, z + .1], [x + lean, y + h * .78, z]], t => r0 * (1.0 - .72 * t) + .32 * exp(-t * 11), 18, 10), '#6f5240', { r: .9 });
    for (let k = 0; k < 4; k++) { const q = k * 1.7 + R(), y1 = y + h * (.40 + k * .09); T.add(G.taper([[x + lean * .5, y1, z], [x + lean * .6 + cos(q) * h * .13, y1 + h * .12, z + sin(q) * h * .10], [x + lean + cos(q) * h * .24, y1 + h * .19, z + sin(q) * h * .16]], t => r0 * .34 * (1 - .7 * t), 8, 7), '#6f5240', { r: .9 }); }
    const n = far ? 5 : 8, dens = far ? 46 : 112, S = far ? 1.05 : .78; F.blob(x + lean, y + h * .82, z, h * .22, dens * 1.3 | 0, GREENS[c % 6], y, ph, side, S);
    for (let k = 0; k < n; k++) { const q = k / n * TAU + R(), d = h * (.17 + .07 * R()), yy = y + h * (.60 + .17 * R()); F.blob(x + lean + cos(q) * d, yy, z + sin(q) * d * .75, h * (.135 + .04 * R()), dens, GREENS[(c + (k % 3 === 0 ? 1 : 0)) % 6], y, ph, side, S); }
  });
  T.root = null; const t = new THREE.Mesh(T.geo(), matTrunk); t.receiveShadow = true; t.frustumCulled = false; scene.add(t); forest.fol = F;
}
const BUSHES = [[-8.2, 1.9, .84], [8.3, 1.8, .84], [-9.3, -1.0, .80], [9.4, -1.2, .80], [-7.4, -8.2, .84], [7.6, -8.4, .80], [-3.2, -9.0, .82], [2.6, -9.2, .84], [-.4, -9.4, .74], [-8.4, 4.4, .9], [8.6, 4.2, .9], [-9.0, -11, 1.0], [4.8, -12.6, .9], [-2.4, -12.6, .9]];
function buildBushes() {
  BUSHES.forEach(([x, z, s], i) => { const y = groundY(x, z), ph = i * 2.1, side = x > 0 ? -1 : 1, c = GREENS[(i * 5 + 1) % 6]; for (const [dx, dy, dz, r] of [[0, .42, 0, .62], [-.62, .28, .05, .46], [.62, .28, .05, .46], [.25, .30, .34, .40], [-.28, .28, .34, .40]]) forest.fol.blob(x + dx * s * 1.25, y + dy * s * 1.25, z + dz * s, r * s * 1.25, 76, c, y - 1.2, ph, side, .42 * s + .1); });
  scene.add(forest.fol.mesh());
}
function buildGrass(n) {
  const g = new THREE.InstancedBufferGeometry(), w = .5, vp = [], vi = [], vo = [];
  [[0, 0, 1, 0], [2.4, -1.6, .8, -.5], [-2.2, -1.2, .88, .55], [.9, 2.0, .66, .25]].forEach(([ox, oz, h, tl], k) => { const b = k * 5; vp.push(-w, 0, 0, w, 0, 0, -w * .72, .5, 0, w * .72, .5, 0, 0, 1, 0); vi.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4); for (let j = 0; j < 5; j++) vo.push(ox, oz, h, tl); });
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vp), 3)); g.setAttribute('off', new THREE.BufferAttribute(new Float32Array(vo), 4)); g.setIndex(vi);
  const A = [], B = [], C = []; let i = 0, tries = 0; const c1 = rgb('#527f42'), c2 = rgb('#83a854'), c3 = rgb('#417348');
  while (i < n && tries++ < n * 8) {
    const z = 8.5 - pow(R0(), .8) * 23, x = (R0() * 2 - 1) * (15 - z * .75), e = inPlaza(x, z) + (noise2(x * .9, z * .9) - .5) * .34; if (e < .93 || (e < 1.1 && R0() < .5)) continue;
    const h = (.17 + .24 * R0()) * (e < 1.15 ? .7 : 1), k = noise2(x * .5, z * .5), v = .8 + R0() * .4; A.push(x, groundY(x, z) - .02, z, h); B.push((R0() - .5) * 1.4, .022 + .016 * R0(), (R0() - .5) * .5, R0()); for (let q = 0; q < 3; q++) C.push(lerp(lerp(c3[q], c1[q], smooth(.2, .5, k)), c2[q], smooth(.5, .85, k)) * v); i++;
  }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 3)); g.instanceCount = i;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...pick('uTime', 'uBeat', 'uWind', 'uDance', 'uKeyCol', 'uAmbCol', 'uFogCol', 'uFogDen', 'uRim'), ...FIREU() },
    vertexShader: GLSL_FIRE + `attribute vec4 iA,iB,off; attribute vec3 iC; uniform float uTime,uBeat,uWind,uDance; uniform vec3 uKeyCol,uAmbCol,uRim; varying vec3 vC; varying float vD;
      void main(){ float t=position.y; vec3 p=iA.xyz; float c=cos(iB.x),s=sin(iB.x); float w=sin(uTime*1.6+iA.x*.7+iA.z*.5)*.5+sin(uTime*2.7+iB.x)*.2; float b=sin(uBeat*3.14159265)*(iA.x>0.?-1.:1.)*uDance; float bend=(iB.z+off.w+w*.35*uWind+b*.55)*t*t; float H=iA.w*off.z;
        p.xz+=vec2(off.x*c-off.y*s,off.x*s+off.y*c)*iB.y*1.5; p.x+=(position.x*c)*iB.y*2.+bend*H; p.z+=(position.x*s)*iB.y*2.; p.y+=t*H*(1.-.3*bend*bend);
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; vD=-mv.z; float l=mix(.62,1.35,t); vC=iC*l*(uAmbCol*1.25+uKeyCol*.80+fireAt(p,vec3(0.,1.,0.))*.9)+uRim*iC*t*t*.40; }`,
    fragmentShader: GLSL_FOG + 'varying vec3 vC; varying float vD; void main(){ gl_FragColor=vec4(fogged(vC,vD),1.); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o);
}

/* ── 空:夕焼けの名残から、星の夜へ ── */
function buildSky() {
  const m = forest.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...pick('uTime', 'uNight', 'uFlash'), top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, starK: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 top,mid,low,uFlash; uniform float uTime,uNight,starK;` + GLSL_NOISE + `
      float fbm(vec2 p){ return vnoise(vec3(p,0.))*.5+vnoise(vec3(p*2.1,3.))*.28+vnoise(vec3(p*4.3,7.))*.15; }
      void main(){ vec3 d=normalize(vP); vec2 p=vec2(atan(d.x,-d.z),asin(d.y)); float h=p.y; vec3 c=mix(low,mid,smoothstep(-.06,.10,h)); c=mix(c,top,smoothstep(.07,.40,h));
        float cl=smoothstep(.50,.82,fbm(vec2(p.x*6.+uTime*.005,h*24.))); c=mix(c,mix(low*1.1+.03,mid*1.25+.015,uNight),cl*mix(.65,.22,uNight)*smoothstep(-.08,.05,h)*(1.-smoothstep(.2,.45,h)));
        vec2 g=p*vec2(74.,82.); vec2 id=floor(g); vec2 f=fract(g)-.5; float r=h31(vec3(id,1.)); vec2 o=(vec2(h31(vec3(id,2.)),h31(vec3(id,3.)))-.5)*.6; float sd=length(f-o); float tw=.6+.4*sin(uTime*(1.+r*2.)+r*40.);
        c+=vec3(.85,.92,1.)*step(.70,r)*(1.-smoothstep(0.,.13*(.35+r*.65),sd))*tw*starK*1.9*smoothstep(-.02,.10,h); c+=uFlash*.10*(1.-smoothstep(.0,.6,h)); gl_FragColor=vec4(c,1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 32), m); s.renderOrder = -10; s.frustumCulled = false; scene.add(s); forest.skyMesh = s;
  forest.ridges = [];
  [[-60, 9.4, 2.0, 5], [-48, 7.0, 1.7, 6], [-37, 5.4, 1.5, 7]].forEach(([z, y, amp, sd], k) => {
    const N = 460, W = 56, p = [], ix = []; for (let i = 0; i <= N; i++) { const x = lerp(-W, W, i / N), hill = noise2(x * .05 + sd, sd) * amp * 2.3 + smooth(6, 40, abs(x)) * 3.4, u = x * (1.6 - k * .3) + sd, f = u - floor(u), tr = pow(1 - abs(f * 2 - 1), .75) * (.5 + 1.0 * hash2(floor(u), sd)) * (k === 2 ? 1.0 : k ? .8 : .0); p.push(x, y - amp + hill + tr, z, x, -6, z); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); const mm = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, uFlash: U.uFlash }, vertexShader: 'varying float y; void main(){ y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float y; uniform vec3 c,c2,uFlash; void main(){ gl_FragColor=vec4(mix(c2,c,smoothstep(2.,8.5,y))+uFlash*.05,1.); }', side: THREE.DoubleSide });
    const o = new THREE.Mesh(g, mm); o.frustumCulled = false; o.renderOrder = -9 + k; scene.add(o); forest.ridges.push(mm);
  });
}
function buildEnv() {
  const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c=mix(vec3(.16,.10,.07),vec3(.36,.30,.42),smoothstep(-.4,.2,d.y)); c=mix(c,vec3(.30,.38,.75),smoothstep(.1,.8,d.y)); c+=vec3(3.6,3.0,2.8)*smoothstep(.88,.97,dot(d,normalize(vec3(-.45,.7,.55)))); c+=vec3(4.2,2.2,.9)*smoothstep(.80,.95,dot(d,normalize(vec3(.9,.12,.1)))); c+=vec3(4.2,2.2,.9)*smoothstep(.80,.95,dot(d,normalize(vec3(-.9,.12,.1)))); gl_FragColor=vec4(c,1.); }' });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 20), m)); const g = new THREE.PMREMGenerator(renderer); scene.environment = g.fromScene(s, .03).texture; g.dispose();
}
/* ── 空気の色:0 = 日が沈んだばかり、1 = 祭りの夜 ── */
const MOOD = [
  { k: 0,   top: '#3f63b4', mid: '#a88ac8', low: '#ffb184', fog: '#b08fae', key: '#cfd8ff', ki: 1.45, hs: '#b9c2ff', hg: '#8a7a86', hi: 1.05, rim: '#ffcfb8', ri: .60, r: ['#8b80b4', '#6b6796', '#4f547c'] },
  { k: .5,  top: '#27408f', mid: '#6a5cae', low: '#e58a86', fog: '#6f5f97', key: '#b9c8ff', ki: 1.35, hs: '#96a4f4', hg: '#6b6078', hi: .98, rim: '#ffb99a', ri: .75, r: ['#5a5594', '#474a7e', '#353c64'] },
  { k: 1,   top: '#0a1138', mid: '#212c6b', low: '#6d4c8a', fog: '#2c2c62', key: '#a4b9ff', ki: 1.0, hs: '#7a8cf0', hg: '#4b4566', hi: .78, rim: '#ffb184', ri: .8, r: ['#2c3170', '#232a5e', '#1b2349'] }
].map(m => { const o = {}; for (const k in m) o[k] = Array.isArray(m[k]) ? m[k].map(x => new THREE.Color(x)) : typeof m[k] === 'string' ? new THREE.Color(m[k]) : m[k]; return o; });
const _hc = new THREE.Color();
function setMood(x, dim = 0) {
  let i = 0; while (i < MOOD.length - 2 && x > MOOD[i + 1].k) i++; const A = MOOD[i], B = MOOD[i + 1], t = clamp((x - A.k) / (B.k - A.k)), C = (n, o) => o.copy(A[n]).lerp(B[n], t), N = n => lerp(A[n], B[n], t), s = forest.sky.uniforms, F = U.uFlash.value, q = 1 - dim * .35;
  C('top', s.top.value); C('mid', s.mid.value); C('low', s.low.value); s.starK.value = smooth(.15, 1, x);
  C('fog', U.uFogCol.value); scene.fog.color.copy(U.uFogCol.value); scene.fog.density = U.uFogDen.value = lerp(.0105, .0135, x);
  C('key', key.color); key.intensity = N('ki') * q; U.uKeyCol.value.copy(key.color).multiplyScalar(key.intensity * .40);
  C('hs', hemi.color); C('hg', hemi.groundColor); hemi.intensity = N('hi') * q; U.uAmbCol.value.copy(hemi.color).lerp(hemi.groundColor, .4).multiplyScalar(hemi.intensity * .42);
  hemi.color.add(_hc.copy(F).multiplyScalar(1.2)); hemi.groundColor.add(_hc.copy(F).multiplyScalar(.3));
  C('rim', U.uRim.value).multiplyScalar(N('ri')); forest.ridges.forEach((m, k) => { m.uniforms.c.value.copy(A.r[k]).lerp(B.r[k], t); m.uniforms.c2.value.copy(U.uFogCol.value); });
  U.uNight.value = smooth(.2, 1, x); scene.environmentIntensity = lerp(.9, .6, x); post.out.uniforms.bloom.value = lerp(.42, .60, x); post.out.uniforms.expo.value = lerp(1.0, 1.06, x) * (1 - dim * .12);
}

/* ══════════════════════════════════════════════════════════════════════
   9.5 篝火と提灯:踊る子がふえるほど、炎は高く、明かりはふえる
   ══════════════════════════════════════════════════════════════════════ */
const fires = [], FIRE_AT = [[-7.35, -3.2], [7.4, -3.2]];
function buildFires() {
  FIRE_AT.forEach(([x, z], i) => {
    const y = groundY(x, z), b = new Bag(), IR = '#3b3438'; for (let k = 0; k < 3; k++) { const q = k / 3 * TAU + .5; b.add(G.tube([[x + cos(q) * .78, y, z + sin(q) * .70], [x + cos(q) * .16, y + 1.10, z + sin(q) * .14], [x - cos(q) * .34, y + 1.62, z - sin(q) * .32]], .045, 12, 8), IR, { r: .5, m: .5 }); }
    for (const [h, r] of [[1.32, .36], [1.56, .52], [1.82, .64]]) b.add(G.tor(r, .035, 34, 7), IR, { at: [x, y + h, z], rot: [PI / 2, 0, 0], r: .5, m: .5 }); for (let k = 0; k < 10; k++) { const q = k / 10 * TAU; b.add(G.tube([[x + cos(q) * .26, y + 1.24, z + sin(q) * .26], [x + cos(q) * .46, y + 1.50, z + sin(q) * .46], [x + cos(q) * .66, y + 1.90, z + sin(q) * .66]], .024, 8, 6), IR, { r: .5, m: .5 }); }
    for (let k = 0; k < 9; k++) { const q = k * 2.4, l = .95; b.add(G.cyl(.085, .10, l, 9), k % 2 ? '#7a4a2c' : '#5e3823', { at: [x + cos(q) * .16, y + 1.74 + (k % 3) * .08, z + sin(q) * .16], rot: [PI / 2 - .35 + (k % 3) * .12, q, 0], r: .9, e: .30 }); }
    stay(b.mesh());
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, sd: { value: i * 7.3 + 1 }, k: { value: .1 }, puff: { value: 0 }, asp: { value: 1.7 } },
      vertexShader: 'varying vec2 v; uniform float k,puff; void main(){ v=uv; vec4 mv=viewMatrix*vec4(modelMatrix[3].xyz,1.); mv.xy+=vec2(position.x*mix(1.35,3.9,k)*(1.+puff*.16),position.y*mix(1.2,5.3,k)*(1.+puff*.28)); mv.z+=.5; gl_Position=projectionMatrix*mv; }',
      fragmentShader: `varying vec2 v; uniform float uTime,sd,k,puff,asp; ` + GLSL_NOISE + `
        float fb(vec2 p){ return vnoise(vec3(p,sd))*.55+vnoise(vec3(p*2.05,sd+3.))*.28+vnoise(vec3(p*4.1,sd+7.))*.17; }
        float tongue(vec2 p,float cx,float w,float h,float s){ float t=uTime*mix(1.05,.80,k)+s; float hh=h*(.90+.12*sin(t*5.1+s*9.)); float y=p.y/hh; if(y>1.) return 0.; float a=fb(vec2(p.x*1.2+s*3.,p.y*1.9-t*1.8))-.5, b=fb(vec2(p.x*3.4+s*5.,p.y*4.2-t*3.2))-.5; float x=p.x-cx*(1.-y*.35)+a*1.25*pow(y,1.1)+b*.40*y; float W=w*pow(1.-y,.95)*(.70+1.15*pow(y,.5)); return clamp(1.-abs(x)/max(W,.001),0.,1.)*smoothstep(0.,.06,p.y); }
        void main(){ vec2 p=vec2(v.x*2.-1.,v.y); float f=tongue(p,0.,.50,1.,0.); f=max(f,tongue(p,-.36,.30,.62,1.7)*.9); f=max(f,tongue(p,.38,.30,.68,3.1)*.9); f=max(f,tongue(p,-.15,.28,.84,5.3)*.95); f=max(f,tongue(p,.18,.26,.80,7.9)*.95);
          float edge=smoothstep(0.,.30,f); float cut=fb(vec2(p.x*3.2,p.y*3.4-uTime*2.4)); edge*=smoothstep(.08,.40,f+(1.-p.y)*.55-cut*.50); float heat=clamp(f*1.02+(1.-p.y)*.38-.50+cut*.16+puff*.08,0.,1.);
          vec3 c=mix(vec3(.90,.12,.02),vec3(1.,.33,.04),smoothstep(.0,.28,heat)); c=mix(c,vec3(1.,.60,.11),smoothstep(.24,.56,heat)); c=mix(c,vec3(1.,.88,.45),smoothstep(.55,.95,heat)); c*=mix(.95,1.5,smoothstep(.2,.95,heat));
          float al=edge*smoothstep(1.,.80,p.y); gl_FragColor=vec4(c*al,al*.86); }` });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), m); o.position.set(x, y + 1.42, z); o.frustumCulled = false; o.renderOrder = 5; scene.add(o); fires.push({ x, y: y + 1.6, z, u: m.uniforms, k: .1, puff: 0, i });
  });
  /* 火の粉:空へまい上がる */
  const n = 340, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const f = fires[i % 2]; p.set([f.x, f.y, f.z], i * 3); s.set([R0(), R0(), R0(), floor(i / 2) / (n / 2)], i * 4); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 4)); const m = forest.embers = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...pick('uTime', 'uPx'), amt: { value: .1 }, k: { value: .1 } },
    vertexShader: 'attribute vec4 s; uniform float uTime,uPx,amt,k; varying float a; void main(){ float T=2.6+s.x*2.6; float u=fract(uTime/T+s.y); float h=u*(2.+6.5*k)*(.6+s.z*.7); vec3 p=position+vec3((s.x-.5)*1.1*k+sin(uTime*1.6+s.y*30.)*.35*u+(s.z-.5)*2.6*u,h+.3,(s.y-.5)*.8*k+cos(uTime*1.3+s.x*30.)*.3*u); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; a=step(s.w,amt)*smoothstep(0.,.08,u)*(1.-u)*(.6+.4*sin(uTime*14.+s.x*60.)); gl_PointSize=uPx*(5.+6.*s.z)*(18./-mv.z); }',
    fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.||a<.01) discard; gl_FragColor=vec4(vec3(2.6,1.15,.30)*(1.-d)*a*1.3,1.); }' });
  const e = new THREE.Points(g, m); e.frustumCulled = false; e.renderOrder = 6; scene.add(e);
}
function updateFires(dt) {
  const n = st.n / 12, want = st.phase === 'hush' ? .62 : st.phase === 'climax' ? 1.12 : .06 + .94 * pow(n, .8);
  for (const f of fires) { f.k = damp(f.k, want, 1.6, dt); f.puff = damp(f.puff, 0, 4.2, dt); f.u.k.value = f.k; f.u.puff.value = f.puff; const T = U.uTime.value, fl = .86 + .10 * sin(T * 11 + f.i * 2) + .08 * sin(T * 17.3 + f.i) + .05 * sin(T * 29), I = (.12 + .95 * f.k + f.puff * .22) * fl, l = fireLight[f.i]; l.intensity = 3.6 * I; l.position.set(f.x, f.y + .5 + 1.5 * f.k, f.z + .5); const q = f.i ? U.uFireB.value : U.uFireA.value; q.set(f.x, f.y + .6 + 1.6 * f.k, f.z + .8, 1.15 * I); }
  forest.embers.uniforms.amt.value = clamp(.06 + fires[0].k * .8 + fires[0].puff * .3); forest.embers.uniforms.k.value = fires[0].k; if (audio.fireG && (updateFires.t = (updateFires.t || 0) + dt) > .2) { updateFires.t = 0; audio.set(audio.fireG.gain, .035 + .075 * fires[0].k, .5); }
}

/* ── 提灯:36個 ── */
const lamps = [];
const PAPER = ['#ff7a52', '#ffd27a', '#ff9ab0', '#fff0cc', '#ffa64a', '#ff6f6f'];
function buildLamps() {
  const Y = YAG, A = [Y.x, Y.top + 1.15, Y.z + .2], str = [], line = (a, b, sag, n, s) => { const pts = []; for (let k = 0; k <= 26; k++) { const u = k / 26; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } str.push(pts); for (let k = 0; k < n; k++) { const u = (k + .75) / (n + .35); lamps.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), z: lerp(a[2], b[2], u), s }); } };
  line([A[0] - .3, A[1], A[2]], [-8.6, 7.5, 3.6], .75, 7, .60); line([A[0] + .3, A[1], A[2]], [8.9, 7.5, 3.6], .75, 7, .60);
  line([A[0] - .4, A[1], A[2] - .5], [-11.2, 7.0, -8.2], .7, 6, .66); line([A[0] + .4, A[1], A[2] - .5], [11.4, 7.0, -8.2], .7, 6, .66);
  for (let k = 0; k < 6; k++) lamps.push({ x: Y.x + (k - 2.5) * (Y.w + .9) / 5.6, y: Y.top + .02, z: Y.z + Y.d / 2 + .80, s: .52 });
  for (const s of [-1, 1]) { const px = s * 7.9, pz = -6.7, py = groundY(px, pz); str.push([[px, py, pz], [px, py + 3.1, pz], [px - s * .55, py + 3.25, pz + .1]]); for (const q of [0, 1]) lamps.push({ x: px - s * (.55 - q * .0), y: py + 3.2 - q * .95, z: pz + .1, s: .56, fix: q }); }
  /* ひも */
  const sb = new Bag(); for (const p of str) sb.add(G.tube(p, p.length < 5 ? .055 : .022, p.length < 5 ? 10 : 40, 5), p.length < 5 ? '#6f4630' : '#4b3a3a', { r: .8 }); const sm = sb.mesh(matProp, false); scene.add(sm);
  /* ともる順番:やぐらに近い所から外へ */
  lamps.forEach((l, i) => { l.lit = 0; l.on = 0; l.ch = 0; l.sw = 0; l.sv = 0; l.ph = R0() * TAU; l.o = hypot(l.x - Y.x, (l.z - Y.z) * .8) - (l.s < .55 ? 4 : 0) + R0() * .5; l.c = PAPER[i % 6]; });
  lamps.order = lamps.map((_, i) => i).sort((a, b) => lamps[a].o - lamps[b].o);
  const pr = [], n = 20; for (let k = 0; k <= n; k++) { const v = k / n, y = lerp(-.62, .62, v); pr.push([.02 + .50 * pow(1 - pow(abs(v * 2 - 1), 2.7), .52) + (k % 2 ? .014 : -.006), y]); } const bodyG = G.lathe(pr, 22), cap = new Bag(); for (const s of [-1, 1]) { cap.add(G.cyl(.25, .25, .11, 18), '#2b2226', { at: [0, s * .63, 0], r: .5 }); } cap.add(G.cyl(.012, .012, .22, 5), '#2b2226', { at: [0, .78, 0] }); cap.add(G.cyl(.05, .015, .26, 8), '#ffd98a', { at: [0, -.80, 0], r: .8, e: .2 });
  const N = lamps.length, lit = lamps.litA = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2), col = new Float32Array(N * 3); lamps.forEach((l, i) => col.set(rgb(l.c), i * 3)); lit.setUsage(THREE.DynamicDrawUsage); bodyG.setAttribute('lit', lit); bodyG.setAttribute('ic', new THREE.InstancedBufferAttribute(col, 3));
  const m = new THREE.ShaderMaterial({ uniforms: { ...pick('uTime', 'uAmbCol', 'uKeyCol', 'uKeyDir', 'uFogCol', 'uFogDen'), ...FIREU() },
    vertexShader: GLSL_FIRE + 'attribute vec2 lit; attribute vec3 ic; varying vec3 n,c,L; varying vec2 v,li; varying float vD,nv; uniform vec3 uAmbCol,uKeyCol,uKeyDir; void main(){ v=uv; c=ic; li=lit; vec4 w=instanceMatrix*vec4(position,1.); n=normalize(mat3(instanceMatrix)*normal); vec4 mv=viewMatrix*w; vD=-mv.z; nv=abs(dot(normalize(cameraPosition-w.xyz),n)); float l=dot(n,uKeyDir)*.5+.5; L=uAmbCol*1.5+uKeyCol*l*l+fireAt(w.xyz,n)*.8; gl_Position=projectionMatrix*mv; }',
    fragmentShader: GLSL_FOG + 'varying vec3 n,c,L; varying vec2 v,li; varying float vD,nv; uniform float uTime; void main(){ float band=smoothstep(.17,.19,v.y)*(1.-smoothstep(.81,.83,v.y)); float rib=.80+.20*abs(sin(v.y*62.8)); vec3 paper=mix(vec3(.90,.16,.10),c,band); float dot1=1.-smoothstep(.115,.125,length(vec2(fract(v.x*4.+.125)-.5,(v.y-.5)*1.25))*1.0); paper=mix(paper,mix(vec3(1.,.97,.88),vec3(.86,.16,.12),step(.5,c.b)),dot1*band*.9); vec3 a=paper*L*rib; float core=pow(nv,1.5)*exp(-pow((v.y-.44)*2.3,2.)); vec3 pp=pow(paper,vec3(1.35)); vec3 g=pp*(.98+.42*core)*rib+vec3(1.,.50,.14)*core*.30*(1.-dot1*.6); vec3 o=mix(a,g*(1.+li.y*.55),li.x); gl_FragColor=vec4(fogged(o,vD*.7),1.); }' });
  const B = lamps.B = new THREE.InstancedMesh(bodyG, m, N), K = lamps.K = new THREE.InstancedMesh(cap.geo(), matProp, N); for (const o of [B, K]) { o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); }
  lamps.lit = 0;
}
const _lm = new THREE.Matrix4(), _lq = new THREE.Quaternion(), _le = new THREE.Euler(), _lp = V3(), _lq2 = V3(), _ls = V3();
/* つぎにともる提灯 */
const nextLamp = () => { const i = lamps.order.find(i => !lamps[i].on); return i === undefined ? null : lamps[i]; };
function lightLamp(l, delay = 0) { if (!l || l.on) return; l.on = 1; l.at = S + delay; lamps.lit++; l.rung = false; }
function updateLamps(dt) {
  let sum = 0; const T = U.uTime.value; lamps.forEach((l, i) => {
    if (l.on && !l.rung && S >= l.at) { l.rung = true; l.sv += 2.4; l.fl = 1; const k = lamps.lit % 10; audio.note('bell', penta(74, k % 8), audio.now, .5, .55, 1.2); sparkle(l.x, l.y - .2, l.z + .3, l.c, 8, 1.2, .22); }
    l.fl = max(0, (l.fl || 0) - dt * 1.3); l.lit = damp(l.lit, l.rung ? 1 : l.ch * .42, l.rung ? 5 : 8, dt); sum += l.rung ? l.lit : 0; l.sw += l.sv * dt; l.sv += (-l.sw * 34 - l.sv * 1.9 + sin(T * .9 + l.ph) * .35) * dt; const pulse = l.rung ? (.06 * sin(T * 7 + l.ph * 3) + st.beatK * .30) : 0;
    lamps.litA.setXY(i, l.lit * (1 + pulse * .4), l.fl + pulse + st.dance * .15); _le.set(l.sw * .35, l.ph, l.sw * .55); _lq.setFromEuler(_le); _lp.set(0, -.86 * l.s, 0).applyQuaternion(_lq); _lp.x += l.x; _lp.y += l.y; _lp.z += l.z; const k = l.s * (1 + l.fl * .22 * sin(l.fl * 9)); _lm.compose(_lp, _lq, _ls.set(k, k, k)); lamps.B.setMatrixAt(i, _lm); lamps.K.setMatrixAt(i, _lm); l.p = l.p || V3(); l.p.copy(_lp); });
  lamps.litA.needsUpdate = lamps.B.instanceMatrix.needsUpdate = lamps.K.instanceMatrix.needsUpdate = true; const g = sum / lamps.length; st.lampK = g; lampLight.intensity = 5.4 * g * (1 + st.beatK * .10); U.uLamp.value = .40 * g; U.uGlow.value = .25 + g * .55;
}

/* ══════════════════════════════════════════════════════════════════════
   9.7 花火
   一つぶごとに「生まれた時刻・場所・速さ」を渡し、動きは絵筆の側で計算する。
   尾は、同じ光を少し前の時刻で重ねて描く。
   ══════════════════════════════════════════════════════════════════════ */
const FW = { N: 42000, i: 0, t: 0, list: [], flash: [0, 0, 0], count: 0 };
function buildFireworks() {
  const N = FW.N, g = new THREE.BufferGeometry(), mk = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  FW.P = mk('position', 3); FW.V = mk('vel', 3); FW.A = mk('a', 4); FW.C = mk('col', 3); FW.L = mk('lag', 2); for (let i = 0; i < N; i++) FW.A.setXYZW(i, -99, 1, 0, 0);
  const m = FW.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, uPx: U.uPx },
    vertexShader: `attribute vec3 vel,col; attribute vec4 a; attribute vec2 lag; uniform float T,uPx; varying vec3 c; varying float b;
      void main(){ float t=T-a.x-lag.x; float L=a.y; if(t<0.||t>L||T-a.x>L+.6){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; b=0.; c=vec3(0.); return; } float K=a.w>1.5&&a.w<2.5?.0:a.w>.5&&a.w<1.5?1.25:2.5; float gv=a.w>.5&&a.w<1.5?2.3:1.25; vec3 p=position;
        if(K>0.){ float e=1.-exp(-K*t); p+=vel*e/K; p.y-=gv*(t-e/K)/K*1.6; } else { float u=t/L; p+=vel*(1.-(1.-u)*(1.-u)); p.x+=sin(t*13.+lag.y*20.)*.05*(1.-u); }
        float u=t/L; float f=1.-u; f=a.w>.5&&a.w<1.5?pow(f,1.1):pow(f,.8)*(1.-smoothstep(.82,1.,u)); float tw=a.w>2.5?mix(1.,.55+.45*sin(t*(20.+lag.y*14.)+lag.y*60.),smoothstep(.40,.65,u)):1.; b=f*tw*(a.w>1.5&&a.w<2.5?1.:mix(.05,1.,smoothstep(.0,.20,t)))*exp(-lag.x*(a.w>.5&&a.w<1.5?2.6:7.0)); c=mix(vec3(1.,.95,.82)*1.25,col,smoothstep(0.,.22,u)); if(a.w>.5&&a.w<1.5) c=mix(c,vec3(1.,.50,.15),smoothstep(.45,1.,u));
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*a.z*(40./-mv.z)*(lag.x>0.?.78:1.); }`,
    fragmentShader: 'varying vec3 c; varying float b; void main(){ if(b<.004) discard; float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float k=exp(-d*d*5.5)*1.7+pow(1.-d,3.)*.35; gl_FragColor=vec4(c*k*b*1.55,1.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = -4; scene.add(o); FW.o = o;
}
let fwLo = 1e9, fwHi = -1;
function star(x, y, z, vx, vy, vz, t0, life, size, kind, c, trail) {
  FW.end = max(FW.end || 0, t0 + life + .7);
  for (let k = 0; k < trail; k++) { const i = FW.i; FW.i = (FW.i + 1) % FW.N; FW.P.setXYZ(i, x, y, z); FW.V.setXYZ(i, vx, vy, vz); FW.A.setXYZW(i, t0, life, size, kind); FW.C.setXYZ(i, c[0], c[1], c[2]); FW.L.setXY(i, k * (kind === 1 ? .034 : kind === 2 ? .013 : .017), hash2(i, 3)); if (i < fwLo) fwLo = i; if (i > fwHi) fwHi = i; }
}
/* 形の輪郭(顔・ハート・星・花)を点の列に */
const SHAPES = {
  heart: n => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [16 * pow(sin(t), 3) / 16, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16 + .1]; }),
  star: n => Array.from({ length: n }, (_, i) => { const u = i / n * 10, k = floor(u), f = u - k, q = j => { const r = j % 2 ? .46 : 1.05, a = PI / 2 + j * PI / 5; return [cos(a) * r, sin(a) * r]; }, A = q(k), B = q(k + 1); return [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; }),
  flower: n => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, r = .62 + .40 * abs(cos(t * 2.5)); return [cos(t + .31) * r, sin(t + .31) * r]; }),
sun: n => { const o = [], m = floor(n * .36); for (let i = 0; i < m; i++) { const t = i / m * TAU; o.push([cos(t) * .46, sin(t) * .46]); } for (let k = 0; k < 10; k++) for (let i = 0; i < 6; i++) { const t = k / 10 * TAU, r = .64 + i * .075; o.push([cos(t) * r, sin(t) * r]); } return o; },
  clover: n => { const o = [], m = floor(n / 3); for (let k = 0; k < 3; k++) for (let i = 0; i < m; i++) { const t = (i + .5) / m * TAU, x = 16 * pow(sin(t), 3) / 38, y = (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 38 + .52, q = k * TAU / 3; o.push([x * cos(q) - y * sin(q), x * sin(q) + y * cos(q)]); } return o; },
  wave: n => { const o = [], m = floor(n / 3); for (const y of [-.52, 0, .52]) for (let i = 0; i < m; i++) { const x = i / (m - 1) * 2 - 1; o.push([x * .98, y + sin(x * 9.4) * .17]); } return o; },
  tomoe: n => { const o = [], m = floor(n / 3); for (let k = 0; k < 3; k++) for (let i = 0; i < m; i++) { const u = i / m, q = k * TAU / 3; let x, y; if (u < .5) { const t = u * 2 * TAU; x = cos(t) * .25; y = .42 + sin(t) * .25; } else { const v = (u - .5) * 2, t = PI / 2 + .55 - v * 1.75, r = lerp(.70, .98, v); x = cos(t) * r; y = sin(t) * r; } o.push([x * cos(q) - y * sin(q), x * sin(q) + y * cos(q)]); } return o; },
  face: (n, ear = 0) => { const o = []; for (let i = 0; i < n * .5; i++) { const t = i / (n * .5) * TAU; o.push([cos(t) * .92, sin(t) * .82 - .08]); } const e = floor(n * .15) + (ear ? 5 : 0); for (const s of [-1, 1]) for (let i = 0; i < e; i++) { const u = i / (e - 1); if (ear === 1) { const t = lerp(-.35, PI + .35, u); o.push([s * (.36 + cos(t) * .17), .98 + sin(t) * .62]); } else if (ear === 2) o.push(u < .5 ? [s * lerp(.20, .66, u * 2), lerp(.76, 1.22, u * 2)] : [s * lerp(.66, .82, u * 2 - 1), lerp(1.22, .34, u * 2 - 1)]); else { const t = lerp(-.55, PI * 1.02, u); o.push([s * (.70 + cos(t) * .30), .66 + sin(t) * .32]); } } for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = i / 7 * TAU; o.push([s * .34 + cos(t) * .075, .06 + sin(t) * .10]); } for (let i = 0; i < n * .09; i++) { const u = i / (n * .09) * 2 - 1; o.push([u * .27, -.40 + u * u * .14]); } return o; },
  bunny: n => SHAPES.face(n, 1), neko: n => SHAPES.face(n, 2)
};
const SHAPE_N = { face: 130, bunny: 130, neko: 130, sun: 112, clover: 126, wave: 90, tomoe: 120 }, hueShift = (c, k) => c.map(x => lerp(x, 1, k));
function burst(x, y, z, type, hue, hue2, R, quiet) {
  const t = FW.t, c = rgb(hue), d = rgb(hue2 || '#fff0b8'), V = R * 2.5; FW.count++;
  if (SHAPES[type]) { const pts = SHAPES[type](SHAPE_N[type] || 96), tilt = (R0() - .5) * .25; for (const [a, b] of pts) { const X = a * cos(tilt) - b * sin(tilt), Y = a * sin(tilt) + b * cos(tilt); star(x, y, z, X * V * .92, Y * V * .92, (R0() - .5) * .8, t, 2.5 + R0() * .2, 10.5, 0, c, 6); } }
  else if (type === 'willow') { const n = 130; for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n * 2, q = i * 2.39996, k = sqrt(1 - u * u), s = .72 + R0() * .32; star(x, y, z, cos(q) * k * V * .50 * s, u * V * .50 * s + R * .3, sin(q) * k * V * .50 * s, t, 3.6 + R0() * .9, 7.4, 1, rgb('#ffc861'), 20); } }
  else { const n = type === 'big' ? 260 : 150, core = type === 'ring' ? 0 : .45; for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n * 2, q = i * 2.39996, k = sqrt(1 - u * u), s = .95 + R0() * .08; star(x, y, z, cos(q) * k * V * s, u * V * s, sin(q) * k * V * s, t, 1.9 + R0() * .5, 8.6, type === 'big' || type === 'glit' ? 3 : 0, i % 7 === 0 ? hueShift(c, .5) : c, 11); }
    const m = floor(n * .38); for (let i = 0; i < m; i++) { const u = 1 - (i + .5) / m * 2, q = i * 2.39996, k = sqrt(1 - u * u); star(x, y, z, cos(q) * k * V * core, u * V * core, sin(q) * k * V * core, t, 1.6 + R0() * .3, 7.8, 0, d, 7); }
    if (type === 'ring') for (let i = 0; i < 70; i++) { const q = i / 70 * TAU; star(x, y, z, cos(q) * V * 1.35, sin(q) * V * .42, sin(q) * V * .6, t, 1.8, 8, 0, d, 7); } }
  /* 明かりは小さく、続けて光っても明るくなりすぎない(まぶしさをおさえる) */
  const room = max(0, 1 - (FW.flash[0] + FW.flash[1] + FW.flash[2]) * 1.5), f = .20 * clamp(R / 4.5, .35, 1.2) * room; for (let k = 0; k < 3; k++) FW.flash[k] += (type === 'willow' ? rgb('#ffc861')[k] : c[k]) * f;
  if (!quiet) { const v = clamp(R / 5, .35, 1); audio.fx('boom', { v: .60 * v, rate: 1.25 - v * .28 + R0() * .06, pan: x / 16, wet: .5 }); if (type === 'willow' || type === 'big' || type === 'glit') audio.fx('para', { v: .22 * v, rate: .9 + R0() * .3, pan: x / 16, when: audio.now + .35, wet: .5 }); }
}
/* 打ち上げ:x は横の位置、y は開く高さ */
function launch(o) { const { x, y, z = -27, x0 = x * .8, y0 = 1.5, z0 = z, rise = 1.15, type, hue, hue2, R = 4, quiet, hyu = true } = o; const c = rgb('#ffdf9a'); star(x0, y0, z0, x - x0, y - y0, z - z0, FW.t, rise, 12.5, 2, c, 26); FW.list.push({ t: FW.t + rise, x, y, z, type, hue, hue2, R, quiet }); if (hyu && !quiet) audio.fx('hyu', { v: .13, rate: 1.1 / rise * (.94 + R0() * .12), pan: x / 16, wet: .5 }); }
function updateFireworks(dt) {
  FW.t += dt; FW.m.uniforms.T.value = FW.t; for (let i = FW.list.length - 1; i >= 0; i--) { const f = FW.list[i]; if (FW.t >= f.t) { FW.list.splice(i, 1); burst(f.x, f.y, f.z, f.type, f.hue, f.hue2, f.R, f.quiet); } }
  for (let k = 0; k < 3; k++) FW.flash[k] *= exp(-2.6 * dt); U.uFlash.value.setRGB(...FW.flash); FW.o.visible = FW.t < (FW.end || 0);   /* 花火のない間は描かない */
  if (fwHi >= 0) { const n = fwHi - fwLo + 1; for (const a of [FW.P, FW.V, FW.A, FW.C, FW.L]) { a.addUpdateRange(fwLo * a.itemSize, n * a.itemSize); a.needsUpdate = true; } fwLo = 1e9; fwHi = -1; }
}

/* ══════════════════════════════════════════════════════════════════════
   10. 粒と光:音符・きらめき・花びら、足もとの光
   ══════════════════════════════════════════════════════════════════════ */
const P_NOTE = 0, P_NOTE2 = 1, P_STAR = 2, P_DOT = 3, P_LEAF = 4, P_PETAL = 5, P_RING = 6;
const bits = { N: 420, i: 0, a: [] };
function buildBits() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'), cell = (i, f) => { c.save(); c.translate((i % 4) * 128 + 64, floor(i / 4) * 128 + 64); f(); c.restore(); };
  c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  cell(0, () => { c.save(); c.translate(-14, 26); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 21, 16, 0, 0, TAU); c.fill(); c.restore(); c.lineWidth = 9; c.beginPath(); c.moveTo(3, 20); c.lineTo(3, -42); c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(3, -40); c.quadraticCurveTo(12, -20, 30, -14); c.stroke(); });
  cell(1, () => { for (const x of [-26, 20]) { c.save(); c.translate(x, 28); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, 17, 13, 0, 0, TAU); c.fill(); c.restore(); } c.lineWidth = 8; c.beginPath(); c.moveTo(-12, 24); c.lineTo(-12, -32); c.lineTo(34, -40); c.lineTo(34, 24); c.stroke(); c.lineWidth = 15; c.beginPath(); c.moveTo(-10, -30); c.lineTo(32, -37); c.stroke(); });
  cell(2, () => { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 11 : 52, q = i / 8 * TAU; c.quadraticCurveTo(0, 0, cos(q) * (i % 2 ? 0 : r), sin(q) * (i % 2 ? 0 : r)); } c.fill(); const g = c.createRadialGradient(0, 0, 0, 0, 0, 40); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.fillStyle = '#fff'; });
  cell(3, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 58); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); c.fillStyle = '#fff'; });
  cell(4, () => { c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(0, -40, 46, 0); c.quadraticCurveTo(0, 40, -46, 0); c.fill(); });
  cell(5, () => { c.beginPath(); c.moveTo(0, 42); c.bezierCurveTo(-52, 0, -30, -46, 0, -26); c.bezierCurveTo(30, -46, 52, 0, 0, 42); c.fill(); });
  cell(6, () => { c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.stroke(); });
  const tx = new THREE.CanvasTexture(cv), g = new THREE.InstancedBufferGeometry(), N = bits.N; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  bits.A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); bits.B = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); bits.C = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); for (const [n, b] of [['A', bits.A], ['B', bits.B], ['C', bits.C]]) { b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: tx }, uNight: U.uNight },
    vertexShader: 'attribute vec4 A,B; attribute vec3 C; varying vec2 u; varying vec3 c; varying float al,ty; void main(){ float s=sin(B.x),k=cos(B.x); vec2 q=mat2(k,s,-s,k)*position.xy*A.w; vec4 mv=viewMatrix*vec4(A.xyz,1.); mv.xy+=q; gl_Position=projectionMatrix*mv; if(A.w<=0.) gl_Position=vec4(2.,2.,2.,1.); ty=B.y; u=(vec2(mod(ty,4.),1.-floor(ty/4.))+vec2(position.x+.5,position.y+.5))/vec2(4.,2.); c=C; al=B.z; }',
    fragmentShader: 'uniform sampler2D map; uniform float uNight; varying vec2 u; varying vec3 c; varying float al,ty; void main(){ float a=texture2D(map,u).a*al; if(a<.003) discard; bool solid=ty<1.5||(ty>3.5&&ty<5.5); float glow=solid?mix(1.05,1.7,uNight):mix(1.3,2.1,uNight); gl_FragColor=vec4(c*glow*a,a*(solid?.9:mix(.35,.05,uNight))); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 8; scene.add(o); for (let i = 0; i < N; i++) bits.a.push({ on: false });
}
const _bc = new THREE.Color();
function bit(o) { const p = bits.a[bits.i]; bits.i = (bits.i + 1) % bits.N; _bc.set(o.col || '#ffffff'); Object.assign(p, { on: true, t: -(o.delay || 0), life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s: .3, rot: 0, vr: 0, sw: 0, to: null, grow: 0 }, o, { r: _bc.r, gg: _bc.g, b: _bc.b, x0: o.x, y0: o.y, z0: o.z, ph: R0() * TAU }); return p; }
function updateBits(dt) {
  const A = bits.A.array, B = bits.B.array, C = bits.C.array;
  for (let i = 0; i < bits.N; i++) {
    const p = bits.a[i], k = i * 4; if (!p.on) { A[k + 3] = 0; continue; } p.t += dt; if (p.t < 0) { A[k + 3] = 0; continue; } const u = p.t / p.life; if (u >= 1) { p.on = false; A[k + 3] = 0; continue; }
    if (p.to) { const q = u * u * (3 - 2 * u), h = 1 - q; p.x = p.x0 * h * h + (p.x0 * .8 + p.to[0] * .2 + sin(p.ph) * .5) * 2 * h * q + p.to[0] * q * q; p.y = p.y0 * h * h + (p.y0 + 3.0) * 2 * h * q + p.to[1] * q * q; p.z = p.z0 * h * h + (p.z0 + .8) * 2 * h * q + p.to[2] * q * q; p.x += sin(p.t * 3.4 + p.ph) * .16; }
    else { const d = exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += (p.vx + p.sw * sin(p.t * 2.2 + p.ph)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    p.rot += p.vr * dt; const s = p.s * (p.grow ? 1 + p.grow * easeOut(u) : easeBack(min(1, p.t / .22))) * (p.to ? 1 + u * .5 : 1); A[k] = p.x; A[k + 1] = p.y; A[k + 2] = p.z; A[k + 3] = s; B[k] = p.rot + (p.type < 2 ? .22 * sin(p.t * 4 + p.ph) : 0); B[k + 1] = p.type; B[k + 2] = (p.grow ? 1 - u : 1 - smooth(.62, 1, u)) * (p.al ?? 1); C[i * 3] = p.r; C[i * 3 + 1] = p.gg; C[i * 3 + 2] = p.b;
  }
  bits.A.needsUpdate = bits.B.needsUpdate = bits.C.needsUpdate = true;
}
function sparkle(x, y, z, col, n = 12, sp = 1.6, s = .26) { for (let i = 0; i < n; i++) { const q = i / n * TAU + R0(), e = R0() * .9; bit({ type: i % 3 ? P_STAR : P_DOT, x, y, z, vx: cos(q) * sp * (.5 + e), vy: sp * (.3 + R0() * 1.1), vz: sin(q) * sp * .5, drag: 2.4, g: .7, s: s * (.5 + R0() * .8), life: .7 + R0() * .7, col: i % 4 ? col : '#ffffff', vr: 2 - R0() * 4 }); } }

/* 足もとの光の輪(席・目じるし) */
function glowDisc(col) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, k: { value: 0 }, r: { value: .72 }, fill: { value: .5 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k,r,fill; void main(){ float d=length(v); float ring=exp(-pow((d-r)*9.,2.)); float f=(1.-smoothstep(0.,1.,d))*fill; gl_FragColor=vec4(c*(ring+f)*k,1.); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), m); o.renderOrder = 1; scene.add(o); return o;
}
/* やわらかい接地の影 */
function shadowBlob() {
  const m = shadowBlob.m = shadowBlob.m || new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: .42 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float a=1.-smoothstep(.1,1.,length(v)); gl_FragColor=vec4(.05,.05,.10,a*a*k); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), m); o.renderOrder = 0; scene.add(o); return o;
}


/* ══════════════════════════════════════════════════════════════════════
   11. あそび
   ══════════════════════════════════════════════════════════════════════ */
const st = { phase: 'gather', phaseT: 0, n: 0, hits: 0, groove: 0, beatK: 0, bp: 0, bpT: 0, mood: 0, dance: 0, lampK: 0, climaxes: 0, ring: 0, ringT: 0, dir: 1, steps: 0, lastTouch: 0, lastHit: -9, hintT: 2.4, hintI: 0, fest: 0, intro: 1, camK: 0, bump: 0, allT: 0, roll: 0, dim: 0, fwT: -9, shows: 0 };
let S = 0, dtF = .016;
const follow = makeFollow(), animals = {}, list = []; let master = null;

/* ── お囃子:旋律の一音ごとに、いる仲間の分だけ楽器が重なる ── */
let ti = 0, fueA = null, fueB = null, lastM = 81;
function emit(kind, T, auto) {
  if (st.phase === 'hush') return 2; const when = T - audio.off, n = st.phase === 'climax' ? 12 : st.n, v = auto ? .62 : .82;
  if (kind === 'mel') {
    const N = TUNE[ti % TUNE.length]; ti++; lastM = N.m; const hold = auto ? N.d * follow.q * .94 : clamp(follow.iti * 1.25, .2, 1.0);
    audio.note('koto', N.m - 12, when, .5, .95 * v, 1.0); if (n >= 4) audio.note('koto', N.m, when, .4, .38 * v, .7);
    if (n >= 2) { audio.release(fueA, when); fueA = audio.note('fue', N.m, when, hold, .72 * v); } if (n >= 8) { audio.release(fueB, when); fueB = audio.note('fue', penta(N.m, -2), when, hold, .42 * v); }
    if (N.strong) { const R = ROOT[N.c]; if (n >= 3) audio.note('bass', R[0], when, .6, .75 * v, .7); if (n >= 6) for (const m of R) audio.note('koto', m + 12, when, .5, .36 * v, .9); }
    if (n >= 10 && N.first) audio.note('bell', N.m, when, .5, .35, 1.2);
    if (auto && (N.strong || st.phase === 'climax')) { beatStep(); danceStep(st.phase === 'climax' ? [2, 3, 0, 6, 3, 2, 4, 5][st.steps % 8] : [2, 3, 2, 3, 4, 4, 6, 6][st.steps % 8], st.phase === 'climax' ? .80 : .52); if (n && st.steps % 4 === 0 && st.phase !== 'climax') masterHit(.16, when); }
    return N.d;
  }
  if (kind === 'fill') { audio.fx('kane', { v: (n >= 1 ? .34 : .16) * v, when, wet: .3 }); if (n >= 5) audio.fx('clap', { v: .16 * v, when, pan: .2, wet: .3 }); if (n >= 7) audio.note('koto', penta(lastM, -2) - 12, when, .3, .30, .5); }
  if (kind === 'orn') audio.note('koto', penta(lastM, [1, -1, 2, -2][follow.taps % 4]) - 12, when, .3, .50 * v, .4);
}
const beatStep = (k = 1) => { st.bpT = min(st.bpT + 1, st.bp + 2.5); st.beatK = max(st.beatK, k); };   /* 速い連打では脈打ちを弱める(まぶしさをおさえる) */

/* ── 太鼓を叩く ── */
function hit(d, u = 0, v = 0, { vel = 1, kid = true, delay = 0 } = {}) {
  const r = hypot(u, v), rim = r > .86; if (rim) { u *= .9 / r; v *= .9 / r; }
  const ok = audio.drum(d.i, vel * (kid ? 1 : .8), rim, d.x / 8);
  d.v += 3.1 * vel; d.glow = 1; d.hits++; const k = d.ri = (d.ri + 1) % 3; d.rip.t.value[k] = 0; d.rip.p.value[k].set(u, v); if (d.i || kid) swing(d, u, v);
  d.g.localToWorld(_dv.set(u * d.r, v * d.r, .1)); const X = _dv.x, Y = _dv.y, Z = _dv.z; bit({ type: P_RING, x: X, y: Y, z: Z + .1, s: d.r * .7, grow: 1.9, life: .42, al: .65, col: d.hue });
  if (d.i === 0) masterSwing(); if (!kid) return ok;
  /* ここから先は、子どもの一打だけが起こすこと */
  const iti = S - st.lastHit; st.lastHit = S; st.hits++; st.groove = min(1, st.groove + .05); const calm = clamp((iti - .06) / .30, .15, 1); st.bump = max(st.bump, calm);
  if (st.phase !== 'hush') follow.hit(S, emit); beatStep(calm); danceStep(d.i, 1);
  if (st.n >= 1) audio.fx('clap', { v: (.07 + .010 * st.n) * clamp(iti / .32, .3, 1), wet: .3, pan: -.2 });
  const g = clamp(iti / .36, .3, 1.25) * (.85 + .45 * st.groove); if (st.phase === 'gather') pull(g); for (const f of fires) f.puff = min(1.2, f.puff + .55 * calm);
  for (let i = 0; i < 4; i++) bit({ type: i % 2 ? P_STAR : P_DOT, x: X, y: Y, z: Z + .1, vx: (R0() - .5) * 3.2, vy: 1.6 + R0() * 2, vz: .5, g: 4.5, s: .16 + R0() * .14, life: .5 + R0() * .3, col: d.hue, vr: 3 });
  const L = nextLamp(); if (L && st.phase === 'gather') { L.ch = min(1, L.ch + .23 * min(1, g)); bit({ type: P_NOTE + (st.hits % 3 === 0 ? 1 : 0), x: X, y: Y + .2, z: Z, to: [L.p.x, L.p.y, L.p.z], s: .42, life: .85, col: d.hue }); if (L.ch >= 1) lightLamp(L, .7); }
  else if (st.phase !== 'climax' && !(st.phase === 'after')) bit({ type: P_NOTE, x: X, y: Y + .2, z: Z, vy: 2.4, vx: (R0() - .5) * 1.4, drag: .6, s: .42, life: 1.1, col: d.hue });
  if (st.climaxes && st.phase !== 'hush' && S - st.fwT > .26) { st.fwT = S; if (st.phase === 'climax' || st.hits % 2 === 0) kidFirework(d); if (st.phase === 'after') { st.fest += min(1.2, iti / .3); if (st.fest > 46) startRoll(true); } }
  return ok;
}
/* 叩いた太鼓の皮の絵が、そのまま花火になる */
const KIDFW = ['tomoe', 'sun', 'star', 'clover', 'wave', 'flower', 'heart'];
function kidFirework(d) { const x = d.x * 2.6 + (R0() - .5) * 4 + (d.i ? 0 : (R0() - .5) * 8), y = 12.5 + R0() * 4.5; d.g.localToWorld(_dv.set(0, 0, .2)); launch({ x, y, x0: _dv.x, y0: _dv.y, z0: _dv.z, rise: .55, type: KIDFW[d.i], hue: d.hue, hue2: '#fff0b8', R: 2.6 + d.r * 1.5, hyu: false }); }

/* ── 近づいてくる:一打ごとに一歩 ── */
/* 待つ場所 → 飛びこむ場所。前のたいこに隠れない所を通る。うさぎは初めから広場にいて、最初の一打で輪に入る */
const START = { rabbit: [-2.9, -1.0, -2.3, -.7], frog: [5.7, -1.9, 3.5, -.9], cat: [-6.2, -2.0, -3.8, -1.0], monkey: [8.3, -1.5, 4.5, -1.2], mouse: [-8.6, -1.3, -4.7, -1.2], pig: [9.8, .4, 4.9, -1.0], shiba: [7.6, -7.8, 4.4, -4.0], fox: [-3.7, -9.6, -4.0, -4.2], bear: [-8.0, -7.6, -5.0, -4.0], sheep: [3.7, -9.8, 4.6, -4.4], boar: [9.9, .4, 5.8, -1.2], panda: [-9.8, .4, -5.8, -1.2] };
/* 踊りの場所:手前に6匹、うしろに6匹。うしろの子は、手前の子のあいだから顔が見える */
const SLOT = [2, 3, 1, 4, 0, 5, 8, 9, 7, 10, 6, 11], BACK = [-4.95, -3.32, -1.70, 1.70, 3.32, 4.95];
const waiting = () => CAST.map(i => animals[i]).filter(a => a.state === 'wait');
function pull(g) {
  const w = waiting(); w.forEach((a, k) => { const q = [lerp(.105, .056, st.n / 11), .030, .016, .008][k] || .002; a.prog = min(1.02, a.prog + q * g); a.vy = max(a.vy, k < 5 ? 5.0 - k * .35 : 2.8); a.stp = { move: k % 3 === 2 ? 6 : 4, amp: .85, t: S, s: k % 2 ? 1 : -1 }; });
  for (const a of w) if (a.prog >= 1) join(a);
}
function join(a) {
  if (a.state !== 'wait') return; a.state = 'go'; a.slot = SLOT[st.n0 = (st.n0 || 0)]; st.n0++; a.go = { t: 0, x: a.root.position.x, z: a.root.position.z, y: a.root.position.y, k: 0 }; a.joy = 2; a.open = 1; audio.fx('pop', { v: .32, rate: 1.1 + st.n0 * .03, pan: a.root.position.x / 8 }); sparkle(a.root.position.x, a.root.position.y + a.s * 1.2, a.root.position.z + .4, HUE[a.id], 10);
}
function arrived(a) {
  a.state = 'dance'; st.n++; a.joy = 2.2; a.vy = 6.2; a.spinV = 1; const R = a.root.position; sparkle(R.x, R.y + a.s, R.z + .5, HUE[a.id], 18, 2.2, .32); bit({ type: P_RING, x: R.x, y: R.y + .1, z: R.z, s: .8, grow: 3, life: .7, col: HUE[a.id], al: .8 });
  audio.fx('wah', { v: .22, pan: R.x / 8, rate: 1 + (st.n % 3) * .059 * 2 }); for (const f of fires) f.puff = 1.3; audio.fx('flare', { v: .28 }); for (let k = 0; k < 2; k++) lightLamp(nextLamp(), .10 + k * .22);
  for (const b of list) if (b !== a && b.state === 'dance') { b.joy = max(b.joy, 1); b.vy = max(b.vy, 3); } if (st.n === 12) st.allT = S;
}
const slotPos = (k, o) => { const f = k < 6, x = (f ? (k - 2.5) * 1.42 : BACK[k - 6]) + st.ring; o.x = x; o.z = f ? 1.62 - x * x * .075 : -1.55 + x * x * .010; o.q = x * .16; return o; };

/* ── 踊り:叩いた太鼓で、形がきまる ── */
function danceStep(move, amp) {
  st.steps++; if (amp > .8) { st.ringT = clamp(st.ringT + st.dir * .30, -.45, .45); if (abs(st.ringT) >= .44) st.dir = -Math.sign(st.ringT); }
  for (const a of list) { if (a.state !== 'dance' && a !== master) continue; const s = (a.slot || 0) % 2 ? 1 : -1; a.stp = { move, amp, t: S, s: st.steps % 2 ? s : -s }; a.pump = max(a.pump, amp);
    const J = [7.6, 4.2, 5.4, 5.4, 5.2, 6.6, 5.6][move] * lerp(.30, 1, amp) * (.94 + .12 * hash2(a.seed, 1)); a.vy = max(a.vy, J * (1 - .55 * clamp(a.y * 1.3))); a.squash = 0; if (move === 5 && amp > .8 && a.spinV <= 0) a.spinV = 1; if (amp > .8) a.open = max(a.open, .8); }
}
const POSE = [   /* [左手 x,y,z, 右手 x,y,z, 体の前かがみ, 体のかたむき] */
  s => [-.82, 1.58, .12, .82, 1.58, .12, -.06, 0], s => [-.92, .74, .22, .92, .74, .22, .22, 0], s => [.24, .74, .50, .92, 1.30, .12, .02, -.34], s => [-.92, 1.30, .12, -.24, .74, .50, .02, .34],
  s => [-.10, .84, .68, .10, .84, .68, .10, .12 * s], s => [-.86, .86, .04, .86, .86, .04, 0, 0], s => [-.70, 1.46, .20, .70, 1.46, .20, -.08, .26 * s]
];
const _sp = {}, P8 = new Float32Array(8);
function act(a, dt) {
  const R = a.root.position, T = U.uTime.value, isM = a === master, dancing = a.state === 'dance' || isM, G = st.groove, lively = dancing ? .35 + .65 * max(G, st.dance) : 0;
  a.joy = max(0, a.joy - dt); a.open = max(0, a.open - dt * 2.6); a.pump = damp(a.pump, 0, 7, dt); a.squash = max(0, a.squash - dt * 3.4); a.wave = max(0, a.wave - dt);
  /* いる場所 */
  let run = 0, yaw = 0;
  if (a.state === 'wait') {
    if (S - st.lastHit > 2.5 && a.y === 0 && R0() < dt * .22) a.vy = 2.6 + R0() * 1.4;   /* 待ちきれなくて、ときどき小さくはねる */
    a.ps = damp(a.ps, a.prog, 8, dt); const [x0, z0, x1, z1] = START[a.id], u = a.ps, x = lerp(x0, x1, u), z = lerp(z0, z1, u); run = clamp(abs(x - R.x) / max(dt, .001) * .4); R.set(x, standY(x, z), z); yaw = clamp(-x * .075, -.6, .6) + (z < -5 ? 0 : -Math.sign(x) * .15);
  } else if (a.state === 'go') {
    const g = a.go; g.t += dt; const u = clamp(g.t / .84), p = slotPos(a.slot, _sp), k = min(2, floor(u * 3)), f = u * 3 - k; R.x = lerp(g.x, p.x, u); R.z = lerp(g.z, p.z, u); R.y = lerp(g.y, standY(p.x, p.z), u) + sin(clamp(f) * PI) * (k === 2 ? 1.5 : .8); run = 1; yaw = atan2(p.x - g.x, p.z - g.z) * .45; if (k !== g.k) { g.k = k; audio.fx('hop', { v: .22, rate: 1.15 - a.s * .2 + k * .08, pan: R.x / 8 }); } if (u >= 1) arrived(a);
  } else if (a.state === 'dance') { const p = slotPos(a.slot, _sp); R.x = p.x; R.z = p.z; R.y = standY(p.x, p.z); yaw = -p.q * .55 + (st.ringT - st.ring) * 1.6; }
  else if (isM) yaw = a.yaw0 + (st.phase === 'hush' ? .0 : .10 * sin(st.bp * PI / 2));
  if (st.phase === 'hush' && a.state === 'dance') yaw = atan2(DRUMS[0].x - R.x, DRUMS[0].z + 1.5 - R.z) * .62;
  /* はねる */
  a.vy -= 32 * dt; a.y += a.vy * dt; if (a.y < 0) { if (a.vy < -2) a.squash = max(a.squash, min(1, -a.vy * .13)); a.y = 0; a.vy = 0; } const air = clamp(a.y * 3);
  a.spin = a.spinV > 0 ? a.spin : 0; if (a.spinV > 0) { a.spinV = max(0, a.spinV - dt / .42); a.spin = easeOut(1 - a.spinV) * TAU; }
  a.yaw = damp(a.yaw, yaw, 9, dt); a.root.rotation.y = a.yaw + a.spin;
  /* 一打の形:すばやく入り、ゆっくりほどける */
  const q = a.stp, tau = S - q.t, w = !isM && a.state !== 'go' ? (1 - exp(-tau * 30)) * exp(-max(0, tau - .24) * 3.0) * q.amp : 0, sway = sin(st.bp * PI), bob = pow(abs(cos(st.bp * PI)), 1.5), idle = sin(T * 1.7 + a.seed), hush = st.phase === 'hush' && a.state === 'dance';
  const base = P8, gp = lively; base[0] = -.42 - sway * .10 * gp; base[1] = .50 + .16 * gp * bob; base[2] = .24; base[3] = .42 - sway * .10 * gp; base[4] = .50 + .16 * gp * bob; base[5] = .24; base[6] = 0; base[7] = -sway * .10 * gp;
  if (a.state === 'wait') { const near = clamp((a.ps - .2) * 2), c = pow(abs(sin(st.bp * PI)), .6); base[0] = -lerp(.40, lerp(.06, .26, c), near); base[3] = -base[0]; base[1] = base[4] = lerp(.34, .64, near); base[2] = base[5] = lerp(.16, .46, near); if (a.wave > 0) { const h = R.x < 0 ? 3 : 0; base[h] = (h ? 1 : -1) * (.52 + .12 * sin(T * 11)); base[h + 1] = 1.18; base[h + 2] = .2; } }
  if (a.state === 'go') { base[0] = -.5; base[3] = .5; base[1] = base[4] = .95 + .1 * sin(T * 20); }
  if (hush) { base[0] = -.12; base[3] = .12; base[1] = base[4] = .66; base[2] = base[5] = .46; }
  const po = POSE[q.move](q.s); for (let i = 0; i < 8; i++) base[i] = lerp(base[i], po[i], w); if (q.move === 6 && w > .1) { base[0] += .10 * sin(T * 26) * w; base[3] += .10 * sin(T * 26 + 1) * w; }
  if (!isM) { const H = a.hands, rt = 42; H[0].x = damp(H[0].x, base[0], rt, dt); H[0].y = damp(H[0].y, base[1], rt, dt); H[0].z = damp(H[0].z, base[2], rt, dt); H[1].x = damp(H[1].x, base[3], rt, dt); H[1].y = damp(H[1].y, base[4], rt, dt); H[1].z = damp(H[1].z, base[5], rt, dt); } else masterArms(a, dt);
  /* 体 */
  const sq = a.squash * a.squash * sin(a.squash * 8) * .20 + air * clamp(a.vy * .03, -.1, .1) - bob * .035 * gp + idle * .008 + (hush ? .10 : 0) + (q.move === 1 ? .17 * w * smooth(.02, .16, tau) : 0) - (q.move === 0 ? .07 * w : 0), pm = a.pump * .05;
  a.hop.position.y = a.y; a.hop.scale.set(a.s * (1 + pm - sq * -.55), a.s * (1 - sq + pm), a.s * (1 + pm + sq * .55)); a.body.rotation.x = damp(a.body.rotation.x, base[6] + (hush ? .16 : 0), 16, dt); a.body.rotation.z = damp(a.body.rotation.z, base[7], 18, dt); a.body.rotation.y = sway * .07 * gp;
  /* 頭・耳・しっぽ・足 */
  const hx = bob * .10 * gp - (w > .3 && q.move === 0 ? .20 : 0) - (hush ? .12 : 0) - (st.phase === 'climax' || st.sky > 0 ? .16 * (.5 + .5 * sin(T * .7 + a.seed)) : 0), hz = -base[7] * .5 + (q.move === 6 ? .16 * q.s * w : 0) + (a.state === 'wait' ? (S - st.lastHit < 3 ? .12 * sin(st.bp * PI + a.seed) : .11 * sin(T * 1.9 + a.seed * 2)) : 0);
  a.head.rotation.x = damp(a.head.rotation.x, hx, 14, dt); a.head.rotation.z = damp(a.head.rotation.z, hz, 14, dt); a.head.rotation.y = damp(a.head.rotation.y, isM ? .5 : sway * .10 * gp + (a.state === 'wait' ? idle * .10 : 0), 8, dt);
  const vh = (a.y - a.py) / max(dt, .004); a.py = a.y; a.earA += (-a.earA * 130 - a.earV * 9 - clamp(vh, -4, 4) * 22) * dt; a.earA = clamp(a.earA, -.9, .9); a.earV = clamp(a.earV + a.earA * dt, -1, 1); a.ears.forEach((e, i) => { e.rotation.x = clamp(a.earA * .5 + a.earV * .6, -.8, .8) - .05; e.rotation.z = e.userData.rz * (1 + bob * .8) + .03 * sin(T * 2.3 + i * 2 + a.seed); });
  if (a.tail) { a.tail.rotation.y = sway * .34 * gp + sin(T * (a.joy ? 14 : 2.2) + a.seed) * (a.joy ? .28 : .08); a.tail.rotation.x = bob * .10 * gp + air * .25; }
  a.feet.forEach((f, i) => { const k = i ? 1 : -1, lift = max(0, sway * k) * .09 * gp; f.rotation.x = run * sin(T * 22 + i * PI) * .7 + air * .55; f.position.y = .075 + lift - air * .03; f.position.z = .08 + run * sin(T * 22 + i * PI) * .08; });
  /* 目と口 */
  a.blink -= dt; if (a.blink < -.13) a.blink = 1.4 + R0() * 4; const happy = a.joy > 1.2 || (dancing && !hush && (a.pump > .55 || (sin(st.bp * PI / 4 + a.seed) > .5 && lively > .7))), lid = a.blink < 0 ? .08 : 1;
  a.eyes.forEach(e => { e.visible = !happy; e.scale.y = a.er * lid * (hush ? 1.12 : 1); }); a.arcs.forEach(e => { e.visible = happy; });
  if (a.mouth) { a.mk = damp(a.mk || 0, max(a.open, a.joy > 1.4 ? .8 : 0, hush ? .25 : 0), 18, dt); a.mouth.visible = a.mk > .04; a.mouth.scale.set(a.mw * .62, a.mw * .66 * a.mk + .001, a.mw * .6); }
  a.body.updateMatrix(); solveArms(a);
  const gy = isM ? YAG.y : standY(R.x, R.z), hgt = max(0, R.y - gy) + a.y; a.blob.position.set(R.x, gy + .03, R.z); a.blob.scale.setScalar(max(.01, a.s * .80 * (1 - clamp(hgt / 4) * .6)));
}

/* ── やぐらの たぬき ── */
function masterSwing(v = 1) { const m = master; if (!m) return; m.arm = 1 - (m.arm || 0); m.sw[m.arm] = 1; m.squash = max(m.squash, .5 * v); m.pump = v; m.joy = max(m.joy, .3); }
function masterHit(v, when = 0) { const d = drums[0]; audio.drum(0, v, false, 0, when); d.v += 3 * min(1, v * 1.6); d.glow = min(1, v * 1.6); const k = d.ri = (d.ri + 1) % 3; d.rip.t.value[k] = 0; d.rip.p.value[k].set((R0() - .5) * .3, (R0() - .5) * .3); masterSwing(min(1, v * 1.5)); }
const _bd = V3(), _rest = [V3(-.62, .66, .42), V3(-.10, .70, .70)], _strike = [V3(-.94, .10, .34), V3(-.84, .14, .54)];
function masterArms(a, dt) {
  const ready = st.phase === 'hush' ? 1 : 0; for (const h of [0, 1]) { a.sw[h] = max(0, a.sw[h] - dt * 4.4); const k = a.sw[h], hitK = k > .72 ? 1 : smooth(0, .72, k), up = 1 - hitK, H = a.hands[h], s = h ? 1 : -1; H.x = damp(H.x, lerp(h ? .10 : -.46, h ? -.02 : -.58, hitK), 40, dt); H.y = damp(H.y, lerp(1.02 + (ready ? .22 : 0) + .04 * sin(st.bp * PI + h), .98, hitK), 40, dt); H.z = damp(H.z, lerp(.42, .62, hitK), 40, dt);
    _bd.copy(_rest[h]).lerp(_strike[h], hitK).normalize(); const b = a.bachi[h]; b.position.copy(H); b.quaternion.setFromUnitVectors(_yy, _bd); }
}

/* ── 世界を組み立てる ── */
function buildCast() {
  for (const id of [...CAST, 'tanuki']) {
    const a = makeAnimal(id); scene.add(a.root); animals[id] = a; list.push(a); Object.assign(a, { state: 'wait', prog: 0, ps: 0, vy: 0, y: 0, py: 0, yaw: 0, spin: 0, spinV: 0, squash: 0, pump: 0, wave: 0, stp: { move: 2, amp: 0, t: -9, s: 1 }, blob: shadowBlob() }); a.earV = 0; a.s *= 1.16; a.height *= 1.16;
  }
  const w = CAST.map(i => animals[i]); [.97, .62, .46, .34, .20, .10].forEach((p, k) => { w[k].prog = p; }); for (const a of w) a.ps = a.prog;
  master = animals.tanuki; master.state = 'master'; master.root.position.set(2.02, YAG.y, -2.42); master.yaw = master.yaw0 = -.86; master.s = 1.02; master.sw = [0, 0]; master.slot = 1;
  const b = new Bag(); b.add(G.taper([[0, -.14, 0], [0, .4, 0], [0, .98, 0]], t => .040 - .008 * t, 10, 10), '#f0cf95', { r: .5 }); b.add(G.ball(.036, 10, 8), '#f6dcab', { at: [0, .98, 0], r: .5 }); master.bachi = [0, 1].map(() => { const m = b.mesh(); master.body.add(m); return m; });
}

/* ── 指 ── */
const ptr = new Map(), ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), _s = V3(), _r = V3();
let CW = 1194, CH = 834;
const toScreen = (v, o) => { _s.copy(v).project(camera); o.x = (_s.x * .5 + .5) * CW; o.y = (-_s.y * .5 + .5) * CH; return o; };
const setRay = (x, y) => { v2.set(x / CW * 2 - 1, -(y / CH) * 2 + 1); ray.setFromCamera(v2, camera); return ray.ray; };
const atZ = (x, y, z, out) => { const r = setRay(x, y), t = (z - r.origin.z) / r.direction.z; return out.copy(r.origin).addScaledVector(r.direction, t); };
const _c = { x: 0, y: 0 }, _top = { x: 0, y: 0 };
/* 太鼓をさがす。指が少しそれても、下のほうならいちばん近い太鼓が鳴る */
function pickDrum(x, y, loose) {
  let best = null, bd = 9, bu = 0, bv = 0; for (const d of drums) { const [u, v] = skinUV(d, x, y), r = hypot(u, v); if (r < bd) { bd = r; best = d; bu = u; bv = v; } }
  const lim = loose ? (y > CH * .66 ? 2.3 : 1.22) : 1.02; if (bd > lim) return null; if (bd > .86) { const k = (bd > 1.12 ? .3 : bd > 1 ? .9 : bd) / bd; bu *= k; bv *= k; } return { d: best, u: bu, v: bv };
}
function pickAnimal(x, y) { let best = null, bd = 1; for (const a of list) { const R = a.root.position; toScreen(_r.set(R.x, R.y + a.height * .52, R.z), _c); toScreen(_r.set(R.x, R.y + a.height * 1.02, R.z), _top); const h = max(38, (_c.y - _top.y) * 1.1), d = hypot((x - _c.x) / (h * .8), (y - _c.y) / h); if (d < bd) { bd = d; best = a; } } return best; }
function down(e) {
  audio.unlock(); const x = e.clientX, y = e.clientY, p = { x, y, d: null, acc: 0, t: S, mute: null }; ptr.set(e.pointerId, p); st.lastTouch = S; st.hintT = 5; for (const d of drums) d.want = 0;
  let h = pickDrum(x, y, false); if (!h && !pickAnimal(x, y) && !nearFire(x, y)) h = pickDrum(x, y, true); if (h && (h.d.i || !pickAnimal(x, y))) { p.d = h.d; const ok = hit(h.d, h.u, h.v); if (!ok) p.mute = h; return; }
  touchWorld(x, y);
}
/* 炎のまん中あたりを触ったか */
function nearFire(x, y) { for (const f of fires) { toScreen(_r.set(f.x, f.y + .5 + 1.5 * f.k, f.z), _c); if (hypot(x - _c.x, (y - _c.y) * .55) < CH * (.035 + .025 * f.k)) return f; } return null; }
function touchWorld(x, y) {
  const a = nearFire(x, y) ? null : pickAnimal(x, y); if (a) {
    if (a === master) { hit(drums[0], (R0() - .5) * .3, (R0() - .5) * .3); return; } a.joy = 2; a.open = 1; a.vy = 5.8; a.squash = .6; const R = a.root.position; audio.fx('pop', { v: .34, rate: 1.35 - a.s * .25, pan: R.x / 8 }); audio.note('koto', penta(69, a.slot ?? CAST.indexOf(a.id) % 6), audio.now, .4, .7, .8); sparkle(R.x, R.y + a.s * 1.5, R.z + .5, HUE[a.id], 9);
    if (a.state === 'dance') a.spinV = 1; else if (a.state === 'wait' && st.phase === 'gather') { a.prog = min(1.02, a.prog + .09); if (a.prog >= 1) join(a); } return; }
  { const f = nearFire(x, y); if (f) { f.puff = 1.6; audio.fx('flare', { v: .5, pan: f.x / 9 }); for (let i = 0; i < 14; i++) bit({ type: P_DOT, x: f.x + (R0() - .5) * .7, y: f.y + .4, z: f.z + .6, vx: (R0() - .5) * 2, vy: 2.5 + R0() * 3.4, drag: .6, s: .14 + R0() * .16, life: .9 + R0() * .8, col: i % 3 ? '#ffb347' : '#ff7a3c' }); return; } }
  let bl = null, bd = CH * .05; for (const l of lamps) { toScreen(l.p, _c); const d = hypot(x - _c.x, y - _c.y); if (d < bd) { bd = d; bl = l; } } if (bl) { bl.sv += x < CW / 2 ? 3.2 : -3.2; bl.fl = 1; audio.note('bell', penta(74, lamps.indexOf(bl) % 8), audio.now, .5, .6, 1.2); if (!bl.on) bl.ch = min(.95, bl.ch + .3); return; }
  for (const w of wheels) { toScreen(w.p, _c); if (hypot(x - _c.x, y - _c.y) < CH * .05) { w.v = 22; audio.fx('kane', { v: .14, rate: .8 }); return; } }
  if (y < CH * .42) { atZ(x, y, -27, _r); if (st.climaxes && st.phase !== 'hush') { launch({ x: _r.x, y: max(6, _r.y), rise: .6, type: ['kiku', 'heart', 'star', 'flower', 'face', 'bunny', 'neko', 'ring'][floor(R0() * 8)], hue: DRUMS[floor(R0() * 7)].hue, R: 2.7 }); } else { bit({ type: P_STAR, x: _r.x, y: _r.y, z: -27, s: 1.5, life: 1.1, col: '#fff4c4' }); sparkle(_r.x, _r.y, -27, '#fff4c4', 9, 4, .7); audio.note('bell', penta(74, floor((1 - y / CH) * 8)), audio.now, .5, .45, 1.2); } return; }
  const r = setRay(x, y), t = (.05 - r.origin.y) / r.direction.y; if (t > 0) { _r.copy(r.origin).addScaledVector(r.direction, t); bit({ type: P_RING, x: _r.x, y: _r.y + .1, z: _r.z, s: .4, grow: 2.6, life: .5, col: '#ffe0a8', al: .6 }); sparkle(_r.x, _r.y + .15, _r.z, '#ffe7a0', 6, 1.1, .2); audio.note('koto', penta(62, floor(x / CW * 8)), audio.now, .3, .5, .6); }
}
function move(e) {
  const p = ptr.get(e.pointerId); if (!p) return; const x = e.clientX, y = e.clientY, dl = hypot(x - p.x, y - p.y); p.x = x; p.y = y; if (dl < .5) return; st.lastTouch = S; p.acc += dl; const h = pickDrum(x, y, false);
  if (h) { if (p.d !== h.d) { p.d = h.d; p.acc = 0; p.t = S; hit(h.d, h.u, h.v, { vel: .85 }); } else if (p.acc > CH * .05 && S - p.t > .10) { p.acc = 0; p.t = S; hit(h.d, h.u, h.v, { vel: .62 }); } } else { p.d = null;
    if (p.acc > 26) { p.acc = 0; atZ(x, y, 4.5, _r); bit({ type: R0() < .5 ? P_STAR : P_DOT, x: _r.x, y: _r.y, z: 4.5, vy: -.2, vx: (R0() - .5) * .4, s: .14 + R0() * .14, life: .8, col: '#ffe0a0', vr: 2 }); let bd = CH * .045; for (const l of lamps) { toScreen(l.p, _c); if (hypot(x - _c.x, y - _c.y) < bd && abs(l.sv) < 2) { l.sv += 2.6; l.fl = .8; audio.note('bell', penta(74, lamps.indexOf(l) % 8), audio.now, .5, .45, 1); } } } }
}
function up(e) { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); audio.unlock(); if (p.mute) { const h = p.mute; setTimeout(() => audio.drum(h.d.i, 1, false, h.d.x / 8), 70); } }   /* 最初のひと触れは、指を離した時に音が許される端末がある */
function bindInput() {
  const o = { passive: false }, stop = e => e.preventDefault(); canvas.addEventListener('pointerdown', e => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* 使えなくても困らない */ } down(e); }, o);
  addEventListener('pointermove', move, o); addEventListener('pointerup', up, o); addEventListener('pointercancel', up, o); for (const t of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(t, stop, o); addEventListener('touchend', () => audio.unlock(), o);
  document.addEventListener('visibilitychange', () => { if (!audio.ctx) return; if (document.hidden) audio.ctx.suspend(); else audio.unlock(); });
}
/* 迷っているとき:太鼓が光り、ばちがひとりでに お手本を見せる */
function hints(dt) {
  if (st.phase === 'hush' || st.phase === 'climax') { for (const q of drums) q.want = 0; return; } if (ptr.size) return; st.hintT -= dt; if (st.hintT > 0) return; st.hintT = 1.15; st.hintC = (st.hintC || 0) + 1; const seq = [1, 2, 3, 4, 5, 6], i = seq[floor(st.hintC / 3) % 6], d = drums[i]; for (const q of drums) q.want = q === d ? 1 : 0; if (st.hintC % 3 !== 2) { swing(d, .05, 0, 1); d.ghostT = .32; } else { const w = waiting()[0]; if (w) { w.wave = 1.4; w.vy = 4; } }
}

/* ── 山場:大太鼓の連打から、花火へ ── */
const ROLL = [.9, 1.65, 2.3, 2.85, 3.3, 3.66, 3.96, 4.2, 4.4, 4.57, 4.72, 4.85, 4.97, 5.08, 5.19], ROLL2 = ROLL.slice(4).map(t => t - 2.5), DON = 5.55;
function startRoll(small) { st.phase = 'hush'; st.phaseT = S; st.roll = 0; st.small = !!small; st.fest = 0; st.rl = small ? ROLL2 : ROLL; st.don = small ? DON - 2.5 : DON; st.fired = false; audio.release(fueA, audio.now); audio.release(fueB, audio.now); for (const a of list) if (a.state === 'dance') a.stp.t = -9; for (let l; (l = nextLamp());) lightLamp(l, .1 + R0() * .7); }
const HU = () => DRUMS[floor(R0() * 7)].hue, SHOW = [];
{ const A = (t, o) => SHOW.push({ t, ...o }); /* [秒, 横, 高さ, 形, 色, 大きさ] */
  A(1.5, { x: -7, y: 15, type: 'heart', hue: '#ff6a9c', R: 4.4 }); A(2.6, { x: 7, y: 15, type: 'face', hue: '#ffc23a', R: 4.2 }); A(3.8, { x: 0, y: 16, type: 'ring', hue: '#45c8ff', hue2: '#fff0b8', R: 5.6 }); A(5.0, { x: -10, y: 14.4, type: 'glit', hue: '#7ed957', R: 4.6 }); A(5.3, { x: 10, y: 14.4, type: 'glit', hue: '#ff8ac0', R: 4.6 });
  for (let k = 0; k < 5; k++) A(6.9 + k * .26, { x: -13 + k * 6.5, y: 13 + sin(k / 4 * PI) * 3.4, type: 'kiku', hue: ['#ff5a4a', '#ffc23a', '#7ed957', '#45c8ff', '#a98bff'][k], R: 3.8 });
  A(9.4, { x: 6.5, y: 15.4, type: 'star', hue: '#ffd84a', R: 4.2 }); A(10.2, { x: -6.5, y: 15.4, type: 'flower', hue: '#ff8ac0', R: 4.2 }); A(11.4, { x: 0, y: 15.8, type: 'big', hue: '#ff5a4a', hue2: '#ffe9a0', R: 7.2 });
  for (let k = 0; k < 5; k++) A(13.2 + k * .26, { x: 13 - k * 6.5, y: 13 + sin(k / 4 * PI) * 3.4, type: 'kiku', hue: ['#ff8ac0', '#a98bff', '#45c8ff', '#7ed957', '#ffc23a'][k], R: 3.8 });
  A(15.5, { x: -7.5, y: 14.2, type: 'bunny', hue: '#ff9ab8', R: 4.0 }); A(16.1, { x: 7.5, y: 14.6, type: 'neko', hue: '#8fd8ff', R: 4.2 }); A(17.5, { x: 0, y: 15.4, type: 'heart', hue: '#ff5a7a', R: 5.0 });
  for (let k = 0; k < 15; k++) A(19.2 + k * .32, { x: ((k * .382) % 1 - .5) * 27, y: 12 + hash2(k, 2) * 5.5, type: ['kiku', 'glit', 'ring', 'big'][k % 4], hue: DRUMS[k % 7].hue, R: 3.8 + hash2(k, 3) * 1.8 });
  A(24.7, { x: -9, y: 17, type: 'willow', R: 6.0 }); A(25.1, { x: 9, y: 17, type: 'willow', R: 6.0 }); A(25.8, { x: 0, y: 18, type: 'willow', R: 7.6 }); A(27.3, { x: 0, y: 15, type: 'big', hue: '#ffc23a', hue2: '#ff8a5a', R: 7.4 }); A(27.5, { x: -11, y: 13.4, type: 'heart', hue: '#ff8ac0', R: 3.4 }); A(27.7, { x: 11, y: 13.4, type: 'heart', hue: '#45c8ff', R: 3.4 }); }
function stage(dt) {
  const T = S - st.phaseT;
  if (st.phase === 'gather' && st.allT && S > st.allT + 1.9) startRoll(false);
  else if (st.phase === 'hush') {
    while (st.roll < st.rl.length && T >= st.rl[st.roll]) { const u = st.roll / (st.rl.length - 1); masterHit(lerp(.42, .74, u)); st.roll++; st.beatK = .5 + .5 * u; st.bump = .4 + .6 * u; for (const f of fires) f.puff = .5 + u; for (const a of list) if (a.state === 'dance') { a.vy = 1.6 + u * 1.6; a.pump = .4 + .4 * u; } for (const l of lamps) l.fl = max(l.fl, .3 + .3 * u); }
    if (!st.fired && T > st.don - 1.15) { st.fired = true; launch({ x: 0, y: 15.6, type: 'big', hue: '#ff5a4a', hue2: '#ffe9a0', R: st.small ? 5.4 : 7.4, quiet: true }); audio.fx('hyu', { v: .16, wet: .5 }); if (!st.small) { launch({ x: -11, y: 13.4, type: 'kiku', hue: '#ffc23a', R: 4.6, quiet: true }); launch({ x: 11, y: 13.4, type: 'kiku', hue: '#45c8ff', R: 4.6, quiet: true }); } }
    if (T >= st.don) { st.phase = 'climax'; st.phaseT = S; st.climaxes++; st.show = 0; st.bump = 1.4; st.beatK = 1; masterHit(.95); audio.fx('boom', { v: .7, wet: .5 }); audio.fx('para', { v: .22, when: audio.now + .3, wet: .5 }); audio.fx('wah', { v: .42 }); follow.start(S + .55); ti = 0; st.groove = 1; danceStep(0, 1); for (const a of list) { a.joy = 2.6; a.vy = 8; } for (const f of fires) f.puff = 1.8; for (let i = 0; i < 26; i++) bit({ type: i % 2 ? P_STAR : P_PETAL, x: (R0() - .5) * 12, y: .5 + R0() * 2, z: -3 + R0() * 5, vx: (R0() - .5) * 3, vy: 4 + R0() * 4, g: 3, drag: .8, sw: 1, s: .2 + R0() * .2, life: 2 + R0(), col: DRUMS[i % 7].hue, vr: 4 }); }
  } else if (st.phase === 'climax') {
    const end = st.small ? 14 : 30.5; while (st.show < SHOW.length && T >= SHOW[st.show].t - 1.1) { const o = SHOW[st.show++]; if (!st.small || o.t < 12) launch({ ...o, rise: 1.1 }); } st.groove = max(st.groove, .8); if (T > end) { st.phase = 'after'; st.phaseT = S; st.fest = 0; }
  }
  st.sky = st.phase === 'climax' ? 2 : max(0, (st.sky || 0) - dt);
}

/* ── ひろば全体の気分 ── */
const camP = V3(), camL = V3();
function world(dt) {
  const n = st.n / 12, ph = st.phase, T = U.uTime.value; if (S - st.lastHit > 1.3) st.groove = max(ph === 'climax' ? .8 : 0, st.groove - dt * .10); if (S - st.lastHit > 1.6) follow.conf = 0;
  st.bp = damp(st.bp, st.bpT, 11, dt); st.beatK = damp(st.beatK, 0, 6, dt); st.bump = damp(st.bump, 0, 8, dt); st.ring = damp(st.ring, st.ringT, 7, dt); st.dim = damp(st.dim, ph === 'hush' ? 1 : 0, ph === 'hush' ? 2.2 : 7, dt);
  st.mood = damp(st.mood, ph === 'gather' ? .78 * n : 1, .6, dt); st.dance = damp(st.dance, ph === 'climax' ? 1 : ph === 'hush' ? 0 : ph === 'after' ? .45 : n * .25, 2, dt); U.uDance.value = st.dance * .7; U.uBeat.value = st.bp; setMood(st.mood, st.dim);
  st.camK = damp(st.camK, ph === 'climax' ? 1 : ph === 'hush' ? -.35 : ph === 'after' ? .55 : 0, ph === 'climax' ? 1.5 : .8, dt); if (st.intro > 0) st.intro = max(0, st.intro - dt / 2.8);
  /* 横幅が足りない画面では少し下がる。手前の太鼓は、いつも画面の下に残す */
  const k = max(0, st.camK), h = -min(0, st.camK), q = 1 - easeOut(1 - st.intro), A = CW / CH, wide = clamp((1.42 - A) * 2.4, 0, 1.2), fov = lerp(34, 46, k) - h * 3.0; if (abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const pitch = lerp(9.6, 4.5, k) - h * .6 - q * 3; camP.set(sin(T * .11) * .22, 6.35 + sin(T * .17) * .04 + q * 1.2 - st.bump * .035, 18.6 + wide - k * 1.0 + q * 2.5 - h * .8); camera.position.copy(camP); camL.set(camP.x * .4, camP.y - Math.tan(pitch * PI / 180) * 20, camP.z - 20); camera.lookAt(camL); forest.skyMesh.position.copy(camP); camera.updateMatrixWorld();
  for (const w of wheels) { w.v = damp(w.v || 0, .8 + 5 * st.groove + st.beatK * 5, 1.6, dt); w.a += w.v * dt; w.m.rotation.z = w.a; }
  if (audio.ctx && (world.t = (world.t || 0) + dt) > .12) { world.t = 0; audio.set(audio.band.gain, lerp(1.25, .80, sqrt(n)) * (ph === 'climax' ? .92 : 1), .3); audio.set(audio.bandSend.gain, lerp(1.2, .8, n), .3); if (audio.cricketsG) audio.set(audio.cricketsG.gain, .016 * (1 - .8 * max(st.groove, st.dance)) * (ph === 'hush' ? .2 : 1), .8); }
  if (R0() < dt * (.25 + st.dance)) { const s = R0() < .5 ? -1 : 1; bit({ type: P_PETAL, x: s * (3 + R0() * 6), y: 7.4 + R0(), z: -4 + R0() * 6, vy: -.55 - R0() * .3, sw: 1.3, s: .12 + R0() * .08, life: 7, col: R0() < .6 ? '#ffc3d4' : '#ffe1b0', vr: 1.6 - R0() * 3, rot: R0() * 6 }); }
}

/* ── 画面の大きさと、端末に合わせた描き込み量 ── */
const Q = { lv: 0, dpr: [1.75, 1.5, 1.25, 1, .8], acc: 0, n: 0, hold: 0 };
function resize() { CW = innerWidth; CH = innerHeight; const d = min(devicePixelRatio || 1, Q.dpr[Q.lv]), w = Math.round(CW * d), h = Math.round(CH * d); renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h, Q.lv > 2 ? 2 : 4); camera.aspect = CW / CH; camera.updateProjectionMatrix(); U.uPx.value = h / 834; }
function pace(ms) { if (document.hidden || ms > 200) return; Q.acc += ms; if (++Q.n < 90) return; const m = Q.acc / Q.n; Q.acc = Q.n = 0; if (Q.hold-- > 0) return; if (m > 21 && Q.lv < Q.dpr.length - 1) { Q.lv++; Q.hold = 2; resize(); } }

function tick(dt) {
  dtF = dt; S += dt;
  if (audio.running) { const c = audio.ctx.currentTime; if (audio.last !== 'running') { audio.off = S - c; audio.last = 'running'; } const er = c + audio.off - S; if (abs(er) > .12) S += er; else S += er * .08; } else audio.last = '';
  U.uTime.value += dt; if (st.phase !== 'hush' && (st.hits || st.phase === 'climax')) follow.run(S + clamp(dt * 1.5, .02, .06), () => TUNE[ti % TUNE.length].d, emit); else follow.start(S + .3);
  stage(dt); world(dt); placeDrums(); hints(dt); for (const a of list) act(a, dt); updateDrums(dt); updateSticks(dt); updateFires(dt); updateLamps(dt); updateFireworks(dt); updateBits(dt);
}
let prev = 0;
function frame(t) { requestAnimationFrame(frame); const ms = t - prev; prev = t; tick(clamp(ms / 1000, .001, .05)); post.render(); pace(ms); }

/* ── はじまり ── */
(async () => {
  audio.prepare(DRUMS.map(d => d.m)); const rest = () => new Promise(r => setTimeout(r, 0)); try { audio.open(); } catch (e) { /* 音が使えなくても遊べる */ }
  for (const f of [buildEnv, buildSky, buildGround, buildYagura, buildProps, buildTrees, buildBushes, () => buildGrass(9000), buildFires, buildLamps, buildDrums, buildSticks, buildFireworks, buildBits, buildCast]) { f(); await rest(); }
  await loadBaked(); resize(); addEventListener('resize', resize); bindInput(); tick(.016); post.render(); await rest();
  document.getElementById('load').classList.add('off'); setTimeout(() => document.getElementById('load').remove(), 1400);
  let f = 0; const fade = () => { f = min(1, f + .02); post.out.uniforms.fade.value = smooth(0, 1, f); if (f < 1) requestAnimationFrame(fade); }; fade(); prev = performance.now(); requestAnimationFrame(frame);
})();

})();
