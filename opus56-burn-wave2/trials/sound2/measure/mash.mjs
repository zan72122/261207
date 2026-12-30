/* 問い2：連打の受け止め方をくらべる。
 *   node measure/mash.mjs                 全方式×全触り方×3種を、順番待ちの3枠に分けて測り results/mash.json へ
 *   node measure/mash.mjs --try 名前 '{"calm":…}' …  Touch.CFG の候補を、調整用の種だけで試す（書き出さない）
 * 合格の線（先に決めた。変えない）：毎秒10回に95%以上返事／おだやかより+3LU以内／にごりが plinkfx 方式より少ない／プチ音が止めない時と変わらない(+1dB以内) */
import { spawn } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { ROOT, open } from './../tools/lib.mjs';
const ME = fileURLToPath(import.meta.url), TMP = '/tmp/claude-0/s/034418429988/scratchpad/A13';
export const SEEDS = [11, 23, 37], TUNE = [101, 102];                         // 調整は TUNE だけで行い、報告は SEEDS で測る
export const REP = ['wood', 'metal', 'water', 'drum'];
export const JOBS = ['gentle', ...REP.map(m => 'one:' + m), ...REP.map(m => 'tri:' + m), 'roam', 'palm'];

/* ---- ここから下はページの中で動く。測り方はすべて自作で、Touch の内部の計算は使わない ---- */
export function pageCode() {
  const SR = 48000, TOYS = ['wood', 'metal', 'water', 'drum', 'glass', 'paper', 'rubber', 'beans'], PAN = [-.36, -.12, .12, .36, -.25, 0, .25, -.41];
  const rnd = seed => { let s = seed >>> 0; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r.n = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()); return r; };
  const log10 = Math.log10, db = p => 10 * log10(p + 1e-15);

  /** 触り方。人の指らしく、間隔を揺らす */
  function gesture(job, seed) {
    const r = rnd(seed * 977 + 5), [kind, mat] = job.split(':'), out = [], put = (t, m) => out.push({ t, m, pan: mat ? 0 : PAN[TOYS.indexOf(m)] });
    const finger = (rate, end, jit, choose) => { let t = .1 + r() / rate, last = null; while (t < end) { let m = choose(); while (!mat && m === last) m = choose(); put(t, m); last = m; t += Math.max(.045, (1 + jit * Math.max(-2.5, Math.min(2.5, r.n()))) / rate); } };
    const any = () => mat || TOYS[Math.floor(r() * 8)];
    let dur = 8;
    if (kind === 'gentle') { dur = 20; finger(1.2, dur, .25, any); }
    if (kind === 'calm') finger(1.2, dur, .25, any);
    if (kind === 'one') finger(10, dur, .12, any);
    if (kind === 'tri') for (let k = 0; k < 3; k++) finger(8, dur, .15, any);
    if (kind === 'roam') for (let k = 0; k < 3; k++) finger(4, dur, .2, any);
    if (kind === 'palm') for (let k = 0; k < 8; k++) for (const m of TOYS) put(.2 + k + Math.max(-.03, Math.min(.03, r.n() * .012)), m);
    return { taps: out.sort((a, b) => a.t - b.t), dur };
  }

  function exit(c, comp, seed) {
    Snd.build(c, c.destination, { seed });
    if (comp) { Snd.master.disconnect(); const k = c.createDynamicsCompressor(); k.threshold.value = -3; k.knee.value = 0; k.ratio.value = 20; k.attack.value = .003; k.release.value = .25; Snd.master.connect(k); k.connect(c.destination); }
  }
  /** 1回ぶん。触った瞬間ごとに書き出しを止めて鳴らす（遊んでいる時と同じ順番になり、終わった音も片づく） */
  async function render(pol, job, seed) {
    const g = gesture(job, seed), c = new OfflineAudioContext(2, (g.dur + 1.5) * SR, SR); exit(c, pol.comp, seed);
    const real = Snd.strike, rf = Snd.fade, p = pol.make(seed), ans = [], list = [], cuts = []; let last = null;
    Snd.strike = o => { last = { ...o, seed: o.seed ?? 50000 + list.length }; const h = real(last); last.h = h; last.cutAt = null; list.push(last); return h; };
    Snd.fade = (h, t, tau = .025) => { const i = list.findIndex(o => o.h === h); h.cut = list[i].cutAt = t; list[i].cutTau = tau; cuts.push({ i, t, tau }); return rf(h, t, tau); };
    await walk(c, g.taps, q => { last = null; const a = p.tap(q.m, { now: q.t, v: 1, pan: q.pan }); ans.push(a && { t: a.t, f: last.f, m: q.m, v: last.v }); });
    const buf = await c.startRendering(); Snd.strike = real; Snd.fade = rf;
    return { g, ans, list, cuts, L: buf.getChannelData(0), R: buf.getChannelData(1) };
  }
  /** 同じ打音を鳴らし直す。cut:false＝途中で消さない。tone:true＝ざらざら音を抜いて、高さのある音だけにする */
  async function replay(a, pol, seed, { cut, tone }) {
    const c = new OfflineAudioContext(2, a.L.length, SR); exit(c, pol.comp, seed); const hs = [];
    const ev = a.list.map((o, i) => ({ t: o.t, i })).concat(cut ? a.cuts.map(k => ({ t: k.t, k })) : []).sort((x, y) => x.t - y.t || (x.k ? 1 : 0) - (y.k ? 1 : 0));
    await walk(c, ev, e => { if (e.k) return hs[e.k.i] && Snd.fade(hs[e.k.i], e.k.t, e.k.tau); const { h, cutAt, cutTau, ...o } = a.list[e.i], m = MATERIAL[o.mat]; if (tone && !m.modes && !m.bub) return; hs[e.i] = Snd.strike(tone ? { ...o, table: { ...m, hit: undefined, grain: undefined } } : o); });
    const buf = await c.startRendering(); return { L: buf.getChannelData(0), R: buf.getChannelData(1) };
  }
  async function walk(c, evs, f) { const Q = 128 / SR, by = new Map(); for (const e of evs) { const k = Math.max(0, Math.floor((e.t - .003) / Q)); (by.get(k) || by.set(k, []).get(k)).push(e); } for (const [k, l] of by) { if (!k) l.forEach(f); else c.suspend(k * Q).then(() => { l.forEach(f); c.resume(); }); } }
  const mix = a => a.L.map((v, i) => (v + a.R[i]) / 2);

  /* 音量：BS.1770（K特性、400ms、100msごと、二段の足切り） */
  function kfilter(x) {
    let K = Math.tan(Math.PI * 1681.974450955533 / SR), Q = .7071752369554196, V = Math.pow(10, 3.999843853973347 / 20), B = Math.pow(V, .4996667741545416), z = 1 + K / Q + K * K;
    const a = [(V + B * K / Q + K * K) / z, 2 * (K * K - V) / z, (V - B * K / Q + K * K) / z, 2 * (K * K - 1) / z, (1 - K / Q + K * K) / z];
    K = Math.tan(Math.PI * 38.13547087602444 / SR); Q = .5003270373238773; z = 1 + K / Q + K * K; const e = [2 * (K * K - 1) / z, (1 - K / Q + K * K) / z], y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, u1 = 0, u2 = 0, w1 = 0, w2 = 0;
    for (let i = 0; i < x.length; i++) { const s = x[i], u = a[0] * s + a[1] * x1 + a[2] * x2 - a[3] * u1 - a[4] * u2, w = u - 2 * u1 + u2 - e[0] * w1 - e[1] * w2; x2 = x1; x1 = s; u2 = u1; u1 = u; w2 = w1; w1 = w; y[i] = w; }
    return y;
  }
  function loud(L, R) {
    const a = kfilter(L), b = kfilter(R), H = SR / 10, n = Math.floor(L.length / H), e = new Float64Array(n);
    for (let k = 0; k < n; k++) { let s = 0; for (let i = k * H; i < k * H + H; i++) s += a[i] * a[i] + b[i] * b[i]; e[k] = s / H; }
    const m = []; for (let k = 3; k < n; k++) m.push((e[k] + e[k - 1] + e[k - 2] + e[k - 3]) / 4);
    const lk = p => -.691 + 10 * log10(p + 1e-15), mean = l => l.reduce((s, v) => s + v, 0) / (l.length || 1), g1 = m.filter(p => lk(p) > -70), rel = lk(mean(g1)) - 10;
    return { max: lk(Math.max(...m)), avg: lk(mean(g1.filter(p => lk(p) > rel))) };
  }

  /* 周波数へ：自作の FFT。N は2のべき */
  const plans = {};
  function plan(N) { if (plans[N]) return plans[N]; const c = new Float64Array(N / 2), s = new Float64Array(N / 2), w = new Float64Array(N), rev = new Uint32Array(N), bits = Math.log2(N); for (let i = 0; i < N / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / N); s[i] = Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); let q = 0; for (let b = 0; b < bits; b++) q |= (i >> b & 1) << (bits - 1 - b); rev[i] = q; } return plans[N] = { c, s, w, rev, re: new Float64Array(N), im: new Float64Array(N) }; }
  function power(x, at, N, out) {
    const { c, s, w, rev, re, im } = plan(N);
    for (let i = 0; i < N; i++) { const k = at + i; re[rev[i]] = (k >= 0 && k < x.length ? x[k] : 0) * w[i]; im[i] = 0; }
    for (let h = 1, st = N / 2; h < N; h *= 2, st /= 2) for (let i = 0; i < N; i += 2 * h) for (let j = 0; j < h; j++) { const p = i + j, q = p + h, cr = c[j * st], ci = -s[j * st], a = re[q] * cr - im[q] * ci, b = re[q] * ci + im[q] * cr; re[q] = re[p] - a; im[q] = im[p] - b; re[p] += a; im[p] += b; }
    const k = 16 / (N * N); for (let i = 0; i <= N / 2; i++) out[i] = (re[i] * re[i] + im[i] * im[i]) * k;   // 正弦波の振幅の2乗になる目盛り
    return out;
  }

  /** にごり（参考）：0.17秒ごとの山どうしの、Plomp–Levelt の近さ（Hutchinson–Knopoff の式。臨界帯域 1.72·f^0.65）。
   *  音量で割った値なので、「小さくしたから濁らない」は数えない。全体は音の強さで重みづけ。
   *  高さがすべる音（水・ゴム）と低い連打（太鼓）では、1つの音でも山が割れて大きく出るので、合否には使わない */
  function rough(x) {
    const N = 8192, P = new Float64Array(N / 2 + 1); let num = 0, den = 0, worst = [];
    for (let at = 0; at + N <= x.length; at += 2048) {
      power(x, at, N, P); let top = 0; for (let i = 8; i < 1700; i++) if (P[i] > top) top = P[i]; if (top < 1e-7) continue;
      let pk = []; for (let i = 8; i < 1700; i++) if (P[i] > top * 1e-4 && P[i] > P[i - 1] && P[i] >= P[i + 1]) { const a = Math.log(P[i - 1] + 1e-20), b = Math.log(P[i]), c = Math.log(P[i + 1] + 1e-20), d = .5 * (a - c) / (a - 2 * b + c); pk.push([(i + d) * SR / N, Math.sqrt(P[i])]); }
      pk = pk.sort((a, b) => b[1] - a[1]).slice(0, 30); let n = 0, e = 0;
      for (let i = 0; i < pk.length; i++) { e += pk[i][1] ** 2; for (let j = 0; j < i; j++) { const y = Math.abs(pk[i][0] - pk[j][0]) / (1.72 * Math.pow((pk[i][0] + pk[j][0]) / 2, .65)); if (y < 1.2) { const u = y / .25 * Math.exp(1 - y / .25); n += pk[i][1] * pk[j][1] * u * u; } } }
      num += n; den += e; worst.push([n / e, e]);
    }
    worst = worst.filter(w => w[1] > den / worst.length * .1).map(w => w[0]).sort((a, b) => a - b);
    return { mean: num / (den || 1), p90: worst[Math.floor(worst.length * .9)] || 0, abs: db(num / (x.length / 2048)) };
  }

  /** にごり（合否に使う）：同じ式を、鳴らした部分音の一覧（高さ・大きさ・消え方・途中で消した時刻）へ当てる */
  function roughParts(list, end) {
    let num = 0, den = 0;
    for (let t = .1; t < end; t += .02) {
      const pk = []; for (const { h, cutAt, cutTau } of list) if (h.t <= t) for (const p of h.parts) { const s = p.t ?? h.t; if (s > t) continue; let a = p.a / h.v * h.base * Math.exp(-(t - s) / p.tau); if (cutAt != null && t > cutAt) a *= Math.exp(-(t - cutAt) / cutTau); if (a > 1e-3) pk.push([p.f, a]); }
      pk.sort((a, b) => b[1] - a[1]); if (pk.length > 40) pk.length = 40;
      for (let i = 0; i < pk.length; i++) { den += pk[i][1] ** 2; for (let j = 0; j < i; j++) { const y = Math.abs(pk[i][0] - pk[j][0]) / (1.72 * Math.pow((pk[i][0] + pk[j][0]) / 2, .65)); if (y < 1.2) { const u = y / .25 * Math.exp(1 - y / .25); num += pk[i][1] * pk[j][1] * u * u; } } }
    }
    return num / (den || 1);
  }

  /* 耳の帯域（ERB）36本 */
  const erb = f => 21.4 * log10(1 + .00437 * f), inv = e => (Math.pow(10, e / 21.4) - 1) / .00437, BANDS = 36, E0 = erb(60), E1 = erb(14000);
  function bands(x, at, N) { const P = power(x, at, N, new Float64Array(N / 2 + 1)), o = new Float64Array(BANDS); for (let i = 1; i <= N / 2; i++) { const b = Math.floor((erb(i * SR / N) - E0) / (E1 - E0) * BANDS); if (b >= 0 && b < BANDS) o[b] += P[i]; } return o; }
  /** 耳で分かる返事か：鳴り始めの前後21msを比べ、どこかの帯域が3dB以上ふくらむ */
  function heard(x, t) { const N = 1024, i = Math.round(t * SR), a = bands(x, i - N, N); for (const d of [0, 960, 1920, 2880]) { const b = bands(x, i + d, N), top = Math.max(...b); for (let k = 0; k < BANDS; k++) if (b[k] > top * 1e-3 && b[k] > 1e-7 && b[k] > 2 * a[k]) return true; } return false; }

  /** 機械っぽさ：続く2打の頭80msの、波形とスペクトルの似すぎ具合（1＝同じ） */
  function same(x, ts) {
    const D = 4, y = new Float32Array(Math.floor(x.length / D)); for (let i = 0; i < y.length; i++) y[i] = (x[4 * i] + x[4 * i + 1] + x[4 * i + 2] + x[4 * i + 3]) / 4;
    const W = 960, corr = (a, b) => { let best = 0; for (let l = -24; l <= 24; l++) { let s = 0, p = 0, q = 0; for (let i = 0; i < W; i++) { const u = y[a + i] || 0, v = y[b + l + i] || 0; s += u * v; p += u * u; q += v * v; } best = Math.max(best, s / Math.sqrt(p * q + 1e-20)); } return best; };
    const at = ts.map(t => Math.round(t * SR / D)), spec = ts.map(t => { const b = bands(x, Math.round(t * SR), 4096), top = Math.max(...b) + 1e-15; const v = Array.from(b, p => Math.max(-40, db(p / top))), m = v.reduce((s, z) => s + z, 0) / BANDS; return v.map(z => z - m); });
    const cos = (a, b) => { let s = 0, p = 0, q = 0; for (let i = 0; i < BANDS; i++) { s += a[i] * b[i]; p += a[i] ** 2; q += b[i] ** 2; } return s / Math.sqrt(p * q + 1e-15); };
    let w = 0, f = 0, near = 0, n = 0, step = Math.max(1, Math.floor(ts.length / 60));
    for (let i = 1; i < ts.length; i += step) { w += corr(at[i - 1], at[i]); f += cos(spec[i - 1], spec[i]); n++; let b = 0; for (let k = 1; k <= 6 && i - k >= 0; k++) b = Math.max(b, cos(spec[i - k], spec[i])); near += b; }
    return n ? { wave: w / n, spec: f / n, near6: near / n } : null;
  }

  /** 消した瞬間（-2〜+20ms）に、6kHzより上がどれだけあるか */
  function hiAt(x, ts) { const P = new Float64Array(513); let s = 0; for (const t of ts) { power(x, Math.round((t + .009) * SR) - 512, 1024, P); for (let i = 128; i <= 512; i++) s += P[i]; } return s / (ts.length || 1); }

  function most(list, from, to, w) { const ev = []; for (const h of list) { const a = from(h), b = to(h); if (b > a) ev.push([a, w(h)], [b, -w(h)]); } ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, m = 0; for (const [, d] of ev) m = Math.max(m, n += d); return m; }

  async function one(name, job, seed, cfg, full = true) {
    const pol = cfg ? { make: POLICY.touch(cfg) } : POLICY.list[name], a = await render(pol, job, seed); POLICY.set({});
    const { g, ans } = a, log = a.list.map(o => o.h), fades = a.cuts.map(k => k.t), mono = mix(a), n = g.taps.length;
    let own = 0, quick = 0, ear = 0, merged = 0, lost = 0; const lag = [];
    g.taps.forEach((q, i) => {
      const r = ans[i];
      if (r && r.t - q.t <= .2) { own++; lag.push((r.t - q.t) * 1e3); if (r.t - q.t <= .03) quick++; if (heard(mono, r.t)) ear++; }
      else if (ans.some((z, k) => z && g.taps[k].m === q.m && Math.abs(z.t - q.t) <= .031)) merged++;                     // 同じ物が前後30ms以内に鳴っている
      else lost++;
    });
    lag.sort((x, y) => x - y); const peak = a.L.reduce((m, v, i) => Math.max(m, Math.abs(v), Math.abs(a.R[i])), 0); let hit = 0, on = 0; for (let i = 0; i < a.L.length; i++) for (const v of [a.L[i], a.R[i]]) { const z = Math.abs(v); if (z > .003) on++; if (z > .5) hit++; }
    const seq = ans.filter(Boolean), cents = [...new Set(seq.map(z => z.m + Math.round(12 * Math.log2(z.f / 73.42))))], order = [...seq].sort((x, y) => x.t - y.t);
    const out = {
      taps: n, played: seq.length, own: own / n, quick: quick / n, heard: ear / n, merged: merged / n, lost: lost / n, lagMid: lag[lag.length >> 1] || 0, lag95: lag[Math.floor(lag.length * .95)] || 0,
      // 鳴っている数：消しかけを含む／消しかけを除く。音源は、消しかけも含めた実際の数
      voices: most(log, h => h.t, h => h.end, () => 1), solid: most(log, h => h.t, h => Math.min(h.cut ?? 9e9, h.t + 4.6 * h.tau, h.end), () => 1), sources: most(log, h => h.t, h => h.end, h => h.n), cuts: fades.length,
      ...(l => ({ max: l.max, avg: l.avg }))(loud(a.L, a.R)), v: seq.reduce((s, z) => s + z.v, 0) / (seq.length || 1), vMin: Math.min(...seq.map(z => z.v)),
      rough: roughParts(a.list, g.dur + 1), pitches: cents.length, same: job.includes(':') ? same(mono, order.map(z => z.t)) : null, peak, clip: hit / (on || 1),
    };
    if (full) out.roughSpec = rough(mix(await replay(a, pol, seed, { cut: true, tone: true }))).mean;
    if (fades.length && full) { const m = mix(await replay(a, pol, seed, { cut: false })); out.click = db(hiAt(mono, fades)) - db(hiAt(m, fades)); }
    return out;
  }

  /** プチ音の単体試験：高い倍音とぶつかる音を抜いた1音を、鳴り始めて70msで消す。4kHzより上に出た物が、消す前の音より何dB下か */
  async function clickSolo(tau, mat) {
    const m = MATERIAL[mat], t0 = .1, cut = .17; let f = Snd.freq(m.walk[2]);
    const table = { ...m, hit: undefined, grain: undefined, wah: undefined, modes: m.modes && m.modes.filter(q => q[0] * f < 2200), bub: m.bub }, c = new OfflineAudioContext(1, SR, SR); Snd.build(c, c.destination, { seed: 3, wet: 0 });
    const h = Snd.strike({ mat, table, t: t0, f, deg: m.walk[2], seed: 3 }); if (tau) Snd.fade(h, cut, tau);
    const x = (await c.startRendering()).getChannelData(0), P = new Float64Array(1025); let hi = 0, all = 0;
    for (let k = 0; k < 4; k++) { power(x, Math.round((cut + k * .01) * SR) - 1024, 2048, P); let s = 0; for (let i = 171; i <= 1024; i++) s += P[i]; hi = Math.max(hi, s); }
    power(x, Math.round((cut - .045) * SR), 2048, P); for (let i = 1; i <= 1024; i++) all += P[i]; return db(hi) - db(all);
  }
  window.MASH = { rough, roughParts, exit, SR, mix, one, render, clickSolo, gesture, loud, TOYS };
}

const SRC = ['js/snd/material.js', 'js/snd/core.js', 'js/snd/touch.js', 'measure/policies.js'], snap = () => SRC.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8'));
/** src＝測り始めに控えた中身。ほかの担当が直している最中でも、1回の測定は同じ中身で通す */
export async function boot(src = snap()) {
  const o = await open('measure/policies.js'); for (const content of src) await o.page.addScriptTag({ content });
  await o.page.evaluate(`(${pageCode})()`); return o;
}
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };

/** 仕事の一覧を受け取って測る子。順番待ちの1枠を使う */
async function child(file) {
  const { jobs, src } = JSON.parse(fs.readFileSync(file)), o = await boot(src), out = [];
  for (const j of jobs) { const r = j.solo ? await o.page.evaluate(([t, m]) => MASH.clickSolo(t, m), j.solo) : await o.page.evaluate(([n, b, s, c, f]) => MASH.one(n, b, s, c, f), [j.name, j.job, j.seed, j.cfg || null, j.full]); out.push({ ...j, r }); }
  if (o.errors.length) console.error(o.errors.join('\n')); await o.close(); fs.writeFileSync(file + '.out', JSON.stringify(out));
}
/** 仕事を3つに分け、それぞれ順番待ちに並べる */
export async function run(jobs, src, ways = 3) {
  const cost = j => j.solo ? 1 : (j.job === 'gentle' ? 5 : j.job.startsWith('tri') ? 6 : 4), piles = Array.from({ length: ways }, () => ({ n: 0, l: [] })); for (const j of [...jobs].sort((a, b) => cost(b) - cost(a))) { const p = piles.sort((a, b) => a.n - b.n)[0]; p.l.push(j); p.n += cost(j); }
  fs.mkdirSync(TMP, { recursive: true }); const id = process.pid;
  const parts = await Promise.all(piles.map((p, i) => new Promise((ok, no) => { const f = path.join(TMP, `part-${id}-${i}.json`); fs.writeFileSync(f, JSON.stringify({ jobs: p.l, src })); spawn(path.join(ROOT, 'tools/slot.sh'), ['node', ME, '--child', f], { stdio: ['ignore', 'inherit', 'inherit'] }).on('exit', c => { if (c) return no(new Error('子が失敗')); const r = JSON.parse(fs.readFileSync(f + '.out')); fs.rmSync(f); fs.rmSync(f + '.out'); ok(r); }); })));
  return parts.flat();
}

/* ---- まとめ ---- */
const med = l => { const s = l.filter(v => v != null).sort((a, b) => a - b); return s.length ? s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 : null; }, mean = l => l.reduce((a, b) => a + b, 0) / l.length, r2 = v => v == null ? null : +v.toFixed(Math.abs(v) < 1 ? 3 : 2);
export const HARD = [...REP.map(m => 'one:' + m), ...REP.map(m => 'tri:' + m), 'roam', 'palm'];
/** 1つの方式の全結果から、触り方ごとの中央と最悪、合格の線の成否を出す */
export function digest(rows) {
  const by = {}; for (const { job, r } of rows) (by[job] ||= []).push(r);
  const val = (r, k) => k.split('.').reduce((o, p) => o?.[p], r), table = {}, KEYS = ['taps', 'played', 'own', 'quick', 'heard', 'merged', 'lost', 'lagMid', 'lag95', 'voices', 'solid', 'sources', 'cuts', 'max', 'avg', 'v', 'vMin', 'rough', 'roughSpec', 'pitches', 'same.wave', 'same.spec', 'same.near6', 'peak', 'clip', 'click'];
  for (const j in by) { table[j] = {}; for (const k of KEYS) { const l = by[j].map(r => val(r, k)).filter(v => v != null); if (l.length) table[j][k] = r2(med(l)); } table[j].maxWorst = r2(Math.max(...by[j].map(r => r.max))); table[j].ownWorst = r2(Math.min(...by[j].map(r => r.own))); }
  const g = table.gentle, hard = HARD.filter(j => table[j]), one = Object.keys(table).filter(j => j.startsWith('one:')); if (g) for (const j of hard) { table[j].overGentle = r2(table[j].maxWorst - g.max); const c = table['calm:' + j.split(':')[1]]; if (c) table[j].overSameToy = r2(table[j].maxWorst - c.max); }
  const worst = (k, f = Math.max) => { const l = hard.map(j => table[j][k]).filter(v => v != null); return l.length ? r2(f(...l)) : null; };
  return { sum: { answer1finger: r2(Math.min(...one.map(j => table[j].ownWorst))), overGentle: worst('overGentle'), overGentleAt: hard.reduce((a, b) => (table[b].overGentle > (table[a]?.overGentle ?? -99) ? b : a), hard[0]), overSameToy: worst('overSameToy'), rough: r2(mean(hard.map(j => table[j].rough))), click: worst('click'), voices: worst('voices'), solid: worst('solid'), sources: worst('sources'), clip: worst('clip'), lostWorst: worst('lost') }, table };
}
export const judge = (s, ref) => ({ answer: s.answer1finger >= .95, loud: s.overGentle <= 3, rough: s.rough < ref.rough, click: (s.click ?? 0) <= 1 });
const plan = (names, seeds, jobs, cfg) => names.flatMap(name => seeds.flatMap((seed, i) => jobs.map(job => ({ name, job, seed, full: i === 0, cfg }))));
const GROUP = { core: [['none', 'plink', 'o06', 'touch'], [...JOBS, ...REP.map(m => 'calm:' + m)]], cut: [['touch-walk', 'touch-guard', 'touch-calm', 'touch-purse', 'touch-budget', 'touch-spread'], JOBS], ref: [['plinkComp', 'plinkFlat'], JOBS] };

if (args[0] === '--child') await child(args[1]);
else if (args[0] === '--try') {
  const sets = {}; for (let i = 1; i < args.length; i += 2) sets[args[i]] = JSON.parse(args[i + 1]);
  const seeds = opt('--seeds') ? JSON.parse(opt('--seeds')) : TUNE, src = snap(); delete sets['--seeds'];
  // --patch [[元の式, 直した式]…]：touch.js は書き換えず、控えの上だけで式の直しを試す
  if (sets['--patch']) { for (const [a, b] of sets['--patch']) { if (!src[2].includes(a)) throw new Error('見つからない: ' + a); src[2] = src[2].replace(a, b); } delete sets['--patch']; }
  const res = await run([...plan(['plink'], seeds, HARD.concat('gentle')).map(j => ({ ...j, full: false })), ...Object.entries(sets).flatMap(([n, cfg]) => plan([n], seeds, HARD.concat('gentle'), cfg).map(j => ({ ...j, full: false })))], src);
  const D = {}; for (const n of ['plink', ...Object.keys(sets)]) D[n] = digest(res.filter(r => r.name === n));
  for (const n in D) { console.log(n, JSON.stringify(D[n].sum), JSON.stringify(judge(D[n].sum, D.plink.sum))); console.log('   おだやか比', HARD.map(j => j + ' ' + D[n].table[j].overGentle).join('  ')); console.log('   にごり', HARD.map(j => j + ' ' + D[n].table[j].rough).join('  ')); console.log('   強さ 中央/最小', HARD.map(j => j + ' ' + D[n].table[j].v + '/' + D[n].table[j].vMin).join('  ')); console.log('   返事なし', HARD.map(j => j + ' ' + D[n].table[j].lost).join('  '), ' 耳で分かる', HARD.map(j => D[n].table[j].heard).join(' ')); }
} else if (args.length) {
  const src = snap(), out = path.join(ROOT, 'results/mash.json'), t0 = Date.now(), old = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {}, J = { ...old, how: old.how || '', seeds: SEEDS, policies: old.policies || {} };
  for (const g of args) { const [names, jobs] = GROUP[g], res = await run([...plan(names, SEEDS, jobs), ...(g === 'core' ? ['plink .0025', 'o06 .015', 'touch .025', '消さない 0'].flatMap(k => ['metal', 'glass', 'drum', 'rubber'].map(m => ({ solo: [+k.split(' ')[1], m], label: k.split(' ')[0] }))) : [])], src); for (const n of names) J.policies[n] = digest(res.filter(r => r.name === n)); if (g === 'core') { J.clickSolo = {}; for (const r of res.filter(r => r.solo)) (J.clickSolo[r.label] ||= {})[r.solo[1]] = r2(r.r); } }
  const ref = J.policies.plink?.sum; if (ref) for (const n in J.policies) J.policies[n].pass = judge(J.policies[n].sum, ref);
  J.measuredAt = new Date().toISOString(); J.materialCal = Object.fromEntries([...src[0].matchAll(/^  (\w+): \{[\s\S]*?cal: (-?[\d.]+)/gm)].map(m => [m[1], +m[2]])); J.srcHash = createHash('sha1').update(src.slice(0, 3).join()).digest('hex').slice(0, 10); J.touchCfg = src[2].match(/const CFG = (\{.*?\})/)[1];
  fs.writeFileSync(out, JSON.stringify(J, null, 1)); console.log(`${args} ${((Date.now() - t0) / 1000).toFixed(0)}秒`);
  for (const n in J.policies) console.log(n.padEnd(13), JSON.stringify(J.policies[n].sum), Object.entries(J.policies[n].pass || {}).map(([k, v]) => k + (v ? '○' : '×')).join(' '));
}
