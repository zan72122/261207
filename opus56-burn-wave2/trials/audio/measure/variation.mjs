// BGM の変奏が、何周まで聴き分けられる変化を保つか：node measure/variation.mjs [曲数] [周数] [最初の種] [保存名]
// 実際の音に混ぜてから比べる。物差しは2つ。
//   注意：八分音符ごとに、鳴っている高さ（半音49本）を並べて比べる。音符・和音・伴奏のちがいが分かる
//   ぼんやり：4小節ごとの平均の響き（24帯域、dB）を比べる。音色・高さ・細かさのちがいだけが分かる
// 目盛りは、曲をわざと少しだけ変えたものを同じ物差しで測って付ける。
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads'; import { fileURLToPath } from 'url'; import { load } from './sounds.mjs'; import { save } from './lib.mjs';
const SR = 24000, N = 8192;
const med = a => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; }, q = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, a.length * p | 0)]; };
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += len) { const j = i + len / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } } }
if (!isMainThread) {
  const c = load(), buf = {}; for (const n in c.Bgm.defs) buf[n] = c.Kiln.render(c.Bgm.defs[n], 0); const INST = c.Bgm.INST, win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  function mix(ev, song) { const E = song.sec / song.len, x = new Float32Array((song.sec + 1) * SR | 0); for (const e of ev) { const B = INST[e.i][0], b = B.reduce((p, z) => Math.abs(z - e.m) < Math.abs(p - e.m) ? z : p), s = buf[e.i + b], r = 2 ** ((e.m - b) / 12), o = e.b * E * SR | 0; for (let i = 0, p = 0; p < s.length - 1 && o + i < x.length; i++, p += r) { const k = p | 0; x[o + i] += (s[k] + (s[k + 1] - s[k]) * (p - k)) * e.v; } } return x; }
  function feat(ev, song) { const x = mix(ev, song), H = song.sec / 96 * SR, near = [], far = Array.from({ length: 4 }, () => new Float64Array(24)); const re = new Float64Array(N), im = new Float64Array(N);
    for (let f = 0; f < 96; f++) { const o = f * H | 0; for (let i = 0; i < N; i++) { re[i] = (x[o + i] || 0) * win[i]; im[i] = 0; } fft(re, im); const v = new Float64Array(49), g = far[f / 24 | 0]; for (let k = 34; k < 2050; k++) { const p = re[k] * re[k] + im[k] * im[k], hz = k * SR / N, m = Math.round(69 + 12 * Math.log2(hz / 440)) - 47; if (m >= 0 && m < 49) v[m] += p; const b = Math.floor(24 * Math.log(hz / 100) / Math.log(60)); if (b >= 0 && b < 24) g[b] += p / 24; } for (let i = 0; i < 49; i++) v[i] = Math.log1p(v[i] * 30); near.push(v); }
    return { near, far: far.map(g => g.map(p => 10 * Math.log10(p + 1e-3))) }; }
  const dN = (a, b) => { let s = 0; for (let f = 0; f < 96; f++) { let x = 0, y = 0, z = 0; for (let i = 0; i < 49; i++) { x += a.near[f][i] * b.near[f][i]; y += a.near[f][i] ** 2; z += b.near[f][i] ** 2; } s += 1 - x / Math.sqrt(y * z + 1e-12); } return s / 96; };
  // 曲の見分け用：オクターブのちがいを無視して（12音に畳んで）比べる
  const fold = z => z.chroma ||= z.near.map(v => { const c = new Float64Array(12); v.forEach((x, i) => { c[i % 12] += x; }); return c; }), dC = (a, b) => { const A = fold(a), B = fold(b); let s = 0; for (let f = 0; f < 96; f++) { let x = 0, y = 0, z = 0; for (let i = 0; i < 12; i++) { x += A[f][i] * B[f][i]; y += A[f][i] ** 2; z += B[f][i] ** 2; } s += 1 - x / Math.sqrt(y * z + 1e-12); } return s / 96; };
  // 譜面の上で：主旋律が同じ高さで鳴っている時間の割合
  const line = cy => { const a = new Array(96).fill(0); for (const m of cy.melody) for (let t = m.t; t < m.t + m.n && t < 96; t++) a[t] = m.d; return a; }, same = (a, b) => a.filter((v, i) => v === b[i]).length / 96;
  const dF = (a, b) => { let s = 0; for (let k = 0; k < 4; k++) for (let i = 0; i < 24; i++) s += (a.far[k][i] - b.far[k][i]) ** 2; return Math.sqrt(s / 96); };
  const pair = (a, b) => [dN(a, b), dF(a, b)];
  parentPort.on('message', ({ seed, cycles, seeds }) => {
    const full = c.Compose.song(seed), mel = c.Compose.song(seed, 'melody'), F = (s, n, salt, over) => feat(s.cycle(n, salt, over).ev, s), out = { seed, anchor: {}, dist: {} };
    // 目盛り：3つの周を土台に、一か所だけ変える
    const A = {}; const push = (k, v) => (A[k] = A[k] || []).push(v);
    for (const n of [0, 1, 3]) { const p = full.cycle(n).plan, base = F(full, n); push('揺らぎだけ', pair(base, F(full, n, 999)));
      const e0 = full.cycle(n).ev ,
        other = c.Compose.song(seed + 5000).cycle(n, 0, { ...p, rest: '' }).ev, splice = (a, b) => [...e0.filter(e => e.part !== 'lead' || e.b < a * 6 - .1 || e.b >= b * 6 - .1), ...other.filter(e => e.part === 'lead' && e.b >= a * 6 - .1 && e.b < b * 6 - .1)];
      for (const at of [2, 6, 10]) push('旋律を2小節だけ差し替え', pair(base, feat(splice(at, at + 2), full))); push('旋律を8小節差し替え', pair(base, feat(splice(0, 8), full)));
      for (const l of ['box', 'flute', 'harp', 'glass']) if (l !== p.lead) push('主旋律の楽器だけ変える', pair(base, F(full, n, 0, { lead: l }))); for (const a of ['waltz', 'rise', 'bells', 'none']) if (a !== p.acc) push('伴奏の型だけ変える', pair(base, F(full, n, 0, { acc: a })));
      push('別の曲', pair(base, F(c.Compose.song(seed + 777), n))); }
    out.anchor = A; const rivals = seeds.filter(x => x !== seed).map(x => F(c.Compose.song(x), 0)); // ほかの曲の1周目（どれも同じ楽器・同じ伴奏の型）
    for (const [k, s] of [['今回の設計', full], ['旋律だけ引き直す（Ditty と同じ条件）', mel]]) { const Z = Array.from({ length: cycles }, (_, n) => F(s, n)), near = [], prev = [], home = []; for (let n = 1; n < cycles; n++) { const D = Z.slice(0, n).map(z => pair(z, Z[n])); near.push([Math.min(...D.map(d => d[0])), Math.min(...D.map(d => d[1]))]); prev.push(D[n - 1]); home.push(D[0]); }
      const L = Array.from({ length: cycles }, (_, n) => line(s.cycle(n))), score = L.slice(1).map((l, i) => Math.max(...L.slice(0, i + 1).map(o => same(o, l))));
      out.dist[k] = { near, prev, home, score, own: Z.map(z => dC(z, Z[0])), other: Z.map(z => Math.min(...rivals.map(o => dC(z, o)))) }; }
    parentPort.postMessage(out);
  });
} else {
  const songs = +process.argv[2] || 12, cycles = +process.argv[3] || 40, first = +process.argv[4] || 101, name = process.argv[5] || 'variation', seeds = Array.from({ length: songs }, (_, i) => first + i * 37), jobs = seeds.map(seed => ({ seed, cycles, seeds })), res = [];
  await Promise.all([0, 1, 2, 3].map(() => new Promise(done => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: 1 }), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else { w.terminate(); done(); } }; w.on('message', r => { res.push(r); next(); }); w.on('error', e => { throw e; }); next(); })));
  res.sort((a, b) => a.seed - b.seed); const anchor = {}; for (const k in res[0].anchor) { const all = res.flatMap(r => r.anchor[k]); anchor[k] = [0, 1].map(i => ({ med: med(all.map(v => v[i])), lo: q(all.map(v => v[i]), .1), hi: q(all.map(v => v[i]), .9) })); }
  const top = anchor['別の曲'][0].med, lineN = anchor['旋律を2小節だけ差し替え'][0].med, line8 = anchor['旋律を8小節差し替え'][0].med, lineF = Math.min(anchor['主旋律の楽器だけ変える'][1].med, anchor['伴奏の型だけ変える'][1].med);
  console.log('物差しの目盛り（中央値）          注意   ぼんやり(dB)'); for (const k in anchor) console.log(k.padEnd(16, '　'), anchor[k][0].med.toFixed(3), ' ', anchor[k][1].med.toFixed(2));
  console.log(`線：注意 ${lineN.toFixed(3)}（2小節差し替え）／ぼんやり ${lineF.toFixed(2)}dB（楽器か伴奏を1つだけ変えた時）`);
  const report = {}; for (const k in res[0].dist) { const first = (i, L) => res.map(r => { const j = r.dist[k].near.findIndex(d => d[i] < L); return j < 0 ? null : j + 2; }); // その周が、前のどれかと似てしまった最初の番号（1周目から数える）
    const at = n => ({ n, near: med(res.map(r => r.dist[k].near[n - 2][0])), nearMin: Math.min(...res.map(r => r.dist[k].near[n - 2][0])), far: med(res.map(r => r.dist[k].near[n - 2][1])), home: med(res.map(r => r.dist[k].home[n - 2][0])) }); const a = first(0, lineN), a8 = first(0, line8), b = first(1, lineF), known = res.flatMap(r => r.dist[k].own.slice(1).map((v, i) => v < r.dist[k].other[i + 1])), scoreMax = Math.max(...res.flatMap(r => r.dist[k].score)), score = med(res.flatMap(r => r.dist[k].score)), known10 = res.flatMap(r => r.dist[k].own.slice(1, 10).map((v, i) => v < r.dist[k].other[i + 1])), rate = a => a.filter(Boolean).length / a.length;
    report[k] = { firstSimilar: a, firstSimilar8: a8, firstVague: b, table: [2, 3, 5, 10, 20, 30, 40, 60].filter(n => n <= cycles).map(at), prevVague: med(res.flatMap(r => r.dist[k].prev.map(d => d[1]))), prevBelow: res.flatMap(r => r.dist[k].prev.map(d => d[1] < lineF)).filter(Boolean).length / (songs * (cycles - 1)), known: rate(known), known10: rate(known10), score, scoreMax };
    console.log(`\n${k}\n 注意の線を初めて下回った周（曲ごと、- は${cycles}周まで無し）:`, a.map(v => v || '-').join(' '), `\n 8小節差し替えの線では:`, a8.map(v => v || '-').join(' '), `\n ぼんやりの線では:`, b.map(v => v || '-').join(' '), `\n 直前の周とぼんやり同じ割合: ${(report[k].prevBelow * 100).toFixed(0)}%\n ほかの${songs - 1}曲のどれよりも自分の1周目に近い周: ${(rate(known) * 100).toFixed(0)}%（10周目まで ${(rate(known10) * 100).toFixed(0)}%）\n 譜面で、前の一番似た周と旋律が同じ時間: 中央 ${(score * 100).toFixed(0)}% 最大 ${(scoreMax * 100).toFixed(0)}%`); for (const t of report[k].table) console.log(`  ${String(t.n).padStart(2)}周目 それまでで一番似た周との差: 注意 ${t.near.toFixed(3)}（最小 ${t.nearMin.toFixed(3)}） ぼんやり ${t.far.toFixed(2)}dB`); }
  save(name + '.json', { songs, cycles, anchor, lineN, line8, lineF, top, report, raw: res.map(r => ({ seed: r.seed, dist: Object.fromEntries(Object.entries(r.dist).map(([k, d]) => [k, { near: d.near.map(v => v.map(x => +x.toFixed(4))), prev: d.prev.map(v => v.map(x => +x.toFixed(4))), own: d.own.map(x => +x.toFixed(3)), other: d.other.map(x => +x.toFixed(3)), score: d.score.map(x => +x.toFixed(2)) }])) })) });
}
