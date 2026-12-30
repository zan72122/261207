// 検査（?test）のときだけ、見た目の乱数を種つきに替える。同じ種なら、同じ操作で同じ動きになる。
// どのファイルよりも先に読み込むこと（ほかのファイルは読み込み時に Math.random を覚えるため）
export const free = Math.random; // 音は実時間で鳴るので、別の乱数を使う（混ぜると再現しなくなる）
const q = new URLSearchParams(location.search);
if (q.has('test')) { let s = (+(q.get('seeds') || q.get('seed') || '1').split(',')[0] * 2654435761 + 7) >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
