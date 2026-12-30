// 描く部品の選別。
// 1) 神殿の石は 6m ごとに区切り、画面に入る区切りだけを描く
// 2) 姫を隠している部品だけを「透かす材質」で描く。ほかは透かし処理のない材質にして、
//    iPad の GPU の「隠れた面を先に捨てる」働きを止めない
import * as THREE from 'three';
const V3 = THREE.Vector3, CZ = 6, R = 1.55; // R：透かす筒の最大半径（shared.js の SEE と合わせる）
export function split(mesh) {
  const g = mesh.geometry, ix = g.index.array, p = g.attributes.position.array, n = ix.length / 3, key = new Int32Array(n), cnt = new Map();
  for (let i = 0; i < n; i++) { const a = ix[i * 3] * 3, b = ix[i * 3 + 1] * 3, c = ix[i * 3 + 2] * 3, x = (p[a] + p[b] + p[c]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3; const k = Math.floor((z + 300) / CZ) * 4 + (x < -5 ? 0 : x > 5 ? 2 : 1); key[i] = k; cnt.set(k, (cnt.get(k) ?? 0) + 1); }
  const ks = [...cnt.keys()].sort((a, b) => a - b), at = new Map(), cells = []; let o = 0; for (const k of ks) { at.set(k, o); cells.push({ s: o * 3, n: cnt.get(k) * 3, b: new THREE.Box3() }); o += cnt.get(k); }
  const out = new ix.constructor(ix.length), v = new V3(), id = new Map(ks.map((k, i) => [k, i])); for (let i = 0; i < n; i++) { const j = at.get(key[i]); at.set(key[i], j + 1); const b = cells[id.get(key[i])].b; for (let c = 0; c < 3; c++) { const q = ix[i * 3 + c]; out[j * 3 + c] = q; b.expandByPoint(v.set(p[q * 3], p[q * 3 + 1], p[q * 3 + 2])); } }
  g.setIndex(new THREE.BufferAttribute(out, 1)); mesh.frustumCulled = false; mesh.userData.cells = cells; mesh.userData.key = ''; mesh.material = [mesh.material, mesh.material.userData.see]; return mesh;
}
export class View {
  constructor() { this.fr = new THREE.Frustum(); this.m = new THREE.Matrix4(); this.d = new V3(); this.c = new V3(); this.e = new THREE.Box3(); this.s = new THREE.Sphere(); }
  // 箱と線分（カメラ→姫）が近いか
  seg(b, a, d) { let t0 = 0, t1 = 1; for (const k of ['x', 'y', 'z']) { const lo = b.min[k] - R - a[k], hi = b.max[k] + R - a[k]; if (Math.abs(d[k]) < 1e-6) { if (lo > 0 || hi < 0) return false; continue; } let u = lo / d[k], v = hi / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } return true; }
  ball(s, a, d, L2) { const c = this.c.copy(s.center).sub(a), t = Math.min(1, Math.max(0, c.dot(d) / L2)), r = s.radius + R; return c.addScaledVector(d, -t).lengthSq() < r * r; }
  update(scene, cam, f, force, cols = []) {
    this.fr.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const a = cam.position, d = this.d.set(f.x, f.y, f.z).sub(a), L2 = d.lengthSq() || 1, on = f.w > .5;
    for (const o of scene.children) {
      const u = o.userData; if (u.cells) {
        let key = ''; for (const c of u.cells) key += force != null ? force : !this.fr.intersectsBox(c.b) ? '-' : on && (c.b.max.y > f.y - .46 && this.seg(c.b, a, d) || cols.some(q => q.x > c.b.min.x - q.r && q.x < c.b.max.x + q.r && q.z > c.b.min.z - q.r && q.z < c.b.max.z + q.r)) ? '1' : '0';
        if (key === u.key) continue; u.key = key; const g = o.geometry; g.clearGroups(); let i = 0; while (i < key.length) { const k = key[i]; let j = i; while (j + 1 < key.length && key[j + 1] === k) j++; if (k !== '-') { const A = u.cells[i], B = u.cells[j]; g.addGroup(A.s, B.s + B.n - A.s, +k); } i = j + 1; } o.visible = g.groups.length > 0; continue;
      }
      const P = o.material?.userData?.pair; if (!P || !o.visible) continue; let near; if (force != null) near = !!force; else if (!on) near = false; else if (o.isInstancedMesh) near = o.boundingSphere ? this.ball(o.boundingSphere, a, d, L2) : true; else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); near = this.ball(this.s.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld), a, d, L2); }
      o.material = near ? P.see : P.plain; if (near && !u.ball) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); u.ball = o.isInstancedMesh ? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere.clone()) : o.geometry.boundingSphere; o.onBeforeRender = (r, s, c, g, m) => { const b = m.uniforms?.uBall; if (b) { b.value.set(u.ball.center.x, u.ball.center.y, u.ball.center.z, u.ball.radius); if (u.top === undefined) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); u.top = (o.geometry.boundingBox.max.y); } m.uniforms.uBTop.value = u.top; m.uniformsNeedUpdate = true; } }; }
    }
  }
}
// 透かさない材質と、透かす材質の組。設定値（uniforms）は同じものを使う
export const pair = (mk) => { const plain = mk(false), see = mk(true); see.uniforms = plain.uniforms; plain.userData.see = see; plain.userData.pair = see.userData.pair = { plain, see }; return plain; };
