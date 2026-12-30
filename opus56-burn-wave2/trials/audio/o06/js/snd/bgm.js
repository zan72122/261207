'use strict';
// 演奏：Compose の譜面を、焼いておいた楽器で鳴らす。予約は少し先まで済ませ、描画が重くても途切れないようにする。
const Bgm = (() => {
  // 楽器も効果音と同じ「層の表」。高さちがいを2つずつ焼き、間は再生の速さで合わせる
  const hz = m => 440 * 2 ** ((m - 69) / 12), T = (o, f) => ({ takes: 1, vary: 0, ...o, layers: f });
  const INST = {
    box: [[74, 86], f => T({ lv: -34 }, [{ f, modes: [[1, 1, 1], [2.005, .2, .55], [4.02, .06, .25]], a: .006, d: 2.4 }])],            // オルゴール
    flute: [[74, 86], f => T({ lv: -36 }, [{ f, modes: [[1, 1, 1], [2, .13, 1], [3, .03, 1]], vib: [4.4, .12], a: .11, h: .35, d: 1.3, k: 3.5 }, { w: 'noise', bp: f * 2, q: 3, a: .08, h: .2, d: .6, g: .10 }])], // ほそい笛
    harp: [[62, 74], f => T({ lv: -34 }, [{ f, modes: [[1, 1, 1], [2, .5, .6], [3, .26, .42], [4, .12, .3], [5, .06, .2]], a: .005, d: 1.9, k: 5.5 }])],  // つまびく弦
    glass: [[74, 86], f => T({ lv: -35.5 }, [{ f, modes: [[1, 1, 1], [2.76, .12, .35], [5.4, .03, .15]], am: [5.2, .18], a: .035, d: 3 }])],  // グラスのふち
    pad: [[57, 66], f => T({ lv: -41 }, [{ f: f * .998, modes: [[1, 1, 1], [2, .16, 1]], a: .9, h: 1.1, d: 1.9, k: 2.5 }, { f: f * 1.003, modes: [[1, .8, 1], [3, .04, 1]], a: 1.1, h: .9, d: 1.9, k: 2.5 }])],
    bass: [[50], f => T({ lv: -39 }, [{ f, modes: [[1, 1, 1], [2, .42, .7], [3, .16, .5]], a: .05, h: .3, d: 2.1, k: 3.5 }])]
  };
  const AHEAD = .8, bus = {}; let song = null, cyc = null, idx = 0, t0 = 0, n = 0, on = false, warm = 0, active = { pad: 1, bass: 1 }, seg = -1, log = null, want = [0, 1];
  const defs = {}; for (const i in INST) for (const b of INST[i][0]) defs[i + b] = INST[i][1](hz(b)); Sfx.define(defs);
  Core.onBuild(c => { bus.g = c.createGain(); bus.g.gain.value = 0; bus.g.connect(Core.bus.out); const s = c.createGain(); s.gain.value = .9; bus.g.connect(s); s.connect(Core.bus.rev); if (on) ramp(...want); }); // BGM は1本の束にまとめ、いつでも一度に静かにできる
  const ramp = (v, sec) => { want = [v, sec]; /* 最初の操作より前に start されても、配線ができた時に掛け直す */ const c = Core.ctx; if (!c || !bus.g) return; bus.g.gain.cancelScheduledValues(c.currentTime); bus.g.gain.setTargetAtTime(v, c.currentTime, sec / 3); };
  function note(e, when) { const B = INST[e.i][0], b = B.reduce((p, q) => Math.abs(q - e.m) < Math.abs(p - e.m) ? q : p); Sfx.play(e.i + b, { free: true, when, rate: 2 ** ((e.m - b) / 12), vol: e.v, pan: e.part === 'acc' ? .3 : e.part === 'lead' ? -.12 : 0, wet: 0, to: bus.g }); }
  function tick() {
    const c = Core.ready(); if (!on || !c) return; const now = c.currentTime, E = song.sec / song.len;
    if (t0 < 0) t0 = now + .15;
    for (let guard = 0; guard < 400; guard++) {
      if (!cyc) { cyc = song.cycle(n); idx = 0; seg = -1; if (log) log.push([t0, n]); }
      if (idx >= cyc.ev.length) { const end = t0 + song.sec; if (end > now + AHEAD) return; t0 = end; n++; cyc = null; continue; } // 次の周へ
      const e = cyc.ev[idx], at = t0 + e.b * E; if (at > now + AHEAD) return; idx++;
      const g = e.b / 24 | 0; if (g !== seg) { seg = g; active = { pad: 1, bass: 1, lead: warm > .06, acc: warm > .35 }; } // 明かりが増えると楽器が増える。入るのは4小節の頭から
      if (active[e.part] && at > now - .1) note(e, Math.max(at, now)); // 遅れすぎた音は、まとめて鳴らさず捨てる
    }
  }
  let timer = 0; const run = () => { if (!timer && typeof setInterval === 'function') timer = setInterval(tick, 150); tick(); };
  return {
    INST, defs, bus, tick, get n() { return n; }, get on() { return on; }, set log(a) { log = a; },
    load(seed, mode) { song = Compose.song(seed, mode); cyc = null; n = 0; warm = 0; on = false; t0 = -1; },
    start(vol = 1, sec = 6) { if (!song || on) return; on = true; t0 = -1; cyc = null; ramp(vol, sec); run(); },
    mood(w) { warm = Math.max(warm, w); },                 // 0〜1。大きいほど楽器が増える
    stop(sec = 1) { if (on) n++; on = false; cyc = null; ramp(0, sec); }, // 静かにする。次に start すると、次の周の頭から
    end() { if (!on) return; const c = Core.ready(); on = false; cyc = null; if (!c) return; const t = c.currentTime + AHEAD; [[50, 'bass', .9], [57, 'pad', .9], [62, 'pad', .8], [66, 'pad', .8]].forEach(([m, i, v]) => note({ i, m, v, part: i }, t)); n++; bus.g.gain.setTargetAtTime(0, t + 2.4, 1); } // 主和音で終わる
  };
})();
