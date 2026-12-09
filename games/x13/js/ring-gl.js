/* x13 ポンプでポン — 浮き輪（WebGL メッシュ）
   しぼんだビニール → ふくらんだ浮き輪 を、断面のつぶれ・しわ・ふくらみのむらで表す。
   水面より下は水の色に沈め、水際に光の線を入れる。 */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});

  const NU = 180,
    NV = 40;

  const VS = [
    'attribute vec2 aUV;',
    'uniform vec3 uC; uniform vec4 uShape; uniform vec4 uLump; uniform vec4 uRot;',
    'uniform vec4 uCam; uniform vec2 uCC; uniform vec4 uBox;',
    'varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying float vE;',
    'const float TAU = 6.2831853;',
    'float lumpN(float th){ return clamp(0.5 + 0.32*sin(th*2.0 + uLump.x) + 0.18*sin(th*3.0 + uLump.y), 0.0, 1.0); }',
    'vec3 surf(float u, float v, out float eo){',
    '  float th = u*TAU; float ps = v*TAU;',
    '  float e = clamp(uShape.z*1.3 - 0.3*lumpN(th), 0.0, 1.0);',
    '  eo = e; float fl = 1.0 - e;',
    '  float r = uShape.y*(1.0 + uShape.w*0.06);',
    '  float a = r*(1.0 + 0.55*fl);',
    '  float b = r*(0.03 + 0.97*e)*(0.8 + 0.2*clamp(uShape.z, 0.0, 1.0));',
    '  float w = pow(fl, 1.4);',
    '  float cp = cos(ps); float sp = sin(ps);',
    '  float wr = 0.5*sin(th*19.0 + 2.2*cp + uLump.z) + 0.3*sin(th*31.0 - 3.0*cp + uLump.w) + 0.35*sin(th*7.0 + 4.0*cp*cp + uLump.x);',
    '  float R = uShape.x + w*r*(0.22*sin(th*3.0 + uLump.x) + 0.12*sin(th*5.0 + uLump.y));',
    '  float rad = R + a*cp + w*r*0.07*sin(th*23.0 + cp*2.0);',
    '  float z = b*sp + w*r*0.2*wr*(0.55 + 0.45*abs(cp)) + (b*0.86*e + 0.003*fl);',
    '  return vec3(rad*cos(th), rad*sin(th), z);',
    '}',
    'vec3 toWorld(vec3 L){',
    '  float c = cos(uRot.x); float s = sin(uRot.x);',
    '  vec3 q = vec3(L.x*c - L.y*s, L.x*s + L.y*c, L.z);',
    '  q.z += uRot.y*q.x + uRot.z*q.y;',
    '  return q + uC;',
    '}',
    'void main(){',
    '  float e; float e1;',
    '  vec3 p0 = toWorld(surf(aUV.x, aUV.y, e));',
    '  vec3 p1 = toWorld(surf(aUV.x + 0.0025, aUV.y, e1));',
    '  vec3 p2 = toWorld(surf(aUV.x, aUV.y + 0.008, e1));',
    '  vN = normalize(cross(p1 - p0, p2 - p0));',
    '  vW = p0; vUV = aUV; vE = e;',
    '  float dz = uCam.x - p0.z;',
    '  float F = p0.y*uCam.y + dz*uCam.z;',
    '  float V = dz*uCam.y - p0.y*uCam.z;',
    '  vec2 s = vec2(uCC.x + uCam.w*p0.x/F, uCC.y + uCam.w*V/F);',
    '  vec2 clip = vec2((s.x - uBox.x)/uBox.z*2.0 - 1.0, 1.0 - (s.y - uBox.y)/uBox.w*2.0);',
    '  gl_Position = vec4(clip, clamp(F/40.0, 0.0, 1.0)*2.0 - 1.0, 1.0);',
    '}'
  ].join('\n');

  function fragSrc(hasDeriv) {
    return [
      hasDeriv ? '#extension GL_OES_standard_derivatives : enable' : '',
      'precision highp float;',
      'varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying float vE;',
      'uniform vec3 uCol1; uniform vec3 uCol2;',
      'uniform vec4 uMisc;',
      'uniform vec4 uFx;',
      'uniform vec4 uCam; uniform vec3 uSun; uniform vec2 uCenter;',
      X.waveGLSL(),
      'void main(){',
      '  if (uMisc.y > 0.5 && vW.y > uMisc.z) discard;',
      '  vec3 N = normalize(vN);',
      '  vec3 V = normalize(vec3(0.0, 0.0, uCam.x) - vW);',
      '  if (dot(N, V) < 0.0) N = -N;',
      '  float k = vUV.x*uMisc.x;',
      '  float sv = sin(k*3.14159265);',
      hasDeriv ? '  float aw = fwidth(sv)*0.8 + 1e-4;' : '  float aw = 0.1;',
      '  float m = clamp(sv/aw*0.5 + 0.5, 0.0, 1.0);',
      '  vec3 base = mix(uCol1, uCol2, m);',
      '  float dv = abs(fract(vUV.y*2.0 + 0.5) - 0.5)*2.0;',
      '  float seam = 1.0 - smoothstep(0.0, 0.03, dv);',
      '  base *= 1.0 - seam*0.10;',
      '  vec3 L = uSun;',
      '  float ndl = dot(N, L);',
      '  float wrap = max((ndl + 0.3)/1.3, 0.0);',
      '  float hemi = N.z*0.5 + 0.5;',
      '  vec3 amb = mix(vec3(0.36, 0.62, 0.66), vec3(0.70, 0.80, 0.95), hemi);',
      '  vec3 col = base*(amb*0.62 + vec3(1.0, 0.97, 0.90)*wrap*0.78);',
      '  col += base*max(-ndl, 0.0)*0.10;',
      '  vec3 H = normalize(L + V);',
      '  float nh = max(dot(N, H), 0.0);',
      '  float gloss = mix(0.55, 1.0, vE);',
      '  float sp = pow(nh, 160.0)*1.7*gloss + pow(nh, 22.0)*0.13;',
      '  float fres = 0.04 + 0.96*pow(1.0 - max(dot(N, V), 0.0), 5.0);',
      '  vec3 Rv = reflect(-V, N);',
      '  vec3 env = Rv.z > 0.0 ? mix(vec3(0.86, 0.93, 0.98), vec3(0.30, 0.56, 0.90), pow(Rv.z, 0.5)) : vec3(0.22, 0.58, 0.66);',
      '  col = mix(col, env, fres*0.65);',
      '  float wh = waveH(vW.xy, uMisc.w);',
      '  float dz = vW.z - wh;',
      '  float wet = exp(-max(dz, 0.0)/0.012);',
      '  col *= 1.0 - wet*0.12;',
      '  col += vec3(1.0, 0.98, 0.93)*sp*(1.0 + wet*0.6);',
      '  float dg = (vW.x - uCenter.x)*0.75 + (vW.y - uCenter.y)*0.45 - vW.z*0.6;',
      '  float band = exp(-pow((dg - uFx.x)/0.045, 2.0))*uFx.y;',
      '  col += vec3(1.0, 1.0, 0.95)*band*0.9;',
      '  float under = 1.0 - smoothstep(-0.003, 0.003, dz);',
      '  vec3 wcol = vec3(0.08, 0.48, 0.56);',
      '  vec3 uc = mix(col*vec3(0.72, 0.94, 0.96), vec3(0.22, 0.66, 0.73), clamp(0.18 - dz*7.0, 0.18, 0.75));',
      '  col = mix(col, uc, under);',
      '  float line = exp(-dz*dz/0.000016);',
      '  col += vec3(0.85, 0.97, 1.0)*line*0.32;',
      '  float alpha = mix(1.0, 0.86, under)*uFx.z;',
      '  gl_FragColor = vec4(col*alpha, alpha);',
      '}'
    ].join('\n');
  }

  const RG = (X.ringGL = {
    ok: false,
    cv: null,
    gl: null,
    u: {},
    nIdx: 0,
    cw: 0,
    ch: 0,

    init: function () {
      const cv = document.createElement('canvas');
      cv.width = 1024;
      cv.height = 768;
      let gl = null;
      try {
        gl = cv.getContext('webgl', { antialias: true, alpha: true, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      } catch (e) {}
      if (!gl) return false;
      this.cv = cv;
      this.gl = gl;
      this.cw = cv.width;
      this.ch = cv.height;
      const hasDeriv = !!gl.getExtension('OES_standard_derivatives');
      const prog = X.glProgram(gl, VS, fragSrc(hasDeriv));
      if (!prog) return false;
      this.prog = prog;
      gl.useProgram(prog);
      // メッシュ
      const verts = new Float32Array((NU + 1) * (NV + 1) * 2);
      let k = 0;
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          verts[k++] = i / NU;
          verts[k++] = j / NV;
        }
      const idx = new Uint16Array(NU * NV * 6);
      k = 0;
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = j * (NU + 1) + i,
            b = a + 1,
            c = a + (NU + 1),
            d = c + 1;
          idx[k++] = a;
          idx[k++] = b;
          idx[k++] = d;
          idx[k++] = a;
          idx[k++] = d;
          idx[k++] = c;
        }
      this.nIdx = k;
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aUV');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const names = ['uC', 'uShape', 'uLump', 'uRot', 'uCam', 'uCC', 'uBox', 'uCol1', 'uCol2', 'uMisc', 'uFx', 'uSun', 'uCenter'];
      for (const n of names) this.u[n] = gl.getUniformLocation(prog, n);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.SCISSOR_TEST);
      cv.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        RG.ok = false;
      });
      this.ok = true;
      return true;
    },

    ensureSize: function (w, h) {
      if (!this.ok) return;
      w = Math.min(2048, Math.ceil(w));
      h = Math.min(2048, Math.ceil(h));
      if (w > this.cw || h > this.ch) {
        this.cv.width = Math.max(w, this.cw);
        this.cv.height = Math.max(h, this.ch);
        this.cw = this.cv.width;
        this.ch = this.cv.height;
      }
    },

    /* ring を描き、2D キャンバスへ貼る */
    draw: function (ctx, ring, frontOnly, scale, t, sun) {
      if (!this.ok) return false;
      const bb = X.ringBBox(ring);
      if (!bb) return true;
      let q = scale;
      q = Math.min(q, this.cw / bb.w, this.ch / bb.h);
      const vw = Math.max(1, Math.ceil(bb.w * q)),
        vh = Math.max(1, Math.ceil(bb.h * q));
      const gl = this.gl,
        u = this.u,
        cam = X.cam;
      gl.useProgram(this.prog);
      gl.viewport(0, 0, vw, vh);
      gl.scissor(0, 0, vw, vh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(u.uC, ring.x, ring.y, ring.z);
      gl.uniform4f(u.uShape, ring.R, ring.r, X.clamp(ring.p, 0, 1.08), ring.puff);
      gl.uniform4f(u.uLump, ring.lump[0], ring.lump[1], ring.lump[2], ring.lump[3]);
      gl.uniform4f(u.uRot, ring.yaw, ring.tiltX, ring.tiltY, t);
      gl.uniform4f(u.uCam, cam.Hc, cam.cb, cam.sb, cam.f);
      gl.uniform2f(u.uCC, cam.cx, cam.cy);
      gl.uniform4f(u.uBox, bb.x, bb.y, bb.w, bb.h);
      gl.uniform3f(u.uCol1, ring.col1[0], ring.col1[1], ring.col1[2]);
      gl.uniform3f(u.uCol2, ring.col2[0], ring.col2[1], ring.col2[2]);
      gl.uniform4f(u.uMisc, ring.stripes, frontOnly ? 1 : 0, ring.y, t);
      gl.uniform4f(u.uFx, ring.sweep, ring.sweepOn, ring.alpha == null ? 1 : ring.alpha, 0);
      gl.uniform3f(u.uSun, sun[0], sun[1], sun[2]);
      gl.uniform2f(u.uCenter, ring.x, ring.y);
      gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
      ctx.drawImage(this.cv, 0, this.ch - vh, vw, vh, bb.x, bb.y, vw / q, vh / q);
      return true;
    }
  });

  /* ---- JS 側の同じ形（バルブ・前足・動物の位置合わせ用） ---- */
  function lumpN(ring, th) {
    return X.clamp(0.5 + 0.32 * Math.sin(th * 2 + ring.lump[0]) + 0.18 * Math.sin(th * 3 + ring.lump[1]), 0, 1);
  }
  X.ringSurf = function (ring, thLocal, ps, out) {
    const e = X.clamp(X.clamp(ring.p, 0, 1.08) * 1.3 - 0.3 * lumpN(ring, thLocal), 0, 1);
    const fl = 1 - e;
    const r = ring.r * (1 + ring.puff * 0.06);
    const a = r * (1 + 0.55 * fl);
    const b = r * (0.03 + 0.97 * e) * (0.8 + 0.2 * X.clamp(ring.p, 0, 1));
    const w = Math.pow(fl, 1.4);
    const cp = Math.cos(ps),
      sp = Math.sin(ps);
    const L = ring.lump;
    const wr = 0.5 * Math.sin(thLocal * 19 + 2.2 * cp + L[2]) + 0.3 * Math.sin(thLocal * 31 - 3 * cp + L[3]) + 0.35 * Math.sin(thLocal * 7 + 4 * cp * cp + L[0]);
    const R = ring.R + w * r * (0.22 * Math.sin(thLocal * 3 + L[0]) + 0.12 * Math.sin(thLocal * 5 + L[1]));
    const rad = R + a * cp + w * r * 0.07 * Math.sin(thLocal * 23 + cp * 2);
    const z = b * sp + w * r * 0.2 * wr * (0.55 + 0.45 * Math.abs(cp)) + (b * 0.86 * e + 0.003 * fl);
    const lx = rad * Math.cos(thLocal),
      ly = rad * Math.sin(thLocal);
    const c = Math.cos(ring.yaw),
      s = Math.sin(ring.yaw);
    const qx = lx * c - ly * s,
      qy = lx * s + ly * c;
    out = out || {};
    out.x = qx + ring.x;
    out.y = qy + ring.y;
    out.z = z + ring.tiltX * qx + ring.tiltY * qy + ring.z;
    return out;
  };
  /* 世界の向き（カメラから見た角度）で指定 */
  X.ringSurfWorld = function (ring, thWorld, ps, out) {
    return X.ringSurf(ring, thWorld - ring.yaw, ps, out);
  };

  X.ringBBox = function (ring) {
    const Ro = ring.R + ring.r * 1.65 + 0.04;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    const P = {};
    for (let i = 0; i < 8; i++) {
      const px = ring.x + (i & 1 ? Ro : -Ro);
      const py = ring.y + (i & 2 ? Ro : -Ro);
      const pz = ring.z + (i & 4 ? ring.r * 2.3 + 0.05 : -ring.r * 1.2 - 0.06);
      X.project(px, py, pz, P);
      if (P.F <= 0.05) return null;
      if (P.x < x0) x0 = P.x;
      if (P.x > x1) x1 = P.x;
      if (P.y < y0) y0 = P.y;
      if (P.y > y1) y1 = P.y;
    }
    x0 = Math.floor(x0 - 4);
    y0 = Math.floor(y0 - 4);
    x1 = Math.ceil(x1 + 4);
    y1 = Math.ceil(y1 + 4);
    // 画面の外は描かない
    const cam = X.cam;
    x0 = Math.max(x0, -2);
    y0 = Math.max(y0, -2);
    x1 = Math.min(x1, cam.W + 2);
    y1 = Math.min(y1, cam.H + 2);
    if (x1 <= x0 || y1 <= y0) return null;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
})();
