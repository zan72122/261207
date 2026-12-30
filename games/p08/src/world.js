// The town at run time: textures, baked light, wet stone, windows, lamp glass, leaves, and the light groups.
// Moon and lamp light on static surfaces come from the bake (light map or vertices); only what moves is shadowed live.
import * as THREE from 'three';
import { gunzipSync } from 'fflate';
import { material, U, NG, NL, G } from './shared.js';
import { SHADOW_GLSL, SU } from './shadows.js';
import { parsePack } from './meshpack.js';
import { STATIC_VERT, STATIC_FRAG, LEAF_VERT, LEAF_FRAG, GLASS_VERT, GLASS_FRAG, BULB_VERT, BULB_FRAG, LAMP_GAIN, NQ } from './world_glsl.js';

const LAYERS = 12, TILE = 1024, STEP = 0.14;               // STEP: seconds between neighbours on a rope of lamps
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => { x = sat(x); return x * x * (3 - 2 * x); };

async function fetchBytes(url, onPart) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total) { const b = new Uint8Array(await r.arrayBuffer()); onPart?.(1); return b; }
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onPart?.(Math.min(1, n / total)); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
async function fetchPack(url, onPart) {
  let b; try { b = await fetchBytes(url + '.gz', onPart); } catch { b = await fetchBytes(url, onPart); }
  if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b);
  return parsePack(b.byteOffset || b.byteLength !== b.buffer.byteLength ? b.slice().buffer : b.buffer);
}
function loadImage(url) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image ' + url)); i.src = url; }); }

/** 4x3 sheet of tiles -> a mip-mapped texture array. Straight to GL: 50 MB of pixels never has to sit in JS memory. */
function sheetToArray(renderer, img, srgb, into) {
  const gl = renderer.getContext(), t = gl.createTexture(), cv = document.createElement('canvas'); cv.width = cv.height = TILE;
  const cx = cv.getContext('2d', { alpha: false }), sw = img.width / 4, sh = img.height / 3;
  renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, TILE, TILE, LAYERS);
  const px = (k, v) => renderer.state.pixelStorei ? renderer.state.pixelStorei(k, v) : gl.pixelStorei(k, v);
  px(gl.UNPACK_FLIP_Y_WEBGL, false); px(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); px(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); px(gl.UNPACK_ALIGNMENT, 4);
  cx.setTransform(1, 0, 0, -1, 0, TILE);                       // v grows upwards in the generator
  for (let i = 0; i < LAYERS; i++) { cx.drawImage(img, (i % 4) * sw, (i / 4 | 0) * sh, sw, sh, 0, 0, TILE, TILE); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, TILE, TILE, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv); }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ex.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(srgb ? 8 : 4, gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, null); cv.width = cv.height = 1;
  const e = into || new THREE.ExternalTexture(null); e.sourceTexture = t; return e;
}
function lightTex(img) {
  const t = new THREE.Texture(img); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
}

/** Index buffers without the triangles that nobody can see from far away or in the rippled reflection. Vertices are shared, so they cost only indices. */
function thin(g, m, areas) {
  const P = g.getAttribute('position').array, w = g.getAttribute('position').itemSize, I = g.index.array, sx = m.scale.x, n = I.length, out = areas.map(() => new I.constructor(n)), len = areas.map(() => 0), lim = areas.map(a => (2 * a / (sx * sx)) ** 2);
  for (let i = 0; i < n; i += 3) {
    const a = I[i] * w, b = I[i + 1] * w, c = I[i + 2] * w, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, q = x * x + y * y + z * z; for (let k = 0; k < lim.length; k++) if (q >= lim[k]) { const o = out[k], j = len[k]; o[j] = I[i]; o[j + 1] = I[i + 1]; o[j + 2] = I[i + 2]; len[k] = j + 3; }
  }
  return out.map((o, k) => { const q = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) q.setAttribute(name, a); q.setIndex(new THREE.BufferAttribute(o.slice(0, len[k]), 1)); q.boundingBox = g.boundingBox; q.boundingSphere = g.boundingSphere; return q; });
}

export async function createWorld(ctx) {
  const { renderer, scene } = ctx, base = ctx.assetBase ?? 'assets/', url = { bin: base + 'world.bin', alb: base + 'alb.jpg', nrm: base + 'nrm.jpg', lmA: base + 'lmA.jpg', lmB: base + 'lmB.jpg', ...(ctx.worldUrls || {}) };
  // ---------------------------------------------------------------- loading
  const part = {}, weight = { bin: .5, alb: .15, nrm: .2, lm: .15 }, tell = (k, v) => { part[k] = v; ctx.onProgress?.(Math.min(1, Object.keys(weight).reduce((s, q) => s + weight[q] * (part[q] || 0), 0))); };
  const img = async (k, u) => { const i = await loadImage(u); tell(k, 1); return i; };
  const [pack, iAlb, iNrm, lmA, lmB] = await Promise.all([fetchPack(url.bin, v => tell('bin', v * .95)), img('alb', url.alb), img('nrm', url.nrm), loadImage(url.lmA), img('lm', url.lmB)]);
  tell('bin', 1);
  U.uAlb.value = sheetToArray(renderer, iAlb, true); U.uNrm.value = sheetToArray(renderer, iNrm, false);
  renderer.domElement.addEventListener('webglcontextrestored', async () => {   // iPad drops contexts in the background: raw GL textures must be rebuilt by hand
    const [a, n] = await Promise.all([loadImage(url.alb), loadImage(url.nrm)]); sheetToArray(renderer, a, true, U.uAlb.value); sheetToArray(renderer, n, false, U.uNrm.value); });
  const uLmA = { value: lightTex(lmA) }, uLmB = { value: lightTex(lmB) }, uPix = { value: .0016 };
  const pr = pack.meta?.probe;                              // moon visibility over the walkable ground, for everything that moves
  if (pr && pack.has(pr.mesh || 'probe')) {
    const a = pack.get(pr.mesh || 'probe').geometry.getAttribute('rgba').array, t = new THREE.DataTexture(new Uint8Array(a), pr.nx, pr.nz); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    U.uProbe.value = t; U.uProbeR.value.set(pr.x0, pr.z0, 1 / pr.w, 1 / pr.h);
  }
  // ---------------------------------------------------------------- materials (main pass, and a cheap clipped twin for the water reflection)
  const arr = (n, f) => ({ value: Array.from({ length: n }, f) }), uQP = arr(NQ, () => new THREE.Vector4(0, -99, 0, 1)), uQC = arr(NQ, () => new THREE.Vector3()), uQD = arr(NQ, () => new THREE.Vector3());
  const uni = { ...SU, uLmA, uLmB, uPix, uQP, uQC, uQD }, mk = (vert, frag, defines, rest = {}) => material({ vert, frag, uniforms: uni, defines: { SHADOW_STATIC: 1, NQ, LGAIN: `vec3(${LAMP_GAIN.map(v => v.toFixed(3)).join()})`, ...defines }, chunks: '', ...rest });
  const pair = (vert, frag, defines, rest) => [mk(vert, frag, defines, rest), mk(vert, frag, { ...defines, REFLECT: 1 }, rest)];
  const intUv = pack.names.some(n => n.startsWith('leaf') && pack.get(n).geometry.attributes.uv.array instanceof Int16Array), SF = SHADOW_GLSL + STATIC_FRAG;
  const mats = { lm: pair(STATIC_VERT, SF, { LM: 1 }), vl: pair(STATIC_VERT, SF, {}), leaf: pair(LEAF_VERT, SHADOW_GLSL + LEAF_FRAG, { UVK: intUv ? '(1./2048.)' : '1.' }, { side: THREE.DoubleSide }), glass: pair(GLASS_VERT, GLASS_FRAG, {}), bulb: pair(BULB_VERT, BULB_FRAG, {}) };
  const root = new THREE.Group(); root.name = 'world'; const chunks = [], staticMeshes = [], all = [];
  for (const name of pack.names) {
    const { geometry: g, extra } = pack.get(name), kind = name.split('_')[0]; if (!mats[kind]) continue;
    for (const k of ['normal8', 'color8', 'bakeA', 'bakeB', 'lm']) if (g.attributes[k]) g.attributes[k].normalized = true;
    const p = g.getAttribute('position'); if (p.itemSize === 4) g.setAttribute('aP4', p);    // same GL buffer, read twice: xyz for everyone, w = texture layer for us
    const mesh = new THREE.Mesh(g, mats[kind][0]); mesh.name = name; mesh.userData.pair = mats[kind];
    if (extra?.org) { mesh.position.fromArray(extra.org); const s = extra.scale; Array.isArray(s) ? mesh.scale.fromArray(s) : mesh.scale.setScalar(s); }
    mesh.matrixAutoUpdate = false; mesh.updateMatrix(); mesh.updateMatrixWorld(true);
    g.computeBoundingBox(); const box = g.boundingBox.clone().applyMatrix4(mesh.matrixWorld); const pad = kind === 'bulb' || kind === 'leaf' ? .2 : 0;
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += pad; box.expandByScalar(pad);
    staticMeshes.push(mesh); ctx.staticCasters?.push(mesh);
    if (kind === 'lm' || kind === 'vl') chunks.push({ mesh, box }); mesh.renderOrder = kind === 'lm' ? 1 : kind === 'vl' ? 0 : 2;
    mesh.userData.lod = kind === 'vl' ? [g, ...thin(g, mesh, [.0010, .0070])] : null; mesh.userData.box = box; root.add(mesh); all.push(mesh);
  }
  scene.add(root);
  // Just before each render: the reflection gets the cheap materials and coarse geometry; far districts drop triangles below about a pixel.
  const prev = scene.onBeforeRender, eye = new THREE.Vector3(), LOD_FAR = 34; const lod = { on: true, bias: 1 };
  scene.onBeforeRender = function (rd, sc, cam, ...a) {
    prev?.call(this, rd, sc, cam, ...a); const refl = U.uClipY.value > -1e3 ? 1 : 0; eye.setFromMatrixPosition(cam.matrixWorld); const far = LOD_FAR * lod.bias * 44 / (cam.fov || 44);
    for (const m of all) { const u = m.userData; m.material = u.pair[refl]; if (u.lod) { let k = refl ? 2 : 0; if (!refl && lod.on) { const d = u.box.distanceToPoint(eye); k = d > far + (u.far ? -1.5 : 1.5) ? 1 : 0; u.far = k; } if (m.geometry !== u.lod[k]) m.geometry = u.lod[k]; } }
  };

  // ---------------------------------------------------------------- windows: when does each one light after its group is lit?
  const glass = pack.has('glass') ? pack.get('glass').geometry : null, windows = [];
  if (glass) {
    const P = glass.getAttribute('position'), X = glass.getAttribute('gx'), O = glass.getAttribute('order'), Nn = glass.getAttribute('normal8'), n = P.count, on = new Float32Array(n), by = {};
    for (let i = 0; i < n; i += 4) { const w = { i, g: Math.round(X.getX(i)), seed: X.getY(i), order: O.getX(i), x: 0, y: 0, z: 0, on: 0, n: [Nn.getX(i), Nn.getY(i), Nn.getZ(i)] }; for (let k = 0; k < 4; k++) { w.x += P.getX(i + k) / 4; w.y += P.getY(i + k) / 4; w.z += P.getZ(i + k) / 4; } windows.push(w); (by[w.g] ||= []).push(w); }
    for (const l of Object.values(by)) {
      if (l.length > 24) { l.sort((a, b) => a.x - b.x); l.forEach((w, k) => { w.on = .2 + 6.5 * k / l.length + w.seed * .7; }); }   // whole streets: the light walks along the town
      else l.forEach(w => { w.on = w.seed >= 1.5 ? 1.6 : .35 + w.order * .20 + (w.seed % 1) * .18; });
    }
    for (const w of windows) for (let k = 0; k < 4; k++) on[w.i + k] = w.on;
    glass.setAttribute('aOn', new THREE.BufferAttribute(on, 1));
  }
  // ---------------------------------------------------------------- lamp glass: find each globe so that its flame can be drawn inside it
  const bulbs = [];
  if (pack.has('bulb')) {
    const g = pack.get('bulb').geometry, P = g.getAttribute('position'), X = g.getAttribute('gx'), n = P.count, own = new Array(n), key = new Map();
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = X.getX(i) + '/' + X.getY(i) + '/' + X.getZ(i), R = X.getZ(i) > 1.5 ? 9 : .5; let l = key.get(k); if (!l) key.set(k, l = []);
      let b = l.find(b => Math.abs(b.x0 - x) + Math.abs(b.y0 - y) + Math.abs(b.z0 - z) < R); if (!b) { b = { g: Math.round(X.getX(i)), order: X.getY(i), kind: X.getZ(i), x0: x, y0: y, z0: z, a: [x, y, z], b: [x, y, z] }; l.push(b); bulbs.push(b); }
      const c = [x, y, z]; for (let k = 0; k < 3; k++) { b.a[k] = Math.min(b.a[k], c[k]); b.b[k] = Math.max(b.b[k], c[k]); } own[i] = b;
    }
    const C = new Float32Array(n * 4); for (const b of bulbs) { b.c = b.a.map((v, k) => (v + b.b[k]) / 2); b.r = (b.b[0] - b.a[0]) / 2; }
    for (let i = 0; i < n; i++) C.set([...own[i].c, own[i].r], i * 4);
    g.setAttribute('aC', new THREE.BufferAttribute(C, 4));
  }
  const lampOrders = {}; for (const b of bulbs) (lampOrders[b.g] ||= []).push(b.order); for (const k in lampOrders) lampOrders[k].sort((a, b) => a - b);
  // ---------------------------------------------------------------- the lamps themselves (same list the baker used)
  const list = pack.meta?.lamps || ctx.anchors?.lamps || [], lamps = list.map(l => {
    const p = l.p || l.pos, g = l.g; let best = 1e9, on = 0, dir = null;
    for (const b of bulbs) if (b.g === g) { const d = Math.hypot(b.c[0] - p[0], b.c[1] - p[1], b.c[2] - p[2]); if (d < best) { best = d; on = b.order * STEP; } }
    if (best > .35) for (const w of windows) if (w.g === g) { const d = Math.hypot(w.x - p[0], w.y - p[1], w.z - p[2]); if (d < best) { best = d; on = w.on; dir = w.n; } }
    return { p, dir, q: 0, power: l.power, g, r: l.r ?? 9, on, w: 0, lev: 0, d: 0, ph: (p[0] * 7.3 + p[2] * 3.1) % 6.28 };
  });
  const byGroup = Array.from({ length: NG }, () => []), sumP = new Float64Array(NG), last = new Float64Array(NG).fill(.8); lamps.forEach(l => { byGroup[l.g].push(l); sumP[l.g] += l.power; last[l.g] = Math.max(last[l.g], l.on + .9); });
  for (const w of windows) last[w.g] = Math.max(last[w.g], w.on + 1); for (const b of bulbs) last[b.g] = Math.max(last[b.g], b.order * STEP + 1);

  const gT = U.uGT.value, gL = U.uGL.value, forced = new Float32Array(NG).fill(-1), ramp = (t, on) => t < on ? 0 : ease((t - on) / .55);
  function level(g) {
    const t = gT[g]; if (t < 0) return 0; if (forced[g] >= 0) return forced[g]; if (t > last[g]) return 1; if (!byGroup[g].length) return ease(t / 1.2);
    let s = 0; for (const l of byGroup[g]) s += l.power * ramp(t, l.on); return s / sumP[g];
  }
  const gid = g => typeof g === 'string' ? G[g] : g;
  const ignite = g => { g = gid(g); if (gT[g] < 0) { gT[g] = 0; forced[g] = -1; } }, instant = g => { g = gid(g); gT[g] = 1e4; forced[g] = -1; gL[g] = 1; };
  const setLevel = (g, l) => { g = gid(g); forced[g] = l; gT[g] = l > 0 ? 1e4 : -1; gL[g] = l; };
  instant(G.bg);
  // The n strongest neighbours of a point. A weight falls to zero exactly where the next lamp would take over, so nothing jumps;
  // it is also smoothed in time, for lamps that have just been lit.
  const cand = [];
  function nearest(n, key, dt, x, y, z, bonus, band, put) {
    cand.length = 0; for (const l of lamps) { if (l.lev <= 0) { l[key] = 0; continue; } const a = l.p[0] - x, b = (l.p[1] - y) * .8, c = l.p[2] - z; l.d = Math.sqrt(a * a + b * b + c * c) - Math.min(2, l.power) * bonus; cand.push(l); }
    cand.sort((a, b) => a.d - b.d); const dn = cand.length > n ? cand[n].d : 1e9, k = dt > 0 ? 1 - Math.exp(-dt * 7) : 1;
    for (let i = 0; i < cand.length; i++) { const l = cand[i], t = i < n ? ease((dn - l.d) / band) : 0; l[key] += (t - l[key]) * k; }
    cand.sort((a, b) => b[key] - a[key]); const w = cand.length > n ? cand[n][key] : 0;
    for (let i = 0; i < n; i++) { const l = cand[i]; put(i, l, l ? sat((l[key] - w) / Math.max(1e-3, 1 - w)) : 0); }
  }
  const GAIN = new THREE.Vector3(...LAMP_GAIN), fwd = new THREE.Vector3(), LP = U.uLP.value, LC = U.uLC.value, col = (C, l, w) => { const T = U.uTime.value; C.copy(U.uGCol.value[l.g]).multiply(GAIN).multiplyScalar(l.power * l.lev * w * (1 + .035 * Math.sin(T * 7.1 + l.ph) * Math.sin(T * 3.3 + l.ph * 2))); };
  function pick(dt, f) {
    for (const l of lamps) l.lev = gT[l.g] < 0 ? 0 : forced[l.g] >= 0 ? forced[l.g] : ramp(gT[l.g], l.on);
    nearest(NL, 'w', dt, f.x, f.y, f.z, .9, 1.4, (i, l, w) => { if (!l) { LP[i].set(0, -99, 0, 1); LC[i].set(0, 0, 0); return; } LP[i].set(l.p[0], l.p[1], l.p[2], l.r); col(LC[i], l, w); });
    if (ctx.camera) { ctx.camera.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() > 1e-6) fwd.normalize(); }
    nearest(NQ, 'q', dt, f.x + fwd.x * 6, f.y + 1, f.z + fwd.z * 6, 2.2, 2.5, (i, l, w) => { if (!l) { uQP.value[i].set(0, -99, 0, 1); uQC.value[i].set(0, 0, 0); return; } uQP.value[i].set(l.p[0], l.p[1], l.p[2], 24); col(uQC.value[i], l, w); if (l.dir) uQD.value[i].fromArray(l.dir); else uQD.value[i].set(0, 0, 0); });
  }
  const F0 = new THREE.Vector3();
  function update(dt, focus) {
    for (let g = 0; g < NG; g++) if (gT[g] >= 0) { if (gT[g] < 1e4) gT[g] += dt; gL[g] = level(g) * (1 + .012 * Math.sin(U.uTime.value * 5.3 + g * 2.1)); } else gL[g] = 0;
    const c = ctx.camera; if (c?.isPerspectiveCamera) uPix.value = 2 * Math.tan(c.fov * Math.PI / 360) / Math.max(1, renderer.domElement.height);
    pick(dt, focus || F0);
  }
  const lampLit = (g, order) => { g = gid(g); return gT[g] < 0 ? 0 : ramp(gT[g], order * STEP); };
  const api = {
    root, chunks, staticMeshes, meshes: all, groups: G, setLevel, ignite, instant, level: g => gL[gid(g)], lampLit, update, lampOrders, lod, bulbs, windows, lamps, mats, pack,
    lampCount: bulbs.length, windowCount: windows.length, stepSeconds: STEP, duration: g => last[gid(g)],
    litLamps: () => bulbs.reduce((s, b) => s + (lampLit(b.g, b.order) > .5 ? 1 : 0), 0), litWindows: () => windows.reduce((s, w) => s + (gT[w.g] >= 0 && ramp(gT[w.g], w.on) > .5 ? 1 : 0), 0),
    get shadowSource() { return U.uBakeMoon.value > .5 ? 'baked' : 'dynamic'; }, setShadowSource(m) { U.uBakeMoon.value = m === 'dynamic' ? 0 : 1; },
    async setLightmaps(a, b) { const [i, j] = await Promise.all([a && loadImage(a), b && loadImage(b)]); if (i) { uLmA.value.dispose(); uLmA.value = lightTex(i); } if (j) { uLmB.value.dispose(); uLmB.value = lightTex(j); } },
  };
  update(0, ctx.camera?.position); ctx.onProgress?.(1); return api;
}
