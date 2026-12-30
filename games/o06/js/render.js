'use strict';
// WebGL2 直書きのレンダラー。外部ライブラリなし。
const Render = (() => {
  let tris = 0, gl, cv, P = {}, T = {}, F = {}, B = {}, MS = {}, W = 0, H = 0, halfF = true, samples = 4, scale = 1;
  const S = Game, ATC = 6, ATR = 5, TILE = 256;
  const C = { // 夜の色（OKLCH）
    zen: oklch(.145, .045, 272), hor: oklch(.245, .060, 264), fog: oklch(.178, .045, 266), amb: oklch(.226, .058, 266), moon: oklch(.84, .030, 95), moonL: oklch(.50, .05, 256), line: oklch(.78, .05, 230)
  };
  // 星座：点と線（-1..1）
  const CS = .036, CON = {
    rabbit: { az: -0.345, el: 0.142, p: [[-.9, -.5], [-.2, -.7], [.5, -.45], [.55, .05], [.2, .25], [.05, .95], [.45, .85], [.95, .1], [-.5, .05]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7], [4, 8], [8, 0]] },
    fox: { az: -0.225, el: 0.112, p: [[.95, .35], [.6, .55], [.5, .95], [.3, .45], [-.3, .3], [-.45, -.6], [.35, -.6], [-.95, .1], [-1.1, .65]], e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [3, 6], [4, 7], [7, 8]] },
    deer: { az: -0.115, el: 0.15, p: [[.8, .1], [.5, .3], [.35, .95], [.75, .9], [.3, -.05], [-.5, 0], [-.55, -.9], [.3, -.9], [-.8, .2]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [4, 7], [5, 8]] },
    owl: { az: 0.0, el: 0.118, p: [[-.45, .9], [.45, .9], [.6, .3], [.45, -.6], [0, -.95], [-.45, -.6], [-.6, .3], [0, .35]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7], [7, 1]] },
    bear: { az: 0.115, el: 0.15, p: [[1.05, -.1], [.75, .25], [.55, .55], [-.2, .5], [-.85, .2], [-.9, -.7], [.35, -.7], [.4, 0]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 7], [7, 6]] },
    seal: { az: 0.235, el: 0.112, p: [[.75, .75], [1.0, .4], [.6, .1], [0, -.3], [-.7, -.4], [-1.1, -.1], [-1.05, -.65], [.55, -.45]], e: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7]] },
    momo: { az: 0.450, el: 0.114, p: [[0, .85], [.8, .55], [.55, -.35], [0, -.45], [-.55, -.35], [-.8, .55], [.12, -1.05], [0, .35]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [0, 7]] },
    bird: { az: 0.35, el: 0.148, p: [[.7, .35], [.35, .65], [-.2, .35], [-.35, -.2], [.1, -.55], [.6, -.2], [-1.1, .1]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6]] }
  };
  const stars = []; { const r = RNG(77); for (let i = 0; i < 330; i++) { const el = r.range(.0, .62), b = Math.pow(r(), 3.2); stars.push([r.range(-.95, .95), el, .10 + .55 * b, r(), r() < .3 ? [1, .88, .74] : [.74, .84, 1], i < 60 ? 0 : r.range(.02, 1)]); } }
  const conStar = []; { const r = RNG(9); for (const k in CON) CON[k].p.forEach((q, i) => conStar.push([k, i, CON[k].az + q[0] * CS, CON[k].el + q[1] * CS, r()])); }
  const starBuf = new Float32Array(520 * 8), lineBuf = new Float32Array(80 * 8), sprBuf = new Float32Array(320 * 12), lampBuf = new Float32Array(MAXL * 12), blobBuf = new Float32Array(90 * 4), fishBuf = new Float32Array(20);

  function prog(v, f) {
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, v), b = mk(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    return { p, a, b, u: null };
  }
  function check(o, n) { if (o.u) return o; if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (gl.isContextLost()) return o; throw new Error(n + ': ' + gl.getProgramInfoLog(o.p) + gl.getShaderInfoLog(o.a) + gl.getShaderInfoLog(o.b)); } o.u = {}; const c = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < c; i++) { const n = gl.getActiveUniform(o.p, i).name.replace('[0]', ''); o.u[n] = gl.getUniformLocation(o.p, n); } return o; }
  let U; const use = (n) => { const o = check(P[n], n); gl.useProgram(o.p); U = o.u || {}; };
  const f1 = (n, a) => U[n] && gl.uniform1f(U[n], a), i1 = (n, a) => U[n] && gl.uniform1i(U[n], a), f2 = (n, a, b) => U[n] && gl.uniform2f(U[n], a, b), v3 = (n, a) => U[n] && gl.uniform3fv(U[n], a), f4 = (n, a, b, c, d) => U[n] && gl.uniform4f(U[n], a, b, c, d), v4 = (n, a) => U[n] && gl.uniform4fv(U[n], a), m4 = (n, a) => U[n] && gl.uniformMatrix4fv(U[n], false, a);
  const tex = (n, u, t) => { if (!U[n]) return; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U[n], u); };
  function mkTex(w, h, ifmt, fmt, type, data, filter, wrap, mip) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null); const f = filter || gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; }
  const hdr = (w, h) => halfF ? mkTex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT) : mkTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
  function fbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
  function vao(fn) { const v = gl.createVertexArray(); gl.bindVertexArray(v); fn(); gl.bindVertexArray(null); return v; }
  const buf = (d, u, t) => { const b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; };
  const at = (l, n, st, of, dv) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, of); if (dv) gl.vertexAttribDivisor(l, dv); };

  function init(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return false;
    halfF = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); W = H = 0; MS = {}; T = {}; F = {}; B = {}; P = {};
    const G = GLSL; for (const [n, v, f] of [['back', G.fsV, G.backF], ['sky', G.fsV, G.skyF], ['ground', G.groundV, G.groundF], ['light', G.lightV, G.lightF], ['out', G.fsV, G.outF], ['down', G.fsV, G.downF], ['up', G.fsV, G.upF], ['obj', G.objV, G.objF], ['shadow', G.shadowV, G.shadowF], ['blob', G.blobV, G.blobF], ['stamp', G.stampV, G.stampF], ['lamp', G.lampV, G.lampF], ['spr', G.sprV, G.sprF], ['snow', G.snowV, G.snowF], ['star', G.starV, G.starF], ['line', G.lineV, G.lineF]]) P[n] = prog(v, f);
    // 板
    B.q = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); const quad = () => { gl.bindBuffer(gl.ARRAY_BUFFER, B.q); at(0, 2, 8, 0); };
    B.fs = vao(quad); const inst = (name, data, sizes) => { B[name + 'B'] = buf(data.byteLength, gl.DYNAMIC_DRAW); B[name] = vao(() => { quad(); gl.bindBuffer(gl.ARRAY_BUFFER, B[name + 'B']); let o = 0; const st = sizes.reduce((a, b) => a + b, 0) * 4; sizes.forEach((n, i) => { at(1 + i, n, st, o, 1); o += n * 4; }); }); };
    inst('light', lampBuf, [4, 4, 4]); inst('blob', blobBuf, [4]); inst('spr', sprBuf, [4, 4, 4]); inst('line', lineBuf, [4, 4]); inst('stamp', new Float32Array(512 * 6), [4, 2]);
    B.starB = buf(starBuf.byteLength, gl.DYNAMIC_DRAW); B.star = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, B.starB); at(0, 4, 32, 0); at(1, 4, 32, 16); });
    { const n = 1300, d = new Float32Array(n * 4), r = RNG(3); for (let i = 0; i < d.length; i++) d[i] = r(); B.snowN = n; B.snow = vao(() => { buf(d); at(0, 4, 16, 0); }); }
    // 地面の網
    { const g = World.G, ix = new Uint16Array((g.nx - 1) * (g.nz - 1) * 6); let k = 0; for (let j = 0; j < g.nz - 1; j++) for (let i = 0; i < g.nx - 1; i++) { const a = j * g.nx + i; ix[k++] = a; ix[k++] = a + g.nx; ix[k++] = a + 1; ix[k++] = a + 1; ix[k++] = a + g.nx; ix[k++] = a + g.nx + 1; } B.gN = k; B.gB = buf(g.nx * g.nz * 16, gl.DYNAMIC_DRAW); B.ground = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, B.gB); at(0, 4, 16, 0); buf(ix, 0, gl.ELEMENT_ARRAY_BUFFER); }); T.gn = mkTex(g.nx, g.nz, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); }
    T.noise = noiseTex(); T.atlas = crystalTex(); T.cur = mkTex(S.CN, 2, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    T.lm = hdr(1024, 1024); F.lm = fbo(T.lm); T.tr = mkTex(2048, 2048, gl.R8, gl.RED, gl.UNSIGNED_BYTE); F.tr = fbo(T.tr); T.sh = mkTex(ATC * TILE, ATR * TILE, gl.RG8, gl.RG, gl.UNSIGNED_BYTE); F.sh = fbo(T.sh);
    S.worldDirty = true; S.clearTrace = true; for (const l of S.lamps) l.dirty = 60; for (const k in meshCpu) setMesh(k, meshCpu[k]);
    return true;
  }
  const meshes = {}, meshCpu = {};
  function setMesh(k, m) { meshCpu[k] = m; const o = { n: m.n, t: m.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, at: performance.now() }; o.v = vao(() => { buf(m.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 24, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20); buf(m.ib, 0, gl.ELEMENT_ARRAY_BUFFER); }); meshes[k] = o; for (const l of S.lamps) l.dirty = 60; }

  function noiseTex() { // R,G: ノイズ  B,A: R の傾き（くり返し模様）
    const n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n); const oct = (o, per, amp, sd) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * per, v = y / n * per, i = Math.floor(u), j = Math.floor(v); let f = u - i, g = v - j; f = f * f * f * (f * (f * 6 - 15) + 10); g = g * g * g * (g * (g * 6 - 15) + 10); const h = (p, q) => hash2((p % per) + sd * 57, (q % per) + sd * 131); o[y * n + x] += amp * lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); } };
    for (const [p, w] of [[8, .5], [16, .27], [32, .15], [64, .08]]) { oct(a, p, w, p); oct(b, p, w, p + 1); }
    const d = new Uint8Array(n * n * 4), s = v => clamp((v - .5) * 1.75 + .5) * 255; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, gx = a[y * n + (x + 1) % n] - a[y * n + (x + n - 1) % n], gy = a[((y + 1) % n) * n + x] - a[((y + n - 1) % n) * n + x]; d[i * 4] = s(a[i]); d[i * 4 + 1] = s(b[i]); d[i * 4 + 2] = clamp(.5 - gx * 5) * 255; d[i * 4 + 3] = clamp(.5 - gy * 5) * 255; }
    return mkTex(n, n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, d, gl.LINEAR, gl.REPEAT, true);
  }
  function crystalTex() { // 六花の結晶 8 種を描く
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.lineCap = 'round'; x.lineJoin = 'round'; const r = RNG(21);
    for (let v = 0; v < 8; v++) {
      const cx = (v % 4) * 256 + 128, cy = (v >> 2) * 256 + 128, br = []; const nb = 2 + v % 4; for (let i = 0; i < nb; i++) br.push([.30 + .55 * (i + .5 * r()) / nb, r.range(.16, .36) * (1.1 - .6 * i / nb), r() < .5]); const hex = r.range(.14, .30), plate = v % 3 === 0;
      x.save(); x.translate(cx, cy); const g = x.createRadialGradient(0, 0, 0, 0, 0, 124); g.addColorStop(0, 'rgba(0,255,0,.9)'); g.addColorStop(.4, 'rgba(0,255,0,.32)'); g.addColorStop(1, 'rgba(0,255,0,0)'); x.fillStyle = g; x.fillRect(-126, -126, 252, 252); x.globalCompositeOperation = 'lighter'; const R = 106;
      for (let k = 0; k < 6; k++) {
        x.save(); x.rotate(k * Math.PI / 3); for (const [lw, al] of [[9, .16], [4.4, .75], [1.6, 1]]) {
          x.strokeStyle = `rgba(255,0,0,${al})`; x.lineWidth = lw; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); for (const [p, l, tw] of br) for (const s of [1, -1]) { const y0 = -R * p, ex = s * R * l * .866, ey = y0 - R * l * .5; x.moveTo(0, y0); x.lineTo(ex, ey); if (tw) { x.moveTo(ex * .55, y0 + (ey - y0) * .55); x.lineTo(ex * .55, y0 + (ey - y0) * .55 - R * l * .36); } }
          const h = R * hex; x.moveTo(-h * .5, -h * .866); x.lineTo(h * .5, -h * .866); if (plate) { const q = R * (hex + .17); x.moveTo(-q * .5, -q * .866); x.lineTo(q * .5, -q * .866); } x.stroke();
        } x.fillStyle = 'rgba(255,0,0,.9)'; x.beginPath(); if (v % 2) x.arc(0, -R, 5, 0, 7); else { x.moveTo(0, -R - 9); x.lineTo(6, -R + 2); x.lineTo(0, -R + 11); x.lineTo(-6, -R + 2); } x.fill(); x.restore();
      } x.restore();
    }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  function resize(w, h, s) { scale = s; const nw = Math.max(320, Math.round(w * s)), nh = Math.max(200, Math.round(h * s)); if (nw === W && nh === H) return; W = nw; H = nh; cv.width = W; cv.height = H;
    for (const k of ['col', 'dep']) if (MS[k]) gl.deleteRenderbuffer(MS[k]); for (const k of ['ms', 'rs', 'sky']) if (F[k]) gl.deleteFramebuffer(F[k]); for (const k of ['rs', 'sky']) if (T[k]) gl.deleteTexture(T[k]); (T.bl || []).forEach(t => gl.deleteTexture(t)); (F.bl || []).forEach(t => gl.deleteFramebuffer(t));
    const ifm = halfF ? gl.RGBA16F : gl.RGBA8; let n = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES)); if (halfF) { const q = gl.getInternalformatParameter(gl.RENDERBUFFER, ifm, gl.SAMPLES); n = q && q.length ? Math.min(n, q[0]) : 0; }
    F.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms); MS.col = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, MS.col); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, ifm, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, MS.col); MS.dep = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, MS.dep); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, MS.dep);
    T.rs = hdr(W, H); F.rs = fbo(T.rs); T.sw = Math.round(W * .42); T.shh = Math.round(H * .42); T.sky = hdr(T.sw, T.shh); F.sky = fbo(T.sky); T.bl = []; F.bl = []; T.bs = []; let a = W, b = H; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const t = hdr(a, b); T.bl.push(t); T.bs.push([a, b]); F.bl.push(fbo(t)); } }

  const bindF = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); };
  const fsq = () => { gl.bindVertexArray(B.fs); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const camU = () => { const c = S.cam; v3('uRt', c.right); v3('uUp', c.up); v3('uFw', c.fwd); f2('uTan', c.tx, c.ty); m4('uVP', c.VP); v3('uEye', c.eye); f1('uT', S.t); f1('uA', S.aur); f1('uWave', S.waveX); f4('uTch', S.skyTouch.az, S.skyTouch.el, S.skyTouch.w, 0); v3('uFog', C.fog); v3('uAmb', C.amb); v3('uMoonC', C.moon); };
  const setInst = (n, d, c) => { gl.bindBuffer(gl.ARRAY_BUFFER, B[n + 'B']); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, c); };
  function uploadWorld() { const g = World.G, d = new Float32Array(g.nx * g.nz * 4), Hh = World.H; for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) { const q = j * g.nx + i, a = Hh[j * g.nx + Math.max(0, i - 1)], b = Hh[j * g.nx + Math.min(g.nx - 1, i + 1)], c = Hh[Math.max(0, j - 1) * g.nx + i], e = Hh[Math.min(g.nz - 1, j + 1) * g.nx + i]; d[q * 4] = (a - b) / (2 * g.cell); d[q * 4 + 1] = (c - e) / (2 * g.cell); d[q * 4 + 2] = Hh[q]; d[q * 4 + 3] = 0; }
    gl.bindBuffer(gl.ARRAY_BUFFER, B.gB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); gl.bindTexture(gl.TEXTURE_2D, T.gn); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, g.nx, g.nz, gl.RGBA, gl.FLOAT, d); for (const p of World.props) { p.M = M4.about(0, 0, 0, 0, p.rot, 0, p.s, p.s, p.s, p.x, p.y, p.z); } }

  const mI = new Float32Array(160);
  function propM(m) { for (let i = 0; i < 1; i++) mI.set(m, 0); return mI; }
  let tick = 0;
  function shadows() { // 影の地図。R=動かない木（灯ろうが動いた時だけ） G=動物（動いている時だけ毎回、休みは数回に一度）
    let any = false; tick++; for (let i = 0; i < S.lamps.length; i++) {
      const l = S.lamps[i]; if (l.g < .02 && l.b < .02) continue; const st = l.dirty > 0 || l.slot !== i; let dy = st; const who = []; l.slot = i;
      for (const a of S.animals) { if (!meshes[a.sp] || Math.hypot(a.x - l.x, a.z - l.z) > LR + 1.2) continue; if (a.sp === 'bird' && a.seat && a.seat.top && a.lamp === l && a.st === 'rest') continue; if (a.sp === 'bear' && a.mound > .97) continue; who.push(a); if (a.walkAmt > .02 || a.path || a.react > 0) dy = true; }
      if (who.length !== (l.whoN || 0)) dy = true; l.whoN = who.length; if (!dy && who.length && (tick + i) % 5 === 0) dy = true; if (!st && !dy) continue;
      if (!any) { any = true; gl.bindFramebuffer(gl.FRAMEBUFFER, F.sh); gl.viewport(0, 0, ATC * TILE, ATR * TILE); gl.enable(gl.SCISSOR_TEST); use('shadow'); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); }
      const cx = i % ATC, cy = i / ATC | 0; gl.scissor(cx * TILE + 1, cy * TILE + 1, TILE - 2, TILE - 2); f4('uL', l.x, l.h, l.z, 1 / LR); f4('uTile', (cx * 2 + 1) / ATC - 1, (cy * 2 + 1) / ATR - 1, 1, 1); f2('uTS', 1 / ATC, 1 / ATR);
      if (st) { gl.colorMask(true, false, false, false); gl.clear(gl.COLOR_BUFFER_BIT); for (const p of World.props) { const m = meshes[p.kind], d = Math.hypot(p.x - l.x, p.z - l.z); if (!m || d > LR + p.rad + .5 || p === l.tree) continue; if (l.kind === 2 && d < p.rad + .7) continue; m4('uM', propM(p.M)); f1('uGy', p.y + .04); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); tris += m.n / 3; } }
      gl.colorMask(false, true, false, false); gl.clear(gl.COLOR_BUFFER_BIT); for (const a of who) { const m = meshes[a.sp]; m4('uM', a.bones); f1('uGy', World.ground(a.x, a.z)); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); tris += m.n / 3; }
    } if (any) { gl.colorMask(true, true, true, true); gl.disable(gl.SCISSOR_TEST); } }

  function lights() {
    bindF(F.lm, 1024, 1024); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); let n = 0;
    for (let i = 0; i < S.lamps.length; i++) { const l = S.lamps[i]; if (!(l.I > .005)) continue; const o = n * 12; lampBuf[o] = l.x; lampBuf[o + 1] = l.gy + l.h; lampBuf[o + 2] = l.z; lampBuf[o + 3] = l.I * 1.05; lampBuf.set(l.col, o + 4); lampBuf[o + 7] = l.kind === 0 ? l.b : 0; lampBuf[o + 8] = (i % ATC + .5) / ATC; lampBuf[o + 9] = ((i / ATC | 0) + .5) / ATR; lampBuf[o + 10] = .5 / ATC; lampBuf[o + 11] = .5 / ATR; n++; }
    if (n) { use('light'); f1('uR', LR); tex('uGN', 0, T.gn); tex('uSh', 1, T.sh); setInst('light', lampBuf, n * 12); gl.bindVertexArray(B.light); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    let b = 0; const bl = (x, z, r, s) => { if (b < 90) { blobBuf[b * 4] = x; blobBuf[b * 4 + 1] = z; blobBuf[b * 4 + 2] = r; blobBuf[b * 4 + 3] = s; b++; } };
    for (const p of World.props) bl(p.x, p.z, p.kind[0] === 'f' ? 1.9 * p.s : p.kind === 'bush' ? 1.35 * p.s : .8, p.kind[0] === 'f' ? 1.0 : .75); for (const a of S.animals) { const d = Creatures.D[a.sp], h = Math.max(0, a.y - World.ground(a.x, a.z)); if (a.perch) continue; bl(a.x, a.z, (a.sp === 'bear' ? 1.9 : a.sp === 'deer' ? .95 : .62 * d.scale) * (1 + h), .8 / (1 + h * 3) * (1 - .8 * a.dark)); } for (const l of S.lamps) if (l.kind !== 2) bl(l.x, l.z, .75, .55 * l.b);
    if (b) { use('blob'); setInst('blob', blobBuf, b * 4); gl.bindVertexArray(B.blob); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b); } gl.disable(gl.BLEND);
  }
  function stamps() { if (!S.clearTrace && !S.newStamps.length) return; gl.bindFramebuffer(gl.FRAMEBUFFER, F.tr); gl.viewport(0, 0, 2048, 2048); let list = S.newStamps; if (S.clearTrace) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); list = S.stamps; S.clearTrace = false; } gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); use('stamp'); gl.bindVertexArray(B.stamp); for (let i = 0; i < list.length; i += 512) { const c = Math.min(512, list.length - i), d = new Float32Array(c * 6); for (let k = 0; k < c; k++) d.set(list[i + k], k * 6); setInst('stamp', d, c * 6); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, c); } gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); S.newStamps = []; }

  const LP = new Float32Array(MAXL * 4), LC = new Float32Array(MAXL * 3), oP = new Float32Array(24), oC = new Float32Array(18);
  function nearL(x, y, z) { const a = []; for (const l of S.lamps) { if (!(l.I > .01)) continue; const d = Math.hypot(l.x - x, l.gy + l.h - y, l.z - z); if (d < LR + 1.6) a.push([l.I / (1 + d * d * .5), l]); } a.sort((p, q) => q[0] - p[0]); const n = Math.min(6, a.length); for (let i = 0; i < n; i++) { const l = a[i][1]; oP[i * 4] = l.x; oP[i * 4 + 1] = l.gy + l.h; oP[i * 4 + 2] = l.z; oP[i * 4 + 3] = l.I * 1.05; oC.set(l.col, i * 3); } i1('uNL', n); if (n) { v4('uLP', oP); v3('uLC', oC); } }

  let sn = 0; function spr(x, y, z, bias, w, h, type, rot, col, a) { if (sn >= 320 || a < .002) return; const o = sn++ * 12; sprBuf[o] = x; sprBuf[o + 1] = y; sprBuf[o + 2] = z; sprBuf[o + 3] = bias; sprBuf[o + 4] = w; sprBuf[o + 5] = h; sprBuf[o + 6] = type; sprBuf[o + 7] = rot; sprBuf[o + 8] = col[0]; sprBuf[o + 9] = col[1]; sprBuf[o + 10] = col[2]; sprBuf[o + 11] = a; }

  function objU(mL) { camU(); v3('uMoonD', mL); v3('uMoonC', C.moonL); tex('uLM', 0, T.lm); tex('uNz', 2, T.noise); tex('uCur', 4, T.cur); v3('uTint', [1, 1, 1]); f1('uVeil', 0); f1('uEG', 0); f1('uCap', 0); f1('uGl', 0); }
  function animal(a, m, v) { nearL(a.x, a.y + .6, a.z); m4('uM', a.bones); f1('uGy', World.ground(a.x, a.z)); f1('uEG', a.eye * (1 - a.lid)); f1('uVeil', v); f1('uCap', a.cap); f1('uGl', a.sp === 'momo' ? a.fly : 0); tris += m.n / 3; gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); }
  function draw() {
    if (!gl || gl.isContextLost() || !W) return; tris = 0; const c = S.cam; if (S.worldDirty) { uploadWorld(); S.worldDirty = false; for (const l of S.lamps) l.dirty = 3; }
    gl.disable(gl.CULL_FACE); gl.bindTexture(gl.TEXTURE_2D, T.cur); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, S.CN, 2, gl.RGBA, gl.FLOAT, S.curtain.tex);
    const mp = S.moonPos(), md = S.dirOf(mp.az, mp.el), ml = [md[0] * .8, .55, md[2] * .35 + .25], mlL = Math.hypot(...ml), mL = ml.map(v => v / mlL);
    stamps(); shadows(); lights();
    // 空
    bindF(F.sky, T.sw, T.shh); gl.disable(gl.DEPTH_TEST); use('sky'); camU(); v3('uZen', C.zen); v3('uHor', C.hor); v3('uMoonD', md); tex('uCur', 0, T.cur); tex('uNz', 1, T.noise); fsq();
    // 本編
    bindF(F.ms, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL);
    let nl = 0; for (const l of S.lamps) if (l.I > .01) { LP[nl * 4] = l.x; LP[nl * 4 + 1] = l.gy + l.h; LP[nl * 4 + 2] = l.z; LP[nl * 4 + 3] = l.I; LC.set(l.col, nl * 3); nl++; }
    use('ground'); camU(); v3('uMoonD', mL); v3('uMoonC', C.moonL); tex('uLM', 0, T.lm); tex('uTr', 1, T.tr); tex('uNz', 2, T.noise); tex('uSky', 3, T.sky); tex('uCur', 4, T.cur); const pd = World.pond, se = S.animals.find(a => a.sp === 'seal'); f4('uPond', pd.x, pd.z, pd.rx, pd.rz); f4('uHole', se ? se.home.x : 0, se ? se.home.z : 0, .92, 1); S.fish.forEach((f, i) => { fishBuf[i * 4] = f.x; fishBuf[i * 4 + 1] = f.z; fishBuf[i * 4 + 2] = f.th; fishBuf[i * 4 + 3] = f.a; }); v4('uFish', fishBuf); { const q = S.sing; f4('uSing', q ? q.x : 0, q ? q.z : 0, q ? q.t * 1.25 : 0, q ? sstep(0, .4, q.t) * sstep(6.4, 2.5, q.t) : 0); } i1('uNL', nl); if (nl) { v4('uLP', LP); v3('uLC', LC); } gl.bindVertexArray(B.ground); gl.drawElements(gl.TRIANGLES, B.gN, gl.UNSIGNED_SHORT, 0);
    use('obj'); objU(mL);
    f1('uEG', 0); f1('uSoft', .55); for (const p of World.props) { const m = meshes[p.kind]; if (!m) continue; tris += m.n / 3; nearL(p.x, p.y + 1, p.z); m4('uM', propM(p.M)); f1('uSway', p.kind[0] === 'f' ? 1 : 0); f1('uGy', p.y); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); }
    f1('uSway', 0); const be = S.animals.find(a => a.sp === 'bear'); if (be && be.mound > 0 && meshes.mound) { const s = 1.18, k = be.mound; nearL(be.x, be.y + 1, be.z); m4('uM', propM(M4.about(0, 0, 0, 0, be.th, 0, s * (1.25 - .25 * k), s * k * 1.04, s * (1.2 - .2 * k), be.x, be.y - .06, be.z))); f1('uGy', be.y); gl.bindVertexArray(meshes.mound.v); gl.drawElements(gl.TRIANGLES, meshes.mound.n, meshes.mound.t, 0); }
    f1('uSoft', 1); const veil = []; for (const a of S.animals) { const m = meshes[a.sp]; if (!m || (a.sp === 'bear' && a.mound > .97)) continue; if (a.dark > .02) { veil.push([a, m]); continue; } animal(a, m, 0); }
    // 灯ろう
    use('lamp'); camU(); tex('uLM', 0, T.lm); tex('uNz', 2, T.noise); for (const l of S.lamps) { const m = meshes['lamp' + l.kind]; if (!m || l.b < .02) continue; const k = l.kind === 2 ? 1 : LAMP_S; m4('uW', M4.about(0, 0, 0, 0, l.order * 1.7, l.kind === 2 ? .05 * Math.sin(S.t * .7 + l.fl) : 0, k, k, k, l.x, l.kind === 2 ? l.gy + l.h : l.gy - .02, l.z)); f1('uB', l.b); v3('uCol', l.col); f1('uI', l.I * sstep(.25, 1, l.b)); f1('uK', l.kind); f1('uFh', l.kind === 0 ? .26 : l.kind === 1 ? .30 : 0); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); }
    // 背景（奥から隠れていない所だけ）
    gl.depthMask(false); use('back'); camU(); v3('uMoonD', md); tex('uSky', 0, T.sky); tex('uNz', 1, T.noise); tex('uCur', 2, T.cur); f1('uMoon', S.moon); f1('uAsk', S.moonAsk); fsq();
    if (veil.length) { // まだ夜に溶けている動物：先に奥行きだけ描き、うっすら重ねる
      use('obj'); objU(mL); f1('uSway', 0); f1('uSoft', 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const [a, m] of veil) { gl.colorMask(false, false, false, false); gl.depthMask(true); animal(a, m, 1); gl.colorMask(true, true, true, true); gl.depthMask(false); animal(a, m, a.dark * .955); } }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); drawStars(md); sprites(); drawSnow(nl); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.rs); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    // にじみ
    use('down'); let src = T.rs, sw = W, sh = H; for (let i = 0; i < 6; i++) { const [a, b] = T.bs[i]; bindF(F.bl[i], a, b); tex('uS', 0, src); f2('uD', 1 / sw, 1 / sh); fsq(); src = T.bl[i]; sw = a; sh = b; }
    use('up'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = 5; i > 0; i--) { const [a, b] = T.bs[i - 1]; bindF(F.bl[i - 1], a, b); tex('uS', 0, T.bl[i]); f2('uD', .5 / T.bs[i][0], .5 / T.bs[i][1]); f1('uW', .62); fsq(); } gl.disable(gl.BLEND);
    bindF(null, W, H); use('out'); tex('uS', 0, T.rs); tex('uBl', 1, T.bl[0]); f1('uFade', S.fade); f1('uT', S.t); f1('uEx', 2.05 - .30 * S.cov * (.4 + .6 * S.aur)); fsq();
  }
  function drawStars(md) {
    const px = H / 834, lit = S.lamps.filter(l => l.lit).length, dim = 1 - .35 * S.aur; let n = 0, m = 0; const put = (az, el, b, r, c, w) => { if (n >= 520) return; const o = n++ * 8; starBuf[o] = az; starBuf[o + 1] = el; starBuf[o + 2] = b * dim; starBuf[o + 3] = r; starBuf[o + 4] = c[0]; starBuf[o + 5] = c[1]; starBuf[o + 6] = c[2]; starBuf[o + 7] = w; };
    for (const s of stars) { const d = S.dirOf(s[0], s[1]); if (d[0] * md[0] + d[1] * md[1] + d[2] * md[2] > .9955) continue; put(s[0], s[1], s[2], s[3], s[4], s[5]); }
    const mx = S.moonPos().az > 0 ? -1 : 1; // 星座は月の反対側へ寄せる
    for (const [k, i, az, el, r] of conStar) { const q = S.constel[k], p = q ? sstep(0, .5, q.p) : 0; put(az * mx * .80 + mx * .062, el, .22 + .62 * p, r, p > .5 ? [1, .93, .80] : [.75, .85, 1], -1); }
    for (const s of S.starList) put(s.az, s.el, .95, s.az * 7 % 1, [.86, .94, 1], -1);
    use('star'); camU(); f1('uN', lit / 14); f1('uPx', px * 1.9); setInst('star', starBuf, n * 8); gl.bindVertexArray(B.star); gl.drawArrays(gl.POINTS, 0, n);
    for (const k in S.constel) { const q = S.constel[k].p, c = CON[k], e = c.e.length; c.e.forEach(([a, b], i) => { const g = clamp(q * 1.25 * e - i); if (g <= 0 || m >= 80) return; const o = m++ * 8, X = (v) => (c.az + c.p[v][0] * CS) * mx * .80 + mx * .062, Y = (v) => c.el + c.p[v][1] * CS; lineBuf[o] = X(a); lineBuf[o + 1] = Y(a); lineBuf[o + 2] = X(b); lineBuf[o + 3] = Y(b); lineBuf[o + 4] = g; lineBuf[o + 5] = 2.2 * px; lineBuf[o + 6] = .20 * dim; }); }
    if (S.shoot) { const s = S.shoot, u = s.t, a0 = s.az + s.d * .16 * u, o = m++ * 8; lineBuf[o] = a0 - s.d * .045 * Math.sin(u * 3.14); lineBuf[o + 1] = s.el - u * .035 + .010; lineBuf[o + 2] = a0; lineBuf[o + 3] = s.el - u * .035; lineBuf[o + 4] = 1; lineBuf[o + 5] = 2.4 * px; lineBuf[o + 6] = .5 * Math.sin(u * 3.14); }
    if (m) { use('line'); camU(); f2('uRes', W, H); v3('uC', C.line); setInst('line', lineBuf, m * 8); gl.bindVertexArray(B.line); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m); }
  }
  function sprites() {
    sn = 0; const E = S.cam.eye; for (const l of S.lamps) {
      const y = l.gy + l.h; if (l.st === 'ember') { const k = l.ember * (.75 + .25 * Math.sin(S.t * 3 + l.fl)) * (1 + .8 * l.pulse); spr(l.x, l.gy + (l.kind === 2 ? l.h : .13), l.z, .3, .34, .34, 0, 0, l.col, .55 * k); spr(l.x, l.gy + (l.kind === 2 ? l.h : .13), l.z, .3, .09, .09, 0, 0, [1, .85, .6], 1.3 * k); }
      else { const g = l.I || 0, r = l.kind === 2 ? 1.0 : 1.25; spr(l.x, l.gy + (l.kind === 2 ? l.h : .52), l.z, .8, r * 1.35, r * 1.35, 0, 0, l.col, .105 * g); if (l.held || l.b < .8) { const o = 1 - sstep(.2, .8, l.b); spr(l.x, y, l.z, .3, .42, .42, 0, 0, l.col, .9 * g * o); spr(l.x, y, l.z, .32, .15, .15, 0, 0, [1.2, 1, .75], 2.2 * g * o); } }
      if (l.thread >= 0 && l.thread < 2) { const u = l.thread, h = u * u * 17, a = sstep(0, .12, u) * sstep(1.35, .8, u); spr(l.x + .25 * Math.sin(u * 5 + l.fl), y + h, l.z - u * 3, 0, .16, .7 + 2.6 * Math.min(u, 1), 2, 0, l.col, .85 * a); spr(l.x + .25 * Math.sin(u * 5 + l.fl), y + h + .35 + u, l.z - u * 3, 0, .22, .22, 0, 0, [1, .95, .85], 1.1 * a); }
    }
    for (const p of S.puffs) { const u = p.t / p.life, a = p.a * sstep(0, .15, u) * (1 - u) * (1 - u * .3); spr(p.x, p.y, p.z, .15, p.s * (p.kind ? 1 + u * 1.7 : 1), p.s * (p.kind ? 1 + u * 1.7 : 1), p.kind ? 1 : 0, (p.x * 3.1 + p.z) % 7, p.col, a); }
    for (const q of S.crystals) {
      if (q.st === 'fall') { const [m, who] = S.lightAt(q.x, q.z), col = who ? who.col : [.8, .9, 1]; spr(q.x, q.y, q.z, 0, q.s, q.s, 3 + q.v, q.r, [lerp(.8, col[0], .5), lerp(.9, col[1], .5), lerp(1, col[2], .5)], q.a * (.55 + .45 * m) * (q.to ? .62 : .95)); }
      else if (q.st === 'caught') { // 手にとると大きくなり、星になってのぼる
        const c = S.cam, a = (q.px / c.w * 2 - 1) * c.tx, b = (1 - q.py / c.h * 2) * c.ty, d = [0, 1, 2].map(i => c.fwd[i] + c.right[i] * a + c.up[i] * b), sd = S.dirOf(q.star.az, q.star.el), u = sstep(1.9, 4.4, q.t), g = sstep(0, 1.1, q.t), k = 6, w = [0, 1, 2].map(i => E[i] + lerp(d[i] * k, sd[i] * k, u)); const s = lerp(lerp(.12, .62, g), .035, u); spr(w[0], w[1] + Math.sin(u * 3.14) * .25, w[2], 0, s, s, 3 + q.v, q.r, [.78, .90, 1], lerp(.34, 1.2, u) * sstep(4.6, 4.2, q.t)); spr(w[0], w[1] + Math.sin(u * 3.14) * .25, w[2], 0, s * 1.5, s * 1.5, 0, 0, [.5, .7, 1], .06 * g); }
    }
    if (S.hint) { const h = S.hint; const u = h.t / 2.6, y = World.ground(h.x, h.z); if (u < 1) { const a = Math.sin(u * Math.PI), b = h.big || 1; spr(h.x, y + .22 + .25 * u, h.z, .3, .30 * b * b, .30 * b * b, 0, 0, [.75, .88, 1], .24 * a); spr(h.x, y + .22 + .25 * u, h.z, .3, .22 * b, .22 * b, 3, S.t * .3, [.8, .92, 1], .8 * a); } }
    if (S.far) { const f = S.far, k = sstep(.2, .9, f.t) * sstep(3.4, 2.6, f.t) * (Math.abs(f.t - 1.9) < .09 ? .1 : 1); for (const q of [-1, 1]) spr(f.x + q * .13, f.y, f.z, .4, .13, .13, 0, 0, [.95, .80, .52], 1.1 * k); } // 遠くのふくろうの目
    if (!sn) return; use('spr'); camU(); tex('uNz', 0, T.noise); tex('uAt', 1, T.atlas); setInst('spr', sprBuf, sn * 12); gl.bindVertexArray(B.spr); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sn);
  }
  function drawSnow(nl) { use('snow'); camU(); f1('uFall', S.fall); f1('uPx', W / S.cam.tx); i1('uNL', nl); if (nl) { v4('uLP', LP); v3('uLC', LC); } const k = S.aur * .10, c = S.curtain.C, m = 64 * 3; v3('uAur', [c[m] * k, c[m + 1] * k, c[m + 2] * k]); gl.bindVertexArray(B.snow); gl.drawArrays(gl.POINTS, 0, S.phase === 'sleep' ? B.snowN : 950); }
  return { init, resize, draw, setMesh, meshes, get gl() { return gl; }, size: () => [W, H], tris: () => tris };
})();
