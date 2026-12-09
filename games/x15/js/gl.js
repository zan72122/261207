'use strict';
// WebGL: ground + water surface (refraction, absorption, caustics, reflections, glints, foam)
(function () {
  const X = window.X,
    W = X.W;

  const VS = `
attribute vec2 aPos;
varying vec2 vUV;
void main(){ vUV = vec2(aPos.x*0.5+0.5, 0.5-aPos.y*0.5); gl_Position = vec4(aPos,0.0,1.0); }`;

  const FS = `
precision highp float;
varying vec2 vUV;
uniform sampler2D uTerrain;
uniform sampler2D uTH;
uniform sampler2D uSH;
uniform sampler2D uSN;
uniform sampler2D uSV;
uniform sampler2D uNoise;
uniform sampler2D uFish;
uniform vec4 uView;
uniform vec4 uSimR;
uniform vec4 uTHR;
uniform vec2 uTHSize;
uniform vec2 uSHSize;
uniform float uTime;
uniform float uTurb;
uniform vec4 uRip[16];

float dec(vec4 c){ return (c.r*65280.0 + c.g*255.0)/65535.0*16.0; }
float bil(sampler2D t, vec2 uv, vec2 size){
  vec2 p = uv*size - 0.5;
  vec2 i = floor(p); vec2 f = p - i;
  vec2 inv = 1.0/size;
  float a = dec(texture2D(t,(i+vec2(0.5,0.5))*inv));
  float b = dec(texture2D(t,(i+vec2(1.5,0.5))*inv));
  float c = dec(texture2D(t,(i+vec2(0.5,1.5))*inv));
  float d = dec(texture2D(t,(i+vec2(1.5,1.5))*inv));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float luma(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }

void main(){
  vec2 world = uView.xy + vUV*uView.zw;
  vec3 ground = texture2D(uTerrain, vUV).rgb;
  vec2 suv = (world - uSimR.xy)/uSimR.zw;
  if (suv.x <= 0.002 || suv.y <= 0.002 || suv.x >= 0.998 || suv.y >= 0.998){ gl_FragColor = vec4(ground,1.0); return; }
  vec2 tuv = (world - uTHR.xy)/uTHR.zw;
  float tb = bil(uTH, tuv, uTHSize);
  float hs = bil(uSH, suv, uSHSize);
  vec4 sn = texture2D(uSN, suv);
  vec4 sv = texture2D(uSV, suv);
  float depth = hs - tb;
  float soil = sn.a;
  float wet = sv.b;

  // wet ground: darker and a little richer
  vec3 wetG = ground * mix(0.80, 0.56, soil);
  wetG = mix(vec3(luma(wetG)), wetG, 1.18);
  float rimWet = smoothstep(-0.16, 0.0, depth) * step(0.5, hs);
  ground = mix(ground, wetG, clamp(max(wet*0.92, rimWet), 0.0, 1.0));
  if (depth <= 0.0){ gl_FragColor = vec4(ground,1.0); return; }

  vec2 vel = (sv.rg - 0.5) * 64.0;          // cells per sim second
  float spd = length(vel);
  float foam = sn.b;
  vec3 n = vec3((sn.rg - 0.5) * 2.0, 1.0);

  // flowing detail (two-phase flow map), plus a slow breeze on calm water
  vec2 fuv = vel * vec2(0.147, 0.19);
  float fm = length(fuv);
  if (fm > 0.55) fuv *= 0.55 / fm;
  const float P = 1.4;
  float ph1 = fract(uTime*P), ph2 = fract(uTime*P + 0.5);
  float wA = 1.0 - abs(1.0 - 2.0*ph1);
  vec2 np = world * vec2(0.0035, 0.0057);
  vec4 nA = texture2D(uNoise, np - fuv*ph1/P);
  vec4 nB = texture2D(uNoise, np - fuv*ph2/P + 0.37);
  vec2 dn = (mix(nB.xy, nA.xy, wA) - 0.5) * 2.0;
  vec2 breeze = (texture2D(uNoise, world*vec2(0.0021,0.0034) + vec2(uTime*0.006, uTime*0.0025)).zw - 0.5)*2.0;
  vec2 fine = (texture2D(uNoise, world*vec2(0.0104,0.017) + vec2(-uTime*0.012, uTime*0.008)).xy - 0.5)*2.0;
  float flowAmt = clamp(spd*0.07, 0.0, 1.0);
  n.xy += dn * (0.04 + 0.55*flowAmt) + breeze*0.09 + fine*0.05;

  // ripples (rings on the ground plane look like ellipses from this angle)
  for (int k=0; k<16; k++){
    vec4 r = uRip[k];
    if (r.w <= 0.0) continue;
    float age = uTime - r.z;
    if (age < 0.0 || age > 3.5) continue;
    vec2 dv = (world - r.xy) * vec2(1.0, 1.0/0.62);
    float dist = length(dv);
    float R = age * 55.0;
    float x = dist - R;
    float sig = 7.0 + age*9.0;
    float env = exp(-x*x/(2.0*sig*sig)) * exp(-age*1.1) * r.w;
    float k1 = 0.32;
    float slope = cos(x*k1) * k1 * env * 1.8;
    n.xy -= (dv/(dist+0.001)) * vec2(1.0, 0.62) * slope;
  }
  n = normalize(n);

  // refraction of the bed and of the fish layer
  float dEff = min(depth, 2.2);
  vec2 roff = n.xy * dEff * 9.0 / uView.zw;
  vec3 bed = texture2D(uTerrain, vUV + roff).rgb;
  bed = bed * mix(0.86, 0.72, soil);
  bed = mix(vec3(luma(bed)), bed, 1.15);

  // caustics
  vec2 cp = world * vec2(0.0021, 0.0033);
  float c1 = texture2D(uNoise, cp + vec2(uTime*0.0035, uTime*0.002)).r;
  float c2 = texture2D(uNoise, cp*1.31 + vec2(-uTime*0.0027, uTime*0.0031) + 0.5).r;
  float ca = 1.0 - abs(c1 - c2) * 3.2;
  ca = pow(clamp(ca, 0.0, 1.0), 7.0);
  float cAmt = smoothstep(0.02, 0.3, depth) * exp(-depth*0.55) * (1.0 - uTurb*0.85);
  bed += ca * cAmt * vec3(0.42, 0.40, 0.31);

  vec4 fish = texture2D(uFish, vUV + roff*1.15);

  // absorption + scattering (garden water: green-brown)
  vec3 absorb = vec3(0.42, 0.2, 0.2);
  vec3 trans = exp(-absorb * depth);
  vec3 scat = vec3(0.12, 0.23, 0.22);
  vec3 col = bed * trans + scat * (1.0 - trans);
  // fish are a little closer to the surface than the bed
  // muddy after the rush
  vec3 mud = vec3(0.52, 0.42, 0.29);
  float tAmt = (1.0 - exp(-depth * 2.6 * uTurb)) * uTurb;
  col = mix(col, mud * (0.85 + 0.15*c1), tAmt * 0.93);
  // fish swim a little below the surface: less water in front of them than the bed
  float fd = min(depth, 0.7);
  vec3 ftr = exp(-absorb * fd);
  vec3 fcol = fish.rgb * ftr + scat * (1.0 - ftr);
  float fT = (1.0 - exp(-fd * 2.6 * uTurb)) * uTurb;
  fcol = mix(fcol, mud, fT * 0.9);
  col = mix(col, fcol, fish.a * smoothstep(0.02, 0.18, depth));

  // reflection of sky and garden
  vec3 V = normalize(vec3(0.0, 0.76, 0.65));
  float cosT = max(dot(n, V), 0.0);
  float fres = 0.025 + 0.975 * pow(1.0 - cosT, 5.0);
  vec3 Rf = reflect(-V, n);
  vec3 sky = mix(vec3(0.62, 0.76, 0.9), vec3(0.36, 0.58, 0.86), clamp(Rf.z*1.2, 0.0, 1.0));
  float cl = texture2D(uNoise, vec2(world.x*0.0016 + Rf.x*0.5 + uTime*0.002, Rf.y*0.6 + world.y*0.001)).b;
  sky = mix(sky, vec3(0.95), smoothstep(0.5, 0.78, cl) * 0.6);
  vec3 trees = vec3(0.17, 0.24, 0.13);
  sky = mix(trees, sky, smoothstep(0.32, 0.62, Rf.z + (cl-0.5)*0.3));
  col = mix(col, sky, clamp(0.06 + fres * 2.2, 0.0, 1.0));
  // broad soft sheen
  col += vec3(0.05, 0.06, 0.06) * smoothstep(0.6, 1.0, cosT) * 0.0;

  // sun glints
  vec3 L = normalize(vec3(-0.55, -0.12, 0.83));
  vec3 H = normalize(L + V);
  float nh = max(dot(n, H), 0.0);
  float sp = pow(nh, 260.0) * 2.6 + pow(nh, 40.0) * 0.12;
  col += sp * vec3(1.0, 0.97, 0.88);

  // foam on fast water
  vec2 fp = world*vec2(0.0078, 0.0125);
  float fn = texture2D(uNoise, fp - fuv*2.2*ph1/P).g;
  float fn2 = texture2D(uNoise, fp - fuv*2.2*ph2/P + 0.23).g;
  float fz = mix(fn2, fn, wA);
  float fo = smoothstep(0.64 - foam*0.4, 0.84 - foam*0.28, fz) * smoothstep(0.05, 0.5, foam);
  col = mix(col, vec3(0.93, 0.94, 0.9), clamp(fo, 0.0, 0.8));

  // soft shoreline, thin bright meniscus
  float a = smoothstep(0.0, 0.05 + 0.4*(1.0-soil), depth) * mix(0.75, 1.0, smoothstep(0.1, 0.6, depth + soil));
  float men = smoothstep(0.0, 0.02, depth) * (1.0 - smoothstep(0.03, 0.09, depth));
  col += men * 0.06;
  gl_FragColor = vec4(mix(ground, col, a), 1.0);
}`;

  const R = (X.GLR = {});

  function sh(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      throw new Error('shader');
    }
    return s;
  }

  function mkTex(gl, filter, wrap) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }

  R.init = function (canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!X.Q.shot });
    if (!gl) return false;
    R.gl = gl;
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(p));
      return false;
    }
    R.p = p;
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    R.u = {};
    ['uTerrain', 'uTH', 'uSH', 'uSN', 'uSV', 'uNoise', 'uFish', 'uView', 'uSimR', 'uTHR', 'uTHSize', 'uSHSize', 'uTime', 'uTurb', 'uRip'].forEach(
      (n) => (R.u[n] = gl.getUniformLocation(p, n))
    );
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    R.tTerrain = mkTex(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
    R.tTH = mkTex(gl, gl.NEAREST, gl.CLAMP_TO_EDGE);
    R.tSH = mkTex(gl, gl.NEAREST, gl.CLAMP_TO_EDGE);
    R.tSN = mkTex(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
    R.tSV = mkTex(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
    R.tNoise = mkTex(gl, gl.LINEAR, gl.REPEAT);
    R.tFish = mkTex(gl, gl.LINEAR, gl.CLAMP_TO_EDGE);
    const units = ['uTerrain', 'uTH', 'uSH', 'uSN', 'uSV', 'uNoise', 'uFish'];
    units.forEach((n, i) => gl.uniform1i(R.u[n], i));
    R.ripData = new Float32Array(64);
    R.simAlloc = false;
    R.makeNoise();
    return true;
  };

  // tileable 256x256 noise, 4 independent channels
  R.makeNoise = function () {
    const gl = R.gl,
      S = 256;
    const data = new Uint8Array(S * S * 4);
    const chans = [
      [X.makePerlin(11, 16), 16, 4],
      [X.makePerlin(23, 16), 16, 4],
      [X.makePerlin(37, 8), 8, 4],
      [X.makePerlin(51, 8), 8, 3],
    ];
    for (let c = 0; c < 4; c++) {
      const [f, base, oct] = chans[c];
      let mn = 1e9,
        mx = -1e9;
      const tmp = new Float32Array(S * S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          let s = 0,
            a = 0.5,
            fr = base / S;
          for (let o = 0; o < oct; o++) {
            s += a * f(x * fr, y * fr);
            fr *= 2;
            a *= 0.5;
          }
          tmp[y * S + x] = s;
          if (s < mn) mn = s;
          if (s > mx) mx = s;
        }
      for (let i = 0; i < S * S; i++) data[i * 4 + c] = ((tmp[i] - mn) / (mx - mn)) * 255;
    }
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, R.tNoise);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  };

  R.setTerrain = function (canvas, cam) {
    const gl = R.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, R.tTerrain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    R.cam = cam;
  };

  R.setTH = function (data, w, h, rect) {
    const gl = R.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, R.tTH);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    R.thSize = [w, h];
    R.thRect = rect;
  };

  R.uploadSim = function (S) {
    const gl = R.gl;
    const nx = S.nx,
      ny = S.ny;
    const up = (unit, tex, data) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (!R.simAlloc) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RGBA, gl.UNSIGNED_BYTE, data);
    };
    up(2, R.tSH, S.texH);
    up(3, R.tSN, S.texN);
    up(4, R.tSV, S.texV);
    R.simAlloc = true;
  };

  R.uploadFish = function (canvas) {
    const gl = R.gl;
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, R.tFish);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  };

  R.draw = function (time, turb, ripples) {
    const gl = R.gl,
      u = R.u,
      cam = R.cam,
      C = W.sim;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform4f(u.uView, cam.vx0, cam.vy0, cam.vw, cam.vh);
    gl.uniform4f(u.uSimR, C.x0, C.y0, C.nx * C.cw, C.ny * C.ch);
    gl.uniform4f(u.uTHR, R.thRect[0], R.thRect[1], R.thRect[2], R.thRect[3]);
    gl.uniform2f(u.uTHSize, R.thSize[0], R.thSize[1]);
    gl.uniform2f(u.uSHSize, C.nx, C.ny);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uTurb, turb);
    const rd = R.ripData;
    rd.fill(0);
    for (let i = 0; i < Math.min(16, ripples.length); i++) {
      const r = ripples[i];
      rd[i * 4] = r.x;
      rd[i * 4 + 1] = r.y;
      rd[i * 4 + 2] = r.t;
      rd[i * 4 + 3] = r.s;
    }
    gl.uniform4fv(u.uRip, rd);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
})();
