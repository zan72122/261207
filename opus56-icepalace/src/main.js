import * as T from 'three';
import { loadPack } from './assets.js';
import { U, makeNoise3, SUN } from './common.js';
import { PAL } from './color.js';
import { buildHall, SIM } from './hall.js';
import { buildStaticIce, backMat } from './ice.js';
import { buildPost } from './post.js';
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT });
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .80; renderer.autoClear = true;
const camera = new T.PerspectiveCamera(34, 4 / 3, .1, 60);
const S = { opaque: new T.Scene(), ice: new T.Scene(), back: new T.Scene() }; S.main = new T.Scene(); S.main.add(S.opaque, S.ice); for (const k in S) S[k].matrixAutoUpdate = false;
const G = { time: 0, S, camera, renderer }; let post, rtM, rtR, rtB, rtS, rtI, shCam;
function sizes() {
  const w = SHOT ? +(Q.get('w') || 1024) : innerWidth, h = SHOT ? +(Q.get('h') || 768) : innerHeight, pr = SHOT ? +(Q.get('pr') || 1) : Math.min(devicePixelRatio || 1, G.pr || 1.5);
  renderer.setPixelRatio(pr); renderer.setSize(w, h, !SHOT); if (SHOT) { canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; }
  camera.aspect = w / h; const W = Math.round(w * pr), H = Math.round(h * pr);
  [rtM, rtR, rtB].forEach(r => r && r.dispose());
  const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  rtM = new T.WebGLRenderTarget(W, H, { ...o, samples: SHOT ? +(Q.get('aa') ?? 4) : 4 }); rtM.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
  rtR = new T.WebGLRenderTarget(W >> 1, H >> 1, { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); rtR.depthTexture = new T.DepthTexture(W >> 1, H >> 1, T.UnsignedIntType);
  rtB = new T.WebGLRenderTarget(W >> 1, H >> 1, { ...o }); U.uRefr.value = rtR.texture; U.uBack.value = rtB.texture; U.uRes.value.set(W, H);
  post.size(W, H); G.W = W; G.H = H;
}
function render() {
  camera.updateMatrixWorld(); camera.updateProjectionMatrix(); U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uTime.value = G.time;
  for (const f of G.pre || []) f(renderer);
  U.uPass.value = 0; U.uRefr.value = G.blank; G.hall.floorMat.uniforms.uRefD.value = G.blank; renderer.setRenderTarget(rtR); renderer.render(S.opaque, camera);
  renderer.setRenderTarget(rtB); renderer.setClearColor(0x000000, 0); renderer.render(S.back, camera);
  U.uPass.value = 1; U.uRefr.value = rtR.texture; G.hall.floorMat.uniforms.uRefD.value = rtR.depthTexture; renderer.setRenderTarget(rtM); renderer.render(S.main, camera);
  post.render(rtM.texture, rtM.depthTexture, camera);
}
async function init() {
  U.uN3.value = makeNoise3(); G.blank = new T.DataTexture(new Uint8Array([90, 120, 130, 255]), 1, 1); G.blank.needsUpdate = true;
  const pk = await loadPack('hall'), F = pk.arr('probe'), n = 20 * 9 * 24; // SH L1 → RGB別3枚
  ['uPrR', 'uPrG', 'uPrB'].forEach((k, c) => { const a = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) a[i * 4 + j] = F[i * 12 + j * 3 + c]; const t = new T.Data3DTexture(a, 20, 9, 24); t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U[k].value = t; });
  const wt = new T.DataTexture(new Uint16Array(SIM.N * SIM.N * 4), SIM.N, SIM.N, T.RGBAFormat, T.HalfFloatType); wt.minFilter = wt.magFilter = T.LinearFilter; wt.needsUpdate = true; U.uWaterT.value = wt;
  G.hall = buildHall(pk); S.opaque.add(G.hall.group); const si = buildStaticIce(pk); S.ice.add(si);
  // 影（直射の遮蔽）: 不透明=深度 / 氷=厚み
  shCam = new T.OrthographicCamera(-6, 6, 5, -5, 0, 28); shCam.position.copy(SUN).multiplyScalar(14).add(new T.Vector3(0, 1.4, -.6)); shCam.lookAt(0, 1.4, -.6); shCam.updateMatrixWorld(); shCam.updateProjectionMatrix(); U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
  rtS = new T.WebGLRenderTarget(2048, 2048, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rtS.depthTexture = new T.DepthTexture(2048, 2048, T.FloatType); rtS.depthTexture.minFilter = rtS.depthTexture.magFilter = T.NearestFilter; U.uShOp.value = rtS.depthTexture;
  rtI = new T.WebGLRenderTarget(1024, 1024, { format: T.RGFormat, type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); U.uShIce.value = rtI.texture;
  S.shadow = new T.Scene(); S.shadowIce = new T.Scene(); G.rtS = rtS; G.rtI = rtI; G.shCam = shCam;
  G.pre = [r => { r.setClearColor(0xffffff, 1); r.setRenderTarget(rtS); r.render(S.shadow, shCam); const c = r.getClearColor(new T.Color()); r.setRenderTarget(rtI); r.getContext().clearBufferfv(r.getContext().COLOR, 0, [-99, -99, 0, 0]); const ac = r.autoClear; r.autoClear = false; r.render(S.shadowIce, shCam); r.autoClear = ac; }];
  post = buildPost(renderer); G.post = post; sizes(); for (const f of G.pre) f(renderer);
  // PMREM: 焼き込み済みの広間そのものから生成
  U.uEnv.value = new T.CubeTexture(); S.opaque.add(si); const pm = new T.PMREMGenerator(renderer); U.uPass.value = 0; U.uRefr.value = G.blank;
  const env0 = new T.WebGLCubeRenderTarget(4); U.uEnv.value = env0.texture;
  for (let i = 0; i < 2; i++) { const e = pm.fromScene(S.opaque, 0, .1, 60, { size: 256, position: new T.Vector3(0, 1.7, .6) }); U.uEnv.value = e.texture; U.uEnvLod.value = Math.log2(e.width || 256); }
  S.opaque.remove(si); S.ice.add(si); camera.position.set(0, 1.72, 7.6); camera.lookAt(0, 1.5, -1); if (!SHOT) { addEventListener('resize', sizes); let t0 = 0; const loop = t => { const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; advance(dt); render(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
}
function advance(dt) { G.time += dt; }
window.__game = { state: () => ({ scene: 'A', time: G.time, ready: !!G.ready }), touch() { }, goScene() { return 'A'; }, dev: { G, T, U, PAL, render, advance, cam(p, t, fov) { camera.position.set(...p); camera.up.set(0, 1, 0); if (fov) camera.fov = fov; camera.lookAt(...t); } } };
init().then(() => { G.ready = true; }).catch(e => { console.error(e.stack || e); });
