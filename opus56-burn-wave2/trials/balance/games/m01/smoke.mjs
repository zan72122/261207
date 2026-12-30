// m01 の操作列。書き方は core/ops.js の先頭を参照。
// m09 と違い、触らないと先へ進まないゲームなので、各場面まで「作って進む」下ごしらえの操作を先に置く
const zig = [[.2, .8], [.8, .8], [.8, .6], [.2, .6], [.2, .7], [.8, .7], [.75, .5], [.25, .5]];
export const small = [{ drag: ['ball', [.35, .75], [.65, .75]], sec: 1.6 }];                              // 少し転がす
export const roll = [{ drag: ['ball', ...zig], sec: 10 }];                                                // しっかり転がす
export const body = [...roll, { drag: ['ball', 'home'], sec: 1.5 }, { until: { phase: 1, ballR: .3 }, max: 8 }, { wait: .5 }]; // 体ができて、次の雪玉が出るまで
export const head = [...body, { drag: ['ball', ...zig], sec: 9 }];                                        // 頭にする雪玉を育てる
export const deco = [...head, { drag: ['ball', 'home'], sec: 1.5 }, { until: { onTray: 14 }, max: 12 }, { wait: .3 }]; // 飾りが並ぶまで
const IDS = ['eyeL', 'hat', 'nose', 'armL', 'cheekL', 'scarf', 'eyeR', 'btn0', 'mouth', 'btn1', 'bell', 'btn2', 'armR', 'cheekR'];
export const wake = [...deco, ...IDS.map(tap => ({ tap }))];                                              // 14個ぜんぶ付ける
export const party = [...wake, { until: { parties: 1 }, max: 80 }];                                       // 全員そろって踊る
export const seed = [...party, { until: { seed: 1 }, max: 15 }, { wait: .5 }];                            // 新しい雪玉が来る
export const again = [...seed, { drag: ['seed', [.3, .7]], sec: 1 }, { wait: 1 }];                        // 作り直しを始める
const last = { control: 'ops-without-last' };

export const cases = [
  { name: '雪玉を転がす → 大きくなり、動物が顔を出す', warm: 1, ops: small, after: .3, more: { snow: .1, invited: 1 }, back: ['roll'] },
  { name: '雪の上をタップ → 雪玉が寄ってくる', warm: 1, ops: [{ tap: [.25, .75] }], after: 2, more: { snow: .05 }, back: ['soft'] },
  { name: '木をタップ', warm: 1, ops: [{ tap: 'tree' }], after: .3, back: ['soft'] },
  { name: '茂みをタップ', warm: 1, ops: [{ tap: 'bush' }], after: .3, back: ['soft'] },
  { name: 'ランタンをタップ', warm: 1, ops: [{ tap: 'lamp' }], after: .3, back: ['note'] },
  { name: '顔を出した動物をタップ', warm: 1, ops: [...small, { tap: 'animal' }], after: .3, back: ['voice'], ...last },
  { name: '育った雪玉を輪へ運ぶ → 体になる', warm: 1, ops: [...roll, { drag: ['ball', 'home'], sec: 1.5 }], after: 3, more: { phase: 1 }, back: ['thud'], ...last },
  { name: '頭を体へ運ぶ → 乗って、飾りが14個並ぶ', warm: 1, ops: [...head, { drag: ['ball', 'home'], sec: 1.5 }], after: 7, more: { phase: 1, onTray: 14 }, ...last },
  { name: '飾りをタップ → 飛んでいって付く', warm: 1, ops: [...deco, { tap: 'hat' }], after: 1, more: { on: 1 }, back: ['swish'], ...last },
  { name: '飾りをドラッグして離す → 付く', warm: 1, ops: [...deco, { drag: ['scarf', 'man'], sec: 1 }], after: 1, more: { on: 1 }, back: ['swish'], ...last },
  { name: '付いた飾りをタップ → 着せ替え', warm: 1, ops: [...deco, { tap: 'nose' }, { wait: 1 }, { tap: 'worn' }], after: .3, back: ['note'], ...last },
  { name: '14個ぜんぶ付ける → 目をさまし、動物が8匹以上集まって踊る', warm: 1, ops: [...deco, { together: [IDS.map(tap => ({ tap }))] }], after: 50, more: { on: 14, parties: 1, joined: 8 }, back: ['tada'], ...last },
  { name: '踊っている動物をタップ', warm: 1, ops: [...party, { tap: 'animal' }], after: .3, back: ['voice'], ...last },
  { name: '踊っている雪だるまをタップ → 大ジャンプ', warm: 1, ops: [...party, { tap: 'man' }], after: .3, differ: true, ...last },
  { name: '踊りの場面で雪をなぞる → 線が描ける', warm: 1, ops: [...party, { drag: [[.3, .93], [.7, .93]], sec: 1 }], after: .3, back: ['roll'], ...last },
  { name: '新しい雪玉をドラッグ → 作り直し', warm: 1, ops: [...seed, { drag: ['seed', [.3, .7]], sec: 1 }], after: 1, more: { cycle: 1 }, ...last },
  { name: '新しい雪玉をタップ → 作り直し', warm: 1, ops: [...seed, { tap: 'seed' }], after: 1, more: { cycle: 1 }, ...last },
  { name: '作り直しの途中で、前の雪だるまの場所へ雪玉を押しつける', warm: 1, ops: [...again, { drag: ['ball', [.2, .3], [.5, .3], [.1, .4]], sec: 4 }], after: 2, more: { snow: .1 }, ...last },
  { name: '2本指：転がしながら、もう1本で木をタップ', warm: 1, ops: [{ together: [[{ drag: ['ball', [.35, .75], [.65, .75]], sec: 2 }], [{ wait: .5 }, { tap: 'tree', times: 3 }]] }], after: .3, more: { snow: .1 }, back: ['soft'] },
  { name: '2本指：飾りを持ったまま、もう1本で別の飾りをタップ', warm: 1, ops: [...deco, { together: [[{ drag: ['hat', 'man'], sec: 2 }], [{ wait: .5 }, { tap: 'nose' }]] }], after: 1, more: { on: 2 }, ...last },
  { name: '2本指で、同じ飾りをつかむ', warm: 1, ops: [...deco, { together: [[{ hold: 'hat', sec: 2 }], [{ wait: .5 }, { tap: 'hat' }]] }], after: 1.5, more: { on: 1 }, ...last },
  { name: '飾りを運ぶ途中で OS に指を取りあげられる', warm: 1, ops: [...deco, { drag: ['hat', 'man'], sec: 1, end: 'pointercancel' }], after: 3, differ: true, ...last },
  { name: '飾りを持ったまま別アプリへ → 60秒後にもどる', warm: 1, ops: [...deco, { drag: ['hat', [.5, .3]], sec: 1, end: 'none' }, { hide: 60 }], after: 6, differ: true },
  { name: '転がしたまま別アプリへ → もどる', warm: 1, ops: [{ drag: ['ball', [.35, .75], [.65, .75]], sec: 1.5, end: 'none' }, { hide: 5 }], after: 4, more: { snow: .1 } },
  { name: '飾りを1秒に12回連打', warm: 1, ops: [...deco, { tap: 'item', times: 40, sec: .035, gap: .045 }], after: 3, more: { on: 14 }, ...last },
  { name: '画面の四すみをタップ', warm: 1, ops: [{ tap: [.001, .001] }, { tap: [.999, .001] }, { tap: [.001, .999] }, { tap: [.999, .999] }], after: .5, back: ['soft'] },
  { name: '起動しおわる前にタップ', early: [[.5, .5], [.2, .4]], warm: 1, ops: small, after: .3, more: { snow: .1 } },
];
// 返事の地図：before … その場面まで進む操作（共通部品の until だけでは、m01 は先へ進まない）
export const moments = [
  { name: '雪玉ころがし・はじめ', until: { t: 2 } }, { name: '雪玉ころがし・頭', before: head }, { name: '飾りつけ', before: deco }, { name: '踊り', before: party }, { name: '作り直しのはじめ', before: again },
];
export const keyThings = ['ball', 'animal', 'lamp', 'tree'];
export const monkeyThings = ['ball', 'home', 'item', 'item', 'man', 'worn', 'seed', 'snow']; // でたらめ操作が狙う物
export const starts = [[], head, deco, party];                                              // でたらめ操作を始める場面
export const screenMoments = [{ name: 'はじめ', before: [{ wait: 3 }], things: ['ball'] }, { name: '飾りつけ', before: deco, things: IDS }, { name: '作り直し', before: seed, things: ['seed'] }];
export const autoKinds = [];   // m01 の音は、触ったときも自動のときも同じ種類なので、種類では分けられない
export const lost = [{ name: '雪玉ころがしで', before: [{ wait: 1 }, ...body] }, { name: '飾りつけの途中で', before: [{ wait: 1 }, ...deco, { tap: 'hat' }, { wait: 1 }] }, { name: '踊りの場面で', before: [{ wait: 1 }, ...party] }];
export const lostMode = 'inplace'; // m01 は読み直さず、その場で描画を作り直す（three.js の仕組み）
export const turnOps = [{ wait: 1 }, ...deco, { drag: ['hat', [.5, .3]], sec: 1, end: 'none' }]; // 飾りを持ったまま、画面の向きを変える
export const keep = ['cycle', 'decor'];
export const soakOps = [...again.slice(0, -1), { wait: 1 }];
