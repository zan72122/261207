/* ============================================================
   部品 81  PackFiles  ─ 素材を別ファイルから読む（汎用。m08 の Pack を継承し、入口だけ差しかえる）
     const pack = await PARTS.PackFiles.load({ dir:'assets/', bin:'shapes.bin', images:['wood','fruit_c',…], ver:'?v=…', on:(済み,全部)=>{} })
     使い方は Pack と同じ（geometry / texture / json）。形は 1 つの塊、画像は 1 枚ずつ。全部を同時に取りに行き、失敗したら少し待って取り直す
   ============================================================ */
PARTS.PackFiles = class extends PARTS.Pack {
  static async load({ dir = 'assets/', bin = 'shapes.bin', images = [], ver = '', on = () => {} }) {
    let n = 0; const all = images.length + 1, tick = v => { on(++n, all); return v; }, again = async (fn, k = 0) => { try { return await fn(); } catch (e) { if (k > 4) throw e; await new Promise(r => setTimeout(r, 400 * 2 ** k)); return again(fn, k + 1); } }, p = new this(); p.cache = {}; p.im = {};
    const pic = async name => { const im = new Image(); im.src = `${dir}${name}.webp${ver}`; await im.decode(); return im; }; for (const name of images) p.im[name] = again(() => pic(name)).then(tick);
    const z = await again(async () => { const r = await fetch(dir + bin + ver); if (!r.ok) throw new Error(bin + ' ' + r.status); return new Uint8Array(await r.arrayBuffer()); }); p.raw = THREE.inflateSync(z); const dv = new DataView(p.raw.buffer, p.raw.byteOffset), h = dv.getUint32(0, true); p.head = JSON.parse(new TextDecoder().decode(p.raw.subarray(4, 4 + h))); p.base = p.raw.byteOffset + 4 + h; p.buf = p.raw.buffer; tick(); return p;
  }
  async texture(name, { srgb = false, repeat = false, aniso = 4 } = {}) {
    if (this.cache['t' + name]) return this.cache['t' + name]; const t = new THREE.Texture(await this.im[name]); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return this.cache['t' + name] = t;
  }
};
