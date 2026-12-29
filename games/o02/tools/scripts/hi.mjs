// 高解像度の1枚ずつ
export default async (g) => {
  await g.ev(() => document.querySelector('#title').remove()); const w = process.env.WHAT;
  if (w === 'sit') { await g.ev(() => { for (let i = 0; i < 3; i++) { drag(0, 4.35, 0.75, 2.3); __game.step(64); } for (let i = 0; i < 700 && __game.state().phase !== 'burst'; i++) { __game.step(2); if (__game.state().phase === 'ready') { const a = __game.screen(4.6, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); __game.step(12); } } __game.step(128); }); await g.shot(); }
  if (w === 'grass') { await g.ev(() => { const G = __game, e = G.eggs[0]; Object.assign(e, { st: 'fall', x: -1.6, y: 1.9, z: 0.3, vy: -3.4 }); G.step(45); }); await g.shot(); await g.step(130); await g.shot(); }
};
