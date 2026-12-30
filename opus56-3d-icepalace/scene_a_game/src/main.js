// こおりの宮殿と春のプリンセス「朝の広間」ゲーム版
import * as T from 'three';
import { U, ENCU, noise3, snowTex } from './gl.js';
import { loadPack } from './assets.js';
import { buildRoom } from './room.js';
import { buildGround } from './ground.js';
import { setProbe, buildShadow, bakeEnv } from './env.js';
import { buildPost } from './post.js';
import { PAL } from './color.js';
import { buildPrincess } from './princess.js';
import { buildDress } from './dress.js';
import { buildActor } from './actor.js';
import { loadSim } from './sim.js';
import { SPOTS } from './spots.js';
import { buildFlora } from './flora.js';
import { buildStatues } from './statues.js';
import { buildTree } from './tree.js';
import { buildFx } from './fx.js';
import { buildItems } from './items.js';
import { buildGarland } from './garland.js';
import { butterflyMesh } from './butterfly.js';
import { buildCam } from './cam.js';
import { buildPlay } from './play.js';
import { buildAudio } from './audio.js';
import { MEANING } from './meaning.js';
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
const cv = document.getElementById('c'), r = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT, stencil: false, depth: false });
r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.info.autoReset = false;
const camera = new T.PerspectiveCamera(48, 1, .08, 40), G = { time: 0, scene: new T.Scene(), res: SHOT ? 1 : .92, camera, r }; let rt, bg, post, W = 1, H = 1, fr = 0;
function size() { const p = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, k = SHOT ? p : Math.min(p, 1.5) * G.res; r.setPixelRatio(1); r.setSize(Math.round(w * k), Math.round(h * k), false); W = r.domElement.width; H = r.domElement.height; rt && rt.dispose(); rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }); bg && bg.dispose(); bg = new T.WebGLRenderTarget(Math.round(W * .42), Math.round(H * .42), { type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); G.rt = rt; fr = 0; post.size(W, H); camera.aspect = w / h; camera.updateProjectionMatrix(); }
let flT = 0; G.step = dt => { G.time += dt; U.uTime.value = G.time; G.actor.step(dt); G.play.step(dt); G.ground.step(dt); G.statues.step(dt); G.items.step(dt); G.tree.step(dt); G.fx.step(dt); G.garland.step(dt, G.play.shine || 0); G.cam.step(dt); { const h = G.actor.hem; if (h) U.uHer.value.set(h[0], h[1], h[2], 1); } if ((flT -= dt) < 0) { flT = .5; G.flora.step(); G.audio.stage = G.melted + 1; } G.audio.step(G.melted ? .4 + .3 * G.melted : 0, G.melted); G.probe(G.actor.x, 1.15, G.actor.z, U.uSH.value); };
/* 氷の向こうに見える背景: 壁・窓・床だけを小さく先に描く。氷がプリンセスを隠す時だけ、姿も入れる */
const backdrop = () => { const c = camera.position, A = G.actor; let hid = false; if (A) for (const s of [...G.solids, ...G.arcS]) { if (s.off) continue; const dx = A.x - c.x, dz = A.z - c.z, L = dx * dx + dz * dz, t = ((s.x - c.x) * dx + (s.z - c.z) * dz) / L; if (t > .05 && t < 1 && Math.hypot(c.x + dx * t - s.x, c.z + dz * t - s.z) < s.r + .45) { hid = true; break; } } if (hid !== G.hid) { G.hid = hid; for (const o of [G.P.root, ...G.D.meshes]) o.traverse(q => hid ? q.layers.enable(1) : q.layers.disable(1)); }
  U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uBgOn.value = 0; r.setRenderTarget(bg); r.setClearColor(0xffffff, 1); r.clear(); camera.layers.set(1); r.render(G.scene, camera); camera.layers.set(0); U.uBg.value = bg.texture; U.uBgOn.value = 1; };
G.render = () => { U.uTime.value = G.time; if (G.P) G.P.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / H; r.info.reset(); /* 影と、氷ごしの背景は、1コマおきに交代で描く（背景はその時の視点も覚えておくので、ずれない） */ const all = SHOT && !G.alt || fr < 4, odd = fr++ & 1; if (all || !odd) G.sh.render(); ENCU.value = 1; if (all || odd) backdrop(); r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(); r.render(G.scene, camera); post.render(rt, camera); r.setRenderTarget(null); };
async function start() {
  const pkR = await loadPack('room'); U.uN3.value = noise3(); U.uSn.value = snowTex(); G.probe = setProbe(pkR); post = buildPost(r); G.sh = buildShadow(r);
  G.room = buildRoom(pkR); G.scene.add(G.room.group); G.ground = buildGround(pkR); G.scene.add(G.ground.group); for (const s of G.room.shadow) G.sh.stat.add(s); G.sh.bake(); G.sh.render(); G.probe(0, 1.2, 1, U.uSH.value);
  const [pkP, sim, pkS] = await Promise.all([loadPack('princess'), loadSim(), loadPack('sculpt')]); G.statues = buildStatues(pkS, G); G.scene.add(G.statues.group); bakeEnv(r, G.scene, [G.ground.water]); G.post = post; size();
  G.flora = buildFlora(G); G.items = buildItems(G); G.tree = buildTree(G); G.fx = buildFx(G); G.fly = butterflyMesh(); G.audio = buildAudio(); for (const o of [G.flora, G.items, G.tree, G.fx]) G.scene.add(o.group); G.scene.add(G.fly.m); G.sh.dyn.add(...G.statues.shadow, ...G.items.shadow, ...G.tree.shadow);
  G.occ = U.uOcc.value; for (const o of [...G.room.group.children.filter(c => c.name != 'pillars' && c.name != 'arcade'), G.ground.floor, G.ground.water]) o.layers.enable(1); G.arcS = []; for (let z = G.room.arcB.z0; z <= G.room.arcB.z1; z += .8) G.arcS.push({ x: G.room.arcB.x - .2, z, r: .3 }); G.solids = [...G.room.pilB.map(p => ({ x: p.x, z: p.z, r: p.r * 1.1 })), ...SPOTS.map(s => ({ x: s.x, z: s.z, r: s.R, s: s.n }))]; G.occ[2].set(0, -50, 0, .01);
  const P = G.P = buildPrincess(pkP), dg = new T.Group(); G.D = buildDress(pkP, P, P.root); for (const m of G.D.meshes) dg.add(m); G.scene.add(P.root, dg); G.actor = buildActor(P, G.D, sim, G); G.actor.init(); G.sh.dyn.add(P.sroot, ...G.D.shadow); G.garland = buildGarland(G); G.scene.add(G.garland.group); G.cam = buildCam(G); G.MEANING = MEANING; G.play = buildPlay(G); if (!SHOT || Q.has('intro')) { G.cam.intro = 1; G.cam.yaw = Math.PI * 2 - .32; G.play.idle = -1.5; G.actor.greet(); }
  G.step(1 / 60); G.T = T; G.U = U; G.PAL = PAL; window.__game = G; G.ready = true; G.render(); document.getElementById('wait').style.opacity = 0; if (!SHOT) loop();
}
/* 操作: 指1本のタップ=さわる・歩く、ドラッグ=見回す */
{ const P = new Map(); const dn = e => { e.preventDefault(); G.audio && G.audio.start(); P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mv: 0 }); try { cv.setPointerCapture(e.pointerId); } catch (x) { } }, mv = e => { const p = P.get(e.pointerId); if (!p || !G.ready) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.mv = Math.max(p.mv, Math.hypot(e.clientX - p.x0, e.clientY - p.y0)); p.x = e.clientX; p.y = e.clientY; if (p.mv > 14 && P.keys().next().value === e.pointerId) { G.cam.dragging = true; G.cam.drag(dx, dy); G.play.idle = Math.min(G.play.idle, 1); } }, up = e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); G.cam && (G.cam.dragging = false); G.audio && G.audio.start(); if (G.ready && e.type == 'pointerup' && p.mv <= 14 && performance.now() - p.t < 900) G.tap(p.x0, p.y0); };
  cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, up); for (const n of ['contextmenu', 'touchstart', 'touchmove', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.cancelable && e.preventDefault(), { passive: false }); addEventListener('resize', () => G.ready && size()); document.addEventListener('visibilitychange', () => G.audio && G.audio.mute(document.hidden)); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 500); }); }
/* 毎コマ: 重ければ描く細かさを下げ、余裕があれば戻す（行き来しないよう、上げるのは2回まで） */
let last = 0, acc = 0, cnt = 0, ups = 0, cool = 0; function loop(now = 0) { requestAnimationFrame(loop); if (!last) last = now || performance.now(); const ms = Math.max(0, Math.min(200, now - last)); last = Math.max(last, now); if (document.hidden) return; /* 遅い端末でも動きが遅くならないよう、長いコマは2回に分けて進める */ const dt = Math.min(.1, ms / 1000); if (dt > .034) { G.step(dt / 2); G.step(dt / 2); } else if (dt > 0) G.step(dt); G.render(); if (G.time > 3 && ms < 150) { acc += ms; if (++cnt == 50) { const a = acc / 50; acc = cnt = 0; G.ms = a; if ((cool -= 1) <= 0) { if (a > 20 && G.res > .56) { G.res = Math.max(.55, G.res * (a > 30 ? .8 : .9)); size(); cool = 2; } else if (a < 13 && G.res < 1.3 && ups < 2) { G.res = Math.min(1.3, G.res * 1.12); ups++; size(); cool = 4; } } } } }
start().catch(e => { console.error(e); window.__err = String(e && e.stack || e); });
