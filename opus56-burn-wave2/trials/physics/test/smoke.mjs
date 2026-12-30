import { World, fill, rng } from './util.mjs';
for (const mode of [0, 1, 2]) for (const n of [100, 600]) {
  const w = new World({ sleepMode: mode }); const t0 = performance.now(); fill(w, rng(1), n);
  let top = 0, sp = 0; for (let k = 0; k < w.n; k++) { const i = w.list[k]; top = Math.max(top, w.y[i]); sp = Math.max(sp, Math.hypot(w.vx[i], w.vy[i])); }
  const p = w.maxPenetration(); const t = performance.now(); for (let s = 0; s < 200; s++) w.step(); const ms = (performance.now() - t) / 200;
  console.log({ mode, n, steps: w.steps, awake: w.stats.awake, contacts: w.nc, solved: w.stats.solved, top: top | 0, maxSpeed: +sp.toFixed(3), penMax: +p.max.toFixed(2), penMean: +p.mean.toFixed(2), msStep: +ms.toFixed(3), wakes: w.stats.wakes, total: (t - t0) | 0 });
}
