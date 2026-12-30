// 手ざわりの測定器。バランスの判定（数だけを見る）が見落とす「触ってから、目と耳に返事がとどくまで」と「山場の長さ・中身の変化」を測る。
//  node tools/feelcheck.mjs --v base,lag,mute [--check touch,peak] [--out results/feelcheck-m09.jsonl]
//  --pics フォルダ … 最後のコマの絵（398×278、RGBA の生データ）を残す
//  touch … 同じ種で「触った回」と「触らない回」を1コマずつ描き、2枚の絵の差が出るまでの時間・広さ・場所と、その間に鳴りはじめた音を数える
//  peak  … ストローを連打して山場を3回起こし、実際の秒数と、同じ時点の絵がどれだけ違うかを測る
// 描くのは測るコマだけ（途中のコマは描画命令だけ止める）。時計は仮想なので、混んだ機械でも結果は変わらない。
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from '../core/run.mjs';
import FEEL, { touches, peakPlan } from '../games/m09/feel.mjs';
const OPS = join(ROOT, 'core/ops.js'), VIEW = { width: 398, height: 278 }, W = 132, FRAMES = [2, 4, 6, 9, 12, 16, 20, 24, 28, 31, 33, 36, 40], WARM = 9, SEED = 3;

// ページ側：音の始まりを数える・描画の入り切り・1コマずつの記録
const PROBE = `(() => { const K = window.__K, ctxs = [], snd = []; const Real = window.AudioContext;
  if (Real) { window.AudioContext = window.webkitAudioContext = class extends Real { constructor(o) { super(o); ctxs.push(this); } }; Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { configurable: true, get: () => K.clk.now / 1000 });
    const st = AudioScheduledSourceNode.prototype.start; for (const C of [OscillatorNode, AudioBufferSourceNode, AudioScheduledSourceNode]) { const own = Object.prototype.hasOwnProperty.call(C.prototype, 'start') ? C.prototype.start : null; if (own) C.prototype.start = function (w, ...a) { snd.push([K.T.frames, (w || 0) - K.clk.now / 1000]); return own.call(this, w, ...a); }; } }
  const D = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer'];
  const draw = v => { for (const gl of K.gls) for (const n of D) if (v) delete gl[n]; else gl[n] = () => { }; };
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const shot = async w => { draw(true); await K.frame(); const p = K.pixels(w); draw(false); return b64(p); }; // いまの1コマを描いて読む
  const wake = async () => { for (let i = 0; i < 60 && ctxs.some(c => c.state !== 'running'); i++) { for (const c of ctxs) c.resume().catch(() => { }); await new Promise(r => K.real.setTimeout(r, 50)); } return ctxs.map(c => c.state); };
  window.__FEEL = { snd, draw, shot, wake, b64 }; })();`;

async function open(game, mutate) { return openGame(game, { cfg: { seed: SEED, clock: 'virtual', gl: 'real', audio: 'on' }, viewport: VIEW, mutate, inject: [OPS, PROBE] }); }

async function touchOne(o, T) { // T が null なら、触らない回
  return o.page.evaluate(async ({ T, W, FRAMES, WARM, prime }) => {
      const K = window.__K, O = window.__OPS, P = window.__FEEL; if (!await K.boot()) return { dead: true }; P.draw(false); await O.play([{ wait: .5 }, ...prime]); const audio = await P.wake(); await O.play([{ wait: WARM }]); // はじめに1回触って音を起こす（どの回も同じ）
      const f0 = K.T.frames, rnd = K.mulberry(9), g = T ? O.op(T.op, 1, rnd) : null, px = {}, at = {}; let f = 0; P.snd.length = 0;
      while (f < FRAMES[FRAMES.length - 1]) { if (g) g.next(); f++; const d = [...K.hand.down.values()][0]; if (d) at.last = [d.x, d.y]; at[f] = at.last; if (FRAMES.includes(f)) px[f] = await P.shot(W); else await K.frame(); }
      return { px, at, big: P.b64(K.pixels(innerWidth)), snd: P.snd.filter(s => s[1] < .03).map(s => s[0] - f0), audio, missed: O.missed, errors: K.T.errors };
    }, { T, W, FRAMES, WARM, prime: peakPlan.prime });
}
const dec = s => Buffer.from(s, 'base64'), H = Math.round(W * VIEW.height / VIEW.width);
function compare(ref, got) { // 触った回と触らない回の差
  const rows = []; for (const f of FRAMES) { const a = dec(ref.px[f]), b = dec(got.px[f]), p = got.at[f] || [0, 0], fx = p[0] / VIEW.width * W, fy = p[1] / VIEW.height * H; let n = 0, near = 0, sx = 0, sy = 0, sum = 0; for (let i = 0; i < W * H; i++) { const d = Math.max(Math.abs(a[i * 4] - b[i * 4]), Math.abs(a[i * 4 + 1] - b[i * 4 + 1]), Math.abs(a[i * 4 + 2] - b[i * 4 + 2])); if (d > 10) { const x = i % W, y = i / W | 0; n++; sum += d; sx += x; sy += y; if (Math.hypot(x - fx, y - fy) < W * .07) near++; } } rows.push({ f, area: +(n / (W * H) * 100).toFixed(2), near, dist: n ? +(Math.hypot(sx / n - fx, sy / n - fy) / W * 100).toFixed(1) : null }); }
  const see = rows.find(r => r.area >= .08), seeNear = rows.find(r => r.near >= 6), cr = {}, cg = {}; for (const s of ref.snd) cr[s] = (cr[s] || 0) + 1; for (const s of got.snd) cg[s] = (cg[s] || 0) + 1; let hear = null, extra = 0; for (let f = 1; f <= FRAMES[FRAMES.length - 1]; f++) { const d = (cg[f] || 0) - (cr[f] || 0); if (d > 0) { if (hear === null) hear = f; if (f <= 6) extra += d; } }
  const ms = f => f == null ? null : Math.round(f / 60 * 1000); return { 見えるまで: ms(see && see.f), 指の近くの変化_最後: rows[rows.length - 1].near, 指の近くで見えるまで: ms(seeNear && seeNear.f), 聞こえるまで: ms(hear), はじめの音の数: extra, 変わった広さ: Math.max(...rows.map(r => r.area)), rows };
}
async function peak(game, F) {
  const o = await open(game, F && F.mutate); try {
    const r = await o.page.evaluate(async ({ plan, busy, W }) => { const K = window.__K, O = window.__OPS, P = window.__FEEL, A = window.__ADAPTER; if (!await K.boot()) return { dead: true }; P.draw(false); const rnd = K.mulberry(9), out = [], f0 = K.T.frames; const g = (function* () { for (;;) yield* O.seq(plan, 1, rnd); })(); let on = 0, from = 0; const px = [];
      while (out.length < 3 && K.T.frames - f0 < 400 * 60) { const s = A.state()[busy]; if (s && !on) { on = 1; from = K.T.frames; } if (!s && on) { on = 0; out.push([+((from - f0) / 60).toFixed(1), +((K.T.frames - from) / 60).toFixed(1)]); } if (on) K.hand.lift(1); else g.next(); if (on && K.T.frames - from === 210) px.push(await P.shot(W)); else await K.frame(); if (K.T.frames % 1500 === 0) await K.rest(); } return { out, px, errors: K.T.errors }; }, { plan: peakPlan.ops, busy: peakPlan.busy, W: 48 });
    const h = Math.round(48 * VIEW.height / VIEW.width), diff = (a, b) => { a = dec(a); b = dec(b); let s = 0; for (let i = 0; i < 48 * h; i++) for (let c = 0; c < 3; c++) s += Math.abs(a[i * 4 + c] - b[i * 4 + c]); return +(s / (48 * h * 3)).toFixed(1); };
    return { 山場の始まりと長さ: r.out, 絵のちがい_1と2: r.px[1] ? diff(r.px[0], r.px[1]) : null, 絵のちがい_1と3: r.px[2] ? diff(r.px[0], r.px[2]) : null, errors: r.errors };
  } finally { await o.close(); }
}
const a = argv(), OUT = resolve(ROOT, a.out || 'results/feelcheck-m09.jsonl'), game = await loadGame('m09'), checks = String(a.check || 'touch').split(','), t0 = Date.now();
const names = String(a.v || 'base').split(','), jobs = names.flatMap(v => { const F = FEEL.find(f => f.id === v); if (!F && v !== 'base') throw new Error('知らない版: ' + v); return checks.map(c => ({ v, F, c })); });
const show = (v, name, r) => { const { rows, errors, ...s } = r; console.log(v.padEnd(11), name, JSON.stringify(s), errors && errors.length ? '例外: ' + JSON.stringify(errors[0]).slice(0, 200) : ''); appendFileSync(OUT, JSON.stringify({ v, name, seed: SEED, ...r }) + '\n'); };
await pool(jobs, +(a.par || 2), async j => { try {
  if (j.c === 'peak') return show(j.v, '山場', await peak(game, j.F));
  const o = await open(game, j.F && j.F.mutate); let ref = null; try { for (const T of [null, ...touches]) { if (ref) await o.page.goto('http://game.test/' + game.entry, { waitUntil: 'load' }); const r = await touchOne(o, T); if (r.missed && r.missed.length) console.log(j.v, '見つからない', r.missed); if (a.pics) { mkdirSync(resolve(ROOT, a.pics), { recursive: true }); writeFileSync(join(resolve(ROOT, a.pics), `${j.v}-${T ? touches.indexOf(T) + 1 : 0}.rgba`), dec(r.big)); } if (!T) ref = r; else show(j.v, T.name, Object.assign(compare(ref, r), { errors: r.errors })); } } finally { await o.close(); }
} catch (e) { console.log('失敗', j.v, j.c, String(e).slice(0, 300)); } });
console.log(Math.round((Date.now() - t0) / 1000) + '秒'); await closeBrowser(); process.exit(0);
