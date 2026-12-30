// 描画の段取り：影（静/動）→ 色ガラスの影 → 本体（HDR, MSAA4, α=距離）→ 光の筋 → にじみ → 仕上げ
import * as THREE from 'three';
import { U, COMMON } from './shading.js';

export const L_STATIC = 1, L_DYN = 2, L_GLASS = 3, L_NOENV = 4;
const HF = THREE.HalfFloatType;

const QUAD_VS = 'in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const fsq = (frag, uniforms, head = '') => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;' + QUAD_VS, fragmentShader: (head || 'precision highp float; precision highp sampler2D;') + 'in vec2 vUv; out vec4 o;' + frag, uniforms, depthTest: false, depthWrite: false });

export class Renderer {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1);
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true;
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.08, 900); this.cam.layers.enableAll();
    this.statics = []; this.dynamics = []; this.glass = [];
    this.level = 0; this.scale = 1.3; this.maxScale = 1.5; this.minScale = .9; this.auto = true; this.exposure = 1; this.snap = 3;
    const sm = (n) => { const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, colorSpace: THREE.NoColorSpace, generateMipmaps: false }); t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
    this.shS = sm(3072); this.shD = sm(1024); U.uShS.value = this.shS.depthTexture; U.uShD.value = this.shD.depthTexture;
    this.tint = new THREE.WebGLRenderTarget(1024, 1024, { type: HF, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); U.uTint.value = this.tint.texture;
    this.camS = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.camS.layers.set(L_STATIC); this.camD = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.camD.layers.set(L_DYN); this.camG = this.camS.clone(); this.camG.layers.set(L_GLASS);
    const cube = (n) => new THREE.WebGLCubeRenderTarget(n, { type: HF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.envA = cube(128); this.envB = cube(128); this.dummyCube = cube(2); U.uEnvIn.value = this.dummyCube.texture; U.uEnvOut.value = this.dummyCube.texture;
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))); this.quad.frustumCulled = false; this.qcam = new THREE.Camera();
    this.shadowDirty = true; this.envDirty = true; this.focus = new THREE.Vector3(); this.shadowR = 7;
    this._mats();
  }

  _mats() {
    const T = () => ({ value: null });
    this.mDown = fsq('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 u){ vec3 c = min(texture(t, u).rgb, vec3(24.)); return first > 0. ? c / (1. + max(c.r, max(c.g, c.b)) * .25) : c; } void main(){ vec3 c = s(vUv) * 4.; c += s(vUv + px * vec2(-1., -1.)) + s(vUv + px * vec2(1., -1.)) + s(vUv + px * vec2(-1., 1.)) + s(vUv + px * vec2(1., 1.)); o = vec4(c / 8., 1.); }', { t: T(), px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.mUp = fsq('uniform sampler2D t, b; uniform vec2 px; uniform float k; void main(){ vec3 c = vec3(0.); c += texture(t, vUv + px * vec2(-1., 0.)).rgb * 2. + texture(t, vUv + px * vec2(1., 0.)).rgb * 2. + texture(t, vUv + px * vec2(0., -1.)).rgb * 2. + texture(t, vUv + px * vec2(0., 1.)).rgb * 2.; c += texture(t, vUv + px * vec2(-1., -1.)).rgb + texture(t, vUv + px).rgb + texture(t, vUv + px * vec2(-1., 1.)).rgb + texture(t, vUv + px * vec2(1., -1.)).rgb; o = vec4(mix(texture(b, vUv).rgb, c / 12., k), 1.); }', { t: T(), b: T(), px: { value: new THREE.Vector2() }, k: { value: .62 } });
    this.mAdapt = fsq('uniform sampler2D t, prev; uniform float k; void main(){ float l = 0.; for (int i = 0; i < 6; i++) for (int j = 0; j < 4; j++) { vec2 u = (vec2(i, j) + .5) / vec2(6., 4.); float w = 1.; vec3 c = texture(t, u).rgb; l += log(max(dot(c, vec3(.25, .65, .10)), .004)); } l = exp(l / 24.); float p = texture(prev, vec2(.5)).r; o = vec4(mix(p, l, k), 0., 0., 1.); }', { t: T(), prev: T(), k: { value: 1 } });
    this.mRays = fsq(/* glsl */`
uniform sampler2D tCol; uniform mat4 uIP, uIV; uniform float uJit, uDust;
void main(){ vec4 h = uIP * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize((uIV * vec4(h.xyz / h.w, 0.)).xyz); float far = textureLod(tCol, vUv, 0.).a; if (far <= 0.) far = 60.; float lim = min(far, 26.);
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + uJit); const float N = 18.; float st = lim / N; vec3 s = vec3(0.); vec3 c = uCam + d * st * n;
  for (float i = 0.; i < N; i++) { float r = length(c.xz); float ins = smoothstep(9.9, 9.0, r) * smoothstep(15.2, 14., c.y); float den = mix(.0010, .024, ins) * uDust * mix(.18, 1., smoothstep(.8, 6.0, (i + n) * st)); /* 目の前の筋は薄く */ vec3 q = (uShSM * vec4(c, 1.)).xyz; float v = texture(uShS, vec3(q.xy, q.z - .0005)); if (v > 0.) { vec4 g = texture(uTint, q.xy); vec3 t = q.z > g.a + .0002 ? g.rgb * 2. : vec3(1.); s += t * v * den; } c += d * st; }
  float cs = dot(d, uSunDir); float ph = .55 + .9 * pow(max(cs * .5 + .5, 0.), 4.); o = vec4(s * st * uSunCol * ph, far); }`, { ...U, tCol: T(), uIP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uJit: { value: 0 }, uDust: { value: 1 } }, COMMON + 'precision highp sampler2D; uniform sampler2DShadow uShS; uniform sampler2D uTint; uniform mat4 uShSM;');
    this.mBlur = fsq('uniform sampler2D t; uniform vec2 px; void main(){ vec4 c = texture(t, vUv); vec3 s = c.rgb * .3; float w = .3; for (int i = -2; i <= 2; i++) { if (i == 0) continue; vec4 q = texture(t, vUv + px * float(i) * 1.5); float k = .2 * exp(-abs(q.a - c.a) / (.5 + c.a * .1)) / (.6 + .4 * abs(float(i))); s += q.rgb * k; w += k; } o = vec4(s / w, c.a); }', { t: T(), px: { value: new THREE.Vector2() } });
    this.mFinal = fsq(/* glsl */`
uniform sampler2D tCol, tBloom, tAdapt, tRays; uniform float uExp, uFade, uBloomK, uTime, uAd; uniform vec3 uGrade; uniform vec2 uPx;
vec3 aces(vec3 c){ const mat3 a = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), b = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c = a * c; vec3 n = c * (c + .0245786) - .000090537, d = c * (.983729 * c + .4329510) + .238081; return clamp(b * (n / d), 0., 1.); }
vec3 tone(vec3 c){ float l = max(c.r, max(c.g, c.b)); vec3 a = aces(c * 1.35); float m = 1.35 * l; float n = (m * (m + .0245786) - .000090537) / (m * (.983729 * m + .4329510) + .238081); vec3 h = l > 0. ? c / l * n * .96 : vec3(0.); h = mix(h, vec3(n), smoothstep(.75, 1.05, n) * .55); return mix(a, h, .55); }
void main(){ vec3 c = texture(tCol, vUv).rgb; c += texture(tRays, vUv).rgb; vec3 b = texture(tBloom, vUv).rgb; c = mix(c, b, uBloomK); float ad = texture(tAdapt, vec2(.5)).r; c *= uExp * pow(.16 / max(ad, .012), uAd);
  c = tone(c); vec2 q = vUv - .5; c *= 1. - dot(q, q) * .32; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.06); c = c + (uGrade * .5) * (1. - l) * (1. - l) * .08; c = max(c - vec3(.010, .011, .008), 0.) * 1.012;
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .30); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); c += (n - .5) / 255.; c = mix(vec3(.98, .955, .90), c, uFade); o = vec4(c, 1.); }`,
      { tCol: T(), tBloom: T(), tAdapt: T(), tRays: T(), uExp: { value: 1 }, uFade: { value: 1 }, uBloomK: { value: .075 }, uTime: U.uTime, uGrade: { value: new THREE.Vector3(.4, .3, .9) }, uPx: { value: new THREE.Vector2() }, uAd: { value: .60 } });
  }

  size(w, h, dpr) { this.css = [w, h]; this.dpr = dpr; this.maxScale = Math.min(dpr, 1.6); this.scale = Math.min(this.scale, this.maxScale); this.r.setSize(Math.round(w * this.maxScale), Math.round(h * this.maxScale), false); this.r.domElement.style.width = w + 'px'; this.r.domElement.style.height = h + 'px'; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this._targets(); }
  _targets() {
    const w = Math.round(this.css[0] * this.scale), h = Math.round(this.css[1] * this.scale); const sm = this.level > 0 ? 2 : 4; if (this.main && this.main.width === w && this.main.height === h && this.main.samples === sm) return;
    for (const t of [this.main, this.rays, this.rays2, ...(this.blooms || []), ...(this.ups || [])]) t && t.dispose();
    const rt = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { type: HF, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    this.main = rt(w, h, { depthBuffer: true, samples: sm }); this.blooms = []; this.ups = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a >>= 1; b >>= 1; this.blooms.push(rt(a, b)); if (i < 5) this.ups.push(rt(a, b)); }
    this.rays = rt(w >> 2, h >> 2); this.rays2 = rt(w >> 2, h >> 2);
    if (!this.ad) this.ad = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: HF, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.quad, this.qcam); }

  _fit(cam, c, half, near, far, mat, snap) {
    const d = U.uSunDir.value; const up = Math.abs(d.y) > .98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    cam.position.copy(c).addScaledVector(d, far * .5); cam.up.copy(up); cam.lookAt(c); cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.near = near; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    if (snap) { const t = 2 * half / snap; const p = c.clone().applyMatrix4(cam.matrixWorldInverse); const o = new THREE.Vector3(Math.round(p.x / t) * t - p.x, Math.round(p.y / t) * t - p.y, 0); void o; }
    mat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  }
  _depth(list, cam, target) { const keep = []; for (const m of list) { keep.push(m.material); m.material = m.userData.depth; } this.r.setRenderTarget(target); this.r.clear(true, true, false); this.r.render(this.scene, cam); list.forEach((m, i) => { m.material = keep[i]; }); }

  render(dt) {
    const r = this.r, cam = this.cam; r.info.reset(); cam.updateMatrixWorld(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    this.scene.updateMatrixWorld();
    const auto = this.scene.matrixWorldAutoUpdate; this.scene.matrixWorldAutoUpdate = false;
    if (this.shadowDirty) { this.shadowDirty = false; this._fit(this.camS, this.worldC ?? new THREE.Vector3(0, 0, 0), this.worldR ?? 40, 0, 140, U.uShSM.value); this._depth(this.statics, this.camS, this.shS); this.camG.copy(this.camS, false); this.camG.layers.set(L_GLASS); this._depth2(); }
    if (U.uSunCol.value.lengthSq() > 1e-4) { this._fit(this.camD, this.focus, this.shadowR, 0, 60, U.uShDM.value); this._depth(this.dynamics, this.camD, this.shD); }
    if (this.envDirty && !this._envQ?.length) { this.envDirty = false; if (this.spread && this._envC) this._envQ = [...Array(12).keys()]; else this._env(); } if (this._envQ?.length) this._envFace(this._envQ.shift());
    this._targets();
    r.setRenderTarget(this.main); r.clear(true, true, false); r.render(this.scene, cam); this.drawInfo = { calls: r.info.render.calls, tris: r.info.render.triangles };
    // 光の筋
    const R = this.mRays.uniforms; R.tCol.value = this.main.texture; R.uIP.value.copy(cam.projectionMatrixInverse); R.uIV.value.copy(cam.matrixWorld); this.pass(this.mRays, this.rays);
    const B = this.mBlur.uniforms; B.t.value = this.rays.texture; B.px.value.set(1 / this.rays.width, 0); this.pass(this.mBlur, this.rays2); B.t.value = this.rays2.texture; B.px.value.set(0, 1 / this.rays.height); this.pass(this.mBlur, this.rays);
    // にじみ
    let src = this.main; const D = this.mDown.uniforms; this.blooms.forEach((b, i) => { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.first.value = i ? 0 : 1; this.pass(this.mDown, b); src = b; });
    const up = this.mUp.uniforms; for (let i = 4; i >= 0; i--) { up.t.value = src.texture; up.b.value = this.blooms[i].texture; up.px.value.set(1 / src.width, 1 / src.height); this.pass(this.mUp, this.ups[i]); src = this.ups[i]; }
    // 目の慣れ
    const A = this.mAdapt.uniforms; A.t.value = this.blooms[4].texture; A.prev.value = this.ad[0].texture; A.k.value = this.snap > 0 ? 1 : 1 - Math.exp(-dt * 1.6); if (this.snap > 0) this.snap--; this.pass(this.mAdapt, this.ad[1]); this.ad.reverse();
    const F = this.mFinal.uniforms; F.tCol.value = this.main.texture; F.tBloom.value = this.ups[0].texture; F.tAdapt.value = this.ad[0].texture; F.tRays.value = this.rays.texture; F.uExp.value = this.exposure; this.pass(this.mFinal, null);
    this.scene.matrixWorldAutoUpdate = auto;
  }
  _depth2() { const keep = []; for (const m of this.glass) { keep.push(m.material); m.material = m.userData.tint; } this.r.setRenderTarget(this.tint); this.r.setClearColor(0xffffff, 1); this.r.clear(true, true, false); this.r.render(this.scene, this.camG); this.r.setClearColor(0, 0); this.glass.forEach((m, i) => { m.material = keep[i]; }); }
  // 映りこみ用の全天。遊んでいる間は 1 コマに 1 面だけ描いて、12 コマで入れかえる
  _env() { for (let i = 0; i < 12; i++) this._envFace(i); }
  _envFace(i) {
    const C = this._envC ??= [[this.envB, [0, 3.0, 17.5]], [this.envA, [0, 2.6, 5.4]]].map(([rt, p]) => { const c = new THREE.CubeCamera(.1, 400, rt); c.position.set(...p); c.children.forEach((k) => { k.layers.disableAll(); k.layers.enable(0); k.layers.enable(L_STATIC); k.layers.enable(L_GLASS); }); c.coordinateSystem = this.r.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true); return { c, rt, p }; });
    const { c, rt, p } = C[i / 6 | 0], f = i % 6, keep = U.uCam.value.clone(), a = U.uEnvIn.value, b = U.uEnvOut.value; U.uEnvIn.value = U.uEnvOut.value = this.dummyCube.texture; U.uCam.value.set(...p); rt.texture.generateMipmaps = f === 5; this.r.setRenderTarget(rt, f); this.r.clear(true, true, false); this.r.render(this.scene, c.children[f]); U.uCam.value.copy(keep); U.uEnvIn.value = a; U.uEnvOut.value = b;
    if (i === 5) U.uEnvOut.value = this.envB.texture; if (i === 11) U.uEnvIn.value = this.envA.texture;
  }
  // 動きを見て解像度を決める（1 秒ごと）
  tune(ms) { if (!this.auto) return; this._acc = (this._acc ?? 0) + ms; this._n = (this._n ?? 0) + 1; if (this._acc < 1200) return; const avg = this._acc / this._n; this._acc = this._n = 0; if (avg > 19.5 && this.scale > this.minScale) { this.scale = Math.max(this.minScale, this.scale - .12); this._up = 0; this._need = Math.min(400, (this._need ?? 6) * 6); /* 一度下げたら、当分は上げない */ } else if (avg > 21 && this.level < 2) { this.level++; /* 画素を減らしても間に合わないとき：ふちのなめらかさ・草・細かい鳥を減らす */ } else if (avg < 17.2 && this.scale < this.maxScale) { this._up = (this._up ?? 0) + 1; if (this._up > (this._need ?? 6)) { this._up = 0; this.scale = Math.min(this.maxScale, this.scale + .06); } } }
}
