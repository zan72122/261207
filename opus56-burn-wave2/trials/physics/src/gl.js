// WebGL2 描画の土台（担当2）。約束は CONTRACT.md「描画 API」。
//
// 使い方の要点
// - 合成は premultiplied alpha の1種類だけ（ONE, ONE_MINUS_SRC_ALPHA）。加算発光は出力アルファを 0 へ寄せて同じ合成で行う（add は 0〜1 の途中も可）
// - space('world') は cam を使い y 上向き。space('screen') は CSS px・y 下向き。space('scene') は 1600×1200 を画面に cover・y 下向き
//   どの空間でも {dx,dy,zoom} が効く：画面中央を軸に zoom 倍してから、その空間の px と向きで dx,dy だけ絵がずれる（dx>0 で右、scene の dy>0 で下、world の dy>0 で上）
// - rot はどの空間でも見た目で反時計回りが正。ax,ay は絵の中の基準点（配置・回転・反転の軸。0,0 = 見た目の左上、0.5,0.5 = 中央）
//   flip は基準点を通る縦軸で鏡映しにする（ax=0 の絵は左へ伸びる）
// - tex() に渡す絵は、回したときに縁がぎざつかないよう外周 1〜2px を透明にしておくこと
// - custom(fn) の中では合成は有効・VAO は外れている。program / VAO / buffer / texture / blend は自由に変えてよい（戻ったら復元する）
// - 文脈消失の後は draw.gen が1増える。独自の GL 資源を持つ部品は、自分の gen と違ったら作り直すか、onRestore で作り直してもらう
const MAX = 2048, F = 10, BYTES = F * 4;               // 1枚 = 左上xy, 右向きxy, 下向きxy, 色rgba（クリップ座標）
const VS = `#version 300 es
layout(location=0) in vec2 c; layout(location=1) in vec2 p; layout(location=2) in vec4 uv; layout(location=3) in vec4 k;
out vec2 t; flat out vec4 col;
void main(){ t = c; col = k; gl_Position = vec4(p + c.x * uv.xy + c.y * uv.zw, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; uniform sampler2D s; in vec2 t; flat in vec4 col; out vec4 o;
void main(){ o = texture(s, t, -.5) * col; }`;   // -0.5: 縮小時のにじみを抑える（mip の無い絵には効かない）
const NONE = {};

export class Renderer {
  constructor(canvas, { preserve = false } = {}) {     // preserve: 撮影検証のときだけ true（preserveDrawingBuffer）
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: preserve });
    if (!gl) throw new Error('WebGL2 が使えません');
    this.vw = this.vh = 1; this.dpr = 1; this.cam = { x: 0, y: 0, s: 1 };
    this.stats = { draws: 0, sprites: 0 }; this.lost = false; this.gen = 0; this.onRestore = null; this.onLost = null;
    this.clear = [0.10, 0.08, 0.20];                   // 何も描かれなかった所の色（暗い青紫）
    this._d = new Float32Array(MAX * F); this._n = 0; this._t = null; this._frame = 0; this._off = false;
    this._sp = { name: 'screen', kx: 1, ky: 1, ox: 0, oy: 0, up: -1, tx: 0, ty: 0, opt: NONE };
    this._u = { proj: new Float32Array(9), vw: 1, vh: 1, dpr: 1, cam: this.cam };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = this._off = true; this._n = 0; this._t = null; if (this.onLost) this.onLost(); });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.gen++; this._init(); if (this.onRestore) this.onRestore(); });
    this._init();
  }

  _init() {
    const gl = this.gl;
    this._prog = this.program(VS, FS);
    this._corner = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this._corner);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    this._pool = [[], [], []]; this._k = 0;            // 3フレーム分の入れ物を順に使い、GPU が読んでいる最中の書き換えを避ける
    this._maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
    this._aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    this._anisoN = this._aniso ? Math.min(4, gl.getParameter(this._aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 1;
    this._own = false;
  }

  // ---- シェーダ補助：{p: WebGLProgram, u: {名前: uniform位置}, a: {名前: attribute位置}}
  program(vs, fs) {
    const gl = this.gl, mk = (type, src, label) => {
      if (!/^\s*#version/.test(src)) src = '#version 300 es\n' + (type === gl.FRAGMENT_SHADER && !/precision\s+\w+\s+float/.test(src) ? 'precision highp float;\n' : '') + src;
      const s = gl.createShader(type); gl.shaderSource(s, src.trimStart()); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(s) || '', at = +(/ERROR: \d+:(\d+)/.exec(log) || [])[1];
        throw new Error(`${label}シェーダの誤り: ${log}` + (at ? '\n> ' + src.trimStart().split('\n')[at - 1] : ''));
      }
      return s;
    };
    const p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, vs, '頂点'), b = mk(gl.FRAGMENT_SHADER, fs, '画素'), out = { p, u: {}, a: {} };
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (gl.isContextLost()) return out; throw new Error('シェーダの結合の誤り: ' + gl.getProgramInfoLog(p)); }
    gl.deleteShader(a); gl.deleteShader(b);
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; out.u[q.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, q); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const q = gl.getActiveAttrib(p, i).name; out.a[q] = gl.getAttribLocation(p, q); }
    return out;
  }

  // ---- 絵 → テクスチャ。転送後に元の canvas は 1×1 に縮めて記憶を返す
  tex(canvas, { mip = true } = {}) {
    const gl = this.gl, w = canvas.width, h = canvas.height, r = { w, h, t: null, gen: this.gen };
    if (this.lost || gl.isContextLost()) return r;     // 消失中は空の絵を返す（sprite は黙って飛ばす）
    let src = canvas;
    if (Math.max(w, h) > this._maxTex) { const k = this._maxTex / Math.max(w, h); src = document.createElement('canvas'); src.width = w * k | 0; src.height = h * k | 0; src.getContext('2d').drawImage(canvas, 0, 0, src.width, src.height); }
    r.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.t);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (this._anisoN > 1) gl.texParameterf(gl.TEXTURE_2D, this._aniso.TEXTURE_MAX_ANISOTROPY_EXT, this._anisoN); }
    canvas.width = canvas.height = 1; if (src !== canvas) src.width = src.height = 1;
    return r;
  }
  free(tex) { if (tex && tex.t) { if (this._t === tex) this._flush(); if (tex.gen === this.gen && !this.lost) this.gl.deleteTexture(tex.t); tex.t = null; } }

  // ---- 毎フレーム
  resize(vw, vh, dpr = 1) {
    const c = this.canvas, w = Math.max(1, Math.round(vw * dpr)), h = Math.max(1, Math.round(vh * dpr));
    this.vw = vw; this.vh = vh; this.dpr = dpr;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    if (c.style) { const a = vw + 'px', b = vh + 'px'; if (c.style.width !== a) c.style.width = a; if (c.style.height !== b) c.style.height = b; }
    this.space(this._sp.name, this._sp.opt);
  }
  camera(cam) { const c = this.cam; c.x = cam.x; c.y = cam.y; c.s = cam.s; if (this._sp.name === 'world') this.space('world', this._sp.opt); }

  begin() {
    this.stats.draws = this.stats.sprites = 0; this._n = 0; this._t = null; this._k = 0; this._frame = (this._frame + 1) % 3;
    const gl = this.gl, c = this.clear; this._off = this.lost || gl.isContextLost(); // 消失の知らせが届く前のフレームも休む
    if (this._off) return;
    this._state(); gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.space('screen');
  }

  space(name, opt = NONE) {
    const s = this._sp, { vw, vh, cam } = this, z = opt.zoom ?? 1; let k;
    if (name === 'world') { k = cam.s; s.ox = cam.x; s.oy = cam.y; s.up = 1; }
    else if (name === 'scene') { k = Math.max(vw / 1600, vh / 1200); s.ox = 800; s.oy = 600; s.up = -1; }
    else if (name === 'screen') { k = 1; s.ox = vw / 2; s.oy = vh / 2; s.up = -1; }
    else throw new Error('知らない座標系: ' + name);
    s.name = name; s.opt = opt; s.kx = 2 * k * z / vw; s.ky = 2 * k * z / vh;
    s.tx = (opt.dx || 0) * 2 * k / vw; s.ty = (opt.dy || 0) * 2 * k / vh * s.up;
  }

  sprite(tex, cx, cy, w, h, o = NONE) {
    if (!tex || !tex.t || tex.gen !== this.gen || this._off) return;
    const alpha = o.alpha === undefined ? 1 : o.alpha; if (!(alpha > 0)) return;
    const s = this._sp, X = (cx - s.ox) * s.kx + s.tx, Y = (cy - s.oy) * s.ky * s.up + s.ty;
    const rot = o.rot || 0, ax = o.ax === undefined ? 0.5 : o.ax, ay = o.ay === undefined ? 0.5 : o.ay;
    let ux = w * s.kx, uy = 0, vx = 0, vy = -h * s.ky;   // 右向き・下向きの辺（クリップ座標、y上）
    if (rot) { const c = Math.cos(rot), n = Math.sin(rot); ux = w * c * s.kx; uy = w * n * s.ky; vx = h * n * s.kx; vy = -h * c * s.ky; }
    if (o.flip) { ux = -ux; uy = -uy; }
    const px = X - ax * ux - ay * vx, py = Y - ax * uy - ay * vy;
    // 画面の外なら描かない
    const mx = px + (ux + vx) / 2, my = py + (uy + vy) / 2, hx = (Math.abs(ux) + Math.abs(vx)) / 2, hy = (Math.abs(uy) + Math.abs(vy)) / 2;
    if (!(Math.abs(mx) - hx < 1 && Math.abs(my) - hy < 1)) return;
    if (tex !== this._t || this._n === MAX) { this._flush(); this._t = tex; }
    const d = this._d, t = o.tint; let i = this._n++ * F;
    d[i++] = px; d[i++] = py; d[i++] = ux; d[i++] = uy; d[i++] = vx; d[i++] = vy;
    if (t) { d[i++] = t[0] * alpha; d[i++] = t[1] * alpha; d[i++] = t[2] * alpha; } else { d[i++] = alpha; d[i++] = alpha; d[i++] = alpha; }
    d[i] = alpha * (1 - (o.add || 0));
  }

  custom(fn) {
    if (this._off) return;
    this._flush(); if (!this._own) this._state();
    const gl = this.gl, u = this._u, s = this._sp, c = this.cam, m = u.proj; gl.bindVertexArray(null);
    // 世界→クリップ（列優先）。space('world',{dx,dy,zoom}) の最中なら、そのずれ（画面ゆれ等）も含める
    const w = s.name === 'world', kx = w ? s.kx : 2 * c.s / this.vw, ky = w ? s.ky : 2 * c.s / this.vh;
    m[0] = kx; m[1] = 0; m[2] = 0; m[3] = 0; m[4] = ky; m[5] = 0; m[6] = -c.x * kx + (w ? s.tx : 0); m[7] = -c.y * ky + (w ? s.ty : 0); m[8] = 1;
    u.vw = this.vw; u.vh = this.vh; u.dpr = this.dpr;
    this._own = false; this.stats.draws++;
    try { fn(gl, u); } finally { this._state(); }
  }

  end() { if (this._off) return; this._flush(); this.gl.bindVertexArray(null); this._own = false; }

  // ---- 内部
  _state() {                                           // 自分の描画状態を丸ごと張り直す
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE);
    gl.colorMask(true, true, true, true); gl.depthMask(true);
    gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0); gl.bindSampler(0, null); gl.useProgram(this._prog.p); this._own = true;
  }
  _slot(n) {                                           // 今フレームのまだ使っていない入れ物
    const gl = this.gl, L = this._pool[this._frame]; let b = L[this._k++];
    if (!b) {
      b = { vao: gl.createVertexArray(), vbo: gl.createBuffer(), cap: 0 }; L.push(b);
      gl.bindVertexArray(b.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this._corner); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);
      [[1, 2, 0], [2, 4, 8], [3, 4, 24]].forEach(([l, c, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, BYTES, off); gl.vertexAttribDivisor(l, 1); });
    } else { gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); }
    if (b.cap < n) { b.cap = Math.min(MAX, Math.max(16, 2 ** Math.ceil(Math.log2(n)))); gl.bufferData(gl.ARRAY_BUFFER, b.cap * BYTES, gl.DYNAMIC_DRAW); }
    return b;
  }
  _flush() {
    const n = this._n; if (!n) return; this._n = 0;
    if (this._off) return;
    const gl = this.gl; if (!this._own) this._state();
    this._slot(n); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this._d, 0, n * F);
    gl.bindTexture(gl.TEXTURE_2D, this._t.t); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    this.stats.draws++; this.stats.sprites += n;
  }
}
