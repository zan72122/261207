// Lists every GL program of the real page and checks it against the limits of iPad Safari (WebGL2 on ANGLE / Metal, A12Z).
// It also adds up GPU memory, counts GL calls per frame, and finds programs that are compiled only while the child is already playing.
//   W=<work dir>; $W/shot.sh a b --page 'index.html?dev=1&dpr=1' --w 1194 --h 834 --timeout 600 --script tools/lint_gl.mjs
//   LINT_OUT=<dir>  also writes programs.json (all shader sources) and report.md
const LIMIT = { samplersFS: 16, samplersVS: 16, varyingRows: 15, uniformRowsVS: 1024, uniformRowsFS: 1024, attributes: 16 };

/** runs before any script of the page: watches allocations, compiles and calls */
function hooks() {
  const P = WebGL2RenderingContext.prototype, L = window.__lint = { links: [], mem: new Map(), calls: null, rewritten: 0, flat: new WeakMap(), t0: performance.now(), phase: 'load', peak: 0, src: new WeakMap() }, O = {};
  const bpp = f => ({ 0x8229: 1, 0x822B: 2, 0x8051: 3, 0x8058: 4, 0x8C43: 4, 0x8C41: 3, 0x881A: 8, 0x8814: 16, 0x822D: 2, 0x822F: 4, 0x8C3A: 4, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x1908: 4, 0x1907: 4, 0x1903: 1, 0x1902: 4, 0x8056: 2, 0x8D62: 2 }[f] || 4);
  const total = () => { let s = 0; for (const v of L.mem.values()) s += v.b; L.peak = Math.max(L.peak, s); return s; };
  const put = (o, kind, b, note) => { if (!o) return; const q = L.mem.get(o); L.mem.set(o, { kind, b: note === 'mip+' && q ? q.b : b, note, id: q?.id ?? L.mem.size }); total(); };
  const wrap = (n, before, after) => { const f = P[n]; if (!f) return; O[n] = f; P[n] = function (...a) { before?.call(this, a); const r = f.apply(this, a); after?.call(this, a, r); return r; }; };
  const bind = { 0x0DE1: 0x8069, 0x806F: 0x806A, 0x8C1A: 0x8C1D, 0x8513: 0x8514 };
  const texOf = (gl, t) => O0.getParameter.call(gl, bind[t >= 0x8515 && t <= 0x851A ? 0x8513 : t]), O0 = { getParameter: P.getParameter };
  const pyr = (l, w, h, d) => { let s = 0; for (let i = 0; i < l; i++) { s += Math.max(1, w >> i) * Math.max(1, h >> i) * d; } return s; };
  wrap('texStorage2D', null, function (a) { put(texOf(this, a[0]), 'texture', pyr(a[1], a[3], a[4], a[0] === 0x8513 ? 6 : 1) * bpp(a[2]), `${a[3]}x${a[4]} mips${a[1]} 0x${a[2].toString(16)}`); });
  wrap('texStorage3D', null, function (a) { put(texOf(this, a[0]), 'texture', pyr(a[1], a[3], a[4], a[5]) * bpp(a[2]), `${a[3]}x${a[4]}x${a[5]} mips${a[1]} 0x${a[2].toString(16)}`); });
  wrap('texImage2D', null, function (a) { if (a[1] !== 0) return; const img = a.length < 9 ? a[5] : null, w = img ? img.width : a[3], h = img ? img.height : a[4]; put(texOf(this, a[0]), 'texture', w * h * bpp(a[2]), `${w}x${h} 0x${a[2].toString(16)}`); });
  wrap('renderbufferStorageMultisample', null, function (a) { put(O0.getParameter.call(this, 0x8CA7), 'renderbuffer', a[3] * a[4] * Math.max(1, a[1]) * bpp(a[2]), `${a[3]}x${a[4]} msaa${a[1]} 0x${a[2].toString(16)}`); });
  wrap('renderbufferStorage', null, function (a) { put(O0.getParameter.call(this, 0x8CA7), 'renderbuffer', a[2] * a[3] * bpp(a[1]), `${a[2]}x${a[3]} 0x${a[1].toString(16)}`); });
  wrap('bufferData', null, function (a) { const b = O0.getParameter.call(this, a[0] === 0x8893 ? 0x8895 : a[0] === 0x8A11 ? 0x8A28 : 0x8894); put(b, 'buffer', typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * (a[1].BYTES_PER_ELEMENT || 1) : a[1]?.byteLength || 0, a[0] === 0x8893 ? 'index' : 'vertex'); });
  for (const n of ['deleteTexture', 'deleteRenderbuffer', 'deleteBuffer']) wrap(n, a => { L.mem.delete(a[0]); });
  let clock = () => performance.now();
  wrap('shaderSource', null, function (a) { L.src.set(a[0], a[1]); });
  wrap('linkProgram', null, function (a) { const [v, f] = this.getAttachedShaders(a[0]).sort((x, y) => (this.getShaderParameter(x, 0x8B4F) === 0x8B31 ? 0 : 1) - (this.getShaderParameter(y, 0x8B4F) === 0x8B31 ? 0 : 1)); const vs = L.src.get(v) || '', fs = L.src.get(f) || ''; L.links.push({ p: a[0], vs, fs, phase: L.phase, at: clock() - L.t0 }); L.flat.set(a[0], /\bflat\s+out\b/.test(vs.replace(/\/\/.*$/gm, ''))); });
  let cur = null; wrap('useProgram', a => { cur = a[0]; });
  wrap('drawElements', a => { if (L.calls && a[0] === 4 && L.flat.get(cur)) L.rewritten += a[1]; }); wrap('drawElementsInstanced', a => { if (L.calls && a[0] === 4 && L.flat.get(cur)) L.rewritten += a[1]; });
  for (const n of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, n); if (typeof d.value !== 'function' || n === 'constructor') continue; const f = P[n]; P[n] = function (...a) { if (L.calls) L.calls[n] = (L.calls[n] || 0) + 1; return f.apply(this, a); }; }
  L.total = total;
}

/** in the page: everything about each linked program */
function collect() {
  const L = window.__lint, p8 = window.__p08, R = p8.renderer, gl = R.getContext(), who = new Map(), add = (m, n) => { const c = m && R.properties.get(m)?.currentProgram; if (c?.program) { const s = who.get(c.program) || new Set(); s.add(n); who.set(c.program, s); } };
  p8.scene.traverse(o => { if (o.material) { const n = o.name || o.parent?.name || o.type; add(o.material, n.replace(/_.*$/, '')); (o.userData.pair || []).forEach((m, i) => add(m, (o.name || '').split('_')[0] + (i ? '·reflect' : ''))); if (o.userData.depthMaterial) add(o.userData.depthMaterial, 'depth·' + (o.name || 'char')); } });
  const row = t => ({ 0x8B5B: 3, 0x8B5C: 4, 0x8B5A: 2 }[t] || 1), isS = t => (t >= 0x8B5E && t <= 0x8B62) || (t >= 0x8DC1 && t <= 0x8DD7);
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return L.links.map(l => {
    const u = [], vs = strip(l.vs), fs = strip(l.fs), has = (s, n) => (s.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length > 1; let uv = 0, uf = 0, sv = 0, sf = 0;
    if (!gl.isProgram(l.p)) return { dead: true, phase: l.phase, at: l.at };
    for (let i = 0; i < gl.getProgramParameter(l.p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(l.p, i), n = a.name.replace(/\[.*$/, ''), v = has(vs, n), f = has(fs, n); if (isS(a.type)) { if (v) sv += a.size; if (f) sf += a.size; } else { if (v) uv += row(a.type) * a.size; if (f) uf += row(a.type) * a.size; } u.push(n); }
    return { name: [...(who.get(l.p) || [])].join('+') || '', phase: l.phase, at: Math.round(l.at), linked: gl.getProgramParameter(l.p, gl.LINK_STATUS), attrs: gl.getProgramParameter(l.p, gl.ACTIVE_ATTRIBUTES), uv, uf, sv, sf, uniforms: u, vs: l.vs, fs: l.fs };
  });
}

/** tiny preprocessor: enough for #define NAME, #ifdef / #ifndef / #if defined() / #else / #endif */
export function pre(src) {
  const D = new Map([['GL_ES', '1'], ['__VERSION__', '300']]), out = [], st = []; const on = () => st.every(x => x.on);
  const ev = e => { e = e.replace(/defined\s*\(?\s*(\w+)\s*\)?/g, (_, n) => D.has(n) ? 1 : 0).replace(/\b[A-Za-z_]\w*\b/g, n => D.has(n) && D.get(n) !== '' ? D.get(n) : 0); try { return !!Function('return (' + e + ')')(); } catch { return false; } };
  for (const l of src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n')) {
    const m = l.match(/^\s*#\s*(\w+)\s*(.*?)\s*(\/\/.*)?$/);
    if (!m) { if (on()) out.push(l.replace(/\/\/.*$/, '')); continue; } const [, k, r] = m;
    if (k === 'ifdef') st.push({ on: D.has(r.trim()), done: D.has(r.trim()) }); else if (k === 'ifndef') st.push({ on: !D.has(r.trim()), done: !D.has(r.trim()) }); else if (k === 'if') { const v = ev(r); st.push({ on: v, done: v }); }
    else if (k === 'elif') { const t = st.at(-1), v = !t.done && ev(r); t.on = v; t.done ||= v; } else if (k === 'else') { const t = st.at(-1); t.on = !t.done; t.done = true; } else if (k === 'endif') st.pop();
    else if (!on()) continue; else if (k === 'define') { const d = r.match(/^(\w+)(\([^)]*\))?\s*(.*)$/); if (d && !d[2]) D.set(d[1], d[3]); out.push(l); } else if (k === 'undef') D.delete(r.trim()); else out.push(l);
  }
  return out.join('\n');
}
const SIZE = { float: 1, int: 1, uint: 1, vec2: 2, vec3: 3, vec4: 4, ivec2: 2, ivec3: 3, ivec4: 4, uvec4: 4, mat3: 9, mat4: 16 };
function analyse(p) {
  const vs = pre(p.vs), fs = pre(p.fs), W = []; let rows = 0, comps = 0, flat = 0;
  for (const m of fs.matchAll(/(?:^|[;{}\n])\s*(flat\s+)?in\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([\w\s,[\]]+);/g)) for (const d of m[3].split(',')) { const n = d.trim().match(/^\w+/)[0], k = +(d.match(/\[(\d+)\]/)?.[1] || 1); if ((fs.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length < 2) continue; const s = SIZE[m[2]] || 4; rows += (s > 4 ? s === 9 ? 3 : 4 : 1) * k; comps += s * k; if (m[1]) flat++; }
  const r = { name: p.name, phase: p.phase, at: p.at, attrs: p.attrs, uv: p.uv, uf: p.uf, sv: p.sv, sf: p.sf, rows, comps, flat, flatOut: (vs.match(/\bflat\s+out\b/g) || []).length, lenV: vs.length, lenF: fs.length, tex: (fs.match(/\b(texture|textureLod|textureGrad|texelFetch)\s*\(/g) || []).length, loops: (fs.match(/\bfor\s*\(|\bwhile\s*\(/g) || []).length, discard: (fs.match(/\bdiscard\b/g) || []).length, deriv: (fs.match(/\b(dFdx|dFdy|fwidth)\s*\(/g) || []).length };
  const f = (s, t) => W.push([s, t]);
  if (!p.linked) f('FAIL', 'link'); if (r.sf > LIMIT.samplersFS) f('FAIL', 'samplers FS ' + r.sf); if (r.sv > LIMIT.samplersVS) f('FAIL', 'samplers VS ' + r.sv); if (rows > LIMIT.varyingRows) f(rows > 30 ? 'FAIL' : 'WARN', 'varyings ' + rows); if (r.uv > LIMIT.uniformRowsVS || r.uf > LIMIT.uniformRowsFS) f('FAIL', 'uniform rows'); if (r.attrs > LIMIT.attributes) f('FAIL', 'attributes');
  if (r.flatOut) f('FLAT', r.flatOut + ' flat varyings');
  for (const [t, s] of [['VS', vs], ['FS', fs]]) for (const k of ['sampler2DArray', 'sampler2DShadow', 'sampler3D']) if (new RegExp('uniform\\s+(?!highp|mediump|lowp)' + k).test(s) && !new RegExp('precision\\s+\\w+\\s+' + k).test(s)) f('FAIL', t + ' no precision for ' + k);
  if (!/precision\s+\w+\s+float/.test(fs)) f('FAIL', 'no float precision');
  if (/\bmediump\b|\blowp\b/.test(fs.replace(/#define.*/g, ''))) f('NOTE', 'mediump');
  if (p.phase !== 'load') f('LATE', 'compiled in ' + p.phase); return { ...r, warn: W };
}
const LABEL = [[/uMoonR/, 'sky'], [/uGalN/, 'sky'], [/gl_PointCoord/, 'stars'], [/tBloom/, 'post grade'], [/uKnee/, 'post down'], [/uGain;/, 'post up'], [/2\.3999632/, 'post dof blur'], [/coc\(/, 'post dof'], [/uFirst/, 'mirror blur'], [/uStrA/, 'water'], [/uCen/, 'fountain'], [/uCoat/, 'cat'], [/eyeAlbedo/, 'character'], [/knitH/, 'items'], [/iB\.w/, 'drops']];

export default async (page, { fs: F } = {}) => {
  const url = page.url(), out = process.env.LINT_OUT; await page.addInitScript(hooks); await page.goto(url); await page.waitForFunction('window.__ready===true', null, { timeout: 280000, polling: 300 });
  const ev = f => page.evaluate(f); const quality = await ev(() => { const p = __p08, L = __lint; L.phase = 'title'; p.renderFrame(); return [innerWidth, innerHeight, p.renderer.getPixelRatio()]; });
  // a walk through the whole game: anything linked from here on would stop the picture on a real device
  const steps = [['begin', () => { __p08.begin(1); }], ['dof', () => { __p08.parts.post.params.dof = 1; }], ['dof off', () => { __p08.parts.post.params.dof = 0; }], ...[1, 2, 3, 4].map(n => ['stage ' + n, `(()=>{ __game.goStage(${n}); })()`]), ['toro', () => { try { __p08.parts.items.toro(0, 14); __p08.parts.items.tapRing(0, 1.2, 3); __p08.parts.water.ripple(0, 14, 1); __p08.parts.items.gift(1, [0, 2, 0], [1, 2, 1]); __p08.parts.items.bubble(() => ({ x: 0, y: 2.6, z: 3 }), 'fisher'); } catch (e) { console.warn('lint: ' + e.message); } }]];
  const frames = [];
  for (const [n, f] of steps) { await page.evaluate(n => { __lint.phase = n; }, n); try { await page.evaluate(f); } catch (e) { console.log('step', n, 'failed:', e.message.split('\n')[0]); continue; }
    frames.push(await page.evaluate(n => { const p = __p08, L = __lint; p.step(20, 1 / 30); p.renderFrame(); p.step(1); L.calls = {}; L.rewritten = 0; p.renderFrame(); p.step(1); p.renderFrame(); const c = L.calls; L.calls = null; let all = 0, uni = 0, draw = 0, bind = 0, up = 0; for (const k in c) { all += c[k]; if (/^uniform/.test(k)) uni += c[k]; else if (/^draw(Arrays|Elements)/.test(k)) draw += c[k]; else if (/^bind|^use|^activeT/.test(k)) bind += c[k]; else if (/SubData|SubImage|bufferData|texImage/.test(k)) up += c[k]; } return { n, all: all / 2, uni: uni / 2, draw: draw / 2, bind: bind / 2, up: up / 2, get: (c.getParameter || 0) / 2 + (c.getError || 0) / 2, flatIdx: L.rewritten / 2, tris: p.stats.total.tris, stats: JSON.parse(JSON.stringify(p.stats)) }; }, n)); }
  const raw = await ev(collect), mem = await ev(() => { const L = __lint, g = {}, big = []; for (const v of L.mem.values()) { g[v.kind] = (g[v.kind] || 0) + v.b; big.push([v.kind, v.note, v.b]); } big.sort((a, b) => b[2] - a[2]); return { now: L.total(), peak: L.peak, g, big: big.slice(0, 28), n: L.mem.size, js: performance.memory?.usedJSHeapSize, err: __p08.renderer.getContext().getError(), limits: ['MAX_TEXTURE_IMAGE_UNITS', 'MAX_VARYING_VECTORS', 'MAX_VERTEX_UNIFORM_VECTORS', 'MAX_FRAGMENT_UNIFORM_VECTORS'].map(k => k + ' ' + __p08.renderer.getContext().getParameter(WebGL2RenderingContext[k])) }; });
  const T = raw.filter(p => !p.dead).map(p => { const a = analyse(p); if (!a.name || !/\w/.test(a.name)) a.name = ''; const l = LABEL.find(([r]) => r.test(p.fs) || r.test(p.vs)); if (!a.name) a.name = l ? l[1] : /uPancake/.test(p.vs) ? 'depth' : '?'; return a; });
  const o = [], w = s => { o.push(s); console.log(s); }, M = b => (b / 1048576).toFixed(1);
  w(`# GL lint  ${quality[0]}x${quality[1]} @${quality[2]}  programs ${T.length} (compiled before play ${T.filter(t => t.phase === 'load').length})  gl error ${mem.err}`); w('');
  w('| program | phase | attr | varying rows (flat) | uniform rows VS/FS | samplers VS/FS | tex | loops | deriv | discard | chars VS/FS | finding |'); w('|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|---|');
  for (const t of T.sort((a, b) => b.lenF - a.lenF)) w(`| ${t.name.slice(0, 44)} | ${t.phase} | ${t.attrs} | ${t.rows} (${t.flat}) | ${t.uv}/${t.uf} | ${t.sv}/${t.sf} | ${t.tex} | ${t.loops} | ${t.deriv} | ${t.discard} | ${t.lenV}/${t.lenF} | ${t.warn.map(x => x.join(' ')).join('; ')} |`);
  w(''); w('| state | draws | GL calls / frame | uniform | bind | upload | get | triangles | indices drawn with flat varyings |'); w('|---|--:|--:|--:|--:|--:|--:|--:|--:|'); for (const f of frames) w(`| ${f.n} | ${f.draw} | ${f.all} | ${f.uni} | ${f.bind} | ${f.up} | ${f.get} | ${f.tris} | ${f.flatIdx} |`);
  w(''); w(`GPU memory now ${M(mem.now)} MB, peak ${M(mem.peak)} MB (${Object.entries(mem.g).map(([k, v]) => k + ' ' + M(v)).join(', ')}); JS heap ${M(mem.js || 0)} MB`); for (const [k, n, b] of mem.big) w(`- ${M(b)} MB ${k} ${n}`);
  const fail = T.flatMap(t => t.warn.filter(x => x[0] === 'FAIL').map(x => t.name + ': ' + x[1])), late = T.filter(t => t.phase !== 'load'), fl = T.filter(t => t.flatOut);
  w(''); w(`RESULT fail ${fail.length}${fail.length ? ' [' + fail.join(' | ') + ']' : ''}  flat ${fl.length}  late ${late.length}  limits here: ${mem.limits.join(', ')}`);
  if (out) { const fs = F || await import('fs'); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/report.md', o.join('\n')); fs.writeFileSync(out + '/programs.json', JSON.stringify({ T, raw: raw.map(({ name, vs, fs, phase }) => ({ name, vs, fs, phase })), frames, mem })); }
};
