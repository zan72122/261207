/* ===== 舞台づくり：描画・光・時間・カメラ ===== */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { oklch, clamp, lerp, smooth, damp, ease } = PARTS;
const G = {}; // ゲーム全体の入れ物
G.R = PARTS.rng(Date.now() & 0xffffff); G.tl = new PARTS.Timeline();

async function buildStage() {
  const pack = G.pack = await PARTS.Pack.load(document.getElementById('assets').textContent), room = G.roomData = pack.json('room');
  const r = G.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); document.body.append(r.domElement); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .96; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = G.scene = new THREE.Scene(); s.background = oklch(.80, .05, 70); G.cam = new THREE.PerspectiveCamera(40, 4 / 3, .1, 40);
  const T = (n, o) => pack.texture(n, o), [wood, table, floor, l0, l1, l2, bn, bm, gn, gm, am] = await Promise.all([T('wood', { srgb: true, repeat: true, aniso: 8 }), T('table', { srgb: true, aniso: 8 }), T('floor', { srgb: true, repeat: true, aniso: 8 }), T('lm_day'), T('lm_eve'), T('lm_oven'), T('bread_n'), T('bread_m'), T('giant_n'), T('giant_m'), T('animal_m', { aniso: 8 })]);
  for (const l of [l0, l1, l2]) { l.generateMipmaps = false; l.minFilter = THREE.LinearFilter; }
  G.set = new PARTS.BakedSet({ pack, parts: { paint: {}, wood: { map: wood, uvScale: room.wood_uvs, bump: .6 }, table: { map: table, bump: .5 }, floor: { map: floor, uvScale: room.floor_uvs, bump: .8, cast: false }, shell: { cast: false } }, layers: [{ map: l0, scale: room.lm.day }, { map: l1, scale: room.lm.eve }, { map: l2, scale: room.lm.oven }], window: { sun: room.sun, pane: [1.30, 1.5], off: [.30, .35], bar: .045, soft: .075, leaf: .5 } }); G.set.mats.table.color = oklch(.90, .055, 62); G.set.mats.floor.color = oklch(.95, .02, 60); s.add(G.set.group);
  G.out = new PARTS.Outdoor({ w: 12, h: 6.4, z: -6.4 }); G.out.group.position.set((room.door[0] + room.door[1]) / 2, 0, 0); s.add(G.out.group);
  // 太陽（ここだけ動く影）。夜はランプの向きに移って、みんなの足元に影を作る
  const L = G.sun = new THREE.DirectionalLight(oklch(.94, .07, 80), 2.6); L.position.set(...room.sun).multiplyScalar(1.4); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -4.2, right: 3.9, top: 2.9, bottom: -2.9, near: .5, far: 16 }); L.shadow.radius = 3.2; L.shadow.normalBias = .018; L.shadow.bias = -.0004; SUNP.copy(L.position); s.add(L, L.target); L.target.position.set(0, .5, -.2);
  // 映り込み用の窓（環境光を撮るときだけ見せる）
  const E = G.envCards = new THREE.Group(), card = (c, i, w, h, p, to) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.userData.c = c.clone(); m.userData.i = i; m.position.set(...p); m.lookAt(...to); E.add(m); }; card(oklch(.95, .025, 85), 3.4, 1.5, 1.5, [-1.6, 2.4, 4.5], [0, .8, 0]); card(oklch(.95, .025, 85), 3.4, 1.5, 1.5, [.2, 2.4, 4.5], [0, .8, 0]); card(oklch(.95, .025, 85), 3.4, 1.5, 1.5, [2.0, 2.4, 4.5], [0, .8, 0]); card(oklch(.93, .035, 235), 3.6, 2.4, 1.8, [3.5, 1.9, 1.3], [0, 1, .5]); E.visible = false; s.add(E);
  G.pm = new THREE.PMREMGenerator(r); G.time = 0; G.timeT = 0; G.glow = 0; G.envAt = -9;
  G.fx = new PARTS.Fx({ floor: .01 }); G.fx.ground = (x, z) => x > room.table[0] && x < room.table[1] && z > room.table[2] && z < room.table[3] ? room.table[4] + .004 : .012; s.add(G.fx.group);
  Object.assign(G, { tex: { bn, bm, gn, gm, am } });
  G.breads = new PARTS.BreadSet({ pack, normal: bn, mask: bm, cap: 72 }); s.add(G.breads.group); G.snd = new PARTS.Sound({ volume: .85 }); resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
}
/* 部屋の光を撮って、動く物の環境光・映り込みにする */
function captureEnv() {
  const hid = []; for (const o of G.scene.children) if (o !== G.set.group && o !== G.out.group && o !== G.envCards && o.visible && !o.isLight) { o.visible = false; hid.push(o); }
  const n = smooth(.7, 1.35, G.time < 1.9 ? G.time : 0), e = smooth(.4, 1, G.time < 1.9 ? G.time : 0); for (const m of G.envCards.children) m.material.color.copy(m.userData.c).multiplyScalar(m.userData.i * (1 - .86 * n)).multiply(new THREE.Color(1, 1 - .25 * e, 1 - .45 * e + .35 * n)); G.envCards.visible = true; const so = G.sun.shadow.autoUpdate; G.sun.shadow.autoUpdate = false; const old = G.env; G.env = G.pm.fromScene(G.scene, .02, .1, 30, { size: 128, position: V3(.1, 1.15, .7) }); G.scene.environment = G.env.texture; old && old.dispose(); G.sun.shadow.autoUpdate = so; G.sun.shadow.needsUpdate = true; G.envCards.visible = false; for (const o of hid) o.visible = true;
}
const DAYC = oklch(.94, .07, 80), EVEC = oklch(.80, .15, 52), LAMPC = oklch(.88, .10, 70), SUNP = V3(), LAMPP = V3(.9, 5.2, 3.6);
/* 時刻 0 朝 → .5 昼 → 1 夕焼け → 1.45 夜 → 2 夜明け */
function applyTime() {
  const t = G.time, dawn = smooth(1.7, 2, t), e = smooth(.45, 1, t) * (1 - dawn), n = smooth(1.02, 1.45, t) * (1 - dawn), lamp = G.lamp = damp(G.lamp ?? 0, (G.dim ? .30 : 1) * smooth(.62, .95, t) * (1 - dawn), 2.5, G.dt || .016);
  G.set.light = [.84 * (1 - .45 * e) * (1 - .90 * n), lamp * (1.05 + .55 * n), G.glow * 1.35]; const dy = smooth(.55, 0, n), nt = smooth(.55, 1, n), S = G.sun; S.intensity = 2.05 * (1 - .42 * e) * dy + 1.7 * nt * lamp; S.color.copy(DAYC).lerp(EVEC, e); if (nt > 0) S.color.copy(LAMPC); S.position.copy(nt > 0 ? LAMPP : SUNP); G.set.gobo = nt > 0 ? 0 : .85; G.set.direct = nt > 0 ? .30 : 1; G.set.time = G.tl.time; const fl = 1 - .16 * e - .52 * n + .20 * lamp * n; G.fx.lit.setRGB(fl, fl * (1 - .10 * e - .10 * n), fl * (1 - .22 * e - .22 * n)); G.garland.lit = G.fx.lit; G.out.time = t >= 2 ? 0 : t; PARTS.view.tint.value.setRGB(1 + .02 * e, 1 - .01 * e - .02 * n, 1 - .05 * e + .05 * n); PARTS.view.vig.value = .20 + .14 * n;
  const sig = Math.round((G.set.w.value.x) * 9) + Math.round(lamp * 7) * 20 + Math.round(e * 6) * 400 + Math.round(G.glow * 2) * 6000; if (sig !== G.envSig && G.tl.time - G.envAt > .28) { G.envSig = sig; G.envAt = G.tl.time; G.needEnv = true; }
}
/* カメラ：目標（位置・見る点・画角）へゆっくり寄る */
const CAM = { home: { p: [.04, 3.12, 4.62], l: [.04, 1.03, -.30], f: 41 }, oven: { p: [-.08, 2.90, 4.38], l: [-.12, 1.0, -.36], f: 40 }, shop: { p: [.16, 3.02, 4.75], l: [.16, 1.05, -.35], f: 41 }, giant: { p: [.12, 3.0, 4.5], l: [.12, .85, .1], f: 37 }, bake: { p: [-.55, 2.15, 4.05], l: [-1.20, .90, -.60], f: 38 }, party: { p: [.12, 2.55, 4.75], l: [.12, .95, -.1], f: 38 } };
function cameraTo(k, sp = 1.6) { G.camK = k; G.camS = sp; }
function updateCamera(dt) {
  const c = CAM[G.camK || 'home'], q = G.camQ ??= { p: V3(...c.p), l: V3(...c.l), f: c.f }, k = 1 - Math.exp(-(G.camS || 1.6) * dt); q.p.lerp(V3(...c.p), k); q.l.lerp(V3(...c.l), k); q.f += (c.f - q.f) * k; const t = G.tl.time, a = innerWidth / innerHeight; G.cam.position.copy(q.p).add(V3(Math.sin(t * .23) * .035, Math.sin(t * .31) * .02, 0)); G.cam.lookAt(q.l); const f = a < 1.333 ? 2 * Math.atan(Math.tan(q.f * Math.PI / 360) * 1.333 / a) * 180 / Math.PI : q.f; if (Math.abs(G.cam.fov - f) > .001 || G.cam.aspect !== a) { G.cam.fov = f; G.cam.aspect = a; G.cam.updateProjectionMatrix(); }
}
function resize() { const w = innerWidth, h = innerHeight, r = G.renderer; G.pr ??= Math.min(devicePixelRatio || 1, 1.8); r.setPixelRatio(G.pr); r.setSize(w, h, false); PARTS.view.res.value.set(w * G.pr, h * G.pr); }
