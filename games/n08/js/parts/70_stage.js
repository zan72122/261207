/* ============================================================
   部品 70  Stage  ─ 描画・カメラ・環境光・画質調整の土台（汎用。m08 ではゲーム側に埋もれていた骨組みを部品にしたもの）
     const st = new PARTS.Stage({ cams:{ home:{p:[…],l:[…],f:41}, … }, sun:{ pos, color, box:[左,右,上,下] }, exposure, bg })
     st.cameraTo('home', 速さ)   st.keep = [環境光を撮るとき写す物]   st.cards([[色,明るさ,幅,高さ,位置,向き],…]) 映り込み用の白い板
     st.needEnv = true  … 次の描画の前に環境光を撮り直す      st.run(update)  … 毎フレーム update(dt) → 描画。重いと解像度を下げる
     st.screen(Vector3) … 画面の座標 px
   ============================================================ */
PARTS.Stage = class {
  constructor({ cams, sun, exposure = .96, bg = [.80, .05, 70], maxRatio = 1.8, envAt = [.1, 1.15, .7], aspect = 1.333, far = 60 } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); document.body.append(r.domElement); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = PARTS.oklch(...bg); this.cam = new THREE.PerspectiveCamera(40, aspect, .1, far); this.cams = cams; this.aspect = aspect; this.camK = Object.keys(cams)[0]; this.camS = 1.6; this.t = 0; this.ratio = Math.min(devicePixelRatio || 1, maxRatio); this.keep = []; this.pm = new THREE.PMREMGenerator(r); this.envAt = new THREE.Vector3(...envAt);
    const L = this.sun = new THREE.DirectionalLight(PARTS.oklch(...sun.color), 2), [a, b, c, d] = sun.box; L.position.set(...sun.pos).multiplyScalar(sun.dist || 1.4); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: a, right: b, top: c, bottom: d, near: .5, far: 24 }); L.shadow.radius = 3.2; L.shadow.normalBias = .018; L.shadow.bias = -.0004; L.target.position.set(...(sun.at || [0, .5, -.2])); this.scene.add(L, L.target);
    this.cardG = new THREE.Group(); this.cardG.visible = false; this.scene.add(this.cardG); const rs = () => this.resize(); addEventListener('resize', rs); addEventListener('orientationchange', () => setTimeout(rs, 200)); this.resize();
  }
  cards(list) { for (const [c, i, w, h, p, to] of list) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.userData = { c: PARTS.oklch(...c), i }; m.position.set(...p); m.lookAt(...to); this.cardG.add(m); } }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); PARTS.view.res.value.set(w * this.ratio, h * this.ratio); }
  capture(tint = new THREE.Color(1, 1, 1)) {
    const hid = [], s = this.scene, sh = this.sun.shadow; for (const o of s.children) if (!this.keep.includes(o) && o !== this.cardG && o.visible && !o.isLight) { o.visible = false; hid.push(o); }
    for (const m of this.cardG.children) m.material.color.copy(m.userData.c).multiplyScalar(m.userData.i).multiply(tint); this.cardG.visible = true; const au = sh.autoUpdate, old = this.env; sh.autoUpdate = false; this.env = this.pm.fromScene(s, .02, .1, 40, { size: 128, position: this.envAt }); s.environment = this.env.texture; old && old.dispose(); sh.autoUpdate = au; sh.needsUpdate = true; this.cardG.visible = false; for (const o of hid) o.visible = true;
  }
  cameraTo(k, sp = 1.6) { this.camK = k; this.camS = sp; }
  updateCamera(dt) {
    this.t += dt; const c = this.cams[this.camK], V = a => new THREE.Vector3(...a), q = this.q ??= { p: V(c.p), l: V(c.l), f: c.f }, k = 1 - Math.exp(-this.camS * dt), a = innerWidth / innerHeight, t = this.t, C = this.cam; q.p.lerp(V(c.p), k); q.l.lerp(V(c.l), k); q.f += (c.f - q.f) * k; C.position.copy(q.p).add(new THREE.Vector3(Math.sin(t * .23) * .035, Math.sin(t * .31) * .02, 0)); C.lookAt(q.l);
    const f = a < this.aspect ? 2 * Math.atan(Math.tan(q.f * Math.PI / 360) * this.aspect / a) * 180 / Math.PI : q.f; if (Math.abs(C.fov - f) > .001 || C.aspect !== a) { C.fov = f; C.aspect = a; C.updateProjectionMatrix(); }
  }
  screen(p) { const q = p.clone().project(this.cam); return { x: (q.x * .5 + .5) * innerWidth, y: (-q.y * .5 + .5) * innerHeight }; }
  render() { if (this.needEnv) { this.needEnv = false; this.capture(this.envTint); } this.renderer.render(this.scene, this.cam); }
  run(update) {
    let last = performance.now(), acc = 0, n = 0; const loop = now => { if (!this.pause) { const raw = (now - last) / 1000; last = now; update(Math.min(.05, Math.max(.001, raw))); this.render(); if (raw < .25) { acc += raw; if (++n >= 90) { this.ms = acc / n * 1000; if (this.ms > 21 && this.ratio > 1.05) { this.ratio = Math.max(1, this.ratio - .2); this.resize(); } acc = n = 0; } } } else last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
};
