/* ============================================================
   部品 36  Garland  ─ 記録の旗（汎用：来た人・見つけた物の数を貯めて見せる）
     const g = new PARTS.Garland({ a:Vector3, b:Vector3, sag, n, colors })
     g.add({ map, uv:[x,y,w,h], gold:false }) … 旗が 1 枚ひらく。n 枚を超えたら先頭から金色に変わる
     g.where(i) … i 枚目の世界座標
   ============================================================ */
PARTS.Garland = class {
  constructor({ a, b, sag = .16, n = 26, size = .19, colors = [[.80, .11, 15], [.88, .10, 88], [.80, .09, 160], [.80, .08, 235], [.82, .08, 320]] } = {}) {
    this.group = new THREE.Group(); this.n = n; this.count = 0; this.flags = []; const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3().lerpVectors(a, b, t).add(new THREE.Vector3(0, -sag * 4 * t * (1 - t) * (1 + .0 * t), 0))); }
    const c = this.curve = new THREE.CatmullRomCurve3(pts), rope = new THREE.Mesh(new THREE.TubeGeometry(c, 60, .008, 6), PARTS.solid({ color: PARTS.oklch(.90, .03, 80), rough: .9 })); rope.castShadow = true; this.group.add(rope);
    const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, -.72); s.quadraticCurveTo(.48, -.86, .34, -.92); s.lineTo(.04, -1.10); s.quadraticCurveTo(0, -1.12, -.04, -1.10); s.lineTo(-.34, -.92); s.quadraticCurveTo(-.48, -.86, -.5, -.72); s.closePath(); this.geo = PARTS.plate(s, { depth: .07, bevel: .03, seg: 2 }); this.size = size; this.mats = colors.map(q => PARTS.solid({ color: PARTS.oklch(...q), rough: .85 })); this.gold = PARTS.solid({ color: PARTS.oklch(.84, .14, 88), rough: .32, metal: .55 });
    for (let i = 0; i < n; i++) { const f = new THREE.Group(), p = c.getPointAt((i + .5) / n); f.position.copy(p); f.scale.setScalar(.001); f.visible = false; const m = new THREE.Mesh(this.geo, this.mats[i % this.mats.length]); m.castShadow = true; f.add(m); const d = new THREE.Mesh(new THREE.PlaneGeometry(.86, .86), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })); d.position.set(0, -.47, .045); f.add(d); this.group.add(f); this.flags.push({ f, m, d, s: new PARTS.Spring({ k: 120, d: 7 }), w: new PARTS.Spring({ k: 26, d: 1.6 }) }); } this.t = 0;
  }
  where(i) { return this.flags[i % this.n].f.getWorldPosition(new THREE.Vector3()); }
  add({ map, uv = [0, 0, 1, 1], gold = false }) {
    const i = this.count % this.n, o = this.flags[i]; if (this.count >= this.n || gold) o.m.material = this.gold; const g = (this.face ??= new THREE.PlaneGeometry(.86, .86)).clone(), a = g.attributes.uv; o.d.geometry.dispose(); for (let k = 0; k < a.count; k++) a.setXY(k, uv[0] + a.getX(k) * uv[2], uv[1] + a.getY(k) * uv[3]); o.d.geometry = g; o.d.material.map = map; o.d.material.needsUpdate = true; o.f.visible = true; o.s.x = 0; o.s.t = 1; o.w.kick(5); this.count++; return i;
  }
  /* 顔の絵が受ける明るさ */
  set lit(c) { for (const o of this.flags) o.d.material.color.copy(c); }
  breeze(v = 1.5) { this.flags.forEach((o, i) => o.w.kick(v * Math.sin(i))); }
  update(dt) { this.t += dt; this.flags.forEach((o, i) => { if (!o.f.visible) return; o.f.scale.setScalar(Math.max(.001, o.s.step(dt)) * this.size); o.f.rotation.set(Math.sin(this.t * 1.1 + i * .7) * .07, 0, o.w.step(dt) * .4 + Math.sin(this.t * .9 + i) * .03); }); }
};
