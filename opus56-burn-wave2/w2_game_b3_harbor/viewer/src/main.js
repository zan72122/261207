// main.js — 起動・描画の順番・操作。遊びの中身は game.js
import * as THREE from 'three';
import { U } from './glsl.js';
import { loadAll, setup, imgTex, pixels } from './assets.js';
import { worldMat, pickMat } from './world.js';
import { princessMat, PU } from './princess.js';
import { Post } from './post.js';
import { skyMesh, farMat, FU, Sea } from './sea.js';
import { snowfall, Chunks, Mounds, Motes, smoke, Beam } from './fx.js';
import { Nav } from './nav.js';
import { Sound } from './audio.js';
import { Game } from './game.js';
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s), TEST = Q.has('test');
const G = window.__game = { G: { ready: false }, err: null };
const cv = $('#c');
async function boot() {
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.setPixelRatio(1); R.info.autoReset = false;
  const A = await loadAll(p => { $('#ring').style.strokeDashoffset = 283 * (1 - p); }); const W = setup(A), D = W.D, nav = new Nav(D, pixels(A.walk), pixels(A.camv));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 1, .2, 9000); cam.up.set(0, 0, 1); cam.matrixAutoUpdate = true; scene.matrixAutoUpdate = false;
  const add = (o, refl) => { scene.add(o); if (refl) o.traverse(q => q.layers.enable(1)); return o; };
  // 町(動かない塊)と船。z 上のまま描く
  const wm = worldMat(W.OW, D.ids.lastIndexOf('core.ground')), pm = pickMat(W.OW), world = []; U.uShipId.value.set(D.ids.indexOf('harbor.ship1#0'), D.ids.indexOf('harbor.ship2#0'));
  for (const m of A.world) { const q = new THREE.Mesh(m.geometry, wm); q.position.copy(m.position); q.scale.copy(m.scale); q.updateMatrix(); q.matrixAutoUpdate = false; q.name = m.name; q.geometry.computeBoundingSphere(); const b = q.geometry.boundingSphere, y = q.position.y + b.center.y * q.scale.y; if (q.name.startsWith('ship')) q.frustumCulled = false; add(q, y > 188 && q.position.z < 30); world.push(q); }
  const fm = farMat(); if (A.pano.every(Boolean)) { [FU.tPA, FU.tPAL, FU.tPB, FU.tPBL].forEach((u, i) => { u.value = imgTex(A.pano[i], true, 4); u.value.wrapS = THREE.ClampToEdgeWrapping; }); FU.uHasP.value = 1; } fm.uniforms = { ...fm.uniforms, ...FU }; FU.uVA.value.set(...D.view.a); FU.uVB.value.set(...D.view.b); for (const m of A.far) { const q = new THREE.Mesh(m.geometry, fm); q.position.copy(m.position); q.scale.copy(m.scale); q.updateMatrix(); q.matrixAutoUpdate = false; add(q, true); }
  add(skyMesh(), true); const sea = new Sea(); add(sea.mesh);
  // 姫(体・手灯り)と子ぎつね
  const pr = new THREE.Group(), fox = new THREE.Group(), lan = new THREE.Group(); lan.position.set(-.1564, -.2437, 34.84 - D.z0); pr.add(lan); add(pr); add(fox); for (const m of A.prin) { const q = new THREE.Mesh(m.geometry, princessMat(m.matrix.clone(), m.name === 'body')); q.frustumCulled = false; q.name = m.name; q.renderOrder = -1; (m.name === 'fox' ? fox : m.name === 'lantern' ? lan : pr).add(q); }
  // 粒
  const fx = { snow: snowfall(), chunks: new Chunks(), mounds: new Mounds(), motes: new Motes(), smoke: smoke(D.chimneys.map(c => [...c, Math.random()]), W.OW), beam: new Beam(D.beam) }; add(fx.snow); add(fx.chunks.mesh); add(fx.mounds.mesh); add(fx.motes.mesh); add(fx.smoke); add(fx.beam.mesh, true);
  const post = new Post(R), snd = new Sound(); let vw = 1, vh = 1, scale = .74, rw = 1, rh = 1, dpr = 1;
  const resize = (force) => { vw = Math.max(2, innerWidth); vh = Math.max(2, innerHeight); dpr = Math.min(devicePixelRatio || 1, 2); const k = TEST ? 1 : dpr * scale; const a = Math.round(vw * k), b = Math.round(vh * k); if (a === rw && b === rh && !force) return; rw = a; rh = b; R.setSize(rw, rh, false); post.size(rw, rh, TEST ? 0 : 4); U.uRes.value.set(rw, rh); sea.size(Math.max(64, rw * .36 | 0), Math.max(48, rh * .36 | 0)); cam.aspect = vw / vh; cam.updateProjectionMatrix(); }; resize(true); addEventListener('resize', () => resize());
  // 指の下にある物: 指のまわりだけを、番号の色で小さく描いて読む
  const PW = 45, prt = new THREE.WebGLRenderTarget(PW, PW, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthBuffer: true }), pbuf = new Uint8Array(PW * PW * 4), pcam = new THREE.PerspectiveCamera(); const rayc = new THREE.Vector3();
  const pick = (x, y) => { // CSS 画素。戻り: [{id, d(指からのずれ), dist, p}] 物ごとに一番近い1点
    const S = 3; pcam.copy(cam); pcam.setViewOffset(vw, vh, x - PW * S / 2 / 1.5, y - PW * S / 2 / 1.5, PW * S / 1.5, PW * S / 1.5); pcam.updateProjectionMatrix(); pcam.updateMatrixWorld(); const hid = scene.children.filter(o => !world.includes(o) && o.visible); hid.forEach(o => o.visible = false); scene.overrideMaterial = pm; const cc = new THREE.Color(); R.getClearColor(cc); const ca = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(prt); R.clear(); R.render(scene, pcam); R.readRenderTargetPixels(prt, 0, 0, PW, PW, pbuf); scene.overrideMaterial = null; R.setClearColor(cc, ca); hid.forEach(o => o.visible = true); R.setRenderTarget(null);
    const M = new Map(), c = (PW - 1) / 2; for (let j = 0; j < PW; j++) for (let i = 0; i < PW; i++) { const o = (j * PW + i) * 4, id = pbuf[o] * 256 + pbuf[o + 1] - 1; if (id < 0) continue; const dx = (i - c) * S / 1.5, dy = (c - j) * S / 1.5, r = Math.hypot(dx, dy); if (r > 45) continue; const q = M.get(id); if (!q) M.set(id, { id, d: r, n: 1, dist: 2 ** ((pbuf[o + 2] * 256 + pbuf[o + 3]) / 65535 * 14) - 1, sx: x + dx, sy: y + dy }); else { q.n++; if (r < q.d) { q.d = r; q.dist = 2 ** ((pbuf[o + 2] * 256 + pbuf[o + 3]) / 65535 * 14) - 1; q.sx = x + dx; q.sy = y + dy; } } }
    const L = [...M.values()].sort((a, b) => a.d - b.d); for (const q of L) { const d = ray(q.sx, q.sy); q.p = [cam.position.x + d.x * q.dist, cam.position.y + d.y * q.dist, cam.position.z + d.z * q.dist]; } return L; };
  const idmap = (w, h) => { // 検査用: 画面ぜんたいの物の番号
    const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }), buf = new Uint8Array(w * h * 4), hid = scene.children.filter(o => !world.includes(o) && o.visible); hid.forEach(o => o.visible = false); scene.overrideMaterial = pm; U.uCam.value.copy(cam.position); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, buf); scene.overrideMaterial = null; R.setClearColor(0, 1); hid.forEach(o => o.visible = true); R.setRenderTarget(null); rt.dispose(); const o = new Int32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = buf[i * 4] * 256 + buf[i * 4 + 1] - 1; o.depth = (i, j) => 2 ** ((buf[(j * w + i) * 4 + 2] * 256 + buf[(j * w + i) * 4 + 3]) / 65535 * 14) - 1; return o; };
  const ray = (x, y) => new THREE.Vector3(x / vw * 2 - 1, 1 - y / vh * 2, .5).unproject(cam).sub(cam.position).normalize();
  const proj = p => { rayc.set(...p).applyMatrix4(cam.matrixWorldInverse); const front = rayc.z < -.05, z = -rayc.z; rayc.applyMatrix4(cam.projectionMatrix); return { x: (rayc.x * .5 + .5) * vw, y: (.5 - rayc.y * .5) * vh, front, z }; };
  const view = () => [vw, vh];
  const g = new Game({ W, D, nav, cam, pr, lan, fox, fx, snd, sea, post, PU, FU, U, pick, ray, proj, view, $, TEST });
  // --- 操作: 1本指でなぞる=見まわす、さわる=はらう・すすむ、2本指=近づく
  const T = new Map(); let pinch = 0;
  // 置いたままの指(持つ手の親指など)は数えない。2本とも動いた時だけ寄り引き。動かずに離れた指は、ほかに指があっても「さわった」
  cv.addEventListener('pointerdown', e => { snd.unlock(); try { cv.setPointerCapture(e.pointerId); } catch { /* 合成イベント */ } T.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mv: 0, t0: performance.now(), multi: T.size > 0, first: !T.size }); T.forEach(t => { if (T.size > 1) t.multi = true; }); pinch = 0; g.down(); });
  cv.addEventListener('pointermove', e => { const t = T.get(e.pointerId); if (!t) return; const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY; t.mv = Math.max(t.mv, Math.hypot(t.x - t.x0, t.y - t.y0)); const mv = [...T.values()].filter(q => q.mv > 10); if (mv.length > 1) { const [a, b] = mv, d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) g.zoom(pinch / d); pinch = d; g.drag(dx / vh * .5, dy / vh * .5); } else if (t.mv > 14) g.drag(dx / vh, dy / vh); });
  const up = e => { const t = T.get(e.pointerId); if (!t) return; T.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && t.mv <= 14 && (!t.multi || !t.first || performance.now() - t.t0 < 900)) g.tap(t.x0, t.y0); else g.release(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); addEventListener('blur', () => { T.clear(); pinch = 0; });
  cv.addEventListener('wheel', e => { e.preventDefault(); g.zoom(Math.exp(e.deltaY * .0012)); }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  $('#snd').addEventListener('click', () => { snd.unlock(); $('#snd').classList.toggle('off', snd.on); snd.mute(snd.on); }); $('#hint').addEventListener('pointerdown', e => { e.preventDefault(); snd.unlock(); g.turnToHint(); });
  let lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => location.reload());
  let fr = 0; const render = () => { R.info.reset(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); if ((fr++ & 1) === 0 || TEST) sea.reflect(R, scene, cam); post.render(scene, cam); };
  // 重い時は解像度を下げ、余裕があれば戻す
  let last = 0, ema = 16, tq = 0; const loop = t => { requestAnimationFrame(loop); if (lost || document.hidden) { last = t; return; } const ms = last ? t - last : 16; last = t; const dt = Math.min(.05, ms / 1000); g.update(dt); render(); if (ms < 200) ema += (ms - ema) * .06; if (t - tq > 1400) { tq = t; const o = scale; if (ema > 21) scale = Math.max(.42, scale * .88); else if (ema < 17.4 && scale < .84) scale = Math.min(.84, scale * 1.04); if (Math.abs(o - scale) > 1e-3) resize(); } };
  Object.assign(G, { idmap, D, W, nav, cam, scene, R, post, sea, fx, U, PU, FU, pr, lan, fox, snd, g, pick, proj, ray, render, resize, view, step: (dt, n = 1) => { for (let i = 0; i < n; i++) g.update(dt); }, info: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, scale, ema, rw, rh, geo: R.info.memory.geometries, tex: R.info.memory.textures }) });
  g.start(); g.update(.016); render(); $('#load').classList.add('gone'); setTimeout(() => $('#load').remove(), 1900); if (!TEST) requestAnimationFrame(loop); G.G.ready = true;
}
boot().catch(e => { console.error(e); G.err = String(e && e.stack || e); const l = $('#load'); l.classList.add('err'); l.onclick = () => location.reload(); });
