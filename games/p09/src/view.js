// 造形の確認用
import * as THREE from 'three';
import { uber, depthMat, makeNoise, U, staticMesh } from './gfx/uber.js'; import { Post } from './gfx/post.js'; import { Sky } from './gfx/sky.js'; import { shape, rig } from './geo/shapes.js'; import { drawFace } from './actors/face.js';
const r = new THREE.WebGLRenderer({ antialias: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; document.body.append(r.domElement); makeNoise();
const sc = new THREE.Scene(), sky = new Sky(sc, r), cam = new THREE.PerspectiveCamera(30, 1, .1, 900), post = new Post(r); const root = new THREE.Group(); sc.add(root);
const fl = new THREE.Mesh(new THREE.CircleGeometry(12, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8ddd8 })); fl.receiveShadow = true; sc.add(fl); sky.sea.visible = false;
window.view = (o) => { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); post.size(w, h); root.clear(); fl.visible = o.floor ?? true; sky.set(o.t ?? 0); r.toneMapping = 0;
  o.items.forEach(([n, x, z, ry = 0]) => { let m; if (['princess'].includes(n)) { const f = { uFace: { value: drawFace() }, uFaceO: { value: new THREE.Vector2(0, .5) } }; m = rig(n, uber({ P_FACE: 1, P_PRIN: 1 }, f), depthMat()); } else if (/isl|cum|tree/.test(n)) m = staticMesh(shape(n)); else m = rig(n, uber(), depthMat()); m.position.x = x; m.position.z = z; m.rotation.y = ry; root.add(m); });
  cam.position.set(...o.cam); cam.fov = o.fov || 30; cam.aspect = w / h; cam.updateProjectionMatrix(); cam.lookAt(...o.look); sky.follow(new THREE.Vector3(o.look[0], 0, o.look[2])); post.fin.uniforms.exposure.value = sky.exposure; post.render(sc, cam); post.render(sc, cam); return { calls: post.calls, tris: post.tris }; };
