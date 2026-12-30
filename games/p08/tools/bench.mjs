// node tools/bench.mjs [--built] [--entry fake.js] [--out bench/results.json] [--w 597 --h 417] [--reps 3] [--frames 4] [--views quay,plaza] [--timeviews quay] [--conds A,B,C] [--counts-only] [--no-lock]
// Counts first (rasteriser skipped, no lock needed), then timing with the machine locked. Results are merged into one JSON.
import fs from 'fs'; import path from 'path'; import { args, open, lock, watchLoad, ROOT } from './bench_lib.mjs';
const o = args(), list = k => o[k] ? o[k].split(',') : undefined, w = +(o.w || 597), h = +(o.h || 417), out = path.resolve(ROOT, o.out || 'bench/results.json'), clean = x => JSON.parse(JSON.stringify(x));
const S = await open(o, { w, h }), run = (p, extra = '') => S.pg.evaluate(`window.__bench.run({...${JSON.stringify(clean(p))}, onProgress:m=>{window.__p=m} ${extra}})`), t0 = Date.now(), poll = setInterval(async () => { try { console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', await S.pg.evaluate('window.__p')); } catch { /* closing */ } }, 20000);
let release = null;
try {
  await S.pg.evaluate(`window.__bench.prepare(${+(o.stage || 4)})`);
  const base = { views: list('views'), conds: list('conds') }, r = await run({ ...base, timing: false, counts: true });
  if (!o['counts-only']) {
    if (!o['no-lock']) release = await lock(); const stop = watchLoad(S.pid), la = fs.readFileSync('/proc/loadavg', 'utf8').trim();
    const t = await run({ conds: list('timeconds') || base.conds, views: list('timeviews') || base.views, reps: +(o.reps || 3), warm: +(o.warm || 2), frames: +(o.frames || 4), shadowOnly: +(o.shadowonly ?? 3), counts: false, timing: true }, ', cpu:()=>window.__cpu()');
    r.timing = t.timing; r.order = t.order; r.meta.timing = { started: t.meta.started, finished: t.meta.finished, batch: t.meta.batch, opts: t.meta.opts, views: Object.keys(t.meta.views), warnings: t.meta.warnings, loadavgBefore: la, loadavgAfter: fs.readFileSync('/proc/loadavg', 'utf8').trim(), machine: stop() }; r.meta.batch = t.meta.batch;
  }
  Object.assign(r.meta, { source: o.entry ? 'stand-in scene (tool check only)' : o.built ? 'game.js' : 'src/main.js（本番の町）', gameJsBytes: S.jsBytes, consoleProblems: S.log, cores: fs.readFileSync('/proc/cpuinfo', 'utf8').match(/^processor/gm).length, cpuModel: fs.readFileSync('/proc/cpuinfo', 'utf8').match(/model name\s*:\s*(.*)/)?.[1] });
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r, null, 1)); console.log('saved', out);
  const f = (x, n = 1) => x == null ? '-' : (+x).toFixed(n); console.log('view    cond   draws(shadow)   tris k(shadow)   writes k | total ms  js  cpu  shadow-only');
  for (const c of r.counts) { const t = r.timing.find(x => x.view === c.view && x.cond === c.cond), s = c.passes.shadow || {}; console.log(c.view.padEnd(8), c.cond.padEnd(6), `${f(c.total.draws)}(${f(s.draws || 0)})`.padEnd(15), `${f(c.total.tris / 1e3)}(${f((s.tris || 0) / 1e3)})`.padEnd(17), f((c.shadowWrites || 0) / 1e3).padEnd(8), '|', f(t?.total?.med), f(t?.js?.med, 2), f(t?.cpu?.med), f(t?.shadowOnly?.med)); }
  if (r.meta.warnings.length || S.log.length) console.log('warnings', r.meta.warnings, S.log.slice(0, 5));
} finally { clearInterval(poll); release?.(); await S.close(); }
process.exit(0);
