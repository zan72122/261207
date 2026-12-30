/* 出来事の音。素材の表の音と風だけを組み合わせ、合奏の家の音に合わせる */
var Cue = (() => {
  'use strict';
  const S = Snd, thin = {}, UP = [0, 2, 3, 5], DOWN = [5, 3, 2, 0], LOW = { wood: 10, metal: 15, glass: 17, water: 13, paper: 12, drum: 4, rubber: 6, beans: 12 };
  const flat = m => !Band.part[m].lo, home = (lo, x = 0) => lo + ((Band.tonic - lo) % 5 + 5) % 5 + x;
  /** pure＝音の束の数。数の多い音は、へらした軽い表で鳴らす */
  const hit = (mat, deg, t, v, soft = 0, damp = 1, pure = 0, pan = 0) => { S.strike({ mat, table: pure && (thin[mat + pure] ||= Band.lite(mat, pure, false)), t, f: S.freq(flat(mat) ? 15 : deg), deg, v, soft, damp, pan, prio: pure ? 0 : 1 }); };
  const wind = (t, dur, f, to, v, pan) => S.swish({ t, dur, f, to, v, pan });
  /** 間引き。近すぎる呼び出しは後ろへずらし、待ちが長ければ捨てる。混むほど小さく */
  const cue = (gap, wait, play) => {
    let last = -9, e = 0;
    return (...a) => {
      const now = S.ctx.currentTime + .008; if (last > now + wait) last = -9;
      const t = Math.max(now, last + gap); if (t > now + wait) return;
      e = e * Math.exp((last - t) * 2) + 1; last = t; return play(t, Math.pow(e, -.3), ...a);
    };
  };
  let was, then = 0;
  const draw = cue(.05, .02, (t, v, x, d) => { was = d; then = t; hit('glass', d, t, .4 * v, .3, .9, 2, x * 1.2 - .6); });

  return {
    lid: cue(.4, 0, t => { hit('wood', home(8), t, .5, .35, .45); wind(t + .05, .42, 320, 950, .1); hit('wood', home(8, 3), t + .3, .26, .4, .4); }),
    out: cue(.09, .8, (t, v, i = 0) => { const x = Math.min(i, 9); hit('drum', home(5, x), t, .5 * v, .3, .4); hit('water', home(10, x), t + .035, .6 * v, 0, .8, 2); wind(t, .16, 500 + x * 60, 1500 + x * 120, .05); }),
    wake: cue(.15, .5, (t, v, m) => UP.forEach((x, i) => {
      const u = t + i * .12; if (i > 2) return hit('glass', home(20), u, .3 * v, .3, 1, 2);
      hit(m, flat(m) ? 9 + i * 7 : home(LOW[m], x), u, (.5 + i * .1) * v, .1, i < 2 ? .6 : 1);
      if (flat(m)) hit('glass', home(15, x), u, .4 * v, 0, 1, 2);              // 高さのない子には、音程をそえる
    })),
    bead: cue(.075, .3, (t, v, n = 0, pan) => hit('glass', 15 + Math.min(8, n / 4 | 0) + [0, 2, 1][n % 3], t, .42 * v, .2, .8, 2, pan)),
    goal: cue(.6, 0, t => UP.forEach((x, i) => { hit('metal', home(15, x), t + i * .1, .42 + i * .04, .15, i < 3 ? .6 : 1, 3); if (i > 1) hit('glass', home(20, x), t + .22 + i * .1, .3, 0, 1, 2); })),
    lamp: cue(.09, .5, (t, v, i = 0) => hit(i < 8 ? 'metal' : 'glass', 11 + Math.round(Math.min(i, 15) * .8), t, .42 * v, .3, .55, 2)),
    join: cue(.15, .3, (t, v, m) => { hit('wood', home(8), t, .4, .4, .4); [1, 3].forEach((x, i) => hit(m, flat(m) ? 12 + i * 8 : home(LOW[m], x), t + .1 + i * .14, (.5 + i * .16) * v, 0, .6 + i * .4)); }),
    rocket: cue(.1, .3, (t, v, pan) => { wind(t, .5, 420, 2100, .12 * v, pan); hit('water', home(15), t + .02, .3 * v, .3, .7, 2, pan); }),
    burst: cue(.12, .5, (t, v, m, pan = 0) => {
      hit('drum', home(3), t, .3 * v, .7, .4, 2, pan);                         // やわらかい「ぽふ」。破裂の音にはしない
      if (flat(m)) hit(m, 17, t + .03, .5 * v, .25, 1, 0, pan);
      DOWN.forEach((x, i) => hit(flat(m) ? 'glass' : m, home(flat(m) ? 15 : LOW[m], x), t + .04 + i * .085, (flat(m) ? .25 : .5 - i * .09) * v, .25, .85, 3, pan + (i % 2 ? .25 : -.25)));
    }),
    star: cue(.1, .4, (t, v, i = 0) => { const d = 15 + Math.round(Math.min(i, 23) * .4); hit('metal', d, t, .34 * v, .35, .9, 2); hit('glass', d + 2, t + .13, .2 * v, .3, 1, 1); }),
    stroke(x = 0) { const d = 14 + Math.round(x * 10), t = S.ctx.currentTime; if (d !== was || t < then - 1 || t > then + .32) draw(x, d); },   // 同じ所では鳴り続けない
    night: cue(2, 0, t => { wind(t, 1.7, 1300, 340, .1); DOWN.forEach((x, i) => hit('metal', home(15, x), t + .1 + i * .34, .4 - i * .03, .4, 1, 3, i * .2 - .3)); hit('glass', home(20), t + 1.75, .22, .3, 1, 2); }),
    /** 合奏の締めも、ここから始まる。{t, end} を返す */
    finale() { const t = S.ctx.currentTime + .008; wind(t, .7, 380, 2400, .14); for (let i = 0; i < 9; i++) hit('glass', 14 + i, t + i * .055, .2 + i * .02, .2, 1, 1, i * .15 - .6); return Band.finale(t); },
    home: cue(2, 0, t => { DOWN.forEach((x, i) => { hit('wood', home(10, x), t + i * .36, .42 - i * .03, .4); if (i % 2) hit('metal', home(15, x), t + i * .36, .2, .4, 1, 2); }); hit('wood', home(5), t + 1.75, .3, .5, .5); }),
  };
})();
