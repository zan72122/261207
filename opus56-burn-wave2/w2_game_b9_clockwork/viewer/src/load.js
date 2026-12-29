// load.js — 近い物から順に取り寄せる。進み具合は絵だけで見せる（main.js の歯車）
import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
export class Fetcher {
  constructor(base) { this.base = base; this.got = 0; this.want = 1; this.onProgress = () => {}; this.seen = {}; }
  async bytes(name, size) { const res = await fetch(this.base + name); if (!res.ok) throw new Error(name + ' ' + res.status); if (!res.body?.getReader) { const b = await res.arrayBuffer(); this.got += size || b.byteLength; this.onProgress(this.got / this.want); return b; }
    const rd = res.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; this.got += value.length; this.onProgress(Math.min(1, this.got / this.want)); } const o = new Uint8Array(n); let k = 0; for (const p of parts) { o.set(p, k); k += p.length; } return o.buffer; }
  // gzip で包んだ束。新しい Safari は自前で開ける。古ければ小さな展開器を使う
  async gz(name) { const b = await this.bytes(name + '.gz'); if (typeof DecompressionStream !== 'undefined') try { return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } catch (e) { console.debug(e); } const { gunzipSync } = await import('three/examples/jsm/libs/fflate.module.js'); const o = gunzipSync(new Uint8Array(b)); return o.buffer.slice(o.byteOffset, o.byteOffset + o.length); }
  async image(name) { const b = await this.bytes(name); return createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
}
// 塊の頂点は詰め合わせで届くので、型ごとの列へ分ける
const LAY = {
  solid: { aU: [Uint16Array, 2, 8, true], aN: [Uint8Array, 4, 12, false] }, card: { aC: [Uint8Array, 4, 8, true], aN: [Uint8Array, 4, 12, false] }, hull: { aC: [Uint8Array, 4, 8, true], aN: [Uint8Array, 4, 12, false] },
  mover: { aN: [Int16Array, 2, 8, true], aC: [Uint8Array, 4, 12, true], aR: [Uint8Array, 4, 16, false], aU: [Uint16Array, 2, 20, false] }, mleaf: { aN: [Int16Array, 2, 8, true], aC: [Uint8Array, 4, 12, true], aR: [Uint8Array, 4, 16, false], aU: [Uint16Array, 2, 20, false] },
  far: {}, tree: {}, water: { aN: [Uint8Array, 4, 8, false], aU: [Int16Array, 2, 12, false], aC: [Uint8Array, 4, 16, true], aR: [Uint8Array, 4, 20, true] },
};
const drop = function () { this.array = null; };
export async function decodeChunk(c, buf) {
  await MeshoptDecoder.ready; const vb = new Uint8Array(c.nv * c.st); MeshoptDecoder.decodeVertexBuffer(vb, c.nv, c.st, new Uint8Array(buf, c.v[0], c.v[1])); const small = c.nv < 65536; let ib = new Uint8Array(c.ni * (small ? 2 : 4)); MeshoptDecoder.decodeIndexBuffer(ib, c.ni, small ? 2 : 4, new Uint8Array(buf, c.i[0], c.i[1]));
  let full = ib; const lod = [[0, c.ni, 0]]; if (c.l) { const w = small ? 2 : 4, tot = c.ni + c.l.reduce((a, l) => a + l[1], 0); full = new Uint8Array(tot * w); full.set(ib); let o = c.ni; for (const [of, n, er, sz] of c.l) { const t = new Uint8Array(n * w); MeshoptDecoder.decodeIndexBuffer(t, n, w, new Uint8Array(buf, c.i[0] + c.i[1] + of, sz)); full.set(t, o * w); lod.push([o, n, er]); o += n; } } if (c.g === 'card') { const q = c.ni / 6 | 0; lod.push([0, Math.ceil(q * .75) * 6, 1], [0, Math.ceil(q * .5) * 6, 2]); }
  ib = full; const g = new THREE.BufferGeometry(); g.userData.lod = lod; g.setIndex(new THREE.BufferAttribute(small ? new Uint16Array(ib.buffer) : new Uint32Array(ib.buffer), 1).onUpload(drop));
  const add = (nm, [T, n, off, norm]) => { const w = T.BYTES_PER_ELEMENT, st = c.st / w, o = off / w, src = new T(vb.buffer), dst = new T(c.nv * n); for (let i = 0, a = o, b = 0; i < c.nv; i++, a += st) for (let k = 0; k < n; k++) dst[b++] = src[a + k]; g.setAttribute(nm, new THREE.BufferAttribute(dst, n, norm).onUpload(drop)); };
  add('aP', [Uint16Array, 4, 0, false]); for (const k in LAY[c.g]) add(k, LAY[c.g][k]); g.boundingBox = new THREE.Box3(new THREE.Vector3(...c.o), new THREE.Vector3(...c.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
}
