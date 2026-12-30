/* WebGL2 の下回りと、形（葉・ひまわり・グミ・断面）づくり。外部ライブラリ・外部画像なし。 */
(function (root) {
'use strict';
const { N, DIR, TRI, NB, nearest, icosphere } = root.SOFT, SH = root.SHD;
const v3 = { add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}, mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t] };
const qmul = (a, b) => [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0], a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qaxis = (x, y, z, a) => { const s = Math.sin(a/2), l = Math.hypot(x,y,z)||1; return [x/l*s, y/l*s, z/l*s, Math.cos(a/2)]; };
/* 位置・回転・拡大（縦横べつ）→ 列優先 4x4 */
function trs(p, q, s, sy) { const [x,y,z,w] = q, k = sy === undefined ? s : sy;
  return new Float32Array([(1-2*(y*y+z*z))*s, 2*(x*y+z*w)*s, 2*(x*z-y*w)*s, 0, 2*(x*y-z*w)*k, (1-2*(x*x+z*z))*k, 2*(y*z+x*w)*k, 0, 2*(x*z+y*w)*s, 2*(y*z-x*w)*s, (1-2*(x*x+y*y))*s, 0, p[0], p[1], p[2], 1]); }
const lin = h => [1,3,5].map(i => Math.pow(parseInt(h.substr(i,2),16)/255, 2.2));

class Gfx {
  constructor(canvas) {
    this.cv = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]keep/.test(location.search) });
    if (!gl) throw new Error('webgl2');
    this.P = { bg:this.prog(SH.BG_VS,SH.BG_FS), shade:this.prog(SH.SHADE_VS,SH.SHADE_FS), blob:this.prog(SH.BLOB_VS,SH.BLOB_FS), fruit:this.prog(SH.FRUIT_VS,SH.FRUIT_FS), half:this.prog(SH.HALF_VS,SH.HALF_FS),
      gum:this.prog(SH.GUM_VS,SH.GUM_FS), leaf:this.prog(SH.LEAF_VS,SH.LEAF_FS), solid:this.prog(SH.SOLID_VS,SH.LEAF_FS), part:this.prog(SH.PART_VS,SH.PART_FS), stamp:this.prog(SH.STAMP_VS,SH.STAMP_FS) };
    this.balls = new Float32Array(32); this.gust = [0,0,0,0]; this.flash = [0,0,0];
    this.quad = this.buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
    this.vQuad = this.vao([[0,2,this.quad,0,0]]);
    this.noiseTex(); this.cloudTex(); this.shadeTarget(); this.sandTarget();
    this.dirBuf = this.buf(DIR); this.triBuf = this.buf(TRI, gl.ELEMENT_ARRAY_BUFFER);
    this.gumMeshes(); this.partInit(); this.halfIndex();
    this.shake = 0; this.dolly = 0;
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s.trim()); gl.compileShader(o); gl.attachShader(p, o); return o; };
    const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(a)||'') + (gl.getShaderInfoLog(b)||'') + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i), k = f.name.replace('[0]', ''); u[k] = { l: gl.getUniformLocation(p, f.name), t: f.type }; }
    return { p, u };
  }
  use(P, vals) { this.gl.useProgram(P.p); this.cur = P; if (this.frame) this.set(this.frame); if (vals) this.set(vals); }
  set(o) { const gl = this.gl, U = this.cur.u; for (const k in o) { const u = U[k]; if (!u) continue; const v = o[k];
    switch (u.t) { case gl.FLOAT: gl.uniform1f(u.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break; default: gl.uniform1i(u.l, v); } } }
  buf(d, t, u) { const gl = this.gl, b = gl.createBuffer(); t = t || gl.ARRAY_BUFFER; if (t === gl.ELEMENT_ARRAY_BUFFER) gl.bindVertexArray(null); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; }
  /* [場所, 要素数, バッファ, ストライド, オフセット, インスタンス] */
  vao(at, idx) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [l, n, b, s, o, d] of at) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, s, o); if (d) gl.vertexAttribDivisor(l, 1); } if (idx) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bindVertexArray(null); return v; }
  tex(w, h, data, rep) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const r = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); return t; }
  noiseTex() {
    const W = 256, d = new Uint8Array(W*W*4); let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let c = 0; c < 2; c++) { const acc = new Float32Array(W*W);
      for (const [g, a] of c ? [[32,.5],[64,.3],[128,.2]] : [[8,.5],[16,.27],[32,.15],[64,.08]]) { const L = new Float32Array(g*g).map(rnd), st = W/g; for (let y = 0; y < W; y++) { let fy = y/st, y0 = fy|0; fy -= y0; fy = fy*fy*(3-2*fy); const y1 = (y0+1)%g; for (let x = 0; x < W; x++) { let fx = x/st, x0 = fx|0; fx -= x0; fx = fx*fx*(3-2*fx); const x1 = (x0+1)%g; acc[y*W+x] += a*((L[y0*g+x0]*(1-fx)+L[y0*g+x1]*fx)*(1-fy)+(L[y1*g+x0]*(1-fx)+L[y1*g+x1]*fx)*fy); } } }
      let lo = 9, hi = 0; for (const v of acc) { if (v<lo) lo = v; if (v>hi) hi = v; } for (let i = 0; i < W*W; i++) d[i*4+c] = 255*(acc[i]-lo)/(hi-lo); }
    for (let i = 0; i < W*W; i++) { d[i*4+2] = 255*rnd(); d[i*4+3] = 255*rnd(); }
    this.tNoise = this.tex(W, W, d, true); this.gl.generateMipmap(this.gl.TEXTURE_2D);
  }
  target(t) { const gl = this.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
  cloudTex() { const gl = this.gl, P = this.prog(SH.BG_VS, SH.CLOUD_FS); this.tCloud = this.tex(1024, 512, null, true); const f = this.target(this.tCloud); gl.viewport(0,0,1024,512); gl.disable(gl.DEPTH_TEST); this.use(P); this.bind(0, this.tNoise); this.set({ uNoise: 0 }); gl.bindVertexArray(this.vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindTexture(gl.TEXTURE_2D, this.tCloud); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); }
  shadeTarget() { this.tShade = this.tex(512, 358, null); this.gl.generateMipmap(this.gl.TEXTURE_2D); this.fShade = this.target(this.tShade); this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null); }
  /* 砂の高さの絵（畑 20×14 を 1024×716 で持つ）。触った時だけ描き足すので、毎コマの負担はない */
  sandTarget() { const gl = this.gl; this.tDent = this.tex(1024, 716, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); this.fDent = this.target(this.tDent); gl.clearColor(.5,.5,.5,1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.jobs = []; }
  stamp(x, z, r, d) { if (this.jobs.length < 200) this.jobs.push([x, z, r, r, d, 0]); }
  groove(x, z, r, d) { if (this.jobs.length < 400) this.jobs.push([x, z, r, r, d, 2]); }
  smoothSand(z0, z1, a) { this.jobs.push([0, (z0+z1)/2, 11, (z1-z0)/2, a, 1]); }
  flushSand() { const J = this.jobs, gl = this.gl; if (!J.length) return; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fDent); gl.viewport(0,0,1024,716); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.use(this.P.stamp); this.bind(0, this.tNoise); this.set({ uNoise: 0 }); gl.bindVertexArray(this.vQuad); for (const j of J) { gl.blendEquation(j[5] === 2 ? gl.MIN : gl.FUNC_ADD); this.set({ uAt: j.slice(0,4), uD: [j[4], j[5]] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); J.length = 0; }
  /* 空のその点に雲があるか。最初に聞かれた時に、小さく縮めた絵を1度だけ読みもどす */
  cloudAt(u, h) { const gl = this.gl; if (!this.cloudA) { const f = gl.createFramebuffer(), d = this.cloudA = new Uint8Array(64*32*4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tCloud, 4); gl.readPixels(0, 0, 64, 32, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); }
    if (h < 0 || h >= 1) return 0; const x = Math.floor((u - Math.floor(u))*64) & 63, y = Math.min(31, h*32|0); return this.cloudA[(y*64 + x)*4 + 3] / 255; }
  bind(i, t) { this.gl.activeTexture(this.gl.TEXTURE0 + i); this.gl.bindTexture(this.gl.TEXTURE_2D, t); }

  /* ---- カメラ ---- */
  resize(w, h, dpr) { this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.W = w; this.H = h; this.asp = w / h; this.dpr = dpr; }
  camera(t) {
    const asp = this.asp, tv = Math.tan(17.2 * Math.PI / 180), back = Math.max(1, 1.30 / asp) * (1 - this.dolly), sh = this.shake;
    const look = [0, .72, -.30], dir = v3.norm([0, .468, .884]), dist = 14.9 * back;
    const j = [Math.sin(t*61)*sh, Math.sin(t*47+1)*sh, 0];
    const eye = v3.add(v3.add(look, v3.mul(dir, dist)), j), f = v3.mul(dir, -1), r = v3.norm(v3.cross(f, [0,1,0])), u = v3.cross(r, f), zn = 1, zf = 60;
    this.eye = eye; this.fw = f; this.rt = r; this.up = u; this.tv = tv; this.th = tv * asp;
    const a = 1 / this.th, b = 1 / tv, c = -(zf+zn)/(zf-zn), d = -2*zf*zn/(zf-zn), e = [-v3.dot(r,eye), -v3.dot(u,eye), v3.dot(f,eye)];
    this.VP = new Float32Array([r[0]*a, u[0]*b, -f[0]*c, f[0], r[1]*a, u[1]*b, -f[1]*c, f[1], r[2]*a, u[2]*b, -f[2]*c, f[2], e[0]*a, e[1]*b, e[2]*c+d, -e[2]]);
  }
  ray(px, py) { const x = (px/this.W*2-1)*this.th, y = (1-py/this.H*2)*this.tv; return v3.norm(v3.add(this.fw, v3.add(v3.mul(this.rt, x), v3.mul(this.up, y)))); }
  project(p) { const q = v3.sub(p, this.eye), z = v3.dot(q, this.fw); return [(v3.dot(q, this.rt)/(z*this.th)*.5+.5)*this.W, (.5-v3.dot(q, this.up)/(z*this.tv)*.5)*this.H, z]; }
  /* 画面の点 (0..1) と奥行きから、ワールドの点 */
  unproject(u, v, z) { return v3.add(this.eye, v3.add(v3.mul(this.fw, z), v3.add(v3.mul(this.rt, (u*2-1)*this.th*z), v3.mul(this.up, (1-v*2)*this.tv*z)))); }

  /* ---- 実 ---- */
  fruitMesh() { const gl = this.gl, p = this.buf(N*12, 0, gl.DYNAMIC_DRAW), n = this.buf(N*12, 0, gl.DYNAMIC_DRAW); return { p, n, vao: this.vao([[0,3,p,0,0],[1,3,n,0,0],[2,3,this.dirBuf,0,0]], this.triBuf) }; }
  upload(m, s) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.bufferData(gl.ARRAY_BUFFER, s.x, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.bufferData(gl.ARRAY_BUFFER, s.nor, gl.DYNAMIC_DRAW); }
  /* ---- 割れた半分：断面の輪郭は、触って作った形そのもの ---- */
  halfIndex() {
    const A = this.HA = 72, B = this.HB = 13, C = this.HC = 10, idx = []; let o = 0;
    for (const n of [B, C]) { for (let j = 0; j < n; j++) for (let i = 0; i < A; i++) { const a = o+j*(A+1)+i, b = a+A+1; idx.push(a,b,a+1,a+1,b,b+1); } o += (A+1)*(n+1); }
    this.halfN = idx.length; this.halfIdx = this.buf(new Uint16Array(idx), this.gl.ELEMENT_ARRAY_BUFFER); this.halfV = o;
  }
  sample(src, dx, dy, dz, out) { // 方向に対応する表面の値を、近くの頂点からなめらかに取る
    const i = nearest(dx,dy,dz); let w = 0, a = 0, b = 0, c = 0;
    for (let k = -1; k < 6; k++) { const j = (k < 0 ? i : NB[i*6+k])*3, e = 1 - (DIR[j]*dx + DIR[j+1]*dy + DIR[j+2]*dz), g = Math.exp(-e * 420); w += g; a += src[j]*g; b += src[j+1]*g; c += src[j+2]*g; }
    out[0] = a/w; out[1] = b/w; out[2] = c/w; return out;
  }
  half(soft, side, seed) { // side=+1: 手前の半分（断面は奥向き） / -1: 奥の半分（断面はカメラ向き）
    const { HA:A, HB:B, HC:C } = this, d = new Float32Array(this.halfV*12), m = v3.mul(this.fw, -1), a = this.rt, b = v3.cross(m, a), cen = soft.m, t = [0,0,0]; let o = 0, lo = 9;
    const zz = i => { const k = i/A*11; return .055*(Math.abs((k%1)-.5)*4-1) + .03*Math.sin(i/A*6.283*3+seed); };
    const put = (p, n, dr, x, y, k) => { d[o++]=p[0]; d[o++]=p[1]; d[o++]=p[2]; d[o++]=n[0]; d[o++]=n[1]; d[o++]=n[2]; d[o++]=dr[0]; d[o++]=dr[1]; d[o++]=dr[2]; d[o++]=x; d[o++]=y; d[o++]=k; if (p[1]<lo) lo = p[1]; };
    /* 切り口は、カメラから見た輪郭に沿わせる。手前に引き出したつのも断面の形に入る */
    const flat = [], alp = []; for (let i = 0; i < A; i++) { const f = i/A*2*Math.PI, c = Math.cos(f), s = Math.sin(f), r = [a[0]*c+b[0]*s, a[1]*c+b[1]*s, a[2]*c+b[2]*s]; flat.push(r); let bd = -1, ba = 0;
      for (let k = -2; k <= 11; k++) { const al = k*.09, d = v3.add(v3.mul(r, Math.cos(al)), v3.mul(m, Math.sin(al))); this.sample(soft.x, d[0], d[1], d[2], t); const p = v3.sub(t, cen), z = v3.dot(p, m), w = Math.hypot(...v3.sub(p, v3.mul(m, z))) - Math.abs(al)*.02; if (w > bd) { bd = w; ba = al; } } alp.push(ba); }
    for (let n = 0; n < 5; n++) { const o = alp.slice(); for (let i = 0; i < A; i++) alp[i] = (o[(i+A-1)%A] + 2*o[i] + o[(i+1)%A])/4; }
    const at = (i, al) => v3.norm(v3.add(v3.mul(flat[i%A], Math.cos(al)), v3.mul(m, Math.sin(al))));
    const rim = [], rimP = []; let off = 0; for (let i = 0; i <= A; i++) { const r = at(i, alp[i%A] + zz(i%A)); rim.push(r); this.sample(soft.x, r[0],r[1],r[2], t); rimP.push(v3.sub(t, cen)); if (i < A) off += v3.dot(rimP[i], m)/A; }
    /* ふちが途中で逆もどりすると、断面が折れて破片に見える。角度がいつも前へ進むように、足りない所だけをならす */
    { const st = 6.2832/A, th = [], rr = []; let pv = 0; for (let i = 0; i < A; i++) { const x = v3.dot(rimP[i], a), y = v3.dot(rimP[i], b); let h = Math.atan2(y, x); if (i) h -= 6.2832*Math.round((h - pv - st)/6.2832); th.push(pv = h); rr.push(Math.hypot(x, y)); }
      for (let n = 0, bad = 1; n < 60 && bad; n++) { bad = 0; for (let i = 0; i < A; i++) { const j = (i+1)%A, up = i === A-1 ? 6.2832 : 0, e = st*.2 - (th[j] + up - th[i]); if (e > 1e-5) { bad = 1; th[i] -= e*.5; th[j] += e*.5; } } }
      for (let i = 0; i < A; i++) { const z = v3.dot(rimP[i], m), c = Math.cos(th[i])*rr[i], s = Math.sin(th[i])*rr[i]; rimP[i] = [a[0]*c + b[0]*s + m[0]*z, a[1]*c + b[1]*s + m[1]*z, a[2]*c + b[2]*s + m[2]*z]; } rimP[A] = rimP[0]; }
    const mid = v3.mul(m, off);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const u = j/B, al = alp[i%A] + zz(i%A), dr = j ? at(i, al + (side*1.5708 - al)*u) : rim[i]; let p; if (j) { this.sample(soft.x, dr[0],dr[1],dr[2], t); p = v3.sub(t, cen); } else p = rimP[i]; const n = v3.norm(this.sample(soft.nor, dr[0],dr[1],dr[2], t).slice()); put(p, n, dr, 0, 0, 0); }
    const cn = v3.mul(m, -side);
    for (let j = 0; j <= C; j++) for (let i = 0; i <= A; i++) { const s = 1 - j/C, f = i/A*2*Math.PI, p = v3.mix(mid, rimP[i], s); const nx = v3.norm(v3.add(cn, v3.mul(v3.norm(rimP[i]), s > .99 ? .45 : 0))); put(p, nx, rim[i], Math.cos(f)*s, Math.sin(f)*s, 1); }
    const bf = this.buf(d), v = this.vao([[0,3,bf,48,0],[1,3,bf,48,12],[2,3,bf,48,24],[3,3,bf,48,36]], this.halfIdx);
    return { vao: v, bf, lo };
  }
  free(h) { this.gl.deleteBuffer(h.bf); this.gl.deleteVertexArray(h.vao); }

  /* ---- グミの形：球を押し出しの輪郭に沿わせてふくらませる ---- */
  gumMeshes() {
    const I = icosphere(6), n = I.n, D = I.dir, gl = this.gl; this.gumCap = 320; this.gum = [];
    const shapes = [ // 0まる 1ほし 2ハート 3しずく粒
      d => [d[0]*.92, d[1]*.92, d[2]*.92],
      d => { const f = Math.atan2(d[1], d[0]), r = Math.hypot(d[0], d[1]), k = .80 + .36*Math.pow(.5+.5*Math.cos(5*(f-1.5708)), 1.5), e = Math.pow(r, .62); return [d[0]/(r||1)*e*k*1.08, d[1]/(r||1)*e*k*1.08, d[2]*.52]; },
      d => { const r = Math.hypot(d[0], d[1]) || 1e-6, e = Math.pow(r, .62), t = Math.atan2(d[0], d[1]), s = Math.sin(t), hx = 16*s*s*s, hy = 13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t); return [hx/15.5*e, (hy+2)/15*e, d[2]*.56]; } ];
    for (const f of shapes) {
      const p = new Float32Array(n*3), nr = new Float32Array(n*3); for (let i = 0; i < n; i++) p.set(f([D[i*3], D[i*3+1], D[i*3+2]]), i*3);
      for (let i = 0; i < I.tri.length; i += 3) { const [a,b,c] = [0,1,2].map(k => { const q = I.tri[i+k]*3; return [p[q],p[q+1],p[q+2]]; }), g = v3.cross(v3.sub(b,a), v3.sub(c,a)); for (let k = 0; k < 3; k++) { const q = I.tri[i+k]*3; nr[q]+=g[0]; nr[q+1]+=g[1]; nr[q+2]+=g[2]; } }
      for (let i = 0; i < n; i++) nr.set(v3.norm([nr[i*3],nr[i*3+1],nr[i*3+2]]), i*3);
      const data = new Float32Array(this.gumCap*12), ib = this.buf(data, 0, gl.DYNAMIC_DRAW), pb = this.buf(p), nb = this.buf(nr), ix = this.buf(I.tri, gl.ELEMENT_ARRAY_BUFFER);
      this.gum.push({ data, ib, n: 0, tri: I.tri.length, vao: this.vao([[0,3,pb,0,0],[2,3,nb,0,0],[1,4,ib,48,0,1],[3,4,ib,48,16,1],[4,4,ib,48,32,1]], ix), blob: this.vao([[0,2,this.quad,0,0],[1,4,ib,48,0,1],[3,4,ib,48,16,1]]) });
    }
  }
  partInit() { const gl = this.gl; this.pCap = 700; this.pData = new Float32Array(this.pCap*12); this.pBuf = this.buf(this.pData, 0, gl.DYNAMIC_DRAW); this.pVao = this.vao([[0,2,this.quad,0,0],[1,4,this.pBuf,48,0,1],[3,4,this.pBuf,48,16,1],[4,4,this.pBuf,48,32,1]]); }

  /* ---- 葉とつる ---- */
  plants(slots) {
    const P = [], I = []; let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, vert = (p, n, c, b, k) => { P.push(...p, ...n, ...c, 1, ...b, k); return P.length/14 - 1; };
    const G = [lin('#2f8f3a'), lin('#49a83f'), lin('#6cc04a'), lin('#8fd05a')];
    const tube = (pts, r0, r1, c) => { let prev = -1; pts.forEach((p, i) => { const q = pts[Math.min(i+1, pts.length-1)], o = pts[Math.max(i-1, 0)], t = v3.norm(v3.sub(q, o)), a = v3.norm(v3.cross(t, [0,1,.01])), b = v3.cross(a, t), r = r0+(r1-r0)*i/(pts.length-1), base = P.length/14; for (let k = 0; k <= 6; k++) { const f = k/6*6.2832, n = v3.add(v3.mul(a, Math.cos(f)), v3.mul(b, Math.sin(f))); vert(v3.add(p, v3.mul(n, r)), n, c, p, .12); } if (prev >= 0) for (let k = 0; k < 6; k++) I.push(prev+k, base+k, prev+k+1, prev+k+1, base+k, base+k+1); prev = base; }); };
    const leaf = (o, ang, len, up, c) => { // すいかの葉：深く丸い切れ込み
      this.leaves.push([o[0] + Math.cos(ang)*len*.5, o[2] + Math.sin(ang)*len*.5, len*.42]); const U = 15, V = 6, base = P.length/14, ca = Math.cos(ang), sa = Math.sin(ang), h = [], tw = rnd()*.5-.25;
      for (let i = 0; i <= U; i++) { const u = i/U, w = len*.44*Math.pow(Math.sin(Math.PI*Math.min(1, u*.93+.07)), .75)*(.52+.48*Math.abs(Math.sin(u*Math.PI*3.05+.25))); for (let j = 0; j <= V; j++) { const v = j/V*2-1, x = u*len - Math.abs(v)*w*.30, z = v*w, y = up*Math.sin(u*2.2)*len*.55 - Math.pow(u,2)*len*.30*up + Math.abs(v)*w*.35 - v*v*w*.42 + v*w*tw; h.push([x, y, z]); } }
      h.forEach((q, n) => { const i = n/(V+1)|0, j = n%(V+1), a = h[Math.min(U,i+1)*(V+1)+j], b = h[Math.max(0,i-1)*(V+1)+j], e = h[i*(V+1)+Math.min(V,j+1)], f = h[i*(V+1)+Math.max(0,j-1)], nn = v3.norm(v3.cross(v3.sub(e,f), v3.sub(a,b))), R = p => [p[0]*ca-p[2]*sa, p[1], p[0]*sa+p[2]*ca], mid = Math.abs(j/V*2-1), cc = v3.mix(c, G[3], mid < .1 ? .75 : .18*mid + .25*(i/U)); const w = R(q); vert([o[0]+w[0], Math.max(.02, o[1]+w[1]), o[2]+w[2]], R(nn), cc, o, .35+.65*i/U); });
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = base+i*(V+1)+j, b = a+V+1; I.push(a,b,a+1,a+1,b,b+1); }
    };
    const vine = pts => { const c = []; for (let i = 0; i < pts.length-1; i++) for (let k = 0; k < 8; k++) { const t = k/8, p = [pts[Math.max(0,i-1)], pts[i], pts[i+1], pts[Math.min(pts.length-1,i+2)]]; c.push([0,1].map(d => .5*((2*p[1][d])+(-p[0][d]+p[2][d])*t+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*t*t+(-p[0][d]+3*p[1][d]-3*p[2][d]+p[3][d])*t*t*t))); } return c.map(([x,z], i) => [x, .07+.05*Math.sin(i*.9), z]); };
    const vs = [ [[-9.4,-2.9],[-6.6,-3.7],[-4.4,-3.1],[-2.9,-3.6],[-1.5,-3.1],[0,-3.7],[1.5,-3.1],[2.9,-3.6],[4.4,-3.1],[6.6,-3.7],[9.4,-2.9]], [[-3,-3.5],[-2.7,-1.9],[-3.4,.1],[-3.1,1.1]], [[0,-3.6],[-.1,-2],[.35,-.3],[0,1.2]], [[3,-3.5],[2.9,-1.9],[3.5,.1],[3.1,1.1]], [[-3.4,.1],[-5.1,.9],[-5.9,2.4],[-5.5,3.9]], [[3.5,.1],[5.2,.8],[5.9,2.3],[5.6,3.8]] ];
    this.leaves = []; vs.forEach((v, n) => { const c = vine(v); tube(c, n ? .055 : .075, n ? .035 : .06, G[1]); for (let i = 2; i < c.length; i += 3) { const p = c[i]; if (slots.some(q => Math.hypot(p[0]-q[0], (p[2]-q[1])) < .72) && rnd() < .6) continue; const sd = rnd() < .5 ? 1 : -1, l = .78+rnd()*.55, a = -Math.PI/2 + sd*(.5+rnd()*1.6) + (n ? 0 : rnd()*.5); leaf([p[0], .10+rnd()*.12, p[2]], a, l, .5+rnd()*.5, v3.mix(G[0], G[2], rnd())); if (rnd() < .5) leaf([p[0], .08, p[2]], a+sd*1.5, l*.75, .6, v3.mix(G[0], G[1], rnd())); } });
    const vb = this.buf(new Float32Array(P)), ib = this.buf(new Uint16Array(I), this.gl.ELEMENT_ARRAY_BUFFER);
    this.leafN = I.length; this.leafVao = this.vao([[0,3,vb,56,0],[1,3,vb,56,12],[2,4,vb,56,24],[3,4,vb,56,40]], ib);
  }
  solid(build) { const P = [], I = [], vert = (p, n, c, h) => { P.push(...p, ...n, ...c, h||0); return P.length/10-1; }; build(vert, I); const vb = this.buf(new Float32Array(P)), ib = this.buf(new Uint16Array(I), this.gl.ELEMENT_ARRAY_BUFFER); return { n: I.length, vb, ib, vao: this.vao([[0,3,vb,40,0],[1,3,vb,40,12],[2,4,vb,40,24]], ib) }; }
  tubeInto(vert, I, pts, r, c, h, sides) { sides = sides || 6; let prev = -1; pts.forEach((p, i) => { const q = pts[Math.min(i+1,pts.length-1)], o = pts[Math.max(i-1,0)], t = v3.norm(v3.sub(q,o)), a = v3.norm(v3.cross(t, [.02,.03,1])), b = v3.cross(a,t), rr = typeof r === 'function' ? r(i/(pts.length-1)) : r; let base = -1; for (let k = 0; k <= sides; k++) { const f = k/sides*6.2832, n = v3.add(v3.mul(a,Math.cos(f)), v3.mul(b,Math.sin(f))), id = vert(v3.add(p, v3.mul(n, rr)), n, c, h); if (base < 0) base = id; } if (prev >= 0) for (let k = 0; k < sides; k++) I.push(prev+k,base+k,prev+k+1,prev+k+1,base+k,base+k+1); prev = base; }); }
  sunflower() {
    const g = lin('#3f9b3a'), g2 = lin('#63b845'), y = lin('#ffc21a'), y2 = lin('#ff9a12'), br = lin('#7a4218'), bd = lin('#4d260c');
    return this.solid((vert, I) => {
      this.tubeInto(vert, I, Array.from({length:7},(_,i)=>[Math.sin(i*.6)*.03, i/6, -.03]), .035, g, 0);
      for (const s of [-1,1]) { const b = []; for (let i = 0; i <= 6; i++) { const u = i/6, w = .13*Math.sin(Math.PI*Math.min(1,u*.9+.1)); for (const k of [-1,0,1]) b.push(vert([s*(.02+u*.42), .38+s*.06+Math.sin(u*2.4)*.16+(k?.02:0), k*w], v3.norm([-s*.3,1,k*.4]), g2, 0)); } for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { const a = b[i*3+k], c = b[i*3+k+1], d = b[i*3+3+k], e = b[i*3+4+k]; I.push(a,d,c,c,d,e); } }
      for (let L = 0; L < 2; L++) for (let p = 0; p < 13; p++) { const f = (p+L*.5)/13*6.2832, c = Math.cos(f), s = Math.sin(f), ids = []; for (let i = 0; i <= 5; i++) { const u = i/5, r = .15+u*(.30-L*.03), w = .075*Math.sin(Math.PI*Math.min(1,u*.8+.2)), zz = .03-L*.03+Math.sin(u*2.6)*.06; for (const k of [-1,0,1]) ids.push(vert([c*r-s*w*k, 1+s*r+c*w*k, zz-(k?.018:0)], v3.norm([c*(u-.5)*.8-s*k*.5, s*(u-.5)*.8+c*k*.5, 1]), v3.mix(L ? y2 : y, y2, (1-u)*.6), 1)); } for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const a = ids[i*3+k], b = ids[i*3+k+1], d = ids[i*3+3+k], e = ids[i*3+4+k]; I.push(a,d,b,b,d,e); } }
      const R = 5, A = 18, st = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) { const u = j/R, f = i/A*6.2832, r = .19*Math.sin(u*1.57); st.push(vert([Math.cos(f)*r, 1+Math.sin(f)*r, .05+.07*Math.cos(u*1.57)], v3.norm([Math.cos(f)*u, Math.sin(f)*u, 1.1-u*.6]), (j+i)%2 && j ? br : bd, 1)); } for (let j = 0; j < R; j++) for (let i = 0; i < A; i++) { const a = st[j*(A+1)+i], b = st[(j+1)*(A+1)+i]; I.push(a,b,a+1,a+1,b,b+1); }
    });
  }
  /* 種から咲く小さな花。花びらだけ、その実の色に染まる（頂点の w=2 が花びら） */
  flower() { const g = lin('#4f9f3c'), g2 = lin('#79bf4c'), y = lin('#ffd24a'), o = lin('#f2a81e'); return this.solid((vert, I) => {
    this.tubeInto(vert, I, Array.from({length:6},(_,i)=>[Math.sin(i*.7)*.035, i/5, -.02]), .034, g, 0, 5);
    for (const s of [-1,1,.2]) { const b = []; for (let i = 0; i <= 6; i++) { const u = i/6, w = .15*Math.sin(Math.PI*Math.min(1,u*.9+.1)); for (const k of [-1,0,1]) b.push(vert([s*(.02+u*.40), .10+Math.sin(u*2.3)*.18+(k?.03:0), k*w+(s===.2?u*.3:0)], v3.norm([-s*.3,1,k*.4]), v3.mix(g, g2, u), 0)); } for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { const a = b[i*3+k], c = b[i*3+k+1], d = b[i*3+3+k], e = b[i*3+4+k]; I.push(a,d,c,c,d,e); } }
    for (let p = 0; p < 5; p++) { const f = p/5*6.2832+.3, c = Math.cos(f), s = Math.sin(f), ids = []; for (let i = 0; i <= 6; i++) { const u = i/6, r = .05+u*.33, w = .165*Math.sin(Math.PI*Math.min(1,u*.80+.12)), z = .02+Math.sin(u*2.2)*.10; for (const k of [-1,-.5,0,.5,1]) { const l = .80+.26*u-(k?0:.10); ids.push(vert([c*r-s*w*k, 1+s*r+c*w*k, z+Math.abs(k)*.035], v3.norm([c*(.35-u*.9)-s*k*.5, s*(.35-u*.9)+c*k*.5, 1]), [l,l,l], 2)); } } for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const a = ids[i*5+k], b = ids[i*5+k+1], d = ids[i*5+5+k], e = ids[i*5+6+k]; I.push(a,d,b,b,d,e); } }
    const st = [], R = 4, N = 12; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const u = j/R, f = i/N*6.2832, r = .10*Math.sin(u*1.57); st.push(vert([Math.cos(f)*r, 1+Math.sin(f)*r, .05+.08*Math.cos(u*1.57)], v3.norm([Math.cos(f)*u, Math.sin(f)*u, 1.1-u*.6]), u > .6 ? o : y, 1)); } for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = st[j*(N+1)+i], b = st[(j+1)*(N+1)+i]; I.push(a,b,a+1,a+1,b,b+1); } }); }
  stalk() { const g = lin('#4f9a35'), g2 = lin('#7fc24d'); return this.solid((vert, I) => { this.tubeInto(vert, I, Array.from({length:12},(_,i)=>{const u=i/11;return [Math.sin(u*2.2)*.10, -.05+u*.34, -Math.sin(u*1.8)*.07];}), u=>.085*(1-u)*(1-u)+.032, g, 0, 7);
    this.tubeInto(vert, I, Array.from({length:26},(_,i)=>{const u=i/25,a=u*11;return [.06+u*.34+Math.cos(a)*.055*u, .12+u*.10+Math.sin(a)*.075*u, .04+u*.10];}), u=>.014*(1.1-u*.6), g2, 0, 5); }); }
  rope(pts) { const c = lin('#f2dcae'), c2 = lin('#d9b878'); if (this.ropeM) { this.gl.deleteBuffer(this.ropeM.vb); this.gl.deleteBuffer(this.ropeM.ib); this.gl.deleteVertexArray(this.ropeM.vao); } this.ropeM = this.solid((vert, I) => this.tubeInto((p, n, _c, h) => vert(p, n, (Math.floor(p[0]*9 + p[1]*7) & 1) ? c : c2, h), I, pts, .024, c, 0, 5)); }
}
root.GFX = { Gfx, v3, qmul, qaxis, trs, lin };
})(window);
