import * as THREE from 'three';
import { MeshoptDecoder as D } from 'meshoptimizer';
const base = new URL('./assets/', document.baseURI).href;
export async function loadMeshes(name, onp) {
  await D.ready; const [list, buf] = await Promise.all([fetch(base + name + '.json').then(r => r.json()), fetch(base + name + '.bin').then(r => r.arrayBuffer())]); onp?.(); const U = new Uint8Array(buf), out = {};
  for (const m of list) { const g = new THREE.BufferGeometry();
    const vb = a => { const q = new Uint8Array(m.nv * a.s); D.decodeVertexBuffer(q, m.nv, a.s, U.subarray(a.o, a.o + a.l)); return q.buffer; };
    for (const k in m.attrs) { const a = m.attrs[k], b = vb(a); if (a.t === 'i16') { const s = new Uint16Array(b), f = new Float32Array(m.nv * 3); for (let i = 0; i < m.nv; i++) for (let c = 0; c < 3; c++) f[i * 3 + c] = s[i * 4 + c] / 65535 * m.sc + m.lo[c]; g.setAttribute('position', new THREE.BufferAttribute(f, 3)); }
      else if (a.t === 'i16n') g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int16Array(b), 4), 3, 0, true)); else if (a.t === 'u16n') g.setAttribute(k, new THREE.BufferAttribute(new Uint16Array(b), 2, true)); else if (a.t === 'u8n') g.setAttribute(k, new THREE.BufferAttribute(new Uint8Array(b), 4, true)); else if (a.t === 'u8') g.setAttribute(k, new THREE.BufferAttribute(new Uint8Array(b), 4)); else g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(b), a.s / 4)); }
    const ib = new Uint8Array(m.nt * 3 * m.ix.s); D.decodeIndexBuffer(ib, m.nt * 3, m.ix.s, U.subarray(m.ix.o, m.ix.o + m.ix.l)); g.setIndex(new THREE.BufferAttribute(m.ix.s === 2 ? new Uint16Array(ib.buffer) : new Uint32Array(ib.buffer), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); out[m.name] = { g, ...m }; }
  return out;
}
export async function loadTex(url, { srgb = false, repeat = true, aniso = 4, flip = true, mip = true } = {}) {
  const b = await fetch(base + url).then(r => r.blob()); let im; try { im = await createImageBitmap(b, { imageOrientation: flip ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { im = null; }
  const t = im ? new THREE.Texture(im) : await new THREE.TextureLoader().loadAsync(base + url); if (im) t.flipY = false; else t.flipY = flip; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = aniso; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.needsUpdate = true; return t;
}
export const json = n => fetch(base + n).then(r => r.json()); export const bin = n => fetch(base + n).then(r => r.arrayBuffer());
