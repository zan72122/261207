'use strict';
// The child who keeps posting things into the washer. Built from rounded
// solids with jointed arms and legs; poses and face change with the game.
function buildKid(scene) {
  const k = { pose: 'idle', face: 'smile', t: 0, jump: 0, look: 0 };
  k.root = group(scene, -1.22, 0, -0.5);
  k.root.rotation.y = 0.42;
  k.hips = group(k.root, 0, 0.31, 0);
  const skin = std(0xffd9bf, 0.62, 0, { sheen: 0.4 });
  const pj = std(0xffffff, 0.92, 0, {
    map: tex(
      canvas(256, 256, (g, w, h) => {
        g.fillStyle = '#fff1b8';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#ffd36a';
        for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 12);
        for (let i = 0; i < 20; i++) {
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.arc(rand() * w, rand() * h, 4, 0, TAU);
          g.fill();
        }
      }),
      2,
      2
    ),
  });
  const shorts = std(0x6fa6e8, 0.85);
  const hair = std(0x4a3022, 0.7, 0, { sheen: 0.5 });
  // torso
  k.chest = group(k.hips, 0, 0.02, 0);
  const torso = mesh(k.chest, slathe([[0.001, -0.02], [0.13, -0.01], [0.145, 0.06], [0.135, 0.18], [0.1, 0.26], [0.05, 0.285], [0.001, 0.29]], 28), pj);
  torso.scale.z = 0.8;
  const pants = mesh(k.hips, slathe([[0.001, -0.08], [0.125, -0.08], [0.14, -0.02], [0.138, 0.04], [0.001, 0.05]], 28), shorts, 0, 0, 0);
  pants.scale.z = 0.8;
  // collar and buttons
  mesh(k.chest, new T.TorusGeometry(0.05, 0.012, 8, 20), std(0xff9b9b, 0.8), 0, 0.285, 0).rotation.x = PI / 2;
  for (let i = 0; i < 3; i++) mesh(k.chest, sphere(0.008, 8, 6), std(0xff8a8a, 0.4), 0, 0.2 - i * 0.065, 0.108 - i * 0.004);
  // head
  k.neck = group(k.chest, 0, 0.29, 0);
  k.head = group(k.neck, 0, 0.13, 0);
  mesh(k.head, sphere(0.135, 32, 24), skin).scale.set(1, 0.95, 0.95);
  const hcap = mesh(k.head, sphere(0.142, 32, 20, 0, TAU, 0, PI * 0.5), hair, 0, 0.012, -0.012);
  hcap.rotation.x = -0.62;
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + (i / 6) * 1.8;
    const bang = mesh(k.head, sphere(0.04, 14, 10), hair, sin(a) * 0.1, 0.1 - Math.abs(a) * 0.03, cos(a) * 0.085);
    bang.scale.set(1, 0.45, 0.55);
  }
  const tuft = mesh(k.head, new T.ConeGeometry(0.025, 0.07, 10), hair, 0.02, 0.15, -0.01);
  tuft.rotation.z = -0.5;
  for (const x of [-0.13, 0.13]) mesh(k.head, sphere(0.028, 12, 10), skin, x, -0.005, 0).scale.set(0.5, 1, 0.8);
  // face
  k.eyes = [];
  k.brows = [];
  for (const x of [-0.047, 0.047]) {
    const e = mesh(k.head, sphere(0.024, 16, 12), plastic(0x2a1a14, 0.1), x, 0.0, 0.117);
    e.scale.set(0.85, 1.1, 0.5);
    mesh(e, sphere(0.0065, 8, 6), std(0xffffff, 0.2, 0, { emissive: 0xffffff, emissiveIntensity: 0.8 }), 0.007, 0.007, 0.016, false);
    k.eyes.push(e);
    const br = mesh(k.head, new T.CapsuleGeometry(0.005, 0.022, 4, 8), hair, x, 0.045, 0.118);
    br.rotation.z = PI / 2;
    k.brows.push(br);
    const ch = mesh(k.head, sphere(0.022, 12, 8), std(0xff9a9a, 0.8, 0, { transparent: true, opacity: 0.55 }), x * 1.55, -0.04, 0.1);
    ch.scale.set(1, 0.6, 0.4);
  }
  mesh(k.head, sphere(0.012, 10, 8), skin, 0, -0.022, 0.13);
  k.smile = mesh(k.head, new T.TorusGeometry(0.024, 0.0055, 8, 20, PI), std(0xb5454b, 0.5), 0, -0.05, 0.118);
  k.smile.rotation.z = PI;
  k.oh = mesh(k.head, sphere(0.018, 14, 10), std(0x8a2d33, 0.5), 0, -0.06, 0.117);
  k.oh.scale.set(0.9, 1.1, 0.4);
  // arms: shoulder pivot → upper arm → elbow pivot → forearm → hand
  k.arms = [];
  for (const sd of [-1, 1]) {
    const sh = group(k.chest, sd * 0.14, 0.235, 0);
    const up = mesh(sh, new T.CapsuleGeometry(0.036, 0.08, 6, 12), pj, 0, -0.06, 0);
    const el = group(sh, 0, -0.13, 0);
    mesh(el, new T.CapsuleGeometry(0.03, 0.06, 6, 12), skin, 0, -0.045, 0);
    mesh(el, new T.TorusGeometry(0.034, 0.01, 8, 18), std(0xff9b9b, 0.8), 0, 0.0, 0).rotation.x = PI / 2;
    const hand = mesh(el, sphere(0.036, 16, 12), skin, 0, -0.105, 0);
    hand.scale.set(0.9, 1, 0.75);
    k.arms.push({ sh, el, sd });
  }
  // legs
  k.legs = [];
  for (const sd of [-1, 1]) {
    const hp = group(k.hips, sd * 0.065, -0.05, 0);
    mesh(hp, new T.CapsuleGeometry(0.045, 0.14, 6, 12), skin, 0, -0.14, 0);
    const sock = mesh(hp, cyl(0.046, 0.046, 0.05, 16), std(0xffffff, 0.9), 0, -0.24, 0);
    const shoe = mesh(hp, rbox(0.085, 0.055, 0.13, 0.025), std(0xff6b6b, 0.5), 0, -0.285, 0.025);
    k.legs.push({ hp, sd });
  }
  k.shadow = contactShadow(k.root, 0.5, 0.42, 0.45);
  return k;
}

const POSES = {
  // [shoulderX, shoulderZ, elbowX] per arm (L,R), hips lean, head tilt
  idle: { a: [[0.1, 0.18, -0.3], [0.1, -0.18, -0.3]], lean: 0, head: 0 },
  peek: { a: [[-0.5, 0.2, -1.1], [-0.2, -0.3, -0.5]], lean: 0.18, head: 0.15 },
  giggle: { a: [[-1.4, 0.4, -1.9], [-1.4, -0.4, -1.9]], lean: 0.05, head: 0.12 },
  cheer: { a: [[0.1, 2.5, -0.2], [0.1, -2.5, -0.2]], lean: -0.08, head: -0.2 },
  panic: { a: [[-1.6, 0.9, -2.2], [-1.6, -0.9, -2.2]], lean: -0.22, head: -0.1 },
  hide: { a: [[-2.6, 0.5, -1.6], [-2.6, -0.5, -1.6]], lean: 0.32, head: 0.35 },
  point: { a: [[0.1, 0.2, -0.2], [-1.45, -0.2, -0.1]], lean: 0.05, head: 0.05 },
  push: { a: [[-1.3, 0.1, -0.3], [-1.3, -0.1, -0.3]], lean: 0.35, head: 0.1 },
};
const FACES = {
  smile: { eye: 1.1, brow: 0.045, smile: 1, oh: 0 },
  sneaky: { eye: 0.35, brow: 0.038, smile: 1, oh: 0 },
  wow: { eye: 1.35, brow: 0.06, smile: 0, oh: 1 },
  panic: { eye: 1.45, brow: 0.066, smile: 0, oh: 1.3 },
  happy: { eye: 0.3, brow: 0.055, smile: 1.35, oh: 0 },
};

function stepKid(k, dt, target) {
  k.t += dt;
  const P = POSES[k.pose] || POSES.idle,
    Fc = FACES[k.face] || FACES.smile;
  const t = k.t;
  const bounce = k.pose === 'cheer' ? Math.abs(sin(t * 7)) * 0.08 : k.pose === 'panic' ? Math.abs(sin(t * 11)) * 0.025 : 0;
  k.root.position.y = damp(k.root.position.y, bounce, 14, dt);
  k.arms.forEach((a, i) => {
    const [sx, sz, ex] = P.a[i];
    const wig = k.pose === 'cheer' ? sin(t * 7 + i * PI) * 0.35 : k.pose === 'giggle' ? sin(t * 9) * 0.08 : sin(t * 1.5 + i) * 0.05;
    a.sh.rotation.x = damp(a.sh.rotation.x, sx, 9, dt);
    a.sh.rotation.z = damp(a.sh.rotation.z, sz + wig * (k.pose === 'cheer' ? 0.6 : 0.2), 9, dt);
    a.el.rotation.x = damp(a.el.rotation.x, ex, 9, dt);
  });
  k.hips.rotation.x = damp(k.hips.rotation.x, P.lean * 0.4, 6, dt);
  k.chest.rotation.x = damp(k.chest.rotation.x, P.lean * 0.6 + sin(t * 2) * 0.015, 6, dt);
  k.chest.rotation.z = damp(k.chest.rotation.z, k.pose === 'giggle' ? sin(t * 8) * 0.06 : 0, 6, dt);
  k.head.rotation.x = damp(k.head.rotation.x, P.head, 6, dt);
  // keep the head turned toward what matters
  if (target) {
    const wp = k.root.getWorldPosition(V3());
    const yaw = Math.atan2(target.x - wp.x, target.z - wp.z) - k.root.rotation.y;
    k.neck.rotation.y = damp(k.neck.rotation.y, clamp(yaw, -0.55, 0.55), 4, dt);
    k.neck.rotation.x = damp(k.neck.rotation.x, -0.12, 4, dt);
  }
  const blink = (t % 3.3) < 0.12 ? 0.1 : 1;
  k.eyes.forEach((e) => (e.scale.y = damp(e.scale.y, Fc.eye * blink, 20, dt)));
  k.brows.forEach((b) => (b.position.y = damp(b.position.y, Fc.brow, 10, dt)));
  k.smile.scale.setScalar(damp(k.smile.scale.x, Fc.smile + 1e-3, 10, dt));
  k.oh.scale.setScalar(damp(k.oh.scale.x, Fc.oh * (1 + 0.1 * sin(t * 12)) + 1e-3, 10, dt));
  k.oh.scale.z = 0.4;
  k.legs.forEach((l, i) => (l.hp.rotation.x = damp(l.hp.rotation.x, k.pose === 'panic' ? sin(t * 11 + i * PI) * 0.35 : k.pose === 'hide' ? -1.45 : 0, 8, dt)));
  k.hips.position.y = damp(k.hips.position.y, k.pose === 'hide' ? 0.1 : 0.31, 6, dt);
}
