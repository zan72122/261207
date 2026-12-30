// 世界のデータと図版を読む
import * as THREE from 'three';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';

export const BASE = 'assets/';
let total = 0, done = 0; export const progress = () => (total ? done / total : 0);
async function get(url) { total++; for (let k = 0; ; k++) { try { const r = await fetch(BASE + url); if (!r.ok) throw new Error(url + ' ' + r.status); const b = await r.arrayBuffer(); done++; return b; } catch (e) { if (k > 2) throw e; await new Promise((f) => setTimeout(f, 500 << k)); } } }

export async function bin(url) { const b = new Uint8Array(await get(url)); return (b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b).buffer; }
export async function json(url) { return JSON.parse(new TextDecoder().decode(await get(url))); }
export async function texture(url, { srgb = false, repeat = true, mip = true, aniso = 4, wrapT } = {}) {
  const img = await createImageBitmap(new Blob([await get(url)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const t = new THREE.Texture(img); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = wrapT ?? t.wrapS; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; img.close(); }; /* GPU へ送ったら手もとの画素は手放す */ return t;
}
