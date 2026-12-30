// 自動遊び試験。実際の index.html を、本物の指の入力（touchscreen.tap と CDP のタッチ）だけで遊んで検査する。
//   node test/play.mjs [番号…] [--build] [--file dev/harness/index.html] [--par 3]
// 時間は __game.freeze と step で進める（描画の遅い環境でも同じ結果になる）。10・9・11 だけは実時間の描画も通す。
// そのまま実行すれば中で tools/slot.sh を使う（3組に分け、1組につき1本）。結果は results/play.json（部分実行は上書き合成）。
import { spawn } from 'child_process'; import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'fs'; import { fileURLToPath } from 'url'; import { resolve } from 'path';
import { open } from '../tools/page.mjs'; import { locate, build } from '../build.mjs';
const root = fileURLToPath(new URL('..', import.meta.url)), OUT = root + 'results/play.json';

// ---- ページ側の道具: 出来事の記録、狙う相手さがし、異常の検査、絵の要約
function install() {
  const T = window.__T = { log: [], tick: 0 }, hook = () => { const g = __game.g; if (g.__h) return; g.__h = 1; const s = g.step; g.step = function () { const r = s.apply(this, arguments); T.tick++; for (const e of this.events) if (T.log.length < 40000) T.log.push({ ...e, t: T.tick }); return r; }; }; hook();
  T.run = (n, until) => { for (let i = 0; i < n; i++) { __game.step(1); hook(); if (until && until()) return i + 1; } return n; };
  T.ev = (type, from = 0) => T.log.filter(e => e.type === type && e.t > from);
  T.items = () => { const g = __game.g, w = g.world, a = []; for (let k = 0; k < w.n; k++) if (w.list[k] !== g.friend) a.push(w.list[k]); return a; };
  T.touchable = i => { const g = __game.g, w = g.world, [px, py] = __game.screen(w.x[i], w.y[i]); return px > 20 && py > 20 && px < innerWidth - 20 && py < innerHeight - 8 && w.pick(w.x[i], w.y[i], 40) === i && g.isPile(w.x[i], w.y[i]); };
  T.cluster = (lim = 640) => { // 触れ合う同じ色の集まりが一番大きい所の1個（lim = 中央からの距離の上限）
    const g = __game.g, w = g.world, adj = w.adjacency(), seen = new Set(); let best = { n: 0, i: -1 };
    for (const i of T.items()) { if (seen.has(i) || g.kind[i] === 3) continue; const q = [i], c = []; seen.add(i); while (q.length) { const a = q.pop(); c.push(a); for (const b of adj.get(a) || []) if (!seen.has(b) && b !== g.friend && g.kind[b] !== 3 && g.color[b] === g.color[i]) { seen.add(b); q.push(b); } } const hit = c.filter(a => Math.abs(w.x[a]) < lim && T.touchable(a)); if (hit.length && c.length > best.n) best = { n: c.length, i: hit.sort((a, b) => w.y[b] - w.y[a])[0] }; }
    return best;
  };
  T.egg = () => { const g = __game.g, w = g.world, e = T.items().filter(i => g.kind[i] === 3 && Math.hypot(w.vx[i], w.vy[i]) < 0.6 && T.touchable(i)).sort((a, b) => w.y[b] - w.y[a]); return e[0] ?? -1; };
  T.at = i => { const w = __game.g.world; return __game.screen(w.x[i], w.y[i]); };
  T.bad = () => { const g = __game.g, w = g.world; let nan = 0, out = 0, top = 0; for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (!isFinite(w.x[i] + w.y[i] + w.a[i] + w.vx[i] + w.vy[i])) nan++; else if (Math.abs(w.x[i]) > 640 || (g.floor < 0.01 && w.y[i] < -30)) out++; top = Math.max(top, w.y[i]); } return { nan, out, top: Math.round(top) }; };
  T.look = () => { __game.draw(); const c = document.createElement('canvas'); c.width = 96; c.height = 72; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(document.getElementById('c'), 0, 0, 96, 72); const d = x.getImageData(0, 0, 96, 72).data; T.px = d; const S = new Set(); let lo = 255, hi = 0, gray = 0; for (let i = 0; i < d.length; i += 4) { S.add((d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3); const m = Math.max(d[i], d[i + 1], d[i + 2]), n = Math.min(d[i], d[i + 1], d[i + 2]); lo = Math.min(lo, n); hi = Math.max(hi, m); if (m - n < 6) gray++; } return { colors: S.size, lo, hi, gray: +(gray / 6912).toFixed(2) }; };
  T.diff = p => { let s = 0; for (let i = 0; i < p.length; i++) s += Math.abs(p[i] - T.px[i]); return s / p.length * 4 / 3; };
  T.text = () => { const a = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName) || !n.data.trim()) continue; const r = p.getBoundingClientRect(); if (r.width && r.height) a.push(n.data.trim().slice(0, 40)); } for (const e of document.body.querySelectorAll('*')) { for (const s of ['::before', '::after']) { const c = getComputedStyle(e, s).content; if (c && !/^(none|normal|"")$/.test(c)) a.push(c); } if (e.title || e.alt || /^(INPUT|TEXTAREA|BUTTON|SELECT|IMG|SVG)$/i.test(e.tagName)) a.push('<' + e.tagName + '>'); } return a; };
}

// ---- 起動と指
export async function boot({ w = 1366, h = 1024, dpr = 1, seed = 7, file = 'index.html', query = '', freeze = true, log = false } = {}) {
  // 最初の1歩より前に止めるため、いったん小さなファイルを開いて仕掛けを入れてから本物を開く（何歩か勝手に進むと結果が再現しない）
  const H = await open('package.json', { w, h, dpr, log }), p = H.page, t0 = performance.now(); let loadErr = ''; H.errors.length = 0;
  if (freeze) await p.addInitScript(() => Object.defineProperty(window, '__game', { configurable: true, set(v) { Object.defineProperty(window, '__game', { value: v, writable: true, configurable: true }); v.freeze(true); } }));
  await p.goto(`${new URL(p.url()).origin}/${file}?seed=${seed}${query}`);
  await p.waitForFunction(() => window.__game && window.__game.ready, null, { timeout: 45000, polling: 30 }).catch(e => { loadErr = '起動しない: ' + e.message.split('\n')[0]; });
  if (loadErr) { const e = [...H.errors]; await H.close(); throw new Error([loadErr, ...e].join('\n')); }
  const readyMs = Math.round(performance.now() - t0); await p.evaluate(install);
  const cdp = await H.ctx.newCDPSession(p), on = new Map();
  const send = (type, pts = [...on].map(([id, [x, y]]) => ({ id, x, y, radiusX: 9, radiusY: 9, force: 0.6 }))) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const G = {
    ...H, p, w, h, readyMs, cdp,
    ev: (f, a) => p.evaluate(f, a), step: n => p.evaluate(n => { __T.run(n); }, n), state: () => p.evaluate(() => __game.state()),
    down: (x, y, id = 1) => { on.set(id, [x, y]); return send('touchStart'); }, move: (x, y, id = 1) => { on.set(id, [x, y]); return send('touchMove'); },
    up: (id = 1) => { on.delete(id); return on.size ? send('touchMove') : send('touchEnd', []); }, cancel: () => { on.clear(); return send('touchCancel', []); }, // 残りの指だけを送ると、消えた指は離れた扱いになる
    tap: (x, y) => p.touchscreen.tap(x, y),
    async drag(pts, per = 6, id = 1) { await G.down(...pts[0], id); await G.step(per); for (const q of pts.slice(1)) { await G.move(...q, id); await G.step(per); } await G.up(id); },
    settle: (n = 240) => G.step(n),
    // 時間短縮用に物を足す（指ではない）。後で手本の手や放置時間が残らないよう戻す
    spawn: n => p.evaluate(n => { __game.spawn(n); __game.input.idle = 0; }, n), sky: 0.13 * h,
  };
  return G;
}
const line = (x0, y0, x1, y1, n) => Array.from({ length: n + 1 }, (_, k) => [x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
class Fail extends Error {}
const need = (ok, msg) => { if (!ok) throw new Fail(msg); };

// ---- 検査
export const TESTS = {
  1: ['起動・全画面・文字なし・3秒以内に物が落ちる', async o => {
    const G = await o.boot(), a = await G.ev(() => { const c = document.getElementById('c'), r = c.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height], cw: c.width, n: document.querySelectorAll('canvas').length, lang: document.documentElement.lang, vp: document.querySelector('meta[name=viewport]')?.content || '', ta: getComputedStyle(c).touchAction }; });
    const n0 = (await G.state()).count, t = await G.ev(() => __T.run(180, () => __T.ev('land').some(e => e.kind !== 9))), s = await G.state(), txt = await G.ev(() => __T.text());
    const html = readFileSync(root + o.file, 'utf8'), draws = [...html.matchAll(/\b(fillText|strokeText)\s*\(/g)].map(m => locate(html, html.slice(0, m.index).split('\n').length));
    o.d({ 準備ms: G.readyMs, 最初の着地秒: +(t / 60).toFixed(2), 物の数: s.count, html_KB: Math.round(html.length / 1024) });
    need(a.r.join() === `0,0,${G.w},${G.h}` && a.n === 1, `canvas が画面いっぱいでない ${JSON.stringify(a)}`); need(a.lang === 'ja' && /viewport-fit=cover/.test(a.vp) && a.ta === 'none', 'html の設定が足りない');
    need(!txt.length, '画面に文字がある: ' + txt.join(' / ')); need(!draws.length, 'canvas に文字を描く命令がある: ' + draws.join(' '));
    need(s.count > n0 || n0 > 0, '3秒たっても物が出ない'); need(t < 180, '3秒以内に着地しない');
    await G.p.waitForTimeout(1000); need(!(await G.ev(() => { const l = document.getElementById('load'); return l && getComputedStyle(l).opacity > 0.05; })), '待ち画面が消えない'); return G;
  }],
  2: ['空のドラッグで降る数が増え、くもが指についてくる', async o => {
    const G = await o.boot(); await G.step(420); const c0 = (await G.state()).count; await G.step(120); const c1 = (await G.state()).count;
    await G.down(G.w * 0.25, G.sky); for (const [x, y] of line(G.w * 0.25, G.sky, G.w * 0.8, G.sky + 20, 12)) { await G.move(x, y); await G.step(10); } await G.step(30);
    const s = await G.state(), fx = await G.ev(([x, y]) => __game.view.toWorld(x, y)[0], [G.w * 0.8, G.sky]); await G.up(); await G.step(60); const c3 = (await G.state()).count, b = await G.state(); await G.step(120); const c4 = (await G.state()).count;
    const xs = await G.ev(() => { const g = __game.g; return __T.items().map(i => g.world.x[i]); });
    o.d({ '触らない2秒': c1 - c0, 'なぞる2.5秒': s.count - c1, '離した後の2秒': c4 - c3, くもと指の差px: Math.round(Math.abs(s.cloud.x - fx)) });
    need(s.cloud.pouring, 'なぞっている間に降っていない'); need(s.count - c1 >= c1 - c0 + 10, '降る数が増えない'); need(Math.abs(s.cloud.x - fx) < 90, 'くもが指についてこない'); need(!b.cloud.pouring && c4 - c3 <= c1 - c0 + 2, '離しても止まらない'); need(Math.max(...xs) > 200 && Math.min(...xs) < -100, '落ちる場所が指と合っていない'); return G;
  }],
  3: ['山のタップで連鎖が起き、おまけが降る', async o => {
    const G = await o.boot(); await G.spawn(190); await G.settle(360); let best = { lights: 0 }, tried = 0;
    for (let k = 0; k < 3 && best.lights < 4; k++) {
      const c = await G.ev(() => __T.cluster()); need(c.i >= 0, 'タップできる物がない'); const [x, y] = await G.ev(i => __T.at(i), c.i), t0 = await G.ev(() => __T.tick), n0 = (await G.state()).count; tried++;
      await G.tap(x, y); const steps = await G.ev(t0 => __T.run(600, () => __T.ev('chainEnd', t0).length > 0), t0); await G.step(200);
      const r = await G.ev(t0 => ({ k: __T.ev('light', t0).map(e => e.k), end: __T.ev('chainEnd', t0)[0]?.n, bonus: __T.ev('bonus', t0).length }), t0); if (r.k.length > best.lights) best = { 触れ合う同色: c.n, lights: r.k.length, 連鎖の終わりn: r.end, 秒: +(steps / 60).toFixed(1), おまけ合図: r.bonus, 増えた数: (await G.state()).count - n0, asc: r.k.every((v, i) => !i || v >= r.k[i - 1]) };
    }
    const { asc, ...d } = best; o.d({ ...d, 試した回数: tried }); need(best.lights >= 3, `連鎖が短い（${best.lights}）`); need(best.連鎖の終わりn !== undefined, '連鎖が終わらない'); need(asc, '音の順番 k が増えていかない'); need(best.増えた数 > 0, 'おまけが降らない'); return G;
  }],
  4: ['たまごが割れて中身が飛び出す', async o => {
    const G = await o.boot(); await G.spawn(60); let e = -1; for (let k = 0; k < 12 && e < 0; k++) { await G.spawn(12); await G.settle(200); e = await G.ev(() => __T.egg()); } need(e >= 0, '触れるたまごが出てこない');
    const n0 = (await G.state()).count, t0 = await G.ev(() => __T.tick); let taps = 0; while (taps < 4 && !(await G.ev(t0 => __T.ev('hatch', t0).length, t0))) { const [x, y] = await G.ev(i => __T.at(i), e); await G.tap(x, y); taps++; await G.step(60); } await G.step(200);
    const r = await G.ev(t0 => ({ crack: __T.ev('crack', t0).length, hatch: __T.ev('hatch', t0).length, bad: __T.bad() }), t0), n1 = (await G.state()).count;
    o.d({ タップ数: taps, 割れた数: r.hatch, 増えた数: n1 - n0, はみ出し: r.bad.out }); need(r.hatch >= 1, '割れない'); need(taps <= 2, `割れるまで${taps}回もかかる`); need(n1 - n0 >= 6, '中身が少ない'); need(!r.bad.out && !r.bad.nan, '物が水槽の外へ出た'); return G;
  }],
  5: ['かき混ぜで山が動き、また眠る', async o => {
    const G = await o.boot(); await G.spawn(220); await G.settle(500); const s0 = await G.state(), cx = G.w / 2;
    const y = await G.ev(() => { const g = __game.g, w = g.world; __T.cy = Math.max(60, g.level * 0.6); __T.p0 = __T.items().filter(i => Math.hypot(w.vx[i], w.vy[i]) < 0.5 && w.y[i] < g.level).map(i => [i, w.x[i], w.y[i]]); return __game.screen(0, __T.cy)[1]; });
    await G.drag([...line(cx - 200, y, cx + 200, y, 40), ...line(cx + 200, y, cx - 200, y, 40)], 1); const s1 = await G.state();
    const r = await G.ev(() => { const w = __game.g.world, m = []; let f = 0, fn = 0; for (const [i, x, y] of __T.p0) { const d = Math.hypot(w.x[i] - x, w.y[i] - y); if (Math.abs(x) < 220 && Math.abs(y - __T.cy) < 70) m.push(d); else if (Math.abs(x) > 480) { fn++; f += d; } } m.sort((a, b) => a - b); return { m, far: fn ? f / fn : 0, stir: __T.ev('stir').length }; });
    const back = await G.ev(() => __T.run(1200, () => __game.state().awake <= 12)), s2 = await G.state(), bad = await G.ev(() => __T.bad()), mv = r.m.filter(d => d > 8).length, q = k => Math.round(r.m[Math.floor((r.m.length - 1) * k)] || 0);
    o.d({ 指の近くの物: r.m.length, '8px以上動いた物': mv, '移動px 中央/9割/最大': [q(0.5), q(0.9), q(1)].join('/'), 遠くの平均px: +r.far.toFixed(1), '起きている数 前/直後/後': `${s0.awake}/${s1.awake}/${s2.awake}`, 待った秒: +(back / 60).toFixed(1), 全体の数: s2.bodies });
    need(r.stir > 0, 'かき混ぜの合図がない'); need(mv >= r.m.length * 0.3 && mv >= 4, '指の近くの山があまり動かない'); need(!bad.out && !bad.nan, '物が水槽の外へ出た'); need(s2.awake <= Math.max(25, s2.bodies * 0.3), 'かき混ぜた後に眠らない'); return G;
  }],
  6: ['指だけで 0→1→2→3→祝い→栓→再開まで一周', async o => {
    const G = await o.boot(), t = {}, seen = [0]; let n = 0, s = await G.state();
    await G.down(G.w / 2, G.sky); // 空をなぞり続ける。約4秒ごとに指を離して山を1回つつく
    while (s.phase === 'play' && n < 30000) {
      await G.move(G.w * (0.5 + 0.38 * Math.sin(n / 90)), G.sky); n += await G.ev(() => __T.run(20)); s = await G.state(); if (!seen.includes(s.stage)) { seen.push(s.stage); t['場面' + s.stage] = Math.round(n / 60); }
      if (n % 240 === 0 && s.phase === 'play') { await G.up(); const c = await G.ev(() => { const c = __T.cluster(); return c.i < 0 ? null : __T.at(c.i); }); if (c) { await G.tap(...c); n += await G.ev(() => __T.run(20)); } await G.down(G.w / 2, G.sky); }
    }
    await G.up(); t.祝い = Math.round(n / 60); const full = s.count; o.d({ 秒: t, 満杯の数: full, 段階: seen.join('→') }); need(seen.join() === '0,1,2,3', '段階が順に進まない'); need(s.phase === 'finale', `祝いにならない（${s.phase}・${s.count}個）`);
    n += await G.ev(() => __T.run(1800, () => __game.g.phase === 'plug')); s = await G.state(); need(s.phase === 'plug', '栓が出てこない'); t.栓 = Math.round(n / 60); await G.step(120); s = await G.state(); const hint = s.hint;
    const [x, y] = await G.ev(() => __game.screen(0, -20)); need(y < G.h - 10 && y > 0, `栓が画面の外（y=${y | 0}）`); await G.drag(line(x, y - 14, x, Math.min(G.h - 2, y + 130), 8), 3); s = await G.state(); if (s.phase === 'plug') { await G.tap(x, y); await G.step(5); s = await G.state(); }
    need(s.phase === 'drain' || s.phase === 'rest', `栓が抜けない（${s.phase}）`); const dn = await G.ev(() => __T.run(3000, () => __game.g.loops > 0 && __game.g.phase === 'play')); s = await G.state(); t.流れて再開 = +(dn / 60).toFixed(1); o.d({ 秒: t, 満杯の数: full, 段階: seen.join('→'), 栓の手本: hint, 残った物: s.count, 月の友だち: s.done.length });
    need(s.loops === 1 && s.phase === 'play' && s.stage === 0, `再開しない（${s.phase}）`); need(s.done.length === 1, 'おともだちが月に残らない'); need(hint === 'pull', '栓の手本が出ない'); await G.step(90); const c0 = (await G.state()).count; await G.drag(line(G.w * 0.3, G.sky, G.w * 0.7, G.sky, 10), 12); s = await G.state(); const b = await G.ev(() => __T.bad()); need(s.count > c0 + 5, '2周目で降らない'); need(!b.nan && !b.out, '2周目で物が外へ出た'); return G;
  }],
  7: ['11型 1194×834 でも見えて遊べる', async o => {
    const G = await o.boot({ w: 1194, h: 834 }), g = () => G.ev(() => { const S = __game.screen, g = __game.g; return { L: S(-620, 0)[0], R: S(620, 0)[0], floor: S(0, 0)[1], plug: S(0, -20)[1], top: S(0, g.level)[1], cloud: S(0, g.cloud.y)[1], s: __game.view.cam.s, c: [document.getElementById('c').getBoundingClientRect().width, document.getElementById('c').getBoundingClientRect().height] }; });
    const a = await g(); need(a.c.join() === '1194,834', 'canvas が画面いっぱいでない'); const c0 = (await G.state()).count; await G.drag(line(G.w * 0.2, G.sky, G.w * 0.8, G.sky, 10), 12); const c1 = (await G.state()).count; need(c1 > c0 + 8, '空のなぞりが効かない');
    await G.spawn(150); await G.settle(300); const c = await G.ev(() => { const c = __T.cluster(); return [c.i, ...__T.at(c.i)]; }), t0 = await G.ev(() => __T.tick); await G.tap(c[1], c[2]); await G.step(120); const li = await G.ev(t0 => __T.ev('light', t0).length, t0);
    await G.ev(() => __game.goStage(3)); await G.spawn(140); await G.settle(300); const b = await g(), sky = await G.ev(([x, y]) => __game.g.isPile(...__game.view.toWorld(x, y)), [G.w / 2, G.h * 0.08]);
    o.d({ 壁のx: [a.L, a.R].map(Math.round).join('〜'), 床のy: Math.round(b.floor), くものy: Math.round(b.cloud), 山の上のy: Math.round(b.top), 倍率: `${a.s.toFixed(2)}→${b.s.toFixed(2)}`, 玉の直径px: Math.round(40 * b.s), 光った数: li });
    need(a.L >= 0 && a.R <= 1194 && b.L >= 0 && b.R <= 1194, '左右の壁が切れる'); need(b.floor < 834 && b.plug < 834, '床か栓が画面の外'); need(b.cloud > 30 && b.top > b.cloud, '満杯近くで くもと山が重なる'); need(!sky, '満杯近くで空を触れない'); need(li >= 1, 'タップが当たらない'); return G;
  }],
  8: ['2本指・画面の端・連打・中断で壊れない', async o => {
    const G = await o.boot(); await G.spawn(140); await G.settle(200); const pile = await G.ev(() => __game.screen(120, Math.max(40, __game.g.level * 0.5)));
    const c0 = (await G.state()).count; await G.down(G.w * 0.3, G.sky, 1); await G.step(4); await G.down(...pile, 2); for (let k = 0; k < 12; k++) { await G.move(G.w * (0.3 + k * 0.03), G.sky, 1); await G.move(pile[0] - k * 25, pile[1] - k, 2); await G.step(6); }
    const s1 = await G.state(), stir = await G.ev(() => __T.ev('stir').length); await G.up(2); await G.step(30); const mid = await G.state(); await G.up(1); await G.step(60); const s2 = await G.state();
    const E = [[1, 1], [G.w - 2, 1], [1, G.h - 2], [G.w - 2, G.h - 2], [G.w / 2, 1], [G.w / 2, G.h - 2], [1, G.h / 2], [G.w - 2, G.h / 2]]; for (const [x, y] of E) { await G.tap(x, y); await G.step(3); }
    await G.drag([[G.w / 2, G.h - 3], [G.w - 1, G.h / 2], [G.w - 1, 0], [0, 0], [0, G.h - 1]], 4); // 端をなぞって一周
    let z = 9; const r = () => ((z = z * 16807 % 2147483647) / 2147483647); for (let k = 0; k < 40; k++) { await G.tap(1 + r() * (G.w - 2), 1 + r() * (G.h - 2)); if (k % 4 === 3) await G.step(2); }
    await G.down(G.w * 0.5, G.sky, 1); await G.down(G.w * 0.6, G.sky, 2); await G.down(G.w * 0.4, G.h * 0.9, 3); await G.step(10); await G.cancel(); await G.step(90); const s3 = await G.state(); await G.step(600); const b = await G.ev(() => __T.bad()), s4 = await G.state();
    o.d({ '2本指で増えた数': s1.count - c0, '同時のかき混ぜ': stir, 連打後の数: s4.count, はみ出し: b.out, NaN: b.nan, 起きている数: s4.awake }); need(s1.count > c0 + 5 && stir > 0, '2本指の片方が効かない'); need(mid.cloud.pouring, '1本離すと残りの指も止まる'); need(!s2.cloud.pouring && !s3.cloud.pouring, '指を離しても降り続ける'); need(!b.nan && !b.out, '物が水槽の外へ出た'); return G;
  }],
  9: ['タブが隠れて戻っても飛ばない', async o => {
    const G = await o.boot(); await G.spawn(90); await G.settle(60); await G.down(G.w * 0.4, G.sky); await G.step(20);
    // 本物の背面化と同じ条件を作る: 描画の呼び出しが止まり、時計だけ4秒進み、その間に指の終わりは届かない
    await G.ev(() => { const raf = window.requestAnimationFrame.bind(window), q = []; __T.hold = false; __T.now = 0; window.requestAnimationFrame = f => raf(t => { if (__T.hold) q.push(f); else f(t + __T.now); }); __T.release = () => { __T.hold = false; for (const f of q.splice(0)) window.requestAnimationFrame(f); }; __T.t1 = __T.tick + 4; __game.freeze(false); });
    await G.p.waitForFunction(() => __T.tick > __T.t1, null, { timeout: 8000 }).catch(() => {});
    const a = await G.ev(() => { __T.hold = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); return { tick: __T.tick, pour: __game.g.cloud.pouring, count: __game.g.count }; });
    await G.p.waitForTimeout(400); const h = await G.ev(() => { const w = __game.g.world; __T.p0 = __T.items().map(i => [i, w.x[i], w.y[i]]); return __T.tick; }); await G.cancel();
    const b = await G.ev(() => new Promise(res => { const t = __T.tick; let mx = 0; __T.now = 4000; delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); const s = __game.g.step; let first = 0; __T.release(); requestAnimationFrame(() => requestAnimationFrame(() => { first = __T.tick - t; const w = __game.g.world; for (const [i, x, y] of __T.p0) mx = Math.max(mx, Math.hypot(w.x[i] - x, w.y[i] - y)); res({ first, mx }); })); }));
    await G.p.waitForTimeout(500); const c = await G.ev(() => { __game.freeze(true); return { tick: __T.tick, bad: __T.bad() }; }); await G.step(60); const s = await G.state();
    o.d({ 隠れている間の歩数: h - a.tick, 戻った直後の2枚で進んだ歩数: b.first, その間の最大移動px: Math.round(b.mx), 戻って0_5秒の歩数: c.tick - h }); need(h - a.tick <= 1, '隠れている間も進む'); need(b.first <= 6, `戻った瞬間に${b.first}歩進む`); need(b.mx < 26 * 6 + 1, '戻った瞬間に物が飛ぶ'); need(c.tick > h, '戻っても動かない'); need(!s.cloud.pouring, '指がないのに降り続ける'); need(!c.bad.nan && !c.bad.out, '物が水槽の外へ出た'); return G;
  }],
  10: ['実時間で動き続け、絵が出ている', async o => {
    const G = await o.boot({ freeze: false }); const t0 = await G.ev(() => __T.tick), T0 = Date.now(); await G.down(G.w * 0.3, G.sky); for (let k = 0; k < 12; k++) { await G.move(G.w * (0.3 + 0.035 * k), G.sky); await G.p.waitForTimeout(120); } await G.up(); const p = await G.ev(() => __game.screen(0, 30)); for (let k = 0; k < 5; k++) { await G.tap(p[0] + k * 40, p[1]); await G.p.waitForTimeout(80); }
    const sec = (Date.now() - T0) / 1000, r = await G.ev(() => ({ t: __T.tick, f: __game.perf.frames, step: __game.perf.step / __game.perf.steps, draw: __game.perf.draw / __game.perf.frames, count: __game.g.count })); const L = await G.ev(() => __T.look());
    o.d({ 秒: +sec.toFixed(1), 進んだ歩数: r.t - t0, 描いた枚数: r.f, 物の数: r.count, '1歩ms': +r.step.toFixed(2), '描画呼び出しms': +r.draw.toFixed(1), 色数: L.colors, 灰色の割合: L.gray }); need(r.t - t0 > 10 && r.f > 3, '動いていない'); need(r.count > 5, '降っていない'); need(L.colors > 60, `絵がのっぺりしている（${L.colors}色）`); need(L.lo > 0 || L.hi < 255, '真っ黒か真っ白の点がある'); return G;
  }],
  11: ['描画の文脈が失われても絵が戻る', async o => {
    const G = await o.boot(); await G.spawn(60); await G.settle(60); await G.ev(() => { __T.look(); __T.keep = __T.px; __T.x = document.getElementById('c').getContext('webgl2').getExtension('WEBGL_lose_context'); __T.x.loseContext(); }); await G.p.waitForTimeout(200); await G.step(5);
    await G.tap(G.w / 2, G.sky); await G.ev(() => __T.x.restoreContext()); const t = Date.now(); await G.p.waitForFunction(() => !__game.view.draw.lost, null, { timeout: 20000 }); await G.p.waitForTimeout(100); const L = await G.ev(() => ({ ...__T.look(), d: __T.diff(__T.keep) }));
    o.d({ 戻るまでms: Date.now() - t, 色数: L.colors, 前との差: +L.d.toFixed(1) }); need(L.colors > 60 && L.d < 14, '元の絵に戻らない'); return G;
  }],
  12: ['触らないと手本の手が出て、触ると消える。1分放置でも平気', async o => {
    const G = await o.boot(), a = await G.ev(() => { const n = __T.run(420, () => !!__game.state().hint); return [n, __game.state().hint]; }); await G.step(20); const vis = await G.state(); await G.down(G.w / 2, G.sky); await G.step(10); const gone = (await G.state()).hint; await G.drag(line(G.w / 2, G.sky, G.w * 0.8, G.sky, 6), 6); await G.spawn(40); await G.settle(100);
    const kinds = []; for (let k = 0; k < 9; k++) { await G.step(400); const h = (await G.state()).hint; if (h && !kinds.includes(h)) kinds.push(h); } const s = await G.state(), b = await G.ev(() => __T.bad());
    o.d({ 最初の手本: a[1], 出るまで秒: +(a[0] / 60).toFixed(1), 次の手本: kinds.join(' '), 放置後の数: s.count }); need(a[1] === 'pour' && a[0] < 420, '最初の手本が出ない'); need(!gone, '触っても手本が消えない'); need(kinds.some(k => k === 'tap' || k === 'stir'), '山の遊び方の手本が出ない'); need(!b.nan && !b.out && s.phase === 'play', '放置で壊れる'); return G;
  }],
  13: ['触ると音が鳴り、割れない大きさに収まる', async o => {
    const G = await o.boot(); await G.ev(() => { // 出口へつなぐ所に測る物をはさむ
      const c = AudioNode.prototype.connect; __T.an = []; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode) { const n = this.context.createAnalyser(); n.fftSize = 2048; c.call(this, n); __T.an.push(n); } return c.call(this, d, ...a); };
      __T.peak = 0; const b = new Float32Array(2048); __T.iv = setInterval(() => { for (const n of __T.an) { n.getFloatTimeDomainData(b); for (const v of b) __T.peak = Math.max(__T.peak, Math.abs(v)); } }, 20); });
    await G.spawn(120); await G.settle(200); const quiet = await G.ev(() => __T.an.length); await G.tap(G.w / 2, G.sky); await G.p.waitForTimeout(150); const c = await G.ev(() => { const c = __T.cluster(); return __T.at(c.i); }); await G.tap(...c); for (let k = 0; k < 25; k++) { await G.step(4); await G.p.waitForTimeout(40); }
    const r = await G.ev(() => ({ n: __T.an.length, st: __T.an.map(a => a.context.state).join(), peak: __T.peak })); o.d({ 音の状態: r.st, 最大の振れ: +r.peak.toFixed(3) }); need(quiet === 0 || r.n > 0, '音の出口がない'); need(r.n > 0 && /running/.test(r.st), '触っても音が始まらない'); need(r.peak > 0.01, '音が出ていない'); need(r.peak <= 1.0, `音が割れる（${r.peak.toFixed(2)}）`); return G;
  }],
  14: ['おともだちは山の上にいて、つつくと跳ねる', async o => {
    const G = await o.boot(); await G.settle(200); const r = { n: 0, hid: 0, run: 0, worst: 0 };
    for (let k = 0; k < 14; k++) { await G.spawn(30); const q = await G.ev(() => { const g = __game.g, w = g.world, a = []; for (let j = 0; j < 8; j++) { __T.run(15); const f = g.friend; if (f < 0) continue; let over = 0; for (const i of __T.items()) if (w.y[i] > w.y[f] + 20 && Math.abs(w.x[i] - w.x[f]) < 40 && Math.hypot(w.vx[i], w.vy[i]) < 1) over++; a.push(over >= 2); } return a; }); for (const h of q) { r.n++; if (h) { r.hid++; r.run++; r.worst = Math.max(r.worst, r.run); } else r.run = 0; } }
    await G.settle(120); const f = await G.ev(() => { const g = __game.g; __T.run(240, () => Math.abs(g.world.vy[g.friend]) < 0.3 && g.world.pick(g.world.x[g.friend], g.world.y[g.friend], 40) === g.friend); return { p: __T.at(g.friend), y: g.world.y[g.friend], t: __T.tick, pop: __T.ev('friendPop').length }; }); await G.tap(...f.p); const up = await G.ev(() => { const g = __game.g; let m = 0; for (let k = 0; k < 40; k++) { __T.run(1); m = Math.max(m, g.world.y[g.friend]); } return m; });
    const s = await G.state(); o.d({ 物の数: s.count, 埋もれた割合: +(r.hid / r.n).toFixed(2), 最長で埋もれた秒: r.worst / 4, 出直した回数: f.pop, つついて跳ねたpx: Math.round(up - f.y), 合図: await G.ev(t => __T.ev('friendTap', t).length, f.t) }); need(r.hid / r.n < 0.3 && r.worst / 4 <= 4, 'おともだちが埋もれたまま'); need(up - f.y > 15, 'つついても跳ねない'); return G;
  }],
};

// ---- 実行
async function one(id, opt) {
  const [name, f] = TESTS[id], r = { id, name, pass: false, detail: {}, why: '' }, t0 = Date.now(); let G = null; const pages = [];
  try { G = await f({ file: opt.file, d: x => { r.detail = x; }, boot: async o => { const g = await boot({ file: opt.file, ...o }); pages.push(g); return g; } }); r.pass = true; } catch (e) { r.why = e instanceof Fail ? e.message : String(e.message || e).slice(0, 700); if (!(e instanceof Fail)) r.crash = true; }
  const html = existsSync(root + opt.file) ? readFileSync(root + opt.file, 'utf8') : '', fix = s => s.replace(/https?:\/\/127[^\s)]*\.html[^:\s]*:(\d+):(\d+)/g, (_, l) => locate(html, +l));
  const errs = [...new Set(pages.flatMap(g => g.errors))].map(s => fix(s).split('\n').slice(0, 4).join(' | ')); if (errs.length) { r.pass = false; r.errors = errs.slice(0, 5); r.why = [r.why, `コンソールの誤り・外部通信 ${errs.length}種`].filter(Boolean).join('。'); } r.why = fix(r.why);
  for (const g of pages) await g.close().catch(() => {}); r.ms = Date.now() - t0; return r;
}
const show = r => { console.log(`${r.pass ? 'PASS' : 'FAIL'} ${String(r.id).padStart(2)} ${r.name}  (${(r.ms / 1000).toFixed(1)}秒)  ${JSON.stringify(r.detail).replace(/"/g, '')}${r.why ? '\n       → ' + r.why : ''}${r.errors ? '\n       ' + r.errors.join('\n       ') : ''}`); };
export async function pool(jobs, n, f) { const q = [...jobs]; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await f(q.shift()); })); }
export const groups = (order, n, w) => { const G = Array.from({ length: n }, () => ({ w: 0, ids: [] })); for (const id of order) { const g = G.reduce((a, b) => b.w < a.w ? b : a); g.ids.push(id); g.w += w(id); } return G.map(g => g.ids); };
export const wrapped = () => { try { return readFileSync(`/proc/${process.ppid}/cmdline`, 'utf8').includes('slot.sh'); } catch { return false; } };
export function child(script, args, onLine) { return new Promise(res => { const c = spawn(root + 'tools/slot.sh', ['node', script, ...args], { stdio: ['ignore', 'pipe', 'inherit'] }); let b = ''; c.stdout.on('data', d => { b += d; let k; while ((k = b.indexOf('\n')) >= 0) { onLine(b.slice(0, k)); b = b.slice(k + 1); } }); c.on('close', res); }); }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), opt = { file: 'index.html', par: 3 }, ids = []; let doBuild = false, kid = false;
  for (let i = 0; i < A.length; i++) { const a = A[i]; if (a === '--build') doBuild = true; else if (a === '--child') kid = true; else if (a === '--file') opt.file = A[++i]; else if (a === '--par') opt.par = +A[++i]; else if (TESTS[a]) ids.push(+a); else { console.error('知らない引数: ' + a + `（番号は 1〜${Object.keys(TESTS).length}）`); process.exit(2); } }
  const run = ids.length ? ids : Object.keys(TESTS).map(Number);
  if (kid) { for (const id of run) console.log('@' + JSON.stringify(await one(id, opt))); process.exit(0); }
  if (doBuild) { const b = build(); for (const w of b.warn) console.log('注意: ' + w); console.log(`index.html を作り直した（${(b.bytes / 1024).toFixed(0)}KB）`); }
  if (!existsSync(root + opt.file)) { console.error(`${opt.file} がない。先に node build.mjs`); process.exit(2); }
  const newest = Math.max(...['src', 'src/scenes'].flatMap(d => readdirSync(root + d).map(f => statSync(`${root}${d}/${f}`).mtimeMs))); if (opt.file === 'index.html' && newest > statSync(root + 'index.html').mtimeMs) console.log('注意: src が index.html より新しい（--build で作り直せる）');
  const t0 = Date.now(), got = [], W = { 6: 4.5, 10: 3, 7: 2.5, 14: 2.2, 9: 2 }, order = [...run].sort((a, b) => (W[b] || 1) - (W[a] || 1)); // 長い検査から始める
  if (wrapped()) await pool(order, Math.min(2, opt.par), async id => { const r = await one(id, opt); got.push(r); show(r); });
  else { // 重さが釣り合うように組分けし、1組につき順番待ちは1回だけ
    const n = Math.min(3, opt.par, order.length), T = groups(order, n, id => W[id] || 1.6);
    await Promise.all(T.map(async ids => { const left = new Set(ids); await child(fileURLToPath(import.meta.url), ['--child', '--file', opt.file, ...ids.map(String)], l => { if (l[0] !== '@') return console.log(l); const r = JSON.parse(l.slice(1)); left.delete(r.id); got.push(r); show(r); }); for (const id of left) { const r = { id, name: TESTS[id][0], pass: false, detail: {}, why: '検査が途中で落ちた', ms: 0 }; got.push(r); show(r); } }));
  }
  const sec = +((Date.now() - t0) / 1000).toFixed(1), ok = got.filter(r => r.pass).length;
  if (opt.file === 'index.html') { let old = []; try { old = JSON.parse(readFileSync(OUT, 'utf8')).checks; } catch {} const m = new Map(old.filter(r => TESTS[r.id]).map(r => [r.id, r])); const at = new Date().toISOString(); for (const r of got) m.set(r.id, { ...r, at }); const checks = [...m.values()].sort((a, b) => a.id - b.id); writeFileSync(OUT, JSON.stringify({ what: '実際の index.html を指の入力だけで遊んだ検査', env: 'headless Chromium（SwiftShader）。時間は step で進め、9〜11 は実時間の描画も通す', pass: checks.filter(r => r.pass).length, total: Object.keys(TESTS).length, checks }, null, 1) + '\n'); }
  console.log(`\n${ok}/${got.length} PASS  ${sec}秒`); process.exit(ok === got.length ? 0 : 1);
}
