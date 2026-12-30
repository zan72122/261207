// 共通部品（ページ側）。自動で遊ぶ「遊び手」。どれも、画面に見えている物だけを手がかりにする。
//  単調な遊び手 … idle（放置）、mash（でたらめ連打）、one（1つの物だけ連打）
//  人の限界を入れた遊び手 … childA（はじめて）、childB（ふつう）、childC（なれた子）。むずかしさの判定は、この3人だけで行う
//  精密な遊び手 … ace（ねらいも間合いも正確）。むずかしさには使わず、抜け道さがしに使う
(() => {
  const K = window.__K, O = window.__OPS;
  // react: 見てから触るまで（秒） every: 次に触るまでの間（秒） aim: ねらいのずれ（画面の高さ834に対するpx） goal: 目的に向かう割合 lapse: ぼんやりする割合
  const PEOPLE = {
    childA: { react: .6, every: 2.2, aim: 38, goal: .10, lapse: .25 },
    childB: { react: .4, every: 1.2, aim: 24, goal: .40, lapse: .12 },
    childC: { react: .3, every: .6, aim: 14, goal: .80, lapse: .04 },
    ace: { react: .1, every: .15, aim: 0, goal: 1, lapse: 0 },
  };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r() * .999999)) * Math.cos(6.2831853 * r());
  function* person(p, game, rnd, log) {
    const used = {}, u = innerHeight / 834, jig = q => q && { x: q.x + gauss(rnd) * p.aim * u, y: q.y + gauss(rnd) * p.aim * u }; let t = 0; const wait = function* (s) { const n = Math.max(1, Math.round(s * 60)); for (let i = 0; i < n; i++) { t++; yield; } };
    yield* wait(p.every * (.5 + rnd()));
    for (;;) {
      if (rnd() < p.lapse) yield* wait(1 + 2 * rnd());
      let o = null, id = ''; if (rnd() < p.goal) { o = game.plan(rnd); id = o ? 'plan:' + (o.id || '') : ''; }
      if (!o) { // 目につく物から選ぶ。同じ物は、触るたびに少し飽きる（30秒でもどる）
        const L = game.options(rnd); let sum = 0; for (const q of L) { const w = used[q.id]; q.w = q.pull * (w ? Math.max(.12, Math.pow(.6, w.n) + (t - w.t) / 1800) : 1); sum += q.w; }
        let r = rnd() * sum; o = L[L.length - 1]; for (const q of L) { r -= q.w; if (r <= 0) { o = q; break; } } if (!o) { yield* wait(.3); continue; } id = o.id; const w = used[id] || (used[id] = { n: 0, t: 0 }); w.n = t - w.t > 1800 ? 1 : w.n + 1; w.t = t;
      }
      // 場所を決めてから react 秒おくれて触る（動く物には、その分だけ遅れる）
      const act = Object.assign({}, o); delete act.id; delete act.pull; delete act.w; const pts = (act.drag || [act.tap || act.hold]).map(q => jig(O.place(q, rnd))); if (pts.some(q => !q)) { yield* wait(.2); continue; }
      if (act.drag) act.drag = pts; else if (act.tap) act.tap = pts[0]; else act.hold = pts[0]; if (act.sec) act.sec *= .7 + .6 * rnd();
      yield* wait(p.react); if (log) log.push([+(K.T.frames / 60).toFixed(2), id]); for (const _ of O.op(act, 1, rnd)) { t++; yield; }
      yield* wait(p.every * (.4 + 1.2 * rnd()));
    }
  }
  function* mash(rate, rnd, spot, log) { const per = Math.round(60 / rate); for (let i = 0; ; i++) { if (i % per === 0) { const p = spot(rnd); if (p) { K.hand.press(1, p.x, p.y); if (log) log.push([+(K.T.frames / 60).toFixed(2), 'mash']); } } if (i % per === 5) K.hand.lift(1); yield; } }
  function* idle() { for (;;) yield; }
  const make = (name, game, rnd, log, tweak) => name === 'idle' ? idle() : name === 'mash' ? mash(4, rnd, r => ({ x: r() * innerWidth, y: r() * innerHeight }), log) : name === 'one' ? mash(4, rnd, r => O.place(game.one, r), log) : person(Object.assign({}, PEOPLE[name], tweak), game, rnd, log);

  // 1回ぶんの遊び。goal … 数えると「山場」になる状態の名前、busy … 山場のあいだ 1 になる状態の名前
  async function session({ who, seed, secs, goal, busy, every = 10, tweak }) {
    if (!await K.boot()) return { dead: true }; const A = window.__ADAPTER, game = window.__PLAY, rnd = K.mulberry(seed * 104729 + 3), log = [], g = make(who, game, rnd, log, tweak), N = Math.round(secs * 60), w = O.watcher();
    let prev = A.state(), start = prev, first = null, openAt = 0; const gaps = [], series = [];
    for (let f = 1; f <= N; f++) {
      g.next(); await K.frame(); const s = A.state(), sec = f / 60; if (s[goal] > prev[goal]) { if (first === null) first = sec; else if (openAt !== null) gaps.push(+(sec - openAt).toFixed(2)); openAt = null; } if (busy && prev[busy] && !s[busy]) openAt = sec; if (!busy && s[goal] > prev[goal]) openAt = sec; prev = s;
      if (f % 30 === 0) w.look(f % 300 === 0); if (f % (every * 60) === 0) series.push(s); if (f % 1800 === 0) await K.rest();
    }
    const count = {}; for (const [, id] of log) count[id] = (count[id] || 0) + 1; return { who, seed, first, gaps, end: prev, start, series, acts: log.length, actsBeforeFirst: first === null ? log.length : log.filter(q => q[0] <= first).length, count, broken: w.found, errors: K.T.errors };
  }
  window.__HANDS = { session, make, PEOPLE };
})();
