// 問い1：周ごとの自動変奏は、何周目まで「同じ曲の続き」か。変奏の強さ0〜4を比べる
//   node measure/variation.mjs [曲数=24] [周数=32] [最初の種=101] [保存名=variation]
// 人の耳の代わりに、独立した3つの物差しで測る。
//   (a) 主題：主旋律の中に、その曲の主題（2小節の動機）がどれだけ残っているか。高さの動きと刻みの部分一致。何半音ずらしてもよい
//   (b) 響き：9パート全部を混ぜた実際の音から、12音の濃さの流れ（1拍ごと64枚）を取り、移調12通りのいちばん合う所で比べる
//   (c) 音色：同じ音から、4小節ごと・24帯域の大きさ（dB）を取り、差の大きさを出す。となりの周との差だけに使う
//   (t) 音から主題：(a) は譜面の主旋律を使うので耳より有利。混ざった音の中だけから主題の形を探すと、どうなるかの控え
// 判定「同じ曲」＝その周が、ほかの全曲の1周目より、自分の1周目に近い（曲当て）。(a)(b) と、両方を足したもの(ab)で出す。each は (a)(b) の両方が単独でも当たること。
// 足す前に、それぞれの物差しを「別の曲どうしの近さ」の平均とばらつきでそろえる（z）。
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads'; import { fileURLToPath } from 'url'; import { readFileSync } from 'fs'; import { createHash } from 'crypto'; import vm from 'vm';
import { ROOT, save, med, mean, q } from './lib.mjs';
const SR = 16000, N = 4096, FR = 128, BT = 64, BAND = 24, SEC = 4, LMAX = 160; // FR＝8分音符ごとの枚数
const SIZE = { fine: FR * 12, mel: FR * 12, beat: BT * 12, tone: SEC * BAND, line: 1 + LMAX * 3 };

if (!isMainThread) {
  const { compose, tone, desk, bank, sab, slots } = workerData;
  vm.runInThisContext(compose, { filename: 'compose.js' }); vm.runInThisContext(tone, { filename: 'tone.js' });
  const { Compose, Tone } = globalThis, INST = Tone.INST, S = {}; { let o = 0; for (const k in SIZE) { S[k] = i => new Float32Array(sab, (S[k].o + i * SIZE[k]) * 4, SIZE[k]); S[k].o = o; o += SIZE[k] * slots; } }

  // ---- 音を混ぜる。音量は music.js の卓のつまみと同じ ----
  // 1つの高さの波形は1度だけ作って使い回す。消えかけ（いちばん大きい所の −50dB より下）は切る
  const cut = {}; function note(p, m) { const id = p + m; if (cut[id]) return cut[id]; const I = INST[p], b = I.fixed ? m : Tone.nearest(p, m), w = bank[p + b], r = I.fixed ? 1 : 2 ** ((m - b) / 12), L = Tone.HOLD * SR, n = I.hold ? 3.2 * SR | 0 : (w.length - 1) / r | 0, o = new Float32Array(n); let top = 0; for (let i = 0, p = 0; i < n; i++, p += r) { while (I.hold && p >= w.length - 1) p -= L; const j = p | 0, a = Math.abs(o[i] = w[j] + (w[j + 1] - w[j]) * (p - j)); if (a > top) top = a; } let e = n; while (e > 1 && Math.abs(o[e - 1]) < top * .003) e--; return cut[id] = o.subarray(0, e); }
  const copy = (x, o, w, n, g) => { for (let i = 0; i < n; i++) x[o + i] += w[i] * g; };
  function render(ev, bpm) {
    const E = 60 / bpm / 4, x = new Float32Array((256 * E + .4) * SR | 0);
    for (const e of ev) {
      const I = INST[e.p], w = note(e.p, e.m), o = e.t * E * SR | 0, g = e.v * desk[e.p], room = Math.min(w.length, x.length - o); if (!I.hold) { copy(x, o, w, room, g); continue; }
      const off = Math.min(room, Math.max(.08, e.n * E * .96) * SR | 0), end = Math.min(room, off + I.rel * 3 * SR | 0), k = Math.exp(-1 / (I.rel * .6 * SR)); copy(x, o, w, off, g); let a = g; for (let i = off; i < end; i++) { a *= k; x[o + i] += w[i] * a; }
    }
    return x;
  }
  const win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), COS = Float64Array.from({ length: N / 2 }, (_, k) => Math.cos(2 * Math.PI * k / N)), SIN = Float64Array.from({ length: N / 2 }, (_, k) => -Math.sin(2 * Math.PI * k / N)), REV = new Uint16Array(N); for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; REV[i] = j; }
  function fft(re, im) { for (let i = 0; i < N; i++) { const j = REV[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len; for (let i = 0; i < N; i += len) for (let k = 0, w = 0; k < h; k++, w += st) { const a = i + k, b = a + h, x = re[b] * COS[w] - im[b] * SIN[w], y = re[b] * SIN[w] + im[b] * COS[w]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  const PC = new Int8Array(N / 2).fill(-1), MC = new Int8Array(N / 2).fill(-1), BD = new Int8Array(N / 2).fill(-1); for (let k = 1; k < N / 2; k++) { const f = k * SR / N, m = Math.round(69 + 12 * Math.log2(f / 440)), b = Math.floor(BAND * Math.log(f / 60) / Math.log(7000 / 60)); if (m >= 52 && m <= 98) PC[k] = m % 12; if (m >= 64 && m <= 90) MC[k] = m % 12; if (b >= 0 && b < BAND) BD[k] = b; }
  const unit = (a, o) => { let m = 0, s = 0; for (let i = 0; i < 12; i++) m += a[o + i] / 12; for (let i = 0; i < 12; i++) { a[o + i] -= m; s += a[o + i] ** 2; } s = Math.sqrt(s) || 1; for (let i = 0; i < 12; i++) a[o + i] /= s; };
  const re = new Float64Array(N), im = new Float64Array(N);
  function feature(slot, ev, bpm) {
    const x = render(ev, bpm), H = 256 * 60 / bpm / 4 / FR * SR, fine = S.fine(slot), beat = S.beat(slot), tone = S.tone(slot), mel = S.mel(slot); mel.fill(0); fine.fill(0); beat.fill(0); tone.fill(0);
    for (let f = 0; f < FR; f += 2) { // 2枚を1回の変換でまとめて計算する
      const a = f * H | 0, b = (f + 1) * H | 0; for (let i = 0; i < N; i++) { re[i] = (x[a + i] || 0) * win[i]; im[i] = (x[b + i] || 0) * win[i]; } fft(re, im);
      for (let k = 1; k < N / 2; k++) { const c = PC[k], d = BD[k]; if (c < 0 && d < 0) continue; const j = N - k, r1 = re[k] + re[j], i1 = im[k] - im[j], r2 = im[k] + im[j], i2 = re[j] - re[k], p = (r1 * r1 + i1 * i1) / 4, u = (r2 * r2 + i2 * i2) / 4; if (c >= 0) { fine[f * 12 + c] += p; fine[f * 12 + 12 + c] += u; } if (MC[k] >= 0) { mel[f * 12 + MC[k]] += p; mel[f * 12 + 12 + MC[k]] += u; } if (d >= 0) tone[(f * SEC / FR | 0) * BAND + d] += (p + u) * SEC / FR; }
    }
    for (let i = 0; i < fine.length; i++) { fine[i] = Math.sqrt(fine[i]); beat[(i / 24 | 0) * 12 + i % 12] += fine[i]; } for (let i = 0; i < mel.length; i++) mel[i] = Math.sqrt(mel[i]); for (let i = 0; i < FR; i++) unit(mel, i * 12); for (let i = 0; i < FR; i++) unit(fine, i * 12); for (let i = 0; i < BT; i++) unit(beat, i * 12); for (let i = 0; i < tone.length; i++) tone[i] = 10 * Math.log10(tone[i] + 1e-2);
    const L = S.line(slot), lead = ev.filter(e => e.lead).slice(0, LMAX); L[0] = lead.length; lead.forEach((e, i) => { L[1 + i * 3] = Math.round(e.t); L[2 + i * 3] = e.n; L[3 + i * 3] = e.m; });
  }

  // ---- 譜面を用意する。目盛り用に、一部だけ差し替えることもできる ----
  const songs = {}, song = (s, l) => songs[s + '/' + l] ||= Compose.song(s, l), seen = new Map();
  function score(j) {
    const s = song(j.seed, j.level); let over; if (j.gear) over = j.gear; if (j.borrow) { const p = song(j.seed, 3).plan(j.n); over = Object.fromEntries(j.borrow.map(k => [k, p[k]])); }
    const base = s.pass(j.n, over ? { over } : {}); let ev = base.ev;
    if (j.lead) { const o = song(j.lead, j.level).pass(j.n), [a, b] = j.bars, inside = e => e.lead && Math.round(e.t) >= a * 16 && Math.round(e.t) < b * 16; ev = [...ev.filter(e => !inside(e)), ...o.ev.filter(inside).map(e => ({ ...e, m: e.m - o.tonic + base.tonic }))]; }
    if (j.chords) { const o = song(j.chords, j.level).plan(j.n), c = s.pass(j.n, { over: { A: o.A, B: o.B } }); ev = [...ev.filter(e => e.lead), ...c.ev.filter(e => !e.lead)]; }
    if (j.jitter) { const r = Compose.rng(j.seed, 777); ev = ev.map(e => ({ ...e, t: Math.max(0, e.t + (r() - .5) * .16), v: e.v * (1 + (r() - .5) * .14) })); }
    return { ev, bpm: s.bpm, theme: base.theme };
  }
  function make(j) { const { ev, bpm, theme } = score(j), key = bpm + '|' + ev.map(e => [e.p, e.t.toFixed(3), e.n, e.m, e.v.toFixed(3)].join()).join(';'), old = seen.get(key); if (old !== undefined) for (const k in SIZE) S[k](j.slot).set(S[k](old)); else { feature(j.slot, ev, bpm); seen.set(key, j.slot); } return { slot: j.slot, theme: theme.map(n => [n.t, n.n, Compose.semi(n.d)]) }; }

  // ---- (a) 主題の聞き取り：ずらし幅ごとに、部分一致のいちばん良い点（満点1）。前半8小節と後半8小節の平均 ----
  //   高さの差 0→1、半音→0.5、全音→0.1、それ以上→−0.7（exact は 0 だけ1）。刻みは 同じ→1、倍か半分→0.2、ほか→−0.5。重みは 高さ0.65・刻み0.35。音の抜け・飾りは1つ −0.35
  const cur = new Float64Array(LMAX + 1), old_ = new Float64Array(LMAX + 1), PITCH = [0, 1].map(x => Float64Array.from({ length: 256 }, (_, D) => .65 * (D === 0 ? 1 : x ? -.7 : D === 1 ? .5 : D === 2 ? .1 : -.7))), RHY = Float64Array.from({ length: 4096 }, (_, i) => { const d = Math.abs(Math.log2(Math.max(1, i >> 6) / Math.max(1, i & 63))); return .35 * (d < .1 ? 1 : d < 1.05 ? .2 : -.5); }), RT = new Float64Array(LMAX * 16);
  function find(T, L, from, to, exact) {
    const n = to - from, M = T.length; if (n < 2) return 0; let lo = 1e9, hi = -1e9, pl = 1e9, ph = -1e9, best = 0; const pit = PITCH[exact ? 1 : 0]; for (let j = from; j < to; j++) { const m = L[3 + j * 3]; if (m < lo) lo = m; if (m > hi) hi = m; } for (const t of T) { if (t[2] < pl) pl = t[2]; if (t[2] > ph) ph = t[2]; }
    for (let stretch = 1; stretch < 3; stretch++) {
      for (let i = 0; i < M; i++) { const g = Math.min(63, ((i < M - 1 ? T[i + 1][0] : 32) - T[i][0]) * stretch); for (let j = 0; j < n; j++) { const x = from + j + 1 < L[0] ? L[1 + (from + j + 1) * 3] - L[1 + (from + j) * 3] : 16; RT[i * LMAX + j] = RHY[Math.min(63, x) << 6 | g]; } }
      for (let k = lo - ph + 4; k <= hi - pl - 4; k++) { old_.fill(0, 0, n + 1); for (let i = 0; i < M; i++) { const want = T[i][2] + k; let left = 0; cur[0] = 0; for (let j = 0; j < n; j++) { const D = L[3 + (from + j) * 3] - want; let v = old_[j] + pit[D < 0 ? -D : D] + RT[i * LMAX + j]; const u = old_[j + 1] - .35, w = left - .35; if (u > v) v = u; if (w > v) v = w; if (v < 0) v = 0; cur[j + 1] = left = v; if (v > best) best = v; } for (let j = 0; j <= n; j++) old_[j] = cur[j]; } }
    }
    return best / M;
  }
  const themeIn = (T, L, exact) => { let h = 0; while (h < L[0] && L[1 + h * 3] < 128) h++; return (find(T, L, 0, h, exact) + find(T, L, h, L[0], exact)) / 2; };
  // ---- (t) 混ざった音から主題をさがす：2小節の窓を1小節ずつずらし、移調12通りで、主題の音が濃く鳴っている度合い。前半と後半の平均 ----
  function heard(T, C) { const w = Array.from({ length: 16 }, (_, f) => { let v = T[0]; for (const t of T) if (t[0] <= f * 2) v = t; return v[2] % 12 + 12; }); let sum = 0; for (const h of [0, 8]) { let best = -1; for (let b = h; b < h + 7; b++) for (let k = 0; k < 12; k++) { let s = 0; for (let f = 0; f < 16; f++) s += C[(b * 8 + f) * 12 + (w[f] + k) % 12]; if (s > best) best = s; } sum += best / 32; } return sum; }
  // ---- (b) 響きの流れ：移調12通りのいちばん良い一致（1＝同じ、0＝無関係） ----
  function chroma(a, b) { let best = -1; const F = a.length / 12; for (let k = 0; k < 12; k++) { let s = 0; for (let f = 0; f < a.length; f += 12) for (let i = 0; i < 12; i++) { const j = i + k; s += a[f + i] * b[f + (j > 11 ? j - 12 : j)]; } if (s > best) best = s; } return best / F; }
  // ---- (c) 音色と厚みの差（dB） ----
  const tone_ = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / a.length); };
  parentPort.on('message', ({ id, make: m, compare, within }) => {
    if (m) return parentPort.postMessage({ id, out: m.map(make) });
    if (compare) { const { from, refs, themes } = compare; return parentPort.postMessage({ id, out: from.map(i => ({ a: compare.skip ? [] : themes.map(T => themeIn(T, S.line(i), compare.exact)), b: refs.map(r => chroma(S.beat(i), S.beat(r))), t: compare.skip ? [] : themes.map(T => heard(T, S.mel(i))) })) }); }
    parentPort.postMessage({ id, out: within.map(([i, j]) => [1 - chroma(S.fine(i), S.fine(j)), tone_(S.tone(i), S.tone(j))]) });
  });
} else {
  const T0 = Date.now(), nSong = +process.argv[2] || 24, nCyc = +process.argv[3] || 32, first = +process.argv[4] || 101, name = process.argv[5] || 'variation';
  const read = f => readFileSync(ROOT + 'game/js/' + f, 'utf8'), compose = read('compose.js'), tone = read('tone.js'), sha = s => createHash('sha256').update(s).digest('hex');
  let desk = { mari: .9, bass: .95, drum: .72, harp: .62, acc: .6, shake: .95, oca: .62, vln: .72, glock: .5 }, deskFrom = '既定値'; { const m = read('music.js').match(/DESK\s*=\s*\{([^}]*)\}/); if (m) { const d = Object.fromEntries([...m[1].matchAll(/(\w+):\s*\[\s*([\d.]+)/g)].map(x => [x[1], +x[2]])); if (Object.keys(desk).every(k => d[k] > 0)) { desk = d; deskFrom = 'music.js の DESK'; } } }
  vm.runInThisContext(compose, { filename: 'compose.js' }); vm.runInThisContext(tone, { filename: 'tone.js' }); const { Compose, Tone } = globalThis, LV = Compose.LEVEL.map(l => l.name);

  // Tone の波形を、半分の細かさ（16kHz）に落として使う
  const half = w => { const H = 15, k = Array.from({ length: 2 * H + 1 }, (_, i) => { const x = i - H; return (x ? Math.sin(Math.PI * x * .47) / (Math.PI * x) : .47) * (.5 + .5 * Math.cos(Math.PI * x / (H + 1))); }), o = new Float32Array(w.length >> 1); for (let i = 0; i < o.length; i++) { let s = 0; for (let j = -H; j <= H; j++) s += (w[2 * i + j] || 0) * k[j + H]; o[i] = s; } return o; };
  const bank = {}; for (const t of Tone.tasks) if (/^(mari|bass|drum|harp|acc|shake|oca|vln|glock)\d+$/.test(t.id)) bank[t.id] = half(t.make());

  // ---- 測る周の一覧 ----
  const seeds = Array.from({ length: nSong }, (_, i) => first + i * 37), seeds2 = seeds.map((_, i) => first + 50000 + i * 101), extra = Array.from({ length: nSong * 2 }, (_, i) => first + 90000 + i * 53), other = i => seeds[(i + 7) % nSong] + 20000;
  const jobs = [], at = {}, push = (k, j) => { at[k] = jobs.length; jobs.push({ slot: jobs.length, ...j }); };
  LV.forEach((_, l) => seeds.forEach((seed, s) => { for (let n = 0; n < nCyc; n++) push(`m/${l}/${s}/${n}`, { seed, level: l, n }); }));
  const SHOW = [2, 3, 5, 8, 12, 16, 24, 32].filter(n => n <= nCyc), pts2 = [0, ...SHOW.map(n => n - 1)];
  LV.forEach((_, l) => l && seeds2.forEach((seed, s) => { for (const n of pts2) push(`r/${l}/${s}/${n}`, { seed, level: l, n }); }));
  extra.forEach((seed, s) => push(`x/${s}`, { seed, level: 2, n: 0 }));
  const WHY = { '和音だけ': ['A', 'B'], '調だけ': ['key'], '主題の強い変形だけ': ['a', 'b'] }, whyN = [1, 2, 4, 7, 9].filter(n => n < nCyc); for (const w in WHY) seeds.forEach((seed, s) => { for (const n of whyN) push(`w/${w}/${s}/${n}`, { seed, level: 2, n, borrow: WHY[w] }); });
  const MARK = { 'ゆらぎだけ': s => ({ jitter: 1 }), '旋律を2小節だけ差し替え': s => ({ jitter: 1, lead: other(s), bars: [2, 4] }), '旋律を8小節差し替え': s => ({ jitter: 1, lead: other(s), bars: [0, 8] }), '旋律を全部差し替え（伴奏は同じ）': s => ({ jitter: 1, lead: other(s), bars: [0, 16] }), '和音だけ変更（旋律は同じ）': s => ({ chords: other(s) }) };
  const G1 = { pad: 'chop', bass: 'walk', drum: 'ponpoko', arp: 'alberti', lead: 'vln', shake: 'off', glock: 'echo' }; for (const k in G1) MARK['型を1つ変更:' + k] = () => ({ gear: { [k]: G1[k] } });
  for (const k in MARK) seeds.forEach((seed, s) => push(`k/${k}/${s}`, { seed, level: 2, n: 0, ...MARK[k](s) }));

  // ---- 裏方3つに配る ----
  const slots = jobs.length, sab = new SharedArrayBuffer(Object.values(SIZE).reduce((a, b) => a + b) * slots * 4), TH = Math.min(3, +process.env.THREADS || 3), W = Array.from({ length: TH }, () => new Worker(fileURLToPath(import.meta.url), { workerData: { compose, tone, desk, bank, sab, slots } }));
  const all = list => new Promise((done, bad) => { const out = []; let i = 0, left = list.length; if (!left) return done(out); for (const w of W) { const go = () => { if (i < list.length) { w.postMessage({ id: i, ...list[i] }); i++; } }; w.removeAllListeners('message'); w.removeAllListeners('error'); w.on('error', bad); w.on('message', ({ id, out: o }) => { out[id] = o; if (!--left) done(out); else go(); }); go(); } });
  const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
  const theme = []; for (const g of await all(chunk(jobs, nCyc).map(make => ({ make })))) for (const x of g) theme[x.slot] = x.theme;
  const T1 = Date.now(), cmp = async list => { // [{from:[...], refs:[...]}] → 同じ並びの {a,b}
    return all(list.map(c => ({ compare: { ...c, themes: c.themes || c.refs.map(r => theme[r]) } }))); };

  // ---- 曲当て。z は「ほかの曲の1周目どうしの近さ」でそろえる ----
  const stat = v => { const m = mean(v); return [m, Math.sqrt(mean(v.map(x => (x - m) ** 2))) || 1]; };
  const scaler = M => { const base = M[0].a.map((_, r) => Object.fromEntries(['a', 'b', 't'].map(k => [k, stat(M.filter((_, j) => j !== r).map(x => x[k][r]))]))); return x => Object.fromEntries(['a', 'b', 't'].map(k => [k, x[k].map((v, r) => (v - base[r][k][0]) / base[r][k][1])])); };
  async function judge(refs, exact) { const M = (await cmp(chunk(refs, 6).map(from => ({ from, refs, exact })))).flat(); return { refs, M, z: scaler(M) }; }
  const top = (v, own) => v.every((x, r) => r === own || x < v[own]), verdict = (z, own) => { const ab = z.a.map((x, r) => x + z.b[r]); const a = top(z.a, own), b = top(z.b, own); return { a, b, ab: top(ab, own), each: a && b, t: top(z.t, own), z: ab[own], zs: ab }; };
  const refs1 = seeds.map((_, s) => at[`m/0/${s}/0`]), J1 = await judge(refs1), pct = a => +(100 * a.filter(Boolean).length / a.length).toFixed(1), r3 = x => +x.toFixed(3), KEYS = ['a', 'b', 'ab', 'each', 't'];

  const cells = LV.flatMap((_, l) => seeds.map((_, s) => ({ l, s }))), idx = c => Array.from({ length: nCyc }, (_, n) => at[`m/${c.l}/${c.s}/${n}`]);
  const main = await cmp(cells.map(c => ({ from: idx(c), refs: refs1 }))), R = LV.map(() => []); cells.forEach((c, i) => { R[c.l][c.s] = main[i].map(x => ({ ...verdict(J1.z(x), c.s), raw: x, own: c.s })); });
  // きびしい線：別の曲どうしの近さ（ab）の上位5%。これを超えれば「たまたま似た別の曲」では20回に1回しか起きない
  const strangers = LV.map((_, l) => R[l].flatMap((c, s) => c.slice(1).flatMap(x => x.zs.filter((_, r) => r !== s)))), LINE = q(strangers.slice(1).flat(), .95);
  // 直前の周とのつながり：その周が、ほかの曲の「直前の周」より、自分の直前の周に近いか
  const chain = LV.map(() => []); { const list = [], who = []; LV.forEach((_, l) => { const skip = !Compose.LEVEL[l].drift; for (let n = 1; n < nCyc; n++) { list.push({ skip, from: seeds.map((_, s) => at[`m/${l}/${s}/${n}`]), refs: seeds.map((_, s) => at[`m/${l}/${s}/${n - 1}`]) }); who.push([l, n]); } }); (await cmp(list)).forEach((M, i) => { const [l, n] = who[i]; if (list[i].skip) M.forEach((x, s) => { x.a = R[l][s][n].raw.a; x.t = R[l][s][n].raw.t; }); const z = scaler(M); chain[l][n] = M.map((x, s) => verdict(z(x), s)); }); }

  // ---- 目盛り ----
  const marks = {}, mk = Object.keys(MARK), mc = await cmp(mk.map(k => ({ from: seeds.map((_, s) => at[`k/${k}/${s}`]), refs: refs1 }))), md = await all(mk.map(k => ({ within: seeds.map((_, s) => [refs1[s], at[`k/${k}/${s}`]]) })));
  const line = (rows, d) => ({ theme: r3(med(rows.map(x => x.a))), sound: r3(med(rows.map(x => x.b))), noteDiff: r3(med(d.map(x => x[0]))), toneDiff: r3(med(d.map(x => x[1]))) });
  marks['もとの1周目'] = { ...line(seeds.map((_, s) => ({ a: J1.M[s].a[s], b: J1.M[s].b[s] })), [[0, 0]]), same: Object.fromEntries(KEYS.map(k => [k, pct(seeds.map((_, s) => verdict(J1.z(J1.M[s]), s)[k]))])) };
  mk.forEach((k, i) => { const v = mc[i].map((x, s) => verdict(J1.z(x), s)); marks[k] = { ...line(mc[i].map((x, s) => ({ a: x.a[s], b: x.b[s] })), md[i]), same: Object.fromEntries(KEYS.map(j => [j, pct(v.map(x => x[j]))])), strict: pct(v.map(x => x.z > LINE)) }; });
  const dd = (await all([{ within: seeds.map((_, s) => [refs1[s], refs1[(s + 5) % nSong]]) }]))[0]; marks['まったく別の曲'] = { ...line(seeds.map((_, s) => ({ a: J1.M[(s + 5) % nSong].a[s], b: J1.M[(s + 5) % nSong].b[s] })), dd), strict: pct(J1.M.flatMap((x, j) => { const v = verdict(J1.z(x), j).zs; return v.filter((_, r) => r !== j).map(z => z > LINE); })) };
  // 「ほとんど同じ」の線。聴き比べ＝旋律2小節（きびしめは8小節）の差し替えより、音の差が小さい。ながら聴き＝伴奏はそのままで旋律だけ入れ替えた時より、音色の差が小さい（＝編曲が変わったとは言えない）
  const lineNote = marks['旋律を2小節だけ差し替え'].noteDiff, line8 = marks['旋律を8小節差し替え'].noteDiff, lineTone = marks['旋律を全部差し替え（伴奏は同じ）'].toneDiff;

  // ---- となりの周・前のどれかの周との差 ----
  const pairs = []; for (let n = 1; n < nCyc; n++) for (let m = 0; m < n; m++) pairs.push([m, n]); const near = await all(cells.map(c => { const I = idx(c); return { within: pairs.map(([m, n]) => [I[m], I[n]]) }; }));

  const levels = LV.map((nm, l) => {
    const C = R[l], rate = (k, n) => pct(C.map(c => c[n - 1][k])), firsts = k => C.map(c => { const i = c.findIndex((x, n) => n && !x[k]); return i < 0 ? null : i + 1; }), fsum = k => { const f = firsts(k), v = f.map(x => x ?? Infinity), m = med(v), e = Math.min(...v); return { median: Number.isFinite(m) ? m : null, earliest: Number.isFinite(e) ? e : null, earliestSong: Number.isFinite(e) ? seeds[v.indexOf(e)] : null, never: v.filter(x => x === Infinity).length, perSong: f }; };
    const per = k => Array.from({ length: nCyc - 1 }, (_, i) => rate(k, i + 2)), smooth = v => v.map((_, i) => mean(v.slice(Math.max(0, i - 1), i + 2))), below = (k, p) => { const i = smooth(per(k)).findIndex(x => x < p); return i < 0 ? null : i + 2; };
    const mine = cells.map((c, i) => c.l === l ? near[i] : null).filter(Boolean), prevD = mine.flatMap(d => pairs.map((p, i) => p[1] - p[0] === 1 ? d[i] : null).filter(Boolean)), dup = f => mine.flatMap(d => { const o = Array(nCyc - 1).fill(false); pairs.forEach(([, n], i) => { if (f(d[i])) o[n - 1] = true; }); return o; }), firstDup = f => { const v = mine.map(d => { let b = Infinity; pairs.forEach(([, n], i) => { if (f(d[i]) && n + 1 < b) b = n + 1; }); return b; }); return { median: Number.isFinite(med(v)) ? med(v) : null, earliest: Number.isFinite(Math.min(...v)) ? Math.min(...v) : null }; };
    const note = d => d[0] < lineNote, half = d => d[0] < line8, vague = d => d[1] < lineTone;
    return {
      level: l, name: nm, table: SHOW.map(n => ({ n, theme: rate('a', n), sound: rate('b', n), both: rate('ab', n), each: rate('each', n), themeFromSound: rate('t', n), strict: pct(C.map(c => c[n - 1].z > LINE)), chain: pct(chain[l][n - 1].map(x => x.ab)), themeScore: r3(med(C.map(c => c[n - 1].raw.a[c[n - 1].own]))), soundScore: r3(med(C.map(c => c[n - 1].raw.b[c[n - 1].own]))) })),
      to10: Object.fromEntries([...KEYS.map(k => [k, pct(C.flatMap(c => c.slice(1, 10).map(x => x[k])))]), ['strict', pct(C.flatMap(c => c.slice(1, 10).map(x => x.z > LINE)))]]), all: Object.fromEntries([...KEYS.map(k => [k, pct(C.flatMap(c => c.slice(1).map(x => x[k])))]), ['strict', pct(C.flatMap(c => c.slice(1).map(x => x.z > LINE)))], ['chain', pct(chain[l].slice(1).flat().map(x => x.ab))]]),
      firstMiss: { theme: fsum('a'), sound: fsum('b'), both: fsum('ab'), each: fsum('each') }, collapse: { note: '前後の周とならした割合が、はじめて 95% と 50% を切る周（null＝最後まで切らない）', both95: below('ab', 95), both50: below('ab', 50), theme95: below('a', 95), theme50: below('a', 50), sound95: below('b', 95), sound50: below('b', 50), each95: below('each', 95), each50: below('each', 50) }, perCycle: { theme: per('a'), sound: per('b'), both: per('ab'), each: per('each'), themeFromSound: per('t') },
      fromPrevious: { noteDiff: r3(med(prevD.map(d => d[0]))), toneDiffDb: r3(med(prevD.map(d => d[1]))), noteVsOtherSongPct: +(100 * med(prevD.map(d => d[0])) / marks['まったく別の曲'].noteDiff).toFixed(0), sameVague: pct(prevD.map(vague)) },
      repeats: { closeListening: pct(dup(note)), closeListening8: pct(dup(half)), background: pct(dup(vague)), firstClose: firstDup(note), firstClose8: firstDup(half), firstBackground: firstDup(vague) }
    };
  });

  // ---- なにが曲らしさを壊すか：強さ2に、強さ3の変え方を1つだけ足す ----
  const why = {}; { const ks = Object.keys(WHY), M = await cmp(ks.map(w => ({ from: seeds.flatMap((_, s) => whyN.map(n => at[`w/${w}/${s}/${n}`])), refs: refs1 }))); const pick = v => Object.fromEntries(KEYS.map(k => [k, pct(v.map(x => x[k]))])); why['強さ2のまま'] = pick(R[2].flatMap(c => whyN.map(n => c[n]))); ks.forEach((w, i) => { why['＋' + w] = pick(M[i].map((x, j) => verdict(J1.z(x), j / whyN.length | 0))); }); why['強さ3（3つとも）'] = pick(R[3].flatMap(c => whyN.map(n => c[n]))); }

  // ---- 反証：物差しが甘すぎ・きつすぎないか ----
  const J2 = await judge(seeds2.map((_, s) => at[`r/1/${s}/0`])), second = {}; for (let l = 1; l < LV.length; l++) { const M = await cmp(seeds2.map((_, s) => ({ from: SHOW.map(n => at[`r/${l}/${s}/${n - 1}`]), refs: J2.refs }))), V = M.map((c, s) => c.map(x => verdict(J2.z(x), s))); second[l] = SHOW.map((n, i) => ({ n, ...Object.fromEntries(KEYS.map(k => [k, pct(V.map(c => c[i][k]))])) })); }
  const wide = [...refs1, ...J2.refs, ...extra.map((_, s) => at[`x/${s}`])], JW = await judge(wide), many = {}; for (let l = 1; l < LV.length; l++) { const M = await cmp(seeds.map((_, s) => ({ from: SHOW.map(n => at[`m/${l}/${s}/${n - 1}`]), refs: wide }))), V = M.map((c, s) => c.map(x => verdict(JW.z(x), s))); many[l] = SHOW.map((n, i) => ({ n, ...Object.fromEntries(KEYS.map(k => [k, pct(V.map(c => c[i][k]))])) })); }
  const JE = await judge(refs1, true), exact = {}; for (let l = 1; l < LV.length; l++) { const M = await cmp(seeds.map((_, s) => ({ from: SHOW.map(n => at[`m/${l}/${s}/${n - 1}`]), refs: refs1, exact: true }))); exact[l] = SHOW.map((n, i) => ({ n, a: pct(M.map((c, s) => verdict(JE.z(c[i]), s).a)), ab: pct(M.map((c, s) => verdict(JE.z(c[i]), s).ab)) })); }
  const plain = LV.map((_, l) => { const X = R[l].flatMap(c => c.slice(1, 10)); return { level: l, a: pct(X.map(x => top(x.raw.a, x.own))), b: pct(X.map(x => top(x.raw.b, x.own))) }; });
  const wins = LV.map((_, l) => { const c = Array(nSong).fill(0); let t = 0; R[l].forEach((r, s) => r.slice(1).forEach(x => { if (!x.ab) { c[x.zs.indexOf(Math.max(...x.zs))]++; t++; } })); return { level: l, misses: t, magnetShare: t ? pct([...Array(Math.max(...c)).fill(1), ...Array(t - Math.max(...c)).fill(0)]) : 0 }; });
  const flatA = [], flatB = []; J1.M.forEach((x, j) => { const z = J1.z(x); z.a.forEach((v, r) => { if (r !== j) { flatA.push(v); flatB.push(z.b[r]); } }); }); const corr = mean(flatA.map((v, i) => (v - mean(flatA)) * (flatB[i] - mean(flatB)))) / (stat(flatA)[1] * stat(flatB)[1]);
  for (const w of W) w.terminate();

  const checks = { chance: +(100 / nSong).toFixed(1), strictLine: r3(LINE), strangerStrictPerLevel: LV.map((_, l) => pct(strangers[l].map(z => z > LINE))), correlationOfYardsticksOnStrangers: r3(corr), withoutScaling_to10: plain, exactPitchOnly: exact, wrongAnswers: wins, secondSeeds: second, rivals: wide.length - 1, manyRivals: many };
  const limits = [
    '人が聴いた試験ではない。物差しは「ほかの曲より自分の1周目に近いか」を見るだけで、続きとして心地よいか・飽きないかは測っていない',
    '(a) は譜面から主旋律を取り出して比べるので、9つの楽器の中から歌を聞き分ける手間がなく、耳より有利。混ざった音だけから主題を探す控えの物差し (t) は、もとの1周目でも marks の値までしか当たらない弱いもので、判定には使っていない',
    '曲どうしは同じ作り方・同じ楽器・近い速さ（1分100〜112拍）なので、曲当ては実際に別の作曲家の曲と聞き分けるより難しいはず。逆に、テンポと楽器が続いていることから来る「続いている感じ」は数えていない',
    '残響なし、動物9匹が全員いる音で測った。ゲームの序盤は楽器が少なく、場面の進み方で周の途中から次へ飛ぶこともある',
    `1つの周の割合は ${nSong} 曲から出したもの。全曲当たりでも、95%の信頼区間の下の端は約${Math.round(100 / (1 + 3.84 / nSong))}%`,
    'きびしい線と「ほとんど同じ」の線の決め方は、本番とは別の種（9001〜）の下見で決めた'
  ];
  save(name + '.json', { question: '周ごとの自動変奏は、何周目まで「同じ曲の続き」か', compose12: sha(compose).slice(0, 12), composeSha256: sha(compose), toneSha256: sha(tone), measuredAt: new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }) + ' JST', seconds: +((Date.now() - T0) / 1000).toFixed(1), conditions: { songs: nSong, cycles: nCyc, seeds, secondSeeds: seeds2, parts: 9, reverb: false, sampleRate: SR, desk, deskFrom, rendered: slots, threads: TH }, lines: { closeListening: lineNote, closeListening8: line8, backgroundDb: lineTone }, marks, levels, why: { cycles: whyN.map(n => n + 1), rates: why }, checks, limits });

  const f = (x, w = 6) => String(x ?? '-').padStart(w); console.log(`compose.js ${sha(compose).slice(0, 12)}  ${nSong}曲×${nCyc}周  音の計算 ${((T1 - T0) / 1000).toFixed(0)}秒 全体 ${((Date.now() - T0) / 1000).toFixed(0)}秒`);
  console.log('\n目盛り                     主題  響き  音の差 音色dB | 曲当て% 主題 響き 両方 それぞれ 音から主題 | きびしい線%'); for (const k in marks) { const m = marks[k]; console.log(k.padEnd(18, '　'), f(m.theme), f(m.sound), f(m.noteDiff), f(m.toneDiff), '|', f(m.same?.a), f(m.same?.b), f(m.same?.ab), f(m.same?.each), f(m.same?.t), '|', f(m.strict)); }
  for (const L of levels) { console.log(`\n強さ${L.level} ${L.name}：10周目まで 主題${L.to10.a} 響き${L.to10.b} 両方${L.to10.ab} それぞれ${L.to10.each} 音から主題${L.to10.t} きびしい${L.to10.strict}｜初めて外れる 中央 ${L.firstMiss.both.median ?? '-'} 最早 ${L.firstMiss.both.earliest ?? '-'}（種${L.firstMiss.both.earliestSong ?? '-'}）外れない曲 ${L.firstMiss.both.never}｜95%割れ ${L.collapse.both95 ?? '-'} 50%割れ ${L.collapse.both50 ?? '-'}（主題 ${L.collapse.theme95 ?? '-'}/${L.collapse.theme50 ?? '-'} 響き ${L.collapse.sound95 ?? '-'}/${L.collapse.sound50 ?? '-'}）\n  直前との差 音${L.fromPrevious.noteDiff} 音色${L.fromPrevious.toneDiffDb}dB｜前のどれかとほぼ同じ 聴き比べ${L.repeats.closeListening}%（8小節の線 ${L.repeats.closeListening8}%） ながら${L.repeats.background}%（初めて ${L.repeats.firstBackground.median ?? '-'}周目）`); for (const t of L.table) console.log(`  ${f(t.n, 2)}周目 主題${f(t.theme)} 響き${f(t.sound)} 両方${f(t.both)} それぞれ${f(t.each)} 音から主題${f(t.themeFromSound)} きびしい${f(t.strict)} 直前と${f(t.chain)}  点 ${t.themeScore} ${t.soundScore}`); }
  console.log('\nなにが壊すか', JSON.stringify(why)); console.log('反証', JSON.stringify({ ...checks, secondSeeds: Object.fromEntries(Object.entries(second).map(([l, v]) => [l, v.map(x => [x.a, x.b, x.ab].join('/')).join(' ')])), manyRivals: Object.fromEntries(Object.entries(many).map(([l, v]) => [l, v.map(x => [x.a, x.b, x.ab].join('/')).join(' ')])) }));
}
