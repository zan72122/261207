// 4種のボット。1コマごとに「指がどこを押しているか」{x, y} または「離している」null を返す。
// 連打型と好奇心型は、押す長さ・間隔・回数がまったく同じ。違うのは「どこを押すか」だけ。
(() => {
  function* tap(c, x, y) { for (let i = 0; i < c.press; i++) yield { x, y }; for (let i = c.press; i < c.period; i++) yield null; }

  window.__BOTS = {
    // 放置型：何も操作しない
    *idle() { for (;;) yield null; },

    // 連打型：画面のでたらめな位置を、同じ調子で叩きつづける
    *mash(c) { for (;;) yield* tap(c, c.rnd() * c.W, c.rnd() * c.H); },

    // 好奇心型：いま画面にある対象のうち、触った回数がいちばん少ない物を叩く（0回＝まだ触っていない物が最優先）
    *curious(c) {
      const n = c.game.touched = {};
      for (;;) {
        const T = c.game.targets(c.rnd).filter(t => t.x > 4 && t.y > 4 && t.x < c.W - 4 && t.y < c.H - 4); if (!T.length) { yield null; continue; }
        const least = Math.min(...T.map(t => n[t.id] || 0)), pool = T.filter(t => (n[t.id] || 0) === least), t = pool[c.rnd() * pool.length | 0];
        n[t.id] = least + 1; yield* tap(c, t.x, t.y);
      }
    },

    // 最短型：ゲームごとの「目的への近道」をなぞる（中身は src/games/ の各ファイル）
    *shortest(c) { yield* c.game.shortest(c, (x, y) => tap(c, x, y)); },

    // 照合用（ものまね型）：別のボットの手の動きを、時刻・長さ・なぞる形はそのままに、押し始めの場所だけでたらめに移して再生する
    *twin(c) {
      let dx = 0, dy = 0, on = false; const fold = (v, m) => { v = Math.abs(v) % (2 * m); return v > m ? 2 * m - v : v; };
      for (const p of c.log) {
        if (!p) { on = false; yield null; continue; }
        if (!on) { on = true; dx = c.rnd() * c.W - p[0]; dy = c.rnd() * c.H - p[1]; }
        yield { x: fold(p[0] + dx, c.W - 1), y: fold(p[1] + dy, c.H - 1) };
      }
      for (;;) yield null;
    },

    // 照合用（時刻ずらし型）：別のボットの手の動きを、場所・長さ・順番・回数はそのままに、押しはじめる時刻だけをでたらめに変えて再生する
    *late(c) {
      const S = []; let on = false, free = 0; for (const p of c.log) { if (p) { if (!on) S.push([]); S.at(-1).push(p); } else free++; on = !!p; }
      const at = S.map(() => c.rnd() * Math.max(0, free - S.length)).sort((a, b) => a - b).map((v, i) => Math.floor(v) + i + 1); // 指を離している時間を、押すあいだへでたらめに配り直す（必ず1コマは離す）
      let used = 0; for (let i = 0; i < S.length; i++) { for (; used < at[i]; used++) yield null; for (const p of S[i]) yield { x: p[0], y: p[1] }; }
      for (;;) yield null;
    },

    // 検算用：記録した手の動きをそのまま再生する
    *replay(c) { for (const p of c.log) yield p ? { x: p[0], y: p[1] } : null; for (;;) yield null; },
  };
})();
