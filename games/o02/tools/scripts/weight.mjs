// 軽さ：1周目・4周目の夜・全部のせ の描画回数と三角形、1コマの計算時間
export default async (g) => {
  const m = async (n) => { await g.shot(); return g.ev((n) => { const G = __game, t = (window.INF = G.info(), performance.now()); G.step(300); const cpu = (performance.now() - t) / 300; return [n, window.INF, +cpu.toFixed(2)]; }, n); };
  await g.ev(() => { document.querySelector('#title')?.remove(); const G = __game; window.bed = () => { let e; for (let i = 0; i < 600 && !(e = G.eggs.find((e) => e.st === 'bed' && !e.joke)); i++) G.step(4); return e; };
    window.put = (e) => { Object.assign(e, { st: 'fall', x: 4.2, y: 1.6, z: 0.8, vx: 0, vz: 0, vy: 0, air: 0 }); G.step(60); };
    window.go = (k) => { for (let i = 0; i < 300 && (G.hen.busy || G.hen.act || G.hen.walk); i++) G.step(4); const e = bed(); if (e) G.D.go(k, Object.assign(e, { c: null })); G.step(600); };
    window.round = () => { const r = G.G.round; for (let i = 0; i < 90 && G.G.round === r; i++) { if (G.G.phase === 'play') { const e = bed(); if (e) put(e); } else { if (G.G.phase === 'ready') { const a = G.screen(4.4, 0.7, 0.9); S('pointerdown', ...a); S('pointerup', ...a); } G.step(20); } } G.step(900); }; });
  const out = [await m('はじめ')]; await g.ev(() => { round(); round(); round(); }); out.push(await m('4周目'));
  await g.ev(() => { for (const k of ['sheep', 'sheep', 'sheep', 'pond', 'pond', 'stone']) go(k); round(); round(); round(); }); out.push(await m('7周目・全部のせ')); console.log(out.map((o) => JSON.stringify(o)).join('\n'));
};
