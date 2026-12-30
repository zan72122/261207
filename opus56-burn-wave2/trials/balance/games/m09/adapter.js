// m09 しゃぼんだま の接続部。ゲームの状態を「読む」だけで、書きこむのは乱数の種だけ。
(() => {
  let G, S, R; const cnt = {};
  const at = p => { const s = G.scr(p); return { x: s[0], y: s[1], ppu: s[3] }; };
  const free = b => !b.into && !b.hero && !b.escort && !b.leave && !b.dead;
  const hit = (x, y) => { if (x < 4 || y < 4 || x > innerWidth - 4 || y > innerHeight - 4) return { k: 'out' }; return G.pick(x, y); };
  window.__ADAPTER = {
    ready: () => !!(window.__game && window.__game.R.fr >= 4),
    begin({ seed, mulberry }) {
      G = window.__game; S = G.S; R = G.R; S.rnd = mulberry(seed * 2654435 + 11); // 公開版は種が固定（毎回同じ展開）なので、回ごとに変える
      const push = S.ev.push; S.ev.push = function (e) { cnt[e.type] = (cnt[e.type] || 0) + 1; return push.call(this, e); };
    },

    // いまの状態（数だけ）
    state: () => ({ t: S.t, born: S.born, grown: S.grown, merges: S.merges, climaxes: S.climaxes, pearls: S.pearls, jars: S.jars, floating: S.B.length, motes: S.P.length, flowers: S.flowers.filter(f => f.goal).length, lampsLit: S.lampOn ? [...S.lampOn].filter(Boolean).length : 0, flowersDue: S.flowers.filter(f => f.goal).length + (S.climax && S.climax.seeds ? S.climax.seeds.filter(f => !S.flowers[f].goal).length : 0), phase: S.phase, inClimax: S.climax ? 1 : 0, climaxT: S.climax ? S.climax.t : -1, guided: S.guided, combo: S.combo, emitQ: S.emitQ, idle: S.idle }),
    roots: () => ({ S, cam: R.cam, VP: R.VP }),        // NaN・無限大を探す範囲
    counters: ['born', 'grown', 'merges', 'climaxes', 'jars', 'lampsLit', 'flowers'], // 減ってはいけない数
    limits: { floating: 160, motes: 2800 },            // 描画の入れ物の大きさ（こえると絵が壊れる）
    feedback: () => Object.assign({}, cnt),            // 画面と音の「返事」の回数（種類ごと）
    print: () => [S.t, S.born, S.grown, S.merges, S.climaxes, S.pearls, S.jars, S.phase, S.B.map(b => [b.id, b.m, b.x, b.y, b.z])],

    // このゲームが守るはずの約束（作者の PROGRESS.md とコードの注釈から起こした）
    rules: [
      { id: '玉1個につき、ビンの粒1つ', src: 'PROGRESS「1個につき1粒、300粒でふたが閉まり」', ok: () => { const sum = S.pearls + S.jars * 300 + S.pearlQ.length; return S.born === sum || `玉 ${S.born} 個に対して、粒 ${sum}`; } },
      { id: '大きく育った玉1つにつき、ランタン1つ', src: 'PROGRESS「4段階目・5段階目に育つたびに1つ灯り」', ok: () => { const lit = S.lampOn ? [...S.lampOn].reduce((a, b) => a + b, 0) : 0, fly = S.P.filter(p => p.kind === 2).length; return S.grown === lit + fly || `育った玉 ${S.grown} に対して、灯った ${lit} ＋飛んでいる光 ${fly}`; } },
      { id: '指を離したら、つかんだ玉も離れる', src: 'up() の処理', ok: () => G.PTR.size > 0 || !S.B.some(b => b.grab) || `指が無いのに、つかまれたままの玉が ${S.B.filter(b => b.grab).length} 個` },
      { id: '指を離したら、ストローも止まる', src: 'up() の処理', ok: () => G.PTR.size > 0 || !S.holdBlow || '指が無いのに、吹き続けている' },
      { id: 'ゲームが覚えている指の数が、本当の指の数をこえない', src: 'PTR', ok: () => G.PTR.size <= window.__K.hand.down.size || `本当は ${window.__K.hand.down.size} 本、ゲームの記憶は ${G.PTR.size} 本` },
      { id: '玉が画面の外に取り残されない', src: '「漂う範囲」S.W・S.yHi', ok: () => { const o = S.B.filter(b => free(b) && !b.grab && b.age > 6 && (Math.abs(b.x) > S.W + 1.6 || b.y > S.yHi + 1.6 || b.y < 0)); return !o.length || `範囲の外に ${o.length} 個`; } },
      { id: '山場は時間どおり終わる', src: 'CL.end = 18.6秒', ok: () => !S.climax || S.climax.t < 19 || `山場が ${S.climax.t.toFixed(1)} 秒続いている` },
      { id: '空の時刻は、山場の回数だけ進む', src: 'PROGRESS「山場のたびに進む」', ok: () => !!S.climax || S.phaseT === S.climaxes || `山場 ${S.climaxes} 回に対して、時刻は ${S.phaseT}` },
      { id: '溶けこんでいる玉には、本当にいる相手がいる', src: 'startMerge・finishMerge の処理（担当01の発見から追加）', ok: () => { for (const b of S.B) { if (b.eat && (b.eat.dead || b.eat.into !== b || !S.B.includes(b.eat))) return `量 ${b.m} の玉が、もういない玉（量 ${b.eat.m}）を溶かし続けている`; if (b.into && (b.into.dead || !(b.into.eat === b || b.into.q.includes(b)))) return `量 ${b.m} の玉が、相手のいない溶けこみ中のまま`; } return true; } },
      { id: '山場の玉は、ほどけるまで描かれている', src: 'climaxStep の処理（担当01の発見から追加）', ok: () => { const c = S.climax; if (!c || c.b.dead) return true; const b = c.b; return !(b.into && b.mt >= 0 && b.into.eat === b) || `山場の ${c.t.toFixed(1)} 秒目に、山場の玉（量 ${b.m}）が、つかんだ玉（量 ${b.into.m}）の中身あつかいになっている`; } },
    ],

    // 触れる物の場所（画面の座標）。見つからなければ null
    find(id, rnd = Math.random) {
      const try_ = (x, y, want, spread = 12) => { for (let i = 0; i < 14; i++) { const X = x + (i ? (rnd() - .5) * spread * i * .4 : 0), Y = y + (i ? (rnd() - .5) * spread * i * .4 : 0); if (want(hit(X, Y))) return { x: X, y: Y }; } return null; };
      if (id === 'straw') { const p = at([-1.6, 2.045, 1.71]), q = at([-1.84, 1.36, 1.72]); return try_(p.x, p.y, h => h.k === 'straw') || try_(q.x, q.y, h => h.k === 'straw'); }
      if (id === 'strawRaw') { const p = at([-1.6, 2.045, 1.71]); return { x: p.x, y: p.y }; }
      if (id === 'jar') { const p = at([-2.76, 1.12, 1.70]); return try_(p.x, p.y, h => h.k === 'jar'); }
      if (id === 'sky') { for (let i = 0; i < 40; i++) { const x = innerWidth * (.1 + .8 * rnd()), y = innerHeight * (.05 + .5 * rnd()); if (hit(x, y).k === 'air') return { x, y }; } return null; }
      if (id === 'hero') { if (!S.climax || S.climax.b.dead) return null; const b = S.climax.b, p = at([b.x, b.y, b.z]); return try_(p.x, p.y, h => h.k === 'hero', 60); }
      if (id === 'lamp') { const L = G.lamps().filter(l => l[5]); for (let i = 0; i < 8 && L.length; i++) { const p = at(L[rnd() * L.length | 0]), q = try_(p.x, p.y, h => h.k === 'lamp', 6); if (q) return q; } return null; }
      if (/^bubble/.test(id)) { const lo = +(id.split(':')[1] || 1), L = S.B.filter(b => free(b) && b.lv >= lo).sort((a, b) => b.m - a.m); for (const b of L.slice(0, 12)) { const p = at([b.x, b.y, b.z]), h = hit(p.x, p.y); if (h.k === 'bubble' && h.b === b) return { x: p.x, y: p.y, r: b.r * p.ppu, m: b.m, lv: b.lv }; } return null; }
      const a = G.animals.find(a => a.id === id); if (a) { const p = at([a.x, a.y + (id === 'bird' ? .24 : .6 * a.s), a.z]); return try_(p.x, p.y, h => id === 'bird' ? h.k === 'bird' : h.k === 'animal' && h.a === a, 40); }
      return null;
    },
    what: (x, y) => hit(x, y).k,                         // その場所にある物の種類
    things: () => ['straw', 'jar', ...G.animals.map(a => a.id)], // いつも触れるはずの物
    visible: () => S.B.filter(free).map(b => { const p = at([b.x, b.y, b.z]); return { x: p.x, y: p.y, r: b.r * p.ppu, m: b.m, lv: b.lv }; }), // 画面に見えている玉
  };
})();
