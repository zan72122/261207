// 合成音（担当13）。外部ファイルなし。すべてコードで波形を作り、WebAudio で鳴らす。
//   const s = new Sound();                 // 波形づくりを少しずつ始める（約0.2秒ぶんを細切れに）
//   s.unlock();                            // 指の操作の中で呼ぶ（何度呼んでもよい）
//   s.play(name, {k, pan:-1..1, v:0..1});  // 効果音
//   s.music(0|1|2|3|'finale'|'rest'|null); // 次の小節の頭から移る（ファンファーレ中はその終わりから）
//   s.step({pouring, chaining, excite});   // 毎フレーム1回。音楽の予約と後始末をする
//   s.muted = true / false
// 仕組み：楽器の1音を先に波形として焼き（AudioBuffer）、鳴らす時は BufferSource 1個だけを作って
// 使い回しの32本の声（音量→定位→残響への送り）へつなぐ。先の音は配列の予約表に置き、直前に鳴らす。

// ───────────── 乱数・小道具
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hz = m => 440 * 2 ** ((m - 69) / 12), clamp = (x, a, b) => x < a ? a : x > b ? b : x, TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
const now_ = () => (globalThis.performance ? performance.now() : 0);

// ───────────── 波形づくり（焼き）
const SR = 44100, LO = 22050, TOP = 8200;                       // TOP より高い倍音は作らない（子どもの耳）
const buf = (sec, sr = SR, ch = 1) => new AudioBuffer({ length: Math.ceil(sec * sr), sampleRate: sr, numberOfChannels: ch });
// 減衰する正弦の足し合わせ。parts=[倍率, 強さ, 減衰秒(1/e)]
function modal(o, sr, f, parts, at = 0, g = 1) {
  const s = at * sr | 0;
  for (const [ra, am, tau] of parts) {
    if (f * ra > TOP) continue; const w = TAU * f * ra / sr, r = Math.exp(-1 / (tau * sr)), c = 2 * Math.cos(w) * r, r2 = r * r;
    let y1 = 0, y = g * am * Math.sin(w) * r; const n = Math.min(o.length, s + tau * 9 * sr | 0);
    for (let i = s; i < n; i++) { o[i] += y1; const z = c * y - r2 * y1; y1 = y; y = z; }
  }
}
// 音高がすべる泡の音「ぽこ」。f0→f1 へ ts 秒で近づき、ta で立ち上がり td で消える
function bubble(o, sr, f0, f1, ts, td, g = 1, at = 0, ta = .002) {
  let p = 0; const s = at * sr | 0, n = Math.min(o.length, s + td * 9 * sr | 0);
  for (let i = s; i < n; i++) { const t = (i - s) / sr; p += TAU * (f1 + (f0 - f1) * Math.exp(-t / ts)) / sr; o[i] += g * Math.sin(p) * Math.exp(-t / td) * (1 - Math.exp(-t / ta)); }
}
// 帯域を絞った雑音。env(t)=音量、fc(t)=中心、q=鋭さ
function noise(o, sr, R, fc, q, env, at = 0, len = 9, low = false) {
  let a = 0, b = 0, f = 0, e = env(0), de = 0; const s = at * sr | 0, n = Math.min(o.length, s + len * sr | 0);                                                    // 中心と音量は16標本ごとに計算し、間は直線でつなぐ
  for (let i = s; i < n; i++) { if (!((i - s) & 15)) { const t = (i - s) / sr; f = 2 * Math.sin(Math.PI * Math.min(fc(t), sr / 6.5) / sr); de = (env(t + 16 / sr) - e) / 16; } b += f * a; const h = R() * 2 - 1 - b - a / q; a += f * h; e += de; o[i] += (low ? b : a) * e; }
}
// 声：倍音を口の形（フォルマント）で色付け。f0(t), form(t)=[[中心,幅,強さ]..], env(t)
function voice(o, sr, f0, form, env, at = 0, len = .5) {
  const s = at * sr | 0, n = Math.min(o.length, s + len * sr | 0), H = 16, am = new Float32Array(H), to = new Float32Array(H); let p = 0;
  for (let i = s; i < n; i++) {
    const t = (i - s) / sr, f = f0(t);
    if (!((i - s) & 63)) { const F = form(t); for (let h = 0; h < H; h++) { const x = f * (h + 1); let a = 0; for (const [c, w, g] of F) a += g / (1 + ((x - c) / w) ** 2); to[h] = x > 5200 ? 0 : a / (h + 1) ** .55; if (i === s) am[h] = to[h]; } }
    p += TAU * f / sr; let y = 0; for (let h = 0; h < H; h++) { am[h] += (to[h] - am[h]) * .02; if (am[h] > 1e-4) y += am[h] * Math.sin(p * (h + 1)); } o[i] += y * env(t);
  }
}
const lowpass = (o, sr, fc) => { const k = 1 - Math.exp(-TAU * fc / sr); let y = 0; for (let i = 0; i < o.length; i++) o[i] = y += k * (o[i] - y); };
function finish(b, peak = .9, fadeIn = .0015, fadeOut = .02) {   // 山の高さをそろえ、端のプチ音を消す
  let m = 0; const N = b.length, a = fadeIn * b.sampleRate | 0, z = fadeOut * b.sampleRate | 0;
  for (let c = 0; c < b.numberOfChannels; c++) { const o = b.getChannelData(c); for (let i = 0; i < a; i++) o[i] *= i / a; for (let i = 0; i < z; i++) o[N - 1 - i] *= i / z; for (let i = 0; i < N; i++) { const x = Math.abs(o[i]); if (x > m) m = x; } }
  if (m > 0) for (let c = 0; c < b.numberOfChannels; c++) { const o = b.getChannelData(c), g = peak / m; for (let i = 0; i < N; i++) o[i] *= g; } return b;
}
function trim(b, db = -42) {                                       // 聞こえなくなった所で切る（同時発音の枠を早く空ける）。最後の50msはなめらかに消す
  const o = b.getChannelData(0), th = .9 * 10 ** (db / 20); let e = o.length - 1; while (e > 0 && Math.abs(o[e]) < th) e--; const n = Math.min(o.length, e + (.02 * b.sampleRate | 0)), z = .05 * b.sampleRate | 0;
  const c = new AudioBuffer({ length: n, sampleRate: b.sampleRate, numberOfChannels: 1 }), q = c.getChannelData(0); q.set(o.subarray(0, n)); for (let i = 0; i < z && i < n; i++) q[n - 1 - i] *= i / z; return c;
}

// 楽器：{base:[MIDI..], buf:[..], loop}。いちばん近い基準音を選び、速さで音高を合わせる
const BANK = {}, JOBS = []; let IR = null;
const def = (name, base, make, loop = false) => { const I = BANK[name] = { base, buf: base.map(() => null), loop }; base.forEach((m, i) => JOBS.push(() => { I.buf[i] = make(m, i); })); };
const struck = (sec, parts, tap = 0, sr = SR) => m => {           // たたく楽器。高い音ほど早く消える
  const f = hz(m), q = (330 / f) ** .45, b = buf(clamp(sec * q, .35, 3.6), sr), o = b.getChannelData(0);
  modal(o, sr, f, parts.map(([r, a, t]) => [r, a, t * q])); if (tap) noise(o, sr, rng(m), () => 900 + f * .8, 1.2, t => tap * Math.exp(-t / .006), 0, .05); return trim(finish(b));
};
const looped = parts => m => {                                    // 2秒でぴったり繋がる伸ばす音。周波数を0.5Hz刻みにそろえる
  const b = buf(2, LO), o = b.getChannelData(0), f = hz(m), R = rng(m * 7); let k = 0;
  for (const [r, a, d] of parts) { if (f * r > 6000) continue; const w = TAU * Math.round((f * r + d) * 2) / 2 / LO, ph = R() * TAU, c = 2 * Math.cos(w); let y0 = Math.sin(ph - w), y = Math.sin(ph); for (let i = 0; i < o.length; i++) { o[i] += a * y; const z = c * y - y0; y0 = y; y = z; } k += a; }
  for (let i = 0; i < o.length; i++) o[i] /= k; return b;
};
def('land', [69, 69, 69], (m, i) => {                             // 玉の着地「ぽこっ」3種
  const b = buf(.34), o = b.getChannelData(0); bubble(o, SR, 440 * [.62, .55, .7][i], 440, [.014, .02, .011][i], [.05, .06, .042][i]);
  modal(o, SR, 440, [[2.72, [.10, .05, .15][i], .012], [.42, .35, .022]]); return finish(b, .9, .002);
});
def('pour', [76, 76], (m, i) => { const b = buf(.26), o = b.getChannelData(0); bubble(o, SR, hz(m) * [.7, .78][i], hz(m), .018, [.036, .045][i], 1, 0, .006); return finish(b, .9, .004); });
def('xyl', [60, 67, 74, 81, 88], struck(.95, [[1, 1, .2], [3, .22, .07], [6.1, .05, .025]], .10));
def('bass', [33, 40, 47, 54], struck(2.4, [[1, 1, .22], [2, .6, .2], [3, .28, .13], [4, .1, .08]], 0, LO));
def('chi', [60, 66, 72, 78, 84, 90, 96], struck(1.9, [[1, 1, .3], [2, .15, .26], [3.98, .2, .075], [6.2, .04, .03]], .06)); // オルゴールとマリンバの間
def('bell', [72, 79, 86, 93], struck(2.4, [[1, 1, .5], [2.0, .1, .32], [2.76, .15, .16], [5.4, .03, .05]]));
def('pluck', [50, 56, 62, 68, 74], struck(1.5, [1, 2, 3, 4, 5, 6].map(n => [n * (1 + n * n * .0002), Math.abs(Math.sin(Math.PI * n * .29)) / n ** 1.25, .25 / n ** .55]), .04));
def('box', [60, 67, 74, 81, 88], struck(3, [[1, 1, .62], [2.0, .17, .4], [3.01, .06, .2], [5.42, .07, .035]], .03));
def('pad', [48, 55, 62, 69], looped([[1, 1, 0], [1, .7, 1], [1, .6, -1], [2, .34, .5], [2, .26, -1], [3, .15, 1], [4, .06, -.5], [5, .03, 1]]), true);
def('oo', [67, 76, 85], looped([[1, 1, 0], [1, .18, 1.5], [2, .16, .5], [3, .05, 0]]), true);      // 夢の笛
def('kick', [36], () => { const b = buf(.4), o = b.getChannelData(0); bubble(o, SR, 190, 84, .028, .075, 1, 0, .003); return finish(b, .9, .003); });
def('shake', [60, 60], (m, i) => { const b = buf(.16), o = b.getChannelData(0); noise(o, SR, rng(31 + i), () => 3600, 1.1, t => (1 - Math.exp(-t / .008)) * Math.exp(-t / [.022, .036][i])); lowpass(o, SR, 5200); lowpass(o, SR, 6500); return finish(b); });
def('pop', [69], () => { const b = buf(.4), o = b.getChannelData(0); bubble(o, SR, 210, 620, .022, .055, 1, 0, .002); bubble(o, SR, 120, 180, .03, .05, .5); noise(o, SR, rng(5), () => 1100, .9, t => .5 * Math.exp(-t / .009), 0, .08); return finish(b, .9, .001); });
def('stir', [60, 60, 60, 60], (m, i) => {                         // しゃらしゃら：小さな粒の集まり
  const R = rng(90 + i), b = buf(.5), o = b.getChannelData(0); for (let j = 0; j < 16; j++) modal(o, SR, 1150 + 2100 * R() ** 1.4, [[1, .3 + .7 * R(), .018 + .03 * R()]], .03 + .3 * R() * (.6 + .4 * R()));
  noise(o, SR, R, () => 2300, .8, t => .28 * Math.sin(Math.PI * clamp(t / .36, 0, 1)) ** 2, 0, .36); return finish(b, .9, .01);
});
def('crack', [60, 60, 60], (m, i) => {                            // ひび「ぴきっ」：短い木の実のような割れ
  const R = rng(200 + i), b = buf(.26), o = b.getChannelData(0); let t = 0; for (let j = 0; j < 6; j++) { const f = 900 + 900 * R(); modal(o, SR, f, [[1, 1, .006], [1.73, .5, .004], [.5, .7, .009]], t, .45 + .55 * R()); t += .008 + .034 * R(); } lowpass(o, SR, 5200); return finish(b, .9, .0008);
});
def('plug', [60], () => {                                         // 栓「きゅ…ぽん」
  const b = buf(.75), o = b.getChannelData(0); voice(o, SR, t => 430 + 520 * (t / .24) ** 1.7 + 14 * Math.sin(TAU * 38 * t), () => [[900, 260, 1], [1900, 420, .3]], t => .34 * Math.sin(Math.PI * clamp(t / .26, 0, 1)) ** .7 * (.8 + .2 * Math.sin(TAU * 38 * t)), 0, .255);
  bubble(o, SR, 170, 520, .03, .085, 1.15, .275); bubble(o, SR, 90, 150, .03, .09, .7, .275); noise(o, SR, rng(8), () => 900, .8, t => .45 * Math.exp(-t / .014), .275, .1); return finish(b);
});
const bump = (t, l, a = .03, r = .08) => clamp(t / a, 0, 1) * clamp((l - t) / r, 0, 1);
def('friend', [60, 60, 60, 60], (m, i) => {                       // おともだちの声。0 ユニコーン 1 うさぎ 2 ねこ 3 くま
  const b = buf(.8), o = b.getChannelData(0), S = x => x * x * (3 - 2 * x), F = (a, z, x) => a.map((p, j) => p.map((v, n) => mix(v, z[j][n], x)));
  if (i === 0) voice(o, SR, t => (mix(620, 900, S(clamp(t / .14, 0, 1))) - 260 * S(clamp((t - .2) / .36, 0, 1))) * (1 + .035 * Math.sin(TAU * 13 * t) * clamp((t - .1) / .1, 0, 1)), t => F([[420, 260, 1], [2100, 420, .32]], [[620, 280, 1], [1500, 380, .3]], S(clamp(t / .4, 0, 1))), t => bump(t, .58, .035, .22), 0, .58);
  if (i === 1) for (const [a, u] of [[0, 1], [.17, 1.19]]) voice(o, SR, t => (640 + 330 * S(clamp(t / .09, 0, 1))) * u, () => [[760, 330, 1], [1700, 380, .22]], t => bump(t, .13, .015, .07), a, .13);
  if (i === 2) voice(o, SR, t => 540 + 210 * S(clamp(t / .15, 0, 1)) - 260 * S(clamp((t - .2) / .32, 0, 1)) + 9 * Math.sin(TAU * 7 * t), t => t < .2 ? F([[340, 200, 1], [2300, 380, .4]], [[880, 300, 1.1], [1500, 340, .5]], S(clamp((t - .05) / .15, 0, 1))) : F([[880, 300, 1.1], [1500, 340, .5]], [[480, 240, .9], [1050, 300, .25]], S(clamp((t - .26) / .24, 0, 1))), t => bump(t, .54, .05, .2), 0, .54);
  if (i === 3) for (const [a, f, l] of [[0, 262, .16], [.19, 330, .3]]) voice(o, SR, t => f * (.9 + .16 * S(clamp(t / .12, 0, 1)) - .06 * clamp((t - .14) / .2, 0, 1)), t => F([[380, 170, 1], [850, 220, .4]], [[540, 200, 1], [980, 240, .42]], S(clamp(t / .14, 0, 1))), t => bump(t, l, .03, .12), a, l);
  lowpass(o, SR, 4200); return finish(b, .9, .004);
});
{                                                                  // ざばー：水のような流れ＋玉の転がり＋こぽこぽ。長いので4つの仕事に分けて作る
  const T = 3.5, sr = 32000, I = BANK.drain = { base: [60], buf: [null], loop: false }; let b, L, Q; const R = rng(77);
  const E = t => clamp(t / .1, 0, 1) * (t < .5 ? 1 : Math.exp(-(t - .5) / 1.05)) * clamp((T - t) / .5, 0, 1), C = t => 380 + 1900 * clamp(t / .28, 0, 1) * Math.exp(-Math.max(0, t - .4) / .95);
  const flow = k => () => { b ||= buf(T, sr, 2); const Z = rng(k * 501 + 501); let w = 0, W = 0; noise(b.getChannelData(k), sr, Z, C, .75, t => { if ((W = W + 1 & 15) === 0) w += (Z() - w) * .35; return E(t) * (.55 + .7 * w); }, 0, 9, true); };
  const put = (at, x) => { const p = R(), s = at * sr | 0, l = Math.sqrt(1 - p), r = Math.sqrt(p); for (let i = 0; i < x.length && s + i < L.length; i++) { L[s + i] += x[i] * l; Q[s + i] += x[i] * r; } }, bit = () => new Float32Array(.16 * sr | 0);
  JOBS.push(flow(0), flow(1), () => {
    L = b.getChannelData(0); Q = b.getChannelData(1);
    for (let j = 0; j < 120; j++) { const t = .06 + 2.9 * R() ** 1.5, x = bit(); modal(x, sr, 420 + 900 * R(), [[1, 1, .012 + .014 * R()], [2.6, .28, .006]], 0, .30 * (.35 + .65 * R()) * Math.exp(-t / 2.2)); put(t, x); }
  }, () => {
    for (let j = 0; j < 20; j++) { const t = .8 + 2.3 * R(), f = 170 + 220 * R(), x = bit(); bubble(x, sr, f, f * 1.9, .03, .03, .3 * (.4 + .6 * R()), 0, .004); put(t, x); }
    I.buf[0] = finish(b, .9, .01, .2);
  });
}
function impulse(SR) {                                             // 残響：木の部屋より少し広い、丸い響き（約1.8秒）。畳み込みは出口と同じ標本化周波数でないと受け付けない
  if (IR && IR.sampleRate === SR) return IR; const T = 1.8, b = buf(T, SR, 2); for (let c = 0; c < 2; c++) {
    const o = b.getChannelData(c), R = rng(1000 + c); let y = 0, z = 0; const s = .014 * SR | 0;
    for (let i = s; i < o.length; i++) { const t = i / SR, k = 1 - Math.exp(-TAU * (900 + 4200 * Math.exp(-t / .28)) / SR); y += k * ((R() * 2 - 1) - y); z += .02 * (y - z); o[i] = (y - z) * Math.exp(-t / .30) * clamp((t - .014) / .02, 0, 1) * clamp((T - t) / .3, 0, 1); }
    for (let j = 0; j < 7; j++) { const i = (.011 + .05 * R()) * SR | 0; o[i] += (R() - .5) * .8; }
  } return IR = b;
}
let baked = 0;
function bake(ms = Infinity) { const t = now_(); do if (baked < JOBS.length) JOBS[baked++](); while (baked < JOBS.length && now_() - t < ms); return baked >= JOBS.length; }

// ───────────── 旋律と和音
// 主題「たまる・たまる」：3つの音が1段ずつ積み上がる（ドレミ・レミソ・ミソラ…）。1〜7=音階、8=上のド、9=上のレ、0=伸ばし
const TUNE = [
  [1, 2, 3, 0, 2, 3, 5, 0], [3, 5, 6, 0, 5, 0, 0, 0], [6, 5, 3, 0, 5, 3, 2, 0], [1, 2, 3, 2, 2, 0, 0, 0],
  [1, 2, 3, 0, 2, 3, 5, 0], [3, 5, 6, 0, 8, 0, 0, 0], [6, 8, 6, 5, 3, 0, 5, 0], [2, 3, 2, 0, 1, 0, 0, 0],
  [6, 0, 6, 8, 6, 0, 5, 0], [3, 0, 5, 0, 3, 0, 0, 0], [6, 0, 6, 8, 9, 0, 8, 0], [6, 0, 5, 0, 5, 0, 0, 0],
  [3, 5, 6, 0, 2, 3, 5, 0], [1, 2, 3, 0, 2, 0, 0, 0], [2, 3, 5, 0, 3, 5, 6, 0], [5, 0, 0, 0, 0, 0, 0, 0]];
const DEG = [0, 0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
// 和音 [構成音, 五音の種類(0:Ⅰ系 1:Ⅳ系 2:Ⅴ系), 低音]
const CH = { I: [[0, 4, 7], 0, 0], ii: [[2, 5, 9], 1, 2], iii: [[4, 7, 11], 2, 4], IV: [[5, 9, 0], 1, 5], V: [[7, 11, 2], 2, 7], vi: [[9, 0, 4], 0, 9],
  I9: [[0, 4, 7, 2], 0, 0], IV7: [[5, 9, 0, 4], 1, 5], ii9: [[2, 5, 9, 0], 1, 2], vi7: [[9, 0, 4, 7], 0, 9], iii7: [[4, 7, 11, 2], 2, 4], Vs: [[7, 0, 2, 9], 0, 7], VI: [[7, 11, 2, 9], 2, 5] };
const P5 = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [-1, 2, 4, 7, 9]];   // 和音が替わっても k 番目どうしの高さが逆転しない並べ方
const pr = s => s.split('|').map(b => b.trim().split(' ').map(c => CH[c]));
const ARR = {
  0: { bpm: 100, key: 0, sw: 0, ch: pr('I|vi|IV|V|I|vi|IV|V I|IV|I|IV|V|vi|IV|ii|V') },
  1: { bpm: 114, key: 2, sw: .16, ch: pr('I|iii|IV|V|I|vi|ii|V I|IV|iii|IV|V|vi|ii|ii|V') },
  2: { bpm: 76, key: 5, sw: 0, ch: pr('vi7|IV7|I9|Vs|vi7|IV7|ii9|Vs I9|IV7|I9|ii9|Vs|vi7|IV7|ii9|Vs') },
  3: { bpm: 84, key: 7, sw: 0, ch: pr('IV7|iii7|vi7|Vs|IV7|vi7|ii9|Vs I9|ii9|iii7|IV7|VI|vi7|IV7|ii9|Vs') },
  finale: { bpm: 120, key: 0, sw: .08, ch: pr('I|vi|IV|V|I|vi|IV|V I|IV|I|IV|V|vi|IV|ii|V') },
  rest: { bpm: 72, key: 0, sw: 0, ch: pr('I9|IV7|I9|Vs|I9|IV7|ii9|I9|IV7|I9|IV7|Vs|vi7|IV7|ii9|Vs') },
};
const NIGHT = [[[2, 0], [3, 1], [5, 2]], [[2, 0], [3, 1], [5, 2], [7, 1]], [[1, 2], [3, 0], [6, 1]], [[2, 1], [5, 0], [6, 2], [7, 1]]];   // 夜の合いの手 [位置, 和音の何番目]
const FORM = [0, 8, 0, -1, 0, 8, -1, 8];                           // 8小節ずつ：主題・なか・主題・間奏…
// ───────────── 本体
const MV = .48, MUS = 13, ALL = 32, QN = 320, AHEAD = .26;                   // 音楽13声＋効果音19声＝32声
const G = { any: 0, land: 1, pour: 2, stir: 3, wake: 4, chain: 5, big: 6, music: 7 }, CAP = [6, 6, 3, 3, 4, 13, 18, 13], RANK = [4, 0, 0, 1, 1, 3, 5, 9];

export class Sound {
  constructor({ ctx = null, seed = 7 } = {}) {
    this.ctx = null; this.R = rng(seed); this.M = rng(seed * 31 + 1); this._muted = false; this.offline = !!ctx;
    this.cur = null; this.want = null; this.bar = 0; this.tBar = 0; this.vary = 0; this.pat = 0; this.up = 0; this.sec = 0; this.lay = 0; this.exc = 0; this.duck = 1; this.hush = 0;
    this.V = []; this.qn = 0; this.qI = new Array(QN).fill(null); this.qi = new Int8Array(QN); this.qB = new Int8Array(QN); this.qL = new Int8Array(QN);
    for (const n of ['T', 'M', 'G', 'P', 'S', 'D', 'A', 'E']) this['q' + n] = new Float64Array(QN);
    this.hT = new Float64Array(8).fill(-1); this.hK = new Int8Array(8); this.hP = new Int8Array(8); this.hC = new Array(8).fill(CH.I); this.hi = 0;      // 鳴っている和音の記録
    this.last = { land: -1, pour: -1, stir: -1, wake: -1, chain: -1, crack: -1, friend: -1, hatch: -1, pop: -1, chainEnd: -1, bonus: -1, plug: -1 };
    this.rate = 0; this.rateT = 0; this.lv = 0; this.stat = { calls: 0, voices: 0, stolen: 0, cut: 0, peak: 0, late: 0, full: 0, lost: [0, 0, 0, 0, 0, 0, 0, 0], cuts: [0, 0, 0, 0, 0, 0, 0, 0] };
    this.stall = 0; this.ct = -1; this.kick = 0; this.tick = 0;
    if (ctx) { bake(); this._wire(ctx); } else if (typeof setTimeout !== 'undefined' && typeof AudioBuffer !== 'undefined') { const go = () => { if (!bake(6)) setTimeout(go, 16); }; setTimeout(go, 60); }
  }
  // 配線：声32本 → 音楽/効果音の束 → 高域を丸める → 圧縮 → 音割れ止め → 出口
  _wire(c) {
    this.ctx = c; const g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    this.out = g(this._muted ? 0 : 1, c.destination);
    const clip = c.createWaveShaper(), N = 2049, cv = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .6 ? a : .6 + .32 * Math.tanh((a - .6) / .32)); } clip.curve = cv; clip.connect(this.out); // 出力は必ず 0.92 未満
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22; comp.connect(clip);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.Q.value = .5; lp.connect(comp);
    const sh = c.createBiquadFilter(); sh.type = 'highshelf'; sh.frequency.value = 3800; sh.gain.value = -5; sh.connect(lp);
    const pre = this.pre = g(.7, sh), rv = g(.9, pre); this.conv = c.createConvolver(); if (this.offline) this.conv.buffer = impulse(c.sampleRate); this.conv.connect(rv);
    this.mBus = g(MV, pre); this.mSend = g(MV, this.conv); this.sBus = g(1, pre); this.sSend = g(1, this.conv);
    this.V.length = 0; for (let i = 0; i < ALL; i++) { const m = i < MUS, a = g(0), p = c.createStereoPanner(), s = g(0, m ? this.mSend : this.sSend); a.connect(p); p.connect(m ? this.mBus : this.sBus); p.connect(s); this.V.push({ a, p, s, src: null, g: 0, t: 0, end: -1, b: -1, d: false }); }
    this.duck = MV; this.qn = 0; this.tBar = 0; this.rate = this.rateT = 0; this.hT.fill(-1); for (const k in this.last) this.last[k] = -1;
  }
  // ───── 開始・中断・復帰
  unlock() {
    if (this.offline) return true; const W = globalThis, C = W.AudioContext || W.webkitAudioContext; if (!C) return false;
    if (this.ctx && this.kick >= 3) { try { this.ctx.close(); } catch { } this.ctx = null; this.kick = 0; }                                                            // どうしても進まない時は作り直す
    if (!this.ctx) {
      this._wire(new C({ latencyHint: 'interactive' })); this.ctx.onstatechange = () => { if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this._resume(); };
      if (!this.bound) { this.bound = true; const D = document, re = () => { if (this.ctx.state !== 'running' || this.kick >= 3) this.unlock(); };
        for (const e of ['pointerup', 'touchend', 'click', 'pointerdown']) D.addEventListener(e, re, { capture: true, passive: true });                                  // Safari は指を離した時に許可が出ることがある
        D.addEventListener('visibilitychange', () => D.hidden ? this._pause() : this._resume()); W.addEventListener('pagehide', () => this._pause()); W.addEventListener('pageshow', () => this._resume()); W.addEventListener('focus', () => this._resume()); }
    }
    this._resume(); if (this.ctx.state !== 'running' || !this.hello) { this.hello = true; const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0); }  // 無音を1つ
    return this.ctx.state === 'running';
  }
  _pause() { const c = this.ctx; if (c && c.state === 'running') c.suspend().catch(() => { }); }
  _resume() { const c = this.ctx; if (c && c.state !== 'running' && c.state !== 'closed' && !document.hidden) { const p = c.resume(); if (p) p.catch(() => { }); } }
  get muted() { return this._muted; }
  set muted(m) { this._muted = !!m; if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .03); }
  get live() { return !!this.ctx && (this.offline || this.ctx.state === 'running'); }

  // ───── 声を1つ鳴らす（作るのは BufferSource 1個だけ）
  _voice(b, I, vi, t, m, gain, pan, send, dur, atk, rel) {
    // 大きな祝いの間は音楽が休んでいるので、音楽の声も借りる(wide)
    const c = this.ctx, now = c.currentTime, V = this.V, wide = b === G.big && this.cur === null; let i0 = b === G.music || wide ? 0 : MUS, i1 = b === G.music ? MUS : ALL, n = 0, free = -1, old = -1, oe = 1e9, low = -1, ls = 1e9;
    for (let i = i0; i < i1; i++) {                                 // 空きがなければ、いま一番小さく聞こえている声をゆずってもらう（−42dBで切れる音なので、経過の割合×42dB だけ小さい）
      const v = V[i]; if (v.end <= now) { if (free < 0) free = i; continue; } const q = clamp((t - v.t) / (v.end - v.t), 0, 1), l = 20 * Math.log10(v.g + 1e-5) - (v.d ? 60 * Math.max(0, q - .8) : 42 * q); if (v.b === b) { n++; if (l < oe) { oe = l; old = i; } } const s = l + RANK[v.b] * 5; if (s < ls) { ls = s; low = i; }
    }
    let k = free; if (n >= CAP[b] + (wide ? 10 : 0)) k = old; else if (k < 0) { if (ls > 20 * Math.log10(gain + 1e-5) + RANK[b] * 5) { this.stat.lost[b]++; return; } k = low; }
    let x = vi; if (x < 0) { let d = 1e9; for (let i = 0; i < I.base.length; i++) { const e = Math.abs(I.base[i] - m); if (e < d) { d = e; x = i; } } } const B = I.buf[x]; if (!B) return;
    const v = V[k], ga = v.a.gain; if (wide && k < MUS) { gain /= this.duck; } if (t < now) { if (now - t > .03) this.stat.late++; t = now; }
    ga.cancelScheduledValues(now); if (v.end > now && v.src) { this.stat.stolen++; if (!v.d && (t - v.t) / (v.end - v.t) < .4) { this.stat.cut++; this.stat.cuts[v.b]++; } const x0 = v.d ? now : Math.max(now, t - .013), g0 = v.d ? ga.value : v.g; if (t < x0 + .013) t = x0 + .013; ga.setValueAtTime(g0, x0); ga.linearRampToValueAtTime(0, x0 + .01); v.src.stop(x0 + .012); }      // 横取りは10msで下げてから
    const s = c.createBufferSource(), r = 2 ** ((m - I.base[x]) / 12); s.buffer = B; s.playbackRate.value = r; s.loop = I.loop; s.connect(v.a);
    if (dur > 0) { ga.setValueAtTime(0, t); ga.linearRampToValueAtTime(gain, t + atk); ga.setValueAtTime(gain, Math.max(t + atk, t + dur)); ga.linearRampToValueAtTime(0, Math.max(t + atk, t + dur) + rel); } else ga.setValueAtTime(gain, t);
    v.p.pan.setValueAtTime(clamp(pan, -.85, .85), t); v.s.gain.setValueAtTime(send, t);
    const len = dur > 0 ? Math.max(atk, dur) + rel : B.duration / r; s.start(t); s.stop(t + len + .01); v.src = s; v.g = gain; v.t = t; v.end = t + len + .012; v.b = b; v.d = dur > 0; this.stat.voices++;
  }
  // 予約表へ：b 束, I 楽器, t 時刻, m 高さ, g 強さ, p 定位, s 残響, d 長さ(伸ばす楽器), L=1 なら「にぎやかさ」に応じて足す層
  _q(b, I, t, m, g, p = 0, s = .2, d = 0, a = .02, e = .2, L = 0, vi = -1) { if (this.qn >= QN) { this.stat.full++; return; } const n = this.qn++; this.qB[n] = b; this.qI[n] = I; this.qi[n] = vi; this.qT[n] = t; this.qM[n] = m; this.qG[n] = g; this.qP[n] = p; this.qS[n] = s; this.qD[n] = d; this.qA[n] = a; this.qE[n] = e; this.qL[n] = L; }
  _flush(now, ahead) {
    for (let i = 0; i < this.qn; i++) if (this.qT[i] < now + ahead) {
      const L = this.qL[i], g = this.qG[i] * (L ? this.lay : 1); if (g > .004) this._voice(this.qB[i], this.qI[i], this.qi[i], this.qT[i], this.qM[i], g, this.qP[i], this.qS[i], this.qD[i], this.qA[i], this.qE[i]);
      const j = --this.qn; if (j !== i) for (const A of this._cols ||= [this.qB, this.qI, this.qi, this.qL, this.qT, this.qM, this.qG, this.qP, this.qS, this.qD, this.qA, this.qE]) A[i] = A[j]; i--;
    }
  }
  _harm(t, key, ch) { const i = this.hi = this.hi + 1 & 7; this.hT[i] = t; this.hK[i] = key; this.hP[i] = ch[1]; this.hC[i] = ch; }
  _at(t) { let b = this.hi, m = -2; for (let i = 0; i < 8; i++) if (this.hT[i] <= t + .02 && this.hT[i] > m) { m = this.hT[i]; b = i; } return b; }
  _pent(h, i) { const o = Math.floor(i / 5); return 60 + this.hK[h] + 12 * o + P5[this.hP[h]][i - o * 5]; }                                                              // 今の和音の五音音階の i 番目
  _fade(tau) { const now = this.ctx.currentTime; for (let i = 0; i < MUS; i++) { const v = this.V[i]; if (v.end > now) { const ga = v.a.gain, x = ga.value; ga.cancelScheduledValues(now); ga.setValueAtTime(v.t > now ? 0 : x, now); ga.setTargetAtTime(0, now, tau); v.end = Math.min(v.end, now + tau * 6); v.src.stop(v.end); v.g = 0; } }
    for (let i = 0; i < this.qn; i++) if (this.qB[i] === G.music) { this.qT[i] = -1; this.qG[i] = 0; } this.hT.fill(-1); }

  // ───── 効果音
  play(name, { k = 0, pan = 0, v = .6 } = {}) {
    if (!this.live || this._muted) return; const f = this['_' + name + '_']; if (!f) return; this.stat.calls++; f.call(this, this.ctx.currentTime, k, pan, clamp(v, 0, 1));
  }
  _gate(n, t, gap) { if (t - this.last[n] < gap && t >= this.last[n]) return false; this.last[n] = t; return true; }
  _land_(t, k, pan, v) {                                            // 混むほど間引き、1粒を小さく。強い着地は通す
    this.rate = this.rate * Math.exp(-(t - this.rateT) / .35) + 1 / .35; this.rateT = t; const busy = clamp((this.rate - 6) / 50, 0, 1);
    if (!this._gate('land', t, mix(.022, .046, busy) * (v > this.lv + .3 ? .4 : 1))) return; this.lv = v;
    const R = this.R, h = this._at(t), i = ((Math.abs(k | 0) * 3 + (R() * 5 | 0)) % 7) + (v > .75 ? 0 : 2);
    this._voice(G.land, BANK.land, R() * 3 | 0, t + R() * mix(.004, .03, busy), this._pent(h, i) + (R() - .5) * .5, (.025 + .5 * v ** 1.1) * mix(1, .55, busy) * (.8 + .4 * R()), pan * .7 + (R() - .5) * .2, .05 + .05 * busy, 0, 0, 0);
  }
  _pour_(t, k, pan, v) { if (!this._gate('pour', t, .07)) return; const R = this.R; this._voice(G.pour, BANK.pour, R() * 2 | 0, t + R() * .02, this._pent(this._at(t), 5 + (R() * 5 | 0)), .10 * (.5 + v) * (.7 + .5 * R()), pan * .7, .07, 0, 0, 0); }
  _pop_(t, k, pan, v) { if (!this._gate('pop', t, .04)) return; this._voice(G.any, BANK.pop, 0, t, 69 + (this.R() - .5) * 4 + (k % 5), .2 + .22 * v, pan * .7, .1, 0, 0, 0); }
  _stir_(t, k, pan, v) { if (!this._gate('stir', t, .11)) return; const R = this.R; this._voice(G.stir, BANK.stir, R() * 4 | 0, t, 60 + (R() - .5) * 4, .09 + .16 * v, pan * .7, .1, 0, 0, 0); }
  _wake_(t, k, pan, v) { if (!this._gate('wake', t, .1)) return; const h = this._at(t); this._voice(G.wake, BANK.bell, -1, t, this._pent(h, 7 + (Math.abs(k | 0) + (this.R() * 4 | 0)) % 6), .07 + .09 * v, pan * .7, .1, 0, 0, 0); }
  _chain_(t, k, pan, v) {                                           // k 番目：五音音階を1段ずつ。10段(2オクターブ)を超えたら上下の層が入れ替わりながら昇り続け、和音が付く
    const L = this.last, fast = t - L.chain < .12; let at = Math.max(t, L.chain + .042); if (at > t + .13) return; if (L.chain > t + 1) at = t; L.chain = at;
    const h = this._at(at), V = (i, g, p, I = BANK.chi) => { if (g > .08) this._voice(G.chain, I, -1, at, i, g, p, g * .42, 0, 0, 0); }, a = (.32 + .1 * v) * (1 + .4 * clamp(1 - k / 6, 0, 1)); k = Math.max(0, k | 0);
    if (k < 10) { V(this._pent(h, k), a, pan * .6); if (k >= 5) V(this._pent(h, k - 5), a * .28, -pan * .6); return; }
    const s = 5 + (k - 5) % 5; for (let o = 0; o < 3; o++) { const m = this._pent(h, s + o * 5 - 0), x = (m - 72 - this.hK[h] * .5) / 24; if (x > 0 && x < 1) V(m, a * .95 * Math.sin(Math.PI * x) ** 1.3, pan * .6 + (o - 1) * .15); }
    if (!fast || k & 1) V(this._pent(h, s + 3) - (s + 3 >= 10 ? 12 : 0), a * .36, .35); if (k % 5 === 0) { V(this._pent(h, 0), a * .5, -.3, BANK.pluck); V(this._pent(h, 12), a * .2, .4, BANK.bell); }
  }
  _chainEnd_(t, k, pan) {                                           // 鳴っている和音をほどいて、きらきらと置く。数が多いほど長く厚い
    if (!this._gate('chainEnd', t, .3)) return; const h = this._at(t), n = 5 + Math.min(7, k / 4 | 0), b = G.big, c = this.hC[h][0], r = 60 + this.hK[h]; t += .05;
    for (let i = 0; i < 3; i++) this._q(b, BANK.chi, t + i * .012, r + c[i % c.length], .2, (i - 1) * .3, .12); if (k >= 8) this._q(b, BANK.bass, t, r - 24 + this.hC[h][2], .3, 0, .05);
    for (let i = 0; i < n; i++) this._q(b, i & 1 ? BANK.bell : BANK.box, t + .05 + i * .058, this._pent(h, 5 + i - (i > 8 ? 5 : 0)), .19 * (1 - i / n * .45), Math.sin(i * 2.4) * .6, .14);
  }
  _crack_(t, k, pan, v) { if (!this._gate('crack', t, .05)) return; const R = this.R; this._voice(G.any, BANK.crack, R() * 3 | 0, t, 60 + (R() - .5) * 5, .3 + .2 * v, pan * .7, .06, 0, 0, 0); }
  _hatch_(t, k, pan, v) {                                           // ぽん！＋きらきら。誘爆の k が進むほど少し高く
    if (!this._gate('hatch', t, .06)) return; const R = this.R, h = this._at(t), u = Math.max(0, k | 0) % 6; this._voice(G.big, BANK.pop, 0, t, 67 + u, .5, pan * .7, .1, 0, 0, 0);
    this._q(G.big, BANK.chi, t + .03, this._pent(h, 3 + u), .2, pan * .5, .1); for (let i = 0; i < 5; i++) this._q(G.big, BANK.bell, t + .08 + i * .052 + R() * .02, this._pent(h, 6 + i + u % 3), .115 - i * .01, pan * .4 + (R() - .5) * .9, .09);
  }
  _bonus_(t, k, pan) { if (!this._gate('bonus', t, .25)) return; const R = this.R, h = this._at(t); for (let i = 0; i < 11; i++) this._q(G.big, i % 3 ? BANK.bell : BANK.box, t + i * .078 + R() * .014, this._pent(h, 13 - i), .15 * (1 - i * .035), Math.sin(i * 1.9) * .65, .13); }
  _friend_(t, k, pan, v) { if (!this._gate('friend', t, .12)) return; this._voice(G.big, BANK.friend, Math.abs(k | 0) % 4, t, 60 + (this.R() - .5) * 1.6, .19 + .1 * v, pan * .6, .09, 0, 0, 0); }
  _plug_(t, k, pan) { this.last.plug = t; this._voice(G.big, BANK.plug, 0, t, 60, .52, pan * .5, .12, 0, 0, 0); }
  // 栓と同時に呼ばれたら「きゅぽん」の後から流れ出す
  _drain_(t, k, pan) { if (t - this.last.plug < .3) t = this.last.plug + .3; this._voice(G.big, BANK.drain, 0, t, 60, .62, pan * .3, .08, 0, 0, 0); const h = this._at(t); for (let i = 0; i < 16; i++) this._q(G.big, i & 1 ? BANK.box : BANK.chi, t + .15 + i * .15 + i * i * .002, this._pent(h, 14 - i * .8 | 0), .12 * (1 - i / 22), Math.sin(i * 1.3) * .6, .1); }
  // 段階が上がる：主題の「3つの音」を積み上げて新しい調の和音に着地。k=1〜3 で段数・厚み・調が変わる。終わりに合わせて次の音楽が始まる
  _stage_(t, k) {
    k = clamp(k | 0, 1, 3); const A = ARR[k], q = .44, C = [[1, 2, 3], [2, 3, 5], [3, 5, 8]].slice(k === 1 ? 1 : 0), b = G.big, r = 72 + A.key; this._fade(.07); this._harm(t, A.key, CH.I);
    C.forEach((c, i) => { c.forEach((d, j) => { const u = t + i * q + j * q / 3.2; this._q(b, BANK.chi, u, r + DEG[d], .27, (j - 1) * .3, .1); if (k > 1) this._q(b, BANK.xyl, u, r - 12 + DEG[d], .15, -.2, .06); }); this._q(b, BANK.bass, t + i * q, r - 36 + DEG[c[0]], .34, 0, .05); if (k > 1) this._q(b, BANK.shake, t + (i + .66) * q, 60, .10, .3, .04); });
    const e = t + C.length * q; [0, 4, 7, 12, 16, 19].slice(0, 3 + k).forEach((s, i) => { this._q(b, BANK.box, e + i * .022, r - 12 + s, .2, (i - 2) * .25, .16); if (i < 3) this._q(b, BANK.pluck, e + i * .03, r - 12 + s, .2, .2, .08); }); this._q(b, BANK.bass, e, r - 36, .42, 0, .06); this._q(b, BANK.kick, e, 36, .36, 0, .04);
    for (let i = 0; i < 2 + 4 * k; i++) this._q(b, BANK.bell, e + .12 + i * .07, r + (r < 78 ? 12 : 0) * (i / 5 & 1) + P5[0][i % 5], .10 * (1 - i * .04), Math.sin(i * 2.2) * .7, .13);
    this.want = k; this.cur = null; this.tBar = e + q * (1 + .5 * k);
  }
  // 満杯の祝い（約4秒）：主題を全部の楽器で、最後は大きな和音と昇るきらめき
  _finale_(t) {
    const q = .42, b = G.big, r = 72; this._fade(.08); this._harm(t, 0, CH.I); this._harm(t + .24 + 4 * q, 0, CH.vi); this._harm(t + .24 + 5 * q, 0, CH.IV); this._harm(t + .24 + 6 * q, 0, CH.I);
    for (let i = 0; i < 6; i++) this._q(b, BANK.chi, t + i * .035, r - 12 + [0, 4, 7, 12, 16, 19][i], .2, (i - 2.5) * .2, .1);
    [TUNE[4], TUNE[5]].forEach((B, n) => B.forEach((d, j) => { if (!d) return; const u = t + .24 + (n * 8 + j) * q / 2; this._q(b, BANK.chi, u, r + DEG[d], .28, 0, .12); this._q(b, BANK.box, u, r - 12 + DEG[d], .15, -.3, .1); }));
    for (const [x, d] of [[0, 0], [2, 4], [4, 9], [5, 5]]) { this._q(b, BANK.bass, t + .24 + x * q, r - 36 + d, .36, 0, .05); this._q(b, BANK.kick, t + .24 + x * q, 36, .32); }
    for (const [x, C] of [[1, [0, 4, 7]], [3, [-1, 4, 7]], [4.5, [0, 4, 9]], [5, [0, 5, 9]]]) C.forEach((d, i) => this._q(b, BANK.pluck, t + .24 + x * q + i * .012, r - 12 + d, .13, .3, .08));
    const e = t + .24 + 6 * q; [-24, 0, 4, 7, 12].forEach((s, i) => this._q(b, i ? BANK.box : BANK.bass, e + i * .02, r - 12 + s, i ? .2 : .4, (i - 2) * .25, .18)); this._q(b, BANK.kick, e, 36, .4);
    for (let i = 0; i < 18; i++) this._q(b, BANK.bell, e + .1 + i * .062, r + 12 * (i / 5 | 0) % 24 + P5[0][i % 5], .1 * (1 - i / 26), Math.sin(i * 1.7) * .75, .14);
    this.want = 'finale'; this.cur = null; this.tBar = e + 1.75;
  }

  // ───── 音楽
  music(m) { if (m === 'plug') m = 'finale'; this.want = m ?? null; }
  _section() { const M = this.M, s = this.bar >> 3; this.sec = FORM[s % FORM.length]; this.vary = s < 2 ? 0 : 1 + (M() * 3 | 0); this.up = s > 1 && M() < .3 ? 12 : 0; this.pat = s < 1 ? 0 : M() * 4 | 0; }           // 変化：1 飾り 2 すき間とこだま 3 低い合いの手
  _bar(t, st) {
    const A = ARR[st], M = this.M, e = 30 / A.bpm, n = this.bar; if (!(n & 7)) this._section(); const it = this.sec < 0, B = (it ? 0 : this.sec) + (n & 7), C = A.ch[B], T = i => t + i * e + (i & 1 ? A.sw * e : 0), b = G.music, Ky = 60 + A.key;
    this._harm(t, A.key, C[0]); if (C[1]) this._harm(t + 4 * e, A.key, C[1]); const c = i => C[i >= 4 && C[1] ? 1 : 0], hu = () => (M() - .5) * .012, w = g => g * (.86 + .28 * M()), fold = (x, lo) => lo + ((x - lo) % 12 + 12) % 12;
    const near = (i, x) => { let j = i; while (j > 0 && !TUNE[B][j]) j--; const q = ((DEG[TUNE[B][j]] - x) % 12 + 12) % 12; return q === 1 || q === 11; };   // 旋律と半音でぶつかる構成音は休む
    // 旋律（間奏では主題のかけらだけ）
    const mel = (I, oct, g, pan, send, len = 0) => { let F = TUNE[B]; const frag = it && !(n & 1), src = M() * 3 | 0; for (let i = 0; i < 8; i++) { let d = F[i]; if (it) d = frag && i < 3 ? TUNE[[0, 1, 5][src]][i] : 0; if (!d) continue; if (this.vary === 2 && i & 1 && M() < .35) continue;
        const m = Ky + oct + DEG[d] + this.up * (oct > 0 ? 0 : 1), u = T(i) + Math.abs(hu()); let hold = 1; while (i + hold < 8 && !F[i + hold]) hold++; this._q(b, I, u, m, w(g) * (i ? 1 : 1.12), pan, send, len ? hold * e * .92 : 0, .07, .28);
        if (this.vary === 1 && hold > 1 && M() < .4) this._q(b, I, T(i + 1), m + (d === 3 || d === 6 ? 3 : 2), g * .45, pan + .15, send, len ? e * .8 : 0, .05, .2); if (this.vary === 2 && hold > 2) this._q(b, I, T(i) + 3 * e, m, g * .34, -pan, send * 1.4, len ? e : 0, .05, .3);
        if (this.vary === 3 && hold > 2) { const q = c(i)[0], a = M() * 3 | 0; for (let j = 0; j < 2; j++) near(i, q[(a + j) % q.length]) || this._q(b, st === 2 ? BANK.chi : BANK.pluck, T(i + 1 + j) + .006, fold(Ky + q[(a + j) % q.length], 60), w(g * .42), .35 - j * .2, send * .7); } } };
    const bass = (i, d, g) => this._q(b, BANK.bass, T(i) + Math.abs(hu()) * .5, fold(Ky + c(i)[2] + d, 38), w(g), 0, .03), chord = (I, i, lo, g, pan, send, roll = .012, L = 0) => c(i)[0].slice(0, 3).forEach((x, j) => near(i, x) || this._q(b, I, T(i) + j * roll, fold(Ky + x, lo), w(g), pan + (j - 1) * .12, send, 0, 0, 0, L));
    const pad = (g, lo, send, max = 3) => C.forEach((q, h) => q[0].slice(q[0].length > max ? 1 : 0).slice(0, max).forEach((x, j) => this._q(b, BANK.pad, t + h * 4 * e, fold(Ky + x, lo), g, (j - 1) * .5, send, (C[1] ? 4 : 8) * e - .1, Math.min(.9, 2.2 * e), .8)));
    const tw = (I, i, k, g, L) => { const q = c(i)[0]; if (near(i, q[k % q.length])) return; this._q(b, I, T(i) + hu() + .006, fold(Ky + q[k % q.length], 76), w(g), Math.sin(i * 2.1 + n) * .55, .1, 0, 0, 0, L); };
    if (st === 0) {                                                 // 朝の木琴
      mel(BANK.xyl, 12, .27, -.1, .07); bass(0, 0, .3); if (!C[1]) bass(4, 7, .2); else bass(4, 0, .24); const q = [[0, 2, 1, 2], [2, 1, 0, 1], [0, 1, 2, 0], [1, 0, 2, 1]][this.pat]; for (let i = 1; i < 8; i += 2) this._q(b, BANK.chi, T(i) + hu() + .006, fold(Ky + c(i)[0][q[i >> 1]], 58), w(.075), .3, .05);
      if (M() < .3) this._q(b, BANK.bell, T([2, 4, 6][M() * 3 | 0]) + .008, fold(Ky + c(2)[0][M() * 3 | 0], 79), .045, .5, .1); for (let i = 0; i < 8; i += 2) this._q(b, BANK.shake, T(i) + e, 60, .03, .4, .02, 0, 0, 0, 1); tw(BANK.bell, 2, 0, .07, 1); tw(BANK.bell, 6, 2, .06, 1);
    } else if (st === 1) {                                          // 弾む夕焼け
      mel(BANK.chi, 0 + (this.sec === 8 ? 0 : 12), .23, -.12, .07); if (this.vary !== 2) mel(BANK.pluck, 0, .1, .2, .05); bass(0, 0, .32); bass(3, 0, .14); bass(4, C[1] ? 0 : 7, .26); if (n & 1) bass(7, 0, .14);
      this._q(b, BANK.kick, t, 36, .2, 0, .02); this._q(b, BANK.kick, T(4), 36, .17, 0, .02); for (const i of [[2, 6], [2, 5, 6], [2, 6], [1, 2, 6]][this.pat]) chord(BANK.pluck, i, 57, i & 1 ? .06 : .1, .25, .06, .016); for (let i = 1; i < 8; i += 2) this._q(b, BANK.shake, T(i), 60, w(i & 2 ? .05 : .035), .4, .02); for (const i of [1, 5]) tw(BANK.bell, i, i + n, .06, 1);
    } else if (st === 2) {                                          // 静かな夜のオルゴール
      mel(BANK.box, 12, .22, .05, .2); pad(.05, 53, .1); bass(0, 0, .22); const q = c(0)[0]; for (const [i, k] of NIGHT[this.pat]) this._q(b, BANK.box, T(i) + hu() + .006, fold(Ky + (i > 3 && C[1] ? C[1][0] : q)[k], 62), w(.06), -.35, .12);
      if (n % 4 === 3) { tw(BANK.bell, 5, 0, .05, 0); tw(BANK.bell, 6, 1, .045, 0); tw(BANK.bell, 7, 2, .04, 0); } tw(BANK.bell, 4, n, .06, 1);
    } else if (st === 3) {                                          // 月の夢
      pad(.075, 55, .16); bass(0, 0, .2); mel(BANK.oo, 12, .085, 0, .1, 1); if (this.vary !== 3) mel(BANK.box, 12, .09, -.25, .16); for (let i = 0; i < 8; i++) if (i & 1 || M() < .35) tw(BANK.bell, i, i * 2 + n, .055 - .003 * i, 0); for (const i of [0, 4]) tw(BANK.box, i, i + 1, .05, 1);
    } else if (st === 'finale') {                                   // 全員そろって
      mel(BANK.xyl, 12, .2, -.15, .07); mel(BANK.box, 0, .16, .15, .1); bass(0, 0, .32); bass(4, C[1] ? 0 : 7, .28); this._q(b, BANK.kick, t, 36, .2); this._q(b, BANK.kick, T(4), 36, .18); for (const i of [2, 6]) chord(BANK.pluck, i, 57, .09, .3, .06); for (let i = 1; i < 8; i += 2) { this._q(b, BANK.shake, T(i), 60, .045, .4, .02); tw(BANK.bell, i, i + n, .05, 0); }
    } else { pad(.05, 53, .12); if (!(n & 1)) for (let i = 0; i < 3; i++) this._q(b, BANK.box, T(i * 2), Ky + 12 + DEG[TUNE[[0, 5][n >> 1 & 1]][i]], .11, .1, .2); }                                  // ひと休み
    this.bar++; return 8 * e;
  }

  // ───── 毎フレーム
  step(s) {
    if (!this.ctx) return; const c = this.ctx;
    if (!this.offline) {
      if (c.state !== 'running') { if (++this.tick % 60 === 0) this._resume(); this.stall = 0; return; }
      if (c.currentTime === this.ct) { if (++this.stall > 90) { this.stall = 0; this.kick++; c.suspend().then(() => this._resume(), () => { }); } } else { this.ct = c.currentTime; this.stall = 0; this.kick = 0; }                // 「動いているのに進まない」不具合への備え
      if (!this.conv.buffer) this.conv.buffer = impulse(c.sampleRate);
    }
    const now = c.currentTime, V = this.V; let n = 0; for (let i = 0; i < ALL; i++) { const v = V[i]; if (v.src) { if (v.end <= now) { v.src.disconnect(); v.src = null; } else n++; } } if (n > this.stat.peak) this.stat.peak = n;     // 使い終えた音源を外す
    const ex = s ? clamp(Math.max(s.excite || 0, s.pouring ? .7 : 0), 0, 1) : 0; this.lay += (ex - this.lay) * .03;
    const dk = s && s.chaining ? .32 : MV; if (dk !== this.duck) { this.duck = dk; this.mBus.gain.setTargetAtTime(dk, now, dk < MV ? .08 : .5); this.mSend.gain.setTargetAtTime(dk, now, .3); }                                          // 連鎖の間は音楽が一歩下がる
    if (baked >= JOBS.length && now + AHEAD >= this.tBar) {
      if (this.cur !== this.want) { this.cur = this.want; this.bar = 0; } if (this.cur !== null && ARR[this.cur]) { if (this.tBar < now) this.tBar = now + .06; this.tBar += this._bar(this.tBar, this.cur); }
    }
    this._flush(now, AHEAD);
  }
}
export { bake };
