'use strict';
// A front-loading washer. The cabinet is one extrusion with the drum tunnel
// cut through it, so the stainless drum, water and foam sit inside a real
// opening behind a hinged glass door.
const MW = 0.6,
  MH = 0.86,
  MD = 0.6,
  DOOR_Y = 0.43,
  HOLE_R = 0.185,
  DRUM_R = 0.178;

function waterMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      level: { value: -1 },
      time: { value: 0 },
      slosh: { value: 0 },
      color: { value: new T.Color(0x9fd3ef) },
      foam: { value: new T.Color(0xffffff) },
      opacity: { value: 0.62 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `
      varying vec2 vUv; uniform float level, time, slosh, opacity; uniform vec3 color, foam;
      void main(){
        float r = length(vUv);
        if (r > ${DRUM_R.toFixed(3)}) discard;
        float wave = sin(vUv.x*38.0 + time*5.0)*0.006 + sin(vUv.x*17.0 - time*3.1)*0.008 + vUv.x*slosh;
        float surf = level + wave;
        if (vUv.y > surf) discard;
        float d = surf - vUv.y;
        float edge = smoothstep(0.0, 0.018, d);
        vec3 c = mix(foam, color, edge);
        float depth = clamp(d*4.0, 0.0, 1.0);
        c *= mix(1.0, 0.72, depth);
        float rim = smoothstep(${(DRUM_R - 0.02).toFixed(3)}, ${DRUM_R.toFixed(3)}, r);
        gl_FragColor = vec4(c*(1.0-rim*0.4), opacity*mix(0.65,1.0,depth) );
        #include <colorspace_fragment>
      }`,
  });
}

function buildMachine(scene) {
  const m = {};
  m.base = group(scene, MACHINE_HOME.x, MACHINE_HOME.y, MACHINE_HOME.z);
  m.tilt = group(m.base, MW / 2, 0, 0);
  m.frame = group(m.tilt, -MW / 2, 0, 0);
  m.body = group(m.frame);

  const enamel = phys(0xfbfaf7, 0.32, { clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.9 });
  m.enamel = enamel;
  // cabinet: rounded outline with the drum hole, extruded through the depth
  const b = 0.028;
  const s = new T.Shape();
  const w = MW - 2 * b,
    h = MH - 2 * b,
    r = 0.03;
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const hole = new T.Path();
  hole.absarc(0, DOOR_Y - MH / 2, HOLE_R + b, 0, TAU, true);
  s.holes.push(hole);
  const cab = new T.ExtrudeGeometry(s, {
    depth: MD - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 40,
  });
  cab.translate(0, MH / 2, -(MD - 2 * b) / 2);
  mesh(m.body, cab, enamel);
  // a slightly darker plinth strip along the bottom
  mesh(m.body, rbox(MW - 0.02, 0.06, 0.02, 0.008), std(0xe4e2dc, 0.5), 0, 0.045, MD / 2 - 0.001);
  // feet
  for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]])
    mesh(m.body, cyl(0.028, 0.032, 0.03, 14), std(0x55575c, 0.5), x, -0.012, z);

  // chrome bezel around the opening and the rubber gasket
  const chrome = std(0xf2f4f7, 0.16, 1, { envMapIntensity: 1.25 });
  const bez = mesh(m.body, new T.TorusGeometry(HOLE_R + 0.03, 0.012, 14, 64), std(0xdfe3e8, 0.25, 0.6), 0, DOOR_Y, MD / 2 + 0.002);
  const gasket = mesh(m.body, new T.TorusGeometry(HOLE_R - 0.004, 0.02, 16, 64), std(0x3a3d42, 0.78), 0, DOOR_Y, MD / 2 - 0.03);
  m.gasket = gasket;

  // drum
  m.drum = group(m.body, 0, DOOR_Y, -0.02);
  const drumTex = tex(drumCanvas(), 4, 2);
  const drumM = std(0xffffff, 0.35, 0.85, { map: drumTex, side: T.BackSide, envMapIntensity: 0.8 });
  const dc = mesh(m.drum, cyl(DRUM_R, DRUM_R, 0.5, 48, true), drumM, 0, 0, 0, false);
  dc.rotation.x = PI / 2;
  const back = mesh(m.drum, new T.CircleGeometry(DRUM_R, 48), std(0xc6cad0, 0.3, 0.9, { map: drumTex }), 0, 0, -0.245, false);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    const lifter = mesh(m.drum, rbox(0.035, 0.03, 0.42, 0.012), std(0xd7dbe0, 0.3, 0.8), cos(a) * (DRUM_R - 0.018), sin(a) * (DRUM_R - 0.018), 0, false);
    lifter.rotation.z = a + PI / 2;
  }
  const hub = mesh(m.drum, cyl(0.03, 0.04, 0.02, 24), std(0xb9bec5, 0.25, 0.9), 0, 0, -0.238, false);
  hub.rotation.x = PI / 2;
  for (let i = 0; i < 3; i++) {
    const spoke = mesh(m.drum, rbox(0.02, DRUM_R * 0.9, 0.01, 0.004), std(0xaab0b8, 0.3, 0.9), 0, 0, -0.24, false);
    spoke.rotation.z = (i / 3) * TAU;
    spoke.geometry = spoke.geometry.clone().translate(0, DRUM_R * 0.45, 0);
  }
  // the content group does not rotate with the drum; tumbling is computed
  m.inner = group(m.body, 0, DOOR_Y, -0.02);
  // water surface seen through the door
  m.water = waterMaterial();
  const wdisc = new T.Mesh(new T.CircleGeometry(DRUM_R, 48), m.water);
  wdisc.renderOrder = 3;
  put(m.body, wdisc, 0, DOOR_Y, 0.16);
  m.waterLevel = -DRUM_R - 0.01;
  // foam inside the drum
  const FN = 110;
  m.foamMat = std(0xffffff, 0.5, 0, { emissive: 0x222222, envMapIntensity: 0.6 });
  m.drumFoam = new T.InstancedMesh(sphere(1, 12, 9), m.foamMat, FN);
  m.drumFoam.castShadow = false;
  m.drumFoam.frustumCulled = false;
  m.foamSeeds = [];
  for (let i = 0; i < FN; i++) {
    const a = rr(0, TAU),
      rad = Math.sqrt(rand()) * (DRUM_R - 0.02);
    m.foamSeeds.push({ x: cos(a) * rad, y: sin(a) * rad, z: rr(0.02, 0.19), r: rr(0.018, 0.042), ph: rr(0, TAU) });
  }
  m.foamSeeds.sort((p, q) => p.y - q.y);
  for (let i = 0; i < FN; i++) m.drumFoam.setColorAt(i, new T.Color(1, 1, 1));
  put(m.body, m.drumFoam, 0, DOOR_Y, -0.02);

  // door on a hinge at the left of the opening
  m.doorPivot = group(m.body, -(HOLE_R + 0.035), DOOR_Y, MD / 2 + 0.02);
  const door = group(m.doorPivot, HOLE_R + 0.035, 0, 0);
  m.door = door;
  const ringProfile = [
    [HOLE_R - 0.012, -0.006],
    [HOLE_R + 0.004, 0.018],
    [HOLE_R + 0.03, 0.026],
    [HOLE_R + 0.046, 0.014],
    [HOLE_R + 0.048, -0.004],
  ];
  const ring = mesh(door, slathe(ringProfile, 64, 24), std(0xe9ecef, 0.2, 0.55, { envMapIntensity: 1.2 }));
  ring.rotation.x = PI / 2;
  const inner = mesh(door, new T.TorusGeometry(HOLE_R - 0.01, 0.012, 12, 60), std(0x2c2f35, 0.4, 0.2), 0, 0, 0.0);
  // glass bowl bulging into the drum
  const glassG = new T.SphereGeometry(0.3, 48, 16, 0, TAU, 0, Math.asin((HOLE_R - 0.008) / 0.3));
  const glassM = phys(0xdfeef5, 0.03, {
    transparent: true,
    opacity: 0.2,
    envMapIntensity: 1.8,
    depthWrite: false,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    side: T.DoubleSide,
  });
  m.glassM = glassM;
  const glass = mesh(door, glassG, glassM, 0, 0, 0.3 * Math.cos(Math.asin((HOLE_R - 0.008) / 0.3)) + 0.004, false);
  glass.rotation.x = PI / 2;
  glass.scale.y = -1;
  glass.renderOrder = 5;
  const handle = mesh(door, rbox(0.03, 0.1, 0.03, 0.012), std(0xcfd4da, 0.22, 0.8), HOLE_R + 0.03, 0, 0.03);
  // door hinge blocks
  for (const dy of [-0.09, 0.09]) mesh(m.body, rbox(0.03, 0.04, 0.03, 0.008), std(0xcfd4da, 0.3, 0.7), -(HOLE_R + 0.045), DOOR_Y + dy, MD / 2 + 0.01);
  m.doorOpen = 1;
  m.doorTarget = 1;

  // control strip
  const panelM = std(0xe9ebee, 0.32, 0.2, { envMapIntensity: 0.9 });
  const panelY = 0.775;
  mesh(m.body, rbox(MW - 0.03, 0.14, 0.02, 0.008), panelM, 0, panelY, MD / 2 + 0.004);
  // detergent drawer
  m.drawer = mesh(m.body, rbox(0.17, 0.085, 0.03, 0.01), std(0xf7f7f5, 0.3), -0.18, panelY, MD / 2 + 0.013);
  mesh(m.drawer, rbox(0.08, 0.016, 0.01, 0.006), std(0xa9aeb5, 0.4), 0, -0.025, 0.013);
  // LED meter: lights up with each item that should not go in
  m.leds = [];
  for (let i = 0; i < 5; i++) {
    const led = mesh(m.body, new T.CapsuleGeometry(0.0055, 0.012, 4, 8), std(0x331111, 0.3, 0, { emissive: 0x000000 }), -0.045 + i * 0.024, panelY + 0.02, MD / 2 + 0.016, false);
    led.rotation.z = PI / 2;
    m.leds.push(led);
  }
  // cycle progress lights (below the meter)
  m.prog = [];
  for (let i = 0; i < 5; i++) {
    const l = mesh(m.body, sphere(0.005, 10, 8), std(0x224433, 0.3, 0, { emissive: 0x000000 }), -0.045 + i * 0.024, panelY - 0.025, MD / 2 + 0.016, false);
    m.prog.push(l);
  }
  // dial
  m.dialPos = V3(0.175, panelY, MD / 2 + 0.018);
  m.dial = group(m.body, m.dialPos.x, m.dialPos.y, m.dialPos.z);
  const knob = mesh(m.dial, slathe([[0.001, 0.0], [0.048, 0.0], [0.05, 0.01], [0.047, 0.026], [0.04, 0.034], [0.001, 0.036]], 40, 20), chrome);
  knob.rotation.x = PI / 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    const rib = mesh(m.dial, new T.BoxGeometry(0.006, 0.006, 0.026), std(0xd6dade, 0.2, 0.9), cos(a) * 0.048, sin(a) * 0.048, 0.013, false);
    rib.rotation.z = a;
  }
  m.dialCap = mesh(m.dial, cyl(0.036, 0.036, 0.006, 32), std(0xf9f9f9, 0.35, 0.1), 0, 0, 0.036);
  m.dialCap.rotation.x = PI / 2;
  m.pointer = mesh(m.dial, rbox(0.008, 0.028, 0.006, 0.003), std(0xff6a3d, 0.4, 0, { emissive: 0x551a0a }), 0, 0.02, 0.04, false);
  // arc of 9 lights around the dial, 270 degrees clockwise from lower left
  m.dots = [];
  for (let i = 0; i < 9; i++) {
    const a = PI * 1.25 - (i / 8) * PI * 1.5;
    const d = mesh(m.body, sphere(0.0055, 10, 8), std(0x444444, 0.35, 0, { emissive: 0x000000 }), m.dialPos.x + cos(a) * 0.063, m.dialPos.y + sin(a) * 0.063, MD / 2 + 0.016, false);
    m.dots.push(d);
  }
  // glow ring that pulses when the dial can be turned
  m.dialGlow = mesh(m.body, new T.TorusGeometry(0.058, 0.004, 8, 48), new T.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0 }), m.dialPos.x, m.dialPos.y, MD / 2 + 0.02, false);
  // sticker: a toy inside a red "no" circle
  const sticker = mesh(m.body, new T.CircleGeometry(0.042, 32), std(0xffffff, 0.5, 0, { map: tex(stickerCanvas()) }), 0.2, 0.62, MD / 2 + 0.003, false);
  // folded towel on top of the machine
  const towel = mesh(m.body, rbox(0.26, 0.05, 0.2, 0.022), std(0xffffff, 0.95, 0, { map: tex(fabricCanvas('#f7c6b8', '#ffffff'), 2, 2) }), -0.1, MH + 0.025, 0.02);
  towel.rotation.y = 0.15;
  const duckTop = group(m.body, 0.17, MH, -0.05);
  // drain hose curling from the back to the tray
  const hose = mesh(m.body, tube([[0.2, 0.7, -0.3], [0.24, 0.74, -0.36], [0.28, 0.5, -0.36], [0.3, 0.15, -0.34], [0.32, 0.03, -0.3]], 0.016, 30, 10), std(0x9aa3ad, 0.5));
  // supply hose to the wall tap
  mesh(m.body, tube([[-0.2, 0.83, -0.29], [-0.2, 0.95, -0.36], [0.0, 1.0, -0.38], [0.15, 1.08, -0.39], [0.35, 1.18, -0.4]], 0.012, 30, 8).translate(-0.35, 0, 0).translate(0.35, 0, 0), std(0xe8ecef, 0.4));

  contactShadow(m.frame, 0.85, 0.8, 0.5, 0.004);
  m.shadowCatch = m.frame.children[m.frame.children.length - 1];

  m.dialTurn = 0;
  m.drumAngle = 0;
  m.omega = 0;
  m.foamLevel = 0;
  m.shakeT = 0;
  m.hop = 0;
  return m;
}

function setDial(m, t, glow) {
  m.dialTurn = t;
  m.dial.rotation.z = -t * PI * 1.5;
  m.dots.forEach((d, i) => {
    const on = t >= i / 8 - 0.02 && t > 0.01;
    const hot = i / 8;
    const c = new T.Color().setHSL(mix(0.33, 0.0, hot), 0.95, 0.5);
    d.material.emissive.copy(on ? c : new T.Color(0x000000));
    d.material.color.copy(on ? c : new T.Color(0x3a3a3a));
  });
  m.dialGlow.material.opacity = glow;
}
function setMeter(m, n) {
  m.leds.forEach((l, i) => {
    const on = i < n;
    l.material.emissive.setHex(on ? (i < 2 ? 0xff9a1a : 0xff2a2a) : 0x000000);
    l.material.color.setHex(on ? 0xffb38a : 0x3a1a1a);
  });
}
function setProgress(m, f, blink) {
  m.prog.forEach((l, i) => {
    const on = f > i / 5 || (blink && Math.floor(blink * 4) % 2 === 0 && f >= i / 5 - 0.01);
    l.material.emissive.setHex(on ? 0x35e07a : 0x000000);
    l.material.color.setHex(on ? 0x9affc1 : 0x224433);
  });
}

// Updates the visual parts of the drum from the machine's state variables.
const _fm = new T.Matrix4(),
  _fq = new T.Quaternion(),
  _fs = new T.Vector3(),
  _fp = new T.Vector3();
function drawDrum(m, time, foamColor) {
  m.drum.rotation.z = m.drumAngle;
  m.water.uniforms.level.value = m.waterLevel;
  m.water.uniforms.time.value = time;
  m.water.uniforms.slosh.value = clamp(m.omega * 0.006, 0, 0.12) * sin(time * 1.3);
  const N = m.foamSeeds.length;
  const fill = clamp(m.foamLevel, 0, 1.25);
  const show = Math.round(clamp(fill / 1.05) * N);
  const swirl = m.drumAngle * 0.35;
  for (let i = 0; i < N; i++) {
    const f = m.foamSeeds[i];
    let k = i < show ? 1 : 0;
    const a = Math.atan2(f.y, f.x) + swirl * (0.5 + (i % 5) * 0.1),
      rad = Math.hypot(f.x, f.y);
    const press = clamp(fill - 1, 0, 0.25) * 4;
    _fp.set(cos(a) * rad, sin(a) * rad, f.z + press * 0.03);
    const s = f.r * k * (1 + 0.12 * sin(time * 3 + f.ph)) * (1 + press * 0.35);
    _fs.setScalar(Math.max(s, 1e-5));
    _fm.compose(_fp, _fq, _fs);
    m.drumFoam.setMatrixAt(i, _fm);
    if (foamColor) m.drumFoam.setColorAt(i, foamColor);
  }
  m.drumFoam.instanceMatrix.needsUpdate = true;
  if (foamColor) m.drumFoam.instanceColor.needsUpdate = true;
  m.doorPivot.rotation.y = -m.doorOpen * 1.85;
}
