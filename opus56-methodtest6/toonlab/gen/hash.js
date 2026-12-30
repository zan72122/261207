// 整数ハッシュ。乱数はすべてここを通る（Math.random・時刻は使わない）。
// mix32 は MurmurHash3 の finalizer（パブリックドメイン）と同じ定数。

export function mix32(h) {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** 種と塩から派生種を作る。順序が変われば別の値になる。 */
export function derive(seed, salt) {
  return mix32(Math.imul(seed | 0, 0x9e3779b1) + Math.imul(salt | 0, 0x7f4a7c15) + 0x2545f491);
}

/** 2D 整数格子 -> uint32 */
export function hash2(seed, x, y) {
  return mix32((seed ^ Math.imul(x, 0x27d4eb2f) ^ Math.imul(y, 0x165667b1)) | 0);
}

/** 2D 整数格子 -> [0,1) */
export function unit2(seed, x, y) {
  return hash2(seed, x, y) / 4294967296;
}
