// m01 ゆきだるま：成果指標・触れる対象の一覧・最短型の手順。
// 状態はゲームが元から持つ確認用の窓口 window.__game から読むだけで、書き込みはしない。
(() => {
  let g, G, t = 0, prev = '', steps = 0, animals = 0, lastJoined = 0, deco = 0, restyle = 0, done = 0, first = null, crowd = 0, sizes = []; const worn = new Map();
  const at = (x, y, z) => g.at(x, y, z), inside = p => p.x > 5 && p.y > 5 && p.x < innerWidth - 5 && p.y < innerHeight - 5;

  window.__ADAPTER = {
    ready: () => !!(window.__game && window.__game.state().stage === 'roll' && window.__game.G.time > .1),
    start() { g = window.__game; G = g.G; prev = G.stage; },
    onFrame(sec) {
      t = sec; const s = G.stage, m = g.man;
      if (s !== prev) { if (prev === 'seat') { steps++; if (G.phase === 2) sizes.push(m.h); } if (s === 'wake') steps++; if (s === 'party') { steps++; done++; if (first === null) first = sec; } prev = s; }
      if (G.joined > lastJoined) animals += G.joined - lastJoined; lastJoined = G.joined; if (G.joined > crowd) crowd = G.joined;
      if (m) { let w = worn.get(m); if (!w) worn.set(m, w = {}); for (const id in m.on) { const v = m.on[id].v; if (!(id in w)) deco++; else if (w[id] !== v) restyle++; w[id] = v; } }
    },
    metrics: () => ({
      steps,                              // 段階：体・頭・飾りつけ・全員集合、をいくつ済ませたか（1周で4つ）
      snowmen: done,                      // 段階：動物が全員そろった雪だるまの数
      animals,                            // 溜まる物：踊りに来た動物の延べ数
      deco,                               // 溜まる物：付けた飾りの延べ数
      crowd,                              // 連鎖：一度に集まった動物の最大数（雪だるまが大きいほど多く来る。8〜17匹）
      restyle,                            // 参考：着せ替えた回数（触った回数の写しに近いので、判定には使わない）
      size: +(sizes.length ? Math.max(...sizes) : g.ball ? g.ball.r * 2 : 0).toFixed(3), // 仕上がり：いちばん大きい雪だるまの背丈（まだなら雪玉の背丈）
      firstParty: first === null ? t : +first.toFixed(2), // 最初に全員そろうまでの秒（まだなら経過時間）
    }),

    print: () => [G.time, G.stage, G.phase, G.amount, G.joined, G.cycle, g.ball && [g.ball.r, g.ball.p.x, g.ball.p.z], g.man && [g.man.R, g.man.r, Object.entries(g.man.on).map(([k, v]) => [k, v.v])], g.actors.map(a => [a.state, a.p.x, a.p.z])], // 最終状態（指紋のもと）

    // 触れる対象。見分けのつかない物は1種類にまとめる（木、茂み、ランタン）
    targets(rnd) {
      const o = [], any = a => a[rnd() * a.length | 0], put = (id, p) => { if (p && inside(p)) o.push({ id, x: p.x, y: p.y }); }, st = G.stage, m = g.man, b = g.ball;
      if (st === 'deco') for (const q of g.state().tray) if (q.st === 'tray') put('かざり:' + q.id, g.item(q.id));
      if (m) { put('雪だるま', at(m.g.position.x, m.g.position.y + m.h * .35, m.g.position.z)); if (st !== 'roll' && st !== 'seat') for (const id in m.on) { const q = m.on[id].mesh.geometry.boundingSphere.center.clone(); m.on[id].mesh.updateWorldMatrix(true, false); q.applyMatrix4(m.on[id].mesh.matrixWorld); put('着せ替え:' + id, at(q.x, q.y, q.z)); } }
      if (b) put(st === 'party' ? '新しい雪玉' : '雪玉', at(b.p.x, b.y || 0, b.p.z + b.r * .3));
      if (st === 'roll' && !m) put('光る輪', at(0, 0, -1.5));
      for (const a of g.actors) if (a.state !== 'hidden') { const p = a.mesh.position; put('動物:' + a.def.sp + a.def.v, at(p.x, p.y + a.size * .62, p.z)); }
      { const L = g.world.trees.filter(q => q.near === 1); if (L.length) { const q = any(L); put('木', at(q.x, q.y + q.h * .45, q.z)); } }
      { const q = any(g.world.bushes); put('茂み', at(q.x, q.y + q.h * .45, q.z)); }
      { const q = any(g.world.lanterns); put('ランタン', at(q.p.x, q.p.y - .35, q.p.z)); }
      put('雪', at((rnd() - .5) * 14, 0, -3 + rnd() * 9));
      return o;
    },

    // 目的＝雪だるまを完成させて動物を全員集める。まっさらな雪の上をジグザグに転がし、足りる大きさになりしだい据える
    *shortest(c, tap) {
      for (;;) {
        const st = G.stage;
        if (st === 'roll' && g.ball) {
          let k = 0, dir = g.ball.p.x > 0 ? -1 : 1, z = g.ball.p.z;
          while (G.stage === 'roll' && g.ball) {
            const b = g.ball; let tx, tz;
            if (G.ready) { tx = 0; tz = -1.5; } else { tx = dir * 6.4; tz = z; if (Math.abs(b.p.x - tx) < 1.2) { dir = -dir; k++; z = 2.2 + ((g.ball.p.z - 2.2 + 1.3) % 3.6); } }
            const dx = tx - b.p.x, dz = tz - b.p.z, d = Math.hypot(dx, dz) || 1, q = Math.min(d, 2.4), p = at(b.p.x + dx / d * q, b.r * .5, b.p.z + dz / d * q + .15); yield { x: p.x, y: p.y };
          }
          yield null; yield null;
        } else if (st === 'deco') {
          const q = g.state().tray.find(q => q.st === 'tray'), p = q && g.item(q.id); if (p && inside(p)) yield* tap(p.x, p.y); else yield null;
        } else if (st === 'party' && g.state().seed && g.ball) { const p = at(g.ball.p.x, (g.ball.y || 0) + g.ball.r * .5, g.ball.p.z); yield* tap(p.x, p.y); } else yield null;
      }
    },
  };
})();
