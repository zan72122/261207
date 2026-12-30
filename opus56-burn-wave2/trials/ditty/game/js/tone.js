'use strict';
// 音色：楽器と効果音の波形を計算だけで作る（音声ファイルは使わない）。鳴らす時は、できた波形を再生するだけ。
globalThis.Tone = (() => {
  const SR = 32000, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  const noise = seed => { let a = seed | 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return (a >>> 0) / 2147483648 - 1; }; };
  const hill = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const buf = s => new Float32Array(s * SR | 0);

  // 減衰する正弦波を1本足す（木やガラスの響きは、これの束でできる）
  function ring(o, f, amp, tau, ph = 0) { if (f > SR * .46) return; const w = TAU * f / SR, r = Math.exp(-1 / (tau * SR)), c = 2 * r * Math.cos(w), rr = r * r; let a = amp * Math.sin(ph), b = amp * r * Math.sin(ph + w); o[0] += a; o[1] += b; for (let i = 2; i < o.length; i++) { const y = c * b - rr * a; a = b; b = y; o[i] += y; } }
  // 弦をはじく：雑音を短い輪に流し、回るたびに少しずつ丸くする
  function pluck(o, f, bright, tau, seed, pos = .2) {
    const N = SR / f, n = Math.floor(N - .5), frac = N - .5 - n, g = Math.exp(-1 / (tau * f)), r = noise(seed), L = new Float32Array(n + 1), ex = new Float32Array(n + 1); let lp = 0;
    for (let i = 0; i <= n; i++) { lp += (r() - lp) * bright; ex[i] = lp; } const k = Math.max(1, n * pos | 0); for (let i = 0; i <= n; i++) L[i] = ex[i] - ex[(i + n - k) % n];
    let p = 0, ap = 0, x1 = 0; const c = (1 - frac) / (1 + frac), S = .5 + .38 * bright;
    for (let i = 0; i < o.length; i++) { const q = p + 1 > n ? 0 : p + 1, x = L[p], y = (x * S + L[q] * (1 - S)) * g; const z = c * (y - ap) + x1; x1 = y; ap = z; L[p] = z; o[i] += x; p = q; }
  }
  // のびる音：1周期の波を回す。くり返し区間の長さに高さとビブラートの周期をそろえ、継ぎ目をなくす
  const HOLD = 2, HEAD = .5; // くり返し2秒、出だし0.5秒
  function table(harm) { const T = new Float32Array(2049); harm.forEach((a, h) => { for (let i = 0; i < 2049; i++) T[i] += a * Math.sin(TAU * (h + 1) * i / 2048); }); return T; }
  function reed(o, f, soft, full, { atk = .05, vib = 0, rate = 5.5, late = .3, amp = 1 }) {
    f = Math.round(f * HOLD) / HOLD; let ph = 0; const A = table(soft), B = table(full), L = HOLD * SR, vr = TAU * Math.round(rate * HOLD) / HOLD / SR;
    for (let i = 0; i < o.length; i++) { const t = i / SR, on = Math.min(1, t / atk), k = Math.min(1, t / (atk * 2.5)), v = vib * Math.min(1, Math.max(0, (t - .08) / late)); ph += f / SR * (1 + v * Math.sin(vr * i)); ph -= ph | 0; const x = ph * 2048, j = x | 0, u = x - j; o[i] += amp * on * on * (3 - 2 * on) * ((A[j] + (A[j + 1] - A[j]) * u) * (1 - k) + (B[j] + (B[j + 1] - B[j]) * u) * k); }
    return L;
  }
  const band = (f, q) => { let l = 0, b = 0; const k = 2 * Math.sin(Math.PI * Math.min(f, SR * .16) / SR); return x => { l += k * b; const h = x - l - b / q; b += k * h; return b / q; }; };
  const fade = (o, a = .002, z = .03) => { const n = a * SR | 0, m = z * SR | 0; for (let i = 0; i < n && i < o.length; i++) o[i] *= i / n; for (let i = 0; i < m && i < o.length; i++) o[o.length - 1 - i] *= i / m; return o; };
  // 大きさをそろえる：いちばん大きい0.1秒の実効値を目標に合わせる
  function level(o, db, peak = .95) { let best = 1e-9, s = 0; const W = SR * .1 | 0; let mx = 0; for (let i = 0; i < o.length; i++) { s += o[i] * o[i]; if (i >= W) s -= o[i - W] * o[i - W]; if (s > best) best = s; const a = Math.abs(o[i]); if (a > mx) mx = a; } const g = Math.min(10 ** (db / 20) / Math.sqrt(best / W), peak / (mx || 1)); for (let i = 0; i < o.length; i++) o[i] *= g; return o; }
  const saw = (n, tilt, form) => Array.from({ length: n }, (_, h) => (form ? form(h + 1) : 1) / (h + 1) ** tilt);

  // ---- 楽器：keys＝波形を作っておく高さ。間の高さは再生の速さで作る ----
  const INST = {
    mari: { keys: [60, 65, 70, 75, 80, 85, 90], db: -17, make(m) { const f = hz(m), o = buf(1.1), r = noise(m), d = .42 * (440 / f) ** .45; ring(o, f, 1, d); ring(o, f * 3.98, .26, d * .28, .4); ring(o, f * 9.7, .07, d * .1, 1); for (let i = 0; i < 260; i++) o[i] += r() * .16 * (1 - i / 260); return fade(o, .0012); } },
    glock: { keys: [72, 78, 84, 90, 96, 102], db: -20, make(m) { const f = hz(m), o = buf(1.9), d = .75 * (1400 / f) ** .4; ring(o, f, 1, d); ring(o, f * 2.76, .32, d * .45, .7); ring(o, f * 5.4, .13, d * .2, .2); ring(o, f * 1.003, .25, d * .9, 1.5); return fade(o, .001, .1); } },
    harp: { keys: [60, 66, 72, 78, 84, 90], db: -18, make(m) { const f = hz(m), o = buf(1.6); pluck(o, f, .42, 1.1 * (300 / f) ** .5, m * 7 + 1, .37); ring(o, f, .1, .5); return fade(o, .002, .2); } },
    bass: { keys: [40, 45, 50, 55], db: -14.5, make(m) { const f = hz(m), o = buf(1.5); pluck(o, f, .2, .75, m * 3 + 5, .28); let e = 0; for (const x of o) e = Math.max(e, Math.abs(x)); for (let i = 0; i < o.length; i++) o[i] /= e; ring(o, f, .55, .5); ring(o, f * 2, .3, .32, .5); ring(o, f * 3, .14, .2, .9); return fade(o, .004, .15); } },
    drum: { keys: [0, 1], fixed: 1, db: -14, make(k) { const o = buf(k ? .32 : .55), r = noise(k + 9), f0 = k ? 236 : 118, bp = band(k ? 1100 : 480, 1.1); let ph = 0, q = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, f = f0 * (1 + (k ? .28 : .55) * Math.exp(-t * (k ? 46 : 34))); ph += TAU * f / SR; q += TAU * f * 1.59 / SR; o[i] = Math.sin(ph) * Math.exp(-t / (k ? .062 : .13)) + .3 * Math.sin(q) * Math.exp(-t / (k ? .035 : .06)) + bp(r()) * .8 * Math.exp(-t / .012); } return fade(o, .001); } },
    shake: { keys: [0], fixed: 1, db: -25, make() { const o = buf(.16), r = noise(77), bp = band(4700, 1.6); for (let i = 0; i < o.length; i++) { const t = i / SR, e = Math.min(1, t / .012) * Math.exp(-t / .028) + .45 * (t > .045 ? Math.exp(-(t - .045) / .02) : 0); o[i] = bp(r()) * e; } return fade(o); } },
    oca: { keys: [60, 66, 72, 78, 84, 90], db: -18.5, hold: 1, rel: .1, make(m) { const f = hz(m), o = buf(HEAD + HOLD), r = noise(m + 40), bp = band(f * 2, 2.5), br = new Float32Array(HOLD * SR); reed(o, f, [1, .05], [1, .09, .1, .02, .02], { atk: .045, vib: .0045, rate: 5, late: .5 }); for (let i = 0; i < 4000; i++) bp(r()); const X = 1600; for (let i = 0; i < br.length; i++) br[i] = bp(r()); for (let i = 0; i < X; i++) { const u = i / X, x = bp(r()); br[i] = br[i] * Math.sqrt(u) + x * Math.sqrt(1 - u); } const h = HEAD * SR; for (let i = 0; i < o.length; i++) o[i] += br[(i - h + br.length) % br.length] * (.05 + .3 * Math.exp(-i / 900)); return o; } },
    vln: { keys: [53, 59, 65, 71, 77, 83, 89], db: -20.5, hold: 1, rel: .14, make(m) { const f = hz(m), o = buf(HEAD + HOLD), n = Math.min(18, SR * .4 / f | 0), body = h => { const x = f * h; return .35 + hill(x, 480, 170) + .9 * hill(x, 1150, 380) + .8 * hill(x, 2700, 700); }; reed(o, f, saw(Math.min(5, n), 1.6, body), saw(n, 1.05, body), { atk: .09, vib: .0065, rate: 5.5, late: .35 }); return o; } },
    acc: { keys: [55, 60, 65, 70, 75], db: -22, hold: 1, rel: .12, make(m) { const f = hz(m), o = buf(HEAD + HOLD), n = Math.min(14, SR * .4 / f | 0), w = saw(n, 1.25, h => h % 2 ? 1 : .55); reed(o, f, w.slice(0, 4), w, { atk: .06, amp: .5 }); reed(o, f + 1.5, w.slice(0, 4), w, { atk: .07, amp: .5 }); return o; } }
  };

  // ---- 効果音 ----
  const glide = (o, f, amp) => { let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * f(t) / SR; o[i] += Math.sin(p) * amp(t); } return o; };
  // 動物の声：ノコギリ波を、口の形（2つの山）に通した短い鳴き声
  const voice = (sec, f, f1, f2, amp) => { const o = buf(sec), A = band(f1, 5), B = band(f2, 6), T = table(saw(24, 1)); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += f(t / sec) / SR; p -= p | 0; const x = T[p * 2048 | 0]; o[i] = (A(x) + .5 * B(x) + x * .06) * amp(t / sec); } return fade(o, .006, .02); };
  const arch = x => Math.sin(Math.PI * Math.min(1, x)) ** .7;
  const SFX = {
    pop: [-20, () => fade(glide(buf(.13), t => 420 + 1500 * (t / .13) ** 1.6, t => Math.exp(-t / .04)))],
    lift: [-24, () => fade(glide(buf(.22), t => 330 + 500 * t / .22, t => arch(t / .22)))],
    drop: [-20, () => fade(glide(buf(.2), t => 300 * Math.exp(-t * 4.5) + 90, t => Math.exp(-t / .06)))],
    rustle: [-27, () => { const o = buf(.5), r = noise(5), b = band(3300, .9); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = b(r()) * (hill(t, .06, .035) + .7 * hill(t, .19, .05) + .5 * hill(t, .33, .06)); } return fade(o); }],
    whoosh: [-26, () => { const o = buf(1.1), r = noise(8); let l = 0, b = 0; for (let i = 0; i < o.length; i++) { const x = i / o.length, k = 2 * Math.sin(Math.PI * (350 + 2600 * arch(x)) / SR), n = r(); l += k * b; b += k * (n - l - b * .8); o[i] = b * arch(x) ** 2; } return fade(o); }],
    boing: [-19, () => fade(glide(buf(.42), t => 190 + 150 * Math.sin(t * 34) * Math.exp(-t * 7) + 260 * t, t => Math.exp(-t / .13)))],
    wood: [-19, () => { const o = buf(.25); ring(o, 380, 1, .035); ring(o, 1010, .5, .02); ring(o, 190, .5, .06); return fade(o, .001); }],
    moon: [-20, () => { const o = buf(2.6);[[196, 1, 1.1], [294.4, .5, .9], [523, .35, .8], [786, .2, .5], [1175, .1, .35]].forEach(([f, a, d], i) => { ring(o, f, a, d, i); ring(o, f * 1.004, a * .6, d, i + 1); }); return fade(o, .012, .3); }],
    star: [-22, () => { const o = buf(1.3), t = [84, 88, 91, 96, 100]; t.forEach((m, k) => { const p = buf(1.3 - k * .055); ring(p, hz(m), 1, .28); ring(p, hz(m) * 2.76, .25, .1); const d = k * .055 * SR | 0; for (let i = 0; i < p.length; i++) o[i + d] += p[i] * (1 - k * .08); }); return fade(o, .001, .2); }],
    v_mari: [-22, () => voice(.17, x => 620 + 330 * x, 900, 2600, arch)], v_bass: [-19, () => voice(.42, x => 150 + 45 * Math.sin(x * 3), 420, 900, arch)],
    v_drum: [-20, () => voice(.24, x => 300 + 120 * Math.sin(x * 6.3), 600, 1500, arch)], v_harp: [-21, () => voice(.38, x => 330 + 60 * x, 500, 1700, arch)],
    v_acc: [-20, () => voice(.34, x => 210 + 90 * x, 650, 1300, x => arch(x) * (.35 + .65 * Math.abs(Math.sin(x * 21))))], v_shake: [-23, () => voice(.2, x => 900 + 500 * Math.sin(x * 9), 1300, 3000, arch)],
    v_oca: [-20, () => fade(glide(buf(.55), t => 392 - 40 * t, t => arch(t / .2) * (t < .2 ? .7 : 0) + (t > .25 ? arch((t - .25) / .3) : 0)))], v_vln: [-21, () => voice(.26, x => 520 + 260 * Math.sin(x * 3.1), 850, 2100, arch)], v_glock: [-24, () => voice(.15, x => 1000 + 380 * x, 1500, 3400, arch)],
    // 夜の空気：風と、遠い虫の声。切れ目なく回る
    air: [-38, () => { const n = 6 * SR, X = SR, o = new Float32Array(n), r = noise(21), y = new Float32Array(n + X); let l = 0, m = 0; for (let i = 0; i < n + X; i++) { l += (r() - l) * .03; m += (l - m) * .05; y[i] = m * 3 * (1 + .4 * Math.sin(TAU * i / n)); } for (let i = 0; i < n; i++) o[i] = i < X ? y[i] * Math.sqrt(i / X) + y[n + i] * Math.sqrt(1 - i / X) : y[i]; for (const [at, f] of [[.4, 4300], [1.9, 4300], [3.1, 3900], [4.6, 4300]]) for (let k = 0; k < 5; k++) { const s = (at + k * .085) * SR | 0; for (let i = 0; i < 1500; i++) o[s + i] += .05 * Math.sin(TAU * f * i / SR) * Math.sin(Math.PI * i / 1500); } return o; }]
  };

  // 作る順番の一覧。先頭ほど早く要る
  const first = ['mari', 'bass', 'drum'], tasks = [];
  const add = (id, make) => tasks.push({ id, make });
  for (const k of ['pop', 'v_mari', 'rustle', 'lift', 'drop']) add(k, () => level(SFX[k][1](), SFX[k][0]));
  for (const k of [...first, ...Object.keys(INST).filter(k => !first.includes(k))]) for (const m of INST[k].keys) add(k + m, () => level(INST[k].make(m), INST[k].db));
  for (const k in SFX) if (!tasks.some(t => t.id === k)) add(k, () => level(SFX[k][1](), SFX[k][0]));
  // 残響の型（左右で少しちがう、消えていく雑音）
  const room = (ch, sr) => { const o = new Float32Array(1.5 * sr | 0), r = noise(300 + ch), z = SR / sr; let l = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; l += (r() - l) * (.55 * Math.exp(-t * 1.6) + .06) * z; o[i] = l * Math.exp(-t / .3) * Math.min(1, t / .008); } let e = 0; for (const x of o) e += x * x; e = Math.sqrt(e); for (let i = 0; i < o.length; i++) o[i] /= e; return o; };
  const nearest = (k, m) => INST[k].keys.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
  return { SR, HOLD, HEAD, INST, SFX, tasks, room, nearest, hz };
})();
