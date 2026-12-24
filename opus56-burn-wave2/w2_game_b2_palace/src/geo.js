import * as THREE from 'three';
// GLB の量子化された位置を、そのままの寸法へ戻した形（群れ・個体で共有）
export function real(o) { const g = o.geometry.clone(); o.updateMatrix(); const p = g.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.4; return g; }
