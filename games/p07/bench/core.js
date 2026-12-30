// 計測の中身。ブラウザでも node でも同じものを走らせる
import { Flock, FREE, GO, SIT } from '../src/sim/flock.js';
import { Places, sunflower } from '../src/sim/places.js';
import { rng } from '../src/engine/rand.js';
export const MODES = [ // 分散設計を一段ずつ足して、どれが効いたかを分ける
  ['one', '分散なし：全員が1点をめざす'], ['one1', '場所は1つのまま＋席＋着席したら計算から外す'], ['places', '場所だけ4つ：それぞれの中心の1点をめざす'], ['seats', '場所4つ＋一匹に一つの席（着席後も計算に残す）'], ['full', '分散あり：場所4つ＋席＋着席したら計算から外す（ゲームの設計）']];
export const KINDS = {
  bird: { o: { R: .9, sep: .30, amax: 26, kA: 1.6, kC: .9, arr: 1.6, slot: .07 }, v: 5.2, gap: .235, spread: 16, h: [3, 9], places: [[-3.6, .31, -4.2], [-7.6, .31, .8], [2.8, .31, -7.2], [-1.6, .31, .4]], one: [-3.6, .31, -4.2] },
  sheep: { o: { R: 2.2, sep: 1.0, amax: 7, kA: .5, kC: .3, arr: 1.6, slot: .16, flat: true }, v: 2.6, gap: .92, spread: 22, h: [0, 0], places: [[0, 0, 0], [11, 0, 3], [4, 0, 13], [-9, 0, 9]], one: [0, 0, 0] },
};
export function make(kind, N, mode, seed = 7, over = {}, seats = 0, gap = 1) {
  const K = KINDS[kind], R = rng(seed), f = new Flock(N, { ...K.o, ...over }), P = new Places(); for (let i = 0; i < N; i++) { const a = R() * 6.283, r = K.spread * (.55 + .45 * Math.sqrt(R())); f.add(Math.cos(a) * r, K.h[0] + (K.h[1] - K.h[0]) * R(), Math.sin(a) * r, K.v * (.85 + .3 * R())); }
  if (mode === 'free') { for (let i = 0; i < N; i++) { const a = R() * 6.283, r = K.spread * Math.sqrt(R()); f.gx[i] = Math.cos(a) * r; f.gz[i] = Math.sin(a) * r; f.gy[i] = f.y[i]; f.x[i] = f.gx[i]; f.z[i] = f.gz[i]; } return { f, P, tick(t) { if ((t & 63) === 0) for (let i = (t >> 6) & 3; i < N; i += 4) { const a = R() * 6.283, r = K.spread * Math.sqrt(R()); f.gx[i] = Math.cos(a) * r; f.gz[i] = Math.sin(a) * r; } } }; }
  const ids = [...Array(N).keys()]; if (mode === 'one') ids.forEach(i => { f.gx[i] = K.one[0]; f.gy[i] = K.one[1]; f.gz[i] = K.one[2]; f.st[i] = GO; });
  else if (mode === 'places') ids.forEach(i => { const p = K.places.map(q => [Math.hypot(f.x[i] - q[0], f.z[i] - q[2]), q]).sort((a, b) => a[0] - b[0])[0][1]; f.gx[i] = p[0]; f.gy[i] = p[1]; f.gz[i] = p[2]; f.st[i] = GO; });
  else { const C = mode === 'one1' ? [K.one] : K.places, n = seats ? Math.round(N * seats / C.length) : Math.ceil(N / C.length * 1.15) + 1, left = new Set(ids); C.forEach((c, k) => P.add('p', c, sunflower(n, K.gap * gap, K.gap).map(([x, z]) => [c[0] + x, c[1], c[2] + z]))); for (const [i, s, r] of P.assign(ids, f, ['p'])) { left.delete(i); f.gx[i] = P.x[s]; f.gy[i] = P.y[s]; f.gz[i] = P.z[s]; f.st[i] = GO; f.wait[i] = (r % 16) * .05; if (mode !== 'seats') f.seat[i] = s; }
    for (const i of left) { const p = C.map(q => [Math.hypot(f.x[i] - q[0], f.z[i] - q[2]), q]).sort((a, b) => a[0] - b[0])[0][1]; f.gx[i] = p[0]; f.gy[i] = p[1]; f.gz[i] = p[2]; f.st[i] = GO; } } // 席が足りない時、あぶれた個体は近い場所の中心で押し合う
  return { f, P, tick() {} };
}
const med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; }, pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
// 12 秒ぶんを 1/60 秒ずつ進め、毎回の計算時間を測る。後半4秒＝集まり終えた後
export function run(kind, N, mode, o = {}) {
  const now = o.now || (() => performance.now()), T = o.ticks || 720, S = make(kind, N, mode, o.seed || 7, o.over, o.seats, o.gap); const ms = new Float64Array(T); let pk = 0, pairs = 0, mc = 0; for (let t = 0; t < T; t++) { S.tick(t); const a = now(); S.f.step(1 / 60); ms[t] = now() - a; if (t >= T * 2 / 3) { pairs += S.f.pairs; mc = Math.max(mc, S.f.maxCell); } }
  const f = S.f, late = ms.slice(Math.floor(T * 2 / 3)); let sat = 0; for (let i = 0; i < N; i++) if (f.st[i] === SIT) sat++; let near = 0; for (let i = 0; i < N; i++) { let m = 1e9; for (let j = 0; j < N; j++) if (j !== i) m = Math.min(m, (f.x[i] - f.x[j]) ** 2 + (f.y[i] - f.y[j]) ** 2 + (f.z[i] - f.z[j]) ** 2); near += Math.sqrt(m); }
  return { kind, N, mode, total: ms.reduce((a, b) => a + b, 0), late: med(late), lateMean: late.reduce((a, b) => a + b, 0) / late.length, p95: pct(ms, .95), max: pct(ms, .999), pairs: Math.round(pairs / late.length), maxCell: mc, sat, gap: near / N };
}
export function suite(o = {}) { // 順番のくせを消すため、並べ替えながら繰り返し、中央の値を採る
  const reps = o.reps || 3, jobs = []; for (const kind of o.kinds || ['bird', 'sheep']) for (const N of o.Ns || [64, 128, 256]) for (const m of o.modes || ['free', ...MODES.map(q => q[0])]) jobs.push([kind, N, m]); for (let i = 0; i < 3; i++) for (const k of ['bird', 'sheep']) run(k, 128, 'one', { ...o, ticks: 200 });
  const R = {}; for (let r = 0; r < reps; r++) { const q = r % 2 ? [...jobs].reverse() : jobs; for (const j of q) (R[j.join()] ||= []).push(run(...j, { ...o, seed: 7 + r })); } return jobs.map(j => { const a = R[j.join()], k = { ...a[0] }; for (const f of ['total', 'late', 'lateMean', 'p95', 'max', 'pairs', 'maxCell', 'sat', 'gap']) k[f] = med(a.map(q => q[f])); k.lo = Math.min(...a.map(q => q.late)); k.hi = Math.max(...a.map(q => q.late)); return k; });
}
