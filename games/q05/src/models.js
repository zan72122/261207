// 造形データの読み込み。1つのバイナリから BufferGeometry / SkinnedMesh を組み立てる
import * as THREE from 'three';
import head from './assets/models.json';
import bin from './assets/models.bin';

const buf = bin.buffer, base = bin.byteOffset;
const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
const cache = {};
export function geom(name) {
  if (cache[name]) return cache[name];
  const e = head.find(h => h.name === name), g = new THREE.BufferGeometry(), n = e.nv;
  const p = new Int16Array(buf, base + e.p, n * 4), P = new Float32Array(n * 3), C = new Uint16Array(n * 4), c = new Uint8Array(buf, base + e.c, n * 4);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 4 + k] / 32767 * e.sc[k] + e.ce[k]; C[i * 4 + k] = lin[c[i * 4 + k]] * 65535; }
  for (let i = 0; i < n; i++) C[i * 4 + 3] = c[i * 4 + 3] * 257;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, base + e.n, n * 4).slice(), 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(C, 4, true));
  g.setIndex(new THREE.BufferAttribute(e.i32 ? new Uint32Array(buf, base + e.i, e.ni) : new Uint16Array(buf, base + e.i, e.ni), 1));
  if (e.bones) {
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, base + e.si, n * 4).slice(), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, base + e.sw, n * 4).slice(), 4, true));
  }
  g.computeBoundingSphere(); g.userData = e; return cache[name] = g;
}
const eyeG = new THREE.SphereGeometry(1, 20, 14), eyeM = new THREE.MeshStandardMaterial({ color: '#1c1420', roughness: .12, metalness: 0, envMapIntensity: 1.2 });
const glM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.22, 1.15) });
// うれしいときの目：上に弓なりの線
const arcG = new THREE.TorusGeometry(.80, .20, 10, 24, Math.PI * .92); arcG.rotateZ(Math.PI * .04); arcG.translate(0, -.32, 0); const arcM = new THREE.MeshStandardMaterial({ color: '#1c1420', roughness: .4 });
export function creature(name, mat) {
  const g = geom(name), e = g.userData, root = new THREE.Group(), bones = {}, arr = []; let mesh;
  if (e.bones) {
    e.bones.forEach(([nm, par, piv]) => { const b = new THREE.Bone(); b.name = nm; const q = par >= 0 ? e.bones[par][2] : [0, 0, 0]; b.position.set(piv[0] - q[0], piv[1] - q[1], piv[2] - q[2]); b.userData.rest = b.position.clone(); bones[nm] = b; arr.push(b); if (par >= 0) arr[par].add(b); });
    mesh = new THREE.SkinnedMesh(g, mat); mesh.add(arr[0]); mesh.bind(new THREE.Skeleton(arr)); mesh.frustumCulled = false;
  } else mesh = new THREE.Mesh(g, mat);
  mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); root.userData = { bones, mesh, eyes: [], marks: e.marks || {} };
  for (const [bn, x, y, z, r] of (e.marks?.eyes || [])) {
    const piv = e.bones.find(b => b[0] === bn)[2], eye = new THREE.Group(); eye.position.set(x - piv[0], y - piv[1], z - piv[2]);
    const s = Math.sign(x) || 1, ball = new THREE.Mesh(eyeG, eyeM); ball.scale.setScalar(r); eye.add(ball);
    const hl = new THREE.Mesh(eyeG, glM); hl.scale.set(r * .30, r * .30, r * .16);
    const dir = new THREE.Vector3(name === 'dolphin' || name === 'gull' || name === 'fish' ? s * .82 : (name === 'whale' ? s * .55 : -.22 + s * .10), .46, name === 'dolphin' || name === 'gull' || name === 'fish' ? .30 : .80).normalize();
    hl.position.copy(dir).multiplyScalar(r * .93); hl.lookAt(dir.clone().multiplyScalar(9)); eye.add(hl);
    const h2 = new THREE.Mesh(eyeG, glM); h2.scale.set(r * .13, r * .13, r * .07); const d2 = dir.clone().add(new THREE.Vector3(.35, -.75, 0)).normalize(); h2.position.copy(d2).multiplyScalar(r * .95); eye.add(h2);
    const fd = (name === 'dolphin' || name === 'gull' || name === 'fish' ? new THREE.Vector3(s, .12, .25) : name === 'whale' ? new THREE.Vector3(s * .85, .35, .40) : name === 'turtle' ? new THREE.Vector3(s * .55, .25, .8) : new THREE.Vector3(s * .10, .08, 1)).normalize();
    const arc = new THREE.Mesh(arcG, arcM); arc.scale.set(r, r, name === 'whale' ? r * .6 : r); arc.position.copy(fd).multiplyScalar(r * (name === 'whale' ? .50 : .74)); arc.lookAt(fd.clone().multiplyScalar(r * 9)); arc.visible = false; eye.add(arc);
    eye.userData = { r, ball, hl, h2, arc }; bones[bn].add(eye); root.userData.eyes.push(eye);
  }
  return root;
}
