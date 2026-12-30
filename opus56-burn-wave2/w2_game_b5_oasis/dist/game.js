(() => {
  // <define:SIZES>
  var define_SIZES_default = { camel: 319829, dune: 1634646, far: 5205264, fine: 15890140, fox: 90412, ground: 3074714, near: 21519858, objs: 662660, princess: 1031007, tex: 1958446 };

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
  function tex2D({ w, h, ifmt, fmt, type, data = null, min, mag, wrap: wrap4, mips = false, aniso = 0, compare = false }) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
    min = min || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap4 || gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap4 || gl.CLAMP_TO_EDGE);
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
  function oklch(L, C4, H) {
    const h = H * Math.PI / 180;
    let c2 = C4, rgb;
    for (let i = 0; i < 24; i++) {
      rgb = oklabToLinear(L, c2 * Math.cos(h), c2 * Math.sin(h));
      if (Math.min(...rgb) >= -5e-4 && Math.max(...rgb) <= 1.0005) break;
      c2 *= 0.94;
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
  var f3 = (c2) => `vec3(${c2.map((v) => v.toFixed(5)).join(",")})`;
  var col = (l, c2, h) => f3(oklch(l, c2, h));
  var GLOBALS = `
layout(std140) uniform Globals {
  mat4 VP; mat4 iVP; mat4 SS; mat4 SD; mat4 SBo; mat4 SCa; // 影：SS=動かない物（1枚を使い回す） SD=姫のまわり SBo=渡し舟 SCa=歩くらくだ（SD・SBo・SCa は1枚を4つに分けて使う）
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
float shStat(vec3 wp,vec3 n){vec3 a=(SS*vec4(wp+n*0.07,1.0)).xyz;float e=max(abs(a.x),abs(a.y));if(e>=0.995||a.z>=1.0)return 1.0;float s=tap(ssT,a.xy*0.5+0.5,a.z*0.5+0.5-0.00010,vec2(1.3/4096.0,1.3/2048.0));return mix(s,1.0,smoothstep(0.90,0.99,e));}
float shTile(mat4 M,vec3 p,vec2 q){vec3 a=(M*vec4(p,1.0)).xyz;if(max(abs(a.x),abs(a.y))<0.98&&abs(a.z)<1.0)return tap(sdT,a.xy*0.25+0.25+q,a.z*0.5+0.5-0.0006,vec2(1.3*prn.w));return 1.0;}
float shDyn(vec3 wp,vec3 n){return min(shTile(SD,wp+n*(0.006+0.8*shp.z),vec2(0.0)),min(shTile(SBo,wp+n*0.014,vec2(0.5,0.0)),shTile(SCa,wp+n*0.010,vec2(0.0,0.5))));}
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
  function noiseData(N6 = 512, period = 64) {
    const o = new Uint8Array(N6 * N6 * 4), h = (i, j, k) => {
      let x = Math.imul((i % period + period) % period, 374761393) ^ Math.imul((j % period + period) % period, 668265263) ^ Math.imul(k + 7, 1274126177);
      x = Math.imul(x ^ x >>> 13, 1274126177);
      return ((x ^ x >>> 16) >>> 0) / 4294967296;
    };
    const T = [0, 1, 2, 3].map((k) => {
      const t = new Float32Array(period * period);
      for (let j = 0; j < period; j++) for (let i = 0; i < period; i++) t[j * period + i] = h(i, j, k);
      return t;
    }), s = period / N6;
    for (let y = 0; y < N6; y++) for (let x = 0; x < N6; x++) {
      const u = (x + 0.5) * s, v = (y + 0.5) * s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * f * (f * (f * 6 - 15) + 10), b = g * g * g * (g * (g * 6 - 15) + 10), i1 = (i + 1) % period, j1 = (j + 1) % period;
      for (let k = 0; k < 4; k++) {
        const t = T[k], p = t[j * period + i], q = t[j * period + i1], r = t[j1 * period + i], w = t[j1 * period + i1];
        o[(y * N6 + x) * 4 + k] = (p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b) * 255;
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
      const c2 = new Uint16Array(16), of = new Uint16Array(16), y = new Uint16Array(L.length);
      for (const l of L) c2[l]++;
      c2[0] = 0;
      for (let i = 1; i < 16; i++) of[i] = of[i - 1] + c2[i - 1];
      for (let i = 0; i < L.length; i++) if (L[i]) y[of[L[i]]++] = i;
      return { c: c2, y };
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
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB2 = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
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
        const nl3 = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C4 = new Uint8Array(19);
        for (let i = 0; i < nc; i++) C4[OR[i]] = bits(3);
        const ct = tree(C4), L = new Uint8Array(nl3 + nd);
        for (let i = 0; i < nl3 + nd; ) {
          const y = sym(ct);
          if (y < 16) L[i++] = y;
          else {
            const v = y === 16 ? L[i - 1] : 0;
            let r = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7);
            while (r--) L[i++] = v;
          }
        }
        lt = tree(L.subarray(0, nl3));
        dt = tree(L.subarray(nl3));
      }
      for (; ; ) {
        const y = sym(lt);
        if (y < 256) {
          room(1);
          o[op++] = y;
        } else if (y === 256) break;
        else {
          const l = LB[y - 257] + bits(LE[y - 257]), e = sym(dt), d = DB2[e] + bits(DE[e]);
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
        const rd = r.body.getReader(), c2 = [];
        for (; ; ) {
          const { done, value } = await rd.read();
          if (done) break;
          c2.push(value);
          got += value.length;
          st.done += value.length;
          st.cb && st.cb(Math.min(1, st.done / st.total));
        }
        const o = new Uint8Array(got);
        let p = 0;
        for (const x of c2) {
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
      for (let c2 = 0; c2 < 4; c2++) for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c2 * 4 + k];
        o[c2 * 4 + r] = s;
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
    lookAt(e, c2, up = [0, 1, 0]) {
      const z = V.norm(V.sub(e, c2));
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
      const a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c2 = [m[8], m[9], m[10]];
      const x = V.cross(b, c2), y = V.cross(c2, a), z = V.cross(a, b);
      return V.norm([x[0] * n[0] + y[0] * n[1] + z[0] * n[2], x[1] * n[0] + y[1] * n[1] + z[1] * n[2], x[2] * n[0] + y[2] * n[1] + z[2] * n[2]]);
    },
    inv(m) {
      const a = Float64Array.from(m), o = Float64Array.from(M4.ident());
      for (let c2 = 0; c2 < 4; c2++) {
        let p = c2;
        for (let r = c2; r < 4; r++) if (Math.abs(a[c2 * 4 + r]) > Math.abs(a[c2 * 4 + p])) p = r;
        for (let k = 0; k < 4; k++) {
          let t = a[k * 4 + c2];
          a[k * 4 + c2] = a[k * 4 + p];
          a[k * 4 + p] = t;
          t = o[k * 4 + c2];
          o[k * 4 + c2] = o[k * 4 + p];
          o[k * 4 + p] = t;
        }
        const d = a[c2 * 4 + c2];
        for (let k = 0; k < 4; k++) {
          a[k * 4 + c2] /= d;
          o[k * 4 + c2] /= d;
        }
        for (let r = 0; r < 4; r++) if (r !== c2) {
          const f = a[c2 * 4 + r];
          for (let k = 0; k < 4; k++) {
            a[k * 4 + r] -= f * a[k * 4 + c2];
            o[k * 4 + r] -= f * o[k * 4 + c2];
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
      const c2 = V.cross(a, b), q = [c2[0], c2[1], c2[2], 1 + d], l = Math.hypot(...q);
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
  function hash2(x, y, seed = 0) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }

  // node_modules/meshoptimizer/meshopt_decoder.mjs
  var MeshoptDecoder = (function() {
    var wasm_base = "b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb";
    var wasm_simd = "b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb";
    var detector = new Uint8Array([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      4,
      1,
      96,
      0,
      0,
      3,
      3,
      2,
      0,
      0,
      5,
      3,
      1,
      0,
      1,
      12,
      1,
      0,
      10,
      22,
      2,
      12,
      0,
      65,
      0,
      65,
      0,
      65,
      0,
      252,
      10,
      0,
      0,
      11,
      7,
      0,
      65,
      0,
      253,
      15,
      26,
      11
    ]);
    var wasmpack = new Uint8Array([
      32,
      0,
      65,
      2,
      1,
      106,
      34,
      33,
      3,
      128,
      11,
      4,
      13,
      64,
      6,
      253,
      10,
      7,
      15,
      116,
      127,
      5,
      8,
      12,
      40,
      16,
      19,
      54,
      20,
      9,
      27,
      255,
      113,
      17,
      42,
      67,
      24,
      23,
      146,
      148,
      18,
      14,
      22,
      45,
      70,
      69,
      56,
      114,
      101,
      21,
      25,
      63,
      75,
      136,
      108,
      28,
      118,
      29,
      73,
      115
    ]);
    if (typeof WebAssembly !== "object") {
      return {
        supported: false
      };
    }
    var wasm = WebAssembly.validate(detector) ? unpack(wasm_simd) : unpack(wasm_base);
    var instance;
    var ready = WebAssembly.instantiate(wasm, {}).then(function(result) {
      instance = result.instance;
      instance.exports.__wasm_call_ctors();
    });
    function unpack(data) {
      var result = new Uint8Array(data.length);
      for (var i = 0; i < data.length; ++i) {
        var ch = data.charCodeAt(i);
        result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
      }
      var write = 0;
      for (var i = 0; i < data.length; ++i) {
        result[write++] = result[i] < 60 ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
      }
      return result.buffer.slice(0, write);
    }
    function decode(instance2, fun, target, count, size2, source, filter) {
      var sbrk = instance2.exports.sbrk;
      var count4 = count + 3 & ~3;
      var tp = sbrk(count4 * size2);
      var sp = sbrk(source.length);
      var heap = new Uint8Array(instance2.exports.memory.buffer);
      heap.set(source, sp);
      var res = fun(tp, count, size2, sp, source.length);
      if (res == 0 && filter) {
        filter(tp, count4, size2);
      }
      target.set(heap.subarray(tp, tp + count * size2));
      sbrk(tp - sbrk(0));
      if (res != 0) {
        throw new Error("Malformed buffer data: " + res);
      }
    }
    var filters = {
      NONE: "",
      OCTAHEDRAL: "meshopt_decodeFilterOct",
      QUATERNION: "meshopt_decodeFilterQuat",
      EXPONENTIAL: "meshopt_decodeFilterExp",
      COLOR: "meshopt_decodeFilterColor"
    };
    var decoders = {
      ATTRIBUTES: "meshopt_decodeVertexBuffer",
      TRIANGLES: "meshopt_decodeIndexBuffer",
      INDICES: "meshopt_decodeIndexSequence"
    };
    var workers = [];
    var requestId = 0;
    function createWorker(url) {
      var worker = {
        object: new Worker(url),
        pending: 0,
        requests: {}
      };
      worker.object.onmessage = function(event) {
        var data = event.data;
        worker.pending -= data.count;
        worker.requests[data.id][data.action](data.value);
        delete worker.requests[data.id];
      };
      return worker;
    }
    function initWorkers(count) {
      var source = "self.ready = WebAssembly.instantiate(new Uint8Array([" + new Uint8Array(wasm) + "]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = " + workerProcess.name + ";" + decode.toString() + workerProcess.toString();
      var blob = new Blob([source], { type: "text/javascript" });
      var url = URL.createObjectURL(blob);
      for (var i = workers.length; i < count; ++i) {
        workers[i] = createWorker(url);
      }
      for (var i = count; i < workers.length; ++i) {
        workers[i].object.postMessage({});
      }
      workers.length = count;
      URL.revokeObjectURL(url);
    }
    function decodeWorker(count, size2, source, mode, filter) {
      var worker = workers[0];
      for (var i = 1; i < workers.length; ++i) {
        if (workers[i].pending < worker.pending) {
          worker = workers[i];
        }
      }
      return new Promise(function(resolve, reject) {
        var data = new Uint8Array(source);
        var id = ++requestId;
        worker.pending += count;
        worker.requests[id] = { resolve, reject };
        worker.object.postMessage({ id, count, size: size2, source: data, mode, filter }, [data.buffer]);
      });
    }
    function workerProcess(event) {
      var data = event.data;
      self.ready.then(function(instance2) {
        if (!data.id) {
          return self.close();
        }
        try {
          var target = new Uint8Array(data.count * data.size);
          decode(instance2, instance2.exports[data.mode], target, data.count, data.size, data.source, instance2.exports[data.filter]);
          self.postMessage({ id: data.id, count: data.count, action: "resolve", value: target }, [target.buffer]);
        } catch (error) {
          self.postMessage({ id: data.id, count: data.count, action: "reject", value: error });
        }
      });
    }
    return {
      ready,
      supported: true,
      useWorkers: function(count) {
        initWorkers(count);
      },
      decodeVertexBuffer: function(target, count, size2, source, filter) {
        decode(instance, instance.exports.meshopt_decodeVertexBuffer, target, count, size2, source, instance.exports[filters[filter]]);
      },
      decodeIndexBuffer: function(target, count, size2, source) {
        decode(instance, instance.exports.meshopt_decodeIndexBuffer, target, count, size2, source);
      },
      decodeIndexSequence: function(target, count, size2, source) {
        decode(instance, instance.exports.meshopt_decodeIndexSequence, target, count, size2, source);
      },
      decodeGltfBuffer: function(target, count, size2, source, mode, filter) {
        decode(instance, instance.exports[decoders[mode]], target, count, size2, source, instance.exports[filters[filter]]);
      },
      decodeGltfBufferAsync: function(count, size2, source, mode, filter) {
        if (workers.length > 0) {
          return decodeWorker(count, size2, source, decoders[mode], filters[filter]);
        }
        return ready.then(function() {
          var target = new Uint8Array(count * size2);
          decode(instance, instance.exports[decoders[mode]], target, count, size2, source, instance.exports[filters[filter]]);
          return target;
        });
      }
    };
  })();

  // src/base/unpack.js
  var meshReady = MeshoptDecoder.ready;
  function unplane(P2, t) {
    const N6 = t.N, b = view(P2, t.d), n = N6 * N6, q = new Uint16Array(n), h = new Float32Array(n);
    for (let j = 0, k = 0; j < N6; j++) {
      let l = 0, ul = 0;
      for (let i = 0; i < N6; i++, k++) {
        const z = b[k] | b[n + k] << 8, d = z & 1 ? -(z + 1 >> 1) : z >> 1, u = j ? q[k - N6] : 0, v = d + u + l - ul & 65535;
        q[k] = v;
        h[k] = t.lo + v * t.s;
        l = v;
        ul = u;
      }
    }
    return { N: N6, c: t.c, o: N6 / 2, h };
  }
  function unchan(P2, t, ch = 4) {
    const N6 = t.N, b = view(P2, t.d), n = N6 * N6, o = new Uint8Array(n * ch);
    for (let c2 = 0; c2 < ch; c2++) {
      let k = c2 * n;
      for (let j = 0; j < N6; j++) {
        let a = 0, p = j * N6 * ch + c2;
        for (let i = 0; i < N6; i++, k++, p += ch) {
          a = a + b[k] & 255;
          o[p] = a;
        }
      }
    }
    return o;
  }
  var raw = (P2, d) => new Uint8Array(P2.body.buffer, d.o, d.n);
  function unmesh(P2, vs, is, stride2) {
    let nv = 0, ni = 0;
    for (const v of vs) nv += v.c;
    for (const i of is) ni += i.c;
    const V2 = new Uint8Array(nv * stride2), I = new Uint32Array(ni);
    let o = 0;
    for (const v of vs) {
      MeshoptDecoder.decodeVertexBuffer(V2.subarray(o, o + v.c * stride2), v.c, stride2, raw(P2, v));
      o += v.c * stride2;
    }
    o = 0;
    for (const i of is) {
      MeshoptDecoder.decodeIndexBuffer(new Uint8Array(I.buffer, o * 4, i.c * 4), i.c, 4, raw(P2, i));
      o += i.c;
    }
    return { V: V2, I, nv, ni };
  }
  async function unmeshSlow(P2, vs, is, stride2, each) {
    if (typeof Worker !== "undefined") {
      try {
        MeshoptDecoder.useWorkers(1);
      } catch {
      }
    }
    let o = 0;
    const go = (d, s, mode) => MeshoptDecoder.decodeGltfBufferAsync ? MeshoptDecoder.decodeGltfBufferAsync(d.c, s, raw(P2, d).slice(), mode) : (() => {
      const t = new Uint8Array(d.c * s);
      mode === "ATTRIBUTES" ? MeshoptDecoder.decodeVertexBuffer(t, d.c, s, raw(P2, d)) : MeshoptDecoder.decodeIndexBuffer(t, d.c, s, raw(P2, d));
      return t;
    })();
    for (const v of vs) {
      await each(0, o, await go(v, stride2, "ATTRIBUTES"));
      o += v.c * stride2;
    }
    o = 0;
    for (const i of is) {
      await each(1, o, await go(i, 4, "TRIANGLES"));
      o += i.c * 4;
    }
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
  W.H = (x, z) => {
    if (!W.near) return W.fb(x, z);
    if (!W.mid) return bil(W.near, x, z);
    const a = wNear(x, z);
    if (a >= 1) return bil(W.near, x, z);
    const q = bil(W.mid, x, z);
    return a > 0 ? lerp(q, bil(W.near, x, z), a) : q;
  };
  W.S = (x, z) => W.surf && inside(W.surf, x, z) > 0.5 ? Math.max(bil(W.surf, x, z), -9) : W.H(x, z);
  var E = 0.14;
  W.Sn = (x, z) => {
    const a = W.S(x - E, z), b = W.S(x + E, z), c2 = W.S(x, z - E), d = W.S(x, z + E);
    return [(a + b + c2 + d) * 0.25, (b - a) / (2 * E), (d - c2) / (2 * E)];
  };
  W.fb = (x, z) => {
    const y = -z, a = Math.hypot(x, y) - 34, b = 29 - Math.hypot(x, y - 12.5), h = clamp(0.5 + 0.5 * (a - b) / 4, 0, 1), d = b * (1 - h) + a * h + 4 * h * (1 - h);
    return d < 0 ? Math.max(-2.6, d * 0.32) : Math.min(1.2 + 0.4 * Math.sin(x * 0.1) + d * 0.02, d * 0.16);
  };
  W.poolD = (x, z) => W.pool - W.H(x, z);
  function openGround(P2) {
    const m = P2.meta;
    W.near = unplane(P2, m.near);
    W.surf = unplane(P2, m.surf);
    W.mid = unplane(P2, m.mid);
    W.block = unplane(P2, m.top);
    W.ceil = m.ceil ? unplane(P2, m.ceil) : null;
    const b = view(P2, m.walk.d), N6 = m.walk.N, d = new Uint8Array(N6 * N6);
    for (let i = 0; i < N6 * N6; i++) d[i] = b[i >> 3] >> 7 - (i & 7) & 1;
    W.walk = { N: N6, c: m.walk.c, o: N6 / 2, d };
    W.meta = m;
    return W;
  }
  W.free = (x, z) => {
    const w = W.walk;
    if (!w) return true;
    const i = Math.round(x / w.c + w.o), j = Math.round(z / w.c + w.o);
    return i > 1 && j > 1 && i < w.N - 2 && j < w.N - 2 && w.d[j * w.N + i] === 1;
  };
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
  var moonDisc = (t) => dir(lerp(9.5, 4.2, t), lerp(-2.5, 13.2, t));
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
      sun: [0.79, 0.112, 270],
      si: 1.02,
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
      let c2, k;
      if (sw) {
        c2 = f < 0.5 ? A.sun : B.sun;
        k = f < 0.5 ? A.si * (1 - sstep(0, 0.46, f)) : B.si * sstep(0.54, 1, f);
      } else {
        c2 = mixLch(A.sun, B.sun, f);
        k = lerp(A.si, B.si, f);
      }
      void m;
      const rgb = oklch(...c2), mx = Math.max(...rgb);
      this.kc = rgb.map((v) => v / mx * k);
      this.kd = this.isMoon ? moonDir(mt) : SUN.slice();
      this.ks = k;
      const row = (k2) => A[k2].map((q, j) => mixLch(q, B[k2][j], f)), aw = row("away"), tw = row("tow"), d = this.data, ev = (S2, x) => {
        let j = 0;
        while (j < 4 && x > P[j + 1]) j++;
        const u = clamp((x - P[j]) / (P[j + 1] - P[j]), 0, 1), e = u * u * (3 - 2 * u), q = mixLch(S2[j], S2[j + 1], e);
        return oklch(...q);
      };
      const au = n("au"), up = [0, 0, 0], sa = [0, 0, 0], st3 = [0, 0, 0];
      let wu = 0, ws = 0;
      for (let x = 0; x < N; x++) {
        const q = (x + 0.5) / N, y = q * q, a = ev(aw, q), b = ev(tw, q);
        d.set([...a, 1], x * 4);
        d.set([...b, 1], (N + x) * 4);
        const w1 = y * q, w2 = (1 - y) * q;
        for (let c22 = 0; c22 < 3; c22++) {
          up[c22] += (a[c22] + b[c22]) * 0.5 * w1;
          sa[c22] += a[c22] * w2;
          st3[c22] += b[c22] * w2;
        }
        wu += w1;
        ws += w2;
      }
      this.au = up.map((v) => v / wu * au);
      this.at = st3.map((v) => v / ws * au * 0.8);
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
  var minPitch = (D5) => lerp(-0.32, 0.07, sstep(16, 70, D5));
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
      this.VP = null;
      this.w = 4;
      this.h = 3;
      this.far = 3e4;
      this.ep = void 0;
      this.sw = this.sa = this.lift = 0;
    }
    update(dt, p, snap) {
      const k = snap ? 1 : 1 - Math.exp(-dt * 9), k2 = snap || !(this.slow > 0) ? k : 1 - Math.exp(-dt * lerp(9, 1.7, Math.min(1, this.slow)));
      this.slow = Math.max(0, (this.slow || 0) - dt);
      this.yaw += (this.tyaw - this.yaw) * k;
      this.pitch += (this.tpitch - this.pitch) * k2;
      this.dist *= Math.pow(this.tdist / this.dist, k2);
      const c2 = this.cine, m = c2 ? this.ck * this.ck * this.ck * (this.ck * (this.ck * 6 - 15) + 10) : 0;
      let yaw = this.yaw, pit = this.pitch, D5 = this.dist;
      if (m > 0) {
        yaw += wrapA(c2.yaw - yaw) * m;
        pit = lerp(pit, c2.pitch, m);
        D5 *= Math.pow(c2.dist / D5, m);
      }
      this.cm = m;
      this.ey = yaw;
      this.D = D5;
      const nr = 1 - sstep(1.4, 7, D5), far = sstep(11, 55, D5), px = p[0] + this.pan[0], pz = p[2] + this.pan[1], cx = lerp(px, px * 0.35, far), cz = lerp(pz, pz * 0.35, far), pan = Math.hypot(...this.pan), own = 1 - sstep(0.3, 2.5, pan), gy = lerp(W.S(cx, cz), 0.3, far);
      let want = [cx, lerp(gy, p[1], own * (1 - far)) + (lerp(0.86, 1.13, nr) - (this.low0 || 0)) * (1 - far) + far * 1.2, cz];
      if (m > 0) want = V.lerp(want, c2.tgt, m);
      const s = snap ? 1 : 1 - Math.exp(-dt * 6.5);
      for (let i = 0; i < 3; i++) this.tgt[i] += (want[i] - this.tgt[i]) * s;
      let mn = -9;
      {
        const dx = Math.sin(yaw), dz = Math.cos(yaw), [x0, y0, z0] = this.tgt, yy = y0 - 0.45;
        for (let t = 0.7; t < D5; t += 0.4 + t * 0.12) mn = Math.max(mn, Math.atan2(W.H(x0 + dx * t, z0 + dz * t) + 0.35 - yy, t) + 0.04);
      }
      const P2 = c2 && c2.sky && m > 0 ? lerp(Math.max(this.pitch, minPitch(this.dist), mn), c2.pitch, m) : Math.max(pit, minPitch(D5), mn);
      if (this.ep === void 0 || snap) this.ep = P2;
      this.ep += (P2 - this.ep) * (1 - Math.exp(-dt * 5));
      this.solve(dt, snap);
    }
    dir(yaw = this.ey, pitch = this.ep) {
      const c2 = Math.cos(pitch);
      return [Math.sin(yaw) * c2, Math.sin(pitch), Math.cos(yaw) * c2];
    }
    // 目を置いてよい余白（m）。0 以上なら安全。建物は「屋根の上」と「屋根の下の空き」の2つの高さで見る
    low(e) {
      return e[1] - Math.max(W.H(e[0], e[2]), W.pool) - this.gm;
    }
    free(e) {
      let m = this.low(e);
      if (W.block) {
        const b = W.block, i = Math.round(e[0] / b.c + b.o), j = Math.round(e[2] / b.c + b.o);
        if (i > 0 && j > 0 && i < b.N - 1 && j < b.N - 1) {
          const k = j * b.N + i;
          this.bh = b.h[k] - W.H(e[0], e[2]);
          m = Math.min(m, Math.max(e[1] - b.h[k] - 0.18, W.ceil ? Math.min(W.ceil.h[k] - 0.2 - e[1], e[1] - W.surf.h[k] - 0.12) : -9));
        }
      }
      return m;
    }
    // その向きで、どこまで下がれるか。柱や塀のような薄い物（合わせて 0.9m まで）は点描で透けるので通り抜ける
    scan(yaw) {
      const d = this.dir(yaw), T = this.tgt, D5 = this.D, t0 = 0.75, n = 44, st3 = (D5 - t0) / n, at4 = (t) => [T[0] + d[0] * t, T[1] + d[1] * t, T[2] + d[2] * t];
      if (st3 <= 0) return D5;
      let cum = 0, ok = t0, hit = false, tall = 0;
      for (let i = 1; i <= n; i++) {
        const t = t0 + st3 * i;
        if (this.free(at4(t)) >= 0) {
          if (cum > (tall < 3 ? 2 : 0.9)) break;
          ok = t;
        } else {
          cum += st3;
          hit = true;
          tall = Math.max(tall, this.bh);
        }
      }
      if (hit && ok < D5) {
        let a = ok, b = ok + st3;
        for (let q = 0; q < 5; q++) {
          const m = (a + b) / 2;
          this.free(at4(m)) < 0 ? b = m : a = m;
        }
        ok = a;
      }
      if (ok < D5 * 0.6 && D5 > 9 && this.free(at4(D5)) > 0.4) ok = D5;
      return ok;
    }
    solve(dt, snap) {
      this.gm = clamp(this.D * 0.05, 0.16, 1);
      const need = Math.min(this.D * 0.9, 2.5), y0 = this.ey;
      let want = 0;
      if (this.D > 1.3 && (this.cm || 0) < 0.02 && this.scan(y0) < need) {
        if (this.sa && this.scan(y0 + this.sa) >= need) want = this.sa;
        else {
          const g = this.sw < 0 ? -1 : 1;
          let bs = -1;
          for (const a of [0.3, 0.6, 0.9, 1.25, 1.6, 2, 2.5, 3]) {
            let hit = false;
            for (const q of [g, -g]) {
              const v = this.scan(y0 + a * q);
              if (v >= need) {
                want = a * q;
                hit = true;
                break;
              }
              if (v > bs + 0.3) {
                bs = v;
                want = a * q;
              }
            }
            if (hit) break;
          }
        }
      }
      this.sa = want;
      this.sw += (want - this.sw) * (snap ? 1 : 1 - Math.exp(-dt * 2.4));
      if ((this.cm || 0) >= 0.02) this.sw *= 1 - this.cm;
      this.ey = y0 + this.sw;
      const d = this.dir(), at4 = (t) => [this.tgt[0] + d[0] * t, this.tgt[1] + d[1] * t, this.tgt[2] + d[2] * t], ok = this.scan(this.ey);
      this.d = snap ? ok : ok < this.d ? lerp(this.d, ok, 1 - Math.exp(-dt * 7)) : lerp(this.d, ok, 1 - Math.exp(-dt * 3));
      let e = at4(this.d);
      const up = Math.max(0, -this.low(e));
      this.lift = snap ? up : up > this.lift ? up : lerp(this.lift, up, 1 - Math.exp(-dt * 3));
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
      this.sy = 0.2 * (1 - sstep(0.3, 0.95, this.ep || 0)) * sstep(1.6, 4.5, this.D || 6) * (1 - 0.6 * sstep(12, 60, this.D || 6)) * (1 - (this.cm || 0));
      this.P[9] = this.sy;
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
      const m = this.VP;
      if (!m) return null;
      const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      if (w <= 0) return null;
      return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5, 0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5, w];
    }
    ray(u, v) {
      const f = V.norm(V.sub(this.tgt, this.eye)), r = V.norm(V.cross(f, [0, 1, 0])), up = V.cross(r, f), t = Math.tan(this.fy / 2), x = (u * 2 - 1) * t * (this.w / this.h), y = (1 - v * 2 + this.sy) * t;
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
  var inBox = (pl2, lo, hi) => {
    for (const p of pl2) if (p[0] * (p[0] > 0 ? hi[0] : lo[0]) + p[1] * (p[1] > 0 ? hi[1] : lo[1]) + p[2] * (p[2] > 0 ? hi[2] : lo[2]) + p[3] < 0) return false;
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
  function lightVP(dir2, c2, rx, ry, depth, resx, resy) {
    const e = V.mad(c2, dir2, depth / 2), v = M4.lookAt(e, c2, [0, 1, 0]);
    if (resx) {
      const px = 2 * rx / resx, py = 2 * ry / resy, x = v[0] * c2[0] + v[4] * c2[1] + v[8] * c2[2], y = v[1] * c2[0] + v[5] * c2[1] + v[9] * c2[2];
      v[12] = -(Math.round(x / px) * px);
      v[13] = -(Math.round(y / py) * py);
    }
    return M4.mul(ortho(rx, ry, 0.1, depth), v);
  }
  var Shadows = class {
    constructor(w = 4096, h = 2048, n = 2048) {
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
    stat(dir2, R3 = 128, H = 34) {
      const el = Math.asin(dir2[1]), ry = R3 * Math.sin(el) + H * 0.5 * Math.cos(el) + 4;
      return this.open(this.s, this.ms = lightVP(dir2, [0, H * 0.36, 0], R3, ry, 480, this.s.n, this.s.m));
    }
    // 動く物の影：1枚を4つに分け、k=0 姫のまわり、1 渡し舟、2 歩くらくだ。舟やらくだは自分の区画に丸ごと入るので、影が途中で切れない
    dyn(k, dir2, c2, r) {
      const n = this.d.n / 2, m = lightVP(dir2, c2, r, r, 60, n, n);
      if (k === 0) this.open(this.d, this.md = m);
      gl.viewport((k & 1) * n, (k >> 1) * n, n, n);
      return m;
    }
    // 静的な影の続きを描く（消さずに）
    resume() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.s.fb);
      gl.viewport(0, 0, this.s.n, this.s.m);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(0.6, 1);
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
      const st3 = (r, k) => {
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        s > 1 ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, k, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, k, w, h);
      };
      st3(this.rc, gl.RGBA8);
      st3(this.rd, gl.DEPTH_COMPONENT24);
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
 if(AA.w>0.01&&d.y>-0.02){float st=0.0;vec3 sc=vec3(0.0);for(int L=0;L<2;L++){float n=L==0?46.0:92.0;vec3 a=abs(d);int f=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;vec3 q=f==0?d.yzx:f==1?d.xzy:d.xyz;vec2 g=q.xy/abs(q.z)*n;ivec2 i=ivec2(floor(g));vec4 h=hash4(cell(i)+uint(f*2+(q.z>0.0?1:0))*9176u+uint(L)*77u);if(h.w>(L==0?0.84:0.66)){vec2 e=(fract(g)-0.2-0.6*h.xy)/n;float r=length(e),m=pow(h.z,9.0)*0.96+0.035,w=max(px*0.62,0.00042+0.00055*m),tw=0.80+0.20*sin(eye.w*(1.1+2.0*h.x)+h.y*40.0);st=exp(-r*r/(w*w))*m*tw*(L==0?1.6:0.8);sc+=mix(${col(0.92, 0.05, 260)},${col(0.93, 0.06, 80)},h.x)*st;}}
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
  var signDir = (k) => {
    const D5 = Math.PI / 180, s = SIGNS[k].p, a = s.reduce((v, p) => v + p[0], 0) / s.length, e = s.reduce((v, p) => v + p[1], 0) / s.length;
    return [Math.sin(a * D5) * Math.cos(e * D5), Math.sin(e * D5), -Math.cos(a * D5) * Math.cos(e * D5)];
  };
  function makeSky(tx) {
    const pr = new Program("sky", VS2, FS), pc = new Program("signs", VC, FC), va = gl.createVertexArray(), D5 = Math.PI / 180, dir2 = (a, e) => [Math.sin(a * D5) * Math.cos(e * D5), Math.sin(e * D5), -Math.cos(a * D5) * Math.cos(e * D5)], v = [];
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
float caust(vec2 p,float t){vec2 a=p*0.55+vec2(t*0.05,t*0.031);float u=tnm(a*3.1+tn(a*1.7).yz*2.2).x,v=tnm(a*3.4-vec2(t*0.11,-t*0.07)+tn(a*1.3+5.0).xy*2.4).y;float k=1.0-abs(u-v)*3.0;return pow(sat(k),3.0)*0.8*(1.0-0.75*KC.w);}
vec3 underwater(vec3 c,vec3 wp,vec3 alb){float d=pool.x-wp.y;vec3 V=normalize(eye.xyz-wp);float cz=sqrt(1.0-(1.0-V.y*V.y)*0.5625),l=d/cz+d*1.3;vec3 T=exp(-WABS*l*0.62);vec3 amb=AU.rgb*0.9+KC.rgb*max(KD.y,0.0)*0.8;return c*T+mix(WCOL,WDEEP,sat(d*0.35))*amb*(1.0-exp(-l*0.34))*0.62+alb*0.0;}`;
  var SANDTEX = `
uniform sampler2D ripT,nN,cA,cB,cM,cF,lampT,dynT,trT;
// 手前の絵の座標。x=東, y=南
vec2 uvN(vec2 p){return p/(NC*float(NN))+0.5+0.5/float(NN);}
const vec3 DRY0=${col(0.775, 0.083, 71)},DRY1=${col(0.735, 0.092, 62)},DRY2=${col(0.8, 0.07, 78)},STKD=${col(0.695, 0.1, 58)},STKL=${col(0.845, 0.062, 79)},LEED=${col(0.69, 0.088, 64)},LEEL=${col(0.855, 0.064, 78)},STRK=${col(0.695, 0.1, 60)},PATHC=${col(0.59, 0.08, 58)},DEPC=${col(0.84, 0.056, 80)},WET0=${col(0.63, 0.082, 77)},WET1=${col(0.495, 0.07, 80)},SALTC=${col(0.9, 0.028, 82)},GRN=${col(0.5, 0.085, 118)},GRN2=${col(0.6, 0.1, 122)};
const vec3 RK0=${col(0.655, 0.078, 50)},RK1=${col(0.715, 0.07, 62)},RS0=${col(0.585, 0.072, 42)},RS1b=${col(0.665, 0.07, 56)},RC0=${col(0.7, 0.08, 58)},RC1=${col(0.765, 0.062, 72)},RV=${col(0.525, 0.064, 40)},RD=${col(0.79, 0.055, 72)};
float h11(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
vec3 rockCol(vec3 p,float slope){float dc=distance(p,vec3(163.0,40.0,-1245.0)),fr=step(520.0,dc),per=6.5+10.5*fr;vec2 q=vec2(p.x,-p.z);float dp=(1.15*sin(q.x*0.0019+1.3*sin(q.y*0.0013))+0.70*sin(q.y*0.0031+q.x*0.0023))*(0.55+0.45*fr),zz=p.y+(tn(p.xz*0.012*4.0).x-0.5)*per*0.45,u=zz/per+dp,t=u+sin(u*0.357)+0.5*sin(u*0.83+1.0),f=fract(t),k=floor(t),hd=smoothstep(0.40,0.60,f)*(1.0-smoothstep(0.93,1.0,f)),rn=tn(p.xz*0.045*3.0).y;
 vec3 m=mix(RK0,RK1,smoothstep(0.35,0.65,rn)),c=mix(m,mix(mix(RS0,RS1b,h11(k)),mix(RC0,RC1,h11(k+7.0)),hd),0.10+0.70*smoothstep(0.2,0.85,h11(k+3.0)));float f2=fract(t*1.9+0.3);c=mix(c,RD,smoothstep(0.35,0.55,f2)*(1.0-smoothstep(0.88,1.0,f2))*0.16);float v=tnm(vec2(p.x+p.z,p.y*0.08)*0.5).z;c=mix(c,RV,smoothstep(0.50,0.70,v)*smoothstep(0.6,1.0,slope)*0.5);return c*(0.93+0.14*tnm(p.xz*0.7+p.y).x);}
`;
  var VS3 = (near) => COMMON + `HEIGHT
${near ? "layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;" : "layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;uniform vec3 uLo,uEx;out vec3 vN;"}
out vec3 vP;void main(){${near ? `float s=aI.z,L=aI.w;vec2 g=aG*32.0,p=aI.xy+g*s;float d=distance(vec3(p.x,hAt(p),p.y),eye.xyz),r=misc2x*exp2(L),k=smoothstep(r*0.78,r*0.98,d);vec2 o=fract(g*0.5)*2.0;p-=o*s*k;float y=hAt(p);if(aG.x>1.5){}vP=vec3(p.x,y,p.y);` : "vP=uLo+aP*uEx;vN=octDec(aN);"}gl_Position=VP*vec4(vP,1.0);}`;
  var FS2 = (near) => COMMON + `HEIGHT` + LIGHTING + WATER + SANDTEX + `in vec3 vP;${near ? "" : "in vec3 vN;"}out vec4 o;
void main(){vec3 wp=vP,V=eye.xyz-wp;
#ifdef EDGE
if(max(abs(wp.x),abs(wp.z))<127.6)discard;
#endif
float dist=length(V);V/=dist;vec2 p=wp.xz;float px=dist*misc.x;
 float wet=0.0,salt=0.0,pathw=0.0,slide=0.0,dep=0.0,streak=0.0,green=0.0,rock=0.0,ao=1.0,svis=1.0;vec3 N;
${near ? ` vec2 uv=uvN(p);vec2 g=texture(nN,uv).xy;N=normalize(vec3(-g.x,1.0,-g.y));vec4 a=texture(cA,uv),b=texture(cB,uv);wet=a.x;salt=a.y;pathw=a.z;slide=a.w;dep=b.x;streak=b.y;green=b.z;ao=b.w;vec2 um=p/2048.0+0.5;vec4 mm=texture(cM,um);svis=mix(mm.b,mm.a,KC.w);` : ` N=normalize(vN);vec2 um=p/2048.0+0.5,uf=p/6144.0+0.5;float iM=smoothstep(0.5,0.48,max(abs(um.x-0.5),abs(um.y-0.5))),iF=smoothstep(0.5,0.47,max(abs(uf.x-0.5),abs(uf.y-0.5)));vec4 a=mix(mix(vec4(0.0,smoothstep(0.55,0.9,1.0-N.y)*0.8,1.0,1.0),texture(cF,uf),iF),texture(cM,um),iM);slide=a.x;rock=a.y;svis=mix(a.z,a.w,KC.w);streak=smoothstep(0.5,0.8,tnm(p*0.05).w)*0.4;`}
 float slope=sqrt(max(0.0,1.0-N.y*N.y))/max(N.y,0.05);
 // 大きなむら・風の筋
 float big=tnm(p*0.035*2.0).x,med=tnm(p*0.35*2.0+13.0).y,fine=tnm(p*9.0).z;vec2 w=rot2(p,-0.279);float wv=tnm(w*vec2(0.06,0.72)).x*0.6+tnm(w*vec2(0.13,1.7)+5.0).y*0.4,flat_=1.0-smoothstep(0.42,0.60,slope);
 vec3 dry=mix(DRY0,DRY1,smoothstep(0.35,0.65,big));dry=mix(dry,DRY2,smoothstep(0.4,0.7,med)*0.35);dry=mix(dry,STKD,smoothstep(0.52,0.72,wv)*flat_*0.55);dry=mix(dry,STKL,smoothstep(0.46,0.28,wv)*flat_*0.46);
 float steep=smoothstep(0.30,0.46,slope);dry=mix(dry,LEED,smoothstep(0.03,0.16,slide)*steep*0.24);dry=mix(dry,LEEL,smoothstep(0.16,1.0,slide)*0.46);dry=mix(dry,STRK,streak*0.48);dry=mix(dry,DEPC,smoothstep(0.2,0.9,dep)*0.42);float tr=pathw*(0.55+0.45*smoothstep(0.38,0.62,tnm(p*2.2).x));dry=mix(dry,PATHC,min(tr*1.1,0.8));
 // 粒のつぶつぶ：近くだけ
 float gk=1.0-smoothstep(0.0006,0.004,px);if(gk>0.0){vec4 gr=tn(p*230.0),g2=tn(p*97.0+3.0);dry*=1.0+gk*((gr.x-0.5)*0.24+(g2.y-0.5)*0.12);dry=mix(dry,dry*vec3(0.62,0.52,0.45),gk*smoothstep(0.74,0.82,gr.z)*0.6);}
 // 湿り：もとの湿り＋水ぎわ＋めざめた水脈
 float hy=wp.y-pool.x,dynw=0.0;
${near ? ` vec4 dy=texture(dynT,p/DYNW+0.5);dynw=dy.x;float lap=1.0-smoothstep(0.0,0.22,hy+(fine-0.5)*0.05);wet=max(wet*mix(0.25,1.0,pool.y),max(dynw,lap*step(-2.6,pool.x)));green*=mix(0.35,1.0,blm2.w);` : ""}
 float wn=wet+(fine-0.5)*0.10,wk=smoothstep(0.10,0.75,wn);vec3 c=mix(dry,mix(WET0,WET1,smoothstep(0.45,1.0,wn)),wk);c=mix(c,SALTC,smoothstep(0.16,0.95,salt*(0.62+0.48*smoothstep(0.38,0.62,tnm(p*1.3+31.0).y))+(fine-0.5)*0.5*sat(salt*4.0))*0.62*(1.0-wk*0.6));c=mix(c,mix(GRN,GRN2,med),green*0.75);
 if(rock>0.01)c=mix(c,rockCol(wp,slope),rock);
 float gz=mix(0.16,1.0,smoothstep(0.10,0.55,abs(dot(N,KD.xyz))));
 // 風紋：波長 8.5cm の本物の計算から。斜面と湿りで弱まる
 float rip=(1.0-smoothstep(0.30,0.60,slope))*(1.0-smoothstep(0.30,0.80,wet))*(1.0-rock)*(1.0-0.85*pathw);
${near ? ` vec4 tk=vec4(0.5);vec2 tq=(p-prn.xz)/TRW;float tin=(1.0-smoothstep(0.40,0.49,max(abs(tq.x),abs(tq.y))));if(tin>0.0)tk=mix(vec4(0.5,0.5,0.0,0.5),texture(trT,p/TRW),tin);else tk=vec4(0.5,0.5,0.0,0.5);rip*=1.0-tk.z;` : ""}
 if(rip>0.01&&px<0.06){float f=smoothstep(0.42,0.58,tn(p*0.11*4.0).x);vec2 r1=texture(ripT,rot2(p,-0.279)/10.24).xy-0.5,r2=texture(ripT,rot2(p,-0.219)*0.71/10.24+0.3).xy-0.5;vec2 r=mix(rot2(r1,0.279),rot2(r2,0.219)*0.92,f)*2.0*0.85*rip*mix(0.07,0.32,smoothstep(0.36,0.66,tnm(p*0.17+21.0).x*0.6+tnm(p*0.051+3.0).z*0.4));r*=mix(0.45,1.0,gz);N=normalize(N+vec3(-r.x,0.0,-r.y));c*=1.0-0.06*rip*sat(-dot(r,vec2(0.96,0.28)))*2.0;}
${near ? ` {vec2 r=(tk.xy-0.5)*2.6;N=normalize(N+vec3(-r.x,0.0,-r.y));c*=mix(1.0,0.86,tk.z*0.8);}` : ""}
 if(gk>0.0){vec4 q=tn(p*160.0+7.0);N=normalize(N+vec3(q.x-0.5,0.0,q.y-0.5)*0.30*gk*gz*(1.0-0.7*wk));}
 vec3 L=KD.xyz;float nl=dot(N,L),sh=near_ShadowHere*contact(wp)*mix(1.0,svis,KD.w);
 // 砂はざらついた面：横からの光でも暗く落ちにくい（Oren–Nayar の近似）
 float nv=max(dot(N,V),0.03),s=dot(L,V)-nl*nv,tt=s>0.0?1.0/max(max(nl,nv),0.05):1.0,on=sat(nl)*(0.80+0.30*s*tt*(1.0-wk));vec3 r=c*(KC.rgb*on*sh+ambient(N,ao)+dynLight(wp,N));
${near ? ` float lp=texture(lampT,uv).x;lp=lp*lp*4.0*lampAt(p);r+=c*LAMPC*lp*2.2;` : ""}
 // 湿った砂の照り、乾いた粒のきらめき
 vec3 H=normalize(L+V);float rg=mix(0.60,0.30,wk),fr=0.03+0.97*pow(1.0-sat(dot(V,H)),5.0);r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),rg)*fr*0.25*(0.25+1.6*wk);if(wk>0.0){vec3 R=reflect(-V,N);r+=skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*(0.02+0.30*pow(1.0-nv,5.0))*wk*wk*ao*0.9;}
 if(px<0.012&&blm2.y>0.0){vec2 gp=p*160.0;ivec2 ci=ivec2(floor(gp));vec4 h=hash4(cell(ci));if(h.w>0.965){vec3 fnr=normalize(vec3(h.x-0.5,0.65,h.y-0.5));float sp=pow(sat(dot(normalize(fnr+N*0.6),H)),420.0);vec2 e=fract(gp)-0.5;r+=KC.rgb*sh*sp*exp(-dot(e,e)*14.0)*3.0*blm2.y*(1.0-smoothstep(0.004,0.012,px))*(1.0-wk);}}
${near ? ` if(hy<0.0&&pool.x>-2.6){float ca=caust(p,eye.w)*exp(hy*0.55)*smoothstep(0.0,-0.10,hy);r+=c*KC.rgb*sh*ca*max(L.y,0.12)*2.6;r=underwater(r,wp,c);}
#ifdef MIRROR
if(hy<-0.02)discard;
#endif
` : ""}
 o=vec4(fin(r,wp),0.0);}`;
  var SHV = COMMON + `HEIGHT
layout(location=0) in vec2 aG;layout(location=1) in vec4 aI;uniform mat4 uVP;void main(){vec2 p=aI.xy+aG*32.0*aI.z;gl_Position=uVP*vec4(p.x,hAt(p),p.y,1.0);}`;
  var TRW = 16;
  var DYNW = 128;
  var half = (a, n, k) => {
    const m = n >> 1, o = a instanceof Uint8Array ? new Uint8Array(m * m * k) : new Float32Array(m * m * k);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) for (let c2 = 0; c2 < k; c2++) {
      const q = (j * 2 * n + i * 2) * k + c2;
      o[(j * m + i) * k + c2] = (a[q] + a[q + k] + a[q + n * k] + a[q + n * k + k]) * 0.25;
    }
    return o;
  };
  function mipTex(a, n, k, { wrap: wrap4 = null, aniso = 4 } = {}) {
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
    P2(gl.TEXTURE_WRAP_S, wrap4 || gl.CLAMP_TO_EDGE);
    P2(gl.TEXTURE_WRAP_T, wrap4 || gl.CLAMP_TO_EDGE);
    const e = gl.getExtension("EXT_texture_filter_anisotropic");
    if (e && aniso) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return { t, w: n, h: n, target: gl.TEXTURE_2D };
  }
  var grad = (T) => {
    const { N: N6, c: c2, h } = T, o = new Float32Array(N6 * N6 * 2), s = 1 / (2 * c2);
    for (let j = 0; j < N6; j++) {
      const a = Math.max(0, j - 1) * N6, b = Math.min(N6 - 1, j + 1) * N6, r = j * N6;
      for (let i = 0; i < N6; i++) {
        const l = i ? i - 1 : 0, q = i < N6 - 1 ? i + 1 : i;
        o[(r + i) * 2] = (h[r + q] - h[r + l]) * s;
        o[(r + i) * 2 + 1] = (h[b + i] - h[a + i]) * s;
      }
    }
    return o;
  };
  function makeGround(tx, P2, R3, DP) {
    const n = W.near, m = P2 ? P2.meta : null, one = new Uint8Array([0, 0, 0, 255]), u8 = (d, N6) => mipTex(view(P2, d), N6, 4);
    tx.hN = tex2D({ w: n.N, h: n.N, ifmt: gl.R32F, fmt: gl.RED, type: gl.FLOAT, data: n.h, min: gl.NEAREST, mag: gl.NEAREST });
    tx.nN = mipTex(grad(n), n.N, 2);
    const uc = (t) => mipTex(unchan(P2, t), t.N, 4);
    void u8;
    tx.cA = m ? uc(m.cA) : mipTex(new Uint8Array(4), 1, 4);
    tx.cB = m ? uc(m.cB) : mipTex(one, 1, 4);
    if (m) {
      tx.cM = uc(m.cmid);
      tx.cF = uc(m.cfar);
      const l = unchan(P2, m.lamp, 1);
      for (let i = 0; i < l.length; i++) l[i] = Math.min(255, l[i] * 2.008);
      tx.lampT = tex2D({ w: m.lamp.N, h: m.lamp.N, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: l, mips: true });
    }
    tx.ripT = R3 || mipTex(new Uint8Array([128, 128, 128, 255]), 1, 4, { wrap: gl.REPEAT });
    const H = heightSrc(), fill = (s, near) => s.replaceAll("HEIGHT", H + `
const float DYNW=${DYNW.toFixed(1)},TRW=${TRW.toFixed(1)};uniform float uR;
#define misc2x uR
`).replaceAll("near_ShadowHere", near ? "shadowAt(wp,N)" : "1.0");
    const pN = new Program("sand", fill(VS3(true)), fill(FS2(true), true)), pM = new Program("sandM", fill(VS3(true)), "#define MIRROR\n" + fill(FS2(true), true)), pF = DP ? new Program("dunes", fill(VS3(false)), fill(FS2(false), false)) : null, pE = DP ? new Program("dunesE", fill(VS3(false)), "#define EDGE\n" + fill(FS2(false), false)) : null, pS = new Program("sandSh", fill(SHV), "out vec4 o;void main(){o=vec4(1.0);}");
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
        const st3 = Math.max(n.c, s / 24);
        for (let j = 0; j <= s; j += st3) for (let i = 0; i <= s; i += st3) {
          const h = W.H(x + i, z + j);
          if (h < lo) lo = h;
          if (h > hi) hi = h;
        }
        b = [lo - 0.4, hi + 0.4];
        bb.set(k, b);
      }
      return b;
    };
    const pick = (eye, pl2, r0, bias = 0) => {
      let c2 = 0;
      const go = (x, z, L) => {
        const s = 8 * 2 ** L, b = bound(x, z, s);
        if (!inBox(pl2, [x, b[0], z], [x + s, b[1], z + s])) return;
        const dx = Math.max(x - eye[0], 0, eye[0] - x - s), dz = Math.max(z - eye[2], 0, eye[2] - z - s), dy = Math.max(b[0] - eye[1], 0, eye[1] - b[1]), d = Math.hypot(dx, dy, dz);
        if (L > bias && d < r0 * 2 ** (L - 1)) {
          const h = s / 2;
          go(x, z, L - 1);
          go(x + h, z, L - 1);
          go(x, z + h, L - 1);
          go(x + h, z + h, L - 1);
        } else if (c2 < 1024) data.set([x, z, s / 32, L], 4 * c2++);
      };
      for (let z = -half2; z < half2; z += 64) for (let x = -half2; x < half2; x += 64) go(x, z, lv);
      return c2;
    };
    const far = DP ? DP.meta.parts.map((k) => {
      const g = unmesh(DP, [k.v], [k.i], 8), b = buf(g.V), sm = g.nv < 65536;
      const U = new Uint16Array(g.V.buffer, g.V.byteOffset, g.nv * 4), ins = (i) => Math.max(Math.abs(k.lo[0] + U[i * 4] / 65535 * k.ex[0]), Math.abs(k.lo[2] + U[i * 4 + 2] / 65535 * k.ex[2])) < 127.6;
      let ne = 0;
      if (k.lo[0] < 128 && k.lo[0] + k.ex[0] > -128 && k.lo[2] < 128 && k.lo[2] + k.ex[2] > -128) {
        const a = [], b2 = [];
        for (let i = 0; i < g.ni; i += 3) {
          const c2 = ins(g.I[i]) + ins(g.I[i + 1]) + ins(g.I[i + 2]);
          if (c2 === 3) continue;
          (c2 ? b2 : a).push(g.I[i], g.I[i + 1], g.I[i + 2]);
        }
        ne = b2.length;
        g.I = new Uint32Array([...a, ...b2]);
        g.ni = g.I.length;
      }
      return { ne, lo: k.lo, ex: k.ex, hi: k.lo.map((q, i) => q + k.ex[i]), n: g.ni, it: sm ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, va: vao([{ loc: 0, buf: b, size: 3, type: gl.UNSIGNED_SHORT, norm: true, stride: 8 }, { loc: 1, buf: b, size: 2, type: gl.BYTE, norm: true, stride: 8, off: 6 }], buf(sm ? new Uint16Array(g.I) : g.I, gl.ELEMENT_ARRAY_BUFFER)) };
    }) : [];
    const draw = (cam, r0 = 22, bias = 0, mir = false) => {
      let t = 0;
      const c2 = pick(cam.eye, cam.pl, r0, bias);
      if (c2) {
        gl.bindBuffer(gl.ARRAY_BUFFER, inst);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c2 * 4));
        const L = (mir ? pM : pN).use(tx);
        gl.uniform1f(L.uR, r0);
        gl.bindVertexArray(va);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c2);
        t += c2 * I.length / 3;
      }
      if (pF) for (const e of [0, 1]) {
        const L = (e ? pE : pF).use(tx);
        for (const k of far) {
          const n2 = e ? k.ne : k.n - k.ne;
          if (!n2 || !inBox(cam.pl, k.lo, k.hi)) continue;
          gl.uniform3f(L.uLo, ...k.lo);
          gl.uniform3f(L.uEx, ...k.ex);
          gl.bindVertexArray(k.va);
          gl.drawElements(gl.TRIANGLES, n2, k.it, e ? (k.n - k.ne) * (k.it === gl.UNSIGNED_SHORT ? 2 : 4) : 0);
          t += n2 / 3;
        }
      }
      gl.disable(gl.CULL_FACE);
      return t;
    };
    const shadow = (vp) => {
      let c2 = 0;
      for (let z = -half2; z < half2; z += 16) for (let x = -half2; x < half2; x += 16) data.set([x, z, 0.5, 0], 4 * c2++);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, c2 * 4));
      const L = pS.use({ hN: tx.hN });
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(va);
      gl.drawElementsInstanced(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0, c2);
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
  var handAxes = (f, n) => {
    const y = V.norm(f), x = V.norm(V.mad(n, y, -V.dot(n, y)));
    return [x, y, V.cross(x, y)];
  };
  var PALM = (g) => [-0.024 * g, -0.072, 0.014];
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
      this.seat = null;
      this.sk = 0;
      this.K = 0;
      this.hand = [null, null];
      this.hk = [0, 0];
      this.hs = [null, null];
      this.curl = [0, 0];
      this.curlT = [0, 0];
      this.cols = [];
      this.floor = null;
      this.al = ["L", "R"].map((n) => {
        const a = this.rest[B["shoulder." + n]], e = this.rest[B["elbow." + n]], w = this.rest[B["wrist." + n]];
        return { l1: V.dist(a, e), l2: V.dist(e, w), q1: inv(aim(V.sub(e, a), [0, 0, 1])), q2: inv(aim(V.sub(w, e), [0, 0, 1])) };
      });
      this.hb = [1, -1].map((g) => inv(fromAxes(...handAxes([0.034 * g, -0.981, 0.194], [-g, 0, 0]))));
    }
    place(x, z, yaw) {
      this.seat = null;
      this.K = this.sk = 0;
      this.cols = [];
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
    home(f, x = this.p[0], z = this.p[2], yaw = this.yaw, wd2 = 0.092) {
      const c2 = Math.cos(yaw), s = Math.sin(yaw), lx = f.s * wd2, lz = 0.02 + f.s * 0.028;
      return [x + c2 * lx + s * lz, z - s * lx + c2 * lz];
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
      if (this.seat) return this.seated(dt);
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
            const Tr = (1 - p) / cad, y1 = this.yaw + this.om * Tr * 0.6, g = [Math.sin(y1), Math.cos(y1)], ahead = this.v * Tr + duty * L * (0.47 + clamp(this.gs, -0.7, 0.7) * (this.gs > 0 ? 0.2 : 0.42)), wd2 = lerp(0.075, 0.05, this.run);
            F.tx = this.p[0] + g[0] * ahead + g[1] * F.s * wd2;
            F.tz = this.p[2] + g[1] * ahead - g[0] * F.s * wd2;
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
    // すわる。S：{kind: 'chair'|'kneel', x,y,z 座面, yaw 顔の向き, leg 腰から下の向きのずれ, floor 足もとの高さ, T 秒, fx,fz 立つ所, gx,gz すわっている間の足もと}（大人寸法）
    sit(S2) {
      this.seat = { T: 1.3, leg: 0, hop: 0, ...S2 };
      this.sd = 1;
      this.v = this.om = 0;
      this.moving = false;
      this.p0 = this.p.slice();
      this.y0 = this.yaw;
      this.f0 = this.feet.map((F) => ({ a: F.a.slice(), q: F.q }));
    }
    // 立つ。out：{x,z,yaw} 降りて立つ所
    rise(out) {
      if (!this.seat || this.sd < 0) return;
      this.sd = -1;
      if (!out && this.K < 0.5) return;
      const w0 = { p: this.p0, y: this.y0, f: this.f0 };
      const o = out || { x: this.seat.fx, z: this.seat.fz, yaw: this.seat.yaw };
      this.p0 = [o.x, PW.H(o.x, o.z), o.z];
      this.y0 = o.yaw ?? this.seat.yaw;
      const p = this.p, y = this.yaw;
      this.p = this.p0;
      this.yaw = this.y0;
      this.f0 = this.feet.map((F) => {
        const [x, z] = this.home(F);
        F.x = x;
        F.z = z;
        F.yaw = this.y0;
        this.setFoot(F, 0);
        return { a: F.a.slice(), q: F.q };
      });
      this.p = p;
      this.yaw = y;
      if (this.sk < 0.999) {
        this.to = { p: this.p0, y: this.y0, f: this.f0 };
        this.p0 = w0.p;
        this.y0 = w0.y;
        this.f0 = w0.f;
      }
    }
    seated(dt) {
      const S2 = this.seat;
      this.time += dt;
      this.steps.length = 0;
      if (this.to && this.sd < 0) {
        const o = this.to, k = this.sk <= dt * 2 / S2.T ? 1 : 1 - Math.exp(-dt * 7);
        this.p0 = V.lerp(this.p0, o.p, k);
        this.y0 = wrap(this.y0 + wrap(o.y - this.y0) * k);
        this.f0 = this.f0.map((f, i) => ({ a: V.lerp(f.a, o.f[i].a, k), q: nlerp(f.q, o.f[i].q, k) }));
        if (k === 1) this.to = null;
      } else this.to = null;
      this.sk = clamp(this.sk + this.sd * dt / S2.T, 0, 1);
      const u = this.sk, e = u * u * u * (u * (u * 6 - 15) + 10);
      this.K = e;
      this.v = this.om = 0;
      this.run = 0;
      this.acc = 0;
      this.gs = 0;
      this.spin = 0;
      this.moving = false;
      this.yaw = wrap(this.y0 + wrap(S2.yaw - this.y0) * sstep(0, 0.75, u));
      const gx = S2.gx ?? S2.fx, gz = S2.gz ?? S2.fz, gy = S2.gy ?? S2.floor;
      this.p = [lerp(this.p0[0], gx, e), lerp(this.p0[1], gy, e), lerp(this.p0[2], gz, e)];
      const ly = S2.yaw + S2.leg, c2 = Math.cos(ly), s = Math.sin(ly), kn = S2.kind === "kneel";
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i], g = F.s, lx = g * (kn ? 0.1 : 0.085 + (S2.side || 0) * g * 0.03), lz = kn ? -0.1 : 0.37 + (S2.reach || 0), fy = kn ? S2.floor + 0.075 : Math.max(S2.floor + AH, S2.y - 0.345 + (S2.side ? g * 0.03 : 0)), a = [S2.x + c2 * lx + s * lz, fy, S2.z - s * lx + c2 * lz], q = kn ? mul(qy(ly), qx(1.9)) : mul(qy(ly + g * 0.12), qx(S2.floor + AH < fy - 0.03 ? 0.45 : 0)), f = S2.plant ? sstep(i ? 0.52 : 0.4, i ? 1 : 0.88, u) : S2.seq ? sstep(i ? 0.42 : 0, i ? 1 : 0.58, u) : sstep(i ? 0.1 : 0, i ? 1 : 0.9, u);
        F.on = true;
        F.pit = 0;
        F.a = V.lerp(this.f0[i].a, a, f);
        F.a[1] += Math.sin(Math.PI * f) * (0.02 + (S2.lift || 0));
        F.q = nlerp(this.f0[i].q, q, f);
        F.yaw = this.yaw + S2.leg * e;
      }
      this.body(dt);
      if (this.sd < 0 && this.sk <= 0) {
        const [x, , z] = this.p0;
        this.seat = null;
        this.K = 0;
        this.place(x, z, this.y0);
      }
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
      const k = (r) => 1 - Math.exp(-dt * r), yaw = this.yaw, c2 = Math.cos(yaw), s = Math.sin(yaw), run = this.run, mv = sstep(0.1, 1.2, this.v), ph = this.ph * TAU, B = this.B, R3 = this.R, T = this.T, t = this.time;
      const idle = 1 - mv, wS = (F) => F.on ? 1 : 0, wl = wS(this.feet[0]), wr = wS(this.feet[1]);
      const lt = (wl - wr) * lerp(0.016, 0.022, mv) + idle * 0.014 * Math.sin(t * 0.72);
      this.lat += (lt - this.lat) * k(8);
      const slope = PW.Hn(this.p[0], this.p[2]), gs = slope[1] * s + slope[2] * c2;
      this.lean += (0.035 * mv + 0.1 * run + clamp(this.acc * 0.028, -0.1, 0.12) + clamp(gs, -0.5, 0.5) * 0.2 * (1 - this.K) + (this.seat ? (this.seat.lean || 0) * this.K + 0.3 * Math.sin(Math.PI * this.K) * (this.seat.hop ? 0.3 : 1) : 0) - this.lean) * k(5);
      this.bend += (this.bendT - this.bend) * k(4.5);
      const K3 = this.K, S2 = this.seat, K1 = 1 - K3;
      let px = this.p[0] + c2 * this.lat + s * (0.02 * run - this.bend * 0.1), pz = this.p[2] - s * this.lat + c2 * (0.02 * run - this.bend * 0.1);
      const gy = this.p[1], ga = Math.abs(this.gs || 0);
      const bob = mv * lerp(-0.011 * Math.cos(2 * ph - 0.5), 0.026 * Math.cos(2 * ph + 0.7), run);
      let y = gy + this.ph0 - 0.018 * mv - 0.022 * run + bob - this.bend * 0.1 + idle * 25e-4 * Math.sin(t * 1.5) - mv * ga * (this.gs > 0 ? 0.075 : 0.13);
      let leg = 0;
      if (S2) {
        const kn = S2.kind === "kneel", ly = S2.yaw + S2.leg;
        leg = S2.leg * K3;
        px = lerp(this.p0[0], S2.x - Math.sin(ly) * (kn ? 0.02 : 0.03), K3);
        pz = lerp(this.p0[2], S2.z - Math.cos(ly) * (kn ? 0.02 : 0.03), K3);
        y = lerp(this.p0[1] + this.ph0, S2.y + (kn ? 0.235 : 0.105), K3) + S2.hop * Math.sin(Math.PI * K3) + 25e-4 * Math.sin(t * 1.5);
      }
      const roll = (wr - wl) * 0.03 * mv + this.lat * idle * 1.6, twist = mv * lerp(0.09, 0.13, run) * Math.sin(ph + 1.35);
      this._roll = (this._roll || 0) + (roll - (this._roll || 0)) * k(9);
      R3[B.pelvis] = mul(qy(yaw + twist + leg), mul(qx((this.lean * 0.45 + this.bend * 0.5) * (1 - 0.65 * K3)), qz(this._roll + (S2 ? (S2.roll || 0) * K3 : 0))));
      const hip = this.leg.map((G2) => Q.rot(R3[B.pelvis], this.off[G2.h])), over = (i, y2) => {
        const F = this.feet[i], G2 = this.leg[i], h = hip[i], dx = F.a[0] - px - h[0], dz = F.a[2] - pz - h[2], m = (G2.l1 + G2.l2) * 0.994;
        return y2 + h[1] - F.a[1] - Math.sqrt(Math.max(0.05, m * m - dx * dx - dz * dz));
      };
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i];
        if (!F.on || F.u < 0.45 || !this.moving) continue;
        const mx = 64 * D2;
        for (let q = 0; q < 8 && F.pit < mx && over(i, y) > 0; q++) this.setFoot(F, Math.min(mx, Math.max(0, F.pit) + 5 * D2));
      }
      if (this.moving) for (let i = 0; i < 2; i++) {
        const F = this.feet[i], K4 = this.feet[1 - i];
        if (F.on && F.u > 0.4 && (K4.on || K4.t > 0.55) && over(i, y) > 0.045) F.far = true;
      }
      let lim = y;
      if (!S2) for (let i = 0; i < 2; i++) {
        const F = this.feet[i], o = over(i, y);
        if (o > 0) lim = Math.min(lim, y - o * (F.on ? 1 : sstep(0.25, 1, F.t)));
      }
      lim -= mv * sstep(0.12, 0.45, ga) * 0.017 * (1 - Math.cos(2 * ph + 0.15));
      const p0 = this.py;
      if (S2) this.py = lim;
      this.py += (lim - this.py) * k(lim < this.py ? 26 : 13);
      if (Math.abs(this.py - lim) > 0.3) this.py = lim;
      if (!S2) {
        for (let i = 0; i < 2; i++) if (this.feet[i].on) {
          const o = over(i, this.py);
          if (o > 0) this.py -= o;
        }
      }
      this.pvy = (this.py - p0) / Math.max(dt, 1e-3);
      T[B.pelvis] = [px, this.py, pz];
      const up = this.lean * 0.55 + this.bend * (0.75 + 0.35 * K3) + 0.01 * Math.sin(t * 1.45), ct = -twist * 1.75 - leg, rr = -this._roll * 1.3;
      this.fk(B.spine1, mul(qy(ct * 0.3), mul(qx(up * 0.35), qz(rr * 0.4))));
      this.fk(B.chest, mul(qy(ct * 0.4), mul(qx(up * 0.35), qz(rr * 0.4))));
      this.fk(B.upperchest, mul(qy(ct * 0.3), qx(up * 0.3 - 0.02)));
      this.look[0] += (clamp(this.lookT[0], -1.1, 1.1) - this.look[0]) * k(4.5);
      this.look[1] += (clamp(this.lookT[1], -0.55, 0.5) - this.look[1]) * k(4.5);
      const hd = mul(qy(yaw + this.look[0] * 0.85), mul(qx(-this.look[1] * 0.8 + this.lean * 0.25 + this.bend * 0.25), qz(-this._roll * 0.5 + this.look[0] * -0.08 + idle * 0.03 * Math.sin(t * 0.55))));
      const uc = R3[B.upperchest];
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
        this.reach(i, dt, k);
      }
      for (let i = 0; i < 2; i++) {
        const F = this.feet[i], G2 = this.leg[i], h = V.add(T[B.pelvis], Q.rot(R3[B.pelvis], this.off[G2.h]));
        let d = V.sub(F.a, h), l = V.len(d);
        const lm = clamp(l, 0.28, (G2.l1 + G2.l2) * 0.9985), u = V.mul(d, 1 / l);
        const fy = yaw + leg + wrap(F.yaw - yaw - leg) * 0.5 + F.s * 0.1 * K1, fw = [Math.sin(fy), 0.25 * K1 + (S2 && S2.kind === "kneel" ? -0.1 : 0.25) * K3, Math.cos(fy)], pl2 = V.norm(V.mad(fw, u, -V.dot(fw, u))), a = (G2.l1 * G2.l1 + lm * lm - G2.l2 * G2.l2) / (2 * lm), b = Math.sqrt(Math.max(0, G2.l1 * G2.l1 - a * a)), kn = V.add(h, V.add(V.mul(u, a), V.mul(pl2, b))), an = V.mad(h, u, lm);
        T[G2.h] = h;
        R3[G2.h] = mul(aim(V.sub(kn, h), pl2), G2.q1);
        T[G2.k] = kn;
        R3[G2.k] = mul(aim(V.sub(an, kn), pl2), G2.q2);
        T[G2.a] = an;
        R3[G2.a] = F.q;
      }
      this.pack();
    }
    // 手先を狙った所へ：H = {p 手首ではなく手のひらの中心の行き先, f 指の向き, n 手のひらの向き, el ひじを張る向き}（世界、大人寸法）
    reach(i, dt, k) {
      const H = this.hand[i];
      this.hk[i] = clamp(this.hk[i] + (H ? dt : -dt) * 2.6, 0, 1);
      this.curl[i] += (this.curlT[i] - this.curl[i]) * k(8);
      const m = this.hk[i] * this.hk[i] * (3 - 2 * this.hk[i]);
      if (m <= 0) {
        this.hs[i] = null;
        return;
      }
      const B = this.B, n = i ? ".R" : ".L", g = i ? -1 : 1, sh2 = B["shoulder" + n], eb = B["elbow" + n], wb = B["wrist" + n], A = this.al[i], Y = qy(-this.yaw), loc = (v) => Q.rot(Y, V.sub(v, this.T[B.pelvis])), wld = (v) => V.add(this.T[B.pelvis], Q.rot(qy(this.yaw), v));
      if (H) {
        const q2 = mul(fromAxes(...handAxes(H.f, H.n)), this.hb[i]), ql = mul(Y, q2), pl2 = loc(H.p), el = Q.rot(Y, H.el || Q.rot(qy(this.yaw), [g * 0.75, -0.9, -0.55]));
        const s2 = this.hs[i];
        if (!s2) {
          const pc = loc(this.palm(i));
          this.hs[i] = { p: pc, q: mul(Y, this.R[wb]), el };
        } else {
          const r = k(H.r || 9);
          s2.p = V.lerp(s2.p, pl2, r);
          s2.q = nlerp(s2.q, ql, r);
          s2.el = V.lerp(s2.el, el, k(5));
        }
      }
      const s = this.hs[i];
      if (!s) return;
      const q = mul(qy(this.yaw), s.q), W_ = V.sub(wld(s.p), Q.rot(q, PALM(g))), a0 = this.T[sh2];
      let d = V.sub(W_, a0), l = V.len(d);
      const lm = clamp(l, 0.1, (A.l1 + A.l2) * 0.997), u = V.mul(d, 1 / l), e0 = Q.rot(qy(this.yaw), s.el), pole = V.norm(V.mad(e0, u, -V.dot(e0, u))), a = (A.l1 * A.l1 + lm * lm - A.l2 * A.l2) / (2 * lm), b = Math.sqrt(Math.max(0, A.l1 * A.l1 - a * a)), kn = V.add(a0, V.add(V.mul(u, a), V.mul(pole, b))), an = V.mad(a0, u, lm), fr = V.mul(pole, -1);
      const f0 = [this.R[sh2], this.R[eb], this.R[wb]], r1 = mul(aim(V.sub(kn, a0), fr), A.q1);
      let r2 = mul(aim(V.sub(an, kn), fr), A.q2);
      {
        const ax = V.norm(V.sub(an, kn)), rel = mul(q, inv(r2));
        let tw = 2 * Math.atan2(V.dot([rel[0], rel[1], rel[2]], ax), rel[3]);
        tw = wrap(tw);
        r2 = mul(Q.axis(ax, clamp(tw, -2.4, 2.4) * 0.55), r2);
      }
      this.R[sh2] = nlerp(f0[0], r1, m);
      this.T[eb] = V.add(a0, Q.rot(this.R[sh2], this.off[eb]));
      this.R[eb] = nlerp(f0[1], r2, m);
      this.T[wb] = V.add(this.T[eb], Q.rot(this.R[eb], this.off[wb]));
      this.R[wb] = nlerp(f0[2], q, m);
    }
    // 手のひらの中心と向き。持った物はここに付ける
    palm(i) {
      const w = this.B[i ? "wrist.R" : "wrist.L"];
      return V.add(this.T[w], Q.rot(this.R[w], PALM(i ? -1 : 1)));
    }
    grip(i) {
      const w = this.B[i ? "wrist.R" : "wrist.L"], g = i ? -1 : 1, r = (v) => Q.rot(this.R[w], v);
      return { p: this.palm(i), f: r([0.034 * g, -0.981, 0.194]), n: r([-g, 0, 0]), t: r([0, 0.194, 0.981]) };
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
    constructor(nu, nv, wrap4, T, R3, pin, k) {
      this.nu = nu;
      this.nv = nv;
      this.wrap = wrap4;
      this.T = T;
      this.pin = pin;
      const n = this.n = nu * nv;
      this.x = new Float32Array(n * 3);
      this.o = new Float32Array(n * 3);
      this.tw = new Float32Array(n * 3);
      this.p0 = new Float32Array(nu * pin * 3);
      this.first = true;
      this.k = { ks0: 0.1, ks1: 4e-3, drag: 0.55, lift: 1, g: 6.5, mx: 7, ...k };
      const c2 = [], id = (i, j) => j * nu + (i % nu + nu) % nu, ok = (i) => wrap4 || i >= 0 && i < nu, add = (a, b, s) => {
        if (a < nu * pin && b < nu * pin) return;
        c2.push([a, b, D3(R3, a, b), s]);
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
      this.nc = c2.length;
      this.ca = new Uint16Array(c2.map((q) => q[0]));
      this.cb = new Uint16Array(c2.map((q) => q[1]));
      this.cl = new Float32Array(c2.map((q) => q[2]));
      this.ck = new Float32Array(c2.map((q) => q[3]));
    }
    // 手本を世界へ置いた this.tw を作り終えてから呼ぶ。hit(k)：1点の当たり
    step(h, sub, air, t, hit, far) {
      const { nu, nv, x: X, o: O3, tw: TWx, pin, n, wrap: wrap4, k: K3 } = this, np = nu * pin;
      let mv = 0;
      for (let i = 0; i < np * 3; i += 3) mv = Math.max(mv, Math.abs(X[i] - TWx[i]) + Math.abs(X[i + 2] - TWx[i + 2]));
      if (this.first || mv > 1.2) {
        X.set(TWx);
        O3.set(TWx);
        this.p0.set(TWx.subarray(0, np * 3));
        this.first = false;
      }
      const { ca, cb, cl: cl2, ck, nc, p0 } = this;
      for (let s = 1; s <= sub; s++) {
        const f = s / sub;
        for (let i = 0; i < np * 3; i++) {
          X[i] = p0[i] + (TWx[i] - p0[i]) * f;
          O3[i] = X[i];
        }
        for (let j = pin; j < nv; j++) {
          const sj = j / (nv - 1), ks = lerp(K3.ks0, K3.ks1, sstep(0.05, 0.7, sj)) * h * 240 * (this.soft ?? 1), gu = 0.75 + 0.25 * Math.sin(t * 2.1 + sj * 4), wx = air[0] * gu, wz = air[2] * gu, wy = air[1];
          for (let i = 0; i < nu; i++) {
            const k = (j * nu + i) * 3, il = (j * nu + (wrap4 ? (i + nu - 1) % nu : Math.max(0, i - 1))) * 3, ir = (j * nu + (wrap4 ? (i + 1) % nu : Math.min(nu - 1, i + 1))) * 3, iu = k - nu * 3;
            const vx = (X[k] - O3[k]) / h, vy = (X[k + 1] - O3[k + 1]) / h, vz = (X[k + 2] - O3[k + 2]) / h;
            const ax = X[ir] - X[il], ay = X[ir + 1] - X[il + 1], az = X[ir + 2] - X[il + 2], bx = X[k] - X[iu], by = X[k + 1] - X[iu + 1], bz = X[k + 2] - X[iu + 2];
            let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
            const l = Math.hypot(nx, ny, nz) || 1;
            nx /= l;
            ny /= l;
            nz /= l;
            const vn = (wx - vx) * nx + (wy - vy) * ny + (wz - vz) * nz, fn = clamp(vn * (0.8 + 0.5 * Math.abs(vn)), -16, 16) * K3.lift, dg = K3.drag;
            const x = X[k], y = X[k + 1], z = X[k + 2];
            X[k] += clamp(vx + (nx * fn + (wx - vx) * dg) * h, -K3.mx, K3.mx) * h + (TWx[k] - x) * ks;
            X[k + 1] += clamp(vy + (ny * fn + (wy - vy) * dg - K3.g) * h, -K3.mx, K3.mx) * h + (TWx[k + 1] - y) * ks;
            X[k + 2] += clamp(vz + (nz * fn + (wz - vz) * dg) * h, -K3.mx, K3.mx) * h + (TWx[k + 2] - z) * ks;
            O3[k] = x;
            O3[k + 1] = y;
            O3[k + 2] = z;
          }
        }
        for (let e = 0; e < nc; e++) {
          const a = ca[e], b = cb[e], i = a * 3, j = b * 3, dx = X[j] - X[i], dy = X[j + 1] - X[i + 1], dz = X[j + 2] - X[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, wa = a < np ? 0 : 1, wb = b < np ? 0 : 1, m = (l - cl2[e]) / l * ck[e] / (wa + wb);
          X[i] += dx * m * wa;
          X[i + 1] += dy * m * wa;
          X[i + 2] += dz * m * wa;
          X[j] -= dx * m * wb;
          X[j + 1] -= dy * m * wb;
          X[j + 2] -= dz * m * wb;
        }
        for (let i = np; i < n; i++) hit(X, i, O3);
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
  var rub = (X, O3, k, x0, y0, z0, f) => {
    const m = Math.hypot(X[k] - x0, X[k + 1] - y0, X[k + 2] - z0);
    if (m < 1e-6) return;
    O3[k] += (X[k] - O3[k]) * f;
    O3[k + 1] += (X[k + 1] - O3[k + 1]) * f;
    O3[k + 2] += (X[k + 2] - O3[k + 2]) * f;
  };
  var place = (G2, q, org, c2) => {
    const [x, y, z, w] = q, m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], T = G2.T, o = G2.tw;
    for (let i = 0; i < T.length; i += 3) {
      const a = T[i] - c2[0], b = T[i + 1] - c2[1], d = T[i + 2] - c2[2];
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
      const w = meta.waist, wr = w.r, c2 = this.c = w.c, J = meta.J;
      this.data = new Float32Array(TW * ROW.n * 4);
      const rad = (a) => {
        const u = (a / TAU % 1 + 1) % 1 * wr.length, i = Math.floor(u);
        return lerp(wr[i % wr.length], wr[(i + 1) % wr.length], u - i);
      };
      const skirt = (S2, hem, sag, off, fold, nf, train) => {
        const { nu, nv, L } = S2, T = new Float32Array(nu * nv * 3), R3 = new Float32Array(nu * nv * 3);
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const s = j / (nv - 1), a = i / nu * TAU, back = Math.max(0, -Math.cos(a)) ** 1.5, LL = L * (1 + train * back), f = sstep(0.1, 0.8, s) * fold * Math.cos(a * nf + 0.6 * Math.sin(a * 2)), r = rad(a) + off + (hem - 0.12) * s ** 0.85 + f, k = (j * nu + i) * 3;
          T[k] = c2[0] + Math.sin(a) * r;
          T[k + 1] = c2[1] - LL * s * sag;
          T[k + 2] = c2[2] + Math.cos(a) * r - train * back * s * 0.35;
          const rr = (rad(a) + off) * (1 - s ** 0.8) + (hem + 0.14) * s ** 0.8;
          R3[k] = Math.sin(a) * rr;
          R3[k + 1] = -LL * s;
          R3[k + 2] = Math.cos(a) * rr;
        }
        return new Grid(nu, nv, true, T, R3, 2, { ks0: 0.16, ks1: 6e-3 });
      };
      this.sk = skirt(SK, 0.36, 0.985, 4e-3, 0.02, 10, 0);
      this.ov = skirt(OV, 0.43, 0.975, 0.012, 0.024, 11, 0.13);
      this.ov.k = { ...this.ov.k, lift: 1.5, g: 5.2, drag: 0.8, ks1: 4e-3 };
      this.arm = ["L", "R"].map((s) => {
        const a = J["upperarm01." + s], e = J["lowerarm01." + s], h = J["wrist." + s], g = s === "L" ? 1 : -1, a2 = V.lerp(a, e, 0.36), l1 = V.dist(e, a2), l2 = V.dist(h, e), tot = (l1 + l2) * 1.04, { nu, nv } = SL, T = new Float32Array(nu * nv * 3), R3 = new Float32Array(nu * nv * 3), wt = new Float32Array(nv);
        for (let j = 0; j < nv; j++) {
          const s2 = j / (nv - 1), d = s2 * tot, ax = V.norm(d < l1 ? V.sub(e, a2) : V.sub(h, e)), o = d < l1 ? V.mad(a2, ax, d) : V.mad(e, ax, d - l1), b1 = V.norm(V.cross(ax, [0, 0, 1])), b2 = V.cross(ax, b1), rr = 0.052 + 0.05 * s2 ** 1.3, rs = 0.06 + 0.125 * s2 ** 1.6;
          wt[j] = sstep(l1 - 0.05, l1 + 0.05, d);
          for (let i = 0; i < nu; i++) {
            const t = i / nu * TAU, k = (j * nu + i) * 3, bk = 0.5 - 0.5 * Math.sin(t);
            for (let q = 0; q < 3; q++) T[k + q] = o[q] + rr * (Math.cos(t) * b1[q] + Math.sin(t) * b2[q]);
            R3[k] = rs * Math.cos(t);
            R3[k + 1] = -d - 0.1 * s2 * s2 * bk;
            R3[k + 2] = rs * Math.sin(t);
          }
        }
        const G2 = new Grid(nu, nv, true, T, R3, 2, { ks0: 0.1, ks1: 15e-4, lift: 0.9, g: 5.5, drag: 0.7 });
        return { G: G2, wt, s, g };
      });
      {
        const hd = J.head, { nu, nv, L } = VL, T = new Float32Array(nu * nv * 3), R3 = new Float32Array(nu * nv * 3), top = this.vtop = [0, hd[1] + 0.15, hd[2] - 0.04];
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const u = i / (nu - 1) * 2 - 1, v = j / (nv - 1), a = u * 1.15, k = (j * nu + i) * 3, w2 = 0.105 + 0.2 * v ** 0.8;
          T[k] = Math.sin(a) * w2;
          T[k + 1] = top[1] - 0.012 * u * u - v * L * 0.96;
          T[k + 2] = top[2] - 0.07 * Math.cos(a) - 0.055 * sstep(0, 0.12, v) - 0.1 * v + 0.012 * Math.cos(u * 11) * v;
          R3[k] = u * (0.13 + 0.25 * Math.min(1, v * 2.2) ** 0.8);
          R3[k + 1] = -v * L;
          R3[k + 2] = 0;
        }
        this.vl = new Grid(nu, nv, false, T, R3, 2, { ks0: 0.03, ks1: 6e-4, lift: 1.9, g: 3.6, drag: 0.9 });
      }
      this.sa = [0, 1].map((q) => {
        const { nu, nv } = SA, a = 0.98 + 0.16 * q, r = rad(a) + 0.03, L = [0.74, 0.6][q], T = new Float32Array(nu * nv * 3), R3 = new Float32Array(nu * nv * 3);
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const v = j / (nv - 1), u = (i / (nu - 1) - 0.5) * 0.066 * (0.55 + 0.45 * sstep(0, 0.2, v)), k = (j * nu + i) * 3, rr = r + 0.21 * v ** 0.8;
          T[k] = c2[0] + Math.sin(a) * rr + Math.cos(a) * u;
          T[k + 1] = c2[1] - v * L * 0.97;
          T[k + 2] = c2[2] + Math.cos(a) * rr - Math.sin(a) * u;
          R3[k] = u;
          R3[k + 1] = -v * L;
          R3[k + 2] = 0;
        }
        return new Grid(nu, nv, false, T, R3, 2, { ks0: 0.04, ks1: 1e-3, lift: 1.2, g: 6.5, drag: 0.7 });
      });
    }
    // air：衣が受ける風（m/s, 大人寸法）
    step(dt, air) {
      const r = this.rig, B = r.B, h0 = Math.min(dt, 1 / 24), sub = clamp(Math.round(h0 * 200), 2, 5), h = h0 / sub, t = r.time, c2 = this.c;
      const q = nlerp(r.R[B.pelvis], r.R[B.spine1], 0.45), org = V.lerp(r.pt(B.pelvis, c2), r.pt(B.spine1, c2), 0.6);
      this.q = q;
      this.org = org;
      place(this.sk, q, org, c2);
      place(this.ov, q, org, c2);
      for (const S3 of this.sa) place(S3, q, org, c2);
      const cap = [];
      for (const G2 of r.leg) {
        const a0 = r.T[G2.h], k = r.T[G2.k], a = r.T[G2.a];
        cap.push([a0, k, 0.104, 0.08], [k, a, 0.08, 0.062], [a, V.add(a, Q.rot(r.R[G2.a], [0, -0.03, 0.11])), 0.062, 0.052]);
      }
      const pv = [org[0], org[1], org[2]], g = PW.Hn(r.p[0], r.p[2]).slice(), px = r.p[0], pz = r.p[2], gy = (x, z) => g[0] + g[1] * (x - px) + g[2] * (z - pz);
      const KS = r.K, seat = r.seat, on = KS > 0.03;
      let solid = null;
      for (const G2 of [this.sk, this.ov, ...this.sa]) G2.soft = on ? lerp(1, G2 === this.sk ? 0.1 : 0.02, sstep(0.05, 0.5, KS)) : 1;
      const flo = (x, z) => seat ? seat.floorAt ? seat.floorAt(x, z) : lerp(gy(x, z), seat.floor, sstep(0, 0.3, KS)) : gy(x, z);
      if (on) {
        const L = cap.slice(0, 2), P02 = r.T[r.B.pelvis], up = Q.rot(r.R[r.B.pelvis], [0, 1, 0]), h1 = r.T[r.leg[0].h], h2 = r.T[r.leg[1].h], k1 = r.T[r.leg[0].k], k2 = r.T[r.leg[1].k], mid = (a, b) => V.lerp(a, b, 0.5);
        void L;
        const C32 = [];
        for (const [a, b, ra, rb] of cap) C32.push([a, b, ra * 0.92, rb * 0.95]);
        C32.push([mid(h1, h2), mid(k1, k2), 0.098, 0.074]);
        C32.push([V.mad(P02, up, -0.01), V.mad(P02, up, 0.09), 0.135, 0.118]);
        C32.push([h1, h2, 0.105, 0.105]);
        if (seat.kind === "kneel") C32.push([mid(k1, k2), mid(r.T[r.leg[0].a], r.T[r.leg[1].a]), 0.07, 0.07]);
        const cols = r.cols;
        solid = (X, k, m) => {
          let x = X[k], y = X[k + 1], z = X[k + 2];
          for (let i = 0; i < C32.length; i++) {
            const [a, b, ra, rb] = C32[i], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9), 0, 1), cx = x - a[0] - dx * u, cy = y - a[1] - dy * u, cz = z - a[2] - dz * u, l = Math.hypot(cx, cy, cz) || 1e-5, R3 = ra + (rb - ra) * u + m;
            if (l < R3) {
              const q2 = R3 / l;
              x = a[0] + dx * u + cx * q2;
              y = a[1] + dy * u + cy * q2;
              z = a[2] + dz * u + cz * q2;
            }
          }
          for (const c3 of cols) {
            const q2 = c3(x, y, z, m);
            if (q2) {
              x = q2[0];
              y = q2[1];
              z = q2[2];
            }
          }
          const f = flo(x, z) + 0.026 + m;
          if (y < f) y = f;
          X[k] = x;
          X[k + 1] = y;
          X[k + 2] = z;
        };
      }
      this.sk.step(h, sub, air, t, (X, i, O3) => {
        const k = i * 3;
        if (on) {
          const x0 = X[k], y0 = X[k + 1], z0 = X[k + 2];
          solid(X, k, 0.01);
          rub(X, O3, k, x0, y0, z0, 0.35);
          return;
        }
        let x = X[k], y = X[k + 1], z = X[k + 2];
        const ex0 = x - pv[0], ez0 = z - pv[2], el = Math.hypot(ex0, ez0) || 1e-5, ex = ex0 / el, ez = ez0 / el;
        let need = 0.105 + 0.075 * sstep(0, 0.7, pv[1] - y);
        for (const [A, Bb, ra, rb] of cap) {
          const dy = Bb[1] - A[1], u = Math.abs(dy) < 1e-3 ? 0.5 : clamp((y - A[1]) / dy, 0, 1), R3 = ra + (rb - ra) * u, vy = Math.abs(y - A[1] - dy * u);
          if (vy > R3) continue;
          const r2 = R3 * R3 - vy * vy, cx = A[0] + (Bb[0] - A[0]) * u - pv[0], cz = A[2] + (Bb[2] - A[2]) * u - pv[2], al = cx * ex + cz * ez, p2 = cx * cx + cz * cz - al * al;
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
      const S2 = this.sk, sx = S2.x, su = SK.nu, sv = SK.nv;
      const outer = (x, y, z, m) => {
        const dx = x - pv[0], dz = z - pv[2], l = Math.hypot(dx, dz) || 1e-5, rel = this._ang(dx, dz), u = rel * su, i0 = Math.floor(u) % su, i1 = (i0 + 1) % su, f = u - Math.floor(u), v = clamp((pv[1] - y) / SK.L, 0, 0.999) * (sv - 1), j = Math.floor(v), e = v - j, P2 = (i, j2) => {
          const k = (j2 * su + i) * 3;
          return Math.hypot(sx[k] - pv[0], sx[k + 2] - pv[2]);
        };
        const rr = lerp(lerp(P2(i0, j), P2(i1, j), f), lerp(P2(i0, j + 1), P2(i1, j + 1), f), e) + m;
        return rr > l ? rr / l : 1;
      };
      const SX = this.sk.x, sN = SK.nu, sM = SK.nv;
      const hug = (X, k, u, v, off, pull) => {
        const a = (u % 1 + 1) % 1 * sN, i0 = Math.floor(a) % sN, i1 = (i0 + 1) % sN, f = a - Math.floor(a), b = clamp(v, 0, 0.9999) * (sM - 1), j = Math.min(sM - 2, Math.floor(b)), g2 = b - j, p = (i, jj, c3) => SX[(jj * sN + i) * 3 + c3], P2 = [0, 0, 0], U = [0, 0, 0], W_ = [0, 0, 0];
        for (let c3 = 0; c3 < 3; c3++) {
          const a0 = p(i0, j, c3), a1 = p(i1, j, c3), b0 = p(i0, j + 1, c3), b1 = p(i1, j + 1, c3);
          P2[c3] = (a0 * (1 - f) + a1 * f) * (1 - g2) + (b0 * (1 - f) + b1 * f) * g2;
          U[c3] = (a1 - a0) * (1 - g2) + (b1 - b0) * g2;
          W_[c3] = (b0 - a0) * (1 - f) + (b1 - a1) * f;
        }
        let nx = W_[1] * U[2] - W_[2] * U[1], ny = W_[2] * U[0] - W_[0] * U[2], nz = W_[0] * U[1] - W_[1] * U[0];
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l;
        ny /= l;
        nz /= l;
        const tx = P2[0] + nx * off, ty = P2[1] + ny * off, tz = P2[2] + nz * off, dx = X[k] - tx, dy = X[k + 1] - ty, dz = X[k + 2] - tz, d2 = dx * nx + dy * ny + dz * nz;
        X[k] -= dx * pull;
        X[k + 1] -= dy * pull;
        X[k + 2] -= dz * pull;
        if (d2 < 0) {
          X[k] -= nx * d2 * (1 - pull);
          X[k + 1] -= ny * d2 * (1 - pull);
          X[k + 2] -= nz * d2 * (1 - pull);
        }
      };
      const fw = Q.rot(q, [0, 0, 1]);
      this.fa = Math.atan2(fw[0], fw[2]);
      this.ov.step(h, sub, air, t, (X, i, O3) => {
        const k = i * 3;
        if (on) {
          const x0 = X[k], y0 = X[k + 1], z0 = X[k + 2], j = Math.floor(i / OV.nu);
          hug(X, k, i % OV.nu / OV.nu, j / (OV.nv - 1) * (OV.L / SK.L) * 0.985, 0.011, 0.3);
          solid(X, k, 0.018);
          rub(X, O3, k, x0, y0, z0, 0.35);
          return;
        }
        const m = outer(X[k], X[k + 1], X[k + 2], 0.012);
        if (m > 1) {
          X[k] = pv[0] + (X[k] - pv[0]) * m;
          X[k + 2] = pv[2] + (X[k + 2] - pv[2]) * m;
        }
        const f = gy(X[k], X[k + 2]) + 0.012;
        if (X[k + 1] < f) X[k + 1] = f;
      });
      this.sa.forEach((G2, q2) => G2.step(h, sub, air, t, (X, i) => {
        const k = i * 3;
        if (on) {
          const j = Math.floor(i / SA.nu), v = j / (SA.nv - 1) * [0.74, 0.6][q2] / SK.L;
          hug(X, k, (0.98 + 0.16 * q2) / TAU + (i % SA.nu - 1) * 0.012, v, 0.026, 0.25);
          solid(X, k, 0.03);
          return;
        }
        const m = outer(X[k], X[k + 1], X[k + 2], 0.03);
        if (m > 1) {
          X[k] = pv[0] + (X[k] - pv[0]) * m;
          X[k + 2] = pv[2] + (X[k + 2] - pv[2]) * m;
        }
        const f = gy(X[k], X[k + 2]) + 0.02;
        if (X[k + 1] < f) X[k + 1] = f;
      }));
      const chest = r.pt(B.chest, [0, 1.06, 0.01]);
      this.arm.forEach((A) => {
        const n = A.s, bs = B["shoulder." + n], be = B["elbow." + n], bw = B["wrist." + n], G2 = A.G, T = G2.T, o = G2.tw;
        for (let j = 0; j < SL.nv; j++) for (let i = 0; i < SL.nu; i++) {
          const k = (j * SL.nu + i) * 3, p = [T[k], T[k + 1], T[k + 2]], w = A.wt[j], a = w < 1 ? r.pt(bs, p) : null, b = w > 0 ? r.pt(be, p) : null, v = !a ? b : !b ? a : V.lerp(a, b, w);
          o[k] = v[0];
          o[k + 1] = v[1];
          o[k + 2] = v[2];
        }
        const s0 = r.T[bs], e0 = r.T[be], w0 = r.T[bw], hn = r.pt(bw, V.add(r.rest[bw], [0, -0.13, 0.03])), cp = [[s0, e0, 0.05, 0.041], [e0, w0, 0.041, 0.03], [w0, hn, 0.034, 0.03]];
        G2.step(h, sub, air, t, (X, i) => {
          const k = i * 3;
          let x = X[k], y = X[k + 1], z = X[k + 2];
          for (const [a, b, ra, rb] of cp) {
            const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), cx = x - a[0] - dx * u, cy = y - a[1] - dy * u, cz = z - a[2] - dz * u, l = Math.hypot(cx, cy, cz) || 1e-5, R3 = ra + (rb - ra) * u;
            if (l < R3) {
              const m2 = R3 / l;
              x = a[0] + dx * u + cx * m2;
              y = a[1] + dy * u + cy * m2;
              z = a[2] + dz * u + cz * m2;
            }
          }
          if (on && y < pv[1] + 0.12) {
            X[k] = x;
            X[k + 1] = y;
            X[k + 2] = z;
            solid(X, k, 0.034);
            return;
          }
          const m = y < pv[1] + 0.03 && !on ? outer(x, y, z, 0.026) : 1;
          if (m > 1) {
            x = pv[0] + (x - pv[0]) * m;
            z = pv[2] + (z - pv[2]) * m;
          } else {
            const ux = x - chest[0], uz = z - chest[2], l = Math.hypot(ux, uz) || 1e-5, R3 = 0.15;
            if (l < R3 && y < chest[1] + 0.12) {
              x = chest[0] + ux / l * R3;
              z = chest[2] + uz / l * R3;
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
          const u = clamp((hc[1] - 0.05 - y) / 0.42, 0, 1), cx = lerp(hc[0], hb[0], Math.min(1, u * 1.6)), cz = lerp(hc[2] - 0.05, hb[2], Math.min(1, u * 1.6)), dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1e-5, R3 = lerp(0.1, 0.165, sstep(0, 0.35, u));
          if (l < R3) {
            x = cx + dx / l * R3;
            z = cz + dz / l * R3;
          }
        } else if (on && y <= pv[1] + 0.06) {
          X[k] = x;
          X[k + 1] = y;
          X[k + 2] = z;
          solid(X, k, 0.045);
          return;
        } else if (y <= pv[1]) {
          const m = outer(x, y, z, 0.036);
          if (m > 1) {
            x = pv[0] + (x - pv[0]) * m;
            z = pv[2] + (z - pv[2]) * m;
          }
        }
        const f = (on ? flo(x, z) : gy(x, z)) + 0.02;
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
      for (const G2 of [this.sk, this.ov, this.vl, ...this.sa, ...this.arm.map((a) => a.G)]) G2.first = true;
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
    constructor(rig, st3, dec) {
      this.rig = rig;
      const n = st3.n, m = st3.m, P2 = dec(st3);
      this.data = new Float32Array(GW * GH * 4);
      this.raw = new Float32Array(NG * NP * 3);
      this.a = [0, 0];
      this.g = Array.from({ length: NG }, (_, c2) => {
        const x = (c2 / (NG - 1) * 2 - 1) * HX, b = [];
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
      const sp = Math.hypot(this.a[0], this.a[1]), t = r.time, D_ = this.raw, fw = Math.max(0, (this.a[0] * Math.sin(r.yaw) + this.a[1] * Math.cos(r.yaw)) / (sp + 0.1)), pw = clamp(sp * 0.2, 0, 1) * (1 - 0.62 * fw), ad2 = [this.a[0] / (sp + 0.1), 0.12, this.a[1] / (sp + 0.1)];
      const C4 = [r.pt(B.pelvis, [0, 0.76, -0.012]), r.pt(B.pelvis, [0, 0.9, -0.012]), r.pt(B.chest, [0, 1.03, -0.016]), r.pt(B.upperchest, [0, 1.17, -0.02]), r.pt(B.upperchest, [0, 1.32, -0.02])], RX = [0.15, 0.128, 0.128, 0.165, 0.15], RZ = [0.128, 0.112, 0.106, 0.108, 0.1], AX = [B.pelvis, B.spine1, B.chest, B.upperchest].map((b) => Q.rot(r.R[b], [1, 0, 0])), BK = [B.pelvis, B.spine1, B.chest, B.upperchest].map((b) => Q.rot(r.R[b], [0, 0, -1])), up = Q.rot(r.R[B.upperchest], [0, 1, 0]), tilt = sstep(0.1, 0.55, Math.acos(clamp(up[1], -1, 1)));
      const keep = (p) => {
        let bi = -1, bd = 1e9, bu = 0;
        for (let i = 0; i < 4; i++) {
          const d = V.sub(C4[i + 1], C4[i]), q = V.sub(p, C4[i]), u = V.dot(q, d) / V.dot(d, d);
          if (i === 0 && u < 0 || i === 3 && u > 1) continue;
          const c3 = clamp(u, 0, 1), e = V.len(V.sub(p, V.mad(C4[i], d, c3)));
          if (e < bd) {
            bd = e;
            bi = i;
            bu = c3;
          }
        }
        if (bi < 0) return;
        const c2 = V.lerp(C4[bi], C4[bi + 1], bu), v = V.sub(p, c2), x = V.dot(v, AX[bi]), rx = lerp(RX[bi], RX[bi + 1], bu), rz = lerp(RZ[bi], RZ[bi + 1], bu), z = V.dot(v, BK[bi]);
        if (Math.abs(x) >= rx) return;
        const zz = rz * Math.sqrt(1 - (x / rx) ** 2);
        if (z < zz) {
          const m = zz - z;
          p[0] += BK[bi][0] * m;
          p[1] += BK[bi][1] * m;
          p[2] += BK[bi][2] * m;
        }
      };
      this.g.forEach((G2, gi) => {
        const tg = [], tb = [];
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1), l = G2.b[k];
          tb.push(V.lerp(r.pt(B.head, l), r.pt(B.upperchest, l), sstep(0.2, 0.85, s) * 0.72));
        }
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1);
          if (k < 2) {
            tg.push(tb[k].slice());
            continue;
          }
          const d = V.sub(tb[k], tb[k - 1]), L = V.len(d), w = pw * sstep(0.12, 0.85, s) * (1 + 0.22 * Math.sin(t * 2.3 + gi * 0.8 - s * 2.5));
          let e = V.mul(d, 1 / (L || 1));
          if (tilt > 0) e = V.lerp(e, [0, -1, 0], tilt * 0.92 * sstep(0.1, 0.4, s));
          const q = V.mad(tg[k - 1], V.norm(V.mad(e, ad2, w)), L);
          if (tilt > 0 && s > 0.2) keep(q);
          tg.push(q);
        }
        if (!G2.p || V.dist(G2.p[0], tg[0]) > 1) {
          G2.p = tg.map((q) => q.slice());
          G2.o = tg.map((q) => q.slice());
          G2.t = null;
        }
        for (let k = 0; k < NP; k++) {
          const s = k / (NP - 1), p = G2.p[k];
          if (s < 0.14) {
            G2.o[k] = tg[k];
            G2.p[k] = tg[k];
          } else {
            const o = G2.o[k], st3 = lerp(150, 34, sstep(0.1, 0.9, s)), tv = G2.t ? [0, 1, 2].map((q) => (tg[k][q] - G2.t[k][q]) / h) : [0, 0, 0], fl = Math.sin(t * 3.7 + gi * 1.3 - s * 3.2) * 0.5 + Math.sin(t * 6.1 + gi * 2.1 - s * 5) * 0.3, v = [0, 1, 2].map((q) => (p[q] - o[q]) / h);
            G2.o[k] = p.slice();
            for (let q = 0; q < 3; q++) {
              const f = (tg[k][q] - p[q]) * st3 + air[q] * fl * (0.4 + 0.8 * s) - (v[q] - tv[q]) * 5.2;
              p[q] += (v[q] + f * h) * h;
            }
          }
          if (s > 0.2) keep(G2.p[k]);
        }
        G2.t = tg;
        for (let k = 1; k < NP; k++) {
          const L = V.dist(tg[k], tg[k - 1]), d = V.sub(G2.p[k], G2.p[k - 1]), l = V.len(d) || 1e-6;
          G2.p[k] = V.mad(G2.p[k - 1], d, L / l);
        }
        for (let k = 0; k < NP; k++) {
          const o = (gi * NP + k) * 3;
          for (let q = 0; q < 3; q++) D_[o + q] = clamp(G2.p[k][q] - tb[k][q], -0.6, 0.6);
        }
      });
      for (let k = 2; k < NP; k++) for (let q = 0; q < 3; q++) {
        const E2 = this.g.map((_, c2) => {
          const o = (c2 * NP + k) * 3 + q, l = c2 ? D_[o - NP * 3] : D_[o], rr = c2 < NG - 1 ? D_[o + NP * 3] : D_[o];
          return ((l + rr) / 2 - D_[o]) * 0.22;
        });
        E2.forEach((e, c2) => {
          this.g[c2].p[k][q] += e;
        });
      }
      const R3 = this.data, bs = (f) => {
        const a = 1 - f;
        return [a * a * a / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * a * a * a - 6 * a * a + 4) / 6, f * f * f / 6];
      };
      for (let j = 0; j < GH; j++) {
        const u = j / (GH - 1) * (NG - 1), c2 = Math.min(NG - 2, Math.floor(u)), wu = bs(u - c2);
        for (let i = 0; i < GW; i++) {
          const v = i / (GW - 1) * (NP - 1), k = Math.min(NP - 2, Math.floor(v)), wv = bs(v - k), o = (j * GW + i) * 4;
          for (let q = 0; q < 3; q++) {
            let s = 0;
            for (let a = 0; a < 4; a++) {
              const cc = clamp(c2 + a - 1, 0, NG - 1);
              let y = 0;
              for (let b = 0; b < 4; b++) y += wv[b] * D_[(cc * NP + clamp(k + b - 1, 0, NP - 1)) * 3 + q];
              s += wu[a] * y;
            }
            R3[o + q] = s;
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
  var VM = COMMON + BONES + `layout(location=0) in vec3 aP;layout(location=1) in vec2 aN;layout(location=2) in uvec4 aB;layout(location=3) in vec4 aW;layout(location=4) in vec4 aA;layout(location=5) in vec4 aE;uniform vec4 uC;uniform float uK;uniform mat4 uVP;uniform float uPass;uniform vec2 uHC,uLeg;centroid out vec3 vP;centroid out vec3 vN;centroid out vec4 vA;centroid out vec4 vB;out vec3 vL;
// 指を曲げる：付け根から先へ、弓なりに手のひら側へ
void fing(inout vec3 l,inout vec3 n){float g=sign(l.x),c=g>0.0?uHC.x:uHC.y;if(c<0.02||abs(l.x)<0.15||l.y>0.716||l.y<0.60)return;vec3 K=vec3(g*0.226,0.714,0.087),a=vec3(g*0.034,-0.981,0.194),b=normalize(vec3(-g,0.0,0.0)-a*dot(vec3(-g,0.0,0.0),a)),z=cross(a,b),v=l-K;float t=dot(v,a);if(t<=0.0)return;float k=c/0.085,th=k*t,q=dot(v,b),r=1.0/k,s=sin(th),o=cos(th);l=K+a*(s*(r-q))+b*(r-o*(r-q))+z*dot(v,z);float na=dot(n,a),nb=dot(n,b);n=a*(na*o-nb*s)+b*(na*s+nb*o)+z*dot(n,z);}
void main(){vec3 l=uC.xyz+aP*uC.w,n0=octDec(aN);vL=l;if(uLeg.x>0.0){/* すわっている間は、衣の下の脚を細くして、布の外へ出ないようにする */float g=0.0;for(int i=0;i<4;i++)if(aB[i]>=14u)g+=aW[i];vec2 a=l.y>0.455?mix(vec2(0.129,0.047),vec2(0.09,0.016),(l.y-0.455)/0.353):mix(vec2(0.155,0.026),vec2(0.129,0.047),clamp((l.y-0.065)/0.39,0.0,1.0));l.xz=mix(l.xz,vec2(sign(l.x)*a.x,a.y),0.78*uLeg.x*g*smoothstep(uLeg.y,uLeg.y+0.06,l.y));}vec4 q,e;bone(aB,aW,q,e);l=lid(l,aA.a,uK);fing(l,n0);vP=(qr(q,l)+qt(q,e))*PS;vN=qr(q,n0);vA=aA;vB=aE;gl_Position=(uPass>0.5?uVP:VP)*vec4(uPass>0.5?vP-normalize(vN)*0.0015:vP,1.0);}`;
  var SHF = "out vec4 o;void main(){o=vec4(1.0);}";
  var LITF = `
vec3 lampAmb(vec3 p,vec3 n){return LAMPC*AT.w*lampAt(p.xz)*(0.5+0.5*n.y*-0.3+0.2);}
vec3 warm(vec3 a,float k){return mix(a,vec3(dot(a,vec3(0.30,0.45,0.25)))*vec3(1.16,0.98,0.88),k);}
`;
  var FSK = LIT + LITF + `centroid in vec3 vP;centroid in vec3 vN;centroid in vec4 vA;centroid in vec4 vB;in vec3 vL;out vec4 o;
void main(){vec3 V=normalize(eye.xyz-vP),n=normalize(vN),L=KD.xyz,lp=vL;float lip=smoothstep(0.25,0.75,vB.x),sc=vB.y,px=distance(vP,eye.xyz)*misc.x,fine=1.0-smoothstep(0.0003,0.0012,px);
 vec4 n2=mix(vec4(0.5),tn(lp.xy*420.0+lp.z*170.0),fine);vec3 c=toLin(vA.rgb);c*=0.97+0.06*n2.x;float ln=mix(0.5,tn(vec2(lp.x*1500.0,lp.y*160.0)).x,fine);c*=mix(1.0,0.90+0.2*ln,lip);float under=smoothstep(1.375,1.325,lp.y)*step(0.0,lp.z)*step(abs(lp.x),0.09)*0.25,ao=1.0-under-0.35*smoothstep(1.29,1.26,lp.y);
 n=normalize(n+(n2.yzw-0.5)*0.05*(1.0-lip)+vec3(ln-0.5,0.0,0.0)*0.10*lip);float nl=dot(n,L),sh=shadowAt(vP,n);vec3 w=vec3(0.36,0.20,0.14),dif=clamp((vec3(nl)+w)/(1.0+w),0.0,1.0),shc=pow(vec3(sh),vec3(0.78,0.98,1.05)),aoc=pow(vec3(max(ao,0.03)),vec3(0.72,0.92,1.0));
 vec3 r=c*(KC.rgb*dif*shc+warm(ambient(n,1.0),0.45*(1.0-0.5*KC.a))*aoc*1.12+dynLight(vP,n)+(LAMPC*lampAt(vP.xz)*0.10+AU.rgb*0.22*AT.w))+c*c*KC.rgb*vec3(0.10,0.035,0.02)*(1.0-sh*sat(nl))*aoc;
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
 else if(m==3){c=mix(IVORY,IV2,smoothstep(0.0,0.45,t));c=mix(c,RS1,smoothstep(0.40,0.85,t));c=mix(c,ROSE,smoothstep(0.82,1.0,t));g=max(motif(vec2(u*30.0,t*14.0),px*20.0)*band(t,0.855,0.925,0.004),max(smoothstep(0.957,0.963,t),band(t,0.835,0.843,0.002)));ao=mix(0.50,1.0,smoothstep(0.0,0.5,t))*(gl_FrontFacing?1.0:mix(0.6,1.0,sat((uM-3.0)*2.5)));/* すわって折り返した所は、裏も表と同じ明るさに */sheen=0.35;tr=0.18;}
 else if(m==4){c=mix(OV0,OV1,smoothstep(0.05,0.95,t));g=max(smoothstep(0.984,0.990,t),motif(vec2(u*44.0,t*22.0),px*28.0)*0.8*smoothstep(0.45,0.95,t));al=0.30;tr=0.5;ao=mix(0.75,1.0,t);}
 else if(m==5){c=mix(SL0,SL1,smoothstep(0.05,0.95,t));g=max(smoothstep(0.962,0.970,t),smoothstep(0.035,0.025,t));al=0.36;tr=0.5;}
 else if(m==6){c=mix(VE0,VE1,smoothstep(0.02,0.9,t));float e=abs(u-0.5);g=max(max(smoothstep(0.486,0.492,e),smoothstep(0.985,0.990,t)),motif(vec2(u*13.0,t*22.0),px*16.0)*0.75);al=0.34;tr=0.55;}
 else{c=mix(SA0,SA1,t);g=max(motif(vec2(u,t*11.0),px*14.0)*smoothstep(0.55,0.6,t),smoothstep(0.93,0.936,t));tr=0.12;gls=0.30;}
 c=mix(c,GOLD,g);tr*=1.0-g;n=normalize(n+(wv.yzw-0.5)*0.12*(1.0-g));float nl=dot(n,L),sh=shadowAt(vP,n);vec3 H=normalize(V+L);float nv=sat(dot(n,V)),nh=sat(dot(n,H));
 float back=sat(-nl)*tr*1.5+pow(sat(dot(-V,L)),4.0)*tr*0.6,front=sat((nl+0.12*(1.0-g))/(1.0+0.12*(1.0-g)));vec3 am=ambient(n,ao)+dynLight(vP,n)+(LAMPC*lampAt(vP.xz)*0.09+AU.rgb*0.16*AT.w)*ao;
 vec3 r=c*(KC.rgb*(front*sh+back*mix(0.55,1.0,sh))+am*(1.0+0.35*tr))*(1.0-0.75*g)+pow(1.0-nv,3.0)*sheen*(1.0-g)*(am*c*1.1+KC.rgb*sh*0.12*c);
 float gl2=mix(gls,0.24,g);vec3 R=reflect(-V,n),F=mix(vec3(0.04)*spec*2.0,c,g);r+=KC.rgb*sh*sat(nl)*ggx(nh,gl2)*F*0.32;vec3 sk=skyCol(vec3(R.x,abs(R.y)*0.9+0.05,R.z));if(R.y<0.0)sk=mix(sk,AG.rgb*1.2,sat(-R.y*3.0));r+=sk*(F*mix(0.35,0.95,g)+glos*0.5*pow(1.0-nv,2.0)+glos*0.12)*ao;
 if(al<1.0){float f=pow(1.0-nv,1.6);al=max(sat(al+0.62*f),g*0.95);}o=vec4(fin(r,vP),m>=4&&m<=6?al:0.0);}`;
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
 vec2 toL=normalize(vec2(dot(L,uE[4]),dot(L,uE[3]))+1e-4);float ca=smoothstep(-0.2,1.0,-dot(d,toL))*smoothstep(0.40,0.65,rr)*smoothstep(1.0,0.8,rr),nl=sat(dot(n,L)*0.8+0.2);vec3 lit=KC.rgb*nl*mix(0.18,1.0,sh)*lidS,am=ambient(n,ao)+(LAMPC*lampAt(vP.xz)*0.09+AU.rgb*0.2*AT.w)*ao+dynLight(vP,n);vec3 r=mix(sc*(lit*0.72+am*0.95),ic*(lit*(0.9+1.5*ca)+am*1.35+0.03),k);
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
const vec3 H0=${col(0.47, 0.08, 62)},H1=${col(0.66, 0.1, 72)},H2=${col(0.79, 0.095, 82)},BRW=${col(0.56, 0.07, 62)},LSH=${col(0.31, 0.035, 48)};
void main(){vec3 V=normalize(eye.xyz-vP),L=KD.xyz,T=normalize(vT);float s=vQ.x,rnd=vQ.w;vec3 sd=normalize(cross(T,V)),N=normalize(normalize(vN)*0.75+cross(sd,T)*0.55+sd*vQ.z*0.5);if(uW.w>0.5){vec3 c=uW.w>1.5?LSH:BRW;float sh=shadowAt(vP,N);o=vec4(fin(c*(KC.rgb*sh*0.45+ambient(vec3(0.0,0.6,0.8),1.0)),vP),0.0);return;}
 vec3 c=mix(H0,H1,smoothstep(0.02,0.40,s+(vQ.y-0.5)*0.45));c=mix(c,H2,smoothstep(0.40,1.05,s+(vQ.y-0.5)*0.6));c*=0.84+0.32*rnd;float s0=shadowAt(vP+V*0.002,N),sh=mix(0.22,1.0,s0),tl=dot(T,L),tv=dot(T,V),sl=sqrt(max(0.0,1.0-tl*tl)),nl=dot(N,L),ao=mix(0.66,1.0,smoothstep(0.0,0.22,s))*mix(0.86,1.0,rnd);vec3 amb=ambient(N,ao)+(LAMPC*lampAt(vP.xz)*0.09+AU.rgb*0.16*AT.w)*ao+dynLight(vP,N),ab=warm(amb,1.0);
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
      this.src = { M, get: (d) => view(P2, d) };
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
        const s = M.strands.braid, q = dec(s), v = [], I = [], S2 = 7;
        for (let g = 0; g < s.n; g++) {
          const b = v.length / 10;
          for (let i = 0; i < s.m; i++) {
            const at4 = (k) => {
              k = clamp(k, 0, s.m - 1);
              const o = (g * s.m + k) * 3;
              return [q[o], q[o + 1], q[o + 2]];
            }, p = at4(i), T = V.norm(V.sub(at4(i + 1), at4(i - 1))), up = V.norm(V.sub(p, [0, 1.48, 0.02])), A = V.norm(V.cross(T, up)), N6 = V.cross(A, T), r = 74e-4 * sstep(0, 0.12, i / (s.m - 1)) * (1 - 0.45 * sstep(0.8, 1, i / (s.m - 1))) + 8e-4;
            for (let k = 0; k < S2; k++) {
              const a = k / S2 * TAU, d = V.add(V.mul(A, Math.cos(a)), V.mul(N6, Math.sin(a))), tw = V.norm(V.mad(T, V.cross(T, d), 0.5));
              v.push(...V.mad(p, d, r), ...d, ...tw, (k * 0.37 + g * 0.21) % 1);
            }
          }
          for (let i = 0; i + 1 < s.m; i++) for (let k = 0; k < S2; k++) {
            const a = b + i * S2 + k, c2 = b + i * S2 + (k + 1) % S2;
            I.push(a, c2, a + S2, c2, c2 + S2, a + S2);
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
      const G2 = 16, n = s.n * kids;
      gl.uniform4fv(L.uQ, this.rig.dq);
      gl.uniform4f(L.uC, s.c[0], s.c[1], s.c[2], s.h);
      gl.uniform4i(L.uS, s.m, kids, skip, G2);
      gl.uniform4f(L.uW, ...w);
      if (L.uK) gl.uniform1f(L.uK, 0.1 + this.blink * 0.65);
      if (L.uEye) gl.uniform4fv(L.uEye, this.eu);
      if (L.uHD) gl.uniform3fv(L.uHD, this.hd);
      gl.uniform1f(L.uPass, vp ? 1 : 0);
      if (vp) gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.bindVertexArray(this.sv(per, G2));
      gl.drawElementsInstanced(gl.TRIANGLES, (per - 1) * 6 * G2, gl.UNSIGNED_SHORT, 0, Math.ceil(n / G2));
      return n * (per - 1) * 2;
    }
    sv(per, G2) {
      this.svs = this.svs || {};
      const id = per * 100 + G2;
      if (!this.svs[id]) {
        const I = [];
        for (let g = 0; g < G2; g++) for (let k = 0; k + 1 < per; k++) {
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
      if (L.uLeg) {
        const r = this.rig, k = ks[0] === "skin" && r.seat ? sstep(0.12, 0.6, r.K) : 0;
        gl.uniform2f(L.uLeg, k, r.seat && r.seat.kind === "kneel" ? 0.09 : 0.4);
      }
      if (L.uM) gl.uniform1f(L.uM, m);
      gl.uniform1f(L.uPass, vp ? 1 : 0);
      if (vp) gl.uniformMatrix4fv(L.uVP, false, vp);
      let t = 0;
      for (const k of ks) {
        const q = this.mesh[k];
        if (L.uK) gl.uniform1f(L.uK, k === "skin" ? 0.1 + this.blink * 0.65 : 0);
        gl.uniform4f(L.uC, q.c[0], q.c[1], q.c[2], q.h);
        if (L.uHC) {
          const c2 = k === "skin" ? this.rig.curl : [0, 0];
          gl.uniform2f(L.uHC, c2[0], c2[1]);
        }
        gl.bindVertexArray(q.vao);
        gl.drawElements(gl.TRIANGLES, q.ni, q.it, 0);
        t += q.ni / 3;
      }
      return t;
    }
    // すわる途中で、すそが舷や鞍に持ち上がっている間、すそから離れた靴だけが宙に見えないようにする
    shod() {
      const r = this.rig;
      if (!r.seat || r.sk < 0.04) return true;
      const G2 = this.dress.sk, X = G2.x, n = SK.nu, o = n * (SK.nv - 1) * 3;
      for (const F of r.feet) {
        let b = 9;
        for (let i = 0; i < n; i++) {
          const k = o + i * 3, d = Math.hypot(X[k] - F.a[0], (X[k + 1] - F.a[1]) * 1.4, X[k + 2] - F.a[2]);
          if (d < b) b = d;
        }
        if (b > 0.155 && F.a[1] < X[o + 1] + 0.05) return false;
      }
      return true;
    }
    // 不透明な所
    draw(cam, q) {
      const r = this.rig, d = V.dist(cam.eye, [r.p[0] * PS, (r.p[1] + 1.2) * PS, r.p[2] * PS]), mm = d * cam.px * 1e3 / PS;
      this.mm = mm;
      const near = mm < 1.5, mid = mm < 5, P2 = this.pr;
      let t = 0;
      gl.disable(gl.CULL_FACE);
      t += this.meshes(P2.sk, ["skin"], 0);
      t += this.meshes(P2.cl, this.shod() ? ["bodice", "yoke", "shoe", "jewel"] : ["bodice", "yoke", "jewel"], 1);
      t += this.grid(P2.gr, "sk", this.gv.sk, 3 + (r.seat ? 0.4 * sstep(0.1, 0.6, r.K) : 0));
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
      if (mm < 6) t += this.strands(P2.hr, "brow", [11e-5, 5e-4, 1, 1], 1, 1);
      if (mm < 4) t += this.strands(P2.hr, "lash", [12e-5, 0, 1, 2], 1, 1);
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
      this.grid(P2.gS, "sk", this.gv.sk, 3, vp);
      this.strands(P2.hS, "hair", [14e-4, 3e-3, 2.2, 0], 1, 2, vp);
    }
  };

  // src/princess/fox.js
  var NB2 = 22;
  var wrap2 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var qx2 = (t) => [Math.sin(t / 2), 0, 0, Math.cos(t / 2)];
  var qy2 = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)];
  var qz2 = (t) => [0, 0, Math.sin(t / 2), Math.cos(t / 2)];
  var mul2 = Q.mul;
  var VS4 = `layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in uvec4 aB;layout(location=4) in vec4 aW;uniform vec4 uR[${NB2}],uT[${NB2}];uniform vec3 uLo,uEx;uniform mat4 uVP;uniform vec4 uS;
vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
out vec3 vP,vN,vL;out vec4 vC;out float vF;
void main(){vec3 p=uLo+aP.xyz*uEx,n=aN.xyz;vL=p;float sh=(float(gl_InstanceID)+uS.y)*uS.x,len=aP.w*0.03;vF=len>0.0011?sh:-sh;p+=n*len*sh+vec3(0.0,-0.30,-0.42)*len*sh*sh;vec3 P=vec3(0.0),N=vec3(0.0);for(int i=0;i<4;i++){float w=aW[i];if(w<=0.0)continue;int b=int(aB[i]);P+=w*(qr(uR[b],p)+uT[b].xyz);N+=w*qr(uR[b],n);}P*=uS.z;P+=vec3(uT[0].w,uT[1].w,uT[2].w);vP=P;vN=N;vC=aC;gl_Position=uVP*vec4(P,1.0);}`;
  var FS3 = (sh2) => COMMON + LIGHTING + `in vec3 vP,vN,vL;in vec4 vC;in float vF;out vec4 o;const vec3 A=${col(0.8, 0.075, 72)},A2=${col(0.7, 0.085, 62)},CR=${col(0.93, 0.03, 82)},DK=${col(0.34, 0.04, 50)},PK=${col(0.8, 0.075, 35)};
void main(){vec3 N=normalize(vN),V=normalize(eye.xyz-vP);float h=max(vF,0.0);
${sh2 ? ` vec3 g=vL*vec3(620.0,620.0,620.0),i=floor(g);vec4 r=hash4(uint(int(i.x)+4096)*7919u^uint(int(i.y)+4096)*104729u^uint(int(i.z)+4096)*1299709u);vec3 f=fract(g)-0.2-0.6*r.xyz;if(vF<=0.0||r.w<h*0.92||dot(f,f)>0.30*(1.0-h*h*0.7))discard;` : ""}
 vec4 n1=tnm(vL.xz*34.0+vL.y*21.0),n2=tnm(vec2(vL.x*150.0+vL.y*60.0,vL.z*26.0));vec3 c=mix(A,A2,smoothstep(0.35,0.7,n1.x)*0.5+smoothstep(0.24,0.28,vL.y)*0.18);c=mix(c,CR,vC.r);c=mix(c,PK,vC.b);c=mix(c,DK,vC.g);c*=0.86+0.28*n2.y;c*=mix(0.62,1.12,sat(h+${sh2 ? "0.12" : "0.55"}));
 vec3 L=KD.xyz;float nl=dot(N,L),sd=shadowAt(vP,N),ao=vC.a,nv=sat(dot(N,V));float df=sat((nl+0.25)/1.25);vec3 r2=c*(KC.rgb*df*sd+ambient(N,ao)+dynLight(vP,N)+LAMPC*lampAt(vP.xz)*0.06);r2+=c*(KC.rgb*sd*0.35*sat(nl+0.4)+AU.rgb*0.35)*pow(1.0-nv,3.0)*0.8;if(vC.g>0.9&&vL.z>0.19){vec3 H=normalize(L+V);r2+=KC.rgb*sd*ggx(sat(dot(N,H)),0.3)*0.03;}o=vec4(fin(r2,vP),0.0);}`;
  var VE = COMMON + `layout(location=0) in vec3 aV;uniform vec4 uE[2];uniform vec4 uQ;uniform float uK;out vec3 vP,vN,vL;void main(){vec4 e=uE[gl_InstanceID];vec3 l=aV;l.y*=uK;vL=aV;vec3 v=l*e.w;vec3 t=2.0*cross(uQ.xyz,v);v=v+uQ.w*t+cross(uQ.xyz,t);vN=normalize(v);vP=e.xyz+v;gl_Position=VP*vec4(vP,1.0);}`;
  var FE = COMMON + LIGHTING + `in vec3 vP,vN,vL;out vec4 o;const vec3 IR=${col(0.36, 0.06, 48)},PU=${col(0.16, 0.025, 40)};void main(){vec3 N=normalize(vN),V=normalize(eye.xyz-vP);vec3 c=mix(PU,IR,smoothstep(0.55,0.75,length(vL.xy)));vec3 r=c*(ambient(N,1.0)+KC.rgb*0.5);vec3 R=reflect(-V,N);r+=skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*(0.05+0.6*pow(1.0-sat(dot(N,V)),4.0));vec3 H=normalize(normalize(vec3(0.3,0.9,0.35)+V*0.6)+V);r+=(KC.rgb*0.5+AU.rgb)*pow(sat(dot(N,H)),180.0)*2.2;o=vec4(fin(r,vP),0.0);}`;
  var SC = 0.92;
  var Fox = class {
    constructor(tx, P2) {
      const m = this.m = P2.meta;
      this.tx = tx;
      this.p0 = new Program("fox", COMMON + VS4, FS3(false));
      this.p1 = new Program("foxFur", COMMON + VS4, FS3(true));
      this.pd = new Program("foxSh", COMMON + VS4, "out vec4 o;void main(){o=vec4(1.0);}");
      this.pe = new Program("foxEye", VE, FE);
      const b = buf(view(P2, m.v));
      this.va = vao([{ loc: 0, buf: b, size: 4, type: gl.UNSIGNED_SHORT, norm: true, stride: 24 }, { loc: 1, buf: b, size: 4, type: gl.BYTE, norm: true, stride: 24, off: 8 }, { loc: 2, buf: b, size: 4, type: gl.UNSIGNED_BYTE, norm: true, stride: 24, off: 12 }, { loc: 3, buf: b, size: 4, type: gl.UNSIGNED_BYTE, int: true, stride: 24, off: 16 }, { loc: 4, buf: b, size: 4, type: gl.UNSIGNED_BYTE, norm: true, stride: 24, off: 20 }], buf(new Uint16Array(view(P2, m.i)), gl.ELEMENT_ARRAY_BUFFER));
      this.ni = m.ni;
      const v = [], I = [];
      for (let j = 0; j <= 10; j++) for (let i = 0; i <= 16; i++) {
        const a = i / 16 * TAU, t = j / 10 * 2;
        v.push(Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t));
      }
      for (let j = 0; j < 10; j++) for (let i = 0; i < 16; i++) {
        const a = j * 17 + i;
        I.push(a, a + 17, a + 1, a + 1, a + 17, a + 18);
      }
      this.ev = vao([{ loc: 0, buf: buf(new Float32Array(v)), size: 3 }], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER));
      this.en = I.length;
      this.B = Object.fromEntries(m.bones.map((n, i) => [n, i]));
      this.rest = m.rest;
      this.par = m.parent;
      this.off = m.rest.map((r, i) => m.parent[i] < 0 ? r : V.sub(r, m.rest[m.parent[i]]));
      this.R = m.bones.map(() => Q.id());
      this.T = m.rest.map((r) => r.slice());
      this.uR = new Float32Array(NB2 * 4);
      this.uT = new Float32Array(NB2 * 4);
      this.uE = new Float32Array(8);
      const seg = (a, b2) => V.len(V.sub(m.rest[b2], m.rest[a]));
      this.L = ["L", "R"].flatMap((s, k) => [{ f: 1, a: this.B["f1" + s], b: this.B["f2" + s], c: this.B["f3" + s], ph: k ? 0.5 : 0, toe: [m.rest[this.B["f3" + s]][0], 0, 0.08] }, { f: 0, a: this.B["h1" + s], b: this.B["h2" + s], c: this.B["h3" + s], ph: k ? 0 : 0.5, toe: [m.rest[this.B["h3" + s]][0], 0, -0.108] }]);
      for (const l of this.L) {
        l.l1 = seg(l.a, l.b);
        l.l2 = seg(l.b, l.c);
        l.d1 = V.norm(V.sub(m.rest[l.b], m.rest[l.a]));
        l.d2 = V.norm(V.sub(m.rest[l.c], m.rest[l.b]));
        l.w = V.sub(m.rest[l.c], l.toe);
      }
      this.p = [0, 0, 0];
      this.yaw = 0;
      this.v = 0;
      this.ph = 0;
      this.t = 0;
      this.sit = 0;
      this.sitT = 0;
      this.look = [0, 0];
      this.lookT = null;
      this.hop = -1;
      this.dig = 0;
      this.digT = 0;
      this.ear = [0, 0];
      this.et = 2;
      this.blink = 0;
      this.bt = 3;
      this.pitch = 0;
      this.roll = 0;
      this.tail = [0, 0, 0, 0];
      this.path = null;
      this.mode = "near";
      this.steps = [];
      this.wag = 0;
    }
    place(x, z, yaw) {
      this.p = [x, W.S(x, z), z];
      this.yaw = yaw;
      this.v = 0;
    }
    // 鼻先の場所（世界）
    muzzle() {
      const e = V.sub([0, this.m.eye[1] - 0.036, this.m.eye[2] + 0.062], this.rest[3]), w = Q.rot(qy2(this.yaw), V.add(this.T[3], Q.rot(this.R[3], e)));
      return [w[0] * SC + this.p[0], w[1] * SC + this.p[1], w[2] * SC + this.p[2]];
    }
    jump() {
      if (this.hop < 0) this.hop = 0;
      this.wag = 1;
    }
    // want：{yaw, v} 行きたい向きと速さ
    move(dt, want) {
      if (this.ride) {
        const r = this.ride, k2 = (q) => 1 - Math.exp(-dt * q);
        this.t += dt;
        this.v = 0;
        this.p = r.p.slice();
        this.yaw = wrap2(this.yaw + wrap2(r.yaw - this.yaw) * k2(7));
        this.pitch = this.roll = 0;
        this.dig = 0;
        this.ek = 0;
        this.sit += ((this.sitT ? 1 : 0) - this.sit) * k2(7);
        this.wag = Math.max(0, this.wag - dt * 0.4);
        this.ear[0] *= Math.exp(-dt * 7);
        this.ear[1] *= Math.exp(-dt * 7);
        this.pose(dt, k2);
        return;
      }
      this.t += dt;
      const k = (r) => 1 - Math.exp(-dt * r);
      if (this.sit > 0.25 && want.v > 0) want = { yaw: want.yaw, v: 0 };
      const e = want.yaw == null ? 0 : wrap2(want.yaw - this.yaw);
      this.v += clamp(want.v * (1 - 0.75 * sstep(0.6, 1.8, Math.abs(e))) - this.v, -dt * 7, dt * 5);
      if (this.v > 0.05 || Math.abs(e) > 0.25) this.yaw = wrap2(this.yaw + clamp(e, -dt * 6, dt * 6));
      const c2 = Math.cos(this.yaw), s = Math.sin(this.yaw);
      this.p[0] += s * this.v * dt;
      this.p[2] += c2 * this.v * dt;
      const f = 0.13, hF = W.S(this.p[0] + s * f, this.p[2] + c2 * f), hB = W.S(this.p[0] - s * f, this.p[2] - c2 * f), y = (hF + hB) / 2;
      this.p[1] += (y - this.p[1]) * k(this.v > 0.1 ? 22 : 12);
      if (Math.abs(this.p[1] - y) > 0.4) this.p[1] = y;
      this.pitch += (Math.atan2(hF - hB, 2 * f) - this.pitch) * k(9);
      this.roll += (clamp(e, -1, 1) * 0.1 * sstep(0.5, 2.5, this.v) - this.roll) * k(6);
      this.sit += ((this.v < 0.12 ? this.sitT : 0) - this.sit) * k(5);
      if (this.sit < 0.01 && !this.sitT) this.sit = 0;
      this.dig += (this.digT - this.dig) * k(6);
      this.ek = (this.ek || 0) + ((this.eatT ? 1 : 0) - (this.ek || 0)) * k(6);
      if (this.hop >= 0) {
        this.hop += dt / 0.62;
        if (this.hop > 1) this.hop = -1;
      }
      this.wag = Math.max(0, this.wag - dt * 0.4);
      this.bt -= dt;
      if (this.bt < 0) this.bt = 1.6 + Math.random() * 4;
      this.blink = this.bt < 0.14 ? Math.sin(this.bt / 0.14 * Math.PI) : 0;
      this.et -= dt;
      if (this.et < 0) {
        this.et = 0.7 + Math.random() * 3;
        this.ear[Math.random() < 0.5 ? 0 : 1] = 1;
      }
      this.ear[0] *= Math.exp(-dt * 7);
      this.ear[1] *= Math.exp(-dt * 7);
      this.pose(dt, k);
    }
    pose(dt, k) {
      const B = this.B, R3 = this.R, T = this.T, v = this.v / SC, t = this.t, run = sstep(1.3, 2.7, v), mv = sstep(0.05, 0.35, v), S_ = this.sit, cad = 1.9 + 1.35 * v ** 0.75, duty = lerp(0.6, 0.4, sstep(0.3, 2.5, v));
      this.steps.length = 0;
      const p0 = this.ph;
      this.ph = (this.ph + dt * cad * mv) % 1;
      const ph = this.ph * TAU, hop = this.hop < 0 ? 0 : Math.sin(Math.PI * this.hop), hy = hop * 0.2;
      const bob = mv * (6e-3 * Math.cos(2 * ph + 0.6) * (1 - run) + 0.016 * Math.cos(ph + 0.4) * run), bp = -this.pitch - S_ * 0.62 + this.dig * 0.22 + this.ek * 0.3 + mv * run * 0.12 * Math.sin(ph) + (this.hop >= 0 ? -0.5 * Math.cos(Math.PI * this.hop) * 0.55 : 0), rq = mul2(qx2(bp), qz2(-this.roll));
      R3[0] = rq;
      T[0] = [0, 0.205 + bob - S_ * 0.11 + hy - this.dig * 4e-3 + 25e-4 * Math.sin(t * 2.6), -0.1 + S_ * 0.03];
      const tw = mv * 0.06 * Math.sin(ph);
      const fk = (b, q) => {
        const p = this.par[b];
        R3[b] = mul2(R3[p], q);
        T[b] = V.add(T[p], Q.rot(R3[p], this.off[b]));
      };
      fk(1, mul2(qy2(-tw), qx2(-S_ * 0.1 - mv * run * 0.16 * Math.sin(ph))));
      fk(2, qx2(S_ * 0.12));
      let lk = [0, 0];
      if (this.lookT) {
        const a = wrap2(Math.atan2(this.lookT[0] - this.p[0], this.lookT[2] - this.p[2]) - this.yaw), d = Math.hypot(this.lookT[0] - this.p[0], this.lookT[2] - this.p[2]);
        lk = [clamp(a, -1.1, 1.1), clamp(Math.atan2(this.lookT[1] - this.p[1] - 0.3, Math.max(0.25, d)), -0.5, 0.75)];
      }
      this.look[0] += (lk[0] - this.look[0]) * k(6);
      this.look[1] += (lk[1] - this.look[1]) * k(6);
      const hq = mul2(qy2(this.look[0]), mul2(qx2(-this.look[1] * 0.85 + this.dig * 0.55 + this.ek * 0.62 - 0.04), qz2(this.look[0] * -0.14 + 0.1 * Math.sin(t * 0.7) * (1 - mv) * sstep(0.2, 0.9, Math.sin(t * 0.31)))));
      T[2] = V.add(T[1], Q.rot(R3[1], this.off[2]));
      T[3] = V.add(T[2], Q.rot(R3[2], this.off[3]));
      R3[3] = hq;
      T[3][1] += mv * 4e-3 * Math.sin(2 * ph);
      for (const [b, i, s] of [[4, 0, 1], [5, 1, -1]]) {
        const tq = this.ear[i];
        fk(b, mul2(qz2(s * (0.05 - 0.3 * run - 0.12 * tq * Math.sin(t * 34))), mul2(qx2(-0.3 * run * mv + 0.05 * Math.sin(t * 1.3 + i)), qy2(s * 0.25 * tq))));
      }
      const wg = 0.1 + 0.5 * this.wag + 0.18 * mv;
      for (let i = 0; i < 4; i++) fk(18 + i, mul2(qx2((i === 0 ? 0.1 + S_ * 0.95 - run * 0.4 : i === 1 ? -0.1 + S_ * 0.1 : -0.14) + 0.05 * Math.sin(t * 2.1 - i * 0.8) + mv * 0.1 * Math.sin(ph * 2 - i * 0.9)), qy2(wg * Math.sin(t * (2.2 + 7 * this.wag) + (mv ? ph * 0 : 0) - i * 0.75) * 0.55 + S_ * (i ? 0.34 : 0.15))));
      for (const l of this.L) {
        const p = (this.ph + (run > 0.5 ? (l.f ? 0 : 0.5) + (l.ph ? 0.1 : 0) : l.f ? l.ph : l.ph)) % 1, st3 = v / cad * duty;
        let z = 0, y = 0, pit = 0;
        if (p < duty) z = st3 * (0.5 - p / duty);
        else {
          const u2 = (p - duty) / (1 - duty), e = u2 * u2 * (3 - 2 * u2);
          z = st3 * (-0.5 + e);
          y = Math.sin(Math.PI * u2) * (0.022 + 0.026 * run);
          pit = 0.9 * Math.sin(Math.PI * u2) * (l.f ? 1 : 0.8);
        }
        z *= mv;
        y *= mv;
        pit *= mv;
        if (p0 % 1 > p && 0) this.steps.push(l);
        if (l.f && this.dig > 0.05) {
          const q = t * 15 + (l.ph ? Math.PI : 0);
          y += this.dig * 0.03 * (0.5 + 0.5 * Math.sin(q));
          z += this.dig * (0.03 + 0.035 * Math.cos(q));
        }
        const gz = l.toe[2] + z + (l.f ? S_ * 0.028 : S_ * 0.085), foot = [l.toe[0] * (1 + (l.f ? 0 : S_ * 0.45)), y + hy * (l.f ? 1 : 0.92) + (l.toe[2] + z) * Math.tan(this.pitch) * 1, gz], flat = l.f ? 0 : S_ * 1.05, tuck = hop * 0.9, fp = pit + tuck * (l.f ? 1 : -0.6), w = Q.rot(qx2(l.f ? fp : fp * 0.6 - flat * -1), l.w), an = V.add(foot, w);
        const h = V.add(T[this.par[l.a]], Q.rot(R3[this.par[l.a]], this.off[l.a]));
        let d = V.sub(an, h), L = V.len(d);
        const lm = clamp(L, Math.abs(l.l1 - l.l2) + 4e-3, (l.l1 + l.l2) * 0.998), u = V.mul(d, 1 / L), pole = l.f ? [0, 0.1, -1] : [0, 0.15, 1], pl2 = V.norm(V.mad(pole, u, -V.dot(pole, u))), a = (l.l1 * l.l1 + lm * lm - l.l2 * l.l2) / (2 * lm), b = Math.sqrt(Math.max(0, l.l1 * l.l1 - a * a)), kn = V.add(h, V.add(V.mul(u, a), V.mul(pl2, b))), an2 = V.mad(h, u, lm);
        T[l.a] = h;
        R3[l.a] = Q.fromTo(l.d1, V.sub(kn, h));
        T[l.b] = kn;
        R3[l.b] = Q.fromTo(l.d2, V.sub(an2, kn));
        T[l.c] = an2;
        R3[l.c] = Q.fromTo(l.w, V.sub(an2, V.add(foot, V.sub(an2, an))));
      }
      const Y = qy2(this.yaw);
      for (let i = 0; i < NB2; i++) {
        const q = mul2(Y, R3[i]), o = Q.rot(Y, V.sub(T[i], Q.rot(R3[i], this.rest[i])));
        this.uR.set(q, i * 4);
        this.uT.set(o, i * 4);
      }
      this.uT[3] = this.p[0];
      this.uT[7] = this.p[1];
      this.uT[11] = this.p[2];
      const hq2 = mul2(Y, R3[3]);
      this.eq = hq2;
      for (let i = 0; i < 2; i++) {
        const s = i ? -1 : 1, e = V.sub([s * this.m.eye[0], this.m.eye[1], this.m.eye[2]], this.rest[3]), w = Q.rot(Y, V.add(T[3], Q.rot(R3[3], e)));
        this.uE.set([w[0] * SC + this.p[0], w[1] * SC + this.p[1], w[2] * SC + this.p[2], this.m.eyeR * SC], i * 4);
      }
    }
    set(L, vp, x, y) {
      gl.uniform4fv(L.uR, this.uR);
      gl.uniform4fv(L.uT, this.uT);
      gl.uniform3fv(L.uLo, this.m.lo);
      gl.uniform3fv(L.uEx, this.m.ex);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform4f(L.uS, x, y, SC, 0);
    }
    shadow(vp) {
      this.set(this.pd.use(this.tx), vp, 0.4, 1);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.va);
      gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
    }
    draw(cam, q = 1, fur = true) {
      const d = V.dist(cam.eye, this.p);
      if (!cam.sphere(this.p[0], this.p[1] + 0.2, this.p[2], 0.6)) return 0;
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.va);
      this.set(this.p0.use(this.tx), cam.VP, 0, 0);
      gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
      let t = this.ni / 3;
      const n = fur ? Math.round(clamp((d < 1.6 ? 14 : d < 3 ? 9 : d < 6 ? 5 : 0) * Math.min(1, 0.4 + q), 0, 14)) : 0;
      if (n) {
        this.set(this.p1.use(this.tx), cam.VP, 1 / n, 1);
        gl.drawElementsInstanced(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0, n);
        t += n * this.ni / 3;
      }
      const L = this.pe.use(this.tx);
      gl.uniform4fv(L.uE, this.uE);
      gl.uniform4fv(L.uQ, this.eq);
      gl.uniform1f(L.uK, 1 - this.blink * 0.92);
      gl.bindVertexArray(this.ev);
      gl.drawElementsInstanced(gl.TRIANGLES, this.en, gl.UNSIGNED_SHORT, 0, 2);
      return t;
    }
  };

  // src/princess/camel.js
  var NB3 = 28;
  var wrap3 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var qx3 = (t) => [Math.sin(t / 2), 0, 0, Math.cos(t / 2)];
  var qy3 = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)];
  var qz3 = (t) => [0, 0, Math.sin(t / 2), Math.cos(t / 2)];
  var mul3 = Q.mul;
  var nl = (a, b, t) => {
    const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v + (b[i] * d - v) * t), l = Math.hypot(...q);
    return q.map((v) => v / l);
  };
  var VS5 = `layout(location=0) in vec4 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in uvec4 aB;layout(location=4) in vec4 aW;uniform vec4 uR[${NB3}],uT[${NB3}];uniform vec3 uLo,uEx;uniform mat4 uVP;uniform vec4 uS;
vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
out vec3 vP,vN,vL;out vec4 vC;out float vF;flat out int vM;
void main(){vec3 p=uLo+aP.xyz*uEx,n=aN.xyz;vL=p;vM=int(aN.w*127.0+0.5);float sh=(float(gl_InstanceID)+uS.y)*uS.x,len=aP.w*0.08;vF=len>0.0025?sh:-sh;vec3 P=vec3(0.0),N=vec3(0.0);for(int i=0;i<4;i++){float w=aW[i];if(w<=0.0)continue;int b=int(aB[i]);P+=w*(qr(uR[b],p)+uT[b].xyz);N+=w*qr(uR[b],n);}N=normalize(N);P+=N*len*sh*0.85+vec3(0.0,-0.75,0.0)*len*sh*sh;P*=uS.z;P+=vec3(uT[0].w,uT[1].w,uT[2].w);vP=P;vN=N;vC=aC;gl_Position=uVP*vec4(P,1.0);}`;
  var FS4 = (sh2) => COMMON + LIGHTING + `in vec3 vP,vN,vL;in vec4 vC;in float vF;flat in int vM;out vec4 o;
const vec3 RED=${col(0.47, 0.15, 25)},TEAL=${col(0.5, 0.08, 200)},SAF=${col(0.8, 0.13, 78)},CRM=${col(0.88, 0.04, 82)},IND=${col(0.36, 0.09, 285)};
// 鞍敷きの織り模様：こぶから下へ、帯・ひし形・縁取り
vec3 rug(vec3 p,vec3 c){float s=abs(p.x)>0.02?length(vec2(abs(p.x),p.y-1.45)):0.0,e=1.215+0.13*pow(abs(p.z-0.02)/0.50,2.0),h=p.y-e,b=0.5+0.06*smoothstep(1.9,1.3,p.y)*-1.0-abs(p.z-0.02),m=min(h,b);if(m<0.045)return c;vec3 k=RED;float w=fwidth(m)*0.7;
 k=mix(k,CRM,smoothstep(0.052-w,0.052,m)*smoothstep(0.060+w,0.060,m));k=mix(k,IND,smoothstep(0.060,0.060+w,m)*smoothstep(0.110+w,0.110,m));float u=(h<b?p.z:p.y)*17.0,tr=abs(fract(u)-0.5)*0.05;k=mix(k,SAF,smoothstep(0.072-w,0.072,m-tr*0.5)*smoothstep(0.086+w,0.086,m-tr*0.5));k=mix(k,CRM,smoothstep(0.110-w,0.110,m)*smoothstep(0.117+w,0.117,m));
 if(m>0.125){vec2 g=vec2(p.z*6.2,(p.y+abs(p.x)*0.6)*6.2),f=abs(fract(g)-0.5);float d=f.x+f.y,q=fwidth(g.x)+0.01;k=mix(k,TEAL,smoothstep(0.40+q,0.40,d));k=mix(k,SAF,smoothstep(0.27+q,0.27,d));k=mix(k,RED*0.8,smoothstep(0.19+q,0.19,d));k=mix(k,CRM,smoothstep(0.07+q,0.07,d));}return k;}
void main(){vec3 N=normalize(vN),V=normalize(eye.xyz-vP);if(!gl_FrontFacing&&vM>0)N=-N;float h=max(vF,0.0);
${sh2 ? ` vec3 g=vL*vec3(300.0,210.0,300.0),i=floor(g);vec4 r=hash4(uint(int(i.x)+4096)*7919u^uint(int(i.y)+4096)*104729u^uint(int(i.z)+4096)*1299709u);vec3 f=fract(g)-0.2-0.6*r.xyz;if(vF<=0.0||r.w<h*0.90||dot(f,f)>0.32*(1.0-h*h*0.7))discard;` : ""}
 vec4 n1=tnm(vL.xz*7.0+vL.y*5.0),n2=tnm(vec2(vL.x*36.0+vL.z*31.0,vL.y*9.0));vec3 c=vC.rgb*vC.rgb;float ao=vC.a,sp=0.0;
 if(vM==0){c*=0.80+0.30*n2.y+0.14*n1.x;c*=mix(0.66,1.10,sat(h+${sh2 ? "0.10" : "0.62"}));}
 else if(vM==1){c=rug(vL,c);c*=0.80+0.34*tnm(vec2(vL.z*60.0,vL.y*60.0+vL.x*40.0)).x;}
 else if(vM==5){sp=0.6;c*=0.9;}
 else c*=0.82+0.30*tnm(vL.zy*24.0+vL.x*13.0).y;
 vec3 L=KD.xyz;float nl=dot(N,L),sd=shadowAt(vP,N),nv=sat(dot(N,V)),wr=vM==0?0.25:0.08;float df=sat((nl+wr)/(1.0+wr));vec3 r2=c*(KC.rgb*df*sd+ambient(N,ao)+dynLight(vP,N)+LAMPC*lampAt(vP.xz)*0.06);if(vM==0)r2+=c*(KC.rgb*sd*0.30*sat(nl+0.4)+AU.rgb*0.32)*pow(1.0-nv,3.0)*0.8;if(sp>0.0){vec3 H=normalize(L+V),R=reflect(-V,N);r2+=c*(KC.rgb*sd*ggx(sat(dot(N,H)),0.3)*0.12+skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*0.5);}o=vec4(fin(r2,vP),0.0);}`;
  var VE2 = COMMON + `layout(location=0) in vec3 aV;uniform vec4 uE[2];uniform vec4 uQ;uniform float uK;out vec3 vP,vN,vL;void main(){vec4 e=uE[gl_InstanceID];float s=gl_InstanceID==0?1.0:-1.0;vec3 l=vec3(aV.z*s,aV.y*uK,-aV.x*s);vL=vec3(l.z,l.y,aV.z);vec3 v=l*e.w,t=2.0*cross(uQ.xyz,v);v=v+uQ.w*t+cross(uQ.xyz,t);vN=normalize(v);vP=e.xyz+v;gl_Position=VP*vec4(vP,1.0);}`;
  var FE2 = COMMON + LIGHTING + `in vec3 vP,vN,vL;out vec4 o;const vec3 IR=${col(0.3, 0.06, 50)},PU=${col(0.14, 0.024, 45)};void main(){vec3 N=normalize(vN),V=normalize(eye.xyz-vP);float r0=length(vL.xy*vec2(0.72,1.0));vec3 c=mix(PU,IR,smoothstep(0.52,0.72,r0)*smoothstep(0.3,-0.5,vL.y));c=mix(c,PU*0.8,smoothstep(0.78,0.92,r0));vec3 r=c*(ambient(N,1.0)+KC.rgb*0.45);vec3 R=reflect(-V,N);r+=skyCol(vec3(R.x,abs(R.y)+0.02,R.z))*(0.022+0.12*pow(1.0-sat(dot(N,V)),4.0));vec3 H=normalize(normalize(vec3(0.3,0.9,0.35)+V*0.6)+V);r+=(KC.rgb*0.5+AU.rgb)*(pow(sat(dot(N,H)),160.0)*2.6+pow(sat(dot(N,normalize(H+vec3(-0.25,-0.55,0.1)))),60.0)*0.10);o=vec4(fin(r,vP),0.0);}`;
  var CS = 0.82;
  var DROP = 0.93;
  var Camel = class {
    constructor(tx, P2) {
      const m = this.m = P2.meta;
      this.tx = tx;
      this.p0 = new Program("camel", COMMON + VS5, FS4(false));
      this.p1 = new Program("camelFur", COMMON + VS5, FS4(true));
      this.pd = new Program("camelSh", COMMON + VS5, "out vec4 o;void main(){o=vec4(1.0);}");
      this.pe = new Program("camelEye", VE2, FE2);
      const b = buf(view(P2, m.v));
      this.va = vao([{ loc: 0, buf: b, size: 4, type: gl.UNSIGNED_SHORT, norm: true, stride: 24 }, { loc: 1, buf: b, size: 4, type: gl.BYTE, norm: true, stride: 24, off: 8 }, { loc: 2, buf: b, size: 4, type: gl.UNSIGNED_BYTE, norm: true, stride: 24, off: 12 }, { loc: 3, buf: b, size: 4, type: gl.UNSIGNED_BYTE, int: true, stride: 24, off: 16 }, { loc: 4, buf: b, size: 4, type: gl.UNSIGNED_BYTE, norm: true, stride: 24, off: 20 }], buf(new Uint16Array(view(P2, m.i)), gl.ELEMENT_ARRAY_BUFFER));
      this.ni = m.ni;
      this.nf = m.nf;
      const v = [], I = [];
      for (let j = 0; j <= 10; j++) for (let i = 0; i <= 18; i++) {
        const a = i / 18 * TAU, t = j / 10 * 2;
        v.push(Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t));
      }
      for (let j = 0; j < 10; j++) for (let i = 0; i < 18; i++) {
        const a = j * 19 + i;
        I.push(a, a + 19, a + 1, a + 1, a + 19, a + 20);
      }
      this.ev = vao([{ loc: 0, buf: buf(new Float32Array(v)), size: 3 }], buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER));
      this.en = I.length;
      this.B = Object.fromEntries(m.bones.map((n, i) => [n, i]));
      this.rest = m.rest;
      this.par = m.parent;
      this.off = m.rest.map((r2, i) => m.parent[i] < 0 ? r2 : V.sub(r2, m.rest[m.parent[i]]));
      this.R = m.bones.map(() => Q.id());
      this.T = m.rest.map((r2) => r2.slice());
      this.uR = new Float32Array(NB3 * 4);
      this.uT = new Float32Array(NB3 * 4);
      this.uE = new Float32Array(8);
      const B = this.B, r = m.rest, len = (a, b2) => V.len(V.sub(r[b2], r[a])), dir2 = (a, b2) => V.norm(V.sub(r[b2], r[a]));
      this.F = [];
      for (const [s, g, k] of [["L", 1, 0], ["R", -1, 0.5]]) {
        const f = [1, 2, 3].map((i) => B["f" + i + s]), h = [1, 2, 3, 4].map((i) => B["h" + i + s]);
        this.F.push({ f: 1, g, b: f, ph: k + 0.12, l1: len(f[0], f[1]), l2: len(f[1], f[2]), d1: dir2(f[0], f[1]), d2: dir2(f[1], f[2]), e: r[f[2]] }, { f: 0, g, b: h, ph: k, l1: len(h[0], h[1]), l2: len(h[1], h[2]), d1: dir2(h[0], h[1]), d2: dir2(h[1], h[2]), e: r[h[3]], w: V.sub(r[h[2]], r[h[3]]), d3: dir2(h[2], h[3]) });
      }
      for (const l of this.F) l.y = 0;
      this.nk = ["n1", "n2", "n3", "n4"].map((n) => B[n]);
      this.a = [0, 0, 0, 0];
      this.hp = 0;
      this.p = [0, 0, 0];
      this.yaw = 0;
      this.v = 0;
      this.om = 0;
      this.ph = 0;
      this.t = Math.random() * 9;
      this.k = 1;
      this.kT = 1;
      this.pitch = 0;
      this.roll = 0;
      this.look = [0, 0];
      this.lookT = null;
      this.lip = null;
      this.lk = 0;
      this.chew = 1;
      this.chT = 4;
      this.jaw = 0;
      this.ear = [0, 0];
      this.et = 1;
      this.bt = 2;
      this.blink = 0;
      this.steps = [];
      this.nod = 0;
      this.side = 0;
      this.dip = 0;
      this.need = 0;
    }
    place(x, z, yaw, k = 1) {
      this.p = [x, W.S(x, z), z];
      this.yaw = yaw;
      this.v = this.om = 0;
      this.k = this.kT = k;
      this.pose(1);
    }
    get up() {
      return this.k < 0.02;
    }
    get down() {
      return this.k > 0.98;
    }
    // want：{yaw, v}。立っている時だけ歩く。すわる・立つは 2.4 秒ほど
    move(dt, want) {
      this.t += dt;
      const K3 = (r) => 1 - Math.exp(-dt * r);
      if (this.kT > 0.5) want = { yaw: null, v: 0 };
      const go = this.kT > 0.5 && (this.v > 0.06 || Math.abs(this.om) > 0.1) ? 0 : 1;
      if (go) this.k = clamp(this.k + clamp(this.kT - this.k, -dt / 2.5, dt / 2.3), 0, 1);
      const free = this.k < 0.03, e = want.yaw == null || !free ? 0 : wrap3(want.yaw - this.yaw), tv = free ? want.v * (1 - 0.88 * sstep(0.35, 1.3, Math.abs(e))) : 0;
      this.v += clamp(tv - this.v, -dt * 2.6, dt * 1.5);
      if (this.v < 2e-3) this.v = 0;
      const w = Math.abs(e) < 0.02 ? 0 : clamp(e * 2.6, -1.25, 1.25);
      this.om += clamp(w - this.om, -dt * 3.2, dt * 3.2);
      this.yaw = wrap3(this.yaw + this.om * dt);
      const s = Math.sin(this.yaw), c2 = Math.cos(this.yaw);
      this.p[0] += s * this.v * dt;
      this.p[2] += c2 * this.v * dt;
      const f = 0.42 * CS, hF = W.S(this.p[0] + s * f, this.p[2] + c2 * f), hB = W.S(this.p[0] - s * f * 1.2, this.p[2] - c2 * f * 1.2), y = (hF + hB) / 2;
      this.p[1] += (y - this.p[1]) * K3(9);
      if (Math.abs(this.p[1] - y) > 0.5) this.p[1] = y;
      this.pitch += (clamp(Math.atan2(hB - hF, 2.2 * f), -0.4, 0.4) - this.pitch) * K3(5);
      this.lk += clamp((this.lip ? 1 : 0) - this.lk, -dt / 0.9, dt / 1.1);
      this.et -= dt;
      if (this.et < 0) {
        this.et = 0.9 + Math.random() * 3.5;
        this.ear[Math.random() < 0.5 ? 0 : 1] = 1;
      }
      this.ear[0] *= Math.exp(-dt * 6);
      this.ear[1] *= Math.exp(-dt * 6);
      this.bt -= dt;
      if (this.bt < 0) this.bt = 2 + Math.random() * 4;
      this.blink = this.bt < 0.26 ? Math.sin(this.bt / 0.26 * Math.PI) : 0;
      this.chT -= dt;
      if (this.chT < 0) {
        this.chew = this.chew ? 0 : 1;
        this.chT = this.chew ? 5 + Math.random() * 7 : 1.5 + Math.random() * 3;
      }
      this.nod = Math.max(0, this.nod - dt * 0.7);
      this.pose(dt);
    }
    // 体の点（立ち姿の座標）を世界へ
    at(l, b = "chest") {
      const i = this.B[b], w = V.add(this.T[i], Q.rot(this.R[i], V.sub(l, this.rest[i]))), q = Q.rot(qy3(this.yaw), w);
      return [q[0] * CS + this.p[0], q[1] * CS + this.p[1], q[2] * CS + this.p[2]];
    }
    local(w) {
      return V.mul(Q.rot(qy3(-this.yaw), V.sub(w, this.p)), 1 / CS);
    }
    get lips() {
      return this.at(this.m.lip, "head");
    }
    pose(dt) {
      const B = this.B, R3 = this.R, T = this.T, r = this.rest, t = this.t, K3 = (q) => 1 - Math.exp(-dt * q), v = this.v / CS, tr = Math.abs(this.om) * 0.55, sp = Math.max(v, tr), mv = sstep(0.04, 0.45, sp) * (1 - this.k), cad = 0.62 + 0.26 * Math.pow(sp, 0.85), duty = 0.63;
      this.steps.length = 0;
      const p0 = this.ph;
      this.ph = (this.ph + dt * cad * mv) % 1;
      const ph = this.ph * TAU, k = this.k, sF = sstep(0, 0.8, k), sH = sstep(0.2, 1, k);
      const L0 = this.lip ? 1 : 0, br = 4e-3 * Math.sin(t * 1.35), bob = mv * 0.016 * Math.cos(2 * ph + 0.7), yH = 1.42 - DROP * sH + bob + br, yF = 1.42 - DROP * sF + bob * 0.8 + br - (this.dip += (clamp(L0 * (this.need || 0) + this.dip * L0, 0, 0.3 * (1 - k)) - this.dip) * K3(3)), pt = Math.atan2(yH - yF, 0.92) + this.pitch * 0.72 + mv * 0.012 * Math.sin(2 * ph), sway = mv * 0.05 * Math.sin(ph + 0.4), rl = mv * 0.04 * Math.sin(ph + 0.1) - clamp(this.om, -1, 1) * 0.05 * sstep(0.4, 1.6, v);
      R3[0] = mul3(qx3(pt), qz3(rl));
      const c0 = [sway * 0.5, (yH * 0.42 + yF * 0.5) / 0.92 - 0.012 * Math.abs(this.pitch), 0];
      T[0] = V.add(c0, Q.rot(R3[0], [0, 0, -0.46]));
      const fk = (b, q) => {
        const p = this.par[b];
        R3[b] = mul3(R3[p], q);
        T[b] = V.add(T[p], Q.rot(R3[p], this.off[b]));
      };
      const tw = clamp(this.om, -1.2, 1.2) * 0.055 + mv * 0.03 * Math.sin(ph);
      fk(1, qy3(tw));
      fk(2, qy3(tw));
      let lk = [0, 0];
      if (this.lookT) {
        const l = this.local(this.lookT);
        lk = [clamp(Math.atan2(l[0], l[2] - 0.9), -0.95, 0.95), clamp(Math.atan2(l[1] - 2 + DROP * k, Math.hypot(l[0], l[2] - 0.9)), -0.55, 0.35)];
      }
      this.look[0] += (lk[0] - this.look[0]) * K3(2.2);
      this.look[1] += (lk[1] - this.look[1]) * K3(2.2);
      const L = this.lk * this.lk * (3 - 2 * this.lk), bn = this.nod * Math.sin(this.nod * 9) * 0.1, sw = 0.03 * Math.sin(t * 0.55) + mv * 0.055 * Math.sin(2 * ph - 0.5) + bn, base = [sw + 0.1 * k - this.pitch * 0.5, sw * 0.6 + 0.02 * Math.sin(t * 0.7 + 1), 0.1 * mv, 0.03 * mv];
      let yw = this.look[0] * 0.75, hp = 0.05 - this.look[1] * 0.8 + mv * 0.03 * Math.sin(2 * ph + 1) + 0.5 * bn;
      const A = base.slice();
      if (L > 0) {
        const g = this.lip ? this.gl = this.local(this.lip) : this.gl;
        if (g) {
          const o = V.add(T[2], Q.rot(R3[2], this.off[this.nk[0]])), ly = Math.atan2(g[0] - o[0], g[2] - o[2]), D5 = Math.hypot(g[0] - o[0], g[2] - o[2]);
          hp = lerp(hp, this.lipA ?? 0.55, L);
          const lo = V.sub(this.m.lip, r[7]), ch = Math.cos(hp), sh2 = Math.sin(hp), tz = D5 - (lo[2] * ch + lo[1] * sh2), ty = g[1] - (lo[1] * ch - lo[2] * sh2);
          this.need = Math.hypot(tz, ty - o[1]) - 1.13;
          this.solve(o, tz, ty, pt);
          for (let i = 0; i < 4; i++) A[i] = lerp(base[i], this.a[i], L);
          yw = lerp(yw, ly, L);
        }
      } else for (let i = 0; i < 4; i++) this.a[i] = base[i];
      for (let i = 0; i < 4; i++) fk(this.nk[i], mul3(i === 0 ? mul3(qx3(-pt), qy3(yw * 0.62)) : qy3(yw * 0.38 / 3), qx3(A[i] + (i === 0 ? 0 : 0))));
      T[7] = V.add(T[6], Q.rot(R3[6], this.off[7]));
      R3[7] = mul3(qy3(yw + this.look[0] * 0.25 * (1 - L)), mul3(qx3(hp), qz3(this.look[0] * -0.1 * (1 - L) + 0.035 * Math.sin(t * 0.43))));
      const cw = (this.chewT ?? this.chew) * (1 - mv * 0.6), cp = t * TAU * 1.15;
      this.jaw += (cw - this.jaw) * K3(4);
      fk(8, mul3(qy3(this.jaw * 0.1 * Math.sin(cp)), qx3(this.jaw * 0.075 * (1 - Math.cos(cp)) + (this.open || 0) * 0.3)));
      for (const [b, i, s] of [[9, 0, 1], [10, 1, -1]]) {
        const q = this.ear[i];
        fk(b, mul3(qz3(s * (0.06 * Math.sin(t * 1.1 + i) - 0.35 * q * Math.sin(t * 26))), qy3(s * 0.35 * q)));
      }
      const ta = B.t1;
      for (let i = 0; i < 3; i++) fk(ta + i, mul3(qx3(i ? 0.03 : -0.1 * mv - pt + k * 0.25), qz3((0.07 + 0.1 * mv) * Math.sin(t * 1.7 - i * 0.9) * (i + 0.6) + 0.5 * sstep(0.86, 0.99, Math.sin(t * 0.37)) * Math.sin(t * 7 - i * 0.7) * 0.5)));
      const st3 = v / cad * duty, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      for (const l of this.F) {
        const p = (this.ph + l.ph) % 1, q0 = (p0 + l.ph) % 1;
        let z = 0, y = 0, fp = 0, xo = 0;
        if (p < duty) z = st3 * (0.5 - p / duty);
        else {
          const u2 = (p - duty) / (1 - duty), e = u2 * u2 * (3 - 2 * u2);
          z = st3 * (-0.5 + e);
          y = Math.sin(Math.PI * Math.pow(u2, 0.8)) * (l.f ? 0.15 : 0.11) * sstep(0, 1.2, sp);
          fp = (l.f ? 0.95 : 0.75) * Math.sin(Math.PI * Math.pow(u2, 0.75)) * (1 - u2 * 0.5);
        }
        z *= mv;
        y *= mv;
        fp *= mv;
        if (q0 > duty && p < duty && mv > 0.3 && dt < 0.5) this.steps.push(l);
        const s = l.f ? sF : sH, tz = l.e[2] + z - this.om * l.g * 0.17 * (p < duty ? 0.5 - p / duty : 0) * mv;
        const wx = this.p[0] + (cy * l.e[0] + sy * tz) * CS, wz = this.p[2] + (-sy * l.e[0] + cy * tz) * CS, gy = (W.S(wx, wz) - this.p[1]) / CS;
        l.y += (clamp(gy, -0.35, 0.35) - l.y) * K3(p < duty && mv > 0.2 ? 20 : 12);
        l.w0 = [wx, wz];
        const b = l.b, pr = this.par[b[0]], h = V.add(T[pr], Q.rot(R3[pr], this.off[b[0]]));
        let A2, pole, qf;
        if (l.f) {
          const a0 = [l.e[0] + xo, l.e[1] + l.y + y, tz - 0.03 * fp], a1 = [l.g * 0.205, 0.08 + l.y, 0.36];
          A2 = V.lerp(a0, a1, s);
          A2[1] += 0.1 * Math.sin(Math.PI * s);
          pole = [l.g * 0.1 * s, 0.1 * (1 - s), 1];
          qf = qx3(lerp(fp, 2.55, sstep(0.05, 0.75, s)));
        } else {
          const e0 = [l.e[0], l.e[1] + l.y + y, tz], q3 = qx3(fp * 0.55 + this.pitch * 0.2), k0 = V.add(e0, Q.rot(q3, l.w)), k1 = [l.g * 0.3, 0.105 + l.y, -0.74];
          A2 = V.lerp(k0, k1, s);
          A2[1] += 0.05 * Math.sin(Math.PI * s);
          pole = [l.g * 0.35 * s, 0.15 + 0.45 * s, 1];
          l.q3 = nl(q3, qx3(-1.6), s);
          l.q4 = nl(qx3(fp), qx3(-0.12), s);
        }
        let d = V.sub(A2, h), n = V.len(d);
        const lm = clamp(n, Math.abs(l.l1 - l.l2) + 0.01, (l.l1 + l.l2) * 0.9985), u = V.mul(d, 1 / n), pl2 = V.norm(V.mad(pole, u, -V.dot(pole, u))), a = (l.l1 * l.l1 + lm * lm - l.l2 * l.l2) / (2 * lm), bb = Math.sqrt(Math.max(0, l.l1 * l.l1 - a * a)), kn = V.add(h, V.add(V.mul(u, a), V.mul(pl2, bb))), an = V.mad(h, u, lm);
        T[b[0]] = h;
        R3[b[0]] = Q.fromTo(l.d1, V.sub(kn, h));
        T[b[1]] = kn;
        R3[b[1]] = Q.fromTo(l.d2, V.sub(an, kn));
        T[b[2]] = an;
        if (l.f) R3[b[2]] = qf;
        else {
          R3[b[2]] = l.q3;
          T[b[3]] = V.add(an, Q.rot(l.q3, V.sub(r[b[3]], r[b[2]])));
          R3[b[3]] = l.q4;
        }
      }
      const Y = qy3(this.yaw);
      for (let i = 0; i < NB3; i++) {
        const q = mul3(Y, R3[i]), o = Q.rot(Y, V.sub(T[i], Q.rot(R3[i], r[i])));
        this.uR.set(q, i * 4);
        this.uT.set(o, i * 4);
      }
      this.uT[3] = this.p[0];
      this.uT[7] = this.p[1];
      this.uT[11] = this.p[2];
      this.eq = mul3(Y, R3[7]);
      for (let i = 0; i < 2; i++) {
        const e = this.at([(i ? -1 : 1) * this.m.eye[0], this.m.eye[1], this.m.eye[2]], "head");
        this.uE.set([...e, this.m.eyeR * CS], i * 4);
      }
    }
    // 首の4つの節で、頭の付け根を (tz, ty) へ。前の形から少しずつ近づける
    solve(o, tz, ty) {
      const a = this.a, r = this.rest, id = [3, 4, 5, 6, 7], lz = [], ly = [];
      for (let i = 0; i < 4; i++) {
        lz.push(r[id[i + 1]][2] - r[id[i]][2]);
        ly.push(r[id[i + 1]][1] - r[id[i]][1]);
      }
      for (let it = 0; it < 5; it++) {
        const P2 = [[0, o[1]]];
        let s = 0;
        for (let i = 0; i < 4; i++) {
          s += a[i];
          const c2 = Math.cos(s), n = Math.sin(s);
          P2.push([P2[i][0] + lz[i] * c2 + ly[i] * n, P2[i][1] + ly[i] * c2 - lz[i] * n]);
        }
        const E2 = P2[4], ex = tz - E2[0], ey = ty - E2[1];
        for (let i = 0; i < 4; i++) {
          const dx = E2[0] - P2[i][0], dy = E2[1] - P2[i][1], g = dy * ex - dx * ey;
          a[i] = clamp(a[i] + clamp(g * [0.55, 0.65, 0.7, 0.5][i], -0.12, 0.12) - a[i] * 4e-3, [-0.7, -0.6, -0.5, -0.6][i], [1.35, 0.9, 0.8, 0.8][i]);
        }
      }
    }
    set(L, vp, x, y) {
      gl.uniform4fv(L.uR, this.uR);
      gl.uniform4fv(L.uT, this.uT);
      gl.uniform3fv(L.uLo, this.m.lo);
      gl.uniform3fv(L.uEx, this.m.ex);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      gl.uniform4f(L.uS, x, y, CS, 0);
    }
    shadow(vp) {
      this.set(this.pd.use(this.tx), vp, 0.4, 1);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.va);
      gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
    }
    draw(cam, q = 1, fur = true) {
      const d = V.dist(cam.eye, [this.p[0], this.p[1] + 0.9, this.p[2]]);
      if (!cam.sphere(this.p[0], this.p[1] + 0.9, this.p[2], 1.9)) return 0;
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.va);
      this.set(this.p0.use(this.tx), cam.VP, 0, 0);
      gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
      let t = this.ni / 3;
      const n = fur ? Math.round(clamp((d < 3 ? 12 : d < 6 ? 8 : d < 13 ? 5 : 0) * Math.min(1, 0.4 + q), 0, 12)) : 0;
      if (n) {
        this.set(this.p1.use(this.tx), cam.VP, 1 / n, 1);
        gl.drawElementsInstanced(gl.TRIANGLES, this.nf, gl.UNSIGNED_SHORT, 0, n);
        t += n * this.nf / 3;
      }
      if (d < 40) {
        const L = this.pe.use(this.tx);
        gl.uniform4fv(L.uE, this.uE);
        gl.uniform4fv(L.uQ, this.eq);
        gl.uniform1f(L.uK, 1 - this.blink * 0.94);
        gl.bindVertexArray(this.ev);
        gl.drawElementsInstanced(gl.TRIANGLES, this.en, gl.UNSIGNED_SHORT, 0, 2);
      }
      return t;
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
      this.app.cam.slow = 0;
      const c2 = this.app.cam, k = 2.7 / (Math.min(this.cv.clientWidth, this.cv.clientHeight) || 800);
      if (c2.cine && c2.ck > 0.02) {
        c2.cine.yaw -= dx * k * c2.ck;
        c2.cine.pitch = clamp(c2.cine.pitch + dy * k * 0.8 * c2.ck, minPitch(c2.cine.dist), 1.3);
      }
      c2.tyaw -= dx * k;
      c2.tpitch = clamp(c2.tpitch + dy * k * 0.8, minPitch(c2.tdist), 1.35);
    }
    zoom(f) {
      const c2 = this.app.cam;
      c2.slow = 0;
      if (c2.cine && c2.ck > 0.02) c2.cine.dist = clamp(c2.cine.dist * f, 3, MAX_D);
      c2.tdist = clamp(c2.tdist * f, MIN_D, MAX_D);
    }
    pan(dx, dy) {
      const a = this.app, c2 = a.cam, k = 2 * Math.tan(c2.fy / 2) * Math.max(2, c2.d) / (this.cv.clientHeight || 800), s = Math.sin(c2.yaw), o = Math.cos(c2.yaw), fz = dy * k * 1.25, fx = -dx * k;
      c2.pan[0] += fx * o - fz * s;
      c2.pan[1] += -fx * s - fz * o;
      const p = a.pos, x = p[0] + c2.pan[0], z = p[2] + c2.pan[1], r = Math.hypot(x, z), R3 = 85;
      if (r > R3) {
        c2.pan[0] = x * R3 / r - p[0];
        c2.pan[1] = z * R3 / r - p[2];
      }
      a.panT = a.time;
    }
  };

  // src/matlist.json
  var matlist_default = ["adobe", "adobe_dark", "adobe_pale", "plaster", "plaster_rose", "plaster_sky", "plaster_lilac", "plaster_saffron", "tile_turq", "tile_blue", "tile_rose", "gold", "copper", "iron", "wood", "wood_dark", "wood_pale", "palm_trunk", "palm_leaf", "palm_dry", "leaf_green", "leaf_silver", "reed", "grass_dry", "dates", "flower_pink", "flower_white", "flower_violet", "cloth_red", "cloth_saffron", "cloth_teal", "cloth_violet", "cloth_cream", "silk_gold", "cloth_rose", "cloth_stripe", "cloth_stripe_teal", "cloth_black", "carpet", "rope", "terracotta", "glaze_blue", "glaze_old", "gold_old", "ceramic_blue", "ceramic_cream", "rock", "rock_red", "rock_pale", "salt", "skin_a", "skin_b", "skin_c", "camel", "fur_dark", "fur_white", "hair_dark", "sand_pile", "pool", "shade", "glass_warm", "glass_rose", "glass_teal", "lamp_glow", "flame", "star_glow"];

  // src/objs.js
  var D2R = Math.PI / 180;
  var MI = Object.fromEntries(matlist_default.map((m, i) => [m, i]));
  var has = (k, ...w) => w.some((q) => k.includes(q));
  function motionOf(t, k, s) {
    const big = Math.max(s[0], s[2]), h = s[1];
    if (t === "character") return has(k, "camel", "donkey") ? [7, 0.035, 0.45] : has(k, "sheep", "lamb", "dog", "fennec") && !has(k, "lambboy") ? [6, 0.16, 0] : has(k, "cat") ? [6, 0.1, 0] : has(k, "heron", "duck") ? [6, 0.22, 0] : has(k, "climber") ? [7, 0.05, 0.7] : [5, has(k, "sit", "grandma", "elder") ? 0.3 : 0.42, has(k, "sit", "grandma") ? 0.22 : 0.52];
    if (t === "tree") return [4, has(k, "palm") ? 0.42 : 0.7, 0];
    if (t === "scatter") {
      if (has(k, "grass", "reed", "bush", "tuft", "crop", "sprout", "shrub", "string", "flower", "rose", "weed", "frond")) return [4, 1.1, 0];
      if (has(k, "dove", "bird")) return [6, 0.4, 0];
      if (has(k, "w_", "paving", "pave", "ripple", "rug", "spill", "wall", "drift", "ash", "water", "step_", "field", "path", "road") || big > 2.6) return has(k, "rock", "crag", "frame", "wall") && h > 0.8 ? [9, 1, 0] : [0, 0, 0];
      return [6, 0.09, 0];
    }
    if (t === "lamp") return has(k, "hang") ? [8, 0.8, 0] : has(k, "post", "lamppost", "lamp_post", "tower", "light") || h > 2 ? [4, 0.9, 0] : [7, 0.1, 1.3];
    if (t === "prop") {
      if (has(k, "boat")) return [7, 0.075, 0.42];
      if (has(k, "cart", "saddle", "cargo", "tripod", "loom", "rack", "net", "shaduf", "scaffold")) return [7, 0.03, 0.9];
      if (has(k, "laundry", "flag", "shade", "awn")) return [7, 0.05, 0.6];
      if (has(k, "rug", "garden")) return [0, 0, 0];
      if (has(k, "pier", "scaffold", "noria", "col_base", "dry_basin")) return [9, 1, 0];
      if (has(k, "planter", "plant")) return [4, 1, 0];
      if (has(k, "pot", "jar", "jars", "amphora")) return [7, 0.13, 1.4];
      return big > 2.4 || h > 2.2 ? [7, 0.02, 1.1] : [6, 0.12, 0];
    }
    return t === "water" ? [0, 0, 0] : [9, 1, 0];
  }
  var Objs = class {
    constructor(P2) {
      const m = P2.meta, v = (k) => view(P2, m[k]);
      this.n = m.n;
      this.types = m.types;
      this.kinds = m.kinds;
      this.pos = v("pos");
      this.size = v("size");
      this.yaw = v("yaw");
      this.par = v("par");
      this.kind = v("kind");
      this.ty = v("ty");
      this.vis = v("vis");
      this.lamps = v("lamps");
      this.sub = m.sub;
      this.mv = new Map(m.mv.map((q) => [q[0], q]));
      const n = this.n;
      this.kids = /* @__PURE__ */ new Map();
      for (let i = 0; i < n; i++) if (this.par[i]) {
        const p = this.par[i] - 1;
        if (!this.kids.has(p)) this.kids.set(p, []);
        this.kids.get(p).push(i);
      }
      const S2 = this.S = new Float32Array(256 * 512 * 4), D5 = this.D = new Float32Array(256 * 128 * 4), B = 256 * 128 * 4;
      this.mk = new Uint8Array(n);
      this.proxies = /* @__PURE__ */ new Map();
      for (let i = 0; i < n; i++) {
        const o = i * 4, a = i * 3, t = m.types[this.ty[i]], k = m.kinds[this.kind[i]], s = [this.size[a], this.size[a + 1], this.size[a + 2]], q = this.mv.get(i), part = this.par[i] > 0, y = this.yaw[i] * D2R, r = hash2(i, 3);
        let M = part ? [0, 0, 0] : motionOf(t, k, s), piv = [this.pos[a], this.pos[a + 1], this.pos[a + 2]], ax = [Math.cos(y), 0, -Math.sin(y)], amt = M[1];
        if (q) {
          const kd = q[1];
          M = [{ door: 1, hinge: 1, lever: 1, slide: 2, lift: 2 }[kd] || 3, 0, 0];
          piv = [q[2], q[3], q[4]];
          ax = [q[5], q[6], q[7]];
          amt = q[8];
        }
        if (M[0] === 8) piv[1] += s[1];
        if (M[0] === 4 || M[0] === 6) {
          const u = r * 6.283;
          ax = [Math.cos(u), 0, Math.sin(u)];
        }
        S2.set([...piv, M[0]], o);
        S2.set([...ax, amt], B + o);
        S2.set([s[1], this.par[i], r, M[2]], 2 * B + o);
        this.mk[i] = M[0];
        D5.set([-99, 0, 0, 0], o);
      }
      this.alias = /* @__PURE__ */ new Map();
      this.boxes = 0;
      for (let i = 0; i < n; i++) {
        if (this.vis[i]) continue;
        const t = m.types[this.ty[i]], p = this.par[i] - 1, a = i * 3, b = p * 3, near = Math.max(Math.abs(this.pos[b]), Math.abs(this.pos[b + 2])) < 122;
        if (near || t === "character" || t === "water") {
          this.alias.set(i, p);
          continue;
        }
        const x = this.pos[b], z = this.pos[b + 2], rr = Math.hypot(x, z), key = (rr < 320 ? 0 : rr < 900 ? 1 : rr < 2800 ? 2 : 3) * 24 + Math.floor((Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1 * 24);
        if (!this.proxies.has(key)) this.proxies.set(key, []);
        const f = 0.16 + rr * 2e-4;
        this.proxies.get(key).push({ g: i, p: [this.pos[a], this.pos[a + 1], this.pos[a + 2]], s: [Math.max(0.5, this.size[a]), Math.max(0.6, this.size[a + 1]), this.size[a + 2] + f * 2], y: this.yaw[i] * D2R, m: MI[t === "window" ? "glass_warm" : t === "lamp" ? "lamp_glow" : t === "door" ? "wood_dark" : t === "tower" ? "adobe" : "wood"] });
        this.boxes++;
      }
      this.dirty = [0, 128];
    }
    // 色合いは配置ごと。部品は親と同じ
    tints(inst) {
      const B = 3 * 256 * 128 * 4;
      for (let i = 0; i < this.n; i++) this.S.set([1, 1, 1, 0], B + i * 4);
      for (const I of inst) for (let i = 0; i < I.length; i += 16) this.S.set([I[i + 12], I[i + 13], I[i + 14], 0], B + I[i + 3] * 4);
      for (let i = 0; i < this.n; i++) if (this.par[i]) {
        const p = (this.par[i] - 1) * 4;
        this.S.set(this.S.subarray(B + p, B + p + 4), B + i * 4);
      }
    }
    gpu(tx) {
      tx.gS = this.tS = tex2D({ w: 256, h: 512, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: this.S, min: gl.NEAREST, mag: gl.NEAREST });
      tx.gD = this.tD = tex2D({ w: 256, h: 128, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: this.D, min: gl.NEAREST, mag: gl.NEAREST });
      this.dirty = [999, -1];
    }
    // 物を別の場所へ（舟）。触る判定・人の向き・揺れの軸も、いっしょに動く
    move(i, p, yaw) {
      const B = 256 * 128 * 4, o = i * 4;
      this.pos[i * 3] = p[0];
      this.pos[i * 3 + 1] = p[1];
      this.pos[i * 3 + 2] = p[2];
      this.yaw[i] = yaw / D2R;
      this.S[o] = p[0];
      this.S[o + 1] = p[1];
      this.S[o + 2] = p[2];
      this.S[B + o] = Math.cos(yaw);
      this.S[B + o + 2] = -Math.sin(yaw);
      (this.sr = this.sr || /* @__PURE__ */ new Set()).add(i >> 8);
    }
    touch(i) {
      const r = i >> 8;
      if (r < this.dirty[0]) this.dirty[0] = r;
      if (r > this.dirty[1]) this.dirty[1] = r;
    }
    set(i, t0, amp) {
      this.D[i * 4] = t0;
      this.D[i * 4 + 1] = amp;
      this.touch(i);
    }
    open(i, v) {
      this.D[i * 4 + 2] = v;
      this.touch(i);
    }
    light(i, v) {
      this.D[i * 4 + 3] = v;
      this.touch(i);
    }
    flush() {
      if (this.sr && this.sr.size) {
        gl.bindTexture(gl.TEXTURE_2D, this.tS.t);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        for (const r of this.sr) for (const b2 of [0, 128]) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r + b2, 256, 1, gl.RGBA, gl.FLOAT, this.S, (r + b2) * 1024);
        this.sr.clear();
      }
      const [a, b] = this.dirty;
      if (b < a) return;
      gl.bindTexture(gl.TEXTURE_2D, this.tD.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, 256, b - a + 1, gl.RGBA, gl.FLOAT, this.D, a * 1024);
      this.dirty = [999, -1];
    }
    type(i) {
      return this.types[this.ty[i]];
    }
    name(i) {
      return this.kinds[this.kind[i]];
    }
    at(i) {
      return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]];
    }
    dim(i) {
      return [this.size[i * 3], this.size[i * 3 + 1], this.size[i * 3 + 2]];
    }
    root(i) {
      while (this.par[i]) i = this.par[i] - 1;
      return i;
    }
  };

  // src/mats.js
  var c = (l, k, h) => [l, k, h];
  var G = [0.86, 0.035, 80];
  var D4 = { a: [0.7, 0.05, 60], b: null, u: null, p: 0, k: 1, ax: 0, r: 0.8, m: 0, d: 0, s: 0, t: 0, sh: 0, bp: 0, bs: 30, e: 0, v: 0.1, sc: 0.8, co: 0, soft: 0, ch: 0.56 };
  var pl = (a) => ({ a, r: 0.82, bp: 0.25, bs: 20, v: 0.12, sc: 0.5, d: 0.22, s: 0.22 });
  var ad = (a, r, v, d, s) => ({ a, r, p: 9, bp: 0.75, bs: 26, v, sc: 0.5, d, s });
  var tl = (a, b) => ({ a, b, u: G, p: 1, k: 5, r: 0.22, bp: 0.05, co: 0.6, d: 0.12 });
  var wd = (a, b, r, d) => ({ a, b, p: 3, r, bp: 0.22, v: 0.14, d });
  var lf = (a, t, o = {}) => ({ a, r: 0.55, v: 0.22, sc: 1.6, t, soft: 1, ...o });
  var cl = (a, t, o = {}) => ({ a, r: 0.8, t, sh: 0.3, soft: 2, bp: 0.14, bs: 60, ...o });
  var st2 = (a, b, k, ax, o = {}) => cl(a, 0.32, { b, p: 2, k, ax, r: 0.82, v: 0.08, ...o });
  var sk = (a) => ({ a, r: 0.55, v: 0.06 });
  var fu = (a, v) => ({ a, r: 0.92, bp: 0.35, bs: 34, v, sc: 2, sh: 0.4 });
  var LIB = {
    adobe: ad(c(0.735, 0.072, 66), 0.92, 0.15, 0.35, 0.28),
    adobe_dark: ad(c(0.62, 0.074, 56), 0.93, 0.17, 0.4, 0.3),
    adobe_pale: ad(c(0.82, 0.052, 76), 0.9, 0.13, 0.25, 0.25),
    plaster: pl(c(0.885, 0.034, 78)),
    plaster_rose: pl(c(0.8, 0.07, 28)),
    plaster_sky: pl(c(0.8, 0.05, 225)),
    plaster_lilac: pl(c(0.79, 0.055, 310)),
    plaster_saffron: pl(c(0.82, 0.095, 78)),
    tile_turq: tl(c(0.7, 0.105, 195), c(0.6, 0.11, 215)),
    tile_blue: tl(c(0.52, 0.125, 262), c(0.62, 0.11, 240)),
    tile_rose: tl(c(0.74, 0.1, 12), c(0.82, 0.07, 45)),
    gold: { a: c(0.8, 0.115, 82), r: 0.27, m: 1, v: 0.08 },
    copper: { a: c(0.68, 0.065, 175), r: 0.55, m: 0.3, bp: 0.15, v: 0.18 },
    iron: { a: c(0.36, 0.018, 50), r: 0.55, m: 0.7, v: 0.15 },
    wood: wd(c(0.5, 0.065, 55), c(0.62, 0.07, 62), 0.72, 0.15),
    wood_dark: wd(c(0.36, 0.05, 48), c(0.46, 0.06, 52), 0.66, 0.12),
    wood_pale: wd(c(0.7, 0.06, 72), c(0.78, 0.05, 78), 0.76, 0.15),
    palm_trunk: { a: c(0.5, 0.05, 58), r: 0.9, bp: 1, bs: 9, v: 0.28, sc: 4 },
    palm_leaf: lf(c(0.56, 0.098, 128), 0.38, { r: 0.5 }),
    palm_dry: lf(c(0.66, 0.072, 72), 0.28, { r: 0.75 }),
    leaf_green: lf(c(0.54, 0.105, 135), 0.35, { v: 0.25, sc: 3 }),
    leaf_silver: lf(c(0.68, 0.045, 140), 0.3, { sc: 3 }),
    reed: lf(c(0.62, 0.085, 112), 0.35, { sc: 2.5 }),
    grass_dry: lf(c(0.72, 0.075, 82), 0.3, { r: 0.75, sc: 2.5 }),
    dates: { a: c(0.52, 0.11, 48), r: 0.35, v: 0.2, co: 0.3 },
    flower_pink: lf(c(0.74, 0.14, 0), 0.35, { v: 0.12 }),
    flower_white: lf(c(0.93, 0.022, 85), 0.35, { v: 0.08 }),
    flower_violet: lf(c(0.64, 0.14, 305), 0.35, { v: 0.12 }),
    cloth_red: cl(c(0.56, 0.165, 24), 0.3),
    cloth_saffron: cl(c(0.78, 0.14, 72), 0.34),
    cloth_teal: cl(c(0.6, 0.095, 200), 0.3),
    cloth_violet: cl(c(0.55, 0.12, 308), 0.3),
    cloth_cream: cl(c(0.89, 0.02, 115), 0.34, { v: 0.08 }),
    silk_gold: cl(c(0.79, 0.135, 78), 0.38, { r: 0.42, v: 0.06, sh: 0.5 }),
    cloth_rose: cl(c(0.76, 0.105, 5), 0.34),
    cloth_stripe: st2(c(0.9, 0.032, 82), c(0.6, 0.14, 30), 1.6, 0),
    cloth_stripe_teal: st2(c(0.9, 0.032, 82), c(0.6, 0.095, 205), 1.6, 0),
    cloth_black: st2(c(0.33, 0.03, 40), c(0.42, 0.04, 45), 0.8, 1, { t: 0, r: 0.9, v: 0.12 }),
    carpet: { a: c(0.5, 0.15, 22), b: c(0.42, 0.11, 285), u: G, p: 1, k: 3.2, r: 0.92, bp: 0.2, bs: 60, v: 0.12, sh: 0.3 },
    rope: { a: c(0.7, 0.06, 76), r: 0.9, bp: 0.3, bs: 80, v: 0.15 },
    terracotta: { a: c(0.6, 0.1, 42), r: 0.8, bp: 0.12, v: 0.15, sc: 3, d: 0.15 },
    glaze_blue: { a: c(0.47, 0.135, 258), r: 0.2, co: 0.7, d: 0.25 },
    glaze_old: { a: c(0.47, 0.09, 256), b: c(0.56, 0.07, 236), u: c(0.76, 0.045, 74), p: 4, k: 7, r: 0.38, co: 0.25, v: 0.16, bp: 0.12, bs: 22, d: 0.35 },
    gold_old: { a: c(0.74, 0.115, 82), b: c(0.64, 0.1, 70), u: c(0.72, 0.05, 74), p: 4, k: 8, ch: 0.58, r: 0.42, m: 0.55, v: 0.14, bp: 0.1, bs: 18, d: 0.3 },
    ceramic_blue: { a: c(0.55, 0.115, 250), b: c(0.88, 0.025, 95), u: G, p: 1, k: 9, r: 0.2, co: 0.7, v: 0.08 },
    ceramic_cream: { a: c(0.88, 0.04, 85), r: 0.35, co: 0.4, sc: 3 },
    rock: { a: c(0.63, 0.055, 58), r: 0.9, bp: 0.9, bs: 6, v: 0.24, sc: 0.9, d: 0.55 },
    rock_red: { a: c(0.6, 0.095, 42), b: c(0.7, 0.08, 56), p: 2, k: 0.055, ax: 2, r: 0.9, bp: 0.8, bs: 1.2, v: 0.22, sc: 0.12, d: 0.65 },
    rock_pale: { a: c(0.8, 0.035, 75), r: 0.88, bp: 0.7, bs: 6, v: 0.18, d: 0.45 },
    salt: { a: c(0.93, 0.014, 80), r: 0.55, bp: 0.2, bs: 20, v: 0.07 },
    skin_a: sk(c(0.74, 0.065, 55)),
    skin_b: sk(c(0.58, 0.07, 50)),
    skin_c: sk(c(0.46, 0.055, 48)),
    camel: fu(c(0.68, 0.078, 66), 0.16),
    fur_dark: fu(c(0.42, 0.05, 52), 0.16),
    fur_white: fu(c(0.9, 0.025, 80), 0.1),
    hair_dark: { a: c(0.26, 0.025, 40), r: 0.5, v: 0.15 },
    sand_pile: { a: c(0.765, 0.085, 70), r: 0.92, bp: 0.15, bs: 60 },
    pool: { a: c(0.55, 0.08, 200), p: 8, r: 0.18, co: 0.6, v: 0.1 },
    shade: { a: c(0.2, 0.03, 290), r: 0.9, v: 0.05 },
    glass_warm: { a: c(0.86, 0.125, 72), b: c(0.78, 0.135, 58), p: 5, r: 0.2, e: 1.35, co: 0.4 },
    glass_rose: { a: c(0.8, 0.12, 20), b: c(0.84, 0.11, 60), p: 5, r: 0.2, e: 1.2, co: 0.4 },
    glass_teal: { a: c(0.8, 0.09, 190), b: c(0.86, 0.07, 150), p: 5, r: 0.2, e: 1.1, co: 0.4 },
    lamp_glow: { a: c(0.9, 0.12, 74), p: 6, r: 0.3, e: 3.2 },
    flame: { a: c(0.9, 0.135, 84), b: c(0.66, 0.19, 46), p: 7, r: 0.8, e: 2.6 },
    star_glow: { a: c(0.92, 0.08, 95), p: 6, r: 0.3, e: 3.4 }
  };
  var matData = (names) => {
    const n = names.length, o = new Float32Array(128 * 6 * 4), P2 = (r, i, v) => o.set(v, (r * 128 + i) * 4);
    names.forEach((nm, i) => {
      if (!LIB[nm]) throw new Error("材質がありません " + nm);
      const m = { ...D4, ...LIB[nm] }, a = oklch(...m.a), b = oklch(...m.b || m.a), u = oklch(...m.u || m.a);
      P2(0, i, [...a, m.p]);
      P2(1, i, [...b, m.k]);
      P2(2, i, [...u, m.ch]);
      P2(3, i, [m.r, m.m, m.d, m.s]);
      P2(4, i, [m.t, m.sh, m.bp, m.bs]);
      P2(5, i, [m.e, m.v, m.sc + m.ax * 100, m.co + m.soft * 10]);
    });
    void n;
    return o;
  };
  var matNames = Object.keys(LIB);

  // src/render/town.js
  var VSRC = (near) => COMMON + `
layout(location=0) in vec3 aP;layout(location=1) in uint aQ;layout(location=2) in vec2 aN;layout(location=3) in vec2 aO;layout(location=4) in uvec4 aM;${near ? "layout(location=5) in uint aI;uniform highp sampler2D iT;" : ""}
uniform highp sampler2D gS,gD,mT;uniform vec3 uLo,uEx;
#ifdef PASS_DEPTH
uniform mat4 uVP;
#else
uniform sampler2D cM;out vec3 vP,vN,vL;out vec4 vC;flat out uint vM;flat out vec4 vT;flat out vec4 vS;flat out vec4 vI;
#endif
#ifdef PASS_PICK
flat out uint vG;uniform mat4 uVP;
#endif
vec3 qrot(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
vec4 gst(int b,int g){return texelFetch(gS,ivec2(g&255,(g>>8)+b*128),0);}
vec4 gdy(int g){return texelFetch(gD,ivec2(g&255,g>>8),0);}
void rotAx(inout vec3 p,inout vec3 n,vec3 c,vec3 a,float th){float s=sin(th),k=cos(th);vec3 q=p-c;p=c+q*k+cross(a,q)*s+a*dot(a,q)*(1.0-k);n=n*k+cross(a,n)*s+a*dot(a,n)*(1.0-k);}
// 触った物の動き。a：軸の点と種類, d：始まり・強さ・開き・灯り
void mot0(int g,inout vec3 p,inout vec3 n){vec4 a=gst(0,g);int k=int(a.w);if(k==0)return;vec4 d=gdy(g),b=gst(1,g);
 if(k==1||k==3){if(d.z!=0.0)rotAx(p,n,a.xyz,b.xyz,d.z);return;}
 if(k==2){p+=b.xyz*d.z;return;}
 vec4 c=gst(2,g);float t=eye.w-d.x,H=max(c.x,0.05);
 if(k==5&&d.z!=0.0)rotAx(p,n,a.xyz,vec3(0.0,1.0,0.0),d.z);if(k==7)p.y+=d.z;
 if(d.y<=0.0||t<0.0||t>7.0)return;vec3 q=p-a.xyz;float h=clamp(q.y/H,0.0,1.3),A=d.y;
 if(k==4){float e=exp(-t*0.75)*A,w=6.2832*b.w;p.xz+=b.xz*sin(t*w)*e*H*0.075*h*sqrt(h)*(0.4+0.6*smoothstep(0.0,0.25,t));p.y-=abs(sin(t*w))*e*0.02*h*H;}
 else if(k==5){float e=smoothstep(0.0,0.45,t)*(1.0-smoothstep(1.1,1.9,t))*A;vec3 f=vec3(-b.z,0.0,b.x);float s=sin(d.z),co=cos(d.z);f=vec3(f.x*co+f.z*s,0.0,-f.x*s+f.z*co);rotAx(p,n,a.xyz+vec3(0.0,H*c.w,0.0)*step(c.w,h),f,e*b.w*smoothstep(c.w-0.12,c.w+0.12,h));float u=max(0.0,t-2.0);p.y+=abs(sin(u*7.5))*exp(-u*2.6)*step(0.0,t-2.0)*0.05*A;}
 else if(k==6){float w=sqrt(4.9/max(b.w,0.02))*0.5,u=t*w*2.0,m=floor(u/1.0),z=exp2(-1.6*m),f=fract(u);if(m<4.0)p.y+=4.0*f*(1.0-f)*b.w*z*A;float r=sin(t*13.0)*exp(-t*2.6)*0.20*A;rotAx(p,n,a.xyz,normalize(vec3(b.x,0.0,b.z)),r);}
 else if(k==9){float z=min(0.014,0.10/H)*A;p.y+=q.y*z*sin(t*15.0)*exp(-t*3.2);p.xz+=q.xz*-0.5*z*sin(t*15.0)*exp(-t*3.2);}
 else if(k==7){float r=sin(t*6.2832*c.w)*exp(-t*0.9)*b.w*A;rotAx(p,n,a.xyz,normalize(vec3(b.x,0.0,b.z)),r);}
 else if(k==8){rotAx(p,n,a.xyz,b.xyz,sin(t*6.2832*b.w)*exp(-t*0.8)*0.22*A);}
}
// 水に浮く物（舟・水鳥）：水が来るまでは砂の傾きに沿って座り、来たら起き上がって浮く。f：砂の傾き, 座る高さ, 印
void mot(int g,inout vec3 p,inout vec3 n){mot0(g,p,n);vec4 a=gst(0,g);if(a.w<5.5||a.w>7.5)return;vec4 f=gst(3,g);if(f.w<0.5)return;float s=smoothstep(f.z-0.02,f.z+0.32,pool.x);vec2 q=f.xy*(1.0-s);float l=length(q);if(l>0.001)rotAx(p,n,a.xyz,vec3(q.y,0.0,-q.x)/l,atan(l));p.y+=max(pool.x,f.z)+0.012*s*sin(eye.w*1.1+a.x*3.0);}
void main(){
 ${near ? `ivec2 i0=ivec2(int(aI&255u)*4,int(aI>>8));vec4 A=texelFetch(iT,i0,0),Q=texelFetch(iT,i0+ivec2(1,0),0),S=texelFetch(iT,i0+ivec2(2,0),0),T=texelFetch(iT,i0+ivec2(3,0),0);int g=int(A.w)+int(aQ);vec3 lp=uLo+aP*uEx,n=octDec(aN),wp=qrot(Q,lp*S.xyz)+A.xyz;n=normalize(qrot(Q,n/S.xyz));float ls=S.w,as=T.w;vec3 tint=T.rgb;` : `int g=int(aQ);vec3 lp=uLo+aP*uEx,n=octDec(aN),wp=lp;vec4 T=gst(3,g);vec3 tint=T.rgb;float ls=1.0,as=1.0;`}
 float w=float(aM.z)/255.0,sf=floor(texelFetch(mT,ivec2(int(aM.x),5),0).w/10.0);
 mot(g,wp,n);vec4 g2=gst(2,g);if(g2.y>0.5)mot(int(g2.y)-1,wp,n);
 // 風：葉と布だけ。付け根からの距離で大きくなる
 if(sf>0.5&&w>0.004){float G=gust(wp.xz)+0.12,ph=dot(wp,vec3(1.7,2.3,1.9));vec3 wd=vec3(wind.x,0.0,wind.y);if(sf<1.5)wp+=wd*(w*w*0.20*G)+vec3(sin(eye.w*4.1+ph*2.0),0.6*sin(eye.w*5.3+ph*2.7),cos(eye.w*4.7+ph*1.8))*w*0.022*(0.4+G);else{float s=sin(eye.w*(3.0+1.5*G)-dot(wp.xz,wind.xy)*4.2+wp.y*2.1);wp+=(wd*(0.35+0.65*s)+n*s*0.5)*w*0.085*(0.35+G);n=normalize(n+wd*cos(eye.w*3.6-dot(wp.xz,wind.xy)*4.2+wp.y*2.1)*0.35*w*(0.35+G));}}
#ifdef PASS_DEPTH
 gl_Position=uVP*vec4(wp,1.0);
#else
 vP=wp;vN=n;vL=vec3(lp.x,-lp.z,lp.y);vM=aM.x;vec4 d=gdy(g);vS=vec4(d.w,d.z,gst(0,g).w,exp(-max(0.0,eye.w-d.x)*1.2)*d.y);vT=vec4(tint,g2.z);
 vec2 um=wp.xz/2048.0+0.5;vec4 cm=max(abs(um.x-0.5),abs(um.y-0.5))<0.499?textureLod(cM,um,1.0):vec4(1.0);float sv=mix(cm.b,cm.a,KC.w);sv=mix(sv,1.0,smoothstep(0.0,14.0,wp.y-gst(0,g).y));float la=aO.y*aO.y*4.0*ls;vC=vec4(0.10+0.90*aO.x*as,la,0.25+1.25*float(aM.y)/255.0,mix(1.0,sv,KD.w));vI=vec4(g2.z,0.0,0.0,0.0);
#ifdef PASS_PICK
 vG=uint(g);gl_Position=uVP*vec4(wp,1.0);
#else
 gl_Position=VP*vec4(wp,1.0);
#endif
#endif
}`;
  var FADEF = "float fadeOf(vec3 wp,vec3 ey,vec4 tf){vec3 tg=tf.xyz;vec3 e=wp-ey,ax=tg-ey;float l=length(ax),t=dot(e,ax)/l,rr=0.28+0.46*clamp(t/l,0.0,1.0),pd=length(e-ax*(t/l)),f=max(smoothstep(rr*0.85,rr*1.25,pd),smoothstep(l-0.75,l-0.32,t));f=max(f,1.0-smoothstep(tf.w+0.05,tf.w+0.20,wp.y));return min(f,smoothstep(1.2,2.5,length(e)));}\n";
  var FSRC = COMMON + LIGHTING + `
in vec3 vP,vN,vL;in vec4 vC;flat in uint vM;flat in vec4 vT,vS,vI;uniform highp sampler2D mT;out vec4 o;
const vec3 DUST=${col(0.76, 0.085, 70)},STAIN=${col(0.52, 0.06, 52)},OPEN=${col(0.84, 0.125, 66)};
#ifdef FADE
uniform vec4 uT;
#endif
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
#ifdef FADE
${FADEF}#endif
void main(){vec3 wp=vP;
#ifdef MIRROR
if(wp.y<pool.x)discard;
#endif
#ifdef FADE
{float f=fadeOf(wp,eye.xyz,uT);if(f<0.996&&f<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715))))*0.99+0.005)discard;}
#endif
int m=int(vM);vec4 a=texelFetch(mT,ivec2(m,0),0),b=texelFetch(mT,ivec2(m,1),0),u=texelFetch(mT,ivec2(m,2),0),r0=texelFetch(mT,ivec2(m,3),0),r1=texelFetch(mT,ivec2(m,4),0),r2=texelFetch(mT,ivec2(m,5),0);
 vec3 V=eye.xyz-wp;float dist=length(V);V/=dist;float px=dist*misc.x;vec3 N=normalize(vN);float sf=floor(r2.w/10.0),co=r2.w-sf*10.0,axs=floor(r2.z/100.0),sc=r2.z-axs*100.0;if(!gl_FrontFacing)N=-N;
 vec3 an=abs(N);vec2 q=an.y>max(an.x,an.z)?wp.xz:an.x>an.z?vec2(wp.z,wp.y):vec2(wp.x,wp.y);vec2 lq;{vec3 dl=abs(cross(dFdx(vL),dFdy(vL)));lq=dl.z>max(dl.x,dl.y)?vL.xy:dl.x>dl.y?vL.yz:vL.xz;}
 int p=int(a.w);vec3 c=a.rgb;float rough=r0.x,metal=r0.y,em=0.0;vec3 E=vec3(0.0);
 vec4 n1=tnm(q*sc*2.0+vT.w*17.0),n2=tnm(q*sc*14.0);float fg=0.0;
 if(p==1){vec2 t=lq*b.w,i=floor(t),f=abs(fract(t)-0.5);float d=max(f.x,f.y),w=px*b.w*1.2,av=smoothstep(0.35,0.12,w);vec3 tc=mix(a.rgb,b.rgb,h21(i)*0.9);c=mix(mix(a.rgb,b.rgb,0.45),tc,av);fg=smoothstep(0.43-w,0.47+w,d)*mix(0.35,1.0,av);c=mix(c,u.rgb,fg);rough=mix(rough,0.75,fg);co*=1.0-fg;N=normalize(N+vec3(h21(i)-0.5,h21(i+7.0)-0.5,h21(i+3.0)-0.5)*0.05*av);}
 else if(p==2){float x=axs<0.5?vL.x:axs<1.5?vL.y:vL.z,w=max(px*b.w*6.0,0.10);c=mix(a.rgb,b.rgb,smoothstep(-w,w,sin(x*b.w*6.2832+(axs>1.5?n1.x*2.5:0.0))));}
 else if(p==3){vec2 g=vec2(dot(lq,vec2(1.0,0.0)),lq.y*0.1);vec4 k=tnm(vec2(g.x*22.0,g.y*22.0)*1.6);c=mix(a.rgb,b.rgb,smoothstep(0.25,0.75,k.x*0.7+k.y*0.3));}
 else if(p==4){c=mix(a.rgb,b.rgb,smoothstep(0.36,0.64,tnm(lq*6.4).x));float k=tnm(lq*b.w*2.0).y*0.65+tnm(lq*b.w*6.0).z*0.35,h=smoothstep(u.w,u.w+0.05,k);c=mix(c,u.rgb,h);rough=mix(rough,0.9,h);metal*=1.0-h;co*=1.0-h;}
 float k=1.0-r2.y+r2.y*(1.3*n1.x+0.7*n2.y);c*=k*vC.z*vT.rgb;
 float up=N.y;if(r0.z>0.0)c=mix(c,DUST,smoothstep(0.50,0.95,up)*(0.45+0.55*smoothstep(0.30,0.70,n1.y))*r0.z);if(r0.w>0.0){float s=tnm(vec2(q.x*3.1,q.y*0.31)*2.0).z;c=mix(c,STAIN,smoothstep(0.50,0.74,s)*r0.w*(1.0-an.y));}
 if(p==9&&px<0.012){float s=tnm(q*52.0).x;c*=1.0+(s-0.5)*0.22;}
 if(r1.z>0.0){float f=px*r1.w*1.4,A=r1.z*(1.0-smoothstep(0.3,1.6,f))*mix(0.22,1.0,smoothstep(0.06,0.42,abs(dot(N,KD.xyz))));if(A>0.01){vec4 k1=tn(q*r1.w*2.0),k2=tn(q*r1.w*5.3+3.0);vec2 g=(k1.xy-0.5)*0.75+(k2.zw-0.5)*0.4;vec3 t=an.y>max(an.x,an.z)?vec3(g.x,0.0,g.y):an.x>an.z?vec3(0.0,g.y,g.x):vec3(g.x,g.y,0.0);N=normalize(N+(t-N*dot(t,N))*A);}}
 vec3 L=KD.xyz;float nl=dot(N,L),nv=max(dot(N,V),0.02),ao=vC.x,sh=mix(1.0,min(shStat(wp,N),shDyn(wp,N)),KD.w)*vC.w*contact(wp);
 float tr=r1.x,df=sat(nl)*(1.0-tr*0.35)+tr*sat(-nl)*0.95;if(sf>0.5&&sf<1.5)df=mix(df,sat(nl*0.5+0.5)*0.62,0.35);
 vec3 am=ambient(N,ao);if(tr>0.0)am=mix(am,ambient(-N,ao),tr*0.4);float lon=lampAt(wp.xz);vec3 lamp=LAMPC*vC.y*lon*2.2;
 vec3 r=c*(1.0-metal)*(KC.rgb*df*sh+am+dynLight(wp,N)+lamp);
 vec3 H=normalize(L+V);float vh=sat(dot(V,H)),fr=pow(1.0-vh,5.0);vec3 F0=mix(vec3(0.035),c,metal),F=F0+(1.0-F0)*fr;r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),max(rough,0.16))*F*0.25/max(0.25,nv+sat(nl));
 float ef=pow(1.0-nv,5.0);vec3 R=reflect(-V,N);if(metal>0.0||co>0.0){vec3 sk=skyCol(normalize(vec3(R.x,abs(R.y)*0.9+0.04,R.z)))*mix(0.35,1.0,smoothstep(-0.3,0.2,R.y))*ao+LAMPC*vC.y*lon*0.6;r+=sk*(F0*metal*(1.0-rough*0.4)+co*(0.04+0.90*ef)*(1.0-rough));if(co>0.0)r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),0.18)*co*0.04;}
 if(r1.y>0.0)r+=c*(am*0.7+KC.rgb*sh*0.35)*r1.y*pow(1.0-nv,3.0);
 // 灯：窓・ランプ・炎。夜の輪が届くとともり、触った物は昼でもともる
 float lit=max(lon,vS.x);
 if(p==5){float g=0.45+tnm(wp.xz*2.6+wp.y*2.6).x,cr=smoothstep(0.0,0.6,nv);E=mix(a.rgb,b.rgb,smoothstep(0.35,0.65,n1.y))*g*r2.x*mix(0.7,1.0,cr);r=mix(r,r*0.45,1.0-lit*0.6)+E*lit*mix(0.55,1.0,misc.w)*0.85;em=lit*0.55*misc.w;}
 else if(p==6){float fl=0.92+0.08*sin(eye.w*7.0+vT.w*40.0);r=r*0.8+a.rgb*r2.x*lit*fl*mix(0.45,1.0,misc.w);em=lit*mix(0.5,1.0,misc.w);}
 else if(p==7){float f=1.0-nv;vec3 fc=mix(a.rgb,b.rgb,smoothstep(0.15,0.75,f));float fk=0.85+0.25*tn(vec2(eye.w*5.0+vT.w*30.0,wp.y*4.0)).x;r=fc*r2.x*mix(0.35,1.0,max(lit,0.35))*fk;em=0.9*max(lit,0.35);}
 else if(p==8&&vN.y>0.985){c*=0.42;vec2 g=(tnm(wp.xz*3.0+eye.w*0.12).xy-0.5)*0.10;vec3 n8=normalize(vec3(g.x,1.0,g.y));vec3 R8=reflect(-V,n8);float f8=0.02+0.98*pow(1.0-max(dot(n8,V),0.0),5.0);r=mix(c*(am+KC.rgb*sh*0.5),skyCol(vec3(R8.x,abs(R8.y)+0.02,R8.z)),clamp(f8+0.10,0.0,0.9))+KC.rgb*sh*pow(sat(dot(R8,L)),220.0)*3.0;}
 if(vS.z>0.5&&vS.z<1.5&&vS.y!=0.0)r+=c*OPEN*0.5*sat(abs(vS.y))*max(misc.w,0.25);
 o=vec4(fin(r,wp),em);}`;
  var PICK = `flat in uint vG;in vec3 vP;out vec4 o;
#ifdef FADE
uniform vec4 uT;uniform vec3 uE;${FADEF}#endif
void main(){
#ifdef FADE
if(fadeOf(vP,uE,uT)<0.5)discard;
#endif
uint g=vG+1u;o=vec4(float(g&255u),float((g>>8)&255u),0.0,255.0)/255.0;}`;
  var stride = 16;
  var layout = (b, off = 0) => [{ loc: 0, buf: b, size: 3, type: gl.UNSIGNED_SHORT, norm: true, stride, off }, { loc: 1, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, stride, off: off + 6 }, { loc: 2, buf: b, size: 2, type: gl.BYTE, norm: true, stride, off: off + 8 }, { loc: 3, buf: b, size: 2, type: gl.UNSIGNED_BYTE, norm: true, stride, off: off + 10 }, { loc: 4, buf: b, size: 4, type: gl.UNSIGNED_BYTE, int: true, stride, off: off + 12 }];
  var TH = [0, 9.5, 30, 92, 215, 530, 1160];
  function makeTown(tx, P2, objs) {
    const mk = (n, near, def, fs) => new Program(n, def + VSRC(near), fs), T = {}, MR = "#define MIRROR\n";
    T.near = mk("town", true, "", FSRC);
    T.nc = mk("townFade", true, "#define FADE\n", "#define FADE\n" + FSRC);
    T.far = mk("townFar", false, "", FSRC);
    T.nm = mk("townM", true, MR, MR + FSRC);
    T.fm = mk("townFarM", false, MR, MR + FSRC);
    const dfs = "out vec4 o;void main(){o=vec4(1.0);}";
    T.nd = mk("townSh", true, "#define PASS_DEPTH\n", dfs);
    T.np = mk("townPick", true, "#define PASS_PICK\n", PICK);
    T.npf = mk("townPickFade", true, "#define PASS_PICK\n", "#define FADE\n" + PICK);
    T.fp = mk("farPick", false, "#define PASS_PICK\n", PICK);
    tx.mT = tex2D({ w: 128, h: 6, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: matData(matlist_default), min: gl.NEAREST, mag: gl.NEAREST });
    const M = P2.near.meta, inst = view(P2.near, M.inst).slice(), ni = inst.length / 16, IW = 1024, ih = Math.ceil(ni / 256), idat = new Float32Array(IW * ih * 4);
    for (let i = 0; i < ni; i++) if (objs.name(inst[i * 16 + 3]) === "fennec") {
      inst[i * 16 + 1] -= 50;
      objs.fox = inst[i * 16 + 3];
    }
    idat.set(inst);
    tx.iT = tex2D({ w: IW, h: ih, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: idat, min: gl.NEAREST, mag: gl.NEAREST });
    const g = unmesh(P2.near, M.v, M.i, 16), nb = buf(g.V), nib = buf(g.I, gl.ELEMENT_ARRAY_BUFFER), idb = [0, 1, 2, 3].map(() => gl.createBuffer()), vaos = idb.map((b) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, 2 * ni * 2, gl.DYNAMIC_DRAW);
      return vao([...layout(nb), { loc: 5, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, div: 1 }], nib);
    });
    let fine = null;
    const pr = M.protos.map((p) => {
      const lv = [null, null, null, null, null];
      for (const [k, o, c2] of p.l) lv[k] = [o, c2];
      return { ...p, lv, max: Math.max(...p.l.map((q) => q[0])), fine: null };
    }), byI = new Map(pr.map((p) => [p.k + ":" + p.i[1], p]));
    const sph = new Float32Array(ni * 4), rot = (q, v) => {
      const [x, y, z, w] = q, tx_ = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
      return [v[0] + w * tx_ + y * tz - z * ty, v[1] + w * ty + z * tx_ - x * tz, v[2] + w * tz + x * ty - y * tx_];
    };
    for (const p of pr) for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) {
      const o = i * 16, s = [inst[o + 8], inst[o + 9], inst[o + 10]], c2 = rot(inst.subarray(o + 4, o + 8), [p.c[0] * s[0], p.c[1] * s[1], p.c[2] * s[2]]);
      sph[i * 4] = inst[o] + c2[0];
      sph[i * 4 + 1] = inst[o + 1] + c2[1];
      sph[i * 4 + 2] = inst[o + 2] + c2[2];
      sph[i * 4 + 3] = p.r * Math.max(...s.map(Math.abs)) * 1.08 + 0.15;
    }
    const tmp = [0, 1, 2, 3, 4, 5].map(() => new Uint16Array(ni)), ids = new Uint16Array(ni), cnt = [0, 0, 0, 0, 0, 0], list = [0, 1, 2, 3].map(() => []), lvOf = (p, k) => {
      for (let j = k; j <= 4; j++) if (p.lv[j]) return j;
      for (let j = k; j >= 0; j--) if (p.lv[j]) return j;
      return -1;
    };
    let hide = null;
    const blocks = (e, x, y, z, r) => {
      const dx = hide[0] - e[0], dy = hide[1] - e[1], dz = hide[2] - e[2], l2 = dx * dx + dy * dy + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - e[0]) * dx + (y - e[1]) * dy + (z - e[2]) * dz) / l2));
      return Math.hypot(e[0] + dx * t - x, e[1] + dy * t - y, e[2] + dz * t - z) < r + 1.05;
    };
    const gather = (mode, cam, eye, q, bias = 0, cut = 11e-4, from = 0, to = pr.length) => {
      const pl2 = cam && cam.pl, L = list[mode];
      L.length = 0;
      let n = 0, tris = 0;
      for (let a = from; a < to; a++) {
        const p = pr[a];
        cnt.fill(0);
        for (let i = p.i[0], e = p.i[0] + p.i[1]; i < e; i++) {
          const o = i * 4, x = sph[o], y = sph[o + 1], z = sph[o + 2], r = sph[o + 3];
          if (mode === 2 && R3.skip && R3.skip.has(i)) continue;
          if (pl2) {
            let out = false;
            for (let k2 = 0; k2 < 5; k2++) {
              const w = pl2[k2];
              if (w[0] * x + w[1] * y + w[2] * z + w[3] < -r * w[4]) {
                out = true;
                break;
              }
            }
            if (out) continue;
          }
          const d = Math.hypot(x - eye[0], y - eye[1], z - eye[2]) - r;
          if (r < cut * d) continue;
          if ((mode === 0 || mode === 3) && hide && d < 9 && (d < 2.5 || blocks(eye, x, y, z, r))) {
            tmp[5][cnt[5]++] = i;
            continue;
          }
          let k = bias;
          while (k < 4 && d * q > TH[k + 1]) k++;
          if (k === 0 && !fine) k = 1;
          tmp[k][cnt[k]++] = i;
        }
        for (let u = 0; u < 6; u++) if (cnt[u]) {
          const k = u === 5 ? fine ? 0 : 1 : u;
          let m = k === 0 && p.fine ? p.fine : null, src = m ? 1 : 0;
          if (!m) {
            const j = lvOf(p, Math.max(k, p.lv[0] ? k : Math.max(1, k)));
            if (j < 0) continue;
            m = p.lv[j];
          }
          ids.set(tmp[u].subarray(0, cnt[u]), n);
          L.push(p, src, m[0], m[1], n, cnt[u], u === 5 ? 1 : 0);
          n += cnt[u];
          tris += m[1] / 3 * cnt[u];
        }
      }
      if (n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, idb[mode]);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ids.subarray(0, n));
      }
      return tris;
    };
    const flush = (mode, pg, L, fd = 0) => {
      const A = list[mode];
      for (let s = 0; s < 2; s++) {
        if (s && !fine) break;
        let bound = false;
        for (let i = 0; i < A.length; i += 7) {
          if (A[i + 1] !== s || A[i + 6] !== fd) continue;
          if (!bound) {
            gl.bindVertexArray(s ? fine.vaos[mode] : vaos[mode]);
            gl.bindBuffer(gl.ARRAY_BUFFER, idb[mode]);
            bound = true;
          }
          const p = A[i];
          gl.uniform3f(L.uLo, ...s ? p.fine[2] : p.lo);
          gl.uniform3f(L.uEx, ...s ? p.fine[3] : p.ex);
          gl.vertexAttribIPointer(5, 1, gl.UNSIGNED_SHORT, 0, A[i + 4] * 2);
          gl.drawElementsInstanced(gl.TRIANGLES, A[i + 3], gl.UNSIGNED_INT, A[i + 2] * 4, A[i + 5]);
        }
      }
    };
    const far = expandFar(P2.far, objs);
    let cam_y = 0;
    const C0 = /* @__PURE__ */ new Map(), row = (i) => {
      gl.bindTexture(gl.TEXTURE_2D, tx.iT.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, i % 256 * 4, Math.floor(i / 256), 4, 1, gl.RGBA, gl.FLOAT, inst.subarray(i * 16, i * 16 + 16));
    }, R3 = {
      protos: pr,
      inst,
      sph,
      far,
      gather,
      draws: 0,
      feet: -99,
      // 物の部品1つを上下にずらす／置き直す（動く版に引き継ぐ時や、舟が動く時）
      lift(i, dy) {
        inst[i * 16 + 1] += dy;
        sph[i * 4 + 1] += dy;
        row(i);
      },
      put(i, p, q) {
        const o = i * 16;
        let c2 = C0.get(i);
        if (!c2) {
          const iq = [-inst[o + 4], -inst[o + 5], -inst[o + 6], inst[o + 7]];
          C0.set(i, c2 = rot(iq, [sph[i * 4] - inst[o], sph[i * 4 + 1] - inst[o + 1], sph[i * 4 + 2] - inst[o + 2]]));
        }
        inst.set(p, o);
        inst.set(q, o + 4);
        const w = rot(q, c2);
        sph[i * 4] = p[0] + w[0];
        sph[i * 4 + 1] = p[1] + w[1];
        sph[i * 4 + 2] = p[2] + w[2];
        row(i);
      },
      draw(cam, q = 1, tgt = null, lite = 0) {
        hide = tgt;
        cam_y = cam.eye[1];
        let t = gather(0, cam, cam.eye, q);
        gl.disable(gl.CULL_FACE);
        let L = T.near.use(tx);
        flush(0, T.near, L);
        if (hide) {
          L = T.nc.use(tx);
          gl.uniform4f(L.uT, hide[0], hide[1], hide[2], R3.feet > -50 && cam_y > R3.feet + 0.3 ? R3.feet : -99);
          flush(0, T.nc, L, 1);
        }
        R3.draws = list[0].length / 7;
        L = T.far.use(tx);
        for (const c2 of far) {
          if (!inBox(cam.pl, c2.lo, c2.hi)) continue;
          gl.uniform3f(L.uLo, ...c2.lo);
          gl.uniform3f(L.uEx, ...c2.ex);
          gl.bindVertexArray(c2.va);
          const z = lite > 2 || lite > 1 && c2.rb > 0 || lite > 0 && (c2.rb === 1 || c2.rb === 3), k = z ? c2.n1 : c2.n;
          gl.drawElements(gl.TRIANGLES, k, gl.UNSIGNED_INT, z ? c2.n * 4 : 0);
          t += k / 3;
          R3.draws++;
        }
        return t;
      },
      mirror(cam, eye, q) {
        const t = gather(1, cam, eye, q, 1, 4e-3);
        gl.disable(gl.CULL_FACE);
        flush(1, T.nm, T.nm.use(tx));
        const L = T.fm.use(tx);
        let u = 0;
        for (const c2 of far) {
          if (!inBox(cam.pl, c2.lo, c2.hi)) continue;
          gl.uniform3f(L.uLo, ...c2.lo);
          gl.uniform3f(L.uEx, ...c2.ex);
          gl.bindVertexArray(c2.va);
          gl.drawElements(gl.TRIANGLES, c2.n1, gl.UNSIGNED_INT, c2.n * 4);
          u += c2.n1 / 3;
        }
        return t + u;
      },
      // 影は何コマかに分けて描ける（part/parts）
      shadow(M42, part = 0, parts = 1) {
        const a = Math.floor(pr.length * part / parts), b = Math.floor(pr.length * (part + 1) / parts);
        gather(2, null, [0, 0, 0], 0.55, 1, 22e-4, a, b);
        const L = T.nd.use(tx);
        gl.uniformMatrix4fv(L.uVP, false, M42);
        gl.disable(gl.CULL_FACE);
        flush(2, T.nd, L);
      },
      // 影の一部だけを描き直す／動いている物だけを描く
      shadowIn(M42, pl2) {
        gather(2, { pl: pl2 }, [0, 0, 0], 0.55, 1, 22e-4);
        const L = T.nd.use(tx);
        gl.uniformMatrix4fv(L.uVP, false, M42);
        gl.disable(gl.CULL_FACE);
        flush(2, T.nd, L);
      },
      shadowOnly(M42, S2) {
        const L2 = list[2];
        L2.length = 0;
        let n = 0;
        for (const i of S2) {
          const p = pr.find((q) => i >= q.i[0] && i < q.i[0] + q.i[1]), m = p.lv[lvOf(p, 1)];
          ids[n] = i;
          L2.push(p, 0, m[0], m[1], n, 1, 0);
          n++;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, idb[2]);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ids.subarray(0, n));
        const L = T.nd.use(tx);
        gl.uniformMatrix4fv(L.uVP, false, M42);
        gl.disable(gl.CULL_FACE);
        flush(2, T.nd, L);
      },
      pick(cam, M42, eye) {
        gather(3, cam, eye, 1);
        let L = T.np.use(tx);
        gl.uniformMatrix4fv(L.uVP, false, M42);
        gl.disable(gl.CULL_FACE);
        flush(3, T.np, L);
        if (hide) {
          L = T.npf.use(tx);
          gl.uniformMatrix4fv(L.uVP, false, M42);
          gl.uniform4f(L.uT, hide[0], hide[1], hide[2], R3.feet > -50 && cam_y > R3.feet + 0.3 ? R3.feet : -99);
          gl.uniform3f(L.uE, eye[0], eye[1], eye[2]);
          flush(3, T.npf, L, 1);
        }
        L = T.fp.use(tx);
        gl.uniformMatrix4fv(L.uVP, false, M42);
        for (const c2 of far) {
          if (!inBox(cam.pl, c2.lo, c2.hi)) continue;
          gl.uniform3f(L.uLo, ...c2.lo);
          gl.uniform3f(L.uEx, ...c2.ex);
          gl.bindVertexArray(c2.va);
          gl.drawElements(gl.TRIANGLES, c2.n, gl.UNSIGNED_INT, 0);
        }
      },
      async addFine(F, wait) {
        const m = F.meta, vb = gl.createBuffer(), ib = gl.createBuffer();
        gl.bindVertexArray(null);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, m.nv * 16, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ni * 4, gl.STATIC_DRAW);
        await unmeshSlow(F, m.v, m.i, 16, async (k, o, d) => {
          const st3 = 1 << 20;
          for (let a = 0; a < d.length; a += st3) {
            await wait();
            gl.bindVertexArray(null);
            const t = k ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
            gl.bindBuffer(t, k ? ib : vb);
            gl.bufferSubData(t, o + a, d.subarray(a, Math.min(d.length, a + st3)));
          }
        });
        await wait();
        const vs = idb.map((b) => vao([...layout(vb), { loc: 5, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, div: 1 }], ib));
        for (const p of m.protos) {
          const q = byI.get(p.k + ":" + p.i[1]);
          if (!q) throw new Error("細かい網の相手がありません");
          q.fine = [p.l[0][1], p.l[0][2], p.lo, p.ex];
        }
        fine = { vaos: vs };
      },
      get fine() {
        return !!fine;
      }
    };
    return R3;
  }
  function expandFar(P2, objs) {
    const M = P2.meta, g = unmesh(P2, M.v, M.i, 16), inst = view(P2, M.inst), V16 = new Uint16Array(g.V.buffer), N8 = new Int8Array(g.V.buffer), chunks = /* @__PURE__ */ new Map(), items = [];
    for (const p of M.protos) {
      const lv = new Map(p.l.map((q) => [q[0], q]));
      for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) {
        const o = i * 16, x = inst[o], z = inst[o + 2], r = Math.hypot(x, z), a = Math.floor((Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1 * 24), rb = r < 320 ? 0 : r < 900 ? 1 : r < 2800 ? 2 : 3, l = lv.get(inst[o + 11]) || p.l[0];
        const key = rb * 24 + a;
        let c2 = chunks.get(key);
        if (!c2) chunks.set(key, c2 = { nv: 0, ni: 0, it: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
        const l2 = lv.get(l[0] + 1) || l;
        c2.nv += l[4] + (l2 === l ? 0 : l2[4]);
        c2.ni += l[2] + l2[2];
        c2.it.push([p, o, l, l2]);
        const R3 = p.r * Math.max(Math.abs(inst[o + 8]), Math.abs(inst[o + 9]), Math.abs(inst[o + 10])) + Math.hypot(...p.c) + 0.5;
        for (let k = 0; k < 3; k++) {
          c2.lo[k] = Math.min(c2.lo[k], inst[o + k] - R3);
          c2.hi[k] = Math.max(c2.hi[k], inst[o + k] + R3);
        }
      }
    }
    void items;
    const out = [], px = objs.proxies || /* @__PURE__ */ new Map();
    for (const [key, c2] of chunks) {
      const bx = px.get(key) || [];
      const nv = c2.nv + bx.length * 24, ni = c2.ni + bx.length * 72, B = new ArrayBuffer(nv * 16), U8 = new Uint8Array(B), U16 = new Uint16Array(B), I8 = new Int8Array(B), I = new Uint32Array(ni), ex = [0, 1, 2].map((k) => c2.hi[k] - c2.lo[k]), sc = ex.map((e) => 65535 / e);
      let v = 0, w = 0;
      const put = (x, y, z, nx, ny, nz, gid, ao, la, mat, tint, sw) => {
        const b = v * 16, h = v * 8;
        U16[h] = clamp(Math.round((x - c2.lo[0]) * sc[0]), 0, 65535);
        U16[h + 1] = clamp(Math.round((y - c2.lo[1]) * sc[1]), 0, 65535);
        U16[h + 2] = clamp(Math.round((z - c2.lo[2]) * sc[2]), 0, 65535);
        U16[h + 3] = gid;
        const s = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) || 1;
        let a = nx / s, e = ny / s;
        if (nz < 0) {
          const t = (1 - Math.abs(e)) * (a >= 0 ? 1 : -1);
          e = (1 - Math.abs(a)) * (e >= 0 ? 1 : -1);
          a = t;
        }
        I8[b + 8] = Math.round(a * 127);
        I8[b + 9] = Math.round(e * 127);
        U8[b + 10] = ao;
        U8[b + 11] = la;
        U8[b + 12] = mat;
        U8[b + 13] = tint;
        U8[b + 14] = sw;
        v++;
      };
      const done = /* @__PURE__ */ new Map();
      let mid = 0;
      for (const pass of [0, 1]) {
        if (pass) mid = w;
        for (const q0 of c2.it) {
          const [p, o] = q0, l = q0[2 + pass];
          if (pass && l === q0[2]) {
            const d2 = done.get(o) - l[3];
            for (let q = l[1], e = l[1] + l[2]; q < e; q++) I[w++] = g.I[q] + d2;
            continue;
          }
          const [qx5, qy6, qz5, qw] = inst.subarray(o + 4, o + 8), sx = inst[o + 8], sy = inst[o + 9], sz = inst[o + 10], go = inst[o + 3], v0 = v, X = inst[o], Y = inst[o + 1], Z = inst[o + 2], ex0 = p.ex[0] / 65535, ex1 = p.ex[1] / 65535, ex2 = p.ex[2] / 65535;
          const r00 = 1 - 2 * (qy6 * qy6 + qz5 * qz5), r01 = 2 * (qx5 * qy6 - qz5 * qw), r02 = 2 * (qx5 * qz5 + qy6 * qw), r10 = 2 * (qx5 * qy6 + qz5 * qw), r11 = 1 - 2 * (qx5 * qx5 + qz5 * qz5), r12 = 2 * (qy6 * qz5 - qx5 * qw), r20 = 2 * (qx5 * qz5 - qy6 * qw), r21 = 2 * (qy6 * qz5 + qx5 * qw), r22 = 1 - 2 * (qx5 * qx5 + qy6 * qy6);
          for (let s = l[3], e = l[3] + l[4]; s < e; s++) {
            const h = s * 8, b = s * 16, x = (p.lo[0] + V16[h] * ex0) * sx, y = (p.lo[1] + V16[h + 1] * ex1) * sy, z = (p.lo[2] + V16[h + 2] * ex2) * sz;
            let nx = N8[b + 8] / 127, ny = N8[b + 9] / 127, nz = 1 - Math.abs(nx) - Math.abs(ny);
            if (nz < 0) {
              const t = (1 - Math.abs(ny)) * (nx >= 0 ? 1 : -1);
              ny = (1 - Math.abs(nx)) * (ny >= 0 ? 1 : -1);
              nx = t;
            }
            nx /= sx;
            ny /= sy;
            nz /= sz;
            put(r00 * x + r01 * y + r02 * z + X, r10 * x + r11 * y + r12 * z + Y, r20 * x + r21 * y + r22 * z + Z, r00 * nx + r01 * ny + r02 * nz, r10 * nx + r11 * ny + r12 * nz, r20 * nx + r21 * ny + r22 * nz, go + V16[h + 3], g.V[b + 10], g.V[b + 11], g.V[b + 12], g.V[b + 13], g.V[b + 14]);
          }
          if (!pass) done.set(o, v0);
          const d = v0 - l[3];
          for (let q = l[1], e = l[1] + l[2]; q < e; q++) I[w++] = g.I[q] + d;
        }
        if (pass) {
          const m0 = mid - bx.length * 36;
          for (let q = m0; q < mid; q++) I[w++] = I[q];
        } else for (const q of bx) {
          const F = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], ca = Math.cos(q.y), sa = Math.sin(q.y);
          for (const n of F) {
            const v0 = v, t = n[0] ? [0, 1, 0] : [1, 0, 0], u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
              const l = [0, 1, 2].map((k) => (n[k] + a * t[k] + b * u[k]) * q.s[k] * 0.5);
              put(q.p[0] + l[0] * ca + l[2] * sa, q.p[1] + l[1], q.p[2] - l[0] * sa + l[2] * ca, n[0] * ca + n[2] * sa, n[1], -n[0] * sa + n[2] * ca, q.g, 200, 0, q.m, 153, 0);
            }
            I[w] = v0;
            I[w + 1] = v0 + 1;
            I[w + 2] = v0 + 2;
            I[w + 3] = v0;
            I[w + 4] = v0 + 2;
            I[w + 5] = v0 + 3;
            w += 6;
          }
        }
      }
      out.push({ rb: Math.floor(key / 24), lo: c2.lo, hi: c2.hi, ex, n: mid, n1: w - mid, va: vao(layout(buf(U8)), buf(I, gl.ELEMENT_ARRAY_BUFFER)) });
    }
    return out;
  }

  // src/floats.js
  function floaters(o, P2) {
    const M = P2.meta, I = view(P2, M.inst), out = [], B2 = 2 * 256 * 128 * 4, B3 = 3 * 256 * 128 * 4, of = /* @__PURE__ */ new Map(), R3 = (q, v) => {
      const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c2 = 2 * (x * v[1] - y * v[0]);
      return [v[0] + w * a + y * c2 - z * b, v[1] + w * b + z * a - x * c2, v[2] + w * c2 + x * b - y * a];
    };
    for (let i = 0; i < I.length / 16; i++) {
      const g = I[i * 16 + 3], q = of.get(g);
      q ? q.push(i) : of.set(g, [i]);
    }
    for (let g = 0; g < o.n; g++) {
      const k = o.name(g), a = o.at(g), boat = k.includes("boat");
      if (o.par[g] || !boat && !k.startsWith("duck") || !of.has(g) || Math.abs(a[1]) > 0.3 || W.H(a[0], a[2]) > -0.35) continue;
      const i = of.get(g)[0], s = i * 16, p = M.protos.find((q2) => i >= q2.i[0] && i < q2.i[0] + q2.i[1]), q = [...I.subarray(s + 4, s + 8)], sc = [I[s + 8], I[s + 9], I[s + 10]], lo = p.lo.map((v, j) => v * sc[j]), hi = p.lo.map((v, j) => (2 * p.c[j] - v) * sc[j]), c2 = [I[s], I[s + 1], I[s + 2]];
      let n = 0, m = [0, 0, 0], xx = 0, xz = 0, zz = 0, xh = 0, zh = 0;
      const S2 = [];
      for (let u = -3; u <= 3; u++) for (let v = -2; v <= 2; v++) {
        const r = R3(q, [lerp2(lo[0], hi[0], 0.5 + u * 0.12), 0, lerp2(lo[2], hi[2], 0.5 + v * 0.18)]), x = c2[0] + r[0], z = c2[2] + r[2], h = W.H(x, z);
        S2.push([x, z, h]);
        m[0] += x;
        m[1] += z;
        m[2] += h;
        n++;
      }
      m = m.map((v) => v / n);
      for (const [x, z, h] of S2) {
        const X = x - m[0], Z = z - m[1], H2 = h - m[2];
        xx += X * X;
        xz += X * Z;
        zz += Z * Z;
        xh += X * H2;
        zh += Z * H2;
      }
      const det = xx * zz - xz * xz || 1;
      let gx = (xh * zz - zh * xz) / det, gz = (zh * xx - xh * xz) / det;
      const hc = m[2] + gx * (c2[0] - m[0]) + gz * (c2[2] - m[1]);
      const wide = hi[0] - lo[0] > hi[2] - lo[2], side = R3(q, wide ? [0, 0, 1] : [1, 0, 0]), ax = R3(q, wide ? [1, 0, 0] : [0, 0, 1]), L = (wide ? hi[0] - lo[0] : hi[2] - lo[2]) / 2, H = (wide ? hi[2] - lo[2] : hi[0] - lo[0]) / 2, ride = [];
      if (boat) for (let j = 0; j < o.n; j++) {
        if (j === g || o.par[j]) continue;
        const b = o.at(j), dx = b[0] - c2[0], dz = b[2] - c2[2];
        if (Math.abs(dx) + Math.abs(dz) > 6 || b[1] < -0.3 || b[1] > 0.5 || o.name(j).includes("boat")) continue;
        if (Math.abs(dx * ax[0] + dz * ax[2]) < L * 0.8 && Math.abs(dx * side[0] + dz * side[2]) < H * 0.9) ride.push(j);
      }
      const lean = boat ? (ride.length ? 0.02 : 0.075) * (g % 2 ? 1 : -1) : 0;
      let fx = -gx + side[0] * lean, fz = -gz + side[2] * lean;
      const l = Math.hypot(fx, fz), mx = ride.length ? 0.09 : 0.16;
      if (l > mx) {
        fx *= mx / l;
        fz *= mx / l;
      }
      const y0 = clamp(hc - (c2[1] + lo[1]) - (boat ? 0.07 : 0.01), -1.9, 0);
      o.S.set([fx, fz, y0, 1], B3 + g * 4);
      for (const j of ride) o.S[B2 + j * 4 + 1] = g + 1;
      out.push({ g, boat, y0, bottom: c2[1] + lo[1], ride, inst: [i, ...ride.flatMap((j) => of.get(j) || [])] });
    }
    return out;
  }
  function bounds(o, P2) {
    const M = P2.meta, I = view(P2, M.inst), out = /* @__PURE__ */ new Map(), R3 = (q, v) => {
      const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c2 = 2 * (x * v[1] - y * v[0]);
      return [v[0] + w * a + y * c2 - z * b, v[1] + w * b + z * a - x * c2, v[2] + w * c2 + x * b - y * a];
    };
    for (let k = 0; k < M.protos.length; k++) {
      const p = M.protos[k];
      for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) {
        const s = i * 16, g = I[s + 3];
        let b = out.get(g);
        if (!b) out.set(g, b = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], inst: [], q: [...I.subarray(s + 4, s + 8)], p: [I[s], I[s + 1], I[s + 2]] });
        b.inst.push(i);
        for (let c2 = 0; c2 < 8; c2++) {
          const v = [0, 1, 2].map((a) => (c2 >> a & 1 ? 2 * p.c[a] - p.lo[a] : p.lo[a]) * I[s + 8 + a]), r = R3(b.q, v);
          for (let a = 0; a < 3; a++) {
            b.lo[a] = Math.min(b.lo[a], I[s + a] + r[a]);
            b.hi[a] = Math.max(b.hi[a], I[s + a] + r[a]);
          }
        }
      }
    }
    return out;
  }
  var lerp2 = (a, b, t) => a + (b - a) * t;

  // src/render/water.js
  var WAVE = `uniform float uCalm;
vec2 slope(vec2 p,float px,float dep){float t=eye.w,k=uCalm*smoothstep(0.0,0.5,dep)+0.12;vec2 w=normalize(wind.xy),s=vec2(0.0);float g=0.55+0.6*tn(p*0.05-w*t*0.10).x;
 s+=(tnm(p*0.62+w*t*0.42).xy-0.5)*0.115;s+=(tnm(rot2(p,0.7)*1.55-w*t*0.60).zw-0.5)*0.105;s+=(tnm(rot2(p,-0.5)*4.3+w.yx*t*1.05).xy-0.5)*0.085*(1.0-smoothstep(0.03,0.25,px));s*=k*g;
 for(int i=0;i<${NRIP};i++){vec4 r=rip[i];float a=t-r.z;if(r.w<=0.0||a<0.0||a>9.0)continue;vec2 d=p-r.xy;float q=length(d)+1e-3,f=a*1.05,x=q-f;float e=exp(-x*x*1.7)*exp(-a*0.42)*smoothstep(0.0,0.25,a)/(1.0+q*0.16)*r.w;s+=d/q*e*cos(x*10.5)*0.42;}
 return s;}`;
  var VS6 = COMMON + `HEIGHT
layout(location=0) in vec2 aP;out vec3 vP;void main(){vP=vec3(aP.x,pool.x,aP.y);gl_Position=VP*vec4(vP,1.0);}`;
  var FS5 = COMMON + `HEIGHT` + LIGHTING + WAVE + `
in vec3 vP;out vec4 o;uniform sampler2D refT;uniform vec4 uV,uMn;
void main(){vec2 p=vP.xz;float gh=hAt(p),dep=pool.x-gh;if(dep<-0.01||p.y<-70.0)discard;vec3 V=eye.xyz-vP;float dist=length(V);V/=dist;float px=dist*misc.x;vec2 s=slope(p,px,dep);vec3 N=normalize(vec3(-s.x,1.0,-s.y));
 float nv=max(dot(N,V),0.015),F=0.035+0.965*pow(1.0-nv,4.2);vec2 uv=gl_FragCoord.xy/uV.xy;vec2 off=-s*vec2(0.42,0.80)*min(1.0,9.0/(dist+3.0))*1.7;float bl=clamp(log2(1.0+px*46.0*uCalm)+length(s)*5.0,0.0,2.6);vec3 R=reflect(-V,N);R.y=abs(R.y)+0.01;vec3 r=uV.z>0.5?textureLod(refT,clamp(uv+off,0.002,0.998),bl).rgb:display(skyCol(R));
 // 日の照り返しは光の向き、月の道は目に見える月の向きで。細かなさざ波の粒を立て、面で白く飛ばさない
 vec3 L=KD.xyz,H=normalize(L+V);float rg=mix(0.10,0.20,smoothstep(0.004,0.05,px)),nh=sat(dot(N,H)),sp=0.0;vec3 g=vec3(0.0);
 if(KC.w<0.99){float sh=mix(1.0,shStat(vP+vec3(0.0,0.05,0.0),vec3(0.0,1.0,0.0)),KD.w);sp=ggx(nh,rg)*(0.02+0.98*pow(1.0-sat(dot(V,H)),5.0))*0.25/max(nv,0.12);g=KC.rgb*sh*sat(L.y*4.0)*min(sp,14.0)*(1.0-KC.w);}
 // 月の道：月の映る所を芯に、手前へ少し広がる縦の帯を、横長のさざ波のきらめきに砕く
 if(KC.w*uMn.w>0.001){vec2 h=normalize(-V.xz),m=normalize(uMn.xz);float sd=h.x*m.y-h.y*m.x,ev=asin(V.y)-asin(uMn.y),wd=0.020+0.085*sat(ev*1.8+0.10),cl=exp(-sd*sd/(wd*wd))*exp(-ev*ev/(ev>0.0?0.075:0.012));vec2 q=vec2(dot(p,m),p.x*m.y-p.y*m.x);float n1=tnm(q*vec2(3.1,0.85)+eye.w*vec2(0.34,0.05)).x,n2=tnm(q*vec2(7.3,2.1)-eye.w*vec2(0.52,-0.07)).y,gn=n1*0.58+n2*0.42;float gl3=smoothstep(0.50,0.70,gn+dot(s,m)*1.6+cl*0.10);g+=${col(0.9, 0.06, 88)}*cl*(0.03+gl3*0.72)*uMn.w*KC.w;}
 // 灯りの照り返しを少し足す（映り込みを使わない画質でも水辺が暖かく見える）
 vec3 b0=display(vec3(0.0));vec3 e=max(display(g*0.9)-b0,0.0);float edge=smoothstep(-0.005,0.035,dep),lip=(1.0-smoothstep(0.004,0.05,dep))*edge;
 vec3 ln=max(display((AU.rgb*1.2+KC.rgb*0.35)*0.75)-b0,0.0);float a=F*edge;o=vec4(r*a+e*edge+ln*lip*0.28,a);}`;
  var VT = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec3 aQ;out vec3 vP;out vec3 vQ;void main(){vP=aP.xyz;vQ=vec3(aP.w,aQ.xy);gl_Position=VP*vec4(vP,1.0);}`;
  var FT = COMMON + LIGHTING + `in vec3 vP,vQ;out vec4 o;uniform vec4 uF;
const vec3 WC=${col(0.5, 0.092, 208)};
// 浅い流れ：下の砂が透けて見え、空の色を薄く映し、縁にだけ細い泡。流れの向きへ伸びた波が滑っていく
float fl(vec2 q){return tnm(q).x*0.55+tnm(rot2(q,0.6)*2.13+7.0).y*0.30+tnm(rot2(q,-0.4)*4.7+3.0).z*0.15;}
void main(){float s=vQ.x,v=vQ.y,len=vQ.z,t=eye.w,sd=uF.w*9.0;float head=uF.x,tail=uF.y;
 float mid=0.34*sin(s*0.83+sd)+0.16*sin(s*1.9+sd*2.3),wd=(0.40+0.20*tnm(vec2(s*0.9,sd)).x)*uF.z,q=(v-mid)/max(wd,0.02),nz=tnm(vec2(s*3.1,v*3.0+sd)).y-0.5;
 float hd=smoothstep(0.0,1.1,head-s-abs(q)*0.5+nz*0.5)*smoothstep(0.0,2.2,s-tail),e=1.0-abs(q)+nz*0.45,a=smoothstep(0.0,0.16,e)*hd*smoothstep(pool.x-0.16,pool.x+0.02,vP.y);if(a<0.01)discard;
 vec2 u=vec2(s*1.6-t*1.9,v*3.4+sd);float n0=fl(u),nx=fl(u+vec2(0.12,0.0))-n0,ny=fl(u+vec2(0.0,0.12))-n0;vec3 V=normalize(eye.xyz-vP),N=normalize(vec3(nx*1.5,1.0,ny*1.5));
 float nv=max(dot(N,V),0.03),F=0.06+0.94*pow(1.0-nv,3.2);vec3 R=reflect(-V,N);R.y=abs(R.y)+0.03;vec3 L=KD.xyz,H=normalize(L+V);float sh=shadowAt(vP,vec3(0.0,1.0,0.0)),dp=smoothstep(0.0,0.75,e);
 vec3 lt=AU.rgb*0.75+KC.rgb*sh*max(L.y,0.1)*1.3+LAMPC*lampAt(vP.xz)*0.10;vec3 c=WC*lt*0.8*dp*0.54;float al=0.54*dp;c+=skyCol(R)*F*0.85;al=max(al,F*0.75);c+=KC.rgb*sh*min(ggx(sat(dot(N,H)),0.16),20.0)*0.030;
 float cr=smoothstep(0.052,0.0,abs(n0-0.5))*smoothstep(0.35,0.75,tnm(vec2(s*0.7-t*0.9,v+sd)).z),ed=smoothstep(0.30,0.06,e)*smoothstep(0.30,0.62,n0+nz*0.4),fr=smoothstep(1.0,0.15,head-s-abs(q)*0.5)*step(head,len+0.5)*smoothstep(0.38,0.62,n0);float fo=max(cr*0.30,max(ed*0.42,fr*0.65));
 c=mix(c,vec3(0.90,0.92,0.90)*(AU.rgb*0.85+KC.rgb*sh*0.55+LAMPC*lampAt(vP.xz)*0.10),fo);al=mix(al,0.92,fo);vec3 k=display(haze(c/max(al,0.02),vP));o=vec4(k*al*a,al*a);}`;
  function makeWater(tx) {
    const H = heightSrc(), fl = (s) => s.replaceAll("HEIGHT", H), pw = new Program("water", fl(VS6), fl(FS5)), pt = new Program("stream", VT, FT), vb = buf(new Float32Array([-104, -70, 44, -70, 44, 44, -104, 44])), va = vao([{ loc: 0, buf: vb, size: 2 }], buf(new Uint16Array([0, 2, 1, 0, 3, 2]), gl.ELEMENT_ARRAY_BUFFER));
    tx.refT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([120, 110, 140, 255]) });
    const S2 = [], R3 = { w: 0, h: 0, fb: null };
    return {
      streams: S2,
      calm: 1,
      on: false,
      R: R3,
      // 映り込みの描き先。w=0 で使わない
      target(w, h) {
        if (R3.w === w && R3.h === h) return;
        if (R3.fb) {
          gl.deleteFramebuffer(R3.fb);
          gl.deleteTexture(R3.t.t);
          gl.deleteRenderbuffer(R3.d);
        }
        R3.w = w;
        R3.h = h;
        R3.fb = null;
        if (!w) return;
        R3.t = tex2D({ w, h, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, min: gl.LINEAR_MIPMAP_LINEAR });
        gl.bindTexture(gl.TEXTURE_2D, R3.t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        R3.fb = gl.createFramebuffer();
        R3.d = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, R3.d);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, R3.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R3.t.t, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R3.d);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        tx.refT = R3.t;
      },
      // 水面で折り返した視点
      mirror(cam, y) {
        const M = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * y, 0, 1], VPm = M4.mul(cam.VP, M);
        return { eye: [cam.eye[0], 2 * y - cam.eye[1], cam.eye[2]], VP: VPm, iVP: M4.inv(VPm), pl: planes(VPm) };
      },
      begin() {
        gl.bindFramebuffer(gl.FRAMEBUFFER, R3.fb);
        gl.viewport(0, 0, R3.w, R3.h);
        gl.clearColor(0.4, 0.35, 0.45, 0);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      },
      end() {
        gl.bindTexture(gl.TEXTURE_2D, R3.t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      },
      // 折れ線 [[x,y,z]…] を幅 hw(m) の帯にする
      addStream(path, hw, seed, H2) {
        const v = [], I = [], K3 = 6;
        let s = 0;
        const n = path.length;
        for (let i = 0; i < n; i++) {
          const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], p = path[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
          if (i) s += Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]);
          for (let k = 0; k <= K3; k++) {
            const u = k / K3 * 2 - 1, x = p[0] + nx * u * hw, z = p[1] + nz * u * hw;
            v.push(x, H2(x, z) + 0.014 - 8e-3 * u * u, z, s, u, 0);
          }
        }
        for (let i = 5; i < v.length; i += 6) v[i] = s;
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < K3; k++) {
          const a = i * (K3 + 1) + k;
          I.push(a, a + K3 + 1, a + 1, a + 1, a + K3 + 1, a + K3 + 2);
        }
        const B = buf(new Float32Array(v)), E2 = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), q = { va: vao([{ loc: 0, buf: B, size: 4, stride: 24 }, { loc: 1, buf: B, size: 2, stride: 24, off: 16 }], E2), B, E: E2, n: I.length, len: s, head: 0, tail: -3, w: 1, seed, path };
        S2.push(q);
        return q;
      },
      drop(q) {
        const i = S2.indexOf(q);
        if (i >= 0) S2.splice(i, 1);
        gl.deleteBuffer(q.B);
        gl.deleteBuffer(q.E);
        gl.deleteVertexArray(q.va);
      },
      draw(w, h) {
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        if (S2.length) {
          const L = pt.use(tx);
          gl.enable(gl.POLYGON_OFFSET_FILL);
          gl.polygonOffset(-1, -2);
          for (const q of S2) {
            gl.uniform4f(L.uF, q.head, q.tail, q.w, q.seed);
            gl.bindVertexArray(q.va);
            gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0);
          }
          gl.disable(gl.POLYGON_OFFSET_FILL);
        }
        if (this.on) {
          const L = pw.use(tx);
          gl.uniform1f(L.uCalm, this.calm);
          gl.uniform4fv(L.uMn, this.moon || [0, 1, 0, 0]);
          gl.uniform4f(L.uV, w, h, R3.fb ? 1 : 0, 0);
          gl.bindVertexArray(va);
          gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    };
  }

  // src/render/flowers.js
  var VS7 = COMMON + `layout(location=0) in vec4 aV;layout(location=1) in vec4 aI;layout(location=2) in vec4 aJ;uniform vec4 uTap[4];out vec3 vP,vN;out vec4 vK;flat out vec4 vH;
vec2 arc(float u,float a,float c){return vec2(sin(a+c*u)-sin(a),cos(a)-cos(a+c*u))/c;}
void main(){float op=bloomAt(aI.xz,aJ.x),s=aJ.y,ph=aJ.z*6.2832;int part=int(aV.w);vec3 b=aI.xyz;if(op<=0.002){gl_Position=vec4(0.0,0.0,-2.0,1.0);return;}
 float gr=smoothstep(0.0,0.45,op),o=smoothstep(0.30,1.0,op),h=s*(0.75+0.9*aJ.w)*gr;float g=gust(b.xz)*0.06+0.03;vec2 sw=wind.xy*g*sin(eye.w*2.1+ph)+wind.xy*g;for(int i=0;i<4;i++){vec4 t=uTap[i];float a=eye.w-t.z;if(t.w>0.0&&a>0.0&&a<4.0){vec2 d=b.xz-t.xy;float q=length(d);float e=exp(-q*q/(t.w*t.w))*exp(-a*1.3)*sin(max(0.0,a*6.5-q*2.0));sw+=d/(q+0.1)*e*0.35;}}
 {vec2 d=b.xz-prn.xz;float q=length(d);sw+=d/(q+0.05)*(1.0-smoothstep(0.12,0.55,q))*0.9;}
 vec3 p,n;float k=0.0;
 if(part<2){float a=aV.x+ph,u=aV.y,v=aV.z,in_=float(part);float th=mix(1.50,mix(0.26,0.80,in_)+0.10*sin(a*3.0+ph),o),c=mix(-0.45,mix(0.62,0.55,in_)+0.18*sin(a*5.0+ph*3.0),o)+0.001,L=s*mix(1.0,0.74,in_);vec2 q=arc(u,1.0,0.001);q=vec2(cos(th)*u+0.5*c*u*u*sin(th)*-1.0,sin(th)*u+0.5*c*u*u*cos(th))*L;float w=L*0.36*pow(u,0.42)*sqrt(max(0.0,1.0-u*u*u*u))*mix(0.55,1.0,o)+L*0.012;vec3 dr=vec3(cos(a),0.0,sin(a)),sd=vec3(-sin(a),0.0,cos(a));float cup=v*v*0.42*w*mix(1.6,1.0,o);p=dr*(q.x+s*0.03)+vec3(0.0,q.y+cup,0.0)+sd*v*w;vec2 tg=normalize(vec2(cos(th)-c*u*sin(th),sin(th)+c*u*cos(th)));n=normalize(vec3(0.0,tg.x,0.0)-dr*tg.y-sd*v*0.75);k=u;p.y+=h;p.xz+=sw*h*1.5;}
 else if(part==2){float a=aV.x;p=vec3(cos(a)*s*0.022,aV.y*h,sin(a)*s*0.022);p.xz+=sw*h*1.5*aV.y*aV.y;n=vec3(cos(a),0.2,sin(a));}
 else if(part==3){float a=aV.x+ph*1.7,u=aV.y,v=aV.z;vec3 dr=vec3(cos(a),0.0,sin(a)),sd=vec3(-sin(a),0.0,cos(a));p=(dr*u*0.95+vec3(0.0,0.55*u-0.62*u*u,0.0)+sd*v*0.16*sin(3.1416*pow(u,0.8)))*s*gr;n=normalize(vec3(0.0,1.0,0.0)-dr*(0.5-1.2*u)-sd*v*0.4);k=u;}
 else{float a=aV.x;p=vec3(cos(a)*aV.z,aV.y,sin(a)*aV.z)*s*0.15;p.y+=h+s*0.03;p.xz+=sw*h*1.5;n=normalize(vec3(cos(a)*aV.z,aV.y,sin(a)*aV.z));}
 vP=b+p;vN=n;vK=vec4(float(part),k,aV.z,op);vH=vec4(aJ.z,aJ.x,aJ.w,0.0);gl_Position=VP*vec4(vP,1.0);}`;
  var FS6 = COMMON + LIGHTING + `in vec3 vP,vN;in vec4 vK;flat in vec4 vH;out vec4 o;
const vec3 A0=${col(0.945, 0.022, 60)},B0=${col(0.83, 0.095, 8)},A1=${col(0.935, 0.03, 285)},B1=${col(0.76, 0.105, 300)},A2=${col(0.945, 0.04, 85)},B2=${col(0.84, 0.105, 55)},A3=${col(0.935, 0.028, 235)},B3=${col(0.77, 0.085, 250)},ST=${col(0.52, 0.09, 135)},LF=${col(0.5, 0.08, 150)},GD=${col(0.82, 0.13, 82)};
void main(){int k=int(vK.x+0.5);vec3 N=normalize(vN),V=normalize(eye.xyz-vP);if(!gl_FrontFacing)N=-N;if(dot(N,V)<0.0&&k<2)N=normalize(N-V*dot(N,V)*1.1);vec3 c;float tr=0.0;
 if(k<2){float g=blm2.x,m=fract(vH.x*7.31)*0.9;int q=int(mod(floor(g+m*min(g,1.0)+0.05),4.0));vec3 a=q==0?A0:q==1?A1:q==2?A2:A3,b=q==0?B0:q==1?B1:q==2?B2:B3;float t=smoothstep(0.15,1.0,vK.y)*0.62+smoothstep(0.5,1.0,abs(vK.z))*0.22;c=mix(a,b,t*(0.7+0.6*vH.z));c=mix(c,GD,smoothstep(0.22,0.0,vK.y)*0.7);c*=0.94+0.10*tnm(vec2(vK.z*3.0,vK.y*0.8)*2.0+vH.xy*20.0).x;tr=0.62;}else if(k==2){c=ST;tr=0.1;}else if(k==3){c=mix(LF,ST,vK.y);tr=0.3;}else c=GD;
 vec3 L=KD.xyz;float nl=dot(N,L),sh=shadowAt(vP,vec3(0.0,1.0,0.0)),df=sat(nl)*(1.0-0.3*tr)+tr*sat(-nl)*0.9+tr*0.22;float ao=k<2?mix(0.72,1.0,vK.y):0.6;vec3 r=c*(KC.rgb*df*sh*(k<2?1.25:1.0)+ambient(N,ao)*1.05+LAMPC*lampAt(vP.xz)*0.015+dynLight(vP,N));r+=c*KC.rgb*sh*pow(1.0-max(dot(N,V),0.0),3.0)*0.20;o=vec4(fin(r,vP),k<2?0.10*KC.w*smoothstep(0.6,1.0,vK.w):0.0);}`;
  function mesh(lod) {
    const v = [], I = [], pet = (part, n, nu, nv, off) => {
      for (let i = 0; i < n; i++) {
        const a = (i + off) / n * Math.PI * 2, b = v.length / 4;
        for (let j = 0; j <= nu; j++) for (let k = 0; k <= nv; k++) v.push(a, j / nu, nv ? k / nv * 2 - 1 : 0, part);
        for (let j = 0; j < nu; j++) for (let k = 0; k < nv; k++) {
          const q = b + j * (nv + 1) + k;
          I.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2);
        }
      }
    };
    if (lod === 0) {
      pet(0, 8, 5, 2, 0);
      pet(1, 6, 4, 2, 0.5);
    } else if (lod === 1) {
      pet(0, 7, 2, 2, 0);
      pet(1, 4, 2, 1, 0.5);
    } else {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2, b = v.length / 4;
        v.push(a, 0.03, 0, 0, a, 0.58, -1.15, 0, a, 0.58, 1.15, 0, a, 1, 0, 0);
        I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const st3 = (n) => {
      const b = v.length / 4;
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2;
        v.push(a, 0, 0, 2, a, 0.55, 0, 2, a, 1, 0, 2);
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
        const q = b + i * 3 + j;
        I.push(q, q + 1, q + 3, q + 3, q + 1, q + 4);
      }
    };
    if (lod < 2) st3(lod ? 3 : 5);
    if (lod === 0) pet(3, 4, 3, 2, 0);
    else if (lod === 1) pet(3, 3, 2, 1, 0);
    if (lod === 0) {
      const b = v.length / 4;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 7; i++) {
        const a = i / 7 * Math.PI * 2, f = j / 2 * 1.5;
        v.push(a, Math.sin(f) * 0.8, Math.cos(f), 4);
      }
      for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) {
        const q = b + j * 8 + i;
        I.push(q, q + 8, q + 1, q + 1, q + 8, q + 9);
      }
    }
    return { v: new Float32Array(v), I: new Uint16Array(I) };
  }
  function makeFlowers(tx, N6 = 26e3) {
    const pr = new Program("flower", VS7, FS6), F = RNG(515), D5 = [], cl2 = [];
    for (let t = 0; t < 3e4 && cl2.length < 620; t++) {
      const x = (F() - 0.5) * 150, z = (F() - 0.5) * 150 + 8, h = W.H(x, z);
      if (h < 0.12 || h > 10) continue;
      const sh2 = Math.exp(-((h - 0.45) ** 2) / 0.5), so = z > 26 && z < 58 && Math.abs(x) < 46 ? 0.55 : 0;
      if (F() > sh2 * 0.9 + so + 0.07) continue;
      cl2.push([x, z, 0.7 + F() * F() * 3.4, F()]);
    }
    for (let t = 0; t < N6 * 12 && D5.length < N6 * 8; t++) {
      const c2 = cl2[F() * cl2.length | 0], a = F() * 6.283, lone = F() < 0.07, q = lone ? c2[2] * (1 + F() * 3) : Math.sqrt(-2 * Math.log(1 - F() * 0.97)) * c2[2] * 0.55, x = c2[0] + Math.cos(a) * q, z = c2[1] + Math.sin(a) * q, h = W.H(x, z);
      if (h < 0.06 || h > 11 || Math.abs(W.S(x, z) - h) > 0.04 || !W.free(x, z)) continue;
      D5.push(x, h - 0.01, z, 0, F(), 0.046 + 0.062 * Math.pow(F(), 1.8), (c2[3] + F() * 0.22) % 1, F());
    }
    const n = D5.length / 8, cells = /* @__PURE__ */ new Map();
    for (let i = 0; i < n; i++) {
      const k = Math.floor(D5[i * 8] / 8) * 1e3 + Math.floor(D5[i * 8 + 2] / 8);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(i);
    }
    const C4 = [...cells.values()].map((L) => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      const d = new Float32Array(L.length * 8);
      L.forEach((i, j) => {
        for (let k = 0; k < 8; k++) d[j * 8 + k] = D5[i * 8 + k];
        x0 = Math.min(x0, D5[i * 8]);
        x1 = Math.max(x1, D5[i * 8]);
        y0 = Math.min(y0, D5[i * 8 + 1]);
        y1 = Math.max(y1, D5[i * 8 + 1]);
        z0 = Math.min(z0, D5[i * 8 + 2]);
        z1 = Math.max(z1, D5[i * 8 + 2]);
      });
      return { d, n: L.length, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 0.5 };
    });
    const M = [0, 1, 2].map((l) => {
      const m = mesh(l), ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW);
      return { ib, n: m.I.length, data: new Float32Array(n * 8), c: 0, va: vao([{ loc: 0, buf: buf(m.v), size: 4 }, { loc: 1, buf: ib, size: 4, stride: 32, div: 1 }, { loc: 2, buf: ib, size: 4, stride: 32, off: 16, div: 1 }], buf(m.I, gl.ELEMENT_ARRAY_BUFFER)) };
    }), tap = new Float32Array(16);
    let ti = 0;
    return {
      count: n,
      all: D5,
      tapAt(x, z, t, r2) {
        tap.set([x, z, t, r2], ti++ % 4 * 4);
      },
      near(x, z, R3) {
        let b = -1, bd = R3 * R3;
        for (let i = 0; i < n; i++) {
          const d = (D5[i * 8] - x) ** 2 + (D5[i * 8 + 2] - z) ** 2;
          if (d < bd) {
            bd = d;
            b = i;
          }
        }
        return b;
      },
      draw(cam, blm, q = 1, bias = 0) {
        if (blm[2] <= 0.01) return 0;
        for (const m of M) m.c = 0;
        let t = 0;
        for (const c2 of C4) {
          const e = Math.hypot(c2.x - blm[0], c2.z - blm[1]) - c2.r;
          if (e > blm[2] || e + 2 * c2.r + 6 < blm[3]) continue;
          if (!cam.sphere(c2.x, c2.y, c2.z, c2.r)) continue;
          const d = Math.max(0, Math.hypot(c2.x - cam.eye[0], c2.y - cam.eye[1], c2.z - cam.eye[2]) - c2.r) * q, l = clamp((d < 4.5 ? 0 : d < 13 ? 1 : 2) + bias, 0, 2), m = M[l];
          m.data.set(c2.d, m.c * 8);
          m.c += c2.n;
        }
        const L = pr.use(tx);
        gl.uniform4fv(L.uTap, tap);
        gl.disable(gl.CULL_FACE);
        for (const m of M) if (m.c) {
          gl.bindBuffer(gl.ARRAY_BUFFER, m.ib);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data.subarray(0, m.c * 8));
          gl.bindVertexArray(m.va);
          gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, m.c);
          t += m.n / 3 * m.c;
        }
        return t;
      }
    };
  }

  // src/render/glow.js
  var VS8 = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec4 aK;uniform highp sampler2D gD;uniform vec2 uA;out vec2 vQ;out vec4 vC;
void main(){int v=gl_VertexID;vec2 q=vec2(float(v&1)*2.0-1.0,float((v>>1)&1)*2.0-1.0);vQ=q;vec3 p=aP.xyz;float d=distance(p,eye.xyz);int g=int(aK.x);float lit=max(lampAt(p.xz),g>0?texelFetch(gD,ivec2((g-1)&255,(g-1)>>8),0).w:0.0);float on=lit*mix(0.25,1.0,misc.w);float px=d*misc.x,R=max(aP.w,px*aK.z);float k=min(1.0,aP.w*aP.w/(R*R)*3.0+0.25);
 vec4 c=VP*vec4(p,1.0);vec3 w=eye.xyz-p;c.z-=0.0;c.xy+=q*R*vec2(uA.x,uA.y);float tw=0.88+0.12*sin(eye.w*(1.3+aK.y*2.0)+aK.y*50.0);float hz=exp(-max(0.0,d-HZ.w)*HZ.x*0.8);vC=vec4(aK.y,on*tw*hz*smoothstep(1.6,3.4,d)*(aK.w)*mix(k,1.0,step(200.0,d)),d,0.0);if(on<0.01)c=vec4(0.0,0.0,-2.0,1.0);gl_Position=c;gl_Position.z-=0.0006*c.w*0.0+min(0.5,d*0.004)*0.02;void(w);}`.replace("void(w);", "");
  var FS7 = COMMON + `in vec2 vQ;in vec4 vC;out vec4 o;const vec3 A=${col(0.84, 0.125, 66)},B=${col(0.88, 0.1, 82)},C=${col(0.8, 0.1, 35)};void main(){float r=length(vQ);if(r>1.0)discard;float a=exp(-r*r*5.0)-0.0067;vec3 c=vC.x<0.6?A:vC.x<0.88?B:C;o=vec4(sqrt(c)*a*vC.y,a*vC.y*0.7);}`;
  function makeGlow(tx, objs) {
    const pr = new Program("glow", VS8, FS7), d = [];
    const L = objs.lamps, at4 = /* @__PURE__ */ new Map();
    for (let i = 0; i < L.length; i += 4) if (L[i + 3] > 0.2) at4.set(i / 4, d.length) && d.push(L[i], L[i + 1], L[i + 2], 0.1 + 0.1 * L[i + 3], 0, i * 0.618 % 1, 2.2, 0.55);
    for (let i = 0; i < objs.n; i++) {
      const t = objs.type(i), p = objs.at(i), far = Math.max(Math.abs(p[0]), Math.abs(p[2])) > 122;
      if (!far || t !== "lamp" && t !== "window" && !(t === "door" && i % 3 === 0)) continue;
      const s = objs.dim(i);
      d.push(p[0], p[1], p[2], Math.max(0.35, Math.min(1.1, s[1] * 0.45)), i + 1, i * 0.7548 % 1, 1.7, t === "lamp" ? 1 : 0.8);
    }
    for (let i = 0; i < objs.n; i++) {
      const t = objs.type(i), p = objs.at(i);
      if (objs.par[i] || !["house", "tower", "shop"].includes(t) || Math.max(Math.abs(p[0]), Math.abs(p[2])) < 122) continue;
      const s = objs.dim(i), y = objs.yaw[i] * Math.PI / 180;
      for (let k = 0; k < (s[1] > 8 ? 3 : 2); k++) {
        const u = ((i * 0.618 + k * 0.37) % 1 - 0.5) * 0.6, f = [Math.sin(-y), -Math.cos(y)], w = s[0];
        d.push(p[0] + Math.cos(y) * u * w - Math.sin(y) * s[2] * 0.52, p[1] + s[1] * (0.35 + 0.22 * k), p[2] - Math.sin(y) * u * w + Math.cos(y) * s[2] * 0.52, 0.45, i + 1, (i * 0.3819 + k * 0.29) % 1, 1.5, 0.65);
        void f;
      }
    }
    const n = d.length / 8, B = buf(new Float32Array(d)), va = vao([{ loc: 0, buf: B, size: 4, stride: 32, div: 1 }, { loc: 1, buf: B, size: 4, stride: 32, off: 16, div: 1 }]);
    return {
      n,
      /* 動く舟のつり灯り */
      shift(i, p) {
        const o = at4.get(i);
        if (o === void 0) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, B);
        gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, new Float32Array(p));
      },
      draw(cam) {
        const L2 = pr.use(tx);
        gl.uniform2f(L2.uA, cam.P[0], cam.P[5]);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-4, -40);
        gl.bindVertexArray(va);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    };
  }

  // src/render/paint.js
  var VS9 = `layout(location=0) in vec4 aI;layout(location=1) in vec4 aJ;out vec2 vQ;flat out vec4 vJ;uniform float uW;void main(){vec2 q=vec2(float(gl_VertexID&1)*2.0-1.0,float((gl_VertexID>>1)&1)*2.0-1.0);vQ=q;vJ=aJ;float c=cos(aI.w),s=sin(aI.w);vec2 p=aI.xy+vec2(q.x*c+q.y*s,-q.x*s+q.y*c)*aI.z;gl_Position=vec4(p/uW*2.0,0.0,1.0);}`;
  var FW = `in vec2 vQ;flat in vec4 vJ;out vec4 o;void main(){float r=length(vQ);o=vec4(vJ.x*smoothstep(1.0,0.25,r),vJ.y*smoothstep(1.0,0.0,r),0.0,0.0);}`;
  var FT2 = `in vec2 vQ;flat in vec4 vJ;out vec4 o;float D(vec2 q){if(vJ.w>0.5){float d=0.0;for(int i=0;i<4;i++){vec2 c=vec2(float(i)*0.36-0.54,0.45-0.42*pow(abs(float(i)-1.5)/1.5,2.0)+0.18);d=max(d,smoothstep(0.24,0.06,length(q-c)));}return max(d,smoothstep(0.46,0.18,length((q-vec2(0.0,-0.22))*vec2(1.0,1.2))));}float a=length((q-vec2(0.0,0.30))*vec2(2.5,1.75)),b=length((q-vec2(0.0,-0.58))*vec2(3.1,3.3));float m=length((q-vec2(0.03,-0.12))*vec2(3.4,1.7));return max(max(smoothstep(1.12,0.72,a),smoothstep(1.12,0.70,b)),smoothstep(1.1,0.7,m)*0.75);}
void main(){vec2 q=vQ*1.15;float e=0.05,d=D(q);vec2 g=vec2(D(q+vec2(e,0.0))-D(q-vec2(e,0.0)),D(q+vec2(0.0,e))-D(q-vec2(0.0,e)))*-0.9;float rim=smoothstep(0.0,0.5,d);float c=cos(vJ.z),s=sin(vJ.z);g=vec2(g.x*c+g.y*s,-g.x*s+g.y*c);float a=rim;o=vec4(g*0.5+0.5,d*0.9,1.0)*vec4(1.0,1.0,1.0,a*vJ.x);o.a=a*vJ.x;}`;
  var Paint = class {
    constructor(tx, cap = 1024) {
      this.pw = new Program("paintWet", VS9, FW);
      this.pt = new Program("paintFoot", VS9, FT2);
      const mk = (n, wrap4, clr) => {
        const t = tex2D({ w: n, h: n, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, wrap: wrap4 }), fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
        gl.clearColor(...clr);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { t, fb, n, clr };
      };
      this.W = mk(1024, gl.CLAMP_TO_EDGE, [0, 0, 0, 0]);
      this.T = mk(1024, gl.REPEAT, [0.502, 0.502, 0, 0]);
      tx.dynT = this.W.t;
      tx.trT = this.T.t;
      this.b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
      gl.bufferData(gl.ARRAY_BUFFER, cap * 32, gl.DYNAMIC_DRAW);
      this.va = vao([{ loc: 0, buf: this.b, size: 4, stride: 32, div: 1 }, { loc: 1, buf: this.b, size: 4, stride: 32, off: 16, div: 1 }]);
      this.d = new Float32Array(cap * 8);
      this.cap = cap;
      this.w = [];
      this.f = [];
      this.fade = 0;
      this.cx = this.cz = null;
      void buf;
    }
    wet(x, z, r, a = 1, g = 0) {
      if (this.w.length < this.cap) this.w.push([x, z, r, 0, a, g, 0, 0]);
    }
    // k 0 靴 1 けもの。z は南向きが正なので、向き yaw（姫の座標）をそのまま使う
    foot(x, z, yaw, r, a = 1, k = 0) {
      const h = TRW / 2, X = ((x + h) % TRW + TRW) % TRW - h, Z = ((z + h) % TRW + TRW) % TRW - h;
      for (const dx of [0, X > h - 0.4 ? -TRW : X < 0.4 - h ? TRW : null]) for (const dz of [0, Z > h - 0.4 ? -TRW : Z < 0.4 - h ? TRW : null]) if (dx !== null && dz !== null && this.f.length < 200) this.f.push([X + dx, Z + dz, r, yaw, a, 0, yaw, k]);
    }
    run(prog, T, L, W2, f) {
      const n = Math.min(L.length, this.cap);
      for (let i = 0; i < n; i++) this.d.set(L[i], i * 8);
      L.splice(0, n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb);
      gl.viewport(0, 0, T.n, T.n);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      f();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d.subarray(0, n * 8));
      const U = prog.use();
      gl.uniform1f(U.uW, W2);
      gl.bindVertexArray(this.va);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
    // 乾かす（k：1回で引く量）
    dry(k) {
      this.w.push([0, 0, DYNW, 0, -k, 0, 0, 0]);
    }
    flush(p) {
      if (this.cx === null) {
        this.cx = Math.floor(p[0] * 2);
        this.cz = Math.floor(p[2] * 2);
      }
      const X = Math.floor(p[0] * 2), Z = Math.floor(p[2] * 2), N6 = TRW * 2, px = this.T.n / N6;
      if (X !== this.cx || Z !== this.cz) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.T.fb);
        gl.enable(gl.SCISSOR_TEST);
        gl.clearColor(...this.T.clr);
        const wipe = (c3, ax) => {
          const k = ((c3 + N6 / 2) % N6 + N6) % N6 * px;
          ax ? gl.scissor(0, k, this.T.n, px) : gl.scissor(k, 0, px, this.T.n);
          gl.clear(gl.COLOR_BUFFER_BIT);
        };
        const sx = Math.sign(X - this.cx), sz = Math.sign(Z - this.cz);
        let c2 = 0;
        while (this.cx !== X && c2++ < N6) {
          this.cx += sx;
          wipe(this.cx + (sx > 0 ? N6 / 2 - 1 : -N6 / 2), 0);
        }
        c2 = 0;
        while (this.cz !== Z && c2++ < N6) {
          this.cz += sz;
          wipe(this.cz + (sz > 0 ? N6 / 2 - 1 : -N6 / 2), 1);
        }
        gl.disable(gl.SCISSOR_TEST);
      }
      if (this.w.length) {
        const neg = this.w.filter((q) => q[4] < 0), pos = this.w.filter((q) => q[4] >= 0);
        this.w.length = 0;
        if (neg.length) {
          for (const q of neg) q[4] = -q[4] * 1;
          this.run(this.pw, this.W, neg, DYNW, () => {
            gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);
            gl.blendFunc(gl.ONE, gl.ONE);
          });
        }
        if (pos.length) this.run(this.pw, this.W, pos, DYNW, () => {
          gl.blendEquation(gl.MAX);
          gl.blendFunc(gl.ONE, gl.ONE);
        });
      }
      if (this.f.length) this.run(this.pt, this.T, this.f, TRW, () => gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  };

  // src/render/parts.js
  var K2 = { dust: 0, drop: 1, leaf: 2, petal: 3, bird: 4, sand: 5 };
  var VS10 = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec4 aK;out vec2 vQ;out vec3 vP,vN;flat out vec4 vK;
vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){int v=gl_VertexID;vec2 q=vec2(float(v&1)*2.0-1.0,float((v>>1)&1)*2.0-1.0);vQ=q;vK=aK;int k=int(aK.x);vec3 V=normalize(eye.xyz-aP.xyz),r=normalize(cross(vec3(0.0,1.0,0.0),V)),u=cross(V,r);vec3 o;vN=V;
 if(k==2||k==3){float a=aK.y;vec3 ax=normalize(vec3(sin(a*1.7),0.8,cos(a*2.3)));vec4 Q=vec4(ax*sin(a*1.5),cos(a*1.5));o=qr(Q,vec3(q.x*0.5,abs(q.x)*0.12,q.y));vN=qr(Q,vec3(0.0,1.0,0.0));}
 else if(k==4){float a=aK.y,f=sin(a*9.0)*0.75;vec3 F=vec3(sin(aK.w),0.0,cos(aK.w)),R=vec3(F.z,0.0,-F.x);o=R*q.x*cos(f)+vec3(0.0,1.0,0.0)*(abs(q.x)*sin(f))+F*(q.y*0.42-abs(q.x)*0.25);vN=vec3(0.0,1.0,0.0);}
 else if(k==1)o=r*q.x*0.50+u*q.y*1.15;
 else o=r*q.x+u*q.y;
 vP=aP.xyz+o*aP.w;gl_Position=VP*vec4(vP,1.0);}`;
  var FS8 = COMMON + LIGHTING + `in vec2 vQ;in vec3 vP,vN;flat in vec4 vK;out vec4 o;const vec3 DU=${col(0.8, 0.075, 72)},LF=${col(0.6, 0.1, 118)},LD=${col(0.68, 0.085, 75)},PT=${col(0.93, 0.045, 10)},BD=${col(0.9, 0.02, 80)},WA=${col(0.8, 0.045, 215)};
void main(){int k=int(vK.x);float r=length(vQ),a=1.0;vec3 c=DU,N=normalize(vN);if(!gl_FrontFacing)N=-N;
 if(k==0){float n=tnm(vQ*1.3+vK.y*9.0).x;a=smoothstep(1.0,0.1,r+(n-0.5)*0.7)*vK.z*0.42;}
 else if(k==5){a=smoothstep(1.0,0.5,r)*vK.z;c=DU*0.95;}
 else if(k==1){a=smoothstep(1.0,0.72,r)*vK.z*(0.22+0.50*smoothstep(0.35,0.95,r));vec3 n=normalize(vec3(vQ,1.0));vec3 q=WA*(AU.rgb*0.7+KC.rgb*0.4)*(0.5+0.7*n.y);float hl=pow(max(0.0,1.0-length(vQ-vec2(-0.25,0.45))*1.9),2.0);q+=KC.rgb*hl*1.2;a=max(a,hl*vK.z);o=vec4(fin(q,vP)*a,a);return;}
 else if(k==2){vec2 q=vQ;a=step(abs(q.x),1.0-q.y*q.y);c=mix(LF,LD,vK.w);}
 else if(k==3){a=step(length(vQ*vec2(1.0,0.9)),1.0);c=mix(PT,PT*vec3(1.0,0.86,0.88),smoothstep(0.0,1.0,vQ.y));}
 else if(k==4){float x=abs(vQ.x),w=0.55*(1.0-x)*(1.0-x*0.3)+0.10;a=step(abs(vQ.y+0.1*x),max(w,(1.0-smoothstep(0.08,0.14,x))*0.95));c=BD*mix(1.0,0.75,x);}
 if(a<0.01)discard;float sh=k==0||k==5?1.0:shStat(vP,vec3(0.0,1.0,0.0));vec3 l=c*(ambient(k==0?vec3(0.0,1.0,0.0):N,1.0)+KC.rgb*mix(1.0,sh,KD.w)*(k==0?0.45:0.25+0.6*abs(dot(N,KD.xyz)))+LAMPC*lampAt(vP.xz)*0.12);a*=k>1&&k<5?min(1.0,vK.z*2.0):1.0;o=vec4(fin(l,vP)*a,a);}`;
  var Parts = class {
    constructor(tx, cap = 1400) {
      this.tx = tx;
      this.cap = cap;
      this.p = [];
      this.pr = new Program("parts", VS10, FS8);
      this.b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
      gl.bufferData(gl.ARRAY_BUFFER, cap * 32, gl.DYNAMIC_DRAW);
      this.d = new Float32Array(cap * 8);
      this.va = vao([{ loc: 0, buf: this.b, size: 4, stride: 32, div: 1 }, { loc: 1, buf: this.b, size: 4, stride: 32, off: 16, div: 1 }]);
    }
    add(k, x, y, z, o = {}) {
      if (this.p.length >= this.cap) return null;
      const q = { k, x, y, z, vx: 0, vy: 0, vz: 0, s: 0.05, g: 0, d: 0.5, t: 0, T: 2, a: Math.random() * 40, w: 1, c: Math.random(), grow: 0, ...o };
      this.p.push(q);
      return q;
    }
    step(dt, wind) {
      const P2 = this.p;
      let n = 0;
      for (const q of P2) {
        q.t += dt;
        if (q.t > q.T) continue;
        if (q.t > 0) {
          if (q.f) q.f(q, dt);
          q.vy -= q.g * dt;
          const e = Math.exp(-q.d * dt), wx = wind[0] * q.w, wz = wind[1] * q.w;
          q.vx = wx + (q.vx - wx) * e;
          q.vz = wz + (q.vz - wz) * e;
          if (q.k === 2 || q.k === 3) q.vy = -0.55 + (q.vy + 0.55) * e;
          else if (q.k !== 1) q.vy *= e;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.z += q.vz * dt;
          q.a += dt * (q.k === 4 ? 1 : 1.6);
          if (q.k !== 0 && q.k !== 4) {
            const h = Math.max(W.H(q.x, q.z), W.pool) + 0.02;
            if (q.y < h) {
              q.y = h;
              if (q.k === 1 || q.k === 5) {
                if (q.hit) q.hit(q);
                continue;
              }
              q.vx = q.vz = q.vy = 0;
              q.w = 0;
              q.a -= dt * 1.6;
            }
          }
        }
        P2[n++] = q;
      }
      P2.length = n;
    }
    draw(cam) {
      const P2 = this.p;
      if (!P2.length) return;
      const e = cam.eye;
      for (const q of P2) q.q = (q.x - e[0]) ** 2 + (q.y - e[1]) ** 2 + (q.z - e[2]) ** 2;
      P2.sort((a, b) => b.q - a.q);
      let n = 0;
      for (const q of P2) {
        if (q.t < 0) continue;
        const u = q.t / q.T;
        this.d.set([q.x, q.y, q.z, q.s * (1 + q.grow * u), q.k, q.a, Math.min(1, u * 8) * (1 - u) ** (q.k === 0 ? 1.5 : 0.6), q.k === 4 ? Math.atan2(q.vx, q.vz) : q.c], n * 8);
        n++;
      }
      if (!n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d.subarray(0, n * 8));
      this.pr.use(this.tx);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.va);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  };

  // src/game/pick.js
  var N2 = 21;
  var Picker = class {
    constructor() {
      this.fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      const c2 = gl.createRenderbuffer(), d = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, c2);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, N2, N2);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, N2, N2);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c2);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.b = new Uint8Array(N2 * N2 * 4);
    }
    // r：指の半径（画面の画素）。返り値：[[番号, 中心からの近さ 0..1], …] 近い順
    at(app2, u, v, w, h, r = 22) {
      const cam = app2.cam, sx = w / (2 * r), sy = h / (2 * r), cx = u * 2 - 1, cy = 1 - v * 2, S2 = [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, 1, 0, -cx * sx, -cy * sy, 0, 1], M = M4.mul(S2, cam.VP);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.viewport(0, 0, N2, N2);
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      app2.town.pick({ pl: planes(M) }, M, cam.eye);
      gl.readPixels(0, 0, N2, N2, gl.RGBA, gl.UNSIGNED_BYTE, this.b);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const m = /* @__PURE__ */ new Map(), c2 = (N2 - 1) / 2;
      for (let j = 0; j < N2; j++) for (let i = 0; i < N2; i++) {
        const o = (j * N2 + i) * 4, g = this.b[o] + this.b[o + 1] * 256;
        if (!g) continue;
        const d = Math.hypot(i - c2, j - c2) / c2;
        if (d > 1.05) continue;
        const q = m.get(g - 1);
        if (q === void 0 || d < q) m.set(g - 1, d);
      }
      return [...m].sort((a, b) => a[1] - b[1]);
    }
  };

  // src/game/rules.js
  var has2 = (k, ...w) => w.some((q) => k.includes(q));
  var BIG = /* @__PURE__ */ new Set(["jar", "moonstone", "well", "trough", "shaduf", "shadoof", "bath", "moon_tower", "yard", "noria", "noria_frame", "aqueduct", "sluice", "sluice_s", "gatehouse", "castellum", "cascade", "divider", "basin", "washsteps", "wheel", "cistern", "stall_jars", "wellhouse", "fountain", "pond", "garden", "stonebridge", "w_leak", "spill"]);
  var GAIN = { big: 0.172, bigFar: 0.07, water: 0.05, thing: 0.03, bit: 0.015, again: 4e-3 };
  var C = (who, verb, n, dl, gap, r = 0) => ({ who, verb, n, dl, gap, r });
  var GREEN = (k) => has2(k, "grass", "reed", "bush", "tuft", "crop", "sprout", "shrub", "flower", "rose", "weed", "frond");
  var STONE = (k) => has2(k, "stone", "peb", "rock", "rubble", "crag", "shell", "cairn");
  function rule(t, k, s, mv = "") {
    const big = BIG.has(k), h = s[1];
    if (t === "door") {
      if (k.startsWith("sluice")) return R("gush", "water", 1, [C("near:any", "seep", 1, 0.5, 0.1, 30), C("near:green", "sway", 5, 0.8, 0.12, 14)]);
      return R("open", "door", 0, [C("parent", "home", 1, 0.1, 0), C("kid:window", "glow", 6, 0.5, 0.18), C("kid:lamp", "light", 2, 0.7, 0.2), C("near:character", "bow", 1, 0.9, 0.3, 14)]);
    }
    if (t === "window") return R("glow", "bell", 0, [C("kid:window", "glow", 8, 0.18, 0.14), C("kid:lamp", "light", 2, 0.8, 0.2), C("near:window", "glow", 5, 0.7, 0.2, 40)]);
    if (t === "lamp") return R("light", "lamp", 0, [C("near:lamp", "light", 5, 0.35, 0.28, 60), C("near:window", "glow", 3, 0.9, 0.2, 30)]);
    if (t === "character") {
      const an = has2(k, "camel", "donkey"), wat = has2(k, "heron", "duck"), sm = !has2(k, "lambboy") && has2(k, "sheep", "lamb", "dog", "fennec", "goat", "cat"), bd = /^bird|dove/.test(k);
      if (bd) return R("flock", "birds", 0, [C("near:tree", "sway", 2, 0.6, 0.3, 40), C("near:character", "bow", 2, 0.9, 0.3, 40)]);
      return R(an ? "beast" : wat || sm ? "hop" : "bow", an ? "camel" : sm ? "baa" : wat ? "chirp" : "hello", 0, [C("near:character", "bow", 3, 0.45, 0.3, 26), C("near:lamp", "light", 1, 0.9, 0.2, 40)]);
    }
    if (t === "tree") return R("sway", "leaves", 0, [C("near:tree", "sway", 4, 0.35, 0.22, 26), C("near:green", "sway", 8, 0.25, 0.08, 9), C("birds", "flock", 1, 0.3, 0)]);
    if (t === "water") return R(big || h > 1.4 ? "gush" : "splash", "water", big || h > 1.4, [C("near:green", "sway", 6, 0.5, 0.1, 14), C("near:character", "bow", 1, 0.9, 0.2, 30)]);
    if (big) return R(mv === "spin" || k === "wheel" ? "spin" : "gush", "water", big, [C("kid:window", "glow", 6, 0.5, 0.16), C("kid:lamp", "light", 3, 0.7, 0.2), C("near:green", "sway", 6, 0.5, 0.1, 14), C("near:character", "bow", 2, 1, 0.25, 22)]);
    if (t === "tower") return R("bell", "tower", 0, [C("kid:window", "glow", 10, 0.2, 0.14), C("kid:door", "open", 1, 0.6, 0), C("kid:lamp", "light", 3, 0.8, 0.2), C("birds", "flock", 1, 0.25, 0), C("near:tower", "bell", 2, 1, 0.6, 400)]);
    if (t === "house") return R("home", "door", 0, [C("kid:door", "open", 2, 0.15, 0.2), C("kid:window", "glow", 8, 0.5, 0.16), C("kid:lamp", "light", 2, 0.7, 0.2), C("near:house", "home", 2, 1.1, 0.35, 60)]);
    if (t === "shop") return R("stall", "stall", 0, [C("kid:lamp", "light", 3, 0.4, 0.2), C("near:prop", "rock", 4, 0.25, 0.14, 7), C("near:character", "bow", 2, 0.6, 0.25, 12), C("near:shop", "stall", 1, 1, 0.3, 40)]);
    if (t === "bridge") return R("lanterns", "steps", 0, [C("kid:lamp", "light", 8, 0.15, 0.2), C("near:lamp", "light", 5, 0.3, 0.25, 80), C("near:character", "bow", 2, 0.9, 0.3, 40)]);
    if (t === "building") return R(has2(k, "tent", "arbor", "pavilion") ? "flap" : "seep", has2(k, "tent") ? "cloth" : "sand", 0, [C("kid:door", "open", 2, 0.2, 0.2), C("kid:window", "glow", 8, 0.4, 0.16), C("kid:lamp", "light", 5, 0.6, 0.2), C("near:stone", "hop", 4, 0.3, 0.12, 16), C("near:lamp", "light", 2, 0.8, 0.3, 60)]);
    if (t === "prop") {
      if (k.includes("dovecote")) return R("flock", "birds", 0, [C("near:tree", "sway", 2, 0.6, 0.3, 40)]);
      if (k.includes("boat") || k === "ship") return R("boat", "wood", 0, [C("kid:lamp", "light", 2, 0.4, 0.2), C("near:prop", "rock", 3, 0.4, 0.2, 12), C("near:green", "sway", 6, 0.5, 0.1, 12)]);
      const cl2 = has2(k, "laundry", "flag", "shade", "awn", "bunting", "streamer", "sail"), pl2 = has2(k, "plant"), sp = mv === "spin" || has2(k, "rotor");
      return R(sp ? "spin" : cl2 ? "flap" : pl2 ? "sway" : "rock", sp ? "wood" : cl2 ? "cloth" : pl2 ? "leaves" : has2(k, "jar", "pot") ? "pot" : "wood", 0, [C("kid:lamp", "light", 1, 0.4, 0.2), C("near:prop", "rock", 4, 0.2, 0.13, 7), C("near:character", "bow", 1, 0.7, 0.2, 14)]);
    }
    const g = GREEN(k), st3 = STONE(k);
    return R(k.startsWith("dove") || k.startsWith("bird") ? "flock" : g ? "sway" : big ? "gush" : st3 ? "hop" : "seep", g ? "grass" : st3 ? "stone" : "sand", big, g ? [C("near:green", "sway", 14, 0.06, 0.05, 7), C("near:tree", "sway", 1, 0.6, 0.2, 12)] : [C("near:stone", "hop", 6, 0.08, 0.07, 6), C("near:any", "seep", 1, 0.4, 0.1, 30)], !big);
  }
  var R = (verb, snd, big, chain, bit = false) => ({ verb, snd, big: !!big, chain, bit });
  var gainOf = (r, far) => r.big ? far ? GAIN.bigFar : GAIN.big : r.snd === "water" ? GAIN.water : r.bit ? GAIN.bit : GAIN.thing;

  // src/game/flow.js
  var Heap = class {
    constructor() {
      this.k = [];
      this.v = [];
    }
    get n() {
      return this.k.length;
    }
    push(k, v) {
      const K3 = this.k, U = this.v;
      let i = K3.length;
      K3.push(k);
      U.push(v);
      while (i) {
        const p = i - 1 >> 1;
        if (K3[p] <= k) break;
        K3[i] = K3[p];
        U[i] = U[p];
        i = p;
      }
      K3[i] = k;
      U[i] = v;
    }
    pop() {
      const K3 = this.k, U = this.v, r = U[0], k = K3.pop(), v = U.pop(), n = K3.length;
      if (n) {
        let i = 0;
        for (; ; ) {
          let c2 = 2 * i + 1;
          if (c2 >= n) break;
          if (c2 + 1 < n && K3[c2 + 1] < K3[c2]) c2++;
          if (K3[c2] >= k) break;
          K3[i] = K3[c2];
          U[i] = U[c2];
          i = c2;
        }
        K3[i] = k;
        U[i] = v;
      }
      return r;
    }
  };
  var N3 = 256;
  var C2 = 0.5;
  var O = N3 / 2;
  var at = (i) => (i - O) * C2;
  var ix = (x) => Math.max(1, Math.min(N3 - 2, Math.round(x / C2 + O)));
  var NB4 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  var Flow = class {
    constructor() {
      const n = N3 * N3;
      this.h = new Float32Array(n);
      this.ok = new Uint8Array(n);
      for (let j = 0; j < N3; j++) for (let i = 0; i < N3; i++) {
        const k = j * N3 + i, x = at(i), z = at(j);
        this.h[k] = W.H(x, z);
        this.ok[k] = W.free(x, z) ? 1 : 0;
      }
      this.s = new Float32Array(n);
      for (let k = 0; k < n; k++) this.s[k] = W.S(at(k % N3), at(k / N3 | 0));
      this.to = new Int32Array(n).fill(-1);
      const D5 = this.D = new Float32Array(n).fill(1e9), H = new Heap();
      for (let j = 1; j < N3 - 1; j++) for (let i = 1; i < N3 - 1; i++) {
        const k = j * N3 + i;
        if (this.h[k] < -1.25 && at(j) > -64 && Math.abs(at(i)) < 45) {
          D5[k] = 0;
          H.push(0, k);
        }
      }
      while (H.n) {
        const k = H.pop(), i = k % N3, j = k / N3 | 0;
        for (const [a, b, l] of NB4) {
          const p = i + a, q = j + b;
          if (p < 1 || q < 1 || p > N3 - 2 || q > N3 - 2) continue;
          const m = q * N3 + p, up = this.h[k] - this.h[m], c2 = D5[k] + l * C2 * (1 + Math.max(0, up) * 14 + (this.ok[m] ? 0 : 2.2) + 0.5 * ((p * 73856093 ^ q * 19349663) & 255) / 255);
          if (c2 < D5[m] - 1e-4) {
            D5[m] = c2;
            this.to[m] = k;
            H.push(c2, m);
          }
        }
      }
    }
    // (x,z) から泉の底まで。滑らかにした点の列
    path(x, z, stopY = -1.3) {
      let k = ix(z) * N3 + ix(x);
      const P2 = [[x, z]];
      let g = 0;
      while (this.to[k] >= 0 && g++ < 900) {
        k = this.to[k];
        P2.push([at(k % N3), at(k / N3 | 0)]);
        if (this.h[k] < stopY) break;
      }
      return smooth(P2);
    }
    // らくだの通れる広い道：まわりの升も空いていて、頭の上が高い所
    wide() {
      const w = this.okW = new Uint8Array(N3 * N3), low = (x, z) => {
        const c2 = W.ceil, b = W.block;
        if (!c2 || !b) return false;
        const i = Math.round(x / b.c + b.o), j = Math.round(z / b.c + b.o);
        if (i < 1 || j < 1 || i > b.N - 2 || j > b.N - 2) return false;
        const k = j * b.N + i;
        return c2.h[k] - W.S(x, z) < 2.6;
      };
      for (let j = 2; j < N3 - 2; j++) for (let i = 2; i < N3 - 2; i++) {
        const k = j * N3 + i;
        let v = this.ok[k];
        for (const [a, b] of NB4) if (v && !this.ok[k + a + b * N3]) v = 0;
        if (v && low(at(i), at(j))) v = 0;
        w[k] = v;
      }
    }
    // 姫の道さがし：近くの歩ける升へ寄せてから A*
    snap(x, z, R3 = 14, ok = null, M = this.ok) {
      const i0 = ix(x), j0 = ix(z);
      let b = -1, bd = 1e9;
      for (let r = 0; r <= R3 && b < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const p = i0 + i, q = j0 + j;
        if (p < 1 || q < 1 || p > N3 - 2 || q > N3 - 2) continue;
        const k = q * N3 + p;
        if (!M[k] || ok && !ok(k)) continue;
        const d = (at(p) - x) ** 2 + (at(q) - z) ** 2;
        if (d < bd) {
          bd = d;
          b = k;
        }
      }
      return b;
    }
    walk(a, b, deep = 0.5, wide = false) {
      const M = wide ? this.okW : this.ok, ok = (k) => W.pool - this.s[k] < deep, s = this.snap(a[0], a[1], wide ? 14 : 8, null, M), t = this.snap(b[0], b[1], 24, ok, M);
      if (s < 0 || t < 0) return null;
      const n = N3 * N3, G2 = this.G || (this.G = new Float32Array(n)), F = this.F || (this.F = new Int32Array(n));
      G2.fill(1e9);
      G2[s] = 0;
      F[s] = -1;
      const H = new Heap(), ti = t % N3, tj = t / N3 | 0, e = (k) => Math.hypot(k % N3 - ti, (k / N3 | 0) - tj) * C2;
      H.push(e(s), s);
      let c2 = 0, best = s, bh = e(s);
      while (H.n && c2++ < 3e4) {
        const k = H.pop(), i = k % N3, j = k / N3 | 0;
        if (k === t) {
          best = t;
          break;
        }
        const hh = e(k);
        if (hh < bh) {
          bh = hh;
          best = k;
        }
        for (const [p, q, l] of NB4) {
          const x = i + p, y = j + q;
          if (x < 1 || y < 1 || x > N3 - 2 || y > N3 - 2) continue;
          const m = y * N3 + x;
          if (!M[m] || Math.abs(this.s[m] - this.s[k]) > (wide ? 0.32 : 0.42) * l || p && q && (!M[j * N3 + x] || !M[y * N3 + i])) continue;
          if (!ok(m) && ok(k)) continue;
          const g = G2[k] + l * C2;
          if (g < G2[m] - 1e-4) {
            G2[m] = g;
            F[m] = k;
            H.push(g + e(m), m);
          }
        }
      }
      const P2 = [];
      for (let k = best; k >= 0; k = F[k]) P2.push([at(k % N3), at(k / N3 | 0)]);
      P2.reverse();
      if (best === t && P2.length > 1 && !wide && W.free(b[0], b[1]) && W.pool - W.S(b[0], b[1]) < deep) P2[P2.length - 1] = [b[0], b[1]];
      return P2.length > 1 ? this.pull(P2, wide ? M : null) : null;
    }
    // 角を引っぱって、まっすぐ歩ける所は直線にする
    pull(P2, M) {
      const see = (a, b) => {
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.2);
        let h = W.S(a[0], a[1]);
        for (let i2 = 1; i2 <= n; i2++) {
          const x = a[0] + (b[0] - a[0]) * i2 / n, z = a[1] + (b[1] - a[1]) * i2 / n, y = W.S(x, z);
          if ((M ? !M[ix(z) * N3 + ix(x)] : !W.free(x, z)) || Math.abs(y - h) > 0.24) return false;
          h = y;
        }
        return true;
      };
      const o = [P2[0]];
      let i = 0;
      while (i < P2.length - 1) {
        let j = Math.min(P2.length - 1, i + 40);
        while (j > i + 1 && !see(P2[i], P2[j])) j = i + (j - i >> 1) + (j - i >> 1 ? 0 : 1);
        o.push(P2[j]);
        i = j;
      }
      return o;
    }
  };
  var smooth = (P2) => {
    let q = P2;
    for (let r = 0; r < 6; r++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + p[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + p[1] * 2 + q[i + 1][1]) / 4] : p);
    return q;
  };

  // src/game/ferry.js
  var N4 = 256;
  var C3 = 0.5;
  var O2 = N4 / 2;
  var at2 = (i) => (i - O2) * C3;
  var ix2 = (x) => clamp(Math.round(x / C3 + O2), 1, N4 - 2);
  var qy4 = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)];
  var SEAT = [-1.676, 0.262, 0];
  var DECK = 0.1;
  var Ferry = class {
    constructor(g) {
      this.g = g;
      const A = this.A = g.app, o = this.o = g.o, f = this.f = A.floats.filter((q) => q.boat && q.ride.length).sort((a2, b) => b.ride.length - a2.ride.length)[0];
      this.st = "home";
      if (!f) return;
      this.id = f.g;
      const B = A.bnd.get(f.g), a = 2 * Math.atan2(B.q[1], B.q[3]);
      this.p0 = B.p.slice();
      this.y0 = wrapA(a);
      this.x = B.p[0];
      this.z = B.p[2];
      this.y = this.y0;
      this.v = 0;
      this.w = 0;
      this.bob = 0;
      this.q = qy4(this.y);
      const iq = Q.yaw(-this.y0);
      this.on = f.ride.map((i) => {
        const b = A.bnd.get(i), y = 2 * Math.atan2(b.q[1], b.q[3]);
        return { i, inst: b.inst, l: Q.rot(iq, V.sub(b.p, B.p)), y: wrapA(y - this.y0) };
      });
      this.inst = B.inst;
      this.lamp = -1;
      let bd = 3.6;
      for (let k = 0; k < o.lamps.length; k += 4) {
        const d = V.sub([o.lamps[k], o.lamps[k + 1], o.lamps[k + 2]], B.p), l = Q.rot(iq, d), e = Math.abs(l[2]);
        if (Math.hypot(...d) < bd && e < 0.5 && l[0] > 2) {
          this.lamp = k / 4;
          this.ll = l;
        }
      }
      this.all = [...B.inst, ...this.on.flatMap((q) => q.inst)];
    }
    // 舟の向き：y は形の回転。舳先の向き h は h = y − 90°
    dir(y = this.y) {
      return [-Math.cos(y), Math.sin(y)];
    }
    pt(l, x = this.x, z = this.z, y = this.y) {
      const c2 = Math.cos(y), s = Math.sin(y);
      return [x + c2 * l[0] + s * l[2], l[1], z - s * l[0] + c2 * l[2]];
    }
    // ---- 水面の地図（はじめて使う時に作る）：舟の通れる升と、岸からの遠さ
    chart() {
      if (this.clr) return;
      const n = N4 * N4, bad = new Uint8Array(n), fl = this.A.floats.filter((f) => f.g !== this.id).map((f) => {
        const b = this.A.bnd.get(f.g);
        return [(b.lo[0] + b.hi[0]) / 2, (b.lo[2] + b.hi[2]) / 2, f.boat ? 1.1 : 0.4, b.q, f.boat ? Math.max(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) / 2 : 0.3];
      });
      this.wet = (x, z, d = 0.12) => {
        const h = W.H(x, z);
        if (h > -d || W.S(x, z) - h > 0.06) return false;
        const b = W.block;
        if (b) {
          const i = Math.round(x / b.c + b.o), j = Math.round(z / b.c + b.o);
          if (i > 0 && j > 0 && i < b.N && j < b.N && b.h[j * b.N + i] > 0.05) return false;
        }
        for (const f of fl) if (Math.hypot(x - f[0], z - f[1]) < f[4] + f[2] * 0.3) return false;
        return true;
      };
      for (let j = 0; j < N4; j++) for (let i = 0; i < N4; i++) bad[j * N4 + i] = Math.abs(at2(i)) < 58 && Math.abs(at2(j)) < 58 && this.wet(at2(i), at2(j), 0.34) ? 0 : 1;
      const D5 = (this.clr = new Float32Array(n)).fill(1e3);
      for (let k = 0; k < n; k++) if (bad[k]) D5[k] = 0;
      const s2 = Math.SQRT2;
      for (let j = 1; j < N4 - 1; j++) for (let i = 1; i < N4 - 1; i++) {
        const k = j * N4 + i;
        D5[k] = Math.min(D5[k], D5[k - 1] + 1, D5[k - N4] + 1, D5[k - N4 - 1] + s2, D5[k - N4 + 1] + s2);
      }
      for (let j = N4 - 2; j > 0; j--) for (let i = N4 - 2; i > 0; i--) {
        const k = j * N4 + i;
        D5[k] = Math.min(D5[k], D5[k + 1] + 1, D5[k + N4] + 1, D5[k + N4 + 1] + s2, D5[k + N4 - 1] + s2);
      }
      for (let k = 0; k < n; k++) D5[k] *= C3;
      const e = this.pt([4.2, 0, 0], this.p0[0], this.p0[2], this.y0), s = this.cell(e[0], e[2]);
      this.sea = new Uint8Array(n);
      if (s >= 0) {
        const q = [s];
        this.sea[s] = 1;
        while (q.length) {
          const k = q.pop();
          for (const d of [1, -1, N4, -N4]) if (!this.sea[k + d] && D5[k + d] >= 1.45) {
            this.sea[k + d] = 1;
            q.push(k + d);
          }
        }
      }
      this.docks = [];
      for (let j = 4; j < N4 - 4; j += 2) for (let i = 4; i < N4 - 4; i += 2) {
        const x = at2(i), z = at2(j);
        if (!W.free(x, z)) continue;
        const y = W.S(x, z);
        if (y < -0.13 || y > 0.75) continue;
        let near = 0;
        for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4], [6, 6], [-6, 6], [6, -6], [-6, -6]]) near |= this.clr[Math.min(n - 1, Math.max(0, (j + b) * N4 + i + a))] > 0;
        if (!near) continue;
        const d = this.berth(x, y, z);
        if (d) this.docks.push(d);
      }
    }
    cell(x, z, R3 = 12, min = 1.45) {
      const i0 = ix2(x), j0 = ix2(z);
      let b = -1, bd = 1e9;
      for (let r = 0; r <= R3; r++) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const p = i0 + i, q = j0 + j;
          if (p < 1 || q < 1 || p > N4 - 2 || q > N4 - 2) continue;
          const k = q * N4 + p;
          if (this.clr[k] < min || this.sea && !this.sea[k]) continue;
          const d = (at2(p) - x) ** 2 + (at2(q) - z) ** 2;
          if (d < bd) {
            bd = d;
            b = k;
          }
        }
        if (b >= 0 && r > 1) break;
      }
      return b;
    }
    berth(x, y, z) {
      let best = null;
      for (let a = 0; a < 16; a++) {
        const th = a / 16 * TAU;
        for (const s of [0.98, -0.98]) {
          const l = [-1.72, 0, s], c2 = Math.cos(th), q = Math.sin(th), X = x - (c2 * l[0] + q * l[2]), Z = z - (-q * l[0] + c2 * l[2]);
          let ok = true, m = 0;
          for (let u = -2.2; u <= 2.75 && ok; u += 0.45) for (const v of [-0.62, 0, 0.62]) {
            const p = this.pt([u, 0, v * Math.min(1, 1.35 - Math.abs(u) * 0.28)], X, Z, th);
            if (!this.wet(p[0], p[2], u < -1.5 ? -0.04 : u < -0.7 ? 0.07 : 0.15)) {
              ok = false;
              break;
            }
            m += Math.min(1, -W.H(p[0], p[2]));
          }
          if (!ok) continue;
          const e = this.pt([4, 0, 0], X, Z, th), k = this.cell(e[0], e[2], 3);
          if (k < 0) continue;
          const sc = m * 0.05 + (y > 0.3 ? 1.5 : 0) + sstep(-0.13, 0.02, y);
          if (!best || sc > best.sc) best = { x: X, z: Z, y: th, px: x, pz: z, sc, out: [e[0], e[2]] };
        }
      }
      return best;
    }
    // 水の道：岸から離れた所を好む
    route(a, b) {
      const s = this.cell(a[0], a[1]), t = this.cell(b[0], b[1], 40);
      if (s < 0 || t < 0) return null;
      const G2 = this.G || (this.G = new Float32Array(N4 * N4)), F = this.Fr || (this.Fr = new Int32Array(N4 * N4));
      G2.fill(1e9);
      G2[s] = 0;
      F[s] = -1;
      const H = /* @__PURE__ */ new Map(), ti = t % N4, tj = t / N4 | 0;
      let open = [[0, s]], c2 = 0;
      const h = (k) => Math.hypot(k % N4 - ti, (k / N4 | 0) - tj) * C3;
      void H;
      while (open.length && c2++ < 2e4) {
        let m = 0;
        if (open.length > 600) {
          open.sort((p, q) => p[0] - q[0]);
          open = open.slice(0, 500);
        }
        for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
        const k = open.splice(m, 1)[0][1];
        if (k === t) break;
        for (const [p, q, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) {
          const j = k + p + q * N4;
          if (!this.sea[j]) continue;
          const g = G2[k] + l * C3 * (1 + 1.6 * sstep(4, 1.4, this.clr[j]));
          if (g < G2[j] - 1e-4) {
            G2[j] = g;
            F[j] = k;
            open.push([g + h(j), j]);
          }
        }
      }
      if (G2[t] > 1e8) return null;
      const P2 = [];
      for (let k = t; k >= 0; k = F[k]) P2.push([at2(k % N4), at2(k / N4 | 0)]);
      P2.reverse();
      return smooth2(P2);
    }
  };
  Object.defineProperties(Ferry.prototype, Object.getOwnPropertyDescriptors({
    // d：着く場所 {x,z,y,out} または水面の一点 {x,z}
    plan(d, vmax) {
      this.chart();
      const from = this.berthed ? this.berthed.out : [this.x, this.z], to = d.out || [d.x, d.z], R3 = this.route(from, to);
      if (!R3) return false;
      const P2 = [[this.x, this.z], ...this.berthed ? R3 : R3.slice(1)];
      if (d.out) P2.push([d.x, d.z]);
      const c2 = [0];
      for (let i = 1; i < P2.length; i++) c2.push(c2[i - 1] + Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1]));
      this.go = { P: P2, c: c2, L: c2[c2.length - 1], s: 0, k: 0, d, vmax, y0: this.berthed ? this.y : null, end: d.out ? d.y : null };
      this.berthed = null;
      return true;
    },
    along(s) {
      const g = this.go;
      while (g.k < g.c.length - 2 && g.c[g.k + 1] < s) g.k++;
      const a = g.P[g.k], b = g.P[Math.min(g.P.length - 1, g.k + 1)], l = g.c[g.k + 1] - g.c[g.k] || 1, u = clamp((s - g.c[g.k]) / l, 0, 1);
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), b[0] - a[0], b[1] - a[1]];
    },
    // 進む。着いたら true
    step(dt) {
      const g = this.go;
      if (!g) {
        this.v += (0 - this.v) * (1 - Math.exp(-dt * 1.5));
        return true;
      }
      const rem = g.L - g.s, k0 = g.k, q = this.along(Math.min(g.L, g.s + 1.6));
      g.k = k0;
      let ty = Math.atan2(q[3], -q[2]);
      if (g.y0 !== null && g.s < 3.4) ty = g.y0;
      if (g.end !== null && rem < 4.6) ty = g.end;
      const e = wrapA(ty - this.y), wm = 0.75, wt = clamp(e * 1.6, -wm, wm);
      this.w += clamp(wt - this.w, -dt * 0.9, dt * 0.9);
      this.y = wrapA(this.y + this.w * dt);
      const slow = 1 - 0.86 * sstep(0.45, 1.5, Math.abs(e)), vt = Math.min(g.vmax * slow, 0.16 + rem * 0.62);
      this.v += clamp(vt - this.v, -dt * 1.4, dt * 0.8);
      g.s = Math.min(g.L, g.s + this.v * dt);
      const p = this.along(g.s);
      this.x = p[0];
      this.z = p[1];
      if (rem < 0.03 && (g.end === null || Math.abs(e) < 0.03)) {
        this.go = null;
        this.v = 0;
        if (g.d.out) {
          this.berthed = g.d;
          this.x = g.d.x;
          this.z = g.d.z;
        }
        return true;
      }
      return false;
    },
    get home() {
      const o = this.pt([4.4, 0, 0], this.p0[0], this.p0[2], this.y0);
      return { x: this.p0[0], z: this.p0[2], y: this.y0, out: [o[0], o[2]], home: 1 };
    },
    get active() {
      return this.st !== "home";
    },
    get aboard() {
      return this.st === "board" || this.st === "sail" || this.st === "land" || this.st === "off";
    },
    // ---- 呼ぶ：姫と舟の両方にとって近い岸で待ち合わせる
    call() {
      if (!this.f || this.g.pt > (this.rode === this.g.round ? 34 : 62) && this.st !== "come" && this.st !== "wait") return false;
      const g = this.g, p = this.A.pos;
      this.chart();
      if (this.st === "come" || this.st === "wait") {
        this.meet();
        return true;
      }
      if (this.st !== "home" && this.st !== "return") return this.aboard;
      if (this.st === "home") this.berthed = this.home;
      const C4 = this.docks.map((d2) => {
        const a = Math.hypot(d2.px - p[0], d2.pz - p[2]) / 1.9, b = Math.hypot(d2.out[0] - this.x, d2.out[1] - this.z) * 1.2 / 2.6 + 3;
        return [Math.max(a, b) + a * 0.45 + 7 * this.reeds(d2), d2];
      }).sort((a, b) => a[0] - b[0]);
      let d = null;
      for (const [, q] of C4.slice(0, 14)) {
        if (Math.hypot(q.px - p[0], q.pz - p[2]) < 0.8) {
          d = q;
          break;
        }
        const w = g.flow.walk([p[0], p[2]], [q.px, q.pz], 0.16);
        if (w && Math.hypot(w[w.length - 1][0] - q.px, w[w.length - 1][1] - q.pz) < 0.6) {
          d = q;
          break;
        }
      }
      if (!d || !this.plan(d, 2.9)) return false;
      this.st = "come";
      this.t = 0;
      this.dock = d;
      if (!this.away) {
        this.away = 1;
        this.A.town.skip = new Set(this.all);
        this.A.shadowPatch([this.p0[0], 0.6, this.p0[2]], 5);
      }
      this.g.audio("oar");
      this.meet();
      return true;
    },
    meet() {
      const d = this.dock, g = this.g;
      this.ready = 0;
      const f = () => {
        const q = this.A.pos;
        if (Math.hypot(q[0] - d.px, q[2] - d.pz) < 1.2) this.ready = 1;
      }, p = this.A.pos;
      if (Math.hypot(p[0] - d.px, p[2] - d.pz) < 0.35) {
        g.goal = null;
        f();
      } else g.life.leave(() => {
        if (!g.walkTo(d.px, d.pz, { then: f, deep: 0.16 })) f();
      });
    },
    // ---- 乗る・渡る・降りる
    seat() {
      const h = Math.atan2(-Math.cos(this.y), Math.sin(this.y)), p = this.world([SEAT[0], SEAT[1], 0]), f = this.world([SEAT[0] - 0.5, DECK, 0]);
      return { x: p[0], y: p[1], z: p[2], yaw: h, floor: f[1] };
    },
    world(l) {
      const r = Q.rot(this.q, l);
      return [this.x + r[0], this.bob + r[1], this.z + r[2]];
    },
    far() {
      const p = this.dock, C4 = this.docks.map((d) => {
        const a = Math.hypot(d.px - p.px, d.pz - p.pz);
        return [Math.abs(a - 24) - (d.py > 0.3 ? 3 : 0) + Math.random() * 5, d];
      }).sort((a, b2) => a[0] - b2[0]);
      let b = p, bs = -1;
      for (const [, d] of C4.slice(0, 14)) {
        const s = this.open(d);
        if (s > bs + 0.06 && this.route(p.out, d.out)) {
          b = d;
          bs = s;
          if (s > 0.98) break;
        }
      }
      return b;
    },
    // 乗り降りの場所と視点のあいだに、丈の高いアシがどれだけあるか（0..1）
    reeds(d) {
      const R3 = this.rd || (this.rd = Array.from({ length: this.o.n }, (_, i) => i).filter((i) => /reed/.test(this.o.name(i))).map((i) => this.o.at(i)));
      let n = 0;
      for (const q of R3) {
        const x = q[0] - d.px, z = q[2] - d.pz, t = clamp(z * 0.99 - x * 0.12, 0, 4.5);
        if (Math.hypot(x + 0.12 * t, z - 0.99 * t) < 0.75) n++;
      }
      return Math.min(1, n / 3);
    },
    // 岸に着いた時の画に、物がかぶらないか（0..1）
    open(d) {
      const bt = this.bt || (this.bt = Array.from({ length: this.o.n }, (_, i) => i).filter((i) => !this.o.par[i] && i !== this.id && /boat|ship|camel|donkey|horse|tent|post/.test(this.o.name(i)) && !this.g.far[i]).map((i) => this.o.at(i)));
      let n = bt.some((q) => Math.hypot(q[0] - d.px, q[2] - d.pz) < 4.6 || Math.hypot(q[0] - d.out[0], q[2] - d.out[1]) < 3.6) ? -9 : 0, c2 = 0;
      for (const a of [-0.12, 0.25, -0.5]) for (let t = 0.8; t < 8; t += 0.5) {
        c2++;
        if (this.A.cam.free([d.px + Math.sin(a) * t, 1 + 0.13 * t, d.pz + Math.cos(a) * t]) >= 0) n++;
      }
      return n / c2 - 0.5 * this.reeds(d);
    },
    // 触った水面へ向かう
    to(x, z) {
      if (this.st !== "sail" || this.land) return false;
      const k = this.cell(x, z, 60);
      if (k < 0) return false;
      if (this.plan({ x: at2(k % N4), z: at2(k / N4 | 0) }, 1.75)) {
        this.tgt = "free";
        this.rest = 0;
      }
      return true;
    },
    // 触った岸の近くに着ける。降りたら f
    ashore(x, z, f) {
      if (this.st === "off") {
        this.then = f;
        return;
      }
      if (this.st === "board") {
        const L = this.g.life;
        if (this.A.rig.sk < 0.42) {
          this.st = "off";
          L.cur.out = 1;
          L.cur.busy = 0;
          L.next = f;
          if (L.cam) L.free();
        } else this.late = [x, z, f];
        return;
      }
      const C4 = this.docks.map((d) => [Math.hypot(d.px - x, d.pz - z) + Math.hypot(d.out[0] - this.x, d.out[1] - this.z) * 0.15, d]).sort((a, b) => a[0] - b[0]);
      for (const [, d] of C4.slice(0, 8)) {
        if (this.berthed === d) {
          this.dock = d;
          this.then = f;
          this.land = 1;
          this.go = null;
          return;
        }
        if (this.plan(d, 1.7)) {
          this.dock = d;
          this.then = f;
          this.land = 1;
          return;
        }
      }
    },
    update(dt) {
      const A = this.A, g = this.g;
      if (!this.f || this.st === "home") return;
      this.t += dt;
      const L = g.life, arrived = this.step(dt), T = A.time;
      this.bob = 0.012 * Math.sin(T * 1.1 + this.x * 3);
      const y = qy4(this.y), k = clamp(this.v / 1.4, 0, 1);
      this.q = Q.mul(Q.mul(y, Q.axis([1, 0, 0], 0.016 * Math.sin(T * 1.15) - this.w * 0.05)), Q.axis([0, 0, 1], 0.01 * Math.sin(T * 0.83 + 1) - 0.012 * k));
      this.k = (this.k || 0) + (clamp(this.v * 1.4 + Math.abs(this.w) * 1.4, 0, 1) - (this.k || 0)) * (1 - Math.exp(-dt * 2.5));
      this.ph = (this.ph || 0) + dt * 2.35 * this.k;
      const face = this.st === "home" ? 0 : 1;
      this.fk = clamp((this.fk || 0) + (face ? dt : -dt) * 0.8, 0, 1);
      this.write();
      if (this.k > 0.35 && (this.rt = (this.rt || 0) - dt) < 0) {
        this.rt = 1.15;
        const s = this.world([2.1, 0, 0.35 * (this.sd = -(this.sd || 1))]);
        g.ring(s[0], s[2], 0.45);
        g.audio("oar");
        const b = this.world([0.7, 0, -1.25]);
        g.ring(b[0], b[2], 0.4);
      }
      if (this.st === "come") {
        if (arrived) {
          this.st = "wait";
          this.wt = 0;
        }
      } else if (this.st === "wait") {
        this.wt += dt;
        if (this.ready && !L.cur) this.board();
        else if (this.wt > 14 || !g.goal && this.wt > 5 && !this.ready) this.back();
      } else if (this.st === "board") {
        this.hold();
        if (A.rig.sk >= 1) {
          this.st = "sail";
          this.t = 0;
          this.land = 0;
          this.dest = this.far();
          const m = this.cell(0, 24, 30);
          this.tgt = "mid";
          this.rest = 0;
          if (this.late) {
            const q = this.late;
            this.late = null;
            this.next = null;
            this.ashore(...q);
          } else if (this.next) {
            const n = this.next;
            this.next = null;
            n();
          } else if (!this.plan({ x: at2(m % N4), z: at2(m / N4 | 0) }, 1.7)) this.ashore(this.dock.px, this.dock.pz, null);
        }
      } else if (this.st === "sail") {
        this.hold();
        if (this.land) {
          if (arrived && this.berthed) {
            this.st = "off";
            this.g.emit("walk");
            const d = this.dock;
            L.cur.out = 1;
            L.cur.busy = 0;
            L.next = this.then;
            this.then = null;
            if (L.cam) L.free();
            A.rig.seat.T = 1.9;
            const a = this.world([SEAT[0], 0, 0]);
            L.cur.exit = { x: d.px / PS, z: d.pz / PS, yaw: Math.atan2(d.px - a[0], d.pz - a[2]) };
          }
        } else if (arrived) {
          this.rest += dt;
          if (this.rest > (this.tgt === "mid" ? 2.5 : 5)) this.ashoreAt(this.dest);
        }
        if (!this.land && this.g.pt > 74) this.ashoreAt(this.dest);
        if (!this.land && this.t > 44) this.ashore(this.x, this.z, null);
      } else if (this.st === "off") {
        this.hold();
        if (!L.cur) this.back();
      } else if (this.st === "return") {
        if (arrived) this.dockHome();
      }
    },
    ashoreAt(d) {
      if (this.plan(d, 1.75)) {
        this.dock = d;
        this.land = 1;
        this.then = null;
      } else this.ashore(this.x, this.z, null);
    },
    board() {
      const L = this.g.life, s = this.seat();
      this.st = "board";
      this.rode = this.g.round;
      this.late = null;
      L.cur = { n: "ferry", spot: s, t: 0, k: 0, obj: {}, walk: 1 };
      this.g.goal = null;
      this.g.act = null;
      L.sitDown({ kind: "chair", ...s, fx: this.dock.px, fz: this.dock.pz, ex: { T: 1.9, hop: 0.34, lift: 0.62, seq: 1, reach: 0.2 } });
      A_audio(this, "wood");
      const F = this.A.fox;
      F.rf = F.p.slice();
      F.rt = 0;
      F.path = null;
      const self2 = this;
      const h = s.yaw, yw = [1.2, -1.2].map((a) => wrapA(h + a)).sort((a, b) => Math.abs(wrapA(a + 0.12)) - Math.abs(wrapA(b + 0.12)))[0];
      L.view({ yaw: yw, pitch: 0.17, dist: 6.6, turn: (y) => self2.turn(y), follow: () => self2.world([-0.75, 1.65, 0]) });
    },
    // 舳先や船頭のかげに姫が入らない向きへ、ゆっくり回る（指で回したら、もう触らない）
    turn(y) {
      const th = wrapA(y - this.seat().yaw), a = Math.abs(th), s = th < 0 ? -1 : 1;
      return a < 0.85 ? s * (0.85 - a) * 1.4 : a > 2.05 ? -s * (a - 2.05) * 1.4 : 0;
    },
    hold() {
      const S2 = this.A.rig.seat;
      if (!S2) return;
      const s = this.seat(), u = 1 / PS;
      S2.x = s.x * u;
      S2.y = s.y * u;
      S2.z = s.z * u;
      S2.yaw = s.yaw;
      S2.floor = s.floor * u;
      S2.gx = S2.x;
      S2.gz = S2.z;
      S2.gy = S2.floor;
      S2.floorAt = (x, z) => {
        const l = Q.rot(Q.yaw(-this.y), [x * PS - this.x, 0, z * PS - this.z]), b = 0.8 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(l[0]) / 2.9, 2.6)), 0.75), a = Math.min(1, Math.abs(l[0]) / 2.95);
        const in_ = Math.abs(l[2]) < b + 0.02 && a < 1, th = Math.abs(l[0] - SEAT[0]) < 0.12 && Math.abs(l[2]) < b * 0.9;
        return (in_ ? th ? SEAT[1] : -0.13 + 1.3 * Math.pow(a, 3) + 0.42 * Math.pow(Math.abs(l[2]) / (b + 0.02), 3) : W.pool - 0.02) * u + this.bob * u;
      };
    },
    back() {
      this.g.life.view_ = null;
      if (this.plan(this.home, 3.2)) {
        this.st = "return";
      } else {
        this.x = this.p0[0];
        this.z = this.p0[2];
        this.y = this.y0;
        this.dockHome();
      }
    },
    dockHome() {
      this.x = this.p0[0];
      this.z = this.p0[2];
      this.y = this.y0;
      this.v = this.w = 0;
      this.k = 0;
      this.fk = 0;
      this.q = qy4(this.y);
      this.berthed = null;
      this.go = null;
      this.st = "home";
      this.write();
      this.away = 0;
      this.A.town.skip = null;
      this.A.shadowPatch([this.p0[0], 0.6, this.p0[2]], 5);
    },
    // 形・軸・灯りを、いまの場所へ
    write() {
      const A = this.A, o = this.o, B = A.bnd.get(this.id), T = A.town, dq = Q.mul(this.q, qy4(-this.y0));
      for (const i of this.inst) T.put(i, [this.x, this.p0[1], this.z], Q.mul(dq, B.q));
      o.move(this.id, [this.x, this.p0[1], this.z], this.y);
      for (const m of this.on) {
        const b = A.bnd.get(m.i), dy = wrapA(-Math.PI / 2 - m.y) * ease(this.fk), r = Q.rot(this.q, m.l), p = [this.x + r[0], r[1], this.z + r[2]], sw = 0.075 * Math.sin(this.ph) * this.k;
        m.p = p;
        const q = Q.mul(Q.mul(Q.mul(this.q, Q.axis([0, 0, 1], sw)), qy4(dy + m.y)), Q.mul(qy4(-m.y - this.y0), b.q));
        for (const i of m.inst) T.put(i, p, q);
        o.move(m.i, p, this.y + m.y + dy);
      }
      if (this.lamp >= 0) {
        const r = Q.rot(this.q, this.ll);
        A.glow.shift(this.lamp, [this.x + r[0], r[1], this.z + r[2]]);
      }
    },
    // 櫂：舷を支点に、手もとが小さな輪を描き、先が水をかく
    draw(P2) {
      if (this.st === "home" || !this.on.length) return;
      const k = ease(this.fk);
      if (k < 0.02) return;
      const a = this.ph, m = this.on[0].l, piv = [m[0] - 0.02, 0.5, -0.8], hd = [m[0] - 0.24 + 0.075 * Math.sin(a) * this.k, 0.98 + 0.05 * Math.cos(a) * this.k, m[2] - 0.27], d = V.norm(V.sub(piv, hd)), c2 = V.mad(piv, d, 0.42);
      P2.put("oar", this.world(c2), Q.mul(this.q, Q.fromTo([0, -1, 0], d)), [1, k, 1], 0.1);
    }
  }));
  var ease = (u) => u * u * (3 - 2 * u);
  var A_audio = (f, n) => f.g.audio(n);
  var smooth2 = (P2) => {
    let q = P2;
    for (let r = 0; r < 10; r++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + p[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + p[1] * 2 + q[i + 1][1]) / 4] : p);
    return q;
  };

  // src/game/mount.js
  var N5 = 256;
  var at3 = (i) => (i - 128) * 0.5;
  var span = (t, a, b) => sstep(a, b, t);
  var Mount = class {
    constructor(L) {
      this.L = L;
      const g = this.g = L.g, A = this.A = g.app, o = this.o = g.o, C4 = this.C = A.camel;
      this.id = -1;
      let bd = 1e9;
      for (let i = 0; i < o.n; i++) if (o.name(i) === "camel_sit" && !o.par[i] && !g.far[i]) {
        const p2 = o.at(i), d = Math.hypot(p2[0], p2[2]);
        if (d < bd) {
          bd = d;
          this.id = i;
        }
      }
      const p = o.at(this.id);
      this.home = [p[0], p[2], o.yaw[this.id] * Math.PI / 180];
      for (const i of [this.id, ...o.kids.get(this.id) || []]) {
        const b2 = A.bnd.get(i);
        if (b2) {
          for (const k of b2.inst) if (A.town.inst[k * 16 + 1] > -20) L.sink(k);
        }
      }
      const w = W.walk, b = W.block, S2 = W.surf, f = g.flow;
      this.each(this.home, 0.12, w.N, w.c, w.o, (k) => w.d[k] = 1);
      this.each(this.home, 0.25, b.N, b.c, b.o, (k, x, z) => {
        b.h[k] = W.H(x, z);
        if (S2 && S2.h.length === b.h.length) S2.h[k] = W.H(x, z);
      });
      this.each(this.home, 0.25, N5, 0.5, 128, (k, x, z) => {
        f.ok[k] = W.free(x, z) ? 1 : 0;
        f.s[k] = W.S(x, z);
      });
      f.wide();
      for (let i = 0; i < o.n; i++) if (!o.par[i] && !g.far[i] && /^(bush|shrub)/.test(o.name(i))) {
        const q = o.at(i), a = Math.round(q[0] * 2 + 128), b2 = Math.round(q[2] * 2 + 128);
        if (a > 0 && b2 > 0 && a < N5 && b2 < N5) f.okW[b2 * N5 + a] = 0;
      }
      this.reset();
    }
    // らくだの下の升
    each(q, m, n, c2, o, fn) {
      const s = Math.sin(q[2]), k = Math.cos(q[2]), R3 = 2;
      for (let j = Math.floor((q[1] - R3) / c2 + o); j <= Math.ceil((q[1] + R3) / c2 + o); j++) for (let i = Math.floor((q[0] - R3) / c2 + o); i <= Math.ceil((q[0] + R3) / c2 + o); i++) {
        if (i < 1 || j < 1 || i > n - 2 || j > n - 2) continue;
        const x = (i - o) * c2, z = (j - o) * c2, dx = x - q[0], dz = z - q[1], l = dx * k - dz * s, f = dx * s + dz * k - 0.12;
        if ((l / (0.36 + m)) ** 2 + (f / (1.15 + m)) ** 2 < 1) fn(j * n + i, x, z);
      }
    }
    stamp(on) {
      const w = W.walk, f = this.g.flow;
      if (this.st_) {
        for (const [a, k, v] of this.st_) a[k] = v;
        this.st_ = null;
      }
      if (!on) return;
      const q = [this.C.p[0], this.C.p[2], this.C.yaw], s = this.st_ = [];
      this.each(q, 0, w.N, w.c, w.o, (k) => {
        s.push([w.d, k, w.d[k]]);
        w.d[k] = 0;
      });
      this.each(q, 0, N5, 0.5, 128, (k) => {
        s.push([f.ok, k, f.ok[k]]);
        f.ok[k] = 0;
      });
    }
    still(on) {
      const C4 = this.C;
      if (!!C4.still === !!on) return;
      C4.still = on ? 1 : 0;
      this.pq = C4.p.slice();
    }
    reset() {
      const C4 = this.C;
      this.st = "rest";
      this.path = null;
      this.call = 0;
      this.stamp(false);
      C4.lip = null;
      C4.lk = 0;
      C4.dip = 0;
      C4.chewT = void 0;
      C4.place(this.home[0], this.home[1], this.home[2], 1);
      C4.still = 1;
      this.stamp(true);
      this.pq = C4.p.slice();
    }
    get ridden() {
      const c2 = this.L.cur;
      return !!(c2 && c2.n === "ride");
    }
    // 姫が立つ／乗り降りする所。左右の空いている側
    spot(s, x = 0.92) {
      const p = this.C.p, y = this.C.yaw, c2 = Math.cos(y), n = Math.sin(y), l = [s * x * CS, 0.3 * CS];
      return [p[0] + c2 * l[0] + n * l[1], p[2] - n * l[0] + c2 * l[1]];
    }
    side(pf = 0) {
      const p = this.A.pos, l = this.C.local([p[0], 0, p[2]]), pr = pf || (l[0] < 0 ? -1 : 1);
      let b = pr, bs = -1;
      for (const s of [pr, -pr]) {
        const q = this.spot(s), v = (W.free(q[0], q[1]) ? 2 : 0) + (W.pool - W.S(q[0], q[1]) < 0.05 ? 1 : 0);
        if (v > bs) {
          bs = v;
          b = s;
        }
      }
      return b;
    }
    // ---- 触られた
    tap() {
      const L = this.L, C4 = this.C;
      C4.nod = 1;
      C4.ear = [1, 1];
      this.g.audio("camel", { pan: this.g.pan(C4.p) });
      if (this.ridden) {
        if (!L.cur.out) L.leave();
        return true;
      }
      if (L.hold > 0 && !(L.cur && L.cur.n === "ferry")) return this.feed();
      return this.mount();
    }
    halt() {
      const C4 = this.C;
      this.path = null;
      this.st = "rest";
      C4.lip = null;
      C4.chewT = void 0;
    }
    mount() {
      const L = this.L, C4 = this.C;
      if (L.cur) {
        L.leave(() => this.mount());
        return true;
      }
      this.halt();
      this.call = 14;
      C4.lookT = null;
      const s = this.sd = this.side(), q = this.spot(s);
      this.here = 0;
      L.go(q[0], q[1], () => {
        this.here = 1;
      });
      this.wg = this.g.goal;
      return true;
    }
    sit() {
      const L = this.L, C4 = this.C, g = this.g, l = C4.local([this.A.pos[0], 0, this.A.pos[2]]);
      this.call = 0;
      this.here = 0;
      this.rode = 1;
      this.sd = l[0] < 0 ? -1 : 1;
      this.stamp(false);
      this.still(false);
      const q = this.seat();
      L.cur = { n: "ride", spot: q, t: 0, k: 0, obj: {}, hands: () => this.hands() };
      g.goal = null;
      g.act = null;
      this.mat();
      L.sitDown({ kind: "chair", ...q, fx: this.A.pos[0], fz: this.A.pos[2], cols: [(x, y, z, m) => this.hit(x, y, z, m)], ex: { T: 1.75, hop: 0.05, lift: 0.1, plant: 1, side: this.sd, reach: 0.03, leg: this.sd * 0.85 } });
      L.view({ yaw: C4.yaw + this.sd * 0.95, pitch: 0.12, dist: 5.4, follow: () => V.add(C4.p, [0, 1, 0]) });
      this.vw = 1;
    }
    seat() {
      const C4 = this.C, p = C4.at([this.sd * 0.055, 1.872, 0.335]);
      return { x: p[0], y: p[1], z: p[2], yaw: C4.yaw + this.sd * 0.42, floor: C4.p[1] - 3 };
    }
    hold() {
      const S2 = this.A.rig.seat, C4 = this.C;
      if (!S2) return;
      const s = this.seat(), u = 1 / PS;
      S2.x = s.x * u;
      S2.y = s.y * u;
      S2.z = s.z * u;
      S2.yaw = s.yaw;
      S2.floor = s.floor * u;
      S2.gx = C4.p[0] * u;
      S2.gz = C4.p[2] * u;
      S2.gy = S2.y - 0.86;
      S2.roll = -this.sd * 0.5 * Math.atan2(C4.at([0, 1.8, 0.7])[1] - C4.at([0, 1.8, 0])[1], 0.7 * CS);
      if (!S2.floorAt) S2.floorAt = (x, z) => W.S(x * PS, z * PS) / PS;
      this.mat();
    }
    // 布と、らくだの背・こぶ・鞍の当たり
    mat() {
      const C4 = this.C, q = Q.mul(Q.yaw(C4.yaw), C4.R[2]), r = C4.rest[2], ex = Q.rot(q, [1, 0, 0]), ey = Q.rot(q, [0, 1, 0]), ez = Q.rot(q, [0, 0, 1]), o = C4.at(r);
      this.M = [ex, ey, ez, o, r];
    }
    hit(x, y, z, m) {
      const [ex, ey, ez, o, r] = this.M, k = CS / PS, dx = x - o[0] / PS, dy = y - o[1] / PS, dz = z - o[2] / PS;
      let a = (dx * ex[0] + dy * ex[1] + dz * ex[2]) / k, b = (dx * ey[0] + dy * ey[1] + dz * ey[2]) / k + r[1], c2 = (dx * ez[0] + dy * ez[1] + dz * ez[2]) / k + r[2], h = 0;
      if (c2 < -0.8 || c2 > 1 || b < 0.95 || b > 2.2) return null;
      const mm = m / k, e = 0.066 + mm;
      {
        const rx = 0.315 + e, ry = 0.355 + e, v = (b - 1.425) / ry, q = (a / rx) ** 2 + v * v;
        if (q < 1) {
          const f = 1 / Math.sqrt(Math.max(q, 0.02));
          a *= f;
          b = 1.425 + (b - 1.425) * f;
          h = 1;
        }
      }
      if (c2 > 0.12 && c2 < 0.55 && Math.abs(a) < 0.275 + mm && b > 1.66 && b < 1.862 + mm) {
        if (0.275 + mm - Math.abs(a) < 1.862 + mm - b) a = Math.sign(a || 1) * (0.275 + mm);
        else b = 1.862 + mm;
        h = 1;
      }
      {
        const v = (b - 1.79) / (0.285 + e), w = (c2 + 0.13) / (0.315 + e), q = (a / (0.165 + e)) ** 2 + v * v + w * w;
        if (q < 1) {
          const f = 1 / Math.sqrt(Math.max(q, 0.02));
          a *= f;
          b = 1.79 + (b - 1.79) * f;
          c2 = -0.13 + (c2 + 0.13) * f;
          h = 1;
        }
      }
      if (!h) return null;
      b -= r[1];
      c2 -= r[2];
      return [(ex[0] * a + ey[0] * b + ez[0] * c2) * k + o[0] / PS, (ex[1] * a + ey[1] * b + ez[1] * c2) * k + o[1] / PS, (ex[2] * a + ey[2] * b + ez[2] * c2) * k + o[2] / PS];
    }
    // 前の手は鞍がしら、もう片方はひざ
    hands() {
      const c2 = this.L.cur, C4 = this.C, i = this.sd > 0 ? 1 : 0;
      if (this.g.act || i === 0 && this.L.hold || c2.out && C4.down) return;
      const h = C4.at([this.sd * 0.012, 1.992, 0.606]), y = C4.yaw, f = V.norm([Math.sin(y), -0.35, Math.cos(y)]);
      this.L.put(i, V.add(h, [0, 0.016, 0]), f, V.norm([0, -1, 0]), 14);
      this.A.rig.curlT[i] = 1.25;
    }
    // ---- 乗ったまま、触った所へ。広い道だけを通り、せまい所へは降りて歩く
    walk(x, z, o) {
      const g = this.g, L = this.L, p = this.C.p;
      let P2 = g.flow.walk([p[0], p[2]], [x, z], 0.55, true);
      P2 = this.direct(P2, x, z);
      const e = P2 ? P2[P2.length - 1] : [p[0], p[2]], far = Math.hypot(e[0] - x, e[1] - z);
      if (far > (o.at ? 2.5 : 1.7)) {
        const f = () => L.leave(() => g.walkTo(x, z, o));
        if (!P2 || Math.hypot(e[0] - p[0], e[1] - p[2]) < 1.2 || Math.hypot(x - p[0], z - p[2]) < 7 && far > 3) f();
        else {
          g.goal = { P: P2, k: 1, t: 0, then: f };
          g.act = null;
        }
        return true;
      }
      if (P2) {
        g.goal = { P: P2, k: 1, t: 0, ...o };
        if (o.at) g.goal.stop = 2;
        if (g.act && g.act.n !== "joy") g.act = null;
      } else if (o.then) o.then();
      return true;
    }
    // 回り道が長すぎる時は、姫の歩く道にそって行ける所まで
    direct(P2, x, z) {
      const f = this.g.flow, p = this.C.p, len = (Q3) => {
        let s = 0;
        for (let i = 1; i < Q3.length; i++) s += Math.hypot(Q3[i][0] - Q3[i - 1][0], Q3[i][1] - Q3[i - 1][1]);
        return s;
      };
      const R3 = f.walk([p[0], p[2]], [x, z], 0.42);
      if (!P2 || !R3) return P2;
      const l = len(R3);
      if (len(P2) < l * 1.7 + 8) return P2;
      for (let u = 0.9; u > 0.15; u -= 0.15) {
        let d = l * u;
        for (let i = 1; i < R3.length; i++) {
          const s = Math.hypot(R3[i][0] - R3[i - 1][0], R3[i][1] - R3[i - 1][1]);
          if (d > s) {
            d -= s;
            continue;
          }
          const q = [lerp(R3[i - 1][0], R3[i][0], d / s), lerp(R3[i - 1][1], R3[i][1], d / s)], T = f.walk([p[0], p[2]], q, 0.55, true);
          if (T && len(T) < l * u * 1.5 + 4 && Math.hypot(T[T.length - 1][0] - q[0], T[T.length - 1][1] - q[1]) < 1.6) return T;
          break;
        }
      }
      return null;
    }
    get speed() {
      const C4 = this.C;
      return C4.up ? C4.v + Math.abs(C4.om) : 1;
    }
    // ---- 手から実を食べる
    feed() {
      const L = this.L, C4 = this.C, g = this.g;
      if (L.cur && L.cur.n === "feed") return true;
      if (L.cur) {
        L.leave(() => this.feed());
        return true;
      }
      const k = C4.k > 0.5, w0 = this.st;
      this.path = null;
      if (this.st === "go") this.st = "rest";
      C4.lip = null;
      const y = C4.yaw, c2 = Math.cos(y), s = Math.sin(y);
      let b = null;
      for (const [l, f] of [[0.28, 2.5], [-0.28, 2.5], [0.85, 2], [-0.85, 2], [1.05, 1.5], [-1.05, 1.5]]) {
        const x = C4.p[0] + (c2 * l + s * f) * CS, z = C4.p[2] + (-s * l + c2 * f) * CS;
        if (W.free(x, z) && this.roomy(x, z) && W.pool - W.S(x, z) < 0.04 && g.flow.walk([this.A.pos[0], this.A.pos[2]], [x, z])) {
          b = [x, z];
          break;
        }
      }
      void k;
      void w0;
      if (!b) return this.mount();
      C4.lookT = [b[0], C4.p[1] + 0.9, b[1]];
      this.call = 12;
      this.here = 0;
      L.go(b[0], b[1], () => {
        if (L.cur || !L.hold) return;
        this.call = 6;
        L.cur = { n: "feed", who: "camel", t: 0, k: 0, s: 0, obj: {}, stand: 1 };
        g.goal = null;
        g.act = null;
        const m = [(this.A.pos[0] + C4.lips[0]) / 2, this.A.pos[1] + 0.85, (this.A.pos[2] + C4.lips[2]) / 2];
        if (this.A.cam.D < 16) L.view(L.side(Math.atan2(C4.p[0] - this.A.pos[0], C4.p[2] - this.A.pos[2]), m, 3.2, 0.1, 1.35));
      });
      this.wg = g.goal;
      return true;
    }
    // すそが当たらない広さがあるか
    roomy(x, z) {
      for (let a = 0; a < 8; a++) if (!W.free(x + Math.sin(a * 0.785) * 0.5, z + Math.cos(a * 0.785) * 0.5)) return false;
      return true;
    }
    feedStep(dt, c2) {
      const L = this.L, R3 = this.A.rig, C4 = this.C, p = this.A.pos;
      c2.s += dt;
      const t = c2.s, y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], S_ = [Math.cos(y), 0, -Math.sin(y)], u = span(t, 0.9, 1.6) * (1 - span(t, 3.5, 4.2));
      this.call = 6;
      c2.face = Math.atan2(C4.at([0, 2.05, 1.6], "head")[0] - p[0], C4.at([0, 2.05, 1.6], "head")[2] - p[2]);
      c2.hands = () => {
        L.carry();
        const pr = V.add(L.palmW(0), [0, 0.035, 0]), out = [p[0] + F[0] * 0.37 - S_[0] * 0.07, p[1] + 0.8, p[2] + F[2] * 0.37 - S_[2] * 0.07];
        if (t < 0.9) L.put(1, V.add(pr, [0, 0.05 * (1 - span(t, 0, 0.6)), 0]), V.norm(V.add(V.mul(S_, 0.8), V.mul(F, 0.3))), [0, -1, 0], 10);
        else L.put(1, V.lerp(V.add(pr, V.mul(S_, -0.12)), out, u), V.norm(V.add(V.mul(F, 0.95), V.mul(S_, 0.12))), [0, 1, 0], 9, V.add(V.mul(S_, -0.8), [0, -0.7, 0]));
        R3.curlT[1] = t < 0.9 ? 0.9 : 0.25;
        this.g.look(...t > 1.2 ? C4.lips : pr, 0.2);
      };
      if (t > 0.8 && !c2.tk) {
        c2.tk = 3;
        L.hold--;
      }
      if (t > 1 && t < 3.4) {
        const h = L.palmW(1);
        C4.lip = V.add(h, [0, 0.03, 0]);
        C4.lipA = 0.42;
      } else C4.lip = null;
      C4.chewT = t > 1.9 && t < 2.6 ? 0.4 : t > 2.6 ? 1 : 0;
      if (t > 2.7 && c2.tk === 3) {
        c2.tk = 4;
        this.g.audio("munch");
        C4.ear = [1, 1];
      }
      if (t > 3.6 && !c2.nd) {
        c2.nd = 1;
        C4.nod = 1;
        this.g.audio("camel", { soft: 1 });
      }
      if (t > 4.4) {
        L.cur = null;
        L.free();
        C4.lookT = null;
        this.chw = 7;
        const f = L.next;
        L.next = null;
        if (f) f();
      }
    }
    // ---- 毎コマ。want：姫の行きたい向き（乗っている時はらくだが受けとる）
    drive(dt, want) {
      const L = this.L, C4 = this.C, g = this.g, c2 = L.cur, A = this.A;
      let w = { yaw: null, v: 0 };
      if (this.pq && !A.sh.s.busy) {
        A.shadowPatch([this.pq[0], this.pq[1] + 0.6, this.pq[2]], 2.6);
        this.pq = null;
      }
      if (this.chw > 0) {
        this.chw -= dt;
        C4.chewT = this.chw > 0 ? 1 : void 0;
      }
      if (this.ridden) {
        const R3 = A.rig;
        if (c2.out && !c2.sh) {
          c2.sh = 1;
          if (W.pool - W.S(C4.p[0], C4.p[2]) > 0.12) {
            c2.P = this.dry();
            c2.pk = 1;
            c2.pt = 0;
          }
        }
        if (c2.out && c2.P) {
          c2.busy = 1;
          const q = c2.P[c2.pk], d = Math.hypot(q[0] - C4.p[0], q[1] - C4.p[2]);
          if (d < 0.5) c2.pk++;
          if (c2.pk >= c2.P.length || (c2.pt += dt) > 14) c2.P = null;
          w = { yaw: Math.atan2(q[0] - C4.p[0], q[1] - C4.p[2]), v: 1.7 };
        } else if (c2.out) {
          C4.kT = 1;
          C4.lookT = null;
          if (!C4.down) c2.busy = 1;
          else if (!c2.exit) {
            const s = this.side(this.sd), q = this.spot(s);
            c2.exit = { x: q[0] / PS, z: q[1] / PS, yaw: C4.yaw + s * 1.2 };
            c2.busy = 0;
            this.done = 1;
          }
        } else if (R3.sk >= 1) {
          C4.kT = 0;
          if (C4.up) {
            if (this.vw) {
              this.vw = 0;
              L.free();
              A.cam.tdist = Math.max(A.cam.tdist, 5.4);
            }
            if (want.v > 0) w = { yaw: want.yaw, v: Math.min(2.45, want.v * 0.95) };
            C4.lookT = g.poiT > 0 && g.poi ? g.poi : null;
          }
        }
      } else {
        if (this.done) {
          this.done = 0;
          this.st = "rest";
          this.still(true);
          this.stamp(true);
        }
        if (this.call > 0 && !c2) {
          if (this.wg && !this.here) {
            if (this.g.goal !== this.wg) {
              if (this.g.goal) this.call = 0;
              this.wg = null;
            }
          } else this.call -= dt;
          const d = Math.hypot(C4.p[0] - A.pos[0], C4.p[2] - A.pos[2]);
          C4.lookT = [A.pos[0], A.pos[1] + 1, A.pos[2]];
          if (L.hold <= 0 || this.here) {
            if (d < 4.5) C4.kT = 1;
            if (this.here && C4.down) this.sit();
          }
          if (this.call <= 0) {
            this.call = 0;
            this.here = 0;
            C4.lookT = null;
          }
        } else if (!this.call) this.alone(dt, w);
        if (this.path) {
          const q = this.path[this.k], d = Math.hypot(q[0] - C4.p[0], q[1] - C4.p[2]), last = this.k >= this.path.length - 1;
          if (d < (last ? 0.22 : 0.6)) {
            if (last) {
              this.path = null;
            } else this.k++;
          }
          if (this.path) {
            C4.kT = 0;
            if (C4.k < 0.9) {
              this.stamp(false);
              this.still(false);
            }
            w = { yaw: Math.atan2(q[0] - C4.p[0], q[1] - C4.p[2]), v: last ? clamp(d * 0.9, 0.35, 1.3) : 1.35 };
            this.pt = (this.pt || 0) + dt;
            if (this.pt > 60) {
              this.path = null;
            }
          }
        } else if (this.face !== void 0) {
          w = { yaw: this.face, v: 0 };
          if (Math.abs(wrapA(this.face - C4.yaw)) < 0.05 || (this.ft = (this.ft || 0) + dt) > 6) {
            this.face = void 0;
            this.ft = 0;
          }
        }
      }
      C4.move(dt, w);
      for (const l of C4.steps) {
        const [x, z] = l.w0, wet = W.H(x, z) < W.pool;
        g.audio("step", { wet, hard: 0, v: 0.6, pan: g.pan(C4.p) });
        if (wet) g.ring(x, z, 0.5);
        else if (W.S(x, z) - W.H(x, z) < 0.05) {
          A.paint.foot(x, z, C4.yaw, 0.105, 0.9, 1);
          if (this.ridden) g.dust([x, W.H(x, z), z], 0.12, 1);
        }
        if (!l.f) g.audio("jingle", { pan: g.pan(C4.p) });
      }
      if (this.ridden) {
        this.hold();
        return { yaw: null, v: 0 };
      }
      return want;
    }
    // だれも乗っていない時の暮らし：満ちたら岸へ、引いたら帰る
    alone(dt) {
      const g = this.g, C4 = this.C, H = this.home;
      this.greet(dt);
      const wet = g.phase === "bloom" || g.phase === "glow";
      if (wet && this.st === "rest" && (g.phase === "glow" || g.pt > 0.8) && !this.tried) {
        this.tried = 1;
        const q = this.shore();
        if (q) {
          this.path = q.P;
          this.k = 1;
          this.pt = 0;
          this.st = "go";
          this.dk = q;
        }
      }
      if (!wet) this.tried = 0;
      if (this.st === "go" && !this.path) {
        this.st = "drink";
        this.face = this.dk.yaw;
        this.dt = 0;
        this.stamp(true);
      } else if (this.st === "drink" && this.face === void 0) {
        this.dt += dt;
        const u = this.dt % 11, on = u > 0.3 && u < 7.5 && wet;
        if (on) {
          const y = C4.yaw, r = 1.52 * CS;
          C4.lip = [C4.p[0] + Math.sin(y) * r, W.pool + 4e-3, C4.p[2] + Math.cos(y) * r];
          C4.lipA = 0.8;
          if (C4.lk > 0.95 && (this.rt = (this.rt || 0) - dt) < 0) {
            this.rt = 0.85;
            const q = C4.lips;
            g.ring(q[0], q[2], 0.45);
            g.audio("sip", { pan: g.pan(C4.p) });
          }
          C4.chewT = C4.lk > 0.95 ? 0.6 : 0;
        } else {
          C4.lip = null;
          C4.chewT = void 0;
        }
        if (!wet && this.dt > 0.5) {
          C4.lip = null;
          C4.chewT = void 0;
          if (C4.lk <= 0.01) this.goHome();
        }
      } else if (this.st === "back" && !this.path) {
        this.st = "turn";
        this.face = H[2];
      } else if (this.st === "turn" && this.face === void 0) {
        this.st = "rest";
        C4.kT = 1;
        this.set = 1;
      }
      if (this.st === "rest" && this.set && C4.down) {
        this.set = 0;
        this.still(true);
        this.stamp(true);
      }
      if (this.st === "rest" && C4.kT === 0 && !this.path && !this.set) {
        C4.kT = 1;
        this.set = 1;
      }
    }
    // 姫が近くに来たら、そちらを向いて耳を動かし、鈴をひとつ鳴らす（ひとりで気づけるように）
    greet(dt) {
      const C4 = this.C, p = this.A.pos, d = Math.hypot(C4.p[0] - p[0], C4.p[2] - p[2]), on = d < 11 && this.st === "rest" && this.g.phase !== "hush" && this.g.phase !== "bloom";
      if (on) {
        C4.lookT = [p[0], p[1] + 1.1, p[2]];
        if ((this.gt = (this.gt ?? 1.2) - dt) < 0 && !this.L.cur) {
          this.gt = 13;
          C4.nod = 1;
          C4.ear = [1, 1];
          this.g.audio("jingle", { pan: this.g.pan(C4.p) });
        }
      } else if (this.gon) C4.lookT = null;
      this.gon = on;
    }
    goHome() {
      const C4 = this.C, P2 = this.g.flow.walk([C4.p[0], C4.p[2]], [this.home[0], this.home[1]], 0.6, true);
      if (P2) {
        P2.push([this.home[0], this.home[1]]);
        this.path = P2;
        this.k = 1;
        this.pt = 0;
        this.st = "back";
      } else {
        this.st = "rest";
        C4.kT = 1;
        this.set = 1;
      }
    }
    // いちばん近い、乾いた広い所
    dry() {
      const f = this.g.flow, p = this.C.p, t = f.snap(p[0], p[2], 40, (k) => f.s[k] - W.pool > -0.03, f.okW);
      if (t < 0) return null;
      const P2 = f.walk([p[0], p[2]], [at3(t % N5), at3(Math.floor(t / N5))], 0.9, true);
      return P2 && P2.length > 1 ? P2 : null;
    }
    // 飲みに行く岸：口の先が水、足もとは砂
    shore() {
      const f = this.g.flow, C4 = this.C, p = C4.p, L = [];
      for (let j = 2; j < N5 - 2; j++) for (let i = 2; i < N5 - 2; i++) {
        const k = j * N5 + i;
        if (!f.okW[k]) continue;
        const h = f.s[k] - W.pool;
        if (h < 0.03 || h > 0.22) continue;
        const x = at3(i), z = at3(j), d = Math.hypot(x - p[0], z - p[2]);
        if (d < 45) L.push([d, x, z]);
      }
      L.sort((a, b) => a[0] - b[0]);
      let n = 0;
      for (const [, x, z] of L) {
        let b = null;
        for (let a = 0; a < 16; a++) {
          const y = a / 16 * Math.PI * 2, s = Math.sin(y), c2 = Math.cos(y), m = W.pool - W.H(x + s * 1.24, z + c2 * 1.24), ft = W.pool - W.S(x + s * 0.4, z + c2 * 0.4);
          if (m > 0.05 && m < 0.7 && ft < 0.06 && W.S(x + s * 1.24, z + c2 * 1.24) - W.H(x + s * 1.24, z + c2 * 1.24) < 0.03 && (!b || m > b.m)) b = { m, yaw: y };
        }
        if (!b) continue;
        if (n++ > 8) break;
        const P2 = f.walk([p[0], p[2]], [x, z], 0.2, true);
        if (P2 && Math.hypot(P2[P2.length - 1][0] - x, P2[P2.length - 1][1] - z) < 0.7) return { P: P2, yaw: b.yaw };
      }
      return null;
    }
  };

  // src/game/life.js
  var qy5 = (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)];
  var qx4 = (t) => [Math.sin(t / 2), 0, 0, Math.cos(t / 2)];
  var qz4 = (t) => [0, 0, Math.sin(t / 2), Math.cos(t / 2)];
  var mul4 = Q.mul;
  var rnd = (a, b) => a + Math.random() * (b - a);
  var S = PS;
  var ease2 = (u) => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  };
  var span2 = (t, a, b) => ease2((t - a) / (b - a));
  var nl2 = (a, b, t) => {
    const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v + (b[i] * d - v) * t), l = Math.hypot(...q);
    return q.map((v) => v / l);
  };
  var DATES = /^palm(\d|_a|_b|_c|_n0|_m\d|_story|_0|_1|_2)$/;
  var SPOUT = [0.169, 0.165, 0];
  var Life = class {
    constructor(g) {
      this.g = g;
      const A = this.A = g.app, o = this.o = g.o, B = this.B = A.bnd;
      this.cur = null;
      this.next = null;
      this.hold = 0;
      this.fall = [];
      this.vis = null;
      this.off = /* @__PURE__ */ new Set();
      const D22 = Math.PI / 180, at4 = (n) => o.kinds.indexOf(n), ids = (n) => {
        const k = at4(n), r = [];
        if (k >= 0) {
          for (let i = 0; i < o.n; i++) if (o.kind[i] === k && !o.par[i] && !g.far[i]) r.push(i);
        }
        return r;
      };
      this.seats = /* @__PURE__ */ new Map();
      const busy = [];
      for (let i = 0; i < o.n; i++) if (o.type(i) === "character" && !o.par[i] && !g.far[i] && B.has(i)) {
        const b = B.get(i);
        busy.push([(b.lo[0] + b.hi[0]) / 2, b.lo[1], (b.lo[2] + b.hi[2]) / 2]);
      }
      const taken = (x, y, z, r) => busy.some((q) => Math.hypot(q[0] - x, q[2] - z) < r && Math.abs(q[1] - y) < 0.6), open = (x, z, nx, nz) => {
        let n = 0;
        for (let t = 0.45; t < 3; t += 0.3) {
          if (!W.free(x + nx * t, z + nz * t)) break;
          n++;
        }
        return n;
      };
      for (const i of ids("bench")) {
        const b = B.get(i);
        if (!b) continue;
        const c2 = [(b.lo[0] + b.hi[0]) / 2, b.hi[1], (b.lo[2] + b.hi[2]) / 2], y0 = o.yaw[i] * D22, u = [Math.cos(y0), -Math.sin(y0)];
        let best = null;
        for (const s of [0, 0.34, -0.34]) for (const f of [0, Math.PI]) {
          const x = c2[0] + u[0] * s, z = c2[2] + u[1] * s, n = [Math.sin(y0 + f), Math.cos(y0 + f)];
          if (taken(x, c2[1], z, 0.3)) continue;
          const v = open(x, z, ...n) - Math.abs(s);
          if (v > 0.5 && (!best || v > best.v)) best = { v, kind: "chair", x: x + n[0] * 0.05, y: c2[1], z: z + n[1] * 0.05, yaw: y0 + f, fx: x + n[0] * 0.46, fz: z + n[1] * 0.46 };
        }
        if (best) {
          best.floor = W.S(best.fx, best.fz);
          if (Math.abs(best.y - best.floor - 0.46) < 0.16) this.seats.set(i, best);
        }
      }
      for (const n of ["cushion0", "cushion1", "cushion2", "cush_s", "cush_r", "cush_t"]) for (const i of ids(n)) {
        const b = B.get(i);
        if (!b) continue;
        const c2 = [(b.lo[0] + b.hi[0]) / 2, b.hi[1], (b.lo[2] + b.hi[2]) / 2];
        if (taken(c2[0], c2[1], c2[2], 0.55)) continue;
        this.seats.set(i, this.kneelAt(c2[0], c2[1], c2[2], Math.atan2(-c2[0], -c2[2]), (b.hi[0] - b.lo[0]) / 2, b.lo[1]));
      }
      const pi = ids("picnic")[0];
      this.picnic = pi;
      if (pi !== void 0) {
        const p = o.at(pi), y = W.S(p[0], p[2]);
        this.seats.set(pi, this.kneelAt(p[0] + 4e-3, y + 0.075, p[2] + 0.243, Math.atan2(-8 - p[0], -p[2]), 0.14, y));
      }
      const ti = ids("teaset")[0], tb = ids("table").find((i) => ti !== void 0 && V.dist(o.at(i), o.at(ti)) < 1), cs = ids("cush_s")[0];
      if (ti !== void 0 && tb !== void 0 && this.seats.has(cs)) {
        const t = B.get(tb), T = [(t.lo[0] + t.hi[0]) / 2, t.hi[1], (t.lo[2] + t.hi[2]) / 2], c2 = this.seats.get(cs), yaw = Math.atan2(T[0] - c2.x, T[2] - c2.z), F = [Math.sin(yaw), 0, Math.cos(yaw)], L = [Math.cos(yaw), 0, -Math.sin(yaw)], at22 = (f, l, h = 0) => [T[0] + F[0] * f + L[0] * l, T[1] + h, T[2] + F[2] * f + L[2] * l];
        c2.yaw = yaw;
        c2.x += F[0] * 0.1;
        c2.z += F[2] * 0.1;
        for (const i of B.get(ti).inst) this.sink(i);
        const gs = this.near(T, 1.7).filter((i) => o.name(i).startsWith("p_sit"));
        this.guests = gs;
        this.tea = { i: ti, seat: cs, T, F, L, yaw, tray: at22(-0.15, 0, 1e-3), pot: { p: at22(-0.24, -0.09, 9e-3), q: qy5(yaw) }, cup: { p: at22(-0.33, 0.01, 9e-3), q: qy5(yaw), fill: 0 }, dish: at22(-0.2, 0.12, 9e-3), dates: 5, cups: gs.map((i) => {
          const a = o.at(i), d = V.norm([a[0] - T[0], 0, a[2] - T[2]]);
          return [T[0] + d[0] * 0.33, T[1], T[2] + d[2] * 0.33];
        }) };
        this.teaIds = /* @__PURE__ */ new Set([ti, tb, cs, ...gs, ...this.near(T, 1.7).filter((i) => /cush|brazier|teaset/.test(o.name(i)))]);
      } else this.teaIds = /* @__PURE__ */ new Set();
    }
    // 渡し舟を呼べる物：浮かぶ舟ぜんぶと、渡し舟の船頭
    get boats() {
      if (this.bts) return this.bts;
      const F = this.A.floats.filter((f) => f.boat), r = F.filter((f) => f.ride.length).sort((a, b) => b.ride.length - a.ride.length)[0];
      return this.bts = /* @__PURE__ */ new Set([...F.map((f) => f.g), ...r ? r.ride : []]);
    }
    // 場面を置き直す時に、していた事を片づける
    drop0() {
      this.cur = this.next = null;
      this.free();
      if (this.mount) this.mount.reset();
    }
    get ferry() {
      return this._f || (this._f = new Ferry(this.g));
    }
    near(p, R3) {
      const o = this.o, r = [];
      for (let i = 0; i < o.n; i++) if (!o.par[i] && !this.g.far[i]) {
        const a = o.at(i);
        if (Math.hypot(a[0] - p[0], a[2] - p[2]) < R3 && Math.abs(a[1] - p[1]) < 2) r.push(i);
      }
      return r;
    }
    sink(i) {
      this.A.town.lift(i, -50);
    }
    // ひざを折ってすわる席。r：クッションの半径
    kneelAt(x, y, z, yaw, r, base) {
      const k = this.g.flow.snap(x, z, 5), fx = k < 0 ? x : (k % 256 - 128) * 0.5, fz = k < 0 ? z : ((k / 256 | 0) - 128) * 0.5;
      return { kind: "kneel", x, y, z, yaw, floor: Math.max(base, y - 0.1), r, fx: W.free(x, z) ? x : fx, fz: W.free(x, z) ? z : fz, base };
    }
    get night() {
      return this.g.day > 1.6 && this.g.day < 2.4;
    }
    get busy() {
      return !!this.cur;
    }
    get seated() {
      return !!this.A.rig.seat;
    }
    // その物に、どの暮らしの続きがあるか（意味マップも、ここから件数を取り出す）
    what(i) {
      const o = this.o, root = o.root(i);
      if (this.g.far[root]) return "";
      if (root === this.mount.id) return "ride";
      if (this.boats.has(root)) return "ferry";
      if (this.tea && this.teaIds.has(root)) return "tea";
      if (this.seats.has(root)) return root === this.picnic ? "stars" : "rest";
      return o.type(root) === "tree" && DATES.test(o.name(i)) ? "dates" : "";
    }
    map() {
      const m = {};
      for (let i = 0; i < this.o.n; i++) {
        const w = this.what(i);
        if (w) (m[w] || (m[w] = [])).push(i);
      }
      return m;
    }
    // 満ちた夜、手が止まっていたら、港の渡し舟がゆれて船頭がおじぎをする（舟に乗れることの合図）
    beckon(dt) {
      const g = this.g;
      if (g.phase !== "glow" || g.pt < 4 || g.pt > 58 || this.cur || g.goal || g.idle < 3) return;
      if (this._f && this._f.active) return;
      if ((this.bk = (this.bk || 0) - dt) > 0) return;
      this.bk = 8;
      const b = [...this.boats], F = this.A.floats.find((f) => f.boat && f.ride.includes(b[b.length - 1]));
      if (!F) return;
      g.react(F.g, "boat", 1, 0.8);
      g.audio("wood", { pan: g.pan(this.o.at(F.g)) });
      g.after(0.5, () => {
        for (const i of F.ride) g.react(i, "bow", 1, 0.9);
      });
    }
    // ---- 触られた物に、暮らしの続きがあるか
    begin(i) {
      const root = this.o.root(i), g = this.g, c2 = this.cur, w = this.what(i);
      if (w === "ride") return this.mount.tap();
      if (w === "ferry") return g.phase === "glow" && this.ferry.call();
      if (w === "tea") {
        if (c2 && c2.n === "tea") {
          this.again();
          return true;
        }
        return this.start(this.seats.get(this.tea.seat), "tea");
      }
      if (w === "rest" || w === "stars") {
        if (c2 && c2.spot === this.seats.get(root)) return true;
        return this.start(this.seats.get(root), w);
      }
      return w === "dates" && this.harvest(root);
    }
    // 席まで歩いて、すわる
    start(s, n) {
      const go = () => {
        if (this.cur) return;
        this.cur = { n, spot: s, t: 0, k: 0, obj: {} };
        this.g.goal = null;
        this.g.act = null;
        this.sitDown(s);
        if (n === "tea") this.teaView();
        else if (n === "stars") this.starView();
        else this.restView(s);
      };
      this.go(s.fx, s.fz, go);
      return true;
    }
    go(x, z, then) {
      const p = this.A.pos, g = this.g, f = () => {
        const q = this.A.pos;
        if (Math.hypot(q[0] - x, q[2] - z) < 1.6) then();
      };
      if (this.cur) return this.leave(() => this.go(x, z, then));
      if (Math.hypot(p[0] - x, p[2] - z) < 0.45) {
        g.goal = null;
        return f();
      }
      if (!g.walkTo(x, z, { then: f })) f();
    }
    sitDown(s) {
      const R3 = this.A.rig, u = 1 / S;
      let fl = null;
      if (s.kind === "kneel") {
        const cx = s.x * u, cz = s.z * u, r = s.r * u, top = s.y * u;
        fl = (x, z) => {
          const q = Math.max(W.S(x * S, z * S), s.base) * u, d = Math.hypot(x - cx, z - cz);
          return lerp(top, q, sstep(r * 0.72, r * 1.08, d));
        };
      } else if (!(s.ex || {}).side) fl = (x, z) => clamp(W.S(x * S, z * S), s.floor - 0.12, s.floor + 0.26) * u;
      R3.sit({ kind: s.kind, x: s.x * u, y: s.y * u, z: s.z * u, yaw: s.yaw, floor: s.floor * u, fx: s.fx * u, fz: s.fz * u, gx: s.x * u, gz: s.z * u, gy: s.floor * u, floorAt: fl, T: 1.35, ...s.ex || {} });
      R3.cols = s.cols || [];
      this.A.audio.on("cloth");
    }
    // やめて立つ。終わったら f をする
    leave(f) {
      const c2 = this.cur;
      if (c2 && c2.n === "ferry" && !c2.out) {
        this.ferry.ashore(...this.shore(), f);
        return;
      }
      this.next = f || null;
      if (!c2) {
        const n = this.next;
        this.next = null;
        if (n) n();
        return;
      }
      if (c2.n === "ride") this.g.goal = null;
      if (c2.out) return;
      c2.out = 1;
      c2.ot = 0;
      c2.busy = 0;
      for (const k in c2.obj) {
        const q = c2.obj[k];
        if (q.held) {
          q.back = 0;
          q.b0 = { p: q.p.slice(), q: q.q.slice() };
          c2.busy = 0.6;
        }
      }
      if (this.cam) this.free();
    }
    shore() {
      const p = this.A.pos;
      return [p[0], p[2]];
    }
    // 歩けと言われた時：すわっていれば、立ってから向かう
    walk(x, z, o) {
      if (this.cur && this.cur.n === "ride" && !this.cur.out) return this.mount.walk(x, z, o);
      if (this.cur && this.cur.n === "ferry") {
        this.ferry.ashore(x, z, () => this.g.walkTo(x, z, o));
        return true;
      }
      this.leave(() => this.g.walkTo(x, z, o));
      return true;
    }
    // ---- 見せ方：ゆっくり寄り、指で回せる。終わったら今の向きのまま、始める前の近さへゆっくり戻す
    view(v) {
      const c2 = this.A.cam, g = this.g;
      this.pend = null;
      if (g.phase === "hush" || g.phase === "bloom" || c2.cine && !this.cam && g.ckT) {
        this.pend = v;
        return;
      }
      if (c2.cine && !this.cam) this.free(true);
      const cur = c2.cine ? c2.cine.yaw : wrapA(c2.yaw);
      if (!c2.cine) {
        c2.ck = 0;
      }
      const y = cur + wrapA(v.yaw - cur);
      if (c2.cine && this.cam) {
        this.cam = { ...v, yaw: y };
        c2.cine.sky = c2.cine.sky || v.sky;
        return;
      }
      c2.cine = { yaw: y, pitch: v.pitch, dist: v.dist, tgt: v.follow ? v.follow() : v.tgt.slice(), sky: v.sky };
      this.cam = { ...v, yaw: y };
      this.cs = 1 / clamp(1.8 + Math.abs(y - cur) * 0.9, 1.8, 4);
    }
    free(any) {
      const c2 = this.A.cam;
      this.pend = null;
      if (!this.cam && !any) return;
      this.cam = null;
      if (!c2.cine) return;
      const m = c2.ck * c2.ck * c2.ck * (c2.ck * (c2.ck * 6 - 15) + 10), q = c2.cine;
      const y = c2.yaw + wrapA(q.yaw - c2.yaw) * m;
      c2.yaw = c2.tyaw = y;
      c2.pitch = Math.max(-0.3, lerp(c2.pitch, q.pitch, m));
      c2.dist = clamp(c2.dist * Math.pow(q.dist / c2.dist, m), 2, 40);
      c2.tpitch = clamp(c2.tpitch, 0.02, 0.9);
      c2.slow = 3;
      c2.pan = [0, 0];
      c2.cine = null;
      c2.ck = 0;
    }
    camStep(dt) {
      const c2 = this.A.cam, g = this.g;
      if (this.pend && this.cur && g.phase !== "hush" && g.phase !== "bloom" && !g.ckT) this.view(this.pend);
      if (!this.cam || !c2.cine) return;
      c2.ck = clamp(c2.ck + dt * this.cs, 0, 1);
      const v = this.cam, k = 1 - Math.exp(-dt * 1.6);
      if (v.ly !== void 0 && Math.abs(c2.cine.yaw - v.ly) > 1e-5) v.byHand = 1;
      if (v.turn && !v.byHand && c2.ck >= 0.6) c2.cine.yaw += clamp(v.turn(c2.cine.yaw), -0.42, 0.42) * dt;
      if (!v.set) {
        v.set = 1;
        v.y0 = c2.cine.yaw;
      }
      if (v.follow) c2.cine.tgt = v.follow();
      else for (let i = 0; i < 3; i++) c2.cine.tgt[i] += (v.tgt[i] - c2.cine.tgt[i]) * k;
      if (v.move) {
        c2.cine.yaw += wrapA(v.yaw - c2.cine.yaw) * k * 0.6;
        c2.cine.pitch += (v.pitch - c2.cine.pitch) * k * 0.6;
        c2.cine.dist *= Math.pow(v.dist / c2.cine.dist, k * 0.6);
      }
      v.ly = c2.cine.yaw;
    }
    // 姿の前ななめで、ひらけた向きを選ぶ
    side(yaw, tgt, D5, pit = 0.16, want = 0.75) {
      const f = (x, y, z) => W.block && this.A.cam.free([x, y, z]) >= 0;
      let b = yaw + want, bs = -1;
      for (const a of [want, -want, 0.35, -0.35, 1.2, -1.2, 1.7, -1.7, 0]) {
        const y = yaw + a;
        let n = 0;
        for (let t = 0.6; t <= D5; t += 0.2) {
          if (!f(tgt[0] + Math.sin(y) * t * Math.cos(pit), tgt[1] + Math.sin(pit) * t, tgt[2] + Math.cos(y) * t * Math.cos(pit))) break;
          n = t;
        }
        if (n > bs + 0.35) {
          bs = n;
          b = y;
        }
        if (n > D5 - 0.3) break;
      }
      return { yaw: b, pitch: pit, dist: Math.min(D5, Math.max(1.7, bs)), tgt };
    }
    restView(s) {
      const t = [s.x, s.y + 0.42, s.z];
      this.view(this.side(s.yaw, t, 3.4));
    }
    // ---- 毎コマ
    update(dt) {
      this.beckon(dt);
      const c2 = this.cur, R3 = this.A.rig, g = this.g;
      if (this._f) this._f.update(dt);
      this.camStep(dt);
      this.falling(dt);
      if (!this.cur) return;
      if (c2 !== this.cur) return;
      c2.t += dt;
      if (R3.sk >= 1) c2.k += dt;
      if (c2.n === "ride" && c2.out && !c2.exit) return;
      if (c2.out) {
        c2.ot += dt;
        c2.busy -= dt;
        for (const k in c2.obj) {
          const q = c2.obj[k];
          if (q.back !== void 0) q.back = Math.min(1, q.back + dt / 0.55);
        }
        if (c2.busy <= 0) {
          if (R3.seat && R3.sd > 0) R3.rise(c2.exit);
          if (!R3.seat) {
            this.cur = null;
            const f = this.next;
            this.next = null;
            if (f) f();
          }
        }
        return;
      }
      if (c2.n === "tea") this.teaStep(dt, c2);
      else if (c2.n === "stars") this.starStep(dt, c2);
      else if (c2.n === "pick") this.pickStep(dt, c2);
      else if (c2.n === "feed") {
        if (c2.who === "camel") this.mount.feedStep(dt, c2);
        else this.feedStep(dt, c2);
      }
      void g;
    }
    // 手と体の向き。姿勢の計算の直前に呼ぶ
    pose(dt) {
      const R3 = this.A.rig, c2 = this.cur, act = this.g.act;
      R3.hand[0] = R3.hand[1] = null;
      R3.curlT[0] = R3.curlT[1] = 0;
      if (this.hold > 0 && !(c2 && c2.hands)) this.carry();
      if (R3.seat && !act && !(c2 && c2.out && c2.busy <= 0 && c2.n !== "ride")) {
        for (const i of [0, 1]) if (!R3.hand[i]) this.lap(i);
      }
      if (c2 && c2.hands) c2.hands();
    }
    lap(i) {
      const R3 = this.A.rig, n = i ? "R" : "L", g = i ? -1 : 1, h = R3.T[R3.B["hip." + n]], k = R3.T[R3.B["knee." + n]], d = V.sub(k, h), y = R3.yaw + (R3.seat ? R3.seat.leg * R3.K : 0), f = V.norm(V.add(V.mul(V.norm(d), 0.9), [-Math.cos(y) * g * 0.55, 0, Math.sin(y) * g * 0.55]));
      R3.hand[i] = { p: V.add(V.mad(h, d, 0.6), [-Math.cos(y) * g * 0.015, 0.098, Math.sin(y) * g * 0.015]), f, n: [0, -1, 0], r: 6 };
      R3.curlT[i] = 0.25;
    }
    // 左の手のひらに、なつめやしをのせて歩く
    carry() {
      const R3 = this.A.rig, y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], L = [Math.cos(y), 0, -Math.sin(y)], ch = R3.T[R3.B.spine1];
      R3.hand[0] = { p: V.add(ch, V.add(V.add(V.mul(F, 0.245), V.mul(L, 0.085)), [0, 0.085, 0])), f: V.norm(V.add(V.mul(F, 0.75), V.mul(L, -0.55))), n: [0, 1, 0], r: 8 };
      R3.curlT[0] = 0.75;
    }
    // 世界の長さで手を置く
    put(i, p, f, n, r = 9, el = null) {
      this.A.rig.hand[i] = { p: V.mul(p, 1 / S), f, n, r, el };
    }
    palmW(i) {
      return V.mul(this.A.rig.palm(i), S);
    }
    lips() {
      const R3 = this.A.rig, h = R3.B.head;
      return V.mul(V.add(R3.T[h], Q.rot(R3.R[h], [0, -0.0345, 0.122])), S);
    }
    // ---- お茶
    teaView() {
      const t = this.tea, s = this.seats.get(t.seat), m = [lerp(s.x, t.T[0], 0.38), s.y + 0.34, lerp(s.z, t.T[2], 0.38)];
      this.view(this.side(s.yaw, m, 2.7, 0.24, 1));
    }
    again() {
      const c2 = this.cur;
      if (c2.out || c2.step === "pour" || c2.step === "take") return;
      if (c2.step === "cup") c2.sipT = 0;
      else c2.want = 1;
    }
    handle(o) {
      return V.add(o.p, Q.rot(o.q, [-0.144, 0.092, 0]));
    }
    teaStep(dt, c2) {
      const T = this.tea, A = this.A;
      if (!c2.step) {
        c2.step = "wait";
        c2.s = 0;
        c2.obj.pot = { ...T.pot, p: T.pot.p.slice(), rest: T.pot, held: 0 };
        c2.obj.cup = { ...T.cup, p: T.cup.p.slice(), rest: T.cup, held: 0 };
        c2.hands = () => this.teaHands(c2);
        c2.sips = 0;
        if (this.hold) {
          c2.step = "dates";
        }
      }
      if (A.rig.sk < 1) return;
      c2.s += dt;
      const go = (n) => {
        c2.step = n;
        c2.s = 0;
      }, F = T.F, L = T.L;
      if (c2.step === "dates") {
        if (c2.s > 1 && this.hold) {
          T.dates = Math.min(8, T.dates + this.hold);
          this.hold = 0;
          A.audio.on("clink", { g: 0.5 });
        }
        if (c2.s > 1.7) go("pour");
      } else if (c2.step === "wait") {
        if (c2.s > 0.15) go("pour");
      } else if (c2.step === "pour") {
        const o = c2.obj.pot, t = c2.s, u = span2(t, 0.95, 1.75) * (1 - span2(t, 3.5, 4.3)), tl2 = span2(t, 1.6, 2.1) * (1 - span2(t, 3.2, 3.6));
        o.held = t > 0.9 && t < 4.35 ? 1 : 0;
        const pr = this.potNow(c2);
        if (t < 1.5 || !c2.fix) c2.fix = [0, 0];
        else if (o.held) {
          const q = V.add(pr[0], Q.rot(pr[1], SPOUT)), ex = T.cup.p[0] - q[0], ez = T.cup.p[2] - q[2];
          c2.err = Math.hypot(ex, ez);
          if (t > 1.75 && t < 3.3) {
            const k = 1 - Math.exp(-dt * 7);
            c2.fix[0] = clamp(c2.fix[0] + ex * k, -0.07, 0.07);
            c2.fix[1] = clamp(c2.fix[1] + ez * k, -0.07, 0.07);
          }
        }
        o.q = mul4(qy5(T.yaw - 0.5 * u), qz4(-0.62 * tl2));
        const sp = Q.rot(o.q, SPOUT), top = [T.cup.p[0] - sp[0] + c2.fix[0], T.cup.p[1] + 0.085 + 0.045 * tl2, T.cup.p[2] - sp[2] + c2.fix[1]];
        o.p = V.add(V.lerp(T.pot.p, top, u), [0, 0.05 * Math.sin(Math.PI * u), 0]);
        c2.flow = t > 2 && t < 3.3 && (c2.err < 0.02 || t > 2.5) ? 1 : 0;
        if (c2.flow) T.cup.fill = Math.min(1, T.cup.fill + dt / 1.15);
        if (c2.flow && !c2.fs) {
          c2.fs = 1;
          A.audio.on("pour");
        }
        if (t > 4.3 && !c2.f2) {
          c2.f2 = 1;
          A.audio.on("clink", { g: 0.8 });
        }
        if (t > 4.5) {
          c2.fs = c2.f2 = 0;
          c2.sips = 0;
          go("take");
        }
      } else if (c2.step === "take") {
        c2.obj.cup.held = c2.s > 0.75 ? 1 : 0;
        if (c2.s > 0.8) {
          go("cup");
          c2.sipT = 0.1;
          A.audio.on("clink", { g: 0.3 });
          for (const [k, i] of (this.guests || []).entries()) this.g.after(0.8 + k * 0.6, () => this.g.react(i, "bow", 1, 0.7));
        }
      } else if (c2.step === "cup") {
        c2.sipT -= dt;
        const o = c2.obj.cup;
        if (c2.sipT < 0 && c2.sp === void 0) {
          c2.sp = 0;
        }
        if (c2.sp !== void 0) {
          c2.sp += dt;
          if (c2.sp > 1.9 && !c2.gl) {
            c2.gl = 1;
            T.cup.fill = Math.max(0, T.cup.fill - 0.34);
            c2.sips++;
          }
          if (c2.sp > 3.6) {
            c2.sp = void 0;
            c2.gl = 0;
            c2.sipT = rnd(2.4, 4);
            if (c2.sips >= 3) {
              go("back");
            }
          }
        }
        o.held = 1;
      } else if (c2.step === "back") {
        if (c2.s > 0.85) {
          c2.obj.cup.held = 0;
          if (!c2.f3) {
            c2.f3 = 1;
            A.audio.on("clink", { g: 0.6 });
          }
        }
        if (c2.s > 1.4) {
          c2.f3 = 0;
          go(T.dates > 0 ? "sweet" : "idle");
        }
      } else if (c2.step === "sweet") {
        if (c2.s > 0.85 && !c2.tk) {
          c2.tk = 1;
          T.dates--;
        }
        if (c2.s > 2.45) c2.tk = 2;
        if (c2.s > 3.4) {
          c2.tk = 0;
          go("idle");
        }
      } else if (c2.step === "idle" && (c2.want || c2.s > 9)) {
        c2.want = 0;
        go("pour");
      }
      const lk = c2.step === "pour" || c2.step === "take" ? c2.obj.pot.p : c2.step === "idle" || c2.step === "cup" && c2.sp === void 0 ? V.add(this.o.at(this.guests[c2.sips % Math.max(1, this.guests.length)] ?? T.i), [0, 1, 0]) : null;
      if (lk) this.g.look(...lk, 0.2);
    }
    // 手に持った急須の、いまの場所（手のひらに合わせる）
    potNow(c2, o = c2.obj.pot) {
      if (o.held) {
        const e = V.sub(V.mul(this.A.rig.grip(1).p, S), this.handle(o));
        if (V.len(e) < 0.12) return [V.add(o.p, e), o.q];
      }
      return [o.p, o.q];
    }
    // 茶わんの持ち方：右手で横から、左手で底をささえる
    cupPose(c2) {
      const T = this.tea, R3 = this.A.rig, y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], ch = V.mul(R3.T[R3.B.chest], S), low = V.add(ch, V.add(V.mul(F, 0.215), [0, -0.055, 0]));
      if (c2.step === "take") return { p: V.lerp(T.cup.p, low, 0), q: qy5(T.yaw) };
      if (c2.step === "back") {
        const u2 = span2(c2.s, 0, 0.8);
        return { p: V.add(V.lerp(low, T.cup.p, u2), [0, 0.04 * Math.sin(Math.PI * u2), 0]), q: qy5(y) };
      }
      const u = c2.sp === void 0 ? 0 : span2(c2.sp, 0, 1.15) * (1 - span2(c2.sp, 2.5, 3.5)), tl2 = c2.sp === void 0 ? 0 : span2(c2.sp, 1, 1.6) * (1 - span2(c2.sp, 2.2, 2.6)), up = span2(c2.s, 0, 0.9), th = 0.12 * u + 0.52 * tl2, q = mul4(qy5(y), qx4(-th)), lp = this.lips(), rim = Q.rot(q, [0, 0.0555, -0.0335]), hi = V.add(V.sub(lp, rim), V.mul(F, 3e-3));
      c2.tilt = tl2;
      return { p: V.lerp(V.lerp(T.cup.p, low, up), hi, u), q };
    }
    teaHands(c2) {
      const T = this.tea, R3 = this.A.rig, y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], L = [Math.cos(y), 0, -Math.sin(y)], pot = c2.obj.pot, cup = c2.obj.cup;
      R3.bendT = 0;
      if (this.hold) this.carry();
      const back = (o) => {
        if (o.back === void 0) return;
        o.p = V.lerp(o.b0.p, o.rest.p, ease2(o.back));
        o.p[1] += 0.03 * Math.sin(Math.PI * o.back);
        o.q = nl2(o.b0.q, o.rest.q, ease2(o.back));
        if (o.back >= 1) o.held = 0;
      };
      back(pot);
      back(cup);
      const gripPot = (w) => {
        const n = Q.rot(pot.q, [1, 0, 0]), f = Q.rot(pot.q, [0, 0, 1]);
        this.put(1, this.handle(pot), f, n, w || 12, V.add(V.mul(L, -0.9), [0, -0.5, 0]));
        R3.curlT[1] = pot.held ? 1.75 : 0.6;
      }, gripCup = (w) => {
        const ps = 0.55, n0 = [Math.cos(ps), 0, -Math.sin(ps)], f0 = [Math.sin(ps), 0, Math.cos(ps)], n = Q.rot(cup.q, n0), f = Q.rot(cup.q, f0), m = V.add(cup.p, Q.rot(cup.q, [0, 0.03, 0]));
        this.put(1, V.mad(m, n, -0.045), f, n, w || 14, V.add(V.mul(L, -0.8), [0, -0.9, 0]));
        R3.curlT[1] = cup.held ? 1.7 : 0.5;
      };
      if (c2.out) {
        if (pot.held) gripPot(16);
        if (cup.held) gripCup(16);
        R3.bendT = c2.busy > 0 ? 0.62 * ease2(cup.back ?? pot.back ?? 0) : 0;
        return;
      }
      const s = c2.step;
      if (s === "pour") {
        R3.bendT = 0.66 * span2(c2.s, 0, 0.8) * (1 - 0.35 * span2(c2.s, 0.95, 1.75) * (1 - span2(c2.s, 3.5, 4.3))) * (1 - span2(c2.s, 4.35, 4.9));
        if (c2.s < 4.45) gripPot(c2.s < 0.9 ? 9 : 16);
        const lid = span2(c2.s, 1.2, 1.8) * (1 - span2(c2.s, 3.3, 3.7));
        if (lid > 0.05) {
          const p = V.add(pot.p, Q.rot(pot.q, [-0.01, 0.235, 0]));
          this.put(0, V.lerp(V.add(p, V.add(V.mul(L, 0.12), [0, -0.05, 0])), p, lid), V.norm(V.add(V.mul(L, -0.85), V.mul(F, 0.4))), [0, -1, 0], 9);
          R3.curlT[0] = 0.55;
        }
      } else if (s === "take") {
        R3.bendT = 0.66;
        gripCup(11);
      } else if (s === "cup" || s === "back") {
        if (cup.held) {
          const q = this.cupPose(c2);
          cup.p = q.p;
          cup.q = q.q;
        }
        R3.bendT = s === "back" ? 0.66 * span2(c2.s, 0, 0.75) * (1 - span2(c2.s, 0.9, 1.35)) : 0.66 * (1 - span2(c2.s, 0, 0.7));
        if (s === "cup" || c2.s < 0.95) gripCup(18);
        const u = s === "cup" ? span2(c2.s, 0.35, 1) : 1 - span2(c2.s, 0, 0.3);
        if (u > 0.05) {
          this.put(0, V.add(cup.p, Q.rot(cup.q, [0.012, -0.013, 0])), V.norm(V.add(V.mul(L, -0.88), V.mul(F, 0.45))), Q.rot(cup.q, [0, 1, 0]), 12, V.add(V.mul(L, 0.8), [0, -0.9, 0]));
          R3.curlT[0] = 0.45;
        }
        if (s === "cup" && c2.sp !== void 0) {
          const a = span2(c2.sp, 0.5, 1.4) * (1 - span2(c2.sp, 2.4, 3.2));
          this.nod = [0, -0.12 * a + 0.34 * (c2.tilt || 0)];
        }
      } else if (s === "dates") {
        const u = span2(c2.s, 0, 0.9) * (1 - span2(c2.s, 1.1, 1.6));
        R3.bendT = 0.7 * u;
        if (c2.s < 1.25) this.put(0, V.lerp(V.mul(R3.palm(0), S), V.add(T.dish, [0, 0.075, 0]), 1), F, V.norm(V.add([0, 1 - 1.7 * span2(c2.s, 0.75, 1), 0], V.mul(L, -0.5 * span2(c2.s, 0.6, 1)))), 6);
        R3.curlT[0] = 0.6;
      } else if (s === "sweet") this.eatHands(c2, V.add(T.dish, [0, 0.045, 0]), 0.7);
    }
    // つまんで食べる：0–.85 取りに行く、.85–2.45 口へ、2.45 で口に入る
    eatHands(c2, from, bend) {
      const R3 = this.A.rig, y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], L = [Math.cos(y), 0, -Math.sin(y)], t = c2.s, u = span2(t, 0.9, 1.9), lp = V.mad(this.lips(), F, 0.01);
      R3.bendT = bend * span2(t, 0, 0.75) * (1 - span2(t, 0.9, 1.6));
      if (t < 2.75) {
        const pin = V.lerp(from, lp, u), f = V.norm(V.lerp(V.add(V.mul(F, 0.55), V.add(V.mul(L, 0.3), [0, -0.75, 0])), V.add(V.mul(L, 0.62), V.add(V.mul(F, -0.42), [0, 0.66, 0])), u)), n = V.norm(V.lerp(V.add([0, -0.6, 0], V.mul(F, -0.6)), V.add(V.mul(F, -0.8), [0, -0.35, 0]), u));
        this.put(1, V.add(V.mad(pin, f, -0.072), V.mul(n, -0.018)), f, n, 10, V.add(V.mul(L, -0.75), [0, -1, 0]));
        R3.curlT[1] = 1;
        c2.pin = pin;
      }
      this.nod = [0, -0.08 * span2(t, 1.6, 2.2) * (1 - span2(t, 2.6, 3.2))];
    }
    pinch() {
      const R3 = this.A.rig, G2 = R3.grip(1);
      return V.mul(V.add(G2.p, V.add(V.mul(G2.f, 0.072 / S), V.mul(G2.n, 0.026 / S))), S);
    }
    // ---- 敷物から空と泉を見る
    starView() {
      const s = this.seats.get(this.picnic), night = this.night;
      const c2 = this.cur;
      if (night && this.g.signs > 0.4) {
        c2.sg = Math.max(0, Math.ceil(this.g.signs) - 1);
        this.toSign();
      } else {
        const t = [s.x, s.y + 0.55, s.z];
        this.view({ yaw: s.yaw + Math.PI - 0.55, pitch: 0.1, dist: 3.6, tgt: t, move: 1 });
        c2.night = night;
      }
    }
    toSign() {
      const c2 = this.cur, s = this.seats.get(this.picnic), d = signDir(c2.sg % SIGNS.length), y = Math.atan2(d[0], d[2]), el = Math.asin(d[1]);
      c2.dir = d;
      c2.pt = 0;
      const pt = el - 0.23, D5 = 2.5, a = y + Math.PI - 0.06, q = [s.x - Math.sin(a) * 0.35 + Math.cos(a) * 0.78, s.z - Math.cos(a) * 0.35 - Math.sin(a) * 0.78], h = W.H(q[0] + Math.sin(a) * D5 * Math.cos(pt), q[1] + Math.cos(a) * D5 * Math.cos(pt)) + 0.36;
      this.view({ yaw: a, pitch: -pt, dist: D5, tgt: [q[0], h + D5 * Math.sin(pt), q[1]], move: 1, sky: 1 });
      this.g.emit("star");
    }
    skyTap(d) {
      const c2 = this.cur;
      if (!c2 || c2.n !== "stars" || c2.out) return false;
      const n = Math.ceil(this.g.signs);
      if (!this.night || n < 1) return false;
      let b = -1, bd = 0.32;
      for (let i = 0; i < n; i++) {
        const q = V.dot(d, signDir(i));
        const a = Math.acos(clamp(q, -1, 1));
        if (a < bd && i !== c2.sg) {
          bd = a;
          b = i;
        }
      }
      c2.sg = b >= 0 ? b : ((c2.sg ?? -1) + 1) % n;
      this.toSign();
      return true;
    }
    starStep(dt, c2) {
      const n = this.g.signs;
      if (c2.dir) {
        c2.pt += dt;
        const p = this.A.pos;
        this.g.look(p[0] + c2.dir[0] * 40, p[1] + 1 + c2.dir[1] * 40, p[2] + c2.dir[2] * 40, 0.3);
        if (!this.night) {
          c2.dir = null;
          this.starView();
        }
      } else if (this.night && n > 0.4 && this.g.phase === "glow") this.starView();
      c2.hands = () => {
        if (!c2.dir) return;
        const R3 = this.A.rig, u = span2(c2.pt, 0.5, 1.4) * (1 - span2(c2.pt, 5.2, 6.4));
        if (u > 0.02) {
          const d = V.norm(V.add(c2.dir, [0, 0.42, 0])), sh2 = R3.T[R3.B["shoulder.R"]];
          R3.hand[1] = { p: V.add(sh2, V.mul(d, 0.54)), f: d, n: V.norm([0.2 * d[2], -1, -0.2 * d[0]]), r: 5 };
          R3.curlT[1] = 0.5;
        }
      };
    }
    // ---- なつめやし：木に触ると実が落ちる
    harvest(i) {
      const g = this.g, o = this.o, a = o.at(i);
      if (this.hold >= 3 && !this.cur) return false;
      const p = this.A.pos, d = V.norm([p[0] - a[0], 0, p[2] - a[2]]);
      let b = null;
      for (let k = 0; k < 16 && !b; k++) {
        const t = Math.atan2(d[0], d[2]) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, x = a[0] + Math.sin(t) * 0.95, z = a[2] + Math.cos(t) * 0.95;
        if (W.free(x, z) && W.pool - W.S(x, z) < -0.03 && g.flow.walk([p[0], p[2]], [x, z])) b = [x, z];
      }
      if (!b && Math.hypot(p[0] - a[0], p[2] - a[2]) < 1.6) b = [p[0], p[2]];
      if (!b) return false;
      this.go(b[0], b[1], () => {
        g.gesture("raise", 1.7, a);
        g.after(0.55, () => {
          g.react(i, "sway", 0);
          this.drop(i, 5);
        });
        g.after(1.9, () => {
          if (!g.goal && !this.cur) this.pick();
        });
      });
      return true;
    }
    drop(i, n) {
      const b = this.B.get(i), a = this.o.at(i), p = this.A.pos, y = Math.atan2(p[0] - a[0], p[2] - a[2]), cx = (b.lo[0] + b.hi[0]) / 2, cz = (b.lo[2] + b.hi[2]) / 2, top = b.hi[1] - (b.hi[1] - b.lo[1]) * 0.3;
      this.fall = this.fall.filter((f) => f.fox).slice(0, 4);
      for (let k = 0; k < n; k++) {
        const s = (k % 2 ? 1 : -1) * (0.09 + 0.1 * Math.ceil(k / 2)), r = 0.3 + 0.1 * (k % 3), x = p[0] - Math.sin(y) * r + Math.cos(y) * s, z = p[2] - Math.cos(y) * r - Math.sin(y) * s, h = Math.min(top, W.S(x, z) + 6);
        this.fall.push({ p: [lerp(x, cx, 0.35), h + rnd(0, 0.5), lerp(z, cz, 0.35)], to: [x, z], v: 0, T: -k * 0.09, q: Q.mul(qy5(rnd(0, 6)), qx4(rnd(0, 6))), w: rnd(4, 9), n: 0, x0: lerp(x, cx, 0.35), z0: lerp(z, cz, 0.35), h0: 0 });
      }
      this.A.audio.on("fruit");
    }
    falling(dt) {
      for (const f of this.fall) {
        if (f.gone || f.held || f.done) continue;
        f.T += dt;
        if (f.T < 0) continue;
        f.v -= 9.8 * dt;
        f.p[1] += f.v * dt;
        const u = clamp(f.T / 1, 0, 1);
        f.p[0] = lerp(f.x0, f.to[0], u);
        f.p[2] = lerp(f.z0, f.to[1], u);
        f.q = mul4(qx4(f.w * dt), f.q);
        const h = W.S(f.p[0], f.p[2]) + 0.012;
        if (f.p[1] < h) {
          f.p[1] = h;
          if (f.n++ === 0) {
            this.g.dust([f.p[0], h, f.p[2]], 0.1, 1);
            this.A.audio.on("tap");
          }
          if (Math.abs(f.v) < 0.9) {
            f.done = 1;
            const a = rnd(0, 6.28);
            f.q = mul4(qy5(a), qx4(Math.PI / 2));
          } else f.v = Math.abs(f.v) * 0.26;
        }
      }
      if (this.fall.length && this.fall.every((f) => f.gone)) this.fall = [];
    }
    // しゃがんで拾い、左の手のひらへ
    pick() {
      const L = this.fall.filter((f) => !f.gone && !f.fox);
      if (!L.length) return;
      const p = this.A.pos, m = L.reduce((a, f) => [a[0] + f.to[0] / L.length, a[1] + f.to[1] / L.length], [0, 0]), yaw = Math.atan2(m[0] - p[0], m[1] - p[2]), y = W.S(p[0], p[2]), s = { ...this.kneelAt(p[0], y, p[2], yaw, 0.01, y - 0.3), fx: p[0], fz: p[2], floor: y, base: -9 };
      this.cur = { n: "pick", spot: s, t: 0, k: 0, obj: {}, s: 0 };
      this.g.goal = null;
      this.g.act = null;
      this.sitDown(s);
      const tg = [p[0] + Math.sin(yaw) * 0.18, y + 0.42, p[2] + Math.cos(yaw) * 0.18];
      if (this.A.cam.D < 14) this.view(this.side(yaw, tg, 2.9, 0.26, 1.25));
    }
    pickStep(dt, c2) {
      const R3 = this.A.rig;
      if (R3.sk < 0.85) return;
      c2.s += dt;
      if (!c2.it) {
        const p = this.A.pos, L = this.fall.filter((f2) => !f2.gone && !f2.fox && f2.done).sort((a, b) => Math.hypot(a.p[0] - p[0], a.p[2] - p[2]) - Math.hypot(b.p[0] - p[0], b.p[2] - p[2]));
        if (this.hold >= 3 || !L.length) {
          c2.s2 = (c2.s2 || 0) + dt;
          if (c2.s2 > 0.35) {
            for (const f2 of this.fall) if (!f2.gone) f2.fox = 1;
            this.leave();
          }
          c2.hands = null;
          return;
        }
        c2.it = L[0];
        c2.s = 0;
      }
      c2.hands = () => {
        const f2 = c2.it;
        if (!f2) {
          if (this.hold) this.carry();
          R3.bendT = 0;
          return;
        }
        const y = R3.yaw, F = [Math.sin(y), 0, Math.cos(y)], L = [Math.cos(y), 0, -Math.sin(y)], t = c2.s, u = span2(t, 0.62, 1.18);
        this.carry();
        const pl2 = V.add(this.palmW(0), [0, 0.035, 0]), g0 = f2.g0 || (f2.g0 = f2.p.slice()), pin = V.lerp(g0, pl2, u);
        pin[1] += 0.05 * Math.sin(Math.PI * u);
        R3.bendT = 0.95 * span2(t, 0, 0.5) * (1 - span2(t, 0.6, 1));
        const fd = V.norm(V.lerp(V.add(V.mul(F, 0.45), [0, -0.9, 0]), V.add(V.mul(L, 0.75), V.add(V.mul(F, 0.2), [0, -0.6, 0])), u)), n = V.norm(V.lerp(V.add(V.mul(F, -0.75), [0, -0.5, 0]), V.add(V.mul(F, -0.6), [0, -0.7, 0]), u));
        this.put(1, V.add(V.mad(pin, fd, -0.072), V.mul(n, -0.022)), fd, n, 13, V.add(V.mul(L, -0.8), [0, -0.3, 0]));
        R3.curlT[1] = t > 0.5 ? 1.1 : 0.5;
        this.g.look(...pin, 0.2);
      };
      const f = c2.it;
      if (c2.s > 0.58) f.held = 1;
      if (c2.s > 1.24) {
        f.gone = 1;
        this.hold++;
        c2.it = null;
        this.A.audio.on("tap");
      }
    }
    // ---- 分ける：手のひらを、相手の口もとへ
    // 姫に触れると、一つ食べる
    eat() {
      if (!this.hold || this.cur) return false;
      this.cur = { n: "feed", who: "me", t: 0, k: 0, s: 0, obj: {}, stand: 1 };
      this.g.goal = null;
      this.g.act = null;
      return true;
    }
    feedFox() {
      if (!this.hold) return false;
      const F = this.A.fox, p = this.A.pos;
      if (this.cur && this.cur.n === "feed") return true;
      const go = () => {
        if (this.cur || !this.hold) return;
        const q = this.A.pos, yaw = Math.atan2(F.p[0] - q[0], F.p[2] - q[2]), y = W.S(q[0], q[2]), s = { ...this.kneelAt(q[0], y, q[2], yaw, 0.01, y - 0.3), fx: q[0], fz: q[2], floor: y, base: -9 };
        this.cur = { n: "feed", who: "fox", spot: s, t: 0, k: 0, s: 0, obj: {} };
        this.g.goal = null;
        this.g.act = null;
        this.sitDown(s);
        F.path = null;
        const tg = [q[0] + Math.sin(yaw) * 0.22, y + 0.38, q[2] + Math.cos(yaw) * 0.22];
        if (this.A.cam.D < 14) this.view(this.side(yaw, tg, 2.7, 0.18, 1.1));
      };
      if (Math.hypot(F.p[0] - p[0], F.p[2] - p[2]) < 2.6) go();
      else this.go(F.p[0], F.p[2], go);
      return true;
    }
    // 子ぎつねの居場所：手のひらの前
    foxSpot() {
      const c2 = this.cur;
      if (!c2 || c2.n !== "feed" || c2.who !== "fox" || c2.out) return null;
      const s = c2.spot;
      return [s.x + Math.sin(s.yaw) * 0.78, s.z + Math.cos(s.yaw) * 0.78, s.yaw + Math.PI];
    }
    feedStep(dt, c2) {
      const R3 = this.A.rig, F = this.A.fox;
      if (c2.who === "me") {
        c2.s += dt;
        c2.hands = () => {
          this.carry();
          const p = V.add(this.palmW(0), [0, 0.03, 0]);
          this.eatHands(c2, p, 0);
        };
        if (c2.s > 0.85 && !c2.tk) {
          c2.tk = 1;
          this.hold--;
        }
        if (c2.s > 2.45) c2.tk = 2;
        if (c2.s > 3) {
          this.cur = null;
          const f = this.next;
          this.next = null;
          if (f) f();
        }
        return;
      }
      if (R3.sk < 0.9) return;
      const q = this.foxSpot(), near = Math.hypot(F.p[0] - q[0], F.p[2] - q[1]) < 0.16;
      c2.w = (c2.w || 0) + dt;
      const gap = F.eat ? V.dist(F.muzzle(), F.eat) : 1;
      if (F.eat && c2.s > 2.35 && gap > 0.05 && (c2.w2 = (c2.w2 || 0) + dt) < 2.5) {
      } else if (near || c2.s > 1.5 || c2.w > 4) c2.s += dt;
      const y = R3.yaw, Fd = [Math.sin(y), 0, Math.cos(y)], L = [Math.cos(y), 0, -Math.sin(y)];
      const mz = F.muzzle ? F.muzzle() : V.add(F.p, [0, 0.2, 0]);
      c2.hands = () => {
        this.carry();
        const t = c2.s, u = span2(t, 0.75, 1.3) * (1 - span2(t, 2.9, 3.4)), pr = V.add(this.palmW(0), [0, 0.035, 0]), out = [c2.spot.x + Fd[0] * 0.42, c2.spot.floor + 0.165, c2.spot.z + Fd[2] * 0.42];
        R3.bendT = 0.55 * u;
        if (t < 0.75) {
          const a = span2(t, 0, 0.6), n = [0, -1, 0];
          this.put(1, V.add(pr, V.mul([0, 0.05 * (1 - a), 0], 1)), V.norm(V.add(V.mul(L, 0.8), V.mul(Fd, 0.3))), n, 10);
        } else this.put(1, V.lerp(V.add(pr, V.mul(L, -0.12)), out, u), V.norm(V.add(V.mul(Fd, 0.95), V.mul(L, 0.15))), [0, 1, 0], 9, V.add(V.mul(L, -0.8), [0, -0.6, 0]));
        R3.curlT[1] = t < 0.75 ? 0.9 : 0.42;
        c2.out_ = out;
        this.g.look(...t > 1 ? mz : pr, 0.2);
      };
      if (c2.s > 0.7 && !c2.tk) {
        c2.tk = 3;
        this.hold--;
      }
      if (c2.s > 1.45 && c2.s <= 3) {
        if (!F.eat) F.eatT = 0.5;
        F.eat = V.add(this.palmW(1), [0, 0.03, 0]);
      }
      if (c2.s > 2.6 && c2.tk === 3) {
        c2.tk = 4;
        F.wag = 1;
        this.A.audio.on("munch");
        for (let k = 0; k < 4; k++) this.A.parts.add(K2.sand, mz[0], mz[1], mz[2], { vx: rnd(-0.2, 0.2), vz: rnd(-0.2, 0.2), vy: rnd(0.1, 0.4), g: 5, s: 6e-3, T: 0.7 });
      }
      if (c2.s > 3) {
        F.eat = null;
        F.eatT = 0;
      }
      if (c2.s > 3.7) {
        F.jump();
        this.A.audio.on("yip", { pan: 0 });
        this.leave();
      }
    }
    // 子ぎつねは、姫のとなりの板にとび乗る
    foxRide(dt) {
      const F = this.A.fox, y = this._f;
      if (!y || !y.aboard || !this.cur || this.cur.n !== "ferry") {
        if (F.ride) {
          F.ride = null;
          if (y && y.dock) F.place(y.dock.px + 0.5, y.dock.pz + 0.3, F.yaw);
        }
        return false;
      }
      const out = y.st === "off";
      F.rt = clamp((F.rt || 0) + (out ? -dt : this.cur.t > 1.5 ? dt : 0) / 0.8, 0, 1);
      const w = y.world([-1.66, 0.262, 0.43]), a = out && y.dock ? [y.dock.px + 0.5, W.S(y.dock.px + 0.5, y.dock.pz + 0.3), y.dock.pz + 0.3] : F.rf, u = ease2(F.rt), p = V.lerp(a, w, u);
      p[1] += 0.45 * Math.sin(Math.PI * u);
      F.ride = { p, yaw: Math.atan2(w[0] - a[0], w[2] - a[2]) * 0 + this.A.rig.yaw };
      F.sitT = u > 0.98 ? 1 : 0;
      F.lookT = [p[0] + Math.sin(F.yaw) * 6 + 2 * Math.sin(this.A.time * 0.4), p[1] + 0.5, p[2] + Math.cos(F.yaw) * 6];
      F.move(dt, { yaw: null, v: 0 });
      return true;
    }
    // のこった実は、子ぎつねが食べる
    crumbs() {
      return this.fall.find((f) => f.fox && !f.gone && f.done);
    }
    // ---- 描く物を並べる
    draw(P2) {
      P2.begin();
      const eye = this.A.cam.eye, c2 = this.cur, T = this.tea;
      if (T && V.dist(eye, T.T) < 40) {
        const y = qy5(T.yaw), pot = c2 && c2.obj.pot ? c2.obj.pot : T.pot, cup = c2 && c2.obj.cup ? c2.obj.cup : T.cup;
        P2.put("tray", T.tray, y);
        const G2 = this.A.rig.grip(1), wd2 = (v) => V.mul(v, S);
        const [pp, pq] = this.potNow(c2, pot);
        let cp = cup.p, cq = cup.q;
        if (cup.held) {
          const ps = 0.55, n = Q.rot(cup.q, [Math.cos(ps), 0, -Math.sin(ps)]), want = V.mad(V.add(cup.p, Q.rot(cup.q, [0, 0.03, 0])), n, -0.045), e = V.sub(wd2(G2.p), want);
          if (V.len(e) < 0.12) cp = V.add(cup.p, e);
        }
        P2.put("pot", pp, pq);
        this.cupAt(P2, cp, cq, T.cup.fill);
        for (const q of T.cups) this.cupAt(P2, q, y, 0.8);
        P2.put("dish", T.dish, y);
        for (let i = 0; i < T.dates; i++) {
          const a = i * 2.4 + 0.5, r = i < 5 ? 0.036 : 0.016;
          P2.put("date", V.add(T.dish, [Math.cos(a) * r, 0.022 + (i < 5 ? 0 : 0.02), Math.sin(a) * r]), mul4(qy5(a * 1.7), qx4(1.45)));
        }
        if (c2 && c2.flow && !c2.out) {
          const tip = V.add(pp, Q.rot(pq, SPOUT)), y1 = cup.p[1] + 0.012 + 0.036 * T.cup.fill, h = Math.max(0.01, tip[1] - y1);
          P2.put("stream", [tip[0], tip[1], tip[2]], qx4(Math.PI), [34e-4, h, 34e-4]);
        }
      }
      if (this._f) this._f.draw(P2);
      for (const f of this.fall) {
        if (f.gone || f.T < 0) continue;
        let p = f.p;
        if (f.held && c2) {
          p = this.pinch();
        }
        P2.put("date", p, f.q, 1.12);
      }
      if (this.hold > 0 || c2 && c2.tk) {
        const R3 = this.A.rig, G2 = R3.grip(0), t = V.norm(G2.t), n = V.norm(G2.n), f = V.norm(G2.f);
        for (let k = 0; k < this.hold; k++) {
          const a = (k - 1) * 0.024, p = V.add(V.mul(G2.p, S), V.add(V.add(V.mul(t, a), V.mul(n, 0.016)), V.mul(f, 0.012 + (k === 1 ? 0.01 : 0))));
          P2.put("date", p, mul4(R3.R[R3.B["wrist.L"]], qx4(0.2 + k * 0.25)));
        }
        if (c2 && c2.tk === 1) {
          const p = this.pinch(), m = clamp(1 - (c2.s - 2.15) / 0.3, 0, 1);
          if (m > 0.02) P2.put("date", p, Q.fromTo([0, 1, 0], G2.n), m);
        }
        if (c2 && c2.tk === 3) {
          const g2 = R3.grip(1);
          P2.put("date", V.add(V.mul(g2.p, S), V.add(V.mul(g2.n, 0.016), V.mul(g2.f, 0.02))), mul4(R3.R[R3.B["wrist.R"]], qx4(0.3)));
        }
      }
    }
    cupAt(P2, p, q, fill) {
      P2.put("cup", p, q);
      if (fill > 0.03) {
        const h = 0.012 + 0.036 * fill, r = lerp(0.62, 1, fill);
        P2.put("tea", V.add(p, Q.rot(q, [0, h, 0])), [0, 0, 0, 1], [r, 1, r]);
      }
    }
  };

  // src/game/game.js
  var rnd2 = (a, b) => a + Math.random() * (b - a);
  var P0 = -1.78;
  var R2 = 6.2832;
  var levelOf = (f) => lerp(P0, 0, clamp(f, 0, 1));
  var Game = class {
    constructor(app2) {
      this.app = app2;
      this.o = app2.objs;
      this.flow = new Flow();
      this.t = 0;
      this.phase = "play";
      this.pt = 0;
      this.round = 0;
      this.fill = 0;
      this.due = 0;
      this.day = 0;
      this.lampR = 0;
      this.blm = [0, 0, -9, -9];
      this.green = 0.25;
      this.greenT = 0.25;
      this.moonT = 0;
      this.signs = 0;
      this.idle = 0;
      this.touched = 0;
      this.q = [];
      this.tw = /* @__PURE__ */ new Map();
      this.spin = /* @__PURE__ */ new Map();
      this.used = /* @__PURE__ */ new Map();
      this.goal = null;
      this.act = null;
      this.poi = null;
      this.poiT = 0;
      this.air = 2.2;
      this.ev = [];
      this.log = [];
      this.rp = 0;
      this.flowV = 0;
      this.auto = false;
      this.hint = null;
      this.springs = [];
      this.nlit = 0;
      const o = this.o, n = o.n;
      this.R = new Array(n);
      this.far = new Uint8Array(n);
      this.D = new Float32Array(n);
      this.people = [];
      this.src = [];
      for (let i = 0; i < n; i++) {
        const p = o.at(i), t = o.type(i), k = o.name(i);
        this.D[i] = Math.hypot(p[0], p[2]);
        this.far[i] = Math.max(Math.abs(p[0]), Math.abs(p[2])) > 62 ? 1 : 0;
        if (t === "character" && o.mk[i] === 5 && this.D[i] < 75) this.people.push(i);
      }
      this.gid = { lamp: [], window: [], character: [], tree: [], green: [], prop: [], stone: [], house: [], shop: [], tower: [], any: [] };
      for (let i = 0; i < n; i++) {
        const t = o.type(i), k = o.name(i);
        if (this.gid[t]) this.gid[t].push(i);
        if (t === "scatter") {
          if (GREEN(k)) this.gid.green.push(i);
          else if (STONE(k)) this.gid.stone.push(i);
        } else if (!o.par[i] && t !== "character") this.gid.any.push(i);
      }
      for (let i = 0; i < n; i++) if (!this.far[i] && !o.par[i] && this.rule(i).big && o.type(i) !== "door") this.src.push(i);
      this.src = this.src.filter((i) => !["noria_frame", "spill", "w_leak", "garden", "stonebridge", "gatehouse"].includes(o.name(i)));
      this.life = new Life(this);
      this.life.mount = new Mount(this.life);
    }
    audio(n, d) {
      this.app.audio.on(n, d);
    }
    emit(n, d) {
      this.log.push([+this.t.toFixed(2), n]);
      this.app.audio.on(n, d);
    }
    rule(i) {
      const o = this.o;
      return this.R[i] || (this.R[i] = rule(o.type(i), o.name(i), o.dim(i), o.mv.has(i) ? o.mv.get(i)[1] : ""));
    }
    tween(key, set, a, b, T, dl = 0) {
      this.tw.set(key, { set, a, b, T, t: -dl });
    }
    after(dl, f) {
      this.q.push({ t: this.t + dl, f });
    }
    pan(p) {
      const c2 = this.app.cam.project(p);
      return c2 ? clamp((c2[0] - 0.5) * 1.4, -0.9, 0.9) : 0;
    }
    // ---- 1つの物が反応する
    top(i) {
      const p = this.o.at(i), s = this.o.dim(i);
      return [p[0], p[1] + (this.o.par[i] ? 0 : s[1]), p[2]];
    }
    dist(p) {
      return V.dist(p, this.app.cam.eye);
    }
    lit(i, dl = 0) {
      const o = this.o;
      if (o.D[i * 4 + 3] >= 1) return;
      const a = o.D[i * 4 + 3];
      this.nlit++;
      this.tween("l" + i, (v) => o.light(i, v), a, 1, 0.7, dl);
    }
    open(i, amp = 1) {
      const o = this.o, k = o.mk[i];
      if (k !== 1 && k !== 2) return;
      const a = o.S[256 * 128 * 4 + i * 4 + 3], c2 = o.D[i * 4 + 2];
      this.tween("o" + i, (v) => o.open(i, v), c2, a * amp, 1.5);
      const g = this.shut = this.shut || /* @__PURE__ */ new Map();
      g.set(i, this.t + rnd2(9, 13));
    }
    wheel(i) {
      this.spin.set(i, { v: (this.spin.get(i) || { v: 0 }).v, e: this.t + 9 });
    }
    dust(p, s, n = 4, up = 0) {
      const P2 = this.app.parts, d = this.dist(p), k = Math.max(1, d / 60);
      for (let j = 0; j < n; j++) {
        const a = rnd2(0, R2);
        P2.add(K2.dust, p[0] + Math.cos(a) * s * 0.5, p[1] + 0.08 + up, p[2] + Math.sin(a) * s * 0.5, { vx: Math.cos(a) * 0.5 * k, vz: Math.sin(a) * 0.5 * k, vy: 0.35 * k, s: rnd2(0.18, 0.34) * Math.min(3, 0.6 + s * 0.25) * k, grow: 1.8, T: rnd2(1.2, 2.1), w: 0.5, d: 1.2 });
      }
    }
    sandfall(i, n = 14) {
      const p = this.o.at(i), s = this.o.dim(i), P2 = this.app.parts, y = this.o.yaw[i] * Math.PI / 180, k = Math.max(1, this.dist(p) / 45);
      for (let j = 0; j < n; j++) {
        const u = rnd2(-0.5, 0.5) * s[0], v = (Math.random() < 0.5 ? -0.5 : 0.5) * s[2], x = p[0] + Math.cos(y) * u + Math.sin(y) * v, z = p[2] - Math.sin(y) * u + Math.cos(y) * v;
        P2.add(K2.sand, x, p[1] + s[1] * rnd2(0.6, 0.95), z, { g: 5, d: 0.6, s: 0.022 * k, T: 1.6, t: -rnd2(0, 0.7), w: 0.3 });
      }
    }
    spray(p, w, big) {
      const P2 = this.app.parts, k = Math.max(1, this.dist(p) / 40), n = big ? 90 : 26;
      for (let j = 0; j < n; j++) {
        const a = rnd2(0, R2), r = rnd2(0, w), v = rnd2(0.5, 1.3);
        P2.add(K2.drop, p[0] + Math.cos(a) * r * 0.3, p[1], p[2] + Math.sin(a) * r * 0.3, { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rnd2(2.2, big ? 4.6 : 3.2), g: 9.8, d: 0.15, s: rnd2(0.01, 0.026) * k, T: 2, t: -rnd2(0, big ? 2.6 : 0.4), w: 0.05 });
      }
    }
    birds(p, n = 9) {
      const P2 = this.app.parts, d = this.dist(p), s = Math.max(0.24, d * 55e-4), R3 = Math.max(5, d * 0.05) * rnd2(0.8, 1.3), T = 9, dir2 = Math.random() < 0.5 ? 1 : -1;
      for (let j = 0; j < n; j++) {
        const a0 = rnd2(0, 1.4), h = rnd2(0.35, 0.7) * R3, c2 = [p[0] + rnd2(-1, 1) * s * 2, p[1], p[2] + rnd2(-1, 1) * s * 2], sp = rnd2(0.95, 1.1), of = rnd2(0.85, 1.2);
        P2.add(K2.bird, c2[0], c2[1], c2[2], { s, T, t: -j * 0.05, d: 0, w: 0, f: (q) => {
          const u = q.t / T, e = Math.sin(Math.PI * Math.min(1, u * 1.02)), r = R3 * e * of, a = a0 + dir2 * (u * 9 * sp), nx = p[0] + Math.cos(a) * r - Math.cos(a0) * r * 0.2, nz = p[2] + Math.sin(a) * r, ny = p[1] + h * Math.pow(e, 0.7) + 0.1 * s * Math.sin(q.t * 5 + j);
          q.vx = nx - q.x;
          q.vz = nz - q.z;
          q.x = nx;
          q.y = ny;
          q.z = nz;
          const l = Math.hypot(q.vx, q.vz) || 1;
          q.vx = q.vx / l * 1e-4;
          q.vz = q.vz / l * 1e-4;
        } });
      }
    }
    leaves(i) {
      const p = this.o.at(i), s = this.o.dim(i), k = Math.max(1, this.dist(p) / 40), pk = this.o.name(i).includes("orange") || this.o.name(i).includes("pome") ? 1 : 0;
      for (let j = 0; j < 10; j++) {
        const a = rnd2(0, R2), r = rnd2(0.1, 0.45) * Math.max(s[0], s[2]);
        this.app.parts.add(j < 4 && pk ? K2.petal : K2.leaf, p[0] + Math.cos(a) * r, p[1] + s[1] * rnd2(0.55, 0.9), p[2] + Math.sin(a) * r, { s: rnd2(0.045, 0.075) * k, T: rnd2(3.5, 6), t: -rnd2(0, 0.8), d: 1.4, w: 0.35 });
      }
    }
    react(i, verb, depth, amp = 1) {
      const o = this.o, P2 = o.at(i), s = o.dim(i), root = o.root(i);
      this.app.O && this.hist && this.hist.push([i, verb, depth]);
      if (i === o.fox) this.app.fox.jump();
      if (verb === "light" || verb === "glow") {
        this.lit(i);
        if (o.mk[i]) o.set(i, this.t, amp * 0.6);
        else o.set(i, this.t, 0.01);
      } else if (verb === "open") {
        this.open(i, amp);
        if (depth === 0) this.dust([P2[0], W.H(P2[0], P2[2]), P2[2]], 0.8, 3);
      } else if (verb === "spin") {
        this.wheel(i);
        for (const c2 of o.kids.get(i) || []) if (o.mk[c2] === 3) this.wheel(c2);
        if (!o.mk[i]) o.set(i, this.t, 0.4);
      } else if (verb === "flock") {
        o.set(i, this.t, amp);
        this.birds([P2[0], P2[1] + s[1], P2[2]]);
      } else {
        o.set(i, this.t, amp);
        if (verb === "sway" && o.type(i) === "tree") this.leaves(i);
      }
      if (verb === "home" || verb === "seep" || verb === "bell" || verb === "stall") {
        if (depth < 2) {
          if (!o.par[i] && s[1] > 0.6) this.sandfall(i, depth ? 6 : 16);
          this.dust([P2[0], Math.max(W.H(P2[0], P2[2]), P2[1]), P2[2]], Math.min(6, Math.max(s[0], s[2]) * 0.5), depth ? 2 : 4);
        }
      } else if (verb === "hop" && depth === 0) this.dust(P2, Math.min(1.5, s[0]), 2);
      if (verb === "gush" || verb === "spin" && this.rule(i).big || verb === "splash") {
        const y = o.type(root) === "building" || o.type(root) === "tower" ? W.H(P2[0], P2[2]) + 0.6 : P2[1] + s[1] * 0.75;
        this.spray([P2[0], Math.max(y, W.pool + 0.05), P2[2]], Math.min(2, s[0]), verb !== "splash" && depth === 0);
      }
      if (depth === 0 && !o.mk[i] && !o.mk[root] && verb !== "gush" && verb !== "splash") this.dust([P2[0], P2[1] + 0.05, P2[2]], Math.min(4, Math.max(s[0], s[2]) * 0.6), 6);
      if (o.par[i] && depth === 0 && o.mk[root] && !["light", "glow", "open"].includes(verb)) o.set(root, this.t, amp);
    }
    // 近い順に n 個
    near(list, p, n, R3, self2) {
      const o = this.o, r2 = R3 * R3, best = [];
      for (const j of list) {
        if (j === self2) continue;
        const dx = o.pos[j * 3] - p[0], dz = o.pos[j * 3 + 2] - p[2], d = dx * dx + dz * dz;
        if (d > r2 || o.par[j] && o.root(j) === self2) continue;
        if (best.length < n) {
          best.push([d, j]);
          best.sort((a, b) => a[0] - b[0]);
        } else if (d < best[n - 1][0]) {
          best[n - 1] = [d, j];
          best.sort((a, b) => a[0] - b[0]);
        }
      }
      return best.map((q) => q[1]);
    }
    who(c2, i) {
      const o = this.o, root = o.root(i), [a, b] = c2.who.split(":");
      if (a === "parent") return o.par[i] ? [root] : [];
      if (a === "kid") {
        const kd = (o.kids.get(root) || []).filter((j) => j !== i && o.type(j) === b);
        const p = o.at(i);
        return kd.sort((x, y) => V.dist(o.at(x), p) - V.dist(o.at(y), p)).slice(0, c2.n);
      }
      if (a === "near") {
        const p = o.at(i);
        return this.near(this.gid[b] || [], p, c2.n, this.far[i] ? Math.max(c2.r, 60) : c2.r, root);
      }
      return [];
    }
    chain(i, depth) {
      const r = this.rule(i);
      let k = 0;
      for (const c2 of r.chain) {
        if (c2.who === "birds") {
          const p = this.top(i);
          this.after(c2.dl, () => this.birds(p, 7));
          continue;
        }
        const L = this.who(c2, i);
        L.forEach((j, m) => {
          this.after(c2.dl + m * c2.gap, () => {
            this.react(j, c2.verb, depth + 1, 0.85);
            if (k++ % 2 === 0) this.app.audio.on("chain", { k: m, pan: this.pan(this.o.at(j)) });
            if ((c2.verb === "home" || c2.verb === "bell") && depth === 0) for (const w of (this.o.kids.get(j) || []).slice(0, 5)) {
              const t = this.o.type(w);
              if (t === "window" || t === "lamp") this.after(rnd2(0.2, 1), () => this.lit(w));
            }
          });
        });
      }
    }
    // ---- 砂の下の水脈：触った所から泉まで水が走る
    // 時間がたつほど、同じひと触れで集まる水が増える。案内に気づかず気ままに触っていても、必ず山場へ届く
    kind() {
      return 1 + 3.6 * sstep(8, 55, this.pt);
    }
    vein(p, gain, big) {
      let [x, , z] = p;
      if (this.phase !== "play" || gain <= 0) return;
      gain *= this.kind();
      const e = 60, m = Math.max(Math.abs(x), Math.abs(z));
      let dl = 0;
      if (m > e) {
        x *= e / m;
        z *= e / m;
        dl = 0.5 + Math.min(1.2, (m - e) / 900);
      }
      const WA = this.app.water, S2 = WA.streams;
      if (S2.length > 13) {
        let b = null, bd = 25;
        for (const q2 of S2) for (let k = 0; k < q2.path.length; k += 5) {
          const d = (q2.path[k][0] - x) ** 2 + (q2.path[k][1] - z) ** 2;
          if (d < bd && !q2.done) {
            bd = d;
            b = q2;
          }
        }
        if (b) {
          b.gain += gain;
          return;
        }
        this.due += gain;
        return;
      }
      const path = this.flow.path(x, z);
      if (path.length < 4) {
        this.due += gain;
        this.ring(x, z, 0.8);
        return;
      }
      const q = WA.addStream(path, big ? 1.3 : 0.75, Math.random() * 10, (a, b) => W.H(a, b));
      let cut = q.len;
      {
        let s = 0;
        for (let k = 1; k < path.length; k++) {
          s += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
          if (W.H(path[k][0], path[k][1]) < W.pool) {
            cut = Math.min(cut, s);
            break;
          }
        }
      }
      q.T = clamp(cut / 12, 1.3, 5.2);
      q.cut = cut;
      q.gain = gain;
      q.big = big;
      q.t = -dl;
      q.hold = big ? 4.2 : 2;
      q.wk = 0;
      this.wets(q);
    }
    wets(q) {
      const c2 = [];
      let s = 0;
      for (let k = 0; k < q.path.length; k++) {
        if (k) s += Math.hypot(q.path[k][0] - q.path[k - 1][0], q.path[k][1] - q.path[k - 1][1]);
        c2.push(s);
      }
      q.cum = c2;
    }
    ring(x, z, a) {
      const G2 = this.app.G, o = this.app.O.rip + this.rp * 4;
      this.rp = (this.rp + 1) % 16;
      G2.set([x, z, this.t, a], o);
    }
    streams(dt) {
      const WA = this.app.water, P2 = this.app.paint;
      let v = 0;
      for (const q of [...WA.streams]) {
        q.t += dt;
        if (q.t < 0) {
          q.head = -1;
          continue;
        }
        const u = q.t / q.T;
        q.head = u < 1 ? q.cut * (u * (1.35 - 0.35 * u)) : q.head + dt * 4;
        while (q.wk < q.cum.length && q.cum[q.wk] < q.head) {
          const w = q.path[q.wk];
          P2.wet(w[0], w[1], q.big ? 1.5 : 0.95, q.big ? 0.95 : 0.85);
          q.wk++;
        }
        if (u >= 1) {
          if (!q.done) {
            q.done = true;
            this.arrive(q);
          }
          const h = q.t - q.T;
          if (h < q.hold) this.due += q.gain * dt / q.hold;
          else {
            q.tail = Math.max(q.tail, 0) + dt * q.len * 0.55;
            q.w = Math.max(0.25, q.w - dt * 0.35);
            if (q.tail > q.len) {
              WA.drop(q);
              continue;
            }
          }
          if (h < q.hold + 0.6 && (q.rt = (q.rt || 0) - dt) < 0) {
            q.rt = 0.55;
            const e = this.mouth(q);
            this.ring(e[0], e[1], q.big ? 0.9 : 0.5);
          }
        }
        v += q.big ? 0.5 : 0.2;
      }
      this.flowV += (v - this.flowV) * (1 - Math.exp(-dt * 2));
    }
    mouth(q) {
      let k = 0;
      while (k < q.path.length - 1 && W.H(q.path[k][0], q.path[k][1]) > W.pool - 0.05) k++;
      return q.path[k];
    }
    arrive(q) {
      const e = this.mouth(q);
      this.emit("arrive");
      if (q.big) this.spray([e[0], W.pool + 0.03, e[1]], 0.8, false);
    }
    // ---- 触った
    use(i) {
      if (i === this.o.fox && this.phase !== "play") return this.foxTap();
      const r = this.rule(i), o = this.o, root = o.root(i), far = this.far[i], id = r.big ? root : i, c2 = this.used.get(id) || 0;
      this.used.set(id, c2 + 1);
      this.touched++;
      const P2 = o.at(i);
      this.react(i, r.verb, 0);
      this.chain(i, 0);
      this.app.audio.touch(r.snd, this.pan(P2), r.big);
      let g = c2 === 0 ? gainOf(r, far) : 4e-3;
      const near = !far && this.reach(i);
      if (r.big && c2 === 0 && near) {
        this.vein(P2, g * 0.4, false);
        this.goal && (this.goal.big = [i, g * 0.6]);
      } else this.vein(P2, g, r.big);
      this.look(P2[0], P2[1] + Math.min(4, o.dim(i)[1] * 0.6), P2[2], far ? 2.6 : 4);
      return r;
    }
    // 近くの物なら、姫がそばまで歩いて行く
    reach(i) {
      if (this.life.begin(i)) return false;
      const o = this.o, p = o.at(i), d = Math.hypot(p[0] - this.app.pos[0], p[2] - this.app.pos[2]);
      if (o.mk[i] === 5 && d < 14) this.after(0.2, () => 0);
      if (d < 1.9) {
        this.goal = null;
        this.gesture(o.dim(i)[1] < 0.9 ? "dip" : "raise", 1.8, p);
        return false;
      }
      return this.walkTo(p[0], p[2], { stop: 1.05, at: p, low: o.dim(i)[1] < 0.9 });
    }
    walkTo(x, z, x_ = {}) {
      if (this.life.cur) return this.life.walk(x, z, x_);
      const p = this.app.pos, P2 = this.flow.walk([p[0], p[2]], [x, z], x_.deep || 0.42);
      if (!P2) return false;
      this.goal = { P: P2, k: 1, t: 0, ...x_ };
      if (this.act && this.act.n !== "joy") this.act = null;
      return true;
    }
    look(x, y, z, T = 2.5) {
      this.poi = [x, y, z];
      this.poiT = T;
    }
    gesture(n, T, at4 = null) {
      this.act = { n, t: 0, T, at: at4, y0: this.app.rig.yaw };
    }
    // 画面の (u,v) に触れた
    tap(u, v) {
      const A = this.app, cam = A.cam, d = cam.ray(u, v), e = cam.eye, w = A.cv.clientWidth, h = A.cv.clientHeight;
      this.idle = 0;
      this.demo = false;
      A.audio.unlock();
      this.log.push([+this.t.toFixed(2), "tap"]);
      const md = moonDisc(this.moonT);
      if (A.light.isMoon && V.dot(d, md) > Math.cos(0.075)) return this.moon();
      const g = pickGround(e, d), gd = g ? V.dist(g, e) : 1e9;
      let wt = -1;
      if (d[1] < 0 && W.pool > -9) {
        const t = (W.pool - e[1]) / d[1], x = e[0] + d[0] * t, z = e[2] + d[2] * t;
        if (t > 0 && W.H(x, z) < W.pool - 0.02 && t < gd + 0.5 && Math.abs(x) < 100 && z > -66) wt = t;
      }
      const p = A.pos, c2 = cam.project(this.life.cur ? V.mul(A.rig.T[A.rig.B.chest], PS) : [p[0], p[1] + 0.72, p[2]]);
      if (c2) {
        const hp = 0.75 / (c2[2] * 2 * Math.tan(cam.fy / 2)), dy = Math.abs(v - c2[1]), dx = Math.abs(u - c2[0]) * (w / h);
        if (dy < Math.max(hp, 0.03) && dx < Math.max(hp * 0.42, 0.024) && c2[2] < gd + 1.5) return this.princess();
      }
      {
        const q = A.fox.p, e2 = cam.project([q[0], q[1] + 0.2, q[2]]);
        if (e2 && e2[2] < gd + 1.5) {
          const r = Math.max(0.3 / (e2[2] * 2 * Math.tan(cam.fy / 2)), 0.026);
          if (Math.hypot((u - e2[0]) * (w / h), v - e2[1]) < r) return this.foxTap();
        }
      }
      {
        const C4 = A.camel;
        for (const [q, R3] of [[C4.at([0, 1.35, 0], "back"), 0.78], [C4.at([0, 2.05, 1.6], "head"), 0.3], [C4.at([0, 1.45, 1.1], "n2"), 0.3]]) {
          const e2 = cam.project(q);
          if (e2 && e2[2] < gd + 2 && Math.hypot((u - e2[0]) * (w / h), v - e2[1]) < Math.max(R3 / (e2[2] * 2 * Math.tan(cam.fy / 2)), 0.02)) {
            this.use(this.life.mount.id);
            return ["object", this.life.mount.id];
          }
        }
      }
      if (this.blm[2] > 5) {
        const q = wt > 0 ? null : g;
        if (q && gd < 60) {
          const j = A.flowers.near(q[0], q[2], 0.45 + gd * 0.018);
          if (j >= 0) return this.flower(j);
        }
      }
      const L = A.picker.at(A, u, v, w, h, 22);
      let b = -1, bs = 9;
      for (const [i, q] of L) {
        const o = this.o, P2 = o.at(i), s = o.dim(i), dd = V.dist(P2, e) - Math.hypot(...s) * 0.5, t = o.type(i);
        if (dd > gd + 6 && dd > gd * 1.08) continue;
        if (wt > 0 && dd > wt + 6) continue;
        let k = q;
        if (t === "scatter") k += GREEN(o.name(i)) ? 0.3 : o.mk[i] ? 0.35 : 0.8;
        if (t === "character") k -= 0.35;
        if (o.par[i]) k -= 0.12;
        if (this.rule(i).big) k -= 0.2;
        if (k < bs) {
          bs = k;
          b = i;
        }
      }
      if (b >= 0 && !(bs > 0.75 && g && gd < 40)) {
        const o = this.o, bp = o.at(b), bz = o.dim(b);
        if (o.type(b) === "scatter" && !o.mk[b] && g) this.walkTo(g[0], g[2]);
        this.use(b);
        const big = Math.max(bz[0], bz[2]);
        if (g && gd < 40 && big > 1.6 && Math.hypot(bp[0] - p[0], bp[2] - p[2]) < big * 0.5 + 1.9 && Math.hypot(g[0] - bp[0], g[2] - bp[2]) < big * 0.5 + 2.5 && Math.hypot(g[0] - p[0], g[2] - p[2]) > 0.6) {
          const q = this.goal;
          if (this.walkTo(g[0], g[2]) && q && q.big) this.goal.big = q.big;
        }
        return ["object", b];
      }
      if (wt > 0) return this.waterTap(e[0] + d[0] * wt, e[2] + d[2] * wt);
      if (b >= 0) {
        this.use(b);
        return ["object", b];
      }
      if (g) return this.ground(g);
      return this.sky(d);
    }
    princess() {
      if (this.life.eat()) return ["princess", "eat"];
      let n = ["wave", "twirl", "joy"][this.pn = ((this.pn ?? -1) + 1) % 3];
      if (n === "twirl" && this.life.cur) n = "joy";
      this.goal = null;
      this.gesture(n, n === "twirl" ? 2.8 : 2.1);
      this.emit("laugh");
      if (this.phase === "glow") this.petals(this.app.pos, 14);
      return ["princess", n];
    }
    ground(g) {
      const far = Math.max(Math.abs(g[0]), Math.abs(g[2])) > 61;
      if (!far) {
        this.walkTo(g[0], g[2]);
        this.app.paint.wet(g[0], g[2], 0.45, 0.6);
      }
      this.dust(g, 0.35, 3);
      this.emit("walk");
      const c2 = `g${Math.round(g[0] / 4)},${Math.round(g[2] / 4)}`;
      if (!this.used.has(c2)) {
        this.used.set(c2, 1);
        if (!far) this.vein(g, 0.01 * clamp(this.pt / 32, 1, 5), false);
      }
      for (const j of this.near(this.gid.green, g, 6, 3)) this.react(j, "sway", 1, 0.8);
      this.look(g[0], g[1] + 0.3, g[2], 1.2);
      return ["ground", g];
    }
    waterTap(x, z) {
      this.ring(x, z, 1.1);
      if (this.life.cur && this.life.cur.n === "ferry") this.life.ferry.to(x, z);
      this.app.audio.touch("water", this.pan([x, 0, z]));
      this.spray([x, W.pool + 0.03, z], 0.3, false);
      this.look(x, W.pool, z, 2.5);
      if (this.phase === "hush") this.bloom(x, z);
      else if (this.phase === "play") this.due += 0.012 * this.kind();
      else if (this.phase === "glow") {
        this.after(0.6, () => this.petals([x, W.pool + 0.3, z], 6));
      }
      return ["water", x, z];
    }
    moon() {
      this.emit("moon");
      this.look(...V.mad(this.app.pos, moonDisc(1), 60), 3);
      if (this.phase === "hush") {
        this.ring(3, -4, 1.5);
        this.bloom(3, -4);
      } else {
        this.shine = this.t;
        for (let k = 0; k < 6; k++) this.after(k * 0.18, () => this.ring(rnd2(-14, 14), rnd2(-6, 24), 0.7));
      }
      return ["moon"];
    }
    sky(d) {
      if (this.life.skyTap(d)) return ["sky"];
      if (this.app.light.star > 0.3) this.emit("star");
      else this.birds(V.mad(this.app.cam.eye, d, 70), 7);
      this.look(...V.mad(this.app.pos, d, 40), 2);
      return ["sky"];
    }
    flower(j) {
      const D5 = this.app.flowers.all, x = D5[j * 8], y = D5[j * 8 + 1], z = D5[j * 8 + 2];
      this.app.flowers.tapAt(x, z, this.t, 1.3);
      this.emit("flower", { k: this.fk = (this.fk || 0) + 1 });
      this.petals([x, y + 0.2, z], 5);
      this.keep = Math.min(26, (this.keep || 0) + 1.2);
      this.look(x, y, z, 2);
      if (V.dist([x, y, z], this.app.pos) < 1.7) this.gesture("dip", 1.6, [x, y, z]);
      return ["flower", j];
    }
    petals(p, n) {
      for (let i = 0; i < n; i++) {
        const a = rnd2(0, R2), r = rnd2(0, 0.5);
        this.app.parts.add(K2.petal, p[0] + Math.cos(a) * r, p[1] + rnd2(0.1, 0.6), p[2] + Math.sin(a) * r, { vx: Math.cos(a) * rnd2(0.3, 0.9), vz: Math.sin(a) * rnd2(0.3, 0.9), vy: rnd2(1, 2.2), s: rnd2(0.03, 0.05), T: rnd2(3, 5), d: 1.5, w: 0.4 });
      }
    }
    // ---- 山場
    bloom(x, z) {
      if (this.phase !== "hush") return;
      this.phase = "bloom";
      this.pt = 0;
      this.blm = [x, z, 0.1, -9];
      this.emit("bloom");
      this.goal = null;
      this.app.paint.dry(0.4);
    }
    frame(o) {
      const c2 = this.app.cam;
      if (!c2.cine) {
        const cur = wrapA(c2.yaw), t = wrapA(cur - -0.1), yaw = -0.1 + clamp(t, -0.5, 0.5);
        c2.cine = { yaw: cur + wrapA(yaw - cur), pitch: 0.115, dist: 58, tgt: [1.5, 3.2, 6], ...o };
        this.ckT = 1;
        this.ckS = 1 / clamp(4.5 + Math.abs(wrapA(yaw - cur)) * 1.7, 4.5, 9.5);
      }
    }
    climax(dt) {
      const t = this.pt, o = this.o, A = this.app;
      if (this.phase === "play") {
        this.moonT = 0;
        A.water.calm += (0.85 - A.water.calm) * dt * 0.5;
        this.lampR = 0;
        if (this.fill > 0.995) {
          this.phase = "hush";
          this.pt = 0;
          this.emit("hush");
          this.life.free();
          this.frame();
          this.goal = null;
          if (W.pool - W.S(A.pos[0], A.pos[2]) < 0.1) this.gesture("raise", 4.5, [3, 6, -60]);
        }
      } else if (this.phase === "hush") {
        this.moonT = Math.min(1, this.moonT + dt / 5.5);
        this.look(6, 14, -60, 0.6);
        A.water.calm += (0.16 - A.water.calm) * dt * 0.8;
        if (t > 8.5) this.bloom(3, 2);
      } else if (this.phase === "bloom") {
        this.moonT = Math.min(1, this.moonT + dt / 5.5);
        this.blm[2] = 2 + t * 3.4 + t * t * 0.75;
        if (t > 1.4) {
          if (!this.f1) {
            this.f1 = 1;
            this.emit("city");
          }
          const u = t - 1.4;
          this.lampR = 6 * u + Math.pow(Math.max(0, u - 1.5), 3.6) * 14;
        }
        if (t > 2.2 && !this.f2) {
          this.f2 = 1;
          this.gesture(this.life.cur ? "joy" : "twirl", 3.6);
          for (const i of this.people) this.after(rnd2(0, 6), () => o.set(i, this.t, 1));
        }
        if (t > 3 && !this.f3) {
          this.f3 = 1;
          for (const i of o.kinds.includes("dovecote") ? this.gid.prop.filter((j) => o.name(j) === "dovecote" && this.D[j] < 130) : []) this.after(rnd2(0, 3), () => this.birds(this.top(i), 8));
        }
        if (t > 7.5) {
          this.phase = "glow";
          this.pt = 0;
          this.keep = 0;
          this.after(0.5, () => {
            this.signsT = Math.min(SIGNS.length, this.round + 1);
            this.emit("star");
          });
        }
      } else if (this.phase === "glow") {
        A.water.calm += (0.75 - A.water.calm) * dt * 0.3;
        this.blm[2] = Math.min(110, this.blm[2] + dt * 12);
        this.lampR = Math.min(12e3, this.lampR + dt * (400 + this.lampR * 0.9));
        if (t > 4.5 && this.ckT) this.ckT = 0;
        if (t > 1 && (this.pdt = (this.pdt || 0) - dt) < 0) {
          this.pdt = 0.35;
          const p = A.pos, a = rnd2(0, R2), r = rnd2(3, 12);
          this.petals([p[0] + Math.cos(a) * r, W.H(p[0] + Math.cos(a) * r, p[2] + Math.sin(a) * r) + 0.4, p[2] + Math.sin(a) * r], 1);
        }
        if ((this.ht = (this.ht || 0) - dt) < 0) {
          this.ht = 0.9;
          const i = this.people[Math.random() * this.people.length | 0];
          o.set(i, this.t, 0.9);
        }
        if (t > 17 + (this.keep || 0) && !(this.life._f && this.life._f.active && t < 190)) {
          this.phase = "ebb";
          this.pt = 0;
          this.emit("ebb");
          this.blm[3] = -2;
          this.lamp0 = this.lampR;
          for (const [k] of this.used) if (typeof k === "number") for (const j of [k, ...o.kids.get(k) || []]) void j;
        }
      } else if (this.phase === "ebb") {
        this.blm[3] += dt * 11;
        this.lampR = this.lampR > 200 ? this.lampR * Math.exp(-dt * 0.9) : Math.max(0, this.lampR - dt * 40);
        if (t > 3 && !this.f4) {
          this.f4 = 1;
          for (let i = 0; i < o.n; i++) if (o.D[i * 4 + 3] > 0) this.tween("l" + i, (v) => o.light(i, v), o.D[i * 4 + 3], 0, 1.5, rnd2(0, 5));
        }
        if (t > 11) {
          this.round++;
          this.phase = "play";
          this.pt = 0;
          this.day = 0;
          this.due = 0;
          this.fill = 0;
          this.used.clear();
          this.blm = [0, 0, -9, -9];
          this.f1 = this.f2 = this.f3 = this.f4 = 0;
          this.nlit = 0;
          this.greenT = Math.min(1, 0.25 + this.round * 0.22);
          this.log.push([+this.t.toFixed(2), "again"]);
        }
      }
      const c2 = A.cam;
      if (c2.cine && !this.life.cam) {
        c2.ck = clamp(c2.ck + dt * (this.ckT ? this.ckS : -0.24), 0, 1);
        if (!this.ckT && c2.ck <= 0) {
          c2.cine = null;
          c2.ck = 0;
        }
      }
      if (this.signsT !== void 0) this.signs += clamp(this.signsT - this.signs, -dt, dt * 0.4);
    }
    time(dt) {
      const A = this.app;
      if (this.phase === "play") {
        this.fill += clamp(this.due - this.fill, 0, dt * 0.055);
        this.due = Math.min(this.due, 1.02);
      } else if (this.phase === "ebb") this.fill = 1 - sstep(0.4, 10.4, this.pt);
      else this.fill = 1;
      let dT = this.phase === "play" ? this.fill * 1.7 : this.phase === "ebb" ? 2 + 2 * sstep(0, 10.7, this.pt) : 2;
      const sp = this.phase === "play" ? 0.1 : this.phase === "hush" ? 0.16 : 9;
      let nd = this.day + clamp(dT - this.day, 0, dt * sp);
      const x = nd >= 1.5 && nd < 2.5 ? 1 : 0;
      if (x !== this.shSide) {
        if (this.shK === void 0) {
          this.shK = 0;
          this.shSide_ = x;
          A.shadowBegin(x);
        }
        nd = clamp(nd, this.day - 0.02, x ? 1.53 : 2.53);
        nd = Math.min(nd, x ? 1.52 : 2.52);
        if (nd >= (x ? 1.47 : 2.47)) {
          if (A.shadowPart(this.shK++)) {
            this.shSide = x;
            this.shK = void 0;
          }
        }
      }
      this.day = nd;
      W.pool = levelOf(this.fill);
      this.green += clamp(this.greenT - this.green, -dt * 0.05, dt * 0.05);
    }
    // 次におすすめの水源：案内と手本が使う
    advise() {
      const p = this.app.pos;
      let b = -1, bd = 1e9;
      for (const i of this.src) {
        if (this.used.get(i)) continue;
        const q = this.o.at(i), d = Math.hypot(q[0] - p[0], q[2] - p[2]) + (this.D[i] > 45 ? 40 : 0);
        if (d < bd) {
          bd = d;
          b = i;
        }
      }
      return b;
    }
    update(dt) {
      this.t += dt;
      this.pt += dt;
      this.idle += dt;
      const A = this.app, rig = A.rig, p = A.pos, o = this.o;
      if (this.shSide === void 0) this.shSide = 0;
      for (let i = this.q.length - 1; i >= 0; i--) if (this.q[i].t <= this.t) {
        const f = this.q[i].f;
        this.q.splice(i, 1);
        f();
      }
      for (const [k, w] of this.tw) {
        w.t += dt;
        if (w.t < 0) continue;
        const u = Math.min(1, w.t / w.T);
        w.set(lerp(w.a, w.b, u * u * (3 - 2 * u)));
        if (u >= 1) this.tw.delete(k);
      }
      if (this.shut) {
        for (const [i, t] of this.shut) if (t < this.t) {
          this.shut.delete(i);
          this.tween("o" + i, (v) => o.open(i, v), o.D[i * 4 + 2], 0, 1.8);
        }
      }
      for (const [i, s] of this.spin) {
        s.v += clamp((this.t < s.e ? 0.9 : 0) - s.v, -dt * 0.35, dt * 0.6);
        if (s.v <= 0 && this.t > s.e) {
          this.spin.delete(i);
          continue;
        }
        o.open(i, (o.D[i * 4 + 2] + s.v * dt) % R2);
      }
      this.streams(dt);
      this.time(dt);
      this.climax(dt);
      this.boat(dt);
      this.folk(dt);
      this.life.update(dt);
      if (this.life.cur && this.idle > 55 && this.phase === "play" && !this.life.cur.out) this.life.leave();
      if (this.phase === "play" && (this.auto || this.idle > 26) && !this.goal && !this.act && !this.life.cur) {
        this.dm = (this.dm || 0) - dt;
        if (this.dm < 0) {
          const i = this.advise();
          if (i >= 0) {
            this.use(i);
            this.demo = true;
          }
          this.dm = this.auto ? 1.2 : 5;
        }
      }
      let want = { yaw: null, v: 0 };
      const g = this.goal;
      if (g) {
        g.t += dt;
        const last = g.k >= g.P.length - 1;
        let q = g.P[g.k], d = Math.hypot(q[0] - p[0], q[1] - p[2]), rest = d;
        for (let k = g.k; k < g.P.length - 1; k++) rest += Math.hypot(g.P[k + 1][0] - g.P[k][0], g.P[k + 1][1] - g.P[k][1]);
        const da = g.at ? Math.hypot(g.at[0] - p[0], g.at[2] - p[2]) : 9;
        if (!last && d < 0.45) g.k++;
        if (last && d < 0.24 || g.at && da < g.stop || g.t > 45 || last && d < 0.6 && g.t > (g.tl || (g.tl = g.t + 2))) {
          this.goal = null;
          if (g.at) this.gesture(g.low ? "dip" : "raise", 2, g.at);
          if (g.big) this.gift(g);
          if (g.then) g.then();
        } else want = { yaw: Math.atan2(q[0] - p[0], q[1] - p[2]), v: lerp(1.05, 3.1, sstep(1, 11, rest)) * (W.pool - W.S(p[0], p[2]) > 0.05 ? 0.7 : 1) };
        g.st = g.st || 0;
        if (this.goal) {
          if ((this.life.mount.ridden ? this.life.mount.speed : rig.v) < 0.25 && g.t > 1.2) {
            g.st += dt;
            if (g.st > 1.4) {
              this.goal = null;
              if (g.big) this.gift(g);
              if (g.then) g.then();
            }
          } else g.st = 0;
        }
      } else if (!this.life.cur) {
        const dep = W.pool - W.S(p[0], p[2]);
        if (dep > 0.4) {
          const s = this.flow.snap(p[0], p[2], 60, (k) => W.pool - this.flow.s[k] < 0.02);
          if (s >= 0) this.walkTo((s % 256 - 128) * 0.5, ((s / 256 | 0) - 128) * 0.5);
        }
      }
      if (this.life.cur && this.life.cur.face !== void 0) want.yaw = this.life.cur.face;
      this.pose(dt, want);
      want = this.life.mount.drive(dt, want);
      this.life.pose(dt);
      rig.move(dt, want);
      for (const s of rig.steps) {
        const x = s.x * PS, z = s.z * PS, wet = W.H(x, z) < W.pool, hard = W.S(x, z) - W.H(x, z) > 0.05;
        this.emitStep(x, z, s, wet, hard, rig.v);
      }
      this.gaze(dt);
      this.fox(dt);
      this.dryT = (this.dryT || 0) - dt;
      if (this.dryT < 0) {
        this.dryT = this.phase === "ebb" ? 0.35 : 2.4;
        A.paint.dry(0.012);
      }
      const gust = 0.5 + 0.5 * Math.sin(this.t * 0.23) * Math.sin(this.t * 0.11 + 1);
      this.air += ((this.phase === "hush" ? 0.5 : this.phase === "bloom" ? 2.8 : 1.5 + 1.2 * gust) - this.air) * (1 - Math.exp(-dt * 0.8));
    }
    gift(g) {
      const [i, gain] = g.big, P2 = this.o.at(i);
      this.react(i, this.rule(i).verb, 0);
      this.vein(P2, gain, true);
      this.app.audio.touch("water", this.pan(P2), true);
      for (const j of this.near(this.gid.character, P2, 3, 20)) this.after(rnd2(0.3, 1.2), () => this.react(j, "bow", 1, 1));
    }
    emitStep(x, z, s, wet, hard, v) {
      this.log.length > 4e3 && this.log.splice(0, 2e3);
      this.app.audio.on("step", { wet, hard, v });
      if (wet) {
        this.ring(x, z, 0.35);
      } else if (!hard) {
        this.app.paint.foot(x, z, s.yaw, 0.115, 0.9, 0);
        if (v > 1.6) this.dust([x, W.H(x, z), z], 0.1, 1);
      }
      if (this.blm[2] > 5 && Math.random() < 0.35) {
        const j = this.app.flowers.near(x, z, 0.6);
        if (j >= 0) {
          this.petals([x, W.H(x, z) + 0.15, z], 2);
          this.emit("flower", { k: this.fk = (this.fk || 0) + 1 });
        }
      }
    }
    // ---- フェネック：ふだんは姫のそば。迷っていたら次の水源へ先に走り、座って待つ
    fox(dt) {
      const F = this.app.fox, p = this.app.pos, d = Math.hypot(F.p[0] - p[0], F.p[2] - p[2]), go = (x, z, deep = 0.1) => {
        const P2 = this.flow.walk([F.p[0], F.p[2]], [x, z], deep);
        if (P2) {
          F.path = P2;
          F.k = 1;
          return true;
        }
        return false;
      };
      let want = { yaw: null, v: 0 };
      const rr = this.life.mount.ridden ? 0.7 : 0;
      F.sitT = 0;
      F.digT = 0;
      F.lookT = [p[0], p[1] + 1.1 - 0.5 * this.app.rig.K, p[2]];
      if (this.life.foxRide(dt)) return;
      {
        const s = this.life.foxSpot(), c2 = s ? null : this.life.crumbs();
        if (s && F.eat) {
          const m = F.muzzle(), ex = F.eat[0] - m[0], ez = F.eat[2] - m[2], al = ex * Math.sin(F.yaw) + ez * Math.cos(F.yaw);
          F.eatT = clamp((F.eatT || 0) + clamp((m[1] - F.eat[1]) * 14, -2, 2) * dt, 0, 1.5);
          F.lookT = F.eat;
          F.move(dt, { yaw: Math.atan2(F.eat[0] - F.p[0], F.eat[2] - F.p[2]), v: al > 0.015 ? clamp(al * 3, 0.08, 0.5) : 0 });
          return;
        }
        if (s || c2) {
          this.lead = -1;
          const x = s ? s[0] : c2.p[0], z = s ? s[1] : c2.p[2], e = Math.hypot(x - F.p[0], z - F.p[2]), r = s ? 0.12 : 0.24;
          F.path = null;
          if (e > r && (F.bt2 = (F.bt2 || 0) + dt) < 9) {
            want = { yaw: Math.atan2(x - F.p[0], z - F.p[2]), v: clamp(e * 2.2, 0.35, 2.4) };
            F.lookT = [x, F.p[1] + 0.1, z];
          } else if (s) {
            want.yaw = s[2];
            F.sitT = 1;
            F.lookT = F.eat || this.app.rig && [p[0], p[1] + 0.7, p[2]];
          } else {
            want.yaw = Math.atan2(x - F.p[0], z - F.p[2]);
            F.lookT = [x, F.p[1], z];
            F.eatT = 1;
            c2.ft = (c2.ft || 0) + dt;
            if (c2.ft > 0.9 || F.bt2 > 9) {
              c2.gone = 1;
              F.eatT = 0;
              F.bt2 = 0;
              this.app.audio.on("munch");
            }
          }
          if (e <= r) F.bt2 = 0;
          F.move(dt, want);
          return;
        }
        F.eatT = 0;
      }
      if (this.phase !== "play") {
        this.lead = -1;
      } else if (this.lead >= 0 && this.used.get(this.lead)) {
        this.lead = -1;
        F.jump();
      }
      if (this.phase === "play" && (this.lead ?? -1) < 0 && this.idle > (this.touched ? 7 : 5) && !this.goal && !this.demo) {
        const M = this.life.mount, i = this.round > 0 && !M.rode && M.st === "rest" && M.C.down ? M.id : this.advise();
        if (i >= 0 && this.D[i] < 70) {
          const q = this.o.at(i);
          this.lead = i;
          if (!go(q[0], q[2])) this.lead = -1;
        }
      }
      if (F.path) {
        const q = F.path[F.k], dd = Math.hypot(q[0] - F.p[0], q[1] - F.p[2]), last = F.k >= F.path.length - 1;
        if (last && this.lead >= 0) {
          const a = this.o.at(this.lead);
          if (Math.hypot(a[0] - F.p[0], a[2] - F.p[2]) < (this.lead === this.life.mount.id ? 2.1 : 1.3)) F.path = null;
        }
        if (dd < (last ? 0.18 : 0.3)) {
          if (last) F.path = null;
          else F.k++;
        }
        want = { yaw: Math.atan2(q[0] - F.p[0], q[1] - F.p[2]), v: this.lead >= 0 ? d > 9 ? 1.5 : 2.7 : clamp(0.5 + (d - 0.9) * 1.6, 0.8, 3.6) };
        F.lookT = [F.p[0] + Math.sin(want.yaw) * 3, F.p[1] + 0.3, F.p[2] + Math.cos(want.yaw) * 3];
        F.pt = (F.pt || 0) + dt;
        if (F.pt > 25) {
          F.path = null;
          F.pt = 0;
        }
      } else {
        F.pt = 0;
        if (this.lead >= 0) {
          const a = this.o.at(this.lead), c2 = this.t * 0.22 % 1;
          if (c2 < 0.42) {
            F.digT = 1;
            want.yaw = Math.atan2(a[0] - F.p[0], a[2] - F.p[2]);
            F.lookT = [a[0], a[1] - 0.2, a[2]];
            if (Math.random() < dt * 9) this.app.parts.add(K2.sand, F.p[0], F.p[1] + 0.05, F.p[2], { vx: -Math.sin(F.yaw) * 1.4 + rnd2(-0.3, 0.3), vz: -Math.cos(F.yaw) * 1.4 + rnd2(-0.3, 0.3), vy: rnd2(0.6, 1.4), g: 5, s: 0.014, T: 1 });
          } else {
            F.sitT = 1;
            want.yaw = Math.atan2(p[0] - F.p[0], p[2] - F.p[2]);
            if (c2 > 0.9 && F.hop < 0 && Math.random() < dt * 5) {
              F.jump();
              this.app.audio.on("yip", { pan: this.pan(F.p) });
            }
          }
        } else if (this.phase === "glow" || this.phase === "bloom") {
          if ((F.wt = (F.wt || 0) - dt) < 0) {
            F.wt = rnd2(0.8, 2.4);
            const a = rnd2(0, TAU), r = rnd2(1.2, 4);
            if (Math.random() < 0.35) F.jump();
            else go(p[0] + Math.cos(a) * r, p[2] + Math.sin(a) * r, 0.05);
          }
        } else if (d > 2.1 + rr) {
          if ((F.rt = (F.rt || 0) - dt) < 0) {
            F.rt = 0.5;
            const y = this.app.rig.yaw + (F.side || 1) * 1.9;
            if (!go(p[0] + Math.sin(y) * (1.1 + rr), p[2] + Math.cos(y) * (1.1 + rr), 0.12)) {
              F.rt = 2;
            }
          }
        } else {
          F.st = (F.st || 0) + dt;
          F.sitT = F.st > 1.6 ? 1 : 0;
          if (this.phase === "hush") F.lookT = V.mad(F.p, moonDisc(1), 40);
        }
      }
      if (want.v > 0) F.st = 0;
      if (F.path && this.lead < 0 && (F.rt = (F.rt || 0) - dt) < 0 && d > 2.5 + rr) {
        F.rt = 0.8;
        const y = this.app.rig.yaw + (F.side || 1) * 1.9;
        go(p[0] + Math.sin(y) * (1.1 + rr), p[2] + Math.cos(y) * (1.1 + rr), 0.12);
      }
      const x0 = F.p[0], z0 = F.p[2];
      F.move(dt, want);
      if (F.v > 0.4 && (F.fs = (F.fs || 0) + Math.hypot(F.p[0] - x0, F.p[2] - z0)) > 0.16) {
        F.fs = 0;
        F.sd = -(F.sd || 1);
        const c2 = Math.cos(F.yaw), s = Math.sin(F.yaw);
        if (W.H(F.p[0], F.p[2]) > W.pool && W.S(F.p[0], F.p[2]) - W.H(F.p[0], F.p[2]) < 0.05) this.app.paint.foot(F.p[0] + c2 * 0.032 * F.sd, F.p[2] - s * 0.032 * F.sd, F.yaw, 0.032, 0.8, 1);
      }
    }
    foxTap() {
      const F = this.app.fox;
      if (this.life.feedFox()) {
        this.app.audio.on("yip", { pan: this.pan(F.p) });
        return ["fox", "feed"];
      }
      F.jump();
      this.app.audio.on("yip", { pan: this.pan(F.p) });
      this.look(F.p[0], F.p[1] + 0.3, F.p[2], 2.5);
      if (this.phase === "play") this.idle = 20;
      if (Math.hypot(F.p[0] - this.app.pos[0], F.p[2] - this.app.pos[2]) < 1.8 && !this.goal) this.gesture("dip", 1.8, F.p);
      this.vein(F.p, 0.02, false);
      return ["fox"];
    }
    // しぐさ
    pose(dt, want) {
      const rig = this.app.rig, p = this.app.pos, act = this.act;
      rig.spin = 0;
      rig.bendT = 0;
      rig.armT[0] = rig.armT[1] = null;
      rig.armK = 8;
      if (!act) return;
      act.t += dt;
      const u = act.t / act.T, s = Math.sin(act.t * TAU), k = sstep(0, 0.22, u) * (1 - sstep(0.75, 1, u)), face = (q) => {
        want.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
      };
      if (act.n === "wave") {
        rig.armT[1] = { p: 0, a: 74, t: -90, e: 80 + 17 * Math.sin(act.t * 8.2), w: 5 * Math.cos(act.t * 8.2), r: 0 };
        face(this.app.cam.eye);
        this.look(...this.app.cam.eye, 0.4);
      } else if (act.n === "twirl") {
        rig.spin = u < 0.86 ? 5.4 * sstep(0, 0.12, u) * (1 - sstep(0.72, 0.86, u)) : 0;
        rig.armT[1] = { p: 6, a: 78, t: -55, e: 26, w: -8, r: 0 };
        rig.armT[0] = { p: 6, a: 78, t: -55, e: 26, w: -8, r: 0 };
      } else if (act.n === "joy") {
        rig.armT[1] = { p: 8 * k, a: 12 + 70 * k, t: -80 * k, e: 20 + 52 * k, w: -8 * k, r: 0 };
        rig.armT[0] = { p: 8 * k, a: 12 + 64 * k, t: -80 * k, e: 20 + 52 * k, w: -8 * k, r: 0 };
        face(this.app.cam.eye);
      } else if (act.n === "raise") {
        rig.armT[1] = { p: 100 + 20 * k, a: 26 + 3 * s, t: 0, e: 16, w: -8 + 5 * s, r: 0 };
        if (act.at) face(act.at);
      } else if (act.n === "dip") {
        rig.bendT = k * 0.9;
        rig.armT[1] = { p: 62, a: 4, t: 8, e: 14 + 8 * Math.sin(act.t * 5), w: 8, r: 0 };
        if (act.at) face(act.at);
      }
      if (act.t > act.T) this.act = null;
      if (this.goal && act.n !== "joy") this.act = null;
    }
    gaze(dt) {
      const rig = this.app.rig, p = this.app.pos;
      this.poiT -= dt;
      let q = this.poiT > 0 ? this.poi : null;
      if (!q && this.goal && this.goal.at) q = [this.goal.at[0], this.goal.at[1] + 0.8, this.goal.at[2]];
      if (q) {
        const y = wrapA(Math.atan2(q[0] - p[0], q[2] - p[2]) - rig.yaw), d = Math.hypot(q[0] - p[0], q[2] - p[2]), pt = Math.atan2(q[1] - (p[1] + 1.2), Math.max(0.4, d));
        rig.lookT = Math.abs(y) < 2.1 ? [clamp(y, -1.05, 1.05), clamp(pt, -0.5, 0.42)] : [0, 0];
      } else {
        const t = this.t;
        rig.lookT = [0.35 * Math.sin(t * 0.37) * Math.sin(t * 0.21), 0.1 * Math.sin(t * 0.29) - (rig.v > 0.5 ? 0.05 : 0)];
      }
      if (this.life.nod) {
        rig.lookT = this.life.nod;
        this.life.nod = null;
      }
      this.app.PR.gzT = [clamp((rig.lookT[0] - rig.look[0]) * 0.7, -0.35, 0.35), clamp((rig.lookT[1] - rig.look[1]) * 0.7, -0.2, 0.2)];
    }
    // 舟は水に浮いている間、ときどきかすかに揺れる（浮き沈みは src/floats.js とシェーダ）
    boat() {
      const o = this.o;
      for (const f of this.app.floats) if (f.boat && !(this.life._f && this.life._f.active && f.g === this.life._f.id) && W.pool > f.y0 + 0.15 && this.t - o.D[f.g * 4] > 5.5) o.set(f.g, this.t, 0.22);
    }
    // 近くの人は、姫のほうを向く
    folk() {
      if (this.fc = ((this.fc || 0) + 1) % 6) return;
      const o = this.o, p = this.app.pos;
      for (const i of this.people) {
        const a = o.at(i), dx = p[0] - a[0], dz = p[2] - a[2], d = Math.hypot(dx, dz), c2 = o.D[i * 4 + 2];
        let y = 0;
        if (d < 9) y = clamp(wrapA(Math.atan2(dx, dz) - o.yaw[i] * Math.PI / 180), -1.15, 1.15);
        const n = c2 + clamp(y - c2, -0.1, 0.1);
        if (Math.abs(n - c2) > 2e-3) o.open(i, n);
        if (d < 3.4 && this.app.rig.v > 0.2 && this.t - o.D[i * 4] > 12) {
          o.set(i, this.t, 0.9);
          this.app.audio.on("chain", { k: 2, pan: 0 });
        }
      }
    }
  };

  // src/audio.js
  var SC2 = [0, 3, 5, 7, 10];
  var hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  var rnd3 = (a, b) => a + Math.random() * (b - a);
  var note = (i, base = 62) => base + 12 * Math.floor(i / 5) + SC2[(i % 5 + 5) % 5];
  var Audio = class {
    constructor() {
      this.ctx = null;
      this.n = 0;
      this.step = 0;
      this.last = -9;
      this.log = [];
    }
    unlock() {
      try {
        if (!this.ctx) this.build();
        if (this.ctx && this.ctx.state !== "running") this.ctx.resume();
      } catch {
        this.ctx = null;
      }
    }
    hush(on) {
      if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume();
    }
    build() {
      const C4 = window.AudioContext || window.webkitAudioContext;
      if (!C4) return;
      const c2 = this.ctx = new C4(), out = this.out = c2.createGain();
      out.gain.value = 0.85;
      const lim = c2.createDynamicsCompressor();
      lim.threshold.value = -15;
      lim.ratio.value = 5;
      out.connect(lim);
      lim.connect(c2.destination);
      const N6 = c2.sampleRate * 2, b = this.noise = c2.createBuffer(1, N6, c2.sampleRate), d = b.getChannelData(0);
      let z = 0;
      for (let i = 0; i < N6; i++) {
        const w = Math.random() * 2 - 1;
        z = z * 0.94 + w * 0.06;
        d[i] = z * 2.4 + w * 0.1;
      }
      const L = Math.floor(c2.sampleRate * 2.2), ir = c2.createBuffer(2, L, c2.sampleRate);
      for (let k = 0; k < 2; k++) {
        const q = ir.getChannelData(k);
        let lp = 0;
        for (let i = 0; i < L; i++) {
          lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
          q[i] = lp * Math.pow(1 - i / L, 2.8);
        }
      }
      const rv = c2.createConvolver();
      rv.buffer = ir;
      const rg = c2.createGain();
      rg.gain.value = 0.26;
      rv.connect(rg);
      rg.connect(out);
      this.rv = rv;
      const f0 = 146.83, P2 = Math.round(c2.sampleRate / f0), M = Math.floor(c2.sampleRate * 2.6), sb = this.str = c2.createBuffer(1, M, c2.sampleRate), y = sb.getChannelData(0);
      this.f0 = c2.sampleRate / (P2 + 0.5);
      let s1 = 0;
      for (let i = 0; i < P2; i++) {
        s1 = s1 * 0.45 + (Math.random() * 2 - 1) * 0.55;
        y[i] = s1;
      }
      for (let i = P2 + 1; i < M; i++) y[i] = (y[i - P2] * 0.5 + y[i - P2 - 1] * 0.5) * 0.9965;
      for (let i = 0; i < 60; i++) y[i] *= i / 60;
      const mk = (f, q, g, ty = "bandpass") => {
        const s = c2.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.playbackRate.value = rnd3(0.8, 1.1);
        const bp = c2.createBiquadFilter();
        bp.type = ty;
        bp.frequency.value = f;
        bp.Q.value = q;
        const a = c2.createGain();
        a.gain.value = 0;
        s.connect(bp);
        bp.connect(a);
        a.connect(out);
        s.start(0, rnd3(0, 1.5));
        return { bp, a, g };
      };
      this.w = [mk(300, 0.5, 0.13), mk(820, 0.8, 0.045), mk(3e3, 0.7, 0.012)];
      this.wa = [mk(620, 0.9, 0.1), mk(1650, 1.4, 0.05)];
      const pg = this.pad = c2.createGain();
      pg.gain.value = 0;
      pg.connect(out);
      const ps = c2.createGain();
      ps.gain.value = 0.8;
      pg.connect(ps);
      ps.connect(rv);
      for (const [n, g, dt] of [[38, 0.5, 0], [45, 0.36, 3], [50, 0.24, -4], [57, 0.1, 2]]) {
        const o = c2.createOscillator(), a = c2.createGain();
        o.type = "triangle";
        o.frequency.value = hz(n);
        o.detune.value = dt;
        a.gain.value = g;
        o.connect(a);
        a.connect(pg);
        o.start();
      }
    }
    tone(f, t, dur, g, { type = "sine", at: at4 = 5e-3, rev = 0.5, to = 0, pan = 0 } = {}) {
      const c2 = this.ctx;
      if (this.n > 30) return;
      const o = c2.createOscillator(), a = c2.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
      a.gain.setValueAtTime(1e-4, t);
      a.gain.exponentialRampToValueAtTime(g, t + at4);
      a.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(a);
      this.send(a, rev, pan);
      o.start(t);
      o.stop(t + dur + 0.05);
      this.n++;
      o.onended = () => {
        this.n--;
      };
    }
    send(a, rev, pan) {
      const c2 = this.ctx;
      let e = a;
      if (pan && c2.createStereoPanner) {
        const p = c2.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        a.connect(p);
        e = p;
      }
      e.connect(this.out);
      if (rev) {
        const s = c2.createGain();
        s.gain.value = rev;
        e.connect(s);
        s.connect(this.rv);
      }
    }
    pluck(n, t, g, { rev = 0.6, pan = 0, dur = 2.4 } = {}) {
      const c2 = this.ctx;
      if (this.n > 34) return;
      const s = c2.createBufferSource(), a = c2.createGain(), f = c2.createBiquadFilter();
      s.buffer = this.str;
      s.playbackRate.value = hz(n) / this.f0;
      f.type = "lowpass";
      f.frequency.setValueAtTime(3200, t);
      f.frequency.exponentialRampToValueAtTime(900, t + 0.7);
      a.gain.setValueAtTime(g, t);
      a.gain.setValueAtTime(g, t + dur * 0.5);
      a.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(f);
      f.connect(a);
      this.send(a, rev, pan);
      s.start(t);
      s.stop(t + dur + 0.05);
      this.n++;
      s.onended = () => {
        this.n--;
      };
    }
    puff(f, dur, g, { q = 0.8, at: at4 = 0.01, to = 0, pan = 0, dl = 0, rev = 0 } = {}) {
      const c2 = this.ctx, t = c2.currentTime + dl;
      if (this.n > 32) return;
      const s = c2.createBufferSource();
      s.buffer = this.noise;
      s.playbackRate.value = rnd3(0.85, 1.2);
      const b = c2.createBiquadFilter(), a = c2.createGain();
      b.type = "bandpass";
      b.frequency.setValueAtTime(f, t);
      if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
      b.Q.value = q;
      a.gain.setValueAtTime(1e-4, t);
      a.gain.exponentialRampToValueAtTime(g, t + at4);
      a.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(b);
      b.connect(a);
      this.send(a, rev, pan);
      s.start(t, rnd3(0, 1.6));
      s.stop(t + dur + 0.05);
      this.n++;
      s.onended = () => {
        this.n--;
      };
    }
    drops(n, g, t0 = 0, sp = 0.09) {
      const t = this.ctx.currentTime + t0;
      for (let i = 0; i < n; i++) {
        const f = rnd3(700, 1900);
        this.tone(f, t + i * sp * rnd3(0.6, 1.4), 0.1, g * rnd3(0.4, 1), { to: f * rnd3(1.4, 2), rev: 0.8, pan: rnd3(-0.5, 0.5) });
      }
    }
    bell(n, t, g, dur = 2.2, pan = 0) {
      const f = hz(n);
      this.tone(f, t, dur, g, { rev: 1, pan });
      this.tone(f * 2.41, t, dur * 0.4, g * 0.25, { rev: 0.7, pan });
      this.tone(f * 1.19, t, dur * 0.7, g * 0.18, { rev: 0.7, pan });
    }
    // 毎コマ：風・流れの音・夜の響き
    update(dt, wind, flow, night, pool) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime, k = clamp(wind / 6, 0.1, 1.5);
      this.w.forEach((w, i) => {
        w.a.gain.setTargetAtTime(w.g * k * k * lerp(1, 0.6, night), t, 0.5);
        w.bp.frequency.setTargetAtTime([300, 820, 3e3][i] * (0.8 + 0.4 * k), t, 0.6);
      });
      this.wa[0].a.gain.setTargetAtTime(this.wa[0].g * clamp(flow, 0, 1.6), t, 0.3);
      this.wa[1].a.gain.setTargetAtTime(this.wa[1].g * clamp(flow + pool * 0.12, 0, 1.6), t, 0.3);
      this.wa[1].bp.frequency.setTargetAtTime(1500 + 350 * Math.sin(t * 1.7), t, 0.2);
      this.pad.gain.setTargetAtTime(0.02 * night, t, 1.2);
    }
    // 触った音。続けて触るほど、弦が5音を上っていく
    touch(kind, pan = 0, big = false) {
      this.log.push(kind);
      if (!this.ctx || this.ctx.state !== "running") return;
      const c2 = this.ctx, t = c2.currentTime;
      this.step = t - this.last < 2.2 ? this.step + 1 : Math.max(0, this.step - 2);
      this.last = t;
      const i = [0, 2, 1, 3, 4, 2, 5, 3, 6, 4, 7, 5][this.step % 12];
      this.pluck(note(i, kind === "tower" ? 50 : 62), t, 0.3, { pan });
      if (big) {
        this.pluck(note(i + 2, 50), t + 0.1, 0.22, { pan });
        this.pluck(note(i + 4, 62), t + 0.2, 0.18, { pan });
      }
      const P2 = { pan };
      if (kind === "water") {
        this.puff(900, 1.6, 0.16, { at: 0.15, to: 1700, q: 0.7, ...P2 });
        this.drops(9, 0.03, 0.1);
      } else if (kind === "door") {
        this.tone(150, t + 0.05, 0.5, 0.03, { type: "triangle", to: 205, at: 0.12, ...P2 });
        this.puff(380, 0.25, 0.09, { dl: 0.02, ...P2 });
      } else if (kind === "lamp") {
        this.puff(1400, 0.35, 0.05, { at: 0.04, to: 500, ...P2 });
        this.bell(note(i + 5, 62), t + 0.06, 0.02, 1.4, pan);
      } else if (kind === "bell") this.bell(note(i + 5, 62), t, 0.028, 1.6, pan);
      else if (kind === "tower") {
        this.bell(note(i, 50), t + 0.02, 0.075, 4, pan);
      } else if (kind === "leaves") this.puff(2100, 0.9, 0.1, { at: 0.12, to: 1200, ...P2 });
      else if (kind === "grass") this.puff(3200, 0.45, 0.05, { at: 0.05, to: 2e3, ...P2 });
      else if (kind === "pot") {
        this.tone(420, t, 0.16, 0.06, { to: 380, rev: 0.6, ...P2 });
        this.drops(3, 0.02, 0.12);
      } else if (kind === "wood") {
        this.puff(520, 0.09, 0.14, P2);
        this.puff(430, 0.09, 0.08, { dl: 0.14, ...P2 });
      } else if (kind === "cloth") this.puff(700, 0.5, 0.12, { at: 0.08, to: 380, ...P2 });
      else if (kind === "stone") {
        this.puff(1700, 0.06, 0.09, { q: 2, ...P2 });
        this.puff(1300, 0.06, 0.05, { q: 2, dl: 0.13, ...P2 });
      } else if (kind === "sand") this.puff(2400, 0.8, 0.055, { at: 0.08, to: 1500, ...P2 });
      else if (kind === "birds") this.wings(pan);
      else if (kind === "camel") {
        const f = rnd3(120, 140);
        this.tone(f, t, 0.7, 0.05, { type: "sawtooth", to: f * 0.8, at: 0.12, rev: 0.4, ...P2 });
      } else if (kind === "baa") {
        const f = rnd3(380, 430);
        for (let j = 0; j < 6; j++) this.tone(f * (j % 2 ? 1.05 : 0.97), t + j * 0.065, 0.1, 0.02, { type: "triangle", at: 0.02, ...P2 });
      } else if (kind === "chirp") this.chirp(pan);
      else if (kind === "hello") {
        this.pluck(note(i + 3, 62), t + 0.14, 0.16, P2);
        this.pluck(note(i + 5, 62), t + 0.26, 0.13, P2);
      } else if (kind === "stall") {
        for (let j = 0; j < 4; j++) this.puff(rnd3(700, 1500), 0.06, 0.07, { q: 2, dl: j * 0.08, ...P2 });
        this.puff(600, 0.5, 0.08, { at: 0.1, ...P2 });
      } else if (kind === "steps") for (let j = 0; j < 5; j++) this.puff(330, 0.08, 0.1 * (1 - j * 0.15), { dl: j * 0.17, ...P2 });
    }
    wings(pan = 0) {
      for (let i = 0; i < 7; i++) this.puff(rnd3(900, 1500), 0.06, 0.05, { dl: i * 0.062, pan });
      this.chirp(pan, 0.02);
    }
    chirp(pan = 0, g = 0.025) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, b = rnd3(2100, 3300), n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const f = b * rnd3(0.92, 1.1);
        this.tone(f, t + i * rnd3(0.09, 0.14), 0.09, g, { to: f * rnd3(1.05, 1.35), rev: 0.8, pan });
      }
    }
    on(n, o = {}) {
      this.log.push(n);
      if (!this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime;
      if (n === "step") {
        if (o.wet) this.puff(rnd3(700, 1100), 0.16, 0.06, { to: 500 });
        else this.puff(o.hard ? rnd3(300, 420) : rnd3(800, 1100), o.hard ? 0.07 : 0.13, (o.hard ? 0.07 : 0.035) * lerp(0.7, 1.2, clamp(o.v / 3, 0, 1)), { q: 0.8 });
      } else if (n === "chain") this.bell(note(5 + o.k % 5, 62), t, 0.01, 1, o.pan || 0);
      else if (n === "arrive") {
        this.puff(520, 1.4, 0.1, { at: 0.2, to: 900 });
        this.drops(6, 0.02);
      } else if (n === "hush") {
        [38, 45, 50, 57].forEach((q, i) => this.tone(hz(q), t + i * 0.5, 7, 0.045, { at: 2.6, type: "triangle", rev: 1 }));
        this.bell(74, t + 2.2, 0.03, 4);
      } else if (n === "bloom") {
        for (let i = 0; i < 20; i++) this.pluck(note(i % 10, 62), t + 0.1 + i * 0.26 - i * i * 3e-3, 0.17 - i * 4e-3, { pan: Math.sin(i) * 0.6, rev: 0.9 });
        [38, 50, 57, 62, 65, 69, 74].forEach((q, i) => this.tone(hz(q), t + i * 0.45, 10, 0.034, { at: 2.6, type: i < 3 ? "triangle" : "sine", rev: 1 }));
        this.puff(420, 7, 0.14, { at: 2.4, to: 1500, q: 0.5 });
      } else if (n === "city") for (let i = 0; i < 10; i++) this.bell(note(5 + i * 3 % 8, 62), t + i * 0.22, 0.016, 2.4, Math.cos(i * 2) * 0.7);
      else if (n === "flower") {
        this.pluck(note(5 + (o.k || 0) % 8, 62), t, 0.2, { rev: 0.9 });
        this.bell(note(5 + (o.k || 0) % 8, 74), t + 0.02, 0.012, 1.4);
      } else if (n === "ebb") {
        [69, 65, 62, 57, 50].forEach((q, i) => this.pluck(q, t + i * 0.55, 0.15, { rev: 1 }));
        this.puff(900, 6, 0.06, { at: 2, to: 300 });
      } else if (n === "star") {
        this.bell(81, t, 0.03, 3);
        this.bell(86, t + 0.25, 0.022, 3);
      } else if (n === "moon") {
        this.bell(74, t, 0.04, 4);
        this.bell(81, t + 0.3, 0.025, 4);
      } else if (n === "laugh") [74, 77, 81].forEach((q, i) => this.pluck(q, t + i * 0.1, 0.12));
      else if (n === "yip") {
        this.tone(900, t, 0.11, 0.035, { to: 1500, at: 0.015, rev: 0.5, pan: o.pan || 0 });
        this.tone(1050, t + 0.14, 0.09, 0.025, { to: 1650, at: 0.015, rev: 0.5, pan: o.pan || 0 });
      } else if (n === "cloth") this.puff(1500, 0.7, 0.035, { at: 0.12, to: 700, q: 0.6 });
      else if (n === "camel") {
        const g = o.soft ? 0.03 : 0.055, p = o.pan || 0;
        this.tone(rnd3(92, 104), t, 0.9, g, { type: "sawtooth", to: 70, at: 0.12, rev: 0.25, pan: p });
        this.puff(310, 0.8, 0.1, { q: 2.2, at: 0.12, to: 220, pan: p });
      } else if (n === "jingle") {
        if (this.t0j && t - this.t0j < 0.5) return;
        this.t0j = t;
        this.bell(86 + (Math.random() < 0.5 ? 0 : 2), t, 6e-3, 0.7, o.pan || 0);
      } else if (n === "sip") this.puff(760, 0.22, 0.05, { q: 1.4, to: 420, pan: o.pan || 0 });
      else if (n === "oar") {
        this.puff(620, 0.7, 0.045, { at: 0.16, to: 1100, q: 0.9 });
        this.drops(3, 0.01, 0.35);
      } else if (n === "wood") {
        this.puff(260, 0.1, 0.1, { q: 1.6 });
        this.tone(120, t, 0.12, 0.03, { to: 90, rev: 0.3 });
      } else if (n === "clink") {
        const f = rnd3(2300, 2700);
        this.tone(f, t, 0.22, 0.016 * (o.g || 1), { rev: 0.5, at: 2e-3 });
        this.tone(f * 1.52, t, 0.12, 7e-3 * (o.g || 1), { rev: 0.5, at: 2e-3 });
      } else if (n === "pour") {
        this.puff(1200, 1.4, 0.05, { at: 0.1, to: 2300, q: 2.2 });
        this.drops(10, 0.01, 0.05, 0.12);
      } else if (n === "fruit") this.puff(2100, 0.7, 0.07, { at: 0.08, to: 1100 });
      else if (n === "tap") {
        this.puff(520, 0.06, 0.07, { q: 1.4 });
        this.tone(230, t, 0.06, 0.022, { to: 150, rev: 0.2 });
      } else if (n === "munch") for (let i = 0; i < 3; i++) this.puff(rnd3(900, 1300), 0.05, 0.035, { dl: i * 0.13, q: 1.6 });
      else if (n === "walk") this.puff(1800, 0.25, 0.03, { at: 0.03, to: 1100 });
    }
  };

  // src/render/props.js
  var VS11 = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aM;uniform vec4 uP,uQ;uniform vec3 uS;uniform mat4 uVP;out vec3 vP,vN,vC;out vec4 vM;vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}void main(){vP=qr(uQ,aP*uS)+uP.xyz;vN=qr(uQ,aN/uS);vC=aC;vM=aM;gl_Position=uVP*vec4(vP,1.0);}`;
  var FS9 = COMMON + LIGHTING + `in vec3 vP,vN,vC;in vec4 vM;uniform vec4 uP;uniform float uA;out vec4 o;void main(){vec3 V=normalize(eye.xyz-vP),N=normalize(vN),L=KD.xyz;if(dot(N,V)<0.0)N=-N;float nl=dot(N,L),nv=max(dot(N,V),0.02),sh=shadowAt(vP,N),lon=lampAt(vP.xz),me=vM.x,ro=vM.y,co=vM.z;vec3 am=ambient(N,1.0),lamp=LAMPC*lon*uP.w;
 vec3 r=vC*(1.0-me)*(KC.rgb*sat((nl+0.10)/1.10)*sh+am+dynLight(vP,N)+lamp);vec3 H=normalize(L+V);float vh=sat(dot(V,H));vec3 F0=mix(vec3(0.035),vC,me),F=F0+(1.0-F0)*pow(1.0-vh,5.0);r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),max(ro,0.16))*F*0.25/max(0.25,nv+sat(nl));
 vec3 R=reflect(-V,N);float ef=pow(1.0-nv,5.0);vec3 sk=skyCol(normalize(vec3(R.x,abs(R.y)*0.9+0.04,R.z)))*mix(0.35,1.0,smoothstep(-0.3,0.2,R.y))+lamp*1.4;r+=sk*(F0*me*(1.0-ro*0.4)+co*(0.04+0.90*ef)*(1.0-ro));o=uA<1.0?vec4(fin(r,vP)*uA,uA):vec4(fin(r,vP),0.0);}`;
  var Shape = class {
    constructor() {
      this.v = [];
      this.i = [];
    }
    // 断面 [[半径, 高さ, 色番号?],…] を回す
    lathe(p, n, C4, m, o = {}) {
      const b = this.v.length / 13, k = p.length, at4 = o.at || [0, 0, 0], ov = o.oval || [1, 1];
      for (let j = 0; j < k; j++) {
        const a = p[Math.max(0, j - 1)], c2 = p[Math.min(k - 1, j + 1)], tx = c2[0] - a[0], ty = c2[1] - a[1], l = Math.hypot(tx, ty) || 1;
        for (let i = 0; i <= n; i++) {
          const t = i / n * TAU, s = Math.sin(t), q = Math.cos(t), cl2 = typeof C4 === "function" ? C4(p[j][1], i / n, j) : C4;
          this.v.push(q * p[j][0] * ov[0] + at4[0], p[j][1] + at4[1], s * p[j][0] * ov[1] + at4[2], q * ty / l, -tx / l, s * ty / l, ...cl2, ...m);
        }
      }
      for (let j = 0; j + 1 < k; j++) for (let i = 0; i < n; i++) {
        const a = b + j * (n + 1) + i;
        this.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
      }
      return this;
    }
    tube(P2, r, n, C4, m) {
      const b = this.v.length / 13, k = P2.length;
      let nx = null;
      for (let j = 0; j < k; j++) {
        const T = V.norm(V.sub(P2[Math.min(k - 1, j + 1)], P2[Math.max(0, j - 1)]));
        if (!nx) nx = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        nx = V.norm(V.mad(nx, T, -V.dot(nx, T)));
        const y = V.cross(T, nx), R3 = typeof r === "number" ? r : r[j];
        for (let i = 0; i <= n; i++) {
          const a = i / n * TAU, d = V.add(V.mul(nx, Math.cos(a)), V.mul(y, Math.sin(a)));
          this.v.push(...V.mad(P2[j], d, R3), ...d, ...C4, ...m);
        }
      }
      for (let j = 0; j + 1 < k; j++) for (let i = 0; i < n; i++) {
        const a = b + j * (n + 1) + i;
        this.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
      }
      return this;
    }
  };
  var spline = (P2, n) => {
    const o = [], k = P2.length - 1, g = (i) => P2[Math.max(0, Math.min(k, i))];
    for (let j = 0; j < n; j++) {
      const u = j / (n - 1) * k, i = Math.min(k - 1, Math.floor(u)), t = u - i, a = g(i - 1), b = g(i), c2 = g(i + 1), d = g(i + 2);
      o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c2[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c2[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c2[q] + d[q]) * t * t * t)));
    }
    return o;
  };
  var GOLD = oklch(0.8, 0.115, 82);
  var COP = oklch(0.66, 0.085, 60);
  var CB = oklch(0.52, 0.115, 252);
  var CW = oklch(0.9, 0.028, 90);
  var CC = oklch(0.88, 0.04, 85);
  var TEA = oklch(0.52, 0.105, 52);
  var DA = oklch(0.47, 0.105, 46);
  var DB = oklch(0.6, 0.115, 58);
  var CAP = oklch(0.7, 0.06, 78);
  function shapes() {
    const S2 = {}, G2 = [1, 0.27, 0, 0], K3 = [0, 0.2, 0.7, 0];
    S2.cup = new Shape().lathe([[1e-4, 0], [0.019, 0], [0.022, 4e-3], [0.031, 0.02], [0.0345, 0.04], [0.035, 0.055], [0.033, 0.0565], [0.0315, 0.054], [0.029, 0.03], [0.018, 0.01], [1e-4, 8e-3]], 22, (y, u, j) => j > 6 ? CW : y > 0.03 && y < 0.047 ? CW : CB, K3);
    S2.tea = new Shape().lathe([[0.0302, 0], [1e-4, 2e-4]], 18, TEA, [0, 0.12, 0.8, 0]);
    S2.pot = new Shape().lathe(spline([[1e-4, 0], [0.05, 0], [0.058, 6e-3], [0.086, 0.05], [0.077, 0.105], [0.044, 0.138], [0.036, 0.15], [0.04, 0.156]], 26), 28, GOLD, G2).lathe(spline([[0.041, 0.156], [0.036, 0.17], [0.016, 0.186], [7e-3, 0.194], [0.0105, 0.203], [1e-4, 0.214]], 16), 20, GOLD, G2).tube(spline([[0.07, 0.05, 0], [0.112, 0.07, 0], [0.126, 0.118, 0], [0.168, 0.166, 0]], 14), Array.from({ length: 14 }, (_, i) => 0.0155 - 85e-4 * (i / 13)), 10, GOLD, G2).tube(spline([[-0.066, 0.045, 0], [-0.112, 0.058, 0], [-0.126, 0.096, 0], [-0.104, 0.132, 0], [-0.052, 0.134, 0]], 18), 62e-4, 8, GOLD, G2);
    S2.tray = new Shape().lathe([[1e-4, 0], [0.22, 0], [0.252, 0.02], [0.25, 0.0245], [0.243, 0.0235], [0.214, 75e-4], [1e-4, 7e-3]], 40, COP, [0.75, 0.38, 0, 0]);
    S2.dish = new Shape().lathe([[1e-4, 0], [0.05, 0], [0.1, 0.028], [0.0985, 0.032], [0.094, 0.031], [0.05, 8e-3], [1e-4, 8e-3]], 28, CC, [0, 0.35, 0.4, 0]);
    S2.date = new Shape().lathe(Array.from({ length: 11 }, (_, j) => {
      const a = j / 10 * Math.PI;
      return [Math.max(1e-4, 0.0125 * Math.sin(a) ** 0.8), -0.021 * Math.cos(a)];
    }), 14, (y, u) => {
      const w = 0.5 + 0.5 * Math.sin(u * TAU * 5 + y * 160);
      return DA.map((v, i) => v + (DB[i] - v) * w * 0.55);
    }, [0, 0.36, 0.35, 0]).lathe([[62e-4, 0.0175], [55e-4, 0.0215], [1e-4, 0.0225]], 8, CAP, [0, 0.8, 0, 0]);
    S2.oar = new Shape().lathe([[1e-4, -1.42], [0.055, -1.4], [0.062, -1.2], [0.05, -0.98], [0.024, -0.86], [0.021, -0.4], [0.021, 0.72], [0.025, 0.9], [0.026, 1.02], [1e-4, 1.03]], 10, (y) => y < -0.9 ? oklch(0.46, 0.055, 55) : oklch(0.56, 0.065, 60), [0, 0.6, 0.15, 0], { oval: [1, 0.55] });
    S2.stream = new Shape().lathe([[1, 0], [1, 0.5], [0.8, 1]], 8, TEA, [0, 0.12, 0.8, 0]);
    return S2;
  }
  var Props = class {
    constructor(tx) {
      this.tx = tx;
      this.p = new Program("props", COMMON + VS11, FS9);
      this.ps = new Program("propsSh", COMMON + VS11, "out vec4 o;void main(){o=vec4(1.0);}");
      this.m = {};
      this.L = [];
      const S2 = shapes();
      for (const k in S2) this.add(k, S2[k]);
    }
    add(k, S2) {
      const b = buf(new Float32Array(S2.v));
      this.m[k] = { n: S2.i.length, v: vao([{ loc: 0, buf: b, size: 3, stride: 52 }, { loc: 1, buf: b, size: 3, stride: 52, off: 12 }, { loc: 2, buf: b, size: 3, stride: 52, off: 24 }, { loc: 3, buf: b, size: 4, stride: 52, off: 36 }], buf(new Uint16Array(S2.i), gl.ELEMENT_ARRAY_BUFFER)) };
    }
    // 毎コマ、描く物を並べる：{m 形, p 場所, q 向き, s 大きさ, l 灯りの受け方}
    begin() {
      this.L.length = 0;
    }
    put(m, p, q = [0, 0, 0, 1], s = 1, l = 0.12) {
      this.L.push({ m, p, q, s: typeof s === "number" ? [s, s, s] : s, l });
    }
    run(pg, vp, far) {
      const L = pg.use(this.tx);
      gl.uniformMatrix4fv(L.uVP, false, vp);
      if (L.uA) gl.uniform1f(L.uA, 1);
      gl.disable(gl.CULL_FACE);
      let t = 0;
      for (const q of this.L) {
        if (far && V.dist(far, q.p) > 45) continue;
        const m = this.m[q.m];
        gl.uniform4f(L.uP, q.p[0], q.p[1], q.p[2], q.l);
        gl.uniform4f(L.uQ, ...q.q);
        gl.uniform3f(L.uS, ...q.s);
        gl.bindVertexArray(m.v);
        gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
        t += m.n / 3;
      }
      return t;
    }
    shadow(vp) {
      if (this.L.length) this.run(this.ps, vp);
    }
    draw(cam) {
      return this.L.length ? this.run(this.p, cam.VP, cam.eye) : 0;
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
    onProgress(Object.entries(size).reduce((a, [k, b]) => a + (k === "fine" ? 0 : b), 0), (k) => lv && lv.setAttribute("y", String(92 - 84 * Math.min(1, k) * 0.92)));
    const names = Object.keys(size).filter((n) => n !== "fine"), packs = {};
    await Promise.all(names.map(async (n) => packs[n] = await loadPack("assets/" + n + ".bin")));
    await meshReady;
    m("資材");
    const tx = app.tx = {};
    tx.noiseT = tex2D({ w: 512, h: 512, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: noiseData(), wrap: gl.REPEAT, mips: true, aniso: 4 });
    if (packs.ground) openGround(packs.ground);
    else {
      const N6 = 1024, c2 = 0.25, h = new Float32Array(N6 * N6);
      for (let j = 0; j < N6; j++) for (let i = 0; i < N6; i++) h[j * N6 + i] = W.fb((i - N6 / 2) * c2, (j - N6 / 2) * c2);
      W.near = { N: N6, c: c2, o: N6 / 2, h };
      W.mid = null;
      W.H = /* @__PURE__ */ ((f) => (x, z) => f(x, z))(W.H);
    }
    tx.dynT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array(4) });
    tx.trT = tex2D({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([128, 128, 0, 128]) });
    m("世界");
    const f4 = 4, base = 16 * 6, names4 = ["eye", "KD", "KC", "AU", "AT", "AA", "AG", "HZ", "wind", "misc", "pool", "blm", "blm2", "prn", "shp"], O3 = { VP: 0, iVP: 16, SS: 32, SD: 48, SB: 64, SC: 80 };
    let o = base;
    for (const n of names4) {
      O3[n] = o;
      o += f4;
    }
    O3.rip = o;
    o += NRIP * 4;
    O3.dl = o;
    o += NDL * 8;
    O3.blob = o;
    o += NBLOB * 4;
    const G2 = app.G = new Float32Array(o);
    app.O = O3;
    const ubo = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferData(gl.UNIFORM_BUFFER, G2.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
    app.push = () => {
      gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, G2);
    };
    const light = app.light = new Light();
    tx.skyT = light.tex;
    const sh2 = app.sh = new Shadows();
    tx.ssT = sh2.s.tex;
    tx.sdT = sh2.d.tex;
    const dum = depthTarget(1).tex, shTx = { ...tx, ssT: dum, sdT: dum };
    const ground = app.ground = makeGround(tx, packs.ground, packs.tex ? mipTex(view(packs.tex, packs.tex.meta.rip.d), packs.tex.meta.rip.N, 4, { wrap: gl.REPEAT, aniso: 8 }) : null, packs.dune);
    m("砂");
    const objs = app.objs = new Objs(packs.objs);
    objs.tints([view(packs.near, packs.near.meta.inst), view(packs.far, packs.far.meta.inst)]);
    app.floats = floaters(objs, packs.near);
    app.bnd = bounds(objs, packs.near);
    objs.gpu(tx);
    const town = app.town = makeTown(tx, packs, objs);
    for (const f of app.floats) for (const i of f.inst) town.sph[i * 4 + 3] += 1.3;
    m("町");
    const sky = app.sky = makeSky(tx), post = app.post = new Post(), rig = app.rig = new Rig(packs.princess.meta), PR = app.PR = new Princess(tx, packs.princess, rig);
    finishAll();
    m("シェーダ");
    const cam = app.cam = new Camera();
    app.cv = cv;
    app.time = 0;
    app.pos = [0, 0, 0];
    app.day = 0;
    app.air = [1, 0.3];
    app.qual = 1;
    W.pool = -1.78;
    app.tier = 1;
    const paint = app.paint = new Paint(tx), parts = app.parts = new Parts(tx), water = app.water = makeWater(tx), flowers = app.flowers = makeFlowers(tx), glow = app.glow = makeGlow(tx, objs);
    app.picker = new Picker();
    const props = app.props = new Props(tx);
    app.audio = new Audio();
    m("水と花");
    const fox = app.fox = new Fox(tx, packs.fox), camel = app.camel = new Camel(tx, packs.camel);
    const game = app.game = new Game(app);
    m("水脈");
    app.place = (x, z, yaw) => {
      rig.place(x / PS, z / PS, yaw);
      PR.dress.reset();
      app.pos = [x, W.S(x, z), z];
      game.goal = null;
      game.life.drop0();
      const fx = x - 1.1 * Math.cos(yaw), fz = z + 1.1 * Math.sin(yaw);
      fox.place(fx, fz, yaw);
    };
    app.place(2, 53, Math.PI * 1.04);
    cam.tdist = cam.dist = 5.6;
    cam.tyaw = cam.yaw = -0.15;
    cam.tpitch = cam.pitch = 0.06;
    app.touched = () => {
      game.idle = 0;
      app.audio.unlock();
    };
    app.tap = (u, v) => game.tap(u, v);
    app.input = new Input(cv, app);
    app.lightSync = () => {
      const L = light, d = app.day;
      L.set(d, 1);
      G2.set([...L.kd, 1], O3.KD);
      G2.set([...L.kc, L.isMoon ? 1 : 0], O3.KC);
      G2.set([...L.au, L.lamp], O3.AU);
      G2.set([...L.at, L.lamp], O3.AT);
      G2.set([...L.aa, L.star], O3.AA);
      G2.set([...L.ag, 0], O3.AG);
      G2.set([L.haze, 4e-3, L.hz, 60], O3.HZ);
    };
    const NONE = new Float32Array(16);
    NONE[12] = 9;
    NONE[15] = 1;
    const PARTS = 8;
    let sM = null;
    const shDir = (moon) => moon ? moonDir(1) : SUN;
    app.shadowBegin = (moon) => {
      sM = sh2.stat(shDir(moon));
      sh2.end();
      G2.set(sM, O3.SS);
      app.shMoon = moon;
    };
    app.shadowPart = (k) => {
      if (k >= PARTS) return true;
      sh2.resume();
      G2[O3.pool] = app.shMoon ? 0 : -1.78;
      app.push();
      if (k === 0) {
        ground.shadow(sM);
        if (camel.still) camel.shadow(sM);
      }
      town.shadow(sM, k, PARTS);
      sh2.end();
      return k === PARTS - 1;
    };
    app.shadowPatch = (c2, r) => {
      if (!sM || sh2.s.busy) return;
      const p = [0, 1].map((a) => sM[a] * c2[0] + sM[4 + a] * c2[1] + sM[8 + a] * c2[2] + sM[12 + a]), ex = r / 128, ey = r * Math.abs(Math.hypot(sM[1], sM[5], sM[9])), S2 = [1 / ex, 0, 0, 0, 0, 1 / ey, 0, 0, 0, 0, 1, 0, -p[0] / ex, -p[1] / ey, 0, 1], w = sh2.s.n, h = sh2.s.m, x0 = Math.max(0, Math.floor((p[0] - ex + 1) * 0.5 * w)), y0 = Math.max(0, Math.floor((p[1] - ey + 1) * 0.5 * h)), x1 = Math.min(w, Math.ceil((p[0] + ex + 1) * 0.5 * w)), y1 = Math.min(h, Math.ceil((p[1] + ey + 1) * 0.5 * h));
      if (x1 <= x0 || y1 <= y0) return;
      sh2.resume();
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0, y0, x1 - x0, y1 - y0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const o0 = G2[O3.pool];
      G2[O3.pool] = app.shMoon ? 0 : -1.78;
      app.push();
      ground.shadow(sM);
      if (camel.still) camel.shadow(sM);
      town.shadowIn(sM, planes(M4.mul(S2, sM)));
      gl.disable(gl.SCISSOR_TEST);
      sh2.end();
      G2[O3.pool] = o0;
      app.push();
    };
    app.staticShadow = () => {
      app.lightSync();
      app.push();
      app.shadowBegin(light.isMoon ? 1 : 0);
      for (let k = 0; k < PARTS; k++) app.shadowPart(k);
    };
    app.step = (dt) => {
      app.time += dt;
      if (app.frozen) {
        rig.move(dt, app.want || { yaw: null, v: 0 });
      } else {
        game.t = app.time - dt;
        game.update(dt);
        app.day = game.day;
      }
      app.air = [game.air * 0.95, game.air * 0.31];
      PR.update(dt, app.air);
      parts.step(dt, app.air);
      app.pos = [rig.p[0] * PS, rig.p[1] * PS, rig.p[2] * PS];
      cam.low0 = rig.K * (rig.seat && rig.seat.kind === "kneel" ? 0.46 : 0.28);
      cam.update(dt, app.pos, app.time < 0.1);
      app.audio.update(dt, game.air, game.flowV, light.night, game.fill);
    };
    const mcam = { ...{} };
    mcam.sphere = Camera.prototype.sphere;
    mcam.box = Camera.prototype.box;
    app.render = (w, h, aa = 4, T = app.T || {}) => {
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      post.resize(w, h, aa);
      cam.matrices(w, h);
      app.lightSync();
      const g = game, t = app.time, B = app.frozen ? app.fz || {} : null, blm = B ? B.blm || [0, 0, -9, -9] : g.blm, lampR = B ? B.lampR || 0 : g.lampR, fill = B ? B.fill ?? clamp(W.pool / 1.78 + 1, 0, 1) : g.fill, moonT = B ? B.moonT ?? 1 : g.moonT;
      G2.set([...cam.eye, t], O3.eye);
      G2.set([0.95, 0.31, game.air, clamp(game.air / 2.6, 0.2, 1.4)], O3.wind);
      G2.set([cam.px, light.exp, lampR, light.night], O3.misc);
      G2.set([W.pool, fill, 0, 0], O3.pool);
      G2.set(blm, O3.blm);
      G2.set([g.round, 1, 0, g.green], O3.blm2);
      G2.set([...app.pos, 1 / sh2.d.n], O3.prn);
      const fy = game.life._f, bo = fy && fy.away, r = cam.d < 2.2 ? 0.8 : cam.d < 7 ? 1.4 : 3.4;
      G2.set([256 / 4096, 90 / 2048, 4 * r / sh2.d.n, h], O3.shp);
      for (let i = 0; i < NBLOB; i++) G2.set([0, -99, 0, 0], O3.blob + i * 4);
      G2.set([...app.pos, 0.3], O3.blob);
      G2.set([fox.p[0], fox.p[1], fox.p[2], 0.17], O3.blob + 4);
      {
        const C4 = camel, k2 = C4.k;
        if (game.life.mount.ridden) G2.set([0, -99, 0, 0], O3.blob);
        if (k2 > 0.3) for (let i = 0; i < 3; i++) {
          const q = C4.at([0, 1.42, [0.45, 0, -0.5][i]], "back");
          G2.set([q[0], C4.p[1], q[2], 0.42 * k2], O3.blob + 8 + i * 4);
        }
        C4.F.forEach((l, i) => l.w0 && G2.set([l.w0[0], C4.p[1] + l.y * 0.82, l.w0[1], 0.17 * (1 - k2)], O3.blob + 20 + i * 4));
      }
      G2.set(cam.VP, O3.VP);
      G2.set(cam.iVP, O3.iVP);
      paint.flush(app.pos);
      objs.flush();
      app.push();
      const M = sh2.dyn(0, light.kd, [app.pos[0], app.pos[1] + (cam.d < 2.2 ? 0.95 : 0.7), app.pos[2]], r);
      game.life.draw(props);
      PR.shadow(M);
      fox.shadow(M);
      props.shadow(M);
      G2.set(M, O3.SD);
      G2.set(NONE, O3.SB);
      G2.set(NONE, O3.SC);
      if (bo) {
        const Mb = sh2.dyn(1, light.kd, [fy.x, 1.1, fy.z], 4.4);
        town.shadowOnly(Mb, fy.all);
        props.shadow(Mb);
        G2.set(Mb, O3.SB);
      }
      if (!camel.still && V.dist(cam.eye, camel.p) < 45) {
        const Mc = sh2.dyn(2, light.kd, [camel.p[0], camel.p[1] + 0.85, camel.p[2]], 2.3);
        camel.shadow(Mc);
        G2.set(Mc, O3.SC);
      }
      sh2.end();
      sky.moon = [...moonDisc(moonT), light.isMoon ? sstep(0.5, 0.75, light.ks ?? 1) * (moonT > 0 || B ? 1 : 0) : 0];
      sky.sun = [...SUN, app.day < 1.5 || app.day > 2.5 ? 1 : 0];
      sky.signs = g.signs;
      water.moon = sky.moon;
      water.on = W.pool > -1.77 && cam.box([-96, W.pool - 0.1, -66], [40, W.pool + 0.1, 40]);
      const k = T.refl ?? 0.5;
      if (water.on && k > 0) {
        water.target(Math.max(2, Math.round(w * k / 2) * 2), Math.max(2, Math.round(h * k / 2) * 2));
        const q = water.mirror(cam, W.pool);
        mcam.eye = q.eye;
        mcam.pl = q.pl;
        mcam.VP = q.VP;
        mcam.px = cam.px / k;
        mcam.P = cam.P;
        G2.set([...q.eye, t], O3.eye);
        G2.set(q.VP, O3.VP);
        G2.set(q.iVP, O3.iVP);
        G2[O3.misc] = mcam.px;
        G2[O3.pool + 3] = 1;
        app.push();
        water.begin();
        town.mirror(mcam, cam.eye, (T.lod ?? 1) * 1.6);
        ground.draw(mcam, 12, 1, true);
        PR.draw(mcam, 0.5);
        fox.draw(mcam, 0.5, false);
        camel.draw(mcam, 0.5, false);
        sky.draw(w / h);
        glow.draw(mcam);
        water.end();
        G2.set([...cam.eye, t], O3.eye);
        G2.set(cam.VP, O3.VP);
        G2.set(cam.iVP, O3.iVP);
        G2[O3.misc] = cam.px;
        G2[O3.pool + 3] = 0;
      } else if (k <= 0) water.target(0, 0);
      app.push();
      post.begin();
      town.feet = app.pos[1];
      app.tris = PR.draw(cam, app.qual) + town.draw(cam, T.lod ?? 1, cam.ck > 0.5 && !game.life.cam ? null : cam.tgt, T.lite ?? 0) + ground.draw(cam, T.gr ?? 22);
      app.draws = town.draws;
      app.tris += props.draw(cam) + fox.draw(cam, app.qual) + camel.draw(cam, app.qual) + flowers.draw(cam, blm, T.lod ?? 1, T.fb ?? 0);
      sky.draw(w / h);
      water.draw(w, h);
      glow.draw(cam);
      parts.draw(cam);
      PR.drawT();
      post.end(w, h, 0.5, 0.1, [0, 0, 0, 0]);
    };
    let fs = 0;
    app.fine = async () => {
      if (fs) return;
      fs = 1;
      const F = await loadPack("assets/fine.bin");
      await town.addFine(F, () => new Promise((r) => Q2.has("test") ? setTimeout(r, 0) : requestAnimationFrame(r)));
      return true;
    };
    app.staticShadow();
    m("影");
    if (Q2.has("fine")) {
      await app.fine();
      m("細部");
    }
    const TIER = app.TIER = [{ mp: 2.6, aa: 4, lite: 1, lod: 1, refl: 0.5, q: 1, gr: 22, fb: 0 }, { mp: 2, aa: 4, lite: 3, lod: 1.2, refl: 0.5, q: 0.85, gr: 20, fb: 0 }, { mp: 1.5, aa: 4, lite: 3, lod: 1.55, refl: 0.4, q: 0.68, gr: 17, fb: 0 }, { mp: 1.05, aa: 4, lite: 3, lod: 2.1, refl: 0.34, q: 0.5, gr: 14, fb: 1 }, { mp: 0.72, aa: 2, lite: 3, lod: 2.8, refl: 0.28, q: 0.36, gr: 12, fb: 1 }, { mp: 0.48, aa: 0, lite: 3, lod: 3.8, refl: 0, q: 0.25, gr: 10, fb: 2 }];
    app.tier = Q2.has("tier") ? clamp(+Q2.get("tier"), 0, 5) : 1;
    app.fixed = Q2.has("tier");
    const pf = app.perf = { ms: 16, n: 0, bad: 0, good: 0 }, LO = TIER.length - 1;
    app.size = () => {
      const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, Math.sqrt(TIER[app.tier].mp * 1e6 / (w * h)));
      return [Math.max(2, Math.round(w * r)), Math.max(2, Math.round(h * r))];
    };
    const setTier = (k) => {
      app.tier = clamp(k, 0, LO);
      app.qual = TIER[app.tier].q;
      app.T = TIER[app.tier];
      pf.bad = pf.good = pf.n = 0;
    };
    setTier(app.tier);
    const tune = (ms) => {
      if (ms > 400 && (pf.st = (pf.st || 0) + 1) < 3) return;
      if (ms <= 400) pf.st = 0;
      const uw = Math.min(6, Math.max(1, ms / 20));
      ms = Math.min(ms, pf.ms * 3 + 10);
      pf.ms += (ms - pf.ms) * Math.min(0.28, 0.07 * uw);
      pf.n += uw;
      if (app.fixed || pf.n < 40) return;
      const slow = pf.cap || 23;
      if (pf.ms > slow) {
        pf.bad += uw;
        pf.good = 0;
      } else if (pf.ms < (pf.cap ? 34.5 : 17.7)) {
        pf.good++;
        pf.bad = 0;
      } else pf.bad = pf.good = 0;
      if (!pf.cap && app.tier === LO && pf.n > 200 && Math.abs(pf.ms - 33.3) < 1.6) {
        pf.cap = 38;
        app.floor = 0;
        setTier(1);
        return;
      }
      if (pf.bad > 26 && app.tier < LO) {
        const was = app.tier, ms1 = pf.ms;
        app.floor = Math.max(app.floor || 0, pf.up === was ? was + 1 : was);
        setTier(app.tier + (ms1 > 55 ? 2 : 1));
        pf.ms = 20;
      } else if (pf.good > 900 && app.tier > (app.floor || 0)) {
        pf.up = app.tier - 1;
        setTier(app.tier - 1);
      }
    };
    let last = 0, lost = false;
    const frame = (t) => {
      if (lost) return;
      requestAnimationFrame(frame);
      if (document.hidden) {
        last = 0;
        return;
      }
      const ms = last ? t - last : 16;
      last = t;
      tune(ms);
      const dt = Math.min(0.1, ms / 1e3), n = dt > 0.034 ? Math.ceil(dt / 0.034) : 1;
      for (let i = 0; i < n; i++) app.step(dt / n);
      const [w, h] = app.size();
      app.render(w, h, TIER[app.tier].aa);
    };
    document.addEventListener("visibilitychange", () => app.audio.hush(document.hidden));
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      lost = true;
      setTimeout(() => location.reload(), 600);
    });
    for (let i = 0; i < 3; i++) {
      app.step(1 / 60);
      const [w, h] = app.size();
      app.render(w, h, TIER[app.tier].aa);
      if (!Q2.has("test")) await new Promise(requestAnimationFrame);
    }
    m("完了");
    app.ready = true;
    const ld = document.getElementById("w");
    if (ld) {
      ld.style.opacity = 0;
      setTimeout(() => ld.remove(), 1600);
    }
    if (!Q2.has("test")) {
      requestAnimationFrame(frame);
      setTimeout(() => app.fine().catch((e) => console.warn("細かい網は届かなかった。粗い網のまま続ける", e)), 2500);
    }
  }
  boot().catch((e) => {
    app.error = String(e && e.stack || e);
    console.error(e);
  });
})();
