import * as THREE from 'three';
// one hue = one pitch, so the row of lamps on the chest can be read as a rainbow and heard as a tune
export const HUES = [ // glow colour (linear, slightly HDR), pentatonic step
  { n: 'red', c: 0xff4a55, k: 0 }, { n: 'orange', c: 0xff9a3a, k: 1 }, { n: 'yellow', c: 0xffd93b, k: 2 }, { n: 'green', c: 0x4fe07f, k: 3 },
  { n: 'aqua', c: 0x3fe3e6, k: 4 }, { n: 'blue', c: 0x4a8dff, k: 5 }, { n: 'violet', c: 0xa66bff, k: 6 }, { n: 'pink', c: 0xff6fc2, k: 7 } ];
HUES.forEach(h => { h.col = new THREE.Color(h.c); h.v = new THREE.Vector3(h.col.r, h.col.g, h.col.b); });
export const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // semitones above C5
export const TYPES = [ // order = place on the rack (row by row)
  ['scallop', 7], ['turban', 1], ['turret', 6], ['cowrie', 4], ['nautilus', 1], ['starfish', 1],
  ['coral', 0], ['sanddollar', 5], ['seaheart', 4], ['bottle', 3], ['anchor', 5], ['duck', 2],
  ['coin', 2], ['crown', 2], ['key', 5], ['bell', 0], ['lamp', 3], ['ring', 4],
  ['diamond', 7], ['emerald', 3], ['necklace', 0], ['mirror', 7], ['wand', 6], ['unicorn', 6] ].map(([n, h], i) => ({ n, h, i }));
export const CAP = 8;
// day palettes: each round opens in another twilight and ends in another morning
export const THEMES = [
  { twi: [.27, .29, .66], T: 0x3a44a8, M: 0x8f78dc, H: 0xffb0cf, dT: 0x3fa4f0, dM: 0xa8e0ff, dH: 0xfff0cf },
  { twi: [.44, .28, .58], T: 0x5a3f9c, M: 0xd07fc0, H: 0xffc08f, dT: 0x4fb2f2, dM: 0xffd9ea, dH: 0xffe9b8 },
  { twi: [.16, .34, .54], T: 0x1f4a8c, M: 0x4fa4c4, H: 0xb8f0dc, dT: 0x49b8ee, dM: 0xc4f2f0, dH: 0xfff6d4 },
  { twi: [.27, .22, .62], T: 0x2c2f86, M: 0x6a5fd0, H: 0xd9a4ff, dT: 0x6a9cf5, dM: 0xe0d2ff, dH: 0xffe2d2 } ];
