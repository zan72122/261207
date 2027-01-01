// Species, coat, secondary colour, clothes, destination
const cast = [
  ['rabbit', 0xfff5df, 0xffabac, 0x10b9bd, 2],
  ['fox', 0xf37a21, 0xffedbe, 0x52b569, 3],
  ['bear', 0xb86435, 0xffcd83, 0xf34c3d, 1],
  ['panda', 0xfff6de, 0x342839, 0xffbc26, 4],
  ['cat', 0xffb448, 0xfff5dc, 0x37a5ec, 6],
  ['penguin', 0x273955, 0xfffbea, 0xff4239, 1],
  ['pig', 0xffa5ad, 0xf56178, 0x9461df, 5],
  ['frog', 0x78ce4b, 0xeaffb4, 0x2574c4, 3],
  ['mouse', 0xa7a1c2, 0xffaec0, 0xf76640, 2],
  ['lion', 0xffbe44, 0xb94a20, 0x16b4ba, 7],
  ['koala', 0x87a4b3, 0xf8eddd, 0xeb596f, 8],
  ['dog', 0xffedce, 0x8e4a29, 0xffae13, 9],
  ['elephant', 0x86b8e7, 0xffb7ce, 0x6654c4, 10],
  ['chick', 0xffde3d, 0xff9b19, 0x14bda0, 5],
  ['tiger', 0xff9330, 0x5a2c23, 0x2196cc, 6],
  ['sheep', 0xf8c6a1, 0xfffcdf, 0xff5668, 2],
  ['seal', 0xdee8ef, 0xfff9ef, 0x266fca, 4],
  ['raccoon', 0x958077, 0x48363b, 0x84c332, 8],
  ['cow', 0xfffae9, 0x372e39, 0x2879bf, 1],
  ['squirrel', 0xd57d3c, 0xffdaa5, 0xe34228, 10],
  ['otter', 0xa56640, 0xffd195, 0xf6902d, 7],
];
const white = 0xfffdf3,
  cheeks = 0xff8582,
  leaf = 0x46b636,
  berry = 0xe92140;
function flower(p, x, y, z, r, c) {
  let f = group(p, x, y, z);
  f.scale.setScalar(r);
  f.userData.far = true;
  for (let j = 0; j < 6; j++)
    ball(f, c, 0.58 * sin((j * PI) / 3), 0.58 * cos((j * PI) / 3), 0, 0.38, 0.48, 0.24).rotation.z =
      (-j * PI) / 3;
  ball(f, sun, 0, 0, 0.21, 0.42, 0.42, 0.26, 1);
  return f;
}
function animal(parent, id) {
  let [a, f, u, d] = cast[id],
    is = (...names) => names.includes(a);
  let root = group(parent),
    body = group(root),
    head = group(body, 0, 2.09, 0),
    face = group(head),
    eyes = group(head),
    arms = [],
    ears = [],
    legs = [];
  let fur = is('panda') ? u : f,
    short = is('penguin', 'chick', 'seal'),
    top = is('rabbit') ? 4.2 : is('fox', 'cat', 'tiger', 'squirrel') ? 3.48 : 3.18;
  for (let k of [-1, 1]) {
    let leg = group(body, k * 0.4, 0.44, 0);
    ball(leg, fur, 0, -0.175, 0.14, 0.35, 0.265, 0.46);
    if (!short) ball(leg, d, 0, 0.055, 0, 0.32, 0.27, 0.33);
    legs.push(bake(leg));
    let arm = group(body, k * 0.655, 1.24, 0);
    ball(arm, fur, 0, -0.31, 0.04, 0.23, 0.42, 0.27);
    ball(arm, is('rabbit') ? gold : d, 0, -0.08, 0, 0.264, 0.242, 0.29);
    arm.rotation.z = k * 0.36;
    arms.push(bake(arm));
    if (is('chick', 'penguin', 'seal', 'frog')) continue;
    let ear = group(head, 0.73 * k, 0.63, 0);
    if (a === 'rabbit') {
      ear.position.set(k * 0.51, 0.69, -0.05);
      ball(ear, f, 0, 0.63, 0, 0.329, 0.79, 0.274);
      ball(ear, u, 0, 0.654, 0.153, 0.208, 0.622, 0.14);
      ear.rotation.z = -k * (k < 0 ? 0.23 : 0.105);
      ear.rotation.x = k * 0.11;
    } else if (is('fox', 'cat', 'tiger', 'squirrel')) {
      ear.rotation.z = -k * 0.38;
      shape(
        ear,
        f,
        0,
        0,
        -0.17,
        [
          [-0.37, 0],
          [-0.09, 0.66],
          [0, 0.7],
          [0.11, 0.65],
          [0.37, 0],
        ],
        0.25,
        0.115,
      );
      shape(
        ear,
        is('fox') ? ink : 0xff908e,
        0,
        0.13,
        0.18,
        [
          [-0.22, 0],
          [0, 0.46],
          [0.22, 0],
        ],
        0.03,
        0.043,
      );
    } else if (is('dog', 'pig', 'sheep', 'cow')) {
      ear.position.set(k * 0.92, 0.49, 0);
      ear.rotation.z = k * (is('dog') ? 0.29 : 1.1);
      ball(ear, u, 0, -0.345, 0, 0.36, a === 'dog' ? 0.75 : 0.5, 0.38);
      if (a === 'cow') cyl(face, gold, k * 0.54, 0.93, -0.1, 0.05, 0.46, 0.18).rotation.z = -k * 0.24;
    } else {
      let size = is('mouse', 'elephant') ? 0.58 : is('koala') ? 0.52 : 0.36;
      ear.position.set(k * (a === 'elephant' ? 1.03 : 0.805), a === 'elephant' ? 0.12 : 0.65, -0.095);
      ball(ear, fur, 0, 0, 0, size, size, 0.29);
      ball(ear, u, 0, 0, 0.17, size * 0.68, size * 0.69, 0.158);
    }
    ear.userData.tilt = ear.rotation.z;
    ears.push(bake(ear));
  }
  const fixed = group(body);
  ball(fixed, is('rabbit') ? gold : d, 0, 0.966, 0, 0.793, 0.822, 0.673);
  ball(fixed, d, 0, 0.783, 0.04, 0.79, 0.594, 0.682);
  box(fixed, d, 0, 1.028, 0.598, 1.01, 0.571, 0.22, 0.102);
  box(fixed, new T.Color(d).multiplyScalar(0.79).getHex(), 0, 0.801, 0.718, 0.52, 0.29, 0.1, 0.049);
  for (let k of [-1, 1]) {
    box(fixed, d, k * 0.415, 1.26, 0.535, 0.195, 0.58, 0.171, 0.07).rotation.z = -k * 0.25;
    ball(fixed, sun, k * 0.389, 1.16, 0.715, 0.083, 0.084, 0.041, 2);
    ball(fixed, id % 2 ? mint : red, k * 0.149, 1.426, 0.718, 0.185, 0.148, 0.098, 1).rotation.z = -k * 0.17;
  }
  ball(fixed, id % 2 ? 0x059892 : 0xc82132, 0, 1.43, 0.785, 0.104, 0.102, 0.094, 1);
  if (is('fox', 'squirrel', 'cat', 'raccoon')) {
    let tail = group(fixed, 0, 0.54, -0.47);
    tail.rotation.z = -0.85;
    ball(tail, f, 0, 0.73, 0, 0.38, 0.86, 0.36);
    ball(tail, u, 0, 1.29, 0, 0.32, 0.4, 0.33);
  }
  for (let j = -2; j <= 2; j++) box(fixed, ivory, j * 0.084, 0.882, 0.774, 0.048, 0.016, 0.014);
  star(fixed, sun, 0, 0.774, 0.775, 0.084);
  bake(fixed, { tint: (x, y, z) => 1 - 0.48 * clamp((y - 1.09) * 2.38) });
  ball(face, f, 0, 0, 0, 1.181, 1.004, 0.961);
  if (a === 'lion' || a === 'sheep')
    for (let j = 0; j < 13; j++) {
      let t = (j * TAU) / 13;
      if (a === 'sheep' && cos(t) < -0.1) continue;
      ball(face, u, 1.024 * sin(t), 0.934 * cos(t), a === 'sheep' ? 0.16 : -0.18, 0.394, 0.38, 0.48);
    }
  if (is('penguin', 'fox', 'otter', 'raccoon', 'tiger', 'squirrel', 'dog', 'seal', 'lion'))
    for (let k of [-1, 1])
      ball(
        face,
        is('tiger', 'dog', 'lion', 'raccoon') ? ivory : u,
        k * 0.417,
        a === 'penguin' ? -0.12 : -0.319,
        0.521,
        0.6,
        a === 'penguin' ? 0.74 : 0.494,
        0.411,
      );
  if (a === 'frog') ball(face, u, 0, -0.391, 0.41, 0.881, 0.496, 0.503);
  if (is('rabbit', 'fox', 'chick', 'pig', 'squirrel')) {
    for (let k of [-1, 1]) ball(face, f, 0.09 * k, 0.872, 0.258, 0.127, 0.23, 0.12).rotation.z = k * 0.675;
  }
  if (a === 'cat' || a === 'tiger')
    for (let k of [-1, 0, 1]) {
      ball(
        face,
        a === 'cat' ? 0xe36b21 : u,
        k * 0.27,
        0.691,
        0.66,
        0.088,
        k === 0 ? 0.277 : 0.207,
        0.075,
      ).rotation.x = -0.74;
    }
  for (let k of [-1, 1]) {
    let x = k * 0.451,
      y = 0.038,
      z = 0.882;
    if (is('panda', 'raccoon', 'cow') || (a === 'dog' && k < 0))
      ball(face, u, x * 1.06, y + 0.02, z - 0.087, 0.363, 0.391, 0.131).rotation.set(0, k * 0.361, k * 0.41);
    if (a === 'frog') {
      y = 0.332;
      z = 0.872;
      x = 0.571 * k;
      ball(face, f, x, y, 0.542, 0.404, 0.445, 0.369);
      ball(face, white, x, y, z - 0.065, 0.285, 0.292, 0.078);
    }
    let eye = group(eyes, x, y, z + 0.033);
    eye.rotation.y = k * 0.251;
    ball(eye, 0x321c2a, 0, 0, 0, 0.123, 0.173, 0.082, 1);
    ball(eye, white, -0.034, 0.068, 0.078, 0.043, 0.046, 0.023, -1);
    ball(eye, 0xffd999, 0.044, -0.077, 0.069, 0.021, 0.021, 0.014, -1);
    ball(face, cheeks, 0.741 * k, -0.176, 0.731, 0.169, 0.087, 0.058).rotation.y = k * 0.62;
    if (is('cat', 'tiger', 'seal', 'otter'))
      for (let j of [-1, 1])
        line(
          face,
          ink,
          [
            [k * 0.715, -0.305, 0.741],
            [k * 1.263, -0.305 + j * 0.123, 0.62],
          ],
          0.017,
        );
  }
  if (is('pig', 'cow')) {
    ball(face, cheeks, 0, -0.225, 0.94, 0.368, 0.243, 0.172);
    for (let k of [-1, 1]) ball(face, 0xb33c40, k * 0.122, -0.223, 1.095, 0.053, 0.083, 0.025);
  } else if (a === 'elephant') {
    line(
      face,
      f,
      [
        [0, -0.12, 0.9],
        [0, -0.579, 1.02],
        [0.22, -0.68, 1.12],
        [0.35, -0.52, 1.16],
      ],
      0.16,
    );
  } else if (is('penguin', 'chick')) ball(face, 0xff9120, 0, -0.165, 0.956, 0.257, 0.126, 0.168, 1);
  else if (is('frog'))
    line(
      face,
      ink,
      [
        [-0.31, -0.12, 0.956],
        [0, -0.216, 0.978],
        [0.31, -0.12, 0.956],
      ],
      0.029,
    );
  else {
    if (is('bear', 'otter', 'mouse', 'koala', 'raccoon', 'squirrel'))
      ball(face, is('bear', 'squirrel') ? u : ivory, 0, -0.244, 0.867, 0.409, 0.3, 0.164);
    let z = is('bear', 'otter', 'mouse', 'koala', 'raccoon', 'squirrel') ? 1.042 : 0.97;
    let smile = group(face, 0, -0.152, z);
    ball(
      smile,
      is('rabbit', 'cat', 'mouse') ? 0x9b4640 : ink,
      0,
      0.052,
      0,
      a === 'koala' ? 0.166 : 0.089,
      a === 'koala' ? 0.211 : 0.059,
      0.061,
      1,
    );
    for (let k of [-1, 1])
      line(
        smile,
        ink,
        [
          [0, 0.005, 0],
          [0.035 * k, -0.062, -0.002],
          [k * 0.111, -0.089, -0.013],
          [k * 0.181, -0.042, -0.02],
        ],
        0.021,
      );
  }
  bake(face);
  bake(eyes);
  return { root, body, head, eyes, ears, arms, legs, id, top };
}
function fish(p, x, y, z, s = 1) {
  let q = group(p, x, y, z);
  q.scale.setScalar(s);
  ball(q, 0x189be8, 0, 0, 0, 0.87, 0.49, 0.56, 1);
  ball(q, 0xa1f3ff, 0, -0.183, 0.04, 0.811, 0.326, 0.54, 1);
  for (let k of [-1, 1]) {
    ball(q, 0x2380da, 0.912, 0.162 * k, 0, 0.336, 0.19, 0.183).rotation.z = 0.661 * k;
    ball(q, 0x38bcff, 0.16, 0.39 * k, 0, 0.318, 0.188, 0.177);
  }
  ball(q, 0x147fda, 0.167, -0.004, 0.55, 0.256, 0.136, 0.044);
  for (let i of [0, 1, 2])
    line(
      q,
      0x51cbff,
      [
        [0.182 + i * 0.135, 0.155, 0.536 - 0.037 * i],
        [0.224 + i * 0.135, 0.212, 0.503 - 0.042 * i],
        [0.262 + i * 0.135, 0.171, 0.501 - 0.048 * i],
      ],
      0.019,
    );
  ball(q, white, -0.448, 0.051, 0.451, 0.175, 0.167, 0.083);
  ball(q, ink, -0.468, 0.069, 0.535, 0.098, 0.101, 0.052);
  ball(q, white, -0.49, 0.094, 0.59, 0.032);
  line(
    q,
    ink,
    [
      [-0.812, -0.07, 0.226],
      [-0.715, -0.152, 0.329],
      [-0.59, -0.129, 0.42],
    ],
    0.021,
  );
  return q;
}
function scoop(p, x, y, z, r, c) {
  ball(p, c, x, y, z, r, r * 0.8, r);
  for (let j = 0; j < 8; j++)
    ball(p, c, x + r * 0.79 * sin((j * PI) / 4), y - r * 0.375, z + r * 0.79 * cos((j * PI) / 4), r * 0.28);
}
function cherry(p, x, y, z) {
  ball(p, berry, x, y, z, 0.2, 0.2, 0.196, 1);
  line(
    p,
    0x69521b,
    [
      [x, y + 0.12, z],
      [x + 0.04, y + 0.32, z],
      [x + 0.13, y + 0.43, z],
    ],
    0.028,
  );
  ball(p, leaf, x + 0.17, y + 0.334, z, 0.15, 0.07, 0.06).rotation.z = 0.27;
}
function outfit(a, n) {
  // The selected landing adds actual wearable geometry, including a silhouette change.
  let hat = group(a.head, 0, 0.886, 0.405),
    extra = group(a.body, 0, 0.83, 0.02);
  a.hat = hat;
  a.extra = extra;
  switch (n) {
    case 1:
      fish(hat, 0, 0.351, 0.033, 1.106).rotation.z = 0.12;
      for (let k of [-1, 1]) {
        ball(extra, 0x279fea, k * 0.978, 0.12, 0.033, 0.519, 0.21, 0.323).rotation.z = k * 0.467;
        ball(extra, 0x17a8ef, k * 0.4, -0.61, 0.562, 0.388, 0.128, 0.539);
      }
      break;
    case 2:
      cyl(hat, 0xff7621, 0, 0.406, 0, 0.556, 0.947, 0.195);
      ball(hat, 0xff8121, 0, 0.846, 0, 0.551, 0.176, 0.538);
      for (let j of [-1, 0, 1])
        ball(hat, leaf, j * 0.252, 1.211, 0, 0.187, 0.362, 0.12).rotation.z = -j * 0.772;
      for (let k of [-1, 1])
        ball(hat, 0xf87e19, k * 0.227, -1.174, 0.585, 0.274, 0.125, 0.153).rotation.z = -k * 0.384;
      break;
    case 3:
      cyl(hat, 0xff7291, 0, 0.157, 0, 0.651, 0.52, 0.52);
      for (let j = 0; j < 12; j++)
        ball(hat, 0xffacc3, 0.546 * sin((j * PI) / 6), 0.175, 0.546 * cos((j * PI) / 6), 0.084, 0.273, 0.084);
      scoop(hat, 0, 0.484, 0, 0.694, white);
      cherry(hat, 0, 1.098, 0);
      for (let k of [-1, 1]) scoop(hat, k * 0.914, -0.424, 0.015, 0.333, white);
      for (let j = 0; j < 14; j++)
        ball(
          hat,
          [mint, gold, red][j % 3],
          0.51 * sin(j * 2.4),
          0.61 + 0.21 * sin(j),
          0.512 * cos(j * 2.4),
          0.097,
          0.036,
          0.04,
        ).rotation.z = j;
      break;
    case 4:
      ball(hat, ivory, 0, 0.071, 0, 1.181, 0.249, 0.98);
      ball(hat, red, 0, 0.274, 0, 1.178, 0.736, 0.995);
      for (let j = 0; j < 8; j++)
        ball(hat, white, 0.935 * sin((j * PI) / 4), 0.653, 0.8 * cos((j * PI) / 4), 0.19, 0.16, 0.19);
      break;
    case 5:
      for (let k of [-1, 1]) {
        ball(hat, ivory, k * 0.895, 0.223, 0, 0.17, 0.572, 0.169).rotation.z = -k * 0.383;
        star(hat, sun, k * 1.14, 0.753, 0.036, 0.314);
        ring(hat, 0xf85480, k * 0.446, -0.832, 0.59, 0.31, 0.071);
      }
      break;
    case 6:
      for (let j = 0; j < 10; j++)
        ball(
          hat,
          j % 2 ? gold : sun,
          1.253 * sin((j * PI) / 5),
          -0.803 + 1.091 * cos((j * PI) / 5),
          -0.576,
          0.366,
          0.598,
          0.274,
        ).rotation.z = (-j * PI) / 5;
      flower(hat, 0.46, 0.083, 0.321, 0.352, 0xff547f);
      break;
    case 7:
      cyl(hat, 0x713dbf, 0, 0.556, 0, 0.026, 1.46, 0.704);
      cyl(hat, 0x4a2990, 0, -0.046, 0, 1.301, 0.13);
      ring(hat, gold, 0, 0.142, 0, 0.61, 0.082).rotation.x = PI / 2;
      star(hat, sun, 0, 0.581, 0.401, 0.263);
      break;
    case 8:
      ring(extra, 0xff5352, 0, 0.041, 0, 0.921, 0.312).rotation.x = PI / 2;
      for (let j = 0; j < 4; j++)
        ring(extra, white, 0, 0.041, 0, 0.922, 0.321, 0, 0.481).rotation.set(PI / 2, 0, (j * PI) / 2 + 0.5);
      for (let k of [-1, 1]) ball(hat, 0x302752, k * 0.473, -0.809, 0.578, 0.414, 0.286, 0.115, 1);
      box(hat, ink, 0, -0.732, 0.624, 1.82, 0.065, 0.066, 0.03);
      break;
    case 9:
      scoop(hat, 0, 0.115, 0.03, 0.703, 0x6c372b);
      scoop(hat, 0, 0.667, 0.03, 0.559, 0xff87ac);
      scoop(hat, 0, 1.135, 0.03, 0.39, 0x68efce);
      cyl(hat, 0xe69839, 0.662, 0.764, 0.088, 0.015, 1.08, 0.349).rotation.z = -0.51;
      break;
    case 10:
      cyl(hat, gold, 0, 0.114, 0, 0.805, 0.413, 0.69, 2);
      for (let j = 0; j < 7; j++) {
        const x = 0.685 * sin((j * TAU) / 7),
          z = 0.685 * cos((j * TAU) / 7);
        cyl(hat, gold, x, 0.525, z, 0.035, 0.515, 0.261, 2);
        ball(hat, red, x, 0.807, z, 0.101);
      }
      star(hat, 0xff4155, 0, 0.12, 0.791, 0.202);
  }
  bake(hat);
  bake(extra);
}
function reaction(a, kind) {
  const q = group(a.body);
  if (kind === 'FLOWER') {
    flower(q, 0.773, 1.298, 0.839, 0.365, 0xff577e);
    line(
      q,
      leaf,
      [
        [0.773, 1.3, 0.79],
        [0.61, 0.65, 0.82],
      ],
      0.036,
    );
  } else if (kind === 'SPLASH' || kind === 'THUNDER') {
    line(
      q,
      0xab5a23,
      [
        [-0.866, 0.92, 0.436],
        [-1.019, 2.214, 0],
        [-1.136, 3.861, 0],
      ],
      0.049,
    );
    const cap = group(q, -1.041, 3.58, 0);
    cap.rotation.z = 0.313;
    cap.scale.setScalar(0.881);
    for (let j = 0; j < 8; j++)
      ball(
        cap,
        j % 2 ? 0xffb61a : 0xff6c23,
        0.703 * sin((j * PI) / 4),
        0,
        0.703 * cos((j * PI) / 4),
        0.59,
        0.347,
        0.823,
      ).rotation.y = (j * PI) / 4;
    ball(cap, gold, 0, 0.15, 0, 0.707, 0.286, 0.683);
  } else if (kind === 'SWEET') {
    ball(q, 0xf56680, 0.036, 1.824, 0.96, 0.12, 0.157, 0.062);
    for (let k of [-1, 1]) star(q, sun, k * 1.39, 2.686, 0.151, 0.253);
  } else if (kind === 'WOW') {
    for (let k of [-1, 1]) star(q, sun, k * 1.454, 2.254, 0.127, 0.27);
  }
  a.react = kind;
  a.reaction = bake(q);
}
