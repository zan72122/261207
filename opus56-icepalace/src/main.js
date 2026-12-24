import * as T from 'three';
import { loadPack } from './assets.js';
import { U, makeNoise3, SUN } from './common.js';
import { PAL } from './color.js';
import { buildHall, SIM } from './hall.js';
import { buildStaticIce, backMat } from './ice.js';
import { buildPost } from './post.js';
import { buildPrincess } from './princess.js';
import { buildDress } from './dress.js';
import { loadSim } from './sim.js';
import { buildMelt, SPOTS } from './melt.js';
import { buildFlowers } from './flowers.js';
import { buildActor } from './actor.js';
import { buildFx } from './fx.js';
import { buildTree } from './tree.js';
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT });
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .80; renderer.autoClear = true;
const camera = new T.PerspectiveCamera(34, 4 / 3, .1, 60);
const S = { opaque: new T.Scene(), ice: new T.Scene(), back: new T.Scene() }; S.main = new T.Scene(); S.main.add(S.opaque, S.ice); for (const k in S) S[k].matrixAutoUpdate = false;
const G = { time: 0, S, camera, renderer, idle: 0, occ: U.uOcc.value }; let rtF, post, rtM, rtR, rtB, rtS, rtI, shCam;
function sizes() {
  const w = SHOT ? +(Q.get('w') || 1024) : innerWidth, h = SHOT ? +(Q.get('h') || 768) : innerHeight, pr = SHOT ? +(Q.get('pr') || 1) : Math.min(devicePixelRatio || 1, G.res);
  renderer.setPixelRatio(pr); renderer.setSize(w, h, !SHOT); if (SHOT) { canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; }
  camera.aspect = w / h; const W = Math.round(w * pr), H = Math.round(h * pr);
  [rtM, rtR, rtB].forEach(r => r && r.dispose());
  const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  rtM = new T.WebGLRenderTarget(W, H, { ...o, samples: SHOT ? +(Q.get('aa') ?? 4) : 4 }); rtM.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
  rtR = new T.WebGLRenderTarget(W >> 1, H >> 1, { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); rtR.depthTexture = new T.DepthTexture(W >> 1, H >> 1, T.UnsignedIntType);
  rtB = new T.WebGLRenderTarget(W, H, { ...o }); rtF && rtF.dispose(); rtF = new T.WebGLRenderTarget(W >> 1, H >> 1, { ...o, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); U.uMir.value = rtF.texture; U.uRefr.value = rtR.texture; U.uBack.value = rtB.texture; U.uRes.value.set(W, H);
  post.size(W, H); G.W = W; G.H = H;
}
// 屈折の下絵にプリンセスを入れるのは、氷ごしに見えるときだけ（氷より手前にいるのに下絵に入ると、髪や冠のまわりの氷に切れ端の像が出る）
const wv_ = new T.Vector4(), ndc = (x, z) => { wv_.set(x, 1, z, 1).applyMatrix4(U.uVP.value); return wv_; };
function behindIce() {
  const p = ndc(G.actor.x, G.actor.z), w = p.w; if (w < .2) return false; const x = p.x / w, f = camera.projectionMatrix.elements[0], r = .62 * f / w;
  for (const [ix, iz, R] of [[-2.98, -4.75, .5], [2.98, -4.75, .5], ...G.melt.S.filter(s => !s.done).map(s => [s.x, s.z, s.R])]) { const q = ndc(ix, iz), v = q.w; if (v > .2 && v < w + .15 && Math.abs(q.x / v - x) < r + (R + .12) * f / v) return true; }
  return false;
}
function render() {
  camera.updateMatrixWorld(); camera.updateProjectionMatrix(); U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uTime.value = G.time; if (G.P) G.P.near(camera); if (G.tree) G.tree.lod(false, camera.position); if (G.P) G.P.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / G.H; U.uPxA.value = 2 * Math.tan(camera.fov * Math.PI / 360) / U.uRes.value.y;
  G.sf = (G.sf | 0) + 1; /* 画素数を下げきっても重い端末では、影と下絵の描き直しをさらに間引く（形も色も変えない） */ const ev = 2 + (G.eco | 0) * 2, ph = G.sf % ev, odd = ph == 1, both = SHOT && !Q.has('alt') || G.sf < 3; if (both || odd) for (const f of G.pre || []) f(renderer); // 影と屈折の下絵は1フレームおきに交互に描く
  const low = both || ph == 0; if (low) { U.uPass.value = 0; U.uRefr.value = G.blank; U.uRefD.value = G.blank; const pv = !G.actor || behindIce(), pr_ = G.P ? [G.P.root, ...(G.dress ? G.dress.meshes : [])].filter(m => m.visible) : []; if (!pv) pr_.forEach(m => m.visible = false); const hf = G.P && [G.P.hair[1], G.P.hair[2]]; const lod = G.hall && G.hall.group.userData.lod, gm = G.flowers && G.flowers.types[7].me; if (hf) hf.forEach(m => m.visible = false); if (lod) lod(true); if (G.P) G.P.lod(true); if (gm) gm.visible = false; if (G.fx) G.fx.glow.visible = false; /* 手前を舞う光の粒が下絵に入ると、奥の氷柱の色まで変わって見える */ renderer.setRenderTarget(rtR); if (G.flowers) { G.flowers.lod(true, !G.melt.S.every(s => s.done)); G.tree.lod(true); } renderer.render(S.opaque, camera); if (G.fx) G.fx.glow.visible = true; if (!pv) pr_.forEach(m => m.visible = true); if (G.flowers) { G.flowers.lod(false); G.tree.lod(false); } if (hf) hf.forEach(m => m.visible = true); if (lod) lod(false); if (G.P) G.P.lod(false); if (gm) gm.visible = G.flowers.types[7].n > 0; }
  if (G.melt.volume > 2e-3 && low) mirrorPass();
  renderer.setRenderTarget(rtB); renderer.setClearColor(0x000000, 0); renderer.render(S.back, camera);
  U.uPass.value = 1; U.uEnc.value = 1; U.uRefr.value = rtR.texture; U.uRefD.value = rtR.depthTexture; renderer.setRenderTarget(rtM); renderer.render(S.main, camera); U.uEnc.value = 0;
  if (G.actor) { /* プリンセスに寄ったときだけ、広間を背景としてやわらかくぼかす。離れると自然にピントが全体へ戻る */ const v = wv_.set(G.actor.x, G.actor.y + 1.4, G.actor.z, 1).applyMatrix4(U.uVP.value), mg_ = G.melt.S.some(s => s.sink < .9 && ((s.ml || 0) > 0 || (s.fd || 0) > 0)) ? 1 : 0; G.show = (G.show || 0) + (mg_ - (G.show || 0)) * .05; /* さわった彫刻が光に変わるあいだは、奥もくっきり見せる */ const k = (1 - G.show) * Math.min(1, Math.max(0, (3.9 - v.w) / 1.7)), in_ = Math.min(1, Math.max(0, (1.15 - Math.abs(v.x / v.w)) / .3)); post.focus = [v.w, v.w > .2 && !G.noDof ? k * k * (3 - 2 * k) * in_ : 0]; }
  post.render(rtM.texture, rtM.depthTexture, camera);
}
// 水面の鏡: 床の高さで折り返したカメラから、粗い広間・プリンセス・花を描く
const mc = new T.PerspectiveCamera(), md = new T.Vector3(), mp = new T.Plane(), mq = new T.Vector4();
function mirrorPass() {
  const f = G.flowers, P = G.P, hide = [...G.hall.under, P.hair[2], P.fine, f.types[7].me]; mc.fov = camera.fov; mc.aspect = camera.aspect; mc.near = camera.near; mc.far = camera.far; camera.getWorldDirection(md); mc.position.set(camera.position.x, 2 * f.wl - camera.position.y, camera.position.z); mc.up.set(0, -1, 0); md.y = -md.y; mc.lookAt(md.add(mc.position)); mc.updateMatrixWorld(); mc.updateProjectionMatrix(); { const e = mc.matrixWorld.elements, h = f.wl - mc.position.y, t = Math.tan(mc.fov * Math.PI / 360); U.uMirP.value.set(e[1] * t * mc.aspect, e[5] * t, -e[9]).divideScalar(h); /* 手前の切り取り面を水面そのものに合わせ、水より下の物を映さない */ const P = mc.projectionMatrix.elements; mp.setComponents(0, 1, 0, -f.wl - .0004).applyMatrix4(mc.matrixWorldInverse); const c = mq.set(mp.normal.x, mp.normal.y, mp.normal.z, mp.constant), qx = (Math.sign(c.x) + P[8]) / P[0], qy = (Math.sign(c.y) + P[9]) / P[5], k = 2 / (c.x * qx + c.y * qy - c.z + c.w * (1 + P[10]) / P[14]); P[2] = c.x * k; P[6] = c.y * k; P[10] = c.z * k + 1; P[14] = c.w * k; }
  const vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false); G.hall.group.userData.lod(true); P.lod(true); f.lod(true, true); G.tree.lod(true, null, true);/* 水鏡の桜は、花の雲が見える細かさで描く */ U.uPass.value = 0; const vp = U.uVP.value.clone(); U.uVP.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse); renderer.setRenderTarget(rtF); renderer.setClearColor(0x000000, 0); renderer.clear(); U.uEnc.value = -1; renderer.render(S.opaque, mc); U.uEnc.value = 0; { const d = G.melt.drops, v = d.visible; d.visible = false; renderer.autoClear = false; renderer.render(S.ice, mc); renderer.autoClear = true; d.visible = v; } // 氷の像と台も水に映す
  U.uMirM.value.copy(U.uVP.value); U.uVP.value.copy(vp); f.lod(false); G.tree.lod(false); P.lod(false); G.hall.group.userData.lod(false); hide.forEach((o, i) => o.visible = vis[i]);
}
async function init() {
  U.uN3.value = makeNoise3(); G.blank = new T.DataTexture(new Uint8Array([90, 120, 130, 255]), 1, 1); G.blank.needsUpdate = true;
  const pk = await loadPack('hall'), F = pk.arr('probe'), n = 20 * 9 * 24; // SH L1 → RGB別3枚
  ['uPrR', 'uPrG', 'uPrB'].forEach((k, c) => { const a = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) a[i * 4 + j] = F[i * 12 + j * 3 + c]; const t = new T.Data3DTexture(a, 20, 9, 24); t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U[k].value = t; });
  const wt = new T.DataTexture(new Uint16Array(SIM.N * SIM.N * 4), SIM.N, SIM.N, T.RGBAFormat, T.HalfFloatType); wt.minFilter = wt.magFilter = T.LinearFilter; wt.needsUpdate = true; U.uWaterT.value = wt; const ft = new T.DataTexture(new Uint16Array(SIM.N * SIM.N * 2), SIM.N, SIM.N, T.RGFormat, T.HalfFloatType); ft.minFilter = ft.magFilter = T.LinearFilter; ft.needsUpdate = true; U.uFlT.value = ft;
  G.hall = buildHall(pk); S.opaque.add(G.hall.group); const si = buildStaticIce(pk); S.ice.add(si); { /* アーケードの裏側の面も下絵に描く: 光が裏で折れる様子を本当の形から計算する */ const bk = new T.Mesh(si.children[0].geometry, backMat()); bk.frustumCulled = false; S.back.add(bk); }
  const sim = await loadSim(), pp = await loadPack('princess'); G.P = buildPrincess(pp); G.dress = buildDress(pp, G.P, S.opaque); S.opaque.add(G.P.root); G.dress.shoes.forEach(m => G.P.root.add(m));
  G.melt = buildMelt(await loadPack('sculpt'), sim, G.hall, G); G.actor = buildActor(G.P, G.dress, sim, G.melt, G.hall, G); G.melt.init(wt); for (const s of G.melt.S) { S.ice.add(s.mesh); S.back.add(s.back); }
  G.flowers = buildFlowers(G.hall, G.melt, G); S.opaque.add(G.flowers.group); G.tree = buildTree(G.hall, G.melt, G); S.opaque.add(G.tree.group); G.fx = buildFx(G); S.opaque.add(G.fx.group); S.ice.add(G.melt.drops); G.actor.init(); G.P.root.updateMatrixWorld(true);
  // 影（直射の遮蔽）: 不透明=深度 / 氷=厚み
  shCam = new T.OrthographicCamera(-6, 6, 5, -5, 0, 28); shCam.position.copy(SUN).multiplyScalar(14).add(new T.Vector3(0, 1.4, -.6)); shCam.lookAt(0, 1.4, -.6); shCam.updateMatrixWorld(); shCam.updateProjectionMatrix(); U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
  rtS = new T.WebGLRenderTarget(2048, 2048, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rtS.depthTexture = new T.DepthTexture(2048, 2048, T.FloatType); rtS.depthTexture.minFilter = rtS.depthTexture.magFilter = T.NearestFilter; U.uShOp.value = rtS.depthTexture;
  rtI = new T.WebGLRenderTarget(1024, 1024, { format: T.RGFormat, type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); U.uShIce.value = rtI.texture;
  const rtT = new T.WebGLRenderTarget(1024, 1024, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); rtT.depthTexture = new T.DepthTexture(1024, 1024, T.FloatType); rtT.depthTexture.minFilter = rtT.depthTexture.magFilter = T.NearestFilter; U.uShTr.value = rtT.depthTexture; U.uShTc.value = rtT.texture; U.uTreC.value.set(G.tree.x, 0, G.tree.z, 0);
  G.shadowOf = [...G.P.shadow, ...G.flowers.depth.filter((_, i) => i != 7)]; S.shadowIce = new T.Scene(); for (const s of G.melt.S) S.shadowIce.add(s.shad); G.rtS = rtS; G.rtI = rtI; G.shCam = shCam;
  /* 不透明の影は2枚: 人物と草花（細かく）／桜（幹から離れるほどぼかすので別に） */ const drawSh = (r, list, rt, col) => { const own = new Set(list.map(s => s.src)); r.setClearColor(col, 1); r.setRenderTarget(rt); r.clear(); for (const s of list) { s.keep = s.src.material; s.src.material = s.mat; } const vis = []; S.opaque.traverse(o => { if (o.isMesh && !own.has(o) && o.visible) { vis.push(o); o.visible = false; } }); r.autoClear = false; r.render(S.opaque, shCam); r.autoClear = true; for (const o of vis) o.visible = true; for (const s of list) s.src.material = s.keep; };
  G.pre = [r => { G.P.lod(true); G.flowers.lod(true, true); G.tree.lod(true); drawSh(r, G.shadowOf, rtS, 0xffffff); if (G.tree.on) { U.uTreC.value.w = 1; U.uTreC.value.y = G.tree.g; drawSh(r, G.tree.shadow, rtT, 0x000000); } r.setClearColor(0xffffff, 1); G.P.lod(false); G.flowers.lod(false); G.tree.lod(false); r.setRenderTarget(rtI); r.getContext().clearBufferfv(r.getContext().COLOR, 0, [-99, -99, 0, 0]); const ac = r.autoClear; r.autoClear = false; r.render(S.shadowIce, shCam); r.autoClear = ac; }];
  post = buildPost(renderer); G.post = post; sizes(); for (const f of G.pre) f(renderer);
  // PMREM: 焼き込み済みの広間そのものから生成
  U.uEnv.value = new T.CubeTexture(); S.opaque.add(si); const pm = new T.PMREMGenerator(renderer); U.uPass.value = 0; U.uRefr.value = G.blank;
  const env0 = new T.WebGLCubeRenderTarget(4); U.uEnv.value = env0.texture;
  G.P.root.visible = false; G.dress.meshes.forEach(m => m.visible = false); G.flowers.group.visible = G.fx.group.visible = false; for (let i = 0; i < 2; i++) { const e = pm.fromScene(S.opaque, 0, .1, 60, { size: 256, position: new T.Vector3(0, 1.7, .6) }); U.uEnv.value = e.texture; U.uEnvLod.value = Math.log2(e.width || 256); }
  G.P.root.visible = G.flowers.group.visible = G.fx.group.visible = true; G.dress.meshes.forEach(m => m.visible = true); S.opaque.remove(si); S.ice.add(si); view(1); if (!SHOT) { addEventListener('resize', sizes); let t0 = 0, acc = 0, n = 0; const loop = t => { const raw = t - t0, dt = Math.min(.05, raw / 1000 || .016); t0 = t; if (raw < 250) { acc += raw; if (++n >= 45) { const ms = acc / n; G.ms = ms; acc = n = 0; const old = G.res; if (ms > 21 && G.res <= .851) G.eco = Math.min(2, (G.eco | 0) + 1); const ease = ms < 13 && G.eco > 0; if (ease) G.eco--; /* 余裕が戻ったら、まず間引きをやめてから画素数を上げる */ else if (ms > 21) G.res = Math.max(.85, G.res * .88); else if (ms < 13 || (ms < 17.2 && G.res < 1.1)) G.res = Math.min(1.75, G.res * 1.05); if (Math.abs(G.res - old) > .02 && G.res != old) sizes(); } } advance(dt); render(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); input(); }
}
// ---- カメラ: ゆるく呼吸し、溶けている彫刻や、触れられたプリンセスへそっと寄る
const vp = new T.Vector3(0, 1.80, 7.35), vt = new T.Vector3(0, 1.14, -1), wp = new T.Vector3(), wt_ = new T.Vector3(); let vf = 34;
function view(k) {
  const t = G.time, A = G.actor, near = G.close > 0; let f = 34; wp.set(Math.sin(t * .11) * .16, 1.80 + Math.sin(t * .17) * .03, 7.35); wt_.set(Math.sin(t * .11 + .6) * .06, 1.14, -1);
  if (near && A) { /* いつも広間の奥を背にして寄る: 顔の向きに合わせて回り込むと、作っていない手前側が写る。どちらかの肩ごしに少し斜めから */ const y = Math.max(-.55, Math.min(.55, Math.atan2(-A.x, 7.35 - A.z))) + (A.x > 0 ? .20 : -.20); wp.set(A.x + Math.sin(y) * 2.30, 1.42, A.z + Math.cos(y) * 2.30); wt_.set(A.x, 1.19, A.z); f = 30; } else { const a = G.melt && G.melt.S.filter(s => s.started && !s.done && G.time - s.t0 < 30)[0]; if (a) { wp.x += a.x * .30; wp.z -= .85; wp.y -= .05; wt_.x += a.x * .42; wt_.y -= .06; } }
  if (camera.aspect < 1.25) f *= 1.25 / camera.aspect; vp.lerp(wp, k); vt.lerp(wt_, k); vf += (f - vf) * k; camera.position.copy(vp); camera.fov = vf; camera.up.set(0, 1, 0); camera.lookAt(vt);
}
function advance(dt) { G.time += dt; G.close = Math.max(0, (G.close || 0) - dt); G.actor.step(dt); G.melt.step(dt); G.flowers.step(dt); G.tree.step(dt); G.fx.step(dt); { const on = G.melt.S.some(s => s.fd > .06 && s.fd < .97) ? 1 : G.melt.S.reduce((m, s) => s.n == 'unicorn' && s.fig_ > .06 && !s.gone ? .40 + .60 * Math.min(1, (s.ml || 0) * 1.5) : m, 0); U.uHush.value += (on - U.uHush.value) * (1 - Math.exp(-dt * (on > .9 ? 2.2 : 1.0))); } const o = G.occ; G.melt.S.forEach((s, i) => { const q = 1 - s.sink; o[2 + i * 2].set(s.x, s.y + .16 * q, s.z, s.done ? .01 : s.R * .92 * (.35 + .65 * q)); o[3 + i * 2].set(s.x, s.y + .55 * q, s.z, s.done ? .01 : s.R * .62 * q + .01); }); { const q = G.tree; if (q.on) o[2].set(q.x, q.y + 1.75, q.z, .95 * q.g * q.g * (.45 + .55 * q.bloom) + .01); } if (!G.free) view(1 - Math.exp(-dt * 1.7)); }
for (let i = 0; i < 10; i++) U.uOccK.value[i] = i < 2 ? .62 : .55;
// ---- 触る（タップとなでるだけ）: 画面座標 0..1
const ray = new T.Raycaster(), nd = new T.Vector2();
function touch(x, y, drag = false) {
  G.idle = 0; camera.updateMatrixWorld(); nd.set(x * 2 - 1, 1 - y * 2); ray.setFromCamera(nd, camera); const o = ray.ray.origin, d = ray.ray.direction, h = G.melt.pick(o, d, drag ? .13 : .17), pt = G.actor.pick(o, d);
  let tf = 1e9; if (d.y < 0) { tf = -o.y / d.y; for (let i = 0; i < 4; i++) { const px = o.x + d.x * tf, pz = o.z + d.z * tf; tf = (G.hall.floorAt(px, pz) - o.y) / d.y; } }
  if (pt > 0 && (!h || pt < h.t) && pt < tf + .6 && !drag) { G.actor.greet(); G.close = 4.6; const A = G.actor; G.fx.burst([A.x, 1.98, A.z - .05], 26, 1.1, 1); return 'princess'; }
  if (h && h.t < tf + .35) { if (drag && G.lastHeat && G.time - G.lastHeat < .05) return h.s.n; G.lastHeat = G.time; G.melt.heat(h.s, h.p, drag ? .7 : 1.15); G.fx.burst(h.p, drag ? 3 : 14, .8); for (let i = 0; i < (drag ? 1 : 3); i++) G.melt.drip(h.p[0] + (Math.random() - .5) * .08, h.p[1] - .01, h.p[2] + .03, .009 + Math.random() * .006); G.actor.onTouch(h.p, h.s); return h.s.n; }
  { const q = G.tree.pick(o, d); if (q > 0 && q < tf + 1.5) { if (!drag || G.tree.u.uShake.value < .5) { G.tree.touch(); G.actor.onTouch([G.tree.x, 1.6, G.tree.z]); } G.fx.burst([o.x + d.x * q, o.y + d.y * q, o.z + d.z * q], drag ? 2 : 10, .7); return 'tree'; } }
  const p = [o.x + d.x * tf, 0, o.z + d.z * tf]; if (tf < 30 && Math.abs(p[0]) < 4.7 && p[2] > -5.7 && p[2] < 7) { p[1] = G.hall.floorAt(p[0], p[2]); if (drag && G.lastFloor && Math.hypot(p[0] - G.lastFloor[0], p[2] - G.lastFloor[2]) < .17) return 'floor'; G.lastFloor = p; G.melt.stampWet(p[0], p[2], .34, .97); G.melt.pour(p[0], p[2], 2e-5, 1.6); G.melt.ripple(p[0], p[2], 1); G.flowers.touch.value.set(p[0], 1, p[2]); G.flowers.burst(p[0], p[2]); G.fx.burst([p[0], p[1] + .02, p[2]], drag ? 4 : 10, .6); if (!drag) G.actor.onTouch([p[0], .1, p[2]]); return 'floor'; }
  let t = 1e9; for (const [k, a] of [['x', 5.3], ['x', -5.3], ['z', -6.0], ['y', 4.6]]) { const q = (a - o[k]) / d[k]; if (q > 0 && q < t) t = q; } t *= .985; G.fx.burst([o.x + d.x * t, o.y + d.y * t, o.z + d.z * t], drag ? 3 : 18, 1); return 'wall';
}
function input() {
  const on = new Map(), xy = e => [e.clientX / innerWidth, e.clientY / innerHeight], c = canvas; const go = (e, f) => { e.preventDefault(); f(); };
  c.addEventListener('pointerdown', e => go(e, () => { on.set(e.pointerId, 1); touch(...xy(e)); }), { passive: false }); c.addEventListener('pointermove', e => go(e, () => { if (on.has(e.pointerId)) touch(...xy(e), true); }), { passive: false }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(n, e => on.delete(e.pointerId)); for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
}
const ACT = { idle: 0, walk: 1, reach: 2, greet: 3 };
function state() { // すべて数値で返す（検証用）
  const m = G.melt, A = G.actor, F = G.flowers, r = { scene: 0, ready: G.ready ? 1 : 0, time: G.time, frameMs: G.ms || 0, resolution: G.res, errors: G.errors }; if (!m) return r; m.S.forEach(s => { r[s.n + 'Melt'] = s.progress; r[s.n + 'Sink'] = s.sink; r[s.n + 'Done'] = s.done ? 1 : 0; r[s.n + 'DoneAt'] = s.done ? s.tDone : -1; }); let wet = 0, wat = 0; const a = m.wm.a, b = m.wd.a; for (let i = 0; i < a.length; i += 5) { if (a[i] > .5) wet++; if (b[i] > .001) wat++; } const c = m.cell * m.cell * 5;
  return Object.assign(r, { meltedCount: m.S.filter(s => s.done).length, wetArea: wet * c, waterArea: wat * c, waterVolume: m.vol || 0, plants: F.bloomed, flowers: F.flowers, butterflies: G.fx.bf.length, treeGrowth: G.tree.g, treeBloom: G.tree.bloom, princessX: A.x, princessZ: A.z, princessYaw: A.yaw, princessSpeed: A.speed, princessAct: ACT[A.act] ?? 0, smile: A.smile, blink: G.P.mo.x, cameraZ: camera.position.z });
}
G.errors = 0; G.res = 1.5; addEventListener('error', () => G.errors++); addEventListener('unhandledrejection', () => G.errors++);
window.__game = { state, touch: (x, y, drag) => { if (typeof x === 'string') { const s = G.melt.S.find(s => s.n === x), A = G.actor, w = s ? [s.x, s.n == 'unicorn' ? 1.0 : .8, s.z] : x == 'princess' ? [A.x, 1.15, A.z] : [y || 0, 0, drag || 1.5]; const v = new T.Vector3(...w).project(camera); return touch(v.x * .5 + .5, .5 - v.y * .5, false); } return touch(x, y, !!drag); }, goScene(n) { return n === 'A' ? 1 : 0; }, dev: { renderer, G, T, U, PAL, render, advance, cam(p, t, fov) { G.free = !!p; if (!p) return; camera.position.set(...p); camera.up.set(0, 1, 0); if (fov) camera.fov = fov; camera.lookAt(...t); } } };
init().then(() => { G.ready = true; }).catch(e => { G.errors++; console.error(e.stack || e); });
