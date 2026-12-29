/* ============================================================
   部品 35  Cutter  ─ 抜き型（輪郭さえあれば何の形でも。砂場・ねんど・雪あそびにも）
     const c = new PARTS.Cutter({ outline:[[x,z],…], color:[L,C,H], size:.13, h:.5 })
   ============================================================ */
PARTS.Cutter = class {
  constructor({ outline, color = [.72, .12, 20], size = .13, h = .42, t = .045 }) {
    this.group = new THREE.Group(); this.size = size; this.mesh = new THREE.Mesh(PARTS.ring(outline, { h, t, out: .05 }), PARTS.solid({ color: PARTS.oklch(...color), rough: .26, metal: .12, side: THREE.DoubleSide })); this.mesh.scale.setScalar(size); this.mesh.castShadow = this.mesh.receiveShadow = true; this.group.add(this.mesh);
  }
};
