// m09 の、撮る場面（core/pics.mjs が使う）。操作の書き方は core/ops.js の先頭を参照。
export default {
  viewport: { width: 597, height: 417 }, // 本番（1194×834）の半分。描くのに1コマ1〜3秒かかるため
  runs: [
    { name: '庭', steps: [
      { name: 'はじめ', n: 3, ops: [{ wait: 1 }] },
      { name: '玉をつかんでいる最中', ops: [{ wait: 11 }, { drag: ['bubble:2', [.6, .35]], sec: 1, end: 'none' }], n: 3 },
      { name: '空をなぞっている最中', ops: [{ drag: ['sky', [.3, .3], [.8, .25]], sec: .6, end: 'none' }] },
      { name: '25秒', ops: [{ until: { t: 25 } }] },
    ] },
    { name: '山場', steps: [
      { name: '集まる', ops: [{ until: { climaxT: 1.2 } }] }, { name: 'ながめる', ops: [{ until: { climaxT: 4.5 } }] }, { name: '昇る', ops: [{ until: { climaxT: 9.5 } }] }, { name: 'ひらく', n: 3, ops: [{ until: { climaxT: 11.7 } }] }, { name: 'ほどける', ops: [{ until: { climaxT: 13.2 } }] }, { name: '庭へもどる', ops: [{ until: { climaxT: 16.5 } }] },
    ] },
    { name: '時刻', steps: [
      { name: '夕やけ', ops: [{ until: { climaxes: 1 }, max: 200 }, { until: { phase: 1 }, max: 60 }, { wait: 3 }] }, { name: '夜', ops: [{ until: { climaxes: 2 }, max: 200 }, { until: { phase: 2 }, max: 60 }, { wait: 3 }] }, { name: '朝やけ', ops: [{ until: { climaxes: 3 }, max: 200 }, { until: { phase: 3 }, max: 60 }, { wait: 3 }] },
    ] },
    { name: 'ビン', steps: [{ name: '1本めが閉まる', ops: [{ hold: 'straw', sec: 60, end: 'none' }, { until: { jars: 1 }, max: 300 }] }, { name: '3本ならぶ', ops: [{ hold: 'straw', sec: 1, end: 'none' }, { until: { jars: 3 }, max: 900 }] }] },
  ],
  sizes: [[417, 597], [295, 417]], // 縦、画面2分割
  sweeps: [
    { name: '続けて撮る：遊んでいる庭', to: [{ wait: 14 }], during: [{ drag: ['bubble:2', [.5, .3], [.7, .4]], sec: 1 }, { tap: 'straw' }, { tap: 'sky' }], frames: 90 },
    { name: '続けて撮る：山場のほどける所', to: [{ until: { climaxT: 11 } }], frames: 60 },
  ],
  passes: [{ name: '庭', ops: [{ wait: 25 }] }, { name: '山場', ops: [{ until: { climaxT: 5 } }] }],
  lines: {},
};
