// 長時間プレイと資源のもれ。 node core/resource.mjs --game m09 [--minutes 30] [--parts size,slow,hide,long] [--players ace,trace] [--out results/resource-m09.json]
//  size … 画面の大きさを何度も変える（iPad の回転・分割表示）。作った物を捨てているか
//  slow … わざとコマ落ちさせ、解像度の自動調整を働かせる。作った物を捨てているか
//  hide … ほかのアプリとの行き来をくり返す。タイマーや登録が積もらないか
//  long … 長く遊ぶ。入れ物の大きさ・登録・記憶の量・1コマの計算・約束を、1分ごとに調べる（10分ごとに途中経過を書き出す）
// 終了コード： 0 = 合格 ／ 1 = 破綻あり ／ 2 = 道具の側の問題
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from './run.mjs';

// ───────── ページ側：数える係（ゲームより先に差し込む。ゲームのファイルは書き換えない） ─────────
const PAGE = () => {
  const K = window.__K, before = new Set(Object.getOwnPropertyNames(window));
  // 呼び出し元の名前と行（この係と土台は飛ばす）
  const where = (deep = 2) => { const L = (new Error().stack || '').split('\n').slice(1).filter(s => /https?:\/\/[^)]*:\d+:\d+/.test(s) && !/evaluate/.test(s)); return L.slice(0, deep).map(s => { const m = s.match(/at (?:(?:new |async )?([^\s(]+) \()?(?:https?:\/\/[^/]+\/)?([^\s()]*?):(\d+):\d+/); return m ? `${m[1] || '（名なし）'} ${m[2]}:${m[3]}` : s.trim(); }).join(' ← ') || '（不明）'; };

  // ── WebGL の入れ物：作った数・捨てた数・残っている数と、おおよその大きさ ──
  const KIND = ['Texture', 'Framebuffer', 'Renderbuffer', 'Buffer', 'VertexArray', 'Program', 'Shader', 'Sampler', 'Query', 'TransformFeedback'], live = new Map(), made = {}, timeLike = { on: false, now: null }, shaders = { mediump: 0, all: 0 };
  const BPP = { 0x8229: 1, 0x822B: 2, 0x822F: 4, 0x822D: 2, 0x881A: 8, 0x8814: 16, 0x8C3A: 4, 0x8058: 4, 0x8C43: 4, 0x81A5: 2, 0x81A6: 4, 0x88F0: 4, 0x8CAC: 4, 0x1908: 4, 0x1907: 3, 0x8051: 3, 0x881B: 6, 0x8230: 8, 0x822E: 4 }, bpp = f => BPP[f] || 4;
  const watchGL = gl => {
    const proto = Object.getPrototypeOf(gl), bound = {}; let unit = 0; const cube = t => t >= 0x8515 && t <= 0x851A ? 0x8513 : t, here = t => live.get(bound[t === 'rb' || t === 'b' + 0 ? t : unit + ':' + cube(t)]), size = (e, key, b) => { if (e) { e.parts[key] = b; e.bytes = Object.values(e.parts).reduce((a, c) => a + c, 0); } };
    for (const k of KIND) if (proto['create' + k]) {
      const make = gl['create' + k].bind(gl), kill = proto['delete' + k]; // 描画を止めているときも、作った物は本当に捨てる
      gl['create' + k] = (...a) => { const o = make(...a); if (o) { live.set(o, { kind: k, at: where(3), parts: {}, bytes: 0 }); made[k] = (made[k] || 0) + 1; } return o; }; gl['delete' + k] = o => { live.delete(o); return kill.call(gl, o); };
    }
    const hook = (name, f) => { const g = gl[name]; if (!g) return; const old = g.bind(gl); gl[name] = (...a) => { try { f(...a); } catch (_) { } return old(...a); }; };
    hook('activeTexture', u => { unit = u - 0x84C0; }); hook('bindTexture', (t, o) => { bound[unit + ':' + t] = o; }); hook('bindRenderbuffer', (t, o) => { bound.rb = o; }); const buf = {}; hook('bindBuffer', (t, o) => { buf[t] = o; }); hook('bindBufferBase', (t, i, o) => { buf[t] = o; });
    hook('texImage2D', (t, lv, f, w, h, ...r) => { if (r.length >= 3) size(here(t), t + '/' + lv, w * h * bpp(f)); else { const s = r[0] || h; size(here(t), t + '/' + lv, (s && s.width || 0) * (s && s.height || 0) * 4); } }); hook('texImage3D', (t, lv, f, w, h, d) => size(here(t), t + '/' + lv, w * h * d * bpp(f)));
    hook('texStorage2D', (t, n, f, w, h) => size(here(t), 's', w * h * bpp(f) * (t === 0x8513 ? 6 : 1) * (n > 1 ? 4 / 3 : 1))); hook('texStorage3D', (t, n, f, w, h, d) => size(here(t), 's', w * h * d * bpp(f) * (n > 1 ? 4 / 3 : 1)));
    hook('renderbufferStorage', (t, f, w, h) => size(here('rb'), 's', w * h * bpp(f))); hook('renderbufferStorageMultisample', (t, n, f, w, h) => size(here('rb'), 's', w * h * bpp(f) * Math.max(1, n))); hook('bufferData', (t, d) => size(live.get(buf[t]), 'd', typeof d === 'number' ? d : d && d.byteLength || 0));
    hook('shaderSource', (s, t) => { shaders.all++; if (/precision\s+(mediump|lowp)\s+float/.test(t)) shaders.mediump++; });
    // 絵の計算へ渡している数のうち、毎コマ同じだけ増える物（＝時刻）をさがす
    const rec = (k, v) => { if (timeLike.on && typeof v === 'number') timeLike.now.set(k, v); }; let nth = 0; timeLike.begin = () => { nth = 0; timeLike.now = new Map(); };
    for (const n of [1, 2, 3, 4]) { hook(`uniform${n}f`, (l, ...v) => { if (timeLike.on) { nth++; v.forEach((x, i) => rec(`単独${nth}.${i}`, x)); } }); hook(`uniform${n}fv`, (l, v) => { if (timeLike.on) { nth++; if (v.length <= 16) for (let i = 0; i < v.length; i++) rec(`単独${nth}.${i}`, v[i]); } }); }
    hook('bufferSubData', (t, off, d) => { if (timeLike.on && t === 0x8A11 && d.length) for (let i = 0; i < d.length; i++) rec(`まとめ[${off / 4 + i}]`, d[i]); });
  };
  const done = new WeakSet(), getContext = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { const gl = getContext.apply(this, a); if (gl && /webgl/.test(a[0]) && !done.has(gl)) { done.add(gl); watchGL(gl); } return gl; };
  const glNow = () => { const n = {}, at = {}; let bytes = 0; for (const e of live.values()) { n[e.kind] = (n[e.kind] || 0) + 1; bytes += e.bytes; const k = e.kind + ' | ' + e.at; at[k] = (at[k] || 0) + 1; } return { n, at, made: Object.assign({}, made), MB: +(bytes / 1048576).toFixed(2) }; };

  // ── イベントの登録：どこで何を登録したか（総数はブラウザの数え方を使い、これは場所の手がかり） ──
  const L = {}, add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (type, ...a) { const k = `${type} | ${where(1)}`; L[k] = (L[k] || 0) + 1; return add.call(this, type, ...a); };

  // ── 大きくなった入れ物を、どこに隠れていても見つける（100個をこえるたびに場所を控える） ──
  const hidden = new Map(), named = new WeakSet(), mark = o => { if (named.has(o)) return; const k = where(2); if (/（不明）/.test(k)) return; named.add(o); const L = (hidden.get(k) || []).filter(r => r.deref()); L.push(new WeakRef(o)); if (L.length > 6) L.splice(1, 1); hidden.set(k, L); }; // 同じ場所で作られる使い捨ての物が多いので、最初の1つと新しい5つだけ覚える
  const push = Array.prototype.push; Array.prototype.push = function (...a) { const n = push.apply(this, a); if (n >= 128 && Math.clz32(n) !== Math.clz32(n - a.length)) mark(this); return n; };
  for (const [C, m] of [[Map, 'set'], [Set, 'add']]) { const f = C.prototype[m]; C.prototype[m] = function (...a) { const n0 = this.size, r = f.apply(this, a), n = this.size; if (n > n0 && n >= 128 && (n & n - 1) === 0 && this !== live) mark(this); return r; }; }

  // ── 状態をたどる：名前のついた入れ物ぜんぶの大きさ ──
  const MINE = /^__(K|OPS|ADAPTER|HANDS|PLAY|RES|CFG|RUN)$/; let names = null;
  async function findNames() { // ゲームの一番外側で宣言された名前を、ソースの単語を1つずつ試して見つける（ゲームに依存しない）
    let src = ''; for (const s of document.scripts) if (!/module|json|x-shader/.test(s.type)) src += s.src ? await fetch(s.src).then(r => r.text(), () => '') : s.textContent; names = [];
    for (const id of new Set(src.match(/[A-Za-z_$][\w$]*/g) || [])) { if (MINE.test(id) || before.has(id)) continue; try { const v = (0, eval)(id); if (v && typeof v === 'object' && !(v instanceof Node) && v !== window) names.push(id); } catch (_) { } }
    for (const id of Object.getOwnPropertyNames(window)) if (!before.has(id) && !MINE.test(id) && !names.includes(id)) names.push(id); return names;
  }
  function sizes() {
    const out = {}, seen = new Set(), Q = [], A = window.__ADAPTER; let n = 0; const put = (p, v) => { out[p] = (out[p] || 0) + v; };
    for (const id of names) { try { Q.push([(0, eval)(id), id, 0]); } catch (_) { } } if (A.roots) for (const [k, v] of Object.entries(A.roots())) Q.push([v, k, 0]);
    for (let q = 0; q < Q.length && n < 150000; q++) {
      const [o, p, d] = Q[q]; n++; if (typeof o === 'string') { if (o.length > 200) put(p + '（文字）', o.length); continue; } if (!o || typeof o !== 'object' || seen.has(o)) continue; seen.add(o); if (o === K || o === window || ArrayBuffer.isView(o)) continue; const t = Object.prototype.toString.call(o);
      const kids = (L, q) => { if (d > 7) return; const N = L.length; for (let i = 0; i < N; i++) { if (N > 600 && i === 300) i = N - 300; const v = L[i]; if (v && (typeof v === 'object' || typeof v === 'string')) Q.push([v, q, d + 1]); else if (i === 0 && typeof v === 'number') return; } };
      if (Array.isArray(o)) { put(p, o.length); kids(o, p + '[]'); } else if (t === '[object Map]') { put(p, o.size); kids([...o.values()], p + '{}'); } else if (t === '[object Set]') { put(p, o.size); kids([...o], p + '{}'); }
      else if (t === '[object Object]') { const ks = Object.keys(o), many = ks.length > 64; if (many) put(p + '（項目）', ks.length); if (d <= 7) for (const k of ks) { let v; try { v = o[k]; } catch (_) { continue; } if (v && (typeof v === 'object' || typeof v === 'string')) Q.push([v, many ? p + '{}' : p + '.' + k, d + 1]); } }
    }
    for (const [k, L] of hidden) for (const r of L) { const o = r.deref(); if (!o || seen.has(o) || o === K.clk.raf || o === K.clk.timers) continue; const v = o.length === undefined ? o.size : o.length, p = '隠れた入れ物（' + k + '）'; if (v >= 128) out[p] = Math.max(out[p] || 0, v); } return out;
  }
  const reg = () => { const T = K.clk.timers, rep = T.filter(t => t.rep), what = {}; for (const t of rep) { const k = String(t.f).replace(/\s+/g, ' ').slice(0, 60); what[k] = (what[k] || 0) + 1; } return { timers: T.length, repeats: rep.length, frames: K.clk.raf.length, what, listeners: Object.assign({}, L) }; };
  // 時刻のような数：30コマのあいだ、毎コマ同じだけ増えた値。32ビット（16ビット）の数で表したときの粗さを、1コマの増えかたとくらべる
  async function clockish(step) { timeLike.on = true; const S = []; for (let i = 0; i < 31; i++) { if (timeLike.begin) timeLike.begin(); await step(); if (timeLike.now) S.push(timeLike.now); } timeLike.on = false; const out = {}; if (S.length < 31) return out; for (const k of S[0].keys()) { const v = S.map(m => m.get(k)); if (v.some(x => x === undefined)) continue; const d = v.slice(1).map((x, i) => x - v[i]), m = (v[30] - v[0]) / 30; if (m > 1e-4 && d.every(x => x > 0 && Math.abs(x - m) < m * .5 + Math.abs(v[30]) * 1e-6)) { const ulp = b => Math.pow(2, Math.floor(Math.log2(v[30])) - b); out[k] = { value: +v[30].toFixed(3), step: +m.toFixed(5), rough32: +(ulp(23) / m).toFixed(4), rough16: +(ulp(10) / m).toFixed(3) }; } } return out; }
  window.__RES = { gl: glNow, reg, sizes, findNames, clockish, shaders, where, names: () => names };
};

// ───────── 判定 ─────────
// 増え続けているか：3つに分けて、後ろの区間ほど必ず大きく、後半でもまだ伸びている（途中で頭打ちになった物は数えない）
export function grows(v, least = 16) { const n = v.length, k = Math.floor(n / 3); if (n < 6) return false; const A = v.slice(0, k), B = v.slice(k, n - k), C = v.slice(-k), min = a => Math.min(...a), max = a => Math.max(...a), total = v[n - 1] - v[0], late = v[n - 1] - v[n >> 1]; return total >= least && min(B) >= max(A) && min(C) >= max(B) && late >= total * .25; }
// くり返しのたびに増えるか：はじめの1回（遅れて作る物がある）を除き、毎回増えている
export const climbs = v => { const w = v.slice(1); return w.length >= 3 && w.every((x, i) => !i || x > w[i - 1]); };
const JA = { Texture: '画像（texture）', Framebuffer: '描く先（framebuffer）', Renderbuffer: '描く先の下地（renderbuffer）', Buffer: '点の置き場（buffer）', VertexArray: '点の並べ方（VAO）', Program: '描き方（program）', Shader: '描き方の部品（shader）', Sampler: 'sampler', Query: 'query', TransformFeedback: 'transformFeedback' };
function glLeaks(S, times, what) { // S … くり返しごとの記録
  const out = []; for (const k of Object.keys(S[S.length - 1].n)) { const v = S.map(s => s.n[k] || 0); if (!climbs(v)) continue; const a = S[1].at, b = S[S.length - 1].at, from = Object.keys(b).filter(q => q.startsWith(k + ' |')).map(q => [q.split(' | ')[1], b[q] - (a[q] || 0)]).filter(q => q[1] > 0).sort((x, y) => y[1] - x[1])[0], per = (v[v.length - 1] - v[1]) / (v.length - 2) / times; out.push({ id: `捨て忘れ: ${JA[k] || k}`, src: 'resource', detail: `${what}たびに ${+per.toFixed(2)} 個ずつ残る（${v.join(' → ')}）。作った場所: ${from ? from[0] : '不明'}` }); }
  const mb = S.map(s => s.MB); if (out.length && climbs(mb)) out[0].detail += `。画像と描く先の合計 約${mb[1]}MB → ${mb[mb.length - 1]}MB`; return out;
}
function regLeaks(S, what) { // S … 登録の数の記録
  const out = [], first = S[1] || S[0], last = S[S.length - 1], hint = (a, b) => { const q = Object.keys(b).map(k => [k, b[k] - (a[k] || 0)]).filter(q => q[1] > 0).sort((x, y) => y[1] - x[1])[0]; return q ? `「${q[0]}」が ${q[1]} 件ふえた` : ''; };
  for (const [k, ja, w] of [['repeats', 'くり返しタイマー', 'what'], ['timers', 'タイマー', 'what'], ['frames', '次のコマの予約', null], ['listenersAll', 'イベントの登録', 'listeners']]) { const v = S.map(s => s[k]); if (k === 'timers' && out.length) continue; if (climbs(v) || S.length >= 6 && grows(v, k === 'listenersAll' ? 8 : 4) || k === 'frames' && Math.min(...v.slice(-3)) > v[0]) out.push({ id: `積もり続ける: ${ja}`, src: 'resource', detail: `${what} ${v[0]} → ${v[v.length >> 1]} → ${v[v.length - 1]}。${w ? hint(first[w], last[w]) : ''}` }); } return out;
}

// ───────── 動かす側 ─────────
const OPS = join(ROOT, 'core/ops.js'), HANDS = join(ROOT, 'core/hands.js');
async function start(game, opt, seed = 5, more = {}) {
  const play = join(game.dir, 'play.js'), o = await openGame(game, Object.assign({ cfg: Object.assign({ seed }, more), inject: [`(${PAGE})();`, OPS, HANDS, ...(existsSync(play) ? [play] : [])] }, opt.open)); const cdp = await o.ctx.newCDPSession(o.page); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const ok = await o.page.evaluate(async () => { const ok = await window.__K.boot(); if (ok) { await window.__RES.findNames(); window.__K.T.phase = '長時間'; window.__W = window.__OPS.watcher(); } return ok; });
  const metric = async gc => { if (gc) await cdp.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(q => [q.name, q.value])); return { cpu: m.ThreadTime * 1000, heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(3), listenersAll: m.JSEventListeners, nodes: m.Nodes }; };
  const see = async gc => { const m = await metric(gc), r = await o.page.evaluate(() => ({ gl: window.__RES.gl(), reg: window.__RES.reg() })); return Object.assign(m, r, { reg: Object.assign(r.reg, { listenersAll: m.listenersAll }) }); };
  const end = async () => { const r = await o.page.evaluate(() => ({ errors: window.__K.T.errors, found: window.__W ? window.__W.found : [], max: window.__W ? window.__W.max : {}, state: window.__ADAPTER.state(), names: window.__RES.names() })).catch(e => ({ errors: [], found: [], lost: String(e).slice(0, 200) })); await o.close(); const seen = new Set(); r.bad = [...(ok ? [] : [{ id: '起動しない', detail: '制限時間内に準備が終わらない' }]), ...(r.lost ? [{ id: '途中で読みとれなくなった', detail: r.lost }] : []), ...r.errors.map(e => ({ id: `${e.kind}（${e.phase}の段階）`, detail: `${e.msg.split('\n').slice(0, 2).join(' | ')}（${(e.frame / 3600).toFixed(1)}分から ${e.n} 回）` })), ...o.net.map(d => ({ id: '通信', detail: d })), ...o.crash.filter(c => !/pageerror/.test(c)).map(d => ({ id: '停止', detail: d })), ...r.found].filter(b => !seen.has(b.id) && seen.add(b.id)).map(b => Object.assign({ src: 'watch' }, b)); return r; };
  return { o, ok, cdp, metric, see, end };
}

// 画面の大きさ：1巡4回 × 6巡。毎巡、もとの大きさにもどした所で数える
const TURN = [[834, 1194], [590, 834], [375, 834], [1194, 834]];
async function turns(p, rounds) { const S = [await p.see(true)]; for (let r = 0; r < rounds; r++) { for (const [width, height] of TURN) { await p.o.page.setViewportSize({ width, height }); await p.o.page.evaluate(async () => { window.dispatchEvent(new Event('orientationchange')); await window.__OPS.play([{ wait: .15 }], { watch: window.__W }); }); } S.push(await p.see(true)); } return S; }
async function size(game, S, opt) {
  const p = await start(game, opt, 5, { gl: opt.gl || 'off' }), R = p.ok ? await turns(p, opt.rounds || 6) : [], e = await p.end(), bad = [...e.bad, ...(p.ok ? [...glLeaks(R.map(r => r.gl), TURN.length, '画面の大きさを変える'), ...regLeaks(R.map(r => r.reg), '画面を変えるあいだに')] : [])];
  return { name: `画面の大きさを ${TURN.length * (opt.rounds || 6)} 回変える`, bad, info: { 残っている数: R.map(r => r.gl.n), 作った数: R.length && R[R.length - 1].gl.made, MB: R.map(r => r.gl.MB), 登録: R.map(r => [r.reg.timers, r.reg.frames, r.reg.listenersAll]), 記憶MB: R.map(r => r.heapMB) } };
}
// 解像度の自動調整：1コマに 10ミリ秒ずつ余分にかかったことにする（約37コマ/秒）
async function slow(game, S, opt) {
  const p = await start(game, opt), R = []; if (p.ok) { R.push(await p.see(true)); for (let i = 0; i < 10; i++) { await p.o.page.evaluate(async () => { const K = window.__K; for (let f = 0; f < 150; f++) { K.clk.now += 10; await K.frame(); if (f % 6 === 0) window.__W.look(f % 60 === 0); } }); R.push(await p.see(true)); } } const e = await p.end();
  const G = R.map(r => r.gl), sum = g => Object.values(g.made).reduce((a, b) => a + b, 0), redo = G.map((g, i) => i && sum(g) > sum(G[i - 1]) ? 1 : 0), only = G.filter((g, i) => !i || redo[i]), n = only.length - 1; // 作り直しがあった所だけをくらべる
  const bad = [...e.bad, ...(n >= 2 ? glLeaks([only[0], ...only], 1, 'コマ落ちの区間（解像度が下がった所）が進む') : []), ...(p.ok ? regLeaks(R.map(r => r.reg), 'コマ落ちのあいだに') : [])];
  return { name: 'コマ落ちさせて、解像度の自動調整を働かせる', bad, info: { 作り直した区間: n, 残っている数: G.map(g => g.n), MB: G.map(g => g.MB), 自動調整: n > 0 ? 'あり' : '見られない（この検査は空振り）' } };
}
// ほかのアプリとの行き来を20回
async function hide(game, S, opt) {
  const p = await start(game, opt), R = []; if (p.ok) { R.push(await p.see(true)); for (let i = 0; i < 10; i++) { await p.o.page.evaluate(async i => { for (let k = 0; k < 2; k++) { window.dispatchEvent(new Event('blur')); window.__OPS.hideFor(k ? 60 : 1.5); window.dispatchEvent(new Event('focus')); await window.__OPS.play([{ tap: [.5, .4] }, { wait: 1 }], { watch: window.__W, seed: i + 1 }); } }, i); R.push(await p.see(true)); } } const e = await p.end();
  return { name: 'ほかのアプリとの行き来を20回', bad: [...e.bad, ...(p.ok ? [...glLeaks(R.map(r => r.gl), 2, 'もどってくる'), ...regLeaks(R.map(r => r.reg), '行き来のあいだに')] : [])], info: { 登録: R.map(r => [r.reg.timers, r.reg.frames, r.reg.listenersAll]), 記憶MB: R.map(r => r.heapMB) } };
}
// 長く遊ぶ
const PLAYERS = { ace: '目的に向かって休まず遊ぶ', trace: '画面じゅうをなぞる・連打する・さわる' };
const TRACE = [{ drag: [[.1, .3], [.9, .25], [.2, .5], [.8, .15]], sec: 2.5 }, { mash: 8, sec: 2 }, { together: [[{ drag: ['sky', [.7, .2], [.2, .4]], sec: 1.5 }], [{ wait: .3 }, { drag: [[.6, .5], [.3, .2]], sec: 1 }]] }, { wait: 1 }];
async function long(game, S, opt, who) {
  const min = opt.minutes || 30, p = await start(game, opt, opt.seed || 5), T = [], name = `${min}分遊ぶ（${PLAYERS[who] || who}）`; let clock = {}, after = null, turn = [], reply = null; if (!p.ok) { const e = await p.end(); return { name, bad: e.bad, info: {} }; }
  await p.o.page.evaluate(({ who, ops }) => { const K = window.__K, O = window.__OPS, H = window.__HANDS, rnd = K.mulberry(who === 'ace' ? 41 : 43); window.__RUN = { g: H && window.__PLAY && who !== 'trace' ? H.make(who, window.__PLAY, rnd, null) : (function* () { for (;;) yield* O.seq(ops, 1, rnd); })(), async go(n) { const w = window.__W, c = []; let t = K.real.now(); for (let f = 0; f < n; f++) { this.g.next(); await K.frame(); if (f % 6 === 0) w.look(f % 60 === 0); if (f % 60 === 59) { const q = K.real.now(); c.push((q - t) / 60); t = q; } if (f % 900 === 899) { await K.rest(); t = K.real.now(); } } c.sort((a, b) => a - b); return c[c.length / 5 | 0] || 0; } }; }, { who, ops: S.longOps || TRACE });
  const look = async () => { const m = await p.see(true), r = await p.o.page.evaluate(() => ({ sizes: window.__RES.sizes(), state: window.__ADAPTER.state() })); return Object.assign(m, r); };
  let prev = await p.metric(); for (let m = 1; m <= min; m++) { const ms = await p.o.page.evaluate(() => window.__RUN.go(3600)), now = await p.metric(), s = await look(); s.ms = +ms.toFixed(4); s.cpuMs = +((now.cpu - prev.cpu) / 3600).toFixed(4); T.push(s); prev = await p.metric(); if (m % 10 === 0 && opt.progress) opt.progress(name, m, T); }
  clock = await p.o.page.evaluate(() => window.__RES.clockish(() => window.__RUN.go(1)));
  // 長く遊んだあとの姿で、画面を変え、触って返事があるかを見る
  await p.o.page.evaluate(() => { window.__K.hand.liftAll(); window.__K.T.phase = '長く遊んだあと'; }); turn = await turns(p, 4);
  reply = await p.o.page.evaluate(async ({ things, auto }) => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER, out = {}; if (!A.feedback) return out; const sum = f => Object.keys(f).filter(k => !auto.includes(k)).reduce((s, k) => s + f[k], 0); for (const t of things) { let got = 0, seen = 0; for (let i = 0; i < 6 && !got; i++) { const q = A.find(t, K.mulberry(i + 9)); if (q) { seen++; const a = sum(A.feedback()); K.hand.press(1, q.x, q.y); await K.frame(); await K.frame(); got = sum(A.feedback()) - a; K.hand.lift(1); } for (let f = 0; f < 120; f++) await K.frame(); } out[t] = got > 0 ? 'ある' : seen ? '返事がない' : '見つからない'; } return out; }, { things: S.keyThings || [], auto: S.autoKinds || [] });
  after = await p.o.page.evaluate(() => { let rest = 0; const n = 3600 * 2; return (async () => { for (let f = 0; f < n; f++) { await window.__K.frame(); if (f % 6 === 0) window.__W.look(f % 60 === 0); } return window.__ADAPTER.state(); })(); }); const e = await p.end();
  // 判定
  const bad = [...e.bad], keys = [...new Set(T.flatMap(t => Object.keys(t.sizes)))], big = []; for (const k of keys) { const v = T.map(t => t.sizes[k] || 0); if (grows(v)) big.push([k, v]); } const roots = big.filter(([k]) => !big.some(([q]) => q !== k && (k.startsWith(q + '[]') || k.startsWith(q + '{}')))); // 中身ではなく、入れ物の側を名ざしする
  for (const [k, v] of roots) bad.push({ id: `増え続ける入れ物: ${k}`, src: 'resource', detail: `${v[0]} → ${v[v.length >> 1]} → ${v[v.length - 1]}（1分ごとの記録 ${v.length} 回）` });
  bad.push(...regLeaks(T.map(t => t.reg), '遊んでいるあいだに'), ...glLeaks(turn.map(r => r.gl), TURN.length, '長く遊んだあと、画面の大きさを変える')); for (const k of Object.keys(T[T.length - 1].gl.n)) { const v = T.map(t => t.gl.n[k] || 0); if (grows(v, 6)) { const a = T[0].gl.at, b = T[T.length - 1].gl.at, f = Object.keys(b).filter(q => q.startsWith(k)).sort((x, y) => (b[y] - (a[y] || 0)) - (b[x] - (a[x] || 0)))[0]; bad.push({ id: `捨て忘れ: ${JA[k] || k}`, src: 'resource', detail: `遊んでいるあいだに ${v[0]} → ${v[v.length - 1]} 個。作った場所: ${f.split(' | ')[1]}` }); } }
  const heap = T.map(t => t.heapMB); if (grows(heap, opt.heapMB || 2)) bad.push({ id: '記憶の量が増え続ける', src: 'resource', detail: `片づけのあとでも ${heap[0]}MB → ${heap[heap.length >> 1]}MB → ${heap[heap.length - 1]}MB` });
  const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], k = Math.max(2, Math.floor(T.length / 3)), cost = q => { const v = T.map(t => t[q]), a = mid(v.slice(1, 1 + k)), b = mid(v.slice(k, -k)), c = mid(v.slice(-k)); return { a, b, c, up: T.length >= 6 && c > a * 1.5 && b > a * 1.1 && c > b * 1.1 }; }, c1 = cost('cpuMs'), c2 = cost('ms'); if (c1.up && c2.up) bad.push({ id: '長く遊ぶと重くなる', src: 'resource', detail: `1コマの計算 ${c2.a} → ${c2.b} → ${c2.c} ミリ秒（はじめ・中ごろ・終わりの3分の1の真ん中の値）` });
  for (const [k, v] of Object.entries(clock)) if (v.rough32 > .25) bad.push({ id: '時刻の値が大きくなり、動きが粗くなる', src: 'resource', detail: `絵の計算へ渡す ${k} = ${v.value}。1コマの増え方の ${Math.round(v.rough32 * 100)}% の粗さ` }); for (const [t, v] of Object.entries(reply)) if (v !== 'ある') bad.push({ id: `長く遊んだあと、触っても${v === '見つからない' ? '見つからない' : '返事がない'}: ${t}`, src: 'resource', detail: '6回ためした' });
  const top = {}; for (const k of keys) { const v = T.map(t => t.sizes[k] || 0); if (Math.max(...v) !== Math.min(...v)) top[k] = [v[0], v[v.length >> 1], v[v.length - 1], Math.max(...v)]; }
  return { name, bad, info: { 終わりの状態: T[T.length - 1].state, さらに2分ほうっておいた後: after, 最大: e.max, 入れ物の大きさ: top, 調べた入れ物の数: keys.length, 調べた名前の数: (e.names || []).length, 一コマの計算ms: { はじめ: c2.a, 中ごろ: c2.b, 終わり: c2.c, CPU: [c1.a, c1.b, c1.c] }, 記憶MB: heap, 登録: T.map(t => [t.reg.timers, t.reg.frames, t.reg.listenersAll]), WebGL: [T[0].gl.n, T[T.length - 1].gl.n], 画面を変えた後: turn.map(r => r.gl.n), 時刻の値: clock, 触った返事: reply, 毎分: T.map(t => ({ state: t.state, ms: t.ms, cpuMs: t.cpuMs })) } };
}

export async function resource(game, S, opt = {}) {
  const parts = opt.parts || ['size', 'slow', 'hide', 'long'], F = { size, slow, hide }, jobs = []; for (const p of parts) if (p === 'long') for (const w of opt.players || ['ace', 'trace']) jobs.push(['long', w]); else jobs.push([p]);
  return (await pool(jobs, opt.par || 2, ([p, w]) => p === 'long' ? long(game, S, opt, w) : F[p](game, S, opt))).map((r, i) => r.failed ? { name: jobs[i].join(' '), bad: [{ id: '道具の問題', src: 'tool', detail: r.failed }], info: {} } : r);
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = argv(); let code = 2; try {
    const id = a.game || 'm09', game = await loadGame(id), f = join(game.dir, 'smoke.mjs'), S = existsSync(f) ? await import(pathToFileURL(f)) : {}, out = resolve(ROOT, a.out || `results/resource-${id}.json`), t0 = Date.now(); mkdirSync(dirname(out), { recursive: true });
    const progress = (name, m, T) => { const s = T[T.length - 1]; writeFileSync(out + '.part', JSON.stringify({ name, 分: m, 毎分: T.map(t => t.state) })); process.stderr.write(`  ${name}: ${m}分まで（${Math.round((Date.now() - t0) / 1000)}秒）\n`); };
    const R = await resource(game, S, { minutes: a.minutes && +a.minutes, parts: a.parts && String(a.parts).split(','), players: a.players && String(a.players).split(','), seed: a.seed && +a.seed, gl: a.gl, rounds: a.rounds && +a.rounds, par: a.par ? +a.par : 2, progress }), pass = R.every(r => !r.bad.length);
    writeFileSync(out, JSON.stringify({ game: id, title: game.title, at: new Date().toISOString(), took: Math.round((Date.now() - t0) / 1000), pass, results: R }, null, 1)); console.log(`${pass ? '合格' : '破綻あり'}：${game.title || id}（${Math.round((Date.now() - t0) / 1000)}秒）`); for (const r of R) { console.log(`${r.bad.length ? '×' : '○'} ${r.name}`); for (const b of r.bad) console.log(`    ${b.id} … ${String(b.detail).slice(0, 300)}`); } console.log('記録: ' + out); code = R.some(r => r.bad.some(b => b.src === 'tool')) ? 2 : pass ? 0 : 1;
  } catch (e) { console.error('道具の問題:', e); } await closeBrowser(); process.exit(code);
}
