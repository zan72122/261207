/* ============================================================
   部品 03  Shapes  ─ 形づくりの道具（汎用）
     PARTS.roundBox(w,h,d,r,seg)            … 角の丸い箱
     PARTS.plate(shape,{depth,bevel})       … THREE.Shape を面取りして厚みをつける
     PARTS.ring(points,{h,t,out})           … 閉じた輪郭 [[x,z],…] をぐるりと囲う壁（抜き型・縁・囲い）
     PARTS.heart() / star() / petal()       … 小さな飾りの形
   ============================================================ */
PARTS.roundBox = (w, h, d, r = .05, seg = 4) => {
  r = Math.min(r, w / 2, h / 2, d / 2); const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const a = [v.x, v.y, v.z].map((q, k) => { const u = Math.round((q + .5) * n), s = u <= seg ? -1 : 1, t = u <= seg ? u / seg : (n - u) / seg; return { core: s * (H[k] - r), ang: s * (1 - t) }; });
    c.set(...a.map(o => Math.tan(o.ang * Math.PI / 4))); const L = c.length() || 1; c.divideScalar(L); N.setXYZ(i, c.x, c.y, c.z); p.setXYZ(i, a[0].core + c.x * r, a[1].core + c.y * r, a[2].core + c.z * r);
  } g.computeBoundingSphere(); return g;
};
PARTS.plate = (shape, { depth = .1, bevel = .01, seg = 3, curve = 24 } = {}) => { const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, -depth / 2 + bevel); return g; };
PARTS.ring = (pts, { h = .1, t = .012, out = 0 } = {}) => {
  const n = pts.length, prof = [[0, 0], [0, h], [-t * .7, h + t * .6], [-t * .3, h + t * 1.6], [t * .8, h + t * 1.9], [t * 1.9, h + t * 1.4], [t * 2, h + t * .3], [t, h - t * .3], [t, 0]], V = [], I = [], m = prof.length;
  for (let i = 0; i < n; i++) { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = dz / L, nz = -dx / L; for (const [o, y] of prof) V.push(pts[i][0] + nx * (o + out), y, pts[i][1] + nz * (o + out)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = ((i + 1) % n) * m + j, d = ((i + 1) % n) * m + (j + 1) % m; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
PARTS.heart = (s = .05) => { const h = new THREE.Shape(); h.moveTo(0, -.9); h.bezierCurveTo(-.5, -.45, -1.05, -.05, -1.0, .42); h.bezierCurveTo(-.95, .95, -.25, 1.0, 0, .48); h.bezierCurveTo(.25, 1.0, .95, .95, 1.0, .42); h.bezierCurveTo(1.05, -.05, .5, -.45, 0, -.9); const g = PARTS.plate(h, { depth: .62, bevel: .26, seg: 4, curve: 10 }); g.scale(s, s, s); return g; };
PARTS.star = (s = .05, n = 5) => { const h = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? .52 : 1; h[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } h.closePath(); const g = PARTS.plate(h, { depth: .5, bevel: .16, seg: 3 }); g.scale(s, s, s); return g; };
PARTS.petal = (s = .04) => { const g = new THREE.CircleGeometry(s, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / s, y = p.getY(i) / s; p.setXYZ(i, x * s * (.8 - .15 * y), y * s * 1.15, (x * x + y * y * .5) * s * .35); } g.computeVertexNormals(); return g; };
