// 素材を読む。大きい絵は GPU へ直接送る（途中の写しを持たない）
import * as T from 'three';
import { U } from './common.js';
export const BIG = 'cobble flags lane meadow tilth limewash rubble ashlar'.split(' '), SMALL = 'cliff weathered beam deal painted clay straw canvas iron crust pebbles'.split(' ');
export const BASE = new URL('./assets/', import.meta.url).href;
const TY = { '<i2': Int16Array, i1: Int8Array, u1: Uint8Array, '<f4': Float32Array, '<u2': Uint16Array, '<u4': Uint32Array };
export async function blob(name, base = BASE) {
  const [j, b] = await Promise.all([fetch(base + name + '.json').then(r => r.json()), fetch(base + name + '.bin').then(async r => { const u = new Uint8Array(await r.arrayBuffer()); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : u.buffer; })]);
  j.get = a => new TY[a[2]](b, a[0], a[1]); return j;
}
const img = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
export async function textures(renderer, tick = () => {}) {
  const gl = renderer.getContext(), an = gl.getExtension('EXT_texture_filter_anisotropic');
  const array = async (names, size, suf, srgb, slot) => {
    const t = gl.createTexture(), lv = Math.log2(size) + 1; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, size, size, names.length); renderer.resetState();
    const ims = await Promise.all(names.map(n => img(`${BASE}tex/${n}_${suf}.webp`).then(i => (tick(), i)))); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    ims.forEach((im, k) => { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close?.(); });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, suf === 'c' ? 6 : 3);
    const x = new T.DataArrayTexture(null, size, size, names.length); renderer.properties.get(x).__webglTexture = t; renderer.properties.get(x).__webglInit = true; U[slot].value = x; renderer.resetState();
  };
  const flat = async (u, slot, mip) => { const i = await img(BASE + u), t = new T.Texture(i); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = !!mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.wrapS = t.wrapT = mip ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.needsUpdate = true; renderer.initTexture(t); U[slot].value = t; tick(); };
  await Promise.all([array(BIG, 1024, 'c', true, 'uTA'), array(BIG, 1024, 'n', false, 'uTAn'), array(SMALL, 512, 'c', true, 'uTB'), array(SMALL, 512, 'n', false, 'uTBn'), flat('ground0.webp', 'uG0'), flat('ground1.webp', 'uG1'), flat('ground2.webp', 'uG2'), flat('tex/height.webp', 'uHt', true)]);
}
export function heightTex(W) { const n = W.height.n, t = new T.DataTexture(new Uint16Array(n * n), n, n, T.RedFormat, T.HalfFloatType), h = W.get(W.height.h); for (let i = 0; i < n * n; i++) t.image.data[i] = T.DataUtils.toHalfFloat(h[i]); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uHm.value = t; return h; }
export function geom(W, d, kind) {
  const g = new T.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new T.BufferAttribute(W.get(a), k, norm)); A('aP', d.pos, 4, false); A('aN', d.nrm, 4, true);
  if (kind === 'flora') { A('aC', d.col, 4, true); A('aW', d.sway, 2, true); } else { A('aU', d.uv, 2, true); A('aT', d.tint, 4, true); A('aB', d.bake, 4, true); }
  g.setIndex(new T.BufferAttribute(W.get(d.idx), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 32767 * 1.75); if (d.r) g.boundingSphere.radius = d.r / d.s * 32767; return g;
}
export const deq = d => { const c = d.c || [0, 0, 0], s = d.s / 32767; return new T.Matrix4().makeScale(s, s, s).setPosition(c[0], c[1], c[2]); };
