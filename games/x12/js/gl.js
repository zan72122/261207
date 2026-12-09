// WebGL：地面と水を描く
(function (G) {
  'use strict';

  const VS = `
attribute vec2 aPos;
uniform vec2 uScreen;
uniform vec3 uView;
varying vec2 vW;
void main(){
  vec2 px = (aPos * 0.5 + 0.5) * uScreen;
  px.y = uScreen.y - px.y;
  vW = (px - uView.xy) / uView.z;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const FS = `
precision highp float;
varying vec2 vW;
uniform sampler2D uGround, uA, uB, uNoise, uCaus;
uniform vec4 uGroundRect;
uniform vec2 uSim;
uniform vec2 uSimN;
uniform float uTime;
uniform float uSun;
uniform float uCloud;
uniform vec4 uTree;
uniform vec4 uTree2;
uniform float uGlow;

vec3 gnd(vec2 w){ return texture2D(uGround, (w - uGroundRect.xy) / uGroundRect.zw).rgb; }

void main(){
  vec2 w = vW;
  vec2 su = w / uSim;
  float inside = step(0.0, su.x) * step(su.x, 1.0) * step(0.0, su.y) * step(su.y, 1.0);
  vec2 cu = 1.0 / uSimN;
  vec4 A = texture2D(uA, su);
  float d = A.r * 2.0
    + texture2D(uA, su + vec2(cu.x * 0.7, 0.0)).r + texture2D(uA, su - vec2(cu.x * 0.7, 0.0)).r
    + texture2D(uA, su + vec2(0.0, cu.y * 0.7)).r + texture2D(uA, su - vec2(0.0, cu.y * 0.7)).r;
  float depth = d / 6.0 * 10.0 * inside;
  float wet = A.g * inside;
  float foam = A.b * inside;
  vec4 B = texture2D(uB, su);
  vec2 vel = (B.rg - 0.5) * 600.0 * inside;
  vec2 sg = (B.ba - 0.5) * 4.0 * inside;

  float en = texture2D(uNoise, w / 130.0).a + texture2D(uNoise, w / 47.0).a * 0.5 - 0.75;
  float water = smoothstep(0.10, 0.65, depth + en * 0.45);

  // 光と影：雲・木もれ日
  float light = uSun;
  float cl = texture2D(uNoise, w / 5200.0 + vec2(uTime * 0.0031, uTime * 0.0012)).a;
  light *= 1.0 - uCloud * smoothstep(0.52, 0.72, cl) * 0.38;
  float tr = 1.0 - smoothstep(uTree.z * 0.35, uTree.z, distance(w, uTree.xy));
  float tr2 = 1.0 - smoothstep(uTree2.z * 0.35, uTree2.z, distance(w, uTree2.xy));
  vec2 sway = vec2(sin(uTime * 0.7) * 3.0 + sin(uTime * 1.9) * 1.2, cos(uTime * 0.55) * 2.0);
  float lf = texture2D(uNoise, (w + sway) / 260.0).a * 0.6 + texture2D(uNoise, (w + sway * 1.6) / 110.0 + 0.3).a * 0.4;
  float dap = smoothstep(0.50, 0.58, lf);
  light *= 1.0 - max(tr * uTree.w, tr2 * uTree2.w) * (1.0 - dap) * 0.42;

  // 流れる水面の法線（フローマップ）
  float spd = length(vel);
  float ph = uTime * 0.8;
  float t0 = fract(ph), t1 = fract(ph + 0.5);
  float bw = abs(1.0 - 2.0 * t0);
  vec2 fv = vel * 1.25 / 200.0;
  vec2 uvN = w / 200.0;
  vec3 n0 = texture2D(uNoise, uvN - fv * t0).xyz * 2.0 - 1.0;
  vec3 n1 = texture2D(uNoise, uvN - fv * t1 + vec2(0.37, 0.61)).xyz * 2.0 - 1.0;
  vec3 nf = mix(n0, n1, bw);
  vec2 fv2 = vel * 1.25 / 90.0;
  vec3 n2 = texture2D(uNoise, w / 90.0 - fv2 * t0 + vec2(0.11, 0.7)).xyz * 2.0 - 1.0;
  vec3 n3 = texture2D(uNoise, w / 90.0 - fv2 * t1 + vec2(0.81, 0.2)).xyz * 2.0 - 1.0;
  vec3 nf2 = mix(n2, n3, bw);
  vec3 nw = texture2D(uNoise, w / 420.0 + vec2(uTime * 0.012, uTime * 0.007)).xyz * 2.0 - 1.0;
  float rough = clamp(spd / 160.0, 0.0, 1.0);
  vec2 nxy = nf.xy * (0.08 + 0.15 * rough) + nf2.xy * (0.015 + 0.035 * rough) + nw.xy * 0.06 + sg * 0.6;
  float edge = water * (1.0 - water);
  vec3 N = normalize(vec3(nxy, 1.0));

  // 屈折
  vec2 roff = N.xy * min(depth, 7.0) * 3.2 * water;
  vec3 base = gnd(w + roff);

  // ぬれた土
  float wf = max(wet * 0.9, water);
  vec3 wc = base * mix(vec3(0.68, 0.65, 0.62), vec3(0.72, 0.69, 0.64), water);
  float lum = dot(wc, vec3(0.3, 0.59, 0.11));
  wc = mix(vec3(lum), wc, 1.25);
  base = mix(base, wc, wf);

  // 光の色
  vec3 shadowTint = vec3(0.66, 0.73, 0.90);
  vec3 lit = mix(shadowTint, vec3(1.0, 0.99, 0.96), clamp(light, 0.0, 1.2)) * (0.9 + 0.1 * light);

  // コースティクス（流れといっしょに動く）
  vec2 cuv = w / 160.0;
  float c1 = mix(texture2D(uCaus, cuv - vel * t0 * 1.25 / 160.0).r, texture2D(uCaus, cuv - vel * t1 * 1.25 / 160.0 + 0.5).r, bw);
  float c2 = texture2D(uCaus, cuv * 1.31 + vec2(-uTime * 0.017, uTime * 0.019)).r;
  float caus = mix(c1, min(c1, c2) * 1.6, 0.5);
  caus = pow(caus, 1.3) * 1.6;
  float cmask = water * smoothstep(0.4, 2.5, depth) * (1.0 - smoothstep(10.0, 20.0, depth)) * clamp((light - 0.4) * 1.8, 0.0, 1.0);

  vec3 col = base * lit;
  vec3 wcol = col * (1.0 - 0.22 * cmask) + caus * cmask * vec3(1.0, 0.96, 0.84) * 0.75;
  // 吸収と散乱（うすい青緑）
  wcol *= exp(-depth * vec3(0.050, 0.022, 0.017));
  wcol += vec3(0.02, 0.10, 0.15) * (1.0 - exp(-depth * 0.22)) * lit;
  // 空の映り込み
  vec3 V = normalize(vec3(0.0, 0.55, 0.84));
  vec3 R = reflect(-V, N);
  vec3 sky = mix(vec3(0.82, 0.89, 0.95), vec3(0.50, 0.68, 0.92), clamp(R.z, 0.0, 1.0));
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  wcol = mix(wcol, sky * (0.75 + 0.25 * light), clamp(0.08 + F * 1.6, 0.0, 0.38) * smoothstep(0.2, 1.5, depth));
  // 日のきらめき
  vec3 Hh = normalize(vec3(-0.08, -0.15, 1.0));
  float nh = max(dot(N, Hh), 0.0);
  float sp = pow(nh, 700.0) * 1.8 + pow(nh, 60.0) * 0.05;
  wcol += vec3(1.0, 0.97, 0.9) * sp * light * light;
  // 泡
  vec2 fuv = w / 60.0;
  float fn = mix(texture2D(uNoise, fuv - vel * t0 * 1.25 / 60.0).a, texture2D(uNoise, fuv - vel * t1 * 1.25 / 60.0 + 0.5).a, bw);
  float fm = clamp(foam * 1.2, 0.0, 1.0);
  float fmask = smoothstep(0.66 - fm * 0.3, 0.86 - fm * 0.25, fn) * fm;
  wcol = mix(wcol, vec3(0.94, 0.96, 0.97) * lit, fmask * 0.8);
  // 水ぎわの光るふち
  wcol += vec3(0.9, 0.95, 1.0) * edge * 0.28 * light;

  vec3 outc = mix(col, wcol, water);
  // 仕上げの光
  outc *= 1.0 + uGlow * 0.08;
  outc = mix(outc, outc * vec3(1.03, 1.0, 0.95), uGlow * 0.5);
  gl_FragColor = vec4(outc, 1.0);
}`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  // タイル可能なノイズ（法線＋高さ）
  function makeNoise(size) {
    const P = 8;
    const h = new Float32Array(size * size);
    const lat = (i, j, p, seed) => G.Layout.hash2(((i % p) + p) % p, ((j % p) + p) % p, seed);
    const vn = (x, y, p, seed) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = lat(xi, yi, p, seed), b = lat(xi + 1, yi, p, seed), c = lat(xi, yi + 1, p, seed), d = lat(xi + 1, yi + 1, p, seed);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      let s = 0, amp = 0.5, n = 0, p = P;
      for (let o = 0; o < 4; o++) {
        s += amp * vn(i / size * p, j / size * p, p, 3 + o);
        n += amp; amp *= 0.5; p *= 2;
      }
      h[j * size + i] = s / n;
    }
    const data = new Uint8Array(size * size * 4);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const g = (a, b) => h[(((b % size) + size) % size) * size + (((a % size) + size) % size)];
      const dx = (g(i + 1, j) - g(i - 1, j)) * 6;
      const dy = (g(i, j + 1) - g(i, j - 1)) * 6;
      const l = Math.hypot(dx, dy, 1);
      const k = (j * size + i) * 4;
      data[k] = (-dx / l * 0.5 + 0.5) * 255;
      data[k + 1] = (-dy / l * 0.5 + 0.5) * 255;
      data[k + 2] = (1 / l * 0.5 + 0.5) * 255;
      data[k + 3] = Math.max(0, Math.min(255, (h[j * size + i] - 0.5) * 2.2 * 255 + 128));
    }
    return data;
  }

  // タイル可能なコースティクス（光線の集まり）
  function makeCaustic(size) {
    const h = new Float32Array(size * size);
    const waves = [];
    for (let i = 0; i < 9; i++) {
      const a = G.Layout.hash2(i, 1, 9) * Math.PI * 2;
      const f = 2 + Math.floor(G.Layout.hash2(i, 2, 9) * 5);
      waves.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), G.Layout.hash2(i, 3, 9) * 6.28, 1 / (1 + f * 0.3)]);
    }
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      let s = 0;
      for (const w of waves) s += Math.sin((w[0] * i + w[1] * j) / size * Math.PI * 2 + w[2]) * w[3];
      h[j * size + i] = s;
    }
    const acc = new Float32Array(size * size);
    const sub = 3, k = size * 0.9;
    for (let j = 0; j < size * sub; j++) for (let i = 0; i < size * sub; i++) {
      const x = i / sub, y = j / sub;
      const xi = Math.floor(x), yi = Math.floor(y);
      const g = (a, b) => h[(((b % size) + size) % size) * size + (((a % size) + size) % size)];
      const gx = (g(xi + 1, yi) - g(xi - 1, yi)) * 0.5, gy = (g(xi, yi + 1) - g(xi, yi - 1)) * 0.5;
      const tx = x + gx * k / size * 2.2, ty = y + gy * k / size * 2.2;
      const ii = ((Math.round(tx) % size) + size) % size, jj = ((Math.round(ty) % size) + size) % size;
      acc[jj * size + ii] += 1;
    }
    // ぼかし
    const b = new Float32Array(size * size);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      let s = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        s += acc[(((j + dj) % size + size) % size) * size + (((i + di) % size + size) % size)] * (di === 0 && dj === 0 ? 4 : (di === 0 || dj === 0) ? 2 : 1);
      }
      b[j * size + i] = s / 16;
    }
    let mx = 0, mean = 0;
    for (let i = 0; i < b.length; i++) { mx = Math.max(mx, b[i]); mean += b[i]; }
    mean /= b.length;
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < b.length; i++) {
      const v = Math.max(0, Math.min(1, (b[i] / mean - 0.6) / 2.4));
      const c = Math.pow(v, 1.2) * 255;
      data[i * 4] = c; data[i * 4 + 1] = c; data[i * 4 + 2] = c; data[i * 4 + 3] = 255;
    }
    return data;
  }

  function GLView(canvas) {
    const opts = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'default' };
    const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) throw new Error('no webgl');
    this.gl = gl;
    this.canvas = canvas;
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    for (const n of ['uScreen', 'uView', 'uGround', 'uA', 'uB', 'uNoise', 'uCaus', 'uGroundRect', 'uSim', 'uSimN', 'uTime', 'uSun', 'uCloud', 'uTree', 'uTree2', 'uGlow']) {
      this.u[n] = gl.getUniformLocation(prog, n);
    }
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    this.tNoise = this.tex(gl.REPEAT, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, makeNoise(256));
    this.tCaus = this.tex(gl.REPEAT, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, makeCaustic(256));
    this.tGround = null; this.tA = null; this.tB = null;
  }

  GLView.prototype.tex = function (wrap, filter) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    return t;
  };

  GLView.prototype.setGround = function (g) {
    const gl = this.gl;
    if (this.tGround) gl.deleteTexture(this.tGround);
    this.tGround = this.tex(gl.CLAMP_TO_EDGE, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.canvas);
    this.groundRect = [g.x0, g.y0, g.w, g.h];
  };

  GLView.prototype.setSimSize = function (nx, ny, W, H) {
    const gl = this.gl;
    this.nx = nx; this.ny = ny; this.W = W; this.H = H;
    if (this.tA) { gl.deleteTexture(this.tA); gl.deleteTexture(this.tB); }
    this.tA = this.tex(gl.CLAMP_TO_EDGE, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this.tB = this.tex(gl.CLAMP_TO_EDGE, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  };

  GLView.prototype.uploadSim = function (a, b) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tA);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.nx, this.ny, gl.RGBA, gl.UNSIGNED_BYTE, a);
    gl.bindTexture(gl.TEXTURE_2D, this.tB);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.nx, this.ny, gl.RGBA, gl.UNSIGNED_BYTE, b);
  };

  GLView.prototype.render = function (p) {
    const gl = this.gl, u = this.u;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.prog);
    const units = [[this.tGround, 'uGround'], [this.tA, 'uA'], [this.tB, 'uB'], [this.tNoise, 'uNoise'], [this.tCaus, 'uCaus']];
    for (let i = 0; i < units.length; i++) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, units[i][0]);
      gl.uniform1i(u[units[i][1]], i);
    }
    gl.uniform2f(u.uScreen, this.canvas.width, this.canvas.height);
    gl.uniform3f(u.uView, p.ox, p.oy, p.scale);
    gl.uniform4f(u.uGroundRect, this.groundRect[0], this.groundRect[1], this.groundRect[2], this.groundRect[3]);
    gl.uniform2f(u.uSim, this.nx * p.cell, this.ny * p.cell);
    gl.uniform2f(u.uSimN, this.nx, this.ny);
    gl.uniform1f(u.uTime, p.time);
    gl.uniform1f(u.uSun, p.sun);
    gl.uniform1f(u.uCloud, p.cloud);
    gl.uniform4f(u.uTree, p.tree[0], p.tree[1], p.tree[2], p.tree[3]);
    gl.uniform4f(u.uTree2, p.tree2[0], p.tree2[1], p.tree2[2], p.tree2[3]);
    gl.uniform1f(u.uGlow, p.glow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  G.GLView = GLView;
})(window);
