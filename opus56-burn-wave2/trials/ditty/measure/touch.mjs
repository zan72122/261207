// 指と画面の頑丈さ：本物の指の入力（CDP）で、1つずつ合否を確かめる。  node measure/touch.mjs [項目の名前の一部] [--stub]
import { open, serve } from './open.mjs'; import { chromium } from './browser.mjs'; import { ROOT } from './lib.mjs';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs'; import { createHash } from 'crypto';
const TMP = '/tmp/claude-0/s/476857719584/scratchpad/', SHOT = TMP + '17/', STUB = process.argv.includes('--stub') ? TMP + 'stub.js' : '', ONLY = process.argv.slice(2).find(a => !a.startsWith('--')) || '';
const MM = 238 / 1194, NEED = 15, WORKERS = 3, IPAD11 = { w: 1194, h: 834 }, NAMES = ['mari', 'bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock'];
mkdirSync(SHOT, { recursive: true }); const items = [], t0 = Date.now(), r1 = v => Math.round(v * 10) / 10;

// ---- ページの中で使う道具。遊びの部品の窓口（Game.down・Music.sing など）に耳を付けて、指がどこに届いたかを見る ----
function kit() {
  const { Game, Music } = __game, G = Game.G, L = { sung: [], fx: [], down: [], muted: {}, guide: 0 }; let inside = false; // sung・fx は、指がふれたその時に出た音だけ（連鎖で後から鳴る音は数えない）
  const ear = (o, k, f) => { const w = o[k]; o[k] = (...a) => { f(...a); return w(...a); }; };
  const down = Game.down; Game.down = (id, x, y) => { L.down.push([x, y]); inside = true; try { down(id, x, y); } finally { inside = false; } }; ear(Music, 'sing', p => inside && L.sung.push(p)); ear(Music, 'fx', id => inside && L.fx.push(id)); ear(Music, 'mute', (p, on) => L.muted[p] = on); ear(Guide, 'tap', () => L.guide++); ear(Guide, 'drag', () => L.guide++);
  const seat = {}, step = (s = 1) => __game.step(.05, Math.ceil(s / .05)), A = id => G.animals[id];
  const mid = a => { const d = Animals.all[a.id], k = Game.depth(a.y) * (d.size || 1); return [a.x, a.y - Math.min(d.h, 240) * k * .46]; };
  const visMid = a => { const d = Animals.all[a.id], k = Game.depth(a.y) * (d.size || 1); return [a.x, a.y - d.h * k * .5]; };
  const T = globalThis.__T = {
    L, seat, step, mid, visMid, half: () => G.half, clear() { L.sung.length = L.fx.length = L.down.length = 0; },
    // 全部の動物を、遊びのしくみのまま（のぞいた所をさわって）席に着かせ、場面が進まないように止める
    all() { G.scene = 4; G.starT = 1e9; for (const a of Game.list) if (!a.on) { a.spot = 0; a.peek = 1; a.peekT = G.t; const s = Game.spotOf(0); Game.down(900, s.x, s.y - 85 * s.s); Game.up(900); } T.step(2.5); for (const a of Game.list) seat[a.id] = [a.x, a.y]; T.tidy(); return Game.list.filter(a => a.on).length; },
    tidy() { Flora.clear(0); for (const b of Flora.bells.slice()) Flora.removeBell(b); T.step(.6); T.clear(); },
    home() { for (const a of Game.list) if (seat[a.id]) [a.x, a.y] = seat[a.id]; Game.down(901, 0, 560); Game.up(901); },
    pos: () => Object.fromEntries(Game.list.map(a => [a.id, { x: a.x, y: a.y, on: a.on, lift: +a.lift.toFixed(3), to: a.liftTo, air: a.air || 0, hop: a.hop, mute: !!L.muted[a.id] }])),
    // 指が残っていないか：残っていると手の見本が出ない
    ghost() { const n = L.guide; for (const p of Game.list) if (!p.on) p.spot = -1; if (G.stage !== 'play') return false; G.idle = 99; __game.step(.05, 200); return L.guide === n; },
    // 動物だけを別の紙に描いて、見える範囲（単位）を測る
    box(id) { const a = A(id), c = document.createElement('canvas'); c.width = 900; c.height = 700; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 450, 560); Animals.draw(g, id, 0, 0, Game.depth(a.y), { ...a.s, lift: 0, solo: 0, sus: 0 }); const d = g.getImageData(0, 0, 900, 700).data; let x0 = 9e3, y0 = 9e3, x1 = -9e3, y1 = -9e3, n = 0; for (let y = 0; y < 700; y++) for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 120) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0: a.x + x0 - 450, x1: a.x + x1 - 450, y0: a.y + y0 - 560, y1: a.y + y1 - 560, n }; },
    // その動物を消した画面との差から、本当に画面のどこに・どれだけ見えているかを測る
    seen(id, front) {
      const a = A(id), cv = document.getElementById('c'), w = cv.width >> 1, h = cv.height >> 1, c = T.c ||= document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), shot = () => { __game.draw(); g.drawImage(cv, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
      const keep = [a.lift, a.lead, a.s.solo]; a.lead = -9; a.s.solo = 0; if (front) a.lift = 1; const p = shot(); a.on = false; const q = shot(); a.on = true;[a.lift, a.lead, a.s.solo] = keep;
      let x0 = 9e3, y0 = 9e3, x1 = -9e3, y1 = -9e3, n = 0; for (let i = 0, k = 0; i < p.length; i += 4, k++) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 36) { const x = k % w, y = k / w | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const s = innerWidth / w; return { x0: x0 * s, x1: x1 * s, y0: y0 * s, y1: y1 * s, n };
    },
    // 描く順のまま、画面のそれぞれの場所で「いちばん手前に見えているもの」を求め、そこをさわった時に鳴る動物とくらべる
    mix() {
      const W = 1500, c = document.createElement('canvas'); c.width = W; c.height = 1000; const g = c.getContext('2d', { willReadFrequently: true }), top = new Int8Array(W * 1000).fill(-1), all = [];
      Game.list.forEach((a, i) => a.on && all.push([a.y, i, () => Animals.draw(g, a.id, a.x, a.y - a.air, Game.depth(a.y), { ...a.s, solo: 0, sus: 0 })])); World.HIDE.forEach((h, i) => all.push([h.y, -2, () => { g.translate(h.x, h.y); g.scale(h.s, h.s); g.drawImage(G.bg.bush[i], -150, -172, 300, 190); }])); for (const m of Flora.mush || []) all.push([m.y, -2, () => m.draw(g)]);
      all.sort((p, q) => p[0] - q[0]); for (const [, i, f] of all) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, 1000); g.setTransform(1, 0, 0, 1, W / 2, 0); g.save(); f(); g.restore(); const d = g.getImageData(0, 0, W, 1000).data; for (let k = 0; k < top.length; k++) if (d[k * 4 + 3] > 120) top[k] = i; }
      return T.quiet(at => { const r = {}, pts = []; for (let y = 2; y < 1000; y += 4) for (let x = 2; x < W; x += 4) { const i = top[y * W + x]; if (i < 0) continue; const id = Game.list[i].id, q = r[id] ||= { n: 0, wrong: 0, none: 0, to: {} }, h = at(x - W / 2, y); q.n++; if (!h) q.none++; else if (h !== id) { q.wrong++; q.to[h] = (q.to[h] || 0) + 1; pts.push([id, h, x - W / 2, y]); } } return { r, pts: pts.filter((_, i) => i % Math.ceil(pts.length / 8) === 0) }; });
    },
    // 当たりの大きさ：中心から16方向へのばして、当たらなくなる所を探す（画面の外は数えない）。直径のいちばん細い所を返す
    reach(cx, cy, test) { const r = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), ok = d => { const x = cx + dx * d, y = cy + dy * d, [u, v] = __game.toClient(x, y); return u >= 0 && v >= 0 && u <= innerWidth && v <= innerHeight && test(x, y); }; let lo = 0, hi = 0; while (hi < 400 && ok(hi)) { lo = hi; hi += 12; } while (hi - lo > .5) { const m = (lo + hi) / 2; ok(m) ? lo = m : hi = m; } r.push(lo); } const k = __game.toClient(1, 0)[0] - __game.toClient(0, 0)[0], d = r.slice(0, 8).map((v, i) => (v + r[i + 8]) * k); return { min: Math.min(...d), w: d[0], h: d[4] }; },
    // Game.down をそのまま使って調べる。音や光は出さない
    quiet(f) { const back = [], off = (o, ...ks) => { for (const k of ks) { back.push([o, k, o[k]]); o[k] = () => 0; } }; off(Music, 'fx', 'chime', 'mute', 'pan', 'join'); off(FX, 'ring', 'burst', 'wave', 'leaves', 'rise', 'orb', 'trail'); off(Flora, 'plant', 'poke'); let hit = null; back.push([Music, 'sing', Music.sing]); Music.sing = p => { hit = p; }; const ch = G.chain; G.chain = { steps: [], links: [], size: 0 }; const at = (x, y) => { hit = null; for (const a of Game.list) a.light = G.t; Game.down(902, x, y); Game.up(902); return hit; }; try { return f(at); } finally { G.chain = ch; for (const [o, k, w] of back.reverse()) o[k] = w; T.clear(); } },
    // 花・すずらん・きのこの当たり：当たる所のまん中から測る
    flora(x0, y0, type) { const t = (x, y) => { const h = Flora.hit(x, y); return !!h && h.type === type; }; let sx = 0, sy = 0, n = 0; for (let y = y0 - 130; y < y0 + 60; y += 3) for (let x = x0 - 90; x < x0 + 90; x += 3) if (t(x, y)) { sx += x; sy += y; n++; } return n ? T.reach(sx / n, sy / n, t) : { min: 0, w: 0, h: 0 }; },
  };
}

// ---- 指 ----
async function start(o = {}) { const G = await open({ ...IPAD11, stub: STUB, ...o }); await G.page.evaluate(kit); G.ev = (f, a) => G.page.evaluate(f, a); G.T = (k, ...a) => G.page.evaluate(([k, a]) => __T[k](...a), [k, a]); return G; }
const P = (id, [x, y], fat) => fat ? { x, y, id, radiusX: 38, radiusY: 30, force: 1 } : { x, y, id };
async function play(G) { await G.tap(0, 800); await G.page.waitForFunction(() => __game.Game.G.stage === 'play', null, { timeout: 5000 }); return G.T('all'); }
const mids = (G, vis) => G.ev(v => Object.fromEntries(__game.Game.list.filter(a => a.on).map(a => [a.id, __game.toClient(...(v ? __T.visMid : __T.mid)(a))])), vis);
async function poke(G, [x, y], id = 0, ms = 30) { await G.T('clear'); await G.touch('touchStart', [P(id, [x, y])]); await G.wait(ms); await G.touch('touchEnd', [P(id, [x, y])]); return G.ev(() => ({ sung: __T.L.sung.slice(), fx: __T.L.fx.slice(), down: __T.L.down.slice() })); }
const settle = async (G, s = .8) => { await G.T('step', s); return G.T('pos'); };
const flying = p => Object.entries(p).filter(([, a]) => a.on && (a.to || a.lift > .02 || a.air > 60 || a.mute)).map(([k]) => k), out = (p, half) => Object.entries(p).filter(([, a]) => a.on && !a.hop && (a.y < 611.5 || a.y > 930.5 || Math.abs(a.x) > half + .5)).map(([k]) => k);
// 全部の指を離したあとに、浮いた動物・迷子・消えたままの音・残った指が無いか
async function clean(G) { const p = await settle(G), h = await G.T('half'), f = flying(p), o = out(p, h), ghost = await G.T('ghost'); return { ok: !f.length && !o.length && !ghost, why: [f.length && '浮いたまま:' + f, o.length && '草地の外:' + o, ghost && '指が残っている'].filter(Boolean).join(' ') || '浮き・迷子・残った指なし' }; }

// ---- 項目 ----
const jobs = [];
const job = (name, w, run) => jobs.push({ name, w, run });

const screens = [['iPad Pro 12.9（1366×1024）', 1366, 1024], ['iPad Pro 11（1194×834）', 1194, 834], ['横長の電話（844×390）', 844, 390], ['机上の大きな画面（1920×1080）', 1920, 1080], ['縦向き→横向きに戻す（834×1194→1194×834）', 834, 1194, 1194, 834]];
for (const [name, w, h, w2, h2] of screens) job('画面 ' + name, w * h / 1e6 + 1, async (ok) => {
  const G = ok.G = await start({ w, h }); let W = w, H = h;
  if (w2) {
    await G.touch('touchStart', [P(0, [400, 700])]); await G.wait(80); await G.touch('touchEnd', []); await G.wait(80); ok('縦向きの間は、さわっても始まらない', (await G.state()).stage === 'intro');
    await G.page.setViewportSize({ width: w2, height: h2 }); await G.wait(350); W = w2; H = h2; await play(G);
    // 運んでいる最中に縦にして、離して、横に戻す
    const c = (await mids(G)).bass; await G.touch('touchStart', [P(0, c)]); await G.touch('touchMove', [P(0, [c[0] + 60, c[1] - 40])]); await G.page.setViewportSize({ width: w, height: h }); await G.wait(300); await G.touch('touchEnd', []); await G.wait(60); await G.page.setViewportSize({ width: w2, height: h2 }); await G.wait(350); const q = await clean(G); ok('運びながら縦にして離し、横に戻しても浮いたまま残らない', q.ok, q.why); await G.T('home'); await G.T('tidy');
  } else ok('9匹が席に着く', await play(G) === 9);
  const box = await G.ev(() => { const C = document.getElementById('c').getBoundingClientRect(), r = { cv: [C.left, C.top, C.width, C.height].map(Math.round), a: {} }; for (const a of __game.Game.list) { const b = __T.box(a.id), s = __T.seen(a.id, true); r.a[a.id] = { b: [...__game.toClient(b.x0, b.y0), ...__game.toClient(b.x1, b.y1)], s: [s.x0, s.y0, s.x1, s.y1], n: s.n }; } return r; });
  ok('画布が画面いっぱい（当たりの計算と同じ大きさ）', String(box.cv) === String([0, 0, W, H]), box.cv.join());
  const inn = Object.entries(box.a).map(([k, { b }]) => [k, Math.min(b[0], b[1], W - b[2], H - b[3])]).sort((p, q) => p[1] - q[1]); ok('動物9匹がまるごと画面の中', inn.length === 9 && inn[0][1] >= 0, `端までのいちばん狭いすき間 ${r1(inn[0][1])}px（${inn[0][0]}）`);
  const S = await G.ev(() => __game.toClient(1, 0)[0] - __game.toClient(0, 0)[0]), off = Object.entries(box.a).map(([k, { b, s }]) => [k, Math.max(Math.abs((b[0] + b[2]) / 2 - (s[0] + s[2]) / 2), Math.abs(b[3] - s[3])) / S]).sort((p, q) => q[1] - p[1]); ok('描かれている場所が、当たりの計算（toClient）と合う', off[0][1] < 25, `画素の差から測ったずれの最大 ${r1(off[0][1])}単位（${off[0][0]}、影をふくむ）`);
  // 中心を1回さわる
  const miss = [], miss2 = []; let far = 0; const m1 = await mids(G), m2 = await mids(G, true); for (const id of NAMES) { const r = await poke(G, m1[id]); if (r.sung[0] !== id) miss.push(id + '→' + (r.sung[0] || r.fx[0] || 'なし')); const [x, y] = r.down.at(-1) || [9e3, 9e3], [u, v] = await G.at(x, y); far = Math.max(far, Math.hypot(u - m1[id][0], v - m1[id][1])); const q = await poke(G, m2[id]); if (q.sung[0] !== id) miss2.push(id + '→' + (q.sung[0] || q.fx[0] || 'なし')); }
  ok('全部の動物が、当たりの中心を1回さわれば鳴る', !miss.length, miss.join(' ') || '9/9'); ok('全部の動物が、絵のまん中を1回さわれば鳴る', !miss2.length, miss2.join(' ') || '9/9'); ok('指の位置と、遊びに届いた位置が合う', far < 1.5, `ずれの最大 ${far.toFixed(2)}px`);
  // しげみ
  await G.T('tidy'); const bush = await G.ev(() => World.HIDE.map((h, i) => { const b = __game.Game.G.bg.bush[i], c = document.createElement('canvas'); c.width = 300; c.height = 190; const g = c.getContext('2d'); g.drawImage(b, 0, 0, 300, 190); const d = g.getImageData(0, 0, 300, 190).data; let n = 0, m = 0; for (let y = 0; y < 190; y += 2) for (let x = 0; x < 300; x += 2) if (d[(y * 300 + x) * 4 + 3] > 120) { n++; const [u, v] = __game.toClient(h.x + (x - 150) * h.s, h.y + (y - 172) * h.s); if (u >= 0 && v >= 0 && u <= innerWidth && v <= innerHeight) m++; } return { c: __game.toClient(h.x, h.y - 60 * h.s), k: m / n }; }));
  const bad = []; for (let i = 0; i < 4; i++) { const [x, y] = bush[i].c; if (x < 0 || y < 0 || x > W || y > H) { bad.push(i + 1 + ':画面の外'); continue; } const r = await poke(G, [x, y]), s = await G.ev(() => { const s = __game.Game.G.shake; __game.Game.G.shake = null; return s && s[0]; }); if (s !== i) bad.push(`${i + 1}番:ゆれず${r.sung[0] || r.fx[0] || 'なし'}`); }
  ok('しげみ4つが画面の中にあり、さわるとゆれる', !bad.length && bush.every(b => b.k >= .7), (bad.join(' ') + ' 見えている割合 ' + bush.map(b => Math.round(b.k * 100) + '%').join(' ')).trim());
  // 月（細い月と丸い月）
  if (!STUB) { const moons = []; for (const look of [1, 2]) { const m = await G.ev(look => { const { Game } = __game; Game.show(look); __T.step(4); for (let y = 0; y < 480; y += 12) for (let x = -__game.W / 2 - 200; x < __game.W / 2 + 200; x += 12) { const h = Sky.hit(x, y); if (h && h.type === 'moon') { const o = h.o, a = __game.toClient(o.x - o.R, o.y - o.R), b = __game.toClient(o.x + o.R, o.y + o.R); return { c: __game.toClient(o.x, o.y), gap: Math.min(a[0], a[1], innerWidth - b[0], innerHeight - b[1]) }; } } return null; }, look); const r = m && m.gap >= 0 ? await poke(G, m.c) : null; moons.push([look === 1 ? '細い月' : '丸い月', m ? r1(m.gap) : null, !!r && r.fx.includes('moon')]); } ok('月が画面の中にあり、さわると鳴る', moons.every(m => m[2]), moons.map(m => `${m[0]} すき間${m[1]}px ${m[2] ? '鳴る' : '鳴らない'}`).join('、')); }
  ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('当たりの大きさ（iPad 11）', 2.5, async ok => {
  const G = ok.G = await start(); await play(G); const mm = r => ({ min: r1(r.min * MM), w: r1(r.w * MM), h: r1(r.h * MM) }), say = o => Object.entries(o).sort((p, q) => p[1].min - q[1].min).map(([k, v]) => `${k} ${v.min}`).join(' '), low = o => Math.min(...Object.values(o).map(v => v.min));
  const an = await G.ev(() => __T.quiet(at => { const r = {}; for (const a of __game.Game.list) r[a.id] = __T.reach(...__T.mid(a), (x, y) => at(x, y) === a.id); return r; })); for (const k in an) an[k] = mm(an[k]); ok('動物（9匹が並んだ席で）が15ミリ以上', low(an) >= NEED, `いちばん細い所のミリ：${say(an)}`, an);
  // のぞいた動物：しげみ4か所と、木のうろ
  const pk = await G.ev(() => __T.quiet(at => { const { Game } = __game, a = Game.G.animals.oca, keep = { ...a }, r = {}; for (let i = 0; i < 5; i++) { const s = Game.spotOf(i), test = (x, y) => { Object.assign(a, { on: false, spot: i, peek: 1, hop: 0 }); at(x, y); return a.on; }; r[i === 4 ? 'うろ' : 'しげみ' + (i + 1)] = __T.reach(s.x, s.y - 85 * s.s, test); } Object.assign(a, keep); return r; })); for (const k in pk) pk[k] = mm(pk[k]); ok('のぞいた動物（しげみ4か所・木のうろ）が15ミリ以上', low(pk) >= NEED, `ミリ：${say(pk)}`, pk);
  // 見えている動物と、鳴る動物が同じか
  await G.T('tidy'); const mx = await G.ev(() => __T.mix()), tot = Object.values(mx.r).reduce((p, q) => ({ n: p.n + q.n, wrong: p.wrong + q.wrong, none: p.none + q.none })), pct = (a, b) => r1(a / b * 100), each = Object.fromEntries(Object.entries(mx.r).map(([k, q]) => [k, { wrong: pct(q.wrong, q.n), none: pct(q.none, q.n), to: q.to }])), rank = Object.entries(each).sort((p, q) => q[1].wrong - p[1].wrong);
  ok('9匹の席で、見えている動物をさわって別の動物が鳴る割合が5%以下', pct(tot.wrong, tot.n) <= 5, `全体 ${pct(tot.wrong, tot.n)}%、何も鳴らない ${pct(tot.none, tot.n)}%。多い順 ${rank.slice(0, 4).map(([k, q]) => `${k} ${q.wrong}%${Object.keys(q.to).length ? '(→' + Object.keys(q.to).join('・') + ')' : ''}`).join(' ')}`, { total: { wrong: pct(tot.wrong, tot.n), none: pct(tot.none, tot.n), samples: tot.n }, each });
  let same = 0; for (const [, h, x, y] of mx.pts) { const r = await poke(G, await G.at(x, y)); if (r.sung[0] === h) same++; } if (mx.pts.length) ok('（検算）ちがう動物が鳴る場所を本物の指でさわっても、同じ結果になる', same === mx.pts.length, `${same}/${mx.pts.length}`);
  if (!STUB) {
    const { flower, bell, mush, star } = await G.ev(() => {
      const r = { flower: {}, bell: {}, mush: {}, star: {} }; __T.tidy(); for (const [k, y] of [['奥の花', 600], ['中の花', 760], ['手前の花', 950]]) { Flora.clear(0); __T.step(1); Flora.plant(-250, y, '#ff9db0'); __T.step(1.5); r.flower[k] = __T.flora(-250, y, 'flower'); } Flora.clear(0);
      for (const [k, y] of [['奥のすずらん', 610], ['手前のすずらん', 930]]) { const b = Flora.bell(-250, y, '#ff9db0'); __T.step(1.5); r.bell[k] = __T.flora(-250, y, 'bell'); Flora.removeBell(b); } __T.step(1); Flora.mush.forEach((m, i) => r.mush['きのこ' + (i + 1)] = __T.flora(m.x, m.y, 'mush'));
      const o = Sky.shoot(); let worst = null, on = 0, k = 0; while (o && k++ < 200) { __T.step(.05); if (o.u >= 1) break; const [u, v] = __game.toClient(o.x, o.y); if (u < 0 || v < 0 || u > innerWidth || v > innerHeight) continue; on += .05; if (k % 6) continue; const q = __T.reach(o.x, o.y, (x, y) => { const h = Sky.hit(x, y); return !!h && h.type === 'star'; }); if (o.u > .15 && (!worst || q.min < worst.min)) worst = q; } r.star['流れ星'] = worst || { min: 0, w: 0, h: 0 }; r.star.sec = on; return r;
    }); const sec = star.sec; delete star.sec; for (const o of [flower, bell, mush, star]) for (const k in o) o[k] = mm(o[k]);
    ok('流れ星が15ミリ以上', low(star) >= NEED, `ミリ：${say(star)}（画面に見えている時間 ${sec.toFixed(1)}秒）`, star); ok('花が15ミリ以上', low(flower) >= NEED, `ミリ：${say(flower)}`, flower); ok('きのこが15ミリ以上', low(mush) >= NEED, `ミリ：${say(mush)}`, mush); ok('すずらんの灯りが15ミリ以上', low(bell) >= NEED, `ミリ：${say(bell)}`, bell);
    // 飛んでいる流れ星を、本物の指で
    let got = 0; for (let i = 0; i < 3; i++) { const c = await G.ev(() => { const o = Sky.shoot(); while (o.u < .4) __T.step(.05); return __game.toClient(o.x, o.y); }); const a = [[6.5, 0], [-6.5, 0], [0, 6.5]][i], r = await poke(G, [c[0] + a[0] / MM, c[1] + a[1] / MM]); if (r.fx.includes('star')) got++; await G.T('step', 4); } ok('飛んでいる流れ星を、6.5ミリずれた指でも取れる', got === 3, got + '/3');
  }
  // 本物の指で、中心から7.4ミリずらしてさわる
  await G.T('tidy'); const m = await mids(G), miss = []; for (const id of NAMES) for (const s of [-1, 1]) { const r = await poke(G, [m[id][0] + s * 7.4 / MM, m[id][1]]); if (r.sung[0] !== id) miss.push(id + (s < 0 ? '左' : '右') + '→' + (r.sung[0] || r.fx[0] || 'なし')); } ok('本物の指で、中心から左右7.4ミリずれても、その動物が鳴る', !miss.length, miss.join(' ') || '18/18'); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('複数の指', 3, async ok => {
  const G = ok.G = await start(); await play(G); const palm = d => [P(7, [900 + d, 822], 1), P(8, [960 + d, 828], 1), P(9, [1020 + d, 820], 1)];
  // 手のひらを置いたまま
  await G.touch('touchStart', palm(0)); let m = await mids(G), bad = []; for (const id of ['mari', 'drum', 'oca', 'glock']) { await G.T('clear'); await G.touch('touchStart', [...palm(1), P(0, m[id])]); await G.wait(30); await G.touch('touchEnd', [P(0, m[id])]); const s = await G.ev(() => __T.L.sung.slice()); if (!s.includes(id)) bad.push(id); } ok('手のひらを置いたまま、別の指でさわると鳴る', !bad.length, bad.join(' ') || '4/4');
  let p0 = await G.T('pos'); const to = [m.mari[0] - 120, m.mari[1] - 60]; await G.touch('touchStart', [...palm(1), P(0, m.mari)]); for (let i = 1; i <= 5; i++) await G.touch('touchMove', [...palm(i % 2 * 4), P(0, [m.mari[0] + (to[0] - m.mari[0]) * i / 5, m.mari[1] + (to[1] - m.mari[1]) * i / 5])]); let p = await G.T('pos'); const lifted = p.mari.to; await G.touch('touchEnd', [P(0, to)]); p = await settle(G); ok('手のひらを置いたまま、動物を運べる', lifted === 1 && !flying(p).length && p.mari.x < p0.mari.x - 60, `x ${r1(p0.mari.x)}→${r1(p.mari.x)}`);
  await G.touch('touchEnd', []); let c = await clean(G); ok('手のひらを離したあと、何も残らない', c.ok, c.why); await G.T('home'); await G.T('tidy');
  // 手のひらが動物の上
  m = await mids(G); await G.touch('touchStart', [P(7, m.drum, 1)]); await G.touch('touchMove', [P(7, [m.drum[0] + 8, m.drum[1] + 5], 1)]); await G.T('clear'); await G.touch('touchStart', [P(7, [m.drum[0] + 8, m.drum[1] + 5], 1), P(0, m.vln)]); await G.wait(30); await G.touch('touchEnd', [P(0, m.vln)]); const s = await G.ev(() => __T.L.sung.slice()); await G.touch('touchEnd', []); c = await clean(G); ok('手のひらが動物に乗っていても、別の動物が鳴る', s.includes('vln') && c.ok, c.why);
  // 2匹を同時に運ぶ
  m = await mids(G); const A = m.bass, B = m.drum; await G.touch('touchStart', [P(0, A)]); await G.touch('touchStart', [P(0, A), P(1, B)]); for (let i = 1; i <= 6; i++) await G.touch('touchMove', [P(0, [A[0] + 15 * i, A[1] + 10 * i]), P(1, [B[0] - 15 * i, B[1] + 10 * i])]); await G.T('step', .3); p = await G.T('pos'); const both = p.bass.to && p.drum.to; await G.touch('touchEnd', [P(0, [A[0] + 90, A[1] + 60])]); const h1 = await settle(G, .6); await G.touch('touchMove', [P(1, [B[0] - 100, B[1] + 40])]); const h2 = await G.T('pos'); await G.touch('touchEnd', []); c = await clean(G); ok('2匹を同時に運べて、1匹ずつ下ろせる', both && !h1.bass.to && h1.bass.lift < .02 && h1.drum.to === 1 && h2.drum.x < h1.drum.x && c.ok, `${both ? '2匹とも浮く' : '片方しか浮かない'}、${c.why}`); await G.T('home'); await G.T('tidy');
  // 運んでいる動物を、別の指でさわる
  m = await mids(G); const D = m.acc, D2 = [D[0] - 70, D[1] - 90]; await G.touch('touchStart', [P(0, D)]); await G.touch('touchMove', [P(0, D2)]); await G.T('step', .2); m = await mids(G); await G.T('clear'); const F = m.acc; await G.touch('touchStart', [P(0, D2), P(1, F)]); const s2 = await G.ev(() => __T.L.sung.slice()); await G.touch('touchMove', [P(0, D2), P(1, [F[0] + 150, F[1]])]); const q1 = await G.T('pos'); await G.touch('touchMove', [P(0, [D2[0] - 60, D2[1]]), P(1, [F[0] + 150, F[1]])]); const q2 = await G.T('pos'); ok('運んでいる動物を別の指でさわると鳴り、横取りされない', s2.includes('acc') && Math.abs(q2.acc.x - q1.acc.x + 60 / .834) < 6, `鳴る=${s2.includes('acc')}、運ぶ指についていく動き ${r1(q2.acc.x - q1.acc.x)}単位`);
  await G.touch('touchEnd', [P(0, [D2[0] - 60, D2[1]])]); const q3 = await settle(G, .4); await G.touch('touchEnd', []); c = await clean(G); ok('先に運んだ指を離すと下り、あとの指を離しても浮かない', !q3.acc.to && c.ok, c.why); await G.T('home'); await G.T('tidy');
  // 5本指
  m = await mids(G); let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, ids = NAMES.slice(); await G.T('clear'); const n0 = (await G.state()).log.taps; for (let k = 0; k < 16; k++) { const f = [0, 1, 2, 3, 4].map(i => k % 3 ? P(i, m[ids[(k * 5 + i) % 9]].map(v => v + (R() - .5) * 60)) : P(i, [R() * 1194, R() * 834])); await G.touch('touchStart', f); if (k % 4 === 3) await G.touch('touchMove', f.map(q => ({ ...q, x: q.x + (R() - .5) * 120, y: q.y + (R() - .5) * 120 }))); await G.touch('touchEnd', []); } const st = await G.ev(() => ({ taps: __game.state().log.taps, sung: __T.L.sung.length, peak: Music.stats.peak, run: Music.ctx.state })); c = await clean(G); ok('5本指で16回連打しても壊れない', st.taps - n0 === 80 && c.ok && !G.errors.length && st.run === 'running', `届いた指 ${st.taps - n0}/80、鳴った数 ${st.sung}、同時発音の最大 ${st.peak}、${c.why}`); await G.T('home'); await G.T('tidy');
  // 5匹をいちどに運ぶ
  m = await mids(G); const five = ids.slice(0, 5); await G.touch('touchStart', five.map((id, i) => P(i, m[id]))); for (let k = 1; k <= 4; k++) await G.touch('touchMove', five.map((id, i) => P(i, [m[id][0] + 12 * k, m[id][1] + 10 * k]))); p = await G.T('pos'); const up5 = five.filter(id => p[id].to).length; await G.touch('touchEnd', []); c = await clean(G); ok('5匹をいちどに運べて、全部下りる', up5 === 5 && c.ok, `浮いた数 ${up5}/5、${c.why}`); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('運んでいる間の中断', 2.5, async ok => {
  const G = ok.G = await start(); await play(G); const pick = async id => { await G.T('home'); await G.T('tidy'); const c = (await mids(G))[id]; await G.touch('touchStart', [P(0, c)]); await G.touch('touchMove', [P(0, [c[0] + 30, c[1] - 30])]); await G.touch('touchMove', [P(0, [c[0] + 60, c[1] - 60])]); const p = await G.T('pos'); return { c, up: p[id].to === 1 }; };
  const after = async (name, id, up) => { const c = await clean(G), m = await mids(G), r = await poke(G, m[id]); ok(name, up && c.ok && r.sung[0] === id, `${up ? '' : '持ち上がらない '}${c.why}、もう一度さわると${r.sung[0] === id ? '鳴る' : '鳴らない'}`); };
  for (const [name, id, x, y] of [['左', 'bass', -160, 500], ['右', 'drum', 1400, 500], ['下', 'acc', 700, 1000], ['上', 'vln', 900, -120]]) { const { c, up } = await pick(id); for (let i = 1; i <= 4; i++) await G.touch('touchMove', [P(0, [c[0] + (x - c[0]) * i / 4, c[1] + (y - c[1]) * i / 4])]); await G.touch('touchEnd', []); await after(`指が画面の${name}の外へ出て離れても、草地に戻る`, id, up); }
  let r = await pick('harp'); await G.touch('touchCancel', []); await after('touchCancel で下りる', 'harp', r.up);
  r = await pick('shake'); await G.ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await G.wait(120); const hid = await G.ev(() => [__T.pos().shake.to, Music.ctx.state]); await G.ev(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await G.touch('touchMove', [P(0, [r.c[0] + 90, r.c[1] - 60])]); await G.touch('touchEnd', []); await G.wait(200); ok('画面が隠れると、すぐ下りて音が止まる', hid[0] === 0 && hid[1] === 'suspended', String(hid)); await after('画面が隠れて戻ったあとも遊べる', 'shake', r.up); ok('戻ったあと、音も戻る', await G.ev(() => Music.ctx.state) === 'running');
  r = await pick('oca'); await G.ev(() => dispatchEvent(new Event('blur'))); await G.touch('touchEnd', []); await after('ほかの画面に気がそれた時（blur）も下りる', 'oca', r.up);
  ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('運んでいる間に場面が変わる', 1.5, async ok => {
  // 音の時計を使わず、遊びの時計だけで早送りする
  const G = ok.G = await start(); const run = await G.ev(() => { Music.unlock = () => { }; __game.Game.begin(); let n = 0; const { Game } = __game; while (Game.G.stage !== 'closing' && n++ < 4000) { __game.step(.05, 6); for (const a of Game.list) { if (!a.on && a.spot >= 0) { const s = Game.spotOf(a.spot); Game.down(900, s.x, s.y - 85 * s.s); Game.up(900); } } const a = Game.list.filter(a => a.on && !a.hop)[n % 9]; if (a) { Game.down(900, ...__T.mid(a)); Game.up(900); } } return [Game.G.stage, Game.G.t]; }); ok('（準備）終わりの場面まで進む', run[0] === 'closing', `${r1(run[1])}秒`);
  if (run[0] !== 'closing') return; const go = (stage, max = 40) => G.ev(([s, max]) => { const { Game } = __game; let n = 0; while (Game.G.stage !== s && n++ < max * 20) __game.step(.05); return Game.G.stage; }, [stage, max]);
  let m = await mids(G); await G.touch('touchStart', [P(0, m.bass), P(1, m.mari)]); await G.touch('touchMove', [P(0, [m.bass[0] + 60, m.bass[1] + 10]), P(1, [m.mari[0] + 60, m.mari[1] - 40])]); const up = await G.T('pos'); await go('morning'); await G.T('step', 5.5); await G.touch('touchMove', [P(0, [m.bass[0] + 80, m.bass[1]]), P(1, [m.mari[0] + 80, m.mari[1] - 40])]); await go('play'); await G.T('step', .5); await G.touch('touchMove', [P(0, [m.bass[0] + 120, m.bass[1]]), P(1, [m.mari[0] + 140, m.mari[1] - 60])]); const mid = await G.T('pos'); await G.touch('touchEnd', []); const p = await settle(G), f = flying(p), o = out(p, await G.T('half')), here = Object.entries(p).filter(([, a]) => a.on).map(([k]) => k); ok('朝が来て次の音楽会になるまで持ち続け、離しても浮いたまま残らない', up.bass.to === 1 && up.mari.to === 1 && !f.length && !o.length && String(here) === 'mari', `残った動物 ${here}、浮き ${f.length ? f : 'なし'}、持っていた うさぎは${mid.mari.to ? '浮いて' : '地面を'}ついてくる`);
  m = await mids(G); const r = await poke(G, m.mari); ok('次の音楽会で、うさぎの中心をさわると鳴る', r.sung[0] === 'mari'); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('離した場所', 3, async ok => {
  const G = ok.G = await start(); await play(G); await G.T('tidy'); const half = await G.T('half'), worst = { v: 9, k: '' }, gaps = [];
  const spots = [['左上の角', -700, 20, 'glock'], ['右上の角', 700, 20, 'oca'], ['左下の角', -700, 990, 'shake'], ['右下の角', 700, 990, 'drum'], ['左の端', -710, 700, 'glock'], ['右の端', 710, 760, 'bass'], ['下の端', 0, 995, 'oca'], ['木の上', 0, 250, 'shake'], ['木の枝', -380, 200, 'vln'], ['木の根もと', 0, 540, 'glock'], ['うさぎの上', 0, 730, 'glock'], ['くまの上', -322, 650, 'shake'], ['左奥のしげみ', -545, 600, 'glock'], ['右奥のしげみ', 548, 585, 'shake'], ['左手前のしげみ', -585, 810, 'oca'], ['右手前のしげみ', 590, 800, 'glock']], fail = { 草地: [], 鳴る: [], 見える: [], 仲間: [] };
  for (const [name, x, y, id] of spots) {
    await G.T('home'); const c = (await mids(G))[id], t = await G.at(x, y); await G.touch('touchStart', [P(0, c)]); for (let i = 1; i <= 4; i++) await G.touch('touchMove', [P(0, [c[0] + (t[0] - c[0]) * i / 4, c[1] + (t[1] - c[1]) * i / 4])]); await G.touch('touchEnd', []); await G.T('tidy');
    const p = await G.T('pos'), v = await G.ev(id => { __T.step(.6); const a = __T.seen(id), b = __T.seen(id, true); return a.n / b.n; }, id); if (flying(p).length || out(p, half).length) fail.草地.push(name); if (v < worst.v) { worst.v = v; worst.k = name; } if (v < .5) fail.見える.push(`${name}(${id} ${Math.round(v * 100)}%)`); let g = 9e9; for (const k of NAMES) if (k !== id) g = Math.min(g, Math.hypot(p[k].x - p[id].x, (p[k].y - p[id].y) * 1.6)); gaps.push([name, g]);
    if (v < .5 && ok.shots++ < 4) await G.page.screenshot({ path: SHOT + 'drop_' + name + '.png' });
    const m = await mids(G), r = await poke(G, m[id]); if (r.sung[0] !== id) fail.鳴る.push(name + '→' + (r.sung[0] || r.fx[0] || 'なし')); const near = NAMES.filter(k => k !== id).sort((a, b) => Math.hypot(p[a].x - p[id].x, p[a].y - p[id].y) - Math.hypot(p[b].x - p[id].x, p[b].y - p[id].y))[0], q = await poke(G, m[near]); if (q.sung[0] !== near) fail.仲間.push(name + '→' + near);
  }
  gaps.sort((a, b) => a[1] - b[1]); ok(`端・木・仲間・しげみの上など${spots.length}か所で離しても、草地の中に下りる`, !fail.草地.length, fail.草地.join(' ') || `${spots.length}/${spots.length}`); ok('下りた動物の中心をさわると、その動物が鳴る', !fail.鳴る.length, fail.鳴る.join(' ') || `${spots.length}/${spots.length}`); ok('となりの仲間も、中心をさわれば鳴る', !fail.仲間.length, fail.仲間.join(' ') || `いちばん近い仲間との間 ${r1(gaps[0][1])}単位（${gaps[0][0]}）`); ok('下りた動物が、しげみや仲間に半分以上かくれない', !fail.見える.length, fail.見える.join(' ') || `いちばんかくれた所でも ${Math.round(worst.v * 100)}% 見える（${worst.k}）`); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('始まりの画面', 2.5, async ok => {
  // 本物の端末のように、指を離すまで音を許さない設定で開く
  const G = ok.G = await start({ args: ['--autoplay-policy=document-user-activation-required'] }), again = async () => { await G.page.reload(); await G.page.waitForFunction(() => globalThis.__game && __game.Game.G.bg); await G.page.evaluate(kit); }, look = () => G.ev(() => ({ stage: __game.Game.G.stage, ctx: Music.ctx && Music.ctx.state, on: Music.started, clock: Music.clock(), starts: Music.stats.starts })), begun = () => G.page.waitForFunction(() => __game.Game.G.stage === 'play' && Music.started && Music.ctx.state === 'running' && Music.stats.starts > 0, null, { timeout: 2500, polling: 30 }).then(() => true, () => false);
  const bad = [], ms = []; for (const [name, x, y] of [['左上', 4, 4], ['右上', 1190, 4], ['左下', 4, 830], ['右下', 1190, 830], ['空', 600, 90], ['木のうろ', 597, 345], ['しげみ', 1080, 690]]) { await G.touch('touchStart', [P(0, [x, y])]); await G.wait(50); const t = Date.now(); await G.touch('touchEnd', []); if (await begun()) ms.push(Date.now() - t); else bad.push(name); await again(); } ok('どこをさわっても始まる（四すみ・空・木・しげみ）', !bad.length, bad.join(' ') || `7/7、離してから音が動くまで ${Math.min(...ms)}〜${Math.max(...ms)}ミリ秒`);
  await G.touch('touchStart', [P(0, [600, 650])]); await G.wait(1500); const h = await look(); await G.touch('touchEnd', []); const b = await begun(), a = await look(); ok('1.5秒の長押しで始めても、離した時に音が始まる', b && h.stage === 'intro' && h.ctx !== 'running', `押している間 ${h.stage}/${h.ctx}、離した後 ${a.stage}/${a.ctx}`); await again();
  await G.touch('touchStart', [P(0, [300, 600])]); for (let i = 1; i <= 5; i++) await G.touch('touchMove', [P(0, [300 + i * 100, 600])]); await G.touch('touchEnd', []); ok('なぞって始めても始まる', await begun()); await again();
  await G.touch('touchStart', [0, 1, 2, 3, 4].map(i => P(i, [300 + i * 120, 500 + i * 30]))); await G.wait(60); await G.touch('touchEnd', []); ok('5本指で始めても始まる', await begun()); const c = await clean(G); ok('5本指で始めたあと、指が残らない', c.ok, c.why); await again();
  await G.touch('touchStart', [P(0, [600, 650])]); await G.touch('touchCancel', []); await G.wait(100); await G.touch('touchStart', [P(0, [600, 650])]); await G.wait(40); await G.touch('touchEnd', []); ok('最初の指が取り消されても、次のひと触りで始まる', await begun()); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('運んで近づける・つる・連鎖', 2, async ok => {
  const G = ok.G = await start(); await play(G); await G.ev(() => { for (const a of __game.Game.list) if (!['mari', 'bass', 'drum', 'vln'].includes(a.id)) a.on = false; const p = { mari: [0, 860], bass: [-520, 640], drum: [520, 640], vln: [-520, 900] }; for (const k in p) [__game.Game.G.animals[k].x, __game.Game.G.animals[k].y] = p[k]; Game.down(901, 0, 560); Game.up(901); });
  // 橋のすずらんは別のしかけなので、ここでは植えさせない
  await G.ev(() => { Flora.bell = (x, y, color) => ({ x, y, color }); const a = __game.Game.G.animals.mari, [x, y] = __T.mid(a); Game.down(903, x, y); Game.move(903, x + 20, y); Game.up(903); });
  const wire = async () => { await G.page.waitForFunction(() => !__game.Game.G.chain, null, { timeout: 8000 }); await G.T('tidy'); await poke(G, (await mids(G)).mari); return G.ev(() => ({ edges: __game.state().edges, chain: __game.state().chain })); };
  const carry = async (id, x, y) => { const c = (await mids(G))[id], [u, v] = await G.at(x, y - 90); await G.touch('touchStart', [P(0, c)]); for (let i = 1; i <= 6; i++) await G.touch('touchMove', [P(0, [c[0] + (u - c[0]) * i / 6, c[1] + (v - c[1]) * i / 6])]); await G.touch('touchEnd', []); const e = (await G.state()).edges; await G.T('step', .4); return e; };
  const log = [await wire()], now = [0]; for (const [id, x, y] of [['bass', -190, 850], ['drum', 190, 850], ['vln', -330, 760], ['drum', 540, 630]]) { now.push(await carry(id, x, y)); if (id === 'vln') await G.page.screenshot({ path: SHOT + 'links.png' }); log.push(await wire()); }
  const e = log.map(l => l.edges), c = log.map(l => l.chain); ok('近づけるたびに、つるが1本ずつふえ、遠ざけるとへる', String(e) === '0,1,2,3,2', 'つるの数 ' + e.join('→')); ok('近づけるたびに、連鎖の数が1つずつふえる', String(c) === '1,2,3,4,3', '連鎖の数 ' + c.join('→')); ok('指を離したその時に、もうつながっている', String(now) === '0,1,2,3,2', now.join('→')); ok('エラーが出ない', !G.errors.length, G.errors[0]);
});

job('拡大とメニューを止める', 1.5, async ok => {
  // 本物の端末と同じ「指で拡大できる」設定（isMobile）で開く。拡大できるふつうのページでも試し、検査そのものが効いていることを確かめる
  const srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errors = []; ok.G = { close: async () => { await browser.close(); srv.close(); }, errors };
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(); ok.G.page = page; page.on('pageerror', e => errors.push(e.message)); if (STUB) await page.route('**/js/game.js', r => r.fulfill({ contentType: 'text/javascript', body: '{' + readFileSync(STUB, 'utf8') + '}\n' + readFileSync(ROOT + 'game/js/game.js', 'utf8').replace("'use strict';", '') }));
  const cdp = await ctx.newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p }), scale = () => page.evaluate(() => +visualViewport.scale.toFixed(3)), twice = async () => { for (let i = 0; i < 2; i++) { await touch('touchStart', [P(0, [500, 400])]); await page.waitForTimeout(30); await touch('touchEnd', []); await page.waitForTimeout(60); } await page.waitForTimeout(500); }, pinch = async () => { await touch('touchStart', [P(0, [560, 400]), P(1, [640, 400])]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [P(0, [560 - i * 30, 400]), P(1, [640 + i * 30, 400])]); await page.waitForTimeout(16); } await touch('touchEnd', []); await page.waitForTimeout(200); };
  await page.goto('about:blank'); await page.setContent('<!doctype html><meta name=viewport content="width=2400"><body style="margin:0"><div style="width:2400px;height:3000px"><p style="position:absolute;left:800px;top:600px;width:500px;height:500px;background:#ccc">x</p></div>'); const c0 = await scale(); await twice(); const c1 = await scale(); await pinch(); const c2 = await scale();
  await page.goto(srv.url + '/game/index.html'); await page.waitForFunction(() => globalThis.__game && __game.Game.G.bg); const s0 = await scale(); await twice(); const s1 = await scale(); await pinch(); const s2 = await scale(), scroll = await page.evaluate(() => [scrollX, scrollY, visualViewport.offsetLeft, visualViewport.offsetTop].map(Math.round).join());
  ok('二重タップで拡大しない', s1 === 1 && s0 === 1, `倍率 ${s0}→${s1}` + (c1 > c0 ? `（止めていないページでは ${c0}→${c1}）` : '。ただしこのブラウザは、止めていないページでも二重タップで拡大しないので、下の touch-action と dblclick の指定が根拠')); ok('2本指で広げても拡大しない', s2 === 1 && c2 > c1, `倍率 ${s2}（止めていないページでは ${c1}→${c2}）`); ok('画面がずれない・はずまない', scroll === '0,0,0,0', scroll);
  const css = await page.evaluate(() => { const g = e => getComputedStyle(e), c = document.getElementById('c'), prevented = (t, C = Event) => { const e = new C(t, { bubbles: true, cancelable: true }); c.dispatchEvent(e); return e.defaultPrevented; }; return { touch: [document.documentElement, document.body, c].map(e => g(e).touchAction).join(), select: g(c).userSelect, over: g(document.body).overscrollBehaviorY, meta: document.querySelector('meta[name=viewport]').content, callout: /-webkit-touch-callout:none/.test(document.querySelector('style').textContent), ev: ['touchstart', 'touchmove', 'contextmenu', 'dblclick', 'selectstart', 'gesturestart'].filter(t => !prevented(t)) }; });
  ok('touch-action:none（画面・本文・画布）', css.touch === 'none,none,none', css.touch); ok('長押しのメニュー・選択・拡大のしぐさを断っている', !css.ev.length && css.select === 'none' && css.callout, css.ev.length ? '断っていない:' + css.ev : 'touchstart touchmove contextmenu dblclick selectstart gesturestart、user-select・touch-callout'); ok('拡大を許さない指定（viewport）', /maximum-scale=1/.test(css.meta) && /user-scalable=no/.test(css.meta) && css.over === 'none');
  await page.evaluate(() => { globalThis.menu = 0; addEventListener('contextmenu', e => { if (!e.defaultPrevented) menu++; }); }); await touch('touchStart', [P(0, [597, 600])]); await page.waitForTimeout(900); await touch('touchEnd', []); const sel = await page.evaluate(() => [menu, String(getSelection()).length]); ok('0.9秒の長押しで、メニューも文字の選択も出ない', !sel[0] && !sel[1]); ok('エラーが出ない', !errors.length, errors[0]);
});

// ---- 並べて走らせる（3つまで）。1つ転んでも、ほかは続ける ----
const todo = jobs.filter(j => j.name.includes(ONLY)).sort((a, b) => b.w - a.w), order = jobs.map(j => j.name), took = {};
async function work() {
  for (let j; j = todo.shift();) {
    const t = Date.now(), ok = (name, pass, detail = '', data) => { items.push({ group: j.name, name, ok: !!pass, detail: detail || '', ...(data ? { data } : {}) }); if (!pass) ok.fail++; }; ok.fail = 0; ok.shots = 0;
    try { await Promise.race([j.run(ok), new Promise((_, no) => setTimeout(() => no(new Error('90秒で終わらない')), 90000))]); } catch (e) { ok('最後まで動く', false, String(e.message).split('\n')[0]); }
    if (ok.fail && ok.G && ok.G.page) await ok.G.page.screenshot({ path: SHOT + 'fail_' + j.name.replace(/[ （）()→×・/]/g, '_') + '.png', timeout: 5000 }).catch(() => { }); try { await ok.G.close(); } catch { } took[j.name] = r1((Date.now() - t) / 1000);
  }
}
await Promise.all(Array.from({ length: WORKERS }, work));
items.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)); const ng = items.filter(i => !i.ok), files = readdirSync(ROOT + 'game/js').filter(f => f.endsWith('.js')), hash = createHash('sha1'); for (const f of files) hash.update(readFileSync(ROOT + 'game/js/' + f));
let last = ''; for (const i of items) { if (i.group !== last) console.log(`\n■ ${last = i.group}（${took[i.group]}秒）`); console.log(`  ${i.ok ? '合' : '否 ←'} ${i.name}${i.detail ? ' … ' + i.detail : ''}`); }
console.log(`\n合格 ${items.length - ng.length}/${items.length}、${r1((Date.now() - t0) / 1000)}秒`);
if (!ONLY) writeFileSync(ROOT + 'results/touch.json', JSON.stringify({ at: new Date().toISOString(), what: '本物の指の入力（Chromium の CDP）での合否。iPad の実機ではない', stub: !!STUB, game: hash.digest('hex').slice(0, 12), mmPerPx: +MM.toFixed(4), needMm: NEED, seconds: r1((Date.now() - t0) / 1000), pass: items.length - ng.length, total: items.length, failed: ng.map(i => i.group + '：' + i.name), items }, null, 1));
process.exit(0);
