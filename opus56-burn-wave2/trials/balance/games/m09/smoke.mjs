// m09 の操作列。書き方は core/ops.js の先頭を参照。
// more … 同じ種・同じ時刻で「何もしなかった場合」とくらべて、最低これだけ増えていること
// back … この種類の「返事」（音や光）が、何もしなかった場合より多いこと
export const cases = [
  { name: 'ストローをタップ → 玉が9個', warm: 2, ops: [{ tap: 'straw' }], after: .8, more: { born: 6 }, back: ['blow'] },
  { name: 'ストローを3秒長押し → 出続ける', warm: 2, ops: [{ hold: 'straw', sec: 3 }], after: .3, more: { born: 15 } },
  { name: 'ストローから右上へドラッグ → 向きを変えて出続ける', warm: 2, ops: [{ drag: ['straw', [.5, .2]], sec: 2 }], after: .3, more: { born: 10 } },
  { name: '空をドラッグ → 風', warm: 8, ops: [{ drag: ['sky', [.8, .35]], sec: .7 }], after: .5, differ: true },
  { name: '何もない所をタップ → 返事', warm: 8, ops: [{ tap: 'sky' }], after: .3, back: ['touch'] },
  { name: '玉をタップ → はずむ', warm: 10, ops: [{ tap: 'bubble' }], after: .3, back: ['touch'] },
  { name: '玉をつかんで集める → 合体がふえる', warm: 12, ops: [{ drag: ['bubble:2', [.3, .3], [.7, .3], [.7, .5], [.3, .5], [.5, .25]], sec: 6 }], after: 1, more: { merges: 3 } },
  { name: 'ビンをタップ', warm: 5, ops: [{ tap: 'jar' }], after: .3, back: ['chime'] },
  ...['bird', 'rabbit', 'bear', 'cat'].map(a => ({ name: `動物をタップ: ${a}`, warm: 5, ops: [{ tap: a }], after: .3, back: ['animal'] })),
  { name: 'ランタンをタップ', warm: 40, ops: [{ tap: 'lamp' }], after: .3, back: ['chime'] },
  { name: '山場の玉をタップ', warm: 0, ops: [{ until: { climaxT: 4 }, max: 120 }, { tap: 'hero' }], after: .3, back: ['chime'], control: 'ops-without-last' },
  { name: '山場のあいだにストロー', warm: 0, ops: [{ until: { climaxT: 4 }, max: 120 }, { tap: 'straw' }], after: 1.5, more: { born: 5 }, control: 'ops-without-last' },
  { name: '空まで引いた画でストロー', warm: 0, ops: [{ until: { climaxT: 12 }, max: 120 }, { tap: 'straw' }], after: 1.5, more: { born: 5 }, control: 'ops-without-last' },
  { name: '2本指：ストロー長押し＋玉をつかむ', warm: 12, ops: [{ together: [[{ hold: 'straw', sec: 3 }], [{ wait: .5 }, { drag: ['bubble:2', [.7, .3], [.5, .5]], sec: 2 }]] }], after: 1.5, more: { born: 14 } },
  { name: '2本指で、同じ玉をつかむ', warm: 14, ops: [{ together: [[{ hold: 'bubble:2', sec: 2 }], [{ wait: .3 }, { hold: 'bubble:2', sec: 1 }]] }], after: 1.5 },
  { name: '長押しの途中で OS に指を取りあげられる', warm: 5, ops: [{ hold: 'straw', sec: 1.2, end: 'pointercancel' }], after: 3 },
  { name: '玉をつかんだまま別アプリへ → 60秒後にもどる', warm: 14, ops: [{ hold: 'bubble:2', sec: .6, end: 'none' }, { hide: 60 }], after: 3 },
  { name: 'ストロー長押しのまま別アプリへ → もどる', warm: 5, ops: [{ hold: 'straw', sec: .8, end: 'none' }, { hide: 5 }], after: 3 },
  { name: 'ストローを1秒に12回連打', warm: 3, ops: [{ tap: 'straw', times: 60, sec: .035, gap: .045 }], after: 2, more: { born: 40 } },
  { name: '画面の四すみをタップ', warm: 6, ops: [{ tap: [.001, .001] }, { tap: [.999, .001] }, { tap: [.001, .999] }, { tap: [.999, .999] }], after: .5, back: ['touch'] },
  { name: '一度も触らずに70秒', ops: [{ wait: 70 }], still: true },
  { name: '起動しおわる前にタップ', early: [[.5, .5], [.2, .4]], warm: 1, ops: [{ tap: 'straw' }], after: 1.5, more: { born: 6 } },
];
// 返事の地図：この場面で、画面を格子に区切ってぜんぶ触る
export const moments = [
  { name: 'はじめ（2秒）', until: { t: 2 } }, { name: '庭（25秒）', until: { t: 25 } }, { name: '山場・ながめる', until: { climaxT: 4 } }, { name: '山場・昇る', until: { climaxT: 9.5 } }, { name: '山場・ほどける', until: { climaxT: 13 } }, { name: '夕やけの庭', until: { phase: 1, t: 85 } },
];
export const keyThings = ['straw', 'jar', 'bird', 'rabbit', 'bear', 'cat']; // いつでも指で触れるはずの物
export const autoKinds = ['auto', 'born', 'merge', 'level', 'pearl', 'lamp', 'flower', 'climax', 'rise', 'bloom', 'after', 'fuse', 'bigpearl']; // 触らなくても起きる出来事
// 描画が止められる瞬間（それぞれ、この操作のすぐ後に落とす）
export const lost = [
  { name: 'ふつうの庭で', before: [{ wait: 20 }] },
  { name: '玉をつかんでいる最中に', before: [{ wait: 12 }, { hold: 'bubble:2', sec: .5, end: 'none' }] },
  { name: 'ランタンへ光が飛んでいる最中に', before: [{ until: { grown: 1 }, max: 120 }] },
  { name: '山場の最中に', before: [{ until: { climaxT: 5 }, max: 120 }] },
  { name: '山場ではじけた直後に', before: [{ until: { climaxT: 12 }, max: 120 }] },
  { name: 'ビンが300粒になった瞬間に', before: [{ hold: 'straw', sec: 40, end: 'none' }, { until: { pearls: 300 }, max: 120 }] },
];
export const keep = ['born', 'grown', 'climaxes', 'jars', 'lampsLit', 'flowersDue']; // 続きから遊ぶとき、減ってはいけない物
