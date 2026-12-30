// 造形の確認台（配布物には入らない）
import * as THREE from 'three'; import { asset } from './load.js'; import { U, Shadows, Post, mat } from './gfx.js'; import { Deer } from './deer.js'; import { Princess } from './princess.js'; import { okv, ok } from './oklch.js'; import { groundH, CELL, GN, X0 } from './core/terrain.js';
const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; document.body.prepend(r.domElement); r.info.autoReset = false;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .05, 100), sh = new Shadows(r), post = new Post(r); sc.background = ok(.72, .04, 170, 1); const G = window.G = { THREE, sc, cam, sh, post, U, r };
{ const g = new THREE.PlaneGeometry(40, 40, 80, 80); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat({ col: false, blob: 1, fs: 'alb=vec3(.16,.22,.07)*(.8+.4*n3(vW*7.));' })); sc.add(m); sh.add(m, 0); }
if (window.__ASSETS['deer']) { G.deer = new Deer(await asset('deer'), sh); sc.add(G.deer.group); G.deer.pose.place(0, 3, 0); }
if (window.__ASSETS['princess']) { G.pr = new Princess(await asset('princess'), sh); sc.add(G.pr.group); G.pr.pose.place(.4, 4.2, 0); }
if (window.__EXTRA) await window.__EXTRA(G);
G.step = (n, f) => { for (let i = 0; i < n; i++) { f?.(i); G.deer?.pose.update(1 / 60); G.pr?.pose.update(1 / 60); G.pr?.sim(1 / 60); G.extra?.(1 / 60); U.uTime.value += 1 / 60; } G.deer?.sync(); G.pr?.sync(); };
G.draw = (w, h, pos, tgt, fov = 30, vol = .35) => { r.setSize(w, h, false); if (post.w !== w || post.h !== h) post.size(w, h, 4); cam.aspect = w / h; cam.fov = fov; cam.position.set(...pos); cam.lookAt(...tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const c = G.focus || G.deer?.pose.P.chest || new THREE.Vector3(); sh.render(0, new THREE.Vector3(), 24, 80); sh.render(1, c, 2.4, 14); post.uV.uVol.value = vol; post.frame(sc, cam); };
window.READY = 1;
