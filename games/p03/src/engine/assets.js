import * as THREE from 'three';
export const BASE = { url: './assets/' };
let done = 0, total = 0, onp = () => {};
export const progress = f => { onp = f; };
export const tick = async p => { total++; const r = await p; done++; onp(done / Math.max(total, 1)); return r; };
async function pixels(url) {
  const im = new Image(); im.decoding = 'async'; im.src = BASE.url + url; await im.decode();
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height); c.width = c.height = 0; return d;
}
// 同じ大きさの画像を1枚の配列テクスチャにする。材質の切り替えなし＝描画回数を増やさない
export async function arrayTex(names, size, srgb, aniso = 4) {
  const buf = new Uint8Array(size * size * 4 * names.length);
  await Promise.all(names.map((n, i) => tick(pixels('tex/' + n)).then(d => buf.set(d.data, i * size * size * 4))));
  const t = new THREE.DataArrayTexture(buf, size, size, names.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; // 送信後は手元の複製を捨てる
  return t;
}
// 葉のアトラス。色と透明を別画像で持ち、縮小画像の「葉の面積」を保つミップを自前で作る（遠くの葉が痩せない）
export async function leafAtlas() {
  const [c, a] = await Promise.all([tick(pixels('tex/veg_rgb.webp')), tick(pixels('tex/veg_a.png'))]); let n = c.width; const base = c.data; for (let i = 0; i < n * n; i++) base[i * 4 + 3] = a.data[i * 4];
  const cov = (d, k) => { let s = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * k > 127) s++; return s / (d.length / 4); }; const want = cov(base, 1); const mips = [{ data: new Uint8Array(base.buffer), width: n, height: n }]; let prev = mips[0].data, raw = prev;
  while (n > 1) { const m = n >> 1, d = new Uint8Array(m * m * 4); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const p = (y * 2 * n + x * 2) * 4, q = (y * m + x) * 4; for (let k = 0; k < 4; k++) d[q + k] = (raw[p + k] + raw[p + 4 + k] + raw[p + n * 4 + k] + raw[p + n * 4 + 4 + k] + 2) >> 2; }
    raw = d; const o = d.slice(); if (m >= 8) { let lo = 1, hi = 4; for (let i = 0; i < 7; i++) { const k = (lo + hi) / 2; cov(d, k) < want ? lo = k : hi = k; } for (let i = 3; i < o.length; i += 4) o[i] = Math.min(255, o[i] * hi); } mips.push({ data: o, width: m, height: m }); n = m; }
  const t = new THREE.DataTexture(mips[0].data, c.width, c.width); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; t.needsUpdate = true; return t;
}
export async function bin(name) { const r = await tick(fetch(BASE.url + name)); if (!r.ok) throw new Error(name + ' ' + r.status); return r.arrayBuffer(); }
export async function image(name, srgb = true) { const im = await tick(new THREE.ImageLoader().loadAsync(BASE.url + name)); const t = new THREE.Texture(im); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }
