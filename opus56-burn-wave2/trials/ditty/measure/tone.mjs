// 音色の検査：全部の波形を数で調べ、楽器らしくない所・耳ざわりな所を見つける。Node だけで動く。
//   node measure/tone.mjs                … いまの tone.js を測り results/tone.json の after に書く（before は残す）
//   node measure/tone.mjs --before <古い tone.js> … 直す前の tone.js も測り直して before に書く
import { readFileSync, existsSync } from 'fs'; import { gzipSync } from 'zlib'; import vm from 'vm'; import { ROOT, save, med, mean } from './lib.mjs';
const TAU = Math.PI * 2, r = (x, n = 1) => Number.isFinite(x) ? +x.toFixed(n) : null, dB = x => 20 * Math.log10(Math.max(x, 1e-9)), cents = (a, b) => 1200 * Math.log2(a / b);
// 合格の線。どれも「この線を超えたら耳で分かりやすい」という目安で、実際に聴いた結果ではない
export const LIMIT = { pitchCents: 5, startJump: .02, firstMsSlope: 1.5, stopDb: -30, seamRatio: 1.5, seamSpectrumDb: 1.5, loudSpreadDb: 3, touchPeakMs: 15, toneReadyMs: 30, foldDb: -40, toneJump: 1.5, harsh25kDb: -26, bassSpeakerLossDb: 6 };
const TOUCH = ['pop', 'lift', 'drop', 'boing', 'wood', 'rustle', 'v_mari', 'v_bass', 'v_drum', 'v_harp', 'v_acc', 'v_shake', 'v_oca', 'v_vln', 'v_glock'];

const FOLD = { v_mari: 620, v_vln: 520, v_glock: 1000 }; // 声の一番低い基音。これより下に出る音は、高すぎる倍音の折り返し（濁り）

// ---- 物差し ----
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, C = new Float64Array(h), S = new Float64Array(h); for (let k = 0; k < h; k++) { C[k] = Math.cos(TAU * k / L); S[k] = -Math.sin(TAU * k / L); } for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * C[k] - im[b] * S[k], y = re[b] * S[k] + im[b] * C[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
function spec(x, from, len, N) { from |= 0; len = Math.min(len | 0, x.length - from, N); const re = new Float64Array(N), im = new Float64Array(N); let w = 0; for (let i = 0; i < len; i++) { const h = .5 - .5 * Math.cos(TAU * (i + .5) / len); re[i] = x[from + i] * h; w += h; } fft(re, im); const m = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) m[i] = 2 * Math.hypot(re[i], im[i]) / w; m.df = Tone.SR / N; return m; }
// f のまわり ±tol で、いちばん高い山を放物線で補間して返す
function peak(m, f, tol = .03) { const a = Math.max(1, f * (1 - tol) / m.df | 0), b = Math.min(m.length - 2, Math.ceil(f * (1 + tol) / m.df)); let k = a; for (let i = a; i <= b; i++) if (m[i] > m[k]) k = i; const l = Math.log(m[k - 1] + 1e-12), c = Math.log(m[k] + 1e-12), h = Math.log(m[k + 1] + 1e-12), d = (l - h) / (2 * (l - 2 * c + h) || 1); return { f: (k + Math.max(-.5, Math.min(.5, d))) * m.df, a: Math.exp(c - (l - h) * d / 4) }; }
// ビブラートや2枚リードのように山が割れる音は、山の群れの重心を高さとみなす
function cluster(m, f, tol = .025) { const p = peak(m, f, tol); let s = 0, w = 0; for (let i = f * (1 - tol) / m.df | 0; i <= f * (1 + tol) / m.df; i++) if (m[i] > p.a * .1) { const e = m[i] * m[i]; s += e * i * m.df; w += e; } return { f: s / w, a: p.a }; }
function biquad(x, [b0, b1, b2, a1, a2]) { const y = new Float32Array(x.length); let p = 0, q = 0, u = 0, v = 0; for (let i = 0; i < x.length; i++) { const z = b0 * x[i] + b1 * p + b2 * q - a1 * u - a2 * v; q = p; p = x[i]; v = u; u = z; y[i] = z; } return y; }
const hp = (f, Q) => { const K = Math.tan(Math.PI * f / Tone.SR), d = 1 + K / Q + K * K; return [1 / d, -2 / d, 1 / d, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d]; };
const lp = (f, Q) => { const K = Math.tan(Math.PI * f / Tone.SR), d = 1 + K / Q + K * K; return [K * K / d, 2 * K * K / d, K * K / d, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d]; };
const shelf = () => { const K = Math.tan(Math.PI * 1681.97445 / Tone.SR), Q = .70717524, V = 10 ** (3.99984385 / 20), B = V ** .49966677, d = 1 + K / Q + K * K; return [(V + B * K / Q + K * K) / d, 2 * (K * K - V) / d, (V - B * K / Q + K * K) / d, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d]; };
const K = x => biquad(biquad(x, shelf()), hp(38.1354709, .50032704)); // ITU-R BS.1770 の K 特性を 32kHz に合わせたもの
// いちばん大きい0.1秒の実効値（dB）
function loud(x) { const W = Math.min(x.length, Tone.SR * .1 | 0); let s = 0, b = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; if (i >= W) s -= x[i - W] * x[i - W]; if (s > b) b = s; } return 10 * Math.log10(b / W + 1e-12); }
const env = (x, ms) => { const w = Tone.SR * ms / 1000 | 0, o = []; for (let i = 0; i < x.length; i += w) { let s = 0, n = 0; for (let j = i; j < i + w && j < x.length; j++, n++) s += x[j] * x[j]; o.push(Math.sqrt(s / n)); } return o; };
const maxAbs = (x, a = 0, b = x.length) => { let m = 0; for (let i = a; i < b; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return m; };
// 鳴り始めから、いちばん大きい所の半分に届くまで（ミリ秒）
const ready = x => { const h = maxAbs(x, 0, Tone.SR * .5) * .5; return r(x.findIndex(v => Math.abs(v) >= h) / Tone.SR * 1000); };
const centroid = m => { let s = 0, w = 0; for (let i = 1; i < m.length; i++) { const e = m[i] * m[i]; s += e * i * m.df; w += e; } return s / w; };
const bandShare = (m, a, b) => { let s = 0, w = 0; for (let i = 1; i < m.length; i++) { const e = m[i] * m[i], f = i * m.df; w += e; if (f >= a && f < b) s += e; } return s / w; };

// 出だしと終わり
function edges(x, loops, ms = 40, fall = 15) {
  const pk = maxAbs(x), n2 = Tone.SR * .002 | 0, n30 = Tone.SR * .03 | 0; let d1 = Math.abs(x[0]), d2 = 1e-9; for (let i = 1; i < n30 && i < x.length; i++) { const d = Math.abs(x[i] - x[i - 1]); if (i < n2) d1 = Math.max(d1, d); else d2 = Math.max(d2, d); }
  const o = { first: r(Math.abs(x[0]) / pk, 4), slope2ms: r(d1 / d2, 2) }; if (loops) return o;
  // 終わり：最後の値と、「急に止まる」所の大きさ（ms ミリ秒で fall dB 以上落ちる所のうち、いちばん大きい音量）。余韻が消えきる前に切れると大きくなる
  const e = env(x, 5), top = Math.max(...e), g = ms / 5; let stop = 1e-4; for (let i = Math.min(20, e.length / 2 | 0); i < e.length; i++) if ((e[i + g] || 0) < e[i] * 10 ** (-fall / 20)) stop = Math.max(stop, e[i] / top); return { ...o, last: r(Math.abs(x[x.length - 1]) / pk, 5), stopDb: r(dB(stop)) };
}
// くり返しの継ぎ目：2階の差分（折れ目）を、くり返しの中のふだんの大きさと比べる
const CYCLE = { oca: .2, vln: 2 / 11, acc: 2 / 3 }; // ビブラートやうなりの1回ぶん（秒）
function seam(x, cyc) {
  const h = Tone.HEAD * Tone.SR, n = x.length, L = n - h, at = i => x[h + ((i % L) + L) % L], d = []; for (let i = 2; i < L - 2; i += 1) d.push(Math.abs(x[h + i + 1] - 2 * x[h + i] + x[h + i - 1])); d.sort((a, b) => a - b); const ref = d[d.length * .999 | 0]; let bend = 0, step = 0, sref = 0; for (let i = -2; i <= 1; i++) bend = Math.max(bend, Math.abs(at(i + 1) - 2 * at(i) + at(i - 1))); step = Math.abs(at(0) - at(-1)); for (let i = 1; i < L; i++) sref = Math.max(sref, Math.abs(x[h + i] - x[h + i - 1]));
  // 継ぎ目をまたぐ0.1秒と、ゆれの位相が同じ別の0.1秒を、1/3オクターブごとの強さで比べる。ふだんのゆれ（遠くどうしの差）も出す
  const W = 3200, cut = c => { const y = new Float32Array(W); for (let i = 0; i < W; i++) y[i] = at(c - W / 2 + i); const m = spec(y, 0, W, 4096), b = []; for (let f = 100; f < 12000; f *= 1.26) { let s = 1e-12; for (let i = f / m.df | 0; i < f * 1.26 / m.df; i++) s += m[i] * m[i]; b.push(10 * Math.log10(s)); } return b; };
  const all = Array.from({ length: Math.round(Tone.HOLD / cyc) }, (_, k) => cut(Math.round(k * cyc * Tone.SR))), top = Math.max(...all.flat()), avg = all[0].map((_, i) => mean(all.slice(1).map(a => a[i]))), dist = a => { let s = 0, n = 0; a.forEach((v, i) => { if (avg[i] > top - 45) { s += (v - avg[i]) ** 2; n++; } }); return Math.sqrt(s / n); };
  return { bend: r(bend / ref, 2), step: r(step / sref, 2), specSeam: r(dist(all[0]), 2), specUsual: r(mean(all.slice(1).map(dist)), 2) };
}
const PART = { mari: [1, 4, 9.7], glock: [1, 2.76, 5.4], harp: [1, 2, 3, 4, 5, 6], bass: [1, 2, 3, 4, 5, 6], oca: [1, 2, 3, 4], vln: [1, 2, 3, 4, 5, 6, 8], acc: [1, 2, 3, 4, 5, 6] };
function inspect(src) {
  vm.runInThisContext(src, { filename: 'tone.js' }); const T = globalThis.Tone, wave = {}, SR = T.SR, out = { inst: {}, sfx: {} }; for (const t of T.tasks) wave[t.id] = t.make();
  for (const k in T.INST) {
    const I = T.INST[k], keys = {}; for (const m of I.keys) {
      const x = wave[k + m], f = T.hz(m), o = { peak: r(maxAbs(x), 2), rms: r(loud(x)), K: r(loud(K(x))), ...edges(x, I.hold, ...(I.fixed ? [5, 20] : [])) };
      const e = env(x, 5), top = Math.max(...e), ip = e.indexOf(top); o.peakMs = ip * 5; o.ready = ready(x);
      if (!I.fixed) {
        const m0 = I.hold ? spec(x, T.HEAD * SR, T.HOLD * SR, 131072) : spec(x, .02 * SR, .6 * SR, 131072), p = I.hold ? cluster(m0, f) : peak(m0, f); o.cents = r(cents(p.f, f), 2);
        const ps = PART[k].filter(h => h * f < SR * .47).map(h => { const q = peak(I.hold ? m0 : spec(x, .002 * SR, .12 * SR, 32768), f * h, h > 1 ? .06 / Math.max(1, Math.sqrt(h)) : .03); return [h, q]; }), best = Math.max(...ps.map(([, q]) => q.a)); o.partials = ps.map(([h, q]) => [r(q.f / p.f, 3), r(dB(q.a / best))]); // [基音の何倍か, いちばん強い部分音との差dB]
      } else { const m0 = spec(x, .03 * SR, .25 * SR, 65536); let b = 1; for (let i = 1; i < 1500 / m0.df; i++) if (m0[i] > m0[b]) b = i; o.toneHz = r(peak(m0, b * m0.df).f); let s = 0, w = 0; for (let i = 1; i < m0.length; i++) { const e = m0[i] * m0[i]; w += e; if (Math.abs(i * m0.df / o.toneHz - 1) < .12) s += e; } o.toneShare = r(s / w, 2); }
      const mc = spec(x, 0, .3 * SR, 16384); o.centroid = r(centroid(mc), 0); o.b2k5k = r(10 * Math.log10(bandShare(mc, 2000, 5000) + 1e-9)); o.harsh = r(loud(biquad(biquad(x, hp(2000, .707)), lp(5000, .707))));
      if (k === 'acc') { const w = env(x.subarray(T.HEAD * SR), 20); o.beatDepth = r(dB(Math.max(...w) / Math.min(...w))); } if (I.hold) o.seam = seam(x, CYCLE[k]); else { let j = ip; while (j < e.length && e[j] > top * .1) j++; o.down20ms = (j - ip) * 5; }
      if (k === 'bass' || k === 'drum') { const s = biquad(x, hp(200, .707)); o.speaker = r(loud(K(s))); } // 小さなスピーカーのかわり（200Hz から下が落ちる、という仮定）
      keys[m] = o;
    }
    const v = Object.values(keys), Ks = v.map(o => o.K);
    // 作っておく高さの境目で、明るさ（基音に対する重心）が何倍に変わるか。大きいと、となりの音で別の楽器に聞こえる
    let toneJump = 1; if (!I.fixed) for (let i = 1; i < I.keys.length; i++) { const q = (v[i].centroid / T.hz(I.keys[i])) / (v[i - 1].centroid / T.hz(I.keys[i - 1])); toneJump = Math.max(toneJump, q, 1 / q); } out.inst[k] = { Kmean: r(mean(Ks)), Kspread: r(Math.max(...Ks) - Math.min(...Ks)), toneJump: r(toneJump, 2), ...(k === 'bass' || k === 'drum' ? { speakerLoss: r(mean(v.map(o => o.K - o.speaker))) } : {}), keys };
  }
  for (const k in T.SFX) { const x = wave[k], e = [], w = SR * .004 | 0; for (let i = 0; i < x.length; i += 32) e.push(maxAbs(x, Math.max(0, i - w / 2), Math.min(x.length, i + w / 2))); const top = Math.max(...e), m = spec(x, 0, Math.min(x.length, 32768), 32768); out.sfx[k] = { sec: r(x.length / SR, 2), peakMs: e.findIndex(v => v >= top * .97), ready: ready(x), peak: r(maxAbs(x), 2), K: r(loud(K(x))), harsh: r(loud(biquad(biquad(x, hp(2000, .707)), lp(5000, .707)))), centroid: r(centroid(m), 0), ...edges(x, k === 'air', 5, 20) }; if (FOLD[k]) out.sfx[k].fold = r(10 * Math.log10(bandShare(m, 40, FOLD[k] * .75) + 1e-9)); if (k === 'air') out.sfx[k].seamStep = r(Math.abs(x[0] - x[x.length - 1]) / maxAbs(x), 3); }
  out.broken = Object.keys(wave).filter(k => !wave[k].every(Number.isFinite)); out.size = { raw: src.length, gzip: gzipSync(src, { level: 9 }).length, samples: Object.values(wave).reduce((a, w) => a + w.length, 0), waves: T.tasks.length };
  return out;
}
const bakeTime = srcs => { const t = srcs.map(() => []); for (let k = 0; k < 6; k++) srcs.forEach((s, i) => { vm.runInThisContext(s, { filename: 'tone.js' }); const a = performance.now(); for (const w of Tone.tasks) w.make(); if (k) t[i].push(performance.now() - a); }); return t.map(a => r(med(a))); };
// 線を超えた所の一覧
function faults(o) {
  const bad = [], L = LIMIT, say = (id, what, v) => bad.push(`${id}: ${what} ${v}`); for (const k of o.broken) say(k, '数でない値', '');
  for (const k in o.inst) { const I = o.inst[k]; if (I.Kspread > L.loudSpreadDb) say(k, '高さによる大きさの差dB', I.Kspread); if (I.toneJump > L.toneJump) say(k, 'となりの高さとの明るさの差(倍)', I.toneJump); if (k === 'bass' && I.speakerLoss > L.bassSpeakerLossDb) say(k, '小さなスピーカーで減るdB', I.speakerLoss); for (const m in I.keys) { const q = I.keys[m], id = k + m; if (Math.abs(q.cents) > L.pitchCents) say(id, '高さのずれ(セント)', q.cents); if (q.seam && q.seam.bend > L.seamRatio) say(id, '継ぎ目の折れ(ふだんの倍)', q.seam.bend); if (q.seam && q.seam.specSeam > q.seam.specUsual + L.seamSpectrumDb) say(id, '継ぎ目のスペクトル差dB', q.seam.specSeam); edge(id, q); if (q.ready > L.toneReadyMs) say(id, '鳴り始めms', q.ready); if (q.harsh > L.harsh25kDb) say(id, '2〜5kHz dB', q.harsh); } }
  function edge(id, q) { if (q.first > L.startJump) say(id, '最初の値', q.first); if (q.slope2ms > L.firstMsSlope) say(id, '出だし2msの飛び(その後の倍)', q.slope2ms); if (q.last > .001) say(id, '最後の値', q.last); if (q.stopDb > L.stopDb) say(id, '急に止まる所の大きさdB', q.stopDb); }
  for (const k in o.sfx) { const q = o.sfx[k]; if (TOUCH.includes(k) && q.peakMs > L.touchPeakMs) say(k, '山までms', q.peakMs); if (q.fold > L.foldDb) say(k, '折り返しの濁りdB', q.fold); if (q.harsh > L.harsh25kDb) say(k, '2〜5kHz dB', q.harsh); if (k !== 'air') edge(k, q); else if (q.seamStep > .1) say(k, '継ぎ目', q.seamStep); } return bad;
}
function ruler() { // 正弦波で、物差し自身の誤差を出す
  const err = { steady: 0, decay: 0 }; for (const m of [40, 47, 53, 60, 69, 77, 84, 90, 96, 102]) for (const k in err) { const f = 440 * 2 ** ((m - 69) / 12), x = new Float32Array(2.5 * Tone.SR); for (let i = 0; i < x.length; i++) x[i] = Math.sin(TAU * f * i / Tone.SR) * (k === 'decay' ? Math.exp(-i / Tone.SR / .25) : 1); const s = k === 'decay' ? spec(x, .02 * Tone.SR, .6 * Tone.SR, 131072) : spec(x, .5 * Tone.SR, 2 * Tone.SR, 131072), p = k === 'decay' ? peak(s, f) : cluster(s, f); err[k] = Math.max(err[k], Math.abs(cents(p.f, f))); }
  const one = Float32Array.from({ length: 32000 }, (_, i) => Math.sin(TAU * 997 * i / 32000)); return { pitchCentsMax: { steady: r(err.steady, 3), decay: r(err.decay, 3) }, K997HzFullSine: r(loud(K(one)), 2), KNote: '規格では 997Hz の正弦波が −3.01+0.69 = −2.32dB 前後になる' };
}
const file = ROOT + 'results/tone.json', old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, arg = process.argv.indexOf('--before'), src = readFileSync(ROOT + 'game/js/tone.js', 'utf8'), t0 = performance.now();
const after = inspect(src), res = { note: '数値の単位：cents=セント、dB はフルスケール基準。K=ITU-R BS.1770 の K 特性をかけた最大0.1秒の大きさ。bend=継ぎ目の折れ目÷ふだんの折れ目の99.9%点。stopDb=急に止まる所の大きさ（いちばん大きい所との差）。ready=半分の大きさに届くまでのms。harsh=2〜5kHz の大きさ。合格の線は目安で、人の耳での確認はしていない', limit: LIMIT, ruler: ruler(), summary: {}, faults: {}, before: old.before, after };
if (arg > 0) { const b = readFileSync(process.argv[arg + 1], 'utf8'); res.before = inspect(b); const [x, y] = bakeTime([b, src]); res.before.bakeMs = x; after.bakeMs = y; } else after.bakeMs = bakeTime([src])[0];
if (res.before) res.faults.before = faults(res.before); res.faults.after = faults(after);
const worst = (o, f) => r(Math.max(...Object.values(o.inst).flatMap(I => Object.values(I.keys)).map(f).filter(Number.isFinite)), 2), sum = o => ({ faults: faults(o).length, pitchCentsMax: worst(o, q => Math.abs(q.cents)), seamBendMax: worst(o, q => q.seam?.bend), stopDbMax: worst(o, q => q.stopDb), firstMax: worst(o, q => q.first), readyMsMax: worst(o, q => q.ready), harshDbMax: worst(o, q => q.harsh), Kspread: Object.fromEntries(Object.entries(o.inst).map(([k, I]) => [k, I.Kspread])), toneJump: Object.fromEntries(Object.entries(o.inst).map(([k, I]) => [k, I.toneJump])), bassSpeakerLoss: o.inst.bass.speakerLoss, drumSpeakerLoss: o.inst.drum.speakerLoss, accBeatDepth: med(Object.values(o.inst.acc.keys).map(q => q.beatDepth)), touchPeakMsMax: Math.max(...TOUCH.map(k => o.sfx[k].peakMs)), bakeMs: o.bakeMs, gzip: o.size.gzip, seconds: r(o.size.samples / 32000) });
res.summary = { before: res.before && sum(res.before), after: sum(after) };
res.measureMs = r(performance.now() - t0, 0); save('tone.json', res);
const line = (n, o) => { if (!o) return; console.log(`== ${n} gzip ${o.size.gzip} bake ${o.bakeMs}ms`); for (const k in o.inst) { const I = o.inst[k], v = Object.values(I.keys); console.log(k.padEnd(6), 'K', I.Kmean, '±', I.Kspread, 'jump', I.toneJump, I.speakerLoss ?? '', '| cents', v.map(q => q.cents ?? q.toneHz + 'Hz/' + q.toneShare).join(' '), '| cen', v.map(q => q.centroid).join(' '), '| T20', v.map(q => q.down20ms ?? q.seam.bend + '/' + q.seam.specSeam + '/' + q.seam.specUsual).join(' '), '| harsh', v.map(q => q.harsh).join(' '), '| stop', v.map(q => q.stopDb).join(' '), '| ready', v.map(q => q.ready).join(' '), '| pk', v.map(q => q.peak).join(' '), v.map(q => q.beatDepth ?? '').join(' ')); console.log('       part', JSON.stringify(v[1]?.partials ?? v[0].partials ?? '')); } for (const k in o.sfx) { const q = o.sfx[k]; console.log(k.padEnd(8), q.sec + 's', 'peak', q.peakMs, 'half', q.ready, 'K', q.K, 'harsh', q.harsh, 'cen', q.centroid, 'stop', q.stopDb, q.fold ?? ''); } };
console.log(JSON.stringify(res.summary, null, 1)); if (process.argv.includes('-v')) { if (process.argv.includes('-vv')) line('before', res.before); line('after', after); console.log(res.ruler); }
console.log('線を超えた所', res.faults.before?.length, '→', res.faults.after.length, '測定', res.measureMs + 'ms'); console.log(res.faults.after.join('\n'));
