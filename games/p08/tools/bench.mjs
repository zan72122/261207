// node tools/bench.mjs [--built] [--entry fake.js] [--out bench/results.json] [--w 597 --h 417] [--reps 3] [--frames 4] [--views quay,plaza] [--timeviews quay] [--conds A,B,C] [--counts-only] [--no-lock] [--timing-only [--append]] [--budget seconds]
// Counts first (rasteriser skipped, no lock needed), then timing with the machine locked. Results are merged into one JSON.
import fs from 'fs'; import path from 'path'; import { args, open, lock, watchLoad, ROOT } from './bench_lib.mjs';
const o = args(), list = k => o[k] ? o[k].split(',') : undefined, w = +(o.w || 597), h = +(o.h || 417), out = path.resolve(ROOT, o.out || 'bench/results.json'), clean = x => JSON.parse(JSON.stringify(x));
const S = await open(o, { w, h }), run = (p, extra = '') => S.pg.evaluate(`window.__bench.run({...${JSON.stringify(clean(p))}, onProgress:m=>{window.__p=m} ${extra}})`), t0 = Date.now(), poll = setInterval(async () => { try { console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', await S.pg.evaluate('window.__p')); } catch { /* closing */ } }, 20000);
let release = null;
try {
  await S.pg.evaluate(`window.__bench.prepare(${+(o.stage || 4)})`);
  const base = { views: list('views'), conds: list('conds') }, r = o['timing-only'] ? JSON.parse(fs.readFileSync(out, 'utf8')) : await run({ ...base, timing: false, counts: true });
  if (!o['counts-only']) {
    if (!o['no-lock']) release = await lock(); const stop = watchLoad(S.pid), la = fs.readFileSync('/proc/loadavg', 'utf8').trim();
    // one call per repetition (each with its own random order), until the time budget for holding the machine is used up
    const T0 = Date.now(), budget = +(o.budget || 330) * 1000, runs = []; let longest = 0;
    for (let i = 0; i < +(o.reps || 3) && (i === 0 || Date.now() - T0 + longest * 1.05 < budget); i++) { const a = Date.now(); runs.push(await run({ conds: list('timeconds') || base.conds, views: list('timeviews') || base.views, reps: 1, seed: 20261230 + i, warm: +(o.warm || 2), frames: +(o.frames || 2), batch: 1, shadowOnly: +(o.shadowonly ?? 3), counts: false, timing: true }, ', cpu:()=>window.__cpu()')); longest = Math.max(longest, Date.now() - a); console.log(`repetition ${i + 1}: ${((Date.now() - a) / 1000).toFixed(0)} s`); }
    const { stats } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(ROOT + '/src/bench.js', 'utf8'))), t = runs[0], pick = (v, c) => runs.map(x => x.timing.find(q => q.view === v && q.cond === c)).filter(Boolean);
    const before = o.append ? r.timing : [], prev = o.append ? r.meta.timing : null, order0 = o.append ? r.order : [];
    r.timing = t.timing.map(({ view, cond }) => { const old = before.find(q => q.view === view && q.cond === cond), p = pick(view, cond), bl = [...(old?.blocks || []), ...p.flatMap(x => x.blocks.map(b => ({ ...b, js: x.js.med })))].map((b, i) => ({ ...b, rep: i })); return { view, cond, total: stats(bl.map(b => b.med)), js: stats(bl.map(b => b.js)), cpu: stats(bl.map(b => b.cpu)), shadowOnly: stats(bl.map(b => b.shadow)), shadowCpu: stats(bl.map(b => b.shadowCpu)), gpu: null, worst: Math.max(old?.worst || 0, ...p.map(x => x.worst)), blocks: bl }; }); r.timing.push(...before.filter(q => !r.timing.some(z => z.view === q.view && z.cond === q.cond))); r.order = [...order0, ...runs.map(x => x.order)];
    r.meta.timing = { started: t.meta.started, finished: runs.at(-1).meta.finished, batch: 1, canvas: t.meta.canvas, opts: { ...t.meta.opts, reps: runs.length }, views: Object.keys(t.meta.views), warnings: runs.flatMap(x => x.meta.warnings), loadavgBefore: la, loadavgAfter: fs.readFileSync('/proc/loadavg', 'utf8').trim(), machine: stop(), ...(prev ? { earlier: prev } : {}) }; r.meta.batch = 1;
  }
  Object.assign(r.meta, { source: o.entry ? 'stand-in scene (tool check only)' : o.built || o.js ? 'game.js' : 'src/main.js（本番の町）', gameJsBytes: S.jsBytes, consoleProblems: S.log, cores: fs.readFileSync('/proc/cpuinfo', 'utf8').match(/^processor/gm).length, cpuModel: fs.readFileSync('/proc/cpuinfo', 'utf8').match(/model name\s*:\s*(.*)/)?.[1] });
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1)); console.log('saved', out);
  const f = (x, n = 1) => x == null ? '-' : (+x).toFixed(n); console.log('view    cond   draws(shadow)   tris k(shadow)   writes k | total ms  js  cpu  shadow-only');
  for (const c of r.counts) { const t = r.timing.find(x => x.view === c.view && x.cond === c.cond), s = c.passes.shadow || {}; console.log(c.view.padEnd(8), c.cond.padEnd(6), `${f(c.total.draws)}(${f(s.draws || 0)})`.padEnd(15), `${f(c.total.tris / 1e3)}(${f((s.tris || 0) / 1e3)})`.padEnd(17), f((c.shadowWrites || 0) / 1e3).padEnd(8), '|', f(t?.total?.med), f(t?.js?.med, 2), f(t?.cpu?.med), f(t?.shadowOnly?.med)); }
  if (r.meta.warnings.length || S.log.length) console.log('warnings', r.meta.warnings, S.log.slice(0, 5));
} finally { clearInterval(poll); release?.(); await S.close(); }
process.exit(0);
