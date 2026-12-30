// WebGL2 の薄い土台。iPad Safari を前提に、使う機能は WebGL2 の必須範囲だけに絞る
export let gl = null;
export function initGL(canvas) {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw new Error('WebGL2 が使えません'); return gl;
}
const progs = [];
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
// 先に全部の翻訳を始め、最後にまとめて結果を見る（並列翻訳に任せて起動を短くする）
export class Program {
  constructor(name, vs, fs, { block = 'Globals' } = {}) { this.name = name; const H = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler3D;\n'; this.vs = sh(gl.VERTEX_SHADER, H + '#define VS\n' + vs); this.fs = sh(gl.FRAGMENT_SHADER, H + fs); const p = (this.p = gl.createProgram()); gl.attachShader(p, this.vs); gl.attachShader(p, this.fs); gl.linkProgram(p); this.block = block; this.u = null; progs.push(this); }
  finish() {
    if (this.u) return this; const p = this.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const l = [this.vs, this.fs].map((s) => gl.getShaderInfoLog(s) || '').join('\n') + (gl.getProgramInfoLog(p) || ''); throw new Error(`シェーダ ${this.name}: ${l}`); }
    this.u = {}; this.tex = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); gl.useProgram(p); let t = 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''), l = gl.getUniformLocation(p, a.name); if (!l) continue; this.u[nm] = l; if ([gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.INT_SAMPLER_2D].includes(a.type)) { gl.uniform1i(l, t); this.tex[nm] = t++; } }
    const b = gl.getUniformBlockIndex(p, this.block); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0); return this;
  }
  use(tex) { this.finish(); gl.useProgram(this.p); if (tex) for (const k in this.tex) { const x = tex[k]; if (x) { gl.activeTexture(gl.TEXTURE0 + this.tex[k]); gl.bindTexture(x.target || gl.TEXTURE_2D, x.t || x); } } return this.u; }
}
export const finishAll = () => { for (const p of progs) p.finish(); };
export const progList = progs;
export function buf(data, target = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) { if (target === gl.ELEMENT_ARRAY_BUFFER) gl.bindVertexArray(null); const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, usage); return b; }
// attrs: [{loc, buf, size, type, norm, stride, off, div, int}]
export function vao(attrs, index) { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const a of attrs) attr(a); if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bindVertexArray(null); return v; }
export function attr(a) { gl.bindBuffer(gl.ARRAY_BUFFER, a.buf); gl.enableVertexAttribArray(a.loc); if (a.int) gl.vertexAttribIPointer(a.loc, a.size, a.type || gl.UNSIGNED_BYTE, a.stride || 0, a.off || 0); else gl.vertexAttribPointer(a.loc, a.size, a.type || gl.FLOAT, !!a.norm, a.stride || 0, a.off || 0); if (a.div) gl.vertexAttribDivisor(a.loc, a.div); }
export function tex2D({ w, h, ifmt, fmt, type, data = null, min, mag, wrap, mips = false, aniso = 0, compare = false }) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); min = min || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
  if (compare) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
  if (mips && data) gl.generateMipmap(gl.TEXTURE_2D); if (aniso) { const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
  return { t, w, h, target: gl.TEXTURE_2D };
}
export function depthTarget(n, m = n) { const tx = tex2D({ w: n, h: m, ifmt: gl.DEPTH_COMPONENT24, fmt: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT, compare: true }); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { fb: f, tex: tx, n, m }; }
export function colorTarget(w, h, { mips = false, ifmt, fmt, type } = {}) { const tx = tex2D({ w, h, ifmt: ifmt || gl.RGBA8, fmt: fmt || gl.RGBA, type: type || gl.UNSIGNED_BYTE }); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { fb: f, tex: tx, w, h, free() { gl.deleteTexture(tx.t); gl.deleteFramebuffer(f); } }; }
// 焼いた資材（JSON 見出し＋バッファ）を開く
export function openPack(u8) { const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); if (dv.getUint32(0, true) !== 0x31503542) throw new Error('資材の形式が違います'); const n = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + n))), body = u8.slice(8 + n); return { meta, body }; }
const TY = { Uint8Array, Uint16Array, Uint32Array, Int16Array, Int8Array, Float32Array };
export const view = (P, d) => new TY[d.t](P.body.buffer, d.o, d.n);

export const setLayer = (t, x, y, w, h, fmt, type, d) => { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, fmt, type, d); };
