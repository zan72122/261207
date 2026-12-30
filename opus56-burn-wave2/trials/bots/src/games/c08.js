// c08 リズムでかぶ抜き：成果指標・触れる対象の一覧・最短型の手順。
// 画面のどこを叩いても同じで、太鼓の拍に合ったかどうかだけで結果が変わる（「いつ触るか」で遊ぶゲームの例）
(() => {
  const cfg = window.__BOT_CFG;
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => performance.now() }); // 指が触れた時刻で拍を判定するので、ここも仮想の時計にそろえる
  if (!cfg.photo) { // 2D の描画を止める（値を作る・返す命令は残す）。撮影の回は止めない
    const open = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, o) { const c = open.call(this, type, o); if (type === '2d' && c && !c.__quiet) { c.__quiet = true; for (const k in CanvasRenderingContext2D.prototype) { let f; try { f = c[k]; } catch (_) { continue; } if (typeof f === 'function' && !/^(get|create|is|measure)/.test(k)) c[k] = () => {}; } } return c; };
  }
  let G, n = 0, t = 0, last = 0, hits = 0, best = 0, pop = null;
  window.__ADAPTER = {
    ready: () => !!window.__c08 && window.G.t > 0 && ++n > 10 + cfg.gameSeed * 17 % 45, // 叩きはじめが拍のどこに当たるかを、回ごとに変える（1拍 = 45コマ）
    start() { G = window.G; },
    onFrame(sec) { t = sec; if (G.combo > last) hits++; last = G.combo; best = Math.max(best, G.combo); if (pop === null && G.popSong >= 0) pop = sec; },
    metrics: () => ({
      pop: pop === null ? t : +pop.toFixed(2), // 段階：かぶが抜けるまでの秒（まだなら経過時間）
      hits,                                    // 溜まる物：拍に合った回数
      best,                                    // 連鎖：続けて拍に合った最長
    }),
    print: () => [G.t, G.state, G.P, G.combo, G.popSong, G.T.x, G.T.y, G.LINE.map(a => [a.x, a.jy, a.lean])], // 最終状態（指紋のもと）
    targets() {
      const v = G.view, at = (id, x, y) => ({ id, x: v.ox + x * v.s, y: v.oy + y * v.s });
      return [...G.LINE.map(a => at('動物:' + a.kind, a.x, G.GY - 60 * a.sc)), at('たぬき', G.TAN.x, G.TAN.y - 60), at('太鼓', G.DRUM.x, G.DRUM.y - 40), at('かぶ', G.T.X0, G.GY - 20), at('空', G.T.X0 + 300, 250), at('畑', G.T.X0 + 200, G.GY + 90)];
    },
    // 目的＝拍に合わせる。太鼓の拍ごとに1回、ちょうどの時刻に叩く
    *shortest(c, tap) { let k = -1; for (;;) { const s = (performance.now() - G.songStart) / 1000 - .015, b = Math.round(s / G.BI); if (b > k && s >= b * G.BI - 1 / 120) { k = b; yield* tap(c.W / 2, c.H / 2); } else yield null; } },
  };
})();
