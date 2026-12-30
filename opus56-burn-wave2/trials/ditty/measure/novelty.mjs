// 問い1の裏側：くり返しに聞こえないか（毎周どれだけ新しいか）。変奏の強さ0〜4を比べる
//   node measure/novelty.mjs render 0/2   … 音の計算（2つに分けた1つ目。SLICE=50 なら50秒で切り上げ。続きは同じ命令で）
//   node measure/novelty.mjs render 1/2
//   node measure/novelty.mjs check        … 本物の Music.offline（ブラウザ）と、ここの計算が同じ答えになるかの確認
//   node measure/novelty.mjs              … まとめて results/novelty.json に保存。曲数などは環境変数 SONGS=24 CYCLES=40 FIRST=101
//
// 【線は測る前に決めた。数字が出たあとで動かしていない】
//  線1「区別できるちがい」＝音の2つの物差し（高さの流れ・音色）のどちらかが、「同じ周を録り直した時のゆらぎ」の上から1%の値を超えること。
//      理由：録り直しは、譜面が同じで、出だしの早い遅い（±約12ミリ秒）・強さ（±7%）・太鼓の高さ（±2.5%）だけがちがう。これを別の演奏と聴き分けて「新しい」とは言わない。上から1%にすると、偶然の誤りは100回に1〜2回。
//  線2「前にもあった感じ（譜面）」＝前のどれか1つの周と、(i) 鳴っている伴奏の型の 5/7 以上が同じで、しかも (ii) 旋律の音（場所と高さ。調は問わない）の 45% 以上が同じこと。
//      理由：(i) 7種の型のうちちがうのが2つまでなら、編曲の印象は同じ組み合わせに近い。(ii) 主題が4回とも同じ形で鳴ると、16小節のうち8小節＝約半分が同じ旋律になる。それを拾えるよう半分の少し下に置く。編曲か旋律のどちらかが変われば「新しい」とみなすので、両方を条件にした。
//      線の置き方で結論が変わるかを見るため、型 4/7・6/7、旋律 33%・60% でも数える。
//  線3「前にもあった感じ（音）」＝前のどれか1つの周と、音の2つの物差しがどちらも、「型を2つだけ変え、旋律の続きを引き直した周」を作って測った差の中央値以下であること。
//      理由：線2と同じ意味の差を、音の側で作ったもの。譜面を見ない、独立した確かめになる。
//  線1と線3のもとになる差は、本番とは別の種（9001〜）の曲で測る。
//  高さの流れは、移調12通りのいちばん合う所で比べる（調だけ変えた周を「新しい」と数えすぎないため）。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'; import { createHash } from 'crypto'; import { tmpdir } from 'os'; import vm from 'vm';
import { ROOT, save, med, mean, q } from './lib.mjs';
const mode = process.argv[2] || 'sum', nSong = +process.env.SONGS || 24, nCyc = +process.env.CYCLES || 40, first = +process.env.FIRST || 101, CACHE = (process.env.NOVELTY_CACHE || tmpdir() + '/novelty') + '/', END = Date.now() + (+process.env.SLICE || 1e6) * 1000;
const read = f => readFileSync(ROOT + 'game/js/' + f, 'utf8'), src = { compose: read('compose.js'), tone: read('tone.js'), music: read('music.js') }, sha12 = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, createHash('sha256').update(v).digest('hex').slice(0, 12)]));
vm.runInThisContext(src.compose, { filename: 'compose.js' }); vm.runInThisContext(src.tone, { filename: 'tone.js' }); const { Compose, Tone } = globalThis;
// 「録り直し」用の作曲部：メモリの中の写しだけ、ゆらぎの乱数を別の流れにする（ファイルは変えない）。譜面は同じで、出だしと強さのゆらぎだけが変わる
const HOOK = 'h = rng(seed, 20, vary)'; if (src.compose.split(HOOK).length !== 2) throw new Error('ゆらぎの乱数の場所が見つからない'); const box = vm.createContext({}); vm.runInContext(src.compose.replace(HOOK, 'h = rng(seed, 20, vary, 4649)'), box); const Again = box.Compose;
const desk = Object.fromEntries([...src.music.match(/DESK\s*=\s*\{([^}]*)\}/)[1].matchAll(/(\w+):\s*\[\s*([\d.]+)/g)].map(x => [x[1], +x[2]]));
const LV = Compose.LEVEL.map(l => l.name), PARTS = Compose.PARTS, seeds = Array.from({ length: nSong }, (_, i) => first + i * 37), OWNER = { pad: 'acc', bass: 'bass', drum: 'drum', arp: 'harp', lead: null, shake: 'shake', glock: 'glock' }, GK = Object.keys(OWNER);
const songs = {}, song = (s, l) => songs[s + '/' + l] ||= Compose.song(s, l);

// ---- 周の一覧：k＝名前、make()＝譜面。main＝全員、stay＝最初の場面に居つづけ（うさぎ・くま・たぬき）、concert＝1回の音楽会、mark＝目盛り ----
const ORDER = ['mari', 'bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock'], SPEED = [1, .95, 1, 1.05, 1.08], STAY = 17; // 並びと速さは game.js と同じ
const FIN = { lift: 2, over: { a: ['state', 'lift'], b: ['broad', 'up'], drum: 'march', bass: 'bounce', arp: 'roll', pad: 'chop', shake: 'sixteen', glock: 'echo' } };
const gain = n => 1.3 * n ** -.12, loud = (ev, g) => ev.map(e => ({ ...e, v: e.v * g }));
// 音楽会の k 周目：頭は 1+2k 匹、5小節目と11小節目の頭で1匹ずつ増える（早送りの記録 results/play.json の来る時刻をならした）。5周目は山場で、前半8小節だけ鳴る
function concert(seed, l, k) {
  const s = song(seed, l); if (k === 4) { const p = s.pass(4, { ...FIN, here: new Set(PARTS) }); return { ...p, ev: loud(p.ev.filter(e => e.t < 127.6), gain(9)), here: PARTS, speed: SPEED[4] }; }
  const ev = []; let p; [[0, 63.6, 1], [63.6, 159.6, 2], [159.6, 999, 3]].forEach(([a, b, n]) => { const here = new Set(ORDER.slice(0, n + 2 * k)); p = s.pass(k, { here }); ev.push(...loud(p.ev.filter(e => e.t >= a && e.t < b), gain(here.size))); }); return { ...p, ev, here: ORDER.slice(0, 3 + 2 * k), speed: SPEED[k] };
}
const full = (p, here = PARTS) => ({ ...p, ev: loud(p.ev, gain(here.length)), here });
const SCENE = [3, 5, 7, 9].map(n => ORDER.slice(0, n)), stay = (seed, l, n, sc) => full(song(seed, l).pass(n, { here: new Set(SCENE[sc]) }), SCENE[sc]);
// 目盛り：強さ2の、ある周 n をもとに、決まった所だけを変える。続き＝旋律の続き・低音の飾り・ゆらぎを引き直す（偶数だけずらし、ふくろうの長い音は変えない）
const mSeeds = Array.from({ length: 24 }, (_, i) => 9001 + i * 41), mn = i => 1 + i % 12;
const swapGear = (i, k) => { const s = song(mSeeds[i], 2), p = s.plan(mn(i)), r = Compose.rng(mSeeds[i], 88), l = GK.slice(), o = { ...p }; while (l.length > 7 - k) { const g = l.splice(r() * l.length | 0, 1)[0], G = Compose.GEAR[g]; o[g] = G[(G.indexOf(p[g]) + 1 + (r() * (G.length - 1) | 0)) % G.length]; } return o; };
const MARK = {
  もと: i => song(mSeeds[i], 2).pass(mn(i)), 録り直し: i => Again.song(mSeeds[i], 2).pass(mn(i)), '型を1つ変更': i => song(mSeeds[i], 2).pass(mn(i), { over: swapGear(i, 1) }),
  '旋律の続きだけ引き直し': i => song(mSeeds[i], 2).pass(mn(i) + 1000, { over: song(mSeeds[i], 2).plan(mn(i)) }), '型を2つ変更＋続き': i => song(mSeeds[i], 2).pass(mn(i) + 1000, { over: swapGear(i, 2) }), '型を全部変更＋続き': i => song(mSeeds[i], 2).pass(mn(i) + 1000, { over: swapGear(i, 7) }), 別の曲: i => song(mSeeds[i] + 7000, 2).pass(mn(i))
};
const MK = Object.keys(MARK), L0 = 6; // 強さ0は譜面が毎周まったく同じ（下で確かめる）なので、音は6周だけ計算する
const groups = [{ k: 'marks', n: 24 * MK.length, make: j => ({ p: full(MARK[MK[j / 24 | 0]](j % 24)), n: j }) }];
seeds.forEach((seed, s) => LV.forEach((_, l) => { groups.push({ k: `main-${l}-${s}`, n: l ? nCyc : L0, make: n => ({ p: full(song(seed, l).pass(n)), n }) }, { k: `live-${l}-${s}`, n: 5 + (l ? STAY : L0), make: n => ({ p: n < 5 ? concert(seed, l, n) : stay(seed, l, n - 5, 0), n: n < 5 ? n : n - 5 }) }); }));

// ---- 音：Music.offline と同じ仕組み（波形・高さ・長さ・消え方・卓の音量・太鼓のゆらぎ）を 16kHz・残響なしで計算する ----
const SR = 16000, N = 4096, FR = 128, BAND = 24, SEC = 4, FS = FR * 12 + SEC * BAND, FLOOR = 1e-2;
let bank = null; const cutBank = {};
function prepare() { const H = 15, k = Array.from({ length: 2 * H + 1 }, (_, i) => { const x = i - H; return (x ? Math.sin(Math.PI * x * .47) / (Math.PI * x) : .47) * (.5 + .5 * Math.cos(Math.PI * x / (H + 1))); }); bank = {}; for (const t of Tone.tasks) if (/^(mari|bass|drum|harp|acc|shake|oca|vln|glock)\d+$/.test(t.id)) { const w = t.make(), o = new Float32Array(w.length >> 1); for (let i = 0; i < o.length; i++) { let s = 0; for (let j = -H; j <= H; j++) s += (w[2 * i + j] || 0) * k[j + H]; o[i] = s; } bank[t.id] = o; } }
function pitched(p, m) { const id = p + m; if (cutBank[id]) return cutBank[id]; const I = Tone.INST[p], b = Tone.nearest(p, m), w = bank[p + b], r = 2 ** ((m - b) / 12), L = Tone.HOLD * SR, n = I.hold ? 3.4 * SR | 0 : (w.length - 1) / r | 0, o = new Float32Array(n); let top = 0; for (let i = 0, x = 0; i < n; i++, x += r) { while (I.hold && x >= w.length - 1) x -= L; const j = x | 0, a = Math.abs(o[i] = w[j] + (w[j + 1] - w[j]) * (x - j)); if (a > top) top = a; } let e = n; while (e > 1 && Math.abs(o[e - 1]) < top * .003) e--; return cutBank[id] = o.subarray(0, e); }
function render(ev, bpm, start) {
  const E = 60 / bpm / 4, x = new Float32Array((256 * E + .4) * SR | 0);
  for (const e of ev) {
    const I = Tone.INST[e.p], o = e.t * E * SR | 0, g = e.v * desk[e.p];
    if (I.fixed) { const w = bank[e.p + e.m], r = 1 + ((start + e.t * E) * 977 % 1 - .5) * .05, n = Math.min((w.length - 1) / r | 0, x.length - o); for (let i = 0, y = 0; i < n; i++, y += r) { const j = y | 0; x[o + i] += (w[j] + (w[j + 1] - w[j]) * (y - j)) * g; } continue; }
    const w = pitched(e.p, e.m), room = Math.min(w.length, x.length - o); if (!I.hold) { for (let i = 0; i < room; i++) x[o + i] += w[i] * g; continue; }
    const off = Math.min(room, Math.max(.08, e.n * E * .96) * SR | 0), end = Math.min(room, off + I.rel * 4 * SR | 0), k = Math.exp(-1 / (I.rel * .6 * SR)); for (let i = 0; i < off; i++) x[o + i] += w[i] * g; let a = g; for (let i = off; i < end; i++) { a *= k; x[o + i] += w[i] * a; }
  }
  return x;
}
const win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), COS = Float64Array.from({ length: N / 2 }, (_, k) => Math.cos(2 * Math.PI * k / N)), SIN = Float64Array.from({ length: N / 2 }, (_, k) => -Math.sin(2 * Math.PI * k / N)), REV = new Uint16Array(N); for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; REV[i] = j; }
function fft(re, im) { for (let i = 0; i < N; i++) { const j = REV[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len; for (let i = 0; i < N; i += len) for (let k = 0, w = 0; k < h; k++, w += st) { const a = i + k, b = a + h, x = re[b] * COS[w] - im[b] * SIN[w], y = re[b] * SIN[w] + im[b] * COS[w]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
const PC = new Int8Array(N / 2).fill(-1), BD = new Int8Array(N / 2).fill(-1); for (let k = 1; k < N / 2; k++) { const f = k * SR / N, m = Math.round(69 + 12 * Math.log2(f / 440)), b = Math.floor(BAND * Math.log(f / 60) / Math.log(7000 / 60)); if (m >= 52 && m <= 98) PC[k] = m % 12; if (b >= 0 && b < BAND) BD[k] = b; }
const re = new Float64Array(N), im = new Float64Array(N);
// 1周ぶんの音 → 高さの流れ（8分音符ごと128枚×12音。大きさはそろえる）と、音色（4小節ごと×24帯域の dB）
function feature(x, bpm) {
  const H = 256 * 60 / bpm / 4 / FR * SR, o = new Float32Array(FS), T = FR * 12;
  for (let f = 0; f < FR; f += 2) { const a = f * H | 0, b = (f + 1) * H | 0; for (let i = 0; i < N; i++) { re[i] = (x[a + i] || 0) * win[i]; im[i] = (x[b + i] || 0) * win[i]; } fft(re, im); for (let k = 1; k < N / 2; k++) { const c = PC[k], d = BD[k]; if (c < 0 && d < 0) continue; const j = N - k, r1 = re[k] + re[j], i1 = im[k] - im[j], r2 = im[k] + im[j], i2 = re[j] - re[k], p = (r1 * r1 + i1 * i1) / 4, u = (r2 * r2 + i2 * i2) / 4; if (c >= 0) { o[f * 12 + c] += p; o[f * 12 + 12 + c] += u; } if (d >= 0) o[T + (f * SEC / FR | 0) * BAND + d] += (p + u) * SEC / FR; } }
  for (let f = 0; f < FR; f++) { let m = 0, s = 0; for (let i = 0; i < 12; i++) m += (o[f * 12 + i] = Math.sqrt(o[f * 12 + i])) / 12; for (let i = 0; i < 12; i++) s += (o[f * 12 + i] -= m) ** 2; s = Math.sqrt(s) || 1; for (let i = 0; i < 12; i++) o[f * 12 + i] /= s; }
  for (let i = T; i < FS; i++) o[i] = 10 * Math.log10(o[i] + FLOOR); return o;
}
const hear = ({ p, n }) => { const bpm = p.bpm * (p.speed || 1); return feature(render(p.ev, bpm, .05 + n * 256 * 60 / bpm / 4), bpm); };
// 2つの周の差：[高さの流れ 0＝同じ・1＝無関係、音色 dB]。half なら前半8小節だけ
function apart(a, b, half) { const F = half ? FR / 2 : FR, Z = half ? 2 * BAND : SEC * BAND, T = FR * 12; let best = -1; for (let k = 0; k < 12; k++) { let s = 0; for (let f = 0; f < F * 12; f += 12) for (let i = 0; i < 12; i++) { const j = i + k; s += a[f + i] * b[f + (j > 11 ? j - 12 : j)]; } if (s > best) best = s; } let d = 0; for (let i = T; i < T + Z; i++) d += (a[i] - b[i]) ** 2; return [1 - best / F, Math.sqrt(d / Z)]; }

const tag = `${sha12.compose}-${sha12.tone}-${sha12.music}-${nCyc}`, file = g => CACHE + `${tag}-${g.k.replace(/-(\d+)$/, (_, s) => '-seed' + seeds[s])}.f32`;
if (mode === 'render') {
  mkdirSync(CACHE, { recursive: true }); const [a, k] = (process.argv[3] || '0/1').split('/').map(Number), todo = groups.filter((_, i) => i % k === a), left = todo.filter(g => !existsSync(file(g))); let t = 0, c = 0, done = 0; if (left.length) prepare();
  for (const g of left) { if (Date.now() > END) break; const o = new Float32Array(g.n * FS), s = Date.now(); for (let n = 0; n < g.n; n++) o.set(hear(g.make(n)), n * FS); writeFileSync(file(g), Buffer.from(o.buffer)); t += Date.now() - s; c += g.n; done++; }
  console.log(`${a}/${k}：${c}周を計算（1周 ${(t / (c || 1)).toFixed(0)}ミリ秒）。残り ${left.length - done}／${todo.length} 組`); process.exit(0);
}
