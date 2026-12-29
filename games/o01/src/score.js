// もりの おとあつめ — 楽譜と規則（音の設計の正本）
// 1周 = 2小節 = はねる8分音符16こ。すべての役がこの輪の上に乗る。
export const TRACKS = ['wood', 'leaf', 'frog', 'acorn', 'drop', 'bird', 'bell', 'owl'];
const C = [0, 4, 7], G = [7, 11, 2], Am = [9, 0, 4], Em = [4, 7, 11], F = [5, 9, 0], Dm = [2, 5, 9], Bb = [10, 2, 5];
const ch = (pc, bass) => ({ pc, bass });
// 主題 [拍の位置(8分), 音の高さ(MIDI), 長さ]
const themeA = [
  [[0, 76, 2], [2, 76, 1], [3, 77, 1], [4, 79, 2], [6, 72, 2]],
  [[0, 74, 2], [2, 74, 1], [3, 76, 1], [4, 74, 2], [6, 67, 2]],
  [[0, 72, 2], [2, 72, 1], [3, 74, 1], [4, 76, 2], [6, 69, 2]],
  [[0, 71, 2], [2, 72, 1], [3, 71, 1], [4, 67, 4]],
  [[0, 69, 2], [2, 72, 1], [3, 69, 1], [4, 77, 2], [6, 76, 2]],
  [[0, 76, 2], [2, 74, 1], [3, 72, 1], [4, 79, 4]],
  [[0, 81, 2], [2, 79, 1], [3, 77, 1], [4, 76, 2], [6, 74, 2]],
  [[0, 74, 2], [2, 76, 1], [3, 74, 1], [4, 71, 4]],
];
const themeB = [
  [[0, 72, 3], [3, 74, 1], [4, 76, 4]], [[0, 79, 3], [3, 76, 1], [4, 72, 4]],
  [[0, 72, 3], [3, 69, 1], [4, 69, 2], [6, 72, 2]], [[0, 74, 6], [6, 71, 2]],
  [[0, 72, 3], [3, 74, 1], [4, 76, 2], [6, 79, 2]], [[0, 81, 3], [3, 79, 1], [4, 76, 4]],
  [[0, 77, 2], [2, 76, 1], [3, 74, 1], [4, 72, 2], [6, 69, 2]], [[0, 71, 2], [2, 74, 2], [4, 74, 4]],
];
const themeC = [
  [[0, 76, 4], [4, 72, 2], [6, 74, 2]], [[0, 76, 4], [4, 81, 4]], [[0, 79, 4], [4, 76, 2], [6, 72, 2]], [[0, 74, 6], [6, 72, 2]],
  [[0, 69, 4], [4, 72, 2], [6, 76, 2]], [[0, 77, 3], [3, 76, 1], [4, 72, 4]], [[0, 74, 2], [2, 77, 2], [4, 81, 2], [6, 77, 2]], [[0, 79, 4], [4, 74, 4]],
];
// 朝 → 夕やけ → 星の夜。遊ぶたびに森の気分（調子・速さ・和音・主題）が変わる
export const MOODS = [
  { bpm: 108, swing: .6, key: 0, theme: themeA,
    prog: [ch(C, 48), ch(G, 47), ch(Am, 45), ch(Em, 43), ch(F, 41), ch(C, 40), ch(Dm, 38), ch(G, 43)],
    mid: [ch(Am, 45), ch(Em, 43), ch(F, 41), ch(C, 48), ch(Dm, 38), ch(Am, 45), ch(F, 41), ch(G, 43)] },
  { bpm: 100, swing: .62, key: -3, theme: themeB,
    prog: [ch(Am, 45), ch(C, 48), ch(F, 41), ch(G, 43), ch(Am, 45), ch(C, 40), ch(Dm, 38), ch(G, 43)],
    mid: [ch(F, 41), ch(G, 43), ch(Em, 40), ch(Am, 45), ch(F, 41), ch(C, 40), ch(Dm, 38), ch(G, 43)] },
  { bpm: 92, swing: .56, key: 2, theme: themeC,
    prog: [ch(C, 48), ch(Am, 45), ch(C, 48), ch(G, 47), ch(F, 41), ch(F, 41), ch(Dm, 38), ch(G, 43)],
    mid: [ch(Am, 45), ch(F, 41), ch(C, 48), ch(G, 43), ch(Am, 45), ch(F, 41), ch(Dm, 38), ch(G, 43)] },
];
const PENTA = [0, 2, 4, 7, 9];
// 役ごとの規則：lanes=さわった場所の高さ→音の元の高さ / steps=鳴ってよい位置 / min..max=2小節の音数
const all = [...Array(16).keys()];
export const ROLE = {
  wood:  { lanes: [79, 84, 88], fixed: true, steps: all, min: 5, max: 9, gain: 0.72, send: .2, call: .5,
    tpl: [[0, 3, 4, 6, 8, 11, 12, 14], [2, 3, 6, 10, 11, 14], [0, 2, 3, 6, 10, 12, 13, 14]] },
  leaf:  { lanes: [0, 1, 1], fixed: true, steps: all, min: 5, max: 9, gain: 0.6, send: .1, call: .55,
    tpl: [[2, 6, 10, 14, 15], [1, 2, 6, 9, 10, 14], [2, 3, 6, 10, 11, 14]] },
  frog:  { bass: true, lanes: [0, 1, 2], steps: [0, 3, 4, 6, 7, 8, 11, 12, 14, 15], min: 4, max: 6, gain: 0.34, send: .1, call: .55, must: [0, 8],
    tpl: [[0, 4, 8, 12], [0, 3, 6, 8, 12], [0, 6, 8, 11, 14]] },
  acorn: { lanes: [64, 67, 72, 76, 79], steps: all, min: 5, max: 8, gain: 0.62, send: .16, call: .5,
    tpl: [[0, 2, 3, 6, 8, 10, 11, 14], [0, 3, 4, 7, 8, 11, 12], [2, 4, 6, 10, 12, 13]] },
  drop:  { lanes: [76, 79, 84, 88, 91], steps: all, min: 4, max: 8, gain: 0.52, send: .34, call: .5,
    tpl: [[1, 3, 5, 9, 11, 13], [3, 5, 7, 11, 13], [1, 2, 7, 9, 10, 15]] },
  bird:  { lanes: [86, 88, 91, 93, 98], steps: all, min: 3, max: 7, gain: 0.2, send: .36, call: .4, sing: 3,
    tpl: [[0, 2, 3, 4], [4, 6, 7, 8], [0, 3, 6, 12, 14]] },
  bell:  { lanes: [84, 88, 91, 96, 100], steps: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], min: 3, max: 6, gain: 0.36, send: .42, call: .4,
    tpl: [[4, 7, 12, 14], [2, 6, 10, 14], [7, 8, 15]] },
  owl:   { lanes: [57, 60, 64, 67, 72], steps: [0, 2, 4, 6, 8, 10, 12, 14], min: 2, max: 4, gain: 0.2, send: .34, call: .5, sing: 6,
    tpl: [[0, 4, 8], [4, 12], [0, 6, 8, 14]] },
};
// 和音の中でいちばん近い音へ寄せる（強拍=和音の音だけ、弱拍=ペンタトニックも可）
export function snap(m, chord, weak) {
  let best = m, bd = 99;
  for (let d = -6; d <= 6; d++) { const pc = ((m + d) % 12 + 12) % 12; if ((chord.pc.includes(pc) || (weak && PENTA.includes(pc))) && Math.abs(d) + (d < 0 ? .1 : 0) < bd) { bd = Math.abs(d) + (d < 0 ? .1 : 0); best = m + d; } }
  return best;
}
export function pitch(track, lane, chord, stepInLoop, rule = 'mix') {
  const R = ROLE[track], l = Math.max(0, Math.min(R.lanes.length - 1, lane));
  if (R.fixed) return R.lanes[l];
  if (R.bass) { const root = chord.bass + 12, fifth = root + (chord.pc.includes((root + 7) % 12) ? 7 : chord.pc.includes((root + 8) % 12) ? 8 : 9); return [root, fifth, root + 12][l] - (root > 57 && l === 2 ? 12 : 0); }
  if (rule === 'penta') return snap(R.lanes[l], { pc: PENTA }, 0);
  if (rule === 'chroma') return R.lanes[l] + [0, 1, -1, 2, -2][(stepInLoop * 7 + l) % 5];
  return snap(R.lanes[l], chord, rule === 'mix' && stepInLoop % 2 === 1);
}
// たたいた位置を、その役が気持ちよく鳴る位置へ吸いつける
export function snapStep(track, pos, taken) {
  const S = ROLE[track].steps; let best = -1, bd = 99;
  for (const s of S) { if (taken && taken.has(s)) continue; let d = Math.abs(s - pos); d = Math.min(d, 16 - d); if (d < bd) { bd = d; best = s; } }
  return best;
}
// 子どもの音を1つも捨てず、足りないところだけ動物が合いの手を入れる
export function complete(track, notes, seed = 0) {
  const R = ROLE[track], P = new Map(notes); const user = [...P.keys()];
  const mean = user.length ? user.reduce((a, s) => a + P.get(s), 0) / user.length : 1;
  let bt = R.tpl[seed % R.tpl.length], bs = -1;
  if (user.length) R.tpl.forEach((t, i) => { const sc = user.filter(s => t.includes(s)).length * 2 + ((i + seed) % R.tpl.length) * .1; if (sc > bs) { bs = sc; bt = t; } });
  const top = R.lanes.length - 1, shape = [0, 1, 2, 1, 0, -1, 1, 0];
  const add = s => { if (P.has(s)) return; const k = R.steps.indexOf(s); P.set(s, Math.max(0, Math.min(top, Math.round(mean + (R.bass ? (s % 8 ? 1 : -9) : shape[(k + seed) % 8]))))); };
  for (const s of R.must || []) if (!P.has(s)) P.set(s, 0);
  for (const s of bt) if (P.size < R.min) add(s);
  for (const s of R.steps) if (P.size < R.min && !P.has((s + 15) % 16)) add(s);
  return P;
}
