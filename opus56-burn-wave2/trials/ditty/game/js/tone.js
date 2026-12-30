'use strict';
// 音色：楽器と効果音の波形を計算だけで作る（音声ファイルは使わない）。鳴らす時は、できた波形を再生するだけ。
globalThis.Tone = (() => {
  const SR = 32000, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
  const noise = seed => { let a = seed | 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return (a >>> 0) / 2147483648 - 1; }; };
  const hill = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const buf = s => new Float32Array(s * SR | 0);

  // 減衰する正弦波を1本足す（木やガラスの響きは、これの束でできる）
  function ring(o, f, amp, tau, ph = 0) { if (f > SR * .46) return; const w = TAU * f / SR, r = Math.exp(-1 / (tau * SR)), c = 2 * r * Math.cos(w), rr = r * r; let a = amp * Math.sin(ph), b = amp * r * Math.sin(ph + w); o[0] += a; o[1] += b; for (let i = 2; i < o.length; i++) { const y = c * b - rr * a; a = b; b = y; o[i] += y; } }
  // 弦をはじく：はじいた瞬間の波（pos＝はじく場所）を短い輪に流し、回るたびに少しずつ丸くする。
  // cut＝はじきの明るさ(Hz)、damp＝高い音の消えやすさ。輪の長さは、丸める計算の遅れまで入れて合わせる（音程のため）
  function pluck(o, f, { pos, cut, damp, tau, nail = 0, seed = 1 }) {
    const w = TAU * f / SR, u = Math.min(.24, damp / f), S = .5 + Math.sqrt(.25 - u), g = Math.exp(-1 / (tau * f)), N = SR / f + Math.atan2((1 - S) * Math.sin(w), S + (1 - S) * Math.cos(w)) / w, n = N - 1.3 | 0, D = N - n - 1, c = Math.sin((1 - D) * w / 2) / Math.sin((1 + D) * w / 2);
    const L = new Float32Array(n + 1), r = noise(seed), b = 1 - Math.exp(-TAU * cut / SR); let l = 0, p = 0, ap = 0, x1 = 0; for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) L[i] = l += ((i < pos * (n + 1) ? 1 - pos : -pos) + nail * r() - l) * b;
    for (let i = 0; i < o.length; i++) { const q = p < n ? p + 1 : 0, x = L[p], y = (x * S + L[q] * (1 - S)) * g, z = c * (y - ap) + x1; x1 = y; ap = z; L[p] = z; o[i] += x; p = q; }
  }
  // のびる音：1周期の波を回す。くり返し区間の長さに高さとビブラートの周期をそろえ、継ぎ目をなくす（ビブラートは HEAD までに深くなりきること）
  const HOLD = 2, HEAD = .5; // くり返し2秒、出だし0.5秒
  function table(harm) { const T = new Float32Array(2049); harm.forEach((a, h) => { for (let i = 0; i < 2049; i++) T[i] += a * Math.sin(TAU * (h + 1) * i / 2048); }); return T; }
  function reed(o, f, soft, full, { atk = .05, vib = 0, rate = 5.5, late = .3, amp = 1, sway = 0 }) {
    f = Math.round(f * HOLD) / HOLD; let ph = 0; const A = table(soft), B = table(full), L = HOLD * SR, vr = TAU * Math.round(rate * HOLD) / HOLD / SR;
    for (let i = 0; i < o.length; i++) { const t = i / SR, on = Math.min(1, t / atk), k = Math.min(1, t / (atk * 2.5)) * (1 - sway * (1 + Math.sin(vr * i))), v = vib * Math.min(1, Math.max(0, (t - .08) / late)); ph += f / SR * (1 + v * Math.sin(vr * i)); ph -= ph | 0; const x = ph * 2048, j = x | 0, u = x - j; o[i] += amp * on * on * (3 - 2 * on) * ((A[j] + (A[j + 1] - A[j]) * u) * (1 - k) + (B[j] + (B[j + 1] - B[j]) * u) * k); }
    return L;
  }
  const band = (f, q) => { let l = 0, b = 0; const k = 2 * Math.sin(Math.PI * Math.min(f, SR * .16) / SR); return x => { l += k * b; const h = x - l - b / q; b += k * h; return b / q; }; };
  const fade = (o, a = .002, z = .03) => { const n = a * SR | 0, m = z * SR | 0; for (let i = 0; i < n && i < o.length; i++) o[i] *= i / n; for (let i = 0; i < m && i < o.length; i++) o[o.length - 1 - i] *= i / m; return o; };
  // 大きさをそろえる：耳の感じ方に合わせた重み（K特性：低い音は小さめ、2kHz から上は大きめに聞こえる）をかけ、いちばん大きい0.1秒を目標に合わせる
  function level(o, db, sec = 1.2) {
    let best = 1e-9, s = 0, mx = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0; const W = SR * .1 | 0, n = Math.min(o.length, SR * sec), E = new Float32Array(n);
    for (let i = 0; i < o.length; i++) { const x = o[i], a = Math.abs(x); if (a > mx) mx = a; if (i >= n) continue; const u = x + 1.539045 * a1 - .626967 * a2, v = 1.511178 * u - 2.464889 * a1 + 1.041633 * a2; a2 = a1; a1 = u; const h = v + 1.98509 * b1 - .985145 * b2, y = h - 2 * b1 + b2; b2 = b1; b1 = h; s += E[i] = y * y; if (i >= W) s -= E[i - W]; if (s > best) best = s; }
    const g = Math.min(10 ** (db / 20) / Math.sqrt(best / W), .95 / (mx || 1)); for (let i = 0; i < o.length; i++) o[i] *= g; return o;
  }
  const saw = (n, tilt, form) => Array.from({ length: n }, (_, h) => (form ? form(h + 1) : 1) / (h + 1) ** tilt);

  // ---- 楽器：keys＝波形を作っておく高さ。間の高さは再生の速さで作る ----
  const INST = {
    // 木琴：基音と4倍。丸くて明るい。終わりは長めに消して、余韻が急に切れないようにする
    mari: { keys: [60, 65, 70, 75, 80, 85, 90], db: -16.4, make(m) { const f = hz(m), o = buf(1.1), r = noise(m), d = .3 * (440 / f) ** .45; ring(o, f, 1, d); ring(o, f * 3.98, .3, d * .3, .4); ring(o, f * 9.7, .08, d * .1, 1); for (let i = 0; i < 260; i++) o[i] += r() * .14 * (1 - i / 260); return fade(o, .0012, .4); } },
    // 鈴：2.76倍と5.4倍の、すんだ金属の並び。ごく近いもう1本が、ゆっくりゆらす
    glock: { keys: [72, 78, 84, 90, 96, 102], db: -18.2, make(m) { const f = hz(m), o = buf(1.9), d = .55 * (1400 / f) ** .3; ring(o, f, 1, d); ring(o, f * 2.76, .32, d * .45, .7); ring(o, f * 5.4, .11, d * .2, .2); ring(o, f + 2.2, .22, d * .9, 1.5); return fade(o, .001, .8); } },
    harp: { keys: [60, 66, 72, 78, 84, 90], db: -17.4, make(m) { const f = hz(m), o = buf(1.6); pluck(o, f, { pos: .4, cut: 2800 * (262 / f) ** .5, damp: 45, tau: 1 * (300 / f) ** .4, nail: .1, seed: m }); return fade(o, .002, .6); } },
    // コントラバス：小さなスピーカーでも聞こえるよう 2〜5倍を太くし、はじいた後すぐ丸くなる
    bass: { keys: [40, 45, 50, 55], db: -14.5, make(m) { const f = hz(m), o = buf(1.5); pluck(o, f, { pos: .16, cut: 2000, damp: 90, tau: .6, nail: .12, seed: m }); let l = 0; for (let i = 0; i < o.length; i++) { l += (o[i] - l) * (.15 + .2 * Math.exp(-i / 3200)); o[i] = l; } return fade(o, .003, .5); } },
    // はらつづみ：「ぽん」。低い基音に、皮の倍音とおなかの丸い響きを重ねる
    drum: { keys: [0, 1], fixed: 1, db: -14.3, make(k) { const o = buf(k ? .36 : .55), r = noise(k + 9), f0 = k ? 247 : 131, z = k ? .07 : .13, bp = band(k ? 1200 : 700, 1); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * f0 * (1 + (k ? .3 : .5) * Math.exp(-t * 40)) / SR; o[i] = Math.tanh(1.5 * Math.sin(p) * Math.exp(-t / z) + .55 * Math.sin(p * 1.59) * Math.exp(-t / z * 1.9) + .3 * Math.sin(p * 2.14) * Math.exp(-t / z * 2.6)) + bp(r()) * .8 * Math.exp(-t / .011); } return fade(o, .001, .1); } },
    // マラカス：粒がぶつかる音の集まり。シャッ、と2つに分かれる
    shake: { keys: [0], fixed: 1, db: -21, make() { const o = buf(.18), r = noise(77), bp = band(4700, 1.6); let e = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, w = Math.min(1, t / .009) * Math.exp(-t / .026) + .4 * (t > .05 ? Math.exp(-(t - .05) / .024) : 0); if (r() > .93) e = 1; e *= .985; o[i] = bp(r() * (.35 + e)) * w; } return fade(o); } },
    oca: { keys: [60, 66, 72, 78, 84, 90], db: -18, hold: 1, rel: .1, make(m) { const f = hz(m), o = buf(HEAD + HOLD), r = noise(m + 40), bp = band(f * 2, 2.5), br = new Float32Array(HOLD * SR); reed(o, f, [1, .05], [1, .09, .1, .02, .02], { atk: .034, vib: .0045, rate: 5, late: .4 }); for (let i = 0; i < 4000; i++) bp(r()); const X = 1600; for (let i = 0; i < br.length; i++) br[i] = bp(r()); for (let i = 0; i < X; i++) { const u = i / X, x = bp(r()); br[i] = br[i] * Math.sqrt(u) + x * Math.sqrt(1 - u); } const h = HEAD * SR; for (let i = 0; i < o.length; i++) o[i] += br[(i - h + br.length) % br.length] * (.05 + .3 * Math.exp(-i / 900)) * Math.min(1, i / 160); return o; } },
    vln: { keys: [53, 59, 65, 71, 77, 83, 89], db: -19.6, hold: 1, rel: .14, make(m) { const f = hz(m), o = buf(HEAD + HOLD), n = Math.min(18, SR * .4 / f | 0), body = h => { const x = f * h; return .4 + .8 * hill(x, 480, 190) + .9 * hill(x, 1150, 400) + .5 * hill(x, 2700, 700); }; reed(o, f, saw(Math.min(5, n), 1.6, body), saw(n, 1.1, body), { atk: .042, vib: .0065, rate: 5.5, late: .35, sway: .16 }); return o; } },
    // アコーディオン：少しずらした2枚のリード。ずれが「うなり」になる。2枚を合わせた重心が正しい高さ
    acc: { keys: [55, 60, 65, 70, 75], db: -23.4, hold: 1, rel: .12, make(m) { const f = hz(m), b = m < 58 ? 1.5 : 3, o = buf(HEAD + HOLD), n = Math.min(16, SR * .4 / f | 0), w = saw(n, 1.05, h => (h % 2 ? 1 : .6) * (1 + .7 * hill(f * h, 1300, 700))); reed(o, f - .5, w.slice(0, 4), w, { atk: .04, amp: .6 }); reed(o, f - .5 + b, w.slice(0, 4), w, { atk: .045, amp: .36 }); return o; } }
  };

  // ---- 効果音 ----
  const glide = (o, f, amp) => { let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * f(t) / SR; o[i] += Math.sin(p) * amp(t); } return o; };
  // 動物の声：ノコギリ波を、口の形（2つの山）に通した短い鳴き声
  const voice = (sec, f, f1, f2, amp) => { const o = buf(sec), A = band(f1, 5), B = band(f2, 6), T = table(saw(24, 1)); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += f(t / sec) / SR; p -= p | 0; const x = T[p * 2048 | 0]; o[i] = (A(x) + .5 * B(x) + x * .06) * amp(t / sec); } return fade(o, .004, .02); };
  // さわった返事は、さわった瞬間に鳴ってから、すっと小さくなる
  const cry = x => Math.max(0, 1 - x);
  const arch = x => Math.sin(Math.PI * Math.min(1, x)) ** .7;
  const SFX = {
    pop: [-20, () => fade(glide(buf(.13), t => 420 + 1500 * (t / .13) ** 1.6, t => Math.exp(-t / .04)))],
    lift: [-23.9, () => fade(glide(buf(.22), t => 330 + 500 * t / .22, t => cry(t / .22)), .008)],
    drop: [-20.1, () => fade(glide(buf(.2), t => 300 * Math.exp(-t * 4.5) + 90, t => Math.exp(-t / .06)))],
    rustle: [-23.1, () => { const o = buf(.5), r = noise(5), b = band(3300, .9); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = b(r()) * (hill(t, .008, .035) + .6 * hill(t, .15, .05) + .4 * hill(t, .3, .06)); } return fade(o); }],
    whoosh: [-22.2, () => { const o = buf(1.1), r = noise(8); let l = 0, b = 0; for (let i = 0; i < o.length; i++) { const x = i / o.length, k = 2 * Math.sin(Math.PI * (350 + 2600 * arch(x)) / SR), n = r(); l += k * b; b += k * (n - l - b * .8); o[i] = b * arch(x) ** 2; } return fade(o); }],
    boing: [-19.2, () => fade(glide(buf(.42), t => 190 + 150 * Math.sin(t * 34) * Math.exp(-t * 7) + 260 * t, t => Math.exp(-t / .13)))],
    wood: [-19.1, () => { const o = buf(.25); ring(o, 380, 1, .035); ring(o, 1010, .5, .02); ring(o, 190, .5, .06); return fade(o, .001); }],
    moon: [-20.3, () => { const o = buf(2.6);[[196, 1, 1.1], [294.4, .5, .9], [523, .35, .8], [786, .2, .5], [1175, .1, .35]].forEach(([f, a, d], i) => { ring(o, f, a, d, i); ring(o, f * 1.004, a * .6, d, i + 1); }); return fade(o, .005, .9); }],
    star: [-19.7, () => { const o = buf(1.3), t = [84, 88, 91, 96, 100]; t.forEach((m, k) => { const p = buf(1.3 - k * .055); ring(p, hz(m), 1, .28); ring(p, hz(m) * 2.76, .25, .1); const d = k * .055 * SR | 0; for (let i = 0; i < p.length; i++) o[i + d] += p[i] * (1 - k * .08); }); return fade(o, .001, .5); }],
    v_mari: [-21.4, () => voice(.17, x => 620 + 330 * x, 900, 2600, cry)], v_bass: [-19, () => voice(.42, x => 150 + 45 * Math.sin(x * 3), 420, 900, cry)],
    v_drum: [-19.6, () => voice(.24, x => 300 + 120 * Math.sin(x * 6.3), 600, 1500, cry)], v_harp: [-20.6, () => voice(.38, x => 330 + 60 * x, 500, 1700, cry)],
    v_acc: [-19.6, () => voice(.34, x => 210 + 90 * x, 650, 1300, x => cry(x) * (.35 + .65 * Math.abs(Math.cos(x * 21))))], v_shake: [-21.4, () => voice(.2, x => 1180 + 260 * Math.sin(x * 9), 1300, 3000, x => cry(x) ** 2)],
    v_oca: [-20.1, () => fade(glide(buf(.55), t => 392 - 40 * t, t => cry(t / .21) + (t > .23 ? .9 * Math.sin(Math.PI * Math.min(1, (t - .23) / .32)) : 0)), .01)], v_vln: [-20.5, () => voice(.26, x => 520 + 260 * Math.sin(x * 3.1), 850, 2100, x => cry(x) ** 2)], v_glock: [-22.1, () => voice(.15, x => 1000 + 380 * x, 1500, 3400, cry)],
    // 夜の空気：風と、遠い虫の声。切れ目なく回る
    air: [-40.4, () => { const n = 6 * SR, X = SR, o = new Float32Array(n), r = noise(21), y = new Float32Array(n + X); let l = 0, m = 0; for (let i = 0; i < n + X; i++) { l += (r() - l) * .03; m += (l - m) * .05; y[i] = m * 3 * (1 + .4 * Math.sin(TAU * i / n)); } for (let i = 0; i < n; i++) o[i] = i < X ? y[i] * Math.sqrt(i / X) + y[n + i] * Math.sqrt(1 - i / X) : y[i]; for (const [at, f] of [[.4, 4300], [1.9, 4300], [3.1, 3900], [4.6, 4300]]) for (let k = 0; k < 5; k++) { const s = (at + k * .085) * SR | 0; for (let i = 0; i < 1500; i++) o[s + i] += .05 * Math.sin(TAU * f * i / SR) * Math.sin(Math.PI * i / 1500); } return o; }]
  };

  // 作る順番の一覧。先頭ほど早く要る
  const first = ['mari', 'bass', 'drum'], tasks = [];
  const add = (id, make) => tasks.push({ id, make });
  for (const k of ['pop', 'v_mari', 'rustle', 'lift', 'drop']) add(k, () => level(SFX[k][1](), SFX[k][0]));
  for (const k of [...first, ...Object.keys(INST).filter(k => !first.includes(k))]) for (const m of INST[k].keys) add(k + m, () => /* 高い音ほど、ほんの少し控えめに（耳に痛い2〜5kHz） */ level(INST[k].make(m), INST[k].db - Math.max(0, m - 80) * .13, .5));
  for (const k in SFX) if (!tasks.some(t => t.id === k)) add(k, () => level(SFX[k][1](), SFX[k][0]));
  // 残響の型（左右で少しちがう、消えていく雑音）
  const room = (ch, sr) => { const o = new Float32Array(1.5 * sr | 0), r = noise(300 + ch), z = SR / sr; let l = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; l += (r() - l) * (.55 * Math.exp(-t * 1.6) + .06) * z; o[i] = l * Math.exp(-t / .3) * Math.min(1, t / .008); } let e = 0; for (const x of o) e += x * x; e = Math.sqrt(e); for (let i = 0; i < o.length; i++) o[i] /= e; return o; };
  const nearest = (k, m) => INST[k].keys.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
  return { SR, HOLD, HEAD, INST, SFX, tasks, room, nearest, hz };
})();
