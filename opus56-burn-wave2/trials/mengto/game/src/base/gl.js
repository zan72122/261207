// WebGL2 の薄い土台。iPad Safari を前提に、使う機能は必須範囲＋半精度の描画先だけ
export let gl = null; export const cap = { half: false, aniso: 0 };
export function initGL(canvas) {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  cap.half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear'); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) { cap.anisoExt = e; cap.aniso = gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT); } gl.getExtension('KHR_parallel_shader_compile'); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); return gl;
}
const H = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler3D;precision highp sampler2DArray;\nfloat ssm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}\n#define smoothstep ssm\n'; // 逆向きの範囲でも必ず同じ結果になる自前の smoothstep
const progs = []; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
const SAMP = () => [gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY, gl.INT_SAMPLER_2D, gl.SAMPLER_CUBE];
export class Program {
  constructor(name, vs, fs) { this.name = name; this.vs = sh(gl.VERTEX_SHADER, H + vs); this.fs = sh(gl.FRAGMENT_SHADER, H + fs); const p = (this.p = gl.createProgram()); gl.attachShader(p, this.vs); gl.attachShader(p, this.fs); gl.linkProgram(p); this.u = null; progs.push(this); }
  ready() { const e = gl.getExtension('KHR_parallel_shader_compile'); return !e || gl.getProgramParameter(this.p, e.COMPLETION_STATUS_KHR); }
  finish() { if (this.u) return this; const p = this.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`シェーダ ${this.name}: ${[this.vs, this.fs].map((s) => gl.getShaderInfoLog(s) || '').join('\n')}${gl.getProgramInfoLog(p) || ''}`); this.u = {}; this.tex = {}; gl.useProgram(p); let t = 0; const S = SAMP(), n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''), l = gl.getUniformLocation(p, a.name); if (!l) continue; this.u[nm] = l; if (S.includes(a.type)) { gl.uniform1i(l, t); this.tex[nm] = t++; } } const b = gl.getUniformBlockIndex(p, 'Frame'); if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0); this.nt = t; return this; }
  use(tex) { this.finish(); gl.useProgram(this.p); if (tex) this.bind(tex); return this.u; }
  bind(tex) { for (const k in this.tex) { const x = tex[k]; if (x) { gl.activeTexture(gl.TEXTURE0 + this.tex[k]); gl.bindTexture(x.target, x.t); } } }
}
export const programs = progs;
export function tex2D({ w, h, i = gl.RGBA8, f = gl.RGBA, y = gl.UNSIGNED_BYTE, data = null, min, mag, wrap, wrapT, mips = false, aniso = 0, compare = false }) {
  const t = gl.createTexture(), T = gl.TEXTURE_2D; gl.bindTexture(T, t); if (data && data.width !== undefined && !ArrayBuffer.isView(data)) { gl.texImage2D(T, 0, i, f, y, data); w = data.width; h = data.height; } else gl.texImage2D(T, 0, i, w, h, 0, f, y, data);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, min || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, wrapT || wrap || gl.CLAMP_TO_EDGE); if (compare) { gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(T, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
  if (mips && data) gl.generateMipmap(T); if (aniso && cap.aniso) gl.texParameterf(T, cap.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, cap.aniso)); return { t, w, h, target: T };
}
export function tex3D({ w, h, d, i, f, y, data = null, wrap, mips = false, min, mag }) { const t = gl.createTexture(), T = gl.TEXTURE_3D; gl.bindTexture(T, t); if (mips) gl.texStorage3D(T, Math.floor(Math.log2(Math.max(w, h, d))) + 1, i, w, h, d); else gl.texImage3D(T, 0, i, w, h, d, 0, f, y, data); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, min || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR); for (const k of ['S', 'T', 'R']) gl.texParameteri(T, gl['TEXTURE_WRAP_' + k], wrap || gl.CLAMP_TO_EDGE); if (mips && data) { gl.texSubImage3D(T, 0, 0, 0, 0, w, h, d, f, y, data); gl.generateMipmap(T); } return { t, w, h, d, target: T }; }
export function fbo(list, depth) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); list.forEach((x, k) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, x.t, 0)); if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth.t, 0); if (list.length) gl.drawBuffers(list.map((_, k) => gl.COLOR_ATTACHMENT0 + k)); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return f; }
export function target(w, h, n = 1, o = {}) { const tex = []; for (let k = 0; k < n; k++) tex.push(tex2D({ w, h, ...o })); const f = fbo(tex); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, tex, w, h, free() { tex.forEach((x) => gl.deleteTexture(x.t)); gl.deleteFramebuffer(f); } }; }
export const HALF = () => ({ i: gl.RGBA16F, f: gl.RGBA, y: gl.HALF_FLOAT });
export function buffer(data, t = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, data, use); return b; }
// 属性 [番号, 個数, 型, 正規化, 位置, 整数か, 除数]
export function attrs(buf, stride, L) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [l, n, t, nm, o, int, dv] of L) { gl.enableVertexAttribArray(l); if (int) gl.vertexAttribIPointer(l, n, t, stride, o); else gl.vertexAttribPointer(l, n, t, nm, stride, o); if (dv) gl.vertexAttribDivisor(l, dv); } }
let ev = null; export function fullscreen() { if (!ev) ev = gl.createVertexArray(); gl.bindVertexArray(ev); gl.drawArrays(gl.TRIANGLES, 0, 3); }
export const FSQ = 'out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0,1);}';
export const toHalf = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer); return (x) => { f[0] = x; const b = u[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112; if (e <= 0) return e < -10 ? s : s | (((b & 0x7fffff) | 0x800000) >> (14 - e)); if (e >= 31) return s | 0x7bff; return s | (e << 10) | ((b >>> 13) & 1023); }; })();
