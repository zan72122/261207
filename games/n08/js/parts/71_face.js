/* ============================================================
   部品 71  BuddyFace  ─ 道具につける顔（汎用。m08 の OvenBuddy の中にあった目・ほっぺを取り出したもの）
     const f = new PARTS.BuddyFace({ gap:.13, eye:.05, cheek:true }); 物.add(f.group)   正面は +z
     f.look(Vector3|null) 目で追う   f.smile(秒) にっこり   毎フレーム f.update(dt)
   ============================================================ */
PARTS.BuddyFace = class {
  constructor({ gap = .13, eye = .05, cheek = true, mouth = true, rim = [.80, .10, 82], blush = [.76, .13, 18] } = {}) {
    const { oklch, solid } = PARTS, g = this.group = new THREE.Group(), add = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; }, dk = solid({ color: oklch(.20, .035, 40), rough: .1 }), ln = solid({ color: oklch(.30, .05, 35), rough: .5 }); this.eyes = []; this.e = eye;
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * gap, 0, 0); g.add(e); add(new THREE.CylinderGeometry(eye * 1.15, eye * 1.2, eye * .5, 30).rotateX(Math.PI / 2), solid({ color: oklch(...rim), rough: .28, metal: .7 }), 0, 0, 0, e); add(new THREE.SphereGeometry(eye, 24, 16).scale(1, 1, .42), solid({ color: oklch(.965, .015, 88), rough: .22 }), 0, 0, eye * .18, e); const pu = new THREE.Group(); add(new THREE.SphereGeometry(eye * .55, 20, 14).scale(1, 1.1, .5), dk, 0, 0, 0, pu); add(new THREE.SphereGeometry(eye * .18, 10, 8), new THREE.MeshBasicMaterial({ color: oklch(.985, .012, 90) }), -eye * .17, eye * .22, eye * .22, pu); pu.position.z = eye * .5; e.add(pu); const arc = add(new THREE.TorusGeometry(eye * .56, eye * .16, 8, 20, Math.PI * .86).rotateZ(Math.PI * .07), ln, 0, -eye * .22, eye * .62, e); arc.visible = false; this.eyes.push({ pu, arc }); if (cheek) add(new THREE.SphereGeometry(eye * .62, 18, 12).scale(1.15, .8, .25), solid({ color: oklch(...blush), rough: .5 }), s * gap * 1.72, -eye * 1.25, -eye * .12, g); }
    if (mouth) add(new THREE.TorusGeometry(eye * .42, eye * .13, 8, 18, Math.PI * .8).rotateZ(Math.PI * 1.1), ln, 0, -eye * .75, eye * .05, g); this.blink = 2; this.happy = 0; this.x = this.y = 0; this.t = Math.random() * 9;
  }
  look(p) { this.at = p; } smile(t = 1.5) { this.happy = Math.max(this.happy, t); }
  update(dt) {
    this.t += dt; const { damp, clamp } = PARTS; let x = Math.sin(this.t * .5) * .35, y = 0; if (this.at) { const l = this.group.worldToLocal(this.at.clone()); l.z = Math.max(.5, l.z); x = clamp(l.x / l.z, -1, 1); y = clamp(l.y / l.z, -1, 1); } this.x = damp(this.x, x, 8, dt); this.y = damp(this.y, y, 8, dt); this.blink -= dt; if (this.blink < -.14) this.blink = 2 + Math.random() * 3; if (this.happy > 0) this.happy -= dt; const b = this.blink < 0 ? Math.abs(this.blink + .07) / .07 : 1;
    for (const { pu, arc } of this.eyes) { pu.position.x = this.x * this.e * .36; pu.position.y = this.y * this.e * .36; pu.scale.y = Math.max(.12, b); pu.visible = this.happy <= 0; arc.visible = this.happy > 0; }
  }
};
