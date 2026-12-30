// 比較用の共通シーン。モデル・照明・カメラは素材の出どころに関係なく完全に同じものを使う。
import * as THREE from 'three';

// ---- 共通モデル：面取りした台座 + 球 + 筒 + 波打つ薄板。UV はすべて「1 = 1m」。

/** 角を丸めた箱。面ごとの平面投影を、丸みに沿った長さで割り付ける。 */
function roundedBox(w, h, d, r, seg = 10) {
  const g = new THREE.BufferGeometry();
  const pos = [], nor = [], uv = [], idx = [];
  const faces = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1], w, h, d], [[-1, 0, 0], [0, 1, 0], [0, 0, -1], w, h, d],
    [[0, 0, -1], [0, 1, 0], [1, 0, 0], d, h, w], [[0, 0, 1], [0, 1, 0], [-1, 0, 0], d, h, w],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0], w, d, h, (h + d) / 2 - r * (2 - Math.PI / 2)], [[1, 0, 0], [0, 0, 1], [0, -1, 0], w, d, h],
  ];
  const line = (L) => { // 角の丸みは細かく、平らな所は粗く刻む
    const a = [];
    for (let i = 0; i <= seg; i += 1) a.push([-L / 2 + r, -(1 - i / seg) * Math.PI / 4]);
    for (let i = 0; i <= seg; i += 1) a.push([L / 2 - r, (i / seg) * Math.PI / 4]);
    return a;
  };
  for (const [U, V, N, a, b, c, shift = 0] of faces) { // shift：天面の模様を前面から続ける
    const base = pos.length / 3;
    const lu = line(a), lv = line(b);
    for (const [cv, av] of lv) for (const [cu, au] of lu) {
      const n = new THREE.Vector3(Math.tan(au), Math.tan(av), 1).normalize();
      const p = [cu + n.x * r, cv + n.y * r, c / 2 - r + n.z * r];
      for (let k = 0; k < 3; k += 1) { pos.push(U[k] * p[0] + V[k] * p[1] + N[k] * p[2]); nor.push(U[k] * n.x + V[k] * n.y + N[k] * n.z); }
      uv.push(cu + au * r, cv + av * r + shift);
    }
    const nu = lu.length, nv = lv.length;
    for (let j = 0; j < nv - 1; j += 1) for (let i = 0; i < nu - 1; i += 1) { const q = base + j * nu + i; idx.push(q, q + 1, q + nu, q + 1, q + nu + 1, q + nu); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** (s,t) -> 位置 の曲面。uvAt は m 単位。法線は数値微分。 */
function surface(fn, uvAt, nu, nv, flip = 1) {
  const pos = [], nor = [], uv = [], idx = [];
  const e = 1e-4;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) {
    const s = i / nu, t = j / nv;
    const p = fn(s, t, new THREE.Vector3());
    pos.push(p.x, p.y, p.z);
    fn(s + e, t, a).sub(fn(s - e, t, b)); fn(s, t + e, c).sub(fn(s, t - e, d));
    a.cross(c).normalize().multiplyScalar(flip);
    nor.push(a.x, a.y, a.z);
    uv.push(...uvAt(s, t));
  }
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const q = j * (nu + 1) + i; if (flip > 0) idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); else idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** 正面（+z 側）に極を置いた球。継ぎ目は真裏に来る。 */
function ball(R) {
  return surface((s, t, o) => {
    const th = t * Math.PI * 0.999 + 0.0005, ph = -s * Math.PI * 2;
    return o.set(Math.sin(th) * Math.cos(ph) * R, Math.sin(th) * Math.sin(ph) * R, Math.cos(th) * R);
  }, (s, t) => { const th = t * Math.PI * R, ph = -s * Math.PI * 2; return [th * Math.cos(ph), th * Math.sin(ph)]; }, 160, 96);
}

/** 上の縁が内側へ丸く入る筒。木目・研磨目は縦に流れる。天面は平面投影（capUV）。 */
function drum(R, H, r) {
  const prof = [];
  const add = (x, y) => { const q = prof[prof.length - 1]; prof.push([x, y, q ? q[2] + Math.hypot(x - q[0], y - q[1]) : 0]); };
  add(R - 0.004, 0); add(R, 0.004);
  for (let i = 1; i <= 8; i += 1) add(R, 0.004 + (H - r - 0.004) * i / 8);
  for (let i = 1; i <= 16; i += 1) { const a = (i / 16) * Math.PI / 2; add(R - r + Math.cos(a) * r, H - r + Math.sin(a) * r); }
  const at = (t) => { const f = Math.min(prof.length - 1.0001, Math.max(0, t * (prof.length - 1))); const i = Math.floor(f), k = f - i; return prof[i].map((v, n) => v + (prof[i + 1][n] - v) * k); };
  const turn = Math.round(2 * Math.PI * R * 10) / 10; // 継ぎ目が目立たない長さに丸める
  return surface((s, t, o) => { const [x, y] = at(t); const a = s * Math.PI * 2; return o.set(Math.sin(a) * x, y, Math.cos(a) * x); }, (s, t) => [at(t)[2] + 0.13, s * turn + 0.31], 160, prof.length - 1);
}
function disc(R) {
  const g = new THREE.CircleGeometry(R, 96);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) + 0.41, p.getY(i) + 0.23);
  return g.rotateX(-Math.PI / 2);
}

/** 波打つ薄板。布なら垂れ、板金なら曲げ板に見える。 */
function sheet(w, l) {
  return surface((s, t, o) => {
    const x = (s - 0.5) * w;
    const f = 0.35 + 0.65 * (1 - t);
    const z = f * (0.020 * Math.sin(s * 11.5 + 0.6 + t * 0.7) + 0.009 * Math.sin(s * 23 + 2 + t * 1.6));
    const a = t * l;
    const R = 0.06; // 上端から R の円弧で台の上へ流れる
    let y, zz;
    const L1 = l * 0.62;
    if (a < L1) { y = L1 - a + R; zz = 0; } else { const q = (a - L1) / R; if (q < Math.PI / 2) { y = R - Math.sin(q) * R; zz = R - Math.cos(q) * R; } else { y = 0; zz = R + a - L1 - R * Math.PI / 2; } }
    const q = Math.min(1, y / 0.16), up = q * q * (3 - 2 * q); // 台に近づくほど波がほどける
    return o.set(x, y + (1 - up) * (0.012 + z * 0.45), zz + z * up);
  }, (s, t) => [s * w * 1.05, (1 - t) * l], 200, 160, -1);
}

export function buildModel() {
  const root = new THREE.Group();
  const add = (g, x, y, z, ry = 0) => { const m = new THREE.Mesh(g); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  add(roundedBox(0.62, 0.07, 0.42, 0.012), 0, 0.035, 0);
  add(ball(0.085), -0.17, 0.07 + 0.085, 0.07, 0.12);
  add(drum(0.062, 0.15, 0.014), 0.02, 0.07, 0.035, 2.2);
  add(disc(0.048), 0.02, 0.22, 0.035, 0.5);
  add(sheet(0.25, 0.42), 0.165, 0.071, -0.10, -0.32);
  return root;
}

// ---- 照明：四角い面光源を並べた撮影ブースを環境として焼き、影つきの主光を 1 灯足す
function buildStudio(renderer) {
  const s = new THREE.Scene();
  const wall = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; void main(){ float t=normalize(d).y; vec3 up=mix(vec3(.30,.30,.31),vec3(.05,.055,.065),smoothstep(0.,.55,t)); vec3 dn=mix(vec3(.34,.33,.32),vec3(.20,.19,.18),smoothstep(0.,-.6,t)); gl_FragColor=vec4(t>0.?up:dn,1.); }',
  }));
  s.add(wall);
  const panel = (w, h, power, x, y, z, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(4.2, 2.6, 9, -5.5, 4.6, 3.2, 0xfff3e2); // 左上の大きな主光
  panel(1.3, 6, 6, 7, 2.2, 1.5, 0xdfeaff); // 右の縦長
  panel(6, 0.7, 3.2, 1, 3.4, -7); // 奥の細い帯
  panel(0.5, 3.4, 3, -3.2, 0.9, 7, 0xeef3ff); // 正面寄りの細い縦：金属の側面に映る
  const dark = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5, 0.1), new THREE.MeshBasicMaterial({ color: 0x050505 })); // 黒い板：金属に締まりを出す
  dark.position.set(3.4, 1, 6.5); dark.lookAt(0, 0, 0); s.add(dark);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.01).texture;
  pm.dispose();
  return env;
}

export function createStage(canvas, w, h, dpr = 1) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8d8f92);
  scene.environment = buildStudio(renderer);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x84898f, roughness: 0.95, envMapIntensity: 0.9 }));
  floor.receiveShadow = true;
  scene.add(floor);
  scene.fog = new THREE.Fog(0x8d8f92, 1.5, 5.5);
  const key = new THREE.DirectionalLight(0xfff1de, 2.2);
  key.position.set(-1.0, 1.35, 0.85);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -0.55, right: 0.55, top: 0.55, bottom: -0.55, near: 0.5, far: 3.2 });
  key.shadow.bias = -0.0002; key.shadow.normalBias = 0.0015; key.shadow.radius = 5;
  scene.add(key);
  const model = buildModel();
  scene.add(model);
  const camera = new THREE.PerspectiveCamera(26, w / h, 0.01, 20);
  const stage = {
    THREE, renderer, scene, camera, model,
    setMaterial(m) { model.traverse((o) => { if (o.isMesh) o.material = m; }); },
    view(name) { const v = VIEWS[name]; camera.fov = v.fov; camera.position.set(...v.eye); camera.lookAt(...v.at); camera.updateProjectionMatrix(); },
    render() { renderer.render(scene, camera); },
  };
  return stage;
}

// 全景 1、近接 2。どの素材でも同じ位置から撮る。
export const VIEWS = {
  whole: { fov: 24, eye: [-0.10, 0.46, 1.22], at: [0.0, 0.135, 0.0] },
  close: { fov: 22, eye: [-0.215, 0.30, 0.52], at: [-0.13, 0.115, 0.09] },
  macro: { fov: 14, eye: [-0.10, 0.235, 0.46], at: [-0.085, 0.066, 0.172] },
};
