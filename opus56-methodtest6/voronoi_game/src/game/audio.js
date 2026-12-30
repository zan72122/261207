// 音：音声ファイルなし。波形を計算で作り（はじめに少しずつ）、WebAudio で鳴らす。
// 仕組み：音の材料は AudioBuffer に焼いておき、鳴らす時は「再生→音量→左右」の3部品だけ。だから軽く、始まりと終わりに段差が出ない。
// 効果音も音楽も同じ五音音階（D E F# A B）なので、いつ何が重なっても濁らない。
import { rng } from '../core/rng.js';

const SR = 44100, TAU = Math.PI * 2, MAXV = 20; // MAXV＋流しっぱなし4本（環境2・持続音2）＝最大24
const SCALE = [0, 2, 4, 7, 9], ROOT = 293.665; // D4
const semi = (k) => { const o = Math.floor(k / 5); return 12 * o + SCALE[k - 5 * o]; };
const hz = (s) => ROOT * 2 ** (s / 12);
const note = (k) => hz(semi(k));
// 段 p を音の高さへ。k0 から1段ずつ上がり、top に着いたら上の5音をくり返す（何段続いても耳に刺さらない）
const climb = (p, k0 = 0, top = 14) => { p = Math.max(0, Math.round(p) || 0); const n = top - k0; return p <= n ? k0 + p : top - 4 + ((p - n - 1) % 5); };
const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);

// ───────── 波形の部品 ─────────
const mkBuf = (ch, n, sr) => { try { return new AudioBuffer({ numberOfChannels: ch, length: n, sampleRate: sr }); } catch { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new C(1, 1, 44100).createBuffer(ch, n, sr); } };
const snd = (sec, ch = 1, sr = SR) => { const ab = mkBuf(ch, Math.ceil(sec * sr), sr); return { sr, ab, ch: Array.from({ length: ch }, (_, i) => ab.getChannelData(i)) }; }; // 焼いたらそのまま鳴らせる入れ物（写しを作らない）
const soft = (f) => 1 / (1 + (f / 5200) ** 2); // 高い倍音ほど弱く
// 減っていく正弦波（漸化式なので sin を毎回計算しない）
function mode(x, at, f, a, tau, att = 0.0015, sr = SR) {
  if (f > sr * 0.42) return;
  const w = (TAU * f) / sr, r = Math.exp(-1 / (tau * sr)), c = 2 * r * Math.cos(w), r2 = r * r, i0 = Math.round(at * sr), na = Math.max(1, att * sr);
  const n = Math.min(x.length - i0, Math.ceil(tau * sr * 8)); a *= soft(f);
  let y2 = 0, y1 = a * r * Math.sin(w);
  for (let i = 1; i < n; i++) { x[i0 + i] += i < na ? y1 * (0.5 - 0.5 * Math.cos((Math.PI * i) / na)) : y1; const y = c * y1 - r2 * y2; y2 = y1; y1 = y; }
}
// 帯をしぼった雑音のひと吹き（石のこすれ・粉・風）
function puff(x, at, f, q, a, tau, R, att = 0.0008, sr = SR) {
  const g = Math.tan((Math.PI * Math.min(f, sr * 0.4)) / sr), k = 1 / q, a1 = 1 / (1 + g * (g + k)), i0 = Math.round(at * sr), na = Math.max(1, att * sr), r = Math.exp(-1 / (tau * sr));
  const n = Math.min(x.length - i0, Math.ceil(na + tau * sr * 7)); let s1 = 0, s2 = 0, e = a * 2;
  for (let i = 0; i < n; i++) {
    const v0 = R() * 2 - 1, v1 = a1 * (s1 + g * (v0 - s2)), v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    if (i < na) x[i0 + i] += v1 * k * e * (0.5 - 0.5 * Math.cos((Math.PI * i) / na)); else { x[i0 + i] += v1 * k * e; e *= r; }
  }
}
// 高さが動く音（小鳥・水の泡）。fq(u) u=0..1、env(u)
function glide(x, at, dur, fq, env, a, sr = SR) {
  const i0 = Math.round(at * sr), n = Math.ceil(dur * sr), N = x.length; let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * fq(u)) / sr; const j = i0 + i; if (j >= N) break; x[j] += a * env(u) * Math.sin(ph); }
}
// 水の泡：だんだん高くなりながら消える。x2 があれば左右に振り分ける
function bubble(x, at, f, a, tau, rise, sr = SR, wrap = false, x2 = null, a2 = 0) {
  const n = Math.ceil(tau * 6 * sr), N = x.length, na = n / 28, r = Math.exp(-6 / n), w = (TAU * f) / sr, dw = (w * rise * 2) / n; let ph = 0, dp = w, e = 1, j = Math.round(at * sr);
  for (let i = 0; i < n; i++, j++) { if (j >= N) { if (!wrap) return; j -= N; } const v = Math.sin(ph) * e * (1 - i / n) * (i < na ? i / na : 1); x[j] += a * v; if (x2) x2[j] += a2 * v; ph += dp; dp += dw; e *= r; }
}
const hump = (u) => Math.sin(Math.PI * u) ** 2;
// 仕上げ：頭0.4ms・尻15ms をなめらかに0へ、最大振幅をそろえる
function finish(s, peak = 0.9) { const it = finishing(s, peak); let q; do q = it.next(); while (!q.done); return q.value; }
function* finishing(s, peak = 0.9) {
  let m = 1e-9; for (const x of s.ch) { for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } yield; }
  const g = peak / m, nh = 18, nt = Math.min(s.ch[0].length >> 2, Math.round(s.sr * 0.015));
  for (const x of s.ch) { const N = x.length; for (let i = 0; i < N; i++) x[i] *= g; for (let i = 0; i < nh; i++) x[i] *= i / nh; for (let i = 0; i < nt; i++) x[N - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / nt); yield; }
  return s;
}
// つなぎ目のない輪にする（尻を頭に重ねる）
function loopify(s, xf) {
  const n = Math.round(xf * s.sr), N = s.ch[0].length - n, o = snd(N / s.sr, s.ch.length, s.sr);
  s.ch.forEach((x, c) => { const y = o.ch[c]; y.set(x.subarray(0, y.length)); for (let i = 0; i < n; i++) { const u = (i / n) * Math.PI / 2; y[i] = x[i] * Math.sin(u) + x[y.length + i] * Math.cos(u); } });
  return o;
}

// ───────── 楽器（1音）─────────
const INST = {
  // 木琴：第2倍音を3倍に合わせた木の板＋やわらかいばちの当たり
  xylo(f) { const s = snd(1.05), x = s.ch[0], R = rng(f | 0), d = (587 / f) ** 0.4; mode(x, 0, f, 1, 0.19 * d, 0.002); mode(x, 0, f * 2.99, 0.36, 0.06 * d); mode(x, 0, f * 6.2, 0.16, 0.018); puff(x, 0, 1700, 0.8, 0.24, 0.004, R); return finish(s); },
  // カリンバ：わずかにずれた2本＋爪のはじき
  kal(f) { const s = snd(1.9), x = s.ch[0], R = rng(f | 0), d = (440 / f) ** 0.3; mode(x, 0, f, 1, 0.36 * d, 0.003); mode(x, 0, f * 1.0035, 0.3, 0.5 * d, 0.003); mode(x, 0, f * 2, 0.12, 0.16); mode(x, 0, f * 5.9, 0.08, 0.03); puff(x, 0, 520, 1, 0.12, 0.008, R, 0.002); return finish(s); },
  // 鉄琴
  glock(f) { const s = snd(2.1), x = s.ch[0], R = rng(f | 0), d = (1000 / f) ** 0.35; mode(x, 0, f, 1, 0.34 * d, 0.002); mode(x, 0, f * 1.0016, 0.32, 0.46 * d, 0.002); mode(x, 0, f * 2.756, 0.2, 0.11, 0.0015); mode(x, 0, f * 5.404, 0.08, 0.035); puff(x, 0, 2600, 0.9, 0.05, 0.003, R); return finish(s); },
  // 澄んだ鐘（濁る短3度の倍音は入れない）
  bell(f) { const s = snd(3), x = s.ch[0], d = (800 / f) ** 0.25; mode(x, 0, f, 1, 0.52 * d, 0.004); mode(x, 0, f * 1.0021, 0.45, 0.62 * d, 0.004); mode(x, 0, f * 2, 0.32, 0.4 * d, 0.003); mode(x, 0, f * 3.001, 0.17, 0.22, 0.002); mode(x, 0, f * 4.17, 0.09, 0.11, 0.002); mode(x, 0, f * 0.5, 0.1, 0.5, 0.008); return finish(s); },
};

// ───────── 焼いておく音 ─────────
const vary = (n, f) => ({ n, f });
const chirps = [
  [[0, 0.12, 3951, 3520, 90], [0.17, 0.13, 3951, 3400, 90]],
  [[0, 0.055, 3520, 3951, 0], [0.075, 0.055, 3520, 3700, 0], [0.15, 0.055, 3300, 3520, 0], [0.225, 0.09, 2960, 3300, 60]],
  [[0, 0.15, 2637, 3951, 0], [0.19, 0.09, 3520, 3520, 70]],
];
const ONE = {
  // 金のつちが石に当たる「コン」：石の短い響き＋小さな金の余韻
  tap: vary(3, (i, R) => { const s = snd(0.5), x = s.ch[0], f = [587, 622, 560][i]; mode(x, 0, f, 1, 0.042, 0.001); mode(x, 0, f * 2.42, 0.62, 0.022, 0.0008); mode(x, 0, f * 4.1, 0.3, 0.009, 0.0006); puff(x, 0, 1700, 0.8, 0.35, 0.004, R); mode(x, 0, 1174.7, 0.13, 0.09, 0.002); mode(x, 0, 1174.7 * 2.756, 0.05, 0.05, 0.002); return finish(s); }),
  // せんべいを割る「ぱきっ」：とても短い音が不ぞろいに続く
  crack: vary(4, (i, R) => { const s = snd(0.2), x = s.ch[0]; let t = 0; for (let j = 0; j < 8; j++) { const a = j ? 0.75 * Math.exp(-j * 0.28) * R.range(0.6, 1.2) : 1; puff(x, t, R.range(1400, 3300), 1.1, a, R.range(0.0022, 0.006), R, 0.0005); mode(x, t, R.range(850, 1700), a * 0.55, R.range(0.005, 0.011), 0.0006); t += R.range(0.004, 0.017); } return finish(s); }),
  // かけらが地面に当たる：乾いた木の実。明るい当たりと、やわらかい当たり
  clackH: vary(5, (i, R) => { const s = snd(0.13), x = s.ch[0], f = R.range(950, 1550); mode(x, 0, f, 1, 0.014, 0.0007); mode(x, 0, f * 1.73, 0.55, 0.009, 0.0006); mode(x, 0, f * 2.9, 0.25, 0.005, 0.0005); puff(x, 0, 2200, 0.8, 0.3, 0.003, R); return finish(s); }),
  clackS: vary(4, (i, R) => { const s = snd(0.13), x = s.ch[0], f = R.range(700, 1050); mode(x, 0, f, 1, 0.013, 0.0015); mode(x, 0, f * 1.6, 0.35, 0.009, 0.0015); puff(x, 0, 800, 0.7, 0.25, 0.006, R, 0.002); return finish(s); }),
  tink: vary(4, (i, R) => { const s = snd(0.12), x = s.ch[0], f = R.range(1900, 2700); mode(x, 0, f, 1, 0.013, 0.001); mode(x, 0, f * 1.62, 0.3, 0.007, 0.0008); puff(x, 0, 2600, 0.8, 0.18, 0.003, R); return finish(s); }),
  peck: vary(2, (i, R) => { const s = snd(0.42), x = s.ch[0]; [0, 0.115, 0.215].forEach((t, j) => { const f = 1180 * R.range(0.96, 1.05), a = [0.85, 1, 0.75][j]; mode(x, t, f, a, 0.012, 0.0008); mode(x, t, f * 1.9, a * 0.4, 0.007, 0.0008); puff(x, t, 1800, 0.8, a * 0.2, 0.003, R); }); return finish(s); }),
  chirp: vary(3, (i) => { const s = snd(0.42), x = s.ch[0]; for (const [t, d, f0, f1, tr] of chirps[i]) { const fq = (u) => f0 + (f1 - f0) * u + tr * Math.sin(TAU * 26 * u * d); glide(x, t, d, fq, hump, 1); glide(x, t, d, (u) => 2 * fq(u), hump, 0.06); } return finish(s); }),
  stepG: vary(3, (i, R) => { const s = snd(0.26), x = s.ch[0]; puff(x, 0, 520, 0.7, 1, 0.02, R, 0.006); puff(x, 0.05, 1100, 0.7, 0.45, 0.022, R, 0.012); puff(x, 0.03, 2600, 0.7, 0.12, 0.03, R, 0.02); return finish(s); }),
  stepW: vary(3, (i, R) => { const s = snd(0.34), x = s.ch[0]; puff(x, 0, 480, 0.7, 0.8, 0.022, R, 0.006); puff(x, 0.04, 1300, 0.6, 0.3, 0.03, R, 0.015); for (let j = 0; j < 3; j++) bubble(x, R.range(0.02, 0.12), R.range(480, 900), 0.35, 0.02, 0.4); return finish(s); }),
  stepC: vary(3, (i, R) => { const s = snd(0.26), x = s.ch[0]; puff(x, 0, 620, 0.8, 0.8, 0.014, R, 0.003); mode(x, 0, R.range(430, 520), 0.5, 0.022, 0.003); puff(x, 0.055, 1400, 0.7, 0.3, 0.012, R, 0.006); return finish(s); }),
  // 玉が転がる：小さな凹凸をこえる、ころころ
  roll: vary(3, (i, R) => { const s = snd(0.4), x = s.ch[0]; for (let t = 0.02; t < 0.33; t += R.range(0.036, 0.056)) { const a = hump(t / 0.36) * R.range(0.7, 1); mode(x, t, R.range(520, 760), a, 0.012, 0.003); mode(x, t, R.range(1100, 1400), a * 0.3, 0.007, 0.002); } puff(x, 0.01, 480, 0.8, 0.3, 0.08, R, 0.12); return finish(s); }),
  splash: vary(3, (i, R) => { const s = snd(0.8, 2); for (const x of s.ch) { puff(x, 0, 1300, 0.6, 0.35, 0.09, R, 0.02); puff(x, 0.03, 2600, 0.7, 0.1, 0.12, R, 0.04); } for (let j = 0; j < 16; j++) { const t = 0.01 + 0.42 * R() ** 1.6, f = R.range(420, 1500), a = R.range(0.25, 0.8) * (1 - t), q = R(); bubble(s.ch[0], t, f, a * (1 - q * 0.7), 0.028, 0.45, SR, false, s.ch[1], a * (0.3 + q * 0.7)); } return finish(s); }),
  drip: vary(2, (i) => { const s = snd(0.45), x = s.ch[0]; bubble(x, 0, 1174.7, 1, 0.03, 0.18); bubble(x, 0.085, 1760, 0.35, 0.022, 0.15); if (i) bubble(x, 0.16, 1480, 0.18, 0.02, 0.15); return finish(s); }),
  // 花がひらく：ぽわん
  puffy: vary(1, () => { const s = snd(0.7), x = s.ch[0]; glide(x, 0, 0.6, (u) => ROOT * 2 * (1 - 0.12 * Math.exp(-u * 14)), (u) => Math.min(1, u * 16) ** 2 * Math.exp(-u * 5) * (1 - u), 1); glide(x, 0, 0.5, (u) => ROOT * 4 * (1 - 0.12 * Math.exp(-u * 14)), (u) => Math.min(1, u * 12) ** 2 * Math.exp(-u * 7) * (1 - u), 0.22); return finish(s); }),
};

export function createAudio(opts = {}) {
  const R = rng(opts.seed || 20261230), lib = new Map(), stats = { bakes: {}, maxVoices: 0, dropped: 0, lost: {}, stolen: 0, slow: 0 };
  const clock = () => performance.now(), half = new Map();
  // 焼いた音をしまう棚。なければその場で作る。長い音は function* で書き、裏で1歩ずつ焼く（1コマを止めない）
  const put = (key, s, ms) => { if (s.ch) s.ch = null; lib.set(key, s); stats.bakes[key] = (stats.bakes[key] || 0) + ms; return s; };
  function get(key, make) { const s = lib.get(key); if (s) return s; const t = clock(); return put(key, make(), clock() - t); }
  function full(key, gen) { const s = lib.get(key); if (s) return s; const t = clock(), it = half.get(key) || gen(); half.delete(key); let q; do q = it.next(); while (!q.done); return put(key, q.value, clock() - t); }
  function part(key, gen) { if (lib.has(key)) return true; let it = half.get(key); if (!it) half.set(key, (it = gen())); const t = clock(), q = it.next(), ms = clock() - t; if (q.done) { half.delete(key); put(key, q.value, ms); return true; } stats.bakes[key] = (stats.bakes[key] || 0) + ms; return false; }
  // 楽器は4半音ごとに焼き、間は再生の速さで合わせる
  const tone = (inst, k) => { const s = semi(k), z = Math.round(s / 4) * 4; return { s: get(inst + z, () => INST[inst](hz(z))), rate: 2 ** ((s - z) / 12) }; };
  const one = (name, i) => { const d = ONE[name]; if (i === undefined) i = R.int(d.n); return get(name + '#' + i, () => d.f(i, rng(name.length * 131 + name.charCodeAt(0) * 17 + i * 7 + 1))); };
  // 組み合わせた長い音：楽器の音を左右の波形に重ねる
  function lay(s, inst, k, at, a, pan = 0) {
    const { s: q, rate } = tone(inst, k), x = q.ab.getChannelData(0), L = s.ch[0], Rr = s.ch[1], i0 = Math.round(at * SR), n = Math.min(L.length - i0, Math.floor((x.length - 1) / rate)), th = ((pan + 1) * Math.PI) / 4, gl = a * Math.cos(th) * 1.414, gr = a * Math.sin(th) * 1.414;
    for (let i = 0, p = 0; i < n; i++, p += rate) { const j = p | 0, v = x[j] + (x[j + 1] - x[j]) * (p - j); L[i0 + i] += v * gl; Rr[i0 + i] += v * gr; }
  }
  // ゆっくりふくらむ和音（漸化式の正弦波。音量は64標本ごとに直線でつなぐ）
  const E = 64;
  function* swell(s, ks, at, dur, a) {
    const i0 = Math.round(at * SR), n = Math.min(s.ch[0].length - i0, Math.round(dur * SR)) & -E, env = (i) => hump(Math.min(1, i / n) ** 0.8) * (a / ks.length);
    for (const [m, k] of ks.entries()) for (const c of [0, 1]) {
      const x = s.ch[c], w = (TAU * note(k) * (1 + (c ? 0.0008 : -0.0008) * (m + 1))) / SR, cc = 2 * Math.cos(w); let y2 = Math.sin(-w), y1 = 0, e = 0;
      for (let i = 0; i < n; i += E) { const d = (env(i + E) - e) / E; for (let j = i0 + i, q = j + E; j < q; j++) { x[j] += y1 * e; e += d; const y = cc * y1 - y2; y2 = y1; y1 = y; } }
      yield;
    }
  }
  const BIG = {
    // 岩がひらく：木琴のかけ上がり＋明るい粉。低い音は入れない
    *burst(p) {
      const s = snd(1.5, 2), k0 = 5 + p, r = rng(500 + p);
      for (const x of s.ch) { mode(x, 0, note(k0 - 2), 0.75, 0.05, 0.002); puff(x, 0, 1200, 0.8, 0.5, 0.012, r, 0.002); puff(x, 0.02, 3000, 0.7, 0.34, 0.15, r, 0.05); puff(x, 0.05, 4700, 0.8, 0.26, 0.2, r, 0.09); } yield;
      for (let i = 0; i < 6; i++) lay(s, 'xylo', k0 + i, 0.012 + i * 0.043, 0.66 - i * 0.02, -0.55 + i * 0.2); yield;
      lay(s, 'glock', k0 + 7, 0.275, 0.36, 0.1); lay(s, 'glock', k0 + 4, 0.275, 0.24, -0.2); yield;
      for (let i = 0; i < 12; i++) lay(s, 'glock', 11 + r.int(5), 0.2 + 0.62 * r(), 0.1 * r.range(0.5, 1), r.range(-0.9, 0.9)); yield;
      return finish(s);
    },
    *fly(p) { const s = snd(1.3, 2); for (let i = 0; i < 7; i++) lay(s, 'glock', 6 + p + i, i * 0.062, 0.3 + 0.7 * hump((i + 1) / 9), -0.5 + i * 0.16); for (const x of s.ch) puff(x, 0, 3600, 0.9, 0.05, 0.16, rng(p + 9), 0.22); return finish(s); },
    *gate() {
      const s = snd(3.8, 2), ks = [0, 2, 3, 5, 7, 8, 10, 12, 13]; ks.forEach((k, i) => lay(s, 'kal', k, 0.05 + i * 0.15, 0.5 - i * 0.02, (i % 2 ? 1 : -1) * 0.07 * i)); yield;
      yield* swell(s, [0, 3, 5, 7], 0, 3.6, 0.8); [5, 8, 10, 12].forEach((k, i) => lay(s, 'bell', k, 1.45 + i * 0.03, 0.34, -0.45 + i * 0.3)); yield; return finish(s);
    },
    *clear() {
      const s = snd(3.6, 2); [[5, 0], [7, 0.17], [8, 0.34], [10, 0.6], [8, 0.86], [12, 1.12]].forEach(([k, t], i) => { lay(s, 'xylo', k, t, 0.6, i % 2 ? 0.3 : -0.3); lay(s, 'glock', k, t, 0.34, i % 2 ? -0.2 : 0.2); }); yield;
      [0, 3, 5, 7, 10].forEach((k, i) => lay(s, 'bell', k, 1.12 + i * 0.035, 0.3, -0.5 + i * 0.25)); yield* swell(s, [0, 3, 5], 0.8, 2.7, 0.45); return finish(s);
    },
    // ほらあなの水晶が、手前から奥へ順に目をさます
    *finale() {
      const s = snd(8.4, 2), r = rng(77); let t = 0.05, i = 0; yield* swell(s, [-5], 0, 8.2, 0.08); yield* swell(s, [-2, 0, 3], 0, 8.2, 0.55); yield* swell(s, [5, 7, 8], 2.4, 5.8, 0.42);
      const path = [0, 3, 5, 2, 7, 5, 8, 10, 7, 12, 8, 13, 10, 12, 15, 13, 10, 14, 12, 15];
      while (t < 6) { const u = t / 6, k = path[i % path.length] > 14 ? 12 : path[Math.min(i, path.length - 1 - (i % 5))]; lay(s, u < 0.55 ? 'bell' : i % 3 ? 'glock' : 'bell', k, t, 0.5 - 0.3 * u, Math.sin(i * 2.4) * (0.25 + 0.6 * u)); if (u > 0.3) lay(s, 'glock', 10 + r.int(5), t + 0.05, 0.1, r.range(-0.9, 0.9)); t += 0.42 - 0.27 * u; i++; yield; }
      [0, 3, 5, 8, 10, 12].forEach((k, j) => lay(s, 'bell', k, 6.05 + j * 0.05, 0.3, -0.6 + j * 0.24)); yield; return yield* finishing(s);
    },
    // ── 流しっぱなしの音（低い標本化で焼いて軽く）──
    *wind() { const sr = 22050, s = snd(9.6, 1, sr), x = s.ch[0], r = rng(31); puff(x, 0, 330, 0.6, 1, 1e3, r, 0.001, sr); yield; const y = new Float32Array(x.length); puff(y, 0, 850, 0.9, 0.5, 1e3, r, 0.001, sr); yield; for (let i = 0; i < x.length; i++) { const u = (TAU * i) / (9 * sr), g = 0.55 + 0.25 * Math.sin(u) + 0.2 * Math.sin(2 * u + 1); x[i] = (x[i] + y[i] * g) * g; } yield; return norm(loopify(s, 0.6)); },
    *stream() {
      const sr = 22050, q = snd(7.5, 1, sr), r = rng(41); puff(q.ch[0], 0, 900, 0.5, 0.35, 1e3, r, 0.001, sr); yield; puff(q.ch[0], 0, 2300, 0.7, 0.16, 1e3, r, 0.001, sr); yield; const s = loopify(q, 0.5);
      for (let i = 0; i < 230; i++) { bubble(s.ch[0], r() * 6.99, 380 * 2 ** (r() * 2.1), 0.5 * r() ** 2 + 0.06, r.range(0.012, 0.03), r.range(0.2, 0.5), sr, true); if (i % 24 === 23) yield; } return norm(s);
    },
  };
  function norm(s) { let e = 0; for (const x of s.ch) for (let i = 0; i < x.length; i++) e += x[i] * x[i]; const g = 0.1 / Math.sqrt(e / (s.ch.length * s.ch[0].length)); for (const x of s.ch) for (let i = 0; i < x.length; i++) x[i] = Math.max(-0.98, Math.min(0.98, x[i] * g)); return s; } // 平均の強さ0.1
  // 柔らかい持続音：6秒でぴったり一回りする正弦波の重なり
  function* pad(ks) {
    const sr = 16000, T = 6, s = snd(T, 2, sr), N = s.ch[0].length, r = rng(ks[0] * 7 + ks[3] + 99);
    for (const [c, x] of s.ch.entries()) for (const k of ks) {
      for (const [h, a] of [[1, 1], [2, 0.22], [3, 0.07]]) {
        const f = (Math.round(note(k) * h * T) + (c ? 1 : -1) * h) / T, w = (TAU * f) / sr, cc = 2 * Math.cos(w), ph = r() * TAU, am = (TAU * (1 + r.int(2))) / N, ap = r() * TAU, lo = f < 170 ? 0.45 : 1, env = (i) => lo * a * (0.7 + 0.3 * Math.sin(am * i + ap)); let y2 = Math.sin(ph - w), y1 = Math.sin(ph), e = env(0);
        for (let i = 0; i < N; i += E) { const d = (env(i + E) - e) / E; for (let j = i; j < i + E; j++) { x[j] += y1 * e; e += d; const y = cc * y1 - y2; y2 = y1; y1 = y; } }
      }
      yield;
    }
    return norm(s);
  }
  const big = (name, p = 0) => full(name + ':' + p, () => BIG[name](p)), bigJob = (name, p = 0) => jobs.push(() => part(name + ':' + p, () => BIG[name](p)));
  const padOf = (c) => full('pad' + c, () => pad(CH[c].pad));

  // ───────── 音の道すじ ─────────
  let ctx = null, G = null, stage = 'valley', muted = false, unlockAt = -1e9, lastCT = -1, lastCTAt = 0, bound = false;
  const voices = []; let jobs = [];
  const gain = (v, ...to) => { const g = ctx.createGain(); g.gain.value = v; to.forEach((n) => n && g.connect(n)); return g; };
  function build() {
    G = {}; G.out = gain(muted ? 0 : 1, ctx.destination);
    // 天井：ここから先は絶対に 0.94 を超えない（なめらかに丸める）
    const N = 8193, c = new Float32Array(N), lim = ctx.createWaveShaper(); for (let i = 0; i < N; i++) { const x = ((i / (N - 1)) * 2 - 1) * 4, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34)); }
    lim.curve = c; lim.connect(G.out);
    const trim = gain(0.25 * 0.78, lim), comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.25; comp.connect(trim);
    const shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 5500; shelf.gain.value = -4; shelf.connect(comp);
    G.pre = gain(1, shelf); G.rev = gain(1); // 残響の入口
    const bus = (v, send) => gain(v, G.pre, gain(send, G.rev));
    G.dry = bus(1, 0.06); G.mid = bus(1, 0.22); G.wet = bus(1, 0.6);
    G.duck = gain(1, G.pre, gain(0.4, G.rev)); G.music = gain(0.62, G.duck); G.amb = gain(1, G.pre, gain(0.1, G.rev)); G.far = gain(1, gain(0.35, G.pre), G.rev);
    G.convs = []; G.loops = []; G.pads = []; G.live = null; mus.next = 0;
  }
  const IRS = { valley: [1.0, 0.16, 0.012, 3200, 0.5], waterside: [1.3, 0.22, 0.016, 3600, 0.55], cave: [2.8, 0.52, 0.028, 3000, 0.8] };
  // 自作の残響：左右ばらばらの細かい反射が、後ろほど丸く小さくなる
  function impulse(id) {
    const [len, tau, pre, fc] = IRS[id], sr = ctx.sampleRate, n = Math.ceil(len * sr), b = ctx.createBuffer(2, n, sr), i0 = Math.round(pre * sr), r = rng(id.length * 11); let e = 0; const xs = [b.getChannelData(0), b.getChannelData(1)];
    for (const x of xs) { let lp = 0, lp2 = 0, hp = 0, en = 1, a = 0; const re = Math.exp(-1 / (tau * sr)), na = 0.006 * sr, nz = 0.1 * sr; for (let i = i0; i < n; i++, en *= re) { if (((i - i0) & 63) === 0) a = 1 - Math.exp((-TAU * fc * (0.35 + 0.65 * en)) / sr); lp += a * (r() * 2 - 1 - lp); lp2 += a * (lp - lp2); hp += 0.02 * (lp2 - hp); const v = (lp2 - hp) * en * Math.min(1, (i - i0 + 1) / na, (n - i) / nz); x[i] = v; e += v * v; } }
    const g = Math.sqrt(2 / e); for (const x of xs) for (let i = 0; i < n; i++) x[i] *= g; return b;
  }

  // ───────── 発音（同時に鳴る数の管理）─────────
  function free(v) { v.src.disconnect(); v.g.disconnect(); if (v.pn) v.pn.disconnect(); }
  function sweep(t) { let j = 0; for (let i = 0; i < voices.length; i++) { const v = voices[i]; if (v.end <= t) free(v); else voices[j++] = v; } voices.length = j; }
  function hush(b, t) { voices.splice(voices.indexOf(b), 1); b.g.gain.setTargetAtTime(0, t, 0.012); try { b.src.stop(t + 0.07); } catch {} b.src.onended = () => free(b); }
  const drop = (tag) => { stats.dropped++; stats.lost[tag] = (stats.lost[tag] || 0) + 1; };
  function voice(tag, pri, s, rate, g, pan, bus, at = 0) {
    if (g < 0.0008) return; const t = ctx.currentTime; if (voices.length >= MAXV) sweep(t);
    if (voices.length >= MAXV) { // 満員：大事でない古い音をそっと消して席をあける。なければ鳴らさない
      let b = null; for (const v of voices) if ((v.pri <= pri || pri >= 2) && (!b || v.pri < b.pri || (v.pri === b.pri && v.end < b.end))) b = v;
      if (!b) { drop(tag); return; }
      stats.stolen++; hush(b, t);
    }
    const src = ctx.createBufferSource(); src.buffer = s.ab; src.playbackRate.value = rate; const gn = ctx.createGain(); gn.gain.value = g; src.connect(gn); let pn = null;
    if (Math.abs(pan) > 0.02) { pn = ctx.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, pan)); gn.connect(pn); pn.connect(bus); } else gn.connect(bus);
    const t0 = t + at; src.start(at ? t0 : 0); voices.push({ tag, pri, src, g: gn, pn, end: t0 + s.ab.duration / rate + 0.05 });
    if (voices.length > stats.maxVoices) stats.maxVoices = voices.length;
  }
  const lvl = (k) => Math.min(1.15, (880 / note(k)) ** 0.3); // 高い音ほど控えめ
  const inst = (tag, pri, name, k, g, pan, bus, at) => { const q = tone(name, k); voice(tag, pri, q.s, q.rate, g * lvl(k), pan, bus, at); };
  const jit = (a) => 1 + a * (R() * 2 - 1);
  const duck = (sec, to = 0.35) => { const g = G.duck.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.15); g.setTargetAtTime(1, t + sec, 0.9); };

  // 名前 → [最短の間隔(秒), 同時に鳴ってよい数, 鳴らし方(v,p,pan,at), 多すぎたら間引くか]。名前に ~ の付く音は飾りなので数えない
  const SFX = {
    tap: [0.04, 3, (v, p, x, a) => voice('tap', 3, one('tap'), jit(0.02), 0.62 * v, x, G.dry, a)],
    crack: [0.03, 4, (v, p, x, a) => { voice('crack', 3, one('crack'), jit(0.08), 0.6 * v, x, G.dry, a); inst('crack~', 2, 'glock', 10 + (p % 5), 0.1 * v, x, G.mid, a + 0.045); }],
    burst: [0.05, 3, (v, p, x, a) => voice('burst', 3, big('burst', Math.round(p) % 5), 1, 0.52 * v, x, G.mid, a)],
    clack: [0.02, 6, (v, p, x, a) => voice('clack', 1, one(v > 0.45 ? 'clackH' : 'clackS'), jit(0.16), 0.38 * v ** 1.2 * (1 - 0.08 * count('clack')), x, G.dry, a), 1],
    tink: [0.028, 4, (v, p, x, a) => voice('tink', 1, one('tink'), jit(0.14), 0.21 * v, x, G.dry, a), 1],
    gem: [0.03, 4, (v, p, x, a) => { const k = climb(p, 7, 14); inst('gem', 3, 'glock', k, 0.3 * v, x, G.mid, a); inst('gem~', 3, 'glock', k + 2, 0.32 * v, x, G.mid, a + 0.085); }],
    gemFly: [0.05, 3, (v, p, x, a) => voice('gemFly', 2, big('fly', Math.round(p) % 5), 1, 0.17 * v, x, G.mid, a)],
    gemSet: [0.03, 5, (v, p, x, a) => { const k = climb(p, 5, 14); inst('gemSet', 3, 'bell', k, 0.32 * v, x, G.wet, a); inst('gemSet~', 2, 'glock', Math.min(17, k + 5), 0.07 * v, x, G.wet, a + 0.012); }],
    tile: [0.025, 7, (v, p, x, a) => inst('tile', 2, 'xylo', climb(p, 3), 0.36 * v, x, G.mid, a)],
    flower: [0.04, 6, (v, p, x, a) => { const k = Math.round(p) % 5; voice('flower', 2, one('puffy', 0), 2 ** (SCALE[k] / 12), 0.2 * v, x, G.mid, a); inst('flower~', 1, 'glock', 10 + ((k + 2) % 5), 0.05 * v, x, G.mid, a + 0.11); }],
    chain: [0.05, 4, (v, p, x, a) => {
      const k = climb(p, 3), n = Math.round(p) || 0; inst('chain', 3, 'xylo', k, 0.36 * v, x, G.mid, a); inst('chain~', 3, 'glock', k, 0.2 * v, x, G.mid, a);
      if (n >= 3) { inst('chain~', 2, 'bell', k - 3, 0.17 * v, x - 0.3, G.wet, a); inst('chain~', 2, 'glock', k + 2, 0.15 * v, x + 0.3, G.wet, a + 0.07); inst('chain~', 2, 'glock', Math.min(17, k + 4), 0.12 * v, x - 0.2, G.wet, a + 0.14); }
    }],
    roll: [0.13, 2, (v, p, x, a) => voice('roll', 1, one('roll'), jit(0.1), 0.17 * v, x, G.dry, a), 1],
    splash: [0.09, 2, (v, p, x, a) => voice('splash', 2, one('splash'), jit(0.1), 0.24 * v, x, G.mid, a)],
    step: [0.12, 2, (v, p, x, a) => voice('step', 1, one({ valley: 'stepG', waterside: 'stepW', cave: 'stepC' }[stage]), jit(0.08), 0.12 * v, x, G.dry, a), 1],
    birdChirp: [0.12, 3, (v, p, x, a) => voice('birdChirp', 2, one('chirp', p ? Math.round(p) % 3 : undefined), jit(0.03) * 0.92, 0.1 * v, x, G.mid, a)],
    birdPeck: [0.1, 2, (v, p, x, a) => voice('birdPeck', 2, one('peck'), jit(0.04), 0.2 * v, x, G.dry, a)],
    gateOpen: [1, 1, (v, p, x, a) => { duck(3); voice('gateOpen', 4, big('gate'), 1, 0.46 * v, 0, G.wet, a); }],
    stageClear: [1, 1, (v, p, x, a) => { duck(2.8); voice('stageClear', 4, big('clear'), 1, 0.5 * v, 0, G.mid, a); }],
    finale: [2, 1, (v, p, x, a) => { duck(7.5, 0.2); voice('finale', 4, big('finale'), 1, 0.55 * v, 0, G.wet, a); }],
  };
  const last = {}; const count = (tag) => { let n = 0; for (const v of voices) if (v.tag === tag) n++; return n; };
  const alive = () => ctx && G && (opts.ctx || ctx.state === 'running' || clock() - unlockAt < 500);
  function play(name, { v = 1, p = 0, pan = 0 } = {}) {
    const d = SFX[name]; if (!d || muted || !alive()) return; const t = ctx.currentTime; v = clamp01(v); if (v < 0.02) return; pan = Math.max(-1, Math.min(1, pan || 0)) * 0.8;
    // 同じ瞬間に来た音は少しずつずらして「からから」と聞かせ、多すぎる分は捨てる
    let at = 0; const l = last[name] ?? -9; if (t < l + d[0]) { at = l + d[0] * (0.7 + 0.8 * R()) - t; if (at < 0) at = 0; if (at > 0.1) return drop(name); }
    if (voices.length) sweep(t);
    if (count(name) >= d[1]) { if (d[3]) return drop(name); hush(voices.find((q) => q.tag === name), t); } // かけらの音は間引く。大事な音は、いちばん古い同じ音と入れかわる
    last[name] = t + at; d[2](v, p || 0, pan, at);
  }

  // ───────── 静かな音楽（その場で作る。急がない）─────────
  const CH = { D: { r: 0, t: [0, 2, 3, 5, 7, 8, 10], pad: [-5, -2, 0, 2] }, B: { r: -1, t: [-1, 2, 4, 5, 7, 9, 10], pad: [-6, -3, 0, 4] }, A: { r: -2, t: [-2, 1, 3, 4, 6, 8, 9], pad: [-7, -4, -1, 1] }, O: { r: 0, t: [0, 3, 5, 6, 8, 10, 11], pad: [-5, -2, 1, 3] } };
  const SONG = {
    valley: { step: 0.47, prog: 'DBDA', pad: 0.2 },
    waterside: { step: 0.4, prog: 'BDAD', pad: 0.18 },
    cave: { step: 0.62, prog: 'ODOB', pad: 0.24 },
  };
  const RHY = ['x..x..x.x.......', 'x...x.x.x.......', 'x..x.x..x...x...', 'x.....x.x..x....'];
  const mus = { next: 0, i: 0, phrase: 0, motifs: [] };
  const near = (k, t) => t.reduce((b, q) => (Math.abs(q - k) < Math.abs(b - k) ? q : b), t[0]);
  const motif = () => { const m = [], y = R.pick(RHY); let k = 5 + R.int(4); for (const c of y) { if (c === 'x') { m.push(k); k = Math.max(3, Math.min(10, k + R.pick([-2, -1, -1, 1, 1, 2]))); } else m.push(null); } return m; };
  const mn = (name, k, g, pan, at) => { if (count('m') < 7) inst('m', 0, name, k, g, pan, G.music, Math.max(0, at + 0.012 * R())); };
  function padTo(c) {
    const s = padOf(c), t = ctx.currentTime; for (const q of G.pads) if (!q.off) { q.off = t + 7; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, 1.3); q.src.stop(t + 7.5); }
    while (G.pads.length > 1) { const q = G.pads.shift(); q.g.gain.setTargetAtTime(0, t, 0.02); try { q.src.stop(t + 0.15); } catch {} } // 持続音は多くても2本
    const src = ctx.createBufferSource(); src.buffer = s.ab; src.loop = true; const g = gain(0, G.music); g.gain.setTargetAtTime(SONG[stage].pad, t, 1.6); src.connect(g); src.start(0, R() * 5); src.onended = () => { src.disconnect(); g.disconnect(); }; G.pads.push({ src, g });
  }
  function stepMusic(at) {
    const S = SONG[stage], i = mus.i, c = S.prog[mus.phrase % 4], C = CH[c];
    if (i === 0) { padTo(c); if (mus.phrase % 4 === 0) { mus.motifs[0] = mus.motifs[0] && R() < 0.5 ? mus.motifs[0] : motif(); mus.motifs[1] = motif(); } }
    if (stage === 'valley') {
      const m = mus.motifs[[0, 1, 0, 2][mus.phrase % 4]]; // A B A 休み
      if (i === 0) mn('kal', C.r, 0.11, -0.15, at); if (i === 8) mn('kal', C.r + 3, 0.07, 0.15, at);
      if (m && m[i] != null) mn('kal', i === 0 || i === 8 ? near(m[i], C.t) : m[i], 0.125 * jit(0.2), 0.1, at);
      if (i >= 11 && i % 2 && R() < 0.45) mn('xylo', near(8 + R.int(3), C.t), 0.045, 0.45, at); if (!m && (i === 4 || i === 10) && R() < 0.7) mn('xylo', near(6 + R.int(4), C.t), 0.06, -0.4, at);
    } else if (stage === 'waterside') {
      const w = [0, 1, 2, 3, 4, 3, 2, 1][i % 8]; if (i === 0) mn('kal', C.r, 0.1, 0, at);
      if (R() < (mus.phrase % 4 === 3 ? 0.35 : 0.68)) mn('kal', C.t[w + (i > 7 ? 1 : 0)], 0.085 * jit(0.3), -0.35 + 0.17 * w, at); if ((i === 6 || i === 14) && R() < 0.6) mn('glock', near(9 + R.int(5), C.t), 0.035, 0.4, at);
    } else {
      if (i === 0) mn('bell', C.r, 0.09, 0, at);
      if (i % 2 === 0 && R() < 0.42) { const k = near(5 + R.int(8), C.t), x = R.range(-0.6, 0.6), n = R() < 0.6 ? 'bell' : 'kal'; mn(n, k, 0.075, x, at); mn(n, k, 0.034, -x, at + 0.465); }
    }
    mus.i = (i + 1) % 16; if (!mus.i) mus.phrase++;
  }

  // ───────── 環境の音 ─────────
  let ambNext = 0;
  function enter() { // いまの段階の環境音と残響へ、ゆっくり入れかえる
    const t = ctx.currentTime; G.live = stage;
    for (const c of G.convs) { c.g.gain.setTargetAtTime(0, t, 0.5); c.off ??= t + 5; } for (const l of G.loops) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, 0.5); l.src.stop(t + 3.5); } G.loops = [];
    const conv = ctx.createConvolver(); conv.normalize = false; conv.buffer = get('ir' + stage + ctx.sampleRate, () => ({ ab: impulse(stage) })).ab; const g = gain(0, G.pre); g.gain.setTargetAtTime(IRS[stage][4], t, 0.3); G.rev.connect(conv); conv.connect(g); G.convs.push({ conv, g });
    const L = { valley: ['wind', 0.13], waterside: ['stream', 0.15], cave: null }[stage];
    if (L && opts.amb !== false) for (const x of [-1, 1]) { const src = ctx.createBufferSource(), b = big(L[0]), pn = ctx.createStereoPanner(), lg = gain(0, pn); pn.pan.value = x * 0.7; pn.connect(G.amb); src.buffer = b.ab; src.loop = true; src.playbackRate.value = x < 0 ? 1 : 0.94; src.connect(lg); src.start(0, x < 0 ? 0 : 3.3); lg.gain.setTargetAtTime(L[1], t, 1.5); src.onended = () => { src.disconnect(); lg.disconnect(); pn.disconnect(); }; G.loops.push({ src, g: lg }); }
    mus.i = 0; mus.phrase = 0; mus.next = t + 1.2; ambNext = t + 3;
  }
  function ambient(t) {
    if (t < ambNext) return;
    if (stage === 'valley') { voice('amb', 0, one('chirp'), R.range(0.72, 0.85), R.range(0.012, 0.026), R.range(-0.8, 0.8), G.far); ambNext = t + R.range(5, 13); }
    else if (stage === 'cave') { voice('amb', 0, one('drip'), 2 ** (R.pick([-5, 0, 2, 4, -3]) / 12), R.range(0.035, 0.09), R.range(-0.8, 0.8), G.far); ambNext = t + R.range(1.6, 5); }
    else { voice('amb', 0, one('drip'), 2 ** (R.pick([-12, -8, -5, -10]) / 12), R.range(0.015, 0.035), R.range(-0.7, 0.7), G.mid); ambNext = t + R.range(2.5, 7); }
  }

  // ───────── 焼く順番（よく使う物から、1コマに少しずつ）─────────
  const all = (name) => { for (let i = 0; i < ONE[name].n; i++) jobs.push(() => one(name, i)); };
  const ks = (name, a, b) => { const z = new Set(); for (let k = a; k <= b; k++) { const q = Math.round(semi(k) / 4) * 4; if (!z.has(q)) { z.add(q); jobs.push(() => tone(name, k)); } } };
  const LOOP = { valley: 'wind', waterside: 'stream' }, chords = (id) => [...new Set(SONG[id].prog)];
  const stageJobs = (id) => { if (LOOP[id]) bigJob(LOOP[id]); for (const c of chords(id)) jobs.push(() => part('pad' + c, () => pad(CH[c].pad))); };
  const ready = () => !jobs.length || ((!LOOP[stage] || lib.has(LOOP[stage] + ':0')) && chords(stage).every((c) => lib.has('pad' + c)));
  ['tap', 'crack', 'clackH', 'clackS', 'tink', 'stepG'].forEach(all); ks('xylo', 3, 14); ks('glock', 3, 17); for (let p = 0; p < 5; p++) { bigJob('burst', p); bigJob('fly', p); }
  stageJobs('valley'); ['peck', 'chirp', 'roll', 'puffy'].forEach(all); ks('bell', 0, 14); ks('kal', -2, 13); bigJob('gate'); bigJob('clear'); all('splash');
  function setStage(id) {
    if (!SONG[id]) return; stage = id; const old = jobs; jobs = []; stageJobs(id);
    if (id !== 'valley') { all({ waterside: 'stepW', cave: 'stepC' }[id]); all('drip'); if (id === 'waterside') all('splash'); if (id === 'cave') bigJob('finale'); } jobs.push(...old);
  }

  // ───────── iPad の解錠と復帰 ─────────
  function wake() { if (!ctx || opts.ctx || document.hidden) return; if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); }
  function open() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC({ latencyHint: 'interactive' }); for (const v of voices.splice(0)) v.end = 0; for (const k in last) delete last[k]; build(); lastCT = -1;
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); return true; // 無音を一つ鳴らすのが iOS の解錠の合図
  }
  const stuck = () => ctx.state === 'running' && lastCTAt && ctx.currentTime === lastCT && clock() - lastCTAt > 1500;
  function unlock() {
    try {
      unlockAt = clock(); if (opts.ctx) { if (!ctx) { ctx = opts.ctx; build(); } return; }
      // 時計が止まったまま動かない（電話や他アプリのあとの iOS の癖）→ 作り直す
      if (ctx && (ctx.state === 'closed' || stuck())) { try { ctx.close(); } catch {} ctx = null; G = null; }
      if (!ctx && !open()) return; wake();
      if (!bound) { bound = true; const again = () => { if (ctx && (ctx.state !== 'running' || stuck())) unlock(); }; for (const e of ['touchend', 'pointerup', 'click']) window.addEventListener(e, again, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) ctx && ctx.state === 'running' && ctx.suspend().catch(() => {}); else { lastCTAt = 0; wake(); } }); window.addEventListener('pageshow', wake); }
    } catch { /* 音が出せなくても遊びは止めない */ }
  }
  function setMuted(b) { muted = !!b; if (G) { const g = G.out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(muted ? 0 : 1, t, 0.06); } }

  function bake() { const t0 = clock(); do { const t = clock(), j = jobs[0]; if (j() !== false && jobs[0] === j) jobs.shift(); const ms = clock() - t; if (ms > stats.slow) { stats.slow = ms; stats.slowKey = [...lib.keys()].pop(); } } while (jobs.length && clock() - t0 < 1.5); }
  function update() {
    if (jobs.length) bake();
    if (!ctx || !G || (!opts.ctx && ctx.state !== 'running')) return; const t = ctx.currentTime;
    if (t !== lastCT) { lastCT = t; lastCTAt = clock(); }
    if (voices.length) sweep(t); if (muted) return;
    if (G.live !== stage) { if (!ready()) return; enter(); }
    if (G.convs.length > 1 && G.convs[0].off && t > G.convs[0].off) { const c = G.convs.shift(); G.rev.disconnect(c.conv); c.conv.disconnect(); c.g.disconnect(); }
    if (opts.amb !== false) ambient(t);
    if (opts.music !== false) { if (mus.next < t - 0.3) mus.next = t + 0.1; while (mus.next < t + 0.25) { stepMusic(Math.max(0, mus.next - t)); mus.next += SONG[stage].step; } }
  }
  // 音の不具合で遊びを止めない（最初の1回だけ知らせる）
  let told = false; const safe = (f) => (...a) => { try { return f(...a); } catch (e) { if (!told) { told = true; console.warn('音：', e); } } };
  const warm = () => { while (jobs.length) bake(); };
  return { unlock, play: safe(play), setStage: safe(setStage), update: safe(update), setMuted: safe(setMuted), debug: { stats, lib, voices, warm, names: Object.keys(SFX), get jobs() { return jobs.length; }, get ctx() { return ctx; }, get loops() { return G ? G.loops.length + G.pads.length : 0; } } };
}
