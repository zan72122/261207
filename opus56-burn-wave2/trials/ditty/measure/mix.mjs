// 音の混ざりの検査：動物が増えても (a) さわった音 (b) 主旋律 が埋もれないか、(c) 匹数で厚みが増えるかを数で調べる。耳で聴いた結果ではない。
//   node measure/mix.mjs rec <条件> <曲> <mix|taps|extra> … 録音して数え、途中の結果を一時置き場（MIX_TMP）に書く。条件＝1,3,5,7,9,F（F＝9匹の山場）、曲＝0〜3。mix＝主旋律と厚み、taps＝動物をさわった音（taps0・taps1 なら半分ずつ。1回を1分以内にするため）、extra＝花・地面など
//   node measure/mix.mjs sum               … 途中の結果をまとめて results/mix.json に書く
//   node measure/mix.mjs check 1|2         … 物差しそのものの点検（同じ録音の差は0か、わざと小さくしたら不合格になるか、Music.offline と合うか）
//   MIX_PATCH=書きかえ.json を付けると、music.js の文字をページの中だけで置きかえて測る（[["もとの文字","新しい文字"],…]。ファイルは変えない）
// 録音のしかた：ゲームと同じ道（unlock → join → start → tick → sing）を、OfflineAudioContext の上で動かす。音の道と計算は Music.offline と同じもの（check で照合）。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'; import { createHash } from 'crypto'; import { ROOT, save, med, mean, q } from './lib.mjs'; import { serve, chromium, record } from './browser.mjs';

// ---- 合格の線（測る前に決めた。理由つき） ----
export const LINE = {
  // (a) さわった音。+3dB＝その帯域で、さわった音の力がまわりの2倍。帯域の大きさは4.8dB はね上がり、大きさの変化に気づく差（約1dB）を十分に超える。
  //     1帯域だけだと「ほかの楽器の音色が変わった」とも取れるので、音の高さと音色の両方が伝わる3帯域以上を求める。120ms は「自分がさわったから鳴った」と結びつく間に出る頭の部分
  tapDb: 3, tapBands: 3, tapWin: .12,
  tapShare: .9, // 楽器ごとに、10回さわって9回以上が上の線を満たすこと（1回外れても、次のひと触りで分かる）
  // 【あとから足した線】1匹と9匹（曲0）のさわった音を測ったあとに足した。木琴・オカリナ・鈴は音の力が1〜2帯域に集まり、上の「3帯域」は、ひとりで鳴っても満たせないため。
  //     その音がもともと持つおもな帯域（いちばん強い帯域から15dB以内）が3つより少ない時は、その全部で +3dB を求める。+3dB・120ms・9割は変えない。元の線の結果も消さずに並べて出す
  ownDb: 15,
  // (b) 主旋律。つながった節として追えるので、1音ごとの線はさわった音よりゆるく2帯域。9割以上の音が出て、埋もれるのが続けて2音までなら、節の形は途切れない
  leadDb: 3, leadBands: 2, leadWin: .3, leadShare: .9, leadRun: 2,
  // (c) 1段（2匹）増えるごとに、次の3つのうち2つ以上が、気づける差だけ増えること。大きさ+10%（約1.4dB 相当。気づく差は約1dB）、1小節の音の数+20%（数の多さに気づく差は約2割）、同時に聞こえる帯域+1
  stepLoud: 1.1, stepNotes: 1.2, stepBands: 1, stepNeed: 2,
  // 1匹→9匹の音量差は 3〜10 LU。3未満では盛り上がりが弱く、10を超えると大人が途中で音量を下げたくなる
  riseMin: 3, riseMax: 10
};
// 仮定：9匹の合奏（およそ −19 LUFS）を 65dB SPL（ふつうの話し声よりすこし大きいくらい）で聞く。部屋の雑音は1帯域あたり 30dB SPL。iPad のスピーカーは 200Hz から下が落ちる（tone.mjs と同じ仮定）
const SPL0 = 84, ROOM = 30, RATE = 48000, TAPS = 8, GAP = 2.15, FROM = 3, SEEDS = [11, 42, 7, 2026], LEVEL = 2;
const COND = { 1: { n: 1, pass: 0, speed: 1 }, 3: { n: 3, pass: 1, speed: .95 }, 5: { n: 5, pass: 2, speed: 1 }, 7: { n: 7, pass: 3, speed: 1.05 }, 9: { n: 9, pass: 4, speed: 1.05 }, F: { n: 9, pass: 5, speed: 1.08, lift: 2, over: { a: ['state', 'lift'], b: ['broad', 'up'], drum: 'march', bass: 'bounce', arp: 'roll', pad: 'chop', shake: 'sixteen', glock: 'echo' } } }; // 場面が進むと曲も次の周へ進む。速さと山場の編曲は game.js と同じ
const PARTS = ['mari', 'bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock'], NAME = { mari: 'うさぎ・木琴', bass: 'くま・低音', drum: 'たぬき・太鼓', harp: 'しか・ハープ', acc: 'かえる・アコーディオン', shake: 'りす・マラカス', oca: 'ふくろう・オカリナ', vln: 'きつね・ヴァイオリン', glock: 'はりねずみ・鈴' };
const EXTRA = [['花や灯りをさわる', { k: 'chime', v: .55 }], ['地面をさわる', { k: 'chime', v: .22 }], ['しげみ', { k: 'fx', id: 'rustle', v: .9 }], ['木のみき', { k: 'fx', id: 'wood', v: .8 }], ['きのこ', { k: 'fx', id: 'boing', v: .9 }], ['星', { k: 'fx', id: 'star', v: 1 }]];
const TMP = process.env.MIX_TMP || '/tmp/ditty-mix/', PATCH = process.env.MIX_PATCH ? JSON.parse(readFileSync(process.env.MIX_PATCH, 'utf8')) : [], sha = f => createHash('sha256').update(readFileSync(ROOT + `game/js/${f}.js`)).digest('hex').slice(0, 12), shas = () => ({ compose: sha('compose'), tone: sha('tone'), music: sha('music') });
const r = (x, n = 1) => Number.isFinite(x) ? +x.toFixed(n) : null, dB = x => 10 * Math.log10(Math.max(x, 1e-20)), rnd = s => () => { s = s + 0x9E3779B9 | 0; let t = s ^ s >>> 16; t = Math.imul(t, 0x21F0AAAD); t ^= t >>> 15; t = Math.imul(t, 0x735A2D97); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
// 席の左右は game.js の SEATS から読む（仲間入りの時に Music.pan で付く）
const pans = () => { const m = /SEATS = \{([^}]*)\}/.exec(readFileSync(ROOT + 'game/js/game.js', 'utf8')), o = {}; for (const [, k, x] of m[1].matchAll(/(\w+): \[(-?\d+)/g)) o[k] = k === 'mari' ? 0 : Math.max(-.6, Math.min(.6, x / 900)); return o; };

// ---- ページの中：録音の道具 ----
function rig() {
  const memo = new Map(), once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); }; for (const t of Tone.tasks) { const mk = t.make; t.make = () => once(t.id, mk); } const room = Tone.room; Tone.room = (k, R) => once('room' + k + R, () => room(k, R));
  const song0 = Compose.song; let src = null;
  globalThis.RIG = async o => {
    src ||= await (await fetch('/game/js/music.js')).text(); let code = src; for (const [a, b] of o.patch || []) { if (code.split(a).length !== 2) throw new Error('書きかえる所が1つに決まらない: ' + a); code = code.replace(a, () => b); } const keep = Music; (0, eval)(code); const M = Music; globalThis.Music = keep;
    const evs = []; Compose.song = (s, l) => { const S = song0(s, l); return { ...S, bpm: S.bpm * o.speed, pass: (n, x) => { const p = S.pass(n + o.pass, { ...x, lift: o.lift, over: o.over }); if (o.keep) p.ev = p.ev.filter(e => !!e.lead === (o.keep === 'lead')); if (!n) evs.splice(0, 1e9, ...p.ev); return p; } }; };
    const c = new OfflineAudioContext(2, o.seconds * o.rate | 0, o.rate); Object.defineProperty(c, 'state', { get: () => 'running' }); const A = globalThis.AudioContext, T = globalThis.setTimeout; let b, t0 = 0, now0, mark = [];
    try {
      globalThis.AudioContext = function () { return c; }; globalThis.setTimeout = f => { f(); return 0; }; M.bakeSlice(1e9); M.unlock(); globalThis.setTimeout = T; for (const p of Compose.PARTS) M.join(p, o.parts.includes(p)); for (const p of o.parts) M.pan(p, o.pans[p] || 0);
      M.load(o.seed, o.level); M.start(); const L = M.desk.live; t0 = Math.min(...L.map(v => v.when)) - evs[0].t * M.spt;
      const seen = new Set(), at = new Map(), put = (t, f) => { const k = Math.round(t * o.rate / 128); (at.get(k) || at.set(k, []).get(k)).push(f); }; for (let i = 1; i * .1 < o.seconds - .05; i++) put(i * .1, () => M.tick());
      for (const x of o.taps || []) put(x.t, () => x.k === 'chime' ? M.chime(x.i, x.v) : x.k === 'fx' ? M.fx(x.id, x.v) : M.sing(x.part, x.i, 0, ...(x.vel ? [x.vel] : [])));
      for (const [k, fs] of at) c.suspend(k * 128 / o.rate).then(() => { try { fs.forEach(f => f()); for (const v of M.desk.live) if (!v.tap && !seen.has(v)) { seen.add(v); mark.push([v.when, v.p]); } } finally { c.resume(); } });
      b = await c.startRendering();
    } finally { globalThis.AudioContext = A; globalThis.setTimeout = T; Compose.song = song0; }
    const enc = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
    return { t0, spt: M.spt, stolen: M.stats.stolen, late: M.stats.late, mark, ev: evs.map(e => ({ p: e.p, t: e.t, n: e.n, m: e.m, v: e.v, lead: e.lead ? 1 : 0 })), ch: [0, 1].map(k => enc(b.getChannelData(k))) };
  };
}
const wave = s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
async function open() { const srv = await serve(), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ページの誤り', e.message)); await p.goto(srv.url + '/bare'); await p.evaluate(rig); return { p, rec: async o => { const x = await p.evaluate(o => RIG(o), { rate: RATE, level: LEVEL, pans: pans(), patch: PATCH, ...o }); x.ch = x.ch.map(wave); return x; }, close: async () => { await b.close(); srv.close(); } }; }

// ---- 物差し ----
const hz = m => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2, N = 16384, COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(TAU * i / N); SIN[i] = -Math.sin(TAU * i / N); }
function fft(re, im) { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i], u = im[i]; re[i] = re[j]; im[i] = im[j]; re[j] = t; im[j] = u; } } for (let L = 2; L <= N; L <<= 1) { const h = L >> 1, s = N / L; for (let i = 0; i < N; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, c = COS[k * s], d = SIN[k * s], x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
// 聴覚の帯域（バーク）24本。帯域の力の平均を dB SPL の目盛りの「力」で返す（左右の力を足す＝スピーカーから部屋に出た音）
const EDGE = [20, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500], NB = 24, MIDF = EDGE.slice(1).map((f, i) => Math.sqrt(f * EDGE[i])), BIN = EDGE.map(f => Math.round(f * N / RATE));
const SPK = f => 1 / (1 + (200 / f) ** 4), RE = new Float64Array(N), IM = new Float64Array(N); // 200Hz・12dB/oct で落ちるスピーカー
function bands(ch, t, dur) { // 端を5ミリ秒ずつなめらかにした窓。左を実部・右を虚部に入れて1回で計算する
  const a = Math.round(t * RATE), n = Math.min(Math.round(dur * RATE), N), e = RATE * .005; let W = 0; RE.fill(0); IM.fill(0); for (let i = 0; i < n; i++) { const w = i < e ? .5 - .5 * Math.cos(Math.PI * i / e) : n - i < e ? .5 - .5 * Math.cos(Math.PI * (n - i) / e) : 1; W += w * w; RE[i] = (ch[0][a + i] || 0) * w; IM[i] = (ch[1][a + i] || 0) * w; } fft(RE, IM);
  const o = new Float64Array(NB), g = 10 ** ((SPL0 - .691) / 10) / (N * W); for (let b = 0; b < NB; b++) { let s = 0; for (let k = BIN[b]; k < BIN[b + 1]; k++) s += (RE[k] ** 2 + IM[k] ** 2 + RE[N - k] ** 2 + IM[N - k] ** 2) * SPK(k * RATE / N); o[b] = s * g; } return o;
}
// 静かな所で聞こえる最小の音（Terhardt の式）と、ある帯域の音が両どなりへ広がって隠す量（Schroeder の式）
const QUIET = MIDF.map(f => { const k = f / 1000; return 10 ** ((3.64 * k ** -.8 - 6.5 * Math.exp(-.6 * (k - 3.3) ** 2) + 1e-3 * k ** 4) / 10); }), SPREAD = Array.from({ length: NB }, (_, to) => Array.from({ length: NB }, (_, from) => { const d = to - from + .474; return to === from ? 1 : 10 ** ((15.81 + 7.5 * d - 17.5 * Math.sqrt(1 + d * d)) / 10); }));
const spread = B => SPREAD.map(row => row.reduce((s, k, i) => s + k * B[i], 0)), NOISE = QUIET.map(x => x + 10 ** (ROOM / 10));
// 信号とまわりの比（dB）を帯域ごとに。まわり＝合奏（となりの帯域への広がりも入れる）＋部屋の雑音＋耳の限界
const ratio = (S, M) => { const m = spread(M); return Array.from(S, (s, b) => dB(s / (m[b] + NOISE[b]))); }, count = (R, line) => R.filter(x => x >= line).length, total = B => B.reduce((a, x) => a + x, 0);
// その音がもともと持つ、おもな帯域
const own = S => { const m = Math.max(...S) * 10 ** (-LINE.ownDb / 10); return Array.from(S, (x, b) => x >= m && x > NOISE[b] ? b : -1).filter(b => b >= 0); };
// 大きさ（ソーン。Zwicker の式を簡単にしたもの。帯域が広いほど大きく感じることが入る）と、同時に聞こえている帯域の数
const sone = B => spread(B).reduce((s, e, b) => s + Math.max(0, .08 * QUIET[b] ** .23 * ((.5 + .5 * e / QUIET[b]) ** .23 - 1)), 0), heard = B => { const m = spread(B); return B.reduce((n, x, b) => n + (x > NOISE[b] && x > m[b] - x ? 1 : 0), 0); };
// ITU-R BS.1770 の大きさ（LUFS）
function lufs(ch, a, z) {
  const f = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let p = 0, q = 0, u = 0, v = 0; for (let i = 0; i < x.length; i++) { const w = b0 * x[i] + b1 * p + b2 * q - a1 * u - a2 * v; q = p; p = x[i]; v = u; u = w; y[i] = w; } return y; };
  const k = ch.map(x => f(f(x.subarray(a * RATE | 0, z * RATE | 0), [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585]), [1, -2, 1, -1.99004745483398, .99007225036621])), W = RATE * .4, H = RATE * .1, P = []; for (let i = 0; i + W <= k[0].length; i += H) { let s = 0; for (let j = i; j < i + W; j++) s += k[0][j] ** 2 + k[1][j] ** 2; P.push(s / W); }
  const L = x => -.691 + dB(x), g = P.filter(x => L(x) > -70), rel = L(mean(g)) - 10, g2 = g.filter(x => L(x) > rel); return { I: L(mean(g2)), max: L(Math.max(...P)) };
}

// ---- 1つの条件を測る ----
// さわる時刻：楽器ごとに半分は拍の上（合奏の音といちばん重なる）、半分は拍の途中。順番は混ぜ、前の音の余韻が消えるだけ間をあける
const plan = parts => parts.flatMap(part => Array.from({ length: TAPS }, (_, i) => ({ k: 'sing', part, i, on: i % 2 })));
function slots(list, base, seed) { const R = rnd(seed), a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } const out = [], beat = base.spt * 4, end = base.t0 + 256 * base.spt - .6; let cur = [], t = FROM; for (const x of a) { let k = Math.ceil((t - base.t0) / beat), at = base.t0 + k * beat + (x.on ? 0 : (.2 + .6 * R()) * beat); if (at > end) { out.push(cur); cur = []; t = FROM; k = Math.ceil((t - base.t0) / beat); at = base.t0 + k * beat + (x.on ? 0 : (.2 + .6 * R()) * beat); } cur.push({ ...x, t: Math.round(at * RATE / 128) * 128 / RATE }); t = at + GAP; } if (cur.length) out.push(cur); return out; }
const sub = (a, b) => a.map((x, k) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] - b[k][i]; return y; });
async function rec(cond, songNo, what) {
  const C = COND[cond], seed = SEEDS[songNo], parts = PARTS.slice(0, C.n), W = await open(), o = { ...C, seed, parts, seconds: 256 * 60 / 100 / 4 / C.speed + 1.4 }, out = { cond, songNo, seed, sha: shas(), taps: [], extra: [], lead: [] };
  try {
    const base = await W.rec(o), end = base.t0 + 256 * base.spt; out.stolen = base.stolen; out.late = base.late;
    if (what === 'mix') { // (c) 厚み
      const L = lufs(base.ch, 2.5, end), F = []; let mid = 0, side = 0, lr = 0, l2 = 0, r2 = 0; for (let t = 2.5; t < end - .1; t += .1) F.push(bands(base.ch, t, .1)); for (let i = 2.5 * RATE | 0; i < end * RATE; i++) { const a = base.ch[0][i], b = base.ch[1][i]; mid += (a + b) ** 2; side += (a - b) ** 2; lr += a * b; l2 += a * a; r2 += b * b; }
      const g = (a, z) => dB(mean(F.map(B => { let s = 0; for (let b = 0; b < NB; b++) if (MIDF[b] >= a && MIDF[b] < z) s += B[b]; return s; }))), bars = 16, notes = base.ev.length / bars, strikes = new Set(base.ev.map(e => Math.round(e.t))).size / bars;
      out.thick = { lufs: r(L.I, 2), lufsMax: r(L.max, 2), sone: r(mean(F.map(sone)), 2), heard: r(mean(F.map(heard)), 2), notesPerBar: r(notes), strikesPerBar: r(strikes), low: r(g(0, 250)), mid: r(g(250, 1000)), high: r(g(1000, 4000)), top: r(g(4000, 2e4)), sideDb: r(dB(side / mid)), corr: r(lr / Math.sqrt(l2 * r2), 3), peak: r(Math.max(...base.ch.map(c => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0))), 3) };
    }
    if (what !== 'mix') { // (a) さわった音：足した録音 − 足さない録音
      const run = async (list, sd, to) => { for (const taps of slots(list, base, sd).filter((_, j) => !/\d$/.test(what) || j % 2 === +what.slice(-1))) { const x = await W.rec({ ...o, taps }), d = sub(x.ch, base.ch); for (const p of taps) { const one = w => { const S = bands(d, p.t, w), M = bands(base.ch, p.t, w), R = ratio(S, M); return { n: count(R, LINE.tapDb), best: r(Math.max(...R)), sm: r(dB(total(S) / total(M))), own: own(S), R: R.map(v => r(v)) }; }; const a = one(LINE.tapWin), b = one(.3); to.push({ part: p.part || p.name, on: p.on, i: p.i, t: r(p.t, 3), n120: a.n, n300: b.n, best120: a.best, sm120: a.sm, sm300: b.sm, own: a.own, R: a.R }); } } };
      if (what.startsWith('taps')) await run(plan(parts), seed * 7 + C.pass, out.taps); else await run(EXTRA.flatMap(([name, x]) => [0, 1, 2, 3].map(i => ({ ...x, name, i, on: i % 2 }))), seed * 13 + C.pass, out.extra);
    } else { // (b) 主旋律だけの録音と、伴奏だけの録音
      const A = await W.rec({ ...o, keep: 'lead' }), B = await W.rec({ ...o, keep: 'back' }); for (const e of base.ev) if (e.lead) { const t = base.t0 + e.t * base.spt, len = e.n * .96 * base.spt; if (t < 2.5) continue; const one = w => { const S = bands(A.ch, t, w), M = bands(B.ch, t, w), R = ratio(S, M); return [count(R, LINE.leadDb), r(dB(total(S) / total(M))), r(R[EDGE.findIndex(f => f > hz(e.m)) - 1])]; }, a = one(Math.min(.12, len)), b = one(Math.min(LINE.leadWin, len)); out.lead.push({ t: r(e.t, 2), p: e.p, m: e.m, n120: a[0], n300: b[0], sm300: b[1], base300: b[2] }); }
    }
  } finally { await W.close(); }
  mkdirSync(TMP, { recursive: true }); writeFileSync(TMP + `${cond}_${songNo}_${what}.json`, JSON.stringify(out)); return out;
}

// ---- まとめ ----
const share = (a, f) => a.length ? a.filter(f).length / a.length : null, stat = (a, f) => ({ 中央値: r(med(a.map(f))), 最悪値: r(Math.min(...a.map(f))) });
const tapOk = x => x.n120 >= LINE.tapBands, tapOk2 = x => tapOk(x) || x.own.length > 0 && x.own.length < LINE.tapBands && x.own.every(b => x.R[b] >= LINE.tapDb), leadOk = x => x.n300 >= LINE.leadBands, longest = a => { let m = 0, k = 0; for (const x of a) m = Math.max(m, k = leadOk(x) ? 0 : k + 1); return m; };
export const tapRow = a => ({ 回数: a.length, 合格の割合: r(share(a, tapOk), 2), '聞き取れる帯域120ms': stat(a, x => x.n120), '聞き取れる帯域300ms': stat(a, x => x.n300), '全体の力の差dB': stat(a, x => x.sm120), 拍の上の合格: r(share(a.filter(x => x.on), tapOk), 2), 拍の間の合格: r(share(a.filter(x => !x.on), tapOk), 2), おもな帯域の数: med(a.map(x => x.own.length)), 合格: share(a, tapOk) >= LINE.tapShare, 補った線の割合: r(share(a, tapOk2), 2), 補った線の合格: share(a, tapOk2) >= LINE.tapShare });
const load = () => Object.keys(COND).flatMap(c => SEEDS.flatMap((_, s) => ['mix', 'taps', 'taps0', 'taps1', 'extra'].map(w => TMP + `${c}_${s}_${w}.json`))).filter(f => existsSync(f)).map(f => JSON.parse(readFileSync(f, 'utf8')));
export function summary(D) {
  const cs = Object.keys(COND).sort((a, b) => (a === 'F') - (b === 'F') || a - b).filter(c => D.some(d => d.cond === c)), of = c => D.filter(d => d.cond === c), o = { さわった音: {}, そのほかのさわった音: {}, 主旋律: {}, 厚み: {} };
  for (const c of cs) { const t = of(c).flatMap(d => d.taps); if (t.length) { o.さわった音[c] = { 全部: tapRow(t), ...Object.fromEntries(PARTS.filter(p => t.some(x => x.part === p)).map(p => [p, tapRow(t.filter(x => x.part === p))])) }; } const e = of(c).flatMap(d => d.extra); if (e.length) o.そのほかのさわった音[c] = Object.fromEntries(EXTRA.map(([n]) => [n, tapRow(e.filter(x => x.part === n))]));
    const L = of(c).filter(d => d.lead.length); if (L.length) { const a = L.flatMap(d => d.lead); o.主旋律[c] = { 音の数: a.length, 合格の割合: r(share(a, leadOk), 2), '聞き取れる帯域300ms': stat(a, x => x.n300), '聞き取れる帯域120ms': stat(a, x => x.n120), '伴奏との力の差dB': stat(a, x => x.sm300), '音の高さの帯域での差dB': stat(a, x => x.base300), 続けて埋もれた最長: Math.max(...L.map(d => longest(d.lead))), 歌い手ごと: Object.fromEntries([...new Set(a.map(x => x.p))].map(p => [p, r(share(a.filter(x => x.p === p), leadOk), 2)])), 合格: share(a, leadOk) >= LINE.leadShare && Math.max(...L.map(d => longest(d.lead))) <= LINE.leadRun }; } }
  const th = c => of(c).filter(d => d.thick); for (const c of cs) if (th(c).length) o.厚み[c] = Object.fromEntries(Object.keys(th(c)[0].thick).map(k => [k, r(med(th(c).map(d => d.thick[k])), 2)]));
  o.段ごと = {}; const all = cs.filter(c => th(c).length), seq = all.filter(c => c !== 'F'); for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i], per = th(b).map(d => { const p = th(a).find(x => x.songNo === d.songNo); if (!p) return null; const u = p.thick, v = d.thick, s = [v.sone / u.sone, v.notesPerBar / u.notesPerBar, v.heard - u.heard, v.lufs - u.lufs]; return { s, n: (s[0] >= LINE.stepLoud) + (s[1] >= LINE.stepNotes) + (s[2] >= LINE.stepBands) }; }).filter(Boolean), m = k => r(med(per.map(x => x.s[k])), 2); o.段ごと[a + '→' + b] = { 大きさの倍率: m(0), 音の数の倍率: m(1), 聞こえる帯域の増え: m(2), LUFSの増え: m(3), 気づける変化の数: { 中央値: med(per.map(x => x.n)), 最悪値: Math.min(...per.map(x => x.n)) }, 合格: med(per.map(x => x.n)) >= LINE.stepNeed && Math.min(...per.map(x => x.n)) >= 1 }; }
  if (seq.length > 1) { const rise = o.厚み[seq[seq.length - 1]].lufs - o.厚み[seq[0]].lufs; o.全体の増えLU = r(rise, 2); o.全体の増え合格 = rise >= LINE.riseMin && rise <= LINE.riseMax; }
  return o;
}
const show = o => { for (const c in o.さわった音) for (const p in o.さわった音[c]) { const x = o.さわった音[c][p]; console.log(c, p.padEnd(6), x.合格 ? 'ok' : 'NG', x.合格の割合, '補', x.補った線の合格 ? 'ok' : 'NG', x.補った線の割合, 'おもな', x.おもな帯域の数, '拍上', x.拍の上の合格, '拍間', x.拍の間の合格, '帯域120', JSON.stringify(Object.values(x['聞き取れる帯域120ms'])), '300', JSON.stringify(Object.values(x['聞き取れる帯域300ms'])), 'S/M', JSON.stringify(Object.values(x['全体の力の差dB']))); } for (const c in o.そのほかのさわった音) for (const p in o.そのほかのさわった音[c]) { const x = o.そのほかのさわった音[c][p]; console.log(c, p, x.合格 ? 'ok' : 'NG', x.合格の割合, JSON.stringify(Object.values(x['聞き取れる帯域120ms'])), JSON.stringify(Object.values(x['全体の力の差dB']))); } for (const c in o.主旋律) console.log('主旋律', c, JSON.stringify(o.主旋律[c])); for (const c in o.厚み) console.log('厚み', c, JSON.stringify(o.厚み[c])); for (const c in o.段ごと) console.log('段', c, JSON.stringify(o.段ごと[c])); console.log('全体', o.全体の増えLU, o.全体の増え合格); };

const [cmd, a, b, w] = process.argv.slice(2);
if (cmd === 'rec') { const t = Date.now(), d = await rec(a, +b, w); console.log(a, b, w, 'さわった', d.taps.length + d.extra.length, '主旋律', d.lead.length, JSON.stringify(d.thick || ''), '止めた音', d.stolen, 'おくれ', d.late, ((Date.now() - t) / 1000).toFixed(1) + '秒'); }
if (cmd === 'show') show(summary(load()));
if (cmd === 'sum') { const D = load(), o = summary(D); show(o); if (new Set(D.map(d => JSON.stringify(d.sha))).size > 1) throw new Error('途中で部品が変わった。測り直す'); save('mix.json', { 測った日時: new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 16).replace('T', ' ') + ' JST', sha256: D[0].sha, 合格の線: LINE, ...o }); }
if (cmd === 'check') await (async () => {
  const W = await open(), C = COND[9], o = { ...C, seed: SEEDS[0], parts: PARTS, seconds: 38 }, ok = (n, v, x) => console.log(v ? 'ok' : 'NG', n, x), top = c => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0); try {
    const A = await W.rec(o); if (a === '1') { const B = await W.rec(o), d = sub(A.ch, B.ch); ok('同じ録音を2回すると、差はほぼ0', top(d[0]) < 1e-4, top(d[0]));
    const x = await W.rec({ ...o, speed: 1, pans: {} }), y = await record(W.p, { seed: SEEDS[0], level: LEVEL, passes: [C.pass], parts: PARTS, seconds: 38, rate: RATE }), l = [lufs(x.ch, 3, 34).I, lufs(y.channels, 3, 34).I]; ok('Music.offline の録音と大きさが合う（±0.5 LU）', Math.abs(l[0] - l[1]) < .5, l.map(v => r(v, 2))); return; }
    const taps = slots(plan(PARTS), A, 5)[0], run = async patch => { const base = await W.rec({ ...o, patch }), z = await W.rec({ ...o, patch, taps }), D = sub(z.ch, base.ch); return mean(taps.map(p => count(ratio(bands(D, p.t, LINE.tapWin), bands(base.ch, p.t, LINE.tapWin)), LINE.tapDb) >= LINE.tapBands ? 1 : 0)); }, g = k => [['g.gain.value = vel;', `g.gain.value = vel * (tap ? ${k} : 1);`]];
    const s = [await run(g(.1)), await run([]), await run(g(3))]; ok('さわった音を −20dB にすると落ち、+10dB にすると上がる', s[0] < .1 && s[2] > s[1] + .3, s.map(v => r(v, 2)));
  } finally { await W.close(); }
})();
