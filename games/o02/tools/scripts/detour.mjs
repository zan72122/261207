// 行き先（運ぶもの）をまちがえた失敗の連続写真。KIND=sheep|stone|pond|hen|joke  AGAIN=1 で2回目の短い版  CHICKS=先にかえしておく周
export default async (g) => {
  const k = process.env.KIND || 'sheep', N = +process.env.N || 16, K = +process.env.K || 28, again = +(process.env.AGAIN || 0), pre = +(process.env.CHICKS || 0);
  await g.ev(({ k, again, pre }) => { document.querySelector('#title').remove(); const G = __game, P = G.spots;
    window.bed = (f = () => true) => { let e; for (let i = 0; i < 600 && !(e = G.eggs.find((e) => e.st === 'bed' && !e.joke && f(e))); i++) G.step(4); return e; };
    window.to = (e, x, z, h, sec = 2.2) => { const a = G.screen(e.x, e.y, e.z), n = Math.round(sec * 60); S('pointerdown', ...a); G.step(6); let b; for (let i = 1; i <= n; i++) { b = typeof x === 'function' ? x() : G.screen(x, h, z); const u = i / n, m = u * u * (3 - 2 * u); S('pointermove', a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m); G.step(1); } G.step(20); S('pointerup', ...b); };
    window.wrong = (k, e = bed()) => { if (k === 'sheep') to(e, () => G.screen(G.sheep.x, 1, G.sheep.z)); if (k === 'hen') { for (let i = 0; i < 300 && (G.hen.act || G.hen.busy || G.hen.walk); i++) G.step(4); to(e, () => G.screen(G.hen.x, 1.1, G.hen.z), 0, 0, 1.4); } if (k === 'stone') to(e, P.SLAB.x + 0.1, P.SLAB.z + 0.6, 1.2); if (k === 'pond') to(e, P.POND.x - 0.2, P.POND.z + 0.6, 1.2); };
    for (let r = 0; r < pre; r++) { const q = G.G.round; for (let i = 0; i < 90 && G.G.round === q; i++) { if (G.G.phase === 'play') { to(bed(), 4.35, 1.25, 1.2); G.step(70); } else { if (G.G.phase === 'ready') { const a = G.screen(4.4, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); } G.step(20); } } G.step(860); }
    if (k === 'joke') { const f = (x, z) => { const e = bed(); Object.assign(e, { st: 'fall', x, y: 1.7, z, vy: -2 }); G.step(420); }; f(-3.2, 4.4); f(2.4, 4.5); G.G.sinceJoke = 9; G.step(1); const e = bed(); to(e, 4.35, 1.25, 1.2); for (let i = 0; i < 400 && !G.eggs.some((e) => e.joke); i++) G.step(1); return; }
    for (let i = 0; i < again; i++) { wrong(k); G.step(900); } G.G.goldOut = 1; wrong(k); }, { k, again, pre });
  if (k === 'joke') { await g.film(5, 22); await g.ev(() => { __game.step(60); const e = __game.eggs.find((e) => e.joke); to(e, 4.35, 1.25, 1.2); }); }
  await g.film(N, K); console.log(JSON.stringify(await g.ev(() => ({ flog: __game.G.flog, sem: __game.G.sem }))));
};
