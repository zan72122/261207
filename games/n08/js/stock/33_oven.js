/* ============================================================
   部品 33  OvenBuddy  ─ 顔のある窯（食べ物ゲーム向け。色・大きさ可変）
     const o = new PARTS.OvenBuddy({ w,h,d, color, trim })
     o.open(0..1) 口（扉）の開き   o.heat 0..1 火の強さ   o.look(Vector3) 目で追う
     o.grow(倍率) ふくらむ   o.boing() ぷるん   o.slot / o.slotBig … 中の台（天板用・大物用の Object3D）  o.top … 煙突の先（世界座標）
   ============================================================ */
PARTS.OvenBuddy = class {
  constructor({ w = 1.5, h = 1.62, d = 1.0, color = [.64, .155, 30], trim = [.94, .028, 85], metal = [.80, .10, 82], pipe = 1.6 } = {}) {
    const { oklch, solid, plate, roundBox, Spring } = PARTS, g = this.group = new THREE.Group(), B = this.body = new THREE.Group(); g.add(B); this.w = w; this.h = h; this.d = d;
    const en = solid({ color: oklch(...color), rough: .24 }), dark = solid({ color: oklch(color[0] * .72, color[1] * .85, color[2]), rough: .35 }), cr = solid({ color: oklch(...trim), rough: .3 }), br = solid({ color: oklch(...metal), rough: .28, metal: .85 }); this.mats = { en, dark, cr, br };
    const add = (geo, m, x = 0, y = 0, z = 0, p = B) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const y0 = .10, H = h - y0, ww = this.ww = w * .73, wh = this.wh = h * .425, wy = this.wy = y0 + h * .305, rr = (s, W, HH, r, cx = 0, cy = 0) => { const a = cx - W / 2, b = cx + W / 2, c = cy - HH / 2, e = cy + HH / 2; s.moveTo(a + r, c); s.lineTo(b - r, c); s.absarc(b - r, c + r, r, -Math.PI / 2, 0); s.lineTo(b, e - r); s.absarc(b - r, e - r, r, 0, Math.PI / 2); s.lineTo(a + r, e); s.absarc(a + r, e - r, r, Math.PI / 2, Math.PI); s.lineTo(a, c + r); s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5); return s; };
    // 胴：前板（窓の穴つき）＋筒＋背板
    const fr = rr(new THREE.Shape(), w, H, .24, 0, y0 + H / 2); fr.holes.push(rr(new THREE.Path(), ww, wh, .15, 0, wy)); add(plate(fr, { depth: .11, bevel: .035, seg: 5 }), en, 0, 0, d / 2 - .055);
    const sh = rr(new THREE.Shape(), w - .02, H - .02, .23, 0, y0 + H / 2); sh.holes.push(rr(new THREE.Path(), w - .12, H - .12, .18, 0, y0 + H / 2)); add(plate(sh, { depth: d - .10, bevel: .01, seg: 1 }), en, 0, 0, -.05); add(plate(rr(new THREE.Shape(), w - .02, H - .02, .23, 0, y0 + H / 2), { depth: .05, bevel: .02 }), en, 0, 0, -d / 2 + .02);
    const band = rr(new THREE.Shape(), w + .035, .085, .04, 0, h - .34); add(plate(band, { depth: .05, bevel: .018 }), cr, 0, .0, d / 2 - .002);
    // 中：火の色が下から上へ
    const cav = new THREE.BoxGeometry(ww + .10, wh + .10, d - .22, 1, 8, 1), ca = cav.attributes.position, cc = []; for (let i = 0; i < ca.count; i++) { const t = ca.getY(i) / (wh + .1) + .5, z = ca.getZ(i) / d + .5; const k = .30 + .9 * (1 - t) ** 2 + .35 * t ** 6; cc.push(k * (1.15 - .5 * z), k * k * .42, k * k * k * .10); } cav.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    this.inner = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); const cb = add(cav, this.inner, 0, wy, -.04); cb.castShadow = false;
    this.coil = new THREE.MeshBasicMaterial({ color: oklch(.4, .06, 40) }); const cg = new THREE.CylinderGeometry(.014, .014, ww - .06, 10); cg.rotateZ(Math.PI / 2); for (const [y, z] of [[wh / 2 - .015, .12], [wh / 2 - .015, -.12], [-wh / 2 + .02, .22], [-wh / 2 + .02, -.05]]) add(cg, this.coil, 0, wy + y, z).castShadow = false;
    this.light = new THREE.PointLight(oklch(.74, .17, 52), 0, 3.4, 1.7); this.light.position.set(0, wy + .05, d * .42); B.add(this.light);
    // 窓わくと扉（口）
    const fm = rr(new THREE.Shape(), ww + .11, wh + .11, .19, 0, wy); fm.holes.push(rr(new THREE.Path(), ww + .0, wh + .0, .145, 0, wy)); add(plate(fm, { depth: .045, bevel: .016, seg: 4 }), cr, 0, 0, d / 2 + .012);
    const D = this.leaf = new THREE.Group(); D.position.set(0, wy - wh / 2 + .01, d / 2 + .045); B.add(D); const ds = rr(new THREE.Shape(), ww - .012, wh - .012, .14, 0, wh / 2); ds.holes.push(rr(new THREE.Path(), ww - .17, wh - .17, .085, 0, wh / 2)); add(plate(ds, { depth: .06, bevel: .02, seg: 4 }), dark, 0, 0, 0, D);
    const gl = this.glass = new THREE.Mesh(new THREE.PlaneGeometry(ww - .15, wh - .15), new THREE.MeshStandardMaterial({ color: oklch(.55, .08, 45), roughness: .04, transparent: true, opacity: .10, depthWrite: false })); gl.position.set(0, wh / 2, .004); D.add(gl);
    const hd = new THREE.CapsuleGeometry(.020, ww * .42, 6, 14); hd.rotateZ(Math.PI / 2); add(hd, br, 0, wh - .045, .075, D); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.014, .014, .05, 10).rotateX(Math.PI / 2), br, s * ww * .18, wh - .045, .045, D);
    // 目（つまみ）・ほっぺ
    this.eyes = []; const ey = h - .185; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * w * .17, ey, d / 2 + .02); B.add(e); const rim = new THREE.CylinderGeometry(.108, .112, .05, 36); rim.rotateX(Math.PI / 2); add(rim, br, 0, 0, 0, e); const wt = new THREE.SphereGeometry(.094, 28, 18); wt.scale(1, 1, .42); add(wt, solid({ color: oklch(.965, .015, 88), rough: .22 }), 0, 0, .018, e); const pu = new THREE.Group(); const pb = add(new THREE.SphereGeometry(.050, 22, 16).scale(1, 1.1, .5), solid({ color: oklch(.20, .035, 40), rough: .1 }), 0, 0, 0, pu), hi = new THREE.Mesh(new THREE.SphereGeometry(.016, 12, 8), new THREE.MeshBasicMaterial({ color: oklch(.985, .012, 90) })); hi.position.set(-.016, .020, .020); pu.add(hi); pb.castShadow = false; pu.position.z = .046; e.add(pu); const arc = add(new THREE.TorusGeometry(.052, .015, 8, 20, Math.PI * .86).rotateZ(Math.PI * .07), solid({ color: oklch(.26, .04, 40), rough: .5 }), 0, -.022, .058, e); arc.visible = false; arc.castShadow = false; this.eyes.push({ e, pu, arc }); add(new THREE.SphereGeometry(.060, 22, 14).scale(1.15, .8, .28), solid({ color: oklch(.76, .13, 18), rough: .5 }), s * w * .345, ey - .085, d / 2 - .004).castShadow = false; }
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(new THREE.SphereGeometry(.085, 20, 14).scale(1, .85, 1), br, x * (w / 2 - .20), .065, z * (d / 2 - .16));
    // 煙突
    const P = this.pipe = new THREE.Group(); P.position.set(-w * .27, h - .02, -.12); B.add(P); add(new THREE.CylinderGeometry(.105, .115, .09, 32), br, 0, .03, 0, P); add(new THREE.CylinderGeometry(.082, .082, pipe, 28), dark, 0, pipe / 2, 0, P); for (const y of [.34, .78]) add(new THREE.TorusGeometry(.083, .013, 8, 28).rotateX(Math.PI / 2), br, 0, y, 0, P);
    this.slot = new THREE.Group(); this.slot.position.set(0, wy - .075, d * .20); this.slot.rotation.x = 1.02; B.add(this.slot); this.slotBig = new THREE.Group(); this.slotBig.position.set(0, wy - .03, .04); this.slotBig.rotation.x = 1.02; B.add(this.slotBig);
    this.door = new Spring({ k: 60, d: 11 }); this.size = new Spring({ k: 38, d: 5.2, x: 1 }); this.sq = new Spring({ k: 210, d: 9, x: 1 }); this.heat = 0; this.h_ = 0; this.t = 0; this.blink = 2; this.happy = 0; this.shake = 0; this.lx = this.ly = 0;
  }
  open(a) { this.door.t = a; } grow(k) { this.size.t = k; } boing(v = 2) { this.sq.kick(-v); } look(p) { this.lookT = p; } smile(t = 1.6) { this.happy = t; }
  get top() { return this.pipe.localToWorld(new THREE.Vector3(0, .5, .1)); }
  mouthPos(z = .25) { return this.body.localToWorld(new THREE.Vector3(0, this.wy, this.d / 2 + z)); }
  update(dt) {
    this.t += dt; const { damp, clamp } = PARTS; this.h_ = damp(this.h_, this.heat, 2.2, dt); const f = this.h_ * (.90 + .06 * Math.sin(this.t * 9) + .04 * Math.sin(this.t * 23.3)); this.inner.color.setRGB(.05 + 1.50 * f, .035 + .86 * f, .03 + .40 * f); this.coil.color.setRGB(.10 + 3.2 * f, .05 + 1.05 * f, .04 + .22 * f); this.light.intensity = 2.6 * f * (this.lightK ?? 1); this.glow = f;
    this.leaf.rotation.x = clamp(this.door.step(dt), -.03, 1.1) * 1.62; const k = this.size.step(dt), q = this.sq.step(dt) + Math.sin(this.t * 2) * .003 + this.h_ * Math.sin(this.t * 5.2) * .006; this.body.scale.set(k * (2 - q) ** .5, k * q, k * (2 - q) ** .5); this.body.rotation.z = Math.sin(this.t * 31) * .012 * this.shake; this.body.position.x = Math.sin(this.t * 27) * .010 * this.shake;
    let x = Math.sin(this.t * .5) * .3, y = 0; if (this.lookT) { const l = this.body.worldToLocal(this.lookT.clone()); l.y -= this.h - .185; l.z = Math.max(.6, l.z); x = clamp(l.x / l.z, -1, 1); y = clamp(l.y / l.z, -1, 1); } this.lx = damp(this.lx, x, 8, dt); this.ly = damp(this.ly, y, 8, dt);
    this.blink -= dt; if (this.blink < -.14) this.blink = 2 + Math.random() * 3; if (this.happy > 0) this.happy -= dt; const b = this.blink < 0 ? Math.abs(this.blink + .07) / .07 : 1; for (const { pu, arc } of this.eyes) { pu.position.x = this.lx * .034; pu.position.y = this.ly * .034; pu.scale.y = Math.max(.12, b); pu.visible = this.happy <= 0; arc.visible = this.happy > 0; }
  }
};
