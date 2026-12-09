import * as THREE from 'three';
import * as P from './props.js';

const V = THREE.Vector3;
const _v = new V();
const _q = new THREE.Quaternion();

function toWorld(kid, x, y, z, out = new V()) {
  return kid.root.localToWorld(out.set(x, y, z));
}

function placeLocal(kid, obj, x, y, z, ry = 0) {
  toWorld(kid, x, y, z, obj.position);
  obj.rotation.set(0, kid.root.rotation.y + ry, 0);
}

const smooth = (x) => x * x * (3 - 2 * x);

// ボール転がし（2人）
export class BallGame {
  constructor(scene) {
    this.ball = P.makeBall();
    this.ball.position.set(0.9, 0.1, 1.1);
    scene.add(this.ball);
    this.v = new V();
    this.players = [];
    this.holder = null;
    this.holdT = 0;
    this.target = null;
    this.free = false;
  }
  catchPoint(kid, out) {
    return toWorld(kid, 0, 0.1, 0.33, out);
  }
  update(t, dt, movers) {
    const b = this.ball;
    const active = this.players.filter((p) => p.mode === 'act');
    if (this.holder && this.holder.mode !== 'act') {
      // 抱えていた子が行ってしまった → 床に落ちて転がる
      this.holder = null;
      this.v.set((Math.random() - 0.5) * 0.4, 0, 0.3);
    }
    if (this.holder) {
      this.catchPoint(this.holder.kid, b.position);
      if (active.length < 2) {
        b.position.y += Math.abs(Math.sin(t * 3)) * 0.05;
        return;
      }
      this.holdT -= dt;
      if (this.holdT <= 0) {
        const other = active.find((p) => p !== this.holder);
        this.catchPoint(other.kid, _v);
        this.v.subVectors(_v, b.position).setY(0);
        const d = this.v.length();
        this.v.normalize().multiplyScalar(Math.min(1.4, 0.5 + d * 0.9));
        this.target = other;
        this.holder = null;
      }
      return;
    }
    // 転がる
    b.position.addScaledVector(this.v, dt);
    b.position.y = 0.1;
    const sp = this.v.length();
    if (sp > 0) {
      const dec = Math.max(0, sp - 0.22 * dt);
      this.v.multiplyScalar(dec / sp);
      _v.set(this.v.z, 0, -this.v.x).normalize();
      _q.setFromAxisAngle(_v, (sp * dt) / 0.1);
      b.quaternion.premultiply(_q);
    }
    // 子どもにぶつかる
    for (const m of movers) {
      const dx = b.position.x - m.x;
      const dz = b.position.z - m.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.2 && d > 1e-4 && m.speed > 0.05) {
        this.v.x += (dx / d) * 0.6 + m.vx * 0.6;
        this.v.z += (dz / d) * 0.6 + m.vz * 0.6;
        b.position.x = m.x + (dx / d) * 0.2;
        b.position.z = m.z + (dz / d) * 0.2;
      }
    }
    // 壁
    if (b.position.x < -2.3) this.v.x = Math.abs(this.v.x) * 0.6;
    if (b.position.x > 2.3) this.v.x = -Math.abs(this.v.x) * 0.6;
    if (b.position.z < -2.0) this.v.z = Math.abs(this.v.z) * 0.6;
    if (b.position.z > 1.6) this.v.z = -Math.abs(this.v.z) * 0.6;
    // つかまえる
    if (this.target && this.target.mode === 'act') {
      this.catchPoint(this.target.kid, _v);
      if (_v.distanceTo(b.position) < 0.12 || this.v.length() < 0.08) {
        if (_v.distanceTo(b.position) < 0.3) {
          this.holder = this.target;
          this.holdT = 0.9 + Math.random() * 0.6;
          this.v.set(0, 0, 0);
          this.target = null;
        }
      }
    }
  }
}

const ACT = {};

ACT.car = {
  sit: 'kneel',
  setup(a, ctx) {
    a.prop = P.makeCar();
    ctx.scene.add(a.prop);
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    const cz = 0.27 + Math.sin(t * 1.5 + a.ph) * 0.09;
    p.pitch = 0.42;
    p.hand[1].set(-0.07, 0.085, cz - 0.02);
    p.hand[0].set(0.11, 0.2, 0.14);
    p.elbowPole[1].set(-0.6, 0.2, -1);
    p.headPitch = 0.4;
    p.headYaw = -0.15;
    if (a.mode === 'act') placeLocal(k, a.prop, -0.07, 0, cz);
  },
};

ACT.ball = {
  sit: 'vee',
  setup(a, ctx) {
    ctx.ballGame.players.push(a);
    if (!ctx.ballGame.holder) {
      ctx.ballGame.holder = a;
      ctx.ballGame.holdT = 1.5;
    }
  },
  update(a, t, ctx) {
    const k = a.kid;
    const p = k.pose;
    const bg = ctx.ballGame;
    p.pitch = 0.2;
    const local = k.root.worldToLocal(_v.copy(bg.ball.position));
    if (bg.holder === a) {
      p.hand[0].set(0.085, 0.11, 0.31);
      p.hand[1].set(-0.085, 0.11, 0.31);
      p.pitch = 0.32;
    } else {
      const near = Math.max(0, 1 - Math.hypot(local.x, local.z - 0.3) / 1.0);
      p.hand[0].set(0.14 - near * 0.05, 0.07 + near * 0.05, 0.2 + near * 0.1);
      p.hand[1].set(-0.14 + near * 0.05, 0.07 + near * 0.05, 0.2 + near * 0.1);
      p.pitch = 0.2 + near * 0.1;
    }
    p.elbowPole[0].set(1, -0.2, -0.5);
    p.elbowPole[1].set(-1, -0.2, -0.5);
    p.headYaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -1.1, 1.1);
    p.headPitch = 0.3;
  },
};

ACT.teddy = {
  sit: 'cross',
  setup(a, ctx) {
    a.prop = P.makeTeddy('#a8743f', 1.05);
    ctx.scene.add(a.prop);
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    const s = Math.sin(t * 1.25 + a.ph);
    p.roll = 0.07 * s;
    p.pitch = 0.1;
    p.hand[0].set(0.08, 0.28, 0.14);
    p.hand[1].set(-0.08, 0.28, 0.14);
    p.elbowPole[0].set(1, -0.6, -0.2);
    p.elbowPole[1].set(-1, -0.6, -0.2);
    p.headRoll = -0.12 * s;
    p.headPitch = 0.22;
    if (a.mode === 'act') {
      placeLocal(a.kid, a.prop, 0, 0.13, 0.15);
      a.prop.rotation.z = -0.05 * s;
    }
  },
  release(a, ctx) {
    ctx.dropper.drop(a.prop, 0, 0);
  },
};

ACT.crayon = {
  sit: 'kneel',
  setup(a, ctx) {
    a.prop = P.makePaper('flower', 31);
    ctx.scene.add(a.prop);
    a.crayon = P.makeCrayon('#e2453d');
    ctx.scene.add(a.crayon);
    a.loose = [];
    ['#3b82d0', '#47a856', '#f3c235'].forEach((c, i) => {
      const cr = P.makeCrayon(c);
      cr.rotation.z = Math.PI / 2;
      ctx.scene.add(cr);
      a.loose.push(cr);
    });
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    p.pitch = 0.78;
    p.pelvis.y = 0.215;
    const sx = Math.cos(t * 7 + a.ph) * 0.03;
    const sz = Math.sin(t * 5.3 + a.ph) * 0.025;
    p.hand[1].set(-0.05 + sx, 0.07 + Math.abs(Math.sin(t * 9)) * 0.008, 0.23 + sz);
    p.hand[0].set(0.11, 0.05, 0.2);
    p.elbowPole[0].set(1, 0.3, -0.3);
    p.elbowPole[1].set(-1, 0.3, -0.3);
    p.headPitch = 0.1;
    p.headYaw = -0.1;
    if (!a.placed) {
      a.placed = true;
      placeLocal(k, a.prop, -0.02, 0.003, 0.24);
      a.loose.forEach((cr, i) => {
        toWorld(k, 0.2 + i * 0.02, 0.006, 0.18 + i * 0.05, cr.position);
        cr.rotation.y = i * 0.7;
      });
    }
    if (a.mode === 'act') {
      toWorld(k, p.hand[1].x, p.hand[1].y - 0.05, p.hand[1].z + 0.02, a.crayon.position);
      a.crayon.rotation.set(0.25, k.root.rotation.y, 0.2);
    }
  },
  release(a, ctx) {
    a.crayon.rotation.set(0, 0, Math.PI / 2);
    ctx.dropper.drop(a.crayon, 0.006, 0);
  },
};

ACT.window = {
  sit: null,
  update(a, t) {
    const k = a.kid;
    k.standPose(t, { amp: 0 });
    const p = k.pose;
    p.pelvis.x = Math.sin(t * 0.8 + a.ph) * 0.02;
    const tip = Math.pow(Math.max(0, Math.sin(t * 0.45 + a.ph)), 6);
    p.pelvis.y += tip * 0.035;
    p.ankle[0].y += tip * 0.03;
    p.ankle[1].y += tip * 0.03;
    p.hand[0].set(0.15, 0.745, 0.19);
    p.hand[1].set(-0.15, 0.745, 0.19);
    p.elbowPole[0].set(1, -1, 0);
    p.elbowPole[1].set(-1, -1, 0);
    p.pitch = 0.08;
    p.headYaw = Math.sin(t * 0.33 + a.ph) * 0.45;
    p.headPitch = -0.12;
  },
};

ACT.shelf = {
  sit: null,
  update(a, t) {
    const k = a.kid;
    k.standPose(t, { amp: 0 });
    const p = k.pose;
    p.pitch = 0.16;
    p.hand[0].set(0.09 + Math.sin(t * 2.1) * 0.03, 0.68 + Math.abs(Math.sin(t * 2.6 + 1)) * 0.06, 0.24);
    p.hand[1].set(-0.09 + Math.sin(t * 1.7) * 0.03, 0.68 + Math.abs(Math.sin(t * 2.2)) * 0.06, 0.25);
    p.elbowPole[0].set(1, -1, -0.3);
    p.elbowPole[1].set(-1, -1, -0.3);
    p.headPitch = 0.35;
    p.headYaw = Math.sin(t * 0.4) * 0.2;
  },
};

ACT.blocks = {
  sit: 'cross',
  setup(a, ctx) {
    a.tower = [];
    a.pile = [];
    a.blockCol = 0;
    for (let i = 0; i < 2; i++) {
      const b = P.makeBlock(P.BLOCK_COLORS[(i + a.ph * 3) % 6 | 0]);
      ctx.scene.add(b);
      a.tower.push(b);
    }
    for (let i = 0; i < 4; i++) {
      const b = P.makeBlock(P.BLOCK_COLORS[(i * 2 + 1) % 6]);
      ctx.scene.add(b);
      a.pile.push(b);
    }
    a.carry = P.makeBlock(P.BLOCK_COLORS[2]);
    a.carry.visible = false;
    ctx.scene.add(a.carry);
    a.cycle = 0;
  },
  update(a, t, ctx, dt) {
    const k = a.kid;
    const p = k.pose;
    const towerX = -0.03;
    const towerZ = 0.29;
    const pileX = 0.16;
    const pileZ = 0.22;
    if (!a.placed) {
      a.placed = true;
      a.tower.forEach((b, i) => placeLocal(k, b, towerX, 0.032 + i * 0.064, towerZ, 0.1 * i));
      a.pile.forEach((b, i) => {
        placeLocal(k, b, pileX + (i % 2) * 0.07, 0.032, pileZ + Math.floor(i / 2) * 0.07 - 0.04, i);
      });
    }
    p.hand[1].set(-0.12, 0.2, 0.12);
    p.elbowPole[0].set(1, -0.2, -0.6);
    if (a.mode !== 'act') return;
    a.cycle += dt / 3.2;
    const can = a.tower.length < 6;
    const u = a.cycle % 1;
    const top = 0.032 + a.tower.length * 0.064;
    let hx;
    let hy;
    let hz;
    if (!can) {
      hx = towerX + 0.04;
      hy = top + 0.02 + Math.sin(t * 2) * 0.01;
      hz = towerZ - 0.03;
      a.carry.visible = false;
    } else if (u < 0.3) {
      const w = smooth(u / 0.3);
      hx = 0.1 + (pileX - 0.1) * w;
      hy = 0.24 + (0.075 - 0.24) * w;
      hz = 0.12 + (pileZ - 0.12) * w;
      a.carry.visible = false;
    } else if (u < 0.75) {
      const w = smooth((u - 0.3) / 0.45);
      hx = pileX + (towerX + 0.015 - pileX) * w;
      hy = 0.075 + (top + 0.035 - 0.075) * w + Math.sin(w * Math.PI) * 0.08;
      hz = pileZ + (towerZ - pileZ) * w - 0.02;
      a.carry.visible = true;
    } else {
      const w = smooth((u - 0.75) / 0.25);
      hx = towerX + 0.015 + (0.1 - towerX) * w;
      hy = top + 0.035 + (0.24 - top) * w;
      hz = towerZ - 0.02 + (0.12 - towerZ) * w;
      a.carry.visible = false;
    }
    if (can && a.lastU > 0.72 && u >= 0.75) {
      const b = P.makeBlock(P.BLOCK_COLORS[a.blockCol++ % 6]);
      placeLocal(k, b, towerX, top, towerZ, Math.random() * 0.3);
      ctx.scene.add(b);
      a.tower.push(b);
      a.carry.userData.setColor(P.BLOCK_COLORS[a.blockCol % 6]);
    }
    a.lastU = u;
    p.hand[0].set(hx, hy, hz);
    p.pitch = 0.14 + Math.max(0, 0.3 - hy) * 0.9;
    p.headPitch = 0.3;
    p.headYaw = 0.1;
    if (a.carry.visible) toWorld(k, hx - 0.015, hy - 0.035, hz + 0.035, a.carry.position);
    a.carry.rotation.y = k.root.rotation.y;
  },
  release(a) {
    a.carry.visible = false;
  },
};

ACT.xylo = {
  sit: 'cross',
  setup(a, ctx) {
    a.prop = P.makeXylophone();
    ctx.scene.add(a.prop);
    a.mallet = P.makeMallet();
    ctx.scene.add(a.mallet);
    a.hitT = 1;
    a.hitX = 0;
    a.bar = 0;
  },
  update(a, t, ctx, dt) {
    const k = a.kid;
    const p = k.pose;
    if (!a.placed) {
      a.placed = true;
      placeLocal(k, a.prop, 0.0, 0, 0.27, -0.05);
    }
    p.hand[0].set(0.12, 0.17, 0.12);
    p.elbowPole[1].set(-1, 0.1, -0.5);
    p.pitch = 0.26;
    p.headPitch = 0.38;
    if (a.mode !== 'act') return;
    a.hitT -= dt;
    let lift = 1;
    if (a.hitT < 0.18 && a.hitT > 0) lift = a.hitT / 0.18;
    if (a.hitT <= 0) {
      lift = 0;
      if (!a.hit) {
        a.hit = true;
        ctx.sound && ctx.sound.xylo(a.bar);
      }
      if (a.hitT < -0.12) {
        a.hit = false;
        a.hitT = 0.35 + Math.random() * (Math.random() < 0.3 ? 1.6 : 0.4);
        a.bar = Math.floor(Math.random() * 7);
      }
    }
    const bx = -0.09 + a.bar * 0.027;
    const hx = bx - 0.02;
    p.hand[1].set(hx, 0.1 + lift * 0.07, 0.15);
    p.headYaw = THREE.MathUtils.clamp(hx * 2, -0.4, 0.4);
    // ばち
    toWorld(k, hx, 0.1 + lift * 0.07, 0.15, a.mallet.position);
    _v.set(bx - hx + 0.02, 0.043 - (0.1 + lift * 0.07) + 0.02, 0.27 - 0.15).normalize();
    const dirW = _v.applyQuaternion(k.root.quaternion);
    a.mallet.quaternion.setFromUnitVectors(new V(0, 1, 0), dirW);
  },
  release(a, ctx) {
    a.mallet.rotation.set(0, 0, Math.PI / 2);
    ctx.dropper.drop(a.mallet, 0.012, 0);
  },
};

ACT.rings = {
  sit: 'vee',
  setup(a, ctx) {
    a.prop = P.makeRings();
    ctx.scene.add(a.prop);
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    if (!a.placed) {
      a.placed = true;
      placeLocal(k, a.prop, 0, 0, 0.27);
    }
    const u = ((t * 0.38 + a.ph) % 1 + 1) % 1;
    const up = Math.sin(Math.min(1, u / 0.7) * Math.PI);
    const ring = a.prop.userData.rings[4];
    if (a.mode === 'act') ring.position.y = 0.047 + 4 * 0.032 + up * 0.13;
    p.hand[1].set(-0.03, 0.2 + up * 0.13, 0.25);
    p.hand[0].set(0.04, 0.2 + up * 0.13, 0.25);
    p.elbowPole[0].set(1, -0.5, -0.3);
    p.elbowPole[1].set(-1, -0.5, -0.3);
    p.pitch = 0.25;
    p.headPitch = 0.25 - up * 0.3;
  },
  release(a) {
    a.prop.userData.rings[4].position.y = 0.047 + 4 * 0.032;
  },
};

ACT.rabbit = {
  sit: 'kneel',
  setup(a, ctx) {
    a.prop = P.makeRabbit();
    ctx.scene.add(a.prop);
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    const pat = Math.abs(Math.sin(t * 3.2 + a.ph));
    p.hand[0].set(0.075, 0.23, 0.17);
    p.hand[1].set(-0.02, 0.37 + pat * 0.035, 0.19);
    p.elbowPole[0].set(1, -0.6, -0.2);
    p.elbowPole[1].set(-1, -0.2, -0.5);
    p.pitch = 0.12;
    p.headPitch = 0.38;
    p.headRoll = Math.sin(t * 0.7) * 0.1;
    if (a.mode === 'act') placeLocal(k, a.prop, 0, 0.13, 0.19);
  },
  release(a, ctx) {
    ctx.dropper.drop(a.prop, 0, 0);
  },
};

ACT.book = {
  sit: 'long',
  setup(a, ctx) {
    a.prop = P.makeBook(a.seed || 3);
    ctx.scene.add(a.prop);
    a.prop.rotation.order = 'YXZ';
  },
  update(a, t) {
    const k = a.kid;
    const p = k.pose;
    p.hand[0].set(0.125, 0.27, 0.22);
    p.hand[1].set(-0.125, 0.27, 0.22);
    p.elbowPole[0].set(1, -1, 0);
    p.elbowPole[1].set(-1, -1, 0);
    p.pitch = 0.12;
    p.headPitch = 0.42 + Math.sin(t * 0.5) * 0.05;
    p.headYaw = Math.sin(t * 0.3 + a.ph) * 0.15;
    if (a.mode === 'act') {
      toWorld(k, 0, 0.3, 0.24, a.prop.position);
      a.prop.rotation.set(-0.85, k.root.rotation.y, 0);
      a.prop.userData.setOpen(0.85 + Math.sin(t * 0.6) * 0.05);
    }
  },
  release(a, ctx) {
    a.prop.userData.setOpen(0);
    ctx.dropper.drop(a.prop, 0.01, 0);
  },
};

export const ACTIVITIES = ACT;
