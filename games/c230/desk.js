'use strict';
const desk = new T.Scene(),
  counterCam = new T.PerspectiveCamera(32, 1, 0.1, 60);
const lacquer = group(desk),
  table = group(lacquer),
  slots = [0.398, 0.602],
  targets = [0.196, 0.804];
const keyLight = new T.DirectionalLight(0xfff0dd, 2.12),
  edgeLight = new T.DirectionalLight(0xffdcc8, 1.73);
keyLight.position.set(-4, 9, 3);
edgeLight.position.set(4, 4, -6);
desk.add(new T.HemisphereLight(0xfffbf2, 0xf6b697, 1.89), keyLight, edgeLight);
const wood = texture(1536, 576, (c, w, h) => {
  const rng = randomStream(37);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#ba5727');
  g.addColorStop(0.16, '#f6a251');
  g.addColorStop(0.72, '#e9863e');
  g.addColorStop(1, '#bc4f29');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 770; i++) {
    const y = rng() * h,
      x = rng() * w,
      len = rng() * 1400;
    c.strokeStyle = i % 3 ? '#8a391414' : '#ffe4a82e';
    c.lineWidth = 0.4 + rng() * 2.4;
    c.beginPath();
    c.moveTo(x - len, y);
    c.bezierCurveTo(x - len * 0.23, y - 14, x + len * 0.55, y + 12, x + len, y - 2);
    c.stroke();
  }
  for (let i = 1; i < 6; i++) {
    c.fillStyle = '#87371573';
    c.fillRect(0, (i * h) / 6, w, 2.4);
    c.fillStyle = '#ffe1ad80';
    c.fillRect(0, (i * h) / 6 + 2.4, w, 1.8);
  }
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k < 0 ? 0 : w, 342);
    c.scale(-k, 1);
    for (let i = 0; i < 4; i++) {
      c.lineWidth = 4;
      c.strokeStyle = '#ffe69578';
      c.beginPath();
      c.arc(60, 65, 170 + i * 13, PI * 1.34, PI * 2.1);
      c.stroke();
    }
    c.restore();
  }
});
const boards = new T.MeshBasicMaterial({ map: wood });
box(table, boards, 0, -0.18, 4.51, 20, 0.36, 5.55);
const brass = '#ffb337',
  bright = '#ffdc70',
  chestnut = '#90391e';
box(table, chestnut, 0, 0.01, 1.837, 20, 0.23, 0.27);
box(table, brass, 0, 0.113, 1.858, 20, 0.066, 0.088);
box(table, '#ed9a42', 0, 0.035, 1.99, 20, 0.072, 0.151);
box(table, '#ffdd82', 0, 0.001, 2.135, 20, 0.012, 0.029);
for (let i = -19; i <= 19; i++) bead(table, bright, i * 0.487, 0.093, 1.985, 0.043);
bakeRail();
function bakeRail() {
  const rail = group(lacquer);
  while (table.children.length > 1) rail.add(table.children[1]);
  bake(rail);
}
function gloss(c) {
  return new T.MeshPhongMaterial({ color: c, specular: 0x995445, shininess: 42 });
}
function turned(p, c, profile, y = 0) {
  return mesh(
    p,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      48
    ),
    c,
    0,
    y,
    0
  );
}
function printMat(map) {
  return new T.MeshBasicMaterial({ map, polygonOffset: true, polygonOffsetFactor: -1 });
}
function tag(w, i, denied = false) {
  const g = group(lacquer),
    body = group(g),
    cord = i ? '#118398' : '#ec3521',
    rim = i ? '#398685' : '#c45526';
  const corners = [
    [-0.99, 0.93],
    [-0.62, 1.296],
    [0.62, 1.296],
    [0.99, 0.93],
    [0.99, -1.208],
    [0.931, -1.276],
    [-0.931, -1.276],
    [-0.99, -1.208],
  ];
  cut(body, rim, corners, 0.094, 0.043);
  cut(body, '#ffda87', corners, 0.023, 0.036).position.z = 0.103;
  const faceGeo = new T.ShapeGeometry(new T.Shape(corners.map((a) => new T.Vector2(...a))));
  const uv = faceGeo.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, (uv.getX(j) + 0.99) / 1.98, (uv.getY(j) + 1.276) / 2.572);
  const surface = mesh(g, faceGeo, printMat(paper(w, i, denied)), 0, 0, 0.168);
  disk(body, '#733d24', 0, 1.038, 0.19, 0.137, 0.041);
  ring(body, brass, 0, 1.038, 0.206, 0.127, 0.032);
  for (const k of [-1, 1]) {
    pipe(
      body,
      cord,
      [
        [0, 1.055, 0.21],
        [k * 0.13, 1.413, 0.22],
        [k * 0.066, 1.585, 0.088],
        [0, 1.635, 0],
        [-k * 0.122, 1.431, -0.068],
        [0, 1.05, -0.075],
      ],
      0.035
    );
    pipe(
      body,
      cord,
      [
        [0, 1.317, 0.228],
        [k * 0.228, 1.49, 0.239],
        [k * 0.357, 1.393, 0.23],
        [k * 0.285, 1.29, 0.248],
        [0, 1.302, 0.26],
        [k * 0.178, 1.143, 0.243],
      ],
      0.042
    );
    ball(body, brass, k * 0.19, 1.128, 0.243, 0.052, 0.073, 0.052);
  }
  ball(body, cord, 0, 1.327, 0.261, 0.102, 0.103, 0.096);
  bake(body);
  return {
    g,
    surface,
    w,
    i,
    denied,
    shadow: shadow(lacquer, 0, 0.026, 0, 3.3, 3.25, 0.87),
    u: slots[i],
    v: 0.78,
    lift: 0,
    tilt: 0,
  };
}
function disposeTag(a) {
  a.surface.material.map.dispose();
  a.surface.material.dispose();
  a.surface.geometry.dispose();
  a.shadow.material.dispose();
  a.shadow.removeFromParent();
  flush(a.g);
  a.g.removeFromParent();
}
function impression(bad) {
  return texture(384, 384, (c, W) => {
    const { circle, path, face, glint } = tools(c);
    c.translate(W * 0.5, W * 0.5);
    c.rotate(-PI / 2);
    const main = bad ? '#434a87' : '#f95b22';
    circle(0, 0, 199, main, null);
    circle(0, 0, 172, bad ? '#468dc4' : '#f74b1d', '#ffe7a2', 8);
    if (bad) {
      path(
        'M-88 42C-149 21 -137 -55 -86 -61C-65 -129 44 -118 62 -66C135 -74 157 31 86 48Q-3 71 -88 42',
        '#effaff',
        '#283670',
        9
      );
      face(-2, -17, 2.02, false);
      for (let x of [-62, 62]) path('M' + x + ' 42q-45 72 0 73q45 -1 0 -73', '#7ce6ff', '#212f66', 7);
    } else {
      for (let k = 0; k < 10; k++) {
        c.rotate(PI / 5);
        path('M0 -156L18 -119L0 -110L-18 -119Z', '#fff196', null);
      }
      circle(0, 0, 96, '#ffe050', '#fff8c0', 9);
      face(0, 3, 1.94);
    }
  });
}
function makeStamp(i) {
  const root = group(lacquer),
    handle = group(root),
    detail = group(handle);
  const deep = i ? '#1e2a54' : '#8e2116',
    red = i ? '#254c8b' : '#cb2712',
    lit = i ? '#488acd' : '#ff5027';
  const coating = gloss(red);
  turned(handle, coating, [
    [0, 0],
    [0.96, 0],
    [1.02, 0.06],
    [1.025, 0.22],
    [1, 0.26],
    [0.88, 0.3],
    [0.72, 0.36],
    [0.54, 0.44],
    [0.36, 0.55],
    [0.335, 0.7],
    [0.365, 0.84],
    [0.5, 0.94],
    [0.681, 1.05],
    [0.72, 1.17],
    [0.7, 1.37],
    [0.62, 1.54],
    [0.52, 1.626],
    [0.32, 1.69],
    [0, 1.701],
  ]);
  for (let [r, h, d] of [
    [1.015, 0.084, 0.045],
    [0.91, 0.288, 0.03],
    [0.37, 0.59, 0.048],
    [0.372, 0.804, 0.027],
    [0.693, 1.21, 0.039],
  ]) {
    ring(detail, brass, 0, h, 0, r, d, 48).rotation.x = PI / 2;
  }
  ring(detail, deep, 0, 0.347, 0, 0.743, 0.022, 44).rotation.x = PI / 2;
  for (let j = 0; j < 12; j++) {
    const t = (j * PI) / 6;
    bead(detail, bright, Math.sin(t) * 0.84, 0.341, Math.cos(t) * 0.84, 0.049);
  }
  const sign = group(handle, 0, 1.58, 0.52);
  sign.rotation.x = -0.76;
  sign.scale.setScalar(0.92);
  disk(sign, deep, 0, 0, 0, 0.704, 0.203, 56);
  ring(sign, brass, 0, 0, 0.104, 0.678, 0.058, 54);
  disk(sign, printMat(impression(i)), 0, 0, 0.121, 0.648, 0.046, 64);
  const panel = group(root, 0, 0.215, 1.006);
  panel.rotation.x = -0.79;
  const panelPath = [
    [-0.82, -0.217],
    [0.82, -0.217],
    [0.947, -0.112],
    [0.947, 0.112],
    [0.82, 0.217],
    [-0.82, 0.217],
    [-0.947, 0.112],
    [-0.947, -0.112],
  ];
  cut(panel, deep, panelPath, 0.063, 0.057);
  cut(panel, brass, panelPath, 0.011, 0.025).position.z = 0.112;
  const label = texture(640, 157, (c, w, h) => {
    c.fillStyle = i ? '#2f5085' : '#ba301b';
    c.fillRect(0, 0, w, h);
    c.font = '106px Mochi, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff7d2';
    c.fillText(i ? 'ごめんね' : 'きせき', w / 2, h * 0.481);
    for (let k of [-1, 1]) tools(c).glint(w * 0.5 + k * 262, h * 0.53, 1.11, '#ffdf75');
  });
  const face = mesh(panel, new T.PlaneGeometry(1.72, 0.405), printMat(label), 0, 0, 0.148);
  bake(detail);
  const base = shadow(root, 0, 0.021, 0.17, 3.19, 2.94, 0.94);
  const lock = group(root, 0, 1.97, 0.94);
  lock.rotation.x = -0.86;
  ring(lock, deep, 0, 0.093, 0, 0.173, 0.066);
  cut(
    lock,
    deep,
    [
      [-0.26, -0.25],
      [0.26, -0.25],
      [0.26, 0.036],
      [-0.26, 0.036],
    ],
    0.12,
    0.045
  );
  disk(lock, bright, 0, -0.072, 0.179, 0.069, 0.034);
  box(lock, bright, 0, -0.121, 0.18, 0.046, 0.1, 0.032);
  bake(lock);
  return { root, handle, lock, coating, index: i, face, base, hit: -5 };
}
function foxClerk() {
  const root = group(lacquer),
    g = group(root),
    p = group(g);
  ball(p, '#971d28', 0, 0.092, 0, 0.94, 0.237, 0.74);
  ball(p, scarlet, 0, 0.167, 0, 0.925, 0.227, 0.73);
  ball(p, ivory, 0, 0.716, 0, 0.486, 0.658, 0.457);
  for (let side of [-1, 1]) {
    ball(p, ivory, side * 0.316, 0.443, 0.264, 0.17, 0.194, 0.251);
    ball(p, ivory, side * 0.249, 0.821, 0.391, 0.153, 0.276, 0.156).rotation.z = side * 0.52;
    ball(p, '#f65436', side * 0.157, 0.789, 0.396, 0.157, 0.23, 0.099).rotation.z = -side * 0.577;
  }
  ball(p, gold, 0, 0.728, 0.53, 0.138);
  ball(p, chestnut, 0, 0.69, 0.648, 0.052, 0.039, 0.014);
  ring(p, scarlet, 0, 0.943, 0, 0.442, 0.091).rotation.x = PI / 2;
  const head = group(p, 0, 1.382, 0.021);
  head.rotation.x = -0.49;
  head.rotation.y = 0.29;
  ball(head, '#fffcde', 0, 0, 0, 0.72, 0.567, 0.611);
  for (let k of [-1, 1]) {
    const ear = group(head, 0.467 * k, 0.303, -0.03);
    ear.rotation.z = -k * 0.321;
    cyl(ear, ivory, 0, 0.26, 0, 0.297, 0.716, 0.055);
    ball(ear, ivory, 0, 0.607, 0, 0.063);
    cut(
      ear,
      '#ef6040',
      [
        [-0.15, 0.133],
        [0.15, 0.133],
        [0, 0.507],
      ],
      0.02,
      0.02
    ).position.set(0, 0.02, 0.173);
    ball(head, '#fffbdb', k * 0.43, -0.134, 0.106, 0.312, 0.246, 0.41);
    const face = group(head, k * 0.274, -0.012, 0.553);
    face.rotation.y = 0.38 * k;
    pipe(
      face,
      '#53251e',
      [
        [-0.093, 0, 0],
        [0, 0.055, 0.024],
        [0.093, 0, 0],
      ],
      0.026,
      9
    );
    ball(face, '#fc8665', k * 0.099, -0.086, -0.021, 0.104, 0.054, 0.043);
    ball(face, scarlet, k * 0.06, 0.143, -0.026, 0.071, 0.027, 0.03).rotation.z = k * 0.46;
  }
  ball(head, '#703526', 0, -0.095, 0.63, 0.057, 0.041, 0.041);
  pipe(
    head,
    chestnut,
    [
      [-0.093, -0.136, 0.598],
      [-0.05, -0.166, 0.607],
      [0, -0.129, 0.626],
      [0.05, -0.166, 0.607],
      [0.093, -0.136, 0.598],
    ],
    0.015
  );
  star(head, vermilion, 0, 0.234, 0.561, 0.106, 4);
  ring(p, bright, 0, 2.469, 0, 0.405, 0.047).rotation.x = PI / 2 - 0.15;
  bake(p);
  shadow(root, 0, 0.018, 0, 2.41, 1.97);
  return { root, g };
}
const clerk = foxClerk(),
  tray = group(lacquer);
box(tray, chestnut, 0, 0.039, 0, 1.71, 0.101, 1.86);
box(tray, '#d07934', 0, 0.09, 0, 1.58, 0.058, 1.741);
for (let s of [-1, 1]) {
  box(tray, '#ae5024', s * 0.802, 0.154, 0, 0.094, 0.22, 1.865);
  box(tray, '#f5af51', s * 0.8, 0.264, 0, 0.105, 0.042, 1.878);
  box(tray, '#b45821', 0, 0.143, s * 0.885, 1.67, 0.167, 0.096);
  box(tray, '#fabc5c', 0, 0.224, s * 0.885, 1.684, 0.033, 0.11);
}
bake(tray);
shadow(tray, 0, 0.01, 0.1, 2.68, 2.79);
const stamps = [],
  tickets = [],
  pile = [];
const down = V(0, 1, 0),
  cast = new T.Raycaster(),
  surfacePlane = new T.Plane(down, 0);
let deskScale = 1;
function place(o, u, v, y = 0) {
  cast.setFromCamera({ x: 2 * u - 1, y: 1 - 2 * v }, counterCam);
  surfacePlane.constant = -y;
  cast.ray.intersectPlane(surfacePlane, o.position);
}
function tableFrame(t, dt) {
  const a = innerWidth / innerHeight;
  counterCam.aspect = a;
  counterCam.position.set(viewState.yaw * 0.395, 12.98, 11.66);
  counterCam.lookAt(0, 0, 0);
  counterCam.updateProjectionMatrix();
  counterCam.updateMatrixWorld();
  deskScale = clamp(a / 1.39, 0.55, 1.08);
  const s = deskScale;
  lacquer.position.y = -viewState.zoom * 8;
  stamps.forEach(({ root, handle, index, lock, coating, hit }) => {
    const available = index || !state.winner;
    const hot = drag?.on === index;
    root.scale.setScalar(s * (hot ? 1.08 : 1));
    place(root, targets[index], 0.832);
    lock.visible = !available;
    coating.color.set(!available ? '#765455' : index ? '#20448c' : '#ca2210');
    handle.position.y = (hot ? 0.194 : 0) - 0.21 * Math.max(0, 1 - (t - hit) * 4);
    handle.rotation.z = hot ? 0.047 * Math.sin(15 * t) : 0;
  });
  place(clerk.root, 0.079, 0.747);
  clerk.root.scale.setScalar(s * 0.738);
  clerk.g.rotation.z = 0.062 * Math.sin(t * 2) - 0.09;
  place(tray, 0.948, 0.791);
  tray.scale.setScalar(s * 0.85);
  tray.rotation.y = -0.13;
  tickets.forEach((a) => {
    const focus = a.i === selected,
      held = focus && drag?.moved;
    const lift = held ? 1.83 : focus ? 1.08 : 0.774;
    const u = held ? drag.x : slots[a.i],
      v = held ? drag.y : 0.799 - (focus ? 0.028 : 0);
    const sc = s * (held ? 0.82 : focus ? 1.086 : 1);
    const ang =
      (a.i ? -0.073 : 0.073) +
      (held ? clamp((drag.x - 0.5) * 0.28, -0.125, 0.125) : Math.sin(t * 2 + a.i) * 0.016);
    a.g.scale.setScalar(sc);
    a.g.rotation.set(-0.965 - 0.04 * Math.sin(t * 2 + a.i), 0, ang);
    place(a.g, u, v, lift * s + 0.043 * Math.sin(t * 2 + a.i));
    place(a.shadow, u + 0.007, Math.min(0.96, v + 0.042));
    a.shadow.visible = v > 0.61;
    a.shadow.scale.set(3.04 * sc, 3.72 * sc, 1);
    a.shadow.material.opacity = focus ? 0.4 : 0.87;
    a.shadow.rotation.z = ang;
  });
  pile.forEach((a, i) => {
    a.g.scale.setScalar(s * 0.73);
    a.g.rotation.set(-1.47, 0, Math.sin(i * 31.9) * 0.21 - 0.082);
    a.g.position.copy(tray.position);
    a.g.position.y = s * (0.28 + i * 0.148);
    a.g.position.x -= s * 0.163;
    a.shadow.visible = false;
  });
}
