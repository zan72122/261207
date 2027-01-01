'use strict';
// One mixed-use building on a quiet street at dusk: a classroom on the second
// floor, the child's steamy bedroom and three flats on the third, four flats
// on the fourth. All 50 panes belong to this facade.
const WORLD = (function () {
  const scene = new T.Scene();
  const solids = [], panes = [], supports = [], rooms = {}, flats = [];
  const FL = { 1: 0.15, 2: 3.8, 3: 7.2, 4: 10.6, roof: 14.0 };
  const X0 = -10, X1 = 10, WT = 0.28, FZ = -0.14;
  const WINDOWS = [];
  [-6.6, -2.2, 2.2, 6.6].forEach((x, i) => WINDOWS.push({ id: 'c' + i, group: 'class', x, y: 4.7, w: 3.7, h: 1.95, cols: 2, rows: 2, strength: 2, floor: 2 }));
  WINDOWS.push({ id: 'r', group: 'room', x: -6.6, y: 8.05, w: 3.0, h: 1.75, cols: 3, rows: 2, strength: 1, floor: 3, fog: true });
  [-2.2, 2.2, 6.6].forEach((x, i) => WINDOWS.push({ id: 'a' + (i + 1), group: 'flat', x, y: 8.1, w: 2.6, h: 1.7, cols: 2, rows: 2, strength: 3, floor: 3 }));
  [-6.6, -2.2, 2.2, 6.6].forEach((x, i) => WINDOWS.push({ id: 'b' + i, group: 'flat', x, y: 11.5, w: 2.6, h: 1.7, cols: 2, rows: 2, strength: 3, floor: 4 }));
  const OPENINGS = WINDOWS.map((w) => ({ x0: w.x - w.w / 2, x1: w.x + w.w / 2, y0: w.y, y1: w.y + w.h }))
    .concat([{ x0: -8.4, x1: -1.8, y0: 0, y1: 2.8 }, { x0: 3.8, x1: 6.6, y0: 0, y1: 2.6 }]);

  // ---------- sky ----------
  const sunDir = V3(-0.5, 0.36, 0.79).normalize();
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { sun: { value: sunDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 sun; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
      void main(){
        vec3 d = normalize(vD); float h = d.y;
        vec3 zen = vec3(0.16,0.27,0.56), mid = vec3(0.52,0.55,0.80), hor = vec3(1.0,0.70,0.48);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, zen, smoothstep(0.22, 0.85, h));
        float s = max(dot(d, sun), 0.0);
        c += vec3(1.0,0.62,0.32) * pow(s, 10.0) * 0.55 + vec3(1.0,0.86,0.62) * pow(s, 900.0) * 6.0;
        if (h > 0.02) {
          vec2 uv = d.xz / (h + 0.12) * 1.4;
          float cl = n2(uv*1.3) * 0.6 + n2(uv*2.9+3.1) * 0.3 + n2(uv*6.0) * 0.1;
          cl = smoothstep(0.55, 0.85, cl) * smoothstep(0.02, 0.2, h);
          vec3 cc = mix(vec3(0.98,0.66,0.55), vec3(0.78,0.72,0.86), smoothstep(0.05,0.5,h));
          c = mix(c, cc + vec3(1.0,0.7,0.4)*pow(s,6.0)*0.5, cl * 0.75);
        }
        if (h < 0.0) c = mix(hor * 0.7, vec3(0.28,0.27,0.31), smoothstep(0.0, -0.15, h));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new T.Mesh(new T.SphereGeometry(500, 32, 16), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);
  const skyline = new T.Mesh(new T.CylinderGeometry(300, 300, 60, 48, 1, true), new T.MeshBasicMaterial({ map: TEX.skyline, transparent: true, side: T.BackSide, fog: false, depthWrite: false, color: 0xd8d4ea }));
  TEX.skyline.repeat.set(5, 1); skyline.position.y = 22; skyline.renderOrder = -9;
  scene.add(skyline);

  // ---------- lights ----------
  const hemi = new T.HemisphereLight(0xc4d2ff, 0x8a6a52, 0.9);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffc088, 3.6);
  sun.position.copy(sunDir).multiplyScalar(60).add(V3(0, 4, 4));
  sun.target.position.set(0, 4, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -18, near: 10, far: 130 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const roomLamp = new T.PointLight(0xffc88a, 9, 9, 1.6);
  roomLamp.position.set(-6.9, 9.95, -2.6);
  const deskLamp = new T.PointLight(0xffd59a, 0.7, 2.5, 1.8);
  deskLamp.position.set(-4.55, 8.25, -1.55);
  const classLamps = [-5, 0, 5].map((x) => { const l = new T.PointLight(0xfff1de, 7, 12, 1.2); l.position.set(x, 6.7, -4.0); return l; });
  scene.add(roomLamp, deskLamp, ...classLamps);

  // ---------- helpers ----------
  const tileMat = new T.MeshStandardMaterial({ map: TEX.tile, roughness: 0.72, vertexColors: true });
  const concMat = new T.MeshStandardMaterial({ map: TEX.concrete, roughness: 0.9, vertexColors: true });
  const aluMat = new T.MeshStandardMaterial({ color: 0xc9cdd1, metalness: 0.55, roughness: 0.34, vertexColors: true });
  const propMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const glossMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.1 });
  const metalMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.7 });
  function add(mesh, solid = true, shadow = true) {
    mesh.castShadow = shadow; mesh.receiveShadow = true;
    scene.add(mesh); if (solid) solids.push(mesh);
    return mesh;
  }
  function plane(w, h, mat, x, y, z, rx = 0, ry = 0, solid = true, meters = true) {
    const geo = new T.PlaneGeometry(w, h);
    if (meters) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); }
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0);
    m.castShadow = false; m.receiveShadow = true;
    scene.add(m); if (solid) solids.push(m);
    return m;
  }
  function texMat(tex, rx, ry, extra = {}) {
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry);
    return new T.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.8 }, extra));
  }
  function support(x0, x1, z0, z1, y) { supports.push({ x0, x1, z0, z1, y }); }
  function wallWithHoles(x0, x1, y0, y1, holes) {
    const s = new T.Shape();
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
    for (const h of holes) {
      const p = new T.Path(); p.moveTo(h.x0, h.y0); p.lineTo(h.x0, h.y1); p.lineTo(h.x1, h.y1); p.lineTo(h.x1, h.y0); p.closePath();
      s.holes.push(p);
    }
    return new T.ShapeGeometry(s);
  }
  // cloth with vertical folds, hung from y1
  function curtainGeo(w, h, folds, depth) {
    const g = new T.PlaneGeometry(w, h, folds * 6, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, Math.sin((x / w + 0.5) * folds * TAU) * depth * (0.7 + 0.3 * (0.5 - y / h)));
    }
    g.computeVertexNormals();
    return g;
  }

  // ---------- facade ----------
  const tiles = new Batch(), conc = new Batch(), alu = new Batch(), props = new Batch(), gloss = new Batch(), metal = new Batch();
  {
    const ys = new Set([0, FL.roof]);
    OPENINGS.forEach((o) => { ys.add(o.y0); ys.add(o.y1); });
    const Y = [...ys].sort((a, b) => a - b);
    for (let k = 0; k < Y.length - 1; k++) {
      const y0 = Y[k], y1 = Y[k + 1], ym = (y0 + y1) / 2;
      const cuts = OPENINGS.filter((o) => o.y0 < ym && o.y1 > ym).sort((a, b) => a.x0 - b.x0);
      let x = X0;
      for (const c of cuts) {
        if (c.x0 > x + 1e-3) tiles.box(c.x0 - x, y1 - y0, WT, (x + c.x0) / 2, ym, -WT / 2, 0xffffff, null, 0.9);
        x = c.x1;
      }
      if (x < X1 - 1e-3) tiles.box(X1 - x, y1 - y0, WT, (x + X1) / 2, ym, -WT / 2, 0xffffff, null, 0.9);
    }
    // side and back walls
    tiles.box(WT, FL.roof, 12, X0 + WT / 2, FL.roof / 2, -6, 0xf0e6dc, null, 0.9);
    tiles.box(WT, FL.roof, 12, X1 - WT / 2, FL.roof / 2, -6, 0xf0e6dc, null, 0.9);
    conc.box(20, FL.roof, 0.3, 0, FL.roof / 2, -12, 0xcfcac2, null, 2);
    // floor bands, parapet and roof
    for (const y of [FL[2], FL[3], FL[4]]) conc.box(20.24, 0.34, 0.1, 0, y - 0.12, 0.03, 0xf2efe9, null, 1.5);
    conc.box(20.3, 0.8, 0.36, 0, FL.roof + 0.4, -0.1, 0xeeeae2, null, 1.5);
    conc.box(20, 0.3, 12, 0, FL.roof - 0.1, -6, 0xb9b4ac, null, 2);
    conc.box(0.3, 0.8, 12, X0 + 0.15, FL.roof + 0.4, -6, 0xeeeae2, null, 1.5);
    conc.box(0.3, 0.8, 12, X1 - 0.15, FL.roof + 0.4, -6, 0xeeeae2, null, 1.5);
    conc.box(20, 0.8, 0.3, 0, FL.roof + 0.4, -11.9, 0xeeeae2, null, 1.5);
    // plinth
    conc.box(20.3, 0.5, 0.12, 0, 0.25, 0.04, 0x8f8a84, null, 1);
  }
  // windows: frames, sills and panes
  const paneById = {};
  for (const win of WINDOWS) {
    const { x, y, w, h, cols, rows } = win, t = 0.06, m = 0.045, fd = 0.08;
    alu.box(w, t, fd, x, y + t / 2, FZ, 0xffffff); alu.box(w, t, fd, x, y + h - t / 2, FZ, 0xffffff);
    alu.box(t, h, fd, x - w / 2 + t / 2, y + h / 2, FZ, 0xffffff); alu.box(t, h, fd, x + w / 2 - t / 2, y + h / 2, FZ, 0xffffff);
    const pw = (w - 2 * t - (cols - 1) * m) / cols, ph = (h - 2 * t - (rows - 1) * m) / rows;
    for (let c = 1; c < cols; c++) alu.box(m, h - 2 * t, fd * 1.2, x - w / 2 + t + c * (pw + m) - m / 2, y + h / 2, FZ + (c % 2 ? 0.012 : 0), 0xe8eaec);
    for (let r = 1; r < rows; r++) alu.box(w - 2 * t, m, fd, x, y + h - t - r * (ph + m) + m / 2, FZ, 0xe8eaec);
    alu.box(w + 0.14, 0.045, 0.16, x, y - 0.0225, 0.06, 0xb4b8bc);
    support(x - w / 2 - 0.07, x + w / 2 + 0.07, -0.02, 0.14, y);
    support(x - w / 2, x + w / 2, -0.28, -0.02, y + 0.03);
    if (win.group !== 'flat') {
      props.box(w + 0.16, 0.035, 0.22, x, y - 0.0175, -0.39, 0xc89a66);
      support(x - w / 2 - 0.08, x + w / 2 + 0.08, -0.5, -0.28, y);
    }
    win.panes = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const px = x - w / 2 + t + pw / 2 + c * (pw + m), py = y + h - t - ph / 2 - r * (ph + m);
      const p = new Pane(win, r, c, pw, ph, V3(px, py, FZ));
      win.panes.push(p); panes.push(p); paneById[p.id] = p;
      scene.add(p.mesh);
    }
    for (const p of win.panes) {
      p.below = win.panes.find((q) => q.row === p.row + 1 && q.col === p.col) || null;
      p.neighbors = win.panes.filter((q) => Math.abs(q.row - p.row) + Math.abs(q.col - p.col) === 1);
    }
  }

  // ---------- ground floor ----------
  {
    // shutter shop
    const sh = new T.Mesh(new T.BoxGeometry(6.6, 2.65, 0.06), texMat(TEX.shutter, 1, 9, { metalness: 0.5, roughness: 0.45 }));
    sh.position.set(-5.1, 0.15 + 1.325, -0.16); add(sh);
    metal.box(6.8, 0.42, 0.34, -5.1, 2.9, -0.02, 0xa9adb1);
    // entrance: aluminium doors with lobby glass (not breakable)
    alu.box(2.8, 0.08, 0.1, 5.2, 2.56, FZ, 0xffffff); alu.box(0.08, 2.45, 0.1, 3.84, 1.37, FZ, 0xffffff); alu.box(0.08, 2.45, 0.1, 6.56, 1.37, FZ, 0xffffff);
    alu.box(0.06, 2.45, 0.1, 5.2, 1.37, FZ, 0xffffff);
    for (const dx of [4.52, 5.88]) {
      const gl = new T.Mesh(new T.PlaneGeometry(1.26, 2.36), CLEAN_GLASS); gl.position.set(dx, 1.36, FZ); gl.renderOrder = 3; add(gl, true, false);
      metal.box(0.03, 0.4, 0.05, dx + (dx < 5.2 ? 0.5 : -0.5), 1.2, FZ + 0.06, 0x666a70);
    }
    // lobby behind the doors
    const lobbyMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: 0xffd9a8, emissiveIntensity: 0.18 });
    const lb = new Batch();
    lb.box(3.2, 0.05, 3.5, 5.2, 0.15, -2.0, 0x9c9486); lb.box(3.2, 3.2, 0.05, 5.2, 1.7, -3.7, 0xe8dfcf);
    lb.box(0.05, 3.2, 3.5, 3.6, 1.7, -2, 0xe0d6c4); lb.box(0.05, 3.2, 3.5, 6.8, 1.7, -2, 0xe0d6c4);
    lb.box(3.2, 0.05, 3.5, 5.2, 3.3, -2, 0xf6f0e6);
    for (let i = 0; i < 6; i++) lb.box(0.28, 0.2, 0.3, 4.3 + (i % 3) * 0.3, 1.2 + Math.floor(i / 3) * 0.22, -3.5, 0x8d9aa8);
    add(lb.mesh(lobbyMat));
    // sign above the entrance with pictograms
    const sg = new T.Mesh(new T.BoxGeometry(3.0, 0.75, 0.12), [metalMat, metalMat, metalMat, metalMat, new T.MeshStandardMaterial({ map: TEX.sign, roughness: 0.5, emissive: 0xffffff, emissiveMap: TEX.sign, emissiveIntensity: 0.18 }), metalMat]);
    sg.geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(sg.geometry.attributes.position.count * 3).fill(0.45), 3));
    sg.position.set(5.2, 3.15, 0.1); add(sg);
    // steps, planter, mailbox
    conc.box(3.4, 0.12, 0.8, 5.2, 0.21, 0.3, 0xbdb7ad, null, 1);
    props.box(1.2, 0.5, 0.5, 8.4, 0.4, 0.45, 0x6b6e73);
    for (let i = 0; i < 9; i++) gloss.geo(new T.IcosahedronGeometry(0.16, 1), 7.95 + (i % 5) * 0.22, 0.78 + (i % 2) * 0.08, 0.35 + Math.floor(i / 5) * 0.2, i % 3 ? 0x3f7a3a : 0x5d9446);
    for (let i = 0; i < 5; i++) gloss.geo(new T.SphereGeometry(0.05, 8, 6), 8.0 + i * 0.2, 0.92, 0.5, i % 2 ? 0xe9556a : 0xf6d14a);
  }

  // ---------- facade details ----------
  {
    // drain pipe
    const pipe = new T.CylinderGeometry(0.07, 0.07, FL.roof + 0.6, 12);
    metal.geo(pipe, 9.72, (FL.roof + 0.6) / 2, 0.15, 0x9ca2a8);
    for (let y = 1; y < 14; y += 2.2) metal.box(0.2, 0.05, 0.2, 9.72, y, 0.1, 0x80868c);
    // outdoor AC units beside some flats
    const acFront = new T.MeshStandardMaterial({ map: TEX.fan, roughness: 0.6 });
    for (const [x, y] of [[-0.05, 8.2], [4.4, 11.6], [-4.4, 11.6], [8.75, 8.2]]) {
      const ac = new T.Mesh(new T.BoxGeometry(0.78, 0.58, 0.3), [propMat, propMat, propMat, propMat, acFront, propMat]);
      ac.geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(ac.geometry.attributes.position.count * 3).fill(0.9), 3));
      ac.position.set(x, y + 0.29, 0.2); add(ac);
      metal.box(0.82, 0.03, 0.4, x, y - 0.015, 0.2, 0x6e7479);
    }
    // flower boxes under two flats
    for (const x of [2.2, -2.2]) {
      props.box(1.6, 0.22, 0.24, x, 11.35, 0.2, 0x8b5a3c);
      for (let i = 0; i < 7; i++) gloss.geo(new T.IcosahedronGeometry(0.09, 1), x - 0.66 + i * 0.22, 11.52, 0.2, 0x4f8a45);
      for (let i = 0; i < 6; i++) gloss.geo(new T.SphereGeometry(0.045, 8, 6), x - 0.55 + i * 0.22, 11.6, 0.26, [0xe9556a, 0xfff0f0, 0xf6a13a][i % 3]);
    }
    // roof furniture
    metal.geo(new T.CylinderGeometry(1.1, 1.1, 1.6, 20), -5, FL.roof + 1.7, -6, 0xd7d9dc);
    for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) metal.box(0.08, 0.9, 0.08, -5 + dx, FL.roof + 0.45, -6 + dz, 0x6d7278);
    metal.geo(new T.CylinderGeometry(0.03, 0.03, 3.2, 6), 5, FL.roof + 1.6, -3, 0x777c82);
    for (let i = 0; i < 5; i++) metal.box(1.2 - i * 0.18, 0.02, 0.02, 5, FL.roof + 2.2 + i * 0.22, -3, 0x777c82);
  }

  // ---------- the child's room (floor 3, left) ----------
  {
    const R = { x0: -9.72, x1: -4.0, z0: -5.0, z1: -0.28, y0: FL[3], y1: FL[3] + 3.1 };
    rooms.room = R;
    const win = WINDOWS.find((w) => w.id === 'r');
    const floorM = texMat(TEX.wood, 1.1, 1.1, { roughness: 0.55 });
    plane(R.x1 - R.x0, R.z1 - R.z0, floorM, (R.x0 + R.x1) / 2, R.y0 + 0.001, (R.z0 + R.z1) / 2, -PI / 2);
    const wp = texMat(TEX.wallpaper, 1, 1, { roughness: 0.9 });
    wp.map.repeat.set(1.5, 1.5);
    const front = new T.Mesh(wallWithHoles(R.x0, R.x1, R.y0, R.y1, [{ x0: win.x - win.w / 2, x1: win.x + win.w / 2, y0: win.y, y1: win.y + win.h }]), wp);
    front.position.z = R.z1 - 0.005; front.rotation.y = PI; front.scale.x = -1; add(front, true, false);
    plane(R.x1 - R.x0, R.y1 - R.y0, wp, (R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2, R.z0, 0, 0);
    plane(R.z1 - R.z0, R.y1 - R.y0, wp, R.x0 + 0.001, (R.y0 + R.y1) / 2, (R.z0 + R.z1) / 2, 0, PI / 2);
    plane(R.z1 - R.z0, R.y1 - R.y0, wp, R.x1 - 0.001, (R.y0 + R.y1) / 2, (R.z0 + R.z1) / 2, 0, -PI / 2);
    plane(R.x1 - R.x0, R.z1 - R.z0, texMat(TEX.paint, 0.5, 0.5), (R.x0 + R.x1) / 2, R.y1, (R.z0 + R.z1) / 2, PI / 2);
    const b = props, gy = R.y0;
    // skirting
    b.box(R.x1 - R.x0, 0.08, 0.02, (R.x0 + R.x1) / 2, gy + 0.04, R.z0 + 0.01, 0xa87a52);
    b.box(0.02, 0.08, R.z1 - R.z0, R.x0 + 0.01, gy + 0.04, (R.z0 + R.z1) / 2, 0xa87a52);
    b.box(0.02, 0.08, R.z1 - R.z0, R.x1 - 0.01, gy + 0.04, (R.z0 + R.z1) / 2, 0xa87a52);
    // bed along the left wall
    b.box(1.05, 0.32, 2.05, -9.12, gy + 0.16, -3.8, 0xb98a5a);
    b.box(1.1, 0.75, 0.08, -9.12, gy + 0.375, -4.86, 0xa8784c);
    b.geo(roundedBox(0.98, 0.18, 1.95, 0.06), -9.12, gy + 0.41, -3.8, 0xf4f1ea);
    const duvet = new T.Mesh(roundedBox(1.08, 0.14, 1.3, 0.06), new T.MeshStandardMaterial({ map: TEX.check, roughness: 0.92 }));
    duvet.position.set(-9.1, gy + 0.55, -3.42); duvet.rotation.y = 0.03; add(duvet);
    b.geo(roundedBox(0.62, 0.13, 0.36, 0.06), -9.12, gy + 0.56, -4.55, 0xfbf7ef);
    support(-9.65, -8.58, -4.82, -2.78, gy + 0.62);
    // desk by the right wall near the window, with lamp, books and chair
    b.box(1.2, 0.04, 0.6, -4.42, gy + 0.72, -1.55, 0xd8b07f, [0, PI / 2, 0]);
    for (const [dx, dz] of [[-0.26, -0.56], [0.26, -0.56], [-0.26, 0.56], [0.26, 0.56]]) b.box(0.04, 0.7, 0.04, -4.42 + dx, gy + 0.35, -1.55 + dz, 0xb68d5e);
    b.box(0.56, 0.2, 0.5, -4.42, gy + 0.58, -1.65, 0xcfa574);
    support(-4.72, -4.12, -2.15, -0.95, gy + 0.74);
    metal.geo(new T.CylinderGeometry(0.08, 0.09, 0.03, 16), -4.5, gy + 0.755, -1.95, 0x385a8a);
    metal.box(0.02, 0.36, 0.02, -4.5, gy + 0.93, -1.95, 0x385a8a, [0.3, 0, 0]);
    metal.geo(new T.ConeGeometry(0.1, 0.13, 16, 1, true), -4.5, gy + 1.08, -1.82, 0x385a8a, [-0.9, 0, 0]);
    const bulb = new T.Mesh(new T.SphereGeometry(0.035, 12, 8), new T.MeshBasicMaterial({ color: 0xfff1c8 }));
    bulb.position.set(-4.5, gy + 1.04, -1.77); scene.add(bulb);
    [0xd64d4d, 0x4a86c7, 0xf0c24b, 0x5aa36a].forEach((c, i) => b.box(0.18, 0.24 + (i % 2) * 0.04, 0.035, -4.5, gy + 0.86 + (i % 2) * 0.02, -1.25 + i * 0.04, c));
    b.box(0.42, 0.03, 0.4, -4.95, gy + 0.45, -1.55, 0x2f6fb5);
    b.box(0.42, 0.42, 0.03, -5.15, gy + 0.68, -1.55, 0x2f6fb5);
    for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) metal.box(0.025, 0.44, 0.025, -4.95 + dx, gy + 0.22, -1.55 + dz, 0x9ea4aa);
    // kerosene heater with a steaming kettle: the source of the fog
    metal.geo(new T.CylinderGeometry(0.24, 0.26, 0.5, 24), -5.3, gy + 0.25, -3.9, 0x9aa0a6);
    const grille = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.22, 24, 1, true), new T.MeshStandardMaterial({ color: 0x552211, emissive: 0xff6a22, emissiveIntensity: 1.4, roughness: 0.6 }));
    grille.position.set(-5.3, gy + 0.3, -3.9); scene.add(grille);
    metal.geo(new T.CylinderGeometry(0.26, 0.26, 0.03, 24), -5.3, gy + 0.51, -3.9, 0x55595e);
    gloss.geo(new T.SphereGeometry(0.15, 20, 12, 0, TAU, 0, PI * 0.62), -5.3, gy + 0.56, -3.9, 0xd8dfe6);
    gloss.geo(new T.CylinderGeometry(0.02, 0.03, 0.2, 8), -5.13, gy + 0.66, -3.9, 0xd8dfe6, [0, 0, -0.9]);
    metal.geo(new T.TorusGeometry(0.1, 0.012, 6, 16, PI), -5.3, gy + 0.69, -3.9, 0x333333);
    support(-5.56, -5.04, -4.16, -3.64, gy + 0.52);
    // rug, shelf with toys, clock, drawing, ceiling lamp
    const rug = plane(1.8, 1.8, new T.MeshStandardMaterial({ map: TEX.rug, roughness: 0.95, transparent: false }), -7.0, gy + 0.006, -2.9, -PI / 2, 0, false, false);
    rug.material.alphaTest = 0.5;
    b.box(0.9, 1.3, 0.32, -7.6, gy + 0.65, -4.82, 0xe0c39a);
    for (let s = 0; s < 3; s++) b.box(0.86, 0.025, 0.3, -7.6, gy + 0.3 + s * 0.42, -4.8, 0xc9a77c);
    gloss.geo(new T.SphereGeometry(0.11, 16, 10), -7.85, gy + 0.43, -4.78, 0xf05a4a);
    gloss.box(0.2, 0.2, 0.2, -7.35, gy + 0.42, -4.78, 0x4ab0d8, [0, 0.4, 0]);
    gloss.box(0.34, 0.12, 0.18, -7.6, gy + 0.78, -4.78, 0xf3c14c);
    const pic = plane(0.62, 0.46, new T.MeshStandardMaterial({ map: TEX.drawing, roughness: 0.8 }), -8.4, gy + 1.75, R.z0 + 0.012, 0, 0, false, false);
    pic.rotation.z = 0.04;
    const clock = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.04, 28), new T.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.5 }));
    clock.rotation.x = PI / 2; clock.position.set(-6.0, gy + 2.35, R.z0 + 0.03); scene.add(clock);
    for (let i = 0; i < 12; i++) b.box(0.012, 0.035, 0.01, -6.0 + Math.sin(i / 12 * TAU) * 0.13, gy + 2.35 + Math.cos(i / 12 * TAU) * 0.13, R.z0 + 0.055, 0x333333, [0, 0, -i / 12 * TAU]);
    b.box(0.012, 0.1, 0.01, -6.0 + 0.03, gy + 2.39, R.z0 + 0.06, 0x222222, [0, 0, -0.6]);
    b.box(0.01, 0.13, 0.01, -6.0 - 0.03, gy + 2.31, R.z0 + 0.065, 0x222222, [0, 0, 2.4]);
    const lamp = new T.Mesh(new T.CylinderGeometry(0.32, 0.36, 0.08, 28), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d6, emissiveIntensity: 1.2 }));
    lamp.position.set(-6.9, R.y1 - 0.05, -2.6); scene.add(lamp);
    // curtains tied back either side of the window
    const cm = new T.MeshStandardMaterial({ color: 0x9fc7b8, roughness: 0.9, map: TEX.fabric, side: T.DoubleSide });
    for (const sx of [-1, 1]) {
      const cu = new T.Mesh(curtainGeo(0.55, 2.3, 4, 0.05), cm);
      cu.position.set(win.x + sx * (win.w / 2 + 0.3), win.y + 0.95, -0.42); add(cu);
      props.box(0.6, 0.06, 0.06, win.x + sx * (win.w / 2 + 0.3), win.y + 0.5, -0.4, 0xe7c7a0);
    }
    metal.geo(new T.CylinderGeometry(0.015, 0.015, win.w + 1.4, 8), win.x, win.y + 2.12, -0.42, 0xc9c0b0, [0, 0, PI / 2]);
    support(R.x0, R.x1, R.z0, R.z1, R.y0);
  }

  // ---------- the classroom (floor 2) ----------
  const classCurtains = [];
  {
    const R = { x0: -9.72, x1: 9.72, z0: -8.0, z1: -0.28, y0: FL[2], y1: 6.95 };
    rooms.class = R;
    const wins = WINDOWS.filter((w) => w.group === 'class');
    plane(R.x1 - R.x0, R.z1 - R.z0, texMat(TEX.wood, 1.1, 1.1, { roughness: 0.5, color: 0xf2e2cc }), 0, R.y0 + 0.001, (R.z0 + R.z1) / 2, -PI / 2);
    const pm = texMat(TEX.paint, 0.5, 0.5, { roughness: 0.92, color: 0xf4efe2 });
    const front = new T.Mesh(wallWithHoles(R.x0, R.x1, R.y0, R.y1, wins.map((w) => ({ x0: w.x - w.w / 2, x1: w.x + w.w / 2, y0: w.y, y1: w.y + w.h }))), pm);
    front.position.z = R.z1 - 0.005; front.rotation.y = PI; front.scale.x = -1; add(front, true, false);
    plane(R.x1 - R.x0, R.y1 - R.y0, pm, 0, (R.y0 + R.y1) / 2, R.z0, 0, 0);
    plane(R.z1 - R.z0, R.y1 - R.y0, pm, R.x0 + 0.001, (R.y0 + R.y1) / 2, (R.z0 + R.z1) / 2, 0, PI / 2);
    plane(R.z1 - R.z0, R.y1 - R.y0, pm, R.x1 - 0.001, (R.y0 + R.y1) / 2, (R.z0 + R.z1) / 2, 0, -PI / 2);
    plane(R.x1 - R.x0, R.z1 - R.z0, texMat(TEX.ceiling, 1.6, 1.6), 0, R.y1, (R.z0 + R.z1) / 2, PI / 2);
    const b = props, gy = R.y0;
    // wainscot on the corridor and back walls
    b.box(R.x1 - R.x0, 0.95, 0.03, 0, gy + 0.475, R.z0 + 0.015, 0xc6a06f);
    b.box(0.03, 0.95, R.z1 - R.z0, R.x1 - 0.015, gy + 0.475, (R.z0 + R.z1) / 2, 0xc6a06f);
    b.box(R.x1 - R.x0, 0.55, 0.04, 0, gy + 0.275, R.z1 - 0.02, 0xc6a06f);
    // blackboard at the front wall with chalk drawings
    const board = plane(5.2, 1.3, new T.MeshStandardMaterial({ map: TEX.board, roughness: 0.85 }), R.x0 + 0.056, gy + 1.65, -4.2, 0, PI / 2, true, false);
    b.box(0.06, 1.42, 5.32, R.x0 + 0.02, gy + 1.65, -4.2, 0x7a5a3a);
    b.box(0.12, 0.04, 5.2, R.x0 + 0.07, gy + 0.98, -4.2, 0x7a5a3a);
    for (let i = 0; i < 4; i++) b.box(0.025, 0.025, 0.09, R.x0 + 0.08, gy + 1.01, -5.5 + i * 0.3, [0xffffff, 0xffe28a, 0xff9a9a, 0x9ad0ff][i]);
    // teacher desk
    b.box(0.7, 0.9, 1.6, R.x0 + 1.6, gy + 0.45, -4.2, 0x9a7048);
    b.box(0.76, 0.04, 1.66, R.x0 + 1.6, gy + 0.92, -4.2, 0xb88a5a);
    // lockers at the back
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
      const z = -7.6 + i * 0.6, y = gy + 0.3 + j * 0.42;
      b.box(0.44, 0.4, 0.58, R.x1 - 0.24, y, z, 0xe2d2b6);
      b.box(0.3, 0.26, 0.42, R.x1 - 0.3, y, z, [0xd64d4d, 0x4a86c7, 0xf0c24b, 0x5aa36a, 0xd58bd0][(i + j * 3) % 5]);
    }
    for (let i = 0; i < 5; i++) {
      const p = plane(0.5, 0.38, new T.MeshStandardMaterial({ map: TEX.drawing, roughness: 0.8 }), R.x1 - 0.012, gy + 1.75 + (i % 2) * 0.15, -6.5 + i * 1.1, 0, -PI / 2, false, false);
      p.rotation.z = (i - 2) * 0.04;
    }
    // corridor wall: sliding doors with small transom lights
    for (const x of [-7.6, 7.6]) {
      b.box(1.8, 2.0, 0.05, x, gy + 1.0, R.z0 + 0.03, 0xa27a4e);
      b.box(0.6, 0.5, 0.03, x - 0.4, gy + 1.45, R.z0 + 0.06, 0xdfe6ea);
      metal.box(0.2, 0.03, 0.03, x + 0.6, gy + 1.0, R.z0 + 0.07, 0x666666);
    }
    // desks and chairs
    const dr = seeded(5);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const x = -6.4 + i * 1.55 + dr.range(-0.06, 0.06), z = -6.4 + j * 1.2 + dr.range(-0.06, 0.06), a = dr.range(-0.06, 0.06);
      const c = Math.cos(a), s = Math.sin(a);
      const P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
      let q = P(0, 0); b.box(0.6, 0.03, 0.45, q[0], gy + 0.7, q[1], 0xd9b98b, [0, a, 0]);
      q = P(0.04, 0); b.box(0.5, 0.12, 0.38, q[0], gy + 0.62, q[1], 0x7b8088, [0, a, 0]);
      for (const [dx, dz] of [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]]) { q = P(dx, dz); metal.box(0.025, 0.69, 0.025, q[0], gy + 0.345, q[1], 0x5a6068); }
      // chair behind the desk (students face the blackboard at -x)
      const pull = dr.range(0.38, 0.6), ca = a + dr.range(-0.25, 0.25);
      q = P(pull, 0); b.box(0.38, 0.025, 0.38, q[0], gy + 0.42, q[1], 0xd9b98b, [0, ca, 0]);
      const qb = P(pull + 0.18, 0); b.box(0.025, 0.28, 0.36, qb[0], gy + 0.66, qb[1], 0xd9b98b, [0, ca, 0]);
      for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) { q = P(pull + dx, dz); metal.box(0.02, 0.42, 0.02, q[0], gy + 0.21, q[1], 0x5a6068); }
      support(x - 0.3, x + 0.3, z - 0.23, z + 0.23, gy + 0.715);
    }
    // ceiling light fixtures
    const fl = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e8, emissiveIntensity: 1.5 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const m = new T.Mesh(new T.BoxGeometry(1.25, 0.05, 0.16), fl);
      m.position.set(-6.6 + i * 4.4, R.y1 - 0.04, -1.8 - j * 2.2); scene.add(m);
      metal.box(1.3, 0.04, 0.24, -6.6 + i * 4.4, R.y1 - 0.01, -1.8 - j * 2.2, 0xe8e8e8);
    }
    // clock over the board
    const ck = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.05, 28), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
    ck.rotation.z = PI / 2; ck.position.set(R.x0 + 0.04, gy + 2.6, -4.2); scene.add(ck);
    // curtains: bundled at each pier, plus one drawn panel per window column (hidden until noise closes it)
    const cm = new T.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.92, map: TEX.fabric, side: T.DoubleSide });
    for (const win of wins) {
      for (const sx of [-1, 1]) { const cu = new T.Mesh(curtainGeo(0.32, 2.15, 3, 0.05), cm); cu.position.set(win.x + sx * (win.w / 2 + 0.08), win.y + 0.93, -0.5); add(cu); }
      metal.geo(new T.CylinderGeometry(0.014, 0.014, win.w + 0.6, 8), win.x, win.y + 2.06, -0.5, 0xbdb6a8, [0, 0, PI / 2]);
      for (let c = 0; c < win.cols; c++) {
        const colPanes = win.panes.filter((p) => p.col === c);
        const cw = win.w / win.cols;
        const cu = new T.Mesh(curtainGeo(cw, 2.1, 6, 0.045), cm);
        cu.position.set(win.x - win.w / 2 + cw * (c + 0.5), win.y + 0.95, -0.52);
        cu.visible = false; cu.scale.y = 0.02; cu.position.y = win.y + 2.0;
        scene.add(cu);
        classCurtains.push({ mesh: cu, panes: colPanes, win, drawn: false, t: 0, baseY: win.y + 0.95 });
      }
    }
    support(R.x0, R.x1, R.z0, R.z1, R.y0);
  }

  // ---------- flats seen through the other windows ----------
  for (const win of WINDOWS.filter((w) => w.group === 'flat')) {
    const gy = FL[win.floor], x0 = win.x - 1.8, x1 = win.x + 1.8, z0 = -3.4, z1 = -0.3, y1 = gy + 3.0;
    const r = seeded(hashStr(win.id));
    const wall = new T.Color().setHSL(r.range(0.05, 0.6), r.range(0.15, 0.35), r.range(0.72, 0.82));
    const fb = new Batch();
    fb.box(x1 - x0, 0.04, z1 - z0, win.x, gy, (z0 + z1) / 2, 0xa9825c);
    fb.box(x1 - x0, 0.04, z1 - z0, win.x, y1, (z0 + z1) / 2, 0xf4f2ee);
    fb.box(x1 - x0, y1 - gy, 0.04, win.x, (gy + y1) / 2, z0, wall.getHex());
    fb.box(0.04, y1 - gy, z1 - z0, x0, (gy + y1) / 2, (z0 + z1) / 2, wall.clone().multiplyScalar(0.92).getHex());
    fb.box(0.04, y1 - gy, z1 - z0, x1, (gy + y1) / 2, (z0 + z1) / 2, wall.clone().multiplyScalar(0.92).getHex());
    const kind = Math.floor(r() * 3);
    if (kind === 0) { fb.box(2.0, 0.45, 0.8, win.x - 0.3, gy + 0.3, z0 + 0.5, 0x6e7fa8); fb.box(2.0, 0.5, 0.2, win.x - 0.3, gy + 0.7, z0 + 0.15, 0x63739a); }
    else if (kind === 1) { fb.box(1.6, 1.9, 0.35, win.x + 0.6, gy + 0.95, z0 + 0.2, 0xb58a5c); for (let s = 0; s < 4; s++) fb.box(1.5, 0.3, 0.2, win.x + 0.6, gy + 0.3 + s * 0.45, z0 + 0.3, [0xd64d4d, 0x4a86c7, 0xf0c24b, 0x5aa36a][s]); }
    else { fb.box(1.2, 0.04, 0.8, win.x - 0.5, gy + 0.72, z0 + 1.0, 0xd8b07f); fb.geo(new T.IcosahedronGeometry(0.35, 1), win.x + 1.2, gy + 0.9, z0 + 0.5, 0x4f8a45); fb.geo(new T.CylinderGeometry(0.2, 0.16, 0.4, 12), win.x + 1.2, gy + 0.2, z0 + 0.5, 0xc8693c); }
    const mat = new T.MeshStandardMaterial({ vertexColors: true, color: 0x8c8c8c, roughness: 0.85, emissive: 0xffc98e, emissiveIntensity: 0, envMapIntensity: 0.35 });
    const room = fb.mesh(mat, false); scene.add(room);
    const cmat = new T.MeshStandardMaterial({ color: new T.Color().setHSL(r.range(0, 1), 0.35, 0.72), roughness: 0.9, map: TEX.fabric, side: T.DoubleSide, emissive: 0xffb870, emissiveIntensity: 0 });
    const curt = [-1, 1].map((sx) => {
      const c = new T.Mesh(curtainGeo(win.w / 2 + 0.1, win.h + 0.3, 5, 0.04), cmat);
      c.position.set(win.x + sx * (win.w / 4 + 0.05), win.y + win.h / 2, -0.55);
      c.userData.sx = sx; scene.add(c);
      return c;
    });
    const lamp = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.06, 20), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 0 }));
    lamp.position.set(win.x, y1 - 0.04, -1.6); scene.add(lamp);
    flats.push({ win, mat, cmat, curt, lamp, lit: 0, target: 0, open: r.range(0.18, 0.42) });
  }

  // ---------- street ----------
  {
    const sw = new T.Mesh(new T.BoxGeometry(120, 0.15, 3.3), texMat(TEX.paver, 60, 1.65, { roughness: 0.85 }));
    sw.position.set(0, 0.075, 1.65); add(sw, true, false);
    const curb = new T.Mesh(new T.BoxGeometry(120, 0.18, 0.22), texMat(TEX.concrete, 60, 1)); curb.position.set(0, 0.09, 3.3); add(curb, true, false);
    const road = plane(120, 9.3, texMat(TEX.asphalt, 0.2, 0.2, { roughness: 0.92 }), 0, 0.0, 7.95, -PI / 2);
    for (const z of [3.75, 12.15]) { const l = plane(120, 0.15, matte(0xf2f0e8, 0.7), 0, 0.004, z, -PI / 2, 0, false); }
    for (let x = -40; x < 40; x += 3.2) plane(1.6, 0.13, matte(0xf2f0e8, 0.7), x, 0.004, 7.95, -PI / 2, 0, false);
    const mh = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.02, 24), new T.MeshStandardMaterial({ color: 0x5b5a57, metalness: 0.6, roughness: 0.5 }));
    mh.position.set(-3.0, 0.01, 9.8); scene.add(mh);
    const sw2 = new T.Mesh(new T.BoxGeometry(120, 0.15, 3.0), sw.material); sw2.position.set(0, 0.075, 14.1); add(sw2, true, false);
    const curb2 = curb.clone(); curb2.position.set(0, 0.09, 12.6); add(curb2, true, false);
    const plaza = plane(120, 40, texMat(TEX.gravel, 0.5, 0.5, { roughness: 0.95 }), 0, 0.05, 35.6, -PI / 2);
    const grass = plane(16, 8, texMat(TEX.grass, 0.4, 0.4), -10, 0.06, 21, -PI / 2, 0, false);
    // fence along the plaza
    for (let x = -30; x <= 30; x += 1.2) if (Math.abs(x) > 2.5) metal.box(0.05, 0.8, 0.05, x, 0.55, 15.62, 0x3f5f50);
    metal.box(60, 0.05, 0.05, -16.25 - 0, 0.92, 15.62, 0x3f5f50, null);
    metal.box(25.5, 0.05, 0.05, 15.25, 0.92, 15.62, 0x3f5f50);
    metal.box(25.5, 0.05, 0.05, -15.25, 0.92, 15.62, 0x3f5f50);
    // utility poles and wires
    const poleGeo = new T.CylinderGeometry(0.13, 0.17, 10, 12);
    const poles = [[-11.2, 2.9], [12.4, 12.9], [-14, 12.9]];
    for (const [x, z] of poles) {
      conc.geo(poleGeo, x, 5, z, 0xbfbab0, null, null, 0);
      metal.box(1.6, 0.08, 0.1, x, 8.9, z, 0x6a6f74); metal.box(1.2, 0.08, 0.1, x, 8.3, z, 0x6a6f74);
      metal.geo(new T.CylinderGeometry(0.22, 0.22, 0.7, 12), x + 0.35, 7.5, z, 0x7f858a);
    }
    const wireM = new T.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.6 });
    const wire = (a, b, sag) => {
      const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * PI) * sag; pts.push(p); }
      const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.014, 4), wireM); m.castShadow = false; scene.add(m);
    };
    for (const dy of [8.9, 8.3]) for (const dx of [-0.7, 0.7]) {
      wire(V3(-11.2 + dx, dy, 2.9), V3(-42, dy, 2.9), 1.1);
      wire(V3(-14 + dx, dy, 12.9), V3(-46, dy, 12.9), 1.0);
      wire(V3(12.4 + dx, dy, 12.9), V3(46, dy, 12.9), 1.0);
    }
    // street lamp
    metal.geo(new T.CylinderGeometry(0.06, 0.08, 5, 10), -8.6, 2.5, 13.2, 0x4a5560);
    metal.box(0.9, 0.06, 0.06, -8.6, 4.95, 12.85, 0x4a5560, [0, PI / 2, 0]);
    const lampHead = new T.Mesh(new T.BoxGeometry(0.22, 0.1, 0.5), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe9bf, emissiveIntensity: 1.6 }));
    lampHead.position.set(-8.6, 4.88, 12.45); scene.add(lampHead);
    // vending machine and post box on the building side
    const vend = new T.Mesh(new T.BoxGeometry(1.0, 1.8, 0.75), [propMat, propMat, propMat, propMat, new T.MeshStandardMaterial({ map: TEX.vend, emissive: 0xffffff, emissiveMap: TEX.vend, emissiveIntensity: 0.55, roughness: 0.3 }), propMat]);
    vend.geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(vend.geometry.attributes.position.count * 3).fill(0.85), 3));
    vend.position.set(1.9, 1.05, 0.55); add(vend);
    gloss.geo(new T.CylinderGeometry(0.24, 0.24, 1.0, 20), -10.6, 0.65, 2.3, 0xc9302c);
    gloss.geo(new T.SphereGeometry(0.24, 20, 10, 0, TAU, 0, PI / 2), -10.6, 1.15, 2.3, 0xc9302c);
    metal.box(0.3, 0.05, 0.02, -10.6, 0.95, 2.55, 0x222222);
    // a tree and a bench in the plaza
    conc.geo(new T.CylinderGeometry(0.16, 0.24, 3.2, 10), 11.5, 1.6, 19.5, 0x6b5240);
    const tr = seeded(31);
    for (let i = 0; i < 14; i++) gloss.geo(new T.IcosahedronGeometry(tr.range(0.7, 1.2), 1), 11.5 + tr.range(-1.3, 1.3), 3.6 + tr.range(-0.4, 1.4), 19.5 + tr.range(-1.2, 1.2), [0x3d6b3a, 0x4a7d40, 0x355c33][i % 3]);
    props.box(1.8, 0.06, 0.45, -6.5, 0.48, 17.6, 0x9c6b42); props.box(1.8, 0.4, 0.06, -6.5, 0.74, 17.82, 0x9c6b42);
    for (const dx of [-0.8, 0.8]) metal.box(0.06, 0.45, 0.42, -6.5 + dx, 0.24, 17.6, 0x3b3f44);
  }

  // ---------- neighbours and the buildings across the plaza ----------
  {
    const cityMat = (rx, ry, tint) => texMat(TEX.cityWin, rx, ry, { roughness: 0.8, color: tint, emissive: 0xffffff, emissiveMap: (() => { const t = TEX.cityWin.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; })(), emissiveIntensity: 0.22 });
    const blocks = [
      [-17, 11, 0, 14, 10, 0xd9cfc4], [17, 17, 0, 14, 10, 0xc6ced8], [-31, 20, 0, 14, 12, 0xbfc7bd], [31, 9, 0, 14, 10, 0xe0d2c2],
      [-14, 16, 34, 12, 8, 0xcdd3dc], [0, 22, 36, 14, 10, 0xd8d0c8], [15, 12, 34, 14, 8, 0xc9c0b6], [30, 26, 38, 14, 12, 0xbec6d2], [-30, 14, 36, 14, 10, 0xd6ccbe],
    ];
    for (const [x, h, z, w, d, tint] of blocks) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), cityMat(w / 12, h / 9.6, tint));
      m.position.set(x, h / 2, z === 0 ? -d / 2 - 0.3 : z + d / 2); m.castShadow = true; m.receiveShadow = true; scene.add(m);
      const cap = new T.Mesh(new T.BoxGeometry(w + 0.3, 0.5, d + 0.3), matte(0xe5e1d8));
      cap.position.set(x, h + 0.25, m.position.z); scene.add(cap);
    }
  }

  add(tiles.mesh(tileMat)); add(conc.mesh(concMat)); add(alu.mesh(aluMat)); add(props.mesh(propMat)); add(gloss.mesh(glossMat)); add(metal.mesh(metalMat));

  // ---------- physics ground ----------
  function groundAt(x, y, z) {
    let g;
    if (z < -0.02 && z > -12.2 && x > X0 && x < X1) {
      g = FL[1];
      for (const f of [FL[2], FL[3], FL[4]]) if (y >= f - 0.03) g = f;
    } else if (z < 3.3) g = 0.15; else if (z < 12.6) g = 0.0; else if (z < 15.6) g = 0.15; else g = 0.05;
    for (const s of supports) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y >= s.y - 0.04 && s.y > g) g = s.y;
    return g;
  }

  // ---------- environment map for reflections ----------
  function buildEnv(renderer) {
    const es = new T.Scene();
    es.add(new T.Mesh(new T.SphereGeometry(100, 32, 16), skyMat));
    const gnd = new T.Mesh(new T.CircleGeometry(90, 24), new T.MeshBasicMaterial({ color: 0x4a4744 }));
    gnd.rotation.x = -PI / 2; gnd.position.y = -2; es.add(gnd);
    for (let i = 0; i < 10; i++) {
      const bm = new T.Mesh(new T.BoxGeometry(10, 8 + (i % 3) * 7, 10), new T.MeshBasicMaterial({ color: [0x8a8684, 0x9a948e, 0x76787e][i % 3] }));
      const a = (i / 10) * TAU; bm.position.set(Math.cos(a) * 45, 0, Math.sin(a) * 45); es.add(bm);
    }
    const pm = new T.PMREMGenerator(renderer);
    const rt = pm.fromScene(es, 0.02);
    scene.environment = rt.texture;
    pm.dispose();
  }

  return { scene, solids, panes, paneById, WINDOWS, rooms, flats, classCurtains, supports, groundAt, buildEnv, FL, sun, hemi, lights: { roomLamp, deskLamp, classLamps }, sunDir, FZ };
})();
