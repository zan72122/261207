// astc.js — 絵（WebP）を読み込んだその場で、GPU 自身に ASTC 4x4 へ圧縮させる。
// 4096² の絵 9 枚を無圧縮で持つと 700 MB を超え、iPad の Safari では落ちる。圧縮すると 190 MB で済む。
// 方式は一つだけ：1 区画・RGB の両端 8bit×6・3bit の重み×16（ブロックモード 0x53、端点形式 8）。
import * as THREE from 'three';
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D t;uniform int lod;layout(location=0) out uvec4 o;
void main(){ivec2 b=ivec2(gl_FragCoord.xy)*4,mx=textureSize(t,lod)-1;vec3 c[16];vec3 m=vec3(0.);for(int i=0;i<16;i++){c[i]=texelFetch(t,min(b+ivec2(i&3,i>>2),mx),lod).rgb*255.;m+=c[i];}m/=16.;
 vec3 d0=vec3(0.),d1=vec3(0.);for(int i=0;i<16;i++){vec3 q=c[i]-m;d0+=q*q;d1+=q.xyz*q.yzx;}/* xx yy zz | xy yz zx */
 vec3 ax=vec3(.6,.62,.5);for(int k=0;k<5;k++){ax=vec3(d0.x*ax.x+d1.x*ax.y+d1.z*ax.z,d1.x*ax.x+d0.y*ax.y+d1.y*ax.z,d1.z*ax.x+d1.y*ax.y+d0.z*ax.z);float l=max(abs(ax.x),max(abs(ax.y),abs(ax.z)));if(l<1e-4){ax=vec3(.577);break;}ax/=l;}ax=normalize(ax);if(ax.x+ax.y+ax.z<0.)ax=-ax;
 float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){float s=dot(c[i]-m,ax);lo=min(lo,s);hi=max(hi,s);}float in_=(hi-lo)*.022;lo+=in_;hi-=in_;
 ivec3 A=ivec3(clamp(floor(m+ax*lo+.5),0.,255.)),B=ivec3(clamp(floor(m+ax*hi+.5),0.,255.));bool sw=(B.x+B.y+B.z)<(A.x+A.y+A.z);if(sw){ivec3 T=A;A=B;B=T;}vec3 fa=vec3(A),fd=vec3(B)-fa;float dd=dot(fd,fd);
 uvec4 w=uvec4(0u);w.x=0x53u|(8u<<13)|(uint(A.x)<<17)|(uint(B.x)<<25);w.y=(uint(B.x)>>7)|(uint(A.y)<<1)|(uint(B.y)<<9)|(uint(A.z)<<17)|(uint(B.z)<<25);w.z=uint(B.z)>>7;
 for(int i=0;i<16;i++){float s=dd<.5?0.:clamp(dot(c[i]-fa,fd)/dd,0.,1.);uint q=uint(floor(s*7.+.5));for(int k=0;k<3;k++){int n=3*i+k;uint bit=(q>>k)&1u;if(n<32)w.w|=bit<<(31-n);else w.z|=bit<<(63-n);}}o=w;}`;
export class TexBaker {
  constructor(renderer) {
    this.r = renderer; const gl = this.gl = renderer.getContext(); this.ext = gl.getExtension('WEBGL_compressed_texture_astc'); this.max = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (this.ext) { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }; const p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); this.uT = gl.getUniformLocation(p, 't'); this.uL = gl.getUniformLocation(p, 'lod'); this.fb = gl.createFramebuffer(); this.vao = gl.createVertexArray(); }
  }
  // src: ImageBitmap。opt: {compress, mips, wrapS, maxLod, aniso}
  make(src, opt = {}) {
    const gl = this.gl, w = src.width, h = src.height, comp = opt.compress !== false && this.ext && w % 4 === 0 && h % 4 === 0; this.r.state.reset(); const full = opt.mips === false ? 1 : Math.floor(Math.log2(Math.max(w, h))) + 1, levels = Math.min(full, opt.levels ?? full);
    const raw = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, raw); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, w, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (levels > 1) { if (opt.chain) opt.chain.forEach((s, i) => { gl.texSubImage2D(gl.TEXTURE_2D, i + 1, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, s); s.close?.(); }); else gl.generateMipmap(gl.TEXTURE_2D); }
    let out = raw, bytes = w * h * 4 * (levels > 1 ? 4 / 3 : 1);
    if (comp) {
      out = gl.createTexture(); const fmt = this.ext.COMPRESSED_RGBA_ASTC_4x4_KHR; gl.bindTexture(gl.TEXTURE_2D, out); gl.texStorage2D(gl.TEXTURE_2D, levels, fmt, w, h); const W = w >> 2, H = h >> 2, tgt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tgt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tgt, 0); gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.uniform1i(this.uT, 0); const buf = new Uint32Array(W * H * 4); bytes = 0;
      for (let l = 0; l < levels; l++) { const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l), bw = Math.ceil(lw / 4), bh = Math.ceil(lh / 4); gl.bindTexture(gl.TEXTURE_2D, raw); gl.uniform1i(this.uL, l); gl.viewport(0, 0, bw, bh); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, bw, bh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, buf); gl.bindTexture(gl.TEXTURE_2D, out); gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, 0, lw, lh, fmt, new Uint8Array(buf.buffer, 0, bw * bh * 16)); bytes += bw * bh * 16; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(tgt); gl.deleteTexture(raw); gl.bindVertexArray(null);
    }
    gl.bindTexture(gl.TEXTURE_2D, out); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, opt.repeatS ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, opt.repeatT ? gl.REPEAT : gl.CLAMP_TO_EDGE); if (opt.maxLod != null) gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, opt.maxLod);
    if (this.aniso && opt.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, opt.aniso);
    const T = new THREE.Texture(); const pr = this.r.properties.get(T); pr.__webglTexture = out; pr.__webglInit = true; pr.__version = 0; T.version = 0; T.userData.bytes = bytes; this.r.state.reset(); src.close?.(); return T;
  }
}
