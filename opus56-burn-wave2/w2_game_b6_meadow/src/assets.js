// 埋め込んだ資材を取り出す（base64 → deflate を戻す）。古い Safari には解凍の代替を使う
import { inflateRaw } from './base/inflate.js';
export async function asset(id) { const e = document.getElementById('a-' + id), s = e.textContent.trim(); e.textContent = ''; const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); if (e.dataset.z !== '1') return u;
  if (typeof DecompressionStream !== 'undefined') { try { const r = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))); return new Uint8Array(await r.arrayBuffer()); } catch { /* deflate-raw に未対応なら下へ */ } } return inflateRaw(u, +e.dataset.n); }
export async function image(id) { const u = await asset(id), b = new Blob([u], { type: 'image/webp' }); const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); return im; }
