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
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
const cv = document.getElementById('c'), r = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT, stencil: false, depth: false });
r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.info.autoReset = false;
const camera = new T.PerspectiveCamera(48, 1, .08, 40), G = { time: 0, scene: new T.Scene(), res: 1, camera, r }; let rt, post, W = 1, H = 1;
function size() { const p = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, k = SHOT ? p : Math.min(p, 1.5) * G.res; r.setPixelRatio(1); r.setSize(Math.round(w * k), Math.round(h * k), false); W = r.domElement.width; H = r.domElement.height; rt && rt.dispose(); rt && rt.dispose(); rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }); post.size(W, H); camera.aspect = w / h; camera.updateProjectionMatrix(); }
G.step = dt => { G.time += dt; U.uTime.value = G.time; G.actor.step(dt); G.ground.step(dt); G.probe(G.actor.x, 1.15, G.actor.z, U.uSH.value); };
G.render = () => { U.uTime.value = G.time; if (G.P) G.P.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / H; r.info.reset(); G.sh.render(); ENCU.value = 1; r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(); r.render(G.scene, camera); post.render(rt, camera); r.setRenderTarget(null); };
async function start() {
  const pkR = await loadPack('room'); U.uN3.value = noise3(); U.uSn.value = snowTex(); G.probe = setProbe(pkR); post = buildPost(r); G.sh = buildShadow(r);
  G.room = buildRoom(pkR); G.scene.add(G.room.group); G.ground = buildGround(pkR); G.scene.add(G.ground.group); for (const s of G.room.shadow) G.sh.stat.add(s); G.sh.bake(); G.sh.render(); G.probe(0, 1.2, 1, U.uSH.value);
  bakeEnv(r, G.scene, [G.ground.water]); size();
  const [pkP, sim] = await Promise.all([loadPack('princess'), loadSim()]); G.occ = U.uOcc.value; G.solids = [...G.room.pilB.map(p => ({ x: p.x, z: p.z, r: p.r * 1.1 })), ...SPOTS.map(s => ({ x: s.x, z: s.z, r: s.R, s: s.n }))]; G.occ[2].set(0, -50, 0, .01);
  const P = G.P = buildPrincess(pkP), dg = new T.Group(); G.D = buildDress(pkP, P, P.root); for (const m of G.D.meshes) dg.add(m); G.scene.add(P.root, dg); G.actor = buildActor(P, G.D, sim, G); G.actor.init(); G.sh.dyn.add(P.sroot, ...G.D.shadow);
  camera.position.set(0, 1.75, 6); camera.lookAt(0, 1.3, -2); G.T = T; G.U = U; G.PAL = PAL; window.__game = G; G.ready = true; G.render(); document.getElementById('wait').style.opacity = 0;
}
start().catch(e => { console.error(e); window.__err = String(e && e.stack || e); });
