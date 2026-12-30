'use strict';
const hair = [0x512c29, 0x713626, 0x38202a, 0xcb692d, 0x5a2a23];
const skin = [0xffcb94, 0xffd3ab, 0xe9a06a, 0xffd09b, 0xffbc8a];
const cloth = [0x9e4c2a, 0x23ac95, 0x2c70c7, 0xf24e89, 0xff9b1d];
const ink = 0x321927,
  leafGreen = 0x69be34,
  mint = 0x57ebc3,
  rose = 0xff4979;
function bow(g, c, x, y, z, r) {
  for (const s of [-1, 1]) {
    ball(g, c, x + s * r * 0.58, y, z, r * 0.6, r * 0.46, r * 0.29).rotation.z = s * 0.26;
    ball(g, c, x + s * r * 0.35, y - r * 0.54, z - r * 0.04, r * 0.23, r * 0.45, r * 0.12).rotation.z =
      s * 0.42;
  }
  ball(g, butter, x, y, z + r * 0.18, r * 0.34, r * 0.35, r * 0.29, 'gold');
}
function leaf(g, c, x, y, z, r, angle) {
  const m = group(g, x, y, z);
  m.rotation.z = angle;
  ball(m, c, 0, r * 0.46, 0, r * 0.28, r * 0.59, r * 0.145);
  cord(m, 0xb8e948, r * 0.031, [
    [0, 0.01, r * 0.061],
    [0, r * 0.4, r * 0.146],
    [0, r * 0.77, r * 0.127],
  ]);
}
function apple(g, x, y, z, r) {
  ball(g, 0xe82935, x, y, z, r, r * 0.975, r * 0.91, 'gloss');
  cord(g, 0x612b21, r * 0.11, [
    [x, y + r * 0.82, z],
    [x - r * 0.09, y + r * 1.43, z],
  ]);
  leaf(g, 0xa1da36, x, y + r, z, r * 0.91, -0.84);
  ball(g, 0xffefbd, x - 0.31 * r, y + 0.41 * r, z + 0.775 * r, r * 0.19, r * 0.14, r * 0.077, 'lit');
}
function head(p, i) {
  const joint = group(p, 0, 2.02, 0.04),
    h = group(joint);
  const hc = hair[i],
    sc = skin[i];
  ball(h, hc, 0, 0.015, -0.026, 0.864, 0.806, 0.789);
  ball(h, sc, 0, -0.083, 0.24, 0.746, 0.658, 0.611, 'soft', 36);
  for (const s of [-1, 1]) {
    ball(h, sc, s * 0.745, -0.166, 0.152, 0.118, 0.167, 0.123);
    ball(h, 0xf48c71, s * 0.762, -0.163, 0.255, 0.058, 0.076, 0.034);
    ball(h, hc, s * 0.673, 0.183, 0.38, 0.112, 0.28, 0.128).rotation.z = s * 0.4;
    const cheek = ball(h, 0xff806e, s * 0.432, -0.215, 0.723, 0.146, 0.081, 0.032, 'soft', 16);
    cheek.rotation.y = s * 0.586;
    cheek.rotation.x = 0.167;
    for (const j of [-1, 1])
      ball(
        h,
        0xffb89b,
        s * (0.403 + 0.037 * j),
        -0.205,
        0.766 - j * 0.024,
        0.012,
        0.022,
        0.008,
        'lit'
      ).rotation.z = -0.39;
    cord(h, hc, 0.021, [
      [s * 0.192, 0.157, 0.787],
      [s * 0.275, 0.204, 0.748],
      [s * 0.363, 0.191, 0.703],
    ]);
  }
  // The different hairlines stay with the actors when the hoods come off.
  const bangs = [
    [
      [-0.44, 0.397, 0.24, 0.24, -0.37],
      [0, 0.474, 0.317, 0.248, 0.35],
      [0.421, 0.378, 0.194, 0.27, 0.43],
    ],
    [
      [-0.46, 0.404, 0.195, 0.255, -0.6],
      [-0.205, 0.454, 0.17, 0.22, -0.35],
      [0.106, 0.46, 0.193, 0.213, 0.04],
      [0.435, 0.378, 0.224, 0.272, 0.59],
    ],
    [
      [-0.466, 0.421, 0.161, 0.292, -0.48],
      [-0.118, 0.447, 0.319, 0.228, 0.444],
      [0.37, 0.36, 0.219, 0.329, 0.72],
    ],
    [
      [-0.381, 0.421, 0.343, 0.23, 0.53],
      [0.167, 0.466, 0.27, 0.205, -0.3],
      [0.47, 0.367, 0.183, 0.23, 0.708],
    ],
    [
      [-0.448, 0.342, 0.2, 0.185, 0.21],
      [-0.182, 0.43, 0.212, 0.19, 0.04],
      [0.078, 0.453, 0.213, 0.218, 0.25],
      [0.383, 0.414, 0.205, 0.241, 0.51],
    ],
  ];
  for (const [x, y, w, d, a] of bangs[i])
    ball(h, hc, x, y, 0.59 - 0.331 * Math.abs(x) - (i === 4 ? 0.086 : 0), w, d, 0.2).rotation.z = a;
  if (i === 3)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        ball(
          h,
          hc,
          s * (0.68 + 0.044 * j),
          0.02 - 0.28 * j,
          0.11 - j * 0.073,
          0.21 + 0.012 * j,
          0.31,
          0.38
        );
      ball(h, 0xffba40, s * 0.75, -0.557, 0.368, 0.066, 0.099, 0.071, 'gold');
      petal(h, 0xff6497, s * 0.753, 0.21, 0.53, 0.15, 5, butter);
    }
  if (i === 1) for (const s of [-1, 1]) ball(h, hc, s * 0.719, -0.428, -0.028, 0.254, 0.252, 0.284);
  const mouth = group(h, 0, -0.323, 0.806);
  if (i % 2 === 0) {
    ball(mouth, 0x541827, 0, 0.002, 0, 0.131, 0.112, 0.033, 'soft', 20);
    ball(mouth, 0xf95b6e, 0, -0.04, 0.023, 0.083, 0.047, 0.019, 'soft', 16);
  } else {
    cord(mouth, ink, 0.026, [
      [-0.122, 0.041, 0],
      [-0.065, -0.016, 0.025],
      [0, -0.028, 0.031],
      [0.066, -0.013, 0.025],
      [0.122, 0.041, 0],
    ]);
  }
  ball(h, 0xff9e6e, 0, -0.163, 0.852, 0.044, 0.034, 0.025);
  bake(h);
  const eyes = group(joint, 0, -0.042, 0),
    happy = group(joint);
  for (const s of [-1, 1]) {
    const a = group(eyes, s * 0.295, 0, 0.801);
    a.rotation.y = s * 0.295;
    ball(a, ink, 0, 0, 0, 0.089, 0.121, 0.045, 'gloss', 18);
    ball(a, 0xfffdf4, -0.022, 0.043, 0.042, 0.029, 0.031, 0.012, 'lit');
    ball(a, 0xffe5b6, 0.031, -0.05, 0.04, 0.012, 0.013, 0.009, 'lit');
    if (i === 3 || i === 1)
      cord(a, ink, 0.015, [
        [s * 0.05, 0.068, 0],
        [s * 0.115, 0.114, -0.006],
      ]);
    cord(happy, ink, 0.028, [
      [s * 0.188, -0.071, 0.842],
      [s * 0.279, 0.015, 0.827],
      [s * 0.38, -0.054, 0.771],
    ]);
  }
  bake(eyes);
  bake(happy);
  happy.visible = false;
  return { joint, eyes, happy };
}
function child(scene, i) {
  const root = group(scene, stations[i], 0, 0),
    doll = group(root);
  const base = group(doll),
    shirt = [0xa96132, 0xff8883, 0x6ac5d6, 0xf384b1, 0x84be76][i];
  ball(base, shirt, 0, 0.861, 0, 0.425, 0.506, 0.334);
  for (let j = 0; j < 3; j++)
    hoop(base, ivory, 0, 0.735 + j * 0.105, 0, 0.408, 0.02).rotateX(PI / 2).scale.y = 0.86;
  ball(base, 0x562849, 0, 0.46, 0, 0.414, 0.177, 0.331);
  const arms = [],
    feet = [];
  for (const s of [-1, 1]) {
    const arm = group(doll, s * 0.419, 1.078, 0);
    drum(arm, i ? shirt : 0x904620, 0, -0.252, 0, 0.164, 0.13, 0.534);
    ball(arm, i ? shirt : 0x904620, 0, 0, 0, 0.159);
    drum(arm, i ? ivory : 0x74331e, 0, -0.48, 0, 0.143, 0.137, 0.078);
    ball(arm, skin[i], 0, -0.643, 0.021, 0.154, 0.18, 0.151);
    ball(arm, skin[i], 0.098 * s, -0.59, 0.094, 0.071, 0.081, 0.069);
    if (i === 0) {
      leaf(arm, 0x87d935, -s * 0.051, -0.644, -0.08, 0.375, PI + s * 0.68);
      leaf(arm, 0x31a742, s * 0.038, -0.68, -0.092, 0.323, PI - s * 0.32);
    }
    bake(arm);
    if (!i) arm.scale.y = 1.18;
    arms.push(arm);
    const foot = group(doll, s * 0.259, 0.383, 0);
    drum(foot, ivory, 0, -0.119, 0, 0.117, 0.117, 0.293);
    ball(foot, i ? cloth[i] : 0x6c3925, 0, -0.241, 0.087, 0.203, 0.152, 0.297, 'gloss');
    ball(foot, 0x632237, 0, -0.32, 0.087, 0.212, 0.064, 0.3);
    ball(foot, butter, 0, -0.17, 0.312, 0.063, 0.04, 0.053, 'gold');
    bake(foot);
    feet.push(foot);
  }
  bake(base);
  const face = head(doll, i);
  return { root, doll, arms, feet, ...face, i, phase: rand() * TAU };
}
function crown(g, x, y, z, r, tiara = false) {
  const cap = group(g, x, y, z);
  cap.scale.setScalar(r);
  drum(cap, 0xf29a16, 0, 0.077, 0, 0.396, 0.375, 0.224, 'gold');
  hoop(cap, butter, 0, 0, 0, 0.38, 0.041, 'gold').rotation.x = PI / 2;
  for (let j = 0; j < 7; j++) {
    const a = (j * TAU) / 7;
    const tooth = group(cap, sin(a) * 0.365, 0.154, cos(a) * 0.365);
    tooth.rotation.y = a;
    const h = (tiara ? 0.17 : 0.313) + (j === 0 ? 0.077 : 0);
    cut(
      tooth,
      gold,
      0,
      0,
      0,
      [
        [-0.175, -0.02],
        [0.175, -0.02],
        [0, h],
      ],
      0.026,
      0.069,
      'gold'
    ).rotation.x = 0.211;
    ball(tooth, butter, 0, h, h * 0.208, 0.058, 0.06, 0.058, 'gold');
  }
  if (tiara) heart(cap, rose, 0, 0.25, 0.45, 0.187, 'gloss');
  else {
    star(cap, butter, 0, 0.219, 0.422, 0.167);
    ball(cap, 0x14acc6, 0, 0.217, 0.464, 0.083, 0.092, 0.043, 'gloss');
  }
  return cap;
}
function treeHat(h) {
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10;
    ball(
      h,
      [0x57b929, 0x3da82e, 0x218e37, 0x218635, 0x299645][
        Math.min(4, Math.round((Math.abs(a - PI) / PI) * -5 + 5))
      ],
      0.801 * sin(a),
      0.743 * cos(a) + 0.153,
      -0.008,
      0.393,
      0.392,
      0.501
    );
  }
  for (const s of [-1, 1]) {
    ball(h, 0x3ead33, s * 0.704, 0.554, 0.26, 0.356, 0.333, 0.314);
    ball(h, leafGreen, s * 0.387, 0.792, 0.283, 0.392, 0.384, 0.386);
    ball(h, 0x228b3d, s * 0.84, 0.136, 0.291, 0.209, 0.348, 0.29);
  }
  ball(h, 0x78ce32, 0, 0.866, 0.194, 0.403, 0.362, 0.47);
  cord(h, 0x804024, 0.068, [
    [0, 1.076, 0.053],
    [-0.021, 1.302, 0.076],
    [-0.103, 1.466, 0.055],
  ]);
  leaf(h, leafGreen, -0.042, 1.287, 0.074, 0.463, -1.054);
  apple(h, -0.551, 0.884, 0.601, 0.174);
  apple(h, 0.754, 0.58, 0.549, 0.145);
  apple(h, -0.916, 0.194, 0.537, 0.126);
  petal(h, ivory, 0.288, 0.834, 0.668, 0.119);
}
function makeSuit(actor, i) {
  const wrap = group(actor.doll),
    hat = group(wrap, 0, 2.02, 0.04),
    coat = group(wrap);
  const c = cloth[i];
  if (i === 0) treeHat(hat);
  if (i === 1) {
    ball(hat, ivory, 0, 0.095, -0.146, 1.003, 0.955, 0.884);
    for (const s of [-1, 1]) {
      ball(hat, ivory, s * 0.843, 0.13, 0.229, 0.196, 0.478, 0.253);
      const ear = group(hat, s * 0.391, 0.67, 0);
      ear.rotation.z = -s * (s < 0 ? 0.36 : 0.121);
      ball(ear, ivory, 0, 0.537, 0, 0.238, 0.663, 0.203);
      ball(ear, 0xff8a9e, 0, 0.614, 0.141, 0.134, 0.475, 0.085);
      ball(hat, ivory, s * 0.407, 0.635, 0.37, 0.422, 0.322, 0.266);
    }
    ball(hat, ivory, 0, 0.738, 0.333, 0.38, 0.342, 0.37);
    bow(hat, 0xff5476, -0.605, 0.783, 0.609, 0.195);
  }
  if (i === 2) crown(hat, 0, 0.71, 0.017, 1.17).rotation.z = -0.116;
  if (i === 3) {
    crown(hat, 0, 0.724, 0.13, 1.06, true);
  }
  if (i === 4) {
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      ball(
        hat,
        j % 2 === 0 ? 0xd85918 : 0xc84818,
        0.864 * sin(a),
        0.825 * cos(a) + 0.053,
        -0.111,
        0.331,
        0.326,
        0.477
      );
    }
    ball(hat, 0xffab26, 0, 0.35, 0.031, 0.989, 0.747, 0.803);
    for (const s of [-1, 1]) {
      ball(hat, 0xffaf22, 0.753 * s, 0.743, 0.218, 0.249, 0.259, 0.163);
      ball(hat, 0xaa4323, 0.753 * s, 0.743, 0.354, 0.14, 0.162, 0.043);
    }
    for (const s of [-1, 1]) ball(hat, ivory, 0.117 * s, 0.635, 0.678, 0.164, 0.131, 0.116);
    ball(hat, 0x682b21, 0, 0.724, 0.75, 0.107, 0.079, 0.071, 'gloss');
    for (let j = -1; j <= 1; j++)
      ball(hat, 0xd55917, j * 0.148, 1.021, 0.281, 0.091, 0.216, 0.151).rotation.z = -j * 0.491;
    cord(coat, c, 0.061, [
      [0.32, 0.429, -0.127],
      [0.781, 0.43, -0.26],
      [0.996, 0.878, -0.288],
    ]);
    ball(coat, 0xb7471e, 0.996, 0.878, -0.288, 0.12, 0.182, 0.113).rotation.z = -0.53;
  }
  const flare = [0.554, 0.63, 0.554, 0.782, 0.555][i];
  drum(coat, c, 0, 0.841, 0, 0.388, flare, 0.823).scale.z = 0.865;
  hoop(coat, i === 0 ? 0x6a311d : i === 1 ? ivory : gold, 0, 0.461, 0, flare - 0.002, 0.042).rotateX(
    PI / 2
  ).scale.y = 0.87;
  if (i === 0) {
    for (let j = -3; j <= 3; j++) {
      const x = 0.138 * j,
        z = Math.sqrt(0.534 ** 2 - x * x) * 0.864;
      cord(coat, j % 2 ? 0x773621 : 0xd17838, 0.017, [
        [x, 0.515, z],
        [x * 0.87 + 0.019, 0.749, z * 0.9],
        [x * 0.69, 1.161, z * 0.738],
      ]);
    }
    for (let j = -2; j <= 2; j++)
      leaf(coat, j % 2 ? 0x239136 : 0x67bd2c, j * 0.151, 1.31, 0.323, 0.381, PI + j * 0.395);
    heart(coat, gold, 0, 0.934, 0.523, 0.19, 'gold');
    heart(coat, 0xff5262, 0, 0.944, 0.57, 0.127, 'gloss');
  }
  if (i === 2) {
    for (const s of [-1, 1]) {
      ball(coat, 0xec2443, s * 0.369, 0.838, -0.27, 0.321, 0.6, 0.182).rotation.z = s * 0.23;
      ball(coat, gold, s * 0.449, 1.149, 0.09, 0.229, 0.123, 0.24, 'gold');
      for (let j = 0; j < 3; j++)
        ball(coat, butter, s * (0.384 + j * 0.081), 1.051, 0.268, 0.029, 0.098, 0.032);
    }
    block(coat, 0xe22a42, 0, 0.892, 0.428, 0.141, 0.927, 0.066, 0.028).rotation.z = -0.711;
    for (let j = 0; j < 3; j++)
      ball(coat, butter, 0.165, 0.6 + j * 0.169, 0.455 - 0.04 * j, 0.045, 0.046, 0.035, 'gold');
    star(coat, butter, -0.13, 1.059, 0.485, 0.138);
  }
  if (i === 3 || i === 1) {
    for (let j = 0; j < 16; j++) {
      const a = (j * TAU) / 16;
      const trim = ball(
        coat,
        i === 3 ? 0xff93b0 : ivory,
        sin(a) * flare * 0.863,
        0.537,
        cos(a) * flare * 0.746,
        flare * 0.212,
        i === 3 ? 0.253 : 0.128,
        0.145
      );
      trim.rotation.y = a;
      trim.rotateX(-0.37);
    }
    for (let j = -3; j <= 3; j++)
      ball(coat, ivory, j * 0.113, 1.21 + 0.014 * j * j, 0.355 - 0.015 * j * j, 0.107, 0.095, 0.099);
    bow(coat, i === 3 ? 0xc5235c : 0xff6276, 0, 0.966, 0.465, 0.178);
    if (i === 3) heart(coat, butter, 0, 0.726, 0.595, 0.081, 'gold');
  }
  if (i === 4) {
    ball(coat, 0xffdc83, 0, 0.819, 0.316, 0.309, 0.382, 0.148);
    bow(coat, 0xd82438, 0, 1.085, 0.468, 0.224);
  }
  bake(hat);
  bake(coat);
  return { wrap, hat, coat, i };
}
