// 一本道版の最短型：いま進めるための物だけを叩きつづける（ほかは m01 と同じ）
window.__ADAPTER.shortest = function* (c, tap) {
  for (;;) {
    const g = window.__game, s = g.G.stage, b = g.ball, q = s === 'deco' && g.state().tray.find(q => q.st === 'tray'), p = s === 'roll' && b ? g.at(b.p.x, b.r, b.p.z) : q ? g.item(q.id) : s === 'party' && g.state().seed && b ? g.at(b.p.x, (b.y || 0) + b.r * .5, b.p.z) : null;
    if (p && p.x > 5 && p.y > 5 && p.x < c.W - 5 && p.y < c.H - 5) yield* tap(p.x, p.y); else yield null;
  }
};
