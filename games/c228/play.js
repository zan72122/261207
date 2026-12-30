'use strict';
const canvas = document.querySelector('#play');
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(29, 1, 0.25, 75);
scene.background = new T.Color(0x472144);
scene.add(new T.HemisphereLight(0xfff5ff, 0xffb7a7, 1.35));
const key = put(scene, new T.DirectionalLight(0xffefd6, 2.0), -4.8, 9, 6);
key.castShadow = true;
key.shadow.mapSize.set(1536, 1536);
Object.assign(key.shadow.camera, { left: -8, right: 8, bottom: -6, top: 6, near: 0.5, far: 24 });
key.shadow.normalBias = 0.021;
key.shadow.bias = -0.00023;
put(scene, new T.DirectionalLight(0xfff3dc, 2.55), 3, 5, -4.8);
put(scene, new T.DirectionalLight(0xffeee8, 0.47), 1, 1.1, 6.5);
backdrop(scene);
velvet(scene);
boards(scene);
const actors = stations.map((x, i) => {
  const actor = child(scene, i);
  actor.suit = makeSuit(actor, i);
  actor.shadow = shade(scene, x, 0.012, 0.02, 1.13, 0.8, 0.6);
  if (i) {
    actor.flaps = door(scene, x);
    actor.pillow = pillow(scene, x, pillowColors[i - 1]);
    actor.contact = shade(scene, x, -2.029, 2.012, 0.71, 0.48, 0.53);
    shade(scene, x, -2.829, 1.89, 1.36, 1.182, 0.68);
    actor.lever = lever(scene, x);
    actor.lever.arm.rotation.x = -0.21;
    actor.lever.contact = shade(scene, x, 0.007, 1.859, 1.01, 0.56);
  }
  return actor;
});
const hero = actors[0],
  percussion = toyDrum(scene),
  night = nightCloth(scene);
let width, height, dist;
function resize() {
  width = innerWidth;
  height = innerHeight;
  camera.aspect = width / height;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(2850000 / (width * height))));
  renderer.setSize(width, height, false);
  dist = Math.max(18.37, 26.32 / camera.aspect);
  camera.updateProjectionMatrix();
  layoutTrim();
}
addEventListener('resize', resize);
resize();
const flower = makeFlower(scene),
  glove = makeHand(scene);
particles(scene);
const sparkles = Array.from({ length: 5 }, () => star(scene, 0xfff2a1, 0, 0, 0, 1, 'lit', 4));
const ribbon = group(hero.doll, 0, 1.071, 0.822);
heart(ribbon, gold, 0, 0, 0, 0.179);
heart(ribbon, 0xff3558, 0, 0.01, 0.045, 0.134, 'gloss');
bake(ribbon);
const lens = { yaw: 0, tilt: 0, follow: 0, walk: 0 };
const ending = ['IN_HAND', 'IN_HAIR', 'ON_FLOOR'];
let game,
  pointer = null;
function reset() {
  pointer = null;
  game = {
    mode: 'PLAY',
    time: 0,
    order: [],
    awards: [],
    queue: [],
    active: null,
    lead: 0,
    phase: 0,
    march: 0,
    turn: 0,
    result: null,
    applause: -10,
    overview: false,
    wide: 0,
    drag: 0,
    burst: 0,
    lastInput: 0,
  };
  Object.assign(lens, { yaw: 0, tilt: 0, follow: 0, walk: 0 });
  for (const a of actors) {
    Object.assign(a, {
      state: 'ON_STAGE',
      pull: 0,
      flap: 0,
      vy: 0,
      flight: 0,
      seat: 0,
      impact: 0,
      level: 0,
      phase: a.i * 1.313 + 0.716,
      role: 'WORN',
      height: 0,
    });
    a.doll.add(a.suit.wrap);
    a.suit.wrap.position.set(0, 0, 0);
    a.suit.wrap.scale.setScalar(1);
    a.suit.wrap.rotation.set(0, 0, 0);
    a.suit.coat.scale.setScalar(1);
    a.suit.coat.position.set(0, 0, 0);
    a.suit.hat.position.set(0, 2.02, 0.04);
    a.suit.hat.scale.setScalar(1);
    a.suit.hat.rotation.set(0, 0, 0);
    a.root.position.set(stations[a.i], 0, 0);
    a.root.scale.setScalar(1);
    a.doll.rotation.set(0, 0, 0);
    if (a.i) a.lever.arm.visible = true;
  }
  for (const d of dust) d.o.visible = false;
  flower.visible = glove.visible = false;
}
reset();
// 指を離した順で一人ずつ進める。つまみを動かした長さは可否の条件にしない。
function reserve(a, travel) {
  if (game.mode !== 'PLAY' || a.state !== 'ON_STAGE') return;
  a.pull = travel;
  a.state = 'LATCHED';
  game.queue.push(a);
  sound.make(246, 87, 0.136, 0.2);
  sound.make(720, 2, 0.075, 0.27, 0, true);
}
function releaseCostume(a) {
  a.role = 'FLYING';
  a.flight = 0;
  a.pickup = a.phase;
  a.suit.wrap.updateWorldMatrix(true, true);
  scene.attach(a.suit.wrap);
  a.from = a.suit.wrap.position.clone();
  a.initialRotation = a.suit.wrap.quaternion.clone();
  sound.make(274, 1203, 0.35, 0.07);
}
function dress(a) {
  const { hat, coat, wrap } = a.suit;
  hero.doll.add(wrap);
  wrap.position.set(0, 0, 0);
  wrap.rotation.set(0, 0, 0);
  wrap.scale.setScalar(1);
  game.order.push(a.i);
  a.level = game.order.length;
  const d = a.level - 1;
  // Each upper hem ends higher, exposing every earlier layer.
  const width = [0, 0.63, 0.554, 0.782, 0.555][a.i];
  coat.scale.set((0.628 + d * 0.077) / width, 0.996 - 0.167 * d, (0.646 + d * 0.108) / width);
  coat.position.y = -0.079 + 0.219 * d;
  if (a.i === 1) {
    hat.position.set(-0.534, 2.51, -0.263);
    hat.scale.setScalar(0.79);
    hat.rotation.z = 0.245;
  }
  if (a.i === 2) {
    hat.position.set(0.588, 2.43, 0.382);
    hat.scale.setScalar(0.91);
    hat.rotation.z = -0.204;
  }
  if (a.i === 3) {
    hat.position.set(-0.14, 2.08, 0.563);
    hat.scale.setScalar(1.11);
    hat.rotation.z = 0.087;
  }
  if (a.i === 4) {
    hat.position.set(0.023, 2.19, -0.315);
    hat.scale.set(1.183, 1.24, 1.024);
  }
  a.role = 'LAYER';
  game.lead = a.i;
  // 脱いだ瞬間の踊りの位相から再開する。
  game.phase = a.pickup;
  game.burst = 1;
  sound.make(924, 288, 0.143, 0.127);
  sound.make(333, 118, 0.16, 0.139, 0.065);
}
// レバー → 床板 → 落下・衣装の飛行 → 着地と着替えの両方を確認 → 拍手。
function advanceTrap(a, dt) {
  if (a.state === 'LATCHED') {
    a.pull = clamp(a.pull + dt * 5.37);
    if (a.pull >= 1 && game.active === a) {
      a.state = 'OPENING';
      sound.make(159, 47, 0.255, 0.24);
      sound.make(290, 1, 0.14, 0.21, 0, true);
    }
  }
  if (a.state === 'OPENING') {
    a.flap = clamp(a.flap + dt * 3.6);
    if (a.flap > 0.789) {
      releaseCostume(a);
      a.state = 'FALLING';
      a.vy = -0.68;
    }
  }
  if (a.state === 'FALLING') {
    a.flap = clamp(a.flap + dt * 4);
    a.vy -= dt * 10.93;
    a.height += a.vy * dt;
    if (a.height <= -2.132) {
      a.height = -2.132;
      a.impact = Math.min(1, -a.vy / 6);
      a.state = 'SEATED';
      sound.make(141, 57, 0.36, 0.27);
      sound.make(571, 0.69, 0.38, 0.28, 0, true);
      spray(v(stations[a.i], -1.78, 2.33), 'puff');
    }
  }
  if (a.state === 'SEATED') {
    a.seat += dt;
    if (a.seat > 0.15) a.flap = clamp(a.flap - dt * 2.43);
  }
  if (a.role === 'FLYING') {
    const outfit = a.suit.wrap;
    a.flight = clamp(a.flight + dt / (1.195 + a.i * 0.076));
    const u = a.flight,
      t = smooth((u - 0.146) / 0.819);
    const arc = sin(PI * u);
    outfit.position.lerpVectors(a.from, hero.root.position, t);
    outfit.position.y += arc * (2.752 + 0.226 * t);
    outfit.position.z += 1.78 * arc;
    outfit.scale.setScalar(1 - 0.459 * Math.pow(arc, 0.78));
    outfit.quaternion.copy(a.initialRotation).slerp(hero.doll.quaternion, t);
    outfit.rotateZ(arc * 0.357 * sin(u * TAU + 0.334));
    outfit.rotateY(smooth(u) * TAU);
    if (a.flight === 1 && outfit.position.distanceTo(hero.root.position) < 0.1) dress(a);
  }
  if (a.role === 'LAYER' && a.state === 'SEATED' && !a.flap && game.awards.length < a.level) {
    game.awards.push(game.time);
    game.applause = game.time;
    sound.clap();
    spray(v(hero.root.position.x, 1.882, 0.93), 'clap');
  }
  if (
    game.active === a &&
    a.role === 'LAYER' &&
    game.awards.length === a.level &&
    game.time - game.applause > 1.72
  ) {
    game.active = null;
    if (game.order.length === 4) game.mode = 'MARCH';
  }
}
// OFFER でだけ判定する。3通りの座標とブラウザでの到達結果は TRACE.md に記録。
function classifyFlower(dy, h) {
  if (dy <= -0.085 * h) return 'IN_HAIR';
  if (dy >= 0.085 * h) return 'ON_FLOOR';
  return 'IN_HAND';
}
function offer(dy) {
  if (game.mode !== 'OFFER') return;
  game.result = classifyFlower(dy, height);
  game.mode = 'TURN';
  game.turn = 0;
  game.origin = flower.position.clone();
  game.drag = 0;
  sound.make(1010, 1.22, 0.41, 0.172, 0, true);
}
function advance(dt) {
  game.time += dt;
  game.burst = Math.max(0, game.burst - dt * 1.43);
  game.phase += dt * 3.43;
  if (game.mode === 'PLAY') {
    if (!game.active && game.queue.length) game.active = game.queue.shift();
    for (const a of actors.slice(1)) {
      if (a.state === 'ON_STAGE' || a.state === 'LATCHED' || a.state === 'OPENING') a.phase += dt * 3.43;
      advanceTrap(a, dt);
    }
  }
  if (game.mode === 'MARCH') {
    game.march = clamp(game.march + dt * 0.469);
    hero.root.position.x = mix(stations[0], 0, smooth(game.march));
    hero.root.position.z = 0.31 * sin(game.march * PI);
    if (game.march === 1) {
      game.mode = 'OFFER';
      game.lastInput = game.time;
      sound.make(431, 815, 0.27, 0.14);
    }
  }
  if (game.mode === 'TURN') {
    game.turn = clamp(game.turn + dt * 0.724);
    if (game.turn === 1) {
      game.mode = game.result;
      if (game.mode === 'ON_FLOOR') {
        sound.make(175, 46, 0.46, 0.22);
        spray(flower.position, 'drop');
      } else {
        game.applause = game.time;
        sound.clap();
        spray(v(0, 2, 1.29), 'win');
      }
    }
  }
  const damping = 1 - Math.exp(-dt * 4.83);
  game.wide = mix(game.wide, game.overview ? 1 : 0, damping);
  const a = game.active;
  let target = 0;
  if (a?.role === 'FLYING') target = smooth((a.flight - 0.373) / 0.628);
  if (a?.role === 'LAYER') target = 1 - smooth((game.time - game.applause - 1.07) / 0.646);
  if (game.mode !== 'PLAY' || game.awards.length === 4) target = 1;
  lens.follow = mix(lens.follow, target, 1 - Math.exp(-dt * 6.5));
  lens.walk = mix(lens.walk, smooth(game.march), damping);
  if (pointer?.kind !== 'orbit' && game.time - game.lastInput > 1.5 && !ending.includes(game.mode)) {
    lens.yaw *= 1 - damping * 0.43;
    lens.tilt *= 1 - damping * 0.43;
  }
  drift(dt);
}
function gesture(role, t) {
  const b = sin(t),
    k = cos(t);
  switch (role) {
    case 0:
      return [1.83 + b * 0.072, 1.83 - b * 0.072, 0, 0.014 * b, 0.031 * b];
    case 1:
      return [1.21 + 0.65 * b, 1.21 + 0.65 * b, 0.231 * Math.max(k, 0) ** 2, 0.11 * b, 0.08 * k];
    case 2:
      return [0.64 + 0.26 * k, 1.77 + 0.47 * b, 0.026 * (1 + b), -0.211 + 0.226 * b, -0.065 + 0.127 * k];
    case 3:
      return [1.37 + 0.83 * b, 1.37 - 0.83 * b, 0.055 * (1 + k), 0.37 * b, 0.136 * b];
    default:
      return [1.89 - 0.48 * k, 1.89 + 0.48 * k, 0.121 * Math.max(b, 0), 0.203 * k, -0.151 * b];
  }
}
function pose(a) {
  const i = a.i,
    t = game.time,
    down = a.state === 'SEATED',
    fall = a.state === 'FALLING';
  const { doll, joint, root, eyes, happy, feet, arms } = a;
  const lead = i || game.lead;
  const p = i ? a.phase : game.phase;
  const g = gesture(lead, p),
    motion = game.mode;
  let [l, r, bounce, yaw, roll] = g,
    forward = 0.17,
    tilt = 0,
    step = 0;
  let joy = false;
  if (!i) {
    const jump = sin(game.burst * PI * 1.78) * game.burst;
    bounce += jump * 0.169;
    joy = game.burst > 0.29;
    if (!lead) forward = 0.67;
    if (motion === 'MARCH') {
      yaw = 0.63;
      step = sin(game.march * PI * 14);
      bounce = 0.121 * Math.abs(step);
      l = 1 + step * 0.7;
      r = 1 - step * 0.7;
      roll = 0.111 * step;
    } else if (motion !== 'PLAY') {
      const u = game.turn,
        turn = smooth(u / 0.862),
        miss = game.result === 'ON_FLOOR';
      const prince = actors[2].suit.hat,
        princess = actors[3].suit.hat;
      prince.scale.setScalar(mix(1.12, 0.747, turn));
      prince.position.set(mix(0.387, 0.612, turn), mix(2.278, 2.565, turn), 0.389);
      princess.scale.setScalar(mix(0.718, 1.201, turn));
      princess.position.set(mix(-0.331, -0.094, turn), mix(2.422, 2.086, turn), 0.581);
      yaw = 0.475 + (TAU - 0.867) * turn;
      bounce = 0.16 * sin(u * PI) + 0.026 * (1 + sin(t * 3.3));
      roll = 0.061 * sin(t * 3.46);
      l = mix(0.66, 1.382, turn) + 0.41 * sin(PI * turn);
      r = mix(1.46, 0.626, turn) + 0.41 * sin(PI * turn);
      forward = 0.44;
      if (miss) {
        tilt = 0.266 * turn;
        l -= turn * 0.42;
      }
      if (motion === 'IN_HAIR') {
        r = 2.07 + 0.29 * sin(t * 5.45);
        l = 1.83;
      }
      joy = !miss && u > 0.59 && sin(t * 3) > 0.09;
    }
    ribbon.visible = game.order.length > 0;
    ribbon.position.z = 0.644 + game.order.length * 0.087;
  }
  const fallAmount = clamp(-a.height / 2.132);
  if (fall || down) {
    root.scale.setScalar(1 - 0.474 * smooth(fallAmount));
    root.position.z = 2.07 * smooth((fallAmount - 0.25) / 0.75);
    l = 1.47 + 0.225 * sin(t * 4 + i);
    r = 2.17 + 0.445 * sin(t * 8 + i);
    forward = 0.52;
    yaw = -stations[i] * 0.035;
    roll = 0.106 * sin(t * 4 + i);
    tilt = -0.108;
    bounce = down ? -0.154 * sin(a.seat * 15) * Math.exp(-a.seat * 4) : 0;
    joy = fall || a.seat < 0.43 || sin(t * 2.631 + i) > 0.376;
  }
  doll.rotation.set(tilt, yaw - stations[i] * 0.013 * (i ? 1 : 0), roll * 0.57, 'YXZ');
  doll.position.y = bounce;
  root.position.y = a.height;
  joint.rotation.z = roll * 0.64;
  joint.rotation.y = 0.065 * sin(p * 0.83);
  if (a.role === 'WORN') a.suit.hat.rotation.z = joint.rotation.z * 0.7;
  for (let j = 0; j < 2; j++) {
    const s = j ? 1 : -1,
      angle = j ? r : l;
    arms[j].rotation.set(-forward, 0, s * angle, 'ZXY');
    feet[j].rotation.x = -0.045 - Math.max(0, s * step) * 0.64;
  }
  eyes.visible = !joy;
  happy.visible = joy;
  eyes.scale.y = 1 - 0.93 * clamp(1 - Math.abs(((t + i * 0.729) % 3.73) - 0.106) / 0.078);
  a.shadow.position.x = root.position.x;
  a.shadow.position.z = root.position.z;
  a.shadow.visible = !down && !fall && a.flap < 0.13;
  a.shadow.material.uniforms.strength.value = 0.66 - clamp(bounce) * 1.3;
  if (!i) return;
  const depress = down ? Math.max(0, solitaryImpact(a)) : 0;
  a.pillow.scale.set(1 + 0.084 * depress, 1 - 0.43 * depress, 1 + 0.093 * depress);
  a.pillow.position.y = -2.46 - 0.085 * depress;
  a.contact.visible = down;
  a.contact.position.y = -2.029 - 0.134 * depress;
  const hand = pointer?.a === a ? pointer.pull : 0;
  const pull = Math.max(hand, a.pull);
  a.lever.arm.rotation.x = -0.182 + 1.55 * smooth(pull) + 0.069 * sin(t * 3 + i) * (1 - pull);
  a.lever.arm.position.y = 0.23 - 0.779 * smooth((fallAmount - 0.18) / 0.63);
  a.lever.arm.visible = fallAmount < 0.78;
  a.lever.base.position.y = -0.184 * fallAmount;
  a.lever.base.scale.setScalar(1 - 0.986 * smooth(fallAmount));
  a.lever.base.visible = fallAmount < 0.92;
  a.lever.contact.visible = fallAmount < 0.5;
  a.flaps[0].rotation.z = -1.476 * smooth(a.flap);
  a.flaps[1].rotation.z = 1.476 * smooth(a.flap);
}
function solitaryImpact(a) {
  return a.impact * sin(a.seat * 15) * Math.exp(-3.1 * a.seat);
}
function aim() {
  const follow = lens.follow * (1 - game.wide),
    end = lens.walk;
  const yaw = mix(0.068 + 0.014 * sin(game.time * 0.37), mix(-0.318, 0.063, end), follow) + lens.yaw;
  const angle = mix(0.196, 0.115, follow) + lens.tilt;
  const center = v(hero.root.position.x * follow, 0.83 + 1.013 * follow, 0.21 * follow);
  const rad = dist * (1 - follow * 0.363);
  camera.position
    .copy(center)
    .add(v(sin(yaw) * cos(angle), sin(angle), cos(yaw) * cos(angle)).multiplyScalar(rad));
  camera.lookAt(center);
  camera.updateMatrixWorld();
}
function handPoint(j) {
  return hero.arms[j].localToWorld(v(0, -0.671, 0.146));
}
function present() {
  const t = game.time,
    u = game.turn;
  flower.visible = game.march === 1;
  glove.visible = false;
  sparkles.forEach((s) => (s.visible = false));
  if (!flower.visible) {
    const flight = game.active;
    if (flight?.role === 'FLYING') {
      const pivot = flight.suit.wrap.position;
      sparkles.forEach((o, i) => {
        const t = flight.flight,
          w = (t * 3 + i / 5) % 1;
        o.visible = true;
        o.position.copy(pivot).add(v(0.44 + w * 1.42, 0.74 + sin(9 * t + i * 0.62) * 0.65, 0.29));
        o.scale.setScalar(0.173 * sin(PI * w) * sin(PI * t));
        o.rotation.z = t * PI + i;
      });
    }
    return;
  }
  const start = handPoint(1),
    miss = game.result === 'ON_FLOOR';
  let target = handPoint(0);
  if (miss) target.set(-1.397, 0.117, 1.047);
  if (game.result === 'IN_HAIR') target = hero.doll.localToWorld(v(-0.867, 2.224, 0.602));
  const flying = smooth((u - 0.014) / 0.953);
  const pos = flower.position.copy(u === 0 ? start : game.origin).lerp(target, flying);
  pos.y += (miss ? 1.21 : 1.884) * sin(flying * PI) + game.drag;
  pos.z += 1.64 * sin(flying * PI);
  flower.rotation.set(
    miss ? -PI * 0.49 * flying : 0,
    0.12 * sin(PI * flying),
    mix(-0.422, 0.42, flying) - TAU * flying
  );
  flower.scale.setScalar(1 + 0.129 * sin(PI * flying));
  const bloom = flower.localToWorld(v(0, 0.649, 0.02));
  if (game.mode === 'OFFER' || (!miss && game.turn > 0.9)) {
    sparkles.forEach((o, i) => {
      const a = (TAU * i) / 5 + t * 0.46;
      o.visible = true;
      o.position.copy(bloom).add(v(0.576 * sin(a), 0.56 * cos(a), 0.137));
      o.rotation.z = -a;
      o.scale.setScalar(0.064 + 0.062 * sin(t * 5 + i * 1.413));
    });
  }
  if (game.mode === 'OFFER' && !pointer && t - game.lastInput > 0.7) {
    const a = (t - game.lastInput) % 2.38;
    glove.visible = a > 0.4 && a < 2.23;
    glove.position.copy(bloom).add(v(0.43 + 0.041 * cos(a * 6), -0.678 + 0.117 * cos(a * 6), 0.597));
    glove.rotation.z = 0.48;
    glove.scale.setScalar(smooth((a - 0.41) * 5) * smooth((2.22 - a) * 5) * 1.08);
  }
}
function draw() {
  for (const a of actors) pose(a);
  const elapsed = game.time - game.applause;
  percussion.sticks.forEach(
    (o, i) =>
      (o.rotation.z =
        (i ? 1 : -1) *
        (elapsed < 1.78
          ? 1.17 + 0.553 * sin(elapsed * 24 + i * PI)
          : 1.129 + 0.08 * sin(game.time * 3.3 + i)))
  );
  percussion.base.scale.y = 1 + (elapsed < 1.78 ? sin(elapsed * 48) * 0.048 : 0);
  const solo = smooth((game.march - 0.238) / 0.684);
  night.curtain.position.y = (1 - solo) * 8.5;
  night.curtain.visible = night.pool.visible = solo > 0;
  night.pool.material.uniforms.power.value = solo * 0.39;
  present();
  aim();
  shine();
  renderer.autoClear = true;
  renderer.render(scene, camera);
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(trim, trimCam);
}
function project(p) {
  const a = p.clone().project(camera);
  return { x: (a.x + 1) * width * 0.5, y: (1 - a.y) * height * 0.5 };
}
function pick(x, y) {
  let closest = null,
    score = Infinity;
  for (const a of actors.slice(1)) {
    if (a.state !== 'ON_STAGE') continue;
    const top = project(a.lever.arm.localToWorld(v(0, 0.654, 0)));
    const tab = project(v(stations[a.i], -0.331, 2.644));
    const head = project(v(stations[a.i], 1.73, 0));
    const span = Math.max(34, Math.abs(project(v(stations[a.i] + 0.822, 0, 1.94)).x - top.x));
    const d = Math.hypot(x - top.x, y - clamp(y, top.y, tab.y));
    const suit = Math.hypot(x - head.x, (y - head.y) * 0.56);
    const near = Math.min(d, suit);
    if (near < span && near < score) {
      closest = a;
      score = near;
    }
  }
  return closest;
}
function touchDown(e) {
  if (pointer || e.button !== 0) return;
  e.preventDefault();
  const x = e.clientX,
    y = e.clientY;
  canvas.setPointerCapture(e.pointerId);
  const p = (pointer = { id: e.pointerId, x, y, kind: 'orbit', tilt: lens.tilt, yaw: lens.yaw, travel: 0 });
  game.lastInput = game.time;
  const key = buttons.findIndex(
    (o) =>
      Math.hypot(x - width / 2 - o.position.x, y - height / 2 + o.position.y) <=
      Math.max(31, 37 * o.scale.x)
  );
  if (key >= 0) {
    p.kind = key ? 'reset' : 'mute';
    return;
  }
  if (game.mode === 'OFFER') {
    p.kind = 'gift';
    return;
  }
  if (game.mode === 'PLAY') {
    const a = pick(x, y);
    if (a) {
      p.kind = 'lever';
      p.a = a;
      p.pull = 0.124;
      return;
    }
  }
}
function touchMove(e) {
  if (!pointer || pointer.id !== e.pointerId) return;
  e.preventDefault();
  const p = pointer,
    dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.travel = Math.max(p.travel, Math.hypot(dx, dy));
  if (p.kind === 'lever')
    p.pull = clamp(0.14 + Math.abs(dy) / (0.141 * height) + Math.abs(dx) / (0.32 * width), 0.124, 0.907);
  if (p.kind === 'gift') game.drag = clamp(-dy / (0.085 * height), -1.31, 1.42) * 0.65;
  if (p.kind === 'orbit') {
    lens.yaw = clamp(p.yaw - (dx / width) * 0.972, -0.41, 0.41);
    lens.tilt = clamp(p.tilt + (dy / height) * 0.43, -0.098, 0.157);
  }
}
function touchUp(e) {
  if (!pointer || pointer.id !== e.pointerId) return;
  const p = pointer;
  touchMove(e);
  if (p.kind !== 'mute') sound.unlock();
  pointer = null;
  game.lastInput = game.time;
  if (p.kind === 'reset') {
    reset();
    sound.make(366, 129, 0.145, 0.17);
  }
  if (p.kind === 'mute') {
    sound.toggle();
    sound.make(186, 489, 0.132, 0.12);
  }
  if (p.kind === 'gift') offer(e.clientY - p.y);
  if (p.kind === 'lever') reserve(p.a, p.pull);
  if (p.kind === 'orbit' && p.travel < 13 && ending.includes(game.mode)) game.overview = !game.overview;
}
canvas.addEventListener('pointerdown', touchDown);
canvas.addEventListener('pointermove', touchMove);
canvas.addEventListener('pointerup', touchUp);
function cancel(e) {
  if (pointer?.id === e.pointerId) {
    pointer = null;
    game.drag = 0;
  }
}
canvas.addEventListener('pointercancel', cancel);
canvas.addEventListener('lostpointercapture', cancel);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// Slow GPUs can lower the pixel ratio without changing the meshes or simulation.
let previous = 0,
  slowFrames = 0;
function frameBudget(seconds) {
  const ratio = renderer.getPixelRatio();
  if (ratio <= 1 || document.hidden) return;
  slowFrames = clamp(slowFrames + (seconds > 0.041 ? 1 : -1), 0, 28);
  if (slowFrames === 28) {
    renderer.setPixelRatio(Math.max(1, ratio * 0.84));
    slowFrames = 0;
  }
}
document.addEventListener('visibilitychange', () => {
  previous = 0;
});
function frame(now) {
  let remain = previous ? Math.min((now - previous) / 1000, 0.18) : 0;
  previous = now;
  frameBudget(remain);
  while (remain > 0) {
    const dt = Math.min(1 / 90, remain);
    advance(dt);
    remain -= dt;
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
