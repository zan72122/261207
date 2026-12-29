/* ============================================================
   部品 32  ArchDoor  ─ アーチ扉（汎用）
     const d = new PARTS.ArchDoor({ w, h, color, glass:true }); d.open(1) / d.open(0)  … ばねで開閉。d.onBell で鈴の合図
   原点は左の蝶番の足もと。奥（-z）へ開く。
   ============================================================ */
PARTS.ArchDoor = class {
  constructor({ w = 1, h = 1.7, t = .07, color = [.58, .085, 190], knob = [.80, .12, 85] } = {}) {
    this.group = new THREE.Group(); this.leaf = new THREE.Group(); this.group.add(this.leaf); this.s = new PARTS.Spring({ k: 34, d: 7.5 }); const r = w / 2, arch = (o, y0) => { const s = new THREE.Shape(); s.moveTo(o, y0); s.lineTo(w - o, y0); s.lineTo(w - o, h - r); s.absarc(r, h - r, r - o, 0, Math.PI); s.lineTo(o, y0); return s; };
    const body = arch(.006, .012), m = PARTS.solid({ color: PARTS.oklch(...color), rough: .42 }), pane = (x0, x1, y0, y1, top) => { const p = new THREE.Path(), b = .025; if (top) { const R = r - .13, a0 = Math.asin(PARTS.clamp((x0 - r) / R, -1, 1)), a1 = Math.asin(PARTS.clamp((x1 - r) / R, -1, 1)); p.moveTo(x0, y0); p.lineTo(x1, y0); for (let i = 0; i <= 10; i++) { const a = a1 + (a0 - a1) * i / 10; p.lineTo(r + Math.sin(a) * R, h - r + Math.cos(a) * R); } p.closePath(); } else { p.moveTo(x0 + b, y0); p.lineTo(x1 - b, y0); p.quadraticCurveTo(x1, y0, x1, y0 + b); p.lineTo(x1, y1 - b); p.quadraticCurveTo(x1, y1, x1 - b, y1); p.lineTo(x0 + b, y1); p.quadraticCurveTo(x0, y1, x0, y1 - b); p.lineTo(x0, y0 + b); p.quadraticCurveTo(x0, y0, x0 + b, y0); } body.holes.push(p); };
    const x0 = .13, x1 = w - .13, c = r, g = .022, yb = .50, ym = h - r - .06; pane(x0, c - g, yb, ym); pane(c + g, x1, yb, ym); pane(x0 + .012, c - g, ym + .045, 0, 1); pane(c + g, x1 - .012, ym + .045, 0, 1);
    const o = new THREE.Mesh(PARTS.plate(body, { depth: t, bevel: .012 }), m); o.castShadow = o.receiveShadow = true; this.leaf.add(o);
    const pn = new THREE.Mesh(PARTS.roundBox(w - .30, .28, .03, .014, 3), m); pn.position.set(r, .27, t / 2); this.leaf.add(pn); const heart = new THREE.Mesh(PARTS.heart(.055), PARTS.solid({ color: PARTS.oklch(...knob), rough: .35, metal: .5 })); heart.position.set(r, .275, t / 2 + .02); this.leaf.add(heart);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - .22, h - .62), new THREE.MeshStandardMaterial({ color: PARTS.oklch(.9, .03, 210), roughness: .06, transparent: true, opacity: .13, depthWrite: false })); gl.position.set(r, .48 + (h - .62) / 2, 0); gl.scale.set(.94, .94, 1); this.leaf.add(gl);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(.036, 20, 14), PARTS.solid({ color: PARTS.oklch(...knob), rough: .25, metal: .8 })); kn.position.set(w - .065, .74, t / 2 + .035); this.leaf.add(kn);
    this.bell = new THREE.Group(); const bp = [[.001, .055], [.018, .052], [.030, .030], [.040, .004], [.052, -.010], [.048, -.014], [.001, -.006]].map(q => new THREE.Vector2(...q)), bl = new THREE.Mesh(new THREE.LatheGeometry(bp, 28), PARTS.solid({ color: PARTS.oklch(...knob), rough: .25, metal: .85 })); bl.castShadow = true; const cl = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 8), bl.material); cl.position.y = -.016; this.bell.add(bl, cl); this.bellS = new PARTS.Spring({ k: 150, d: 2.4 }); this.group.add(this.bell); this.bell.position.set(r, h + .02, .222); this.t = 0;
  }
  open(a) { if (a > .5 && this.s.t < .5) { this.bellS.kick(9); this.onBell && this.onBell(); } this.s.t = a; }
  update(dt) { this.leaf.rotation.y = this.s.step(dt) * 1.85; this.bell.rotation.z = this.bellS.step(dt) * .5; }
};
