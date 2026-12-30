// スモークテスト自身の検査：わざと壊した版を1つずつ動かし、どの検査が見つけるかを記録する。
//   node selftest/run.mjs --suite script --mutants all                     … 全部の版に「決められた操作列」を回す
//   node selftest/run.mjs --suite errors,monkey --mutants dead-jar,crash-cat
//   node selftest/run.mjs --suite script --mutants original --tag again --seed0 7   … 原本で鳴らないことを、種を変えて確かめる
//   node selftest/run.mjs --table                                          … 記録から「版 × 検査」の表を作る
// 記録は findings/05_mutants/runs/<版>.json に書き足す。すでに記録のある検査は飛ばす（--force でやり直し）。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { ROOT, loadGame, closeBrowser, pool, argv } from '../core/run.mjs';
import { openGame, loadSmoke } from './session.mjs';
import { mutants, mutateWith, mutateProbe, pick } from './mutants.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), a = argv(), GAME = 'm09', OUT = resolve(a.out || join(HERE, '../findings/05_mutants')), RUNS = join(OUT, 'runs'); mkdirSync(RUNS, { recursive: true });
// 検査ごとの短い設定。smoke() にそのまま渡す。moments … 返事の地図でつかう場面（全6場面のうち）
export const SHORT = { live: { idle: 3000, input: 12000, small: { width: 400, height: 280 } }, script: {}, monkey: { seeds: 4, sec: 40, noShrink: true }, map: { moments: ['庭（25秒）', '夕やけの庭'] }, screens: {}, lost: {}, soak: { minutes: 3 } };
export const ERR = { seeds: 3, idle: 20, input: 40 };

// くらべる相手：「エラーが出たか」だけを見る検査。読み込み → 放置 → でたらめ入力。約束・返事・無反応は見ない
async function errorsOnly(game, open, par) {
  const runs = await pool(Array.from({ length: ERR.seeds }, (_, i) => 1 + i), par, async seed => {
    const o = await openGame(game, Object.assign({ cfg: { seed }, inject: [join(ROOT, 'core/ops.js')] }, open));
    const r = await o.page.evaluate(async ({ seed, idle, input }) => {
      const K = window.__K, O = window.__OPS, A = window.__ADAPTER, stops = []; if (!await K.boot()) return { stops: ['起動しない'] };
      const part = async (name, sec, act) => { K.T.phase = name; for (let left = sec; left > 0; left -= 5) { const t = A.state().t; await act(Math.min(5, left)); if (!(A.state().t > t)) { stops.push(`${name}で時間が進まない`); return; } } };
      let n = 0; const rnd = K.mulberry(seed * 991), any = () => [rnd(), rnd()]; await part('放置', idle, s => O.play([{ wait: s }]));
      await part('でたらめ入力', input, async s => { const end = K.T.frames + s * 60; while (K.T.frames < end) { const q = rnd(); await O.play([q < .4 ? { tap: any() } : q < .65 ? { hold: any(), sec: .3 + rnd() } : q < .9 ? { drag: [any(), any(), any()], sec: .3 + rnd() } : { together: [[{ tap: any() }], [{ drag: [any(), any()], sec: .5 }]] }], { seed: seed * 100 + n++ }); } });
      return { stops, state: A.state() };
    }, { seed, idle: ERR.idle, input: ERR.input }).catch(e => ({ stops: ['停止: ' + String(e).slice(0, 200)] }));
    r.errors = await o.page.evaluate(() => window.__K.T.errors).catch(() => []); r.crash = o.crash; r.net = o.net; await o.close(); return r;
  });
  const found = []; runs.forEach((r, i) => { if (r.failed) found.push({ id: '道具の問題', detail: r.failed, tool: true }); for (const s of r.stops || []) found.push({ id: '停止: ' + s, where: `種${i + 1}` }); for (const e of r.errors || []) found.push({ id: `${e.kind}（${e.phase}）`, where: `種${i + 1}`, detail: e.msg.split('\n').slice(0, 2).join(' | '), n: e.n }); for (const c of r.crash || []) if (!/pageerror/.test(c)) found.push({ id: '停止: ' + c }); }); return { found, states: runs.map(r => r.state) };
}

const cut = s => String(s == null ? '' : s).slice(0, 260), file = id => join(RUNS, id + '.json'), load = id => existsSync(file(id)) ? JSON.parse(readFileSync(file(id), 'utf8')) : { id, suites: {} };
const save = (id, name, rec) => { const r = load(id); r.suites[name] = rec; writeFileSync(file(id), JSON.stringify(r, null, 1)); };
// 目印の記録から、その版の動きが変わる場面の一覧を返す。null = 決められない（必ず動かす）
const reached = (m, suite) => { if (m.only) return m.only.includes(suite) ? null : []; if (m.always || suite === 'live' || suite === 'lost') return null; const b = load('original').suites[suite]; if (!b || !b.probes) return null; return b.probes[m.id] || []; };
let smoke = null; async function one(id, suite, tag) {
  const m = mutants.find(q => q.id === id), open = m ? { mutate: mutateWith(m) } : { mutate: mutateProbe }, name = suite + (tag ? '@' + tag : ''); if (!m && id !== 'original') throw new Error('知らない版: ' + id); if (load(id).suites[name] && !a.force && !a.add) return; const t0 = Date.now(), par = +a.par || 4, off = +a.seed0 || 0; let rec;
  const game = await loadGame(GAME), hit = m ? reached(m, suite) : null; // 原本で目印を通らなかった操作列は、結果が原本と同じに決まっているので動かさない
  if (hit && !hit.length) { save(id, name, { skip: '壊した場所を通らない（結果は原本と同じ）', found: [] }); console.log(`${id} / ${name}: 通らない`); return; }
  if (suite === 'errors') rec = await errorsOnly(game, open, par);
  else {
    const src = await import(pathToFileURL(join(game.dir, 'smoke.mjs'))), S = Object.assign({}, src), set = Object.assign({}, SHORT[suite]); let ran = null, total = 0;
    if (set.moments) { S.moments = src.moments.filter(q => (a.moments ? String(a.moments).split('|') : set.moments).some(w => q.name.includes(w))); delete set.moments; }
    if (suite === 'script') { S.cases = hit ? src.cases.filter(c => hit.includes(c.name)) : src.cases; total = S.cases.length; if (m && a.cases) S.cases = S.cases.filter(c => String(a.cases).split('|').some(q => c.name.includes(q))); if (m && a.pick) S.cases = S.cases.filter(c => (pick[id] || '｜無し').split('|').some(q => c.name.includes(q))); const done = m && a.add && load(id).suites.script; if (done && done.ran) S.cases = S.cases.filter(c => !done.ran.includes(c.name)); if (m && +a.max) S.cases = S.cases.slice(0, +a.max); if (!S.cases.length) return; ran = S.cases.map(c => c.name); }
    if (suite === 'lost' && a.lost) { S.lost = src.lost.filter(q => String(a.lost).split('|').some(w => q.name.includes(w))); ran = S.lost.map(q => q.name); }
    // 種を変える：原本で鳴らないことの確かめにだけ使う（--seed0）。monkey は種の数（--seeds）で変える
    const cfg = off ? { cfg: suite === 'live' ? { seed: off, clock: 'real', gl: 'real', audio: 'on' } : { seed: off } } : {}; if (suite === 'monkey' && a.seeds) set.seeds = +a.seeds;
    if (suite === 'script') { if (!S.cases.all) S.cases.all = [...S.cases]; let pick = hit ? S.cases.all.filter(c => hit.includes(c.name)) : S.cases.all; if (a.cases) pick = pick.filter(c => String(a.cases).split('|').some(q => c.name.includes(q))); if (m && +a.max) pick = pick.slice(0, +a.max); if (!pick.length) return; S.cases.splice(0, 99, ...pick); set.ran = pick.map(c => c.name); set.of = (hit || S.cases.all).length; }
    if (suite === 'lost' && a.lost) S.lost.splice(0, 99, ...S.lost.filter(q => String(a.lost).split('|').some(w => q.name.includes(w))));
    const R = await smoke(GAME, Object.assign({ suites: [suite], par, open: Object.assign({}, open, suite === 'monkey' ? {} : cfg) }, set, { S }));
    rec = { found: R.found.map(f => ({ where: f.where, id: f.id, detail: cut(f.detail), must: f.must, at: f.at })) }; if (ran) Object.assign(rec, { ran, reached: total });
    if (suite === 'live') rec.info = R.live.info; if (suite === 'map') rec.silent = R.map.map(q => ({ name: q.name, touched: q.touched, silent: q.silent.map(c => `${c.i},${c.j}:${c.kind}`) })); if (suite === 'screens') rec.touch = R.screens.map(s => ({ name: s.name, touch: s.touch })); if (suite === 'soak') rec.state = R.soak.map(s => ({ name: s.name, state: s.state, ms: s.msPerFrame })); if (suite === 'monkey') rec.max = R.monkey.max;
    if (suite === 'script') rec.got = Object.fromEntries(R.script.map(c => [c.name, c.got && c.got.増えた数]));
  }
  if (!m) { const pr = rec.found.filter(f => /probe:/.test(f.id)); rec.found = rec.found.filter(f => !/probe:/.test(f.id)); rec.probes = {}; for (const f of pr) { const k = f.id.match(/probe:([a-z0-9-]+)/)[1], w = f.where || ''; (rec.probes[k] = rec.probes[k] || []).includes(w) || rec.probes[k].push(w); } }
  if (m && suite === 'script' && load(id).suites.script && a.add) { const old = load(id).suites.script; rec.found = [...old.found, ...rec.found]; rec.ran = [...old.ran, ...rec.ran]; }
  rec.took = Math.round((Date.now() - t0) / 100) / 10; rec.at = new Date().toISOString(); save(id, name, rec); console.log(`${id} / ${name}: ${rec.found.length} 件（${rec.took}秒） ${[...new Set(rec.found.map(f => f.id))].join('、').slice(0, 200)}`);
}

// ── 表：原本でも出る指摘を引いて、その版だけで出た指摘を「見つけた」と数える ──
const SUITES = ['errors', 'live', 'script', 'monkey', 'map', 'screens', 'lost', 'soak'], key = f => /^\d+\/\d+ 回/.test(f.where || '') || /^種/.test(f.where || '') ? f.id : `${f.where}｜${f.id}`;
export function newOnes(id, suite, base = load('original')) {
  const m = load(id).suites[suite]; if (!m) return null; const known = new Set(); for (const [n, r] of Object.entries(base.suites)) if (n.split('@')[0] === suite) for (const f of r.found) known.add(key(f));
  let L = m.found.filter(f => f.id !== '道具の問題' && f.id !== '返事のない場所' && !known.has(key(f)));
  if (m.silent) for (const s of m.silent) { const b = (base.suites.map && base.suites.map.silent || []).find(q => q.name === s.name), more = s.silent.filter(c => !(b && b.silent.includes(c))); if (more.length) L.push({ where: s.name, id: '返事のない場所', detail: `原本より ${more.length} か所多い（${[...new Set(more.map(c => c.split(':')[1]))].join('・')}）` }); } return L;
}
const isError = f => /例外|console\.error|未処理|停止|止まっている|時間が進まない|起動しない/.test(f.id);
export function table() { return mutants.map(m => { const row = { id: m.id, cat: m.cat, title: m.title, guess: m.guess, by: {}, detail: {} }; for (const s of SUITES) { const L = newOnes(m.id, s); row.by[s] = L && L.length; if (L && L.length) row.detail[s] = L.slice(0, 6); } const lv = newOnes(m.id, 'live'); row.by.liveErr = lv && lv.filter(isError).length; return row; }); }

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  if (a.table) {
    const T = table(), mark = (r, s) => (r.by[s] == null ? '—' : r.by[s] ? `●${r.by[s]}` : '・') + (r.guess.includes(s) !== !!r.by[s] && r.by[s] != null ? '*' : ''); writeFileSync(join(OUT, 'table.json'), JSON.stringify(T, null, 1));
    console.log('| 版 | ' + SUITES.join(' | ') + ' |\n|' + '---|'.repeat(SUITES.length + 1)); for (const r of T) console.log(`| ${r.id} ${r.title} | ${SUITES.map(s => mark(r, s)).join(' | ')} |`);
    const rest = SUITES.filter(s => s !== 'errors'), hit = T.filter(r => rest.some(s => r.by[s])), err = T.filter(r => r.by.errors), errLive = T.filter(r => r.by.errors || r.by.liveErr); console.log(`\n見つけた版: スモークテスト ${hit.length}/${T.length}、エラーだけ ${err.length}/${T.length}（実物で動かしたときのエラーも足すと ${errLive.length}）`); console.log('見逃し: ' + T.filter(r => !hit.includes(r)).map(r => r.id).join(', '));
  } else {
    let code = 0; try { const ids = !a.mutants || a.mutants === 'all' ? mutants.map(m => m.id) : String(a.mutants).split(','), until = a.until ? Date.parse(a.until) : Infinity; const src = createHash('sha256'); for (const f of ['core/page.js', 'core/ops.js', 'core/run.mjs', 'core/smoke.mjs', 'games/m09/adapter.js', 'games/m09/smoke.mjs', 'games/m09/game/index.html']) src.update(readFileSync(join(ROOT, f))); console.log('部品の指紋: ' + src.digest('hex').slice(0, 12)); smoke = await loadSmoke(); const jobs = String(a.suite || 'script').split(',').flatMap(s => ids.map(id => [id, s])); await pool(jobs, +a.jobs || 4, async ([id, s]) => { if (Date.now() > until) return; try { await one(id, s, a.tag === true ? '' : a.tag); } catch (e) { console.log(`${id} / ${s}: 道具の問題 ${String(e && e.stack || e).slice(0, 300)}`); code = 2; } }); } catch (e) { console.error('道具の問題:', e); code = 2; } await closeBrowser(); process.exit(code);
  }
}
