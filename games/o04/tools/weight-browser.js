/* 重さ感 W1〜W7 を、実際のゲームで測る：指の入力で実を持ち上げ、離し、描かれる頂点と砂の絵を読む。 node tools/weight-browser.js */
const T = require('./shot.js'), { SPEC } = require('./weight.js');
const G = { ...SPEC, W6: ['砂のくぼみ', [.15,.5,1], () => .15], W7: ['隣への響き', [0,.05,.15], () => .04] };
const probe = async (W, h) => { const { p, log, close } = await T.open({ w: 1194, h: 834 }); const r = await p.evaluate(([W, h]) => { O04.S.touched = true; run(.5); const F = O04.fruits, f = F[5], s = f.s, N = SOFT.N, o = {};
    /* 大きさ1の実を、重さだけ変えて畑のまんなかに置く。育ち・ひびは止める */
    for (const q of F) if (q.on && q !== f && q !== F[6]) { q.on = false; q.back = 1e9; } const fix = q => { q.mix = [1,1,1]; q.ripe = q.seen = true; q.G = 1; q.C = 0; q.wet = 0; q.s.St = q.s.S = 1; };
    const lock = () => { for (const q of [f, F[6]]) { q.G = 1; q.C = 0; q.s.St = 1; } s.W = W; }; const go = (t, cb) => { for (let i = 0; i < Math.round(t*240); i++) { O04.update(1/240); lock(); cb && cb(i/240); } };
    fix(f); fix(F[6]); f.mix = [1, W < .5 ? 1 + (0.5-W)*4 : 1, W > .5 ? 1 + (W-.5)*4 : 1]; s.reset(1); F[6].s.reset(1); s.hx = f.sx = 0; s.hz = f.sz = 1.2; F[6].s.hx = F[6].sx = 3; F[6].s.hz = F[6].sz = 1.2; s.place(); F[6].s.place(); s.canLift = true;
    const box = s => { let a = 9e9, b = -9e9; for (let i = 1; i < N*3; i += 3) { a = Math.min(a, s.x[i]); b = Math.max(b, s.x[i]); } return [a, b - a]; };
    go(1.2); s.W = 0; go(0); const flat = (() => { const q = new SOFT.Soft(); q.W = 0; q.reset(1); for (let i = 0; i < 480; i++) q.step(1/240); return box(q)[1]; })(); go(1); const H0 = box(s)[1]; o.W5 = 1 - H0/flat;
    /* 指でつかんで、まっすぐ上へ。底の高さが 1.5R になった所で止めて、離す */
    const a = at(5); ptr('down', 1, ...a); go(.05); let y = a[1]; for (let i = 0; i < 1500 && s.fy < h; i++) { y -= 1.1; ptr('move', 1, a[0], y); go(1/120); } for (let i = 0; i < 400; i++) { const e = s.fy - h; y += e*3; ptr('move', 1, a[0], y); go(1/120); }
    s.fv[0] = s.fv[1] = s.fv[2] = 0; ptr('up', 1, a[0], y); const y0 = box(s)[0]; o.from = y0; let tl = 0, lo = 9, tlo = 0, up = 0, nb = 0; const st = O04.g.stamp.bind(O04.g); o.W6 = 0; O04.g.stamp = (x, z, r, d) => { o.W6 = Math.max(o.W6, d); st(x, z, r, d); }; const n0 = box(F[6].s)[0];
    go(2.2, t => { const [b, H] = box(s); if (!tl && b < .006) tl = t; if (tl && t < tl + .35 && H/H0 < lo) { lo = H/H0; tlo = t; } if (tl && t > tl + .03) up = Math.max(up, b); nb = Math.max(nb, box(F[6].s)[0] - n0); });
    o.W1 = tl; o.W2 = 1 - lo; o.W3 = (tlo - tl)*1000; o.W4 = up/y0; o.W7 = nb; return o; }, [W, h]); const e = log.filter(l => /^ERR|error:/.test(l)); if (e.length) console.log(e.join('\n')); await close(); return r; };
module.exports = { probe, G };
if (require.main === module) (async () => { const R = await Promise.all([0, .5, 1].map(w => probe(w, 1.5))); let bad = 0; for (const k in G) { const [n, g, tol] = G[k]; console.log(k, n.padEnd(10, '　'), R.map((r, i) => { const v = r[k], ok = Math.abs(v - g[i]) <= tol(g[i]) + 1e-9; if (!ok) bad++; return `目標${g[i]} 実測${v.toFixed(3)}${ok ? '  ' : '★ '}`; }).join(' | ')); } console.log('離した高さ', R.map(r => r.from.toFixed(2)).join(' '), bad ? `★ 外れ ${bad}` : '全部、許容の中'); })();
