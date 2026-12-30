'use strict';
// 音：しずかな ゆきの よる。小さく、少なく、やわらかく。音声ファイルは使わない。
// 音の表と、ゲームから呼ばれる窓口（Sound.lamp など）だけを置く。仕組みは js/snd/ にある。
const Sound = (() => {
  const D5 = 587.33, B = [[1, 1, 1], [2.005, .16, .6], [4.02, .045, .28]], N = (w, o) => ({ w, ...o });
  // lv は実際の大きさ（LUFS）。さわった時の返事は -28〜-36、背景の音はそれより小さく
  const DEFS = {
    // --- さわった時の返事 ---
    snow: { lv: -36, takes: 4, vary: .5, varyF: 3, varyG: 2, wet: .35, layers: [N('grain', { f: 2600, bp: 1500, bpTo: 900, q: .9, a: .012, d: .13, k: 3 }), N('noise', { lp: 700, a: .02, d: .1, g: .5 }), { f: 1174.66, a: .012, d: .32, g: .16 }] },  // 雪：きゅっ
    puff: { lv: -38, takes: 3, vary: .5, varyF: 4, varyG: 2, wet: .4, layers: [N('noise', { bp: 900, bpTo: 420, q: .7, a: .03, d: .26, k: 3 }), N('grain', { f: 900, hp: 1200, a: .02, d: .2, g: .35 })] },              // もう置けない雪：ふわ
    lamp0: { lv: -28.5, takes: 3, layers: [{ f: D5, modes: B, d: 2.4 }, { f: D5 / 2, a: .09, d: 2.4, g: .33 }] },                                                      // 雪の灯ろう：ぽーん
    lamp1: { lv: -29.5, takes: 3, layers: [{ f: D5, modes: [[1, 1, 1], [2.76, .14, .4], [5.4, .04, .16]], a: .03, d: 2.7 }, N('grain', { f: 60, bp: 3800, q: 5, a: .01, d: .5, g: .25 })] },   // 氷の花：りーん
    lamp2: { lv: -28.5, takes: 3, varyG: .8, layers: [{ f: D5, modes: [[1, 1, 1], [1.5, .10, .8], [2.32, .2, .18], [4.25, .1, .08]], a: .01, d: 1.7 }, N('noise', { bp: 750, q: 1.2, a: .006, d: .05, g: .35 })] },  // 紙ちょうちん：ぽん
    lift: { lv: -33, takes: 3, vary: .3, layers: [{ f: 440, to: D5, modes: [[1, 1, 1], [2, .1, 1]], a: .07, h: .05, d: .5, k: 3 }, N('noise', { bp: 700, bpTo: 1500, q: 1, a: .08, d: .25, g: .25 })] },            // 持ち上げる：ふわっ
    tree: { lv: -32, takes: 4, vary: 0, varyF: 3, varyG: 2, wet: .3, layers: [N('noise', { bp: 640, bpTo: 260, q: .7, a: .09, d: .6, k: 3 }), N('grain', { f: 420, bp: 2100, bpTo: 1200, q: 1, at: .16, a: .05, d: .5, k: 3, g: .5 }), N('noise', { lp: 240, at: .3, a: .03, d: .22, g: 1.1 })] }, // 枝の雪：ふさっ
    crystal: { lv: -30, takes: 3, wet: 1, layers: [0, 1, 2].map(i => ({ f: D5 * 1.5 * [1, 1.25, 1.5][i], modes: [[1, 1, 1], [2.76, .06, .3]], at: i * .16, a: .012, d: 1.6 })) },                              // 結晶：きらら
    star: { lv: -34, takes: 3, wet: 1, cool: .12, layers: [{ f: D5, a: .012, d: 1.2 }, { f: D5 * 2.01, at: .07, a: .02, d: .6, g: .18 }] },                                                 // 星：ち
    moon: { lv: -29, takes: 2, wet: 1, layers: [{ f: 146.83, modes: [[1, 1, 1], [2, .5, .8], [3.01, .22, .5], [4.6, .06, .3]], a: .06, d: 3.2, k: 4 }] },                                        // 月：ほーん
    pet: { lv: -34, takes: 3, vary: .8, layers: [{ f: 110, modes: [[1, 1, 1], [2, .7, 1], [3, .45, 1], [4, .22, 1]], am: [21, .85], a: .18, h: .5, d: .5, k: 3 }] },                                 // なでる：ごろごろ
    aurora: { lv: -30.5, takes: 2, wet: 1, layers: [{ f: D5, modes: [[1, 1, 1], [2, .18, 1], [3, .05, 1]], a: .28, d: 2.8, k: 4 }] },                                                       // オーロラをなぞる
    // --- 動物の返事（さわった時と、明かりに着いた時） ---
    rabbit: { lv: -31, takes: 3, vary: .3, layers: [0, .15].map((at, i) => ({ f: 740 * (1 + i * .19), to: 880, modes: [[1, 1, 1], [2, .1, 1]], at, a: .02, d: .16, k: 3 })) },
    kit: { lv: -32, takes: 3, vary: .4, layers: [0, .12, .24].map(at => ({ f: 880, to: 1174.66, at, a: .015, d: .11, k: 3 })) },
    fox: { lv: -31, takes: 3, vary: .3, layers: [{ f: D5, to: 440, modes: [[1, 1, 1], [2, .3, .7], [3, .12, .5]], a: .02, h: .03, d: .22, k: 3 }, { f: D5, modes: [[1, 1, 1], [2, .2, .7]], at: .26, a: .03, d: .5 }] },
    deer: { lv: -31, takes: 3, vary: .2, layers: [{ f: 440, to: D5, modes: [[1, 1, 1], [2, .22, 1], [3, .06, 1]], vib: [5.5, .25], a: .08, h: .25, d: .7, k: 3 }] },
    owl: { lv: -31, takes: 3, vary: .2, layers: [[0, .1, .28, 1], [.5, .22, .5, .97]].map(([at, h, d, k]) => ({ f: 370 * k, to: 340 * k, modes: [[1, 1, 1], [2, .1, 1]], at, a: .07, h, d, k: 3 })) },
    bear: { lv: -31, takes: 3, vary: .4, layers: [{ f: 98, to: 90, modes: [[1, 1, 1], [2, .7, 1], [3, .5, 1], [4, .3, 1], [5, .15, 1]], am: [9, .3], a: .22, h: .4, d: .9, k: 3 }] },
    seal: { lv: -31, takes: 3, vary: .3, layers: [{ f: 440, to: 520, modes: [[1, 1, 1], [2, .4, 1], [3, .2, .8]], vib: [7, .4], a: .05, h: .12, d: .4, k: 3 }] },
    bird: { lv: -34, takes: 4, vary: .5, layers: [0, .13, .26].map((at, i) => ({ f: 1480 * (1 + i * .06), to: 1660 * (1 + i * .06), at, a: .012, d: .12, k: 3 })) },
    // --- 出来事 ---
    chime: { lv: -30, takes: 2, voices: 8, calm: 0, layers: [{ f: D5, modes: B, a: .03, d: 2.4 }] },                                      // 見つけた／光の糸
    low: { lv: -34, takes: 2, layers: [{ f: 220, modes: [[1, 1, 1], [2, .3, 1], [3, .08, .7]], a: .16, d: 2.2 }] },                         // 影が見えた
    step: { lv: -46, takes: 4, vary: .5, varyF: 4, varyG: 2, wet: .3, voices: 3, layers: [N('grain', { f: 3000, bp: 1300, q: .9, a: .015, d: .1, k: 3 }), N('noise', { lp: 500, a: .012, d: .07, g: .5 })] } // 足あと
  };
  Sfx.define(DEFS); const ANIMALS = ['rabbit', 'kit', 'fox', 'deer', 'owl', 'bear', 'seal', 'bird'], TOUCH = ['snow', 'star', 'tree', 'lamp0', 'moon', 'puff'];
  const V = { rabbit: [587.33, 739.99], kit: [739.99, 880], fox: [440, 587.33], deer: [293.66, 440], owl: [369.99, 293.66], bear: [146.83, 220], seal: [493.88, 440], bird: [1174.66, 1479.98] };
  const P = Sfx.play, r5 = f => f / D5, semi = n => 2 ** (n / 12); let windG = null, lit = false;
  Core.onBuild(ac => { // 雪の夜の「しん」とした空気
    const n = ac.sampleRate * 4 | 0, nb = ac.createBuffer(1, n, ac.sampleRate), d = nb.getChannelData(0), r = RNG(5), m = n / 8 | 0; let q = 0; for (let i = 0; i < n; i++) { q = q * .985 + (r() * 2 - 1) * .015; d[i] = q * 6; } for (let i = 0; i < m; i++) { const k = i / m; d[i] = d[i] * k + d[n - m + i] * (1 - k); }
    const w = ac.createBufferSource(), f = ac.createBiquadFilter(); w.buffer = nb; w.loop = true; w.loopEnd = (n - m) / ac.sampleRate; f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .5; windG = ac.createGain(); windG.gain.value = 0; w.connect(f); f.connect(windG); windG.connect(Core.bus.out); w.start(); windG.gain.setTargetAtTime(.0028, ac.currentTime, 3);
  });
  const baked = typeof document === 'undefined' ? Promise.resolve() : Sfx.bake([...TOUCH, ...Object.keys(DEFS).filter(k => !TOUCH.includes(k)), ...Object.keys(Bgm.defs)]); // さわって最初に鳴る音から焼く
  return {
    DEFS, baked, get ctx() { return Core.ctx; }, build: Core.build, start: Core.poke,
    // さわった時の返事
    tick(pan) { P('snow', { pan }); }, snow(pan) { P('puff', { pan }); }, lift(pan) { P('lift', { pan }); }, fusa(pan) { P('tree', { pan }); }, moon() { P('moon'); }, pet(sp, pan) { P('pet', { pan, rate: sp === 'bear' ? .75 : sp === 'bird' || sp === 'kit' ? 1.9 : 1.3 }); },
    lamp(f, pan, kind, k = 1) { P('lamp' + kind, { pan, rate: r5(f), vol: k }); },
    crystal(v, x) { P('crystal', { pan: x * 1.2 - .6, rate: semi([0, 2, 4, 7, 9, 12, 7, 4][v % 8]) }); },
    star(x) { P('star', { pan: x * 1.2 - .6, rate: semi([7, 9, 12, 14, 16][clamp(x * 5 | 0, 0, 4)]) }); },
    aurora(x) { P('aurora', { pan: x * 1.2 - .6, rate: semi([-12, -10, -8, -5, -3, 0, 2, 4][clamp(x * 8 | 0, 0, 7)]) }); },
    animal(sp, pan, k = 1) { P(sp, { pan, vol: Math.min(1, k * 1.4) }); },
    // 出来事
    found(sp, pan) { const [a, b] = V[sp]; P('chime', { pan, rate: r5(a), vol: .85 }); P('chime', { pan, rate: r5(b), at: .34 }); P('chime', { pan, rate: r5(b * 1.5), at: .72, vol: .4 }); },
    shadow(sp, pan) { P('low', { pan, rate: V[sp][0] / 440 }); }, step(pan, k) { P('step', { pan, vol: k }); },
    thread(f, pan, u) { P('chime', { pan, rate: r5(f), vol: .95 }); P('chime', { pan, rate: r5(f * 1.5), at: .1, vol: .2 + .2 * u }); },
    // 音楽と空気
    night(seed) { lit = false; Bgm.load(seed); }, mood(w) { if (w > 0 && !lit && Core.ready()) { lit = true; Bgm.start(1, 6); } Bgm.mood(w); }, // 最初の明かりが灯ると、音楽が静かに始まる
    hush() { if (!Core.ctx) return; const t = Core.ctx.currentTime, o = Core.bus.out.gain; windG.gain.setTargetAtTime(0, t, .4); Bgm.stop(.6); o.cancelScheduledValues(t); o.setTargetAtTime(.04, t + .3, .45); }, // 山場の直前は、空気の音まで消す
    breathe() { if (!Core.ctx) return; const t = Core.ctx.currentTime, o = Core.bus.out.gain; o.cancelScheduledValues(t); o.setTargetAtTime(1, t, .25); windG.gain.setTargetAtTime(.0033, t, 4); },
    pad(on) { if (on) { Bgm.mood(1); Bgm.start(1.15, 5); } else Bgm.stop(1); }, // オーロラが出たら、続きの周を全部の楽器で
    sleep() { Bgm.end(); [880, 739.99, 587.33, 440, 293.66].forEach((f, i) => P('chime', { rate: r5(f), vol: .5, at: 1.2 + i * .55 })); },
    mute(m) { if (Core.ctx) Core.bus.out.gain.setTargetAtTime(m ? 0 : 1, Core.ctx.currentTime, .1); }, suspend: Core.sleep, resume: Core.wake
  };
})();
