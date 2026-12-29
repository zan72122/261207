// お祝いの場面だけ
export default async (g) => {
  await g.ev(() => { document.querySelector('#title').remove(); for (let i = 0; i < 3; i++) { drag(0, 4.35, 0.75, 2.3); __game.step(64); } for (let i = 0; i < 900 && __game.state().phase !== 'party'; i++) { __game.step(2); if (__game.state().phase === 'ready') { const a = __game.screen(4.6, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); __game.step(12); } } __game.step(40); });
  await g.film(+process.env.N || 8, +process.env.K || 60);
};
