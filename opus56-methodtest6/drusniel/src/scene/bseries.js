// Reads a building set of the B series (geometry with colour in its vertices, no maps) into this scene's own light,
// so that both kinds of building can be judged under one sun. The files stay where they are; nothing is copied here.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/jsm/libs/meshopt_decoder.module.js';

const read = {
  // harbour: 6-bit colour under a square root, a share of open sky in _a0.x, a material number in _a2.w
  b4(g) { const c = g.attributes.color, a0 = g.attributes._a0, a2 = g.attributes._a2, n = c.count, rgb = new Float32Array(n * 3), sky = new Float32Array(n), rough = new Float32Array(n), glow = new Float32Array(n); const sq = (v) => (v * 255 / 63) ** 2; for (let i = 0; i < n; i++) { rgb.set([sq(c.getX(i)), sq(c.getY(i)), sq(c.getZ(i))], i * 3); sky[i] = Math.min(1, sq(a0.getX(i)) * 2); const m = Math.round(a2.getW(i) * 255) % 32; rough[i] = m === 13 ? 0.15 : 0.85; } return { rgb, sky, rough, glow }; },
  // palace: colour under a square root, sun in the alpha, (gloss, sheen, sway, glow) in _param
  b2(g) { const c = g.attributes.color, p = g.attributes._param, n = c.count, rgb = new Float32Array(n * 3), sky = new Float32Array(n).fill(1), rough = new Float32Array(n).fill(0.6); for (let i = 0; i < n; i++) { const r = c.getX(i), a = c.getY(i), b = c.getZ(i); rgb.set([r * r, a * a, b * b], i * 3); if (p) rough[i] = 1 - 0.7 * p.getX(i); } return { rgb, sky, rough }; }
};

export async function loadB(url, kind, { nodes = /./, clip = null, cut = null } = {}) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder); const gltf = await loader.loadAsync(url), group = new THREE.Group(); gltf.scene.updateMatrixWorld(true); let tris = 0; const picked = [];
  gltf.scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && nodes.test(o.name) && o.geometry.attributes.color) picked.push(o); });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.onBeforeCompile = (s) => { s.vertexShader = 'attribute float sky; attribute float rough; varying float vSky; varying float vRough;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSky = sky; vRough = rough;'); s.fragmentShader = 'varying float vSky; varying float vRough;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRough;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vSky; reflectedLight.indirectSpecular *= vSky;'); };
  for (const o of picked) { const g = o.geometry, d = read[kind](g), h = new THREE.BufferGeometry(); h.setIndex(g.index); h.setAttribute('position', g.attributes.position); h.setAttribute('normal', g.attributes.normal); h.setAttribute('color', new THREE.BufferAttribute(d.rgb, 3)); h.setAttribute('sky', new THREE.BufferAttribute(d.sky, 1)); h.setAttribute('rough', new THREE.BufferAttribute(d.rough, 1));
    if (clip || cut) { const p = h.attributes.position, v = new THREE.Vector3(), old = h.index.array, keep = []; for (let i = 0; i < old.length; i += 3) { let c = [0, 0, 0]; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, old[i + k]).applyMatrix4(o.matrixWorld); c[0] += v.x / 3; c[1] += v.y / 3; c[2] += v.z / 3; } const within = (box) => c.every((x, k) => x > box[k] && x < box[k + 3]); if ((!clip || within(clip)) && !(cut && within(cut))) keep.push(old[i], old[i + 1], old[i + 2]); } h.setIndex(keep); }
    const m = new THREE.Mesh(h, mat); m.applyMatrix4(o.matrixWorld); m.castShadow = m.receiveShadow = true; m.name = o.name; group.add(m); tris += h.index.count / 3; }
  return { group, tris, names: picked.map((o) => o.name) };
}
