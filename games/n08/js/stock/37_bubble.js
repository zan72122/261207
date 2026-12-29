/* ============================================================
   部品 37  Bubble  ─ 立体のふきだし雲（汎用：文字なしで「ほしい物」を見せる）
     const b = new PARTS.Bubble({ size, color }); b.show(true); b.group.position…  b.inner … 中身を置く場所（世界座標）
   ============================================================ */
PARTS.Bubble = class {
  constructor({ size = .3, color = [.975, .012, 90] } = {}) {
    const g = this.group = new THREE.Group(), m = PARTS.soft({ color: PARTS.oklch(...color), rough: .85, sss: .6, sssTint: PARTS.oklch(.92, .04, 60), fuzz: .4, grain: 0, ao: false }), B = new THREE.SphereGeometry(1, 28, 20); this.size = size;
    for (const [x, y, r] of [[0, 0, .80], [-.62, -.10, .52], [.62, -.08, .52], [-.34, .42, .50], [.32, .44, .52], [-.30, -.42, .48], [.34, -.40, .48]]) { const o = new THREE.Mesh(B, m); o.position.set(x, y, 0); o.scale.set(r, r, r * .42); o.castShadow = true; g.add(o); }
    this.dots = [[-.42, -1.02, .16], [-.62, -1.32, .10]].map(([x, y, r]) => { const o = new THREE.Mesh(B, m); o.position.set(x, y, 0); o.scale.setScalar(r); g.add(o); return o; }); this.s = new PARTS.Spring({ k: 170, d: 11 }); g.visible = false; this.t = Math.random() * 9;
  }
  show(v) { this.s.t = v ? 1 : 0; }
  get inner() { return this.group.localToWorld(new THREE.Vector3(0, -.30, .40)); }
  update(dt) { this.t += dt; const s = this.s.step(dt); this.k = Math.max(0, s); this.group.visible = s > .03; this.group.scale.setScalar(Math.max(.001, s) * this.size); this.group.rotation.z = Math.sin(this.t * 1.7) * .04; }
};
