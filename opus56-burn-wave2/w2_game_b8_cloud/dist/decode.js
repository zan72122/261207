(() => {
  // src/base/inflate.js
  function inflateRaw(s, size) {
    let o = new Uint8Array(size || s.length * 4), op = 0, p = 0, bb = 0, bn = 0;
    const need = (n) => {
      while (bn < n) {
        bb |= s[p++] << bn;
        bn += 8;
      }
    }, bits = (n) => {
      need(n);
      const v = bb & (1 << n) - 1;
      bb >>>= n;
      bn -= n;
      return v;
    };
    const tree = (L) => {
      const c = new Uint16Array(16), of = new Uint16Array(16), y = new Uint16Array(L.length);
      for (const l of L) c[l]++;
      c[0] = 0;
      for (let i = 1; i < 16; i++) of[i] = of[i - 1] + c[i - 1];
      for (let i = 0; i < L.length; i++) if (L[i]) y[of[L[i]]++] = i;
      return { c, y };
    };
    const sym = (t) => {
      let code = 0, first = 0, idx = 0;
      for (let l = 1; l < 16; l++) {
        code |= bits(1);
        const n = t.c[l];
        if (code - n < first) return t.y[idx + (code - first)];
        idx += n;
        first = first + n << 1;
        code <<= 1;
      }
      throw new Error("資材が壊れています");
    };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    const room = (n) => {
      if (op + n > o.length) {
        const q = new Uint8Array(Math.max(o.length * 2, op + n));
        q.set(o);
        o = q;
      }
    };
    let last;
    do {
      last = bits(1);
      const ty = bits(2);
      if (ty === 0) {
        bb = bn = 0;
        const n = s[p] | s[p + 1] << 8;
        p += 4;
        room(n);
        o.set(s.subarray(p, p + n), op);
        op += n;
        p += n;
        continue;
      }
      let lt, dt;
      if (ty === 1) {
        const L = new Uint8Array(288).fill(8);
        L.fill(9, 144, 256);
        L.fill(7, 256, 280);
        lt = tree(L);
        dt = tree(new Uint8Array(30).fill(5));
      } else {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C = new Uint8Array(19);
        for (let i = 0; i < nc; i++) C[OR[i]] = bits(3);
        const ct = tree(C), L = new Uint8Array(nl + nd);
        for (let i = 0; i < nl + nd; ) {
          const y = sym(ct);
          if (y < 16) L[i++] = y;
          else {
            const v = y === 16 ? L[i - 1] : 0;
            let r = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7);
            while (r--) L[i++] = v;
          }
        }
        lt = tree(L.subarray(0, nl));
        dt = tree(L.subarray(nl));
      }
      for (; ; ) {
        const y = sym(lt);
        if (y < 256) {
          room(1);
          o[op++] = y;
        } else if (y === 256) break;
        else {
          const l = LB[y - 257] + bits(LE[y - 257]), e = sym(dt), d = DB[e] + bits(DE[e]);
          room(l);
          for (let i = 0; i < l; i++) {
            o[op] = o[op - d];
            op++;
          }
        }
      }
    } while (!last);
    return o.subarray(0, op);
  }

  // src/base/decode.worker.js
  async function unz(u8, size) {
    if (typeof DecompressionStream !== "undefined") {
      try {
        const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(s).arrayBuffer());
      } catch {
      }
    }
    return inflateRaw(u8, size);
  }
  var zz16 = (b, o, n, out, st, of) => {
    let p = 0;
    for (let i = 0; i < n; i++) {
      const z = b[o + i] | b[o + n + i] << 8;
      p = p + (z >>> 1 ^ -(z & 1)) & 65535;
      out[of + i * st] = p;
    }
    return o + 2 * n;
  };
  var zz8 = (b, o, n, out, st, of) => {
    let p = 0;
    for (let i = 0; i < n; i++) {
      const z = b[o + i];
      p = p + (z >>> 1 ^ -(z & 1)) & 255;
      out[of + i * st] = p;
    }
    return o + n;
  };
  var index = (b, o, n) => {
    const I = new Uint16Array(n);
    let hw = 0;
    for (let i = 0; i < n; i++) {
      const d = b[o + i] | b[o + n + i] << 8, v = hw - d;
      I[i] = v;
      if (d === 0) hw++;
    }
    return I;
  };
  var half = (() => {
    const f = new Float32Array(1), u = new Uint32Array(f.buffer);
    return (x) => {
      f[0] = x;
      const b = u[0], s = b >>> 16 & 32768, e = (b >>> 23 & 255) - 112;
      if (e <= 0) return e < -10 ? s : s | (b & 8388607 | 8388608) >> 14 - e;
      return s | e << 10 | b >>> 13 & 1023;
    };
  })();
  var jobs = {
    // 世界の塊: 24 バイト（駅まわりは 32 バイト）の頂点へ組み直す
    chunks({ data, raw, list }, b) {
      const out = [], tr = [];
      for (const c of list) {
        const n = c.nv, S = c.g === 0 ? 32 : 24, vb = new ArrayBuffer(n * S), u8 = new Uint8Array(vb), u16 = new Uint16Array(vb);
        let o = c.o;
        for (let k = 0; k < 4; k++) o = zz16(b, o, n, u16, S / 2, k);
        for (const k of [8, 9, 10, 11]) o = zz8(b, o, n, u8, S, k);
        o = zz16(b, o, n, u16, S / 2, 6);
        o = zz16(b, o, n, u16, S / 2, 7);
        for (let k = 16; k < 24; k++) o = zz8(b, o, n, u8, S, k);
        if (c.g === 0) for (let k = 24; k < 32; k++) o = zz8(b, o, n, u8, S, k);
        const ib = index(b, o, c.ni);
        out.push({ vb, ib });
        tr.push(vb, ib.buffer);
      }
      return [out, tr];
    },
    terrain({ list }, b) {
      const out = [], tr = [];
      for (const c of list) {
        const n = c.nv, vb = new ArrayBuffer(n * 20), u8 = new Uint8Array(vb), u16 = new Uint16Array(vb);
        let o = c.o;
        for (let k = 0; k < 3; k++) o = zz16(b, o, n, u16, 10, k);
        const at = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
        for (const k of at) o = zz8(b, o, n, u8, 20, k);
        const ib = index(b, o, c.ni);
        out.push({ vb, ib });
        tr.push(vb, ib.buffer);
      }
      return [out, tr];
    },
    // 雲の場 [z][y][x]
    field({ n, q, b16 }, b) {
      const N = n[0] * n[1] * n[2], X = n[0];
      if (b16) {
        const o2 = new Uint16Array(N), v = new Int16Array(N);
        for (let i = 0; i < N; i++) {
          const z = b[i] | b[N + i] << 8, e = z >>> 1 ^ -(z & 1);
          const p = i % X ? v[i - 1] : i >= X ? v[i - X] : 0;
          v[i] = p + e;
          o2[i] = half(v[i] * q);
        }
        return [o2, [o2.buffer]];
      }
      const o = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const z = b[i], p = i % X ? o[i - 1] : i >= X ? o[i - X] : 0;
        o[i] = p + (z >>> 1 ^ -(z & 1));
      }
      return [o, [o.buffer]];
    },
    raw(_, b) {
      return [b, [b.buffer]];
    }
  };
  self.onmessage = async (e) => {
    const m = e.data;
    try {
      const b = await unz(new Uint8Array(m.data), m.raw), [r, t] = jobs[m.job](m, b);
      self.postMessage({ id: m.id, r }, t);
    } catch (x) {
      self.postMessage({ id: m.id, err: String(x && x.message || x) });
    }
  };
})();
