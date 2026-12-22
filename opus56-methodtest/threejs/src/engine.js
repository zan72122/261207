import * as THREE from 'three';
import { COMMON, LIGHT, OUT, VERT, NOISE } from './glsl.js';
const G = 0.6180339887498949;
const fsv = 'precision highp float;out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Engine {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; // opaque
    this.iceLayers = [new THREE.Scene(), new THREE.Scene()]; this.water = new THREE.Scene(); this.pre = new THREE.Scene();
    this.hero = { c: new THREE.Vector3(.35, 1.15, 0), r: 2.35 }; this.hall = { c: new THREE.Vector3(0, 2.6, -1.5), r: 9 };
    this.U = {
      uFrame: { value: 0 }, uRes: { value: new THREE.Vector2() }, uCam: { value: new THREE.Vector3() }, uVP: { value: new THREE.Matrix4() }, uV: { value: new THREE.Matrix4() },
      uKeyDir: { value: new THREE.Vector3(0, 1, 0) }, uKeyCol: { value: new THREE.Vector3() }, uKeyM: { value: new THREE.Matrix4() }, uKeyBM: { value: new THREE.Matrix4() }, uKeyMap: { value: null }, uContact: { value: null }, uContactM: { value: new THREE.Matrix4() }, uKeyBMap: { value: null },
      uEnvDir: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uEnvCol: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uEnvM: { value: [new THREE.Matrix4(), new THREE.Matrix4()] }, uEnvMap0: { value: null }, uEnvMap1: { value: null },
      uKeyRange: { value: 1 }, uKeyBRange: { value: 1 }, uEnvRange: { value: 1 }, uPmrem: { value: null }, uEnvUp: { value: new THREE.Vector3() }, uEnvCube: { value: null },
      uScene: { value: null }, uRefl: { value: null }, uReflVP: { value: new THREE.Matrix4() }, uNoShadow: { value: 0 },
    };
    this.probe = { value: new THREE.Vector3(.2, 1.35, .2) };
    this.key = { dir: new THREE.Vector3(.72, .62, .42).normalize(), col: new THREE.Vector3(3, 2.6, 2.1), ang: .035 };
    this.dof = { aperture: 0, focus: 4 }; this.exposure = 1; this.bloom = .045; this.N = 0;
    const mkD = (s) => { const t = new THREE.WebGLRenderTarget(s, s, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: false }); t.depthTexture = new THREE.DepthTexture(s, s, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t; };
    this.sm = { key: mkD(4096), keyB: mkD(2048), env0: mkD(2048), env1: mkD(2048) };
    this.U.uKeyMap.value = this.sm.key.depthTexture; this.U.uKeyBMap.value = this.sm.keyB.depthTexture; this.U.uEnvMap0.value = this.sm.env0.depthTexture; this.U.uEnvMap1.value = this.sm.env1.depthTexture;
    this.lcam = new THREE.OrthographicCamera(); this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.fs.frustumCulled = false; this.fsS = new THREE.Scene(); this.fsS.add(this.fs); this.fsC = new THREE.Camera();
    this.shadowDefault = this.mat({ vert: 'void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}', frag: 'uniform float uAlpha;out vec4 o;void main(){if(uAlpha<1.){seedRand();if(rnd()>uAlpha)discard;}o=vec4(1.);}', u: { uAlpha: { value: 1 } }, side: THREE.DoubleSide, raw: true });
    this.initFS(); this.envSamples = [];
  }
  shadowMat(alpha) { const m = this.mat({ vert: 'void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}', frag: 'uniform float uAlpha;out vec4 o;void main(){if(uAlpha<1.){seedRand();if(rnd()>uAlpha)discard;}o=vec4(1.);}', u: { uAlpha: { value: alpha } }, side: THREE.DoubleSide, raw: true }); return m; }
  mat({ vert = VERT, frag, u = {}, defs = {}, side = THREE.FrontSide, raw = false, light = false, out = false, blending = THREE.NoBlending, depthWrite = true, depthTest = true, pre = '' }) {
    return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: COMMON + (light ? LIGHT : '') + (out ? OUT : '') + pre + frag, uniforms: { ...this.U, ...u }, defines: defs, side, blending, depthWrite, depthTest, toneMapped: false });
  }
  // 不透明マテリアル(MRT)
  opaque(o) { return this.mat({ light: true, out: true, ...o }); }
  resize(w, h) {
    this.w = w; this.h = h; this.r.setSize(w, h, false); this.r.setPixelRatio(1); this.U.uRes.value.set(w, h);
    for (const t of ['g', 'a', 'b', 'acc', 'refl', 'tmp']) this[t]?.dispose();
    const o = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
    this.g = new THREE.WebGLRenderTarget(w, h, { ...o, count: 3, depthBuffer: true }); this.g.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.a = new THREE.WebGLRenderTarget(w, h, { ...o, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); this.b = new THREE.WebGLRenderTarget(w, h, { ...o, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.acc = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.FloatType });
    this.refl = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { ...o, count: 3, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.reset();
  }
  reset() { this.N = 0; this.needClear = true; }
  initFS() {
    const M = (frag, u = {}, x = {}) => this.mat({ vert: fsv, frag: 'in vec2 vUv;\n' + frag, u, depthTest: false, depthWrite: false, ...x });
    // Burley 正規化拡散(画面空間・確率サンプル)
    this.mSss = M(`uniform sampler2D tC,tS,tA;uniform float uProj;out vec4 o;
    vec3 prof(float r,vec3 d){return (exp(-r/d)+exp(-r/(3.*d)))/(8.*PI*d*max(r,1e-6));}
    void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(tC,q,0);vec4 s=texelFetch(tS,q,0);if(s.a<=0.){o=c;return;}
     vec3 alb=texelFetch(tA,q,0).rgb;vec3 d=vec3(1.75,.72,.40)*1e-3*s.a;float px=uProj*uRes.y*.5/c.a;float dm=d.r;
     if(d.r*3.*px<.6){o=vec4(c.rgb+s.rgb*alb,c.a);return;}
     seedRand();vec3 sum=vec3(0.),ws=vec3(0.);
     for(int i=0;i<14;i++){float u=(float(i)+rnd())/14.;float ph=6.2831853*rnd();float r;float dd=rnd()<.5?d.r:d.g*1.2; // 2種の幅を混ぜて重点サンプル
      r=-dd*(rnd()<.5?1.:3.)*log(max(1e-4,1.-u*.997));
      vec3 dA=vec3(d.r,d.g*1.2,0.);vec2 pd=(exp(-r/dA.xy)/dA.xy+exp(-r/(3.*dA.xy))/(3.*dA.xy))*.5;float pdf=(pd.x+pd.y)*.5/(6.2831853*max(r,1e-6));
      ivec2 t=q+ivec2(floor(vec2(cos(ph),sin(ph))*r*px+vec2(rnd(),rnd())));vec4 ts=texelFetch(tS,t,0);if(ts.a<=0.)continue;float dz=texelFetch(tC,t,0).a-c.a;float rr=sqrt(r*r+dz*dz);
      vec3 w=prof(rr,d)/pdf;sum+=ts.rgb*w;ws+=w;}
     vec3 irr=ws.r>0.?sum/max(ws,vec3(1e-5)):s.rgb;irr=mix(s.rgb,irr,step(1e-4,ws));o=vec4(c.rgb+irr*alb,c.a);}`, { tC: { value: null }, tS: { value: null }, tA: { value: null }, uProj: { value: 1 } });
    // 冷えた霧に落ちる光芒: 視線上の1点を選びキー光の可視性を見る(蓄積で滑らかに)
    this.mFog = M(`uniform sampler2D tC;uniform vec3 uCF,uCR,uCU;out vec4 o;float shD(sampler2D m,mat4 M,vec3 P){vec4 c=M*vec4(P,1.);vec3 q=c.xyz*.5+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return 0.;return textureLod(m,q.xy,0.).r<q.z-.0008?0.:1.;}
    void main(){vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);seedRand();gSeed^=7919u;vec2 n=vUv*2.-1.;vec3 d=uCF+uCR*n.x+uCU*n.y;float zs=c.a>0.?min(c.a,13.):13.;float zn=max(.0,min(uCam.z+.55,zs));float L=zs-zn;if(L<=.01){o=vec4(0.);return;}float t=zn+L*rnd();vec3 P=uCam+d*t;
     float dn=(.35+1.3*smoothstep(.35,.75,fbm(P*vec3(1.1,1.6,1.1)+3.,3)))*exp(-max(P.y-.2,0.)*.16);float v=shD(uKeyBMap,uKeyBM,P)*shD(uKeyMap,uKeyM,P)+(0.);vec4 qq=uKeyM*vec4(P,1.);if(any(greaterThan(abs(qq.xyz),vec3(1.))))v=shD(uKeyBMap,uKeyBM,P);float cs=dot(normalize(d),uKeyDir);float ph=mix(.08,.08*(1.-.36)/pow(1.36-1.2*cs,1.5),.6);o=vec4(uKeyCol*v*ph*dn*L*uFog,0.);}`.replace('uniform sampler2D tC;', 'uniform sampler2D tC;uniform float uFog;'), { tC: { value: null }, uFog: { value: .038 }, uCF: { value: new THREE.Vector3() }, uCR: { value: new THREE.Vector3() }, uCU: { value: new THREE.Vector3() } }, { blending: THREE.CustomBlending });
    Object.assign(this.mFog, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mCopy = M('uniform sampler2D tC;out vec4 o;void main(){o=texelFetch(tC,ivec2(gl_FragCoord.xy),0);}', { tC: { value: null } });
    this.mAcc = M('uniform sampler2D tC;out vec4 o;void main(){vec3 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);o=vec4(min(c,vec3(24.)),1.);}', { tC: { value: null } }, { blending: THREE.CustomBlending });
    Object.assign(this.mAcc, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
    this.mDown = M('uniform sampler2D tC;uniform vec2 uT;uniform float uFirst;out vec4 o;void main(){vec4 s=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=float((2-abs(x))*(2-abs(y)));vec4 c=textureLod(tC,vUv+vec2(x,y)*uT,0.);if(uFirst>0.){c/=c.a;float l=dot(c.rgb,vec3(.33));w/=1.+l*.5;}s+=vec4(c.rgb,1.)*w;}o=s/s.a;}', { tC: { value: null }, uT: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.mUp = M('uniform sampler2D tC;uniform vec2 uT;uniform float uW;out vec4 o;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=textureLod(tC,vUv+vec2(x,y)*uT,0.).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(s/16.*uW,0.);}', { tC: { value: null }, uT: { value: new THREE.Vector2() }, uW: { value: 1 } }, { blending: THREE.CustomBlending });
    Object.assign(this.mUp, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mOut = M(`uniform sampler2D tC,tB;uniform float uExp,uBloom;out vec4 o;
    ${THREE.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;', '#define toneMappingExposure 1.0').replace(/#ifndef saturate[\s\S]*?#endif/, '#define saturate(a) clamp(a,0.,1.)')}
    vec3 toLab(vec3 c){vec3 l=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));l=pow(max(l,0.),vec3(1./3.));return vec3(dot(l,vec3(.2104542553,.793617785,-.0040720468)),dot(l,vec3(1.9779984951,-2.428592205,.4505937099)),dot(l,vec3(.0259040371,.7827717662,-.808675766)));}
    vec3 fromLab(vec3 c){vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.291485548*c.z);l=l*l*l;return vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.707614701)));}
    void main(){vec4 a=texelFetch(tC,ivec2(gl_FragCoord.xy),0);vec3 c=a.rgb/max(a.a,1.);c=mix(c,textureLod(tB,vUv,0.).rgb,uBloom);
     {vec2 q=(vUv-.5)*vec2(uRes.x/uRes.y,1.);c*=mix(1.,.72,smoothstep(.35,1.15,length(q)));}c=ACESFilmicToneMapping(c*uExp);
     // OKLab 仕上げ: 純白・純黒・無彩色を避ける(明部は暖かい象牙/淡水色、暗部は青紫へ)
     vec3 L=toLab(c);{const float pv=.72;L.x=L.x<pv?pv*pow(max(L.x,0.)/pv,1.42):1.-(1.-pv)*pow(max(1.-L.x,0.)/(1.-pv),1.18);L.yz*=1.10;}L.x=.070+L.x*(.972-.070);
     float hi=smoothstep(.86,.97,L.x),lo=1.-smoothstep(.12,.42,L.x);
     vec2 warm=vec2(-.002,.013),cool=vec2(-.012,-.018),viol=vec2(.012,-.035);
     L.yz+=lo*viol*.8;float ch=length(L.yz);vec2 t=mix(cool,warm,hi*step(0.,L.z+.004));float need=.011;if(ch<need)L.yz+=normalize(t+L.yz*.5)*(need-ch);
     c=clamp(fromLab(L),0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
     seedRand();c+=(rnd()-.5)/255.;o=vec4(c,1.);}`, { tC: { value: null }, tB: { value: null }, uExp: { value: 1 }, uBloom: { value: .06 } });
  }
  pass(m, target, uni = {}, clear = false) { for (const k in uni) m.uniforms[k].value = uni[k]; this.fs.material = m; this.r.setRenderTarget(target); if (clear) this.r.clear(true, true, true); this.r.render(this.fsS, this.fsC); }
  // 環境: envScene(発光シェーダのみの空間)を立方体に撮り PMREM 化、さらに多光源サンプル表を作る
  captureEnv(envScene, pos, near = .05) {
    const r = this.r; const cr = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const cc = new THREE.CubeCamera(near, 60, cr); cc.position.copy(pos); this.probe.value.copy(pos); r.autoClear = true; cc.update(r, envScene);
    this.envCube = cr; this.U.uEnvCube.value = cr.texture; const kp = envScene.userData.keyPatch; let crN = cr; if (kp) { kp.visible = false; crN = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const c3 = new THREE.CubeCamera(near, 60, crN); c3.position.copy(pos); c3.update(r, envScene); }
    const pm = new THREE.PMREMGenerator(r); const e = pm.fromCubemap(crN.texture); this.U.uPmrem.value = e.texture; this.pm = e;
    // CPU 側: 各テクセルを方向光の候補に
    const S = 32, cr2 = new THREE.WebGLCubeRenderTarget(S * 2, { type: THREE.FloatType }); const c2 = new THREE.CubeCamera(near, 60, cr2); c2.position.copy(pos); c2.update(r, envScene); r.autoClear = false;
    const buf = new Float32Array(S * S * 16); const T = [];
    // 方向は同じカメラで「方向を色で描いた球」を撮って実測する(立方体面の向きの規約に依存しない)
    const crD = new THREE.WebGLCubeRenderTarget(S * 2, { type: THREE.FloatType }); const cD = new THREE.CubeCamera(near, 60, crD); cD.position.copy(pos); const ds = new THREE.Scene(); ds.add(new THREE.Mesh(new THREE.SphereGeometry(10, 8, 6), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.BackSide, vertexShader: 'out vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'in vec3 d;out vec4 o;void main(){o=vec4(normalize(d),1.);}' }))); ds.children[0].position.copy(pos); cD.update(r, ds); r.autoClear = false; const bD = new Float32Array(S * S * 16);
    for (let f = 0; f < 6; f++) {
      r.readRenderTargetPixels(cr2, 0, 0, S * 2, S * 2, buf, f); r.readRenderTargetPixels(crD, 0, 0, S * 2, S * 2, bD, f);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        let R = 0, Gc = 0, B = 0; const d = new THREE.Vector3(); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const k = ((y * 2 + j) * S * 2 + x * 2 + i) * 4; R += buf[k] / 4; Gc += buf[k + 1] / 4; B += buf[k + 2] / 4; d.x += bD[k]; d.y += bD[k + 1]; d.z += bD[k + 2]; }
        const u = (x + .5) / S * 2 - 1, v = (y + .5) / S * 2 - 1; const l = Math.sqrt(u * u + v * v + 1); const w = 4 / (S * S) / (l * l * l); d.normalize();
        T.push({ d, c: [R * w, Gc * w, B * w], l: (R * .3 + Gc * .45 + B * .25) * w });
      }
    }
    this.envT = T; let s = 0; this.cdf = T.map(t => s += t.l); this.envTot = s; cr2.dispose(); crD.dispose();
  }
  envSample(i, u) { const x = u * this.envTot; let a = 0, b = this.cdf.length - 1; while (a < b) { const m = (a + b) >> 1; if (this.cdf[m] < x) a = m + 1; else b = m; } const t = this.envT[a]; const p = t.l / this.envTot; const j = 1.4 / 32; this.U.uEnvDir.value[i].copy(t.d).add(new THREE.Vector3((Math.random() - .5) * j, (Math.random() - .5) * j, (Math.random() - .5) * j)).normalize(); this.U.uEnvCol.value[i].set(t.c[0] / p, t.c[1] / p, t.c[2] / p); }
  shadowPass(rt, dir, sph, M, rangeU, jit, group) {
    const c = this.lcam, R = sph.r, D = R * 1.6 + (group === 'hall' ? 4 : 1.5); c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 0; c.far = D * 2; const tx = 2 * R / rt.width; c.position.copy(sph.c).addScaledVector(dir, D); c.up.set(Math.abs(dir.y) > .9 ? 1 : 0, Math.abs(dir.y) > .9 ? 0 : 1, 0); c.lookAt(sph.c); c.updateMatrixWorld(); const q = c.quaternion; c.position.add(new THREE.Vector3((jit[0] - .5) * tx, (jit[1] - .5) * tx, 0).applyQuaternion(q)); c.updateMatrixWorld(); c.updateProjectionMatrix();
    M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); rangeU.value = D * 2;
    this.r.setRenderTarget(rt); this.r.clear(false, true, false); this.r.render(this.shScene[group], c);
  }
  // 接触影: 床下から真上を見て、床すぐ上(15cm)にある物の足跡を撮る。ミップで距離減衰を作る
  buildContact() {
    const rt = this.contact = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); const c = new THREE.OrthographicCamera(-4.4, 4.4, 4.4, -4.4, 0, .68); c.position.set(.35, -.45, -.6); c.up.set(0, 0, 1); c.lookAt(.35, 1, -.6); c.updateMatrixWorld(); c.updateProjectionMatrix(); const S = new THREE.Scene(), S2 = new THREE.Scene(); const seen = new Set();
    const add = (o) => { if (!(o.isMesh || o.isInstancedMesh) || !o.visible || !o.userData.shadow || !o.userData.shadow.length || seen.has(o)) return; seen.add(o); const g = o.userData.shadowGeo || o.geometry; const u = o.userData.shadowMat; const mat = u && !u.uniforms.uAlpha ? u : this.shadowDefault; let m; if (o.isInstancedMesh) { m = new THREE.InstancedMesh(g, mat, o.count); m.instanceMatrix = o.instanceMatrix; } else m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.frustumCulled = false; (o.userData.footFull ? S2 : S).add(m); };
    for (const s of [this.scene, ...this.iceLayers, this.water]) s.traverse(add); const r = this.r; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.render(S, c); c.far = 1.45; c.updateProjectionMatrix(); r.render(S2, c); r.setRenderTarget(null); this.U.uContact.value = rt.texture; this.U.uContactM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  // 影シーン: 各メッシュの影用複製(同じ geometry)
  buildShadowScenes() {
    this.shScene = { hero: new THREE.Scene(), env: new THREE.Scene(), hall: new THREE.Scene() };
    const add = (o) => { if (!(o.isMesh || o.isInstancedMesh)) return; const s = o.userData.shadow; if (!s) return; const g = o.userData.shadowGeo || o.geometry; let m; const mat = o.userData.shadowMat || this.shadowDefault; for (const k of Object.keys(this.shScene)) { if (!s.includes(k)) continue; if (o.isInstancedMesh) { m = new THREE.InstancedMesh(g, mat, o.count); m.instanceMatrix = o.instanceMatrix; } else m = new THREE.Mesh(g, mat); o.updateWorldMatrix(true, false); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.frustumCulled = false; this.shScene[k].add(m); } };
    for (const s of [this.scene, ...this.iceLayers, this.water]) s.traverse(add);
    for (const s of [this.scene, ...this.iceLayers, this.water]) s.updateMatrixWorld(true);
    this.buildContact();
    this.scene.traverse(o => { if (!o.userData.preMat) return; const m = new THREE.Mesh(o.geometry, o.userData.preMat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); this.pre.add(m); });
  }
  setCamera(cam) { this.cam = cam; cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); this.base = { p: cam.position.clone(), q: cam.quaternion.clone(), P: cam.projectionMatrix.clone() }; this.reset(); }
  frame() {
    const r = this.r, i = this.N, U = this.U; const rn = (k) => ((i + 1) * k + .5) % 1;
    const K3 = i % 3 === 0, K6 = i % 6 === 0; const seq = [rn(.7548776662466927), rn(.5698402909980532), rn(.8191725133961645), rn(.6710436067037893), rn(.5497004779019703), rn(.8566748838545029), rn(.7338918566271260), rn(.6287067210378087)];
    if (this.heroRU) this.heroRU.value = this.hero.r; U.uFrame.value = i; const cam = this.cam;
    // 画素ジッタ + レンズ
    const gx = Math.sqrt(-2 * Math.log(1 - seq[0] * .985)) * .42, gp = seq[1] * 6.2831853; const jx = gx * Math.cos(gp), jy = gx * Math.sin(gp);
    const P = this.base.P.clone(); P.elements[8] += 2 * jx / this.w; P.elements[9] += 2 * jy / this.h; const lr = Math.sqrt(seq[2]) * this.dof.aperture, lp = seq[3] * 6.2831853; const dx = lr * Math.cos(lp), dy = lr * Math.sin(lp);
    P.elements[8] -= P.elements[0] * dx / this.dof.focus; P.elements[9] -= P.elements[5] * dy / this.dof.focus;
    cam.position.copy(this.base.p).add(new THREE.Vector3(dx, dy, 0).applyQuaternion(this.base.q)); cam.updateMatrixWorld(true); cam.projectionMatrix.copy(P); cam.projectionMatrixInverse.copy(P).invert();
    U.uCam.value.copy(cam.position); U.uV.value.copy(cam.matrixWorldInverse); U.uVP.value.multiplyMatrices(P, cam.matrixWorldInverse);
    // 光源サンプル
    const kd = this.key.dir, b1 = new THREE.Vector3(0, 1, 0).cross(kd).normalize(), b2 = kd.clone().cross(b1); const kr = Math.sqrt(seq[4]) * this.key.ang, kp = seq[5] * 6.2831853; if (K3) U.uKeyDir.value.copy(kd).addScaledVector(b1, kr * Math.cos(kp)).addScaledVector(b2, kr * Math.sin(kp)).normalize(); U.uKeyCol.value.copy(this.key.col);
    const ie = i >> 1; const e0 = i % 2 === 0, e1 = i === 0 || i % 2 === 1; if (e0) { this.envSample(0, (ie * G + .17) % 1 * .5); U.uEnvCol.value[0].multiplyScalar(.5); } if (e1) { this.envSample(1, .5 + (ie * G + .61) % 1 * .5); U.uEnvCol.value[1].multiplyScalar(.5); }
    const jt = [Math.random(), Math.random()];
    if (K3) this.shadowPass(this.sm.key, U.uKeyDir.value, this.hero, U.uKeyM.value, U.uKeyRange, jt, 'hero'); if (K6) this.shadowPass(this.sm.keyB, U.uKeyDir.value, this.hall, U.uKeyBM.value, U.uKeyBRange, jt, 'hall');
    if (e0) this.shadowPass(this.sm.env0, U.uEnvDir.value[0], this.hero, U.uEnvM.value[0], U.uEnvRange, jt, 'env'); if (e1) this.shadowPass(this.sm.env1, U.uEnvDir.value[1], this.hero, U.uEnvM.value[1], U.uEnvRange, jt, 'env');
    // 平面反射(水面・濡れ床)
    if (this.water.children.length && !this.noRefl && K3) { const rc = this.rc = this.rc || new THREE.PerspectiveCamera(); const S = new THREE.Matrix4().makeScale(1, -1, 1); const y0 = this.waterY || 0; S.setPosition(0, 2 * y0, 0); const V = cam.matrixWorldInverse.clone().multiply(S); rc.matrixAutoUpdate = false; rc.matrixWorldAutoUpdate = false; rc.matrixWorldInverse.copy(V); rc.matrixWorld.copy(V).invert(); const PF = new THREE.Matrix4().makeScale(-1, 1, 1).multiply(P); rc.projectionMatrix.copy(PF); rc.projectionMatrixInverse.copy(PF).invert(); U.uReflVP.value.multiplyMatrices(PF, V); U.uV.value.copy(V); const oc = U.uCam.value.clone(); U.uCam.value.set(oc.x, 2 * y0 - oc.y, oc.z); r.setRenderTarget(this.refl); r.clear(); this.noRefl_(true); r.render(this.scene, rc); this.noRefl_(false); U.uCam.value.copy(oc); U.uV.value.copy(cam.matrixWorldInverse); U.uRefl.value = this.refl.textures[0]; }
    // 不透明 → SSS → 氷 → 水 → 蓄積
    r.setRenderTarget(this.g); r.clear(true, true, true); if (this.pre.children.length) r.render(this.pre, cam); r.render(this.scene, cam);
    this.pass(this.mSss, this.b, { tC: this.g.textures[0], tS: this.g.textures[1], tA: this.g.textures[2], uProj: P.elements[5] });
    let cur = this.b; const gl = r.getContext();
    if (!this.noIce) for (const L of [...this.iceLayers, this.water]) { if (!L.children.length) continue; if (cur === this.b) { this.pass(this.mCopy, this.a, { tC: this.b.texture }); }
      else this.pass(this.mCopy, this.b, { tC: this.a.texture }); U.uScene.value = this.b.texture; r.setRenderTarget(this.a); r.clearDepth(); r.render(L, cam); cur = this.a; }
    this.lastFrameTex = cur.texture; if (this.needClear) { r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(true, false, false); this.needClear = false; }
    this.pass(this.mAcc, this.acc, { tC: cur.texture }); { const e = cam.matrixWorld.elements, u = this.mFog.uniforms, ty = 1 / P.elements[5], tx = 1 / P.elements[0]; u.uCF.value.set(-e[8], -e[9], -e[10]); u.uCR.value.set(e[0], e[1], e[2]).multiplyScalar(tx); u.uCU.value.set(e[4], e[5], e[6]).multiplyScalar(ty); this.pass(this.mFog, this.acc, { tC: cur.texture }); } this.N++;
    cam.position.copy(this.base.p); cam.projectionMatrix.copy(this.base.P);
  }
  noRefl_(on) { this.scene.traverse(o => { if (o.userData.noRefl) o.visible = !on; if (o.userData.reflOnly) o.visible = on; }); }
  present() {
    if (!this.mips) this.mips = []; const n = 6; let w = this.w, h = this.h; let src = this.acc.texture;
    if (this._mw !== w || this._mh !== h) { this.mips.forEach(m => m.dispose()); this.mips = []; let a = w, b = h; for (let i = 0; i < n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })); } this._mw = w; this._mh = h; }
    for (let i = 0; i < n; i++) { this.pass(this.mDown, this.mips[i], { tC: src, uT: new THREE.Vector2(1 / w, 1 / h), uFirst: i ? 0 : 1 }); src = this.mips[i].texture; w = this.mips[i].width; h = this.mips[i].height; }
    for (let i = n - 1; i > 0; i--) this.pass(this.mUp, this.mips[i - 1], { tC: this.mips[i].texture, uT: new THREE.Vector2(1 / this.mips[i].width, 1 / this.mips[i].height), uW: 1 });
    this.pass(this.mOut, null, { tC: this.acc.texture, tB: this.mips[0].texture, uExp: this.exposure, uBloom: this.bloom });
  }
}
