import * as THREE from 'three';
import { Kid, makePose, copyPose, lerpPose } from './kid.js';
import { makeLoop } from './path.js';
import { ACTIVITIES, BallGame } from './activities.js';
import { Dropper } from './props.js';
import { pentaFreq } from './audio.js';

export const N = 15;
export const LOOP = makeLoop({ cx: 0, cz: -0.2, hw: 1.05, hd: 0.8, r: 0.62 });
export const D = LOOP.P / N;
export const T0 = 0.13;
const TAU = 0.05;

const SHIRTS = [
  '#e5484d', '#f0703a', '#f59e2b', '#f2c230', '#b9d23a', '#6cc05a', '#3aa86a', '#26ad9c',
  '#33a9dc', '#3a7fdc', '#5563d6', '#8657d4', '#b158cc', '#dc5cae', '#e9567f',
];
const SPECS = [
  { hair: 'short', bottom: '#2f3b5c', hairColor: '#3b2719', skin: '#f2c2a0', shoe: '#3b6fd0', cap: true },
  { hair: 'pigtails', skirt: true, bottom: '#3c4f7a', tie: '#ffd24a', hairColor: '#40291b', skin: '#f4c9a8', shoe: '#e2453d' },
  { hair: 'short', bottom: '#6b5a45', hairColor: '#33231a', skin: '#e9b48e', shoe: '#3b6fd0', stripe: '#fbf7ee' },
  { hair: 'bob', skirt: true, bottom: '#5d7fae', hairColor: '#3a271b', skin: '#f3c6a3', shoe: '#e2453d' },
  { hair: 'short', bottom: '#36445e', hairColor: '#3b2719', skin: '#e2a985', shoe: '#3b6fd0' },
  { hair: 'ponytail', skirt: true, bottom: '#8a5a7a', tie: '#e8506a', hairColor: '#3a2618', skin: '#f5cbab', shoe: '#e2453d' },
  { hair: 'short', bottom: '#4b5d3a', hairColor: '#3b2a1d', skin: '#eebb98', shoe: '#3b6fd0', stripe: '#fbf7ee' },
  { hair: 'bun', skirt: true, bottom: '#3c4f7a', tie: '#7cc552', hairColor: '#40291b', skin: '#f2c4a1', shoe: '#e2453d' },
  { hair: 'short', bottom: '#c9b28c', hairColor: '#33231a', skin: '#dca37e', shoe: '#3b6fd0' },
  { hair: 'pigtails', bottom: '#2f3b5c', tie: '#f08fc0', hairColor: '#4a3020', skin: '#f6cfb1', shoe: '#e2453d' },
  { hair: 'short', bottom: '#5b4636', hairColor: '#3b2719', skin: '#ebb894', shoe: '#3b6fd0' },
  { hair: 'bob', skirt: true, bottom: '#6a8fbf', hairColor: '#3d2a1d', skin: '#f3c7a6', shoe: '#e2453d', legs: '#efe6ea' },
  { hair: 'short', bottom: '#38445c', hairColor: '#3a281c', skin: '#e6b28d', shoe: '#3b6fd0', stripe: '#fff6e0' },
  { hair: 'ponytail', skirt: true, bottom: '#4a5a8a', tie: '#ffd24a', hairColor: '#3a2618', skin: '#f4c9a8', shoe: '#e2453d' },
  { hair: 'bun', bottom: '#2f3b5c', tie: '#36aee0', hairColor: '#33231a', skin: '#f0c09d', shoe: '#e2453d' },
];

// 参加する順番：[列の番号, x, z, 向き, あそび, 待つ場所までの経由点, 入り口]
const RL = [-0.8, 1.07];
const RR = [0.2, 1.1];
const JOIN = [
  [2, -1.6, 1.1, 0.7, 'car', [RL], 'F'],
  [3, 0.62, 1.2, 1.3, 'ball', [RR], 'F'],
  [4, -1.88, 0.3, 1.0, 'teddy', [[-1.55, 0.85], RL], 'F'],
  [5, 1.62, 1.0, -1.3, 'ball', [[1.0, 1.2], RR], 'F'],
  [6, -1.25, -1.45, 0.35, 'crayon', [[-1.75, -1.2], [-1.75, 0.5], [-1.2, 0.98], RL], 'F'],
  [7, 1.9, -0.35, -1.0, 'blocks', [[1.8, 0.55], [1.1, 1.12], RR], 'F'],
  [8, -1.05, -1.82, Math.PI, 'window', [[-1.75, -1.35], [-1.75, 0.5], [-1.2, 0.98], RL], 'F'],
  [9, 1.9, 0.72, -1.1, 'xylo', [[1.2, 1.15], RR], 'F'],
  [10, 0.35, -1.5, 0.15, 'rings', [[-0.25, -1.62], [-1.75, -1.3], [-1.75, 0.5], [-1.2, 0.98], RL], 'F'],
  [11, -1.83, -0.6, -Math.PI / 2, 'shelf', [[-1.75, 0.5], [-1.2, 0.98], RL], 'F'],
  [12, 1.35, -1.55, -0.35, 'rabbit', [[1.8, -1.15], [1.8, 0.55], [1.1, 1.15], RR], 'F'],
  [13, -0.32, -0.38, 0.25, 'blocks', [[-0.62, 0.0]], 'I'],
  [14, 0.4, -0.35, -0.3, 'book', [[0.12, 0.02]], 'I'],
];
const APPROACH = { F: [-0.3, 0.98], I: [-0.3, 0.24] };

const smooth = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _pt = {};
const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _w = new THREE.Vector3();

export class Game {
  constructor(scene, sound, mats, blobTex) {
    this.scene = scene;
    this.sound = sound;
    this.time = 0;
    this.dropper = new Dropper();
    this.ballGame = new BallGame(scene);
    this.ctx = { scene, dropper: this.dropper, ballGame: this.ballGame, sound };
    this.actors = [];
    for (let i = 0; i < N; i++) {
      const spec = { ...SPECS[i], shirt: SHIRTS[i] };
      const kid = new Kid(spec, mats, blobTex);
      const sc = 0.97 + ((i * 37) % 7) * 0.01;
      kid.root.scale.setScalar(sc);
      scene.add(kid.root);
      this.actors.push({
        kid,
        idx: i,
        mode: 'line',
        x: 0,
        z: 0,
        h: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        phase: 0,
        amp: 0,
        s: 0,
        sPrev: 0,
        ph: Math.random() * 6,
        lookT: Math.random() * 3,
        lookYaw: 0,
        lookTarget: 0,
        attnT: 0,
        attnW: 0,
        holdW: 1,
        dockOff: [0, 0],
        dockH: 0,
        dockW: 1,
        whistleT: 0,
        hopT: -1,
        modeT: 0,
        smileT: 0,
        sitPose: makePose(),
        tmpPose: makePose(),
      });
    }
    // 初めの2人
    this.headS = T0 + D;
    this.headGoal = T0 + D;
    this.hist = [[0, this.headS]];
    for (const a of this.actors.slice(0, 2)) {
      a.s = a.sPrev = this.headS - a.idx * D;
      a.mode = 'line';
    }
    // 遊んでいる子たち
    this.joinOrder = [];
    for (const [idx, x, z, h, act, route, door] of JOIN) {
      const a = this.actors[idx];
      a.mode = 'act';
      a.x = x;
      a.z = z;
      a.h = h;
      a.home = { x, z, h };
      a.act = ACTIVITIES[act];
      a.route = route;
      a.approach = APPROACH[door];
      a.called = false;
      a.kid.root.position.set(x, 0, z);
      a.kid.root.rotation.y = h;
      a.kid.root.updateMatrixWorld(true);
      if (a.act.setup) a.act.setup(a, this.ctx);
      this.joinOrder.push(a);
    }
    this.summoned = 0;
    this.advances = 0;
    this.phase = 'idle';
    this.phaseT = 0;
    this.pending = 0;
    this.lastPushEnd = 0;
    this.autoDelay = 1.35;
    this.firstAuto = 2.2;
    this.lastInput = -10;
    this.closed = false;
    this.ringV = 0;
    this.boost = 0;
    this.ringWaves = [];
    this.events = [];
    this.closeTime = null;
    this.onAutoPush = null;
    this.onClose = null;
  }

  headAt(t) {
    const h = this.hist;
    if (t >= h[h.length - 1][0]) return h[h.length - 1][1];
    for (let i = h.length - 2; i >= 0; i--) {
      if (h[i][0] <= t) {
        const [t0, s0] = h[i];
        const [t1, s1] = h[i + 1];
        return s0 + ((s1 - s0) * (t - t0)) / Math.max(1e-6, t1 - t0);
      }
    }
    return h[0][1];
  }

  lineS(a) {
    const tau = this.closed ? 0 : TAU;
    return this.headAt(this.time - a.idx * tau) - a.idx * D;
  }

  lastDocked() {
    let i = 0;
    while (i + 1 < N && this.actors[i + 1].mode === 'line') i++;
    return i;
  }

  tailActor() {
    return this.actors[this.lastDocked()];
  }

  // ---- 入力 ----
  tapAt(worldPoint) {
    this.lastInput = this.time;
    if (this.closed) {
      this.ringPush(worldPoint);
      return;
    }
    if (this.phase === 'closing') return;
    // 遊んでいる子をタップしたら手をふる
    if (worldPoint) {
      for (const a of this.actors) {
        if (a.mode === 'act' && Math.hypot(a.x - worldPoint.x, a.z - worldPoint.z) < 0.3) a.attnT = 2;
      }
    }
    if (this.phase === 'idle') this.startPush(false);
    else this.pending = 1;
  }

  dragPush() {
    this.lastInput = this.time;
    if (this.closed) {
      this.boost = Math.min(0.75, this.boost + 0.08);
      return;
    }
    if (this.phase === 'idle') this.startPush(false);
    else this.pending = 1;
  }

  // 前のお友だちがみんな列に入っていれば、列を進められる
  canAdvance() {
    if (this.summoned >= this.joinOrder.length) return false;
    for (let i = 0; i < this.summoned; i++) if (this.joinOrder[i].mode !== 'line') return false;
    return true;
  }

  startPush(auto) {
    this.phase = 'wave';
    this.phaseT = 0;
    this.pending = 0;
    this.willAdvance = this.canAdvance();
    if (this.willAdvance) {
      const j = this.joinOrder[this.summoned++];
      this.call(j);
      this.headGoal += D;
      const nx = this.joinOrder[this.summoned];
      if (nx) this.ready(nx);
    } else if (this.summoned < this.joinOrder.length) {
      this.pending = 1;
    }
    this.waveFrom = this.lastDocked();
    this.waveCur = this.waveFrom;
    this.waveTimer = 0;
    this.noteI = 0;
    if (auto && this.onAutoPush) this.onAutoPush();
    // まわりの子がこっちを見る
    for (const a of this.actors) if (a.mode === 'act' && Math.random() < 0.55) a.attnT = 1.2 + Math.random() * 1.6;
  }

  // 「いれて！」と立ち上がって、そばで待つ
  ready(a) {
    if (a.mode !== 'act') return;
    a.mode = 'notice';
    a.modeT = 0;
    a.wp = 0;
    copyPose(a.kid.pose, a.sitPose);
  }

  // 列に入る
  call(a) {
    a.called = true;
    if (a.mode === 'act') this.ready(a);
    if (a.mode === 'wait') {
      a.mode = 'run';
      a.modeT = 0;
    }
  }

  ringPush(wp) {
    this.boost = Math.min(0.8, this.boost + 0.32);
    let j0 = 0;
    if (wp) {
      let best = 1e9;
      for (const a of this.actors) {
        const d = Math.hypot(a.x - wp.x, a.z - wp.z);
        if (d < best) {
          best = d;
          j0 = a.idx;
        }
      }
    }
    this.ringWaves.push({ j: j0, n: 0, t: 0 });
    if (this.ringWaves.length > 3) this.ringWaves.shift();
  }

  // ---- 毎フレーム ----
  update(dt) {
    this.time += dt;
    const t = this.time;
    this.phaseT += dt;
    const S = this.sound;

    // 押しの波・前進
    if (this.phase === 'idle' && !this.closed) {
      const allIn = this.actors.every((a) => a.mode === 'line');
      if (this.summoned >= this.joinOrder.length && this.advances >= this.joinOrder.length && allIn) {
        this.startClose();
      } else if (this.pending > 0 && this.phaseT > 0.1 && this.canAdvance()) {
        this.startPush(false);
      } else if (this.canAdvance()) {
        const wait = this.advances === 0 && this.summoned === 0 ? this.firstAuto : this.autoDelay;
        if (t - this.lastPushEnd > wait && t - this.lastInput > wait) this.startPush(true);
      }
    }
    if (!this.firstReady && t > 0.9) {
      this.firstReady = true;
      this.ready(this.joinOrder[0]);
    }
    if (this.phase === 'wave') {
      this.waveTimer -= dt;
      while (this.waveTimer <= 0 && this.phase === 'wave') {
        const c = this.waveCur;
        if (c >= 1) {
          const pusher = this.actors[c];
          const front = this.actors[c - 1];
          pusher.kid.effort();
          front.kid.jolt();
          front.smileT = 0.8;
          if (S.ok) S.marimba(pentaFreq(this.noteI), S.now, 0.16, 0.7);
          this.noteI++;
          this.waveCur--;
          this.waveTimer += 0.075;
        } else {
          this.phase = 'whistle';
          this.phaseT = 0;
          this.actors[0].whistleT = 0.55;
          if (S.ok) S.poppo(S.now + 0.08);
        }
      }
    } else if (this.phase === 'whistle') {
      if (this.phaseT > 0.5) {
        if (this.willAdvance) {
          this.phase = 'advance';
          this.phaseT = 0;
          this.advS0 = this.headS;
        } else {
          this.phase = 'idle';
          this.phaseT = 0;
          this.lastPushEnd = t;
        }
      }
    } else if (this.phase === 'advance') {
      const dur = 0.85;
      const u = Math.min(1, this.phaseT / dur);
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      this.headS = this.advS0 + D * e;
      if (u >= 1) {
        this.headS = this.advS0 + D;
        this.advances++;
        this.phase = 'idle';
        this.phaseT = 0;
        this.lastPushEnd = t;
      }
    } else if (this.phase === 'closing') {
      this.updateClose(dt);
    }
    if (this.closed) this.updateRing(dt);

    this.hist.push([t, this.headS]);
    while (this.hist.length > 2 && this.hist[0][0] < t - 2.5) this.hist.shift();

    // 子どもたち
    const movers = [];
    for (const a of this.actors) {
      a.kid.tick(dt);
      if (a.mode === 'line') this.updateLine(a, t, dt);
    }
    for (const a of this.actors) {
      if (a.mode !== 'line') this.updateFree(a, t, dt);
      movers.push({ x: a.x, z: a.z, vx: a.vx, vz: a.vz, speed: a.speed });
    }
    this.ballGame.update(t, dt, movers);
    this.dropper.update(dt);
  }

  startClose() {
    this.phase = 'closing';
    this.phaseT = 0;
    this.closeStep = 0;
    this.actors[0].holdW = 0;
    this.closeTime = this.time;
  }

  updateClose() {
    const T = this.phaseT;
    const S = this.sound;
    const head = this.actors[0];
    head.holdW = smooth(T / 0.55);
    if (this.closeStep === 0 && T > 0.55) {
      this.closeStep = 1;
      if (S.ok) S.click();
      for (const a of this.actors) a.kid.setExpression(true);
    }
    if (this.closeStep === 1 && T > 0.62) {
      this.closeStep = 2;
      if (S.ok) {
        S.poppo(S.now, true);
        S.fanfare(S.now + 0.9);
      }
      for (const a of this.actors) a.hopT = 0;
      if (this.onClose) this.onClose();
    }
    if (this.closeStep === 2 && T > 1.45) {
      this.closeStep = 3;
      this.closed = true;
      this.phase = 'ring';
      this.ringT = 0;
      if (S.ok) S.startMusic();
    }
  }

  updateRing(dt) {
    this.ringT += dt;
    this.boost *= Math.exp(-dt / 2.4);
    const base = 0.22 * smooth(this.ringT / 2.2);
    const target = base + this.boost;
    this.ringV += (target - this.ringV) * Math.min(1, dt * 2.5);
    this.headS += this.ringV * dt;
    const S = this.sound;
    for (const w of this.ringWaves) {
      w.t -= dt;
      while (w.t <= 0 && w.n < N) {
        const pusher = this.actors[(((w.j - w.n) % N) + N) % N];
        const front = this.actors[(((w.j - w.n - 1) % N) + N) % N];
        pusher.kid.effort(0.8);
        front.kid.jolt(0.8);
        if (S.ok) S.marimba(pentaFreq(w.n), S.now, 0.12, 0.6);
        w.n++;
        w.t += 0.065;
      }
    }
    this.ringWaves = this.ringWaves.filter((w) => w.n < N);
    if (S.ok && S.musicOn === false) S.startMusic();
  }

  // 列の中の子
  updateLine(a, t, dt) {
    const k = a.kid;
    a.sPrev = a.s;
    a.s = this.lineS(a);
    LOOP.at(a.s, _pt);
    a.dockW = Math.min(1, a.dockW + dt / 0.35);
    const w = smooth(a.dockW);
    const nx = _pt.x + a.dockOff[0] * (1 - w);
    const nz = _pt.z + a.dockOff[1] * (1 - w);
    a.vx = (nx - a.x) / Math.max(dt, 1e-4);
    a.vz = (nz - a.z) / Math.max(dt, 1e-4);
    a.x = nx;
    a.z = nz;
    a.h = a.dockH + wrapAngle(_pt.heading - a.dockH) * w;
    const sp = Math.abs(a.s - a.sPrev) / Math.max(dt, 1e-4);
    a.speed = sp;
    a.amp += (Math.min(1, sp / 0.16) - a.amp) * Math.min(1, dt * 10);
    a.phase = (2 * Math.PI * a.s) / D;
    let hop = 0;
    if (a.hopT >= 0) {
      a.hopT += dt;
      const u = a.hopT / 0.36;
      if (u < 2) hop = Math.abs(Math.sin(u * Math.PI)) * 0.055;
      else a.hopT = -1;
    }
    k.root.position.set(a.x, hop, a.z);
    k.root.rotation.y = a.h;
    k.root.updateMatrixWorld(true);
    k.standPose(t, { amp: a.amp, phase: a.phase, lean: 0.1, swing: 0, headPitch: 0.02 });
    const p = k.pose;
    // よそ見
    a.lookT -= dt;
    if (a.lookT < 0) {
      a.lookT = 1.5 + Math.random() * 3.5;
      a.lookTarget = Math.random() < 0.45 ? 0 : (Math.random() - 0.5) * 1.1;
      if (this.closed && Math.random() < 0.4) a.lookTarget = 99;
    }
    let ly = a.lookTarget;
    if (ly === 99) {
      // カメラの方を見る
      ly = THREE.MathUtils.clamp(wrapAngle(Math.atan2(0 - a.x, 4 - a.z) - a.h), -1.0, 1.0);
    }
    a.lookYaw += (ly - a.lookYaw) * Math.min(1, dt * 3);
    p.headYaw = a.lookYaw;
    // 手
    let front = null;
    if (a.idx > 0) front = this.actors[a.idx - 1];
    else if (this.phase === 'closing' || this.closed) front = this.actors[N - 1];
    const holding = front && front.mode === 'line';
    if (a.idx === 0) this.drivePose(a, t, dt);
    if (holding) {
      k.holdTargets(front.kid, _v0, _v1);
      const hw = a.idx === 0 ? a.holdW : smooth(a.holdW);
      p.hand[0].lerp(_v0, hw);
      p.hand[1].lerp(_v1, hw);
      p.elbowPole[0].lerp(_w.set(1, -0.7, -0.3), hw);
      p.elbowPole[1].lerp(_w.set(-1, -0.7, -0.3), hw);
    } else if (a.idx > 0) {
      // 前がいない：手をのばして待つ
      p.hand[0].set(0.12, 0.72, 0.3);
      p.hand[1].set(-0.12, 0.72, 0.3);
    }
    a.holdW = Math.min(1, a.holdW + dt / 0.4);
    a.smileT -= dt;
    k.setExpression(this.closed || (this.phase === 'closing' && this.closeStep >= 1) || a.smileT > 0);
    k.apply();
  }

  drivePose(a, t, dt) {
    const p = a.kid.pose;
    const am = a.amp;
    const ph = a.phase;
    // しゅっしゅっ（腕をまわす）
    for (let i = 0; i < 2; i++) {
      const sx = i === 0 ? 1 : -1;
      const q = ph + (i === 0 ? 0 : Math.PI);
      const mx = sx * 0.16;
      const my = 0.6 + Math.sin(q) * 0.05 * am + (1 - am) * 0.04;
      const mz = 0.12 + Math.cos(q) * 0.08 * am + (1 - am) * 0.08;
      p.hand[i].set(mx - sx * (1 - am) * 0.06, my, mz);
      p.elbowPole[i].set(sx * 0.5, -0.3, -1);
    }
    if (a.whistleT > 0) {
      a.whistleT -= dt;
      const u = 1 - a.whistleT / 0.55;
      const up = u < 0.35 ? smooth(u / 0.35) : 1 - smooth((u - 0.35) / 0.65) * 0.55;
      const pull = u > 0.35 && u < 0.6 ? smooth((u - 0.35) / 0.25) : u >= 0.6 ? 1 : 0;
      p.hand[1].set(-0.07, 0.6 + up * 0.42 - pull * 0.12, 0.1);
      p.elbowPole[1].set(-1, 0, 0.2);
      p.headPitch = -0.15 * up;
      a.smileT = Math.max(a.smileT, 0.1);
    } else if (this.phase === 'advance') {
      a.smileT = Math.max(a.smileT, 0.1);
    }
  }

  // 遊び・立ち上がり・走る
  updateFree(a, t, dt) {
    const k = a.kid;
    a.modeT += dt;
    const p = k.pose;
    if (a.mode === 'act' || a.mode === 'notice') {
      k.root.position.set(a.x, 0, a.z);
      k.root.rotation.y = a.h;
      k.root.updateMatrixWorld(true);
      if (a.act.sit) k.sitPose(a.act.sit, t);
      a.act.update(a, t + a.ph, this.ctx, dt);
      a.vx = a.vz = a.speed = 0;
      // 列車のほうを見る
      if (a.mode === 'notice') a.attnT = 1;
      a.attnT -= dt;
      a.attnW += ((a.attnT > 0 ? 1 : 0) - a.attnW) * Math.min(1, dt * 4);
      if (a.attnW > 0.01) {
        const tgt = a.mode === 'notice' ? LOOP.at(T0, {}) : { x: this.actors[0].x, z: this.actors[0].z };
        const yaw = THREE.MathUtils.clamp(wrapAngle(Math.atan2(tgt.x - a.x, tgt.z - a.z) - a.h), -1.3, 1.3);
        p.headYaw += (yaw - p.headYaw) * a.attnW;
        p.headPitch += (0.0 - p.headPitch) * a.attnW;
        if (a.mode === 'act') k.setExpression(a.attnW > 0.6 && a.attnT > 0.5);
      }
      if (a.mode === 'notice' && a.modeT > 0.4) {
        a.mode = 'stand';
        a.modeT = 0;
        if (a.act.release) a.act.release(a, this.ctx);
        copyPose(p, a.sitPose);
        a.h0 = a.h;
        if (this.sound.ok) this.sound.pop();
      }
      k.apply();
      return;
    }
    if (a.mode === 'stand') {
      const dur = a.act.sit ? 0.7 : 0.25;
      const w = smooth(a.modeT / dur);
      k.standPose(t, { amp: 0 });
      // 最初の経由点のほうを向く
      const [tx, tz] = a.route[0];
      const want = Math.atan2(tx - a.x, tz - a.z);
      a.h = a.h0 + wrapAngle(want - a.h0) * smooth((a.modeT - dur * 0.4) / (dur * 0.8));
      copyPose(p, a.tmpPose);
      lerpPose(a.sitPose, a.tmpPose, w, p);
      p.headYaw *= 1 - w;
      k.root.position.set(a.x, 0, a.z);
      k.root.rotation.y = a.h;
      k.root.updateMatrixWorld(true);
      k.apply();
      if (a.modeT > dur * 1.15) {
        a.mode = 'run';
        a.modeT = 0;
      }
      return;
    }
    // 走る／待つ
    let tx;
    let tz;
    let final = false;
    let waiting = false;
    const curS = this.lineS(a);
    const slotS = this.headGoal - a.idx * D;
    const slotFree = a.called && curS >= slotS - 0.02;
    const n = a.route.length;
    if (a.wp < n) {
      [tx, tz] = a.route[a.wp];
      if (Math.hypot(tx - a.x, tz - a.z) < (a.wp === n - 1 ? 0.06 : 0.14)) a.wp++;
    }
    if (a.wp >= n) {
      if (!a.called) {
        [tx, tz] = a.route[n - 1];
        waiting = true;
      } else if (a.wp === n) {
        [tx, tz] = a.approach;
        if (Math.hypot(tx - a.x, tz - a.z) < 0.08) a.wp++;
      }
      if (a.called && a.wp > n) {
        if (slotFree) {
          LOOP.at(curS, _pt);
          tx = _pt.x;
          tz = _pt.z;
          final = true;
        } else {
          [tx, tz] = a.approach;
          waiting = true;
        }
      }
    }
    a.mode = waiting && !a.called ? 'wait' : 'run';
    const dx = tx - a.x;
    const dz = tz - a.z;
    const dist = Math.hypot(dx, dz);
    let want = final ? Math.min(0.8, dist * 3 + 0.2) : Math.min(1.35, dist * 2.4 + 0.3);
    if (waiting) want = Math.min(0.6, dist * 3);
    let ux = dist > 1e-4 ? dx / dist : 0;
    let uz = dist > 1e-4 ? dz / dist : 0;
    // ほかの子をよける
    for (const o of this.actors) {
      if (o === a) continue;
      const ox = a.x - o.x;
      const oz = a.z - o.z;
      const d = Math.hypot(ox, oz);
      const R = 0.34;
      if (d < R && d > 1e-4 && !(final && dist < 0.5)) {
        ux += (ox / d) * (R - d) * 5;
        uz += (oz / d) * (R - d) * 5;
      }
    }
    const ul = Math.hypot(ux, uz) || 1;
    ux /= ul;
    uz /= ul;
    a.speed += (want - a.speed) * Math.min(1, dt * 4);
    a.vx = ux * a.speed;
    a.vz = uz * a.speed;
    a.x += a.vx * dt;
    a.z += a.vz * dt;
    if (a.speed > 0.08 && dist > 0.04) {
      const hw = Math.atan2(ux, uz);
      a.h += wrapAngle(hw - a.h) * Math.min(1, dt * 9);
    } else if (waiting) {
      // 列のほうを向いて待つ
      LOOP.at(T0, _pt);
      const look = a.called ? _pt.heading : Math.atan2(_pt.x - a.x, _pt.z - a.z);
      a.h += wrapAngle(look - a.h) * Math.min(1, dt * 5);
    }
    a.phase += (a.speed * dt * 2 * Math.PI) / 0.56;
    a.amp += (Math.min(1, a.speed / 0.8) - a.amp) * Math.min(1, dt * 8);
    k.standPose(t, { amp: a.amp, phase: a.phase, step: 0.085, lift: 0.07, lean: 0.06 + 0.1 * a.amp, swing: 0.11, armY: 0.47, bob: 0.014 });
    if (waiting && a.speed < 0.2) {
      // ぴょんぴょん・手をふって待つ
      const b = Math.abs(Math.sin(t * 5.5 + a.ph));
      p.pelvis.y += b * 0.018;
      p.ankle[0].y += b * 0.012;
      p.ankle[1].y += b * 0.012;
      if (a.called) {
        p.hand[0].set(0.12, 0.7, 0.26);
        p.hand[1].set(-0.12, 0.7, 0.26);
      } else {
        p.hand[1].set(-0.2 + Math.sin(t * 7 + a.ph) * 0.06, 1.0, 0.08);
        p.elbowPole[1].set(-1, -0.3, 0);
      }
    }
    k.setExpression(true);
    k.root.position.set(a.x, 0, a.z);
    k.root.rotation.y = a.h;
    k.root.updateMatrixWorld(true);
    k.apply();
    if (final && dist < 0.05) {
      // 列に入る
      a.mode = 'line';
      a.s = a.sPrev = curS;
      LOOP.at(curS, _pt);
      a.dockOff = [a.x - _pt.x, a.z - _pt.z];
      a.dockH = a.h;
      a.dockW = 0;
      a.holdW = 0;
      a.smileT = 1.6;
      if (this.sound.ok) this.sound.pop();
    }
  }

  // テスト用
  simulate(sec, step = 1 / 60) {
    const n = Math.round(sec / step);
    for (let i = 0; i < n; i++) this.update(step);
  }
}
