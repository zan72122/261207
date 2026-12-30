// m09 しゃぼんだま：成果指標・触れる対象の一覧・最短型の手順。
// 状態はゲームが元から持つ確認用の窓口 window.__game から読むだけで、書き込みは乱数の種だけ。
(() => {
  let g, S, born0 = 0, t = 0, combo = 0, first = null;
  const at = p => { const s = g.scr(p); return { x: s[0], y: s[1], ppu: s[3] }; };
  // その点を押したとき、ゲームが本当にその対象だと判定する場所を探す（ゲーム自身の当たり判定 pick を使う）
  const spot = (id, x, y, want, rnd, spread = 14) => { for (let i = 0; i < 10; i++) { const X = x + (i ? (rnd() - .5) * spread * i * .5 : 0), Y = y + (i ? (rnd() - .5) * spread * i * .5 : 0); if (X < 5 || Y < 5 || X > innerWidth - 5 || Y > innerHeight - 5) continue; if (want(g.pick(X, Y))) return { id, x: X, y: Y }; } return null; };
  const free = b => !b.into && !b.hero && !b.escort && !b.leave && !b.dead;

  window.__ADAPTER = {
    ready: () => !!(window.__game && window.__game.R.fr >= 4),
    start(cfg, mulberry) { g = window.__game; S = g.S; S.rnd = mulberry(cfg.gameSeed * 2654435 + 11); born0 = S.born; }, // 公開版は種が固定（毎回同じ展開）なので、回ごとに変える
    onFrame(sec) { t = sec; if (S.combo > combo) combo = S.combo; if (first === null && S.climaxes > 0) first = sec; },
    metrics: () => ({
      climax: S.climaxes,                 // 段階：山場の回数（空の時刻が進む）
      born: S.born - born0,               // 溜まる物1：生まれた玉＝ビンの粒
      grown: S.grown,                     // 溜まる物2：大きく育った玉＝ランタン
      merges: S.merges,                   // 連鎖：玉がくっついた回数
      combo,                              // 連鎖：2.6秒以内に続けてくっついた最長の数
      firstClimax: first === null ? t : +first.toFixed(2), // 最初の山場までの秒（まだなら経過時間）
    }),

    print: () => [S.t, S.born, S.grown, S.merges, S.climaxes, S.pearls, S.jars, S.phase, S.B.map(b => [b.id, b.m, b.x, b.y, b.z])], // 最終状態（指紋のもと）

    // 触れる対象。見分けのつかない物は1種類にまとめる（小さい玉、ランタンなど）
    targets(rnd) {
      const o = [], put = q => { if (q) o.push(q); }, any = a => a[rnd() * a.length | 0];
      if (S.climax && !S.climax.b.dead) { const b = S.climax.b, p = at([b.x, b.y, b.z]); put(spot('山場の玉', p.x, p.y, h => h.k === 'hero', rnd, 60)); }
      { const b = at([-1.84, 1.36, 1.72]), q = at([-1.6, 2.045, 1.71]); put(spot('ストロー', q.x, q.y, h => h.k === 'straw', rnd) || spot('ストロー', b.x, b.y, h => h.k === 'straw', rnd)); }
      for (const a of g.animals) { const p = at([a.x, a.y + (a.id === 'bird' ? .24 : .6 * a.s), a.z]); put(spot('動物:' + a.id, p.x, p.y, h => a.id === 'bird' ? h.k === 'bird' : h.k === 'animal' && h.a === a, rnd, 40)); }
      { const p = at([-2.76, 1.12, 1.70]); put(spot('ビン', p.x, p.y, h => h.k === 'jar', rnd)); }
      const B = S.B.filter(free); for (const [id, lo, hi] of [['小さい玉', 1, 2], ['中くらいの玉', 3, 3], ['大きい玉', 4, 5]]) { const L = B.filter(b => b.lv >= lo && b.lv <= hi); if (L.length) for (let i = 0; i < 3; i++) { const b = any(L), p = at([b.x, b.y, b.z]), q = spot(id, p.x, p.y, h => h.k === 'bubble' && h.b.lv >= lo && h.b.lv <= hi, rnd, 6); if (q) { put(q); break; } } }
      { const L = g.lamps().filter(l => l[5]); for (let i = 0; i < 4 && L.length; i++) { const l = any(L), p = at(l), q = spot('ランタン', p.x, p.y, h => h.k === 'lamp', rnd, 6); if (q) { put(q); break; } } }
      { const F = S.flowers.filter(f => f.bloom > .5); for (let i = 0; i < 6 && F.length; i++) { const f = any(F), p = at([f.x, f.y || .1, f.z]), q = spot('花', p.x, p.y, h => h.k === 'air', rnd, 6); if (q) { put(q); break; } } }
      for (let i = 0; i < 6; i++) { const q = spot('空', rnd() * innerWidth, rnd() * innerHeight * .55, h => h.k === 'air', rnd, 2); if (q) { put(q); break; } }
      return o;
    },

    // 目的＝山場。玉が足りなければストローを押しつづけて増やし、足りていれば一番大きい玉をつかんで近くの玉へ次々に重ねる
    *shortest(c) {
      const S = g.S, count = () => S.B.filter(free).length, SPEED = 1100 / 60; let x = c.W / 2, y = c.H / 2;
      const release = function* () { for (let i = 0; i < 4; i++) yield null; };
      for (;;) {
        if (count() < 34) { const q = this.targets(c.rnd).find(t => t.id === 'ストロー'); if (!q) { yield null; continue; } for (let i = 0; i < 240 && count() < 58; i++) yield { x: q.x, y: q.y }; yield* release(); continue; }
        const big = S.B.filter(free).sort((a, b) => b.m - a.m).slice(0, 6); let hit = null; for (const b of big) { const p = at([b.x, b.y, b.z]); const h = p.x > 8 && p.y > 8 && p.x < c.W - 8 && p.y < c.H - 8 ? g.pick(p.x, p.y) : null; if (h && h.k === 'bubble' && h.b === b) { hit = p; break; } }
        if (!hit) { yield null; continue; }
        x = hit.x; y = hit.y; yield { x, y };
        for (let i = 0; i < 900; i++) {
          const q = [...g.PTR.values()][0]; if (!q || q.k !== 'bubble') break; let b = q.b; while (b.into) b = b.into; if (b.dead || b.hero || b.leave || b.escort) break; if (count() < 22) break;
          let best = null, bs = -1; for (const o of S.B) { if (!free(o) || o === b) continue; const p = at([o.x, o.y, o.z]), d = Math.hypot(p.x - x, p.y - y), s = (1 + o.m * .5) / (60 + d); if (s > bs) { bs = s; best = p; } }
          if (best) { const d = Math.hypot(best.x - x, best.y - y), k = Math.min(1, SPEED / (d || 1)); x += (best.x - x) * k; y += (best.y - y) * k; }
          yield { x, y };
        }
        yield* release();
      }
    },
  };
})();
