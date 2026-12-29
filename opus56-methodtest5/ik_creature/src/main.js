import * as THREE from 'three'; import { gunzip, parseBin, b64 } from './load.js'; import { U, Shadows, Post, litMat } from './gfx.js'; import { P, Pv, ok } from './oklch.js'; import { Forest, makeEnv } from './forest.js'; import { Deer } from './deer.js'; import { Princess } from './princess.js'; import { PrincessPose, anchorOn } from './core/princesspose.js'; import { DeerPose } from './core/deerpose.js'; import { mainPath } from './core/path.js'; import { groundH } from './core/terrain.js';
const qs = new URLSearchParams(location.search);
export async function boot(o = {}) {
  const get = async n => parseBin(await gunzip(window.__ASSETS ? b64(window.__ASSETS[n]) : new Uint8Array(await (await fetch(n)).arrayBuffer())));
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; document.body.appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .05, 120), sh = new Shadows(r), post = new Post(r); const G = { r, sc, cam, sh, post, THREE, U };
  const cast = (m, k, opt, side) => sh.add(m, k, opt, side);
  G.deer = new Deer(await get('build/deer.bin.gz'), { fur: +(qs.get('fur') ?? 1), cast }); sc.add(G.deer.group); G.pose = new DeerPose(mainPath);
  { const pb = await get('assets/princess_base.bin.gz'); G.pp = new PrincessPose(pb.meta, mainPath, G.pose); G.pp.anchor = anchorOn(G.deer.bin, [.44, 1.27, .25]); G.prin = new Princess(pb, G.pp, cast); sc.add(G.prin.group); }
  U.uSun.value.set(-.50, .50, -.62).normalize(); G.forest = new Forest(cast, +(qs.get('q') ?? 1)); sc.add(G.forest.group); sc.environment = makeEnv(r); sc.background = P('fogDeep', .6);
  sh.render(sc, 2, new THREE.Vector3(0, 0, 0), 27, 70);
  G.size = (w, h, ms) => { r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(w, h, ms); };
  G.tick = (g, t, dt) => { G.pose.solve(g, t); G.pp.solve(G.pose.s, t); if (dt) G.prin.advance(dt, G.pose.legs); };
  G.set = (gc, t = gc * G.pose.period) => { const T = G.pose.period, dt = 1 / 60, n = 130; G.tick(gc - n * dt / T, t - n * dt, 0); G.prin.resetSim(); for (let i = n - 1; i >= 0; i--) G.tick(gc - i * dt / T, t - i * dt, dt); G.pose.solve(gc, t); G.deer.apply(G.pose); G.prin.draw(t); U.uTime.value = t; G.center = new THREE.Vector3().setFromMatrixPosition(G.pose.T); };
  // 視点を鹿の体に合わせて置く（体座標: 前,上,右）
  G.view = (pos, tgt, fov) => { const m = G.pose.T, d = new THREE.Vector3(1, 0, 0).transformDirection(m); d.y = 0; d.normalize(); const q = new THREE.Vector3(-d.z, 0, d.x), c = G.center, y0 = groundH(c.x, c.z), f = v => new THREE.Vector3(c.x - d.x * .16, y0, c.z - d.z * .16).addScaledVector(d, v[0]).addScaledVector(q, v[2]).add(new THREE.Vector3(0, v[1], 0)); cam.position.copy(f(pos)); cam.up.set(0, 1, 0); cam.lookAt(f(tgt)); cam.fov = fov || 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  G.still = (n = 1, exp = 1) => { sh.render(sc, 1, G.center, 3.2, 14); post.P.fin.uExp.value = exp; const w = post.w, h = post.h; for (let i = 0; i < n; i++) { const hx = (b, k) => { let f = 1, x = 0; while (k > 0) { f /= b; x += f * (k % b); k = Math.floor(k / b); } return x; }; U.uJit.value.set(0, 0, n > 1 ? hx(5, i + 1) : 0, n > 1 ? 1 : 0); if (n > 1) cam.setViewOffset(w, h, hx(2, i + 1) - .5, hx(3, i + 1) - .5, w, h); post.accumulate(sc, cam, i); } cam.clearViewOffset(); post.finish(n); };
  window.G = G; return G;
}
if (!window.__noboot) boot().then(() => { window.READY = true; });
