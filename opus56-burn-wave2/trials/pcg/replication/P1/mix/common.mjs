// 両方式で共有する乱数・盤面サイズ・板の配分。条件をそろえて生成方式だけを比べる。
export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}

// 川の幅・たて・岩の数・板の枚数・(逆向き生成の)狙いの手数
export const CLASSES = {
  S: { w: 4, h: 3, rocks: [4, 5], planks: [2, 2], T: [2, 4] },
  M: { w: 5, h: 4, rocks: [6, 8], planks: [2, 3], T: [3, 6] },
  L: { w: 6, h: 5, rocks: [8, 11], planks: [3, 4], T: [4, 8] },
};
export const classOf = i => ['S', 'M', 'L'][i % 3];
export const plankLen = r => { const u = r(); if (opts.seq) return opts.seq[opts.at++ % opts.seq.length]; return u < opts.mix[0] ? 1 : u < opts.mix[1] ? 2 : 3; };
// feasible = true にすると、どう置いても渡れない板の組を最初から引かない (付随実験用。本計測は false)。
// 板の長さの最大公約数が「岸から岸までの距離」を割り切らない組は、絶対に渡れない。
export const opts = { feasible: false };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
export function drawSpec(r, cls) {
  const c = CLASSES[cls];
  for (;;) { const s = draw(r, cls, c); if (!opts.feasible || (c.w + 1) % s.lens.reduce(gcd) === 0) return s; }
}
function draw(r, cls, c) {
  return { cls, w: c.w, h: c.h, rocks: r.int(...c.rocks), lens: Array.from({ length: r.int(...c.planks) }, () => plankLen(r)).sort() };
}

// 同じ仕様で RETRY 回続けて失敗したら、仕様 (板の長さと岩の数) を引き直す。両方式に同じ規則を使う。
// 例: 長さ2の板だけでは川幅4 (岸から岸まで5) を絶対に渡れない。こういう仕様で止まらないため。
export const RETRY = 60;
