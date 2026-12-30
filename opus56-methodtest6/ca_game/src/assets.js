// 素材の読み込み。組み立て時に base64 で埋め込まれる（外部への通信なし）
import * as THREE from 'three';
import tMossA from '../assets/moss_a.webp'; import tMossN from '../assets/moss_n.webp'; import tLitA from '../assets/litter_a.webp'; import tLitN from '../assets/litter_n.webp';
import tBarkA from '../assets/bark_a.webp'; import tBarkN from '../assets/bark_n.webp'; import tBirA from '../assets/birch_a.webp'; import tBirN from '../assets/birch_n.webp';
import tRockA from '../assets/rock_a.webp'; import tRockN from '../assets/rock_n.webp'; import tLeaves from '../assets/leaves.webp';
import { valueNoise } from './gen/board.js'; import { U } from './render/core.js';
export const TEX = {};
const load = (b64, { srgb = false, wrap = true, aniso = 4 } = {}) => new Promise((ok, ng) => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false; t.needsUpdate = true; ok(t); }; im.onerror = ng; im.src = 'data:image/webp;base64,' + b64; });
export async function loadAssets() {
  const L = { mossA: [tMossA, 1], mossN: [tMossN, 0], litA: [tLitA, 1], litN: [tLitN, 0], barkA: [tBarkA, 1], barkN: [tBarkN, 0], birA: [tBirA, 1], birN: [tBirN, 0], rockA: [tRockA, 1], rockN: [tRockN, 0] };
  await Promise.all([...Object.entries(L).map(async ([k, [b, s]]) => { TEX[k] = await load(b, { srgb: !!s }); }), load(tLeaves, { srgb: true, wrap: false }).then(t => { TEX.leaves = t; })]);
  // 木もれ日などに使う、くり返す雑音
  const n = 128, d = new Uint8Array(n * n * 4), a = valueNoise(5), per = (f, x, y, o) => { let s = 0, am = .5, t = 0; for (let i = 0; i < o; i++) { const p = f << i, X = x * p, Y = y * p, bl = (u, v) => { const x0 = Math.floor(u), y0 = Math.floor(v); let fx = u - x0, fy = v - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const g = (i, j) => a(((i % p) + p) % p + 31 * f, ((j % p) + p) % p + 17 * f); return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; }; s += am * bl(X, Y); t += am; am *= .55; } return s / t; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; d[k] = 255 * per(5, i / n, j / n, 4); d[k + 1] = 255 * per(8, i / n, j / n, 3); d[k + 2] = 255 * per(16, i / n, j / n, 2); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uNoise.value = t; U.uLeaf.value = TEX.leaves;
}
