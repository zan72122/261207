// main.js — 仮の最小版: 焼き込みの見た目を確かめる
import * as THREE from 'three';
import { U, mat } from './glsl.js';
import { loadAll, setup } from './assets.js';
import { worldMat } from './world.js';
import { princessMat, PU } from './princess.js';
import { Post } from './post.js';
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const cv = $('#c'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.setPixelRatio(1);
const G = window.__game = { G: { ready: false } };
const A = await loadAll(p => { $('#ring').style.strokeDashoffset = 283 * (1 - p); }); const W = setup(A), D = W.D;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .06, 9000); cam.up.set(0, 0, 1); const wm = worldMat(W.OW, W.D.ids.lastIndexOf('core.ground')); 
for (const m of A.world) { const q = new THREE.Mesh(m.geometry, wm); q.position.copy(m.position); q.scale.copy(m.scale); q.updateMatrix(); q.matrixAutoUpdate = false; q.name = m.name; scene.add(q); }
const pr = new THREE.Group(); scene.add(pr); for (const m of A.prin) { const q = new THREE.Mesh(m.geometry, princessMat(m.matrix.clone(), m.name === 'body')); q.frustumCulled = false; q.name = m.name; (m.name === 'fox' ? scene : pr).add(q); q.userData.org = 1; }
const skyM = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat({ vs: `out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(uCam+position,1.);}`, fs: `in vec3 vD;void main(){oC=vec4(sky(normalize(vD)),1.);}`, opts: { side: THREE.BackSide, depthWrite: false } })); skyM.frustumCulled = false; skyM.renderOrder = 9; scene.add(skyM);
const wat = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat({ vs: `out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fs: `in vec3 vP;void main(){vec3 V=normalize(vP-uCam);vec3 r=vec3(V.xy,-V.z);oC=vec4(haze(sky(normalize(r))*.75,vP),1.);}` })); scene.add(wat);
const post = new Post(R);
G.setLights = (l, c) => { for (let i = 1; i < 256; i++) { const s = D.slots[i]; if (s) W.sl.set([s[1] * l, s[2] * l, s[3] * l, l], i * 4); } U.tSlots.value.needsUpdate = true; for (let i = 0; i < W.n; i++) { W.st[i * 4] = D.obj[i][0] >= 0 ? 255 * c : 0; W.st[i * 4 + 1] = 255 * l; } U.tObj.value.needsUpdate = true; };
G.shot = (w, h, p, t, f, ex = 1) => { R.setSize(w, h, false); cam.aspect = w / h; cam.fov = f; cam.position.set(...p); cam.lookAt(...t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); post.size(w, h, 4); post.final.uniforms.ex.value = ex; post.render(scene, cam); return post.info; };
G.setLights(1, 0); pr.position.set(.62, 0, D.targets[0].p[2] - 2.5); PU.uLp.value.set(.46, -.24, 34.74); G.D = D; G.U = U; G.PU = PU; G.pr = pr; G.G.ready = true; $('#load').classList.add('gone');
