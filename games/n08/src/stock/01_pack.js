/* ============================================================
   部品 01  Pack  ─ 焼き込み素材の読み出し（汎用）
   tools/pack.py が作った 1 つの塊（base64 + deflate）から、形・画像・JSON を取り出す。
     const pack = await PARTS.Pack.load(base64)
     pack.geometry('bread_cat')              … THREE.BufferGeometry
     await pack.texture('bread_n',{srgb,repeat}) … THREE.Texture
     pack.json('animals')
   ============================================================ */
PARTS.Pack = class Pack {
  static load(b64) {
    const s = atob(b64.trim()), z = new Uint8Array(s.length); for (let i = 0; i < z.length; i++) z[i] = s.charCodeAt(i);
    const p = new Pack(); p.raw = THREE.inflateSync(z); const dv = new DataView(p.raw.buffer, p.raw.byteOffset), n = dv.getUint32(0, true);
    p.head = JSON.parse(new TextDecoder().decode(p.raw.subarray(4, 4 + n))); p.base = p.raw.byteOffset + 4 + n; p.buf = p.raw.buffer; p.cache = {}; return p;
  }
  bytes([o, n]) { return new Uint8Array(this.buf.slice(this.base + o, this.base + o + n)); }
  geometry(name) {
    if (this.cache[name]) return this.cache[name];
    const d = this.head.geo[name]; if (!d) throw new Error('no geometry ' + name);
    const g = new THREE.BufferGeometry(), q = new Uint16Array(this.bytes(d.a.position).buffer), v = new Float32Array(q.length);
    for (let i = 0; i < v.length; i++) v[i] = q[i] * d.s + d.o[i % 3];
    g.setAttribute('position', new THREE.BufferAttribute(v, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.bytes(d.a.normal).buffer), 3, true));
    for (const k of ['uv', 'uv1']) if (d.a[k]) g.setAttribute(k, new THREE.BufferAttribute(new Uint16Array(this.bytes(d.a[k]).buffer), 2, true));
    if (d.a.ao) g.setAttribute('ao', new THREE.BufferAttribute(this.bytes(d.a.ao), 1, true));
    if (d.a.col) g.setAttribute('color', new THREE.BufferAttribute(this.bytes(d.a.col), 3, true));
    if (d.a.extra) g.setAttribute('extra', new THREE.BufferAttribute(this.bytes(d.a.extra), 4, true));
    if (d.a.si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(this.bytes(d.a.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(this.bytes(d.a.sw), 4, true)); }
    const ib = this.bytes(d.i).buffer; g.setIndex(new THREE.BufferAttribute(d.i32 ? new Uint32Array(ib) : new Uint16Array(ib), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    return this.cache[name] = g;
  }
  async texture(name, { srgb = false, repeat = false, aniso = 4 } = {}) {
    if (this.cache['t' + name]) return this.cache['t' + name];
    const url = URL.createObjectURL(new Blob([this.bytes(this.head.img[name])], { type: 'image/webp' })), im = new Image(); im.src = url; await im.decode(); URL.revokeObjectURL(url);
    const t = new THREE.Texture(im); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return this.cache['t' + name] = t;
  }
  json(name) { return this.head.json[name]; }
};
