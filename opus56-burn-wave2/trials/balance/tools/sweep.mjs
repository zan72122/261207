// 数値を1つずつ振って、遊びの結果がどう動くかを測る（判定はしない）。
//  測る：   node tools/sweep.mjs --game m09 [--minutes 8] [--par 4] [--only lv5,rest] [--seeds 1-4] [--stage 1-4] [--who childA,one] [--batch 4] [--plan]
//           1回終わるごとに results/sweep-<game>.jsonl へ1行書き足す。同じ条件の回は飛ばすので、何度でも続きから動かせる
//  まとめる：node tools/sweep.mjs --game m09 --analyze     → findings/09_sweep/sweep.json と表
// 「動いた」の基準（測る前に決めた）：同じ種・同じ遊び手どうしの、原本との差 d について、|平均| > t(95%, 組の数-1) × 標準誤差。
//   ただし表の数だけ比べるので、まぐれ当たりが20個に1個ほど混じる。|平均| > t(99%) × 標準誤差 のものを「はっきり動いた」とする。
import { appendFileSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, openGame, closeBrowser, argv } from '../core/run.mjs';
import { loadBalance, median, CHILDREN, seedList } from '../core/balance.mjs';
const a = argv(), id = a.game || 'm09', secs = +(a.secs || 180), LOG = join(ROOT, `results/sweep-${id}.jsonl`), OUT = join(ROOT, 'findings/09_sweep');
const { game, B } = await loadBalance(id), P = B.params, INJECT = [join(ROOT, 'core/ops.js'), join(ROOT, 'core/hands.js'), join(game.dir, 'play.js')];
const valuesOf = j => j.param === 'base' ? {} : { [j.param]: j.value };
// 効くはずのない組（コードの読みから）。種1・2 だけ測って、最後の状態が原本と同じことを確かめ、同じなら残りは原本の記録で代える
//   idle は一度も触らないので touched が立たない → birdIdle（|| !touched で常に動く）・birdEvery（4.6 の側だけ通る）・handBlow（触った時だけ）
//   one は 0.25秒ごとに触るので idle が 1 秒をこえない → birdIdle 1以上・birdEvery
const SAME = { m09: [['idle', 'birdIdle', () => true], ['idle', 'birdEvery', () => true], ['idle', 'handBlow', () => true], ['one', 'birdIdle', v => v >= 1], ['one', 'birdEvery', () => true]] }[id] || [];
export const inert = (who, p, v) => SAME.some(([w, q, f]) => w === who && q === p && f(v));
const ORDER = ['lv5', 'rest', 'handBlow', 'autoCap', 'lv4', 'birdIdle', 'birdEvery', 'jarCap'], PS = [...P].sort((x, y) => (ORDER.indexOf(x.id) + 99) % 99 - (ORDER.indexOf(y.id) + 99) % 99);
const key = r => [r.param, r.value, r.who, r.seed, r.secs].join('|'), load = () => existsSync(LOG) ? readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];

function plan() { // 影響の大きい順。段階1 原本、2 両端の値×子ども3人、3 両端×放置・連打、4 中間の値×子ども、5 中間の値×放置・連打。種を外側に回し、途中で止めても数値どうしの回数がそろうようにする
  const seeds = seedList(a.seeds || '1-4'), J = [], add = (stage, param, value, who, seed) => J.push({ stage, param, value, who, seed, secs });
  for (const s of seeds) for (const w of ['idle', 'one', ...CHILDREN]) add(1, 'base', null, w, s);
  const ends = p => p.values.length <= 2 ? p.values : [p.values[0], p.values[p.values.length - 1]], mids = p => p.values.filter(v => !ends(p).includes(v));
  const put = (stage, s, vals, whos) => { for (const p of PS) for (const v of vals(p)) for (const w of whos) { if (inert(w, p.id, v) && (s > 2 || !ends(p).includes(v) || (s === 2) !== (v === ends(p)[1]))) continue; if (p.id === 'jarCap' && (s > 2 || (s === 2) !== (v === ends(p)[1]))) continue; add(stage, p.id, v, w, s); } };
  for (const s of seeds) { put(2, s, ends, CHILDREN); put(3, s, ends, ['idle', 'one']); } for (const s of seeds) { put(4, s, mids, CHILDREN); put(5, s, mids, ['idle', 'one']); } return J;
}
const T95 = [0, 12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.20, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.10, 2.09, 2.09, 2.08, 2.07, 2.07, 2.06], T99 = [0, 63.7, 9.92, 5.84, 4.60, 4.03, 3.71, 3.50, 3.36, 3.25, 3.17, 3.11, 3.05, 3.01, 2.98, 2.95, 2.92, 2.90, 2.88, 2.86, 2.85, 2.83, 2.82, 2.81, 2.80];

if (!a.analyze) {
  const st = seedList(a.stage || '1-5'), only = a.only && String(a.only).split(','), have = new Set(load().map(key));
  const todo = plan().filter(j => st.includes(j.stage) && (!only || only.includes(j.param)) && (a.recheck ? have.has(key(j)) : !have.has(key(j))) && (!a.who || String(a.who).split(',').includes(j.who)));
  const by = {}; for (const j of todo) by[j.stage] = (by[j.stage] || 0) + 1; console.log(`残り ${todo.length} 回`, JSON.stringify(by), `／記録ずみ ${have.size} 回`); if (a.plan) process.exit(0);
  const t0 = Date.now(), limit = +(a.minutes || 8) * 60e3; let n = 0, i = 0, bad = 0; mkdirSync(dirname(LOG), { recursive: true });
  // core/balance.mjs の measure() と同じ開き方・同じ遊び方。違いは、順番待ちに1回並ぶごとに、同じ種の回を --batch 回まとめて測れること（既定は1。2以上は、結果が1回ずつと一致するかをまだ確かめていない）
  const take = () => { const j = todo[i++], L = [j]; while (L.length < +(a.batch || 1) && todo[i] && todo[i].seed === j.seed) L.push(todo[i++]); return L; };
  await Promise.all(Array.from({ length: +(a.par || 3) }, async () => {
    while (i < todo.length && Date.now() - t0 < limit) {
      const L = take(), opt = { cfg: { seed: L[0].seed }, values: valuesOf(L[0]), inject: INJECT }; let o;
      try {
        o = await openGame(game, opt);
        for (let k = 0; k < L.length; k++) {
          const j = L[k], t1 = Date.now(), c0 = o.crash.length; if (k) { opt.values = valuesOf(j); await o.page.goto(o.page.url(), { waitUntil: 'load', timeout: 60e3 }); }
          const r = await o.page.evaluate(q => window.__HANDS.session(q), { who: j.who, seed: j.seed, secs, goal: B.goal, busy: B.busy }); if (r.dead) { bad++; console.log('起動しない', key(j)); continue; }
          const { series, errors, broken, ...q } = r, crash = o.crash.slice(c0);
          const row = { param: j.param, value: j.value, ...q, values: valuesOf(j), secs, errors: errors.length ? errors : undefined, broken: broken.length ? broken : undefined, crash: crash.length ? crash : undefined, ms: Date.now() - t1 }; if (a.out) row.check = true; appendFileSync(a.out || LOG, JSON.stringify(row) + '\n'); n++;
        }
      } catch (e) { bad++; console.log('失敗', key(L[0]), String(e).slice(0, 200)); if (bad > 5) { console.log('失敗が続くので止める'); break; } } finally { if (o) await o.close(); }
    }
  }));
  console.log(`${n} 回測った（失敗 ${bad}） ${((Date.now() - t0) / 1000).toFixed(0)} 秒、残り ${todo.length - n} 回`); await closeBrowser(); process.exit(0);
}

// ── まとめ ──
const rows = load().filter(r => r.secs === secs), at = new Map(rows.map(r => [key(r), r])), base = (w, s) => at.get(['base', null, w, s, secs].join('|')), sameEnd = (x, y) => JSON.stringify([x.end, x.first, x.gaps]) === JSON.stringify([y.end, y.first, y.gaps]);
// 効くはずのない組は、確かめた回がすべて原本と同じだったときだけ、原本の記録で代える
const inertChecks = SAME.map(([w, p]) => { const c = rows.filter(r => r.who === w && r.param === p && inert(w, p, r.value)); return { who: w, param: p, checked: c.length, same: c.filter(r => base(w, r.seed) && sameEnd(r, base(w, r.seed))).length }; });
const okInert = (w, p, v) => inert(w, p, v) && inertChecks.some(c => c.who === w && c.param === p && c.checked > 0 && c.same === c.checked);
const get = (p, v, w, s) => p === 'base' ? base(w, s) : at.get([p, v, w, s, secs].join('|')) || (okInert(w, p, v) ? base(w, s) : undefined);
const born = r => r.end.born - r.start.born, mrg = r => r.end.merges - r.start.merges, avg = q => q.reduce((x, y) => x + y, 0) / q.length;
// 1回ぶんの記録から出す数。i … 同じ設定・同じ種の放置の回
const M = {
  first: { label: '最初の山場までの秒数（来なければ180とする）', f: r => r.first === null ? secs : r.first },
  gap: { label: '山場の間隔の秒数（1回の中の中央値。2回来なければ数えない）', f: r => r.gaps.length ? median(r.gaps) : null },
  climaxes: { label: '180秒の間に来た山場の回数', f: r => r.end.climaxes - r.start.climaxes },
  born: { label: '出た玉の数', f: born },
  vsIdle: { label: '玉の数が、放置の何倍か', f: (r, i) => i ? born(r) / born(i) : null },
  loses: { label: '玉の数で放置に負けた割合', f: (r, i) => i ? +(born(r) < born(i)) : null },
  vsIdleMerges: { label: 'くっついた回数が、放置の何倍か', f: (r, i) => i ? mrg(r) / mrg(i) : null },
  losesMerges: { label: 'くっついた回数で放置に負けた割合', f: (r, i) => i ? +(mrg(r) < mrg(i)) : null },
};
// 種ごとに1つ出る数：連打（one）の有利さ。同じ設定・同じ種の子ども3人の平均とくらべる
const KIDS = (p, v, s) => { const k = CHILDREN.map(w => get(p, v, w, s)); return k.every(Boolean) ? k : null; };
const ONE = {
  oneBorn: { label: '連打の玉の数が、子ども3人の平均の何倍か', f: (o, k) => born(o) / avg(k.map(born)) },
  oneClimax: { label: '連打の山場の回数 引く 子ども3人の平均', f: (o, k) => o.end.climaxes - avg(k.map(r => r.end.climaxes)) },
  oneFirst: { label: '連打の最初の山場 引く 子ども3人の平均（秒。小さいほど連打が早い）', f: (o, k) => M.first.f(o) - avg(k.map(r => M.first.f(r))) },
};
const stat = d => { const n = d.length; if (!n) return null; const m = avg(d), sd = n > 1 ? Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)) : NaN, se = sd / Math.sqrt(n), t = i => T95 && (i === 95 ? T95 : T99)[Math.min(24, n - 1)]; const mark = d.every(x => x === 0) ? '変わらない' : n < 4 ? '組が足りない' : Math.abs(m) > t(99) * se ? 'はっきり動いた' : Math.abs(m) > t(95) * se ? '動いた' : '揺れの範囲'; return { n, d: +m.toFixed(3), se: +se.toFixed(3), lo: +(m - t(95) * se).toFixed(3), hi: +(m + t(95) * se).toFixed(3), mark }; };
const seeds = [...new Set(rows.filter(r => r.param === 'base').map(r => r.seed))].sort((x, y) => x - y), GROUPS = { children: CHILDREN, childA: ['childA'], childB: ['childB'], childC: ['childC'], idle: ['idle'], one: ['one'] };
const val = (p, v, w, s, k) => { const r = get(p, v, w, s); return r ? M[k].f(r, get(p, v, 'idle', s)) : null; };
const slopeOf = q => { const mx = avg(q.map(x => x[0])), my = avg(q.map(x => x[1])), xx = q.reduce((s, x) => s + (x[0] - mx) ** 2, 0); return q.reduce((s, x) => s + (x[0] - mx) * (x[1] - my), 0) / xx; };
const out = { game: id, secs, seeds, runs: rows.length, note: '差はすべて、同じ種・同じ遊び手の原本との差。se は標準誤差、lo〜hi は95%の幅', metrics: Object.fromEntries([...Object.entries(M), ...Object.entries(ONE)].map(([k, m]) => [k, m.label])), inertChecks, bad: rows.filter(r => r.errors || r.broken || r.crash).length, base: {}, params: [] };
for (const [g, W] of Object.entries(GROUPS)) { out.base[g] = {}; for (const k in M) { const L = W.flatMap(w => seeds.map(s => val('base', null, w, s, k))).filter(x => x !== null); out.base[g][k] = L.length ? { n: L.length, mean: +avg(L).toFixed(3), min: +Math.min(...L).toFixed(3), max: +Math.max(...L).toFixed(3) } : null; } }
{ out.base.one ||= {}; for (const k in ONE) { const L = seeds.map(s => { const o = base('one', s), q = KIDS('base', null, s); return o && q ? ONE[k].f(o, q) : null; }).filter(x => x !== null); out.base.one[k] = L.length ? { n: L.length, mean: +avg(L).toFixed(3), min: +Math.min(...L).toFixed(3), max: +Math.max(...L).toFixed(3) } : null; } }
for (const p of PS) {
  const e = { id: p.id, label: p.label, base: p.base, values: [], trend: {} }; out.params.push(e);
  for (const v of p.values) {
    const o = { value: v, runs: rows.filter(r => r.param === p.id && r.value === v).length, changed: rows.filter(r => r.param === p.id && r.value === v && base(r.who, r.seed) && !sameEnd(r, base(r.who, r.seed))).length, d: {}, noClimax: rows.filter(r => r.param === p.id && r.value === v && r.first === null).length }; e.values.push(o);
    for (const [g, W] of Object.entries(GROUPS)) { o.d[g] = {}; for (const k in M) { if (g === 'idle' && /Idle|loses/.test(k)) continue; const D = [], X = []; for (const w of W) for (const s of seeds) { const x = val(p.id, v, w, s, k), y = val('base', null, w, s, k); if (x !== null && y !== null) { D.push(x - y); X.push(x); } } const st = stat(D); if (st) o.d[g][k] = Object.assign({ mean: +avg(X).toFixed(3) }, st); } }
    for (const k in ONE) { const D = [], X = []; for (const s of seeds) { const c = get(p.id, v, 'one', s), q = KIDS(p.id, v, s), c0 = base('one', s), q0 = KIDS('base', null, s); if (c && q && c0 && q0) { const x = ONE[k].f(c, q); X.push(x); D.push(x - ONE[k].f(c0, q0)); } } const st = stat(D); if (st) o.d.one[k] = Object.assign({ mean: +avg(X).toFixed(3) }, st); }
  }
  // 傾き：種と遊び手の組ごとに、原本もふくむ全部の値へ直線を当て、いちばん小さい値からいちばん大きい値まで動かしたときの変化に直す
  const all = [p.base, ...p.values].sort((x, y) => x - y), span = all[all.length - 1] - all[0];
  for (const [g, W] of Object.entries(GROUPS)) { e.trend[g] = {}; for (const k in M) { if (g === 'idle' && /Idle|loses/.test(k)) continue; const D = []; for (const w of W) for (const s of seeds) { const q = all.map(v => [v, v === p.base ? val('base', null, w, s, k) : val(p.id, v, w, s, k)]).filter(x => x[1] !== null); if (q.length >= Math.min(3, all.length)) D.push(slopeOf(q) * span); } const st = stat(D); if (st) e.trend[g][k] = st; } }
  for (const k in ONE) { const D = []; for (const s of seeds) { const q = all.map(v => { const c = v === p.base ? base('one', s) : get(p.id, v, 'one', s), r = v === p.base ? KIDS('base', null, s) : KIDS(p.id, v, s); return c && r ? [v, ONE[k].f(c, r)] : null; }).filter(Boolean); if (q.length >= Math.min(3, all.length)) D.push(slopeOf(q) * span); } const st = stat(D); if (st) e.trend.one[k] = st; }
}
mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'sweep.json'), JSON.stringify(out, null, 1));
const f = (x, n = 1) => x === undefined || x === null ? '—' : (x > 0 ? '+' : '') + x.toFixed(n), MK = { 'はっきり動いた': '◎', '動いた': '○', '揺れの範囲': '・', '変わらない': '＝', '組が足りない': '？' };
const COL = [['children', 'first', 1, '最初の山場(秒)'], ['children', 'gap', 1, '間隔(秒)'], ['children', 'climaxes', 1, '山場の回数'], ['children', 'vsIdle', 2, '放置の何倍'], ['children', 'loses', 2, '放置に負けた割合'], ['one', 'oneBorn', 2, '連打÷子(玉)'], ['one', 'oneClimax', 1, '連打−子(山場)']];
console.log(`${rows.length} 回の記録。異常のあった回 ${out.bad}`); console.log('効くはずのない組の確かめ', JSON.stringify(inertChecks)); console.log('原本', COL.map(([g, k, , l]) => `${l} ${out.base[g][k]?.mean}`).join(' ／ '));
console.log('| 数値 | 値 | 変わった回 | ' + COL.map(c => c[3]).join(' | ') + ' |\n|' + '---|'.repeat(COL.length + 3));
for (const e of out.params) { for (const o of e.values) console.log(`| ${e.id} ${e.base}→ | ${o.value} | ${o.changed}/${o.runs} | ` + COL.map(([g, k, n]) => { const s = o.d[g][k]; return s ? `${MK[s.mark]} ${f(s.d, n)}±${s.se.toFixed(n)}` : '—'; }).join(' | ') + ' |'); console.log(`| ${e.id} | 端から端 | | ` + COL.map(([g, k, n]) => { const s = e.trend[g][k]; return s ? `${MK[s.mark]} ${f(s.d, n)}±${s.se.toFixed(n)}` : '—'; }).join(' | ') + ' |'); }
process.exit(0);
