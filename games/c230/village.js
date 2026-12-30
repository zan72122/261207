'use strict';
const world = new T.Scene(),
  eye = new T.PerspectiveCamera(36, 1, 0.15, 130);
const isle = group(world),
  land = group(isle),
  orchards = group(isle),
  village = group(isle);
const warm = '#fff3d5',
  beam = '#935239',
  bark = '#854830',
  scarlet = '#e54121',
  gold = '#ffb328',
  navy = '#304a69';
const sunlight = new T.DirectionalLight(0xffebc8, 2.14);
sunlight.position.set(-8, 15, 6);
sunlight.castShadow = true;
Object.assign(sunlight.shadow.camera, { near: 2, far: 36, left: -10, right: 10, top: 9, bottom: -9 });
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.normalBias = 0.016;
sunlight.shadow.bias = -0.00035;
sunlight.shadow.radius = 2.5;
const skyLight = new T.HemisphereLight(0xfffaff, 0xe6aaca, 1.71);
const rim = new T.DirectionalLight(0xfff0b0, 0.96);
rim.position.set(3, 4, -9);
world.add(sunlight, skyLight, rim);
world.fog = new T.FogExp2(0xffeccf, 0.007);
const skyMat = new T.ShaderMaterial({
  depthWrite: false,
  depthTest: false,
  uniforms: { high: { value: new T.Color() }, low: { value: new T.Color() } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',
  fragmentShader: `varying vec2 vUv;uniform vec3 high,low;
  void main(){
    float h=smoothstep(.34,1.,vUv.y);
    vec3 c=mix(low,high,h);
    c+=vec3(.68,.39,.15)*pow(max(0.,1.-distance(vUv,vec2(.16,.74))),5.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,
});
const sky = new T.Mesh(plane, skyMat);
sky.frustumCulled = false;
sky.renderOrder = -999;
world.add(sky);
const fogbanks = [];
const mist = new T.MeshBasicMaterial({ vertexColors: true });
function cloud(x, y, z, s, near = false) {
  let g = group(world, x, y, z);
  for (let i = 0; i < 10; i++) {
    let u = rand() * 6 - 3,
      a = (1 - Math.abs(u) / 6) * (0.85 + rand() * 0.77);
    oval(
      g,
      i % 3 ? '#fffdf6' : '#fff8f4',
      u,
      (i < 5 ? 0 : 0.45) + a * 0.24,
      rand() * 2,
      a * 1.43,
      a * 0.91,
      a
    );
  }
  // These remote cloud banks only drift, so bake the soft skylight once.
  const puff = bake(g, mist, false);
  g.scale.setScalar(s);
  puff.receiveShadow = false;
  const { normal, color } = puff.geometry.attributes;
  for (let k = 0; k < normal.count; k++) {
    const h = clamp(0.54 + normal.getY(k) * 0.68 - normal.getX(k) * 0.21 + normal.getZ(k) * 0.22, 0, 1);
    color.setXYZ(k, 0.57 + 0.48 * h, 0.371 + 0.63 * h, 0.495 + 0.37 * h);
  }
  fogbanks.push([g, x, y, near]);
}
for (let i = -4; i <= 4; i++) cloud(i * 5, -6 + rand() * 1.6, -14 + rand() * 6, 0.9 + rand() * 0.8);
for (let i = 0; i < 12; i++)
  cloud(Math.sin((i * TAU) / 12) * 13, -4 + rand() * 0.9, Math.cos((i * TAU) / 12) * 9, 1.6, true);
for (let side of [-1, 1]) {
  cloud(11 * side, -0.9, -1.8, 1.25);
  cloud(9 * side, -1.8, 3.8, 1.34, true);
  cloud(6.9 * side, -1.9, 6.6, 0.9, true);
  cloud(4.4 * side, -2.3, 7, 0.82, true);
  cloud(12 * side, -1, -11, 0.64);
}
cloud(0, -2.68, 7.2, 1, true);
function rock(p, x, y, z, r, h, color) {
  const m = oval(p, color, x, y, z, r, h, r * 0.82, pebble);
  m.rotation.set(rand() * 0.55, rand() * 4, rand() * 0.55);
  return m;
}
function terrain() {
  // Continuous contoured turf, ochre subsoil and a tapering stone underside.
  const rows = [
    [0.001, -3.9, '#83525a'],
    [0.63, -3, '#945453'],
    [0.89, -1.46, '#a65b3c'],
    [0.97, -0.97, '#d68843'],
    [0.99, -0.53, '#edaa5f'],
    [1, -0.46, '#658d34'],
    [1.01, -0.24, '#80af36'],
    [1, -0.1, '#98c942'],
    [0.985, 0, '#add94b'],
    [0.89, 0, '#b5d94c'],
    [0, 0, '#c2e04f'],
  ];
  const N = 92,
    pos = [],
    colors = [],
    idx = [];
  rows.forEach(([r, y, c], row) => {
    for (let i = 0; i < N; i++) {
      const q = (TAU * i) / N,
        u = r * (1 + 0.018 * Math.cos(7 * q) + 0.014 * Math.sin(11 * q) + 0.021 * Math.sin(4 * q));
      pos.push(7.45 * u * Math.cos(q), y - (row < 7 ? rand() * 0.085 : 0), 5.24 * u * Math.sin(q));
      colors.push(...new T.Color(c).multiplyScalar(1 + 0.033 * Math.sin(q * 16)).toArray());
      const a = i + row * N,
        b = ((i + 1) % N) + row * N;
      if (row) idx.push(a - N, a, b, b, b - N, a - N);
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(isle, geo, painted, 0, 0, 0);
  for (let i = 0; i < 65; i++) {
    const a = (i * TAU) / 65,
      x = 6.77 * Math.cos(a),
      z = 4.65 * Math.sin(a);
    rock(
      land,
      x,
      -1.4 - rand() * 0.6,
      z,
      0.48 + rand() * 0.5,
      0.72 + rand() * 1.25,
      pick(['#a76151', '#b56e4f', '#985659', '#c78559'])
    );
    let l = rand() * 1.14;
    for (let j = 0; j < l * 5; j++)
      bead(
        land,
        pick(['#709c2d', '#a6cf32', '#548a42']),
        x * 1.105,
        -0.35 - j * 0.17,
        z * 1.12,
        0.16 - j * 0.013
      );
  }
}
terrain();
const water = '#39cdd2',
  riverX = (z) => 0.22 * Math.sin(z * 1.6) - 0.35 * Math.cos(z * 0.84);
function trail(p, c, pts, w, y) {
  let last;
  new T.CatmullRomCurve3(pts.map((a) => V(a[0], y, a[1]))).getPoints(34).forEach((u) => {
    if (last) {
      let v = u.clone().sub(last),
        center = u.clone().lerp(last, 0.5);
      box(p, c, center.x, y, center.z, w, 0.016, v.length() + 0.09).rotation.y = Math.atan2(v.x, v.z);
    }
    last = u;
  });
}
const pathColor = '#f7ce80';
trail(
  land,
  pathColor,
  [
    [-6, 0.3],
    [-4, 1.5],
    [-3, 1.64],
    [-1, 1.18],
    [2, 1.12],
    [3.9, -0.3],
    [5, -2],
  ],
  0.65,
  0.009
);
trail(
  land,
  pathColor,
  [
    [-2.8, -3],
    [-2.2, -1],
    [-2.75, 1.63],
    [-1.3, 3.65],
  ],
  0.58,
  0.009
);
trail(
  land,
  pathColor,
  [
    [2.2, -3.7],
    [1.44, -1.4],
    [1.9, 1.2],
    [1.51, 4.5],
  ],
  0.47,
  0.009
);
for (let i = 0; i < 48; i++) {
  let z = -4.85 + i * 0.21,
    x = riverX(Math.min(z, 4.54)),
    a = z > 4.3 ? 0 : Math.atan2(riverX(z + 0.21) - x, 0.21);
  for (const [w, c, y] of [
    [1.56, '#eed28a', 0.022],
    [1.3, '#80e6cc', 0.041],
    [1.14, water, 0.055],
  ])
    box(land, c, x, y, z, w, 0.025, 0.31).rotation.y = a;
  if (i % 2 === 0)
    box(land, '#b4ffff', x + rand() * 0.8 - 0.4, 0.073, z, 0.09 + rand() * 0.28, 0.01, 0.032).rotation.y = a;
  if (rand() < 0.44)
    rock(land, x + (rand() > 0.5 ? 1 : -1) * 0.68, 0.06, z, 0.095 + rand() * 0.12, 0.12, '#b5aba0');
}
const stream = group(isle, riverX(4.54), 0, 5.13);
for (let k = -5; k <= 5; k++) {
  const x = k * 0.109,
    z = 0.075 + rand() * 0.11;
  pipe(
    stream,
    k % 4 === 0 ? '#d1fff1' : k % 2 ? '#41c9e7' : '#7ae9e9',
    [
      [x, -0.02, -0.37],
      [x, 0.014, 0],
      [x, -0.23, z + 0.06],
      [x * 1.1, -1.52, z + 0.28],
      [x * 1.3, -3.8, z + 0.34],
    ],
    0.111,
    11
  );
}
bake(stream);
const spray = group(isle);
for (let i = 0; i < 24; i++)
  bead(
    spray,
    '#eaffff',
    riverX(4.54) + rand() * 1.3 - 0.65,
    -rand() * 3,
    5.3 + rand() * 0.29,
    0.022 + rand() * 0.024,
    0.11,
    0.04
  );
bake(spray, painted, false);
function bridge() {
  const base = group(land, riverX(1.2), 0.03, 1.2);
  for (let i = -8; i <= 8; i++) {
    const t = i / 8,
      h = 0.36 * (1 - t * t),
      x = t * 1.26;
    box(base, i % 2 ? '#b94420' : '#d34e24', x, h + 0.04, 0, 0.16, 0.1, 0.91).rotation.z = -0.5 * t;
    for (const s of [-1, 1]) {
      if (i % 4 === 0) {
        cyl(base, '#ab2216', x, h + 0.23, s * 0.44, 0.05, 0.52, 0.05, 10);
        bead(base, gold, x, h + 0.5, s * 0.44, 0.068);
      }
    }
  }
  for (const s of [-1, 1])
    for (const h of [0.25, 0.43]) {
      pipe(
        base,
        '#ee3017',
        [-1, -0.5, 0, 0.5, 1].map((t) => [1.26 * t, h + 0.36 * (1 - t * t), s * 0.44]),
        0.043
      );
    }
}
bridge();
function tree(x, z, r = 1, kind = 0) {
  const g = group(orchards, x, 0, z);
  cyl(g, bark, 0, 0.46, 0, 0.13, 1.02, 0.084, 9);
  if (kind === 1) {
    for (let i = 0; i < 3; i++)
      cyl(g, ['#267d5b', '#429651', '#7cb83d'][i], 0, 0.87 + 0.4 * i, 0, 0.58 - 0.089 * i, 1.28, 0.055, 12);
  } else {
    const palette =
      kind === 2
        ? ['#ff98a2', '#ffc4bc', '#ffb4b3', '#f67887']
        : ['#65aa27', '#91ca34', '#63b441', '#338f47'];
    for (let i = 0; i < 8; i++) {
      const a = 2.4 * i,
        rad = i === 7 ? 0 : 0.48;
      let y = i === 7 ? 1.97 : 1.16 + rand() * 0.45;
      oval(g, palette[i % 4], Math.sin(a) * rad, y, Math.cos(a) * rad, 0.49, 0.47, 0.49);
    }
    for (let j = 0; j < 14; j++) {
      let a = rand() * TAU;
      bead(
        g,
        kind === 2 ? '#ffe6e5' : kind === 3 ? '#ff632c' : '#b7df4f',
        0.882 * Math.sin(a),
        1.35 + rand() * 0.42,
        0.88 * Math.cos(a),
        kind === 3 ? 0.116 : 0.064
      );
    }
  }
  g.scale.setScalar(r);
}
for (let i = 0; i < 24; i++) {
  const a = PI + (i / 23) * PI;
  tree(Math.cos(a) * 6.68, Math.sin(a) * 4.39, 0.59 + rand() * 0.55, i % 5 === 0 ? 2 : 1);
}
for (const a of [
  [-5.67, 0.4, 1.16, 2],
  [-6.4, 1.1, 0.68, 0],
  [-4.8, 2.7, 0.71, 2],
  [-5.8, 2.12, 0.55, 1],
  [-1.2, -1.33, 0.89, 2],
  [-1.77, -3.43, 0.88, 0],
  [1.19, -2.65, 0.86, 0],
  [3.74, -2.4, 1.03, 2],
  [5.92, -0.3, 0.95, 3],
  [6.6, 0.72, 0.65, 1],
  [1.64, 3.91, 0.48, 0],
  [-2.95, 3.88, 0.49, 3],
])
  tree(...a);
for (let i = 0; i < 122; i++) {
  const a = rand() * TAU,
    R = rand() * 0.087 + 0.878,
    x = R * 7.48 * Math.cos(a),
    z = R * 5.29 * Math.sin(a);
  if (Math.abs(x - riverX(z)) < 0.92) continue;
  bead(
    orchards,
    pick(['#81b636', '#509438', '#6fa92e']),
    x,
    0.085,
    z,
    0.17 + rand() * 0.35,
    0.15 + rand() * 0.24,
    0.25
  );
}
function windowFrame(p, x, y, z, w) {
  box(p, beam, x, y, z, w, 0.44, 0.06);
  box(p, '#80b8c6', x, y, z + 0.035, w - 0.061, 0.37, 0.03);
  box(p, warm, x, y, z + 0.064, w, 0.034, 0.04);
  box(p, warm, x, y, z + 0.065, 0.032, 0.38, 0.03);
  box(p, beam, x, y - 0.23, z + 0.044, w + 0.12, 0.056, 0.13);
}
function roof(p, x, y, z, w, h, d, color, ridge) {
  const theta = Math.atan2(h, w * 0.5),
    len = Math.hypot(h, w * 0.5);
  for (let side of [-1, 1]) {
    const face = group(p, x + w * 0.25 * side, y + h * 0.5, z);
    face.rotation.z = -theta * side;
    box(face, color, 0, 0, 0, len + 0.1, 0.105, d);
    for (let i = 0; i <= 6; i++) box(face, color, (i / 6 - 0.5) * len, 0.056, 0, 0.045, 0.05, d + 0.024);
    for (let j of [-1, 1]) box(face, ridge, 0, 0, d * 0.5 * j, len + 0.15, 0.155, 0.095);
  }
  rod(
    p,
    ridge,
    [x, y + h + 0.045, z - d * 0.5 - 0.09],
    [x, y + h + 0.045, z + d * 0.5 + 0.09],
    0.099,
    0.099,
    10
  );
}
function house(x, z, s, a, color, ridge, chapel = false) {
  const g = group(village, x, 0.025, z);
  g.scale.setScalar(s);
  g.rotation.y = a;
  box(g, '#ffe6af', 0, 0.58, 0, 1.72, 1.15, 1.43);
  for (const t of [-1, 1]) {
    box(g, beam, t * 0.81, 0.59, 0.73, 0.085, 1.18, 0.067);
    windowFrame(g, 0.54 * t, 0.62, 0.727, 0.31);
    const f = group(g, 0.86 * t, 0, 0);
    f.rotation.y = (t * PI) / 2;
    for (let j of [-0.34, 0.34]) windowFrame(f, j, 0.62, 0, 0.33);
    box(g, '#bc6c40', 0, 0.113, t * 0.72, 1.75, 0.14, 0.075);
  }
  cut(
    g,
    warm,
    [
      [-0.86, 1.07],
      [0.86, 1.07],
      [0, 1.93],
    ],
    1.444
  ).position.z = -0.72;
  box(g, beam, 0, 1.144, 0.74, 1.78, 0.1, 0.06);
  box(g, chapel ? '#ac4326' : '#744037', 0, 0.374, 0.74, 0.45, 0.782, 0.075);
  disk(g, '#6a3935', 0, 0.775, 0.743, 0.226, 0.09, 18);
  bead(g, gold, 0.119, 0.38, 0.82, 0.048);
  box(g, '#fcefca', 0, 0.05, 0.88, 0.68, 0.099, 0.35);
  roof(g, 0, 0.99, 0, 2.1, 1.026, 1.85, color, ridge);
  if (chapel) {
    const t = group(g, 0, 1.77, 0.18);
    box(t, warm, 0, 0.323, 0, 0.72, 0.9, 0.72);
    for (let k = 0; k < 4; k++) {
      const side = group(t);
      side.rotation.y = PI * 0.5 * k;
      box(side, navy, 0, 0.475, 0.363, 0.38, 0.48, 0.036);
      disk(side, navy, 0, 0.694, 0.365, 0.19, 0.04);
      cyl(side, gold, 0, 0.48, 0.411, 0.154, 0.24, 0.091);
      bead(side, gold, 0, 0.35, 0.411, 0.077);
    }
    box(t, '#fff6e6', 0, 0.86, 0, 0.87, 0.124, 0.87);
    cyl(t, ridge, 0, 1.41, 0, 0.724, 1.1, 0.055, 4).rotation.y = PI / 4;
    bead(t, gold, 0, 1.996, 0, 0.11);
    rod(t, gold, [0, 2, 0], [0, 2.41, 0], 0.039);
    rod(t, gold, [-0.17, 2.25, 0], [0.17, 2.25, 0], 0.039);
    disk(g, '#7f4248', 0, 1.49, 0.738, 0.243, 0.066);
    disk(g, '#ffd551', 0, 1.49, 0.78, 0.181, 0.055);
    for (let j = 0; j < 6; j++)
      bead(g, '#ff7943', 0.128 * Math.cos((j * PI) / 3), 1.49 + 0.128 * Math.sin((j * PI) / 3), 0.812, 0.04);
  } else {
    box(g, '#aa4b35', 0.57, 1.62, -0.39, 0.29, 0.92, 0.308);
    box(g, '#ffe0ab', 0.57, 2.08, -0.39, 0.374, 0.135, 0.39);
    disk(g, beam, 0, 1.48, 0.735, 0.152, 0.05);
    disk(g, '#ffe676', 0, 1.48, 0.768, 0.105, 0.05);
  }
}
house(-3.75, -0.52, 1.14, 0.42, '#ef5129', '#af3024', true);
house(-5.17, -2.52, 0.72, 0.18, '#398d94', '#155f75');
house(-2.8, -2.9, 0.81, -0.32, '#f49b2e', '#c35325');
house(4.58, -1.12, 1, -0.47, '#d14a27', '#882e25');
house(5.16, 0.46, 0.74, -0.43, '#f68334', '#bb3924');
house(1.91, -3.35, 0.86, 0.25, '#da4224', '#952523');
const mill = group(village, 2.56, 0, -1.67);
mill.rotation.y = -0.21;
cyl(mill, '#ffebba', 0, 1.23, 0, 0.86, 2.43, 0.586);
cyl(mill, '#b84422', 0, 2.78, 0, 0.901, 1.1, 0.05);
bead(mill, gold, 0, 3.37, 0, 0.117);
for (let y of [0.21, 1.53, 2.27]) cyl(mill, beam, 0, y, 0, 0.916 - y * 0.112, 0.082);
box(mill, beam, 0, 0.41, 0.8, 0.46, 0.78, 0.13);
const rotor = group(isle, 2.4, 2.13, -0.827);
rotor.rotation.order = 'YXZ';
rotor.rotation.y = -0.21;
for (let i = 0; i < 4; i++) {
  let sail = group(rotor);
  sail.rotation.z = (PI / 2) * i;
  box(sail, beam, 0, 0.856, 0, 0.075, 1.739, 0.077);
  box(sail, '#fff9d8', 0.182, 1.048, 0, 0.293, 1.27, 0.047);
  for (let j = 0; j < 6; j++) box(sail, '#eea344', 0.182, 0.442 + j * 0.242, 0.033, 0.301, 0.043, 0.036);
}
disk(rotor, scarlet, 0, 0, 0.055, 0.206, 0.195, 16);
bead(rotor, gold, 0, 0, 0.17, 0.099);
bake(rotor);
function fence(p, x, z, n, dir) {
  const g = group(p, x, 0.02, z);
  g.rotation.y = dir;
  for (let i = 0; i <= n; i++) {
    box(g, '#fff3cd', i * 0.48, 0.242, 0, 0.108, 0.45, 0.097);
    cyl(g, '#ffdf9a', i * 0.48, 0.505, 0, 0.084, 0.102, 0, 4).rotation.y = PI / 4;
  }
  for (let y of [0.157, 0.34]) box(g, '#ffd391', n * 0.24, y, 0, 0.48 * n, 0.079, 0.073);
}
fence(village, -5.1, 1.8, 4, 0.24);
fence(village, -2.26, 0.66, 2, 0.17);
fence(village, 2.34, 0.97, 5, 0.24);
fence(village, 5.38, 0.87, 4, -1.92);
const field = group(isle, 3.64, 0.047, 2.268);
field.rotation.y = 0.255;
for (let i = -2; i <= 2; i++) {
  box(field, '#964931', i * 0.64, 0.01, 0, 0.663, 0.108, 2.28);
  box(field, '#bf6936', i * 0.64, 0.082, 0, 0.53, 0.111, 2.27);
}
bake(field);
const crops = group(field),
  flowers = group(isle);
function bloom(p, x, y, z, r, c) {
  bead(p, '#73a926', x, y + r, z, r * 0.23, r, r * 0.23);
  for (let j = 0; j < 5; j++) {
    const u = (j * TAU) / 5;
    bead(
      p,
      c,
      x + Math.cos(u) * r * 0.7,
      y + r * 2.1 + Math.sin(u) * r * 0.55,
      z + Math.sin(u) * r * 0.35,
      r * 0.54
    );
  }
  bead(p, '#ffbf12', x, y + r * 2.25, z + r * 0.4, r * 0.49);
}
for (let i = 0; i < 122; i++) {
  let x = rand() * 13 - 6.5,
    z = rand() * 8 - 3;
  if ((x / 7.25) ** 2 + (z / 5) ** 2 > 0.96 || Math.abs(x - riverX(z)) < 1 || (x > 1.5 && z > 0.6 && x < 5.6))
    continue;
  for (let j = 0; j < 3; j++) {
    bead(
      flowers,
      pick(['#fd5550', '#ffefcf', '#ffbe13', '#fffbee']),
      x + rand() * 0.4,
      0.13,
      z + rand() * 0.33,
      0.066
    );
  }
}
for (let j = 0; j < 11; j++)
  bloom(flowers, -4 + rand() * 1.6, 0, 2 + rand() * 1.28, 0.113, pick(['#ff6168', '#fefef6', '#f778a9']));
bake(land);
bake(village);
bake(orchards);
bake(flowers, painted, false);
function plant(level, water) {
  const dry = water < 2;
  flush(crops);
  for (let i = -2; i <= 2; i++)
    for (let j = -3; j <= 3; j++) {
      const x = i * 0.64,
        z = j * 0.319,
        h = 0.18 + level * 0.096 + 0.09 * Math.cos(j * 12 + i);
      for (let k = -1; k <= 1; k++) {
        const c = dry
          ? k
            ? '#b38329'
            : '#dcb72b'
          : level < 1
            ? '#e39327'
            : level < 4
              ? k
                ? '#73b429'
                : '#a5d939'
              : k
                ? '#ffbb20'
                : '#ffe224';
        const tip = dry
          ? [x + k * 0.173, 0.135 + h * 0.3, z + 0.101]
          : [x + k * 0.139, 0.13 + h * (k ? 0.77 : 1), z];
        rod(crops, c, [x, 0.12, z], tip, 0.047, 0.013, 6);
        bead(crops, c, ...tip, 0.075, dry ? 0.118 : 0.152, 0.059).rotation.z = dry ? 1.31 : -k * 0.42;
      }
    }
  bake(crops);
}

const residents = [];
function person(x, z, dress, hair, style = '') {
  const p = group(isle, x, 0.04, z);
  cyl(p, dress, 0, 0.27, 0, 0.205, 0.348, 0.133, 12);
  for (let s of [-1, 1]) {
    bead(p, '#6a3d2b', s * 0.088, 0.076, 0.052, 0.077, 0.088, 0.118);
    oval(p, dress, s * 0.174, 0.31, 0, 0.082, 0.134, 0.077).rotation.z = s * 0.45;
    bead(p, '#ffd2a1', s * 0.228, 0.22, 0.018, 0.066);
  }
  oval(p, hair, 0, 0.676, -0.052, 0.308, 0.289, 0.27);
  oval(p, '#ffcd9b', 0, 0.603, 0.055, 0.261, 0.249, 0.227);
  for (let s of [-1, 1]) {
    bead(p, '#38303c', s * 0.094, 0.607, 0.265, 0.029, 0.043, 0.027);
    bead(p, '#ff8173', s * 0.155, 0.55, 0.227, 0.06, 0.027, 0.029);
    oval(p, hair, s * 0.116, 0.793, 0.17, 0.143, 0.069, 0.089).rotation.z = s * -0.32;
  }
  if (style === 'hat') {
    cyl(p, '#e29432', 0, 0.878, 0, 0.387, 0.073, 0.35);
    cyl(p, '#ffca54', 0, 0.984, 0, 0.246, 0.177, 0.174);
    cyl(p, '#da4932', 0, 0.945, 0, 0.245, 0.059, 0.234);
  }
  if (style === 'bride') {
    oval(p, warm, 0, 0.795, -0.158, 0.348, 0.279, 0.245);
    for (let k = -2; k <= 2; k++)
      bead(p, k % 2 ? '#ffa9ab' : warm, 0.108 * k, 0.904 - 0.024 * k * k, 0.177, 0.084);
    cyl(p, warm, 0, 0.242, 0, 0.29, 0.269, 0.14);
    for (let k = 0; k < 4; k++) bead(p, k % 2 ? '#e45963' : '#f599ad', k * 0.055 - 0.08, 0.373, 0.201, 0.066);
  }
  if (style === 'bun') oval(p, hair, 0, 0.929, -0.089, 0.141);
  bake(p);
  residents.push({ p, x, z, phase: rand() * TAU });
  return p;
}
person(-3.59, 0.97, warm, '#76342a', 'bride');
person(-2.89, 0.89, navy, '#4e2920');
person(2.11, 1.55, '#318a9f', '#61362a', 'hat');
person(-1.54, 2.69, '#ed5838', '#4d3130', 'bun');
person(1.18, 2.91, '#eaa52b', '#563325');
person(-5.47, 1.54, '#a7507a', '#653831');
person(4.08, 0.251, '#9fc22c', '#6c3129', 'hat');
const look = { yaw: 0, pitch: 0.513, zoom: 0, focus: 0, tilt: 0 },
  viewState = { ...look };
function cameraFrame(dt) {
  const f = 1 - Math.exp(-8 * dt);
  for (let k in look) viewState[k] = lerp(viewState[k], look[k], f);
  const { pitch, yaw, focus, zoom, tilt } = viewState;
  let r = (24.35 - zoom * 9.8) * Math.max(1, 1.325 / eye.aspect);
  const target = V(focus, zoom * 0.87, 0);
  eye.position.set(
    r * Math.cos(pitch) * Math.sin(yaw),
    r * Math.sin(pitch),
    r * Math.cos(pitch) * Math.cos(yaw)
  );
  eye.position.add(target);
  eye.lookAt(target);
  eye.updateProjectionMatrix();
  eye.projectionMatrix.elements[9] = -0.292 + 0.292 * zoom + tilt;
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
}
function villageFrame(t, dt) {
  spray.position.y = (-t * 1.55) % 1;
  fogbanks.forEach(([g, x, y, near], i) => {
    g.position.x = x + Math.cos(t * 0.14 + i) * 0.42;
    g.position.y = y + Math.sin(i + t * 0.23) * 0.119 - (near ? viewState.zoom * 3 : 0);
  });
  residents.forEach(({ p, phase }, i) => {
    p.position.y = 0.052 + Math.sin(t * 3.7 + phase) * 0.022;
    p.rotation.y = 0.39 * Math.sin(phase + t * 0.97);
  });
  cameraFrame(dt);
}
skyMat.uniforms.high.value.set('#0da3e5');
skyMat.uniforms.low.value.set('#fff4d4');
// Soft ground contact around the buildings, orchard and individual villagers.
const aoMap = texture(1024, 768, (c, w, h) => {
  c.scale(w / 15, h / 11);
  c.translate(7.5, 5.5);
  const shadeSpot = (x, z, rx, rz) => {
    c.save();
    c.translate(x, z);
    c.scale(rx, rz);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#32111bd4');
    g.addColorStop(0.55, '#3a241755');
    g.addColorStop(1, '#5a401000');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  for (let i = 0; i < 90; i++) {
    const a = (i * TAU) / 90;
    if (Math.abs(Math.cos(a)) < 0.19) continue;
    shadeSpot(Math.cos(a) * 6.78, Math.sin(a) * 4.85, 0.64, 0.47);
  }
  for (let q of [
    [-3.76, -0.52, 1.92, 1.7],
    [-5.67, 0.43, 1.25, 1.1],
    [-2.4, -2.89, 1.53, 1.25],
    [-1.23, -1.23, 1.12, 0.94],
    [2.46, -1.58, 1.65, 1.22],
    [4.52, -0.95, 1.52, 1.24],
    [5.23, 0.5, 1.47, 1.22],
    [3.7, 2.29, 2.48, 1.91],
    [-4.87, 2.85, 0.89, 0.77],
    [-3, 3.9, 0.82, 0.63],
    [1.54, 3.96, 0.7, 0.68],
    [0, 1.18, 1.68, 0.84],
  ])
    shadeSpot(...q);
  for (let r of residents) shadeSpot(r.x, r.z, 0.54, 0.371);
});
const ao = mesh(
  isle,
  new T.PlaneGeometry(15, 11),
  new T.MeshBasicMaterial({ map: aoMap, transparent: true, opacity: 0.65, depthWrite: false }),
  0,
  0.091,
  0
);
ao.rotation.x = -PI / 2;
const miracles = group(isle),
  markers = group(isle),
  bursts = group(isle);
function flag(p, x, y, z, c, r = 0.16) {
  const g = group(p, x, y, z);
  rod(g, '#ac622c', [0, 0, 0], [0, r * 5.2, 0], r * 0.11);
  for (let j = 0; j < 3; j++) {
    const h = r * (4.65 - j * 1.37);
    oval(g, [c, '#2982ad', '#e3842a'][j], r * 1.39, h, 0, r * 1.43, r * 0.516, r * 0.41);
    cyl(g, [c, '#2982ad', '#e3842a'][j], r * 2.79, h, 0, r * 0.55, r * 0.9, r * 0.18, 6).rotation.z =
      0.5 * PI;
    bead(g, ivory, r * 0.49, h, r * 0.34, r * 0.25);
    bead(g, navy, r * 0.49, h, r * 0.52, r * 0.123);
  }
}
function boat(p, x, y, z, s) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  box(g, scarlet, 0, 0.17, 0, 1, 0.254, 0.46);
  for (let i of [-1, 1]) box(g, '#f59c29', i * 0.56, 0.211, 0, 0.289, 0.251, 0.46).rotation.z = i * 0.51;
  rod(g, bark, [0, 0.23, 0], [0, 1.36, 0], 0.04);
  cut(
    g,
    warm,
    [
      [0.056, 1.277],
      [0.606, 0.469],
      [0.056, 0.469],
    ],
    0.06
  );
  cut(
    g,
    '#f59a25',
    [
      [-0.09, 1.09],
      [-0.46, 0.46],
      [-0.09, 0.46],
    ],
    0.059
  );
}
function umbrella(p, x, y, z, s, c) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  g.rotation.z = 0.12;
  cyl(g, bark, 0, 0.53, 0, 0.039, 1.04);
  cyl(g, c, 0, 1.063, 0, 0.781, 0.451, 0.093, 12);
  bead(g, gold, 0, 1.37, 0, 0.074);
  for (let k = 0; k < 6; k++)
    rod(g, warm, [0, 1.31, 0], [0.77 * Math.sin((k * PI) / 3), 0.864, 0.77 * Math.cos((k * PI) / 3)], 0.02);
}
function lantern(p, x, y, z, s, c) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  oval(g, c, 0, 0, 0, 0.29, 0.39, 0.29);
  for (let j of [-1, 1]) cyl(g, bark, 0, j * 0.356, 0, 0.164, 0.106);
  for (let j = -2; j <= 2; j++)
    ring(g, gold, 0, j * 0.102, 0, 0.286 - 0.011 * j * j, 0.018, 12).rotation.x = PI * 0.5;
}
function addMiracle(id, round) {
  const addition = group(miracles);
  const [x, z] = [
    [-1.93, 3.48],
    [1.34, -0.11],
    [-3.46, 1.431],
    [-0.825, 2.96],
    [-4.46, 1.206],
    [0, 1.3],
  ][round];
  let mx = x,
    mz = z,
    h = 1.47;
  switch (id) {
    case 'bloom':
      for (let k = 0; k < 7; k++)
        bloom(
          addition,
          x + Math.cos(k * 2.41) * 0.56,
          0,
          z + Math.sin(k * 2.41) * 0.49,
          0.22 + 0.08 * Math.sin(k),
          '#ffbf0d'
        );
      break;
    case 'boots':
      oval(addition, '#34bfd8', x, 0.076, z, 0.751, 0.049, 0.515);
      umbrella(addition, x, 0.097, z, 0.87, '#f74a25');
      for (let j of [-1, 1]) {
        cyl(addition, gold, x + 0.23 * j, 0.28, z + 0.31, 0.123, 0.371);
        bead(addition, gold, x + 0.23 * j, 0.177, z + 0.41, 0.138, 0.1, 0.18);
      }
      break;
    case 'pond':
      oval(addition, '#40cce8', x, 0.085, z, 0.64, 0.066, 0.79);
      for (let n of [-1, 1]) {
        oval(addition, gold, x, 0.24, z + 0.246 * n, 0.273, 0.146, 0.178);
        bead(addition, gold, x - 0.167, 0.451, z + 0.246 * n, 0.146);
        bead(addition, navy, x - 0.203, 0.483, z + 0.246 * n + 0.124, 0.032);
        bead(addition, scarlet, x - 0.314, 0.413, z + 0.246 * n, 0.113, 0.049, 0.092);
      }
      break;
    case 'starfall':
      for (let j = 0; j < 3; j++) {
        let yy = 1.54 - j * 0.386;
        star(addition, '#ffbf17', x + 0.29 * j, yy, z, 0.292 - j * 0.036);
        rod(
          addition,
          '#fff294',
          [x + 0.29 * j + 0.157, yy + 0.13, z],
          [x + 0.29 * j + 1, yy + 1.17, z],
          0.06,
          0.016
        );
      }
      h = 2.38;
      break;
    case 'pin':
    case 'wheel':
      if (id === 'wheel') {
        mx = -1.23;
        mz = 0.036;
      }
      cyl(addition, bark, mx, 0.731, mz, 0.07, 1.451);
      for (let j = 0; j < 6; j++) {
        const a = group(addition, mx, 1.15, mz + 0.106);
        a.rotation.z = (PI * j) / 3;
        cut(
          a,
          id === 'wheel' ? bark : j % 2 ? '#ea3c24' : '#39c5ca',
          [
            [-0.06, 0],
            [0.06, 0],
            [0.24, 0.612],
            [-0.14, 0.65],
          ],
          0.05
        );
      }
      if (id === 'wheel') ring(addition, '#df873d', mx, 1.15, mz + 0.186, 0.621, 0.074);
      bead(addition, gold, mx, 1.15, mz + 0.22, 0.134);
      h = 2.26;
      break;
    case 'carp':
      flag(addition, x, 0, z, scarlet, 0.424);
      h = 2.65;
      break;
    case 'laundry':
      for (let k of [-1, 1]) cyl(addition, bark, x + 0.72 * k, 0.677, z, 0.042, 1.357);
      rod(addition, beam, [x - 0.72, 1.26, z], [x + 0.72, 1.26, z], 0.031);
      for (let j of [-1, 1]) {
        box(addition, j === 1 ? '#ffe898' : warm, x + j * 0.29, 0.927, z, 0.485, 0.64, 0.053);
        box(addition, scarlet, x + j * 0.29, 1.246, z, 0.08, 0.124, 0.08);
      }
      h = 1.79;
      break;
    case 'vows':
      pipe(
        addition,
        warm,
        [
          [-4.28, 0.1, 1.21],
          [-4.28, 1.21, 1.21],
          [-3.37, 1.82, 1.21],
          [-2.52, 1.39, 1.21],
          [-2.45, 0.1, 1.21],
        ],
        0.057
      );
      for (let k = 0; k <= 14; k++) {
        const a = (k * PI) / 14;
        bead(
          addition,
          k % 2 ? '#ff6d87' : warm,
          -3.39 + 0.91 * Math.cos(a),
          1.04 + 0.78 * Math.sin(a),
          1.236,
          0.139
        );
      }
      for (let k of [-1, 1]) ring(addition, gold, -3.37 + k * 0.13, 1.66, 1.4, 0.2, 0.051);
      h = 2.21;
      break;
    case 'reap':
    case 'grain':
      mx = id === 'grain' ? 3.97 : 2.83;
      mz = id === 'grain' ? 3.64 : 0.912;
      for (let j = -1; j <= 1; j++) {
        const xx = mx + 0.46 * j;
        cyl(addition, '#e8a027', xx, 0.23, mz, 0.24, 0.443, 0.208);
        for (let k = -2; k <= 2; k++) {
          const a = k * 0.38;
          rod(
            addition,
            '#ffdd38',
            [xx, 0.33, mz],
            [xx + 0.32 * Math.sin(a), 0.56 + 0.23 * Math.cos(a), mz],
            0.046,
            0.083
          );
        }
        ring(addition, '#884628', xx, 0.341, mz, 0.227, 0.036, 14).rotation.x = PI / 2;
      }
      break;
    case 'mill':
      mx = 2.57;
      mz = -1;
      h = 3.87;
      for (let i = 0; i < 5; i++) oval(addition, '#ffda77', 2.52 + i * 0.32, 0.28, -0.47, 0.19, 0.324, 0.167);
      break;
    case 'well':
      cyl(addition, '#be6544', x, 0.263, z, 0.471, 0.526);
      cyl(addition, '#55dfec', x, 0.543, z, 0.428, 0.042);
      for (let k of [-1, 1]) cyl(addition, beam, x + k * 0.412, 0.792, z, 0.047, 0.69);
      roof(addition, x, 1.09, z, 1.18, 0.421, 0.811, scarlet, beam);
      h = 1.96;
      break;
    case 'market':
      box(addition, beam, x, 0.384, z, 1.04, 0.72, 0.526);
      for (let k of [-1, 1]) cyl(addition, beam, x + k * 0.46, 1.03, z, 0.041, 0.81);
      for (let j = -2; j <= 2; j++) {
        box(addition, j % 2 ? warm : scarlet, x + j * 0.24, 1.39, z, 0.25, 0.144, 0.848).rotation.x = 0.18;
        bead(addition, j % 2 ? gold : '#67b43f', x + j * 0.177, 0.821, z, 0.119);
      }
      h = 1.96;
      break;
    case 'regatta':
    case 'ferry':
      mx = riverX(id === 'ferry' ? -2.13 : 3.77);
      mz = id === 'ferry' ? -2.13 : 3.77;
      boat(addition, mx, 0.063, mz, 0.77);
      if (id === 'ferry') boat(addition, riverX(-3.36), 0.063, -3.36, 0.56);
      break;
    case 'tree':
      mx = 0.09;
      mz = -2.13;
      h = 4.74;
      cyl(addition, bark, mx, 1.61, mz, 0.361, 3.21, 0.251);
      for (let i = 0; i < 19; i++) {
        const a = i * 2.399,
          r = 1.58 - i * 0.077;
        oval(
          addition,
          i % 2 ? '#ff7395' : '#ffb6bb',
          Math.cos(a) * r,
          1.996 + 0.102 * i,
          mz + Math.sin(a) * r,
          0.866,
          0.725,
          0.824
        );
      }
      break;
    case 'terraces':
      for (let k = 0; k < 3; k++) {
        cyl(addition, '#77ab32', 0, 0.6 + k * 0.645, -3.49, 2.67 - 0.5 * k, 0.71, 2.66 - 0.5 * k, 38);
        cyl(addition, '#ffce3b', 0, 1 + k * 0.645, -3.49, 2.66 - 0.5 * k, 0.14);
        for (let i = 0; i < 22; i++) {
          const a = (i * TAU) / 22,
            r = 2.31 - k * 0.5;
          bead(
            addition,
            '#ffec61',
            Math.cos(a) * r,
            1.138 + k * 0.645,
            -3.49 + Math.sin(a) * r,
            0.111,
            0.246,
            0.117
          );
        }
      }
      mz = -3.51;
      h = 3.07;
      break;
    default:
      for (let k = -3; k <= 3; k++) {
        const xx = x + k * 0.66;
        const zz = z + Math.cos(k) * 0.25,
          yy = 1.872 + 0.096 * k * k;
        lantern(addition, xx, yy, zz, 0.738, k % 2 ? scarlet : gold);
        if (k > -3)
          rod(
            addition,
            bark,
            [xx - 0.66, 1.872 + 0.096 * (k - 1) ** 2 + 0.283, z + Math.cos(k - 1) * 0.25],
            [xx, yy + 0.283, zz],
            0.023
          );
      }
      h = 2.63;
      if (id === 'fireworks')
        for (let j = 0; j < 3; j++) {
          const fire = group(bursts, [-5.39, -0.25, 4.56][j], 3.48, -0.94);
          for (let k = 0; k < 18; k++) {
            const a = (k * PI) / 9,
              r = 1.18 + 0.126 * (k % 2);
            const c = ['#ffce32', '#ff688a', '#72f2ee'][j];
            rod(
              fire,
              c,
              [Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, 0.22],
              [Math.cos(a) * r, Math.sin(a) * r, 0.11],
              0.018,
              0.037
            );
            bead(fire, '#fff798', Math.cos(a) * r * 1.14, Math.sin(a) * r * 1.14, 0.23, 0.048);
            bead(fire, c, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, 0.4, 0.066);
          }
          star(fire, '#fffbd2', 0, 0, 0.24, 0.169, 4);
          bake(fire, glow, false);
        }
  }
  bake(addition, ['lantern', 'parade', 'fireworks', 'starfall'].includes(id) ? glow : painted);
  addition.name = id;
  const sign = group(markers, mx, h, mz);
  sign.userData = { y: h };
  star(sign, '#f9970e', 0, 0, 0, 0.274);
  star(sign, '#fff567', 0, 0.028, 0.06, 0.208);
  bake(sign, glow, false);
}
const rain = group(world),
  sparkles = group(world);
const skyColors = {
  fair: ['#0ca3e8', '#fff5d7', 0xffebc8, 2.14, 1.76],
  sun: ['#3eafe4', '#ffe69c', 0xffdc8b, 2.46, 1.87],
  rain: ['#4663a5', '#acdfea', 0xcaddff, 1.06, 1.56],
  wind: ['#0bbdc9', '#fff6bd', 0xffffcc, 2.01, 1.77],
  moon: ['#18235b', '#82679c', 0xb5befe, 0.97, 1.22],
  cloud: ['#647187', '#cad5cd', 0xffebde, 0.84, 1.5],
};
const drizzle = new T.MeshBasicMaterial({
  color: 0xbdfaff,
  transparent: true,
  opacity: 0.79,
  depthWrite: false,
  vertexColors: true,
});
for (let i = 0; i < 270; i++) {
  const x = rand() * 19 - 9.5,
    y = rand() * 9,
    z = rand() * 9 - 3;
  rod(rain, '#ecfdff', [x, y, z], [x - 0.063, y - 0.27, z], 0.013, 0.018, 4);
}
bake(rain, drizzle, false);
for (let i = 0; i < 39; i++) {
  const side = i % 2 ? -1 : 1;
  star(
    sparkles,
    i % 3 ? '#fff5b7' : '#fff',
    side * (5.63 + rand() * 5),
    0.3 + rand() * 4,
    rand() * 8 - 4,
    rand() * 0.1 + 0.046,
    4,
    0.27
  );
}
bake(sparkles, new T.MeshBasicMaterial({ vertexColors: true }), false);
const windRibbons = group(world);
for (let i = 0; i < 8; i++) {
  const x = rand() * 17 - 10,
    y = 1.71 + rand() * 2.39,
    z = rand() * 6 - 2;
  pipe(
    windRibbons,
    ivory,
    [
      [x, y, z],
      [x + 1, y + 0.15, z],
      [x + 1.5, y - 0.11, z],
      [x + 1.85, y + 0.19, z],
      [x + 1.5, y + 0.21, z],
    ],
    0.032,
    15,
    5
  );
}
bake(windRibbons, painted, false);
const rotorSpeed = { fair: 0.42, rain: 0.59, wind: 2.68, moon: 0.19, cloud: 0.09, sun: 0.37 };
const glow = new T.MeshBasicMaterial({ vertexColors: true });
const weatherIcon = group(world);
function weatherChange(s) {
  const k = s.weather,
    [high, low, color, power, ambient] = skyColors[k];
  skyMat.uniforms.high.value.set(high);
  skyMat.uniforms.low.value.set(low);
  sunlight.color.set(color);
  sunlight.intensity = power;
  mist.color.set({ moon: '#957794', rain: '#becbe7', cloud: '#bebeca' }[k] || '#ffffff');
  skyLight.intensity = ambient;
  skyLight.color.set(k === 'rain' ? '#c3e3ff' : k === 'moon' ? '#c298df' : '#fffaff');
  rim.intensity = k === 'moon' ? 0.33 : k === 'cloud' ? 0.49 : 0.94;
  rain.visible = k === 'rain';
  windRibbons.visible = k === 'wind';
  sparkles.visible = !rain.visible && k !== 'cloud';
  flush(weatherIcon);
  if (k === 'sun') {
    oval(weatherIcon, '#ffdf3b', 0, 0, 0, 0.68);
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      rod(
        weatherIcon,
        '#ffba18',
        [0.812 * Math.cos(a), 0.812 * Math.sin(a), 0],
        [1.126 * Math.cos(a), 1.126 * Math.sin(a), 0],
        0.058,
        0.071
      );
    }
    for (let i of [-1, 1]) bead(weatherIcon, ink, i * 0.213, 0.053, 0.64, 0.048, 0.074, 0.045);
    pipe(
      weatherIcon,
      ink,
      [
        [-0.11, -0.033, 0.692],
        [0, -0.126, 0.696],
        [0.11, -0.033, 0.692],
      ],
      0.024
    );
  } else if (k === 'moon') {
    const arc = [];
    for (let i = 0; i <= 24; i++) {
      let q = 0.42 * PI + (1.32 * PI * i) / 24;
      arc.push([0.85 * Math.cos(q), 0.85 * Math.sin(q)]);
    }
    for (let i = 0; i <= 18; i++) {
      let q = 1.54 * PI - (0.83 * PI * i) / 18;
      arc.push([0.48 + 0.83 * Math.cos(q), 0.18 + 0.83 * Math.sin(q)]);
    }
    cut(weatherIcon, '#fff5a6', arc, 0.13);
    star(weatherIcon, '#ffe779', 0.618, 0.49, 0, 0.251);
  } else if (k === 'rain' || k === 'cloud') {
    for (let j = -1; j <= 1; j++)
      oval(weatherIcon, k === 'rain' ? '#6688bf' : '#9297af', j * 0.62, 0.52 - Math.abs(j) * 0.25, 0, 0.61);
    for (let j of [-1, 1]) bead(weatherIcon, navy, j * 0.24, 0.46, 0.624, 0.051, 0.084, 0.052);
    pipe(
      weatherIcon,
      navy,
      [
        [-0.11, 0.148, 0.578],
        [0, 0.226, 0.596],
        [0.11, 0.148, 0.578],
      ],
      0.029
    );
    if (k === 'rain')
      for (let j = -1; j <= 1; j++)
        oval(weatherIcon, '#51baf2', j * 0.528, -0.72, 0, 0.137, 0.271, 0.137).rotation.z = -0.28;
  }
  bake(weatherIcon, k === 'sun' || k === 'moon' ? glow : painted, false);
  plant(s.crop, s.water);
  renderer.shadowMap.needsUpdate = true;
}
function answer(w, i, yes, round) {
  if (yes) addMiracle(w.id, round);
  const inhabitants = {
    bloom: [3],
    boots: [4],
    vows: [0, 1],
    grain: [2, 6],
    pond: [4],
    pin: [3],
    carp: [4],
    laundry: [5],
    mill: [6],
    market: [2],
    well: [3],
    regatta: [4],
  };
  const affected = inhabitants[w.id] || (i ? [2, 4, 6] : [0, 1, 3, 5]);
  for (let j of affected) residents[j].mood = yes ? 1 : -1;
}
function animateLife(s, t, dt) {
  rotor.rotation.z -= dt * rotorSpeed[s.weather];
  rain.position.y = -((t * 4.4) % 2.88);
  rain.position.x = rain.position.y * 0.23;
  windRibbons.position.x = Math.sin(t * 1.57) * 3;
  sparkles.position.y = Math.sin(t) * 0.226;
  weatherIcon.position.set(Math.min(6.35, eye.aspect * 4.49), 3.39, -1.06);
  weatherIcon.quaternion.copy(eye.quaternion);
  weatherIcon.rotation.z += Math.sin(t * 1.9) * 0.068;
  bursts.children.forEach((g, i) => {
    const age = (t * 0.48 + i * 0.333) % 1;
    g.scale.setScalar(0.42 + 0.62 * (1 - (1 - age) ** 3));
    g.rotation.z = age * 0.18;
    g.position.y = 3.49 + 0.36 * Math.sin(PI * age);
    g.children[0].scale.y = 1 - 0.23 * age;
  });
  markers.children.forEach((m, i) => {
    m.position.y = m.userData.y + Math.sin(t * 2.51 + i) * 0.084;
    m.quaternion.copy(eye.quaternion);
    m.rotation.y += Math.sin(t * 2.41 + i) * 0.36;
  });
  for (const { p, mood, phase } of residents) {
    p.rotation.x = mood === -1 ? 0.48 : 0;
    if (mood === -1) p.rotation.y += 1.32;
    if (mood === 1) p.position.y += Math.abs(Math.sin(t * 3.8 + phase)) * 0.284;
  }
}
