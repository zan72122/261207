// bench.js — shadow cost measurements (docs: METHOD.md). Plain ES module with no imports, so it can drive the built game.js
// from outside. engine = window.__p08 = { ctx, parts, frame(dt), renderFrame(), setShadow({mode,res,every,lamp}) }.
// Nothing here is loaded by the game itself.

// ---------------------------------------------------------------- conditions
// every = [near map, far map]: redraw interval in frames. The game itself runs C + lamp (= D) with every [1, 3].
export const BASE_RES = 1024;
const c = (id, label, shadow, group, extra = {}) => ({ id, label, shadow: { res: BASE_RES, every: [1, 3], lamp: false, far: true, ...shadow }, group, casters: 'all', ...extra });
export const CONDITIONS = [
  c('A', '影なし', { mode: 'off' }, 'mode'),
  c('B', 'ベイクだけ', { mode: 'baked' }, 'mode'),
  c('C1', '混成・月1枚', { mode: 'hybrid', far: false }, 'mode'),
  c('C', '混成・月2枚', { mode: 'hybrid' }, 'mode'),
  c('D', '混成＋灯り1枚', { mode: 'hybrid', lamp: true }, 'mode'),
  c('E', '全部動的・月2段', { mode: 'dynamic' }, 'mode'),
  c('F', '全部動的＋灯り1枚', { mode: 'dynamic', lamp: true }, 'mode'),
  ...[2048, 512, 256, 128].map(r => c('C@' + r, '混成 ' + r, { mode: 'hybrid', res: r }, 'res')),
  ...[2048, 512, 256, 128].map(r => c('E@' + r, '全部動的 ' + r, { mode: 'dynamic', res: r }, 'res')),
  ...[1, 2, 3].map(n => c('C/' + n, `混成 ${n}フレームごと`, { mode: 'hybrid', every: [n, n] }, 'every')),
  ...[1, 2, 3].map(n => c('E/' + n, `全部動的 ${n}フレームごと`, { mode: 'dynamic', every: [n, n] }, 'every')),
  c('C-p', '混成：姫だけ', { mode: 'hybrid' }, 'casters', { casters: 'princess' }),
  c('C-pr', '混成：姫＋住人', { mode: 'hybrid' }, 'casters', { casters: 'people' }),
];
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
/** frames after which the redraw pattern repeats */
export const cycle = k => { if (!/hybrid|dynamic/.test(k.shadow.mode)) return 1; const [n, f] = k.shadow.every; return k.shadow.far ? lcm(n, f) : n; };
export const condById = id => CONDITIONS.find(x => x.id === id);

// Fixed cameras. princess: [x,y,z,yaw]
export const VIEWS = {
  quay: { label: '西の波止場', princess: [-13, 1.2, 2.2, 0.6], cam: [-15.4, 3.5, 6.9], look: [-12.6, 1.9, 0.2], fov: 45 },
  plaza: { label: '広場', princess: [10.2, 1.2, -6.8, 2.4], cam: [8.0, 4.2, -0.9], look: [12.2, 2.2, -9.5], fov: 45 },
  harbour: { label: '桟橋から町', princess: [-20, 1.02, 21, 3.1], cam: [-20.6, 3.6, 27.6], look: [-12, 3.2, 0], fov: 50 },
};

// ---------------------------------------------------------------- hooks that must exist before the game starts
/** Records every GPU allocation and lets the bench hold the game's own rAF loop. Call with the game's window before its scripts run. */
export function installProbe(win) {
  const P = win.WebGL2RenderingContext.prototype, S = win.__gpuMem = { tex: new Map(), buf: new Map(), rb: new Map() };
  const BPP = { 0x8058: 4, 0x8C43: 4, 0x8D8E: 4, 0x8051: 3, 0x8229: 1, 0x822B: 2, 0x881A: 8, 0x8814: 16, 0x822F: 4, 0x822D: 2, 0x822E: 4, 0x8230: 8, 0x8C3A: 4, 0x8C3D: 4, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8059: 4, 0x1908: 4, 0x1907: 3, 0x1903: 1, 0x8D7C: 4, 0x8231: 1, 0x8232: 1, 0x8233: 2, 0x8234: 2, 0x8235: 4, 0x8236: 4 };
  const bind = { 0x0DE1: 0x8069, 0x806F: 0x806A, 0x8C1A: 0x8C1D, 0x8513: 0x8514 };
  const cur = (gl, t) => gl.getParameter(bind[t >= 0x8515 && t <= 0x851A ? 0x8513 : t]);
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { try { f.call(this, a); } catch { /* bookkeeping only */ } return o.apply(this, a); }; };
  const vol = (w, h, d, lv, bpp, is3d) => { let s = 0; for (let i = 0; i < lv; i++) { s += Math.max(1, w >> i) * Math.max(1, h >> i) * (is3d ? Math.max(1, d >> i) : d) * bpp; } return s; };
  wrap('texStorage2D', function ([t, lv, f, w, h]) { S.tex.set(cur(this, t), { w, h, d: t === 0x8513 ? 6 : 1, lv, f, bytes: vol(w, h, t === 0x8513 ? 6 : 1, lv, BPP[f] ?? 4) }); });
  wrap('texStorage3D', function ([t, lv, f, w, h, d]) { S.tex.set(cur(this, t), { w, h, d, lv, f, bytes: vol(w, h, d, lv, BPP[f] ?? 4, t === 0x806F) }); });
  const img = function (t, lv, f, w, h, d, bytes) { const x = cur(this, t), o = S.tex.get(x) || { w, h, d, lv: 0, f, bytes: 0, l: {} }; o.l ||= {}; o.l[t + ':' + lv] = bytes; if (!lv) Object.assign(o, { w, h, d, f }); o.lv = Math.max(o.lv, lv + 1); o.bytes = Object.values(o.l).reduce((p, q) => p + q, 0); S.tex.set(x, o); };
  wrap('texImage2D', function (a) { const [t, lv, f] = a; const src = a.length < 8 ? a[5] : null, w = src ? (src.videoWidth || src.naturalWidth || src.width) : a[3], h = src ? (src.videoHeight || src.naturalHeight || src.height) : a[4]; img.call(this, t, lv, f, w, h, 1, w * h * (BPP[f] ?? 4)); });
  wrap('texImage3D', function (a) { const [t, lv, f, w, h, d] = a; img.call(this, t, lv, f, w, h, d, w * h * d * (BPP[f] ?? 4)); });
  wrap('compressedTexImage2D', function (a) { img.call(this, a[0], a[1], a[2], a[3], a[4], 1, a[6].byteLength); });
  wrap('generateMipmap', function ([t]) { const o = S.tex.get(cur(this, t)); if (o && o.l && o.lv === 1) { o.bytes = Math.round(o.bytes * 4 / 3); o.mip = true; } });
  wrap('renderbufferStorage', function ([, f, w, h]) { S.rb.set(this.getParameter(0x8CA7), { w, h, f, samples: 1, bytes: w * h * (BPP[f] ?? 4) }); });
  wrap('renderbufferStorageMultisample', function ([, n, f, w, h]) { S.rb.set(this.getParameter(0x8CA7), { w, h, f, samples: n, bytes: w * h * Math.max(1, n) * (BPP[f] ?? 4) }); });
  wrap('bufferData', function ([t, d]) { const q = { 0x8892: 0x8894, 0x8893: 0x8895, 0x8A11: 0x8A28 }[t]; if (q) S.buf.set(this.getParameter(q), { t, bytes: typeof d === 'number' ? d : d.byteLength }); });
  wrap('deleteTexture', ([x]) => S.tex.delete(x)); wrap('deleteBuffer', ([x]) => S.buf.delete(x)); wrap('deleteRenderbuffer', ([x]) => S.rb.delete(x));
  const raf = win.requestAnimationFrame.bind(win); win.__held = [];
  win.requestAnimationFrame = f => win.__hold ? (win.__held.push(f), 0) : raf(t => win.__hold ? win.__held.push(f) : f(t));
}

// ---------------------------------------------------------------- small helpers
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const quant = (s, q) => { if (!s.length) return null; const p = (s.length - 1) * q, i = Math.floor(p); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (p - i); };
export const stats = a => { const s = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return s.length ? { n: s.length, med: quant(s, .5), q1: quant(s, .25), q3: quant(s, .75), min: s[0], max: s[s.length - 1] } : null; };
const tick = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = () => { m.port1.close(); r(); }; m.port2.postMessage(0); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
export function timerGranularity() { let m = 1e9; for (let i = 0; i < 40; i++) { const a = performance.now(); let b = a; while (b === a) b = performance.now(); m = Math.min(m, b - a); } return m; }

// ---------------------------------------------------------------- the rig that drives the engine
export function makeRig(E, win = window) {
  const { ctx, parts } = E, R = ctx.renderer, gl = R.getContext(), cam = ctx.camera, undo = [], views = VIEWS;
  let view = null; win.__hold = true; const lock0 = ctx.quality?.lock; if (ctx.quality) ctx.quality.lock = true;
  // the camera is pinned: whatever the game's camera code does, the frame is drawn from the fixed view
  const pin = () => { if (!view) return; cam.position.set(...view.cam); cam.up.set(0, 1, 0); cam.fov = view.fov || 45; cam.updateProjectionMatrix(); cam.lookAt(...view.look); cam.updateMatrixWorld(true); };
  const rig = parts.rig; if (rig?.update) { const o = rig.update; rig.update = function (...a) { if (!view) return o.apply(this, a); pin(); }; undo.push(() => { rig.update = o; }); }
  // ---- section labels: which part is drawing right now
  let sec = 'main', shadowArgs = null; const wrapSec = (o, k, name) => { if (!o?.[k]) return false; const f = o[k]; o[k] = function (...a) { const p = sec; sec = name; if (name === 'shadow') shadowArgs = a; try { return f.apply(this, a); } finally { sec = p; } }; undo.push(() => { o[k] = f; }); return true; };
  const wrapped = { shadow: wrapSec(parts.shadows, 'render', 'shadow'), reflection: wrapSec(parts.water, 'renderReflection', 'reflection'), post: wrapSec(parts.post, 'end', 'post') };
  // ---- dynamic casters by kind
  const all = ctx.casters.slice(), kindOf = m => { for (let o = m; o; o = o.parent) if (o.userData?.kind) return o.userData.kind; return 'other'; };
  const kinds = all.map(kindOf), sets = { all: () => true, princess: k => k === 'princess', people: k => k === 'princess' || k === 'resident' };
  const setCasters = n => { const f = sets[n], l = all.filter((_, i) => f(kinds[i])); ctx.casters.length = 0; ctx.casters.push(...l); };
  const api = {
    E, R, gl, views, win, wrapped, casterKinds: kinds.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {}),
    get section() { return sec; }, get shadowArgs() { return shadowArgs; },
    setView(k) { view = views[k]; const p = view.princess, c = parts.princess; c?.setPos?.(p[0], p[1], p[2]); c?.face?.(p[3] || 0, true); E.frame(0); pin(); },
    apply(cond) { const { mode, res, every, lamp, far } = cond.shadow, sh = parts.shadows; setCasters(cond.casters || 'all'); E.setShadow({ mode, res, lamp }); sh.setEvery?.(...every); sh.farOn = far; if (lamp) for (let i = 0; i < 4; i++) sh.render(parts.princess.pos, .3); },   // the lamp shadow fades in over time: let it finish
    /** drawing only: game logic is not part of the question */
    frame() { E.renderFrame(); },
    /** waits until the GPU has finished: the read depends on the last pass drawn to the canvas */
    sync() { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, api._px); },
    _px: new Uint8Array(4),
    dispose() { setCasters('all'); E.setShadow({ ...condById('C').shadow }); for (const u of undo.reverse()) u(); view = null; if (ctx.quality) ctx.quality.lock = lock0; win.__hold = false; for (const f of win.__held.splice(0)) win.requestAnimationFrame(f); },
  };
  return api;
}

// ---------------------------------------------------------------- counting (device independent)
const blank = () => ({ draws: 0, tris: 0, vertsIn: 0, vertsUnique: 0, programs: 0, texBinds: 0, uniforms: 0, uploadBytes: 0, clears: 0, targetTexels: 0, targets: 0 });
/** Wraps the GL instance. dry=true skips the rasteriser, so counting is quick even without a GPU. */
export function makeCounter(rig, { dry = false } = {}) {
  const { gl, R } = rig, own = [], out = {}, S = () => out[rig.section] ||= blank(); let vp = [0, 0, 0, 0], tkey = 0, last = {}, casters = [];
  const set = (o, k, f) => { const had = Object.prototype.hasOwnProperty.call(o, k), orig = o[k]; o[k] = f(orig); own.push(() => { if (had) o[k] = orig; else delete o[k]; }); };
  const triOf = (m, n) => m === 4 ? n / 3 : m === 5 || m === 6 ? Math.max(0, n - 2) : 0;
  const target = () => { const s = S(), k = tkey + ':' + vp.join(); if (last[rig.section] !== k) { last[rig.section] = k; s.targets++; s.targetTexels += vp[2] * vp[3]; } return s; };
  const draw = (m, n, i) => { const s = target(); s.draws++; s.tris += triOf(m, n) * i; s.vertsIn += n * i; };
  const G = { drawElements: a => draw(a[0], a[1], 1), drawArrays: a => draw(a[0], a[2], 1), drawRangeElements: a => draw(a[0], a[3], 1), drawElementsInstanced: a => draw(a[0], a[1], a[4]), drawArraysInstanced: a => draw(a[0], a[2], a[3]) };
  for (const k in G) set(gl, k, o => function (...a) { G[k](a); if (!dry) return o.apply(gl, a); });
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) set(md, 'multiDrawElementsWEBGL', o => function (...a) { const s = target(); s.draws++; for (let i = 0; i < a[6]; i++) { s.tris += triOf(a[0], a[1][a[2] + i]); s.vertsIn += a[1][a[2] + i]; } if (!dry) return o.apply(md, a); });
  const inc = (k, f) => set(gl, k, o => function (...a) { f(S(), a); return o.apply(gl, a); });
  inc('useProgram', s => s.programs++); inc('bindTexture', s => s.texBinds++); inc('clear', s => s.clears++);
  inc('viewport', (s, a) => { vp = a; }); inc('bindFramebuffer', () => tkey++); inc('framebufferTextureLayer', () => tkey++);
  for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(gl))) if (/^uniform(Matrix)?\d/.test(k)) inc(k, s => s.uniforms++);
  inc('bufferSubData', (s, a) => { s.uploadBytes += a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2].byteLength; });
  inc('texSubImage2D', (s, a) => { const d = a[8]; s.uploadBytes += d?.byteLength || (typeof a[4] === 'number' && a.length > 7 ? a[4] * a[5] * 4 : 0); });
  vp = [...gl.getParameter(gl.VIEWPORT)];
  const rb = R.renderBufferDirect; R.renderBufferDirect = function (cam, scene, geo, mat, obj, grp) { const s = S(); s.vertsUnique += geo.attributes.position.count * (obj.isInstancedMesh ? obj.count : geo.isInstancedBufferGeometry && isFinite(geo.instanceCount) ? geo.instanceCount : 1); if (rig.section === 'shadow') casters.push({ cam, pv: cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse), geo, mat, obj, vp: vp.slice(), grp }); return rb.call(this, cam, scene, geo, mat, obj, grp); }; own.push(() => { R.renderBufferDirect = rb; });
  return { take() { const r = JSON.parse(JSON.stringify(out)); for (const k in out) delete out[k]; last = {}; const cs = casters; casters = []; return { passes: r, casters: cs }; }, dispose() { for (const u of own.reverse()) u(); } };
}
const addInto = (a, b, k = 1) => { for (const s in b) { a[s] ||= blank(); for (const f in b[s]) a[s][f] += b[s][f] * k; } return a; };
const total = p => { const t = blank(); for (const s in p) for (const f in t) t[f] += p[s][f]; return t; };

/** Shadow-map texels written, overlap included: projected area of every caster triangle, clipped to the map. Before depth test, so an upper bound of depth writes. */
export function shadowTexelWrites(casters) {
  let written = 0; const memo = new Map();
  for (const { pv, geo, mat, obj, vp, grp } of casters) {
    const pos = geo.attributes.position, idx = geo.index, W = vp[2], H = vp[3], sx = new Float32Array(pos.count), sy = new Float32Array(pos.count);
    const v = new obj.position.constructor(), inst = obj.isInstancedMesh ? obj.count : 1, M = pv.clone(), Mi = pv.clone();
    let posed = null; if (obj.isSkinnedMesh) { posed = memo.get(obj); if (!posed) { posed = new Float32Array(pos.count * 3); for (let i = 0; i < pos.count; i++) { obj.getVertexPosition(i, v); posed[i * 3] = v.x; posed[i * 3 + 1] = v.y; posed[i * 3 + 2] = v.z; } memo.set(obj, posed); } }
    for (let k = 0; k < inst; k++) {
      M.copy(pv).multiply(obj.matrixWorld); if (obj.isInstancedMesh) { obj.getMatrixAt(k, Mi); M.multiply(Mi); }
      const e = M.elements; for (let i = 0; i < pos.count; i++) { if (posed) v.set(posed[i * 3], posed[i * 3 + 1], posed[i * 3 + 2]); else v.fromBufferAttribute(pos, i); const w = e[3] * v.x + e[7] * v.y + e[11] * v.z + e[15]; if (w <= 1e-5) { sx[i] = NaN; continue; } sx[i] = ((e[0] * v.x + e[4] * v.y + e[8] * v.z + e[12]) / w * .5 + .5) * W; sy[i] = ((e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]) / w * .5 + .5) * H; }
      const from = grp ? grp.start : Math.max(0, geo.drawRange.start), all = idx ? idx.count : pos.count, to = Math.min(all, grp ? grp.start + grp.count : from + geo.drawRange.count), side = mat.side ?? 0, ia = idx?.array;
      for (let t = from; t + 2 < to; t += 3) {
        const a = ia ? ia[t] : t, b = ia ? ia[t + 1] : t + 1, c = ia ? ia[t + 2] : t + 2, ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], cx = sx[c], cy = sy[c];
        const A = ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) * .5; if (!(A === A)) continue; if ((side === 0 && A <= 0) || (side === 1 && A >= 0)) continue;
        const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), y0 = Math.min(ay, by, cy), y1 = Math.max(ay, by, cy); if (x1 < 0 || y1 < 0 || x0 > W || y0 > H) continue;
        if (x0 >= 0 && y0 >= 0 && x1 <= W && y1 <= H) { written += Math.abs(A); continue; }
        let P = [ax, ay, bx, by, cx, cy]; for (let s = 0; s < 4 && P.length; s++) { const Q = [], ax_ = s & 1, lim = s < 2 ? 0 : (ax_ ? H : W), sg = s < 2 ? 1 : -1; for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length, d0 = sg * (P[i + ax_] - lim), d1 = sg * (P[j + ax_] - lim); if (d0 >= 0) Q.push(P[i], P[i + 1]); if ((d0 >= 0) !== (d1 >= 0)) { const u = d0 / (d0 - d1); Q.push(P[i] + (P[j] - P[i]) * u, P[i + 1] + (P[j + 1] - P[i + 1]) * u); } } P = Q; }
        let S = 0; for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length; S += P[i] * P[j + 1] - P[j] * P[i + 1]; } written += Math.abs(S) * .5;
      }
    }
  }
  return Math.round(written);
}

/** Shadow-map reads made by the visible pixels of the main pass. Every material that calls shTap() is replaced by a copy that writes its read count instead of a colour. */
export function receiverReads(rig, w = 398, h = 278) {
  const { R, gl } = rig, T = rig.E.THREE, { scene, camera } = rig.E.ctx, swapped = [], hidden = [], cache = rig._reads ||= new Map();
  const patch = m => { let p = cache.get(m); if (p !== undefined) return p; const f = m.fragmentShader || '', src = f.includes('float shTap(') && f.includes('outColor'); p = null;
    if (m.isShaderMaterial && f.includes('outColor')) { let g = f.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void benchMain()'); if (src) g = g.replace(/float shTap\(([^)]*)\)\s*\{/, 'float benchTaps=0.;\nfloat shTap($1){ benchTaps+=1.;'); g += `\nvoid main(){ benchMain(); outColor=vec4(${src ? 'benchTaps/255.,1.' : '0.,0.'},0.,1.); }`;
      p = new T.ShaderMaterial({ glslVersion: m.glslVersion, uniforms: m.uniforms, defines: m.defines, vertexShader: m.vertexShader, fragmentShader: g, side: m.side, toneMapped: false }); }
    cache.set(m, p); return p; };
  scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const m = o.material, p = Array.isArray(m) || m.transparent ? null : patch(m); if (p) { swapped.push([o, m]); o.material = p; } else if (o.visible) { hidden.push(o); o.layers.mask ^= 1; } });
  const rt = rig._readsRT ||= new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }), px = new Uint8Array(w * h * 4), ac = R.autoClear, cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha();
  R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.autoClear = false; R.render(scene, camera); R.readRenderTargetPixels(rt, 0, 0, w, h, px); R.setRenderTarget(null); R.autoClear = ac; R.setClearColor(cc, ca);
  for (const [o, m] of swapped) o.material = m; for (const o of hidden) o.layers.mask ^= 1;
  let reads = 0, recv = 0, any = 0, many = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 1] > 127) { recv++; reads += px[i]; if (px[i]) any++; if (px[i] > 8) many++; } } const n = w * h;
  return { readsPerPixel: reads / n, receiverShare: recv / n, readingShare: any / n, edgeShare: many / n, max: px.reduce((a, b, i) => i % 4 ? a : Math.max(a, b), 0) };
}

// ---------------------------------------------------------------- memory, files, vertex attributes
export function memoryReport(rig) {
  const S = rig.win.__gpuMem, { ctx } = rig.E, R = rig.R; if (!S) return null;
  const sum = m => { let b = 0; for (const o of m.values()) b += o.bytes; return b; }, named = {}, seen = new Set();
  const note = (n, t) => { if (!t?.isTexture) return; const g = R.properties.get(t).__webglTexture; if (!g || seen.has(g)) return; seen.add(g); const o = S.tex.get(g); named[n] = { w: o?.w, h: o?.h, d: o?.d, levels: o?.mip ? 'full' : o?.lv, bytes: o?.bytes ?? null, format: o ? '0x' + o.f.toString(16) : null }; };
  const mats = new Set(); ctx.scene.traverse(o => { for (const m of [].concat(o.material || [], o.userData.pair || [])) mats.add(m); });
  for (const m of mats) for (const [k, u] of Object.entries(m.uniforms || {})) { const v = u.value; if (Array.isArray(v)) v.forEach((x, i) => note(`${k}[${i}]`, x)); else note(k, v); }
  const attrs = {}, geos = new Set(), stat = new Set(ctx.staticCasters); ctx.scene.traverse(o => { if (o.geometry && !geos.has(o.geometry)) { geos.add(o.geometry); const st = stat.has(o) ? 'static' : 'other'; for (const [k, a] of Object.entries(o.geometry.attributes)) attrs[st + '.' + k] = (attrs[st + '.' + k] || 0) + (a.array?.byteLength || 0); if (o.geometry.index) attrs[st + '.index'] = (attrs[st + '.index'] || 0) + o.geometry.index.array.byteLength; } });
  const files = rig.win.performance.getEntriesByType('resource').map(e => ({ name: e.name.replace(/^.*?\/\/[^/]+\//, ''), bytes: e.decodedBodySize || e.encodedBodySize, ms: +e.duration.toFixed(1) })).filter(f => f.bytes);
  return { textures: sum(S.tex), renderbuffers: sum(S.rb), buffers: sum(S.buf), nTextures: S.tex.size, named, attrs, files };
}

// ---------------------------------------------------------------- main entry
/**
 * runBench(engine, { conds, views, reps, warm, frames, batch, seed, timing, counts, shadowOnly, texelWrites, onProgress, cpu, win })
 * cpu: optional async () => CPU milliseconds used so far by the browser processes (only the headless harness can supply it).
 */
export async function runBench(E, opts = {}) {
  const o = { conds: CONDITIONS.map(x => x.id), views: null, timeViews: null, reps: 3, warm: 2, frames: 6, batch: 0, seed: 20261230, timing: true, counts: true, shadowOnly: 4, texelWrites: true, reads: true, mirrorEvery: 2, win: window, onProgress() {}, ...opts };
  const rig = makeRig(E, o.win), { gl, R } = rig, vk = o.views || Object.keys(rig.views), conds = o.conds.map(condById).filter(Boolean), dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gran = timerGranularity(), warn = [];
  const out = { meta: { started: new Date().toISOString(), ua: navigator.userAgent, renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), software: false, canvas: [gl.drawingBufferWidth, gl.drawingBufferHeight], pixelRatio: R.getPixelRatio(), timerGranularityMs: gran, wrapped: rig.wrapped, casterKinds: rig.casterKinds, staticCasters: E.ctx.staticCasters.length, baseRes: BASE_RES, views: Object.fromEntries(vk.map(k => [k, rig.views[k]])), conditions: conds, opts: { reps: o.reps, warm: o.warm, frames: o.frames, seed: o.seed }, warnings: warn }, counts: [], timing: [], order: [] };
  out.meta.software = /swiftshader|llvmpipe|software/i.test(out.meta.renderer);
  for (const k of ['shadow', 'reflection', 'post']) if (!rig.wrapped[k]) warn.push(`parts for "${k}" not found: its cost is counted in main`);
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); out.meta.timerQuery = !!ext;
  try {
    // --- 1. counting. Rasterisation is skipped; one full update cycle is averaged.
    if (o.counts) {
      rig.setView(vk[0]); rig.apply(condById('C')); rig.frame(); rig.sync();
      const C = makeCounter(rig, { dry: true });
      try {
        for (const v of vk) { rig.setView(v); for (const k of conds) {
          o.onProgress(`数える ${v} ${k.id}`); rig.apply(k); const n = 12, cy = cycle(k); for (let i = 0; i < n; i++) rig.frame(); C.take();     // 12 frames hold whole cycles of the maps (1, 2, 3) and of the water mirror (2)
          const p = {}, cs = []; let info = 0, maxDraws = 0, maxTris = 0; for (let i = 0; i < n; i++) { rig.frame(); info += R.info.render.calls / n; const t = C.take(), one = total(t.passes); maxDraws = Math.max(maxDraws, one.draws); maxTris = Math.max(maxTris, one.tris); addInto(p, t.passes, 1 / n); if (i < cy) cs.push(...t.casters); }
          const row = { view: v, cond: k.id, passes: p, total: total(p), maxDraws, maxTris, threeCalls: info }; if (Math.abs(info - row.total.draws) > .01) warn.push(`${v} ${k.id}: three.js counted ${info} draws, GL ${row.total.draws}`); if (o.texelWrites) row.shadowWrites = Math.round(shadowTexelWrites(cs) / cy); out.counts.push(row); await tick();
        } }
      } finally { C.dispose(); }
      if (o.reads) for (const v of vk) { rig.setView(v); for (const k of conds) if (/mode|res/.test(k.group)) { o.onProgress(`読み取り ${v} ${k.id}`); rig.apply(k); E.parts.shadows.render(E.parts.princess.pos); out.counts.find(x => x.view === v && x.cond === k.id).reads = receiverReads(rig); await tick(); } }
    }
    rig.apply(condById('D')); rig.frame(); out.memory = memoryReport(rig);      // as shipped: 1024 / 1024 / 512
    // --- 2. timing. Order is reshuffled in every repetition so drift and heat do not favour a condition.
    if (o.timing) {
      const tv = o.timeViews || vk, rnd = mulberry(o.seed), acc = new Map(), key = (v, k) => v + '|' + k;
      for (const v of tv) for (const k of conds) acc.set(key(v, k.id), { view: v, cond: k.id, js: [], total: [], gpu: [], blocks: [], shadowMs: [], worst: 0 });
      rig.setView(tv[0]); for (const k of conds) { o.onProgress('準備 ' + k.id); rig.apply(k); rig.frame(); rig.sync(); await tick(); }   // every shader variant is compiled before the clock starts
      let batch = o.batch; if (!batch) { const t = performance.now(); for (let i = 0; i < 4; i++) rig.frame(); rig.sync(); const ms = (performance.now() - t) / 4; batch = ms > 24 ? 1 : 6 * Math.max(1, Math.min(8, Math.ceil(Math.max(24, gran * 24) / Math.max(ms, .5) / 6))); }   // whole 1/2/3-frame update cycles
      out.meta.batch = batch;
      for (let r = 0; r < o.reps; r++) {
        const plan = shuffle(tv.flatMap(v => conds.map(k => [v, k])), rnd);
        for (let q = 0; q < plan.length; q++) {
          const [v, k] = plan[q], a = acc.get(key(v, k.id)), per = lcm(cycle(k), o.mirrorEvery); out.order.push(key(v, k.id)); o.onProgress(`時間 ${r + 1}/${o.reps}回目 ${q + 1}/${plan.length} ${v} ${k.id}`);
          rig.setView(v); rig.apply(k); for (let i = 0; i < Math.max(o.warm, per); i++) rig.frame(); rig.sync(); await tick();
          const M = batch > 1 ? o.frames : Math.ceil(o.frames / per) * per, js = [], tot = [], qs = [], c0 = o.cpu ? await o.cpu() : 0;
          for (let i = 0; i < M; i++) {
            let qy = null; if (ext) { qy = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, qy); }
            const t0 = performance.now(); for (let b = 0; b < batch; b++) rig.frame(); const t1 = performance.now(); if (qy) { gl.endQuery(ext.TIME_ELAPSED_EXT); qs.push(qy); } rig.sync(); const t2 = performance.now();
            js.push((t1 - t0) / batch); tot.push((t2 - t0) / batch); await tick();
          }
          const c1 = o.cpu ? await o.cpu() : 0, gpu = []; for (const qy of qs) { for (let w = 0; w < 50 && !gl.getQueryParameter(qy, gl.QUERY_RESULT_AVAILABLE); w++) await sleep(4); gpu.push(gl.getQueryParameter(qy, gl.QUERY_RESULT_AVAILABLE) && !gl.getParameter(ext.GPU_DISJOINT_EXT) ? gl.getQueryParameter(qy, gl.QUERY_RESULT) / 1e6 / batch : NaN); gl.deleteQuery(qy); }
          // with every=n only one frame in n redraws the map: average whole cycles so the sample is the per-frame cost
          const cyc = x => { if (batch > 1 || per === 1) return x; const y = []; for (let i = 0; i + per <= x.length; i += per) y.push(x.slice(i, i + per).reduce((p, z) => p + z, 0) / per); return y; };
          a.js.push(...cyc(js)); a.total.push(...cyc(tot)); a.gpu.push(...cyc(gpu)); a.worst = Math.max(a.worst, ...tot);
          const b = { rep: r, at: +(performance.now() / 1000).toFixed(1), med: stats(cyc(tot)).med, cpu: o.cpu ? (c1 - c0) / (M * batch) : null };
          // the shadow pass alone, repeated back to back
          if (o.shadowOnly && rig.shadowArgs && /hybrid|dynamic/.test(k.shadow.mode)) { const n = Math.ceil(o.shadowOnly * batch / cycle(k)) * cycle(k), s = E.parts.shadows; fence(gl, rig); const s0 = o.cpu ? await o.cpu() : 0, t0 = performance.now(); for (let i = 0; i < n; i++) { s.render(...rig.shadowArgs); if (batch === 1) fence(gl, rig); } fence(gl, rig); b.shadow = (performance.now() - t0) / n; if (o.cpu) b.shadowCpu = (await o.cpu() - s0) / n; a.shadowMs.push(b.shadow); R.setRenderTarget(null); }
          a.blocks.push(b); await tick();
        }
      }
      out.timing = [...acc.values()].map(a => ({ view: a.view, cond: a.cond, js: stats(a.js), total: stats(a.total), gpu: stats(a.gpu), cpu: o.cpu ? stats(a.blocks.map(b => b.cpu)) : null, shadowOnly: stats(a.shadowMs), shadowCpu: o.cpu ? stats(a.blocks.map(b => b.shadowCpu)) : null, worst: a.worst, blocks: a.blocks }));
    }
    const e = gl.getError(); if (e) warn.push('GL error 0x' + e.toString(16));
    out.meta.finished = new Date().toISOString();
  } finally { rig.dispose(); }
  return out;
}
// A 1x1 target of our own, cleared and read back: finishes everything queued before it.
let fb = null, fbGl = null;
function fence(gl, rig) {
  const prev = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), rp = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
  if (fbGl !== gl) { fbGl = gl; fb = gl.createFramebuffer(); const rb = gl.createRenderbuffer(), pr = gl.getParameter(gl.RENDERBUFFER_BINDING); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 1, 1); gl.bindRenderbuffer(gl.RENDERBUFFER, pr); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.clearBufferfv(gl.COLOR, 0, [Math.random(), 0, 0, 1]); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rig._px);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, prev); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rp);
}

// ---------------------------------------------------------------- still images and their differences
/** Draws a condition and returns a 2D canvas copy. Settles a full update cycle first. */
export function still(rig, view, cond, { bakeLevel = 0, bake = [] } = {}) {
  if (rig.shown !== view || view === '__probe') { rig.setView(view); rig.shown = view; }      // nothing but the condition changes between two stills of a view
  rig.apply(cond); setBakeLevel(rig, bake, bakeLevel); for (let i = 0; i < 1 + cycle(cond); i++) rig.frame();
  const s = rig.gl.canvas, k = document.createElement('canvas'); k.width = s.width; k.height = s.height; k.getContext('2d', { willReadFrequently: true }).drawImage(s, 0, 0); if (bakeLevel) setBakeLevel(rig, bake, 0); return k;
}
/** Lowers the bake resolution to 1/2^level: reads each light map back, box-averages it and swaps in the small copy (bilinear, no mips, like the original). */
export function setBakeLevel(rig, uniforms, level) {
  const { gl, R } = rig, T = rig.E.THREE; for (const u of uniforms) {
    const orig = u.__orig ||= u.value; if (!level) { u.value = orig; continue; } u.__small ||= {};
    if (!u.__small[level]) {
      const g = R.properties.get(orig).__webglTexture; if (!g) throw new Error('light map is not on the GPU'); const im = orig.image; let w = im.width, h = im.height, d = new Uint8Array(w * h * 4);
      const f = gl.createFramebuffer(), keep = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g, 0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, keep); gl.deleteFramebuffer(f);
      const q = 1 << level, W = Math.ceil(w / q), H = Math.ceil(h / q), o = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) { let s = 0, n = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const X = x * q + i, Y = y * q + j; if (X < w && Y < h) { s += d[(Y * w + X) * 4 + c]; n++; } } o[(y * W + x) * 4 + c] = Math.round(s / n); }
      const t = u.__small[level] = new T.DataTexture(o, W, H); t.flipY = orig.flipY; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = orig.wrapS; t.wrapT = orig.wrapT; t.colorSpace = orig.colorSpace; t.generateMipmaps = false; t.needsUpdate = true;
    }
    u.value = u.__small[level];
  }
}
/** the light-map uniforms of the town, found by name */
export function bakeUniforms(E, re = /^uLm/i) { const r = new Set(); E.ctx.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const [k, u] of Object.entries(m.uniforms || {})) if (re.test(k) && u.value?.isTexture) r.add(u); }); return [...r]; }
export const lum = cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, n = cv.width * cv.height, l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]; return l; };
const integral = (a, w, h) => { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += a[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + r; } } return (x0, y0, x1, y1) => S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]; };
/** 1 where the shadow changes the picture by more than thr (0-255 luminance) */
export const maskOf = (a, b, thr = 3) => { const m = new Uint8Array(a.length); for (let i = 0; i < m.length; i++) m[i] = Math.abs(a[i] - b[i]) > thr ? 1 : 0; return m; };
export const edgeOf = (m, w, h, r = 2) => { const I = integral(m, w, h), e = new Uint8Array(m.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1), s = I(x0, y0, x1, y1); e[y * w + x] = s > 0 && s < (x1 - x0) * (y1 - y0) ? 1 : 0; } return e; };
/** the cw x ch window that holds the most of the mask */
export function bestWindow(m, w, h, cw, ch) { cw = Math.min(cw, w); ch = Math.min(ch, h); const I = integral(m, w, h); let b = -1, r = [0, 0, cw, ch]; for (let y = 0; y + ch <= h; y += 4) for (let x = 0; x + cw <= w; x += 4) { const s = I(x, y, x + cw, y + ch); if (s > b) { b = s; r = [x, y, cw, ch]; } } return r; }
/** SSIM on luminance, uniform 7x7 window, C1=(.01*255)^2, C2=(.03*255)^2; mean over the rect */
export function ssim(a, b, w, h, rect = [0, 0, w, h]) {
  const mul = (p, q) => { const r = new Float32Array(p.length); for (let i = 0; i < r.length; i++) r[i] = p[i] * q[i]; return r; }, A = integral(a, w, h), B = integral(b, w, h), AA = integral(mul(a, a), w, h), BB = integral(mul(b, b), w, h), AB = integral(mul(a, b), w, h), C1 = 6.5025, C2 = 58.5225; let s = 0, n = 0;
  for (let y = rect[1]; y + 7 <= rect[1] + rect[3]; y += 2) for (let x = rect[0]; x + 7 <= rect[0] + rect[2]; x += 2) { const q = [x, y, x + 7, y + 7], ma = A(...q) / 49, mb = B(...q) / 49, va = AA(...q) / 49 - ma * ma, vb = BB(...q) / 49 - mb * mb, co = AB(...q) / 49 - ma * mb; s += (2 * ma * mb + C1) * (2 * co + C2) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++; }
  return s / n;
}
export function diffStats(a, b, w, h, mask, edge, rect) {
  const mae = m => { let s = 0, n = 0, mx = 0; for (let i = 0; i < a.length; i++) if (!m || m[i]) { const d = Math.abs(a[i] - b[i]); s += d; n++; if (d > mx) mx = d; } return { mean: n ? s / n : 0, max: mx, px: n }; };
  const e = mae(edge), k = mae(mask), f = mae(null); return { edgeMAE: e.mean, edgePx: e.px, shadowMAE: k.mean, shadowPx: k.px, fullMAE: f.mean, max: f.max, ssimCrop: ssim(a, b, w, h, rect), ssimFull: ssim(a, b, w, h) };
}
export const heat = (a, b, w, h, gain = 6) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), d = g.createImageData(w, h); for (let i = 0; i < a.length; i++) { const v = Math.min(255, Math.abs(a[i] - b[i]) * gain); d.data[i * 4] = v; d.data[i * 4 + 1] = v * .62; d.data[i * 4 + 2] = v * .22; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); return k; };
/** cells: [{ img, rect, cap, sub }] laid out in a labelled sheet; crops are enlarged without smoothing so texel steps stay visible */
export function sheet(cells, { cols = cells.length, zoom = 1, title = '', gap = 10 } = {}) {
  const [, , cw, ch] = cells[0].rect, W = Math.round(cw * zoom), H = Math.round(ch * zoom), rows = Math.ceil(cells.length / cols), top = title ? 34 : 8, cap = 42, k = document.createElement('canvas'), F = 'px IPAPGothic, "Hiragino Sans", sans-serif'; k.width = cols * (W + gap) + gap; k.height = top + rows * (H + cap + gap); const g = k.getContext('2d');
  g.fillStyle = '#0c1018'; g.fillRect(0, 0, k.width, k.height); g.fillStyle = '#dfe6f2'; g.font = 16 + F; if (title) g.fillText(title, gap, 23);
  cells.forEach((c, i) => { const x = gap + (i % cols) * (W + gap), y = top + Math.floor(i / cols) * (H + cap + gap); g.imageSmoothingEnabled = zoom < 1; g.imageSmoothingQuality = 'high'; g.drawImage(c.img, ...c.rect, x, y, W, H); g.fillStyle = '#dfe6f2'; g.font = 14 + F; g.fillText(c.cap, x, y + H + 17); g.fillStyle = '#93a3bd'; g.font = 12 + F; if (c.sub) g.fillText(c.sub, x, y + H + 34); });
  return k;
}
