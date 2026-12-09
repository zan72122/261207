import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';

export const ROOM = { xL: -2.4, xR: 2.4, zB: -2.1, zF: 7.5, H: 2.95, wallT: 0.14 };
export const WINDOWS = [
  { cx: -1.15, w: 1.45, y0: 0.72, y1: 2.2 },
  { cx: 1.15, w: 1.45, y0: 0.72, y1: 2.2 },
];
export const SUN_DIR = new THREE.Vector3(0.36, -0.62, 0.7).normalize();

function box(w, h, d, mat, x, y, z, opts = {}) {
  const g = opts.round ? new RoundedBoxGeometry(w, h, d, 2, opts.round) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast !== false;
  m.receiveShadow = true;
  return m;
}

function repeated(t, rx, ry) {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

export function buildRoom(scene) {
  const { xL, xR, zB, zF, H, wallT } = ROOM;
  const W = xR - xL;
  const D = zF - zB;
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];

  // ---------- 床 ----------
  const ft = T.floorTextures();
  for (const t of [ft.map, ft.bump, ft.rough]) t.repeat.set(W / 1.6, D / 1.6);
  const floorMat = new THREE.MeshStandardMaterial({
    map: ft.map,
    bumpMap: ft.bump,
    bumpScale: 0.6,
    roughnessMap: ft.rough,
    roughness: 0.85,
    metalness: 0,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (zB + zF) / 2);
  floor.receiveShadow = true;
  group.add(floor);

  // ---------- 壁 ----------
  const plaster = T.plasterTexture();
  const wallMat = (rx, ry) =>
    new THREE.MeshStandardMaterial({ map: repeated(plaster, rx, ry), roughness: 0.95, color: 0xffffff });
  const backMat = wallMat(4, 2.4);
  // 奥の壁（窓の穴をあけて組む）
  const bz = zB - wallT / 2;
  group.add(box(W + wallT * 2, WINDOWS[0].y0, wallT, backMat, 0, WINDOWS[0].y0 / 2, bz));
  group.add(box(W + wallT * 2, H - WINDOWS[0].y1 + 0.1, wallT, backMat, 0, (WINDOWS[0].y1 + H + 0.1) / 2, bz));
  const wy0 = WINDOWS[0].y0;
  const wy1 = WINDOWS[0].y1;
  const piers = [
    [xL - wallT, WINDOWS[0].cx - WINDOWS[0].w / 2],
    [WINDOWS[0].cx + WINDOWS[0].w / 2, WINDOWS[1].cx - WINDOWS[1].w / 2],
    [WINDOWS[1].cx + WINDOWS[1].w / 2, xR + wallT],
  ];
  for (const [a, b] of piers) group.add(box(b - a, wy1 - wy0, wallT, backMat, (a + b) / 2, (wy0 + wy1) / 2, bz));
  // 横の壁と天井
  const sideMat = wallMat(6, 2.4);
  group.add(box(wallT, H + 0.1, D, sideMat, xL - wallT / 2, (H + 0.1) / 2, (zB + zF) / 2));
  group.add(box(wallT, H + 0.1, D, sideMat, xR + wallT / 2, (H + 0.1) / 2, (zB + zF) / 2));
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 1, emissive: 0xb8b0a4, emissiveIntensity: 0.55 });
  group.add(box(W + wallT * 2, 0.12, D, ceilMat, 0, H + 0.06, (zB + zF) / 2));
  // 天井の照明
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e6, emissiveIntensity: 1.2 });
  for (const [x, z] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 1.6], [1.1, 1.6]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 32), lampMat);
    l.position.set(x, H - 0.025, z);
    group.add(l);
  }

  // 腰板と巾木
  const wain = T.wainscotTexture();
  const WH = 0.68;
  const wainMat = (len) => new THREE.MeshStandardMaterial({ map: repeated(wain, len / 0.8, 1), roughness: 0.7 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xc9a16e, roughness: 0.55 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x9c7448, roughness: 0.6 });
  group.add(box(W, WH, 0.014, wainMat(W), 0, WH / 2, zB + 0.007));
  group.add(box(W, 0.03, 0.035, railMat, 0, WH + 0.012, zB + 0.017));
  group.add(box(W, 0.07, 0.02, baseMat, 0, 0.035, zB + 0.012));
  for (const sx of [xL, xR]) {
    const inX = sx === xL ? 1 : -1;
    const wm = new THREE.Mesh(new THREE.BoxGeometry(0.014, WH, D), wainMat(D));
    wm.position.set(sx + inX * 0.007, WH / 2, (zB + zF) / 2);
    wm.material.map.repeat.set(D / 0.8, 1);
    wm.receiveShadow = true;
    group.add(wm);
    group.add(box(0.035, 0.03, D, railMat, sx + inX * 0.017, WH + 0.012, (zB + zF) / 2));
    group.add(box(0.02, 0.07, D, baseMat, sx + inX * 0.012, 0.035, (zB + zF) / 2));
  }

  // ---------- 窓 ----------
  const alu = new THREE.MeshStandardMaterial({ color: 0xdedfe0, metalness: 0.55, roughness: 0.35 });
  const sillMat = new THREE.MeshStandardMaterial({ color: 0xd2ab78, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    roughness: 0.05,
    metalness: 0.1,
    depthWrite: false,
  });
  const fz = zB - wallT * 0.55;
  for (const w of WINDOWS) {
    const h = w.y1 - w.y0;
    const ft = 0.045;
    group.add(box(w.w, ft, 0.07, alu, w.cx, w.y0 + ft / 2, fz));
    group.add(box(w.w, ft, 0.07, alu, w.cx, w.y1 - ft / 2, fz));
    group.add(box(ft, h, 0.07, alu, w.cx - w.w / 2 + ft / 2, (w.y0 + w.y1) / 2, fz));
    group.add(box(ft, h, 0.07, alu, w.cx + w.w / 2 - ft / 2, (w.y0 + w.y1) / 2, fz));
    group.add(box(0.05, h, 0.09, alu, w.cx, (w.y0 + w.y1) / 2, fz));
    group.add(box(w.w, 0.03, 0.05, alu, w.cx, w.y0 + h * 0.74, fz + 0.03));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w.w, h), glassMat);
    gl.position.set(w.cx, (w.y0 + w.y1) / 2, fz);
    group.add(gl);
    group.add(box(w.w + 0.12, 0.028, 0.24, sillMat, w.cx, w.y0 + 0.014, zB + 0.04, { round: 0.008 }));
  }

  // 窓の外
  const outside = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 6.5),
    new THREE.MeshBasicMaterial({ map: T.outsideTexture(), color: new THREE.Color(1.25, 1.25, 1.25) })
  );
  outside.position.set(0, 1.0, zB - 3.6);
  group.add(outside);
  const trees = [];
  for (const [x, seed, s] of [[-2.2, 3, 0.9], [2.3, 8, 1.0], [0.0, 13, 0.75]]) {
    const tm = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7 * s, 3.4 * s).translate(0, 1.7 * s, 0),
      new THREE.MeshBasicMaterial({ map: T.treeTexture(seed), transparent: true, alphaTest: 0.05, color: new THREE.Color(1.05, 1.05, 1.05) })
    );
    tm.position.set(x, -1.2, zB - 2.4 - (seed % 3) * 0.3);
    tm.userData.dynamic = true;
    group.add(tm);
    trees.push(tm);
  }
  updaters.push((t) => {
    trees.forEach((tm, i) => {
      tm.rotation.z = Math.sin(t * 0.6 + i * 1.7) * 0.025 + Math.sin(t * 1.7 + i) * 0.008;
    });
  });

  // ---------- カーテン ----------
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xf2dc9c,
    roughness: 0.95,
    side: THREE.DoubleSide,
    emissive: 0xffc870,
    emissiveIntensity: 0.12,
  });
  const curtains = [];
  const railMat2 = new THREE.MeshStandardMaterial({ color: 0xbfa27a, roughness: 0.4, metalness: 0.2 });
  for (const w of WINDOWS) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, w.w + 0.5, 10), railMat2);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(w.cx, w.y1 + 0.12, zB + 0.09);
    group.add(rail);
    for (const side of [-1, 1]) {
      const cw = 0.36;
      const ch = w.y1 + 0.12 - 0.55;
      const geo = new THREE.PlaneGeometry(cw, ch, 22, 18);
      const base = geo.attributes.position.array.slice();
      const m = new THREE.Mesh(geo, curtainMat);
      m.position.set(w.cx + side * (w.w / 2 + 0.06), w.y1 + 0.12 - ch / 2, zB + 0.1);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.dynamic = true;
      group.add(m);
      curtains.push({ m, base, cw, ch, side, ph: Math.random() * 10 });
    }
  }
  updaters.push((t) => {
    for (const c of curtains) {
      const p = c.m.geometry.attributes.position;
      const a = p.array;
      for (let i = 0; i < p.count; i++) {
        const bx = c.base[i * 3];
        const by = c.base[i * 3 + 1];
        const u = bx / c.cw + 0.5;
        const v = by / c.ch + 0.5; // 1 = 上
        const hang = 1 - v;
        const fold = Math.sin(u * Math.PI * 7 + c.ph) * (0.026 + 0.012 * hang);
        const sway = (Math.sin(t * 0.8 + c.ph + u * 1.5) * 0.6 + Math.sin(t * 1.9 + c.ph * 2) * 0.25) * hang * hang * 0.035;
        a[i * 3] = bx * (0.85 + 0.15 * v) + sway * 0.3;
        a[i * 3 + 1] = by;
        a[i * 3 + 2] = fold + sway;
      }
      p.needsUpdate = true;
      c.m.geometry.computeVertexNormals();
    }
  });

  // ---------- 光 ----------
  const sun = new THREE.DirectionalLight(0xfff0d6, 3.4);
  const sunTarget = new THREE.Object3D();
  sunTarget.position.set(0, 0, -0.4);
  scene.add(sunTarget);
  sun.target = sunTarget;
  sun.position.copy(sunTarget.position).addScaledVector(SUN_DIR, -14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -4.2;
  sc.right = 4.2;
  sc.top = 4.6;
  sc.bottom = -4.6;
  sc.near = 4;
  sc.far = 26;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(0xe4edff, 0xc09a6c, 1.0);
  scene.add(hemi);
  const fill = new THREE.DirectionalLight(0xfff4ea, 0.55);
  fill.position.set(-1.5, 4, 6);
  scene.add(fill);

  // ---------- 光の筋 ----------
  const shaftTex = T.shaftTexture();
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: shaftTex },
      uOpacity: { value: 0.03 },
      uColor: { value: new THREE.Color(1.0, 0.9, 0.72) },
      uTime: { value: 0 },
    },
    vertexShader: `
      attribute float aT;
      varying vec2 vUv; varying float vT; varying vec3 vW;
      void main(){ vUv = uv; vT = aT; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D map; uniform float uOpacity; uniform vec3 uColor; uniform float uTime;
      varying vec2 vUv; varying float vT; varying vec3 vW;
      void main(){
        if (vW.y < 0.0) discard;
        float a = texture2D(map, vUv).a;
        a *= uOpacity * (1.0 - vT * 0.55) * smoothstep(0.0, 0.35, vW.y);
        a *= 0.85 + 0.15 * sin(uTime * 0.7 + vUv.x * 9.0 + vT * 4.0);
        gl_FragColor = vec4(uColor, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const SL = 16;
  for (const w of WINDOWS) {
    const pos = [];
    const uv = [];
    const at = [];
    const x0 = w.cx - w.w / 2 + 0.05;
    const x1 = w.cx + w.w / 2 - 0.05;
    const tMax = w.y1 / -SUN_DIR.y;
    for (let k = 0; k < SL; k++) {
      const tt = (k / (SL - 1)) * tMax;
      const o = SUN_DIR.clone().multiplyScalar(tt);
      const c = [
        [x0, w.y0 + 0.04, 0, 0],
        [x1, w.y0 + 0.04, 1, 0],
        [x1, w.y1 - 0.04, 1, 1],
        [x0, w.y1 - 0.04, 0, 1],
      ];
      const idx = [0, 1, 2, 0, 2, 3];
      for (const i of idx) {
        pos.push(c[i][0] + o.x, c[i][1] + o.y, zB + o.z);
        uv.push(c[i][2], c[i][3]);
        at.push(k / (SL - 1));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(at, 1));
    const m = new THREE.Mesh(g, shaftMat);
    m.renderOrder = 5;
    m.frustumCulled = false;
    group.add(m);
  }

  // ほこり
  const NP = 260;
  const dpos = new Float32Array(NP * 3);
  const dseed = [];
  const R = T.rng(99);
  function spawn(i) {
    const w = WINDOWS[i % 2];
    const tMax = w.y1 / -SUN_DIR.y;
    const tt = R() * tMax * 0.85;
    const x = w.cx - w.w / 2 + R() * w.w;
    const y = w.y0 + R() * (w.y1 - w.y0);
    dpos[i * 3] = x + SUN_DIR.x * tt;
    dpos[i * 3 + 1] = Math.max(0.05, y + SUN_DIR.y * tt);
    dpos[i * 3 + 2] = zB + SUN_DIR.z * tt;
  }
  for (let i = 0; i < NP; i++) {
    spawn(i);
    dseed.push([R() * 10, R() * 10, R() * 10, 0.3 + R() * 0.7]);
  }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(
    dgeo,
    new THREE.PointsMaterial({
      map: T.softDotTexture(),
      size: 0.016,
      color: 0xfff1d0,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  dust.frustumCulled = false;
  dust.renderOrder = 6;
  group.add(dust);
  updaters.push((t, dt) => {
    for (let i = 0; i < NP; i++) {
      const s = dseed[i];
      dpos[i * 3] += (Math.sin(t * 0.21 * s[3] + s[0]) * 0.02 + 0.006) * dt;
      dpos[i * 3 + 1] += (Math.sin(t * 0.17 * s[3] + s[1]) * 0.018 - 0.004) * dt;
      dpos[i * 3 + 2] += Math.cos(t * 0.19 * s[3] + s[2]) * 0.02 * dt;
      if (dpos[i * 3 + 1] < 0.03 || Math.random() < 0.0008) spawn(i);
    }
    dgeo.attributes.position.needsUpdate = true;
    shaftMat.uniforms.uTime.value = t;
  });

  // 雲の通過・木漏れ日で光がゆっくり揺れる
  let sunBoost = 1;
  let sunBoostTarget = 1;
  updaters.push((t, dt) => {
    sunBoost += (sunBoostTarget - sunBoost) * Math.min(1, dt * 0.8);
    const n = 0.93 + Math.sin(t * 0.13) * 0.04 + Math.sin(t * 0.37 + 1.3) * 0.025 + Math.sin(t * 2.1) * 0.006;
    sun.intensity = 3.4 * n * sunBoost;
    shaftMat.uniforms.uOpacity.value = 0.028 * n * sunBoost;
  });

  return {
    group,
    sun,
    hemi,
    setSunBoost(v) {
      sunBoostTarget = v;
    },
    update(t, dt) {
      for (const u of updaters) u(t, dt);
    },
    backMat,
    railMat,
  };
}
