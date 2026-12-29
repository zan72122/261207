/* ============================================================
   部品 34  Tray  ─ 物を並べる板（汎用）
     const t = new PARTS.Tray({ w,d, cols,rows, color, paper }); t.slot(i) … i 番目の置き場所（世界座標の Matrix4）
   ============================================================ */
PARTS.Tray = class {
  constructor({ w = 1.0, d = .68, cols = 3, rows = 2, color = [.62, .02, 250], paper = [.945, .022, 88] } = {}) {
    const g = this.group = new THREE.Group(), m = PARTS.solid({ color: PARTS.oklch(...color), rough: .34, metal: .75 }), put = (geo, mt, x, y, z) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    put(PARTS.roundBox(w, .016, d, .008, 2), m, 0, .008, 0); const R = [], r = .06; for (const [cx, cz, a0] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]]) for (let i = 0; i <= 6; i++) { const a = (a0 + i / 6) * Math.PI / 2; R.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
    put(PARTS.ring(R, { h: .026, t: .007 }), m, 0, .004, 0); const pg = PARTS.roundBox(w - .05, .006, d - .05, .003, 1); put(pg, PARTS.solid({ color: PARTS.oklch(...paper), rough: .9 }), 0, .018, 0); this.pos = []; const sx = (w - .06) / cols, sz = (d - .05) / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { this.pos.push(new THREE.Vector3((i - (cols - 1) / 2) * sx, .022, (j - (rows - 1) / 2) * sz)); const k = new THREE.Mesh(this.markG ??= new THREE.RingGeometry(Math.min(sx, sz) * .395, Math.min(sx, sz) * .425, 40).rotateX(-Math.PI / 2), this.markM ??= PARTS.solid({ color: PARTS.oklch(paper[0] - .13, paper[1] + .03, paper[2] - 15), rough: .9 })); k.position.copy(this.pos.at(-1)); k.position.y = .0225; k.receiveShadow = true; g.add(k); }
  }
  slot(i) { this.group.updateWorldMatrix(true, false); return new THREE.Matrix4().copy(this.group.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(this.pos[i])); }
};
