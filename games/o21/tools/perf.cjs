const { P, world } = require('./sim.cjs'); const w = world(5), D = w.D;
for (let k = 0; k < 6; k++) D.spawn(-330 + (k % 3) * 330, -130 + ((k / 3) | 0) * 260, 170, [1, .6, .7]);
for (let i = 0; i < 100; i++) w.tick();
const T = {}; for (const m of ['roundFlow', 'substep', 'buildPairs', 'solveLinks', 'solveDensity', 'viscosity', 'updateLinks', 'components', 'summarize', 'advectTops']) { const f = D[m]; T[m] = 0; D[m] = function (...a) { const t = performance.now(); const r = f.apply(D, a); T[m] += performance.now() - t; return r; }; }
let tf = 0, ts = 0; const N = 900; D.grab(1, -330, -130);
for (let i = 0; i < N; i++) { D.moveGrab(1, Math.sin(i * .05) * 400, Math.cos(i * .037) * 200); let t = performance.now(); D.step(); D.events = []; ts += performance.now() - t; t = performance.now(); w.F.update(D, 1 / 60); tf += performance.now() - t; }
console.log('n', D.n, 'step', (ts / N).toFixed(2), 'field', (tf / N).toFixed(2)); for (const k in T) console.log(' ', k, (T[k] / N).toFixed(3));
