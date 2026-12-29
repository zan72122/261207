/* 目標値との差（許容幅で割った二乗和）が最小になる FEEL を探す。結果は soft.js に手で写す。
   node tools/fit.js <乱数の種> <秒>  … 種を変えて並列に回す */
const { measure, SPEC } = require('./feel.js'), { FEEL } = require('../js/soft.js');
const R = { bodyHz:[4.2,4.8], bodyZeta:[.07,.18], localHz:[6,9], localZeta:[.25,.6], volume:[.5,4], squash:[.5,1.5], brake:[0,.6], holdZeta:[1.6,3], holdSoft:[.15,.5], fade:[.015,.05] };
let seed = +process.argv[2] || 7; const END = Date.now() + 1000 * (+process.argv[3] || 45), T0 = Date.now(); let tries = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cost = f => { let r; try { r = measure(f); } catch (e) { return [1e9]; } let c = 0; for (const k in SPEC) { const [, g, a, b] = SPEC[k]; if (k === 'F1') { c += r.F1 > g ? 1 : 0; continue; } const t = r[k] > g ? b - g : g - a, e = (r[k] - g) / Math.max(t, .02); c += isFinite(e) ? Math.min(e*e, 25) : 25; } return [c, r]; };
let best = {}, bc = 1e9, br; for (const k in R) best[k] = Math.min(R[k][1], Math.max(R[k][0], FEEL[k]));
[bc, br] = cost(best);
for (; Date.now() < END; tries++) { const u = (Date.now() - T0) / (END - T0), s = u < .35 ? .4 : u < .7 ? .15 : .05, c = {}; for (const k in R) c[k] = rnd() < .5 ? best[k] : Math.min(R[k][1], Math.max(R[k][0], best[k] + (rnd() * 2 - 1) * s * (R[k][1] - R[k][0]))); const [v, r] = cost(c); if (v < bc) { bc = v; best = c; br = r; } }
console.log(tries + '回', bc.toFixed(3), JSON.stringify(best, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v)); for (const k in SPEC) console.log(k, SPEC[k][1], br[k].toFixed(3)); console.log('amp', br.F2amp);
