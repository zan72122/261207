(() => {
  // <define:SIZES>
  var define_SIZES_default = { princess: 893450, tex: 1958446 };

  // src/gl.js
  var gl = null;
  function initGL(canvas) {
    gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) throw new Error("WebGL2 が使えません");
    return gl;
  }
  var progs = [];
  var sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  var Program = class {
    constructor(name, vs, fs, { block = "Globals" } = {}) {
      this.name = name;
      const H = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler3D;\n";
      this.vs = sh(gl.VERTEX_SHADER, H + "#define VS\n" + vs);
      this.fs = sh(gl.FRAGMENT_SHADER, H + fs);
      const p = this.p = gl.createProgram();
      gl.attachShader(p, this.vs);
      gl.attachShader(p, this.fs);
      gl.linkProgram(p);
      this.block = block;
      this.u = null;
      progs.push(this);
    }
    finish() {
      if (this.u) return this;
      const p = this.p;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const l = [this.vs, this.fs].map((s) => gl.getShaderInfoLog(s) || "").join("\n") + (gl.getProgramInfoLog(p) || "");
        throw new Error(`シェーダ ${this.name}: ${l}`);
      }
      this.u = {};
      this.tex = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      gl.useProgram(p);
      let t = 0;
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ""), l = gl.getUniformLocation(p, a.name);
        if (!l) continue;
        this.u[nm] = l;
        if ([gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.INT_SAMPLER_2D].includes(a.type)) {
          gl.uniform1i(l, t);
          this.tex[nm] = t++;
        }
      }
      const b = gl.getUniformBlockIndex(p, this.block);
      if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0);
      return this;
    }
    use(tex) {
      this.finish();
      gl.useProgram(this.p);
      if (tex) for (const k in this.tex) {
        const x = tex[k];
        if (x) {
          gl.activeTexture(gl.TEXTURE0 + this.tex[k]);
          gl.bindTexture(x.target || gl.TEXTURE_2D, x.t || x);
        }
      }
      return this.u;
    }
  };
  var finishAll = () => {
    for (const p of progs) p.finish();
  };
  function buf(data, target = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) {
    if (target === gl.ELEMENT_ARRAY_BUFFER) gl.bindVertexArray(null);
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, usage);
    return b;
  }
  function vao(attrs, index) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    for (const a of attrs) attr(a);
    if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    gl.bindVertexArray(null);
    return v;
  }
  function attr(a) {
    gl.bindBuffer(gl.ARRAY_BUFFER, a.buf);
    gl.enableVertexAttribArray(a.loc);
    if (a.int) gl.vertexAttribIPointer(a.loc, a.size, a.type || gl.UNSIGNED_BYTE, a.stride || 0, a.off || 0);
    else gl.vertexAttribPointer(a.loc, a.size, a.type || gl.FLOAT, !!a.norm, a.stride || 0, a.off || 0);
    if (a.div) gl.vertexAttribDivisor(a.loc, a.div);
  }
  function tex2D({ w, h, ifmt, fmt, type, data = null, min, mag, wrap: wrap2, mips = false, aniso = 0, compare = false }) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
    min = min || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap2 || gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap2 || gl.CLAMP_TO_EDGE);
    if (compare) {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    }
    if (mips && data) gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) {
      const e = gl.getExtension("EXT_texture_filter_anisotropic");
      if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    return { t, w, h, target: gl.TEXTURE_2D };
  }
  function depthTarget(n, m = n) {
    const tx = tex2D({ w: n, h: m, ifmt: gl.DEPTH_COMPONENT24, fmt: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT, compare: true });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx.t, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb: f, tex: tx, n, m };
  }
  function colorTarget(w, h, { mips = false, ifmt, fmt, type } = {}) {
    const tx = tex2D({ w, h, ifmt: ifmt || gl.RGBA8, fmt: fmt || gl.RGBA, type: type || gl.UNSIGNED_BYTE });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx.t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb: f, tex: tx, w, h, free() {
      gl.deleteTexture(tx.t);
      gl.deleteFramebuffer(f);
    } };
  }
  function openPack(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (dv.getUint32(0, true) !== 827340098) throw new Error("資材の形式が違います");
    const n = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + n))), body = u8.slice(8 + n);
    return { meta, body };
  }
  var TY = { Uint8Array, Uint16Array, Uint32Array, Int16Array, Int8Array, Float32Array };
  var view = (P2, d) => new TY[d.t](P2.body.buffer, d.o, d.n);

  // src/base/oklch.js
  function oklabToLinear(L, a, b) {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  function oklch(L, C, H) {
    const h = H * Math.PI / 180;
    let c = C, rgb;
    for (let i = 0; i < 24; i++) {
      rgb = oklabToLinear(L, c * Math.cos(h), c * Math.sin(h));
      if (Math.min(...rgb) >= -5e-4 && Math.max(...rgb) <= 1.0005) break;
      c *= 0.94;
    }
    return rgb.map((v) => Math.min(1, Math.max(0, v)));
  }
  var mixLch = (a, b, t) => {
    let dh = (b[2] - a[2] + 540) % 360 - 180;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + dh * t];
  };

  // src/glsl.js
  var NRIP = 16;
  var NDL = 6;
  var NBLOB = 12;
  var f3 = (c) => `vec3(${c.map((v) => v.toFixed(5)).join(",")})`;
  var col = (l, c, h) => f3(oklch(l, c, h));
  var GLOBALS = `
layout(std140) uniform Globals {
  mat4 VP; mat4 iVP; mat4 SS; mat4 SD; // 影：SS=動かない物（1枚を使い回す） SD=姫のまわり
  vec4 eye;    // xyz, 時刻(秒)
  vec4 KD;     // 主な光（日か月）の向き xyz, 影の濃さ
  vec4 KC;     // 主な光の色 rgb, 月らしさ 0..1
  vec4 AU,AT,AA,AG; // まわりの光：上, 日の側, 反対側, 地面からの照り返し。w：灯り, 夜, 星, 予備
  vec4 HZ;     // 空気：濃さ, 高さの減り, 日の側のにじみ, 手前の余白
  vec4 wind;   // 風下 x,z, 風速, 突風
  vec4 misc;   // 1画素の角度, 露光, 灯りの輪(m), 夜 0..1
  vec4 pool;   // 水面の高さ, 満ち 0..1, 映り込み有無, 切り取り(1=水面より上だけ)
  vec4 blm;    // 開花の輪：中心 x,z, 開く半径, 閉じる半径
  vec4 blm2;   // 花の世代, 砂のきらめき, 月の道, 緑
  vec4 prn;    // 姫の足もと xyz, 影の素子
  vec4 shp;    // 影1画素 m（SS x, SS y, SD）, 縦解像度
  vec4 rip[${NRIP}];  // 波紋：x,z,始まり,強さ
  vec4 dl[${NDL * 2}];   // 動く灯り：位置+半径, 色
  vec4 blob[${NBLOB}]; // 接地の影：xyz, 半径
};`;
  var COMMON = GLOBALS + `
const float PI=3.14159265,TAU=6.2831853;
uniform sampler2D noiseT,skyT;
#define sat(x) clamp(x,0.0,1.0)
vec4 tn(vec2 p){return textureLod(noiseT,p/64.0,0.0);}
vec4 tnm(vec2 p){return texture(noiseT,p/64.0);}
vec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float u01(uint h){return float(h>>8u)/16777216.0;}
vec4 hash4(uint a){uint x=pcg(a),y=pcg(x),z=pcg(y),w=pcg(z);return vec4(u01(x),u01(y),u01(z),u01(w));}
uint cell(ivec2 c){return uint(c.x+32768)*7919u^uint(c.y+32768)*104729u;}
vec3 octDec(vec2 f){vec3 n=vec3(f,1.0-abs(f.x)-abs(f.y));if(n.z<0.0){vec2 t=(1.0-abs(n.yx))*vec2(n.x>=0.0?1.0:-1.0,n.y>=0.0?1.0:-1.0);n.xy=t;}return normalize(n);}
vec3 toLin(vec3 c){return c*(c*(c*0.305306011+0.682171111)+0.012522878);}
float gust(vec2 p){vec2 q=p-wind.xy*eye.w*3.0;float a=tn(q/11.0).x,b=tn(q/4.3+9.0).y;return clamp((a*0.68+b*0.32-0.30)*2.3,0.0,1.5)*wind.w;}
// 開花の輪：中心からの距離で順に開き、閉じる輪が後から追う。j は花ごとのずれ
float bloomAt(vec2 p,float j){float d=distance(p,blm.xy)+j*2.2;return smoothstep(0.0,3.2,blm.z-d)*(1.0-smoothstep(0.0,5.0,blm.w-d));}
// 灯りがともる輪
float lampAt(vec2 p){return AU.w*smoothstep(0.0,5.0,misc.z-distance(p,vec2(8.0,-4.0)));}
`;
  var LIGHTING = `
uniform sampler2DShadow ssT,sdT;
vec3 skyCol(vec3 d){float x=sqrt(abs(d.y));vec2 k=normalize(KD.xz);float c=smoothstep(-0.35,1.0,dot(vec3(d.x,abs(d.y),d.z),normalize(vec3(k.x,0.18,k.y))));return texture(skyT,vec2(x*0.984+0.008,c*0.5+0.25)).rgb;}
vec3 ambient(vec3 n,float ao){vec2 k=normalize(KD.xz);float s=dot(n.xz,k)*0.5+0.5;vec3 side=mix(AA.rgb,AT.rgb,s*s*(3.0-2.0*s)),a=n.y>0.0?mix(side,AU.rgb,n.y*n.y):mix(side,AG.rgb,-n.y);a+=AG.rgb*(0.34-0.30*n.y);return a*mix(0.55*ao,ao,0.55+0.45*ao);}
float tap(sampler2DShadow t,vec2 uv,float z,vec2 o){return 0.25*(textureLod(t,vec3(uv+vec2(-o.x,-o.y*0.4),z),0.0)+textureLod(t,vec3(uv+vec2(o.x,-o.y*0.7),z),0.0)+textureLod(t,vec3(uv+vec2(-o.x*0.5,o.y),z),0.0)+textureLod(t,vec3(uv+vec2(o.x*0.7,o.y*0.6),z),0.0));}
float shStat(vec3 wp,vec3 n){vec3 a=(SS*vec4(wp+n*0.07,1.0)).xyz;float e=max(abs(a.x),abs(a.y));if(e>=0.995||a.z>=1.0)return 1.0;float s=tap(ssT,a.xy*0.5+0.5,a.z*0.5+0.5-0.0004,vec2(1.3/4096.0,1.3/2048.0));return mix(s,1.0,smoothstep(0.90,0.99,e));}
float shDyn(vec3 wp,vec3 n){vec3 a=(SD*vec4(wp+n*(0.006+0.8*shp.z),1.0)).xyz;if(max(abs(a.x),abs(a.y))<0.98&&abs(a.z)<1.0)return tap(sdT,a.xy*0.5+0.5,a.z*0.5+0.5-0.0006,vec2(1.3*prn.w));return 1.0;}
float shadowAt(vec3 wp,vec3 n){return mix(1.0,min(shStat(wp,n),shDyn(wp,n)),KD.w);}
float contact(vec3 p){float o=1.0;for(int i=0;i<${NBLOB};i++){vec4 b=blob[i];if(b.w<=0.0)continue;vec3 d=p-b.xyz;float q=length(vec3(d.x,d.y*1.6,d.z))/b.w;o*=1.0-0.55*exp(-q*q*2.2);}return o;}
// 触った灯り・花火のような、動く灯り
vec3 dynLight(vec3 p,vec3 n){vec3 r=vec3(0.0);for(int i=0;i<${NDL};i++){vec4 a=dl[i*2];if(a.w<=0.0)continue;vec3 d=a.xyz-p;float q=dot(d,d),f=sat(1.0-q/(a.w*a.w));if(f<=0.0)continue;r+=dl[i*2+1].rgb*f*f/(0.6+q)*(0.35+0.65*sat(dot(n,normalize(d))));}return r;}
const vec3 LAMPC=${col(0.8, 0.135, 66)};
float ggx(float nh,float r){float a=r*r,d=nh*nh*(a*a-1.0)+1.0;return a*a/(PI*d*d);}
// 空気遠近：遠いほど地平の空の色へ溶ける
vec3 haze(vec3 c,vec3 wp){vec3 v=wp-eye.xyz;float d=length(v);vec3 u=v/d;float f=1.0-exp(-max(0.0,d-HZ.w)*HZ.x*exp(-max(0.0,wp.y-10.0)*HZ.y));vec3 h=skyCol(normalize(vec3(u.x,0.012+0.10*sat(u.y),u.z)));return mix(c,h*HZ.z,f);}
vec3 lin2ok(vec3 c){vec3 q=pow(max(vec3(dot(c,vec3(0.4122214708,0.5363325363,0.0514459929)),dot(c,vec3(0.2119034982,0.6806995451,0.1073969566)),dot(c,vec3(0.0883024619,0.2817188376,0.6299787005))),1e-9),vec3(1.0/3.0));return vec3(dot(q,vec3(0.2104542553,0.7936177850,-0.0040720468)),dot(q,vec3(1.9779984951,-2.4285922050,0.4505937099)),dot(q,vec3(0.0259040371,0.7827717662,-0.8086757660)));}
vec3 ok2lin(vec3 c){float l=c.x+0.3963377774*c.y+0.2158037573*c.z,m=c.x-0.1055613458*c.y-0.0638541728*c.z,s=c.x-0.0894841775*c.y-1.2914855480*c.z;vec3 q=vec3(l*l*l,m*m*m,s*s*s);return vec3(dot(q,vec3(4.0767416621,-3.3077115913,0.2309699292)),dot(q,vec3(-1.2684380046,2.6097574011,-0.3413193965)),dot(q,vec3(-0.0041960863,-0.7034186147,1.7076147010)));}
// 階調：原版の仕上げ（肩のある明るさ・色相を守る・影だけ青紫へ寄せる）を画素ごとに
vec3 display(vec3 c){c=max(c*misc.y,1e-6);float Y=dot(c,vec3(0.2126,0.7152,0.0722)),T=Y*(1.0+Y/30.25)/(1.0+Y)*1.32;vec3 o=lin2ok(c*(T/Y));float L=0.5+(o.x-0.5)*1.06;L=L>0.71?0.71+0.245*(1.0-exp(-(L-0.71)/0.245)):L;L=0.03+max(L,0.0)*0.97;float k=1.06*clamp((1.02-L)/0.16,0.30,1.0),w=0.026*sat((0.66-L)/0.26)*sat((L-0.04)/0.12);o=vec3(L,o.y*k+w*0.14,o.z*k-w);vec3 r=clamp(ok2lin(o),0.0010,0.985);return mix(1.055*pow(r,vec3(1.0/2.4))-0.055,r*12.92,vec3(lessThanEqual(r,vec3(0.0031308))));}
vec3 fin(vec3 c,vec3 wp){return display(haze(c,wp));}
`;
  function noiseData(N2 = 512, period = 64) {
    const o = new Uint8Array(N2 * N2 * 4), h = (i, j, k) => {
      let x = Math.imul((i % period + period) % period, 374761393) ^ Math.imul((j % period + period) % period, 668265263) ^ Math.imul(k + 7, 1274126177);
      x = Math.imul(x ^ x >>> 13, 1274126177);
      return ((x ^ x >>> 16) >>> 0) / 4294967296;
    };
    const T = [0, 1, 2, 3].map((k) => {
      const t = new Float32Array(period * period);
      for (let j = 0; j < period; j++) for (let i = 0; i < period; i++) t[j * period + i] = h(i, j, k);
      return t;
    }), s = period / N2;
    for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) {
      const u = (x + 0.5) * s, v = (y + 0.5) * s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), i1 = (i + 1) % period, j1 = (j + 1) % period;
      for (let k = 0; k < 4; k++) {
        const t = T[k], p = t[j * period + i], q = t[j * period + i1], r = t[j1 * period + i], w = t[j1 * period + i1];
        o[(y * N2 + x) * 4 + k] = (p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b) * 255;
      }
    }
    return o;
  }

  // src/base/inflate.js
  function inflateRaw(s, size2) {
    let o = new Uint8Array(size2 || s.length * 4), op = 0, p = 0, bb = 0, bn = 0;
    const need = (n) => {
      while (bn < n) {
        bb |= s[p++] << bn;
        bn += 8;
      }
    }, bits = (n) => {
      need(n);
      const v = bb & (1 << n) - 1;
      bb >>>= n;
      bn -= n;
      return v;
    };
    const tree = (L) => {
      const c = new Uint16Array(16), of = new Uint16Array(16), y = new Uint16Array(L.length);
      for (const l of L) c[l]++;
      c[0] = 0;
      for (let i = 1; i < 16; i++) of[i] = of[i - 1] + c[i - 1];
      for (let i = 0; i < L.length; i++) if (L[i]) y[of[L[i]]++] = i;
      return { c, y };
    };
    const sym = (t) => {
      let code = 0, first = 0, idx = 0;
      for (let l = 1; l < 16; l++) {
        code |= bits(1);
        const n = t.c[l];
        if (code - n < first) return t.y[idx + (code - first)];
        idx += n;
        first = first + n << 1;
        code <<= 1;
      }
      throw new Error("資材が壊れています");
    };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    const room = (n) => {
      if (op + n > o.length) {
        const q = new Uint8Array(Math.max(o.length * 2, op + n));
        q.set(o);
        o = q;
      }
    };
    let last;
    do {
      last = bits(1);
      const ty = bits(2);
      if (ty === 0) {
        bb = bn = 0;
        const n = s[p] | s[p + 1] << 8;
        p += 4;
        room(n);
        o.set(s.subarray(p, p + n), op);
        op += n;
        p += n;
        continue;
      }
      let lt, dt;
      if (ty === 1) {
        const L = new Uint8Array(288).fill(8);
        L.fill(9, 144, 256);
        L.fill(7, 256, 280);
        lt = tree(L);
        dt = tree(new Uint8Array(30).fill(5));
      } else {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C = new Uint8Array(19);
        for (let i = 0; i < nc; i++) C[OR[i]] = bits(3);
        const ct = tree(C), L = new Uint8Array(nl + nd);
        for (let i = 0; i < nl + nd; ) {
          const y = sym(ct);
          if (y < 16) L[i++] = y;
          else {
            const v = y === 16 ? L[i - 1] : 0;
            let r = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7);
            while (r--) L[i++] = v;
          }
        }
        lt = tree(L.subarray(0, nl));
        dt = tree(L.subarray(nl));
      }
      for (; ; ) {
        const y = sym(lt);
        if (y < 256) {
          room(1);
          o[op++] = y;
        } else if (y === 256) break;
        else {
          const l = LB[y - 257] + bits(LE[y - 257]), e = sym(dt), d = DB[e] + bits(DE[e]);
          room(l);
          for (let i = 0; i < l; i++) {
            o[op] = o[op - d];
            op++;
          }
        }
      }
    } while (!last);
    return o.subarray(0, op);
  }

  // src/assets.js
  var st = { done: 0, total: 1, cb: null };
  var onProgress = (total, cb) => {
    st.total = Math.max(1, total);
    st.cb = cb;
  };
  var inflate = async (u) => {
    if (typeof DecompressionStream !== "undefined") {
      try {
        const r = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate")));
        return new Uint8Array(await r.arrayBuffer());
      } catch {
      }
    }
    return inflateRaw(u.subarray(2, u.length - 4));
  };
  async function fetchBytes(url, tries = 3) {
    for (let k = 0; ; k++) {
      let got = 0;
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(url + " " + r.status);
        if (!r.body || !r.body.getReader) {
          const b = new Uint8Array(await r.arrayBuffer());
          st.done += b.length;
          st.cb && st.cb(st.done / st.total);
          return b;
        }
        const rd = r.body.getReader(), c = [];
        for (; ; ) {
          const { done, value } = await rd.read();
          if (done) break;
          c.push(value);
          got += value.length;
          st.done += value.length;
          st.cb && st.cb(Math.min(1, st.done / st.total));
        }
        const o = new Uint8Array(got);
        let p = 0;
        for (const x of c) {
          o.set(x, p);
          p += x.length;
        }
        return o;
      } catch (e) {
        st.done -= got;
        if (k + 1 >= tries) throw e;
        await new Promise((f) => setTimeout(f, 400 * (k + 1)));
      }
    }
  }
  var loadPack = async (url) => openPack(await inflate(await fetchBytes(url)));

  // src/base/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t) => a + (b - a) * t;
  var sstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  var V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  };
  var M4 = {
    ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) {
      const o = new Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
      return o;
    },
    // 逆Z・無限遠
    persp(fovy, aspect, near) {
      const f = 1 / Math.tan(fovy / 2);
      return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, 0, -1, 0, 0, near, 0];
    },
    // 逆Zの正射影（z: near→1, far→0）
    ortho(l, r, b, t, n, f) {
      return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, 1 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), f / (f - n), 1];
    },
    lookAt(e, c, up = [0, 1, 0]) {
      const z = V.norm(V.sub(e, c));
      let x = V.cross(up, z);
      if (V.len(x) < 1e-5) x = [1, 0, 0];
      x = V.norm(x);
      const y = V.cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1];
    },
    trs(p, q, s) {
      const [x, y, z, w] = q;
      const m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p[0], p[1], p[2], 1];
      for (let i = 0; i < 3; i++) {
        m[i] *= s[0];
        m[4 + i] *= s[1];
        m[8 + i] *= s[2];
      }
      return m;
    },
    pt(m, p) {
      return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    },
    dir(m, p) {
      return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
    },
    // 法線用（余因子行列）
    nrm(m, n) {
      const a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c = [m[8], m[9], m[10]];
      const x = V.cross(b, c), y = V.cross(c, a), z = V.cross(a, b);
      return V.norm([x[0] * n[0] + y[0] * n[1] + z[0] * n[2], x[1] * n[0] + y[1] * n[1] + z[1] * n[2], x[2] * n[0] + y[2] * n[1] + z[2] * n[2]]);
    },
    inv(m) {
      const a = Float64Array.from(m), o = Float64Array.from(M4.ident());
      for (let c = 0; c < 4; c++) {
        let p = c;
        for (let r = c; r < 4; r++) if (Math.abs(a[c * 4 + r]) > Math.abs(a[c * 4 + p])) p = r;
        for (let k = 0; k < 4; k++) {
          let t = a[k * 4 + c];
          a[k * 4 + c] = a[k * 4 + p];
          a[k * 4 + p] = t;
          t = o[k * 4 + c];
          o[k * 4 + c] = o[k * 4 + p];
          o[k * 4 + p] = t;
        }
        const d = a[c * 4 + c];
        for (let k = 0; k < 4; k++) {
          a[k * 4 + c] /= d;
          o[k * 4 + c] /= d;
        }
        for (let r = 0; r < 4; r++) if (r !== c) {
          const f = a[c * 4 + r];
          for (let k = 0; k < 4; k++) {
            a[k * 4 + r] -= f * a[k * 4 + c];
            o[k * 4 + r] -= f * o[k * 4 + c];
          }
        }
      }
      return Array.from(o);
    }
  };
  var Q = {
    id: () => [0, 0, 0, 1],
    axis(a, t) {
      const s = Math.sin(t / 2), n = V.norm(a);
      return [n[0] * s, n[1] * s, n[2] * s, Math.cos(t / 2)];
    },
    yaw: (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)],
    mul(a, b) {
      return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    },
    // 局所 +z を dir へ、局所 +y を up に近づける向き
    look(dir2, up = [0, 1, 0]) {
      const z = V.norm(dir2);
      let x = V.cross(up, z);
      if (V.len(x) < 1e-5) x = V.cross([1, 0, 0.01], z);
      x = V.norm(x);
      const y = V.cross(z, x), t = x[0] + y[1] + z[2];
      let q;
      if (t > 0) {
        const s = Math.sqrt(t + 1) * 2;
        q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
      } else if (x[0] > y[1] && x[0] > z[2]) {
        const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
        q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
      } else if (y[1] > z[2]) {
        const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
        q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
      } else {
        const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
        q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
      }
      return Q.norm ? Q.norm(q) : q;
    },
    fromTo(a, b) {
      a = V.norm(a);
      b = V.norm(b);
      const d = V.dot(a, b);
      if (d < -0.99999) {
        let p = V.cross(a, [1, 0, 0]);
        if (V.len(p) < 1e-4) p = V.cross(a, [0, 0, 1]);
        return Q.axis(p, Math.PI);
      }
      const c = V.cross(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q);
      return q.map((v) => v / l);
    },
    rot(q, v) {
      const u = [q[0], q[1], q[2]], s = q[3], a = V.cross(u, v), b = V.cross(u, V.add(a, V.mul(v, s)));
      return V.add(v, V.mul(b, 2));
    }
  };
  function RNG(seed) {
    let s = (typeof seed === "string" ? hashStr(seed) : seed) >>> 0;
    const f = () => {
      s = s + 1831565813 >>> 0;
      let t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    f.range = (a, b) => a + (b - a) * f();
    f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.chance = (p) => f() < p;
    f.gauss = () => Math.sqrt(-2 * Math.log(1 - f() * 0.999999)) * Math.cos(TAU * f());
    f.fork = (k) => RNG((s ^ hashStr(String(k))) >>> 0);
    return f;
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // src/world.js
  var W = { near: null, mid: null, far: null, surf: null, walk: null, pool: -9 };
  var bil = (T, x, z) => {
    const u = clamp(x / T.c + T.o, 0, T.N - 1.001), v = clamp(z / T.c + T.o, 0, T.N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * T.N + i, h = T.h;
    return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + T.N] * (1 - a) + h[k + T.N + 1] * a) * b;
  };
  var inside = (T, x, z) => {
    const e = (T.N / 2 - 1) * T.c - Math.max(Math.abs(x), Math.abs(z));
    return e;
  };
  var wNear = (x, z) => W.near ? sstep(0, 14, inside(W.near, x, z)) : 0;
  var wMid = (x, z) => W.mid ? sstep(0, 300, inside(W.mid, x, z)) : 0;
  W.H = (x, z) => {
    if (!W.near) return W.fb(x, z);
    if (!W.far) return bil(W.near, x, z);
    const a = wNear(x, z);
    if (a >= 1) return bil(W.near, x, z);
    const b = wMid(x, z), m = b > 0 ? bil(W.mid, x, z) : 0, f = b < 1 ? bil(W.far, x, z) : 0, q = lerp(f, m, b);
    return a > 0 ? lerp(q, bil(W.near, x, z), a) : q;
  };
  W.S = (x, z) => W.surf && inside(W.surf, x, z) > 0.5 ? Math.max(bil(W.surf, x, z), -9) : W.H(x, z);
  var E = 0.14;
  W.Sn = (x, z) => {
    const a = W.S(x - E, z), b = W.S(x + E, z), c = W.S(x, z - E), d = W.S(x, z + E);
    return [(a + b + c + d) * 0.25, (b - a) / (2 * E), (d - c) / (2 * E)];
  };
  W.fb = (x, z) => {
    const y = -z, a = Math.hypot(x, y) - 34, b = 29 - Math.hypot(x, y - 12.5), h = clamp(0.5 + 0.5 * (a - b) / 4, 0, 1), d = b * (1 - h) + a * h + 4 * h * (1 - h);
    return d < 0 ? Math.max(-2.6, d * 0.32) : Math.min(1.2 + 0.4 * Math.sin(x * 0.1) + d * 0.02, d * 0.16);
  };
  W.poolD = (x, z) => W.pool - W.H(x, z);
  function openGround(P2) {
    const m = P2.meta, mk = (t) => {
      const q = view(P2, t.d), h = new Float32Array(q.length), N2 = t.N;
      let p = 0;
      for (let j = 0; j < N2; j++) {
        let a = j ? q0[(j - 1) * N2] : 0;
        for (let i = 0; i < N2; i++) {
          const k = j * N2 + i;
          a = a + q[k] & 65535;
          q0[k] = a;
          h[k] = t.lo + a * t.s;
        }
      }
      void p;
      return { N: N2, c: t.c, o: N2 / 2, h };
    };
    let q0;
    for (const k of ["near", "mid", "far", "surf"]) if (m[k]) {
      q0 = new Uint16Array(m[k].N * m[k].N);
      W[k] = mk(m[k]);
      W[k].c = m[k].c;
    }
    if (m.walk) W.walk = { N: m.walk.N, c: m.walk.c, o: m.walk.N / 2, d: view(P2, m.walk.d).slice() };
    W.meta = m;
    return W;
  }
  var PS = 0.8;
  var PW = { H: (x, z) => W.S(x * PS, z * PS) / PS, Hn: (x, z) => {
    const q = W.Sn(x * PS, z * PS);
    q[0] /= PS;
    return q;
  }, N: (x, z) => {
    const q = W.Sn(x * PS, z * PS), l = Math.hypot(q[1], 1, q[2]);
    return [-q[1] / l, 1 / l, -q[2] / l];
  } };

  // src/light.js
  var D = Math.PI / 180;
  var dir = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D)];
  var SUN = dir(80, 10.5);
  var moonDir = (t) => dir(lerp(17, 9, t), lerp(3, 25, t));
  var P = [0, 0.15, 0.29, 0.46, 0.71, 1];
  var K = [
    {
      sun: [0.9, 0.105, 66],
      si: 2.55,
      moon: 0,
      exp: 1.02,
      au: 0.78,
      lamp: 0,
      night: 0,
      star: 0,
      haze: 36e-5,
      hz: 0.93,
      away: [[0.8, 0.055, 38], [0.8, 0.062, 12], [0.755, 0.065, 330], [0.69, 0.068, 285], [0.6, 0.08, 262], [0.5, 0.085, 262]],
      tow: [[0.93, 0.095, 72], [0.915, 0.09, 66], [0.865, 0.075, 45], [0.79, 0.055, 350], [0.665, 0.07, 272], [0.54, 0.08, 262]]
    },
    {
      sun: [0.8, 0.15, 42],
      si: 1.05,
      moon: 0,
      exp: 1.22,
      au: 0.92,
      lamp: 0.55,
      night: 0.35,
      star: 0.15,
      haze: 42e-5,
      hz: 0.95,
      away: [[0.665, 0.08, 350], [0.64, 0.09, 335], [0.575, 0.09, 312], [0.49, 0.088, 292], [0.405, 0.085, 277], [0.325, 0.078, 268]],
      tow: [[0.835, 0.125, 52], [0.795, 0.125, 40], [0.705, 0.115, 18], [0.59, 0.105, 338], [0.46, 0.095, 300], [0.35, 0.08, 272]]
    },
    {
      sun: [0.86, 0.045, 258],
      si: 1.1,
      moon: 1,
      exp: 1.42,
      au: 1.15,
      lamp: 1,
      night: 1,
      star: 1,
      haze: 34e-5,
      hz: 0.94,
      away: [[0.43, 0.072, 300], [0.405, 0.074, 292], [0.36, 0.074, 284], [0.312, 0.072, 277], [0.262, 0.066, 271], [0.215, 0.058, 268]],
      tow: [[0.52, 0.07, 285], [0.485, 0.074, 281], [0.425, 0.076, 277], [0.36, 0.074, 273], [0.292, 0.068, 269], [0.23, 0.058, 267]]
    },
    {
      sun: [0.86, 0.12, 52],
      si: 0.9,
      moon: 0,
      exp: 1.18,
      au: 0.95,
      lamp: 0.25,
      night: 0.25,
      star: 0.08,
      haze: 44e-5,
      hz: 0.95,
      away: [[0.73, 0.062, 340], [0.705, 0.07, 322], [0.645, 0.074, 300], [0.56, 0.078, 282], [0.47, 0.08, 270], [0.385, 0.076, 265]],
      tow: [[0.905, 0.095, 66], [0.88, 0.098, 52], [0.815, 0.09, 28], [0.705, 0.08, 345], [0.56, 0.08, 290], [0.42, 0.08, 268]]
    }
  ];
  var N = 64;
  var Light = class {
    constructor() {
      this.data = new Float32Array(N * 2 * 4);
      this.tex = tex2D({ w: N, h: 2, ifmt: gl.RGBA16F, fmt: gl.RGBA, type: gl.FLOAT, data: this.data });
      this.t = -1;
      this.moonT = 0;
      this.kd = SUN.slice();
      this.set(0, 0);
    }
    // t：0..4 で一周。mt：月の昇り 0..1
    set(t, mt = this.moonT) {
      t = (t % 4 + 4) % 4;
      if (Math.abs(t - this.t) < 1e-4 && Math.abs(mt - this.moonT) < 1e-4) return false;
      this.t = t;
      this.moonT = mt;
      const i = Math.floor(t), f = t - i, A = K[i % 4], B = K[(i + 1) % 4], n = (k2) => lerp(A[k2], B[k2], f);
      this.exp = n("exp");
      this.night = n("night");
      this.star = n("star");
      this.lamp = n("lamp");
      this.haze = n("haze");
      this.hz = n("hz");
      const sw = A.moon !== B.moon, m = sw ? f < 0.5 ? A : B : A.moon ? A : f < 0.5 ? A : B;
      this.isMoon = (sw ? f < 0.5 ? A.moon : B.moon : A.moon) > 0.5;
      let c, k;
      if (sw) {
        c = f < 0.5 ? A.sun : B.sun;
        k = f < 0.5 ? A.si * (1 - sstep(0, 0.46, f)) : B.si * sstep(0.54, 1, f);
      } else {
        c = mixLch(A.sun, B.sun, f);
        k = lerp(A.si, B.si, f);
      }
      void m;
      const rgb = oklch(...c), mx = Math.max(...rgb);
      this.kc = rgb.map((v) => v / mx * k);
      this.kd = this.isMoon ? moonDir(mt) : SUN.slice();
      this.ks = k;
      const row = (k2) => A[k2].map((q, j) => mixLch(q, B[k2][j], f)), aw = row("away"), tw = row("tow"), d = this.data, ev = (S, x) => {
        let j = 0;
        while (j < 4 && x > P[j + 1]) j++;
        const u = clamp((x - P[j]) / (P[j + 1] - P[j]), 0, 1), e = u * u * (3 - 2 * u), q = mixLch(S[j], S[j + 1], e);
        return oklch(...q);
      };
      const au = n("au"), up = [0, 0, 0], sa = [0, 0, 0], st2 = [0, 0, 0];
      let wu = 0, ws = 0;
      for (let x = 0; x < N; x++) {
        const q = (x + 0.5) / N, y = q * q, a = ev(aw, q), b = ev(tw, q);
        d.set([...a, 1], x * 4);
        d.set([...b, 1], (N + x) * 4);
        const w1 = y * q, w2 = (1 - y) * q;
        for (let c2 = 0; c2 < 3; c2++) {
          up[c2] += (a[c2] + b[c2]) * 0.5 * w1;
          sa[c2] += a[c2] * w2;
          st2[c2] += b[c2] * w2;
        }
        wu += w1;
        ws += w2;
      }
      this.au = up.map((v) => v / wu * au);
      this.at = st2.map((v) => v / ws * au * 0.8);
      this.aa = sa.map((v) => v / ws * au * 0.8);
      const g = oklch(0.76, 0.083, 68), ne = this.kd[1];
      this.ag = g.map((v, j) => v * (this.kc[j] * ne * 1.35 + this.au[j] * 0.75) * 0.6);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 2, gl.RGBA, gl.FLOAT, d);
      return true;
    }
  };

  // src/camera.js
  var persp = (fy, a, n, f) => {
    const t = 1 / Math.tan(fy / 2);
    return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
  };
  var MIN_D = 1.15;
  var MAX_D = 95;
  var wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var minPitch = (D4) => lerp(-0.32, 0.07, sstep(16, 70, D4));
  var Camera = class {
    constructor() {
      this.yaw = this.tyaw = 0;
      this.pitch = this.tpitch = 0.2;
      this.dist = this.tdist = 6;
      this.pan = [0, 0];
      this.tgt = [0, 1, 0];
      this.d = 6;
      this.eye = [0, 2, 6];
      this.fov = 0.82;
      this.cine = null;
      this.ck = 0;
      this.fy = this.fov;
      this.w = 4;
      this.h = 3;
      this.far = 3e4;
      this.ep = void 0;
    }
    update(dt, p, snap) {
      const k = snap ? 1 : 1 - Math.exp(-dt * 9);
      this.yaw += (this.tyaw - this.yaw) * k;
      this.pitch += (this.tpitch - this.pitch) * k;
      this.dist *= Math.pow(this.tdist / this.dist, k);
      const c = this.cine, m = c ? this.ck * this.ck * this.ck * (this.ck * (this.ck * 6 - 15) + 10) : 0;
      let yaw = this.yaw, pit = this.pitch, D4 = this.dist;
      if (m > 0) {
        yaw += wrapA(c.yaw - yaw) * m;
        pit = lerp(pit, c.pitch, m);
        D4 *= Math.pow(c.dist / D4, m);
      }
      this.ey = yaw;
      this.D = D4;
      const nr = 1 - sstep(1.4, 7, D4), far = sstep(11, 55, D4), px = p[0] + this.pan[0], pz = p[2] + this.pan[1], cx = lerp(px, px * 0.35, far), cz = lerp(pz, pz * 0.35, far), pan = Math.hypot(...this.pan), own = 1 - sstep(0.3, 2.5, pan), gy = lerp(W.S(cx, cz), 0.3, far);
      let want = [cx, lerp(gy, p[1], own * (1 - far)) + lerp(0.86, 1.13, nr) * (1 - far) + far * 1.2, cz];
      if (m > 0) want = V.lerp(want, c.tgt, m);
      const s = snap ? 1 : 1 - Math.exp(-dt * 6.5);
      for (let i = 0; i < 3; i++) this.tgt[i] += (want[i] - this.tgt[i]) * s;
      let mn = -9;
      {
        const dx = Math.sin(yaw), dz = Math.cos(yaw), [x0, y0, z0] = this.tgt, yy = y0 - 0.45;
        for (let t = 0.7; t < D4; t += 0.4 + t * 0.12) mn = Math.max(mn, Math.atan2(W.H(x0 + dx * t, z0 + dz * t) + 0.35 - yy, t) + 0.04);
      }
      const P2 = Math.max(pit, minPitch(D4), mn);
      if (this.ep === void 0 || snap) this.ep = P2;
      this.ep += (P2 - this.ep) * (1 - Math.exp(-dt * 5));
      this.solve(dt, snap);
    }
    dir(yaw = this.ey, pitch = this.ep) {
      const c = Math.cos(pitch);
      return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c];
    }
    // 目を置いてよい余白（m）。0 以上なら安全
    free(e) {
      let m = e[1] - Math.max(W.H(e[0], e[2]), W.pool) - this.gm;
      if (W.block) {
        const b = W.block, i = Math.round(e[0] / b.c + b.o), j = Math.round(e[2] / b.c + b.o);
        if (i > 0 && j > 0 && i < b.N - 1 && j < b.N - 1) m = Math.min(m, e[1] - b.h[j * b.N + i] - 0.18);
      }
      return m;
    }
    solve(dt, snap) {
      this.gm = clamp(this.D * 0.05, 0.16, 1);
      const d = this.dir(), at = (t) => [this.tgt[0] + d[0] * t, this.tgt[1] + d[1] * t, this.tgt[2] + d[2] * t];
      let ok = this.D;
      const t0 = 0.75;
      const n = 44;
      for (let i = 1; i <= n; i++) {
        const t = t0 + (this.D - t0) * i / n;
        if (t > t0 && this.free(at(t)) < 0) {
          let a = t0 + (this.D - t0) * (i - 1) / n, b = t;
          for (let q = 0; q < 6; q++) {
            const m = (a + b) / 2;
            this.free(at(m)) < 0 ? b = m : a = m;
          }
          ok = a;
          break;
        }
      }
      if (ok < this.D * 0.6 && this.D > 9 && this.free(at(this.D)) > 0.4) ok = this.D;
      this.d = snap ? ok : ok < this.d ? lerp(this.d, ok, 1 - Math.exp(-dt * 16)) : lerp(this.d, ok, 1 - Math.exp(-dt * 3));
      let e = at(this.d);
      for (let k = 0; k < 40 && this.free(e) < 0; k++) e[1] += 0.12;
      if (!this.lift) this.lift = 0;
      const up = e[1] - at(this.d)[1];
      this.lift = snap ? up : up > this.lift ? up : lerp(this.lift, up, 1 - Math.exp(-dt * 3));
      e = at(this.d);
      e[1] += this.lift;
      this.eye = e;
    }
    matrices(w, h) {
      this.w = w;
      this.h = h;
      const a = w / h, fy = a < 1 ? 2 * Math.atan(Math.tan(this.fov / 2) * Math.min(1.45, 1 / a) ** 0.72) : this.fov, dd = Math.max(0.4, V.dist(this.eye, this.tgt)), n = clamp(dd * 0.05, 0.05, 0.8);
      this.fy = fy;
      this.near = n;
      this.P = persp(fy, a, n, this.far);
      this.V = M4.lookAt(this.eye, this.tgt);
      this.VP = M4.mul(this.P, this.V);
      this.iVP = M4.inv(this.VP);
      this.px = 2 * Math.tan(fy / 2) / h;
      this.pl = planes(this.VP);
      return this;
    }
    box(lo, hi) {
      return inBox(this.pl, lo, hi);
    }
    sphere(x, y, z, r) {
      for (const p of this.pl) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r * p[4]) return false;
      return true;
    }
    project(p) {
      const m = this.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      if (w <= 0) return null;
      return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5, 0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5, w];
    }
    ray(u, v) {
      const f = V.norm(V.sub(this.tgt, this.eye)), r = V.norm(V.cross(f, [0, 1, 0])), up = V.cross(r, f), t = Math.tan(this.fy / 2), x = (u * 2 - 1) * t * (this.w / this.h), y = (1 - v * 2) * t;
      return V.norm([f[0] + r[0] * x + up[0] * y, f[1] + r[1] * x + up[1] * y, f[2] + r[2] * x + up[2] * y]);
    }
  };
  var planes = (m) => {
    const r = (i, s) => {
      const p = [m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]];
      p.push(Math.hypot(p[0], p[1], p[2]));
      return p;
    };
    return [r(0, 1), r(0, -1), r(1, 1), r(1, -1), r(2, 1)];
  };
  var inBox = (pl, lo, hi) => {
    for (const p of pl) if (p[0] * (p[0] > 0 ? hi[0] : lo[0]) + p[1] * (p[1] > 0 ? hi[1] : lo[1]) + p[2] * (p[2] > 0 ? hi[2] : lo[2]) + p[3] < 0) return false;
    return true;
  };
  function pickGround(o, d, max = 260) {
    let t = 0.2, prev = 0.2;
    for (let i = 0; i < 500 && t < max; i++) {
      const h = o[1] + d[1] * t - W.S(o[0] + d[0] * t, o[2] + d[2] * t);
      if (h < 0) {
        let a = prev, b = t;
        for (let k = 0; k < 12; k++) {
          const m = (a + b) / 2;
          o[1] + d[1] * m - W.S(o[0] + d[0] * m, o[2] + d[2] * m) < 0 ? b = m : a = m;
        }
        return [o[0] + d[0] * b, o[1] + d[1] * b, o[2] + d[2] * b];
      }
      prev = t;
      t += Math.max(0.04, h * 0.45);
    }
    return null;
  }

  // src/shadow.js
  var ortho = (rx, ry, n, f) => [1 / rx, 0, 0, 0, 0, 1 / ry, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
  function lightVP(dir2, c, rx, ry, depth, resx, resy) {
    const e = V.mad(c, dir2, depth / 2), v = M4.lookAt(e, c, [0, 1, 0]);
    if (resx) {
      const px = 2 * rx / resx, py = 2 * ry / resy, x = v[0] * c[0] + v[4] * c[1] + v[8] * c[2], y = v[1] * c[0] + v[5] * c[1] + v[9] * c[2];
      v[12] = -(Math.round(x / px) * px);
      v[13] = -(Math.round(y / py) * py);
    }
    return M4.mul(ortho(rx, ry, 0.1, depth), v);
  }
  var Shadows = class {
    constructor(w = 4096, h = 2048, n = 1024) {
      this.s = depthTarget(w, h);
      this.d = depthTarget(n);
      this.ms = this.md = null;
    }
    open(t, m) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.viewport(0, 0, t.n, t.m);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      return m;
    }
    // 泉の町（±R m）を包む。低い光では縦の幅が高さで決まる
    stat(dir2, R = 128, H = 34) {
      const el = Math.asin(dir2[1]), ry = R * Math.sin(el) + H * 0.5 * Math.cos(el) + 4;
      return this.open(this.s, this.ms = lightVP(dir2, [0, H * 0.36, 0], R, ry, 900, this.s.n, this.s.m));
    }
    dyn(dir2, c, r) {
      return this.open(this.d, this.md = lightVP(dir2, c, r, r, 60, this.d.n, this.d.n));
    }
    end() {
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  };

  // src/render/post.js
  var VS = `out vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
  var DN = `in vec2 uv;out vec4 o;uniform sampler2D src;uniform vec2 px;uniform float first;void main(){vec4 s=vec4(0.0);for(int a=0;a<4;a++){vec2 q=vec2(float(a&1)*2.0-1.0,float(a>>1)*2.0-1.0);vec4 t=textureLod(src,uv+q*px,0.0);if(first>0.5)t.rgb*=t.rgb*t.a;s+=t;}o=vec4(s.rgb*0.25,1.0);}`;
  var UP = `in vec2 uv;out vec4 o;uniform sampler2D src,lo;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.0);s+=textureLod(lo,uv+vec2(px.x,0.0),0.0).rgb+textureLod(lo,uv-vec2(px.x,0.0),0.0).rgb+textureLod(lo,uv+vec2(0.0,px.y),0.0).rgb+textureLod(lo,uv-vec2(0.0,px.y),0.0).rgb;s+=0.7*(textureLod(lo,uv+px,0.0).rgb+textureLod(lo,uv-px,0.0).rgb+textureLod(lo,uv+vec2(px.x,-px.y),0.0).rgb+textureLod(lo,uv+vec2(-px.x,px.y),0.0).rgb);o=vec4(mix(textureLod(src,uv,0.0).rgb,s/6.8,k),1.0);}`;
  var FN = `in vec2 uv;out vec4 o;uniform sampler2D src,bl;uniform float bk,vg;uniform vec4 fade;
void main(){vec3 s=textureLod(src,uv,0.0).rgb;vec3 g=sqrt(textureLod(bl,uv,0.0).rgb)*bk;s=1.0-(1.0-s)*(1.0-clamp(g,0.0,0.9));vec2 q=(uv-0.5)*vec2(1.0,0.9);s*=1.0-vg*smoothstep(0.12,0.62,dot(q,q)*1.6);s=mix(s,fade.rgb,fade.a);
 float dt=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715))))-0.5;ivec3 k=clamp(ivec3(floor(s*250.0+2.5+dt)),ivec3(3),ivec3(252));if(k.r==k.g&&k.g==k.b){k.r+=k.b<128?-1:2;k.b+=k.b<128?3:-3;}o=vec4(vec3(k)/255.0,1.0);}`;
  var Post = class {
    constructor() {
      this.dn = new Program("bloomDown", VS, DN);
      this.up = new Program("bloomUp", VS, UP);
      this.fn = new Program("final", VS, FN);
      this.va = gl.createVertexArray();
      this.w = this.h = 0;
    }
    resize(w, h, ms) {
      if (this.w === w && this.h === h && this.ms === ms) return;
      this.free();
      this.w = w;
      this.h = h;
      this.ms = ms;
      const f = this.fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      this.rc = gl.createRenderbuffer();
      this.rd = gl.createRenderbuffer();
      const s = Math.min(ms, gl.getParameter(gl.MAX_SAMPLES));
      const st2 = (r, k) => {
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        s > 1 ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, k, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, k, w, h);
      };
      st2(this.rc, gl.RGBA8);
      st2(this.rd, gl.DEPTH_COMPONENT24);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd);
      const e = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (e !== gl.FRAMEBUFFER_COMPLETE) throw new Error("描画先を作れません " + e);
      this.res = colorTarget(w, h);
      this.b = [];
      this.u = [];
      let a = w >> 1, b = h >> 1;
      for (let i = 0; i < 5; i++) {
        const q = [Math.max(1, a), Math.max(1, b)];
        this.b.push(colorTarget(...q));
        this.u.push(i < 4 ? colorTarget(...q) : null);
        a >>= 1;
        b >>= 1;
      }
    }
    free() {
      if (!this.fb) return;
      gl.deleteFramebuffer(this.fb);
      gl.deleteRenderbuffer(this.rc);
      gl.deleteRenderbuffer(this.rd);
      this.res.free();
      for (const b of [...this.b, ...this.u]) b && b.free();
    }
    begin() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.viewport(0, 0, this.w, this.h);
      gl.clearColor(0.5, 0.4, 0.4, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.colorMask(true, true, true, true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    end(cw, ch, bloom, vg, fade) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.res.fb);
      gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(this.va);
      const go = (t) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
        gl.viewport(0, 0, t.w, t.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      let src = this.res;
      if (bloom > 0) {
        for (let i = 0; i < 5; i++) {
          const L2 = this.dn.use({ src: src.tex });
          gl.uniform2f(L2.px, 0.75 / src.w, 0.75 / src.h);
          gl.uniform1f(L2.first, i ? 0 : 1);
          go(this.b[i]);
          src = this.b[i];
        }
        let lo = this.b[4];
        for (let i = 3; i >= 0; i--) {
          const L2 = this.up.use({ src: this.b[i].tex, lo: lo.tex });
          gl.uniform2f(L2.px, 1 / lo.w, 1 / lo.h);
          gl.uniform1f(L2.k, 0.62);
          go(this.u[i]);
          lo = this.u[i];
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cw, ch);
      const L = this.fn.use({ src: this.res.tex, bl: this.u[0].tex });
      gl.uniform1f(L.bk, bloom);
      gl.uniform1f(L.vg, vg);
      gl.uniform4fv(L.fade, fade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
    }
  };

  // src/render/sky.js
  var VS2 = COMMON + `out vec3 vD;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.0-1.0;vec4 a=iVP*vec4(p,0.5,1.0);vD=a.xyz/a.w-eye.xyz;gl_Position=vec4(p,0.99999,1.0);}`;
  var MOONR = 0.028;
  var FS = COMMON + LIGHTING + `in vec3 vD;out vec4 o;uniform vec4 uM;uniform vec4 uSn;
const vec3 MC=${col(0.93, 0.045, 88)},HC=${col(0.86, 0.055, 268)},SC=${col(0.9, 0.11, 70)};
void main(){vec3 d=normalize(vD);float px=misc.x;vec3 c=skyCol(d);
 // 高い空の薄い筋雲
 if(d.y>0.0){vec2 p=d.xz/(d.y+0.16);p=rot2(p,0.55);p.x+=eye.w*0.0011;float a=tn(p*vec2(3.0,15.0)+tn(p*4.0).xy*3.4).x,b=tn(p*vec2(8.0,36.0)+7.0).y,e=tn(p*1.7+3.0).z,s=smoothstep(0.46,0.92,a*0.72+b*0.28+(e-0.5)*0.75)*smoothstep(0.02,0.20,d.y)*smoothstep(0.95,0.45,d.y);float w=0.5+0.5*dot(normalize(d.xz),normalize(KD.xz));vec3 cc=mix(AT.rgb*1.0,skyCol(vec3(d.x,0.04,d.z)),0.6)*(1.0+0.30*w*(1.0-misc.w));c=mix(c,cc,s*mix(0.34,0.16,misc.w));}
 float gl2=0.0;
 // 日輪とまわりの光
 float sd=dot(d,uSn.xyz);if(uSn.w>0.0){vec3 k=KC.rgb*uSn.w;c+=SC*(0.55*exp((sd-1.0)/0.075)+7.0*exp((sd-1.0)/0.0045))*uSn.w*0.55;float r=acos(clamp(sd,-1.0,1.0));float disc=smoothstep(0.0125+px,0.0125-px,r);c=mix(c,SC*7.0,disc*uSn.w);gl2=max(gl2,disc*uSn.w);}
 // 星。目盛りの大きさを画面に合わせ、点は画素より小さくしない
 if(AA.w>0.01&&d.y>-0.02){float st=0.0;vec3 sc=vec3(0.0);for(int L=0;L<2;L++){float n=L==0?46.0:92.0;vec3 a=abs(d);int f=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;vec3 q=f==0?d.yzx:f==1?d.xzy:d.xyz;vec2 g=q.xy/abs(q.z)*n;ivec2 i=ivec2(floor(g));vec4 h=hash4(cell(i)+uint(f*2+(q.z>0.0?1:0))*9176u+uint(L)*77u);if(h.w>(L==0?0.80:0.72)){vec2 e=(fract(g)-0.2-0.6*h.xy)/n;float r=length(e),m=pow(h.z,5.0)*0.9+0.10,w=max(px*0.9,0.0007*(0.6+m)),tw=0.80+0.20*sin(eye.w*(1.1+2.0*h.x)+h.y*40.0);st=exp(-r*r/(w*w))*m*tw*(L==0?1.6:0.8);sc+=mix(${col(0.92, 0.05, 260)},${col(0.93, 0.06, 80)},h.x)*st;}}
  // 淡い天の川
  vec3 mk=normalize(vec3(0.55,0.42,0.72));float b=dot(d,mk),w=exp(-b*b*17.0),t=tn(d.xz*13.0+d.y*9.0).x*0.6+tn(d.xy*31.0).y*0.4;c+=${col(0.62, 0.05, 285)}*w*smoothstep(0.30,0.85,t)*0.045*AA.w;
  float up=smoothstep(0.0,0.16,d.y);c+=sc*up*AA.w*1.5;gl2=max(gl2,sat(max(sc.r,sc.b)*0.5)*up*AA.w*0.5);}
 // 月：左から照らされた丸い球。模様は雑音で淡く
 if(uM.w>0.0){vec3 z=uM.xyz,x=normalize(cross(vec3(0.0,1.0,0.0),z)),y=cross(z,x);float cz=dot(d,z);if(cz>0.0){vec2 q=vec2(dot(d,x),dot(d,y))/${MOONR.toFixed(4)};float r=length(q);float hb=exp(-max(r-1.0,0.0)*0.62)*0.16+exp(-max(r-1.0,0.0)*0.12)*0.050;c+=mix(HC,MC,0.6)*hb*uM.w*(r>1.0?1.0:0.5);float e=px/${MOONR.toFixed(4)},m=smoothstep(1.0+e,1.0-e,r);if(m>0.0){float zz=sqrt(max(0.0,1.0-r*r));vec3 n=vec3(q,zz);float lit=smoothstep(-0.10,0.55,dot(n,normalize(vec3(-0.42,0.25,0.88))));vec2 u=q*1.35/(0.62+0.38*zz);float a=tn(u*2.1+4.0).x*0.55+tn(u*4.7+11.0).y*0.30+tn(u*10.0+2.0).z*0.15,mar=smoothstep(0.44,0.62,a);vec3 s=MC*mix(1.0,0.62,mar)*(0.92+0.16*tn(u*23.0).x)*mix(0.10,1.0,lit)*mix(0.80,1.0,zz);c=mix(c,s*2.35*uM.w+c*0.15,m);gl2=max(gl2,m*0.55*uM.w);}}}
 o=vec4(display(c),gl2);}`;
  var VC = COMMON + `layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;uniform vec4 uC;out vec3 vC;void main(){int v=gl_VertexID;vec4 a=aA,b=aB;float on=smoothstep(a.w,a.w+1.0,uC.x);vec4 p0=VP*vec4(eye.xyz+a.xyz*9000.0,1.0);if(b.w<0.0){vec2 q=vec2(float(v&1)*2.0-1.0,float((v>>1)&1)*2.0-1.0);float s=max(-b.w*0.0040,misc.x*2.6);gl_Position=p0;gl_Position.xy+=q*s*p0.w/vec2(misc.x*shp.w*0.5*uC.y,misc.x*shp.w*0.5);vC=vec3(q,on);}else{vec4 p1=VP*vec4(eye.xyz+b.xyz*9000.0,1.0);if(p0.w<0.0||p1.w<0.0){gl_Position=vec4(0.0,0.0,-2.0,1.0);return;}vec2 d=normalize((p1.xy/p1.w-p0.xy/p0.w)*vec2(uC.y,1.0)+1e-6),n=vec2(-d.y,d.x)/vec2(uC.y,1.0);float t=float(v&1);vec4 p=mix(p0,p1,mix(0.06,0.94,t));p.xy+=n*(float((v>>1)&1)*2.0-1.0)*p.w*1.6/shp.w;gl_Position=p;vC=vec3(9.0,0.0,on*0.45);}gl_Position.z=gl_Position.w*0.99998;}`;
  var FC = COMMON + `in vec3 vC;out vec4 o;void main(){float r=length(vC.xy),a=vC.x>5.0?0.55:exp(-r*r*7.0)+0.25*exp(-r*3.0)*smoothstep(1.0,0.6,r);vec3 c=${col(0.92, 0.055, 88)};a*=vC.z*AA.w;o=vec4(sqrt(c)*a*0.9,a*0.35);}`;
  var SIGNS = [
    { p: [[-20, 44, 1.6], [-23, 40, 1], [-23.5, 35.5, 1.2], [-21, 31.5, 1], [-17, 29.5, 1.5], [-19, 34, 0.8], [-19.6, 39, 0.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
    { p: [[28, 34, 1], [30, 38, 1.4], [33, 36, 1], [36, 40, 1.5], [39, 35.5, 1], [41, 29, 1], [38, 29.5, 0.8], [32, 29.5, 0.8], [26.5, 39, 1.2]], l: [[8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7]] },
    { p: [[-48, 30, 1.2], [-44, 33, 1], [-41, 38, 1.4], [-39, 34, 1], [-37, 38, 1.4], [-37.5, 31, 1], [-54, 35, 1.3], [-43, 26, 0.8], [-39, 26, 0.8]], l: [[6, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 8], [1, 7]] },
    { p: [[52, 42, 1], [57, 42, 1], [56, 39, 1], [59, 34, 1.4], [56, 29, 1], [52, 29, 1], [50, 34, 1.4], [53, 39, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
    { p: [[2, 42, 1], [3, 49, 1.6], [-3, 51, 1.1], [-6, 47, 1], [8, 51, 1.1], [11, 47, 1], [3, 55, 1.1]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6]] },
    { p: [[72, 26, 1.1], [75, 23, 1], [82, 23, 1], [85, 26, 1.1], [78.5, 26, 0.8], [78.5, 36, 1.5], [84, 28, 0.9]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6]] },
    { p: [[-72, 38, 1.6], [-76, 41, 1], [-72, 44, 1], [-68, 41, 1], [-68.5, 36, 1], [-75.5, 36, 1], [-72, 27, 1]], l: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]] },
    { p: [[100, 34, 1.3], [105, 39, 1], [110, 34, 1.5], [115, 39, 1], [120, 34, 1.3]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] }
  ];
  function makeSky(tx) {
    const pr = new Program("sky", VS2, FS), pc = new Program("signs", VC, FC), va = gl.createVertexArray(), D4 = Math.PI / 180, dir2 = (a, e) => [Math.sin(a * D4) * Math.cos(e * D4), Math.sin(e * D4), -Math.cos(a * D4) * Math.cos(e * D4)], v = [];
    SIGNS.forEach((s, k) => {
      for (const [a, b] of s.l) v.push(...dir2(...s.p[a]), k, ...dir2(...s.p[b]), 1);
      for (const p of s.p) v.push(...dir2(p[0], p[1]), k, 0, 0, 0, -p[2]);
    });
    const n = v.length / 8, B = buf(new Float32Array(v)), cv2 = vao([{ loc: 0, buf: B, size: 4, stride: 32, div: 1 }, { loc: 1, buf: B, size: 4, stride: 32, off: 16, div: 1 }]);
    void RNG;
    void TAU;
    return {
      moon: [0, 0, 1, 0],
      sun: [0, 0, 1, 1],
      signs: 0,
      draw(asp) {
        const L = pr.use(tx);
        gl.uniform4fv(L.uM, this.moon);
        gl.uniform4fv(L.uSn, this.sun);
        gl.depthMask(false);
        gl.depthFunc(gl.LEQUAL);
        gl.bindVertexArray(va);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (this.signs > 0.01) {
          const M = pc.use(tx);
          gl.uniform4f(M.uC, this.signs, asp, 0, 0);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.bindVertexArray(cv2);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
          gl.disable(gl.BLEND);
        }
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);
      }
    };
  }

  // src/render/ground.js
  var HT = `uniform highp sampler2D hN;const float NC=NEARC;const int NN=NEARN;
float hAt(vec2 p){vec2 u=clamp(p/NC+float(NN)*0.5,vec2(0.0),vec2(float(NN)-1.001));ivec2 i=ivec2(floor(u));vec2 f=u-vec2(i);float a=texelFetch(hN,i,0).x,b=texelFetch(hN,i+ivec2(1,0),0).x,c=texelFetch(hN,i+ivec2(0,1),0).x,d=texelFetch(hN,i+ivec2(1,1),0).x;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}`;
  var heightSrc = () => HT.replace("NEARC", W.near.c.toFixed(5)).replace("NEARN", String(W.near.N));
  var WATER = `
const vec3 WABS=vec3(1.15,0.30,0.24),WCOL=${col(0.5, 0.085, 205)},WDEEP=${col(0.34, 0.08, 225)};
float caust(vec2 p,float t){vec2 a=p*0.55+vec2(t*0.05,t*0.031);float u=tnm(a*3.1+tn(a*1.7).yz*2.2).x,v=tnm(a*3.4-vec2(t*0.11,-t*0.07)+tn(a*1.3+5.0).xy*2.4).y;float k=1.0-abs(u-v)*4.5;return pow(sat(k),5.0);}
vec3 underwater(vec3 c,vec3 wp,vec3 alb){float d=pool.x-wp.y;vec3 V=normalize(eye.xyz-wp);float cz=sqrt(1.0-(1.0-V.y*V.y)*0.5625),l=d/cz+d*1.3;vec3 T=exp(-WABS*l*0.62);vec3 amb=AU.rgb*0.9+KC.rgb*max(KD.y,0.0)*0.8;return c*T+mix(WCOL,WDEEP,sat(d*0.35))*amb*(1.0-exp(-l*0.34))*0.62+alb*0.0;}`;
  var SANDTEX = `
uniform sampler2D ripT,nN,cA,cB,nM,cM,dynT,trT;
// 手前の絵の座標。x=東, y=南
vec2 uvN(vec2 p){return p/(NC*float(NN))+0.5+0.5/float(NN);}
const vec3 DRY0=${col(0.775, 0.083, 71)},DRY1=${col(0.735, 0.092, 62)},DRY2=${col(0.8, 0.07, 78)},STKD=${col(0.695, 0.1, 58)},STKL=${col(0.845, 0.062, 79)},LEED=${col(0.69, 0.088, 64)},LEEL=${col(0.855, 0.064, 78)},STRK=${col(0.695, 0.1, 60)},PATHC=${col(0.59, 0.08, 58)},DEPC=${col(0.84, 0.056, 80)},WET0=${col(0.63, 0.082, 77)},WET1=${col(0.495, 0.07, 80)},SALTC=${col(0.9, 0.028, 82)},GRN=${col(0.5, 0.085, 118)},GRN2=${col(0.6, 0.1, 122)};
const vec3 RK0=${col(0.655, 0.078, 50)},RK1=${col(0.715, 0.07, 62)},RS0=${col(0.585, 0.072, 42)},RS1b=${col(0.665, 0.07, 56)},RC0=${col(0.7, 0.08, 58)},RC1=${col(0.765, 0.062, 72)},RV=${col(0.525, 0.064, 40)},RD=${col(0.79, 0.055, 72)};
float h11(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
vec3 rockCol(vec3 p,float slope){float dc=distance(p,vec3(163.0,40.0,-1245.0)),fr=step(520.0,dc),per=6.5+10.5*fr;vec2 q=vec2(p.x,-p.z);float dp=(1.15*sin(q.x*0.0019+1.3*sin(q.y*0.0013))+0.70*sin(q.y*0.0031+q.x*0.0023))*(0.55+0.45*fr),zz=p.y+(tn(p.xz*0.012*4.0).x-0.5)*per*0.45,u=zz/per+dp,t=u+sin(u*0.357)+0.5*sin(u*0.83+1.0),f=fract(t),k=floor(t),hd=smoothstep(0.40,0.60,f)*(1.0-smoothstep(0.93,1.0,f)),rn=tn(p.xz*0.045*3.0).y;
 vec3 m=mix(RK0,RK1,smoothstep(0.35,0.65,rn)),c=mix(m,mix(mix(RS0,RS1b,h11(k)),mix(RC0,RC1,h11(k+7.0)),hd),0.10+0.70*smoothstep(0.2,0.85,h11(k+3.0)));float f2=fract(t*1.9+0.3);c=mix(c,RD,smoothstep(0.35,0.55,f2)*(1.0-smoothstep(0.88,1.0,f2))*0.16);float v=tnm(vec2(p.x+p.z,p.y*0.08)*0.5).z;c=mix(c,RV,smoothstep(0.50,0.70,v)*smoothstep(0.6,1.0,slope)*0.5);return c*(0.93+0.14*tnm(p.xz*0.7+p.y).x);}
`;
  var VS3 = (near) => COMMON + `HEIGHT
${near ? "layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;" : "layout(location=0) in vec3 aP;uniform vec4 uC;"}
out vec3 vP;void main(){${near ? `float s=aI.z,L=aI.w;vec2 g=aG*32.0,p=aI.xy+g*s;float d=distance(vec3(p.x,hAt(p),p.y),eye.xyz),r=misc2x*exp2(L),k=smoothstep(r*0.78,r*0.98,d);vec2 o=fract(g*0.5)*2.0;p-=o*s*k;float y=hAt(p);if(aG.x>1.5){}vP=vec3(p.x,y,p.y);` : "vP=uC.xyz+aP*uC.w;"}gl_Position=VP*vec4(vP,1.0);}`;
  var FS2 = (near) => COMMON + `HEIGHT` + LIGHTING + WATER + SANDTEX + `in vec3 vP;out vec4 o;
void main(){vec3 wp=vP,V=eye.xyz-wp;float dist=length(V);V/=dist;vec2 p=wp.xz;float px=dist*misc.x;
 float wet=0.0,salt=0.0,pathw=0.0,slide=0.0,dep=0.0,streak=0.0,green=0.0,rock=0.0,ao=1.0,svis=1.0;vec3 N;
${near ? ` vec2 uv=uvN(p);vec2 g=texture(nN,uv).xy;N=normalize(vec3(-g.x,1.0,-g.y));vec4 a=texture(cA,uv),b=texture(cB,uv);wet=a.x;salt=a.y;pathw=a.z;slide=a.w;dep=b.x;streak=b.y;green=b.z;ao=b.w;` : ` vec2 um=p/MIDW+0.5;float in2=step(abs(um.x-0.5),0.499)*step(abs(um.y-0.5),0.499);vec2 g=texture(nM,um).xy;vec3 fn=normalize(cross(dFdx(wp),dFdy(wp)));if(fn.y<0.0)fn=-fn;N=normalize(mix(fn,normalize(vec3(-g.x,1.0,-g.y)),in2));vec4 a=texture(cM,um);slide=a.x*in2;streak=a.y*in2;rock=a.z*in2;svis=mix(1.0,a.w,in2);`}
 float slope=sqrt(max(0.0,1.0-N.y*N.y))/max(N.y,0.05);
 // 大きなむら・風の筋
 float big=tnm(p*0.035*2.0).x,med=tnm(p*0.35*2.0+13.0).y,fine=tnm(p*9.0).z;vec2 w=rot2(p,-0.279);float wv=tnm(w*vec2(0.06,0.72)).x*0.6+tnm(w*vec2(0.13,1.7)+5.0).y*0.4,flat_=1.0-smoothstep(0.42,0.60,slope);
 vec3 dry=mix(DRY0,DRY1,smoothstep(0.35,0.65,big));dry=mix(dry,DRY2,smoothstep(0.4,0.7,med)*0.35);dry=mix(dry,STKD,smoothstep(0.52,0.72,wv)*flat_*0.55);dry=mix(dry,STKL,smoothstep(0.46,0.28,wv)*flat_*0.46);
 float steep=smoothstep(0.30,0.46,slope);dry=mix(dry,LEED,smoothstep(0.03,0.16,slide)*steep*0.24);dry=mix(dry,LEEL,smoothstep(0.16,1.0,slide)*0.46);dry=mix(dry,STRK,streak*0.48);dry=mix(dry,DEPC,smoothstep(0.2,0.9,dep)*0.42);float tr=pathw*(0.55+0.45*smoothstep(0.38,0.62,tnm(p*2.2).x));dry=mix(dry,PATHC,min(tr*1.1,0.8));
 // 粒のつぶつぶ：近くだけ
 float gk=1.0-smoothstep(0.0006,0.004,px);if(gk>0.0){vec4 gr=tn(p*230.0),g2=tn(p*97.0+3.0);dry*=1.0+gk*((gr.x-0.5)*0.34+(g2.y-0.5)*0.22);dry=mix(dry,dry*vec3(0.62,0.52,0.45),gk*smoothstep(0.74,0.82,gr.z)*0.6);}
 // 湿り：もとの湿り＋水ぎわ＋めざめた水脈
 float hy=wp.y-pool.x,dynw=0.0;
${near ? ` vec4 dy=texture(dynT,p/DYNW+0.5);dynw=dy.x;float lap=1.0-smoothstep(0.0,0.22,hy+(fine-0.5)*0.05);wet=max(wet*mix(0.25,1.0,pool.y),max(dynw,lap*step(-2.6,pool.x)));green*=mix(0.35,1.0,blm2.w);` : ""}
 float wn=wet+(fine-0.5)*0.10,wk=smoothstep(0.10,0.75,wn);vec3 c=mix(dry,mix(WET0,WET1,smoothstep(0.45,1.0,wn)),wk);c=mix(c,SALTC,smoothstep(0.16,0.95,salt*(0.62+0.48*smoothstep(0.38,0.62,tnm(p*1.3+31.0).y))+(fine-0.5)*0.5*sat(salt*4.0))*0.62*(1.0-wk*0.6));c=mix(c,mix(GRN,GRN2,med),green*0.75);
 if(rock>0.01)c=mix(c,rockCol(wp,slope),rock);
 // 風紋：波長 8.5cm の本物の計算から。斜面と湿りで弱まる
 float rip=(1.0-smoothstep(0.30,0.60,slope))*(1.0-smoothstep(0.30,0.80,wet))*(1.0-rock)*(1.0-0.85*pathw);
${near ? ` vec4 tk=vec4(0.5);vec2 tq=(p-prn.xz)/TRW;float tin=(1.0-smoothstep(0.40,0.49,max(abs(tq.x),abs(tq.y))));if(tin>0.0)tk=mix(vec4(0.5,0.5,0.0,0.5),texture(trT,p/TRW),tin);else tk=vec4(0.5,0.5,0.0,0.5);rip*=1.0-tk.z;` : ""}
 if(rip>0.01&&px<0.06){float f=smoothstep(0.42,0.58,tn(p*0.11*4.0).x);vec2 r1=texture(ripT,rot2(p,-0.279)/10.24).xy-0.5,r2=texture(ripT,rot2(p,-0.219)*0.71/10.24+0.3).xy-0.5;vec2 r=mix(rot2(r1,0.279),rot2(r2,0.219)*0.92,f)*2.0*0.85*rip;N=normalize(N+vec3(-r.x,0.0,-r.y));c*=1.0-0.10*rip*sat(-dot(r,vec2(0.96,0.28)))*2.0;}
${near ? ` {vec2 r=(tk.xy-0.5)*2.6;N=normalize(N+vec3(-r.x,0.0,-r.y));c*=mix(1.0,0.86,tk.z*0.8);}` : ""}
 if(gk>0.0){vec4 q=tn(p*160.0+7.0);N=normalize(N+vec3(q.x-0.5,0.0,q.y-0.5)*0.34*gk*(1.0-0.7*wk));}
 vec3 L=KD.xyz;float nl=dot(N,L),sh=near_ShadowHere*contact(wp);
 // 砂はざらついた面：横からの光でも暗く落ちにくい（Oren–Nayar の近似）
 float nv=max(dot(N,V),0.03),s=dot(L,V)-nl*nv,tt=s>0.0?1.0/max(max(nl,nv),0.05):1.0,on=sat(nl)*(0.80+0.30*s*tt*(1.0-wk));vec3 r=c*(KC.rgb*on*sh+ambient(N,ao)+dynLight(wp,N));
${near ? ` float lp=dy.y*lampAt(p);r+=c*LAMPC*lp*2.6;` : ""}
 // 湿った砂の照り、乾いた粒のきらめき
 vec3 H=normalize(L+V);float rg=mix(0.60,0.30,wk),fr=0.03+0.97*pow(1.0-sat(dot(V,H)),5.0);r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),rg)*fr*0.25*(0.25+1.6*wk);if(wk>0.0){vec3 R=reflect(-V,N);r+=skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*(0.02+0.30*pow(1.0-nv,5.0))*wk*wk*ao*0.9;}
 if(px<0.012&&blm2.y>0.0){vec2 gp=p*160.0;ivec2 ci=ivec2(floor(gp));vec4 h=hash4(cell(ci));if(h.w>0.965){vec3 fnr=normalize(vec3(h.x-0.5,0.65,h.y-0.5));float sp=pow(sat(dot(normalize(fnr+N*0.6),H)),420.0);vec2 e=fract(gp)-0.5;r+=KC.rgb*sh*sp*exp(-dot(e,e)*14.0)*3.0*blm2.y*(1.0-smoothstep(0.004,0.012,px))*(1.0-wk);}}
${near ? ` if(hy<0.0&&pool.x>-2.6){float ca=caust(p,eye.w)*exp(hy*0.55)*smoothstep(0.0,-0.10,hy);r+=c*KC.rgb*sh*ca*max(L.y,0.12)*2.6;r=underwater(r,wp,c);}if(pool.w>0.5&&hy<-0.02)discard;` : ""}
 o=vec4(fin(r,wp),0.0);}`;
  var SHV = COMMON + `HEIGHT
layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;uniform mat4 uVP;void main(){vec2 p=aI.xy+aG*32.0*aI.z;gl_Position=uVP*vec4(p.x,hAt(p),p.y,1.0);}`;
  var TRW = 16;
  var DYNW = 128;
  var half = (a, n, k) => {
    const m = n >> 1, o = a instanceof Uint8Array ? new Uint8Array(m * m * k) : new Float32Array(m * m * k);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) {
      const q = (j * 2 * n + i * 2) * k + c;
      o[(j * m + i) * k + c] = (a[q] + a[q + k] + a[q + n * k] + a[q + n * k + k]) * 0.25;
    }
    return o;
  };
  function mipTex(a, n, k, { wrap: wrap2 = null, aniso = 4 } = {}) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const u8 = a instanceof Uint8Array, F = u8 ? [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE] : k === 1 ? [gl.R16F, gl.RED, gl.FLOAT] : [gl.RG16F, gl.RG, gl.FLOAT];
    gl.texImage2D(gl.TEXTURE_2D, 0, F[0], n, n, 0, F[1], F[2], a);
    if (u8) gl.generateMipmap(gl.TEXTURE_2D);
    else for (let l = 1, m = n, b = a; m > 1; l++) {
      b = half(b, m, k);
      m >>= 1;
      gl.texImage2D(gl.TEXTURE_2D, l, F[0], m, m, 0, F[1], F[2], b);
    }
    const P2 = (q, v) => gl.texParameteri(gl.TEXTURE_2D, q, v);
    P2(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    P2(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    P2(gl.TEXTURE_WRAP_S, wrap2 || gl.CLAMP_TO_EDGE);
    P2(gl.TEXTURE_WRAP_T, wrap2 || gl.CLAMP_TO_EDGE);
    const e = gl.getExtension("EXT_texture_filter_anisotropic");
    if (e && aniso) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return { t, w: n, h: n, target: gl.TEXTURE_2D };
  }
  var grad = (T) => {
    const { N: N2, c, h } = T, o = new Float32Array(N2 * N2 * 2), s = 1 / (2 * c);
    for (let j = 0; j < N2; j++) {
      const a = Math.max(0, j - 1) * N2, b = Math.min(N2 - 1, j + 1) * N2, r = j * N2;
      for (let i = 0; i < N2; i++) {
        const l = i ? i - 1 : 0, q = i < N2 - 1 ? i + 1 : i;
        o[(r + i) * 2] = (h[r + q] - h[r + l]) * s;
        o[(r + i) * 2 + 1] = (h[b + i] - h[a + i]) * s;
      }
    }
    return o;
  };
  function makeGround(tx, P2, R) {
    const n = W.near, m = P2 ? P2.meta : null, one = new Uint8Array([0, 0, 0, 255]), u8 = (d, N2) => mipTex(view(P2, d), N2, 4);
    tx.hN = tex2D({ w: n.N, h: n.N, ifmt: gl.R32F, fmt: gl.RED, type: gl.FLOAT, data: n.h, min: gl.NEAREST, mag: gl.NEAREST });
    tx.nN = mipTex(grad(n), n.N, 2);
    tx.cA = m ? u8(m.cA.d, m.cA.N) : mipTex(new Uint8Array(4), 1, 4);
    tx.cB = m ? u8(m.cB.d, m.cB.N) : mipTex(one, 1, 4);
    tx.ripT = R || mipTex(new Uint8Array([128, 128, 128, 255]), 1, 4, { wrap: gl.REPEAT });
    if (W.mid) {
      tx.nM = mipTex(grad(W.mid), W.mid.N, 2);
      tx.cM = u8(m.cM.d, m.cM.N);
    }
    const H = heightSrc(), fill = (s, near) => s.replaceAll("HEIGHT", H + `
const float DYNW=${DYNW.toFixed(1)},TRW=${TRW.toFixed(1)},MIDW=${W.mid ? (W.mid.N * W.mid.c).toFixed(3) : "1.0"};uniform float uR;
#define misc2x uR
`).replaceAll("near_ShadowHere", near ? "shadowAt(wp,N)" : "mix(1.0,min(svis,1.0),KD.w)");
    const pN = new Program("sand", fill(VS3(true)), fill(FS2(true), true)), pF = W.mid ? new Program("dunes", fill(VS3(false)), fill(FS2(false), false)) : null, pS = new Program("sandSh", fill(SHV), "out vec4 o;void main(){o=vec4(1.0);}");
    const v = [], I = [];
    for (let j = 0; j <= 32; j++) for (let i = 0; i <= 32; i++) v.push(i / 32, j / 32);
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
      const a = j * 33 + i;
      i + j & 1 ? I.push(a, a + 33, a + 1, a + 1, a + 33, a + 34) : I.push(a, a + 33, a + 34, a, a + 34, a + 1);
    }
    const vb = buf(new Float32Array(v)), ib = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), inst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferData(gl.ARRAY_BUFFER, 16 * 1024, gl.DYNAMIC_DRAW);
    const va = vao([{ loc: 0, buf: vb, size: 2 }, { loc: 1, buf: inst, size: 4, div: 1 }], ib), data = new Float32Array(4 * 1024);
    const half2 = n.N / 2 * n.c, top = 32, lv = Math.round(Math.log2(top * 2 / (32 * 0.25))), bb = /* @__PURE__ */ new Map(), bound = (x, z, s) => {
      const k = x * 4096 + z + s * 1e8;
      let b = bb.get(k);
      if (!b) {
        let lo = 1e9, hi = -1e9;
        const st2 = Math.max(n.c, s / 24);
        for (let j = 0; j <= s; j += st2) for (let i = 0; i <= s; i += st2) {
          const h = W.H(x + i, z + j);
          if (h < lo) lo = h;
          if (h > hi) hi = h;
        }
        b = [lo - 0.4, hi + 0.4];
        bb.set(k, b);
      }
      return b;
    };
    const pick = (eye, pl, r0, bias = 0) => {
      let c = 0;
      const go = (x, z, L) => {
        const s = 8 * 2 ** L, b = bound(x, z, s);
        if (!inBox(pl, [x, b[0], z], [x + s, b[1], z + s])) return;
        const dx = Math.max(x - eye[0], 0, eye[0] - x - s), dz = Math.max(z - eye[2], 0, eye[2] - z - s), dy = Math.max(b[0] - eye[1], 0, eye[1] - b[1]), d = Math.hypot(dx, dy, dz);
        if (L > bias && d < r0 * 2 ** (L - 1)) {
          const h = s / 2;
          go(x, z, L - 1);
          go(x + h, z, L - 1);
          go(x, z + h, L - 1);
          go(x + h, z + h, L - 1);
        } else if (c < 1024) data.set([x, z, s / 32, L], 4 * c++);
      };
      for (let z = -half2; z < half2; z += 64) for (let x = -half2; x < half2; x += 64) go(x, z, lv);
      return c;
    };
    const far = m && m.dune ? m.dune.map((k) => ({ ...k, va: vao([{ loc: 0, buf: buf(view(P2, k.p)), size: 3, type: gl.SHORT, norm: true, stride: 8 }], buf(view(P2, k.i), gl.ELEMENT_ARRAY_BUFFER)), it: k.i.t === "Uint32Array" ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT })) : [];
    const draw = (cam, r0 = 22, bias = 0) => {
      let t = 0;
      const c = pick(cam.eye, cam.pl, r0, bias);
      if (c) {
        gl.bindBuffer(gl.ARRAY_BUFFER, inst);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c * 4));
        const L = pN.use(tx);
        gl.uniform1f(L.uR, r0);
        gl.bindVertexArray(va);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c);
        t += c * I.length / 3;
      }
      if (pF) {
        const L = pF.use(tx);
        for (const k of far) {
          if (!inBox(cam.pl, k.lo, k.hi)) continue;
          gl.uniform4f(L.uC, ...k.c, k.h);
          gl.bindVertexArray(k.va);
          gl.drawElements(gl.TRIANGLES, k.i.n, k.it, 0);
          t += k.i.n / 3;
        }
      }
      gl.disable(gl.CULL_FACE);
      return t;
    };
    const shadow = (vp) => {
      let c = 0;
      for (let z = -half2; z < half2; z += 16) for (let x = -half2; x < half2; x += 16) data.set([x, z, 0.5, 0], 4 * c++);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c * 4));
      const L = pS.use({ hN: tx.hN });
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(va);
      gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c);
    };
    void NRIP;
    return { draw, shadow };
  }

  // src/princess/rig.js
  var wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var qx = (t) => [Math.sin(t / 2), 0, 0, Math.cos(t / 2)];
  var qy = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)];
  var qz = (t) => [0, 0, Math.sin(t / 2), Math.cos(t / 2)];
  var mul = Q.mul;
  var D2 = Math.PI / 180;
  var nlerp = (a, b, t) => {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = [0, 1, 2, 3].map((i) => a[i] * (1 - t) + b[i] * t * s), l = Math.hypot(...q);
    return q.map((v) => v / l);
  };
  var fromAxes = (x, y, z) => {
    const t = x[0] + y[1] + z[2];
    if (t > 0) {
      const s2 = Math.sqrt(t + 1) * 2;
      return [(y[2] - z[1]) / s2, (z[0] - x[2]) / s2, (x[1] - y[0]) / s2, s2 / 4];
    }
    if (x[0] > y[1] && x[0] > z[2]) {
      const s2 = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
      return [s2 / 4, (y[0] + x[1]) / s2, (z[0] + x[2]) / s2, (y[2] - z[1]) / s2];
    }
    if (y[1] > z[2]) {
      const s2 = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
      return [(y[0] + x[1]) / s2, s2 / 4, (z[1] + y[2]) / s2, (z[0] - x[2]) / s2];
    }
    const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
    return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
  };
  var inv = (q) => [-q[0], -q[1], -q[2], q[3]];
  var aim = (d, f) => {
    const y = V.norm(V.mul(d, -1));
    let z = V.norm(V.mad(f, y, -V.dot(f, y)));
    const x = V.cross(y, z);
    return fromAxes(x, y, z);
  };
  var AH = 0.066;
  var BALL = [0, -AH, 0.112];
  var HEEL = [0, -AH + 3e-3, -0.048];
  var ARM0 = { p: 0, a: 0, t: 0, e: 0, w: 0, r: 0, x: 0 };
  var Rig = class {
    constructor(m) {
      this.m = m;
      this.names = m.bones;
      this.B = Object.fromEntries(m.bones.map((b, i) => [b, i]));
      this.par = m.parent;
      this.rest = m.bones.map((b) => m.rest[b]);
      this.R = m.bones.map(() => Q.id());
      this.T = this.rest.map((r) => r.slice());
      this.dq = new Float32Array(m.bones.length * 8);
      this.ph0 = m.rest.pelvis[1] - 0.01;
      this.off = this.rest.map((r, i) => m.parent[i] < 0 ? r : V.sub(r, this.rest[m.parent[i]]));
      const B = this.B;
      this.leg = ["L", "R"].map((s) => {
        const h = this.rest[B["hip." + s]], k = this.rest[B["knee." + s]], a = this.rest[B["ankle." + s]];
        return { h: B["hip." + s], k: B["knee." + s], a: B["ankle." + s], l1: V.dist(h, k), l2: V.dist(k, a), q1: inv(aim(V.sub(k, h), [0, 0, 1])), q2: inv(aim(V.sub(a, k), [0, 0, 1])) };
      });
      this.p = [0, 0, 0];
      this.yaw = 0;
      this.v = 0;
      this.om = 0;
      this.ph = 0;
      this.time = 0;
      this.feet = [0, 1].map((i) => ({ s: i ? -1 : 1, on: true, x: 0, z: 0, yaw: 0, t: 0, u: 0, from: [0, 0, 0], fy: 0, a: [0, 0, 0], q: Q.id(), w: 1, pit: 0, dur: 0.34, hit: false, pl: 1, far: false }));
      this.py = 0;
      this.pvy = 0;
      this.lat = 0;
      this.lean = 0;
      this.moving = false;
      this.run = 0;
      this.look = [0, 0];
      this.lookT = [0, 0];
      this.arm = [{ ...ARM0 }, { ...ARM0 }];
      this.armT = [null, null];
      this.armK = 9;
      this.bend = 0;
      this.bendT = 0;
      this.spin = 0;
      this.steps = [];
      this.carry = false;
      this.fa = ["L", "R"].map((n) => V.norm(V.sub(this.rest[this.B["elbow." + n]], this.rest[this.B["wrist." + n]])));
      this.acc = 0;
    }
    place(x, z, yaw) {
      this.p = [x, PW.H(x, z), z];
      this.yaw = yaw;
      this.v = this.om = 0;
      for (const f of this.feet) {
        const [fx, fz] = this.home(f);
        f.x = fx;
        f.z = fz;
        f.yaw = yaw;
        f.on = true;
        f.u = 0.3;
        this.setFoot(f, 0, 0);
      }
      this.py = this.p[1] + this.ph0;
      this.pvy = 0;
    }
    home(f, x = this.p[0], z = this.p[2], yaw = this.yaw, wd = 0.092) {
      const c = Math.cos(yaw), s = Math.sin(yaw), lx = f.s * wd, lz = 0.02 + f.s * 0.028;
      return [x + c * lx + s * lz, z - s * lx + c * lz];
    }
    // 地面に置いた足：かかと・つま先を軸にした傾きから足首の位置を出す
    setFoot(f, pit) {
      const n = PW.N(f.x, f.z), y = PW.H(f.x, f.z), fw = [Math.sin(f.yaw), 0, Math.cos(f.yaw)], z = V.norm(V.mad(fw, n, -V.dot(fw, n))), base = fromAxes(V.cross(n, z), n, z), q = pit ? mul(base, qx(pit)) : base, piv = pit > 0 ? BALL : HEEL, flat = [f.x + n[0] * AH, y + n[1] * AH, f.z + n[2] * AH], w = V.add(flat, Q.rot(base, piv));
      f.a = pit ? V.sub(w, Q.rot(q, piv)) : flat;
      f.q = q;
      f.pit = pit;
    }
    // want：{yaw, v}。yaw が null なら向きはそのまま
    move(dt, want) {
      this.time += dt;
      const e = want.yaw == null ? 0 : wrap(want.yaw - this.yaw), slow = 1 - sstep(0.5, 1.7, Math.abs(e)) * 0.86, mx = lerp(4.6, 3.4, this.run);
      let w = clamp(e * 6.5, -mx, mx);
      if (this.spin) {
        w = this.spin;
      }
      this.om += clamp(w - this.om, -34 * dt, 34 * dt);
      this.yaw = wrap(this.yaw + this.om * dt);
      const sl = PW.Hn(this.p[0], this.p[2]), g0 = sl[1] * Math.sin(this.yaw) + sl[2] * Math.cos(this.yaw);
      this.gs = (this.gs || 0) + (g0 - (this.gs || 0)) * (1 - Math.exp(-dt * 7));
      const ga = Math.abs(this.gs), tv = want.v * slow * (1 - (this.gs > 0 ? 0.27 : 0.23) * sstep(0.1, 0.6, ga)), a = clamp(tv - this.v, -6.5 * dt, 3.6 * dt);
      this.v = Math.max(0, this.v + a);
      this.acc += (a / Math.max(dt, 1e-4) - this.acc) * (1 - Math.exp(-dt * 6));
      this.run = sstep(1.7, 2.9, this.v);
      const f = [Math.sin(this.yaw), Math.cos(this.yaw)];
      this.p[0] += f[0] * this.v * dt;
      this.p[2] += f[1] * this.v * dt;
      this.p[1] = PW.H(this.p[0], this.p[2]);
      const go = this.v > 0.16 || want.v > 0.05;
      const cad = 0.74 + 0.3 * this.v + 0.62 * ga * sstep(0.4, 1.8, this.v), duty = lerp(0.64, 0.44, sstep(0.8, 2.8, this.v)), L = this.v / cad;
      this.duty = duty;
      this.cad = cad;
      const [A, B] = this.feet;
      if (go && !this.moving) {
        const sw = !A.on ? 0 : !B.on ? 1 : this.back(A) < this.back(B) ? 0 : 1, F = this.feet[sw];
        const p = F.on ? duty : duty + F.t * (1 - duty);
        F.pl = duty;
        this.ph = (p + sw * 0.5) % 1;
        this.feet[1 - sw].on = true;
        this.moving = true;
      } else if (!go && this.moving) {
        this.moving = false;
        for (const F of this.feet) if (!F.on) F.dur = 0.3;
      }
      this.steps.length = 0;
      if (this.moving) {
        this.ph = (this.ph + cad * dt) % 1;
        for (let i = 0; i < 2; i++) {
          const F = this.feet[i], p = (this.ph + i * 0.5) % 1;
          if (F.on && F.far && p < duty) {
            this.lift(F);
            F.pl = p;
          }
          F.far = false;
          if (p < duty && !(!F.on && F.pl < duty && p >= F.pl)) {
            if (!F.on) {
              F.on = true;
              this.steps.push(F);
            }
            F.u = p / duty;
            const strike = this.landPit() * (1 - sstep(0, 0.2, F.u)), off = 38 * D2 * sstep(0.3, 1.5, this.v) * sstep(0.56, 1, F.u) ** 1.3;
            this.setFoot(F, strike + off);
          } else {
            if (F.on) {
              this.lift(F);
              F.pl = p;
            }
            F.t = clamp((p - F.pl) / (1 - F.pl), 0, 1);
            const Tr = (1 - p) / cad, y1 = this.yaw + this.om * Tr * 0.6, g = [Math.sin(y1), Math.cos(y1)], ahead = this.v * Tr + duty * L * (0.47 + clamp(this.gs, -0.7, 0.7) * (this.gs > 0 ? 0.2 : 0.42)), wd = lerp(0.075, 0.05, this.run);
            F.tx = this.p[0] + g[0] * ahead + g[1] * F.s * wd;
            F.tz = this.p[2] + g[1] * ahead - g[0] * F.s * wd;
            F.tyaw = y1 + F.s * 0.05;
            this.swing(F, 0.055 + 0.075 * this.run + 0.02 * this.v, this.landPit());
          }
        }
      } else {
        const wait = !A.on || !B.on;
        for (const F of this.feet) if (!F.on) {
          F.t += dt / F.dur;
          const h = this.home(F, this.p[0], this.p[2], this.yaw + this.om * 0.12);
          F.tx = h[0];
          F.tz = h[1];
          F.tyaw = this.yaw + this.om * 0.12 + F.s * 0.1;
          if (F.t >= 1) {
            F.on = true;
            F.x = F.tx;
            F.z = F.tz;
            F.yaw = F.tyaw;
            F.u = 0.4;
            this.setFoot(F, 0);
            this.steps.push(F);
          } else this.swing(F, 0.05, 0);
        } else this.setFoot(F, F.pit * Math.exp(-dt * 10) < 0.01 ? 0 : F.pit * Math.exp(-dt * 10));
        if (!wait) {
          let b = null, m = 0;
          for (const F of this.feet) {
            const h = this.home(F), k = Math.hypot(F.x - h[0], F.z - h[1]) / 0.075 + Math.abs(wrap(F.yaw - this.yaw)) / 0.42;
            if (k > 1 && k > m) {
              m = k;
              b = F;
            }
          }
          if (b) {
            this.lift(b);
            b.t = 0;
            b.dur = Math.abs(this.om) > 1.5 ? 0.19 : 0.33;
            b.tx = b.x;
            b.tz = b.z;
            b.tyaw = b.yaw;
          }
        }
      }
      this.body(dt);
    }
    // 着地の足首：平らな所はかかとから、下りはつま先から
    landPit() {
      return lerp(-14 * (1 - this.run * 0.6), 20, sstep(0.08, 0.42, -(this.gs || 0))) * D2 * sstep(0.5, 1.4, this.v);
    }
    back(F) {
      return (F.x - this.p[0]) * Math.sin(this.yaw) + (F.z - this.p[2]) * Math.cos(this.yaw);
    }
    lift(F) {
      F.on = false;
      F.from = F.a.slice();
      F.q0 = F.q;
      F.pit0 = F.pit;
      F.t = 0;
      F.yaw0 = F.yaw;
    }
    swing(F, h, land) {
      const t = F.t, s = t * t * (3 - 2 * t) * 0.65 + t * 0.35;
      const o = { x: F.x, z: F.z, yaw: F.yaw };
      F.x = F.tx;
      F.z = F.tz;
      F.yaw = F.tyaw;
      this.setFoot(F, land);
      const a1 = F.a, q1 = F.q;
      F.x = F.tx;
      F.z = F.tz;
      F.a = V.lerp(F.from, a1, s);
      F.a[1] += h * Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 1.2;
      F.a[1] = Math.max(F.a[1], PW.H(F.a[0], F.a[2]) + AH + 3e-3 + 0.03 * Math.sin(Math.PI * t));
      F.q = nlerp(F.q0, q1, sstep(0.05, 0.95, t));
      if (t < 1) {
        F.pit = lerp(F.pit0, land, t);
      }
      void o;
    }
    // 骨盤から上
    body(dt) {
      const k = (r) => 1 - Math.exp(-dt * r), yaw = this.yaw, c = Math.cos(yaw), s = Math.sin(yaw), run = this.run, mv = sstep(0.1, 1.2, this.v), ph = this.ph * TAU, B = this.B, R = this.R, T = this.T, t = this.time;
      const idle = 1 - mv, wS = (F) => F.on ? 1 : 0, wl = wS(this.feet[0]), wr = wS(this.feet[1]);
      const lt = (wl - wr) * lerp(0.016, 0.022, mv) + idle * 0.014 * Math.sin(t * 0.72);
      this.lat += (lt - this.lat) * k(8);
      const slope = PW.Hn(this.p[0], this.p[2]), gs = slope[1] * s + slope[2] * c;
      this.lean += (0.035 * mv + 0.1 * run + clamp(this.acc * 0.028, -0.1, 0.12) + clamp(gs, -0.5, 0.5) * 0.2 - this.lean) * k(5);
      this.bend += (this.bendT - this.bend) * k(4.5);
      const px = this.p[0] + c * this.lat + s * (0.02 * run - this.bend * 0.1), pz = this.p[2] - s * this.lat + c * (0.02 * run - this.bend * 0.1);
      const gy = this.p[1], ga = Math.abs(this.gs || 0);
      const bob = mv * lerp(-0.011 * Math.cos(2 * ph - 0.5), 0.026 * Math.cos(2 * ph + 0.7), run);
      let y = gy + this.ph0 - 0.018 * mv - 0.022 * run + bob - this.bend * 0.1 + idle * 25e-4 * Math.sin(t * 1.5) - mv * ga * (this.gs > 0 ? 0.075 : 0.13);
      const roll = (wr - wl) * 0.03 * mv + this.lat * idle * 1.6, twist = mv * lerp(0.09, 0.13, run) * Math.sin(ph + 1.35);
      this._roll = (this._roll || 0) + (roll - (this._roll || 0)) * k(9);
      R[B.pelvis] = mul(qy(yaw + twist), mul(qx(this.lean * 0.45 + this.bend * 0.5), qz(this._roll)));
      const hip = this.leg.map((G) => Q.rot(R[B.pelvis], this.off[G.h])), over = (i, y2) => {
        const F = this.feet[i], G = this.leg[i], h = hip[i], dx = F.a[0] - px - h[0], dz = F.a[2] - pz - h[2], m = (G.l1 + G.l2) * 0.994;
        return y2 + h[1] - F.a[1] - Math.sqrt(Math.max(0.05, m * m - dx * dx - dz * dz));
      };
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i];
        if (!F.on || F.u < 0.45 || !this.moving) continue;
        const mx = 64 * D2;
        for (let q = 0; q < 8 && F.pit < mx && over(i, y) > 0; q++) this.setFoot(F, Math.min(mx, Math.max(0, F.pit) + 5 * D2));
      }
      if (this.moving) for (let i = 0; i < 2; i++) {
        const F = this.feet[i], K2 = this.feet[1 - i];
        if (F.on && F.u > 0.4 && (K2.on || K2.t > 0.55) && over(i, y) > 0.045) F.far = true;
      }
      let lim = y;
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i], o = over(i, y);
        if (o > 0) lim = Math.min(lim, y - o * (F.on ? 1 : sstep(0.25, 1, F.t)));
      }
      lim -= mv * sstep(0.12, 0.45, ga) * 0.017 * (1 - Math.cos(2 * ph + 0.15));
      const p0 = this.py;
      this.py += (lim - this.py) * k(lim < this.py ? 26 : 13);
      if (Math.abs(this.py - lim) > 0.3) this.py = lim;
      for (let i = 0; i < 2; i++) if (this.feet[i].on) {
        const o = over(i, this.py);
        if (o > 0) this.py -= o;
      }
      this.pvy = (this.py - p0) / Math.max(dt, 1e-3);
      T[B.pelvis] = [px, this.py, pz];
      const up = this.lean * 0.55 + this.bend * 0.75 + 0.01 * Math.sin(t * 1.45), ct = -twist * 1.75, rr = -this._roll * 1.3;
      this.fk(B.spine1, mul(qy(ct * 0.3), mul(qx(up * 0.35), qz(rr * 0.4))));
      this.fk(B.chest, mul(qy(ct * 0.4), mul(qx(up * 0.35), qz(rr * 0.4))));
      this.fk(B.upperchest, mul(qy(ct * 0.3), qx(up * 0.3 - 0.02)));
      this.look[0] += (clamp(this.lookT[0], -1.1, 1.1) - this.look[0]) * k(4.5);
      this.look[1] += (clamp(this.lookT[1], -0.55, 0.5) - this.look[1]) * k(4.5);
      const hd = mul(qy(yaw + this.look[0] * 0.85), mul(qx(-this.look[1] * 0.8 + this.lean * 0.25 + this.bend * 0.25), qz(-this._roll * 0.5 + this.look[0] * -0.08 + idle * 0.03 * Math.sin(t * 0.55))));
      const uc = R[B.upperchest];
      this.fkw(B.neck, nlerp(uc, hd, 0.45));
      this.fkw(B.head, hd);
      const sw = Math.sin(ph + 0.35) * mv;
      for (let i = 0; i < 2; i++) {
        const g = i ? -1 : 1, n = i ? ".R" : ".L", A = this.arm[i], base = { p: 2 + 4 * mv + g * -1 * sw * lerp(17, 30, run), a: 3 + 3 * run + 1.2 * Math.sin(t * 0.9 + i), t: 4 + 10 * run, e: 9 + 9 * mv + 44 * run + g * -1 * sw * lerp(7, 12, run), w: 4, r: 0, x: 0 }, tg = this.armT[i] ? { ...base, ...this.armT[i] } : i || !this.carry ? base : { p: 14 + 3 * run - sw * 5, a: 21, t: 12, e: 62 + 4 * sw, w: -8, r: 55, x: 0.4 };
        const kk = this.armT[i] ? k(this.armK) : k(mv > 0.5 ? 14 : 7);
        for (const q in A) A[q] += (tg[q] - A[q]) * kk;
        const lift = clamp((A.a - 50) / 100, 0, 1) + clamp((A.p - 60) / 120, 0, 1);
        this.fk(B["clavicle" + n], qz(g * lift * 0.3));
        this.fk(B["shoulder" + n], mul(qz(g * A.a * D2 * 0.9), mul(qx(-A.p * D2), mul(qz(g * A.a * D2 * 0.1), qy(-g * A.t * D2)))));
        this.fk(B["elbow" + n], mul(qx(-A.e * D2), mul(qz(-g * 0.24 * (1 - A.x)), Q.axis(this.fa[i], -g * A.r * D2))));
        this.fk(B["wrist" + n], qx(-A.w * D2));
      }
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i], G = this.leg[i], h = V.add(T[B.pelvis], Q.rot(R[B.pelvis], this.off[G.h]));
        let d = V.sub(F.a, h), l = V.len(d);
        const lm = clamp(l, 0.28, (G.l1 + G.l2) * 0.9985), u = V.mul(d, 1 / l);
        const fy = yaw + wrap(F.yaw - yaw) * 0.5 + F.s * 0.1, fw = [Math.sin(fy), 0.25, Math.cos(fy)], pl = V.norm(V.mad(fw, u, -V.dot(fw, u))), a = (G.l1 * G.l1 + lm * lm - G.l2 * G.l2) / (2 * lm), b = Math.sqrt(Math.max(0, G.l1 * G.l1 - a * a)), kn = V.add(h, V.add(V.mul(u, a), V.mul(pl, b))), an = V.mad(h, u, lm);
        T[G.h] = h;
        R[G.h] = mul(aim(V.sub(kn, h), pl), G.q1);
        T[G.k] = kn;
        R[G.k] = mul(aim(V.sub(an, kn), pl), G.q2);
        T[G.a] = an;
        R[G.a] = F.q;
      }
      this.pack();
    }
    fk(b, q) {
      const p = this.par[b];
      this.R[b] = mul(this.R[p], q);
      this.T[b] = V.add(this.T[p], Q.rot(this.R[p], this.off[b]));
    }
    fkw(b, q) {
      const p = this.par[b];
      this.R[b] = q;
      this.T[b] = V.add(this.T[p], Q.rot(this.R[p], this.off[b]));
    }
    put(i, q, t) {
      const o = i * 8, D_ = this.dq;
      D_[o] = q[0];
      D_[o + 1] = q[1];
      D_[o + 2] = q[2];
      D_[o + 3] = q[3];
      const e = mul([t[0], t[1], t[2], 0], q);
      D_[o + 4] = e[0] / 2;
      D_[o + 5] = e[1] / 2;
      D_[o + 6] = e[2] / 2;
      D_[o + 7] = e[3] / 2;
    }
    pack() {
      for (let i = 0; i < this.R.length; i++) this.put(i, this.R[i], V.sub(this.T[i], Q.rot(this.R[i], this.rest[i])));
    }
    // 基本姿勢の点を、骨 b について動かした世界の位置
    pt(b, p) {
      return V.add(this.T[b], Q.rot(this.R[b], V.sub(p, this.rest[b])));
    }
  };

  // src/princess/cloth.js
  var TW = 48;
  var D3 = (X, a, b) => Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]);
  var Grid = class {
    // T：形の手本（付け根の座標系）, R：布の寸法を決める形, pin：留める段の数
    constructor(nu, nv, wrap2, T, R, pin, k) {
      this.nu = nu;
      this.nv = nv;
      this.wrap = wrap2;
      this.T = T;
      this.pin = pin;
      const n = this.n = nu * nv;
      this.x = new Float32Array(n * 3);
      this.o = new Float32Array(n * 3);
      this.tw = new Float32Array(n * 3);
      this.p0 = new Float32Array(nu * pin * 3);
      this.first = true;
      this.k = { ks0: 0.1, ks1: 4e-3, drag: 0.55, lift: 1, g: 6.5, mx: 7, ...k };
      const c = [], id = (i, j) => j * nu + (i % nu + nu) % nu, ok = (i) => wrap2 || i >= 0 && i < nu, add = (a, b, s) => {
        if (a < nu * pin && b < nu * pin) return;
        c.push([a, b, D3(R, a, b), s]);
      };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        if (j && ok(i + 1)) add(id(i, j), id(i + 1, j), 0.85);
        if (j + 1 < nv) {
          add(id(i, j), id(i, j + 1), 1);
          if (ok(i + 1)) {
            add(id(i, j), id(i + 1, j + 1), 0.3);
            add(id(i + 1, j), id(i, j + 1), 0.3);
          }
        }
        if (j + 2 < nv) add(id(i, j), id(i, j + 2), 0.12);
        if (j && ok(i + 2)) add(id(i, j), id(i + 2, j), 0.06);
      }
      this.nc = c.length;
      this.ca = new Uint16Array(c.map((q) => q[0]));
      this.cb = new Uint16Array(c.map((q) => q[1]));
      this.cl = new Float32Array(c.map((q) => q[2]));
      this.ck = new Float32Array(c.map((q) => q[3]));
    }
    // 手本を世界へ置いた this.tw を作り終えてから呼ぶ。hit(k)：1点の当たり
    step(h, sub, air, t, hit, far) {
      const { nu, nv, x: X, o: O, tw: TWx, pin, n, wrap: wrap2, k: K2 } = this, np = nu * pin;
      let mv = 0;
      for (let i = 0; i < np * 3; i += 3) mv = Math.max(mv, Math.abs(X[i] - TWx[i]) + Math.abs(X[i + 2] - TWx[i + 2]));
      if (this.first || mv > 1.2) {
        X.set(TWx);
        O.set(TWx);
        this.p0.set(TWx.subarray(0, np * 3));
        this.first = false;
      }
      const { ca, cb, cl, ck, nc, p0 } = this;
      for (let s = 1; s <= sub; s++) {
        const f = s / sub;
        for (let i = 0; i < np * 3; i++) {
          X[i] = p0[i] + (TWx[i] - p0[i]) * f;
          O[i] = X[i];
        }
        for (let j = pin; j < nv; j++) {
          const sj = j / (nv - 1), ks = lerp(K2.ks0, K2.ks1, sstep(0.05, 0.7, sj)) * h * 240, gu = 0.75 + 0.25 * Math.sin(t * 2.1 + sj * 4), wx = air[0] * gu, wz = air[2] * gu, wy = air[1];
          for (let i = 0; i < nu; i++) {
            const k = (j * nu + i) * 3, il = (j * nu + (wrap2 ? (i + nu - 1) % nu : Math.max(0, i - 1))) * 3, ir = (j * nu + (wrap2 ? (i + 1) % nu : Math.min(nu - 1, i + 1))) * 3, iu = k - nu * 3;
            const vx = (X[k] - O[k]) / h, vy = (X[k + 1] - O[k + 1]) / h, vz = (X[k + 2] - O[k + 2]) / h;
            const ax = X[ir] - X[il], ay = X[ir + 1] - X[il + 1], az = X[ir + 2] - X[il + 2], bx = X[k] - X[iu], by = X[k + 1] - X[iu + 1], bz = X[k + 2] - X[iu + 2];
            let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
            const l = Math.hypot(nx, ny, nz) || 1;
            nx /= l;
            ny /= l;
            nz /= l;
            const vn = (wx - vx) * nx + (wy - vy) * ny + (wz - vz) * nz, fn = clamp(vn * (0.8 + 0.5 * Math.abs(vn)), -16, 16) * K2.lift, dg = K2.drag;
            const x = X[k], y = X[k + 1], z = X[k + 2];
            X[k] += clamp(vx + (nx * fn + (wx - vx) * dg) * h, -K2.mx, K2.mx) * h + (TWx[k] - x) * ks;
            X[k + 1] += clamp(vy + (ny * fn + (wy - vy) * dg - K2.g) * h, -K2.mx, K2.mx) * h + (TWx[k + 1] - y) * ks;
            X[k + 2] += clamp(vz + (nz * fn + (wz - vz) * dg) * h, -K2.mx, K2.mx) * h + (TWx[k + 2] - z) * ks;
            O[k] = x;
            O[k + 1] = y;
            O[k + 2] = z;
          }
        }
        for (let e = 0; e < nc; e++) {
          const a = ca[e], b = cb[e], i = a * 3, j = b * 3, dx = X[j] - X[i], dy = X[j + 1] - X[i + 1], dz = X[j + 2] - X[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, wa = a < np ? 0 : 1, wb = b < np ? 0 : 1, m = (l - cl[e]) / l * ck[e] / (wa + wb);
          X[i] += dx * m * wa;
          X[i + 1] += dy * m * wa;
          X[i + 2] += dz * m * wa;
          X[j] -= dx * m * wb;
          X[j + 1] -= dy * m * wb;
          X[j + 2] -= dz * m * wb;
        }
        for (let i = np; i < n; i++) hit(X, i, O);
      }
      p0.set(TWx.subarray(0, np * 3));
      void far;
    }
    put(d, row) {
      const { nu, nv, x } = this;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const o = ((row + j) * TW + i) * 4, k = (j * nu + i) * 3;
        d[o] = x[k];
        d[o + 1] = x[k + 1];
        d[o + 2] = x[k + 2];
      }
    }
  };
  var place = (G, q, org, c) => {
    const [x, y, z, w] = q, m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], T = G.T, o = G.tw;
    for (let i = 0; i < T.length; i += 3) {
      const a = T[i] - c[0], b = T[i + 1] - c[1], d = T[i + 2] - c[2];
      o[i] = org[0] + m[0] * a + m[3] * b + m[6] * d;
      o[i + 1] = org[1] + m[1] * a + m[4] * b + m[7] * d;
      o[i + 2] = org[2] + m[2] * a + m[5] * b + m[8] * d;
    }
  };
  var SK = { nu: 40, nv: 13, L: 0.925 };
  var OV = { nu: 44, nv: 14, L: 0.955 };
  var SL = { nu: 14, nv: 8 };
  var VL = { nu: 13, nv: 18, L: 1.32 };
  var SA = { nu: 3, nv: 12 };
  var ROW = { sk: 0, ov: 13, sl: 27, sr: 35, vl: 43, s0: 61, s1: 73, n: 85 };
  var Dress = class {
    constructor(rig, meta) {
      this.rig = rig;
      const w = meta.waist, wr = w.r, c = this.c = w.c, J = meta.J;
      this.data = new Float32Array(TW * ROW.n * 4);
      const rad = (a) => {
        const u = (a / TAU % 1 + 1) % 1 * wr.length, i = Math.floor(u);
        return lerp(wr[i % wr.length], wr[(i + 1) % wr.length], u - i);
      };
      const skirt = (S, hem, sag, off, fold, nf, train) => {
        const { nu, nv, L } = S, T = new Float32Array(nu * nv * 3), R = new Float32Array(nu * nv * 3);
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const s = j / (nv - 1), a = i / nu * TAU, back = Math.max(0, -Math.cos(a)) ** 1.5, LL = L * (1 + train * back), f = sstep(0.1, 0.8, s) * fold * Math.cos(a * nf + 0.6 * Math.sin(a * 2)), r = rad(a) + off + (hem - 0.12) * s ** 0.85 + f, k = (j * nu + i) * 3;
          T[k] = c[0] + Math.sin(a) * r;
          T[k + 1] = c[1] - LL * s * sag;
          T[k + 2] = c[2] + Math.cos(a) * r - train * back * s * 0.35;
          const rr = (rad(a) + off) * (1 - s ** 0.8) + (hem + 0.14) * s ** 0.8;
          R[k] = Math.sin(a) * rr;
          R[k + 1] = -LL * s;
          R[k + 2] = Math.cos(a) * rr;
        }
        return new Grid(nu, nv, true, T, R, 2, { ks0: 0.16, ks1: 6e-3 });
      };
      this.sk = skirt(SK, 0.36, 0.985, 4e-3, 0.02, 10, 0);
      this.ov = skirt(OV, 0.43, 0.975, 0.012, 0.024, 11, 0.13);
      this.ov.k = { ...this.ov.k, lift: 1.5, g: 5.2, drag: 0.8, ks1: 4e-3 };
      this.arm = ["L", "R"].map((s) => {
        const a = J["upperarm01." + s], e = J["lowerarm01." + s], h = J["wrist." + s], g = s === "L" ? 1 : -1, a2 = V.lerp(a, e, 0.36), l1 = V.dist(e, a2), l2 = V.dist(h, e), tot = (l1 + l2) * 1.04, { nu, nv } = SL, T = new Float32Array(nu * nv * 3), R = new Float32Array(nu * nv * 3), wt = new Float32Array(nv);
        for (let j = 0; j < nv; j++) {
          const s2 = j / (nv - 1), d = s2 * tot, ax = V.norm(d < l1 ? V.sub(e, a2) : V.sub(h, e)), o = d < l1 ? V.mad(a2, ax, d) : V.mad(e, ax, d - l1), b1 = V.norm(V.cross(ax, [0, 0, 1])), b2 = V.cross(ax, b1), rr = 0.052 + 0.05 * s2 ** 1.3, rs = 0.06 + 0.125 * s2 ** 1.6;
          wt[j] = sstep(l1 - 0.05, l1 + 0.05, d);
          for (let i = 0; i < nu; i++) {
            const t = i / nu * TAU, k = (j * nu + i) * 3, bk = 0.5 - 0.5 * Math.sin(t);
            for (let q = 0; q < 3; q++) T[k + q] = o[q] + rr * (Math.cos(t) * b1[q] + Math.sin(t) * b2[q]);
            R[k] = rs * Math.cos(t);
            R[k + 1] = -d - 0.1 * s2 * s2 * bk;
            R[k + 2] = rs * Math.sin(t);
          }
        }
        const G = new Grid(nu, nv, true, T, R, 2, { ks0: 0.1, ks1: 15e-4, lift: 0.9, g: 5.5, drag: 0.7 });
        return { G, wt, s, g };
      });
      {
        const hd = J.head, { nu, nv, L } = VL, T = new Float32Array(nu * nv * 3), R = new Float32Array(nu * nv * 3), top = this.vtop = [0, hd[1] + 0.15, hd[2] - 0.04];
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const u = i / (nu - 1) * 2 - 1, v = j / (nv - 1), a = u * 1.15, k = (j * nu + i) * 3, w2 = 0.105 + 0.2 * v ** 0.8;
          T[k] = Math.sin(a) * w2;
          T[k + 1] = top[1] - 0.012 * u * u - v * L * 0.96;
          T[k + 2] = top[2] - 0.07 * Math.cos(a) - 0.055 * sstep(0, 0.12, v) - 0.1 * v + 0.012 * Math.cos(u * 11) * v;
          R[k] = u * (0.13 + 0.25 * Math.min(1, v * 2.2) ** 0.8);
          R[k + 1] = -v * L;
          R[k + 2] = 0;
        }
        this.vl = new Grid(nu, nv, false, T, R, 2, { ks0: 0.03, ks1: 6e-4, lift: 1.9, g: 3.6, drag: 0.9 });
      }
      this.sa = [0, 1].map((q) => {
        const { nu, nv } = SA, a = 0.98 + 0.16 * q, r = rad(a) + 0.03, L = [0.74, 0.6][q], T = new Float32Array(nu * nv * 3), R = new Float32Array(nu * nv * 3);
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const v = j / (nv - 1), u = (i / (nu - 1) - 0.5) * 0.066 * (0.55 + 0.45 * sstep(0, 0.2, v)), k = (j * nu + i) * 3, rr = r + 0.21 * v ** 0.8;
          T[k] = c[0] + Math.sin(a) * rr + Math.cos(a) * u;
          T[k + 1] = c[1] - v * L * 0.97;
          T[k + 2] = c[2] + Math.cos(a) * rr - Math.sin(a) * u;
          R[k] = u;
          R[k + 1] = -v * L;
          R[k + 2] = 0;
        }
        return new Grid(nu, nv, false, T, R, 2, { ks0: 0.04, ks1: 1e-3, lift: 1.2, g: 6.5, drag: 0.7 });
      });
    }
    // air：衣が受ける風（m/s, 大人寸法）
    step(dt, air) {
      const r = this.rig, B = r.B, h0 = Math.min(dt, 1 / 24), sub = clamp(Math.round(h0 * 200), 2, 5), h = h0 / sub, t = r.time, c = this.c;
      const q = nlerp(r.R[B.pelvis], r.R[B.spine1], 0.45), org = V.lerp(r.pt(B.pelvis, c), r.pt(B.spine1, c), 0.6);
      this.q = q;
      this.org = org;
      place(this.sk, q, org, c);
      place(this.ov, q, org, c);
      for (const S2 of this.sa) place(S2, q, org, c);
      const cap = [];
      for (const G of r.leg) {
        const a0 = r.T[G.h], k = r.T[G.k], a = r.T[G.a];
        cap.push([a0, k, 0.104, 0.08], [k, a, 0.08, 0.062], [a, V.add(a, Q.rot(r.R[G.a], [0, -0.03, 0.11])), 0.062, 0.052]);
      }
      const pv = [org[0], org[1], org[2]], g = PW.Hn(r.p[0], r.p[2]).slice(), px = r.p[0], pz = r.p[2], gy = (x, z) => g[0] + g[1] * (x - px) + g[2] * (z - pz);
      this.sk.step(h, sub, air, t, (X, i) => {
        const k = i * 3;
        let x = X[k], y = X[k + 1], z = X[k + 2];
        const ex0 = x - pv[0], ez0 = z - pv[2], el = Math.hypot(ex0, ez0) || 1e-5, ex = ex0 / el, ez = ez0 / el;
        let need = 0.105 + 0.075 * sstep(0, 0.7, pv[1] - y);
        for (const [A, Bb, ra, rb] of cap) {
          const dy = Bb[1] - A[1], u = Math.abs(dy) < 1e-3 ? 0.5 : clamp((y - A[1]) / dy, 0, 1), R = ra + (rb - ra) * u, vy = Math.abs(y - A[1] - dy * u);
          if (vy > R) continue;
          const r2 = R * R - vy * vy, cx = A[0] + (Bb[0] - A[0]) * u - pv[0], cz = A[2] + (Bb[2] - A[2]) * u - pv[2], al = cx * ex + cz * ez, p2 = cx * cx + cz * cz - al * al;
          if (p2 < r2) need = Math.max(need, al + Math.sqrt(r2 - p2));
        }
        if (need > el) {
          x = pv[0] + ex * need;
          z = pv[2] + ez * need;
        }
        const f = gy(x, z) + 0.022;
        if (y < f) y = f;
        X[k] = x;
        X[k + 1] = y;
        X[k + 2] = z;
      });
      const S = this.sk, sx = S.x, su = SK.nu, sv = SK.nv;
      const outer = (x, y, z, m) => {
        const dx = x - pv[0], dz = z - pv[2], l = Math.hypot(dx, dz) || 1e-5, rel = this._ang(dx, dz), u = rel * su, i0 = Math.floor(u) % su, i1 = (i0 + 1) % su, f = u - Math.floor(u), v = clamp((pv[1] - y) / SK.L, 0, 0.999) * (sv - 1), j = Math.floor(v), e = v - j, P2 = (i, j2) => {
          const k = (j2 * su + i) * 3;
          return Math.hypot(sx[k] - pv[0], sx[k + 2] - pv[2]);
        };
        const rr = lerp(lerp(P2(i0, j), P2(i1, j), f), lerp(P2(i0, j + 1), P2(i1, j + 1), f), e) + m;
        return rr > l ? rr / l : 1;
      };
      const fw = Q.rot(q, [0, 0, 1]);
      this.fa = Math.atan2(fw[0], fw[2]);
      this.ov.step(h, sub, air, t, (X, i) => {
        const k = i * 3;
        const m = outer(X[k], X[k + 1], X[k + 2], 0.012);
        if (m > 1) {
          X[k] = pv[0] + (X[k] - pv[0]) * m;
          X[k + 2] = pv[2] + (X[k + 2] - pv[2]) * m;
        }
        const f = gy(X[k], X[k + 2]) + 0.012;
        if (X[k + 1] < f) X[k + 1] = f;
      });
      for (const G of this.sa) G.step(h, sub, air, t, (X, i) => {
        const k = i * 3;
        const m = outer(X[k], X[k + 1], X[k + 2], 0.03);
        if (m > 1) {
          X[k] = pv[0] + (X[k] - pv[0]) * m;
          X[k + 2] = pv[2] + (X[k + 2] - pv[2]) * m;
        }
        const f = gy(X[k], X[k + 2]) + 0.02;
        if (X[k + 1] < f) X[k + 1] = f;
      });
      const chest = r.pt(B.chest, [0, 1.06, 0.01]);
      this.arm.forEach((A) => {
        const n = A.s, bs = B["shoulder." + n], be = B["elbow." + n], bw = B["wrist." + n], G = A.G, T = G.T, o = G.tw;
        for (let j = 0; j < SL.nv; j++) for (let i = 0; i < SL.nu; i++) {
          const k = (j * SL.nu + i) * 3, p = [T[k], T[k + 1], T[k + 2]], w = A.wt[j], a = w < 1 ? r.pt(bs, p) : null, b = w > 0 ? r.pt(be, p) : null, v = !a ? b : !b ? a : V.lerp(a, b, w);
          o[k] = v[0];
          o[k + 1] = v[1];
          o[k + 2] = v[2];
        }
        const s0 = r.T[bs], e0 = r.T[be], w0 = r.T[bw], hn = r.pt(bw, V.add(r.rest[bw], [0, -0.13, 0.03])), cp = [[s0, e0, 0.05, 0.041], [e0, w0, 0.041, 0.03], [w0, hn, 0.034, 0.03]];
        G.step(h, sub, air, t, (X, i) => {
          const k = i * 3;
          let x = X[k], y = X[k + 1], z = X[k + 2];
          for (const [a, b, ra, rb] of cp) {
            const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), cx = x - a[0] - dx * u, cy = y - a[1] - dy * u, cz = z - a[2] - dz * u, l = Math.hypot(cx, cy, cz) || 1e-5, R = ra + (rb - ra) * u;
            if (l < R) {
              const m2 = R / l;
              x = a[0] + dx * u + cx * m2;
              y = a[1] + dy * u + cy * m2;
              z = a[2] + dz * u + cz * m2;
            }
          }
          const m = y < pv[1] + 0.03 ? outer(x, y, z, 0.026) : 1;
          if (m > 1) {
            x = pv[0] + (x - pv[0]) * m;
            z = pv[2] + (z - pv[2]) * m;
          } else {
            const ux = x - chest[0], uz = z - chest[2], l = Math.hypot(ux, uz) || 1e-5, R = 0.15;
            if (l < R && y < chest[1] + 0.12) {
              x = chest[0] + ux / l * R;
              z = chest[2] + uz / l * R;
            }
          }
          X[k] = x;
          X[k + 1] = y;
          X[k + 2] = z;
        });
      });
      place(this.vl, r.R[B.head], r.T[B.head], r.rest[B.head]);
      const hc = r.pt(B.head, [0, 1.475, 0.035]), hb = r.pt(B.upperchest, [0, 1.18, -0.075]);
      this.vl.step(h, sub, [air[0], air[1] + 0.25 * Math.hypot(air[0], air[2]), air[2]], t, (X, i) => {
        const k = i * 3;
        let x = X[k], y = X[k + 1], z = X[k + 2];
        {
          const dx = (x - hc[0]) / 0.132, dy = (y - hc[1]) / 0.15, dz = (z - hc[2]) / 0.145, l = Math.hypot(dx, dy, dz);
          if (l < 1) {
            x = hc[0] + (x - hc[0]) / l;
            y = hc[1] + (y - hc[1]) / l;
            z = hc[2] + (z - hc[2]) / l;
          }
        }
        if (y < hc[1] - 0.05 && y > pv[1] - 0.02) {
          const u = clamp((hc[1] - 0.05 - y) / 0.42, 0, 1), cx = lerp(hc[0], hb[0], Math.min(1, u * 1.6)), cz = lerp(hc[2] - 0.05, hb[2], Math.min(1, u * 1.6)), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1e-5, R = lerp(0.1, 0.165, sstep(0, 0.35, u));
          if (l < R) {
            x = cx + dx / l * R;
            z = cz + dz / l * R;
          }
        } else if (y <= pv[1]) {
          const m = outer(x, y, z, 0.036);
          if (m > 1) {
            x = pv[0] + (x - pv[0]) * m;
            z = pv[2] + (z - pv[2]) * m;
          }
        }
        const f = gy(x, z) + 0.02;
        if (y < f) y = f;
        X[k] = x;
        X[k + 1] = y;
        X[k + 2] = z;
      });
      const d = this.data;
      this.sk.put(d, ROW.sk);
      this.ov.put(d, ROW.ov);
      this.arm[0].G.put(d, ROW.sl);
      this.arm[1].G.put(d, ROW.sr);
      this.vl.put(d, ROW.vl);
      this.sa[0].put(d, ROW.s0);
      this.sa[1].put(d, ROW.s1);
    }
    _ang(dx, dz) {
      const a = (Math.atan2(dx, dz) - this.fa) / TAU;
      return (a % 1 + 1) % 1;
    }
    reset() {
      for (const G of [this.sk, this.ov, this.vl, ...this.sa, ...this.arm.map((a) => a.G)]) G.first = true;
    }
  };
  var NG = 9;
  var NP = 9;
  var HX = 0.17;
  var HY = 1.44;
  var HL = 0.6;
  var GW = 33;
  var GH = 17;
  var Hair = class {
    constructor(rig, st2, dec) {
      this.rig = rig;
      const n = st2.n, m = st2.m, P2 = dec(st2);
      this.data = new Float32Array(GW * GH * 4);
      this.raw = new Float32Array(NG * NP * 3);
      this.a = [0, 0];
      this.g = Array.from({ length: NG }, (_, c) => {
        const x = (c / (NG - 1) * 2 - 1) * HX, b = [];
        for (let k = 0; k < NP; k++) {
          const y = HY - HL * k / (NP - 1);
          let s = 0, w = 0;
          for (let i = 0; i < n * m; i += 2) {
            if (P2[i * 3 + 2] > 0) continue;
            const dx = P2[i * 3] - x, dy = P2[i * 3 + 1] - y, q = Math.exp(-(dx * dx + dy * dy) / 16e-4);
            s += P2[i * 3 + 2] * q;
            w += q;
          }
          b.push([x, y, w > 1e-3 ? s / w : b.length ? b[b.length - 1][2] : -0.09]);
        }
        return { b, p: null, o: null };
      });
    }
    step(dt, air) {
      const r = this.rig, B = r.B, h = Math.min(dt, 1 / 30), ka = 1 - Math.exp(-dt * 5);
      this.a[0] += (air[0] - this.a[0]) * ka;
      this.a[1] += (air[2] - this.a[1]) * ka;
      const sp = Math.hypot(this.a[0], this.a[1]), t = r.time, D_ = this.raw, org = r.pt(B.upperchest, [0, 1.17, -0.02]), fw = Math.max(0, (this.a[0] * Math.sin(r.yaw) + this.a[1] * Math.cos(r.yaw)) / (sp + 0.1)), pw = clamp(sp * 0.2, 0, 1) * (1 - 0.62 * fw), ad = [this.a[0] / (sp + 0.1), 0.12, this.a[1] / (sp + 0.1)];
      this.g.forEach((G, gi) => {
        const tg = [], tb = [];
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1), l = G.b[k];
          tb.push(V.lerp(r.pt(B.head, l), r.pt(B.upperchest, l), sstep(0.2, 0.85, s) * 0.72));
        }
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1);
          if (k < 2) {
            tg.push(tb[k].slice());
            continue;
          }
          const d = V.sub(tb[k], tb[k - 1]), L = V.len(d), w = pw * sstep(0.12, 0.85, s) * (1 + 0.22 * Math.sin(t * 2.3 + gi * 0.8 - s * 2.5));
          tg.push(V.mad(tg[k - 1], V.norm(V.mad(V.mul(d, 1 / (L || 1)), ad, w)), L));
        }
        if (!G.p || V.dist(G.p[0], tg[0]) > 1) {
          G.p = tg.map((q) => q.slice());
          G.o = tg.map((q) => q.slice());
          G.t = null;
        }
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1), p = G.p[k];
          if (s < 0.14) {
            G.o[k] = tg[k];
            G.p[k] = tg[k];
          } else {
            const o = G.o[k], st2 = lerp(150, 34, sstep(0.1, 0.9, s)), tv = G.t ? [0, 1, 2].map((q) => (tg[k][q] - G.t[k][q]) / h) : [0, 0, 0], fl = Math.sin(t * 3.7 + gi * 1.3 - s * 3.2) * 0.5 + Math.sin(t * 6.1 + gi * 2.1 - s * 5) * 0.3, v = [0, 1, 2].map((q) => (p[q] - o[q]) / h);
            G.o[k] = p.slice();
            for (let q = 0; q < 3; q++) {
              const f = (tg[k][q] - p[q]) * st2 + air[q] * fl * (0.4 + 0.8 * s) - (v[q] - tv[q]) * 5.2;
              p[q] += (v[q] + f * h) * h;
            }
          }
          if (s > 0.2) {
            const p2 = G.p[k], q = V.sub(p2, org), y = q[1];
            if (y < 0.16 && y > -0.42) {
              const rx = lerp(0.115, 0.165, sstep(-0.3, 0.05, y)), rz = 0.108, u = Q.rot([0, -Math.sin(r.yaw / 2), 0, Math.cos(r.yaw / 2)], [q[0], 0, q[2]]), e = Math.hypot(u[0] / rx, u[2] / rz);
              if (e < 1) {
                const zz = -rz * Math.sqrt(Math.max(0, 1 - (u[0] / rx) ** 2)), w = Q.rot([0, Math.sin(r.yaw / 2), 0, Math.cos(r.yaw / 2)], [u[0], 0, Math.min(u[2], zz)]);
                p2[0] = org[0] + w[0];
                p2[2] = org[2] + w[2];
              }
            }
          }
        }
        G.t = tg;
        for (let k = 1; k < NP; k++) {
          const L = V.dist(tg[k], tg[k - 1]), d = V.sub(G.p[k], G.p[k - 1]), l = V.len(d) || 1e-6;
          G.p[k] = V.mad(G.p[k - 1], d, L / l);
        }
        for (let k = 0; k < NP; k++) {
          const o = (gi * NP + k) * 3;
          for (let q = 0; q < 3; q++) D_[o + q] = clamp(G.p[k][q] - tb[k][q], -0.6, 0.6);
        }
      });
      for (let k = 2; k < NP; k++) for (let q = 0; q < 3; q++) {
        const E2 = this.g.map((_, c) => {
          const o = (c * NP + k) * 3 + q, l = c ? D_[o - NP * 3] : D_[o], rr = c < NG - 1 ? D_[o + NP * 3] : D_[o];
          return ((l + rr) / 2 - D_[o]) * 0.22;
        });
        E2.forEach((e, c) => {
          this.g[c].p[k][q] += e;
        });
      }
      const R = this.data, bs = (f) => {
        const a = 1 - f;
        return [a * a * a / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * a * a * a - 6 * a * a + 4) / 6, f * f * f / 6];
      };
      for (let j = 0; j < GH; j++) {
        const u = j / (GH - 1) * (NG - 1), c = Math.min(NG - 2, Math.floor(u)), wu = bs(u - c);
        for (let i = 0; i < GW; i++) {
          const v = i / (GW - 1) * (NP - 1), k = Math.min(NP - 2, Math.floor(v)), wv = bs(v - k), o = (j * GW + i) * 4;
          for (let q = 0; q < 3; q++) {
            let s = 0;
            for (let a = 0; a < 4; a++) {
              const cc = clamp(c + a - 1, 0, NG - 1);
              let y = 0;
              for (let b = 0; b < 4; b++) y += wv[b] * D_[(cc * NP + clamp(k + b - 1, 0, NP - 1)) * 3 + q];
              s += wu[a] * y;
            }
            R[o + q] = s;
          }
        }
      }
    }
  };

  // src/princess/model.js
  var LIT = COMMON + LIGHTING;
  var NB = 20;
  var BONES = `uniform vec4 uQ[${NB * 2}];const float PS=${PS.toFixed(3)};
void bone(uvec4 b,vec4 w,out vec4 q,out vec4 e){vec4 q0=uQ[b.x*2u];q=q0*w.x;e=uQ[b.x*2u+1u]*w.x;for(int i=1;i<4;i++){float k=w[i];if(k<=0.0)continue;vec4 a=uQ[b[i]*2u];k*=dot(a,q0)<0.0?-1.0:1.0;q+=a*k;e+=uQ[b[i]*2u+1u]*k;}float l=length(q);q/=l;e/=l;}
vec3 qr(vec4 q,vec3 v){return v+2.0*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 qt(vec4 q,vec4 e){return 2.0*(q.w*e.xyz-e.w*q.xyz+cross(q.xyz,e.xyz));}
uniform vec4 uEye; // 目の中心 |x|,y,z と半径
vec3 lid(vec3 l,float w,float k){if(w*k<=0.0)return l;vec3 c=vec3(l.x>0.0?uEye.x:-uEye.x,uEye.yz),d=l-c;float a=w*k,s=sin(a),o=cos(a);d.yz=vec2(d.y*o-d.z*s,d.y*s+d.z*o);return c+d;}
`;
  var GRID = `uniform sampler2D clT;uniform ivec4 uG;/* nu,nv,行,wrap */
vec3 gp(int i,int j){int nu=uG.x,nv=uG.y;if(uG.w==1)i=((i%nu)+nu)%nu;else if(i<0)return 2.0*texelFetch(clT,ivec2(0,uG.z+clamp(j,0,nv-1)),0).xyz-texelFetch(clT,ivec2(-i,uG.z+clamp(j,0,nv-1)),0).xyz;else if(i>=nu)return 2.0*texelFetch(clT,ivec2(nu-1,uG.z+clamp(j,0,nv-1)),0).xyz-texelFetch(clT,ivec2(2*nu-2-i,uG.z+clamp(j,0,nv-1)),0).xyz;
 if(j<0)return 2.0*texelFetch(clT,ivec2(i,uG.z),0).xyz-texelFetch(clT,ivec2(i,uG.z-j),0).xyz;if(j>=nv)return 2.0*texelFetch(clT,ivec2(i,uG.z+nv-1),0).xyz-texelFetch(clT,ivec2(i,uG.z+2*nv-2-j),0).xyz;return texelFetch(clT,ivec2(i,uG.z+j),0).xyz;}
vec4 bs(float t){float a=1.0-t;return vec4(a*a*a,3.0*t*t*t-6.0*t*t+4.0,3.0*a*a*a-6.0*a*a+4.0,t*t*t)/6.0;}vec4 bd(float t){float a=1.0-t;return vec4(-0.5*a*a,1.5*t*t-2.0*t,-1.5*a*a+2.0*a,0.5*t*t);}
void surf(vec2 uv,out vec3 p,out vec3 du,out vec3 dv){float x=uv.x*float(uG.w==1?uG.x:uG.x-1),y=clamp(uv.y,0.0,1.0)*float(uG.y-1);int i=int(floor(x)),j=min(int(floor(y)),uG.y-2);if(uG.w==0)i=min(i,uG.x-2);float f=x-float(i),g=y-float(j);vec4 a=bs(f),b=bs(g),da=bd(f),db=bd(g);p=du=dv=vec3(0.0);for(int n=0;n<4;n++){vec3 r=vec3(0.0),q=vec3(0.0);for(int m=0;m<4;m++){vec3 s=gp(i+m-1,j+n-1);r+=s*a[m];q+=s*da[m];}p+=r*b[n];du+=q*b[n];dv+=r*db[n];}}
`;
  var VM = COMMON + BONES + `layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;layout(location=2) in uvec4 aB;layout(location=3) in vec4 aW;layout(location=4) in vec4 aA;layout(location=5) in vec4 aE;uniform vec4 uC;uniform float uK;uniform mat4 uVP;uniform float uPass;centroid out vec3 vP;centroid out vec3 vN;centroid out vec4 vA;centroid out vec4 vB;out vec3 vL;
void main(){vec3 l=uC.xyz+aP*uC.w;vL=l;vec4 q,e;bone(aB,aW,q,e);l=lid(l,aA.a,uK);vP=(qr(q,l)+qt(q,e))*PS;vN=qr(q,octDec(aN));vA=aA;vB=aE;gl_Position=(uPass>0.5?uVP:VP)*vec4(uPass>0.5?vP-normalize(vN)*0.0015:vP,1.0);}`;
  var SHF = "out vec4 o;void main(){o=vec4(1.0);}";
  var LITF = `
vec3 lampAmb(vec3 p,vec3 n){return LAMPC*AT.w*lampAt(p.xz)*(0.5+0.5*n.y*-0.3+0.2);}
vec3 warm(vec3 a,float k){return mix(a,vec3(dot(a,vec3(0.30,0.45,0.25)))*vec3(1.16,0.98,0.88),k);}
`;
  var FSK = LIT + LITF + `centroid in vec3 vP;centroid in vec3 vN;centroid in vec4 vA;centroid in vec4 vB;in vec3 vL;out vec4 o;
void main(){vec3 V=normalize(eye.xyz-vP),n=normalize(vN),L=KD.xyz,lp=vL;float lip=smoothstep(0.25,0.75,vB.x),sc=vB.y,px=distance(vP,eye.xyz)*misc.x,fine=1.0-smoothstep(0.0003,0.0012,px);
 vec4 n2=mix(vec4(0.5),tn(lp.xy*420.0+lp.z*170.0),fine);vec3 c=toLin(vA.rgb);c*=0.97+0.06*n2.x;float ln=mix(0.5,tn(vec2(lp.x*1500.0,lp.y*160.0)).x,fine);c*=mix(1.0,0.90+0.2*ln,lip);float under=smoothstep(1.375,1.325,lp.y)*step(0.0,lp.z)*step(abs(lp.x),0.09)*0.25,ao=1.0-under-0.35*smoothstep(1.29,1.26,lp.y);
 n=normalize(n+(n2.yzw-0.5)*0.05*(1.0-lip)+vec3(ln-0.5,0.0,0.0)*0.10*lip);float nl=dot(n,L),sh=shadowAt(vP,n);vec3 w=vec3(0.36,0.20,0.14),dif=clamp((vec3(nl)+w)/(1.0+w),0.0,1.0),shc=pow(vec3(sh),vec3(0.78,0.98,1.05)),aoc=pow(vec3(max(ao,0.03)),vec3(0.72,0.92,1.0));
 vec3 r=c*(KC.rgb*dif*shc+warm(ambient(n,1.0),0.45*(1.0-0.5*KC.a))*aoc*1.12+dynLight(vP,n)+LAMPC*AT.w*0.35)+c*c*KC.rgb*vec3(0.10,0.035,0.02)*(1.0-sh*sat(nl))*aoc;
 vec3 H=normalize(V+L);float nh=sat(dot(n,H)),nv=sat(dot(n,V)),fr=0.028+0.972*pow(1.0-sat(dot(V,H)),5.0),r1=mix(0.50,0.30,lip),sp=(ggx(nh,r1)*0.75+ggx(nh,r1*0.55)*mix(0.18,0.7,lip))*fr*0.25;r+=KC.rgb*sh*sat(nl)*sp*1.6*(1.0-sc);
 vec3 R=reflect(-V,n);r+=skyCol(vec3(R.x,abs(R.y)+0.05,R.z))*(0.020+0.26*pow(1.0-nv,5.0))*ao*mix(0.8,2.4,lip)*(1.0-sc);o=vec4(fin(r,vP),0.0);}`;
  var FCL = LIT + LITF + `centroid in vec3 vP;centroid in vec3 vN;centroid in vec4 vA;centroid in vec4 vB;in vec3 vL;uniform float uM;out vec4 o;
const vec3 GOLD=${col(0.81, 0.118, 82)},IVORY=${col(0.925, 0.03, 78)},IV2=${col(0.9, 0.045, 50)},RS1=${col(0.84, 0.08, 25)},ROSE=${col(0.8, 0.095, 18)},OV0=${col(0.94, 0.035, 70)},OV1=${col(0.86, 0.085, 22)},VE0=${col(0.84, 0.095, 28)},VE1=${col(0.76, 0.13, 20)},SL0=${col(0.94, 0.03, 72)},SL1=${col(0.87, 0.07, 28)},SA0=${col(0.68, 0.1, 195)},SA1=${col(0.56, 0.105, 215)},YK0=${col(0.6, 0.098, 205)},YK1=${col(0.68, 0.092, 192)},SHOE=${col(0.66, 0.1, 200)},GEM=${col(0.86, 0.085, 192)},PEARL=${col(0.92, 0.025, 60)},BELT=${col(0.62, 0.105, 205)};
// 三日月と星の刺繍
float motif(vec2 q,float px){vec2 f=fract(q)-0.5;float e=clamp(px,0.02,0.5),l1=length(f),l2=length(f-vec2(0.0,0.12)),m=smoothstep(0.285+e,0.285-e,l1)*smoothstep(0.215-e,0.215+e,l2),s=smoothstep(0.075+e,0.075-e,l2);return max(m,s)*(1.0-smoothstep(0.25,0.6,px));}
float band(float x,float a,float b,float w){return smoothstep(a-w,a,x)*smoothstep(b+w,b,x);}
float crack(vec2 p){vec2 i=floor(p),f=p-i;float a=9.0,b=9.0;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec4 h=hash4(cell(ivec2(i+g)));float d=length(g+h.xy-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){vec3 V=normalize(eye.xyz-vP),n=normalize(vN);if(dot(n,V)<0.0)n=-n;vec3 L=KD.xyz;int m=int(uM+0.5);float t=vA.x,u=vA.y,px=distance(vP,eye.xyz)*misc.x,fine=1.0-smoothstep(0.0004,0.002,px),g=0.0,tr=0.0,sheen=0.3,gls=0.38,spec=0.45,al=1.0,ao=1.0,glos=0.0;vec3 c=IVORY,lp=vL;vec4 wv=mix(vec4(0.5),tn(vec2(u*900.0,t*700.0)+lp.xy*300.0),fine);
 if(m==1){int k=int(vA.r*16.0+0.5);float an=atan(-lp.z,lp.x)/TAU+0.5;
  if(k==1){float q=motif(vec2(an*34.0,lp.y*26.0),px*30.0);g=q*0.9;c=IVORY;ao=mix(0.62,1.0,smoothstep(0.972,1.03,lp.y))*mix(0.75,1.0,smoothstep(0.10,0.16,abs(abs(lp.x)-0.150)+max(0.0,lp.y-1.20)*0.0+0.06));}
  else if(k==2){c=mix(YK0,YK1,smoothstep(0.35,0.65,tn(lp.xy*9.0).x));float d=px*100.0,e=crack(lp.xy*95.0+lp.z*31.0);g=max(motif(vec2(an*40.0,lp.y*32.0),px*36.0),smoothstep(0.10+d,0.02,e)*(1.0-smoothstep(0.3,1.0,d)));g=max(g,smoothstep(0.0035,0.0015,abs(lp.y-1.158)));gls=0.32;}
  else if(k==3){c=SHOE;gls=0.34;}else if(k==7){c=BELT;gls=0.30;spec=0.6;}else if(k==5){c=GEM;gls=0.10;spec=1.4;glos=0.55;tr=0.4;}else if(k==6){c=PEARL;gls=0.18;spec=1.0;glos=0.22;}else{g=1.0;gls=0.22;}}
 else if(m==3){c=mix(IVORY,IV2,smoothstep(0.0,0.45,t));c=mix(c,RS1,smoothstep(0.40,0.85,t));c=mix(c,ROSE,smoothstep(0.82,1.0,t));g=max(motif(vec2(u*30.0,t*14.0),px*20.0)*band(t,0.855,0.925,0.004),max(smoothstep(0.957,0.963,t),band(t,0.835,0.843,0.002)));ao=mix(0.50,1.0,smoothstep(0.0,0.5,t))*(gl_FrontFacing?1.0:0.6);sheen=0.35;tr=0.18;}
 else if(m==4){c=mix(OV0,OV1,smoothstep(0.05,0.95,t));g=max(smoothstep(0.984,0.990,t),motif(vec2(u*44.0,t*22.0),px*28.0)*0.8*smoothstep(0.45,0.95,t));al=0.30;tr=0.5;ao=mix(0.75,1.0,t);}
 else if(m==5){c=mix(SL0,SL1,smoothstep(0.05,0.95,t));g=max(smoothstep(0.962,0.970,t),smoothstep(0.035,0.025,t));al=0.36;tr=0.5;}
 else if(m==6){c=mix(VE0,VE1,smoothstep(0.02,0.9,t));float e=abs(u-0.5);g=max(max(smoothstep(0.486,0.492,e),smoothstep(0.985,0.990,t)),motif(vec2(u*13.0,t*22.0),px*16.0)*0.75);al=0.34;tr=0.55;}
 else{c=mix(SA0,SA1,t);g=max(motif(vec2(u,t*11.0),px*14.0)*smoothstep(0.55,0.6,t),smoothstep(0.93,0.936,t));tr=0.12;gls=0.30;}
 c=mix(c,GOLD,g);tr*=1.0-g;n=normalize(n+(wv.yzw-0.5)*0.12*(1.0-g));float nl=dot(n,L),sh=shadowAt(vP,n);vec3 H=normalize(V+L);float nv=sat(dot(n,V)),nh=sat(dot(n,H));
 float back=sat(-nl)*tr*1.5+pow(sat(dot(-V,L)),4.0)*tr*0.6,front=sat((nl+0.12*(1.0-g))/(1.0+0.12*(1.0-g)));vec3 am=ambient(n,ao)+dynLight(vP,n)+LAMPC*AT.w*0.32*ao;
 vec3 r=c*(KC.rgb*(front*sh+back*mix(0.55,1.0,sh))+am*(1.0+0.35*tr))*(1.0-0.75*g)+pow(1.0-nv,3.0)*sheen*(1.0-g)*(am*c*1.1+KC.rgb*sh*0.12*c);
 float gl2=mix(gls,0.24,g);vec3 R=reflect(-V,n),F=mix(vec3(0.04)*spec*2.0,c,g);r+=KC.rgb*sh*sat(nl)*ggx(nh,gl2)*F*0.32;vec3 sk=skyCol(vec3(R.x,abs(R.y)*0.9+0.05,R.z));if(R.y<0.0)sk=mix(sk,AG.rgb*1.2,sat(-R.y*3.0));r+=sk*(F*mix(0.35,0.95,g)+glos*0.5*pow(1.0-nv,2.0)+glos*0.12)*ao;
 if(al<1.0){float f=pow(1.0-nv,1.6);al=max(sat(al+0.62*f),g*0.95);}o=vec4(fin(r,vP),al);}`;
  var VCL = COMMON + GRID + `layout(location=0) in vec2 aG;uniform mat4 uVP;uniform float uPass,uM;centroid out vec3 vP;centroid out vec3 vN;centroid out vec4 vA;centroid out vec4 vB;out vec3 vL;const float PS=${PS.toFixed(3)};
void main(){vec3 p,du,dv;surf(aG,p,du,dv);vec3 n=normalize(cross(dv,du)+vec3(0.0,1e-6,0.0));int m=int(uM+0.5);float a=aG.x*TAU,k=0.0,d=0.0;
 if(m==3||m==4){float w=smoothstep(0.02,0.35,aG.y)*(m==3?1.0:1.25),q=0.6+0.4*sin(a*3.0+1.0);float f1=m==3?19.0:23.0,f2=m==3?33.0:41.0;k=w*q*(0.0060*sin(a*f1+aG.y*1.3)+0.0032*sin(a*f2+1.3-aG.y*2.0));d=w*q*(0.0060*f1*cos(a*f1+aG.y*1.3)+0.0032*f2*cos(a*f2+1.3-aG.y*2.0));float lu=length(du)*float(uG.x)/TAU;p+=n*k;n=normalize(n-normalize(du)*d/max(lu,0.05));}
 vP=p*PS;vN=n;vA=vec4(aG.y,aG.x,0.0,1.0);vB=vec4(0.0);vL=vec3(aG.x*3.0,aG.y,0.0);gl_Position=(uPass>0.5?uVP:VP)*vec4(vP,1.0);}`;
  var VEY = COMMON + `uniform vec3 uE[5];uniform float uR;layout(location=0) in vec3 aV;centroid out vec3 vP;flat out int vK;void main(){int k=int(aV.z);vec3 c=uE[k];float a=aV.x,th=aV.y,r=uR*(1.0+0.030*(1.0-smoothstep(0.35,0.72,th)));vP=c+(uE[2]*cos(th)+(uE[4]*cos(a)+uE[3]*sin(a))*sin(th))*r;vK=k;gl_Position=VP*vec4(vP,1.0);}`;
  var FEY = LIT + LITF + `centroid in vec3 vP;flat in int vK;uniform vec3 uE[5];uniform float uR;out vec4 o;
const vec3 I0=${col(0.6, 0.06, 85)},I1=${col(0.44, 0.085, 212)},I2=${col(0.68, 0.085, 205)},I3=${col(0.27, 0.06, 240)},I4=${col(0.13, 0.02, 285)},W0=${col(0.875, 0.012, 75)},W1=${col(0.77, 0.036, 32)};
void main(){float ER=uR,IR=uR*0.50;vec3 V=normalize(eye.xyz-vP),c=uE[vK],n=normalize(vP-c),ax=uE[2],L=KD.xyz;vec2 s0=vec2(dot(vP-c,uE[4]),dot(vP-c,uE[3]));float r0=length(s0)/IR;
 vec3 W=refract(-V,normalize(mix(n,ax,0.25)),0.75);float h0=sqrt(ER*ER-IR*IR)-0.05*ER,hs=dot(vP-c,ax),tt=max(0.0,(hs-h0))/max(0.15,-dot(W,ax));vec3 ip=vP-c+W*tt;vec2 q=vec2(dot(ip,uE[4]),dot(ip,uE[3]))/IR;float rr=length(q);vec2 d=q/max(rr,1e-4);float px=distance(vP,eye.xyz)*misc.x/IR;
 float f1=tn(d*9.0+rr*1.6+5.0).x,f2=tn(d*27.0+rr*1.1+17.0).y;vec3 ic=mix(I0,mix(I1,I2,sat(f1*0.9+f2*0.5-0.2)),smoothstep(0.36,0.60,rr+(f1-0.5)*0.14));ic=mix(ic,I3,smoothstep(0.70,0.99,rr+(f1-0.5)*0.08));ic=mix(ic,I4,smoothstep(0.40+px,0.35-px,rr));
 float lidS=mix(0.42,1.0,smoothstep(0.46,0.02,s0.y/ER)),ao=lidS*mix(0.55,1.0,smoothstep(0.98,0.62,abs(s0.x)/ER)),fa=smoothstep(1.3,1.75,r0);vec3 sc=mix(W0,W1,0.75*fa);float e=0.045+px,k=smoothstep(1.0+e,1.0-e,r0),sh=shadowAt(vP,n);
 vec2 toL=normalize(vec2(dot(L,uE[4]),dot(L,uE[3]))+1e-4);float ca=smoothstep(-0.2,1.0,-dot(d,toL))*smoothstep(0.40,0.65,rr)*smoothstep(1.0,0.8,rr),nl=sat(dot(n,L)*0.8+0.2);vec3 lit=KC.rgb*nl*mix(0.18,1.0,sh)*lidS,am=ambient(n,ao)+LAMPC*AT.w*0.3*ao+dynLight(vP,n);vec3 r=mix(sc*(lit*0.72+am*0.95),ic*(lit*(0.9+1.5*ca)+am*1.35+0.03),k);
 vec3 cn=normalize(mix(n,normalize(n+(n-ax)*0.55),smoothstep(1.2,0.8,r0))),H=normalize(V+L),R=reflect(-V,cn);float fr=0.025+0.975*pow(1.0-sat(dot(cn,V)),5.0);r+=skyCol(vec3(R.x,abs(R.y),R.z))*fr*0.9*lidS;r+=KC.rgb*mix(0.35,1.0,sh)*(smoothstep(0.9955,0.9985,dot(cn,H))*1.5+pow(sat(dot(cn,H)),260.0)*0.35);vec3 L2=normalize(V-uE[4]*0.50+uE[3]*0.62);r+=(AU.rgb*1.6+0.25)*smoothstep(0.988,0.996,dot(cn,L2))*0.55*k;o=vec4(fin(r,vP),0.0);}`;
  var VHR = COMMON + BONES + `uniform highp isampler2D stT;uniform sampler2D saT,hdT;uniform vec4 uC;uniform ivec4 uS;uniform vec4 uW;uniform float uK,uPass;uniform mat4 uVP;uniform vec3 uHD;centroid out vec3 vP;centroid out vec3 vT;centroid out vec4 vQ;centroid out vec3 vN;
vec3 raw(int g,int k){return uC.xyz+vec3(texelFetch(stT,ivec2(k+(g%8)*uS.x,g/8),0).xyz)/32767.0*uC.w;}
vec3 pose(vec3 l,int b){vec4 q=uQ[b*2],e=uQ[b*2+1];return qr(q,l)+qt(q,e);}
vec3 at(int g,int k,int kid,vec4 h){k=clamp(k,0,uS.x-1);float s=float(k)/float(uS.x-1);vec3 l=raw(g,k);
 if(kid>0){vec3 o=(h.xyz-0.5)*2.0;float pr0=uW.y*(0.35+0.65*smoothstep(0.0,0.25,s))*(1.0+1.6*h.w*s*s);l+=o*pr0+vec3(sin(s*19.0+h.x*30.0),sin(s*23.0+h.y*30.0),sin(s*17.0+h.z*30.0))*0.0014*smoothstep(0.1,0.5,s);}
 if(uW.w>1.5&&raw(g,0).y>uEye.y)l=lid(l,1.0,uK);
 vec3 p=pose(l,5);if(uW.w<0.5){float bk=smoothstep(1.40,1.15,l.y);p=mix(p,pose(l,3),bk*0.72);vec2 u=vec2(clamp((l.x/${HX.toFixed(3)}+1.0)*0.5,0.0,1.0)*float(${GH - 1}),clamp((${HY.toFixed(3)}-l.y)/${HL.toFixed(3)},0.0,1.0)*float(${GW - 1}))*0.9999;ivec2 i=ivec2(floor(u));vec2 f=u-vec2(i);p+=smoothstep(0.05,-0.03,l.z)*mix(mix(texelFetch(hdT,ivec2(i.y,i.x),0).xyz,texelFetch(hdT,ivec2(i.y+1,i.x),0).xyz,f.y),mix(texelFetch(hdT,ivec2(i.y,i.x+1),0).xyz,texelFetch(hdT,ivec2(i.y+1,i.x+1),0).xyz,f.y),f.x);}return p;}
void main(){int per=(uS.x-1)/uS.z+1,j=gl_InstanceID*uS.w+gl_VertexID/(per*2),v=gl_VertexID%(per*2),g=j/uS.y,kid=j%uS.y,n=textureSize(saT,0).x;if(g>=n){gl_Position=vec4(0.0,0.0,-2.0,1.0);return;}
 int k=min((v/2)*uS.z,uS.x-1);float sx=float(v&1)*2.0-1.0,s=float(k)/float(uS.x-1);vec4 h=hash4(uint(j)*2654435761u+77u);float sa=texelFetch(saT,ivec2(g,0),0).x;vec3 p=at(g,k,kid,h),T=normalize(at(g,k+uS.z,kid,h)-at(g,k-uS.z,kid,h));
 float tp=uW.w>1.5?1.0-0.88*s:1.0-0.75*smoothstep(0.55,1.0,s),d=distance(p*PS,eye.xyz)/PS,w=max(uW.x*tp*uW.z,0.42*d*misc.x*(uW.w>1.5?tp:1.0));
 if(uPass>0.5){vec3 sd=normalize(cross(T,KD.xyz));gl_Position=uVP*vec4((p+sd*sx*max(0.0014,uW.x*uW.z*1.5))*PS,1.0);return;}
 vec3 hc=pose(vec3(0.0,1.480,0.030),5),nv=normalize(p-vec3(hc.x,min(p.y,hc.y),hc.z)+uHD*0.02*step(p.y,hc.y));if(p.y<hc.y-0.12)nv=normalize(mix(nv,normalize(p-vec3(hc.x,p.y,hc.z)+uHD*0.10),0.6));vec3 sd=normalize(cross(T,normalize(nv+(h.xyz-0.5)*1.1)));vP=(p+sd*sx*w*1.22)*PS;vT=T;vQ=vec4(s,sa,sx,h.y);vN=nv;gl_Position=VP*vec4(vP,1.0);}`;
  var FHR = LIT + LITF + `centroid in vec3 vP;centroid in vec3 vT;centroid in vec4 vQ;centroid in vec3 vN;uniform vec4 uW;out vec4 o;
const vec3 H0=${col(0.47, 0.08, 62)},H1=${col(0.66, 0.1, 72)},H2=${col(0.79, 0.095, 82)},BRW=${col(0.45, 0.055, 60)},LSH=${col(0.24, 0.03, 45)};
void main(){vec3 V=normalize(eye.xyz-vP),L=KD.xyz,T=normalize(vT);float s=vQ.x,rnd=vQ.w;vec3 sd=normalize(cross(T,V)),N=normalize(normalize(vN)*0.75+cross(sd,T)*0.55+sd*vQ.z*0.5);if(uW.w>0.5){vec3 c=uW.w>1.5?LSH:BRW;float sh=shadowAt(vP,N);o=vec4(fin(c*(KC.rgb*sh*0.45+ambient(vec3(0.0,0.6,0.8),1.0)),vP),0.0);return;}
 vec3 c=mix(H0,H1,smoothstep(0.02,0.40,s+(vQ.y-0.5)*0.45));c=mix(c,H2,smoothstep(0.40,1.05,s+(vQ.y-0.5)*0.6));c*=0.84+0.32*rnd;float s0=shadowAt(vP+V*0.002,N),sh=mix(0.22,1.0,s0),tl=dot(T,L),tv=dot(T,V),sl=sqrt(max(0.0,1.0-tl*tl)),nl=dot(N,L),ao=mix(0.66,1.0,smoothstep(0.0,0.22,s))*mix(0.86,1.0,rnd);vec3 amb=ambient(N,ao)+LAMPC*AT.w*0.3*ao+dynLight(vP,N),ab=warm(amb,1.0);
 float dif=sl*mix(sat(nl*0.7+0.3),0.55,0.25),sf=(rnd-0.5)*0.10,a1=tl+tv,r1=exp(-pow((a1-0.10-sf)/0.13,2.0)),r2=exp(-pow((a1+0.16-sf)/0.22,2.0)),tt=exp(-pow(a1/0.30,2.0))*pow(sat(dot(-V,L)*0.6+0.4),3.0),vis=smoothstep(-0.35,0.35,nl);
 vec3 r=c*(KC.rgb*sh*dif*0.95+mix(amb,ab,0.6*(1.0-0.6*KC.a))*1.25)+KC.rgb*sh*(vec3(0.10)*r1*vis+c*0.42*r2*vis+c*1.15*tt);o=vec4(fin(r,vP),0.0);}`;
  var VBR = COMMON + BONES + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aT;uniform mat4 uVP;uniform float uPass;centroid out vec3 vP;centroid out vec3 vT;centroid out vec4 vQ;centroid out vec3 vN;void main(){vec4 q=uQ[10],e=uQ[11];vP=(qr(q,aP)+qt(q,e))*PS;vN=qr(q,aN);vT=qr(q,aT.xyz);vQ=vec4(0.55,0.6,0.0,aT.w);gl_Position=(uPass>0.5?uVP:VP)*vec4(vP,1.0);}`;
  var gridVao = (nu, nv) => {
    const a = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) a.push(i / nu, j / nv);
    const I = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i;
      I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
    }
    return { v: vao([{ loc: 0, buf: buf(new Float32Array(a)), size: 2 }], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER)), n: I.length };
  };
  var Princess = class {
    constructor(tx, P2, rig) {
      this.tx = tx;
      this.rig = rig;
      const M = P2.meta;
      this.M = M;
      this.pr = { sk: new Program("skin", VM, FSK), cl: new Program("dress", VM, FCL), mS: new Program("meshSh", VM, SHF), gr: new Program("cloth", VCL, FCL), gS: new Program("clothSh", VCL, SHF), ey: new Program("eye", VEY, FEY), hr: new Program("hair", VHR, FHR), hS: new Program("hairSh", VHR, SHF), br: new Program("braid", VBR, FHR), bS: new Program("braidSh", VBR, SHF) };
      this.mesh = {};
      for (const k in M.meshes) {
        const m = M.meshes[k], b = (d, t) => buf(view(P2, d), t);
        this.mesh[k] = { ...m, vao: vao([{ loc: 0, buf: b(m.p), size: 3, type: gl.SHORT, norm: true }, { loc: 1, buf: b(m.nn), size: 2, type: gl.SHORT, norm: true }, { loc: 2, buf: b(m.bi), size: 4, int: true }, { loc: 3, buf: b(m.bw), size: 4, type: gl.UNSIGNED_BYTE, norm: true }, { loc: 4, buf: b(m.col), size: 4, type: gl.UNSIGNED_BYTE, norm: true }, { loc: 5, buf: b(m.a), size: 4, type: gl.UNSIGNED_BYTE, norm: true }], b(m.i, gl.ELEMENT_ARRAY_BUFFER)), ni: m.i.n, it: m.i.t === "Uint16Array" ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT };
      }
      this.st = {};
      for (const k of ["hair", "brow", "lash"]) {
        const s = M.strands[k], h = Math.ceil(s.n / 8), q = view(P2, s.p), d = new Int16Array(8 * s.m * h * 4);
        for (let g = 0; g < s.n; g++) for (let i = 0; i < s.m; i++) {
          const a = ((g >> 3) * 8 * s.m + g % 8 * s.m + i) * 4, b = (g * s.m + i) * 3;
          d[a] = q[b];
          d[a + 1] = q[b + 1];
          d[a + 2] = q[b + 2];
        }
        this.st[k] = { ...s, tex: tex2D({ w: 8 * s.m, h, ifmt: gl.RGBA16I, fmt: gl.RGBA_INTEGER, type: gl.SHORT, data: d, min: gl.NEAREST, mag: gl.NEAREST }), sa: tex2D({ w: s.n, h: 1, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: view(P2, s.a), min: gl.NEAREST, mag: gl.NEAREST }) };
      }
      const dec = (s) => {
        const q = view(P2, s.p), o = new Float32Array(q.length);
        for (let i = 0; i < q.length; i++) o[i] = s.c[i % 3] + q[i] / 32767 * s.h;
        return o;
      };
      this.dress = new Dress(rig, M);
      this.hair = new Hair(rig, M.strands.hair, dec);
      this.clT = tex2D({ w: TW, h: ROW.n, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, min: gl.NEAREST, mag: gl.NEAREST });
      this.hdT = tex2D({ w: GW, h: GH, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, min: gl.NEAREST, mag: gl.NEAREST });
      this.va0 = gl.createVertexArray();
      this.gv = { sk: gridVao(120, 36), ov: gridVao(132, 36), sl: gridVao(36, 18), vl: gridVao(36, 54), sa: gridVao(5, 40) };
      this.gr = { sk: [SK.nu, SK.nv, ROW.sk, 1], ov: [OV.nu, OV.nv, ROW.ov, 1], sl: [SL.nu, SL.nv, ROW.sl, 1], sr: [SL.nu, SL.nv, ROW.sr, 1], vl: [VL.nu, VL.nv, ROW.vl, 0], s0: [SA.nu, SA.nv, ROW.s0, 0], s1: [SA.nu, SA.nv, ROW.s1, 0] };
      {
        const v = [], I = [], nu = 28, nv = 15;
        for (let e = 0; e < 2; e++) {
          const b = v.length / 3;
          for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) v.push(i / nu * TAU, j / nv * 1.75, e);
          for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
            const k = b + j * (nu + 1) + i;
            I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
          }
        }
        this.eye = { v: vao([{ loc: 0, buf: buf(new Float32Array(v)), size: 3 }], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER)), n: I.length };
      }
      {
        const s = M.strands.braid, q = dec(s), v = [], I = [], S = 7;
        for (let g = 0; g < s.n; g++) {
          const b = v.length / 10;
          for (let i = 0; i < s.m; i++) {
            const at = (k) => {
              k = clamp(k, 0, s.m - 1);
              const o = (g * s.m + k) * 3;
              return [q[o], q[o + 1], q[o + 2]];
            }, p = at(i), T = V.norm(V.sub(at(i + 1), at(i - 1))), up = V.norm(V.sub(p, [0, 1.48, 0.02])), A = V.norm(V.cross(T, up)), N2 = V.cross(A, T), r = 74e-4 * sstep(0, 0.12, i / (s.m - 1)) * (1 - 0.45 * sstep(0.8, 1, i / (s.m - 1))) + 8e-4;
            for (let k = 0; k < S; k++) {
              const a = k / S * TAU, d = V.add(V.mul(A, Math.cos(a)), V.mul(N2, Math.sin(a))), tw = V.norm(V.mad(T, V.cross(T, d), 0.5));
              v.push(...V.mad(p, d, r), ...d, ...tw, (k * 0.37 + g * 0.21) % 1);
            }
          }
          for (let i = 0; i + 1 < s.m; i++) for (let k = 0; k < S; k++) {
            const a = b + i * S + k, c = b + i * S + (k + 1) % S;
            I.push(a, c, a + S, c, c + S, a + S);
          }
        }
        const B = buf(new Float32Array(v));
        this.braid = { v: vao([{ loc: 0, buf: B, size: 3, stride: 40 }, { loc: 1, buf: B, size: 3, stride: 40, off: 12 }, { loc: 2, buf: B, size: 4, stride: 40, off: 24 }], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER)), n: I.length };
      }
      this.blink = 0;
      this.nb = 2;
      this.gz = [0, 0];
      this.gzT = [0, 0];
      this.lod = 2;
      this.rng = RNG(11);
      this.eyes = M.eyes;
      this.E = new Float32Array(15);
      this.eu = [Math.abs(M.eyes[0][0]), M.eyes[0][1], M.eyes[0][2], M.eyeR];
      this.hv = [0, 0, 0];
      this.smile = 0;
    }
    // air：世界の風（m/s）
    update(dt, air) {
      const r = this.rig, B = r.B, s = 1 / PS, vv = [Math.sin(r.yaw) * r.v, 0, Math.cos(r.yaw) * r.v];
      void vv;
      const a = [air[0] * s, 0, air[1] * s];
      this.dress.step(dt, a);
      this.hair.step(dt, [a[0] - Math.sin(r.yaw) * r.v * 0.8, 0, a[2] - Math.cos(r.yaw) * r.v * 0.8]);
      gl.bindTexture(gl.TEXTURE_2D, this.clT.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, ROW.n, gl.RGBA, gl.FLOAT, this.dress.data);
      gl.bindTexture(gl.TEXTURE_2D, this.hdT.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.FLOAT, this.hair.data);
      this.nb -= dt;
      if (this.nb < 0) {
        this.nb = this.rng.chance(0.18) ? 0.32 : this.rng.range(2.4, 5.6);
        this.bt = 0;
      }
      if (this.bt !== void 0) {
        this.bt += dt;
        const q2 = this.bt;
        this.blink = q2 < 0.07 ? q2 / 0.07 : q2 < 0.11 ? 1 : q2 < 0.22 ? 1 - (q2 - 0.11) / 0.11 : 0;
        if (q2 > 0.22) this.bt = void 0;
      }
      const k = 1 - Math.exp(-dt * 14);
      this.gz[0] += (clamp(this.gzT[0], -0.38, 0.38) - this.gz[0]) * k;
      this.gz[1] += (clamp(this.gzT[1], -0.22, 0.2) - this.gz[1]) * k;
      const h = r.R[B.head], q = Q.mul(h, Q.mul(Q.axis([0, 1, 0], this.gz[0]), Q.axis([1, 0, 0], -this.gz[1]))), E2 = this.E;
      for (let i = 0; i < 2; i++) {
        const p = r.pt(B.head, this.eyes[i]);
        E2.set([p[0] * PS, p[1] * PS, p[2] * PS], i * 3);
      }
      E2.set(Q.rot(q, [0, 0, 1]), 6);
      E2.set(Q.rot(q, [0, 1, 0]), 9);
      E2.set(Q.rot(q, [1, 0, 0]), 12);
      this.hd = Q.rot(h, [0, 0, -1]);
    }
    grid(P2, k, g, m, vp) {
      const L = P2.use({ ...this.tx, clT: this.clT });
      if (vp) gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform1f(L.uPass, vp ? 1 : 0);
      gl.uniform1f(L.uM, m);
      gl.uniform4iv(L.uG, this.gr[k]);
      gl.bindVertexArray(g.v);
      gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
      return g.n / 3;
    }
    strands(P2, k, w, kids, skip, vp) {
      const s = this.st[k], per = Math.floor((s.m - 1) / skip) + 1, L = P2.use({ ...this.tx, stT: s.tex, saT: s.sa, hdT: this.hdT });
      const G = 16, n = s.n * kids;
      gl.uniform4fv(L.uQ, this.rig.dq);
      gl.uniform4f(L.uC, s.c[0], s.c[1], s.c[2], s.h);
      gl.uniform4i(L.uS, s.m, kids, skip, G);
      gl.uniform4f(L.uW, ...w);
      if (L.uK) gl.uniform1f(L.uK, this.blink * 0.75);
      if (L.uEye) gl.uniform4fv(L.uEye, this.eu);
      if (L.uHD) gl.uniform3fv(L.uHD, this.hd);
      gl.uniform1f(L.uPass, vp ? 1 : 0);
      if (vp) gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.bindVertexArray(this.sv(per, G));
      gl.drawElementsInstanced(gl.TRIANGLES, (per - 1) * 6 * G, gl.UNSIGNED_SHORT, 0, Math.ceil(n / G));
      return n * (per - 1) * 2;
    }
    sv(per, G) {
      this.svs = this.svs || {};
      const id = per * 100 + G;
      if (!this.svs[id]) {
        const I = [];
        for (let g = 0; g < G; g++) for (let k = 0; k + 1 < per; k++) {
          const a = (g * per + k) * 2;
          I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        this.svs[id] = vao([], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER));
      }
      return this.svs[id];
    }
    meshes(P2, ks, m, vp) {
      const L = P2.use(this.tx);
      gl.uniform4fv(L.uQ, this.rig.dq);
      if (L.uEye) gl.uniform4fv(L.uEye, this.eu);
      if (L.uM) gl.uniform1f(L.uM, m);
      gl.uniform1f(L.uPass, vp ? 1 : 0);
      if (vp) gl.uniformMatrix4fv(L.uVP, false, vp);
      let t = 0;
      for (const k of ks) {
        const q = this.mesh[k];
        if (L.uK) gl.uniform1f(L.uK, k === "skin" ? this.blink * 0.75 : 0);
        gl.uniform4f(L.uC, q.c[0], q.c[1], q.c[2], q.h);
        gl.bindVertexArray(q.vao);
        gl.drawElements(gl.TRIANGLES, q.ni, q.it, 0);
        t += q.ni / 3;
      }
      return t;
    }
    // 不透明な所
    draw(cam, q) {
      const r = this.rig, d = V.dist(cam.eye, [r.p[0] * PS, (r.p[1] + 1.2) * PS, r.p[2] * PS]), mm = d * cam.px * 1e3 / PS;
      this.mm = mm;
      const near = mm < 1.5, mid = mm < 5, P2 = this.pr;
      let t = 0;
      gl.disable(gl.CULL_FACE);
      t += this.meshes(P2.sk, ["skin"], 0);
      t += this.meshes(P2.cl, ["bodice", "yoke", "shoe", "jewel"], 1);
      t += this.grid(P2.gr, "sk", this.gv.sk, 3);
      t += this.grid(P2.gr, "s0", this.gv.sa, 7) + this.grid(P2.gr, "s1", this.gv.sa, 7);
      if (mm < 14) {
        const L = P2.ey.use(this.tx);
        gl.uniform3fv(L.uE, this.E);
        gl.uniform1f(L.uR, this.M.eyeR * PS);
        gl.bindVertexArray(this.eye.v);
        gl.drawElements(gl.TRIANGLES, this.eye.n, gl.UNSIGNED_SHORT, 0);
        t += this.eye.n / 3;
      }
      {
        const L = P2.br.use(this.tx);
        gl.uniform4fv(L.uQ, r.dq);
        gl.uniform1f(L.uPass, 0);
        gl.uniform4f(L.uW, 0, 0, 0, 0);
        gl.bindVertexArray(this.braid.v);
        gl.drawElements(gl.TRIANGLES, this.braid.n, gl.UNSIGNED_SHORT, 0);
        t += this.braid.n / 3;
      }
      t += this.strands(P2.hr, "hair", near ? [85e-5, 3e-3, 1, 0] : mid ? [11e-4, 3e-3, 1.35, 0] : [14e-4, 3e-3, 2.6, 0], near ? q > 1 ? 4 : 3 : mid ? 2 : 1, near ? 1 : 2);
      if (mm < 6) t += this.strands(P2.hr, "brow", [16e-5, 6e-4, 1, 1], 1, 1);
      if (mm < 4) t += this.strands(P2.hr, "lash", [2e-4, 0, 1, 2], 1, 1);
      this.tri = t;
      return t;
    }
    // 透ける布。世界と水を描いた後に、裏・表の順で重ねる
    drawT() {
      const P2 = this.pr.gr;
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.CULL_FACE);
      let t = 0;
      const two = (k, g, m) => {
        gl.cullFace(gl.BACK);
        t += this.grid(P2, k, g, m);
        gl.cullFace(gl.FRONT);
        t += this.grid(P2, k, g, m);
      };
      two("ov", this.gv.ov, 4);
      two("sl", this.gv.sl, 5);
      two("sr", this.gv.sl, 5);
      gl.disable(gl.CULL_FACE);
      t += this.grid(P2, "vl", this.gv.vl, 6);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.cullFace(gl.BACK);
      this.tri += t;
    }
    shadow(vp) {
      const P2 = this.pr;
      gl.disable(gl.CULL_FACE);
      this.meshes(P2.mS, ["skin", "bodice"], 0, vp);
      this.grid(P2.gS, "ov", this.gv.ov, 4, vp);
      this.grid(P2.gS, "sl", this.gv.sl, 5, vp);
      this.grid(P2.gS, "sr", this.gv.sl, 5, vp);
      this.grid(P2.gS, "vl", this.gv.vl, 6, vp);
      this.strands(P2.hS, "hair", [14e-4, 3e-3, 2.2, 0], 1, 2, vp);
    }
  };

  // src/input.js
  var Input = class {
    constructor(cv2, app2) {
      this.cv = cv2;
      this.app = app2;
      this.p = /* @__PURE__ */ new Map();
      this.moved = this.multi = false;
      const on = (t, f) => cv2.addEventListener(t, f, { passive: false });
      on("pointerdown", (e) => {
        e.preventDefault();
        try {
          cv2.setPointerCapture(e.pointerId);
        } catch {
        }
        if (this.p.size >= 2) return;
        this.p.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), b: e.button });
        if (this.p.size === 1) this.moved = this.multi = false;
        else this.multi = this.moved = true;
        app2.touched();
      });
      on("pointermove", (e) => {
        const q = this.p.get(e.pointerId);
        if (!q) return;
        e.preventDefault();
        const dx = e.clientX - q.x, dy = e.clientY - q.y;
        if (Math.hypot(e.clientX - q.x0, e.clientY - q.y0) > 13) this.moved = true;
        let o = null;
        if (this.p.size === 2) {
          for (const [k, v] of this.p) if (k !== e.pointerId) o = v;
        }
        const d0 = o ? Math.hypot(q.x - o.x, q.y - o.y) : 0;
        if (!this.moved) return;
        q.x = e.clientX;
        q.y = e.clientY;
        app2.touched(true);
        if (o) {
          const d1 = Math.hypot(q.x - o.x, q.y - o.y);
          if (d0 > 8 && d1 > 8) this.zoom(d0 / d1);
          this.pan(dx / 2, dy / 2);
        } else if (q.b === 2 || e.shiftKey) this.pan(dx, dy);
        else this.orbit(dx, dy);
      });
      const up = (e) => {
        const q = this.p.get(e.pointerId);
        if (!q) return;
        e.preventDefault();
        this.p.delete(e.pointerId);
        if (!this.moved && !this.multi && e.type === "pointerup" && performance.now() - q.t < 900) app2.tap(e.clientX / cv2.clientWidth, e.clientY / cv2.clientHeight);
        app2.touched();
      };
      on("pointerup", up);
      on("pointercancel", up);
      on("lostpointercapture", (e) => this.p.delete(e.pointerId));
      on("wheel", (e) => {
        e.preventDefault();
        app2.touched(true);
        this.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * (e.ctrlKey ? 8e-3 : 14e-4)));
      });
      on("contextmenu", (e) => e.preventDefault());
      for (const t of ["gesturestart", "gesturechange", "gestureend", "touchstart", "touchmove", "dblclick"]) window.addEventListener(t, (e) => e.cancelable && e.preventDefault(), { passive: false });
    }
    orbit(dx, dy) {
      const c = this.app.cam, k = 2.7 / (Math.min(this.cv.clientWidth, this.cv.clientHeight) || 800);
      if (c.cine && c.ck > 0.02) {
        c.cine.yaw -= dx * k * c.ck;
        c.cine.pitch = clamp(c.cine.pitch + dy * k * 0.8 * c.ck, minPitch(c.cine.dist), 1.3);
      }
      c.tyaw -= dx * k;
      c.tpitch = clamp(c.tpitch + dy * k * 0.8, minPitch(c.tdist), 1.35);
    }
    zoom(f) {
      const c = this.app.cam;
      if (c.cine && c.ck > 0.02) c.cine.dist = clamp(c.cine.dist * f, 3, MAX_D);
      c.tdist = clamp(c.tdist * f, MIN_D, MAX_D);
    }
    pan(dx, dy) {
      const a = this.app, c = a.cam, k = 2 * Math.tan(c.fy / 2) * Math.max(2, c.d) / (this.cv.clientHeight || 800), s = Math.sin(c.yaw), o = Math.cos(c.yaw), fz = dy * k * 1.25, fx = -dx * k;
      c.pan[0] += fx * o - fz * s;
      c.pan[1] += -fx * s - fz * o;
      const p = a.pos, x = p[0] + c.pan[0], z = p[2] + c.pan[1], r = Math.hypot(x, z), R = 85;
      if (r > R) {
        c.pan[0] = x * R / r - p[0];
        c.pan[1] = z * R / r - p[2];
      }
      a.panT = a.time;
    }
  };

  // src/main.js
  var cv = document.getElementById("c");
  var Q2 = new URLSearchParams(location.search);
  var app = window.__game = { W, ready: false };
  var size = typeof define_SIZES_default === "undefined" ? {} : define_SIZES_default;
  async function boot() {
    const t0 = performance.now(), mark = app.boot = {}, m = (k) => mark[k] = Math.round(performance.now() - t0);
    initGL(cv);
    gl.getExtension("EXT_color_buffer_float");
    gl.getExtension("EXT_color_buffer_half_float");
    gl.getExtension("OES_texture_float_linear");
    gl.getExtension("KHR_parallel_shader_compile");
    const lv = document.getElementById("lv");
    onProgress(Object.values(size).reduce((a, b) => a + b, 0), (k) => lv && lv.setAttribute("y", String(92 - 84 * Math.min(1, k) * 0.92)));
    const names = Object.keys(size), packs = {};
    await Promise.all(names.map(async (n) => packs[n] = await loadPack("assets/" + n + ".bin")));
    m("資材");
    const tx = app.tx = {};
    tx.noiseT = tex2D({ w: 512, h: 512, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: noiseData(), wrap: gl.REPEAT, mips: true, aniso: 4 });
    if (packs.ground) openGround(packs.ground);
    else {
      const N2 = 1024, c = 0.25, h = new Float32Array(N2 * N2);
      for (let j = 0; j < N2; j++) for (let i = 0; i < N2; i++) h[j * N2 + i] = W.fb((i - N2 / 2) * c, (j - N2 / 2) * c);
      W.near = { N: N2, c, o: N2 / 2, h };
      W.mid = null;
      W.H = /* @__PURE__ */ ((f) => (x, z) => f(x, z))(W.H);
    }
    tx.dynT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array(4) });
    tx.trT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([128, 128, 0, 128]) });
    m("世界");
    const f4 = 4, base = 16 * 4, names4 = ["eye", "KD", "KC", "AU", "AT", "AA", "AG", "HZ", "wind", "misc", "pool", "blm", "blm2", "prn", "shp"], O = { VP: 0, iVP: 16, SS: 32, SD: 48 };
    let o = base;
    for (const n of names4) {
      O[n] = o;
      o += f4;
    }
    O.rip = o;
    o += NRIP * 4;
    O.dl = o;
    o += NDL * 8;
    O.blob = o;
    o += NBLOB * 4;
    const G = app.G = new Float32Array(o);
    app.O = O;
    const ubo = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferData(gl.UNIFORM_BUFFER, G.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
    app.push = () => {
      gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, G);
    };
    const light = app.light = new Light();
    tx.skyT = light.tex;
    const sh2 = app.sh = new Shadows();
    tx.ssT = sh2.s.tex;
    tx.sdT = sh2.d.tex;
    const dum = depthTarget(1).tex, shTx = { ...tx, ssT: dum, sdT: dum };
    const ground = app.ground = makeGround(tx, packs.ground, packs.tex ? mipTex(view(packs.tex, packs.tex.meta.rip.d), packs.tex.meta.rip.N, 4, { wrap: gl.REPEAT, aniso: 8 }) : null), sky = app.sky = makeSky(tx), post = app.post = new Post(), rig = app.rig = new Rig(packs.princess.meta), PR = app.PR = new Princess(tx, packs.princess, rig);
    finishAll();
    m("シェーダ");
    const cam = app.cam = new Camera();
    app.time = 0;
    app.pos = [0, 0, 0];
    app.day = 0;
    app.moonT = 1;
    app.level = -9;
    W.pool = -9;
    app.air = [1, 0.3];
    app.qual = 1;
    app.place = (x, z, yaw) => {
      rig.place(x / PS, z / PS, yaw);
      PR.dress.reset();
    };
    app.place(0, 38, Math.PI * 0.95);
    app.touched = () => {
    };
    app.tap = () => {
    };
    app.input = new Input(cv, app);
    void pickGround;
    void wrapA;
    void SUN;
    void moonDir;
    void V;
    void lerp;
    void clamp;
    void sstep;
    app.lightSync = () => {
      const L = light;
      L.set(app.day, 1);
      G.set([...L.kd, 1], O.KD);
      G.set([...L.kc, L.isMoon ? 1 : 0], O.KC);
      G.set([...L.au, L.lamp], O.AU);
      G.set([...L.at, L.lamp], O.AT);
      G.set([...L.aa, L.star], O.AA);
      G.set([...L.ag, 0], O.AG);
      G.set([L.haze, 4e-3, L.hz, 60], O.HZ);
    };
    app.staticShadow = () => {
      app.lightSync();
      app.push();
      const M = sh2.stat(light.kd);
      ground.shadow(M);
      sh2.end();
      G.set(M, O.SS);
      app.push();
    };
    app.step = (dt) => {
      app.time += dt;
      rig.move(dt, app.want || { yaw: null, v: 0 });
      PR.update(dt, app.air);
      app.pos = [rig.p[0] * PS, rig.p[1] * PS, rig.p[2] * PS];
      cam.update(dt, app.pos, app.time < 0.1);
    };
    app.render = (w, h, aa = 4) => {
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      post.resize(w, h, aa);
      cam.matrices(w, h);
      app.lightSync();
      G.set(cam.VP, O.VP);
      G.set(cam.iVP, O.iVP);
      G.set([...cam.eye, app.time], O.eye);
      G.set([0.95, 0.3, 2.5, 1], O.wind);
      G.set([cam.px, light.exp, app.lampR || 0, light.night], O.misc);
      G.set([W.pool, app.fill || 0, 0, 0], O.pool);
      G.set([0, 0, -9, -9], O.blm);
      G.set([0, 1, 0, 0], O.blm2);
      G.set([...app.pos, 1 / sh2.d.n], O.prn);
      const r = cam.d < 2.2 ? 0.8 : cam.d < 7 ? 1.4 : 3.4;
      G.set([256 / 4096, 90 / 2048, 2 * r / sh2.d.n, h], O.shp);
      for (let i = 0; i < NBLOB; i++) G.set([0, -99, 0, 0], O.blob + i * 4);
      G.set([...app.pos, 0.3], O.blob);
      app.push();
      const M = sh2.dyn(light.kd, [app.pos[0], app.pos[1] + (cam.d < 2.2 ? 0.95 : 0.7), app.pos[2]], r);
      PR.shadow(M);
      sh2.end();
      G.set(M, O.SD);
      app.push();
      void shTx;
      post.begin();
      app.tris = ground.draw(cam) + PR.draw(cam, app.qual);
      sky.moon = [...moonDir(1), light.isMoon ? 1 : 0];
      sky.sun = [...SUN, app.day < 1.5 ? 1 : 0];
      sky.draw(w / h);
      PR.drawT();
      post.end(w, h, 0.5, 0.1, [0, 0, 0, 0]);
    };
    app.staticShadow();
    m("影");
    app.ready = true;
    document.getElementById("w").style.opacity = 0;
    if (!Q2.has("test")) {
      let last = 0;
      const frame = (t) => {
        requestAnimationFrame(frame);
        const dt = Math.min(0.05, last ? (t - last) / 1e3 : 0.016);
        last = t;
        app.step(dt);
        const k = Math.min(devicePixelRatio || 1, 1.5);
        app.render(Math.round(innerWidth * k), Math.round(innerHeight * k));
      };
      requestAnimationFrame(frame);
    }
  }
  boot().catch((e) => {
    app.error = String(e && e.stack || e);
    console.error(e);
  });
})();
