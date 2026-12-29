// main.js — 起動・読み込み・毎コマの流れ・画質の自動調整
import * as THREE from 'three';
import { U } from './shade.js'; import { Fetcher } from './load.js'; import { TexBaker } from './astc.js'; import { World } from './world.js'; import { Post } from './post.js'; import { makeSky } from './sky.js'; import { noiseTex } from './noise.js'; import { makeSpring } from './spring.js'; import { Veg } from './veg.js';
const Q = new URLSearchParams(location.search), DEV = Q.has('dev'), canvas = document.getElementById('c');
THREE.ColorManagement.enabled = false;
const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: DEV }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.sortObjects = true; r.info.autoReset = false;
r.setClearColor(new THREE.Color(.35, .38, .46), 1);
const post = new Post(r), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(43, 1, .12, 4000); scene.matrixWorldAutoUpdate = true;
const F = new Fetcher('assets/'); const G = window.__g = { THREE, U, r, cam, scene, post, F, ready: false };
async function boot() {
  const tb = new TexBaker(r), json = async n => JSON.parse(new TextDecoder().decode(await F.bytes(n))); F.want = 62e6;
  const [W, M] = await Promise.all([json('world.json'), json('mech.json')]); const tex = { pages: [], far: [] }; const aniso = 4;
  const T = async (n, o) => tb.make(await F.image(n), o); let bytes = 0;
  const near = F.bytes('near.bin'), mid = F.bytes('mid.bin'), far = F.bytes('far.bin');
  tex.sky = await T('sky.webp', { repeatS: true, mips: true, levels: 5 }); const env = await T('env.webp', { compress: false, repeatS: true }); U.uEnv.value = env; U.uLeaf.value = await T('leaf.webp', { compress: false, levels: 7, aniso }); U.uTexN.value = noiseTex();
  for (let i = 0; i < 2; i++) tex.far[i] = await T(`far${i}.webp`, { levels: 5, aniso });
  for (let i = 0; i < W.pages; i++) { try { tex.pages[i] = await T(`page${i}.webp`, { levels: 6, aniso }); } catch (e) { if (!DEV) throw e; tex.pages[i] = tex.pages[0]; } bytes += tex.pages[i].userData.bytes; }
  const w = G.world = new World(r, W, M, tex); const bufs = [await near, await mid, await far]; for (const c of W.chunks) await w.addChunk(c, bufs[c.f]); scene.add(w.group); const sp = G.spring = makeSpring(); scene.add(sp.mesh); const vg = G.veg = new Veg(await F.bytes('veg.bin')); scene.add(vg.group); const sky = G.sky = makeSky(tex.sky); scene.add(sky); G.texBytes = bytes; G.ready = true;
}
function size() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, G.dpr || 2); r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(Math.floor(w * d), Math.floor(h * d), 4); }
addEventListener('resize', size); size();
G.draw = () => { cam.updateMatrixWorld(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld); G.world.flush(); G.veg.update(cam.position); G.tris = G.world.setPass('main', cam); G.sky.userData.update(cam); r.info.reset(); post.begin(); r.clear(); r.render(scene, cam); post.end(); };
G.view = (p, t, fov = 43) => { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...t); G.draw(); r.getContext().finish(); return { calls: r.info.render.calls, tris: G.tris }; };
boot().catch(e => { console.error(e); G.err = String(e.stack || e); });
