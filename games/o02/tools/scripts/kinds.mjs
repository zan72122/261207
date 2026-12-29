// 割れ方ごとの連続写真。KIND=grass|sun|pond|sheep|hen|tree|coop|peak|crumble|gold
export default async (g) => {
  const k = process.env.KIND || 'grass', N = +process.env.N || 14, K = +process.env.K || 13;
  await g.ev((k) => { document.querySelector('#title').remove(); const G = __game, P = G.spots, e = G.eggs[1]; const to = { grass: [-1.6, 0.4], sun: [P.SLAB.x, P.SLAB.z], pond: [P.POND.x + 0.3, P.POND.z], sheep: [G.sheep.x, G.sheep.z], hen: [G.hen.x, G.hen.z], tree: [P.TREE.x - 0.55, P.TREE.z + 0.8], coop: [P.COOP.x + 0.9, P.COOP.z + 1.2], peak: [P.PEAK.x, P.PEAK.z], gold: [-1.2, 0.2] }[k];
    if (k === 'gold') e.type = 6; if (k === 'crumble') { drag(1, -1, 0.4, 1.8, false); G.eggs.find((e) => e.st === 'carry').crack = 0.5; const b = G.screen(G.sheep.x - 0.2, 1.2, G.sheep.z + 0.5); for (let i = 0; i < 30; i++) { S('pointermove', ...b); G.step(1); if (G.state().broken) break; } return; }
    e.st = 'fall'; e.x = to[0]; e.y = k === 'tree' || k === 'coop' ? 1.9 : 1.75; e.z = to[1]; e.vy = -0.5; e.wx = 2; if (window.FAST) e.vy = -4; if (k === 'tree') { e.vx = 1; e.vz = -4; } if (k === 'coop') { e.vx = -2; e.vz = -4; } for (let i = 0; i < 90 && !G.state().broken; i++) G.step(1); }, k);
  await g.film(N, K); };
