// あなに ぴったり えんちゅう
(() => {
  'use strict';
  const T = THREE,
    canvas = document.querySelector('canvas');
  const { PI, sin, cos, abs, max, min, sqrt, hypot } = Math,
    TAU = 2 * PI;
  const clamp = (v, a, b) => min(b, max(a, v));
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.5, 65);
  const sun = new T.DirectionalLight(0xfff3de, 2.16);
  sun.position.set(-7, 13, 5);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, bottom: -11, top: 11, near: 1, far: 36 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00035;
  sun.castShadow = true;
  const rim = new T.DirectionalLight(0xfff3d9, 0.77);
  rim.position.set(4, 6, -6);
  scene.add(sun, rim, new T.HemisphereLight(0xe6f6ff, 0xd8aaa4, 1.64));
  let budget = 1950000,
    slow = 0;
  let width,
    height,
    viewDistance = 22,
    yaw = 0,
    pitch = 0,
    close = 0;
  function cameraPose() {
    const a = 0.78 + pitch,
      d = viewDistance * (1 - 0.25 * close);
    const target = V(0, 0.32 + 0.9 * close, -4.4 * close);
    camera.position.set(d * cos(a) * sin(yaw), d * sin(a), d * cos(a) * cos(yaw)).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    camera.aspect = width / height;
    viewDistance = 22 * max(1, 1.34 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(min(1.6, devicePixelRatio, sqrt(budget / (width * height))));
    renderer.setSize(width, height, false);
    cameraPose();
  }
  resize();
  addEventListener('resize', resize);

  // Grain, end grain, felt and contact shadows, generated once in local UV space.
  let seed = 234;
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function texture(w, h, paint, repeat = true) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 1;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  function noise(ctx, w, h, strength) {
    const data = ctx.getImageData(0, 0, w, h),
      p = data.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = (rnd() - 0.5) * strength;
      p[i] += v;
      p[i + 1] += v;
      p[i + 2] += v;
    }
    ctx.putImageData(data, 0, 0);
  }
  function grain(vertical = false) {
    return texture(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f9f3eb';
      ctx.fillRect(0, 0, w, h);
      if (vertical) {
        ctx.translate(w, 0);
        ctx.rotate(PI / 2);
        [w, h] = [h, w];
      }
      for (let i = 0; i < 1200; i++) {
        let y = rnd() * h,
          x = rnd() * w,
          l = rnd() ** 2 * w * 0.72;
        ctx.beginPath();
        for (let j = 0; j <= 32; j++) {
          const u = x + (l * j) / 32;
          const z =
            y +
            6 * sin(u * 0.009 + y * 0.016) +
            1.6 * cos(u * 0.026 - y * 0.025) +
            0.35 * sin(u * 0.083 + y * 0.041);
          ctx.lineTo(u, z);
        }
        ctx.lineCap = 'round';
        ctx.lineWidth = rnd() < 0.86 ? 0.6 + rnd() * 1.7 : 3 + rnd() * 10;
        ctx.strokeStyle =
          rnd() < 0.7 ? 'rgba(151,74,20,' + (0.025 + rnd() * 0.097) + ')' : 'rgba(255,255,255,.48)';
        ctx.stroke();
      }
      noise(ctx, w, h, 9);
    });
  }
  const oak = grain(),
    vertical = grain(true);
  const ringsTexture = texture(512, 512, (c, w, h) => {
    c.fillStyle = '#fff4de';
    c.fillRect(0, 0, w, h);
    c.translate(231, 259);
    for (let k = 0; k < 28; k++) {
      const r = 14 + k * 14 + 4 * sin(k * 9.9);
      c.beginPath();
      for (let j = 0; j <= 160; j++) {
        const a = (j / 160) * TAU,
          u =
            r * (1 + 0.039 * cos(a * 3 + 0.3 * k) + 0.014 * sin(7 * a - k * 0.19) + 0.009 * sin(14 * a + 1));
        c.lineTo(cos(a) * u, sin(a) * u * 0.93);
      }
      c.closePath();
      c.strokeStyle = 'rgba(186,84,12,.17)';
      c.lineWidth = 3 + rnd() * 5;
      c.stroke();
      c.strokeStyle = 'rgba(139,64,5,.14)';
      c.lineWidth = 1 + rnd();
      c.stroke();
    }
    noise(c, w, h, 11);
  });
  const soft = texture(
    128,
    128,
    (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [s, a] of [
        [0, 1],
        [0.48, 0.84],
        [0.75, 0.44],
        [1, 0],
      ])
        g.addColorStop(s, 'rgba(255,255,255,' + a + ')');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
    false
  );
  const phong = (color, options = {}) =>
    new T.MeshPhongMaterial({ color, shininess: 24, specular: 0x262323, ...options });
  const flat = (color, options = {}) => new T.MeshBasicMaterial({ color, ...options });
  const wood = (color, map = oak) => phong(color, { map, shininess: 18, specular: 0x372420 });
  const cream = phong(0xffeace),
    jade = phong(0x249a91),
    teal = phong(0x175454);
  const walnut = wood(0x793d2a),
    honey = wood(0xd78b4e),
    butter = wood(0xffda9a);
  const brass = phong(0xe6a446, { specular: 0xffd38b, shininess: 28 }),
    paleGold = phong(0xffd26d, { specular: 0xfffdcf, shininess: 36 });
  const dark = phong(0x46221b),
    black = phong(0x30191d),
    blush = phong(0xff7851);
  const world = group(scene);
  const circle = new T.CircleGeometry(1, 64),
    plane = new T.PlaneGeometry(1, 1);
  const sphere = new T.SphereGeometry(1, 14, 9);
  function group(p, x = 0, y = 0, z = 0) {
    const o = new T.Group();
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  function mesh(p, g, m, x, y, z, cast = true, receive = true) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = cast;
    o.receiveShadow = receive;
    p.add(o);
    return o;
  }
  function box(p, m, x, y, z, w, h, d, r = 0) {
    const geom = r ? new T.RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d);
    return mesh(p, geom, m, x, y, z);
  }
  function ball(p, m, x, y, z, rx, ry = rx, rz = rx) {
    const o = mesh(p, sphere, m, x, y, z);
    o.scale.set(rx, ry, rz);
    return o;
  }
  function tube(p, m, points, r, n = 12) {
    return mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => V(...a))), n, r, 7, false),
      m,
      0,
      0,
      0
    );
  }
  function cyl(p, m, x, y, z, r, h, b = r, n = 48) {
    return mesh(p, new T.CylinderGeometry(r, b, h, n), m, x, y, z);
  }
  function turn(p, m, x, y, z, profile, n = 64) {
    return mesh(
      p,
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        n
      ),
      m,
      x,
      y,
      z
    );
  }
  function ring(p, m, x, y, z, r, t, n = 64) {
    const o = mesh(p, new T.TorusGeometry(r, t, 8, n), m, x, y, z, false);
    o.rotation.x = -PI / 2;
    return o;
  }
  function disk(p, m, x, y, z, r, inner = 0) {
    const o = mesh(p, inner ? new T.RingGeometry(inner / r, 1, 64) : circle, m, x, y, z, false);
    o.rotation.x = -PI / 2;
    o.scale.setScalar(r);
    return o;
  }
  function patch(p, m, x, y, z, w, d) {
    const o = mesh(p, plane, m, x, y, z, false, false);
    o.scale.set(w, d, 1);
    o.rotation.x = -PI / 2;
    return o;
  }
  function shadow(p, x, y, z, w, d, alpha = 0.47) {
    return patch(
      p,
      flat(0x360d0a, { map: soft, transparent: true, opacity: alpha, depthWrite: false }),
      x,
      y,
      z,
      w,
      d
    );
  }
  function relief(p, m, points, x, y, z, h = 0.025, b = 0.018) {
    const s = new T.Shape(points.map(([a, t]) => new T.Vector2(a, -t)));
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelSegments: 2, bevelSize: b, bevelThickness: b });
    g.rotateX(-PI / 2);
    return mesh(p, g, m, x, y, z, false);
  }
  function star(p, m, x, y, z, r, points = 5, ratio = 0.55) {
    return relief(
      p,
      m,
      Array.from({ length: points * 2 }, (_, i) => {
        const a = (PI * i) / points,
          l = i % 2 ? r * ratio : r;
        return [l * sin(a), -l * cos(a)];
      }),
      x,
      y,
      z,
      0.012,
      0.01
    );
  }
  function screw(p, x, y, z, rad = 0.092) {
    cyl(p, brass, x, y, z, rad, 0.035, rad, 16);
    box(p, dark, x, y + 0.02, z, rad * 1.32, 0.007, rad * 0.23).rotation.y = 0.8 * rnd() + 0.3;
  }
  const deck = group(world);
  const maple = [0xce8956, 0xd99157, 0xce8855, 0xe09b65].map((c) => wood(c));
  const boardsPaint = [0x388383, 0x438c88, 0x46908b].map((c) => wood(c, vertical));
  for (let i = -6; i < 9; i++) {
    box(deck, maple[(i + 8) % 4], 0, -0.23, i * 1.77, 36, 0.46, 1.764, 0.045);
  }
  box(deck, walnut, 0, -0.8, 0, 36, 1, 31);
  for (let i = -12; i <= 12; i++) {
    box(deck, boardsPaint[(i + 12) % 3], i * 1.45, 4, -8.05, 1.445, 12, 0.56, 0.065);
  }
  box(deck, teal, 0, 0.32, -7.64, 36, 0.62, 0.29, 0.065);
  box(deck, wood(0xc28955), 0, 0.66, -7.58, 36, 0.12, 0.39, 0.035);

  // A stepped shelf with a lamp and a turned socket for each finished piece.
  const shelf = group(world, 0, 0, -5.94);
  shadow(shelf, 0, 0.009, 0.2, 19, 4, 0.68);
  box(shelf, walnut, 0, 0.51, 0, 14.96, 1, 2.35, 0.14);
  box(shelf, teal, 0, 0.65, 0.1, 14.72, 0.86, 2.38, 0.13);
  box(shelf, honey, 0, 1.12, 0.04, 15.08, 0.32, 2.57, 0.12);
  box(shelf, butter, 0, 0.965, 1.297, 14.74, 0.055, 0.053, 0.02);
  // Diffuse shafts of daylight across the wall and a soft contact shade under the shelving.
  const windowShade = texture(
    1024,
    256,
    (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(6,18,34,.04)');
      grad.addColorStop(0.76, 'rgba(6,18,34,.14)');
      grad.addColorStop(1, 'rgba(6,18,34,.69)');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      c.filter = 'blur(12px)';
      c.transform(1, 0, -0.63, 1, 0, 0);
      for (let i = 0; i < 6; i++) {
        c.fillStyle = 'rgba(255,236,147,' + (i === 1 || i === 2 ? 0.18 : 0.057) + ')';
        c.fillRect(120 + i * 182, -160, 153, h + 280);
      }
    },
    false
  );
  const wallLight = patch(
    world,
    flat(0xffffff, { map: windowShade, transparent: true, depthWrite: false }),
    0,
    3.37,
    -7.746,
    29,
    5.35
  );
  wallLight.rotation.x = 0;
  function edgeShade(p, x, y, z, w, h) {
    const shade = texture(
      512,
      128,
      (ctx, w, h) => {
        ctx.filter = 'blur(11px)';
        ctx.fillStyle = '#fff';
        ctx.fillRect(15, 18, w - 30, h - 36);
      },
      false
    );
    patch(
      p,
      flat(0x3e1307, { map: shade, transparent: true, opacity: 0.53, depthWrite: false }),
      x,
      y,
      z,
      w,
      h
    );
  }
  edgeShade(shelf, 0, 0.015, 0.04, 16.3, 3.94);
  edgeShade(world, 0, 0.018, -1.32, 14.16, 6.39);
  edgeShade(world, -5.08, 0.016, 3.85, 4.26, 4.86);
  const slots = [];
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 1.58 + Math.sign(i - 4) * 0.02 + (Math.floor(i / 3) - 1) * 0.28;
    const o = group(shelf, x, 1.28, 0.205);
    shadow(o, 0.02, 0.01, 0.02, 1.78, 1.77, 0.6);
    cyl(o, walnut, 0, 0.062, 0, 0.68, 0.12, 0.69, 36);
    cyl(o, teal, 0, 0.151, 0, 0.598, 0.068, 0.64, 36);
    star(o, brass, 0, 0.194, 0, 0.296);
    ring(o, brass, 0, 0.126, 0, 0.653, 0.042, 32);
    const light = flat(0x152b2d);
    const lamp = group(o, 0, -0.68, 1.105);
    lamp.rotation.x = PI / 2;
    cyl(lamp, brass, 0, 0, 0, 0.173, 0.06, 0.187, 24);
    ball(lamp, light, 0, 0.04, 0, 0.133, 0.07, 0.133);
    disk(o, light, 0, 0.195, 0, 0.575, 0.512);
    slots.push({ o, light });
  }
  for (const x of [-2.53, 2.53]) {
    box(shelf, brass, x, 0.54, 1.305, 0.068, 0.67, 0.057, 0.02);
  }
  // The holes are cut out of the block itself. A separate lining shades the bore.
  const holeX = [-4.07, 0, 4.07],
    boardZ = -1.32,
    top = 1.06,
    bench = group(world, 0, 0, boardZ);
  shadow(bench, 0, 0.012, 0.25, 19, 6.55, 0.65);
  box(bench, walnut, 0, 0.19, 0, 12.89, 0.36, 4.26, 0.17);
  box(bench, honey, 0, 0.34, 0, 12.81, 0.16, 4.15, 0.075);
  const stages = [
    { r: [146, 115, 84], colors: [0xffb452, 0xffcc78, 0xe59242] },
    { r: [103, 75, 47], colors: [0xf5bb7c, 0xf7ce90, 0xeaa766] },
    { r: [138, 106, 74], colors: [0xfb6951, 0x31c7b2, 0x9d83ee] },
  ];
  const boreShade = texture(8, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ce8043');
    g.addColorStop(0.26, '#895331');
    g.addColorStop(0.72, '#492522');
    g.addColorStop(1, '#2b1415');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const lining = phong(0xffffff, { map: boreShade, side: T.BackSide, specular: 0x000000 });
  function buildBoard(stage) {
    const layer = group(bench);
    const s = new T.Shape(),
      w = 6.31,
      d = 1.99,
      b = 0.42;
    s.moveTo(-w + b, -d);
    s.lineTo(w - b, -d);
    s.quadraticCurveTo(w, -d, w, -d + b);
    s.lineTo(w, d - b);
    s.quadraticCurveTo(w, d, w - b, d);
    s.lineTo(-w + b, d);
    s.quadraticCurveTo(-w, d, -w, d - b);
    s.lineTo(-w, -d + b);
    s.quadraticCurveTo(-w, -d, -w + b, -d);
    const holes = stage.r.map((u, i) => {
      const x = holeX[i],
        r = u / 100;
      const hole = new T.Path();
      hole.absarc(x, 0, r + 0.139, 0, TAU, true);
      s.holes.push(hole);
      const o = group(layer, x, top, 0);
      mesh(o, new T.CylinderGeometry(r + 0.018, r + 0.018, 0.718, 64, 1, true), lining, 0, -0.359, 0, false);
      disk(o, flat(0x28151a), 0, -0.625, 0, r + 0.024);
      ring(o, honey, 0, -0.023, 0, r + 0.087, 0.081);
      ring(o, brass, 0, 0.038, 0, r + 0.157, 0.025);
      ring(o, paleGold, 0, 0.038, 0, r + 0.323, 0.024);
      const light = phong(accents[i]);
      disk(o, light, 0, 0.046, 0, r + 0.321, r + 0.152);
      const glow = flat(0xffef98, { transparent: true, opacity: 0.4, depthWrite: false });
      const halo = disk(o, glow, 0, 0.022, 0, r + 0.438, r + 0.348);
      halo.visible = false;
      return { o, x, r, u, light, halo };
    });
    const g = new T.ExtrudeGeometry(s, {
      depth: 0.51,
      curveSegments: 32,
      bevelSize: 0.113,
      bevelThickness: 0.11,
      bevelSegments: 4,
    });
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12.96 + 0.5, uv.getY(i) / 4.5 + 0.5);
    g.rotateX(-PI / 2);
    mesh(layer, g, butter, 0, 0.44, 0);
    return { layer, holes };
  }
  const accents = [0xe95635, 0x159f91, 0x3b86d1];
  const boards = stages.map(buildBoard);
  boards.forEach((b, i) => (b.layer.visible = !i));
  for (const x of [-5.98, 5.98]) for (const z of [-1.63, 1.63]) screw(bench, x, top + 0.003, z, 0.107);
  const latheZ = 3.84,
    latheY = 0.56,
    lathe = group(world, 0, 0, latheZ);
  shadow(lathe, 0.12, 0.008, 0.11, 6.5, 6.2, 0.63);
  turn(
    lathe,
    teal,
    0,
    0,
    0,
    [
      [0, 0],
      [2.24, 0],
      [2.35, 0.06],
      [2.38, 0.12],
      [2.38, 0.25],
      [2.3, 0.34],
      [0, 0.34],
    ],
    80
  );
  ring(lathe, brass, 0, 0.29, 0, 2.32, 0.042);
  turn(
    lathe,
    jade,
    0,
    0,
    0,
    [
      [0, 0.31],
      [2.17, 0.31],
      [2.25, 0.37],
      [2.27, 0.43],
      [2.23, 0.51],
      [2.15, latheY],
      [0, latheY],
    ],
    80
  );
  ring(lathe, paleGold, 0, 0.553, 0, 2.095, 0.017);
  disk(lathe, teal, 0, 0.565, 0, 1.89);
  ring(lathe, brass, 0, 0.561, 0, 1.89, 0.025);
  for (let i = 0; i < 40; i++) {
    const a = (i * TAU) / 40;
    box(lathe, cream, sin(a) * 2, 0.564, cos(a) * 2, 0.025, 0.013, i % 5 ? 0.069 : 0.137).rotation.y = a;
  }
  const arrows = group(lathe);
  const chevron = [
    [0.13, -0.37],
    [0.37, 0],
    [0.13, 0.37],
    [-0.04, 0.37],
    [0.19, 0],
    [-0.04, -0.37],
  ];
  for (const s of [-1, 1])
    for (let j = 0; j < 2; j++) {
      relief(arrows, cream, chevron, s * (2.48 + 0.288 * j), 0.11, 0.24, 0.064, 0.048).rotation.y =
        s < 0 ? PI : 0;
    }

  // Peg bodies turn on the work rest. The face stays toward the player.
  function peg(color, accent) {
    const root = group(scene),
      rot = group(root),
      face = group(root);
    const body = wood(color, vertical);
    const lip = wood(color, ringsTexture);
    lip.color.lerp(new T.Color(0xffe09e), 0.21);
    const paint = phong(accent);
    const stem = turn(rot, body, 0, 0, 0, [
      [0, 0],
      [0.89, 0],
      [0.96, 0.027],
      [0.993, 0.088],
      [1, 0.16],
      [1, 2.284],
      [0.991, 2.35],
      [0.96, 2.409],
      [0.906, 2.44],
      [0.85, 2.44],
    ]);
    const uv = stem.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, stem.geometry.attributes.position.getY(i) / 2.44);
    disk(rot, lip, 0, 2.448, 0, 0.912);
    ring(rot, body, 0, 2.44, 0, 0.909, 0.009);
    turn(rot, paint, 0, 0, 0, [
      [0.995, 0.19],
      [1.004, 0.2],
      [1.004, 0.417],
      [0.997, 0.439],
    ]);
    ring(rot, cream, 0, 0.415, 0, 1, 0.015);
    for (let i = 0; i < 18; i++) {
      const a = (TAU * i) / 18;
      const o = box(rot, cream, sin(a) * 1.006, 0.307, cos(a) * 1.006, 0.062, 0.083, 0.013);
      o.rotation.order = 'YXZ';
      o.rotation.y = a;
      o.rotation.z = 0.785;
    }
    const eyes = [];
    for (const s of [-1, 1]) {
      const side = group(face);
      side.rotation.y = 0.318 * s;
      const eye = group(side, 0, 1.5, 1);
      ball(eye, black, 0, 0, 0.018, 0.088, 0.169, 0.049);
      ball(eye, flat(0xfffce3), -0.022, 0.101, 0.058, 0.025, 0.036, 0.016);
      eyes.push(eye);
      const cheek = group(face);
      cheek.rotation.y = 0.545 * s;
      ball(cheek, blush, 0, 1.21, 1, 0.112, 0.105, 0.016);
    }
    tube(
      face,
      black,
      [
        [-0.106, 1.32, 1.01],
        [0, 1.202, 1.019],
        [0.106, 1.32, 1.01],
      ],
      0.027
    );
    const sprout = group(root, 0, 2.44, 0.08);
    cyl(sprout, walnut, 0, 0.014, 0, 0.138, 0.041, 0.164);
    tube(
      sprout,
      leafDark,
      [
        [0, 0, 0],
        [-0.025, 0.21, 0],
        [0.03, 0.38, -0.02],
      ],
      0.042
    );
    leaf(sprout, leafLight, -0.015, 0.29, 0, -0.446, 0.29, -0.06, 0.165);
    leaf(sprout, leafGreen, 0.014, 0.323, -0.02, 0.353, 0.397, -0.054, 0.157);
    return { root, rot, eyes, face, paint, sprout };
  }

  const leafDark = phong(0x358346),
    leafLight = phong(0xb1d738),
    leafGreen = phong(0x5bbb46);
  function leaf(p, m, x, y, z, dx, dy, dz, size) {
    const len = hypot(dx, dy, dz);
    const o = group(p, x, y, z);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx, dy, dz).normalize());
    const l = ball(o, m, 0, len * 0.51, 0, size, len * 0.57, size * 0.55);
    l.rotation.y = dx > 0 ? 0.56 : -0.56;
    return o;
  }
  function plant(x, z, s) {
    const pot = group(world, x, 0, z);
    pot.scale.setScalar(s);
    shadow(pot, 0.07, 0.006, 0, 2.24, 2.25, 0.68);
    const clay = phong(0xd75b36);
    cyl(pot, clay, 0, 0.59, 0, 0.887, 1.18, 0.622);
    cyl(pot, cream, 0, 0.36, 0, 0.732, 0.078, 0.717);
    ring(pot, cream, 0, 1.16, 0, 0.854, 0.107);
    disk(pot, dark, 0, 1.194, 0, 0.8);
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        d = 0.3 + 0.68 * (j / 16);
      leaf(
        pot,
        [leafGreen, leafLight, leafDark][j % 3],
        0.28 * sin(a),
        1.16,
        0.28 * cos(a),
        d * sin(a),
        1.65 - d * 1.36,
        d * cos(a),
        0.296
      );
    }
  }
  plant(-8.38, -4.58, 1.18);
  const tools = group(world, 8.25, 0, -4.4);
  shadow(tools, 0, 0.01, 0, 2.49, 2.4);
  cyl(tools, teal, 0, 0.789, 0, 0.84, 1.575, 0.758);
  for (const y of [0.154, 1.46]) ring(tools, brass, 0, y, 0, y === 0.154 ? 0.772 : 0.842, 0.038);
  disk(tools, dark, 0, 1.585, 0, 0.79);
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    const pencil = group(tools, 0.53 * sin(a), 1.43, 0.49 * cos(a));
    pencil.rotation.z = -sin(a) * 0.32;
    pencil.rotation.x = cos(a) * 0.26;
    const len = 1.31 + 0.64 * rnd(),
      paint = phong([0xffc434, 0xdc442c, 0x2860ba, 0xf2c76f, 0xff9037, 0x42bd9f, 0xe76441][i]);
    cyl(pencil, paint, 0, len / 2, 0, 0.142, len, 0.142, 6);
    cyl(pencil, butter, 0, len + 0.163, 0, 0.046, 0.327, 0.147, 6);
    cyl(pencil, paint, 0, len + 0.39, 0, 0.006, 0.135, 0.048, 6);
  }
  const tray = group(world, -5.1, 0, 3.76);
  tray.rotation.y = 0.155;
  shadow(tray, 0, 0.013, 0.1, 4.54, 4.43, 0.66);
  box(tray, walnut, 0, 0.162, 0, 3.37, 0.31, 3.64, 0.143);
  box(tray, wood(0xaf6435), 0, 0.31, 0, 3.12, 0.084, 3.39, 0.04);
  for (const s of [-1, 1]) {
    box(tray, honey, 1.58 * s, 0.376, 0, 0.21, 0.49, 3.61, 0.098);
    box(tray, honey, 0, 0.376, 1.71 * s, 3.25, 0.49, 0.21, 0.091);
    for (const k of [-1, 1]) screw(tray, s * 1.435, 0.622, k * 1.71, 0.061);
  }
  const curlMats = [wood(0xffd98a), wood(0xf7b554), wood(0xffe9b5), wood(0xe09a49)];
  function shavingGeo() {
    const pos = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= 28; i++) {
      const a = i * 0.284,
        r = 0.18 + i * 0.008;
      for (const k of [-1, 1]) {
        pos.push(cos(a) * r + k * 0.018, sin(a) * r, k * 0.157 + i * 0.004);
        uv.push(i / 28, (k + 1) * 0.5);
      }
      const j = i * 2;
      if (i) ix.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return geo;
  }
  const curl = shavingGeo();
  curlMats.forEach((m) => (m.side = T.DoubleSide));
  function scrap(p, x, y, z, s, a, m = 0) {
    const o = mesh(p, curl, curlMats[m], x, y, z);
    o.rotation.set(-0.47, a, 1.3);
    o.scale.setScalar(s);
    shadow(p, x, y - s * 0.295, z, s, s * 0.69, 0.52);
  }
  scrap(world, -3.85, 0.245, 5.99, 0.8, -0.35, 0);
  scrap(world, 3.78, 0.248, 1.45, 0.787, 0.12, 2);
  scrap(world, 4.39, 0.184, 1.61, 0.575, -0.67, 1);
  scrap(tray, -0.91, 0.62, 0.83, 0.82, 0.494, 2);
  scrap(tray, -0.4, 0.55, 0.85, 0.63, -0.56, 0);
  // Brass reset knob with a carved, continuous arrow.
  const reset = group(world, 4.61, 0, 3.97);
  shadow(reset, 0, 0.01, 0.06, 3.36, 3.22, 0.64);
  cyl(reset, walnut, 0, 0.16, 0, 1.213, 0.31, 1.264);
  ring(reset, brass, 0, 0.32, 0, 1.135, 0.079);
  const key = group(reset, 0, 0.31, 0);
  turn(key, jade, 0, 0, 0, [
    [0, 0],
    [1.054, 0],
    [1.046, 0.193],
    [1.01, 0.28],
    [0.93, 0.329],
    [0, 0.329],
  ]);
  ring(key, teal, 0, 0.328, 0, 0.843, 0.022);
  function again(p, m, x, y, z, s) {
    const a = group(p, x, y, z);
    a.scale.setScalar(s);
    const path = [];
    for (let i = 0; i <= 36; i++) {
      const t = -0.87 + (4.93 * i) / 36;
      path.push([sin(t) * 0.513, 0, -cos(t) * 0.513]);
    }
    tube(a, m, path, 0.087, 36);
    ball(a, m, ...path[0], 0.087);
    relief(
      a,
      m,
      [
        [-0.635, 0.45],
        [-0.643, -0.064],
        [-0.137, 0.197],
      ],
      0,
      -0.041,
      0,
      0.081,
      0.028
    );
  }
  again(key, cream, 0, 0.393, 0, 1);
  const ruler = group(world, 6.86, 0, 2.92);
  ruler.rotation.y = -0.412;
  shadow(ruler, 0, 0.005, 0, 1.57, 6.39, 0.42);
  box(ruler, butter, 0, 0.077, 0, 0.75, 0.15, 4.75, 0.063);
  for (let k = 0; k < 39; k++)
    box(ruler, walnut, -0.234, 0.157, -2.076 + k * 0.098, k % 5 ? 0.159 : 0.286, 0.012, 0.021);
  ring(ruler, brass, 0, 0.154, 2.023, 0.092, 0.026);
  disk(ruler, dark, 0, 0.162, 2.023, 0.081);

  // Combine rigid pieces of one material once. Movable parts stay independent.
  function batch(parent, omit = []) {
    const batches = new Map();
    parent.updateWorldMatrix(true, true);
    const inv = parent.matrixWorld.clone().invert();
    function add(node) {
      if (omit.includes(node)) return;
      if (node.isMesh && !node.material.transparent) {
        const m = node.material;
        if (!batches.has(m)) batches.set(m, []);
        batches.get(m).push(node);
      }
      node.children.forEach(add);
    }
    add(parent);
    for (const [m, list] of batches) {
      if (list.length < 2) continue;
      const items = list.map((o) => {
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        o.removeFromParent();
        return g;
      });
      mesh(
        parent,
        T.mergeGeometries(items),
        m,
        0,
        0,
        0,
        list.some((o) => o.castShadow)
      );
      items.forEach((g) => g.dispose());
    }
  }
  batch(world, [...boards.map((b) => b.layer), arrows, key, ...slots.map((s) => s.o)]);
  batch(arrows);
  batch(key);
  for (const slot of slots) batch(slot.o);
  boards.forEach((b) => batch(b.layer));
  const blanks = stages.flatMap((s, level) =>
    s.colors.map((color, j) => {
      const p = peg(color, [0x169889, 0x477dad, 0xffbc39][level]);
      p.root.visible = false;
      batch(p.rot);
      batch(p.face, p.eyes);
      const happy = group(p.face);
      for (const k of [-1, 1]) {
        const side = group(happy, 0, 1.48, 0);
        side.rotation.y = 0.318 * k;
        tube(
          side,
          black,
          [
            [-0.092, -0.018, 1.018],
            [0, 0.071, 1.026],
            [0.092, -0.018, 1.018],
          ],
          0.033
        );
      }
      batch(happy);
      p.happy = happy;
      happy.visible = false;
      return p;
    })
  );

  // Gold medallions mark used bores. Each can accept exactly one peg.
  boards.forEach((b, l) =>
    b.holes.forEach((h, i) => {
      const cap = group(h.o);
      cyl(cap, wood(0xffbe65, ringsTexture), 0, -0.011, 0, h.r, 0.168);
      ring(cap, brass, 0, 0.081, 0, h.r * 0.793, 0.033);
      star(cap, paleGold, 0, 0.098, 0, h.r * 0.55);
      cap.visible = false;
      h.cap = cap;
      const stars = group(h.o);
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2 + 0.72;
        const gem = star(
          stars,
          flat(0xfff9ad),
          sin(a) * (h.r + 0.46),
          0.15,
          cos(a) * (h.r + 0.46),
          0.172,
          4,
          0.33
        );
        gem.rotation.x = 0.55;
      }
      h.stars = stars;
      stars.visible = false;
    })
  );
  const lamps = slots.map((slot) => {
    const g = patch(
      slot.o,
      flat(0xffcb39, { map: soft, depthWrite: false, blending: T.AdditiveBlending, transparent: true }),
      0,
      -0.68,
      1.207,
      1,
      0.93
    );
    g.rotation.x = 0;
    g.visible = false;
    return g;
  });
  const workShadow = shadow(scene, 0, 0.581, latheZ, 4, 4, 0.72);
  const reject = group(scene);
  const warn = phong(0xe84524, { emissive: 0x792407 });
  const guides = [];
  for (const s of [-1, 1]) {
    const guide = group(reject);
    relief(guide, warn, chevron, 0, 0, 0, 0.082, 0.061);
    guides.push(guide);
  }
  // A golden sprout crowns the last turn. The green knob starts a new tray.
  const prize = peg(0xffba32, 0xca3b29);
  prize.root.position.copy(V(0, 0.59, latheZ));
  prize.root.scale.set(1.32, 0.976, 1.32);
  prize.root.visible = false;
  const crown = group(prize.root, 0, 2.446, 0);
  cyl(crown, brass, 0, 0.105, 0, 0.689, 0.21, 0.646);
  ring(crown, paleGold, 0, 0.073, 0, 0.652, 0.041);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    const point = group(crown, 0.636 * sin(a), 0.17, 0.636 * cos(a));
    point.rotation.y = a;
    const g = relief(
      point,
      paleGold,
      [
        [-0.265, 0],
        [0.265, 0],
        [0.099, -0.37],
        [0, -0.521],
        [-0.099, -0.37],
      ],
      0,
      0,
      0,
      0.076,
      0.025
    );
    g.rotation.x = PI * 0.5;
    ball(point, brass, 0, 0.55, 0, 0.078);
    ball(point, i % 2 ? jade : warn, 0, 0.159, 0.082, 0.071, 0.107, 0.057);
  }
  prize.sprout.position.y = 2.97;
  prize.sprout.scale.setScalar(1.16);
  batch(crown);
  batch(prize.rot);
  const flash = disk(scene, flat(0xfff9b5, { transparent: true, depthWrite: false }), 0, 0, 0, 1, 0.935);
  flash.visible = false;
  const signals = group(scene);
  for (let i = 0; i < 3; i++) {
    const chevron = [
      [0, -0.209],
      [0.321, 0.04],
      [0.321, 0.168],
      [0, -0.05],
      [-0.321, 0.168],
      [-0.321, 0.04],
    ];
    relief(signals, cream, chevron, 0, 0, 0.46 * i, 0.036, 0.02);
  }
  const chipCount = 10,
    maxChips = 18 * chipCount;
  const flakeGeometry = new T.BoxGeometry(0.327, 0.073, 0.2);
  const chips = Array.from({ length: maxChips }, (_, i) => {
    const geo = i % 3 === 0 ? flakeGeometry : curl;
    const o = mesh(scene, geo, curlMats[i % 4], 0, 0, 0);
    o.visible = false;
    return { o, start: V(), end: V() };
  });
  // Completed curls are drawn in four batches, regardless of pile size.
  const pile = curlMats.map((m) => {
    const o = new T.InstancedMesh(curl, m, maxChips);
    o.count = 0;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    scene.add(o);
    return o;
  });
  const flakes = curlMats.map((m) => {
    const o = new T.InstancedMesh(flakeGeometry, m, maxChips);
    o.count = 0;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    scene.add(o);
    return o;
  });
  let loose = 0,
    airborne = [],
    sawdust = 0,
    recycled = 0;
  function cuttings(amount) {
    sawdust += amount;
    while (sawdust >= 3) {
      sawdust -= 3;
      const i = loose < maxChips ? loose++ : maxChips - 30 + (recycled++ % 30);
      const c = chips[i],
        a = rnd() * TAU;
      if (c.o.visible) continue;
      const radius = 1.31 * rnd() ** 0.68;
      c.start.copy(piece.root.position).add(V(sin(a) * size, 0.7 + 1.43 * rnd(), cos(a) * size));
      c.end.set(radius * sin(a), 0.495 + min(1.1, i * 0.0105) * (1.44 - radius * 0.67), radius * cos(a));
      tray.localToWorld(c.end);
      c.o.position.copy(c.start);
      c.o.rotation.set(-0.6 + rnd(), rnd() * PI, rnd() * PI);
      c.o.visible = true;
      c.o.scale.setScalar(0.48 + rnd() * 0.4);
      c.age = 0;
      c.duration = 0.43 + 0.33 * rnd();
      c.high = 0.85 + 1.84 * rnd();
      c.dest = (i % 3 ? pile : flakes)[i % 4];
      airborne.push(c);
    }
  }
  function flyCurls(dt) {
    for (let j = airborne.length - 1; j >= 0; j--) {
      const c = airborne[j];
      const t = min(1, (c.age += dt) / c.duration);
      c.o.position.lerpVectors(c.start, c.end, t);
      c.o.position.y += 4 * c.high * t * (1 - t);
      c.o.rotation.z += dt * 6;
      if (t >= 1) {
        c.o.updateMatrix();
        if (c.index === undefined) c.index = c.dest.count++;
        c.dest.setMatrixAt(c.index, c.o.matrix);
        c.dest.instanceMatrix.needsUpdate = true;
        c.o.visible = false;
        airborne.splice(j, 1);
      }
    }
  }
  const glints = [0xffd343, 0xffeff2, 0xff7048, 0x54ffcf].map((c) => flat(c));
  const sparks = Array.from({ length: 48 }, (_, i) => {
    const o = star(scene, glints[i % 4], 0, 0, 0, 0.134, 4, 0.41);
    o.visible = false;
    o.receiveShadow = false;
    return { o, v: V(), life: 0 };
  });
  let nextSpark = 0;
  function burst(p, n, force = 1, radius = 0) {
    for (let k = 0; k < n; k++) {
      const c = sparks[nextSpark++ % sparks.length],
        a = (k * TAU) / n;
      c.o.position.set(p.x + sin(a) * radius, p.y, p.z + cos(a) * radius);
      c.o.visible = true;
      c.life = 0.49 + rnd() * 0.32;
      c.v.set(sin(a) * (2 + rnd() * 2), 3 + rnd() * 4, cos(a) * (2 + rnd() * 2)).multiplyScalar(force);
    }
  }
  function shimmer(dt) {
    for (const c of sparks) {
      if (!c.o.visible) continue;
      c.life -= dt;
      c.v.y -= 16 * dt;
      c.o.position.addScaledVector(c.v, dt);
      c.o.rotation.set(0.74, sin(c.life * 4) * 0.35, c.life * 5);
      c.o.scale.setScalar(clamp(c.life * 2.8, 0, 1.3));
      c.o.visible = c.life > 0;
    }
  }

  // Short non-musical contact sounds. Audio is unlocked by the first touch.
  let audio, rasp;
  function soundOn() {
    if (!audio && (window.AudioContext || window.webkitAudioContext)) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      rasp = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.2), audio.sampleRate);
      const wave = rasp.getChannelData(0);
      for (let j = 0; j < wave.length; j++) wave[j] = Math.random() * 2 - 1;
    }
    if (audio?.state === 'suspended') audio.resume();
  }
  function hit(f, end, len, vol, noisy = false) {
    if (!audio) return;
    const t = audio.currentTime,
      g = audio.createGain(),
      o = noisy ? audio.createBufferSource() : audio.createOscillator();
    let freq;
    if (noisy) {
      o.buffer = rasp;
      const bp = audio.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.7;
      freq = bp.frequency;
      o.connect(bp);
      bp.connect(g);
    } else {
      freq = o.frequency;
      o.connect(g);
    }
    freq.setValueAtTime(f, t);
    freq.exponentialRampToValueAtTime(end, t + len * 0.65);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(audio.destination);
    o.start(t);
    o.stop(t + len);
  }

  // Radii are integer hundredths of a world unit, so matches at the boundary
  // have the same result on every device.
  const tolerance = 16,
    step = 30;
  const home = V(0, latheY + 0.021, latheZ);
  let id, stage, board, stock, filled, units, size, piece, match, blocked, trip, gesture;
  let spin = 0,
    wiggle = 0,
    blink = 0,
    pressed = 0,
    look = 0,
    tilt = 0,
    celebrate = 0,
    elapsed = 0;
  const dest = V(),
    carry = V();
  const free = () => board.holes.filter((h) => !h.cap.visible);
  const fits = (h) => abs(units - h.u) <= tolerance;
  function logState() {
    canvas.dataset.state = id;
    canvas.dataset.radius = units;
    canvas.dataset.fits = match ? board.holes.indexOf(match) : '-';
    canvas.dataset.shelf = stock;
    canvas.dataset.curls = loose;
    canvas.dataset.stage = stage + 1;
    canvas.dataset.hole = blocked ? board.holes.indexOf(blocked) : '-';
  }
  function chooseHole() {
    match = free()
      .filter(fits)
      .sort((a, b) => abs(a.u - units) - abs(b.u - units))[0];
    for (const [i, h] of board.holes.entries()) {
      h.halo.visible = h.stars.visible = h === match;
      h.light.color.set(h === match ? 0xffc923 : h.cap.visible ? 0xa96838 : accents[i]);
      h.light.emissive.set(h === match ? 0x754906 : 0x000000);
    }
    piece.paint.color.set(
      match ? accents[board.holes.indexOf(match)] : [0x169889, 0x477dad, 0xffbc39][stage]
    );
    logState();
  }
  function setBoard(n) {
    stage = n;
    board = boards[n];
    filled = 0;
    boards.forEach((b) => (b.layer.visible = b === board));
    for (const h of board.holes) h.cap.visible = false;
  }
  function newBlank(state) {
    renderer.shadowMap.needsUpdate = true;
    piece = blanks[stock];
    piece.root.visible = true;
    piece.root.position.copy(home);
    piece.happy.visible = false;
    piece.eyes.forEach((e) => (e.visible = true));
    units = max(...free().map((h) => h.u)) + step;
    size = units / 100;
    piece.root.scale.set(size, 1, size);
    piece.rot.rotation.y = piece.root.rotation.z = spin = 0;
    blocked = null;
    trip = null;
    id = state;
    chooseHole();
  }
  function restart() {
    stock = loose = celebrate = sawdust = recycled = 0;
    blanks.forEach((p) => (p.root.visible = false));
    slots.forEach((s, i) => {
      s.light.color.set(0x152b2d);
      lamps[i].visible = false;
      s.bounce = 0;
    });
    [...pile, ...flakes].forEach((o) => (o.count = 0));
    chips.forEach((c) => {
      c.o.visible = false;
      c.index = undefined;
    });
    airborne = [];
    sparks.forEach((c) => (c.o.visible = false));
    setBoard(0);
    newBlank('READY');
  }
  let lastRasp = -1;
  function shave(direction, amount = step) {
    // Stop just inside the smallest free hole's tolerance, without changing a miss.
    const limit = min(...free().map((h) => h.u)) - 7;
    const removed = min(amount, units - limit);
    if (removed <= 0) {
      if (!wiggle) hit(460, 270, 0.072, 0.058);
      wiggle = 0.24;
      return;
    }
    units -= removed;
    spin = direction * min(15, abs(spin) + removed * 0.68);
    cuttings(removed);
    if (elapsed - lastRasp > 0.066) {
      hit(1200 + units * 4, 4900, 0.183, 0.19, true);
      lastRasp = elapsed;
    }
    if (blocked) {
      if (fits(blocked)) {
        attempt(blocked);
        return;
      }
      id = units > blocked.u ? 'TOO_WIDE' : 'TOO_SLIM';
    } else id = 'CUT';
    chooseHole();
  }
  function attempt(h) {
    const delta = units - h.u;
    if (delta > tolerance || delta < -tolerance) {
      blocked = h;
      id = delta > tolerance ? 'TOO_WIDE' : 'TOO_SLIM';
      wiggle = 0.43;
      hit(delta > 0 ? 176 : 337, 89, 0.203, 0.16);
      chooseHole();
      return;
    }
    id = 'SNAP';
    blocked = null;
    const start = piece.root.position.clone();
    const lift = min(0.79, 0.13 * hypot(h.x - start.x, boardZ - start.z));
    trip = { h, start, lift, r: size, age: 0, landed: false, up: false };
    match = null;
    for (const k of board.holes) k.halo.visible = k.stars.visible = false;
    hit(550, 1190, 0.152, 0.097, true);
    logState();
  }
  function seat(dt) {
    const { h, start, r } = trip;
    const t = (trip.age += dt),
      a = clamp(t / 0.236, 0, 1),
      b = clamp((t - 0.236) / 0.149, 0, 1);
    const peg = piece.root;
    if (t < 0.68) {
      peg.position.lerpVectors(start, dest.set(h.x, top + 0.265, boardZ), 1 - (1 - a) ** 3);
      peg.position.y += trip.lift * sin(PI * a) - 1.89 * b * b;
      size = r + (h.r - r) * a;
      const squash = t > 0.385 ? 0.088 * sin(clamp((t - 0.385) / 0.182, 0, 1) * TAU) : 0;
      peg.scale.set(size, 1 - squash, size);
      if (b === 1 && !trip.landed) {
        trip.landed = true;
        piece.eyes.forEach((o) => (o.visible = false));
        piece.happy.visible = true;
        hit(470, 71, 0.232, 0.27);
        hit(860, 250, 0.092, 0.14, true);
        burst(V(h.x, top + 0.16, boardZ), 20, 0.85, h.r + 0.12);
        flash.position.set(h.x, top + 0.126, boardZ);
        flash.visible = true;
      }
      if (trip.landed) {
        const wave = clamp((t - 0.385) / 0.295, 0, 1);
        flash.scale.setScalar(h.r + 0.25 + wave * 0.74);
        flash.material.opacity = 1 - wave;
      }
    } else {
      flash.visible = false;
      if (!trip.up) {
        trip.up = true;
        h.cap.visible = true;
        h.light.color.set(0xa96838);
        h.light.emissive.set(0x000000);
      }
      const progress = min(1, (t - 0.68) / 0.56),
        k = progress * progress * (3 - 2 * progress);
      const rest = slots[stock].o.getWorldPosition(dest);
      rest.y += 0.197;
      peg.position.set(h.x, top - 1.625, boardZ).lerp(rest, k);
      peg.position.y += 2.93 * sin(progress * PI);
      const radius = h.r + (0.294 + h.r * 0.231 - h.r) * k;
      peg.scale.set(radius, 1 - k * 0.41, radius);
      peg.rotation.z = sin(progress * TAU) * 0.147;
      if (progress === 1) {
        const slot = slots[stock];
        slot.light.color.set(0xfff386);
        lamps[stock].visible = true;
        slot.bounce = 0.46;
        burst(rest.clone().add(V(0, 0.85, 0)), 10, 0.53);
        hit(931, 382, 0.134, 0.103);
        stock++;
        filled++;
        trip = null;
        if (stock === 9) {
          piece = null;
          id = 'COMPLETE';
          celebrate = 1;
          logState();
          for (const x of [-4, 0, 4]) burst(V(x, 1.26, -2.4), 16, 1.41);
        } else {
          if (filled === 3) setBoard(stage + 1);
          newBlank('SEATED');
        }
      }
    }
  }
  restart();

  // Project the current finger onto the board, even as the camera turns.
  const ray = new T.Raycaster(),
    planeAtRim = new T.Plane(V(0, 1, 0), -top);
  function onBoard(x, y) {
    ray.setFromCamera({ x: (x / width) * 2 - 1, y: 1 - (y / height) * 2 }, camera);
    return ray.ray.intersectPlane(planeAtRim, V());
  }
  function nearHole(p) {
    if (!p) return;
    return free().find((h) => hypot(p.x - h.x, p.z - boardZ) <= max(1.48, h.r + 0.54));
  }
  function screen(p) {
    const q = p.clone().project(camera);
    return { x: (q.x + 1) * width * 0.5, y: (1 - q.y) * height * 0.5 };
  }
  function over(x, y, pos, w, h = w) {
    const c = screen(pos);
    return hypot((x - c.x) / w, (y - c.y) / h) <= height;
  }
  function onPeg(x, y) {
    if (!piece) return false;
    const p = piece.root.position;
    const c = screen(p.clone().add(V(0, 1.32, 0)));
    const topPoint = screen(p.clone().add(V(0, 2.44, 0)));
    const bottom = screen(p);
    const r = max(0.087 * height, size * 0.106 * height);
    return abs(x - c.x) < r && y > topPoint.y - r * 0.76 && y < bottom.y + r * 0.7;
  }
  function start(e) {
    if (gesture || trip || e.button > 0 || !e.isPrimary) return;
    try {
      soundOn();
    } catch {
      audio = null;
    }
    const x = e.clientX,
      y = e.clientY;
    const knob = over(x, y, V(4.62, 0.59, 3.97), 0.139, 0.123);
    const base = over(x, y, V(0, 0.55, latheZ), 0.327, 0.206);
    const h = nearHole(onBoard(x, y));
    const slot = slots
      .slice(0, stock)
      .findIndex((s) => over(x, y, s.o.getWorldPosition(V()).add(V(0, 1, 0)), 0.054, 0.091));
    let mode = 'orbit';
    if (knob) mode = 'reset';
    else if (!piece && base) mode = 'crown';
    else if (slot >= 0 && !onPeg(x, y)) mode = 'shelf';
    else if (onPeg(x, y)) mode = 'peg';
    else if (base && piece && !h) mode = blocked ? 'return' : 'peg';
    else if (h && piece) mode = 'hole';
    canvas.setPointerCapture(e.pointerId);
    gesture = { pid: e.pointerId, x, y, lastX: x, mode, h, slot, travel: 0, removed: 0 };
    if (mode === 'reset') pressed = 0.18;
  }
  function move(e) {
    const g = gesture;
    if (!g || e.pointerId !== g.pid) return;
    const x = e.clientX,
      y = e.clientY,
      dx = x - g.x,
      dy = y - g.y;
    if (g.mode === 'peg' && hypot(dx, dy) > 0.023 * height) {
      if (!blocked && abs(dx) > abs(dy) * 1.78) g.mode = 'shave';
      else g.mode = 'carry';
    }
    if (g.mode === 'shave' && dy < -0.106 * height) g.mode = 'carry';
    if (g.mode === 'shave') {
      g.travel = g.removed ? g.travel + abs(x - g.lastX) : abs(dx);
      // The first bite and cumulative horizontal travel set the radius, not event count.
      const amount = Math.round(12 + (180 * g.travel) / height);
      if (amount > g.removed) {
        shave(Math.sign(x - g.lastX) || 1, amount - g.removed);
        g.removed = amount;
      }
      look = clamp((dx / height) * 0.25, -0.115, 0.115);
      tilt = 0.025;
    } else if (g.mode === 'carry') {
      const p = onBoard(x, y);
      if (p) {
        const h = nearHole(p);
        carry.set(clamp(p.x, -5.94, 5.94), top + 0.45, clamp(p.z, -2.61, 4.31));
        if (h && fits(h)) carry.lerp(V(h.x, top + 0.119, boardZ), 0.89);
      }
      look = clamp((dx / height) * 0.195, -0.115, 0.115);
      tilt = clamp((-dy / height) * 0.11, -0.061, 0.075);
    } else if (g.mode === 'orbit' || g.mode === 'shelf') {
      look = clamp((dx / height) * 0.7, -0.194, 0.194);
      tilt = clamp((dy / height) * 0.36, -0.14, 0.14);
    }
    g.lastX = x;
  }
  function release(e) {
    if (!gesture || gesture.pid !== e.pointerId) return;
    move(e);
    if (!gesture) return;
    const g = gesture;
    gesture = null;
    const x = e.clientX,
      y = e.clientY,
      small = hypot(x - g.x, y - g.y) < 0.046 * height;
    const h = nearHole(onBoard(x, y));
    if (g.mode === 'reset' && small) {
      if (id === 'COMPLETE') restart();
      else newBlank('READY');
      pressed = 0.172;
      hit(212, 332, 0.109, 0.117);
    } else if (g.mode === 'return' || (g.mode === 'carry' && blocked && over(x, y, home, 0.27, 0.23))) {
      blocked = null;
      id = 'CUT';
      chooseHole();
    } else if (g.mode === 'peg') {
      shave(x < width / 2 ? -1 : 1);
    } else if ((g.mode === 'carry' && h) || (g.mode === 'hole' && h === g.h && small)) {
      attempt(h);
    } else if (g.mode === 'crown' && small) {
      burst(V(0, 2.71, latheZ), 25);
      slots.forEach((s) => (s.bounce = 0.64));
      hit(562, 113, 0.25, 0.185);
    } else if (g.mode === 'shelf' && small) {
      slots[g.slot].bounce = 0.69;
      burst(slots[g.slot].o.getWorldPosition(V()).add(V(0, 1.19, 0)), 8, 0.61);
      hit(330 + 23 * g.slot, 160, 0.17, 0.105);
    }
  }
  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', release);
  for (const event of ['pointercancel', 'lostpointercapture'])
    canvas.addEventListener(event, (e) => {
      if (e.pointerId === gesture?.pid) gesture = null;
    });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function frame(dt) {
    elapsed += dt;
    const ease = 1 - Math.exp(-13 * dt);
    const riding = gesture?.mode === 'carry',
      miss = blocked && !riding;
    if (!gesture) look = tilt = 0;
    yaw += (look - yaw) * ease;
    pitch += (tilt - pitch) * ease;
    close += (celebrate * 0.038 - close) * ease * 0.47;
    cameraPose();
    wiggle = max(0, wiggle - dt);
    pressed = max(0, pressed - dt);
    key.position.y = 0.31 - (pressed > 0 ? 0.104 : 0);
    if (trip) seat(dt);
    prize.root.visible = !piece;
    if (!piece) prize.sprout.rotation.z = 0.1 * sin(elapsed * 4);
    workShadow.visible = !riding && !trip;
    if (!piece) {
      workShadow.position.set(0, 0.581, latheZ);
      workShadow.scale.set(3.2, 3.2, 1);
    }
    if (piece) {
      const o = piece.root;
      if (!trip) {
        if (riding) dest.copy(carry);
        else if (miss) dest.set(blocked.x, top + (id === 'TOO_WIDE' ? 0.126 : -0.495), boardZ + 0.084);
        else dest.copy(home);
        o.position.lerp(dest, 1 - Math.exp(-(riding ? 41 : 17) * dt));
        size += (units / 100 - size) * (1 - Math.exp(-21 * dt));
        o.scale.set(size, 1, size);
        o.rotation.z =
          wiggle * sin(35 * elapsed) * 0.24 +
          (riding ? clamp((o.position.x - carry.x) * 0.08, -0.14, 0.14) : 0);
        workShadow.position.set(o.position.x, miss ? top + 0.01 : 0.581, o.position.z);
        workShadow.scale.set(2.55 * size, 2.55 * size, 1);
        if (miss) workShadow.visible = false;
      }
      spin *= Math.exp(-6 * dt);
      piece.rot.rotation.y += spin * dt;
      piece.sprout.rotation.z = 0.064 * sin(3.2 * elapsed) + spin * 0.022;
      blink += dt;
      if (blink > 4.3) blink = 0;
      piece.eyes.forEach((e) => (e.scale.y = blink < 0.18 ? 1 - 0.95 * sin((blink * PI) / 0.18) : 1));
    }
    const pulse = sin(elapsed * 5.3);
    arrows.visible = !!piece && !riding && !trip && !miss;
    arrows.position.y = 0.054 + 0.042 * pulse;
    reject.visible = !!miss;
    if (miss) {
      reject.position.set(blocked.x, top + 0.32, boardZ + 0.17);
      const inward = id === 'TOO_WIDE';
      guides.forEach((o, i) => {
        const s = i ? 1 : -1;
        o.position.x = s * (max(size, blocked.r) + 0.365 + 0.096 * pulse);
        o.rotation.y = (s === 1) === inward ? PI : 0;
      });
    }
    if (match) {
      match.halo.material.opacity = 0.52 + 0.29 * pulse;
      match.stars.rotation.y = 0.115 * sin(elapsed * 1.93);
      match.stars.position.y = 0.087 + 0.077 * pulse;
    }
    signals.visible = !!match && !riding && !miss;
    if (signals.visible) {
      signals.position.set(match.x * 0.81, top + 0.12, boardZ + match.r + 0.648 + 0.105 * pulse);
      signals.rotation.y = -match.x * 0.132;
    }
    for (let i = 0; i < stock; i++) {
      const s = slots[i],
        p = blanks[i];
      s.bounce = max(0, s.bounce - dt);
      p.root.position.y = s.o.getWorldPosition(dest).y + 0.197 + 0.871 * s.bounce * abs(sin(s.bounce * 10.8));
      p.root.rotation.z = 0.17 * s.bounce * sin(s.bounce * 20);
      p.sprout.rotation.z = 0.095 * sin(3 * elapsed + i);
      lamps[i].material.opacity = 0.66 + 0.21 * sin(4.5 * elapsed + i);
    }
    flyCurls(dt);
    shimmer(dt);
  }
  let last = performance.now(),
    lastDepth = 0;
  function tick(stamp) {
    const dt = clamp((stamp - last) * 0.001, 0, 0.2);
    last = stamp;
    // Lower the draw-buffer budget only on sustained slow frames, never the input resolution.
    slow = dt > 0.036 ? slow + 1 : max(0, slow - 2);
    if (slow >= 42 && budget > 960000) {
      budget = max(960000, budget * 0.72);
      slow = 0;
      resize();
    }
    frame(dt);
    // Avoid re-rendering the shadow atlas for idle blinking and lamp pulses.
    const active = gesture || trip || airborne.length || wiggle || slots.some((s) => s.bounce);
    if (active || elapsed < 1 || stamp - lastDepth > 0.46 * 1000) {
      renderer.shadowMap.needsUpdate = true;
      lastDepth = stamp;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
