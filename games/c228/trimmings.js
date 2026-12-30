'use strict';
// Solid brass and enamel controls, viewed head-on by a second perspective camera.
const trim = new T.Scene(),
  trimCam = new T.PerspectiveCamera(24, 1, 0.1, 5000);
trim.add(new T.HemisphereLight(0xfff7e6, 0xffc094, 1.41));
put(trim, new T.DirectionalLight(0xfff7e4, 2.5), -3, 5, 8);
const badge = group(trim),
  stars = [],
  buttons = [];
function display() {
  const plate = group(badge);
  function pill(p, c, w, h, z) {
    const edge = w / 2 - h / 2;
    block(p, c, 0, 0, z, 2 * edge, h, 5);
    for (const s of [-1, 1]) drum(p, c, s * edge, 0, z, h / 2, h / 2, 5, 'soft', 40).rotation.x = PI / 2;
  }
  pill(plate, 0x7b1931, 215, 58, -9);
  pill(plate, 0xffbb49, 212, 55, -5);
  pill(plate, 0x951932, 206, 49, -1);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 48;
    star(plate, 0xffbc53, x, 0, 4, 20.3);
    star(plate, 0x591732, x, 0, 7, 18.5, 'soft');
    const o = group(badge, x, 0, 10);
    star(o, gold, 0, 0, 0, 21.2);
    star(o, 0xffec77, 0, 0.6, 2, 17.6, 'lit');
    stars.push(o);
  }
  bake(plate, false, false);
  for (let j = 0; j < 2; j++) {
    const o = group(trim);
    buttons.push(o);
    const base = group(o);
    for (const [c, r, z] of [
      [0x80142c, 31, -6],
      [0xffc449, 30, -2],
      [0xc4213d, 26, 1],
    ]) {
      drum(base, c, 0, 0, z, r, r, 5, 'soft', 48).rotation.x = PI / 2;
    }
    if (j) {
      const arc = [];
      for (let i = 0; i <= 24; i++) {
        const a = 2.55 - i * 0.22;
        arc.push([12 * cos(a), 12 * sin(a), 6]);
      }
      cord(base, ivory, 2.32, arc, 'lit', 32);
      cut(
        base,
        ivory,
        -10,
        9,
        6,
        [
          [-4, 6],
          [-5, -5],
          [6, -4],
        ],
        0.6,
        1,
        'lit'
      );
    } else {
      cut(
        base,
        ivory,
        -2,
        0,
        6,
        [
          [-14, -5],
          [-9, -5],
          [0, -12],
          [0, 12],
          [-9, 5],
          [-14, 5],
        ],
        0.71,
        1,
        'lit'
      );
      const waves = group(o),
        mute = group(o);
      for (const r of [9, 15])
        cord(
          waves,
          ivory,
          1.78,
          Array.from({ length: 9 }, (_, i) => [r * cos((i - 4) * 0.199), r * sin((i - 4) * 0.199), 6]),
          'lit'
        );
      for (const s of [-1, 1])
        cord(
          mute,
          ivory,
          1.9,
          [
            [5, 5 * s, 6],
            [15, -5 * s, 6],
          ],
          'lit'
        );
      o.userData = { waves, mute };
    }
    bake(base, false, false);
  }
}
display();
function layoutTrim() {
  const u = clamp(Math.min(width / 1194, height / 834), 0.72, 1.44);
  trimCam.aspect = width / height;
  trimCam.position.z = (height * 0.5) / Math.tan(PI / 15);
  trimCam.updateProjectionMatrix();
  badge.position.set(0, height / 2 - 37 * u, 0);
  badge.scale.setScalar(u);
  buttons.forEach((o, i) => {
    o.position.set((i ? 1 : -1) * (width * 0.5 - 51 * u), height * 0.5 - 47 * u, 0);
    o.scale.setScalar(u);
  });
}
function shine() {
  stars.forEach((o, i) => {
    const dt = game.time - game.awards[i];
    o.visible = i < game.awards.length;
    if (o.visible) {
      o.scale.setScalar(1 + 0.51 * sin(clamp(dt / 0.43) * PI));
      o.rotation.y = TAU * smooth(dt / 0.47);
    }
  });
  const b = buttons[0].userData;
  b.waves.visible = sound.on;
  b.mute.visible = !sound.on;
}
function makeFlower(scene) {
  const f = group(scene);
  cord(f, 0x41932a, 0.039, [
    [0, -0.229, 0],
    [0.018, 0.121, 0.006],
    [-0.006, 0.49, 0],
    [0, 0.62, 0],
  ]);
  leaf(f, 0x5db42a, 0, 0.12, 0, 0.391, -0.994);
  leaf(f, 0x38a435, 0, 0.19, 0, 0.291, 1.12);
  petal(f, 0xff2350, 0, 0.648, 0.03, 0.398, 7, butter);
  for (let j = 0; j < 5; j++) {
    const a = (TAU * j) / 5;
    ball(f, 0xffed80, 0.075 * sin(a), 0.646 + 0.075 * cos(a), 0.157, 0.022);
  }
  bow(f, 0xffb323, 0, 0.026, 0.043, 0.125);
  return bake(f);
}
function makeHand(scene) {
  const g = group(scene);
  ball(g, ivory, 0, 0, 0, 0.238, 0.201, 0.115);
  for (let j = 0; j < 4; j++) {
    const h = j === 0 ? 0.37 : 0.17 - j * 0.035;
    const x = j * 0.114 - 0.158;
    block(g, ivory, x, 0.152 + h / 2, 0, 0.137, h + 0.147, 0.16, 0.068);
  }
  ball(g, ivory, -0.213, 0.013, 0, 0.091, 0.18, 0.087).rotation.z = 0.788;
  block(g, 0xffb638, 0, -0.181, 0, 0.4, 0.107, 0.243, 0.05, 'gold');
  return bake(g, false, false);
}
const dust = [];
function particles(scene) {
  for (let j = 0; j < 92; j++) {
    let o;
    if (j < 16) o = star(scene, j % 2 ? 0xfff697 : gold, 0, 0, 0, 1, j % 2 ? 'lit' : 'gold', j % 3 ? 4 : 5);
    else if (j < 24) o = heart(scene, 0xff447b, 0, 0, 0, 1);
    else
      o = block(
        scene,
        [0xf93662, 0x32dcaf, 0xffac15, 0xffef67, 0xf28cfa, 0xfff7ec][j % 6],
        0,
        0,
        0,
        1,
        0.52,
        0.13
      );
    o.visible = false;
    o.castShadow = o.receiveShadow = false;
    dust.push({ o, j, age: 0 });
  }
}
function spray(at, kind) {
  for (const d of dust) {
    const { j, o } = d;
    if ((kind === 'puff' && j >= 9) || (kind === 'drop' && j >= 6) || (kind === 'clap' && j >= 53))
      continue;
    const large = kind === 'win',
      tiny = kind === 'puff' || kind === 'drop',
      s = j % 2 ? 1 : -1;
    o.visible = true;
    o.position.copy(at);
    d.age = 0;
    d.life = tiny ? 0.6 + rand() * 0.32 : large ? 2.3 + rand() * 1.7 : 1.15 + rand() * 1.25;
    d.size = (0.07 + rand() * 0.108) * (j >= 24 ? 0.81 : 1);
    d.vel = v(s * (0.7 + rand() * 2.74), 1.9 + rand() * 3, (rand() - 0.4) * 1.9);
    if (j >= 24) {
      o.position.x += s * (0.29 + rand() * 1.46);
      o.position.y += 0.51 + rand() * 1.28;
      d.vel.y += 0.73;
    } else if (j >= 16) {
      d.vel.multiplyScalar(0.62);
      o.position.x += s * 0.67;
    }
    if (large && j >= 24) {
      o.position.y = 4 + rand() * 3;
      o.position.x = rand() * 10 - 5;
      o.position.z = rand() * 3 - 1;
      d.vel.set(rand() - 0.5, -rand(), 0.05);
    }
    if (tiny) d.vel.multiplyScalar(0.68);
    o.scale.setScalar(0.01);
  }
}
function drift(dt) {
  for (const d of dust) {
    const { j, o, vel } = d;
    if (!o.visible) continue;
    d.age += dt;
    if (d.age > d.life) {
      o.visible = false;
      continue;
    }
    const t = d.age / d.life;
    vel.y -= dt * (j < 16 ? 6 : j < 24 ? 1.7 : 4.4);
    vel.y = Math.max(vel.y, j < 16 ? -3 : -1.87);
    o.position.addScaledVector(vel, dt);
    if (j >= 24) o.position.x += sin(t * 12 + j) * dt * 0.64;
    o.rotation.set(
      j < 24 ? 0 : 6 * t,
      j < 24 ? 0.6 * sin(t * 12 + j) : j + t * 11,
      j + t * (j < 24 ? 2 : 7)
    );
    o.scale.setScalar(d.size * clamp((1 - t) * 4) * clamp(12 * t));
  }
}
// Short, non-musical Foley. A single buffer of noise serves both the soft
// landing and the many slightly different impacts making up applause.
const sound = {
  on: true,
  ctx: null,
  unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || !this.on) return;
    if (!this.ctx) {
      const ctx = (this.ctx = new Context());
      this.bus = ctx.createGain();
      this.bus.connect(ctx.destination);
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 0.48, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') this.ctx.resume();
  },
  toggle() {
    this.on = !this.on;
    this.unlock();
    if (this.ctx) this.bus.gain.value = this.on ? 1 : 0;
  },
  make(f, end, len, amp, when = 0, noise = false) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx,
      at = when + c.currentTime,
      vol = c.createGain();
    vol.connect(this.bus);
    vol.gain.setValueAtTime(0.0001, at);
    vol.gain.exponentialRampToValueAtTime(amp, at + 0.006);
    vol.gain.exponentialRampToValueAtTime(0.0001, at + len);
    const src = noise ? c.createBufferSource() : c.createOscillator();
    if (noise) {
      src.buffer = this.noise;
      const flt = c.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = f;
      flt.Q.value = end;
      src.connect(flt);
      flt.connect(vol);
    } else {
      src.frequency.setValueAtTime(f, at);
      src.frequency.exponentialRampToValueAtTime(end, at + len);
      src.connect(vol);
    }
    src.start(at);
    src.stop(at + len);
  },
  clap() {
    for (let j = 0; j < 74; j++)
      this.make(
        700 + Math.random() * 1850,
        1.1,
        0.09 + Math.random() * 0.11,
        0.044 + Math.random() * 0.071,
        Math.random() * 1.42,
        true
      );
  },
};
