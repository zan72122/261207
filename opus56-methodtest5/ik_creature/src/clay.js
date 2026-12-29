// 造形確認用の粘土表示（納品物ではない）
import * as THREE from 'three'; import { gunzip, parseBin, partGeo } from './load.js'; import { DeerPose } from './core/deerpose.js'; import { bindMatrices, BONES } from './core/rig.js'; import { mainPath } from './core/path.js';
window.clay = async (o) => {
  const bin = parseBin(await gunzip(new Uint8Array(await (await fetch(o.bin)).arrayBuffer())));
  const W = o.w, H = o.h, C = o.cols, R = Math.ceil(o.views.length / C), r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W * C, H * R); document.body.style.margin = 0; document.body.appendChild(r.domElement); r.setScissorTest(true);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(o.bg ?? 0xb9bcc0); sc.add(new THREE.HemisphereLight(0xffffff, 0x807468, 1.4)); const d = new THREE.DirectionalLight(0xffffff, 2.4); sc.add(d); sc.add(d.target);
  const bones = BONES.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), sk = new THREE.Skeleton(bones, bindMatrices().map(m => m.invert()));
  for (const n of (o.parts || Object.keys(bin.meta.parts))) { const g = partGeo(bin, n), col = { antler: 0x8d7a62, hoof: 0x3a3532, eye: 0x15100c }[n] || 0xa9866a; const mat = new THREE.MeshStandardMaterial({ color: o.tags ? 0xffffff : col, roughness: .75, side: THREE.DoubleSide });
    if (o.tags && g.attributes.tagA) mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tagA,tagB;attribute vec3 aFlow;varying vec4 vA,vB;varying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=tagA;vB=tagB;vF=aFlow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vA,vB;varying vec3 vF;').replace('#include <color_fragment>', `diffuseColor.rgb=${o.tags};`); };
    if (g.attributes.color && !o.gray) { mat.vertexColors = true; mat.color.set(0xffffff); g.attributes.color.gamma = 1; }
    if (o.static && n === 'skin') for (const e of ['eyeL', 'eyeR']) { const q = bin.meta[e], k = new THREE.Mesh(new THREE.SphereGeometry(q[3], 32, 24), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: .2 })); k.position.set(q[0], q[1], q[2]); sc.add(k); const r = new THREE.Mesh(new THREE.SphereGeometry(q[3] * .5, 32, 24), new THREE.MeshStandardMaterial({ color: 0x35261a, roughness: .2 })); r.position.set(q[0] + q[3] * .56, q[1], q[2]); sc.add(r); }
    const m = g.attributes.skinIndex && !o.static ? new THREE.SkinnedMesh(g, mat) : new THREE.Mesh(g, mat); if (m.isSkinnedMesh) { m.bind(sk, new THREE.Matrix4()); m.bindMode = 'detached'; } m.frustumCulled = false; sc.add(m); }
  const pose = o.views.some(v => v.g !== undefined) ? new DeerPose(mainPath) : null, B = bindMatrices(); const cam = new THREE.PerspectiveCamera();
  o.views.forEach((v, i) => {
    let M = B, off = new THREE.Matrix4(); if (v.g !== undefined) { pose.solve(v.g); const inv = pose.T.clone().invert(), t = new THREE.Matrix4().makeTranslation(.16, 1.35, 0); M = pose.M.map(m => t.clone().multiply(inv).multiply(m)); }
    M.forEach((m, k) => bones[k].matrixWorld.copy(m)); sk.update();
    const t = new THREE.Vector3(...v.t), a = v.az * Math.PI / 180, e = (v.el || 0) * Math.PI / 180, D = v.d; cam.fov = v.fov || 18; cam.aspect = W / H; cam.near = .05; cam.far = 80; cam.position.set(t.x + D * Math.cos(e) * Math.sin(a), t.y + D * Math.sin(e), t.z + D * Math.cos(e) * Math.cos(a)); cam.lookAt(t); cam.updateProjectionMatrix();
    d.position.copy(cam.position).add(new THREE.Vector3(-D * .5 * Math.cos(a), D * .8, D * .5 * Math.sin(a))); d.target.position.copy(t); d.target.updateMatrixWorld();
    const x = (i % C) * W, y = (R - 1 - Math.floor(i / C)) * H; r.setViewport(x, y, W, H); r.setScissor(x, y, W, H); r.render(sc, cam);
  }); return true;
};
