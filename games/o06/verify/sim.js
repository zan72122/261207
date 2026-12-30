// 描画なしの早回し検証。node verify/sim.js
// 子どもの遊び方を模した 5 種のボットで、変化の間隔・到達時間・結果のばらつき・壊れにくさを測る。
const fs = require('fs'), vm = require('vm'), path = require('path'), js = path.join(__dirname, '..', 'js');
const stub = `const Sound=new Proxy({},{get:()=>()=>{}});`;
const src = ['util.js', 'shape.js', 'creatures.js', 'world.js'].map(f => fs.readFileSync(path.join(js, f), 'utf8')).join('\n') + stub + fs.readFileSync(path.join(js, 'game.js'), 'utf8') + '\n;globalThis.S=Game;globalThis.W=World;globalThis.R=RNG;';
function run(style, seed, limit, micro) { // micro=false で「小さな変化の指揮者」を切る（対照）
  const c = vm.createContext({ Math, console, Float32Array, Int32Array, Uint8Array, Int8Array, Uint16Array, Uint32Array, ArrayBuffer }); vm.runInContext(src, c); if (micro === false) vm.runInContext('QUIET.microAfter=1e9', c); const { S, R } = c; S.resize(1194, 834); S.newNight(0, seed); const r = R(seed * 31 + 7), w = 1194, h = 834, dt = 1 / 30; let next = 1.5, drag = null, bad = 0, freeze = 0, walkT = 0; const out = { style, seed };
  const dark = () => { const d = S.cells.filter(c => c.l < .3 && !S.lamps.some(l => Math.hypot(l.x - c.x, l.z - c.z) < 1.8)); return d.length ? d[Math.floor(r() * d.length)] : null; };
  while (S.t < limit) {
    S.update(dt); for (const a of S.animals) { if (!(isFinite(a.x + a.y + a.z + a.th + a.hy + a.hp)) || Math.abs(a.x) > 16 || a.z > 7 || a.z < -20) bad++; if (a.st === 'walk') { walkT += dt; if (S.hush < .4) freeze += dt; } } for (const l of S.lamps) if (!isFinite(l.x + l.z + l.I)) bad++;
    if (S.phase === 'after' && !out.aurora) { out.aurora = S.t; out.lampsAt = S.lamps.length; out.foundAt = S.animals.filter(a => a.found).length; out.curtain = [...S.curtain.S]; out.col = [...S.curtain.C]; if (!limit.full && S.t + 40 < limit) limit = S.t + 40; }
    if (style === 'idle' || S.t < next) { if (drag) { drag.x += drag.vx * dt; drag.y += drag.vy * dt; if (r() < .02) { drag.vx = (r() - .5) * drag.sp; drag.vy = (r() - .5) * drag.sp * .6; } drag.x = Math.max(20, Math.min(w - 20, drag.x)); drag.y = Math.max(h * .3, Math.min(h - 20, drag.y)); S.move('d', drag.x, drag.y); if (S.t > drag.end) { S.up('d'); drag = null; } } continue; }
    if (style === 'watch' && S.lamps.length >= 4) next = 1e9; // 4つ灯したら、手を止めて見ている子
    else if (style === 'gentle' || style === 'watch') { const c = dark(); if (c) { S.down('t', c.sx, c.sy); S.up('t'); } next = S.t + 2.6 + r() * 2; }
    else if (style === 'mash') { S.down('t', w * r(), h * (.05 + .93 * r())); S.up('t'); next = S.t + .2 + r() * .15; }
    else if (style === 'explore') { if (!drag) { const c = dark(), k = r(); if (k < .55) { const l = S.lamps.length && r() < .35 ? S.lamps[Math.floor(r() * S.lamps.length)] : null, p = l ? S.proj(l.x, l.gy + .4, l.z) : c ? [c.sx, c.sy] : [w * r(), h * .6]; drag = { x: p[0], y: p[1], sp: 420, vx: (r() - .5) * 420, vy: (r() - .5) * 260, end: S.t + 2.5 + r() * 4 }; S.down('d', drag.x, drag.y); } else if (c) { S.down('t', c.sx, c.sy); S.up('t'); } } next = S.t + 1 + r() * 2.5; }
    else if (style === 'fuzz') { const id = 'f' + Math.floor(r() * 3), k = r(); if (k < .4) S.down(id, w * r(), h * r()); else if (k < .8) S.move(id, w * r(), h * r()); else S.up(id); next = S.t + r() * .12; }
  }
  const L = S.log.filter(e => e[1] !== 'input' || style !== 'idle'), T = L.map(e => e[0]).filter(t => t > 1.5), g = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => a - b), mj = L.filter(e => e[1] === 'major').map(e => e[0]), mg = mj.slice(1).map((t, i) => t - mj[i]).filter(x => x > 0).sort((a, b) => a - b), q = (a, p) => a.length ? a[Math.min(a.length - 1, a.length * p | 0)] : NaN, f = n => (L.find(e => e[2] === n) || [NaN])[0];
  const names = {}; for (const e of S.log) names[e[2]] = (names[e[2]] || 0) + 1;
  return Object.assign(out, { names, first: f('kindle'), shadow: f('shadow'), found: f('found'), crystal: f('crystalSeen'), gMed: q(g, .5), g95: q(g, .95), gMax: g[g.length - 1], majMed: q(mg, .5), bad, freeze: walkT ? freeze / walkT : 0, lamps: S.lamps.length, animals: S.animals.filter(a => a.found).length, prints: S.stamps.length, nights: S.night, pets: S.count.pets, end: S.t });
}
function sandbox() { const c = vm.createContext({ Math, console, Float32Array, Int32Array, Uint8Array, Int8Array, Uint16Array, Uint32Array, ArrayBuffer }); vm.runInContext(src, c); return c; }
module.exports = run; run.sandbox = sandbox;
if (require.main === module) {
  const styles = process.argv[2] ? process.argv[2].split(',') : ['gentle', 'explore', 'mash', 'idle', 'fuzz'], n = +process.argv[3] || 5, lim = +process.argv[4] || 300, F = v => v === undefined || Number.isNaN(v) ? '  -  ' : v.toFixed(1).padStart(5);
  for (const st of styles) for (let i = 0; i < n; i++) { const o = run(st, 11 + i * 17, lim); console.log(st.padEnd(8), 'seed', String(o.seed).padStart(3), '| 灯', F(o.first), '影', F(o.shadow), '発見', F(o.found), '結晶', F(o.crystal), 'オーロラ', F(o.aurora), `(灯${o.lampsAt || '-'} 動物${o.foundAt ?? '-'})`, '| 変化の間隔 中央', F(o.gMed), '95%', F(o.g95), '最長', F(o.gMax), '| 大きな変化 中央', F(o.majMed), '| 立ち止まり', (o.freeze * 100).toFixed(0) + '%', '異常', o.bad, '夜', o.nights, '跡', o.prints); }
}
