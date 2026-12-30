// m09 の「見えている物」と「目的」。遊び手（core/hands.js）が使う。
(() => {
  const A = () => window.__ADAPTER, seen = () => A().visible().filter(b => b.x > 10 && b.y > 10 && b.x < innerWidth - 10 && b.y < innerHeight - 10);
  window.__PLAY = {
    one: 'straw', // 単調な遊び手が連打する物
    // 目につく物と、手の出やすさ
    options: rnd => {
      const o = [{ id: 'ストローをタップ', pull: 2.2, tap: 'straw', sec: .12 }, { id: 'ストローを長押し', pull: .8, hold: 'straw', sec: 1.5 }, { id: '小鳥', pull: 1.2, tap: 'bird', sec: .12 }, { id: 'うさぎ', pull: 1.2, tap: 'rabbit', sec: .12 }, { id: 'くま', pull: 1.2, tap: 'bear', sec: .12 }, { id: 'ねこ', pull: 1.2, tap: 'cat', sec: .12 }, { id: 'ビン', pull: .7, tap: 'jar', sec: .12 }, { id: '空をタップ', pull: 1, tap: 'sky', sec: .12 }, { id: '空をなぞる', pull: 1.3, drag: ['sky', [.15 + .7 * rnd(), .1 + .5 * rnd()]], sec: .8 }, { id: 'ランタン', pull: .5, tap: 'lamp', sec: .12 }];
      const B = seen().sort((a, b) => b.r - a.r); if (B.length) { const b = B[Math.min(B.length - 1, rnd() * 5 | 0)], c = B[rnd() * B.length | 0]; o.push({ id: '玉をタップ', pull: 2.4, tap: { x: b.x, y: b.y }, sec: .12 }, { id: '玉をひっぱる', pull: 1.8, drag: [{ x: b.x, y: b.y }, { x: c.x, y: c.y }], sec: 1.2 }); }
      if (A().state().inClimax) { const h = A().find('hero', rnd); if (h) o.push({ id: '山場の玉', pull: 4, tap: h, sec: .12 }); }
      return o;
    },
    // 目的に向かう手：玉が少なければ吹き、足りていれば大きい玉をつかんで集める（少ない・足りているは、画面に見える数だけで決める）
    plan: rnd => {
      const B = seen(); if (B.length < 24) return { id: '吹く', hold: 'straw', sec: 1.4 }; B.sort((a, b) => b.r - a.r); const a = B[rnd() < .75 ? 0 : 1], path = [a]; let c = a; const L = B.filter(b => b !== a);
      for (let i = 0; i < 4 && L.length; i++) { let k = 0, best = -1; L.forEach((b, j) => { const s = (1 + b.r / 20) / (60 + Math.hypot(b.x - c.x, b.y - c.y)); if (s > best) { best = s; k = j; } }); c = L.splice(k, 1)[0]; path.push(c); } return { id: '集める', drag: path.map(b => ({ x: b.x, y: b.y })), sec: 2.2 };
    },
  };
})();
