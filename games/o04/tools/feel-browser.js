/* 手ざわりの実測（ブラウザ）。本物のページに PointerEvent を入れ、育ち・染みこみも含めて「描かれる頂点」を1/60秒ごとに読む。
   node tools/feel-browser.js            … 目標との差
   node tools/feel-browser.js film <dir> [from] [to] … 各量を変えた比較のコマ撮り（分けて並列に回せる） */
const T = require('./shot.js'), { SPEC } = require('./feel.js');
const lib = () => {
  window.setup = (feel) => { const F = O04.fruits; Object.assign(SOFT.FEEL, BASE, feel || {}); for (const f of F) f.on = false; const f = F[5]; O04.gums.length = 0; O04.parts.length = 0; f.on = true; f.s.reset(1); f.G = G1; f.s.St = O04.size(f, G1); f.C = 0; f.ripe = false; f.seen = true; f.mix = [1,0,0]; f.seed = 7; f.kind = 0; f.swell = 0; run(3); return f; };
  window.G1 = .485; /* 大きさがちょうど1になる育ち具合 */ window.BASE = { ...SOFT.FEEL };
  window.vtx = (f, i) => { const s = f.s, m = s.m, k = 1 + f.swell; return [0,1,2].map(j => m[j] + (s.x[i*3+j] - m[j])*k); };
  window.dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; window.sub = (a, b) => a.map((x, i) => x - b[i]);
  window.hei = f => { let a = 9e9, b = -9e9; for (let i = 0; i < SOFT.N; i++) { const p = O04.g.project(vtx(f, i)); a = Math.min(a, p[1]); b = Math.max(b, p[1]); } return b - a; };
  window.wid = f => { let a = 9e9, b = -9e9; for (let i = 0; i < SOFT.N; i++) { const p = O04.g.project(vtx(f, i)); a = Math.min(a, p[0]); b = Math.max(b, p[0]); } return b - a; };
  window.measure = (feel) => { const o = {}, fr = 1/60; O04.g.camera(0);
    const press = (hold, watch) => { const f = setup(feel), a = at(5, 0, -.05), w0 = wid(f), h0 = hei(f), R = f.s.S; ptr('down', 1, ...a); const c = O04.ptrs.get(1).c, i = c.i, p0 = vtx(f, i), q0 = O04.g.project(p0), rows = []; let up = false, moved = 0;
      for (let n = 1; n*fr <= hold + watch + 1e-6; n++) { if (!up && (n-1)*fr >= hold - 1e-6) { ptr('up', 1, 0, 0); up = true; } O04.update(fr); O04.g.camera(0); const p = vtx(f, i), q = O04.g.project(p); const dv = Math.max(...[...Array(SOFT.N/8|0).keys()].map(k => 0).concat(Math.hypot(...sub(p, p0)) * O04.g.H/(2*O04.g.tv*q[2]))); if (!moved && dv >= 2) moved = n; rows.push({ t: n*fr, d: dot(sub(p, p0), c.push)/R, w: wid(f)/w0 - 1, h: hei(f)/h0/(f.s.S/R) - 1, wn: wid(f)/w0/(f.s.S/R) - 1, y: f.s.m[1] }); }
      return { rows, moved }; };
    const L = press(.5, 1.5), g = t => L.rows.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), rel = L.rows.filter(r => r.t > .5 + 1e-6), d0 = g(.5).d, end = L.rows[L.rows.length-1].d;
    o.F3a = g(.1).d; o.F3b = d0; o.F5 = g(.5).w; o.F5n = g(.5).wn; o.F6 = L.moved; o.F7 = -g(.5).h; o.F8 = Math.max(...rel.map(r => r.h)); { const q = press(.0667, .6).rows; o.F3c = Math.max(...q.map(r => r.d)); o.F7t = -Math.min(...q.map(r => r.h)); }
    { let z = NaN; for (let i = 0; i < rel.length; i++) if (rel[i].d <= end) { const a = i ? rel[i-1] : g(.5), b = rel[i]; z = (a.t + (b.t-a.t)*(a.d-end)/(a.d-b.d) - .5)*1000; break; } o.F4a = z; }
    o.F4b = (end - Math.min(...rel.map(r => r.d)))/(d0 - end); let last = .5; for (const r of rel) if (Math.abs(r.d - end) > .05*(d0 - end)) last = r.t; o.F4d = last - .5;
    { const e = rel[rel.length-1].y, z = []; for (let i = 1; i < rel.length; i++) if ((rel[i-1].y - e)*(rel[i].y - e) < 0) z.push(rel[i-1].t + fr*(rel[i-1].y - e)/(rel[i-1].y - rel[i].y)); const k = Math.min(6, z.length - 1); o.F4c = k > 0 ? k/2/(z[k] - z[0]) : NaN; }
    { const f = setup(feel), a = at(5, 0, -.05); ptr('down', 1, ...a); const i = O04.ptrs.get(1).c.i, q0 = O04.g.project(vtx(f, i)); for (let n = 0; n < 6; n++) O04.update(fr); let l = []; for (let n = 1; n <= 8; n++) { const x = 800*n*fr; ptr('move', 1, a[0] + x, a[1]); O04.update(fr); O04.g.camera(0); const q = O04.g.project(vtx(f, i)); if (n >= 6) l.push((x - (q[0] - q0[0]))/800*1000); } o.F1 = l.reduce((a, b) => a + b)/l.length; ptr('up', 1, 0, 0); }
    { const f = setup(feel), a = at(5, 0, -.05), R = (at(5, 1, 0)[0] - at(5, 0, 0)[0]); ptr('down', 1, ...a); const i = O04.ptrs.get(1).c.i, W = 2*Math.PI*1.5, A = [0,0], B = [0,0]; for (let n = 1; n <= 160; n++) { f.G = G1; const t = n*fr; ptr('move', 1, a[0] + .4*R*Math.sin(W*t), a[1]); O04.update(fr); if (n > 80) { const s = Math.sin(W*t), c = Math.cos(W*t), v = f.s.x[i*3], m = f.s.m[0]; A[0] += v*s; A[1] += v*c; B[0] += m*s; B[1] += m*c; } } o.F2 = (Math.atan2(A[1], A[0]) - Math.atan2(B[1], B[0]))/W*1000; ptr('up', 1, 0, 0); }
    return o; };
};
const VAR = [['ねらい', {}], ['沈み 半分', { sink1:.08, sink2:.09 }], ['弾み なし', { bodyZeta:.9, localZeta:.9 }], ['ゆれ 2倍速', { bodyHz:8.8, localHz:14 }], ['ふくらみ なし', { volume:0 }], ['つぶれ なし', { squash:0 }], ['粘り なし', { holdZeta:.086, holdSoft:1 }], ['追随 弱い', { grab:.05 }]];
if (require.main === module) (async () => {
  const film = process.argv[2] === 'film', { p, log, close } = await T.open({ w: 1366, h: 1024 }); await p.evaluate(lib); await p.evaluate(() => { const t = document.getElementById('t'); if (t) t.remove(); O04.S.touched = true; });
  if (!film) { const r = await p.evaluate(() => measure()); for (const [k, [n, g, a, b]] of Object.entries(SPEC)) { console.log(`${k.padEnd(4)} ${n.padEnd(10, '　')} 目標 ${String(g).padEnd(5)} 実測 ${r[k].toFixed(3).padStart(8)}  ${r[k] >= a && r[k] <= b ? 'OK' : '★外れ'}`); } console.log('     （F5のうち、実が育ったぶんを除くと ' + r.F5n.toFixed(3) + '）'); console.log('F6   動いて見えるまで　 目標 1    実測', r.F6, 'フレーム'); }
  else { const D = process.argv[3], TS = [0, 4, 30, 33, 36, 40, 46, 56]; const box = await p.evaluate(() => { setup(); const a = at(5), b = at(5, 1.6, 1.6); return { x: a[0]*2-b[0], y: a[1]*2-b[1]-10, width: (b[0]-a[0])*2, height: (b[1]-a[1])*2 }; });
    for (let v = +process.argv[4] || 0; v < Math.min(VAR.length, +process.argv[5] || 99); v++) { await p.evaluate(f => { setup(f); }, VAR[v][1]); let n = 0; for (let k = 0; k < TS.length; k++) { await p.evaluate(([a, b]) => { for (let n = a; n < b; n++) { if (n === 0) ptr('down', 1, ...at(5, .05, -.1)); if (n === 30) ptr('up', 1, 0, 0); O04.update(1/60); } O04.draw(); }, [n, TS[k]]); n = TS[k]; await p.screenshot({ path: `${D}/v${v}_${k}.png`, clip: box }); } } }
  console.log(log.filter(l => !/ReadPixels/.test(l)).join('\n')); await close();
})();
module.exports = { lib, VAR };
