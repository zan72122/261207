// 意地の悪い操作列の生成器と、探索の実行。
//   node findings/01_monkey/gen.mjs --kinds broad --from 1 --n 20 --sec 110 --out findings/01_monkey/runs-broad.jsonl
//   （途中で止めても、終わった分は残る。もう一度動かすと、続きから）
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { ROOT, loadGame, openGame, closeBrowser, argv } from '../../core/run.mjs';
const HERE = join(ROOT, 'findings/01_monkey'), OPS = join(ROOT, 'core/ops.js'), ENG = join(HERE, 'engine.js');
export const rng = seed => { let s = (seed * 48271 + 11) % 2147483647 || 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r(); return r; };
const SIZES = [[1194, 834], [834, 1194], [590, 834], [375, 834], [844, 390], [390, 844], [1366, 1024], [1194, 715], [1600, 500], [320, 1100], [320, 240]];

// 手ぶりの素。どれも「いつ始めるか」を持つので、1つ抜いても、ほかの手ぶりの時刻はずれない（短くしやすい）
function parts(r) {
  const pick = a => a[r() * a.length | 0], f2 = x => +x.toFixed(2), U = () => [f2(r()), f2(r())], OUT = () => pick([[-.2, f2(r())], [1.2, f2(r())], [f2(r()), -.25], [f2(r()), 1.25], [-.3, -.3], [1.4, 1.3]]);
  const thing = () => pick(['straw', 'bubble', 'bubble:2', 'bubble:3', 'sky', 'jar', 'bird', 'cat', 'lamp', 'flower', { big: 0 }, { big: 1 }, 'heroRaw']), end = () => r() < .14 ? 'cancel' : r() < .06 ? 'lost' : undefined;
  const P = {
    many: t => { const k = 3 + (r() * 3 | 0), same = r() < .35 ? thing() : null; return Array.from({ length: k }, () => ({ t: f2(t + r() * .25), do: pick(['hold', 'tap', 'drag']), at: same || (r() < .75 ? thing() : U()), path: [U(), U()], sec: f2(.2 + r() * 3), times: 1 + (r() * 5 | 0), rest: f2(r()), end: end() })); },
    gather: t => [{ t, do: 'gather', at: { big: 0 }, sec: f2(3 + r() * 14), speed: 8 + (r() * 14 | 0), end: end() }],
    twoGather: t => [{ t, do: 'gather', at: { big: 0 }, sec: f2(5 + r() * 14), speed: 8 + (r() * 14 | 0), end: end() }, { t: f2(t + r()), do: 'gather', at: { big: 1 }, sec: f2(5 + r() * 14), speed: 8 + (r() * 14 | 0), end: end() }],
    clash: t => [{ t, do: 'drag', at: { big: 0 }, path: [U(), { big: 0 }, [.5, .4]], rest: f2(r() * 2), end: end() }, { t: f2(t + .1), do: 'drag', at: { big: 1 }, path: [{ big: 0 }, { big: 0 }, [.5, .4]], rest: f2(r() * 2), end: end() }],
    blow: t => [{ t, do: 'hold', at: 'straw', sec: f2(2 + r() * 12), shake: r() < .3 ? 60 : 0, end: end() }],
    mash: t => { const at = r() < .7 ? thing() : U(), k = 1 + (r() * 5 | 0); return Array.from({ length: k }, (_, i) => ({ t: f2(t + i * .03), do: 'tap', at, times: 6 + (r() * 30 | 0), on: 2 + (r() * 4 | 0), off: 2 + (r() * 6 | 0) })); },
    outside: t => [{ t, do: 'drag', at: r() < .7 ? thing() : U(), path: [OUT(), r() < .5 ? U() : OUT()], rest: f2(r() * 3), speed: 10 + (r() * 50 | 0), end: end() }],
    hide: t => [{ t: f2(t - .4), do: 'hold', at: thing(), sec: 6 }, { t, hide: pick([.05, 1, 20, 300, 3600]) }],
    freeze: t => [{ t, freeze: pick([.05, .1, .3, 2, 30]) }],
    resize: t => { const a = pick(SIZES), o = [{ t, resize: a }]; if (r() < .6) o.push({ t: f2(t + .05 + r() * 1.5), resize: pick(SIZES) }); o.push({ t: f2(t + 2 + r() * 6), resize: [1194, 834] }); return o; },
    reuse: t => { const n = 1 + (r() * 3 | 0); return [{ t, do: 'hold', at: thing(), sec: f2(.3 + r() * 2), reuse: n }, { t: f2(t + 2.2 + r()), do: 'hold', at: thing(), sec: f2(.3 + r()), reuse: n }]; }, // 離してから同じ番号（iOS・Android・マウスで普通に起きる）
    atClimax: t => { const w = pick([.02, 1.5, 6.3, 6.45, 9, 11.35, 11.65, 14.1, 15.2, 18.5]), g = pick(['many', 'gather', 'twoGather', 'mash', 'outside', 'hide', 'resize', 'freeze', 'clash']); return P[g](0).map(o => ({ ...o, when: { climaxT: w }, plus: Math.max(0, o.t), t })); },
    atFuse: t => { const w = pick([0, .5, 1.88, 1.9, 2.55]), g = pick(['many', 'mash', 'blow', 'hide', 'resize', 'freeze']); return P[g](0).map(o => ({ ...o, when: { fuse: w }, plus: Math.max(0, o.t), t })); },
  }; return P;
}
export const MIX = {
  broad: { many: 3, gather: 2, twoGather: 2, clash: 1, blow: 3, mash: 3, outside: 2, hide: .7, freeze: .6, resize: .8, reuse: 1, atClimax: 3, atFuse: .3 }, // 何もねらわず、ぜんぶ混ぜる
  crowd: { blow: 6, mash: 3, many: 2, twoGather: 2, clash: 2, outside: 2, atClimax: 1 },                 // 玉を増やし続けながら合体を連打
  climax: { twoGather: 4, gather: 2, blow: 5, atClimax: 8, clash: 1, mash: 1, resize: .5, hide: .3 },    // 山場の境目ばかり
  fuse: { blow: 8, atFuse: 6, mash: 2, gather: 1, many: 1 },                                             // ビンが300粒になる境目ばかり
  shape: { resize: 6, many: 2, gather: 2, blow: 2, outside: 2, atClimax: 1, hide: 2, freeze: 2, reuse: 2 }, // 画面の大きさ・離脱・止まり
};
export function make(kind, seed, sec) {
  if (kind === 'idle') return { ops: [], used: {} };                  // くらべる相手：何もしない
  if (kind === 'calm') { const r = rng(seed * 77), ops = []; let t = 2; const used = { ふつうの1本指: 1 }; while (t < sec - 6) { const q = r(), sec1 = +(1 + r() * 3).toFixed(2); if (q < .4) { ops.push({ t: +t.toFixed(2), do: 'hold', at: 'straw', sec: sec1 }); t += sec1; } else if (q < .8) { ops.push({ t: +t.toFixed(2), do: 'gather', at: { big: 0 }, sec: sec1 * 2, speed: 8 }); t += sec1 * 2; } else { ops.push({ t: +t.toFixed(2), do: 'tap', at: ['bubble', 'sky', 'bird', 'cat'][r() * 4 | 0], times: 1 + (r() * 3 | 0), on: 5, off: 15 }); t += 1; } t += .3 + r() * 1.5; } return { ops, used }; } // くらべる相手：1本指で、吹く・集める・触るを順番に
  const r = rng(seed * 131 + kind.length * 17), P = parts(r), W = Object.entries(MIX[kind]), sum = W.reduce((s, w) => s + w[1], 0), ops = []; let t = 1 + r() * 2;
  const used = {}; while (t < sec - 4) { let q = r() * sum, k = 0; while ((q -= W[k][1]) > 0 && k < W.length - 1) k++; used[W[k][0]] = (used[W[k][0]] || 0) + 1; ops.push(...P[W[k][0]](+t.toFixed(2)).map(o => JSON.parse(JSON.stringify(o)))); t += .4 + r() * r() * 5; }
  if (kind === 'fuse') ops.push({ t: .5, do: 'tap', at: 'straw', times: 999, on: 3, off: 9 }); return { ops, used };
}
// 1枚のページを読み直して、何回も使う（順番待ちの席を1回とるごとに、数回ぶん進める）。種は window.name で渡し、ページを開き直した場合とまったく同じ状態から始まる
const SEEDER = `if (window.name) { const K = window.__K, s = +window.name; K.cfg.seed = s; Math.random = K.mulberry(s * 7919 + 17); }`;
export function session(game, open = {}, hold = 40e3) {
  let o = null, since = 0; const close = async () => { if (o) { const q = o; o = null; await q.close(); } };
  const run = async ({ ops, sec, seed, stop }) => {
    if (o && Date.now() - since > hold) await close(); if (!o) { o = await openGame(game, Object.assign({ cfg: { seed }, inject: [SEEDER, OPS, ENG] }, open)); since = Date.now(); } else { await o.page.evaluate(s => { window.name = String(s); }, seed); await o.page.reload({ waitUntil: 'load' }); }
    try { const r = await o.page.evaluate(async a => { if (!await window.__K.boot()) return { found: [{ id: '起動しない' }], errors: [] }; const t0 = window.__K.real.now(), q = await window.__M01.trial(a); q.ms = Math.round(window.__K.real.now() - t0); q.errors = window.__K.T.errors; return q; }, { ops, sec, seed, stop });
      r.found = [...r.found, ...r.errors.map(e => ({ id: e.kind, at: +(e.frame / 60).toFixed(2), detail: e.msg.split('\n').slice(0, 3).join(' | ') })), ...o.crash.filter(c => !/pageerror/.test(c)).map(d => ({ id: '停止', detail: d })), ...o.net.map(d => ({ id: '通信', detail: d }))]; delete r.errors; return r; } catch (e) { await close(); throw e; }
  }; return { run, close };
}
export async function trial(game, job, open = {}) { const s = session(game, open); try { return await s.run(job); } finally { await s.close(); } }
// 仕事の一覧を、par 枚のページでこなす
export async function batched(game, jobs, par, fn, open) { let i = 0; await Promise.all(Array.from({ length: Math.min(par, jobs.length) }, async () => { const s = session(game, open); try { while (i < jobs.length) await fn(jobs[i++], s); } finally { await s.close(); } })); }
// 短くする：手ぶりをまとめて捨ててみて、同じ約束がまだ破れるなら捨てたままにする。だめなら捨てる数を半分にして、1つずつまで続ける。
export async function shrink(game, id, { ops, sec, seed }, { max = 150, log = () => { } } = {}) {
  let tries = 0; const from = ops.length, S = session(game), run = async q => { tries++; const r = await S.run({ ops: q, sec, seed, stop: id }); return r.found.find(f => f.id === id) || null; };
  try {
    let best = await run(ops); if (!best) return { id, seed, sec, ops, lost: true, tries }; const cut = b => { sec = Math.min(sec, Math.ceil(b.at + 3)); ops = ops.filter(q => (q.t || 0) < b.at); }; cut(best);
    for (let size = Math.ceil(ops.length / 2); ; size = Math.floor(size / 2)) { if (size < 1) break; let again = true; while (again && tries < max) { again = false; for (let i = 0; i < ops.length && tries < max;) { const q = ops.filter((_, j) => j < i || j >= i + size); if (!q.length) { i += size; continue; } const b = await run(q); if (b) { best = b; ops = q; cut(b); again = size === 1; } else i += size; } log(`${id} 種${seed}: かたまり${size} → のこり${ops.length}手（${tries}回目、${best.at.toFixed(1)}秒）`); if (size > 1) again = false; } }
    const last = await run(ops); return { id, seed, sec, ops, from, tries, at: last && last.at, detail: last && last.detail };
  } finally { await S.close(); }
}
if (process.argv[1] && resolve(process.argv[1]) === join(HERE, 'gen.mjs')) {
  const a = argv(), game = await loadGame('m09'), sec = +a.sec || 110, kinds = String(a.kinds || 'broad').split(','), out = resolve(ROOT, a.out || 'findings/01_monkey/runs.jsonl'), done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => { const j = JSON.parse(l); return j.kind + j.seed; }) : []), until = Date.now() + (+a.limit || 100) * 1000;
  const jobs = []; for (let i = 0; i < (+a.n || 10); i++) for (const kind of kinds) { const seed = (+a.from || 1) + i; if (!done.has(kind + seed)) jobs.push({ kind, seed }); }
  await batched(game, jobs, +a.par || 2, async ({ kind, seed }, S) => { if (Date.now() > until) return; const m = make(kind, seed, sec); let r; try { r = await S.run({ ops: m.ops, sec, seed }); } catch (e) { r = { found: [{ id: '道具の問題', detail: String(e).slice(0, 300) }], count: {}, state: {} }; } appendFileSync(out, JSON.stringify({ kind, seed, sec, ops: m.ops.length, used: m.used, started: r.started, ms: r.ms, found: r.found, count: r.count, state: r.state }) + '\n'); console.log(kind, seed, r.ms + 'ms', r.found.map(f => `${f.id}@${f.at}`).join(' ／ ') || '0件'); });
  await closeBrowser(); process.exit(0);
}
