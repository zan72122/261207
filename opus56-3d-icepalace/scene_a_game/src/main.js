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
import { buildTouch } from './touch.js';
import { buildPace, LEVELS } from './pace.js';
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
/* こまった時は、幕をもどして読み直す（続けて3回まで。画面が見えていない間は待つ）。sessionStorage が使えなくても動く */
const mem = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }; let lost = false;
const veil = on => { let w = document.getElementById('wait'); if (on) { if (!w) { w = VEIL.cloneNode(true); document.body.append(w); } w.style.transition = 'none'; w.style.opacity = 1; } else if (w) { w.style.opacity = 0; /* 消えた幕は取りのぞく（見えない回転を描き続けない） */ setTimeout(() => w.remove(), 1400); } }, VEIL = document.getElementById('wait').cloneNode(true);
const revive = () => { if (lost) return; lost = true; veil(1); try { G.play && G.play.save && G.play.save(); } catch (e) { } const n = JSON.parse(mem('ice.re') || '[]').filter(t => Date.now() - t < 120000); if (n.length >= 3) return; const go = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', go); n.push(Date.now()); mem('ice.re', JSON.stringify(n)); /* 絵が失われたのは重すぎたからかもしれない。次は一段かるく始める */ if (pace) mem('ice.lv', Math.max(1, Math.min(pace.lv, 4) - 1)); setTimeout(() => location.reload(), 400); }; document.addEventListener('visibilitychange', go); go(); };
const cv = document.getElementById('c'), G = { time: 0, scene: new T.Scene(), res: 1, camera: new T.PerspectiveCamera(48, 1, .08, 40) }, camera = G.camera; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); revive(); });
const r = G.r = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT, stencil: false, depth: false });
r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.info.autoReset = false;
let rt, bg, post, pace, W = 1, H = 1, fr = 0, sw = 0, sh = 0, sp = 0, cw = 0, todo = 0;
/* 大きさ: 描く板（rt）だけを細かさに合わせて作り直し、画面の板（canvas）は広げる時しか触らない（縮めるたびに画面が一瞬消えるのを防ぐ）。作り直しは3コマに分ける */
const mkRt = () => { const p = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, k = SHOT ? p : Math.min(p, 1.5) * G.res; W = Math.max(2, Math.round(w * k)); H = Math.max(2, Math.round(h * k)); rt && rt.dispose(); rt = G.rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }); const c = SHOT ? 1 : Math.max(1, pace.LV[pace.start] / G.res), a = Math.round(W * c); if (a > cw) { cw = a; r.setPixelRatio(1); r.setSize(a, Math.round(H * c), false); } };
const mkBg = () => { const o = bg; bg = new T.WebGLRenderTarget(Math.round(W * .42), Math.round(H * .42), { type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); o && o.dispose(); };
function size() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, 2); if (w < 2 || h < 2) return; sw = w; sh = h; sp = devicePixelRatio; if (!SHOT) { /* 段は、画面の点より細かくはしない。はじめの段は、描く点の数が220万をこえない所から */ const q = Math.min(p, 1.5), L = [...new Set(LEVELS.map(v => Math.min(v, p / q)))]; if (!pace || pace.LV.length != L.length) { let s = L.findLastIndex(v => v <= (p < 1.5 ? 1 : .92) && w * h * (v * q) ** 2 < 2.2e6); const m = mem('ice.lv'); if (m != null) s = Math.min(s, +m || 0); pace = G.pace = buildPace(L, Math.max(0, s)); } else pace.reset(); G.res = pace.res; }
  cw = 0; mkRt(); mkBg(); post.size(W, H); fr = 0; todo = 0; camera.aspect = w / h; /* 縦長の画面では、横の見える広さを保つ */ camera.fov = Math.min(68, w / h > 1.2 ? 48 : 2 * Math.atan(Math.tan(24 * Math.PI / 180) * 1.2 * h / w) * 180 / Math.PI); camera.updateProjectionMatrix(); }
let flT = 0; G.step = dt => { G.time += dt; U.uTime.value = G.time; G.actor.step(dt); G.play.step(dt); G.ground.step(dt); G.statues.step(dt); G.items.step(dt); G.tree.step(dt); G.fx.step(dt); G.garland.step(dt, G.play.shine || 0); G.cam.step(dt); { const h = G.actor.hem; if (h) U.uHer.value.set(h[0], h[1], h[2], 1); } if ((flT -= dt) < 0) { flT = .5; G.flora.step(); G.audio.stage = G.melted + 1; } G.audio.step(G.melted ? .4 + .3 * G.melted : 0, G.melted); G.probe(G.actor.x, 1.15, G.actor.z, U.uSH.value); };
/* 氷の向こうに見える背景: 壁・窓・床だけを小さく先に描く。氷がプリンセスを隠す時だけ、姿も入れる */
const backdrop = () => { if (todo == 2) { mkBg(); todo = 1; } const c = camera.position, A = G.actor; let hid = false; if (A) for (const s of [...G.solids, ...G.arcS]) { if (s.off) continue; const dx = A.x - c.x, dz = A.z - c.z, L = dx * dx + dz * dz, t = ((s.x - c.x) * dx + (s.z - c.z) * dz) / L; if (t > .05 && t < 1 && Math.hypot(c.x + dx * t - s.x, c.z + dz * t - s.z) < s.r + .45) { hid = true; break; } } if (hid !== G.hid || G.priming) { if (G.priming) hid = true; G.hid = hid; for (const o of [G.P.root, ...G.D.meshes]) o.traverse(q => hid ? q.layers.enable(1) : q.layers.disable(1)); }
  U.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uBgOn.value = 0; r.setRenderTarget(bg); r.setClearColor(0xffffff, 1); r.clear(); camera.layers.set(1); r.render(G.scene, camera); camera.layers.set(0); U.uBg.value = bg.texture; U.uBgOn.value = 1; };
G.render = () => { if (todo == 3) { mkRt(); todo = 2; } U.uTime.value = G.time; if (G.P) G.P.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / H; r.info.reset(); /* 影と、氷ごしの背景は、1コマおきに交代で描く（背景はその時の視点も覚えておくので、ずれない） */ const all = SHOT && !G.alt || fr < 2, odd = fr++ & 1; /* 細かさを変えたあとの残りの作り直し: 背景の板は、描き直すコマで替える */ if (todo == 1) { post.size(W, H); todo = 0; } if (all || !odd) G.sh.render(); ENCU.value = 1; if (all || odd) backdrop(); r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(); r.render(G.scene, camera); post.render(rt, camera); r.setRenderTarget(null); };
async function start() {
  const pkR = await loadPack('room'); U.uN3.value = noise3(); U.uSn.value = snowTex(); G.probe = setProbe(pkR); post = buildPost(r); G.sh = buildShadow(r);
  G.room = buildRoom(pkR); G.scene.add(G.room.group); G.ground = buildGround(pkR); G.scene.add(G.ground.group); for (const s of G.room.shadow) G.sh.stat.add(s); G.sh.bake(); G.sh.render(); G.probe(0, 1.2, 1, U.uSH.value);
  const [pkP, sim, pkS] = await Promise.all([loadPack('princess'), loadSim(), loadPack('sculpt')]); G.statues = buildStatues(pkS, G); G.scene.add(G.statues.group); bakeEnv(r, G.scene, [G.ground.water]); G.post = post; size();
  G.flora = buildFlora(G); G.items = buildItems(G); G.tree = buildTree(G); G.fx = buildFx(G); G.fly = butterflyMesh(); G.audio = buildAudio(); for (const o of [G.flora, G.items, G.tree, G.fx]) G.scene.add(o.group); G.scene.add(G.fly.m); G.sh.dyn.add(...G.statues.shadow, ...G.items.shadow, ...G.tree.shadow);
  G.occ = U.uOcc.value; for (const o of [...G.room.group.children.filter(c => c.name != 'pillars' && c.name != 'arcade'), G.ground.floor, G.ground.water]) o.layers.enable(1); G.arcS = []; for (let z = G.room.arcB.z0; z <= G.room.arcB.z1; z += .8) G.arcS.push({ x: G.room.arcB.x - .2, z, r: .3 }); G.solids = [...G.room.pilB.map(p => ({ x: p.x, z: p.z, r: p.r * 1.1 })), ...SPOTS.map(s => ({ x: s.x, z: s.z, r: s.R, s: s.n }))]; G.occ[2].set(0, -50, 0, .01);
  const P = G.P = buildPrincess(pkP), dg = new T.Group(); G.D = buildDress(pkP, P, P.root); for (const m of G.D.meshes) dg.add(m); G.scene.add(P.root, dg); G.actor = buildActor(P, G.D, sim, G); G.actor.init(); G.sh.dyn.add(P.sroot, ...G.D.shadow); G.garland = buildGarland(G); G.scene.add(G.garland.group); G.cam = buildCam(G); G.MEANING = MEANING; G.play = buildPlay(G); if (!SHOT || Q.has('intro')) { G.cam.intro = 1; G.cam.yaw = Math.PI * 2 - .32; G.play.idle = -1.5; G.actor.greet(); }
  G.step(1 / 60); G.T = T; G.U = U; G.PAL = PAL; await prime(); window.__game = G; G.ready = true; G.render(); if (SHOT) veil(0); else requestAnimationFrame(loop);
}
/* 準備: あとから初めて現れる物（桜・つぼみ・とける彫刻・雪の結晶・髪の花・蝶・氷のうしろの姿）も、幕の下で本番と同じ板へ1度だけ描いておく。現れた瞬間に引っかからない */
async function prime() { const back = [], set = (o, k, v) => { if (o[k] !== v) { const u = o[k]; back.push(() => o[k] = u); o[k] = v; } }; const each = () => { for (const s of [G.scene, G.sh.dyn]) s.traverse(o => { set(o, 'visible', true); if (o.isMesh || o.isPoints || o.isLine) { set(o, 'frustumCulled', false); const g = o.geometry; if (g.isInstancedBufferGeometry && !(g.instanceCount > 0)) set(g, 'instanceCount', 1); if (o.isInstancedMesh && !o.count) set(o, 'count', 1); } }); };
  try { each(); /* 絵の計算の組み立ては、できる機械では裏で進める（幕の雪の結晶が回り続ける） */ if (r.extensions.has('KHR_parallel_shader_compile') && !SHOT) { r.setRenderTarget(rt); await Promise.race([Promise.all([r.compileAsync(G.scene, camera), r.compileAsync(G.sh.dyn, G.sh.cam)]), new Promise(f => setTimeout(f, 6000))]); r.setRenderTarget(null); }
    fr = 0; G.priming = 1; G.render(); G.priming = 0; const gl = r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } catch (e) { console.error(e); } G.priming = 0; while (back.length) back.pop()(); G.hit(innerWidth / 2, innerHeight / 2); fr = 0; }
/* 操作: タップ=さわる・歩く、押し続ける=指の下へ歩く、ドラッグ=見回す（touch.js） */
const touch = G.finger = buildTouch(cv, G); for (const n of ['contextmenu', 'touchstart', 'touchmove', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.cancelable && e.preventDefault(), { passive: false }); document.addEventListener('touchend', () => G.audio && G.audio.start());
const turn = () => { if (G.ready && (innerWidth !== sw || innerHeight !== sh || devicePixelRatio !== sp)) { touch.clear(); size(); return true; } }; addEventListener('resize', () => SHOT && turn());
/* 画面を離れる・戻る: 音を止め、戻ったら時間を飛ばさずに続きから */
const away = () => { const h = document.hidden; if (h) { touch.clear(); try { G.play && G.play.save && G.play.save(); } catch (e) { } } last = 0; pace && pace.reset(1200); G.audio && G.audio.mute(h); }; document.addEventListener('visibilitychange', away); addEventListener('pageshow', e => e.persisted && away());
/* 毎コマ: 進めて、描いて、1コマの時間から細かさを決める（pace.js） */
let last = 0, up = 0; function loop(now = 0) { if (lost) return; requestAnimationFrame(loop); if (document.hidden) { last = 0; return; } turn(); if (!last || now < last) last = now; const ms = now - last; last = now; touch.step(ms); /* 遅い端末でも動きが遅くならないよう、長いコマは2回に分けて進める */ const dt = Math.min(.1, ms / 1000); if (dt > .034) { G.step(dt / 2); G.step(dt / 2); } else if (dt > 0) G.step(dt);
  G.render(); /* 幕の下で数コマ動かし、なめらかに回りはじめてから幕を上げる */ if (up < 4 && ++up == 4) veil(0); if (ms <= 0) return; if (pace.push(ms, !G.finger.look && !G.cam.cine && !(G.cam.intro > 0) && G.actor.speed < .2)) { G.res = pace.res; todo = 3; } G.ms = pace.ms; }
start().catch(e => { console.error(e); window.__err = String(e && e.stack || e); if (!SHOT) revive(); });
