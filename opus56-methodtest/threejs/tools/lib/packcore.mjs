export function parsePack(ab) {
  const hl = new DataView(ab).getUint32(0, true); const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))); const base = 4 + hl; const dec = new Map(); const out = {};
  for (const [name, h] of Object.entries(head)) {
    const o = out[name] = { attrs: {}, meta: h.meta };
    for (const [k, e] of Object.entries(h.attrs)) {
      let p = base + e.off; let a; if (e.f) { // 配布用: 成分ごとの差分 + バイト面分割を戻す
        const bs = e.q[0] === 'u' && e.q !== 'u8' ? (e.q === 'u16' ? 2 : 4) : (e.q === 'q16' || e.q === 'n16') ? 2 : (e.q === 'f32' ? 4 : 1); const n = e.n || 1, m = e.len / n; const src = new Uint8Array(ab, p, e.len * bs); const T = bs === 4 ? Uint32Array : bs === 2 ? Uint16Array : Uint8Array; const o = new T(e.len); let k = 0; for (let c = 0; c < n; c++) { const L = k; k += m * bs; let v = 0; for (let i = 0; i < m; i++) { let d = 0; for (let b = 0; b < bs; b++) d |= src[L + b * m + i] << (8 * b); v = (v + d); o[i * n + c] = v; v = o[i * n + c]; } } dec.set(e, o.buffer); }
      if (e.q === 'q16') { const s = new Uint16Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) { const c = i % e.n; a[i] = e.mn[c] + s[i] / 65535 * (e.mx[c] - e.mn[c]); } }
      else if (e.q === 'n16') { const s = new Int16Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 32767; }
      else if (e.q === 'n8') { const s = new Int8Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 127; }
      else if (e.q === 'u8') { const s = new Uint8Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len); a = new Float32Array(e.len); for (let i = 0; i < e.len; i++) a[i] = s[i] / 255; }
      else if (e.q === 'u16') a = new Uint16Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len);
      else if (e.q === 'u32') a = new Uint32Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len);
      else a = new Float32Array(dec.get(e) || ab, dec.has(e) ? 0 : p, e.len);
      o.attrs[k] = { a, n: e.n };
    }
  }
  return out;
}
