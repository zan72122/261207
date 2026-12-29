/* ============================================================
   部品 80  strawHat  ─ 麦わら帽子（汎用）。Animal の wear は「頭の物」が chef だけなので、頭の骨へ直接のせる
     PARTS.strawHat(animal, { band:[L,C,H], tilt })
   ============================================================ */
PARTS.strawHat = (a, { band = [.62, .17, 28], tilt = -.12, size = 1 } = {}) => {
  const g = new THREE.Group(), straw = PARTS.soft({ color: PARTS.oklch(.87, .085, 86), rough: .85, sss: .4, sssTint: PARTS.oklch(.86, .10, 75), grain: .9, grainScale: 120, ao: false, key: 'cloth', side: THREE.DoubleSide }), pr = [[.001, .115], [.07, .112], [.115, .095], [.138, .06], [.146, .012], [.165, .002], [.235, -.006], [.285, .004], [.292, .010], [.284, -.004], [.23, -.018], [.15, -.010]].map(q => new THREE.Vector2(...q)), put = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const L = new THREE.LatheGeometry(pr, 40), p = L.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .17) p.setY(i, p.getY(i) + (r - .17) * .28 * Math.cos(Math.atan2(x, z) * 2)); } L.computeVertexNormals(); put(L, straw); put(new THREE.CylinderGeometry(.142, .150, .036, 36, 1, true), PARTS.soft({ color: PARTS.oklch(...band), rough: .8, sss: .3, grain: .4, grainScale: 150, ao: false, key: 'cloth', side: THREE.DoubleSide })).position.y = .032;
  g.scale.setScalar(size); g.position.set(0, .985 + a.meta.g - .02, -.015).sub(a.bone.head.rest); g.rotation.set(tilt, 0, .06); a.bone.head.add(g); return g;
};
