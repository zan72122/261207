/* 触られ方の受け止め役。どんなに連打しても、返事をやめずに、うるさくしない。
 *
 * 1 ほどく   同時に触れた物は、少しずつずらして「ポロロン」にする
 * 2 あるく   同じ物を続けて触ると、音階の上を歩く。連打がメロディーになる
 * 3 にごり止め いま鳴っている音と近すぎる高さは、となりの段へよける
 * 4 おさえる 続けるほど、短く・やわらかく・小さくなる。休むと戻る
 * 5 さいふ   鳴っている音の合計の大きさに上限を置き、残りの分だけ使う
 * 6 上限     音源の数が多すぎたら、いちばん小さく聞こえている音から消す
 */
var Touch = (() => {
  'use strict';
  const S = Snd, { clamp } = S;
  const CFG = { merge: .028, strum: .042, strumMax: .17, rest: 1.1, tired: .75, purse: 2.4, floor: .3, budget: 72, walk: 1, guard: 1, calm: 1, spread: 1 };
  const WALK = [0, 1, 2, 4, 3, 2, 1, 3, 5, 4, 6, 5, 3, 4, 2, 1];   // 山なりに上がって下りる
  let st = {}, lastOn = -9, chord = null;
  const reset = () => { st = {}; lastOn = -9; };

  /** 2つの高さが近すぎて、ざらついて聞こえる度合い（0〜1）。同じ高さと、離れた高さはゼロ */
  function rub(f1, f2) { const s = .24 / (.0207 * Math.min(f1, f2) + 18.96), d = Math.abs(f1 - f2) * s; return 5.56 * (Math.exp(-3.5 * d) - Math.exp(-5.75 * d)); }
  function rough(mat, f, t) {
    const m = MATERIAL[mat], mine = m.modes ? m.modes.slice(0, 3).map(([r, a]) => [f * r, a * .3]) : m.bub ? [[f * 1.2, .2]] : null;
    if (!mine) return 0;
    let sum = 0;
    for (const h of S.live) if (!h.gone) for (const p of h.parts) {
      const a = p.a * Math.exp(-Math.max(0, t - h.t) / p.tau); if (a < .012) continue;
      for (const [fm, am] of mine) sum += Math.min(a, am) * rub(fm, p.f);
    }
    return sum;
  }

  /** にごり止め：いま鳴っている音とざらつかない、いちばん近い段を選ぶ */
  function settle(mat, from, at, avoid) {
    const [lo, len] = MATERIAL[mat].walk, m = 2 * (len - 1); from = ((from - lo) % m + m) % m; from = lo + Math.min(from, m - from);   // 端まで来たら折り返す
    if (!CFG.guard) return from;
    let best = 1e9, deg = from;
    for (const k of [0, 1, -1, 2, -2, 3]) {
      const d = from + k; if (d < lo || d >= lo + len) continue;
      const c = rough(mat, S.freq(d), at) * 9 + Math.abs(k) * .16 + (d === avoid && k ? .3 : 0);
      if (c < best) { best = c; deg = d; }
    }
    return deg;
  }
  /** さいふ：合計の大きさの残りから、使える強さを決める。音源が多すぎたら、小さい音から消す */
  function afford(at) {
    let g = 1;
    if (CFG.purse) { let used = 0; for (const h of S.live) if (!h.gone && h.prio) used += S.level(h, at) ** 2; g = Math.sqrt(clamp(CFG.purse - used, CFG.floor ** 2, 1)); }
    if (CFG.budget) {
      let over = S.sources(at) + 12 - CFG.budget;
      if (over > 0) for (const h of S.live.filter(h => !h.gone).sort((a, b) => S.level(a, at) * (1 + a.prio) - S.level(b, at) * (1 + b.prio))) { S.fade(h, at); if ((over -= h.n) <= 0) break; }
    }
    return g;
  }

  /** 触った。返り値は、鳴らした音のこと（まとめた時は null） */
  function tap(mat, o = {}) {
    const n = o.now ?? S.ctx.currentTime + .004, home = MATERIAL[mat].walk[2], s = st[mat] ||= { t: -9, e: 0, i: 0 };
    if (n - s.t < CFG.merge) return null;                                    // 指1本ぶんの触れなおし
    let at = n;
    if (CFG.spread && at < lastOn + CFG.strum) { at = lastOn + CFG.strum; if (at - n > CFG.strumMax) return null; }
    const gap = n - s.t; s.e = s.e * Math.exp(-gap / CFG.tired) + 1; s.t = n; s.i = gap > CFG.rest ? 0 : s.i + 1; lastOn = at;
    let want = o.deg ?? home + (CFG.walk ? WALK[s.i % WALK.length] : 0); if (chord && o.deg == null) want = chord(want);
    const deg = s.deg = settle(mat, want, at, s.deg), busy = CFG.calm ? Math.max(0, s.e - 1) : 0;   // busy：0＝ひと休み後、毎秒10回で約7
    const v = (o.v ?? 1) * Math.pow(1 + busy, -.22) * afford(at);
    const h = S.strike({ mat, t: at, f: S.freq(deg), deg, v, damp: 1 / (1 + .2 * busy), soft: Math.min(.55, .07 * busy), pan: o.pan, prio: 3, seed: o.seed });
    return { h, deg, t: at, v, moved: deg !== want };
  }
  /** 連鎖ではねた音。k 番目ほど高く、触った音より小さい */
  function echo(mat, k, o = {}) {
    const at = o.now ?? S.ctx.currentTime + .004, deg = settle(mat, MATERIAL[mat].walk[2] + k, at);
    return S.strike({ mat, t: at, f: S.freq(deg), deg, v: (o.v ?? .55) * afford(at), soft: .12, damp: .75, pan: o.pan, prio: 2 });
  }
  return { tap, echo, settle, reset, rough, rub, CFG, set chord(f) { chord = f; } };
})();
