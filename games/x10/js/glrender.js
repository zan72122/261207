/* 布の描画（WebGL、使えない時は 2D で代用） */
(function () {
  'use strict';
  const G = window.G;

  const VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUV;
uniform vec2 uC; uniform float uF; uniform vec4 uView;
varying vec2 vUV; varying vec3 vN;
void main(){
  float k = uF / (uF - aPos.z);
  vec2 s = uC + (aPos.xy - uC) * k;
  gl_Position = vec4(s.x / uView.x * 2.0 - 1.0, 1.0 - (s.y + uView.z) / uView.y * 2.0, -aPos.z / 2500.0, 1.0);
  vUV = aUV; vN = aNor;
}`;

  const FS = `
precision mediump float;
uniform sampler2D uTex;
uniform float uWet, uFlash, uSun, uSat, uExpo, uGlow, uDry;
uniform vec3 uL, uSkyC, uGndC, uSunC, uTint;
varying vec2 vUV; varying vec3 vN;
void main(){
  vec4 t = texture2D(uTex, vUV);
  float a = smoothstep(0.32, 0.68, t.a);
  if (a < 0.02) discard;
  vec3 base = t.rgb;
  vec3 N = normalize(vN);
  if (N.z < 0.0) N = -N;
  float wet = clamp(uWet * (0.2 + 1.15 * vUV.y), 0.0, 1.0);
  // 濡れた布の縦じわ（重さで垂れる）
  float ph = vUV.x * 46.0 + sin(vUV.y * 7.0 + vUV.x * 11.0) * 2.2 + sin(vUV.x * 17.0) * 1.3;
  float fold = sin(ph) * (0.18 + 0.5 * vUV.y) * (0.25 + 0.75 * uWet) * (1.0 - 0.75 * uDry);
  N = normalize(N + vec3(fold * 0.55, 0.0, 0.0));
  vec3 wetC = pow(base, vec3(1.6)) * 0.8;
  vec3 alb = mix(base, wetC, wet);
  alb = mix(alb, min(alb * 1.06 + 0.02, vec3(1.0)), uDry);
  float up = clamp(-N.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 amb = mix(uGndC, uSkyC, up);
  float ndl = dot(N, uL);
  float diff = max(ndl, 0.0);
  float trans = max(-ndl, 0.0) * (0.55 - 0.3 * wet);
  float face = 0.66 + 0.34 * N.z;
  vec3 col = alb * (amb * face + uSunC * uSun * (diff * 0.9 + trans * (0.45 + 0.55 * alb)));
  vec3 H = normalize(uL + vec3(0.0, 0.0, 1.0));
  float sp = pow(max(dot(N, H), 0.0), 26.0) * wet * (0.10 + 0.30 * uSun);
  col += vec3(sp);
  col += uFlash * vec3(1.0, 0.97, 0.86);
  col += uGlow * alb * 0.22;
  col *= uTint;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, uSat) * uExpo;
  gl_FragColor = vec4(col * a, a);
}`;

  const SVS = `
attribute vec3 aPos; attribute vec2 aUV;
uniform vec2 uC; uniform vec4 uView; uniform vec4 uSh;
varying vec2 vUV; varying float vY;
void main(){
  float h = max(uSh.x - aPos.y, 0.0);
  float xs = aPos.x + h * uSh.y;
  float zs = aPos.z + h * uSh.z;
  float sy = uSh.x + 28.0 + zs * uSh.w;
  float sx = uC.x + (xs - uC.x) * (1.0 + zs / 2400.0);
  gl_Position = vec4(sx / uView.x * 2.0 - 1.0, 1.0 - (sy + uView.z) / uView.y * 2.0, 0.0, 1.0);
  vUV = aUV; vY = sy;
}`;

  const SFS = `
precision mediump float;
uniform sampler2D uTex; uniform vec4 uShC; uniform float uFloor;
varying vec2 vUV; varying float vY;
void main(){
  vec4 t = texture2D(uTex, vUV);
  if (t.a < 0.5 || vY < uFloor) discard;
  gl_FragColor = vec4(uShC.rgb * uShC.a, uShC.a);
}`;

  let gl = null, ctx2d = null, prog = null, sprog = null;
  let loc = {}, sloc = {};
  let canvas = null;
  let view = { W: 1600, H: 1000, oy: 0, pxW: 1, pxH: 1 };
  let anisoExt = null;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  function link(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    return p;
  }

  function init(cv) {
    canvas = cv;
    const qs = location.search || '';
    if (qs.indexOf('nogl') < 0) {
      try {
        gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true, depth: true }) ||
          cv.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true });
      } catch (e) { gl = null; }
    }
    if (gl) {
      prog = link(VS, FS);
      sprog = link(SVS, SFS);
      if (!prog || !sprog) gl = null;
    }
    if (!gl) {
      ctx2d = cv.getContext('2d');
      return false;
    }
    for (const n of ['aPos', 'aNor', 'aUV']) loc[n] = gl.getAttribLocation(prog, n);
    for (const n of ['uC', 'uF', 'uView', 'uTex', 'uWet', 'uFlash', 'uSun', 'uSat', 'uExpo', 'uGlow', 'uDry', 'uL', 'uSkyC', 'uGndC', 'uSunC', 'uTint']) loc[n] = gl.getUniformLocation(prog, n);
    for (const n of ['aPos', 'aUV']) sloc[n] = gl.getAttribLocation(sprog, n);
    for (const n of ['uC', 'uView', 'uSh', 'uTex', 'uShC', 'uFloor']) sloc[n] = gl.getUniformLocation(sprog, n);
    anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }, false);
    cv.addEventListener('webglcontextrestored', () => { G.GLR.needsRebuild = true; }, false);
    return true;
  }

  function resize(pxW, pxH, W, H, oy) {
    canvas.width = pxW; canvas.height = pxH;
    view = { W, H, oy, pxW, pxH };
    if (gl) gl.viewport(0, 0, pxW, pxH);
  }

  const texCache = new Map();
  function texFor(t) {
    if (texCache.has(t)) return texCache.get(t);
    const tx = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisoExt) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    texCache.set(t, tx);
    return tx;
  }

  function setup(items) {
    if (!gl) return;
    for (const it of items) {
      if (it.gl) continue;
      const b = {};
      b.pos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b.pos);
      gl.bufferData(gl.ARRAY_BUFFER, it.pos.byteLength, gl.DYNAMIC_DRAW);
      b.nor = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b.nor);
      gl.bufferData(gl.ARRAY_BUFFER, it.nor.byteLength, gl.DYNAMIC_DRAW);
      b.uv = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b.uv);
      gl.bufferData(gl.ARRAY_BUFFER, it.uv, gl.STATIC_DRAW);
      b.idx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, it.idx, gl.STATIC_DRAW);
      b.count = it.idx.length;
      b.tex = texFor(it.tex);
      it.gl = b;
    }
  }

  function render(items, Lt) {
    if (!gl) { render2d(items, Lt); return; }
    if (gl.isContextLost()) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    for (const it of items) {
      gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.pos);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, it.pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.nor);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, it.nor);
    }

    // 影（床）
    if (Lt.shadowA > 0.004) {
      gl.useProgram(sprog);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.uniform2f(sloc.uC, G.proj.cx, G.proj.cy);
      gl.uniform4f(sloc.uView, view.W, view.H, view.oy, 0);
      gl.uniform4f(sloc.uSh, Lt.floorY, Lt.shX, Lt.shZ, 0.62);
      gl.uniform4f(sloc.uShC, 0.13, 0.16, 0.24, Lt.shadowA);
      gl.uniform1f(sloc.uFloor, Lt.floorTop);
      gl.uniform1i(sloc.uTex, 0);
      gl.activeTexture(gl.TEXTURE0);
      for (const it of items) {
        gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.pos);
        gl.enableVertexAttribArray(sloc.aPos);
        gl.vertexAttribPointer(sloc.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.uv);
        gl.enableVertexAttribArray(sloc.aUV);
        gl.vertexAttribPointer(sloc.aUV, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, it.gl.tex);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.gl.idx);
        gl.drawElements(gl.TRIANGLES, it.gl.count, gl.UNSIGNED_SHORT, 0);
      }
      gl.disable(gl.STENCIL_TEST);
    }

    // 布
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.uniform2f(loc.uC, G.proj.cx, G.proj.cy);
    gl.uniform1f(loc.uF, G.proj.f);
    gl.uniform4f(loc.uView, view.W, view.H, view.oy, 0);
    gl.uniform1i(loc.uTex, 0);
    gl.uniform1f(loc.uSun, Lt.sun);
    gl.uniform1f(loc.uSat, Lt.sat);
    gl.uniform1f(loc.uExpo, Lt.expo);
    gl.uniform3fv(loc.uL, Lt.L);
    gl.uniform3fv(loc.uSkyC, Lt.sky);
    gl.uniform3fv(loc.uGndC, Lt.gnd);
    gl.uniform3fv(loc.uSunC, Lt.sunC);
    gl.uniform3fv(loc.uTint, Lt.tint);
    gl.activeTexture(gl.TEXTURE0);
    const order = items.slice().sort((a, b) => a.depth - b.depth);
    for (const it of order) {
      gl.uniform1f(loc.uWet, it.wet);
      gl.uniform1f(loc.uFlash, it.flash);
      gl.uniform1f(loc.uGlow, it.glow);
      gl.uniform1f(loc.uDry, it.dry ? 1 : 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.pos);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.nor);
      gl.enableVertexAttribArray(loc.aNor);
      gl.vertexAttribPointer(loc.aNor, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.gl.uv);
      gl.enableVertexAttribArray(loc.aUV);
      gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, it.gl.tex);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.gl.idx);
      gl.drawElements(gl.TRIANGLES, it.gl.count, gl.UNSIGNED_SHORT, 0);
    }
  }

  // ---- 2D 代用描画 ----
  const pa = { x: 0, y: 0 }, pb = { x: 0, y: 0 }, pc = { x: 0, y: 0 };
  function render2d(items, Lt) {
    const c = ctx2d;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, view.pxW, view.pxH);
    const k = view.pxH / view.H;
    c.setTransform(k, 0, 0, k, 0, view.oy * k);
    const order = items.slice().sort((a, b) => a.depth - b.depth);
    for (const it of order) {
      const p = it.pos, nr = it.nor, idx = it.idx;
      const col = it.color;
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], d = idx[t + 2];
        // テクスチャの透明部分は描かない
        const u = (it.uv[a * 2] + it.uv[b * 2] + it.uv[d * 2]) / 3;
        const v = (it.uv[a * 2 + 1] + it.uv[b * 2 + 1] + it.uv[d * 2 + 1]) / 3;
        const tx = Math.min(it.tex.tw - 1, Math.floor(u * it.tex.tw)), ty = Math.min(it.tex.th - 1, Math.floor(v * it.tex.th));
        if (it.tex.alpha[ty * it.tex.tw + tx] < 128) continue;
        G.project(p[a * 3], p[a * 3 + 1], p[a * 3 + 2], pa);
        G.project(p[b * 3], p[b * 3 + 1], p[b * 3 + 2], pb);
        G.project(p[d * 3], p[d * 3 + 1], p[d * 3 + 2], pc);
        const nz = Math.abs(nr[a * 3 + 2] + nr[b * 3 + 2] + nr[d * 3 + 2]) / 3;
        const wet = G.clamp(it.wet * (0.2 + 1.15 * v), 0, 1);
        const sh = (0.62 + 0.38 * nz) * (1 - 0.4 * wet) * Lt.expo * (0.9 + 0.2 * Lt.sun) + it.flash * 0.5;
        c.fillStyle = G.rgb([Math.min(255, col[0] * sh), Math.min(255, col[1] * sh), Math.min(255, col[2] * sh)]);
        c.beginPath();
        c.moveTo(pa.x, pa.y); c.lineTo(pb.x, pb.y); c.lineTo(pc.x, pc.y);
        c.closePath();
        c.fill();
        c.strokeStyle = c.fillStyle; c.lineWidth = 0.8; c.stroke();
      }
    }
  }

  G.GLR = { init, resize, setup, render, get ok() { return !!gl; }, needsRebuild: false };
})();
