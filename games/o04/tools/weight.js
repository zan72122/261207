/* 重さ感の実測（Node）。js/soft.js をそのまま動かし、底が砂から 1.5R の高さで離して測る。  node tools/weight.js [key=a,b ...] */
const { Soft, FEEL, DT, N } = require('../js/soft.js');
const SPEC = { W1: ['落ちる時間 s', [.62,.42,.32], t => t*.15], W2: ['着地の沈み込み', [.14,.24,.36], () => .04], W3: ['沈みきるまで ms', [50,70,95], () => 20], W4: ['はね返り', [.30,.08,0], () => .05], W5: ['置いた平たさ', [0,.03,.09], () => .02] };
const box = s => { let a = 9e9, b = -9e9; for (let i = 1; i < N*3; i += 3) { a = Math.min(a, s.x[i]); b = Math.max(b, s.x[i]); } return [a, b - a]; };
function measure(W, feel, S = 1, h = 1.5) {
  const F = { ...FEEL, ...feel }, o = {}, s = new Soft(), flat = new Soft(); s.feel = flat.feel = F; s.W = W; s.reset(S); flat.W = 0; flat.reset(S); for (let i = 0; i < 720; i++) { s.step(DT); flat.step(DT); }
  const H0 = box(s)[1], Hr = box(flat)[1] * (1 - F.sag[0]) / (1 - flat.z) ; o.W5 = 1 - H0 / Hr; s.shift(0, h*S - box(s)[0], 0); s.air = true; let t = 0, tl = 0, lo = 9, tlo = 0, up = 0; const rows = [];
  for (; t < 3; t += DT) { s.step(DT); const [y, H] = box(s); rows.push([t, y, H/H0]); if (!tl && y <= .004*S) tl = t; if (tl && t < tl + .35 && H/H0 < lo) { lo = H/H0; tlo = t; } if (tl && t > tl + .02) up = Math.max(up, y); }
  o.W1 = tl; o.W2 = 1 - lo; o.W3 = (tlo - tl)*1000; o.W4 = up / (h*S); o.rows = rows; return o;
}
module.exports = { measure, SPEC, box };
if (require.main === module) { const over = {}; for (const a of process.argv.slice(2)) { const [k, v] = a.split('='); if (k in FEEL) over[k] = v.includes(',') ? v.split(',').map(Number) : +v; } const R = [0,.5,1].map(w => measure(w, over));
  for (const k in SPEC) { const [n, g, tol] = SPEC[k]; console.log(k, n.padEnd(10, '　'), R.map((r, i) => { const v = r[k], ok = Math.abs(v - g[i]) <= tol(g[i]) + 1e-9; return `目標${g[i]} 実測${v.toFixed(3)}${ok ? '  ' : '★ '}`; }).join(' | ')); } }
