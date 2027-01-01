const rig = group(scene),
  lift = group(rig),
  town = group(scene),
  grounds = group(town);
const skyTex = texture(256, (ctx, n) => {
  const grad = ctx.createLinearGradient(0, 0, 0, n);
  grad.addColorStop(0, '#43bcf7');
  grad.addColorStop(0.52, '#a3eafc');
  grad.addColorStop(0.86, '#fcffdc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, n, n);
});
scene.background = skyTex;
scene.fog = new T.Fog(0xc2eeff, 19.4, 40);
const daylight = new T.HemisphereLight(0xfffafa, 0xf6c5be, 1.51);
const key = new T.DirectionalLight(0xfff0dd, 2.16);
const fill = new T.DirectionalLight(0xe7f6ff, 0.89);
const rim = new T.DirectionalLight(0xffe2ad, 1.33);
key.position.set(-6, 11, 8);
key.target.position.set(0, 2, 0);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
key.shadow.normalBias = 0.029;
key.shadow.bias = -0.00032;
key.shadow.radius = 2;
fill.position.set(4, 4, 7);
rim.position.set(2, 6, -6);
rig.add(daylight, key, key.target, fill, rim);
const car = group(lift);
const ox = 0xa91926,
  coral = 0xee3224,
  scarlet = 0xff4a2e,
  amber = 0xdf7117,
  teal = 0x147c85,
  dark = 0x11475a;
function rivet(p, x, y, z, r = 0.087) {
  ball(p, gold, x, y, z, r, r, 0.057, 2);
}
function bar(p, c, x, y, z, w, r) {
  cyl(p, c, x, y, z, r, w, r, 2).rotation.z = PI / 2;
}
// Turquoise enamel interior, brass safety rails and a quilted lower panel.
box(car, 0x096478, 0, 3.02, -2.29, 6.01, 5.44, 0.38, 0.15);
for (let j = -8; j <= 8; j++) {
  box(car, j % 2 ? 0x168b95 : 0x13939d, j * 0.347, 3.843, -2.088, 0.349, 3.955, 0.053);
  if (j % 2 === 0)
    for (let y of [2.64, 3.92, 5.2])
      box(car, 0x67c7ba, j * 0.347, y + (j % 4 ? 0.32 : 0), -2.039, 0.098, 0.098, 0.037, 0.01).rotation.z =
        PI / 4;
}
box(car, dark, 0, 1.257, -2.051, 5.89, 1.614, 0.12);
for (let j = -6; j <= 6; j++) box(car, teal, j * 0.427, 1.218, -1.968, 0.394, 1.127, 0.103, 0.047);
for (let y of [0.683, 1.945, 2.09]) bar(car, gold, 0, y, -1.886, 5.6, 0.056);
bar(car, gold, 0, 1.912, -1.658, 5.4, 0.085);
for (let k of [-1, 1]) {
  box(car, dark, k * 2.81, 3.1, -0.593, 0.347, 5.383, 3.46, 0.107);
  box(car, 0x116e79, k * 2.641, 3.85, -0.66, 0.09, 3.72, 2.92, 0.046);
  for (let j = -3; j <= 1; j++) box(car, 0x248496, k * 2.551, 3.925, j * 0.509, 0.058, 3.703, 0.236);
  for (let y of [0.683, 1.912, 2.09])
    cyl(car, gold, k * 2.424, y, -0.452, 0.069, 2.56, 0.069, 2).rotation.x = PI / 2;
  for (let y of [1.912, 2.094]) ball(car, gold, k * 2.42, y, 0.819, 0.103, 0.106, 0.103, 2);
  box(car, amber, k * 2.561, 3.063, -1.982, 0.125, 5.12, 0.152, 0.059, 2);
}
box(car, dark, 0, 5.677, -0.482, 5.99, 0.25, 3.911, 0.111);
for (let x of [-1.74, 0, 1.74]) {
  cyl(car, gold, x, 5.511, -0.739, 0.336, 0.111, 0.366, 2);
  ball(car, 0xfffac4, x, 5.446, -0.739, 0.304, 0.071, 0.304, -1);
}
// Footboard with brass lips and a round woven rug.
box(car, ox, 0, 0.297, -0.395, 6.712, 0.575, 3.986, 0.223, 1);
box(car, gold, 0, 0.489, -0.395, 6.79, 0.142, 4.042, 0.071, 2);
box(car, 0xffac49, 0, 0.563, -0.395, 6.567, 0.1, 3.83, 0.049, 1);
box(car, 0xa01e27, 0, 0.24, 1.656, 5.345, 0.408, 0.606, 0.152, 1);
box(car, amber, 0, 0.428, 1.65, 5.421, 0.096, 0.635, 0.047, 2);
for (let j = -10; j <= 10; j++) box(car, 0xffdc75, j * 0.233, 0.476, 1.722, 0.095, 0.017, 0.382);
for (let [r, y, c] of [
  [2.46, 0.619, 0x8f293e],
  [2.397, 0.638, red],
  [2.262, 0.644, ivory],
  [2.193, 0.649, 0xf35045],
]) {
  let disk = cyl(car, c, 0, y, -0.237, r, 0.025, r, 0, 64);
  disk.scale.z *= 0.641;
}
for (let j = 0; j < 32; j++)
  box(
    car,
    0xffb742,
    2.014 * sin((j * PI) / 16),
    0.67,
    -0.237 + 1.293 * cos((j * PI) / 16),
    0.096,
    0.015,
    0.096,
  ).rotation.y = PI / 4;
// Sculpted outer frame
for (let k of [-1, 1]) {
  let x = 2.947 * k;
  box(car, ox, x, 3.16, 0.896, 0.75, 5.327, 1.09, 0.194, 1);
  box(car, coral, x, 3.179, 1.326, 0.715, 5.399, 0.457, 0.176, 1);
  box(car, 0xff6343, x - k * 0.214, 3.192, 1.529, 0.048, 4.913, 0.048, 0.023, 1);
  box(car, gold, k * 2.543, 3.183, 1.241, 0.143, 5.262, 0.224, 0.067, 2);
  for (let y of [0.796, 5.481]) {
    box(car, 0xb31e24, x, y, 1.113, 0.87, 0.519, 1.063, 0.122, 1);
    for (let dy of [-0.197, 0.197]) box(car, gold, x, y + dy, 1.157, 0.945, 0.11, 1.066, 0.053, 2);
    rivet(car, x, y, 1.649, 0.105);
  }
  box(car, 0xad2327, x, 3.171, 1.559, 0.265, 3.819, 0.032, 0.015, 1);
  box(car, 0xf74c2a, x, 3.165, 1.581, 0.197, 3.695, 0.037, 0.018, 1);
  for (let j of [-1, 1]) rivet(car, x, 3.171 + j * 1.693, 1.611, 0.051);
  for (let j of [0, 1]) {
    const u = k * (1.081 + j * 0.79);
    cyl(car, 0x47515d, u, 10.312, -0.741, 0.069, 8.76);
    cyl(car, 0x93a7a8, u - 0.025, 10.312, -0.679, 0.018, 8.76);
    cyl(car, amber, u, 6.652, -0.741, 0.182, 0.486, 0.218, 2);
    cyl(car, gold, u, 6.913, -0.741, 0.195, 0.124, 0.195, 2);
  }
}
box(car, ox, 0, 5.967, -0.166, 6.835, 0.824, 3.729, 0.247, 1);
box(car, coral, 0, 6.197, -0.106, 6.929, 0.666, 3.794, 0.274, 1);
box(car, gold, 0, 5.632, 1.51, 6.641, 0.121, 0.314, 0.057, 2);
box(car, scarlet, 0, 6.041, 1.502, 6.913, 0.655, 0.59, 0.236, 1);
box(car, gold, 0, 6.379, 1.348, 6.846, 0.123, 0.674, 0.059, 2);
for (let k of [-1, 1]) {
  for (let j = 0; j < 3; j++) {
    let x = k * (1.834 + j * 0.565);
    ball(car, amber, x, 6.035, 1.778, 0.176, 0.176, 0.084, 2);
    ball(car, 0xfff4b3, x, 6.035, 1.833, 0.122, 0.122, 0.068, -1);
  }
}
// Half dial
function semi(c, z, r) {
  let coords = [[-r, 0]];
  for (let j = 1; j <= 36; j++) coords.push([-r * cos((PI * j) / 36), r * sin((PI * j) / 36)]);
  shape(car, c, 0, 6.013, z, coords, 0.112, 0.047, 1);
}
semi(ox, 1.501, 1.49);
semi(gold, 1.68, 1.379);
semi(0x863626, 1.821, 1.232);
semi(0xffefbc, 1.945, 1.142);
for (let j = -4; j <= 4; j++) {
  let t = j * 0.335;
  box(
    car,
    j === 0 ? red : 0xb45929,
    0.933 * sin(t),
    6.023 + 0.933 * cos(t),
    2.107,
    0.093,
    j % 2 ? 0.138 : 0.227,
    0.062,
    0.029,
  ).rotation.z = -t;
}
const needle = group(lift, 0, 6.043, 2.182);
shape(
  needle,
  0xd32033,
  0,
  0,
  0,
  [
    [-0.089, 0],
    [0, 0.812],
    [0.089, 0],
  ],
  0.044,
  0.024,
  1,
);
needle.rotation.z = 1.13;
bar(car, gold, 0, 5.991, 2.145, 2.692, 0.079);
ball(car, amber, 0, 6.038, 2.253, 0.302, 0.302, 0.088, 2);
ball(car, gold, 0, 6.038, 2.34, 0.25, 0.25, 0.064, 2);
star(car, ivory, 0, 6.038, 2.41, 0.159);
// Occlusion at the jambs and sill, with warm pools beneath each ceiling lamp.
bake(car, {
  tint: (x, y, z) => {
    if (z > 1.1 || y > 5.54) return 1;
    let side = clamp((Math.abs(x) - 1.63) * 1.13),
      lower = clamp((1.2 - y) * 1.5);
    return (0.97 - 0.35 * side - 0.32 * lower) * (z < -1.4 ? 0.85 : 1) + 0.23 * clamp((y - 4) * 0.6);
  },
});
for (let x of [-1.74, 0, 1.74]) {
  let m = mesh(
    lift,
    (geo.plane ??= new T.PlaneGeometry(1, 1)),
    (mats.glow ??= new T.MeshBasicMaterial({
      color: 0xffe7a8,
      map: blurTex,
      transparent: true,
      blending: T.AdditiveBlending,
      opacity: 0.245,
      depthWrite: false,
    })),
    x,
    5.227,
    -1.914,
  );
  m.scale.set(1.707, 3.739, 1);
}
shade(grounds, 0, 0.012, 0.236, 9.27, 6.08, 0.67);
shade(lift, 0, 0.68, -0.022, 5, 2.71, 0.22);
const scenic = group(town),
  back = group(scene);
box(scenic, 0xf3af65, 0, -0.246, -0.1, 32, 0.379, 23);
for (let i = -6; i <= 6; i++)
  for (let j = -3; j <= 5; j++)
    box(
      scenic,
      [0xffd794, 0xffdfa5, 0xffe6ae, 0xffd69c][(rand() * 4) | 0],
      i * 1.541 + (j % 2) * 0.77,
      -0.105,
      j * 1.122,
      1.522,
      0.21,
      1.109,
      0.0,
    );
function bush(p, x, y, z, r) {
  for (let j = 0; j < 6; j++) {
    let t = j * 2.4,
      l = r * (0.3 + 0.26 * rand());
    let m = mesh(
      p,
      smallBall,
      [0x489f57, 0x81c937, 0x32ae62, 0x58b435][j % 4],
      x + r * 0.64 * sin(t),
      y + 0.39 * r * rand(),
      z + 0.59 * r * cos(t),
    );
    m.scale.set(l, 1.12 * l, l);
  }
}
for (let k of [-1, 1]) {
  for (let i = 0; i < 9; i++) {
    let x = k * (3.4 + i * 0.637);
    box(scenic, 0xffefc0, x, 0.831, -2.701, 0.513, 1.784, 0.164, 0.078);
    ball(scenic, ivory, x, 1.68, -2.701, 0.254, 0.24, 0.081);
    rivet(scenic, x, 0.967, -2.609, 0.051);
    bush(scenic, x, 0.296, -4.3, 1.454);
  }
  for (let i = 0; i < 8; i++) bush(scenic, k * (4.1 + i * 0.763), 0.318, -1.915, 0.871);
  for (let i = 0; i < 9; i++) bush(scenic, k * (3.66 + i * 0.802), 0.013, 3.74, 0.974);
  for (let i = 0; i < 11; i++) {
    let f = flower(
      scenic,
      k * (3.57 + rand() * 5),
      0.45 + rand() * 0.413,
      i < 6 ? 3.859 : -1.31,
      0.118 + rand() * 0.125,
      [white, gold, cheeks][i % 3],
    );
    f.rotation.x = -0.374;
  }
}
const planter = group(scenic, 0, 0, 2.938);
for (let k of [-1, 1]) {
  box(planter, 0xb94f28, k * 5.32, 0.321, 0, 5.4, 0.646, 0.985, 0.125);
  box(planter, 0xf78035, k * 5.32, 0.613, 0, 5.51, 0.234, 1.113, 0.104);
  box(planter, 0x703828, k * 5.32, 0.731, 0, 5.22, 0.073, 0.856, 0.03);
  for (let j = 0; j < 22; j++) {
    let x = k * (2.833 + j * 0.212);
    ball(
      planter,
      j % 2 ? 0x428f37 : 0x7ac334,
      x,
      0.802,
      rand() * 0.538 - 0.221,
      0.147,
      0.266,
      0.122,
    ).rotation.z = rand() * 2 - 1;
  }
}
bake(scenic, { cast: false });
function tree(p, x, z, s) {
  let g = group(p, x, 0, z);
  g.scale.setScalar(s);
  g.userData.far = true;
  cyl(g, 0x91552d, 0, 1.434, 0, 0.151, 3.04, 0.251);
  for (let j of [-1, 0, 1])
    ball(
      g,
      j === 0 ? 0x87cb43 : 0x56b848,
      j * 0.747,
      j === 0 ? 3.832 : 2.993,
      rand() * 0.411,
      1.177,
      1.521,
      1.152,
    );
  for (let j = 0; j < 7; j++) ball(g, 0xff6130, sin(3.8 * j) * 1.283, 3.444 + 0.842 * cos(j), 1.012, 0.177);
}
for (let k of [-1, 1]) {
  for (let j = 0; j < 4; j++) {
    let x = k * (4 + j * 3.1),
      z = -10 - rand() * 7,
      h = 2 + rand() * 3.7;
    box(back, ivory, x, h / 2, z, 2.754, h, 3.15, 0.171);
    cyl(back, [0xf86b49, 0x2499bf, 0xffb526][j % 3], x, h + 0.663, z, 0.355, 1.97, 2.434, 0, 4).rotation.y =
      PI / 4;
    for (let u of [-1, 1])
      for (let i = 0; i < 2; i++)
        box(back, 0x3482a1, x + u * 0.64, h - 0.991 - i * 1.484, z + 1.583, 0.703, 0.991, 0.174, 0.077);
    tree(back, k * (5.69 + j * 2.774), -6.91 - rand() * 2, 0.689 + rand() * 0.291);
  }
}
for (let j = -6; j <= 6; j++) ball(back, 0x67cbb3, j * 5, -1, -21 - rand() * 3, 5, 4 + rand() * 6, 4);
bake(back, { cast: false, receive: false });
function puff(p, x, y, z, r, c) {
  let b = group(p, x, y, z);
  b.scale.setScalar(r);
  b.userData.cloud = true;
  ball(b, c, 0, 0, 0, 1.535, 0.527, 0.76);
  for (let j of [-1, 0, 1]) ball(b, c, j * 0.755, j === 0 ? 0.417 : 0.19, 0, 0.66, j === 0 ? 0.784 : 0.58, 0.7);
  return b;
}
const sky = group(rig);
for (let j = 0; j < 5; j++)
  puff(
    sky,
    (j % 2 ? 1 : -1) * (5 + rand() * 17),
    2 + rand() * 11,
    -9 - 12 * rand(),
    1.12 + rand() * 1.461,
    0xfffef0,
  );
bake(sky, { cast: false, receive: false });
const balloon = group(rig, -7.88, 5.71, -6.3);
for (let j = 0; j < 10; j++) {
  let t = (j * PI) / 5;
  ball(balloon, j % 2 ? 0xffe7a5 : 0xff5737, 0.464 * sin(t), 0, 0.464 * cos(t), 0.348, 0.874, 0.346);
}
cyl(balloon, red, 0, -0.734, 0, 0.413, 0.399, 0.206);
cyl(balloon, 0xaf5833, 0, -1.355, 0, 0.243, 0.314, 0.201);
for (let k of [-1, 1]) cyl(balloon, amber, k * 0.167, -1.073, 0, 0.018, 0.485);
bake(balloon, { cast: false });
// Floating scenery. Clouds at different distances make camera travel legible.
for (let [x, y, z, s] of [
  [-8, 7.579, -7, 1.31],
  [7.62, 6.792, -8, 1.18],
  [11.4, 6.2, -9, 1.45],
  [-9.9, 3.01, -10, 1.09],
]) {
  bake(puff(rig, x, y, z, s, 0xfffef2), { cast: false, receive: false });
}
const high = group(scene);
for (let j = 0; j < 28; j++) {
  let q = puff(
    high,
    (j % 2 ? -1 : 1) * (5.8 + rand() * 4),
    6 + 2.644 * j,
    -1 - rand() * 3,
    0.715 + rand() * 0.623,
    0xfffdf1,
  );
  bake(q, { cast: false, receive: false });
}
const stars = group(lift);
function gleam(p, x, y, z, s) {
  const m = shape(
    p,
    0xfff9c5,
    x,
    y,
    z,
    [
      [0, 1],
      [0.17, 0.19],
      [0.715, 0],
      [0.17, -0.19],
      [0, -1],
      [-0.17, -0.19],
      [-0.715, 0],
      [-0.17, 0.19],
    ],
    0.01,
    0.016,
    -1,
  );
  m.scale.setScalar(s);
  m.userData.size = s;
  return m;
}
for (let [x, y, z, s] of [
  [-3.021, 5.546, 1.82, 0.195],
  [3.187, 1.112, 1.892, 0.151],
  [1.137, 6.799, 2.116, 0.165],
  [-1.689, 2.924, 0.134, 0.097],
  [1.448, 2.357, 0.224, 0.145],
  [-3.975, 4.829, 0.63, 0.145],
  [3.714, 5.352, 0.649, 0.145],
  [-4.586, 4.512, 0.312, 0.094],
])
  gleam(stars, x, y, z, s);
const garden = group(town),
  roof = group(lift);
function sprout(i) {
  const k = i % 2 ? -1 : 1,
    n = Math.floor(i / 2),
    x = k * (2.914 + (n % 6) * 0.461);
  const stem = group(garden, x, 0.693, n < 6 ? 2.957 : 2.547);
  const h = (n < 6 ? 0.466 : 0.916) + 0.156 * cos(n * 5);
  line(
    stem,
    0x2a8d3b,
    [
      [0, 0, 0],
      [k * 0.064, h * 0.471, 0],
      [0, h, 0],
    ],
    0.044,
  );
  ball(stem, leaf, k * 0.168, h * 0.455, 0, 0.198, 0.081, 0.068).rotation.z = 0.44 * k;
  flower(stem, 0, h, 0.048, 0.271, [0xff566b, 0xffdb37, 0xfff6ea, 0xcb83ff, 0xff792d][i % 5]).rotation.y =
    -k * 0.195;
  bake(stem, { cast: false });
  return stem;
}
function grump(i, thunder) {
  const k = i % 2 ? -1 : 1,
    n = Math.floor(i / 2);
  const row = Math.floor(n / 3);
  const q = group(
    roof,
    k * (2.773 - 0.568 * (n % 3) + 0.113 * (row % 2)),
    6.821 + 0.34 * row + 0.148 * (n % 3),
    1.38 - 0.478 * (n % 3) - 0.197 * row,
  );
  const c = thunder ? 0x504a80 : 0x9da3c9;
  puff(q, 0, 0, 0, 0.469, c);
  for (let d of [-1, 1]) {
    ball(q, thunder ? sun : ink, d * 0.181, 0.055, 0.344, 0.049, 0.076, 0.037);
    box(q, thunder ? sun : ink, d * 0.192, 0.171, 0.351, 0.184, 0.041, 0.036, 0.016).rotation.z = d * 0.479;
  }
  line(
    q,
    thunder ? white : ink,
    [
      [-0.107, -0.095, 0.34],
      [0, -0.032, 0.369],
      [0.107, -0.095, 0.34],
    ],
    0.018,
  );
  q.userData.size = i < 2 ? 0.96 : i < 6 ? 0.735 : 0.654;
  if (thunder && n === 0)
    shape(
      q,
      gold,
      -0.144,
      -0.159,
      0.211,
      [
        [0.043, 0],
        [0.272, 0],
        [0.123, -0.31],
        [0.29, -0.31],
        [-0.11, -0.784],
        [0.031, -0.435],
        [-0.132, -0.435],
      ],
      0.108,
      0.018,
      -1,
    );
  bake(q, { cast: false });
  return q;
}
// Instanced rain and confetti share geometry and materials across the screen.
function instances(p, geometry, material, count) {
  const m = new T.InstancedMesh(geometry, material, count);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled = false;
  p.add(m);
  return m;
}
const rain = instances(rig, new T.BoxGeometry(1, 1, 1), mat(0xb3edff, -1), 60);
const drops = [];
for (let j = 0; j < 60; j++) {
  let m = new T.Object3D();
  m.position.set((j % 2 ? -1 : 1) * (3.541 + rand() * 5), rand() * 10, -rand() * 3);
  m.scale.set(0.036, 0.209 + rand() * 0.186, 0.037);
  drops.push(m);
  m.rotation.z = -0.294;
}
const garland = group(lift);
for (let k of [-1, 1])
  for (let j = 0; j < 8; j++) {
    let f = flower(
      garland,
      k * (3.044 + 0.083 * sin(j)),
      1.348 + j * 0.593,
      1.783,
      0.286,
      [0xff596b, ivory, 0xffba2b, 0xb591ff][j % 4],
    );
    f.rotation.y = k * 0.12;
  }
bake(garland, { cast: false });
const rainbow = group(rig, 0, 0.5, -5);
for (let j = 0; j < 6; j++)
  ring(
    rainbow,
    [0xff6957, 0xffab27, 0xffe24b, 0x65db88, 0x41b5fa, 0xb27dde][j],
    0,
    0,
    0,
    8.499 - 0.32 * j,
    0.174,
    -1,
    PI,
  );
bake(rainbow, { cast: false });
const bolts = group(rig);
for (let k of [-1, 1]) {
  let m = shape(
    bolts,
    0xfff896,
    k * 4.219,
    7.727,
    -0.46,
    [
      [0, 0],
      [0.478, 0],
      [-0.206, -1.653],
      [0.479, -1.653],
      [-0.651, -3.327],
      [-0.163, -2],
      [-0.721, -2],
    ],
    0.119,
    0.022,
    -1,
  );
  m.rotation.z = k * 0.214;
}
const celebration = group(lift);
const paper = instances(celebration, new T.BoxGeometry(0.091, 0.182, 0.034), mat(white), 30);
const sparks = instances(celebration, geo.star, mat(white), 8);
const pieces = [];
for (let j = 0; j < 38; j++) {
  let c = [red, sun, white, mint, 0xff709b][j % 5];
  let m = new T.Object3D(),
    pool = j % 5 ? paper : sparks;
  const slot = j % 5 ? j - 1 - Math.floor(j / 5) : j / 5;
  if (!j || j % 5 === 0) m.scale.setScalar(0.131);
  pool.setColorAt(slot, new T.Color(c));
  pieces.push({ m, pool, slot });
  m.userData.dir = rand() * TAU;
  m.userData.speed = 0.44 + rand() * 0.65;
}
const landingLight = group(lift);
ring(landingLight, 0xffe468, 0, 0, 0, 1.093, 0.046, -1).rotation.x = PI / 2;
const pin = group(lift, -1.831, 3.357, -1.878);
pin.rotation.z = 0.109;
box(pin, 0x7a3c2a, 0, 0, 0, 1.176, 1.416, 0.06, 0.03);
box(pin, ivory, 0, 0, 0.036, 1.113, 1.349, 0.042, 0.02);
const printMaterial = new T.MeshBasicMaterial({ color: white });
const print = mesh(pin, geo.plane, printMaterial, 0, 0.076, 0.065);
print.scale.set(0.97, 0.97, 1);
ball(pin, red, 0, 0.626, 0.093, 0.096, 0.096, 0.058, 1);
pin.visible = false;
// Capture only the transformed model. No screenshot or video is used to drive play.
const portraitScene = new T.Scene(),
  portraitCamera = new T.PerspectiveCamera(32, 1, 0.1, 22);
portraitCamera.position.set(0.443, 2.657, 8.571);
portraitCamera.lookAt(0, 2.141, 0);
portraitScene.add(daylight.clone(), key.clone(), fill.clone(), rim.clone());
const photoTarget = new T.WebGLRenderTarget(256, 256, { samples: 2 });
photoTarget.texture.colorSpace = T.SRGBColorSpace;
function photograph(actor, floor) {
  const clone = actor.body.clone();
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, -0.1, 0);
  clone.scale.setScalar(1);
  portraitScene.background = new T.Color(hues[floor]).lerp(new T.Color(white), 0.34);
  portraitScene.add(clone);
  render.setRenderTarget(photoTarget);
  render.render(portraitScene, portraitCamera);
  let data = new Uint8Array(256 * 256 * 4);
  render.readRenderTargetPixels(photoTarget, 0, 0, 256, 256, data);
  render.setRenderTarget(null);
  clone.removeFromParent();
  let img = document.createElement('canvas');
  img.width = img.height = 256;
  let ctx = img.getContext('2d'),
    id = ctx.createImageData(256, 256);
  for (let row = 0; row < 256; row++)
    id.data.set(data.subarray(row * 1024, row * 1024 + 1024), (255 - row) * 1024);
  ctx.putImageData(id, 0, 0);
  return img;
}
// Physical landings in the sky. The cabin and its camera move up to their world height.
const platforms = [];
function floorY(n) {
  return 3 + n * 6.4;
}
function buildLandings(n) {
  while (platforms.length < n) {
    const index = platforms.length + 1;
    const p = group(scene, -5.284, floorY(index), -1.284);
    const stand = group(p, 0, 2.225, 0),
      prop = group(stand, 0, 0.93, 0);
    cyl(stand, 0x087893, 0, 0, 0, 1.283, 0.477, 0.911, 1, 36);
    cyl(stand, gold, 0, 0.199, 0, 1.324, 0.124, 1.328, 2, 36);
    cyl(stand, ivory, 0, 0.289, 0, 1.272, 0.097, 1.264, 0, 36);
    puff(stand, 0, -0.652, -0.38, 0.901, 0xf8fcff);
    for (let k of [-1, 1]) star(stand, sun, k * 1.091, 0.929 + (k + 1) * 0.425, 0.1, 0.177);
    let fruit;
    switch (index) {
      case 1:
        fish(prop, 0, 0.431, 0, 1.094).rotation.z = 0.11;
        for (let j = 0; j < 3; j++)
          ring(prop, 0x91eaff, -0.837 - j * 0.11, 0.838 + j * 0.29, 0.212, 0.113 - j * 0.022, 0.023, 1);
        break;
      case 2:
        fruit = group(prop, -0.06, 0.432, 0);
        fruit.rotation.z = -0.535;
        cyl(fruit, 0xff731d, 0, -0.233, 0, 0.481, 1.54, 0.063, 1);
        ball(fruit, 0xff731d, 0, 0.523, 0, 0.481, 0.28, 0.48, 1);
        for (let j of [-1, 0, 1]) {
          ball(fruit, j ? leaf : 0x89cd37, 0.261 * j, 1.016, 0, 0.164, 0.412, 0.186).rotation.z = -0.61 * j;
          ball(fruit, 0xd6430b, 0.132 * j, 0.041 - j * 0.312, 0.323 - j * 0.074, 0.121, 0.036, 0.031);
        }
        break;
      case 3:
        cyl(prop, 0xff7397, 0, -0.126, 0, 0.807, 0.857, 0.56);
        for (let j = 0; j < 14; j++)
          cyl(
            prop,
            0xffaec1,
            0.703 * sin((j * PI) / 7),
            -0.103,
            0.703 * cos((j * PI) / 7),
            0.089,
            0.796,
            0.044,
          ).rotation.set(0.246 * cos((j * PI) / 7), 0, -0.246 * sin((j * PI) / 7));
        scoop(prop, 0, 0.535, 0, 0.836, white);
        cherry(prop, 0, 1.308, 0);
        break;
      case 4:
        ball(prop, ivory, 0, 0.141, 0, 0.584, 0.771, 0.46);
        ball(prop, red, 0, 0.946, 0, 1.076, 0.782, 0.937);
        for (let j = 0; j < 9; j++)
          ball(prop, white, 0.889 * sin((j * TAU) / 9), 1.238, 0.766 * cos((j * TAU) / 9), 0.197);
        for (let k of [-1, 1]) ball(prop, ink, k * 0.166, -0.042, 0.449, 0.048, 0.084, 0.05);
        break;
      case 5:
        star(prop, sun, 0, 0.602, 0, 1.04, 2);
        for (let k of [-1, 1]) ball(prop, ink, k * 0.197, 0.641, 0.337, 0.051, 0.124, 0.073);
        break;
      case 6:
        cyl(prop, leaf, 0, 0.153, 0, 0.07, 1.584);
        flower(prop, 0, 0.858, 0, 0.949, 0xff6584);
        for (let k of [-1, 1])
          ball(prop, leaf, 0.249 * k, -0.194, 0, 0.299, 0.153, 0.082).rotation.z = k * 0.56;
        break;
      case 7:
        cyl(prop, 0x7e47c7, 0, 0.542, 0, 0.039, 2.091, 0.856);
        cyl(prop, 0x6333a7, 0, -0.46, 0, 1.166, 0.169);
        ring(prop, gold, 0, -0.129, 0, 0.771, 0.107).rotation.x = PI / 2;
        star(prop, sun, 0, 0.407, 0.553, 0.264);
        break;
      case 8:
        ring(prop, 0xf54843, 0, 0.594, 0, 0.841, 0.281);
        for (let j = 0; j < 4; j++)
          ring(prop, white, 0, 0.594, 0, 0.844, 0.291, 0, 0.742).rotation.z = (j * PI) / 2;
        break;
      case 9:
        cyl(prop, 0xf39f42, 0, 0.022, 0, 0.642, 1.286, 0.039);
        scoop(prop, -0.327, 0.747, 0, 0.529, 0x783a29);
        scoop(prop, 0.32, 0.78, 0, 0.529, 0x6cdecf);
        scoop(prop, 0, 1.374, 0, 0.476, 0xff7097);
        break;
      case 10:
        cyl(prop, gold, 0, 0.121, 0, 0.941, 0.846, 0.803, 2);
        for (let j = 0; j < 7; j++) {
          const x = 0.761 * sin((j * TAU) / 7),
            z = 0.761 * cos((j * TAU) / 7);
          cyl(prop, gold, x, 0.864, z, 0.04, 0.887, 0.36, 2);
          ball(prop, berry, x, 1.325, z, 0.133);
        }
        star(prop, berry, 0, 0.093, 0.956, 0.275);
    }
    bake(prop, { cast: false, receive: false });
    bake(stand, { cast: false, receive: false });
    platforms.push({ p, prop });
  }
}
