'use strict';
const spacing = 2.42,
  stations = [-2, -1, 0, 1, 2].map((i) => i * spacing);
const pillowColors = [0x50c4aa, 0x65cde1, 0xef82af, 0xffb74b];
function backdrop(scene) {
  const set = group(scene);
  const sky = piece(set, new T.BoxGeometry(48, 19, 0.5, 1, 30, 1), 0xffffff, 0, 3, -6.9, 'lit');
  const coords = sky.geometry.attributes.position;
  const cols = [];
  for (let j = 0; j < coords.count; j++) {
    const a = new T.Color(0xffcc9b),
      b = new T.Color(0x468acf),
      c = new T.Color(0x25226b);
    const y = coords.getY(j);
    cols.push(...a.lerp(b, smooth((y + 4.9) / 4.1)).lerp(c, smooth((y + 1.8) / 4.6)));
  }
  sky.geometry.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  sky.material = finish(0xffffff, 'lit', true);
  for (let i = 0; i < 86; i++) {
    const x = rand() * 21 - 10.5,
      y = rand() * 6.3 + 0.8;
    if (i % 4 === 0) star(set, 0xfff5ab, x, y, -6.45, 0.065 + rand() * 0.1, 'lit', 4);
    else ball(set, 0xffefc2, x, y, -6.45, 0.012 + rand() * 0.026, undefined, undefined, 'lit', 6);
  }
  // A painted wooden palace with a flag and glazed windows.
  const palace = group(set, -0.02, 0, -4.6);
  function turret(x, z, r, y, tone) {
    drum(palace, 0xeabcc1, x, y / 2, z, r, r, y);
    for (const [h, b] of [
      [y, 0.14],
      [y - 0.21, 0.05],
      [y - 0.97, 0.07],
    ]) {
      drum(palace, 0xe99585, x, h, z, r + 0.04, r + 0.04, b);
    }
    drum(palace, tone, x, y + r * 0.97, z, 0.04, r * 1.24, r * 2);
    hoop(palace, butter, x, y + 0.03, z, r * 1.2, 0.038, 'gold').rotation.x = PI / 2;
    ball(palace, gold, x, y + r * 2, z, 0.1, 0.13, 0.1, 'gold');
    for (const a of [-0.76, 0, 0.76]) {
      const win = group(palace, x, y - 0.61, z);
      win.rotation.y = a;
      block(win, 0xab5662, 0, 0, r, 0.195, 0.46, 0.07, 0.034);
      ball(win, 0x9d4f65, 0, 0.2, r, 0.096, 0.13, 0.034);
      block(win, 0xffefac, 0, 0.023, r + 0.04, 0.128, 0.365, 0.045, 0.022, 'lit');
      ball(win, 0xffefac, 0, 0.19, r + 0.042, 0.064, 0.095, 0.02, 'lit');
      block(win, 0xe79667, 0, -0.197, r + 0.055, 0.24, 0.056, 0.085, 0.017);
    }
  }
  block(palace, 0xffc1a7, 0, 0.97, 0, 3.85, 1.94, 0.95, 0.075);
  for (let i = -5; i <= 5; i++) block(palace, 0xffd4a4, 0.33 * i, 2.035, 0.33, 0.23, 0.24, 0.3, 0.024);
  turret(0, -0.5, 0.69, 3.23, 0xb92a61);
  cord(palace, gold, 0.024, [
    [0, 4.5, -0.5],
    [0, 5.24, -0.5],
  ]);
  cut(
    palace,
    0xff4462,
    0,
    4.88,
    -0.5,
    [
      [0, 0],
      [0.68, 0.19],
      [0, 0.34],
    ],
    0.02
  );
  for (const s of [-1, 1]) {
    turret(s * 1.1, -0.34, 0.39, 2.73, 0x6c57af);
    turret(s * 1.87, 0.19, 0.53, 2.28, 0x497fc4);
    for (let i = 0; i < 3; i++)
      ball(
        set,
        [0x72c4b8, 0x52b3ac, 0x348893][i],
        s * (3.8 + i * 2.8),
        -0.1,
        -5.6 + i * 0.3,
        2.6,
        1.85 + i * 0.37,
        1
      );
  }
  for (const [x, y, z, r] of [
    [-4.2, 3.49, -5.33, 0.9],
    [4.96, 2.78, -5.7, 0.56],
    [-7.65, 4.86, -5.7, 0.86],
    [7.7, 3.54, -5.2, 0.9],
  ]) {
    const cloud = group(set, x, y, z);
    for (const [u, w, h] of [
      [-1.04, 0.61, 0.44],
      [-0.5, 0.57, 0.67],
      [0.18, 0.8, 0.93],
      [0.9, 0.61, 0.5],
    ])
      ball(cloud, 0xfff1db, u * r, r * h * 0.48, 0, w * r, h * r * 0.78, 0.38);
    ball(cloud, 0xffecd6, 0, 0, 0, r * 1.48, r * 0.32, 0.39);
  }
  // Moon mobile.
  const moon = group(set, 4.03, 3.93, -5.29);
  cord(moon, 0xffd580, 0.013, [
    [0, 0.7, 0],
    [0, 4, 0],
  ]);
  ball(moon, 0xffce53, 0, 0, 0, 0.81, 0.81, 0.28);
  for (const s of [-1, 1]) {
    cord(moon, 0x91412d, 0.028, [
      [s * 0.12, 0.06, 0.277],
      [s * 0.22, 0.005, 0.275],
      [s * 0.31, 0.058, 0.257],
    ]);
    ball(moon, 0xff8062, s * 0.4, -0.11, 0.25, 0.12, 0.063, 0.025);
  }
  cord(moon, 0x91412d, 0.018, [
    [-0.088, -0.125, 0.28],
    [0, -0.18, 0.28],
    [0.088, -0.125, 0.28],
  ]);
  for (let i = 0; i < 29; i++) {
    const x = -10 + i * 0.73,
      h = 0.45 + rand() * 0.6 + Math.abs(x) * 0.064;
    ball(set, [0x15726e, 0x2ba486, 0x4fbd91, 0x3d9781][i % 4], x, 0, -3.25, 0.92, h, 0.67);
    if (i % 2 === 0) petal(set, i % 4 ? ivory : 0xff98a0, x, h * 0.67, -2.74, 0.13);
  }
  bake(set, false, false);
}
function velvet(scene) {
  const wings = group(scene);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = s * (6.84 + i * 0.37);
      const points = [
        [x, 0.04, 0.06],
        [x - s * 0.17, 1, 0.05],
        [x + s * 0.02, 2.45, -0.04],
        [x - s * 0.77, 4.43, 0],
        [x - s * 1.5, 7, 0],
      ];
      cord(wings, i % 2 ? 0x9f1231 : 0xbf1635, 0.41, points, 'soft', 24);
    }
    for (let i = 0; i < 3; i++)
      cord(
        wings,
        i === 1 ? 0xe58c2b : gold,
        0.065,
        [
          [s * 6.51, 2.24 + i * 0.104, 0.08],
          [s * 6.6, 2.06 + i * 0.104, 0.45],
          [s * 7.66, 1.84 + i * 0.104, 0.59],
          [s * 10, 2.35 + i * 0.104, 0.62],
        ],
        'gold'
      );
    cord(
      wings,
      gold,
      0.045,
      [
        [s * 6.55, 2.22, 0.43],
        [s * 6.26, 1.94, 0.49],
        [s * 6.3, 1.53, 0.51],
      ],
      'gold'
    );
    drum(wings, gold, s * 6.3, 1.35, 0.5, 0.07, 0.19, 0.44, 'gold');
    ball(wings, butter, s * 6.3, 1.58, 0.5, 0.125, 0.125, 0.125, 'gold');
    for (let i = -2; i <= 2; i++)
      cord(wings, 0xe79029, 0.021, [
        [s * 6.3 + i * 0.03, 1.45, 0.607],
        [s * 6.3 + i * 0.065, 1.12, 0.64],
      ]);
  }
  // The scallops are full ellipsoids with a heavy cord along each lower edge.
  for (let layer = 0; layer < 2; layer++) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 5.55,
        y = 6.98 - Math.abs(i) * 0.78 + layer * 0.34,
        z = 0.03 + layer * 0.45;
      const w = 3.66,
        h = 1.99;
      ball(wings, layer ? 0xd4243e : 0x981431, x, y, z, w, h, 0.82, 'soft', 40);
      const edge = [];
      for (let j = -17; j <= 17; j++) {
        const a = j * 0.071;
        edge.push([x + w * 0.987 * sin(a), y - h * 0.986 * cos(a), z + 0.164]);
        if (j % 2 === 0 && !layer)
          ball(
            wings,
            butter,
            x + w * 0.988 * sin(a),
            y - h * 0.986 * cos(a) - 0.078,
            z + 0.148,
            0.051,
            0.066,
            0.051,
            'gold'
          );
      }
      cord(wings, layer ? 0xffaa2e : 0xe4831c, layer ? 0.044 : 0.057, edge, 'gold', 40);
    }
  }
  for (const [x, y, r] of [
    [-5.33, 3.54, 0.34],
    [-3.52, 4.44, 0.245],
    [-2.69, 3.78, 0.16],
    [2.17, 4.27, 0.19],
    [5.44, 3.52, 0.31],
    [4.89, 4.24, 0.14],
  ]) {
    cord(wings, 0xffcf67, 0.011, [
      [x, 6.2, -0.65],
      [x, y, -0.65],
    ]);
    star(wings, gold, x, y, -0.6, r).rotation.z = x * 0.18;
    star(wings, butter, x, y, -0.54, r * 0.72).rotation.z = x * 0.18;
  }
  bake(wings, false, false);
}
function plank(p, x, z, w, d, i) {
  block(p, [0xe88b4f, 0xf3a459, 0xf4ae66, 0xed9a56, 0xf0a260][i % 5], x, -0.092, z, w, 0.184, d, 0.022);
  for (let j = 0; j < 2; j++) {
    const a = x + (rand() - 0.5) * w * 0.65,
      b = z + (rand() - 0.5) * d * 0.63,
      len = (rand() + 0.4) * Math.min(w * 0.2, 0.65);
    ball(p, 0xd08248, a, 0.001, b, len, 0.002, 0.009, 'soft', 8);
  }
}
function boards(scene) {
  const base = group(scene);
  for (let j = 0; j < 8; j++)
    for (let i = -4; i <= 4; i++)
      plank(base, i * 2.42 + (j % 2) * 0.84, -1.393 - j * 0.665, 2.416, 0.66, j + i + 5);
  for (const i of [-4, -3, -2, 3, 4])
    for (let j = 0; j < 3; j++)
      plank(base, i * spacing, -0.706 + j * 0.705, spacing - 0.004, 0.702, j + i + 7);
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 2; j++)
      plank(base, i * spacing + (j % 2) * 0.95, 1.38 + j * 0.647, spacing - 0.004, 0.644, j + i + 9);
  block(base, 0x741b33, 0, -0.4, 2.17, 23, 0.74, 0.52, 0.075);
  block(base, 0xa34935, 0, -0.29, 2.446, 23, 0.47, 0.07, 0.027);
  block(base, 0xffc459, 0, -0.105, 2.5, 23, 0.084, 0.095, 0.036, 'gold');
  block(base, 0xffbe52, 0, -0.678, 2.456, 23, 0.085, 0.073, 0.027, 'gold');
  for (let i = -13; i <= 13; i++) {
    const x = (i * spacing) / 4;
    ball(base, 0x883024, x, -0.392, 2.467, 0.145, 0.145, 0.043);
    ball(base, gold, x, -0.384, 2.517, 0.121, 0.121, 0.048, 'gold');
    ball(base, 0xffed9a, x, -0.374, 2.544, 0.095, 0.095, 0.06, 'lit');
    ball(base, 0xfffee8, x, -0.356, 2.584, 0.066, 0.066, 0.026, 'lit');
  }
  block(base, 0x341028, 0, -1.81, -1.53, 25, 3, 0.26, 0.06);
  for (let i = -22; i <= 22; i++)
    ball(base, i % 2 ? 0x591834 : 0x461630, i * 0.48, -2, -1.25, 0.39, 2, 0.33, 'soft', 10);
  block(base, 0x721832, 0, -3.65, 1.5, 27, 1.62, 3.6, 0.06);
  block(base, 0xffbe55, 0, -2.915, 3.32, 27, 0.08, 0.086, 0.033, 'gold');
  for (let i = -4; i <= 4; i++) {
    const x = (i + 0.5) * spacing;
    block(base, 0x86322c, x, -1.82, 1.94, 0.14, 2.38, 0.48, 0.042);
    block(base, 0xe5873b, x, -1.82, 2.19, 0.057, 2.38, 0.049, 0.017);
    for (const y of [-0.83, -2.87]) block(base, gold, x, y, 1.95, 0.26, 0.15, 0.61, 0.05, 'gold');
  }
  bake(base, false, true);
}
function door(scene, x) {
  const pair = [];
  for (const s of [-1, 1]) {
    const hinge = group(scene, x + (s * spacing) / 2, 0, 0);
    const c = (-s * spacing) / 4;
    for (let j = 0; j < 3; j++) plank(hinge, c, -0.706 + j * 0.705, spacing / 2 - 0.009, 0.701, 3 - j);
    for (const z of [-0.95, 0.95]) block(hinge, 0x925032, c, -0.103, z, 1.19, 0.18, 0.083, 0.017);
    for (const z of [-0.74, 0.74]) {
      block(hinge, 0xa35628, -s * 0.137, 0.009, z, 0.243, 0.025, 0.229, 0.012, 'gold');
      ball(hinge, butter, -s * 0.14, 0.034, z, 0.046, 0.018, 0.046, 'gold');
    }
    bake(hinge, false, true);
    pair.push(hinge);
  }
  return pair;
}
function lever(scene, x) {
  const base = group(scene, x, 0, 1.85);
  block(base, 0x722b34, 0, 0.028, 0, 0.98, 0.18, 0.85, 0.09);
  block(base, gold, 0, 0.113, 0, 0.938, 0.162, 0.786, 0.08, 'gold');
  block(base, 0x963e2c, 0, 0.193, 0, 0.77, 0.077, 0.67, 0.035);
  block(base, 0x411932, 0, 0.23, 0, 0.244, 0.052, 0.63, 0.026);
  for (const s of [-1, 1]) {
    block(base, 0xeb8925, s * 0.24, 0.227, 0, 0.21, 0.21, 0.33, 0.063, 'gold');
    ball(base, butter, s * 0.338, 0.234, 0, 0.043, 0.085, 0.085, 'gold');
  }
  block(base, 0x76243b, 0, -0.338, 0.684, 0.89, 0.588, 0.126, 0.06);
  block(base, 0xd43938, 0, -0.315, 0.75, 0.78, 0.515, 0.071, 0.035);
  cut(
    base,
    0xfff5c8,
    0,
    -0.304,
    0.801,
    [
      [-0.208, 0.119],
      [0, -0.012],
      [0.208, 0.119],
      [0.208, 0.017],
      [0, -0.128],
      [-0.208, 0.017],
    ],
    0.025,
    0.031,
    'lit'
  );
  bake(base, false, true);
  const arm = group(scene, x, 0.23, 1.85);
  drum(arm, 0xffca64, 0, 0.29, 0, 0.08, 0.092, 0.625, 'gold');
  drum(arm, 0x9c3823, 0, 0.493, 0, 0.135, 0.115, 0.1, 'gold');
  ball(arm, 0xef1f36, 0, 0.654, 0, 0.319, 0.318, 0.319, 'gloss', 26);
  ball(arm, 0xffb9a0, -0.11, 0.796, 0.261, 0.073, 0.041, 0.021, 'lit').rotation.z = 0.6;
  bake(arm);
  return { arm, base };
}
function pillow(scene, x, color) {
  const g = group(scene, x, -2.46, 1.72);
  block(g, color, 0, 0, 0, 2.06, 0.693, 1.67, 0.34);
  ball(g, color, 0, 0.21, 0.04, 0.92, 0.236, 0.69);
  const edge = [
    [-0.78, 0, 0.84],
    [0, -0.012, 0.85],
    [0.78, 0, 0.84],
    [1.03, 0.012, 0.59],
    [1.032, 0, 0],
    [1.01, 0.026, -0.64],
    [0.7, 0.037, -0.831],
    [-0.74, 0.037, -0.831],
    [-1, 0.026, -0.64],
    [-1.032, 0, 0],
    [-1.03, 0.012, 0.59],
    [-0.78, 0, 0.84],
  ];
  cord(g, ivory, 0.025, edge);
  for (const s of [-1, 1]) {
    ball(g, ivory, 0.96 * s, 0.057, 0.722, 0.092);
    for (let i = 1; i <= 3; i++) ball(g, ivory, 0.196 * i * s, -0.126, 0.814, 0.046, 0.019, 0.02);
  }
  star(g, butter, 0, -0.025, 0.864, 0.139);
  return bake(g, false, true);
}
function toyDrum(scene) {
  const x = stations[0],
    y = -2.287,
    z = 1.54;
  const base = group(scene, x, y, z);
  drum(base, 0x19abb4, 0, 0, 0, 0.747, 0.717, 0.885);
  drum(base, ivory, 0, 0.471, 0, 0.774, 0.774, 0.085);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    const p = group(base, 0.737 * sin(a), 0, 0.737 * cos(a));
    p.rotation.y = a;
    block(p, butter, 0, 0, 0, 0.046, 0.805, 0.064, 0.022, 'gold').rotation.z = (i % 2 ? 1 : -1) * 0.38;
    if (i % 2 === 0) star(p, 0xfff3b9, 0, -0.064, 0.035, 0.141);
    ball(p, gold, 0.14, 0.301 * (i % 2 ? -1 : 1), 0.018, 0.056, 0.055, 0.041, 'gold');
  }
  for (const s of [-1, 1]) {
    drum(base, red, 0, s * 0.4, 0, 0.781, 0.781, 0.134);
    hoop(base, gold, 0, s * 0.456, 0, 0.769, 0.042, 'gold').rotation.x = PI / 2;
  }
  bake(base, false, true);
  const sticks = [];
  for (const s of [-1, 1]) {
    const handle = group(scene, x + s * 0.804, y + 0.717, z - 0.34);
    drum(handle, 0xffc483, 0, 0.313, 0, 0.04, 0.052, 0.822);
    ball(handle, 0xe22b42, 0, 0.7, 0, 0.146, 0.143, 0.148, 'gloss');
    sticks.push(bake(handle, false, true));
  }
  return { base, sticks };
}
// A second cloth descends behind the soloist. The curved flutes, swags,
// star pendants and piping are lit from the same camera as the actors.
function nightCloth(scene) {
  const curtain = group(scene);
  const fabric = group(curtain, 0, 0, -2.197);
  for (let i = -27; i <= 27; i++) {
    const x = i * 0.418;
    drum(fabric, i % 2 ? 0x35378d : 0x303488, x, 4.03, 0, 0.341, 0.341, 8.046, 'soft', 14);
  }
  for (let j = 0; j < 104; j++) {
    const x = rand() * 16 - 8,
      y = rand() * 5.8 + 0.3;
    const r = 0.042 + rand() * 0.079;
    if (j % 3) star(fabric, j % 2 ? 0xffdf83 : 0xfff2c5, x, y, 0.361, r, 'lit', 4);
    else ball(fabric, 0xffeba6, x, y, 0.354, r * 0.296, undefined, undefined, 'lit', 6);
  }
  for (const side of [-1, 1]) {
    const x = side * 3;
    cord(fabric, gold, 0.016, [
      [x, 7, 0.43],
      [x, 3.67, 0.43],
    ]);
    star(fabric, gold, x, 3.548, 0.458, 0.266);
    star(fabric, butter, x, 3.548, 0.516, 0.198);
    for (let j = 0; j < 3; j++) {
      const z = 1.46 + j * 0.114;
      const lower = [
        [side * (5.27 + j * 0.235), -0.32, z],
        [side * (5.53 + j * 0.235), 1.31, z],
        [side * (5.03 + j * 0.19), 2.734, z],
        [side * (4.16 + j * 0.246), 4.308, z],
        [side * (2.66 + j * 0.296), 5.518, z],
      ];
      cord(fabric, j === 1 ? 0xaf193b : 0xce2040, 0.463, lower, 'soft', 36);
      if (!j)
        cord(
          fabric,
          gold,
          0.054,
          lower.map(([x, y, z]) => [x - side * 0.396, y - 0.122, z + 0.236]),
          'gold',
          36
        );
    }
    for (let i = 0; i < 5; i++) block(fabric, 0x9e153a, side * (6.21 + i), 3, 0.843, 1.22, 6, 0.53, 0.232);
  }
  bake(fabric, false, false);
  const pool = put(
    scene,
    new T.Mesh(
      new T.CircleGeometry(2.6, 64),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { power: { value: 0 } },
        vertexShader:
          'varying vec2 p;void main(){p=position.xy/2.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 p;uniform float power;void main(){gl_FragColor=vec4(1.,.971,.645,power*(1.-smoothstep(.68,1.,length(p))));}',
      })
    ),
    0,
    0.005,
    0
  );
  pool.scale.y = 0.699;
  pool.rotation.x = -PI / 2;
  pool.renderOrder = -2;
  return { curtain, pool };
}
