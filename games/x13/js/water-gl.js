/* x13 ポンプでポン — プールの水（WebGL フルスクリーン・シェーダー）
   屈折・底の模様・コースライン・コースティクス（光のゆらめき）・浮き輪の影・空と木の映り込み・太陽のきらめき */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});

  const VS = 'attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }';

  function fragSrc() {
    return [
      'precision highp float;',
      'uniform vec2 uView; uniform float uPx;',
      'uniform vec4 uCam; uniform vec2 uCC; uniform float uTime;',
      'uniform vec4 uPool; uniform vec4 uScene; uniform vec3 uSun;',
      'uniform vec4 uRip[16]; uniform vec4 uShd[8];',
      X.waveGLSL(),
      'vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }',
      'float hash1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*45758.5453); }',
      'float cellEdge(vec2 p, float t){',
      '  vec2 i = floor(p); vec2 f = fract(p); float d1 = 9.0; float d2 = 9.0;',
      '  for (int y=-1; y<=1; y++){ for (int x=-1; x<=1; x++){',
      '    vec2 g = vec2(float(x), float(y)); vec2 o = hash2(i+g);',
      '    o = 0.5 + 0.42*sin(t*(0.55+0.6*o.yx) + 6.2831*o);',
      '    vec2 r = g + o - f; float d = dot(r,r);',
      '    if (d < d1){ d2 = d1; d1 = d; } else if (d < d2){ d2 = d; }',
      '  }}',
      '  return sqrt(d2) - sqrt(d1);',
      '}',
      'float caustic(vec2 p, float t, float blur){',
      '  vec2 q = p + 0.13*vec2(sin(p.y*2.3 + t*0.8), sin(p.x*1.9 - t*0.7));',
      '  float a = cellEdge(q*2.4, t*0.95);',
      '  float b = cellEdge(q*3.5 + vec2(3.1,7.7), t*1.25);',
      '  float w = 0.07 + blur;',
      '  float la = 1.0 - smoothstep(0.0, w, a);',
      '  float lb = 1.0 - smoothstep(0.0, w*1.15, b);',
      '  float c = la*0.5 + lb*0.4 + la*lb*1.1;',
      '  return c / (1.0 + blur*7.0);',
      '}',
      'vec3 floorCol(vec2 F, float fw){',
      '  vec3 base = vec3(0.60, 0.86, 0.91);',
      '  vec2 gq = abs(fract(F/0.25) - 0.5);',
      '  float gr = max(gq.x, gq.y);',
      '  base *= 1.0 - smoothstep(0.47 - fw*2.0, 0.5, gr)*0.07;',
      '  float lx = mod(F.x - uScene.x + 1.25, 2.5) - 1.25;',
      '  float lw = 0.11;',
      '  float lane = 1.0 - smoothstep(lw - fw, lw + fw, abs(lx));',
      '  float yEnd = uPool.z - 1.0;',
      '  lane *= smoothstep(uPool.y + 1.0 - fw, uPool.y + 1.0 + fw, F.y) * (1.0 - smoothstep(yEnd - fw, yEnd + fw, F.y));',
      '  float tb = (1.0 - smoothstep(lw - fw, lw + fw, abs(F.y - yEnd))) * (1.0 - smoothstep(0.5 - fw, 0.5 + fw, abs(lx)));',
      '  return mix(base, vec3(0.10, 0.22, 0.50), max(lane, tb));',
      '}',
      'vec3 wallCol(float u, float z, float fw){',
      '  vec3 base = vec3(0.84, 0.93, 0.95);',
      '  vec2 g = abs(fract(vec2(u, z)/0.12) - 0.5);',
      '  float gr = max(g.x, g.y);',
      '  base *= 1.0 - smoothstep(0.44 - fw*4.0, 0.5, gr)*0.12;',
      '  float band = smoothstep(-0.15 - fw, -0.15 + fw, z);',
      '  return mix(base, vec3(0.10, 0.28, 0.58), band);',
      '}',
      'vec3 skyCol(vec3 d){',
      '  float e = clamp(d.z, 0.0, 1.0);',
      '  return mix(vec3(0.84,0.91,0.97), vec3(0.22,0.50,0.86), pow(e, 0.55));',
      '}',
      'vec3 envRefl(vec2 P, vec3 r){',
      '  float hz = max(length(r.xy), 1e-3);',
      '  float Lf = r.y > 1e-3 ? (uPool.z - P.y)/r.y : 1e4;',
      '  float Lr = r.x > 1e-3 ? (uPool.x - P.x)/r.x : 1e4;',
      '  float L = min(Lf, Lr);',
      '  if (L > 9000.0) return skyCol(r);',
      '  if (r.z*L < 0.14) return vec3(0.80, 0.86, 0.88);',
      '  float zF = r.z*(L + 4.0/hz);',
      '  if (zF < 1.9) return mix(vec3(0.62,0.66,0.62), vec3(0.30,0.42,0.30), smoothstep(0.2, 1.0, zF));',
      '  float ang = atan(r.x, r.y);',
      '  float th = uScene.w + 1.4*sin(ang*9.0) + 0.9*sin(ang*23.0 + 1.3) + 0.5*sin(ang*51.0);',
      '  float zT = r.z*(L + 8.0/hz);',
      '  if (zT < th) return mix(vec3(0.14,0.30,0.14), vec3(0.32,0.50,0.24), smoothstep(0.0, th, zT));',
      '  return skyCol(r);',
      '}',
      'void main(){',
      '  vec2 px = vec2(gl_FragCoord.x*uPx, uView.y - gl_FragCoord.y*uPx);',
      '  float Xn = (px.x - uCC.x)/uCam.w; float Yn = (px.y - uCC.y)/uCam.w;',
      '  vec3 d = normalize(vec3(Xn, -uCam.z*Yn + uCam.y, -uCam.y*Yn - uCam.z));',
      '  if (d.z > -0.004){ gl_FragColor = vec4(skyCol(vec3(d.xy, abs(d.z))), 1.0); return; }',
      '  float t = uCam.x / -d.z;',
      '  vec2 P = d.xy*t;',
      '  float fp = t*uPx/uCam.w;',
      '  float fpg = fp / max(-d.z, 0.1);',
      '  vec2 g = waveG(P, uTime, fpg);',
      '  float ripFade = 1.0 - smoothstep(0.03, 0.1, fpg);',
      '  vec2 gr = vec2(0.0);',
      '  for (int i = 0; i < 16; i++){',
      '    vec4 R = uRip[i];',
      '    if (R.w <= 0.0) continue;',
      '    float age = uTime - R.z;',
      '    if (age < 0.0 || age > 4.5) continue;',
      '    vec2 dp = P - R.xy; float r = length(dp) + 1e-4;',
      '    float xx = r - (0.04 + 0.55*age);',
      '    float env = exp(-xx*xx/(0.015 + 0.03*age)) * exp(-age*1.1) * R.w / (1.0 + r*2.0);',
      '    gr += env*26.0*cos(26.0*xx) * dp/r * ripFade;',
      '  }',
      '  g += gr;',
      '  vec3 n = normalize(vec3(-g, 1.0));',
      '  vec3 td = refract(d, n, 0.7518);',
      '  float depth = uPool.w;',
      '  float sFloor = depth / max(-td.z, 0.05);',
      '  float sFar = td.y > 1e-3 ? (uPool.z - P.y)/td.y : 1e4;',
      '  float sR = td.x > 1e-3 ? (uPool.x - P.x)/td.x : 1e4;',
      '  float fw = fpg*1.3 + 0.002;',
      '  vec3 under; float path; float caus; float shade = 1.0;',
      '  if (sFar < sFloor && sFar <= sR){',
      '    path = sFar; vec3 H = vec3(P + td.xy*sFar, td.z*sFar);',
      '    under = wallCol(H.x, H.z, fw*0.6);',
      '    caus = caustic(vec2(H.x, H.z*1.6 + 5.0), uTime, fw*3.0)*0.55;',
      '    under *= 0.92;',
      '  } else if (sR < sFloor){',
      '    path = sR; vec3 H = vec3(P + td.xy*sR, td.z*sR);',
      '    under = wallCol(H.y, H.z, fw*0.6);',
      '    caus = caustic(vec2(H.y, H.z*1.6 - 3.0), uTime, fw*3.0)*0.55;',
      '    under *= 0.88;',
      '  } else {',
      '    path = sFloor; vec2 Fh = P + td.xy*sFloor;',
      '    under = floorCol(Fh, fw);',
      '    caus = caustic(Fh, uTime, fw*2.6);',
      '    vec2 Q = Fh + uSun.xy/uSun.z*depth;',
      '    float sh = 0.0;',
      '    for (int i = 0; i < 8; i++){',
      '      vec4 S = uShd[i];',
      '      if (S.z <= 0.0) continue;',
      '      float r = length(Q - S.xy); float soft = 0.06 + depth*0.03;',
      '      float o = 1.0 - smoothstep(S.z - soft, S.z + soft, r);',
      '      float inn = S.w > 0.0 ? smoothstep(S.w - soft, S.w + soft, r) : 1.0;',
      '      sh = max(sh, o*inn);',
      '    }',
      '    shade = 1.0 - sh*0.5;',
      '  }',
      '  under *= shade*(0.74 + 0.85*caus*shade);',
      '  vec3 absorb = exp(-vec3(0.34, 0.075, 0.055)*path);',
      '  vec3 col = under*absorb + vec3(0.06, 0.42, 0.52)*(1.0 - absorb);',
      '  float cosi = clamp(dot(-d, n), 0.0, 1.0);',
      '  float fr = 0.02 + 0.98*pow(1.0 - cosi, 5.0);',
      '  vec3 rd = reflect(d, n); rd.z = max(rd.z, 0.01);',
      '  col = mix(col, envRefl(P, rd), fr);',
      '  float sp = max(dot(normalize(rd), uSun), 0.0);',
      '  float tw = hash1(floor(P*14.0) + floor(uTime*7.0));',
      '  col += vec3(1.0, 0.97, 0.9)*(pow(sp, 2000.0)*3.5 + pow(sp, 220.0)*0.3 + pow(sp, 24.0)*0.04 + step(0.99, tw)*pow(sp, 40.0)*1.4*(1.0 - smoothstep(0.02, 0.06, fpg)));',
      '  float rl = dot(gr, vec2(0.35, -1.0));',
      '  col *= 1.0 + clamp(rl*3.5, -0.3, 0.5);',
      '  col += vec3(0.9, 0.97, 1.0)*clamp(rl*2.6 - 0.03, 0.0, 0.35);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');
  }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('shader', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  X.glProgram = function (gl, vs, fs) {
    const v = compile(gl, gl.VERTEX_SHADER, vs);
    const f = compile(gl, gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const p = gl.createProgram();
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('link', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  };

  const W = (X.water = {
    ok: false,
    cv: null,
    gl: null,
    prog: null,
    u: {},
    q: 0.9,
    ripArr: new Float32Array(64),
    shdArr: new Float32Array(32),

    init: function (canvas) {
      this.cv = canvas;
      let gl = null;
      try {
        gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
      } catch (e) {}
      if (!gl) return false;
      this.gl = gl;
      const prog = X.glProgram(gl, VS, fragSrc());
      if (!prog) return false;
      this.prog = prog;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aP');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const names = ['uView', 'uPx', 'uCam', 'uCC', 'uTime', 'uPool', 'uScene', 'uSun', 'uRip', 'uShd'];
      for (const n of names) this.u[n] = gl.getUniformLocation(prog, n);
      canvas.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        W.ok = false;
      });
      this.ok = true;
      return true;
    },

    resize: function (Wc, Hc, quality) {
      if (!this.ok) return;
      // 画素数を抑える（水はやわらかい絵なので低めの解像度でよい）
      let q = quality || this.q;
      const maxPx = 1.5e6;
      if (Wc * Hc * q * q > maxPx) q = Math.sqrt(maxPx / (Wc * Hc));
      this.q = q;
      const w = Math.max(2, Math.round(Wc * q));
      const h = Math.max(2, Math.round(Hc * q));
      this.cv.width = w;
      this.cv.height = h;
      this.gl.viewport(0, 0, w, h);
      this.cssW = Wc;
      this.cssH = Hc;
    },

    render: function (t, scene, shadows) {
      if (!this.ok) return;
      const gl = this.gl,
        u = this.u,
        cam = X.cam;
      gl.useProgram(this.prog);
      gl.uniform2f(u.uView, this.cssW, this.cssH);
      gl.uniform1f(u.uPx, this.cssW / this.cv.width);
      gl.uniform4f(u.uCam, cam.Hc, cam.cb, cam.sb, cam.f);
      gl.uniform2f(u.uCC, cam.cx, cam.cy);
      gl.uniform1f(u.uTime, t);
      gl.uniform4f(u.uPool, scene.xR, scene.yNear, scene.yFar, scene.depth);
      gl.uniform4f(u.uScene, scene.xR - 1.25, 0, 8, 5.5);
      gl.uniform3f(u.uSun, scene.sun[0], scene.sun[1], scene.sun[2]);
      const ra = this.ripArr;
      ra.fill(0);
      const R = X.ripples;
      for (let i = 0; i < R.length && i < 16; i++) {
        ra[i * 4] = R[i].x;
        ra[i * 4 + 1] = R[i].y;
        ra[i * 4 + 2] = R[i].t0;
        ra[i * 4 + 3] = R[i].amp;
      }
      gl.uniform4fv(u.uRip, ra);
      const sa = this.shdArr;
      sa.fill(0);
      for (let i = 0; i < shadows.length && i < 8; i++) {
        const s = shadows[i];
        sa[i * 4] = s[0];
        sa[i * 4 + 1] = s[1];
        sa[i * 4 + 2] = s[2];
        sa[i * 4 + 3] = s[3];
      }
      gl.uniform4fv(u.uShd, sa);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  });
})();
