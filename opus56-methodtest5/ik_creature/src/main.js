import * as THREE from 'three'; import { gunzip, parseBin, b64 } from './load.js'; import { U, Shadows, Post } from './gfx.js'; import { P } from './oklch.js'; import { Forest, makeEnv, skyDome } from './forest.js'; import { Deer } from './deer.js'; import { Princess } from './princess.js'; import { PrincessPose, anchorOn } from './core/princesspose.js'; import { DeerPose } from './core/deerpose.js'; import { mainPath } from './core/path.js'; import { groundH } from './core/terrain.js'; import { FootViz, RigViz } from './viz.js';
export const qs = new URLSearchParams(location.search); const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const halton = (b, k) => { let f = 1, x = 0; while (k > 0) { f /= b; x += f * (k % b); k = Math.floor(k / b); } return x; };
export async function boot({ fur = 1, q = 1, sh: [sn, sf] = [2048, 4096], clear = qs.has('clear'), prog = () => {} } = {}) {
  const get = async n => parseBin(await gunzip(window.__ASSETS ? b64(window.__ASSETS[n]) : new Uint8Array(await (await fetch(n)).arrayBuffer()))), nap = async m => { prog(m); await new Promise(r => setTimeout(r, 20)); };
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = true; document.body.prepend(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .05, 120), sh = new Shadows(r, sn, sf), post = new Post(r), G = { r, sc, cam, sh, post, THREE, U, mode: 'ik', nearR: 2.7, T: 1.42 }, cast = (m, k, opt, side) => sh.add(m, k, opt, side);
  U.uSun.value.set(-.50, .50, -.62).normalize();
  await nap('鹿の毛を植えています'); G.deer = new Deer(await get('build/deer.bin.gz'), { fur, cast }); sc.add(G.deer.group); G.pose = new DeerPose(mainPath); G.probe = new DeerPose(mainPath); G.probeB = new DeerPose(mainPath);
  await nap('プリンセスの支度をしています'); { const pb = await get('assets/princess_base.bin.gz'); G.pp = new PrincessPose(pb.meta, mainPath, G.pose); G.pp.anchor = anchorOn(G.deer.bin, [.44, 1.27, .25]); G.prin = new Princess(pb, G.pp, cast); sc.add(G.prin.group); }
  await nap('森を育てています'); G.forest = new Forest(cast, q, clear); sc.add(G.forest.group); sc.environment = makeEnv(r); sc.background = P('fogDeep', .5); G.sky = skyDome(); sc.add(G.sky);
  G.viz = { ik: new FootViz(sc, G.probe, 'ik'), slide: new FootViz(sc, G.probeB, 'slide') }; G.viz.ik.g.visible = G.viz.slide.g.visible = false; G.rig = new RigViz(sc);
  await nap('光を通しています'); sh.render(sc, 2, V(0, 0, 0), 27, 70);
  G.size = (w, h, ms = 4) => { r.setPixelRatio(1); r.setSize(w, h, false); G.vw = w; G.vh = h; cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(w, h, ms); };
  G.solve = (g, t) => G.mode === 'slide' ? G.pose.solveSlide(g, t) : G.pose.solve(g, t);
  // 視線：ときどき互いを見る（時刻だけの関数。G.lk で固定できる）
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, win = (t, T, a, b, e = .7) => { const u = ((t % T) + T) % T; return sm(a, a + e, u) * (1 - sm(b - e, b, u)); };
  G.looks = t => { const L = G.lk || {}, up = win(t, 13, 2.2, 6.2), away = win(t, 13, 8.5, 11), dd = win(t, 13, 4.0, 7.2, 1.1); const p = L.p || [.62 * up - .30 * away, .26 * up], d = L.d || [-.26 * dd + .16 * away, -.05 * dd]; G.pp.look.yaw = p[0]; G.pp.look.pitch = p[1]; G.pp.look.roll = L.pr ?? -.04 * up; G.pose.look = { yaw: d[0], pitch: d[1], roll: 0 }; G.prin.gaze = L.gz ? { yaw: L.gz[0], pitch: L.gz[1] } : { yaw: .20 * up - .12 * away, pitch: .10 * up }; };
  G.tick = (g, t, dt) => { G.looks(t); G.solve(g, t); G.pp.solve(G.pose.s, t); if (dt) G.prin.advance(dt, G.pose.legs); };
  G.sync = (g, t) => { G.g = g; G.t = t; const n = G.deer.apply(G.pose); G.prin.group.visible = !G.solo; if (!G.solo) { G.prin.draw(t); G.prin.capAO(U, n); } U.uTime.value = t; G.center = V(0, 0, 0).setFromMatrixPosition(G.pose.T); const p = mainPath.at(G.pose.s), d = mainPath.dir(G.pose.s, .5); G.org = V(p[0], groundH(p[0], p[1]), p[1]); G.fw = V(d[0], 0, d[1]); G.rt = V(-d[1], 0, d[0]); };
  G.set = (g, t = g * G.T, warm = 130) => { const dt = 1 / 60; if (!G.solo) { G.tick(g - warm * dt / G.T, t - warm * dt, 0); G.prin.resetSim(); for (let i = warm - 1; i >= 0; i--) G.tick(g - i * dt / G.T, t - i * dt, dt); } else { G.looks(t); G.solve(g, t); } G.sync(g, t); };
  G.at = v => G.org.clone().addScaledVector(G.fw, v[0]).addScaledVector(G.rt, v[2]).add(V(0, v[1], 0));                     // 体座標（前,上,右）→ 世界
  G.view = (pos, tgt, fov = 30, world) => { cam.position.copy(world ? V(...pos) : G.at(pos)); const f = 0; cam.position.y = Math.max(cam.position.y, groundH(cam.position.x, cam.position.z) + .06); cam.up.set(0, 1, 0); cam.lookAt(world ? V(...tgt) : G.at(tgt)); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.sky.position.copy(cam.position); };
  // 目標とカメラの間の幹をよける距離（長さ d のうち、手前 near m に掛かる幹だけ見る）
  G.dodge = (t, dir, d, near = 3) => { let m = d; for (const q of G.forest.trees) { const x = q.x - t.x, z = q.z - t.z, h = Math.hypot(dir.x, dir.z) || 1, u = (x * dir.x + z * dir.z) / h, w = Math.abs(x * dir.z - z * dir.x) / h; if (u > .4 && u > d * h - near && u < d * h + q.r * 2 + .4 && w < q.r * 1.7 + .18 + .22 * Math.max(0, d * h - u)) m = Math.min(m, Math.max(1.3, (u - q.r * 2 - .35) / h)); } return m; };
  // 静止画：n 回積算（画素内ずらし＋レンズ上の位置ずらし＋影の回転）
  G.begin = (exp = 1) => { sh.render(sc, 1, G.center.clone().add(V(0, -.2, 0)), G.nearR, 14); post.P.fin.uExp.value = exp; };
  G.sample = (i, n, ap = 0, fd = 5) => { const w = post.w, h = post.h, P0 = cam.position.clone(); U.uJit.value.set(0, 0, n > 1 ? halton(5, i + 1) : 0, n > 1 ? 1 : 0); if (n > 1) cam.setViewOffset(w, h, halton(2, i + 1) - .5, halton(3, i + 1) - .5, w, h); else cam.updateProjectionMatrix();
    if (ap > 0 && n > 1) { const a = halton(7, i + 1) * Math.PI * 2, q = Math.sqrt((i + .5) / n) * ap, dx = Math.cos(a) * q, dy = Math.sin(a) * q, e = cam.matrixWorld.elements, m = cam.projectionMatrix.elements; cam.position.add(V(e[0], e[1], e[2]).multiplyScalar(dx)).add(V(e[4], e[5], e[6]).multiplyScalar(dy)); m[8] -= m[0] * dx / fd; m[9] -= m[5] * dy / fd; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); }
    post.accumulate(sc, cam, i); cam.position.copy(P0); cam.updateMatrixWorld(); };
  G.still = (n = 1, exp = 1, ap = 0, fd = 5) => { G.begin(exp); for (let i = 0; i < n; i++) G.sample(i, n, ap, fd); cam.clearViewOffset(); post.finish(n); };
  window.G = G; return G;
}
