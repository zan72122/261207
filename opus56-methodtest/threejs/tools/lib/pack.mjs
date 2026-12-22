// 小さなバイナリ容器: [u32 headerLen][JSON][align4 data...]  量子化つき
import fs from 'fs';
import { parsePack } from './packcore.mjs';
export { parsePack };
export function writePack(file, meshes) {
  // meshes: { name: { attrs:{ pos:{a:Float32Array,n:3,q:'q16'|'n16'|'n8'|'f32'|'u8'|'u32'|'u16'}, ... }, meta:{} } }
  const head = {}, bufs = []; let off = 0;
  const push = (ta) => { const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength); const o = off; bufs.push(b); off += b.length; const pad = (4 - (off & 3)) & 3; if (pad) { bufs.push(Buffer.alloc(pad)); off += pad; } return o; };
  for (const [name, m] of Object.entries(meshes)) {
    const h = head[name] = { attrs: {}, meta: m.meta || {} };
    for (const [k, at] of Object.entries(m.attrs)) {
      const { a, n = 1 } = at; const q = at.q || (a instanceof Uint32Array ? 'u32' : 'f32');
      const e = { q, n, len: a.length };
      if (q === 'q16') {
        const mn = Array(n).fill(Infinity), mx = Array(n).fill(-Infinity);
        for (let i = 0; i < a.length; i++) { const c = i % n; if (a[i] < mn[c]) mn[c] = a[i]; if (a[i] > mx[c]) mx[c] = a[i]; }
        const o = new Uint16Array(a.length);
        for (let i = 0; i < a.length; i++) { const c = i % n; o[i] = Math.round((a[i] - mn[c]) / ((mx[c] - mn[c]) || 1) * 65535); }
        e.mn = mn; e.mx = mx; e.off = push(o);
      } else if (q === 'n16') { const o = new Int16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.max(-32767, Math.min(32767, Math.round(a[i] * 32767))); e.off = push(o); }
      else if (q === 'n8') { const o = new Int8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.max(-127, Math.min(127, Math.round(a[i] * 127))); e.off = push(o); }
      else if (q === 'u8') { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.max(0, Math.min(255, Math.round(a[i] * 255))); e.off = push(o); }
      else if (q === 'u16') e.off = push(a instanceof Uint16Array ? a : Uint16Array.from(a));
      else if (q === 'u32') e.off = push(a instanceof Uint32Array ? a : Uint32Array.from(a));
      else e.off = push(a instanceof Float32Array ? a : Float32Array.from(a));
      h.attrs[k] = e;
    }
  }
  let js = Buffer.from(JSON.stringify(head)); const pad = (4 - ((js.length + 4) & 3)) & 3; js = Buffer.concat([js, Buffer.alloc(pad, 32)]);
  const l = Buffer.alloc(4); l.writeUInt32LE(js.length);
  fs.mkdirSync(file.replace(/[^/]*$/, '') || '.', { recursive: true }); // 初回は .cache/ や public/ がまだ無い
  fs.writeFileSync(file, Buffer.concat([l, js, ...bufs]));
  console.log('pack', file, ((off + js.length) / 1e6).toFixed(2) + 'MB');
}
export function readPack(file) {
  const b = fs.readFileSync(file); return parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}
