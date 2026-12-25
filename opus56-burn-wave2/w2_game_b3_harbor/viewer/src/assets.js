// assets.js — GLB・データ・画像を読み、画面用の形にする
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { U, noiseTex } from './glsl.js';
/* global __SIZES__ */
const SZ = typeof __SIZES__ === 'undefined' ? {} : __SIZES__;
export async function loadAll(onP) {
  const got = {}, total = Object.values(SZ).reduce((a, b) => a + b, 0) || 1; const tick = () => onP(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / total));
  const buf = async n => { let err; for (let t = 0; t < 3; t++) try { const r = await fetch('./' + n); if (!r.ok) throw new Error(n + ' ' + r.status); if (!r.body) { const b = await r.arrayBuffer(); got[n] = b.byteLength; tick(); return b; } const rd = r.body.getReader(), parts = []; let len = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); len += value.length; got[n] = len; tick(); } const o = new Uint8Array(len); let k = 0; for (const p of parts) { o.set(p, k); k += p.length; } return o.buffer; } catch (e) { err = e; await new Promise(k => setTimeout(k, 400 * (t + 1))); } throw err; };
  const img = async n => createImageBitmap(new Blob([await buf(n)]), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  await MeshoptDecoder.ready; const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const glb = async n => { const g = await L.parseAsync(await buf(n), ''); const root = g.scene.getObjectByName('zup') || g.scene; const list = []; root.traverse(o => { if (o.isMesh) list.push(o); }); return list; };
  const [world, prin, far, dataB, walk, camv, sky, sn, sc, pano] = await Promise.all([glb('harbor.glb'), glb('princess.glb'), 'far.glb' in SZ ? glb('far.glb') : [], buf('data.json'), img('walk.png'), img('cam.png'), img('sky.png'), img('street_n.webp'), img('street_c.webp'), Promise.all(['far_a.webp', 'far_al.webp', 'far_b.webp', 'far_bl.webp'].map(n => n in SZ ? img(n) : null))]);
  return { world, prin, far, data: JSON.parse(new TextDecoder().decode(dataB)), walk, camv, sky, sn, sc, pano };
}
export const pixels = bm => { const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); return x.getImageData(0, 0, bm.width, bm.height).data; };
export function imgTex(bm, mip = true, an = 8) { const t = new THREE.Texture(bm); t.flipY = false; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = an; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }
export function dataTex(arr, w, h, type, fmt = THREE.RGBAFormat) { const t = new THREE.DataTexture(arr, w, h, fmt, type); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
export function setup(A) {
  const D = A.data, n = D.obj.length, OW = Math.ceil(Math.sqrt(n)); const T = D.types, code = [];
  const tc = i => { const t = T[D.obj[i][1]], id = D.ids[i]; if (D.obj[i][0] >= 0 && t === 'tree') return 1; if (t === 'character' || t === 'animal') return id.includes('duck') ? 4 : 2; if (t === 'snowman') return 3; if (id.startsWith('harbor.') && (t === 'boat' || t === 'ship' || t === 'buoy') && !id.includes('ship1') && !id.includes('ship2') && !id.includes('upboat') && !id.includes('slipship') && !id.includes('weir') && D.obj[i][4] < 1.2) return 4; if (id.includes('candle') && t === 'lamp') return 4; return 0; };
  const st = new Uint8Array(OW * OW * 4), os = new Float32Array(OW * OW * 4); for (let i = 0; i < n; i++) { code[i] = tc(i); const o = D.obj[i]; os.set([o[2], o[3], o[4], o[5]], i * 4); st[i * 4 + 3] = code[i]; }
  U.tObj.value = dataTex(st, OW, OW, THREE.UnsignedByteType); U.tObjS.value = dataTex(os, OW, OW, THREE.FloatType);
  const m = new Float32Array(D.mats.length * 32); D.mats.forEach((r, i) => m.set(r, i * 32)); U.tMat.value = dataTex(m, 8, D.mats.length, THREE.FloatType);
  const sl = new Float32Array(256 * 4); U.tSlots.value = dataTex(sl, 256, 1, THREE.FloatType);
  D.sh.forEach((v, i) => U.uSH.value[i].fromArray(v)); U.tNoise.value = noiseTex(); U.tSN.value = imgTex(A.sn); U.tSC.value = imgTex(A.sc);
  const p = pixels(A.sky), W = A.sky.width, H = A.sky.height / 2, f = new Uint16Array(W * H * 4), hf = THREE.DataUtils.toHalfFloat; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (y * W + x) * 4, b = ((y + H) * W + x) * 4, o = ((H - 1 - y) * W + x) * 4; for (let c = 0; c < 3; c++) f[o + c] = hf((p[a + c] * 256 + p[b + c]) / 65535); f[o + 3] = hf(1); }
  const sk = new THREE.DataTexture(f, W, H, THREE.RGBAFormat, THREE.HalfFloatType); sk.wrapS = THREE.RepeatWrapping; sk.minFilter = sk.magFilter = THREE.LinearFilter; sk.needsUpdate = true; U.tSky.value = sk;
  U.uStreet.value.set(D.street.y0, D.street.y1, D.street.hw);
  return { D, OW, st, sl, os, code, n };
}
