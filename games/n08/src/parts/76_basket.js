/* ============================================================
   部品 76  Basket  ─ 編みかご（汎用）
     const b = new PARTS.Basket({ r0 底, r1 口, h, color, band }); b.boing(); b.bowl … Pile に渡す入れものの寸法   毎フレーム b.update(dt)
   ============================================================ */
PARTS.Basket = class {
  constructor({ r0 = .27, r1 = .37, h = .25, rows = 8, ribs = 20, color = [.74, .095, 68], band = [.66, .15, 28] } = {}) {
    const g = this.group = new THREE.Group(), { oklch, solid } = PARTS, m = solid({ color: oklch(...color), rough: .75 }), m2 = solid({ color: oklch(color[0] - .10, color[1], color[2] - 6), rough: .8 }), put = (geo, mt) => { const o = new THREE.Mesh(geo, mt); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, ring = (y, r, t, amp, ph, seg = 100) => { const pts = []; for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832; pts.push(new THREE.Vector3(Math.sin(a) * (r + amp * Math.sin(a * ribs / 2 + ph)), y, Math.cos(a) * (r + amp * Math.sin(a * ribs / 2 + ph)))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg, t, 5, true); }, R = t => r0 + (r1 - r0) * t;
    for (let i = 0; i < rows; i++) { const t = (i + .5) / rows; put(ring(t * h, R(t), h / rows * .60, .012, i % 2 * Math.PI), i % 3 === 1 ? m2 : m); } for (const [dy, dr] of [[0, .010], [.012, -.008]]) put(ring(h + dy, r1 + dr, .019, .004, dy * 200, 90), m2); const c = put(ring(h * .60, R(.6) + .020, .013, .002, 0, 60), solid({ color: oklch(...band), rough: .8 })); c.scale.y = 2.2; c.position.y = -h * .72;
    const L = []; for (const t of [0, .5, 1]) L.push(new THREE.Vector2(R(t) - .012, t * h)); put(new THREE.LatheGeometry([new THREE.Vector2(.001, .012), new THREE.Vector2(r0 - .01, .012), ...L], 40), solid({ color: oklch(color[0] - .26, color[1] * .8, color[2] - 10), rough: .95, side: THREE.DoubleSide })); this.s = new PARTS.Spring({ k: 190, d: 8, x: 1 }); this.dim = { r0: r0 - .015, r1: r1 - .015, h };
  }
  boing(v = 1.5) { this.s.kick(-v); }
  update(dt) { const q = this.s.step(dt); this.group.scale.set(1 / Math.sqrt(Math.max(.5, q)), q, 1 / Math.sqrt(Math.max(.5, q))); }
};
