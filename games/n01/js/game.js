(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target2) => (target2 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target2, "default", { value: mod, enumerable: true }) : target2,
    mod
  ));

  // g:three
  var require_three = __commonJS({
    "g:three"(exports, module) {
      module.exports = THREE;
    }
  });

  // ../../../../../../home/user/261207/games/n01/src/main.js
  var THREE16 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/util.js
  var PI = Math.PI;
  var TAU = Math.PI * 2;
  var clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  var sat = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var mix = (a, b, t) => a + (b - a) * t;
  var smooth = (a, b, x) => {
    const t = sat((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  var ease = (t) => {
    t = sat(t);
    return t * t * (3 - 2 * t);
  };
  var easeOutBack = (t) => {
    t = sat(t) - 1;
    return 1 + 2.4 * t * t * t + 1.4 * t * t;
  };
  var damp = (a, b, k2, dt) => a + (b - a) * (1 - Math.exp(-k2 * dt));
  var wrapPi = (a) => {
    a = (a + PI) % TAU;
    return a < 0 ? a + PI : a - PI;
  };
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s + 1831565813 >>> 0;
      let t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function lch(L, C3, H2) {
    const h = H2 * PI / 180, a = C3 * Math.cos(h), b = C3 * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
    ];
  }
  var hash3 = (x, y, z) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
    h = Math.imul(h ^ h >>> 13, 1103515245);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  function noise3(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    let fx2 = x - ix, fy = y - iy, fz = z - iz;
    fx2 = fx2 * fx2 * (3 - 2 * fx2);
    fy = fy * fy * (3 - 2 * fy);
    fz = fz * fz * (3 - 2 * fz);
    const c = (a, b, d) => hash3(ix + a, iy + b, iz + d);
    const x00 = mix(c(0, 0, 0), c(1, 0, 0), fx2), x10 = mix(c(0, 1, 0), c(1, 1, 0), fx2);
    const x01 = mix(c(0, 0, 1), c(1, 0, 1), fx2), x11 = mix(c(0, 1, 1), c(1, 1, 1), fx2);
    return mix(mix(x00, x10, fy), mix(x01, x11, fy), fz) * 2 - 1;
  }
  var fbm = (x, y, z, o = 3) => {
    let s = 0, a = 0.5;
    for (let i = 0; i < o; i++) {
      s += a * noise3(x, y, z);
      x = x * 2.03 + 7.1;
      y = y * 2.03 + 3.7;
      z = z * 2.03 + 1.3;
      a *= 0.5;
    }
    return s;
  };
  var GLSL_NOISE = (
    /* glsl */
    `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
`
  );

  // ../../../../../../home/user/261207/games/n01/src/sky.js
  var THREE2 = __toESM(require_three());
  var k = (a, s = 1) => a.map((v) => v * s);
  var PAL = [
    { top: lch(0.58, 0.125, 248), mid: lch(0.74, 0.1, 238), hor: lch(0.92, 0.045, 218), glow: k(lch(0.95, 0.05, 90), 0.25), sun: k(lch(0.98, 0.045, 88), 1.28), sky: k(lch(0.84, 0.065, 240), 0.62), gnd: k(lch(0.78, 0.07, 125), 0.38), chi: k(lch(0.96, 0.02, 235), 0.62), clo: k(lch(0.82, 0.045, 245), 0.5), fog: lch(0.85, 0.075, 230), dir: [-0.62, 0.74, 0.46], ex: 1, bloom: 0.06, haze: 115e-5, star: 0, sea: lch(0.6, 0.11, 222), deep: lch(0.42, 0.1, 240) },
    { top: lch(0.56, 0.12, 256), mid: lch(0.79, 0.07, 240), hor: lch(0.94, 0.08, 72), glow: k(lch(0.9, 0.11, 68), 0.7), sun: k(lch(0.95, 0.085, 78), 1.36), sky: k(lch(0.82, 0.06, 260), 0.55), gnd: k(lch(0.82, 0.07, 75), 0.4), chi: k(lch(0.95, 0.04, 40), 0.64), clo: k(lch(0.82, 0.06, 335), 0.5), fog: lch(0.89, 0.08, 62), dir: [-0.78, 0.5, -0.1], ex: 1, bloom: 0.08, haze: 15e-4, star: 0, sea: lch(0.62, 0.08, 215), deep: lch(0.44, 0.08, 245) },
    { top: lch(0.42, 0.12, 283), mid: lch(0.66, 0.14, 5), hor: lch(0.83, 0.15, 62), glow: k(lch(0.8, 0.17, 55), 1.35), sun: k(lch(0.8, 0.16, 52), 1.75), sky: k(lch(0.64, 0.12, 320), 0.6), gnd: k(lch(0.72, 0.12, 40), 0.5), chi: k(lch(0.66, 0.12, 345), 0.42), clo: k(lch(0.48, 0.1, 305), 0.42), fog: lch(0.74, 0.125, 40), dir: [0, 0.125, -1], ex: 1, bloom: 0.13, haze: 21e-4, star: 0.15, sea: lch(0.6, 0.13, 40), deep: lch(0.36, 0.1, 300) },
    { top: lch(0.27, 0.09, 278), mid: lch(0.45, 0.12, 320), hor: lch(0.72, 0.13, 35), glow: k(lch(0.68, 0.17, 35), 0.8), sun: k(lch(0.68, 0.15, 30), 0.8), sky: k(lch(0.52, 0.1, 295), 0.62), gnd: k(lch(0.55, 0.09, 330), 0.42), chi: k(lch(0.52, 0.1, 315), 0.42), clo: k(lch(0.36, 0.08, 290), 0.42), fog: lch(0.52, 0.1, 330), dir: [0, 0.02, -1], ex: 1.05, bloom: 0.14, haze: 3e-3, star: 1, sea: lch(0.45, 0.1, 320), deep: lch(0.28, 0.08, 285) }
  ];
  var s0 = new THREE2.Color();
  var Sky = class {
    constructor(scene2) {
      const C3 = () => ({ value: new THREE2.Color() }), V = () => ({ value: new THREE2.Vector3() }), F = (v) => ({ value: v });
      this.day = 0;
      this.dayTo = 0;
      this.t = 0;
      this.shared = { uTime: F(0), uWind: F(0.4), uSunDir: V(), uSunCol: C3(), uFog: C3(), uHaze: F(2e-3), uGlow: C3(), uCloudHi: C3(), uCloudLo: C3(), uRim: C3(), uGlowUp: F(0), uSea: C3(), uDeep: C3(), uTop: C3(), uMid: C3(), uHor: C3(), uStar: F(0), uRain: F(0), uVeil: F(0), uVeilC: C3() };
      scene2.fog = this.fog = new THREE2.FogExp2(16777215, 2e-3);
      this.sun = new THREE2.DirectionalLight(16777215, 1);
      this.sun.castShadow = true;
      const s = this.sun.shadow;
      s.mapSize.set(2048, 2048);
      s.bias = -6e-4;
      s.normalBias = 0.05;
      s.radius = 3;
      scene2.add(this.sun, this.sun.target);
      this.hemi = new THREE2.HemisphereLight(16777215, 16777215, 1);
      scene2.add(this.hemi);
      const m = new THREE2.ShaderMaterial({
        side: THREE2.BackSide,
        depthTest: false,
        depthWrite: false,
        uniforms: this.shared,
        vertexShader: "varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }",
        fragmentShader: `varying vec3 vD; uniform vec3 uTop,uMid,uHor,uGlow,uSunDir,uSunCol,uFog; uniform vec3 uVeilC; uniform float uTime,uStar,uRain,uVeil;
${GLSL_NOISE}
void main(){ vec3 d=normalize(vD); float h=d.y; vec3 c=mix(uHor,uMid,smoothstep(0.,.22,h)); c=mix(c,uTop,smoothstep(.12,.72,h)); c=mix(c,uFog,smoothstep(.02,-.06,h));
 vec3 s=normalize(uSunDir); float m=max(dot(d,s),0.); vec3 q=normalize(vec3(d.x,d.y*1.6,d.z)),s2=normalize(vec3(s.x,s.y*1.6,s.z)); float m2=max(dot(q,s2),0.);
 c+=uGlow*(pow(m2,5.)*.28+pow(m,40.)*.42);
 // 高い空のすじ雲
 vec2 p=d.xz/(max(h,.0)+.16); float w=vn3(vec3(p.x*.55+uTime*.006,p.y*1.9,1.))*.55+vn3(vec3(p.x*1.6+uTime*.01,p.y*5.2,4.))*.3+vn3(vec3(p.x*4.,p.y*13.,7.))*.15;
 float ci=smoothstep(.52,.86,w)*smoothstep(.02,.16,h)*.55; vec3 cc=mix(vec3(1.),uSunCol*.8+uGlow*.5,.55); c=mix(c,cc*.92,ci);
 // 太陽
 float di=acos(clamp(dot(d,s),-1.,1.)); c+=uSunCol*(smoothstep(.052,.046,di)*2.6+exp(-di*26.)*.8)*smoothstep(-.01,.012,h+.012);
 // 虹
 if(uRain>.003){ vec3 rc=normalize(vec3(.16,-.32,-1.)); float a=acos(clamp(dot(d,rc),-1.,1.)); float t=(a-.50)/.085; if(t>-.3&&t<1.3){ vec3 hue=clamp(abs(fract(vec3(0.,.667,.333)+(1.-t)*.78)*6.-3.)-1.,0.,1.); hue=mix(vec3(dot(hue,vec3(.33))),hue,.8); float e=smoothstep(-.12,.2,t)*smoothstep(1.12,.8,t); c=mix(c,c*.72+hue*.62,e*uRain*smoothstep(-.02,.1,h)); } }
 if(uStar>.01){ vec3 z=d*70.; float r=h31(floor(z)); float tw=.6+.4*sin(uTime*(1.+r*3.)+r*40.); c+=uStar*step(.972,r)*smoothstep(.3,.0,length(fract(z)-.5))*tw*vec3(1.,.93,.85)*1.2*smoothstep(.16,.5,h); }
 gl_FragColor=vec4(mix(c,uVeilC,uVeil),1.); }`
      });
      this.mesh = new THREE2.Mesh(new THREE2.SphereGeometry(1, 48, 32), m);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = -10;
      scene2.add(this.mesh);
      this.update(0);
    }
    update(dt) {
      this.t += dt;
      const d = clamp(this.day, 0, 3), i = Math.min(2, Math.floor(d)), t = d - i, A = PAL[i], B2 = PAL[i + 1], u = this.shared, L = (a, b) => a.map((v, j) => mix(v, b[j], t)), set = (n, key) => u[n].value.setRGB(...L(A[key], B2[key]));
      for (const [n, key] of [["uTop", "top"], ["uMid", "mid"], ["uHor", "hor"], ["uGlow", "glow"], ["uSunCol", "sun"], ["uFog", "fog"], ["uCloudHi", "chi"], ["uCloudLo", "clo"], ["uSea", "sea"], ["uDeep", "deep"]]) set(n, key);
      const D = u.uSunDir.value.set(...L(A.dir, B2.dir)).normalize();
      u.uTime.value = this.t;
      u.uHaze.value = mix(A.haze, B2.haze, t);
      this.fog.density = u.uHaze.value;
      u.uStar.value = mix(A.star, B2.star, t);
      const ve = this.veil || 0;
      if (ve > 1e-3) {
        u.uVeilC.value.copy(u.uCloudHi.value).add(u.uCloudLo.value).multiplyScalar(0.5).add(s0.copy(u.uSunCol.value).multiplyScalar(0.3));
        {
          const c = u.uVeilC.value, m = Math.max(c.r, c.g, c.b, 1e-4);
          c.multiplyScalar(0.92 / m).lerp(s0.setRGB(0.95, 0.9, 0.92), 0.72);
        }
        u.uHaze.value = mix(u.uHaze.value, 0.055, ve * ve);
        u.uFog.value.lerp(u.uVeilC.value, Math.min(1, ve * 1.6));
        u.uGlow.value.multiplyScalar(1 - ve);
      }
      u.uVeil.value = ve * ve * (3 - 2 * ve);
      this.exposure = mix(A.ex, B2.ex, t);
      this.bloom = mix(A.bloom, B2.bloom, t);
      const s = u.uSunCol.value;
      this.sun.color.copy(s);
      this.sun.intensity = Math.PI * 0.92;
      this.hemi.color.setRGB(...L(A.sky, B2.sky));
      this.hemi.groundColor.setRGB(...L(A.gnd, B2.gnd));
      this.hemi.intensity = Math.PI;
      u.uRim.value.copy(s).multiplyScalar(mix(0.22, 0.5, smooth(0.6, 2, d)));
      this.dir = D;
    }
    // 影は見えている範囲だけを、画素の格子にそろえて映す
    shadow(x, y, z, r) {
      const c = this.sun.shadow.camera;
      if (Math.abs(c.right - r) > r * 0.04) {
        c.left = c.bottom = -r;
        c.right = c.top = r;
        c.near = 1;
        c.far = r * 5 + 40;
        c.updateProjectionMatrix();
      }
      const D = this.dir.clone();
      D.y = Math.max(D.y, 0.22);
      D.normalize();
      const st = r / 1024 * 6;
      x = Math.round(x / st) * st;
      z = Math.round(z / st) * st;
      this.sun.target.position.set(x, y, z);
      this.sun.position.set(x, y, z).addScaledVector(D, r * 2.2 + 18);
      this.sun.target.updateMatrixWorld();
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/land.js
  var THREE5 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/store.js
  var THREE3 = __toESM(require_three());
  var S = globalThis.N01 ||= {};
  var clouds = () => S.clouds || null;
  var CH = [];
  for (let c = 35; CH.length < 256; c++) if (c !== 92 && (c < 127 || c > 160) && c !== 173) CH.push(c);
  var back = null;
  var byte = (c) => back[c];
  function read(s, o, n, k2, w) {
    if (!back) {
      back = new Uint8Array(CH[255] + 1);
      CH.forEach((c, i) => {
        back[c] = i;
      });
    }
    const N2 = n * k2, out = new Uint32Array(N2);
    for (let c = 0; c < k2; c++) {
      let v = 0;
      for (let i = 0; i < n; i++) {
        const j = o + c * n + i;
        let d = byte(s.charCodeAt(j));
        if (w > 1) d |= byte(s.charCodeAt(j + N2)) << 8;
        if (w > 2) d |= byte(s.charCodeAt(j + 2 * N2)) << 16;
        v += d & 1 ? -(d + 1 >> 1) : d >> 1;
        out[i * k2 + c] = v;
      }
    }
    return out;
  }
  var FINE = { position: [6e3, 2], aPart: [4e3, 2], normal: [255, 2], color: [255, 2, 1], aMat: [127, 1], skinWeight: [127, 1], skinIndex: [0, 1] };
  function unpack(h) {
    const g = new THREE3.BufferGeometry(), s = S.shapes.data;
    for (const [name, k2, o, w, m, lo, sc] of h.a) {
      const q = read(s, o, h.n, k2, w);
      if (!m) {
        g.setAttribute(name, new THREE3.BufferAttribute(new Uint8Array(q), k2));
        continue;
      }
      const f = new Float32Array(q.length), pw = FINE[name][2];
      for (let i = 0; i < f.length; i++) {
        const t = q[i] / m;
        f[i] = lo[i % k2] + (pw ? t * t : t) * sc[i % k2];
      }
      g.setAttribute(name, new THREE3.BufferAttribute(f, k2));
    }
    const ix = read(s, h.i[0], h.i[1], 1, h.i[2]);
    g.setIndex(new THREE3.BufferAttribute(h.n < 65536 ? new Uint16Array(ix) : ix, 1));
    return g;
  }
  function baked(key, make) {
    const h = S.shapes?.list[key];
    if (h) return unpack(h);
    const g = make();
    if (globalThis.__bake) globalThis.__bake[key] = g;
    return g;
  }

  // ../../../../../../home/user/261207/games/n01/src/sdf.js
  function rotInv(e) {
    const [x, y, z] = e, a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), f = Math.cos(z), g = Math.sin(z);
    return [c * f, a * g + b * f * d, b * g - a * f * d, -c * g, a * f - b * g * d, b * f + a * g * d, d, -b * c, a * c];
  }
  var E = (c, r, col, bone, o = {}) => ({ t: 0, c, r, col, bone, k: 0.06, m: o.rot ? rotInv(o.rot) : null, ...o });
  var C = (a, b, r1, r2, col, bone, o = {}) => {
    const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2, rr = r1 - r2;
    return { t: 1, a, ba, l2, rr, a2: l2 - rr * rr, il2: 1 / l2, r1, r2, end: b, col, bone, k: 0.05, ...o };
  };
  var R = (c, R0, r, col, bone, o = {}) => ({ t: 2, c, R0, r, col, bone, k: 0.012, sy: 1, ...o });
  var Q = (c, r, rd, col, bone, o = {}) => ({ t: 3, c, r, rd, col, bone, k: 0.02, m: o.rot ? rotInv(o.rot) : null, ...o });
  function dist(p, x, y, z) {
    if (p.t === 3) {
      let X2 = x - p.c[0], Y2 = y - p.c[1], Z2 = z - p.c[2];
      if (p.m) {
        const m = p.m, a = m[0] * X2 + m[1] * Y2 + m[2] * Z2, b = m[3] * X2 + m[4] * Y2 + m[5] * Z2;
        Z2 = m[6] * X2 + m[7] * Y2 + m[8] * Z2;
        X2 = a;
        Y2 = b;
      }
      X2 = Math.abs(X2) - p.r[0] + p.rd;
      Y2 = Math.abs(Y2) - p.r[1] + p.rd;
      Z2 = Math.abs(Z2) - p.r[2] + p.rd;
      return Math.hypot(Math.max(X2, 0), Math.max(Y2, 0), Math.max(Z2, 0)) + Math.min(Math.max(X2, Y2, Z2), 0) - p.rd;
    }
    if (p.t === 0) {
      let X2 = x - p.c[0], Y2 = y - p.c[1], Z2 = z - p.c[2];
      if (p.m) {
        const m = p.m, a2 = m[0] * X2 + m[1] * Y2 + m[2] * Z2, b2 = m[3] * X2 + m[4] * Y2 + m[5] * Z2;
        Z2 = m[6] * X2 + m[7] * Y2 + m[8] * Z2;
        X2 = a2;
        Y2 = b2;
      }
      const r = p.r, a = X2 / r[0], b = Y2 / r[1], c = Z2 / r[2];
      const k0 = Math.sqrt(a * a + b * b + c * c);
      if (k0 < 0.02) return -Math.min(r[0], r[1], r[2]);
      const d = a / r[0], e = b / r[1], f = c / r[2];
      return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
    }
    if (p.t === 1) {
      const { a, ba, l2, rr, a2, il2 } = p;
      const px2 = x - a[0], py = y - a[1], pz = z - a[2];
      const Y2 = px2 * ba[0] + py * ba[1] + pz * ba[2], Z2 = Y2 - l2;
      const u = px2 * l2 - ba[0] * Y2, v = py * l2 - ba[1] * Y2, w = pz * l2 - ba[2] * Y2;
      const x2 = u * u + v * v + w * w, y2 = Y2 * Y2 * l2, z2 = Z2 * Z2 * l2, k2 = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(Z2) * a2 * z2 > k2) return Math.sqrt(x2 + z2) * il2 - p.r2;
      if (Math.sign(Y2) * a2 * y2 < k2) return Math.sqrt(x2 + y2) * il2 - p.r1;
      return (Math.sqrt(x2 * a2 * il2) + Y2 * rr) * il2 - p.r1;
    }
    const X = x - p.c[0], Y = (y - p.c[1]) / p.sy, Z = z - p.c[2], q = Math.sqrt(X * X + Z * Z) - p.R0;
    return (Math.sqrt(q * q + Y * Y) - p.r) * Math.min(1, p.sy);
  }
  function field(prims, x, y, z) {
    let d = 1e9;
    for (let i = 0; i < prims.length; i++) {
      const e = dist(prims[i], x, y, z), k2 = prims[i].k;
      const h = k2 - Math.abs(d - e);
      d = Math.min(d, e);
      if (h > 0) d -= h * h / k2 * 0.25;
    }
    return d;
  }
  function bounds(prims) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const add = (c, r) => {
      for (let i = 0; i < 3; i++) {
        lo[i] = Math.min(lo[i], c[i] - r[i]);
        hi[i] = Math.max(hi[i], c[i] + r[i]);
      }
    };
    for (const p of prims) {
      if (p.t === 0 || p.t === 3) {
        const m = p.m ? Math.hypot(...p.r) : 0;
        add(p.c, p.m ? [m, m, m] : p.r);
      } else if (p.t === 1) {
        add(p.a, [p.r1, p.r1, p.r1]);
        add(p.end, [p.r2, p.r2, p.r2]);
      } else add(p.c, [p.R0 + p.r, p.r, p.R0 + p.r]);
    }
    return [lo, hi];
  }
  function front(prims, x, y, z0 = 1.6) {
    let z = z0;
    for (let i = 0; i < 90; i++) {
      const d = field(prims, x, y, z);
      if (d < 6e-4) break;
      z -= d * 0.7;
    }
    return { p: [x, y, z], n: grad(prims, x, y, z) };
  }
  function grad(prims, x, y, z, e = 4e-3) {
    const a = field(prims, x + e, y, z) - field(prims, x - e, y, z);
    const b = field(prims, x, y + e, z) - field(prims, x, y - e, z);
    const c = field(prims, x, y, z + e) - field(prims, x, y, z - e);
    const l = Math.hypot(a, b, c) || 1;
    return [a / l, b / l, c / l];
  }
  function skin(prims, paints, cell) {
    const [lo, hi] = bounds(prims), pad = cell * 2.5;
    const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i] + pad * 2) / cell / 4) * 4 + 1);
    const o = lo.map((v) => v - pad), [nx, ny, nz] = n, sx = 1, sy = nx, sz = nx * ny;
    const g = new Float32Array(nx * ny * nz).fill(1);
    const half = cell * 2, reach = half * 1.7321 * 1.35;
    for (let k2 = 0; k2 < nz - 1; k2 += 4) for (let j = 0; j < ny - 1; j += 4) for (let i = 0; i < nx - 1; i += 4) {
      const c = field(prims, o[0] + i * cell + half, o[1] + j * cell + half, o[2] + k2 * cell + half);
      if (Math.abs(c) > reach) {
        if (c < 0) for (let c3 = 0; c3 <= 4; c3++) for (let c2 = 0; c2 <= 4; c2++) for (let c1 = 0; c1 <= 4; c1++) {
          const q = (k2 + c3) * sz + (j + c2) * sy + i + c1;
          if (g[q] === 1) g[q] = -1;
        }
        continue;
      }
      for (let c3 = 0; c3 <= 4; c3++) for (let c2 = 0; c2 <= 4; c2++) for (let c1 = 0; c1 <= 4; c1++)
        g[(k2 + c3) * sz + (j + c2) * sy + i + c1] = field(prims, o[0] + (i + c1) * cell, o[1] + (j + c2) * cell, o[2] + (k2 + c3) * cell);
    }
    const pos = [], map = new Int32Array(nx * ny * nz).fill(-1), idx = [];
    const edges = [];
    for (let a = 0; a < 8; a++) for (let b = 1; b < 8; b <<= 1) if (!(a & b)) edges.push([a, a | b]);
    const off = [];
    for (let a = 0; a < 8; a++) off.push((a & 1) * sx + (a >> 1 & 1) * sy + (a >> 2 & 1) * sz);
    for (let k2 = 0; k2 < nz - 1; k2++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = k2 * sz + j * sy + i;
      let mask = 0;
      for (let a = 0; a < 8; a++) if (g[q + off[a]] < 0) mask |= 1 << a;
      if (mask === 0 || mask === 255) continue;
      let X = 0, Y = 0, Z = 0, m = 0;
      for (const [a, b] of edges) {
        const u = g[q + off[a]], v = g[q + off[b]];
        if (u < 0 === v < 0) continue;
        const t = u / (u - v);
        X += (a & 1) + t * ((b & 1) - (a & 1));
        Y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1));
        Z += (a >> 2 & 1) + t * ((b >> 2 & 1) - (a >> 2 & 1));
        m++;
      }
      map[q] = pos.length / 3;
      pos.push(o[0] + (i + X / m) * cell, o[1] + (j + Y / m) * cell, o[2] + (k2 + Z / m) * cell);
    }
    const quad = (a, b, c, d, flip) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
    };
    for (let k2 = 1; k2 < nz - 1; k2++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const q = k2 * sz + j * sy + i, s = g[q] < 0;
      if (s !== g[q + sx] < 0) quad(map[q - sy - sz], map[q - sz], map[q], map[q - sy], !s);
      if (s !== g[q + sy] < 0) quad(map[q - sx - sz], map[q - sx], map[q], map[q - sz], !s);
      if (s !== g[q + sz] < 0) quad(map[q - sx - sy], map[q - sy], map[q], map[q - sx], !s);
    }
    const N2 = pos.length / 3, nor = new Float32Array(N2 * 3), col = new Float32Array(N2 * 3), mat = new Float32Array(N2 * 2);
    const si = new Uint8Array(N2 * 4), sw = new Float32Array(N2 * 4), w = new Float32Array(16);
    for (let v = 0; v < N2; v++) {
      let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], nn = grad(prims, x, y, z);
      for (let it = 0; it < 2; it++) {
        const d2 = clamp(field(prims, x, y, z), -cell, cell);
        x -= nn[0] * d2;
        y -= nn[1] * d2;
        z -= nn[2] * d2;
      }
      nn = grad(prims, x, y, z);
      pos[v * 3] = x;
      pos[v * 3 + 1] = y;
      pos[v * 3 + 2] = z;
      nor.set(nn, v * 3);
      let d = 1e9, r = 0, gg = 0, b = 0, fuzz = 1, dmin = 1e9;
      const ds = [];
      for (let i = 0; i < prims.length; i++) {
        const p = prims[i], e = dist(p, x, y, z), kc = p.kc || 0.012;
        ds.push(e);
        dmin = Math.min(dmin, e);
        const t = i ? sat(0.5 + (d - e) / kc * 0.5) : 1;
        r += (p.col[0] - r) * t;
        gg += (p.col[1] - gg) * t;
        b += (p.col[2] - b) * t;
        fuzz += ((p.fuzz ?? 1) - fuzz) * t;
        d = Math.min(d, e);
      }
      for (const p of paints || []) {
        const t = sat(p.f(x, y, z, nn)) * (p.any ? 1 : sat(fuzz * 2 - 1));
        r += (p.col[0] - r) * t;
        gg += (p.col[1] - gg) * t;
        b += (p.col[2] - b) * t;
      }
      let ao = 1;
      for (let i = 1; i <= 4; i++) {
        const h = 0.045 * i * i * 0.55;
        ao -= Math.max(0, h - field(prims, x + nn[0] * h, y + nn[1] * h, z + nn[2] * h)) * 1.15 / (i * 0.9 + 0.4) * 2.2;
      }
      ao = clamp(ao, 0.3, 1);
      col[v * 3] = r * Math.pow(ao, 0.8);
      col[v * 3 + 1] = gg * ao;
      col[v * 3 + 2] = b * Math.pow(ao, 0.95);
      mat[v * 2] = 0;
      mat[v * 2 + 1] = fuzz;
      w.fill(0);
      for (let i = 0; i < prims.length; i++) w[prims[i].bone] += Math.exp(-(ds[i] - dmin) / (prims[i].ws || 0.03));
      let sum = 0;
      for (let c = 0; c < 4; c++) {
        let best = 0;
        for (let i = 1; i < 16; i++) if (w[i] > w[best]) best = i;
        si[v * 4 + c] = best;
        sw[v * 4 + c] = w[best];
        sum += w[best];
        w[best] = 0;
      }
      for (let c = 0; c < 4; c++) sw[v * 4 + c] /= sum;
    }
    return { pos: new Float32Array(pos), nor, col, mat, si, sw, idx };
  }
  var Parts = class {
    constructor() {
      this.pos = [];
      this.nor = [];
      this.col = [];
      this.mat = [];
      this.si = [];
      this.sw = [];
      this.idx = [];
    }
    // 長さゼロの法線を残さない（残ると計算不能な画素が出る）
    fix() {
      for (let i = 0; i < this.nor.length; i += 3) if (!(Math.hypot(this.nor[i], this.nor[i + 1], this.nor[i + 2]) > 0.5)) {
        this.nor[i] = 0;
        this.nor[i + 1] = 1;
        this.nor[i + 2] = 0;
      }
      return this;
    }
    addSkin(s) {
      const o = this.pos.length / 3;
      for (const k2 of ["pos", "nor", "col", "mat", "si", "sw"]) {
        const a = this[k2], b = s[k2];
        for (let i = 0; i < b.length; i++) a.push(b[i]);
      }
      for (let i = 0; i < s.idx.length; i++) this.idx.push(s.idx[i] + o);
      return this;
    }
    // 楕円体。向き n（法線）と、その周りの回転 roll。
    ball(c, r, col, bone, { n = [0, 0, 1], roll = 0, gloss = 0, fuzz = 0, seg = 14 } = {}) {
      const o = this.pos.length / 3, up = Math.abs(n[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
      let X = cross(up, n), l = Math.hypot(...X);
      X = X.map((v) => v / l);
      let Y = cross(n, X);
      if (roll) {
        const cs = Math.cos(roll), sn = Math.sin(roll), A = X.map((v, i) => v * cs + Y[i] * sn), B2 = Y.map((v, i) => v * cs - X[i] * sn);
        X = A;
        Y = B2;
      }
      const rings = Math.max(6, seg >> 1);
      for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
        const th = j / rings * Math.PI, ph = i / seg * Math.PI * 2, s = Math.sin(th);
        const u = s * Math.cos(ph), v = s * Math.sin(ph), w = Math.cos(th);
        const a = u * r[0], b = v * r[1], e = w * r[2], na = u / r[0], nb = v / r[1], ne = w / r[2], nl = Math.hypot(na, nb, ne);
        for (let q = 0; q < 3; q++) {
          this.pos.push(c[q] + X[q] * a + Y[q] * b + n[q] * e);
          this.nor.push((X[q] * na + Y[q] * nb + n[q] * ne) / nl);
        }
        this.vert(col, bone, gloss, fuzz);
      }
      for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
        const a = o + j * (seg + 1) + i, b = a + seg + 1;
        this.idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      return this;
    }
    // 点列に沿った管（口・しっぽ・枝）
    tube(pts, rad, col, bone, { gloss = 0, fuzz = 0, seg = 8 } = {}) {
      const o = this.pos.length / 3, n = pts.length;
      let ref = [0, 0.31, 1];
      for (let j = 0; j < n; j++) {
        const p = pts[j], a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
        let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...T) || 1;
        T = T.map((v) => v / l);
        let X = cross(ref, T);
        l = Math.hypot(...X) || 1;
        X = X.map((v) => v / l);
        const Y = cross(T, X);
        ref = Y;
        const r = typeof rad === "function" ? rad(j / (n - 1)) : rad;
        for (let i = 0; i <= seg; i++) {
          const ph = i / seg * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph);
          for (let q = 0; q < 3; q++) {
            const nn = X[q] * c + Y[q] * s;
            this.pos.push(p[q] + nn * r);
            this.nor.push(nn);
          }
          this.vert(typeof col === "function" ? col(j / (n - 1)) : col, bone, gloss, fuzz);
        }
      }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
        const a = o + j * (seg + 1) + i, b = a + seg + 1;
        this.idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      const r0 = typeof rad === "function" ? rad(0) : rad, r1 = typeof rad === "function" ? rad(1) : rad, c0 = typeof col === "function" ? col(0) : col, c1 = typeof col === "function" ? col(1) : col;
      if (r0 > 4e-3) this.ball(pts[0], [r0, r0, r0], c0, bone, { gloss, fuzz, seg: 8 });
      if (r1 > 4e-3) this.ball(pts[n - 1], [r1, r1, r1], c1, bone, { gloss, fuzz, seg: 8 });
      return this;
    }
    cone(p, n, len, r, c0, c1, bone, seg = 5) {
      return this.tube([p, [p[0] + n[0] * len * 0.55, p[1] + n[1] * len * 0.55, p[2] + n[2] * len * 0.55], [p[0] + n[0] * len, p[1] + n[1] * len, p[2] + n[2] * len]], (t) => t < 0.3 ? r : t < 0.7 ? r * 0.6 : 2e-3, (t) => t < 0.7 ? c0 : c1, bone, { seg });
    }
    vert(col, bone, gloss, fuzz) {
      this.col.push(col[0], col[1], col[2]);
      this.mat.push(gloss, fuzz);
      this.si.push(bone, 0, 0, 0);
      this.sw.push(1, 0, 0, 0);
    }
  };
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  // ../../../../../../home/user/261207/games/n01/src/kit.js
  var THREE4 = __toESM(require_three());
  function toGeo(P) {
    P.fix();
    const g = new THREE4.BufferGeometry(), f = (n, a, k2) => g.setAttribute(n, new THREE4.Float32BufferAttribute(a, k2));
    f("position", P.pos, 3);
    f("normal", P.nor, 3);
    f("color", P.col, 3);
    f("aMat", P.mat, 2);
    g.setIndex(P.idx);
    return g;
  }
  var parts = (...fs) => {
    const P = new Parts();
    for (const f of fs) f(P);
    return P;
  };
  function box(P, c, h, col, { rot = 0, yaw = 0, gloss = 0, fuzz = 0 } = {}) {
    const cr = Math.cos(rot), sr = Math.sin(rot), cy = Math.cos(yaw), sy = Math.sin(yaw), T = (x, y, z) => {
      const X = x * cr - y * sr, Y = x * sr + y * cr;
      return [X * cy + z * sy, Y, -X * sy + z * cy];
    };
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
      const n = [0, 0, 0], u = [0, 0, 0], o = P.pos.length / 3;
      n[a] = s;
      u[(a + 1) % 3] = 1;
      const v = cross(n, u), N2 = T(...n);
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = T(...[0, 1, 2].map((k2) => (n[k2] + u[k2] * i + v[k2] * j) * h[k2]));
        P.pos.push(c[0] + p[0], c[1] + p[1], c[2] + p[2]);
        P.nor.push(...N2);
        P.vert(col, 0, gloss, fuzz);
      }
      P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return P;
  }
  function lathe(P, prof, col, { seg = 24, gloss = 0, fuzz = 0, c = [0, 0, 0], tint = null } = {}) {
    const o = P.pos.length / 3;
    prof.forEach((p, j) => {
      const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nr = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
      for (let i = 0; i <= seg; i++) {
        const t = i / seg * TAU, s = Math.sin(t), q = Math.cos(t);
        P.pos.push(c[0] + s * p[0], c[1] + p[1], c[2] + q * p[0]);
        P.nor.push(s * nr, ny, q * nr);
        P.vert(tint ? tint(t, j / (prof.length - 1), p) : p[2] || col, 0, gloss, fuzz);
      }
    });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) {
      const a = o + j * (seg + 1) + i, b = a + seg + 1;
      P.idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    return P;
  }
  var AIR = `
#ifdef USE_FOG
 vec3 airV=normalize(vViewPosition); float airS=max(dot(-airV,normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,uFog+uGlow*pow(airS,7.)*.5,1.-exp(-vFogDepth*uHaze));
#endif`;
  var AIR_U = "uniform vec3 uSunDir,uFog,uGlow; uniform float uHaze;";
  function air(mat, shared2, edit) {
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared2);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + AIR_U).replace("#include <fog_fragment>", AIR);
      edit?.(s);
    };
    mat.customProgramCacheKey = () => "air" + (edit ? edit.toString().length + mat.uuid : "");
    return mat;
  }
  function softMat(shared2, { sway = 0, side, rim = 1 } = {}) {
    const m = new THREE4.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: side ?? 0 });
    air(m, shared2, (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aMat; varying vec2 vMat; uniform float uTime,uWind;").replace("#include <begin_vertex>", `#include <begin_vertex>
 vMat=aMat;
 #if defined(USE_INSTANCING) && ${sway ? 1 : 0}
 { vec3 ip=instanceMatrix[3].xyz; float w=sin(uTime*1.7+ip.x*.35+ip.z*.22)+.5*sin(uTime*3.1+ip.x*.9+position.y*1.4); float k=max(position.y,0.); k*=k; transformed.x+=k*(w*.5+1.3)*uWind*${(+sway).toFixed(4)}; transformed.z+=k*(w*.4+1.)*uWind*${(+sway).toFixed(4)}; }
 #endif`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vMat; uniform vec3 uRim;").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,clamp(vMat.x,0.,1.));").replace("#include <opaque_fragment>", `outgoingLight+=diffuseColor.rgb*uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(2)};
#include <opaque_fragment>`);
    });
    const key = "soft" + sway + rim;
    m.customProgramCacheKey = () => key;
    return m;
  }

  // ../../../../../../home/user/261207/games/n01/src/land.js
  var V3 = THREE5.Vector3;
  var X0 = -256;
  var Z0 = -400;
  var WX = 512;
  var WZ = 430;
  var SEA = -10.6;
  var css = (L, C3, H2, a = 1) => `oklch(${L} ${C3} ${H2} / ${a})`;
  var coast = (x) => -176 + 14 * Math.sin(x * 0.025) + 8 * Math.sin(x * 0.061 + 1) - 26 * smooth(60, 150, Math.abs(x));
  var river = (z) => 46 + 20 * Math.sin(z * 0.032 + 0.4) + 7 * Math.sin(z * 0.083);
  var path = (z) => 2.5 * Math.sin(z * 0.11) + smooth(-20, -76, z) * -16;
  function height(x, z) {
    const r = Math.hypot(x * 0.92, z > 0 ? z * 0.42 : z), hill = Math.exp(-((Math.max(0, r - 5) / 25) ** 2));
    let h = -9.2 * (1 - hill) + fbm(x * 0.022 + 3, 0, z * 0.022, 3) * 3.2 * smooth(24, 60, r);
    h += smooth(120, 215, Math.abs(x)) * (16 + 20 * (noise3(x * 0.013, 3, z * 0.013) + 0.6)) * smooth(-300, -150, z);
    h -= 1.6 * smooth(7, 2, Math.abs(x - river(z))) * smooth(20, 45, r);
    const c = z - coast(x);
    if (c < 26) h = mix(-15, h, smooth(-14, 26, c)) - (c < 8 ? 0 : 0);
    h += fbm(x * 0.16, 1, z * 0.16, 2) * 0.22;
    return h;
  }
  function tuft(P, q, n, w, col, r) {
    const N2 = new V3(...n), U3 = new V3(r() - 0.5, r() - 0.5, r() - 0.5).cross(N2).normalize(), W3 = new V3().crossVectors(N2, U3), o = P.pos.length / 3, a0 = r() * TAU;
    const put = (a, d, h) => {
      const c = Math.cos(a) * d, s = Math.sin(a) * d;
      P.pos.push(q[0] + U3.x * c + W3.x * s + N2.x * h, q[1] + U3.y * c + W3.y * s + N2.y * h, q[2] + U3.z * c + W3.z * s + N2.z * h);
      const m = new V3().copy(N2).addScaledVector(U3, c / w * 0.45).addScaledVector(W3, s / w * 0.45).normalize();
      P.nor.push(m.x, m.y, m.z);
      P.vert(col, 0, 0, 0.3);
    };
    put(0, 0, w * 0.12);
    for (let i = 0; i < 10; i++) put(a0 + i / 10 * TAU, i % 2 ? w * 0.55 : w, i % 2 ? w * 0.1 : w * 0.42);
    for (let i = 0; i < 10; i++) P.idx.push(o, o + 1 + i, o + 1 + (i + 1) % 10);
  }
  var Land = class {
    constructor(scene2, sky2, renderer2) {
      this.scene = scene2;
      this.sky = sky2;
      this.shared = sky2.shared;
      this.renderer = renderer2;
      this.g = new THREE5.Group();
      scene2.add(this.g);
      this.spin = 0;
      this.r = rng(20);
      this.shadows = [];
    }
    h(x, z) {
      return height(x, z);
    }
    // ---- 1. 植える場所を決める ----
    plan() {
      const r = this.r, T = this.trees = [], far2 = (x, z, d) => T.every((t) => Math.hypot(t.x - x, t.z - z) > d), put = (x, z, s, k2) => T.push({ x, z, s, k: k2, y: height(x, z) - 0.1 });
      this.houses = [[-24, -70], [-17, -66], [-9, -67], [-28, -78], [-20, -77], [-11, -76], [-3, -73], [-26, -87], [-17, -88], [-8, -86], [0, -83], [-33, -70], [-36, -82], [4, -92], [-13, -97], [-23, -98], [70, -58], [76, -64], [82, -122], [88, -116], [-78, -52], [-84, -58], [-70, -140], [-63, -144], [-56, -140], [24, -146], [31, -150], [18, -152]].map(([x, z], i) => ({ x, z, y: height(x, z), s: 2.1 + r() * 0.7, a: (r() - 0.5) * 1.1, k: i % 4 }));
      this.mills = [[20, -34, 1.25], [-52, -40, 1.05], [66, -88, 1.3], [-96, -112, 1.25], [-2, -128, 1.1]];
      for (const [x, z, s] of [[-11.5, -9, 1], [-15, -5, 0.8], [12.5, -10, 0.9], [16, -7.5, 1.05], [-17, -14, 1.1], [19, -15, 1.1], [14, 1, 0.72], [-14.5, 3, 0.7]]) put(x, z, s, r() < 0.4 ? 1 : 0);
      const free = (x, z) => this.houses.every((h) => Math.hypot(h.x - x, h.z - z) > 4.5) && this.mills.every((m) => Math.hypot(m[0] - x, m[1] - z) > 6) && Math.abs(x - river(z)) > 6 && Math.abs(x - path(z)) > 3.4 && z - coast(x) > 16;
      for (let i = 0; i < 420 && T.length < 150; i++) {
        const z = -22 - r() * 150, x = (r() - 0.5) * 260, n = noise3(x * 0.04, 9, z * 0.04);
        if (n > 0.02 && free(x, z) && far2(x, z, 2.9)) put(x, z, 0.85 + r() * 0.8, n > 0.3 ? 2 : r() < 0.34 ? 1 : 0);
      }
      for (let i = 0; i < 160 && T.length < 235; i++) {
        const z = -30 - r() * 140, x = river(z) + (r() < 0.5 ? -1 : 1) * (6.4 + r() * 2);
        if (z - coast(x) > 12 && far2(x, z, 3)) put(x, z, 0.9 + r() * 0.5, 1);
      }
      for (let i = 0; i < 240 && T.length < 330; i++) {
        const x = (r() < 0.5 ? -1 : 1) * (115 + r() * 90), z = -40 - r() * 190;
        if (z - coast(x) > 10 && far2(x, z, 3.6)) put(x, z, 1.2 + r() * 1.1, r() < 0.2 ? 0 : 2);
      }
    }
    // ---- 2. 地面の絵 ----
    paint() {
      const S2 = 2048, cv = document.createElement("canvas");
      cv.width = cv.height = S2;
      const c = cv.getContext("2d"), r = rng(5);
      c.setTransform(S2 / WX, 0, 0, S2 / WZ, -X0 * S2 / WX, -Z0 * S2 / WZ);
      c.fillStyle = css(0.76, 0.125, 128);
      c.fillRect(X0, Z0, WX, WZ);
      for (let i = 0; i < 1500; i++) {
        const x = X0 + r() * WX, z = Z0 + r() * WZ, q = 3 + r() * 15, g = c.createRadialGradient(x, z, 0, x, z, q), k2 = r(), col = k2 < 0.4 ? [0.68, 0.13, 135] : k2 < 0.8 ? [0.82, 0.13, 116] : [0.72, 0.1, 150];
        g.addColorStop(0, css(...col, 0.32));
        g.addColorStop(1, css(...col, 0));
        c.fillStyle = g;
        c.fillRect(x - q, z - q, q * 2, q * 2);
      }
      const pal = [[0.86, 0.16, 100], [0.8, 0.15, 122], [0.7, 0.13, 138], [0.9, 0.09, 95], [0.66, 0.1, 60], [0.75, 0.14, 130], [0.82, 0.12, 310]], tul = [[0.66, 0.2, 25], [0.82, 0.13, 355], [0.9, 0.15, 95], [0.96, 0.02, 90], [0.62, 0.17, 330], [0.76, 0.17, 55]];
      c.save();
      c.rotate(-0.2);
      for (let a = -14; a < 15; a++) for (let b = 0; b < 12; b++) {
        const w = 17, h = 11.5, x = a * w + b % 2 * 5, z = -36 - b * h, C1 = Math.cos(-0.2), S1 = Math.sin(-0.2), wx = (x + w / 2) * C1 - (z - h / 2) * S1, wz = (x + w / 2) * S1 + (z - h / 2) * C1;
        if (Math.abs(wx - river(wz)) < 15 || wz - coast(wx) < 24 || Math.abs(wx) > 150 || Math.hypot(wx + 16, wz + 82) < 29 || noise3(wx * 0.02, 5, wz * 0.02) > 0.3 || r() < 0.1) continue;
        const col = pal[r() * pal.length | 0], mw = w - 1.3, mh = h - 1.3, near3 = Math.hypot(wx - 34, wz + 62) < 34 || Math.hypot(wx + 58, wz + 74) < 27 || Math.hypot(wx + 2, wz + 136) < 20;
        c.save();
        c.beginPath();
        c.roundRect(x, z - mh, mw, mh, 1.3);
        c.clip();
        c.fillStyle = css(...col);
        c.fillRect(x, z - mh, mw, mh);
        if (near3) {
          const o = r() * 6 | 0;
          for (let i = 0; i < 9; i++) {
            c.fillStyle = css(...tul[(o + i) % 6]);
            c.fillRect(x, z - mh + i * mh / 9, mw, mh / 9 * 0.8);
            c.fillStyle = css(0.62, 0.13, 140, 0.9);
            c.fillRect(x, z - mh + (i + 0.8) * mh / 9, mw, mh / 9 * 0.2);
          }
        } else {
          const v = r() < 0.5, n = v ? 26 : 15;
          for (let i = 0; i < n; i++) {
            c.fillStyle = css(col[0] - 0.09, col[1], col[2] + 8, 0.55);
            v ? c.fillRect(x + i * mw / n, z - mh, mw / n * 0.4, mh) : c.fillRect(x, z - mh + i * mh / n, mw, mh / n * 0.42);
          }
        }
        const g = c.createLinearGradient(x, z - mh, x + mw * 0.6, z);
        g.addColorStop(0, "rgba(255,255,230,.14)");
        g.addColorStop(1, "rgba(20,60,60,.13)");
        c.fillStyle = g;
        c.fillRect(x, z - mh, mw, mh);
        c.restore();
        for (let i = 0; i < 26; i++) {
          const t2 = r() * (mw + mh), px2 = t2 < mw ? x + t2 : x + mw + 0.3, pz = t2 < mw ? z + 0.2 : z - (t2 - mw);
          c.fillStyle = css(0.52, 0.1, 145, 0.8);
          c.beginPath();
          c.arc(px2, pz, 0.3 + r() * 0.5, 0, TAU);
          c.fill();
        }
      }
      c.restore();
      const line2 = (f, z0, z1, w, st) => {
        c.beginPath();
        for (let z = z0; z >= z1; z -= 1.5) z === z0 ? c.moveTo(f(z), z) : c.lineTo(f(z), z);
        c.lineWidth = w;
        c.strokeStyle = st;
        c.lineCap = c.lineJoin = "round";
        c.stroke();
      };
      line2(river, -20, -190, 11, css(0.7, 0.11, 135));
      line2(river, -20, -190, 8, css(0.88, 0.07, 95));
      line2(river, -20, -190, 6.4, css(0.72, 0.1, 222));
      line2(river, -20, -190, 3.4, css(0.8, 0.08, 210, 0.6));
      const road = (f, a, b, w) => {
        line2(f, a, b, w + 0.9, css(0.7, 0.12, 128, 0.8));
        line2(f, a, b, w, css(0.9, 0.045, 85));
      };
      road(path, 26, -84, 2.1);
      c.fillStyle = css(0.89, 0.045, 82);
      c.beginPath();
      c.ellipse(-15, -81, 15, 13, 0, 0, TAU);
      c.fill();
      c.fillStyle = css(0.93, 0.035, 85);
      c.beginPath();
      c.ellipse(-15, -81, 6, 5.4, 0, 0, TAU);
      c.fill();
      for (const [ax, az, bx, bz] of [[-15, -81, 60, -96], [-15, -81, -80, -56], [-15, -81, 4, -146], [60, -96, 84, -118], [4, -146, -66, -142]]) {
        c.beginPath();
        c.moveTo(ax, az);
        c.quadraticCurveTo((ax + bx) / 2 + (az - bz) * 0.14, (az + bz) / 2 + (bx - ax) * 0.1, bx, bz);
        c.lineWidth = 1.9;
        c.strokeStyle = css(0.9, 0.045, 85);
        c.stroke();
      }
      c.fillStyle = css(0.62, 0.08, 50);
      for (const z of [-88, -122]) {
        c.save();
        c.translate(river(z), z);
        c.rotate(0.12);
        c.fillRect(-5, -1.4, 10, 2.8);
        c.fillStyle = css(0.74, 0.08, 60);
        for (let i = 0; i < 9; i++) c.fillRect(-5 + i * 1.12, -1.2, 0.8, 2.4);
        c.restore();
      }
      for (const t2 of this.trees) if (Math.hypot(t2.x, t2.z) > 24) {
        const s = t2.s * 1.5;
        c.fillStyle = "rgba(24,62,70,.34)";
        c.beginPath();
        c.ellipse(t2.x + s * 0.9, t2.z - s * 0.55, s * 1.5, s * 0.95, -0.5, 0, TAU);
        c.fill();
      }
      for (const h of this.houses) {
        c.fillStyle = "rgba(40,50,80,.32)";
        c.beginPath();
        c.ellipse(h.x + h.s * 0.7, h.z - h.s * 0.4, h.s * 1.3, h.s * 0.95, -0.4, 0, TAU);
        c.fill();
      }
      for (const [o, col] of [[13, css(0.86, 0.07, 92, 0.5)], [10, css(0.93, 0.05, 90)], [2, css(0.87, 0.055, 85)]]) {
        c.beginPath();
        c.moveTo(X0, Z0);
        for (let x = X0; x <= -X0; x += 3) c.lineTo(x, coast(x) + o);
        c.lineTo(-X0, Z0);
        c.fillStyle = col;
        c.fill();
      }
      const t = new THREE5.CanvasTexture(cv);
      t.colorSpace = THREE5.SRGBColorSpace;
      t.anisotropy = 8;
      t.flipY = false;
      t.generateMipmaps = true;
      t.minFilter = THREE5.LinearMipmapLinearFilter;
      this.map = t;
      return cv;
    }
    terrain() {
      const nx = 150, nz = 170, pos = [], nor = [], uv = [], idx = [], fx2 = (i) => {
        const t = i / nx * 2 - 1;
        return Math.sign(t) * (Math.abs(t) * 60 + Math.pow(Math.abs(t), 2.6) * 196);
      }, fz = (j) => {
        const t = j / nz;
        return 30 - t * 90 - Math.pow(t, 2.2) * 275;
      };
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const x = fx2(i), z = fz(j), e = 0.5, h = height(x, z), n = new V3(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
        pos.push(x, h, z);
        nor.push(n.x, n.y, n.z);
        uv.push((x - X0) / WX, (z - Z0) / WZ);
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      const g = new THREE5.BufferGeometry();
      g.setAttribute("position", new THREE5.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE5.Float32BufferAttribute(nor, 3));
      g.setAttribute("uv", new THREE5.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = air(new THREE5.MeshStandardMaterial({ map: this.map, roughness: 1 }), this.shared, (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=position;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vW; uniform float uTime; ${GLSL_NOISE}`).replace("#include <map_fragment>", `#include <map_fragment>
 { float n=vn3(vec3(vW.xz*1.3,1.))*.6+vn3(vec3(vW.xz*4.7,3.))*.4; diffuseColor.rgb*=.86+.28*n;
   vec2 q=vW.xz*.021-uTime*vec2(.012,.016); float cs=smoothstep(.5,.68,vn3(vec3(q,2.))*.65+vn3(vec3(q*2.3,5.))*.35); diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.74,.86),cs*smoothstep(10.,40.,length(vW.xz))); }`);
      });
      this.ground = new THREE5.Mesh(g, m);
      this.ground.receiveShadow = true;
      this.ground.frustumCulled = false;
      this.g.add(this.ground);
      const sm = new THREE5.ShaderMaterial({
        uniforms: this.shared,
        vertexShader: "varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
        fragmentShader: `varying vec3 vW; ${AIR_U} uniform vec3 uSea,uDeep,uSunCol,uMid,uHor; uniform float uTime; ${GLSL_NOISE}
void main(){ vec3 v=vW-cameraPosition; float D=length(v); v/=D; float l=clamp(40./D,.02,1.); vec2 p=vW.xz;
 vec2 g=vec2(0.); float a=1.; for(int i=0;i<3;i++){ float s=.22*pow(2.4,float(i)); vec3 q=vec3(p.x*s*.7+uTime*.12*float(i+1),p.y*s*1.6+uTime*.2,float(i)*5.+uTime*.16); float n=vn3(q); g+=a*vec2(vn3(q+vec3(.4,0.,0.))-n,vn3(q+vec3(0.,.4,0.))-n); a*=.6; }
 vec3 n=normalize(vec3(g.x*.7*l+g.x*.12,1.,g.y*.7*l+g.y*.16)); float f=pow(1.-max(dot(n,-v),0.),4.); vec3 r=reflect(v,n); vec3 sky=mix(uHor,uMid,clamp(r.y*3.,0.,1.));
 float dep=smoothstep(-150.,-420.,vW.z); vec3 c=mix(uSea,uDeep,dep*.75); c=mix(c,sky,clamp(f*.85,0.,.8));
 vec3 s=normalize(uSunDir); float sp=pow(max(dot(normalize(r*vec3(1.,.55,1.)),normalize(s*vec3(1.,.55,1.))),0.),220.); c+=uSunCol*sp*3.2; c+=uGlow*pow(max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(s.x,0.,s.z))),0.),60.)*.55;
 float sh=smoothstep(.62,.8,vn3(vec3(p*.35,uTime*.25))); float co=vW.z+176.-14.*sin(vW.x*.025)-8.*sin(vW.x*.061+1.)+26.*smoothstep(60.,150.,abs(vW.x)); float w=sin(co*.55+uTime*.8+vn3(vec3(p*.2,0.))*3.); c=mix(c,vec3(.95,.98,1.)*(uSunCol*.3+uHor*.55),smoothstep(.72,.98,w)*smoothstep(-16.,-2.,co)*.7*(.4+.6*sh));
 c=mix(c,uFog+uGlow*pow(max(dot(v,s),0.),7.)*.5,1.-exp(-D*uHaze*.8)); gl_FragColor=vec4(c,1.); }`
      });
      const sg = new THREE5.PlaneGeometry(6e3, 3e3, 1, 1).rotateX(-PI / 2);
      this.sea = new THREE5.Mesh(sg, sm);
      this.sea.position.set(0, SEA, -1645);
      this.sea.frustumCulled = false;
      this.g.add(this.sea);
    }
    // ---- 3. 木・家・風車 ----
    props() {
      const sh = this.shared, matT = softMat(sh, { sway: 0.011 }), mat = this.mat = softMat(sh), M = new THREE5.Matrix4(), Qt2 = new THREE5.Quaternion(), up = new V3(0, 1, 0), r = rng(77);
      const wood = lch(0.5, 0.06, 55), canopy = (seed, a, b, cell) => baked(`tree-${seed}-${cell}`, () => {
        const q2 = rng(seed), p = [C([0, 0, 0], [0, 1.1, 0], 0.17, 0.1, wood, 0, { k: 0.06 })];
        for (let i = 0; i < 9; i++) {
          const t = i / 9 * TAU, y = i < 6 ? 1.35 + q2() * 0.3 : 2 + q2() * 0.35, d = i < 6 ? 0.55 : 0.24;
          p.push(E([Math.cos(t) * d, y, Math.sin(t) * d], [0.52 + q2() * 0.14, 0.46 + q2() * 0.12, 0.52 + q2() * 0.14], i % 3 ? a : b, 0, { k: 0.12, kc: 0.3 }));
        }
        return toGeo(new Parts().addSkin(skin(p, [{ col: b, f: (x, y, z, n) => y > 1 ? sat(n[1]) * 0.75 : 0 }], cell)));
      });
      const near3 = (t) => Math.hypot(t.x, t.z) < 46, geos = [0.115, 0.24].flatMap((c) => [canopy(3, lch(0.63, 0.135, 138), lch(0.78, 0.15, 122), c), canopy(9, lch(0.8, 0.1, 355), lch(0.92, 0.055, 350), c), canopy(15, lch(0.55, 0.11, 146), lch(0.68, 0.135, 134), c)]);
      this.treeMesh = geos.map((g, q2) => {
        const k2 = q2 % 3, L = this.trees.filter((t) => t.k === k2 && near3(t) === q2 < 3), m = new THREE5.InstancedMesh(g, matT, L.length);
        L.forEach((t, i) => {
          m.setMatrixAt(i, M.compose(new V3(t.x, t.y, t.z), Qt2.setFromAxisAngle(up, r() * TAU), new V3(t.s, t.s * (0.9 + r() * 0.3), t.s)));
          const v = 0.88 + r() * 0.24;
          m.setColorAt(i, new THREE5.Color(v, v, v));
        });
        m.castShadow = q2 < 3;
        m.receiveShadow = true;
        m.frustumCulled = false;
        this.g.add(m);
        return m;
      });
      const wall = lch(0.95, 0.025, 85), roofs = [lch(0.62, 0.17, 32), lch(0.7, 0.15, 55), lch(0.6, 0.1, 245), lch(0.66, 0.13, 155)];
      roofs.forEach((rc, k2) => {
        const g = baked("house-" + k2, () => {
          const p = [Q([0, 0.42, 0], [0.52, 0.44, 0.66], 0.06, wall, 0), Q([0, 0.84, 0], [0.36, 0.36, 0.64], 0.05, wall, 0, { rot: [0, 0, PI / 4] })];
          for (const s of [1, -1]) p.push(Q([s * 0.33, 1.03, 0], [0.5, 0.07, 0.8], 0.05, rc, 0, { rot: [0, 0, -s * 0.8], k: 0.01, kc: 5e-3 }));
          p.push(Q([0.26, 1.3, -0.25], [0.09, 0.24, 0.09], 0.02, lch(0.7, 0.08, 40), 0, { k: 0.01 }));
          const P = new Parts().addSkin(skin(p, [], 0.085)), win = lch(0.45, 0.07, 240), fr = lch(0.99, 0.01, 90);
          for (const s of [1, -1]) {
            box(P, [0, 0.92, s * 0.675], [0.11, 0.11, 0.02], win, { gloss: 0.7 });
            box(P, [s * 0.535, 0.46, 0.25], [0.02, 0.13, 0.11], win, { gloss: 0.7 });
            box(P, [s * 0.535, 0.46, -0.25], [0.02, 0.13, 0.11], win, { gloss: 0.7 });
          }
          box(P, [0, 0.28, 0.675], [0.13, 0.24, 0.025], lch(0.55, 0.1, 45));
          box(P, [-0.3, 0.46, 0.675], [0.09, 0.11, 0.02], win, { gloss: 0.7 });
          box(P, [0.3, 0.46, 0.675], [0.09, 0.11, 0.02], win, { gloss: 0.7 });
          void fr;
          return toGeo(P);
        });
        const L = this.houses.filter((h) => h.k === k2), m = new THREE5.InstancedMesh(g, mat, L.length);
        L.forEach((h, i) => m.setMatrixAt(i, M.compose(new V3(h.x, h.y - 0.1, h.z), Qt2.setFromAxisAngle(up, h.a), new V3(h.s, h.s, h.s))));
        m.receiveShadow = true;
        m.frustumCulled = false;
        this.g.add(m);
      });
      const tower = parts((P) => {
        const w = lch(0.96, 0.02, 85), red = lch(0.6, 0.17, 30);
        lathe(P, [[1.5, -1, w], [1.42, 0, w], [1.2, 2.4, w], [0.95, 5.6, w], [0.95, 5.62, lch(0.75, 0.06, 60)], [1.12, 5.62, lch(0.75, 0.06, 60)], [1.12, 5.78, lch(0.75, 0.06, 60)], [0.98, 5.8, red], [0.94, 6.2, red], [0.72, 6.75, red], [0.38, 7.1, red], [0.02, 7.2, red]], w, { seg: 28 });
        for (const y of [1.6, 3.6]) box(P, [0, y, 1.32 - y * 0.08], [0.2, 0.28, 0.06], lch(0.45, 0.07, 240), { gloss: 0.7 });
        box(P, [0, 0.45, 1.44], [0.36, 0.62, 0.08], lch(0.55, 0.12, 45));
        P.tube([[0, 6.2, 0.4], [0, 6.2, 1.5]], 0.13, lch(0.5, 0.06, 50), 0);
      }), blade = parts((P) => {
        const wd = lch(0.55, 0.07, 50), cl = [lch(0.97, 0.02, 90), lch(0.72, 0.17, 30), lch(0.97, 0.02, 90), lch(0.72, 0.17, 30)];
        P.ball([0, 0, 0.1], [0.24, 0.24, 0.16], lch(0.7, 0.15, 60), 0);
        for (let i = 0; i < 4; i++) {
          const a = i * PI / 2, R2 = (x, y, z) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
          box(P, R2(0, 1.9, 0), [0.06, 1.9, 0.05], wd, { rot: a });
          box(P, R2(0.42, 2.2, 0.02), [0.34, 1.45, 0.012], cl[i], { rot: a });
          for (let j = 0; j < 6; j++) box(P, R2(0.42, 0.85 + j * 0.54, 0.045), [0.37, 0.025, 0.015], wd, { rot: a });
          box(P, R2(0.79, 2.2, 0.04), [0.025, 1.46, 0.02], wd, { rot: a });
        }
      });
      const tg = toGeo(tower), bg = toGeo(blade), tm = new THREE5.InstancedMesh(tg, mat, this.mills.length);
      tm.castShadow = tm.receiveShadow = true;
      tm.frustumCulled = false;
      this.blades = new THREE5.InstancedMesh(bg, mat, this.mills.length);
      this.blades.castShadow = true;
      this.blades.frustumCulled = false;
      this.millM = this.mills.map(([x, z, s], i) => {
        const a = (r() - 0.5) * 0.5 - x * 4e-3, y = height(x, z) - 0.1;
        tm.setMatrixAt(i, M.compose(new V3(x, y, z), Qt2.setFromAxisAngle(up, a), new V3(s, s, s)));
        return { x, y, z, s, a, sp: 1, base: M.clone(), ph: r() * 6 };
      });
      this.g.add(tm, this.blades);
      const isl = new Parts(), q = rng(4);
      for (const [x, z, w, h] of [[-190, -430, 74, 26], [-120, -470, 40, 15], [170, -520, 96, 36], [250, -480, 60, 20], [70, -700, 60, 15], [-330, -620, 120, 44], [400, -700, 150, 52]]) for (let i = 0; i < 5; i++) isl.ball([x + (q() - 0.5) * w * 0.9, SEA - 2, z + (q() - 0.5) * 20], [w * (0.28 + q() * 0.2), h * (0.55 + q() * 0.5), 20 + q() * 12], lch(0.62 + q() * 0.06, 0.1, 140), 0, { n: [0, 0, 1], seg: 20 });
      lathe(isl, [[3.4, 0], [2.4, 16], [3.2, 16.1], [3.2, 17], [1.8, 17.1], [1.8, 20], [2.4, 20.1], [0.1, 23]], 0, { c: [-104, 1, -452], seg: 16, tint: (t, u, p) => p[1] > 19.9 || Math.floor(p[1] / 5.4) % 2 ? lch(0.62, 0.18, 28) : lch(0.97, 0.01, 90) });
      this.g.add(new THREE5.Mesh(toGeo(isl), mat));
      const boat = parts((P) => {
        P.ball([0, 0, 0], [1.9, 0.62, 0.75], lch(0.62, 0.15, 35), 0, { seg: 16 });
        box(P, [0, 0.32, 0], [1.6, 0.06, 0.55], lch(0.85, 0.07, 75));
        P.tube([[0, 0.3, 0], [0, 4.4, 0]], 0.06, lch(0.6, 0.06, 60), 0);
        for (const s of [1, -1]) {
          const o = P.pos.length / 3;
          for (const [x, y] of [[s * 0.12, 0.9], [s * (s > 0 ? 1.9 : 1.4), 0.95], [s * 0.1, 4.2]]) {
            P.pos.push(x, y, s * 0.05);
            P.nor.push(0, 0.1, 0.995);
            P.vert(lch(0.98, 0.015, 85), 0, 0, 0);
          }
          P.idx.push(o, s > 0 ? o + 1 : o + 2, s > 0 ? o + 2 : o + 1, o, s > 0 ? o + 2 : o + 1, s > 0 ? o + 1 : o + 2);
        }
      });
      this.boatL = Array.from({ length: 9 }, (_, i) => ({ x: -110 + i * 29 + q() * 14, z: -214 - q() * 90 - i % 3 * 26, s: 1.9 + q() * 0.8, v: (q() < 0.5 ? -1 : 1) * (0.7 + q() * 0.6), ph: q() * 6 }));
      this.boats = new THREE5.InstancedMesh(toGeo(boat), mat, 9);
      this.boats.frustumCulled = false;
      this.g.add(this.boats);
    }
    // ---- 4. 丘の上の草と花 ----
    meadow() {
      const r = rng(8), N2 = 21e3, g = new THREE5.InstancedBufferGeometry(), pos = [], idx = [], S2 = 3;
      for (let j = 0; j <= S2; j++) for (const s of j === S2 ? [0] : [-1, 1]) pos.push(s * (1 - j / S2 * 0.75), j / S2, 0);
      idx.push(0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6);
      g.setAttribute("position", new THREE5.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      const a = new Float32Array(N2 * 4), b = new Float32Array(N2 * 3);
      let n = 0;
      while (n < N2) {
        const z = 19.2 - Math.pow(r(), 1.25) * 34, w = 7 + (19 - z) * 0.52, x = (r() - 0.5) * 2 * w;
        if (Math.abs(x - path(z)) < 1 + r() * 0.5 && z < 30) {
          if (r() > 0.06) continue;
        }
        if (noise3(x * 0.35, 2, z * 0.35) < -0.35 && r() < 0.5) continue;
        a.set([x, height(x, z) - 0.02, z, r() * TAU], n * 4);
        b.set([0.24 + r() * 0.3 + 0.14 * noise3(x * 0.5, 7, z * 0.5), r(), noise3(x * 0.22, 4, z * 0.22) * 0.5 + 0.5], n * 3);
        n++;
      }
      g.setAttribute("aI", new THREE5.InstancedBufferAttribute(a, 4));
      g.setAttribute("aV", new THREE5.InstancedBufferAttribute(b, 3));
      g.instanceCount = N2;
      const m = air(new THREE5.MeshStandardMaterial({ roughness: 1, side: THREE5.DoubleSide }), this.shared, (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec4 aI; attribute vec3 aV; varying vec3 vG; uniform float uTime,uWind; ${GLSL_NOISE}`).replace("#include <beginnormal_vertex>", "vec3 objectNormal=vec3(0.,1.,.12);").replace("#include <begin_vertex>", `float t=position.y; vec2 q=aI.xz*.16-uTime*vec2(.55,.75)*(.7+uWind); float gu=vn3(vec3(q,1.)); float be=(.16+uWind*(.28+gu*1.25))*t*t; float c=cos(aI.w),sn=sin(aI.w); vec3 transformed=vec3(position.x*c,0.,position.x*sn)*(.026+.018*aV.y); transformed.y=t*aV.x*(1.-be*.38); transformed.xz+=(vec2(.6,.8)*be+vec2(c,sn)*.14*t)*aV.x*1.5; transformed.x+=sin(uTime*6.+aI.x*5.)*.012*t*t; transformed+=aI.xyz;
 vG=vec3(t,aV.y,aV.z+gu*.55*t);`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vG;").replace("#include <color_fragment>", `vec3 lo=vec3(${lch(0.6, 0.13, 137).map((v) => v.toFixed(3))}),hi=vec3(${lch(0.86, 0.16, 118).map((v) => v.toFixed(3))}),wa=vec3(${lch(0.9, 0.12, 104).map((v) => v.toFixed(3))}); diffuseColor.rgb=mix(lo,mix(hi,wa,clamp(vG.z-.45,0.,1.)*.7),clamp(vG.x*1.05,0.,1.))*(.86+.26*vG.y);`).replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;").replace("#include <opaque_fragment>", "outgoingLight+=diffuseColor.rgb*vG.x*max(dot(normalize(vViewPosition),-normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.)*.3;\n#include <opaque_fragment>");
      });
      this.grass = new THREE5.Mesh(g, m);
      this.grass.frustumCulled = false;
      this.grass.receiveShadow = true;
      this.g.add(this.grass);
      const stem = lch(0.62, 0.13, 138), petal = (P, a2, r0, r1, w, y0, y1, up) => {
        const o = P.pos.length / 3, c = Math.cos(a2), s = Math.sin(a2), n2 = new V3(c * (1 - up), up + 0.1, s * (1 - up)).normalize();
        for (const [r2, h, k2] of [[r0, y0, 0], [(r0 + r1) / 2, (y0 + y1) / 2, -w], [r1, y1, 0], [(r0 + r1) / 2, (y0 + y1) / 2, w]]) {
          P.pos.push(c * r2 - s * k2, h, s * r2 + c * k2);
          P.nor.push(n2.x, n2.y, n2.z);
          P.vert([1, 1, 1], 0, 0, 0);
        }
        P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }, stalk = (P, h, w) => {
        for (const q of [0, PI / 2]) {
          const o = P.pos.length / 3, c = Math.cos(q) * w, s = Math.sin(q) * w;
          for (const [k2, y] of [[-1, 0], [1, 0], [1, h], [-1, h]]) {
            P.pos.push(c * k2, y, s * k2);
            P.nor.push(0, 0.9, 0.4);
            P.vert(stem, 0, 0, 0);
          }
          P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
        }
      }, fl = [
        parts((P) => {
          stalk(P, 0.4, 0.014);
          const o = P.col.length;
          for (const a2 of [0.3, 2.6]) petal(P, a2, 0.01, 0.13, 0.035, 0.02, 0.3, 0.5);
          for (let i = o; i < P.col.length; i++) P.col[i] = stem[i % 3];
          lathe(P, [[5e-3, 0.37], [0.07, 0.4], [0.092, 0.46], [0.082, 0.53]], [1, 1, 1], { seg: 9 });
          for (let i = 0; i < 6; i++) petal(P, i / 6 * TAU, 0.078, 0.062, 0.046, 0.5, 0.6, 0.1);
        }),
        parts((P) => {
          stalk(P, 0.24, 9e-3);
          for (let i = 0; i < 8; i++) petal(P, i / 8 * TAU, 0.02, 0.12, 0.032, 0.245, 0.27, 1);
          lathe(P, [[0.038, 0.25], [0.03, 0.275], [2e-3, 0.285]], lch(0.86, 0.17, 88), { seg: 8 });
        })
      ];
      const cols = [[lch(0.64, 0.21, 25), lch(0.84, 0.12, 355), lch(0.9, 0.16, 95), lch(0.97, 0.02, 90), lch(0.7, 0.17, 330)], [lch(0.98, 0.01, 95), lch(0.86, 0.09, 320), lch(0.9, 0.15, 95), lch(0.82, 0.09, 250)]], M = new THREE5.Matrix4(), Qt2 = new THREE5.Quaternion(), mat = softMat(this.shared, { sway: 0.55, side: THREE5.DoubleSide });
      fl.forEach((P, k2) => {
        const n2 = k2 ? 420 : 150, m2 = new THREE5.InstancedMesh(toGeo(P), mat, n2), cl = Array.from({ length: k2 ? 26 : 11 }, () => [(r() - 0.5) * 26, 14 - r() * 23]);
        let i = 0;
        while (i < n2) {
          const c = cl[r() * cl.length | 0], x = c[0] + (r() + r() - 1) * 2.6, z = c[1] + (r() + r() - 1) * 2.2;
          if (Math.abs(x - path(z)) < 1.5 || Math.hypot(x, z) < 2) continue;
          const s = (k2 ? 1.15 : 1.25) * (0.8 + r() * 0.5);
          m2.setMatrixAt(i, M.compose(new V3(x, height(x, z) - 0.03, z), Qt2.setFromAxisAngle(new V3(0, 1, 0), r() * TAU), new V3(s, s, s)));
          m2.setColorAt(i, new THREE5.Color(...cols[k2][cl.indexOf(c) % cols[k2].length]));
          i++;
        }
        m2.castShadow = k2 === 0;
        m2.receiveShadow = true;
        m2.frustumCulled = false;
        this.g.add(m2);
        (this.flowers ||= []).push(m2);
      });
    }
    // ---- 5. 鳥がとまる大きな桜・柵・かざぐるま・こいのぼり ----
    hilltop() {
      const r = rng(31), sh = this.shared, wood = lch(0.55, 0.06, 50), pale = lch(0.9, 0.035, 80), tx = -7.4, tz = -4.6, ty = height(tx, tz) - 0.15;
      this.perches = [];
      const blobs = [[0, 4.5, 0, 1.55], [-1.7, 3.9, 0.3, 1.15], [1.75, 3.95, 0.2, 1.2], [-0.8, 5.5, -0.2, 1.15], [0.95, 5.45, 0.1, 1.1], [0.2, 3.7, 1, 1.05], [0, 3.8, -1.1, 1.1], [-2.5, 3.3, 0.1, 0.75], [2.6, 3.4, 0, 0.75]], p1 = lch(0.79, 0.105, 356), p2 = lch(0.93, 0.05, 350);
      const sg = baked("sakura", () => {
        const P = new Parts().addSkin(skin([C([0, 0, 0], [0.1, 2.2, 0], 0.42, 0.3, wood, 0, { k: 0.2 }), C([0.1, 2, 0], [-1.5, 3.7, 0.2], 0.2, 0.12, wood, 0, { k: 0.1 }), C([0.1, 2, 0], [1.6, 3.8, 0.1], 0.2, 0.12, wood, 0, { k: 0.1 }), C([0, 0.1, 0], [-0.6, -0.1, 0.3], 0.22, 0.08, wood, 0, { k: 0.2 }), C([0, 0.1, 0], [0.6, -0.1, 0.35], 0.22, 0.08, wood, 0, { k: 0.2 }), ...blobs.map((b) => E([b[0], b[1], b[2]], [b[3], b[3] * 0.82, b[3]], p1, 0, { k: 0.3, kc: 0.1 }))], [{ col: p2, f: (x, y, z, n) => y > 2.8 ? sat(n[1] * 0.9 + 0.1) : 0 }], 0.2));
        for (let i = 0; i < 3800; i++) {
          const b = blobs[r() * blobs.length | 0], u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), n = [Math.cos(a) * s, u, Math.sin(a) * s], q = [b[0] + n[0] * b[3] * 1.02, b[1] + n[1] * b[3] * 0.84, b[2] + n[2] * b[3] * 1.02];
          if (blobs.some((o) => o !== b && Math.hypot(q[0] - o[0], (q[1] - o[1]) / 0.82, q[2] - o[2]) < o[3] * 0.96)) continue;
          const w = 0.12 + r() * 0.15, k2 = sat(0.4 + n[1] * 0.5 + (r() - 0.5) * 0.8);
          tuft(P, q, n, w, p1.map((v, j) => mix(v * 0.92, p2[j], k2)), r);
        }
        return toGeo(P);
      });
      const tree = new THREE5.Mesh(sg, softMat(sh, { side: THREE5.DoubleSide }));
      tree.position.set(tx, ty, tz);
      tree.castShadow = tree.receiveShadow = true;
      this.g.add(tree);
      this.sakura = tree;
      this.sakuraTop = new V3(tx, ty + 4.4, tz);
      for (const [bx, by, bz, br] of blobs) for (const a of [0, -1, 1, -0.5, 0.5]) {
        if (this.perches.length > 17) break;
        const q = [bx + Math.sin(a) * br * 0.75, by + Math.cos(a) * br * 0.8, bz + br * 0.35];
        if (blobs.some((o) => Math.hypot(q[0] - o[0], (q[1] - o[1]) / 0.82, q[2] - o[2]) < o[3] * 0.92)) continue;
        if (this.perches.every((o) => Math.hypot(o.x - tx - q[0], o.y - ty - q[1]) > 0.72)) this.perches.push(new V3(tx + q[0], ty + q[1] + 0.02, tz + q[2]));
      }
      const F = new Parts(), post2 = [];
      for (let i = 0; i <= 9; i++) {
        const x = -4.6 + i * 1.28, z = -3.6 - 0.035 * (x - 1) * (x - 1) * 0.6;
        post2.push([x, height(x, z), z]);
      }
      post2.forEach(([x, y, z], i) => {
        box(F, [x, y + 0.5, z], [0.085, 0.62, 0.085], pale, { yaw: r() * 0.3, rot: (r() - 0.5) * 0.06 });
        F.ball([x, y + 1.13, z], [0.1, 0.06, 0.1], pale, 0, { seg: 8 });
        if (i) {
          const q = post2[i - 1];
          for (const h of [0.45, 0.9]) F.tube([[q[0], q[1] + h, q[2]], [x, y + h, z]], 0.05, pale, 0, { seg: 7 });
        }
      });
      for (let i = 0; i < 9; i++) {
        const a = post2[i], b = post2[i + 1];
        this.perches.push(new V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.95, (a[2] + b[2]) / 2));
      }
      this.posts = post2;
      const fm = new THREE5.Mesh(toGeo(F), this.mat);
      fm.castShadow = fm.receiveShadow = true;
      this.g.add(fm);
      const pw = parts((P) => {
        const c = [lch(0.68, 0.18, 25), lch(0.86, 0.16, 92), lch(0.7, 0.13, 235), lch(0.75, 0.15, 145), lch(0.78, 0.13, 350), lch(0.75, 0.16, 55), lch(0.66, 0.15, 300), lch(0.82, 0.1, 195)];
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU, o = P.pos.length / 3, L = [[0, 0, 0.02], [0.13, 0.02, 0.1], [0.42, 0.02, 0.05], [0.38, 0.22, -0.02], [0.17, 0.15, 0]];
          for (const [x, y, z] of L) {
            P.pos.push(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z);
            const n = new V3(-0.3 * Math.sin(a), 0.3 * Math.cos(a), 1).normalize();
            P.nor.push(n.x, n.y, n.z);
            P.vert(c[i], 0, 0.3, 0);
          }
          P.idx.push(o, o + 1, o + 4, o + 1, o + 2, o + 3, o + 1, o + 3, o + 4);
        }
        P.ball([0, 0, 0.06], [0.06, 0.06, 0.04], [1, 1, 0.95], 0, { gloss: 0.8, seg: 10 });
      });
      this.pin = [[-3, 1.6, 1], [3.4, 0.6, 1.15], [5.2, 1.9, 0.9], [-5.2, 0.5, 0.95], [7.2, -0.2, 1.1], [2.5, -3.9, 0.9]].map(([x, z, s], i) => ({ x, z, s, y: height(x, z), h: 1.15 * s + (i === 5 ? 0.4 : 0), sp: 3 + i * 0.3, a: i }));
      const sticks = new Parts();
      for (const p of this.pin) sticks.tube([[p.x, p.y - 0.1, p.z], [p.x, p.y + p.h, p.z]], 0.032, pale, 0, { seg: 7 });
      const sm = new THREE5.Mesh(toGeo(sticks), this.mat);
      sm.castShadow = true;
      this.g.add(sm);
      this.pinM = new THREE5.InstancedMesh(toGeo(pw), softMat(sh, { side: THREE5.DoubleSide }), this.pin.length);
      this.pinM.castShadow = true;
      this.pinM.frustumCulled = false;
      this.g.add(this.pinM);
      const kx = 9.6, kz = -6.2, ky = height(kx, kz), pole = parts((P) => {
        P.tube([[kx, ky - 0.2, kz], [kx, ky + 8.6, kz]], 0.07, pale, 0, { seg: 8 });
        P.ball([kx, ky + 8.75, kz], [0.18, 0.18, 0.18], lch(0.84, 0.15, 88), 0, { gloss: 0.9 });
      }), pm = new THREE5.Mesh(toGeo(pole), this.mat);
      pm.castShadow = true;
      this.g.add(pm);
      this.pole = new V3(kx, ky, kz);
      this.perches.push(new V3(kx, ky + 8.9, kz));
      const koi = parts((P) => [[lch(0.38, 0.05, 265), lch(0.72, 0.05, 250), 1.25, 7.9], [lch(0.62, 0.2, 25), lch(0.86, 0.1, 40), 1.02, 6.7], [lch(0.62, 0.14, 245), lch(0.85, 0.07, 220), 0.84, 5.7]].forEach(([c, c2, s, y]) => {
        const n = 26, seg = 14, o = P.pos.length / 3, w = lch(0.98, 0.01, 90);
        for (let j = 0; j <= n; j++) for (let i = 0; i <= seg; i++) {
          const t = j / n, a = i / seg * TAU, R2 = s * (t < 0.82 ? 0.36 * (1 - t * 0.42) : 0.36 * (1 - 0.82 * 0.42) * (1 + (t - 0.82) * 1.2)), fl = t > 0.72 ? Math.max(0.06, 1 - (t - 0.72) * 4.6) : 1, x = Math.cos(a) * R2 * fl, yy = Math.sin(a) * R2 * (t > 0.82 ? 1 + (t - 0.82) * 4 : 1);
          P.pos.push(x, y + yy, t * 3.1 * s);
          P.nor.push(Math.cos(a), Math.sin(a), 0.1);
          const sc = Math.sin(t * 60) * Math.cos(a * 7 + Math.floor(t * 19) * PI) > 0.1, ey = Math.hypot((t - 0.1) * 3.1, (Math.sin(a) - 0.25) * 0.36), k2 = ey < 0.09 ? lch(0.2, 0.02, 0) : ey < 0.17 ? w : t < 0.045 || t > 0.2 && t < 0.235 ? w : Math.sin(a) < -0.6 && t < 0.8 ? w : t > 0.22 && t < 0.8 && sc ? c2 : c;
          P.vert(k2, 0, t * 3.1 * s, 0);
        }
        for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) {
          const a = o + j * (seg + 1) + i, b = a + seg + 1;
          P.idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }));
      const km = air(new THREE5.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE5.DoubleSide }), sh, (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aMat; uniform float uTime,uWind;").replace("#include <begin_vertex>", `#include <begin_vertex>
 float t=aMat.x; float w=uTime*(4.+uWind*2.5)-t*2.1+position.y; float dr=mix(1.,.12,clamp(uWind*1.35,0.,1.)); transformed.y+=sin(w)*.13*t-dr*t*t*.24; transformed.x+=cos(w*.8)*.14*t+t*.62;`);
      });
      this.koi = new THREE5.Mesh(toGeo(koi), km);
      this.koi.position.set(kx + 0.08, ky, kz + 0.1);
      this.koi.castShadow = true;
      this.koi.frustumCulled = false;
      this.g.add(this.koi);
    }
    // ---- 動き ----
    gust(i) {
      this.pin[i].sp += 16;
    }
    update(dt, camY, wind) {
      this.t = (this.t || 0) + dt;
      const M = new THREE5.Matrix4(), N2 = new THREE5.Matrix4(), q = new THREE5.Quaternion(), z = new V3(0, 0, 1), up = new V3(0, 1, 0);
      this.g.visible = camY < 66;
      if (!this.g.visible) return;
      const near3 = camY < 34;
      this.grass.visible = near3;
      this.flowers.forEach((f) => {
        f.visible = near3;
      });
      if (camY < 45) {
        this.pin.forEach((p, i) => {
          p.sp += (3 + wind * 9 - p.sp) * (1 - Math.exp(-dt * 0.8));
          p.a += p.sp * dt;
          this.pinM.setMatrixAt(i, M.compose(new V3(p.x, p.y + p.h, p.z + 0.05), new THREE5.Quaternion().setFromAxisAngle(up, 0.25).multiply(q.setFromAxisAngle(z, -p.a)), new V3(p.s, p.s, p.s)));
        });
        this.pinM.instanceMatrix.needsUpdate = true;
      }
      this.millM.forEach((m, i) => {
        m.sp += (0.5 + wind * 1.1 - m.sp) * (1 - Math.exp(-dt * 0.6));
        m.ph += m.sp * dt;
        this.blades.setMatrixAt(i, M.copy(m.base).multiply(N2.compose(new V3(0, 6.2, 1.5), q.setFromAxisAngle(z, -m.ph), new V3(1, 1, 1))));
      });
      this.blades.instanceMatrix.needsUpdate = true;
      this.boatL.forEach((b, i) => {
        b.x += b.v * dt;
        if (Math.abs(b.x) > 190) b.v *= -1;
        this.boats.setMatrixAt(i, M.compose(new V3(b.x, SEA + 0.35 + Math.sin(this.t * 1.1 + b.ph) * 0.16, b.z), q.setFromAxisAngle(z, Math.sin(this.t * 0.9 + b.ph) * 0.07), new V3(b.s * Math.sign(b.v), b.s, b.s)));
      });
      this.boats.instanceMatrix.needsUpdate = true;
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/clouds.js
  var THREE7 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/cloudbake.js
  var THREE6 = __toESM(require_three());
  var HX = 1.6;
  var HY = 1;
  var HZ = 1;
  var COLS = 4;
  var ROWS = 4;
  function heap(seed, n, w, h, r0) {
    const r = rng(seed), b = [];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, k2 = Math.cos(t * 1.25), R2 = r0 * (0.62 + 0.5 * k2) * (0.85 + r() * 0.3);
      b.push([t * w, -0.52 + R2 * 0.55, (r() - 0.5) * 0.3, R2]);
      if (k2 > 0.55) b.push([t * w * 0.72 + (r() - 0.5) * 0.2, -0.52 + R2 * 0.9 + h * k2 * (0.5 + r() * 0.5), (r() - 0.5) * 0.34, R2 * (0.62 + r() * 0.3)]);
      if (k2 > 0.8) b.push([t * w * 0.5 + (r() - 0.5) * 0.24, -0.4 + R2 + h * k2 * (0.95 + r() * 0.4), (r() - 0.5) * 0.2, R2 * (0.42 + r() * 0.24)]);
    }
    return b;
  }
  var SHAPES = [
    heap(11, 5, 0.72, 0.26, 0.36),
    heap(23, 8, 1.14, 0.3, 0.36),
    heap(37, 6, 0.74, 0.5, 0.38),
    heap(41, 9, 1.22, 0.1, 0.27),
    heap(59, 7, 0.98, 0.42, 0.4),
    [[0, -0.05, 0, 0.5], [0.3, -0.2, 0.1, 0.34], [-0.32, -0.18, 0.05, 0.36], [0.1, 0.2, 0, 0.32]],
    // くじら
    [[-0.35, -0.05, 0, 0.5], [-0.7, -0.1, 0, 0.42], [0.05, -0.1, 0, 0.44], [0.42, -0.12, 0, 0.32], [0.72, -0.02, 0, 0.22], [0.95, 0.14, 0, 0.17], [1.12, 0.34, 0, 0.16], [1.3, 0.44, 0, 0.13], [0.98, 0.42, 0, 0.14], [0.84, 0.52, 0, 0.11], [-0.52, 0.58, 0, 0.09], [-0.6, 0.74, 0, 0.11], [-0.4, 0.76, 0, 0.1], [-0.1, -0.5, 0.2, 0.18]],
    // うさぎ
    [[0, -0.3, 0, 0.42], [-0.36, -0.48, 0, 0.28], [0.38, -0.46, 0, 0.3], [0, 0.1, 0.05, 0.32], [-0.16, 0.44, 0, 0.13], [-0.19, 0.62, 0, 0.13], [-0.2, 0.78, 0, 0.11], [0.16, 0.44, 0, 0.13], [0.21, 0.62, 0, 0.13], [0.25, 0.78, 0, 0.11], [0.72, -0.42, 0, 0.16]],
    // ハート
    [[-0.32, 0.28, 0, 0.36], [0.32, 0.28, 0, 0.36], [0, 0.05, 0, 0.4], [-0.2, -0.08, 0, 0.34], [0.2, -0.08, 0, 0.34], [0, -0.32, 0, 0.28], [0, -0.56, 0, 0.17], [-0.5, 0.12, 0, 0.22], [0.5, 0.12, 0, 0.22]],
    // あひる
    [[-0.42, 0.36, 0, 0.3], [-0.76, 0.28, 0, 0.14], [-0.88, 0.27, 0, 0.1], [-0.34, 0.02, 0, 0.22], [-0.2, -0.28, 0, 0.38], [0.16, -0.34, 0, 0.42], [0.52, -0.24, 0, 0.32], [0.8, -0.04, 0, 0.19], [0.95, 0.12, 0, 0.12]],
    // ぞう
    [[0.34, -0.02, 0, 0.46], [0.62, -0.04, 0, 0.4], [-0.36, 0.24, 0, 0.38], [-0.12, 0.3, 0.3, 0.27], [-0.05, 0.12, 0.34, 0.24], [-0.74, 0.12, 0, 0.17], [-0.9, -0.06, 0, 0.145], [-1, -0.24, 0, 0.13], [-1.12, -0.38, 0, 0.12], [-1.27, -0.36, 0, 0.11], [-1.36, -0.22, 0, 0.1], [0.08, -0.46, 0, 0.2], [0.76, -0.46, 0, 0.2], [1.03, 0.1, 0, 0.08], [1.13, -0.04, 0, 0.07]],
    // くびながりゅう
    [[0.2, -0.12, 0, 0.42], [0.5, -0.16, 0, 0.36], [-0.2, 0.06, 0, 0.26], [-0.42, 0.28, 0, 0.19], [-0.56, 0.48, 0, 0.16], [-0.66, 0.66, 0, 0.15], [-0.82, 0.72, 0, 0.17], [-0.98, 0.68, 0, 0.11], [0.86, -0.22, 0, 0.24], [1.1, -0.3, 0, 0.17], [1.3, -0.34, 0, 0.12], [1.45, -0.32, 0, 0.08], [-0.02, -0.5, 0, 0.17], [0.52, -0.5, 0, 0.17]],
    // さかな
    [[-0.34, 0, 0, 0.46], [0.04, 0, 0, 0.42], [0.36, 0, 0, 0.29], [0.58, 0, 0, 0.18], [0.8, 0.2, 0, 0.2], [0.97, 0.37, 0, 0.16], [0.8, -0.2, 0, 0.2], [0.97, -0.37, 0, 0.16], [0, 0.48, 0, 0.17], [0.18, 0.52, 0, 0.12], [-0.76, -0.02, 0, 0.19]],
    // ほし
    [[0, 0, 0, 0.42], ...[0, 1, 2, 3, 4].flatMap((k2) => {
      const a = TAU * (0.25 + k2 / 5), c = Math.cos(a), q = Math.sin(a);
      return [[c * 0.44, q * 0.44, 0, 0.25], [c * 0.66, q * 0.66, 0, 0.16], [c * 0.83, q * 0.83, 0, 0.1]];
    })],
    // くま
    [[0, 0.3, 0.05, 0.42], [-0.36, 0.66, 0, 0.17], [0.36, 0.66, 0, 0.17], [0, 0.2, 0.42, 0.2], [0, -0.4, 0, 0.44], [-0.46, -0.22, 0.1, 0.17], [0.46, -0.22, 0.1, 0.17], [-0.36, -0.72, 0.15, 0.2], [0.36, -0.72, 0.15, 0.2]],
    // ちょうちょ
    [[0, 0, 0, 0.15], [0, 0.2, 0, 0.13], [0, -0.2, 0, 0.13], [0, 0.42, 0, 0.11], ...[-1, 1].flatMap((q) => [[q * 0.45, 0.3, 0, 0.38], [q * 0.74, 0.44, 0, 0.26], [q * 0.4, -0.26, 0, 0.3], [q * 0.58, -0.36, 0, 0.2], [q * 0.13, 0.64, 0, 0.06], [q * 0.22, 0.78, 0, 0.07]])]
  ];
  function volume(blobs, [NX, NY, NZ]) {
    const N2 = NX * NY * NZ, sdf = new Float32Array(N2), den = new Float32Array(N2), at = (i, j, k2) => (k2 * NY + j) * NX + i, dx = 2 * HX / NX;
    for (let k2 = 0; k2 < NZ; k2++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = (i + 0.5) / NX * 2 * HX - HX, y = (j + 0.5) / NY * 2 * HY - HY, z = (k2 + 0.5) / NZ * 2 * HZ - HZ;
      let d = 9;
      for (const b of blobs) {
        const e = Math.hypot(x - b[0], y - b[1], (z - b[2]) * 1.05) - b[3], h = Math.max(0.12 - Math.abs(d - e), 0);
        d = Math.min(d, e) - h * h * 2.1;
      }
      d = Math.max(d, (-0.66 - y) * 0.8) + noise3(x * 5, y * 5, z * 5) * 0.055 + noise3(x * 10 + 5, y * 10, z * 10) * 0.03;
      sdf[at(i, j, k2)] = d;
      den[at(i, j, k2)] = sat(-d / 0.1);
    }
    const lit = (axis, sign) => {
      const T = new Float32Array(N2), dim = [NX, NY, NZ], st = [1, NX, NX * NY], n = dim[axis], [u, v] = [0, 1, 2].filter((a) => a !== axis);
      for (let s = 0; s < n; s++) {
        const q2 = sign > 0 ? n - 1 - s : s;
        for (let b = 0; b < dim[v]; b++) for (let a = 0; a < dim[u]; a++) {
          const p = q2 * st[axis] + a * st[u] + b * st[v];
          let t = 1;
          if (s) {
            const o = p + sign * st[axis], l = a ? o - st[u] : o, r = a < dim[u] - 1 ? o + st[u] : o, d = b ? o - st[v] : o, e = b < dim[v] - 1 ? o + st[v] : o;
            t = (T[o] * 2 + T[l] + T[r] + T[d] + T[e]) / 6;
          }
          T[p] = t * Math.exp(-den[p] * dx * 5.2);
        }
      }
      return T;
    };
    const L = [lit(0, 1), lit(0, -1), lit(1, 1), lit(1, -1), lit(2, 1), lit(2, -1)], A = new Uint8Array(N2 * 4), B2 = new Uint8Array(N2 * 4), q = (v) => clamp(v * 255, 0, 255);
    for (let i = 0; i < N2; i++) {
      A[i * 4] = q(L[0][i]);
      A[i * 4 + 1] = q(L[1][i]);
      A[i * 4 + 2] = q(L[2][i]);
      A[i * 4 + 3] = q(sdf[i] * 1.2 + 0.5);
      B2[i * 4] = q(L[3][i]);
      B2[i * 4 + 1] = q(L[4][i]);
      B2[i * 4 + 2] = q(L[5][i]);
    }
    return [A, B2];
  }
  function detail(S2) {
    const out = new Uint8Array(S2 * S2 * S2 * 4), cells = [5, 10, 20].map((n, q) => {
      const r = rng(7 + q), p = [];
      for (let i = 0; i < n * n * n * 3; i++) p.push(r());
      return { n, p };
    });
    for (let k2 = 0; k2 < S2; k2++) for (let j = 0; j < S2; j++) for (let i = 0; i < S2; i++) cells.forEach(({ n, p }, q) => {
      const x = (i + 0.5) / S2 * n, y = (j + 0.5) / S2 * n, z = (k2 + 0.5) / S2 * n, X = x | 0, Y = y | 0, Z = z | 0;
      let m = 9;
      for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        const o = (((Z + c + n) % n * n + (Y + b + n) % n) * n + (X + a + n) % n) * 3, u = X + a + p[o] - x, v = Y + b + p[o + 1] - y, w = Z + c + p[o + 2] - z;
        m = Math.min(m, u * u + v * v + w * w);
      }
      out[((k2 * S2 + j) * S2 + i) * 4 + q] = clamp((1 - Math.sqrt(m)) * 255, 0, 255);
    });
    return tex3(out, S2, S2, S2, THREE6.RepeatWrapping);
  }
  function tex3(d, w, h, z, wrap) {
    const t = new THREE6.Data3DTexture(d, w, h, z);
    t.format = THREE6.RGBAFormat;
    t.type = THREE6.UnsignedByteType;
    t.minFilter = t.magFilter = THREE6.LinearFilter;
    t.unpackAlignment = 1;
    if (wrap) t.wrapS = t.wrapT = t.wrapR = wrap;
    t.needsUpdate = true;
    return t;
  }
  var LOW = { vol: [64, 40, 40], tile: [512, 320], steps: 60, det: 40, hq: 0 };
  var CloudBaker = class {
    constructor(renderer2, q = LOW) {
      this.r = renderer2;
      this.q = q;
      this.scene = new THREE6.Scene();
      this.cam = new THREE6.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const [TW, TH] = q.tile;
      const o = { minFilter: THREE6.LinearMipmapLinearFilter, magFilter: THREE6.LinearFilter, generateMipmaps: true, depthBuffer: false };
      this.rt = [0, 1].map(() => {
        const t = new THREE6.WebGLRenderTarget(TW * COLS, TH * ROWS, o);
        t.texture.anisotropy = 2;
        return t;
      });
      this.mat = new THREE6.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { A: { value: null }, B: { value: null }, D: { value: detail(q.det) }, uW: { value: 0 }, uS: { value: 0 } },
        vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",
        fragmentShader: `precision highp sampler3D; varying vec2 u; uniform sampler3D A,B,D; uniform float uW,uS; float gn,gm;
float shape(vec3 p){ float d=(texture(A,p).a-.5)/1.2; gn=.5; gm=.5; if(d>.16) return d; vec3 q=p*vec3(3.2,2.,2.)+uS*vec3(.37,.61,.13); vec3 w=texture(D,q*.62).rgb; vec3 w2=texture(D,q*1.9+.3).rgb; gn=w.r*.62+w.g*.38; gm=w2.r*.6+w2.g*.4; return d-(gn-.47)*.22-(gm-.5)*.055${q.hq ? "-(w2.b-.5)*.022" : ""}; }
float dens(vec3 p){ return smoothstep(.012,-.05,shape(p)); }
${q.hq ? "float shade(vec3 p, vec3 e){ return exp(-(dens(p+e*.035)*.6+dens(p+e*.085)*.5+dens(p+e*.16)*.3)); }" : ""}
void main(){ float al=0.; vec3 c=vec3(0.); const int N=${q.steps}; float K=1.-pow(.66,60./float(N));
 for(int i=0;i<N;i++){ vec3 p=vec3(u,1.-(float(i)+.5)/float(N)); float d=shape(p); if(d>.012) continue; float n=gn,m=gm;
  float s=smoothstep(.012,-.05,d)*K; if(s<.001) continue; vec3 l=uW<.5?texture(A,p).rgb:texture(B,p).rgb;
  ${q.hq ? `vec3 h=vec3(.3125,.5,.5); vec3 k=uW<.5?vec3(shade(p,vec3(h.x,0.,0.)),shade(p,vec3(-h.x,0.,0.)),shade(p,vec3(0.,h.y,0.))):vec3(shade(p,vec3(0.,-h.y,0.)),shade(p,vec3(0.,0.,h.z)),shade(p,vec3(0.,0.,-h.z)));
  l*=mix(vec3(.42),vec3(1.34),k)*mix(.86,1.06,smoothstep(.24,.76,n));` : "l*=mix(.74,1.12,smoothstep(.24,.76,n))*mix(.95,1.04,m);"}
  c+=min(l,1.)*s*(1.-al); al+=s*(1.-al); if(al>.992) break; }
 float e=smoothstep(0.,.03,u.x)*smoothstep(1.,.97,u.x)*smoothstep(0.,.03,u.y)*smoothstep(1.,.97,u.y);
 gl_FragColor=vec4(c,al)*e; }`
      });
      const quad = new THREE6.Mesh(new THREE6.PlaneGeometry(2, 2), this.mat);
      quad.frustumCulled = false;
      this.scene.add(quad);
    }
    bake(i) {
      const [a, b] = volume(SHAPES[i], this.q.vol), A = tex3(a, ...this.q.vol), B2 = tex3(b, ...this.q.vol), r = this.r, u = this.mat.uniforms, [TW, TH] = this.q.tile, x = i % COLS * TW, y = (i / COLS | 0) * TH;
      u.A.value = A;
      u.B.value = B2;
      u.uS.value = i;
      this.rt.forEach((t, w) => {
        t.viewport.set(x, y, TW, TH);
        t.scissor.set(x, y, TW, TH);
        t.scissorTest = true;
        u.uW.value = w;
        r.setRenderTarget(t);
        const ac = r.autoClear;
        r.autoClear = false;
        r.render(this.scene, this.cam);
        r.autoClear = ac;
        t.scissorTest = false;
        t.viewport.set(0, 0, TW * COLS, TH * ROWS);
      });
      r.setRenderTarget(null);
      A.dispose();
      B2.dispose();
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/clouds.js
  var CLOUD = { small: 0, wide: 1, tall: 2, long: 3, heap: 4, puff: 5, whale: 6, rabbit: 7, heart: 8, duck: 9, elephant: 10, dino: 11, fish: 12, star: 13, bear: 14, butterfly: 15 };
  var CloudAtlas = class {
    constructor(renderer2) {
      this.r = renderer2;
      this.n = SHAPES.length;
      this.rect = Array.from({ length: this.n }, () => new THREE7.Vector4(-1, -1, 1, 1));
    }
    async load(step) {
      const d = clouds();
      if (d) {
        const im = await Promise.all(d.img.map((s) => new Promise((ok, no) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = s;
        }))).catch(() => null);
        if (im) {
          this.combine(im);
          d.rect.forEach((r, i) => this.rect[i].set(...r));
          d.img = null;
          await step();
          return;
        }
      }
      const b = new CloudBaker(this.r);
      for (let i = 0; i < this.n; i++) {
        b.bake(i);
        await step(1 / this.n);
      }
      this.rt = b.rt;
    }
    combine(im) {
      const T = im.map((i) => {
        const t = new THREE7.Texture(i);
        t.minFilter = THREE7.LinearFilter;
        t.generateMipmaps = false;
        t.colorSpace = THREE7.NoColorSpace;
        t.needsUpdate = true;
        return t;
      }), W3 = im[0].width, H2 = im[0].height;
      const m = new THREE7.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { C: { value: null }, M: { value: T[2] } }, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: "varying vec2 u; uniform sampler2D C,M; void main(){ float a=smoothstep(.012,1.,texture2D(M,u).r); gl_FragColor=vec4(texture2D(C,u).rgb*a,a); }" }), q = new THREE7.Mesh(new THREE7.PlaneGeometry(2, 2), m), s = new THREE7.Scene(), c = new THREE7.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      q.frustumCulled = false;
      s.add(q);
      this.rt = [0, 1].map((i) => {
        const t = new THREE7.WebGLRenderTarget(W3, H2, { minFilter: THREE7.LinearMipmapLinearFilter, magFilter: THREE7.LinearFilter, generateMipmaps: true, depthBuffer: false });
        t.texture.anisotropy = 2;
        m.uniforms.C.value = T[i];
        this.r.setRenderTarget(t);
        this.r.render(s, c);
        return t;
      });
      this.r.setRenderTarget(null);
      T.forEach((t) => t.dispose());
      m.dispose();
    }
  };
  var CloudLayer = class {
    constructor(atlas, shared2, max, order) {
      this.max = max;
      this.n = 0;
      const g = this.geo = new THREE7.InstancedBufferGeometry(), q = new THREE7.PlaneGeometry(2, 2);
      g.setIndex(q.index);
      g.setAttribute("position", q.attributes.position);
      this.P = new Float32Array(max * 4);
      this.S = new Float32Array(max * 4);
      this.T = new Float32Array(max * 3).fill(1);
      this.aT = new THREE7.InstancedBufferAttribute(this.T, 3);
      g.setAttribute("aT", this.aT.setUsage(THREE7.DynamicDrawUsage));
      this.aP = new THREE7.InstancedBufferAttribute(this.P, 4);
      this.aS = new THREE7.InstancedBufferAttribute(this.S, 4);
      this.aP.setUsage(THREE7.DynamicDrawUsage);
      this.aS.setUsage(THREE7.DynamicDrawUsage);
      g.setAttribute("aP", this.aP);
      g.setAttribute("aS", this.aS);
      g.instanceCount = 0;
      this.u = { ...shared2, tA: { value: atlas.rt[0].texture }, tB: { value: atlas.rt[1].texture }, uAll: { value: 1 }, uRect: { value: atlas.rect }, uNear: { value: new THREE7.Vector2(3, 11) } };
      const m = new THREE7.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        blending: THREE7.CustomBlending,
        blendSrc: THREE7.OneFactor,
        blendDst: THREE7.OneMinusSrcAlphaFactor,
        blendEquation: THREE7.AddEquation,
        vertexShader: `attribute vec4 aP,aS; attribute vec3 aT; varying vec3 vT; varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform vec3 uSunDir; uniform vec2 uNear;
uniform vec4 uRect[${SHAPES.length}];
void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float f=sign(aS.z), k=floor(abs(aS.z)-.5+.001); vec4 R=uRect[int(k)]; vec2 h=position.xy*.5+.5; vec2 q=vec2(f>0.?mix(R.x,R.z,h.x):mix(R.z,R.x,h.x),mix(R.y,R.w,h.y));
 mv.xy+=vec2(q.x*f,q.y)*aS.xy; gl_Position=projectionMatrix*mv; vU=(vec2(mod(k,${COLS}.),floor(k/${COLS}.))+clamp(q*.5+.5,.004,.996))/vec2(${COLS}.,${ROWS}.);
 vT=aT; vD=-mv.z; vA=aP.w*smoothstep(uNear.x,uNear.y,vD); vF=aS.w; vec3 l=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); vL=vec3(l.x*f,l.yz); vR=normalize(mv.xyz); }`,
        fragmentShader: `varying vec3 vT; varying vec2 vU; varying float vF,vA,vD; varying vec3 vL,vR; uniform sampler2D tA,tB; uniform vec3 uSunCol,uCloudHi,uCloudLo,uFog,uGlow,uSunDir; uniform float uHaze,uAll;
void main(){ vec4 a=texture2D(tA,vU); if(a.a*vA*uAll<.004) discard; vec4 b=texture2D(tB,vU); vec3 A=a.rgb/a.a,B=b.rgb/max(b.a,.001);
 vec3 L=normalize(vL),w=L*L; A=A*(.55+.45*A); B=B*(.55+.45*B); float li=w.x*(L.x>0.?A.r:A.g)+w.y*(L.y>0.?A.b:B.r)+w.z*(L.z>0.?B.g:B.b);
 float to=max(dot(vR,normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.); float back=B.b*max(-L.z,0.);
 vec3 c=uSunCol*(li*.98+.07)+mix(uCloudLo,uCloudHi,clamp(A.b*.62+B.g*.3,0.,1.));
 c+=uSunCol*back*(pow(to,6.)*.55+pow(to,40.)*1.4)*(1.25-a.a*.55);
 c*=vT; float f=1.-exp(-vD*uHaze*vF); c=mix(c,uFog+uGlow*pow(to,7.)*.5,f);
 float al=vA*uAll; gl_FragColor=vec4(c*a.a,a.a)*al; }`
      });
      this.mesh = new THREE7.Mesh(g, m);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = order;
      this.items = [];
    }
    // x,y,z 位置 / w 横幅の半分 / kind 形 / flip 左右反転 / haze かすみ方
    add(o) {
      const c = { a: 1, flip: 1, haze: 1, sx: 1, sy: 1, ...o };
      this.items.push(c);
      return c;
    }
    sort() {
      this.items.sort((a, b) => a.z - b.z);
      return this;
    }
    flush() {
      let n = 0;
      const { P, S: S2 } = this;
      for (const c of this.items) {
        if (c.a <= 3e-3 || n >= this.max) continue;
        const o = n++ * 4;
        P[o] = c.x;
        P[o + 1] = c.y;
        P[o + 2] = c.z;
        P[o + 3] = c.a;
        S2[o] = c.w * c.sx;
        S2[o + 1] = c.w * c.sy * HY / HX;
        S2[o + 2] = c.flip * (c.kind + 1);
        S2[o + 3] = c.haze;
        const t = c.tint, k2 = o / 4 * 3;
        this.T[k2] = t ? t[0] : 1;
        this.T[k2 + 1] = t ? t[1] : 1;
        this.T[k2 + 2] = t ? t[2] : 1;
      }
      this.geo.instanceCount = n;
      this.aP.needsUpdate = this.aS.needsUpdate = this.aT.needsUpdate = true;
      this.mesh.visible = n > 0 && this.u.uAll.value > 3e-3;
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/post.js
  var THREE8 = __toESM(require_three());
  var VS = "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }";
  var Post = class {
    constructor(renderer2) {
      this.r = renderer2;
      this.scene = new THREE8.Scene();
      this.cam = new THREE8.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.quad = new THREE8.Mesh(new THREE8.PlaneGeometry(2, 2));
      this.quad.frustumCulled = false;
      this.scene.add(this.quad);
      const o = { type: THREE8.HalfFloatType, minFilter: THREE8.LinearFilter, magFilter: THREE8.LinearFilter, depthBuffer: false };
      this.main = new THREE8.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: 4 });
      this.main.depthTexture = new THREE8.DepthTexture(4, 4, THREE8.UnsignedIntType);
      this.mips = Array.from({ length: 6 }, () => new THREE8.WebGLRenderTarget(4, 4, o));
      this.ups = Array.from({ length: 5 }, () => new THREE8.WebGLRenderTarget(4, 4, o));
      const mk = (fs, u) => new THREE8.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
      this.down = mk(`varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 a=texture2D(t,u).rgb*.5; a+=texture2D(t,u+px*vec2(1.,1.)).rgb*.125; a+=texture2D(t,u+px*vec2(-1.,1.)).rgb*.125; a+=texture2D(t,u+px*vec2(1.,-1.)).rgb*.125; a+=texture2D(t,u+px*vec2(-1.,-1.)).rgb*.125; if(first>.5){ if(isnan(a.r+a.g+a.b)||isinf(a.r+a.g+a.b)) a=vec3(0.); a=clamp(a,0.,14.); } gl_FragColor=vec4(a,1.); }`, { t: { value: null }, px: { value: new THREE8.Vector2() }, first: { value: 0 } });
      this.up = mk(`varying vec2 u; uniform sampler2D t,b; uniform vec2 px; uniform float k;
void main(){ vec3 a=texture2D(t,u+px*vec2(-1.,0.)).rgb+texture2D(t,u+px*vec2(1.,0.)).rgb+texture2D(t,u+px*vec2(0.,1.)).rgb+texture2D(t,u+px*vec2(0.,-1.)).rgb; a=a*2.+texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb; gl_FragColor=vec4(mix(texture2D(b,u).rgb,a/12.,k),1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE8.Vector2() }, k: { value: 0.6 } });
      this.final = mk(`varying vec2 u; uniform sampler2D t,bl,m1,m2,dep; uniform float exposure,bloom,near,far,focus,range,night,asp,time; uniform vec2 px;
float z(vec2 p){ float d=texture2D(dep,p).r; return near*far/(far-d*(far-near)); }
vec3 film(vec3 x){ // 白い雪が飛びにくい、肩のやわらかいカーブ
 x=max(x,0.); vec3 a=x*(x*2.35+.06), b=x*(x*2.25+.62)+.16; return a/b; }
void main(){
 float d=z(u); float c=clamp((abs(d-focus)-range)/(range*2.2),0.,1.); if(d<focus) c*=1.15; c=min(c,1.)*.95; c*=d>focus?mix(1.,.3,smoothstep(focus,focus+26.,d)):1.;
 vec3 s=texture2D(t,u).rgb; if(isnan(s.r+s.g+s.b)) s=texture2D(m1,u).rgb;
 if(c>.01){ vec2 o=px*3.2; vec3 b=(texture2D(m1,u+o*vec2(.7,.3)).rgb+texture2D(m1,u+o*vec2(-.3,.7)).rgb+texture2D(m1,u+o*vec2(-.7,-.3)).rgb+texture2D(m1,u+o*vec2(.3,-.7)).rgb)*.25; vec3 b2=texture2D(m2,u).rgb; s=mix(s,mix(b,b2,smoothstep(.5,1.,c)*.6),smoothstep(0.,.5,c)); }
 s=mix(s,texture2D(bl,u).rgb,bloom);
 vec2 q=(u-.5)*vec2(asp,1.); float v=1.-dot(q,q)*mix(.2,.36,night); s*=v*exposure;
 s=film(s);
 float l=dot(s,vec3(.2126,.7152,.0722)); s=mix(vec3(l),s,1.12); s=mix(s,s*s*(3.-2.*s),.22);
 s+=vec3(.004,.002,.012)*(1.-l);
 s=clamp(s,0.,1.); s=mix(s*12.92,1.055*pow(max(s,1e-5),vec3(1./2.4))-.055,step(.0031308,s));
 s+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*1.4;
 gl_FragColor=vec4(s,1.); }`, { t: { value: null }, bl: { value: null }, m1: { value: null }, m2: { value: null }, dep: { value: null }, exposure: { value: 1 }, bloom: { value: 0.07 }, near: { value: 0.1 }, far: { value: 200 }, focus: { value: 20 }, range: { value: 7 }, night: { value: 0 }, asp: { value: 1.33 }, time: { value: 0 }, px: { value: new THREE8.Vector2() } });
    }
    size(w, h) {
      this.main.setSize(w, h);
      this.w = w;
      this.h = h;
      let a = w, b = h;
      this.mips.forEach((m, i) => {
        a = Math.max(2, a >> 1);
        b = Math.max(2, b >> 1);
        m.setSize(a, b);
        if (i < 5) this.ups[i].setSize(a, b);
      });
      this.final.uniforms.asp.value = w / h;
      this.final.uniforms.px.value.set(1 / w, 1 / h);
    }
    pass(mat, target2) {
      this.quad.material = mat;
      this.r.setRenderTarget(target2);
      this.r.render(this.scene, this.cam);
    }
    render(scene2, camera2, o) {
      const r = this.r;
      r.setRenderTarget(this.main);
      r.clear();
      r.render(scene2, camera2);
      let src = this.main.texture, w = this.w, h = this.h;
      const d = this.down.uniforms, u = this.up.uniforms, f = this.final.uniforms;
      this.mips.forEach((m, i) => {
        d.t.value = src;
        d.px.value.set(1 / w, 1 / h);
        d.first.value = i ? 0 : 1;
        this.pass(this.down, m);
        src = m.texture;
        w = m.width;
        h = m.height;
      });
      let t = this.mips[5];
      for (let i = 4; i >= 0; i--) {
        u.t.value = t.texture;
        u.b.value = this.mips[i].texture;
        u.px.value.set(1 / t.width, 1 / t.height);
        u.k.value = 0.72;
        this.pass(this.up, this.ups[i]);
        t = this.ups[i];
      }
      f.t.value = this.main.texture;
      f.bl.value = this.ups[0].texture;
      f.m1.value = this.mips[1].texture;
      f.m2.value = this.ups[2].texture;
      f.dep.value = this.main.depthTexture;
      f.near.value = camera2.near;
      f.far.value = camera2.far;
      Object.entries(o).forEach(([k2, v]) => {
        f[k2].value = v;
      });
      this.pass(this.final, null);
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/kite.js
  var THREE9 = __toESM(require_three());
  var V32 = THREE9.Vector3;
  var U = 1.75;
  var css2 = (L, C3, H2, a = 1) => `oklch(${L} ${C3} ${H2} / ${a})`;
  var INK = css2(0.26, 0.04, 40);
  var WHITE = css2(0.985, 8e-3, 90);
  var BLUSH = css2(0.76, 0.13, 15, 0.75);
  var RAIN = [25, 48, 72, 98, 128, 155, 190, 225, 255, 290, 325, 355].map((h, i) => lch([0.66, 0.74, 0.82, 0.88, 0.82, 0.76, 0.8, 0.72, 0.64, 0.66, 0.74, 0.74][i], [0.2, 0.18, 0.16, 0.16, 0.19, 0.15, 0.11, 0.13, 0.16, 0.17, 0.18, 0.17][i], h));
  function smoothLoop(P, n = 14) {
    const o = [], N2 = P.length;
    for (let i = 0; i < N2; i++) {
      const a = P[(i + N2 - 1) % N2], b = P[i], c = P[(i + 1) % N2], d = P[(i + 2) % N2], kb = b[2] ? 0 : 1, kc = c[2] ? 0 : 1;
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t, f = (q) => {
          const m0 = kb * (c[q] - a[q]) * 0.5 + (1 - kb) * (c[q] - b[q]), m1 = kc * (d[q] - b[q]) * 0.5 + (1 - kc) * (c[q] - b[q]);
          return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m1;
        };
        o.push([f(0), f(1)]);
      }
    }
    return o;
  }
  var face = (c, x, y, s, { eye: eye2 = "dot", mouth = "smile", gap = 0.3 } = {}) => {
    for (const q of [-1, 1]) {
      const X = x + q * gap * s;
      c.fillStyle = BLUSH;
      c.beginPath();
      c.ellipse(X + q * 0.17 * s, y + 0.2 * s, 0.13 * s, 0.09 * s, 0, 0, TAU);
      c.fill();
      c.strokeStyle = c.fillStyle = INK;
      c.lineWidth = 0.055 * s;
      c.lineCap = "round";
      if (eye2 === "dot") {
        c.beginPath();
        c.ellipse(X, y, 0.085 * s, 0.125 * s, 0, 0, TAU);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(X - 0.025 * s, y - 0.05 * s, 0.035 * s, 0, TAU);
        c.arc(X + 0.03 * s, y + 0.05 * s, 0.018 * s, 0, TAU);
        c.fill();
      }
      if (eye2 === "happy") {
        c.beginPath();
        c.arc(X, y + 0.05 * s, 0.11 * s, PI * 1.08, PI * 1.92);
        c.stroke();
      }
      if (eye2 === "big") {
        c.fillStyle = WHITE;
        c.beginPath();
        c.ellipse(X, y, 0.24 * s, 0.28 * s, 0, 0, TAU);
        c.fill();
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(X - q * 0.05 * s, y + 0.03 * s, 0.13 * s, 0.165 * s, 0, 0, TAU);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(X - q * 0.05 * s - 0.04 * s, y - 0.05 * s, 0.055 * s, 0, TAU);
        c.arc(X - q * 0.05 * s + 0.05 * s, y + 0.09 * s, 0.026 * s, 0, TAU);
        c.fill();
      }
    }
    c.strokeStyle = INK;
    c.lineWidth = 0.05 * s;
    c.lineCap = c.lineJoin = "round";
    if (mouth === "smile") {
      c.beginPath();
      c.arc(x, y + 0.1 * s, 0.16 * s, PI * 0.16, PI * 0.84);
      c.stroke();
    }
    if (mouth === "open") {
      c.beginPath();
      c.arc(x, y + 0.16 * s, 0.15 * s, 0, PI);
      c.closePath();
      c.fillStyle = css2(0.55, 0.17, 20);
      c.fill();
      c.stroke();
    }
  };
  var stitch = (c, path2) => {
    c.save();
    c.strokeStyle = "rgba(255,255,255,.85)";
    c.lineWidth = 0.022;
    c.setLineDash([0.07, 0.05]);
    path2();
    c.stroke();
    c.restore();
  };
  var poly = (c, p) => {
    c.beginPath();
    p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
  };
  var rb = (x, y, len, w, col, o = {}) => ({ x, y, len, w, col, n: 20, ...o });
  var DESIGNS = [
    {
      // にこにこ四角だこ
      out: [[0, 1.5, 1], [-1.22, 0.3, 1], [0, -1.5, 1], [1.22, 0.3, 1]],
      c: [0, 0.15],
      rim: lch(0.985, 0.01, 90),
      paint(c) {
        const q = [[[0, -1.5], [-1.22, -0.3], [0, -0.3]], [[0, -1.5], [1.22, -0.3], [0, -0.3]], [[-1.22, -0.3], [0, 1.5], [0, -0.3]], [[1.22, -0.3], [0, 1.5], [0, -0.3]]], k2 = [[0.7, 0.19, 32], [0.88, 0.165, 92], [0.74, 0.13, 225], [0.82, 0.16, 145]];
        q.forEach((p, i) => {
          c.fillStyle = css2(...k2[i]);
          poly(c, p);
          c.fill();
        });
        stitch(c, () => {
          c.beginPath();
          c.moveTo(0, -1.5);
          c.lineTo(0, -0.95);
          c.moveTo(0, 0.35);
          c.lineTo(0, 1.5);
          c.moveTo(-1.22, -0.3);
          c.lineTo(-0.66, -0.3);
          c.moveTo(0.66, -0.3);
          c.lineTo(1.22, -0.3);
        });
        c.fillStyle = WHITE;
        c.beginPath();
        c.arc(0, -0.3, 0.64, 0, TAU);
        c.fill();
        stitch(c, () => {
          c.beginPath();
          c.arc(0, -0.3, 0.69, 0, TAU);
        });
        face(c, 0, -0.38, 0.92, { mouth: "open" });
      },
      tails: [rb(0, -1.5, 5.2, 0.035, lch(0.97, 0.02, 90), { n: 26, bows: RAIN }), rb(-1.2, 0.3, 1.3, 0.16, lch(0.7, 0.19, 32), { n: 10 }), rb(1.2, 0.3, 1.3, 0.16, lch(0.88, 0.165, 92), { n: 10 })]
    },
    {
      // たこの たこ
      out: [[0, 1.42], [-0.7, 1.22], [-1.12, 0.6], [-1.12, -0.05], [-0.98, -0.52], [-0.62, -0.82], [-0.2, -0.72], [0.2, -0.72], [0.62, -0.82], [0.98, -0.52], [1.12, -0.05], [1.12, 0.6], [0.7, 1.22]],
      c: [0, 0.25],
      rim: lch(0.62, 0.2, 28),
      paint(c) {
        const g = c.createRadialGradient(-0.3, -0.8, 0.1, 0, 0, 1.9);
        g.addColorStop(0, css2(0.76, 0.18, 35));
        g.addColorStop(1, css2(0.62, 0.21, 26));
        c.fillStyle = g;
        c.fillRect(-2, -2, 4, 4);
        c.fillStyle = "rgba(255,255,255,.16)";
        for (const [x, y, r] of [[0.7, -0.86, 0.1], [0.86, -0.62, 0.07], [-0.82, 0.34, 0.08], [0.84, 0.3, 0.09], [-0.3, 0.56, 0.06], [0.42, 0.54, 0.07]]) {
          c.beginPath();
          c.arc(x, y, r, 0, TAU);
          c.fill();
        }
        c.save();
        c.translate(0, -0.8);
        c.rotate(-0.06);
        c.fillStyle = WHITE;
        c.beginPath();
        c.moveTo(-1.5, -0.02);
        c.quadraticCurveTo(0, -0.2, 1.5, -0.02);
        c.lineTo(1.5, 0.24);
        c.quadraticCurveTo(0, 0.06, -1.5, 0.24);
        c.fill();
        c.fillStyle = css2(0.6, 0.17, 255);
        for (let i = -4; i < 5; i++) {
          c.beginPath();
          c.arc(i * 0.29, 0.01 + i * i * 85e-4, 0.062, 0, TAU);
          c.fill();
        }
        c.restore();
        face(c, 0, -0.12, 1.12, { eye: "big", mouth: "", gap: 0.36 });
        c.fillStyle = css2(0.72, 0.19, 32);
        c.strokeStyle = css2(0.52, 0.19, 25);
        c.lineWidth = 0.05;
        c.beginPath();
        c.ellipse(0, 0.27, 0.2, 0.17, 0, 0, TAU);
        c.fill();
        c.stroke();
        c.fillStyle = css2(0.42, 0.13, 20);
        c.beginPath();
        c.ellipse(0, 0.27, 0.09, 0.08, 0, 0, TAU);
        c.fill();
      },
      tails: Array.from({ length: 8 }, (_, i) => {
        const t = (i - 3.5) / 3.5;
        return rb(t * 0.86, -0.74 + (1 - Math.abs(t)) * 0.06 + Math.abs(t) ** 3 * 0.28, 2.7 + (1 - Math.abs(t)) * 0.7, 0.3, lch(i % 2 ? 0.68 : 0.63, 0.2, 29), { n: 16, taper: 0.55, spots: lch(0.9, 0.07, 40) });
      })
    },
    {
      // ながれぼし
      out: Array.from({ length: 10 }, (_, i) => {
        const a = i / 10 * TAU + PI / 2, r = i % 2 ? 0.78 : 1.55;
        return [Math.cos(a) * r, Math.sin(a) * r, 0];
      }),
      c: [0, 0],
      rim: lch(0.98, 0.05, 95),
      paint(c) {
        const g = c.createRadialGradient(0, -0.3, 0.1, 0, 0, 1.6);
        g.addColorStop(0, css2(0.95, 0.12, 98));
        g.addColorStop(1, css2(0.84, 0.17, 82));
        c.fillStyle = g;
        c.fillRect(-2, -2, 4, 4);
        stitch(c, () => {
          c.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = i / 5 * TAU - PI / 2;
            c.moveTo(Math.cos(a) * 0.72, Math.sin(a) * 0.72);
            c.lineTo(Math.cos(a) * 1.36, Math.sin(a) * 1.36);
          }
        });
        face(c, 0, -0.06, 1.15, { eye: "happy" });
      },
      tails: [0, 1, 2, 3, 4, 5].map((i) => rb((i - 2.5) * 0.2, -0.72 - (i % 5 ? 0.02 : 0), 4.6 - Math.abs(i - 2.5) * 0.25, 0.2, lch([0.68, 0.78, 0.88, 0.8, 0.72, 0.68][i], [0.2, 0.17, 0.16, 0.17, 0.14, 0.16][i], [25, 55, 98, 145, 235, 300][i]), { n: 24 }))
    },
    {
      // こい
      out: [[0, 1.55], [-0.42, 1.34], [-0.72, 0.8], [-0.78, 0.42], [-1.3, 0.02], [-1.16, -0.36], [-0.66, -0.3], [-0.46, -0.85], [-0.3, -1.3], [0.3, -1.3], [0.46, -0.85], [0.66, -0.3], [1.16, -0.36], [1.3, 0.02], [0.78, 0.42], [0.72, 0.8], [0.42, 1.34]],
      c: [0, 0.1],
      rim: lch(0.98, 0.015, 90),
      paint(c) {
        c.fillStyle = css2(0.66, 0.2, 28);
        c.fillRect(-2, -2, 4, 4);
        c.fillStyle = css2(0.8, 0.15, 55);
        c.beginPath();
        c.ellipse(-1.2, 0.12, 0.5, 0.42, 0.3, 0, TAU);
        c.ellipse(1.2, 0.12, 0.5, 0.42, -0.3, 0, TAU);
        c.fill();
        for (let j = 0; j < 9; j++) for (let i = -4; i < 5; i++) {
          const x = (i + j % 2 * 0.5) * 0.3, y = -0.36 + j * 0.2;
          if (Math.abs(x) > 0.74 - Math.max(0, y) * 0.3) continue;
          c.fillStyle = [css2(0.98, 0.015, 90), css2(0.84, 0.13, 60), css2(0.72, 0.19, 35)][(i + j * 2 + 20) % 3];
          c.strokeStyle = css2(0.56, 0.18, 26, 0.5);
          c.lineWidth = 0.02;
          c.beginPath();
          c.arc(x, y, 0.17, 0, PI);
          c.closePath();
          c.fill();
          c.stroke();
        }
        c.fillStyle = WHITE;
        c.beginPath();
        c.moveTo(-1, -0.44);
        c.quadraticCurveTo(0, -0.24, 1, -0.44);
        c.lineTo(1, -2);
        c.lineTo(-1, -2);
        c.fill();
        c.fillStyle = css2(0.66, 0.2, 28);
        c.beginPath();
        c.arc(0, -1.5, 0.3, 0, TAU);
        c.fill();
        face(c, 0, -0.86, 1, { eye: "dot", gap: 0.34 });
      },
      tails: [rb(-0.17, -1.28, 3.2, 0.46, lch(0.66, 0.2, 28), { n: 18, taper: -0.5, flick: -1 }), rb(0.17, -1.28, 3.2, 0.46, lch(0.8, 0.15, 55), { n: 18, taper: -0.5, flick: 1 }), rb(0, -1.28, 2.6, 0.2, lch(0.97, 0.02, 90), { n: 14 })]
    },
    {
      // ロケット
      out: [[0, 1.62, 1], [-0.46, 0.98], [-0.62, 0.4], [-0.62, -0.3], [-1.16, -0.86], [-1.14, -1.26, 1], [-0.5, -0.96], [0.5, -0.96], [1.14, -1.26, 1], [1.16, -0.86], [0.62, -0.3], [0.62, 0.4], [0.46, 0.98]],
      c: [0, -0.1],
      rim: lch(0.98, 0.01, 90),
      paint(c) {
        c.fillStyle = css2(0.965, 0.015, 240);
        c.fillRect(-2, -2, 4, 4);
        c.fillStyle = css2(0.66, 0.2, 28);
        c.beginPath();
        c.moveTo(-1, -0.86);
        c.quadraticCurveTo(0, -0.7, 1, -0.86);
        c.lineTo(1, -2);
        c.lineTo(-1, -2);
        c.fill();
        for (const s of [-1, 1]) {
          c.fillStyle = css2(0.62, 0.15, 250);
          c.beginPath();
          c.moveTo(s * 0.6, 0.22);
          c.lineTo(s * 1.4, 0.8);
          c.lineTo(s * 1.4, 1.5);
          c.lineTo(s * 0.42, 0.97);
          c.closePath();
          c.fill();
        }
        c.fillStyle = css2(0.85, 0.16, 90);
        c.fillRect(-0.7, 0.62, 1.4, 0.14);
        c.fillStyle = css2(0.62, 0.15, 250);
        c.beginPath();
        c.arc(0, -0.08, 0.52, 0, TAU);
        c.fill();
        c.fillStyle = css2(0.86, 0.08, 215);
        c.beginPath();
        c.arc(0, -0.08, 0.42, 0, TAU);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = css2(0.9, 0.15, 95);
        c.beginPath();
        c.ellipse(0, 0.1, 0.34, 0.36, 0, 0, TAU);
        c.fill();
        c.fillStyle = css2(0.72, 0.18, 50);
        c.beginPath();
        c.moveTo(-0.08, 0.06);
        c.lineTo(0.08, 0.06);
        c.lineTo(0, 0.17);
        c.fill();
        face(c, 0, -0.02, 0.58, { mouth: "", gap: 0.28 });
        c.restore();
        stitch(c, () => {
          c.beginPath();
          c.arc(0, -0.08, 0.57, 0, TAU);
          c.moveTo(-0.6, 0.52);
          c.lineTo(0.6, 0.52);
        });
      },
      tails: [-2, -1, 0, 1, 2].map((i) => rb(i * 0.19, -0.95, 3.3 - Math.abs(i) * 0.5, 0.27, lch([0.86, 0.74, 0.66][Math.abs(i)] || 0.8, [0.17, 0.19, 0.2][Math.abs(i)] || 0.1, [95, 55, 28][Math.abs(i)]), { n: 18, taper: 0.75 }))
    }
  ];
  var texCache = {};
  var geoCache = {};
  function clothTex(i) {
    if (texCache[i]) return texCache[i];
    const S2 = 1024, cv = document.createElement("canvas");
    cv.width = cv.height = S2;
    const c = cv.getContext("2d");
    c.setTransform(S2 / U / 2, 0, 0, S2 / U / 2, S2 / 2, S2 / 2);
    DESIGNS[i].paint(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 0.05;
    c.fillStyle = "#403020";
    for (let k2 = 0; k2 < S2; k2 += 6) {
      c.fillRect(k2, 0, 1.4, S2);
      c.fillRect(0, k2, S2, 1.4);
    }
    const t = new THREE9.CanvasTexture(cv);
    t.colorSpace = THREE9.SRGBColorSpace;
    t.anisotropy = 8;
    return texCache[i] = t;
  }
  function sailGeo(i) {
    if (geoCache[i]) return geoCache[i];
    const D = DESIGNS[i], L = smoothLoop(D.out, Math.ceil(120 / D.out.length)), N2 = L.length, K = 8, pos = [], uv = [], e = [], idx = [];
    for (let k2 = 0; k2 <= K; k2++) for (let j = 0; j < N2; j++) {
      const t = k2 / K, x = mix(D.c[0], L[j][0], t), y = mix(D.c[1], L[j][1], t);
      pos.push(x, y, 0);
      uv.push(x / U / 2 + 0.5, y / U / 2 + 0.5);
      e.push(t);
    }
    for (let k2 = 0; k2 < K; k2++) for (let j = 0; j < N2; j++) {
      const a = k2 * N2 + j, b = k2 * N2 + (j + 1) % N2, c = a + N2, d = b + N2;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE9.BufferGeometry();
    g.setAttribute("position", new THREE9.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE9.Float32BufferAttribute(pos.map((v, q) => q % 3 === 2 ? 1 : 0), 3));
    g.setAttribute("uv", new THREE9.Float32BufferAttribute(uv, 2));
    g.setAttribute("aE", new THREE9.Float32BufferAttribute(e, 1));
    g.setIndex(idx);
    const rim = parts((P) => {
      P.tube([...L, L[0]].map((p) => [p[0], p[1], 0.012]), 0.034, D.rim, 0, { seg: 6 });
    }), rg = toGeo(rim);
    rg.setAttribute("aE", new THREE9.Float32BufferAttribute(new Array(rim.pos.length / 3).fill(1), 1));
    return geoCache[i] = { g, rg };
  }
  var BEND = `float bE=aE*aE; float fl=sin(uTime*9.+position.x*3.4+position.y*2.1)+.6*sin(uTime*14.3+position.y*5.2-position.x*2.); transformed.z+=-.26*(1.-bE)+fl*.028*bE*(.5+uWind)+.10*abs(position.x);`;
  function clothMat(shared2, map, bend, lines2) {
    const m = new THREE9.MeshStandardMaterial({ map: map || null, vertexColors: !map, roughness: 0.82, side: THREE9.DoubleSide });
    air(m, shared2, (s) => {
      if (bend) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aE; uniform float uTime,uWind;").replace("#include <beginnormal_vertex>", "vec3 objectNormal=normalize(normal+(abs(normal.z)>.99?vec3(-position.x*.24-sign(position.x)*.08,-position.y*.2,0.):vec3(0.)));").replace("#include <begin_vertex>", "#include <begin_vertex>\n" + BEND);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uSunCol;").replace("#include <opaque_fragment>", `{ vec3 Ls=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); float tr=clamp(-dot(normal,Ls),0.,1.); outgoingLight+=diffuseColor.rgb*(uSunCol*tr*.62+.10); }
#include <opaque_fragment>`);
    });
    const key = "cloth" + !!map + !!bend + !!lines2;
    m.customProgramCacheKey = () => key;
    return m;
  }
  var Tails = class {
    constructor(list, shared2, scale) {
      this.scale = scale;
      this.t = Math.random() * 9;
      this.R = list.map((t) => ({ ...t, seg: t.len / (t.n - 1) * scale, p: Array.from({ length: t.n }, () => new V32()), q: Array.from({ length: t.n }, () => new V32()), ph: Math.random() * 6 }));
      let v = 0;
      const idx = [];
      for (const r of this.R) {
        r.o = v;
        for (let i = 0; i < r.n - 1; i++) {
          const a = v + i * 2;
          idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
        v += r.n * 2;
        if (r.bows) {
          r.bo = v;
          r.bn = Math.floor((r.n - 2) / 4);
          for (let i = 0; i < r.bn; i++) {
            const a = v + i * 6;
            idx.push(a, a + 1, a + 2, a + 3, a + 4, a + 5);
          }
          v += r.bn * 6;
        }
      }
      this.pos = new Float32Array(v * 3);
      this.nor = new Float32Array(v * 3);
      this.col = new Float32Array(v * 3);
      const g = this.geo = new THREE9.BufferGeometry();
      for (const [n, a] of [["position", this.pos], ["normal", this.nor], ["color", this.col]]) {
        const b = new THREE9.BufferAttribute(a, 3);
        if (n !== "color") b.setUsage(THREE9.DynamicDrawUsage);
        g.setAttribute(n, b);
      }
      g.setIndex(idx);
      for (const r of this.R) {
        for (let i = 0; i < r.n; i++) for (const s of [0, 1]) {
          const c = r.spots && i % 2 ? r.spots.map((x, j) => mix(x, r.col[j], 0.45)) : r.col;
          this.col.set(c, (r.o + i * 2 + s) * 3);
        }
        if (r.bows) for (let i = 0; i < r.bn; i++) for (let k2 = 0; k2 < 6; k2++) this.col.set(r.bows[i * 2 % r.bows.length], (r.bo + i * 6 + k2) * 3);
      }
      this.mesh = new THREE9.Mesh(g, clothMat(shared2));
      this.mesh.frustumCulled = false;
      this.mesh.castShadow = true;
      this.fresh = true;
      this.A = new V32();
      this.X = new V32();
      this.Z = new V32();
    }
    update(dt, M, wind, floor) {
      this.t += dt;
      const { A, X, Z } = this, T = new V32(), S2 = new V32(), N2 = new V32(), Y = new V32(), h = Math.min(dt, 1 / 40);
      M.extractBasis(X, Y, Z);
      X.normalize();
      Y.normalize();
      Z.normalize();
      for (const r of this.R) {
        A.set(r.x, r.y, 0.02).applyMatrix4(M);
        if (this.fresh) for (let i = 0; i < r.n; i++) {
          r.p[i].copy(A).addScaledVector(Y, -r.seg * i);
          r.q[i].copy(r.p[i]);
        }
        if (A.distanceToSquared(r.p[0]) > 16) {
          const d = A.clone().sub(r.p[0]);
          r.p.forEach((p, i) => {
            p.add(d);
            r.q[i].add(d);
          });
        }
        for (let i = 1; i < r.n; i++) {
          const p = r.p[i], q = r.q[i], k2 = i / r.n, n = this.t * 2.6 + r.ph;
          const vx = (p.x - q.x) * 0.94, vy = (p.y - q.y) * 0.94, vz = (p.z - q.z) * 0.94;
          q.copy(p);
          const w = 1.2 + wind * 3.4;
          p.x += vx + (Math.sin(n - i * 0.5) * w * 1.3 + noise3(p.x * 0.4, p.y * 0.4 - this.t, r.ph) * w * 1.5 + 0.5) * h * h * 6;
          p.y += vy - (5.2 - wind * 2.2) * h * h * 6;
          p.z += vz + (Math.cos(n * 0.8 - i * 0.42) * w * 0.8 + 0.9 + wind * 1.6) * h * h * 6 * (0.4 + k2);
          if (floor && p.y < 8) p.y = Math.max(p.y, floor(p.x, p.z) + 0.06);
        }
        r.p[0].copy(A);
        r.q[0].copy(A);
        for (let it = 0; it < 3; it++) for (let i = 1; i < r.n; i++) {
          const a = r.p[i - 1], b = r.p[i];
          T.subVectors(b, a);
          const l = T.length() || 1e-4, d = (l - r.seg) / l;
          if (i === 1) b.addScaledVector(T, -d);
          else {
            a.addScaledVector(T, d * 0.28);
            b.addScaledVector(T, -d * 0.72);
          }
        }
        for (let i = 0; i < r.n; i++) {
          const t = i / (r.n - 1);
          T.subVectors(r.p[Math.min(r.n - 1, i + 1)], r.p[Math.max(0, i - 1)]).normalize();
          const tw = Math.sin(this.t * 2.1 + r.ph - i * 0.4) * 0.75 * t;
          S2.copy(X).multiplyScalar(Math.cos(tw)).addScaledVector(Z, Math.sin(tw));
          S2.addScaledVector(T, -S2.dot(T)).normalize();
          N2.crossVectors(S2, T).negate().normalize();
          if (!(N2.lengthSq() > 0.5)) N2.set(0, 0, 1);
          let w = r.w * 0.5 * this.scale;
          if (r.taper > 0) w *= 1 - r.taper * t;
          else if (r.taper < 0) w *= (1 - r.taper * t) * (t > 0.93 ? 0.8 : 1);
          for (const s of [0, 1]) {
            const o = (r.o + i * 2 + s) * 3, k2 = (s ? 1 : -1) * w + (r.flick ? r.flick * t * t * 0.3 * this.scale : 0), P = r.p[i];
            this.pos[o] = P.x + S2.x * k2;
            this.pos[o + 1] = P.y + S2.y * k2;
            this.pos[o + 2] = P.z + S2.z * k2;
            this.nor[o] = N2.x;
            this.nor[o + 1] = N2.y;
            this.nor[o + 2] = N2.z;
          }
          if (r.bows && i % 4 === 3 && i >> 2 < r.bn) {
            const b = i >> 2, P = r.p[i], a = Math.sin(this.t * 3 + b) * 0.25, q = 0.27 * this.scale;
            for (const s of [0, 1]) for (let k2 = 0; k2 < 3; k2++) {
              const o = (r.bo + b * 6 + s * 3 + (s && k2 ? 3 - k2 : k2)) * 3, sg = s ? 1 : -1, l = k2 ? sg * q : 0, u = k2 === 1 ? q * 0.5 : k2 === 2 ? -q * 0.5 : 0;
              this.pos[o] = P.x + S2.x * l + T.x * (u + l * a) + N2.x * 0.02;
              this.pos[o + 1] = P.y + S2.y * l + T.y * (u + l * a) + N2.y * 0.02;
              this.pos[o + 2] = P.z + S2.z * l + T.z * (u + l * a) + N2.z * 0.02;
              this.nor[o] = N2.x;
              this.nor[o + 1] = N2.y;
              this.nor[o + 2] = N2.z;
            }
          }
        }
      }
      this.fresh = false;
      this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    }
  };
  var Kite = class {
    constructor(scene2, shared2, i, scale = 1) {
      this.scene = scene2;
      this.shared = shared2;
      this.g = new THREE9.Group();
      this.g.scale.setScalar(scale);
      this.scale = scale;
      scene2.add(this.g);
      this.p = new V32();
      this.roll = 0;
      this.pitch = 0;
      this.yaw = 0;
      this.spin = 0;
      this.pop = 1;
      this.set(i);
    }
    set(i) {
      this.i = i = (i + DESIGNS.length) % DESIGNS.length;
      const { g, rg } = sailGeo(i);
      this.g.clear();
      if (this.tail) {
        this.scene.remove(this.tail.mesh);
        this.tail.geo.dispose();
      }
      this.sail = new THREE9.Mesh(g, clothMat(this.shared, clothTex(i), true));
      this.rim = new THREE9.Mesh(rg, clothMat(this.shared, null, true));
      for (const m of [this.sail, this.rim]) {
        m.castShadow = true;
        m.frustumCulled = false;
        this.g.add(m);
      }
      this.tail = new Tails(DESIGNS[i].tails, this.shared, this.scale);
      this.scene.add(this.tail.mesh);
      this.pop = 0;
    }
    remove() {
      this.scene.remove(this.g, this.tail.mesh);
      this.tail.geo.dispose();
    }
    update(dt, wind, floor) {
      this.pop = Math.min(1, this.pop + dt * 2.2);
      const s = this.scale * mix(0.55, 1, easeOutBack(this.pop));
      this.g.position.copy(this.p);
      this.g.scale.setScalar(s);
      this.g.rotation.set(this.pitch, this.yaw, this.roll + this.spin, "YXZ");
      this.g.updateMatrixWorld();
      this.tail.update(dt, this.g.matrixWorld, wind, floor);
    }
    anchor() {
      return new V32(0, 0.12, -0.3).applyMatrix4(this.g.matrixWorld);
    }
  };
  var Line = class {
    constructor(scene2, mat, seg = 90) {
      this.n = seg;
      this.k = 5;
      const v = (seg + 1) * this.k;
      this.pos = new Float32Array(v * 3);
      this.nor = new Float32Array(v * 3);
      const idx = [];
      for (let i = 0; i < seg; i++) for (let j = 0; j < this.k; j++) {
        const a = i * this.k + j, b = i * this.k + (j + 1) % this.k;
        idx.push(a, b, a + this.k, b, b + this.k, a + this.k);
      }
      const g = this.geo = new THREE9.BufferGeometry();
      g.setAttribute("position", new THREE9.BufferAttribute(this.pos, 3).setUsage(THREE9.DynamicDrawUsage));
      g.setAttribute("normal", new THREE9.BufferAttribute(this.nor, 3).setUsage(THREE9.DynamicDrawUsage));
      const cl = lch(0.52, 0.13, 30);
      g.setAttribute("color", new THREE9.BufferAttribute(new Float32Array(v * 3).map((_, i) => cl[i % 3]), 3));
      g.setAttribute("aMat", new THREE9.BufferAttribute(new Float32Array(v * 2), 2));
      g.setIndex(idx);
      this.mesh = new THREE9.Mesh(g, mat);
      this.mesh.frustumCulled = false;
      scene2.add(this.mesh);
      this.a = new V32();
      this.b = new V32();
      this.sag = 0;
      this.pl = 0;
      this.pt = 0;
      this.len = 1;
    }
    pluck(k2 = 1) {
      this.pl = k2;
      this.pt = 0;
    }
    // 凧から d メートル下の点
    at(t, o = new V32()) {
      const s = 4 * t * (1 - t);
      o.lerpVectors(this.a, this.b, t);
      o.y -= s * this.sag;
      const v = this.pl * Math.sin(this.pt * 34) * Math.sin(Math.min(1, t * 6) * PI * 0.5) * Math.exp(-t * 2.2);
      o.x += v * Math.sin(t * 40);
      return o;
    }
    update(dt, cam2, a, b, sag, px2) {
      this.a.copy(a);
      this.b.copy(b);
      this.sag = sag;
      this.pt += dt;
      this.pl *= Math.exp(-dt * 3.2);
      this.len = a.distanceTo(b);
      const P = new V32(), Q2 = new V32(), T = new V32(), X = new V32(), Y = new V32();
      for (let i = 0; i <= this.n; i++) {
        const t = Math.pow(i / this.n, 1.9);
        this.at(t, P);
        this.at(Math.min(1, t + 4e-3), Q2);
        T.subVectors(Q2, P);
        if (T.lengthSq() < 1e-9) T.subVectors(b, a);
        T.normalize();
        X.set(1, 0, 0).addScaledVector(T, -T.x).normalize();
        Y.crossVectors(T, X);
        const r = Math.max(0.016, P.distanceTo(cam2) / px2 * 1.05);
        for (let j = 0; j < this.k; j++) {
          const u = j / this.k * TAU, c = Math.cos(u), s = Math.sin(u), o = (i * this.k + j) * 3;
          for (const [q, e] of [[0, "x"], [1, "y"], [2, "z"]]) {
            const n = X[e] * c + Y[e] * s;
            this.nor[o + q] = n;
            this.pos[o + q] = P[e] + n * r;
          }
        }
      }
      this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    }
  };
  var Flags = class {
    constructor(scene2, shared2, max = 12) {
      this.max = max;
      const n = 9, pos = [], nor = [], idx = [], e = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, h = 0.2 * (1 - t * 0.35), cut = i === n ? 0.1 : 0;
        pos.push(t * 0.78 - cut * 0, h, 0, t * 0.78 - (i === n ? 0.2 : 0), 0, 0, t * 0.78, -h, 0);
        for (let k2 = 0; k2 < 3; k2++) {
          nor.push(0, 0, 1);
          e.push(t);
        }
        if (i < n) for (const k2 of [0, 1]) {
          const a = i * 3 + k2;
          idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4);
        }
      }
      const g = new THREE9.BufferGeometry();
      g.setAttribute("position", new THREE9.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE9.Float32BufferAttribute(nor, 3));
      g.setAttribute("aE", new THREE9.Float32BufferAttribute(e, 1));
      g.setAttribute("color", new THREE9.Float32BufferAttribute(new Array(pos.length).fill(1), 3));
      g.setIndex(idx);
      const m = clothMat(shared2, null, false, true), base = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        base(s);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aE; uniform float uTime,uWind;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float w=uTime*(7.+uWind*5.)-aE*5.5+instanceMatrix[3].x*2.+instanceMatrix[3].y*1.7; transformed.z+=sin(w)*.13*aE; transformed.y+=cos(w*.7)*.05*aE-aE*aE*.12*(1.-uWind); }");
      };
      m.customProgramCacheKey = () => "flag";
      this.m = new THREE9.InstancedMesh(g, m, max);
      this.m.frustumCulled = false;
      this.m.castShadow = true;
      scene2.add(this.m);
      this.f = Array.from({ length: max }, (_, i) => ({ on: 0, t: 0, d: 0, s: 0, v: 0 }));
      RAIN.forEach((c, i) => this.m.setColorAt(i, new THREE9.Color(...c)));
      this.P = new V32();
      this.Q = new THREE9.Quaternion();
      this.M = new THREE9.Matrix4();
    }
    slot(i) {
      return 1.35 + i * 0.66;
    }
    add(i, d) {
      Object.assign(this.f[i], { on: 1, d, t: 0, s: 0 });
    }
    update(dt, line2, wind) {
      this.f.forEach((f, i) => {
        f.t += dt;
        const D = this.slot(i);
        if (f.on) f.d = damp(f.d, D, f.t < 0.18 ? 0 : 3.4, dt);
        else f.d += dt * (6 + f.d);
        f.s = damp(f.s, f.on ? 1 : 0, f.on ? 9 : 3, dt);
        const far2 = 1;
        line2.at(clamp(f.d / Math.max(line2.len, 0.1), 0, 0.97), this.P);
        const s = f.s * (1 + 0.25 * Math.max(0, Math.sin(Math.min(1, f.t * 1.6) * PI))) * far2;
        this.Q.setFromEuler(new THREE9.Euler(0, -0.42 + Math.sin(f.t * 1.3 + i) * 0.12, 0.06 + Math.sin(f.t * 1.9 + i * 1.3) * 0.1));
        this.M.compose(this.P, this.Q, new V32(s, s, s));
        this.m.setMatrixAt(i, this.M);
      });
      this.m.instanceMatrix.needsUpdate = true;
      this.m.visible = this.f.some((f) => f.s > 0.01);
    }
  };
  var yarnGeo = () => baked("yarn", () => {
    return toGeo(parts((P) => {
      P.ball([0, 0, 0], [0.36, 0.36, 0.36], [0.86, 0.86, 0.86], 0, { seg: 22 });
      for (let k2 = 0; k2 < 5; k2++) {
        const ax = new V32(Math.sin(k2 * 2.4), Math.cos(k2 * 1.7), Math.sin(k2 * 1.1 + 1)).normalize(), u = new V32(0, 0, 1).cross(ax).normalize(), w = new V32().crossVectors(ax, u);
        for (const o of [-0.17, -0.057, 0.057, 0.17]) {
          const pts = [];
          for (let i = 0; i <= 26; i++) {
            const a = i / 26 * TAU, r = Math.sqrt(0.375 * 0.375 - o * o);
            pts.push([ax.x * o + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, ax.y * o + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r, ax.z * o + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r]);
          }
          P.tube(pts, 0.05, k2 % 2 ? [1, 1, 1] : [1.12, 1.12, 1.12], 0, { seg: 5, fuzz: 0.5 });
        }
      }
    }));
  });

  // ../../../../../../home/user/261207/games/n01/src/flock.js
  var THREE12 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/shows.js
  var THREE10 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/props.js
  var INK2 = lch(0.2, 0.03, 40);
  var WHITE2 = lch(0.98, 8e-3, 90);
  var BLUSH2 = lch(0.74, 0.14, 15);
  var HI = [1.5, 1.5, 1.45];
  var both = (f) => {
    f(1);
    f(-1);
  };
  function hit(pr, c, d, t = 3) {
    const l = Math.hypot(...d);
    d = d.map((v) => v / l);
    const at = () => c.map((v, i) => v + d[i] * t);
    for (let i = 0; i < 80; i++) {
      const e = field(pr, ...at());
      if (e < 8e-4) break;
      t -= e * 0.8;
    }
    const p = at(), n = grad(pr, ...p);
    return { p, n, on: (k2) => p.map((v, i) => v + n[i] * k2) };
  }
  function eye(P, h, r, { white: white2 = 0, up = [0, 1, 0] } = {}) {
    void up;
    const n = h.n, X = [n[2], 0, -n[0]], l = Math.hypot(...X) || 1, x = X.map((v) => v / l), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]], at = (a, b, k2) => h.p.map((v, i) => v + x[i] * a * r + y[i] * b * r + n[i] * k2 * r);
    if (white2) P.ball(at(0, 0, -0.05), [r * white2, r * white2 * 1.08, r * 0.28], WHITE2, 0, { n, gloss: 0.6, seg: 18 });
    P.ball(at(0, 0, 0.06), [r, r * 1.18, r * 0.42], INK2, 0, { n, gloss: 1, seg: 18 });
    P.ball(at(-0.3, 0.46, 0.42), [r * 0.36, r * 0.4, r * 0.16], HI, 0, { n, gloss: 0.5, seg: 10 });
    P.ball(at(0.36, -0.44, 0.4), [r * 0.17, r * 0.17, r * 0.12], [1.1, 1.1, 1.15], 0, { n, gloss: 0.5, seg: 8 });
  }
  var smile = (P, pr, y, w, d, r, z0) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 6 - 1, x = t * w, f = front(pr, x, y + d * (t * t - 1), z0);
      pts.push(f.p.map((v, q) => v + f.n[q] * r * 0.3));
    }
    P.tube(pts, r, INK2, 0, { seg: 6 });
  };
  var whaleGeo = () => baked("whale", () => {
    const a = lch(0.72, 0.1, 240), b = lch(0.95, 0.03, 80), g = lch(0.86, 0.05, 40), pr = [E([0, 0, 0.5], [1.12, 1, 1.62], a, 0), E([0, -0.12, 1.15], [1.02, 0.82, 1.1], a, 0, { k: 0.3 }), C([0, 0.02, -0.7], [0, 0.42, -2.5], 0.72, 0.2, a, 0, { k: 0.5 }), E([0.55, 0.56, -2.86], [0.66, 0.1, 0.34], a, 0, { k: 0.16, rot: [0, 0.5, 0.12] }), E([-0.55, 0.56, -2.86], [0.66, 0.1, 0.34], a, 0, { k: 0.16, rot: [0, -0.5, -0.12] }), E([1.22, -0.46, 0.75], [0.66, 0.11, 0.34], a, 0, { k: 0.1, rot: [0, 0.55, -0.45] }), E([-1.22, -0.46, 0.75], [0.66, 0.11, 0.34], a, 0, { k: 0.1, rot: [0, -0.55, 0.45] })];
    const P = new Parts().addSkin(skin(pr, [{ col: b, f: (x, y, z) => Math.abs(x) > 1.02 && y < -0.2 ? 0 : smooth(-0.08, -0.32, y + 0.12 * Math.max(0, z - 0.6) - 0.18 * Math.max(0, -z)) }, { col: g, f: (x, y, z) => y < -0.42 && Math.abs(x) < 1 && z > -0.6 ? smooth(0.55, 0.95, Math.cos(x * 19)) * 0.7 : 0 }, { col: lch(0.93, 0.04, 230), f: (x, y, z) => {
      let m = 0;
      for (const [q, w, e, r] of [[0.35, 0.3, -0.2, 0.12], [-0.4, 0, 0.1, 0.1], [0.1, -0.7, -0.1, 0.13], [-0.25, -1.1, 0.1, 0.09], [0.5, -0.1, 0.2, 0.07], [-0.1, 0.75, 0, 0.08]]) m = Math.max(m, smooth(r + 0.02, r - 0.02, Math.hypot(x - q, z - w)) * (y > 0.4 ? 1 : 0));
      return m * 0.8;
    } }, { col: BLUSH2, f: (x, y, z) => 0.7 * smooth(0.26, 0.1, Math.hypot((y + 0.16) * 1.2, z - 1.28)) * (Math.abs(x) > 0.6 ? 1 : 0) }], 0.078));
    both((s) => {
      eye(P, hit(pr, [0, 0.1, 0.9], [s, 0.02, 0.62]), 0.135);
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, h = hit(pr, [0, -0.14 + 0.16 * t * t, 0.8], [s * Math.sin(t * 1.25), -0.06, Math.cos(t * 1.25)]);
        pts.push(h.on(4e-3));
      }
      P.tube(pts, 0.021, INK2, 0, { seg: 6 });
    });
    P.ball(hit(pr, [0, 0, 0.75], [0, 1, 0]).on(-0.01), [0.1, 0.17, 0.02], lch(0.55, 0.08, 245), 0, { n: [0, 1, 0], seg: 12 });
    return toGeo(P);
  });
  var octoGeo = () => baked("octo", () => {
    const a = lch(0.95, 0.02, 60), pr = [E([0, 0.3, 0], [0.44, 0.45, 0.42], a, 0)];
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6 * TAU, c = Math.sin(t), s = Math.cos(t);
      pr.push(C([c * 0.22, 0, s * 0.22], [c * 0.43, -0.17, s * 0.43], 0.14, 0.11, a, 0, { k: 0.06 }), E([c * 0.54, -0.12, s * 0.54], [0.1, 0.1, 0.1], a, 0, { k: 0.05 }));
    }
    const P = new Parts().addSkin(skin(pr, [{ col: lch(0.8, 0.1, 15), f: (x, y, z) => z > 0 ? 0.8 * smooth(0.12, 0.04, Math.hypot(Math.abs(x) - 0.27, (y - 0.2) * 1.3)) : 0 }], 0.052));
    both((s) => eye(P, front(pr, s * 0.155, 0.32, 1.2), 0.062));
    P.ball(front(pr, 0, 0.19, 1.2).p, [0.06, 0.055, 0.05], lch(0.72, 0.12, 25), 0, { n: [0, 0, 1], seg: 12 });
    return toGeo(P);
  });
  var dragonHeadGeo = () => baked("dragon-head", () => {
    const gold = lch(0.83, 0.15, 84), cream = lch(0.95, 0.045, 88), red = lch(0.68, 0.18, 28), pr = [E([0, 0.1, 0], [0.8, 0.74, 0.76], gold, 0), E([0, -0.14, 0.72], [0.55, 0.4, 0.56], gold, 0, { k: 0.24 }), E([0.25, 0.13, 1.08], [0.17, 0.14, 0.15], gold, 0, { k: 0.09 }), E([-0.25, 0.13, 1.08], [0.17, 0.14, 0.15], gold, 0, { k: 0.09 }), E([0.5, -0.2, 0.22], [0.4, 0.34, 0.4], gold, 0, { k: 0.16 }), E([-0.5, -0.2, 0.22], [0.4, 0.34, 0.4], gold, 0, { k: 0.16 }), C([0.62, 0.28, -0.16], [1.12, 0.62, -0.42], 0.2, 0.07, gold, 0, { k: 0.1 }), C([-0.62, 0.28, -0.16], [-1.12, 0.62, -0.42], 0.2, 0.07, gold, 0, { k: 0.1 }), C([0, -0.1, -0.3], [0, -0.1, -0.95], 0.6, 0.56, gold, 0, { k: 0.2 })];
    const P = new Parts().addSkin(skin(pr, [{ col: cream, f: (x, y, z) => smooth(-0.26, -0.36, y - 0.05 * Math.max(0, z)) }, { col: BLUSH2, f: (x, y, z) => z > 0.1 ? 0.75 * smooth(0.2, 0.07, Math.hypot(Math.abs(x) - 0.68, y + 0.06, (z - 0.42) * 0.8)) : 0 }, { col: lch(0.8, 0.12, 40), f: (x, y, z) => Math.abs(x) > 0.75 && z > -0.36 + (Math.abs(x) - 0.75) * -0.5 && y > 0.3 ? 0.7 : 0 }], 0.056));
    both((s) => {
      eye(P, front(pr, s * 0.33, 0.36, 2), 0.165, { white: 1.3 });
      P.ball(front(pr, s * 0.25, 0.15, 2).p, [0.045, 0.035, 0.03], lch(0.5, 0.12, 40), 0, { n: [s * 0.3, 0.3, 1], seg: 8 });
      const br = front(pr, s * 0.36, 0.66, 2);
      P.ball(br.p, [0.17, 0.06, 0.06], red, 0, { n: br.n, roll: s * -0.22, seg: 12, fuzz: 0.6 });
      const horn = lch(0.93, 0.06, 80), H2 = [[0.32, 0.66, -0.1], [0.46, 0.98, -0.26], [0.56, 1.28, -0.5], [0.58, 1.5, -0.82]].map((p) => [p[0] * s, p[1], p[2]]);
      P.tube(H2, (t) => mix(0.12, 0.035, t), horn, 0, { seg: 10, gloss: 0.3 });
      P.tube([H2[1], [0.72 * s, 1.2, -0.12], [0.86 * s, 1.36, -0.1]], (t) => mix(0.075, 0.03, t), horn, 0, { seg: 8, gloss: 0.3 });
      const wh = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        wh.push([s * (0.42 + 1.35 * t), -0.08 + 0.34 * Math.sin(t * 5) * t - 0.1 * t, 0.98 - 0.25 * t - 1.1 * t * t]);
      }
      P.tube(wh, (t) => mix(0.045, 0.014, t), red, 0, { seg: 7 });
    });
    smile(P, pr, -0.3, 0.34, 0.1, 0.024, 2.2);
    const M = [lch(0.76, 0.15, 40), lch(0.86, 0.12, 68), lch(0.8, 0.12, 12)];
    for (let q = 0; q < 2; q++) for (let i = 0; i < 11; i++) {
      const a = (i + q * 0.5) / 11 * TAU, c = Math.sin(a), s = Math.cos(a);
      if (s < -0.8) continue;
      const r = 0.6 - q * 0.02, p = [c * r, -0.05 + s * r, -0.42 - q * 0.26], n = [c * 0.62, s * 0.62 + 0.1, -0.6];
      P.tube([0, 1, 2, 3, 4, 5].map((k2) => {
        const t = k2 / 5;
        return [p[0] + n[0] * t * 0.8, p[1] + n[1] * t * 0.8 + t * t * 0.24, p[2] + n[2] * t * 0.8 + t * t * 0.1];
      }), (t) => 0.235 * Math.pow(1 - t * 0.93, 0.5), M[(i + q) % 3], 0, { seg: 9, fuzz: 0.8 });
    }
    for (const [x, l] of [[0, 0.5], [0.13, 0.36], [-0.13, 0.36]]) P.tube([[x, -0.5, 0.72], [x * 1.3, -0.5 - l * 0.6, 0.66], [x * 1.5, -0.5 - l, 0.5]], (t) => 0.1 * Math.pow(1 - t * 0.9, 0.5), M[0], 0, { seg: 7, fuzz: 0.8 });
    return toGeo(P);
  });
  var tuftGeo = () => baked("dragon-tuft", () => {
    const P = new Parts(), w = lch(0.98, 0.01, 90);
    for (const [x, l, b] of [[0, 1, 0], [0.02, 0.7, 0.5], [-0.02, 0.62, -0.35]]) P.tube([0, 1, 2, 3, 4, 5].map((k2) => {
      const t = k2 / 5;
      return [x, l * 0.78 * Math.sin(t * 1.25), b * 0.3 - l * 0.62 * t * t];
    }), (t) => 0.17 * Math.pow(1 - t, 0.75) + 3e-3, w, 0, { seg: 7, fuzz: 0.7 });
    return toGeo(P);
  });
  var legGeo = () => baked("dragon-leg", () => {
    const g = lch(0.83, 0.15, 84), pr = [C([0, 0, 0], [0, -0.42, -0.12], 0.24, 0.16, g, 0), C([0, -0.42, -0.12], [0, -0.66, 0.1], 0.15, 0.15, g, 0, { k: 0.08 })];
    for (const a of [-0.5, 0, 0.5]) pr.push(E([Math.sin(a) * 0.22, -0.72, 0.14 + Math.cos(a) * 0.16], [0.085, 0.075, 0.12], g, 0, { k: 0.04 }));
    const P = new Parts().addSkin(skin(pr, [], 0.06));
    for (const a of [-0.5, 0, 0.5]) P.ball([Math.sin(a) * 0.3, -0.73, 0.14 + Math.cos(a) * 0.29], [0.045, 0.04, 0.055], lch(0.96, 0.03, 85), 0, { seg: 8 });
    return toGeo(P);
  });
  var starGeo = () => baked("star", () => {
    const y = lch(0.9, 0.14, 92), pr = [E([0, 0, 0], [0.42, 0.42, 0.26], y, 0)];
    for (let i = 0; i < 5; i++) {
      const a = PI / 2 + i / 5 * TAU;
      pr.push(C([Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0], 0.3, 0.1, y, 0, { k: 0.1 }));
    }
    const P = new Parts().addSkin(skin(pr, [{ col: lch(0.84, 0.13, 45), f: (x, yy, z) => z > 0 ? 0.8 * smooth(0.13, 0.05, Math.hypot(Math.abs(x) - 0.3, (yy + 0.1) * 1.3)) : 0 }], 0.055));
    both((s) => eye(P, front(pr, s * 0.15, 0.06, 1), 0.062));
    smile(P, pr, -0.1, 0.08, 0.05, 0.014, 1);
    return toGeo(P);
  });
  var rocketGeo = () => baked("mini-rocket", () => {
    const P = new Parts(), w = lch(0.97, 0.01, 90), r = lch(0.66, 0.2, 28), b = lch(0.66, 0.15, 245);
    lathe(P, [[0.02, -0.5, w], [0.2, -0.5, w], [0.27, -0.2, w], [0.27, 0.1, w], [0.22, 0.34, w], [0.225, 0.345, r], [0.14, 0.56, r], [0.01, 0.7, r]], w, { seg: 18, gloss: 0.4 });
    P.ball([0, 0.06, 0.26], [0.13, 0.13, 0.05], b, 0, { n: [0, 0, 1], gloss: 0.9, seg: 14 });
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU + PI, c = Math.sin(a), s = Math.cos(a);
      P.ball([c * 0.3, -0.42, s * 0.3], [0.05, 0.24, 0.17], r, 0, { n: [s, 0, -c], seg: 10 });
    }
    return toGeo(P);
  });
  var chickGeo = () => baked("para-chick", () => {
    const y = lch(0.9, 0.14, 95), pr = [E([0, 0, 0], [0.27, 0.25, 0.25], y, 0), E([0, 0.24, 0.02], [0.22, 0.2, 0.2], y, 0, { k: 0.08 }), E([0.27, 0.02, 0], [0.06, 0.13, 0.1], y, 0, { k: 0.04, rot: [0, 0, 0.5] }), E([-0.27, 0.02, 0], [0.06, 0.13, 0.1], y, 0, { k: 0.04, rot: [0, 0, -0.5] })], P = new Parts().addSkin(skin(pr, [{ col: BLUSH2, f: (x, yy, z) => z > 0 ? 0.7 * smooth(0.08, 0.03, Math.hypot(Math.abs(x) - 0.15, yy - 0.2)) : 0 }], 0.042));
    both((s) => {
      eye(P, front(pr, s * 0.085, 0.28, 1), 0.036);
      P.tube([[s * 0.09, -0.22, 0.02], [s * 0.09, -0.33, 0.04]], 0.02, lch(0.76, 0.16, 55), 0, { seg: 6 });
      P.tube([[s * 0.12, 0.2, 0], [s * 0.52, 1.02, 0]], 8e-3, WHITE2, 0, { seg: 4 });
      P.tube([[0, 0.2, s * 0.06], [0, 1.02, s * 0.52]], 8e-3, WHITE2, 0, { seg: 4 });
    });
    P.cone([0, 0.215, 0.2], [0, -0.1, 1], 0.1, 0.045, lch(0.76, 0.17, 55), lch(0.7, 0.17, 45), 0, 8);
    const c = [lch(0.7, 0.18, 25), lch(0.96, 0.02, 90), lch(0.75, 0.14, 235), lch(0.96, 0.02, 90)];
    const pro = [];
    for (let i = 0; i <= 9; i++) {
      const a = i / 9 * PI / 2;
      pro.push([Math.max(0.01, Math.cos(a) * 0.66), 1 + Math.sin(a) * 0.46]);
    }
    lathe(P, [[0.6, 1.04], ...pro], 0, { seg: 32, tint: (t) => c[Math.floor(t / TAU * 8 + 1e-3) % 4] });
    return toGeo(P);
  });
  var blinkGeo = () => baked("cloud-eye", () => {
    const P = new Parts();
    eye(P, { p: [0, 0, 0], n: [0, 0, 1] }, 1);
    return toGeo(P);
  });

  // ../../../../../../home/user/261207/games/n01/src/shows.js
  var V33 = THREE10.Vector3;
  var Qt = THREE10.Quaternion;
  var M4 = THREE10.Matrix4;
  var UP = new V33(0, 1, 0);
  var ONE = new V33(1, 1, 1);
  var rnd = (a, b) => a + Math.random() * (b - a);
  var m4 = new M4();
  var q4 = new Qt();
  var s3 = new V33();
  var P3 = new V33();
  var PASTEL = [20, 60, 95, 145, 195, 235, 285, 335].map((h) => lch(0.84, 0.12, h));
  var glow = (c, k2) => c.map((v) => v * k2);
  var FORM = [
    (a) => {
      const t = PI / 2 - a, s = Math.sin(t);
      return [s * s * s * 1.06, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15.4 + 0.1];
    },
    // ハート
    (a) => {
      const r = 0.8 + 0.26 * Math.cos(8 * a);
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
    // 8まいの花
    (a) => {
      const w = TAU / 5, u = ((a - PI / 2) % w + w) % w, v = Math.min(u, w - u), A = 1.1, B2 = 0.48, h = w / 2, r = A * B2 * Math.sin(h) / (A * Math.sin(v) + B2 * Math.sin(h - v));
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
    // 星
    (a, lag, t) => {
      const r = 0.86 + 0.13 * Math.sin(5 * a + t * 1.2);
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
    // うねる輪
    (a) => [Math.sin(a) * 1.2, Math.sin(2 * a) * 0.72 - 0.08]
    // 横向きの8の字
  ];
  function ringAt(C3, lag, lane, o = new V33()) {
    const a = C3.a - lag, R2 = C3.r + lane, x = Math.cos(a) * R2, y = Math.sin(a) * R2;
    o.set(x, y, -y * 0.42);
    if (C3.form > 1e-3) {
      const f = FORM[C3.kind || 0](a, lag, C3.t || 0), S2 = 9 * (1 + lane / 11);
      o.x = mix(o.x, f[0] * S2, C3.form);
      o.y = mix(o.y, f[1] * S2 - 1.1, C3.form);
      o.z = mix(o.z, -f[1] * S2 * 0.15, C3.form);
    }
    return o.add(C3.p);
  }
  var PAINT = [
    (u) => lch(0.8, 0.165, 20 + u * 345),
    (u) => lch(0.88, 0.11, 170 + 190 * (0.5 - 0.5 * Math.cos(u * TAU * 2))),
    (u) => lch(0.9 - 0.08 * Math.sin(u * TAU) ** 2, 0.13, 95 - 40 * Math.sin(u * TAU)),
    (u) => lch(0.82, 0.17, 30 + 60 * (0.5 - 0.5 * Math.cos(u * TAU))),
    (u) => lch(0.82, 0.18, [25, 60, 140, 235, 330][Math.floor(u * 25) % 5])
  ];
  var LANE = [1, 1, 1, 0, 1];
  var RING = [8.6, 8.6, 8.6, 7.5, 8.6];
  var DUSK = [0, 0, 0.5, 0.1, 0.62];
  var Pool = class {
    constructor(scene2, geo, mat, n, order = 0) {
      this.n = n;
      this.m = new THREE10.InstancedMesh(geo, mat, n);
      this.m.frustumCulled = false;
      this.m.renderOrder = order;
      this.m.instanceMatrix.setUsage(THREE10.DynamicDrawUsage);
      this.m.count = 0;
      for (let i = 0; i < n; i++) this.m.setColorAt(i, new THREE10.Color(1, 1, 1));
      scene2.add(this.m);
      this.k = 0;
    }
    begin() {
      this.k = 0;
    }
    put(p, q, s, c) {
      if (this.k >= this.n) return;
      this.m.setMatrixAt(this.k, m4.compose(p, q, typeof s === "number" ? s3.set(s, s, s) : s));
      if (c) {
        const a = this.m.instanceColor.array, o = this.k * 3;
        a[o] = c[0];
        a[o + 1] = c[1];
        a[o + 2] = c[2];
      }
      this.k++;
    }
    end() {
      this.m.count = this.k;
      this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
      this.m.visible = this.k > 0;
    }
  };
  var fillMat = (shared2, fill, rim = 1.4) => {
    const m = softMat(shared2, { rim }), o = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      o(s);
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `outgoingLight+=diffuseColor.rgb*${fill.toFixed(2)};
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "fill" + fill + rim;
    return m;
  };
  var white = (g) => {
    const n = g.attributes.position.count;
    g.setAttribute("color", new THREE10.Float32BufferAttribute(new Array(n * 3).fill(1), 3));
    g.setAttribute("aMat", new THREE10.Float32BufferAttribute(new Array(n * 2).fill(0.6), 2));
    return g;
  };
  var look = (fx2, fy, fz, o = new Qt(), up = UP) => {
    const F = new V33(fx2, fy, fz).normalize(), X = new V33().crossVectors(up, F).normalize(), Y = new V33().crossVectors(F, X);
    return o.setFromRotationMatrix(m4.makeBasis(X, Y, F));
  };
  var Shows = class {
    constructor(scene2, env2) {
      Object.assign(this, env2);
      this.scene = scene2;
      this.i = -1;
      this.on = 0;
      this.t = 0;
      this.auto = 0;
      const sh = this.shared, F = (f, r) => fillMat(sh, f, r);
      this.tm = 0;
      const wm = F(0.34), wo = wm.onBeforeCompile;
      wm.onBeforeCompile = (s) => {
        wo(s);
        s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n { float k=max(0.,-transformed.z-.2); float ph=uTime*2.6+instanceMatrix[3].x*.05; transformed.y+=sin(ph)*k*k*.09; float fn=max(0.,abs(transformed.x)-1.); transformed.y+=sin(ph*.8+1.)*fn*fn*.9; }");
      };
      wm.customProgramCacheKey = () => "whale";
      this.whale = new Pool(scene2, whaleGeo(), wm, 3);
      this.octo = new Pool(scene2, octoGeo(), F(0.42), 26);
      this.star = new Pool(scene2, starGeo(), F(0.85, 1), 18);
      this.rocket = new Pool(scene2, rocketGeo(), F(0.4), 10);
      this.chick = new Pool(scene2, chickGeo(), F(0.42), 10);
      this.chick.m.material.side = THREE10.DoubleSide;
      this.head = new Pool(scene2, dragonHeadGeo(), F(0.4), 1);
      this.tuft = new Pool(scene2, tuftGeo(), F(0.42), 48);
      this.leg = new Pool(scene2, legGeo(), F(0.36), 4);
      this.pearl = new Pool(scene2, white(new THREE10.SphereGeometry(0.46, 24, 16)), F(0.62, 5), 12);
      const lg = new THREE10.PlaneGeometry(1, 1);
      this.link = new Pool(scene2, lg, new THREE10.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE10.CustomBlending, blendSrc: THREE10.OneFactor, blendDst: THREE10.OneMinusSrcAlphaFactor, blendEquation: THREE10.AddEquation, side: THREE10.DoubleSide, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 u; void main(){ float y=abs(u.y*2.-1.); float a=pow(1.-y,2.5)*.9; gl_FragColor=vec4(vec3(1.7,1.35,.6)*a,a*.75); }" }), 18, 6);
      this.bub = this.bubbles(scene2, 34);
      this.body = this.dragonBody(scene2);
      this.list = [];
      this.babies = [];
      this.hist = [];
      this.bl = 0;
      this.flash = [];
      this.hide = 0;
      this.clear();
    }
    clear() {
      this.list = [];
      this.babies = [];
      this.meteors?.forEach((m) => this.lines.end(m.tr));
      this.meteors = [];
      this.chicks = [];
      this.pearls = [];
      this.stars = [];
      this.hist = [];
      this.bl = 0;
      this.flash = [];
      this.grow = 0;
    }
    start(i) {
      this.clear();
      this.i = i;
      this.on = 1;
      this.t = 0;
      this.auto = 1.2;
      this.count = 0;
      this.done = false;
      this.boom = 0;
      if (i === 0) {
        this.list = [0, 1, 2].map((k2) => ({ k: k2, s: [5, 2.7, 2.3][k2], t: -1, d: 1, roll: 0, x: 0, z: 0 }));
      }
      if (i === 1) for (let k2 = 0; k2 < 16; k2++) this.blow(new V33(this.C.p.x + rnd(-13, 13), this.C.p.y + rnd(-21, -10), this.C.p.z + rnd(-5, 4)), rnd(0.8, 1.55), k2 % 2 === 0);
    }
    end() {
      if (this.i === 3) this.unveil();
      this.on = 0;
      this.t2 = 0;
      this.babies.forEach((b) => {
        b.free = true;
      });
    }
    get busy() {
      return this.on || this.tm > 0;
    }
    // さわった所に起きること。p は輪の少し手前の点
    tap(p, by) {
      const { fx: fx2, sound: sound2 } = this;
      this.count++;
      this.auto = Math.max(this.auto, 1.4);
      switch (this.i) {
        case 0: {
          const w = this.list.find((w2) => w2.t >= 0 && w2.p && this.project(w2.p) && Math.hypot(this.q.x - by.x, (this.q.y - by.y) * 1.3) < 2.4 * w2.s * this.q.ppu);
          this.bloomAt(p);
          if (w && w.roll <= 0) {
            w.roll = TAU;
            this.spout(w);
            sound2.whale(w.k);
          } else if (this.list.every((w2) => w2.t < 0)) this.leap();
          return;
        }
        case 1: {
          const b = this.list.filter((b2) => !b2.pop && this.project(b2.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(34 * by.u, b2.r * 1.15 * this.q.ppu)).sort((a, c) => c.p.z - a.p.z)[0];
          if (b) this.burst(b);
          else {
            const n = this.blow(p, rnd(0.9, 1.5), Math.random() < 0.55);
            n.g = 0;
            fx2.spark(p, 8, 2, 0.4, [1.4, 1.6, 1.9]);
            sound2.pop(2, 0.07);
          }
          return;
        }
        case 2: {
          const s = this.stars.find((s2) => s2.g > 0.5 && this.project(s2.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(40 * by.u, s2.s * this.q.ppu));
          if (s) {
            s.spin = TAU;
            s.hop = 1;
            fx2.spark(s.p, 16, 4, 0.7, [2, 1.7, 0.8]);
            sound2.spark(s.n % 4);
          } else {
            fx2.spark(p, 6, 1.6, 0.4, [2, 1.8, 1]);
            this.wish(p);
          }
          return;
        }
        case 3: {
          this.drop(p);
          return;
        }
        default: {
          fx2.ring(p, 2, [1.6, 1.4, 1]);
          const c = this.chicks.find((c2) => this.project(c2.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(44 * by.u, c2.s * 1.1 * this.q.ppu));
          if (c) {
            c.hop = 1;
            c.v.y = 3;
            sound2.piyo();
            fx2.spark(c.p, 10, 2.4, 0.5);
            return;
          }
          this.launch(p);
        }
      }
    }
    project(p) {
      this.q = this.proj(p);
      return this.q.d > 1;
    }
    // 輪が形に変わる瞬間（2回）
    bloom(k2) {
      const { fx: fx2, C: C3 } = this;
      if (this.i === 0) {
        this.list.forEach((w, j) => {
          if (w.t < 0) this.leapOne(w, j * 0.22, j ? (j % 2 ? 1 : -1) * 34 : 0);
          else this.spout(w);
        });
      }
      if (this.i === 1) this.list.forEach((b, j) => {
        if (!b.pop) b.fuse = 0.05 + j * 0.06;
      });
      if (this.i === 2) {
        for (let j = 0; j < 7; j++) this.meteor(j * 0.16 + rnd(0, 0.1));
        const L = this.stars.filter((s) => !s.go);
        if (!k2) {
          for (let j = L.length; j < 10; j++) {
            const a = j * 2.4;
            this.place(new V33(C3.p.x + Math.cos(a) * 4, C3.p.y + Math.sin(a) * 4, C3.p.z + 1.5));
          }
          const A = this.stars.filter((s) => !s.go).slice(-10), slot = Array.from({ length: 10 }, (_, j) => {
            const a = PI / 2 + j / 10 * TAU, f = FORM[2](a);
            return new V33(C3.p.x + f[0] * 5.6, C3.p.y - 0.9 + f[1] * 5.6, C3.p.z + 1.5);
          });
          slot.forEach((v) => {
            const s = A.sort((x, y) => x.p.distanceToSquared(v) - y.p.distanceToSquared(v)).shift();
            v.s = s;
            s.goal = v;
            s.lg = 0;
          });
          slot.forEach((v, j) => {
            v.s.to = slot[(j + 1) % 10].s;
          });
        }
        this.stars.forEach((s) => {
          s.spin = TAU;
          s.hop = 1;
          fx2.spark(s.p, 8, 5, 0.8, [2, 1.7, 0.8]);
        });
      }
      if (this.i === 3) {
        this.pulse();
        this.pulse(1.2);
        this.grow += 3;
      }
      if (this.i === 4) for (let j = 0; j < 5; j++) this.launch(new V33(C3.p.x + (j - 2) * 5.4, C3.p.y + [3, 6.4, 1, 6.4, 3][j] - k2, C3.p.z - 5), Math.abs(j - 2) * 0.3 + (j > 2 ? 0.12 : 0));
    }
    // ---- 0 くじら ----
    leap() {
      const d = Math.random() < 0.5 ? 1 : -1;
      this.list.forEach((w, j) => this.leapOne(w, j * 0.42, -d * (j * 13), d));
      this.sound.whale(0);
    }
    leapOne(w, delay, x, d = 1) {
      w.t = -delay;
      w.wait = delay;
      w.t = 0;
      w.x = x;
      w.d = d;
      w.roll = 0;
      w.splash = 0;
      w.z = -96 - w.k * 9;
    }
    spout(w) {
      const p = P3.copy(w.p);
      p.y += w.s * 1.1;
      for (let i = 0; i < 26; i++) this.fx.add(p.x, p.y, p.z, rnd(-3, 3) * w.s * 0.5, rnd(3, 7) * w.s * 0.8, rnd(-1, 1), w.s * rnd(0.4, 1), rnd(0.9, 1.7), glow(RAIN[i % 12], 1.5), 1, 1, -w.s * 1.5, 1.1);
    }
    whales(dt) {
      if (this.on && this.auto <= 0 && this.boom < 1 && this.list.every((w) => w.t < 0)) {
        this.auto = 2.6;
        this.leap();
      }
      const T = 5.4, H2 = 57;
      for (const w of this.list) {
        if (w.wait > 0) {
          w.wait -= dt;
          continue;
        }
        if (w.t < 0) continue;
        w.t += dt;
        const u = w.t / T;
        if (u >= 1) {
          w.t = -1;
          w.p = null;
          continue;
        }
        const x0 = w.x - w.d * 34, x = x0 + w.d * 68 * u, h = w.k ? 48 : 56, y = H2 - 12 + (h + 12) * 4 * u * (1 - u), vx = w.d * 68, vy = (h + 12) * 4 * (1 - 2 * u);
        w.p = (w.p || new V33()).set(this.C.p.x + x, y, this.C.p.z + w.z);
        if (w.roll > 0) w.roll = Math.max(0, w.roll - dt * 3.4);
        look(vx, vy * 0.62, 42, q4);
        if (w.roll) q4.multiply(new Qt().setFromAxisAngle(new V33(0, 0, 1), w.roll));
        this.whale.put(w.p, q4, w.s, w.k ? [0.92, 0.9, 1.16] : [0.8, 0.94, 1.16]);
        const st = y > H2 + 3 ? 1 : 0;
        if (st !== w.splash) {
          w.splash = st;
          const S2 = this.shared, k2 = S2.uCloudHi.value, q = S2.uSunCol.value, c = [k2.r * 0.8 + q.r * 0.34, k2.g * 0.8 + q.g * 0.34, k2.b * 0.8 + q.b * 0.34];
          for (let i = 0; i < 22; i++) this.fx.add(w.p.x + rnd(-1, 1) * w.s * 1.6, H2 + rnd(-1, 2), w.p.z + 7, rnd(-1, 1) * w.s * 2.6, rnd(0.3, 1) * w.s * 3.4, 2, w.s * rnd(0.9, 2), rnd(1.1, 2.1), c, 0.75, 0, -w.s * 1.6, 1.1);
          if (!w.k) this.sound.whoosh(0.05);
        }
        if (st && Math.random() < dt * 14) this.fx.add(w.p.x + rnd(-1, 1) * w.s, w.p.y + rnd(-1, 1) * w.s, w.p.z + w.s, -w.d * 3, 0, 0, w.s * 0.5, 1.6, [2, 1.6, 1.1], 1, 1, -1.5, 0.5);
      }
    }
    // ---- 1 シャボン玉 ----
    bubbles(scene2, n) {
      const g = new THREE10.InstancedBufferGeometry();
      g.setAttribute("position", new THREE10.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      const a = new THREE10.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new THREE10.InstancedBufferAttribute(new Float32Array(n * 2), 2);
      g.setAttribute("aP", a.setUsage(THREE10.DynamicDrawUsage));
      g.setAttribute("aQ", b.setUsage(THREE10.DynamicDrawUsage));
      g.instanceCount = 0;
      const m = new THREE10.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE10.CustomBlending,
        blendSrc: THREE10.OneFactor,
        blendDst: THREE10.OneMinusSrcAlphaFactor,
        blendEquation: THREE10.AddEquation,
        uniforms: this.shared,
        vertexShader: "attribute vec4 aP; attribute vec2 aQ; varying vec2 u; varying vec2 vQ; uniform float uTime; void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float w=sin(uTime*2.6+aQ.x*40.)*.035; u=position.xy; vQ=aQ; mv.xy+=position.xy*aP.w*vec2(1.+w,1.-w); gl_Position=projectionMatrix*mv; }",
        fragmentShader: `varying vec2 u,vQ; uniform float uTime; uniform vec3 uTop,uHor,uSunCol;
void main(){ float r=length(u); if(r>1.||vQ.y<.01) discard; float z=sqrt(max(0.,1.-r*r)), f=pow(1.-z,2.2); vec3 n=vec3(u,z);
 float s=n.y*1.6+sin(n.x*3.+uTime*.7+vQ.x*30.)*.35+sin(n.y*4.-uTime*.5+vQ.x*11.)*.3+z*1.1; vec3 c=.55+.45*cos(6.283*(s*.62+vec3(0.,.33,.67)));
 vec3 sky=mix(uHor,uTop,smoothstep(-.6,.8,n.y)); float a=f*.42+.045; vec3 o=(c*1.25+sky*.35)*(f*.95+.09);
 vec2 h=u-vec2(-.38,.46); float k=smoothstep(.17,.1,length(h*vec2(1.,1.5)+vec2(h.y*.6,0.))); vec2 h2=u-vec2(.42,-.5); k+=smoothstep(.12,.04,length(h2*vec2(1.,1.6)-vec2(h2.y*.7,0.)))*.5; o+=(vec3(1.5)+uSunCol*.3)*k*.9; a+=k*.6;
 float e=smoothstep(1.,.965,r)*vQ.y; gl_FragColor=vec4(o*e,a*e); }`
      });
      const M = new THREE10.Mesh(g, m);
      M.frustumCulled = false;
      M.renderOrder = 6;
      scene2.add(M);
      return { g, a, b, M, n };
    }
    blow(p, r, baby) {
      if (this.list.length >= 32) this.list.shift();
      const o = { p: p.clone(), r, g: 0.6, baby: baby ? PASTEL[Math.random() * 8 | 0] : null, seed: Math.random(), v: rnd(0.9, 1.7), ph: Math.random() * TAU, z0: p.z };
      this.list.push(o);
      return o;
    }
    burst(b) {
      b.pop = 1e-3;
      const { fx: fx2 } = this;
      fx2.ring(b.p, b.r * 2.6, [1.5, 1.7, 2], 0.5);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU;
        fx2.add(b.p.x + Math.cos(a) * b.r, b.p.y + Math.sin(a) * b.r, b.p.z, Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0, 0.55, 0.9, glow(PASTEL[i % 8], 1.7), 1, 1, -1.6, 2);
      }
      this.sound.pop(4 + this.count % 6);
      if (b.baby) {
        const free = this.flock().flying.filter((f2) => !this.babies.some((o) => o.b === f2)), f = free.sort((x, y) => x.p.distanceToSquared(b.p) - y.p.distanceToSquared(b.p))[0];
        this.babies.push({ p: b.p.clone(), c: b.baby, b: f || null, t: 0, s: b.r * 0.62, from: b.p.clone(), spin: 0 });
        if (f) this.chirp(f, 0.5);
        this.sound.baby(this.babies.length);
      }
    }
    soap(dt) {
      const { C: C3, bub } = this, K = this.kite().p;
      let k2 = 0;
      if (this.on && this.auto <= 0) {
        this.auto = rnd(0.5, 0.9);
        if (this.list.length < 24 && this.boom < 1) this.blow(new V33(C3.p.x + rnd(-13, 13), C3.p.y - rnd(13, 15), C3.p.z + rnd(-5, 4)), rnd(0.8, 1.6), Math.random() < 0.5 && this.babies.length < 24);
      }
      this.list = this.list.filter((b) => !(b.pop > 0.14) && b.p.y < C3.p.y + 17);
      this.list.sort((a, b) => a.p.z - b.p.z);
      for (const b of this.list) {
        b.g = Math.min(1, b.g + dt * 1.4);
        if (b.fuse > 0 && (b.fuse -= dt) <= 0) {
          this.burst(b);
        }
        b.p.y += b.v * dt * (this.on ? 1 : 3);
        b.p.x += Math.sin(this.tm * 0.9 + b.ph) * 0.5 * dt;
        if (this.on && !b.pop && b.g === 1 && K.distanceTo(b.p) < b.r + 1.1) this.burst(b);
        if (b.pop) b.pop += dt;
        const g = 1 - (1 - b.g) ** 3, r = b.r * (g + (b.pop ? b.pop * 1.6 : 0)), A = b.pop ? sat(1 - b.pop * 7) : 1;
        bub.a.setXYZW(k2, b.p.x, b.p.y, b.p.z, r);
        bub.b.setXY(k2, b.seed, A * this.show);
        k2++;
        if (b.baby && !b.pop) {
          look(Math.sin(this.tm * 0.7 + b.ph) * 0.5, 0.1, 1, q4);
          q4.multiply(new Qt().setFromAxisAngle(new V33(0, 0, 1), Math.sin(this.tm * 1.1 + b.ph) * 0.35));
          P3.copy(b.p);
          P3.y -= b.r * 0.2;
          this.octo.put(P3, q4, r * 0.62 * this.show, b.baby);
        }
      }
      bub.g.instanceCount = k2;
      bub.a.needsUpdate = bub.b.needsUpdate = true;
      bub.M.visible = k2 > 0;
      for (const o of this.babies) {
        o.t += dt;
        const u = smooth(0, 1.1, o.t);
        if (o.b && !o.free) {
          P3.set(0, 0.34 * o.b.size, 0.05).applyQuaternion(o.b.q).add(o.b.at || o.b.p);
          P3.y += 0.16;
          P3.z += 0.35;
          o.p.lerpVectors(o.from, P3, u);
          o.p.y += Math.sin(u * PI) * 2.2;
        } else {
          o.p.y += dt * (1.2 + o.t * 0.3);
        }
        look(Math.sin(o.t * 2) * 0.25, 0.05, 1, q4);
        if (o.t < 1.1) q4.multiply(new Qt().setFromAxisAngle(new V33(0, 0, 1), u * TAU));
        const j = 1 + Math.sin(o.t * 7) * 0.06;
        this.octo.put(o.p, q4, new V33(1 / j, j, 1 / j).multiplyScalar(mix(o.s, 0.82, u) * this.show), o.c);
      }
    }
    // ---- 2 星をつなぐ ----
    wish(p) {
      this.meteor(0, p.clone());
    }
    meteor(delay, to = null) {
      const big = !!to, z = big ? to.z : this.C.p.z - rnd(16, 40), e = to || new V33(this.C.p.x + rnd(-16, 6) * 1.4, this.C.p.y + rnd(-5, 5), z), L = big ? 15 : rnd(26, 36), s = e.clone().add(new V33(L * 0.82, L * 0.57, big ? -3 : 0));
      this.meteors.push({ s, e, t: -delay, T: big ? 0.5 : rnd(1, 1.5), big, tr: null });
    }
    place(p) {
      const c = this.stars.length ? this.stars[this.stars.length - 1].n + 1 : 0;
      const near3 = this.stars.filter((s) => !s.go).sort((x, y) => x.p.distanceToSquared(p) - y.p.distanceToSquared(p))[0] || null;
      this.stars.push({ to: near3, lg: 0, p: p.clone(), g: 0.01, n: c, s: rnd(0.8, 1.05), spin: 0, hop: 1, ph: Math.random() * TAU });
      if (this.stars.filter((s) => !s.go).length > 10) this.stars.find((s) => !s.go).go = 1e-3;
      this.fx.spark(p, 18, 5, 0.7, [2, 1.7, 0.8]);
      this.fx.ring(p, 3, [1.8, 1.5, 0.7]);
      this.sound.star(c);
    }
    sky2(dt) {
      const { C: C3 } = this;
      if (this.on && this.auto <= 0) {
        this.auto = rnd(1.6, 2.4);
        this.meteor(0);
        if (this.count === 0 || Math.random() < 0.5) {
          const a = this.stars.length * 2.4 + 0.6;
          this.wish(new V33(C3.p.x + Math.cos(a) * rnd(2, 5.6), C3.p.y + Math.sin(a) * rnd(1.8, 5), C3.p.z + 1.5));
        }
      }
      this.meteors = this.meteors.filter((m) => {
        m.t += dt;
        if (m.t < 0) return true;
        m.tr ||= this.lines.get({ w: m.big ? 0.26 : 0.34, c: [2.1, 1.8, 1.25], every: 0.02, fade: m.big ? 6 : 3 });
        const u = Math.min(1, m.t / m.T);
        P3.lerpVectors(m.s, m.e, m.big ? 1 - (1 - u) ** 1.6 : u);
        this.lines.push(m.tr, P3.x, P3.y, P3.z, dt);
        if (Math.random() < dt * 40) this.fx.spark(P3, 1, 1, m.big ? 0.5 : 0.9, [2, 1.7, 1], 0.8);
        if (u >= 1) {
          this.lines.end(m.tr);
          if (m.big && this.on) this.place(m.e);
          return false;
        }
        return true;
      });
      this.stars = this.stars.filter((s) => {
        s.g = Math.min(1, s.g + dt * 2.6);
        s.hop = Math.max(0, s.hop - dt * 1.4);
        s.spin = Math.max(0, s.spin - dt * 8);
        if (s.go) {
          s.go += dt;
          s.p.x -= dt * 26 * s.go;
          s.p.y -= dt * 18 * s.go;
          if (Math.random() < dt * 30) this.fx.spark(s.p, 1, 1, 0.6, [2, 1.7, 0.8]);
          if (s.go > 1.6) return false;
        }
        if (s.goal) s.p.lerp(s.goal, 1 - Math.exp(-dt * 3.2));
        const b = Math.sin(this.tm * 2 + s.ph), g = 1 - (1 - s.g) ** 3, k2 = s.s * (g + Math.sin(s.g * PI) * 0.35) * (1 + s.hop * 0.25 * Math.sin(s.hop * 20) + b * 0.03);
        q4.setFromEuler(new THREE10.Euler(0, s.spin + Math.sin(this.tm + s.ph) * 0.25, b * 0.1));
        this.star.put(s.p, q4, k2 * this.show, [1.12, 1.05, 0.9]);
        if (Math.random() < dt * 1.3) this.fx.spark(s.p, 1, 1.4, 0.5, [2, 1.8, 1.1], 1.2);
        return true;
      });
      for (const s of this.stars) {
        if (!s.to || s.go || s.to.go) continue;
        s.lg = Math.min(1, s.lg + dt * 1.6);
        const a = s.p, b = s.to.p, g = smooth(0.15, 1, s.lg), d = a.distanceTo(b);
        P3.lerpVectors(a, b, g * 0.5);
        q4.setFromEuler(new THREE10.Euler(0, 0, Math.atan2(b.y - a.y, b.x - a.x)));
        this.link.put(P3, q4, new V33(d * g, 0.3 * this.show, 1));
      }
    }
    // ---- 3 りゅう ----
    dragonBody(scene2) {
      const NS = 100, NR = 14, n = (NS + 1) * (NR + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), u = new Float32Array(n * 2), idx = [];
      for (let j = 0; j <= NS; j++) for (let i = 0; i <= NR; i++) {
        u[(j * (NR + 1) + i) * 2 + 1] = i / NR;
        if (j < NS && i < NR) {
          const a = j * (NR + 1) + i, b = a + NR + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      const g = new THREE10.BufferGeometry();
      g.setAttribute("position", new THREE10.BufferAttribute(pos, 3).setUsage(THREE10.DynamicDrawUsage));
      g.setAttribute("normal", new THREE10.BufferAttribute(nor, 3).setUsage(THREE10.DynamicDrawUsage));
      g.setAttribute("aU", new THREE10.BufferAttribute(u, 2).setUsage(THREE10.DynamicDrawUsage));
      g.setIndex(idx);
      const uF = { value: new THREE10.Vector4(-9, -9, -9, -9) }, L = (c) => `vec3(${c.map((v) => v.toFixed(3)).join(",")})`;
      const m = air(new THREE10.MeshStandardMaterial({ roughness: 0.5 }), this.shared, (s) => {
        s.uniforms.uF = uF;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aU; varying vec2 vU;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvU=aU;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vU; uniform vec4 uF; uniform vec3 uRim;").replace("#include <color_fragment>", `#include <color_fragment>
 vec2 q=vec2(vU.x*2.5,vU.y*14.); float bl=smoothstep(.17,.135,abs(vU.y-.5)); q.y+=.5*mod(floor(q.x),2.); vec2 w=fract(q)-vec2(.5,.5); float d=length(vec2(w.x+.32,w.y)*vec2(.92,1.)); float ed=smoothstep(.42,.62,d);
 vec3 gold=mix(${L(lch(0.87, 0.15, 88))},${L(lch(0.74, 0.17, 58))},ed*.85); float bd=smoothstep(.35,.5,abs(fract(vU.x*1.7)-.5)); vec3 bel=mix(${L(lch(0.95, 0.045, 88))},${L(lch(0.88, 0.08, 62))},bd*.8); diffuseColor.rgb=mix(gold,bel,bl); float fl=0.; for(int i=0;i<4;i++){ float e=vU.x-uF[i]; fl+=exp(-e*e*.5); } vec3 hue=.6+.4*cos(6.283*(vU.x*.16+vec3(0.,.33,.67)));`).replace("#include <opaque_fragment>", "outgoingLight+=diffuseColor.rgb*(.4+uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*1.4)*(1.-min(fl,1.)*.55)+hue*min(fl,1.3)*.85;\n#include <opaque_fragment>");
      });
      const M = new THREE10.Mesh(g, m);
      M.frustumCulled = false;
      M.visible = false;
      scene2.add(M);
      return { M, g, pos, nor, u, NS, NR, uF };
    }
    pulse(d = 0) {
      this.flash.push(-d * 9 - 1);
      if (this.flash.length > 4) this.flash.shift();
    }
    drop(p) {
      if (this.pearls.length > 10) this.pearls.shift();
      const a = Math.atan2(p.y - this.C.p.y, p.x - this.C.p.x);
      this.pearls.push({ p: p.clone(), a, g: 0.01, t: 0 });
      this.fx.spark(p, 12, 3, 0.5, [2, 1.6, 0.7]);
      this.fx.ring(p, 2.4, [1.8, 1.4, 0.6]);
      this.pulse();
      this.sound.star(this.count % 8);
    }
    veilKite() {
      this.hide = 1;
      const K = this.kite(), p = K.p;
      this.fx.puff(p, 26, 4.5, 2.4, [1.5, 1.15, 0.75], 0.6);
      this.fx.spark(p, 44, 7, 1, [2.2, 1.6, 0.6]);
      this.fx.ring(p, 8, [2, 1.5, 0.6]);
      K.g.visible = K.tail.mesh.visible = false;
      this.sound.finale();
      this.sound.gong();
    }
    unveil() {
      if (!this.hide) return;
      this.hide = 0;
      const K = this.kite();
      K.g.visible = K.tail.mesh.visible = true;
      K.pop = 0;
      this.fx.puff(K.p, 22, 4, 2, [1.5, 1.2, 0.85], 0.55);
      this.fx.spark(K.p, 34, 6, 0.9, [2.2, 1.6, 0.6]);
      this.sound.pop(5);
    }
    dragon(dt) {
      const { C: C3, body: B2 } = this, K = this.kite().p, H2 = this.hist, S2 = 0.24;
      if (this.on && !this.hide && this.t > 1.5) this.veilKite();
      if (!H2.length) H2.unshift(K.clone());
      let gd = 0;
      while (H2[0].distanceTo(K) > S2 && gd++ < 60) {
        H2.unshift(H2[0].clone().addScaledVector(P3.subVectors(K, H2[0]).normalize(), S2));
        if (H2.length > 120) H2.pop();
      }
      if (this.on && this.auto <= 0 && this.boom < 1) {
        this.auto = 3.2;
        const a = C3.a + 1.5;
        this.drop(ringAt(C3, C3.a - a, 0).add(new V33(rnd(-2, 2), rnd(-2, 2), 1)));
      }
      const want = this.hide && this.on ? 12 + Math.min(9, this.grow) : 0;
      this.bl = this.on ? damp(this.bl, want, 1.1, dt) : Math.max(0, this.bl - dt * 14);
      this.flash = this.flash.map((f) => f + dt * 13).filter((f) => f < 34);
      [0, 1, 2, 3].forEach((i) => B2.uF.value.setComponent(i, this.flash[i] ?? -9));
      B2.M.visible = this.bl > 0.4;
      const F = this.F ||= new V33(1, 0, 0), T = P3.subVectors(K, H2[Math.min(3, H2.length - 1)]);
      if (T.lengthSq() > 0.01) {
        T.normalize();
        F.lerp(T, 1 - Math.exp(-dt * 9)).normalize();
      }
      if (!B2.M.visible) {
        this.pearls.length = 0;
        return;
      }
      const L = this.bl, at = (s, o) => {
        const d0 = K.distanceTo(H2[0]);
        if (s < d0) return o.lerpVectors(K, H2[0], s / Math.max(d0, 1e-4));
        const x = (s - d0) / S2, i = Math.min(H2.length - 2, Math.floor(x));
        return i < 0 ? o.copy(H2[0]) : o.lerpVectors(H2[i], H2[i + 1], Math.min(1, x - i));
      };
      const cs = this.cs ||= Array.from({ length: B2.NS + 1 }, () => new V33()), fr = this.fr ||= Array.from({ length: B2.NS + 1 }, () => ({ T: new V33(), B: new V33(), X: new V33(), r: 0 })), s02 = 0.5, av = (H2.length - 2) * S2;
      for (let j = 0; j <= B2.NS; j++) at(Math.min(av, s02 + L * j / B2.NS), cs[j]);
      const ref = new V33(0, 1, 0.4), w = new V33();
      for (let j = 0; j <= B2.NS; j++) {
        const f = fr[j];
        f.T.subVectors(cs[Math.min(B2.NS, j + 1)], cs[Math.max(0, j - 1)]);
        if (f.T.lengthSq() < 1e-8) f.T.copy(j ? fr[j - 1].T : F).multiplyScalar(j ? 1 : -1);
        f.T.normalize();
      }
      for (let j = 0; j <= B2.NS; j++) {
        const s = s02 + L * j / B2.NS;
        w.set(-fr[j].T.y, fr[j].T.x, 0);
        cs[j].addScaledVector(w, 0.42 * smooth(0.8, 5, s) * Math.sin(s * 0.85 - this.tm * 3.4));
      }
      for (let j = 0; j <= B2.NS; j++) {
        const f = fr[j], u = j / B2.NS;
        f.T.subVectors(cs[Math.min(B2.NS, j + 1)], cs[Math.max(0, j - 1)]);
        if (f.T.lengthSq() < 1e-8) f.T.set(-F.x, -F.y, -F.z);
        f.T.normalize();
        f.B.copy(ref).addScaledVector(f.T, -ref.dot(f.T)).normalize();
        f.X.crossVectors(f.T, f.B);
        f.r = (0.56 + 0.12 * smooth(0, 0.25, u)) * Math.pow(Math.max(0, 1 - u), 0.62) + 0.035;
        for (let i = 0; i <= B2.NR; i++) {
          const a = i / B2.NR * TAU, c = Math.cos(a), q = Math.sin(a), o = j * (B2.NR + 1) + i, nx = f.B.x * c + f.X.x * q, ny = f.B.y * c + f.X.y * q, nz = f.B.z * c + f.X.z * q;
          B2.nor[o * 3] = nx;
          B2.nor[o * 3 + 1] = ny;
          B2.nor[o * 3 + 2] = nz;
          B2.pos[o * 3] = cs[j].x + nx * f.r;
          B2.pos[o * 3 + 1] = cs[j].y + ny * f.r;
          B2.pos[o * 3 + 2] = cs[j].z + nz * f.r;
          B2.u[o * 2] = s02 + L * u;
        }
      }
      for (const n of ["position", "normal", "aU"]) B2.g.attributes[n].needsUpdate = true;
      const g = smooth(0.5, 6, L), nT = Math.min(42, Math.floor(L * 2.1)), idx = (u) => fr[Math.min(B2.NS, Math.round(u * B2.NS))];
      for (let i = 0; i < nT; i++) {
        const u = (i + 0.6) / nT, f = idx(u), j = Math.min(B2.NS, Math.round(u * B2.NS));
        P3.copy(cs[j]).addScaledVector(f.B, f.r * 0.86);
        look(-f.T.x, -f.T.y, -f.T.z, q4, f.B);
        this.tuft.put(P3, q4, mix(0.95, 0.5, u) * g * (1 + 0.08 * Math.sin(this.tm * 6 + i)), RAIN[i % 12]);
      }
      for (const [d, k2] of [[-0.7, 1.1], [0, 1.45], [0.7, 1.1]]) {
        const f = fr[B2.NS];
        look(-f.T.x, -f.T.y, -f.T.z, q4, f.B);
        q4.multiply(new Qt().setFromAxisAngle(new V33(0, 1, 0), d));
        this.tuft.put(cs[B2.NS], q4, k2 * g, [1, 0.4, 0.2]);
      }
      for (const [u, k2] of [[0.16, 0], [0.5, 1]]) for (const s of [1, -1]) {
        const f = idx(u), j = Math.round(u * B2.NS);
        P3.copy(cs[j]).addScaledVector(f.X, s * f.r * 0.72).addScaledVector(f.B, -f.r * 0.5);
        look(-f.T.x, -f.T.y, -f.T.z, q4, f.B);
        q4.multiply(new Qt().setFromAxisAngle(new V33(1, 0, 0), 0.5 + Math.sin(this.tm * 4 + s + k2 * 2) * 0.4));
        this.leg.put(P3, q4, 1.5 * g);
      }
      look(F.x, clamp(F.y, -0.65, 0.02) * 0.8, F.z + 0.85, q4);
      const hop = 1 + 0.12 * Math.max(0, Math.sin((this.chomp || 0) * PI));
      this.chomp = Math.max(0, (this.chomp || 0) - dt * 3);
      P3.copy(K);
      P3.y += 0.1;
      P3.z += 0.3;
      this.head.put(P3, q4, 1.22 * hop * smooth(0.4, 2.5, L));
      if (Math.random() < dt * 26) {
        const j = Math.random() * B2.NS | 0;
        this.fx.spark(cs[j], 1, 1.2, 0.5, [2.1, 1.5, 0.5], 1.2);
      }
      this.pearls = this.pearls.filter((o) => {
        o.t += dt;
        o.g = Math.min(1, o.g + dt * 3);
        const q = ringAt(C3, C3.a - o.a, 0);
        q.z += 0.6;
        if (o.t > 0.4) o.p.lerp(q, 1 - Math.exp(-dt * 2.2));
        if (Math.random() < dt * 9) this.fx.spark(o.p, 1, 0.8, 0.5, [2.2, 1.8, 0.9]);
        if (o.t > 0.8 && (o.p.distanceTo(K) < 1.9 || o.t > 12)) {
          this.grow = Math.min(9, this.grow + 1);
          this.chomp = 1;
          this.pulse();
          this.fx.ring(o.p, 3.4, [2, 1.6, 0.7]);
          this.fx.spark(o.p, 20, 4.4, 0.7, [2.2, 1.7, 0.7]);
          this.sound.joined(this.grow + 2);
          return false;
        }
        this.pearl.put(o.p, new Qt(), (1 - (1 - o.g) ** 3) * (1 + 0.1 * Math.sin(this.tm * 7 + o.a)) * 0.95, [1, 0.74, 0.46]);
        return true;
      });
    }
    // ---- 4 花火 ----
    launch(p, delay = 0) {
      if (this.list.length >= 10) return;
      this.list.push({ s: new V33(p.x + rnd(-2, 2), this.C.p.y - 13, p.z), e: p.clone(), t: -delay, T: 0.62, n: this.boom2 = (this.boom2 || 0) + 1, tr: null });
      this.sound.hyu();
    }
    hana(p, n) {
      const { fx: fx2 } = this, kind = n % 6, c1 = glow(RAIN[n * 5 % 12], 1.15), c2 = glow(RAIN[(n * 5 + 4) % 12], 1.15), w = [1.5, 1.35, 0.75], out = (x, y, z, k2, c, s = 0.7, life = 2.1) => fx2.add(p.x, p.y, p.z, x * k2, y * k2, z * k2, s, life * rnd(0.85, 1.15), c, 1, 5, -0.9, 1.75), S2 = 8.2, line2 = (f, m, k2, c, s) => {
        for (let i = 0; i < m; i++) {
          const q = f(i / m * TAU, i / m);
          out(q[0], q[1], 0, k2, c, s);
        }
      };
      if (kind === 0) for (let q = 0; q < 3; q++) for (let i = 0; i < 12 + q * 8; i++) {
        const a = (i + q * 0.5) / (12 + q * 8) * TAU;
        out(Math.cos(a), Math.sin(a), rnd(-0.3, 0.3), S2 * [0.4, 0.72, 1.05][q], [w, c2, c1][q]);
      }
      if (kind === 1) {
        line2(FORM[0], 38, S2, c1);
        line2(FORM[0], 20, S2 * 0.55, w, 0.5);
      }
      if (kind === 2) {
        line2((a) => FORM[2](a), 45, S2 * 0.9, c1);
        line2((a) => [Math.cos(a), Math.sin(a)], 12, S2 * 0.3, w);
      }
      if (kind === 3) {
        line2((a) => [Math.cos(a), Math.sin(a)], 34, S2, c1);
        for (const s of [-1, 1]) line2((a) => [s * 0.36 + Math.cos(a) * 0.07, 0.28 + Math.sin(a) * 0.13], 5, S2, w);
        line2((a, u) => {
          const b = PI * (1.16 + 0.68 * u);
          return [Math.cos(b) * 0.56, Math.sin(b) * 0.56 + 0.05];
        }, 13, S2, w);
      }
      if (kind === 4) {
        line2((a) => {
          const r = 0.72 + 0.34 * Math.cos(5 * a);
          return [Math.cos(a) * r, Math.sin(a) * r];
        }, 48, S2, c1);
        line2((a) => [Math.cos(a), Math.sin(a)], 9, S2 * 0.22, [2.2, 1.9, 0.8]);
      }
      if (kind === 5) for (let i = 0; i < 46; i++) {
        const a = i * 2.4, r = Math.sqrt(i / 46);
        out(Math.cos(a) * r, Math.sin(a) * r + 0.3, rnd(-0.3, 0.3), S2, i % 3 ? [1.4, 1, 0.3] : c1, 0.6, 2.8);
      }
      fx2.spark(p, 14, 6, 0.8, [2, 1.8, 1.3]);
      fx2.puff(p, 3, 1, 3, glow(c1, 0.7), 0.3);
      this.G.flash = Math.min(1, (this.G.flash || 0) + 0.3);
      this.sound.hanabi(n);
      this.flock().flying.forEach((b) => {
        if (b.p.distanceTo(p) < 5) b.happy = 0.6;
      });
      if (n % 3 === 0 && this.chicks.length < 8 && this.on) this.chicks.push({ p: p.clone(), v: new V33(rnd(-1, 1), 2.5, 0), g: 0.01, s: 1.05, ph: Math.random() * TAU, hop: 0 });
    }
    fire(dt) {
      const { C: C3 } = this;
      if (this.on && this.auto <= 0 && this.boom < 1) {
        this.auto = rnd(1.3, 2);
        this.launch(new V33(C3.p.x + rnd(-6, 6), C3.p.y + rnd(-4, 5.5), C3.p.z - rnd(1, 5)));
      }
      this.list = this.list.filter((r) => {
        r.t += dt;
        if (r.t < 0) return true;
        const u = Math.min(1, r.t / r.T), e = 1 - (1 - u) ** 1.7;
        r.tr ||= this.lines.get({ w: 0.16, c: [2.2, 1.5, 0.6], every: 0.02, fade: 5 });
        P3.lerpVectors(r.s, r.e, e);
        P3.x += Math.sin(u * 9) * 0.18;
        this.lines.push(r.tr, P3.x, P3.y - 0.4, P3.z, dt);
        q4.setFromAxisAngle(new V33(0, 0, 1), -Math.atan2(r.e.x - r.s.x, r.e.y - r.s.y));
        this.rocket.put(P3, q4, 1.15);
        this.fx.spark(P3, 1, 1, 0.5, [2.2, 1.5, 0.6], 0.6);
        if (u >= 1) {
          this.lines.end(r.tr);
          this.hana(r.e, r.n);
          return false;
        }
        return true;
      });
      this.chicks = this.chicks.filter((c) => {
        c.g = Math.min(1, c.g + dt * 1.8);
        c.hop = Math.max(0, c.hop - dt);
        c.v.y += (-1.05 - c.v.y) * (1 - Math.exp(-dt * 1.6));
        c.v.x += (Math.sin(this.tm * 1.1 + c.ph) * 1.1 - c.v.x) * (1 - Math.exp(-dt * 2));
        c.p.addScaledVector(c.v, dt);
        const g = 1 - (1 - c.g) ** 3;
        q4.setFromEuler(new THREE10.Euler(0, Math.sin(this.tm * 0.8 + c.ph) * 0.4 + c.hop * TAU * (c.hop > 0 ? 1 : 0), c.v.x * 0.22));
        P3.copy(c.p);
        P3.z += 1.5;
        this.chick.put(P3, q4, c.s * g * this.show * 1.15);
        return c.p.y > C3.p.y - 15;
      });
    }
    update(dt) {
      if (!this.busy && !this.list.length) {
        if (!this.idleDone) {
          this.idleDone = true;
          this.show = 0;
          for (const p of this.pools) {
            p.begin();
            p.end();
          }
          this.bub.M.visible = this.body.M.visible = false;
        }
        return;
      }
      this.idleDone = false;
      this.t += dt;
      this.tm = (this.tm || 0) + dt;
      this.auto -= dt;
      this.show = damp(this.show ?? 0, this.on, this.on ? 3 : 1.6, dt);
      for (const p of this.pools) p.begin();
      [this.whales, this.soap, this.sky2, this.dragon, this.fire][this.i]?.call(this, dt);
      for (const p of this.pools) p.end();
      if (!this.on && (this.t2 = (this.t2 || 0) + dt) > 4) {
        this.clear();
        this.tm = 0;
      }
    }
    get pools() {
      return this._p ||= [this.whale, this.octo, this.star, this.rocket, this.chick, this.head, this.tuft, this.leg, this.pearl, this.link];
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/birds.js
  var THREE11 = __toESM(require_three());
  var INK3 = lch(0.2, 0.03, 40);
  var W = lch(0.97, 0.01, 90);
  var CREAM = lch(0.94, 0.035, 85);
  var BLUSH3 = lch(0.75, 0.13, 15);
  var OR = lch(0.76, 0.16, 62);
  var sp = (x, a, b) => smooth(a, b, x);
  var SPECIES = [
    {
      id: "sparrow",
      n: 3,
      size: 0.62,
      b: [0.27, 0.27, 0.42],
      h: [0.13, 0.36, 0.25],
      col: lch(0.6, 0.09, 55),
      belly: CREAM,
      beak: ["cone", 0.12, lch(0.35, 0.03, 50)],
      wing: { L: 0.72, c: 0.42, shape: "round", col: [lch(0.55, 0.1, 52), lch(0.42, 0.06, 50), lch(0.35, 0.04, 50)], bar: W },
      tail: [0.42, 0.17, 0, lch(0.42, 0.06, 50)],
      leg: 0.16,
      flap: 9.5,
      paint: [{ col: lch(0.5, 0.11, 42), f: (x, y, z) => z > 0.16 ? sp(y, 0.2, 0.26) : 0 }, { col: W, f: (x, y, z) => z > 0.2 ? sp(Math.hypot(Math.abs(x) - 0.2, y - 0.1, z - 0.36), 0.15, 0.1) : 0 }, { col: INK3, f: (x, y, z) => z > 0.2 ? Math.max(sp(Math.hypot(Math.abs(x) - 0.23, y - 0.06, z - 0.33), 0.065, 0.04), z > 0.5 ? sp(Math.hypot(x, y + 0.06, z - 0.56), 0.09, 0.06) : 0) : 0 }],
      v: 0
    },
    { id: "mejiro", n: 3, size: 0.56, b: [0.26, 0.26, 0.4], h: [0.13, 0.35, 0.245], col: lch(0.73, 0.155, 122), belly: lch(0.95, 0.05, 105), beak: ["cone", 0.14, INK3], wing: { L: 0.68, c: 0.4, shape: "round", col: [lch(0.68, 0.15, 125), lch(0.55, 0.1, 130), lch(0.42, 0.06, 130)] }, tail: [0.36, 0.15, 0.04, lch(0.5, 0.09, 130)], leg: 0.15, ring: W, flap: 11, v: 1 },
    { id: "bluebird", n: 2, size: 0.66, b: [0.26, 0.27, 0.43], h: [0.14, 0.37, 0.25], col: lch(0.58, 0.17, 255), belly: W, beak: ["cone", 0.12, INK3], wing: { L: 0.78, c: 0.42, shape: "round", col: [lch(0.56, 0.18, 256), lch(0.45, 0.15, 262), lch(0.32, 0.08, 265)] }, tail: [0.46, 0.18, 0, lch(0.45, 0.15, 262)], leg: 0.15, flap: 9, paint: [{ col: lch(0.78, 0.14, 62), f: (x, y, z) => sp(-y, -0.1, 0.04) * sp(-y, 0.2, 0.1) * sp(z, -0.34, -0.12) * sp(-z, -0.2, 0) * 0.85 }], v: 2 },
    { id: "swallow", n: 3, size: 0.74, b: [0.21, 0.2, 0.45], h: [0.08, 0.4, 0.21], col: lch(0.36, 0.09, 265), belly: W, beak: ["cone", 0.1, INK3], wing: { L: 1.12, c: 0.34, shape: "point", sweep: 0.42, col: [lch(0.4, 0.1, 262), lch(0.32, 0.07, 265), lch(0.26, 0.05, 265)] }, tail: [0.72, 0.12, 0.8, lch(0.32, 0.07, 265)], leg: 0.1, flap: 7.5, paint: [{ col: lch(0.8, 0.1, 55), f: (x, y, z) => z > 0.4 ? sp(Math.hypot(x * 0.7, (y + 0.05) * 1.3, z - 0.56), 0.17, 0.08) * 0.9 : 0 }], v: 3 },
    { id: "dove", n: 2, size: 0.86, b: [0.27, 0.27, 0.48], h: [0.17, 0.42, 0.22], col: W, belly: W, beak: ["cone", 0.12, lch(0.82, 0.09, 30)], wing: { L: 0.98, c: 0.5, shape: "round", col: [W, lch(0.95, 0.015, 260), lch(0.9, 0.025, 260)] }, tail: [0.5, 0.3, 0, lch(0.95, 0.012, 260)], leg: 0.14, legCol: lch(0.72, 0.13, 20), flap: 6.8, v: 4 },
    { id: "gull", n: 2, size: 1, b: [0.25, 0.25, 0.52], h: [0.13, 0.46, 0.22], col: W, belly: W, beak: ["hook", 0.2, lch(0.85, 0.16, 85)], wing: { L: 1.3, c: 0.42, shape: "point", sweep: 0.25, col: [lch(0.78, 0.025, 255), lch(0.8, 0.025, 255), INK3], tip: 0.8 }, tail: [0.4, 0.2, 0, W], leg: 0.18, legCol: lch(0.82, 0.15, 80), flap: 4.4, v: 5 },
    { id: "duck", n: 2, size: 0.96, b: [0.3, 0.28, 0.52], h: [0.2, 0.56, 0.22], neck: 0.15, col: lch(0.72, 0.035, 75), belly: lch(0.9, 0.02, 85), beak: ["duck", 0.24, lch(0.85, 0.16, 88)], wing: { L: 1, c: 0.42, shape: "point", sweep: 0.1, col: [lch(0.66, 0.035, 75), lch(0.56, 0.16, 262), lch(0.5, 0.04, 70)] }, tail: [0.3, 0.16, 0, W], leg: 0.14, flap: 7.4, paint: [{ col: lch(0.52, 0.12, 158), f: (x, y, z) => sp(z + y * 0.35, 0.5, 0.54) }, { col: W, f: (x, y, z) => sp(Math.abs(z + y * 0.35 - 0.49), 0.035, 0.02) }, { col: lch(0.46, 0.09, 40), f: (x, y, z) => sp(z + y * 0.35, 0.24, 0.34) * sp(z + y * 0.35, 0.48, 0.455) }], v: 6 },
    { id: "parrot", n: 2, size: 0.98, b: [0.25, 0.26, 0.46], h: [0.16, 0.4, 0.25], col: lch(0.64, 0.22, 27), belly: lch(0.68, 0.21, 32), beak: ["parrot", 0.2, lch(0.3, 0.02, 60)], wing: { L: 1.05, c: 0.46, shape: "round", col: [lch(0.64, 0.22, 27), lch(0.88, 0.17, 95), lch(0.58, 0.18, 258)] }, tail: [1, 0.16, -0.5, lch(0.58, 0.18, 258)], leg: 0.15, flap: 6, paint: [{ col: W, f: (x, y, z) => z > 0.36 ? sp(Math.hypot(Math.abs(x) - 0.2, y - 0.17, z - 0.5), 0.16, 0.11) : 0 }], v: 7 },
    { id: "crane", n: 2, size: 1.24, b: [0.23, 0.23, 0.5], h: [0.12, 1.14, 0.15], neck: 0.075, col: W, belly: W, beak: ["cone", 0.36, lch(0.55, 0.06, 110)], wing: { L: 1.5, c: 0.52, shape: "broad", col: [W, W, INK3], back: 1 }, tail: [0.34, 0.22, 0, W], leg: 0.72, legCol: INK3, trail: 1, flap: 3.4, paint: [{ col: lch(0.6, 0.22, 25), any: 1, f: (x, y, z) => z > 1.02 ? sp(y, 0.215, 0.235) : 0 }, { col: INK3, f: (x, y, z) => z > 0.5 && z < 1.08 ? sp(z, 0.55, 0.72) * sp(y - (z - 0.5) * 0.1, 0.1, 0.03) : 0 }], v: 8 },
    { id: "flamingo", n: 2, size: 1.14, b: [0.25, 0.25, 0.46], h: [0.14, 1.1, 0.155], neck: 0.075, col: lch(0.78, 0.15, 10), belly: lch(0.84, 0.12, 12), beak: ["flamingo", 0.26, lch(0.93, 0.04, 40)], wing: { L: 1.24, c: 0.46, shape: "broad", col: [lch(0.77, 0.16, 12), lch(0.68, 0.2, 18), INK3], tip: 0.84 }, tail: [0.3, 0.18, 0, lch(0.8, 0.14, 10)], leg: 0.8, legCol: lch(0.74, 0.16, 10), trail: 1, flap: 4.2, v: 9 },
    { id: "swan", n: 1, size: 1.34, b: [0.33, 0.31, 0.62], h: [0.14, 1.2, 0.165], neck: 0.1, col: W, belly: W, beak: ["duck", 0.24, lch(0.78, 0.17, 60)], wing: { L: 1.5, c: 0.56, shape: "broad", col: [W, W, lch(0.95, 0.015, 250)] }, tail: [0.34, 0.22, 0, W], leg: 0.2, legCol: INK3, flap: 3.2, paint: [{ col: INK3, f: (x, y, z) => z > 1.28 ? sp(z, 1.29, 1.33) : 0 }], v: 10 },
    { id: "eagle", n: 1, size: 1.5, b: [0.28, 0.27, 0.54], h: [0.14, 0.48, 0.235], col: lch(0.46, 0.075, 50), belly: lch(0.5, 0.075, 52), beak: ["hook", 0.24, lch(0.84, 0.16, 85)], wing: { L: 1.6, c: 0.62, shape: "broad", col: [lch(0.48, 0.08, 50), lch(0.4, 0.06, 50), lch(0.33, 0.04, 50)] }, tail: [0.52, 0.36, 0, W], leg: 0.18, legCol: lch(0.84, 0.16, 85), brow: 1, flap: 2.6, paint: [{ col: W, f: (x, y, z) => sp(z + y * 0.25, 0.36, 0.42) }], v: 11 }
  ];
  var birdGeo = (s) => baked("bird-" + s.id, () => makeBird(s));
  function makeBird(s) {
    const [bw, bh, bl] = s.b, [hy, hz2, hr] = s.h, pr = [E([0, 0, 0], [bw, bh, bl], s.col, 0, { k: 0.06 }), E([0, 0, -bl * 0.72], [bw * 0.55, bh * 0.5, bl * 0.5], s.col, 0, { k: 0.1 })];
    if (s.neck) {
      pr.push(C([0, 0.02, bl * 0.7], [0, hy * 0.7, hz2 * 0.82], s.neck * 1.5, s.neck, s.col, 0, { k: 0.12 }), C([0, hy * 0.7, hz2 * 0.82], [0, hy, hz2], s.neck, s.neck, s.col, 0, { k: 0.06 }));
    }
    pr.push(E([0, hy, hz2], [hr, hr * 0.95, hr], s.col, 0, { k: s.neck ? 0.05 : 0.14 }));
    const paints = [{ col: s.belly, f: (x, y, z) => sp(-y + Math.max(0, z) * 0.28 + (s.neck ? 0 : 0.02), 0.03, 0.11) }, ...s.paint || [], { col: BLUSH3, f: (x, y, z) => 0.6 * sp(Math.hypot(Math.abs(x) - hr * 0.86, y - hy + hr * 0.32, z - hz2 - hr * 0.42), hr * 0.42, hr * 0.2) }], P = new Parts().addSkin(skin(pr, paints, 0.034)), part = [], fill = (t, a, b) => {
      while (part.length < P.pos.length / 3 * 3) {
        const v = part.length / 3;
        part.push(t, a ? a(v) : 0, b ? b(v) : 0);
      }
    }, headW = (v) => {
      const y = P.pos[v * 3 + 1], z = P.pos[v * 3 + 2];
      void y;
      return s.neck ? smooth(bl * 0.55, hz2 * 0.8, z) : smooth(hz2 - hr * 1.5, hz2 - hr * 0.3, z);
    }, hw2 = (v) => s.neck ? smooth(hz2 * 0.72, hz2 * 0.92, P.pos[v * 3 + 2]) : 1;
    for (const q of [1, -1]) {
      let d = [q * 0.72, 0.2, 0.66];
      const l = Math.hypot(...d);
      d = d.map((v) => v / l);
      let t = hr * 2.2;
      const at = () => [d[0] * t, hy + d[1] * t, hz2 + d[2] * t];
      for (let i = 0; i < 60; i++) {
        const e = field(pr, ...at());
        if (e < 8e-4) break;
        t -= e * 0.8;
      }
      const p = at(), n = grad(pr, ...p), r = hr * (s.neck ? 0.2 : 0.19), on = (k2) => p.map((v, i) => v + n[i] * k2);
      if (s.ring) P.ball(on(-4e-3), [r * 1.55, r * 1.6, 0.02], s.ring, 0, { n, seg: 16 });
      P.ball(on(2e-3), [r, r * 1.2, r * 0.55], INK3, 0, { n, gloss: 1, seg: 14 });
      P.ball([p[0] + n[0] * r * 0.52, p[1] + r * 0.5 + n[1] * r * 0.5, p[2] + n[2] * r * 0.52], [r * 0.4, r * 0.42, r * 0.2], [1.5, 1.5, 1.45], 0, { n, gloss: 0.5, seg: 8 });
      if (s.brow) P.ball([p[0] * 0.98, p[1] + r * 1.2, p[2] - 0.01], [r * 1.5, r * 0.42, r * 0.5], W, 0, { n, roll: q * -0.42, seg: 10 });
    }
    const [bk, len, bc] = s.beak, z0 = hz2 + hr * 0.86, y0 = hy - hr * 0.06;
    if (bk === "cone") P.tube([[0, y0, z0 - 0.06], [0, y0 - 5e-3, z0 + len * 0.5], [0, y0 - 0.015, z0 + len]], (t) => hr * (t < 0.3 ? 0.3 : t < 0.7 ? 0.2 : 0.03), bc, 0, { gloss: 0.4, seg: 9 });
    if (bk === "hook" || bk === "parrot") {
      const k2 = bk === "parrot" ? 0.5 : 0.32;
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const a = i / 9 * 1.75;
        pts.push([0, y0 + 0.03 - len * 0.62 * (1 - Math.cos(a)), z0 - 0.08 + (len + 0.08) * 0.92 * Math.sin(Math.min(a, PI / 2)) - (a > PI / 2 ? 0.03 : 0)]);
      }
      P.tube(pts, (t) => hr * mix(k2, 0.05, Math.pow(t, 1.6)), bc, 0, { gloss: 0.5, seg: 11 });
    }
    if (bk === "duck") {
      P.ball([0, y0 - 0.02, z0 + len * 0.4], [hr * 0.42, len * 0.62, hr * 0.17], bc, 0, { n: [0, 1, 0.12], gloss: 0.4, seg: 14 });
    }
    if (bk === "flamingo") {
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const a = i / 9 * 1.6;
        pts.push([0, y0 - len * 0.8 * (1 - Math.cos(a)), z0 - 0.06 + len * 0.95 * Math.sin(a)]);
      }
      P.tube(pts, (t) => hr * mix(0.44, 0.08, Math.pow(t, 2)), (t) => t > 0.66 ? INK3 : bc, 0, { gloss: 0.4, seg: 10 });
    }
    if (s.id === "mejiro" || s.id === "sparrow" || s.id === "bluebird") for (const a of [-0.3, 0, 0.3]) P.tube([[a * 0.05, hy + hr * 0.85, hz2 - 0.02], [a * 0.12, hy + hr * 1.18, hz2 - 0.07], [a * 0.2, hy + hr * 1.3, hz2 - 0.15]], (t) => 0.017 * (1 - t * 0.7), s.col, 0, { seg: 6, fuzz: 0.6 });
    fill(2, headW, hw2);
    for (let v = 0; v < part.length / 3; v++) if (part[v * 3 + 1] < 0.01) part[v * 3] = 0;
    const quad = (pts, n, cols, gloss = 0) => {
      const o = P.pos.length / 3;
      pts.forEach((p, i) => {
        P.pos.push(...p);
        P.nor.push(...n);
        P.vert(cols[i] || cols[0], 0, gloss, 0.25);
      });
      for (let i = 1; i < pts.length - 1; i++) P.idx.push(o, o + i, o + i + 1);
    };
    const [tl, tw, fork, tc] = s.tail, nf = 5;
    for (let i = 0; i < nf; i++) {
      const u = (i / (nf - 1) - 0.5) * 2, a = u * tw * 1.5, L = tl * (fork >= 0 ? 1 - fork * (1 - Math.abs(u)) * 0.72 : 1 + fork * Math.abs(u)), w2 = 0.075 + tw * 0.12, z = -bl * 0.98, y = -0 - Math.abs(u) * 0.012 + i * 1e-3, c = Math.cos(a), q = Math.sin(a), R2 = (x, d) => [x * c - d * q * 0.9, y + 0.02 + d * 0.02, z + 0.1 - x * q - d * c], col = tc.map((v) => v * (0.92 + 0.16 * (i & 1)));
      quad([R2(-w2 * 0.4, 0), R2(-w2, L * 0.6), R2(-w2 * 0.7, L * 0.92), R2(0, L), R2(w2 * 0.7, L * 0.92), R2(w2, L * 0.6), R2(w2 * 0.4, 0)], [0, 1, 0.1], [col]);
    }
    fill(0);
    const w = s.wing, NS = 24, NC = 6, sh = w.shape;
    for (const q of [1, -1]) {
      const o = P.pos.length / 3;
      for (let j = 0; j <= NS; j++) for (let i = 0; i <= NC; i++) {
        const t = j / NS, c = i / NC, tipR = sh === "point" ? Math.pow(1 - t, 0.8) * 0.92 + 0.04 : sh === "broad" ? Math.pow(Math.max(0, 1 - Math.pow(t, 5)), 0.7) * 0.9 + 0.1 : Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6))) * 0.97 + 0.03, le = -(w.sweep || 0.06) * t * t * w.L + (sh === "point" ? 0.12 * Math.sin(t * PI) : 0.05 * Math.sin(t * PI)), nF = sh === "broad" ? 8 : 9, sc = Math.abs(Math.sin(t * PI * nF)), cut = (sh === "broad" ? 0.05 + 0.3 * smooth(0.62, 1, t) : 0.07) * (1 - sc) * smooth(0.5, 1, c), ch = w.c * tipR * (1 - cut * 1.6);
        const x = t * w.L, z = le + w.c * 0.32 - c * ch, y = 0.055 * Math.sin(c * PI * 0.8) * (1 - t * 0.7) - (c > 0.5 ? 0.012 * sc : 0);
        P.pos.push(q * x, y, z);
        P.nor.push(0, 0.97, (c - 0.35) * -0.3);
        const [A, B2, D] = w.col, kt = w.tip ? smooth(w.tip - 0.04, w.tip + 0.03, t) : w.back ? smooth(0.44, 0.5, c) * smooth(0.6, 0.5, t) + 0 : smooth(0.66, 0.78, c + t * 0.32);
        let col = A.map((v, k2) => mix(mix(v, B2[k2], smooth(0.36, 0.48, c)), D[k2], sat(kt)));
        if (w.bar && Math.abs(c - 0.4) < 0.07) col = w.bar;
        const ln = 1 - 0.13 * smooth(0.35, 0, sc) * smooth(0.4, 0.7, c);
        P.vert(col.map((v) => v * ln), 0, 0, 0.3);
        part.push(1, t, c);
      }
      for (let j = 0; j < NS; j++) for (let i = 0; i < NC; i++) {
        const a = o + j * (NC + 1) + i, b = a + NC + 1;
        q > 0 ? P.idx.push(a, a + 1, b, b, a + 1, b + 1) : P.idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const lc = s.legCol || OR, lz = -0.02;
    for (const q of [1, -1]) {
      const x = q * bw * 0.42, y1 = -bh * 0.8, y2 = -bh - s.leg, r = s.trail ? 0.022 : 0.026;
      P.tube([[x, y1, lz], [x, (y1 + y2) / 2, lz - 0.01], [x, y2, lz]], r, lc, 0, { seg: 6 });
      for (const a of [-0.55, 0, 0.55]) P.tube([[x, y2, lz], [x + Math.sin(a) * 0.12, y2 - 5e-3, lz + Math.cos(a) * 0.13]], r * 0.9, lc, 0, { seg: 5 });
    }
    fill(3);
    if (s.trail) {
      for (const q of [1, -1]) P.tube([[q * 0.05, -0.06, -bl * 0.6], [q * 0.05, -0.05, -bl - s.leg * 0.5], [q * 0.045, -0.06, -bl - s.leg]], 0.022, lc, 0, { seg: 6 });
      fill(4);
    }
    P.fix();
    const g = new THREE11.BufferGeometry(), f = (n, a, k2) => g.setAttribute(n, new THREE11.Float32BufferAttribute(a, k2));
    f("position", P.pos, 3);
    f("normal", P.nor, 3);
    f("color", P.col, 3);
    f("aMat", P.mat, 2);
    f("aPart", part, 3);
    g.setIndex(P.idx);
    return g;
  }
  function birdMat(shared2, s) {
    const [bw, bh, bl] = s.b, m = new THREE11.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE11.DoubleSide }), own = { uB: { value: new THREE11.Vector3(bw, bh, bl) }, uW: { value: new THREE11.Vector4(bw * 0.62, bh * 0.42, bl * 0.22, s.wing.L * 0.42) }, uN: { value: new THREE11.Vector4(s.neck ? 0.02 : 0.05, s.neck ? bl * 0.7 : bl * 0.5, s.h[0], s.h[1]) }, uC: { value: s.wing.L } };
    air(m, shared2, (q) => {
      Object.assign(q.uniforms, own);
      q.vertexShader = q.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 aPart; attribute vec4 aF; attribute vec2 aMat; varying vec2 vMat; varying vec3 vBi; uniform vec3 uB; uniform vec4 uW,uN; uniform float uC;
void birdPose(inout vec3 p, inout vec3 n){ float k=aPart.x, fold=aF.z;
 if(k>.5&&k<1.5){ float sd=p.x<0.?-1.:1., r=abs(p.x), L=uW.w, a=aF.x, b=aF.y; float th=mix(a,b,smoothstep(L*.75,L*1.25,r));
  vec2 q=r<L?r*vec2(cos(a),sin(a)):L*vec2(cos(a),sin(a))+(r-L)*vec2(cos(b),sin(b)); float tw=(b-a)*.35*aPart.y;
  vec3 o=vec3(sd*(uW.x+q.x)-sd*sin(th)*p.y,uW.y+q.y+cos(th)*p.y+p.z*tw,uW.z+p.z);
  float fy=uW.y+.02+(p.z-.1)*.62-aPart.y*.12, fz=uW.z+.06-r*.62+p.z*.25; float w=max(.08,1.-pow(fy/uB.y,2.)-pow(fz/(uB.z*1.5),2.)); vec3 f=vec3(sd*(uB.x*sqrt(w)+.025+.03*aPart.z),fy,fz);
  p=mix(o,f,fold); n=normalize(mix(vec3(-sd*sin(th)*n.y,cos(th)*n.y,n.z-tw),vec3(sd,.35,0.),fold)); }
 else if(k>1.5&&k<2.5){ float al=aF.w; vec2 h=uN.zw; float c=cos(al*aPart.z),s=sin(al*aPart.z); vec2 v=p.yz-h; v=vec2(c*v.x-s*v.y,s*v.x+c*v.y); p.yz=mix(p.yz,h+v,aPart.y); vec2 m=n.yz; n.yz=mix(m,vec2(c*m.x-s*m.y,s*m.x+c*m.y),aPart.y);
  float be=al*aPart.y; c=cos(be); s=sin(be); v=p.yz-uN.xy; p.yz=uN.xy+vec2(c*v.x+s*v.y,-s*v.x+c*v.y); m=n.yz; n.yz=vec2(c*m.x+s*m.y,-s*m.x+c*m.y); }
 else if(k>2.5&&k<3.5) p=mix(vec3(p.x,-uB.y*.5,p.z),p,fold);
 else if(k>3.5) p=mix(p,vec3(p.x,-.05,-uB.z*.5),fold); }`).replace("#include <beginnormal_vertex>", "vec3 objectNormal=normal, bPos=position; birdPose(bPos,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=bPos; vMat=aMat; vBi=position;");
      q.fragmentShader = q.fragmentShader.replace("#include <common>", `#include <common>
varying vec2 vMat; varying vec3 vBi; uniform vec3 uRim,uSunCol;${GLSL_NOISE}`).replace("#include <color_fragment>", "#include <color_fragment>\nfloat fn=vn3(vBi*vec3(34.,34.,15.)); diffuseColor.rgb*=mix(1.,.87+.24*fn,clamp(vMat.y,0.,1.));").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,clamp(vMat.x,0.,1.));").replace("#include <opaque_fragment>", `{ float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4); vec3 Ls=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); outgoingLight+=diffuseColor.rgb*(uRim*fr*1.3+uSunCol*max(-dot(normal,Ls),0.)*.2+.06); }
#include <opaque_fragment>`);
    });
    m.customProgramCacheKey = () => "bird";
    m.shadowSide = THREE11.DoubleSide;
    return m;
  }

  // ../../../../../../home/user/261207/games/n01/src/flock.js
  var V34 = THREE12.Vector3;
  var MEET = [["sparrow"], ["sparrow", "mejiro"], ["mejiro", "bluebird"], ["swallow", "swallow"], ["dove", "bluebird"], ["dove", "gull"], ["duck", "gull"], ["duck", "parrot"], ["parrot", "swallow"], ["flamingo", "crane"], ["crane", "flamingo", "sparrow"], ["swan", "eagle", "mejiro"]];
  var TOTAL = MEET.reduce((s, a) => s + a.length, 0);
  var RING2 = { sparrow: 0, mejiro: 0, bluebird: 0, swallow: 1, dove: 1, gull: 1, duck: 1, parrot: 1, crane: 2, flamingo: 2, swan: 2, eagle: 2 };
  var RR = [3.3, 4.7, 6.1];
  var RS = [0.95, 0.74, 0.55];
  var Flock = class {
    constructor(scene2, shared2, env2) {
      this.env = env2;
      this.birds = [];
      this.meshes = {};
      this.M = new THREE12.Matrix4();
      this.B = new THREE12.Matrix4();
      const r = rng(91), cnt = {};
      for (const s of SPECIES) {
        const g = birdGeo(s), f = new Float32Array(s.n * 4), a = new THREE12.InstancedBufferAttribute(f, 4).setUsage(THREE12.DynamicDrawUsage);
        g.setAttribute("aF", a);
        const m = new THREE12.InstancedMesh(g, birdMat(shared2, s), s.n);
        m.frustumCulled = false;
        m.castShadow = true;
        m.receiveShadow = false;
        m.instanceMatrix.setUsage(THREE12.DynamicDrawUsage);
        scene2.add(m);
        this.meshes[s.id] = { m, f, a, s };
        cnt[s.id] = 0;
      }
      MEET.forEach((L, step) => L.forEach((id) => {
        const s = this.meshes[id].s, j = cnt[id]++;
        this.birds.push({ i: this.birds.length, id, s, j, step, size: s.size * [1.24, 1.12, 0.98][RING2[id]], ring: RING2[id], state: "away", t: 0, p: new V34(0, -999, 0), v: new V34(), q: new THREE12.Quaternion(), ph: r() * TAU, rnd: r(), amp: 0.7, fold: 0, head: 0, th: r() * TAU, roll: 0, spin: 0, a1: 0, a2: 0, hop: 0, hv: 0, look: 0, line: [1, 1, 1], perch: null });
      }));
    }
    get flying() {
      return this.birds.filter((b) => b.state === "flock" || b.state === "circle");
    }
    get count() {
      return this.birds.filter((b) => b.met).length;
    }
    set(b, s) {
      b.state = s;
      b.t = 0;
    }
    // 空の端から飛んでくる
    roam(b, side) {
      const K = this.env.kite;
      b.side = side;
      b.off = new V34(side * (3.6 + b.rnd * 1.8), 0.6 + b.rnd * 2.2, -1.5 - b.rnd * 2);
      b.p.set(K.p.x * 0.3 + side * 13, K.p.y + 3 + b.rnd * 3, K.p.z - 5);
      b.v.set(-side * 5, -1, 1);
      this.set(b, "roam");
    }
    hide(b, c) {
      b.cloud = c;
      c.bird = b;
      b.p.set(c.x, c.y, c.z);
      this.set(b, "hide");
    }
    pop(b) {
      b.v.set((b.rnd - 0.5) * 5, 5.5, 2);
      b.cloud = null;
      this.join(b);
    }
    join(b) {
      if (b.met) return;
      b.met = true;
      this.set(b, "flock");
      b.spin = TAU;
      b.happy = 1.2;
      const R2 = this.birds.filter((o) => o.state === "flock" && o.ring === b.ring && o !== b);
      b.th = Math.atan2(-(b.p.z - this.env.kite.p.z), b.p.x - this.env.kite.p.x);
      void R2;
      this.env.onJoin(b);
    }
    reset() {
      for (const b of this.birds) b.met = false;
    }
    circle(C3) {
      const L = this.birds.filter((b) => b.met && b.state === "flock").sort((a, b) => a.ring - b.ring || a.i - b.i), o = [];
      for (let i = 0, j = L.length - 1; i <= j; i++, j--) {
        o.push(L[i]);
        if (i < j) o.push(L[j]);
      }
      o.forEach((b, k2) => {
        b.order = k2;
        b.line = PAINT[C3.kind](k2 / o.length).map((v) => v * 1.12);
        b.lane = LANE[C3.kind] ? (k2 % 2 ? -0.55 : 0.45) + (b.ring === 2 ? 0.5 : 0) : k2 % 2 ? -2.3 : 2.2;
        this.set(b, "circle");
      });
      this.nC = o.length;
    }
    home() {
      const P = this.env.perches.slice(), G2 = this.env.lawn.slice();
      this.birds.filter((b) => b.met).forEach((b) => {
        const lawn = () => {
          const s = G2.shift();
          if (s) G2.push(s.clone().add(new V34(0.9, 0, 0.9)));
          return s;
        };
        b.perch = b.ring === 2 || !P.length ? lawn() : P.splice(Math.floor(b.rnd * P.length), 1)[0];
        b.ground = !this.env.perches.includes(b.perch);
        this.set(b, "home");
        b.delay = b.rnd * 3.4;
      });
    }
    greet(b) {
      b.happy = 1;
      if (b.state === "perch") {
        b.hv = 3.2;
        b.flut = 0.6;
      } else b.spin = TAU;
    }
    update(dt, wind, G2) {
      const { kite: kite2, circle: C3, lines: lines2 } = this.env, K = kite2.p, kv = this.kv ||= new V34(), kl = this.kl ||= K.clone();
      if (K.distanceToSquared(kl) > 60) kl.copy(K);
      kv.set((K.x - kl.x) / dt, (K.y - kl.y) / dt, (K.z - kl.z) / dt);
      kl.copy(K);
      const kva = this.kva ||= new V34();
      kva.lerp(kv, 1 - Math.exp(-dt * 4));
      this.time = (this.time || 0) + dt;
      for (let r = 0; r < 3; r++) {
        const L = this.birds.filter((b) => b.state === "flock" && b.ring === r), n = L.length;
        if (!n) continue;
        const base = this.time * RS[r] + r * 2.1;
        L.forEach((b, i) => {
          b.tg = base + i / n * TAU;
          const d = Math.atan2(Math.sin(b.tg - b.th), Math.cos(b.tg - b.th));
          b.th += RS[r] * dt + d * (1 - Math.exp(-dt * 0.9));
        });
      }
      const T = new V34(), D = new V34(), F = new V34(), Up = new V34(), X = new V34(), Y = new V34(), S2 = new V34();
      for (const b of this.birds) {
        const m = this.meshes[b.id];
        b.t += dt;
        let want = null, sp2 = 9, turn = 4, rel = 0.8;
        b.happy = Math.max(0, (b.happy || 0) - dt);
        if (b.spin > 0) b.spin = Math.max(0, b.spin - dt * TAU / 0.85);
        let fold = 0, effort = 0.55, hide = false;
        switch (b.state) {
          case "away":
            hide = true;
            break;
          case "hide":
            b.p.set(b.cloud.x, b.cloud.y - 0.2, b.cloud.z - 0.1);
            hide = true;
            break;
          case "roam": {
            const s = this.time * (0.7 + b.rnd * 0.3) + b.ph;
            T.set(K.x * 0.25 + b.off.x + Math.sin(s) * 1.5, K.y + b.off.y + Math.sin(s * 1.7) * 0.7, K.z + b.off.z + Math.cos(s) * 1.3);
            want = T;
            sp2 = 8;
            const d = Math.hypot(b.p.x - K.x, b.p.y - K.y, (b.p.z - K.z) * 0.4);
            if (b.t > 1.3 && G2.stage === "fly" && (d < 1.9 + wind * 2.2 || b.t > mix(13, 3.6, sat(wind * 1.1)))) this.join(b);
            break;
          }
          case "flock": {
            const R2 = RR[b.ring] + (b.rnd - 0.5) * 0.5, e = b.happy > 0 ? 1.12 : 1, c = Math.cos(b.th) * R2 * e, s = Math.sin(b.th) * R2 * e;
            T.set(K.x + c, K.y + (s > 0 ? s * 0.42 : s * 0.74) + 0.25 + Math.sin(this.time * 1.3 + b.ph) * 0.28, K.z - (s > 0 ? s * 0.85 : s * 0.5));
            want = T;
            sp2 = 12;
            break;
          }
          case "circle": {
            ringAt(C3, (b.order + 1) * TAU / (this.nC + 1), b.lane * (1 - C3.form * 0.6), T);
            want = T;
            sp2 = 26 + C3.form * 10;
            turn = 7 + C3.form * 9;
            rel = 0;
            effort = 0.45;
            break;
          }
          case "home": {
            const q = b.perch, w = b.t - b.delay;
            if (w < 0) {
              const s = b.th += dt * 0.8;
              T.set(q.x + Math.cos(s) * 5, q.y + 6 + b.rnd * 3, q.z + 4 + Math.sin(s) * 4);
              want = T;
              sp2 = 10;
            } else {
              const d = b.p.distanceTo(q);
              T.copy(q);
              T.y += Math.min(2.2, d * 0.35);
              want = T;
              sp2 = clamp(d * 1.5, 1.1, 8);
              turn = 6;
              effort = d < 3 ? 1 : 0.6;
              if (d < 0.2) {
                b.p.copy(q);
                b.v.set(0, 0, 0);
                this.set(b, "perch");
                b.yaw = (b.rnd - 0.5) * 1.5;
                b.next = 1 + b.rnd * 4;
              }
            }
            rel = 0;
            break;
          }
          case "perch": {
            fold = 1;
            b.next -= dt;
            if (b.next < 0) {
              b.next = 1.6 + Math.random() * 4.5;
              if (Math.random() < 0.5) {
                b.hv = 2.1;
                b.yawT = (Math.random() - 0.5) * 2;
              } else b.look = (Math.random() - 0.5) * 1.1;
              if (Math.random() < 0.16) this.env.chirp(b, 0.35);
            }
            if (b.hop > 0 || b.hv > 0) {
              b.hv -= 9 * dt;
              b.hop = Math.max(0, b.hop + b.hv * dt);
              if (b.hop === 0) b.hv = 0;
            }
            b.flut = Math.max(0, (b.flut || 0) - dt);
            if (b.flut > 0) fold = 0.25;
            break;
          }
        }
        if (hide) {
          m.m.setMatrixAt(b.j, this.M.makeScale(0, 0, 0));
          if (b.trail) {
            lines2.end(b.trail);
            b.trail = null;
          }
          continue;
        }
        if (want) {
          D.subVectors(want, b.p).multiplyScalar(b.state === "circle" ? 5 + C3.form * 5 : 2.1);
          if (b.state === "flock" || b.state === "roam") D.add(kva);
          const l = D.length(), mx = sp2 + (b.state === "flock" || b.state === "roam" ? kva.length() : 0);
          if (l > mx) D.multiplyScalar(mx / l);
          b.v.lerp(D, 1 - Math.exp(-dt * turn));
          b.p.addScaledVector(b.v, dt);
          F.copy(b.v).addScaledVector(kva, -rel);
          if (b.state === "flock") F.add(S2.set(-Math.sin(b.th) * 1.6, Math.cos(b.th) * 0.5, -Math.cos(b.th) * 1.4));
        }
        const perched = fold > 0.2;
        b.fold = damp(b.fold, fold, 7, dt);
        if (perched) {
          b.yaw = damp(b.yaw || 0, b.yawT || 0, 4, dt);
          const long = !!b.s.neck, up = long ? 0.06 : 0.42;
          b.head = damp(b.head, (long ? b.id === "duck" ? 0.5 : 1.25 : 0.4) + Math.sin(this.time * 0.9 + b.ph) * 0.06, 5, dt);
          this.B.makeRotationFromEuler(new THREE12.Euler(-up, b.yaw + (b.look || 0) * 0.3, 0, "YXZ"));
          b.q.slerp(new THREE12.Quaternion().setFromRotationMatrix(this.B), 1 - Math.exp(-dt * 8));
        } else {
          const l = F.length();
          if (l > 0.25) {
            F.multiplyScalar(1 / l);
            F.y = clamp(F.y, -0.62, 0.62);
            F.normalize();
            X.set(F.z, 0, -F.x).normalize();
            const pv = b.pf ||= F.clone(), tr2 = clamp((pv.x * F.z - pv.z * F.x) / Math.max(dt, 4e-3), -3, 3);
            pv.lerp(F, 1 - Math.exp(-dt * 10));
            b.roll = damp(b.roll, clamp(tr2 * 0.42, -0.85, 0.85) + (b.state === "circle" ? Math.sign(F.x) * -0.15 : 0), 4, dt);
            Up.crossVectors(F, X).normalize();
            const a = b.roll + (b.spin > 0 ? b.spin : 0);
            Y.copy(Up).multiplyScalar(Math.cos(a)).addScaledVector(X, Math.sin(a));
            X.crossVectors(Y, F);
            this.B.makeBasis(X, Y, F);
            b.q.slerp(new THREE12.Quaternion().setFromRotationMatrix(this.B), b.spin > 0 ? 1 : 1 - Math.exp(-dt * 9));
          }
          b.head = damp(b.head, clamp(F.y * 0.5, -0.2, 0.3) + (b.s.neck ? Math.sin(b.ph) * 0.04 : 0), 4, dt);
        }
        const gl = b.state === "home" && effort > 0.9 ? 0 : smooth(-0.05, 0.35, noise3(this.time * 0.33 + b.rnd * 40, b.i * 3.1, 0) + (b.ring === 2 ? 0.12 : -0.04) + (b.state === "circle" ? 0.06 : 0) - Math.max(0, b.v.y) * 0.05), am = mix(0.86, 0.06, gl) * (b.happy > 0 ? 1.15 : 1);
        b.amp = damp(b.amp, am, 4, dt);
        b.ph += dt * b.s.flap * mix(1.05, 0.5, gl) * (b.happy > 0 || effort > 0.9 ? 1.35 : 1);
        const sn = Math.sin(b.ph), pt = b.s.wing.shape === "point";
        b.a1 = b.amp * sn + (pt ? 0.26 : 0.16);
        b.a2 = b.amp * 1.05 * Math.sin(b.ph - 0.95) + (pt ? -0.06 : 0.06);
        if (b.flut > 0) {
          b.a1 = 0.5 + 0.5 * Math.sin(this.time * 30);
          b.a2 = b.a1;
        }
        const legs = perched ? (b.s.b[1] + b.s.leg) * b.size : 0;
        S2.copy(b.p);
        if (b.state === "perch") S2.y += legs * 0.93 + b.hop;
        else if (b.state === "home") S2.y += sat(1 - b.p.distanceTo(b.perch) / 1.5) * (b.s.b[1] + b.s.leg) * b.size * 0.93;
        const bs = b.size * (b.happy > 0 ? 1 + 0.12 * Math.sin(b.happy * 9) * sat(b.happy) : 1);
        m.m.setMatrixAt(b.j, this.M.compose(S2, b.q, X.set(bs, bs, bs)));
        m.f.set([b.a1, b.a2, b.fold, b.head], b.j * 4);
        b.at = b.at || new V34();
        b.at.copy(S2);
        const tr = b.state === "circle" ? 1 : b.state === "flock" && wind > 0.5 && G2.stage === "fly" ? (wind - 0.5) * 0.5 : 0;
        if (tr > 0.02 && !b.trail) b.trail = lines2.get({ w: b.state === "circle" ? 0.13 : 0.035, c: b.state === "circle" ? b.line : [1, 1, 1], every: b.state === "circle" ? 0.035 : 0.03, fade: 2 });
        if (b.trail) {
          if (tr <= 0.02) {
            lines2.end(b.trail);
            b.trail = null;
          } else {
            if (b.state === "circle") {
              b.trail.w = damp(b.trail.w, 0.16, 2, dt);
              b.trail.c = b.line;
              b.trail.every = 0.04;
            }
            b.trail.aTo = tr;
            lines2.push(b.trail, b.p.x, b.p.y, b.p.z, dt);
          }
        }
      }
      for (const k2 in this.meshes) {
        const m = this.meshes[k2];
        m.m.castShadow = K.y < 22;
        m.m.instanceMatrix.needsUpdate = true;
        m.a.needsUpdate = true;
        m.m.visible = this.birds.some((b) => b.id === k2 && b.state !== "away" && b.state !== "hide");
      }
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/fx.js
  var THREE13 = __toESM(require_three());
  var blend = { transparent: true, depthWrite: false, blending: THREE13.CustomBlending, blendSrc: THREE13.OneFactor, blendDst: THREE13.OneMinusSrcAlphaFactor, blendEquation: THREE13.AddEquation };
  var FX = class {
    constructor(scene2) {
      const N2 = this.N = 1500;
      this.i = 0;
      const F = (k2) => new Float32Array(N2 * k2);
      this.p = F(3);
      this.v = F(3);
      this.c = F(4);
      this.s = F(3);
      this.life = F(1);
      this.max = F(1).fill(1);
      this.sz = F(1);
      this.g = F(1);
      this.drag = F(1);
      this.a0 = F(1);
      const g = this.geo = new THREE13.BufferGeometry();
      for (const [n, a, k2] of [["position", this.p, 3], ["aC", this.c, 4], ["aS", this.s, 3]]) g.setAttribute(n, new THREE13.BufferAttribute(a, k2).setUsage(THREE13.DynamicDrawUsage));
      this.u = { uPx: { value: 1 } };
      const m = new THREE13.ShaderMaterial({
        ...blend,
        uniforms: this.u,
        vertexShader: "attribute vec4 aC; attribute vec3 aS; uniform float uPx; varying vec4 vC; varying vec2 vS; void main(){ vec4 mv=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aC.a<=0.?0.:clamp(uPx*aS.x/-mv.z,0.,uPx*.4); vC=aC; vS=aS.yz; }",
        fragmentShader: `varying vec4 vC; varying vec2 vS;
void main(){ vec2 p=gl_PointCoord*2.-1.; float c=cos(vS.y),s=sin(vS.y); p=mat2(c,-s,s,c)*p; float r=length(p),k=vS.x;
 if(k<.5){ float a=smoothstep(1.,0.,r); a*=a*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*a,a); }
 else if(k<1.5){ float q=max(0.,1.-r); float st=.35*q*q+.05*max(0.,1.-abs(p.x))*max(0.,1.-abs(p.y))/(.05+min(abs(p.x),abs(p.y))*9.)*q; gl_FragColor=vec4(vC.rgb*st*vC.a*2.6,0.); }
 else if(k>4.5){ float a=smoothstep(1.,.5,r)*.9, g=exp(-r*r*5.); gl_FragColor=vec4((vC.rgb*(.75+g*.5)+vec3(1.)*g*g*.55)*a,a*.85)*vC.a; }
 else if(k<2.5){ p.x*=1.+.8*abs(sin(vS.y*2.3)); float d=length(p*vec2(1.5,1.))-.8+smoothstep(.22,0.,abs(p.x))*smoothstep(-.35,-.85,p.y)*.5; float a=smoothstep(.06,-.06,d)*vC.a; if(a<.01) discard; gl_FragColor=vec4(vC.rgb*(.86+.2*p.y)*a,a); }
 else if(k<3.5){ float a=smoothstep(.2,0.,abs(r-.78))*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*a,a*.25); }
 else { vec2 q=p; q.x+=q.y*q.y*.25; float w=.26*sqrt(max(0.,1.-q.y*q.y))*(1.-.2*q.y); float a=smoothstep(.05,-.03,abs(q.x)-w)*vC.a; if(a<.01) discard; float l=smoothstep(.04,.0,abs(q.x)); gl_FragColor=vec4(vC.rgb*(1.-.18*l-.1*step(.5,fract((q.y+abs(q.x))*7.)))*a,a); } }`
      });
      this.points = new THREE13.Points(g, m);
      this.points.frustumCulled = false;
      this.points.renderOrder = 8;
      scene2.add(this.points);
    }
    add(x, y, z, vx, vy, vz, size, life, col, a, kind, grav = 0, drag = 1) {
      const i = this.i = (this.i + 1) % this.N;
      this.p.set([x, y, z], i * 3);
      this.v.set([vx, vy, vz], i * 3);
      this.c.set([col[0], col[1], col[2], a], i * 4);
      this.s[i * 3 + 1] = kind;
      this.s[i * 3 + 2] = kind === 3 ? 0 : Math.random() * TAU;
      this.sz[i] = size;
      this.life[i] = this.max[i] = life;
      this.g[i] = grav;
      this.drag[i] = drag;
      this.a0[i] = a;
    }
    puff(p, n, sp2, size, col = [0.98, 0.98, 1], a = 0.5) {
      for (let i = 0; i < n; i++) {
        const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k2 = sp2 * (0.4 + Math.random());
        this.add(p.x, p.y, p.z, Math.cos(t) * s * k2, u * k2, Math.sin(t) * s * k2 * 0.5, size * (0.6 + Math.random() * 0.8), 0.8 + Math.random() * 0.8, col, a, 0, 0.1, 2.2);
      }
    }
    spark(p, n, sp2, size, col = [1.6, 1.3, 0.7], life = 1) {
      for (let i = 0; i < n; i++) {
        const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k2 = sp2 * (0.35 + Math.random());
        this.add(p.x, p.y, p.z, Math.cos(t) * s * k2, u * k2, Math.sin(t) * s * k2, size * (0.5 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.8), col, 1, 1, -0.7, 1.5);
      }
    }
    ring(p, size, col, life = 0.7) {
      this.add(p.x, p.y, p.z, 0, 0, 0, size, life, col, 0.85, 3, 0, 1);
    }
    drift(p, n, sp2, size, cols, kind = 2, life = 3) {
      for (let i = 0; i < n; i++) {
        const t = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), k2 = sp2 * (0.3 + Math.random());
        this.add(p.x, p.y, p.z, Math.cos(t) * s * k2, u * k2 + 0.3, Math.sin(t) * s * k2, size * (0.6 + Math.random() * 0.7), life * (0.6 + Math.random() * 0.8), cols[Math.random() * cols.length | 0], 1, kind, -0.75, 1.3);
      }
    }
    shift(d) {
      for (let i = 0; i < this.N; i++) {
        this.p[i * 3] += d.x;
        this.p[i * 3 + 1] += d.y;
        this.p[i * 3 + 2] += d.z;
      }
    }
    update(dt, w = [0, 0, 0]) {
      for (let i = 0; i < this.N; i++) {
        if (this.life[i] <= 0) {
          this.c[i * 4 + 3] = 0;
          continue;
        }
        this.life[i] -= dt;
        const t = Math.max(0, this.life[i] / this.max[i]), k2 = Math.exp(-this.drag[i] * dt), o = i * 3, kind = this.s[o + 1], wf = kind === 2 || kind === 4 ? 1 : kind === 0 ? 0.35 : 0;
        this.v[o] = this.v[o] * k2 + w[0] * wf * dt;
        this.v[o + 1] = this.v[o + 1] * k2 + this.g[i] * dt;
        this.v[o + 2] = this.v[o + 2] * k2 + w[2] * wf * dt;
        for (let q = 0; q < 3; q++) this.p[o + q] += this.v[o + q] * dt;
        this.c[i * 4 + 3] = this.a0[i] * (kind === 0 ? t * Math.min(1, (1 - t) * 9) : kind === 3 ? t * t : Math.min(1, t * 2.4) * (kind === 1 ? 0.7 + 0.3 * Math.sin(this.life[i] * 21 + i) : 1));
        this.s[o] = this.sz[i] * (kind === 0 ? 1.7 - t * 0.9 : kind === 1 || kind === 5 ? 0.4 + 0.6 * t : kind === 3 ? 1 - t * t * 0.85 : Math.min(1, (1 - t) * 9));
        if (kind !== 3) this.s[o + 2] += dt * (kind === 2 ? 2.2 : kind === 4 ? 1.1 : 0.25) * (i & 1 ? 1 : -1);
      }
      for (const n of ["position", "aC", "aS"]) this.geo.attributes[n].needsUpdate = true;
    }
  };
  var Trails = class {
    constructor(scene2, n = 44, len = 40) {
      this.n = n;
      this.L = len;
      const v = n * len * 2;
      this.pos = new Float32Array(v * 3);
      this.tan = new Float32Array(v * 4);
      this.col = new Float32Array(v * 4);
      const idx = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < len - 1; j++) {
        const a = (i * len + j) * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
      const g = this.geo = new THREE13.BufferGeometry();
      for (const [k2, a, s] of [["position", this.pos, 3], ["aT", this.tan, 4], ["aC", this.col, 4]]) g.setAttribute(k2, new THREE13.BufferAttribute(a, s).setUsage(THREE13.DynamicDrawUsage));
      g.setIndex(idx);
      const m = new THREE13.ShaderMaterial({ ...blend, side: THREE13.DoubleSide, vertexShader: "attribute vec4 aT,aC; varying vec4 vC; varying float vS; void main(){ vec4 mv=viewMatrix*vec4(position,1.); vec3 t=mat3(viewMatrix)*aT.xyz; vec3 s=cross(t,normalize(mv.xyz)); s/=max(length(s),.001); mv.xyz+=s*aT.w; vC=aC; vS=sign(aT.w); gl_Position=projectionMatrix*mv; }", fragmentShader: "varying vec4 vC; varying float vS; void main(){ float a=1.-vS*vS; a*=a*vC.a; if(a<.002) discard; gl_FragColor=vec4(vC.rgb*a,a*.82); }" });
      this.mesh = new THREE13.Mesh(g, m);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = 7;
      scene2.add(this.mesh);
      this.T = Array.from({ length: n }, () => ({ on: false, p: Array.from({ length: len }, () => new THREE13.Vector3()), k: 0, w: 0.1, a: 0, c: [1, 1, 1], every: 0.03, acc: 0, fade: 1 }));
      this.D = new THREE13.Vector3();
    }
    get(o) {
      const t = this.T.find((t2) => !t2.on && t2.k === 0);
      if (!t) return null;
      Object.assign(t, { w: 0.1, a: 0, aTo: 1, c: [1, 1, 1], every: 0.03, acc: 0, fade: 2.5 }, o);
      t.on = true;
      t.k = 0;
      return t;
    }
    // 先端を動かす。一定時間ごとに節を増やす。
    push(t, x, y, z, dt) {
      if (!t) return;
      t.acc += dt;
      const p = t.p;
      if (t.k === 0) {
        p[0].set(x, y, z);
        p[1].set(x, y, z);
        t.k = 2;
      }
      if (t.acc >= t.every) {
        t.acc = 0;
        const l = p.pop();
        p.unshift(l);
        t.k = Math.min(this.L, t.k + 1);
      }
      p[0].set(x, y, z);
    }
    end(t) {
      if (t) {
        t.on = false;
        t.aTo = 0;
      }
    }
    shift(d) {
      for (const t of this.T) if (t.k) for (const p of t.p) p.add(d);
    }
    update(dt) {
      let any = false;
      this.T.forEach((t, i) => {
        if (!t.k) {
          if (t.z) return;
          t.z = true;
          for (let j = 0; j < this.L * 2; j++) this.col[(i * this.L * 2 + j) * 4 + 3] = 0;
          return;
        }
        t.z = false;
        any = true;
        t.a += ((t.on ? t.aTo : 0) - t.a) * (1 - Math.exp(-dt * t.fade));
        if (!t.on && t.a < 0.01) {
          t.k = 0;
          return;
        }
        const D = this.D;
        for (let j = 0; j < this.L; j++) {
          const q = Math.min(j, t.k - 1), P = t.p[q], A = t.p[Math.max(0, q - 1)], B2 = t.p[Math.min(t.k - 1, q + 1)];
          D.subVectors(A, B2);
          const u = j / (this.L - 1), al = j < t.k ? t.a * Math.pow(1 - u, 1.3) * Math.min(1, j * 0.5) : 0;
          for (const s of [0, 1]) {
            const o = (i * this.L + j) * 2 + s;
            this.pos[o * 3] = P.x;
            this.pos[o * 3 + 1] = P.y;
            this.pos[o * 3 + 2] = P.z;
            this.tan[o * 4] = D.x;
            this.tan[o * 4 + 1] = D.y;
            this.tan[o * 4 + 2] = D.z;
            this.tan[o * 4 + 3] = (s ? 1 : -1) * t.w * (0.35 + 0.65 * (1 - u));
            this.col[o * 4] = t.c[0];
            this.col[o * 4 + 1] = t.c[1];
            this.col[o * 4 + 2] = t.c[2];
            this.col[o * 4 + 3] = al;
          }
        }
      });
      this.mesh.visible = any;
      for (const n of ["position", "aT", "aC"]) this.geo.attributes[n].needsUpdate = true;
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/friends.js
  var THREE15 = __toESM(require_three());

  // ../../../../../../home/user/261207/games/n01/src/animals.js
  var THREE14 = __toESM(require_three());
  var B = { root: 0, body: 1, head: 2, armL: 3, armR: 4, legL: 5, legR: 6, earL: 7, earR: 8, tail: 9, tail2: 10, eyes: 11 };
  var PARENT = [-1, 0, 1, 1, 1, 0, 0, 2, 2, 1, 9, 2];
  var INK4 = lch(0.2, 0.03, 40);
  var WHITE3 = lch(0.97, 0.012, 90);
  var BLUSH4 = lch(0.74, 0.14, 15);
  var CREAM2 = lch(0.93, 0.035, 80);
  function bodyPlan(o) {
    const { fur, belly = null, sock = fur, hand: hand2 = fur, br = [0.205, 0.235, 0.185], by = 0.325, hr = [0.285, 0.25, 0.255], hy = 0.755, arm = 0.062, leg = 0.078, legX = 0.115, armLen = 1, neck = 0 } = o;
    const p = [
      E([0, by, 0], br, fur, B.body, { ws: 0.035 }),
      E([0, by - 0.07, 0.015], [br[0] * 1.08, br[1] * 0.78, br[2] * 1.08], fur, B.body, { k: 0.1, ws: 0.035 })
    ];
    if (neck) p.push(C([0, by + 0.1, 0], [0, hy - 0.1, 0.02], 0.13, 0.12, fur, B.body, { k: 0.1 }));
    p.push(E([0, hy, 0.02], hr, fur, B.head, { k: 0.05, ws: 0.02 }));
    for (const s of [1, -1]) {
      const L = s > 0;
      p.push(C([s * legX, 0.17, 0.01], [s * (legX + 0.012), 0.06, 0.03], leg, leg * 0.92, sock, L ? B.legL : B.legR, { k: 0.05, kc: 0.03 }));
      p.push(E([s * (legX + 0.014), 0.052, 0.065], [leg * 0.98, 0.054, leg * 1.42], sock, L ? B.legL : B.legR, { k: 0.03 }));
      const ax = br[0] * 0.84, ay = by + 0.115;
      p.push(C([s * ax, ay, 0.02], [s * (ax + 0.125 * armLen), ay - 0.145 * armLen, 0.075], arm, arm * 0.98, hand2 === fur ? fur : fur, L ? B.armL : B.armR, { k: 0.035 }));
      p.push(E([s * (ax + 0.13 * armLen), ay - 0.152 * armLen, 0.08], [arm * 1.1, arm * 1.15, arm * 1.12], hand2, L ? B.armL : B.armR, { k: 0.03, kc: 0.03 }));
    }
    const paints = [];
    if (belly) paints.push({ col: belly, f: (x, y, z) => z < 0 ? 0 : smooth(1.12, 0.86, Math.hypot(x / (br[0] * 0.72), (y - by + 0.02) / (br[1] * 0.86))) });
    const piv = { body: [0, 0.2, 0], head: [0, hy - hr[1] * 0.8, 0], armL: [br[0] * 0.84, by + 0.115, 0.02], armR: [-br[0] * 0.84, by + 0.115, 0.02], legL: [legX, 0.19, 0], legR: [-legX, 0.19, 0] };
    return { p, paints, piv, br, by, hr, hy, extra: [], plan: o };
  }
  var blushPaint = (x0, y0, r, col = BLUSH4, a = 0.75) => ({ col, f: (x, y, z) => z < 0 ? 0 : a * smooth(1, 0.35, Math.hypot((Math.abs(x) - x0) / r, (y - y0) / (r * 0.72))) });
  function face2(m, P, { ex = 0.118, ey, er = [0.036, 0.046, 0.02], nose = null, mouth = null, brow = null, lash = false, ring = null }) {
    const pr = m.p;
    for (const s of [1, -1]) {
      const f = front(pr, s * ex, ey), n = f.n, on = (dx, dy, dz) => [f.p[0] + dx + n[0] * dz, f.p[1] + dy + n[1] * dz, f.p[2] + n[2] * dz - dx * n[0] / Math.max(0.4, n[2]) - dy * n[1] / Math.max(0.4, n[2])];
      if (ring) P.ball(on(0, 0, -4e-3), [er[0] * 1.5, er[1] * 1.4, 0.012], ring, B.head, { n });
      P.ball(on(0, 0, 1e-3), er, INK4, B.eyes, { n, gloss: 1, seg: 20 });
      P.ball(on(-er[0] * 0.32, er[1] * 0.4, er[2] * 0.92), [er[0] * 0.36, er[0] * 0.4, er[2] * 0.3], [1.5, 1.5, 1.45], B.eyes, { n, gloss: 0.5, seg: 10 });
      P.ball(on(er[0] * 0.36, -er[1] * 0.42, er[2] * 0.88), [er[0] * 0.17, er[0] * 0.17, er[2] * 0.25], [1.1, 1.1, 1.15], B.eyes, { n, gloss: 0.5, seg: 8 });
      if (brow) {
        const g = front(pr, s * (ex - 4e-3), ey + er[1] + 0.042);
        P.ball(g.p, [0.026, 0.012, 0.01], brow, B.head, { n: g.n, roll: s * -0.25 });
      }
      if (lash) for (const a of [0, 0.5]) {
        const g = front(pr, s * (ex + er[0] * (0.9 + a * 0.5)), ey + er[1] * (0.75 - a * 0.9));
        P.ball(g.p, [0.02, 6e-3, 6e-3], INK4, B.eyes, { n: g.n, roll: s * (0.7 - a * 0.8) });
      }
    }
    if (nose) {
      const f = front(pr, 0, nose.y);
      P.ball([0, nose.y, f.p[2] + 6e-3], nose.r, nose.col, B.head, { n: [0, 0.15, 1], gloss: 0.85, seg: 14 });
      P.ball([-nose.r[0] * 0.3, nose.y + nose.r[1] * 0.5, f.p[2] + 6e-3 + nose.r[2] * 0.85], [nose.r[0] * 0.28, nose.r[1] * 0.2, 4e-3], [1.1, 1.1, 1.1], B.head, { gloss: 0.5, seg: 8 });
    }
    if (mouth) {
      const { y, w = 0.045, d = 0.024 } = mouth;
      for (const s of [1, -1]) {
        const pts = [];
        for (let i = 0; i <= 7; i++) {
          const t = i / 7, x = s * t * w, yy = y - Math.sin(t * PI * 0.86) * d;
          const f = front(pr, x, yy);
          pts.push([f.p[0] + f.n[0] * 2e-3, f.p[1] + f.n[1] * 2e-3, f.p[2] + f.n[2] * 2e-3]);
        }
        P.tube(pts, 58e-4, INK4, B.head, { seg: 6 });
      }
    }
  }
  function scarf(m, col, col2, y, r0 = 0.165, side = 1) {
    const st = { kc: 8e-3, fuzz: 0.25 };
    m.p.push(R([0, y, 8e-3], r0, 0.05, col, B.body, { ...st, sy: 0.82, k: 0.012 }));
    m.p.push(E([side * 0.09, y - 0.03, r0 + 0.012], [0.045, 0.042, 0.034], col, B.body, { ...st, k: 0.015 }));
    m.p.push(C([side * 0.095, y - 0.05, r0 + 0.02], [side * 0.125, y - 0.19, r0 + 0.035], 0.034, 0.04, col, B.body, { ...st, k: 0.015 }));
    m.paints.push({ any: 1, col: col2, f: (x, yy, z) => Math.hypot(x - side * 0.125, yy - y + 0.19, z - r0 - 0.035) < 0.05 && yy < y - 0.165 ? 1 : 0 });
  }
  var SPECIES2 = {
    rabbit(v) {
      const pal = [{ f: lch(0.8, 0.055, 65), i: lch(0.82, 0.085, 25) }, { f: lch(0.95, 0.012, 70), i: lch(0.85, 0.08, 10) }][v];
      const m = bodyPlan({ fur: pal.f, belly: CREAM2, hr: [0.275, 0.24, 0.245] });
      for (const s of [1, -1]) m.p.push(E([s * 0.105, 1.17, -0.02], [0.064, 0.235, 0.04], pal.f, s > 0 ? B.earL : B.earR, { rot: [-0.08, 0, -s * 0.13], k: 0.05 }));
      m.p.push(E([0, 0.215, -0.215], [0.085, 0.08, 0.075], WHITE3, B.tail, { k: 0.02 }));
      m.p.push(E([0, 0.7, 0.2], [0.1, 0.07, 0.075], CREAM2, B.head, { k: 0.05, kc: 0.06 }));
      m.paints.push({ col: pal.i, f: (x, y, z, n) => y > 0.98 ? sat(n[2] * 3 - 1.2) * smooth(1.05, 0.7, Math.hypot((Math.abs(x) - 0.105 - (y - 1.17) * 0.13) / 0.044, (y - 1.17) / 0.19)) : 0 }, blushPaint(0.185, 0.69, 0.062));
      if (v === 0) scarf(m, lch(0.62, 0.19, 25), CREAM2, 0.535);
      else m.extra.push((P) => earmuffs(P, m, lch(0.72, 0.15, 355)));
      m.piv.earL = [0.09, 0.96, 0];
      m.piv.earR = [-0.09, 0.96, 0];
      m.piv.tail = [0, 0.21, -0.17];
      m.extra.push((P) => face2(m, P, { ey: 0.755, nose: { y: 0.725, r: [0.023, 0.016, 0.012], col: lch(0.62, 0.15, 12) }, mouth: { y: 0.698 } }));
      return m;
    },
    hedgehog() {
      const f = lch(0.9, 0.04, 75), q = lch(0.45, 0.055, 50), tip = lch(0.83, 0.045, 75);
      const m = bodyPlan({ fur: f, hr: [0.265, 0.235, 0.24], br: [0.215, 0.235, 0.195], hy: 0.73, sock: lch(0.78, 0.07, 60), hand: lch(0.78, 0.07, 60) });
      for (const s of [1, -1]) m.p.push(E([s * 0.185, 0.9, 0.06], [0.055, 0.055, 0.03], lch(0.66, 0.07, 50), s > 0 ? B.earL : B.earR, { k: 0.02 }));
      m.p.push(C([0, 0.7, 0.2], [0, 0.705, 0.285], 0.075, 0.032, f, B.head, { k: 0.06 }));
      m.p.push(E([0, 0.8, -0.07], [0.285, 0.24, 0.23], q, B.head, { k: 0.03, ws: 0.03, kc: 0.02 }), E([0, 0.35, -0.08], [0.23, 0.26, 0.2], q, B.body, { k: 0.03, ws: 0.03, kc: 0.02 }));
      m.paints.push(blushPaint(0.17, 0.675, 0.055));
      m.piv.earL = [0.185, 0.87, 0.05];
      m.piv.earR = [-0.185, 0.87, 0.05];
      m.extra.push((P) => {
        const r = rng(5);
        for (let i = 0; i < 330; i++) {
          const y = 1 - (i + 0.5) / 330 * 2, a = i * 2.39996, s = Math.sqrt(1 - y * y), hd = i % 5 < 3;
          const n0 = [s * Math.cos(a), y, s * Math.sin(a)], c = hd ? [0, 0.8, -0.07] : [0, 0.35, -0.08], rr = hd ? [0.28, 0.235, 0.225] : [0.225, 0.255, 0.195];
          const p = [c[0] + n0[0] * rr[0], c[1] + n0[1] * rr[1], c[2] + n0[2] * rr[2]];
          if (p[2] > (hd ? -0.02 + Math.max(0, p[1] - 0.8) * 0.55 : -0.06) || field(m.p, ...p) < -0.014) continue;
          let n = [n0[0] + (r() - 0.5) * 0.3, n0[1] + 0.05 + (r() - 0.5) * 0.3, n0[2] - 0.35];
          const l = Math.hypot(...n);
          n = n.map((v) => v / l);
          P.cone(p, n, 0.1 + r() * 0.03, 0.022, q, tip, hd ? B.head : B.body, 5);
        }
        face2(m, P, { ey: 0.755, ex: 0.112, er: [0.034, 0.043, 0.02], nose: { y: 0.715, r: [0.029, 0.025, 0.02], col: INK4 }, mouth: { y: 0.652, w: 0.032, d: 0.016 } });
      });
      return m;
    },
    mouse() {
      const f = lch(0.72, 0.03, 290), pk = lch(0.82, 0.08, 15);
      const m = bodyPlan({ fur: f, belly: lch(0.93, 0.015, 290), hr: [0.255, 0.225, 0.235], hand: pk, sock: pk, br: [0.19, 0.22, 0.175], hy: 0.735 });
      for (const s of [1, -1]) m.p.push(E([s * 0.235, 0.96, -0.02], [0.145, 0.145, 0.036], f, s > 0 ? B.earL : B.earR, { k: 0.03, rot: [0, s * 0.3, 0] }));
      m.p.push(C([0, 0.69, 0.19], [0, 0.695, 0.255], 0.07, 0.035, f, B.head, { k: 0.06 }));
      m.paints.push({ col: pk, f: (x, y, z, n) => y > 0.8 ? sat(n[2] * 3 - 1) * smooth(1.05, 0.85, Math.hypot(Math.abs(x) - 0.238, y - 0.96) / 0.108) : 0 }, blushPaint(0.165, 0.67, 0.052));
      m.piv.earL = [0.17, 0.87, 0];
      m.piv.earR = [-0.17, 0.87, 0];
      m.piv.tail = [0, 0.15, -0.16];
      scarf(m, lch(0.7, 0.12, 165), CREAM2, 0.51, 0.15);
      m.extra.push((P) => {
        const t = [];
        for (let i = 0; i <= 14; i++) {
          const a = i / 14;
          t.push([Math.sin(a * 5) * 0.1 * a, 0.12 + a * a * 0.32, -0.16 - a * 0.34]);
        }
        P.tube(t, (a) => 0.021 - a * 0.012, pk, B.tail, { seg: 7, fuzz: 0.2 });
        face2(m, P, { ey: 0.752, ex: 0.11, nose: { y: 0.705, r: [0.025, 0.02, 0.018], col: lch(0.65, 0.16, 10) }, mouth: { y: 0.655, w: 0.032, d: 0.016 } });
        for (const s of [1, -1]) for (const a of [-0.2, 0.08]) {
          const g = front(m.p, s * 0.12, 0.685);
          P.tube([g.p, [g.p[0] + s * 0.13, g.p[1] + a * 0.13, g.p[2] - 0.02]], 35e-4, lch(0.5, 0.02, 290), B.head, { seg: 5 });
        }
      });
      return m;
    },
    fox() {
      const f = lch(0.66, 0.155, 50), w = lch(0.96, 0.015, 80), d = lch(0.33, 0.035, 40);
      const m = bodyPlan({ fur: f, belly: w, hr: [0.275, 0.235, 0.24], sock: d, hand: d, hy: 0.77, br: [0.19, 0.235, 0.175] });
      for (const s of [1, -1]) {
        m.p.push(C([s * 0.165, 0.95, -0.01], [s * 0.225, 1.17, -0.02], 0.088, 0.014, f, s > 0 ? B.earL : B.earR, { k: 0.04 }));
        m.p.push(E([s * 0.125, 0.7, 0.135], [0.12, 0.085, 0.1], w, B.head, { k: 0.05, kc: 0.025 }));
      }
      m.p.push(C([0, 0.705, 0.19], [0, 0.72, 0.3], 0.075, 0.03, w, B.head, { k: 0.05, kc: 0.02 }));
      m.p.push(C([0, 0.17, -0.16], [0.06, 0.22, -0.36], 0.055, 0.115, f, B.tail, { k: 0.05 }), C([0.06, 0.22, -0.36], [0.2, 0.44, -0.5], 0.12, 0.135, f, B.tail2, { k: 0.08 }), C([0.2, 0.46, -0.51], [0.29, 0.67, -0.52], 0.125, 0.02, w, B.tail2, { k: 0.05, kc: 0.03 }));
      m.paints.push({ col: d, f: (x, y, z, n) => y > 1.05 ? smooth(1.06, 1.1, y) : 0 }, { col: lch(0.88, 0.05, 60), f: (x, y, z, n) => y > 0.92 && y < 1.09 ? sat(n[2] * 4 - 2) * smooth(0.05, 0.03, Math.abs(Math.abs(x) - 0.165 - (y - 0.95) * 0.27)) : 0 }, blushPaint(0.18, 0.69, 0.052));
      m.piv.earL = [0.165, 0.95, 0];
      m.piv.earR = [-0.165, 0.95, 0];
      m.piv.tail = [0, 0.17, -0.15];
      m.piv.tail2 = [0.06, 0.22, -0.36];
      scarf(m, lch(0.58, 0.1, 155), w, 0.54, 0.15);
      m.extra.push((P) => face2(m, P, { ey: 0.785, ex: 0.12, er: [0.034, 0.046, 0.02], nose: { y: 0.735, r: [0.027, 0.021, 0.018], col: INK4 }, mouth: { y: 0.672, w: 0.034, d: 0.016 }, lash: true }));
      return m;
    },
    bear(v) {
      const f = [lch(0.48, 0.065, 50), lch(0.76, 0.085, 75)][v], c = [lch(0.82, 0.055, 72), lch(0.93, 0.035, 85)][v];
      const m = bodyPlan({ fur: f, belly: c, hr: [0.285, 0.25, 0.25], br: [0.25, 0.265, 0.22], arm: 0.075, leg: 0.092, legX: 0.13 });
      for (const s of [1, -1]) m.p.push(E([s * 0.2, 0.96, -0.01], [0.083, 0.083, 0.045], f, s > 0 ? B.earL : B.earR, { k: 0.03 }));
      m.p.push(E([0, 0.7, 0.215], [0.115, 0.088, 0.085], c, B.head, { k: 0.04, kc: 0.025 }), E([0, 0.22, -0.22], [0.06, 0.055, 0.05], f, B.tail, { k: 0.02 }));
      m.paints.push({ col: c, f: (x, y, z, n) => y > 0.85 ? sat(n[2] * 4 - 2.4) * smooth(1, 0.7, Math.hypot(Math.abs(x) - 0.2, y - 0.96) / 0.05) : 0 }, blushPaint(0.195, 0.69, 0.055));
      m.piv.earL = [0.18, 0.91, 0];
      m.piv.earR = [-0.18, 0.91, 0];
      m.piv.tail = [0, 0.22, -0.19];
      if (v === 0) scarf(m, lch(0.62, 0.18, 28), lch(0.94, 0.03, 85), 0.53, 0.19, -1);
      else m.extra.push((P) => cap(P, m, lch(0.6, 0.13, 255), WHITE3));
      m.extra.push((P) => face2(m, P, { ey: 0.775, ex: 0.118, er: [0.034, 0.043, 0.02], nose: { y: 0.737, r: [0.037, 0.027, 0.02], col: INK4 }, mouth: { y: 0.69, w: 0.042, d: 0.022 }, brow: v ? null : lch(0.38, 0.05, 45) }));
      return m;
    }
  };
  function earmuffs(P, m, col) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = i / 16 * PI;
      pts.push([Math.cos(a) * (m.hr[0] + 0.015), m.hy + 0.01 + Math.sin(a) * (m.hr[1] + 0.012), 0.02]);
    }
    P.tube(pts, 0.014, lch(0.95, 0.02, 80), B.head, { gloss: 0.4, seg: 8 });
    for (const s of [1, -1]) P.ball([s * (m.hr[0] + 0.012), m.hy, 0.02], [0.075, 0.075, 0.045], col, B.head, { n: [s, 0, 0], fuzz: 1.2, seg: 18 });
  }
  function cap(P, m, col, trim) {
    const y = m.hy + m.hr[1] * 0.55, r = m.hr[0] * 0.9, o = P.pos.length / 3, S2 = 28, H2 = 9;
    for (let j = 0; j <= H2; j++) for (let i = 0; i <= S2; i++) {
      const t = j / H2, a = i / S2 * TAU, k2 = Math.cos(t * PI / 2), rr = r * Math.pow(k2, 0.7) * (1 + 0.03 * Math.cos(a * 14) * k2), n = [Math.cos(a) * k2, Math.sin(t * PI / 2) + 0.1, Math.sin(a) * k2], l = Math.hypot(...n);
      P.pos.push(Math.cos(a) * rr, y + Math.sin(t * PI / 2) * 0.24, 5e-3 + Math.sin(a) * rr * 0.92);
      P.nor.push(n[0] / l, n[1] / l, n[2] / l);
      P.vert(col, B.head, 0, 0.3);
    }
    for (let j = 0; j < H2; j++) for (let i = 0; i < S2; i++) {
      const a = o + j * (S2 + 1) + i, b = a + S2 + 1;
      P.idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const a = i / 28 * TAU;
      pts.push([Math.cos(a) * r, y, 5e-3 + Math.sin(a) * r * 0.92]);
    }
    P.tube(pts, 0.036, trim, B.head, { fuzz: 0.4, seg: 9 });
    P.ball([0, y + 0.27, 5e-3], [0.07, 0.065, 0.07], trim, B.head, { fuzz: 1.2, seg: 16 });
  }
  function animalMaterial(shared2) {
    const mat = new THREE14.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared2);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aMat; varying vec2 vMat; varying vec3 vBind;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat=aMat; vBind=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec2 vMat; varying vec3 vBind; uniform vec3 uRim; uniform float uGlowUp;
float ah(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float an(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z); }`).replace("#include <color_fragment>", `#include <color_fragment>
float furN = an(vBind*vec3(95.,42.,95.))*.6+an(vBind*vec3(210.,90.,210.))*.4;
diffuseColor.rgb *= mix(1., .8+.36*furN, sat1(vMat.y));`).replace("void main() {", "float sat1(float x){return clamp(x,0.,1.);}\nvoid main() {").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,vMat.x);").replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(an(vBind*70.),an(vBind*70.+9.),an(vBind*70.+21.))-.5)*.34*sat1(vMat.y));").replace("#include <opaque_fragment>", `
float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
outgoingLight += diffuseColor.rgb*uGlowUp;
outgoingLight += (diffuseColor.rgb*.75+.12)*uRim*fr*sat1(vMat.y+.15)*(.55+.45*clamp(normal.y+.35,0.,1.));
#include <opaque_fragment>`);
    };
    return mat;
  }
  function buildAnimal(r, cellK = 1) {
    const m = SPECIES2[r.sp](r.v), cell = 0.0215 / Math.pow(r.size, 0.45) * cellK;
    const g = baked(`animal-${r.sp}-${r.v}-${r.size}`, () => {
      const s = skin(m.p, m.paints, cell), P = new Parts().addSkin(s);
      for (const f of m.extra) f(P);
      P.fix();
      const g2 = new THREE14.BufferGeometry();
      g2.setAttribute("position", new THREE14.Float32BufferAttribute(P.pos, 3));
      g2.setAttribute("normal", new THREE14.Float32BufferAttribute(P.nor, 3));
      g2.setAttribute("color", new THREE14.Float32BufferAttribute(P.col, 3));
      g2.setAttribute("aMat", new THREE14.Float32BufferAttribute(P.mat, 2));
      g2.setAttribute("skinIndex", new THREE14.Uint8BufferAttribute(P.si, 4));
      g2.setAttribute("skinWeight", new THREE14.Float32BufferAttribute(P.sw, 4));
      g2.setIndex(P.idx);
      return g2;
    });
    g.boundingSphere = new THREE14.Sphere(new THREE14.Vector3(0, 0.6, 0), 2);
    return { geo: g, piv: m.piv, top: m.hy + 0.25, tris: g.index.count / 3 };
  }
  function rig(built, mat) {
    const names = Object.keys(B), bones = names.map(() => new THREE14.Bone()), abs = [];
    names.forEach((n, i) => {
      const par = PARENT[i];
      let a = built.piv[n] || (n === "eyes" ? [0, built.eyeY || 0, 0] : par >= 0 ? abs[par] : [0, 0, 0]);
      abs[i] = a;
      if (par >= 0) {
        bones[par].add(bones[i]);
        bones[i].position.set(a[0] - abs[par][0], a[1] - abs[par][1], a[2] - abs[par][2]);
      }
      bones[i].name = n;
    });
    const mesh = new THREE14.SkinnedMesh(built.geo, mat);
    mesh.add(bones[0]);
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE14.Skeleton(bones));
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const b = {}, rest = {};
    names.forEach((n, i) => {
      b[n] = bones[i];
      rest[n] = bones[i].position.clone();
    });
    return { mesh, b, rest };
  }

  // ../../../../../../home/user/261207/games/n01/src/friends.js
  var V35 = THREE15.Vector3;
  var CAST = [
    { sp: "rabbit", v: 0, size: 1.7, x: 0, z: 0, yaw: 0, voice: 0, flyer: true },
    { sp: "bear", v: 0, size: 1.95, x: 2.7, z: -1.2, yaw: -0.25, voice: 1 },
    { sp: "hedgehog", v: 0, size: 1.2, x: -1.95, z: 0.7, yaw: 0.3, voice: 2 },
    { sp: "mouse", v: 0, size: 1.05, x: 1.55, z: 1.5, yaw: -0.2, voice: 3 },
    { sp: "fox", v: 0, size: 1.6, x: -3.9, z: -1.1, yaw: 0.4, voice: 4 }
  ];
  var Friend = class {
    constructor(o, mat, h, seated) {
      Object.assign(this, o);
      const b = buildAnimal(o), r = rig(b, mat);
      this.mesh = r.mesh;
      this.b = r.b;
      this.rest = r.rest;
      this.y0 = h;
      this.mesh.scale.setScalar(o.size);
      this.mesh.position.set(o.x, h, o.z);
      this.p = this.mesh.position;
      this.t = Math.random() * 9;
      this.hop = 0;
      this.hv = 0;
      this.joy = 0;
      this.blink = 2;
      this.next = 2 + Math.random() * 5;
      this.seated = seated;
      this.sq = 0;
    }
    cheer(k2 = 1) {
      this.hv = Math.max(this.hv, 2.6 + k2);
      this.joy = 1.4;
    }
    update(dt, look2, wind) {
      this.t += dt;
      const { b, t } = this, S2 = this.size;
      this.joy = Math.max(0, this.joy - dt);
      this.next -= dt;
      if (this.next < 0) {
        this.next = 3 + Math.random() * 6;
        if (!this.flyer) this.hv = 2.2;
        this.wave = 1.6;
      }
      this.wave = Math.max(0, (this.wave || 0) - dt);
      if (this.hop > 0 || this.hv > 0) {
        this.hv -= 11 * dt;
        this.hop += this.hv * dt;
        if (this.hop <= 0) {
          this.hop = 0;
          this.sq = 0.16;
          this.hv = this.joy > 0.5 ? 2.8 : 0;
        }
      }
      this.sq = damp(this.sq, 0, 9, dt);
      const dx = look2.x - this.p.x, dy = look2.y - this.p.y - S2 * 0.7, dz = look2.z - this.p.z, yaw = clamp(wrapPi(Math.atan2(dx, dz) - this.yaw), -0.7, 0.7), pit = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.2, 0.62), j = sat(this.joy), sw = Math.sin(t * 1.9);
      this.mesh.position.y = this.y0 + this.hop;
      this.mesh.scale.set(S2 * (1 + this.sq * 0.5), S2 * (1 - this.sq + 0.012 * Math.sin(t * 2.4)), S2 * (1 + this.sq * 0.5));
      this.mesh.rotation.y = this.yaw + yaw * 0.35;
      b.body.rotation.set(-pit * 0.2, 0, sw * 0.03);
      b.head.rotation.set(-pit * 0.85 + Math.sin(t * 1.1) * 0.03, yaw * 0.55, sw * 0.04 + Math.sin(t * 0.7) * 0.04);
      const ew = wind * 0.5, fl = Math.sin(t * 6 + this.x) * 0.09 * (0.4 + wind);
      if (this.sp === "rabbit") {
        b.earL.rotation.set(ew * 0.75 + fl, 0, -0.1 - ew * 0.5);
        b.earR.rotation.set(ew * 0.75 + fl * 0.8, 0, 0.1 - ew * 0.5);
      } else {
        b.earL.rotation.z = fl * 0.6;
        b.earR.rotation.z = -fl * 0.6;
      }
      b.tail.rotation.y = Math.sin(t * 4) * (0.12 + j * 0.3);
      if (this.flyer) {
        const pull = Math.sin(t * 2.6) * 0.05;
        b.armL.rotation.set(-1.25 + pull - pit * 0.3, -0.25, 0.5);
        b.armR.rotation.set(-1.25 - pull - pit * 0.3, 0.25, -0.5);
        b.body.rotation.x -= 0.06 + wind * 0.05;
      } else {
        const w = Math.max(j, sat(this.wave)), f = Math.sin(t * 11);
        b.armL.rotation.z = damp(b.armL.rotation.z, w > 0 ? 2.3 + f * 0.25 : 0.1 + sw * 0.08, 9, dt);
        b.armR.rotation.z = damp(b.armR.rotation.z, j > 0 ? -2.3 - f * 0.25 : -0.1 - sw * 0.08, 9, dt);
      }
      this.blink -= dt;
      if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.6;
      b.eyes.scale.y = this.blink < 0.12 ? 0.12 : 1;
    }
  };
  function reelGeo() {
    return toGeo(parts((P) => {
      const wd = lch(0.72, 0.1, 68), r = lch(0.6, 0.17, 28);
      lathe(P, [[0.02, -0.2, wd], [0.2, -0.2, wd], [0.2, -0.14, wd], [0.13, -0.13, r], [0.16, 0, r], [0.13, 0.13, r], [0.2, 0.14, wd], [0.2, 0.2, wd], [0.02, 0.2, wd]], wd, { seg: 20 });
      P.tube([[0, -0.42, 0], [0, 0.42, 0]], 0.04, lch(0.55, 0.08, 50), 0, { seg: 8 });
    }));
  }
  var Balloon = class {
    constructor(scene2, shared2, mat, cols, who, pos) {
      this.g = new THREE15.Group();
      this.base = pos.clone();
      this.t = Math.random() * 9;
      this.lift = 0;
      this.lv = 0;
      const body = () => parts((P) => {
        const prof = [];
        for (let i = 0; i <= 22; i++) {
          const a = i / 22, y = -Math.cos(a * PI) * 2.5, r = Math.sin(a * PI) * 2.35 * (y < 0 ? 1 - 0.16 * (y / 2.5) ** 2 * 1.7 : 1);
          prof.push([Math.max(0.02, i === 0 ? 0.62 : r + (i < 5 ? 0.5 * (1 - i / 5) : 0)), y + 5.2]);
        }
        lathe(P, prof, 0, { seg: 48, tint: (t, u) => {
          const k2 = Math.floor(t / TAU * 12 + 1e-3) % cols.length, band = u > 0.42 && u < 0.56;
          return band ? lch(0.97, 0.02, 90) : cols[k2];
        } });
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU;
          P.ball([Math.sin(a) * 2.42, 5.2, Math.cos(a) * 2.42], [0.17, 0.17, 0.05], cols[(i + 1) % cols.length], 0, { n: [Math.sin(a), 0, Math.cos(a)], seg: 10 });
        }
        for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) P.tube([[x * 0.48, 0.55, z * 0.48], [x * 0.5, 2.95, z * 0.5]], 0.025, lch(0.6, 0.06, 60), 0, { seg: 5 });
        lathe(P, [[0.5, -0.35], [0.62, -0.3], [0.7, 0.5], [0.76, 0.52], [0.76, 0.62], [0.62, 0.62], [0.58, 0.1], [0.02, 0.05]], 0, { seg: 22, tint: (t, u, p) => p[1] > 0.5 ? lch(0.6, 0.1, 45) : lch(0.74 + 0.05 * (Math.floor(t * 7) % 2), 0.09, 72) });
      });
      const m = new THREE15.Mesh(baked("balloon-" + who.sp, () => toGeo(body())), mat);
      this.g.add(m);
      this.fl = new THREE15.Mesh(toGeo(parts((P) => {
        P.ball([0, 0, 0], [0.16, 0.42, 0.16], [3.2, 1.7, 0.5], 0, { n: [0, 0, 1], seg: 12 });
      })), new THREE15.MeshBasicMaterial({ vertexColors: true }));
      this.fl.position.y = 1.9;
      this.g.add(this.fl);
      this.f = new Friend({ ...who, x: 0, z: 0, yaw: 0, size: 0.95 }, shared2.fur, -0.05, true);
      this.g.add(this.f.mesh);
      this.g.scale.setScalar(1.25);
      scene2.add(this.g);
      this.flame = 0;
    }
    tap() {
      this.flame = 1.2;
      this.lv += 3.2;
      this.f.cheer(0.4);
    }
    update(dt, kp, wind) {
      this.t += dt;
      const y = this.base.y, d = kp.y - y;
      this.near = Math.abs(d) < 26;
      this.g.visible = this.near;
      if (!this.near) return;
      this.flame = Math.max(0, this.flame - dt);
      this.lv += (-this.lift * 1.4 - this.lv * 0.8) * dt;
      this.lift += this.lv * dt;
      this.g.position.set(this.base.x + Math.sin(this.t * 0.23) * 1.6, y + clamp(d, -12, 12) * 0.45 + this.lift + Math.sin(this.t * 0.7) * 0.3, this.base.z + clamp(d, -12, 12) * 0.5);
      this.g.rotation.set(Math.sin(this.t * 0.6) * 0.03, Math.sin(this.t * 0.17) * 0.3, Math.sin(this.t * 0.8) * 0.04);
      const a = 0.35 + 0.1 * Math.sin(this.t * 17) + sat(this.flame) * 1.5 + (Math.sin(this.t * 0.5) > 0.8 ? 0.5 : 0);
      this.fl.scale.set(0.8 + a * 0.3, a, 0.8 + a * 0.3);
      this.f.update(dt, new V35(kp.x - this.g.position.x, kp.y - this.g.position.y, kp.z - this.g.position.z), wind);
      this.at = this.g.position;
    }
  };
  function gloveMesh(shared2) {
    const geo = baked("glove", () => {
      const w = lch(0.985, 8e-3, 80), P = new Parts().addSkin(skin([E([0, -0.5, 0], [0.33, 0.34, 0.2], w, 0), C([-0.13, -0.3, 0.02], [-0.15, 0.36, 0.06], 0.115, 0.1, w, 0, { k: 0.06 }), C([0.05, -0.28, 0.08], [0.05, -0.12, 0.17], 0.11, 0.1, w, 0, { k: 0.05 }), C([0.21, -0.34, 0.07], [0.21, -0.2, 0.15], 0.1, 0.092, w, 0, { k: 0.05 }), C([-0.3, -0.5, 0.04], [-0.44, -0.2, 0.1], 0.105, 0.09, w, 0, { k: 0.07 })], [], 0.035));
      const c = lch(0.66, 0.19, 28);
      lathe(P, [[0.26, -0.98], [0.31, -0.96], [0.3, -0.8], [0.25, -0.78]], c, { seg: 24 });
      return toGeo(P);
    }), m = new THREE15.Mesh(geo, softMat(shared2));
    m.material.depthTest = true;
    m.scale.setScalar(0);
    m.visible = false;
    return m;
  }

  // ../../../../../../home/user/261207/games/n01/src/audio.js
  var N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var hz = (n) => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (N[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] - 4) * 12 - 9) / 12);
  };
  var BPM = 132;
  var CH2 = ["D2 F#3 A3 D4", "C#2 E3 A3 C#4", "B1 F#3 B3 D4", "F#2 F#3 A3 C#4", "G2 G3 B3 D4", "F#2 F#3 A3 D4", "E2 G3 B3 E4", "A2 G3 A3 C#4", "D2 F#3 A3 D4", "C#2 E3 A3 C#4", "B1 F#3 B3 D4", "A2 F#3 A3 D4", "G2 G3 B3 D4", "A2 G3 C#4 E4", "D2 F#3 A3 D4", "D2 F#3 A3 D4"].map((s) => s.split(" "));
  var MEL = ["D5 . A5 . . .", "G5 . E5 . . .", "F#5 . D5 . B4 .", "C#5 . . A4 . .", "B4 . D5 . G5 .", "F#5 . . A5 . .", "G5 . F#5 . E5 .", "E5 . . . . A4", "D5 . A5 . . .", "C#6 . B5 . A5 .", "B5 . F#5 . D5 .", "A5 . . F#5 . .", "B5 . A5 . G5 .", "E5 . F#5 . G5 .", "F#5 . D5 . . .", "D5 . . . . ."].map((s) => s.split(" "));
  var HAR = ["F#4 . D5 . . .", "E5 . C#5 . . .", "D5 . B4 . F#4 .", "A4 . . F#4 . .", "G4 . B4 . D5 .", "D5 . . F#5 . .", "E5 . D5 . B4 .", "C#5 . . . . E4", "F#4 . D5 . . .", "A5 . G5 . E5 .", "F#5 . D5 . B4 .", "F#5 . . D5 . .", "G5 . D5 . B4 .", "C#5 . D5 . E5 .", "D5 . A4 . . .", "F#4 . . . . ."].map((s) => s.split(" "));
  var STEP = ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5", "A5", "D6"];
  var PENTA = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6", "A6"];
  var Sound = class {
    constructor() {
      this.ctx = null;
      this.birds = 0;
      this.alt = 0;
      this.mode = "ground";
      this.show = 0;
      this.t0 = 0;
      this.free = 0;
      this.step = 0;
    }
    // 最初に触れた瞬間に音の部屋を作る
    start(ctx) {
      if (this.ctx) {
        if (this.ctx.state !== "running") this.ctx.resume?.();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx && !AC) return;
      const c = this.ctx = ctx || new AC();
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -16;
      lim.ratio.value = 6;
      lim.attack.value = 4e-3;
      lim.release.value = 0.22;
      lim.knee.value = 12;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 7e3;
      lp.Q.value = 0.3;
      this.out = c.createGain();
      this.out.gain.value = 0.74;
      this.out.connect(lp);
      lp.connect(lim);
      lim.connect(c.destination);
      const len = c.sampleRate * 2.8 | 0, ir = c.createBuffer(2, len, c.sampleRate);
      for (let k2 = 0; k2 < 2; k2++) {
        const d = ir.getChannelData(k2);
        let y = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          y += (Math.random() * 2 - 1 - y) * mix(0.45, 0.07, t);
          d[i] = y * Math.pow(1 - t, 3);
        }
      }
      const rv = c.createConvolver();
      rv.buffer = ir;
      this.wet = c.createGain();
      this.wet.gain.value = 0.5;
      this.wet.connect(rv);
      rv.connect(this.out);
      this.music = c.createGain();
      this.music.gain.value = 0.6;
      this.music.connect(this.out);
      this.sfx = c.createGain();
      this.sfx.gain.value = 0.68;
      this.sfx.connect(this.out);
      const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const wind = (rate, type, f, q) => {
        const s = c.createBufferSource();
        s.buffer = nb;
        s.loop = true;
        s.playbackRate.value = rate;
        const b = c.createBiquadFilter();
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        const g = c.createGain();
        g.gain.value = 0;
        s.connect(b);
        b.connect(g);
        g.connect(this.out);
        s.start();
        return [b, g];
      };
      [this.wF, this.wG] = wind(0.45, "lowpass", 300, 0.5);
      [this.sF, this.sG] = wind(0.9, "bandpass", 600, 0.9);
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 0.11;
      lg.gain.value = 0.018;
      lfo.connect(lg);
      lg.connect(this.wG.gain);
      lfo.start();
      if (c.state === "suspended" && !ctx) c.resume?.();
      this.t0 = c.currentTime + 0.12;
      this.beat0 = this.free;
      this.step = Math.ceil(this.free * 2);
    }
    get now() {
      return this.ctx.currentTime;
    }
    // 1音。type: 波形、a: 立ち上がり、d: 減衰、h: 倍音 [倍率, 強さ, 長さ]
    tone(f, t, { v = 0.1, a = 4e-3, d = 0.8, type = "sine", to = this.sfx, wet = 0.35, glide = 0, h = null, pan = 0, sus = 0 } = {}) {
      const c = this.ctx;
      if (!c) return;
      t = Math.max(t || 0, c.currentTime);
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      if (sus) g.gain.setValueAtTime(v, t + a + sus);
      g.gain.exponentialRampToValueAtTime(1e-4, t + a + sus + d);
      let o2 = g;
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = clamp(pan, -0.8, 0.8);
        g.connect(p);
        o2 = p;
      }
      o2.connect(to);
      if (wet) {
        const w = c.createGain();
        w.gain.value = wet;
        o2.connect(w);
        w.connect(this.wet);
      }
      for (const [m, k2, dd] of h || [[1, 1, 1]]) {
        const o = c.createOscillator(), q = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f * m, t);
        if (glide) o.frequency.exponentialRampToValueAtTime(f * m * glide, t + a + sus + d * 0.7);
        q.gain.setValueAtTime(k2, t);
        if (dd !== 1) q.gain.exponentialRampToValueAtTime(1e-4, t + a + sus + d * dd);
        o.connect(q);
        q.connect(g);
        o.start(t);
        o.stop(t + a + sus + d + 0.03);
      }
    }
    hiss(t, { v = 0.1, d = 0.2, f = 900, q = 0.7, type = "bandpass", to = this.sfx, a = 5e-3, wet = 0 } = {}) {
      const c = this.ctx;
      if (!c) return;
      t = Math.max(t || 0, c.currentTime);
      const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noise;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
      s.connect(b);
      b.connect(g);
      g.connect(to);
      if (wet) {
        const w = c.createGain();
        w.gain.value = wet;
        g.connect(w);
        w.connect(this.wet);
      }
      s.start(t, Math.random());
      s.stop(t + a + d + 0.03);
    }
    box(f, t, v = 0.1, o = {}) {
      this.tone(f, t, { v, d: 1.1, h: [[1, 1, 1], [2.003, 0.3, 0.5], [4.1, 0.08, 0.2]], wet: 0.5, ...o });
    }
    // オルゴール
    harp(f, t, v = 0.1, o = {}) {
      this.tone(f, t, { v, d: 0.95, type: "triangle", h: [[1, 1, 1], [2, 0.22, 0.45], [3, 0.06, 0.2]], wet: 0.45, ...o });
    }
    // ハープ
    wood(f, t, v = 0.1, o = {}) {
      this.tone(f, t, { v, d: 0.3, h: [[1, 1, 1], [3.93, 0.2, 0.25]], ...o });
    }
    flute(f, t, v, len, o = {}) {
      this.tone(f, t, { v, a: 0.07, sus: len, d: 0.28, h: [[1, 1, 1], [2, 0.12, 1], [3, 0.04, 1]], wet: 0.6, ...o });
    }
    // ---- 効果音 ----
    wind(w, e, dt) {
      void dt;
      if (!this.ctx) return;
      const t = this.now;
      this.wG.gain.setTargetAtTime(0.035 + w * 0.05, t, 0.5);
      this.wF.frequency.setTargetAtTime(240 + w * 260, t, 0.6);
      this.sG.gain.setTargetAtTime(e * e * 0.16, t, 0.08);
      this.sF.frequency.setTargetAtTime(420 + e * 620 + w * 200, t, 0.1);
    }
    // 糸をのばした音：段が上がるほど高い音へかけ上がる
    extend(i) {
      if (!this.ctx) return;
      const t = this.now, n = clamp(i, 0, STEP.length - 1);
      for (let k2 = 0; k2 < 5; k2++) {
        const m = PENTA[clamp(Math.floor(n * 0.75) + k2 - 1, 0, PENTA.length - 1)];
        this.harp(hz(m), t + k2 * 0.045, 0.05 + k2 * 8e-3, { pan: k2 * 0.12 - 0.25 });
      }
      this.box(hz(STEP[n]), t + 0.24, 0.15);
      this.flute(hz(STEP[n]), t + 0.24, 0.03, 0.35);
      this.hiss(t, { v: 0.045, d: 0.5, f: 900, q: 0.6, a: 0.14, wet: 0.3 });
    }
    taut() {
      this.tone(196, 0, { v: 0.09, d: 0.5, type: "triangle", glide: 1.5, wet: 0.4 });
    }
    pluck(i = 0) {
      this.harp(hz(PENTA[clamp(4 + i, 0, 13)]), 0, 0.1);
    }
    cloud(k2 = 0) {
      this.hiss(0, { v: 0.085, d: 0.45, f: 700, q: 0.4, a: 0.03, wet: 0.5 });
      this.tone(330 + k2 * 40, 0, { v: 0.05, d: 0.28, glide: 1.6, wet: 0.5 });
    }
    boing(k2 = 0) {
      this.tone(210 + k2 * 30, 0, { v: 0.12, d: 0.36, glide: 2.1, type: "triangle", wet: 0.3 });
    }
    pop(k2 = 0, v = 0.12) {
      this.tone(420 + k2 * 40, 0, { v, d: 0.13, glide: 2, wet: 0.25 });
    }
    whoosh(v = 0.07) {
      this.hiss(0, { v, d: 0.7, f: 620, q: 0.7, a: 0.22, wet: 0.35 });
    }
    spark(k2 = 0) {
      if (!this.ctx) return;
      const t = this.now;
      for (let i = 0; i < 3; i++) this.box(hz(PENTA[clamp(7 + k2 % 4 + i, 0, 13)]), t + i * 0.06, 0.045);
    }
    horn() {
      this.tone(293.7, 0, { v: 0.07, a: 0.05, sus: 0.16, d: 0.3, type: "triangle", h: [[1, 1, 1], [1.5, 0.6, 1], [2, 0.2, 1]], wet: 0.4 });
    }
    joined(n) {
      if (!this.ctx) return;
      const t = this.now, b = 3 + n % 6;
      this.box(hz(PENTA[b]), t, 0.085);
      this.box(hz(PENTA[b + 2]), t + 0.09, 0.08);
      this.box(hz(PENTA[b + 4]), t + 0.18, 0.07);
    }
    finale() {
      if (!this.ctx) return;
      const t = this.now;
      ["D4", "F#4", "A4", "D5", "F#5", "A5", "D6", "F#6"].forEach((n, i) => this.harp(hz(n), t + i * 0.07, 0.085, { pan: i * 0.16 - 0.56 }));
      for (const n of ["D4", "F#4", "A4", "D5"]) this.flute(hz(n), t + 0.5, 0.028, 1.5);
    }
    // ---- 山場の音（凧ごと） ----
    whale(k2 = 0) {
      this.tone(k2 ? 260 : 150, 0, { v: 0.09, a: 0.25, sus: 0.3, d: 1.1, glide: 1.5, h: [[1, 1, 1], [2, 0.3, 0.8], [3, 0.08, 0.6]], wet: 0.9 });
      this.tone(k2 ? 330 : 196, 0.5, { v: 0.04, a: 0.3, sus: 0.2, d: 1, glide: 0.8, wet: 0.9 });
    }
    baby(k2 = 0) {
      if (!this.ctx) return;
      const t = this.now, f = hz(PENTA[clamp(5 + k2 % 6, 0, 13)]);
      this.tone(f, t + 0.05, { v: 0.07, a: 0.02, d: 0.16, glide: 1.4, wet: 0.4 });
      this.tone(f * 1.5, t + 0.2, { v: 0.06, a: 0.02, d: 0.22, glide: 1.25, wet: 0.4 });
    }
    star(k2 = 0) {
      if (!this.ctx) return;
      const t = this.now, i = [0, 2, 4, 5, 7, 9, 10, 12][k2 % 8];
      this.box(hz(PENTA[clamp(i, 0, 13)]) * 2, t, 0.075);
      this.box(hz(PENTA[clamp(i + 1, 0, 13)]) * 2, t + 0.1, 0.035);
    }
    gong() {
      this.tone(98, 0, { v: 0.13, a: 0.02, d: 2.4, h: [[1, 1, 1], [2.01, 0.4, 0.8], [2.76, 0.2, 0.6], [4.1, 0.08, 0.4]], wet: 0.8 });
    }
    piyo() {
      if (!this.ctx) return;
      const t = this.now;
      for (const d of [0, 0.14]) this.tone(1900, t + d, { v: 0.045, a: 0.012, d: 0.09, glide: 1.35, wet: 0.4 });
    }
    hyu() {
      this.tone(520, 0, { v: 0.022, a: 0.1, sus: 0.3, d: 0.25, glide: 2.1, wet: 0.6 });
    }
    hanabi(k2 = 0) {
      if (!this.ctx) return;
      const t = this.now;
      this.tone(118, t, { v: 0.16, a: 8e-3, d: 0.42, glide: 0.55, wet: 0.5 });
      this.hiss(t + 0.02, { v: 0.03, d: 0.9, f: 2400, q: 0.5, a: 0.05, wet: 0.6 });
      for (let i = 0; i < 4; i++) this.box(hz(PENTA[clamp(6 + (k2 * 2 + i * 2) % 8, 0, 13)]), t + 0.06 + i * 0.07, 0.035);
    }
    // 鳥の声：12種それぞれ
    voice(k2, pan = 0, v = 1) {
      if (!this.ctx) return;
      const t = this.now, z = (f, dt, g, d, vol, type = "sine", h = [[1, 1, 1], [2, 0.15, 0.8]]) => this.tone(f, t + dt, { v: vol * v, d, a: 0.014, glide: g, type, h, pan, wet: 0.5 });
      switch (k2) {
        case 0:
          for (let i = 0; i < 2; i++) {
            z(2050, i * 0.13, 1.25, 0.055, 0.035);
            z(2300, i * 0.13 + 0.05, 0.8, 0.05, 0.03);
          }
          break;
        // すずめ
        case 1:
          for (let i = 0; i < 4; i++) z(2350 - i * 130, i * 0.085, [1.2, 0.85][i % 2], 0.06, 0.03);
          break;
        // めじろ
        case 2:
          z(1650, 0, 1.12, 0.2, 0.035);
          z(2100, 0.2, 0.86, 0.16, 0.03);
          z(1800, 0.36, 1.2, 0.22, 0.03);
          break;
        // おおるり
        case 3:
          for (let i = 0; i < 5; i++) z(1900 + i % 2 * 320, i * 0.055, 1.15, 0.045, 0.026);
          break;
        // つばめ
        case 4:
          z(420, 0, 0.9, 0.14, 0.09);
          z(470, 0.16, 0.94, 0.2, 0.09);
          z(420, 0.42, 0.85, 0.26, 0.08);
          break;
        // はと
        case 5:
          z(980, 0, 1.3, 0.16, 0.04, "triangle");
          z(1150, 0.2, 0.74, 0.26, 0.04, "triangle");
          break;
        // かもめ
        case 6:
          for (let i = 0; i < 2; i++) z(330, i * 0.17, 0.82, 0.1, 0.07, "triangle", [[1, 1, 1], [2, 0.5, 0.8], [3, 0.3, 0.6]]);
          break;
        // かも
        case 7:
          z(760, 0, 1.35, 0.1, 0.05, "triangle");
          z(900, 0.13, 0.75, 0.12, 0.05, "triangle");
          z(820, 0.28, 1.3, 0.1, 0.045, "triangle");
          break;
        // おうむ
        case 8:
          z(560, 0, 1.12, 0.3, 0.06, "triangle");
          z(700, 0.26, 0.92, 0.42, 0.055, "triangle");
          break;
        // つる
        case 9:
          z(300, 0, 1.12, 0.16, 0.07, "triangle");
          z(350, 0.2, 0.9, 0.2, 0.065, "triangle");
          break;
        // フラミンゴ
        case 10:
          z(392, 0, 1.04, 0.32, 0.08);
          z(523, 0.3, 0.96, 0.46, 0.07);
          break;
        // はくちょう
        default:
          z(1350, 0, 0.7, 0.55, 0.04);
          z(1200, 0.5, 0.82, 0.3, 0.025);
      }
    }
    critter(k2) {
      if (!this.ctx) return;
      const t = this.now, z = (f, dt, g, d, vol, ty = "sine") => this.tone(f, t + dt, { v: vol, d, a: 0.018, glide: g, type: ty, h: [[1, 1, 1], [2, 0.25, 0.8]], wet: 0.35 });
      if (k2 === 0) {
        z(720, 0, 1.45, 0.13, 0.07);
        z(900, 0.13, 1.3, 0.14, 0.07);
      }
      if (k2 === 1) {
        z(165, 0, 1.18, 0.3, 0.13, "triangle");
        z(180, 0.27, 0.86, 0.34, 0.11, "triangle");
      }
      if (k2 === 2) for (let i = 0; i < 3; i++) z(560 + i * 70, i * 0.1, 1.2, 0.1, 0.06);
      if (k2 === 3) {
        z(1250, 0, 1.25, 0.09, 0.045);
        z(1400, 0.1, 0.85, 0.1, 0.045);
      }
      if (k2 === 4) {
        z(620, 0, 1.5, 0.2, 0.06);
        z(880, 0.17, 0.72, 0.24, 0.06);
      }
    }
    // ---- 音楽 ----
    get beat() {
      if (this.ctx && this.ctx.state === "running") return this.beat0 + (this.ctx.currentTime - this.t0) * BPM / 60;
      return this.free;
    }
    update(dt) {
      if (!this.ctx || this.ctx.state !== "running") {
        this.free += dt * BPM / 60;
        if (this.ctx) {
          this.t0 = this.ctx.currentTime;
          this.beat0 = this.free;
          this.step = Math.ceil(this.free * 2);
        }
        return;
      }
      this.free = this.beat;
      const ahead = this.beat + 0.18 * BPM / 60;
      let guard = 0;
      if (this.step < this.beat * 2 - 2) this.step = Math.ceil(this.beat * 2);
      while (this.step / 2 < ahead && guard++ < 24) {
        this.play8(this.step, this.t0 + (this.step / 2 - this.beat0) * 60 / BPM);
        this.step++;
      }
    }
    play8(s, t) {
      const bar = Math.floor(s / 6) % 16, e = s % 6, ch = CH2[bar], M = this.music, n = this.birds, al = this.alt, o = (p, x) => ({ to: M, pan: p, ...x }), mel = MEL[bar][e], har = HAR[bar][e], L = 60 / BPM, is = (m) => m && m !== ".";
      if (this.mode === "ground") {
        if (e === 0) this.harp(hz(ch[0]) * 2, t, 0.06, o(0));
        if (e === 2 || e === 4) for (const k2 of [1, 2, 3]) this.harp(hz(ch[k2]), t, 0.022, o(-0.2));
        if (is(mel) && bar % 8 < 6) this.box(hz(mel), t, 0.05, o(0.1));
        return;
      }
      if (this.mode === "down") {
        if (is(mel)) this.box(hz(mel), t, 0.06, o(0.1));
        if (e === 0) {
          this.harp(hz(ch[0]) * 2, t, 0.06, o(0));
          for (const k2 of [1, 2, 3]) this.flute(hz(ch[k2]), t, 0.012, L * 2.3, o(k2 * 0.2 - 0.4));
        }
        return;
      }
      const big = this.mode === "circle";
      if (big) switch (this.show) {
        // 凧ごとに、のせる楽器を変える
        case 1:
          if (e % 2 === 0 || bar % 2) this.tone(hz(ch[1 + (e * 2 + bar) % 3]) * 2, t, { v: 0.03, a: 3e-3, d: 0.12, glide: 1.12, to: M, pan: e * 0.2 - 0.5, wet: 0.4 });
          break;
        // ぽこぽこ
        case 2:
          this.box(hz(ch[1 + (5 - e) % 3]) * 4, t, 0.012, o(0.5 - e * 0.2));
          break;
        // きらきら
        case 3:
          if (e === 0 || e === 3 || e === 5 && bar % 2) this.tone(82, t, { v: e ? 0.06 : 0.13, d: 0.3, glide: 0.7, to: M, wet: 0.25 });
          if (e === 0) this.flute(hz(ch[3]) * 2, t, 0.012, L * 2, o(-0.4));
          break;
        // やさしい太鼓と笛
        case 4:
          if (e === 0 || e === 2 || e === 4) this.hiss(t, { v: e ? 0.012 : 0.024, d: e ? 0.06 : 0.1, f: 1500, q: 0.5, to: M, wet: 0.2 });
          if (e === 0) this.tone(98, t, { v: 0.1, d: 0.2, glide: 0.6, to: M });
          break;
      }
      if (e === 0) this.tone(hz(ch[0]) * 2, t, { v: big ? 0.13 : 0.09, d: 0.6, a: 0.012, type: "triangle", to: M, wet: 0.15 });
      if ((e === 2 || e === 4) && (big || n >= 1)) for (const k2 of [1, 2, 3]) this.harp(hz(ch[k2]), t, big ? 0.03 : 0.024, o(-0.25));
      if (is(mel)) {
        this.box(hz(mel), t, big ? 0.085 : 0.07, o(0.05));
        if (big || al > 0.5) this.flute(hz(mel), t, big ? 0.034 : 0.018, e === 0 ? L * 0.9 : L * 0.55, o(0.12));
      }
      if (al > 0.12) this.harp(hz(ch[1 + [0, 1, 2, 2, 1, 0][e]]) * 2, t, 0.018 + 0.012 * al, o(e * 0.2 - 0.5));
      if ((n >= 3 || big) && is(har)) this.wood(hz(har), t, 0.05, o(0.4));
      if (n >= 5 && e === 0) for (const k2 of [1, 2, 3]) this.flute(hz(ch[k2]), t, big ? 0.014 : 9e-3, L * 2.4, o(k2 * 0.3 - 0.6));
      if (n >= 7 && e % 2 === 1) this.hiss(t, { v: 9e-3, d: 0.05, f: 5e3, q: 0.8, to: M });
      if (n >= 9 && is(har)) this.flute(hz(har) * 2, t, 0.01, L * 0.5, o(-0.35));
      if (n >= 11 && e === 0) this.tone(92, t, { v: 0.11, d: 0.17, glide: 0.58, to: M, wet: 0.05 });
      if (n >= 13 && (e === 2 || e === 4)) this.hiss(t, { v: 0.018, d: 0.08, f: 1900, q: 0.6, to: M, wet: 0.2 });
      if (n >= 15 && is(mel)) this.wood(hz(mel) * 0.5, t, 0.036, o(0.5));
      if (n >= 17 && e === 0) this.tone(2350, t, { v: 6e-3, d: 0.3, h: [[1, 1, 1], [1.5, 0.5, 0.8]], to: M, pan: 0.3, wet: 0.4 });
      if (n >= 19 && e % 2 === 0) this.harp(hz(ch[[1, 3, 2][e >> 1]]) * 4, t, 0.01, o(-0.6));
      if (n >= 21 && is(mel)) this.box(hz(mel) * 2, t + 0.012, 0.012, o(-0.2));
      if (big && e === 0 && bar % 4 === 0) for (let i = 0; i < 7; i++) this.harp(hz(ch[1 + i % 3]) * (i > 2 ? 4 : 2), t + i * 0.05, 0.02, o(i * 0.2 - 0.6));
    }
  };

  // ../../../../../../home/user/261207/games/n01/src/main.js
  var V36 = THREE16.Vector3;
  var D2R = PI / 180;
  var MAX = 12;
  var H = [5.6, 9, 13, 18, 24, 31, 38, 46, 54, 62, 71, 80, 90];
  var zAt = (h) => 3 + 1.15 * h;
  var START = 4.2;
  var canvas = document.getElementById("c");
  var renderer = new THREE16.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE16.PCFSoftShadowMap;
  renderer.toneMapping = THREE16.NoToneMapping;
  renderer.outputColorSpace = THREE16.LinearSRGBColorSpace;
  renderer.info.autoReset = false;
  var scene = new THREE16.Scene();
  var camera = new THREE16.PerspectiveCamera(42, 1.33, 0.6, 4200);
  var post = new Post(renderer);
  var sky = new Sky(scene);
  var shared = sky.shared;
  var sound = new Sound();
  var land = new Land(scene, sky, renderer);
  var fx = new FX(scene);
  var lines = new Trails(scene);
  var G = { stage: "load", step: 0, h: START, boost: 0, e: 0, wind: 0.3, taut: false, time: 0, t: 0, idle: 0, cycle: 0, demo: null, done: 0 };
  var shows;
  var eyes;
  var kite;
  var line;
  var flags;
  var yarn;
  var flock;
  var friends = [];
  var balloons = [];
  var family = [];
  var reel;
  var glove;
  var mid;
  var near;
  var sea;
  var far;
  var nearC = [];
  var midC = [];
  var queue = [];
  var qt = 0;
  var W2 = 1;
  var HH = 1;
  var px = 1;
  var quality = 1;
  var C2 = { p: new V36(), r: 0, a: 0, w: 0, turn: 0, push: 0, form: 0, kind: 0, t: 0 };
  var budP = new V36();
  var hand = new V36();
  var tmp = new V36();
  var target = { x: 0, y: 0 };
  var budT = 0.5;
  var budS = 0;
  function resize() {
    W2 = Math.max(1, innerWidth);
    HH = Math.max(1, innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(W2 * Math.min(dpr, 1920 * quality / W2)), h = Math.round(w * HH / W2);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    post.size(w, h);
    camera.aspect = W2 / HH;
    camera.fov = clamp(2 * Math.atan(Math.tan(21 * D2R) * Math.max(1, 1.3 / camera.aspect)) / D2R, 20, 84);
    camera.updateProjectionMatrix();
    px = h / (2 * Math.tan(camera.fov * D2R / 2));
    fx.u.uPx.value = px;
  }
  function project(v) {
    const q = tmp.copy(v).applyMatrix4(camera.matrixWorldInverse), d = -q.z;
    q.applyMatrix4(camera.projectionMatrix);
    return { x: (q.x * 0.5 + 0.5) * W2, y: (0.5 - q.y * 0.5) * HH, ppu: HH / (2 * Math.tan(camera.fov * D2R / 2)) / Math.max(0.1, d), d };
  }
  function onPlane(x, y, z) {
    const d = new V36(x / W2 * 2 - 1, 1 - y / HH * 2, 0.5).unproject(camera).sub(camera.position);
    const t = (z - camera.position.z) / d.z;
    return camera.position.clone().addScaledVector(d, t);
  }
  var halfW = () => Math.tan(camera.fov * D2R / 2) * camera.aspect * 14;
  var ZOO = [[8.6, 32, -15, 5.4, 1], [-8.8, 39.5, -14, 5, 1], [9.2, 47, -13, 5, 1], [-8.2, 55, -13, 4.6, 1], [-13, 68, -24, 8, -1], [12.5, 77, -25, 7.4, 1], [12, 89, -34, 6.6, 1]];
  var CAST2 = [[CLOUD.whale, CLOUD.rabbit, CLOUD.elephant, CLOUD.bear, CLOUD.dino, CLOUD.duck, CLOUD.star], [CLOUD.fish, CLOUD.bear, CLOUD.duck, CLOUD.butterfly, CLOUD.whale, CLOUD.elephant, CLOUD.heart], [CLOUD.duck, CLOUD.star, CLOUD.dino, CLOUD.heart, CLOUD.elephant, CLOUD.fish, CLOUD.rabbit], [CLOUD.elephant, CLOUD.duck, CLOUD.fish, CLOUD.rabbit, CLOUD.dino, CLOUD.whale, CLOUD.bear]];
  var EYES = { [CLOUD.whale]: [[-0.82, 0.06, 1.1]], [CLOUD.rabbit]: [[-0.13, 0.2, 0.8], [0.13, 0.2, 0.8]], [CLOUD.duck]: [[-0.56, 0.52, 0.9]], [CLOUD.elephant]: [[-0.42, 0.3, 0.9]], [CLOUD.dino]: [[-0.86, 0.74, 0.75]], [CLOUD.fish]: [[-0.6, 0.08, 1]], [CLOUD.star]: [[-0.14, 0.08, 0.9], [0.14, 0.08, 0.9]], [CLOUD.bear]: [[-0.15, 0.34, 0.8], [0.15, 0.34, 0.8]], [CLOUD.heart]: [[-0.18, 0.1, 1], [0.18, 0.1, 1]], [CLOUD.butterfly]: [[-0.045, 0.46, 0.42], [0.045, 0.46, 0.42]] };
  var CANDY = { [CLOUD.whale]: [0.66, 0.86, 1.04], [CLOUD.rabbit]: [1.05, 0.76, 0.85], [CLOUD.duck]: [1.06, 0.93, 0.56], [CLOUD.elephant]: [0.86, 0.77, 1.05], [CLOUD.dino]: [0.68, 0.97, 0.76], [CLOUD.fish]: [1.06, 0.78, 0.62], [CLOUD.star]: [1.08, 0.92, 0.5], [CLOUD.bear]: [1, 0.82, 0.64], [CLOUD.heart]: [1.08, 0.68, 0.78], [CLOUD.butterfly]: [0.95, 0.76, 1.05] };
  function zoo() {
    const L = midC.filter((c) => c.shape), k2 = CAST2[G.cycle % 4];
    L.sort((a, b) => a.y - b.y).forEach((c, i) => {
      c.kind = k2[i];
      c.tint = CANDY[k2[i]];
    });
  }
  function eyesUpdate(dt) {
    let n = 0;
    const y0 = camera.position.y, M = new THREE16.Matrix4(), Q2 = camera.quaternion, S2 = new V36();
    for (const c of midC) if (c.shape && c.a > 0.5 && (y0 < 60 || c.y > y0 - 16)) {
      c.wink -= dt;
      if (c.wink < 0) c.wink = 2 + Math.random() * 3.5;
      const shut = c.jig > 0 ? 0.16 : c.wink < 0.13 ? 0.12 : 1, k2 = c.w / 1.6, lx = clamp((kite.p.x - c.x) * 0.01, -0.04, 0.04), ly = clamp((kite.p.y - c.y) * 6e-3, -0.03, 0.03);
      for (const [x, y, s] of EYES[c.kind] || []) {
        tmp.set(c.x + (x * c.flip + lx) * k2 * c.sx, c.y + (y + ly) * k2 * c.sy, c.z + 0.3);
        const r = 0.062 * s * k2;
        eyes.setMatrixAt(n++, M.compose(tmp, Q2, S2.set(r, r * shut, r)));
      }
    }
    eyes.count = n;
    eyes.visible = n > 0 && camera.position.y < 100 && mid.u.uAll.value > 0.01;
    eyes.instanceMatrix.needsUpdate = true;
  }
  function skyscape(atlas) {
    const r = rng(12);
    far = new CloudLayer(atlas, shared, 40, 1);
    for (let i = 0; i < 30; i++) far.add({ x: (r() - 0.5) * 760, y: 34 + r() * 60, z: -230 - r() * 420, w: 34 + r() * 40, kind: [0, 1, 1, 2, 3, 4][r() * 6 | 0], flip: r() < 0.5 ? -1 : 1, haze: 0.8, v: 0.5 });
    far.sort();
    sea = new CloudLayer(atlas, shared, 420, 2);
    for (let k2 = 0; k2 < 24; k2++) {
      const z = 78 - Math.pow(k2 / 23, 1.7) * 760, w = 15 + k2 * 1.9, half = 60 + (110 - z) * 0.62, n = Math.ceil(half * 2 / (w * 1.12));
      for (let i = 0; i < n; i++) sea.add({ x: ((i + 0.5 + (r() - 0.5) * 0.8) / n * 2 - 1) * half, y: 53.5 + r() * 5 - k2 * 0.1, z: z + (r() - 0.5) * 9, w: w * (0.8 + r() * 0.55), kind: [1, 1, 3, 4, 0, 3][r() * 6 | 0], flip: r() < 0.5 ? -1 : 1, v: 0.35, sy: 0.92 + r() * 0.2 });
    }
    sea.sort();
    sea.u.uAll = { value: 0 };
    sea.mesh.material.uniforms.uAll = sea.u.uAll;
    sea.u.uNear = { value: new THREE16.Vector2(19, 34) };
    sea.mesh.material.uniforms.uNear = sea.u.uNear;
    mid = new CloudLayer(atlas, shared, 60, 3);
    const clash = (x, y, z, w) => ZOO.some(([X, Y, dz, W3]) => {
      const cam2 = zAt(Y) + 16, d = cam2 - z, D = 16 - dz;
      return d > 4 && Math.abs(x / d - X / D) < (w / d + W3 / D) * 0.82 && Math.abs((y - Y) / d) < (w / d + W3 / D) * 0.6;
    });
    for (let i = 0; i < 26; i++) {
      let y, x, z, w;
      const s = i % 2 ? 1 : -1;
      for (let k2 = 0; k2 < 60; k2++) {
        y = 33 + r() * 30;
        x = s * (11 + r() * 34);
        z = zAt(y) - 14 - r() * 60;
        w = 6 + r() * 8;
        if (!clash(x, y, z, w)) break;
      }
      midC.push(mid.add({ x, y, z, w, kind: [0, 1, 2, 4, 5][r() * 5 | 0], flip: r() < 0.5 ? -1 : 1, v: 0.4 + r() * 0.4 }));
    }
    for (const [x, y, dz, w, flip] of ZOO) midC.push(mid.add({ x, y, z: zAt(y) + dz, w, kind: 0, flip, v: 0.1, shape: true, wink: Math.random() * 5 }));
    zoo();
    mid.sort();
    near = new CloudLayer(atlas, shared, 24, 5);
    near.u.uNear = { value: new THREE16.Vector2(1, 5) };
    near.mesh.material.uniforms.uNear = near.u.uNear;
    for (const l of [far, sea, mid, near]) scene.add(l.mesh);
  }
  var mist;
  function mistFloor() {
    mist = new THREE16.Mesh(new THREE16.PlaneGeometry(7e3, 7e3).rotateX(-PI / 2), new THREE16.ShaderMaterial({ uniforms: { ...shared, uA: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: "varying vec3 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vR=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; }", fragmentShader: "varying vec3 vR; uniform vec3 uFog,uGlow,uSunDir; uniform float uA; void main(){ vec3 r=normalize(vR); gl_FragColor=vec4((uFog+uGlow*pow(max(dot(r,uSunDir),0.),7.)*.5)*mix(.9,1.,smoothstep(.5,.0,-r.y)),uA); }" }));
    mist.position.set(0, 45, -1500);
    mist.renderOrder = 0.5;
    mist.frustumCulled = false;
    mist.visible = false;
    scene.add(mist);
  }
  function hideouts() {
    near.items.length = 0;
    nearC = [[-4, 41], [4.2, 45], [-4.4, 49.5], [3.8, 54], [-3.6, 58.5], [4.4, 63]].map(([x, y], i) => near.add({ x, y, z: zAt(y) - 1.6, w: 3.1, kind: [CLOUD.puff, CLOUD.small, CLOUD.puff, CLOUD.heart, CLOUD.small, CLOUD.puff][i], flip: i % 2 ? 1 : -1, v: 0, x0: x, bird: null, gone: 0, a: 0 }));
    near.sort();
  }
  function popCloud(c) {
    if (c.gone) return;
    c.gone = 1e-3;
    const p = new V36(c.x, c.y, c.z + 0.3), hi = shared.uCloudHi.value, sc = shared.uSunCol.value, col = [hi.r + sc.r * 0.5, hi.g + sc.g * 0.5, hi.b + sc.b * 0.5];
    fx.puff(p, 22, 3.2, 1.7, col, 0.42);
    fx.spark(p, 12, 3.4, 0.5, [1.5, 1.5, 1.7]);
    sound.cloud(1);
    if (c.bird) flock.pop(c.bird);
    c.bird = null;
  }
  var env = { get kite() {
    return kite;
  }, circle: C2, lines, perches: [], lawn: [], chirp(b, v) {
    const q = project(b.at || b.p);
    sound.voice(b.s.v, clamp((q.x / W2 - 0.5) * 1.4, -0.7, 0.7), v);
  }, onJoin(b) {
    const n = flock.count;
    fx.ring(b.p, 2.6, [1.4, 1.2, 0.8]);
    fx.spark(b.p, 12, 2.6, 0.5);
    sound.joined(n);
    env.chirp(b, 1);
    G.happy = 1;
    if (G.h < 20) friends.forEach((f, i) => {
      if (i === n % friends.length) f.cheer();
    });
  } };
  function meet(dt) {
    qt -= dt;
    if (!queue.length || qt > 0) return;
    const b = queue[0];
    if (b.state !== "away" && b.state !== "perch") return;
    if (G.h < H[b.step] + 0.15 * (H[b.step + 1] - H[b.step]) && G.h < H[b.step + 1] - 0.5) return;
    queue.shift();
    qt = mix(2.2, 0.8, G.wind);
    if (b.met) return;
    const c = b.step >= 6 && b.step <= 8 && nearC.find((c2) => !c2.bird && !c2.gone && c2.y > G.h + 1.5);
    if (c) {
      flock.hide(b, c);
      return;
    }
    const from = b.state === "perch" && G.h < 26 ? b.p.clone() : null;
    flock.roam(b, b.i % 2 ? 1 : -1);
    if (from) {
      b.p.copy(from);
      b.v.set(0, 5, 2);
    }
  }
  var gapOK = () => H[G.step] - G.h < 0.8 * (H[G.step] - (G.step ? H[G.step - 1] : START));
  function extend() {
    if (G.stage !== "fly") return false;
    if (G.step >= MAX || !gapOK()) {
      line.pluck(0.16);
      sound.pluck(G.step % 5);
      return false;
    }
    const i = G.step++;
    flags.add(i, budT * line.len);
    G.boost = 0.4 * (H[G.step] - H[G.step - 1]);
    G.taut = false;
    line.pluck(0.1);
    fx.ring(budP, 2.2, RAIN[i].map((v) => v * 1.7));
    fx.spark(budP, 14, 2.6, 0.5, RAIN[i].map((v) => v * 1.8));
    sound.extend(i);
    sound.whoosh(0.05);
    G.reel = 1;
    budS = -0.35;
    for (const id of MEET[i]) {
      const b = flock.birds.find((b2) => b2.id === id && b2.step === i && !queue.includes(b2) && !b2.met);
      if (b) queue.push(b);
    }
    if (G.h < 24) friends.forEach((f, k2) => {
      if (k2 === i % friends.length || i === 0) f.cheer(0.6);
    });
    if (i === 0) sound.mode = "fly";
    return true;
  }
  function gust(p, k2 = 1) {
    fx.ring(p, 1.8 * k2, [0.9, 1, 1.1]);
    for (let i = 0; i < 2; i++) windLine(p.clone().add(new V36(-2 - i, (i - 0.5) * 0.8, -2)), true);
    sound.whoosh(0.045);
    G.e = Math.min(1, G.e + 0.3);
    if (G.h < 30) fx.drift(p, 5, 1.6, 0.2, PETALS);
    else {
      fx.spark(p, 6, 2, 0.4, [1.5, 1.45, 1.3]);
      fx.puff(p, 5, 1.8, 0.8, [1, 1, 1.02], 0.22);
    }
  }
  var PETALS = [lch(0.9, 0.07, 355), lch(0.84, 0.1, 355), lch(0.95, 0.03, 0)];
  var winds = [];
  function windLine(p, strong) {
    const t = lines.get({ w: strong ? 0.05 : 0.035, c: [1, 1, 1.02], every: 0.022, fade: 2.2, aTo: strong ? 0.75 : 0.3 + G.wind * 0.3 });
    if (t) winds.push({ t, p, life: 0, max: 1.5 + Math.random() * 0.8, loop: Math.random() < 0.55 ? 0.5 + Math.random() * 0.3 : 9, s: Math.random() * 9, sp: 9 + G.wind * 6 });
  }
  var ptr = { id: null, x: 0, y: 0, sx: 0, sy: 0, down: false, drag: false, moved: 0, t: 0, used: false };
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    sound.start();
    G.idle = 0;
    if (ptr.down) {
      tap(e.clientX, e.clientY);
      return;
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
    }
    Object.assign(ptr, { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, down: true, drag: false, moved: 0, t: G.time, used: false });
    if (onBud(e.clientX, e.clientY)) {
      ptr.used = true;
      extend();
    }
  }, { passive: false });
  addEventListener("pointermove", (e) => {
    if (!ptr.down || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x;
    ptr.moved += Math.hypot(dx, e.clientY - ptr.y);
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    G.idle = 0;
    if (ptr.moved > 14) ptr.drag = true;
    if (G.stage === "circle" || G.stage === "bloom") {
      C2.push = Math.min(1.6, C2.push + Math.abs(dx) / W2 * 1.6);
      if (Math.random() < 0.3) {
        const p = onPlane(ptr.x, ptr.y, C2.p.z);
        fx.spark(p, 1, 0.6, 0.6, [1.8, 1.3, 0.7]);
      }
    }
  });
  var release = (e) => {
    if (e.pointerId !== ptr.id) return;
    const was = ptr.down && !ptr.drag && !ptr.used;
    ptr.down = false;
    ptr.id = null;
    sound.start();
    if (was && e.type !== "pointercancel") tap(e.clientX, e.clientY);
  };
  document.addEventListener("touchend", () => sound.start());
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  for (const n of ["touchstart", "touchmove", "gesturestart", "contextmenu", "dblclick", "selectstart"]) document.addEventListener(n, (e) => e.preventDefault(), { passive: false });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      sound.ctx?.suspend?.();
      ptr.down = false;
      ptr.id = null;
    } else {
      sound.ctx?.resume?.();
      last = performance.now();
    }
  });
  var near2 = (v, x, y) => {
    const q = project(v);
    return q.d > 0.5 ? Math.hypot(q.x - x, q.y - y) : 1e9;
  };
  var U2 = () => Math.min(W2, HH) / 1024;
  var onBud = (x, y) => G.stage === "fly" && G.step < MAX && gapOK() && near2(budP, x, y) < 88 * U2();
  function onLine(x, y) {
    let m = 1e9;
    for (let i = 0; i < 40; i++) m = Math.min(m, near2(line.at(Math.pow(i / 40, 1.9)), x, y));
    return m;
  }
  function tap(x, y) {
    G.idle = 0;
    G.hit = "sky";
    const hit2 = (n) => {
      G.hit = n;
    };
    if (onBud(x, y)) {
      hit2("yarn");
      return extend();
    }
    let b = null, bd = 1e9;
    for (const o of flock.birds) if (o.at && o.state !== "away" && o.state !== "hide") {
      const q = project(o.at), d = Math.hypot(q.x - x, q.y - y), R2 = Math.max(44 * U2(), o.size * q.ppu * 0.75);
      if (q.d > 1 && d < R2 && d < bd) {
        b = o;
        bd = d;
      }
    }
    if (G.stage === "circle" || G.stage === "bloom") {
      const p = onPlane(x, y, C2.p.z + 2);
      shows.tap(p, { x, y, u: U2() });
      const f = b || flock.flying.sort((a, c) => a.p.distanceToSquared(p) - c.p.distanceToSquared(p))[0];
      if (f) {
        flock.greet(f);
        env.chirp(f, 0.8);
      }
      C2.push = Math.min(1.6, C2.push + 0.3);
      return;
    }
    const str = G.stage === "fly" && onLine(x, y) < 46 * U2(), kd = near2(kite.p, x, y);
    if (b && bd < 40 * U2() && !(str && G.taut)) {
      hit2("bird");
      return bird(b);
    }
    if (kd < 100 * U2()) {
      hit2("kite");
      return tapKite();
    }
    for (const f of friends) if (G.h < 34 && near2(new V36(f.p.x, f.p.y + f.size * 0.55, f.p.z), x, y) < Math.max(40 * U2(), f.size * 0.5 * project(f.p).ppu)) {
      hit2("animal");
      f.cheer(1);
      sound.critter(f.voice);
      fx.spark(new V36(f.p.x, f.p.y + f.size * 1.1, f.p.z), 6, 1.4, 0.3, [1.7, 1, 1.1]);
      return;
    }
    if (str) {
      hit2("line");
      return extend();
    }
    if (b) {
      hit2("bird");
      return bird(b);
    }
    for (const o of balloons) if (o.near) {
      const q = project(new V36(o.g.position.x, o.g.position.y + 5, o.g.position.z));
      if (q.d > 3 && Math.hypot(q.x - x, (q.y - y) * 0.8) < 3.6 * q.ppu) {
        hit2("balloon");
        o.tap();
        sound.horn();
        sound.whoosh(0.05);
        return;
      }
    }
    for (const c of nearC) if (!c.gone && c.a > 0.3) {
      const q = project(new V36(c.x, c.y, c.z));
      if (q.d > 3 && Math.hypot((q.x - x) * 0.8, q.y - y) < c.w * 0.62 * q.ppu) {
        hit2("near");
        return popCloud(c);
      }
    }
    for (let i = midC.length - 1; i >= 0; i--) {
      const c = midC[i], q = project(new V36(c.x, c.y, c.z));
      if (q.d > 6 && Math.hypot((q.x - x) * 0.72, q.y - y) < c.w * 0.55 * q.ppu) {
        hit2("cloud");
        c.jig = 1;
        sound.cloud(i % 5);
        if (c.shape) sound.boing(i % 4);
        fx.puff(onPlane(x, y, c.z + 1), 8, 2.4, c.w * 0.3, [1, 1, 1.02], 0.3);
        if (c.kind === CLOUD.heart) fx.spark(new V36(c.x, c.y, c.z + 2), 16, 4, 0.8, [1.8, 0.8, 1]);
        return;
      }
    }
    if (G.h < 24) {
      let pi = -1;
      land.pin.forEach((p, i) => {
        if (near2(new V36(p.x, p.y + p.h, p.z), x, y) < 46 * U2()) pi = i;
      });
      if (pi >= 0) {
        land.gust(pi);
        const p = land.pin[pi];
        sound.spark(pi);
        fx.spark(new V36(p.x, p.y + p.h, p.z + 0.3), 8, 2, 0.35, RAIN[pi * 2].map((v) => v * 1.6));
        return;
      }
      if (near2(land.sakuraTop, x, y) < 2.4 * project(land.sakuraTop).ppu) {
        fx.drift(land.sakuraTop.clone().add(new V36(0, 0, 2)), 40, 3.4, 0.24, PETALS, 2, 4);
        sound.whoosh(0.06);
        sound.spark(2);
        flock.birds.forEach((b2) => {
          if (b2.state === "perch" && !b2.ground && Math.random() < 0.6) flock.greet(b2);
        });
        return;
      }
    }
    gust(onPlane(x, y, kite.p.z - 1));
  }
  function bird(b) {
    if (b.state === "roam") flock.join(b);
    else env.chirp(b, 1);
    flock.greet(b);
    fx.spark(b.at, 7, 2, 0.4, [1.6, 1.3, 0.8]);
  }
  function tapKite() {
    if (G.stage === "fly" && G.step === 0) {
      kite.set(kite.i + 1);
      fx.puff(kite.p, 12, 2.4, 1.2);
      fx.spark(kite.p, 18, 3.2, 0.5);
      sound.pop(kite.i * 2);
      sound.spark(kite.i);
    } else {
      kite.spinT = TAU;
      fx.spark(kite.p, 16, 3.4, 0.5);
      sound.boing(2);
      sound.whoosh(0.06);
    }
  }
  function bloomAt(p) {
    const c = RAIN[Math.random() * 12 | 0].map((v) => v * 1.5);
    fx.ring(p, 5, c, 0.9);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU;
      fx.add(p.x, p.y, p.z, Math.cos(a) * 5, Math.sin(a) * 5, 0, 0.95, 1.5, c, 1, 1, -0.8, 1.7);
    }
    fx.drift(p, 8, 2.4, 0.42, [[1, 1, 1], c.map((v) => v * 0.7)], 4, 3);
    sound.spark(Math.random() * 6 | 0);
  }
  function flyUpdate(dt) {
    const K = kite.p, lim = Math.min(6.6, halfW() - 1.3);
    G.t += dt;
    if (ptr.down && !ptr.used && (ptr.drag || G.time - ptr.t > 0.16)) {
      const w = onPlane(ptr.x, ptr.y, K.z);
      target.x = clamp(w.x, -lim, lim);
      target.y = clamp(w.y + 0.7 - G.h, -Math.min(2, G.h - 3.4), 2.6);
      G.hold = 1;
    } else if (G.demo) {
      target.x = G.demo.x;
      target.y = 0;
    } else {
      target.x = damp(target.x, Math.sin(G.time * 0.5) * 0.9 + (G.step ? 0 : 2), 0.5, dt);
      target.y = damp(target.y, 0, 1.4, dt);
    }
    G.vx = (G.vx || 0) + ((target.x - K.x) * 30 - (G.vx || 0) * 8.6) * dt;
    K.x += G.vx * dt;
    G.oy = damp(G.oy || 0, target.y, 5, dt);
    const v = Math.abs(G.vx), en = sat((v - 0.6) / 6);
    G.e = damp(G.e, en, en > G.e ? 5 : 0.9, dt);
    const Hs = H[G.step], Hp = G.step ? H[G.step - 1] : START, sh = Hs - Hp, gap = Hs - G.h;
    let up = (0.035 + 0.36 * G.e) * Math.max(sh, gap * 0.7) * dt;
    const b = G.boost * (1 - Math.exp(-3.2 * dt));
    G.boost -= b;
    up = Math.min(up + b, gap * (1 - Math.exp(-3.6 * dt)));
    G.h += up;
    G.up = damp(G.up || 0, up / dt, 4, dt);
    const was = G.taut;
    G.taut = G.step < MAX && H[G.step] - G.h < 0.1 * sh;
    if (G.taut && !was) {
      sound.taut();
      line.pluck(0.12);
    }
    G.tt = G.taut ? (G.tt || 0) + dt : 0;
    if (G.tt > 10 && ptr.drag && G.idle < 2) {
      extend();
      friends[0].cheer(1);
    }
    K.y = G.h + G.oy + Math.sin(G.time * 1.7) * 0.1;
    K.z = damp(K.z, zAt(G.h), 6, dt);
    pose(dt, clamp(-G.vx * 0.085, -0.75, 0.75));
    meet(dt);
    for (const c of nearC) {
      if (c.gone) continue;
      c.a = damp(c.a, Math.abs(c.y - G.h) < 17 && c.y > 40 - 3 * (G.step < 5) ? 1 : 0, 1.6, dt);
      const d = Math.hypot(K.x - c.x, K.y - c.y);
      if (c.a > 0.4 && (d < 2.5 || c.bird && G.h > c.y + 5)) popCloud(c);
    }
    if (G.step === MAX && H[MAX] - G.h < 0.8) {
      G.done += dt;
      if (G.done > 1.6 && flock.count >= 8 && !flock.birds.some((b2) => b2.state === "roam" || b2.state === "hide") || G.done > 7) startCircle();
    } else G.done = 0;
    if (G.e > 0.25 && !G.wing) G.wing = [lines.get({ w: 0.05, every: 0.02, fade: 5 }), lines.get({ w: 0.05, every: 0.02, fade: 5 })];
    if (G.wing) {
      G.wing.forEach((t, i) => {
        if (!t) return;
        tmp.set(i ? 1.1 : -1.1, 0.2, 0).applyMatrix4(kite.g.matrixWorld);
        t.aTo = sat(G.e * 1.5 - 0.3) * 0.7;
        lines.push(t, tmp.x, tmp.y, tmp.z, dt);
      });
      if (G.e < 0.12) dropWing();
    }
  }
  var dropWing = () => {
    if (G.wing) {
      G.wing.forEach((t) => lines.end(t));
      G.wing = null;
    }
  };
  function pose(dt, roll) {
    kite.roll = damp(kite.roll, roll + Math.sin(G.time * 1.3) * 0.05, 6, dt);
    kite.pitch = damp(kite.pitch, -0.2 - G.e * 0.16, 4, dt);
    kite.yaw = damp(kite.yaw, clamp((G.vx || 0) * 0.03, -0.3, 0.3), 4, dt);
    if (kite.spinT > 0) kite.spinT = Math.max(0, kite.spinT - dt * TAU / 0.9);
    kite.spin = kite.spinT ? kite.spinT : 0;
  }
  function startCircle() {
    dropWing();
    for (const b of flock.birds) if (b.state === "roam" || b.state === "hide") flock.join(b);
    queue.length = 0;
    G.stage = "circle";
    G.t = 0;
    C2.p.set(0, 95, zAt(90) - 2);
    C2.r = 1.5;
    C2.a = Math.atan2(kite.p.y - C2.p.y, kite.p.x - C2.p.x);
    C2.turn = 0;
    C2.w = 0.4;
    C2.push = 0;
    C2.form = 0;
    C2.kind = kite.i;
    flock.circle(C2);
    shows.start(kite.i);
    sound.mode = "circle";
    sound.show = kite.i;
    sound.finale();
    G.kt = lines.get({ w: 0.3, c: [1.9, 1.25, 0.55], every: 0.05, fade: 1.6 });
    G.kt2 = lines.get({ w: 0.1, c: [2, 1.9, 1.5], every: 0.05, fade: 1.6 });
  }
  function circleUpdate(dt) {
    G.t += dt;
    const K = kite.p, bloom = G.stage === "bloom";
    C2.push = Math.max(0, C2.push - dt * 0.55);
    C2.t = G.t;
    C2.form = bloom ? smooth(0, 1.5, G.t) * smooth(8.2, 7.2, G.t) : 0;
    C2.w = damp(C2.w, (bloom ? 0.62 : 0.82) + C2.push * 0.75, 2.2, dt);
    C2.a += C2.w * dt;
    C2.turn += C2.w * dt;
    C2.r = damp(C2.r, RING[C2.kind], bloom ? 4 : 0.85, dt);
    const { x, y, z } = ringAt(C2, 0, 0, tmp), nx = ringAt(C2, -0.05, 0, new V36());
    const k2 = 1 - Math.exp(-dt * mix(1.6, 14, smooth(0, 2.4, bloom ? 9 : G.t)));
    K.x += (x - K.x) * k2;
    K.y += (y - K.y) * k2;
    K.z += (z - K.z) * k2;
    G.vx = 0;
    G.e = 0.35;
    const want = Math.atan2(nx.y - y, nx.x - x) - PI / 2;
    let d = (want - kite.roll) % TAU;
    if (d > PI) d -= TAU;
    if (d < -PI) d += TAU;
    kite.roll += d * (1 - Math.exp(-dt * mix(0.8, 7, smooth(0, 2.2, bloom ? 9 : G.t))));
    kite.pitch = damp(kite.pitch, -0.08, 3, dt);
    kite.yaw = damp(kite.yaw, 0, 3, dt);
    kite.spin = 0;
    for (const t of [G.kt, G.kt2]) {
      if (t) t.aTo = shows.hide ? 0 : 1;
      lines.push(t, K.x - (nx.x - x) * 2.2, K.y - (nx.y - y) * 2.2, K.z - 0.7, dt);
    }
    if (Math.random() < dt * 22) fx.spark(K, 1, 0.7, 0.7, [1.9, 1.3, 0.6], 1.3);
    if (Math.random() < dt * 5) {
      const f = flock.flying;
      const b = f[Math.random() * f.length | 0];
      if (b) {
        fx.spark(b.p, 2, 0.8, 0.6, b.line.map((v) => v * 1.6), 1.2);
      }
    }
    if (Math.random() < dt * 0.7) {
      const f = flock.flying, b = f[Math.random() * f.length | 0];
      if (b) env.chirp(b, 0.4);
    }
    if (!bloom && C2.turn > 3.1 * TAU && G.t > 14) {
      G.stage = "bloom";
      G.t = 0;
      G.b1 = G.b2 = false;
      shows.boom = 1;
      shows.bloom(0);
      sound.whoosh(0.05);
    }
    if (bloom) {
      if (!G.b2 && G.t > 4.3) {
        G.b2 = true;
        shows.bloom(1);
        if (!C2.kind) for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU + 0.5;
          bloomAt(new V36(C2.p.x + Math.cos(a) * 5, C2.p.y + Math.sin(a) * 5, C2.p.z + 1));
        }
        flock.flying.forEach((b) => {
          b.spin = TAU;
          b.happy = 1;
        });
      }
      if (!G.b1 && G.t > 1.7) {
        G.b1 = true;
        sound.finale();
        G.flash = 1;
        if (!C2.kind) for (let i = 0; i < 10; i++) {
          const a = i / 10 * TAU;
          bloomAt(new V36(C2.p.x + Math.cos(a) * 8.6, C2.p.y + Math.sin(a) * 8.6, C2.p.z + 1));
        }
        fx.drift(C2.p, 60, 9, 0.55, [[1.05, 1, 0.95], [1.1, 0.8, 0.7], [1.1, 0.95, 0.6]], 4, 6);
        flock.flying.forEach((b) => {
          b.spin = TAU;
          b.happy = 1;
        });
        friends.forEach((f) => f.cheer());
      }
      if (G.t > 8) startDown();
    }
  }
  function startDown() {
    shows.end();
    G.stage = "down";
    G.t = 0;
    lines.end(G.kt);
    lines.end(G.kt2);
    for (const b of flock.birds) if (b.state === "circle") {
      flock.set(b, "flock");
      if (b.trail) {
        lines.end(b.trail);
        b.trail = null;
      }
    }
    let r = kite.roll % TAU;
    if (r > PI) r -= TAU;
    if (r < -PI) r += TAU;
    kite.roll = r;
    G.h0 = 90;
    G.homed = false;
    sound.mode = "down";
    target.x = 0;
    G.vx = 0;
    G.h = 90;
  }
  function downUpdate(dt) {
    G.t += dt;
    const T = 18.5, u = sat(G.t / T), K = kite.p, lim = Math.min(6.6, halfW() - 1.3);
    G.h = mix(90, START, u < 0.5 ? 2 * u * u * 0.9 + u * 0.1 : 1 - (2 * (1 - u) * (1 - u) * 0.9 + (1 - u) * 0.1));
    if (ptr.down && ptr.drag) target.x = clamp(onPlane(ptr.x, ptr.y, K.z).x, -lim, lim);
    else target.x = damp(target.x, Math.sin(G.time * 0.8) * 2.4, 1, dt);
    const bl = smooth(0, 2.6, G.t);
    G.vx += ((target.x - K.x) * 14 - G.vx * 6.4) * dt * bl;
    K.x += G.vx * dt;
    K.y = damp(K.y, G.h, mix(1.4, 12, bl), dt);
    K.z = damp(K.z, zAt(G.h), mix(1.4, 10, bl), dt);
    G.e = damp(G.e, 0.25, 2, dt);
    pose(dt, clamp(-G.vx * 0.085, -0.7, 0.7));
    while (G.step > 0 && G.h < H[G.step - 1] + 1.5 && G.t > 1) {
      G.step--;
      flags.f[G.step].on = 0;
      sound.pluck(G.step - 3);
      G.reel = -1;
    }
    if (!G.homed && G.h < 27) {
      G.homed = true;
      flock.home();
    }
    if (u >= 1) nextCycle();
  }
  function nextCycle() {
    G.stage = "fly";
    G.t = 0;
    G.cycle++;
    G.step = 0;
    G.h = START;
    G.done = 0;
    G.idle = 0;
    sound.mode = "ground";
    flags.f.forEach((f) => {
      f.on = 0;
    });
    queue.length = 0;
    flock.reset();
    hideouts();
    zoo();
    friends.forEach((f) => f.cheer(1));
    const k2 = new Kite(scene, shared, kite.i, 0.56), s = (G.cycle - 1) % 4, q = land.posts[[2, 7, 4, 9][s]];
    k2.home = new V36(q[0], q[1] + 1.1, q[2]);
    k2.lift = [3.5, 3.9, 5.1, 2.9][s];
    k2.ln = new Line(scene, G.soft, 14);
    if (family[s]) {
      family[s].remove();
      scene.remove(family[s].ln.mesh);
      family[s].ln.mesh.geometry.dispose();
    }
    family[s] = k2;
    k2.p.copy(k2.home).add(new V36(0, k2.lift, 1.6));
    fx.puff(k2.p, 8, 1.6, 0.8);
    fx.spark(k2.p, 10, 2, 0.4);
    kite.set(kite.i + 1);
    fx.puff(kite.p, 14, 2.6, 1.3);
    fx.spark(kite.p, 20, 3.2, 0.5);
    sound.pop(3);
    sound.spark(3);
  }
  function hintUpdate(dt) {
    G.idle += dt;
    G.demo = null;
    let on = 0;
    const first = G.cycle === 0 && G.step < 2, u = G.ht = (G.ht || 0) + dt, K = kite.p;
    const show = (v, s2) => {
      on = s2;
      if (glove.scale.x < 0.03) hand.copy(v);
      hand.lerp(v, 1 - Math.exp(-dt * 11));
    };
    if (G.stage === "fly" && G.step < MAX && (G.idle > (first ? 2.2 : 7) && !ptr.down || G.tt > 4)) {
      const q = project(K), s2 = 118 * U2() / q.ppu;
      if (G.taut) {
        const c = u % 1.5, d = c < 0.5 ? ease(c / 0.5) : c < 0.62 ? 1 : 1 - ease((c - 0.62) / 0.6);
        const qb = project(budP), sb = 118 * U2() / qb.ppu;
        show(new V36(budP.x + 0.16 * sb, budP.y - (0.98 - 0.3 * d) * sb, budP.z + 0.5), sb);
        if (c < dt * 1.01 + 0.5 && c >= 0.5 && !G.tk) {
          G.tk = 1;
          fx.ring(budP, 2, [1.5, 1.4, 1.1]);
          G.taps = (G.taps || 0) + 1;
          if (first && G.taps >= 3) {
            G.taps = 0;
            extend();
            G.idle = 1;
          }
        }
        if (c > 0.7) G.tk = 0;
      } else {
        const x = Math.sin(u * 1.9) * 3.4;
        if (first) G.demo = { x };
        show(new V36(first ? x + 0.25 : K.x + Math.sin(u * 2) * 2.4, K.y - 1.35 * s2, K.z + 0.9), s2);
        G.taps = 0;
      }
    } else if (G.stage === "circle" && G.t > 5 && G.idle > 6 && G.idle < 13) {
      const j = Math.floor(u / 1.9) * 2.4, p = new V36(C2.p.x + Math.cos(j) * 4.5, C2.p.y - 1 + Math.sin(j) * 3.4, C2.p.z + 3), s2 = 118 * U2() / project(p).ppu, c = u % 1.9;
      show(p, s2);
      p.y += 0.9 * s2;
      if (c < 0.5) G.tk = 0;
      else if (!G.tk) {
        G.tk = 1;
        shows.tap(p, { ...project(p), u: U2() });
      }
      glove.userData.dip = c > 0.35 && c < 0.75 ? 1 : 0;
    } else G.taps = 0;
    const s = damp(glove.scale.x, on, 9, dt);
    glove.scale.setScalar(s);
    glove.visible = s > 0.02;
    glove.position.copy(hand);
    glove.rotation.set(-0.12, -0.2, 0.16 + Math.sin(u * 1.9 + 0.4) * 0.06);
  }
  function budUpdate(dt) {
    const L = line.len;
    let t = 0.42;
    if (G.h > 7) {
      for (let i = 4; i < 60; i++) {
        const q2 = i / 60;
        if (project(line.at(q2)).y > HH * 0.75) {
          t = q2;
          break;
        }
      }
      t = clamp(t, 0.06, 0.7);
    }
    budT = damp(budT, t, 5, dt);
    line.at(budT, budP);
    const q = project(budP), on = G.stage === "fly" && G.step < MAX, ok = gapOK(), base = 33 * U2() / q.ppu / 0.36, pul = G.taut ? 1.16 + 0.16 * Math.sin(G.time * 6) : ok ? 0.86 : 0.5;
    budS = damp(budS, on ? pul : 0, 7, dt);
    yarn.visible = budS > 0.02;
    yarn.position.copy(budP);
    yarn.scale.setScalar(base * Math.max(0, budS));
    yarn.rotation.set(G.time * 0.7, G.time * (G.taut ? 2.2 : 0.6), 0);
    const c = RAIN[Math.min(G.step, MAX - 1)];
    yarn.material.color.setRGB(...c);
    if (G.taut) {
      G.rt = (G.rt || 0) + dt;
      if (G.rt > 0.85) {
        G.rt = 0;
        fx.ring(budP, 3.2 * base * 0.5, c.map((v) => v * 1.5 + 0.2), 0.8);
      }
    }
    void L;
  }
  var cam = { x: 0, y: 3, z: 22, p: 0, r: 0, dist: 14, k: 0 };
  function cameraUpdate(dt, snap) {
    const K = kite.p, k2 = snap ? 1e3 : 1;
    let T;
    if (G.stage === "circle" || G.stage === "bloom") {
      const d = 29 * Math.max(1, 1.3 / camera.aspect * 0.9);
      T = { x: 0, y: C2.p.y - d * Math.tan(7.2 * D2R), z: C2.p.z + d, p: 3.2 * D2R, s: 1 };
    } else {
      const h = G.h, p = (mix(3, -9, smooth(5, 30, h)) + 5 * smooth(58, 74, h)) * D2R, d = 14 + 3.4 * sat(flock.flying.length / 18);
      T = { x: K.x * 0.34, y: h - d * Math.tan(p + 3.6 * D2R), z: zAt(h) + d, p, s: G.stage === "down" && G.t < 3 ? 1.2 : 5 };
      T.y = Math.max(T.y, 2.6);
    }
    cam.s = damp(cam.s ?? T.s, T.s, 1.2 * k2, dt);
    cam.x = damp(cam.x, T.x, 2.4 * k2, dt);
    cam.y = damp(cam.y, T.y, cam.s * k2, dt);
    cam.z = damp(cam.z, T.z, cam.s * k2, dt);
    cam.p = damp(cam.p, T.p, 1.4 * k2, dt);
    cam.r = damp(cam.r, clamp((G.vx || 0) * 45e-4, -0.03, 0.03), 2, dt);
    camera.position.set(cam.x, cam.y + Math.sin(G.time * 0.6) * 0.05, cam.z);
    camera.rotation.set(cam.p, 0, cam.r, "YXZ");
    camera.updateMatrixWorld();
  }
  function tick(dt) {
    G.time += dt;
    const h = G.h;
    switch (G.stage) {
      case "fly":
        flyUpdate(dt);
        break;
      case "circle":
      case "bloom":
        circleUpdate(dt);
        break;
      case "down":
        downUpdate(dt);
        break;
    }
    const alt = sat((h - START) / (90 - START));
    G.wind = damp(G.wind, 0.28 + 0.72 * Math.pow(alt, 0.8), 1.5, dt);
    shared.uWind.value = sat(0.34 + 0.2 * noise3(G.time * 0.35, 0, 0) + G.wind * 0.34 + G.e * 0.22);
    const down = G.stage === "down";
    let day = h < 42 ? 0 : h < 63 ? smooth(42, 63, h) : 1 + smooth(63, 88, h);
    if (G.stage === "circle") day = 2 + 0.12 * sat(G.t / 25);
    if (G.stage === "circle") day += DUSK[C2.kind] * smooth(2, 11, G.t);
    if (G.stage === "bloom") day = 2.12 + DUSK[C2.kind] + 0.2 * sat(G.t / 6);
    if (down) day = h > 53 ? 2.32 + 0.5 * smooth(88, 58, h) : 0;
    sky.day = down && Math.abs(sky.day - day) > 0.8 ? day : damp(sky.day, day, down ? 4 : 2.2, dt);
    sky.veil = down ? smooth(68, 57, h) * smooth(41, 49, h) : 0;
    shared.uRain.value = damp(shared.uRain.value, G.stage === "fly" && h > 33 && h < 62 ? 0.95 : 0, 0.8, dt);
    sky.update(dt);
    cameraUpdate(dt);
    kite.update(dt, shared.uWind.value, h < 16 ? height : null);
    const f0 = friends[0], hx = f0.p.x, hy = f0.p.y + f0.size * 0.44, hz2 = f0.p.z + f0.size * 0.44;
    reel.position.set(hx, hy, hz2);
    G.reel = damp(G.reel || 0, 0, 2, dt);
    G.ra = (G.ra || 0) + (G.reel * 26 + G.up * 0.6) * dt;
    reel.rotation.set(G.ra, 0, PI / 2);
    const a = kite.anchor(), L = a.distanceTo(reel.position), sl = G.stage === "fly" ? sat((H[G.step] - G.h) / 9) : 0.5;
    G.sag = damp(G.sag ?? 0.1, L * (0.035 + 0.05 * sl), 3, dt);
    line.update(dt, camera.position, a, tmp.copy(reel.position).add(new V36(0, 0.16, 0)), G.sag, px);
    budUpdate(dt);
    flags.update(dt, line, shared.uWind.value);
    flock.update(dt, G.wind, G);
    if (G.stage === "fly" && G.happy > 0) G.happy -= dt;
    if (camera.position.y < 48) {
      const look2 = G.h < 46 ? kite.p : tmp.set(0, 40, 40);
      for (const f of friends) {
        f.mesh.visible = true;
        f.update(dt, look2, shared.uWind.value);
      }
    } else for (const f of friends) f.mesh.visible = false;
    for (const b of balloons) b.update(dt, kite.p, shared.uWind.value);
    family.forEach((k2, i) => {
      const v = camera.position.y < 40;
      k2.g.visible = k2.tail.mesh.visible = k2.ln.mesh.visible = v;
      if (!v) return;
      const t = G.time * 0.8 + i * 2;
      k2.p.set(k2.home.x + Math.sin(t) * 0.5 + 0.7, k2.home.y + k2.lift + Math.sin(t * 1.7) * 0.22, k2.home.z + 1.6);
      k2.roll = Math.cos(t) * -0.16;
      k2.pitch = -0.2;
      k2.update(dt, shared.uWind.value, height);
      k2.ln.update(dt, camera.position, k2.anchor(), k2.home, 0.16, px);
    });
    land.update(dt, camera.position.y, shared.uWind.value);
    cloudsUpdate(dt);
    windUpdate(dt);
    hintUpdate(dt);
    shows.update(dt);
    fx.update(dt, [2.4 * G.wind + 0.8, 0, 2.2 * G.wind + 0.8]);
    lines.update(dt);
    sound.alt = alt;
    sound.birds = flock.count;
    sound.update(dt);
    sound.wind(G.wind, G.stage === "circle" ? 0.2 + C2.push * 0.3 : G.e, dt);
  }
  function cloudsUpdate(dt) {
    const y = camera.position.y;
    for (const c of far.items) {
      c.x += c.v * dt;
      if (c.x > 400) c.x = -400;
    }
    far.flush();
    sea.u.uAll.value = smooth(50, 64, y);
    mist.material.uniforms.uA.value = smooth(53, 65, y);
    mist.visible = y > 53;
    if (sea.u.uAll.value > 3e-3) {
      for (const c of sea.items) {
        c.x += c.v * dt;
      }
    }
    sea.flush();
    for (const c of midC) {
      c.x += c.v * dt * 0.5;
      if (c.x > 52) c.x = -52;
      c.jig = Math.max(0, (c.jig || 0) - dt * 1.1);
      const j = Math.sin(c.jig * 19) * c.jig * 0.16;
      c.sx = 1 + j;
      c.sy = 1 - j;
      c.a = Math.abs(c.y - y) < 46 ? 1 : 0;
    }
    mid.flush();
    for (const c of nearC) {
      if (c.gone) {
        c.gone += dt;
        c.a = Math.max(0, 1 - c.gone * 2.6);
        c.sx = 1 + c.gone * 1.4;
        c.sy = 1 + c.gone;
      } else {
        const s = Math.sin(G.time * 1.6 + c.y) * 0.03 + (c.bird ? Math.sin(G.time * 11) * 0.025 * (Math.sin(G.time * 1.9 + c.y) > 0.2) : 0);
        c.sx = 1 + s;
        c.sy = 1 - s;
        c.x = c.x0 + Math.sin(G.time * 0.5 + c.y) * 0.3;
      }
    }
    near.flush();
    eyesUpdate(dt);
  }
  function windUpdate(dt) {
    if (Math.random() < dt * (0.5 + G.wind * 1.5 + G.e * 2) && winds.length < 9) windLine(new V36(camera.position.x + (Math.random() - 0.75) * 17, G.h + (Math.random() - 0.35) * 9, kite.p.z - 7 - Math.random() * 5));
    for (let i = winds.length - 1; i >= 0; i--) {
      const w = winds[i];
      w.life += dt;
      const u = w.life / w.max, lo = (u - w.loop) / 0.24, a = lo > 0 && lo < 1 ? lo * TAU : 0;
      let vx = Math.cos(a), vy = Math.sin(a) + Math.sin(w.life * 3 + w.s) * 0.22 * (a ? 0 : 1);
      w.p.x += vx * w.sp * dt * (a ? 0.8 : 1);
      w.p.y += vy * w.sp * dt * 0.8;
      w.p.z += w.sp * 0.3 * dt;
      lines.push(w.t, w.p.x, w.p.y, w.p.z, dt);
      if (u > 1) {
        lines.end(w.t);
        winds.splice(i, 1);
      }
    }
    const y = camera.position.y;
    if (y < 34 && Math.random() < dt * (2.5 + G.e * 7)) fx.add(camera.position.x - 9 + Math.random() * 11, y + 4 - Math.random() * 6, camera.position.z - 7 - Math.random() * 9, 2 + Math.random() * 2, -0.3, 1.5, 0.13 + Math.random() * 0.1, 5, PETALS[Math.random() * 3 | 0], 1, 2, -0.35, 0.5);
    if (y > 60 && Math.random() < dt * 4) fx.add(camera.position.x - 10 + Math.random() * 20, y + 5 - Math.random() * 9, camera.position.z - 9 - Math.random() * 12, 0.6, 0.1, 0.5, 0.3, 3.5, [1.7, 1.2, 0.7], 0.7, 1, 0.05, 0.4);
    if (y > 66 && Math.random() < dt * 0.8 && flock.flying.length) {
      const b = flock.flying[Math.random() * flock.flying.length | 0];
      fx.add(b.p.x, b.p.y, b.p.z, 0, -0.4, 0.5, 0.34, 4, [1, 0.98, 0.96], 1, 4, -0.5, 1.4);
    }
  }
  var shadowTick = 0;
  function draw() {
    const y = camera.position.y, h = G.h;
    renderer.info.reset();
    if (y < 60) {
      sky.shadow(0, -h * 0.12, 3 - h * 1.25, 17 + h * 1.35);
      renderer.shadowMap.needsUpdate = shadowTick++ % 2 === 0;
    }
    G.flash = Math.max(0, (G.flash || 0) * 0.965 - 2e-3);
    post.render(scene, camera, { exposure: sky.exposure * (1 + G.flash * 0.25), focus: camera.position.distanceTo(kite.p), range: mix(15, 60, smooth(8, 40, h)), night: 0.3, bloom: sky.bloom + G.flash * 0.12, time: G.time % 7 });
  }
  var last = 0;
  var slow = 0;
  var frames = 0;
  var auto = true;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!auto || document.hidden) {
      last = now;
      return;
    }
    const raw = (now - last) / 1e3;
    last = now;
    const dt = clamp(raw, 1e-3, 0.05);
    if (G.time > 2) {
      frames++;
      slow += Math.min(raw, 0.1);
      if (frames >= 45 || slow > 1.6) {
        const a = slow / frames;
        if (a > 0.0235 && quality > 0.5) {
          quality = Math.max(0.5, quality * 0.86);
          resize();
        }
        frames = 0;
        slow = 0;
      }
    }
    tick(dt);
    draw();
  }
  async function boot() {
    const el = document.getElementById("load"), gap = () => new Promise((r) => setTimeout(r, 0));
    let n = 0;
    const step = async (k2 = 1) => {
      n += k2;
      el.style.setProperty("--p", Math.min(1, n / 18));
      await gap();
    }, go = async (f) => {
      f();
      await step();
    };
    resize();
    const mat = softMat(shared), soft = mat;
    await go(() => land.plan());
    await go(() => land.paint());
    await go(() => land.terrain());
    await go(() => land.props());
    await go(() => land.meadow());
    await go(() => land.hilltop());
    const atlas = new CloudAtlas(renderer);
    await atlas.load(step);
    await go(() => {
      skyscape(atlas);
      mistFloor();
      hideouts();
    });
    env.perches = land.perches;
    env.lawn = [[-5.6, 3.2], [5.6, 3.6], [-7.2, 1.2], [7.8, 1.6], [4.4, 5.4], [-4.2, 5.6]].map(([x, z]) => new V36(x, height(x, z), z));
    await go(() => {
      flock = new Flock(scene, shared, env);
    });
    shared.fur = animalMaterial(shared);
    for (const c of CAST) await go(() => {
      const f = new Friend(c, shared.fur, height(c.x, c.z));
      scene.add(f.mesh);
      friends.push(f);
    });
    await go(() => {
      const L = (h, c = 0.16, l = 0.72) => lch(l, c, h);
      balloons = [new Balloon(scene, shared, soft, [L(28, 0.18, 0.66), L(88, 0.16, 0.87), lch(0.97, 0.02, 90)], { sp: "bear", v: 1 }, new V36(-11.5, 23, zAt(23) - 21)), new Balloon(scene, shared, soft, [L(245, 0.14, 0.68), L(195, 0.1, 0.82), lch(0.97, 0.02, 90)], { sp: "mouse", v: 0 }, new V36(13, 51, zAt(51) - 24)), new Balloon(scene, shared, soft, [L(350, 0.14, 0.74), L(60, 0.15, 0.8), L(320, 0.13, 0.7)], { sp: "rabbit", v: 1 }, new V36(-12.5, 76, zAt(76) - 24))];
    });
    kite = new Kite(scene, shared, 0);
    kite.p.set(2, START, zAt(START));
    target.x = 2;
    line = new Line(scene, softMat(shared));
    G.soft = soft;
    flags = new Flags(scene, shared);
    yarn = new THREE16.Mesh(yarnGeo(), softMat(shared, { rim: 2 }));
    for (const m of [line.mesh, flags.m, yarn]) {
      m.material.transparent = true;
      m.renderOrder = 4;
    }
    reel = new THREE16.Mesh(reelGeo(), soft);
    reel.scale.setScalar(0.85);
    reel.castShadow = true;
    glove = gloveMesh(shared);
    scene.add(yarn, reel, glove);
    eyes = new THREE16.InstancedMesh(blinkGeo(), softMat(shared, { rim: 0.5 }), 16);
    eyes.material.transparent = true;
    eyes.renderOrder = 3.5;
    eyes.frustumCulled = false;
    scene.add(eyes);
    await gap();
    shows = new Shows(scene, { shared, fx, lines, sound, C: C2, G, bloomAt, proj: project, kite: () => kite, flock: () => flock, chirp: env.chirp });
    await gap();
    G.stage = "fly";
    for (let i = 0; i < DESIGNS.length; i++) {
      kite.set(i);
      kite.update(1 / 60, 0.3);
    }
    kite.set(0);
    cameraUpdate(1, true);
    for (let i = 0; i < 20; i++) tick(1 / 60);
    const all = [];
    scene.traverse((o) => {
      if (o.isMesh || o.isPoints) {
        all.push([o, o.visible]);
        o.visible = true;
      }
    });
    sea.u.uAll.value = 0.01;
    draw();
    all.forEach(([o, v]) => {
      o.visible = v;
    });
    await gap();
    draw();
    el.style.setProperty("--p", 1);
    G.idle = 0;
    el.classList.add("done");
    setTimeout(() => el.remove(), 900);
    last = performance.now();
    requestAnimationFrame(loop);
  }
  addEventListener("resize", () => {
    if (G.stage !== "load") resize();
  });
  window.__game = {
    state: () => ({ stage: G.stage, step: G.step, h: +G.h.toFixed(2), taut: G.taut, wind: +G.wind.toFixed(2), birds: flock ? flock.count : 0, total: TOTAL, states: flock ? flock.birds.reduce((o, b) => (o[b.state] = (o[b.state] || 0) + 1, o), {}) : {}, kite: kite ? kite.p.toArray().map((v) => +v.toFixed(2)) : null, design: kite?.i, flags: flags ? flags.f.filter((f) => f.on).length : 0, family: family.filter(Boolean).length, cycle: G.cycle, day: +sky.day.toFixed(2), veil: sky.veil, turn: C2.turn / TAU, time: G.time, idle: G.idle, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, quality }),
    step: (dt, n = 1, d = true) => {
      for (let i = 0; i < n; i++) tick(dt);
      if (d) draw();
    },
    manual: (v) => {
      auto = !v;
      last = performance.now();
    },
    at: (x, y, z) => project(new V36(x, y, z)),
    bud: () => ({ ...project(budP), s: budS }),
    kitePos: () => project(kite.p),
    bird: (i) => project(flock.birds[i].at || flock.birds[i].p),
    lineAt: (t) => project(line.at(t)),
    G,
    C: C2,
    sound,
    land,
    sky,
    camera,
    cam,
    H,
    get flock() {
      return flock;
    },
    get friends() {
      return friends;
    },
    get balloons() {
      return balloons;
    },
    get kite() {
      return kite;
    },
    get shows() {
      return shows;
    },
    zoo,
    get clouds() {
      return { near: nearC, mid: midC, sea: sea.items.length };
    },
    post,
    renderer,
    scene,
    lines,
    fx
  };
  boot();
})();
