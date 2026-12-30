// c74 の操作列。書き方は core/ops.js の先頭を参照。
const start = { tap: 'center' }, play = [start, { wait: 1.5 }]; // 皿を1回タップすると、本番がはじまる
const L = [.31, .42], R = [.70, .42]; // 皿の左と右
export const cases = [
  { name: '実演の途中で皿をタップ → 本番がはじまる', warm: 2, ops: [{ tap: 'center' }], after: .5, more: { plays: 1 }, back: ['tap'] },
  { name: '実演の途中で唐揚げをドラッグ → 本番がはじまる', warm: 1, ops: [{ drag: ['player', [.35, .5]], sec: .6 }], after: .5, more: { plays: 1 } },
  { name: '指を止めて待つ → 1回目の攻撃でつかまる', warm: .5, ops: [start, { wait: 3.6 }], after: .3, more: { caughts: 1 } },
  { name: '影が止まってからタップで逃げる → 空振り', warm: .5, ops: [start, { until: { locked: 1 }, max: 8 }, { tap: L }], after: 1.6, more: { dodged: 1 }, back: ['snap'] },
  { name: '影が止まってからドラッグで逃げる → 空振り', warm: .5, ops: [start, { until: { locked: 1 }, max: 8 }, { drag: ['player', L], sec: .3 }], after: 1.6, more: { dodged: 1 }, back: ['snap'] },
  { name: '左右に逃げつづけて、粒を集める → 星がつく', warm: .5, ops: [start, ...[L, R, L].flatMap(p => [{ until: { locked: 1 }, max: 8 }, { tap: p }, { wait: 1.3 }]), { drag: ['crumb', L, [.5, .4], R], sec: 1.5 }], after: 1.5, more: { dodged: 2, starsGot: 1 }, back: ['star'] },
  { name: 'つかまったあと「もういちど」 → 実演にもどり、また遊べる', warm: .5, ops: [start, { until: { over: 1 }, max: 10 }, { wait: 1.2 }, { tap: 'again' }, { wait: .5 }, start], after: .5, more: { plays: 2 } },
  { name: 'ひとやすみ → つづける', warm: .5, ops: [...play, { tap: 'pause' }, { wait: 5 }, { tap: 'resume' }, { until: { over: 1 }, max: 10 }], after: .3, more: { caughts: 1 } },
  { name: '止めているあいだに皿をタップ → 動かない', warm: .5, ops: [...play, { tap: 'pause' }, { tap: L }], after: 1 },
  { name: '音のボタン', warm: 1, ops: [{ tap: 'sound' }], after: .2, back: ['sound'] },
  { name: '本番の途中で別アプリへ → 60秒後にもどって「つづける」', warm: .5, ops: [...play, { hide: 60 }, { wait: 1 }, { tap: 'resume' }, { until: { over: 1 }, max: 10 }], after: .3, more: { caughts: 1 } },
  { name: '指を置いたまま別アプリへ（本番中） → もどって遊べる', warm: .5, ops: [...play, { hold: 'player', sec: .3, end: 'none' }, { hide: 10 }, { wait: 1 }, { tap: 'resume' }, { tap: L }], after: 1, back: ['tap'] },
  { name: '指を置いたまま別アプリへ（実演中） → もどって遊べる', warm: 1, ops: [{ hold: 'player', sec: .5, end: 'none' }, { hide: 10 }, { wait: 1 }, start], after: 1, more: { plays: 1 } },
  { name: 'ドラッグの途中で OS に指を取りあげられる → つづきを遊べる', warm: .5, ops: [...play, { drag: ['player', L], sec: .4, end: 'pointercancel' }, { tap: R }], after: 1, back: ['tap'] },
  { name: '2本指：1本目をおいたまま、2本目でタップ', warm: .5, ops: [...play, { together: [[{ hold: 'player', sec: 1.5 }], [{ wait: .4 }, { tap: L }]] }, { tap: R }], after: 1, back: ['tap'] },
  { name: '起動しおわる前にタップ', early: [[.5, .5], [.2, .4]], warm: 1, ops: [start], after: .6, more: { plays: 1 } },
  { name: '皿の外をタップ → ふちへ跳ぶ', warm: .5, ops: [...play, { tap: [.03, .6] }], after: 1, back: ['tap'] },
];
export const moments = [{ name: '実演（1秒）', until: { t: 1 } }];
export const keyThings = ['player', 'plate', 'pause', 'sound'];
export const monkeyThings = ['player', 'plate', 'crumb', 'again', 'resume', 'center'];
export const autoKinds = ['land', 'snap', 'star', 'burst'];
export const lost = [{ name: '本番の途中で', before: [start, { until: { locked: 1 }, max: 8 }] }];
export const keep = [];
export const soakOps = [start, { until: { locked: 1 }, max: 8 }, { tap: L }, { wait: 1.2 }, { drag: ['player', R], sec: .8 }, { tap: 'again' }];
