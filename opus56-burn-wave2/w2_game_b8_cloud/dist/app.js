(() => {
  // src/base/gl.js
  var gl = null;
  var cap = { half: false, aniso: 0 };
  function initGL(canvas) {
    gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) return null;
    cap.half = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
    gl.getExtension("OES_texture_float_linear");
    const e = gl.getExtension("EXT_texture_filter_anisotropic");
    if (e) {
      cap.anisoExt = e;
      cap.aniso = gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    }
    gl.getExtension("KHR_parallel_shader_compile");
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    return gl;
  }
  var H = "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler3D;precision highp sampler2DArray;\nfloat ssm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}\n#define smoothstep ssm\n";
  var progs = [];
  var sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    return o;
  };
  var SAMP = () => [gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY, gl.INT_SAMPLER_2D, gl.SAMPLER_CUBE];
  var Program = class {
    constructor(name, vs, fs) {
      this.name = name;
      this.vs = sh(gl.VERTEX_SHADER, H + vs);
      this.fs = sh(gl.FRAGMENT_SHADER, H + fs);
      const p = this.p = gl.createProgram();
      gl.attachShader(p, this.vs);
      gl.attachShader(p, this.fs);
      gl.linkProgram(p);
      this.u = null;
      progs.push(this);
    }
    ready() {
      const e = gl.getExtension("KHR_parallel_shader_compile");
      return !e || gl.getProgramParameter(this.p, e.COMPLETION_STATUS_KHR);
    }
    finish() {
      if (this.u) return this;
      const p = this.p;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`シェーダ ${this.name}: ${[this.vs, this.fs].map((s) => gl.getShaderInfoLog(s) || "").join("\n")}${gl.getProgramInfoLog(p) || ""}`);
      this.u = {};
      this.tex = {};
      gl.useProgram(p);
      let t = 0;
      const S = SAMP(), n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ""), l = gl.getUniformLocation(p, a.name);
        if (!l) continue;
        this.u[nm] = l;
        if (S.includes(a.type)) {
          gl.uniform1i(l, t);
          this.tex[nm] = t++;
        }
      }
      const b = gl.getUniformBlockIndex(p, "Frame");
      if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0);
      this.nt = t;
      return this;
    }
    use(tex) {
      this.finish();
      gl.useProgram(this.p);
      if (tex) this.bind(tex);
      return this.u;
    }
    bind(tex) {
      for (const k in this.tex) {
        const x = tex[k];
        if (x) {
          gl.activeTexture(gl.TEXTURE0 + this.tex[k]);
          gl.bindTexture(x.target, x.t);
        }
      }
    }
  };
  var programs = progs;
  function tex2D({ w, h, i = gl.RGBA8, f = gl.RGBA, y = gl.UNSIGNED_BYTE, data = null, min: min2, mag, wrap: wrap3, wrapT, mips = false, aniso = 0, compare = false }) {
    const t = gl.createTexture(), T2 = gl.TEXTURE_2D;
    gl.bindTexture(T2, t);
    if (data && data.width !== void 0 && !ArrayBuffer.isView(data)) {
      gl.texImage2D(T2, 0, i, f, y, data);
      w = data.width;
      h = data.height;
    } else gl.texImage2D(T2, 0, i, w, h, 0, f, y, data);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, min2 || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR));
    gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_S, wrap3 || gl.CLAMP_TO_EDGE);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_T, wrapT || wrap3 || gl.CLAMP_TO_EDGE);
    if (compare) {
      gl.texParameteri(T2, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(T2, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    }
    if (mips && data) gl.generateMipmap(T2);
    if (aniso && cap.aniso) gl.texParameterf(T2, cap.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, cap.aniso));
    return { t, w, h, target: T2 };
  }
  function tex3D({ w, h, d, i, f, y, data = null, wrap: wrap3, mips = false, min: min2, mag }) {
    const t = gl.createTexture(), T2 = gl.TEXTURE_3D;
    gl.bindTexture(T2, t);
    if (mips) gl.texStorage3D(T2, Math.floor(Math.log2(Math.max(w, h, d))) + 1, i, w, h, d);
    else gl.texImage3D(T2, 0, i, w, h, d, 0, f, y, data);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, min2 || (mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR));
    gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
    for (const k of ["S", "T", "R"]) gl.texParameteri(T2, gl["TEXTURE_WRAP_" + k], wrap3 || gl.CLAMP_TO_EDGE);
    if (mips && data) {
      gl.texSubImage3D(T2, 0, 0, 0, 0, w, h, d, f, y, data);
      gl.generateMipmap(T2);
    }
    return { t, w, h, d, target: T2 };
  }
  function fbo(list, depth) {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    list.forEach((x, k) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, x.t, 0));
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth.t, 0);
    if (list.length) gl.drawBuffers(list.map((_, k) => gl.COLOR_ATTACHMENT0 + k));
    else {
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    }
    return f;
  }
  function target(w, h, n = 1, o = {}) {
    const tex = [];
    for (let k = 0; k < n; k++) tex.push(tex2D({ w, h, ...o }));
    const f = fbo(tex);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { f, tex, w, h, free() {
      tex.forEach((x) => gl.deleteTexture(x.t));
      gl.deleteFramebuffer(f);
    } };
  }
  var HALF = () => ({ i: gl.RGBA16F, f: gl.RGBA, y: gl.HALF_FLOAT });
  function buffer(data, t = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) {
    const b = gl.createBuffer();
    gl.bindBuffer(t, b);
    gl.bufferData(t, data, use);
    return b;
  }
  function attrs(buf, stride, L) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (const [l, n, t, nm, o, int, dv] of L) {
      gl.enableVertexAttribArray(l);
      if (int) gl.vertexAttribIPointer(l, n, t, stride, o);
      else gl.vertexAttribPointer(l, n, t, nm, stride, o);
      if (dv) gl.vertexAttribDivisor(l, dv);
    }
  }
  var ev = null;
  function fullscreen() {
    if (!ev) ev = gl.createVertexArray();
    gl.bindVertexArray(ev);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  var FSQ = "out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0,1);}";
  var toHalf = (() => {
    const f = new Float32Array(1), u = new Uint32Array(f.buffer);
    return (x) => {
      f[0] = x;
      const b = u[0], s = b >>> 16 & 32768, e = (b >>> 23 & 255) - 112;
      if (e <= 0) return e < -10 ? s : s | (b & 8388607 | 8388608) >> 14 - e;
      if (e >= 31) return s | 31743;
      return s | e << 10 | b >>> 13 & 1023;
    };
  })();

  // src/base/net.js
  var Net = class {
    constructor(base, workers = 3) {
      this.base = base;
      this.w = [];
      this.q = /* @__PURE__ */ new Map();
      this.id = 0;
      this.got = 0;
      this.total = 0;
      this.mark = 0;
      for (let i = 0; i < workers; i++) {
        const w = new Worker(new URL("decode.js", base));
        w.onmessage = (e) => {
          const p = this.q.get(e.data.id);
          this.q.delete(e.data.id);
          if (e.data.err) p[1](new Error(e.data.err));
          else p[0](e.data.r);
        };
        w.onerror = (e) => {
          for (const p of this.q.values()) p[1](new Error("解凍係: " + e.message));
          this.q.clear();
        };
        this.w.push(w);
      }
    }
    async bytes(name, size = 0) {
      for (let k = 0; ; k++) {
        let n = 0;
        try {
          const r = await fetch(new URL(name, this.base));
          if (!r.ok) throw new Error(`${name}: ${r.status}`);
          if (!r.body) {
            const b = new Uint8Array(await r.arrayBuffer());
            this.got += b.length;
            return b;
          }
          const rd = r.body.getReader(), L = [];
          for (; ; ) {
            const { done, value } = await rd.read();
            if (done) break;
            L.push(value);
            n += value.length;
            this.got += value.length;
          }
          const o = new Uint8Array(n);
          let p = 0;
          for (const x of L) {
            o.set(x, p);
            p += x.length;
          }
          void size;
          return o;
        } catch (e) {
          this.got -= n;
          if (k >= 3) throw e;
          await new Promise((s) => setTimeout(s, 600 * (k + 1)));
        }
      }
    }
    // 電波が途切れても3回までやり直す
    job(job, data, raw, o = {}) {
      const id = this.id++, w = this.w[id % this.w.length];
      return new Promise((a, b) => {
        this.q.set(id, [a, b]);
        w.postMessage({ id, job, data: data.buffer, raw, ...o }, [data.buffer]);
      });
    }
    async json(n) {
      return JSON.parse(new TextDecoder().decode(await this.bytes(n)));
    }
    async image(n) {
      const b = await this.bytes(n), u = URL.createObjectURL(new Blob([b], { type: n.endsWith(".png") ? "image/png" : n.endsWith(".webp") ? "image/webp" : "image/jpeg" }));
      const im = new Image();
      im.src = u;
      await im.decode();
      URL.revokeObjectURL(u);
      return im;
    }
  };

  // src/render/patterns.js
  var TILE = [[2, 2], [3.6, 3.36], [4.2, 1.12], [1.84, 1.36], [2.909, 2.909], [1.2, 1.08], [1, 1]];
  var N = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 g2(vec2 p){float a=h1(p)*6.2831;return vec2(cos(a),sin(a));}
float pn(vec2 p,vec2 per){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b) dot(g2(mod(i+vec2(a,b),per)),f-vec2(a,b))
return mix(mix(G(0.,0.),G(1.,0.),u.x),mix(G(0.,1.),G(1.,1.),u.x),u.y)*1.5;}
float fb(vec2 p,vec2 per){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*pn(p,per);p=p*2.+vec2(17.,5.);per*=2.;a*=.5;}return s;}`;
  function makePatterns(S = 512) {
    const L = TILE.length, P = new Program("模様", FSQ, `in vec2 vU;out vec4 o;uniform int uL;uniform vec2 uT;${N}
  // 高さ・色の寄り・明るさ
  vec3 ev(vec2 u){float m=.4,t=1.,h=0.;vec2 q=u*uT;
   if(uL==0){float r=floor(u.y*24.);float x=u.x*8.+.5*mod(r,2.),c=mod(floor(x),8.);vec2 f=vec2(fract(x),fract(u.y*24.));float j=min(min(f.x,1.-f.x)*.25,min(f.y,1.-f.y)*.0833);float e=smoothstep(.003,.0095,j);float k=h1(vec2(c,r));m=.65*k;t=.82+.36*h1(vec2(c+31.,r));t*=1.+.10*fb(u*32.,vec2(32));m=mix(-.0,m,e);t=mix(.70,t,e);h=e*(.75+.25*k)+.10*fb(u*48.,vec2(48));}
   else if(uL==1){float r=floor(u.y*8.);float n=3.+floor(h1(vec2(r,7.))*3.);float x=u.x*n+h1(vec2(r,3.)),c=mod(floor(x),n);vec2 f=vec2(fract(x),fract(u.y*8.));float j=min(min(f.x,1.-f.x)*3.6/n,min(f.y,1.-f.y)*.42);float e=smoothstep(.004,.02,j);m=.5*h1(vec2(c,r));t=(.86+.28*h1(vec2(c+9.,r)))*(1.+.20*fb(u*18.+c,vec2(18)));t*=mix(.58,1.,e);h=e+.35*fb(u*24.,vec2(24))+.25*smoothstep(0.,.09,j);}
   else if(uL==2){float r=floor(u.y*8.);float x=u.x*2.+h1(vec2(r,5.)),c=mod(floor(x),2.);vec2 f=vec2(fract(x),fract(u.y*8.));float gr=fb(vec2(u.x*8.+h1(vec2(c,r))*8.,u.y*160.),vec2(8,160));m=clamp(.35*h1(vec2(c,r))+.45*(gr*1.4+.35),0.,1.);t=.85+.3*h1(vec2(c+3.,r));float j=smoothstep(0.,.05,min(f.y,1.-f.y))*smoothstep(0.,.003,min(f.x,1.-f.x));t*=mix(.30,1.,j);h=j+.35*gr;}
   else if(uL==3){float ry=u.y*8.,r=floor(ry);float x=u.x*8.+.5*mod(r,2.),c=floor(x);float fx=x-c-.5,fy=ry-r;float ar=fy-(.5-sqrt(max(0.,.25-fx*fx)))*.9;if(ar<0.){r-=1.;x=u.x*8.+.5*mod(r+8.,2.);c=floor(x);fx=x-c-.5;fy+=1.;ar=1.;}float k=h1(vec2(mod(c,8.),mod(r,8.)));m=.8*k;t=.8+.4*h1(vec2(mod(c,8.)+5.,mod(r,8.)));float e=smoothstep(0.,.18,ar);t*=mix(.36,1.,e)*(1.+.12*fb(u*40.,vec2(40)));h=e*.4+(1.-fy*.5)*1.6-fx*fx*1.2;}
   else if(uL==4){vec2 p=u*16.,i=floor(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=mod(i+vec2(x,y),16.);vec2 w=i+vec2(x,y)+.15+.7*vec2(h1(c),h1(c+77.));float d=length(w-p);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}float e=smoothstep(.03,.17,b-a);m=.8*h1(id+3.);t=.8+.4*h1(id+11.);t*=mix(.42,1.,e)*(1.+.14*fb(u*40.,vec2(40)));h=smoothstep(.0,.35,b-a)*1.4+.15*fb(u*50.,vec2(50));}
   else if(uL==5){vec2 f=vec2(fract(u.x*2.),u.y);float e=smoothstep(0.,.02,min(f.x,1.-f.x))*smoothstep(0.,.011,min(f.y,1.-f.y));t=.45+.55*e;m=0.;float rv=min(abs(f.x-.07),abs(f.x-.93))*.6,ry=abs(fract(u.y*7.2)-.5)*.15;float rr=length(vec2(rv,ry));if(rr<.013){t*=1.2;h+=.6*(1.-rr/.013);}h+=e;t*=1.+.06*fb(u*24.,vec2(24));}
   else{m=step(.5,fract(u.x*2.));t=1.+.08*fb(u*30.,vec2(30));h=.1*fb(u*60.,vec2(60));}
   return vec3(h,m,t);}
  void main(){vec3 a=ev(vU);float e=1./${S}.;float hx=ev(vU+vec2(e,0)).x-ev(vU-vec2(e,0)).x,hy=ev(vU+vec2(0,e)).x-ev(vU-vec2(0,e)).x;vec2 n=-vec2(hx,hy)*.010/(2.*e*uT);n/=max(1.,length(n)/1.1);o=vec4(a.y,a.z*.5,n*.42+.5);}`);
    const t = gl.createTexture(), T2 = gl.TEXTURE_2D_ARRAY;
    gl.bindTexture(T2, t);
    gl.texStorage3D(T2, Math.log2(S) + 1, gl.RGBA8, S, S, L);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (cap.aniso) gl.texParameterf(T2, cap.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(6, cap.aniso));
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, S, S);
    const u = P.use();
    for (let l = 0; l < L; l++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, l);
      gl.uniform1i(u.uL, l);
      gl.uniform2f(u.uT, ...TILE[l]);
      fullscreen();
    }
    gl.bindTexture(T2, t);
    gl.generateMipmap(T2);
    const mean = [], px = new Uint8Array(4);
    for (let l = 0; l < L; l++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, Math.log2(S), l);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      mean.push([px[0] / 255, px[1] / 127.5]);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    return { tex: { t, target: T2 }, mean };
  }
  function makeNoise(S = 64) {
    const P = new Program("むら", FSQ, `in vec2 vU;out vec4 o;uniform float uZ;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float g3(vec3 p,float per,float s){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,k>>2);vec3 g=h3(mod(i+c,per)+s)*2.-1.;vec3 w=mix(1.-u,u,c);r+=w.x*w.y*w.z*dot(normalize(g+1e-4),f-c);}return r;}
  void main(){vec3 p=vec3(vU,uZ);float a=0.,b=0.,k=.55,per=4.;for(int i=0;i<4;i++){a+=k*g3(p*per,per,3.+float(i)*7.);b+=k*g3(p*per,per,51.+float(i)*9.);per*=2.;k*=.52;}
   vec3 q=p*6.,i=floor(q);float d1=9.,d2=9.;float id=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=i+vec3(x,y,z);vec3 h=h3(mod(c,6.)+9.);float d=length(c+h-q);if(d<d1){d2=d1;d1=d;id=h3(mod(c,6.)+29.).x;}else if(d<d2)d2=d;}
   o=vec4(clamp(.5+a*.95,0.,1.),clamp(.5+b*.95,0.,1.),clamp((d2-d1)*1.6,0.,1.),id);}`);
    const t = gl.createTexture(), T2 = gl.TEXTURE_3D;
    gl.bindTexture(T2, t);
    gl.texStorage3D(T2, Math.log2(S) + 1, gl.RGBA8, S, S, S);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const k of ["S", "T", "R"]) gl.texParameteri(T2, gl["TEXTURE_WRAP_" + k], gl.REPEAT);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, S, S);
    const u = P.use();
    for (let z = 0; z < S; z++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, z);
      gl.uniform1f(u.uZ, (z + 0.5) / S);
      fullscreen();
    }
    gl.bindTexture(T2, t);
    gl.generateMipmap(T2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    return { t, target: T2 };
  }

  // src/render/glsl.js
  var FRAME = `
layout(std140) uniform Frame{
 mat4 uVP;            // 世界→画面
 mat4 uSh0;           // 駅（または乗っている車両）の影
 mat4 uSh1;           // 姫の影
 vec4 uEye;           // 目の位置, 時刻(秒)
 vec4 uRight,uUp,uFwd;// 画面の軸。w = 横の半幅, 縦の半幅, 画素1つの角度
 vec4 uKey;           // 主な光（太陽か月）の向き, 見かけの高さ(度)
 vec4 uKeyE;          // 主な光の強さ, 東寄り0..1
 vec4 uKeyHi;         // 高い峰での主な光, 夜の度合い
 vec4 uSunD;          // 太陽そのものの向き, 空LUTの奥行き座標
 vec4 uMoonD;         // 月の向き, 月の明るさ
 vec4 uAmb[6];        // 6方向の環境光 +x -x +y -y +z -z
 vec4 uDeck;          // 雲海の面の明るさ, もやの濃さ
 vec4 uHazeC;         // 夜のもやの色, 露出
 vec4 uLamp[2];       // 駅の灯 8 つの点き具合
 vec4 uLampP[8];      // 駅の灯の位置
 vec4 uRing[6];       // 広がる光の輪: 中心, 半径
 vec4 uRingC[6];      // 色, 幅
 vec4 uWind;          // 風向き xz, 強さ, 位相
 vec4 uRes;           // 画面の大きさ, その逆数
 vec4 uMisc;          // 影の一辺, 姫影の一辺, 雲の読み取り有無, 現れ具合
};
`;
  var COMMON = FRAME + `
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);} vec3 sat(vec3 x){return clamp(x,0.,1.);}
float hash1(float n){return fract(sin(n)*43758.5453);} float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// 書き込み: 明るさを 0..1 に畳んでから平方根。8bit でも階調が割れないよう揺らぎを足す
vec4 encC(vec3 c,vec2 px){c=max(c*uHazeC.w,0.);c=sqrt(c/(1.+c));return vec4(c+(ign(px)-.5)/255.,1.);}
// 目が暗さに慣れるほど（露出が開くほど）灯そのものは控えめに。電球が白く飛ばず、灯の色が残る
float eK(float p){return pow(.385/max(uHazeC.w,.385),p);}
vec3 decC(vec3 e){e=e*e;return e/max(1.-e,vec3(.004));}
`;
  var SKY = `
uniform sampler3D tSky;uniform sampler2D tCirrus;uniform sampler2D tStars;
vec3 skyLut(vec3 d){float y=clamp(d.y,-.9,1.);float v=sign(y)*sqrt(abs(y))*.5+.5;vec2 s=normalize(uSunD.xz+1e-5),e=normalize(d.xz+1e-5);float a=acos(clamp(dot(s,e),-1.,1.))/PI;return texture(tSky,vec3(a*47./48.+.5/48.,v,uSunD.w)).rgb;}
vec3 nightSky(vec3 d){float h=pow(1.-sat(d.y),3.);vec3 c=mix(vec3(.0030,.0060,.0180),vec3(.0105,.0155,.0330),h);float m=max(dot(d,uMoonD.xyz),0.);c+=vec3(.012,.016,.026)*pow(m,6.)+vec3(.05,.058,.07)*pow(m,60.);return c*uKeyHi.w;}
vec3 skyBase(vec3 d){return skyLut(d)+nightSky(d);}
vec3 skyFull(vec3 d,vec2 px){vec3 c=skyLut(d);float n=uKeyHi.w;float az=atan(d.x,-d.z)/(2.*PI);
 if(n>.01){c+=nightSky(d);vec2 q=vec2(az*2.,asin(clamp(d.y,-1.,1.))/PI*2.);vec3 s=texture(tStars,q*vec2(3.,1.5)).rgb;float tw=.75+.25*sin(uEye.w*2.3+hash2(floor(q*180.))*40.);c+=s*s*n*1.6*tw*smoothstep(-.02,.22,d.y);float m=dot(d,uMoonD.xyz);float r=acos(min(m,1.))/ .034;if(r<1.05){vec2 mu=vec2(dot(d,normalize(cross(uMoonD.xyz,vec3(0,1,0)))),d.y-uMoonD.y)/.034;float cr=.86+.14*sin(mu.x*3.1+1.)*sin(mu.y*2.7+.6)-.12*smoothstep(.35,.1,length(mu-vec2(.25,.2)))-.10*smoothstep(.3,.1,length(mu+vec2(.3,.1)));c=mix(c,vec3(1.25,1.18,1.0)*cr,smoothstep(1.03,.95,r)*uMoonD.w);}}
 float cs=dot(d,uSunD.xyz);if(d.y>.0){float k=texture(tCirrus,vec2(az+uEye.w*.00016,sqrt(max(d.y,0.)))).r;k*=k;float g=.72,hg=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*cs,1.5));vec3 S=uKeyHi.rgb*(.62*hg+.03)*1.35+(uAmb[2].rgb*.30);c=mix(c,S,k*.9);}
 float sd=acos(min(cs,1.));c+=uKeyE.rgb*step(-.02,uSunD.y)*(1.-n)*(6.*smoothstep(.0125,.0100,sd)+.10*exp(-sd*22.)+.022*exp(-sd*6.));return c;}
`;
  var LIGHT = `
vec3 ambC(vec3 n){vec3 q=n*n;return q.x*uAmb[n.x>0.?0:1].rgb+q.y*uAmb[n.y>0.?2:3].rgb+q.z*uAmb[n.z>0.?4:5].rgb;}
vec3 ringGlow(vec3 p){vec3 c=vec3(0);for(int i=0;i<6;i++){if(uRing[i].w<=0.)continue;float d=length(p-uRing[i].xyz)-uRing[i].w,w=uRingC[i].w;c+=uRingC[i].rgb*exp(-d*d/(w*w));}return c;}
`;
  var VEIL = `
uniform sampler2D tCloudA,tCloudB;
vec3 veil(vec3 c,float t,vec2 fc){vec2 uv=fc*uRes.zw;vec4 A=texture(tCloudA,uv);float cv=1.-A.a;if(cv<.004)return c;vec2 B=texture(tCloudB,uv).xy/cv;if(t<B.x)return c;float f=(1.-exp(-B.y*(t-B.x)));f=min(f,1.-A.a);return c*(1.-f)+A.rgb*(f/max(1.-A.a,.004));}
vec3 hazeCol(vec3 d){return skyLut(normalize(vec3(d.x,max(d.y*.35,.0)+.035,d.z)))+uHazeC.rgb;}
vec3 aerial(vec3 c,float t,vec3 d){float f=1.-exp(-t*uDeck.w);return mix(c,hazeCol(d),f);}
`;
  var SHADOW = `
uniform sampler2DShadow tSh0,tSh1;
float sh1(sampler2DShadow T,vec3 q,float r,vec2 px){float a=ign(px)*6.283;float ca=cos(a),sa=sin(a);mat2 m=mat2(ca,sa,-sa,ca);float s=0.;s+=texture(T,vec3(q.xy+m*vec2(-.8,.25)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(.3,.85)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(.75,-.35)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(-.2,-.8)*r,q.z));s+=texture(T,vec3(q.xy,q.z));return s*.2;}
float shadowAt(vec3 p,vec3 n,vec2 px){float s=1.;vec3 q=p+n*(.035+.05*(1.-max(dot(n,uKey.xyz),0.)));vec4 a=uSh0*vec4(q,1);vec3 u=a.xyz*.5+.5;vec2 e=abs(a.xy);float m=max(e.x,e.y);if(m<1.&&u.z<1.){s=mix(sh1(tSh0,vec3(u.xy,u.z-.0006),1.6/uMisc.x,px),1.,smoothstep(.9,1.,m));}
 vec4 b=uSh1*vec4(q,1);e=abs(b.xy);if(max(e.x,e.y)<.98){vec3 w=b.xyz*.5+.5;if(w.z<1.)s=min(s,sh1(tSh1,vec3(w.xy,w.z-.0008),1.8/uMisc.y,px));}return s;}
`;
  var FIELD = `
uniform sampler3D tC0,tC1,tC2,tBil;uniform sampler2D tDyn;uniform vec4 uC0a,uC0b,uC1a,uC1b,uC2a,uC2b; // 原点と大きさの逆数
uniform vec4 uDynR; // 動く地図の範囲
float fld(vec3 p,out float reg){vec3 a=(p-uC0a.xyz)*uC0b.xyz;vec3 e=min(a,1.-a);float k=min(min(e.x,e.z)*12.,e.y*9.);reg=1.-sat(k);if(k>=1.)return texture(tC0,a).r;
 vec3 b=(p-uC1a.xyz)*uC1b.xyz;vec3 g=min(b,1.-b);float d;if(min(g.x,g.z)>0.){float q=min(min(g.x,g.z)*12.,1.);d=(texture(tC1,b).r*255.-150.)*uC1a.w;if(q<1.)d=mix((texture(tC2,(p-uC2a.xyz)*uC2b.xyz).r*255.-150.)*uC2a.w,d,q);}else{d=(texture(tC2,(p-uC2a.xyz)*uC2b.xyz).r*255.-150.)*uC2a.w;}
 if(k>0.)d=mix(d,texture(tC0,a).r,k);return d;}
vec4 dyn(vec3 p){vec2 u=(p.xz-uDynR.xy)*uDynR.zw;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return vec4(0);return textureLod(tDyn,u,0.);}
`;

  // src/base/math.js
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t) => a + (b - a) * t;
  var smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  var ease = (t) => {
    t = clamp(t);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  var damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;
  var wrap = (a) => {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  };
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var norm = (a) => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  var mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  var dirAz = (az, el) => {
    const a = az * DEG, e = el * DEG;
    return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
  };
  function mmul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function view(eye, fwd, up = [0, 1, 0]) {
    const z = mul(norm(fwd), -1), x = norm(cross(up, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
  }
  function persp(fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  }
  function ortho(hx, hy, n, f) {
    return new Float32Array([1 / hx, 0, 0, 0, 0, 1 / hy, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  }
  function inv4(m) {
    const o = new Float32Array(16), a = m, b = [];
    const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a;
    b[0] = a00 * a11 - a01 * a10;
    b[1] = a00 * a12 - a02 * a10;
    b[2] = a00 * a13 - a03 * a10;
    b[3] = a01 * a12 - a02 * a11;
    b[4] = a01 * a13 - a03 * a11;
    b[5] = a02 * a13 - a03 * a12;
    b[6] = a20 * a31 - a21 * a30;
    b[7] = a20 * a32 - a22 * a30;
    b[8] = a20 * a33 - a23 * a30;
    b[9] = a21 * a32 - a22 * a31;
    b[10] = a21 * a33 - a23 * a31;
    b[11] = a22 * a33 - a23 * a32;
    const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    o[0] = (a11 * b[11] - a12 * b[10] + a13 * b[9]) * d;
    o[1] = (a02 * b[10] - a01 * b[11] - a03 * b[9]) * d;
    o[2] = (a31 * b[5] - a32 * b[4] + a33 * b[3]) * d;
    o[3] = (a22 * b[4] - a21 * b[5] - a23 * b[3]) * d;
    o[4] = (a12 * b[8] - a10 * b[11] - a13 * b[7]) * d;
    o[5] = (a00 * b[11] - a02 * b[8] + a03 * b[7]) * d;
    o[6] = (a32 * b[2] - a30 * b[5] - a33 * b[1]) * d;
    o[7] = (a20 * b[5] - a22 * b[2] + a23 * b[1]) * d;
    o[8] = (a10 * b[10] - a11 * b[8] + a13 * b[6]) * d;
    o[9] = (a01 * b[8] - a00 * b[10] - a03 * b[6]) * d;
    o[10] = (a30 * b[4] - a31 * b[2] + a33 * b[0]) * d;
    o[11] = (a21 * b[2] - a20 * b[4] - a23 * b[0]) * d;
    o[12] = (a11 * b[7] - a10 * b[9] - a12 * b[6]) * d;
    o[13] = (a00 * b[9] - a01 * b[7] + a02 * b[6]) * d;
    o[14] = (a31 * b[1] - a30 * b[3] - a32 * b[0]) * d;
    o[15] = (a20 * b[3] - a21 * b[1] + a22 * b[0]) * d;
    return o;
  }
  var xf = (m, p, w = 1) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12] * w, m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13] * w, m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14] * w, m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15] * w];
  function frustum(m) {
    const P = [];
    for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1]]) {
      const a = m[3] + s * m[i], b = m[7] + s * m[4 + i], c = m[11] + s * m[8 + i], d = m[15] + s * m[12 + i], l = Math.hypot(a, b, c);
      P.push(a / l, b / l, c / l, d / l);
    }
    return P;
  }
  function boxIn(P, b, h) {
    for (let i = 0; i < 20; i += 4) if (P[i] * b[0] + P[i + 1] * b[1] + P[i + 2] * b[2] + P[i + 3] < -(Math.abs(P[i]) * h[0] + Math.abs(P[i + 1]) * h[1] + Math.abs(P[i + 2]) * h[2])) return false;
    return true;
  }
  function rng(s) {
    return () => {
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // src/render/world.js
  var LAYER = { 1: 0, 2: 1, 3: 2, 4: 3, 18: 4, 9: 5, 19: 6 };
  var VIN = `layout(location=0) in vec3 aP;layout(location=1) in uint aPid;layout(location=2) in vec2 aN;layout(location=3) in vec2 aM;layout(location=4) in vec2 aUV;layout(location=5) in vec4 aC;layout(location=6) in vec4 aH;
#ifdef NEAR
layout(location=7) in vec4 aL0;layout(location=8) in vec4 aL1;
#endif
uniform vec4 uB;uniform float uUS;uniform vec2 uRail;uniform vec3 uRE[2];uniform vec4 uCL[6];uniform mat4 uM;uniform int uPO;uniform vec3 uWh;uniform highp sampler2D tPid,tSt,tMat;
vec3 rot(vec3 v,vec3 a,float w){float c=cos(w),s=sin(w);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
vec4 s0,s1;int sid;vec3 nrm;vec3 loc;
vec3 place(){vec3 p=uB.xyz+uB.w*aP;vec2 e=aN;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);n=normalize(n);loc=p;
 int id=int(aPid)+uPO;ivec2 q=ivec2((id&255)*4,id>>8);vec4 k=texelFetch(tPid,q,0);sid=int(k.x+.5);ivec2 z=ivec2((sid&127)*2,sid>>7);s0=texelFetch(tSt,z,0);s1=texelFetch(tSt,z+ivec2(1,0),0);
 if(k.y>.5){vec3 pv=texelFetch(tPid,q+ivec2(1,0),0).xyz,ax=texelFetch(tPid,q+ivec2(2,0),0).xyz;if(k.y<1.5){float w=k.z*s0.z;p=pv+rot(p-pv,ax,w);n=rot(n,ax,w);}else if(k.y<2.5){p=pv+rot(p-pv,ax,s0.z);n=rot(n,ax,s0.z);}else if(k.y<3.5)p+=ax*k.z*s0.z;else if(k.y<4.5){float w=-uWh.x/max(k.z,.05);p=pv+rot(p-pv,vec3(1,0,0),w);n=rot(n,vec3(1,0,0),w);}else if(k.y<5.5){float w=-uWh.x/uWh.y+k.z;vec3 c=rot(ax,vec3(1,0,0),w)-ax;p+=c*aH.w;}if(k.y>5.5){float s=aUV.x*uUS,a=smoothstep(uRail.x+26.,uRail.x,s)*smoothstep(uRail.y-60.,uRail.y,s);p.y-=(1.-a)*(1.-a)*7.;if(a<.01)p=s>uRail.x?uRE[0]:uRE[1];}}
 vec4 bx=texelFetch(tPid,q+ivec2(3,0),0);if(s0.y!=0.||s1.w!=0.){p.y+=(p.y-bx.y)*s0.y;p.xz+=(p.xz-bx.xz)*s1.w;}
#ifndef RIGID
 if(k.y<3.5&&aH.w>0.){float ph=dot(p.xz,vec2(.23,.31));float g=sin(uEye.w*1.7+ph)*.6+sin(uEye.w*3.9+ph*2.7+aH.z*6.)*.3+.35;p.xz+=uWind.xy*uWind.z*aH.w*g*.16;p.y-=uWind.z*aH.w*abs(g)*.03;}
#endif
 nrm=n;return p;}`;
  var VMAIN = COMMON + VIN + `
out vec3 vP;out mediump vec3 vN;out mediump vec4 vA;out vec4 vK;out mediump vec3 vL;out mediump vec4 vS;flat out int vM;
#if defined(NEAR)||defined(CAR)
out vec3 vQ;
#endif
void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vP=w.xyz;vN=mat3(uM)*nrm;int c=int(aM.y+.5);vM=c|(sid<<8);vec4 m3=texelFetch(tMat,ivec2(3,c),0);
#if defined(NEAR)||defined(CAR)
 vQ=loc;
#endif
 vA=vec4(aC.rgb*aC.rgb,aM.x/255.);vK.xy=aUV*uUS*m3.xy;float h=mix(aH.x,aH.y,uKeyE.w)*32.-6.;vK.z=smoothstep(h-1.3,h+1.3,uKey.w);vK.w=m3.z;
 float around=s0.w,le=aC.a*aC.a*16.*around;vL=vec3(1.,.503,.146)*(le/(1.+le*uHazeC.w*.32));
#ifdef NEAR
 vec4 a=aL0*aL0,b=aL1*aL1;vL+=vec3(1.,.503,.146)*16.*(dot(a,uLamp[0])+dot(b,uLamp[1]));
#endif
 vL*=eK(.42);
#ifdef CAR
 // 車両の灯（車両ごとに6つまで）と、駅の灯8つ
 for(int i=0;i<6;i++){if(uCL[i].w<.01)continue;vec3 l=uCL[i].xyz-p;float r2=dot(l,l);vL+=vec3(1.,.60,.27)*uCL[i].w*(max(dot(nrm,l)/sqrt(r2)*.75+.25,0.)/(r2+.9));}
 for(int i=0;i<8;i++){float l=uLamp[i>>2][i&3];if(l<=.02)continue;vec3 q=uLampP[i].xyz-w.xyz;float r2=dot(q,q);vL+=vec3(1.,.503,.146)*(l*uLampP[i].w*eK(.42)*.30*max(dot(vN,q)/sqrt(r2)*.8+.2,0.)/(r2+2.5));}vL/=1.+vL.r*uHazeC.w*.9;
#endif
 vL+=s1.rgb;vS=vec4(s0.x,s0.w,aH.z,1.);gl_Position=uVP*w;}`;
  var VFAR = COMMON + SKY + LIGHT + `vec3 hazeCol(vec3 d){return skyLut(normalize(vec3(d.x,max(d.y*.35,.0)+.035,d.z)))+uHazeC.rgb;}` + VIN + `
out mediump vec3 vC;out vec4 vW;out float vT;flat out float vI;
void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vec3 q=w.xyz-uEye.xyz;float t=length(q);vec3 d=q/t,N=normalize(mat3(uM)*nrm);if(dot(N,d)>0.)N=-N;int k=int(aM.y+.5);vec4 m0=texelFetch(tMat,ivec2(0,k),0),m1=texelFetch(tMat,ivec2(1,k),0),m3=texelFetch(tMat,ivec2(3,k),0);
 vec3 alb=aC.rgb*aC.rgb;float ao=aM.x/255.,h=mix(aH.x,aH.y,uKeyE.w)*32.-6.,vis=smoothstep(h-1.3,h+1.3,uKey.w),lit=s0.x;vec3 em=vec3(0);int ek=int(m1.y+.5);if(ek==1){em=vec3(1.,.60,.25)*m1.z*lit*.42;alb*=mix(.6,1.,lit);}else if(ek==3)em=vec3(1.,.80,.50)*m1.z*lit;
 float le=aC.a*aC.a*16.*s0.w;vec3 vL=vec3(1.,.503,.146)*(le/(1.+le*uHazeC.w*.55))*eK(.42)+s1.rgb;float nl=dot(N,uKey.xyz),tr=m1.x;vec3 E=mix(uKeyE.rgb,uKeyHi.rgb,smoothstep(40.,900.,w.y));float ao2=ao*ao*.35+ao*.65;vec3 kd=alb*(1.-m0.w*.7);
 vec3 c=kd*(E*(max(nl,0.)*(1.-tr*.5)+tr*.55*max(-nl,0.)+tr*.18)*vis/PI+ambC(N)*ao2/PI+vL/PI);float fr=pow(1.-sat(-dot(N,d)),5.);c+=ambC(reflect(d,N))/PI*(.04+.5*fr*(1.-m0.z))*ao2*.6;c+=em*eK(.62)*mix(ek==1?vec3(.075,.050,.026)/(1.+m1.z*.22):vec3(.2),vec3(1.),smoothstep(-420.,-150.,w.y))+ringGlow(w.xyz)*(kd+.06)*1.6;
 float f=1.-exp(-t*uDeck.w);vC=mix(c,hazeCol(d),f);vT=t;vI=float(sid);vW=vec4(aUV*uUS*m3.xy,ek==2?m1.z*(1.-f)*eK(.62)*mix(1.,.62,sat(uHazeC.w-.6))*mix(.075,1.,smoothstep(-420.,-150.,w.y)):0.,lit*m1.w);gl_Position=uVP*w;if(ek==1&&m1.z>20.&&w.y<-420.&&fract(aH.z*57.3)>.45)gl_Position=vec4(2.,2.,2.,1.);}`;
  var FFAR = COMMON + `uniform sampler2D tCloudA,tCloudB;` + VEIL.slice(VEIL.indexOf("vec3 veil"), VEIL.indexOf("vec3 hazeCol")) + `
in mediump vec3 vC;in vec4 vW;in float vT;flat in float vI;out vec4 o;
void main(){vec3 col=vC;if(vW.z>0.){vec2 w=vW.xy;vec2 c=floor(w);float h=hash2(c+vI*1.7);float on=smoothstep(h*.92,h*.92+.06,vW.w*1.25);vec2 f=fract(w)-.5;float g=exp(-2.2*(f.x*f.x+(f.y-.2)*(f.y-.2)));col+=vec3(1.,.56,.20)*vW.z*(.40+.95*g)*(.7+.6*hash2(c+9.))*on;}if(uMisc.z>.5)col=veil(col,vT,gl_FragCoord.xy);o=encC(col,gl_FragCoord.xy);}`;
  var FRAG = COMMON + SKY + LIGHT + VEIL + SHADOW + `
in vec3 vP;in mediump vec3 vN;in mediump vec4 vA;in vec4 vK;in mediump vec3 vL;in mediump vec4 vS;flat in int vM;out vec4 o;uniform highp sampler2D tMat;
#if defined(NEAR)||defined(CAR)
in vec3 vQ;
#else
#define vQ vP
#endif
uniform sampler3D tN3;uniform highp sampler2DArray tPat;uniform vec4 uGl;uniform vec2 uPM[7];uniform vec4 uLd,uLs;
vec3 specGGX(vec3 n,vec3 v,vec3 l,float r,vec3 F0){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=sat(dot(n,h)),nl=sat(dot(n,l)),nv=sat(dot(n,v))+.02,vh=sat(dot(v,h));float d=nh*nh*(a2-1.)+1.;float D=a2/(PI*d*d);float k=a*.5;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return (F0+(1.-F0)*pow(1.-vh,5.))*D*G*nl;}
void main(){int mc=vM&255;float vI=float(vM>>8);vec4 m0=texelFetch(tMat,ivec2(0,mc),0),m1=texelFetch(tMat,ivec2(1,mc),0),m2=texelFetch(tMat,ivec2(2,mc),0);vec3 vV=vP-uEye.xyz;vec3 N=normalize(vN);float t=length(vV);vec3 d=vV/t,V=-d;if(!gl_FrontFacing)N=-N;if(dot(N,V)<0.)N=normalize(N-d*(dot(N,d)+.02));vec3 Ng=N;vec3 alb=vA.rgb;float ao=vA.a,rough=m0.z,metal=m0.w;float wear=m1.w;vec3 em=vec3(0);float ck=1.;int pat=int(m0.x+.5);float fp=t*uFwd.w;
#ifndef FAR
 float lay=vK.w;
 if(lay>-.5){vec3 dpx=dFdx(vP),dpy=dFdy(vP);vec2 dux=dFdx(vK.xy),duy=dFdy(vK.xy);vec4 x=texture(tPat,vec3(vK.xy,lay));vec2 pm=uPM[int(lay+.5)];alb*=mix(vec3(1),m2.yzw,x.r)/mix(vec3(1),m2.yzw,pm.x)*(x.g*2./pm.y);vec3 r1=cross(dpy,N),r2=cross(N,dpx);vec3 Tn=r1*dux.x+r2*duy.x,Bn=r1*dux.y+r2*duy.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-20));vec2 k=(x.ba-.5)*2.4*m2.x;N=normalize(N+(Tn*k.x+Bn*k.y)*im);}
 vec4 n3=texture(tN3,vQ*.17);float dirt=n3.r;
 if(pat==6||pat==5){vec3 q=vQ/m0.y;float wp=texture(tN3,q*.055).r*2.-1.;vec4 a=texture(tN3,q*.115+vec3(0,wp*.10,0)),b=texture(tN3,q*.43);float y=q.y*.95+1.4*wp;float f=fract(y),k=hash1(floor(y)+3.),k2=hash1(floor(q.y*4.7+2.3*wp)+70.);vec3 c=mix(vec3(1.10),m2.yzw*1.05,sat(.05+.75*k+.5*(b.r-.5)));c*=(.70+.45*k2*.6+.55*(b.g))*mix(1.,.66,smoothstep(.10,0.,f));float cr=smoothstep(.16,.02,a.b),c2=smoothstep(.14,.02,b.b)*(1.-smoothstep(.2,1.2,fp));c*=(1.-.55*cr)*(1.-.35*c2);c*=1.+.45*(a.a-.5);float ms=smoothstep(.35,.85,Ng.y+(b.r-.5)*1.1)*sat(wear*1.7);vec3 mc=vec3(.105,.150,.040)*(.7+.9*b.g);alb=mix(alb*c,mc,ms*.75);vec3 g=vec3(a.a-.5,(b.r-.5)*.8-.3*smoothstep(.16,0.,f),fract(a.a*7.3)-.5)*.85+(vec3(b.r,b.g,b.a)-.5)*.75;N=normalize(N+g*m2.x*1.7*(1.-.6*ms));ao*=1.-.35*cr;}
 else if(pat==11||pat==20){float g=texture(tN3,vP*.31).g,g2=texture(tN3,vP*.045).r;alb*=mix(vec3(1),m2.yzw,sat(.2+(g-.5)*1.3+(g2-.5)*1.5))*(.72+.56*g2);}
 else if(pat==12){float g=texture(tN3,vP*.09).r,g2=n3.g;alb*=mix(vec3(1),m2.yzw,sat((g-.5)*2.+.2))*(.70+.62*g2);}
 else if(pat==7){vec4 a=texture(tN3,vQ*(.33/m0.y));alb*=mix(vec3(1.05),m2.yzw,sat((a.r-.35)*1.6))*(.86+.28*a.g);N=normalize(N+(a.rgb-.5)*.6*m2.x*vec3(1,1,0)+vec3(0,0,a.a-.5)*.2*m2.x);}
 else if(pat==17){float n=texture(tN3,vQ*(1.4/m0.y)).r;rough=sat(rough*(.65+.75*n));float ru=smoothstep(.60,.78,texture(tN3,vQ*(.55/m0.y)+.3).g)*wear;alb=mix(alb,vec3(.115,.050,.022),ru*.8);metal*=1.-ru;}
 else if(pat==23){vec2 c=mod(vK.xy+8.*m0.y,16.*m0.y)-8.*m0.y;float r=length(c)/m0.y,a=atan(c.x,c.y),aa=fwidth(r)*1.2+.004;float hh=abs(fract(a/(2.*PI)*12.+.5)-.5)/12.*2.*PI*r;float mk=smoothstep(.030+aa,.030-aa,hh)*smoothstep(.76-aa,.76+aa,r)*smoothstep(.92+aa,.92-aa,r);for(int i=0;i<2;i++){float an=i==0?uWind.w:uWind.w*12.,L=i==0?.50:.76,wd=i==0?.055:.038;vec2 q=vec2(sin(an),cos(an));float l=dot(c,q)/m0.y,p=abs(c.x*q.y-c.y*q.x)/m0.y;mk=max(mk,smoothstep(-.10-aa,-.10+aa,l)*smoothstep(L+aa,L-aa,l)*smoothstep(aa,-aa,p-wd*(1.-.5*l/L)));}mk=max(mk,max(smoothstep(.95-aa,.95+aa,r),smoothstep(.07+aa,.07-aa,r)));alb=mix(alb,m2.yzw,mk);ck=1.-mk;}
 else alb*=1.+(dirt-.5)*.30*(wear+.3)*2.;
 if(pat!=6&&pat!=11&&pat!=12)alb*=1.-wear*.35*sat((texture(tN3,vQ*vec3(.5,.10,.5)).g-.42)*2.4);
 alb*=1.+(vS.z-.5)*.08;
#endif
 // 灯・窓・時計: 点いている間だけ自分で光る
 float lit=vS.x;int ek=int(m1.y+.5);
 if(ek==1){em=mix(vec3(1.,.74,.40),vec3(1.,.60,.24),.45)*m1.z*lit;alb*=mix(.6,1.,lit);}
 else if(ek==2){vec2 w=vK.xy;vec2 c=floor(w);float h=hash2(c+vI*1.7);float on=smoothstep(h*.92,h*.92+.06,lit*wear*1.25+.0);vec2 f=fract(w)-.5;float g=exp(-2.2*(f.x*f.x+(f.y-.2)*(f.y-.2)));float cur=smoothstep(.30,.36,abs(f.x+.03*sin(w.y*9.)));vec3 e=vec3(1.,.56,.20)*m1.z*(.40+.95*g)*(.7+.6*hash2(c+9.));e=mix(e,e*vec3(1.,.6,.4)*.7,cur);em=e*on;rough=.09;metal=0.;}
 else if(ek==3)em=vec3(1.,.80,.50)*m1.z*lit*ck;
 em*=eK(.62);
 float nl=dot(N,uKey.xyz);float vis=vK.z;
#if defined(NEAR)||defined(CAR)
 if(vis>0.&&nl>-.3)vis*=shadowAt(vP,Ng,gl_FragCoord.xy);
#endif
 vec3 E=mix(uKeyE.rgb,uKeyHi.rgb,smoothstep(40.,900.,vP.y));float tr=m1.x;float dif=max(nl,0.)*(1.-tr*.5)+tr*.55*max(-nl,0.)+tr*.18;
 vec3 vl=vL;
#if defined(NEAR)||defined(CAR)
 // 姫の足もとの影: 接地のにじみと、いちばん強い灯から伸びる柔らかい影
 if(uLd.w>.01&&Ng.y>.5){vec3 q=vP-uLd.xyz;float h=smoothstep(.34,.06,abs(q.y));if(h>0.&&dot(q.xz,q.xz)<6.){float b=exp(-dot(q.xz,q.xz)/.11),a=clamp(dot(q.xz,uLs.xy)/uLs.w,0.,1.);vec2 z=q.xz-uLs.xy*a*uLs.w;float w=mix(.24,.46,a),sm=exp(-dot(z,z)/(w*w))*(1.-a*.85)*uLs.z;ao*=1.-.62*b*h;vl*=1.-max(.60*b,sm)*h;}}
#endif
 vec3 F0=mix(vec3(rough<.08&&Ng.y>.95?.26:.04),alb,metal);vec3 kd=alb*(1.-metal);float ao2=ao*ao*.35+ao*.65;
 vec3 c=kd*(E*(dif*vis/PI)+ambC(N)*ao2/PI+vl/PI);
 c+=specGGX(N,V,uKey.xyz,max(rough,.09),F0)*E*vis;
 vec3 R=reflect(d,N);float fr=pow(1.-sat(dot(N,V)),5.);vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*fr;vec3 env=R.y>-.05?skyBase(normalize(vec3(R.x,max(R.y,.0)+.02+rough*.3,R.z))):uDeck.rgb;env=mix(env,ambC(R)/PI,sat(rough*1.4));c+=env*Fr*mix(1.,.25,rough*(1.-metal))*ao2;c+=vl*Fr*.12*(1.-rough);
 c+=em+ringGlow(vP)*(kd+.06)*1.6;
 c=aerial(c,t,d);
#ifdef GLASS
 float al=sat(uGl.x+fr*.8+max(max(em.r,em.g),em.b)*.2);if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);vec4 q=encC(c,gl_FragCoord.xy);o=vec4(q.rgb,al);
#else
 if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);if(uMisc.w>.5)c=uMisc.w<1.5?vec3(vK.z,vK.z,vK.z):uMisc.w<2.5?alb:uMisc.w<3.5?vec3(ao):uMisc.w<4.5?N*.5+.5:vec3(vis);o=encC(c,gl_FragCoord.xy);
#endif
}`;
  var World = class {
    constructor(meta) {
      this.m = meta;
      this.nS = meta.st.length;
      this.chunks = meta.chunks.map((c, i) => ({ ...c, i, vao: null, r: Math.hypot(...c.h) }));
      this.byFile = meta.files.length / 2;
      this.ident = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      this.loaded = 0;
      this.cars = [];
      this.rail = [-1e4, -1e4];
      this.deckLight = 0;
    }
    init(pat) {
      this.pm = new Float32Array(pat.mean.flat());
      const M = new Float32Array(256 * 16);
      this.m.mats.forEach((q, k) => {
        const [p, sc, ro, me, tr, ek, es, we, bp, sh2, r, g, b] = q, l = LAYER[p] ?? -1, T2 = l >= 0 ? TILE[l] : [1, 1], w = ek === 2 ? [1, 1 / 1.3] : l >= 0 ? [1 / (sc * T2[0]), 1 / (sc * T2[1])] : [1, 1];
        void sh2;
        M.set([p, sc, ro, me, tr, ek, es, we, l >= 0 ? bp * 1.4 : bp, r, g, b, w[0], w[1], l >= 0 ? l : -1, 0], k * 16);
      });
      this.tMat = tex2D({ w: 4, h: 256, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: M, min: gl.NEAREST, mag: gl.NEAREST });
      const P = this.m.pids, ST = this.m.st, rows = Math.ceil((P.length + this.m.train.coachStride * 6) / 256) + 1, D2 = this.pidData = new Float32Array(1024 * rows * 4);
      const put = (id, p, sid) => {
        const o = ((id >> 8) * 1024 + (id & 255) * 4) * 4, s = ST[sid];
        D2.set([sid, p[1], p[8], 0, p[2], p[3], p[4], 0, p[5], p[6], p[7], 0], o);
        D2.set([(s.lo[0] + s.hi[0]) / 2, s.lo[1], (s.lo[2] + s.hi[2]) / 2, s.hi[1] - s.lo[1]], o + 12);
      };
      P.forEach((p, i) => {
        put(i, p, p[0]);
        if (ST[p[0]].id === "light_rail") D2[((i >> 8) * 1024 + (i & 255) * 4) * 4 + 1] = 6;
      });
      this.putPid = put;
      this.pidRows = rows;
      this.tPid = tex2D({ w: 1024, h: rows, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: D2, min: gl.NEAREST, mag: gl.NEAREST });
      const sr = this.sr = Math.ceil((this.nS + 16) / 128);
      this.S = new Float32Array(256 * sr * 4);
      this.tSt = tex2D({ w: 256, h: sr, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: this.S, min: gl.NEAREST, mag: gl.NEAREST });
    }
    syncPid() {
      gl.bindTexture(gl.TEXTURE_2D, this.tPid.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, this.pidRows, gl.RGBA, gl.FLOAT, this.pidData);
    }
    programs() {
      const D2 = (...d) => d.map((x) => `#define ${x}
`).join("");
      this.p0 = new Program("近景", D2("NEAR") + VMAIN, D2("NEAR") + FRAG);
      this.p1 = new Program("中景", VMAIN, FRAG);
      this.p2 = new Program("遠景", D2("RIGID") + VFAR, FFAR);
      this.pc = new Program("車両", D2("CAR") + VMAIN, D2("CAR") + FRAG);
      this.pg = new Program("硝子", VMAIN, D2("GLASS") + FRAG);
      this.ps = new Program("影", COMMON + VIN + "uniform mat4 uSM;void main(){vec3 p=place();gl_Position=uSM*(uM*vec4(p,1));}", "out vec4 o;void main(){o=vec4(1);}");
      this.pi = new Program("番号", COMMON + VIN + "uniform mat4 uSM;flat out int vS;out float vT;void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vS=sid;vT=length(w.xyz-uEye.xyz);gl_Position=uSM*w;}", "flat in int vS;in float vT;out vec4 o;void main(){int s=vS+1;float d=clamp(log2(1.+vT)/16.,0.,1.);int q=int(d*65535.);o=vec4(float(s&255),float(s>>8),float(q&255),float(q>>8))/255.;}");
    }
    // サーバから来た塊を GPU へ（1コマに少しずつ）
    upload(c, d) {
      const S = c.g === 0 ? 32 : 24, v = gl.createVertexArray(), b = buffer(d.vb), U = gl.UNSIGNED_BYTE;
      gl.bindVertexArray(v);
      attrs(b, S, [[0, 3, gl.SHORT, true, 0], [1, 1, gl.UNSIGNED_SHORT, false, 6, true], [2, 2, gl.BYTE, true, 8], [3, 2, U, false, 10], [4, 2, gl.SHORT, true, 12], [5, 4, U, true, 16], [6, 4, U, true, 20], ...c.g === 0 ? [[7, 4, U, true, 24], [8, 4, U, true, 28]] : []]);
      const ib = buffer(d.ib, gl.ELEMENT_ARRAY_BUFFER);
      void ib;
      gl.bindVertexArray(null);
      c.vao = v;
      c.birth = -1;
      this.loaded++;
      const P = d.vb.buffer ? new Uint16Array(d.vb.buffer, d.vb.byteOffset, d.vb.byteLength >> 1) : new Uint16Array(d.vb), K = c.pn = /* @__PURE__ */ new Map();
      let q = -1, m = 0;
      for (let i = 3; i < P.length; i += S >> 1) {
        if (P[i] !== q) {
          if (m) K.set(q, (K.get(q) || 0) + m);
          q = P[i];
          m = 0;
        }
        m++;
      }
      if (m) K.set(q, (K.get(q) || 0) + m);
      if (c.g !== 3) for (const k of K.keys()) {
        const p = this.m.pids[k];
        if (p && p[1] === 3) {
          for (let a = 0; a < 3; a++) c.h[a] += Math.abs(p[5 + a] * p[8]) * 0.55;
          c.r = Math.hypot(...c.h);
          c.mv = true;
        }
      }
    }
    syncState() {
      gl.bindTexture(gl.TEXTURE_2D, this.tSt.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, this.sr, gl.RGBA, gl.FLOAT, this.S);
    }
    // cars: [{k:形の番号, m:行列, po:部品番号のずれ, s:走った距離}]
    cull(fr, eye, near, px = 0) {
      this.fr = fr;
      this.px = px;
      const L = this.vis || (this.vis = [[], [], [], [], []]);
      L.forEach((x) => x.length = 0);
      for (const c of this.chunks) {
        if (!c.vao || c.g === 3) continue;
        if (!boxIn(fr, c.b, c.h)) continue;
        c.d = Math.hypot(c.b[0] - eye[0], c.b[1] - eye[1], c.b[2] - eye[2]) - c.r;
        (c.t ? L[3] : c.g === 1 && !c.mv && c.d > 420 ? L[2] : L[c.g]).push(c);
      }
      for (const l of L) l.sort((a, b) => a.d - b.d);
      void near;
      return L;
    }
    // 距離に応じて、画素より小さい三角形の段を省いた個数（塊は大きい三角形から順に並んでいる）
    ni(c) {
      const q = c.q;
      if (!q || !(this.px > 0) || !(c.d > 0)) return c.ni;
      const z = c.d * this.px;
      for (let k = 0; k < 8; k += 2) if (q[k + 1] < z) return q[k];
      return c.ni;
    }
    one(u, c, extra) {
      gl.uniform4f(u.uB, c.b[0], c.b[1], c.b[2], c.s);
      gl.uniform1f(u.uUS, c.u);
      gl.bindVertexArray(c.vao);
      const n = extra === 1 ? c.ni : this.ni(c);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
      this.tris += n / 3;
      this.calls++;
    }
    static(u) {
      if (u.uPM) gl.uniform2fv(u.uPM, this.pm);
      gl.uniformMatrix4fv(u.uM, false, this.ident);
      gl.uniform1i(u.uPO, 0);
      if (u.uRail) {
        gl.uniform2f(u.uRail, this.rail[0], this.rail[1]);
        if (u.uRE) gl.uniform3fv(u.uRE, this.railE || (this.railE = new Float32Array([0, -9e4, 0, 0, -9e4, 0])));
      }
      if (u.uWh) gl.uniform3f(u.uWh, 0, 1, 0);
      if (u.uLd && this.ladyP) {
        gl.uniform4fv(u.uLd, this.ladyP);
        gl.uniform4fv(u.uLs, this.ladyS);
      }
    }
    carIn(r) {
      return !this.fr || boxIn(this.fr, [r.m[12], r.m[13] + 1.8, r.m[14]], [9, 5, 9]);
    }
    // 車両の中の灯（局所座標と強さ）: 機関車は火室と前照灯、展望車は灯6つ、客車は天井灯
    carL(k) {
      const o = this.cl || (this.cl = new Float32Array(24)), e = this.deckLight;
      o.fill(0);
      const L = k === 0 ? [[0, 1.7, -2.4, 0.9], [0, 2.9, -3.6, 0.5], [0, 3, 6.3, 0.5], [-2.1, 1.2, 1.5, 0.22], [2.1, 1.2, 1.5, 0.22]] : k === 1 ? [[0, 3.6, 3.4, 0.5]] : k === 2 ? [[0, 3.62, 7.38, 1], [0, 3.62, -7.38, 1], [-1.37, 3, 2.9, 1], [1.37, 3, 2.9, 1], [-1.37, 3, -2.9, 1], [1.37, 3, -2.9, 1]] : [[0, 3, -6.6, 0.8], [0, 3, -4, 0.8], [0, 3, -1.3, 0.8], [0, 3, 1.3, 0.8], [0, 3, 4, 0.8], [0, 3, 6.6, 0.8]];
      L.forEach((l, i) => {
        o.set(l, i * 4);
        o[i * 4 + 3] *= e;
      });
      return o;
    }
    car(u, r, t, f) {
      gl.uniformMatrix4fv(u.uM, false, r.m);
      gl.uniform1i(u.uPO, r.po);
      if (u.uCL) gl.uniform4fv(u.uCL, this.carL(r.k));
      if (u.uWh) gl.uniform3f(u.uWh, r.s, r.rw || 0.8, 0);
      for (const c of this.chunks) if (c.g === 3 && c.c === r.k && c.t === t && c.vao && (!f || f(c))) this.one(u, c);
    }
    opaque(tex) {
      this.tris = this.calls = 0;
      const T2 = { ...tex, tPid: this.tPid, tSt: this.tSt, tMat: this.tMat };
      this.T = T2;
      [this.p0, this.p1, this.p2].forEach((p, k) => {
        const u = p.use(T2);
        this.static(u);
        const t0 = this.tris;
        for (const c of this.vis[k]) this.one(u, c);
        (this.gt = this.gt || [])[k] = this.tris - t0;
      });
      if (this.cars.some((r) => r.show)) {
        const u = this.pc.use(T2);
        this.static(u);
        for (const r of this.cars) if (r.show && this.carIn(r)) this.car(u, r, 0);
      }
    }
    glass() {
      const u = this.pg.use(this.T);
      this.static(u);
      gl.uniform4f(u.uGl, 0.3, 0, 0, 0);
      for (const c of this.vis[3]) this.one(u, c);
      for (const r of this.cars) if (r.show && this.carIn(r)) this.car(u, r, 1);
    }
    shadow(M, c, R) {
      const u = this.ps.use({ tPid: this.tPid, tSt: this.tSt, tMat: this.tMat });
      gl.uniformMatrix4fv(u.uSM, false, M);
      this.static(u);
      for (const q of this.chunks) {
        if (!q.vao || q.g > 1 || q.t) continue;
        if (Math.hypot(q.b[0] - c[0], q.b[2] - c[2]) - q.r > R * 1.25) continue;
        if (q.g === 1 && q.r > 60) continue;
        this.one(u, q, 1);
      }
      for (const r of this.cars) if (r.show && Math.hypot(r.m[12] - c[0], r.m[14] - c[2]) < R + 12) this.car(u, r, 0);
    }
    // 指の下の構造物: 数画素だけを番号で描いて読む
    pick(PM, fr) {
      if (!this.pk) {
        this.pk = tex2D({ w: 5, h: 5, min: gl.NEAREST, mag: gl.NEAREST });
        this.pkd = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.pkd);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 5, 5);
        this.pkf = fbo([this.pk]);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.pkd);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.pkf);
      gl.viewport(0, 0, 5, 5);
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      const u = this.pi.use({ tPid: this.tPid, tSt: this.tSt, tMat: this.tMat });
      gl.uniformMatrix4fv(u.uSM, false, PM);
      this.static(u);
      for (const c2 of this.chunks) if (c2.vao && c2.g !== 3 && boxIn(fr, c2.b, c2.h)) this.one(u, c2, 1);
      for (const r of this.cars) if (r.show) {
        this.car(u, r, 0);
        this.car(u, r, 1);
      }
      if (this.land) this.land.pick(PM, fr);
      const px = new Uint8Array(100);
      gl.readPixels(0, 0, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const at = (i) => ({ sid: px[i * 4] + px[i * 4 + 1] * 256 - 1, t: Math.pow(2, (px[i * 4 + 2] + px[i * 4 + 3] * 256) / 65535 * 16) - 1 });
      const c = at(12);
      if (c.sid >= 0) return c;
      let best = null;
      for (let i = 0; i < 25; i++) {
        const q = at(i);
        if (q.sid >= 0 && (!best || q.t < best.t)) best = q;
      }
      return best;
    }
  };

  // src/render/clouds.js
  var VOL = [[96, 26, 112], [80, 22, 80], [80, 22, 80]];
  var Clouds = class {
    constructor(meta) {
      this.meta = meta;
      this.ready = false;
      this.w = 0;
      this.frame = 0;
      this.sl = [0, 0, 0];
      this.lit = null;
    }
    start(data, bil) {
      const g = this.meta.grids, U = {};
      this.T = {};
      g.forEach((c, k) => {
        const n = c.n;
        this.T["tC" + k] = c.b16 ? tex3D({ w: n[0], h: n[1], d: n[2], i: gl.R16F, f: gl.RED, y: gl.HALF_FLOAT, data: data[k] }) : tex3D({ w: n[0], h: n[1], d: n[2], i: gl.R8, f: gl.RED, y: gl.UNSIGNED_BYTE, data: data[k] });
        U[`uC${k}a`] = [c.lo[0] - c.ce[0] / 2, c.lo[1] - c.ce[1] / 2, c.lo[2] - c.ce[2] / 2, c.q];
        U[`uC${k}b`] = [1 / (n[0] * c.ce[0]), 1 / (n[1] * c.ce[1]), 1 / (n[2] * c.ce[2]), 0];
      });
      this.U = U;
      const N2 = this.meta.bil;
      this.T.tBil = tex3D({ w: N2, h: N2, d: N2, i: gl.R8, f: gl.RED, y: gl.UNSIGNED_BYTE, data: bil, wrap: gl.REPEAT, mips: true });
      this.vol = VOL.map((v) => tex3D({ w: v[0], h: v[1], d: v[2], i: gl.RGBA8, f: gl.RGBA, y: gl.UNSIGNED_BYTE }));
      this.vf = gl.createFramebuffer();
      this.vol.forEach((v, k) => {
        this.T["tV" + k] = v;
      });
      const R = this.dynR = [-820, -1230, 1440, 1700];
      this.dyn = target(256, 304, 1, HALF());
      this.T.tDyn = this.dyn.tex[0];
      this.U.uDynR = [R[0], R[1], 1 / R[2], 1 / R[3]];
      this.dq = new Float32Array(160 * 12);
      this.db = buffer(this.dq.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
      this.dv = gl.createVertexArray();
      gl.bindVertexArray(this.dv);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.db);
      for (let k = 0; k < 3; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16);
        gl.vertexAttribDivisor(k, 1);
      }
      gl.bindVertexArray(null);
      this.nd = 0;
      this.ready = true;
      this.warm = true;
    }
    programs() {
      this.pV = new Program("雲の光", FSQ, COMMON + FIELD + `in vec2 vU;out vec4 o;uniform vec3 uLo,uSz;uniform float uZ,uCe;void main(){vec3 p=uLo+vec3(vU,uZ)*uSz;float r;float od=0.,s=uCe*.25,pr=0.;vec3 L=uKey.xyz;float L1=1./max(.16,L.y);
      for(int i=0;i<14;i++){float d=fld(p+L*s,r);float ds=s-pr;pr=s;od+=ds*.055*smoothstep(-.35*uCe,.6*uCe,d);s=s*1.32+uCe*.22;}
      float ms=.60*exp(-od*1.1)+.29*exp(-od*.30)+.11*exp(-od*.07);
      float up=0.;for(int i=0;i<6;i++){float a=float(i)*2.399+.4,h=uCe*(.8+float(i)*.9);vec3 q=p+vec3(cos(a)*h*.75,h,sin(a)*h*.75);up+=1.-smoothstep(-.6*h,.45*h,fld(q,r));}up/=6.;
      float d0=fld(p,r);o=vec4(ms,up,sat(.5-d0/(uCe*8.)),1);}`);
      this.pD = new Program("動く地図", `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;uniform vec4 uR;out vec2 q;out vec4 vb,vc;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;vb=b;vc=c;vec2 d=vec2(cos(a.w),sin(a.w));vec2 l=k*vec2(a.z*max(c.y,1.),a.z);vec2 p=a.xy+d*l.x+vec2(-d.y,d.x)*l.y;gl_Position=vec4(((p-uR.xy)*uR.zw)*2.-1.,0,1);}`, `in vec2 q;in vec4 vb,vc;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float g=exp(-r*r*4.5)*(1.-r*r);if(vc.x>.5){float w=vc.z;float d=(r-vc.w)/w;o=vec4(vb.rgb*exp(-d*d),vb.a*exp(-d*d)*sin(d*2.2+1.57));o*=smoothstep(1.,.85,r);}else o=vec4(vb.rgb*g,vb.a*g);}`);
      this.pC = new Program("雲", FSQ, COMMON + SKY + LIGHT + FIELD + `in vec2 vU;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler3D tV0,tV1,tV2;uniform vec4 uQ;uniform float uRel;uniform vec2 uJit;uniform float uBox[6];
    vec3 rA(vec3 p){return vec3(p.x*.8+p.z*.6,p.y,-p.x*.6+p.z*.8);}vec3 rB(vec3 p){return vec3(p.x*.36+p.y*.48-p.z*.8,-p.x*.8+p.y*.6,p.x*.48+p.y*.64+p.z*.6);}vec3 rC(vec3 p){return vec3(p.x*.6-p.y*.8,p.x*.64+p.y*.48-p.z*.6,p.x*.48+p.y*.36+p.z*.8);}
    vec4 light(vec3 p){vec3 a=(p-uC0a.xyz)*uC0b.xyz;vec3 e=min(a,1.-a);float k=sat(min(min(e.x,e.z)*12.,e.y*9.));vec4 v;if(k>=1.)return texture(tV0,a);vec3 b=(p-uC1a.xyz)*uC1b.xyz;vec3 g=min(b,1.-b);float q=sat(min(g.x,g.z)*12.);v=q>0.?texture(tV1,b):vec4(0);if(q<1.)v=mix(texture(tV2,(p-uC2a.xyz)*uC2b.xyz),v,q);return k>0.?mix(v,texture(tV0,a),k):v;}
    float det(vec3 p,float fp,vec3 w){float d=0.;float k=1.-smoothstep(2.6,6.,fp);if(k>0.)d+=k*8.6*(textureLod(tBil,rA(rC(p+w))/47.,0.).r-.5);k=1.-smoothstep(.7,1.9,fp);if(k>0.)d+=k*4.2*(textureLod(tBil,rB(p+w*1.6)/12.1,0.).r-.5);return d;}
    float big(vec3 p,float fp,float w){return w*(24.*(textureLod(tBil,rA(rB(p))/283.,0.).r-.5)*(1.-smoothstep(16.,34.,fp))+17.*(textureLod(tBil,rC(p)/168.,0.).r-.5)*(1.-smoothstep(8.,20.,fp)));}
    void main(){vec2 px=gl_FragCoord.xy;vec2 s=(vU+uJit)*2.-1.;vec3 d=normalize(uFwd.xyz+uRight.xyz*s.x*uRight.w+uUp.xyz*s.y*uUp.w);vec3 o=uEye.xyz;float jt=fract(ign(px)+uQ.z);
     float top=640.,bot=-215.;float t=0.,tE=26000.;if(o.y>top){if(d.y>=0.){oA=vec4(0,0,0,1);oB=vec4(0);return;}t=(top-o.y)/d.y;}else if(d.y>0.)tE=min(tE,(top-o.y)/d.y);if(d.y<0.)tE=min(tE,(bot-o.y)/d.y);
     vec3 lo=uC2a.xyz,hi=uC2a.xyz+1./uC2b.xyz;vec3 i0=(lo-o)/d,i1=(hi-o)/d;vec3 mx=max(i0,i1);float tb=min(mx.x,mx.z);bool outB=tE>tb;tE=min(tE,tb);
     float cs=dot(d,uKey.xyz);float g=.80,h1=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5),g2=.22,h2=(1.-g2*g2)/pow(1.+g2*g2+2.*g2*cs,1.5);float ph=(.10*h1+.72*h2+.32)/(4.*PI)*PI;
     vec3 L=vec3(0);float T=1.,t0=-1.,kS=0.,wS=0.,tS=0.;float fpA=uFwd.w*uQ.w;vec3 wnd=vec3(uWind.xy*uEye.w*.35,0.).xzy;t+=jt*1.5;int inc=0;float r;
     int N=int(uQ.x);for(int i=0;i<N;i++){if(t>tE||T<.015)break;vec3 p=o+d*t;float D=fld(p,r);vec4 dy=vec4(0);if(r<.99){dy=dyn(p);D+=dy.a*smoothstep(-70.,-6.,p.y)*smoothstep(75.,10.,p.y);}
      float fp=t*fpA,w1=r;float mr=mix(6.4,1.2,smoothstep(1.,5.,fp))+w1*mix(16.,2.,smoothstep(8.,30.,fp));if(D<-mr){t+=max((-D-mr*.75)*uQ.y,(.5+t*.014)*(.7+.6*jt));continue;}
      if(w1>.01)D+=big(p,fp,w1);D+=det(p,fp,wnd);float soft=1.1+t*.0035;if(D<-soft){t+=max((-D-soft*.5)*.6,(.35+t*.0045)*(.6+.8*jt));continue;}
      float dens=.20*smoothstep(-soft,soft*1.4,D);float ds=min(max(1.0,t*.0052)*(1.+float(inc)*.42),60.);inc++;
      if(dens>.001){vec4 V=light(p+uKey.xyz*2.);float h=3.4+t*.007;vec3 p2=p+uKey.xyz*h;float D2=fld(p2,r)+det(p2,fp,wnd);if(w1>.01)D2+=big(p2,fp,w1);float sl=sat(.62+(D-D2)/h*.55);float cr=sat(.5+.5*(1.-smoothstep(0.,16.+t*.01,D)));vec3 pd=p+wnd;float rl=.52*(textureLod(tBil,rC(p)/168.,0.).r-.5)+.74*(textureLod(tBil,rA(rC(pd))/47.,0.).r-.5)*(1.-smoothstep(4.,9.,fp));if(fp<1.6)rl+=.74*(textureLod(tBil,rB(p+wnd*1.6)/12.1,0.).r-.5)*(1.-smoothstep(.8,1.6,fp));rl=exp(clamp(rl*1.55,-1.,1.)*uRel);
       float dir=V.r*V.r*1.25*mix(.25,1.30,sl)*mix(.7,1.,cr)*rl;float ao=mix(.30,1.,V.g)*mix(.62,1.05,cr)*rl;vec3 amb=mix(uAmb[3].rgb*.34,uAmb[2].rgb*.62,.35+.65*V.g)+ambC(vec3(-d.x,0.,-d.z)/max(length(d.xz),.001))*.16;
       vec3 S=uKeyE.rgb*dir*ph*(1.+.9*exp(-D*.35)*sat(cs))/PI*1.55+amb*ao/PI*1.9+dy.rgb*exp(-max(D,0.)*.10);
       float a=1.-exp(-dens*ds);L+=T*S*a;if(t0<0.)t0=t;wS+=T*a;tS+=T*a*(t-t0);T*=1.-a;}
      t+=ds;}
     if(T>.02&&(outB||t<tE)&&d.y<.004){float th=o.y>-60.?(-60.-o.y)/min(d.y,-1e-4):6e4;th=clamp(max(th,t),t,6e4);float f=smoothstep(.004,-.004,d.y);vec3 S=uDeck.rgb*1.05;L+=T*S*f;if(t0<0.)t0=min(th,60000.);T*=1.-f;}
     if(T<.02)T=0.;
     if(t0<0.){oA=vec4(0,0,0,1);oB=vec4(0);return;}
     float mean=wS>0.?tS/wS:5.;float k=1./max(mean,.6+t0*.002);vec3 hz=skyLut(normalize(vec3(d.x,max(d.y*.35,0.)+.035,d.z)))+uHazeC.rgb;float fa=1.-exp(-t0*uDeck.w);L=mix(L,hz*(1.-T),fa);oA=vec4(L,T);oB=vec4(vec2(t0,k)*(1.-T),0,1);}`);
      this.pT = new Program("雲のならし", FSQ, COMMON + `in vec2 vU;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;uniform sampler2D tA,tB,tHA,tHB;uniform mat4 uPrev;uniform vec3 uPE;uniform float uK;uniform vec2 uJit;void main(){vec2 u=vU-uJit;vec4 a=textureLod(tA,u,0.),b=textureLod(tB,u,0.);vec2 px=1./vec2(textureSize(tA,0));vec4 mn=a,mx=a,m1=a;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;vec4 c=textureLod(tA,u+vec2(x,y)*px,0.);mn=min(mn,c);mx=max(mx,c);m1+=c;}m1/=9.;mn=mix(m1,mn,1.1);mx=mix(m1,mx,1.1);
     vec2 s=vU*2.-1.;vec3 d=normalize(uFwd.xyz+uRight.xyz*s.x*uRight.w+uUp.xyz*s.y*uUp.w);float cv=1.-a.a,t=cv>.01?min(b.x/cv,30000.):30000.;vec4 q=uPrev*vec4(uEye.xyz+d*t,1);vec2 h=q.xy/q.w*.5+.5;float k=uK;if(q.w<=0.||any(lessThan(h,vec2(0)))||any(greaterThan(h,vec2(1))))k=0.;vec4 ha=textureLod(tHA,h,0.),hb=textureLod(tHB,h,0.);ha=clamp(ha,mn,mx);oA=mix(a,ha,k);float hc=1.-ha.a,rel=hc>.01&&cv>.01?abs(hb.x/hc-t)/t:1.;float kk=rel<.25?k:0.;oB=vec4(mix(b.xy,hb.xy,k),0,1);if(kk<=0.&&cv>.05)oB.xy=b.xy/cv*(1.-oA.a);}`);
    }
    resize(w, h) {
      if (w === this.w && h === this.h) return;
      this.free();
      this.w = w;
      this.h = h;
      this.cur = target(w, h, 2, { ...HALF(), min: gl.LINEAR });
      this.his = [target(w, h, 2, HALF()), target(w, h, 2, HALF())];
      this.hist = 0;
    }
    free() {
      if (this.cur) {
        this.cur.free();
        this.his.forEach((x) => x.free());
        this.cur = null;
      }
      this.w = 0;
    }
    setU(u) {
      for (const k in this.U) if (u[k]) gl.uniform4fv(u[k], this.U[k]);
    }
    // 雲の上の光・波紋・航跡。[x,z,半径,向き, r,g,b,盛り上がり, 種類(0ぼかし 1輪),伸び,輪の幅,輪の位置]
    push(...a) {
      if (this.nd < 160) this.dq.set(a, this.nd++ * 12);
    }
    drawDyn() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.dyn.f);
      gl.viewport(0, 0, this.dyn.w, this.dyn.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (this.nd) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.db);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dq.subarray(0, this.nd * 12));
        const u = this.pD.use();
        gl.uniform4fv(u.uR, this.U.uDynR);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(this.dv);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nd);
        gl.disable(gl.BLEND);
      }
      this.nd = 0;
    }
    // 光の格子を数層ずつ。急に時刻が動いたときや最初は全部
    drawVol(budget) {
      const u = this.pV.use(this.T);
      this.setU(u);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.vf);
      const full = this.warm;
      this.warm = false;
      VOL.forEach((v, k) => {
        const n = full ? v[2] : [budget, Math.max(1, budget >> 1), 1][k], A = this.U[`uC${k}a`], B = this.U[`uC${k}b`];
        gl.viewport(0, 0, v[0], v[1]);
        gl.uniform3f(u.uLo, A[0], A[1], A[2]);
        gl.uniform3f(u.uSz, 1 / B[0], 1 / B[1], 1 / B[2]);
        gl.uniform1f(u.uCe, 1 / B[0] / v[0]);
        for (let i = 0; i < n; i++) {
          const z = this.sl[k];
          this.sl[k] = (z + 3) % v[2];
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.vol[k].t, 0, full ? i : z);
          gl.uniform1f(u.uZ, ((full ? i : z) + 0.5) / v[2]);
          fullscreen();
        }
      });
    }
    draw(E2, q) {
      if (!this.cur) return;
      this.drawDyn();
      this.drawVol(q.vol);
      this.frame++;
      const f = this.frame % 8, J = [[0.5, 0.33], [0.25, 0.66], [0.75, 0.11], [0.125, 0.44], [0.625, 0.77], [0.375, 0.22], [0.875, 0.55], [0.0625, 0.88]][f], jx = (J[0] - 0.5) / this.w, jy = (J[1] - 0.5) / this.h;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.cur.f);
      gl.viewport(0, 0, this.w, this.h);
      let u = this.pC.use({ ...this.T, ...E2.tex });
      this.setU(u);
      gl.uniform4f(u.uQ, q.steps, q.relax, f * 0.618, E2.resH / this.h);
      gl.uniform2f(u.uJit, jx, jy);
      gl.uniform1f(u.uRel, this.rel ?? 1.7);
      fullscreen();
      const a = this.his[this.hist], b = this.his[1 - this.hist];
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      u = this.pT.use({ tA: this.cur.tex[0], tB: this.cur.tex[1], tHA: a.tex[0], tHB: a.tex[1] });
      gl.uniformMatrix4fv(u.uPrev, false, E2.prevVP);
      gl.uniform1f(u.uK, E2.cut ? 0 : q.keep);
      gl.uniform2f(u.uJit, jx, jy);
      fullscreen();
      this.hist = 1 - this.hist;
      this.out = b;
    }
  };

  // src/render/terrain.js
  var Terrain = class {
    constructor(meta) {
      this.m = meta;
      this.ch = [];
    }
    add(list) {
      this.m.chunks.forEach((c, i) => {
        const d = list[i], v = gl.createVertexArray(), b = buffer(d.vb), U = gl.UNSIGNED_BYTE;
        gl.bindVertexArray(v);
        attrs(b, 20, [[0, 3, gl.SHORT, true, 0], [1, 3, gl.BYTE, true, 8], [2, 1, U, true, 11], [3, 4, U, true, 12], [4, 2, U, true, 16]]);
        buffer(d.ib, gl.ELEMENT_ARRAY_BUFFER);
        gl.bindVertexArray(null);
        this.ch.push({ ...c, vao: v });
      });
    }
    programs() {
      this.p = new Program(
        "峰",
        COMMON + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aO;layout(location=3) in vec4 aC;layout(location=4) in vec2 aH;uniform vec4 uB;out vec3 vP,vN,vC;out vec4 vA;void main(){vec3 p=uB.xyz+aP*uB.w;vP=p;vN=aN;vC=aC.rgb*aC.rgb;float h=mix(aH.x,aH.y,uKeyE.w)*32.-6.;vA=vec4(aO,aC.a,h,0);gl_Position=uVP*vec4(p,1);}`,
        COMMON + SKY + LIGHT + VEIL + `in vec3 vP,vN,vC;in vec4 vA;out vec4 o;uniform sampler2D tPA,tPN,tGr;uniform sampler3D tN3;uniform vec3 uC0;uniform vec2 uEl;uniform vec3 uG;void main(){vec3 N=normalize(vN),alb=vC;vec3 q=vP-uC0;float l=length(q);vec3 dq=q/l;float az=atan(dq.x,-dq.z)/(2.*PI),el=asin(dq.y)*180./PI;vec2 uv=vec2(az,(uEl.y-el)/(uEl.y-uEl.x));vec2 gx=dFdx(uv),gy=dFdy(uv);if(abs(gx.x)>.5)gx.x-=sign(gx.x);if(abs(gy.x)>.5)gy.x-=sign(gy.x);float k=smoothstep(.45,.95,vA.y);
     float gn=smoothstep(-560.,-700.,vP.y);if(k>0.){vec3 a=textureGrad(tPA,uv,gx,gy).rgb;vec3 n=textureGrad(tPN,uv,gx,gy).xzy*2.-1.;a*=a;alb=mix(alb,a,k);N=normalize(mix(N,normalize(n),k));}
     vec2 g=(vP.xz-uG.xy)/uG.z;if(gn>0.&&all(greaterThan(g,vec2(0)))&&all(lessThan(g,vec2(1)))){vec3 a=texture(tGr,g).rgb;alb=mix(alb,a*a,gn);}
     vec3 d=normalize(vP-uEye.xyz);float t=length(vP-uEye.xyz);vec4 n3=texture(tN3,vP*.0021),n4=texture(tN3,vP*.011);float near=1.-smoothstep(900.,5000.,t);alb*=1.+(n3.r-.5)*.35+(n4.g-.5)*.5*near;N=normalize(N+((vec3(n4.r,n4.g,n4.a)-.5)*.7*near+(vec3(n3.g,n3.r,n3.a)-.5)*.25)*(1.-gn*.7));
     float hi=smoothstep(40.,900.,vP.y);vec3 E=mix(uKeyE.rgb,uKeyHi.rgb,hi);float vis=smoothstep(vA.z-1.1,vA.z+1.1,uKey.w+hi*1.1);float nl=max(dot(N,uKey.xyz),0.);vec3 c=alb*(E*nl*vis/PI+ambC(N)*mix(.45,1.,vA.x)/PI);float snow=smoothstep(.45,.8,alb.b);c+=snow*E*vis*.05*pow(sat(1.+dot(N,d)),2.);c+=ringGlow(vP)*alb;c=aerial(c,t,d);if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);o=encC(c,gl_FragCoord.xy);}`
      );
      this.pi = new Program("峰の番号", COMMON + `layout(location=0) in vec3 aP;uniform vec4 uB;uniform mat4 uSM;out vec3 vP;void main(){vP=uB.xyz+aP*uB.w;gl_Position=uSM*vec4(vP,1);}`, COMMON + `in vec3 vP;out vec4 o;void main(){float t=floor(clamp(log2(1.+length(vP-uEye.xyz))/16.,0.,1.)*65535.+.5);o=vec4(97.,234.,mod(t,256.),floor(t/256.))/255.;}`);
    }
    // 指の下の峰を探す（番号の代わりに 60000 を書く）
    pick(PM, fr) {
      const u = this.pi.use({});
      gl.uniformMatrix4fv(u.uSM, false, PM);
      for (const c of this.ch) if (boxIn(fr, c.b, c.h)) {
        gl.uniform4f(u.uB, c.b[0], c.b[1], c.b[2], c.s);
        gl.bindVertexArray(c.vao);
        gl.drawElements(gl.TRIANGLES, c.ni, gl.UNSIGNED_SHORT, 0);
      }
    }
    draw(tex, fr) {
      if (!this.ch.length) return;
      const u = this.p.use(tex);
      gl.uniform3fv(u.uC0, this.m.c);
      gl.uniform2fv(u.uEl, this.m.el);
      gl.uniform3fv(u.uG, this.m.g);
      for (const c of this.ch) if (boxIn(fr, c.b, c.h)) {
        gl.uniform4f(u.uB, c.b[0], c.b[1], c.b[2], c.s);
        gl.bindVertexArray(c.vao);
        gl.drawElements(gl.TRIANGLES, c.ni, gl.UNSIGNED_SHORT, 0);
      }
    }
  };

  // src/render/fx.js
  var MAXP = 900;
  var Fx = class {
    constructor(lights, skip) {
      this.L = lights.filter((l) => !skip.has(l[7]));
      this.P = [];
      this.n = 0;
      this.data = new Float32Array(MAXP * 12);
    }
    init() {
      const n = this.L.length, a = new Float32Array(n * 8);
      this.L.forEach((l, i) => a.set([l[0], l[1], l[2], l[6], l[3], l[4], l[5], l[7]], i * 8));
      const b = buffer(a);
      this.lv = gl.createVertexArray();
      gl.bindVertexArray(this.lv);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      for (let k = 0; k < 2; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16);
        gl.vertexAttribDivisor(k, 1);
      }
      this.pb = buffer(this.data.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
      this.pv = gl.createVertexArray();
      gl.bindVertexArray(this.pv);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pb);
      for (let k = 0; k < 3; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16);
        gl.vertexAttribDivisor(k, 1);
      }
      gl.bindVertexArray(null);
    }
    programs() {
      this.pl = new Program("灯の滲み", COMMON + VEIL.replace(/vec3 hazeCol[\s\S]*$/, "") + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform highp sampler2D tSt;out vec2 q;out vec3 vC;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;int s=int(b.w+.5);float lit=texelFetch(tSt,ivec2((s&127)*2,s>>7),0).x;vec3 e=a.xyz-uEye.xyz;float t=length(e);float r=clamp(sqrt(a.w)*.11,.10,.55)+t*uFwd.w*2.2;float far=smoothstep(60.,900.,t);float I=lit*min(a.w,30.)*mix(.050,.013+.006*sin(uEye.w*2.+a.x*3.),far)*min(1.,(r*r*.35)/(r*r))*3.;
      vec3 p=a.xyz-e/t*min(.25,t*.1)+(uRight.xyz*k.x+uUp.xyz*k.y)*r;vec4 c=uVP*vec4(p,1);float T=1.;vec2 uv=c.xy/c.w*.5+.5;vec2 ce=(uVP*vec4(a.xyz,1)).xy;float cw=(uVP*vec4(a.xyz,1)).w;uv=ce/cw*.5+.5;if(uMisc.z>.5&&cw>0.&&all(greaterThan(uv,vec2(0)))&&all(lessThan(uv,vec2(1)))){float Ta=textureLod(tCloudA,uv,0.).a,cv=1.-Ta;if(cv>.004){vec2 B=textureLod(tCloudB,uv,0.).xy/cv;if(t>B.x)T=max(exp(-B.y*(t-B.x)),Ta);}}
      vC=mix(vec3(1.,.62,.26),b.rgb,.4)*I*T*uHazeC.w*eK(.62);gl_Position=(lit<.02||T<.01)?vec4(2,2,2,1):c;}`, `in vec2 q;in vec3 vC;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float g=exp(-r*r*5.)*.55+exp(-r*r*40.)*1.2;g*=1.-r*r;vec3 c=vC*g;c=sqrt(c/(1.+c));o=vec4(c,1);}`);
      this.pp = new Program("粒", COMMON + SKY + LIGHT + VEIL + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;out vec2 q;out vec4 vC;flat out float vK;out vec3 vP;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;vC=b;vK=c.y;float s=sin(c.x),d=cos(c.x);vec2 r=mat2(d,s,-s,d)*(k*vec2(c.z,1.));vec3 p=a.xyz+(uRight.xyz*r.x+uUp.xyz*r.y)*a.w;vP=p;if(c.y>.5&&c.y<1.5){vec3 L=uKeyE.rgb*c.w;vC.rgb*=(L*.34/PI*1.6+(uAmb[2].rgb*.9+uAmb[3].rgb*.5)/PI)*(1.+1.9*uKeyHi.w);}gl_Position=uVP*vec4(p,1);}`, COMMON + SKY + VEIL + `in vec2 q;in vec4 vC;flat in float vK;in vec3 vP;out vec4 o;uniform sampler3D tN3;void main(){float r=length(q);if(r>1.)discard;float t=length(vP-uEye.xyz);
      if(vK<.5){float g=exp(-r*r*5.)*(1.-r*r)+exp(-r*r*46.)*1.6;vec3 c=vC.rgb*vC.rgb*g*vC.a*1.5;c=sqrt(c/(1.+c));o=vec4(c,0);return;}
      if(vK<1.5){vec3 sd=vec3(vP.yz*.013,vC.a*3.);float n=texture(tN3,vec3(q*.20,sd.x)+sd).r*.62+texture(tN3,vec3(q*.52,sd.y)+sd).g*.38;float den=1.-r*r*1.05+(n-.5)*2.1-.22;float al=smoothstep(0.,.75,den)*vC.a*smoothstep(1.,.8,r);if(al<.004)discard;vec3 nv=normalize(vec3(q+(vec2(n,texture(tN3,vec3(q*.42,sd.x+.4)+sd).r)-.5)*1.1,.75));vec3 l=vec3(dot(uKey.xyz,uRight.xyz),dot(uKey.xyz,uUp.xyz),-dot(uKey.xyz,uFwd.xyz));float sh=.62+.42*dot(nv,l)+.16*nv.y+(n-.5)*.5;vec3 c=vC.rgb*max(sh,.25);if(uMisc.z>.5)c=veil(aerial(c,t,normalize(vP-uEye.xyz)),t,gl_FragCoord.xy);vec4 e=encC(c,gl_FragCoord.xy);o=vec4(e.rgb*al,al);return;}
      if(vK<2.5){float m=smoothstep(1.,.86,length(vec2(q.x*1.5*(1.+.4*q.y),q.y)));vec3 c=vC.rgb*(.8+.3*q.y)*(uKeyE.rgb*.16+uAmb[2].rgb*.28+uAmb[3].rgb*.12+vec3(.02));vec4 e=encC(c,gl_FragCoord.xy);float al=m*vC.a;o=vec4(e.rgb*al,al);return;}
      float an=atan(q.x,q.y);float k=.44+.30*cos(an*5.);float s=smoothstep(k+.05,k-.05,r*1.25);float g=s*(1.5+1.2*exp(-r*r*5.))+exp(-r*r*4.)*.35*(1.-r);vec3 c=mix(vC.rgb*vC.rgb,vec3(1.,.93,.80),s*exp(-r*r*7.)*.75)*g*min(vC.a,1.6)*1.7;c=sqrt(c/(1.+c));o=vec4(c,s*.80*min(vC.a,1.));}`);
    }
    // 粒を1つ生む: {p,v,life,size,grow,col,a,kind,rot,spin,drag,g,asp,sun}
    emit(o) {
      if (this.P.length >= MAXP - 60) {
        if (o.must) this.P.shift();
        else return;
      }
      this.P.push({ t: 0, v: [0, 0, 0], life: 1, size: 0.1, grow: 0, a: 1, kind: 0, rot: 0, spin: 0, drag: 0, g: 0, asp: 1, sun: 1, ...o });
    }
    update(dt, wind) {
      const P = this.P;
      let w = 0;
      for (const p of P) {
        p.t += dt;
        if (p.t >= p.life) continue;
        const k = Math.exp(-p.drag * dt);
        p.v[0] = p.v[0] * k + wind[0] * (1 - k) * (p.wind ?? 1);
        p.v[1] = p.v[1] * k - p.g * dt;
        p.v[2] = p.v[2] * k + wind[1] * (1 - k) * (p.wind ?? 1);
        p.p[0] += p.v[0] * dt;
        p.p[1] += p.v[1] * dt;
        p.p[2] += p.v[2] * dt;
        p.rot += p.spin * dt;
        if (p.sway) p.p[0] += Math.sin(p.t * 3 + p.rot) * p.sway * dt;
        P[w++] = p;
      }
      P.length = w;
    }
    draw(tex, eye, extra) {
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      this.pl.use(tex);
      gl.bindVertexArray(this.lv);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.L.length);
      const L = [...this.P, ...extra];
      if (L.length) {
        for (const p of L) p.d = (p.p[0] - eye[0]) ** 2 + (p.p[1] - eye[1]) ** 2 + (p.p[2] - eye[2]) ** 2;
        L.sort((a, b) => b.d - a.d);
        let n = 0;
        for (const p of L) {
          if (n >= MAXP) break;
          const u = p.life ? p.t / p.life : 0, fade = p.life ? Math.min(1, u * (p.fin || 8)) * (p.kind === 1 ? (1 - u) ** 1.3 : 1 - u * u) : 1, ap = (p.size + p.grow * p.t || p.size) / Math.sqrt(p.d + 1e-4), nf = p.kind === 1 ? clamp((1.5 - ap) / 0.9) : clamp((0.13 - ap) / 0.07);
          if (nf <= 0) continue;
          this.data.set([p.p[0], p.p[1], p.p[2], p.size + p.grow * p.t, p.col[0], p.col[1], p.col[2], p.a * fade * nf, p.rot, p.kind, p.asp || 1, p.sun ?? 1], n++ * 12);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, this.pb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, n * 12));
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.pp.use(tex);
        gl.bindVertexArray(this.pv);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
  };

  // src/base/oklch.js
  function ok2lin(L, a, b) {
    let l = L + 0.3963377774 * a + 0.2158037573 * b, m = L - 0.1055613458 * a - 0.0638541728 * b, s = L - 0.0894841775 * a - 1.291485548 * b;
    l *= l * l;
    m *= m * m;
    s *= s * s;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  function lin2ok(r, g, b) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  var oklch = (L, C2, h) => ok2lin(L, C2 * Math.cos(h * Math.PI / 180), C2 * Math.sin(h * Math.PI / 180)).map((x) => Math.max(x, 4e-4));
  var enc = (x) => x <= 31308e-7 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;

  // src/render/post.js
  function gradeLUT(n = 33) {
    void oklch;
    const d = new Uint8Array(n * n * n * 4);
    let o = 0;
    for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
      const q = [r, g, b].map((k2) => {
        const e = Math.min(k2 / (n - 1), 0.996), s = e * e;
        return Math.max(s / (1 - s), 1e-6);
      }), Y = Math.max(0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2], 1e-6);
      let T2 = Y * (2.05 * Y + 0.045) / (Y * (1.95 * Y + 0.52) + 0.105);
      T2 = clamp(T2, 0, 0.985);
      T2 += 0.055 * Math.sin(2 * Math.PI * (T2 - 0.02)) * -0.42;
      T2 = clamp(T2, 4e-3, 0.985);
      const k = T2 / Y;
      let [L, A, B] = lin2ok(q[0] * k, q[1] * k, q[2] * k);
      L = 0.082 + L * (0.975 - 0.082);
      const sh2 = smooth(0.46, 0.1, L), hi = smooth(0.7, 0.96, L);
      A += 35e-4 * sh2 + 6e-3 * hi;
      B += -0.021 * sh2 + 0.017 * hi;
      let C2 = Math.hypot(A, B) * 1.12, H2 = Math.atan2(B, A);
      if (C2 < 95e-4) {
        if (C2 < 1e-5) H2 = L < 0.5 ? -1.4 : 1.2;
        C2 = 95e-4;
      }
      let c;
      for (let i = 0; i < 24; i++) {
        c = ok2lin(L, C2 * Math.cos(H2), C2 * Math.sin(H2));
        if (Math.min(...c) >= -4e-4 && Math.max(...c) <= 1) break;
        C2 *= 0.93;
      }
      for (let i = 0; i < 3; i++) d[o++] = Math.round(clamp(enc(clamp(c[i]))) * 255);
      d[o++] = 255;
    }
    return d;
  }
  var Post = class {
    init() {
      const n = 33;
      this.lut = tex3D({ w: n, h: n, d: n, i: gl.RGBA8, f: gl.RGBA, y: gl.UNSIGNED_BYTE, data: gradeLUT(n) });
    }
    programs() {
      this.pd = new Program("にじみ縮小", FSQ, `in vec2 vU;out vec4 o;uniform sampler2D tS;uniform vec2 uP;uniform float uF;vec3 g(vec2 u){vec3 e=textureLod(tS,u,0.).rgb;if(uF>.5){e=e*e;e=e/max(1.-e,vec3(.03));float m=max(e.r,max(e.g,e.b));e=min(e,vec3(12.))*smoothstep(.8,2.4,m);}return e;}void main(){vec3 c=g(vU+uP*vec2(-1,-1))+g(vU+uP*vec2(1,-1))+g(vU+uP*vec2(-1,1))+g(vU+uP*vec2(1,1));o=vec4(c*.25,1);}`);
      this.pu = new Program("にじみ拡大", FSQ, `in vec2 vU;out vec4 o;uniform sampler2D tS,tL;uniform vec2 uP;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=w*textureLod(tS,vU+uP*vec2(x,y),0.).rgb;}o=vec4(c/16.*1.0+textureLod(tL,vU,0.).rgb,1);}`);
      this.pl = new Program("明るさの対数", FSQ, FRAME + `in vec2 vU;out vec4 o;uniform sampler2D tS;uniform vec2 uP;uniform float uE;void main(){float a=0.,b=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 e=textureLod(tS,vU+(vec2(x,y)-1.5)*uP,0.).rgb;e*=e;e/=max(1.-e,vec3(.004));float l=log2(max(dot(e,vec3(.2126,.7152,.0722))*uE,.002));a+=l;b+=l*l;}o=vec4(a,b,0,16)/16.;}`);
      this.pg = new Program("ぼかし", FSQ, `in vec2 vU;out vec4 o;uniform sampler2D tS;uniform vec2 uP;uniform float uF;void main(){vec4 s=vec4(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=k*textureLod(tS,vU+uP*float(i)*1.6,0.);w+=k;}s/=w;if(uF>.5){float v=max(s.y-s.x*s.x,0.),a=v/(v+1.1);s=vec4(a,s.x*(1.-a),0,1);}o=s;}`);
      this.pf = new Program("仕上げ", FSQ, FRAME + `in vec2 vU;out vec4 o;uniform sampler2D tS,tB,tG;uniform sampler3D tLut;uniform vec4 uLo;uniform vec4 uF;uniform vec2 uP;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
     void main(){vec3 e=texture(tS,vU).rgb;vec3 n=texture(tS,vU+vec2(0,uP.y)).rgb,s=texture(tS,vU-vec2(0,uP.y)).rgb,w=texture(tS,vU-vec2(uP.x,0)).rgb,x=texture(tS,vU+vec2(uP.x,0)).rgb;vec3 mn=min(e,min(min(n,s),min(w,x))),mx=max(e,max(max(n,s),max(w,x)));e=clamp(e+(e*4.-n-s-w-x)*uF.x,mn,mx);
      e*=e;vec3 c=e/max(1.-e,vec3(.004));{float l=log2(max(dot(c,vec3(.2126,.7152,.0722)),.002));vec2 g=texture(tG,vU).xy;float b=g.x*l+g.y,pv=-1.2515,d=b-pv;float nb=pv+(d>0.?d*(1.-uLo.x):d*(1.-uLo.y));float ga=uLo.z+uLo.w*smoothstep(.2,2.2,d),dl=l-b;float ol=nb+dl*mix(ga,1.,smoothstep(.8,2.6,abs(dl)));c*=exp2(ol-l);}c+=texture(tB,vU).rgb*uF.y;vec2 v=vU*2.-1.;c*=1.-uF.z*dot(v,v)*.5;c*=uF.w;c=sqrt(c/(1.+c));vec3 g=texture(tLut,c*(32./33.)+.5/33.).rgb;float d=(ign(gl_FragCoord.xy)+ign(gl_FragCoord.yx+7.)-1.)/255.;o=vec4(g+d*.8,1);}`);
    }
    resize(w, h) {
      if (this.w === w && this.h === h) return;
      this.w = w;
      this.h = h;
      (this.m || []).forEach((x) => x.free());
      this.m = [];
      (this.a || []).forEach((x) => x.free());
      this.a = [];
      const o = { i: gl.RGBA16F, f: gl.RGBA, y: gl.HALF_FLOAT };
      (this.g || []).forEach((x) => x.free());
      this.g = [0, 1, 2].map(() => target(Math.max(8, w >> 3), Math.max(8, h >> 3), 1, o));
      let a = w >> 2, b = h >> 2;
      for (let k = 0; k < 5; k++) {
        this.m.push(target(a, b, 1, o));
        this.a.push(target(a, b, 1, o));
        a = Math.max(2, a >> 1);
        b = Math.max(2, b >> 1);
      }
    }
    run(src, cw, ch, o) {
      let u, s = { tex: src, w: this.w, h: this.h };
      this.m.forEach((m, k) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
        gl.viewport(0, 0, m.w, m.h);
        u = this.pd.use({ tS: s.tex });
        gl.uniform2f(u.uP, (k ? 0.5 : 1) / s.w, (k ? 0.5 : 1) / s.h);
        gl.uniform1f(u.uF, k ? 0 : 1);
        fullscreen();
        s = { tex: m.tex[0], w: m.w, h: m.h };
      });
      for (let k = 3; k >= 0; k--) {
        const a = this.a[k];
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
        gl.viewport(0, 0, a.w, a.h);
        u = this.pu.use({ tS: s.tex, tL: this.m[k].tex[0] });
        gl.uniform2f(u.uP, 1 / s.w, 1 / s.h);
        fullscreen();
        s = { tex: a.tex[0], w: a.w, h: a.h };
      }
      const [g0, g1, g2] = this.g, pass = (d, t, x, y, f) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, d.f);
        const u2 = this.pg.use({ tS: t });
        gl.uniform2f(u2.uP, x / d.w, y / d.h);
        gl.uniform1f(u2.uF, f);
        fullscreen();
      };
      gl.bindFramebuffer(gl.FRAMEBUFFER, g0.f);
      gl.viewport(0, 0, g0.w, g0.h);
      u = this.pl.use({ tS: src });
      gl.uniform2f(u.uP, 2 / this.w, 2 / this.h);
      gl.uniform1f(u.uE, 1);
      fullscreen();
      pass(g1, g0.tex[0], 1, 0, 0);
      pass(g2, g1.tex[0], 0, 1, 1);
      pass(g1, g2.tex[0], 1, 0, 0);
      pass(g2, g1.tex[0], 0, 1, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cw, ch);
      u = this.pf.use({ tS: src, tB: s.tex, tLut: this.lut, tG: g2.tex[0] });
      gl.uniform4f(u.uLo, ...o.local || [0.72, 0.34, 1.1, 0.9]);
      gl.uniform4f(u.uF, o.sharp, o.bloom, o.vig, o.gain ?? 1);
      gl.uniform2f(u.uP, 1 / this.w, 1 / this.h);
      fullscreen();
    }
  };

  // src/render/starmesh.js
  var NA = 60;
  var RG = [0, 0.3, 0.55, 0.75, 0.89, 0.97, 1];
  var MAXS = 96;
  var StarMesh = class {
    init() {
      const P = [], I = [], prof = (a) => {
        const u = Math.abs(a / (Math.PI * 2) * 5 % 1 - 0.5) * 2, s = u * u * (3 - 2 * u);
        return 0.52 + 0.48 * (0.35 * u + 0.65 * s) - 0.03 * Math.pow(u, 12);
      };
      for (const side of [1, -1]) {
        const b = P.length / 3;
        for (let r = 0; r < RG.length; r++) for (let i = 0; i < NA; i++) {
          const a = i / NA * Math.PI * 2 + Math.PI / 5, R = prof(a) * RG[r], ridge = 0.8 + 0.2 * Math.cos(a * 5 - Math.PI), h = 0.4 * Math.pow(1 - Math.pow(RG[r], 2.4), 0.62) * lerp3(1, ridge, RG[r]);
          P.push(Math.sin(a) * R, Math.cos(a) * R, side * h);
        }
        for (let r = 0; r < RG.length - 1; r++) for (let i = 0; i < NA; i++) {
          const j = (i + 1) % NA, p = b + r * NA + i, q = b + r * NA + j, s = p + NA, t = q + NA;
          if (side > 0) I.push(p, s, q, q, s, t);
          else I.push(p, q, s, q, t, s);
        }
      }
      function lerp3(a, b, k) {
        return a + (b - a) * k;
      }
      const N2 = new Float32Array(P.length);
      for (let i = 0; i < I.length; i += 3) {
        const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        for (const q of [a, b, c]) for (let k = 0; k < 3; k++) N2[q + k] -= n[k];
      }
      for (const b of [0, RG.length * NA]) {
        const n = [0, 0, 0];
        for (let i = 0; i < NA; i++) for (let k = 0; k < 3; k++) n[k] += N2[(b + i) * 3 + k];
        for (let i = 0; i < NA; i++) for (let k = 0; k < 3; k++) N2[(b + i) * 3 + k] = n[k];
      }
      const V2 = new Float32Array(P.length * 2);
      for (let i = 0; i < P.length / 3; i++) {
        const l = Math.hypot(N2[i * 3], N2[i * 3 + 1], N2[i * 3 + 2]) || 1;
        for (let k = 0; k < 3; k++) {
          V2[i * 6 + k] = P[i * 3 + k];
          V2[i * 6 + 3 + k] = N2[i * 3 + k] / l;
        }
      }
      this.v = gl.createVertexArray();
      gl.bindVertexArray(this.v);
      buffer(V2);
      for (let k = 0; k < 2; k++) {
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, k * 12);
      }
      buffer(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER);
      this.data = new Float32Array(MAXS * 12);
      this.ib = buffer(this.data.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
      for (let k = 0; k < 3; k++) {
        gl.enableVertexAttribArray(2 + k);
        gl.vertexAttribPointer(2 + k, 4, gl.FLOAT, false, 48, k * 16);
        gl.vertexAttribDivisor(2 + k, 1);
      }
      gl.bindVertexArray(null);
      this.ni = I.length;
    }
    // a=位置,大きさ b=色,灯り c=横回り,傾き,ひねり,夜の抑え
    programs() {
      this.p = new Program(
        "星",
        COMMON + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 a;layout(location=3) in vec4 b;layout(location=4) in vec4 c;out vec3 vP,vN,vL;out vec4 vC;void main(){float s=sin(c.z),d=cos(c.z);mat3 R=mat3(d,s,0,-s,d,0,0,0,1);s=sin(c.y);d=cos(c.y);R=mat3(1,0,0,0,d,s,0,-s,d)*R;s=sin(c.x);d=cos(c.x);R=mat3(d,0,-s,0,1,0,s,0,d)*R;vL=aP;vN=R*aN;vP=a.xyz+R*aP*a.w;vC=b;gl_Position=uVP*vec4(vP,1);}`,
        COMMON + SKY + LIGHT + VEIL + `in vec3 vP,vN,vL;in vec4 vC;out vec4 o;void main(){vec3 q=vP-uEye.xyz;float t=length(q);vec3 d=q/t,N=normalize(vN);if(dot(N,d)>0.)N=-N;float nv=max(-dot(N,d),0.),fr=pow(1.-nv,3.);vec3 al=vC.rgb*vC.rgb;float r=length(vL.xy);float ex=1./max(uHazeC.w,.05);
     vec3 core=mix(al,vec3(1.,.86,.60),.45*smoothstep(.75,.0,r));vec3 e=core*(.42+.75*nv*nv)*(1.05-.35*smoothstep(.2,1.,r))*vC.a*ex*1.15;
     vec3 L=al*(uKeyE.rgb*max(dot(N,uKey.xyz),0.)/PI+ambC(N)/PI)*.9;vec3 R=reflect(d,N),H=normalize(uKey.xyz-d);vec3 sp=uKeyE.rgb*.35*pow(max(dot(N,H),0.),60.)+vec3(1.,.95,.85)*ex*.55*pow(max(dot(N,normalize(uUp.xyz*.8-uRight.xyz*.45-d)),0.),40.);
     vec3 c=e+L+sp+mix(al,vec3(1),.35)*fr*ex*.35*vC.a;void(R);if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);o=encC(c,gl_FragCoord.xy);}`.replace("void(R);", "")
      );
    }
    draw(tex, list) {
      const n = Math.min(MAXS, list.length);
      if (!n) return;
      for (let i = 0; i < n; i++) {
        const s = list[i];
        this.data.set([s.p[0], s.p[1], s.p[2], s.size, s.col[0], s.col[1], s.col[2], s.b ?? 1, s.yaw || 0, s.tilt || 0, s.roll || 0, 0], i * 12);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, n * 12));
      this.p.use(tex);
      gl.bindVertexArray(this.v);
      gl.drawElementsInstanced(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0, n);
      gl.bindVertexArray(null);
    }
  };

  // src/render/lady.js
  var MAT = { skin: 0, eye: 1, hair: 2, satin: 3, cape: 4, gold: 5, gem: 6, pearl: 7, shoe: 8, embroidery: 9 };
  var VS = `layout(location=0) in vec4 aP;layout(location=1) in vec2 aN;layout(location=2) in vec2 aS;layout(location=3) in vec4 aC;layout(location=4) in uvec4 aJ;layout(location=5) in vec4 aW;uniform highp sampler2D tPal;uniform vec4 uBS;
vec3 wp,wn;void skin(){vec4 p=vec4(aP.xyz*uBS.w+uBS.xyz,1);vec3 n=vec3(aN,1.-abs(aN.x)-abs(aN.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);vec4 a=vec4(0),b=vec4(0),c=vec4(0);for(int i=0;i<4;i++){int j=int(aJ[i]);a+=aW[i]*texelFetch(tPal,ivec2(0,j),0);b+=aW[i]*texelFetch(tPal,ivec2(1,j),0);c+=aW[i]*texelFetch(tPal,ivec2(2,j),0);}wp=vec3(dot(a,p),dot(b,p),dot(c,p));wn=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));}`;
  var Lady = class {
    constructor(ab) {
      const n = new DataView(ab).getUint32(0, true);
      this.meta = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
      this.base = 4 + n;
      this.ab = ab;
      this.nb = this.meta.bones.length;
      this.pal = new Float32Array(this.nb * 12);
      this.lod = 0;
      this.show = true;
    }
    init() {
      const u8 = new Uint8Array(this.ab, this.base);
      const vb = buffer(u8), ib = buffer(u8, gl.ELEMENT_ARRAY_BUFFER), U = gl.UNSIGNED_BYTE;
      this.vao = this.meta.lods.map((l) => l.parts.map((p) => {
        const v = gl.createVertexArray();
        gl.bindVertexArray(v);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        for (const [i, s, t, f] of [[0, 4, gl.SHORT, 0], [1, 2, gl.BYTE, 8], [2, 2, U, 10], [3, 4, U, 12], [5, 4, U, 20]]) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, s, t, true, 24, p.vOff + f);
        }
        gl.enableVertexAttribArray(4);
        gl.vertexAttribIPointer(4, 4, U, 24, p.vOff + 16);
        return v;
      }));
      gl.bindVertexArray(null);
      this.ab = null;
      this.tPal = tex2D({ w: 3, h: this.nb, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: this.pal, min: gl.NEAREST, mag: gl.NEAREST });
    }
    programs() {
      this.p = new Program(
        "姫",
        COMMON + VS + `out vec3 vP,vN,vC;out vec4 vX;out vec3 vL;void main(){skin();vP=wp;vN=wn;vC=pow(aC.rgb,vec3(2.2));vX=vec4(aP.w,aS.x,aS.y,aC.a);vec3 n=normalize(wn);vec3 s=vec3(0);for(int i=0;i<8;i++){float l=uLamp[i>>2][i&3];if(l<=0.)continue;vec3 q=uLampP[i].xyz-wp;float r2=dot(q,q);float w=max(dot(n,q)/sqrt(r2)*.7+.3,0.);s+=vec3(1.,.503,.146)*(l*uLampP[i].w*w/(r2+.9));}s*=eK(.42)*.62;vL=s/(1.+s.r*uHazeC.w*.55);gl_Position=uVP*vec4(wp,1);}`,
        COMMON + SKY + LIGHT + VEIL + SHADOW + `in vec3 vP,vN,vC;in vec4 vX;in vec3 vL;out vec4 o;uniform int uMat;uniform vec4 uSelf;
    float hs(float x){return fract(sin(x*127.1)*43758.5453);}float ns(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}
    void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 d=normalize(vP-uEye.xyz),V=-d,L=uKey.xyz,H=normalize(L+V);float nl=dot(N,L),nv=max(dot(N,V),.001),ao=vX.y;float sh=uSelf.x*shadowAt(vP,N,gl_FragCoord.xy);vec3 sun=uKeyE.rgb/PI,al=vC,c;vec3 sky=ambC(N)/PI+vL/PI+uSelf.yzw;float fr=pow(1.-nv,5.);vec3 R=reflect(d,N);
     vec3 env=R.y>-.05?skyBase(normalize(vec3(R.x,max(R.y,0.)+.05,R.z))):uDeck.rgb;env=mix(env,ambC(R)/PI,.35)+vL*.35;
     if(uMat==0){vec3 k=vec3(.50,.28,.22);vec3 f=clamp((nl+k)/(1.+k),0.,1.)*sh;c=al*(f*sun*vec3(1.02,.97,.93)+sky*ao*vec3(1.10,.98,.95));c+=sun*sh*max(nl,0.)*.05*pow(max(dot(N,H),0.),24.)+.10*fr*sky*ao*vec3(1.2,.9,.85);}
     else if(uMat==1){c=al*(sun*sh*max(nl*.6+.4,0.)*.75+sky*ao*1.1);c+=sun*sh*1.6*pow(max(dot(N,H),0.),420.)+env*(.03+.25*fr)*ao;}
     else if(uMat==2){float st=vX.z,tp=vX.x;float f=ns(st*34.+3.*ns(tp*5.)),g=ns(st*13.+7.);al*=.80+.26*f+.20*g;vec3 T=normalize(vec3(0,-1,0)-N*dot(vec3(0,-1,0),N)+vec3(1e-4));T=normalize(T+N*(f-.5)*.22);float th=dot(T,H);float s1=pow(sqrt(max(1.-th*th,0.)),70.),s2=pow(sqrt(max(1.-(th+.12)*(th+.12),0.)),16.);float q=clamp(nl*.75+.25,0.,1.);c=al*(sun*sh*q+sky*ao*ao*.95)+sun*sh*smoothstep(-.1,.4,nl)*(s1*.12*vec3(1,.92,.75)+s2*.22*al)*ao;c+=al*sun*sh*.30*pow(max(-dot(V,L),0.),3.)*pow(1.-nv,2.);c+=al*sky*fr*.6*ao;}
     else if(uMat==5)c=al*env*1.25*mix(.45,1.,ao)*mix(.6,1.,sh)+al*sun*sh*.8*pow(max(dot(N,H),0.),40.);
     else if(uMat==6)c=al*(sun*sh*max(nl,0.)*.6+sky*.9+.35*env)+env*(.08+.5*fr);
     else if(uMat==7)c=al*(sun*sh*clamp(nl*.7+.3,0.,1.)*.85+sky*ao)+env*(.06+.30*fr)*ao;
     else{float sp=uMat==3?.16:uMat==4?.12:uMat==8?.25:.08,pw=uMat==8?60.:18.;float q=clamp(nl*.85+.15,0.,1.);vec3 tr=(uMat==3||uMat==4)?al*al*sun*.22*clamp(-nl,0.,1.)*sh:vec3(0);c=al*(sun*sh*q+sky*ao)+tr+al*sun*sh*sp*2.*pow(max(dot(N,H),0.),pw)+al*sky*fr*1.1*ao+al*(sky+sun*sh*.3)*.25*pow(1.-nv,3.)*ao;}
     c+=ringGlow(vP)*(al+.05);float t=length(vP-uEye.xyz);if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);o=encC(c,gl_FragCoord.xy);}`
      );
      this.ps = new Program("姫の影", COMMON + VS + "uniform mat4 uSM;void main(){skin();gl_Position=uSM*vec4(wp,1);}", "out vec4 o;void main(){o=vec4(1);}");
    }
    sync(pal) {
      gl.bindTexture(gl.TEXTURE_2D, this.tPal.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, this.nb, gl.RGBA, gl.FLOAT, pal);
    }
    parts(u, lod) {
      const l = this.meta.lods[lod];
      l.parts.forEach((p, i) => {
        gl.uniform4f(u.uBS, p.bias[0], p.bias[1], p.bias[2], p.scale);
        if (u.uMat) gl.uniform1i(u.uMat, MAT[p.mat] ?? 3);
        if (p.doubleSided) gl.disable(gl.CULL_FACE);
        else gl.enable(gl.CULL_FACE);
        gl.bindVertexArray(this.vao[lod][i]);
        gl.drawElements(gl.TRIANGLES, p.iCount, gl.UNSIGNED_SHORT, p.iOff);
      });
      gl.disable(gl.CULL_FACE);
    }
    draw(tex, self) {
      if (!this.show) return;
      const u = this.p.use({ ...tex, tPal: this.tPal });
      gl.uniform4f(u.uSelf, ...self);
      this.parts(u, this.lod);
    }
    shadow(M) {
      if (!this.show) return;
      const u = this.ps.use({ tPal: this.tPal });
      gl.uniformMatrix4fv(u.uSM, false, M);
      this.parts(u, 1);
    }
  };

  // src/render/env.js
  var MOON = { az: -58, el: 23 };
  var Env = class {
    constructor(meta) {
      this.m = meta;
      this.az = -86;
      this.el = 8.4;
      this.o = {};
      this.night = 0;
      this.gain = 1;
    }
    idx(el) {
      const E2 = this.m.el;
      let i = 0;
      while (i < E2.length - 2 && E2[i + 1] < el) i++;
      return i + clamp((el - E2[i]) / (E2[i + 1] - E2[i]));
    }
    pick(T2, f) {
      const i = Math.min(Math.floor(f), T2.length - 2), u = f - i;
      return T2[i].map((x, k) => Array.isArray(x) ? x.map((y, j) => lerp(y, T2[i + 1][k][j], u)) : lerp(x, T2[i + 1][k], u));
    }
    sun(el) {
      const f = this.idx(el);
      return this.pick(this.m.sun, f);
    }
    set(az, el) {
      this.az = az;
      this.el = el;
      const o = this.o, f = this.idx(el), n = this.night = smooth(-2, -9, el);
      o.sun = dirAz(az, el);
      o.w = (f + 0.5) / this.m.el.length;
      const moon = dirAz(MOON.az, MOON.el), up = smooth(-4.2, -9.5, el);
      o.moon = moon;
      o.night = n;
      o.moonK = up;
      let S = this.sun(el).map((x) => x * smooth(-1.4, 1.2, el));
      const day = el > -3.8;
      const mc = [0.15 * up, 0.182 * up, 0.262 * up];
      o.key = day ? o.sun : moon;
      o.keyEl = day ? el : MOON.el;
      o.keyE = day ? S : mc;
      o.keyHi = day ? this.sun(el + 1.4).map((x) => x * smooth(-2.6, 0.4, el)) : mc;
      const a = (az % 360 + 360) % 360;
      o.east = day ? smooth(215, 145, a) * smooth(-1, 1, 1) : 0;
      const A = this.pick(this.m.amb.map((x) => {
        const r = [];
        for (let k = 0; k < 6; k++) r.push(x.slice(k * 3, k * 3 + 3));
        return r;
      }), f), c = Math.cos(az * DEG), s = Math.sin(az * DEG);
      const at = (dx, dz) => {
        const lz = -(dx * s - dz * c), lx = dx * c + dz * s;
        const X = A[lx > 0 ? 0 : 1], Z = A[lz > 0 ? 4 : 5];
        return mix3(Z, X, lx * lx);
      };
      const nA = [[0.02, 0.03, 0.062], [0.02, 0.03, 0.062], [0.024, 0.036, 0.078], [0.022, 0.03, 0.056], [0.017, 0.026, 0.058], [0.025, 0.036, 0.068]], g = n;
      o.amb = [at(1, 0), at(-1, 0), A[2], A[3], at(0, 1), at(0, -1)].map((x, k) => x.map((y, j) => y + nA[k][j] * g * 1.35));
      o.deck = this.pick(this.m.deck, f).map((x, j) => x + [0.024, 0.032, 0.056][j] * n);
      o.hazeC = [95e-4 * n, 0.014 * n, 0.029 * n];
      const K = [[-14, 1.95], [-9, 2], [-6, 2], [-4, 1.7], [-2, 1.12], [0, 0.74], [3, 0.52], [8.4, 0.385], [20, 0.245], [36, 0.185], [56, 0.165]];
      let i = 0;
      while (i < K.length - 2 && K[i + 1][0] < el) i++;
      o.expo = Math.exp(lerp(Math.log(K[i][1]), Math.log(K[i + 1][1]), clamp((el - K[i][0]) / (K[i + 1][0] - K[i][0])))) * this.gain;
      void ease;
      return o;
    }
  };

  // src/render/renderer.js
  var TIERS = [
    { name: "0", lod: 1, scale: 0.5, msaa: 2, cloud: 0.36, steps: 64, relax: 1, vol: 1, sh: 1024, keep: 0.86 },
    { name: "1", lod: 0.8, scale: 0.6, msaa: 4, cloud: 0.4, steps: 76, relax: 0.95, vol: 2, sh: 1536, keep: 0.86 },
    { name: "2", lod: 0.65, scale: 0.72, msaa: 4, cloud: 0.45, steps: 88, relax: 0.9, vol: 2, sh: 2048, keep: 0.86 },
    { name: "3", lod: 0.6, scale: 0.86, msaa: 4, cloud: 0.5, steps: 100, relax: 0.9, vol: 3, sh: 2048, keep: 0.86 },
    { name: "4", lod: 0.55, scale: 1, msaa: 4, cloud: 0.5, steps: 120, relax: 0.85, vol: 4, sh: 2048, keep: 0.86 }
  ];
  var Renderer = class {
    constructor(canvas) {
      this.cv = canvas;
      this.ub = new Float32Array(16 * 3 + 4 * 60);
      this.prevVP = null;
      this.tier = TIERS[2];
      this.f = 0;
      this.fov = 0.9;
      this.near = 0.12;
      this.shAge = 99;
    }
    init(parts) {
      Object.assign(this, parts);
      this.ubo = gl.createBuffer();
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo);
      gl.bufferData(gl.UNIFORM_BUFFER, this.ub.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.ubo);
      const mk = (n) => {
        const t = tex2D({ w: n, h: n, i: gl.DEPTH_COMPONENT24, f: gl.DEPTH_COMPONENT, y: gl.UNSIGNED_INT, compare: true });
        return { t, f: fbo([], t), n };
      };
      this.sh = [mk(2048), mk(1024)];
      this.tex.tSh0 = this.sh[0].t;
      this.tex.tSh1 = this.sh[1].t;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const N2 = 1024, S = new Uint8Array(N2 * 512 * 4);
      let s = 7;
      const r = () => (s = s * 48271 % 2147483647) / 2147483647;
      for (let i = 0; i < 2600; i++) {
        const x = r() * N2 | 0, y = r() * 512 | 0, m = Math.pow(r(), 5), o = (y * N2 + x) * 4, h = r();
        const b = 60 + 195 * m;
        S[o] = b * (h < 0.3 ? 0.78 : 1);
        S[o + 1] = b * 0.9;
        S[o + 2] = b * (h > 0.75 ? 0.72 : 1);
        if (m > 0.4) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const q = ((y + c + 512) % 512 * N2 + (x + a + N2) % N2) * 4;
          for (let k = 0; k < 3; k++) S[q + k] = Math.max(S[q + k], S[o + k] * 0.42 * m);
        }
      }
      this.tex.tStars = tex2D({ w: N2, h: 512, data: S, wrap: gl.REPEAT });
      this.black = tex2D({ w: 1, h: 1, data: new Uint8Array([0, 0, 0, 255]) });
      this.far = tex2D({ w: 1, h: 1, i: gl.RGBA16F, f: gl.RGBA, y: gl.FLOAT, data: new Float32Array([0, 0, 0, 1]) });
    }
    programs() {
      this.pb = new Program("空", FSQ, COMMON + SKY + `in vec2 vU;out vec4 o;uniform sampler2D tCloudA,tCloudB;void main(){vec2 s=vU*2.-1.;vec3 d=normalize(uFwd.xyz+uRight.xyz*s.x*uRight.w+uUp.xyz*s.y*uUp.w);vec3 c=skyFull(d,gl_FragCoord.xy);if(d.y<.02)c=mix(skyBase(normalize(vec3(d.x,.02,d.z)))+uHazeC.rgb,c,smoothstep(-.02,.02,d.y));if(uMisc.z>.5){vec4 A=texture(tCloudA,vU);c=c*A.a+A.rgb;}o=encC(c,gl_FragCoord.xy);}`);
    }
    resize(cw, ch) {
      const T2 = this.tier, w = Math.max(64, Math.round(cw * T2.scale / 4) * 4), h = Math.max(64, Math.round(ch * T2.scale / 4) * 4);
      this.cw = cw;
      this.ch = ch;
      const k = `${w}x${h}x${T2.msaa}`;
      if (k !== this.key) {
        this.key = k;
        this.w = w;
        this.h = h;
        if (this.ms) {
          gl.deleteFramebuffer(this.ms);
          gl.deleteRenderbuffer(this.rc);
          gl.deleteRenderbuffer(this.rd);
          this.col.free();
        }
        const n = Math.min(T2.msaa, gl.getParameter(gl.MAX_SAMPLES));
        this.rc = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
        this.rd = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
        this.ms = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd);
        this.col = target(w, h, 1);
        this.post.resize(w, h);
      }
      if (this.clouds.ready) this.clouds.resize(Math.round(w * T2.cloud), Math.round(h * T2.cloud));
    }
    setCam(eye, fwd, fovy) {
      this.eye = eye;
      const asp = this.w / this.h, z = mul(norm(fwd), -1), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      this.ax = [x, y, mul(z, -1)];
      this.fovy = fovy;
      this.V = view(eye, fwd);
      this.P = persp(fovy, asp, this.near, 46e3);
      this.VP = mmul(this.P, this.V);
      this.ty = Math.tan(fovy / 2);
      this.tx = this.ty * asp;
      this.fr = frustum(this.VP);
    }
    ray(nx, ny) {
      const s = nx * 2 - 1, t = 1 - ny * 2;
      return norm(add(add(this.ax[2], mul(this.ax[0], s * this.tx)), mul(this.ax[1], t * this.ty)));
    }
    project(p) {
      const c = xf(this.VP, p);
      return c[3] <= 0 ? null : [c[0] / c[3] * 0.5 + 0.5, 0.5 - c[1] / c[3] * 0.5, c[3]];
    }
    shadowM(c, R, L, n, D2) {
      const z = L, x = norm(cross(Math.abs(z[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x);
      const q = 2 * R / n, u = Math.round(dot(c, x) / q) * q, v = Math.round(dot(c, y) / q) * q, o = add(add(mul(x, u), mul(y, v)), mul(z, dot(c, z) + D2));
      return mmul(ortho(R, R, 1, 2 * D2), view(o, mul(z, -1)));
    }
    frame(env, st) {
      const T2 = this.tier, e = env.o, B = this.ub;
      let o = 0;
      const p4 = (a, w = 0) => {
        B[o++] = a[0];
        B[o++] = a[1];
        B[o++] = a[2];
        B[o++] = a.length > 3 ? a[3] : w;
      };
      const L = e.key[1] < 0.03 ? norm([e.key[0], 0.03, e.key[2]]) : e.key;
      const m0 = this.shadowM(st.focus, st.sR, L, this.sh[0].n, st.sR * 4), m1 = this.shadowM(st.lady, 1.5, L, this.sh[1].n, 8);
      B.set(this.VP, 0);
      B.set(m0, 16);
      B.set(m1, 32);
      o = 48;
      p4(this.eye, st.time);
      p4(this.ax[0], this.tx);
      p4(this.ax[1], this.ty);
      p4(this.ax[2], 2 * this.ty / this.h);
      p4(e.key, e.keyEl);
      p4(e.keyE, e.east);
      p4(e.keyHi, e.night);
      p4(e.sun, e.w);
      p4(e.moon, e.moonK);
      for (const a of e.amb) p4(a);
      p4(e.deck, 3e-5);
      p4(e.hazeC, e.expo);
      for (let k = 0; k < 8; k++) B[o++] = st.lamps[k];
      for (let k = 0; k < 8; k++) p4(st.lampP[k]);
      for (let k = 0; k < 6; k++) p4(st.rings[k].p);
      for (let k = 0; k < 6; k++) p4(st.rings[k].c);
      p4(st.wind);
      p4([this.w, this.h, 1 / this.w, 1 / this.h]);
      p4([this.sh[0].n, this.sh[1].n, this.clouds.ready ? 1 : 0, this.dbg || 0]);
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, B);
      const { world, clouds, lady, terrain, fx } = this;
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      world.tris = world.calls = 0;
      const key = `${m0[0].toFixed(5)},${m0[12].toFixed(3)},${m0[13].toFixed(3)},${m0[4].toFixed(4)},${m0[5].toFixed(4)},${world.loaded}`;
      const lit = Math.max(...e.keyE) > 4e-3;
      if (lit && (key !== this.shKey || st.busy && this.f % 2 === 0 || this.f % 30 === 0)) {
        this.shKey = key;
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh[0].f);
        gl.viewport(0, 0, this.sh[0].n, this.sh[0].n);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5, 2);
        world.shadow(m0, st.focus, st.sR);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      if (lady && lady.show) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh[1].f);
        gl.viewport(0, 0, this.sh[1].n, this.sh[1].n);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        lady.shadow(m1);
      }
      gl.disable(gl.DEPTH_TEST);
      if (clouds.ready) clouds.draw({ tex: this.tex, prevVP: this.prevVP || this.VP, cut: st.cut || !this.prevVP, resH: this.h }, T2);
      const cl = clouds.ready && clouds.out ? { tCloudA: clouds.out.tex[0], tCloudB: clouds.out.tex[1] } : { tCloudA: this.black, tCloudB: this.far };
      const tex = { ...this.tex, ...cl, tSt: world.tSt };
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms);
      gl.viewport(0, 0, this.w, this.h);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.depthMask(false);
      this.pb.use(tex);
      fullscreen();
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
      if (lady) lady.draw(tex, st.self || [1, 0, 0, 0]);
      world.cull(this.fr, this.eye, 0, 2 * this.ty / this.h * (this.tier.lod || 0.6));
      world.opaque(tex);
      terrain.draw(tex, this.fr);
      if (st.extra) st.extra(tex);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      world.glass();
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      fx.draw(tex, this.eye, st.sprites || []);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.col.f);
      gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);
      this.post.run(this.col.tex[0], this.cw, this.ch, { sharp: 0.1 + 0.25 * (1 - T2.scale), bloom: 0.045, vig: 0.22, gain: st.gain, local: st.local });
      this.prevVP = this.VP;
      this.f++;
      void cap;
      void inv4;
      void sub;
      void len;
      void programs;
    }
    // 指の位置の下を番号で読む
    pick(nx, ny) {
      const s = nx * 2 - 1, t = 1 - ny * 2, k = [this.w / 5 / 2.2, this.h / 5 / 2.2];
      const M = new Float32Array([k[0], 0, 0, 0, 0, k[1], 0, 0, 0, 0, 1, 0, -s * k[0], -t * k[1], 0, 1]);
      const PM = mmul(M, this.VP);
      return this.world.pick(PM, frustum(PM));
    }
    cloudDepth(nx, ny) {
      const c = this.clouds;
      if (!c.out) return 1e9;
      const f = c.out;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f.f);
      const x = Math.min(c.w - 1, Math.floor(nx * c.w)), y = Math.min(c.h - 1, Math.floor((1 - ny) * c.h)), a = new Float32Array(4), b = new Float32Array(4);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, a);
      gl.readBuffer(gl.COLOR_ATTACHMENT1);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, b);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return a[3] < 0.6 ? b[0] / (1 - a[3]) : 1e9;
    }
  };

  // src/game/nav.js
  var Grid = class {
    constructor(g, d) {
      Object.assign(this, { n: g.n, lo: g.lo, c: g.c, u: g.u, d });
    }
    // いちばん近い物までの距離(m)。範囲の外は 99
    at(p) {
      const n = this.n, x = (p[0] - this.lo[0]) / this.c - 0.5, y = (p[1] - this.lo[1]) / this.c - 0.5, z = (p[2] - this.lo[2]) / this.c - 0.5;
      if (x < 0 || z < 0 || y < 0 || x >= n[0] - 1 || y >= n[1] - 1 || z >= n[2] - 1) return 99;
      const i = x | 0, j = y | 0, k = z | 0, fx = x - i, fy = y - j, fz = z - k, X = n[0], XY = X * n[1], o = k * XY + j * X + i, d = this.d;
      const a = lerp(lerp(d[o], d[o + 1], fx), lerp(d[o + X], d[o + X + 1], fx), fy), b = lerp(lerp(d[o + XY], d[o + XY + 1], fx), lerp(d[o + XY + X], d[o + XY + X + 1], fx), fy);
      return lerp(a, b, fz) * this.u;
    }
  };
  var Walk = class {
    // 平らな床の経路探し（A*）。床は x-z の升目
    constructor(w, h, lo, c, dist2) {
      this.w = w;
      this.h = h;
      this.lo = lo;
      this.c = c;
      this.d = dist2;
      this.R = 0.3;
    }
    cell(x, z) {
      return [clamp(Math.floor((x - this.lo[0]) / this.c), 0, this.w - 1), clamp(Math.floor((z - this.lo[1]) / this.c), 0, this.h - 1)];
    }
    pos(i) {
      return [this.lo[0] + (i % this.w + 0.5) * this.c, this.lo[1] + ((i / this.w | 0) + 0.5) * this.c];
    }
    clear(x, z) {
      const [a, b] = this.cell(x, z);
      return this.d[b * this.w + a];
    }
    free(x, z, R = this.R) {
      const [a, b] = this.cell(x, z);
      let best = -1, bd = 1e9;
      for (let r = 0; r < 60; r++) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const p = a + i, q = b + j;
          if (p < 0 || q < 0 || p >= this.w || q >= this.h) continue;
          const o = q * this.w + p;
          if (this.d[o] < R) continue;
          const d = i * i + j * j;
          if (d < bd) {
            bd = d;
            best = o;
          }
        }
        if (best >= 0 && r * r > bd) break;
      }
      if (best < 0) return [x, z];
      if (bd === 0) return [x, z];
      return this.pos(best);
    }
    line(a, b, R = this.R) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / (this.c * 0.6));
      for (let i = 1; i < n; i++) if (this.clear(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)) < R) return false;
      return true;
    }
    path(from, to) {
      const T2 = this.free(to[0], to[1]), F = this.free(from[0], from[1]);
      if (this.line(F, T2)) return [T2];
      const { w, h, d } = this, N2 = w * h;
      const g = new Float32Array(N2).fill(1e9), par = new Int32Array(N2).fill(-1), done = new Uint8Array(N2);
      const [fa, fb] = this.cell(...F), [ta, tb] = this.cell(...T2), s = fb * w + fa, t = tb * w + ta;
      const H2 = [];
      const push = (k, i2) => {
        let c2 = H2.push([k, i2]) - 1;
        while (c2 > 0) {
          const p = c2 - 1 >> 1;
          if (H2[p][0] <= H2[c2][0]) break;
          [H2[p], H2[c2]] = [H2[c2], H2[p]];
          c2 = p;
        }
      }, pop = () => {
        const r = H2[0], e = H2.pop();
        if (H2.length) {
          H2[0] = e;
          let c2 = 0;
          for (; ; ) {
            let l = c2 * 2 + 1;
            if (l >= H2.length) break;
            if (l + 1 < H2.length && H2[l + 1][0] < H2[l][0]) l++;
            if (H2[c2][0] <= H2[l][0]) break;
            [H2[l], H2[c2]] = [H2[c2], H2[l]];
            c2 = l;
          }
        }
        return r[1];
      };
      g[s] = 0;
      push(0, s);
      while (H2.length) {
        const i2 = pop();
        if (done[i2]) continue;
        done[i2] = 1;
        if (i2 === t) break;
        const x = i2 % w, y = i2 / w | 0;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
          if (!a && !b) continue;
          const p = x + a, q = y + b;
          if (p < 0 || q < 0 || p >= w || q >= h) continue;
          const o2 = q * w + p;
          if (done[o2] || d[o2] < this.R) continue;
          const c2 = g[i2] + Math.hypot(a, b) * (1 + 0.6 * clamp((0.6 - d[o2]) / 0.3));
          if (c2 < g[o2]) {
            g[o2] = c2;
            par[o2] = i2;
            push(c2 + Math.hypot(p - ta, q - tb), o2);
          }
        }
      }
      if (par[t] < 0) return [T2];
      const P = [T2];
      let i = par[t];
      const all = [];
      while (i !== s && i >= 0) {
        all.push(this.pos(i));
        i = par[i];
      }
      all.reverse();
      all.push(T2);
      let c = F, o = [];
      for (let k = 0; k < all.length; ) {
        let j = Math.min(all.length - 1, k + 160);
        while (j > k && !this.line(c, all[j])) j--;
        o.push(all[j]);
        c = all[j];
        k = j + 1;
      }
      void P;
      return o;
    }
  };
  function deckWalk() {
    const w = 28, h = 150, c = 0.1, lo = [-1.4, -7.5], d = new Float32Array(w * h);
    const box = [[-0.46, 2.4, 0.46, 5], [-0.46, -5, 0.46, -2.4], [-0.24, 1.11, 0.24, 1.59]];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = lo[0] + (i + 0.5) * c, z = lo[1] + (j + 0.5) * c;
      let m = Math.min(1.36 - Math.abs(x), 7 - Math.abs(z));
      for (const b of box) {
        const ex = Math.max(b[0] - x, x - b[2]), ez = Math.max(b[1] - z, z - b[3]);
        m = Math.min(m, ex > 0 && ez > 0 ? Math.hypot(ex, ez) : Math.max(ex, ez));
      }
      d[j * w + i] = Math.max(0, m);
    }
    return new Walk(w, h, lo, c, d);
  }
  function buildNav(J, raw) {
    const q = J.g;
    let o = 0;
    const cut = (g) => {
      const n = g.n[0] * g.n[1] * g.n[2], d = raw.subarray(o, o + n);
      o += n;
      return d;
    };
    const wd = cut(q[0]), f = new Float32Array(wd.length);
    for (let i = 0; i < wd.length; i++) f[i] = wd[i] * q[0].u;
    const walk = new Walk(q[0].n[0], q[0].n[2], [q[0].lo[0], q[0].lo[2]], q[0].c, f), near = new Grid(q[1], cut(q[1])), far = new Grid(q[2], cut(q[2]));
    return { walk, near, far, deck: deckWalk() };
  }

  // src/engine.js
  var Engine = class {
    constructor(canvas) {
      this.cv = canvas;
      this.up = [];
      this.ready = false;
      this.all = false;
      if (!initGL(canvas)) throw new Error("no-webgl2");
      this.r = new Renderer(canvas);
      this.net = new Net(new URL(".", document.baseURI));
    }
    progress() {
      const n = this.net;
      return n.total ? n.got / n.total : 0;
    }
    core() {
      return this.need ? Math.min(1, this.net.got / this.need) : 0;
    }
    async load() {
      const N2 = this.net, A = "assets/";
      const J = await N2.json(A + "scene.json");
      this.J = J;
      const Z = J.size, W2 = J.world;
      N2.total = Object.values(Z).reduce((a, b) => a + b, 0);
      const world = this.world = new World(W2), clouds = this.clouds = new Clouds(J.cloud), terrain = this.terrain = new Terrain(J.terr), post = this.post = new Post(), carSid = new Set(W2.st.map((s, i) => /^(observation_|star_globe|locomotive|tender|coach_)/.test(s.id) ? i : -1)), fx = this.fx = new Fx(W2.lights, carSid);
      this.env = new Env(J.sky);
      const stars = this.starMesh = new StarMesh();
      world.land = terrain;
      const R = this.r, tex = R.tex = {};
      R.init({ world, clouds, terrain, post, fx, tex, lady: null });
      for (const x of [R, world, clouds, terrain, fx, post, stars]) x.programs();
      stars.init();
      const pat = makePatterns(512);
      tex.tPat = pat.tex;
      tex.tN3 = makeNoise(64);
      world.init(pat);
      fx.init();
      post.init();
      const files = [];
      for (let i = 0; i < W2.files.length / 2; i++) files.push({ n: `g${String(i).padStart(2, "0")}.bin`, raw: W2.files[i * 2 + 1], ch: world.chunks.filter((c) => c.f === i) });
      const rank = (f) => Math.min(...f.ch.map((c) => c.g === 3 ? 0.5 : c.g)) * 100 + Math.min(...f.ch.map((c) => c.d0 = Math.hypot(c.b[0], c.b[2]) / 1e3));
      files.sort((a, b) => rank(a) - rank(b));
      const first = files.filter((f) => f.ch.some((c) => c.g === 0 || c.g === 3));
      this.need = N2.got + [...first.map((f) => f.n), "princess.bin", "sky.bin", "cirrus.jpg", "c0.bin", "c1.bin", "c2.bin", "bil.bin", "terr.bin", "pano_a.jpg", "pano_n.jpg", "ground.jpg", "nav.bin", "semantics.json"].reduce((a, n) => a + (Z[n] || 0), 0);
      const chunkFile = async (f) => {
        const b = await N2.bytes(A + f.n, Z[f.n]);
        const d = await N2.job("chunks", b, f.raw, { list: f.ch.map((c) => ({ o: c.o, nv: c.nv, ni: c.ni, g: c.g })) });
        f.ch.forEach((c, i) => this.up.push(() => world.upload(c, d[i])));
      };
      const pSky = (async () => {
        const b = await N2.bytes(A + "sky.bin"), u = await N2.job("raw", b, J.sky.na * J.sky.ny * J.sky.el.length * 8);
        tex.tSky = tex3D({ w: J.sky.na, h: J.sky.ny, d: J.sky.el.length, i: gl.RGBA16F, f: gl.RGBA, y: gl.HALF_FLOAT, data: new Uint16Array(u.buffer) });
        const im = await N2.image(A + "cirrus.jpg");
        tex.tCirrus = tex2D({ data: im, wrap: gl.REPEAT, wrapT: gl.CLAMP_TO_EDGE });
      })();
      const pLady = (async () => {
        const b = await N2.bytes(A + "princess.bin");
        const L = this.lady = new Lady(b.buffer);
        L.programs();
        L.init();
      })();
      const pCloud = Promise.all([...J.cloud.grids.map(async (g) => N2.job("field", await N2.bytes(A + g.f), g.raw, { n: g.n, q: g.q, b16: g.b16 })), N2.bytes(A + "bil.bin").then((b) => N2.job("field", b, J.cloud.bil ** 3, { n: [J.cloud.bil, J.cloud.bil, J.cloud.bil], q: 1, b16: 0 }))]).then((d) => clouds.start(d.slice(0, 3), d[3]));
      const pTerr = (async () => {
        const [d, a, n, g] = await Promise.all([N2.bytes(A + "terr.bin").then((b) => N2.job("terrain", b, J.terr.raw, { list: J.terr.chunks.map((c) => ({ o: c.o, nv: c.nv, ni: c.ni })) })), N2.image(A + "pano_a.jpg"), N2.image(A + "pano_n.jpg"), N2.image(A + "ground.jpg")]);
        const o = { mips: true, aniso: 4, wrap: gl.REPEAT, wrapT: gl.CLAMP_TO_EDGE };
        const big = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 8192);
        void big;
        tex.tPA = tex2D({ data: a, ...o });
        tex.tPN = tex2D({ data: n, ...o });
        tex.tGr = tex2D({ data: g, mips: true, aniso: 4 });
        terrain.add(d);
      })();
      const pNav = (async () => {
        this.nav = buildNav(J.nav, await N2.job("raw", await N2.bytes(A + "nav.bin"), J.nav.raw));
        this.sem = await N2.json(A + "semantics.json");
      })();
      await Promise.all([pNav, pSky, pLady, pCloud, pTerr, ...first.map(chunkFile)]);
      this.r.lady = this.lady;
      this.ready = true;
      const rest = files.filter((f) => !first.includes(f));
      this.bg = (async () => {
        for (let i = 0; i < rest.length; i += 3) await Promise.all(rest.slice(i, i + 3).map(chunkFile));
        this.up.push(() => {
          this.all = true;
        });
      })();
      this.bg.catch((e) => {
        this.err = e;
        console.warn("遠景の取り寄せに失敗", e.message);
      });
      void toHalf;
      return this;
    }
    pump(ms = 4) {
      const t = performance.now();
      while (this.up.length && performance.now() - t < ms) this.up.shift()();
    }
    compiled() {
      return programs.every((p) => p.ready());
    }
    finish() {
      for (const p of programs) p.finish();
    }
  };

  // princess/rig.js
  var GESTURES = { wave: 2.4, light: 1.1, ring: 1.2, cheer: 1.6, twirl: 1.8, point: 2, pet: 2.2, laugh: 1.5, wonder: 2 };
  var PI = Math.PI;
  var TAU2 = PI * 2;
  var D = PI / 180;
  var { sin, cos, sqrt, abs, min, max, exp, atan2, hypot, floor } = Math;
  var clamp2 = (x, a, b) => x < a ? a : x > b ? b : x;
  var lerp2 = (a, b, t) => a + (b - a) * t;
  var sm = (a, b, x) => {
    const t = clamp2((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  var sm5 = (t) => {
    t = clamp2(t, 0, 1);
    return t * t * t * (t * (6 * t - 15) + 10);
  };
  var frac = (x) => x - floor(x);
  var wrap2 = (a) => {
    a = (a + PI) % TAU2;
    return (a < 0 ? a + TAU2 : a) - PI;
  };
  var ease2 = (tau, dt) => 1 - exp(-dt / tau);
  var qset = (o, i, x, y, z, w) => {
    o[i] = x;
    o[i + 1] = y;
    o[i + 2] = z;
    o[i + 3] = w;
  };
  var qmul = (o, k, a, i, b, j) => {
    const ax = a[i], ay = a[i + 1], az = a[i + 2], aw = a[i + 3], bx = b[j], by = b[j + 1], bz = b[j + 2], bw = b[j + 3];
    o[k] = aw * bx + ax * bw + ay * bz - az * by;
    o[k + 1] = aw * by - ax * bz + ay * bw + az * bx;
    o[k + 2] = aw * bz + ax * by - ay * bx + az * bw;
    o[k + 3] = aw * bw - ax * bx - ay * by - az * bz;
  };
  var qmulc = (o, k, a, i, b, j) => {
    const ax = -a[i], ay = -a[i + 1], az = -a[i + 2], aw = a[i + 3], bx = b[j], by = b[j + 1], bz = b[j + 2], bw = b[j + 3];
    o[k] = aw * bx + ax * bw + ay * bz - az * by;
    o[k + 1] = aw * by - ax * bz + ay * bw + az * bx;
    o[k + 2] = aw * bz + ax * by - ay * bx + az * bw;
    o[k + 3] = aw * bw - ax * bx - ay * by - az * bz;
  };
  var qnorm = (o, i) => {
    const l = 1 / sqrt(o[i] * o[i] + o[i + 1] * o[i + 1] + o[i + 2] * o[i + 2] + o[i + 3] * o[i + 3]);
    o[i] *= l;
    o[i + 1] *= l;
    o[i + 2] *= l;
    o[i + 3] *= l;
  };
  var qrot = (o, k, q, i, x, y, z) => {
    const qx = q[i], qy = q[i + 1], qz = q[i + 2], qw = q[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    o[k] = x + qw * tx + qy * tz - qz * ty;
    o[k + 1] = y + qw * ty + qz * tx - qx * tz;
    o[k + 2] = z + qw * tz + qx * ty - qy * tx;
  };
  var qrotc = (o, k, q, i, x, y, z) => {
    const qx = -q[i], qy = -q[i + 1], qz = -q[i + 2], qw = q[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    o[k] = x + qw * tx + qy * tz - qz * ty;
    o[k + 1] = y + qw * ty + qz * tx - qx * tz;
    o[k + 2] = z + qw * tz + qx * ty - qy * tx;
  };
  var qeul = (o, i, x, y, z) => {
    const a = cos(x / 2), b = sin(x / 2), c = cos(y / 2), d = sin(y / 2), e = cos(z / 2), f = sin(z / 2);
    o[i] = c * b * e + d * a * f;
    o[i + 1] = d * a * e - c * b * f;
    o[i + 2] = c * a * f - d * b * e;
    o[i + 3] = c * a * e + d * b * f;
  };
  var qnlerp = (o, k, a, i, b, j, t) => {
    const s = a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3] < 0 ? -t : t, u = 1 - t;
    for (let q = 0; q < 4; q++) o[k + q] = a[i + q] * u + b[j + q] * s;
    qnorm(o, k);
  };
  var M9 = new Float64Array(9);
  var F1 = new Float64Array(9);
  var F2 = new Float64Array(9);
  var frame = (m, dx, dy, dz, nx, ny, nz) => {
    let l = 1 / (hypot(dx, dy, dz) || 1);
    dx *= l;
    dy *= l;
    dz *= l;
    let k = nx * dx + ny * dy + nz * dz;
    nx -= k * dx;
    ny -= k * dy;
    nz -= k * dz;
    l = 1 / (hypot(nx, ny, nz) || 1e-9);
    nx *= l;
    ny *= l;
    nz *= l;
    m[0] = dx;
    m[3] = dy;
    m[6] = dz;
    m[1] = nx;
    m[4] = ny;
    m[7] = nz;
    m[2] = dy * nz - dz * ny;
    m[5] = dz * nx - dx * nz;
    m[8] = dx * ny - dy * nx;
  };
  var mT = (o, a, b) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c * 3] + a[r * 3 + 1] * b[c * 3 + 1] + a[r * 3 + 2] * b[c * 3 + 2];
  };
  var m2q = (o, i, m) => {
    const t = m[0] + m[4] + m[8];
    let s;
    if (t > 0) {
      s = 0.5 / sqrt(t + 1);
      o[i + 3] = 0.25 / s;
      o[i] = (m[7] - m[5]) * s;
      o[i + 1] = (m[2] - m[6]) * s;
      o[i + 2] = (m[3] - m[1]) * s;
    } else if (m[0] > m[4] && m[0] > m[8]) {
      s = 2 * sqrt(max(1e-12, 1 + m[0] - m[4] - m[8]));
      o[i + 3] = (m[7] - m[5]) / s;
      o[i] = 0.25 * s;
      o[i + 1] = (m[1] + m[3]) / s;
      o[i + 2] = (m[2] + m[6]) / s;
    } else if (m[4] > m[8]) {
      s = 2 * sqrt(max(1e-12, 1 + m[4] - m[0] - m[8]));
      o[i + 3] = (m[2] - m[6]) / s;
      o[i] = (m[1] + m[3]) / s;
      o[i + 1] = 0.25 * s;
      o[i + 2] = (m[5] + m[7]) / s;
    } else {
      s = 2 * sqrt(max(1e-12, 1 + m[8] - m[0] - m[4]));
      o[i + 3] = (m[3] - m[1]) / s;
      o[i] = (m[2] + m[6]) / s;
      o[i + 1] = (m[5] + m[7]) / s;
      o[i + 2] = 0.25 * s;
    }
    qnorm(o, i);
  };
  var T = new Float64Array(32);
  var V = new Float64Array(24);
  var NX = 10;
  var WO = 13;
  var CI = 14;
  var CF = 15;
  var CT = 16;
  var CL = 17;
  var AN = 18;
  var Rig = class {
    constructor(meta) {
      const B = meta.bones, n = B.length;
      this.n = n;
      this.names = B.map((b) => b.name);
      const ix = this.ix = /* @__PURE__ */ Object.create(null);
      B.forEach((b, i) => ix[b.name] = i);
      this.par = Int16Array.from(B, (b) => b.parent == null ? -1 : ix[b.parent]);
      this.rest = new Float64Array(n * 3);
      B.forEach((b, i) => this.rest.set(b.rest, i * 3));
      this.off = new Float64Array(n * 3);
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) this.off[i * 3 + k] = this.rest[i * 3 + k] - (this.par[i] >= 0 ? this.rest[this.par[i] * 3 + k] : 0);
      this.Q = new Float64Array(n * 4);
      this.P = new Float64Array(n * 3);
      this.L = new Float64Array(n * 4);
      this.sc = new Float64Array(n).fill(1);
      for (let i = 0; i < n; i++) this.L[i * 4 + 3] = this.Q[i * 4 + 3] = 1;
      this.pal = new Float32Array(n * 12);
      this.arm = meta.rig.armDeg * D;
      this.lidMax = meta.rig.lidMax * D;
      const R = (k) => B[ix[k]].rest, ds = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      this.L1 = ds(R("thighL"), R("shinL"));
      this.L2 = ds(R("shinL"), R("footL"));
      this.A1 = ds(R("upperarmL"), R("forearmL"));
      this.A2 = ds(R("forearmL"), R("handL"));
      this.hipH = R("hips")[1];
      this.thY = R("thighL")[1];
      this.hipX = R("thighL")[0];
      this.S = meta.rig.scale;
      const fo = R("footL"), to = R("toeL"), S = this.S;
      this.ankH = fo[1];
      this.heel = [0, -fo[1], -0.0325 * S - fo[2]];
      this.ball = [to[0] - fo[0], -fo[1], to[2] - fo[2]];
      const I = (k) => ix[k];
      this.b = { hips: I("hips"), spine: I("spine"), chest: I("chest"), neck: I("neck"), head: I("head") };
      this.s = ["L", "R"].map((c, k) => {
        const o = { g: k ? -1 : 1 };
        for (const m of ["eye", "lid", "lidh", "lolid", "brow", "mouth", "shoulder", "upperarm", "upperarmh", "forearm", "forearmh", "twist", "hand", "index1", "index2", "fing1", "fing2", "thumb", "thigh", "shin", "shinh", "foot", "toe"]) o[m] = I(m + c);
        return o;
      });
      const C2 = meta.rig.chains;
      this.nSk = meta.rig.skirt.n;
      this.ch = [];
      const g9 = 9.8;
      const add2 = (key, bones, pin, o) => {
        const r = C2[key], m = r.length, c = { key, m, bones, pin, r: new Float64Array(r.flat()), p: new Float64Array(m * 3), v: new Float64Array(m * 3), q: new Float64Array(m * 3), g: new Float64Array(m * 3), len: new Float64Array(m), k: new Float64Array(m), FR: new Float64Array(9 * bones.length), sit: null, ...o };
        let l = 0;
        for (let j = 1; j < m; j++) {
          c.len[j] = ds(r[j], r[j - 1]);
          l += c.len[j];
          c.k[j] = g9 / l * o.stiff;
        }
        c.tot = l;
        this.ch.push(c);
        return c;
      };
      const bl = (pre, m) => Array.from({ length: m }, (_, j) => ix[pre + "_" + j]);
      this.sk = [];
      for (let c = 0; c < this.nSk; c++) this.sk.push(add2("sk" + c, bl("sk" + c, 4), "hips", { kind: 0, stiff: 3.6, z: 0.42, c1: 0.55, c2: 0.02, id: c, az: c * TAU2 / this.nSk }));
      this.cp = ["L", "C", "R"].map((s, i) => add2("cp" + s, bl("cp" + s, 4), "chest", { kind: 1, stiff: 1.25, z: 0.26, c1: 0.85, c2: 0.05, id: i }));
      this.hb = ["L", "C", "R"].map((s, i) => add2("hb" + s, bl("hb" + s, 4), "head", { kind: 2, stiff: 1.9, z: 0.3, c1: 0.75, c2: 0.045, id: i }));
      this.hf = ["L", "R"].map((s, i) => add2("hf" + s, bl("hf" + s, 3), "head", { kind: 3, stiff: 2.3, z: 0.34, c1: 0.6, c2: 0.035, id: i }));
      this._sitShape();
      for (const c of this.ch) for (let j = 0; j < c.bones.length; j++) {
        this._chainFrame(c, j, c.r, F1, true);
        c.FR.set(F1, j * 9);
      }
      this.foot = [0, 1].map((k) => ({ g: k ? -1 : 1, st: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, strike: 0, s: 0, dur: 0.3, p: 0, a: new Float64Array(3), a0: new Float64Array(3), y0: 0, yaw0: 0, pitch0: 0, tx: 0, ty: 0, tz: 0, tyaw: 0, toe: 0, first: true, gy: 0 }));
      this.A = [new Float64Array(AN), new Float64Array(AN)];
      this.At = [new Float64Array(AN), new Float64Array(AN)];
      this.Ab = new Float64Array(AN);
      this.blink = 0;
      this.smile = 0.35;
      this.time = 0;
      this.rs = 7;
      this.cap = new Float64Array(7 * 8);
      this.place(0, 0, 0, 0);
    }
    _rnd() {
      this.rs = this.rs * 16807 % 2147483647;
      return this.rs / 2147483647;
    }
    place(x, y, z, h) {
      this.x = x;
      this.y = y;
      this.z = z;
      this.h = this.hs = h;
      this.vx = this.vz = 0;
      this.vs = 0;
      this.yr = 0;
      this.acc = 0;
      this.ph = 0.25;
      this.mov = false;
      this.sit = 0;
      this.lookY = this.lookP = 0;
      this.eyeY = this.eyeP = 0;
      this.lean = 0;
      this.roll = 0;
      this.crouch = 0;
      this.hop = 0;
      this.pelY = null;
      this.gname = null;
      this.twirl = 0;
      this.run = 0;
      this.blinkT = 1.2;
      this.sacT = 1;
      this.sacY = this.sacP = 0;
      this.tip = 0;
      this.exc = 0;
      this.eyec = 0;
      this.init = true;
      this.resetCloth = true;
      const c = cos(h), s = sin(h);
      for (const f of this.foot) {
        const w = this.hipX * 0.95 * f.g;
        f.st = 0;
        f.x = x + c * w;
        f.z = z - s * w;
        f.y = f.gy = y;
        f.yaw = h + f.g * 7 * D;
        f.pitch = 0;
        f.s = 0;
        f.toe = 0;
      }
      this.update(1 / 60, { x, y, z, heading: h, speed: 0, groundY: null, look: null, wind: null, pose: "stand", seatH: 0, gesture: null, mood: 0.3 });
      for (const a of [0, 1]) this.A[a].set(this.At[a]);
    }
    /** 乗り物が動いた分だけ、足と布の記憶ごと運ぶ（世界座標のまま列車に乗せる時、update の前に呼ぶ） */
    carry(dx, dy, dz, dyaw = 0, cx = this.x, cz = this.z) {
      const c = cos(dyaw), s = sin(dyaw), mv = (a, i) => {
        const x = a[i] - cx, z = a[i + 2] - cz;
        a[i] = cx + c * x + s * z + dx;
        a[i + 1] += dy;
        a[i + 2] = cz - s * x + c * z + dz;
      }, rv = (a, i) => {
        const x = a[i], z = a[i + 2];
        a[i] = c * x + s * z;
        a[i + 2] = -s * x + c * z;
      };
      for (const f of this.foot) {
        V[0] = f.x;
        V[1] = f.y;
        V[2] = f.z;
        mv(V, 0);
        f.x = V[0];
        f.y = V[1];
        f.z = V[2];
        f.gy += dy;
        f.y0 += dy;
        f.ty += dy;
        V[0] = f.tx;
        V[1] = 0;
        V[2] = f.tz;
        mv(V, 0);
        f.tx = V[0];
        f.tz = V[2];
        mv(f.a0, 0);
        mv(f.a, 0);
        f.yaw += dyaw;
        f.yaw0 += dyaw;
        f.tyaw += dyaw;
      }
      for (const k of this.ch) for (let j = 0; j < k.m; j++) {
        mv(k.p, j * 3);
        rv(k.v, j * 3);
      }
      V[0] = this.x;
      V[1] = this.y;
      V[2] = this.z;
      mv(V, 0);
      this.x = V[0];
      this.y = V[1];
      this.z = V[2];
      this.h += dyaw;
      this.hs += dyaw;
      rv(V, 0);
      V[0] = this.vx;
      V[2] = this.vz;
      rv(V, 0);
      this.vx = V[0];
      this.vz = V[2];
      if (this.pelY != null) this.pelY += dy;
    }
    update(dt, ctl) {
      dt = clamp2(dt || 1 / 60, 1 / 240, 1 / 15);
      const y0 = ctl.y || 0, sitT = ctl.pose === "sit" ? 1 : 0, gY = ctl.groundY || (() => y0), mood = ctl.mood == null ? 0.3 : ctl.mood;
      let speed = max(0, ctl.speed || 0);
      let dx = ctl.x - this.x, dz = ctl.z - this.z;
      const dd = hypot(dx, dz), dy = y0 - this.y;
      if (!this.init && (dd > 1.5 || abs(dy) > 2)) {
        this.init = true;
        this.place(ctl.x, y0, ctl.z, ctl.heading);
        dx = dz = 0;
      } else if (!this.init && (dd / dt > speed * 1.6 + 0.7 || sitT && this.sit > 0.6)) {
        this.carry(dx, sitT ? dy : 0, dz, sitT ? wrap2(ctl.heading - this.h) : 0);
        dx = dz = 0;
      }
      this.init = false;
      this.x = ctl.x;
      this.y = y0;
      this.z = ctl.z;
      this.time += dt;
      const t = this.time;
      const kv = ease2(0.07, dt), ovs = this.vs;
      this.vx += (dx / dt - this.vx) * kv;
      this.vz += (dz / dt - this.vz) * kv;
      if (!(speed > 0) && dd < 1e-7) {
        this.vx *= 1 - kv;
        this.vz *= 1 - kv;
      }
      this.vs += (speed - this.vs) * kv;
      speed = this.vs;
      this.acc += ((this.vs - ovs) / dt - this.acc) * ease2(0.12, dt);
      const oh = this.hs, dh = wrap2(ctl.heading - this.hs);
      this.hs += dh * ease2(0.085, dt);
      this.h = ctl.heading;
      this.yr += ((this.hs - oh) / dt - this.yr) * ease2(0.06, dt);
      this.sit += (sitT - this.sit) * ease2(0.13, dt);
      if (abs(sitT - this.sit) < 2e-3) this.sit = sitT;
      const sit = this.sit;
      const G2 = ctl.gesture, gn = G2 && GESTURES[G2.name] ? G2.name : null, gt = G2 ? G2.t : 0, gl2 = gn ? GESTURES[gn] : 1;
      if (gn !== this.gname) {
        this.gname = gn;
        if (gn) {
          this.gside = 1;
          if (G2.target) {
            const s = this._loc(G2.target, V, 0);
            this.gside = V[0] > 0.06 ? 0 : 1;
          }
        }
      }
      const env = gn ? sm(0, 0.22 * gl2, gt) * (1 - sm(gl2 * 0.78, gl2, gt)) : 0;
      let crouch = 0, hop = 0, tw = 0, tip = 0, excite = 0, closed = 0, twr = 0, smile = lerp2(0.3, 0.85, mood), browUp = 0.12 * mood;
      if (gn === "twirl") {
        tw = TAU2 * sm5((gt - 0.08) / (gl2 - 0.16));
        twr = (tw - (this.twirl || 0)) / dt;
        tip = sm(0, 0.25, gt) * (1 - sm(gl2 - 0.3, gl2, gt));
        smile = 0.9;
        excite = 0.5 * env;
      }
      if (gn === "pet") {
        crouch = env;
        smile = 0.95;
        browUp = 0.9 * env;
      }
      if (gn === "cheer") {
        const a = (gt - 0.28) / 0.52;
        hop = a > 0 && a < 1 ? 0.115 * 4 * a * (1 - a) : 0;
        crouch = 0.22 * (sm(0.05, 0.22, gt) * (1 - sm(0.24, 0.34, gt)) + sm(0.76, 0.86, gt) * (1 - sm(0.9, 1.25, gt)));
        smile = 1;
        browUp = 0.8 * env;
        excite = env;
      }
      if (gn === "laugh") {
        closed = sm(0.1, 0.3, gt) * (1 - sm(gl2 - 0.35, gl2 - 0.1, gt));
        smile = 1;
        excite = env * 0.6;
      }
      if (gn === "wonder") {
        browUp = 1 * env;
        tip = 0.35 * env;
        smile = 0.75;
      }
      if (gn === "light") {
        browUp = 0.6 * env;
        smile = 0.75;
        tip = 0.5 * sm(0.2, 0.45, gt) * (1 - sm(0.8, 1.05, gt));
      }
      if (gn === "wave" || gn === "point") smile = max(smile, 0.8);
      if (gn === "ring") {
        tip = 0.6 * sm(0.05, 0.35, gt) * (1 - sm(0.4, 0.6, gt));
        crouch = 0.1 * sm(0.42, 0.62, gt) * (1 - sm(0.75, 1.05, gt));
      }
      this.twirl = gn === "twirl" ? tw : 0;
      const kc = ease2(0.05, dt);
      this.crouch += (crouch - this.crouch) * kc;
      this.hop = hop;
      this.tip += (tip - this.tip) * kc;
      this.exc += (excite - this.exc) * kc;
      this.smile += (smile - this.smile) * ease2(0.12, dt);
      this.brow = (this.brow || 0) + (browUp - (this.brow || 0)) * ease2(0.09, dt);
      const hd = this.hs + tw, sh2 = sin(hd), ch = cos(hd);
      this.hd = hd;
      this._gait(dt, speed, gY, hd, this.yr + twr, sit, gn === "twirl" && gt < gl2 - 0.12);
      const w = TAU2 * this.ph, vf = this.mov && sit < 0.5 ? clamp2(speed / 1.25, 0, 1.15) : 0;
      this.vf = (this.vf || 0) + (vf - (this.vf || 0)) * ease2(0.1, dt);
      const f = this.vf, r = this.run, br = 0.5 - 0.5 * cos(t * TAU2 / 3.6), id = 1 - min(1, f * 1.3), sw = sin(t * TAU2 / 5.2);
      this.lean += (clamp2(this.acc * 0.03, -0.14, 0.14) + f * 0.035 + r * 0.1 - this.lean) * ease2(0.1, dt);
      this.roll += (clamp2(-this.yr * speed * 0.035, -0.12, 0.12) - this.roll) * ease2(0.1, dt);
      const cr = this.crouch * (1 - sit), fL = this.foot[0], fR = this.foot[1];
      const gref = 0.5 * (fL.gy + fR.gy);
      const lat = (1 - sit) * (0.0125 * f * sin(w - 0.3) + id * (0.013 * sw * (1 - this.exc))), bob = (1 - r) * -0.012 * f * cos(2 * (w - 0.5)) + r * -0.026 * cos(2 * (w - 1.3));
      let py = gref + this.hipH - 7e-3 - 0.03 * f - 0.022 * r + bob + id * 22e-4 * br - cr * 0.255 + this.tip * 0.03 + hop, fwd = (1 - sit) * (cr * -0.03 + f * 0.012);
      const px = this.x + ch * lat + sh2 * fwd, pz = this.z - sh2 * lat + ch * fwd;
      if (sit < 0.999) for (let k = 0; k < 2; k++) {
        const ft = this.foot[k];
        if (ft.st === 0 || sit > 0) {
          const hx = px + ch * this.hipX * ft.g, hz2 = pz - sh2 * this.hipX * ft.g, h2 = (hx - ft.a[0]) ** 2 + (hz2 - ft.a[2]) ** 2, Lm = (this.L1 + this.L2) * 0.9975, lim = ft.a[1] + hop + sqrt(max(0.01, Lm * Lm - h2)) + (this.hipH - this.thY);
          const kk = 4e-3, d = (py - lim) / kk;
          py = d > 8 ? lim : d < -8 ? py : py - kk * Math.log(1 + exp(d));
          if (ft.st === 0 && !hop && py < gref + this.hipH - 0.16 - cr * 0.3 && sit < 0.1) ft.force = true;
        }
      }
      const seat = y0 + (ctl.seatH || 0.42), pys = seat + 0.078;
      py = lerp2(py, pys, sit);
      {
        const b0 = py - hop;
        if (this.pelY == null || this.resetCloth) this.pelY = b0;
        const d = b0 - this.pelY, mx = dt * (1.15 + 1.2 * sit + (this.crouch > 0.02 ? 1.2 : 0));
        this.pelY += clamp2(d, -mx * 1.7, mx);
        py = this.pelY + hop;
      }
      const b = this.b, L = this.L, Q2 = this.Q, P = this.P, O = this.off;
      qeul(L, 0, 0, hd, 0);
      qeul(T, 0, this.lean * 0.45 + cr * 0.34 + 0.02 - 0.05 * sit, -0.105 * f * cos(w - 0.1) - 0.03 * id * sin(t * 0.9) * (1 - sit), this.roll * 0.5 + 0.045 * f * sin(w - 0.15) + 0.024 * id * sw * (1 - sit));
      qmul(Q2, b.hips * 4, L, 0, T, 0);
      P[b.hips * 3] = px;
      P[b.hips * 3 + 1] = py;
      P[b.hips * 3 + 2] = pz;
      let ly = 0, lp = 0, le = 0;
      if (ctl.look) {
        V[0] = ctl.look[0] - px;
        V[1] = ctl.look[1] - (py + 0.52 * this.S / 1.15);
        V[2] = ctl.look[2] - pz;
        ly = wrap2(atan2(V[0], V[2]) - hd);
        lp = -atan2(V[1], hypot(V[0], V[2]));
        if (abs(ly) > 2.3) ly = 0, lp *= 0.3;
        le = 1;
      }
      if (gn === "wonder") lp = lerp2(lp, min(lp, -0.36), env);
      if (gn === "pet" && G2.target) {
        this._loc(G2.target, V, 0);
        ly = atan2(V[0], V[2]);
        lp = lerp2(lp, 0.14, env);
      } else if (gn === "pet") lp = lerp2(lp, 0.14, env);
      if ((gn === "light" || gn === "point") && G2.target) {
        this._loc(G2.target, V, 0);
        ly = clamp2(atan2(V[0], V[2]), -1.3, 1.3);
        lp = clamp2(-atan2(V[1] - 1.15, hypot(V[0], V[2])), -0.6, 0.5);
      } else if (gn === "ring") lp = lerp2(lp, -0.45, env);
      if (gn === "twirl") {
        ly = 0;
        lp = 0;
      }
      ly = clamp2(ly, -1.15, 1.15);
      lp = clamp2(lp, -0.75, 0.7);
      this.lookY += (ly - this.lookY) * ease2(0.13, dt);
      this.lookP += (lp - this.lookP) * ease2(0.13, dt);
      this.sacT -= dt;
      if (this.sacT < 0) {
        this.sacT = 0.7 + this._rnd() * 2.4;
        const k = ctl.look ? 0.35 : 1;
        this.sacY = (this._rnd() - 0.5) * 0.3 * k;
        this.sacP = (this._rnd() - 0.5) * 0.12 * k;
      }
      const Y = this.lookY, Pp = this.lookP, c2 = cos(2 * w - 0.9), ex = this.exc, ljump = gn === "laugh" ? sin(gt * TAU2 * 3.6) * env : 0;
      const S = (i, x, y, z) => {
        qeul(T, 0, x, y, z);
        qmul(Q2, b[i] * 4, Q2, (i === "spine" ? b.hips : i === "chest" ? b.spine : i === "neck" ? b.chest : b.neck) * 4, T, 0);
        const p = i === "spine" ? b.hips : i === "chest" ? b.spine : i === "neck" ? b.chest : b.neck, k = b[i];
        qrot(V, 0, Q2, p * 4, O[k * 3], O[k * 3 + 1], O[k * 3 + 2]);
        P[k * 3] = P[p * 3] + V[0];
        P[k * 3 + 1] = P[p * 3 + 1] + V[1];
        P[k * 3 + 2] = P[p * 3 + 2] + V[2];
      };
      let chx = 0, chy = 0, chz = 0;
      if (gn === "light" || gn === "point") {
        const g = this.gside ? -1 : 1;
        chy = -g * 0.16 * env;
        chz = -g * 0.05 * env;
      }
      if (gn === "wave") {
        const g = this.gside ? -1 : 1;
        chz = g * 0.05 * env;
        chx = -0.02 * env;
      }
      if (gn === "cheer") chx = -0.13 * env * (hop > 0 ? 1 : 0.5);
      if (gn === "wonder") chx = -0.07 * env;
      if (gn === "ring") {
        chx = -0.1 * sm(0.05, 0.35, gt) * (1 - sm(0.42, 0.6, gt)) + 0.1 * sm(0.42, 0.6, gt) * (1 - sm(0.8, 1.1, gt));
      }
      if (gn === "laugh") chx = 0.05 * env;
      S("spine", this.lean * 0.35 + cr * 0.22 + 0.01 + 0.014 * f * cos(2 * w - 0.6) - 0.018 * br * id + chx * 0.4 + 0.05 * sit, 0.085 * f * cos(w - 0.18) + Y * 0.06 + chy * 0.4, -this.roll * 0.2 - 0.036 * f * sin(w - 0.2) - 0.022 * id * sw * (1 - sit) + chz * 0.5);
      P[b.chest * 3 + 1] += 0;
      S("chest", this.lean * 0.1 + cr * 0.12 - 0.012 + 0.017 * f * c2 - 0.03 * br * id + chx * 0.6, 0.105 * f * cos(w - 0.28) + Y * 0.13 + chy * 0.6, -0.028 * f * sin(w - 0.3) - 0.018 * id * sw + chz * 0.5);
      const tilt = 0.05 * sin(t * 0.83) * id + 0.06 * mood * sin(t * 0.47 + 1) * id + (gn === "wave" ? (this.gside ? -0.1 : 0.1) * env : 0) + (gn === "laugh" ? 0.1 * env : 0) + (gn === "wonder" ? 0.07 * env : 0);
      S("neck", -(this.lean * 0.45 + cr * 0.35) * 0.5 - 0.015 * f * cos(2 * w - 1.2) + 0.02 * br * id + Pp * 0.3, -0.04 * f * cos(w - 0.32) + Y * 0.32, tilt * 0.35);
      S("head", -(this.lean * 0.45 + cr * 0.35) * 0.5 - 0.022 * f * cos(2 * w - 1.6) + 0.02 * br * id + Pp * 0.5 + ljump * 0.035 - 0.04 * ex, -0.036 * f * cos(w - 0.42) + Y * 0.36, tilt * 0.65 - this.roll * 0.3);
      this.blinkT -= dt;
      if (gn && gn !== "laugh" && env > 0.3 && this.blinkT < 0.12 && this.blinkT > 0) this.blinkT = 0.12;
      if (this.blinkT < -0.2) this.blinkT = 1.6 + this._rnd() * 3.2;
      const bt = -this.blinkT, bl = bt > 0 ? bt < 0.07 ? bt / 0.07 : max(0, 1 - (bt - 0.07) / 0.12) : 0;
      this.eyec += (closed - this.eyec) * ease2(0.05, dt);
      this.blink = max(sm(0, 1, bl), this.eyec);
      const eY = clamp2(Y * 0.13 / 0.87 * 1 + this.sacY * (1 - 0.6 * f), -0.34, 0.34), eP = clamp2(Pp * 0.22 + this.sacP, -0.24, 0.24);
      this.eyeY += (eY - this.eyeY) * ease2(0.025, dt);
      this.eyeP += (eP - this.eyeP) * ease2(0.025, dt);
      const hq = b.head * 4, Sm = this.smile, cl = clamp2(this.blink * 1 + 0.05 * Sm + clamp2(this.eyeP, -0.1, 0.2) * 0.35 - 0.07 * this.brow, -0.1, 1), lo = (0.05 + 0.13 * Sm * Sm + 0.1 * this.eyec) * (1 - 0), full = this.lidMax * (1 - lo * 0.62);
      for (const s of this.s) {
        const set = (i, x, y, z, sc, ox, oy, oz) => {
          qeul(T, 0, x, y, z);
          qmul(Q2, i * 4, Q2, hq, T, 0);
          qrot(V, 0, Q2, hq, O[i * 3] + ox, O[i * 3 + 1] + oy, O[i * 3 + 2] + oz);
          const p = b.head * 3;
          P[i * 3] = P[p] + V[0];
          P[i * 3 + 1] = P[p + 1] + V[1];
          P[i * 3 + 2] = P[p + 2] + V[2];
          this.sc[i] = sc;
        };
        set(s.eye, this.eyeP, this.eyeY, 0, 1 - 0.075 * sm(0.3, 0.95, cl), 0, 0, 0);
        set(s.lid, cl * full, 0, 0, 1 + 0.022 * max(0, cl), 0, 0, 0);
        set(s.lidh, cl * full * 0.5, 0, 0, 1 + 0.075 * sin(PI * clamp2(cl, 0, 1) * 0.5), 0, 0, 0);
        set(s.lolid, -this.lidMax * lo * 0.62, 0, 0, 1.004, 0, 0, 0);
        set(s.brow, 0, 0, -s.g * 0.15 * this.brow, 1, 0, 55e-4 * this.brow + 12e-4 * Sm, 0);
        const m = Sm - 0.35;
        set(s.mouth, 0, 0, s.g * 0.2 * m, 1, s.g * 58e-4 * m, 88e-4 * m, -22e-4 * m);
      }
      for (let k = 0; k < 2; k++) this._armTarget(k, dt, ctl, gn, gt, gl2, env, w, f, r, br, id, sit, cr, t);
      const ka = ease2(gn === "wave" || gn === "pet" || gn === "laugh" ? 0.035 : 0.05, dt);
      for (let k = 0; k < 2; k++) {
        const A = this.A[k], B = this.At[k];
        for (let i = 0; i < AN; i++) A[i] += (B[i] - A[i]) * ka;
        this._arm(k);
      }
      for (let k = 0; k < 2; k++) this._leg(k, sit, seat, y0, hd, t, gY, hop, mood);
      this._cloth(dt, ctl.wind, seat, y0, gY, hd, sit, cr, t, gn, env);
      this._palette();
    }
    /** 世界の点を、体の正面を +z とした座標へ */
    _loc(p, o, i) {
      const x = p[0] - this.x, z = p[2] - this.z, h = this.hs, c = cos(h), s = sin(h);
      o[i] = c * x - s * z;
      o[i + 1] = p[1] - this.y;
      o[i + 2] = s * x + c * z;
    }
    // ---------------------------------------------------------------- 足の運び
    _ankle(f, x, y, z, yaw, pitch, o) {
      const c = pitch > 0 ? this.heel : this.ball, cp = cos(pitch), sp = sin(pitch), oy = -c[1], oz = -c[2], lx = c[0] * f.g, ry = c[1] + oy * cp + oz * sp, rz = c[2] + oz * cp - oy * sp, cy = cos(yaw), sy = sin(yaw);
      o[0] = x + cy * 0 + sy * rz;
      o[1] = y + this.ankH + ry;
      o[2] = z + cy * rz;
      return lx;
    }
    // pitch>0 でつま先上げ
    _swing(f, dur, p = 0) {
      f.st = 1;
      f.s = 0;
      f.dur = dur;
      f.p0 = p;
      f.a0.set(f.a);
      f.y0 = f.gy;
      f.yaw0 = f.yaw;
      f.pitch0 = f.pitch;
      f.first = true;
      f.force = false;
    }
    _gait(dt, v, gY, hd, yr, sit, spin) {
      {
        const sx = sin(this.h) * 0.22, sz = cos(this.h) * 0.22, a = gY(this.x + sx, this.z + sz), b = gY(this.x - sx * 0.6, this.z - sz * 0.6), q = a === a && b === b ? clamp2((abs(a - b) / 0.35 - 0.12) * 1.6, 0, 1) : 0;
        this.slope = (this.slope || 0) + (q - (this.slope || 0)) * ease2(0.06, dt);
      }
      const F = this.foot, go = (v > (this.mov ? 0.07 : 0.13) || spin) && sit < 0.3;
      this.run += (sm(1.62, 2.05, v) * (go ? 1 : 0) - this.run) * ease2(0.12, dt);
      const r = this.run, fr = spin ? 4.3 : min(3.9, (1.72 + 0.86 * v) * (1 + 0.55 * this.slope)), T_ = 2 / fr, duty = spin ? 0.62 : lerp2(lerp2(0.68, 0.585, sm(0.2, 1.4, v)), 0.43, r), dirx = v > 0.05 ? this.vx / max(0.05, hypot(this.vx, this.vz)) : 0, dirz = v > 0.05 ? this.vz / max(0.05, hypot(this.vx, this.vz)) : 0, vv = spin ? 0 : min(v, hypot(this.vx, this.vz) + 0.02);
      if (go && !this.mov) {
        let k = F[0].st ? 0 : F[1].st ? 1 : -1;
        if (k < 0) {
          const e = (f) => (f.x - this.x) * dirx + (f.z - this.z) * dirz;
          k = e(F[0]) < e(F[1]) ? 0 : 1;
          if (abs(e(F[0]) - e(F[1])) < 0.02) k = this.yr > 0 ? 0 : 1;
          this.ph = frac(duty + 0.34 * (1 - duty) - k * 0.5);
          this.first = k;
        } else {
          this.ph = frac(duty + (1 - duty) * F[k].s - k * 0.5);
          F[k].p0 = F[k].s < 0.9 ? (duty + (1 - duty) * F[k].s - F[k].s) / (1 - F[k].s) : duty;
        }
        this.mov = true;
      }
      if (!go && this.mov) {
        this.mov = false;
        for (const f of F) if (f.st) f.dur = max(0.14, (1 - f.p0) * T_);
      }
      if (this.mov) this.ph = frac(this.ph + dt / T_);
      const c0 = cos(hd), s0 = sin(hd), W2 = this.hipX * lerp2(1, 0.72, clamp2(v / 1.2, 0, 1));
      for (let k = 0; k < 2; k++) {
        const f = F[k], o = F[1 - k];
        let p = 0;
        if (this.mov) {
          p = frac(this.ph + k * 0.5);
          if (!f.st) {
            if (p >= duty && p < 0.9 || f.force && o.st === 0 && p > 0.25 && p < 0.9) this._swing(f, (1 - p) * T_, p);
          }
          if (f.st) {
            const s = p < f.p0 - 0.02 ? 1 : clamp2((p - f.p0) / (1 - f.p0), 0, 1);
            f.s = max(f.s, s);
          }
        } else if (f.st) f.s = min(1, f.s + dt / f.dur);
        else if (!o.st && sit < 0.3) {
          const nx = this.x + c0 * W2 * f.g, nz = this.z - s0 * W2 * f.g, e = hypot(nx - f.x, nz - f.z) + 0.22 * max(0, abs(wrap2(hd + f.g * 7 * D - f.yaw)) - 0.1), e2 = hypot(this.x + c0 * W2 * o.g - o.x, this.z - s0 * W2 * o.g - o.z) + 0.22 * max(0, abs(wrap2(hd + o.g * 7 * D - o.yaw)) - 0.1);
          if (e > 0.03 && e >= e2 || f.force) {
            this._swing(f, lerp2(0.3, 0.2, clamp2((e - 0.05) * 4, 0, 1)));
          }
        }
        if (f.st) {
          const s = f.s, tr = this.mov ? (1 - s) * (1 - f.p0) * T_ : 0;
          let ax = this.x + this.vx * tr * (v > 0.05 ? 1 : 0), az = this.z + this.vz * tr * (v > 0.05 ? 1 : 0), yw = hd + clamp2(yr * (tr + (this.mov ? duty * T_ * 0.45 : 0)), -1.1, 1.1), lead = this.mov ? vv * duty * T_ * lerp2(0.44, 0.36, r) : 0, cy = cos(yw), sy = sin(yw);
          ax += dirx * lead + cy * W2 * f.g;
          az += dirz * lead - sy * W2 * f.g;
          const ty = yw + f.g * (this.mov ? 4 : 7) * D;
          const fx = sin(ty), fz = cos(ty);
          let by = gY(ax, az);
          if (by == null || by !== by) by = this.y;
          const top = o.gy + 0.33;
          for (const q of [0, -0.05, 0.05, -0.1, 0.1, -0.15, 0.15, -0.2, -0.26, -0.32]) {
            const X = ax + fx * q, Z = az + fz * q, a = gY(X - fx * 0.05, Z - fz * 0.05), m = gY(X + fx * 0.045, Z + fz * 0.045), e2 = gY(X + fx * 0.125, Z + fz * 0.125);
            if (abs(a - m) < 0.03 && abs(e2 - m) < 0.03 && m < top) {
              ax = X;
              az = Z;
              by = m;
              break;
            }
          }
          const kt = f.first ? 1 : ease2(0.05, dt);
          f.first = false;
          f.tx += (ax - f.tx) * kt;
          f.tz += (az - f.tz) * kt;
          f.tyaw += wrap2(ty - f.tyaw) * kt;
          f.ty = by;
          const strike = this.mov && !spin ? lerp2(0.1, 0.3, sm(0.3, 1.4, v)) * (1 - r * 0.55) : spin ? -0.35 : 0, e = sm(0, 1, s) * 0.55 + sm5(s) * 0.45, up = f.ty - f.y0;
          f.strike = strike;
          const off = f.pitch0, kick = -(0.12 + 0.3 * r) * f_v(v);
          let pit = s < 0.35 ? off + kick * sin(PI * min(1, s / 0.35) * 0.5) : lerp2(off + kick, strike, sm(0.35, 0.92, s));
          this._ankle(f, f.tx, f.ty, f.tz, f.tyaw, strike, V);
          const yk = up > 0 ? sm(0, 0.62, s) : sm(0.38, 1, s), base = lerp2(f.a0[1] - f.y0, V[1] - f.ty, e) + lerp2(f.y0, f.ty, yk);
          const lift = (this.mov ? lerp2(0.03, 0.055, sm(0, 1.4, v)) : 0.04) + abs(up) * 0.09;
          let ly = lift * sin(PI * s) ** 2 * (1.15 - 0.3 * s) + r * 0.13 * sin(PI * min(1, s * 1.25)) ** 2;
          const bx = 0.016 * sin(PI * s) * f.g;
          f.a[0] = lerp2(f.a0[0], V[0], e) + c0 * bx;
          f.a[1] = base + ly;
          f.a[2] = lerp2(f.a0[2], V[2], e) - s0 * bx;
          f.pitch = pit;
          f.toe = max(0, -pit) * (1 - sm(0.05, 0.5, s)) * 0.85;
          f.yawc = f.yaw0 + wrap2(f.tyaw - f.yaw0) * e;
          f.gy = lerp2(f.y0, f.ty, e);
          if (s >= 1) {
            f.st = 0;
            f.x = f.tx;
            f.z = f.tz;
            f.y = f.gy = f.ty;
            f.yaw = f.tyaw;
            f.pitch = strike;
            f.pt = 0;
          }
        }
        if (!f.st) {
          let pt = 0;
          if (this.mov) {
            const q = p / duty, off = spin ? -0.35 : -lerp2(0.28, 0.72, sm(0.3, 1.4, v)) * (1 - 0.25 * r);
            pt = q < 0.99 ? f.strike * (1 - sm(0, lerp2(0.24, 0.45, r), q)) + (spin ? -0.35 : off * clamp2((q - 0.52) / 0.48, 0, 1) ** 1.7) : off;
          } else pt = -this.tip * 0.42 - this.crouch * (1 - this.sit) * 0.5 * (this.crouch > 0.3 ? 1 : this.crouch / 0.3);
          f.pitch += (pt - f.pitch) * (this.mov ? ease2(0.018, dt) : ease2(0.045, dt));
          this._ankle(f, f.x, f.y, f.z, f.yaw, f.pitch, f.a);
          f.toe = max(0, -f.pitch);
          f.yawc = f.yaw;
        }
      }
    }
    _leg(k, sit, seat, y0, hd, t, gY, hop, mood) {
      const f = this.foot[k], s = this.s[k], Q2 = this.Q, P = this.P, O = this.off, R = this.rest, g = s.g, hi = this.b.hips;
      qrot(V, 0, Q2, hi * 4, O[s.thigh * 3], O[s.thigh * 3 + 1], O[s.thigh * 3 + 2]);
      const hx = P[hi * 3] + V[0], hy = P[hi * 3 + 1] + V[1], hz2 = P[hi * 3 + 2] + V[2];
      P[s.thigh * 3] = hx;
      P[s.thigh * 3 + 1] = hy;
      P[s.thigh * 3 + 2] = hz2;
      let ax = f.a[0], ay = f.a[1] + hop, az = f.a[2], yaw = f.yawc, pit = hop > 0 ? f.pitch - clamp2(hop * 6, 0, 0.6) : f.pitch, toe = f.toe;
      const c = cos(hd), sn = sin(hd);
      let px = sin(yaw) * 0.75 + sn * 0.5, pz = cos(yaw) * 0.75 + c * 0.5, pyv = 0;
      const cr = this.crouch;
      if (sit > 0) {
        const fl = y0, L = this.L1 + this.L2, dang = sm(0, 0.05, hy - this.L1 * 0.1 - this.L2 - (fl + this.ankH)), q = dang * sin(t * 2.6 + k * 2.6) * (0.16 + 0.14 * mood), kz2 = this.L1 * 0.985, sz = kz2 + 0.035 + this.L2 * sin(q + 0.1 * dang), sy = max(fl + this.ankH, hy - this.L1 * 0.1 - this.L2 * cos(q) * 0.985), X = g * this.hipX * 0.92, sx = hx + c * (X - g * this.hipX) + sn * sz, szw = hz2 - sn * (X - g * this.hipX) + c * sz;
        ax = lerp2(ax, sx, sit);
        ay = lerp2(ay, sy, sit);
        az = lerp2(az, szw, sit);
        yaw = yaw + wrap2(hd + g * 0.06 - yaw) * sit;
        pit = lerp2(pit, -0.3 * dang - q * 0.3, sit);
        toe *= 1 - sit;
        px = lerp2(px, sn, sit);
        pz = lerp2(pz, c, sit);
        pyv = 0.9 * sit;
      }
      let ex = ax - hx, ey = ay - hy, ez = az - hz2, d = hypot(ex, ey, ez);
      const L1 = this.L1, L2 = this.L2, m = (L1 + L2) * 0.9992;
      this.over = max(this.over || 0, d - (L1 + L2));
      if (d > m) {
        ex *= m / d;
        ey *= m / d;
        ez *= m / d;
        d = m;
      }
      d = max(d, abs(L1 - L2) + 0.02);
      const ix = ex / d, iy = ey / d, iz = ez / d;
      pyv += cr * 0.5;
      let kd = px * ix + pyv * iy + pz * iz;
      let qx = px - kd * ix + c * g * 0.1 * (1 + cr * 1.2), qy = pyv - kd * iy, qz = pz - kd * iz - sn * g * 0.1 * (1 + cr * 1.2);
      kd = qx * ix + qy * iy + qz * iz;
      qx -= kd * ix;
      qy -= kd * iy;
      qz -= kd * iz;
      const ql = 1 / hypot(qx, qy, qz);
      qx *= ql;
      qy *= ql;
      qz *= ql;
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = sqrt(max(0, L1 * L1 - a * a)), kx = hx + ix * a + qx * h, ky = hy + iy * a + qy * h, kz = hz2 + iz * a + qz * h, nx = iy * qz - iz * qy, ny = iz * qx - ix * qz, nz = ix * qy - iy * qx;
      const seg = (i, j, x, y, z) => {
        frame(F1, x, y, z, nx, ny, nz);
        frame(F2, O[j * 3], O[j * 3 + 1], O[j * 3 + 2], -1, 0, 0);
        mT(M9, F1, F2);
        m2q(Q2, i * 4, M9);
      };
      seg(s.thigh, s.shin, kx - hx, ky - hy, kz - hz2);
      seg(s.shin, s.foot, ax = hx + ix * d - kx, ay = hy + iy * d - ky, az = hz2 + iz * d - kz);
      P[s.shin * 3] = kx;
      P[s.shin * 3 + 1] = ky;
      P[s.shin * 3 + 2] = kz;
      P[s.foot * 3] = hx + ix * d;
      P[s.foot * 3 + 1] = hy + iy * d;
      P[s.foot * 3 + 2] = hz2 + iz * d;
      this._half(s.thigh, s.shin, s.shinh, 0.5);
      P.copyWithin(s.shinh * 3, s.shin * 3, s.shin * 3 + 3);
      qeul(Q2, s.foot * 4, -pit, yaw, 0);
      qeul(T, 0, -toe, 0, 0);
      qmul(Q2, s.toe * 4, Q2, s.foot * 4, T, 0);
      this._pos(s.toe, s.foot);
    }
    _half(par, ch, h, t) {
      const Q2 = this.Q;
      qmulc(T, 8, Q2, par * 4, Q2, ch * 4);
      if (T[11] < 0) {
        T[8] = -T[8];
        T[9] = -T[9];
        T[10] = -T[10];
        T[11] = -T[11];
      }
      T[8] *= t;
      T[9] *= t;
      T[10] *= t;
      T[11] = T[11] * t + 1 - t;
      qnorm(T, 8);
      qmul(Q2, h * 4, Q2, par * 4, T, 8);
    }
    _pos(i, p) {
      const O = this.off, P = this.P;
      qrot(V, 20, this.Q, p * 4, O[i * 3], O[i * 3 + 1], O[i * 3 + 2]);
      P[i * 3] = P[p * 3] + V[20];
      P[i * 3 + 1] = P[p * 3 + 1] + V[21];
      P[i * 3 + 2] = P[p * 3 + 2] + V[22];
    }
    // ---------------------------------------------------------------- 腕
    _set(A, dx, dy, dz, re, px, py, pz, ci, cf, ct) {
      const l = 1 / hypot(dx, dy, dz);
      A[0] = dx * l;
      A[1] = dy * l;
      A[2] = dz * l;
      A[3] = re;
      A[4] = px;
      A[5] = py;
      A[6] = pz;
      A[14] = ci;
      A[15] = cf;
      A[16] = ct;
    }
    _ori(A, w, fx, fy, fz, nx, ny, nz) {
      A[7] = fx;
      A[8] = fy;
      A[9] = fz;
      A[10] = nx;
      A[11] = ny;
      A[12] = nz;
      A[13] = w;
    }
    /** 手を体の座標（正面 +z、足元 0、外向き +x）の点へ：肩から見た向きと距離に直す */
    _toBody(A, k, x, y, z) {
      const g = this.s[k].g, h = this.hd, c = cos(h), s = sin(h), wx = this.x + c * x * g + s * z, wz = this.z - s * x * g + c * z;
      this._toWorld(A, k, wx, this.y + y + this.hop, wz);
    }
    _toWorld(A, k, wx, wy, wz, mx = 0.985) {
      const s = this.s[k], i = s.shoulder, p = this.b.chest, O = this.off;
      qrot(V, 0, this.Q, p * 4, O[i * 3], O[i * 3 + 1], O[i * 3 + 2]);
      qrot(V, 3, this.Q, p * 4, O[s.upperarm * 3], O[s.upperarm * 3 + 1], O[s.upperarm * 3 + 2]);
      const P = this.P, x = wx - P[p * 3] - V[0] - V[3], y = wy - P[p * 3 + 1] - V[1] - V[4], z = wz - P[p * 3 + 2] - V[2] - V[5], d = hypot(x, y, z) || 1e-6;
      qrotc(V, 0, this.Q, p * 4, x / d, y / d, z / d);
      A[0] = V[0] * s.g;
      A[1] = V[1];
      A[2] = V[2];
      A[3] = clamp2(d / (this.A1 + this.A2), 0.3, mx);
    }
    _dirW(A, o, k, x, y, z) {
      qrotc(V, 6, this.Q, this.b.chest * 4, x, y, z);
      A[o] = V[6] * this.s[k].g;
      A[o + 1] = V[7];
      A[o + 2] = V[8];
    }
    _armTarget(k, dt, ctl, gn, gt, gl2, env, w, f, r, br, id, sit, cr, t) {
      const A = this.At[k], B = this.Ab, g = this.s[k].g, L = this.S, o = k ? PI : 0, a = -cos(w - o - 0.22) * f, el = -cos(w - o - 0.62) * f, q = a * lerp2(0.42, 0.62, r), dn = lerp2(1, 0.95, r);
      this._set(B, lerp2(0.3, 0.34, f) + 0.012 * sin(t * 1.1 + k) * id, -cos(q) * dn, sin(q) + 0.1 + 0.14 * r, lerp2(0.955 + 6e-3 * br * id, 0.925 - 0.035 * max(0, el), f) - 0.2 * r - 0.05 * r * el, 0.16, -0.05, -1, 0.3 + 0.05 * el, 0.42 + 0.05 * el, 0.12);
      this._ori(B, 0, 0, -1, 0, -1, 0, 0);
      B[CL] = -0.05 + 0.018 * br * id + 0.02 * f * a;
      if (sit > 0) {
        const S = A;
        this._toBody(S, k, 0.055 * L, (ctl.seatH || 0.42) + 0.15, 0.2 * L);
        for (let i = 0; i < 4; i++) B[i] = lerp2(B[i], S[i], sit);
        B[4] = lerp2(B[4], 0.9, sit);
        B[5] = lerp2(B[5], -0.4, sit);
        B[6] = lerp2(B[6], -0.6, sit);
        this._ori(B, sit * 0.9, -0.55, -0.12, 0.83, 0, -1, -0.12);
      }
      A.set(B);
      if (cr > 0.02 && gn !== "pet") {
      }
      if (!gn) {
        A[NX - 3] = B[7];
        return;
      }
      const main = k === this.gside, C2 = this.Ag || (this.Ag = new Float64Array(AN));
      C2.set(B);
      let e = env;
      const T2 = ctl.gesture.target, hipL = sm(0, 0.3, gt);
      if (gn === "wave" && main) {
        const s = sin((gt - 0.38) * TAU2 * 1.95) * sm(0.3, 0.5, gt) * (1 - sm(gl2 - 0.55, gl2 - 0.3, gt));
        this._set(C2, 0.62 + 0.2 * s, 0.62 - 0.04 * abs(s), 0.44, 0.8, 0.75, -1, -0.15, 0.03, 0.05, -0.1);
        this._ori(C2, 1, 0.05 + 0.5 * s, 1, 0.1, 0, -0.06, 1);
        C2[CL] = 0.1;
        e = sm(0, 0.42, gt) * (1 - sm(gl2 - 0.52, gl2, gt));
      } else if (gn === "light") {
        if (main) {
          const a2 = sm(0, 0.2, gt) * (1 - sm(0.18, 0.42, gt)), x = [0, 0, 0];
          if (T2) this._toWorld(C2, k, T2[0], T2[1], T2[2], 0.955);
          else {
            this._set(C2, 0.55, 0.95, 0.8, 0.955, 1, -0.8, -0.4, 0, 0, 0);
          }
          const X = C2[0], Y = C2[1], Z = C2[2];
          C2[0] = lerp2(X, 0.15, a2);
          C2[1] = lerp2(Y, -0.35, a2);
          C2[2] = lerp2(Z, 0.95, a2);
          C2[3] = lerp2(0.965, 0.55, a2);
          C2[4] = 1;
          C2[5] = -0.8;
          C2[6] = -0.35;
          C2[CI] = -0.02;
          C2[CF] = 0.16;
          C2[CT] = -0.12;
          this._ori(C2, 1, X, Y + 0.18, Z, 0.15, -0.75, 0.35 + 0.4 * Y);
          C2[CL] = 0.08 + 0.12 * max(0, Y);
          e = sm(0, 0.16, gt) * (1 - sm(0.8, 1.08, gt));
        } else {
          this._set(C2, 0.62, -0.95, -0.22, 0.9, 0.5, 0, -1, 0.15, 0.2, 0);
          e *= 0.8;
        }
      } else if (gn === "point") {
        if (main) {
          if (T2) this._toWorld(C2, k, T2[0], T2[1], T2[2], 0.98);
          else this._set(C2, 0.22, 0.26, 1, 0.98, 0.8, -1, -0.2, 0, 0, 0);
          C2[3] = 0.975;
          C2[4] = 0.9;
          C2[5] = -0.9;
          C2[6] = -0.2;
          const X = C2[0], Y = C2[1], Z = C2[2];
          this._ori(C2, 1, X, Y, Z, -0.55, -0.85, 0);
          C2[CI] = -0.06;
          C2[CF] = 1.18;
          C2[CT] = 0.45;
          C2[CL] = 0.06;
          e = sm(0, 0.4, gt) * (1 - sm(gl2 - 0.5, gl2, gt));
        } else {
          this._set(C2, 0.55, -1, -0.05, 0.93, 0.4, 0, -1, 0.3, 0.4, 0.1);
          e *= 0.7;
        }
      } else if (gn === "ring") {
        if (main) {
          const pull = sm(0.4, 0.6, gt) * (1 - sm(0.68, 0.95, gt)), up = 0.2 * sm(0, 0.38, gt);
          if (T2) this._toWorld(C2, k, T2[0], T2[1] - 0.11 * pull, T2[2]);
          else this._set(C2, 0.1, 1 - 0.55 * pull, 0.42 + 0.12 * pull, 0.93 - 0.3 * pull, 1, -0.6, -0.2, 0, 0, 0);
          C2[4] = 1;
          C2[5] = -0.5;
          C2[6] = -0.1;
          this._ori(C2, 0.9, -0.05, 1, 0.12, -0.35, 0, 0.95);
          const gr = sm(0.22, 0.38, gt) * (1 - sm(0.78, 0.95, gt));
          C2[CI] = lerp2(0.05, 1.25, gr);
          C2[CF] = lerp2(0.05, 1.35, gr);
          C2[CT] = lerp2(-0.1, 0.55, gr);
          C2[CL] = 0.2 * (1 - 0.6 * pull);
          e = sm(0, 0.34, gt) * (1 - sm(0.8, 1.18, gt));
        } else {
          this._set(C2, 0.5, -1, 0.05, 0.93, 0.4, 0, -1, 0.3, 0.4, 0.1);
          e *= 0.6;
        }
      } else if (gn === "cheer") {
        const s = sin(gt * TAU2 * 2.4 + k * 0.6) * 0.1;
        this._set(C2, 0.5 + s, 1, 0.16, 0.93, 1, -0.6, -0.35, -0.05, -0.02, -0.18);
        this._ori(C2, 1, 0.3 + s * 1.5, 1, 0.1, -0.1, -0.05, 1);
        C2[CL] = 0.22;
        e = sm(0.1, 0.38, gt) * (1 - sm(gl2 - 0.5, gl2 - 0.02, gt));
      } else if (gn === "twirl") {
        this._set(C2, 0.86, -0.92, 0.1 + 0.05 * sin(gt * 5), 0.93, 0.35, 0.25, -1, 0.55, 0.95, 0.45);
        this._ori(C2, 0.9, 0.72, -0.68, 0.12, -0.3, -0.9, 0.1);
        C2[CL] = 0.02;
        e = sm(0, 0.3, gt) * (1 - sm(gl2 - 0.32, gl2, gt));
      } else if (gn === "pet") {
        if (main) {
          const s = sin(max(0, gt - 0.55) * TAU2 * 1.35) * sm(0.55, 0.75, gt) * (1 - sm(1.5, 1.75, gt));
          if (T2) this._toWorld(C2, k, T2[0] + cos(this.hd) * 0.045 * s * g, T2[1] + 0.055, T2[2] - sin(this.hd) * 0.045 * s * g);
          else this._toBody(C2, k, -0.02 * L + 0.05 * s, 0.3, 0.4);
          C2[4] = 1;
          C2[5] = 0.1;
          C2[6] = -0.5;
          this._ori(C2, 0.95, -0.12, -0.35, 1, 0, -1, -0.25);
          C2[CI] = 0.22 + 0.1 * s;
          C2[CF] = 0.28 + 0.1 * s;
          C2[CT] = 0.05;
        } else {
          this._toBody(C2, k, 0.075 * L, 0.375 * L, 0.225 * L);
          C2[4] = 0.9;
          C2[5] = 0.2;
          C2[6] = -0.6;
          this._ori(C2, 0.8, -0.5, -0.35, 0.7, 0, -1, -0.3);
        }
        e = sm(0.05, 0.55, gt) * (1 - sm(gl2 - 0.62, gl2 - 0.05, gt));
      } else if (gn === "laugh") {
        if (main) {
          const h = this.b.head;
          qrot(V, 9, this.Q, h * 4, 0.058 * L * g, -0.034 * L, 0.128 * L);
          this._toWorld(C2, k, this.P[h * 3] + V[9], this.P[h * 3 + 1] + V[10], this.P[h * 3 + 2] + V[11]);
          C2[4] = 0.8;
          C2[5] = -1;
          C2[6] = -0.1;
          this._ori(C2, 1, -0.93, 0.34, 0.05, -0.05, -0.1, -1);
          C2[CI] = 0.35;
          C2[CF] = 0.45;
          C2[CT] = 0.05;
        } else {
          this._toBody(C2, k, -0.02 * L, 0.8 * L + 0, 0.135 * L);
          C2[4] = 1;
          C2[5] = -0.5;
          C2[6] = -0.5;
          this._ori(C2, 1, -1, 0.08, 0.15, 0.1, -0.1, -1);
          C2[CI] = 0.15;
          C2[CF] = 0.2;
        }
        C2[CL] = 0.06 + 0.03 * sin(gt * TAU2 * 3.6);
        e = sm(0, 0.3, gt) * (1 - sm(gl2 - 0.38, gl2, gt));
      } else if (gn === "wonder") {
        this._toBody(C2, k, 0.013 * L, 0.845 * L + this.tip * 0.03 + 4e-3 * sin(gt * 7), 0.172 * L);
        C2[4] = 1;
        C2[5] = -0.75;
        C2[6] = -0.25;
        this._ori(C2, 1, -0.1, 0.94, 0.32, -1, -0.08, -0.05);
        C2[CI] = 0.06;
        C2[CF] = 0.1;
        C2[CT] = 0.1;
        C2[CL] = 0.05;
        e = sm(0, 0.45, gt) * (1 - sm(gl2 - 0.5, gl2, gt));
      }
      for (let i = 0; i < AN; i++) A[i] = lerp2(B[i], C2[i], e);
      const m = 4 * e * (1 - e);
      A[2] += 0.38 * m * (C2[0] * B[0] + C2[1] * B[1] + C2[2] * B[2] < 0.6 ? 1 : 0.3);
      A[0] += 0.16 * m;
      const l = 1 / (hypot(A[0], A[1], A[2]) || 1);
      A[0] *= l;
      A[1] *= l;
      A[2] *= l;
      if (B[WO] < 0.01) {
        for (let i = 7; i < 13; i++) A[i] = C2[i];
      }
    }
    _arm(k) {
      const A = this.A[k], s = this.s[k], g = s.g, Q2 = this.Q, P = this.P, O = this.off, ch = this.b.chest;
      qeul(T, 0, 0, 0, g * A[CL]);
      qmul(Q2, s.shoulder * 4, Q2, ch * 4, T, 0);
      this._pos(s.shoulder, ch);
      this._pos(s.upperarm, s.shoulder);
      qrot(V, 0, Q2, ch * 4, A[0] * g, A[1], A[2]);
      let l = 1 / hypot(V[0], V[1], V[2]);
      const dx = V[0] * l, dy = V[1] * l, dz = V[2] * l;
      qrot(V, 3, Q2, ch * 4, A[4] * g, A[5], A[6]);
      let px = V[3], py = V[4], pz = V[5], c = px * dx + py * dy + pz * dz;
      px -= c * dx;
      py -= c * dy;
      pz -= c * dz;
      l = 1 / (hypot(px, py, pz) || 1e-6);
      px *= l;
      py *= l;
      pz *= l;
      const L1 = this.A1, L2 = this.A2, d = clamp2(A[3], 0.3, 0.9985) * (L1 + L2), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = sqrt(max(0, L1 * L1 - a * a)), sx = P[s.upperarm * 3], sy = P[s.upperarm * 3 + 1], sz = P[s.upperarm * 3 + 2], ex = dx * a + px * h, ey = dy * a + py * h, ez = dz * a + pz * h, wx = dx * d, wy = dy * d, wz = dz * d, nx = py * dz - pz * dy, ny = pz * dx - px * dz, nz = px * dy - py * dx, ca = cos(this.arm), sa = sin(this.arm), r0 = g * ca, r1 = -sa;
      frame(F1, ex, ey, ez, nx, ny, nz);
      frame(F2, O[s.forearm * 3], O[s.forearm * 3 + 1], O[s.forearm * 3 + 2], r1, -r0, 0);
      mT(M9, F1, F2);
      m2q(Q2, s.upperarm * 4, M9);
      P[s.forearm * 3] = P[s.forearmh * 3] = sx + ex;
      P[s.forearm * 3 + 1] = P[s.forearmh * 3 + 1] = sy + ey;
      P[s.forearm * 3 + 2] = P[s.forearmh * 3 + 2] = sz + ez;
      frame(F1, wx - ex, wy - ey, wz - ez, nx, ny, nz);
      frame(F2, O[s.hand * 3], O[s.hand * 3 + 1], O[s.hand * 3 + 2], r1, -r0, 0);
      mT(M9, F1, F2);
      m2q(Q2, s.forearm * 4, M9);
      P[s.hand * 3] = sx + wx;
      P[s.hand * 3 + 1] = sy + wy;
      P[s.hand * 3 + 2] = sz + wz;
      P.copyWithin(s.upperarmh * 3, s.upperarm * 3, s.upperarm * 3 + 3);
      this._half(s.shoulder, s.upperarm, s.upperarmh, 0.5);
      this._half(s.upperarm, s.forearm, s.forearmh, 0.5);
      qeul(T, 0, -0.06, g * -0.12, g * -0.1);
      qmul(T, 4, Q2, s.forearm * 4, T, 0);
      const wo = A[WO];
      if (wo > 0.01) {
        qrot(V, 0, Q2, ch * 4, A[7] * g, A[8], A[9]);
        qrot(V, 3, Q2, ch * 4, A[10] * g, A[11], A[12]);
        frame(F1, V[0], V[1], V[2], V[3], V[4], V[5]);
        frame(F2, r0, r1, 0, -sa * g, -ca, 0);
        mT(M9, F1, F2);
        m2q(T, 12, M9);
        qnlerp(Q2, s.hand * 4, T, 4, T, 12, sm(0, 1, min(1, wo)));
      } else for (let i = 0; i < 4; i++) Q2[s.hand * 4 + i] = T[4 + i];
      qmulc(T, 8, Q2, s.forearm * 4, Q2, s.hand * 4);
      let tw = T[8] * r0 + T[9] * r1, ww = T[11];
      if (ww < 0) {
        tw = -tw;
        ww = -ww;
      }
      const ta = clamp2(2 * atan2(tw, ww), -2.6, 2.6) * 0.58, st = sin(ta / 2);
      qset(T, 8, r0 * st, r1 * st, 0, cos(ta / 2));
      qmul(Q2, s.twist * 4, Q2, s.forearm * 4, T, 8);
      this._pos(s.twist, s.forearm);
      const fi = (i, p, x, y, z) => {
        qeul(T, 0, x, y, z);
        qmul(Q2, i * 4, Q2, p * 4, T, 0);
        this._pos(i, p);
      };
      fi(s.index1, s.hand, 0, 0, -g * A[CI]);
      fi(s.index2, s.index1, 0, 0, -g * A[CI] * 1.15);
      fi(s.fing1, s.hand, 0, 0, -g * A[CF]);
      fi(s.fing2, s.fing1, 0, 0, -g * A[CF] * 1.15);
      fi(s.thumb, s.hand, 0.25 * A[CT], g * 0.55 * A[CT], -g * 0.35 * A[CT]);
    }
    // ---------------------------------------------------------------- 布と髪
    _sitShape() {
      const S = this.S / 1.15, path = (pts, len2) => {
        let l = 0, i = 1;
        for (; i < pts.length; i++) {
          const d = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
          if (l + d >= len2 || i === pts.length - 1) {
            const t = (len2 - l) / d;
            return pts[i].map((x, q) => pts[i - 1][q] + (x - pts[i - 1][q]) * t);
          }
          l += d;
        }
      };
      const fr = [[0, 0.1, 0.082], [0, 0.08, 0.13], [0, 0.08, 0.22], [0, 0.066, 0.325], [0, 0, 0.392], [0, -0.5, 0.382]], si = [[0.078, 0.1, 0.02], [0.15, 0.02, 0.06], [0.158, -5e-3, 0.2], [0.15, -0.03, 0.31], [0.146, -0.09, 0.335], [0.15, -0.5, 0.325]], ba = [[0, 0.1, -0.045], [0, 0, -0.125], [0, -0.06, -0.105], [0, -0.064, 0.02], [0, -0.066, 0.2], [0, -0.12, 0.252], [0, -0.5, 0.255]];
      for (const c of this.sk) {
        const a = c.az, x = sin(a), f = cos(a), o = new Float64Array(c.m * 3);
        let l = 0;
        for (let j = 0; j < c.m; j++) {
          l += c.len[j];
          const m = f >= 0 ? path(fr, l) : path(ba, l), s = path(si, l), k = abs(x), kk = k * k * k * k;
          for (let q = 0; q < 3; q++) o[j * 3 + q] = (1 - kk) * m[q] + kk * s[q];
          o[j * 3] = s[0] * x * 1 + (abs(x) > 0.6 && abs(x) < 0.8 ? 0.03 * Math.sign(x) : 0);
          for (let q = 0; q < 3; q++) o[j * 3 + q] *= S;
        }
        c.sit = o;
      }
    }
    /** 鎖 c の区間 j の枠（下向き・横向き）。rest=true は基本姿勢 */
    _chainFrame(c, j, p, m, rest) {
      const i = j * 3, k = i + 3;
      let tx, ty, tz;
      if (c.kind === 0) {
        const n = this.nSk, A = this.sk[(c.id + 1) % n], B = this.sk[(c.id + n - 1) % n], a = rest ? A.r : A.p, b = rest ? B.r : B.p;
        tx = a[i] + a[k] - b[i] - b[k];
        ty = a[i + 1] + a[k + 1] - b[i + 1] - b[k + 1];
        tz = a[i + 2] + a[k + 2] - b[i + 2] - b[k + 2];
      } else if (c.kind === 1) {
        const a = rest ? this.cp[0].r : this.cp[0].p, b = rest ? this.cp[2].r : this.cp[2].p;
        tx = a[i] + a[k] - b[i] - b[k];
        ty = a[i + 1] + a[k + 1] - b[i + 1] - b[k + 1];
        tz = a[i + 2] + a[k + 2] - b[i + 2] - b[k + 2];
        if (c.id !== 1) {
          const q = rest ? this.cp[1].r : this.cp[1].p, s = c.id === 0 ? 1 : -1;
          tx = tx * 0.5 + s * (p[i] + p[k] - q[i] - q[k]);
          ty = ty * 0.5 + s * (p[i + 1] + p[k + 1] - q[i + 1] - q[k + 1]);
          tz = tz * 0.5 + s * (p[i + 2] + p[k + 2] - q[i + 2] - q[k + 2]);
        }
      } else if (rest) {
        tx = 1;
        ty = 0;
        tz = 0;
      } else {
        const u = c.hx;
        tx = lerp2(u[0], u[3], j / 3);
        ty = lerp2(u[1], u[4], j / 3);
        tz = lerp2(u[2], u[5], j / 3);
      }
      const dx = p[k] - p[i], dy = p[k + 1] - p[i + 1], dz = p[k + 2] - p[i + 2];
      frame(m, dx, dy, dz, tx, ty, tz);
      return hypot(dx, dy, dz);
    }
    _caps() {
      const C2 = this.cap, P = this.P, S = this.S / 1.15;
      let i = 0;
      for (const s of this.s) {
        const a = s.thigh * 3, b = s.shin * 3, c = s.foot * 3;
        qrot(V, 0, this.Q, s.foot * 4, 0, -0.03 * S, -0.02 * S);
        qrot(V, 3, this.Q, s.foot * 4, 0, -0.045 * S, 0.095 * S);
        const put = (x, y, z, X, Y, Z, r, R) => {
          C2[i++] = x;
          C2[i++] = y;
          C2[i++] = z;
          C2[i++] = X;
          C2[i++] = Y;
          C2[i++] = Z;
          C2[i++] = r;
          C2[i++] = R;
        };
        put(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], 0.058 * S, 0.048 * S);
        put(P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], 0.048 * S, 0.034 * S);
        put(P[c] + V[0], P[c + 1] + V[1], P[c + 2] + V[2], P[c] + V[3], P[c + 1] + V[4], P[c + 2] + V[5], 0.034 * S, 0.032 * S);
      }
    }
    _cloth(dt, wind, seat, y0, gY, hd, sit, cr, t, gn, env) {
      const P = this.P, Q2 = this.Q, b = this.b, wx0 = wind ? wind[0] : 0, wx = wx0, wy = wind ? wind[1] : 0, wz0 = wind ? wind[2] : 0, wz = wz0, W2 = hypot(wx, wy, wz), n = max(1, Math.ceil(dt / 0.0185 - 1e-6)), h = dt / n, S = this.S / 1.15;
      const ch = b.chest, hx = P[b.hips * 3], hy = P[b.hips * 3 + 1], hz2 = P[b.hips * 3 + 2];
      const yawOf = (i) => {
        qrot(V, 0, Q2, i * 4, 0, 0, 1);
        return atan2(V[0], V[2]);
      }, yh = yawOf(b.hips), yc = yawOf(ch), yd = yawOf(b.head);
      this._caps();
      qrot(V, 0, Q2, b.head * 4, 1, 0, 0);
      qrot(V, 3, Q2, ch * 4, 1, 0, 0);
      const X = this.hx || (this.hx = new Float64Array(6));
      for (let i = 0; i < 6; i++) X[i] = V[i];
      for (const c of this.ch) {
        const g = c.g, r = c.r, pin = c.pinI ?? (c.pinI = this.ix[c.pin]);
        c.hx = X;
        const R = this.rest;
        qrot(V, 0, Q2, pin * 4, r[0] - R[pin * 3], r[1] - R[pin * 3 + 1], r[2] - R[pin * 3 + 2]);
        const rx = P[pin * 3] + V[0], ry = P[pin * 3 + 1] + V[1], rz = P[pin * 3 + 2] + V[2];
        for (let j = 0; j < c.m; j++) {
          const u = j / (c.m - 1), yw = c.kind === 0 ? yh : c.kind === 1 ? yc + wrap2(yh - yc) * u : yd + wrap2(yc - yd) * min(1, u * 1.6), cs = cos(yw), sn = sin(yw), x = r[j * 3] - r[0], y = r[j * 3 + 1] - r[1], z = r[j * 3 + 2] - r[2];
          g[j * 3] = rx + cs * x + sn * z;
          g[j * 3 + 1] = ry + y;
          g[j * 3 + 2] = rz - sn * x + cs * z;
          if (c.kind === 0 && j) {
            qrot(V, 0, Q2, b.hips * 4, r[j * 3] - R[b.hips * 3], r[j * 3 + 1] - R[b.hips * 3 + 1], r[j * 3 + 2] - R[b.hips * 3 + 2]);
            for (let q = 0; q < 3; q++) g[j * 3 + q] = lerp2(g[j * 3 + q], P[b.hips * 3 + q] + V[q], 0.3);
            if (gn === "twirl") {
              const f = 0.16 * env * u;
              g[j * 3] += (g[j * 3] - hx) * f * 2.2;
              g[j * 3 + 2] += (g[j * 3 + 2] - hz2) * f * 2.2;
              g[j * 3 + 1] += 0.1 * env * u * u;
            }
            if (sit > 0) {
              const q = c.sit, c2 = cos(yh), s2 = sin(yh), X_ = hx + c2 * q[j * 3] + s2 * q[j * 3 + 2], Z_ = hz2 - s2 * q[j * 3] + c2 * q[j * 3 + 2];
              g[j * 3] = lerp2(g[j * 3], X_, sit);
              g[j * 3 + 1] = lerp2(g[j * 3 + 1], max(hy + q[j * 3 + 1], y0 + 0.02), sit);
              g[j * 3 + 2] = lerp2(g[j * 3 + 2], Z_, sit);
            }
          }
          if (c.kind === 1 && sit > 0 && j) {
            const top = ry - (seat + 0.03), k = u;
            V[0] = 0;
            const c2 = cos(yh), s2 = sin(yh), lx = r[j * 3] * lerp2(1, 0.8, u), lz = -(0.115 + 0.03 * u) * S;
            g[j * 3] = lerp2(g[j * 3], hx + c2 * lx + s2 * lz, sit);
            g[j * 3 + 1] = lerp2(g[j * 3 + 1], ry - top * k, sit);
            g[j * 3 + 2] = lerp2(g[j * 3 + 2], hz2 - s2 * lx + c2 * lz, sit);
          }
        }
        c.px = c.p[0];
        c.py = c.p[1];
        c.pz = c.p[2];
        if (this.init0 !== false || this.resetCloth) for (let i = 0; i < c.p.length; i++) {
          c.p[i] = g[i];
          c.v[i] = 0;
        }
      }
      if (this.init0 !== false) {
        this.init0 = false;
      }
      this.resetCloth = false;
      for (const c of this.ch) {
        if (c.kind !== 0) continue;
        const o = (c.m - 1) * 3, e = hypot(c.p[o] - c.g[o], c.p[o + 1] - c.g[o + 1], c.p[o + 2] - c.g[o + 2]);
        c.bad = e > 0.2 && sit < 0.05 ? min(1.2, (c.bad || 0) + dt) : max(0, (c.bad || 0) - dt * 3);
        if (c.bad > 0.4) {
          const k = 1 - exp(-dt * 9);
          for (let i = 3; i < c.p.length; i++) {
            c.p[i] += (c.g[i] - c.p[i]) * k;
            c.v[i] *= 1 - k;
          }
        }
      }
      const fwx = sin(yc), fwz = cos(yc), fa = max(0, wx * fwx + wz * fwz - 1.2) * 0.85, cwx = wx - fwx * fa, cwz = wz - fwz * fa;
      this.sS = max(sit, (this.sS || 0) * exp(-dt / 0.28));
      const sS = this.sS, gust = 1 + 0.28 * sin(t * 3.1) + 0.22 * sin(t * 7.3 + 1.3) + 0.12 * sin(t * 13.7);
      for (let it = 0; it < n; it++) {
        const a = (it + 1) / n;
        for (const c of this.ch) {
          const p = c.p, v = c.v, q = c.q, g = c.g;
          const wx2 = c.kind === 1 ? cwx : wx0, wz2 = c.kind === 1 ? cwz : wz0;
          const fl = W2 > 0.3 ? W2 * (c.kind === 1 ? 0.62 : c.kind === 0 ? 0.1 : 0.42) : 0, ks = 1 + sS * (c.kind < 2 ? 5 : 0);
          const ox = c.px, oy = c.py, oz = c.pz, rvx = (g[0] - ox) / dt, rvy = (g[1] - oy) / dt, rvz = (g[2] - oz) / dt;
          p[0] = ox + (g[0] - ox) * a;
          p[1] = oy + (g[1] - oy) * a;
          p[2] = oz + (g[2] - oz) * a;
          const sx = (g[0] - ox) * (a - 1), sy = (g[1] - oy) * (a - 1), sz = (g[2] - oz) * (a - 1);
          for (let j = 1; j < c.m; j++) {
            const i = j * 3, k = c.k[j] * ks, dm = 2 * c.z * sqrt(k) * (1 + (c.kind < 2 ? sS : sit)), u = j / (c.m - 1), ph = t * (5.2 + W2 * 0.35) - j * 1.25 + c.id * 0.9;
            const ax = wx2 * gust - v[i], ay = wy * gust - v[i + 1], az = wz2 * gust - v[i + 2], A = (c.c1 + c.c2 * hypot(ax, ay, az)) * (1 - 0.75 * sit * (c.kind < 2 ? 1 : 0)) * (0.45 + 0.55 * u), fx = fl * sin(ph) * u * (1 - 0.8 * sit), fy = fl * 0.45 * cos(ph * 1.3) * u * (1 - 0.8 * sit), wl = W2 > 1e-3 ? 1 / W2 : 0;
            let e = 1 / (1 + h * (dm + A) + h * h * k);
            v[i] = (v[i] + h * (k * (g[i] + sx - p[i]) + dm * rvx + A * wx2 * gust + wz2 * wl * fx)) * e;
            v[i + 1] = (v[i + 1] + h * (k * (g[i + 1] + sy - p[i + 1]) + dm * rvy + A * wy * gust + fy)) * e;
            v[i + 2] = (v[i + 2] + h * (k * (g[i + 2] + sz - p[i + 2]) + dm * rvz + A * wz2 * gust - wx2 * wl * fx)) * e;
            q[i] = p[i];
            q[i + 1] = p[i + 1];
            q[i + 2] = p[i + 2];
            p[i] += h * v[i];
            p[i + 1] += h * v[i + 1];
            p[i + 2] += h * v[i + 2];
          }
        }
        for (let k = 0; k < 3; k++) {
          for (const c of this.ch) this._len(c, sit);
          this._skirtHit(sit, hx, hz2, yh, y0, gY, cr, k);
        }
        this._capeHit(hx, hy, hz2, yh, sit, seat, y0, W2);
        this._hairHit();
        for (const c of this.ch) {
          const p = c.p, v = c.v, q = c.q;
          const mv = c.kind === 0 ? 9 : 5 + W2 * 0.5;
          for (let i = 3; i < p.length; i += 3) {
            let a2 = (p[i] - q[i]) / h, b2 = (p[i + 1] - q[i + 1]) / h, d = (p[i + 2] - q[i + 2]) / h;
            const l = hypot(a2, b2, d);
            if (l > mv) {
              const k = mv / l;
              a2 *= k;
              b2 *= k;
              d *= k;
            }
            v[i] = a2;
            v[i + 1] = b2;
            v[i + 2] = d;
          }
        }
      }
    }
    _len(c, sit) {
      const p = c.p;
      for (let j = 1; j < c.m; j++) {
        const i = j * 3, k = i - 3, l0 = c.len[j] * (c.kind === 1 ? lerp2(1, 0.6, sit) : 1);
        let x = p[i] - p[k], y = p[i + 1] - p[k + 1], z = p[i + 2] - p[k + 2];
        const l = hypot(x, y, z) || 1e-6;
        if (sit > 0.05 && c.kind < 2) {
          const lo = l0 * (1 - 0.35 * sit), hi = l0 * (1 + 0.18 * sit);
          if (l > lo && l < hi) continue;
          const s = (l < lo ? lo : hi) / l;
          p[i] = p[k] + x * s;
          p[i + 1] = p[k + 1] + y * s;
          p[i + 2] = p[k + 2] + z * s;
        } else {
          const s = l0 / l;
          p[i] = p[k] + x * s;
          p[i + 1] = p[k + 1] + y * s;
          p[i + 2] = p[k + 2] + z * s;
          if (c.kind && j > 1) {
            const e = k - 3, ux = p[k] - p[e], uy = p[k + 1] - p[e + 1], uz = p[k + 2] - p[e + 2], ul = 1 / (hypot(ux, uy, uz) || 1e-6);
            let X = p[i] - p[k], Y = p[i + 1] - p[k + 1], Z = p[i + 2] - p[k + 2];
            const co = (X * ux + Y * uy + Z * uz) * ul / l0, lim = 0.88;
            if (co < lim) {
              const a = min(1, (lim - co) * 1.6);
              X += ux * ul * l0 * a;
              Y += uy * ul * l0 * a;
              Z += uz * ul * l0 * a;
              const m = l0 / (hypot(X, Y, Z) || 1e-6);
              p[i] = p[k] + X * m;
              p[i + 1] = p[k + 1] + Y * m;
              p[i + 2] = p[k + 2] + Z * m;
            }
          }
        }
      }
    }
    _skirtHit(sit, hx, hz2, yh, y0, gY, cr, pass) {
      const K = this.sk, N2 = this.nSk, C2 = this.cap, S = this.S / 1.15, off = sit > 0.45;
      if (sit < 0.6) {
        const ws = 1 - sm(0.25, 0.6, sit);
        for (const c of K) {
          const a = c.az + yh, ox = sin(a), oz = cos(a), p = c.p, g = c.g;
          for (let i = 3; i < 15; i += 3) {
            const x = p[i] - hx, z = p[i + 2] - hz2, r = x * ox + z * oz, rg = ((g[i] - hx) * ox + (g[i + 2] - hz2) * oz) * 0.62;
            if (r < rg) {
              p[i] += ox * (rg - r) * ws;
              p[i + 2] += oz * (rg - r) * ws;
            }
            const tx = oz, tz = -ox, t = x * tx + z * tz, tm = 0.4 * max(rg, r) + 0.02;
            if (abs(t) > tm) {
              const k = (abs(t) - tm) * (t > 0 ? -1 : 1) * ws;
              p[i] += tx * k;
              p[i + 2] += tz * k;
            }
          }
        }
      }
      if (!off) for (let c = 0; c < N2; c++) {
        const a = K[c].p, b = K[(c + 1) % N2].p;
        for (let j = 1; j < 5; j++) for (let ui = 0; ui < 2; ui++) {
          const u = ui * 0.5, i1 = j * 3, i0 = i1 - 3, mg = (0.01 + 0.021 * ((j - u) / 4)) * S;
          for (let ti = 0; ti < 3; ti++) {
            const tt = ti / 3, A1 = (1 - tt) * (1 - u), A0 = (1 - tt) * u, B1 = tt * (1 - u), B0 = tt * u, x = a[i1] * A1 + a[i0] * A0 + b[i1] * B1 + b[i0] * B0, y = a[i1 + 1] * A1 + a[i0 + 1] * A0 + b[i1 + 1] * B1 + b[i0 + 1] * B0, z = a[i1 + 2] * A1 + a[i0 + 2] * A0 + b[i1 + 2] * B1 + b[i0 + 2] * B0;
            let gx = 0, gy = 0, gz = 0;
            for (let k = 0; k < 48; k += 8) {
              const dx = C2[k + 3] - C2[k], dy = C2[k + 4] - C2[k + 1], dz = C2[k + 5] - C2[k + 2];
              let s = ((x - C2[k]) * dx + (y - C2[k + 1]) * dy + (z - C2[k + 2]) * dz) / (dx * dx + dy * dy + dz * dz);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const nx = x - C2[k] - dx * s, ny = y - C2[k + 1] - dy * s, nz = z - C2[k + 2] - dz * s, R = C2[k + 6] + (C2[k + 7] - C2[k + 6]) * s + mg, d2 = nx * nx + ny * ny + nz * nz;
              if (d2 < R * R) {
                const d = sqrt(d2) || 1e-6;
                let ox = x - hx, oz = z - hz2;
                const ol = 1 / (hypot(ox, oz) || 1e-6);
                ox *= ol;
                oz *= ol;
                const dt = (nx * ox + nz * oz) / d;
                let vx, vy, vz, m;
                if (dt < 0) {
                  vx = ox;
                  vy = 0;
                  vz = oz;
                  m = R - d * dt;
                } else {
                  vx = nx / d + ox * 0.8;
                  vy = ny / d * 0.5;
                  vz = nz / d + oz * 0.8;
                  const l = 1 / hypot(vx, vy, vz);
                  vx *= l;
                  vy *= l;
                  vz *= l;
                  m = (R - d) / max(0.35, (vx * nx + vy * ny + vz * nz) / d);
                }
                if (m > hypot(gx, gy, gz)) {
                  gx = vx * m;
                  gy = vy * m;
                  gz = vz * m;
                }
              }
            }
            if (gx || gy || gz) {
              {
                const l = hypot(gx, gy, gz), k = min(1, 0.02 / l) * (1 - sm(0.12, 0.45, sit));
                gx *= k;
                gy *= k;
                gz *= k;
              }
              const w = A1 * A1 + A0 * A0 + B1 * B1 + B0 * B0, q = 1 / w;
              const ad = (p, i, f) => {
                if (i < 3) return;
                p[i] += gx * f * q;
                p[i + 1] += gy * f * q;
                p[i + 2] += gz * f * q;
              };
              ad(a, i1, A1);
              ad(a, i0, A0);
              ad(b, i1, B1);
              ad(b, i0, B0);
            }
          }
        }
      }
      if (!off && pass === 0) {
        const E2 = this.dsp || (this.dsp = new Float64Array(N2 * 12));
        for (let c = 0; c < N2; c++) for (let i = 3; i < 15; i++) E2[c * 12 + i - 3] = K[c].p[i] - K[c].g[i];
        for (let c = 0; c < N2; c++) {
          const l = (c + N2 - 1) % N2, r = (c + 1) % N2;
          for (let i = 0; i < 12; i++) {
            const u = i < 3 ? E2[c * 12 + i] * 0 : E2[c * 12 + i - 3], d = i > 8 ? E2[c * 12 + i] : E2[c * 12 + i + 3];
            K[c].p[i + 3] += 0.16 * (0.5 * (E2[l * 12 + i] + E2[r * 12 + i]) - E2[c * 12 + i]) + 0.1 * (0.5 * (u + d) - E2[c * 12 + i]);
          }
        }
      }
      if (off && pass === 2) {
        const cy = cos(yh), sy = sin(yh);
        for (let q = 0; q < N2; q++) {
          if (cos(K[q].az) < -0.1) continue;
          const p = K[q].p;
          for (let j = 2; j < 5; j++) {
            const i = j * 3, X = p[i] - hx, Z = p[i + 2] - hz2, lx = cy * X - sy * Z;
            let lz = sy * X + cy * Z;
            const y = p[i + 1];
            for (let k = 8; k < 48; k += 24) {
              const ax = C2[k] - hx, az = C2[k + 2] - hz2, bx = C2[k + 3] - hx, bz = C2[k + 5] - hz2, t = clamp2((C2[k + 1] - y) / (C2[k + 1] - C2[k + 4] || 1e-6), 0, 1), sx = lerp2(cy * ax - sy * az, cy * bx - sy * bz, t), sz = lerp2(sy * ax + cy * az, sy * bx + cy * bz, t), w = 1 - sm(0.075 * S, 0.15 * S, abs(lx - sx)), need = sz + (j === 2 ? 0.07 : 0.064 + 0.012 * t) * S;
              if (lz < need) lz = lerp2(lz, need, w);
            }
            p[i] = hx + cy * lx + sy * lz;
            p[i + 2] = hz2 - sy * lx + cy * lz;
          }
        }
      }
      for (let j = 2; j < 5; j++) for (let c = 0; c < N2; c++) {
        const a = K[c], b = K[(c + 1) % N2], i = j * 3, r0 = a.rl || (a.rl = [0, 0, 0, 0, 0]);
        if (!r0[j]) r0[j] = hypot(a.r[i] - b.r[i], a.r[i + 1] - b.r[i + 1], a.r[i + 2] - b.r[i + 2]);
        const x = b.p[i] - a.p[i], y = b.p[i + 1] - a.p[i + 1], z = b.p[i + 2] - a.p[i + 2], l = hypot(x, y, z) || 1e-6, hi = r0[j] * 1.55, lo = r0[j] * (sit > 0.1 ? 0.25 : 0.55);
        if (l > hi || l < lo) {
          const s = (l - (l > hi ? hi : lo)) / l * 0.35;
          a.p[i] += x * s;
          a.p[i + 1] += y * s;
          a.p[i + 2] += z * s;
          b.p[i] -= x * s;
          b.p[i + 1] -= y * s;
          b.p[i + 2] -= z * s;
        }
      }
      if (sit < 0.5) for (const c of K) for (let j = 2; j < 5; j++) {
        const i = j * 3, lo = y0 - 1;
        if (c.p[i + 1] < this.foot[0].gy + 0.05 || c.p[i + 1] < this.foot[1].gy + 0.05) {
          const g = this.floorN === void 0 ? gY(c.p[i], c.p[i + 2]) : 0, f = (g === g ? g : y0) + 0.024;
          if (c.p[i + 1] < f) {
            const e = min(f - c.p[i + 1], 0.012);
            c.p[i + 1] += e;
            const x = c.p[i] - hx, z = c.p[i + 2] - hz2, l = 1 / (hypot(x, z) || 1);
            c.p[i] -= x * l * e * 0.3;
            c.p[i + 2] -= z * l * e * 0.3;
          }
        }
      }
    }
    /** スカートの節から、方位と高さでの半径 */
    _skirtR(an, y, yh, hx, hz2) {
      const N2 = this.nSk;
      let a = frac((an - yh) / TAU2 + 1) * N2;
      const c = floor(a) % N2, f = a - floor(a), A = this.sk[c], B = this.sk[(c + 1) % N2], q = (C2) => {
        const p = C2.p;
        for (let j = 1; j < 5; j++) if (p[j * 3 + 1] <= y || j === 4) {
          const u = clamp2((p[j * 3 - 2] - y) / (p[j * 3 - 2] - p[j * 3 + 1] || 1e-6), 0, 1);
          return hypot(lerp2(p[j * 3 - 3], p[j * 3], u) - hx, lerp2(p[j * 3 - 1], p[j * 3 + 2], u) - hz2);
        }
      };
      return lerp2(q(A), q(B), f);
    }
    _capeHit(hx, hy, hz2, yh, sit, seat, y0, W2) {
      {
        const dv = 0.5 + 0.48 * min(1, W2 / 6);
        let l = 0;
        for (let j = 1; j < 5; j++) {
          l += this.cp[0].len[j];
          const m = l * dv, i = j * 3;
          for (const c of this.cp) {
            const p = c.p, g = c.g, x = p[i] - g[i], y = p[i + 1] - g[i + 1], z = p[i + 2] - g[i + 2], d = hypot(x, y, z);
            if (d > m) {
              const k = m / d;
              p[i] = g[i] + x * k;
              p[i + 1] = g[i + 1] + y * k;
              p[i + 2] = g[i + 2] + z * k;
            }
          }
          for (let q = 0; q < 2; q++) {
            const a = this.cp[q], b = this.cp[q + 1], r0 = hypot(a.r[i] - b.r[i], a.r[i + 2] - b.r[i + 2]), x = b.p[i] - a.p[i], y = b.p[i + 1] - a.p[i + 1], z = b.p[i + 2] - a.p[i + 2], d = hypot(x, y, z) || 1e-6, hi = r0 * 1.12, lo = r0 * (sit > 0.1 ? 0.5 : 0.62);
            if (d > hi || d < lo) {
              const k = (d - (d > hi ? hi : lo)) / d * 0.5;
              a.p[i] += x * k;
              a.p[i + 1] += y * k;
              a.p[i + 2] += z * k;
              b.p[i] -= x * k;
              b.p[i + 1] -= y * k;
              b.p[i + 2] -= z * k;
            }
          }
        }
      }
      const S = this.S / 1.15, ch = this.b.chest, P = this.P, Q2 = this.Q;
      for (const c of this.cp) for (let j = 1; j < c.m; j++) {
        const i = j * 3, p = c.p;
        qrotc(V, 0, Q2, ch * 4, p[i] - P[ch * 3], p[i + 1] - P[ch * 3 + 1], p[i + 2] - P[ch * 3 + 2]);
        const lim = (c.r[i + 2] - this.rest[ch * 3 + 2]) * (j < 2 ? 1.02 : j < 3 ? 0.96 : 0.6) + 0;
        const wd = abs(V[0]) < 0.16 * S;
        if (j < 3 && wd && V[2] > lim) {
          V[2] = lim;
          qrot(V, 3, Q2, ch * 4, V[0], V[1], V[2]);
          p[i] = P[ch * 3] + V[3];
          p[i + 1] = P[ch * 3 + 1] + V[4];
          p[i + 2] = P[ch * 3 + 2] + V[5];
        }
        if (sit < 0.6) {
          const x = p[i] - hx, z = p[i + 2] - hz2, y = p[i + 1];
          if (y < hy + 0.06) {
            const r = hypot(x, z) || 1e-5, R = this._skirtR(atan2(x, z), y, yh, hx, hz2) + (0.026 + 0.03 * sm(0.02, 0.42 * S, hy - y)) * S;
            if (r < R) {
              p[i] = hx + x / r * R;
              p[i + 2] = hz2 + z / r * R;
            }
          }
          if (y < y0 + 0.03) p[i + 1] = y0 + 0.03;
        } else if (p[i + 1] < seat + 0.02) p[i + 1] = seat + 0.02;
      }
    }
    _hairHit() {
      const ch = this.b.chest, P = this.P, Q2 = this.Q, S = this.S / 1.15, cz = this.capZ || (this.capZ = new Float64Array(10));
      const cc = this.cp[1].p;
      for (let j = 0; j < 5; j++) {
        qrotc(V, 0, Q2, ch * 4, cc[j * 3] - P[ch * 3], cc[j * 3 + 1] - P[ch * 3 + 1], cc[j * 3 + 2] - P[ch * 3 + 2]);
        cz[j * 2] = V[1];
        cz[j * 2 + 1] = V[2];
      }
      for (const c of this.hb) for (let j = 1; j < c.m; j++) {
        const p = c.p, i = j * 3;
        qrotc(V, 0, Q2, ch * 4, p[i] - P[ch * 3], p[i + 1] - P[ch * 3 + 1], p[i + 2] - P[ch * 3 + 2]);
        let lim = c.r[i + 2] - this.rest[ch * 3 + 2] + 0.01 * S;
        for (let k = 1; k < 5; k++) if (cz[k * 2] <= V[1] || k === 4) {
          const u = clamp2((cz[k * 2 - 2] - V[1]) / (cz[k * 2 - 2] - cz[k * 2] || 1e-6), 0, 1);
          lim = min(lim, lerp2(cz[k * 2 - 1], cz[k * 2 + 1], u) - 0.016 * S);
          break;
        }
        const mx = 0.125 * S, x0 = c.id === 1 ? 0 : (c.id === 0 ? 1 : -1) * 0.085 * S;
        let ch_ = false;
        if (V[2] > lim) {
          V[2] = lim;
          ch_ = true;
        }
        if (j > 1 && abs(V[0] - x0) > mx) {
          V[0] = x0 + clamp2(V[0] - x0, -mx, mx);
          ch_ = true;
        }
        if (ch_) {
          qrot(V, 3, Q2, ch * 4, V[0], V[1], V[2]);
          p[i] = P[ch * 3] + V[3];
          p[i + 1] = P[ch * 3 + 1] + V[4];
          p[i + 2] = P[ch * 3 + 2] + V[5];
        }
      }
      for (const c of this.hf) for (let j = 1; j < c.m; j++) {
        const p = c.p, i = j * 3, g = c.id ? -1 : 1;
        qrotc(V, 0, Q2, ch * 4, p[i] - P[ch * 3], p[i + 1] - P[ch * 3 + 1], p[i + 2] - P[ch * 3 + 2]);
        const lim = c.r[i + 2] - this.rest[ch * 3 + 2] - 4e-3 * S, x = V[0] * g, xl = x < 0.036 * S ? 0.036 * S : x > 0.115 * S ? 0.115 * S : x;
        if (V[2] < lim || x !== xl) {
          V[2] = max(V[2], lim);
          V[0] = xl * g;
          qrot(V, 3, Q2, ch * 4, V[0], V[1], V[2]);
          p[i] = P[ch * 3] + V[3];
          p[i + 1] = P[ch * 3 + 1] + V[4];
          p[i + 2] = P[ch * 3 + 2] + V[5];
        }
      }
    }
    // ---------------------------------------------------------------- 行列
    _palette() {
      const M = this.pal, Q2 = this.Q, P = this.P, R = this.rest, n = this.n, f0 = this.ch[0].bones[0];
      for (let i = 0; i < f0; i++) {
        const k = i * 12, q = i * 4, s = this.sc[i], x = Q2[q], y = Q2[q + 1], z = Q2[q + 2], w = Q2[q + 3], a = (1 - 2 * (y * y + z * z)) * s, b = 2 * (x * y - z * w) * s, c = 2 * (x * z + y * w) * s, d = 2 * (x * y + z * w) * s, e = (1 - 2 * (x * x + z * z)) * s, f = 2 * (y * z - x * w) * s, g = 2 * (x * z - y * w) * s, h = 2 * (y * z + x * w) * s, l = (1 - 2 * (x * x + y * y)) * s, X = R[i * 3], Y = R[i * 3 + 1], Z = R[i * 3 + 2];
        M[k] = a;
        M[k + 1] = b;
        M[k + 2] = c;
        M[k + 3] = P[i * 3] - a * X - b * Y - c * Z;
        M[k + 4] = d;
        M[k + 5] = e;
        M[k + 6] = f;
        M[k + 7] = P[i * 3 + 1] - d * X - e * Y - f * Z;
        M[k + 8] = g;
        M[k + 9] = h;
        M[k + 10] = l;
        M[k + 11] = P[i * 3 + 2] - g * X - h * Y - l * Z;
      }
      for (const c of this.ch) for (let j = 0; j < c.bones.length; j++) {
        const i = c.bones[j], k = i * 12, st = this._chainFrame(c, j, c.p, F1, false) / c.len[j + 1], r = c.FR, o = j * 9, X = c.r[j * 3], Y = c.r[j * 3 + 1], Z = c.r[j * 3 + 2];
        for (let a = 0; a < 3; a++) {
          const u = F1[a * 3] * st, v = F1[a * 3 + 1], w = F1[a * 3 + 2];
          const m0 = u * r[o] + v * r[o + 1] + w * r[o + 2], m1 = u * r[o + 3] + v * r[o + 4] + w * r[o + 5], m2 = u * r[o + 6] + v * r[o + 7] + w * r[o + 8];
          M[k + a * 4] = m0;
          M[k + a * 4 + 1] = m1;
          M[k + a * 4 + 2] = m2;
          M[k + a * 4 + 3] = c.p[j * 3 + a] - m0 * X - m1 * Y - m2 * Z;
        }
        P[i * 3] = c.p[j * 3];
        P[i * 3 + 1] = c.p[j * 3 + 1];
        P[i * 3 + 2] = c.p[j * 3 + 2];
      }
    }
    /** 世界座標の [x,y,z]。骨の名前のほか、handL/R は手のひら、fingerL/R は人差し指の先、head は頭の中心、eyes は目の間 */
    joints(name, out = [0, 0, 0]) {
      const S = this.S, g = /R$/.test(name) ? -1 : 1, ca = cos(this.arm), sa = sin(this.arm);
      let i = this.ix[name], x = 0, y = 0, z = 0;
      if (name === "handL" || name === "handR") {
        x = g * ca * 0.055 * S;
        y = -sa * 0.055 * S;
      } else if (name === "fingerL" || name === "fingerR") {
        i = this.ix["index2" + name.slice(-1)];
        x = g * ca * 0.03 * S;
        y = -sa * 0.03 * S;
      } else if (name === "head") {
        y = 0.075 * S;
      } else if (name === "eyes") {
        i = this.b.head;
        y = 0.05 * S;
        z = 0.09 * S;
      }
      if (i === void 0) return null;
      qrot(V, 16, this.Q, i * 4, x, y, z);
      out[0] = this.P[i * 3] + V[16];
      out[1] = this.P[i * 3 + 1] + V[17];
      out[2] = this.P[i * 3 + 2] + V[18];
      return out;
    }
  };
  var f_v = (v) => clamp2(v / 1.2, 0, 1);

  // src/game/track.js
  var Track = class {
    constructor(W2) {
      this.p = W2.loop;
      this.n = this.p.length / 3;
      this.L = W2.loopLen;
      this.last = this.L - (this.n - 1) * 4;
    }
    mod(s) {
      s %= this.L;
      return s < 0 ? s + this.L : s;
    }
    at(s) {
      s = this.mod(s);
      const n = this.n;
      let i = Math.min(Math.floor(s / 4), n - 1), f = i === n - 1 ? (s - i * 4) / this.last : s / 4 - i;
      const g = (k) => {
        k = (k % n + n) % n;
        return [this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]];
      };
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), o = [0, 0, 0];
      for (let k = 0; k < 3; k++) o[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
      return o;
    }
    dir(s, h = 3) {
      return norm(sub(this.at(s + h), this.at(s - h)));
    }
    // 車両の行列: 前後の台車の位置から。roll = 曲線での傾き
    car(s, half, roll = 0, bob = 0) {
      const a = this.at(s + half), b = this.at(s - half), z = norm(sub(a, b));
      let x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      if (roll) {
        const c = Math.cos(roll), q = Math.sin(roll), x2 = add(mul(x, c), mul(y, q)), y2 = add(mul(x, -q), mul(y, c));
        x = x2;
        y = y2;
      }
      const o = add(mul(add(a, b), 0.5), mul(y, bob));
      return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, o[0], o[1], o[2], 1]);
    }
    curve(s) {
      const a = this.dir(s - 12), b = this.dir(s + 12);
      return a[0] * b[2] - a[2] * b[0];
    }
    // 曲がり具合（左が負）
  };
  var OFF = { loco: 5.6, tender: 14, deck: 25.7, coach: 42.4, gap: 16.7 };
  var DECK_Y = 1.12;
  var Train = class {
    constructor(track, world, st) {
      this.t = track;
      this.w = world;
      this.head = -9999;
      this.v = 0;
      this.dist = 0;
      this.show = false;
      const W2 = world.m, T2 = W2.train, P = W2.pids, c0 = T2.cars[3][0], stride = T2.coachStride;
      this.cars = [];
      const add1 = (k, off, half, rw, po) => {
        const c = { k, off, half, rw, po, s: 0, m: world.ident, show: false };
        this.cars.push(c);
        world.cars.push(c);
      };
      add1(0, OFF.loco, 3.4, 0.72, 0);
      add1(1, OFF.tender, 2.2, 0.42, 0);
      add1(2, OFF.deck, 5.4, 0.43, 0);
      let id = P.length;
      for (let i = 0; i < 5; i++) {
        let po = 0;
        if (i) {
          const sid = st.get(`coach_${i + 1}`) ?? st.get("coach_1");
          po = id - c0;
          for (let j = 0; j < stride; j++) world.putPid(id++, P[c0 + j], sid);
        }
        add1(3, OFF.coach + i * OFF.gap, 5.4, 0.43, po);
      }
      world.syncPid();
      this.deck = this.cars[2];
      this.loco = this.cars[0];
    }
    set(head, time) {
      const v = Math.abs(this.v);
      this.head = head;
      for (const c of this.cars) {
        const s = head - c.off, cv2 = this.t.curve(s), roll = clamp(cv2 * v * 65e-4, -0.075, 0.075), bob = v > 0.5 ? Math.sin(time * 7.3 + c.off) * 6e-3 * Math.min(1, v / 14) : 0;
        c.m = this.t.car(s, c.half, roll, bob);
        c.s = this.dist;
        c.show = this.show;
        c.at = s;
      }
    }
    // 車両局所 → 世界
    pt(c, p) {
      const m = c.m;
      return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    }
    inv(c, p) {
      const m = c.m, x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14];
      return [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
    }
    yaw(c) {
      return Math.atan2(c.m[8], c.m[10]);
    }
  };
  function rideProfile(T2, up = 6, down = 9) {
    const N2 = 600, a = new Float32Array(N2 + 1);
    let s = 0;
    for (let i = 1; i <= N2; i++) {
      const t = (i - 0.5) / N2 * T2;
      const v = smooth(0, up, t) * lerp(0.03, 1, smooth(T2, T2 - down, t));
      s += v;
      a[i] = s;
    }
    for (let i = 0; i <= N2; i++) a[i] /= s;
    return (t) => {
      const x = clamp(t / T2) * N2, i = Math.min(N2 - 1, Math.floor(x));
      return lerp(a[i], a[i + 1], x - i);
    };
  }

  // src/game/princess.js
  var WALK = 1.45;
  var RUN = 2.35;
  var Princess = class {
    constructor(rig, nav, train) {
      this.rig = rig;
      this.nav = nav;
      this.tr = train;
      this.on = null;
      this.p = [-12.5, 0, 0.8];
      this.h = -0.5;
      this.v = 0;
      this.path = [];
      this.then = null;
      this.g = null;
      this.gq = [];
      this.look = null;
      this.pose = "stand";
      this.seatH = 0;
      this.mood = 0.5;
      this.wind = [0, 0, 0];
      this.face = null;
      this.hop = 0;
      this.pal = new Float32Array(rig.pal.length);
      this.steps = 0;
      this.onStep = null;
      this.idle = 0;
      rig.place(this.p[0], 0, this.p[2], this.h);
      this.gy = () => 0;
    }
    get walk() {
      return this.on ? this.nav.deck : this.nav.walk;
    }
    get busy() {
      return this.path.length > 0 || !!this.g || this.gq.length > 0;
    }
    ground(x, z) {
      if (this.on) return DECK_Y;
      const zc = 2.62;
      return this.bridge ? lerp(0, this.bridge, clamp((z - zc + 0.03) / 0.06)) : 0;
    }
    // 乗り降りのときだけ車両の床へ続く
    // 床の上の点へ歩く
    go(x, z, then = null, face = null, run = null) {
      if (this.pose === "sit") this.stand();
      const P = this.walk.path([this.p[0], this.p[2]], [x, z]);
      this.path = P;
      this.then = then;
      this.face = face;
      this.idle = 0;
      let L = 0, a = [this.p[0], this.p[2]];
      for (const q of P) {
        L += Math.hypot(q[0] - a[0], q[1] - a[1]);
        a = q;
      }
      this.max = run ?? (L > 3.4 ? RUN : WALK);
      return L;
    }
    goRaw(pts, then) {
      this.path = pts.slice();
      this.then = then;
      this.face = null;
      this.max = WALK;
    }
    stop() {
      this.path = [];
      this.then = null;
    }
    gesture(name, target2 = null, at = null, onAt = null) {
      this.gq.push({ name, target: target2, at, onAt, t: 0 });
      if (this.gq.length > 3) this.gq.splice(1, 1);
    }
    clearG() {
      this.gq.length = 0;
    }
    sit(x, z, h, seatH) {
      this.go(x, z, () => {
        this.pose = "sit";
        this.seatH = seatH;
      }, h);
    }
    stand() {
      this.pose = "stand";
    }
    // 世界の点を姫のいる床の座標へ
    toLocal(p) {
      return this.on ? this.tr.inv(this.on, p) : p;
    }
    toWorld(p) {
      return this.on ? this.tr.pt(this.on, p) : p;
    }
    get world() {
      return this.toWorld(this.p);
    }
    head() {
      const q = this.rig.joints("head");
      return this.toWorld([q[0], q[1], q[2]]);
    }
    hand(right = true) {
      const q = this.rig.joints(right ? "fingerR" : "fingerL");
      return this.toWorld([q[0], q[1], q[2]]);
    }
    // 乗り移り: 止まっている列車のそばで座標の取り方だけ替える（見た目は動かない）
    board(car) {
      const m = car.m, y = this.tr.yaw(car);
      this.rig.carry(-m[12], -m[13], -m[14], -y, m[12], m[14]);
      this.p = this.tr.inv(car, this.p);
      this.h = wrap(this.h - y);
      this.on = car;
      this.bridge = 0;
    }
    leave() {
      const c = this.on, m = c.m, y = this.tr.yaw(c);
      const w = this.tr.pt(c, this.p);
      this.rig.carry(m[12], m[13], m[14], y, 0, 0);
      this.p = w;
      this.h = wrap(this.h + y);
      this.on = null;
    }
    update(dt) {
      let P = this.p, want = 0, wh = this.h;
      if (this.path.length) {
        let q = this.path[0], dx = q[0] - P[0], dz = q[1] - P[2], d = Math.hypot(dx, dz);
        while (this.path.length > 1 && d < 0.22) {
          this.path.shift();
          q = this.path[0];
          dx = q[0] - P[0];
          dz = q[1] - P[2];
          d = Math.hypot(dx, dz);
        }
        let rest = d;
        for (let i = 1; i < this.path.length; i++) rest += Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1]);
        if (this.path.length === 1 && d < 0.05) {
          this.path = [];
          const f = this.then;
          this.then = null;
          if (f) {
            f();
            P = this.p;
            wh = this.h;
          }
        } else {
          wh = Math.atan2(dx, dz);
          const turn = Math.abs(wrap(wh - this.h));
          want = Math.min(this.max, Math.sqrt(2 * 2.2 * rest) + 0.12) * clamp(1.25 - turn * 0.85, 0.05, 1);
          this.d1 = d;
        }
      } else if (this.face !== null) {
        wh = this.face;
        if (Math.abs(wrap(wh - this.h)) < 0.03) this.face = null;
      }
      this.v += clamp(want - this.v, -5.5 * dt, 2.8 * dt);
      if (!this.path.length && this.v < 0.3) this.v = Math.max(0, this.v - 3 * dt);
      const rate = this.path.length ? 7.5 : 4.2;
      const dh = clamp(wrap(wh - this.h), -rate * dt, rate * dt);
      this.h = wrap(this.h + dh * (this.path.length ? 1 : 0.9));
      if (this.path.length) {
        const step = Math.min(this.v * dt, this.d1);
        const nx = P[0] + Math.sin(this.path.length ? Math.atan2(this.path[0][0] - P[0], this.path[0][1] - P[2]) : this.h) * step, nz = P[2] + Math.cos(Math.atan2(this.path[0][0] - P[0], this.path[0][1] - P[2])) * step;
        P[0] = nx;
        P[2] = nz;
      }
      P[1] = this.ground(P[0], P[2]);
      if (!this.g && this.gq.length && !this.path.length && (this.face === null || Math.abs(wrap(this.face - this.h)) < 0.4)) {
        this.g = this.gq.shift();
        this.g.t = 0;
      }
      const g = this.g;
      if (g) {
        const t0 = g.t;
        g.t += dt;
        if (g.at !== null && t0 < g.at && g.t >= g.at && g.onAt) g.onAt();
        if (g.t >= GESTURES[g.name]) this.g = null;
      }
      this.idle = this.busy ? 0 : this.idle + dt;
      const L = (p) => p ? this.toLocal(p) : null;
      let w = this.wind;
      if (this.on) {
        const m = this.on.m;
        w = [m[0] * w[0] + m[2] * w[2], 0, m[8] * w[0] + m[10] * w[2]];
      }
      const sp = Math.hypot(w[0], w[2]);
      if (sp > 7) w = [w[0] / sp * 7, 0, w[2] / sp * 7];
      this.rig.update(dt, { x: P[0], y: P[1], z: P[2], heading: this.h, speed: this.v, groundY: (x, z) => this.ground(x, z), look: L(this.look), wind: w, pose: this.pose, seatH: this.seatH, gesture: this.g ? { name: this.g.name, t: this.g.t, target: L(this.g.target) } : null, mood: this.mood });
      this.acc = (this.acc || 0) + this.v * dt;
      const st = 0.42 + this.v * 0.14;
      if (this.v > 0.4 && this.acc > st) {
        this.acc = 0;
        this.steps++;
        if (this.onStep) this.onStep(this.v, !!this.on);
      }
      void damp;
    }
    // 描くための行列（車両に乗っている間は車両の行列を掛ける）
    palette() {
      const a = this.rig.pal, o = this.pal;
      if (!this.on) {
        o.set(a);
        return o;
      }
      const m = this.on.m;
      for (let i = 0; i < a.length; i += 12) for (let c = 0; c < 4; c++) {
        const x = a[i + c], y = a[i + 4 + c], z = a[i + 8 + c], w = c === 3 ? 1 : 0;
        o[i + c] = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
        o[i + 4 + c] = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
        o[i + 8 + c] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
      }
      return o;
    }
  };

  // src/game/camera.js
  var MIN = 1.5;
  var MAX = 165;
  var Camera = class {
    constructor(nav) {
      this.nav = nav;
      this.yaw = 0.2;
      this.pitch = 0.32;
      this.dist = 13;
      this.ty = 0.2;
      this.tp = 0.32;
      this.td = 13;
      this.vy = 0;
      this.vp = 0;
      this.tgt = [0, 1, 0];
      this.eye = [4, 9, 20];
      this.fwd = [0, 0, -1];
      this.fov = 0.8;
      this.base = 0;
      this.d = 13;
      this.shot = null;
      this.k = 0;
      this.touch = 99;
      this.lift = 0;
      this.pull = 1;
      this.home = [0, 3, -4];
      this.shake = 0;
      this.floor = -1e9;
    }
    // 指で回す・寄せる
    drag(dx, dy) {
      this.ty -= dx * 3.4;
      this.tp = clamp(this.tp + dy * 2.4, -0.42, 1.35);
      this.vy = -dx * 3.4;
      this.vp = dy * 2.4;
      this.grab();
    }
    zoom(k) {
      this.td = clamp(this.td * k, MIN, MAX);
      this.grab();
    }
    grab() {
      this.touch = 0;
      if (this.shot && !this.shot.done) this.free(1);
    }
    // 見せ場の構図 {path:(t)=>({eye,at,fov}), T:秒, in:, out:}
    play(path, T2, { fin = 1.4, out = 1.6, hold = false } = {}) {
      if (this.shot) {
        this.from = { eye: this.eye.slice(), at: this.at.slice(), fov: this.fovN };
      } else this.from = null;
      this.shot = { path, T: T2, t: 0, fin, out, hold, done: false };
      this.xk = 0;
    }
    free(out = 1.6) {
      if (this.shot && !this.shot.done) {
        this.shot.done = true;
        this.shot.out = out;
        this.shot.te = this.shot.t;
        this.shot.k0 = this.k;
      }
    }
    // 停まっている列車も障害物（展望車は低いので床と手すりだけ）
    trainD(p) {
      const T2 = this.train;
      let m = 99;
      if (!T2) return m;
      for (const c of T2.cars) {
        if (c.at === void 0) continue;
        const dx = p[0] - c.m[12], dz = p[2] - c.m[14];
        if (dx * dx + dz * dz > 400) continue;
        const q = T2.inv(c, p), hy = c.k === 2 ? 1.1 : 1.95, cy = c.k === 2 ? 1 : 1.95, hz2 = c.k === 0 ? 5.6 : c.k === 1 ? 3.2 : 8;
        const x = Math.max(0, Math.abs(q[0]) - 1.5), y = Math.max(0, Math.abs(q[1] - cy) - hy), z = Math.max(0, Math.abs(q[2]) - hz2);
        m = Math.min(m, Math.hypot(x, y, z));
      }
      return m;
    }
    clear(p) {
      const a = this.nav.near.at(p);
      return Math.min(a < 90 ? a : this.nav.far.at(p), this.train ? this.trainD(p) : 99);
    }
    // 目への道すじ: 注視点から d の向きへ何 m 進めるか。柱のように細い物（左右がすぐ開けている物）は越えてよい
    reach(o, d, L, pad, t = 0.9) {
      t = Math.min(t, L);
      const sx = d[2], sz = -d[0], q = Math.hypot(sx, sz) || 1;
      for (let i = 0; i < 90 && t < L; i++) {
        const p = add(o, mul(d, t)), r = this.clear(p);
        if (r < pad && t > 1) {
          const w = 0.62, a = this.clear([p[0] + sx / q * w, p[1], p[2] + sz / q * w]), b = this.clear([p[0] - sx / q * w, p[1], p[2] - sz / q * w]);
          if (Math.max(r, 0) < pad && a > 0.2 && b > 0.2 && t + 0.5 < L) {
            t += 0.3;
            continue;
          }
          return t;
        }
        t += Math.max(0.12, (r - pad) * 0.85);
      }
      return L;
    }
    // 追う点 p, 車両の向き base（列車に乗っている間、視点も一緒に回る）
    update(dt, p, base = 0, moving = false) {
      this.touch += dt;
      let db = wrap(base - this.base);
      this.base = base;
      this.ty += db;
      this.yaw += db;
      const k = 1 - Math.exp(-dt * 11);
      this.yaw += (this.ty - this.yaw) * k;
      this.pitch += (this.tp - this.pitch) * k;
      this.dist *= Math.pow(this.td / this.dist, 1 - Math.exp(-dt * 8));
      if (this.touch > 0.05) {
        this.ty += this.vy * Math.exp(-this.touch * 5) * 0.25;
        this.tp = clamp(this.tp + this.vp * Math.exp(-this.touch * 5) * 0.25, -0.42, 1.35);
      }
      const far = smooth(16, 110, this.dist), near = 1 - smooth(1.6, 7, this.dist);
      const c = mix3([p[0], p[1] + lerp(1.05, 1.24, near) + this.lift, p[2]], this.home, moving ? 0 : far * 0.85);
      const s = moving ? 1 : 1 - Math.exp(-dt * 6);
      for (let i = 0; i < 3; i++) this.tgt[i] = lerp(this.tgt[i], c[i], s);
      if (moving) this.tgt = c;
      const pad0 = clamp(this.dist * 0.05, 0.22, 0.9), ray = (pt) => {
        const cq = Math.cos(pt);
        return this.reach(this.tgt, [Math.sin(this.yaw) * cq, Math.sin(pt), Math.cos(this.yaw) * cq], this.dist, pad0);
      };
      let ex = 0;
      if (this.train && !moving && !(this.shot && !this.shot.done) && ray(this.pitch) < this.dist * 0.98) {
        let b = ray(this.pitch);
        for (let q = 0.08; this.pitch + q < 1.3; q += 0.08) {
          const r = ray(this.pitch + q);
          if (r > b + 1.5) {
            b = r;
            ex = q;
          }
          if (r >= this.dist * 0.98) break;
        }
      }
      this.ex = lerp(this.ex || 0, ex, 1 - Math.exp(-dt * 2.2));
      const P = this.pitch + this.ex;
      const cp = Math.cos(P), d = [Math.sin(this.yaw) * cp, Math.sin(P), Math.cos(this.yaw) * cp];
      this.d0 = d;
      let ok = this.dist, pad = clamp(this.dist * 0.05, 0.22, 0.9);
      {
        const t0 = Math.min(0.9, this.dist), t = this.reach(this.tgt, d, this.dist, pad, this.clear(add(this.tgt, mul(d, t0))) < pad ? 1.3 : t0);
        ok = t < this.dist ? Math.max(1.2, t - 0.1) : this.dist;
      }
      this.blocked = ok < this.dist * 0.98;
      const solid = !moving && this.clear(add(this.tgt, mul(d, this.d))) < 0.25;
      this.bt = clamp((this.bt || 0) + (ok < this.dist * 0.85 ? dt : -dt * 2), 0, 0.8);
      if (!solid && this.bt < 0.45) ok = Math.max(ok, this.d);
      if (moving) ok = this.bt < 0.45 ? this.dist : Math.max(ok, 3.2);
      {
        const k2 = ok < this.d ? solid ? 9 : 3 : moving ? 1.6 : 1.8, dd = (ok - this.d) * (1 - Math.exp(-dt * k2)), m = (solid ? 26 : 9) * dt;
        this.d += clamp(dd, -m, m);
      }
      let e = add(this.tgt, mul(d, this.d));
      for (let i = 0; i < 30 && this.clear(e) < 0.16; i++) e = add(e, [0, 0.25, 0]);
      let at = this.tgt, fov = this.fovBase ?? 0.8;
      const S = this.shot;
      if (S) {
        S.t += dt;
        if (!S.done && S.t >= S.T && !S.hold) {
          S.done = true;
          S.te = S.t;
          S.k0 = 1;
        }
        this.k = S.done ? S.k0 * (1 - ease((S.t - S.te) / S.out)) : S.fin <= 0 ? 1 : ease(S.t / S.fin);
        const q = S.path(S.t);
        let qe = q.eye, qa = q.at, qf = q.fov ?? fov;
        if (this.from && S.fin > 0 && !S.done) {
          const u = ease(S.t / S.fin);
          qe = mix3(this.from.eye, qe, u);
          qa = mix3(this.from.at, qa, u);
          qf = lerp(this.from.fov, qf, u);
          this.k = 1;
        }
        e = mix3(e, qe, this.k);
        at = mix3(at, qa, this.k);
        fov = lerp(fov, qf, this.k);
        if (S.done && S.t - S.te >= S.out) {
          this.shot = null;
          this.k = 0;
        }
      }
      if (this.shake > 1e-3) {
        this.shake *= Math.exp(-dt * 3.2);
        const t = performance.now() * 1e-3;
        e = add(e, [Math.sin(t * 31) * this.shake * 0.05, Math.sin(t * 37 + 1) * this.shake * 0.05, 0]);
      }
      this.eye = e;
      this.at = at;
      this.fovN = fov;
      const f = sub(at, e);
      this.fwd = len(f) < 1e-4 ? [0, 0, -1] : norm(f);
      void dist;
      void damp;
    }
    // 縦長の画面では縦の画角を広げて横の見える幅を保つ
    fovy(asp) {
      const f = this.fovN;
      return asp >= 1.3 ? f : 2 * Math.atan(Math.tan(f / 2) * Math.pow(1.3 / asp, 0.62));
    }
  };

  // src/game/react.js
  var W = [1, 0.62, 0.26];
  var C = { gold: [1, 0.66, 0.28], cream: [1, 0.8, 0.52], pink: [1, 0.45, 0.5], leaf: [0.55, 0.85, 0.3], sky: [0.4, 0.72, 1], mint: [0.38, 0.95, 0.72], lilac: [0.72, 0.55, 1], rose: [1, 0.38, 0.3] };
  var ACTS = {
    lamp: { hop: 0.05, col: C.gold, glow: 1, snd: "chime", fx: "motes", lit: 1 },
    beacon: { hop: 0.03, col: C.cream, glow: 1.4, snd: "chime", fx: "motes", lit: 1 },
    house: { hop: 0.075, col: C.gold, glow: 0.3, snd: "wood", fx: "house", lit: 1 },
    window: { hop: 0.03, col: C.gold, glow: 0.6, snd: "door", fx: "petals", lit: 1, open: 1 },
    door: { hop: 0.02, col: C.gold, glow: 0.5, snd: "door", fx: "motes", open: 1 },
    bell: { hop: 0.03, col: C.gold, glow: 0.7, snd: "bell", fx: "notes", swing: 1 },
    clock: { hop: 0.06, col: C.cream, glow: 1, snd: "clock", fx: "notes", lit: 1 },
    tree: { hop: 0.05, wob: 0.09, col: C.leaf, glow: 0.12, snd: "leaf", fx: "leaves" },
    grass: { hop: 0.22, wob: 0.03, col: C.mint, glow: 0.14, snd: "leaf", fx: "flowers" },
    flower: { hop: 0.12, wob: 0.05, col: C.pink, glow: 0.25, snd: "pluck", fx: "flowers" },
    water: { hop: 0.02, col: C.sky, glow: 0.7, snd: "water", fx: "drops" },
    rock: { hop: 0.03, col: C.lilac, glow: 0.45, snd: "stone", fx: "dust" },
    land: { hop: 0.012, col: C.mint, glow: 0.3, snd: "drum", fx: "dust" },
    road: { hop: 0.02, col: C.gold, glow: 0.4, snd: "stone", fx: "dust" },
    bridge: { hop: 0.02, col: C.cream, glow: 0.4, snd: "stone", fx: "motes" },
    rail: { hop: 0.02, col: C.sky, glow: 0.6, snd: "rail", fx: "motes" },
    signal: { hop: 0.03, col: C.rose, glow: 0.7, snd: "signal", fx: "motes", swing: 1, lit: 1 },
    spin: { hop: 0.03, col: C.cream, glow: 0.3, snd: "spin", fx: "dust", spin: 1, lit: 1 },
    ship: { hop: 0.06, wob: 0.02, col: C.gold, glow: 0.35, snd: "horn", fx: "puff", lit: 1 },
    balloon: { hop: 0.09, wob: 0.03, col: C.rose, glow: 0.5, snd: "puff", fx: "dust", lit: 1 },
    cart: { hop: 0.1, wob: 0.03, col: C.gold, glow: 0.25, snd: "wood", fx: "puff" },
    train: { hop: 0.04, col: C.gold, glow: 0.35, snd: "whistle", fx: "steam", lit: 1 },
    person: { hop: 0.3, wob: 0.05, col: C.pink, glow: 0.35, snd: "voice", fx: "hearts" },
    cat: { hop: 0.42, wob: 0.1, col: C.pink, glow: 0.3, snd: "meow", fx: "hearts" },
    bird: { hop: 0.35, wob: 0.12, col: C.sky, glow: 0.3, snd: "bird", fx: "feathers" },
    prop: { hop: 0.16, wob: 0.04, col: C.gold, glow: 0.3, snd: "wood", fx: "dust" },
    metal: { hop: 0.09, wob: 0.03, col: C.sky, glow: 0.35, snd: "metal", fx: "dust" },
    cloth: { hop: 0.07, wob: 0.1, col: C.rose, glow: 0.3, snd: "cloth", fx: "petals" },
    tower: { hop: 0.025, col: C.gold, glow: 0.45, snd: "bell", fx: "notes", lit: 1 },
    star: { hop: 0.08, col: C.cream, glow: 0.9, snd: "star", fx: "stars" },
    fire: { hop: 0.1, col: C.rose, glow: 1.2, snd: "puff", fx: "embers", lit: 1 }
  };
  var React = class {
    constructor(world, sem, fx, audio2) {
      this.w = world;
      this.fx = fx;
      this.au = audio2;
      this.st = world.m.st;
      this.n = this.st.length;
      const n = this.n;
      this.id = new Map(this.st.map((s, i) => [s.id, i]));
      this.sem = sem;
      this.S = world.S;
      const F = () => new Float32Array(n);
      Object.assign(this, { y: F(), vy: F(), x: F(), vx: F(), a: F(), va: F(), at: F(), lit: F(), litT: F(), litV: new Float32Array(n).fill(1.6), ar: F(), arT: F(), g: new Float32Array(n * 3), ph: F(), sp: F(), active: /* @__PURE__ */ new Set(), mv: new Uint8Array(n), openUntil: F() });
      this.q = [];
      this.slideOf = new Map(world.m.pids.filter((p) => p[1] === 3 && !/^coach_|^loco/.test(this.st[p[0]].id)).map((p) => [p[0], [p[5], p[6], p[7], p[8]]]));
      this.t = 0;
      this.rings = [];
      this.count = 0;
      this.log = null;
      this.r = rng(77);
      this.rate = 0;
      this.st.forEach((s, i) => {
        this.mv[i] = s.mv === "spin" ? 2 : s.mv === "slide" ? 3 : s.mv ? 1 : 0;
        this.ph[i] = this.r() * 6.28;
      });
      this.act = sem.map((e) => ACTS[e.touch.act] || ACTS.prop);
      this.spins = [];
      this.slides = [];
      this.sway = [];
      this.st.forEach((s, i) => {
        if (this.mv[i] === 2) this.spins.push(i);
        else if (this.mv[i] === 3 && !/coach|loco/.test(s.id)) this.slides.push(i);
        else if (/weather|windsock/.test(s.id)) this.sway.push(i);
      });
      this.carSid = new Set(this.st.map((s, i) => /^(observation_|star_globe|locomotive|tender|coach_)/.test(s.id) ? i : -1).filter((i) => i >= 0));
      this.carOf = this.st.map((s) => /^(observation_|star_globe)/.test(s.id) ? 2 : s.id === "locomotive" ? 0 : s.id === "tender" ? 1 : /^coach_/.test(s.id) ? 2 + +s.id.slice(6) : -1);
    }
    // 構造物の中心（車両の物は今の位置へ）
    center(sid) {
      const s = this.st[sid], k = this.carOf[sid];
      if (k >= 0 && this.train) {
        const c2 = this.train.cars[k];
        return this.train.pt(c2, k === 2 ? s.p : [0, 1.9, 0]);
      }
      const c = [(s.lo[0] + s.hi[0]) / 2, (s.lo[1] + s.hi[1]) / 2, (s.lo[2] + s.hi[2]) / 2], m = this.slideOf.get(sid);
      if (m) {
        const q = this.S[sid * 8 + 2] * m[3];
        for (let i = 0; i < 3; i++) c[i] += m[i] * q;
      }
      return c;
    }
    // 動いている乗り物は今いる所
    size(sid) {
      const s = this.st[sid];
      if (this.carOf[sid] >= 0) return 3;
      return Math.max(0.3, Math.hypot(s.hi[0] - s.lo[0], s.hi[1] - s.lo[1], s.hi[2] - s.lo[2]));
    }
    light(sid, v = 1, speed = 1.6) {
      this.litT[sid] = v;
      this.litV[sid] = speed;
      this.arT[sid] = v;
      this.active.add(sid);
    }
    setLit(sid, v) {
      this.lit[sid] = this.litT[sid] = v;
      this.ar[sid] = this.arT[sid] = v;
      this.active.add(sid);
    }
    open(sid, v, secs = 0) {
      this.at[sid] = v;
      this.openUntil[sid] = secs ? this.t + secs : 0;
      this.active.add(sid);
    }
    ring(p, r1, col, dur = 1.2, w = 0) {
      if (this.rings.length >= 5) this.rings.shift();
      this.rings.push({ p, r1, col, t: 0, dur, w: w || Math.max(0.25, r1 * 0.16) });
    }
    // 触る: p = 指が当たった所, depth = 連鎖の段
    touch(sid, p, eye, depth = 0, seen = null, power = 1) {
      const e = this.sem[sid];
      if (!e) return false;
      const A = this.act[sid], s = this.st[sid];
      seen = seen || /* @__PURE__ */ new Set();
      if (seen.has(sid)) return false;
      seen.add(sid);
      this.count++;
      if (this.log) this.log(sid, depth);
      const c = p || this.center(sid), H2 = this.size(sid), d = dist(c, eye), k = power * Math.pow(0.82, depth), u = clamp(d * 0.013, 0.05, 40);
      const big = clamp(6 / Math.max(6, H2), 0.18, 1);
      this.vy[sid] += A.hop * 15 * k * lerp(big, 1, 0.35);
      this.vx[sid] += (A.wob || 0) * 14 * k * (this.r() < 0.5 ? 1 : -1);
      const g = A.glow * k * (this.nightK ?? 0.4);
      for (let i = 0; i < 3; i++) this.g[sid * 3 + i] = Math.min(4, this.g[sid * 3 + i] + A.col[i] * g);
      if (A.lit) {
        const on = this.litT[sid] > 0.5;
        if (depth === 0 && on && !this.keep?.has(sid)) {
          this.blink(sid);
        } else if (!on) this.light(sid, 1, 3);
      }
      if (A.open || this.mv[sid] === 1 && !A.swing) {
        const o = this.at[sid] > 0.5;
        this.open(sid, o && depth === 0 ? 0 : 1, 7);
      }
      if (A.swing || this.mv[sid] === 1 && A.swing) this.va[sid] += (this.r() < 0.5 ? 1 : -1) * 5.5 * k;
      if (this.mv[sid] >= 2) this.sp[sid] = Math.min(9, this.sp[sid] + 4.5 * k);
      this.active.add(sid);
      if (depth < 2) this.ring(c, clamp(H2 * 0.9, 0.9, 260), A.col.map((x) => x * (this.ringK ?? 0.5) * k), clamp(0.7 + H2 * 0.02, 0.8, 2.4));
      this.spray(A.fx, c, u, k, s, A.col, depth);
      this.au.play(A.snd, { k: e.note ?? sid, d, size: H2, depth, id: s.id, pan: this.pan ? this.pan(c) : 0 });
      if (depth < 3) for (const n of e.chain) {
        const t = this.id.get(n.to);
        if (t !== void 0 && !seen.has(t)) this.q.push({ at: this.t + n.after, sid: t, depth: depth + 1, seen, power });
      }
      return true;
    }
    blink(sid) {
      this.lit[sid] = 0.15;
      this.litV[sid] = 2.2;
    }
    // 粒のふるまい。大きさ u は「画面での見え方」が距離によらず同じになるよう決める
    spray(n, c, u, k, s, col, depth) {
      const F = this.fx, r = this.r, N2 = (x) => Math.max(1, Math.round(x * k * (depth ? 0.55 : 1))), R = () => r() * 2 - 1, em = (o) => F.emit({ ...o }), hot = this.fxK ?? 1;
      const pos = (q = 3) => [c[0] + R() * u * q, c[1] + R() * u * q * 0.6, c[2] + R() * u * q];
      const mote = (cc, q = 1, up = 5) => em({ p: pos(2.5), v: [R() * u * 5, (0.4 + r()) * u * up, R() * u * 5], life: 0.9 + r() * 0.9, size: u * (0.35 + r() * 0.5) * q, col: cc, a: 0.9 * hot, kind: 0, drag: 1.2, wind: 0 });
      const puff = (cc, q = 1, a = 0.5) => em({ p: pos(1.5), v: [R() * u * 3, (1 + r()) * u * 4, R() * u * 3], life: 1.4 + r(), size: u * 1.2 * q, grow: u * 2.2, col: cc, a, kind: 1, drag: 1.4, rot: r() * 6, spin: R() * 0.5, wind: 0.2 });
      const leaf = (cc, q = 1, up = 8) => em({ p: pos(3.5), v: [R() * u * 7, (0.3 + r()) * u * up, R() * u * 7], life: 1.8 + r() * 1.6, size: u * (0.32 + r() * 0.3) * q, asp: 0.7, col: cc, a: 1, kind: 2, drag: 1.5, g: u * 5, rot: r() * 6, spin: R() * 5, sway: u * 2.2, wind: 0.3 });
      const star = (cc, q = 1) => em({ p: pos(2.5), v: [R() * u * 7, (0.6 + r()) * u * 9, R() * u * 7], life: 1 + r() * 0.8, size: u * (0.5 + r() * 0.5) * q, col: cc, a: 1 * hot, kind: 3, drag: 1.4, g: u * 5, rot: r() * 6, spin: R() * 4, wind: 0 });
      const P = [[0.86, 0.36, 0.42], [0.92, 0.7, 0.3], [0.9, 0.8, 0.72], [0.62, 0.46, 0.8]], G2 = [[0.42, 0.62, 0.16], [0.8, 0.62, 0.16], [0.3, 0.52, 0.2]];
      const pick = (L) => L[Math.floor(r() * L.length)];
      if (n === "motes") for (let i = N2(9); i--; ) mote(col);
      else if (n === "house") {
        for (let i = N2(5); i--; ) mote(col);
        const y = s.hi[1];
        if (this.carOf[this.id.get(s.id)] < 0) for (let i = N2(4); i--; ) em({ p: [c[0] + R() * u * 2, Math.max(c[1], Math.min(y, c[1] + u * 14)), c[2] + R() * u * 2], v: [R() * u, u * (2.5 + r() * 2), R() * u], life: 2.2 + r(), size: u * 1, grow: u * 1.5, col: [0.95, 0.88, 0.84], a: 0.5, kind: 1, drag: 0.8, rot: r() * 6, wind: 0.3 });
      } else if (n === "petals") {
        for (let i = N2(9); i--; ) leaf(pick(P));
        for (let i = N2(3); i--; ) mote(col);
      } else if (n === "leaves") {
        for (let i = N2(16); i--; ) leaf(pick(G2));
      } else if (n === "flowers") {
        for (let i = N2(10); i--; ) leaf(pick(P), 0.9);
        for (let i = N2(4); i--; ) mote(C.mint, 0.7);
      } else if (n === "notes") {
        for (let i = N2(7); i--; ) star(C.cream, 0.8);
        for (let i = N2(5); i--; ) mote(col);
      } else if (n === "drops") {
        for (let i = N2(14); i--; ) em({ p: pos(1.5), v: [R() * u * 7, (1 + r()) * u * 13, R() * u * 7], life: 0.9 + r() * 0.4, size: u * (0.22 + r() * 0.25), col: C.sky, a: 1 * hot, kind: 0, g: u * 26, wind: 0 });
      } else if (n === "dust") {
        for (let i = N2(6); i--; ) star(col, 0.55);
        for (let i = N2(3); i--; ) mote(col, 0.8, 3);
      } else if (n === "puff") {
        for (let i = N2(5); i--; ) puff([0.96, 0.9, 0.88]);
        for (let i = N2(4); i--; ) mote(col);
      } else if (n === "steam") {
        for (let i = N2(12); i--; ) puff([0.97, 0.94, 0.93], 1.3, 0.6);
      } else if (n === "hearts") {
        for (let i = N2(5); i--; ) star(C.pink, 0.7);
        for (let i = N2(4); i--; ) mote(C.cream, 0.7);
      } else if (n === "feathers") {
        for (let i = N2(8); i--; ) leaf([0.88, 0.86, 0.84], 0.8, 12);
      } else if (n === "stars") {
        for (let i = N2(9); i--; ) star(C.cream);
      } else if (n === "embers") {
        for (let i = N2(14); i--; ) mote(C.rose, 0.8, 12);
      }
    }
    // 区画を起こす: 駅に近い順に、波のように灯がつく
    wake(sids, from, span = 3.2, v = 1) {
      const L = sids.map((i) => [dist(this.center(i), from), i]).sort((a, b) => a[0] - b[0]);
      if (!L.length) return;
      const m = L[L.length - 1][0] || 1;
      for (const [d, i] of L) this.q.push({ at: this.t + 0.15 + (d / m) ** 0.7 * span, lit: v, sid: i });
      this.q.sort((a, b) => a.at - b.at);
    }
    update(dt, eye) {
      this.t += dt;
      const S = this.S;
      let ran = 0;
      if (this.q.length) {
        const L = this.q;
        this.q = [];
        for (const j of L) {
          if (j.at > this.t || ran > 24 && j.lit === void 0) {
            this.q.push(j);
            continue;
          }
          if (j.lit !== void 0) {
            this.light(j.sid, j.lit, 1.4);
            if (j.lit > 0) {
              this.vy[j.sid] += 0.25 * clamp(8 / this.size(j.sid), 0.1, 1);
              const k = 0.16;
              for (let i = 0; i < 3; i++) this.g[j.sid * 3 + i] += W[i] * k;
            }
          } else {
            ran++;
            this.touch(j.sid, null, eye, j.depth, j.seen, j.power);
          }
        }
      }
      for (const i of this.active) {
        const o = i * 8;
        let y = this.y[i], v = this.vy[i], live = false;
        v += (-150 * y - 7.5 * v) * dt;
        y += v * dt;
        y = clamp(y, -0.35, 0.6);
        if (Math.abs(y) + Math.abs(v) * 0.05 < 6e-4) y = v = 0;
        else live = true;
        this.y[i] = y;
        this.vy[i] = v;
        let x = this.x[i], w = this.vx[i];
        w += (-120 * x - 5 * w) * dt;
        x += w * dt;
        if (Math.abs(x) + Math.abs(w) * 0.05 < 6e-4) x = w = 0;
        else live = true;
        this.x[i] = x;
        this.vx[i] = w;
        if (this.mv[i] === 1 || this.mv[i] === 3) {
          if (this.openUntil[i] && this.t > this.openUntil[i]) {
            this.openUntil[i] = 0;
            this.at[i] = 0;
          }
          let a = this.a[i], z = this.va[i];
          const T2 = this.at[i];
          z += ((T2 - a) * 34 - 5.2 * z) * dt;
          a += z * dt;
          if (Math.abs(a - T2) + Math.abs(z) * 0.1 < 8e-4) {
            a = T2;
            z = 0;
          } else live = true;
          if (this.openUntil[i]) live = true;
          this.a[i] = a;
          this.va[i] = z;
          if (this.mv[i] === 1) S[o + 2] = a;
        }
        const l0 = this.lit[i], lt = this.litT[i];
        if (l0 !== lt) {
          const q = this.litV[i] * dt;
          this.lit[i] = Math.abs(lt - l0) <= q ? lt : l0 + Math.sign(lt - l0) * q;
          live = true;
        }
        const a0 = this.ar[i], at = this.arT[i];
        if (a0 !== at) {
          const q = 1.4 * dt;
          this.ar[i] = Math.abs(at - a0) <= q ? at : a0 + Math.sign(at - a0) * q;
          live = true;
        }
        const b = i * 3, f = Math.exp(-dt * 2.1);
        let gl2 = 0;
        for (let c = 0; c < 3; c++) {
          this.g[b + c] *= f;
          if (this.g[b + c] < 2e-3) this.g[b + c] = 0;
          gl2 += this.g[b + c];
        }
        if (gl2 > 0) live = true;
        S[o] = this.lit[i];
        S[o + 1] = y;
        S[o + 3] = this.ar[i];
        S[o + 4] = this.g[b];
        S[o + 5] = this.g[b + 1];
        S[o + 6] = this.g[b + 2];
        S[o + 7] = x;
        if (!live) this.active.delete(i);
      }
      const wk = this.windK ?? 1;
      for (const i of this.spins) {
        this.sp[i] *= Math.exp(-dt * 0.35);
        this.ph[i] += dt * (0.35 * wk + this.sp[i] * 0.55);
        S[i * 8 + 2] = this.ph[i];
      }
      for (const i of this.slides) {
        this.sp[i] *= Math.exp(-dt * 0.4);
        this.ph[i] += dt * (0.1 + this.sp[i] * 0.35);
        S[i * 8 + 2] = Math.sin(this.ph[i]) * 0.5 + this.a[i] * 0.15;
      }
      for (const i of this.sway) S[i * 8 + 2] = this.a[i] + 0.1 * Math.sin(this.t * 0.7 + this.ph[i]) + 0.05 * Math.sin(this.t * 1.9 + this.ph[i]);
      for (const r of this.rings) r.t += dt;
      this.rings = this.rings.filter((r) => r.t < r.dur);
      void norm;
      void sub;
    }
    ringData(R) {
      for (let i = 0; i < 6; i++) {
        const q = this.rings[i], o = R[i];
        if (!q) {
          o.p[3] = 0;
          continue;
        }
        const u = q.t / q.dur, e = 1 - (1 - u) ** 2, a = (1 - u) ** 1.4 * smooth(0, 0.06, u);
        o.p = [q.p[0], q.p[1], q.p[2], Math.max(0.01, q.r1 * e)];
        o.c = [q.col[0] * a, q.col[1] * a, q.col[2] * a, q.w * (0.5 + 0.8 * u)];
      }
    }
  };

  // src/game/stars.js
  var COL = [[1, 0.78, 0.38], [1, 0.56, 0.52], [0.62, 0.82, 1], [0.78, 0.66, 1], [0.6, 1, 0.78]];
  var KEY = "cloud-station-stars";
  var toW = (F, p) => [F.o[0] + F.c * p[0] + F.s * p[2], F.o[1] + p[1], F.o[2] - F.s * p[0] + F.c * p[2]];
  var toL = (F, w) => {
    const x = w[0] - F.o[0], z = w[2] - F.o[2];
    return [F.c * x - F.s * z, w[1] - F.o[1], F.s * x + F.c * z];
  };
  var Stars = class {
    constructor(tree) {
      this.fly = [];
      this.globe = [];
      this.tree = [];
      this.mv = [];
      this.n = 0;
      this.r = rng(9);
      this.next = 2.5;
      this.sinceCatch = 0;
      this.slots = [];
      const c = [(tree.lo[0] + tree.hi[0]) / 2, 0, (tree.lo[2] + tree.hi[2]) / 2], R = rng(31);
      for (let i = 0; i < 48; i++) {
        const a = R() * 6.283, h = R(), y = lerp(1, 4.35, h), rr = Math.sin(lerp(0.75, 2.6, h)) * 2.75 * (0.98 + 0.22 * R());
        this.slots.push([c[0] + Math.sin(a) * rr, y, c[2] + Math.cos(a) * rr]);
      }
      this.slots.sort((a, b) => b[2] - a[2]);
      this.slots = this.slots.filter((_, i) => i % 2 === 0).concat(this.slots.filter((_, i) => i % 2));
      let s = 0;
      try {
        s = +(localStorage.getItem(KEY) || 0);
      } catch {
      }
      for (let i = 0; i < Math.min(48, s | 0); i++) this.tree.push({ k: i % COL.length, p: this.slots[i], b: 1 });
    }
    where(F) {
      return this.fly.map((s) => toW(F, s.p));
    }
    save() {
      try {
        localStorage.setItem(KEY, String(this.tree.length));
      } catch {
      }
    }
    // 目の前の空に流す。o = 列車の位置（一緒に運ばれる）
    spawn(cam, F, near = false) {
      const f = cam.fwd, x = norm(cross(f, [0, 1, 0])), y = cross(x, f), ty = Math.tan((cam.fovN || 0.86) / 2), tx = ty * (this.asp || 1.6), ray = (sx, sy, R2) => toL(F, mad(cam.eye, norm(add(add(f, mul(x, (sx * 2 - 1) * tx)), mul(y, (1 - 2 * sy) * ty))), R2));
      const side = this.r() < 0.5 ? -1 : 1, R = near ? 24 : lerp(56, 84, this.r());
      const p0 = ray(0.5 + side * lerp(0.36, 0.46, this.r()), near ? 0.1 : lerp(0.03, 0.1, this.r()), R), p1 = near ? ray(0.5 + side * 0.1, 0.3, 15) : ray(0.5 - side * lerp(0.04, 0.24, this.r()), lerp(0.26, 0.42, this.r()), R * 0.9);
      this.fly.push({ p0, p1, p: p0, t: 0, T: near ? 6.5 : lerp(5.6, 7.6, this.r()), k: this.n++ % COL.length, size: near ? 0.8 : R * 0.034, near, st: 0, tr: [], rot: this.r() * 6 });
      return this.fly[this.fly.length - 1];
    }
    update(dt, S) {
      const F = S.F;
      if (S.riding) {
        this.next -= dt;
        this.sinceCatch += dt;
        if (this.next < 0 && this.fly.filter((s) => s.st === 0).length < 3) {
          this.spawn(S.cam, F, this.sinceCatch > 4 && !this.fly.some((s) => s.near));
          this.next = lerp(1.5, 2.9, this.r());
        }
      }
      for (const s of this.fly) {
        s.t += dt;
        s.rot += dt * (s.st ? 5 : 1.1);
        if (s.st === 0) {
          const u = s.t / s.T;
          s.p = mix3(s.p0, s.p1, u);
          s.p[1] += Math.sin(u * Math.PI) * dist(s.p0, s.p1) * 0.1;
          if (s.near && u > 0.86 && S.riding) this.take(s, S, true);
          else if (u >= 1) {
            s.st = 9;
            if (S.onFall) S.onFall(toW(F, s.p), COL[s.k]);
          }
        } else if (s.st === 1) {
          const u = ease(clamp(s.t / s.T)), e = toL(F, S.goal());
          const m = mad(mix3(s.p0, e, 0.5), [0, 1, 0], dist(s.p0, e) * 0.16);
          s.p = mix3(mix3(s.p0, m, u), mix3(m, e, u), u);
          s.size = lerp(s.s0, 0.13, smooth(0.2, 1, u));
          if (s.t >= s.T) {
            s.st = 9;
            this.globe.push({ k: s.k, a: this.r() * 6, h: this.r(), b: 1.6 });
            if (S.onStore) S.onStore(this.globe.length);
          }
        }
        s.tr.unshift(s.p.slice());
        if (s.tr.length > 16) s.tr.pop();
        if (S.fx && this.r() < dt * 22) S.fx.emit({ p: toW(F, s.p), v: mad(S.vel, [this.r() - 0.5, -0.3, this.r() - 0.5], s.size * 1.4), life: 0.7 + this.r() * 0.5, size: s.size * 0.18, col: COL[s.k], a: 1, kind: 0, wind: 0 });
      }
      this.fly = this.fly.filter((s) => s.st !== 9);
      for (const g of this.globe) {
        g.a += dt * (0.9 + g.h);
        g.b += (1 - g.b) * dt * 2;
      }
      for (const m of this.mv) {
        m.t += dt;
        const u = ease(clamp(m.t / m.T));
        if (m.t < 0) continue;
        const c = mad(mix3(m.a, m.b, 0.5), [0, 1, 0], 2.2 + dist(m.a, m.b) * 0.2);
        m.p = mix3(mix3(m.a, c, u), mix3(c, m.b, u), u);
        if (m.t >= m.T) {
          m.done = true;
          this.tree.push({ k: m.k, p: m.b, b: 2.4 });
          if (S.onHang) S.onHang(m.b, this.tree.length);
        }
      }
      this.mv = this.mv.filter((m) => !m.done);
      for (const s of this.tree) s.b += (1 - s.b) * dt * 1.4;
    }
    take(s, S, self = false) {
      s.st = 1;
      s.t = 0;
      s.T = clamp(dist(s.p, toL(S.F, S.goal())) / 60, 0.9, 1.5);
      s.p0 = s.p.slice();
      s.s0 = s.size;
      this.sinceCatch = 0;
      if (S.onCatch) S.onCatch(toW(S.F, s.p), COL[s.k], self);
    }
    // 指の近くの星をさがす（子どもの指なので大きめに）
    hit(nx, ny, w, h, project, F, R = 0.085) {
      let b = null, bd = R * Math.min(w, h) + 14;
      for (const s of this.fly) {
        if (s.st !== 0) continue;
        for (const q of [s.p, s.tr[3] || s.p, s.tr[7] || s.p]) {
          const c = project(toW(F, q));
          if (!c) continue;
          const d = Math.hypot((c[0] - nx) * w, (c[1] - ny) * h);
          if (d < bd) {
            bd = d;
            b = s;
          }
        }
      }
      return b;
    }
    // 器の星を駅の木へ
    hang(from) {
      let k = 0;
      const L = this.globe;
      this.globe = [];
      for (const g of L) {
        const i = this.tree.length + k;
        if (i >= this.slots.length) {
          const old = this.tree[i * 7 % this.tree.length];
          if (old) old.b = 2.4;
          k++;
          continue;
        }
        this.mv.push({ a: from, b: this.slots[i], p: from, t: -k * 0.34, T: 1.5, k: g.k });
        k++;
      }
      return k;
    }
    // 立体の星（starmesh.js）として描くぶん
    meshes(time, F, globeAt, eye) {
      const L = [];
      for (const s of this.fly) {
        const w = toW(F, s.p), d = dist(w, eye), inA = s.st === 0 ? smooth(0, 0.1, s.t / s.T) * smooth(1, 0.9, s.t / s.T) : 1;
        L.push({ p: w, size: s.vis = Math.min(s.size, d * (s.st ? 0.05 : 0.042)) * inA * (1 + 0.07 * Math.sin(time * 6 + s.rot)), col: COL[s.k], b: 1.15, yaw: s.rot * (s.st ? 1.6 : 0.9), tilt: 0.25 * Math.sin(time * 1.3 + s.k), roll: s.rot * 0.3 });
      }
      if (globeAt) for (const g of this.globe) L.push({ p: globeAt(this.inGlobe(g)), size: 0.062 * Math.min(g.b, 1.5), col: COL[g.k], b: 0.8 + 0.25 * g.b, yaw: g.a * 1.3, tilt: 0.3, roll: g.h * 6 });
      for (const m of this.mv) if (m.t > 0) L.push({ p: m.p, size: 0.2, col: COL[m.k], b: 1.3, yaw: time * 4, roll: time });
      this.tree.forEach((s, i) => L.push({ p: s.p, size: 0.225 * (0.75 + 0.25 * Math.min(2, s.b)), col: COL[s.k], b: (0.75 + 0.15 * Math.sin(time * 1.7 + i * 2.1)) * (0.6 + 0.4 * s.b), yaw: Math.sin(time * 0.5 + i) * 0.5 + i, tilt: 0.1, roll: Math.sin(time * 0.6 + i) * 0.2 }));
      return L;
    }
    inGlobe(g) {
      const r = 0.06 + 0.13 * g.h;
      return [Math.cos(g.a) * r, Math.sin(g.a * 0.7 + g.h * 6) * 0.15, Math.sin(g.a) * r];
    }
    // 星のまわりの光と尾
    sprites(out, time, F, globeAt, K) {
      const G2 = (p, s, c, a, kind, rot = 0) => out.push({ p, size: s, col: c, a, kind, rot, t: 0 });
      for (const s of this.fly) {
        const c = COL[s.k], w = toW(F, s.p), z = s.vis ?? s.size, inA = s.st === 0 ? smooth(0, 0.08, s.t / s.T) * smooth(1, 0.92, s.t / s.T) : 1;
        G2(w, z * 3.4, c, 0.55 * inA * K, 0);
        s.tr.forEach((q, i) => {
          if (i) G2(toW(F, q), z * (0.95 - i * 0.05), c, 0.42 * (1 - i / 16) * inA * K, 0);
        });
      }
      if (globeAt) for (const g of this.globe) G2(globeAt(this.inGlobe(g)), 0.17 * g.b, COL[g.k], 0.4 * K, 0);
      for (const m of this.mv) if (m.t > 0) G2(m.p, 0.55, COL[m.k], 0.5 * K, 0);
      this.tree.forEach((s, i) => {
        const tw = 0.8 + 0.2 * Math.sin(time * 1.7 + i * 2.1);
        G2(s.p, 0.55 * s.b, COL[s.k], 0.26 * tw * s.b * K, 0);
      });
      void len;
    }
  };

  // src/game/story.js
  var DECKX = -3;
  var STOP = DECKX + OFF.deck;
  var RIDE = 40;
  var W3 = [1, 0.62, 0.26];
  var EL = [8.4, 7.2, 6, 4.7, 3.4, 2, 0.6, -1, -2.8];
  var DLAMP = [[0, DECK_Y + 2.55, 7.38], [0, DECK_Y + 2.55, -7.38], [-1.37, 3.05, 2.9], [1.37, 3.05, 2.9], [-1.37, 3.05, -2.9], [1.37, 3.05, -2.9]];
  var Game = class {
    constructor(E2, audio2) {
      this.E = E2;
      const J = E2.J, W2 = J.world;
      this.r = E2.r;
      this.world = E2.world;
      this.fx = E2.fx;
      this.au = audio2;
      this.nav = E2.nav;
      this.t = 0;
      this.lap = 0;
      const id = new Map(W2.st.map((s, i) => [s.id, i]));
      this.id = id;
      this.st = W2.st;
      this.track = new Track(W2);
      this.train = new Train(this.track, E2.world, id);
      this.rig = new Rig(E2.lady.meta);
      this.ps = new Princess(this.rig, this.nav, this.train);
      this.cam = new Camera(this.nav);
      this.re = new React(E2.world, E2.sem.structures, E2.fx, audio2);
      this.re.train = this.train;
      this.stars = new Stars(W2.st[id.get("station_tree")]);
      this.env = E2.env;
      this.az = -86;
      this.el = 8.4;
      this.elT = 8.4;
      this.F = { lamps: new Float32Array(8), lampP: Array.from({ length: 8 }, () => [0, -999, 0, 0]), rings: Array.from({ length: 6 }, () => ({ p: [0, 0, 0, 0], c: [0, 0, 0, 1] })), wind: [0.8, 0.6, 1, 0] };
      const nm = ["platform_lamp_1", "platform_lamp_2", "platform_lamp_3", "canopy_lantern_1", "canopy_lantern_2", "canopy_lantern_3", "canopy_lantern_4", "waiting_room_lamp"];
      this.lamps = nm.map((n, k) => {
        const sid = id.get(n), L = W2.lights.filter((l) => l[8] === k);
        const p = k === 7 ? [6.4, 2.4, -5.5] : [0, 1, 2].map((c) => L.reduce((a, l) => a + l[c], 0) / Math.max(1, L.length));
        this.F.lampP[k] = [p[0], p[1], p[2], L.length ? L.reduce((a, l) => a + l[6], 0) : 10];
        const stand = k === 1 ? [-5.75, -1.72] : k < 3 ? [p[0] + 0.15, -1.75] : k === 7 ? [6.4, -2.15] : [p[0] + 0.1, -0.95];
        return { k, sid, p, stand, aim: k === 7 ? [6.4, 1.7, -3.4] : p, on: 0, v: 0, T: 0, ask: false };
      });
      this.re.keep = new Set(this.lamps.map((l) => l.sid));
      this.lampOf = new Map(this.lamps.map((l) => [l.sid, l]));
      this.sectors = Array.from({ length: 9 }, () => []);
      E2.sem.structures.forEach((s, i) => {
        if (!this.re.keep.has(i) && !this.re.carSid.has(i)) this.sectors[s.sector].push(i);
      });
      this.near8 = this.lamps.map(() => []);
      for (const i of this.sectors[0]) {
        const c = this.re.center(i);
        let b = 0, bd = 1e9;
        this.lamps.forEach((l, k) => {
          const d = dist(l.p, c);
          if (d < bd) {
            bd = d;
            b = k;
          }
        });
        this.near8[b].push(i);
      }
      this.pools = this.lightPools(W2);
      this.rip = [];
      this.sparks = [];
      this.queue = [];
      this.guide = { p: [-10, 2, 0], v: [0, 0, 0], a: 0 };
      this.idle = 0;
      this.prof = rideProfile(RIDE);
      this.ps.onStep = (v, wood) => this.au.play("step", { wood });
      this.re.pan = (c) => {
        const q = this.r.project ? this.r.project(c) : null;
        return q ? clamp((q[0] - 0.5) * 1.4, -0.8, 0.8) : 0;
      };
      this.greeted = /* @__PURE__ */ new Set();
      this.stat = { lamps: 0, caught: 0, laps: 0, touches: 0 };
      this.go("open");
    }
    // 雲の上に落ちる灯の色だまり: 近い灯をまとめて48か所に
    lightPools(W2) {
      const m = /* @__PURE__ */ new Map();
      for (const l of W2.lights) {
        if (l[1] > 70 || l[1] < -70 || l[0] < -800 || l[0] > 600 || l[2] < -1200 || l[2] > 440 || l[8] >= 0) continue;
        const k = `${Math.round(l[0] / 46)},${Math.round(l[2] / 46)}`, o = m.get(k) || { x: 0, z: 0, w: 0, sid: l[7] };
        o.x += l[0] * l[6];
        o.z += l[2] * l[6];
        o.w += l[6];
        m.set(k, o);
      }
      return [...m.values()].map((o) => ({ x: o.x / o.w, z: o.z / o.w, w: o.w, sid: o.sid })).sort((a, b) => b.w - a.w).slice(0, 90);
    }
    go(a) {
      this.act = a;
      this.at = 0;
      this.idle = 0;
      this["in_" + a]?.();
      if (this.onAct) this.onAct(a);
    }
    get lit() {
      return this.lamps.filter((l) => l.T).length;
    }
    // ---- はじまり
    in_open() {
      const c = this.cam;
      c.ty = c.yaw = 0.3;
      c.tp = c.pitch = 0.3;
      c.td = c.dist = 11.5;
      this.ps.p = [-12.3, 0, 1];
      this.ps.h = -2.6;
      this.rig.place(-12.3, 0, 1, -2.6);
      const E0 = [4, 9.2, 20.5], A0 = add(E0, mul(dirAz(-22.5, -7.5), 30)), E1 = [-9.2, 2.7, 9.2];
      c.play((t) => {
        const u = ease(clamp((t - 1.6) / 5.4));
        return { eye: mix3(add(E0, [-t * 0.12, 0, -t * 0.1]), E1, u), at: mix3(A0, [-12, 1.5, 0.4], u), fov: lerp(0.83, 0.74, u) };
      }, 7.6, { fin: 0, out: 2.2 });
      this.said = 0;
    }
    up_open() {
      if (this.at > 4.2 && !this.said) {
        this.said = 1;
        this.ps.face = 0.35;
        this.ps.gesture("wave", null, 0.3, () => this.au.play("voice", { d: 6 }));
      }
      if (this.at > 8.4) this.go("lamps");
    }
    // ---- 灯をともす
    in_lamps() {
      this.au.on = true;
      this.au.layers = Math.max(1, this.lit);
      this.queue = [];
      this.help = 0;
    }
    nextLamp() {
      let b = null, bd = 1e9;
      for (const l of this.lamps) {
        if (l.T || l.ask) continue;
        const d = Math.hypot(l.stand[0] - this.ps.p[0], l.stand[1] - this.ps.p[2]);
        if (d < bd) {
          bd = d;
          b = l;
        }
      }
      return b;
    }
    askLamp(l, byHand = true) {
      if (l.T || l.ask || this.act !== "lamps") return false;
      l.ask = true;
      l.hand = byHand;
      this.queue.push(l);
      this.re.ring(l.p, 0.9, [1.2, 0.7, 0.3], 0.8, 0.2);
      if (byHand) this.idle = 0;
      if (!this.cur) this.runLamp();
      return true;
    }
    runLamp() {
      const l = this.cur = this.queue.shift();
      if (!l) return;
      this.ps.clearG();
      if (this.ps.g && this.ps.g.name !== "light") this.ps.g = null;
      const face = Math.atan2(l.aim[0] - l.stand[0], l.aim[2] - l.stand[1]);
      this.ps.look = l.p;
      this.ps.go(l.stand[0], l.stand[1], () => {
        this.ps.gesture("light", l.aim, 0.46, () => {
          if (this.cur !== l) return;
          this.au.spark();
          this.spark(this.ps.hand(l.aim[0] <= this.ps.p[0] ? true : true), l.k === 7 ? [6.4, 2.4, -5.5] : l.p, 0.45, () => this.light(l));
          if (l.k === 7) {
            this.re.open(this.id.get("station_door_left"), 1, 14);
            this.re.open(this.id.get("station_door_right"), 1, 14);
            this.au.play("door", { d: 4 });
          }
        });
      }, face);
    }
    spark(a, b, T2, then) {
      this.sparks.push({ a, b, t: 0, T: T2, then, p: a });
    }
    light(l) {
      l.T = 1;
      l.ask = false;
      const n = this.lit;
      this.stat.lamps++;
      this.re.light(l.sid, 1, 4);
      this.au.lamp(n - 1);
      this.au.layers = n;
      this.elT = EL[n];
      const e = this.r.eye || [0, 5, 10];
      this.re.touch(l.sid, l.p, e, 1, null, 0.9);
      this.re.ring(l.p, 7, [2.2, 1.25, 0.5], 1.6, 1.2);
      this.re.wake(this.near8[l.k], l.p, 1.6);
      this.re.wake(this.sectors[n], [0, 0, 0], 3.4);
      for (let i = 0; i < 26; i++) this.fx.emit({ p: [l.p[0] + (Math.random() - 0.5) * 0.3, l.p[1], l.p[2] + (Math.random() - 0.5) * 0.3], v: [(Math.random() - 0.5) * 2.4, Math.random() * 2.2, (Math.random() - 0.5) * 2.4], life: 0.8 + Math.random(), size: 0.03 + Math.random() * 0.05, col: W3, a: 1, kind: 0, drag: 1.8, g: 0.9, wind: 0 });
      this.cur = null;
      if (n < 8) {
        if (this.queue.length) this.runLamp();
        else this.ps.gesture(n % 3 === 0 ? "twirl" : n % 2 ? "cheer" : "laugh");
      } else {
        this.done = this.at;
      }
    }
    up_lamps(dt) {
      this.idle += dt;
      if (this.lit === 8) {
        if (this.at > this.done + 1.5) this.go("arrive");
        return;
      }
      const L = this.cur || this.nextLamp();
      this.guideTo = L ? add(L.p, [0, 0, 0]) : null;
      if (!this.cur && !this.queue.length) {
        if (this.idle > 4.2 && this.help < 1) {
          this.help = 1;
          const n = this.nextLamp();
          if (n) {
            this.ps.look = n.p;
            this.ps.gesture("point", n.p);
          }
        }
        if (this.idle > 7.6) {
          const n = this.nextLamp();
          this.help = 1;
          this.idle = 6.7;
          if (n) this.askLamp(n, false);
        }
      }
    }
    // ---- 列車が来る
    in_arrive() {
      const c = this.cam;
      this.au.layers = 8;
      this.au.bigBell();
      this.au.grand();
      const e = this.r.eye;
      this.re.touch(this.id.get("station_bell"), null, e, 0, null, 1.4);
      for (const l of this.lamps) this.re.ring(l.p, 5, [1.2, 0.7, 0.3], 1.4, 1);
      this.elT = -4.6;
      this.D = 300;
      this.arrT = 10.4;
      this.t0 = 2;
      this.train.show = true;
      this.train.v = 0;
      this.train.dist = 0;
      this.hd = STOP - this.D;
      for (const n of ["locomotive", "tender", "observation_car", "observation_lamps", "observation_garland", "star_globe", "coach_1", "coach_2", "coach_3", "coach_4", "coach_5"]) this.re.setLit(this.id.get(n), 1);
      this.re.open(this.id.get("observation_gate_right"), 0);
      this.ps.clearG();
      this.ps.go(DECKX - 0.6, 0.5, () => this.ps.gesture("cheer"), -0.9, 2.35);
      this.ps.look = [-60, 1, -8];
      this.whs = 0;
      const B = [2.6, 5.6, 14.5], at1 = [9.7, 7.6, -6.9];
      const T2 = this.track, S0 = STOP - 118, P = T2.at(S0), dr = T2.dir(S0), sd = norm(cross([0, 1, 0], dr));
      c.play((t) => {
        if (t < 3) {
          const u2 = ease(t / 3);
          return { eye: mix3([-1.5, 6.4, 8.8], [0.4, 8.6, 6.4], u2), at: mix3([6, 5.8, -9], at1, u2), fov: 0.8 };
        }
        if (t < 7.6) {
          const u2 = (t - 3) / 4.6, tr = this.train.pt(this.train.loco, [0, 2, 3]);
          return { eye: add(P, add(mul(sd, -17 + 5 * u2), [0, 7.5 - 2.5 * u2, 0])), at: tr, fov: lerp(0.66, 0.78, u2) };
        }
        const u = ease((t - 7.6) / 5.4);
        return { eye: mix3([-12.2, 1.75, 0.1], [-11.2, 2.6, -0.5], u), at: mix3([-3, 1.7, 3], [1, 1.7, 2.4], u), fov: 0.86 };
      }, 12.6, { fin: 1.1, out: 1.6 });
      void B;
    }
    up_arrive(dt) {
      const t = this.at - this.t0;
      if (t > 0.1 && !this.whs) {
        this.whs = 1;
        this.au.whistle();
      }
      if (t > 5.2 && this.whs === 1) {
        this.whs = 2;
        this.au.whistle(void 0, 0.05);
        for (const n of ["semaphore_home_west", "signal_gantry_west", "semaphore_far"]) if (this.id.has(n)) this.re.touch(this.id.get(n), null, this.r.eye, 2);
      }
      const u = clamp(t / this.arrT), q = 1 - (1 - u) ** 2.05, h = STOP - this.D * (1 - q);
      this.setHead(h, dt);
      if (u > 0.55) this.steamT = Math.max(this.steamT || 0, 0.25);
      if (u >= 1 && !this.stopd) {
        this.stopd = true;
        this.au.steam(1.8, 0.1);
        this.blow(46);
        this.re.open(this.id.get("observation_gate_right"), 1);
        this.au.play("door", { d: 5 });
        this.cam.shake = 0.5;
      }
      if (this.at > this.t0 + this.arrT + 0.5) {
        this.stopd = false;
        this.go("board");
      }
    }
    // ---- 乗る
    in_board() {
      this.elT = -5.6;
      this.aboard = 0;
      this.ps.look = this.train.pt(this.train.deck, [0, 2.4, 1.3]);
      this.cam.ty = this.cam.ty;
    }
    board() {
      if (this.aboard) return;
      this.aboard = 1;
      this.ps.clearG();
      const gz = this.train.pt(this.train.deck, [1.37, 0, 0]);
      this.ps.go(gz[0], 1.72, () => {
        this.ps.bridge = 0.17;
        this.ps.goRaw([[gz[0], 2.35], [gz[0], 3.35], [gz[0], 3.75]], () => {
          this.ps.bridge = 0;
          this.ps.board(this.train.deck);
          this.aboard = 2;
          this.ps.go(0.78, 1.55, () => {
            this.ps.face = Math.PI / 2;
            this.ps.gesture("wave");
          });
          this.re.open(this.id.get("observation_gate_right"), 0);
          this.au.play("door", { d: 3 });
          this.bt = this.at;
        });
      });
    }
    up_board() {
      this.guideTo = this.aboard ? null : this.train.pt(this.train.deck, [0.6, 2.3, 0]);
      if (!this.aboard && this.at > 2.6) this.board();
      if (this.aboard === 2 && this.at > this.bt + 1) this.go("ride");
    }
    // ---- 雲の上の旅
    in_ride() {
      this.au.whistle();
      this.au.steam(1.2, 0.08);
      this.blow(30);
      this.h0 = this.hd;
      this.greeted.clear();
      this.stars.next = 5;
      this.stars.sinceCatch = 0;
      this.re.open(this.id.get("observation_gate_right"), 0);
      const c = this.cam;
      c.free(1.2);
      this.view = 0;
      this.ps.look = null;
      this.vmode = 0;
      this.cam.fovBase = 0.86;
      this.setBase(true);
      this.wantYaw = Math.PI + 0.55;
      this.wantP = 0.26;
      this.wantD = 9.5;
    }
    setBase(on) {
      this.based = on;
      if (on) {
        const y = this.train.yaw(this.train.deck);
        this.cam.base = y;
      } else this.cam.base = 0;
    }
    up_ride(dt) {
      const t = this.at, L = this.track.L;
      const h = this.h0 + L * this.prof(t);
      this.setHead(h, dt);
      const c = this.cam;
      if (t < 9) this.elT = lerp(-5.6, -12, smooth(0, 9, t));
      else if (t < 23.7) this.elT = -13.5;
      else {
        if (this.az < 0 && this.el < -12.5) this.az = 82;
        if (this.az > 0) this.elT = lerp(-13, 1.2, smooth(24.6, 40, t));
      }
      this.elV = 3;
      const P = Math.PI, V2 = [[0, P + 0.62, 0.24, 9], [6.2, P - 0.06, 0.2, 7], [11, P - 0.8, 0.2, 10], [15.4, P - 0.42, 0.3, 12.5], [19.2, P + 1.05, 0.2, 10], [22.8, P + 0.03, 0.17, 5.6], [29.8, P - 0.55, 0.22, 11], [34, P + 0.45, 0.24, 11]];
      let i = 0;
      while (i < V2.length - 1 && V2[i + 1][0] <= t) i++;
      if (c.touch > 5) {
        const k = 1 - Math.exp(-dt * 0.8), y = this.cam.base + V2[i][1];
        c.ty += clamp(wrap(y - c.ty) * k, -0.8 * dt, 0.8 * dt);
        c.tp += (V2[i][2] - c.tp) * k;
        c.td *= Math.pow(V2[i][3] / c.td, k);
      }
      this.gt = (this.gt || 0) - dt;
      if (this.gt < 0) {
        this.gt = 0.24;
        const p = this.train.pt(this.train.loco, [0, 1, 4]);
        let b = -1, bd = 95;
        for (let s = 0; s < this.st.length; s++) {
          if (this.greeted.has(s) || this.re.carSid.has(s)) continue;
          const q = this.st[s];
          const ex = Math.max(q.lo[0] - p[0], p[0] - q.hi[0], 0), ez = Math.max(q.lo[2] - p[2], p[2] - q.hi[2], 0), d = Math.hypot(ex, ez);
          if (d < bd) {
            bd = d;
            b = s;
          }
        }
        if (b >= 0) {
          this.greeted.add(b);
          this.re.touch(b, null, this.r.eye, 3, null, 0.7);
        }
      }
      if (t > 1.5 && !this.waved) {
        this.waved = 1;
        this.ps.gesture("wave");
      }
      if (t > 20 && this.waved === 1) {
        this.waved = 2;
        this.ps.gesture("wonder");
      }
      if (t >= RIDE + 0.15) {
        this.waved = 0;
        this.go("home");
      }
    }
    // ---- 帰ってくる
    in_home() {
      this.finT = 0;
      this.hd = STOP;
      this.setHead(STOP, 0.016, true);
      this.au.steam(1.6, 0.09);
      this.blow(36);
      this.stat.laps++;
      this.re.open(this.id.get("observation_gate_right"), 1);
      this.au.play("door", { d: 4 });
      this.off = 0;
      this.hung = false;
      this.cam.fovBase = 0.8;
      this.elT = 3.2;
      this.elV = 0.7;
      if (this.ps.pose === "sit") this.ps.stand();
      this.ps.clearG();
      this.ps.go(0.95, 0, () => {
        this.ps.leave();
        this.setBase(false);
        this.off = 1;
        this.ps.bridge = 0.17;
        this.ps.goRaw([[DECKX, 2.95], [DECKX, 2.2], [DECKX - 0.5, 1.2]], () => {
          this.ps.bridge = 0;
          this.ps.go(-6.3, -0.9, () => {
            this.off = 2;
            this.ps.face = -2.75;
          }, -2.75);
        });
      });
    }
    up_home() {
      if (!this.hung && this.at > 1.6) {
        this.hung = true;
        const from = this.globeP([0, 0.1, 0]);
        this.nh = this.stars.hang(from);
        this.cam.play((t) => {
          const u = ease(t / 6);
          return { eye: mix3([-0.6, 2.5, 1.9], [-4.3, 1.75, 1.75], u), at: mix3([-5, 2.1, -3], [-7.7, 2.15, -7], u), fov: lerp(0.86, 0.78, u) };
        }, 7 + this.nh * 0.12, { fin: 1.8, out: 1.8 });
      }
      if (this.off === 2 && !this.ch) {
        this.ch = 1;
        this.ps.look = [-8.3, 3, -7.2];
        this.ps.gesture("cheer");
      }
      if (this.hung && !this.finT && this.at > 2.6 && !this.stars.mv.length) {
        this.finT = this.at;
        const T2 = this.st[this.id.get("station_tree")], p = [(T2.lo[0] + T2.hi[0]) / 2, T2.hi[1] - 1.6, (T2.lo[2] + T2.hi[2]) / 2];
        this.au.grand();
        this.treeB = 1.6;
        this.re.ring(p, 16, [2.4, 1.5, 0.7], 2.2, 2);
        for (let i = 0; i < 90; i++) {
          const a = Math.random() * 6.28, h = Math.random() * 2 - 1, r = Math.sqrt(1 - h * h) * 2.4, q = [Math.sin(a) * r, h * 1.7, Math.cos(a) * r];
          this.fx.emit({ p: add(p, q), v: mul(q, 0.5 + Math.random() * 0.7), life: 1.6 + Math.random() * 1.6, size: 0.035 + Math.random() * 0.07, col: i % 3 ? [1, 0.8, 0.45] : [1, 0.62, 0.72], a: 1, kind: i % 5 ? 0 : 3, drag: 0.9, g: -0.25, spin: 2, wind: 0.2 });
        }
        if (this.off === 2) this.ps.gesture("twirl");
      }
      if (this.finT && this.at > Math.max(7.2, this.finT + 2.2) && this.off === 2) {
        this.ch = 0;
        this.finT = 0;
        this.go("day");
      }
    }
    // ---- 昼が早回しで過ぎ、灯がやすむ
    in_day() {
      this.h0 = this.hd;
      this.dep = true;
      this.au.whistle(void 0, 0.06);
      this.au.steam(1.2, 0.07);
      this.blow(30);
      this.re.open(this.id.get("observation_gate_right"), 0);
      this.ps.look = null;
      this.ps.face = 1.35;
      this.ps.gesture("wave");
      this.waveT = 0;
      this.offN = 0;
      this.az = 82;
      this.cam.ty = this.cam.yaw = 0.3;
      this.cam.tp = this.cam.pitch = 0.24;
      this.cam.td = this.cam.dist = 11;
      this.cam.touch = 9;
      const P = this.ps.p;
      this.cam.play((t) => {
        const u = ease(clamp((t - 3.4) / 4.6));
        return { eye: mix3(add([-11.6, 2.3, 0.6], [t * 0.12, t * 0.05, 0]), add([-3.4, 2.6, 1.5], [-t * 0.1, t * 0.05, 0]), u), at: mix3([2, 1.7, 1.6], [-8.6, 3.7, -14], u), fov: 0.84 };
      }, 9.9, { fin: 1.7, out: 2.4 });
      void P;
    }
    up_day(dt) {
      const t = this.at, T2 = 10;
      if (this.dep) {
        const u2 = clamp(t / 13), h = this.h0 + 400 * u2 * u2;
        this.setHead(h, dt);
      }
      const u = ease(clamp((t - 0.6) / (T2 - 0.6)));
      this.az = lerp(82, 274, u);
      this.el = lerp(this.dayEl0 ?? (this.dayEl0 = this.el), 8.4, u) + Math.sin(u * Math.PI) * 44;
      this.elT = this.el;
      this.au.layers = Math.max(1, 8 - Math.floor(t / 1.2));
      while (this.offN < 8 && t > 1.2 + this.offN * 0.7) {
        const l = this.lamps[this.offN];
        l.T = 0;
        this.re.light(l.sid, 0, 1.6);
        this.au.off(this.offN);
        this.re.wake(this.near8[l.k], l.p, 1.2, 0);
        this.re.wake(this.sectors[8 - this.offN], [0, 0, 0], 2, 0);
        this.offN++;
      }
      if (t > T2) {
        this.dayEl0 = void 0;
        this.az = -86;
        this.el = 8.4;
        this.elT = 8.4;
        this.dep = false;
        this.lap++;
        this.stars.save();
        this.train.show = false;
        this.train.v = 0;
        for (const n of this.re.carSid) this.re.setLit(n, 0);
        this.go("lamps");
      }
    }
    // ---- 列車
    setHead(h, dt, snap) {
      const v = snap ? 0 : clamp((h - this.hd) / Math.max(dt, 1e-3), 0, 120);
      this.train.v = lerp(this.train.v, v, snap ? 1 : 0.3);
      this.train.dist += snap ? 0 : Math.max(0, h - this.hd);
      this.hd = h;
      this.train.set(h, this.t);
    }
    globeP(q) {
      return this.train.pt(this.train.deck, [q[0], 2.14 + q[1], 1.35 + q[2]]);
    }
    blow(n) {
      const c = this.train.loco;
      for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1;
        const p = this.train.pt(c, [s * 1.2, 0.8, 4 - Math.random() * 0.6]), q = this.train.pt(c, [s * (3.4 + Math.random() * 2), 0.6 + Math.random(), 4 + Math.random() * 2]);
        this.fx.emit({ p, v: mul(sub(q, p), 1.1), life: 1.4 + Math.random(), size: 0.25, grow: 1.1, col: [0.97, 0.94, 0.93], a: 0.6, kind: 1, drag: 1.6, rot: Math.random() * 6, spin: Math.random() - 0.5 });
      }
    }
    smoke(dt) {
      if (!this.train.show) return;
      this.coast = this.act === "ride" ? lerp(1, 0.16, smooth(RIDE - 11, RIDE - 7, this.at)) : this.act === "arrive" ? lerp(1, 0.3, smooth(5, 8, this.at)) : 1;
      const v = this.train.v, c = this.train.loco;
      if (c.at === void 0) return;
      this.sm = Math.min(3, (this.sm || 0) + dt * (v > 3 ? Math.min(46, 14 + v * 0.9) : 7));
      while (this.sm > 1) {
        this.sm -= 1;
        const p = this.train.pt(c, [0, 4.05, 3.85 - Math.random() * v * dt]), f = [c.m[8], c.m[9], c.m[10]];
        this.fx.emit({ p, v: add(mul(f, v * 0.55), [(Math.random() - 0.5) * 0.8, 3.2 + Math.random() * 1.4, (Math.random() - 0.5) * 0.8]), life: 2.4 + Math.random() * 1.6, size: 0.34, grow: 1.35 + Math.random() * 0.7, col: [0.95, 0.91, 0.9], a: (v > 3 ? 0.55 : 0.36) * this.coast, kind: 1, drag: 1.5, rot: Math.random() * 6, spin: Math.random() - 0.5, wind: 0.3 });
        if (this.night > 0.3 && Math.random() < 0.25) this.fx.emit({ p, v: add(mul(f, v * 0.6), [(Math.random() - 0.5) * 2, 4 + Math.random() * 2, (Math.random() - 0.5) * 2]), life: 0.9, size: 0.05, col: [1, 0.5, 0.18], a: 1, kind: 0, drag: 1.2, g: 2 });
      }
    }
    // ---- 指
    touchDown() {
      this.au.unlock();
    }
    drag(dx, dy, nx, ny) {
      this.cam.drag(dx, dy);
      this.dragged = true;
      if (nx >= 0 && this.act === "ride") {
        const s = this.stars.hit(nx, ny, this.cw, this.ch0, (p) => this.r.project(p), this.org(), 0.06);
        if (s) this.stars.take(s, this.SS);
      }
    }
    zoom(k) {
      this.cam.zoom(k);
    }
    // 看板や屋根が姫を隠すとき・目が近づきすぎるときは、よく見える側へそっと回り込む。行き先でも見えるように先回りする。
    // 指で回した向き（prefY）を覚えておき、見えるならそこへ戻る
    seeLady(dt) {
      const c = this.cam;
      if (c.touch < 1.6 || this.prefY === void 0 || c.shot && !c.shot.done) {
        this.prefY = c.ty;
        this.seeY = null;
        return;
      }
      if ((this.seeN = (this.seeN || 0) + dt) > 0.25) {
        this.seeN = 0;
        const pt = c.pitch, cp = Math.cos(pt), sp = Math.sin(pt), D2 = c.dist, pad = clamp(D2 * 0.05, 0.22, 0.9), here = this.ps.p, to = this.cur ? [this.cur.stand[0], 0, this.cur.stand[1]] : here;
        const open = (p, y) => {
          const dir = [Math.sin(y) * cp, sp, Math.cos(y) * cp], o = [p[0], p[1] + 1.05, p[2]];
          const m = c.reach(o, dir, D2, pad);
          if (m < D2) return m / D2 * 0.5;
          const e = add(o, mul(dir, D2));
          for (const h of [0.8, 1.45]) {
            const q = [p[0], p[1] + h, p[2]], L = dist(q, e), v = mul(sub(e, q), 1 / L);
            let n = 0;
            for (let t = 0.45; t < Math.min(L, 6); t += 0.1) if (c.clear(add(q, mul(v, t))) < 0.09) n++;
            if (n) return 0.6;
          }
          return 1;
        };
        const sc = (y) => Math.min(open(to, y), 0.35 + 0.65 * open(here, y)) - 0.1 * Math.abs(wrap(y - this.prefY));
        const now = sc(c.ty);
        let b = now + 0.12, by = null;
        for (let k = -11; k <= 11; k++) {
          const y = this.prefY + k * 0.13, v = sc(y) - 0.02 * Math.abs(wrap(y - c.ty));
          if (v > b) {
            b = v;
            by = y;
          }
        }
        if (by !== null) this.seeY = by;
      }
      const w = this.seeY === null || this.seeY === void 0 ? 0 : clamp(wrap(this.seeY - c.ty) * 1.8, -0.75, 0.75);
      this.seeV = lerp(this.seeV || 0, w, 1 - Math.exp(-dt * 3));
      c.ty += this.seeV * dt;
      if (this.seeY != null && Math.abs(wrap(this.seeY - c.ty)) < 0.01) this.seeY = null;
    }
    org() {
      const m = this.train.deck.m, y = this.based ? this.cam.base + (this.autoY || 0) : 0;
      return { o: this.based ? [m[12], m[13], m[14]] : [0, 0, 0], c: Math.cos(y), s: Math.sin(y) };
    }
    tap(nx, ny) {
      this.stat.touches++;
      this.idle = 0;
      this.help = 0;
      const R = this.r, e = R.eye, d = R.ray(nx, ny);
      if (this.act === "open") {
        this.cam.free(1);
        this.go("lamps");
      }
      const w = this.cw, h = this.ch0, pr = (p) => R.project(p);
      const s = this.stars.hit(nx, ny, w, h, pr, this.org());
      if (s) {
        this.stars.take(s, this.SS);
        return "star";
      }
      {
        const p = this.ps.world, b = add(p, [0, 0.72, 0]), v = sub(b, e), t = dot(v, d), q = mad(e, d, t), o = sub(q, b);
        if (t > 0 && Math.hypot(o[0], o[2]) < 0.32 + t * 0.012 && Math.abs(o[1]) < 0.8 + t * 0.01) {
          const r2 = R.pick(nx, ny);
          if (!r2 || r2.sid < 0 || r2.sid === 6e4 || r2.t > t - 0.6) {
            this.pat();
            return "princess";
          }
        }
      }
      if (this.act === "lamps") {
        let b = null, bd = 0.075 * Math.min(w, h) + 10;
        for (const l of this.lamps) {
          if (l.T || l.ask) continue;
          const q = pr(l.p);
          if (!q) continue;
          const z = Math.hypot((q[0] - nx) * w, (q[1] - ny) * h);
          if (z < bd) {
            bd = z;
            b = l;
          }
        }
        if (b) {
          this.askLamp(b);
          this.puffAt(b.p, 0.6);
          return "lamp";
        }
      }
      if (this.act === "board") {
        const q = pr(this.train.pt(this.train.deck, [0, 2, 0]));
        if (q && Math.hypot((q[0] - nx) * w, (q[1] - ny) * h) < 0.12 * Math.min(w, h)) {
          this.board();
          return "board";
        }
      }
      const r = R.pick(nx, ny), cd = R.cloudDepth(nx, ny);
      if (r && r.sid >= 0 && r.sid < 6e4 && r.t < cd * 1.03 + 2) {
        this.hit(r.sid, mad(e, d, r.t));
        return this.st[r.sid].id;
      }
      const g = r && r.sid === 6e4 ? r.t : 1e9;
      if (g < cd * 1.03) {
        this.peak(mad(e, d, g), g);
        return "peaks";
      }
      if (cd < 5e4) {
        this.cloud(mad(e, d, cd), cd);
        return "cloud_sea";
      }
      return this.sky(d, nx, ny);
    }
    // 構造物に触れた
    hit(sid, p) {
      const s = this.st[sid], l = this.lampOf.get(sid), ps = this.ps;
      this.re.touch(sid, p, this.r.eye);
      if (l && this.askLamp(l)) return;
      if (this.cur && !this.cur.hand && !this.sparks.length && s.z === 0 && this.re.carOf[sid] < 0) {
        this.cur.ask = false;
        this.cur = null;
        this.ps.stop();
        this.ps.clearG();
        this.ps.g = null;
      }
      const car = this.re.carOf[sid];
      if (this.act === "board" && car >= 0) {
        this.board();
        return;
      }
      if (car === 0) {
        this.au.whistle();
        this.blow(24);
      }
      if (car === 2 && ps.on) {
        const q = this.train.inv(this.train.deck, p);
        if (s.id === "observation_benches") {
          if (ps.pose === "sit") {
            ps.stand();
            return;
          }
          const e = q[2] > 0 ? 1 : -1, x = q[0] > 0 ? 1 : -1;
          ps.sit(x * 0.6, clamp(q[2], e * 3.7 - 0.9, e * 3.7 + 0.9), x * Math.PI / 2, 0.52);
          return;
        }
        ps.go(q[0], q[2], () => ps.gesture(s.id === "star_globe" ? "wonder" : "laugh", p));
        return;
      }
      if (!ps.on && !this.cur && !this.aboard && this.act !== "home") {
        if (s.z === 0 && car < 0 && p[2] < 6) {
          if (s.id === "station_cat") {
            ps.go(-4.45, -1.75, () => ps.gesture("pet", [-4.55, 0.62, -2.48]), Math.PI);
          } else {
            ps.look = p;
            ps.go(p[0], p[2], () => {
              if (!/platform$|puddles|leaves|tracks/.test(s.id)) ps.gesture("ring", p);
            }, p[2] < -2 ? Math.PI : null);
          }
        } else if (!ps.busy) {
          ps.face = Math.atan2(p[0] - ps.p[0], p[2] - ps.p[2]);
          ps.look = p;
          ps.gesture("point", p);
        }
      } else if (ps.on && !ps.busy) {
        ps.look = p;
        ps.gesture("point", p);
      }
    }
    pat() {
      const L = ["twirl", "wave", "laugh", "cheer"];
      this.pk = ((this.pk ?? -1) + 1) % 4;
      if (this.cur) {
        this.ps.mood = 1;
      } else {
        this.ps.clearG();
        this.ps.gesture(L[this.pk]);
      }
      this.au.play("voice", { d: 4 });
      const p = add(this.ps.world, [0, 1.2, 0]);
      this.re.spray("hearts", p, 0.1, 1.2, {}, [1, 0.45, 0.5], 0);
      this.re.ring(this.ps.world, 1.6, [0.5, 0.28, 0.3], 1, 0.25);
    }
    puffAt(p, k) {
      this.re.spray("motes", p, 0.08 * k, 1, {}, W3, 0);
    }
    cloud(p, d) {
      this.au.play("cloud", { k: Math.floor(p[0] * 0.05) });
      const r = clamp(d * 0.16, 7, 130);
      this.rip.push({ x: p[0], z: p[2], t: 0, dur: 2.6, r, col: this.night > 0.4 ? [0.1, 0.075, 0.12] : [0.5, 0.3, 0.22] });
      const u = clamp(d * 0.02, 0.2, 14);
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.28;
        this.fx.emit({ p: add(p, [Math.cos(a) * u * 2, u * 0.4, Math.sin(a) * u * 2]), v: [Math.cos(a) * u * 2.4, u * (2 + Math.random() * 3), Math.sin(a) * u * 2.4], life: 1.4 + Math.random(), size: u * 0.7, grow: u * 1.5, col: [0.97, 0.9, 0.92], a: 0.42, kind: 1, drag: 1.4, rot: a, spin: Math.random() - 0.5, wind: 0.2 });
        if (i < 6) this.fx.emit({ p: add(p, [Math.cos(a) * u, u, Math.sin(a) * u]), v: [Math.cos(a) * u * 3, u * (5 + Math.random() * 4), Math.sin(a) * u * 3], life: 1.3, size: u * 0.35, col: [1, 0.8, 0.62], a: 1, kind: 3, drag: 1.2, g: u * 4, rot: a, spin: 3, wind: 0 });
      }
      let b = -1, bd = 160;
      for (const i of this.near || []) {
        const c = this.re.center(i), q = Math.hypot(c[0] - p[0], c[2] - p[2]);
        if (q < bd) {
          bd = q;
          b = i;
        }
      }
      if (b >= 0) this.re.q.push({ at: this.re.t + 0.45, sid: b, depth: 2, power: 0.8 });
    }
    sky(d, nx, ny) {
      const e = this.r.eye, sun = dot(d, this.env.o.sun), moon = dot(d, this.env.o.moon);
      const c = mad(e, d, 90), S = sun > 0.985 && this.el > -1, M = moon > 0.99 && this.night > 0.3;
      this.au.play("sky", { k: Math.floor(nx * 9) + Math.floor(ny * 5) });
      const n = S || M ? 16 : 8;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.28 + Math.random();
        const x = this.r.ax;
        const v = add(mul(x[0], Math.cos(a) * 9), mul(x[1], Math.sin(a) * 9));
        this.fx.emit({ p: add(c, mul(v, 0.12)), v: mul(v, 0.6 + Math.random() * 0.8), life: 1.1 + Math.random() * 0.7, size: 0.9 + Math.random() * 0.9, col: S ? [1, 0.72, 0.36] : [0.8, 0.86, 1], a: 1.1, kind: i % 2 ? 3 : 0, drag: 1.6, rot: a, spin: 2, wind: 0 });
      }
      if (S) this.au.play("drum", { d: 60, k: 2 });
      return S ? "sun" : M ? "moon" : "sky";
    }
    peak(p, d) {
      this.re.ring(p, clamp(d * 0.35, 60, 900), [0.5, 0.35, 0.6], 2.2);
      this.re.spray("dust", p, clamp(d * 0.012, 1, 60), 1.6, {}, [0.85, 0.8, 1], 0);
      this.au.play("drum", { d: Math.min(d, 900), size: 400, k: Math.floor(Math.abs(p[0]) / 300) });
    }
    // ---- 毎コマ
    update(dt) {
      this.t += dt;
      this.at += dt;
      this.env.set(this.az, this.el);
      this.night = this.env.night;
      this["up_" + this.act](dt);
      const ps = this.ps, c = this.cam;
      if (this.act !== "day") {
        const k = this.elV || 1;
        this.elV = 0;
        this.el += clamp(this.elT - this.el, -k * dt, k * dt);
      }
      this.re.nightK = lerp(0.55, 0.16, this.night);
      this.re.ringK = lerp(1.1, 0.13, this.night);
      this.re.fxK = 1;
      const v = this.train.v, wd = this.ps.on ? mul(this.train.deck.m.slice(8, 11), -Math.min(7, v * 0.16)) : [0.9, 0, 0.5];
      ps.wind = wd;
      ps.update(dt);
      if (!ps.busy && ps.idle > 5 && !this.cur && this.act === "lamps" && ps.look && this.idle > 5) ps.look = null;
      for (const l of this.lamps) {
        l.v += ((l.T - l.on) * 90 - 11 * l.v) * dt;
        l.on = Math.max(0, l.on + l.v * dt);
        this.F.lamps[l.k] = l.on * (1 + 0.025 * Math.sin(this.t * 7.1 + l.k * 2));
      }
      for (const s of this.sparks) {
        s.t += dt;
        const u = clamp(s.t / s.T), m = mad(mix3(s.a, s.b, 0.5), [0, 1, 0], 0.55);
        s.p = mix3(mix3(s.a, m, u), mix3(m, s.b, u), u);
        if (Math.random() < 0.8) this.fx.emit({ p: s.p.slice(), v: [(Math.random() - 0.5) * 0.5, -0.2, (Math.random() - 0.5) * 0.5], life: 0.5, size: 0.03, col: W3, a: 1, kind: 0, wind: 0 });
        if (u >= 1) {
          s.done = true;
          s.then();
        }
      }
      this.sparks = this.sparks.filter((s) => !s.done);
      const F = this.org();
      this.SS = { riding: this.act === "ride" && this.at < RIDE - 5, cam: c, F, vel: [0, 0, 0], fx: this.fx, goal: () => this.train.show ? this.globeP([0, 0.2, 0]) : ps.hand(), onCatch: (p, col, self) => {
        if (!self) this.stat.caught++;
        this.au.catch(this.stars.globe.length);
        ps.gesture("ring", p);
        ps.look = p;
        ps.mood = 1;
        for (let i = 0; i < 14; i++) this.fx.emit({ p: p.slice(), v: mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 9 + Math.random() * 9), life: 0.8 + Math.random() * 0.5, size: 0.35 + Math.random() * 0.5, col, a: 1, kind: i % 3 ? 0 : 3, drag: 1.5, spin: 3, wind: 0 });
        this.rip.push({ x: p[0], z: p[2], t: 0, dur: 2.4, r: 50, col: mul(col, 0.03) });
      }, onStore: (n) => {
        this.au.store(n);
        this.re.touch(this.id.get("star_globe"), this.globeP([0, 0, 0]), this.r.eye, 2);
        ps.gesture(n % 3 ? "laugh" : "cheer");
      }, onHang: (p, n) => {
        this.au.hang(n);
        this.re.ring(p, 2.2, mul([1, 0.75, 0.4], this.re.ringK * 2), 1.1, 0.4);
        this.re.touch(this.id.get("station_tree"), p, this.r.eye, 2, null, 0.6);
        this.re.spray("motes", p, 0.08, 1, {}, [1, 0.8, 0.5], 0);
      }, onFall: (p, col) => {
        this.rip.push({ x: p[0], z: p[2], t: 0, dur: 2.8, r: 40, col: mul(col, 0.034) });
      } };
      if (this.act === "ride" && this.stars.globe.length + this.stars.fly.filter((s) => s.st === 1).length >= 8) this.SS.riding = false;
      this.stars.asp = (this.cw || 16) / (this.ch0 || 9);
      this.stars.update(dt, this.SS);
      this.re.update(dt, this.r.eye || [0, 5, 10]);
      this.re.ringData(this.F.rings);
      {
        const o = this.id.get("station_tree") * 8, b = this.id.get("station_tree") * 3, S = this.world.S;
        this.treeB = (this.treeB || 0) * Math.exp(-dt * 0.9);
        const k = (0.035 + 0.03 * this.night) * Math.sqrt(this.stars.tree.length) * (1 + 0.12 * Math.sin(this.t * 1.7)) + this.treeB * 0.6;
        S[o + 4] = this.re.g[b] + k;
        S[o + 5] = this.re.g[b + 1] + k * 0.72;
        S[o + 6] = this.re.g[b + 2] + k * 0.34;
      }
      this.smoke(dt);
      this.fx.update(dt, [this.F.wind[0] * 1.1, this.F.wind[1] * 1.1]);
      const base = this.based ? this.train.yaw(this.train.deck) : 0;
      c.lift = this.based ? 0.35 : 0;
      c.train = this.train.show && !this.based ? this.train : null;
      if (!this.based && !this.aboard && this.act !== "home") this.seeLady(dt);
      else this.prefY = void 0;
      {
        const y0 = c.yaw, b0 = c.base;
        c.update(dt, ps.world, base, this.based);
        if (this.act !== "ride") this.autoY = 0;
        else if (c.touch > 1.6 && this.stars.fly.some((s) => s.st === 0)) this.autoY += wrap(c.yaw - y0 - wrap(base - b0));
      }
      const G2 = this.guide, tgt = this.guideTo && (this.act === "lamps" || this.act === "board") ? this.guideTo : add(ps.world, [0.5, 1.7, 0.3]);
      const w = add(tgt, [Math.sin(this.t * 2.1) * 0.32, 0.1 + Math.sin(this.t * 3.3) * 0.13, Math.cos(this.t * 2.1) * 0.32]);
      for (let i = 0; i < 3; i++) {
        G2.v[i] += ((w[i] - G2.p[i]) * 16 - G2.v[i] * 6.4) * dt;
      }
      const sp = len(G2.v);
      if (sp > 9) G2.v = mul(G2.v, 9 / sp);
      if (this.based) {
        const b = add(w, [0, 0, 0]);
        G2.p = mix3(G2.p, b, 1 - Math.exp(-dt * 12));
      } else G2.p = add(G2.p, mul(G2.v, dt));
      if (Math.random() < dt * (6 + sp * 5)) this.fx.emit({ p: G2.p.slice(), v: [(Math.random() - 0.5) * 0.3, -0.25, (Math.random() - 0.5) * 0.3], life: 0.8, size: 0.022, col: [1, 0.85, 0.5], a: 0.9, kind: 0, wind: 0.1 });
      this.nearT = (this.nearT || 0) - dt;
      if (this.nearT < 0) {
        this.nearT = 1;
        const e = this.r.eye || [0, 0, 0];
        this.near = this.st.map((s, i) => i).filter((i) => !this.re.carSid.has(i) && Math.hypot(this.st[i].p[0] - e[0], this.st[i].p[2] - e[2]) < 500);
      }
      this.dyn(dt);
      {
        let z = this.az < 0 ? this.az + 360 : this.az;
        const el = this.el;
        let hr = this.act === "day" ? lerp(6, 18, (z - 82) / 192) : z > 180 ? 18 + clamp((8.4 - el) / 22) * 6 : 0 + clamp((el + 13.5) / 16) * 6;
        this.F.wind[3] = hr / 12 * Math.PI * 2;
      }
      this.F.wind[2] = this.based ? 1 : 0.9 + 0.35 * Math.sin(this.t * 0.31);
      this.au.update(dt, { v: this.train.show ? v : 0, near: this.train.show && this.train.loco.at !== void 0 ? clamp(26 / (10 + dist(c.eye, this.train.pt(this.train.loco, [0, 2, 0])))) : 0, wind: this.based ? 0.35 + v * 0.02 : 0.35 });
      void damp;
      void DEG;
    }
    // 雲へ落とす光・波紋・航跡
    dyn(dt) {
      const C2 = this.E.clouds;
      if (!C2.ready) return;
      for (const r of this.rip) {
        r.t += dt;
        const u = r.t / r.dur, a = (1 - u) ** 1.5 * smooth(0, 0.08, u), e = 1 - (1 - u) ** 2;
        C2.push(r.x, r.z, r.r, 0, r.col[0] * a * 1.6, r.col[1] * a * 1.6, r.col[2] * a * 1.6, 5 * a, 1, 1, 0.16, 0.12 + 0.72 * e);
        C2.push(r.x, r.z, r.r * 0.55, 0, r.col[0] * a, r.col[1] * a, r.col[2] * a, 9 * a * smooth(0, 0.2, u), 0, 1, 0, 0);
      }
      this.rip = this.rip.filter((r) => r.t < r.dur);
      const n = smooth(4, -4, this.el);
      if (n > 0.02) for (const p of this.pools) {
        const l = this.re.lit[p.sid] * n;
        if (l < 0.03) continue;
        const k = Math.min(0.13, p.w * 12e-4) * l;
        C2.push(p.x, p.z, 42, 0, k, k * 0.55, k * 0.22, 0, 0, 1, 0, 0);
      }
      if (this.train.show && this.train.loco.at !== void 0) {
        const v = this.train.v, T2 = this.track, nk = lerp(0.25, 1, smooth(2, -5, this.el));
        for (let i = 0; i < 9; i++) {
          const s = this.hd - 8 - i * 17, p = T2.at(s), d2 = T2.dir(s), a = Math.atan2(d2[2], d2[0]), f = clamp(v / 14) * (1 - i / 11);
          C2.push(p[0], p[2], 13 + i * 2.6, a, 0.085 * nk * (i < 7 ? 1 : 0.4), 0.05 * nk * (i < 7 ? 1 : 0.4), 0.02 * nk * (i < 7 ? 1 : 0.4), -9 * f, 0, 1.5, 0, 0);
          const sd = [-d2[2], d2[0]];
          for (const q of [-1, 1]) C2.push(p[0] + sd[0] * q * (15 + i * 3.4), p[2] + sd[1] * q * (15 + i * 3.4), 9 + i * 1.6, a, 0, 0, 0, 4.6 * f, 0, 1.7, 0, 0);
        }
        const h = T2.at(this.hd + 26), d = T2.dir(this.hd + 26);
        C2.push(h[0], h[2], 15, Math.atan2(d[2], d[0]), 0.2 * nk, 0.135 * nk, 0.065 * nk, 0, 0, 2.3, 0, 0);
      }
    }
    sprites() {
      const L = this.spr || (this.spr = []);
      L.length = 0;
      const t = this.t, K = lerp(1, 0.85, this.night), S = (p, s, col, a, kind = 0, rot = 0) => L.push({ p, size: s, col, a, kind, rot, t: 0 });
      const G2 = this.guide, showG = this.act !== "home";
      if (showG) {
        S(G2.p, 0.055, [1, 0.88, 0.6], 2.2 * K, 0);
        S(G2.p, 0.24 + 0.03 * Math.sin(t * 5), [1, 0.72, 0.36], 0.55 * K, 0);
        S(G2.p, 0.1, [1, 0.86, 0.55], 1.3 * K, 3, t * 0.8);
      }
      if (this.act === "lamps") {
        for (const l of this.lamps) if (!l.T) {
          const q = this.cur === l || l.ask ? 1 : 0.55 + 0.45 * Math.sin(t * 2.6 + l.k * 0.9);
          S(l.p, 0.34 + 0.1 * q, [1, 0.66, 0.3], (0.12 + 0.2 * q) * K, 0);
        }
      }
      for (const s of this.sparks) {
        S(s.p, 0.07, [1, 0.9, 0.6], 2.4 * K, 0);
        S(s.p, 0.3, W3, 0.8 * K, 0);
      }
      if (this.train.show && this.train.loco.at !== void 0) {
        const tr = this.train, nk = lerp(0.5, 1, this.night) * K;
        const h = tr.pt(tr.loco, [0, 3.18, 4.9]);
        S(h, 0.22, [1, 0.86, 0.58], 2.4 * nk);
        S(h, 1.1, [1, 0.74, 0.4], 0.6 * nk);
        for (const p of DLAMP) {
          const w = tr.pt(tr.deck, p);
          S(w, 0.24, W3, 0.75 * nk);
          S(w, 0.6, W3, 0.16 * nk);
        }
        for (let i = 3; i < 8; i++) for (const s of [-1, 1]) S(tr.pt(tr.cars[i], [s * 1.5, 2.2, 0]), 2, W3, 0.05 * nk);
      }
      this.stars.sprites(L, t, this.org(), this.train.show ? (q) => this.globeP(q) : null, K);
      return L;
    }
    render(w, h, cw, ch, cut) {
      const E2 = this.E, R = this.r, c = this.cam;
      this.cw = w;
      this.ch0 = h;
      R.resize(cw, ch);
      R.setCam(c.eye, c.fwd, c.fovy(cw / ch));
      E2.world.syncState();
      E2.lady.sync(this.ps.palette());
      E2.lady.lod = dist(c.eye, this.ps.world) > 16 ? 1 : 0;
      const m = this.train.deck.m, f = this.based ? [m[12], m[13] + 1.2, m[14]] : [0, 0, -2];
      E2.world.deckLight = 2.6 * this.re.lit[this.id.get("observation_lamps")] * smooth(3, -4, this.el);
      {
        const w2 = this.ps.world, q = E2.world.ladyP = E2.world.ladyP || new Float32Array(4), z = E2.world.ladyS = E2.world.ladyS || new Float32Array(4);
        q.set([w2[0], w2[1], w2[2], 1]);
        let b = 0, dx = 0, dz = 1, sum = 0, hh = 2;
        this.lamps.forEach((l, i) => {
          const v = this.F.lamps[i];
          if (v < 0.02) return;
          const L = this.F.lampP[i], x = w2[0] - L[0], y = w2[1] + 1 - L[1], u = w2[2] - L[2], e = v * L[3] / (x * x + y * y + u * u + 0.3);
          sum += e;
          if (e > b) {
            b = e;
            dx = x;
            dz = u;
            hh = Math.max(0.8, L[1] - w2[1] - 0.9);
          }
        });
        const n = Math.hypot(dx, dz) || 1, len1 = clamp(n / hh * 1.3, 0.35, 1.9);
        this.lsd = this.lsd || [0, 1];
        const k = 0.12;
        this.lsd[0] += (dx / n - this.lsd[0]) * k;
        this.lsd[1] += (dz / n - this.lsd[1]) * k;
        const m2 = Math.hypot(...this.lsd) || 1;
        z.set([this.lsd[0] / m2, this.lsd[1] / m2, sum > 0 ? 0.72 * (b / sum) : 0, len1]);
      }
      E2.world.rail = this.train.show && this.act === "ride" ? [this.hd + 150 * smooth(0, 6, this.at), this.hd - 260] : [-1e4, -1e4];
      {
        const e = E2.world.railE = E2.world.railE || new Float32Array(6);
        if (E2.world.rail[0] > -9e3) {
          const a = this.track.at(E2.world.rail[0] + 26), b = this.track.at(E2.world.rail[1] - 60);
          e.set([a[0], a[1] - 7, a[2], b[0], b[1] - 7, b[2]]);
        } else e.set([0, -9e4, 0, 0, -9e4, 0]);
      }
      const dl = this.ps.on ? 0.1 * smooth(2, -6, this.el) : 0;
      R.frame(this.env, { time: this.t % 3600, focus: f, sR: this.based ? 13 : 24, lady: add(this.ps.world, [0, 0.7, 0]), ...this.F, busy: this.train.show && this.train.v > 0.5, sprites: this.sprites(), extra: (tex) => E2.starMesh.draw(tex, this.stars.meshes(this.t, this.org(), this.train.show ? (q) => this.globeP(q) : null, R.eye)), cut, self: [1, dl, dl * 0.52, dl * 0.18] });
      void gl;
    }
  };

  // src/game/input.js
  var Input = class {
    constructor(el, h) {
      this.el = el;
      this.h = h;
      this.p = /* @__PURE__ */ new Map();
      this.sz = () => [el.clientWidth || 1, el.clientHeight || 1];
      const o = { passive: false };
      el.addEventListener("pointerdown", (e) => this.down(e), o);
      addEventListener("pointermove", (e) => this.move(e), o);
      addEventListener("pointerup", (e) => this.up(e), o);
      addEventListener("pointercancel", (e) => this.up(e, true), o);
      el.addEventListener("wheel", (e) => {
        e.preventDefault();
        h.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 4e-3));
      }, o);
      for (const n of ["gesturestart", "gesturechange", "contextmenu", "dblclick", "selectstart"]) document.addEventListener(n, (e) => e.preventDefault(), o);
      el.addEventListener("touchstart", (e) => e.preventDefault(), o);
      el.addEventListener("touchmove", (e) => e.preventDefault(), o);
      addEventListener("blur", () => this.p.clear());
    }
    down(e) {
      e.preventDefault();
      if (this.p.size > 3) return;
      const [w, h] = this.sz();
      const q = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mv: 0, multi: this.p.size > 0 };
      this.p.set(e.pointerId, q);
      if (this.p.size > 1) for (const k of this.p.values()) k.multi = true;
      this.h.down(q.x / w, q.y / h);
      try {
        this.el.setPointerCapture(e.pointerId);
      } catch {
      }
      this.gap = 0;
    }
    move(e) {
      const q = this.p.get(e.pointerId);
      if (!q) return;
      e.preventDefault();
      const [w, h] = this.sz(), m = Math.min(w, h), dx = e.clientX - q.x, dy = e.clientY - q.y;
      q.x = e.clientX;
      q.y = e.clientY;
      q.mv = Math.max(q.mv, Math.hypot(q.x - q.x0, q.y - q.y0));
      const L = [...this.p.values()];
      if (L.length === 1) {
        if (q.mv > 11 || q.drag) {
          if (!q.drag) {
            q.drag = true;
          }
          this.h.drag(dx / m, dy / m, q.x / w, q.y / h);
        }
      } else if (L.length === 2) {
        const g = Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y);
        if (this.gap > 20 && g > 20) this.h.zoom(Math.min(1.25, Math.max(0.8, this.gap / g)));
        this.gap = g;
        this.h.drag(dx / m * 0.5, dy / m * 0.5, -1, -1);
      }
    }
    up(e, cancel) {
      const q = this.p.get(e.pointerId);
      if (!q) return;
      this.p.delete(e.pointerId);
      this.gap = 0;
      const [w, h] = this.sz();
      this.h.up();
      if (cancel || q.drag || q.multi) return;
      if (q.mv <= 14 && performance.now() - q.t < 900) this.h.tap(q.x / w, q.y / h);
    }
    get active() {
      return this.p.size > 0;
    }
  };

  // src/game/audio.js
  var hz = (n) => 440 * 2 ** ((n - 69) / 12);
  var rnd = (a, b) => a + Math.random() * (b - a);
  var P5 = [0, 2, 4, 7, 9];
  var CH = [[38, 62, 66, 69], [47, 62, 66, 71], [43, 59, 62, 67], [45, 61, 64, 69], [42, 62, 66, 69], [43, 59, 62, 71], [40, 59, 64, 67], [45, 61, 64, 67], [38, 62, 66, 69], [47, 62, 66, 74], [43, 59, 67, 71], [42, 62, 66, 69], [43, 59, 62, 67], [40, 59, 64, 67], [45, 61, 64, 67], [38, 62, 66, 69]];
  var ME = [[[0, 78, 1.5], [1.5, 76, 0.5], [2, 74, 1]], [[0, 78, 2], [2, 81, 1]], [[0, 83, 1.5], [1.5, 81, 0.5], [2, 78, 1]], [[0, 76, 3]], [[0, 74, 1.5], [1.5, 76, 0.5], [2, 78, 1]], [[0, 79, 2], [2, 78, 1]], [[0, 76, 1], [1, 74, 1], [2, 71, 1]], [[0, 73, 3]], [[0, 78, 1.5], [1.5, 76, 0.5], [2, 74, 1]], [[0, 86, 2], [2, 83, 1]], [[0, 83, 1], [1, 81, 1], [2, 79, 1]], [[0, 78, 3]], [[0, 79, 1.5], [1.5, 78, 0.5], [2, 76, 1]], [[0, 74, 1], [1, 76, 1], [2, 79, 1]], [[0, 78, 1.5], [1.5, 76, 1.5]], [[0, 74, 3]]];
  var Audio = class {
    constructor() {
      this.ctx = null;
      this.n = 0;
      this.layers = 0;
      this.lv = 0;
      this.beat = 0;
      this.next = 0;
      this.bpm = 84;
      this.on = false;
      this.chuff = 0;
      this.ct = 0;
      this.master = 0.8;
    }
    unlock() {
      try {
        if (!this.ctx) this.build();
        if (this.ctx && this.ctx.state !== "running") this.ctx.resume();
      } catch {
        this.ctx = null;
      }
    }
    build() {
      const C2 = window.AudioContext || window.webkitAudioContext;
      if (!C2) return;
      const c = this.ctx = new C2(), out = this.out = c.createGain();
      out.gain.value = this.master;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -15;
      lim.ratio.value = 6;
      lim.attack.value = 4e-3;
      out.connect(lim);
      lim.connect(c.destination);
      const N2 = c.sampleRate * 2, b = this.noise = c.createBuffer(1, N2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < N2; i++) d[i] = Math.random() * 2 - 1;
      const L = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, L, c.sampleRate);
      for (let k = 0; k < 2; k++) {
        const q = ir.getChannelData(k);
        let lp = 0;
        for (let i = 0; i < L; i++) {
          const u = i / L;
          lp += (Math.random() * 2 - 1 - lp) * lerp(0.6, 0.12, u);
          q[i] = lp * (1 - u) ** 3 * (i < 900 ? i / 900 : 1);
        }
      }
      const rv = this.rv = c.createConvolver();
      rv.buffer = ir;
      const rg = c.createGain();
      rg.gain.value = 0.55;
      rv.connect(rg);
      rg.connect(out);
      this.mus = c.createGain();
      this.mus.gain.value = 0.55;
      this.mus.connect(out);
      const ms = c.createGain();
      ms.gain.value = 0.5;
      this.mus.connect(ms);
      ms.connect(rv);
      const wind = (f, q) => {
        const s = c.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.playbackRate.value = rnd(0.8, 1.1);
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = f;
        bp.Q.value = q;
        const a = c.createGain();
        a.gain.value = 0;
        s.connect(bp);
        bp.connect(a);
        a.connect(out);
        s.start(0, rnd(0, 1.5));
        return { bp, a, f };
      };
      this.w = [wind(240, 0.6), wind(700, 0.9), wind(2600, 0.8)];
      this.next = c.currentTime + 0.3;
    }
    get live() {
      return !!this.ctx && this.ctx.state === "running";
    }
    tone(f, t, dur, g, { type = "sine", at = 4e-3, rev = 0.5, to = 0, pan = 0, bus = null, lp = 0 } = {}) {
      const c = this.ctx;
      if (this.n > 56 || g < 4e-4) return;
      const o = c.createOscillator(), a = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
      a.gain.setValueAtTime(1e-4, t);
      a.gain.exponentialRampToValueAtTime(g, t + at);
      a.gain.exponentialRampToValueAtTime(1e-4, t + Math.max(dur, at + 0.02));
      let e = a;
      o.connect(a);
      if (lp) {
        const q = c.createBiquadFilter();
        q.type = "lowpass";
        q.frequency.value = lp;
        e.connect(q);
        e = q;
      }
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        e.connect(p);
        e = p;
      }
      e.connect(bus || this.out);
      if (rev && !bus) {
        const s = c.createGain();
        s.gain.value = rev;
        e.connect(s);
        s.connect(this.rv);
      }
      o.start(t);
      o.stop(t + Math.max(dur, at) + 0.06);
      this.n++;
      o.onended = () => {
        this.n--;
      };
    }
    puff(f, t, dur, g, { q = 0.8, at = 0.01, to = 0, rev = 0.25, type = "bandpass" } = {}) {
      const c = this.ctx;
      if (this.n > 56 || g < 4e-4) return;
      const s = c.createBufferSource();
      s.buffer = this.noise;
      const b = c.createBiquadFilter(), a = c.createGain();
      b.type = type;
      b.frequency.setValueAtTime(f, t);
      if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
      b.Q.value = q;
      a.gain.setValueAtTime(1e-4, t);
      a.gain.exponentialRampToValueAtTime(g, t + at);
      a.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(b);
      b.connect(a);
      a.connect(this.out);
      if (rev) {
        const r = c.createGain();
        r.gain.value = rev;
        a.connect(r);
        r.connect(this.rv);
      }
      s.start(t, rnd(0, 1.6));
      s.stop(t + dur + 0.05);
      this.n++;
      s.onended = () => {
        this.n--;
      };
    }
    bell(n, t, g, dur = 1.6, o = {}) {
      const f = hz(n);
      this.tone(f, t, dur, g, { rev: 0.9, ...o });
      this.tone(f * 2.756, t, dur * 0.32, g * 0.24, { rev: 0.6, ...o });
      this.tone(f * 5.4, t, dur * 0.12, g * 0.08, { rev: 0.4, ...o });
    }
    pluck(n, t, g, dur = 0.9, o = {}) {
      const f = hz(n);
      this.tone(f, t, dur, g, { type: "triangle", rev: 0.6, ...o });
      this.tone(f * 2, t, dur * 0.4, g * 0.25, { rev: 0.4, ...o });
    }
    // 触った物の音。遠いほど小さく、大きい物ほど低く
    play(n, o = {}) {
      if (!this.live) return;
      const t = this.ctx.currentTime + 2e-3, k = o.k | 0, near = clamp(1.25 / (1 + (o.d || 0) / 260), 0.16, 1) * 0.72 ** (o.depth || 0), pan = o.pan || 0, big = clamp(Math.log2(1 + (o.size || 1)) / 9), oct = big > 0.62 ? -12 : big > 0.38 ? 0 : 12, note = 74 + P5[(k % 5 + 5) % 5] + oct, g = 0.075 * near;
      switch (n) {
        case "chime":
        case "star":
          this.bell(note + 0, t, g, 1.5, { pan });
          this.bell(note + 7, t + 0.09, g * 0.6, 1.3, { pan });
          break;
        case "bell":
          this.bell(note - 12, t, g * 1.5, 3.4, { pan });
          this.bell(note - 5, t + 0.32, g * 0.8, 2.6, { pan });
          break;
        case "clock":
          for (let i = 0; i < 4; i++) this.tone(i % 2 ? 1650 : 2100, t + i * 0.22, 0.05, g * 0.7, { type: "square", lp: 3e3, rev: 0.3, pan });
          this.bell(note, t + 0.9, g, 1.8, { pan });
          break;
        case "wood":
          this.tone(hz(note - 12), t, 0.16, g * 1.5, { type: "triangle", pan, rev: 0.3 });
          this.puff(1500, t, 0.05, g * 0.8);
          this.pluck(note, t + 0.05, g * 0.5, 0.5, { pan });
          break;
        case "door":
          this.puff(500, t, 0.3, g * 0.8, { to: 900, at: 0.1 });
          this.pluck(note, t + 0.12, g * 0.8, 0.8, { pan });
          this.pluck(note + 4, t + 0.24, g * 0.7, 0.8, { pan });
          break;
        case "metal":
          this.bell(note + 5, t, g * 0.7, 0.8, { pan });
          this.tone(hz(note) * 1.5, t, 0.12, g * 0.5, { type: "square", lp: 2600, pan });
          break;
        case "leaf":
          for (let i = 0; i < 3; i++) this.puff(rnd(2600, 4600), t + i * 0.09, 0.22, g * 0.8, { at: 0.05 });
          this.pluck(note, t + 0.08, g * 0.4, 0.7, { pan });
          break;
        case "pluck":
          [0, 4, 7].forEach((q, i) => this.pluck(note + q, t + i * 0.07, g * 0.8, 0.8, { pan }));
          break;
        case "water":
          for (let i = 0; i < 5; i++) {
            const f = rnd(700, 1500);
            this.tone(f, t + i * 0.07, 0.1, g * 0.8, { to: f * 1.7, pan });
          }
          this.puff(1800, t, 0.5, g * 0.5, { at: 0.1 });
          break;
        case "stone":
          this.tone(hz(note - 24), t, 0.22, g * 1.8, { to: hz(note - 29), pan });
          this.bell(note, t + 0.04, g * 0.45, 0.9, { pan });
          break;
        case "drum":
          this.tone(110, t, 0.5, g * 2.6, { to: 55, rev: 0.8, pan });
          this.tone(hz(note - 12), t + 0.05, 1.6, g * 0.6, { at: 0.2, rev: 1, pan });
          break;
        case "rail":
          this.tone(hz(note + 12), t, 1.1, g * 0.5, { to: hz(note + 14), rev: 1, pan });
          this.bell(note, t, g * 0.5, 0.7, { pan });
          break;
        case "signal":
          this.puff(900, t, 0.06, g * 1.4);
          this.puff(700, t + 0.22, 0.07, g * 1.4);
          this.bell(note + 7, t + 0.05, g * 0.8, 0.7, { pan });
          this.bell(note + 7, t + 0.25, g * 0.8, 0.9, { pan });
          break;
        case "spin":
          this.puff(260, t, 1.4, g * 1.1, { at: 0.4, to: 700 });
          [0, 2, 4, 7].forEach((q, i) => this.pluck(note + q, t + i * 0.1, g * 0.55, 0.6, { pan }));
          break;
        case "horn":
          this.tone(hz(note - 24), t, 0.8, g * 0.9, { type: "sawtooth", lp: 800, at: 0.08, rev: 1, pan });
          this.tone(hz(note - 17), t, 0.8, g * 0.6, { type: "sawtooth", lp: 900, at: 0.08, rev: 1, pan });
          break;
        case "puff":
          this.puff(420, t, 0.7, g * 1.5, { at: 0.06, to: 240 });
          this.pluck(note, t + 0.05, g * 0.5, 0.9, { pan });
          break;
        case "whistle":
          this.whistle(t, g * 1.6);
          break;
        case "voice": {
          const f = rnd(520, 640);
          this.tone(f, t, 0.14, g * 1, { type: "triangle", to: f * 1.35, at: 0.02, pan });
          this.tone(f * 1.3, t + 0.15, 0.22, g * 1, { type: "triangle", to: f * 1.55, at: 0.02, pan });
          break;
        }
        case "meow":
          this.tone(620, t, 0.42, g * 1.2, { type: "sawtooth", to: 470, at: 0.09, lp: 1700, pan });
          break;
        case "bird":
          for (let i = 0; i < 5; i++) {
            const f = rnd(2400, 3500);
            this.tone(f, t + i * 0.1, 0.08, g * 0.55, { to: f * rnd(1.05, 1.3), rev: 0.9, pan });
          }
          break;
        case "cloth":
          this.puff(1100, t, 0.16, g * 1.2, { at: 0.03, to: 700 });
          this.puff(900, t + 0.18, 0.2, g, { at: 0.04 });
          this.pluck(note, t + 0.06, g * 0.4, 0.7, { pan });
          break;
        case "cloud":
          this.puff(520, t, 1.1, 0.05, { at: 0.12, to: 260 });
          this.bell(81 + P5[(k % 5 + 5) % 5], t + 0.05, 0.022, 1.4);
          break;
        case "sky":
          this.bell(86 + P5[(k % 5 + 5) % 5], t, 0.03, 2);
          this.bell(93, t + 0.12, 0.014, 2);
          break;
        case "step":
          o.wood ? (this.tone(rnd(150, 190), t, 0.07, 0.05, { type: "triangle", to: 110, rev: 0.15 }), this.puff(1200, t, 0.03, 0.02)) : (this.puff(rnd(1500, 2100), t, 0.05, 0.022, { q: 1.2, rev: 0.1 }), this.tone(rnd(200, 240), t, 0.05, 0.022, { to: 140, rev: 0.1 }));
          break;
        case "tap":
          this.tone(880, t, 0.12, 0.02, { to: 1180 });
          break;
        default:
          this.pluck(note, t, g, 0.8, { pan });
      }
    }
    whistle(t = this.ctx?.currentTime, g = 0.09) {
      if (!this.live) return;
      for (const [a, d] of [[0, 0.45], [0.62, 1.5]]) for (const [n, v] of [[69, 1], [73, 0.8], [76, 0.7], [81, 0.35]]) this.tone(hz(n) * 0.985, t + a, d, g * v * 0.55, { type: "triangle", to: hz(n), at: 0.07, rev: 1.3 });
      this.puff(2400, t, 0.5, g * 0.4, { at: 0.05 });
      this.puff(2400, t + 0.62, 1.4, g * 0.4, { at: 0.08 });
    }
    // 灯がともる音: 1つめから8つめまで、音階をのぼる
    lamp(k) {
      if (!this.live) return;
      const S = [62, 64, 66, 69, 71, 74, 76, 78], t = this.ctx.currentTime;
      this.bell(S[k % 8] + 12, t, 0.1, 2.6);
      this.bell(S[k % 8] + 19, t + 0.1, 0.05, 2.2);
      this.tone(hz(S[k % 8]), t, 2.6, 0.05, { type: "triangle", at: 0.02, rev: 1 });
      this.puff(3e3, t, 0.5, 0.02, { at: 0.08, to: 6e3 });
    }
    spark() {
      if (!this.live) return;
      const t = this.ctx.currentTime;
      this.puff(3200, t, 0.5, 0.03, { at: 0.1, to: 7e3 });
      this.tone(880, t, 0.5, 0.02, { to: 2400, at: 0.05, rev: 0.8 });
    }
    off(k) {
      if (!this.live) return;
      const S = [78, 76, 74, 71, 69, 66, 64, 62];
      this.pluck(S[k % 8], this.ctx.currentTime, 0.05, 1.4);
    }
    bigBell() {
      if (!this.live) return;
      const t = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) this.bell(62 + (i === 1 ? -5 : 0), t + i * 0.75, 0.12, 4.2);
    }
    steam(d = 1.4, g = 0.1) {
      if (!this.live) return;
      this.puff(2600, this.ctx.currentTime, d, g, { at: 0.08, to: 900, q: 0.5 });
    }
    catch(k) {
      if (!this.live) return;
      const t = this.ctx.currentTime, S = [74, 78, 81, 83, 86, 90, 93];
      for (let i = 0; i < 4; i++) this.bell(S[(k + i) % 7], t + i * 0.075, 0.055, 1.6);
    }
    store(k) {
      if (!this.live) return;
      const t = this.ctx.currentTime;
      this.bell([86, 88, 90, 93, 95][k % 5], t, 0.06, 1.8);
      this.bell([74, 76, 78, 81, 83][k % 5], t, 0.05, 1.8);
    }
    hang(k) {
      this.store(k);
    }
    grand() {
      if (!this.live) return;
      const t = this.ctx.currentTime;
      [50, 57, 62, 66, 69, 74, 78, 81].forEach((n, i) => {
        this.tone(hz(n), t + i * 0.07, 4.2, 0.035, { type: i < 3 ? "triangle" : "sine", at: 0.5, rev: 1 });
        this.bell(n + 12, t + 0.2 + i * 0.09, 0.03, 2.6);
      });
    }
    update(dt, S) {
      if (!this.live) return;
      const c = this.ctx, t = c.currentTime, wv = clamp(S.wind, 0, 1.6);
      [0.03, 0.014, 4e-3].forEach((g, i) => {
        const q = this.w[i];
        q.a.gain.setTargetAtTime(g * (0.25 + wv * wv * 1.2) * (0.85 + 0.25 * Math.sin(t * 0.37 + i)), t, 0.5);
        q.bp.frequency.setTargetAtTime(q.f * (0.8 + 0.5 * wv), t, 0.6);
      });
      if (S.v > 0.6 && S.near > 0.02) {
        this.ct -= dt;
        if (this.ct <= 0) {
          const per = clamp(1.9 / (S.v * 0.25 + 1.2), 0.16, 1.1);
          this.ct = per;
          this.chuff++;
          const a = this.chuff % 4 === 0 ? 1.25 : 0.85;
          this.puff(rnd(320, 380), t, Math.min(0.22, per * 0.9), 0.075 * a * S.near, { at: 0.012, q: 0.7, rev: 0.12 });
          if (this.chuff % 4 === 1) {
            this.puff(1900, t + 0.02, 0.03, 0.02 * S.near, { rev: 0.05 });
            this.puff(1500, t + 0.1, 0.03, 0.016 * S.near, { rev: 0.05 });
          }
        }
      }
      this.lv += clamp(this.layers - this.lv, -dt * 1.2, dt * 2);
      if (!this.on) {
        this.next = Math.max(this.next, t + 0.1);
        return;
      }
      if (this.next < t - 0.3) this.next = t + 0.05;
      while (this.next < t + 0.22) {
        this.step(this.next);
        this.next += 60 / this.bpm / 2;
        this.beat = (this.beat + 1) % (16 * 6);
      }
    }
    // 曲の1歩（八分音符ごと）。重なりの数 lv だけ楽器が加わる
    step(t) {
      const e = this.beat, bar = Math.floor(e / 6), q = e % 6, C2 = CH[bar], L = this.lv, B = { bus: this.mus }, sp = 60 / this.bpm;
      const on = (n) => clamp(L - n + 1);
      const v1 = on(1), v2 = on(2), v3 = on(3), v4 = on(4), v5 = on(5), v6 = on(6), v7 = on(7), v8 = on(8);
      if (q === 0 && v1) for (let i = 1; i < 4; i++) this.tone(hz(C2[i]), t, sp * 3.3, 0.02 * v1, { type: "triangle", at: 0.5, lp: 1100, ...B });
      if (q % 2 === 0 && v2 && (q === 0 || v3)) this.pluck(q === 0 ? C2[1] : C2[1 + q / 2], t, 0.03 * v2 * (q === 0 ? 1.2 : 0.7), 1.1, B);
      if (q === 0 && v3) this.tone(hz(C2[0]), t, sp * 2.4, 0.075 * v3, { type: "triangle", at: 0.02, lp: 500, ...B });
      if (v4) {
        for (const [b, n, d] of ME[bar]) if (Math.abs(b * 2 - q) < 0.01) {
          this.bell(n, t, 0.052 * v4, 0.7 + d * 0.55, B);
          if (v7) this.tone(hz(n - 12), t, d * sp * 1.05, 0.02 * v7, { type: "sawtooth", at: 0.09, lp: 1500, ...B });
        }
      }
      if (v5 && q % 2 === 1) this.pluck(C2[1 + (bar + q) % 3] + 12, t, 0.018 * v5, 0.6, B);
      if (v6 && q === 0) {
        this.tone(hz(C2[3] + 0), t, sp * 3.1, 0.02 * v6, { type: "sawtooth", at: 0.35, lp: 900, ...B });
        this.tone(hz(C2[2]), t, sp * 3.1, 0.016 * v6, { type: "sawtooth", at: 0.35, lp: 900, ...B });
      }
      if (v7 && (q === 2 || q === 4)) this.puff(5200, t, 0.05, 0.01 * v7, { rev: 0.05 });
      if (v8 && q === 5) this.bell(C2[1 + bar % 3] + 24, t, 0.014 * v8, 1.2, B);
    }
  };

  // src/game/loading.js
  var css = (l, c, h, a = 1) => {
    const q = oklch(l, c, h).map((x) => Math.round(255 * clamp(x <= 31308e-7 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)));
    return `rgba(${q[0]},${q[1]},${q[2]},${a})`;
  };
  var Loading = class {
    constructor(cv2) {
      this.cv = cv2;
      this.g = cv2.getContext("2d");
      this.p = 0;
      this.t = 0;
      this.done = false;
      const r = rng(5);
      this.stars = Array.from({ length: 70 }, () => [r(), r() * 0.55, 0.6 + r() * 1.4, r() * 6]);
      this.puffs = Array.from({ length: 46 }, (_, i) => [i / 45, r(), r(), r()]);
      this.err = false;
    }
    frame(now, target2) {
      if (this.done) return;
      const dt = Math.min(0.1, (now - (this.last || now)) / 1e3);
      this.last = now;
      this.t += dt;
      this.p += (target2 - this.p) * (1 - Math.exp(-dt * 3));
      if (target2 > this.p) this.p = Math.min(target2, this.p + dt * 0.02);
      this.draw();
    }
    draw() {
      const c = this.cv, g = this.g, D2 = Math.min(2, devicePixelRatio || 1), W2 = innerWidth, H2 = innerHeight;
      if (c.width !== Math.round(W2 * D2) || c.height !== Math.round(H2 * D2)) {
        c.width = Math.round(W2 * D2);
        c.height = Math.round(H2 * D2);
      }
      g.setTransform(D2, 0, 0, D2, 0, 0);
      const t = this.t, S = Math.min(W2, H2), p = clamp(this.p);
      const sky = g.createLinearGradient(0, 0, 0, H2);
      sky.addColorStop(0, css(0.26, 0.07, 275));
      sky.addColorStop(0.55, css(0.46, 0.09, 300));
      sky.addColorStop(0.8, css(lerp(0.6, 0.74, p), 0.1, lerp(25, 58, p)));
      sky.addColorStop(1, css(0.7, 0.07, 40));
      g.fillStyle = sky;
      g.fillRect(0, 0, W2, H2);
      for (const [x, y, s, a2] of this.stars) {
        g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.6 + a2 * 3);
        g.fillStyle = css(0.93, 0.05, 90);
        g.beginPath();
        g.arc(x * W2, y * H2, s, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      const mx = W2 * 0.78, my = H2 * 0.22, mr = S * 0.055;
      g.save();
      g.shadowColor = css(0.92, 0.07, 88);
      g.shadowBlur = mr;
      g.fillStyle = css(0.93, 0.06, 90);
      g.beginPath();
      g.arc(mx, my, mr, 0, 7);
      g.fill();
      g.restore();
      const x0 = W2 * 0.12, x1 = W2 * 0.88, Y = (x) => H2 * 0.62 - Math.sin((x - x0) / (x1 - x0) * Math.PI) * S * 0.1, n = 9;
      const cloud = (y, k, l, h, a2) => {
        for (const [u2, r1, r2, r3] of this.puffs) {
          const r = S * (0.05 + 0.06 * r1) * k, x = ((u2 + t * 4e-3 * k + r3 * 0.03) % 1.1 - 0.05) * W2;
          const q = g.createRadialGradient(x, y + r2 * S * 0.05, r * 0.1, x, y + r2 * S * 0.05, r);
          q.addColorStop(0, css(l, 0.045, h, a2));
          q.addColorStop(0.7, css(l - 0.05, 0.05, h, a2 * 0.8));
          q.addColorStop(1, css(l - 0.07, 0.05, h, 0));
          g.fillStyle = q;
          g.beginPath();
          g.arc(x, y + r2 * S * 0.05, r, 0, 7);
          g.fill();
        }
      };
      cloud(H2 * 0.66, 1.5, 0.72, 320, 0.9);
      g.lineCap = "round";
      for (const [w, l] of [[S * 0.012, 0.42], [S * 5e-3, 0.86]]) {
        g.strokeStyle = css(l, 0.05, 70);
        g.lineWidth = w;
        g.beginPath();
        for (let i = 0; i <= 60; i++) {
          const x = lerp(x0, x1, i / 60);
          i ? g.lineTo(x, Y(x)) : g.moveTo(x, Y(x));
        }
        g.stroke();
      }
      for (let i = 0; i < n; i++) {
        const u2 = (i + 0.5) / n, x = lerp(x0, x1, u2), y = Y(x), on = smooth(u2 - 0.02, u2 + 0.03, p), h = S * 0.085;
        g.strokeStyle = css(0.36, 0.05, 280);
        g.lineWidth = S * 6e-3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y - h);
        g.stroke();
        if (on > 0) {
          const q = g.createRadialGradient(x, y - h, 0, x, y - h, S * 0.075);
          q.addColorStop(0, css(0.9, 0.13, 78, 0.85 * on));
          q.addColorStop(1, css(0.8, 0.14, 65, 0));
          g.fillStyle = q;
          g.beginPath();
          g.arc(x, y - h, S * 0.075, 0, 7);
          g.fill();
        }
        g.fillStyle = on > 0.5 ? css(0.95, 0.09, 90) : css(0.55, 0.04, 285);
        g.beginPath();
        g.arc(x, y - h, S * 0.0135 * (1 + 0.15 * on), 0, 7);
        g.fill();
      }
      const tx = lerp(x0, x1, p), a = Math.atan2(Y(tx + 2) - Y(tx - 2), 4), u = S * 0.05;
      g.save();
      g.translate(tx, Y(tx) - S * 8e-3 + Math.sin(t * 11) * 0.5);
      g.rotate(a);
      const rr = (x, y, w, h, r) => {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.fill();
      };
      g.fillStyle = css(0.44, 0.085, 165);
      rr(-u * 1.5, -u * 0.82, u * 1.6, u * 0.6, u * 0.18);
      g.fillStyle = css(0.5, 0.15, 27);
      rr(-u * 1.75, -u * 1.2, u * 0.75, u * 0.98, u * 0.1);
      g.fillStyle = css(0.9, 0.11, 85);
      rr(-u * 1.6, -u * 1.05, u * 0.42, u * 0.36, u * 0.05);
      g.fillStyle = css(0.36, 0.04, 270);
      rr(-u * 0.25, -u * 1.22, u * 0.22, u * 0.45, u * 0.04);
      g.fillStyle = css(0.8, 0.13, 86);
      rr(-u * 0.32, -u * 1.3, u * 0.36, u * 0.12, u * 0.03);
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(-u * 1.35 + i * u * 0.58, -u * 0.16);
        g.rotate(t * 5);
        g.fillStyle = css(0.52, 0.14, 28);
        g.beginPath();
        g.arc(0, 0, u * 0.2, 0, 7);
        g.fill();
        g.strokeStyle = css(0.88, 0.06, 85);
        g.lineWidth = u * 0.05;
        g.beginPath();
        g.moveTo(-u * 0.14, 0);
        g.lineTo(u * 0.14, 0);
        g.moveTo(0, -u * 0.14);
        g.lineTo(0, u * 0.14);
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < 6; i++) {
        const q = (t * 0.8 + i / 6) % 1;
        g.globalAlpha = (1 - q) * 0.7;
        g.fillStyle = css(0.93, 0.03, 60);
        g.beginPath();
        g.arc(-u * 0.14 - q * u * 2.2, -u * 1.35 - q * u * 1.1, u * (0.12 + q * 0.42), 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      g.restore();
      cloud(H2 * 0.8, 2.1, 0.8, 340, 0.95);
      cloud(H2 * 0.95, 2.6, 0.86, 20, 1);
      if (this.err) {
        const x = W2 / 2, y = H2 * 0.36, R = S * 0.075;
        g.lineWidth = S * 0.02;
        g.strokeStyle = css(0.88, 0.12, 82);
        g.beginPath();
        g.arc(x, y, R, 0.6 + t * 0.6, 5.4 + t * 0.6);
        g.stroke();
        const b = 5.4 + t * 0.6, ax = x + Math.cos(b) * R, ay = y + Math.sin(b) * R;
        g.fillStyle = css(0.88, 0.12, 82);
        g.save();
        g.translate(ax, ay);
        g.rotate(b + Math.PI / 2);
        g.beginPath();
        g.moveTo(S * 0.045, 0);
        g.lineTo(-S * 0.01, -S * 0.032);
        g.lineTo(-S * 0.01, S * 0.032);
        g.fill();
        g.restore();
      }
    }
    end() {
      this.done = true;
      this.cv.classList.add("out");
      setTimeout(() => this.cv.remove(), 1900);
    }
  };

  // src/game/quality.js
  var Quality = class {
    constructor(n, start2) {
      this.n = n;
      this.k = start2;
      this.d = [];
      this.wait = 2.5;
      this.hold = 0;
      this.back = 20;
      this.up = 0;
      this.fixed = null;
      this.cap = 1 / 60;
      this.was = null;
      this.hist = [];
    }
    // dt: 秒。変えたら true
    tick(dt, busy) {
      if (this.fixed !== null) return false;
      if (dt > 0.25) {
        this.d.length = 0;
        return false;
      }
      this.d.push(dt);
      if (this.d.length > 45) this.d.shift();
      this.wait -= dt;
      this.hold -= dt;
      if (this.up > 0) this.up -= dt;
      if (this.d.length < 30 || this.wait > 0) return false;
      const s = [...this.d].sort((a, b) => a - b), med = s[s.length >> 1], p20 = s[Math.floor(s.length * 0.2)], p80 = s[Math.floor(s.length * 0.8)];
      this.med = med;
      const at30 = Math.abs(med - 1 / 30) < 12e-4 && p80 - p20 < 4e-3;
      if (this.cap < 0.02 && at30 && this.was && this.was.n >= 2) {
        this.cap = 1 / 30;
        const k = this.was.k;
        this.was = null;
        this.hold = 0;
        this.set(k);
        return true;
      }
      if (this.cap > 0.02 && med < 0.024) this.cap = 1 / 60;
      const C2 = this.cap, bad = med > C2 * 1.29 || p80 > C2 * 1.62, good = med < C2 * 1.068 && p80 < C2 * 1.17;
      if (bad && this.k > 0) {
        if (at30) this.was = this.was ? { k: this.was.k, n: this.was.n + 1 } : { k: this.k, n: 1 };
        else this.was = null;
        const big = med > C2 * 2.16 ? 2 : 1;
        if (this.up > 0) {
          this.hold = this.back;
          this.back = Math.min(300, this.back * 2.5);
        }
        this.set(Math.max(0, this.k - big));
        return true;
      }
      if (!bad) this.was = null;
      if (good && !busy && this.k < this.n - 1 && this.hold <= 0) {
        this.set(this.k + 1);
        this.up = 6;
        return true;
      }
      return false;
    }
    set(k) {
      this.k = k;
      this.d.length = 0;
      this.wait = 1.6;
      this.hist.push(k);
      if (this.hist.length > 60) this.hist.shift();
    }
  };

  // src/dev.js
  function devShot(e, cv2) {
    const ch = { lamps: new Float32Array(8), lampP: Array.from({ length: 8 }, () => [0, -999, 0, 0]), rings: Array.from({ length: 6 }, () => ({ p: [0, 0, 0, 0], c: [0, 0, 0, 1] })), wind: [0.8, 0.6, 1, 0] };
    const W2 = e.J.world;
    W2.lights.forEach((l) => {
      if (l[8] >= 0) ch.lampP[l[8]] = [l[0], l[1], l[2], l[6]];
    });
    const rig = new Rig(e.lady.meta);
    rig.place(-12.6, 0, 0.55, -0.7);
    window.shot = async (o) => {
      while (e.up.length || !e.all) {
        e.pump(50);
        await new Promise((r) => setTimeout(r, 10));
      }
      const tier = TIERS[o.tier ?? 3];
      e.r.tier = { ...tier, ...o.T || {} };
      cv2.width = o.w || 1152;
      cv2.height = o.h || 648;
      e.r.resize(cv2.width, cv2.height);
      e.r.dbg = o.dbg || 0;
      e.env.set(o.az ?? -86, o.el ?? 8.4);
      const S = e.world.S;
      for (let i = 0; i < e.world.nS; i++) {
        S[i * 8] = o.lit ?? 0;
        S[i * 8 + 3] = o.lit ?? 0;
      }
      e.world.syncState();
      ch.lamps.fill(o.lamps ?? 0);
      for (let k = 0; k < 90; k++) rig.update(1 / 60, { x: -12.6, y: 0, z: 0.55, heading: -0.7, speed: 0, groundY: () => 0, look: null, wind: null, pose: "stand", seatH: 0, gesture: null, mood: 0.5 });
      e.lady.sync(rig.pal);
      if (o.warm !== false) e.clouds.warm = true;
      const f = o.at ? norm(sub(o.at, o.eye)) : dirAz(o.a, o.e);
      const asp = cv2.width / cv2.height;
      for (let k = 0; k < (o.n || 6); k++) {
        e.r.setCam(o.eye, f, 2 * Math.atan(Math.tan(o.fov * Math.PI / 360) / asp));
        e.r.frame(e.env, { time: 10 + k * 0.016, focus: o.focus || [0, 0, -2], sR: o.sR || 24, lady: [-12.6, 0.7, 0.55], ...ch, gain: o.gain || 1, local: o.local });
      }
      gl.finish();
      return { tris: e.world.tris, calls: e.world.calls, up: e.world.loaded };
    };
    window.ready = true;
  }

  // src/main.js
  var cv = document.getElementById("c");
  var lc = document.getElementById("load");
  var Q = new URLSearchParams(location.search);
  var load = new Loading(lc);
  var audio = new Audio();
  var E = null;
  var G = null;
  var dead = false;
  var mem = (s, k, v) => {
    try {
      return v === void 0 ? s.getItem(k) : s.setItem(k, v);
    } catch {
      return null;
    }
  };
  var reload = () => location.reload();
  function fail(e) {
    console.error(e && (e.stack || e));
    window.fail = String(e && e.message || e);
    dead = true;
    if (load.done) {
      document.body.appendChild(lc);
      lc.classList.remove("out");
      load.done = false;
    }
    load.err = true;
    addEventListener("pointerup", reload, { once: true });
    const lp = (t) => {
      load.frame(t, load.p);
      requestAnimationFrame(lp);
    };
    requestAnimationFrame(lp);
  }
  async function start() {
    E = window.E = new Engine(cv);
    let on = true;
    const lp = (t) => {
      if (!on || dead) return;
      load.frame(t, E.core() * 0.96);
      requestAnimationFrame(lp);
    };
    requestAnimationFrame(lp);
    await E.load();
    for (let i = 0; i < 400 && !E.compiled(); i++) await new Promise((r) => setTimeout(r, 16));
    E.finish();
    while (E.up.length) {
      E.pump(12);
      await new Promise((r) => setTimeout(r, 0));
    }
    if (Q.has("shot")) {
      on = false;
      load.end();
      return devShot(E, cv);
    }
    G = window.G = new Game(E, audio);
    const q = window.QL = new Quality(TIERS.length, Math.min(3, +(mem(localStorage, "cloud-station-tier") ?? 2) || 0));
    const lost = +(mem(sessionStorage, "cloud-station-lost") || 0);
    if (lost) {
      q.k = 0;
      q.n = 2;
    }
    if (Q.has("q")) {
      q.fixed = +Q.get("q");
      q.k = q.fixed;
    }
    E.r.tier = TIERS[q.k];
    const inp = G.input = new Input(cv, { down: () => {
      audio.unlock();
    }, up: () => 0, drag: (x, y, nx, ny) => G.drag(x, y, nx, ny), zoom: (k) => G.zoom(k), tap: (x, y) => {
      G.last = G.tap(x, y);
    } });
    void inp;
    let last = 0, cut = 2, acc = 0;
    const size = () => {
      const D2 = Math.min(lost ? 1.25 : 2, devicePixelRatio || 1), w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, W2 = Math.max(64, Math.round(w * D2)), H2 = Math.max(64, Math.round(h * D2));
      if (cv.width !== W2 || cv.height !== H2) {
        cv.width = W2;
        cv.height = H2;
        cut = 2;
      }
      return [w, h, W2, H2];
    };
    const manual = Q.has("manual");
    const step = window.STEP = (dt, draw = true) => {
      G.update(dt);
      if (draw) {
        const [w, h, W2, H2] = size();
        G.render(w, h, W2, H2, cut > 0);
        if (cut > 0) cut--;
      }
    };
    E.clouds.warm = true;
    step(1 / 60);
    if (manual) {
      on = false;
      load.end();
      window.ready = true;
      return;
    }
    const frame2 = (t) => {
      if (dead) return;
      requestAnimationFrame(frame2);
      if (gl.isContextLost()) return;
      const dt = last ? (t - last) / 1e3 : 1 / 60;
      last = t;
      if (document.hidden) return;
      if (on && load.p > 0.94) {
        on = false;
        load.end();
        window.ready = true;
      } else if (on) load.frame(t, 1);
      if (!on && q.tick(dt, E.up.length > 0)) {
        E.r.tier = TIERS[q.k];
        mem(localStorage, "cloud-station-tier", q.k);
      }
      acc += dt;
      E.pump(acc < 3 ? 5 : 3);
      step(Math.min(dt, 0.05));
    };
    requestAnimationFrame(frame2);
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      dead = true;
      const n = +(mem(sessionStorage, "cloud-station-lost") || 0) + 1;
      mem(sessionStorage, "cloud-station-lost", n);
      if (n > 3) return fail(new Error("context-lost"));
      if (document.hidden) document.addEventListener("visibilitychange", reload, { once: true });
      else setTimeout(reload, 300);
    });
    document.addEventListener("visibilitychange", () => {
      last = 0;
      if (audio.ctx) document.hidden ? audio.ctx.suspend() : audio.ctx.resume();
    });
  }
  start().catch(fail);
})();
