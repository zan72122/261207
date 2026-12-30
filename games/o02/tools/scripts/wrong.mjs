// 見本写真 shots/8-wrong-places.jpg の素材。KIND=sheep|stone|pond|hen|joke、AT=オチからのコマ数
export default async (g) => {
  const k = process.env.KIND, at = (process.env.AT || '0').split(',').map(Number);
  await g.ev((k) => { document.querySelector('#title').remove(); const G = __game, P = G.spots; G.G.sinceJoke = -99;
    window.bed = () => { let e; for (let i = 0; i < 900 && !(e = G.eggs.find((e) => e.st === 'bed' && !e.joke && !e.big)); i++) G.step(4); return e; };
    window.to = (e, f, sec) => { const a = G.screen(e.x, e.y, e.z), n = Math.round(sec * 60); S('pointerdown', ...a); G.step(6); for (let i = 1; i <= n; i++) { const b = f(), u = i / n, m = u * u * (3 - 2 * u); S('pointermove', a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m); G.step(1); } G.step(20); S('pointerup', ...f()); };
    const nest = () => G.screen(4.35, 1.2, 1.25), round = () => { const q = G.G.round; for (let i = 0; i < 90 && G.G.round === q; i++) { if (G.G.phase === 'play') { to(bed(), nest, 2.2); G.step(70); } else { if (G.G.phase === 'ready') { const a = G.screen(4.4, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); } G.step(20); } } G.step(860); };
    round(); const quiet = () => { for (let i = 0; i < 400 && (G.hen.busy || G.hen.act || G.hen.walk || G.cz.k > 0.02); i++) G.step(4); }; quiet(); G.G.flog.length = 0;
    if (k === 'joke') { for (const [x, z] of [[-3.2, 4.4], [3.2, 4.4]]) { Object.assign(bed(), { st: 'fall', x, y: 1.7, z, vy: -2 }); G.step(420); } let j; for (let i = 0; i < 900 && !(j = G.eggs.find((e) => e.joke && e.st === 'bed')); i++) { G.G.sinceJoke = 9; if (i % 60 === 59) { to(bed(), nest, 2.2); } G.step(4); } quiet(); G.G.flog.length = 0; to(j, nest, 2.2); }
    if (k === 'sheep') to(bed(), () => G.screen(G.sheep.x, 1, G.sheep.z), 2.2); if (k === 'hen') to(bed(), () => G.screen(G.hen.x, 1.1, G.hen.z), 1.4); if (k === 'stone') to(bed(), () => G.screen(P.SLAB.x + 0.1, 0.4, P.SLAB.z), 2.4); if (k === 'pond') to(bed(), () => G.screen(P.POND.x, 0.2, P.POND.z), 2.2);
    for (let i = 0; i < 900 && !G.G.flog.some((l) => l[1] === 'punch'); i++) G.step(1); }, k);
  let t = 0; for (const n of at) { await g.step(n - t); t = n; await g.shot(); }
};
