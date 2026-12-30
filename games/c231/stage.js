// stage.js — 部屋、棚、器の陳列、道具のメッシュ
(function () {
'use strict';
const S = window.STAGE = {};
const K = window.KILN;
const V3 = THREE.Vector3;

S.WALL_Z = 0;
S.ROOM_X = 7.0;

// 3つの段階
S.STATIONS = [
  { id: 1, x: -4.3, kind: 'wall', target: [-4.3, 0.8, 0.5], dist: 3.75, yaw: 0, pitch: 0.34 },
  { id: 2, x: 0.0, kind: 'board', target: [0.0, 0.42, 0.7], dist: 3.7, yaw: 0, pitch: 0.38 },
  { id: 3, x: 4.4, kind: 'tall', target: [4.4, 0.92, 0.7], dist: 4.35, yaw: 0, pitch: 0.27 }
];
S.TOOLSETS = [
  ['iron', 'iron', 'iron'],
  ['bat', 'bat', 'iron', 'iron'],
  ['bowl', 'wave', 'bat', 'iron', 'iron']
];
// 陳列（型, 模様, x, 段, 大きさ）
S.LAYOUT = [
  [ ['cup', 7, -0.38, 0, 1.05], ['bud', 9, 0, 0, 1.0], ['tokkuri', 10, 0.38, 0, 0.95],
    ['tokkuri', 5, -0.38, 1, 1.0], ['bowl', 13, 0, 1, 0.82], ['gourd', 11, 0.38, 1, 1.0],
    ['bud', 0, -0.38, 2, 1.05], ['gourd', 1, 0, 2, 1.1], ['bud', 2, 0.38, 2, 0.95] ],
  [ ['tsubo', 0, -0.76, 1, 1.0], ['jar', 3, 0, 1, 1.0], ['tsubo', 14, 0.76, 1, 0.95],
    ['wide', 6, -0.74, 0, 1.0], ['wide', 4, 0, 0, 1.05], ['wide', 12, 0.74, 0, 0.98] ],
  [ ['vase', 6, -0.55, 0, 1.1], ['amph', 10, 0, 0, 1.0], ['vase', 12, 0.55, 0, 1.05],
    ['bowl', 0, -0.62, 1, 0.9], ['plate', 5, -0.2, 1, 1.0], ['vase', 14, 0.2, 1, 0.95], ['gourd', 9, 0.6, 1, 1.15],
    ['cup', 8, -0.64, 2, 1.0], ['bud', 11, -0.32, 2, 1.0], ['tokkuri', 1, 0, 2, 1.0], ['cup', 13, 0.32, 2, 0.95], ['bud', 7, 0.64, 2, 1.0],
    ['plate', 13, -0.56, 3, 0.95], ['tokkuri', 3, -0.16, 3, 1.0], ['bud', 4, 0.18, 3, 1.1], ['plate', 2, 0.56, 3, 0.92] ]
];

function tex(canvas, srgb, rep) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = S.aniso || 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}

// 箱を1つのジオメトリにまとめる [cx,cy,cz,sx,sy,sz]
function boxes(list) {
  const pos = [], nor = [], uv = [], idx = [];
  let vc = 0;
  for (const b of list) {
    const g = new THREE.BoxGeometry(b[3], b[4], b[5]);
    const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv;
    const L = Math.max(b[3], b[4], b[5]);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      pos.push(x + b[0], y + b[1], z + b[2]); nor.push(n.getX(i), n.getY(i), n.getZ(i));
      // 長い辺に木目を流す
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
      let u, w;
      if (b[3] === L) { u = (x + b[0]) * 0.7; w = ax > 0.5 ? (z + b[2]) * 0.7 : (ay > 0.5 ? (z + b[2]) * 0.7 : (y + b[1]) * 0.7); }
      else if (b[4] === L) { u = (y + b[1]) * 0.7; w = ax > 0.5 ? (z + b[2]) * 0.7 : (x + b[0]) * 0.7; }
      else { u = (z + b[2]) * 0.7; w = ay > 0.5 ? (x + b[0]) * 0.7 : (y + b[1]) * 0.7; }
      uv.push(u + b[0] * 0.13, w + b[1] * 0.37);
    }
    for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + vc);
    vc += p.count;
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
S.boxes = boxes;

S.init = function (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  S.dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(S.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  S.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#15110f');
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 40);
  camera.position.set(0, 2.2, 6.5);
  scene.add(camera);
  S.renderer = renderer; S.scene = scene; S.camera = camera;

  // 映り込み用の簡易な部屋
  const pm = new THREE.PMREMGenerator(renderer);
  const es = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: '#3a2f28', side: THREE.BackSide }));
  room.position.y = 2; es.add(room);
  const lamp = function (x, y, z, sx, sy, sz, c) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); es.add(m); };
  lamp(0, 4.8, 0, 4, 0.1, 2, '#fff1dc');
  lamp(-5.8, 2.2, 1, 0.1, 1.6, 2.6, '#cfe0ff');
  lamp(5.8, 2.4, -1, 0.1, 1.2, 1.6, '#ffd9b0');
  lamp(0, 2, 5.8, 3, 1.5, 0.1, '#f8eee0');
  const envRT = pm.fromScene(es, 0.03);
  scene.environment = envRT.texture;
  pm.dispose();

  // 光
  S.hemi = new THREE.HemisphereLight('#ffeedd', '#4a3426', 0.55);
  scene.add(S.hemi);
  const key = new THREE.DirectionalLight('#ffe4c4', 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -2.6; sc.right = 2.6; sc.top = 2.6; sc.bottom = -1.6; sc.near = 0.5; sc.far = 14;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
  scene.add(key); scene.add(key.target);
  S.key = key;
  const fill = new THREE.DirectionalLight('#bcd0ff', 0.45);
  fill.position.set(6, 3, 5); scene.add(fill);
  S.fill = fill;

  // 釉薬アトラス
  const atlas = K.buildAtlas();
  const colTex = tex(atlas.color, true), ormTex = tex(atlas.orm, false);
  S.glaze = new THREE.MeshPhysicalMaterial({
    map: colTex, roughnessMap: ormTex, metalnessMap: ormTex, clearcoatMap: ormTex,
    roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.0
  });
  const ct = tex(K.crackCanvas(), true); ct.wrapS = ct.wrapT = THREE.RepeatWrapping;
  S.crackMat = new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  buildRoom(scene);
  S.shelves = S.STATIONS.map(function (st) { return buildShelf(scene, st); });
  return S;
};

function buildRoom(scene) {
  const floorTex = tex(K.floorCanvas(), true, [3.2, 1.6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0, envMapIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 3.6); floor.receiveShadow = true;
  scene.add(floor);
  const plaster = tex(K.plasterCanvas('#d9cdb8'), true, [6, 1.6]);
  const wallMat = new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.92, color: '#ffffff' });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.4), wallMat);
  wall.position.set(0, 1.7, 0); wall.receiveShadow = true; scene.add(wall);
  for (const sx of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.4), wallMat);
    sw.rotation.y = -sx * Math.PI / 2; sw.position.set(sx * S.ROOM_X, 1.7, 3.6); sw.receiveShadow = true; scene.add(sw);
  }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ color: '#e9e0d2', roughness: 0.95, emissive: '#4a4036' }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.4, 3.6); scene.add(ceil);
  // 腰板・幅木・見切り
  const wain = tex(K.woodCanvas(512, 128, '#5d3e2a', '#2a180e', 11), true, [1, 1]);
  const wainMat = new THREE.MeshStandardMaterial({ map: wain, roughness: 0.55, color: '#e8d2bb' });
  const parts = [[0, 0.46, 0.008, 16, 0.92, 0.016], [0, 0.94, 0.02, 16, 0.045, 0.04], [0, 0.06, 0.022, 16, 0.12, 0.044], [0, 3.36, 0.03, 16, 0.08, 0.06]];
  for (let x = -7.5; x <= 7.5; x += 0.75) parts.push([x, 0.5, 0.02, 0.025, 0.62, 0.012]);
  const wainMesh = new THREE.Mesh(boxes(parts), wainMat);
  wainMesh.receiveShadow = true; scene.add(wainMesh);
  // 窓（夜明けへ変わる空）
  const sky = document.createElement('canvas'); sky.width = 64; sky.height = 256;
  S.skyCanvas = sky;
  S.skyTex = tex(sky, true);
  S.paintSky(0);
  const frameMat = new THREE.MeshStandardMaterial({ color: '#efe6d8', roughness: 0.5 });
  S.windows = [];
  for (const wx of [-2.15, 2.2]) {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.15), new THREE.MeshBasicMaterial({ map: S.skyTex, toneMapped: false }));
    glass.position.set(wx, 1.72, 0.005); scene.add(glass);
    const f = [[wx, 1.14, 0.03, 1.04, 0.07, 0.06], [wx, 2.3, 0.03, 1.04, 0.07, 0.06], [wx - 0.485, 1.72, 0.03, 0.07, 1.23, 0.06], [wx + 0.485, 1.72, 0.03, 0.07, 1.23, 0.06],
      [wx, 1.72, 0.02, 0.03, 1.15, 0.03], [wx, 1.72, 0.02, 0.9, 0.03, 0.03], [wx, 1.11, 0.08, 1.16, 0.035, 0.16]];
    const fm = new THREE.Mesh(boxes(f), frameMat); fm.castShadow = true; scene.add(fm);
    S.windows.push(glass);
  }
  // 時計（大みそか 11:58）
  const clock = new THREE.Group();
  const face = document.createElement('canvas'); face.width = face.height = 256;
  const fx = face.getContext('2d');
  fx.fillStyle = '#f6f0e4'; fx.beginPath(); fx.arc(128, 128, 126, 0, Math.PI * 2); fx.fill();
  fx.fillStyle = '#3a2a20';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; fx.save(); fx.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); fx.rotate(a); fx.fillRect(-3, -12, 6, i % 3 ? 14 : 24); fx.restore(); }
  const faceMesh = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshStandardMaterial({ map: tex(face, true), roughness: 0.4 }));
  faceMesh.position.z = 0.03; clock.add(faceMesh);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.018, 12, 48), new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.4, metalness: 0.2 }));
  rim.position.z = 0.03; rim.castShadow = true; clock.add(rim);
  const handMat = new THREE.MeshStandardMaterial({ color: '#221a15', roughness: 0.5 });
  S.hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.006), handMat); S.hourHand.geometry.translate(0, 0.045, 0);
  S.minHand = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.16, 0.006), handMat); S.minHand.geometry.translate(0, 0.07, 0);
  S.hourHand.position.z = 0.04; S.minHand.position.z = 0.045;
  clock.add(S.hourHand); clock.add(S.minHand);
  clock.position.set(0, 1.95, 0); scene.add(clock);
  S.setClock(11 * 60 + 58);
  // カレンダー（最後の一枚）
  const cal = document.createElement('canvas'); cal.width = 128; cal.height = 160;
  const cx = cal.getContext('2d');
  cx.fillStyle = '#fbf8f1'; cx.fillRect(0, 0, 128, 160);
  cx.fillStyle = '#b8352a'; cx.fillRect(0, 0, 128, 34);
  cx.fillStyle = '#fff'; cx.font = 'bold 24px sans-serif'; cx.textAlign = 'center'; cx.fillText('12', 64, 26);
  cx.fillStyle = '#b8352a'; cx.font = 'bold 86px sans-serif'; cx.fillText('31', 64, 128);
  const calMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.325), new THREE.MeshStandardMaterial({ map: tex(cal, true), roughness: 0.8 }));
  calMesh.position.set(-3.0, 1.62, 0.012); calMesh.rotation.z = 0.03; scene.add(calMesh);
}

S.paintSky = function (t) {
  const c = S.skyCanvas.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  const lerp = function (a, b) { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, t).getHexString(); };
  g.addColorStop(0, lerp('#0b1430', '#5f8fd0'));
  g.addColorStop(0.55, lerp('#1a2350', '#f6c7a0'));
  g.addColorStop(1, lerp('#2a2340', '#ffd27a'));
  c.fillStyle = g; c.fillRect(0, 0, 64, 256);
  c.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - t)) + ')';
  const r = K.rng(3);
  for (let i = 0; i < 26; i++) c.fillRect(r() * 64, r() * 150, 1.2, 1.2);
  if (S.skyTex) S.skyTex.needsUpdate = true;
};
S.setClock = function (minutes) {
  S.minHand.rotation.z = -(minutes % 60) / 60 * Math.PI * 2;
  S.hourHand.rotation.z = -((minutes / 60) % 12) / 12 * Math.PI * 2;
};

// ------------------------------------------------------------ 棚
// 棚のローカル座標：原点＝前下端の中央、奥は -z
function buildShelf(scene, st) {
  const group = new THREE.Group();
  const sh = { st: st, group: group, boards: [], colliders: [], depth: 0, height: 0, beta: 0, omega: 0, state: 'STAND', id: st.id };
  let woodBase, woodDark, list = [], metal = [];
  if (st.kind === 'wall') {
    const D = 0.27, Wd = 1.18, T = 0.035;
    sh.depth = D; woodBase = '#b98a5c'; woodDark = '#5a3a20';
    for (const top of [0.8, 1.2, 1.6]) {
      list.push([0, top - T / 2, -D / 2, Wd, T, D]);
      sh.boards.push({ x0: -Wd / 2 + 0.02, x1: Wd / 2 - 0.02, z0: -D, z1: 0, top: top });
      for (const bx of [-0.42, 0.42]) {
        metal.push([bx, top - T - 0.08, -D + 0.012, 0.022, 0.16, 0.024]);
        metal.push([bx, top - T - 0.012, -D / 2 - 0.02, 0.022, 0.024, D - 0.06]);
        metal.push([bx, top - T - 0.055, -D * 0.62, 0.016, 0.016, 0.16]);
      }
    }
    sh.height = 1.62;
  } else if (st.kind === 'board') {
    const D = 0.46, Wd = 2.4, P = 0.045;
    sh.depth = D; woodBase = '#6e4428'; woodDark = '#2c170b';
    list.push([0, 0.56, -D / 2, Wd + 0.04, 0.04, D + 0.02]);            // 天板
    list.push([0, 0.105, -D / 2, Wd - P * 2, 0.03, D - 0.02]);           // 地板
    list.push([-Wd / 2 + P / 2, 0.27, -D / 2, P, 0.54, D]);
    list.push([Wd / 2 - P / 2, 0.27, -D / 2, P, 0.54, D]);
    list.push([0, 0.3, -D + 0.012, Wd - P * 2, 0.5, 0.02]);              // 背板
    list.push([0, 0.045, -0.02, Wd - P * 2, 0.09, 0.03]);                // 台輪
    sh.boards.push({ x0: -Wd / 2 + P, x1: Wd / 2 - P, z0: -D, z1: 0, top: 0.12 });
    sh.boards.push({ x0: -Wd / 2, x1: Wd / 2, z0: -D, z1: 0, top: 0.58 });
    sh.height = 0.58;
  } else {
    const D = 0.38, Wd = 1.8, P = 0.045, H = 2.12;
    sh.depth = D; woodBase = '#7a5232'; woodDark = '#33200f';
    list.push([-Wd / 2 + P / 2, H / 2, -D / 2, P, H, D]);
    list.push([Wd / 2 - P / 2, H / 2, -D / 2, P, H, D]);
    list.push([0, H - 0.02, -D / 2, Wd, 0.04, D]);
    list.push([0, H / 2, -D + 0.01, Wd - P * 2, H - 0.04, 0.02]);
    list.push([0, 0.065, -0.025, Wd - P * 2, 0.13, 0.03]);
    for (const top of [0.16, 0.64, 1.12, 1.6]) {
      list.push([0, top - 0.015, -D / 2, Wd - P * 2, 0.03, D - 0.02]);
      sh.boards.push({ x0: -Wd / 2 + P, x1: Wd / 2 - P, z0: -D, z1: 0, top: top });
    }
    sh.height = H;
    sh.kick = { x0: -Wd / 2, x1: Wd / 2, zFront: 0 };
  }
  const woodTex = tex(K.woodCanvas(1024, 256, woodBase, woodDark, st.id * 17), true);
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
  const wood = new THREE.Mesh(boxes(list), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.5, metalness: 0, envMapIntensity: 0.7 }));
  wood.castShadow = true; wood.receiveShadow = true; group.add(wood);
  if (metal.length) {
    const m = new THREE.Mesh(boxes(metal), new THREE.MeshStandardMaterial({ color: '#2b2b2e', roughness: 0.45, metalness: 0.8 }));
    m.castShadow = true; group.add(m);
  }
  for (const b of list) sh.colliders.push({ min: [b[0] - b[3] / 2, b[1] - b[4] / 2, b[2] - b[5] / 2], max: [b[0] + b[3] / 2, b[1] + b[4] / 2, b[2] + b[5] / 2] });
  group.position.set(st.x, 0, sh.depth);
  scene.add(group);
  sh.holdZ = sh.depth + 0.09;
  sh.wood = wood;
  return sh;
}

// ------------------------------------------------------------ 器を並べる
S.populate = function (seed) {
  const rnd = K.rng(seed || 2026);
  const items = [];
  const standMat = new THREE.MeshStandardMaterial({ color: '#4a2e1c', roughness: 0.5 });
  S.LAYOUT.forEach(function (lay, si) {
    const sh = S.shelves[si];
    for (const L of lay) {
      const type = L[0], pat = L[1], x = L[2], tier = L[3], scale = L[4];
      const w = K.WARE[type], cls = K.CLASS[w.cls], isPlate = w.cls === 'p';
      const prof = K.makeProfile(type, scale, rnd);
      const fns = K.uvFns(pat, K.PATTERN_BODY[pat], isPlate);
      const geom = K.wareGeometry(prof, cls.segs, fns);
      const mesh = new THREE.Mesh(geom, S.glaze);
      mesh.castShadow = true; mesh.receiveShadow = true;
      const holder = new THREE.Object3D();
      const board = sh.boards[tier];
      const zc = -sh.depth / 2 + (isPlate ? 0.03 : 0);
      holder.position.set(x, board.top, zc);
      holder.add(mesh);
      const it = {
        id: items.length, station: si, shelf: sh, board: board, type: type, cls: w.cls, pat: pat, prof: prof, fns: fns, scale: scale,
        holder: holder, mesh: mesh, isPlate: isPlate, base: new V3(x, board.top, zc),
        state: 'STAND', cracked: false, tx: 0, tz: 0, wx: 0, wz: 0, chainDepth: 0, hitT: {}, crackMesh: null
      };
      if (isPlate) {
        const R = prof.R, tilt = 0.2;
        mesh.rotation.x = Math.PI / 2 - tilt;
        mesh.position.set(0, R * Math.cos(tilt) + 0.016, 0.02);
        // 皿立て
        const st = new THREE.Mesh(boxes([[0, 0.008, 0.045, 0.16, 0.016, 0.02], [-0.05, 0.07, -0.02, 0.016, 0.15, 0.016], [0.05, 0.07, -0.02, 0.016, 0.15, 0.016], [0, 0.004, 0.0, 0.11, 0.008, 0.1]]), standMat);
        st.rotation.x = 0; st.position.set(x, board.top, zc + 0.02); st.castShadow = true;
        sh.group.add(st);
        it.stand = st;
        it.H = R * 2 + 0.02; it.R = R; it.footR = 0.03; it.cgH = R + 0.01;
        it.cr = R * 0.8; it.c0 = R * 0.75; it.c1 = R * 1.45;
      } else {
        mesh.rotation.y = Math.PI / 2 + (rnd() - 0.5) * 0.8;
        it.H = prof.H; it.R = prof.R; it.footR = prof.footR; it.cgH = prof.H * 0.42;
        it.cr = prof.R * 0.88; it.c0 = Math.min(it.cr, prof.H * 0.5); it.c1 = Math.max(it.c0, prof.H - it.cr * 0.55);
      }
      it.mass = cls.mass * Math.pow(scale, 3);
      it.th = { crack: cls.crack, shatter: cls.shatter };
      it.nShards = cls.shards;
      it.vFoot = cls.vFoot;
      const b = it.footR * 0.9;
      it.thetaC = Math.atan2(b, it.cgH);
      it.L = Math.hypot(b, it.cgH);
      it.omegaC = it.thetaC * Math.sqrt(9.8 / it.L);
      sh.group.add(holder);
      items.push(it);
    }
  });
  return items;
};

// ------------------------------------------------------------ 道具
S.toolMats = null;
function toolMats() {
  if (S.toolMats) return S.toolMats;
  const iron = new THREE.MeshStandardMaterial({ color: '#8a8f98', roughness: 0.32, metalness: 1, envMapIntensity: 1.6 });
  // ボウリング玉のマーブル
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d'), r = K.rng(8);
  x.fillStyle = '#5b1830'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 70; i++) {
    x.strokeStyle = ['#8c2a4f', '#2c0b1a', '#b0476e', '#3b1d5e'][i % 4]; x.globalAlpha = 0.35; x.lineWidth = 6 + r() * 20;
    x.beginPath(); let px = r() * 512, py = r() * 256; x.moveTo(px, py);
    for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 200; py += (r() - 0.5) * 100; x.lineTo(px, py); }
    x.stroke();
  }
  x.globalAlpha = 1;
  const bowl = new THREE.MeshPhysicalMaterial({ map: tex(c, true), roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 });
  const batTex = tex(K.woodCanvas(512, 64, '#d9b98a', '#8a6440', 99), true);
  const bat = new THREE.MeshStandardMaterial({ map: batTex, roughness: 0.42 });
  const grip = new THREE.MeshStandardMaterial({ color: '#1f1f24', roughness: 0.8 });
  const hole = new THREE.MeshStandardMaterial({ color: '#120509', roughness: 0.9 });
  const wave = new THREE.MeshBasicMaterial({ color: '#5fd2ff', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  const waveCore = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const waveRing = new THREE.MeshBasicMaterial({ color: '#6fd8ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  S.toolMats = { iron: iron, bowl: bowl, bat: bat, grip: grip, hole: hole, wave: wave, waveCore: waveCore, waveRing: waveRing };
  return S.toolMats;
}
S.TOOL = {
  iron: { r: 0.085, mass: 2.0, factor: 1.0 },
  bat: { r: 0.05, len: 0.8, mass: 1.2, factor: 1.35 },
  bowl: { r: 0.11, mass: 6.0, factor: 1.6 },
  wave: { r: 0.08, mass: 0, factor: 1.0 }
};
S.makeTool = function (type) {
  const M = toolMats();
  const g = new THREE.Group();
  if (type === 'iron') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(S.TOOL.iron.r, 32, 24), M.iron);
    m.castShadow = true; g.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.008, 10, 24), M.iron);
    ring.position.y = S.TOOL.iron.r + 0.016; ring.castShadow = true; g.add(ring);
  } else if (type === 'bowl') {
    const R = S.TOOL.bowl.r;
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), M.bowl);
    m.castShadow = true; g.add(m);
    const holes = [[0, 0.32, 0.016], [-0.33, 0.6, 0.012], [0.33, 0.6, 0.012]];
    for (const h of holes) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(h[2], 16), M.hole);
      const dir = new V3(h[0], h[1], 1).normalize();
      d.position.copy(dir).multiplyScalar(R + 0.0008); d.lookAt(dir.clone().multiplyScalar(2)); g.add(d);
    }
  } else if (type === 'bat') {
    const L = S.TOOL.bat.len;
    const pts = [[0.022, 0], [0.026, 0.008], [0.016, 0.02], [0.015, 0.2], [0.02, 0.36], [0.034, 0.52], [0.04, 0.68], [0.041, 0.77], [0.03, 0.8], [0.001, 0.802]];
    const v2 = pts.map(function (p) { return new THREE.Vector2(p[0], p[1] * L / 0.8); });
    const m = new THREE.Mesh(new THREE.LatheGeometry(v2, 24), M.bat);
    m.castShadow = true; g.add(m);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.0175, 0.0175, 0.19, 16, 1, true), M.grip);
    gr.position.y = 0.11; g.add(gr);
  } else if (type === 'wave') {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 2), M.waveCore); g.add(core);
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 3), M.wave); g.add(shell);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075 + i * 0.03, 0.005, 8, 48), M.waveRing);
      ring.rotation.x = Math.PI / 2 - 0.35; ring.position.y = (i - 1) * 0.012; g.add(ring);
    }
    g.userData.shell = shell; g.userData.core = core;
  }
  g.userData.type = type;
  return g;
};
})();
