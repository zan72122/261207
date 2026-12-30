// m09 の音の検査に渡す、ゲーム固有の部分。判定と場面は core/sound.mjs（ゲームに依存しない）
export const setup = {
  unlock: 'sky',   // はじめに軽く触る場所（遊びへの影響が小さい物）
  long: 'straw',   // 長押し・連打の相手
  longSec: 150,    // 山場（この遊び方では1分前後で来る）が2回入る長さ
  longOps: [{ hold: 'straw', sec: 4 }, { drag: ['bubble:2', [.3, .3], [.7, .4]], sec: 2 }, { tap: 'sky', times: 3 }, { tap: 'jar', times: 2 }, { mash: 8, sec: 3 }, { wait: 2 }],
};
// 触ったら音で返事をするはずの物。warm … 触る前に待つ秒数（出てくるまで時間がかかる物）
export const things = [ // 触る順番どおり。ストローは玉がふえて背景の音もふえるので最後
  { id: 'jar', name: 'ビン' }, { id: 'bird', name: '鳥' }, { id: 'rabbit', name: 'うさぎ' }, { id: 'bear', name: 'くま' }, { id: 'cat', name: 'ねこ' },
  { id: 'sky', name: '空' }, { id: 'bubble', name: '玉', warm: 10 }, { id: 'lamp', name: 'ランタン', warm: 40 }, { id: 'straw', name: 'ストロー' },
];
