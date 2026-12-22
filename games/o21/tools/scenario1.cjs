const { P, world, draw, save } = require('./sim.cjs'); const out = process.argv[2]; const w = world(3); const D = w.D;
D.spawn(-250, 0, 180, [1, .62, .7]); D.spawn(330, 60, 180, [1, .9, .55]);
for (let i = 0; i < 6; i++) D.addTop('b', -250 + Math.cos(i) * 45, Math.sin(i) * 45, 11);
for (let i = 0; i < 30; i++) w.tick();
let k = 0; const shot = (n) => { save(draw(w, 0.5), `${out}/s${String(k++).padStart(2, '0')}.ppm`); console.log(n, D.blobs.map(b => `${b.id}:n${b.n} A${(b.area / (b.n * P.A0)).toFixed(3)} s${b.s.toFixed(2)} e${b.elong.toFixed(2)}`).join(' | '), D.grabs.map(g => 'ext' + (g.ext || 0).toFixed(2) + ' cx' + g.cx.toFixed(2)).join()); };
shot('rest'); w.dots = process.argv[3] === 'dots';
const drag = (x0, y0, x1, y1, fr, shots) => { D.grab(1, x0, y0); for (let i = 1; i <= fr; i++) { const t = i / fr; D.moveGrab(1, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); for (const e of w.tick()) if (e.type !== 'crumb') console.log('  ev', e.type, 'f' + i, e.n); if (i % Math.floor(fr / shots) === 0) shot('drag' + i); } };
drag(-175, 0, 190, -90, 70, 5);          // 端をつかんで のばす
D.release(1); for (let i = 0; i < 20; i++) w.tick(); shot('rel20'); for (let i = 0; i < 80; i++) w.tick(); shot('rel100');
const b = D.blobs[0]; drag(b.x, b.y, b.x, b.y - 200, 60, 3); D.release(1);     // 中心をつかんで動かす
const big = D.blobs.slice().sort((a, b) => b.x - a.x)[0], o = D.blobs[0];
drag(o.x, o.y, big.x - 40, big.y, 60, 4); D.release(1); for (let i = 0; i < 60; i++) w.tick(); shot('merged');
console.log(D.stats, 'tops', D.tops.map(t => t.blob).join());
