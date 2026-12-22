// 楽団の音楽。すべてのパートは「16分音符の通し番号」だけから決まる。別々のタイマーを持たないのでズレようがない
import { clamp } from './util.js';
export const BPM = 110, SPB = 60 / BPM, BLOCK = 256; // 1ブロック＝16小節
export const PARTS = ['box', 'drum', 'xylo', 'flute', 'accord', 'tri', 'tuba', 'wood', 'horn'];
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10] };
const chord = s => { const m = /^([A-G][#b]?)(m|7)?$/.exec(s); return { root: midi(m[1] + '3'), t: CH[m[2] || ''] }; };
// メロディは「音名:拍数」。- は休み
const SONGS = [
  { // 昼：ハ長調の行進曲
    ch: 'C C F C Am Dm G G C C F C F G C C',
    mel: `E5:1 G5:.5 E5:.5 C5:1 G4:1 | C5:.5 D5:.5 E5:1 G5:2 | A5:1 F5:.5 A5:.5 C6:1 A5:1 | G5:1.5 E5:.5 C5:2 |
      A5:1 E5:.5 A5:.5 C6:1 E5:1 | A5:1 F5:.5 D5:.5 F5:2 | G5:.5 F5:.5 D5:.5 B4:.5 D5:1 G5:1 | B5:1 A5:.5 G5:.5 G5:1 -:1 |
      E5:1 G5:.5 E5:.5 C5:1 G4:1 | C5:.5 D5:.5 E5:1 G5:2 | A5:1 F5:.5 A5:.5 C6:1 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 C5:1 E5:1 |
      A5:1 C6:1 A5:.5 F5:.5 A5:1 | B5:1 D6:1 B5:.5 G5:.5 B5:1 | C6:1 G5:.5 E5:.5 G5:1 C6:1 | C6:2 -:2` },
  { // 夕方：ヘ長調のゆったりした歌
    ch: 'F Dm Bb C F Dm Gm C7 Bb C Am Dm Gm C7 F F',
    mel: `A5:1.5 G5:.5 F5:1 C5:1 | F5:1 A5:1 D6:2 | D6:1 C6:.5 Bb5:.5 F5:1 Bb5:1 | G5:2 C5:1 C5:1 |
      A5:1.5 G5:.5 F5:1 C5:1 | F5:1 A5:1 D6:2 | Bb5:1 A5:.5 G5:.5 D5:1 G5:1 | E5:2 G5:1 -:1 |
      D6:1.5 C6:.5 Bb5:1 D6:1 | C6:1.5 Bb5:.5 G5:1 C6:1 | C6:1 A5:.5 E5:.5 A5:1 C6:1 | D6:1 A5:1 F5:2 |
      G5:1 Bb5:.5 G5:.5 D5:1 G5:1 | E5:1 G5:.5 Bb5:.5 C6:1 E5:1 | F5:1 A5:.5 C6:.5 A5:1 F5:1 | F5:2 -:2` },
  { // 夜：ト長調の星まつり
    ch: 'G Em C D G Em Am D C D Bm Em Am D G G',
    mel: `D5:.5 G5:.5 B5:1 D6:1 B5:1 | E6:1 D6:.5 B5:.5 G5:2 | E5:.5 G5:.5 C6:1 E6:1 C6:1 | D6:1.5 C6:.5 A5:2 |
      D5:.5 G5:.5 B5:1 D6:1 B5:1 | E6:1 D6:.5 B5:.5 G5:2 | C6:1 A5:.5 E5:.5 A5:1 C6:1 | A5:1 F#5:.5 A5:.5 D6:1 -:1 |
      E6:1 C6:1 G5:.5 C6:.5 E6:1 | D6:1 A5:1 F#5:.5 A5:.5 D6:1 | D6:1 B5:.5 F#5:.5 B5:1 D6:1 | B5:1 G5:1 E5:2 |
      C6:1 E6:1 C6:.5 A5:.5 E5:1 | D5:.5 F#5:.5 A5:.5 C6:.5 D6:1 F#5:1 | G5:1 B5:.5 D6:.5 G6:1 D6:1 | G5:2 -:2` },
].map(build);
function build(src) {
  const ch = src.ch.split(/\s+/).map(chord), P = {}; PARTS.forEach(p => { P[p] = Array.from({ length: BLOCK }, () => []); });
  const put = (p, st, m, dur, v) => { if (st < BLOCK) P[p][st].push({ part: p, m, dur, v }); };
  const mel = []; src.mel.split('|').forEach((bar, b) => { let t = b * 16; for (const w of bar.trim().split(/\s+/)) { const [n, d] = w.split(':'); if (n !== '-') mel.push([t, midi(n), +d]); t += +d * 4; } if (t !== (b + 1) * 16) throw new Error('bar ' + b + ' ' + t); });
  const near = (c, m, lo) => { let b = 0, bd = 99; for (let o = -1; o < 5; o++) for (const t of c.t) { const q = c.root + t + o * 12, d = Math.abs(q - m); if (q >= lo && d < bd) { bd = d; b = q; } } return b; };
  for (const [t, m, d] of mel) { put('xylo', t, m, d, t % 16 ? .8 : 1); if (d >= 2) put('xylo', t + 4, m, 1, .42); if (t % 8 === 0) put('box', t, m, d, .8); }
  let fl = 74;
  ch.forEach((c, b) => {
    const t = b * 16, R = c.root, tr = i => R + c.t[i % c.t.length] + 12 * Math.floor(i / c.t.length), last = b % 8 === 7;
    // オルゴール：いつも鳴っている島の音
    [0, 2, 4, 2, 5, 4, 3, 2].forEach((k, i) => put('box', t + i * 2, (tr(k) % 12) + 60 + 12 * (k > 2 ? 1 : 0) + (k === 5 ? 12 : 0), 1, i % 4 ? .4 : .6));
    // 大太鼓と小さなタップ
    put('drum', t, 36, 1, 1); put('drum', t + 8, 36, 1, .9); put('drum', t + 4, 60, .5, .5); put('drum', t + 12, 60, .5, .5);
    if (b % 4 === 3) { put('drum', t + 10, 60, .5, .3); put('drum', t + 14, 60, .5, .36); if (last) put('drum', t + 13, 60, .5, .25), put('drum', t + 15, 60, .5, .3); }
    // チューバ：ズン・チャの「ズン」
    const r = R - 12, f = r + 7 > 50 ? r - 5 : r + 7; put('tuba', t, r, 1.5, 1); put('tuba', t + 8, f, 1.2, .85); if (b % 2) put('tuba', t + 12, r + (c.t[1]), .8, .6), 0; if (last) put('tuba', t + 14, f, .5, .6);
    // アコーディオン：うら拍の和音
    const v = c.t.slice(0, 3).map(q => { let m = R + q; while (m < 58) m += 12; while (m > 69) m -= 12; return m; });
    for (const st of [4, 12]) v.forEach(m => put('accord', t + st, m, .75, .8)); if (b % 2) v.forEach(m => put('accord', t + 14, m, .4, .5));
    // フルート：長い対旋律
    const m1 = near(c, fl, 69), m2 = near(c, m1 + (b % 2 ? -4 : 4), 69); put('flute', t, m1, 1.9, .8); put('flute', t + 8, m2, last ? 1.8 : .95, .75); if (!last) put('flute', t + 12, m2 + (b % 2 ? -2 : 0) === m2 ? near(c, m2 + 3, 69) : near(c, m2 - 3, 69), .9, .65); fl = clamp(m2, 71, 80);
    // トライアングル
    put('tri', t + 4, 96, 1, .7); put('tri', t + 12, 96, 1, .6); if (b % 2) put('tri', t + 14, 96, 1, .35); if (b % 8 === 0) put('tri', t, 96, 2, .8);
    // カエルのウッドブロック
    [[0, 0], [3, 1], [6, 0], [8, 0], [10, 1], [12, 1], [14, 0]].forEach(([s, h], i) => put('wood', t + s, h ? 79 : 72, .3, i % 3 ? .6 : .9));
    // キツネのラッパ：呼びかけのファンファーレ
    if (b % 2 === 1) [[0, 0, .7], [4, 1, .4], [6, 1, .4], [8, 2, 1.6]].forEach(([s, k, d]) => { let m = tr(k); while (m < 62) m += 12; put('horn', t + s, m, d, .8); });
    else if (b >= 8) { let m = tr(1); while (m < 62) m += 12; put('horn', t + 8, m, 1.5, .5); }
  });
  return { P, ch };
}
export const song = i => SONGS[i];
export const RANGE = (() => { const r = {}; for (const p of PARTS) { const s = new Set(); SONGS.forEach(g => g.P[p].forEach(l => l.forEach(e => s.add(e.m)))); r[p] = [...s].sort((a, b) => a - b); } return r; })();

export class Score {
  constructor() { this.next = 0; this.blocks = new Map(); this.pick = () => 0; }
  songAt(step) { const b = Math.floor(step / BLOCK); if (!this.blocks.has(b)) { this.blocks.set(b, this.pick(b)); this.blocks.delete(b - 3); } return SONGS[this.blocks.get(b)]; }
  chordAt(step) { const s = Math.max(0, Math.floor(step)); return this.songAt(s).ch[Math.floor((s % BLOCK) / 16)]; }
  // beat（今の拍）から先読み ahead 拍ぶんの音を順に出す。遅れて過ぎた音は鳴らさず飛ばす（まとめて鳴らさない）
  run(beat, ahead, emit) {
    const now = beat * 4, to = (beat + ahead) * 4;
    if (this.next < now - 64) this.next = Math.ceil(now);
    while (this.next < to) {
      const st = this.next++; if (st < 0) continue;
      const s = this.songAt(st), late = st < now - .12, k = st % BLOCK;
      if (!late) for (const p of PARTS) for (const e of s.P[p][k]) emit(e, st);
    }
  }
}
