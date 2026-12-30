// 自動の遊び手（core/hands.js と games/<id>/play.js）が、遊び手としてまともかを検査する。遊び手もゲームも書きかえず、外から計器をつけて測る。
//  測る：   node tools/sanity.mjs --run base|factor|ace|leak|circle|own [--par 4] [--limit 秒] [--only 文字列]   … 1回ごとに記録へ書き足す。途中で止めても続きから
//  まとめ： node tools/sanity.mjs --report                                                   … 記録から数を出し、合否を決める（終了コード 0 = 不具合なし、1 = あり）
// ゲームごとに書くのは GAME の中だけ。
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, openGame, closeBrowser, pool, argv } from '../core/run.mjs';
import { loadBalance, median } from '../core/balance.mjs';
const a = argv(), ID = a.game || 'm09', OUT = resolve(ROOT, a.dir || 'findings/07_hands'), FILE = join(OUT, a.file || 'runs.jsonl'), SECS = +(a.secs || 180);

// ── ゲームごとの部分 ──
const GAME = {
  want: { ストローをタップ: 'straw', ストローを長押し: 'straw', 'plan:吹く': 'straw', 吹く: 'straw', 連打: 'straw', 玉をタップ: 'bubble', 玉をひっぱる: 'bubble', 集める: 'bubble', 山場の玉: 'hero' }, // 位置で渡される物の、ねらいの種類（名前で渡される物は、その場所にある物から決まる）
  // 計算を軽くする差し替え（毛並みの細かさと、画面へ描く命令だけ）。まだ own で確かめていないので、ふだんは使わない（--batch 4 で使う）
  light: t => { for (const [f, g] of [['const F = R.fb; camera(dt); frameData(); propsUpdate(dt);', 'const F = R.fb; camera(dt); frameData(); propsUpdate(dt); if (R.fr > 4) return;'], ['cell = A.s > .9 ? .0205 : .024', 'cell = .09']]) { if (t.split(f).length !== 2) throw new Error('軽くする場所が見つからない: ' + f); t = t.replace(f, () => g); } return t; },
  seenKeys: ['x', 'y', 'r'], stateKeys: ['inClimax'], // 画面を見れば分かること。これ以外を読んだら「見えないはずの情報」
  // 精密な遊び手より良い手をさがす。使ってよいのは visible() の x・y・r と、ストローの場所だけ
  alts: `(() => { const A = () => window.__ADAPTER, seen = () => A().visible().filter(b => b.x > 10 && b.y > 10 && b.x < innerWidth - 10 && b.y < innerHeight - 10).sort((a, b) => b.r - a.r), xy = L => L.map(b => ({ x: b.x, y: b.y })), base = window.__PLAY.plan; let k = 0;
    const blow = () => ({ id: '吹く', tap: 'straw', sec: .08 }), big = (n, sec) => { const B = seen(); return B.length < 2 ? blow() : { id: '集める', drag: xy(B.slice(0, n)), sec }; };
    window.__ALT = {
      大きい玉どうしをくっつける: () => big(4, 1.6),
      大きい玉を次に大きい玉へすぐ運ぶ: () => big(2, .7),
      連打で増やしてから集める: r => seen().length < 44 ? blow() : base(r),
      連打3回と集めるを交互に: r => (k++ % 4 < 3) ? blow() : base(r),
      連打2回と大きい玉どうしを交互に: () => (k++ % 3 < 2) ? blow() : big(4, 1.6),
      連打1回と大きい玉どうしを交互に: () => (k++ % 2 < 1) ? blow() : big(5, 2.0),
    }; })();`,
};

// ── ページ側の計器 ──
const PROBE = `(() => { const K = window.__K, O = window.__OPS; const R = { touches: [], reads: {}, gameReads: 0, lost: {}, weights: { n: 0, over: 0, max: 0, shareOver: 0 }, acts: [], sees: [] };
  window.__PROBE = { R, install({ want, trace, eyes }) { const A = window.__ADAPTER, P = window.__PLAY, meta = new WeakMap(); let look = null, inside = false, lastL = null; const what = (x, y) => A.what(x, y), clampX = x => Math.min(innerWidth - 1, Math.max(0, Math.round(x))), clampY = y => Math.min(innerHeight - 1, Math.max(0, Math.round(y))), which = (x, y) => { const g = window.__probeGame; if (!g || !g.pick) return null; const h = g.pick(x, y); return h.b ? h.b.id : null; };
      const g0 = window.__game; window.__probeGame = g0; let armed = false; try { let v = g0; Object.defineProperty(window, '__game', { configurable: true, get() { if (inside) R.gameReads++; return v; }, set(n) { v = n; window.__probeGame = n; } }); } catch (_) { }
      const tagAct = o => { for (const q of (o.drag || [o.tap || o.hold])) if (q && typeof q === 'object') meta.set(q, o.id); };
      const settle = () => { if (!lastL) return; const L = lastL; lastL = null; let s = 0, ov = 0; for (const q of L) if (q.w != null) { const f = q.w / q.pull; R.weights.n++; s += q.w; if (f > 1.0001) { R.weights.over++; ov += q.w; } R.weights.max = Math.max(R.weights.max, f); } if (s) R.weights.shareOver += ov / s; R.weights.calls = (R.weights.calls || 0) + 1; };
      const read = (k) => { R.reads[k] = (R.reads[k] || 0) + 1; };
      if (trace) { const vis = A.visible, st = A.state, fi = A.find; A.visible = () => { const L = vis(); return inside ? L.map(b => new Proxy(b, { get(t, k) { if (typeof k === 'string') read('visible.' + k); return t[k]; }, ownKeys(t) { read('visible.*'); return Reflect.ownKeys(t); } })) : L; }; A.state = () => { const s = st(); return inside ? new Proxy(s, { get(t, k) { if (typeof k === 'string') read('state.' + k); return t[k]; } }) : s; }; A.find = (id, r) => { if (inside) read('find(' + id + ')'); return fi(id, r); }; for (const k of ['roots', 'print', 'feedback', 'what', 'things']) { const f = A[k]; A[k] = (...x) => { if (inside) read(k + '()'); return f(...x); }; } }
      for (const k of ['options', 'plan']) { const f = P[k]; P[k] = r => { settle(); inside = true; let o; try { o = f(r); } finally { inside = false; } if (k === 'options') { for (const q of o) tagAct(q); lastL = o; } else if (o) tagAct(o); return o; }; }
      const place0 = O.place; O.place = (q, r) => { const p = place0(q, r), f = K.T.frames; if (!look || look.f !== f) look = { f, L: [] }; const id = typeof q === 'string' ? q : meta.get(q) || '点'; look.L.push({ id, p, k: p ? what(p.x, p.y) : null, b: p ? which(p.x, p.y) : null }); if (!p) R.lost[id] = (R.lost[id] || 0) + 1; return p; };
      const H = K.hand, press0 = H.press, move0 = H.move, lift0 = H.lift, open = new Map();
      H.press = (id, x, y) => { if (H.down.has(id)) return press0(id, x, y); const q = look && look.L[0], cx = clampX(x), cy = clampY(y), f0 = A.feedback(), s0 = A.state(), t = { f: K.T.frames, x: Math.round(x), y: Math.round(y), out: x < 0 || y < 0 || x > innerWidth - 1 || y > innerHeight - 1 ? 1 : 0, hit: what(cx, cy), hb: which(cx, cy), climax: s0.inClimax };
        if (q && q.p) { t.id = q.id; t.want = want[q.id] || q.k; t.look = q.k; t.still = what(q.p.x, q.p.y); t.dx = +(x - q.p.x).toFixed(1); t.dy = +(y - q.p.y).toFixed(1); t.lag = K.T.frames - look.f; t.lb = q.b; t.n = look.L.length; } press0(id, x, y); const f1 = A.feedback(); t.reply = Object.keys(f1).filter(k => f1[k] > (f0[k] || 0)).join('+'); t.s0 = s0; open.set(id, t); R.touches.push(t); };
      H.move = (id, x, y) => { const t = open.get(id); if (t && H.down.has(id)) { t.path = (t.path || 0) + Math.hypot(x - (t.ex == null ? t.x : t.ex), y - (t.ey == null ? t.y : t.ey)); t.ex = x; t.ey = y; if (x < 0 || y < 0 || x > innerWidth - 1 || y > innerHeight - 1) t.outMove = 1; } return move0(id, x, y); };
      H.lift = (id, how) => { const t = open.get(id); if (t && H.down.has(id)) { const s = A.state(); t.len = K.T.frames - t.f; t.born = s.born - t.s0.born; t.merges = s.merges - t.s0.merges; delete t.s0; open.delete(id); } return lift0(id, how); };
      if (eyes) { const f0 = K.frame; let i = 0; K.frame = async () => { await f0(); if (A.ready() && window.__started) R.sees.push(K.hash([A.visible().map(b => [b.x, b.y, b.r]), A.state().inClimax]).slice(0, 8)); }; }
      this.finish = () => { settle(); for (const t of R.touches) delete t.s0; return R; }; } };
  // 自前の進行役：2本指など、person に載らない遊び方のため。数え方は session と同じ（同じ結果になるかも検査する）
  window.__LOOP = async ({ gens, seed, secs, goal, busy }) => { if (!await K.boot()) return { dead: true }; const A = window.__ADAPTER, rnd = K.mulberry(seed * 104729 + 3), G = gens(rnd), N = secs * 60, w = O.watcher(); let prev = A.state(), start = prev, first = null, openAt = 0; const gaps = [];
    for (let f = 1; f <= N; f++) { for (const g of G) g.next(); await K.frame(); const s = A.state(), sec = f / 60; if (s[goal] > prev[goal]) { if (first === null) first = sec; else if (openAt !== null) gaps.push(+(sec - openAt).toFixed(2)); openAt = null; } if (busy && prev[busy] && !s[busy]) openAt = sec; prev = s; if (f % 30 === 0) w.look(f % 300 === 0); if (f % 1800 === 0) await K.rest(); } return { seed, first, gaps, start, end: prev, broken: w.found, errors: K.T.errors }; };
})();`;

const { game, B } = await loadBalance(ID); const js = f => join(ROOT, f), INJECT = [js('core/ops.js'), js('core/hands.js'), join(game.dir, 'play.js')];
const FIX = ['Math.max(.12, Math.pow(.6, w.n) + (t - w.t) / 1800)', 'Math.max(.12, Math.min(1, Math.pow(.6, w.n) + (t - w.t) / 1800))'], fixed = () => { const t = readFileSync(INJECT[1], 'utf8'); if (t.split(FIX[0]).length !== 2) throw new Error('直す場所が見つからない'); return t.replace(FIX[0], () => FIX[1]); };
// 1回ぶん。job: { key, who, seed, secs, tweak, values, alt, two, probe, trace, eyes, raw }
// 1枚のページで続けて何回も遊ぶ（開くたびの順番待ちと下ごしらえを減らす）。2回目からは、読みこみ直して種だけを変える。まだ own で確かめていないので、ふだんは使わない（--batch 4 で使う）
const RESEED = `(() => { const s = new URLSearchParams(location.search).get('seed'); if (s) { window.__K.cfg.seed = +s; Math.random = window.__K.mulberry(+s * 7919 + 17); } })();`;
async function batch(J, done) { let o = null; const R = []; try { for (const j of J) { const r = await once(j, o); o = r.o; done(j, r.out); R.push(r.out); } } finally { if (o) await o.close(); } return R; }
async function once(j, opened) {
  if (opened) { await opened.page.evaluate(() => sessionStorage.clear()); await opened.page.goto('http://game.test/' + game.entry + '?seed=' + j.seed, { waitUntil: 'load', timeout: 60e3 }); }
  const o = opened || await openGame(game, { cfg: { seed: j.seed }, values: j.values, mutate: j.light === false ? undefined : (t, f) => f === game.entry ? GAME.light(t) : t, inject: [INJECT[0], j.fix ? fixed() : INJECT[1], INJECT[2], GAME.alts, PROBE, RESEED] }); const t0 = Date.now();
  try {
    const r = await o.page.evaluate(async ({ j, want, goal, busy }) => {
      const P = window.__PLAY, K = window.__K, O = window.__OPS; if (j.alt) { const f = window.__ALT[j.alt]; P.plan = f; }
      if (j.equal) { const f = P.options; P.options = r => f(r).map(q => (q.pull = 1, q)); }
      if (j.probe !== false) { window.__PROBE.install({ want, trace: j.trace, eyes: j.eyes }); window.__started = 1; } let R;
      if (j.two || j.loop) R = await window.__LOOP({ seed: j.seed, secs: j.secs, goal, busy, gens: rnd => { const L = [window.__HANDS.make(j.who, P, rnd, null, j.tweak)]; if (j.two) { const r2 = K.mulberry(j.seed * 31 + 7), per = Math.round(60 / j.two); L.push((function* () { for (let i = 0; ; i++) { if (i % per === 0) { const p = O.place('straw', r2); if (p) K.hand.press(2, p.x, p.y); } if (i % per === 5) K.hand.lift(2); yield; } })()); } return L; } });
      else R = await window.__HANDS.session({ who: j.who, seed: j.seed, secs: j.secs, goal, busy, tweak: j.tweak });
      const p = j.probe !== false ? window.__PROBE.finish() : null; return { R, p, print: K.hash(window.__ADAPTER.print()), size: [innerWidth, innerHeight] };
    }, { j, want: GAME.want, goal: B.goal, busy: B.busy });
    const R = r.R, out = { key: j.key, who: j.who, seed: j.seed, secs: j.secs, tweak: j.tweak, values: j.values, alt: j.alt, first: R.first, gaps: R.gaps, goals: R.end[B.goal] - R.start[B.goal], prog: Object.fromEntries(B.progress.map(k => [k, R.end[k] - R.start[k]])), acts: R.acts, count: R.count, broken: (R.broken || []).length, errors: (R.errors || []).length, print: r.print, ms: Date.now() - t0 };
    if (r.p) { out.touch = digest(r.p.touches, j.secs, r.size); out.weights = r.p.weights; out.lost = r.p.lost; if (j.trace) { out.reads = r.p.reads; out.gameReads = r.p.gameReads; } if (j.speed) out.speeds = r.p.touches.filter(t => t.path && t.len > 6).map(t => Math.round(t.path / t.len * 60)); if (j.raw) out.raw = r.p.touches.map(t => [t.f, t.id, t.want, t.hit, t.dx, t.dy, t.len, t.reply, t.born, t.merges]); if (j.eyes) { out.sees = r.p.sees; out.raw = r.p.touches.map(t => [t.f, t.x, t.y, t.id]); } } return { out, o };
  } catch (e) { if (!opened) await o.close(); throw e; }
}
// 触った記録を、合計できる形に縮める
function digest(T, secs, [W, Hh]) {
  const d = { n: T.length, out: 0, outMove: 0, hits: {}, wants: {}, table: {}, same: 0, stillSame: 0, wanted: 0, bubbleSame: 0, bubbleWanted: 0, replied: 0, bornTouch: 0, mergeIn: 0, mergeSec: 0, down: 0, ex: 0, exx: 0, ey: 0, eyy: 0, en: 0, minStart: 1e9, minGap: 1e9, minLen: 1e9, lagMin: 1e9, lagMax: 0, perMinMax: 0, climax: 0, climaxHit: {} }; let prev = null;
  for (const t of T) {
    d.out += t.out; d.outMove += t.outMove || 0; d.hits[t.hit] = (d.hits[t.hit] || 0) + 1; if (t.reply) d.replied++; if (t.hit === 'straw') d.bornTouch++; if (t.climax) { d.climax++; d.climaxHit[t.hit] = (d.climaxHit[t.hit] || 0) + 1; }
    if (t.want) { d.wanted++; const k = t.want + '>' + t.hit; d.table[k] = (d.table[k] || 0) + 1; if (t.want === t.hit) d.same++; if (t.want === t.still) d.stillSame++; if (t.want === 'bubble' && t.lb != null) { d.bubbleWanted++; if (t.lb === t.hb) d.bubbleSame++; } }
    if (t.dx != null) { d.en++; d.ex += t.dx; d.exx += t.dx * t.dx; d.ey += t.dy; d.eyy += t.dy * t.dy; } if (t.lag != null) { d.lagMin = Math.min(d.lagMin, t.lag); d.lagMax = Math.max(d.lagMax, t.lag); }
    if (t.hit === 'bubble' && t.n > 1) { d.mergeIn += t.merges || 0; d.mergeSec += (t.len || 0) / 60; d.dragsOnBubble = (d.dragsOnBubble || 0) + 1; if (t.merges) d.dragsMerged = (d.dragsMerged || 0) + 1; }
    if (t.len != null) { d.down += t.len; d.minLen = Math.min(d.minLen, t.len); } if (prev) { d.minStart = Math.min(d.minStart, t.f - prev.f); if (prev.len != null) d.minGap = Math.min(d.minGap, t.f - prev.f - prev.len); } prev = t;
  } for (let s = 0; s + 10 <= secs; s += 5) d.perMinMax = Math.max(d.perMinMax, T.filter(t => t.f >= T[0].f + s * 60 && t.f < T[0].f + (s + 10) * 60).length * 6); return d;
}

// ── 実験の計画 ──
const KIDS = ['childA', 'childB', 'childC'], range = (n, f = 1) => Array.from({ length: n }, (_, i) => f + i), FACT = ['react', 'every', 'aim', 'goal', 'lapse'];
const PEOPLE = Object.fromEntries([...readFileSync(js('core/hands.js'), 'utf8').matchAll(/(child[ABC]|ace): (\{[^}]+\})/g)].map(m => [m[1], (0, eval)('(' + m[2] + ')')]));
const plans = {
  // 種24個ぶんの、設定どおりの遊び。①②③⑧ と、⑥の比べる相手
  base: () => range(24).flatMap(seed => ['idle', ...KIDS].map(who => ({ key: `base/${who}/${seed}`, who, seed, raw: seed <= 2 }))).concat(range(6).flatMap(seed => (seed <= 3 ? ['mash', 'one', 'ace'] : ['ace']).map(who => ({ key: `base/${who}/${seed}`, who, seed, raw: seed <= 1 })))).sort((x, y) => x.seed - y.seed),
  // 5つの設定を同時に ±30% 振る16通り（2の5-1乗の計画）を3回ずつ。どの設定の効き目も、48回すべてから分かる
  factor: () => (a.who || 'childB,childC,childA').split(',').flatMap(who => range(3, 0).flatMap(rep => range(16, 0).map(i => { const s = [0, 1, 2, 3].map(b => i >> b & 1 ? 1 : -1); s.push(s[0] * s[1] * s[2] * s[3]); const tweak = {}; FACT.forEach((k, q) => { tweak[k] = Math.min(k === 'goal' || k === 'lapse' ? 1 : 1e9, +(PEOPLE[who][k] * (1 + .3 * s[q])).toFixed(4)); }); return { key: `factor/${who}/${rep}/${i}`, who, seed: 1 + (rep * 8 + (i * 5 + rep) % 16) % 24, tweak, signs: s }; }))),
  // 精密な遊び手を上回る手をさがす
  ace: () => { const n = +(a.seeds || 2), names = [...GAME.alts.matchAll(/^\s{6}([^\s:]+): /gm)].map(m => m[1]); return [...range(n).flatMap(seed => names.map(alt => ({ key: `ace/${alt}/${seed}`, who: 'ace', alt, seed }))), ...range(n).flatMap(seed => [['二本指：集める＋毎秒3回の連打', undefined], ['二本指：大きい玉どうし＋毎秒3回の連打', '大きい玉どうしをくっつける']].map(([name, alt]) => ({ key: `ace/${name}/${seed}`, who: 'ace', alt, two: 3, seed })))]; },
  aceMore: () => range(12).map(seed => ({ key: `base/ace/${seed}`, who: 'ace', seed })).concat((a.alt || '').split(',').filter(Boolean).flatMap(alt => range(12).map(seed => ({ key: `ace/${alt}/${seed}`, who: 'ace', alt: alt.startsWith('二本指') ? (/大きい/.test(alt) ? '大きい玉どうしをくっつける' : undefined) : alt, two: alt.startsWith('二本指') ? 3 : undefined, seed })))),
  // 見えないはずの情報を読んでいないか
  leak: () => [...KIDS, 'ace'].flatMap(who => [31, 32].map(seed => ({ key: `leak/${who}/${seed}`, who, seed, trace: true, secs: 90 }))),
  // 数値を変えたとき、画面に見える違いが出るより先に、手の動きが変わらないか
  circle: () => [{ id: 'もと', v: null }, ...B.params.map(p => ({ id: p.id, v: p.values[0] }))].map(q => ({ key: `circle/${q.id}=${q.v}`, who: 'childC', seed: 33, secs: 75, eyes: true, values: q.v === null ? {} : { [q.id]: q.v } })),
  // なぞる速さ（1秒に何px）
  speed: () => [...KIDS, 'ace'].flatMap(who => [35, 36].map(seed => ({ key: `speed/${who}/${seed}`, who, seed, secs: 90, speed: true }))),
  // 「飽き」のもどりすぎを直した遊び手（core/hands.js は書きかえず、読み込みのときだけ直す）
  fix: () => range(12).flatMap(seed => ['childB'].map(who => ({ key: `fix/${who}/${seed}`, who, seed, fix: true }))),
  // 「手の出やすさ」の重みをすべて同じにしたら、どれだけ変わるか
  equal: () => range(12).flatMap(seed => ['childB'].map(who => ({ key: `equal/${who}/${seed}`, who, seed, equal: true }))),
  // この道具そのものの検査：計器をつけても結果が変わらない・2回やって同じ・自前の進行役が session と同じ
  own: () => ['childB', 'ace'].flatMap(who => [{ key: `own/${who}/原本のまま・計器なし`, probe: false, light: false }, { key: `own/${who}/計器なし`, probe: false }, { key: `own/${who}/計器あり` }, { key: `own/${who}/計器あり2回目` }, { key: `own/${who}/自前の進行役`, loop: true }, { key: `own-dummy/${who}`, seed: 21 }, { key: `own/${who}/同じページで続けて` }].map(q => ({ who, seed: 34, secs: 90, ...q }))),
};
const load = () => { const m = new Map(); if (existsSync(FILE)) for (const l of readFileSync(FILE, 'utf8').split('\n')) if (l) { try { const r = JSON.parse(l); m.set(r.key, r); } catch (_) { } } return m; };
if (a.run) {
  mkdirSync(OUT, { recursive: true }); const done = load(), end = Date.now() + (+a.limit || 1e6) * 1000; let jobs = String(a.run).split(',').flatMap(q => { const [k, n] = q.split('@'), L = plans[k](); return n ? L.slice(0, +n) : L; }).map(j => ({ secs: SECS, ...j })).filter(j => !done.has(j.key) && (!a.only || j.key.includes(a.only))); if (a.max) jobs = jobs.slice(0, +a.max); let n = 0;
  const same = j => JSON.stringify([j.values || {}, !!j.fix, j.light !== false]), B4 = +(a.batch || 1), packs = []; for (const j of jobs) { const p = packs.find(p => p.length < B4 && same(p[0]) === same(j)); p ? p.push(j) : packs.push([j]); }
  const R = await pool(packs, +(a.par || 4), async J => { if (Date.now() > end) return null; return batch(J, (j, r) => { if (j.signs) r.signs = j.signs; appendFileSync(FILE, JSON.stringify(r) + '\n'); n++; }); }); const bad = R.filter(r => r && r.failed); console.log(`${a.run}: ${n} 回を記録、残り ${jobs.length - n} 回${bad.length ? '、失敗 ' + bad.length + '： ' + bad[0].failed : ''}`); await closeBrowser(); process.exit(bad.length ? 2 : 0);
}

// ── まとめ ──
const rows = [...load().values()], pick = (p, who) => rows.filter(r => r.key.startsWith(p + '/') && (!who || r.who === who)).sort((x, y) => x.seed - y.seed), sum = L => L.reduce((s, v) => s + v, 0), pct = (x, y) => y ? +(100 * x / y).toFixed(1) : null, q = (L, p) => { const s = [...L].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const add = (L, k) => sum(L.map(r => r.touch[k] || 0)), merge = (L, k) => { const o = {}; for (const r of L) for (const [n, v] of Object.entries(r.touch[k])) o[n] = (o[n] || 0) + v; return Object.fromEntries(Object.entries(o).sort((x, y) => y[1] - x[1])); };
let sd = 12345; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; const checks = [], check = (id, ok, detail) => { checks.push({ id, ok, detail }); }, rep = { made: new Date().toISOString(), runs: rows.length };
const idleOf = seed => rows.find(r => r.key === `base/idle/${seed}`), born = r => { const i = idleOf(r.seed); return i ? r.prog[B.progress[0]] / i.prog[B.progress[0]] : null; };
const M = { first: L => median(L.map(r => r.first === null ? SECS * 1.5 : r.first)), gap: L => { const g = L.flatMap(r => r.gaps); return g.length ? median(g) : NaN; }, vsIdle: L => median(L.map(born).filter(v => v !== null)) }; // 判定（core/balance.mjs の summarize）と同じ数え方
const f = (v, d = 2) => v == null || Number.isNaN(v) ? '—' : typeof v === 'number' ? +v.toFixed(d) : v;

{ // この道具そのもの
  const by = {}; for (const r of pick('own')) (by[r.who] = by[r.who] || []).push(r); rep.own = Object.fromEntries(Object.entries(by).map(([w, L]) => [w, { runs: L.length, prints: [...new Set(L.map(r => r.print))] }])); check('この道具が結果を変えていない（計器あり・なし、軽い計算、2回目、自前の進行役）', Object.values(rep.own).every(o => o.prints.length === 1), JSON.stringify(rep.own));
}
rep.who = {}; for (const who of ['mash', 'one', ...KIDS, 'ace']) { // ①②③
  const L = pick('base', who).filter(r => r.touch); if (!L.length) continue; const p = PEOPLE[who], n = add(L, 'n'), en = add(L, 'en'), mn = k => Math.min(...L.map(r => r.touch[k])), mx = k => Math.max(...L.map(r => r.touch[k])), sdx = Math.sqrt((add(L, 'exx') + add(L, 'eyy')) / (2 * en)), hits = merge(L, 'hits'), T = merge(L, 'table'), wantN = {}; for (const [k, v] of Object.entries(T)) { const w = k.split('>')[0]; wantN[w] = (wantN[w] || 0) + v; }
  const w = { runs: L.length, touches: n, perMin: f(median(L.map(r => r.touch.n / r.secs * 60)), 1), perMinPeak: mx('perMinMax'), minStart: f(mn('minStart') / 60, 3), minGap: f(mn('minGap') / 60, 3), minDown: f(mn('minLen') / 60, 3), sd: f(sdx, 1), biasX: f(add(L, 'ex') / en, 1), biasY: f(add(L, 'ey') / en, 1), outside: add(L, 'out'), outMove: add(L, 'outMove'), hitShare: Object.fromEntries(Object.entries(hits).map(([k, v]) => [k, pct(v, n)])), wantShare: Object.fromEntries(Object.entries(wantN).map(([k, v]) => [k, pct(v, add(L, 'wanted'))])), sameKind: pct(add(L, 'same'), add(L, 'wanted')), sameIfStill: pct(add(L, 'stillSame'), add(L, 'wanted')), sameBubble: pct(add(L, 'bubbleSame'), add(L, 'bubbleWanted')), hitRate: Object.fromEntries(Object.keys(wantN).map(k => [k, pct(T[k + '>' + k] || 0, wantN[k])])), replied: pct(add(L, 'replied'), n), forward: pct(add(L, 'bornTouch') + add(L, 'dragsMerged'), n), lost: L.reduce((o, r) => { for (const [k, v] of Object.entries(r.lost || {})) o[k] = (o[k] || 0) + v; return o; }, {}), broken: sum(L.map(r => r.broken + r.errors)), first: f(M.first(L), 1), gap: f(M.gap(L), 1), vsIdle: f(M.vsIdle(L)), goals: median(L.map(r => r.goals)), weights: { over1: pct(sum(L.map(r => r.weights.over)), sum(L.map(r => r.weights.n))), max: f(Math.max(...L.map(r => r.weights.max))), shareOver: pct(sum(L.map(r => r.weights.shareOver)), sum(L.map(r => r.weights.calls || 0))) } };
  rep.who[who] = w; if (!p) continue; const least = Math.round(p.react * 60) / 60 + Math.round(p.every * .4 * 60) / 60; w.setGap = f(least, 3); const se = p.aim / Math.sqrt(4 * en);
  check(`${who}：指を離してから次に触るまでが、設定の最短（${f(least, 2)}秒）より短くならない`, w.minGap >= least - .034, `実測の最短 ${w.minGap} 秒`); check(`${who}：ねらいのずれが設定（${p.aim}px）どおり`, Math.abs(sdx - p.aim) <= Math.max(.6, 4 * se), `実測 ${w.sd}px、かたより 横${w.biasX} 縦${w.biasY}px`); check(`${who}：画面の外を触らない`, w.outside + w.outMove === 0, `触り始め ${w.outside}/${n} 回、動かしている途中 ${w.outMove} 回が画面の外（端に寄せて届けられる）`); check(`${who}：前に触った物の「飽き」がもどっても、初めての物より目を引くことはない`, w.weights.max <= 1.0001, `最大 ${w.weights.max} 倍、選ぶ機会にしめる割合 ${w.weights.shareOver}%`);
}
{ const L = pick('leak'), reads = {}; let g = 0; for (const r of L) { g += r.gameReads; for (const [k, v] of Object.entries(r.reads)) reads[k] = (reads[k] || 0) + v; } const bad = Object.keys(reads).filter(k => k.startsWith('visible.') ? !GAME.seenKeys.includes(k.slice(8)) && !['length'].includes(k.slice(8)) : k.startsWith('state.') ? !GAME.stateKeys.includes(k.slice(6)) : /\(\)$/.test(k)); rep.leak = { runs: L.length, reads, gameReads: g, bad }; const src = ['core/hands.js', `games/${ID}/play.js`].map(p => readFileSync(js(p), 'utf8').replace(/\/\/.*$/gm, '')); rep.leak.text = { touchesGame: src.some(t => /__game\b|roots\(|print\(/.test(t)), paramNames: B.params.map(p => p.id).filter(id => src.some(t => new RegExp('\\b' + id + '\\b').test(t))) }; if (L.length) check('見えないはずの情報を読んでいない', !bad.length && !g && !rep.leak.text.touchesGame, `読んだ物： ${Object.entries(reads).map(([k, v]) => k + ' ' + v).join('、')}`); } // ④
{ const L = pick('circle'), b = L.find(r => r.key === 'circle/もと=null'); rep.circle = []; if (b) for (const r of L) { if (r === b) continue; const n = Math.max(b.sees.length, r.sees.length); let s = 0; while (s < n && b.sees[s] === r.sees[s]) s++; let t = 0; const K1 = b.raw.map(String), K2 = r.raw.map(String); while (t < Math.max(K1.length, K2.length) && K1[t] === K2[t]) t++; const tf = t < Math.max(K1.length, K2.length) ? Math.min(+(b.raw[t] || [1e9])[0], +(r.raw[t] || [1e9])[0]) : null; rep.circle.push({ 数値: r.key.slice(7), 画面が変わった秒: s < n ? f(s / 60) : null, 手が変わった秒: tf === null ? null : f(tf / 60), ok: tf === null || tf >= s }); } if (rep.circle.length) check('数値を変えても、画面に違いが出る前に手の動きは変わらない（数値を直接は見ていない）', rep.circle.every(c => c.ok), rep.circle.map(c => `${c.数値} 画面${c.画面が変わった秒 ?? 'なし'}→手${c.手が変わった秒 ?? 'なし'}`).join('、')); } // ⑦
{ const by = {}; for (const r of pick('ace')) { const k = r.key.split('/')[1]; (by[k] = by[k] || []).push(r); } by['ace のまま'] = pick('base', 'ace'); rep.ace = Object.entries(by).map(([k, L]) => ({ 手: k, 回数: L.length, 最初の山場: f(M.first(L), 1), 山場の間隔: f(M.gap(L), 1), 山場の数: f(median(L.map(r => r.goals)), 1), 一番多い: Math.max(...L.map(r => r.goals)), 玉: median(L.map(r => r.prog.born)), 合体: median(L.map(r => r.prog.merges)) })).sort((x, y) => y.山場の数 - x.山場の数 || x.最初の山場 - y.最初の山場); const me = rep.ace.find(x => x.手 === 'ace のまま'), top = rep.ace.filter(x => x.回数 >= 6 && x !== me).sort((x, y) => y.山場の数 - x.山場の数 || x.最初の山場 - y.最初の山場)[0]; if (top && me) check('精密な遊び手 ace より、はっきり良い手が見つからない', top.山場の数 <= me.山場の数 && top.最初の山場 > me.最初の山場 * .8, `ace は山場 ${me.山場の数} 回・最初 ${me.最初の山場} 秒、「${top.手}」は ${top.山場の数} 回・${top.最初の山場} 秒`); } // ⑤
rep.factor = {}; for (const who of [...KIDS, '3人あわせて']) { // ⑥ 効き目 = 設定を −30% から +30% にしたとき、判定の数が何倍になるか。幅は、回をくじ引きで取り直して出す
  const L = pick('factor', who === '3人あわせて' ? undefined : who); if (L.length < 16) continue; const o = rep.factor[who] = { runs: L.length }; const val = { first: r => Math.log(r.first === null ? SECS * 1.5 : r.first), gap: r => r.gaps.length ? Math.log(median(r.gaps)) : null, vsIdle: r => { const v = born(r); return v ? Math.log(v) : null; } };
  for (const [m, g] of Object.entries(val)) { const X = L.map(r => ({ s: r.signs, w: r.who, y: g(r) })).filter(x => x.y !== null && !Number.isNaN(x.y)); const eff = S => { const mean = {}; for (const x of S) { (mean[x.w] = mean[x.w] || []).push(x.y); } for (const k in mean) mean[k] = sum(mean[k]) / mean[k].length; return FACT.map((_, i) => { const H = S.filter(x => x.s[i] > 0), W = S.filter(x => x.s[i] < 0); return sum(H.map(x => x.y - mean[x.w])) / H.length - sum(W.map(x => x.y - mean[x.w])) / W.length; }); }; const e = eff(X), boot = Array.from({ length: 1000 }, () => eff(Array.from({ length: X.length }, () => X[rnd() * X.length | 0]))); o[m] = Object.fromEntries(FACT.map((k, i) => [k, { 倍: f(Math.exp(e[i])), 幅: [f(Math.exp(q(boot.map(b => b[i]), .05))), f(Math.exp(q(boot.map(b => b[i]), .95)))] }])); }
}
{ rep.speed = {}; for (const who of [...KIDS, 'ace']) { const V = pick('speed', who).flatMap(r => r.speeds || []); if (V.length) rep.speed[who] = { 本数: V.length, 中央: median(V), 速い方から1割: q(V, .9), 最大: Math.max(...V) }; } }
rep.fix = {}; { const E = pick('fix', 'childB'), S = new Set(E.map(r => r.seed)), C = pick('base', 'childB').filter(r => S.has(r.seed)); if (E.length >= 6) rep.fix.childB = { runs: E.length, いま: Object.fromEntries(Object.entries(M).map(([k, g]) => [k, f(g(C))])), 直した: Object.fromEntries(Object.entries(M).map(([k, g]) => [k, f(g(E))])) }; }
rep.equal = {}; { const L = pick('equal'); if (L.length >= 6) for (const who of KIDS) { const E = L.filter(r => r.who === who); if (!E.length) continue; const S = new Set(E.map(r => r.seed)), C = pick('base', who).filter(r => S.has(r.seed)); rep.equal[who] = { runs: E.length, 重みあり: Object.fromEntries(Object.entries(M).map(([k, g]) => [k, f(g(C))])), 重みを同じに: Object.fromEntries(Object.entries(M).map(([k, g]) => [k, f(g(E))])) }; } }
rep.seeds = {}; for (const who of KIDS) { // ⑧
  const L = pick('base', who).filter(r => idleOf(r.seed)); if (L.length < 12) continue; const o = rep.seeds[who] = { pool: L.length }; for (const [m, g] of Object.entries(M)) { o[m] = { all: f(g(L)), min: f(Math.min(...L.flatMap(r => m === 'gap' ? r.gaps : [g([r])]))), max: f(Math.max(...L.flatMap(r => m === 'gap' ? r.gaps : [g([r])]))) }; for (const n of [1, 3, 6, 12, 24]) { const V = Array.from({ length: 4000 }, () => g(Array.from({ length: n }, () => L[rnd() * L.length | 0]))).filter(v => !Number.isNaN(v)); o[m]['種' + n] = [f(q(V, .05)), f(q(V, .95)), pct((q(V, .95) - q(V, .05)) / 2, g(L))]; } } o.fail = pct(L.filter(r => r.first === null).length, L.length); }
rep.checks = checks; writeFileSync(join(OUT, 'summary.json'), JSON.stringify(rep, null, 1));
for (const [w, o] of Object.entries(rep.who)) console.log(w, JSON.stringify(o)); console.log('⑤'); console.table(rep.ace); console.log('⑥'); for (const [w, o] of Object.entries(rep.factor)) for (const m of ['first', 'gap', 'vsIdle']) console.log(w, m, o.runs, FACT.map(k => `${k} ${o[m][k].倍}（${o[m][k].幅.join('〜')}）`).join(' ')); console.log('重み', JSON.stringify(rep.equal), '飽き', JSON.stringify(rep.fix), 'なぞる速さ', JSON.stringify(rep.speed)); console.log('⑧'); for (const [w, o] of Object.entries(rep.seeds)) for (const m of ['first', 'gap', 'vsIdle']) console.log(w, m, JSON.stringify(o[m])); for (const c of checks) console.log(c.ok ? '○' : '×', c.id, '—', c.detail); process.exit(checks.every(c => c.ok) ? 0 : 1);
