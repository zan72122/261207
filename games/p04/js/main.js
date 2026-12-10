// p04 — しゃしんが こうえんに なる（本体）
(function () {
  'use strict';
  const T = THREE, P4 = window.P4, E = P4.ease, SFX = P4.audio;
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const DEG = Math.PI / 180;
  const $ = (id) => document.getElementById(id);
  const canvas = $('c');

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.body.classList.add('nogl');
    return;
  }
  P4.maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const DPR_MAX = Math.min(window.devicePixelRatio || 1, 2);
  let dpr = DPR_MAX;
  let VW = window.innerWidth, VH = window.innerHeight;
  renderer.setPixelRatio(dpr);
  renderer.setSize(VW, VH, false);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  const FOG = new T.Color(0xd9e9f5);
  scene.fog = new T.Fog(FOG, 28, 240);
  const camera = new T.PerspectiveCamera(40, VW / VH, 0.3, 900);

  const HOME = { pos: V3(0, 6.2, 13.5), look: V3(0, 1.9, -6) };
  const TOP = { pos: V3(0, 30, -10.5), look: V3(0, 0, -10.5), up: V3(0, 0, -1) };
  const poseQuat = (pos, look, up) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(pos, look, up || V3(0, 1, 0)));
  const HOME_Q = poseQuat(HOME.pos, HOME.look);
  const TOP_Q = poseQuat(TOP.pos, TOP.look, TOP.up);
  let camMode = 'top';
  function fitCamera() {
    const aspect = VW / VH;
    const hf = 2 * Math.atan(Math.tan(20 * DEG) * 1.43);
    let vf = 2 * Math.atan(Math.tan(hf / 2) / aspect);
    vf = P4.clamp(vf, 34 * DEG, 64 * DEG);
    camera.fov = vf / DEG;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  fitCamera();
  camera.position.copy(TOP.pos);
  camera.quaternion.copy(TOP_Q);

  // ── 空 ──
  const SUN_DIR = V3(-0.45, 0.76, 0.47).normalize();
  function skyMaterial(env) {
    return new T.ShaderMaterial({
      uniforms: {
        top: { value: new T.Color(0x4d9de6) },
        hor: { value: new T.Color(0xdcecf8) },
        gnd: { value: new T.Color(0x6f9a4a) },
        sun: { value: SUN_DIR },
        useG: { value: env ? 1 : 0 },
      },
      vertexShader: 'varying vec3 vDir;\nvoid main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform vec3 top; uniform vec3 hor; uniform vec3 gnd; uniform vec3 sun; uniform float useG; varying vec3 vDir;',
        'void main(){',
        '  vec3 d = normalize(vDir);',
        '  float h = max(d.y, 0.0);',
        '  vec3 c = mix(hor, top, pow(h, 0.5));',
        '  float s = max(dot(d, sun), 0.0);',
        '  c += vec3(1.0,0.96,0.88) * (pow(s, 90.0) * 0.6 + pow(s, 8.0) * 0.06);',
        '  if (useG > 0.5 && d.y < 0.0) c = mix(hor, gnd, smoothstep(0.0, -0.25, d.y));',
        '  gl_FragColor = vec4(c, 1.0);',
        '  #include <tonemapping_fragment>',
        '  #include <colorspace_fragment>',
        '}',
      ].join('\n'),
      side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    });
  }
  const sky = new T.Mesh(new T.SphereGeometry(600, 32, 16), skyMaterial(false));
  sky.renderOrder = -1000;
  sky.frustumCulled = false;
  scene.add(sky);
  {
    const pm = new T.PMREMGenerator(renderer);
    const es = new T.Scene();
    es.add(new T.Mesh(new T.SphereGeometry(100, 32, 16), skyMaterial(true)));
    scene.environment = pm.fromScene(es, 0.02).texture;
    scene.environmentIntensity = 0.85;
    pm.dispose();
  }
  const hemi = new T.HemisphereLight(0xcfe6ff, 0x6d8f4c, 0.45);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff2e0, 2.7);
  sun.position.copy(SUN_DIR).multiplyScalar(70).add(V3(0, 0, -8));
  sun.target.position.set(0, 0, -8);
  scene.add(sun, sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 30, bottom: -30, near: 20, far: 140 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;

  // ── テクスチャと材質 ──
  const tx = {};
  tx.grass = P4.tex.grass();
  tx.soil = P4.tex.soil();
  tx.bark = P4.tex.bark(false);
  tx.barkDark = P4.tex.bark(true);
  tx.leaves = P4.tex.leaves();
  tx.leaves.repeat.set(3, 2);
  tx.leavesN = P4.tex.normalFrom(tx.leaves.image, 2.2);
  tx.leavesN.repeat.set(3, 2);
  tx.blossom = P4.tex.blossom();
  tx.blossom.repeat.set(3, 2);
  tx.sand = P4.tex.sand();
  tx.sand.repeat.set(2, 2);
  tx.wood = P4.tex.wood();
  tx.waterN = P4.tex.waterNormal();
  tx.waterN.repeat.set(3, 2);
  tx.facade = P4.tex.facade();
  tx.wing = P4.tex.wing();
  tx.seeds = P4.tex.seeds();
  tx.glow = P4.tex.glow();
  tx.star = P4.tex.star();
  tx.dust = P4.tex.dust();
  const M = P4.makeMaterials(tx);

  // ── 地面 ──
  {
    const G = 520;
    const geo = new T.PlaneGeometry(G, G, 110, 110);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    const col = new Float32Array(p.count * 3);
    const uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const n = P4.fbm3(x * 0.045, 0.3, z * 0.045, 3);
      const n2 = P4.fbm3(x * 0.012, 4.1, z * 0.012, 2);
      const k = 0.92 + n * 0.3;
      col[i * 3] = k * (1.0 + n2 * 0.25);
      col[i * 3 + 1] = k * (1.0 + n2 * 0.08);
      col[i * 3 + 2] = k * 0.95;
      uv.setXY(i, uv.getX(i) * (G / 4), uv.getY(i) * (G / 4));
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const ground = new T.Mesh(geo, M.grass);
    ground.receiveShadow = true;
    scene.add(ground);
  }
  // 土の小道
  {
    const pts = [V3(-70, 0, -16.6), V3(-36, 0, -15.6), V3(-14, 0, -16.8), V3(6, 0, -15.4), V3(26, 0, -16.6), V3(70, 0, -15.8)];
    const crv = new T.CatmullRomCurve3(pts);
    const N = 160, Wd = 2.6;
    const pos = [], uv = [], idx = [];
    let acc = 0, prev = null;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const pt = crv.getPointAt(s), tg = crv.getTangentAt(s);
      if (prev) acc += pt.distanceTo(prev);
      prev = pt;
      const nx = -tg.z, nz = tg.x;
      for (const side of [-1, 1]) {
        pos.push(pt.x + nx * side * Wd / 2, 0.015, pt.z + nz * side * Wd / 2);
        uv.push(acc / 3, side < 0 ? 0 : 1);
      }
    }
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const ac = P4.mkCanvas(4, 64), ag = ac.getContext('2d');
    const gr = ag.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.28, '#fff'); gr.addColorStop(0.72, '#fff'); gr.addColorStop(1, '#000');
    ag.fillStyle = gr; ag.fillRect(0, 0, 4, 64);
    const am = P4.toTex(ac, { srgb: false });
    const mat = new T.MeshStandardMaterial({ map: tx.soil, alphaMap: am, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 });
    const path = new T.Mesh(geo, mat);
    path.receiveShadow = true;
    path.renderOrder = -1;
    scene.add(path);
  }

  // ── はじめからある公園（タイトルでは平らになっている） ──
  const setPieces = [];
  function addSet(obj, x, z, ry, order, sway) {
    const root = new T.Group(), body = new T.Group();
    root.position.set(x, 0, z);
    root.rotation.y = ry || 0;
    root.add(body);
    body.add(obj);
    scene.add(root);
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
    const sp = { root, body, order, sway };
    setPieces.push(sp);
    return sp;
  }
  addSet(P4.makeBuildings(M), 0, 0, 0, 0);
  addSet(P4.makeTreeLine(M), 0, 0, 0, 0);
  addSet(P4.makeHedge(M, -60, 60, -21.5), 0, 0, 0, 1);
  const bigL = P4.makeTree(M, { seed: 11, scale: 1.3 });
  const bigR = P4.makeTree(M, { seed: 23, scale: 1.2 });
  addSet(bigL.obj, -12.5, -8.5, 0.4, 2, bigL.canopy);
  addSet(bigR.obj, 13.5, -12, -0.7, 3, bigR.canopy);
  addSet(P4.makeBench(M), -7.5, -15.2, 0.15, 4);
  addSet(P4.makeLamp(M), 8.5, -17.6, 0, 4);
  addSet(P4.makeBench(M), 3.5, -14.9, -0.1, 5);

  // ── 雲 ──
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    const m = new T.SpriteMaterial({ map: P4.tex.cloud(i), transparent: true, depthWrite: false, fog: false, opacity: 0.95 });
    const s = new T.Sprite(m);
    const w = 70 + Math.random() * 60;
    s.scale.set(w, w * 0.5, 1);
    s.position.set(-200 + i * 62 + Math.random() * 20, 38 + Math.random() * 30, -220 - Math.random() * 120);
    s.renderOrder = -900;
    scene.add(s);
    clouds.push({ s, v: 0.8 + Math.random() * 0.8 });
  }

  // ── きらきら・土けむり ──
  const fx = [];
  function makeFxPool(texture, n, blending, color) {
    for (let i = 0; i < n; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: texture, color, blending, transparent: true, depthWrite: false, fog: false }));
      s.visible = false;
      scene.add(s);
      fx.push({ s, kind: texture === tx.star ? 'star' : 'dust', life: 0, v: V3(0, 0, 0), size: 1, dur: 1 });
    }
  }
  makeFxPool(tx.star, 40, T.AdditiveBlending, 0xfff1c8);
  makeFxPool(tx.dust, 18, T.NormalBlending, 0xffffff);
  function emit(kind, pos, v, size, dur) {
    const f = fx.find((f) => f.kind === kind && f.life <= 0);
    if (!f) return;
    f.life = 1; f.dur = dur; f.size = size;
    f.s.position.copy(pos);
    f.v.copy(v);
    f.s.visible = true;
  }
  function sparkleAround(center, w, h, n = 14) {
    for (let i = 0; i < n; i++) {
      const p = center.clone().add(V3((Math.random() - 0.5) * w, Math.random() * h, (Math.random() - 0.5) * 0.6));
      emit('star', p, V3((Math.random() - 0.5) * 1.5, 0.6 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5), 0.35 + Math.random() * 0.45, 0.9 + Math.random() * 0.5);
    }
  }
  function dustAt(pos, r, n = 8) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      emit('dust', pos.clone().add(V3(Math.cos(a) * r, 0.15, Math.sin(a) * r)), V3(Math.cos(a) * 1.2, 0.3, Math.sin(a) * 1.2), 0.9 + Math.random() * 0.6, 0.9);
    }
  }
  function updateFx(dt) {
    for (const f of fx) {
      if (f.life <= 0) continue;
      f.life -= dt / f.dur;
      if (f.life <= 0) { f.s.visible = false; continue; }
      f.s.position.addScaledVector(f.v, dt);
      f.v.multiplyScalar(1 - dt * 2.2);
      if (f.kind === 'star') {
        const k = Math.sin(f.life * Math.PI);
        f.s.scale.setScalar(f.size * (0.4 + k));
        f.s.material.opacity = Math.min(1, f.life * 2);
        f.s.material.rotation += dt * 2;
      } else {
        const k = 1 - f.life;
        f.s.scale.setScalar(f.size * (0.5 + k * 1.5));
        f.s.material.opacity = 0.55 * f.life;
      }
    }
  }

  // 地面タップの波紋
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const m = new T.Mesh(new T.RingGeometry(0.82, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    scene.add(m);
    ripples.push({ m, t: 1 });
  }
  function ripple(p) {
    const r = ripples.find((r) => r.t >= 1) || ripples[0];
    r.t = 0; r.m.position.set(p.x, 0.04, p.z); r.m.visible = true;
  }
  // ドラッグ中の目印
  const marker = new T.Mesh(new T.RingGeometry(0.75, 0.95, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false }));
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.05;
  marker.visible = false;
  scene.add(marker);

  // ── モンシロチョウ ──
  const butterflies = [];
  function makeButterfly(i) {
    const g = new T.Group();
    const wg = new T.PlaneGeometry(0.13, 0.13);
    wg.translate(0.065, 0, 0);
    wg.rotateX(Math.PI / 2);
    const wings = [];
    for (const s of [1, -1]) {
      const piv = new T.Group();
      const w = new T.Mesh(wg, M.wing);
      w.scale.x = s;
      piv.add(w);
      g.add(piv);
      wings.push({ piv, s });
    }
    const body = new T.Mesh(new T.CylinderGeometry(0.008, 0.006, 0.07, 6), M.dark);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    g.position.set(i ? 30 : -30, 1.5, -6);
    g.visible = false;
    scene.add(g);
    return { g, wings, v: V3(0, 0, 0), tgt: V3((Math.random() - 0.5) * 10, 1.2, -4 - Math.random() * 5), ph: i * 2, timer: 0 };
  }
  for (let i = 0; i < 2; i++) butterflies.push(makeButterfly(i));
  function butterflyTarget(b) {
    const flowers = things.filter((t) => t.state === 'live' && ['tulip', 'sunflower', 'sakura', 'pond'].includes(t.kind.id));
    if (flowers.length && Math.random() < 0.6) {
      const f = P4.pick(flowers);
      b.tgt.set(f.root.position.x + (Math.random() - 0.5) * 2, 0.6 + Math.random() * 1.2, f.root.position.z + (Math.random() - 0.5) * 1.5);
    } else {
      const z = -11 + Math.random() * 12;
      b.tgt.set((Math.random() - 0.5) * halfWidthAt(z) * 1.6, 0.7 + Math.random() * 1.8, z);
    }
    b.timer = 3 + Math.random() * 4;
  }
  function updateButterflies(dt, t) {
    for (const b of butterflies) {
      if (!b.g.visible) continue;
      b.timer -= dt;
      const d = b.tgt.clone().sub(b.g.position);
      if (d.length() < 0.4 || b.timer < 0) butterflyTarget(b);
      const want = d.normalize().multiplyScalar(1.3);
      b.v.lerp(want, Math.min(1, dt * 1.2));
      b.g.position.addScaledVector(b.v, dt);
      b.g.position.y += Math.sin(t * 9 + b.ph) * dt * 0.5;
      if (b.v.lengthSq() > 0.01) b.g.rotation.y = Math.atan2(b.v.x, b.v.z);
      const f = 0.25 + 1.0 * Math.abs(Math.sin(t * 13 + b.ph));
      for (const w of b.wings) w.piv.rotation.z = w.s * f;
    }
  }

  // ── 写真（カード）を作る ──
  const CARD = { CW: 392, CH: 442, PAD: 16, IW: 360, BOT: 66 };
  const P_BASE = 0.07;
  const photos = {};
  const photoCam = new T.PerspectiveCamera(24, 1, 0.5, 900);
  const things = [];

  function buildInstance(kind) {
    const ctl = kind.make(M);
    const box = new T.Box3().setFromObject(ctl.obj);
    ctl.obj.position.x -= (box.min.x + box.max.x) / 2;
    ctl.obj.position.z -= (box.min.z + box.max.z) / 2;
    ctl.obj.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const size = box.getSize(V3(0, 0, 0));
    return { ctl, w: size.x, h: box.max.y, d: size.z };
  }
  function grabPixels(S) {
    const out = P4.mkCanvas(CARD.IW, CARD.IW);
    const g = out.getContext('2d');
    g.drawImage(renderer.domElement, 0, renderer.domElement.height - S, S, S, 0, 0, CARD.IW, CARD.IW);
    return out;
  }
  let photoRT = null, usePhotoRT = new URLSearchParams(location.search).has('rt');
  function renderSmall(cam, S) {
    sky.position.copy(cam.position);
    if (!usePhotoRT) {
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, S / dpr, S / dpr);
      renderer.setScissor(0, 0, S / dpr, S / dpr);
      renderer.render(scene, cam);
      const c = grabPixels(S);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, VW, VH);
      if (!looksBlank(c)) return c;
      usePhotoRT = true; // 読み取れないブラウザ向け：別の描き方に切りかえる
    }
    if (!photoRT) photoRT = new T.WebGLRenderTarget(CARD.IW, CARD.IW, { colorSpace: T.SRGBColorSpace, samples: 4 });
    renderer.setRenderTarget(photoRT);
    renderer.render(scene, cam);
    const buf = new Uint8Array(CARD.IW * CARD.IW * 4);
    renderer.readRenderTargetPixels(photoRT, 0, 0, CARD.IW, CARD.IW, buf);
    renderer.setRenderTarget(null);
    const c = P4.mkCanvas(CARD.IW, CARD.IW), g = c.getContext('2d');
    const img = g.createImageData(CARD.IW, CARD.IW);
    for (let y = 0; y < CARD.IW; y++) img.data.set(buf.subarray((CARD.IW - 1 - y) * CARD.IW * 4, (CARD.IW - y) * CARD.IW * 4), y * CARD.IW * 4);
    g.putImageData(img, 0, 0);
    return c;
  }
  function looksBlank(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4 * 97) sum += d[i] + d[i + 1] + d[i + 2] + (d[i + 3] < 10 ? -1000 : 0);
    return sum <= 0;
  }
  function composeCard(img) {
    const c = P4.mkCanvas(CARD.CW, CARD.CH), g = c.getContext('2d');
    g.fillStyle = '#fbfaf5';
    g.fillRect(0, 0, CARD.CW, CARD.CH);
    const R = P4.mulberry32(5);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${R() * 0.035})`; g.fillRect(R() * CARD.CW, R() * CARD.CH, 2, 2); }
    g.drawImage(img, CARD.PAD, CARD.PAD, CARD.IW, CARD.IW);
    const gl = g.createLinearGradient(CARD.PAD, CARD.PAD, CARD.PAD + CARD.IW, CARD.PAD + CARD.IW);
    gl.addColorStop(0, 'rgba(255,255,255,0.10)');
    gl.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    g.fillRect(CARD.PAD, CARD.PAD, CARD.IW, CARD.IW);
    g.strokeStyle = 'rgba(0,0,0,0.18)';
    g.lineWidth = 1.5;
    g.strokeRect(CARD.PAD + 0.5, CARD.PAD + 0.5, CARD.IW - 1, CARD.IW - 1);
    return c;
  }
  function makePhoto(kind) {
    const inst = buildInstance(kind);
    if (inst.ctl.photo) inst.ctl.photo();
    const holder = new T.Group();
    holder.add(inst.ctl.obj);
    scene.add(holder);
    let F, target, dir;
    if (kind.mode === 'stand') {
      F = Math.max(inst.w * 1.12, inst.h / 0.86, 1.7) + inst.d * 0.22;
      target = V3(0, (0.5 - P_BASE) * F, 0);
      dir = V3(0, Math.sin(6 * DEG), Math.cos(6 * DEG));
    } else {
      const el = 52 * DEG;
      F = Math.max(inst.w * 1.12, (inst.d * Math.sin(el) + inst.h * Math.cos(el)) * 1.15, 1.7);
      target = V3(0, inst.h * 0.3, 0);
      dir = V3(0, Math.sin(el), Math.cos(el));
    }
    const D = (F / 2) / Math.tan(12 * DEG);
    photoCam.position.copy(target).addScaledVector(dir, D);
    photoCam.lookAt(target);
    photoCam.updateProjectionMatrix();
    const S = Math.min(CARD.IW, renderer.domElement.height, renderer.domElement.width);
    if (inst.ctl.update) inst.ctl.update(0.016, 1.0);
    if (inst.ctl.photo) inst.ctl.photo();
    const img = renderSmall(photoCam, S);
    holder.visible = false;
    const bg = renderSmall(photoCam, S);
    scene.remove(holder);
    P4.disposeTree(holder);
    const comp = composeCard(img);
    const compTex = P4.toTex(comp, { wrap: false });
    const k = F / CARD.IW;
    photos[kind.id] = {
      F, mode: kind.mode, comp, compTex, bgCanvas: bg, bgTex: null, objH: inst.h,
      W: CARD.CW * k, H: CARD.CH * k, B: CARD.BOT * k,
      url: comp.toDataURL('image/jpeg', 0.9),
    };
  }
  function bgTexOf(ph) {
    if (!ph.bgTex) ph.bgTex = P4.toTex(composeCard(ph.bgCanvas), { wrap: false });
    return ph.bgTex;
  }
  function makeCard3D(ph, tex) {
    const geo = new T.PlaneGeometry(ph.W, ph.H);
    geo.translate(0, ph.H / 2, 0);
    const mat = new T.MeshBasicMaterial({ map: tex || ph.compTex, toneMapped: false, transparent: true, side: T.DoubleSide });
    mat.color.setScalar(0.96);
    const m = new T.Mesh(geo, mat);
    m.castShadow = true;
    m.renderOrder = 2;
    scene.add(m);
    return m;
  }
  function removeCard3D(m) {
    scene.remove(m);
    m.geometry.dispose();
    m.material.dispose();
  }

  // ── 置ける場所 ──
  const Z_MIN = -10.5, Z_MAX = 0.2;
  function halfWidthAt(z) {
    const hf = Math.atan(Math.tan((camera.fov * DEG) / 2) * camera.aspect);
    return Math.max(2, (HOME.pos.z - z) * Math.tan(hf) * 0.86);
  }
  // 手前すぎるとカードのトレイにかくれる。高さ h の点がカードの上の線に重なる地面の z を求めて、
  // 寝かせるもの（池など）や小さいもの（はと）は、その分だけ奥へ置く
  function trayLineZ(h) {
    setRay(VW / 2, VH - CH_PX - VH * 0.025);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (d.y > -0.01) return Z_MAX;
    return o.z + (d.z * (h - o.y)) / d.y;
  }
  function zMaxOf(kind) {
    const ph = photos[kind.id];
    const low = kind.mode === 'lay' || (ph && ph.objH < 1.3);
    const h = low ? 0 : Math.min(2, (ph ? ph.objH : 1) * 0.55);
    const z = trayLineZ(h) - kind.radius * (low ? 0.7 : 0.2);
    return P4.clamp(z, Z_MIN + 3, Z_MAX);
  }
  function clampArea(p, kind) {
    p.z = P4.clamp(p.z, Z_MIN, zMaxOf(kind));
    const hw = Math.max(0.5, halfWidthAt(p.z) - kind.radius * 0.6);
    p.x = P4.clamp(p.x, -hw, hw);
    p.y = 0;
    return p;
  }
  const ray = new T.Raycaster();
  const ndc = new T.Vector2();
  function setRay(cx, cy) {
    ndc.set((cx / VW) * 2 - 1, -(cy / VH) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function groundAt(cx, cy) {
    setRay(cx, cy);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (d.y < -0.01) {
      const t = -o.y / d.y;
      const p = o.clone().addScaledVector(d, t);
      if (p.z >= Z_MIN - 3) return p;
    }
    const t = (o.z - Z_MIN) / Math.max(0.05, -d.z);
    return V3(o.x + d.x * t, 0, Z_MIN);
  }
  function overlapScore(x, z, r, except) {
    let md = 1e9;
    for (const th of things) {
      if (th === except || th.state === 'gone' || th.state === 'folding') continue;
      md = Math.min(md, Math.hypot(x - th.pos.x, z - th.pos.z) - th.kind.radius - r);
    }
    return md;
  }
  function findSpot(kind) {
    let best = null, bs = -1e9;
    for (let i = 0; i < 80; i++) {
      const z = P4.lerp(Z_MIN + 0.5, Math.min(Z_MAX - 1.2, zMaxOf(kind)), Math.random());
      const hw = halfWidthAt(z) - kind.radius;
      if (hw < 1) continue;
      const x = (Math.random() * 2 - 1) * hw * 0.9;
      const md = overlapScore(x, z, kind.radius);
      const sc = Math.min(md, 3) + (kind.tall ? -z * 0.2 : 0) - Math.abs(x) * 0.04 + Math.random() * 0.4;
      if (sc > bs) { bs = sc; best = V3(x, 0, z); }
    }
    return best || V3(0, 0, -5);
  }
  function settleSpot(p, kind) {
    // 大きな木は手前に置くと公園がかくれるので、少しうしろへ
    if (kind.tall) p.z = Math.min(p.z, -5.5);
    clampArea(p, kind);
    if (overlapScore(p.x, p.z, kind.radius) > -kind.radius * 0.6) return p;
    let best = p.clone(), bs = -1e9;
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 4;
      const q = clampArea(V3(p.x + Math.cos(a) * r, 0, p.z + Math.sin(a) * r), kind);
      const sc = Math.min(overlapScore(q.x, q.z, kind.radius), 0.5) - q.distanceTo(p) * 0.25 + (kind.tall ? -Math.max(0, q.z + 5.5) * 0.5 : 0);
      if (sc > bs) { bs = sc; best = q; }
    }
    return best;
  }

  // ── 順番待ち（刺激は一度に一つずつ） ──
  const seq = { q: [], busy: false };
  function enqueue(fn) {
    seq.q.push(fn);
    runSeq();
  }
  async function runSeq() {
    if (seq.busy) return;
    seq.busy = true;
    while (seq.q.length) {
      const fn = seq.q.shift();
      try { await fn(); } catch (e) { console.error(e); }
      await P4.wait(0.4);
    }
    seq.busy = false;
  }

  // ── 世界の部品（もの） ──
  const MAX_THINGS = 8;
  let popCount = 0;
  function createThing(kind, P) {
    const inst = buildInstance(kind);
    const root = new T.Group(), lift = new T.Group(), body = new T.Group();
    root.add(lift);
    lift.add(body);
    body.add(inst.ctl.obj);
    root.position.copy(P);
    const yawFace = Math.atan2(HOME.pos.x - P.x, HOME.pos.z - P.z);
    root.rotation.y = yawFace;
    root.visible = false;
    const hw = Math.max(inst.w, 1.3) * 1.1, hh = Math.max(inst.h, 0.9) * 1.05, hd = Math.max(inst.d, 1.3) * 1.1;
    const hit = new T.Mesh(new T.BoxGeometry(hw, hh, hd), new T.MeshBasicMaterial());
    hit.position.y = hh / 2;
    hit.visible = false;
    lift.add(hit);
    scene.add(root);
    const th = {
      kind, ctl: inst.ctl, root, lift, body, hit, yawFace, inst,
      side: P.x > 0 ? -1 : 1, photo: photos[kind.id], state: 'arriving', pos: P.clone(), born: performance.now(), jelly: 0,
    };
    hit.userData.th = th;
    things.push(th);
    return th;
  }
  function disposeThing(th) {
    scene.remove(th.root);
    P4.disposeTree(th.root);
    th.state = 'gone';
    const i = things.indexOf(th);
    if (i >= 0) things.splice(i, 1);
  }
  function cardEndPose(th) {
    const ph = th.photo;
    const q = new T.Quaternion().setFromEuler(new T.Euler(0, th.yawFace, 0));
    let local, lq;
    if (ph.mode === 'stand') {
      local = V3(0, 0, -0.08);
      lq = new T.Quaternion();
    } else {
      local = V3(0, 0.025, ph.B + ph.F / 2);
      lq = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
    }
    return { pos: local.applyQuaternion(q).add(th.root.position), quat: q.clone().multiply(lq), scale: 1 };
  }
  function cardStartPose(rect, ph, rollDeg) {
    const cx = rect.x, cy = rect.y;
    setRay(cx, cy);
    const dir = ray.ray.direction.clone();
    const d0 = 4.0;
    const fwd = V3(0, 0, -1).applyQuaternion(camera.quaternion);
    const depth = d0 * dir.dot(fwd);
    const worldH = 2 * depth * Math.tan((camera.fov * DEG) / 2) * (rect.h / VH);
    const s0 = worldH / ph.H;
    const up = V3(0, 1, 0).applyQuaternion(camera.quaternion);
    const q = camera.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, -(rollDeg || 0) * DEG)));
    const upR = V3(0, 1, 0).applyQuaternion(q);
    const pos = camera.position.clone().addScaledVector(dir, d0).addScaledVector(upR, (-ph.H * s0) / 2);
    void up;
    return { pos, quat: q, scale: s0 };
  }
  function flight(mesh, a, b, dur) {
    const cp = camera.position.clone();
    const appA = a.scale / a.pos.distanceTo(cp), appB = b.scale / b.pos.distanceTo(cp);
    const flutter = new T.Quaternion();
    return P4.anim(dur, (k) => {
      const e = E.inOutCubic(k);
      mesh.position.lerpVectors(a.pos, b.pos, e);
      mesh.position.y += Math.sin(k * Math.PI) * 1.4;
      mesh.quaternion.slerpQuaternions(a.quat, b.quat, E.inOut(k));
      flutter.setFromEuler(new T.Euler(Math.sin(k * 9) * 0.12 * (1 - k), 0, Math.sin(k * 7) * 0.1 * (1 - k)));
      mesh.quaternion.multiply(flutter);
      const app = appA * Math.pow(appB / appA, e);
      mesh.scale.setScalar(app * mesh.position.distanceTo(cp));
    });
  }

  async function popStand(th, card) {
    const ph = th.photo;
    const yBase = ph.B + P_BASE * ph.F;
    await P4.wait(0.5);
    // ① 写真の背景がとけて、ぺらぺらの切り抜きだけが残る
    th.root.visible = true;
    th.body.scale.set(1, 1, 0.02);
    th.lift.position.y = yBase;
    card.material.map = bgTexOf(ph);
    card.material.needsUpdate = true;
    card.castShadow = false;
    SFX.shimmer();
    await P4.anim(0.55, (k) => {
      card.material.opacity = 1 - E.inOut(k);
      card.scale.setScalar(1 + k * 0.05);
    });
    removeCard3D(card);
    await P4.wait(0.2);
    // ② 切り抜きが、くるっと横を向く（うすい紙だとわかる）
    const yaw0 = th.yawFace, side = th.side;
    const thin = yaw0 + side * 1.32;
    SFX.whoosh(0.45, true, 0.03);
    await P4.anim(0.6, (k) => { th.root.rotation.y = P4.lerp(yaw0, thin, E.inOut(k)); });
    await P4.wait(0.18);
    // ③ ぽん！と ふくらんで本物になる
    SFX.pop(popCount++);
    const ctr = th.root.position.clone().add(V3(0, yBase + th.inst.h * 0.5, 0));
    sparkleAround(ctr.clone().add(V3(0, -th.inst.h * 0.5, 0)), Math.max(1.5, th.inst.w), th.inst.h, 16);
    const yawEnd = yaw0 + th.kind.yaw * side;
    await P4.anim(0.6, (k) => {
      th.body.scale.z = P4.lerp(0.02, 1, E.outBack(k, 2.2));
      th.root.rotation.y = P4.lerp(thin, yawEnd, E.out(k));
    });
    // ④ どすん、と地面におりる
    const tf = Math.max(0.22, Math.sqrt((2 * yBase) / 9.8));
    await P4.anim(tf, (k) => { th.lift.position.y = yBase * (1 - k * k); });
    th.lift.position.y = 0;
    SFX.thud(Math.min(1, 0.5 + th.kind.radius * 0.2));
    dustAt(th.root.position, Math.max(0.6, th.kind.radius * 0.6), 9);
    th.state = 'live';
    th.jelly = 1;
    await P4.wait(0.3);
  }
  async function popLay(th, card) {
    await P4.wait(0.45);
    th.root.visible = true;
    th.body.scale.set(1, 0.02, 1);
    th.root.position.y = 0.035;
    SFX.pop(popCount++);
    P4.anim(0.5, (k) => (card.material.opacity = 1 - k)).then(() => removeCard3D(card));
    sparkleAround(th.root.position.clone(), th.photo.F * 0.8, 0.8, 14);
    await P4.anim(0.8, (k) => {
      th.body.scale.y = Math.max(0.02, P4.lerp(0.02, 1, E.outBack(k, 1.6)));
    });
    th.root.position.y = 0;
    th.state = 'live';
    await P4.wait(0.25);
    if (th.ctl.after) th.ctl.after();
    await P4.wait(0.4);
  }
  async function foldThing(th) {
    if (th.state !== 'live') return;
    th.state = 'folding';
    const ph = th.photo;
    const card = makeCard3D(ph, ph.mode === 'stand' ? bgTexOf(ph) : ph.compTex);
    card.material.opacity = 0;
    card.castShadow = false;
    const pose = cardEndPose(th);
    card.position.copy(pose.pos);
    card.quaternion.copy(pose.quat);
    SFX.fold();
    if (ph.mode === 'stand') {
      const yBase = ph.B + P_BASE * ph.F;
      const y0 = th.root.rotation.y, thin = th.yawFace + th.side * 1.32;
      await P4.anim(0.6, (k) => {
        th.root.rotation.y = P4.lerp(y0, thin, E.inOut(k));
        th.lift.position.y = yBase * E.out(k);
      });
      await P4.anim(0.45, (k) => { th.body.scale.z = P4.lerp(1, 0.02, E.inOut(k)); });
      await P4.anim(0.5, (k) => { th.root.rotation.y = P4.lerp(thin, th.yawFace, E.inOut(k)); });
      await P4.anim(0.4, (k) => { card.material.opacity = k; });
      card.material.map = ph.compTex;
      card.material.needsUpdate = true;
    } else {
      await P4.anim(0.6, (k) => { th.body.scale.y = Math.max(0.02, P4.lerp(1, 0.02, E.inOut(k))); });
      await P4.anim(0.4, (k) => { card.material.opacity = k; });
    }
    th.root.visible = false;
    await P4.wait(0.2);
    const p0 = card.position.clone(), q0 = card.quaternion.clone();
    const drift = V3((Math.random() - 0.5) * 8, 16, -14);
    SFX.whoosh(1.0, true, 0.03);
    await P4.anim(1.6, (k) => {
      const e = E.in(k);
      card.position.copy(p0).addScaledVector(drift, e);
      card.quaternion.copy(q0).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.sin(k * 8) * 0.5, k * 3, Math.sin(k * 6) * 0.4)));
      card.material.opacity = 1 - Math.max(0, (k - 0.6) / 0.4);
    });
    removeCard3D(card);
    disposeThing(th);
  }

  // 写真を世界へ（カードを放す）
  async function launch(kind, rect, rollDeg, target) {
    const ph = photos[kind.id];
    const P = target ? settleSpot(target.clone(), kind) : findSpot(kind);
    const th = createThing(kind, P);
    const card = makeCard3D(ph);
    const a = cardStartPose(rect, ph, rollDeg);
    card.position.copy(a.pos);
    card.quaternion.copy(a.quat);
    card.scale.setScalar(a.scale);
    SFX.whoosh(0.75, true, 0.05);
    await flight(card, a, cardEndPose(th), 0.85);
    SFX.pat();
    th.state = 'waiting';
    return new Promise((resolve) => {
      enqueue(async () => {
        th.state = 'popping';
        if (ph.mode === 'stand') await popStand(th, card);
        else await popLay(th, card);
        resolve(th);
        const alive = things.filter((t) => t.state === 'live' || t.state === 'popping' || t.state === 'waiting' || t.state === 'arriving');
        if (alive.length > MAX_THINGS) {
          const oldest = alive.filter((t) => t.state === 'live' && t !== th)[0];
          if (oldest) enqueue(() => P4.wait(0.6).then(() => foldThing(oldest)));
        }
      });
    });
  }

  // ── カード（トレイ） ──
  const cardsEl = $('cards');
  const deck = [];
  function nextKind() {
    if (!deck.length) {
      const ids = P4.KINDS.map((k, i) => i);
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      deck.push(...ids);
    }
    const inTray = slots.filter((s) => s.kind).map((s) => s.kind.id);
    const inWorld = things.map((t) => t.kind.id);
    let idx = deck.findIndex((i) => !inTray.includes(P4.KINDS[i].id) && !inWorld.includes(P4.KINDS[i].id));
    if (idx < 0) idx = deck.findIndex((i) => !inTray.includes(P4.KINDS[i].id));
    if (idx < 0) idx = 0;
    return P4.KINDS[deck.splice(idx, 1)[0]];
  }
  const slots = [0, 1, 2].map((i) => ({ i, el: null, kind: null, state: 'empty', rot: [-5, 2, 6][i], x: 0, y: 0 }));
  let CW_PX = 160, CH_PX = 180, TRAY_TOP = 0;
  function layout() {
    CH_PX = P4.clamp(VH * 0.25, 110, 270);
    CW_PX = (CH_PX * CARD.CW) / CARD.CH;
    const gap = CW_PX * 1.32;
    for (const s of slots) {
      s.x = VW / 2 + (s.i - 1) * gap;
      s.y = VH - CH_PX / 2 - VH * 0.025;
      if (s.el) {
        s.el.style.width = CW_PX + 'px';
        s.el.style.height = CH_PX + 'px';
        if (s.state === 'tray') placeEl(s, s.x, s.y, s.rot, 1);
      }
    }
    TRAY_TOP = VH - CH_PX - VH * 0.06;
  }
  function placeEl(s, x, y, rot, sc) {
    s.el.style.transform = `translate(${x - CW_PX / 2}px, ${y - CH_PX / 2}px) rotate(${rot}deg) scale(${sc})`;
  }
  function fillSlot(s, instant) {
    const kind = nextKind();
    s.kind = kind;
    if (!s.el) {
      s.el = document.createElement('div');
      s.el.className = 'card';
      s.el.appendChild(new Image());
      cardsEl.appendChild(s.el);
      s.el.addEventListener('pointerdown', (e) => onCardDown(e, s));
    }
    s.el.firstChild.src = photos[kind.id].url;
    s.el.style.width = CW_PX + 'px';
    s.el.style.height = CH_PX + 'px';
    s.el.style.visibility = 'visible';
    s.el.classList.remove('lifted');
    s.state = 'tray';
    if (instant) {
      s.el.style.transition = 'none';
      placeEl(s, s.x, s.y, s.rot, 1);
    } else {
      s.el.style.transition = 'none';
      placeEl(s, s.x, VH + CH_PX, s.rot, 1);
      void s.el.offsetWidth;
      s.el.style.transition = 'transform .7s cubic-bezier(.2,.9,.3,1.15)';
      placeEl(s, s.x, s.y, s.rot, 1);
      SFX.paper();
    }
  }
  function showTray() {
    layout();
    slots.forEach((s, i) => setTimeout(() => fillSlot(s, false), i * 160));
  }
  let placedCount = 0;
  async function useSlot(s, cx, cy, toPoint, auto) {
    if (s.state !== 'tray' && s.state !== 'drag') return;
    s.state = 'flying';
    const kind = s.kind;
    s.el.style.transition = 'none';
    s.el.style.visibility = 'hidden';
    s.kind = null;
    placedCount++;
    lastPlace = performance.now();
    hideHand();
    const th = await launch(kind, { x: cx, y: cy, h: CH_PX * (auto ? 1 : 1.12) }, auto ? s.rot : 0, toPoint);
    void th;
    await P4.wait(0.6);
    s.state = 'empty';
    fillSlot(s, false);
  }

  // ── 指のヒント ──
  const hand = $('hand');
  const ghost = $('ghost');
  let handBusy = false, holdHand = false;
  function hideHand() {
    hand.style.opacity = 0;
    ghost.style.opacity = 0;
    handBusy = false;
  }
  function setHand(x, y, sc) {
    hand.style.transform = `translate(${x - 46}px, ${y - 6}px) scale(${sc || 1})`;
  }
  async function handTitle() {
    handBusy = true;
    hand.style.transition = 'opacity .5s';
    setHand(VW * 0.52, VH * 0.46);
    hand.style.opacity = 0.95;
    for (let i = 0; i < 3 && state === 'title'; i++) {
      await sleep(500);
      hand.animate([{ transform: hand.style.transform }, { transform: hand.style.transform + ' scale(0.88)' }, { transform: hand.style.transform }], { duration: 500 });
      tapRing(VW * 0.52, VH * 0.46);
      await sleep(900);
    }
  }
  function tapRing(x, y) {
    const r = document.createElement('div');
    r.className = 'tapring';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 900);
  }
  async function handDrag() {
    const s = slots[1];
    if (handBusy || s.state !== 'tray' || state !== 'play') return;
    handBusy = true;
    const x0 = s.x, y0 = s.y, x1 = VW * 0.5 + (Math.random() - 0.5) * VW * 0.2, y1 = VH * 0.5;
    ghost.style.width = CW_PX + 'px';
    ghost.style.height = CH_PX + 'px';
    ghost.firstChild.src = photos[s.kind.id].url;
    hand.style.transition = 'opacity .4s';
    setHand(x0, y0);
    hand.style.opacity = 0.95;
    await sleep(600);
    if (!handBusy) return;
    tapRing(x0, y0);
    ghost.style.transition = 'none';
    ghost.style.transform = `translate(${x0 - CW_PX / 2}px, ${y0 - CH_PX / 2}px) scale(1.08)`;
    ghost.style.opacity = 0.55;
    await sleep(250);
    const t0 = performance.now(), dur = 1300;
    await new Promise((res) => {
      const step = () => {
        if (!handBusy) return res();
        const k = Math.min(1, (performance.now() - t0) / dur);
        const e = E.inOut(k);
        const x = P4.lerp(x0, x1, e), y = P4.lerp(y0, y1, e) - Math.sin(k * Math.PI) * 30;
        setHand(x, y);
        ghost.style.transform = `translate(${x - CW_PX / 2}px, ${y - CH_PX / 2}px) scale(1.08) rotate(${Math.sin(k * 6) * 4}deg)`;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    await sleep(400);
    while (holdHand && handBusy) await sleep(200);
    ghost.style.transition = 'opacity .5s';
    ghost.style.opacity = 0;
    hand.style.opacity = 0;
    await sleep(500);
    handBusy = false;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ── 入力 ──
  let state = 'loading';
  let lastInput = performance.now(), lastPlace = performance.now();
  const ptrs = new Map();
  function unlock() { SFX.unlock(); }
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('touchend', unlock, true);
  window.addEventListener('click', unlock, true);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  function onCardDown(e, s) {
    e.preventDefault();
    e.stopPropagation();
    lastInput = performance.now();
    if (state !== 'play' || s.state !== 'tray') return;
    hideHand();
    s.el.setPointerCapture && s.el.setPointerCapture(e.pointerId);
    s.state = 'drag';
    s.el.style.transition = 'transform .12s';
    s.el.classList.add('lifted');
    const it = { type: 'card', s, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false };
    ptrs.set(e.pointerId, it);
    placeEl(s, s.x, s.y - 10, 0, 1.12);
    SFX.paper();
  }
  window.addEventListener('pointerdown', (e) => {
    lastInput = performance.now();
    if (state === 'title') { startOpening(true); return; }
    if (state !== 'play') return;
    if (ptrs.has(e.pointerId)) return;
    if (e.target.closest && e.target.closest('.card')) return;
    const hits = hitThing(e.clientX, e.clientY);
    if (hits) {
      ptrs.set(e.pointerId, { type: 'thing', th: hits, x0: e.clientX, y0: e.clientY, moved: false, off: null });
    } else {
      ptrs.set(e.pointerId, { type: 'ground', x0: e.clientX, y0: e.clientY });
    }
  });
  window.addEventListener('pointermove', (e) => {
    const it = ptrs.get(e.pointerId);
    if (!it) return;
    lastInput = performance.now();
    if (it.type === 'card') {
      it.x = e.clientX; it.y = e.clientY;
      if (Math.hypot(it.x - it.x0, it.y - it.y0) > 12) it.moved = true;
      const s = it.s;
      const dx = it.x - it.x0, dy = it.y - it.y0;
      s.el.style.transition = 'none';
      placeEl(s, s.x + dx, s.y - 10 + dy, P4.clamp(dx * 0.03, -8, 8), 1.12);
      if (it.y < TRAY_TOP) {
        const p = clampArea(groundAt(it.x, it.y), s.kind);
        marker.position.x = p.x; marker.position.z = p.z;
        marker.visible = true;
      } else marker.visible = false;
    } else if (it.type === 'thing') {
      const th = it.th;
      if (!it.moved && Math.hypot(e.clientX - it.x0, e.clientY - it.y0) > 14 && th.state === 'live') {
        it.moved = true;
        th.state = 'dragging';
        it.off = th.root.position.clone().sub(groundAt(it.x0, it.y0));
        it.off.y = 0;
        P4.anim(0.2, (k) => (th.lift.position.y = 0.6 * E.out(k)));
        SFX.paper();
      }
      if (it.moved && th.state === 'dragging') {
        const p = groundAt(e.clientX, e.clientY).add(it.off);
        th.dragTo = clampArea(p, th.kind);
      }
    }
  });
  function endPtr(e) {
    const it = ptrs.get(e.pointerId);
    if (!it) return;
    ptrs.delete(e.pointerId);
    if (it.type === 'card') {
      marker.visible = false;
      const s = it.s;
      s.el.classList.remove('lifted');
      if (it.moved && it.y < TRAY_TOP) {
        const p = groundAt(it.x, it.y);
        useSlot(s, it.x, it.y, p, false);
      } else {
        useSlot(s, s.x, s.y - 10, null, false);
      }
    } else if (it.type === 'thing') {
      const th = it.th;
      if (it.moved && th.state === 'dragging') {
        const y0 = th.lift.position.y;
        th.pos.copy(th.dragTo || th.root.position);
        th.dragTo = null;
        P4.anim(0.22, (k) => (th.lift.position.y = y0 * (1 - k * k))).then(() => {
          th.lift.position.y = 0;
          th.root.position.copy(th.pos);
          th.state = 'live';
          th.jelly = 0.8;
          SFX.thud(0.6);
          dustAt(th.root.position, 0.6, 6);
        });
      } else if (th.state === 'live') {
        th.jelly = 1;
        th.ctl.tap();
      }
    } else if (it.type === 'ground') {
      if (Math.hypot(e.clientX - it.x0, e.clientY - it.y0) < 20) {
        const p = groundAt(e.clientX, e.clientY);
        if (p.z > Z_MIN - 2) {
          ripple(p);
          SFX.chime(SFX.PENTA[Math.floor(Math.random() * 6) + 3], 0, 0.05);
          const b = butterflies[Math.floor(Math.random() * butterflies.length)];
          if (b && b.g.visible) { b.tgt.set(p.x, 1.0, p.z); b.timer = 4; }
        }
      }
    }
  }
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);

  function hitThing(cx, cy) {
    setRay(cx, cy);
    const hs = things.filter((t) => t.state === 'live').map((t) => t.hit);
    if (!hs.length) return null;
    const r = ray.intersectObjects(hs, false);
    return r.length ? r[0].object.userData.th : null;
  }

  // ── タイトル → 開幕 ──
  const stage = $('stage');
  async function startOpening(byTap) {
    if (state !== 'title') return;
    state = 'opening';
    hideHand();
    if (byTap) { SFX.paper(); SFX.chime(SFX.PENTA[5], 0.05, 0.08); }
    stage.classList.remove('title');
    $('table').style.opacity = 0;
    $('frame').style.opacity = 0;
    await P4.wait(1.2);
    // 写真が寝ころんで地面になり、空が見えてくる
    SFX.whoosh(2.0, true, 0.045);
    camMode = 'anim';
    const p0 = camera.position.clone(), q0 = camera.quaternion.clone();
    await P4.anim(2.6, (k) => {
      const e = E.inOutCubic(k);
      camera.position.lerpVectors(p0, HOME.pos, e);
      camera.position.y += Math.sin(k * Math.PI) * 3;
      camera.quaternion.slerpQuaternions(q0, HOME_Q, e);
    });
    camMode = 'home';
    await P4.wait(0.7);
    // 平らな公園が、ひとつずつ立ち上がる
    const orders = [...new Set(setPieces.map((s) => s.order))].sort((a, b) => a - b);
    for (const o of orders) {
      const group = setPieces.filter((s) => s.order === o);
      SFX.pop(o);
      for (const s of group) {
        if (o >= 2) sparkleAround(s.root.position.clone(), 2.5, 1.0, 8);
        P4.anim(0.8, (k) => (s.body.scale.y = Math.max(0.02, P4.lerp(0.02, 1, E.outBack(k, 1.6))))).then(() => {
          if (o >= 2) { SFX.thud(0.35); }
        });
      }
      await P4.wait(o < 2 ? 0.85 : 0.65);
    }
    await P4.wait(1.0);
    butterflies.forEach((b) => (b.g.visible = true));
    state = 'play';
    lastInput = performance.now();
    lastPlace = performance.now();
    showTray();
  }

  // ── 放っておいても動く世界 ──
  let birdT = 4, autoCount = 0;
  function idleTick(dt) {
    birdT -= dt;
    if (birdT <= 0) { SFX.bird(0.025 + Math.random() * 0.015); birdT = 5 + Math.random() * 9; }
    if (noIdle) return;
    if (state === 'title') {
      if (performance.now() - lastInput > 9000 && titleReady) startOpening(false);
      return;
    }
    if (state !== 'play') return;
    const idle = (performance.now() - lastInput) / 1000;
    const sinceP = (performance.now() - lastPlace) / 1000;
    if (ptrs.size || seq.busy || handBlocked()) return;
    if (placedCount === 0) {
      if (idle > 3.5 && !handBusy) handDrag();
      if (idle > 13 && sinceP > 13) autoPlace();
    } else {
      if (idle > 22 && !handBusy && Math.floor(idle) % 22 === 0) handDrag();
      if (idle > 26 && sinceP > 26) autoPlace();
    }
  }
  function handBlocked() {
    return things.some((t) => t.state === 'arriving' || t.state === 'waiting' || t.state === 'popping' || t.state === 'folding' || t.state === 'dragging') ||
      slots.some((s) => s.state === 'flying' || s.state === 'drag');
  }
  function autoPlace() {
    const s = slots.find((s) => s.state === 'tray');
    if (!s) return;
    autoCount++;
    lastPlace = performance.now();
    hideHand();
    // 風にのって、カードがひとりでに飛んでいく
    s.state = 'flying';
    s.el.style.transition = 'transform .5s ease-in-out';
    placeEl(s, s.x, s.y - CH_PX * 0.25, s.rot + 8, 1.05);
    SFX.whoosh(0.5, true, 0.03);
    setTimeout(() => { s.state = 'tray'; useSlot(s, s.x, s.y - CH_PX * 0.25, null, true); }, 520);
  }

  // ── 描画ループ ──
  let last = performance.now(), time = 0, timeScale = 1, pauseAt = 0, perfLock = false, noIdle = false;
  let perfAcc = 0, perfN = 0, perfHold = 3;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.1) dt = 0.1;
    if (dt <= 0) dt = 0.001;
    dt *= timeScale;
    time += dt;
    if (pauseAt && time >= pauseAt) { pauseAt = 0; timeScale = 0; }
    P4.updateTweens(dt);
    for (const th of things) {
      if (th.state === 'gone') continue;
      th.ctl.update(dt, time);
      if (th.state === 'dragging' && th.dragTo) th.root.position.lerp(th.dragTo, Math.min(1, dt * 12));
      if (th.jelly > 0) {
        th.jelly = Math.max(0, th.jelly - dt * 1.6);
        const w = Math.sin((1 - th.jelly) * 18) * th.jelly * 0.07;
        th.lift.scale.set(1 + w, 1 - w, 1 + w);
      }
    }
    for (const s of setPieces) if (s.sway && s.body.scale.y > 0.9) { s.sway.rotation.z = Math.sin(time * 0.6 + s.order) * 0.01; s.sway.rotation.x = Math.sin(time * 0.45 + s.order) * 0.007; }
    for (const c of clouds) {
      c.s.position.x += c.v * dt;
      if (c.s.position.x > 260) c.s.position.x = -260;
    }
    for (const r of ripples) {
      if (r.t >= 1) { r.m.visible = false; continue; }
      r.t = Math.min(1, r.t + dt * 1.4);
      r.m.scale.setScalar(0.3 + r.t * 1.4);
      r.m.material.opacity = 0.7 * (1 - r.t);
    }
    if (marker.visible) {
      marker.material.opacity = 0.55 + Math.sin(time * 8) * 0.2;
      marker.scale.setScalar(1 + Math.sin(time * 4) * 0.05);
    }
    updateButterflies(dt, time);
    updateFx(dt);
    idleTick(dt);
    if (camMode === 'home') {
      camera.position.set(HOME.pos.x + Math.sin(time * 0.11) * 0.18, HOME.pos.y + Math.sin(time * 0.17) * 0.07, HOME.pos.z);
      camera.lookAt(HOME.look);
    }
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
    // 重いときは解像度を少し下げる
    if (state === 'play' || state === 'opening') {
      perfAcc += dt; perfN++;
      if (perfAcc > 2) {
        const avg = perfAcc / perfN;
        perfHold -= 1;
        if (!perfLock && perfHold <= 0 && avg > 0.024 && dpr > 1.0) {
          dpr = Math.max(1.0, dpr - 0.25);
          renderer.setPixelRatio(dpr);
          renderer.setSize(VW, VH, false);
          perfHold = 2;
        }
        perfAcc = 0; perfN = 0;
      }
    }
  }

  window.addEventListener('resize', () => {
    VW = window.innerWidth; VH = window.innerHeight;
    renderer.setSize(VW, VH, false);
    fitCamera();
    layout();
  });

  // ── はじまり ──
  let titleReady = false;
  async function boot() {
    $('table').style.backgroundImage = `url(${P4.tex.tableDataURL(1024, 768)})`;
    stage.classList.add('title');
    await sleep(30);
    // 写真を作る（部品はまだ立体のまま）
    for (const k of P4.KINDS) {
      makePhoto(k);
      await sleep(0);
    }
    // 公園を平らにして、真上から見た「写真」にする
    for (const s of setPieces) s.body.scale.y = 0.02;
    camera.position.copy(TOP.pos);
    camera.quaternion.copy(TOP_Q);
    renderer.setViewport(0, 0, VW, VH);
    state = 'title';
    requestAnimationFrame((t) => { last = t; frame(t); });
    await sleep(200);
    $('develop').style.opacity = 0;
    lastInput = performance.now();
    await sleep(1800);
    titleReady = true;
    if (state === 'title') handTitle();
    lastInput = performance.now();
  }
  layout();
  boot();

  // テスト用（スクリーンショット自動撮影など）
  window.__p04 = {
    get state() { return state; },
    get things() { return things; },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr, tex: renderer.info.memory.textures, geo: renderer.info.memory.geometries }),
    start: () => startOpening(false),
    place: (id, x, z) => {
      const kind = P4.KINDS.find((k) => k.id === id);
      return launch(kind, { x: VW / 2, y: VH - CH_PX / 2, h: CH_PX }, 0, V3(x, 0, z));
    },
    tap: (i) => { const th = things[i]; if (th && th.state === 'live') { th.jelly = 1; th.ctl.tap(); } },
    fold: (i) => foldThing(things[i]),
    slots,
    project: (x, y, z) => { const v = V3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * VW, y: (1 - v.y) / 2 * VH }; },
    photos,
    forceRT: () => { usePhotoRT = true; },
    set timeScale(v) { timeScale = v; },
    get timeScale() { return timeScale; },
    get time() { return time; },
    pauseAt: (t, sp) => { pauseAt = t; timeScale = sp || 1; },
    set noIdle(v) { noIdle = v; },
    set holdHand(v) { holdHand = v; },
    zmax: () => P4.KINDS.map((k) => k.id + ':' + zMaxOf(k).toFixed(2) + ' h' + photos[k.id].objH.toFixed(2)).join(' '),
    lockDpr: () => { perfLock = true; },
  };
})();
