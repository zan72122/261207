export function parsePack(ab) {
  const hl = new DataView(ab).getUint32(0, true); const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))); const base = 4 + hl; const out = {};
  for (const [name, h] of Object.entries(head)) {
    const o = out[name] = { attrs: {}, meta: h.meta };
    for (const [k, e] of Object.entries(h.attrs)) {
      const p = base + e.off; let a;
      if (e.q === 'q16') { const s = new Uint16Array(ab, p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) { const c = i % e.n; a[i] = e.mn[c] + s[i] / 65535 * (e.mx[c] - e.mn[c]); } }
      else if (e.q === 'n16') { const s = new Int16Array(ab, p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 32767; }
      else if (e.q === 'n8') { const s = new Int8Array(ab, p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 127; }
      else if (e.q === 'u8') { const s = new Uint8Array(ab, p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 255; }
      else if (e.q === 'u16') a = new Uint16Array(ab, p, e.len);
      else if (e.q === 'u32') a = new Uint32Array(ab, p, e.len);
      else a = new Float32Array(ab, p, e.len);
      o.attrs[k] = { a, n: e.n };
    }
  }
  return out;
}
