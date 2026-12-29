// 3個はこんで かえるまで。PART で撮る区間を分ける
export default async (g) => {
  const part = +process.env.PART || 0; await g.ev(() => document.querySelector('#title').remove());
  for (let i = 0; i < 3; i++) { await g.ev(() => drag(0, 4.35, 0.75, 2.3)); if (!part) { await g.shot('nest'); await g.film(1, 24); } else await g.step(24); await g.step(40); }
  if (!part) return g.film(6, 26); const st = async () => (await g.state()).phase; let n = 0; while (await st() !== 'ready' && n++ < 60) await g.step(10); await g.step(30);
  for (let i = 0; i < 4; i++) { await g.ev(() => { const a = __game.screen(4.6, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); }); await g.step(16); if (part === 1) await g.shot('knock'); await g.step(8); }
  if (part === 1) return g.film(12, 11); await g.step(140); await g.film(12, 42);
};
