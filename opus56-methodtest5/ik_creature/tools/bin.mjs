import fs from 'fs'; import zlib from 'zlib';
// 形式: [u32 ヘッダ長][JSON][4バイト境界に揃えた配列群] を gzip
export function writeBin(file, meta, arrays) {
  let off = 0; const defs = []; for (const [n, a] of Object.entries(arrays)) { defs.push([n, a.constructor.name, off, a.length]); off = (off + a.byteLength + 3) & ~3; }
  const h = Buffer.from(JSON.stringify({ ...meta, arrays: defs }).padEnd(4, ' ')), hp = Buffer.concat([h, Buffer.alloc((4 - h.length % 4) % 4, 32)]);
  const body = Buffer.alloc(off); defs.forEach(([n, , o]) => Buffer.from(arrays[n].buffer, arrays[n].byteOffset, arrays[n].byteLength).copy(body, o));
  const len = Buffer.alloc(4); len.writeUInt32LE(hp.length); const z = zlib.gzipSync(Buffer.concat([len, hp, body]), { level: 9 }); z[4] = z[5] = z[6] = z[7] = 0; fs.writeFileSync(file, z); return z.length;
}
export const parseBin = ab => { const n = new DataView(ab).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), o = { meta: h }; const T = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array, Int8Array }; for (const [k, t, off, len] of h.arrays) o[k] = new T[t](ab, 4 + n + off, len); return o; };
export const readBin = f => { const b = zlib.gunzipSync(fs.readFileSync(f)); return parseBin(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
