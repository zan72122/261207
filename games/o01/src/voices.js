// もりの おとあつめ — 音の素（すべて数式で合成。録音ファイルは使わない）
// 純粋な関数だけ。ブラウザでも node でも同じ波形になる。
export const SR = 44100;
const TAU = Math.PI * 2;
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const buf = s => new Float32Array(Math.ceil(s * SR));
const db = x => Math.pow(10, x / 20);

// 減衰する部分音の足し合わせ（木・鐘・水の芯）。漸化式なので軽い
function modal(b, at, parts, gain = 1) {
  const s0 = (at * SR) | 0;
  for (const [f, a, t60, ph = 0] of parts) {
    if (f > SR * 0.45) continue;
    const r = Math.pow(0.001, 1 / (t60 * SR)), w = TAU * f / SR;
    const c1 = 2 * r * Math.cos(w), c2 = r * r;
    let y1 = a * gain * Math.sin(ph - w) / r, y2 = a * gain * Math.sin(ph - 2 * w) / c2;
    const n = Math.min(b.length, s0 + ((t60 * 1.15 * SR) | 0));
    for (let i = s0; i < n; i++) { const y = c1 * y1 - c2 * y2; b[i] += y; y2 = y1; y1 = y; }
  }
  return b;
}
// 状態変数フィルタを通した雑音。env(t)=音量, fc(t)=中心周波数
function noise(b, at, dur, env, fc, q, r, mode = 1, gain = 1) {
  const s0 = (at * SR) | 0, n = Math.min(b.length - s0, (dur * SR) | 0);
  let lo = 0, bd = 0, g = 0, k = 1 / q, a1 = 0, a2 = 0, a3 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    if ((i & 31) === 0) { g = Math.tan(Math.PI * Math.min(0.45, fc(t) / SR)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const x = r() * 2 - 1, v3 = x - lo, v1 = a1 * bd + a2 * v3, v2 = lo + a2 * bd + a3 * v3;
    bd = 2 * v1 - bd; lo = 2 * v2 - lo;
    b[s0 + i] += (mode === 1 ? v1 * k : mode === 0 ? v2 : x - k * v1 - v2) * env(t) * gain;
  }
  return b;
}
// 周波数が動く笛。f(t), env(t), 倍音の比率 h
function whistle(b, at, dur, f, env, h, gain = 1) {
  const s0 = (at * SR) | 0, n = Math.min(b.length - s0, (dur * SR) | 0);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; p += f(t) / SR; p -= p | 0;
    let s = 0; const a = p * TAU;
    for (let k = 0; k < h.length; k++) s += h[k] * Math.sin(a * (k + 1));
    b[s0 + i] += s * env(t) * gain;
  }
  return b;
}
const adsr = (a, d, s, rel, dur) => t =>
  (t < a ? 0.5 - 0.5 * Math.cos(Math.PI * t / a) : t < a + d ? 1 - (1 - s) * (t - a) / d : s) *
  (t > dur - rel ? Math.max(0, 0.5 + 0.5 * Math.cos(Math.PI * (t - dur + rel) / rel)) : 1);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// 折れ線で周波数を描く [[t,f],...]（対数補間）
const curve = pts => t => {
  let i = 1; while (i < pts.length - 1 && t > pts[i][0]) i++;
  const [t0, f0] = pts[i - 1], [t1, f1] = pts[i];
  return f0 * Math.pow(f1 / f0, smooth((t - t0) / (t1 - t0)));
};
export function normalize(b, peak = 0.9) {
  let m = 0; for (let i = 0; i < b.length; i++) { const a = Math.abs(b[i]); if (a > m) m = a; }
  if (m > 0) { const g = peak / m; for (let i = 0; i < b.length; i++) b[i] *= g; }
  const n = Math.min(b.length, 220); for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n;
  return b;
}

// ───────── キツツキ：うろのある幹（コン）
export function wood(f, seed = 1) {
  const r = rng(seed), b = buf(0.34);
  modal(b, 0, [[f, 1, 0.16], [f * 1.52, .55, 0.085], [f * 2.71, .4, 0.05], [f * 3.97, .22, .03], [f * .5, .3, .11]]);
  noise(b, 0, 0.012, t => Math.exp(-t * 420), () => 3200, .8, r, 1, 1.6);
  return normalize(b);
}
export function woodRoll(f) {                       // 自然の鳴き方：ドラミング
  const r = rng(5), b = buf(1.05); let t = 0;
  for (let i = 0; i < 17; i++) {
    const g = Math.min(1, .45 + i * .12) * Math.pow(.9, Math.max(0, i - 6));
    modal(b, t, [[f * (1 + r() * .012), 1, .13], [f * 1.52, .5, .07], [f * 2.71, .35, .04]], g);
    noise(b, t, .008, x => Math.exp(-x * 500), () => 3000, .8, r, 1, g * 1.4);
    t += .053 - i * .0009;
  }
  return normalize(b);
}
// ───────── ハリネズミ：落ち葉（シャッ）
export function leaf(kind, seed = 2) {
  const r = rng(seed * 77 + kind), dur = [0.13, 0.24, 0.9][kind], b = buf(dur + .03);
  const n = [26, 70, 230][kind], fc = [7600, 5600, 5200][kind];
  noise(b, 0, dur, kind === 2 ? t => .35 * Math.sin(Math.PI * t / dur) ** 2 * (1 + .6 * Math.sin(t * 38)) : t => Math.min(1, t / .006) * Math.exp(-t * (kind ? 17 : 42)) * .55,
    t => fc * (1 - .25 * t / dur), .9, r, 1, 1);
  for (let i = 0; i < n; i++) {                     // 葉の一枚一枚が折れる粒
    const u = kind === 2 ? r() * dur * .95 : Math.pow(r(), 1.8) * dur * .8, a = (kind === 2 ? Math.sin(Math.PI * u / dur) : Math.exp(-u * 11)) * (.25 + r() * .75);
    noise(b, u, .004 + r() * .006, t => Math.exp(-t * 700), () => 2800 + r() * 8000, 1.6, r, 1, a * 1.5);
  }
  return normalize(b);
}
// ───────── カエル：のどを鳴らす低音（ケロ／グワ）
function croak(b, at, dur, f, g, r, rough) {
  const s0 = (at * SR) | 0, n = Math.min(b.length - s0, (dur * SR) | 0);
  const N = Math.min(28, (5200 / f) | 0); let p = 0;
  const env = adsr(.012, .05, .72, .09, dur);
  let A = [];
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = t / dur;
    if ((i & 63) === 0) {                           // 口の形＝二つの山を開いて閉じる
      const open = Math.sin(Math.PI * Math.min(1, u * 1.25 + .08)), F1 = lerp(330, 820, open), F2 = lerp(850, 1750, open);
      A = []; for (let k = 1; k <= N; k++) { const x = k * f; A.push((1 / (1 + ((x - F1) / 170) ** 2) + .5 / (1 + ((x - F2) / 240) ** 2) + (k === 1 ? .85 : k === 2 ? .3 : .03)) / Math.pow(k, .25)); }
    }
    p += f * (1 + .13 * Math.exp(-t * 30) * -1 + .02 * Math.sin(TAU * 5 * t)) / SR; p -= p | 0;
    // Chebyshev の漸化式で倍音を安く足す
    const a = p * TAU, c = 2 * Math.cos(a); let s0_ = 0, s1 = Math.sin(a), s = 0;
    for (let k = 0; k < N; k++) { s += A[k] * s1; const nx = c * s1 - s0_; s0_ = s1; s1 = nx; }
    const am = 1 - rough * (.5 + .5 * Math.sin(TAU * 31 * t));
    b[s0 + i] += s * env(t) * am * g;
  }
}
export function frog(f, long = 0) { const b = buf(long ? .62 : .3); croak(b, 0, long ? .58 : .27, f, 1, rng(3), long ? .12 : .16); return normalize(b); }
export function frogCall(f) { const b = buf(1.15), r = rng(4); [0, .15, .5, .65].forEach((t, i) => croak(b, t, i & 1 ? .26 : .12, f * (i & 1 ? 1 : 1.19), i & 1 ? 1 : .8, r, .45)); return normalize(b); }
// ───────── リス：どんぐりが丸太ではずむ（コロン）
export function acorn(f, seed = 6) {
  const r = rng(seed), b = buf(Math.min(1.0, .34 + 190 / f)), d = Math.min(.95, .3 + 150 / f);
  modal(b, 0, [[f, 1, d], [f * 3.98, .34, d * .3], [f * 9.6, .16, .06], [f * 1.005, .25, d * .8]]);
  noise(b, 0, .02, t => Math.exp(-t * 260), () => 1500, .9, r, 1, .5);
  modal(b, 0, [[240, .16, .05]]);
  return normalize(b);
}
export function acornCall(fs) { const b = buf(1.5); let t = 0, g = 1, d = .27; for (let i = 0; i < 9; i++) { const f = fs[i % fs.length]; modal(b, t, [[f, g, .3], [f * 3.98, .22 * g, .08], [f * 9.6, .1 * g, .03]]); t += d; d *= .74; g *= .84; } return normalize(b); }
// ───────── カワウソ：水のしずく（ポチャン）。泡は音程が上がる
export function drop(f, seed = 7) {
  const r = rng(seed), b = buf(.95);
  whistle(b, 0, .3, t => f * (.985 + .34 * Math.pow(t / .3, 2.6)), t => Math.min(1, t / .002) * Math.exp(-t * 19), [1, .06], 1);
  modal(b, .003, [[f, .34, .85], [f * 2, .12, .5], [f * 3.01, .05, .3]]);
  noise(b, 0, .05, t => Math.exp(-t * 90), () => 5200, .7, r, 1, .22);
  whistle(b, .11, .1, t => f * 2 * (.98 + 1.6 * t), t => Math.min(1, t / .002) * Math.exp(-t * 46), [1], .16);
  return normalize(b);
}
export function dropCall(fs) { const b = buf(1.5), r = rng(8); [0, .17, .3, .62, .74].forEach((t, i) => { const f = fs[i % fs.length]; whistle(b, t, .22, x => f * (.98 + 5 * x * x), x => Math.min(1, x / .002) * Math.exp(-x * 24), [1, .05], 1 - i * .12); noise(b, t, .05, x => Math.exp(-x * 80), () => 4800, .7, r, 1, .2); }); return normalize(b); }
// ───────── ことり：笛の声
export function bird(f, kind = 0) {                 // 0=ピョ 1=ピー（長い）
  const r = rng(9 + kind), H = [1, .09, .03];
  if (!kind) {
    const b = buf(.24), e = adsr(.012, .05, .75, .07, .2);
    whistle(b, 0, .2, curve([[0, f * .82], [.035, f * 1.03], [.06, f], [.14, f], [.2, f * .93]]), e, H);
    noise(b, 0, .2, t => e(t) * .1, () => f * 1.02, 6, r); return normalize(b);
  }
  const D = .78, b = buf(D + .04), e = adsr(.05, .1, .86, .16, D);
  whistle(b, 0, D, t => f * (1 - .1 * Math.exp(-t * 45)) * (1 + .009 * smooth((t - .2) / .25) * Math.sin(TAU * 6.4 * t)), e, H);
  noise(b, 0, D, t => e(t) * .09, () => f, 7, r); return normalize(b);
}
export function birdCall(f) {                       // ホーーー、ホケキョ
  const b = buf(2.0), H = [1, .07, .03], r = rng(10);
  whistle(b, 0, .95, t => f * (.985 + .015 * smooth(t / .3)), t => Math.pow(smooth(t / .7), 1.5) * (t > .88 ? Math.max(0, 1 - (t - .88) / .07) : 1) * .8, H);
  noise(b, 0, .95, t => smooth(t / .7) * .05, () => f, 6, r);
  whistle(b, 1.0, .11, curve([[0, f * 1.9], [.05, f * 1.5], [.11, f * 1.26]]), adsr(.008, .02, .8, .03, .11), H);
  whistle(b, 1.14, .12, curve([[0, f * 1.68], [.06, f * 2.52], [.12, f * 2.25]]), adsr(.008, .02, .9, .03, .12), H);
  whistle(b, 1.28, .3, curve([[0, f * 2.6], [.07, f * 1.62], [.17, f * 1.5], [.3, f * 1.33]]), adsr(.008, .06, .8, .14, .3), H);
  return normalize(b);
}
// ───────── うさぎ：すずらんの鈴（チリン）
export function bell(f, seed = 11) {
  const r = rng(seed), k = Math.min(1.3, Math.sqrt(1400 / f)), b = buf(1.7 * k);
  modal(b, 0, [[f, 1, 1.45 * k], [f * 1.0018, .45, 1.6 * k], [f * 2.003, .34, .8 * k], [f * 3.01, .28, .5 * k], [f * 4.17, .22, .34 * k], [f * 5.43, .17, .24 * k], [f * 8.2, .08, .12 * k], [f * .5, .1, .9 * k]]);
  noise(b, 0, .006, t => Math.exp(-t * 700), () => 7000, .8, r, 1, .35);
  for (let i = 0; i < 60; i++) b[i] *= i / 60;
  return normalize(b);
}
export function bellCall(fs) { const b = buf(1.9); fs.forEach((f, i) => modal(b, i * .075, [[f, .8, .9], [f * 2.003, .24, .5], [f * 3.01, .16, .3], [f * 4.17, .1, .2]])); return normalize(b); }
// ───────── フクロウ：木のうろの声（ホー）
export function owl(f, D = .5) {
  const b = buf(D + .05), r = rng(12), e = adsr(.055, .12, .84, Math.min(.26, D * .45), D);
  whistle(b, 0, D, t => f * (1 - .055 * Math.exp(-t * 26)) * (1 + .006 * smooth((t - .25) / .3) * Math.sin(TAU * 5 * t)), e, [1, .2, .1, .035, .015]);
  noise(b, 0, D, t => e(t) * .3, () => f * 1.01, 5, r); noise(b, 0, .09, t => Math.exp(-t * 40) * .16, () => 900, 1, r);
  return normalize(b);
}
export function owlCall(f) { const b = buf(2.1), a = owl(f, .26), c = owl(f, .85); const put = (s, t, g) => { const o = (t * SR) | 0; for (let i = 0; i < s.length && o + i < b.length; i++) b[o + i] += s[i] * g; }; put(a, 0, .8); put(a, .42, .7); put(c, .95, 1); return normalize(b); }
// ───────── くま：おなかの太鼓（ポン／ドン）。山場までとっておく低音
export function drum(kind = 0) {
  const r = rng(13 + kind), b = buf([.75, .4, .34][kind]);
  const [f0, f1, dk, tone] = [[168, 58, 6.2, 172], [250, 118, 11, 262], [330, 196, 17, 420]][kind];
  let p = 0; for (let i = 0; i < b.length; i++) {
    const t = i / SR; p += (f1 + (f0 - f1) * Math.exp(-t * 34)) / SR;
    b[i] = Math.tanh(2.1 * Math.sin(TAU * p) * Math.exp(-t * dk)) * .8;   // 倍音を足し、小さなスピーカーでも聞こえる
  }
  modal(b, 0, [[tone, .34, .16], [tone * 1.6, .16, .1], [tone * 2.3, .08, .06]]);
  noise(b, 0, .05, t => Math.exp(-t * 90), () => 1100, .7, r, 1, .5);
  return normalize(b);
}
// ───────── くまのいびき：ぐー（吸う）／ぴー（吐く）。森の「時計」
export function snore(kind) {
  const r = rng(20 + kind), D = kind ? 1.5 : 1.35, b = buf(D + .05);
  if (!kind) {
    noise(b, 0, D, t => { const u = t / D, tr = .5 + .5 * Math.sin(TAU * (21 + 5 * u) * t); return Math.sin(Math.PI * Math.pow(u, .8)) ** 1.4 * tr * tr; }, t => 260 + 170 * t / D, 2.2, r, 1, 1);
    noise(b, 0, D, t => { const u = t / D, tr = .5 + .5 * Math.sin(TAU * (21 + 5 * u) * t); return Math.sin(Math.PI * u) ** 2 * tr * tr * .3; }, () => 850, 2.5, r, 1, 1);
  } else {
    noise(b, 0, D, t => Math.sin(Math.PI * Math.pow(t / D, .7)) ** 2 * .5, t => 1500 - 700 * t / D, 1.1, r, 1, 1);
    whistle(b, .05, D * .8, t => 784 * (1 - .06 * smooth(t / 1.1) + .008 * Math.sin(TAU * 7 * t)), t => Math.sin(Math.PI * t / (D * .8)) ** 1.5 * .16, [1, .1]);
  }
  return normalize(b);
}
export function yawn() {                            // ふわぁ〜
  const b = buf(1.9), D = 1.8, r = rng(22);
  const f = curve([[0, 125], [.5, 205], [.95, 190], [1.8, 98]]); let p = 0;
  for (let i = 0; i < D * SR; i++) {
    const t = i / SR, o = Math.sin(Math.PI * Math.pow(t / D, .75)), F1 = lerp(300, 720, o), F2 = lerp(700, 1120, o), ff = f(t); p += ff / SR; p -= p | 0;
    const a = p * TAU, c = 2 * Math.cos(a); let z = 0, s1 = Math.sin(a), s = 0;
    for (let k = 1; k <= 16; k++) { const x = k * ff; s += s1 * (1 / (1 + ((x - F1) / 130) ** 2) + .5 / (1 + ((x - F2) / 160) ** 2) + (k < 3 ? .25 : 0)) / Math.sqrt(k); const n = c * s1 - z; z = s1; s1 = n; }
    b[i] = s * Math.sin(Math.PI * Math.pow(t / D, .6)) ** 1.2;
  }
  noise(b, .1, 1.6, t => Math.sin(Math.PI * t / 1.6) ** 2 * .22, () => 900, .8, r);
  return normalize(b);
}
// ───────── 木々の合唱（ウー／アー）と、女の子の鼻歌
function table(f, F, tilt) {                        // 声の一周期を作る
  const T = new Float32Array(1025), N = Math.min(40, (7000 / f) | 0);
  for (let k = 1; k <= N; k++) {
    let a = 0; const x = k * f; for (const [c, w, g] of F) a += g / (1 + ((x - c) / w) ** 2);
    a = (a + .02) / Math.pow(k, tilt); const ph = k * k * .7;
    for (let i = 0; i <= 1024; i++) T[i] += a * Math.sin(TAU * k * i / 1024 + ph);
  }
  let m = 1e-6; for (const v of T) m = Math.max(m, Math.abs(v));
  return T.map(v => v / m);
}
const VOW = { u: [[330, 90, 1], [800, 140, .22], [2400, 300, .02]], a: [[760, 150, 1], [1220, 180, .5], [2700, 320, .1]] };
export function choir(f, vow = 'u', D = 2.6, seed = 30) {
  const r = rng(seed + (f | 0)), b = buf(D + .05), T = table(f, VOW[vow], .55), e = adsr(vow === 'a' ? .11 : .32, .2, .9, .5, D);
  for (let v = 0; v < 4; v++) {
    const det = 1 + (v - 1.5) * .0033 + (r() - .5) * .001, vr = 4.6 + r() * 1.1, vp = r() * TAU; let p = r();
    for (let i = 0; i < D * SR; i++) { const t = i / SR; p += f * det * (1 + .0035 * smooth(t / .7) * Math.sin(TAU * vr * t + vp)) / SR; p -= p | 0; const x = p * 1024, j = x | 0; b[i] += (T[j] + (T[j + 1] - T[j]) * (x - j)) * .25; }
  }
  for (let i = 0; i < b.length; i++) b[i] *= e(i / SR);
  return normalize(b);
}
export function hum(f, D = .5) {
  const b = buf(D + .04), r = rng(31), e = adsr(.035, .08, .85, .12, D);
  whistle(b, 0, D, t => f * (1 - .03 * Math.exp(-t * 30)) * (1 + .008 * smooth((t - .14) / .2) * Math.sin(TAU * 5.6 * t)), e, [1, .32, .16, .05, .03]);
  noise(b, 0, D, t => e(t) * .1, () => f * 2, 3, r); return normalize(b);
}
// ───────── そのほか：足音・手拍子・きらめき・葉の雨
export function step(seed) { const r = rng(40 + seed), b = buf(.16); modal(b, 0, [[118 + seed * 9, .9, .07]]); noise(b, 0, .09, t => Math.exp(-t * 60), () => 1500, .7, r, 1, .7); noise(b, .012, .1, t => Math.exp(-t * 45), () => 5200, 1, r, 1, .45); return normalize(b); }
// 橋の板（コト）と、落ち葉の道（サク）
export function stepWood(k) { const r = rng(44 + k), b = buf(.2); modal(b, 0, [[330 + k * 62, .9, .09], [905 + k * 120, .32, .045], [1720, .12, .02]]); noise(b, 0, .02, t => Math.exp(-t * 260), () => 2400, .9, r, 1, .35); return normalize(b); }
export function stepLeaf(k) { const r = rng(47 + k), b = buf(.22); for (let i = 0; i < 9; i++) noise(b, r() * .11, .05, t => Math.exp(-t * 130), () => 2600 + r() * 4200, 1.1, r, 1, .4 + r() * .6); return normalize(b); }
// 森の声：木は幹がコーンと鳴って葉がさわぐ／しげみはシャラッ／きのこはポン（手拍子と同じ主）
function rustle(b, at, n, dur, lo, hi, g, r) { for (let i = 0; i < n; i++) { const u = r(), f = lo + r() * (hi - lo); noise(b, at + dur * u * u, .11, t => Math.min(1, t / .006) * Math.exp(-t * 42), () => f, 1.3, r, 1, g * (1 - u * .7) * (.4 + r() * .6)); } return b; }
export function tree(f) { const r = rng(90), b = buf(.95); modal(b, 0, [[f, .8, .62], [f * 2.02, .2, .3], [f * 3.9, .1, .1], [f * 6.3, .05, .04]]); return normalize(rustle(b, .03, 16, .6, 2200, 5600, .3, r)); }
export function bush(f) { const r = rng(91), b = buf(.6); modal(b, .01, [[f, .22, .2], [f * 2.01, .08, .1]]); return normalize(rustle(b, 0, 20, .38, 2600, 6400, .6, r)); }
export function mush(f) { const r = rng(92), b = buf(.42); whistle(b, 0, .36, t => f * (1 + .55 * Math.exp(-t * 55) + .1 * Math.sin(t * 38) * Math.exp(-t * 9)), t => Math.min(1, t / .003) * Math.exp(-t * 13), [1, .22, .06], .8); noise(b, 0, .06, t => Math.exp(-t * 90), () => 1250, 1.3, r, 1, .5); return normalize(b); }
export function clap(seed) { const r = rng(50 + seed), b = buf(.16); noise(b, 0, .14, t => Math.exp(-t * 48), () => 1150 + seed * 130, 1.4, r, 1, 1); noise(b, 0, .02, t => Math.exp(-t * 300), () => 2600, .8, r, 1, .5); return normalize(b); }
export function shimmer() { const r = rng(60), b = buf(2.6); noise(b, 0, 2.5, t => Math.min(1, t / .004) * Math.exp(-t * 2.3), t => 9000 - 1200 * t, .6, r, 1, .8); for (let i = 0; i < 26; i++) { const f = 3000 + r() * 7000; modal(b, 0, [[f, .05, .5 + r()]]); } return normalize(b); }
export function swell() { const r = rng(61), D = 2.2, b = buf(D + .05); noise(b, 0, D, t => Math.pow(t / D, 2.4), t => 2500 + 5500 * t / D, .7, r, 1, 1); return normalize(b); }
// 森の響き：幹からの早い反射＋葉で高音が吸われる残響
export function forestIR(sec = 1.7) {
  const n = (sec * SR) | 0, out = [new Float32Array(n), new Float32Array(n)];
  for (let ch = 0; ch < 2; ch++) {
    const r = rng(70 + ch), o = out[ch]; let lp = 0, lp2 = 0;
    for (let i = 0; i < n; i++) { const t = i / SR, k = .5 * Math.exp(-t * 2.4) + .05; lp += (r() * 2 - 1 - lp) * k; lp2 += (lp - lp2) * .92; o[i] = lp2 * Math.exp(-t * 3.9) * smooth(t / .03) * .5; }
    for (let i = 0; i < 16; i++) { const t = .011 + Math.pow(r(), 1.4) * .11, j = (t * SR) | 0, g = (r() < .5 ? -1 : 1) * .5 * Math.exp(-t * 17); o[j] += g; o[j + 1] += g * .5; }
  }
  return out;
}
// 風：つなぎ目のない輪
// くり返す音用：端を消さずに大きさだけそろえる（つなぎ目でプツッと鳴らないように）
const loud = b => { let p = 0; for (const x of b) p = Math.max(p, Math.abs(x)); for (let i = 0; i < b.length; i++) b[i] *= .9 / p; return b; };
export function wind(sec = 8) { const n = (sec * SR) | 0, x = (.5 * SR) | 0, r = rng(80), b = new Float32Array(n + x); let l = 0, l2 = 0, l3 = 0; for (let i = 0; i < n + x; i++) { const w = r() * 2 - 1, u = i / n; l += (w - l) * (.045 + .025 * Math.sin(TAU * u) + .015 * Math.sin(TAU * 3 * u)); l2 += (l - l2) * .06; l3 = l - l2; b[i] = l3 * (.7 + .3 * Math.sin(TAU * 2 * u + 1)); } for (let i = 0; i < x; i++) { const u = i / x; b[i] = b[i] * Math.sqrt(u) + b[n + i] * Math.sqrt(1 - u); } return loud(b.slice(0, n)); }
export function stream(sec = 6) { const n = (sec * SR) | 0, r = rng(81), b = new Float32Array(n), put = (i, v) => { b[i % n] += v; }; for (let k = 0; k < 340; k++) { const s = (r() * n) | 0, f = 420 * Math.pow(2, r() * 2.6), d = .02 + r() * .05, g = Math.pow(r(), 2) * .8, L = (d * 5 * SR) | 0; let p = 0; for (let i = 0; i < L; i++) { const t = i / SR; p += f * (1 + t * 3) / SR; put(s + i, Math.sin(TAU * p) * Math.exp(-t / d) * Math.min(1, t / .001) * g); } } return loud(b); }
