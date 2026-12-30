// c74 の「見えている物」と「目的」。遊び手（core/hands.js）が使う。手がかりは view()（画面に見えている物）だけ。
(() => {
  const A = () => window.__ADAPTER, far = (p, L) => Math.min(9, ...L.map(q => Math.hypot(p.x - q.x, p.z - q.z)));
  // 逃げる先：止まった影のどれからも離れていて、いまの場所から遠すぎない所
  const escape = (v, rnd) => { let best = null, s = -1; for (let i = 0; i < 14; i++) { const a = rnd() * 6.283, r = 1.7 + rnd() * 1.8, p = { x: v.me.x + r * Math.cos(a), z: v.me.z + r * Math.sin(a) }; if (Math.hypot(p.x, p.z) > v.edge - .3) continue; const d = Math.min(2.2, far(p, v.shut)); if (d > s) { s = d; best = p; } } return best && A().toScreen(best.x, best.z); };
  const any = rnd => A().find('plate', rnd);
  window.__PLAY = {
    one: 'center', // 単調な遊び手が連打する所
    options: rnd => {
      const v = A().view(), o = [{ id: '皿をタップ', pull: 2, tap: 'plate', sec: .12 }, { id: '唐揚げをひっぱる', pull: 1.6, drag: ['player', any(rnd) || [.5, .5]], sec: .7 }];
      if (v.over) return [{ id: 'もういちど', pull: 6, tap: 'again', sec: .12 }, o[0]];
      if (v.paused) return [{ id: 'つづける', pull: 6, tap: 'resume', sec: .12 }];
      if (v.crumbs.length) o.push({ id: '粒をとりに行く', pull: 1.8, tap: 'crumb', sec: .12 });
      if (v.danger.length) { const p = escape(v, rnd); if (p) o.push({ id: '影から逃げる', pull: 8, tap: p, sec: .12 }); }
      return o;
    },
    // 目的に向かう手：影が自分の所で止まったら逃げる。影が無い間は粒をとる。どちらでもなければ待って見る
    plan: rnd => {
      const v = A().view(); if (v.over) return { id: 'もういちど', tap: 'again', sec: .12 }; if (v.paused) return { id: 'つづける', tap: 'resume', sec: .12 }; if (!v.playing) return { id: 'はじめる', tap: 'plate', sec: .12 };
      if (v.danger.length) { const p = escape(v, rnd); return p && { id: '逃げる', tap: p, sec: .12 }; }
      const c = v.crumbs.filter(c => far(c, v.shut) > 1.4).sort((a, b) => Math.hypot(a.x - v.me.x, a.z - v.me.z) - Math.hypot(b.x - v.me.x, b.z - v.me.z))[0]; if (c && !v.shut.length) { const p = A().toScreen(c.x, c.z); if (p) return { id: '粒をとる', tap: p, sec: .12 }; }
      return { id: '待って見る', tap: null }; // 場所が無い手は、0.2秒待ってもう一度考える
    },
  };
})();
