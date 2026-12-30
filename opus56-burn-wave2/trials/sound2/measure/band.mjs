/* 合奏と出来事の音の実測。node measure/band.mjs [調べる物,… png=置き場所]
 * 音は OfflineAudioContext で実物のコードから書き出し、ここで大きさ（BS.1770）と帯域を計算する */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { open, ROOT } from '../tools/lib.mjs';
const arg = process.argv.slice(2), PNG = (arg.find(a => a.startsWith('png=')) || '').slice(4), want = (arg.find(a => !a.includes('=')) || 'growth,solo,parts,songs,cues,touch,blend,late').split(',');
const FS = 48000, ORDER = ['wood', 'drum', 'metal', 'rubber', 'water', 'beans', 'glass', 'paper'], r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

/* ---- 計算 ---- */
function biquad(x, [b0, b1, b2, a1, a2]) { const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const K1 = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585], K2 = [1, -2, 1, -1.99004745483398, .99007225036621];
/** 全体の大きさ（途切れを除く）と、0.4秒ごとの最大 */
function loud(w) {
  const k = w.map(c => biquad(biquad(c, K1), K2)), N = FS * .4, H = FS * .1, ms = [];
  for (let s = 0; s + N <= k[0].length; s += H) { let e = 0; for (const c of k) for (let i = s; i < s + N; i++) e += c[i] * c[i]; ms.push(e / N); }
  const L = e => e > 0 ? -.691 + 10 * Math.log10(e) : -120, avg = a => a.reduce((p, c) => p + c, 0) / (a.length || 1), a = ms.filter(e => L(e) > -70), th = L(avg(a)) - 10, b = a.filter(e => L(e) > th);
  return { I: r1(L(avg(b))), M: r1(L(Math.max(...ms, 0))) };
}
const peak = w => { let p = 0; for (const c of w) for (const v of c) p = Math.max(p, Math.abs(v)); return r1(20 * Math.log10(p || 1e-9)); };
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let L = 2; L <= n; L <<= 1) { const a = -2 * Math.PI / L; for (let k = 0; k < L / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = 0; i < n; i += L) { const p = i + k, q = p + L / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } } }
function spec(w, at, N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = ((w[0][at + i] || 0) + (w[1][at + i] || 0)) * .5 * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); const p = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) p[i] = (re[i] ** 2 + im[i] ** 2) / N / N; return p; }
const EDGE = [60, 120, 200, 320, 500, 800, 1250, 2000, 3200, 5000, 8000, 16000];
function bands(w, from = 0, to = w[0].length, N = 4096) { const e = new Float64Array(EDGE.length - 1); for (let s = Math.max(0, from); s < to; s += N / 2) { const p = spec(w, s, N); for (let i = 1; i < N / 2; i++) { const f = i * FS / N, k = EDGE.findIndex(x => f < x) - 1; if (k >= 0) e[k] += p[i]; } } return e; }
const db = e => 10 * Math.log10(e + 1e-14), BN = EDGE.slice(0, -1).map((e, i) => `${e}-${EDGE[i + 1]}`);

/* ---- 絵にする：横＝時間、縦＝高さ（60Hz〜16kHz、対数。線は100Hzから1オクターブごと） ---- */
function png(file, w, secs = w[0].length / FS) {
  if (!PNG) return; const W = 1100, H = 360, N = 4096, px = Buffer.alloc((W * 3 + 1) * H), oct = f => H * (1 - Math.log(f / 60) / Math.log(16000 / 60));
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b) >>> 0, b.length + 4); return o; }, line = new Set([100, 200, 400, 800, 1600, 3200, 6400, 12800].map(f => Math.round(oct(f))));
  for (let x = 0; x < W; x++) { const p = spec(w, Math.floor(x / W * secs * FS) - N / 2, N); for (let y = 0; y < H; y++) { const i = 60 * Math.pow(16000 / 60, 1 - y / H) * N / FS, a = Math.floor(i), v = Math.max(0, Math.min(1, (db(p[a] * (1 - i + a) + p[a + 1] * (i - a)) + 105) / 70)), o = y * (W * 3 + 1) + 1 + x * 3; px[o] = 255 * Math.min(1, v * 1.6); px[o + 1] = Math.max(line.has(y) ? 90 : 0, 255 * Math.max(0, v * 1.6 - .6)); px[o + 2] = 255 * (v < .5 ? v : 1 - v); } }
  const h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(path.join(PNG, file + '.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', h), ch('IDAT', zlib.deflateSync(px)), ch('IEND', Buffer.alloc(0))]));
}

/* ---- 音を書き出す側（ブラウザの中） ---- */
const o = await open('js/snd/material.js');
for (const f of ['material', 'core', 'touch', 'band', 'cues']) await o.page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, `js/snd/${f}.js`), 'utf8') });
await o.page.evaluate(src => {
  window.VOL0 = Object.fromEntries(Object.entries(Band.part).map(([m, p]) => [m, p.v]));
  /** q = {secs, seed, scale, who, only, vol0:合奏を消す, tap0:触る音を消す, taps:[[t,mat]], cue:[名前,引数…], gap:[from,to], fin} */
  window.render = async q => {
    const c = new OfflineAudioContext(2, 48000 * q.secs, 48000); Snd.build(c, c.destination, { seed: q.seed || 3 }); Snd.scale(q.scale || 0); Touch.reset(); Touch.chord = Band.snap;
    for (const m in VOL0) Band.part[m].v = q.vol0 || q.only && q.only !== m ? [0, 0] : VOL0[m];
    const out = { src: 0, notes: [], ms: 0, n: 0 }; if (q.tap0) Snd.tapOut.gain.value = 0;
    if (q.who) { Band.start(0, q.seed || 3); q.who.forEach(m => Band.join(m)); }
    if (q.cue) { (0, eval)(src); for (const a of q.cue) Cue[a[0]](...a.slice(1)); out.src = Snd.live.reduce((a, h) => a + h.n, 0); }
    const taps = (q.taps || []).slice(); let fin = q.fin;
    for (let t = 0; t < q.secs - .3; t += .02) {
      if (q.gap && t > q.gap[0] && t < q.gap[1]) continue;
      while (taps.length && taps[0][0] <= t) Touch.tap(taps.shift()[1], { now: t + .004 });
      if (fin && t >= fin) { out.fin = Object.assign({}, Band.finale(t)); fin = 0; }
      const a = performance.now(); if (Band.on) Band.update(t); out.ms += performance.now() - a; out.n++;
      for (const h of Snd.live) if (!h.seen) { h.seen = 1; out.notes.push([h.mat, h.t, h.prio]); }
      if (!q.cue) out.src = Math.max(out.src, Snd.sources(t));
    }
    Band.stop(); const b = await c.startRendering(), i8 = new Uint8Array(48000 * q.secs * 8), f = new Float32Array(i8.buffer); f.set(b.getChannelData(0)); f.set(b.getChannelData(1), 48000 * q.secs);
    let s = ''; for (let i = 0; i < i8.length; i += 32768) s += String.fromCharCode.apply(null, i8.subarray(i, i + 32768)); out.wav = btoa(s); return out;
  };
}, fs.readFileSync(path.join(ROOT, 'js/snd/cues.js'), 'utf8'));      // 間引きの時計を毎回新しくするため、読み直して使う
async function render(q) { const r = await o.page.evaluate(q => window.render(q), q), b = Buffer.from(r.wav, 'base64'), f = new Float32Array(new Uint8Array(b).buffer), n = f.length / 2; return { ...r, w: [f.subarray(0, n), f.subarray(n)] }; }

const file = path.join(ROOT, 'results/band.json'), R = {}; R.at = new Date().toISOString(); R.cal = await o.page.evaluate(() => Object.fromEntries(Object.entries(MATERIAL).map(([k, v]) => [k, v.cal])));
const M = Object.keys(R.cal), T0 = Date.now(), save = () => { const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {}; fs.writeFileSync(file, JSON.stringify(Object.assign(old, { at: R.at, cal: R.cal }, ...want.concat('touchAll', 'bandOwner').map(k => R[k] ? { [k]: R[k] } : {})), null, 1)); }, lap = n => { save(); console.log(`-- ${n} ${((Date.now() - T0) / 1000).toFixed(1)}s`); };

if (want.includes('growth')) {
  R.growth = [];
  for (let n = 1; n <= 8; n++) { const r = await render({ secs: 24, seed: 3, who: ORDER.slice(0, n) }), l = loud(r.w), e = bands(r.w), top = Math.max(...e); R.growth.push({ n, add: ORDER[n - 1], LUFS: l.I, maxM: l.M, peak: peak(r.w), bandsFilled: [...e].filter(x => db(x) > db(top) - 25).length, notesPerBar: r1(r.notes.length / 9.8), maxSources: r.src, msPerUpdate: r2(r.ms / r.n) }); png(`grow${n}`, r.w, 20); }
  console.table(R.growth); lap('growth');
}
if (want.includes('solo')) { R.solo = {}; for (const m of ORDER) { const r = await render({ secs: 22, seed: 3, who: [m] }), l = loud(r.w); R.solo[m] = { LUFS: l.I, maxM: l.M, peak: peak(r.w), maxSources: r.src }; png('solo-' + m, r.w, 20); } console.table(R.solo); lap('solo'); }
if (want.includes('parts')) {
  const E = {}, P = {}, tot = new Float64Array(BN.length);
  for (const m of ORDER) { const r = await render({ secs: 24, seed: 3, who: ORDER, only: m }), l = loud(r.w); E[m] = bands(r.w); E[m].forEach((x, i) => tot[i] += x); P[m] = { LUFS: l.I, notesPerBar: r1(r.notes.filter(n => n[0] === m).length / 9.8) }; }
  // 帯域ごとに、いちばん大きい子が全体の何割を占めるか＝1に近いほど、ぶつかっていない
  for (const m of ORDER) { const s = E[m].reduce((a, b) => a + b, 0), k = E[m].indexOf(Math.max(...E[m])); P[m].main = BN[k]; P[m].share = r2(E[m][k] / tot[k]); BN.forEach((b, i) => P[m][b] = Math.round(db(E[m][i] / s))); }
  R.parts = P; R.bandOwner = Object.fromEntries(BN.map((b, i) => { const a = ORDER.map(m => [m, E[m][i] / tot[i]]).sort((x, y) => y[1] - x[1]); return [b, a.slice(0, 2).map(x => `${x[0]} ${Math.round(x[1] * 100)}%`).join(' / ')]; }));
  console.table(P); console.log(R.bandOwner); lap('parts');
}
if (want.includes('songs')) {
  const list = await o.page.evaluate(() => { const out = []; for (let sc = 0; sc < 4; sc++) for (let seed = 1; seed <= 20; seed++) { Snd.scale(sc); const a = performance.now(), s = Band.compose(seed); out.push({ sc, seed, tune: s.tune, ch: s.ch.map(c => c[1].map(x => (x + c[0]) % 5)), ms: performance.now() - a }); } Snd.scale(0); return out; });
  const per = list.map(s => { const n = s.tune.map((x, i) => [x, i]).filter(a => a[0] != null), strong = n.filter(a => a[1] % 4 === 0), ok = strong.filter(([x, i]) => s.ch[i >> 2].includes(((x % 5) + 5) % 5)).length, jumps = n.slice(1).map((a, i) => Math.abs(a[0] - n[i][0])); jumps.push(Math.abs(n[0][0] - n.at(-1)[0])); const v = n.map(a => a[0]); return { ...s, strong: ok / strong.length, jump: Math.max(...jumps), steps: jumps.filter(j => j <= 2).length / jumps.length, last: v.at(-1), range: Math.max(...v) - Math.min(...v), notes: n.length }; });
  const mm = k => [Math.min(...per.map(p => p[k])), Math.max(...per.map(p => p[k]))];
  R.songs = { count: per.length, strongOnChordWorst: r2(mm('strong')[0]), maxJumpSteps: mm('jump')[1], within2steps: r2(per.reduce((a, p) => a + p.steps, 0) / per.length), endsHome: per.filter(p => p.last === 0).length, range: mm('range'), notes: mm('notes'), different: new Set(per.map(p => p.tune.join())).size, composeMs: r1(mm('ms')[1]), examples: per.filter(p => p.seed < 4).map(p => `${p.sc}/${p.seed} ` + p.tune.map((x, i) => (i % 8 ? '' : '|') + (x == null ? '-' : x < 0 ? 'zy'[-1 - x] : x)).join('')) };
  console.log(R.songs); lap('songs');
}
if (want.includes('cues')) {
  const L = [['lid'], ['out', 0], ['out', 7], ...M.map(m => ['wake', m]), ['bead', 0, 0], ['bead', 30, 0], ['goal'], ['lamp', 0], ['lamp', 15], ...M.map(m => ['join', m]), ['rocket', 0], ...M.map(m => ['burst', m, 0]), ['star', 0], ['star', 23], ['stroke', .5], ['night'], ['home'], ['finale']], many = (n, k, f = i => [i]) => Array.from({ length: k }, (_, i) => [n, ...f(i)]);
  // 一度に多数：40粒が同時に落ちる、16個の電球、24個の星、8発の花火、なぞる指が一瞬で横切る
  L.push(many('bead', 40), many('lamp', 16), many('star', 24), M.map(m => ['burst', m, 0]), many('stroke', 40, i => [i / 40])); R.cues = {};
  for (const q of L) {
    const group = Array.isArray(q[0]), name = group ? `${q[0][0]} ×${q.length}同時` : q.slice(0, 2).join(' '), r = await render({ secs: q[0] === 'finale' ? 16 : 4, cue: group ? q : [q] }), l = loud(r.w), p = peak(r.w); let end = 0; const th = Math.pow(10, (p - 40) / 20); r.w[0].forEach((v, i) => { if (Math.abs(v) > th) end = i; });
    const e = bands(r.w), s = e.reduce((a, b) => a + b, 0); R.cues[name] = { maxM: l.M, peak: p, secs: r2(end / FS), src: r.src, 'over5k%': Math.round((e[9] + e[10]) / s * 100) }; if (group || ['goal', 'night', 'home', 'finale', 'lid'].includes(q[0]) || q[1] === 'metal') png('cue-' + name.replace(/[ ×]/g, '-'), r.w, q[0] === 'finale' ? 15 : 3);
  }
  console.table(R.cues); lap('cues');
}
if (want.includes('touch')) {
  // 8人の合奏の上で8種を触る。触った音だけ／合奏だけを別に書き出し、触った音の主な帯域で比べる（触ってから0.17秒）
  const taps = []; for (let j = 0; j < 4; j++) M.forEach((m, i) => taps.push([1.1 + (j * 8 + i) * 1.13 + (i * 37 % 10) / 40, m])); const q = { secs: 40, seed: 3, who: ORDER, taps };
  const A = await render({ ...q, vol0: true }), B = await render({ ...q, tap0: true }), C = await render(q); R.touch = {};
  for (const m of M) { const a = [], f = [], b2 = [];
    for (const [t, x] of taps) if (x === m) { const s = Math.floor(t * FS), E = bands(A.w, s, s + 1, 8192), F = bands(B.w, s, s + 1, 8192), k = E.indexOf(Math.max(...E)); a.push(db(E[k]) - db(F[k])); f.push(BN[k]); b2.push(loud(A.w.map(c => c.subarray(s, s + FS))).M); }
    R.touch[m] = { band: f[0], minOver: r1(Math.min(...a)), meanOver: r1(a.reduce((x, y) => x + y) / a.length), oneTapM: r1(b2.reduce((x, y) => x + y) / b2.length) }; }
  R.touchAll = { bandUnderTaps: loud(B.w).I, together: loud(C.w), peak: peak(C.w) }; console.table(R.touch); console.log(R.touchAll); lap('touch');
}
if (want.includes('blend')) {
  // 触った音が合奏と濁るか：4音階×5曲×30秒、高さのある6種をでたらめに触る。にごり＝Touch.rough（0がきれい）
  R.blend = await o.page.evaluate(all => { for (const m in VOL0) Band.part[m].v = VOL0[m]; const out = {}, T = ['wood', 'metal', 'glass', 'water', 'drum', 'rubber'];
    for (const [name, guard, snap] of [['何もしない', 0, 0], ['にごり止めだけ', 1, 0], ['和音へ寄せるだけ', 0, 1], ['両方', 1, 1]]) { let sum = 0, n = 0, most = 0, ok = 0; const old = Touch.CFG.guard; Touch.CFG.guard = guard;
      for (let sc = 0; sc < 4; sc++) for (let seed = 1; seed < 6; seed++) { const c = new OfflineAudioContext(2, 48000, 48000); Snd.build(c, c.destination, { seed: 3 }); Snd.scale(sc); Touch.reset(); Band.stop(); Band.start(0, seed); all.forEach(m => Band.join(m)); let t = 0, nx = 1; Touch.chord = snap ? d => Band.snap(d, t) : null; const r = Snd.stream(seed, 'tap');
        for (; t < 30; t += .02) { Snd.prune(t); Band.update(t); if (t < nx) continue; nx = t + .25 + r() * .8; const m = T[Math.floor(r() * 6)], q = Touch.tap(m, { now: t + .004 }); if (!q) continue; const me = Snd.live.pop(), x = Touch.rough(m, Snd.freq(q.deg), q.t); Snd.live.push(me); sum += x; most = Math.max(most, x); n++; if (Band.snap(q.deg, q.t) === q.deg) ok++; } }
      Touch.CFG.guard = old; out[name] = { rough: +(sum / n).toFixed(4), most: +most.toFixed(3), inChord: +(ok / n).toFixed(2), taps: n }; }
    Band.stop(); Snd.scale(0); return out; }, ORDER); console.table(R.blend); lap('blend');
}
if (want.includes('late')) {
  // 1.5秒計算が止まった時：もどった直後の0.15秒に鳴る音の数を、ふだんの最大と比べる
  const most = (n, a, b) => { let m = 0; for (const x of n) if (x[1] >= a && x[1] < b) m = Math.max(m, n.filter(y => y[1] >= x[1] && y[1] < x[1] + .15).length); return m; };
  const u = await render({ secs: 14, seed: 3, who: ORDER }), g = await render({ secs: 14, seed: 3, who: ORDER, gap: [5, 6.5] }), f = await render({ secs: 26, seed: 3, who: ORDER, fin: 6 }); png('finale', f.w, 24);
  const fl = loud(f.w.map(c => c.subarray(6 * FS)));
  R.late = { usualMostIn150ms: most(u.notes, 0, 14), afterStall: most(g.notes, 6.4, 7.2), finale: { t: r2(f.fin.t), end: r2(f.fin.end), LUFS: fl.I, maxM: fl.M, peak: peak(f.w), maxSources: f.src, lastNote: r2(Math.max(...f.notes.map(n => n[1]))) } }; console.log(R.late); lap('late');
}
if (o.errors.length) console.log(o.errors.join('\n')); await o.close();
